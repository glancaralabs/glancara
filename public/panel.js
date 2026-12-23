import { $, $$, act, api, el, refresh, smearIn } from './site.js';
import { Afterimage, lightSeats, look } from './stage.js';
import { t } from './i18n.js';

const stage = $('[data-stage]');
const head = $('.page-head');
const room = $('.room');
const consent = $('[data-consent]');
const call = $('[data-seat-call]');
const ready = $('[data-ready]');
const form = $('[data-recall]');
const outcome = $('[data-outcome]');
const timer = $('[data-timer]');
let image = null;
let seat = null;
let me = null;
let result = null;

const GLANCE = {
  submitted: () => t('gl.submitted', 'Waiting for the owner'),
  accepted: () => t('gl.accepted', 'Accepted, 1 minute'),
  rejected: () => t('gl.rejected', 'Replaced'),
  lapsed: () => t('gl.lapsed', 'Lapsed'),
};

function paint() {
  if (me) {
    consent.hidden = me.consented;
    call.hidden = !me.consented;
    $('[data-minutes]').textContent = me.minutes;
    $('[data-left]').textContent = t('purse.left', '{n} minutes left to earn this week.', { n: me.minutesLeft });
    $('[data-history]').replaceChildren(...me.glances.map((g) => el('li', {}, `${new Date(g.at).toLocaleDateString()} · ${GLANCE[g.status]()}`)));
  }
  if (result) {
    $('[data-outcome-text]').textContent = result.pass ? t('out.pass', 'Your answer is in.') : t('out.thin', 'Your answer is in, but it’s thin.');
    $('[data-outcome-note]').textContent = result.pass
      ? t('out.note', 'It rated {n} of 100 for usability. The owner has 48 hours to decide.', { n: result.rubric })
      : t('out.note2', 'It rated {n} of 100, under the 70 needed, so it will probably be replaced.', { n: result.rubric });
  }
}

async function loadMe() {
  me = await api('me');
  paint();
  refresh();
}

consent.addEventListener('submit', (e) => {
  e.preventDefault();
  act($('.go', consent), $('[data-error]', consent), async () => {
    const consents = Object.fromEntries($$('input[type=checkbox]', consent).map((i) => [i.name, i.checked]));
    await api('panel/consent', { method: 'POST', body: { consents, teachback: consent.elements.teachback.value } });
    await loadMe();
    const line = $('.big', call);
    line.classList.add('smear');
    smearIn(line);
    $('[data-seat]').focus();
  });
});

function show(open) {
  stage.hidden = !open;
  head.hidden = open;
  room.hidden = open;
  if (open) window.scrollTo({ top: 0, behavior: 'instant' });
  refresh();
}

const findSeat = (button, errorEl) => act(button, errorEl, async () => {
  seat = await api('panel/seat', { method: 'POST' });
  result = null;
  stage.dataset.phase = 'idle';
  form.hidden = true;
  outcome.hidden = true;
  ready.hidden = false;
  show(true);
  image ??= new Afterimage($('[data-canvas]'), $('[data-slot]'));
  lightSeats($('[data-seats]'), { accepted: seat.seat - 1, you: 1 });
  $('[data-look]').focus();
});

$('[data-seat]').addEventListener('click', (e) => findSeat(e.currentTarget, $('[data-seat-error]')));
$('[data-next]').addEventListener('click', async (e) => {
  // If there is no other card, go back to the room, where the reason is shown.
  const error = $('[data-seat-error]');
  await findSeat(e.currentTarget, error);
  if (error.textContent) show(false);
});

$('[data-look]').addEventListener('click', (e) => act(e.currentTarget, null, async () => {
  ready.hidden = true;
  try {
    const blob = await api(`panel/look/${seat.glance}`, { method: 'POST', blob: true });
    image.setCard(await createImageBitmap(blob));
    stage.dataset.phase = 'look';
    await look(stage, image, timer, seat.lookMs);
  } catch (err) {
    result = null;
    stage.dataset.phase = 'dark';
    outcome.hidden = false;
    $('[data-outcome-text]').textContent = err.message;
    $('[data-outcome-note]').textContent = '';
    return;
  }
  form.reset();
  $('[data-error]', form).textContent = '';
  form.hidden = false;
  form.elements.what.focus({ preventScroll: true });
}));

form.addEventListener('submit', (e) => {
  e.preventDefault();
  act($('button', form), $('[data-error]', form), async () => {
    result = await api('panel/answer', { method: 'POST', body: { glance: seat.glance, ...Object.fromEntries(new FormData(form)) } });
    form.hidden = true;
    outcome.hidden = false;
    stage.dataset.phase = 'done';
    await loadMe();
    const line = $('[data-outcome-text]');
    line.classList.add('smear');
    smearIn(line);
    outcome.focus({ preventScroll: true });
  });
});

document.addEventListener('glancara:language', paint);
loadMe().catch((err) => { $('[data-error]', consent).textContent = err.message; });
