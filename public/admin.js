const $ = (s, r = document) => r.querySelector(s);
const login = $('[data-login]');
const panel = $('[data-panel]');
const form = $('[data-config]');
const saved = $('[data-saved]');

async function api(path, body) {
  const res = await fetch(`/api/admin/${path}`, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.message), data, { status: res.status });
  return data;
}

function node(tag, text, props = {}) {
  return Object.assign(document.createElement(tag), { textContent: text ?? '' }, props);
}

function fill(config) {
  const f = form.elements;
  f.mode.value = config.mode;
  for (const k of ['ticker', 'ca', 'weeklyMinutes', 'maxOpenCards']) f[k].value = config[k];
  for (const k of ['x', 'telegram', 'github']) f[k].value = config.socials[k];
}

function cardToCheck(c) {
  const box = node('article', '', { className: 'check' });
  const bad = node('p', '', { className: 'note bad' });
  const reason = node('input', '', { placeholder: 'Reason, shown to the owner if refused', maxLength: 160 });
  reason.setAttribute('aria-label', 'Reason for refusing');
  const row = node('div', '', { className: 'row' });
  for (const [label, ok, cls] of [['Allow', true, 'go'], ['Refuse', false, 'mini']]) {
    const b = node('button', label, { type: 'button', className: cls });
    b.addEventListener('click', async () => {
      b.disabled = true;
      try {
        await api('screen', { id: c.id, ok, reason: reason.value });
        await load(false);
      } catch (err) {
        bad.textContent = err.message;
        b.disabled = false;
      }
    });
    row.append(b);
  }
  box.append(node('img', '', { src: `/api/admin/image/${c.id}`, alt: 'Submitted card' }), node('p', `${c.category}: ${c.context.what} / ${c.context.who} / ${c.context.decider}`), reason, row, bad);
  return box;
}

async function load(withConfig = true) {
  const s = await api('state');
  if (withConfig) fill(s.config);
  $('[data-screening]').replaceChildren(...(s.screening.length ? s.screening.map(cardToCheck) : [node('p', 'Nothing is waiting.', { className: 'note' })]));
  $('[data-status]').replaceChildren(...Object.entries({
    'Ask answers from': s.status.ask === 'fallback' ? 'local facts (fallback)' : s.status.ask,
    'Ask spend today': `$${s.status.spentTodayUsd}`,
    'Minutes left this week': s.minutesLeft,
    Ledger: s.ledger.ok ? `${s.ledger.count} entries, chain intact` : `BROKEN at entry ${s.ledger.at}`,
    'Demo answers so far': s.demoAnswers,
  }).map(([k, v]) => {
    const row = node('div');
    row.append(node('dt', k), node('dd', String(v)));
    return row;
  }));
}

login.addEventListener('submit', async (e) => {
  e.preventDefault();
  const bad = $('[data-error]', login);
  bad.textContent = '';
  try {
    await api('login', { password: login.elements.password.value });
    login.reset();
    await load();
    login.hidden = true;
    panel.hidden = false;
  } catch (err) {
    bad.textContent = err.message;
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = form.elements;
  saved.classList.remove('bad');
  try {
    const { config } = await api('config', {
      mode: f.mode.value, ticker: f.ticker.value, ca: f.ca.value, weeklyMinutes: f.weeklyMinutes.value, maxOpenCards: f.maxOpenCards.value,
      socials: { x: f.x.value, telegram: f.telegram.value, github: f.github.value },
    });
    fill(config);
    saved.textContent = `Saved. The site is in ${config.mode} mode.`;
  } catch (err) {
    saved.classList.add('bad');
    saved.textContent = [err.message, ...Object.values(err.errors ?? {})].join(' ');
  }
});

$('[data-logout]').addEventListener('click', async () => {
  await api('logout', {}).catch(() => {});
  location.reload();
});

if (document.body.dataset.logged === 'true') load().catch(() => location.reload());
