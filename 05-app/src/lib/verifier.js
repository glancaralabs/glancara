import { sha256Hex } from './validator.js';

export const GENESIS = '0'.repeat(64);

function parseInput(rawText) {
  const trimmed = String(rawText ?? '').trim();
  if (!trimmed) throw new Error('EMPTY_INPUT');

  // Try whole JSON first
  try {
    return JSON.parse(trimmed);
  } catch {
    // Try JSONL ledger lines
    const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length > 0) {
      return lines.map((line) => JSON.parse(line));
    }
    throw new Error('INVALID_JSON');
  }
}

export async function verifyReceiptPayload(rawText) {
  const parsed = parseInput(rawText);

  // Case 1: Monday Receipt Register ({ genesis?, receipts: [...] })
  if (parsed && !Array.isArray(parsed) && Array.isArray(parsed.receipts)) {
    const genesis = parsed.genesis ?? GENESIS;
    const chronological = [...parsed.receipts].sort((a, b) => Number(a.opens) - Number(b.opens));
    let expectedPrev = genesis;
    const links = [];

    for (let i = 0; i < chronological.length; i++) {
      const r = chronological[i];
      const expectedHash = await sha256Hex(JSON.stringify([r.opens, expectedPrev, r.ledgerHead, r.entries ?? []]));
      const prevOk = r.prev === expectedPrev;
      const hashOk = r.hash === expectedHash;
      const ok = prevOk && hashOk;
      links.push({
        index: i + 1,
        label: new Date(Number(r.opens)).toISOString().slice(0, 10),
        prevOk,
        hashOk,
        ok,
        expectedPrev,
        actualPrev: String(r.prev ?? ''),
        expectedHash,
        actualHash: String(r.hash ?? ''),
        detailCount: Array.isArray(r.entries) ? r.entries.length : 0,
      });
      expectedPrev = String(r.hash ?? expectedHash);
    }

    const firstBroken = links.find((l) => !l.ok)?.index ?? null;
    return {
      kind: 'receipts',
      total: links.length,
      passed: links.filter((l) => l.ok).length,
      ok: links.length > 0 && firstBroken === null,
      empty: links.length === 0,
      firstBroken,
      head: links.at(-1)?.actualHash ?? genesis,
      links,
    };
  }

  // Case 2: Hash-chained Ledger (array or { entries: [...] })
  const entries = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.entries) ? parsed.entries : null);
  if (entries) {
    let expectedPrev = GENESIS;
    const links = [];

    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const expectedHash = await sha256Hex(JSON.stringify([e.n, e.ts, e.type, e.account, e.minutes, e.ref, expectedPrev]));
      const seqOk = e.n === i + 1;
      const prevOk = e.prev === expectedPrev;
      const hashOk = e.hash === expectedHash;
      const ok = seqOk && prevOk && hashOk;
      links.push({
        index: i + 1,
        label: `#${e.n ?? i + 1} · ${e.type ?? 'entry'} (${e.minutes ?? 0}m)`,
        seqOk,
        prevOk,
        hashOk,
        ok,
        expectedPrev,
        actualPrev: String(e.prev ?? ''),
        expectedHash,
        actualHash: String(e.hash ?? ''),
        detailCount: 1,
      });
      expectedPrev = String(e.hash ?? expectedHash);
    }

    const firstBroken = links.find((l) => !l.ok)?.index ?? null;
    return {
      kind: 'ledger',
      total: links.length,
      passed: links.filter((l) => l.ok).length,
      ok: links.length > 0 && firstBroken === null,
      empty: links.length === 0,
      firstBroken,
      head: links.at(-1)?.actualHash ?? GENESIS,
      links,
    };
  }

  throw new Error('UNSUPPORTED_FORMAT');
}

export async function buildSampleRegister({ tampered = false } = {}) {
  const weekMs = 7 * 86400000;
  const baseMonday = Date.UTC(2026, 11, 7, 0, 0, 0);
  const receipts = [];
  let prev = GENESIS;

  for (let w = 0; w < 3; w++) {
    const opens = baseMonday + w * weekMs;
    const cardHash = await sha256Hex(`glancara-demo-card-${w + 1}`);
    const contextHash = await sha256Hex(`glancara-demo-context-${w + 1}`);
    const answersHash = await sha256Hex(`glancara-demo-answers-${w + 1}`);
    const ledgerHead = await sha256Hex(`glancara-demo-ledger-${w + 1}`);
    const entries = [{ card: cardHash, context: contextHash, answers: answersHash, sealedAt: opens - 86400000 }];
    const hash = await sha256Hex(JSON.stringify([opens, prev, ledgerHead, entries]));
    receipts.push({ opens, prev, ledgerHead, hash, entries });
    prev = hash;
  }

  if (tampered) {
    // Mutate link 2's entry hash after sealing without recomputing link 2 or link 3
    receipts[1].entries[0].answers = await sha256Hex('tampered-answer-payload');
  }

  return JSON.stringify({
    genesis: GENESIS,
    receipts: [...receipts].reverse(),
  }, null, 2);
}
