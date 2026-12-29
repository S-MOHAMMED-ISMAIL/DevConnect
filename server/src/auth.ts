import jwt from 'jsonwebtoken';
import type { RequestHandler, Response, CookieOptions } from 'express';
import { config } from './config.js';
import { fail } from './http.js';
import { db } from './db.js';
import { wrap } from './http.js';
declare global { namespace Express { interface Request { userId?: string } } }
export const sessionCookie='devconnect_session';
export const cookieOptions:CookieOptions={httpOnly:true,secure:config.COOKIE_SECURE,sameSite:config.COOKIE_SAME_SITE,path:'/'};
export function tokenFor(userId:string) {return jwt.sign({},config.JWT_SECRET,{subject:userId,expiresIn:'7d',algorithm:'HS256',issuer:'devconnect',audience:'devconnect-web'})}
export function verifyToken(token:unknown):string|null {
  if(typeof token!=='string') return null;
  try {const value=jwt.verify(token,config.JWT_SECRET,{algorithms:['HS256'],issuer:'devconnect',audience:'devconnect-web'}); return typeof value==='object'&&typeof value.sub==='string'?value.sub:null;} catch{return null}
}
export function setSession(res:Response,userId:string){res.cookie(sessionCookie,tokenFor(userId),{...cookieOptions,maxAge:7*24*60*60*1000})}
export const authenticate:RequestHandler=wrap(async(req,_res,next)=>{
  const id=verifyToken(req.cookies?.[sessionCookie]); if(!id) fail(401,'Please sign in.');
  if(!await db.user.findUnique({where:{id},select:{id:true}})) fail(401,'Session no longer valid.');
  req.userId=id; next();
});
export function userId(req:Express.Request):string { if(!req.userId) fail(401,'Please sign in.'); return req.userId }
