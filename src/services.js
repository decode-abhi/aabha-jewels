const crypto=require('crypto'), fs=require('fs/promises'), path=require('path');
class PaymentStrategy{async start(){return{}} verify(){return true}}
class Cod extends PaymentStrategy{label='Cash on delivery';status='placed'}
class Mock extends PaymentStrategy{label='Test payment (no money)';status='paid'}
class Razorpay extends PaymentStrategy{
  label='Razorpay (test mode)';status='pending';
  constructor(id,secret){super();this.id=id;this.secret=secret}
  async start(o){const r=await fetch('https://api.razorpay.com/v1/orders',{method:'POST',headers:{'content-type':'application/json',authorization:'Basic '+Buffer.from(this.id+':'+this.secret).toString('base64')},
    body:JSON.stringify({amount:o.total*100,currency:'INR',receipt:'order_'+o.id})});if(!r.ok)throw Error('Razorpay order failed');return{ref:(await r.json()).id,key:this.id}}
  verify(ref,pid,sig){const h=crypto.createHmac('sha256',this.secret).update(ref+'|'+pid).digest('hex');return h===sig}
}
const payments=e=>({cod:new Cod(),...(e.ALLOW_TEST_PAYMENT==='true'&&{mock:new Mock()}),...(e.RAZORPAY_KEY_ID&&{razorpay:new Razorpay(e.RAZORPAY_KEY_ID,e.RAZORPAY_KEY_SECRET)})});
class OrderService{
  constructor(db,repo,pay){Object.assign(this,{db,repo,pay})}
  async tx(fn){const c=await this.db.connect();try{await c.query('BEGIN');const r=await fn(c);await c.query('COMMIT');return r}
    catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}}
  place(cart,cust,method){const p=this.pay[method];if(!p)throw Error('Unknown payment method');
    return this.tx(async c=>{let total=0;const items=[];
      for(const id of Object.keys(cart).sort()){const qty=cart[id];
        const {rows:[x]}=await c.query('SELECT * FROM products WHERE id=$1 AND active FOR UPDATE',[id]);
        if(!x||x.stock<qty)throw Error((x?.name||'An item')+' is out of stock');
        await c.query('UPDATE products SET stock=stock-$2 WHERE id=$1',[id,qty]);total+=x.price*qty;items.push([id,qty,x.price])}
      if(!items.length)throw Error('Your cart is empty');
      const {rows:[o]}=await c.query('INSERT INTO orders(name,phone,address,method,status,total) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',[cust.name,cust.phone,cust.address,method,p.status,total]);
      for(const i of items)await c.query('INSERT INTO order_items VALUES($1,$2,$3,$4)',[o.id,...i]);
      return o})}
  async pay_start(o){const info=await this.pay[o.method].start(o);if(info.ref)await this.db.query('UPDATE orders SET ref=$2 WHERE id=$1',[o.id,info.ref]);return info}
  async confirm(id,pid,sig){const {rows:[o]}=await this.db.query("SELECT * FROM orders WHERE id=$1 AND status='pending'",[id]);
    if(!o||!this.pay.razorpay?.verify(o.ref,pid,sig))throw Error('Payment could not be verified');
    await this.db.query("UPDATE orders SET status='paid' WHERE id=$1 AND status='pending'",[id])}
  setStatus(id,s){return this.tx(async c=>{
    const {rows:[o]}=await c.query('SELECT status FROM orders WHERE id=$1 FOR UPDATE',[id]);if(!o||o.status==='cancelled')return;
    if(s==='cancelled')await c.query('UPDATE products p SET stock=p.stock+i.qty FROM order_items i WHERE i.order_id=$1 AND i.product_id=p.id',[id]);
    await c.query('UPDATE orders SET status=$2 WHERE id=$1',[id,s])})}
}
class MediaService{
  dir=path.join(__dirname,'../uploads');
  constructor(r){this.r=r}
  async get(name){const file=path.join(this.dir,path.basename(name)),key='media:'+path.basename(name);
    const {commandOptions}=require('redis');
    let b=await this.r.get(commandOptions({returnBuffers:true}),key).catch(()=>null);
    if(!b){b=await fs.readFile(file);if(b.length<10e6)await this.r.set(key,b,{EX:86400}).catch(()=>{})}
    return b}
}
module.exports={OrderService,MediaService,payments};
