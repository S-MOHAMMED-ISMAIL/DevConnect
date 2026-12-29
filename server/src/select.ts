import type { Prisma } from '@prisma/client';
export const publicUser={id:true,username:true,name:true,headline:true,bio:true,location:true,avatarUrl:true,githubUrl:true,websiteUrl:true} satisfies Prisma.UserSelect;
export const connectionInclude={requester:{select:publicUser},addressee:{select:publicUser}} satisfies Prisma.ConnectionInclude;
export const postInclude={author:{select:publicUser}} satisfies Prisma.BlogPostInclude;
export const notificationInclude={actor:{select:publicUser}} satisfies Prisma.NotificationInclude;
export const developerSelect={...publicUser,skills:{select:{id:true,name:true}},_count:{select:{sentConnections:{where:{status:'ACCEPTED'}},receivedConnections:{where:{status:'ACCEPTED'}}}}} satisfies Prisma.UserSelect;
export const developerResult=<T extends {_count:{sentConnections:number;receivedConnections:number}}>(u:T)=>{const {_count,...rest}=u; return {...rest,connectionCount:_count.sentConnections+_count.receivedConnections}};
