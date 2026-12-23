// The dust in the projector beam: one fixed canvas behind every page.
// Each speck is a tiny exposure, so it draws as a streak whose length is its speed.
import { reduced } from './stage.js';

const { gsap } = window;
const TEXT = 'main :is(h1, h2, h3, p, li, dt, dd, label, legend, .timer, .count), .foot a';
const CELL = 26;
const LEVELS = [0.1, 0.18, 0.28, 0.44];

class Field {
  constructor() {
    this.canvas = Object.assign(document.createElement('canvas'), { className: 'field' });
    this.canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.pointer = { x: -999, y: -999, vx: 0, vy: 0, on: 0 };
    this.wind = 0;
    this.light = 1;
    this.scroll = scrollY;
    this.velocity = 0;
    this.share = 1;
    this.cost = 0;
    this.drawn = 0;
    this.frames = 0;
    this.resize();
    addEventListener('resize', () => this.resize());
    if (reduced.matches) {
      // A still composition. It is redrawn only when the scroll stops, so text stays clear.
      let wait;
      const still = () => { this.mask(); this.paint(); };
      document.fonts.ready.then(still);
      addEventListener('scroll', () => { clearTimeout(wait); wait = setTimeout(still, 120); }, { passive: true });
      addEventListener('resize', still);
      return;
    }
    addEventListener('pointermove', (e) => {
      const p = this.pointer;
      if (p.on) {
        p.vx += (e.clientX - p.x) * 0.35;
        p.vy += (e.clientY - p.y) * 0.35;
      }
      Object.assign(p, { x: e.clientX, y: e.clientY, on: 1 });
    }, { passive: true });
    document.addEventListener('pointerleave', () => { this.pointer.on = 0; });
    gsap.ticker.add((time, delta) => { if (!document.hidden) this.tick(time, Math.min(delta, 50) / 1000); });
  }

  resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = document.documentElement.clientWidth;
    const h = innerHeight;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.lineCap = 'round';
    // On phones the address bar changes the height often. Reseeding then would flicker.
    if (w !== this.w) {
      this.count = Math.min(2400, Math.round((w * h) / 640));
      this.p = Array.from({ length: this.count }, () => ({ x: Math.random() * w, y: Math.random() * h, z: Math.random() ** 1.6, ox: 0, oy: 0, r: Math.random() * 6.28, sx: 0, sy: 0 }));
    }
    this.w = w;
    this.h = h;
    this.cols = Math.ceil(w / CELL) + 1;
    this.rows = Math.ceil(h / CELL) + 1;
    this.grid = new Uint8Array(this.cols * this.rows);
  }

  // Marks the cells that sit behind text, where specks are drawn dimmer.
  mask() {
    this.grid.fill(0);
    for (const node of document.querySelectorAll(TEXT)) {
      const r = node.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > this.h) continue;
      const x1 = Math.min(this.cols - 1, Math.floor((r.right + 8) / CELL));
      const y1 = Math.min(this.rows - 1, Math.floor((r.bottom + 4) / CELL));
      for (let y = Math.max(0, Math.floor((r.top - 4) / CELL)); y <= y1; y++) {
        for (let x = Math.max(0, Math.floor((r.left - 8) / CELL)); x <= x1; x++) this.grid[y * this.cols + x] = 1;
      }
    }
  }

  gust(strength = 1) {
    if (!reduced.matches) this.wind += 900 * strength;
  }

  // The room goes dark while someone is looking at a card.
  dim(value) {
    gsap.to(this, { light: value, duration: reduced.matches ? 0 : 0.5, onUpdate: () => { if (reduced.matches) this.paint(); } });
  }

  tick(time, dt) {
    const start = performance.now();
    const moved = scrollY - this.scroll;
    this.scroll = scrollY;
    const jump = Math.abs(moved) > this.h * 1.5;
    this.velocity += ((jump ? 0 : moved) / Math.max(dt, 0.008) - this.velocity) * 0.16;
    this.wind *= Math.exp(-dt * 2.6);
    const p = this.pointer;
    p.vx *= Math.exp(-dt * 7);
    p.vy *= Math.exp(-dt * 7);
    const n = Math.floor(this.count * this.share);
    for (let i = 0; i < n; i++) {
      const d = this.p[i];
      const depth = 0.25 + d.z;
      // Two slow waves bend the drift, so no speck ever travels in a straight line alone.
      const flow = Math.sin(d.y * 0.006 + time * 0.23) + Math.cos((d.x + d.y) * 0.0034 - time * 0.17);
      let vx = (13 + flow * 11 + this.wind) * depth;
      let vy = (Math.sin(d.x * 0.0052 + time * 0.31 + d.r) * 9 - (jump ? 0 : this.velocity * 0.16)) * depth;
      if (p.on) {
        const dx = d.x + d.ox - p.x;
        const dy = d.y + d.oy - p.y;
        const q = dx * dx + dy * dy;
        if (q < 26000) {
          const force = 1 - Math.sqrt(q) / 161;
          const push = (force * force * 520) / (Math.sqrt(q) + 6);
          d.ox += (dx * push + p.vx * force * 9) * dt * depth;
          d.oy += (dy * push + p.vy * force * 9) * dt * depth;
          vx += p.vx * force * 14;
          vy += p.vy * force * 14;
        }
      }
      const back = Math.exp(-dt * 2.2);
      d.ox *= back;
      d.oy *= back;
      d.x += vx * dt;
      d.y += vy * dt;
      if (d.x > this.w + 20) d.x -= this.w + 40;
      else if (d.x < -20) d.x += this.w + 40;
      if (d.y > this.h + 20) d.y -= this.h + 40;
      else if (d.y < -20) d.y += this.h + 40;
      d.sx = vx;
      d.sy = vy;
    }
    this.frames += 1;
    if (this.frames % (Math.abs(this.velocity) > 20 ? 3 : 24) === 1) this.mask();
    this.paint();
    this.cost += (performance.now() - start - this.cost) * 0.05;
    if (this.frames > 90 && this.frames % 60 === 0 && this.cost > 4 && this.share > 0.4) this.share -= 0.15;
  }

  paint() {
    const c = this.ctx;
    c.clearRect(0, 0, this.w, this.h);
    this.drawn = 0;
    if (this.light < 0.01) return;
    c.strokeStyle = '#eef0f2';
    const n = Math.floor(this.count * this.share);
    for (let level = 0; level < 4; level++) {
      c.beginPath();
      for (let i = level; i < n; i += 4) {
        const d = this.p[i];
        const x = d.x + d.ox;
        const y = d.y + d.oy;
        const row = Math.floor(y / CELL) * this.cols;
        // Behind text only the faintest specks stay, so none reads as a line through a word.
        if (level > 0 && (this.grid[row + Math.floor(x / CELL)] || this.grid[row + Math.floor((x - 12) / CELL)])) continue;
        const speed = Math.hypot(d.sx, d.sy);
        const reach = Math.min(70, 0.6 + speed * 0.032) / (speed || 1);
        c.moveTo(x, y);
        c.lineTo(x - d.sx * reach - 1.5 - d.z * 11, y - d.sy * reach + 0.01);
        this.drawn += 1;
      }
      c.globalAlpha = LEVELS[level] * this.light;
      c.lineWidth = 0.9 + level * 0.32;
      c.stroke();
    }
    c.globalAlpha = 1;
  }
}

export const field = new Field();
