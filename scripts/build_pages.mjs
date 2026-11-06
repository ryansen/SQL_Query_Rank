import { build } from 'esbuild';
import { mkdir, copyFile, readFile, writeFile, readdir } from 'node:fs/promises';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const output = new URL('../dist/', import.meta.url);
await mkdir(output, { recursive: true });
await mkdir(new URL('data/', output), { recursive: true });
// Explicit allowlist: never copy the checkout, environment files or local databases.
for (const name of ['app.js', 'app.css', 'logo.svg']) {
  await copyFile(new URL('../queryrank/static/' + name, import.meta.url), new URL(name, output));
}
let html = await readFile(new URL('../queryrank/static/index.html', import.meta.url), 'utf8');
html = html.replace('<script defer src="./app.js"></script>', '<script type="module" src="./pages-entry.js"></script>');
html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'wasm-unsafe-eval\'; worker-src \'self\'; style-src \'self\'; img-src \'self\' data:; connect-src \'self\'; object-src \'none\'; base-uri \'self\'; form-action \'none\'">');
await writeFile(new URL('index.html', output), html);
await writeFile(new URL('.nojekyll', output), '');
const catalog=JSON.parse(await readFile(new URL('../.pages-data/catalog.json',import.meta.url),'utf8'));
const dataFiles=['catalog.json',...catalog.flatMap(q=>['small','medium','large'].map(size=>`${q.id}-${size}.json.gz`))];
for (const name of dataFiles) {
  await copyFile(new URL('../.pages-data/' + name, import.meta.url), new URL('data/' + name, output));
}
for (const name of ['pglite.wasm', 'initdb.wasm', 'pglite.data']) {
  await copyFile(new URL('../node_modules/@electric-sql/pglite/dist/' + name, import.meta.url), new URL(name, output));
}
await copyFile(new URL('../node_modules/@electric-sql/pglite/LICENSE', import.meta.url), new URL('PGLITE-LICENSE.txt', output));
await build({entryPoints:['queryrank/pages/pages-entry.js', 'queryrank/pages/sql-worker.js'],outdir:'dist',bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,sourcemap:false,external:['./app.js','node:*']});
const allowed=new Set(['index.html','app.js','app.css','logo.svg','pages-entry.js','sql-worker.js','pglite.wasm','initdb.wasm','pglite.data','PGLITE-LICENSE.txt','.nojekyll',...dataFiles.map(n=>'data/'+n)]);
for(const entry of await readdir(output,{recursive:true,withFileTypes:true})) {
  if(!entry.isDirectory()) {
    const name=relative(fileURLToPath(output),entry.parentPath+'/'+entry.name).replaceAll('\\','/');
    if(!entry.isFile() || !allowed.has(name)) throw new Error('Unexpected file in public artifact: '+name);
  }
}
console.log('GitHub Pages artifact ready in dist/.');
