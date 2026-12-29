import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import rateLimit from 'express-rate-limit';
import { config,githubEnabled,cloudinaryEnabled } from '../config.js';
import { db } from '../db.js';
import { ok,wrap,fail } from '../http.js';
import { authenticate,cookieOptions,sessionCookie,setSession,userId } from '../auth.js';
import { loginSchema,registerSchema } from '../validation.js';
import { publicUser } from '../select.js';
const router=Router();
const limiter=rateLimit({windowMs:15*60*1000,limit:40,standardHeaders:true,legacyHeaders:false,handler:(_req,res)=>res.status(429).json({success:false,data:null,message:'Too many authentication attempts. Try again later.'})});
router.get('/providers',(_req,res)=>ok(res,{github:githubEnabled,avatarUpload:cloudinaryEnabled}));
router.post('/register',limiter,wrap(async(req,res)=>{
  const {password,...data}=registerSchema.parse(req.body);
  const user=await db.user.create({data:{...data,passwordHash:await bcrypt.hash(password,12)},select:publicUser});
  setSession(res,user.id); return ok(res,user,'Account created.',201);
}));
router.post('/login',limiter,wrap(async(req,res)=>{
  const {email,password}=loginSchema.parse(req.body);
  const user=await db.user.findUnique({where:{email},select:{...publicUser,passwordHash:true}});
  // A constant valid hash keeps missing account and bad-password paths comparable.
  const valid=await bcrypt.compare(password,user?.passwordHash||'$2b$12$4n.WIVpS1Mjsb.R4mCj7AebQvnF6w6iFb3qDqPukygb79I3q8vLRK');
  if(!user||!user.passwordHash||!valid) fail(401,'Email or password is incorrect.');
  const {passwordHash,...safe}=user; setSession(res,safe.id); return ok(res,safe,'Signed in.');
}));
router.post('/logout',(_req,res)=>{res.clearCookie(sessionCookie,cookieOptions);return ok(res,null,'Signed out.')});
router.get('/me',authenticate,wrap(async(req,res)=>ok(res,await db.user.findUniqueOrThrow({where:{id:userId(req)},select:publicUser}))));
const stateCookie='devconnect_oauth_state';
const oauthCookie={...cookieOptions,sameSite:'lax' as const,path:'/api/auth/github/callback'};
const callbackUrl=()=>config.API_URL.replace(/\/$/,'')+'/api/auth/github/callback';
router.get('/github',limiter,(_req,res)=>{
  if(!githubEnabled) return res.status(503).json({success:false,data:null,message:'GitHub login is not configured.'});
  const state=randomBytes(32).toString('hex');
  res.cookie(stateCookie,state,{...oauthCookie,maxAge:10*60*1000});
  const query=new URLSearchParams({client_id:config.GITHUB_CLIENT_ID!,redirect_uri:callbackUrl(),state,scope:'read:user user:email'});
  res.redirect('https://github.com/login/oauth/authorize?'+query);
});
router.get('/github/callback',limiter,wrap(async(req,res)=>{
  const redirect=(message:string)=>res.redirect(config.CLIENT_URL+'/login?oauth='+encodeURIComponent(message));
  const state=req.query.state, saved=req.cookies?.[stateCookie], code=req.query.code;
  res.clearCookie(stateCookie,oauthCookie);
  if(!githubEnabled||typeof code!=='string'||typeof state!=='string'||typeof saved!=='string'||state.length!==saved.length||!timingSafeEqual(Buffer.from(state),Buffer.from(saved))) return redirect('GitHub sign-in was cancelled or expired. Please retry.');
  try {
    const tokenRes=await fetch('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify({client_id:config.GITHUB_CLIENT_ID,client_secret:config.GITHUB_CLIENT_SECRET,code,redirect_uri:callbackUrl()}),signal:AbortSignal.timeout(15000)});
    const token=await tokenRes.json() as {access_token?:string};
    if(!tokenRes.ok||!token.access_token) return redirect('GitHub sign-in failed.');
    const headers={Authorization:'Bearer '+token.access_token,Accept:'application/vnd.github+json','User-Agent':'DevConnect'};
    const [profileRes,emailRes]=await Promise.all([fetch('https://api.github.com/user',{headers,signal:AbortSignal.timeout(15000)}),fetch('https://api.github.com/user/emails',{headers,signal:AbortSignal.timeout(15000)})]);
    if(!profileRes.ok||!emailRes.ok) return redirect('Unable to verify GitHub account.');
    const profile=await profileRes.json() as {id:number;login:string;name:string|null;avatar_url:string;html_url:string};
    const emails=await emailRes.json() as {email:string;verified:boolean;primary:boolean}[];
    const email=emails.find(e=>e.verified&&e.primary)?.email.toLowerCase();
    if(!email||!profile.id||!profile.login) return redirect('A verified primary GitHub email is required.');
    let user=await db.user.findUnique({where:{githubId:String(profile.id)},select:publicUser});
    if(!user) {
      if(await db.user.findUnique({where:{email},select:{id:true}})) return redirect('An account already exists with this email. Sign in with your password.');
      const base=profile.login.toLowerCase().replace(/[^a-z0-9_]/g,'_').padEnd(3,'_').slice(0,22);
      const existing=await db.user.findUnique({where:{username:base},select:{id:true}});
      const username=existing?base+'_'+randomBytes(3).toString('hex'):base;
      user=await db.user.create({data:{email,username,name:(profile.name||profile.login).slice(0,80),githubId:String(profile.id),avatarUrl:profile.avatar_url,githubUrl:profile.html_url},select:publicUser});
    }
    setSession(res,user.id); return res.redirect(config.CLIENT_URL+'/');
  } catch(error){console.error('GitHub OAuth callback failed',error instanceof Error?error.name:'Unknown');return redirect('GitHub sign-in is unavailable. Please retry.')}
}));
export default router;
