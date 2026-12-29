import 'dotenv/config';
import { z } from 'zod';
const schema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  PORT: z.coerce.number().int().min(1).default(4000),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  API_URL: z.string().url().default('http://localhost:4000'),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  COOKIE_SECURE: z.enum(['true','false']).default('false').transform(v=>v==='true'),
  COOKIE_SAME_SITE: z.enum(['lax','none','strict']).default('lax'),
  NODE_ENV: z.string().default('development')
});
export const config = schema.parse(process.env);
if(config.COOKIE_SAME_SITE==='none' && !config.COOKIE_SECURE) throw new Error('SameSite=None requires secure cookies.');
if(config.NODE_ENV==='production' && !config.COOKIE_SECURE) throw new Error('Production requires COOKIE_SECURE=true.');
export const githubEnabled=!!(config.GITHUB_CLIENT_ID && config.GITHUB_CLIENT_SECRET);
export const cloudinaryEnabled=!!(config.CLOUDINARY_CLOUD_NAME && config.CLOUDINARY_API_KEY && config.CLOUDINARY_API_SECRET);
