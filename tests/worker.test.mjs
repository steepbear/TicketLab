import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { extract } from '../src/backend/extract.js';
const source = await readFile(new URL('../dist/server/index.js', import.meta.url), 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))).default;
test('extracts background poster, title and venue', () => {
  const image = 'https://avatars.mds.yandex.net/get-afishanew/123/s100x200';
  const html = '<h1>Тест &amp; концерт</h1><a data-test-id="eventPage.headerSchedulePreview.place">Зал</a><div style="background-image:url('+image+')"></div>';
  assert.deepEqual(extract(html), {imageUrl:image,title:'Тест & концерт',venue:'Зал'});
});
test('falls back to og:image and rejects absent image', () => {
  assert.equal(extract('<meta property="og:image" content="https://example.com/a.jpg">').imageUrl,'https://example.com/a.jpg');
  assert.equal(extract('<h1>Нет афиши</h1>').imageUrl,null);
});
test('serves UI and preserves API validation', async () => {
  const origin='https://ticketlab.example';
  const page=await worker.fetch(new Request(origin));
  assert.equal(page.status,200);
  const html=await page.text();
  assert.ok(html.includes('Получить афишу'));
  assert.ok(!html.includes('{{TICKETLAB_'));
  assert.equal((await worker.fetch(new Request(origin+'/missing'))).status,404);
  assert.equal((await worker.fetch(new Request(origin+'/api/event?url=https://example.com'))).status,400);
  assert.equal((await worker.fetch(new Request(origin+'/api/event',{method:'POST'}))).status,405);
});
test('client script parses', async () => {
  const client=await readFile(new URL('../src/frontend/app.js',import.meta.url),'utf8');
  assert.doesNotThrow(()=>new Function(client));
});
