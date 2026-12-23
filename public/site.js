import { reduced } from './stage.js';
import { field } from './field.js';
import { Trip } from './trip.js';
import { t, language, setLanguage, applyLanguage, relabel, LANGS } from './i18n.js';

const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger);

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (k in node && k !== 'list') node[k] = v;
    else node.setAttribute(k, v);
  }
  node.append(...children.filter((c) => c !== null && c !== undefined));
  return node;
}

export async function api(path, { method = 'GET', body, key, blob } = {}) {
  let res;
  try {
    res = await fetch(`/api/${path}`, {
      method,
      headers: { ...(method === 'POST' ? { 'content-type': 'application/json' } : {}), ...(key ? { 'x-card-key': key } : {}) },
      body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
    });
  } catch {
    throw new Error(t('err.network', 'The server can’t be reached. Check your connection and try again.'));
  }
  if (res.ok) return blob ? res.blob() : res.json();
  const problem = await res.json().catch(() => ({}));
  const localized = language() !== 'en' && problem.error ? t(`err.${problem.error}`, t('err.generic', 'That request could not be finished. Try again.')) : null;
  throw Object.assign(new Error(localized || problem.message || t('err.server', 'Something broke on our side. Try again.')), problem);
}

// Disables a button while its action runs, and prints failures next to it.
export async function act(button, errorEl, fn) {
  if (button.disabled) return;
  button.disabled = true;
  if (errorEl) errorEl.textContent = '';
  try {
    await fn();
  } catch (err) {
    if (errorEl) errorEl.textContent = err.message;
    else console.error(err);
  } finally {
    button.disabled = false;
  }
}

export const refresh = () => ScrollTrigger.refresh();

// ---------- headings and rows smear in ----------

export function smearIn(nodes) {
  if (reduced.matches) return;
  gsap.fromTo(nodes, { '--s': 1.6, x: -70, opacity: 0 }, { '--s': 0, x: 0, opacity: 1, duration: 0.95, ease: 'expo.out', stagger: 0.08, overwrite: true });
}

export function revealRows(nodes) {
  if (reduced.matches || !nodes.length) return;
  gsap.fromTo(nodes, { x: -36, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.05, clearProps: 'transform,opacity' });
}

// Anything already on screen plays once. Anything below is tied to the scroll and runs backwards too.
function motion() {
  if (reduced.matches) return;
  const onScreen = (n) => n.getBoundingClientRect().top < innerHeight * 0.97;
  const heads = $$('[data-smear], .stage-copy h1');
  for (const node of heads) {
    if (onScreen(node)) smearIn(node);
    else gsap.fromTo(node, { '--s': 1.9, x: -90, opacity: 0 }, { '--s': 0, x: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: node, start: 'top 100%', end: 'clamp(top 66%)', scrub: true } });
  }
  const rows = $$('.consents .tick, .rails article, .facts > div, .official-row, .now dl > div, .docs article > :is(h2, p, pre), .api > div, .intake form > :not(.go), .doors p, .verify > p, .rehearsal > p, .split p, .official > p, .purse > *, .foot > *');
  rows.forEach((node, i) => {
    // Neighbours travel different distances, so a list arrives as a wave and not as a block.
    const from = { x: -34 - 26 * Math.abs(Math.sin(i * 1.1)), opacity: 0 };
    if (onScreen(node)) gsap.fromTo(node, from, { x: 0, opacity: 1, duration: 0.7, delay: 0.1 + (i % 8) * 0.05, ease: 'power3.out', clearProps: 'transform,opacity' });
    else gsap.fromTo(node, from, { x: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: node, start: 'top 101%', end: 'clamp(top 78%)', scrub: true } });
  });

  // Fast scrolling pulls a trail out of every heading in view.
  const seen = new Set();
  const watch = new IntersectionObserver((list) => list.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))));
  heads.forEach((n) => { n.classList.add('smear'); watch.observe(n); });
  let last = 0;
  gsap.ticker.add(() => {
    const v = Math.min(0.9, Math.max(0, Math.abs(field.velocity) - 240) / 2600);
    if (Math.abs(v - last) < 0.01 && !(v === 0 && last > 0)) return;
    last = v;
    seen.forEach((n) => n.style.setProperty('--v', v.toFixed(3)));
  });
}

// On inner pages the mark itself is the travelling figure.
function figure() {
  const slots = $$('[data-fig]');
  if (!slots.length) return;
  const canvas = el('canvas', { width: 900, height: 900 });
  const c = canvas.getContext('2d');
  c.scale(900 / 256, 900 / 256);
  c.fillStyle = '#eef0f2';
  c.fill(new Path2D($('.mark path').getAttribute('d')), 'evenodd');
  const small = matchMedia('(max-width: 800px)');
  const trip = new Trip(slots.map((slot, i) => ({
    slot,
    section: slot.closest('section, .docs'),
    pinned: slot.classList.contains('back'),
    state: (time) => ({ a: Math.min(Number(slot.dataset.fig), small.matches ? 0.16 : 1), s: reduced.matches ? 0 : 0.2 + 0.16 * Math.sin(time * 0.9 + i), x: 0.006 * Math.sin(time * 0.6) }),
  })));
  trip.setCard(canvas, { corners: false });
}

// ---------- menu ----------

function menu() {
  const button = $('[data-menu]');
  const nav = $('#nav');
  const links = $$('a', nav);
  const wide = matchMedia('(min-width: 1181px)');
  let open = false;
  const set = (next) => {
    if (open === next) return;
    open = next;
    button.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    if (open) relabel($('span', button), 'close', 'Close');
    else relabel($('span', button), 'nav.menu', 'Menu');
    field.gust(open ? 1.4 : -1);
    gsap.killTweensOf([nav, links]);
    if (open) {
      nav.classList.add('open');
      if (reduced.matches) return;
      gsap.fromTo(nav, { opacity: 0 }, { opacity: 1, duration: 0.25 });
      links.forEach((a) => a.classList.add('smear'));
      gsap.fromTo(links, { x: -120, opacity: 0, '--s': 1.8 }, { x: 0, opacity: 1, '--s': 0, duration: 0.7, ease: 'expo.out', stagger: 0.05 });
    } else {
      const done = () => {
        nav.classList.remove('open');
        gsap.set([nav, links], { clearProps: 'all' });
      };
      if (reduced.matches || wide.matches) return done();
      gsap.to(links, { x: 90, opacity: 0, '--s': 1.4, duration: 0.26, ease: 'power2.in', stagger: 0.02 });
      gsap.to(nav, { opacity: 0, duration: 0.2, delay: 0.24, onComplete: done });
    }
  };
  button.addEventListener('click', () => set(!open));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !open) return;
    set(false);
    button.focus();
  });
  wide.addEventListener('change', () => set(false));
}

// ---------- language ----------

function languages() {
  const buttons = $$('[data-lang]');
  const mark = () => buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === language())));
  mark();
  for (const b of buttons) {
    b.addEventListener('click', () => {
      if (b.dataset.lang === language()) return;
      const dir = Math.sign(LANGS.indexOf(b.dataset.lang) - LANGS.indexOf(language())) || 1;
      setLanguage(b.dataset.lang);
      field.gust(dir * 1.6);
      mark();
      if (!reduced.matches) {
        for (const rail of $$('.lang')) {
          rail.style.setProperty('--dir', dir);
          rail.classList.remove('streaking');
          void rail.offsetWidth;
          rail.classList.add('streaking');
          setTimeout(() => rail.classList.remove('streaking'), 600);
        }
      }
      const seen = $$('[data-t]').filter((n) => {
        const r = n.getBoundingClientRect();
        return r.width && r.bottom > 0 && r.top < innerHeight && !n.closest('.nav:not(.open)');
      });
      if (reduced.matches || !seen.length) {
        applyLanguage();
        return refresh();
      }
      // Only opacity and the trail move here, so scroll-driven transforms keep their place.
      seen.forEach((n) => n.classList.add('smear'));
      gsap.timeline({ onComplete: () => { gsap.set(seen, { clearProps: 'opacity,--s' }); refresh(); } })
        .to(seen, { opacity: 0, '--s': 1.8, duration: 0.2, ease: 'power2.in', stagger: { amount: 0.1 } })
        .add(applyLanguage)
        .fromTo(seen, { opacity: 0, '--s': 1.8 }, { opacity: 1, '--s': 0, duration: 0.5, ease: 'expo.out', stagger: { amount: 0.16 }, immediateRender: false });
    });
  }
}

// ---------- copy ----------

function copying() {
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-copy], [data-copy-link]');
    if (!b) return;
    const value = b.dataset.copy ?? new URL(b.dataset.copyLink, location.origin).href;
    try {
      await navigator.clipboard.writeText(value);
      b.textContent = t('copied', 'Copied');
    } catch {
      b.textContent = t('copy.fail', 'Select and copy by hand');
    }
    setTimeout(() => { b.textContent = b.dataset.t === 'misread.copy' ? t('misread.copy', 'Copy knock link') : t('copy', 'Copy'); }, 1800);
  });
}

// ---------- ask ----------

function ask() {
  const dialog = $('[data-ask-dialog]');
  const log = $('[data-ask-log]');
  const form = $('[data-ask-form]');
  const list = $('[data-ask-examples]');
  const input = form.elements.question;
  let loaded = false;

  async function put(question) {
    log.append(el('p', { class: 'q' }, question));
    const slot = el('p', { class: 'a' }, t('ask.wait', 'Looking that up…'));
    log.append(slot);
    slot.scrollIntoView({ block: 'nearest' });
    try {
      const r = await api('ask', { method: 'POST', body: { question, lang: language() } });
      slot.replaceChildren(r.answer, el('br'), el('a', { href: r.href, onclick: () => dialog.close() }, t('ask.more', 'See where this lives')));
    } catch (err) {
      slot.textContent = err.message;
      slot.classList.add('bad');
    }
    if (!reduced.matches) {
      slot.classList.add('smear');
      gsap.fromTo(slot, { opacity: 0, x: -30, '--s': 1.6 }, { opacity: 1, x: 0, '--s': 0, duration: 0.6, ease: 'expo.out' });
    }
    slot.scrollIntoView({ block: 'nearest' });
  }

  $('[data-ask]').addEventListener('click', async () => {
    dialog.showModal();
    input.focus();
    if (!reduced.matches) gsap.fromTo(dialog, { x: 120, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: 'expo.out', clearProps: 'transform,opacity' });
    if (loaded) return;
    loaded = true;
    const paintExamples = () => {
      const examples = [1, 2, 3, 4, 5, 6].map((i) => t(`ask.ex${i}`, ''));
      list.replaceChildren(...examples.map((q) => el('button', { type: 'button', onclick: (e) => { e.target.remove(); put(q); } }, q)));
      revealRows([...list.children]);
    };
    paintExamples();
    document.addEventListener('glancara:language', () => { if (dialog.open) paintExamples(); });
  });
  $('[data-ask-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    input.value = '';
    act($('button', form), null, () => put(q));
  });
}

// ---------- wallet ----------

function wallet() {
  const button = $('[data-wallet]');
  const dialog = $('[data-wallet-dialog]');
  const body = $('[data-wallet-body]');
  const found = new Map();
  let provider = null;
  let account = null;
  let chainId = null;
  let config = null;
  let linked = null;

  window.addEventListener('eip6963:announceProvider', (e) => found.set(e.detail.info.uuid, e.detail));
  window.dispatchEvent(new Event('eip6963:requestProvider'));
  const providers = () => (found.size ? [...found.values()].map((d) => ({ name: d.info.name, provider: d.provider })) : window.ethereum ? [{ name: t('wallet.browser', 'Browser wallet'), provider: window.ethereum }] : []);
  const chainKey = () => Object.keys(config?.chains ?? {}).find((k) => config.chains[k].id === chainId);

  function paint() {
    const key = chainKey();
    button.dataset.state = !account ? '' : key ? 'on' : 'wrong';
    if (account) {
      button.removeAttribute('data-t');
      button.textContent = key ? `${account.slice(0, 6)}…${account.slice(-4)}` : t('wallet.wrong', 'Wrong network');
    } else {
      relabel(button, 'wallet.connect', 'Connect wallet');
    }
    if (dialog.open) panel();
  }

  async function connect(choice, error) {
    provider = choice.provider;
    try {
      const accounts = await provider.request({ method: 'eth_requestAccounts' });
      account = accounts[0] ?? null;
      chainId = Number(await provider.request({ method: 'eth_chainId' }));
    } catch (err) {
      account = null;
      error.textContent = err?.code === 4001 ? t('wallet.declined', 'You declined in your wallet. Nothing was connected.') : t('wallet.failed', 'The wallet did not answer. Open it and try again.');
      return;
    }
    provider.on?.('accountsChanged', (a) => { account = a[0] ?? null; paint(); });
    provider.on?.('chainChanged', (id) => { chainId = Number(id); paint(); });
    paint();
  }

  async function switchTo(key, error) {
    const chain = config.chains[key];
    try {
      await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: chain.hex }] });
    } catch (err) {
      const unknown = err?.code === 4902 || err?.data?.originalError?.code === 4902;
      if (!unknown) {
        error.textContent = t('wallet.noswitch', 'The network was not changed.');
        return;
      }
      try {
        await provider.request({ method: 'wallet_addEthereumChain', params: [{ chainId: chain.hex, chainName: chain.name, rpcUrls: [chain.rpc], nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 } }] });
      } catch {
        error.textContent = t('wallet.noadd', 'The network was not added.');
        return;
      }
    }
    chainId = Number(await provider.request({ method: 'eth_chainId' }));
    paint();
  }

  async function link() {
    const { message } = await api('wallet/nonce', { method: 'POST' });
    const hex = `0x${[...new TextEncoder().encode(message)].map((b) => b.toString(16).padStart(2, '0')).join('')}`;
    let signature;
    try {
      signature = await provider.request({ method: 'personal_sign', params: [hex, account] });
    } catch {
      throw new Error(t('wallet.nosign', 'Nothing was signed, so nothing was linked.'));
    }
    linked = (await api('wallet/link', { method: 'POST', body: { address: account, signature } })).wallet;
    panel();
  }

  function panel() {
    const error = el('p', { class: 'note bad', role: 'alert' });
    if (!account) {
      const options = providers();
      if (!options.length) {
        body.replaceChildren(
          el('p', {}, t('wallet.none', 'No wallet was found in this browser.')),
          el('p', { class: 'note' }, t('wallet.none2', 'You don’t need one to try the demo, test a card or take a seat. A wallet only links your minutes to an address.')),
        );
        return;
      }
      body.replaceChildren(
        el('p', { class: 'note' }, t('wallet.why', 'Connecting shows us your address. It sends no transaction.')),
        ...options.map((o) => el('button', { type: 'button', class: 'go', onclick: (e) => act(e.target, error, () => connect(o, error)) }, o.name)),
        error,
      );
      return;
    }
    const key = chainKey();
    const state = key === 'mainnet' ? t('wallet.main', 'You are on mainnet 4663.')
      : key === 'testnet' ? t('wallet.test', 'You are on testnet 46630. This network is for rehearsal only.')
        : t('wallet.other', 'Your wallet is on another network. Switch to mainnet 4663 to continue.');
    const swap = (k, label, cls) => el('button', { type: 'button', class: cls, onclick: (e) => act(e.target, error, () => switchTo(k, error)) }, label);
    body.replaceChildren(...[
      el('p', { class: 'addr' }, el('code', {}, account)),
      el('p', { class: key ? '' : 'bad' }, state),
      key !== 'mainnet' ? swap('mainnet', t('wallet.tomain', 'Switch to mainnet 4663'), 'go') : null,
      key === 'mainnet' ? swap('testnet', t('wallet.totest', 'Use testnet 46630 (REHEARSAL-TESTNET)'), 'quiet') : null,
      linked === account.toLowerCase()
        ? el('p', {}, t('wallet.linked', 'This wallet is linked to your minutes.'))
        : el('button', { type: 'button', class: key === 'mainnet' ? 'go' : 'quiet', onclick: (e) => act(e.target, error, link) }, t('wallet.link', 'Link to my minutes')),
      el('p', { class: 'note' }, t('wallet.sig', 'Linking asks for a signature. It sends no transaction and grants no approval.')),
      error,
    ].filter(Boolean));
  }

  button.addEventListener('click', async () => {
    body.replaceChildren(el('p', { class: 'note' }, t('loading.short', 'One moment…')));
    dialog.showModal();
    if (!reduced.matches) gsap.fromTo(dialog, { x: -80, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: 'expo.out', clearProps: 'transform,opacity' });
    try {
      config ??= await api('config');
      linked ??= (await api('me')).wallet;
      panel();
    } catch (err) {
      body.replaceChildren(el('p', { class: 'bad' }, err.message));
    }
  });
  $('[data-wallet-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  document.addEventListener('glancara:language', paint);
}

document.addEventListener('glancara:room', (e) => {
  field.dim(e.detail);
  if (e.detail) field.gust(2.2);
});

applyLanguage();
figure();
menu();
languages();
copying();
ask();
wallet();
// Page scripts build their own triggers first so positions are measured on the final layout.
document.fonts.ready.then(() => {
  motion();
  refresh();
});
