const $ = id => document.getElementById(id);
let questions = [], current = null, token = '', referenceTab = 'question', resultTab = 'overview', result = null;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inline = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
function markdown(text) {
    let html = '', table = false;
    for (const line of text.split('\n')) {
        if (line.trim().startsWith('|')) {
            if (/^\s*\|[\s:|\-]+\|\s*$/.test(line)) continue;
            const header = !table;
            if (!table) { html += '<div class="table-scroll"><table>'; table = true; }
            html += '<tr>' + line.trim().slice(1,-1).split('|').map(c => `<${header?'th':'td'}>${inline(c.trim())}</${header?'th':'td'}>`).join('') + '</tr>';
            continue;
        }
        if (table) { html += '</table></div>'; table = false; }
        if (/^#{1,3} /.test(line)) { const level = line.match(/^#+/)[0].length; html += `<h${level}>${inline(line.replace(/^#+ /,''))}</h${level}>`; }
        else if (line.startsWith('- ')) html += `<p>&bull; ${inline(line.slice(2))}</p>`;
        else if (line.trim()) html += `<p>${inline(line)}</p>`;
    }
    return html + (table ? '</table></div>' : '');
}
async function api(path, data) {
    if (globalThis.queryrankAPI) return globalThis.queryrankAPI(path, data);
    const response = await fetch(path, data ? {method:'POST',headers:{'Content-Type':'application/json','X-QueryRank-Token':token},body:JSON.stringify(data)} : {});
    const value = await response.json();
    if (!response.ok) throw new Error(value.error || 'Request failed.');
    return value;
}
function event(name) { if (current) api('/api/event',{event:name,question:current.id}).catch(()=>{}); }
function readLocal(key, fallback='') { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } }
function saveDraft() { if (!current) return; try { localStorage.setItem('queryrank.draft.'+current.id,$('sql').value); $('saved').textContent='Draft saved locally'; } catch { $('saved').textContent='Draft storage unavailable'; } }
function renderList() {
    const search = $('search').value.toLowerCase(), diff = $('difficulty').value;
    const found = questions.filter(q => (!diff || q.difficulty === diff) && (q.title+' '+q.tags.join(' ')).toLowerCase().includes(search));
    $('challenges').innerHTML = found.map(q => `<button class="challenge ${current?.id===q.id?'selected':''}" data-id="${esc(q.id)}"><strong><span class="number">${esc(q.id.split('_')[0].slice(1))}</span>${esc(q.title)}</strong><small>${esc(q.difficulty)} &middot; ${q.tags.length} topics${readLocal('queryrank.passed.'+q.id)?' &middot; Completed':''}</small></button>`).join('') || '<p class="muted">No matching challenges.</p>';
    $('count').textContent=questions.length;
    document.querySelectorAll('.challenge').forEach(b => b.onclick=()=>choose(b.dataset.id));
}
function choose(id) {
    saveDraft(); current=questions.find(q=>q.id===id); result=null; referenceTab='question';
    $('title').textContent=current.title; $('questionId').textContent=current.id.toUpperCase().replaceAll('_',' / ');
    $('level').textContent=current.difficulty; $('tags').innerHTML=current.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('');
    $('sql').value=readLocal('queryrank.draft.'+id,'SELECT\n    \nFROM '); $('error').hidden=true;
    renderList(); renderReference(); renderResult(); event('challenge_started');
}
function renderReference() {
    document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===referenceTab));
    if (!current) return;
    if (referenceTab==='question') $('referenceBody').innerHTML=markdown(current.prompt);
    else if (referenceTab==='schema') {
        if(current.schema_sql) { $('referenceBody').innerHTML='<h2>Database schema</h2><pre>'+esc(current.schema_sql)+'</pre>'; return; }
        const blocks=[...current.schema.matchAll(/conn\.execute\((?:"""([\s\S]*?)"""|"([^"\n]*)")\)/g)].map(m=>(m[1]||m[2]).trim());
        $('referenceBody').innerHTML='<h2>Database schema</h2><pre>'+esc(blocks.length?blocks.join(';\n\n')+';':current.schema)+'</pre>';
    } else $('referenceBody').innerHTML=current.solutions.map(s=>`<h2>${esc(s.name.replaceAll('_',' '))}</h2><pre>${esc(s.sql)}</pre>`).join('');
}
function table(rows) {
    if (!rows.length) return '<p class="metric-empty">No rows returned.</p>';
    const cols=Object.keys(rows[0]);
    return '<div class="table-scroll"><table><thead><tr>'+cols.map(k=>`<th>${esc(k)}</th>`).join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+cols.map(k=>`<td>${r[k]===null?'<span class="muted">NULL</span>':esc(r[k])}</td>`).join('')+'</tr>').join('')+'</tbody></table></div>';
}
function renderResult() {
    document.querySelectorAll('[data-result]').forEach(b=>b.classList.toggle('active',b.dataset.result===resultTab));
    if (!result) { $('resultBody').innerHTML='<div class="empty"><span class="empty-symbol">{ }</span><h3>Your next insight starts with a query</h3><p>Ready when you are.</p></div>'; return; }
    if (resultTab==='rows') $('resultBody').innerHTML=table(result.rows)+`<p class="result-note">${result.row_count} total rows. Showing up to 100.</p>`;
    else if (resultTab==='analysis') $('resultBody').innerHTML='<div class="analysis"><h3>Execution plan</h3><pre>'+esc(result.plan.join('\n'))+'</pre><h3>Performance observations</h3><ul>'+result.analysis.map(s=>`<li>${esc(s)}</li>`).join('')+'</ul><h3>SQL lint</h3>'+(result.lint_available===false?'<p>Python SQL linting is available in the local QueryRank app. Browser scores use correctness, runtime, and query-plan measures.</p>':result.lint.length?result.lint.map(w=>`<p><strong>${esc(w.code)}</strong> ${esc(w.message)}<br><span class="muted">${esc(w.suggestion)}</span></p>`).join(''):'<p>No issues found by the current checks.</p>')+'</div>';
    else $('resultBody').innerHTML=`<div class="result-overview"><div class="stat"><label>Correctness</label><strong class="${result.correct?'success':'failure'}">${result.correct?'Passed':'Needs work'}</strong></div><div class="stat"><label>Score / 100</label><strong>${result.score.toFixed(1)} <small>${esc(result.grade)}</small></strong></div><div class="stat"><label>Median runtime</label><strong>${result.median_ms.toFixed(2)} <small>ms</small></strong></div><div class="stat"><label>Runtime rank</label><strong>${result.rank} <small>/ ${result.total}</small></strong></div></div><p class="result-note">${esc(result.reason)}</p>`+table(Object.entries(result.references).map(([name,ms])=>({Solution:name.replaceAll('_',' '),'Median (ms)':ms.toFixed(2)})));
}
async function submit() {
    if (!current) return;
    const challengeId=current.id;
    const button=$('submit'); button.disabled=true; button.textContent='Evaluating...'; $('error').hidden=true; saveDraft();
    try {
        const evaluated=await api('/api/evaluate',{question:challengeId,sql:$('sql').value,size:$('size').value,runs:Number($('runs').value)});
        if (current.id!==challengeId) return;
        result=evaluated;
        resultTab='overview'; renderResult(); event('feedback_viewed');
        if(result.correct) { try { localStorage.setItem('queryrank.passed.'+current.id,'1'); } catch {} renderList(); }
    } catch(e) { if(current.id===challengeId) { $('error').textContent=e.message; $('error').hidden=false; } }
    finally { button.disabled=false; button.innerHTML='<span aria-hidden="true">&#9654;</span> Test query'; }
}
async function showMetrics() {
    $('practice').hidden=true; $('analytics').hidden=false; $('practiceNav').classList.remove('active'); $('metricsNav').classList.add('active');
    $('metricBody').textContent='Loading activity...';
    try {
        const d=await api('/api/metrics'), starts=d.challenges.reduce((n,c)=>n+c.started,0), completed=d.challenges.reduce((n,c)=>n+c.completed,0);
        $('metricBody').innerHTML=`<div class="metric-stats"><div class="stat"><label>Challenge starts</label><strong>${starts}</strong></div><div class="stat"><label>Completed</label><strong class="success">${completed}</strong></div><div class="stat"><label>Return usage</label><strong>${d.users?Math.round(d.returning_users/d.users*100):0}%</strong></div></div><h2>Challenge funnel</h2><div class="metric-table">`+(d.challenges.length?table(d.challenges.map(c=>({Challenge:questions.find(q=>q.id===c.challenge)?.title||c.challenge,Started:c.started,Submitted:c.submitted,Feedback:c.feedback,Completed:c.completed,'Completion rate':c.completion_rate.toFixed(0)+'%','No submission':c.before_submit,'No feedback':c.before_feedback,'Not completed':c.before_completion}))):'<p class="metric-empty">No activity yet. Open a challenge to start your first session.</p>')+'</div><p class="muted">Unique local users per challenge. Return usage counts activity on different UTC dates. Feedback means displayed; unfinished stages may still be in progress.</p>';
    } catch(e) { $('metricBody').textContent=e.message; }
}
$('practiceNav').onclick=()=>{$('practice').hidden=false;$('analytics').hidden=true;$('practiceNav').classList.add('active');$('metricsNav').classList.remove('active');};
$('metricsNav').onclick=showMetrics; $('search').oninput=renderList; $('difficulty').onchange=renderList; $('submit').onclick=submit;
$('sql').oninput=saveDraft;
$('sql').onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();const t=e.target,a=t.selectionStart,b=t.selectionEnd;t.setRangeText('    ',a,b,'end');saveDraft();}};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{referenceTab=b.dataset.tab;renderReference();});
document.querySelectorAll('[data-result]').forEach(b=>b.onclick=()=>{resultTab=b.dataset.result;renderResult();});
api('/api/bootstrap').then(d=>{token=d.token;questions=d.questions;if(questions.length)choose(questions[0].id);else $('title').textContent='No challenges available';}).catch(e=>{$('title').textContent='Unable to load workspace';$('referenceBody').textContent=e.message;});
