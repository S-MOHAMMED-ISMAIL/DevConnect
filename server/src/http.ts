import type { Request, Response, NextFunction, RequestHandler } from 'express';
import type { ApiResponse } from '@devconnect/shared';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import multer from 'multer';
export class HttpError extends Error { constructor(public status: number, message: string) {super(message)} }
export const ok = <T>(res: Response, data: T|null=null, message='OK', status=200) => {const payload:ApiResponse<T>={success:true,data,message};return res.status(status).json(payload)};
export const wrap = (fn:(req:Request,res:Response,next:NextFunction)=>Promise<unknown>):RequestHandler => (req,res,next)=>{void fn(req,res,next).catch(next)};
export function fail(status:number,message:string):never { throw new HttpError(status,message) }
export function errorHandler(error:unknown,_req:Request,res:Response,_next:NextFunction) {
  if(error instanceof HttpError) return res.status(error.status).json({success:false,data:null,message:error.message});
  if(error instanceof ZodError) return res.status(400).json({success:false,data:null,message:error.issues.map(i=>i.path.join('.')+': '+i.message).join('; ')});
  if(error instanceof multer.MulterError) return res.status(error.code==='LIMIT_FILE_SIZE'?413:400).json({success:false,data:null,message:error.code==='LIMIT_FILE_SIZE'?'Image must be 2 MB or smaller.':error.message});
  if(error instanceof Prisma.PrismaClientKnownRequestError) {
    if(error.code==='P2002') return res.status(409).json({success:false,data:null,message:'This record already exists.'});
    if(error.code==='P2025') return res.status(404).json({success:false,data:null,message:'Record not found.'});
  }
  if(error instanceof SyntaxError && 'body' in error) return res.status(400).json({success:false,data:null,message:'Invalid JSON.'});
  console.error(error);
  return res.status(500).json({success:false,data:null,message:'An unexpected server error occurred.'});
}
