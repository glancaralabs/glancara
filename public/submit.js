import { $, act, api, el, refresh, revealRows, smearIn } from './site.js';
import { Afterimage } from './stage.js';
import { t } from './i18n.js';

const drop = $('[data-drop]');
const copy = $('[data-drop-copy]');
const form = $('[data-intake]');
const file = $('#card-file');
const error = $('[data-error]', form);
const list = $('[data-mine]');
const preview = new Afterimage($('[data-preview]'), $('[data-preview-slot]'));
let dataUrl = null;
let cards = [];
const makers = new Map();

// ---------- private link: /test#card=ID&key=KEY ----------

const keys = new Map();
const hash = new URLSearchParams(location.hash.slice(1));
if (hash.get('card') && hash.get('key')) keys.set(hash.get('card'), hash.get('key'));
const privateLink = (id, key) => `${location.origin}/test#card=${id}&key=${key}`;

// ---------- intake ----------

const encode = (canvas, max) => {
  for (const [type, q] of [['image/webp', 0.92], ['image/jpeg', 0.9], ['image/jpeg', 0.75]]) {
    const url = canvas.toDataURL(type, q);
    if (url.startsWith(`data:${type}`) && url.length * 0.75 < max) return url;
  }
  return null;
};

async function take(blob) {
  error.textContent = '';
  let bitmap;
  try {
    bitmap = await createImageBitmap(blob);
  } catch {
    error.textContent = t('test.unreadable', 'That image can’t be opened. Try a PNG, JPEG or WebP.');
    return;
  }
  // Redrawing also strips location and camera data from the file.
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  const canvas = el('canvas', { width: Math.round(bitmap.width * scale), height: Math.round(bitmap.height * scale) });
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  dataUrl = encode(canvas, 3 * 1024 * 1024);
  if (!dataUrl) {
    error.textContent = t('test.unreadable', 'That image can’t be opened. Try a PNG, JPEG or WebP.');
    return;
  }
  copy.hidden = true;
  preview.setCard(canvas);
  preview.arrive();
}

file.addEventListener('change', () => file.files[0] && take(file.files[0]));
drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.dataset.over = ''; });
drop.addEventListener('dragleave', () => delete drop.dataset.over);
drop.addEventListener('drop', (e) => {
  e.preventDefault();
  delete drop.dataset.over;
  const f = [...e.dataTransfer.files].find((x) => x.type.startsWith('image/'));
  if (f) take(f);
});
document.addEventListener('paste', (e) => {
  const item = [...e.clipboardData.items].find((x) => x.type.startsWith('image/'));
  if (item) take(item.getAsFile());
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  act($('button', form), error, async () => {
    if (!dataUrl) throw new Error(t('test.noimage', 'Add an image first.'));
    const f = form.elements;
    const r = await api('cards', { method: 'POST', body: { image: dataUrl, category: f.category.value, what: f.what.value, who: f.who.value, decider: f.decider.value, rights: f.rights.checked, shown: f.shown.checked } });
    keys.set(r.id, r.key);
    form.reset();
    dataUrl = null;
    preview.die().then(() => { preview.clear(); copy.hidden = false; });
    await loadCards(r.id);
    $('.mine').scrollIntoView({ block: 'start' });
  });
});

// ---------- your cards ----------

const STATUS = {
  screening: () => t('st.screening', 'Waiting for a person to check it'),
  queued: (c) => t('st.queued', 'Number {n} in the queue', { n: c.position }),
  seating: (c) => t('st.seating', '{n} of 15 seats accepted', { n: c.seats.accepted }),
  sealed: () => t('st.sealed', 'Sealed, all fifteen answers are in'),
  refused: (c) => t('st.refused', 'Not accepted: {reason}', { reason: c.reason }),
};
const images = new Map();

async function imageUrl(card) {
  if (!images.has(card.id)) images.set(card.id, URL.createObjectURL(await api(`cards/${card.id}/image`, { key: keys.get(card.id), blob: true })));
  return images.get(card.id);
}

function answerRow(card, a, bad) {
  const reasons = el('div', { class: 'row', hidden: true }, el('span', { class: 'note' }, t('ans.why', 'Why replace it?')));
  const decide = (button, decision, reason) => act(button, bad, async () => {
    update(await api(`cards/${card.id}/review`, { method: 'POST', key: keys.get(card.id), body: { answer: a.id, decision, reason } }));
  });
  for (const [k, label] of [['offcard', 'Not about this card'], ['unsafe', 'Unsafe or personal'], ['empty', 'Too thin']]) {
    reasons.append(el('button', { type: 'button', class: 'mini', onclick: (e) => decide(e.currentTarget, 'replace', k) }, t(`ans.${k}`, label)));
  }
  return el('li', {},
    el('blockquote', {}, `“${a.what}”`),
    el('p', { class: 'note' }, t('ans.for', 'For: {who}. What stuck: {stuck}.', a)),
    a.status === 'accepted'
      ? el('p', { class: 'note' }, t('ans.accepted', 'Accepted'))
      : el('div', { class: 'row' },
        el('span', { class: 'note' }, t('ans.rubric', 'Answer usability {n} of 100', { n: a.rubric })),
        el('button', { type: 'button', class: 'mini', disabled: a.rubric < 70, onclick: (e) => decide(e.currentTarget, 'accept') }, t('ans.accept', 'Accept')),
        el('button', { type: 'button', class: 'mini', onclick: () => { reasons.hidden = !reasons.hidden; } }, t('ans.replace', 'Replace'))),
    a.status === 'accepted' ? null : reasons);
}

function wrap(c, text, width, maxLines) {
  const out = [''];
  for (const word of text.split(' ')) {
    const next = out.at(-1) ? `${out.at(-1)} ${word}` : word;
    if (c.measureText(next).width <= width || !out.at(-1)) out[out.length - 1] = next;
    else if (out.length < maxLines) out.push(word);
    else { out[out.length - 1] += '…'; break; }
  }
  return out;
}

// Prints the blurred card with three answers over it. The original pixels never leave this function.
async function printMisread(canvas, card, picks, wrongCount) {
  const img = new Image();
  img.src = await imageUrl(card);
  await img.decode();
  const c = canvas.getContext('2d');
  c.fillStyle = '#07080a';
  c.fillRect(0, 0, 1600, 900);
  const tiny = el('canvas', { width: 26, height: Math.max(8, Math.round((26 * img.height) / img.width)) });
  tiny.getContext('2d').drawImage(img, 0, 0, tiny.width, tiny.height);
  const scale = Math.min(1180 / img.width, 700 / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  c.imageSmoothingQuality = 'high';
  for (let i = 14; i >= 0; i--) {
    c.globalAlpha = i ? 0.09 * (1 - i / 15) + 0.02 : 0.5;
    c.drawImage(tiny, 1600 - w - 60 - i * 34, (900 - h) / 2, w, h);
  }
  c.globalAlpha = 1;
  const shade = c.createLinearGradient(0, 0, 1600, 0);
  shade.addColorStop(0, 'rgba(7,8,10,.92)');
  shade.addColorStop(1, 'rgba(7,8,10,.42)');
  c.fillStyle = shade;
  c.fillRect(0, 0, 1600, 900);
  await document.fonts.load('800 60px "Archivo Wide"').catch(() => {});
  if ('fontStretch' in c) c.fontStretch = 'expanded';
  c.fillStyle = '#eef0f2';
  c.textBaseline = 'top';
  let y = 90;
  c.font = '750 66px "Archivo Wide", Arial, sans-serif';
  for (const a of picks) {
    for (const line of wrap(c, `“${a.what}”`, 1420, 2)) {
      c.fillText(line, 80, y);
      y += 72;
    }
    y += 34;
  }
  c.fillStyle = '#ffd24a';
  c.font = '650 38px "Archivo Wide", Arial, sans-serif';
  c.fillText(`${wrongCount} of 15 thought it was something else.`, 80, 776);
  c.fillStyle = '#a2a9b3';
  c.font = '500 26px "Archivo Wide", Arial, sans-serif';
  c.fillText('GLANCARA Misread Card', 80, 834);
}

function maker(card) {
  if (makers.has(card.id)) return makers.get(card.id);
  const canvas = el('canvas', { width: 1600, height: 900, hidden: true });
  const bad = el('p', { class: 'note bad', role: 'alert' });
  const consent = el('input', { type: 'checkbox' });
  const picks = new Set();
  const wrong = new Set();
  const go = el('button', { type: 'button', class: 'go', disabled: true }, t('mk.go', 'Publish Misread Card'));
  const redraw = async () => {
    go.disabled = !(picks.size === 3 && consent.checked);
    canvas.hidden = picks.size === 0;
    if (picks.size) await printMisread(canvas, card, card.answers.filter((a) => picks.has(a.id)), wrong.size);
  };
  const box = (set, a, label, max) => {
    const input = el('input', { type: 'checkbox', onchange: () => {
      if (input.checked && max && set.size >= max) input.checked = false;
      if (input.checked) set.add(a.id);
      else set.delete(a.id);
      redraw().catch((err) => { bad.textContent = err.message; });
    } });
    return el('label', { class: 'tick' }, input, el('span', {}, label));
  };
  consent.addEventListener('change', redraw);
  go.addEventListener('click', () => act(go, bad, async () => {
    await redraw();
    await api(`cards/${card.id}/misread`, { method: 'POST', key: keys.get(card.id), body: { picks: [...picks], wrong: [...wrong], consent: consent.checked, image: encode(canvas, 3 * 1024 * 1024) } });
    makers.delete(card.id);
    await loadCards();
  }));
  const node = el('div', { class: 'maker' },
    el('h3', { class: 'big' }, t('mk.h', 'Print a Misread Card')),
    el('p', { class: 'note' }, t('mk.p', 'Pick three answers to print. Mark every answer that took your card for something else.')),
    el('ul', { class: 'answers' }, ...card.answers.map((a) => el('li', {}, el('blockquote', {}, `“${a.what}”`), el('div', { class: 'row' }, box(picks, a, t('mk.pick', 'Print this'), 3), box(wrong, a, t('mk.wrong', 'Something else')))))),
    canvas,
    el('label', { class: 'tick' }, consent, el('span', {}, t('mk.consent', 'Publish this card, blurred, with these three answers.'))),
    go, bad);
  makers.set(card.id, node);
  return node;
}

function row(card) {
  const bad = el('p', { class: 'note bad', role: 'alert' });
  const pic = el('img', { alt: '', width: card.width ?? 16, height: card.height ?? 9 });
  imageUrl(card).then((u) => { pic.src = u; pic.onload = refresh; }, () => {});
  const key = keys.get(card.id);
  const pending = card.answers.filter((a) => a.status !== 'accepted');
  const accepted = card.answers.filter((a) => a.status === 'accepted');
  const sealed = card.status === 'sealed';
  return el('article', { class: 'my-card' }, pic, el('div', { class: 'body' },
    el('p', { class: 'big' }, STATUS[card.status](card)),
    key ? el('p', { class: 'note' }, t('mine.key', 'Keep this private link. It is the only way back to your card from another browser.'), ' ', el('button', { type: 'button', class: 'quiet', 'data-copy': privateLink(card.id, key) }, t('copy', 'Copy'))) : null,
    card.priority && !sealed ? el('p', { class: 'note' }, t('mine.front', 'At the front of the queue')) : null,
    ['screening', 'queued'].includes(card.status) && !card.priority
      ? el('button', { type: 'button', class: 'mini', style: 'justify-self:start', onclick: (e) => act(e.currentTarget, bad, async () => update((await api(`cards/${card.id}/redeem`, { method: 'POST' })).card)) }, t('mine.redeem', 'Spend 15 minutes to go first'))
      : null,
    bad,
    sealed ? el('dl', { class: 'facts' },
      el('div', {}, el('dt', {}, t('mine.sealed', 'Sealed context')), el('dd', {}, `${card.context.what} / ${card.context.who}`)),
      el('div', {}, el('dt', {}, t('mine.decider', 'Your guess at the deciding element')), el('dd', {}, card.context.decider)),
      el('div', {}, el('dt', {}, t('mine.salt', 'Salt')), el('dd', {}, card.salt)),
      el('div', {}, el('dt', {}, t('mine.hash', 'Card hash')), el('dd', {}, card.hash))) : null,
    card.misread ? el('div', { class: 'row' }, el('a', { class: 'go', href: `/m/${card.misread.code}` }, t('mk.open', 'Open Misread Card')), el('a', { class: 'quiet', href: `/api/misread/${card.misread.code}/image`, download: `misread-${card.misread.code}` }, t('mk.save', 'Download image')), el('span', { class: 'note' }, t('mk.knocks', '{a} of {b} who knocked took part', { a: card.misread.converted, b: card.misread.visits }))) : null,
    sealed && !card.misread ? maker(card) : el('ul', { class: 'answers' }, ...[...pending, ...accepted].map((a) => answerRow(card, a, bad)))));
}

function paint() {
  if (!cards.length) return;
  list.replaceChildren(...cards.map(row));
  refresh();
}

function update(card) {
  cards = cards.map((c) => (c.id === card.id ? card : c));
  paint();
}

async function loadCards(fresh) {
  const own = (await api('cards')).cards;
  for (const [id, key] of keys) {
    if (!own.some((c) => c.id === id)) {
      const c = await api(`cards/${id}`, { key }).catch(() => null);
      if (c) own.push(c);
    }
  }
  const changed = JSON.stringify(own) !== JSON.stringify(cards);
  cards = own;
  if (!changed) return;
  paint();
  if (fresh) {
    revealRows([...list.children]);
    const title = $('.my-card .big');
    title.classList.add('smear');
    smearIn(title);
  }
}

document.addEventListener('glancara:language', () => { makers.clear(); paint(); });
loadCards().catch((err) => list.replaceChildren(el('p', { class: 'bad' }, err.message)));
setInterval(() => { if (!document.hidden) loadCards().catch(() => {}); }, 15000);
