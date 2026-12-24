export const SEATS = 15;
export const LOOK_MS = 5000;
export const RUBRIC_PASS = 70;

const EMPTY_WORDS = new Set([
  'good', 'nice', 'cool', 'ok', 'okay', 'idk', 'nothing', 'none', 'no', 'yes',
  'na', 'n', 'a', 'dunno', 'great', 'bad', 'wow', 'asdf', 'test',
]);

export const words = (v) => String(v ?? '').toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [];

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

export const DEMO_CARDS = [
  {
    id: 'pluck',
    title: 'PLUCK',
    truth: 'An order tool for thinly traded markets. It waits, then fills at your price.',
    audience: 'Active traders',
    decider: 'The falling cherries',
    whatKeys: ['order', 'orders', 'trade', 'trades', 'trading', 'trader', 'market', 'markets', 'exchange', 'limit', 'finance', 'price'],
    whoKeys: ['trader', 'traders', 'investor', 'investors', 'trading'],
    deciderKeys: ['cherry', 'cherries', 'fruit', 'fruits', 'berry', 'berries', 'falling', 'red'],
    examples: ['A fruit-catching game for kids', 'Some grocery delivery app', 'A cocktail bar opening', 'Farm-to-door cherries, maybe a subscription', 'A slot machine'],
  },
  {
    id: 'harbor',
    title: 'HARBOR',
    truth: 'A storage network that pays people for spare disk space.',
    audience: 'People who run servers',
    decider: 'The sun over the water',
    whatKeys: ['storage', 'disk', 'network', 'node', 'nodes', 'server', 'servers', 'cloud', 'hosting', 'data'],
    whoKeys: ['server', 'servers', 'node', 'nodes', 'operators', 'developers', 'engineers', 'sysadmins'],
    deciderKeys: ['sun', 'sunset', 'sunrise', 'water', 'sea', 'ocean', 'waves', 'wave', 'horizon'],
    examples: ['A cruise line sale', 'Beach house rentals', 'A meditation app with ocean sounds', 'Retirement savings, the calm kind', 'Sailing lessons'],
  },
  {
    id: 'nightdesk',
    title: 'nightdesk',
    truth: 'A second signature that blocks suspicious transfers while you are offline.',
    audience: 'Teams with a shared treasury',
    decider: 'The crescent moon',
    whatKeys: ['signature', 'multisig', 'security', 'treasury', 'transfer', 'transfers', 'wallet', 'guard', 'approval', 'keys'],
    whoKeys: ['team', 'teams', 'treasury', 'dao', 'company', 'companies', 'finance'],
    deciderKeys: ['moon', 'crescent', 'night', 'stars', 'star'],
    examples: ['A sleep tracker', 'White noise for babies', 'A hotel front desk app', 'Night-shift job listings', 'A smart lamp'],
  },
];

const LOCAL = {
  pluck: {
    zh: { truth: '给交易清淡的市场用的下单工具。它等待，然后按你的价格成交。', audience: '活跃交易者', decider: '下落的樱桃', examples: ['给孩子玩的接水果游戏', '某种买菜配送应用', '一家鸡尾酒吧开业', '农场直送樱桃，可能是订阅制', '一台老虎机'] },
    ko: { truth: '거래가 얇은 시장을 위한 주문 도구입니다. 기다렸다가 당신 가격에 체결합니다.', audience: '활발한 트레이더', decider: '떨어지는 체리', examples: ['아이들용 과일 받기 게임', '어떤 장보기 배달 앱', '칵테일 바 오픈', '농장에서 바로 오는 체리, 구독제인 듯', '슬롯머신'] },
    ja: { truth: '取引の薄い市場向けの注文ツールです。待って、あなたの価格で約定します。', audience: '活発なトレーダー', decider: '落ちるチェリー', examples: ['子供向けの果物キャッチゲーム', '何かの食料品配達アプリ', 'カクテルバーのオープン', '農場直送チェリー、たぶん定期便', 'スロットマシン'] },
  },
  harbor: {
    zh: { truth: '一个为闲置磁盘空间付费给人们的存储网络。', audience: '运行服务器的人', decider: '水面上的太阳', examples: ['邮轮促销', '海滨别墅出租', '带海浪声的冥想应用', '退休储蓄，安稳的那种', '帆船课程'] },
    ko: { truth: '남는 디스크 공간에 대가를 주는 스토리지 네트워크입니다.', audience: '서버를 운영하는 사람들', decider: '물 위의 태양', examples: ['크루즈 세일', '해변 집 임대', '바다 소리가 있는 명상 앱', '은퇴 저축, 차분한 종류', '요트 수업'] },
    ja: { truth: '余ったディスク容量に報酬を払うストレージネットワークです。', audience: 'サーバーを運用する人々', decider: '水面の太陽', examples: ['クルーズセール', 'ビーチハウスの賃貸', '海の音がする瞑想アプリ', '退職貯蓄、穏やかな種類', 'セーリングレッスン'] },
  },
  nightdesk: {
    zh: { truth: '第二把签名，在你离线时拦截可疑转账。', audience: '有共享金库的团队', decider: '弯月', examples: ['睡眠追踪器', '给婴儿的白噪音', '酒店前台应用', '夜班工作列表', '智能台灯'] },
    ko: { truth: '오프라인일 때 의심스러운 전송을 막는 두 번째 서명입니다.', audience: '공유 금고가 있는 팀', decider: '초승달', examples: ['수면 추적기', '아기를 위한 백색소음', '호텔 프런트 앱', '야간 근무 구인 목록', '스마트 램프'] },
    ja: { truth: 'オフラインの間に不審な送金を止める2つ目の署名です。', audience: '共有金庫を持つチーム', decider: '三日月', examples: ['睡眠トラッカー', '赤ちゃん向けホワイトノイズ', 'ホテルフロントアプリ', '夜勤の求人リスト', 'スマートランプ'] },
  },
};

const EXTRA_KEYS = {
  pluck: { what: ['下单', '交易', '市场', '价格', '주문', '거래', '시장', '가격', '注文', '取引', '市場', '価格'], who: ['交易者', '投资者', '트레이더', '투자자', 'トレーダー', '投資家'], decider: ['樱桃', '水果', '체리', '과일', 'チェリー', '果物'] },
  harbor: { what: ['存储', '磁盘', '网络', '服务器', '스토리지', '디스크', '네트워크', '서버', 'ストレージ', 'ディスク', 'ネットワーク', 'サーバー'], who: ['服务器', '节点', '开发者', '서버', '노드', '개발자', 'サーバー', 'ノード', '開発者'], decider: ['太阳', '水', '海', '태양', '물', '바다', '太陽', '水', '海'] },
  nightdesk: { what: ['签名', '金库', '转账', '钱包', '서명', '금고', '전송', '지갑', '署名', '金庫', '送金', 'ウォレット'], who: ['团队', '金库', '팀', '금고', 'チーム', '金庫'], decider: ['月亮', '弯月', '夜', '달', '초승달', '밤', '月', '三日月', '夜'] },
};

const tokens = (v) => String(v ?? '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const hits = (value, keys) => tokens(value).some((t) => keys.includes(t)) || keys.some((k) => /[^\x00-\x7f]/.test(k) && String(value ?? '').includes(k));

export function readDemo(cardId, answer, lang = 'en') {
  const card = DEMO_CARDS.find((c) => c.id === cardId);
  if (!card) return null;
  const local = LOCAL[card.id]?.[lang];
  const extra = EXTRA_KEYS[card.id] ?? { what: [], who: [], decider: [] };
  return {
    truth: local?.truth ?? card.truth,
    audience: local?.audience ?? card.audience,
    decider: local?.decider ?? card.decider,
    examples: local?.examples ?? card.examples,
    read: {
      what: hits(answer.what, [...card.whatKeys, ...extra.what]),
      who: hits(answer.who, [...card.whoKeys, ...extra.who]),
      stuck: hits(answer.stuck, [...card.deciderKeys, ...extra.decider]),
    },
  };
}

const W = 1200;
const H = 675;
const face = (weight, size) => `${weight} ${size}px "Archivo Variable", Arial, sans-serif`;

function seeded(seed) {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

function drawWords(c, name, line, color, x, y) {
  c.fillStyle = color;
  c.textAlign = 'left';
  c.font = face(800, 132);
  c.fillText(name, x, y);
  c.font = face(500, 34);
  c.fillText(line, x + 6, y + 56);
}

function cherry(c, x, y, r, tilt) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.strokeStyle = '#86b06a';
  c.lineWidth = r * 0.13;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-r * 0.9, -r * 0.4);
  c.quadraticCurveTo(-r * 0.6, -r * 2.2, r * 0.5, -r * 2.9);
  c.quadraticCurveTo(r * 0.9, -r * 1.6, r, -r * 0.1);
  c.stroke();
  c.fillStyle = '#9cc97c';
  c.beginPath();
  c.ellipse(r * 1.1, -r * 2.8, r * 0.75, r * 0.32, 0.3, 0, 7);
  c.fill();
  for (const [dx, dy] of [[-0.9, 0.4], [1, 0.7]]) {
    c.fillStyle = '#e8243f';
    c.beginPath();
    c.arc(dx * r, dy * r, r, 0, 7);
    c.fill();
    c.fillStyle = '#ff7d8c';
    c.beginPath();
    c.ellipse(dx * r - r * 0.35, dy * r - r * 0.4, r * 0.24, r * 0.15, -0.7, 0, 7);
    c.fill();
  }
  c.restore();
}

const PAINT = {
  pluck(c) {
    c.fillStyle = '#0d3b30';
    c.fillRect(0, 0, W, H);
    [[760, 210, 62, -0.2], [1010, 150, 44, 0.35], [925, 430, 82, 0.12], [610, 110, 34, 0.5], [1110, 380, 38, -0.4], [700, 480, 40, -0.1]].forEach((a) => cherry(c, ...a));
    drawWords(c, 'PLUCK', 'Wait for your price. Catch it.', '#ffe2d6', 62, 560);
  },
  harbor(c) {
    const sky = c.createLinearGradient(0, 0, 0, 430);
    sky.addColorStop(0, '#f7b267');
    sky.addColorStop(1, '#f25c54');
    c.fillStyle = sky;
    c.fillRect(0, 0, W, 430);
    c.fillStyle = '#fff1d0';
    c.beginPath();
    c.arc(830, 380, 190, 0, 7);
    c.fill();
    c.fillStyle = '#123c4f';
    c.fillRect(0, 420, W, 255);
    const rnd = seeded(11);
    for (let i = 0; i < 46; i++) {
      const y = 432 + i * 5.2;
      const w = 40 + rnd() * 210;
      c.fillStyle = `rgba(255,214,150,${0.75 - i * 0.014})`;
      c.fillRect(830 - w / 2 + (rnd() - 0.5) * 90, y, w, 2.6);
    }
    drawWords(c, 'HARBOR', 'Your empty space, earning quietly.', '#fff6e6', 62, 180);
  },
  nightdesk(c) {
    c.fillStyle = '#1b1d4a';
    c.fillRect(0, 0, W, H);
    const rnd = seeded(29);
    for (let i = 0; i < 70; i++) {
      c.fillStyle = `rgba(226,228,255,${0.2 + rnd() * 0.7})`;
      c.beginPath();
      c.arc(rnd() * W, rnd() * 460, 1 + rnd() * 2.6, 0, 7);
      c.fill();
    }
    c.fillStyle = '#f4ecc4';
    c.beginPath();
    c.arc(900, 250, 150, 0, 7);
    c.fill();
    c.fillStyle = '#1b1d4a';
    c.beginPath();
    c.arc(965, 212, 135, 0, 7);
    c.fill();
    drawWords(c, 'nightdesk', 'Nothing moves while you sleep.', '#e6e8ff', 62, 555);
  },
};

export async function drawCard(id) {
  await Promise.all([document.fonts.load(face(800, 100), 'PLUCK'), document.fonts.load(face(500, 34), 'Wait')]).catch(() => {});
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const c = canvas.getContext('2d');
  if ('fontStretch' in c) c.fontStretch = 'expanded';
  PAINT[id](c);
  return canvas;
}
