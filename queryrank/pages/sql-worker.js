import { PGlite } from '@electric-sql/pglite';

const numericTypes=new Set([20,21,23,700,701,1700]);
const median=values=>{const t=[...values].sort((a,b)=>a-b),m=Math.floor(t.length/2);return t.length%2?t[m]:(t[m-1]+t[m])/2;};
function signature(result) {
  return JSON.stringify([result.fields.map(f=>f.name),result.rows.map(row=>result.fields.map(f=>{
    const v=row[f.name];
    if (v===null) return null;
    if (numericTypes.has(f.dataTypeID)) return String(v).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'');
    return v instanceof Date?v.toISOString():String(v);
  }))]);
}
export async function evaluateWithDB(db,data,fixture=null) {
  const {question,sql,size,runs}=data;
  let dataset=fixture;
  if(!dataset) {
    const response=await fetch(new URL(`./data/${question.id}-${size}.json.gz`,import.meta.url));
    if(!response.ok) throw new Error('Could not load synthetic data.');
    dataset=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
  }
  await db.transaction(async tx=>{
    for(const op of dataset.schema) await tx.exec(op.sql);
    for(const op of dataset.data) {
      if(!op.rows) { let index=0; await tx.query(op.sql.replace(/%s/g,()=>'$'+(++index)),op.params); continue; }
      const match=op.sql.match(/^(.*?\bVALUES\s*)\(([^)]+)\)\s*;?\s*$/is);
      if(!match) throw new Error('Unsupported fixture insert format.');
      const width=op.rows[0]?.length||0;
      for(let start=0;start<op.rows.length;start+=300) {
        const rows=op.rows.slice(start,start+300);
        const placeholders=rows.map((r,i)=>'('+r.map((v,j)=>'$'+(i*width+j+1)).join(',')+')').join(',');
        await tx.query(match[1]+placeholders,rows.flat());
      }
    }
  });
  await db.exec('ANALYZE');
  return db.transaction(async tx=>{
    await tx.exec("SET TRANSACTION READ ONLY; SET LOCAL statement_timeout = '15s'");
    // Prepared queries reject multiple statements; EXPLAIN rejects transaction commands.
    await tx.query('EXPLAIN (FORMAT JSON) '+sql);
    const user=await tx.query(sql), references={}, times=[];
    let correct=false;
    for(let i=0;i<runs;i++) { const start=performance.now(); await tx.query(sql);times.push(performance.now()-start); }
    for(const ref of question.solutions) {
      const expected=await tx.query(ref.sql);
      if(signature(user)===signature(expected)) correct=true;
      const samples=[];
      for(let i=0;i<runs;i++) {const start=performance.now(); await tx.query(ref.sql); samples.push(performance.now()-start);}
      references[ref.name]=median(samples);
    }
    const raw=(await tx.query('EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) '+sql)).rows[0]['QUERY PLAN'][0];
    const analysis=[],plan=[],lint=[];
    let seq=0,sorts=0,nested=0,temp=false;
    function walk(node,depth=0) {
      const loops=node['Actual Loops']||0, rows=node['Actual Rows']||0;
      plan.push('  '.repeat(depth)+`${node['Node Type']}${node['Relation Name']?' on '+node['Relation Name']:''}: ${rows} rows × ${loops} loops; ${node['Actual Total Time']||0} ms per loop`);
      if(node['Node Type']==='Seq Scan')seq++;
      if(node['Node Type']==='Sort')sorts++;
      if(node['Node Type']==='Nested Loop')nested++;
      if(node['Temp Written Blocks']>0)temp=true;
      if(node['Rows Removed by Filter']*loops>=1000)analysis.push(`${node['Node Type']} discarded about ${node['Rows Removed by Filter']*loops} rows. Check whether a more selective predicate or matching index can reduce the scan.`);
      if(node['Sort Space Type']==='Disk')analysis.push('A sort spilled to disk. Reducing rows before sorting may help.');
      for(const child of node.Plans||[])walk(child,depth+1);
    }
    walk(raw.Plan);
    analysis.unshift('Times are measured in this browser and are not comparable to a dedicated PostgreSQL server.');
    if(seq)analysis.push('Sequential scans are often appropriate when reading much of a table. Compare scanned row counts with the required result before changing indexes.');
    if(nested)analysis.push('Nested-loop work depends on the number of loops and rows per loop; inspect the inner scan before choosing a rewrite.');
    const planScore=Math.max(0,15-Math.min(seq*3,9)-(temp?5:0)-Math.min(sorts,3)-Math.min(nested*.5,2));
    const ms=median(times),best=Math.min(...Object.values(references)),ratio=best>0?ms/best:1;
    const runtime=ratio<=1.1?25:ratio>=5?0:25*(5-ratio)/3.9;
    const score=correct?(50+runtime+planScore)*100/90:0;
    return {correct,reason:correct?'Results match a reference solution, including column names and row order.':'Output differs from the reference solutions. Check column names, values, and required ordering.',rows:user.rows.slice(0,100),row_count:user.rows.length,median_ms:ms,references,rank:1+Object.values(references).filter(v=>v<ms).length,total:question.solutions.length+1,score,grade:score>=90?'S':score>=75?'A':score>=60?'B':score>=45?'C':score>=30?'D':'F',plan,analysis,lint,lint_available:false};
  });
}

if(typeof self!=='undefined') self.onmessage=async ({data})=>{
  let db;
  try {
    const [pgliteWasmModule,initdbWasmModule,fsBundle]=await Promise.all([
      WebAssembly.compileStreaming(fetch(new URL('./pglite.wasm',import.meta.url))),
      WebAssembly.compileStreaming(fetch(new URL('./initdb.wasm',import.meta.url))),
      fetch(new URL('./pglite.data',import.meta.url)).then(r=>r.blob()),
    ]);
    db=await PGlite.create({pgliteWasmModule,initdbWasmModule,fsBundle});
    self.postMessage({result:await evaluateWithDB(db,data)});
  } catch(error) {self.postMessage({error:error.message||'SQL evaluation failed.'});}
  finally { if(db) await db.close(); }
};
