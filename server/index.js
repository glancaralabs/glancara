import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Ask, EXAMPLES } from './ask.js';
import { CHAINS, CONTRACTS } from './config.js';
import { Core, Refusal } from './core.js';
import { DEMO_CARDS, readDemo } from './demo.js';
import * as pages from './pages.js';
import { readChain } from './rails.js';
import { Ledger, Store, sha256 } from './store.js';
import { walletLink, walletNonce } from './wallet.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.png': 'image/png' };

function loadAssets() {
  const files = new Map();
  const dir = path.join(root, 'public');
  for (const name of fs.readdirSync(dir)) {
    if (TYPES[path.extname(name)]) files.set(name, { body: fs.readFileSync(path.join(dir, name)), type: TYPES[path.extname(name)] });
  }
  const vendor = (name, file) => files.set(name, { body: fs.readFileSync(file), type: TYPES[path.extname(name)] });
  const gsap = path.join(root, 'node_modules/gsap/dist');
  vendor('gsap.js', path.join(gsap, 'gsap.min.js'));
  vendor('scrolltrigger.js', path.join(gsap, 'ScrollTrigger.min.js'));
  const fonts = path.join(root, 'node_modules/@fontsource-variable/archivo/files');
  const wide = ['wdth', 'full', 'standard'].map((axis) => `archivo-latin-${axis}-normal.woff2`).find((f) => fs.existsSync(path.join(fonts, f)));
  if (!wide) throw new Error('The width-axis Archivo font is missing. Run npm install.');
  vendor('archivo.woff2', path.join(fonts, wide));
  const version = sha256(Buffer.concat([...files.values()].map((f) => f.body))).slice(0, 10);
  // Imports carry the version too, otherwise site.js?v= and site.js would load as two separate modules.
  for (const [name, f] of files) {
    if (!name.endsWith('.js') || name === 'gsap.js' || name === 'scrolltrigger.js') continue;
    f.body = Buffer.from(f.body.toString('utf8').replace(/from '\.\/([\w-]+\.js)'/g, `from './$1?v=${version}'`));
  }
  return { files, version };
}

export function createApp({ dataDir, env = process.env, now = Date.now, ask } = {}) {
  const store = new Store(dataDir);
  const ledger = new Ledger(dataDir);
  const core = new Core({ store, ledger, now });
  const assets = loadAssets();
  const downloadsDir = path.join(root, 'public', 'downloads');
  const currentDownloads = () => {
    const pick = (file) => {
      const fp = path.join(downloadsDir, file);
      if (!fs.existsSync(fp)) return null;
      const st = fs.statSync(fp);
      return st.isFile() ? { filename: file, href: `/downloads/${file}`, bytes: st.size } : null;
    };
    return { windows: pick('GLANCARA-0.1.0-win-x64-setup.exe'), macos: null, linux: pick('GLANCARA-0.1.0-linux-x64.deb') };
  };
  const askBox = ask ?? new Ask({ env, now });
  const admins = new Map();
  const buckets = new Map();
  const secure = String(env.PUBLIC_ORIGIN ?? '').startsWith('https://');

  function limit(ip, name, max, windowMs = 60000) {
    const key = `${name}:${ip}`;
    const t = now();
    if (buckets.size > 5000) for (const [k, b] of buckets) if (b.until <= t) buckets.delete(k);
    let b = buckets.get(key);
    if (!b || b.until <= t) buckets.set(key, (b = { n: 0, until: t + windowMs }));
    b.n += 1;
    if (b.n > max) throw new Refusal(429, 'slow-down', 'Too many requests. Wait a minute and try again.');
  }

  const clientIp = (req) => {
    if (env.TRUST_PROXY === '1') {
      const last = String(req.headers['x-forwarded-for'] ?? '').split(',').at(-1).trim();
      if (last) return last;
    }
    return req.socket.remoteAddress ?? 'unknown';
  };

  const cookies = (req) => Object.fromEntries(String(req.headers.cookie ?? '').split(';').map((p) => p.trim().split('=')).filter((p) => p.length === 2));

  function send(res, status, body, headers = {}) {
    res.writeHead(status, {
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'same-origin',
      'x-frame-options': 'DENY',
      'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
      'cache-control': 'no-store',
      ...(core.config.mode === 'LIVE' ? {} : { 'x-robots-tag': 'noindex, nofollow' }),
      ...headers,
    });
    res.end(body);
  }
  const json = (res, status, value, headers) => send(res, status, JSON.stringify(value), { 'content-type': 'application/json; charset=utf-8', ...headers });
  const html = (res, status, value, headers) => send(res, status, value, { 'content-type': 'text/html; charset=utf-8', ...headers });

  async function readBody(req, max) {
    if (!/^application\/json\b/i.test(req.headers['content-type'] ?? '')) throw new Refusal(415, 'json-only', 'Send JSON.');
    if (Number(req.headers['content-length']) > max) throw new Refusal(413, 'too-large', 'That is too large.');
    const chunks = [];
    let size = 0;
    for await (const c of req) {
      size += c.length;
      if (size > max) throw new Refusal(413, 'too-large', 'That is too large.');
      chunks.push(c);
    }
    try {
      const v = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
      if (v && typeof v === 'object' && !Array.isArray(v)) return v;
    } catch { /* handled below */ }
    throw new Refusal(400, 'bad-json', 'That request could not be read.');
  }

  function sidOf(req, res) {
    const given = cookies(req).gl_sid;
    if (given && /^[A-Za-z0-9_-]{32}$/.test(given)) return given;
    const sid = randomBytes(24).toString('base64url');
    res.setHeader('set-cookie', `gl_sid=${sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${secure ? '; Secure' : ''}`);
    return sid;
  }

  function isAdmin(req) {
    const token = cookies(req).gl_admin;
    const until = token && admins.get(sha256(token));
    return Boolean(until && until > now());
  }

  const publicConfig = () => ({
    ticker: core.config.ticker, ca: core.config.ca, socials: core.config.socials,
    chains: Object.fromEntries(Object.entries(CHAINS).map(([k, c]) => [k, { id: c.id, hex: c.hex, name: c.name, label: c.label, rpc: c.rpc }])),
    contracts: CONTRACTS,
  });

  const live = async () => ({ rails: await readChain('mainnet'), register: core.register() });

  const api = {
    'GET config': () => publicConfig(),
    'GET demo': () => ({ cards: DEMO_CARDS.map((c) => c.id) }),
    'POST demo': async ({ body, ip }) => {
      limit(ip, 'demo', 30);
      const b = await body();
      for (const k of ['what', 'who', 'stuck']) if (!String(b[k] ?? '').trim()) throw new Refusal(422, 'answer', 'Fill all three lines. A guess is fine.');
      const r = readDemo(b.card, b, ['zh','ko','ja'].includes(b.lang) ? b.lang : 'en');
      if (!r) throw new Refusal(404, 'not-found', 'No such demo card.');
      core.demo.answers += 1;
      core.saveAll('demo');
      return r;
    },
    'GET register': () => core.register(),
    'GET rails': async () => ({ mainnet: await readChain('mainnet'), testnet: await readChain('testnet') }),
    'GET ledger': ({ url }) => {
      const from = Math.max(0, Number.parseInt(url.searchParams.get('from') ?? '0', 10) || 0);
      return { ok: Ledger.verify(ledger.entries).ok, total: ledger.entries.length, head: ledger.head, entries: ledger.entries.slice(from, from + 100) };
    },
    'POST rehearsal': async ({ body, ip }) => {
      limit(ip, 'rehearsal', 10);
      const b = await body();
      return core.rehearse(b.minutes, await readChain('testnet'));
    },
    'GET me': ({ sid }) => ({ ...core.me(sid), minutesLeft: core.minutesLeft() }),
    'GET cards': ({ sid }) => ({ cards: core.ownCards(sid) }),
    'POST cards': async ({ sid, ip, body }) => {
      limit(ip, 'cards', 6, 3600000);
      return core.submitCard(sid, ip, await body(4.5 * 1024 * 1024));
    },
    'POST panel/consent': async ({ sid, body }) => core.consent(sid, await body()),
    'POST panel/seat': async ({ sid, ip, body }) => {
      limit(ip, 'seat', 20);
      await body();
      return core.takeSeat(sid, ip);
    },
    'POST panel/answer': async ({ sid, body }) => {
      const b = await body();
      return core.answer(sid, String(b.glance), b);
    },
    'POST wallet/nonce': async ({ sid, ip, body }) => {
      limit(ip, 'wallet', 20);
      await body();
      return walletNonce(core, sid);
    },
    'POST wallet/link': async ({ sid, body }) => walletLink(core, sid, await body()),
    'GET ask': () => ({ examples: EXAMPLES }),
    'POST ask': async ({ ip, body }) => {
      limit(ip, 'ask', 12);
      const b = await body();
      return askBox.answer(b.question, { config: core.config, live, lang: ['zh','ko','ja'].includes(b.lang) ? b.lang : 'en' });
    },
  };

  const adminApi = {
    'GET state': () => ({
      config: core.config, status: askBox.status(), minutesLeft: core.minutesLeft(), ledger: Ledger.verify(ledger.entries), demoAnswers: core.demo.answers,
      screening: Object.values(core.cards).filter((c) => c.status === 'screening').map((c) => ({ id: c.id, category: c.category, context: c.context, createdAt: c.createdAt })),
    }),
    'POST config': async ({ body }) => ({ config: core.setConfig(await body()) }),
    'POST screen': async ({ body }) => {
      const b = await body();
      return { status: core.screen(String(b.id), b.ok === true, b.reason).status };
    },
    'POST logout': async ({ req, res }) => {
      admins.delete(sha256(cookies(req).gl_admin));
      res.setHeader('set-cookie', 'gl_admin=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0');
      return { ok: true };
    },
  };

  async function login(req, res, ip) {
    limit(ip, 'login', 5);
    const b = await readBody(req, 4096);
    if (!env.ADMIN_PASSWORD) throw new Refusal(503, 'no-password', 'No admin password is set on this server.');
    const digest = (v) => createHash('sha256').update(String(v)).digest();
    if (!timingSafeEqual(digest(b.password), digest(env.ADMIN_PASSWORD))) throw new Refusal(401, 'password', 'Wrong password.');
    const token = randomBytes(32).toString('base64url');
    for (const [k, until] of admins) if (until <= now()) admins.delete(k);
    admins.set(sha256(token), now() + 8 * 3600000);
    json(res, 200, { ok: true }, { 'set-cookie': `gl_admin=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800${secure ? '; Secure' : ''}` });
  }

  async function handle(req, res) {
    const url = new URL(req.url, 'http://local');
    const p = url.pathname.replace(/(.)\/+$/, '$1');
    const method = req.method === 'HEAD' ? 'GET' : req.method;
    const ip = clientIp(req);
    const body = (max = 32768) => readBody(req, max);

    if (method === 'GET' && p.startsWith('/assets/')) {
      const f = assets.files.get(p.slice(8));
      if (!f) return html(res, 404, 'Not found');
      const versioned = url.searchParams.get('v') === assets.version && !p.includes('admin');
      return send(res, 200, f.body, { 'content-type': f.type, 'cache-control': versioned ? 'public, max-age=31536000, immutable' : 'no-cache, no-store, must-revalidate' });
    }
    if (method === 'GET' && p === '/api/health') {
      return json(res, 200, { ok: true, mode: core.config.mode, ledger: Ledger.verify(ledger.entries).ok, version: assets.version });
    }
    if (method === 'GET' && p === '/robots.txt') {
      return send(res, 200, core.config.mode === 'LIVE' ? 'User-agent: *\nDisallow: /api/\n' : 'User-agent: *\nDisallow: /\n', { 'content-type': 'text/plain' });
    }

    const admin = isAdmin(req);
    if (method === 'GET' && p === '/admin') return html(res, 200, pages.admin(assets.version, admin), { 'x-robots-tag': 'noindex, nofollow' });
    if (method === 'POST' && p === '/api/admin/login') return login(req, res, ip);
    if (p.startsWith('/api/admin/')) {
      if (!admin) throw new Refusal(401, 'login', 'Log in first.');
      const image = /^\/api\/admin\/image\/([A-Za-z0-9_-]{12})$/.exec(p);
      if (method === 'GET' && image && Object.hasOwn(core.cards, image[1])) return send(res, 200, store.getImage(image[1]), { 'content-type': core.cards[image[1]].type });
      const fn = adminApi[`${method} ${p.slice(11)}`];
      if (!fn) throw new Refusal(404, 'not-found', 'Not found.');
      return json(res, 200, await fn({ req, res, body }));
    }

    // Logged-in admins can look at the site while it is closed to everyone else.
    if (core.config.mode === 'MAINTENANCE' && !admin) {
      const headers = { 'retry-after': '3600', 'x-robots-tag': 'noindex, nofollow' };
      if (p.startsWith('/api/')) return json(res, 503, { error: 'maintenance', message: 'The site is closed for maintenance.' }, headers);
      return html(res, 503, pages.maintenance(assets.version), headers);
    }

    const sid = sidOf(req, res);
    if (p.startsWith('/api/')) {
      const route = p.slice(5);
      const fn = api[`${method} ${route}`];
      if (fn) return json(res, 200, await fn({ sid, ip, body, url }));
      let m = /^cards\/([A-Za-z0-9_-]{12})(?:\/(review|redeem|misread|image))?$/.exec(route);
      if (m) {
        const [, cardId, action] = m;
        const key = req.headers['x-card-key'];
        if (method === 'GET' && !action) {
          core.sweep();
          return json(res, 200, core.ownerView(core.owned(sid, cardId, key)));
        }
        if (method === 'GET' && action === 'image') {
          const card = core.owned(sid, cardId, key);
          return send(res, 200, store.getImage(card.id), { 'content-type': card.type });
        }
        if (method === 'POST' && action === 'review') {
          const b = await body();
          return json(res, 200, core.review(sid, cardId, key, String(b.answer), b.decision, b.reason));
        }
        if (method === 'POST' && action === 'redeem') {
          await body();
          return json(res, 200, core.redeem(sid, cardId));
        }
        if (method === 'POST' && action === 'misread') return json(res, 200, core.publishMisread(sid, cardId, key, await body(4.5 * 1024 * 1024)));
      }
      m = /^panel\/look\/([A-Za-z0-9_-]{16})$/.exec(route);
      if (m && method === 'POST') {
        await body();
        const { type, buffer } = core.look(sid, m[1]);
        return send(res, 200, buffer, { 'content-type': type });
      }
      m = /^misread\/([A-Z0-9]{6})\/image$/.exec(route);
      if (m && method === 'GET') {
        const mr = core.misread(m[1]);
        return send(res, 200, store.getImage(`m-${mr.code}`), { 'content-type': mr.type, 'cache-control': 'public, max-age=3600' });
      }
      throw new Refusal(404, 'not-found', 'Not found.');
    }

    if (method !== 'GET') throw new Refusal(405, 'method', 'Not allowed.');
    const ctx = { v: assets.version, config: core.config, path: p, origin: env.PUBLIC_ORIGIN || '', downloads: currentDownloads() };
    if (p.startsWith('/downloads/')) {
      const name = p.slice(11);
      if (!/^[A-Za-z0-9._-]+$/.test(name)) return html(res, 404, pages.notFound(ctx));
      const fp = path.join(downloadsDir, name);
      if (!fs.existsSync(fp)) return html(res, 404, pages.notFound(ctx));
      const st = fs.statSync(fp);
      if (!st.isFile()) return html(res, 404, pages.notFound(ctx));
      const bodyBuf = req.method === 'HEAD' ? Buffer.alloc(0) : fs.readFileSync(fp);
      return send(res, 200, bodyBuf, {
        'content-type': 'application/octet-stream',
        'content-length': String(st.size),
        'content-disposition': `attachment; filename="${name}"`,
        'cache-control': 'no-cache',
      });
    }
    const knock = /^\/k\/([A-Z0-9]{6})$/.exec(p);
    if (knock) {
      core.knock(sid, knock[1]);
      res.writeHead(303, { location: '/panel', 'cache-control': 'no-store' });
      return res.end();
    }
    const misread = /^\/m\/([A-Z0-9]{6})$/.exec(p);
    if (misread) return html(res, 200, pages.misread(ctx, core.misreadView(core.misread(misread[1]))));
    const page = Object.hasOwn(pages.PAGES, p) ? pages.PAGES[p] : null;
    if (page) return html(res, 200, page(ctx));
    return html(res, 404, pages.notFound(ctx));
  }

  const server = http.createServer((req, res) => {
    handle(req, res).catch((err) => {
      if (res.headersSent) return res.destroy();
      const wantsJson = req.url.startsWith('/api/');
      if (err instanceof Refusal) {
        if (wantsJson) return json(res, err.status, { error: err.code, message: err.message, ...err.extra });
        return html(res, err.status, pages.notFound({ v: assets.version, config: core.config, path: '', origin: '' }));
      }
      if (err instanceof URIError || err.code === 'ERR_INVALID_URL') return json(res, 400, { error: 'bad-request', message: 'That request could not be read.' });
      console.error(err);
      return json(res, 500, { error: 'server', message: 'Something broke on our side. Nothing was saved.' });
    });
  });
  const sweeper = setInterval(() => {
    try {
      core.sweep();
    } catch (err) {
      console.error(err);
    }
  }, 60000);
  sweeper.unref();
  server.on('close', () => clearInterval(sweeper));
  return { server, core, ledger, assets };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const envFile = path.join(root, '.env');
  if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
  const { server, core } = createApp({ dataDir: process.env.DATA_DIR || path.join(root, 'data') });
  const port = Number(process.env.PORT) || 4815;
  const host = process.env.HOST || '127.0.0.1';
  server.listen(port, host, () => console.log(`GLANCARA on http://${host}:${port} (mode ${core.config.mode})`));
}
