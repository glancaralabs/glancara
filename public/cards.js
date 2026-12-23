// Three invented launch cards, drawn in code. Each one is designed to be misread:
// the picture says one thing and the small line says another.
const W = 1200;
const H = 675;
const face = (weight, size) => `${weight} ${size}px "Archivo Wide", Arial, sans-serif`;

function seeded(seed) {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

function words(c, name, line, color, x, y) {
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
    words(c, 'PLUCK', 'Wait for your price. Catch it.', '#ffe2d6', 62, 560);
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
    words(c, 'HARBOR', 'Your empty space, earning quietly.', '#fff6e6', 62, 180);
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
    words(c, 'nightdesk', 'Nothing moves while you sleep.', '#e6e8ff', 62, 555);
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
