require('dotenv').config();
const {Pool}=require('pg'), {createClient}=require('redis');
const {ProductRepo,CategoryRepo,OrderRepo}=require('./repos');
const {OrderService,MediaService,payments}=require('./services');
class Container{
  #f=new Map(); #i=new Map();
  register(n,f){this.#f.set(n,f);return this}
  get(n){if(!this.#i.has(n))this.#i.set(n,this.#f.get(n)(this));return this.#i.get(n)}
}
module.exports=new Container()
 .register('db',()=>new Pool({connectionString:process.env.DATABASE_URL}))
 .register('redis',()=>{const r=createClient({url:process.env.REDIS_URL});r.on('error',e=>console.error(e.message));return r})
 .register('products',c=>new ProductRepo(c.get('db')))
 .register('categories',c=>new CategoryRepo(c.get('db')))
 .register('orders',c=>new OrderRepo(c.get('db')))
 .register('payments',()=>payments(process.env))
 .register('orderService',c=>new OrderService(c.get('db'),c.get('orders'),c.get('payments')))
 .register('media',c=>new MediaService(c.get('redis')));
