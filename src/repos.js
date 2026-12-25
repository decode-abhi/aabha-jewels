class Repo{constructor(db){this.db=db} async q(s,p){return (await this.db.query(s,p)).rows}}
class ProductRepo extends Repo{
  list({cat,search,all,page=1,min,max,sort}={}){
    const order={low:'p.price',high:'p.price DESC'}[sort]||'p.id DESC';return this.q(`SELECT p.*,c.name category FROM products p JOIN categories c ON c.id=p.category_id
    WHERE ($1::text IS NULL OR c.slug=$1) AND ($2::text IS NULL OR p.name ILIKE '%'||$2||'%') AND (p.active OR $3) AND p.price BETWEEN $5 AND $6
    ORDER BY ${order} LIMIT 24 OFFSET $4`,[cat||null,search||null,!!all,(Math.max(1,parseInt(page)||1)-1)*24,+min||0,+max||2e9])}
  async get(id){return (await this.q('SELECT * FROM products WHERE id=$1',[+id||0]))[0]}
  async save(id,d){const v=[d.name,d.category_id,d.price,d.stock,d.description,d.active==='on',d.image||null,d.video||null];
    return id?this.q(`UPDATE products SET name=$1,category_id=$2,price=$3,stock=$4,description=$5,active=$6,image=COALESCE($7,image),video=COALESCE($8,video) WHERE id=$9`,[...v,id])
      :this.q(`INSERT INTO products(name,category_id,price,stock,description,active,image,video) VALUES($1,$2,$3,$4,$5,$6,$7,$8)`,v)}
  hide(id){return this.q('UPDATE products SET active=false WHERE id=$1',[id])}
}
class CategoryRepo extends Repo{
  all(){return this.q('SELECT * FROM categories ORDER BY name')}
  live(){return this.q('SELECT * FROM categories c WHERE EXISTS(SELECT 1 FROM products p WHERE p.category_id=c.id AND p.active) ORDER BY name')}
  add(n){return this.q('INSERT INTO categories(name,slug) VALUES($1,$2) ON CONFLICT DO NOTHING',[n,n.toLowerCase().replace(/[^a-z0-9]+/g,'-')])}
  rename(id,n){return this.q('UPDATE categories SET name=$2 WHERE id=$1',[id,n])}
  remove(id){return this.q('DELETE FROM categories WHERE id=$1 AND NOT EXISTS(SELECT 1 FROM products WHERE category_id=$1)',[id])}
}
class OrderRepo extends Repo{
  all(){return this.q('SELECT * FROM orders ORDER BY id DESC LIMIT 200')}
}
module.exports={ProductRepo,CategoryRepo,OrderRepo};
