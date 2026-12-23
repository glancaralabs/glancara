import { $, $$, act, api, el, refresh, revealRows, smearIn } from './site.js';
import { lightSeats, look, reduced } from './stage.js';
import { Trip } from './trip.js';
import { drawCard } from './cards.js';
import { language, t } from './i18n.js';

const { gsap, ScrollTrigger } = window;

// ---------- playable demo ----------

const stage = $('[data-stage]');
const glanceState = { x: 0, s: 1, a: 1, n: 0 };
const linesState = { s: 0.6 };
const door = { s: 0.3 };
const wave = (time, speed, size) => (reduced.matches ? 0 : Math.sin(time * speed) * size);
const small = matchMedia('(max-width: 800px)');

// The one card that travels the whole page: stage, slow look, eroding memory, fifteen strips, your door.
const image = new Trip([
  { slot: $('[data-slot]', stage), section: stage, steady: true, state: () => image.state },
  { slot: $('[data-glance-slot]'), section: $('[data-glance]'), pinned: true, steady: true, state: (t) => ({ ...glanceState, x: glanceState.x + glanceState.s * wave(t, 2.1, 0.03) }) },
  { slot: $('[data-lines-slot]'), section: $('[data-lines-section]'), pinned: true, state: (t) => ({ a: small.matches ? 0.4 : 0.62, s: linesState.s + wave(t, 1.1, 0.08), x: wave(t, 0.7, 0.012) }) },
  { slot: $('[data-now-slot]'), section: $('[data-now]'), fill: true, pinned: true, steady: true, state: () => ({ q: 1, a: 0.92 }) },
  { slot: $('[data-door-slot]'), section: $('[data-doors]'), steady: true, state: (t) => ({ a: 1, s: door.s + door.s * wave(t, 1.2, 0.3) }) },
  // On phones the doors stack, so the card needs one more place to rest: its afterimage above the footer line.
  ...(small.matches ? [{ slot: $('[data-foot-slot]'), section: $('.foot'), steady: true, state: () => ({ a: 0, n: 0.4 }) }] : []),
]);
const timer = $('[data-timer]', stage);
const form = $('[data-recall]', stage);
const verdict = $('[data-verdict]', stage);
const play = $('[data-play]', stage);
const cards = ['pluck', 'harbor', 'nightdesk'];
let turn = 0;

async function load() {
  image.setCard(await drawCard(cards[turn]));
}

async function run() {
  window.scrollTo({ top: 0, behavior: 'instant' });
  form.hidden = true;
  verdict.hidden = true;
  stage.dataset.phase = 'look';
  await look(stage, image, timer);
  form.reset();
  $('[data-error]', form).textContent = '';
  form.hidden = false;
  if (!reduced.matches) gsap.fromTo([...form.children], { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.07, ease: 'power3.out' });
  form.elements.what.focus({ preventScroll: true });
  refresh();
}

let shown = null;
let shownAnswer = null;
function paintVerdict() {
  if (!shown) return;
  const { mine, result } = shown;
  const names = { what: t('read.what', 'what it was'), who: t('read.who', 'who it was for'), stuck: t('read.stuck', 'the element that decides it') };
  const list = new Intl.ListFormat(language() === 'zh' ? 'zh-CN' : language(), { type: 'conjunction' });
  const caught = Object.keys(names).filter((k) => result.read[k]).map((k) => names[k]);
  const missed = Object.keys(names).filter((k) => !result.read[k]).map((k) => names[k]);
  $('[data-you]').textContent = `“${mine}”`;
  $('[data-truth]').textContent = result.truth;
  $('[data-decider]').textContent = result.decider;
  $('[data-read]').textContent = [
    caught.length ? t('read.hit', 'You caught {list}.', { list: list.format(caught) }) : '',
    missed.length ? t('read.miss', 'Five seconds was not enough for {list}.', { list: list.format(missed) }) : '',
  ].filter(Boolean).join(' ');
}

play.addEventListener('click', () => act(play, null, run));
$('[data-again]', stage).addEventListener('click', (e) => act(e.currentTarget, null, async () => {
  turn = (turn + 1) % cards.length;
  await load();
  await run();
}));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  act($('button', form), $('[data-error]', form), async () => {
    const answer = Object.fromEntries(new FormData(form));
    const result = await api('demo', { method: 'POST', body: { card: cards[turn], lang: language(), ...answer } });
    shownAnswer = answer;
    shown = { mine: answer.what, result };
    paintVerdict();
    $('[data-examples]').replaceChildren(...result.examples.map((x) => el('li', {}, `“${x}”`)));
    form.hidden = true;
    verdict.hidden = false;
    stage.dataset.phase = 'done';
    lightSeats($('[data-seats]', stage), { you: 1 });
    const lines = $$('.big', verdict);
    lines.forEach((n) => n.classList.add('smear'));
    smearIn(lines);
    revealRows($$('[data-examples] li', verdict));
    verdict.focus({ preventScroll: true });
    refresh();
  });
});
document.addEventListener('glancara:language', async () => {
  if (shown && shownAnswer) {
    const result = await api('demo', { method: 'POST', body: { card: cards[turn], lang: language(), ...shownAnswer } }).catch(() => null);
    if (result) {
      shown.result = result;
      $('[data-examples]').replaceChildren(...result.examples.map((x) => el('li', {}, `“${x}”`)));
    }
  }
  paintVerdict();
});

// ---------- one glance, driven by scroll ----------

function glance() {
  const section = $('[data-glance]');
  if (reduced.matches) {
    Object.assign(glanceState, { s: 0 });
    linesState.s = 0.5;
    door.s = 0;
    return;
  }
  const beats = $$('.beats li', section);
  gsap.set(beats.slice(1), { opacity: 0, x: -60 });
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: true } })
    .to(beats[0], { opacity: 0, x: 70, duration: 0.6 }, 1.7)
    .to(glanceState, { s: 0, duration: 1, ease: 'power2.out' }, 1.8)
    .to(beats[1], { opacity: 1, x: 0, duration: 0.7 }, 2.2)
    .to(beats[1], { opacity: 0, x: 70, duration: 0.6 }, 4.9)
    .to(glanceState, { x: 0.3, s: 1, duration: 1, ease: 'power2.in' }, 5)
    .to(glanceState, { a: 0, duration: 0.5 }, 5.7)
    .to(glanceState, { n: 0.5, duration: 0.5 }, 5.6)
    .to(beats[2], { opacity: 1, x: 0, duration: 0.7 }, 5.7)
    .to(glanceState, { n: 0.4, duration: 1.4 }, 6.6);
  gsap.to('[data-cue]', { opacity: 0, x: 40, ease: 'none', scrollTrigger: { start: 0, end: () => innerHeight * 0.35, scrub: true } });
  // Every line that passes wears the memory down a little further.
  gsap.fromTo(linesState, { s: 0.35 }, { s: 0.95, ease: 'none', scrollTrigger: { trigger: '[data-lines]', start: 'top 70%', end: 'bottom 40%', scrub: true } });
  const link = $('[data-doors] a');
  const set = (s) => gsap.to(door, { s, duration: 0.45, ease: 'power3.out' });
  if (matchMedia('(hover: none)').matches) door.s = 0.12;
  else {
    link.addEventListener('pointerenter', () => set(0));
    link.addEventListener('pointerleave', () => set(0.3));
    link.addEventListener('focus', () => set(0));
    link.addEventListener('blur', () => set(0.3));
  }
}

// Each line is readable only while it crosses the middle of the screen.
function lines() {
  if (reduced.matches) return;
  for (const li of $$('[data-lines] li')) {
    li.classList.add('smear');
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: li, start: 'top 98%', end: 'bottom 8%', scrub: true } })
      .fromTo(li, { x: '-14vw', '--s': 2.2, opacity: 0.1 }, { x: 0, '--s': 0, opacity: 1, duration: 3, ease: 'power2.out' })
      .to(li, { duration: 3 })
      .to(li, { x: '9vw', '--s': 1.6, opacity: 0.12, duration: 2, ease: 'power2.in' });
  }
}

async function now() {
  const r = await api('register');
  const values = { seating: r.seating, queued: r.queued, sealedTotal: r.sealedTotal, receipts: r.receipts.length };
  for (const [k, v] of Object.entries(values)) $(`[data-n="${k}"]`).textContent = v;
}

await load();
image.idle();
glance();
lines();
now().catch(() => {});
document.fonts.ready.then(() => ScrollTrigger.sort() && refresh());
