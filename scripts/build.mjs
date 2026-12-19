import { cp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
const routes = {'/':['index.html','text/html; charset=utf-8'],'/style.css':['style.css','text/css; charset=utf-8'],'/app.mjs':['app.mjs','text/javascript; charset=utf-8'],'/model.mjs':['model.mjs','text/javascript; charset=utf-8']};
const html = Object.fromEntries(await Promise.all(Object.entries(routes).map(async ([path,[file,type]])=>[path,[await readFile('public/'+file,'utf8'),type]])));
await rm('dist',{force:true,recursive:true});
await mkdir('dist/server',{recursive:true});
await cp('.openai','dist/.openai',{recursive:true});
await cp('drizzle','dist/drizzle',{recursive:true});
await writeFile('dist/server/index.js',(await readFile('public/model.mjs','utf8'))+'\nconst assets = '+JSON.stringify(html)+';\n'+await readFile('worker/main.mjs','utf8'));
