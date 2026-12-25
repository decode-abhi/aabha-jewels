// Downloads free stock photos and a hero video from Pexels. Run: npm run media
const fs=require('fs/promises'),path=require('path'),c=require('../src/container');
const root=path.join(__dirname,'..'),key=process.env.PEXELS_API_KEY;
const api=async u=>{const r=await fetch('https://api.pexels.com/'+u,{headers:{Authorization:key}});if(!r.ok)throw Error('Pexels error '+r.status);return r.json()};
const save=async(url,file)=>{const r=await fetch(url);if(!r.ok)throw Error('Download failed');await fs.writeFile(file,Buffer.from(await r.arrayBuffer()))};
(async()=>{if(!key)throw Error('Add PEXELS_API_KEY to .env');
 const db=c.get('db'),credits=[];await fs.mkdir(path.join(root,'uploads'),{recursive:true});
 for(const k of await c.get('categories').all()){
  const {photos}=await api(`v1/search?per_page=10&query=${encodeURIComponent(k.name+' jewellery')}`);
  const {rows}=await db.query("SELECT id FROM products WHERE category_id=$1 AND (image IS NULL OR image LIKE 'pexels-%') ORDER BY id",[k.id]);
  if(!photos.length)continue;
  for(const [i,p] of rows.entries()){const ph=photos[i%photos.length],name=`pexels-${ph.id}.jpg`;
   await save(ph.src.large,path.join(root,'uploads',name));await db.query('UPDATE products SET image=$2 WHERE id=$1',[p.id,name]);credits.push(`${name}: ${ph.photographer} ${ph.url}`)}
  console.log(k.name,'done')}
 const {videos}=await api('videos/search?per_page=1&orientation=landscape&query=jewellery');
 const f=videos[0]?.video_files.filter(v=>v.file_type==='video/mp4'&&v.width<=1920).sort((a,b)=>b.width-a.width)[0];
 if(f){await save(f.link,path.join(root,'frontend/public/hero.mp4'));credits.push('hero.mp4: '+videos[0].url)}
 await fs.writeFile(path.join(root,'uploads/credits.txt'),[...new Set(credits)].join('\n'));await db.end()})().catch(e=>{console.error(e.message);process.exit(1)});
