const express=require('express'),session=require('cookie-session'),c=require('./container');
(async()=>{await c.get('redis').connect();
 if(!process.env.SESSION_SECRET)throw Error('Set SESSION_SECRET in .env');
 const app=express();app.use(express.urlencoded({extended:false}),session({keys:[process.env.SESSION_SECRET],sameSite:'strict',httpOnly:true,maxAge:864e5}),require('./routes')(c));
 app.use((err,q,res,next)=>{console.error(err);res.status(400).send('Something went wrong: '+require('../frontend/views').e(err.message))});
 app.listen(process.env.PORT||3000,()=>console.log('http://localhost:'+(process.env.PORT||3000)))})();
