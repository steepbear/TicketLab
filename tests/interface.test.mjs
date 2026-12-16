import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const html=await readFile(new URL('../src/frontend/index.html',import.meta.url),'utf8');
const css=await readFile(new URL('../src/frontend/styles.css',import.meta.url),'utf8');
const js=await readFile(new URL('../src/frontend/app.js',import.meta.url),'utf8');
test('editor and preview contain required controls',()=>{
  for(const id of ['form','url','eventTitle','venue','date','time','recipient','wish','ticket','poster','print','reset','previewTitle','previewVenue','previewDate','previewTime','previewRecipient','previewWish']) assert.ok(html.includes('id="'+id+'"'),id);
  for(const layout of ['side','top'])assert.ok(html.includes('name="layout" value="'+layout+'"'));
  assert.ok(css.includes('@media print'));
  assert.ok(js.includes('window.print()'));
  assert.ok(js.includes('/api/event?url='));
});
