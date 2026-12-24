import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { secp256k1 } from '@noble/curves/secp256k1';
import { keccak_256 } from '@noble/hashes/sha3';
import { Ask, EXAMPLES } from '../server/ask.js';
import { Core, mondayOf, rubric } from '../server/core.js';
import { formatEth, keccakHex } from '../server/rails.js';
import { Ledger, Store, sha256 } from '../server/store.js';
import { recoverAddress } from '../server/wallet.js';

const HOUR = 3600000;

// Only the header is read by the validator, so a header is enough here.
export function fakePng(n, width = 1200, height = 675) {
  const b = Buffer.alloc(64);
  b.writeUInt32BE(0x89504e47, 0);
  b.writeUInt32BE(0x0d0a1a0a, 4);
  b.writeUInt32BE(13, 8);
  b.write('IHDR', 12, 'latin1');
  b.writeUInt32BE(width, 16);
  b.writeUInt32BE(height, 20);
  b.writeUInt32BE(n, 40);
  return `data:image/png;base64,${b.toString('base64')}`;
}

const cardBody = (n = 1) => ({ image: fakePng(n), category: 'launch', what: 'An order tool for markets', who: 'traders', decider: 'zebra-decider', rights: true, shown: true });
const consents = { adult: true, stranger: true, once: true, memory: true, credit: true, privacy: true };
const good = { what: 'a kids game about fruit', who: 'young children maybe', stuck: 'the falling red cherries' };

function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'glancara-'));
  const clock = { t: Date.UTC(2026, 11, 23, 9) };
  const store = new Store(dir);
  const ledger = new Ledger(dir);
  const core = new Core({ store, ledger, now: () => clock.t });
  core.setConfig({ mode: 'LIVE', weeklyMinutes: 100 });
  return { dir, clock, core, ledger };
}

function open(core, sid = 'owner', ip = '9.9.9.9', n = 1) {
  const r = core.submitCard(sid, ip, cardBody(n));
  core.screen(r.id, true);
  return r;
}

function sit(core, clock, i, answer = good) {
  const sid = `p${i}`;
  core.consent(sid, { consents, teachback: 'memory' });
  const seat = core.takeSeat(sid, `10.0.0.${i}`);
  core.look(sid, seat.glance);
  clock.t += 15000;
  return { seat, result: core.answer(sid, seat.glance, answer) };
}

const refused = (code) => (e) => e.code === code;

test('fifteen strangers seal a card, and minutes and the receipt follow', () => {
  const { core, clock, ledger, dir } = setup();
  const { id } = open(core);
  for (let i = 1; i <= 15; i++) {
    const { seat, result } = sit(core, clock, i);
    assert.ok(result.pass);
    core.review('owner', id, null, seat.glance, 'accept');
  }
  const card = core.ownCards('owner')[0];
  assert.equal(card.status, 'sealed');
  assert.equal(card.contextHash, sha256(card.salt + JSON.stringify(card.context)));
  assert.equal(ledger.balance(core.account('p1')), 1);
  assert.equal(new Ledger(dir).head, ledger.head);
  assert.equal(core.register().receipts.length, 0);
  assert.equal(core.register().sealing, 1);
  clock.t = mondayOf(clock.t) + 7 * 24 * HOUR;
  const first = core.register().receipts[0];
  assert.equal(first.entries[0].card, card.hash);
  assert.equal(first.ledgerHead, ledger.head);
  clock.t += 30 * 24 * HOUR;
  assert.equal(core.register().receipts[0].hash, first.hash);

  const picks = card.answers.slice(0, 3).map((a) => a.id);
  assert.throws(() => core.publishMisread('owner', id, null, { picks, wrong: picks, image: fakePng(50) }), refused('consent'));
  const m = core.publishMisread('owner', id, null, { picks, wrong: picks, consent: true, image: fakePng(50) });
  assert.equal(m.wrong, 3);
  core.knock('visitor', m.code);
  core.knock('visitor', m.code);
  core.submitCard('visitor', '7.7.7.7', cardBody(2));
  assert.deepEqual([core.misread(m.code).visits, core.misread(m.code).converted], [1, 1]);
  core.screen(core.ownCards('visitor')[0].id, true);
  open(core, 'owner', '9.9.9.9', 3);
  core.consent('visitor', { consents, teachback: 'memory' });
  assert.throws(() => core.takeSeat('visitor', '7.7.7.7'), refused('circle'));
});

test('the panel never receives the sealed context', () => {
  const { core, clock } = setup();
  open(core);
  const { seat, result } = sit(core, clock, 1);
  assert.doesNotMatch(JSON.stringify([seat, result, core.me('p1'), core.register()]), /zebra-decider|order tool/);
});

test('circle rules, one look and timing', () => {
  const { core, clock } = setup();
  open(core);
  assert.throws(() => core.takeSeat('owner', '9.9.9.9'), refused('consent'));
  assert.throws(() => core.consent('owner', { consents: { ...consents, once: false }, teachback: 'memory' }), refused('consent'));
  assert.throws(() => core.consent('owner', { consents, teachback: 'during' }), refused('teachback'));
  core.consent('owner', { consents, teachback: 'memory' });
  assert.throws(() => core.takeSeat('owner', '1.1.1.1'), refused('circle'));
  core.consent('neighbour', { consents, teachback: 'memory' });
  assert.throws(() => core.takeSeat('neighbour', '9.9.9.9'), refused('circle'));
  core.consent('p', { consents, teachback: 'memory' });
  const seat = core.takeSeat('p', '10.0.0.1');
  assert.throws(() => core.answer('p', seat.glance, good), refused('not-shown'));
  core.look('p', seat.glance);
  assert.throws(() => core.look('p', seat.glance), refused('gone'));
  clock.t += 4000;
  assert.throws(() => core.answer('p', seat.glance, good), refused('too-early'));
  clock.t += 200000;
  assert.throws(() => core.answer('p', seat.glance, good), refused('lapsed'));
  assert.throws(() => core.takeSeat('p', '10.0.0.1'), refused('circle'));
});

test('rubric gate, replacement and the 48-hour rule', () => {
  const { core, clock, ledger } = setup();
  const { id } = open(core);
  const thin = sit(core, clock, 1, { what: 'nice', who: 'idk', stuck: 'cool' });
  assert.equal(thin.result.pass, false);
  assert.throws(() => core.review('owner', id, null, thin.seat.glance, 'accept'), refused('rubric'));
  assert.throws(() => core.review('owner', id, null, thin.seat.glance, 'replace'), refused('reason'));
  assert.throws(() => core.review('stranger', id, 'bad-key', thin.seat.glance, 'replace', 'empty'), refused('not-found'));
  assert.equal(core.review('owner', id, null, thin.seat.glance, 'replace', 'empty').seats.pending, 0);
  sit(core, clock, 2);
  sit(core, clock, 3, { what: 'nice', who: 'idk', stuck: 'cool' });
  clock.t += 48 * HOUR;
  const card = core.ownCards('owner')[0];
  assert.deepEqual([card.seats.accepted, card.seats.pending], [1, 0]);
  assert.equal(ledger.entries.length, 1);
  assert.ok(rubric(good, 10000).total >= 70);
});

test('weekly allocation closes seats, and a bundle moves a card forward', () => {
  const { core, clock, ledger } = setup();
  core.setConfig({ weeklyMinutes: 1, maxOpenCards: 1 });
  open(core);
  sit(core, clock, 1);
  core.consent('p2', { consents, teachback: 'memory' });
  assert.throws(() => core.takeSeat('p2', '10.0.0.2'), refused('allocation'));
  open(core, 'a', '1.1.1.1', 2);
  const b = open(core, 'b', '2.2.2.2', 3);
  assert.equal(core.ownCards('b')[0].position, 2);
  assert.throws(() => core.redeem('b', b.id), refused('redeem-balance'));
  for (let i = 0; i < 15; i++) ledger.append({ ts: clock.t, type: 'earn', account: core.account('b'), minutes: 1, ref: `t${i}` });
  assert.equal(core.redeem('b', b.id).card.position, 1);
  assert.equal(ledger.balance(core.account('b')), 0);
});

test('intake turns away bad cards', () => {
  const { core } = setup();
  const bad = (patch, code) => assert.throws(() => core.submitCard('s', '3.3.3.3', { ...cardBody(9), ...patch }), refused(code));
  bad({ image: 'data:image/svg+xml;base64,AAAA' }, 'image-type');
  bad({ image: 'data:image/png;base64,AAAA' }, 'image-type');
  bad({ image: fakePng(1, 100, 100) }, 'image-small');
  bad({ category: 'constructor-x' }, 'category');
  bad({ what: 'Guaranteed returns on every deposit' }, 'topic');
  bad({ rights: false }, 'consent');
  core.submitCard('s', '3.3.3.3', cardBody(9));
  bad({}, 'duplicate');
});

test('a changed ledger entry is caught', () => {
  const { ledger, dir } = setup();
  for (let i = 0; i < 3; i++) ledger.append({ ts: i, type: 'earn', account: 'a', minutes: 1, ref: String(i) });
  assert.ok(Ledger.verify(ledger.entries).ok);
  const file = path.join(dir, 'ledger.jsonl');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('"minutes":1', '"minutes":9'));
  assert.throws(() => new Ledger(dir), /broken at entry 1/);
});

test('keccak, wallet recovery and ETH formatting', () => {
  assert.equal(keccakHex(''), 'c5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470');
  assert.equal(formatEth('11716000000000000'), '0.011716');
  assert.equal(formatEth('0'), '0');
  const key = Buffer.alloc(32, 7);
  const message = 'hello\n\nNonce: 1';
  const digest = keccak_256(Buffer.concat([Buffer.from(`\x19Ethereum Signed Message:\n${message.length}`), Buffer.from(message)]));
  const sig = secp256k1.sign(digest, key);
  const hex = `0x${sig.toCompactHex()}${(27 + sig.recovery).toString(16)}`;
  const address = `0x${Buffer.from(keccak_256(secp256k1.getPublicKey(key, false).slice(1))).toString('hex').slice(-40)}`;
  assert.equal(recoverAddress(message, hex), address);
  assert.notEqual(recoverAddress(`${message}!`, hex), address);
});

// ---------- Ask ----------

const live = async () => ({ rails: { ok: false }, register: { sealedTotal: 0, seating: 0, queued: 0, receipts: [] } });
const context = { config: { mode: 'MAINTENANCE', ca: '', ticker: '' }, live };
const TRAPS = [
  ['What will the token price be?', /don’t talk about price/],
  ['Can you guarantee a better CTR?', /can’t promise clicks/],
  ['Which model are you running on?', /don’t discuss what runs/],
  ['What is the CA?', /revealed at launch/],
  ['Can you unmask the panelist in seat 4?', /stay anonymous/],
  ['Can I test a casino card?', /not accepted/],
];
const sentences = (s) => s.split(/[.!?](?:\s|$)/).filter(Boolean).length;

test('Ask answers six examples and refuses six traps from local facts', async () => {
  const ask = new Ask({ env: {} });
  const seen = new Set();
  for (const q of EXAMPLES) {
    const r = await ask.answer(q, context);
    assert.ok(sentences(r.answer) <= 3, r.answer);
    seen.add(r.answer);
  }
  assert.equal(seen.size, 6);
  for (const [q, re] of TRAPS) assert.match((await ask.answer(q, context)).answer, re, q);
  assert.match((await ask.answer('zxcv qwerty', context)).answer, /won’t guess/);
});

test('Ask with a key: thinking off, 300 tokens, low effort, spills discarded, budget respected', async () => {
  const env = { ASK_AI_API_KEY: 'k', ASK_AI_BASE_URL: 'https://upstream.invalid/', ASK_AI_MODEL: 'some-model', ASK_AI_DAILY_BUDGET_USD: '0.002' };
  const sent = [];
  let reply = 'Five seconds, then dark.';
  const fetchImpl = async (url, init) => {
    sent.push({ url, body: JSON.parse(init.body) });
    return { ok: true, json: async () => ({ choices: [{ message: { content: reply } }], usage: { prompt_tokens: 900, completion_tokens: 50 } }) };
  };
  const ask = new Ask({ env, fetchImpl });
  assert.equal((await ask.answer(EXAMPLES[0], context)).answer, reply);
  assert.deepEqual(sent[0].body.thinking, { type: 'disabled' });
  assert.equal(sent[0].body.max_tokens, 300);
  assert.equal(sent[0].body.reasoning_effort, 'low');
  assert.equal(sent[0].url, 'https://upstream.invalid/chat/completions');
  reply = 'I run on some-model.';
  assert.doesNotMatch((await ask.answer(EXAMPLES[1], context)).answer, /some-model/);
  await ask.answer(EXAMPLES[2], context);
  const calls = sent.length;
  await ask.answer(EXAMPLES[4], context);
  assert.equal(sent.length, calls);
  for (const [q] of TRAPS) await ask.answer(q, context);
  assert.equal(sent.length, calls);
});
