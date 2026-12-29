import { registerSchema,profileSchema,projectSchema,searchSchema,connectionPair,normalizeSkill } from '../src/validation.js';
import { tokenFor,verifyToken } from '../src/auth.js';
import { describe,test,expect } from '@jest/globals';
describe('validation and authentication',()=>{
 test('normalizes registration email and username',()=>{expect(registerSchema.parse({name:'  Alex  ',username:'Alex_01',email:'A@EXAMPLE.COM',password:'Example123'})).toEqual({name:'Alex',username:'alex_01',email:'a@example.com',password:'Example123'})});
 test('rejects unsafe usernames and short passwords',()=>{expect(registerSchema.safeParse({name:'Test',username:'bad name',email:'a@example.com',password:'short'}).success).toBe(false)});
 test('rejects passwords over bcrypt byte limit',()=>{expect(registerSchema.safeParse({name:'Test',username:'test',email:'a@example.com',password:'é'.repeat(40)}).success).toBe(false)});
 test('normalizes and deduplicates skills',()=>{expect(normalizeSkill('  React   Native ')).toBe('react native');expect(profileSchema.parse({name:'Dev',headline:'',bio:'',location:'',githubUrl:'',websiteUrl:'',skills:['React',' react ','Node.js']}).skills).toEqual(['react','Node.js'])});
 test('rejects unsafe external links',()=>{expect(projectSchema.safeParse({title:'x',description:'d',techStack:[],repoUrl:'javascript:alert(1)',liveUrl:''}).success).toBe(false)});
 test('accepts empty optional urls as null',()=>{expect(projectSchema.parse({title:'x',description:'d',techStack:[],repoUrl:'',liveUrl:null}).repoUrl).toBeNull()});
 test('enforces pagination bounds',()=>{expect(searchSchema.safeParse({page:'0'}).success).toBe(false);expect(searchSchema.parse({page:'2'}).page).toBe(2)});
 test('pair key is independent of request direction',()=>expect(connectionPair('a','b')).toBe(connectionPair('b','a')));
 test('verifies signed JWT and rejects modified token',()=>{const token=tokenFor('abc');expect(verifyToken(token)).toBe('abc');expect(verifyToken(token+'x')).toBeNull();expect(verifyToken(null)).toBeNull()});
});
