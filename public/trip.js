// One figure travels the whole page. Where it is depends only on the scroll
// position, so scrolling back plays the same path in reverse.
import { Afterimage, reduced } from './stage.js';
import { field } from './field.js';

const MARGIN = 180;
const START = 0.65; // the next section has to fill 35% of the screen before the figure leaves
const LENGTH = 0.55;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);

export class Trip extends Afterimage {
  // stops: [{ slot, section, state(time, progress) -> {x, s, a, n, q}, fill }]
  constructor(stops) {
    const layer = Object.assign(document.createElement('div'), { className: 'figure-layer' });
    const canvas = document.createElement('canvas');
    layer.setAttribute('aria-hidden', 'true');
    layer.append(canvas);
    document.body.prepend(layer);
    canvas.style.height = `calc(100vh + ${MARGIN * 2}px)`;
    super(canvas, stops[0].slot);
    this.stops = stops;
    this.now = { leg: 0, t: 0 };
    this.lastScroll = -1;
    Trip.current = this;
  }

  // While a slot scrolls, the canvas scrolls with the page, so touch scrolling cannot leave the figure behind.
  // While a slot is pinned, the canvas is fixed instead.
  place(rect) {
    const moved = scrollY !== this.lastScroll;
    if (moved && this.lastRect) this.pinned = Math.abs(rect.y - this.lastRect.y) < 0.5;
    this.lastScroll = scrollY;
    this.lastRect = rect;
    this.canvas.style.position = this.pinned ? 'fixed' : 'absolute';
    this.canvas.style.top = this.pinned ? `${-MARGIN}px` : `${scrollY - MARGIN}px`;
  }

  box(stop) {
    const b = stop.slot.getBoundingClientRect();
    if (stop.fill) return { x: b.left, y: b.top, w: b.width, h: b.height };
    const k = Math.min(b.width / this.card.width, b.height / this.card.height);
    const w = this.card.width * k;
    const h = this.card.height * k;
    return { x: b.left + (b.width - w) / 2, y: b.top + (b.height - h) / 2, w, h };
  }

  compose() {
    const vh = innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    let leg = 0;
    let raw = 0;
    for (let i = 1; i < this.stops.length; i++) {
      const { section, slot } = this.stops[i];
      const top = section.getBoundingClientRect().top;
      // On phones a slot can sit far down its section. Wait until the figure would land on screen.
      const depth = Math.max(0, slot.getBoundingClientRect().top - top - vh * 0.6);
      const latest = scrollY + top + (this.stops[i].pinned ? 0 : depth) - vh * START;
      const end = Math.min(max, latest + vh * (this.stops[i].pinned ? 0.65 : LENGTH));
      let begin = Math.min(latest, end - 80);
      const from = this.stops[i - 1];
      if (!from.pinned) {
        // A slot near the top of a tall section would scroll away first. Start the trip while it is still in view.
        const r = from.slot.getBoundingClientRect();
        begin = Math.min(begin, Math.max(scrollY + top - vh * 1.05, scrollY + r.top + r.height * 0.55 - vh * 0.2));
      }
      const length = Math.max(80, end - begin);
      const t = clamp((scrollY - begin) / length);
      if (t <= 0) break;
      leg = i - 1;
      raw = t;
      if (t >= 1) { leg = i; raw = 0; }
    }
    const t = reduced.matches ? Math.round(raw) : ease(raw);
    this.now = { leg, t };
    const time = reduced.matches ? 0 : performance.now() / 1000;
    const from = this.stops[leg];
    const to = this.stops[leg + 1] ?? from;
    const a = this.box(from);
    const b = this.box(to);
    const sa = { x: 0, s: 0, a: 1, n: 0, q: 0, ...from.state(time) };
    const sb = { x: 0, s: 0, a: 1, n: 0, q: 0, ...to.state(time) };
    const rect = {};
    const state = {};
    for (const k of ['x', 'y', 'w', 'h']) rect[k] = mix(a[k], b[k], t);
    for (const k of ['x', 's', 'a', 'n', 'q']) state[k] = mix(sa[k], sb[k], t);
    if (!reduced.matches) {
      // Speed is what smears it: the trip itself, and fast scrolling.
      const mid = Math.sin(Math.PI * t);
      state.s = Math.min(1, state.s + mid * 0.85 + Math.min(0.35, Math.abs(field.velocity) / 9000) * (from.steady ? 0 : 1));
      state.a *= 1 - mid * 0.45;
    }
    this.place(rect);
    this.seen = { ...rect, a: Math.max(state.a, state.n) };
    rect.y += MARGIN;
    return { state, rect };
  }
}
