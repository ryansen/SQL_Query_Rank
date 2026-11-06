const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'msedge'});
  try {
    const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],requests=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>requests.push(r.url()));
    const base='http://127.0.0.1:8767/SQL_Query_Rank/';
    await page.goto(base);
    await page.locator('[data-id=q004_latest_purchase]').click();
    const catalog=await (await page.request.get(base+'data/catalog.json')).json();
    const question=catalog.find(q=>q.id==='q004_latest_purchase');
    await page.locator('#sql').fill(question.solutions[0].sql);
    await page.locator('#size').selectOption('small');
    await page.locator('#runs').fill('1');
    await page.locator('#submit').click();
    await page.getByText('Passed',{exact:true}).waitFor({timeout:120000});
    await page.getByRole('button',{name:'Output',exact:true}).click();
    await page.getByRole('columnheader',{name:'purchase_id',exact:true}).waitFor();
    await page.getByRole('button',{name:'Plan & lint',exact:true}).click();
    await page.getByRole('heading',{name:'Execution plan',exact:true}).waitFor();
    await page.locator('#sql').fill('DELETE FROM purchases RETURNING *;');
    await page.locator('#submit').click();
    await page.locator('#error:not([hidden])').waitFor({timeout:120000});
    assert.match(await page.locator('#error').innerText(), /read.only|read-only/i);
    await page.getByRole('button',{name:'Analytics',exact:true}).click();
    await page.getByRole('heading',{name:'Challenge funnel'}).waitFor();
    await page.setViewportSize({width:390,height:844});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert(requests.every(url=>url.startsWith(base)),'Unexpected third-party or backend request');
    assert(!requests.some(url=>url.includes('/api/')),'Pages must not call a Python API');
    assert.deepEqual(errors,[]);
    console.log('Pages browser checks passed: subpath, real SQL, results, read-only errors, analytics, mobile, same-origin-only requests.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
