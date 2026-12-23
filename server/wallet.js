import { randomBytes } from 'node:crypto';
import { secp256k1 } from '@noble/curves/secp256k1';
import { keccak_256 } from '@noble/hashes/sha3';
import { Refusal } from './core.js';

export function recoverAddress(message, signature) {
  const m = /^0x([0-9a-f]{128})([0-9a-f]{2})$/i.exec(signature);
  if (!m) throw new Error('bad signature');
  const v = parseInt(m[2], 16);
  const recovery = v >= 27 ? v - 27 : v;
  const text = Buffer.from(message, 'utf8');
  const digest = keccak_256(Buffer.concat([Buffer.from(`\x19Ethereum Signed Message:\n${text.length}`), text]));
  const point = secp256k1.Signature.fromCompact(m[1]).addRecoveryBit(recovery).recoverPublicKey(digest);
  const raw = point.toRawBytes(false).slice(1);
  return `0x${Buffer.from(keccak_256(raw)).toString('hex').slice(-40)}`;
}

export function walletNonce(core, sid) {
  const s = core.session(sid);
  s.nonce = randomBytes(12).toString('hex');
  s.nonceAt = core.now();
  core.saveAll('sessions');
  return { message: linkMessage(s.nonce) };
}

const linkMessage = (nonce) => `GLANCARA\n\nLink this wallet to the minutes earned in this browser.\nThis is a signature only. It sends no transaction and grants no approval.\n\nNonce: ${nonce}`;

export function walletLink(core, sid, { address, signature }) {
  const s = core.sessions[sid];
  if (!s?.nonce || core.now() - s.nonceAt > 600000) throw new Refusal(409, 'nonce', 'That request expired. Try again.');
  if (!/^0x[0-9a-fA-F]{40}$/.test(String(address))) throw new Refusal(422, 'address', 'That is not a wallet address.');
  const message = linkMessage(s.nonce);
  delete s.nonce;
  let recovered = null;
  try {
    recovered = recoverAddress(message, String(signature));
  } catch {
    recovered = null;
  }
  if (recovered !== String(address).toLowerCase()) {
    core.saveAll('sessions');
    throw new Refusal(422, 'signature', 'The signature does not match this wallet.');
  }
  const taken = Object.entries(core.sessions).some(([other, o]) => other !== sid && o.wallet === recovered);
  if (taken) {
    core.saveAll('sessions');
    throw new Refusal(409, 'linked', 'This wallet is already linked to another browser.');
  }
  s.wallet = recovered;
  core.saveAll('sessions');
  return { wallet: recovered };
}
