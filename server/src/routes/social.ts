import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { ok,wrap,fail } from '../http.js';
import { userId } from '../auth.js';
import { publicUser,connectionInclude,notificationInclude,developerSelect,developerResult,postInclude } from '../select.js';
import { connectionPair } from '../validation.js';
import { notifyRealtime } from '../realtime.js';
const router=Router();
router.get('/connections',wrap(async(req,res)=>{
  const id=userId(req);
  return ok(res,await db.connection.findMany({where:{OR:[{requesterId:id},{addresseeId:id}]},include:connectionInclude,orderBy:{createdAt:'desc'}}));
}));
router.post('/connections',wrap(async(req,res)=>{
  const id=userId(req),{addresseeId}=z.object({addresseeId:z.string().min(1)}).parse(req.body);
  if(id===addresseeId) fail(400,'You cannot connect with yourself.');
  const [actor,target]=await Promise.all([db.user.findUniqueOrThrow({where:{id},select:{name:true}}),db.user.findUnique({where:{id:addresseeId},select:{id:true}})]);
  if(!target) fail(404,'Developer not found.');
  const connection=await db.$transaction(async tx=>{
    const c=await tx.connection.create({data:{pairKey:connectionPair(id,addresseeId),requesterId:id,addresseeId},include:connectionInclude});
    await tx.notification.create({data:{recipientId:addresseeId,actorId:id,kind:'REQUEST',message:actor.name+' sent you a connection request.'}});
    return c;
  });
  notifyRealtime(addresseeId);return ok(res,connection,'Request sent.',201);
}));
router.patch('/connections/:id',wrap(async(req,res)=>{
  const id=userId(req),{action}=z.object({action:z.enum(['accept','reject'])}).parse(req.body);
  if(action==='reject'){await db.connection.delete({where:{id:req.params.id,addresseeId:id,status:'PENDING'}});return ok(res,null,'Request declined.')}
  const c=await db.$transaction(async tx=>{
    const accepted=await tx.connection.update({where:{id:req.params.id,addresseeId:id,status:'PENDING'},data:{status:'ACCEPTED'},include:connectionInclude});
    await tx.notification.create({data:{recipientId:accepted.requesterId,actorId:id,kind:'ACCEPTED',message:accepted.addressee.name+' accepted your connection request.'}});
    return accepted;
  });
  notifyRealtime(c.requesterId);return ok(res,c,'Connection accepted.');
}));
router.delete('/connections/:id',wrap(async(req,res)=>{
  const id=userId(req);
  // Only participants may cancel/remove a relationship.
  const result=await db.connection.deleteMany({where:{id:req.params.id,OR:[{requesterId:id},{addresseeId:id}]}});
  if(!result.count) fail(404,'Connection not found.');
  return ok(res,null,'Connection removed.');
}));
router.post('/skills/:id/endorse',wrap(async(req,res)=>{
  const id=userId(req);
  const actor=await db.user.findUniqueOrThrow({where:{id},select:{name:true}});
  const target=await db.$transaction(async tx=>{
    const skill=await tx.skill.findUniqueOrThrow({where:{id:req.params.id}});
    if(skill.userId===id) fail(400,'You cannot endorse your own skills.');
    const connection=await tx.connection.findUnique({where:{pairKey:connectionPair(id,skill.userId)}});
    if(connection?.status!=='ACCEPTED') fail(403,'Connect with this developer before endorsing.');
    await tx.endorsement.create({data:{skillId:skill.id,endorserId:id}});
    await tx.notification.create({data:{recipientId:skill.userId,actorId:id,kind:'ENDORSEMENT',message:actor.name+' endorsed your '+skill.name+' skill.'}});
    return skill.userId;
  });
  notifyRealtime(target);return ok(res,null,'Skill endorsed.',201);
}));
router.delete('/skills/:id/endorse',wrap(async(req,res)=>{await db.endorsement.delete({where:{skillId_endorserId:{skillId:req.params.id,endorserId:userId(req)}}});return ok(res,null,'Endorsement removed.')}));
router.get('/notifications',wrap(async(req,res)=>ok(res,await db.notification.findMany({where:{recipientId:userId(req)},include:notificationInclude,orderBy:{createdAt:'desc'},take:50}))));
router.patch('/notifications/read',wrap(async(req,res)=>{
  await db.notification.updateMany({where:{recipientId:userId(req),readAt:null},data:{readAt:new Date()}});return ok(res,null,'Notifications marked as read.');
}));
router.get('/dashboard',wrap(async(req,res)=>{
  const id=userId(req);
  const links=await db.connection.findMany({where:{OR:[{requesterId:id},{addresseeId:id}]},select:{requesterId:true,addresseeId:true,status:true}});
  const peers=links.filter(c=>c.status==='ACCEPTED').map(c=>c.requesterId===id?c.addresseeId:c.requesterId);
  const exclude=[id,...links.map(c=>c.requesterId===id?c.addresseeId:c.requesterId)];
  const [projects,posts,endorsements,feed,trending,suggestions]=await Promise.all([
    db.project.count({where:{userId:id}}),db.blogPost.count({where:{authorId:id}}),db.endorsement.count({where:{skill:{userId:id}}}),
    db.blogPost.findMany({where:peers.length?{authorId:{in:[id,...peers]}}:{},include:postInclude,orderBy:{createdAt:'desc'},take:10}),
    db.blogPost.findMany({include:postInclude,orderBy:[{views:'desc'},{createdAt:'desc'}],take:3}),
    db.user.findMany({where:{id:{notIn:exclude}},select:developerSelect,orderBy:{createdAt:'desc'},take:4})
  ]);
  return ok(res,{stats:{projects,posts,endorsements,connections:peers.length},feed,trending,suggestions:suggestions.map(developerResult)});
}));
export default router;
