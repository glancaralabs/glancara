import './styles.css';
import {
  appendSessionLog,
  clearSessionLog,
  loadSessionLog,
  pickLocalImage,
  pickLocalJson,
  saveExportJson,
  setWindowFullscreen,
} from './lib/bridge.js';
import { Afterimage, lightSeats, look } from './lib/afterimage.js';
import { applyLanguage, language, switchLanguage, t } from './lib/i18n.js';
import { DEMO_CARDS, drawCard, LOOK_MS, readDemo, rubric, RUBRIC_PASS, SEATS } from './lib/rubric.js';
import { sha256Hex, sniffImageBytes, validateCardIntake } from './lib/validator.js';
import { buildSampleRegister, verifyReceiptPayload } from './lib/verifier.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (k in node && k !== 'list') node[k] = v;
    else node.setAttribute(k, v);
  }
  node.append(...children.filter((c) => c !== null && c !== undefined));
  return node;
};

// ---------------- State ----------------
const state = {
  view: 'panel',
  seat: 1,
  cardId: 'pluck',
  cardLabel: 'PLUCK',
  cardSource: 'demo', // 'demo' | 'local'
  localBitmap: null,
  darkStartedAt: 0,
  lastVerdict: null,
  sessions: [],
  valBytes: null,
  valFileName: '',
  valBitmap: null,
  valLastReport: null,
  verifyLastResult: null,
  lastExportPath: '',
};

// ---------------- Navigation ----------------
function switchView(nextView) {
  state.view = nextView;
  $$('[data-view]').forEach((sec) => {
    sec.hidden = sec.dataset.view !== nextView;
  });
  $$('[data-view-btn]').forEach((btn) => {
    if (btn.dataset.viewBtn === nextView) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
  if (nextView === 'panel') stageImage.resize();
  if (nextView === 'validate') valPreview.resize();
}

$$('[data-view-btn]').forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.viewBtn));
});

// ---------------- Language Switcher ----------------
function syncLangButtons() {
  $$('[data-lang]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === language()));
  });
}

$$('[data-lang]').forEach((btn) => {
  btn.addEventListener('click', () => {
    switchLanguage(btn.dataset.lang, () => {
      syncLangButtons();
      renderPanelSeatLabel();
      renderVerdict();
      renderValidationChecks();
      renderVerifyResult();
      renderSessionLog();
    });
  });
});

// ---------------- View 1: 5.0s Panel Session ----------------
const stage = $('[data-stage]');
const stageImage = new Afterimage($('[data-stage-canvas]'), $('[data-stage-slot]'));
const timerEl = $('[data-timer]');
const readyBox = $('[data-ready]');
const recallForm = $('[data-recall]');
const verdictBox = $('[data-verdict]');
const seatsList = $('[data-seats]');
const fsToggle = $('[data-panel-fs]');
const exitFsBtn = $('[data-exit-fs]');
const panelError = $('[data-panel-error]');

function buildSeats() {
  seatsList.replaceChildren(
    ...Array.from({ length: SEATS }, (_, i) =>
      el('li', {
        title: `Seat ${i + 1}`,
        onclick: () => {
          if (stage.dataset.phase !== 'idle') return;
          state.seat = i + 1;
          renderPanelSeatLabel();
          lightSeats(seatsList, { accepted: state.seat - 1, you: 1 });
        },
      }),
    ),
  );
  lightSeats(seatsList, { accepted: state.seat - 1, you: 1 });
}

function renderPanelSeatLabel() {
  $('[data-seat-label]').textContent = t('panel.seatInfo', { n: state.seat });
}

async function loadStageCard() {
  if (state.cardSource === 'demo') {
    const canvas = await drawCard(state.cardId);
    stageImage.setCard(canvas);
    stageImage.idle();
  } else if (state.localBitmap) {
    stageImage.setCard(state.localBitmap);
    stageImage.idle();
  }
}

function setCardPickerPressed(activeKey) {
  $$('[data-card-pick]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.cardPick === activeKey));
  });
}

$$('[data-card-pick]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    panelError.textContent = '';
    state.cardSource = 'demo';
    state.cardId = btn.dataset.cardPick;
    state.cardLabel = DEMO_CARDS.find((c) => c.id === state.cardId)?.title ?? state.cardId;
    setCardPickerPressed(state.cardId);
    await loadStageCard();
  });
});

$('[data-panel-import]').addEventListener('click', async () => {
  panelError.textContent = '';
  const picked = await pickLocalImage();
  if (picked) {
    await applyLocalPanelBytes(picked.bytes, picked.name);
  } else {
    $('[data-panel-file]').click();
  }
});

$('[data-panel-file]').addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  const bytes = new Uint8Array(await f.arrayBuffer());
  await applyLocalPanelBytes(bytes, f.name);
});

async function applyLocalPanelBytes(bytes, name) {
  const sniff = sniffImageBytes(bytes);
  if (!sniff) {
    panelError.textContent = t('val.ruleFormat');
    return;
  }
  const blob = new Blob([bytes], { type: sniff.type });
  const bitmap = await createImageBitmap(blob);
  state.cardSource = 'local';
  state.cardId = `local:${await sha256Hex(bytes).then((h) => h.slice(0, 12))}`;
  state.cardLabel = name;
  state.localBitmap = bitmap;
  setCardPickerPressed('');
  await loadStageCard();
}

$('[data-start-session]').addEventListener('click', async () => {
  panelError.textContent = '';
  verdictBox.hidden = true;
  recallForm.hidden = true;
  readyBox.hidden = false;
  stage.dataset.phase = 'ready';
  if (fsToggle.checked) {
    const active = await setWindowFullscreen(true);
    exitFsBtn.hidden = !active;
  }
  $('[data-begin-look]').focus();
});

$('[data-cancel-look]').addEventListener('click', async () => {
  readyBox.hidden = true;
  stage.dataset.phase = 'idle';
  await setWindowFullscreen(false);
  exitFsBtn.hidden = true;
  await loadStageCard();
});

$('[data-begin-look]').addEventListener('click', async () => {
  readyBox.hidden = true;
  await loadStageCard();
  stage.dataset.phase = 'look';
  await look(stage, stageImage, timerEl, LOOK_MS);
  state.darkStartedAt = performance.now();
  recallForm.reset();
  $('[data-recall-error]').textContent = '';
  recallForm.hidden = false;
  recallForm.elements.what.focus({ preventScroll: true });
});

exitFsBtn.addEventListener('click', async () => {
  await setWindowFullscreen(false);
  exitFsBtn.hidden = true;
});

recallForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = recallForm.elements;
  const answers = {
    what: f.what.value.trim(),
    who: f.who.value.trim(),
    stuck: f.stuck.value.trim(),
  };
  const sinceDarkMs = Math.max(0, Math.round(performance.now() - state.darkStartedAt));
  const score = rubric(answers, sinceDarkMs);
  const pass = score.total >= RUBRIC_PASS;
  const fsActive = fsToggle.checked;

  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: Date.now(),
    cardId: state.cardId,
    cardLabel: state.cardLabel,
    source: state.cardSource,
    seat: state.seat,
    lookMs: LOOK_MS,
    sinceDarkMs,
    fullscreen: fsActive,
    rubric: score.total,
    pass,
    parts: score.parts,
    answers,
  };

  state.sessions = await appendSessionLog(entry);
  state.lastVerdict = { entry, demo: state.cardSource === 'demo' ? readDemo(state.cardId, answers, language()) : null };

  await setWindowFullscreen(false);
  exitFsBtn.hidden = true;
  recallForm.hidden = true;
  stage.dataset.phase = 'done';
  renderVerdict();
  renderSessionLog();
  verdictBox.hidden = false;
  verdictBox.focus({ preventScroll: true });

  // Advance seat for next look (1..15)
  state.seat = (state.seat % SEATS) + 1;
  renderPanelSeatLabel();
  lightSeats(seatsList, { accepted: state.seat - 1, you: 1 });
});

function renderVerdict() {
  if (!state.lastVerdict) return;
  const { entry } = state.lastVerdict;
  const demo = entry.source === 'demo' ? readDemo(entry.cardId, entry.answers, language()) : null;

  $('[data-verdict-headline]').textContent = entry.pass ? t('verdict.pass') : t('verdict.thin');
  $('[data-verdict-sub]').textContent = t('verdict.score', { total: entry.rubric, pass: RUBRIC_PASS });

  const partsList = $('[data-verdict-parts]');
  partsList.replaceChildren(
    el('div', {}, el('dt', {}, t('verdict.specific')), el('dd', {}, `${entry.parts.specific} / 60`)),
    el('div', {}, el('dt', {}, t('verdict.distinct')), el('dd', {}, `${entry.parts.distinct} / 15`)),
    el('div', {}, el('dt', {}, t('verdict.detail')), el('dd', {}, `${entry.parts.detail} / 15`)),
    el('div', {}, el('dt', {}, t('verdict.timing')), el('dd', {}, `${entry.parts.timing} / 10 (${(entry.sinceDarkMs / 1000).toFixed(1)}s)`)),
  );

  const demoWrap = $('[data-verdict-demo]');
  const exWrap = $('[data-verdict-examples-wrap]');
  if (demo) {
    demoWrap.hidden = false;
    exWrap.hidden = false;
    $('[data-demo-truth]').textContent = demo.truth;
    $('[data-demo-meta]').textContent = t('verdict.demoDecider', { decider: demo.decider, audience: demo.audience });
    $('[data-demo-examples]').replaceChildren(...demo.examples.map((ex) => el('li', {}, `“${ex}”`)));
  } else {
    demoWrap.hidden = true;
    exWrap.hidden = true;
  }
}

$('[data-run-another]').addEventListener('click', async () => {
  verdictBox.hidden = true;
  stage.dataset.phase = 'idle';
  await loadStageCard();
});

$('[data-open-log]').addEventListener('click', () => switchView('logs'));

// ---------------- View 2: Offline Card Intake Validator ----------------
const valDrop = $('[data-val-drop]');
const valCopy = $('[data-val-copy]');
const valFileInput = $('[data-val-file]');
const valForm = $('[data-val-form]');
const valPreview = new Afterimage($('[data-val-canvas]'), $('[data-val-slot]'));
const valSendBtn = $('[data-val-to-panel]');

$('[data-val-pick]').addEventListener('click', async () => {
  const picked = await pickLocalImage();
  if (picked) {
    await runValidationFromBytes(picked.bytes, picked.name);
  } else {
    valFileInput.click();
  }
});

valFileInput.addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  await runValidationFromBytes(new Uint8Array(await f.arrayBuffer()), f.name);
});

valDrop.addEventListener('dragover', (e) => { e.preventDefault(); valDrop.dataset.over = ''; });
valDrop.addEventListener('dragleave', () => delete valDrop.dataset.over);
valDrop.addEventListener('drop', async (e) => {
  e.preventDefault();
  delete valDrop.dataset.over;
  const f = [...e.dataTransfer.files].find((x) => x.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(x.name));
  if (f) await runValidationFromBytes(new Uint8Array(await f.arrayBuffer()), f.name);
});

document.addEventListener('paste', async (e) => {
  if (state.view !== 'validate') return;
  const item = [...e.clipboardData.items].find((x) => x.type.startsWith('image/'));
  if (!item) return;
  const f = item.getAsFile();
  if (f) await runValidationFromBytes(new Uint8Array(await f.arrayBuffer()), f.name || 'clipboard.png');
});

valForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (state.valBytes) await runValidationFromBytes(state.valBytes, state.valFileName);
});

async function runValidationFromBytes(bytes, name) {
  state.valBytes = bytes;
  state.valFileName = name;

  const f = valForm.elements;
  const report = await validateCardIntake(bytes, {
    category: f.category.value,
    what: f.what.value,
    who: f.who.value,
    decider: f.decider.value,
    rights: f.rights.checked,
    shown: f.shown.checked,
  });
  state.valLastReport = report;

  if (report.sniff) {
    try {
      const bmp = await createImageBitmap(new Blob([bytes], { type: report.sniff.type }));
      state.valBitmap = bmp;
      valCopy.hidden = true;
      valPreview.setCard(bmp);
      valPreview.arrive();
    } catch {
      state.valBitmap = null;
      valCopy.hidden = false;
      valPreview.clear();
    }
  } else {
    state.valBitmap = null;
    valCopy.hidden = false;
    valPreview.clear();
  }

  valSendBtn.hidden = !(report.imagePassed && state.valBitmap);
  renderValidationChecks();
}

const CHECK_LABEL_KEY = {
  format: 'val.ruleFormat',
  size: 'val.ruleSize',
  min_dim: 'val.ruleMinDim',
  max_dim: 'val.ruleMaxDim',
  category: 'val.ruleCategory',
  what: 'val.ruleWhat',
  who: 'val.ruleWho',
  decider: 'val.ruleDecider',
  topic: 'val.ruleTopic',
  consent: 'val.ruleConsent',
};

function renderValidationChecks() {
  const report = state.valLastReport;
  const badge = $('[data-val-badge]');
  const hashEl = $('[data-val-hash]');
  const list = $('[data-val-checks]');
  if (!report) {
    badge.textContent = t('val.readyStatus');
    delete badge.dataset.state;
    hashEl.textContent = '';
    list.replaceChildren();
    return;
  }

  badge.dataset.state = report.allPassed ? 'pass' : 'fail';
  badge.textContent = report.allPassed ? t('val.passBadge') : t('val.failBadge');
  hashEl.textContent = `${t('val.hashLabel')}: ${report.hash}`;

  list.replaceChildren(
    ...report.checks.map((c) =>
      el('div', {},
        el('dt', {}, t(CHECK_LABEL_KEY[c.id] ?? c.id)),
        el('dd', {}, String(c.actual)),
        el('dd', { class: c.ok ? 'badge-ok' : 'badge-bad' }, c.ok ? t('val.ok') : t('val.fail')),
      ),
    ),
  );
}

valSendBtn.addEventListener('click', async () => {
  if (!state.valBytes || !state.valBitmap) return;
  await applyLocalPanelBytes(state.valBytes, state.valFileName || 'validated-card');
  switchView('panel');
});

// ---------------- View 3: Offline Receipt & Ledger Verifier ----------------
const verInput = $('[data-ver-input]');
const verFileInput = $('[data-ver-file]');

$('[data-ver-import]').addEventListener('click', async () => {
  const picked = await pickLocalJson();
  if (picked) {
    verInput.value = picked.text;
    await runVerify();
  } else {
    verFileInput.click();
  }
});

verFileInput.addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  verInput.value = await f.text();
  await runVerify();
});

$('[data-ver-sample-ok]').addEventListener('click', async () => {
  verInput.value = await buildSampleRegister({ tampered: false });
  await runVerify();
});

$('[data-ver-sample-bad]').addEventListener('click', async () => {
  verInput.value = await buildSampleRegister({ tampered: true });
  await runVerify();
});

$('[data-ver-run]').addEventListener('click', runVerify);

async function runVerify() {
  try {
    state.verifyLastResult = await verifyReceiptPayload(verInput.value);
  } catch (err) {
    state.verifyLastResult = { error: err.message };
  }
  renderVerifyResult();
}

function renderVerifyResult() {
  const res = state.verifyLastResult;
  const statusEl = $('[data-ver-status]');
  const linksEl = $('[data-ver-links]');

  if (!res) {
    statusEl.textContent = t('ver.statusIdle');
    linksEl.replaceChildren();
    return;
  }
  if (res.error) {
    statusEl.textContent = t('ver.statusErr');
    linksEl.replaceChildren();
    return;
  }
  if (res.empty) {
    statusEl.textContent = t('ver.statusEmpty');
    linksEl.replaceChildren();
    return;
  }

  statusEl.textContent = res.ok
    ? t('ver.statusOk', { passed: res.passed, total: res.total, head: res.head.slice(0, 14) })
    : t('ver.statusFail', { n: res.firstBroken });

  linksEl.replaceChildren(
    ...res.links.map((l) =>
      el('article', { class: 'link-card', 'data-ok': String(l.ok) },
        el('div', { class: 'row space-between' },
          el('strong', {}, `${l.index}. ${l.label}`),
          el('span', { class: l.ok ? 'badge-ok' : 'badge-bad' }, l.ok ? t('ver.linkPass') : t('ver.linkFail')),
        ),
        el('p', { class: 'note' }, t('ver.entriesCount', { n: l.detailCount })),
        el('p', { class: 'mono-small' }, `prev: ${l.actualPrev}`),
        el('p', { class: 'mono-small' }, `hash: ${l.actualHash}`),
        l.ok ? null : el('p', { class: 'mono-small bad' }, `expected: ${l.expectedHash}`),
      ),
    ),
  );
}

// ---------------- View 4: Local Session Log & Export ----------------
const logFeedback = $('[data-log-feedback]');
const logClearBtn = $('[data-log-clear]');
const logConfirmBtn = $('[data-log-confirm]');
const logCancelBtn = $('[data-log-cancel]');

function renderSessionLog() {
  $('[data-log-count]').textContent = t('log.count', { n: state.sessions.length });
  logFeedback.textContent = state.lastExportPath ? t('log.exported', { path: state.lastExportPath }) : '';
  const listEl = $('[data-log-list]');

  if (!state.sessions.length) {
    listEl.replaceChildren(el('p', { class: 'note' }, t('log.empty')));
    return;
  }

  listEl.replaceChildren(
    ...state.sessions.map((s) =>
      el('article', { class: 'session-card' },
        el('div', { class: 'row space-between' },
          el('strong', {}, `${s.cardLabel} · ${t('log.seat', { n: s.seat })}`),
          el('span', { class: s.pass ? 'badge-ok' : 'badge-bad' }, `${t('log.score', { score: s.rubric })} · ${s.pass ? t('log.pass') : t('log.under')}`),
        ),
        el('p', { class: 'note' }, `${new Date(s.createdAt).toLocaleString()} · ${(s.sinceDarkMs / 1000).toFixed(1)}s`),
        el('p', {}, `“${s.answers.what}”`),
        el('p', { class: 'note' }, `${s.answers.who} · ${s.answers.stuck}`),
      ),
    ),
  );
}

$('[data-log-export]').addEventListener('click', async () => {
  const payload = JSON.stringify({ exportedAt: new Date().toISOString(), count: state.sessions.length, sessions: state.sessions }, null, 2);
  const outPath = await saveExportJson(`glancara-sessions-${new Date().toISOString().slice(0, 10)}.json`, payload);
  if (outPath) {
    state.lastExportPath = outPath;
    logFeedback.textContent = t('log.exported', { path: outPath });
  }
});

logClearBtn.addEventListener('click', () => {
  logClearBtn.hidden = true;
  logConfirmBtn.hidden = false;
  logCancelBtn.hidden = false;
});

logCancelBtn.addEventListener('click', () => {
  logClearBtn.hidden = false;
  logConfirmBtn.hidden = true;
  logCancelBtn.hidden = true;
});

logConfirmBtn.addEventListener('click', async () => {
  await clearSessionLog();
  state.sessions = [];
  state.lastExportPath = '';
  logClearBtn.hidden = false;
  logConfirmBtn.hidden = true;
  logCancelBtn.hidden = true;
  renderSessionLog();
});

// ---------------- Boot ----------------
async function boot() {
  buildSeats();
  syncLangButtons();
  applyLanguage();
  renderPanelSeatLabel();
  state.sessions = await loadSessionLog().catch(() => []);
  renderSessionLog();
  await loadStageCard();
}

boot();
