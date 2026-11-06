let catalog;
async function questions() {
  if (!catalog) {
    const response = await fetch(new URL('./data/catalog.json', import.meta.url));
    if (!response.ok) throw new Error('Could not load the challenge catalog.');
    catalog = await response.json();
  }
  return catalog;
}
function events() {
  try { return JSON.parse(localStorage.getItem('queryrank.events') || '[]'); }
  catch { return []; }
}
function track(event, question) {
  const rows = events();
  const day = new Date().toISOString().slice(0, 10);
  if (!rows.some(r => r.event === event && r.question === question && r.day === day)) rows.push({event,question,day});
  try { localStorage.setItem('queryrank.events',JSON.stringify(rows)); } catch {}
}
function metrics() {
  const rows = events(), days = new Set(rows.map(r=>r.day));
  const challenges = [...new Set(rows.map(r=>r.question))].map(challenge=>{
    const has = name => Number(rows.some(r=>r.question===challenge && r.event===name));
    const started=has('challenge_started'),submitted=has('query_submitted'),feedback=has('feedback_viewed'),completed=has('challenge_completed');
    return {challenge,started,submitted,feedback,completed,completion_rate:started&&completed?100:0,before_submit:started&&!submitted?1:0,before_feedback:submitted&&!feedback?1:0,before_completion:feedback&&!completed?1:0};
  });
  return {users:rows.length?1:0,returning_users:days.size>1?1:0,challenges};
}
let busy = false;
async function evaluate(data) {
  if (busy) throw new Error('A query is already being evaluated.');
  const question=(await questions()).find(q=>q.id===data.question);
  if (!question) throw new Error('Choose a valid challenge.');
  if (!['small','medium','large'].includes(data.size) || !Number.isInteger(data.runs) || data.runs<1 || data.runs>20) throw new Error('Choose a dataset and 1 to 20 runs.');
  if (typeof data.sql!=='string' || !data.sql.trim() || data.sql.length>50000) throw new Error('Enter a query of up to 50,000 characters.');
  busy=true; track('query_submitted',question.id);
  const worker = new Worker(new URL('./sql-worker.js',import.meta.url),{type:'module'});
  try {
    const result=await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(new Error('Evaluation exceeded two minutes. Try a smaller dataset or fewer runs.')),120000);
      worker.onmessage=({data:message})=>{clearTimeout(timer);message.error?reject(new Error(message.error)):resolve(message.result);};
      worker.onerror=()=>{clearTimeout(timer);reject(new Error('Browser SQL engine could not start. Reload and try again.'));};
      worker.postMessage({...data,question});
    });
    if(result.correct) track('challenge_completed',question.id);
    return result;
  } finally { worker.terminate(); busy=false; }
}
globalThis.queryrankAPI=async (path,data)=>{
  if(path==='/api/bootstrap') return {token:'',questions:await questions()};
  if(path==='/api/metrics') return metrics();
  if(path==='/api/event') { track(data.event,data.question); return {ok:true}; }
  if(path==='/api/evaluate') return evaluate(data);
  throw new Error('Unsupported browser operation.');
};
document.querySelector('.local').textContent='Browser workspace';
document.querySelector('footer span:last-child').textContent='Browser PostgreSQL · Data stays on this device';
await import('./app.js');
