const c=require('./container');
(async()=>{const db=c.get('db');
await db.query(require('fs').readFileSync(__dirname+'/../database/schema.sql','utf8'));
if(!(await c.get('categories').all()).length){
 for(const n of ['Rings','Earrings','Necklaces','Pendants','Chains','Bracelets','Bangles','Mangalsutra','Anklets','Nose Pins'])await c.get('categories').add(n);
 const cats=await c.get('categories').all(),styles=['Pearl','Solitaire','Emerald','Ruby','Classic','Twisted','Floral','Heart','Evil Eye','Minimal'];
 for(const k of cats)for(const [i,s] of styles.entries())await c.get('products').save(null,{name:`${s} ${k.name.replace(/s$/,'')}`,category_id:k.id,price:799+i*250+k.id*40,stock:20,description:`Demo ${s.toLowerCase()} piece for testing.`,active:'on'})}
console.log('Seeded');await db.end()})();
