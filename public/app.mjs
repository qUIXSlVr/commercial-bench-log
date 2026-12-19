import {checks,options,record,summarize} from './model.mjs';
const $=id=>document.getElementById(id);
const form=$('log');
let items=[], pending=false, requestId=crypto.randomUUID();
function el(node,text){const e=document.createElement(node);e.textContent=text;return e;}
const selects=Object.fromEntries(checks.map((name,index)=>{
 const label=el('label',name),sel=el('select','');sel.name='check'+index;
 for(const value of options){const opt=el('option',value);opt.value=value;sel.append(opt);}
 label.append(sel);$('checks').append(label);return [name,sel];
}));
const results=()=>Object.fromEntries(checks.map(name=>[name,selects[name].value]));
function summary(){$('summary').textContent=summarize(results());}
async function request(method='GET',data){
 const r=await fetch('/api/records',{method,cache:'no-store',...(data?{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})});
 let result;try{result=await r.json();}catch{throw Error('Open the private site while signed in and try again.');}
 if(!r.ok)throw Error(result.error||'Could not reach record storage.');
 return result;
}
async function showHistory(){
 const list=$('history-list');list.replaceChildren(el('p','Loading saved records…'));$('download').disabled=true;
 try{items=(await request()).records;list.replaceChildren();$('count').textContent=items.length?'('+items.length+')':'';$('download').disabled=!items.length;
 if(!items.length)list.append(el('p','No saved records yet.'));
 for(const x of items){
 const row=el('details','');row.className='history-row';
 row.append(el('summary',x.unit+' · '+x.review+' · '+new Date(x.time).toLocaleDateString()));
 const details=el('dl','');
 for(const [label,value] of Object.entries({Technician:x.operator,Procedure:x.procedure+' rev '+x.revision,'Run type':x.kind,Recorded:new Date(x.time).toLocaleString(),...x.results,Observations:x.notes||'None'})){details.append(el('dt',label),el('dd',value));}
 row.append(details);list.append(row);
 }}catch(err){items=[];list.replaceChildren(el('p',err.message));}
}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{
 for(const tab of document.querySelectorAll('[data-view]'))tab.setAttribute('aria-pressed',String(tab===b));
 $('record').hidden=b.dataset.view!=='record';$('history').hidden=b.dataset.view!=='history';
 if(b.dataset.view==='history')showHistory();
}));
$('sample').addEventListener('click',()=>{
 if([...form.querySelectorAll('input,textarea')].some(e=>e.value.trim())){$('message').textContent='Sample not loaded: this form already has entries.';return;}
 for(const [k,v] of Object.entries({unit:'SAMPLE-001',operator:'Demo technician',procedure:'DEMO-QA',revision:'1',notes:'Fictional record for trying the app.'}))form.elements.namedItem(k).value=v;
 selects.Electrical.value='Pass';selects.Interference.value='Not applicable';
 summary();$('message').textContent='Sample loaded. Nothing saved yet.';
});
form.addEventListener('change',summary);
form.addEventListener('submit',async e=>{
 e.preventDefault();if(pending)return;
 pending=true;form.querySelectorAll('input,select,textarea,button').forEach(x=>x.disabled=true);
 try{
   form.querySelectorAll('input,select,textarea').forEach(x=>x.disabled=false);
   const fields=Object.fromEntries(new FormData(form)), selected=results();
   form.querySelectorAll('input,select,textarea').forEach(x=>x.disabled=true);
   const item=record(fields,selected,requestId,new Date().toISOString());
   await request('POST',{fields,results:selected,id:requestId});
   form.reset();requestId=crypto.randomUUID();summary();
   $('message').textContent='Saved '+item.unit+'. Find it in Saved records.';
   void showHistory();
 } catch(err){$('message').textContent='Not saved. '+err.message;}
 finally{pending=false;form.querySelectorAll('input,select,textarea,button').forEach(x=>x.disabled=false);}
});
$('download').addEventListener('click',()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify(items,null,2)],{type:'application/json'}));
 const a=el('a','');a.href=url;a.download='bench-log-records.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
summary();showHistory();
