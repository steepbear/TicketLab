import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const html=await readFile(new URL('../src/frontend/index.html',import.meta.url),'utf8');
const js=await readFile(new URL('../src/frontend/app.js',import.meta.url),'utf8');
test('workspace controls have unique IDs and matching references',()=>{
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
for(const m of js.matchAll(/\$\('#([\w-]+)'\)/g))assert.ok(ids.includes(m[1]),m[1]);
assert.ok(html.includes('id="readiness"'));
assert.ok(html.includes('id="print" type="button" class="primary" disabled'));
});
