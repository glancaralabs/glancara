import { createHmac, randomBytes, randomInt } from 'node:crypto';
import {
  ANSWER_WINDOW_MS, BUNDLE, CATEGORIES, DECISION_MS, DEFAULT_CONFIG, LOOK_MS,
  RUBRIC_PASS, SEATS, SEAT_TTL_MS, WALLET_CAP, validateConfig,
} from './config.js';
import { GENESIS, sha256 } from './store.js';

export class Refusal extends Error {
  constructor(status, code, message, extra) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

const DAY = 86400000;
const id = (bytes = 9) => randomBytes(bytes).toString('base64url');
const clean = (v, max) => String(v ?? '').normalize('NFKC').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const words = (v) => v.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [];

export function mondayOf(ts) {
  const d = new Date(ts);
  const midnight = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return midnight - ((d.getUTCDay() + 6) % 7) * DAY;
}

export function readImage(dataUrl, maxBytes = 3 * 1024 * 1024) {
  const text = String(dataUrl ?? '');
  const prefix = /^data:image\/(?:png|jpeg|webp);base64,/.exec(text.slice(0, 40));
  if (!prefix) throw new Refusal(422, 'image-type', 'Use a PNG, JPEG or WebP image.');
  const b = Buffer.from(text.slice(prefix[0].length), 'base64');
  if (b.length > maxBytes) throw new Refusal(422, 'image-size', 'The image is over 3 MB.');
  const size = sniff(b);
  if (!size) throw new Refusal(422, 'image-type', 'That file is not a readable PNG, JPEG or WebP image.');
  if (size.width < 300 || size.height < 150) throw new Refusal(422, 'image-small', 'The image must be at least 300 by 150 pixels.');
  if (size.width > 6000 || size.height > 6000) throw new Refusal(422, 'image-large', 'The image must be at most 6000 pixels on each side.');
  return { buffer: b, ...size };
}

function sniff(b) {
  if (b.length > 32 && b.readUInt32BE(0) === 0x89504e47 && b.toString('latin1', 12, 16) === 'IHDR') {
    return { type: 'image/png', width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  }
  if (b.length > 32 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
    const kind = b.toString('latin1', 12, 16);
    if (kind === 'VP8X') return { type: 'image/webp', width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    if (kind === 'VP8 ') return { type: 'image/webp', width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    if (kind === 'VP8L') {
      const n = b.readUInt32LE(21);
      return { type: 'image/webp', width: 1 + (n & 0x3fff), height: 1 + ((n >>> 14) & 0x3fff) };
    }
    return null;
  }
  if (b.length > 32 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return null;
      const marker = b[i + 1];
      if (marker === 0xff) { i += 1; continue; }
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { type: 'image/jpeg', height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
      }
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}

const REFUSED_TOPICS = [
  [/\b(guaranteed|risk[- ]?free)\s+(returns?|profits?|yield|income|gains?)\b|\b\d+x\s+guaranteed\b/i, 'Cards that promise returns are not accepted.'],
  [/\b(porn|nsfw|escort|onlyfans|xxx)\b/i, 'Adult content is not accepted.'],
  [/\b(casino|sportsbook|betting site)\b/i, 'Gambling promotions are not accepted.'],
  [/\b(seed phrase|private key)\b.*\b(enter|send|verify|submit)\b|\b(enter|send|verify|submit)\b.*\b(seed phrase|private key)\b/i, 'Cards that ask for keys or seed phrases are not accepted.'],
  [/\b(firearms?|ammunition|weapons? for sale)\b/i, 'Weapons sales are not accepted.'],
  [/\b(cures?|treats?)\s+(cancer|diabetes|covid|depression)\b/i, 'Medical claims are not accepted.'],
];

const EMPTY_WORDS = new Set(['good', 'nice', 'cool', 'ok', 'okay', 'idk', 'nothing', 'none', 'no', 'yes', 'na', 'n', 'a', 'dunno', 'great', 'bad', 'wow', 'asdf', 'test']);

// Rates how usable an answer is. It never rates the card.
export function rubric({ what, who, stuck }, sinceDarkMs) {
  const fields = [what, who, stuck].map((f) => words(f));
  const parts = {};
  parts.specific = fields.reduce((sum, w) => {
    if (!w.length || w.every((x) => EMPTY_WORDS.has(x))) return sum;
    return sum + (w.length >= 3 ? 20 : w.length === 2 ? 14 : 8);
  }, 0);
  const keys = fields.map((w) => w.join(' ')).filter(Boolean);
  parts.distinct = keys.length === 3 && new Set(keys).size === 3 ? 15 : 0;
  const unique = new Set(fields.flat().filter((w) => !EMPTY_WORDS.has(w))).size;
  parts.detail = unique >= 8 ? 15 : unique >= 5 ? 8 : 0;
  parts.timing = sinceDarkMs >= 3000 && sinceDarkMs <= 120000 ? 10 : 0;
  return { total: parts.specific + parts.distinct + parts.detail + parts.timing, parts };
}

export const CONSENTS = ['adult', 'stranger', 'once', 'memory', 'credit', 'privacy'];
export const TEACHBACK_ANSWER = 'memory';
export const REJECT_REASONS = { offcard: 'Not about this card', unsafe: 'Unsafe or personal', empty: 'Too thin to use' };

export class Core {
  constructor({ store, ledger, now = Date.now }) {
    Object.assign(this, { store, ledger, now });
    this.config = { ...structuredClone(DEFAULT_CONFIG), ...store.table('config', DEFAULT_CONFIG) };
    this.cards = store.table('cards');
    this.glances = store.table('glances');
    this.sessions = store.table('sessions');
    this.misreads = store.table('misreads');
    this.rehearsals = store.table('rehearsals', []);
    this.demo = store.table('demo', { answers: 0 });
  }

  setConfig(input) {
    const { next, errors } = validateConfig(input, this.config);
    if (Object.keys(errors).length) throw new Refusal(422, 'config', 'Some fields need fixing.', { errors });
    this.config = next;
    this.store.replace('config', next);
    this.promote();
    return next;
  }

  mask(value) {
    return createHmac('sha256', this.store.secret).update(value).digest('hex').slice(0, 24);
  }

  session(sid) {
    this.sessions[sid] ??= { createdAt: this.now() };
    return this.sessions[sid];
  }

  account(sid) {
    return this.mask(`account:${sid}`);
  }

  // ---------- requester ----------

  submitCard(sid, ip, body) {
    if (!Object.hasOwn(CATEGORIES, String(body.category))) throw new Refusal(422, 'category', 'Choose what kind of card this is.');
    const context = { what: clean(body.what, 160), who: clean(body.who, 120), decider: clean(body.decider, 120) };
    if (words(context.what).length < 3) throw new Refusal(422, 'what', 'Say what it really is in at least three words.');
    if (words(context.who).length < 1) throw new Refusal(422, 'who', 'Say who it is for.');
    if (words(context.decider).length < 1) throw new Refusal(422, 'decider', 'Name the element you think decides it.');
    for (const [re, message] of REFUSED_TOPICS) {
      if (re.test(`${context.what} ${context.who} ${context.decider}`)) throw new Refusal(422, 'topic', message);
    }
    if (body.rights !== true || body.shown !== true) throw new Refusal(422, 'consent', 'Tick both boxes so strangers can be shown this card.');
    const image = readImage(body.image);
    const hash = sha256(image.buffer);
    if (Object.values(this.cards).some((c) => c.hash === hash && c.status !== 'refused')) {
      throw new Refusal(409, 'duplicate', 'This exact image is already in the queue or register.');
    }
    const open = Object.values(this.cards).filter((c) => c.owner === sid && !['sealed', 'refused'].includes(c.status));
    if (open.length >= 3) throw new Refusal(429, 'too-many', 'You already have three cards in progress.');

    const cardId = id();
    const key = id(18);
    const salt = id(18);
    this.store.putImage(cardId, image.buffer);
    this.cards[cardId] = {
      id: cardId, owner: sid, ownerNet: this.mask(`ip:${ip}`), keyHash: sha256(key),
      category: body.category, hash, type: image.type, width: image.width, height: image.height,
      context, salt, contextHash: sha256(salt + JSON.stringify(context)),
      status: 'screening', priority: false, createdAt: this.now(),
    };
    this.session(sid);
    this.convertKnock(sid, 'card');
    this.saveAll('cards', 'sessions');
    return { id: cardId, key, card: this.ownerView(this.cards[cardId]) };
  }

  owned(sid, cardId, key) {
    const card = Object.hasOwn(this.cards, cardId) ? this.cards[cardId] : null;
    if (!card || (card.owner !== sid && !(key && sha256(String(key)) === card.keyHash))) {
      throw new Refusal(404, 'not-found', 'No card here for this browser. Use the private link you were given.');
    }
    return card;
  }

  ownCards(sid) {
    this.sweep();
    return Object.values(this.cards).filter((c) => c.owner === sid).sort((a, b) => b.createdAt - a.createdAt).map((c) => this.ownerView(c));
  }

  seatsOf(cardId) {
    const now = this.now();
    const list = Object.values(this.glances).filter((g) => g.card === cardId);
    return {
      list,
      accepted: list.filter((g) => g.status === 'accepted'),
      pending: list.filter((g) => g.status === 'submitted'),
      reserved: list.filter((g) => g.status === 'reserved' && g.expiresAt > now),
    };
  }

  queuePosition(card) {
    if (card.status !== 'queued') return null;
    return this.queue().findIndex((c) => c.id === card.id) + 1;
  }

  queue() {
    return Object.values(this.cards).filter((c) => c.status === 'queued')
      .sort((a, b) => Number(b.priority) - Number(a.priority) || a.createdAt - b.createdAt);
  }

  ownerView(card) {
    const s = this.seatsOf(card.id);
    const mr = Object.values(this.misreads).find((m) => m.card === card.id);
    return {
      id: card.id, category: card.category, status: card.status, reason: card.reason ?? null,
      hash: card.hash, contextHash: card.contextHash, priority: card.priority,
      createdAt: card.createdAt, sealedAt: card.sealedAt ?? null, position: this.queuePosition(card),
      context: card.context, salt: card.status === 'sealed' ? card.salt : null,
      seats: { total: SEATS, accepted: s.accepted.length, pending: s.pending.length, reserved: s.reserved.length },
      answers: [...s.accepted, ...s.pending].sort((a, b) => a.submittedAt - b.submittedAt).map((g) => ({
        id: g.id, status: g.status, what: g.answer.what, who: g.answer.who, stuck: g.answer.stuck,
        rubric: g.rubric.total, decideBy: g.submittedAt + DECISION_MS,
      })),
      misread: mr ? this.misreadView(mr) : null,
    };
  }

  redeem(sid, cardId) {
    const card = this.owned(sid, cardId);
    if (!['screening', 'queued'].includes(card.status) || card.priority) {
      throw new Refusal(409, 'redeem-state', 'This card is already past the queue.');
    }
    const account = this.account(sid);
    const balance = this.ledger.balance(account);
    if (balance < BUNDLE) throw new Refusal(409, 'redeem-balance', `A bundle is ${BUNDLE} minutes. You have ${balance}.`);
    const entry = this.ledger.append({ ts: this.now(), type: 'redeem', account, minutes: -BUNDLE, ref: sha256(cardId) });
    card.priority = true;
    this.saveAll('cards');
    this.promote();
    return { entry, card: this.ownerView(card) };
  }

  review(sid, cardId, key, glanceId, decision, reason) {
    const card = this.owned(sid, cardId, key);
    const g = Object.hasOwn(this.glances, glanceId) ? this.glances[glanceId] : null;
    if (!g || g.card !== card.id) throw new Refusal(404, 'not-found', 'That answer is not on this card.');
    if (g.status !== 'submitted') throw new Refusal(409, 'decided', 'This answer already has a decision.');
    if (decision === 'accept') {
      if (g.rubric.total < RUBRIC_PASS) throw new Refusal(409, 'rubric', `This answer is under ${RUBRIC_PASS} on the rubric. Replace it instead.`);
      this.accept(g);
    } else if (decision === 'replace') {
      if (!Object.hasOwn(REJECT_REASONS, String(reason))) throw new Refusal(422, 'reason', 'Pick a reason so the replacement is on the record.');
      g.status = 'rejected';
      g.reason = reason;
      g.decidedAt = this.now();
    } else {
      throw new Refusal(422, 'decision', 'Choose accept or replace.');
    }
    this.saveAll('glances', 'cards', 'sessions');
    return this.ownerView(card);
  }

  accept(g) {
    g.status = 'accepted';
    g.decidedAt = this.now();
    this.ledger.append({ ts: this.now(), type: 'earn', account: this.account(g.sid), minutes: 1, ref: sha256(g.id) });
    this.convertKnock(g.sid, 'glance');
    const card = this.cards[g.card];
    const accepted = this.seatsOf(card.id).accepted;
    if (accepted.length >= SEATS && card.status === 'seating') {
      card.status = 'sealed';
      card.sealedAt = this.now();
      card.answersHash = sha256(JSON.stringify(accepted.sort((a, b) => a.submittedAt - b.submittedAt).map((x) => x.answer)));
      this.promote();
    }
  }

  // Applies the 48-hour rule and closes lapsed seats.
  sweep() {
    const now = this.now();
    let changed = false;
    for (const g of Object.values(this.glances)) {
      if (g.status === 'reserved' && g.expiresAt <= now) {
        g.status = 'lapsed';
        changed = true;
      } else if (g.status === 'submitted' && g.submittedAt + DECISION_MS <= now) {
        if (g.rubric.total >= RUBRIC_PASS) this.accept(g);
        else Object.assign(g, { status: 'rejected', reason: 'empty', decidedAt: now });
        g.auto = true;
        changed = true;
      }
    }
    if (changed) this.saveAll('glances', 'cards', 'sessions');
  }

  // ---------- screening and queue ----------

  screen(cardId, ok, reason) {
    const card = Object.hasOwn(this.cards, cardId) ? this.cards[cardId] : null;
    if (!card || card.status !== 'screening') throw new Refusal(409, 'screen-state', 'This card is not waiting for screening.');
    if (ok) card.status = 'queued';
    else Object.assign(card, { status: 'refused', reason: clean(reason, 160) || 'Not suitable to show to strangers.' });
    this.saveAll('cards');
    this.promote();
    return card;
  }

  promote() {
    let open = Object.values(this.cards).filter((c) => c.status === 'seating').length;
    for (const card of this.queue()) {
      if (open >= this.config.maxOpenCards) break;
      card.status = 'seating';
      card.openedAt = this.now();
      open += 1;
    }
    this.saveAll('cards');
  }

  // ---------- panel ----------

  consent(sid, body) {
    const missing = CONSENTS.filter((c) => body.consents?.[c] !== true);
    if (missing.length) throw new Refusal(422, 'consent', 'All six boxes need a tick before you sit down.', { missing });
    if (body.teachback !== TEACHBACK_ANSWER) throw new Refusal(422, 'teachback', 'Not quite. Read box four again: the card is gone by the time you type.');
    this.session(sid).consentAt = this.now();
    this.saveAll('sessions');
    return { ok: true };
  }

  circleReason(sid, net, card) {
    if (card.owner === sid) return 'own-card';
    if (this.config.mode !== 'DEVELOPMENT' && card.ownerNet === net) return 'same-network';
    const knock = this.sessions[sid]?.knock;
    if (knock && this.misreads[knock] && this.cards[this.misreads[knock].card]?.owner === card.owner) return 'came-from-owner';
    for (const g of Object.values(this.glances)) {
      if (g.card !== card.id) continue;
      if (g.sid === sid) return 'already-sat';
      if (this.config.mode !== 'DEVELOPMENT' && g.net === net) return 'network-already-sat';
    }
    return null;
  }

  minutesLeft() {
    const week = mondayOf(this.now());
    const inFlight = Object.values(this.glances).filter((g) => g.status === 'submitted' || (g.status === 'reserved' && g.expiresAt > this.now())).length;
    return Math.max(0, this.config.weeklyMinutes - this.ledger.earnedSince(week) - inFlight);
  }

  takeSeat(sid, ip) {
    this.sweep();
    if (!this.sessions[sid]?.consentAt) throw new Refusal(403, 'consent', 'Tick the six boxes first.');
    if (this.ledger.balance(this.account(sid)) >= WALLET_CAP) throw new Refusal(409, 'cap', `You hold ${WALLET_CAP} minutes, the most one panelist can hold. Redeem a bundle first.`);
    const mine = Object.values(this.glances).find((g) => g.sid === sid && g.status === 'reserved' && g.expiresAt > this.now());
    if (mine) {
      if (!mine.shownAt) return this.seatView(mine);
      throw new Refusal(409, 'in-progress', 'You already looked at a card. Type what you remember before taking another seat.');
    }
    if (this.minutesLeft() < 1) throw new Refusal(409, 'allocation', 'Every minute for this week is taken. Seats reopen on Monday, 00:00 UTC.');
    const net = this.mask(`ip:${ip}`);
    const seating = Object.values(this.cards).filter((c) => c.status === 'seating').sort((a, b) => Number(b.priority) - Number(a.priority) || a.openedAt - b.openedAt);
    let blocked = 0;
    for (const card of seating) {
      const s = this.seatsOf(card.id);
      if (s.accepted.length + s.pending.length + s.reserved.length >= SEATS) continue;
      if (this.circleReason(sid, net, card)) { blocked += 1; continue; }
      const g = { id: id(12), card: card.id, sid, net, status: 'reserved', at: this.now(), expiresAt: this.now() + SEAT_TTL_MS };
      this.glances[g.id] = g;
      this.saveAll('glances');
      return this.seatView(g);
    }
    if (blocked) throw new Refusal(409, 'circle', 'The open cards are too close to you: your own, already seen, or from your network. A stranger has to take those seats.');
    throw new Refusal(409, 'no-cards', 'No card is waiting for a stranger right now.');
  }

  // Never include context, owner or category labels here: a panelist who reads them is no longer a stranger to the card.
  seatView(g) {
    const s = this.seatsOf(g.card);
    return { glance: g.id, seat: s.accepted.length + s.pending.length + 1, lookMs: LOOK_MS, expiresAt: g.expiresAt };
  }

  ownGlance(sid, glanceId) {
    const g = Object.hasOwn(this.glances, glanceId) ? this.glances[glanceId] : null;
    if (!g || g.sid !== sid) throw new Refusal(404, 'not-found', 'That seat is not yours.');
    return g;
  }

  look(sid, glanceId) {
    const g = this.ownGlance(sid, glanceId);
    if (g.shownAt) throw new Refusal(410, 'gone', 'You get one look.');
    if (g.status !== 'reserved' || g.expiresAt <= this.now()) throw new Refusal(410, 'lapsed', 'This seat has lapsed.');
    g.shownAt = this.now();
    this.saveAll('glances');
    const card = this.cards[g.card];
    return { type: card.type, buffer: this.store.getImage(card.id) };
  }

  answer(sid, glanceId, body) {
    const g = this.ownGlance(sid, glanceId);
    if (g.status !== 'reserved') throw new Refusal(409, 'decided', 'This seat already has an answer or has lapsed.');
    const now = this.now();
    if (!g.shownAt) throw new Refusal(409, 'not-shown', 'Look at the card first.');
    const sinceDark = now - g.shownAt - LOOK_MS;
    if (sinceDark < 0) throw new Refusal(409, 'too-early', 'The card is still up.');
    if (sinceDark > ANSWER_WINDOW_MS || g.expiresAt <= now) {
      g.status = 'lapsed';
      this.saveAll('glances');
      throw new Refusal(410, 'lapsed', 'Too much time passed, so the seat went back to the room.');
    }
    const answer = { what: clean(body.what, 160), who: clean(body.who, 120), stuck: clean(body.stuck, 120) };
    if (!answer.what || !answer.who || !answer.stuck) throw new Refusal(422, 'answer', 'Fill all three lines. "Not sure" plus a guess is fine.');
    if (/https?:\/\/|www\.|@\w{3,}|\b0x[0-9a-f]{40}\b/i.test(Object.values(answer).join(' '))) throw new Refusal(422, 'answer', 'Leave out links, handles and addresses.');
    Object.assign(g, { status: 'submitted', submittedAt: now, answer, rubric: { ...rubric(answer, sinceDark), lockedAt: now } });
    this.saveAll('glances');
    return { rubric: g.rubric.total, pass: g.rubric.total >= RUBRIC_PASS, threshold: RUBRIC_PASS, decideBy: now + DECISION_MS };
  }

  me(sid) {
    this.sweep();
    const s = this.sessions[sid];
    const account = this.account(sid);
    return {
      consented: Boolean(s?.consentAt), wallet: s?.wallet ?? null,
      minutes: this.ledger.balance(account), account,
      glances: Object.values(this.glances).filter((g) => g.sid === sid && g.status !== 'reserved')
        .sort((a, b) => b.at - a.at).slice(0, 20).map((g) => ({ at: g.at, status: g.status, rubric: g.rubric?.total ?? null })),
    };
  }

  // ---------- receipts, misread cards, knocks ----------

  weekEntry(card) {
    return { card: card.hash, context: card.contextHash, answers: card.answersHash, sealedAt: card.sealedAt };
  }

  register() {
    this.sweep();
    const thisMonday = mondayOf(this.now());
    const sealed = Object.values(this.cards).filter((c) => c.status === 'sealed').sort((a, b) => a.sealedAt - b.sealedAt || a.id.localeCompare(b.id));
    const weeks = new Map();
    for (const c of sealed) {
      const w = mondayOf(c.sealedAt);
      if (!weeks.has(w)) weeks.set(w, []);
      weeks.get(w).push(c);
    }
    let prev = GENESIS;
    const receipts = [];
    for (const [week, cards] of [...weeks].sort((a, b) => a[0] - b[0])) {
      if (week >= thisMonday) continue;
      const opens = week + 7 * DAY;
      const entries = cards.map((c) => this.weekEntry(c));
      const ledgerHead = this.ledger.headAt(opens);
      const hash = sha256(JSON.stringify([opens, prev, ledgerHead, entries]));
      receipts.push({
        opens, prev, ledgerHead, hash, entries,
        published: cards.map((c) => Object.values(this.misreads).find((m) => m.card === c.id)).filter(Boolean).map((m) => this.misreadView(m)),
      });
      prev = hash;
    }
    return {
      genesis: GENESIS, receipts: receipts.reverse(), nextOpens: thisMonday + 7 * DAY,
      sealing: weeks.get(thisMonday)?.length ?? 0, sealedTotal: sealed.length,
      seating: Object.values(this.cards).filter((c) => c.status === 'seating').length, queued: this.queue().length,
      ledger: { entries: this.ledger.entries.length, head: this.ledger.head },
    };
  }

  publishMisread(sid, cardId, key, body) {
    const card = this.owned(sid, cardId, key);
    if (card.status !== 'sealed') throw new Refusal(409, 'not-sealed', 'All fifteen seats must be accepted first.');
    if (body.consent !== true) throw new Refusal(422, 'consent', 'Publishing needs its own yes. Tick the box.');
    if (Object.values(this.misreads).some((m) => m.card === card.id)) throw new Refusal(409, 'published', 'This Misread Card is already published.');
    const accepted = new Map(this.seatsOf(card.id).accepted.map((g) => [g.id, g]));
    const picks = [...new Set(Array.isArray(body.picks) ? body.picks : [])];
    const wrong = [...new Set(Array.isArray(body.wrong) ? body.wrong : [])];
    if (picks.length !== 3 || !picks.every((p) => accepted.has(p))) throw new Refusal(422, 'picks', 'Pick exactly three answers to print.');
    if (!wrong.every((p) => accepted.has(p))) throw new Refusal(422, 'wrong', 'One of the marked answers is not on this card.');
    const image = readImage(body.image);
    const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    let code;
    do code = Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join(''); while (this.misreads[code]);
    this.store.putImage(`m-${code}`, image.buffer);
    this.misreads[code] = {
      code, card: card.id, type: image.type, createdAt: this.now(), wrong: wrong.length,
      lines: picks.map((p) => accepted.get(p).answer.what), visits: 0, converted: 0,
    };
    this.saveAll('misreads');
    return this.misreadView(this.misreads[code]);
  }

  misreadView(m) {
    return { code: m.code, lines: m.lines, wrong: m.wrong, seats: SEATS, visits: m.visits, converted: m.converted, createdAt: m.createdAt, cardHash: this.cards[m.card].hash };
  }

  misread(code) {
    const m = Object.hasOwn(this.misreads, code) ? this.misreads[code] : null;
    if (!m) throw new Refusal(404, 'not-found', 'No Misread Card with that code.');
    return m;
  }

  knock(sid, code) {
    const m = this.misread(code);
    const s = this.session(sid);
    if (!s.knock && this.cards[m.card].owner !== sid) {
      s.knock = code;
      m.visits += 1;
      this.saveAll('sessions', 'misreads');
    }
  }

  convertKnock(sid, by) {
    const s = this.sessions[sid];
    const m = s?.knock && this.misreads[s.knock];
    if (!m || s.knockConverted) return;
    s.knockConverted = by;
    m.converted += 1;
    this.saveAll('misreads', 'sessions');
  }

  // ---------- rehearsal ----------

  // Dry-runs the claim rules. No contract is called and no minutes move.
  rehearse(minutes, chain) {
    const n = Number(minutes);
    if (!Number.isInteger(n) || n < 1 || n > 1000) throw new Refusal(422, 'minutes', 'Use a whole number from 1 to 1000.');
    const checks = [
      { rule: `At least ${BUNDLE} minutes`, ok: n >= BUNDLE },
      { rule: `At most ${WALLET_CAP} minutes per wallet`, ok: n <= WALLET_CAP },
      { rule: 'Testnet 46630 answered with its own chain ID', ok: chain.ok },
    ];
    const run = { label: 'REHEARSAL-TESTNET', chainId: 46630, block: chain.block ?? null, minutes: n, checks, pass: checks.every((c) => c.ok), at: this.now(), transaction: null };
    this.rehearsals.push(run);
    if (this.rehearsals.length > 200) this.rehearsals.splice(0, this.rehearsals.length - 200);
    this.saveAll('rehearsals');
    return run;
  }

  saveAll(...names) {
    for (const n of names) this.store.save(n);
  }
}
