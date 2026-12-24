import { BUNDLE, CATEGORIES, CHAINS, CONTRACTS, LOOK_MS, RUBRIC_PASS, SEATS, WALLET_CAP } from './config.js';

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const MARK = `<svg class="mark" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M16 128A112 112 0 0 1 22 91.83V164.17A112 112 0 0 1 16 128ZM33 68.68A112 112 0 0 1 44 53.92V202.08A112 112 0 0 1 33 187.32ZM54 43.93A112 112 0 0 1 70 32.19V223.81A112 112 0 0 1 54 212.07ZM79 27.29A112 112 0 0 1 101 19.3V83.56A52 52 0 0 0 79 110.59ZM79 228.71A112 112 0 0 0 101 236.7V172.44A52 52 0 0 1 79 145.41ZM109 17.62A112 112 0 0 1 221.93 67L171.61 99.68A52 52 0 0 0 109 79.6ZM238.85 112A112 112 0 0 1 109 238.38V176.4A52 52 0 0 0 170.47 158H134V112Z"/></svg>`;
const WORD = `<svg class="word" viewBox="0 0 2451 256" aria-hidden="true"><path fill="currentColor" d="M144.21 243.92Q76.16 243.92 42.07 215.18Q7.97 186.45 7.97 127.87Q7.97 89.53 25.62 63.63Q43.26 37.74 76.68 24.68Q110.1 11.62 156.9 11.62Q186.21 11.62 211.03 16.82Q235.86 22.01 254.33 32.43Q272.8 42.85 282.97 58.66Q293.15 74.47 293.15 95.69H232.41Q232.41 85.96 226.5 78.88Q220.59 71.79 210.31 67.46Q200.04 63.13 187.01 61.08Q173.97 59.02 159.53 59.02Q139.58 59.02 123.4 62.97Q107.22 66.92 95.71 75.03Q84.2 83.14 78.1 95.32Q71.99 107.49 71.99 123.76V131.59Q71.99 154.5 81.68 168.8Q91.36 183.09 109.68 189.8Q128 196.51 153.87 196.51Q178.76 196.51 196.29 192.04Q213.82 187.57 223.05 178.94Q232.28 170.31 232.28 158.57V156.49H150.81V114.61H293.47V240H256.58L250.54 212.5Q238.06 223.31 221.71 230.32Q205.37 237.33 185.89 240.62Q166.42 243.92 144.21 243.92ZM370.35 240V15.54H432.79V188.83H576.51V240ZM593.39 240 704.24 15.54H773.89L884.73 240H816.98L798.99 202.24H675.54L657.68 240ZM697.15 155.6H777.38L755.57 107.75Q754.21 104.57 751.71 98.63Q749.22 92.68 746.59 86.08Q743.96 79.47 741.78 74.02Q739.6 68.56 738.73 66.48H736.26Q733.72 72.61 730.44 80.56Q727.16 88.51 724.13 95.94Q721.11 103.38 718.96 107.95ZM921.98 240V15.54H978.38L1096.3 123.44Q1099.61 126.22 1104.54 131.21Q1109.47 136.2 1114.83 141.52Q1120.18 146.83 1124.22 151.11H1127.1Q1126.91 145.01 1126.62 135.8Q1126.33 126.6 1126.33 119.79V15.54H1185.6V240H1130.04L1014.22 133.49Q1006.22 126.22 997.39 117.35Q988.57 108.48 983.23 103.08H980.68Q980.87 107.46 981.06 117.13Q981.25 126.8 981.25 138.36V240ZM1376.27 243.92Q1329.54 243.92 1298.3 230.69Q1267.07 217.47 1251.52 191.58Q1235.97 165.69 1235.97 127.67Q1235.97 72.03 1271.91 41.82Q1307.85 11.62 1376.35 11.62Q1414.77 11.62 1444 23Q1473.24 34.39 1489.67 55.24Q1506.1 76.09 1506.1 104.69H1445.18Q1445.18 90.25 1436.41 80.05Q1427.63 69.86 1411.96 64.44Q1396.3 59.02 1375.24 59.02Q1351.27 59.02 1334.46 67.01Q1317.65 75 1308.89 89.46Q1300.13 103.92 1300.13 123.43V131.59Q1300.13 151.02 1308.89 165.64Q1317.65 180.27 1334.36 188.39Q1351.06 196.51 1374.75 196.51Q1397.2 196.51 1413.3 191.33Q1429.4 186.14 1438.14 176.08Q1446.89 166.02 1446.89 151.77H1506.3Q1506.3 179.58 1490.36 200.37Q1474.43 221.15 1445.29 232.54Q1416.15 243.92 1376.27 243.92ZM1533.66 240 1644.5 15.54H1714.15L1824.99 240H1757.25L1739.26 202.24H1615.8L1597.95 240ZM1637.42 155.6H1717.64L1695.84 107.75Q1694.47 104.57 1691.98 98.63Q1689.48 92.68 1686.85 86.08Q1684.22 79.47 1682.05 74.02Q1679.87 68.56 1679 66.48H1676.52Q1673.99 72.61 1670.71 80.56Q1667.42 88.51 1664.4 95.94Q1661.37 103.38 1659.22 107.95ZM1862.25 240V15.54H2046.89Q2071.27 15.54 2087.12 25.51Q2102.98 35.48 2110.9 51.79Q2118.81 68.1 2118.81 87.5Q2118.81 108.49 2108.66 125.96Q2098.51 143.43 2077.9 153.5L2124.23 240H2053.83L2015.65 164.05H1924.69V240ZM1924.69 116.83H2027.11Q2039.89 116.83 2047.34 109.2Q2054.79 101.57 2054.79 89.15Q2054.79 80.76 2051.47 74.87Q2048.15 68.99 2041.98 65.97Q2035.8 62.94 2027.11 62.94H1924.69ZM2145.7 240 2256.54 15.54H2326.19L2437.04 240H2369.29L2351.3 202.24H2227.84L2209.99 240ZM2249.46 155.6H2329.69L2307.88 107.75Q2306.52 104.57 2304.02 98.63Q2301.53 92.68 2298.9 86.08Q2296.27 79.47 2294.09 74.02Q2291.91 68.56 2291.04 66.48H2288.56Q2286.03 72.61 2282.75 80.56Q2279.46 88.51 2276.44 95.94Q2273.42 103.38 2271.26 107.95Z"/></svg>`;
const fig = (alpha, cls = '') => {
  const box = `<div class="fig ${cls}" data-fig="${alpha}" aria-hidden="true"></div>`;
  return cls.includes('back') ? `<div class="fig-track">${box}</div>` : box;
};

const NAV = [
  ['/', 'nav.stage', 'Stage'],
  ['/test', 'nav.test', 'Test a card'],
  ['/panel', 'nav.panel', 'Take a seat'],
  ['/receipt', 'nav.receipt', 'Monday Receipt'],
  ['/contracts', 'nav.contracts', 'Contracts'],
  ['/#download', 'nav.download', 'Desktop'],
  ['/docs', 'nav.docs', 'Docs'],
];

const GLYPH_WIN = `<svg class="dl-glyph" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M3 4.6 11 3.5v7.9H3V4.6Zm9.2-1.3L21 2v9.4h-8.8V3.3ZM3 12.6h8v7.9l-8-1.1v-6.8Zm9.2 0H21V22l-8.8-1.3v-8.1Z"/></svg>`;
const GLYPH_MAC = `<svg class="dl-glyph" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.2.8-.7 0-1.7-.8-2.8-.7-1.4 0-2.7.8-3.5 2.1-1.5 2.6-.4 6.4 1 8.5.7 1 1.5 2.2 2.6 2.1 1.1 0 1.5-.7 2.8-.7 1.3 0 1.6.7 2.8.7 1.1 0 1.9-1 2.5-2 .8-1.2 1.1-2.3 1.2-2.4-.1 0-2.2-.9-2.2-3.5ZM14.3 6.2c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2Z"/></svg>`;
const GLYPH_LINUX = `<svg class="dl-glyph" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M12 2.2c-2.6 0-4.2 1.9-4.2 4.7 0 1.4-.3 2.5-1.3 4.1-1.2 1.9-1.9 3.9-1.7 5.8.2 1.5 1.1 2.3 2.1 2.6-.4.5-.6 1.1-.3 1.7.4.6 1.4.8 2.9.6 1-.1 1.6-.5 2-.9h1c.4.4 1 .8 2 .9 1.5.2 2.5 0 2.9-.6.3-.6.1-1.2-.3-1.7 1-.3 1.9-1.1 2.1-2.6.2-1.9-.5-3.9-1.7-5.8-1-1.6-1.3-2.7-1.3-4.1 0-2.8-1.6-4.7-4.2-4.7Zm-1.5 3.4a.85.85 0 1 1 0 1.7.85.85 0 0 1 0-1.7Zm3 0a.85.85 0 1 1 0 1.7.85.85 0 0 1 0-1.7Zm-1.5 2.1c1 0 1.8.5 1.8 1s-.8.9-1.8.9-1.8-.4-1.8-.9.8-1 1.8-1Zm0 3c1.8 0 3.2 2.1 3.2 4.7 0 2.1-1.4 3.4-3.2 3.4s-3.2-1.3-3.2-3.4c0-2.6 1.4-4.7 3.2-4.7Z"/></svg>`;
const mib = (bytes) => `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;

const seatsRow = (label) => `<ol class="seats" data-seats aria-label="${esc(label)}">${Array.from({ length: SEATS }, () => '<li></li>').join('')}</ol>`;

const timer = `<div class="timer" data-timer role="timer" aria-label="Seconds left"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="run" cx="60" cy="60" r="54" pathLength="1"/></svg><span class="digits" aria-hidden="true"><b>5</b><i>.</i><b>0</b></span></div>`;

const head = ({ v, title, desc, extra = '' }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#07080a">
<link rel="icon" href="/assets/favicon.svg?v=${v}" type="image/svg+xml">
<link rel="alternate icon" href="/assets/favicon.ico?v=${v}" sizes="16x16 32x32 48x48">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png?v=${v}">
<link rel="preload" href="/assets/archivo.woff2?v=${v}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${v}">
<style>@font-face{font-family:"Archivo Wide";src:url("/assets/archivo.woff2?v=${v}") format("woff2");font-weight:100 900;font-stretch:62% 125%;font-display:swap}</style>
${extra}
</head>`;

function shell(ctx, { title, desc, body, script, extra, cls = '' }) {
  const { v, config, path } = ctx;
  const socials = Object.entries(config.socials).filter(([, u]) => u);
  const names = { x: 'X', telegram: 'Telegram', github: 'GitHub' };
  return `${head({ v, title, desc, extra })}
<body class="${cls}" data-v="${v}">
<a class="skip" href="#main" data-t="skip">Skip to content</a>
<header class="top">
  <a class="brand" href="/" aria-label="GLANCARA home">${MARK}${WORD}</a>
  <nav id="nav" class="nav" aria-label="Main">
    ${NAV.map(([href, key, label]) => `<a href="${href}" data-t="${key}"${href === path ? ' aria-current="page"' : ''}>${label}</a>`).join('\n    ')}
    <div class="lang lang-menu" role="group" aria-label="Language"><button type="button" data-lang="en" aria-pressed="true">English</button><button type="button" data-lang="zh" aria-pressed="false">中文</button><button type="button" data-lang="ko" aria-pressed="false">한국어</button><button type="button" data-lang="ja" aria-pressed="false">日本語</button></div>
  </nav>
  <div class="tools">
    <div class="lang lang-top" role="group" aria-label="Language"><button type="button" data-lang="en" aria-pressed="true">EN</button><button type="button" data-lang="zh" aria-pressed="false">中文</button><button type="button" data-lang="ko" aria-pressed="false">한국어</button><button type="button" data-lang="ja" aria-pressed="false">日本語</button></div>
    <button type="button" class="wallet" data-wallet data-t="wallet.connect">Connect wallet</button>
    <button type="button" class="burger" data-menu aria-expanded="false" aria-controls="nav"><span data-t="nav.menu">Menu</span></button>
  </div>
</header>
<main id="main">${body}</main>
<footer class="foot">${path === '/' ? '<div class="slot" data-foot-slot></div>' : ''}
  <p class="foot-line" data-t="foot.line">What strangers see in five seconds.</p>
  <div>${NAV.slice(1).map(([href, key, label]) => `<a href="${href}" data-t="${key}">${label}</a>`).join('')}${socials.map(([k, u]) => `<a href="${esc(u)}" rel="noopener noreferrer" target="_blank">${names[k]}</a>`).join('')}</div>
</footer>
<button type="button" class="ask-pill" data-ask aria-haspopup="dialog" aria-label="Ask GLANCARA"><span class="long" data-t="ask.open">Ask GLANCARA</span><span class="short" data-t="ask.send">Ask</span></button>
<dialog class="ask" data-ask-dialog aria-labelledby="ask-title">
  <div class="ask-head"><h2 id="ask-title">Ask GLANCARA</h2><button type="button" data-ask-close data-t="close">Close</button></div>
  <div class="ask-log" data-ask-log aria-live="polite"></div>
  <div class="ask-examples" data-ask-examples></div>
  <form data-ask-form><label class="sr" for="ask-q" data-t="ask.label">Your question</label><input id="ask-q" name="question" maxlength="400" autocomplete="off" required><button class="go" data-t="ask.send">Ask</button></form>
</dialog>
<dialog class="sheet" data-wallet-dialog aria-labelledby="wallet-title">
  <div class="ask-head"><h2 id="wallet-title" data-t="wallet.title">Wallet</h2><button type="button" data-wallet-close data-t="close">Close</button></div>
  <div data-wallet-body></div>
</dialog>
<script src="/assets/gsap.js?v=${v}" defer></script>
<script src="/assets/scrolltrigger.js?v=${v}" defer></script>
<script type="module" src="/assets/site.js?v=${v}"></script>
${script ? `<script type="module" src="/assets/${script}?v=${v}"></script>` : ''}
</body></html>`;
}

const answerForm = (prefix) => `<form class="recall" data-recall hidden>
  <p class="recall-lead" data-t="recall.lead">It’s gone. Type what you remember.</p>
  <label><span data-t="recall.what">What was it?</span><input name="what" maxlength="160" autocomplete="off" required id="${prefix}-what"></label>
  <label><span data-t="recall.who">Who was it for?</span><input name="who" maxlength="120" autocomplete="off" required></label>
  <label><span data-t="recall.stuck">What stuck with you?</span><input name="stuck" maxlength="120" autocomplete="off" required></label>
  <button class="go" data-t="recall.send">That’s what I saw</button>
  <p class="note bad" data-error role="alert"></p>
</form>`;

const home = (ctx) => {
  const win = ctx.downloads?.windows;
  const winSize = win ? mib(win.bytes) : '';
  const lin = ctx.downloads?.linux;
  const linSize = lin ? mib(lin.bytes) : '';
  return shell(ctx, {
  title: 'GLANCARA: what strangers see in five seconds',
  desc: 'Put a launch card in front of fifteen stranger seats for five seconds each, then read what the panelists who took those seats think they saw, before you publish.',
  script: 'home.js',
  cls: 'is-home',
  body: `
<section class="stage" data-stage data-phase="idle">
  <div class="stage-copy">
    <h1 data-t="hero.title">Strangers decide in five seconds.</h1>
    <p data-t="hero.sub">See what they decided before you publish.</p>
    <div class="row"><button type="button" class="go" data-play data-t="hero.play">Show me for five seconds</button><a class="quiet" href="/test" data-t="hero.test">Test my own card</a></div>
    <noscript><p class="note" data-t="noscript">The five-second demo needs JavaScript. The docs explain every step without it.</p></noscript>
  </div>
  <div class="slot" data-slot></div>
  ${timer}
  ${answerForm('demo')}
  <div class="verdict" data-verdict hidden tabindex="-1">
    <div class="verdict-you"><h2 data-t="verdict.you">You saw</h2><p class="big" data-you></p><p class="note" data-read></p></div>
    <div class="verdict-truth"><h2 data-t="verdict.truth">It really was</h2><p class="big" data-truth></p><p class="note"><span data-t="verdict.decider">What decided it:</span> <strong data-decider></strong></p></div>
    <div class="verdict-others"><h2 data-t="verdict.examples">How it could be misread</h2><ul data-examples></ul><p class="note" data-t="verdict.label">These examples were written by our team to show what a result looks like. They are not panel answers.</p></div>
    <div class="row"><button type="button" class="go" data-again data-t="verdict.again">Try another card</button><a class="quiet" href="/test" data-t="hero.test">Test my own card</a></div>
  </div>
  <a class="cue" href="#glance" data-cue><span data-t="cue">Scroll</span><i aria-hidden="true"></i></a>
  ${seatsRow('Fifteen panel seats. Your demo answer lights the first one.')}
</section>

<section class="glance" id="glance" data-glance>
  <div class="glance-pin">
    <div class="slot" data-glance-slot></div>
    <ol class="beats">
      <li><h2 data-t="beat.1.h">It rushes past</h2><p data-t="beat.1.p">In a feed your card is a blur between two other blurs. Nobody has agreed to look at it yet.</p></li>
      <li><h2 data-t="beat.2.h">It holds for five</h2><p data-t="beat.2.p">A stranger gets one sharp look at phone size, with no caption and no hint about what it should be.</p></li>
      <li><h2 data-t="beat.3.h">Then it’s gone</h2><p data-t="beat.3.p">The screen dies and they type from memory. What is left in their head is what you published.</p></li>
    </ol>
  </div>
</section>

<section class="lines" id="seats" data-lines-section>
  <div class="track"><div class="slot" data-lines-slot></div></div>
  <h2 data-smear data-t="lines.h">You meant an order tool for traders. They might write this.</h2>
  <ul data-lines>
    <li data-t="lines.q1">“A fruit-catching game for kids.”</li>
    <li data-t="lines.q2">“Some grocery delivery app.”</li>
    <li data-t="lines.q3">“A cocktail bar opening.”</li>
    <li data-t="lines.q4">“Farm-to-door cherries, maybe a subscription.”</li>
  </ul>
  <p class="note" data-t="lines.label">Example answers to our own demo card, written by the team. A real result is fifteen of these from people outside your circle, and never a score.</p>
</section>

<section class="now" data-now><div class="now-pin">
  <h2 data-smear data-t="now.h">The room right now</h2>
  <div class="slot" data-now-slot></div>
  <dl>
    <div><dt data-t="now.seating">Cards taking strangers</dt><dd data-n="seating">–</dd></div>
    <div><dt data-t="now.queued">Cards waiting</dt><dd data-n="queued">–</dd></div>
    <div><dt data-t="now.sealed">Cards sealed</dt><dd data-n="sealedTotal">–</dd></div>
    <div><dt data-t="now.receipts">Monday Receipts opened</dt><dd data-n="receipts">–</dd></div>
  </dl>
</div></section>

<section class="doors" data-doors>
  <a href="/test"><div class="slot" data-door-slot></div><h2 data-smear data-t="door.test.h">I have a card</h2><p data-t="door.test.p">Upload it and seal what it really is. As strangers take the fifteen seats, you read what each of them took it for.</p></a>
  <a href="/panel"><ol class="seats" aria-hidden="true">${Array.from({ length: SEATS }, () => '<li></li>').join('')}</ol><h2 data-smear data-t="door.panel.h">I’m a stranger</h2><p data-t="door.panel.p">Give a card five seconds and three honest lines. Fifteen accepted answers move your own card to the front.</p></a>
</section>

<section class="download" id="download" data-download>
  <div class="download-track" aria-hidden="true"><div class="slot" data-download-slot></div></div>
  <div class="download-head">
    <h2 data-smear data-t="dl.h">Desktop app</h2>
    <p class="note" data-t="dl.p">Run the five-second panel offline, validate card files locally, and verify Monday Receipt chains on your machine.</p>
  </div>
  <div class="download-grid">
    <article class="download-card ${win ? 'is-live' : 'is-off'}">
      <div class="dl-top">${GLYPH_WIN}<h3>Windows</h3></div>
      <p class="dl-meta" data-t="dl.win.sub"${win ? ` data-vals='{"size":"${esc(winSize)}"}'` : ''}>${win ? `Windows x64 · NSIS installer (${esc(winSize)})` : 'Windows x64 · NSIS installer'}</p>
      <p class="note" data-t="${win ? 'dl.win.note' : 'dl.win.missing'}">${win ? 'Offline desktop bench and local verifier. Ready to install on Windows 10 and 11.' : 'No Windows installer is present on this server yet.'}</p>
      <div class="dl-act">${win ? `<a class="go" href="${esc(win.href)}" download="${esc(win.filename)}" data-t="dl.win.cta">Download installer</a><span class="note dl-bytes" data-t="bytes" data-vals='{"n":"${win.bytes.toLocaleString('en-US')}"}'>${win.bytes.toLocaleString('en-US')} bytes</span>` : '<button type="button" class="mini dl-disabled" disabled aria-disabled="true" data-t="dl.unavail">Not built yet</button>'}</div>
    </article>
    <article class="download-card is-off">
      <div class="dl-top">${GLYPH_MAC}<h3>macOS</h3></div>
      <p class="dl-meta" data-t="dl.mac.sub">macOS Universal · Apple Silicon &amp; Intel</p>
      <p class="note" data-t="dl.mac.note">No macOS binary has been built here yet. Build natively on macOS from source.</p>
      <div class="dl-act"><button type="button" class="mini dl-disabled" disabled aria-disabled="true" data-t="dl.unavail">Not built yet</button></div>
    </article>
    <article class="download-card ${lin ? 'is-live' : 'is-off'}">
      <div class="dl-top">${GLYPH_LINUX}<h3>Linux</h3></div>
      <p class="dl-meta" data-t="${lin ? 'dl.linux.sub.ready' : 'dl.linux.sub'}"${lin ? ` data-vals='{"size":"${esc(linSize)}"}'` : ''}>${lin ? `Linux x64 \u00b7 deb package (${esc(linSize)})` : 'Linux x64 \u00b7 AppImage &amp; deb'}</p>
      <p class="note" data-t="${lin ? 'dl.linux.ready' : 'dl.linux.note'}">${lin ? 'Offline desktop bench and local verifier. Ready to install on Ubuntu and Debian.' : 'No Linux binary has been built here yet. Build natively on Ubuntu or Debian.'}</p>
      <div class="dl-act">${lin ? `<a class="go" href="${esc(lin.href)}" download="${esc(lin.filename)}" data-t="dl.linux.cta">Download deb package</a><span class="note dl-bytes" data-t="bytes" data-vals='{"n":"${lin.bytes.toLocaleString('en-US')}"}'>${lin.bytes.toLocaleString('en-US')} bytes</span>` : '<button type="button" class="mini dl-disabled" disabled aria-disabled="true" data-t="dl.unavail">Not built yet</button>'}</div>
    </article>
  </div>
</section>`,
});
};

const test = (ctx) => shell(ctx, {
  title: 'Test a card | GLANCARA',
  desc: 'Upload a launch card, thumbnail or listing and seal what it really is. Strangers who take a seat get five seconds with it.',
  script: 'submit.js',
  body: `
<section class="page-head"><div class="head-copy"><h1 data-smear data-t="test.h">Put your card in front of strangers</h1><p data-t="test.p">They see the image and nothing else. Everything you write below stays sealed until all fifteen seats are filled.</p></div>${fig(1)}</section>
<section class="intake">${fig(0.12, 'back')}
  <div class="drop" data-drop>
    <canvas data-preview aria-hidden="true"></canvas><div class="slot" data-preview-slot></div>
    <div class="drop-copy" data-drop-copy><p class="big" data-t="test.drop">Drop, paste or choose an image</p><p class="note" data-t="test.limits">PNG, JPEG or WebP. At least 300 by 150 pixels, up to 3 MB.</p></div>
    <input type="file" id="card-file" accept="image/png,image/jpeg,image/webp" class="sr"><label class="quiet" for="card-file" data-t="test.choose">Choose image</label>
  </div>
  <form data-intake novalidate>
    <fieldset class="choice"><legend data-t="test.kind">What kind of card is it?</legend>${Object.entries(CATEGORIES).map(([k, label], i) => `<label><input type="radio" name="category" value="${k}"${i ? '' : ' checked'}><span data-t="cat.${k}">${label}</span></label>`).join('')}</fieldset>
    <label><span data-t="test.what">What is it, really?</span><input name="what" maxlength="160" autocomplete="off"></label>
    <label><span data-t="test.who">Who is it for?</span><input name="who" maxlength="120" autocomplete="off"></label>
    <label><span data-t="test.decider">Which element do you think decides it?</span><input name="decider" maxlength="120" autocomplete="off"></label>
    <label class="tick"><input type="checkbox" name="rights"><span data-t="test.rights">I have the right to show this image.</span></label>
    <label class="tick"><input type="checkbox" name="shown"><span data-t="test.shown">Strangers may see it for five seconds, after a person has checked it.</span></label>
    <button class="go" data-t="test.send">Seal and submit</button>
    <p class="note bad" data-error role="alert"></p>
  </form>
</section>
<section class="mine">${fig(0.16, 'back')}<h2 data-smear data-t="mine.h">Your cards</h2><div data-mine><p class="note" data-t="mine.empty">Cards you submit from this browser appear here.</p></div></section>`,
});

const CONSENT_TEXT = {
  adult: 'I am 18 or older.',
  stranger: 'I don’t know who made the card I’m about to see. If I recognise it, I’ll leave the seat.',
  once: 'I get one look. I won’t screenshot, record or share it.',
  memory: 'I type after the card is gone, from memory, in my own words.',
  credit: 'An accepted answer earns one minute of credit. It is not money and can’t be cashed out here.',
  privacy: 'My words are shown to the card’s owner without my identity, and may be printed on a Misread Card.',
};

const panel = (ctx) => shell(ctx, {
  title: 'Take a seat | GLANCARA',
  desc: 'Look at a stranger’s card for five seconds, then type what you remember.',
  script: 'panel.js',
  body: `
<section class="page-head"><div class="head-copy"><h1 data-smear data-t="panel.h">Be the stranger</h1><p data-t="panel.p">You get one card and five seconds. Then you write three lines about what you think you saw.</p></div>${fig(1)}</section>
<section class="stage stage-panel" data-stage data-phase="idle" hidden>
  <canvas data-canvas aria-hidden="true"></canvas><div class="slot" data-slot></div>${timer}
  <div class="ready" data-ready><p class="big" data-t="panel.ready">The seat is yours. The card starts when you press.</p><button type="button" class="go" data-look data-t="panel.look">Start the five seconds</button></div>
  ${answerForm('panel')}
  <div class="outcome" data-outcome hidden tabindex="-1"><p class="big" data-outcome-text></p><p class="note" data-outcome-note></p><button type="button" class="go" data-next data-t="panel.next">Take another seat</button></div>
  ${seatsRow('Fifteen panel seats for this card')}
</section>
<section class="room">
  ${fig(0.13, 'back')}
  <form class="consents" data-consent novalidate>
    <h2 data-t="panel.six">Six things to agree to</h2>
    ${Object.entries(CONSENT_TEXT).map(([k, t]) => `<label class="tick"><input type="checkbox" name="${k}"><span data-t="consent.${k}">${t}</span></label>`).join('\n    ')}
    <fieldset class="choice"><legend data-t="teach.q">Now you explain it back. When do you type your answer?</legend>
      <label><input type="radio" name="teachback" value="during"><span data-t="teach.during">While the card is on screen</span></label>
      <label><input type="radio" name="teachback" value="memory"><span data-t="teach.memory">After it is gone, from memory</span></label>
      <label><input type="radio" name="teachback" value="replay"><span data-t="teach.replay">After replaying it a few times</span></label>
    </fieldset>
    <button class="go" data-t="panel.sit">Sit down</button><p class="note bad" data-error role="alert"></p>
  </form>
  <div class="seat-call" data-seat-call hidden><p class="big" data-t="panel.agreed">You’ve agreed to the six rules.</p><button type="button" class="go" data-seat data-t="panel.find">Find me a card</button><p class="note bad" data-seat-error role="alert"></p></div>
  <aside class="purse"><h2 data-t="purse.h">Your minutes</h2><p class="count" data-minutes>0</p><p class="note" data-t="purse.p">One accepted answer is one minute. Fifteen move your own card to the front of the queue.</p><p class="note" data-left></p><ul class="plain" data-history></ul></aside>
</section>`,
});

const receipt = (ctx) => shell(ctx, {
  title: 'Monday Receipt | GLANCARA',
  desc: 'The public register of sealed cards. When a week seals cards, its Monday Receipt is hashed and chained to the one before it.',
  script: 'receipt.js',
  body: `
<section class="page-head"><div class="head-copy"><h1 data-smear data-t="receipt.h">Every Monday, the week is sealed</h1><p data-t="receipt.p">When a week seals cards, its receipt holds the hash of every card sealed that week, its hidden context and its answers, plus the hash of the receipt before it. Until the first card seals, this register is empty and says so.</p></div>${fig(1)}</section>
<section class="countdown"><p data-t="receipt.next">Next receipt opens in</p><p class="clock" data-clock aria-live="off">–</p><p class="note" data-sealing></p></section>
<section class="receipts-wrap">${fig(0.13, 'back left')}<div class="receipts" data-receipts aria-live="polite"><p class="note" data-t="loading">Reading the register…</p></div></section>
<section class="verify">${fig(0.9, 'side')}<h2 data-smear data-t="verify.h">Check the minutes ledger yourself</h2><p data-t="verify.p">Your browser downloads every entry and recomputes the whole chain. Our server is not asked whether it is correct.</p><button type="button" class="go" data-verify data-t="verify.go">Recompute the chain</button><p class="big" data-verify-out role="status"></p></section>`,
});

const contracts = (ctx) => {
  const { config } = ctx;
  const slot = (label, value, key) => `<div class="official-row"><dt data-t="${key}">${label}</dt><dd${value ? ' class="addr"' : ''}>${value ? `<code>${esc(value)}</code><button type="button" class="quiet" data-copy="${esc(value)}" data-t="copy">Copy</button>` : '<span data-t="official.empty">Revealed at launch</span>'}</dd></div>`;
  return shell(ctx, {
    title: 'Contracts | GLANCARA',
    desc: 'The two mainnet contracts GLANCARA reads, with live balances, and the only place an official address will ever appear.',
    script: 'contracts.js',
    body: `
<section class="page-head"><div class="head-copy"><h1 data-smear data-t="contracts.h">Two contracts, read live</h1><p data-t="contracts.p">GLANCARA uses rails that already exist on mainnet. It deployed nothing new, and this site only reads from them.</p></div>${fig(1)}</section>
<section class="rails" data-rails>${fig(0.12, 'back')}
  <p class="tag">${CHAINS.mainnet.label}</p>
  ${CONTRACTS.map((c) => `<article data-contract="${c.address}"><h2>${c.name}</h2><p class="addr"><code>${c.address}</code><button type="button" class="quiet" data-copy="${c.address}" data-t="copy">Copy</button></p><p data-t="role.${c.name}">${esc(c.role)}</p><dl><div><dt data-t="rails.balance">Balance</dt><dd data-balance>–</dd></div><div><dt data-t="rails.code">Contract code</dt><dd data-code>–</dd></div></dl></article>`).join('\n  ')}
  <p class="note" data-rails-note role="status"></p>
</section>
<section class="split" id="minutes">${fig(0.14, 'back left')}<div><h2 data-smear data-t="minutes.h">What a minute is</h2><p data-t="minutes.p1">A minute is credit for one accepted answer. It is written to this site’s hash-chained ledger and can move your own card up the queue.</p><p data-t="minutes.p2">On mainnet, SliceClaim can credit minutes that an operator includes in a published root. This site does not publish roots or send transactions, so ledger minutes are not onchain by themselves.</p></div>
<dl class="facts"><div><dt data-t="minutes.each">One accepted answer</dt><dd>1</dd></div><div><dt data-t="minutes.bundle">Bundle to jump the queue</dt><dd>${BUNDLE}</dd></div><div><dt data-t="minutes.cap">Most one panelist can hold</dt><dd>${WALLET_CAP}</dd></div><div><dt data-t="minutes.backed">Minutes the shared pool backs</dt><dd data-backed>–</dd></div><div><dt data-t="minutes.chaincap">Mainnet limit per wallet, per slice</dt><dd data-chain-cap>–</dd></div><div><dt data-t="minutes.root">Today’s mainnet root</dt><dd data-root>–</dd></div></dl></section>
<section class="rehearsal">${fig(0.9, 'side')}<p class="tag tag-test">${CHAINS.testnet.label}</p><h2 data-smear data-t="reh.h">Rehearse a claim</h2><p data-t="reh.p">Runs the claim rules against your number and checks that testnet 46630 answers. It calls no contract, moves no minutes and has nothing to do with mainnet.</p>
<form data-rehearsal><label><span data-t="reh.minutes">Minutes to claim</span><input name="minutes" type="number" min="1" max="1000" value="15" inputmode="numeric" required></label><button class="go" data-t="reh.go">Run rehearsal</button></form><div data-rehearsal-out role="status"></div></section>
<section class="official" id="official">${fig(0.12, 'back')}<h2 data-smear data-t="official.h">If it isn’t on this page, it isn’t ours</h2><p data-t="official.p">Copies are easy to make. The official ticker and contract address appear here and nowhere earlier. We will never send you an address by message.</p>
<dl>${slot('Ticker', config.ticker ? `$${config.ticker}` : '', 'official.ticker')}${slot('Contract address', config.ca, 'official.ca')}</dl></section>`,
  });
};

const docs = (ctx) => shell(ctx, {
  title: 'Docs | GLANCARA',
  desc: 'How the look, the panel, the rubric, minutes, receipts and the public API work.',
  cls: 'is-docs',
  body: `
<section class="page-head"><div class="head-copy"><h1 data-smear data-t="docs.h">How it works, in full</h1></div>${fig(1)}</section>
<div class="docs">${fig(0.1, 'back')}<nav aria-label="On this page"><a href="#look" data-t="docs.nav.look">The look</a><a href="#context" data-t="docs.nav.context">Sealed context</a><a href="#refused" data-t="docs.nav.refused">What we refuse</a><a href="#circle" data-t="docs.nav.circle">Who counts as a stranger</a><a href="#rubric" data-t="docs.nav.rubric">Rubric and review</a><a href="#minutes" data-t="docs.nav.minutes">Minutes</a><a href="#receipt" data-t="docs.nav.receipt">Monday Receipt</a><a href="#misread" data-t="docs.nav.misread">Misread Card</a><a href="#promises" data-t="docs.nav.promises">Promises</a><a href="#api" data-t="docs.nav.api">API</a></nav>
<article>
<h2 id="look" data-t="docs.look.h">The look</h2><p data-t="docs.look.p1">A panelist sees one card for ${LOOK_MS / 1000} seconds. The server hands over the image once, and a second request is refused. Then the screen goes dark and they type three lines: what it was, who it was for, and what stuck.</p><p data-t="docs.look.p2">If they switch tabs during the look, the look ends. An answer has to arrive within two and a half minutes, or the seat goes to somebody else.</p>
<h2 id="context" data-t="docs.context.h">Sealed context</h2><p data-t="docs.context.p">When you submit a card you also write what it is, who it is for and which element you think decides it. Panelists are never sent any of that. We fix its hash at intake as <code>sha256(salt + context)</code>. You get the salt when the card is sealed, so you can prove the context was not rewritten afterwards.</p>
<h2 id="refused" data-t="docs.refused.h">What we refuse</h2><p data-t="docs.refused.p">A person checks every card before strangers see it. We turn away cards that promise returns, adult content, gambling promotions, weapons sales, medical claims, impersonation, and anything that asks for keys or seed phrases.</p>
<h2 id="circle" data-t="docs.circle.h">Who counts as a stranger</h2><p data-t="docs.circle.p">You cannot sit on your own card. We also refuse a seat to anyone on the owner’s network, anyone who arrived through the owner’s knock link, and anyone who has already looked at the card. Networks are compared as keyed hashes, and we do not store raw addresses. These checks stop the easy cases. A determined person with a second device and connection could still get past them.</p>
<h2 id="rubric" data-t="docs.rubric.h">Rubric and review</h2><p data-t="docs.rubric.p1">The rubric rates how usable an answer is, from 0 to 100, and it never rates your card. Up to 60 points are for three concrete lines, 15 for lines that differ from each other, 15 for detail and 10 for a plausible typing time. The result is locked the moment the answer arrives.</p><p data-t="docs.rubric.p2">You have two buttons. <strong>Accept</strong> works from ${RUBRIC_PASS} up. <strong>Replace</strong> needs a reason and opens the seat to a new stranger. If you do nothing for 48 hours, answers at ${RUBRIC_PASS} or more are accepted and the rest are replaced.</p>
<h2 id="minutes" data-t="docs.minutes.h">Minutes</h2><p data-t="docs.minutes.p">An accepted answer earns one minute. Minutes live in an append-only ledger where every entry carries the hash of the one before. ${BUNDLE} minutes move your own card to the front of the queue. One panelist can hold up to ${WALLET_CAP}. Each week has a fixed number of minutes, so seats close when they are used up and reopen on Monday.</p>
<h2 id="receipt" data-t="docs.receipt.h">Monday Receipt</h2><p data-t="docs.receipt.p1">Each Monday at 00:00 UTC the previous week closes. Only if cards were sealed that week does a receipt open, with this hash:</p><pre><code>sha256(JSON.stringify([opens, prev, ledgerHead, entries]))</code></pre><p data-t="docs.receipt.p2">Each entry holds <code>card</code>, <code>context</code> and <code>answers</code> hashes and the time of sealing.</p>
<h2 id="misread" data-t="docs.misread.h">Misread Card</h2><p data-t="docs.misread.p">Once all ${SEATS} answers are accepted you can print a Misread Card: your card blurred, three answers you pick, and how many of the ${SEATS} you marked as thinking it was something else. Your browser makes the blurred image, so the original is never published. It needs separate consent. Its knock code counts how many people arrived and how many then took part.</p>
<h2 id="promises" data-t="docs.promises.h">Promises</h2><p data-t="docs.promises.p">We promise what the software does: ${SEATS} seats, sealed context, and a public hash when a card seals. Answers come from strangers who take those seats; the software cannot promise how fast they arrive. We do not promise clicks, sales, attention or price. Minutes are credit, with no payout and no refund.</p>
<h2 id="api" data-t="docs.api.h">API</h2><p data-t="docs.api.p">These read-only endpoints are public and return JSON.</p>
<dl class="api"><div><dt><code>GET /api/health</code></dt><dd data-t="docs.api.health">Site mode and whether the ledger chain is intact.</dd></div><div><dt><code>GET /api/register</code></dt><dd data-t="docs.api.register">Receipts, queue counts and the ledger head.</dd></div><div><dt><code>GET /api/ledger?from=0</code></dt><dd data-t="docs.api.ledger">Ledger entries, 100 at a time.</dd></div><div><dt><code>GET /api/rails</code></dt><dd data-t="docs.api.rails">Live mainnet reads, and the separate testnet check.</dd></div><div><dt><code>POST /api/ask</code></dt><dd data-t="docs.api.ask">Send <code>{"question": "…"}</code> and get an answer of one to three sentences. Limited to 12 a minute.</dd></div></dl>
</article></div>`,
});

export const PAGES = { '/': home, '/test': test, '/panel': panel, '/receipt': receipt, '/contracts': contracts, '/docs': docs };

export const misread = (ctx, m) => shell(ctx, {
  title: `“${m.lines[0]}” | Misread Card`,
  desc: `${m.wrong} of ${m.seats} strangers thought it was something else.`,
  extra: ctx.origin ? `<meta property="og:image" content="${esc(ctx.origin)}/api/misread/${m.code}/image"><meta name="twitter:card" content="summary_large_image">` : '',
  body: `
<section class="misread"><img src="/api/misread/${m.code}/image" width="1600" height="900" alt="Misread Card. Three strangers wrote: ${esc(m.lines.join('; '))}.">
<h1 data-smear data-t="misread.h" data-vals='{"wrong":${m.wrong},"seats":${m.seats}}'>${m.wrong} of ${m.seats} thought it was something else</h1><p class="note" data-t="misread.label">Answers are from the panel. The card’s owner marked which ones missed.</p>
<div class="row"><a class="go" href="/k/${m.code}" data-t="misread.sit">Take a seat yourself</a><button type="button" class="quiet" data-copy-link="/k/${m.code}" data-t="misread.copy">Copy knock link</button></div>
<p class="note">${m.converted} of ${m.visits} <span data-t="misread.knocks">people who knocked went on to take part.</span></p><p class="note addr"><code>${m.cardHash}</code></p></section>`,
});

export const notFound = (ctx) => shell(ctx, {
  title: 'Not here | GLANCARA', desc: 'This page does not exist.',
  body: '<section class="page-head"><h1 data-smear data-t="404.h">Gone before you looked</h1><p data-t="404.p">There is nothing at this address.</p><a class="go" href="/" data-t="404.go">Back to the stage</a></section>',
});

export const maintenance = (v) => `${head({ v, title: 'GLANCARA', desc: 'Closed for maintenance.', extra: '<meta name="robots" content="noindex,nofollow">' })}
<body class="closed"><main><p class="closed-logo">${MARK}${WORD}</p><div class="closed-card" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div><h1 data-m="h">The stage is dark</h1><p data-m="p">We’re working on the site. Please come back later.</p><script>try{var l=localStorage.getItem('glancara-lang');var d={zh:['舞台暗下来了','我们正在维护网站。请稍后再来。','zh-CN'],ko:['무대가 어두워졌습니다','사이트를 손보고 있습니다. 나중에 다시 와주세요.','ko'],ja:['ステージは暗くなりました','サイトを手入れしています。後でまた来てください。','ja']}[l];if(d){document.documentElement.lang=d[2];document.querySelector('[data-m=h]').textContent=d[0];document.querySelector('[data-m=p]').textContent=d[1];}}catch(e){}</script></main></body></html>`;

export const admin = (v, loggedIn) => `${head({ v, title: 'Admin', desc: 'Admin', extra: '<meta name="robots" content="noindex,nofollow">' })}
<body class="admin" data-logged="${loggedIn}"><main>
<p class="closed-logo">${MARK}${WORD}</p><h1>Site control</h1>
<form data-login ${loggedIn ? 'hidden' : ''}><label><span>Password</span><input type="password" name="password" autocomplete="current-password" required></label><button class="go">Log in</button><p class="note bad" data-error role="alert"></p></form>
<div data-panel ${loggedIn ? '' : 'hidden'}>
<form data-config novalidate>
<fieldset class="choice"><legend>Site mode</legend>${[['LIVE', 'Open to everyone'], ['MAINTENANCE', 'Closed, admins can look'], ['DEVELOPMENT', 'Open, not indexed, network checks off']].map(([m, t]) => `<label><input type="radio" name="mode" value="${m}"><span><b>${m}</b> ${t}</span></label>`).join('')}</fieldset>
<label><span>Ticker</span><input name="ticker" maxlength="13" placeholder="Empty shows “Revealed at launch”"></label>
<label><span>Contract address</span><input name="ca" maxlength="42" placeholder="Empty shows “Revealed at launch”"></label>
<label><span>X link</span><input name="x" type="url"></label><label><span>Telegram link</span><input name="telegram" type="url"></label><label><span>GitHub link</span><input name="github" type="url"></label>
<label><span>Minutes per week</span><input name="weeklyMinutes" type="number" min="0" max="1000"></label><label><span>Cards open at once</span><input name="maxOpenCards" type="number" min="1" max="50"></label>
<button class="go">Save</button><p class="note" data-saved role="status"></p></form>
<section><h2>Cards to check</h2><div data-screening></div></section>
<section><h2>Status</h2><dl class="facts" data-status></dl></section>
<button type="button" class="quiet" data-logout>Log out</button>
</div></main>
<script type="module" src="/assets/admin.js?v=${v}"></script></body></html>`;
