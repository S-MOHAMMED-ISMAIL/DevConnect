import { Router } from 'express';
import { db } from '../db.js';
import { ok,wrap } from '../http.js';
import { userId } from '../auth.js';
import { postSchema,searchSchema } from '../validation.js';
import { postInclude } from '../select.js';
const router=Router();
router.get('/posts',wrap(async(req,res)=>{
  const {q,page}=searchSchema.parse(req.query),pageSize=10;
  const where=q?{OR:[{title:{contains:q,mode:'insensitive' as const}},{tags:{has:q}}]}:{};
  const [items,total]=await db.$transaction([db.blogPost.findMany({where,include:postInclude,orderBy:[{createdAt:'desc'},{id:'desc'}],take:pageSize,skip:(page-1)*pageSize}),db.blogPost.count({where})]);
  return ok(res,{items,total,page,pageSize});
}));
router.get('/posts/:id',wrap(async(req,res)=>{
  const post=await db.blogPost.findUniqueOrThrow({where:{id:req.params.id},include:postInclude});
  // Count a view per read by another authenticated developer (not unique viewers).
  if(post.authorId!==userId(req)) {
    const updated=await db.blogPost.update({where:{id:post.id},data:{views:{increment:1}},include:postInclude});return ok(res,updated);
  }
  return ok(res,post);
}));
router.post('/posts',wrap(async(req,res)=>ok(res,await db.blogPost.create({data:{...postSchema.parse(req.body),authorId:userId(req)},include:postInclude}),'Post published.',201)));
router.put('/posts/:id',wrap(async(req,res)=>ok(res,await db.blogPost.update({where:{id:req.params.id,authorId:userId(req)},data:postSchema.parse(req.body),include:postInclude}),'Post updated.')));
router.delete('/posts/:id',wrap(async(req,res)=>{await db.blogPost.delete({where:{id:req.params.id,authorId:userId(req)}});return ok(res,null,'Post deleted.')}));
export default router;
