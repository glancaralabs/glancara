import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomBytes } from 'node:crypto';

export const sha256 = (v) => createHash('sha256').update(v).digest('hex');
export const GENESIS = '0'.repeat(64);

export class Store {
  constructor(dir) {
    this.dir = dir;
    this.images = path.join(dir, 'images');
    fs.mkdirSync(this.images, { recursive: true });
    this.tables = {};
    const secretFile = path.join(dir, 'secret');
    if (!fs.existsSync(secretFile)) fs.writeFileSync(secretFile, randomBytes(32).toString('hex'), { mode: 0o600 });
    this.secret = fs.readFileSync(secretFile, 'utf8').trim();
  }

  table(name, fallback = {}) {
    if (!this.tables[name]) {
      const file = path.join(this.dir, `${name}.json`);
      // A corrupt file must stop the server, not silently reset the data.
      this.tables[name] = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : structuredClone(fallback);
    }
    return this.tables[name];
  }

  save(name) {
    const file = path.join(this.dir, `${name}.json`);
    fs.writeFileSync(`${file}.tmp`, JSON.stringify(this.tables[name]));
    fs.renameSync(`${file}.tmp`, file);
  }

  replace(name, value) {
    this.tables[name] = value;
    this.save(name);
  }

  putImage(name, buffer) {
    fs.writeFileSync(path.join(this.images, name), buffer);
  }

  getImage(name) {
    return fs.readFileSync(path.join(this.images, name));
  }
}

export class Ledger {
  constructor(dir) {
    this.file = path.join(dir, 'ledger.jsonl');
    this.entries = fs.existsSync(this.file)
      ? fs.readFileSync(this.file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
      : [];
    const check = Ledger.verify(this.entries);
    if (!check.ok) throw new Error(`Ledger chain is broken at entry ${check.at}`);
  }

  static hash(e) {
    return sha256(JSON.stringify([e.n, e.ts, e.type, e.account, e.minutes, e.ref, e.prev]));
  }

  static verify(entries) {
    let prev = GENESIS;
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      if (e.n !== i + 1 || e.prev !== prev || e.hash !== Ledger.hash(e)) return { ok: false, at: i + 1 };
      prev = e.hash;
    }
    return { ok: true, count: entries.length, head: prev };
  }

  get head() {
    return this.entries.at(-1)?.hash ?? GENESIS;
  }

  headAt(ts) {
    return this.entries.findLast((e) => e.ts < ts)?.hash ?? GENESIS;
  }

  append({ ts, type, account, minutes, ref }) {
    const e = { n: this.entries.length + 1, ts, type, account, minutes, ref, prev: this.head };
    e.hash = Ledger.hash(e);
    fs.appendFileSync(this.file, `${JSON.stringify(e)}\n`);
    this.entries.push(e);
    return e;
  }

  balance(account) {
    return this.entries.reduce((sum, e) => (e.account === account ? sum + e.minutes : sum), 0);
  }

  earnedSince(ts) {
    return this.entries.reduce((sum, e) => (e.type === 'earn' && e.ts >= ts ? sum + e.minutes : sum), 0);
  }
}
