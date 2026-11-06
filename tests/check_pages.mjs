import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {PGlite} from '@electric-sql/pglite';
import {evaluateWithDB} from '../queryrank/pages/sql-worker.js';

const catalog=JSON.parse(await readFile(new URL('../dist/data/catalog.json',import.meta.url),'utf8'));
assert(catalog.length>=34);
const db=await PGlite.create();
try {
  for(const question of catalog) {
    const fixture=JSON.parse(gunzipSync(await readFile(new URL(`../dist/data/${question.id}-small.json.gz`,import.meta.url))));
    await db.exec('DROP SCHEMA public CASCADE; CREATE SCHEMA public');
    const result=await evaluateWithDB(db,{question,sql:question.solutions[0].sql,size:'small',runs:1},fixture);
    assert(result.correct,question.id);
    // Every baseline must agree, including ordering and numeric formatting.
    const outputs=[];
    for(const ref of question.solutions) {
      const value=await db.query(ref.sql);
      outputs.push(JSON.stringify(value.rows));
    }
    assert(outputs.every(v=>v===outputs[0]),'Reference disagreement: '+question.id);
    console.log('PGlite verified:',question.id);
  }
  await db.exec('DROP SCHEMA public CASCADE; CREATE SCHEMA public');
  const question=catalog[0],fixture=JSON.parse(gunzipSync(await readFile(new URL(`../dist/data/${question.id}-small.json.gz`,import.meta.url))));
  await assert.rejects(()=>evaluateWithDB(db,{question,sql:'DELETE FROM customers RETURNING *',size:'small',runs:1},fixture),/read.only|read-only/i);
  console.log('Read-only protection verified.');
} finally {await db.close();}
