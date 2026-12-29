import { Server } from 'socket.io';
import { parse } from 'node:querystring';
import type { Server as HttpServer } from 'node:http';
import { config } from './config.js';
import { sessionCookie,verifyToken } from './auth.js';
import { db } from './db.js';
let io: Server|undefined;
export function setupSocket(server:HttpServer) {
  io=new Server(server,{cors:{origin:config.CLIENT_URL,credentials:true},allowRequest:(req,cb)=>cb(null,!req.headers.origin || req.headers.origin===config.CLIENT_URL)});
  io.use(async (socket,next)=>{
    try {
      const cookies=parse(socket.handshake.headers.cookie||'','; ','=');
      const id=verifyToken(cookies[sessionCookie]);
      if(!id||!await db.user.findUnique({where:{id},select:{id:true}})) return next(new Error('Unauthorized'));
      socket.data.userId=id; next();
    } catch{next(new Error('Unauthorized'))}
  });
  io.on('connection',socket=>{void socket.join('user:'+socket.data.userId)});
  return io;
}
export function notifyRealtime(id:string){io?.to('user:'+id).emit('notification',{refresh:true})}
