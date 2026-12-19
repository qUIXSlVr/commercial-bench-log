export const checks=['Electrical','Environmental','Interference','Stress screening'];
export const options=['Not recorded','Pass','Fail','Not applicable'];
export function summarize(results){
 const values=checks.map(k=>results[k]);
 if(values.includes('Fail'))return 'Needs review';
 if(values.some(v=>!options.slice(1).includes(v)))return 'Incomplete';
 if(!values.includes('Pass'))return 'No results recorded';
 return 'All recorded checks passed';
}
export function record(fields, results, id, time){
 for(const k of ['unit','operator','procedure','revision'])if(typeof fields[k]!=='string'||!fields[k].trim())throw new Error('Enter unit, technician, procedure ID, and revision.');
 if(!['Production screening','Qualification'].includes(fields.kind))throw new Error('Choose a run type.');
 if(checks.some(k=>!options.includes(results[k])))throw new Error('Choose a valid result.');
 const review=summarize(results);
 if(review==='Needs review'&&!fields.notes?.trim())throw new Error('Add an observation or evidence reference for a failed check.');
 return {id,time,unit:fields.unit.trim(),operator:fields.operator.trim(),procedure:fields.procedure.trim(),revision:fields.revision.trim(),kind:fields.kind,notes:fields.notes?.trim()||'',results:Object.fromEntries(checks.map(k=>[k,results[k]])),review};
}
