import { Router } from 'express';
import multer from 'multer';
import sharp from 'sharp';
import { v2 as cloudinary } from 'cloudinary';
import { db } from '../db.js';
import { config,cloudinaryEnabled } from '../config.js';
import { userId } from '../auth.js';
import { ok,wrap,fail } from '../http.js';
import { publicUser,postInclude,connectionInclude,developerSelect,developerResult } from '../select.js';
import { profileSchema,projectSchema,searchSchema,normalizeSkill,connectionPair } from '../validation.js';
import type { Prisma } from '@prisma/client';
const router=Router();
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:2*1024*1024,files:1},fileFilter:(_req,file,cb)=>cb(null,['image/jpeg','image/png','image/webp'].includes(file.mimetype))});
async function neighbors(id:string){const rows=await db.connection.findMany({where:{status:'ACCEPTED',OR:[{requesterId:id},{addresseeId:id}]},select:{requesterId:true,addresseeId:true}});return rows.map(r=>r.requesterId===id?r.addresseeId:r.requesterId)}
router.get('/developers',wrap(async(req,res)=>{
  const {q,skill,location,page}=searchSchema.parse(req.query);
  const pageSize=12;
  const where:Prisma.UserWhereInput={id:{not:userId(req)},AND:[
    ...(q?[{OR:[{name:{contains:q,mode:'insensitive' as const}},{username:{contains:q,mode:'insensitive' as const}},{headline:{contains:q,mode:'insensitive' as const}}]}]:[]),
    ...(skill?[{skills:{some:{normalizedName:{contains:normalizeSkill(skill)}}}}]:[]),
    ...(location?[{location:{contains:location,mode:'insensitive' as const}}]:[])
  ]};
  const [rows,total]=await db.$transaction([db.user.findMany({where,select:developerSelect,orderBy:[{name:'asc'},{id:'asc'}],skip:(page-1)*pageSize,take:pageSize}),db.user.count({where})]);
  return ok(res,{items:rows.map(developerResult),page,pageSize,total});
}));
router.get('/profiles/:username',wrap(async(req,res)=>{
  const me=userId(req);
  const profile=await db.user.findUnique({where:{username:req.params.username},select:{...publicUser,skills:{include:{_count:{select:{endorsements:true}},endorsements:{where:{endorserId:me},select:{id:true}}}},projects:{orderBy:{createdAt:'desc'}},posts:{include:postInclude,orderBy:{createdAt:'desc'},take:20}}});
  if(!profile) fail(404,'Developer not found.');
  const [theirNeighbors,myNeighbors,connection]=await Promise.all([neighbors(profile.id),neighbors(me),profile.id===me?null:db.connection.findUnique({where:{pairKey:connectionPair(me,profile.id)},include:connectionInclude})]);
  const mine=new Set(myNeighbors);
  return ok(res,{...profile,skills:profile.skills.map(({_count,endorsements,...skill})=>({id:skill.id,name:skill.name,endorsementCount:_count.endorsements,endorsedByMe:endorsements.length>0})).sort((a,b)=>b.endorsementCount-a.endorsementCount||a.name.localeCompare(b.name)),connectionCount:theirNeighbors.length,mutualCount:profile.id===me?0:theirNeighbors.filter(id=>mine.has(id)).length,connection});
}));
router.put('/profile',wrap(async(req,res)=>{
  const id=userId(req);
  const {skills,...data}=profileSchema.parse(req.body);
  const names=skills.map(normalizeSkill);
  const result=await db.$transaction(async tx=>{
    const user=await tx.user.update({where:{id},data,select:publicUser});
    await tx.skill.deleteMany({where:{userId:id,normalizedName:{notIn:names}}});
    for(const name of skills) await tx.skill.upsert({where:{userId_normalizedName:{userId:id,normalizedName:normalizeSkill(name)}},create:{userId:id,name,normalizedName:normalizeSkill(name)},update:{name}});
    return user;
  });
  return ok(res,result,'Profile updated.');
}));
router.post('/profile/avatar',upload.single('image'),wrap(async(req,res)=>{
  if(!cloudinaryEnabled) fail(503,'Avatar uploads require Cloudinary configuration.');
  if(!req.file) fail(400,'Choose a JPEG, PNG or WebP image.');
  let image:Buffer;
  try{image=await sharp(req.file.buffer,{limitInputPixels:25_000_000}).rotate().resize(512,512,{fit:'cover',withoutEnlargement:true}).webp({quality:80}).toBuffer()}catch{fail(400,'Invalid or unsupported image.')}
  cloudinary.config({cloud_name:config.CLOUDINARY_CLOUD_NAME,api_key:config.CLOUDINARY_API_KEY,api_secret:config.CLOUDINARY_API_SECRET,secure:true});
  const result=await new Promise<{secure_url:string}>((resolve,reject)=>{cloudinary.uploader.upload_stream({folder:'devconnect/avatars',public_id:userId(req),overwrite:true,resource_type:'image'},(error,result)=>error||!result?reject(error||new Error('Upload failed')):resolve(result)).end(image)});
  const updated=await db.user.update({where:{id:userId(req)},data:{avatarUrl:result.secure_url},select:publicUser});
  return ok(res,updated,'Avatar updated.');
}));
router.post('/projects',wrap(async(req,res)=>ok(res,await db.project.create({data:{...projectSchema.parse(req.body),userId:userId(req)}}),'Project created.',201)));
router.put('/projects/:id',wrap(async(req,res)=>{
  const project=await db.project.update({where:{id:req.params.id,userId:userId(req)},data:projectSchema.parse(req.body)});
  return ok(res,project,'Project updated.');
}));
router.delete('/projects/:id',wrap(async(req,res)=>{
  await db.project.delete({where:{id:req.params.id,userId:userId(req)}});return ok(res,null,'Project deleted.');
}));
export default router;
