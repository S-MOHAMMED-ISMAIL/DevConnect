import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { db } from './db.js';
import { authenticate } from './auth.js';
import { errorHandler,ok,wrap } from './http.js';
import auth from './routes/auth.js';
import profiles from './routes/profiles.js';
import blog from './routes/blog.js';
import social from './routes/social.js';
export const app=express();
app.disable('x-powered-by');
if(config.NODE_ENV==='production') app.set('trust proxy',1);
app.use(helmet());
app.use(cors({origin:config.CLIENT_URL,credentials:true}));
app.use(express.json({limit:'256kb'}));
app.use(cookieParser());
app.use(rateLimit({windowMs:60_000,limit:300,standardHeaders:true,legacyHeaders:false,handler:(_req,res)=>res.status(429).json({success:false,data:null,message:'Too many requests. Try again shortly.'})}));
// Cookie-authenticated mutations are limited to the configured UI origin.
// Non-browser clients without an Origin may call the API directly.
app.use((req,res,next)=>{
  if(!['GET','HEAD','OPTIONS'].includes(req.method)&&req.headers.origin&&![config.CLIENT_URL,config.API_URL].includes(req.headers.origin)) return res.status(403).json({success:false,data:null,message:'Untrusted request origin.'});
  if(!['GET','HEAD','OPTIONS'].includes(req.method)&&req.headers['sec-fetch-site']==='cross-site'&&!req.headers.origin) return res.status(403).json({success:false,data:null,message:'Untrusted request origin.'});
  next();
});
app.get('/api/health',wrap(async(_req,res)=>{await db.$queryRaw`SELECT 1`;return ok(res,{database:'connected'},'DevConnect API is healthy.')}));
app.use('/api/auth',auth);
app.use('/api',authenticate,profiles,blog,social);
app.use((_req,res)=>res.status(404).json({success:false,data:null,message:'Endpoint not found.'}));
app.use(errorHandler);
