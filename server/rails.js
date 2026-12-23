// Read-only chain access. This file contains no signing or sending code.
import { keccak_256 } from '@noble/hashes/sha3';
import { CHAINS, CONTRACTS, rpcUrl } from './config.js';

const TTL = 20000;
const cache = new Map();

export const keccakHex = (text) => Buffer.from(keccak_256(new TextEncoder().encode(text))).toString('hex');
// Signatures from the deployed contract source.
const selector = (signature) => `0x${keccakHex(signature).slice(0, 8)}`;

async function rpc(url, method, params) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`rpc http ${res.status}`);
  const body = await res.json();
  if (body.error || typeof body.result !== 'string') throw new Error('rpc error');
  return body.result;
}

async function read(key) {
  const chain = CHAINS[key];
  const url = rpcUrl(key);
  const base = { label: chain.label, chainId: chain.id, readAt: Date.now() };
  try {
    const [chainId, block] = await Promise.all([rpc(url, 'eth_chainId', []), rpc(url, 'eth_blockNumber', [])]);
    if (Number(chainId) !== chain.id) return { ...base, ok: false, reason: 'wrong-chain' };
    const out = { ...base, ok: true, block: Number(block) };
    if (key !== 'mainnet') return out;
    out.contracts = await Promise.all(CONTRACTS.map(async (c) => {
      const [code, balance] = await Promise.all([
        rpc(url, 'eth_getCode', [c.address, 'latest']),
        rpc(url, 'eth_getBalance', [c.address, 'latest']),
      ]);
      return { name: c.name, address: c.address, codeBytes: (code.length - 2) / 2, balanceWei: BigInt(balance).toString() };
    }));
    const call = (data) => rpc(url, 'eth_call', [{ to: CONTRACTS[0].address, data }, 'latest']).then((r) => (/^0x([0-9a-f]{64})+$/i.test(r) ? r : null), () => null);
    const number = (r) => (r ? BigInt(r.slice(0, 66)) : null);
    const [backing, cap, day] = (await Promise.all(['backingWeiPerMinute()', 'maxSliceMinutesPerWallet()', 'currentUtcDay()'].map((f) => call(selector(f))))).map(number);
    out.backingPerMinuteWei = backing ? backing.toString() : null;
    if (backing) out.minutesBacked = Number(BigInt(out.contracts[0].balanceWei) / backing);
    out.walletCap = cap === null ? null : Number(cap);
    out.utcDay = day === null ? null : Number(day);
    const snapshot = day === null ? null : await call(selector('daySnapshots(uint256)') + day.toString(16).padStart(64, '0'));
    out.todayRoot = snapshot === null ? null : /^0x0{64}/.test(snapshot) ? 'none' : snapshot.slice(0, 66);
    return out;
  } catch {
    return { ...base, ok: false, reason: 'unreachable' };
  }
}

export function readChain(key) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.promise;
  const promise = read(key);
  cache.set(key, { at: Date.now(), promise });
  return promise;
}

export function formatEth(wei) {
  const s = BigInt(wei).toString().padStart(19, '0');
  return `${s.slice(0, -18)}.${s.slice(-18)}`.replace(/\.?0+$/, '') || '0';
}
