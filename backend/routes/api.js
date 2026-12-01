import {Router} from 'express';
import {rateLimit} from 'express-rate-limit';
import multer from 'multer';
import sharp from 'sharp';
import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {auth,admin,id,text,fail} from '../middleware/security.js';
import * as s from '../controllers/shop.js';
export const api=Router();
const limited=rateLimit({windowMs:15*60*1000,max:35,standardHeaders:'draft-8',legacyHeaders:false,message:{error:'Too many requests; try again later'}});
api.get('/health',async(req,res)=>{await s.rows('SELECT 1');res.json({ok:true})});
api.post('/auth/register',limited,s.register);api.post('/auth/login',limited,s.login);api.post('/auth/logout',s.logout);
api.get('/products',s.products);api.get('/products/:id',s.product);api.get('/categories',s.categories);
api.post('/contact',limited,s.contact);api.post('/newsletter',limited,s.newsletter);
api.get('/users/me',auth,(req,res)=>res.json(req.user));api.get('/cart',auth,s.cart);api.put('/cart/:id',auth,s.changeCart);api.get('/orders',auth,s.orders);api.post('/orders',auth,s.checkout);api.get('/orders/:id',auth,s.order);
const a=Router();api.use('/admin',auth,admin,a);
a.get('/dashboard',async(req,res)=>{const [stats,recent,activity]=await Promise.all([s.one(`SELECT (SELECT count(*) FROM products WHERE active) products,(SELECT count(*) FROM users) users,(SELECT count(*) FROM orders) orders,COALESCE((SELECT sum(total_cents) FROM orders WHERE status='Delivered'),0) revenue`),s.rows('SELECT id,name,status,total_cents,created_at FROM orders ORDER BY id DESC LIMIT 8'),s.rows(`SELECT * FROM (SELECT 'Order updated' AS kind,'#'||id AS label,updated_at AS at FROM orders UNION ALL SELECT 'Account registered',name,created_at FROM users UNION ALL SELECT 'Product created',name,created_at FROM products) e ORDER BY at DESC LIMIT 10`)]);res.json({stats,recent,activity})});
const search=z.object({q:text(120,0).default(''),page:z.coerce.number().int().min(1).max(10000).default(1),status:z.enum(['Pending','Processing','Shipped','Delivered']).optional()});
const statuses=z.enum(['Pending','Processing','Shipped','Delivered']);
for(const [path,sql] of Object.entries({products:"SELECT * FROM products WHERE active AND name ILIKE '%'||$1||'%'",users:"SELECT id,name,email,role,created_at FROM users WHERE (name||' '||email) ILIKE '%'||$1||'%'",orders:"SELECT * FROM orders WHERE (name||' '||email||' #'||id) ILIKE '%'||$1||'%' AND ($3::text IS NULL OR status=$3)",categories:"SELECT * FROM categories WHERE name ILIKE '%'||$1||'%'"})){a.get('/'+path,async(req,res)=>{const q=search.parse(req.query);const result=await s.rows(sql+' ORDER BY id DESC LIMIT 26 OFFSET $2',[q.q,(q.page-1)*25,...(path==='orders'?[q.status]:[])]);res.json({items:result.slice(0,25),more:result.length>25})})}
a.get('/users/:id',async(req,res)=>res.json(await s.one('SELECT id,name,email,role,created_at,(SELECT count(*) FROM orders WHERE user_id=users.id) order_count FROM users WHERE id=$1',[id.parse(req.params.id)])));
/* Admin contact inbox: customer messages are stored in PostgreSQL and visible only to admins. */
a.get('/contact-messages',async(req,res)=>{
  const q=search.parse(req.query);
  const result=await s.rows("SELECT id,name,email,message,created_at FROM contact_messages WHERE (name||' '||email||' '||message) ILIKE '%'||$1||'%' ORDER BY id DESC LIMIT 26 OFFSET $2",[q.q,(q.page-1)*25]);
  res.json({items:result.slice(0,25),more:result.length>25});
});
a.delete('/contact-messages/:id',async(req,res)=>{
  await s.one('DELETE FROM contact_messages WHERE id=$1 RETURNING id',[id.parse(req.params.id)]);
  res.sendStatus(204);
});
a.patch('/orders/:id',async(req,res)=>res.json(await s.one('UPDATE orders SET status=$1,updated_at=now() WHERE id=$2 RETURNING *',[statuses.parse(req.body.status),id.parse(req.params.id)])));
const pSchema=z.object({name:text(160),description:text(4000),category_id:id,price_cents:z.coerce.number().int().min(1).max(100000000),stock:z.coerce.number().int().min(0).max(10000000),image:z.string().regex(/^\/(?:uploads\/[a-f0-9-]+\.webp|products\/[a-z]+\.jpg)$/),rating:z.coerce.number().min(0).max(5),featured:z.boolean(),offer:z.boolean()});
const cols=['name','description','category_id','price_cents','stock','image','rating','featured','offer'];const params=cols.map((_,i)=>'$'+(i+1));
for(const method of ['post','put'])a[method]('/products'+(method==='put'?'/:id':''),async(req,res)=>{const d=pSchema.parse(req.body);const args=cols.map(k=>d[k]);const sql=method==='post'?`INSERT INTO products(${cols}) VALUES(${params}) RETURNING *`:`UPDATE products SET ${cols.map((k,i)=>k+'='+params[i])} WHERE id=$10 AND active RETURNING *`;if(method==='put')args.push(id.parse(req.params.id));res.status(method==='post'?201:200).json(await s.one(sql,args))});
a.delete('/products/:id',async(req,res)=>{await s.one('UPDATE products SET active=false WHERE id=$1 AND active RETURNING id',[id.parse(req.params.id)]);res.sendStatus(204)});
a.post('/categories',async(req,res)=>res.status(201).json(await s.one('INSERT INTO categories(name) VALUES($1) RETURNING *',[text(100).parse(req.body.name)])));
a.put('/categories/:id',async(req,res)=>res.json(await s.one('UPDATE categories SET name=$1 WHERE id=$2 RETURNING *',[text(100).parse(req.body.name),id.parse(req.params.id)])));
a.delete('/categories/:id',async(req,res)=>{await s.one('DELETE FROM categories WHERE id=$1 RETURNING id',[id.parse(req.params.id)]);res.sendStatus(204)});
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024,files:1,fields:0}});
a.post('/uploads',upload.single('image'),async(req,res)=>{if(!req.file)throw fail(400,'Choose an image');const file=randomUUID()+'.webp';const img=sharp(req.file.buffer,{limitInputPixels:18000000});try{const {format}=await img.metadata();if(!['jpeg','png','webp'].includes(format))throw Error();await img.rotate().resize({width:1400,height:1400,fit:'inside',withoutEnlargement:true}).webp({quality:85}).toFile(req.app.locals.uploadDir+'/'+file)}catch{throw fail(400,'Upload a valid JPEG, PNG, or WebP image under 5 MB')}res.status(201).json({image:'/uploads/'+file})});
