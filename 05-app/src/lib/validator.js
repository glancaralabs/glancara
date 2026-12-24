import { words } from './rubric.js';

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
export const MIN_WIDTH = 300;
export const MIN_HEIGHT = 150;
export const MAX_DIMENSION = 6000;

export const CATEGORIES = ['launch', 'thumbnail', 'listing'];

const REFUSED_TOPICS = [
  { id: 'returns', re: /\b(guaranteed|risk[- ]?free)\s+(returns?|profits?|yield|income|gains?)\b|\b\d+x\s+guaranteed\b/i },
  { id: 'adult', re: /\b(porn|nsfw|escort|onlyfans|xxx)\b/i },
  { id: 'gambling', re: /\b(casino|sportsbook|betting site)\b/i },
  { id: 'phishing', re: /\b(seed phrase|private key)\b.*\b(enter|send|verify|submit)\b|\b(enter|send|verify|submit)\b.*\b(seed phrase|private key)\b/i },
  { id: 'weapons', re: /\b(firearms?|ammunition|weapons? for sale)\b/i },
  { id: 'medical', re: /\b(cures?|treats?)\s+(cancer|diabetes|covid|depression)\b/i },
];

const clean = (v, max) => String(v ?? '').normalize('NFKC').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

function readUint32BE(b, i) {
  return ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
}
function readUint16BE(b, i) {
  return (b[i] << 8) | b[i + 1];
}
function readUint16LE(b, i) {
  return b[i] | (b[i + 1] << 8);
}
function readUint24LE(b, i) {
  return b[i] | (b[i + 1] << 8) | (b[i + 2] << 16);
}
function readUint32LE(b, i) {
  return (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24)) >>> 0;
}
function ascii(b, start, end) {
  return String.fromCharCode(...b.slice(start, end));
}

// Exact port of 03-web/server/core.js magic-byte sniff(b)
export function sniffImageBytes(b) {
  if (!b || b.length <= 32) return null;

  // PNG IHDR
  if (readUint32BE(b, 0) === 0x89504e47 && ascii(b, 12, 16) === 'IHDR') {
    return { type: 'image/png', width: readUint32BE(b, 16), height: readUint32BE(b, 20) };
  }

  // WebP RIFF
  if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP') {
    const kind = ascii(b, 12, 16);
    if (kind === 'VP8X') return { type: 'image/webp', width: 1 + readUint24LE(b, 24), height: 1 + readUint24LE(b, 27) };
    if (kind === 'VP8 ') return { type: 'image/webp', width: readUint16LE(b, 26) & 0x3fff, height: readUint16LE(b, 28) & 0x3fff };
    if (kind === 'VP8L') {
      const n = readUint32LE(b, 21);
      return { type: 'image/webp', width: 1 + (n & 0x3fff), height: 1 + ((n >>> 14) & 0x3fff) };
    }
    return null;
  }

  // JPEG SOF marker scan
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return null;
      const marker = b[i + 1];
      if (marker === 0xff) { i += 1; continue; }
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { type: 'image/jpeg', height: readUint16BE(b, i + 5), width: readUint16BE(b, i + 7) };
      }
      if (i + 3 >= b.length) break;
      i += 2 + readUint16BE(b, i + 2);
    }
  }
  return null;
}

export async function sha256Hex(bytes) {
  const buf = bytes instanceof Uint8Array ? bytes : new TextEncoder().encode(String(bytes));
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return [...new Uint8Array(digest)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

export async function validateCardIntake(bytes, form = {}) {
  const sniff = sniffImageBytes(bytes);
  const byteSize = bytes ? bytes.length : 0;
  const hash = bytes && bytes.length ? await sha256Hex(bytes) : '';

  const context = {
    category: String(form.category ?? 'launch'),
    what: clean(form.what, 160),
    who: clean(form.who, 120),
    decider: clean(form.decider, 120),
    rights: Boolean(form.rights),
    shown: Boolean(form.shown),
  };

  const combinedText = `${context.what} ${context.who} ${context.decider}`;
  const topicHit = REFUSED_TOPICS.find((item) => item.re.test(combinedText)) ?? null;

  const checks = [
    {
      id: 'format',
      ok: Boolean(sniff),
      actual: sniff ? sniff.type : 'unreadable',
      rule: 'PNG, JPEG, or WebP magic header',
    },
    {
      id: 'size',
      ok: byteSize > 0 && byteSize <= MAX_IMAGE_BYTES,
      actual: byteSize,
      rule: `<= ${MAX_IMAGE_BYTES} bytes (3 MB)`,
    },
    {
      id: 'min_dim',
      ok: Boolean(sniff && sniff.width >= MIN_WIDTH && sniff.height >= MIN_HEIGHT),
      actual: sniff ? `${sniff.width}x${sniff.height}` : 'unknown',
      rule: `>= ${MIN_WIDTH}x${MIN_HEIGHT} px`,
    },
    {
      id: 'max_dim',
      ok: Boolean(sniff && sniff.width <= MAX_DIMENSION && sniff.height <= MAX_DIMENSION),
      actual: sniff ? `${sniff.width}x${sniff.height}` : 'unknown',
      rule: `<= ${MAX_DIMENSION}x${MAX_DIMENSION} px`,
    },
    {
      id: 'category',
      ok: CATEGORIES.includes(context.category),
      actual: context.category,
      rule: CATEGORIES.join(' / '),
    },
    {
      id: 'what',
      ok: words(context.what).length >= 3,
      actual: words(context.what).length,
      rule: '>= 3 words',
    },
    {
      id: 'who',
      ok: words(context.who).length >= 1,
      actual: words(context.who).length,
      rule: '>= 1 word',
    },
    {
      id: 'decider',
      ok: words(context.decider).length >= 1,
      actual: words(context.decider).length,
      rule: '>= 1 word',
    },
    {
      id: 'topic',
      ok: !topicHit,
      actual: topicHit ? topicHit.id : 'clean',
      rule: 'No refused topics (returns, adult, gambling, seed phrase, weapons, medical claims)',
    },
    {
      id: 'consent',
      ok: context.rights && context.shown,
      actual: `${context.rights}/${context.shown}`,
      rule: 'Rights + stranger viewing ticks confirmed',
    },
  ];

  const imagePassed = checks.slice(0, 4).every((c) => c.ok);
  const allPassed = checks.every((c) => c.ok);

  return {
    imagePassed,
    allPassed,
    sniff,
    byteSize,
    hash,
    checks,
    topicHit: topicHit?.id ?? null,
    context,
  };
}
