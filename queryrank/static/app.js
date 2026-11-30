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
    showView('analytics');
    $('practice').hidden=true; $('analytics').hidden=false; $('practiceNav').classList.remove('active'); $('metricsNav').classList.add('active');
    $('metricBody').textContent='Loading activity...';
    try {
        const d=await api('/api/metrics'), starts=d.challenges.reduce((n,c)=>n+c.started,0), completed=d.challenges.reduce((n,c)=>n+c.completed,0);
        $('metricBody').innerHTML=`<div class="metric-stats"><div class="stat"><label>Challenge starts</label><strong>${starts}</strong></div><div class="stat"><label>Completed</label><strong class="success">${completed}</strong></div><div class="stat"><label>Return usage</label><strong>${d.users?Math.round(d.returning_users/d.users*100):0}%</strong></div></div><h2>Challenge funnel</h2><div class="metric-table">`+(d.challenges.length?table(d.challenges.map(c=>({Challenge:questions.find(q=>q.id===c.challenge)?.title||c.challenge,Started:c.started,Submitted:c.submitted,Feedback:c.feedback,Completed:c.completed,'Completion rate':c.completion_rate.toFixed(0)+'%','No submission':c.before_submit,'No feedback':c.before_feedback,'Not completed':c.before_completion}))):'<p class="metric-empty">No activity yet. Open a challenge to start your first session.</p>')+'</div><p class="muted">Unique local users per challenge. Return usage counts activity on different UTC dates. Feedback means displayed; unfinished stages may still be in progress.</p>';
    } catch(e) { $('metricBody').textContent=e.message; }
}
function showView(view) {
    for (const [id, button] of [['practice','practiceNav'],['analytics','metricsNav'],['lessons','lessonsNav']]) {
        $(id).hidden=id!==view;
        $(button).classList.toggle('active',id===view);
        $(button).setAttribute('aria-current',id===view?'page':'false');
    }
}
const lessons = [
    ['Window partitions', 'PARTITION BY defines independent groups for a window calculation while preserving individual rows. GROUP BY instead collapses rows into groups. Without PARTITION BY, the whole result is one partition.',
`WITH sales(region, amount) AS (VALUES ('West', 10), ('West', 30), ('East', 20))
SELECT region, amount,
       SUM(amount) OVER (PARTITION BY region) AS region_total
FROM sales ORDER BY region, amount;`,
    'East has total 20; both West rows have total 40. Adding ORDER BY inside OVER changes the default window frame and can turn a total into a running calculation.', 'How many rows does this query return?', 'Three. Window functions annotate rows; they do not collapse them.'],
    ['Ranking and top N', 'ROW_NUMBER assigns distinct positions. RANK leaves gaps after ties; DENSE_RANK does not. Use ROW_NUMBER with a unique tie-breaker for exactly N rows per group, or DENSE_RANK for the top N distinct values including ties.',
`WITH scores(id, points) AS (VALUES (1, 90), (2, 90), (3, 80))
SELECT id, points,
       ROW_NUMBER() OVER (ORDER BY points DESC, id) AS position,
       RANK() OVER (ORDER BY points DESC) AS rank,
       DENSE_RANK() OVER (ORDER BY points DESC) AS dense_rank
FROM scores ORDER BY position;`,
    'The rank columns are 1,1,3 and 1,1,2. Filter a window result in an outer query or CTE, not in WHERE at the same query level.', 'Why not include id in DENSE_RANK ordering here?', 'It would break the points ties, assigning a different rank to each row.'],
    ['Running totals and frames', 'A window frame selects rows within a partition. Specify ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW for a row-by-row running total, using deterministic ordering.',
`WITH sales(id, amount) AS (VALUES (1, 10), (2, 30), (3, 20))
SELECT id, SUM(amount) OVER (
    ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
) AS running_total FROM sales ORDER BY id;`,
    'Totals are 10,40,60. The default frame with ORDER BY includes peers with equal ordering values, so repeated dates can share a total. Use ROWS BETWEEN 2 PRECEDING AND CURRENT ROW for up to three rows, not necessarily three calendar days.', 'Does a three-row average mean a three-day average?', 'No. Missing dates and multiple rows per date change the meaning. Aggregate to daily grain and account for missing days first.'],
    ['Joins and row multiplication', 'A LEFT JOIN preserves unmatched left rows. A one-to-many match produces multiple rows, so decide the output grain before joining. Aggregate each child table first when joining multiple one-to-many relationships.',
`WITH customers(id) AS (VALUES (1), (2)),
orders(customer_id, amount) AS (VALUES (1, 10), (1, 20))
SELECT c.id, COUNT(o.customer_id) AS order_count,
       COALESCE(SUM(o.amount), 0) AS revenue
FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id ORDER BY c.id;`,
    'Customer 1 has two orders and revenue 30; customer 2 has zero orders and revenue 0. COUNT(*) would count the unmatched placeholder row. Filtering right-side values in WHERE can remove unmatched rows.', 'Where should a paid-order filter go to keep every customer?', 'In the JOIN ON condition, or inside a prefiltered orders CTE, so customers without paid orders remain.'],
    ['Aggregation and HAVING', 'WHERE filters source rows before grouping. HAVING filters groups after aggregation. State whether the task counts rows, non-NULL values, or distinct entities.',
`WITH orders(customer_id, amount) AS (VALUES (1, 10), (1, 20), (2, 5))
SELECT customer_id, SUM(amount) AS revenue
FROM orders WHERE amount > 0
GROUP BY customer_id HAVING SUM(amount) >= 25
ORDER BY revenue DESC, customer_id;`,
    'Only customer 1 qualifies, with revenue 30. AVG ignores NULL, and integer division truncates in PostgreSQL: cast to numeric before calculating ratios.', 'How do you calculate a ratio without division by zero?', 'Cast the numerator to numeric and divide by NULLIF(denominator, 0). Decide explicitly whether an undefined ratio should stay NULL.'],
    ['NULL and anti-joins', 'NULL represents an unknown or missing value. Use IS NULL, not = NULL. NOT EXISTS is useful for finding entities with no matching rows and avoids the NULL trap in NOT IN.',
`WITH customers(id) AS (VALUES (1), (2)),
orders(customer_id) AS (VALUES (1), (NULL::integer))
SELECT c.id FROM customers c
WHERE NOT EXISTS (
    SELECT 1 FROM orders o WHERE o.customer_id = c.id
) ORDER BY c.id;`,
    'This returns customer 2. Using NOT IN against these orders would return no rows because the NULL makes the nonmatching comparison unknown.', 'Does COUNT(column) include NULL values?', 'No. COUNT(*) counts rows; COUNT(column) counts only non-NULL values.'],
    ['CTEs and previous-row comparisons', 'CTEs name intermediate results and make the grain of each step explicit. LAG accesses an earlier row in the window ordering. It does not automatically mean the previous calendar month.',
`WITH monthly(month, revenue) AS (
    VALUES (DATE '2025-01-01', 100), (DATE '2025-02-01', 120)
), compared AS (
    SELECT month, revenue,
           LAG(revenue) OVER (ORDER BY month) AS previous
    FROM monthly
)
SELECT month, revenue,
       ROUND(100.0 * (revenue - previous) / NULLIF(previous, 0), 2) AS growth_pct
FROM compared ORDER BY month;`,
    'January growth is NULL and February growth is 20%. For multiple products, partition by product. Fill missing months if the question requires consecutive calendar comparisons.', 'Does writing a CTE guarantee a faster query?', 'No. It improves structure; performance depends on the plan, data, and whether PostgreSQL inlines or materializes it.'],
    ['Dates, indexes, and execution plans', 'Use half-open time ranges: include the start and exclude the next boundary. This handles time-of-day values cleanly and avoids guessing the final instant of a day.',
`WITH events(created_at) AS (
    VALUES (TIMESTAMP '2025-01-31 23:59:59'),
           (TIMESTAMP '2025-02-01 00:00:00')
)
SELECT created_at FROM events
WHERE created_at >= TIMESTAMP '2025-01-01'
  AND created_at < TIMESTAMP '2025-02-01'
ORDER BY created_at;`,
    'Only the January row qualifies. On a real indexed table, a direct range can use an index more readily than wrapping the column in a function. Index use is not guaranteed or always faster. EXPLAIN ANALYZE executes the query; compare actual rows, loops, estimates, and sort spills on representative data.', 'What should you clarify when a question asks for a day of events?', 'The business timezone, timestamp type, and whether boundaries are inclusive. Convert boundaries consistently rather than assuming UTC or the session timezone.']
];
const lessonsNav=document.createElement('button'); lessonsNav.id='lessonsNav'; lessonsNav.textContent='Lessons'; $('metricsNav').after(lessonsNav);
function renderLesson(index) {
    const [title, explanation, sql, pitfalls, question, answer]=lessons[index];
    $('lessonList').innerHTML=lessons.map((l,i)=>`<button data-lesson="${i}" class="${i===index?'active':''}" aria-current="${i===index?'page':'false'}">${i+1}. ${esc(l[0])}</button>`).join('');
    $('lessonBody').innerHTML=`<h2>${esc(title)}</h2><p>${esc(explanation)}</p><h3>PostgreSQL example</h3><pre><code>${esc(sql)}</code></pre><h3>Interview details</h3><p>${esc(pitfalls)}</p><h3>Check your understanding</h3><p>${esc(question)}</p><details><summary>Show answer</summary><p>${esc(answer)}</p></details>`;
    $('lessonList').querySelectorAll('button').forEach(b=>b.onclick=()=>renderLesson(Number(b.dataset.lesson)));
}
renderLesson(0);
lessonsNav.onclick=()=>showView('lessons');
$('practiceNav').onclick=()=>showView('practice');
$('metricsNav').onclick=showMetrics; $('search').oninput=renderList; $('difficulty').onchange=renderList; $('submit').onclick=submit;
$('sql').oninput=saveDraft;
$('sql').onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();const t=e.target,a=t.selectionStart,b=t.selectionEnd;t.setRangeText('    ',a,b,'end');saveDraft();}};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{referenceTab=b.dataset.tab;renderReference();});
document.querySelectorAll('[data-result]').forEach(b=>b.onclick=()=>{resultTab=b.dataset.result;renderResult();});
api('/api/bootstrap').then(d=>{token=d.token;questions=d.questions;if(questions.length)choose(questions[0].id);else $('title').textContent='No challenges available';}).catch(e=>{$('title').textContent='Unable to load workspace';$('referenceBody').textContent=e.message;});
