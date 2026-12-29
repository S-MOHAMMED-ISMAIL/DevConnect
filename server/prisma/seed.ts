import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const db=new PrismaClient();
const password='DevConnectDemo123!';
const users=[
 {username:'demo',name:'Alex Morgan',headline:'Full-stack developer',location:'Chennai, India',bio:'Building practical web applications and learning in public. Interested in developer tooling, reliable APIs and open source.',skills:['TypeScript','React','Node.js','PostgreSQL']},
 {username:'priya_codes',name:'Priya Raman',headline:'Frontend engineer · UI systems',location:'Bengaluru, India',bio:'I build accessible, thoughtful interfaces and design systems.',skills:['React','TypeScript','CSS','Accessibility']},
 {username:'arjun_dev',name:'Arjun Mehta',headline:'Backend developer',location:'Mumbai, India',bio:'APIs, database design and distributed systems.',skills:['Java','PostgreSQL','Node.js','Docker']},
 {username:'maya_builds',name:'Maya Chen',headline:'Open-source contributor',location:'Singapore',bio:'Exploring AI and building useful tools for developers.',skills:['Python','React','Git','Machine Learning']},
 {username:'noah_data',name:'Noah Williams',headline:'Data engineer',location:'London, UK',bio:'Curious about data pipelines and observability.',skills:['Python','SQL','Docker','PostgreSQL']},
 {username:'sana_dev',name:'Sana Khan',headline:'Computer science student',location:'Chennai, India',bio:'Learning backend development and algorithms.',skills:['Java','Git','SQL']}
];
async function main(){
 if(process.env.NODE_ENV==='production')throw new Error('Demo seed is for local development only.');
 const hash=await bcrypt.hash(password,12);
 const rows=[];
 for(const {skills,...data} of users){
  const user=await db.user.upsert({where:{username:data.username},update:{},create:{...data,email:data.username+'@example.test',passwordHash:hash}}); rows.push(user);
  for(const name of skills)await db.skill.upsert({where:{userId_normalizedName:{userId:user.id,normalizedName:name.toLowerCase()}},update:{},create:{userId:user.id,name,normalizedName:name.toLowerCase()}});
 }
 const [demo,priya,arjun,maya,noah,sana]=rows;
 const pair=(a:string,b:string)=>[a,b].sort().join(':');
 await db.connection.upsert({where:{pairKey:pair(demo.id,priya.id)},update:{},create:{pairKey:pair(demo.id,priya.id),requesterId:demo.id,addresseeId:priya.id,status:'ACCEPTED'}});
 await db.connection.upsert({where:{pairKey:pair(demo.id,sana.id)},update:{},create:{pairKey:pair(demo.id,sana.id),requesterId:sana.id,addresseeId:demo.id,status:'PENDING'}});
 const posts=[{id:'seed-post-prisma',authorId:priya.id,title:'Making React Query work for your application',content:'A good caching strategy makes your UI feel responsive without duplicating server state.\n\n## Start with query keys\nUse descriptive query keys and invalidate them after mutations.\n\n```tsx\nconst query = useQuery({ queryKey: ["developers"], queryFn: fetchDevelopers })\n```\n\nKeep the UI aligned with the backend by invalidating related queries after writes.',tags:['React','TypeScript'],views:128},{id:'seed-post-api',authorId:arjun.id,title:'Designing a reliable REST API from day one',content:'Build predictable endpoints, validate inputs and keep errors consistent.\n\n## A consistent response\n```json\n{"success":true,"data":{},"message":"OK"}\n```\n\nUse ownership checks on write operations.',tags:['API Design','Node.js'],views:94},{id:'seed-post-git',authorId:maya.id,title:'My first meaningful open-source contribution',content:'Start with a small issue, reproduce it, read the guidelines and ask good questions. Document your change clearly and be kind to reviewers.',tags:['Open Source','Git'],views:71},{id:'seed-post-demo',authorId:demo.id,title:'Lessons from building a portfolio API',content:'I learned that the database schema, API contract and UI need to evolve together. Test the flow from registration to profile updates.',tags:['PostgreSQL','TypeScript'],views:18}];
 for(const post of posts)await db.blogPost.upsert({where:{id:post.id},update:{},create:post});
 await db.project.upsert({where:{id:'seed-project-demo'},update:{},create:{id:'seed-project-demo',title:'TaskBoard',description:'A personal project management application with an authenticated API, status tracking and intuitive workflow.',techStack:['React','Node.js','PostgreSQL'],userId:demo.id}});
 const skill=await db.skill.findUniqueOrThrow({where:{userId_normalizedName:{userId:demo.id,normalizedName:'react'}}});
 await db.endorsement.upsert({where:{skillId_endorserId:{skillId:skill.id,endorserId:priya.id}},update:{},create:{skillId:skill.id,endorserId:priya.id}});
 await db.notification.upsert({where:{id:'seed-notification-request'},update:{},create:{id:'seed-notification-request',recipientId:demo.id,actorId:sana.id,kind:'REQUEST',message:'Sana Khan sent you a connection request.'}});
 await db.notification.upsert({where:{id:'seed-notification-endorsement'},update:{},create:{id:'seed-notification-endorsement',recipientId:demo.id,actorId:priya.id,kind:'ENDORSEMENT',message:'Priya Raman endorsed your React skill.'}});
 console.log('Demo ready: demo@example.test / '+password);
}
main().finally(()=>db.$disconnect()).catch(e=>{console.error(e);process.exitCode=1});
