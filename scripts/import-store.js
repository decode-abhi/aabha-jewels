// Imports products, photos, logo and banners from your own Shopify store. Run: npm run import
const fs=require('fs/promises'),path=require('path'),c=require('../src/container');
const site='https://happyjewellers.com',root=path.join(__dirname,'..'),pub=path.join(root,'frontend/public');
const cols={rings:'Rings',earring:'Earrings','necklace-set':'Necklace Sets',pendants:'Pendants',mangalsutra:'Mangalsutra',bracelets:'Bracelets',chain:'Chains','gifting-item':'Gifts'};
const banners=['Slider-1_81944dd9-bf92-499c-b5e5-378bed50dfaa.jpg','Slider-2_c5ee79d9-df45-44b1-ae3a-a0beddd9a361.jpg','Slider-3.jpg','Slider-4.jpg','banner_796d52ad-ec49-4d8d-8e7c-bad7921e9fcc.jpg'];
const save=async(url,file)=>{const r=await fetch(url);if(!r.ok)throw Error(r.status+' '+url);await fs.writeFile(file,Buffer.from(await r.arrayBuffer()))};
(async()=>{const db=c.get('db'),C=c.get('categories');let n=0;
 await fs.mkdir(path.join(root,'uploads'),{recursive:true});await fs.mkdir(path.join(pub,'banners'),{recursive:true});
 await save(site+'/cdn/shop/files/Happy-Logo.png?height=100',path.join(pub,'logo.png')).catch(e=>console.log(e.message));
 for(const [i,b] of banners.entries())await save(`${site}/cdn/shop/files/${b}?width=1600`,path.join(pub,`banners/${i+1}.jpg`)).catch(e=>console.log(e.message));
 for(const [handle,name] of Object.entries(cols)){
  const r=await fetch(`${site}/collections/${handle}/products.json?limit=30`);if(!r.ok){console.log(name,'skipped',r.status);continue}
  await C.add(name);const cat=(await C.all()).find(x=>x.name===name);
  for(const p of (await r.json()).products){const v=p.variants[0],price=Math.round(+v.price),src=p.images[0]?.src;if(!price||!src)continue;
   const u=new URL(src),file=`hj-${p.id}${path.extname(u.pathname)}`;u.searchParams.set('width','900');
   if((await db.query('SELECT 1 FROM products WHERE image=$1',[file])).rowCount)continue;
   try{await save(u,path.join(root,'uploads',file))}catch(e){console.log(e.message);continue}
   await c.get('products').save(null,{name:p.title,category_id:cat.id,price,stock:v.available?1:0,description:(p.body_html||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').trim(),active:'on',image:file});n++}
  console.log(name,'done')}
 if(n)await db.query("UPDATE products SET active=false WHERE image IS NULL OR image NOT LIKE 'hj-%'");
 console.log('Imported',n);await db.end()})().catch(e=>{console.error(e.message);process.exit(1)});
