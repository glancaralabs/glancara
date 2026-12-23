import { $, act, api, el, refresh, revealRows, smearIn } from './site.js';
import { reduced } from './stage.js';
import { language, t } from './i18n.js';

const list = $('[data-receipts]');
const clock = $('[data-clock]');
const out = $('[data-verify-out]');
let data = null;
let verified = null;

const pad = (n) => String(n).padStart(2, '0');
function tick() {
  if (!data) return;
  const s = Math.max(0, Math.floor((data.nextOpens - Date.now()) / 1000));
  if (s === 0) return load().catch(() => {});
  clock.classList.add('smear');
  if (!reduced.matches) window.gsap.fromTo(clock, { '--s': 0.34 }, { '--s': 0, duration: 0.7, ease: 'expo.out' });
  clock.textContent = `${Math.floor(s / 86400)}:${pad(Math.floor(s / 3600) % 24)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
}

const field = (label, value) => el('div', {}, el('dt', {}, label), el('dd', {}, value));

function paint() {
  if (!data) return;
  $('[data-sealing]').textContent = t('receipt.sealing', '{n} cards are sealed for it so far.', { n: data.sealing });
  if (!data.receipts.length) {
    list.replaceChildren(el('p', { class: 'big' }, t('receipt.none', 'No receipt has opened yet. The first one appears on the Monday after the first card is sealed.')));
  } else {
    list.replaceChildren(...data.receipts.map((r) => el('article', { class: 'receipt' },
      el('h2', {}, new Date(r.opens).toLocaleDateString(language() === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })),
      el('div', {},
        el('dl', {},
          field(t('rc.hash', 'Receipt hash'), r.hash), field(t('rc.prev', 'Previous receipt'), r.prev), field(t('rc.head', 'Ledger head'), r.ledgerHead),
          ...r.entries.flatMap((e, i) => [field(`${t('rc.card', 'Card')} ${i + 1}`, e.card), field(`${t('rc.context', 'Context')} ${i + 1}`, e.context), field(`${t('rc.answers', 'Answers')} ${i + 1}`, e.answers)])),
        ...r.published.map((m) => el('p', {}, el('a', { href: `/m/${m.code}` }, `“${m.lines[0]}”`)))))));
  }
  if (verified) out.textContent = verified();
  refresh();
}

async function load() {
  data = await api('register');
  paint();
  tick();
}

const digest = async (text) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, '0')).join('');

$('[data-verify]').addEventListener('click', (e) => act(e.currentTarget, null, async () => {
  try {
    let prev = '0'.repeat(64);
    let count = 0;
    let total = 1;
    let broken = 0;
    while (count < total && !broken) {
      const page = await api(`ledger?from=${count}`);
      total = page.total;
      if (!page.entries.length) break;
      for (const x of page.entries) {
        const hash = await digest(JSON.stringify([x.n, x.ts, x.type, x.account, x.minutes, x.ref, x.prev]));
        if (x.n !== count + 1 || x.prev !== prev || x.hash !== hash) { broken = count + 1; break; }
        prev = hash;
        count += 1;
      }
    }
    verified = () => (broken ? t('verify.bad', 'The chain breaks at entry {n}. Do not trust this ledger.', { n: broken })
      : count ? t('verify.ok', 'It holds. {n} entries, ending in {h}.', { n: count, h: prev.slice(0, 12) })
        : t('verify.empty', 'The ledger is empty, so there is nothing to recompute yet.'));
    out.textContent = verified();
  } catch (err) {
    verified = null;
    out.textContent = err.message;
  }
  out.classList.add('smear');
  smearIn(out);
}));

document.addEventListener('glancara:language', paint);
load().then(() => revealRows([...list.children]), (err) => list.replaceChildren(el('p', { class: 'bad' }, err.message)));
setInterval(tick, 1000);
