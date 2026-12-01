import {db} from '../config/db.js';
import bcrypt from 'bcryptjs';
import {email,pass,text} from '../middleware/security.js';
try{const address=email.parse(process.argv[2]);const name=text(100).parse(process.argv[3]||'ShopEase Admin');let password='';for await(const chunk of process.stdin)password+=chunk;const hash=await bcrypt.hash(pass.parse(password.replace(/\r?\n$/,'')),12);await db.query("INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,'admin')",[name,address,hash]);console.log('Admin created')}catch(e){console.error(e.code==='23505'?'Email already exists':e.message);process.exitCode=1}finally{await db.end()}
