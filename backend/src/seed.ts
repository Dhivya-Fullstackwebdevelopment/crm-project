import {db} from './db.js';
import bcrypt from 'bcryptjs';
const email=process.env.ADMIN_EMAIL, password=process.env.ADMIN_PASSWORD;
if(!email||!password||password.length<10) throw Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters)');
await db.user.upsert({where:{email},update:{},create:{email,password:await bcrypt.hash(password,12)}}); await db.$disconnect();
