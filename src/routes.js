const express=require('express'),multer=require('multer'),crypto=require('crypto'),path=require('path');
const {e,inr,img,layout,grid,home,toolbar,adminView}=require('../frontend/views');
const art=require('../frontend/art');
module.exports=c=>{
 const r=express.Router(),P=c.get('products'),C=c.get('categories'),S=c.get('orderService');
 const page=async(res,t,b)=>res.send(layout(t,b,await C.live(),Object.values(res.req.session.cart||{}).reduce((a,n)=>a+n,0)));
 r.get('/',async(q,res)=>{const n=Math.max(1,parseInt(q.query.page)||1),{cat='',s='',min='',max='',sort=''}=q.query,qs=o=>'?'+new URLSearchParams({cat,s,min,max,sort,...o});
  await page(res,'Happy Jewellers',`${home(await C.live(),!cat&&!s&&!min&&!max&&!sort&&n===1)}${toolbar({cat,min,max,sort,qs})}${grid(await P.list({cat,search:s,page:n,min,max,sort}))}
  <p>${n>1?`<a href="${e(qs({page:n-1}))}">Previous</a> `:''}<a href="${e(qs({page:n+1}))}">Next</a>`)});
 r.get('/product/:id',async(q,res)=>{const p=await P.get(q.params.id);if(!p?.active)return res.sendStatus(404);
  await page(res,p.name,`<div class=detail><div><img src="${e(img(p))}" alt="${e(p.name)}">${p.video?`<video controls src="/media/${e(p.video)}"></video>`:''}</div><div><h1>${e(p.name)}</h1><h2>${inr(p.price)}</h2><p>${e(p.description)}<p>${p.stock} in stock<form method=post action=/cart><input type=hidden name=id value=${p.id}><button>Add to cart</button></form></div></div>`)});
 r.use(express.static(path.join(__dirname,'../frontend/public')));
 r.get('/category-art/:slug',(q,res)=>res.type('svg').send(art(q.params.slug,0)));
 r.get('/category-image/:slug',async(q,res)=>{const p=(await P.list({cat:q.params.slug})).find(x=>x.image);res.redirect(p?'/media/'+p.image:'/category-art/'+encodeURIComponent(q.params.slug))});
 r.get('/placeholder/:id',async(q,res)=>{const p=await P.get(q.params.id),k=(await C.all()).find(x=>x.id===p?.category_id);res.type('svg').send(art(k?.slug,+q.params.id||0))});
 r.get('/media/:f',async(q,res)=>{let b;try{b=await c.get('media').get(q.params.f)}catch{return res.sendStatus(404)}
  res.type(path.extname(q.params.f)).set({'cache-control':'max-age=86400','accept-ranges':'bytes','x-content-type-options':'nosniff'});
  const g=q.range(b.length);if(Array.isArray(g)){const{start,end}=g[0];return res.status(206).set('content-range',`bytes ${start}-${end}/${b.length}`).send(b.subarray(start,end+1))}res.send(b)});
 r.post('/cart',(q,res)=>{const cart=q.session.cart||={},id=parseInt(q.body.id);if(id){const n=q.body.remove?0:(cart[id]||0)+1;n?cart[id]=Math.min(n,10):delete cart[id]}res.redirect('/cart')});
 r.get('/cart',async(q,res)=>{let total=0,rows='';for(const[id,n]of Object.entries(q.session.cart||{})){const p=await P.get(id);if(!p)continue;total+=p.price*n;
   rows+=`<tr><td>${e(p.name)}<td>${n}<td>${inr(p.price*n)}<td><form method=post><input type=hidden name=id value=${p.id}><button name=remove value=1>Remove</button></form>`}
  await page(res,'Cart',rows?`<h1>Your cart</h1><table>${rows}</table><h2>Total ${inr(total)}</h2><form method=post action=/checkout><input name=name placeholder=Name required> <input name=phone placeholder=Phone pattern="[0-9]{10}" required> <textarea name=address placeholder=Address required></textarea><select name=method>${Object.entries(c.get('payments')).map(([k,v])=>`<option value=${k}>${v.label}</option>`).join('')}</select> <button>Place order</button></form>`:'<h1>Your cart is empty</h1><a href=/>Browse jewellery</a>')});
 r.post('/checkout',async(q,res)=>{const o=await S.place(q.session.cart||{},q.body,q.body.method);q.session.cart={};
  let info;try{info=await S.pay_start(o)}catch(x){await S.setStatus(o.id,'cancelled');throw x}
  if(!info.ref)return page(res,'Order placed',`<h1>Order #${o.id} placed</h1><p>Total ${inr(o.total)}`);
  const opts=JSON.stringify({key:info.key,order_id:info.ref,name:'Happy Jewellers'});
  await page(res,'Pay',`<h1>Pay ${inr(o.total)}</h1><form id=f method=post action=/pay/${o.id}><input type=hidden name=pid><input type=hidden name=sig></form><button id=b>Pay now</button><script src=https://checkout.razorpay.com/v1/checkout.js></script><script>b.onclick=()=>new Razorpay({...${opts},handler:x=>{f.pid.value=x.razorpay_payment_id;f.sig.value=x.razorpay_signature;f.submit()}}).open()</script>`)});
 r.post('/pay/:id',async(q,res)=>{await S.confirm(+q.params.id,q.body.pid,q.body.sig);await page(res,'Paid','<h1>Payment received</h1>')});

 const admin=express.Router();r.use('/admin',admin);
 admin.get('/login',(q,res)=>page(res,'Login','<h1>Admin login</h1><form method=post><input type=password name=password required><button>Log in</button></form>'));
 admin.post('/login',async(q,res)=>{await new Promise(k=>setTimeout(k,800));if(process.env.ADMIN_PASSWORD&&q.body.password===process.env.ADMIN_PASSWORD){q.session.admin=true;return res.redirect('/admin')}res.redirect('/admin/login')});
 admin.use((q,res,next)=>q.session.admin?next():res.redirect('/admin/login'));
 admin.get('/',async(q,res)=>{const cats=await C.all(),n=Math.max(1,+q.query.page||1),ps=await P.list({all:true,page:n}),os=await c.get('orders').all();
  const edit=q.query.edit?await P.get(q.query.edit):{};
  await page(res,'Admin',adminView({cats,n,ps,os,edit}))});
 const types={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','video/mp4':'.mp4'};
 const up=multer({limits:{fileSize:50e6},fileFilter:(q,f,k)=>k(null,!!types[f.mimetype]),storage:multer.diskStorage({destination:path.join(__dirname,'../uploads'),filename:(q,f,k)=>k(null,crypto.randomUUID()+types[f.mimetype])})});
 admin.post('/product{/:id}',up.fields([{name:'image',maxCount:1},{name:'video',maxCount:1}]),async(q,res)=>{await P.save(q.params.id,{...q.body,image:q.files?.image?.[0].filename,video:q.files?.video?.[0].filename});res.redirect('/admin')});
 admin.post('/category',async(q,res)=>{await C.add(q.body.name.trim());res.redirect('/admin')});
 admin.post('/category/:id',async(q,res)=>{q.body.remove?await C.remove(q.params.id):await C.rename(q.params.id,q.body.name.trim());res.redirect('/admin')});
 admin.post('/order/:id',async(q,res)=>{await S.setStatus(+q.params.id,q.body.status);res.redirect('/admin')});
 admin.post('/hide/:id',async(q,res)=>{await P.hide(q.params.id);res.redirect('/admin')});
 return r};
