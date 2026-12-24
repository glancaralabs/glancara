import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createApp } from '../server/index.js';

const SPILL = /gpt|openai|anthropic|claude|gemini|deepseek|llama|qwen|mistral|api[_-]?key|ASK_AI/i;

test('gate, admin, official slots and spill check over HTTP', async (t) => {
  // Closed ports: the rails must report failure instead of inventing numbers.
  process.env.RPC_MAINNET = 'http://127.0.0.1:1';
  process.env.RPC_TESTNET = 'http://127.0.0.1:1';
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'glancara-http-'));
  const { server, core, assets } = createApp({ dataDir, env: { ADMIN_PASSWORD: 'correct horse' } });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = (p, headers = {}) => fetch(base + p, { headers, redirect: 'manual' });
  const post = (p, body, headers = {}) => fetch(base + p, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });

  const closed = await get('/');
  assert.equal(closed.status, 503);
  assert.equal(closed.headers.get('retry-after'), '3600');
  assert.match(closed.headers.get('x-robots-tag'), /noindex/);
  assert.equal((await get('/api/register')).status, 503);
  assert.equal((await get('/api/health')).status, 200);
  assert.equal((await get('/admin')).status, 200);
  assert.equal((await get('/api/admin/state')).status, 401);

  assert.equal((await post('/api/admin/login', { password: 'nope' })).status, 401);
  const login = await post('/api/admin/login', { password: 'correct horse' });
  const cookie = login.headers.get('set-cookie').split(';')[0];
  assert.equal((await get('/', { cookie })).status, 200);
  assert.match((await get(`/assets/admin.js?v=${assets.version}`)).headers.get('cache-control'), /no-store/);

  assert.match(await (await get('/contracts', { cookie })).text(), /Revealed at launch/);
  const dummy = `0x${'ab'.repeat(20)}`;
  assert.equal((await post('/api/admin/config', { mode: 'DEVELOPMENT', ca: 'zzz' }, { cookie })).status, 422);
  assert.equal((await post('/api/admin/config', { mode: 'DEVELOPMENT', ticker: 'dummy', ca: dummy }, { cookie })).status, 200);
  const filled = await (await get('/contracts')).text();
  assert.ok(filled.includes(dummy) && filled.includes('$DUMMY'));
  assert.doesNotMatch(filled, /Revealed at launch/);
  await post('/api/admin/config', { ticker: '', ca: '' }, { cookie });

  for (const p of ['/', '/test', '/panel', '/receipt', '/contracts', '/docs', '/nothing', '/api/config', '/api/health', '/api/ask', '/api/register', '/api/rails', '/api/ledger', '/api/me']) {
    const res = await get(p);
    assert.equal(res.status, p === '/nothing' ? 404 : 200, p);
    const text = await res.text();
    assert.doesNotMatch(text, SPILL, p);
    assert.doesNotMatch(text, /PLANNED|SIMULATION|href="\/admin/i, p);
  }
  for (const [name, f] of assets.files) {
    if (/\.(js|css)$/.test(name) && !['gsap.js', 'scrolltrigger.js', 'admin.js'].includes(name)) assert.doesNotMatch(f.body.toString(), /PLANNED|gpt|openai|anthropic|claude|gemini|deepseek|qwen/i, name);
  }
  const rails = await (await get('/api/rails')).json();
  assert.deepEqual([rails.mainnet.ok, rails.testnet.label], [false, 'REHEARSAL-TESTNET']);
  const demo = await (await post('/api/demo', { card: 'pluck', what: 'a fruit game', who: 'kids', stuck: 'cherries' })).json();
  assert.deepEqual(demo.read, { what: false, who: false, stuck: true });
  assert.equal((await fetch(`${base}/api/ask`, { method: 'POST', body: 'question=x' })).status, 415);
  assert.equal((await post('/api/nope', {})).status, 404);

  const homeHtml = await (await get('/')).text();
  assert.doesNotMatch(homeHtml, /href="\/downloads\/[^"]*\.(dmg|AppImage)"/i);
  const installer = new URL('../public/downloads/GLANCARA-0.1.0-win-x64-setup.exe', import.meta.url);
  if (fs.existsSync(installer)) {
    assert.match(homeHtml, /href="\/downloads\/GLANCARA-0\.1\.0-win-x64-setup\.exe"/);
    const dlHead = await fetch(`${base}/downloads/GLANCARA-0.1.0-win-x64-setup.exe`, { method: 'HEAD' });
    assert.equal(dlHead.status, 200);
    const diskSize = fs.statSync(installer).size;
    assert.equal(Number(dlHead.headers.get('content-length')), diskSize);
    const dlGet = await get('/downloads/GLANCARA-0.1.0-win-x64-setup.exe');
    assert.equal(dlGet.status, 200);
    const dlBuf = Buffer.from(await dlGet.arrayBuffer());
    assert.equal(dlBuf.length, diskSize);
  } else {
    // Clean checkout (CI) has no installer binaries: the card must say so
    // honestly and offer no download link instead of a dead one.
    assert.doesNotMatch(homeHtml, /href="\/downloads\//);
    assert.match(homeHtml, /No Windows installer is present on this server yet\./);
    assert.equal((await fetch(`${base}/downloads/GLANCARA-0.1.0-win-x64-setup.exe`, { method: 'HEAD' })).status, 404);
  }
  assert.equal((await get('/downloads/..%2Fpackage.json')).status, 404);

  assert.equal(core.config.mode, 'DEVELOPMENT');
});
