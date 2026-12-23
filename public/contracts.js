import { $, act, api, el, revealRows, smearIn } from './site.js';
import { t } from './i18n.js';

let rails = null;
let run = null;

function eth(wei) {
  const s = wei.padStart(19, '0');
  const text = `${s.slice(0, -18)}.${s.slice(-18, -12)}`.replace(/\.?0+$/, '');
  return `${text || '0'} ETH`;
}

function paint() {
  if (rails) {
    const m = rails.mainnet;
    const note = $('[data-rails-note]');
    if (!m.ok) {
      note.textContent = m.reason === 'wrong-chain' ? t('rails.wrong', 'The endpoint answered for a different chain, so its numbers were discarded.') : t('rails.fail', 'Chain 4663 can’t be read right now, so no numbers are shown.');
    } else {
      for (const c of m.contracts) {
        const box = $(`[data-contract="${c.address}"]`);
        $('[data-balance]', box).textContent = eth(c.balanceWei);
        $('[data-code]', box).textContent = t('bytes', '{n} bytes', { n: c.codeBytes.toLocaleString('en') });
      }
      if (m.minutesBacked !== undefined) $('[data-backed]').textContent = m.minutesBacked.toLocaleString('en');
      if (m.walletCap) $('[data-chain-cap]').textContent = m.walletCap;
      if (m.todayRoot) $('[data-root]').textContent = m.todayRoot === 'none' ? t('minutes.noroot', 'Not published') : `${m.todayRoot.slice(0, 10)}…`;
      note.textContent = [t('rails.ok', 'Read at block {b}.', { b: m.block.toLocaleString('en') }), m.backingPerMinuteWei ? '' : t('rails.nobacking', 'The backing per minute could not be read from the contract.')].filter(Boolean).join(' ');
    }
  }
  if (run) {
    $('[data-rehearsal-out]').replaceChildren(
      el('p', { class: 'big' }, run.pass ? t('reh.pass', 'This claim passes the rules.') : t('reh.fail', 'This claim would be refused.')),
      el('ul', { class: 'checks' }, ...run.checks.map((c) => el('li', {}, `${c.ok ? t('reh.yes', 'Pass') : t('reh.no', 'Fail')}: ${c.rule}`))),
      el('p', { class: 'note' }, `${run.label}. ${run.block ? t('reh.block', 'Testnet block {b}. No transaction was sent.', { b: run.block.toLocaleString('en') }) : t('reh.noblock', 'The testnet did not answer. No transaction was sent.')}`),
    );
  }
}

const form = $('[data-rehearsal]');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const out = $('[data-rehearsal-out]');
  act($('button', form), null, async () => {
    try {
      run = await api('rehearsal', { method: 'POST', body: { minutes: Number(form.elements.minutes.value) } });
      paint();
      $('.big', out).classList.add('smear');
      smearIn($('.big', out));
      revealRows([...out.querySelectorAll('li')]);
    } catch (err) {
      run = null;
      out.replaceChildren(el('p', { class: 'bad' }, err.message));
    }
  });
});

const load = async () => {
  rails = await api('rails');
  paint();
};
document.addEventListener('glancara:language', paint);
load().catch((err) => { $('[data-rails-note]').textContent = err.message; });
setInterval(() => { if (!document.hidden) load().catch(() => {}); }, 30000);
