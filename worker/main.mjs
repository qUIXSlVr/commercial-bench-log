const headers = {
 'Cache-Control':'private, no-store',
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'no-referrer',
 'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors https://chatgpt.com https://*.chatgpt.com",
};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{...headers,'Content-Type':'application/json'}});
async function records(req,env) {
 const owner=req.headers.get('oai-authenticated-user-id');
 if(!owner)return json({error:'Sign in to open saved records.'},401);
 if(!env.DB)return json({error:'Record storage is unavailable.'},503);
 if(req.method==='GET'){
   const query=await env.DB.prepare('SELECT payload FROM bench_records WHERE owner = ? ORDER BY created_at DESC, id DESC LIMIT 200').bind(owner).all();
   return json({records:query.results.map(x=>JSON.parse(x.payload))});
 }
 if(req.method!=='POST')return json({error:'Method not allowed.'},405);
 if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Open Bench Log directly before saving.'},403);
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||''))return json({error:'Expected a JSON record.'},415);
 const reader=req.body?.getReader();
 if(!reader)return json({error:'Missing record.'},400);
 const decoder=new TextDecoder();
 let body='',bytes=0;
 for(;;){
   const {done,value}=await reader.read();if(done)break;
   bytes+=value.byteLength;if(bytes>8192){await reader.cancel();return json({error:'Record is too large.'},413);}
   body+=decoder.decode(value,{stream:true});
 }
 body+=decoder.decode();
 let item;
 try{
   const {fields,results,id}=JSON.parse(body);
   if(typeof id!=='string'||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id))throw Error('Invalid record identifier.');
   for(const [key,size] of Object.entries({unit:80,operator:80,procedure:80,revision:30,kind:30,notes:1800})){
     if(typeof fields?.[key]!=='string'||fields[key].length>size)throw Error('Check the required fields and length limits.');
   }
   item=record(fields,results,id,new Date().toISOString());
 }catch(e){return json({error:e.message||'Invalid record.'},400);}
 const result=await env.DB.prepare('INSERT OR IGNORE INTO bench_records (owner,id,created_at,payload) VALUES (?,?,?,?)').bind(owner,item.id,item.time,JSON.stringify(item)).run();
 return json({saved:true},result.meta?.changes===0?200:201);
}
export default {async fetch(req,env){
 const path=new URL(req.url).pathname;
 if(path==='/api/records'){try{return await records(req,env);}catch{return json({error:'Record storage is temporarily unavailable.'},503);}}
 const asset=Object.hasOwn(assets,path)?assets[path]:null;
 if(!asset)return new Response('Not found',{status:404,headers});
 if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405,headers});
 return new Response(req.method==='HEAD'?null:asset[0],{headers:{...headers,'Content-Type':asset[1]}});
}};
