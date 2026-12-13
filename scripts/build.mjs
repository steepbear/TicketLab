import { readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const read = p => readFile(new URL(p, root), 'utf8');
const [html, css, client, parser, worker] = await Promise.all([
  'src/frontend/index.html', 'src/frontend/styles.css', 'src/frontend/app.js',
  'src/backend/extract.js', 'src/backend/worker.js'
].map(read));
const page = html.replace('{{TICKETLAB_CSS}}', () => css).replace('{{TICKETLAB_JS}}', () => client);
const source = 'const page = ' + JSON.stringify(page) + ';\n\n' + parser.replace('export function extract(', 'function extract(') + worker;
await rm(new URL('dist/', root), {recursive:true, force:true});
await mkdir(new URL('dist/server/', root), {recursive:true});
await mkdir(new URL('dist/.openai/', root), {recursive:true});
await writeFile(new URL('dist/server/index.js', root), source);
await copyFile(new URL('.openai/hosting.json', root), new URL('dist/.openai/hosting.json', root));
console.log('Built dist');
