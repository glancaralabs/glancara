// Single source for chains, contract addresses and product limits.
// Pages, API, Ask and Docs all read from here or from the admin config below.

export const SEATS = 15;
export const LOOK_MS = 5000;
export const RUBRIC_PASS = 70;
export const BUNDLE = 15;
export const DECISION_MS = 48 * 3600 * 1000;
export const SEAT_TTL_MS = 4 * 60 * 1000;
export const ANSWER_WINDOW_MS = 150 * 1000;
export const WALLET_CAP = 60;

export const CHAINS = {
  mainnet: {
    id: 4663,
    hex: '0x1237',
    name: 'Robinhood Chain',
    label: 'MAINNET 4663',
    env: 'RPC_MAINNET',
    rpc: 'https://rpc.mainnet.chain.robinhood.com',
  },
  testnet: {
    id: 46630,
    hex: '0xb626',
    name: 'Robinhood Chain Testnet',
    label: 'REHEARSAL-TESTNET',
    env: 'RPC_TESTNET',
    rpc: 'https://rpc.testnet.chain.robinhood.com',
  },
};

export const CONTRACTS = [
  {
    name: 'SliceClaim',
    address: '0xbdfda35a9ad5d5187aa42ac162faa332f390fe39',
    role: 'Holds the ETH that backs minutes. Credits minutes by claim and redeem. There is no withdrawal function.',
  },
  {
    name: 'AnswerEscrow',
    address: '0xca2402fc4c50b1617d8d70c2cc495945ea5e2723',
    role: 'Forwards only to SliceClaim. It does not pay out or refund users.',
  },
];

export const CATEGORIES = {
  launch: 'Launch card or banner',
  thumbnail: 'Video thumbnail',
  listing: 'Product listing',
};

export const MODES = ['LIVE', 'MAINTENANCE', 'DEVELOPMENT'];

export const DEFAULT_CONFIG = {
  mode: 'MAINTENANCE',
  ticker: '',
  ca: '',
  socials: { x: '', telegram: '', github: '' },
  weeklyMinutes: 20,
  maxOpenCards: 3,
};

export function validateConfig(input, current) {
  const next = structuredClone(current);
  const errors = {};
  if (input.mode !== undefined) {
    if (MODES.includes(input.mode)) next.mode = input.mode;
    else errors.mode = 'Choose LIVE, MAINTENANCE or DEVELOPMENT.';
  }
  if (input.ticker !== undefined) {
    const t = String(input.ticker).trim().replace(/^\$/, '').toUpperCase();
    if (t === '' || /^[A-Z0-9]{2,12}$/.test(t)) next.ticker = t;
    else errors.ticker = 'Use 2 to 12 letters or digits, or leave it empty.';
  }
  if (input.ca !== undefined) {
    const ca = String(input.ca).trim();
    if (ca === '' || /^0x[0-9a-fA-F]{40}$/.test(ca)) next.ca = ca;
    else errors.ca = 'Use a 0x address with 40 hex characters, or leave it empty.';
  }
  if (input.socials !== undefined) {
    for (const key of Object.keys(DEFAULT_CONFIG.socials)) {
      const v = String(input.socials?.[key] ?? '').trim();
      if (v === '' || (/^https:\/\/[^\s"'<>]+$/.test(v) && v.length <= 200)) next.socials[key] = v;
      else errors[key] = 'Use a full https:// link, or leave it empty.';
    }
  }
  for (const [key, min, max] of [['weeklyMinutes', 0, 1000], ['maxOpenCards', 1, 50]]) {
    if (input[key] === undefined) continue;
    const n = Number(input[key]);
    if (Number.isInteger(n) && n >= min && n <= max) next[key] = n;
    else errors[key] = `Use a whole number from ${min} to ${max}.`;
  }
  return { next, errors };
}

export function rpcUrl(key) {
  return process.env[CHAINS[key].env] || CHAINS[key].rpc;
}
