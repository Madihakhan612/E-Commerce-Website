import jwt from 'jsonwebtoken';
import {db} from '../config/db.js';
import {z} from 'zod';
const secret=process.env.JWT_SECRET;
if(!secret||secret.length<32||secret.startsWith('REPLACE')) throw new Error('Set a random JWT_SECRET of at least 32 characters');
export const fail=(status,message)=>Object.assign(new Error(message),{status});
export const id=z.coerce.number().int().min(1).max(2147483647);
export const text=(n,min=1)=>z.string().trim().min(min).max(n);
export const email=z.string().trim().toLowerCase().email().max(254);
export const pass=z.string().min(12).refine(s=>Buffer.byteLength(s)<=72,'Password must fit in 72 bytes');
export const session=(res,user)=>res.cookie('shop_session',jwt.sign({},secret,{algorithm:'HS256',subject:String(user.id),expiresIn:'8h',issuer:'shopease'}),{...cookie,maxAge:28800000});
export const cookie={httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/api'};
export async function auth(req,res,next){let claims;try{const t=req.headers.cookie?.match(/(?:^|;\s*)shop_session=([^;]+)/)?.[1];claims=jwt.verify(t,secret,{algorithms:['HS256'],issuer:'shopease'})}catch{throw fail(401,'Please sign in')};const {rows:[user]}=await db.query('SELECT id,name,email,role,created_at FROM users WHERE id=$1',[claims.sub]);if(!user)throw fail(401,'Please sign in');req.user=user;next()}
export function admin(req,res,next){if(req.user.role!=='admin')throw fail(403,'Admin access required');next()}
