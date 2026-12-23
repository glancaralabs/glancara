// The afterimage renderer. It draws one card on a dark canvas in four states:
// smeared, sharp, dying, and as the negative left on the eye.
const { gsap } = window;

export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const GHOSTS = 18;

const mixTo = (a, b, t) => a + (b - a) * t;
const layer = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });

export class Afterimage {
  constructor(canvas, slot) {
    this.canvas = canvas;
    this.slot = slot;
    this.ctx = canvas.getContext('2d');
    // x: offset in canvas widths. s: smear 0..1. a: card opacity. n: negative opacity.
    this.state = { x: 0, s: 0, a: 0, n: 0 };
    this.visible = true;
    this.last = '';
    new ResizeObserver(() => this.resize()).observe(canvas);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }).observe(canvas);
    this.resize();
    gsap.ticker.add(() => {
      if (this.visible && !document.hidden) this.draw();
    });
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = r.width;
    this.h = r.height;
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.last = '';
  }

  setCard(source, { width = source.width, height = source.height, corners = true } = {}) {
    const scale = Math.min(1, 1400 / width);
    this.card = layer(width * scale, height * scale);
    const c = this.card.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(source, 0, 0, this.card.width, this.card.height);
    if (corners) {
      c.globalCompositeOperation = 'destination-in';
      c.beginPath();
      c.roundRect(0, 0, this.card.width, this.card.height, this.card.width * 0.022);
      c.fill();
    }

    // Squeezing the card to a few columns and stretching it back is a cheap horizontal motion blur.
    this.streak = layer(10, this.card.height / 4);
    this.streak.getContext('2d').drawImage(this.card, 0, 0, this.streak.width, this.streak.height);

    // A retinal afterimage is the negative, out of focus. Stepping it down and back up blurs it without a filter.
    const small = layer(this.card.width / 28, this.card.height / 28);
    const n = small.getContext('2d');
    n.drawImage(this.card, 0, 0, small.width, small.height);
    n.globalCompositeOperation = 'difference';
    n.fillStyle = '#fff';
    n.fillRect(0, 0, small.width, small.height);
    n.globalCompositeOperation = 'destination-in';
    n.drawImage(this.card, 0, 0, small.width, small.height);
    // Fade the frame out, so no card edge survives in it.
    const fade = n.createRadialGradient(0, 0, 0.35, 0, 0, 1);
    fade.addColorStop(0, '#000');
    fade.addColorStop(1, 'transparent');
    n.setTransform(small.width * 0.56, 0, 0, small.height * 0.56, small.width / 2, small.height / 2);
    n.fillStyle = fade;
    n.fillRect(-1, -1, 2, 2);
    this.negative = small;
    for (const k of [14, 7, 3.5]) {
      const up = layer(this.card.width / k, this.card.height / k);
      const u = up.getContext('2d');
      u.imageSmoothingQuality = 'high';
      u.drawImage(this.negative, 0, 0, up.width, up.height);
      this.negative = up;
    }
    this.last = '';
  }

  clear() {
    this.card = null;
    this.last = '';
    this.ctx.clearRect(0, 0, this.w, this.h);
  }

  rect() {
    const a = this.canvas.getBoundingClientRect();
    const b = this.slot.getBoundingClientRect();
    const scale = Math.min(b.width / this.card.width, b.height / this.card.height);
    const w = this.card.width * scale;
    const h = this.card.height * scale;
    return { x: b.left - a.left + (b.width - w) / 2, y: b.top - a.top + (b.height - h) / 2, w, h };
  }

  compose() {
    return { state: this.state, rect: this.rect() };
  }

  // The card cut into fifteen strips, one per seat, each rocking a little on its own.
  strips(r, q, a) {
    const c = this.ctx;
    const pitch = r.w / 15;
    const gap = pitch * 0.2 * q;
    const time = reduced.matches ? 0 : performance.now() / 1000;
    const sw = this.card.width / 15;
    for (let i = 0; i < 15; i++) {
      const w = pitch - gap;
      const sh = Math.min(this.card.height, mixTo(this.card.height, (sw * r.h) / w, q));
      const y = r.y + Math.sin(time * 1.3 + i * 0.55) * 7 * q;
      c.save();
      c.beginPath();
      c.roundRect(r.x + i * pitch + gap / 2, y, w, r.h, [w * 0.42 * q, w * 0.42 * q, 0, 0]);
      c.clip();
      c.globalAlpha = a;
      c.drawImage(this.card, i * sw, (this.card.height - sh) / 2, sw, sh, r.x + i * pitch + gap / 2, y, w + 0.5, r.h);
      c.restore();
    }
  }

  draw() {
    if (!this.card || !this.w) return;
    const { state, rect: r } = this.compose();
    const { x, s, a, n, q = 0 } = state;
    const key = [x, s, a, n, q, r.x, r.y, r.w, r.h].map((v) => v.toFixed(3)).join() + (q > 0.002 && !reduced.matches ? performance.now() : '');
    if (key === this.last) return;
    this.last = key;
    const c = this.ctx;
    c.clearRect(0, 0, this.w, this.h);
    if (n > 0.004) {
      c.globalAlpha = n;
      c.drawImage(this.negative, r.x - r.w * 0.01, r.y - r.h * 0.01, r.w * 1.02, r.h * 1.02);
    }
    if (a > 0.004) {
      const left = r.x + x * this.w;
      const trail = s * r.w * 0.85;
      if (s > 0.004) {
        // The same light spread over a longer path is dimmer, so a smear never outshines the card.
        const spread = a * Math.min(1, s * 4);
        c.globalAlpha = spread * 0.34;
        c.drawImage(this.streak, left - trail, r.y, r.w + trail, r.h);
        const count = Math.ceil(GHOSTS * Math.min(1, 0.35 + s));
        for (let i = count; i >= 1; i--) {
          const t = i / count;
          c.globalAlpha = spread * (1 - t) ** 1.7 * 0.17;
          c.drawImage(this.card, left - trail * t, r.y, r.w * (1 + s * 0.03), r.h);
        }
      }
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = a * Math.max(0, 1 - s * 1.25);
      if (q > 0.002) this.strips(r, q, c.globalAlpha);
      else if (c.globalAlpha > 0.004) c.drawImage(this.card, left, r.y, r.w, r.h);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }

  stop() {
    gsap.killTweensOf(this.state);
  }

  // Unreadable on purpose: the visitor has not been given their five seconds yet.
  idle() {
    this.stop();
    if (reduced.matches) {
      Object.assign(this.state, { x: 0, s: 0.9, a: 0.9, n: 0 });
      return;
    }
    gsap.fromTo(this.state, { x: -0.5, s: 1, a: 0, n: 0 }, {
      x: 0, a: 0.95, duration: 1.5, ease: 'expo.out',
      onComplete: () => {
        gsap.to(this.state, { x: 0.05, duration: 3.1, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        gsap.to(this.state, { s: 0.82, duration: 2.3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      },
    });
  }

  arrive() {
    this.stop();
    if (reduced.matches) {
      Object.assign(this.state, { x: 0, s: 0, a: 1, n: 0 });
      return Promise.resolve();
    }
    return gsap.timeline()
      .set(this.state, { x: -0.9, s: 1, a: 1, n: 0 })
      .to(this.state, { x: 0, duration: 0.62, ease: 'expo.out' })
      .to(this.state, { s: 0, duration: 0.5, ease: 'power3.out' }, 0.18)
      .then();
  }

  die() {
    this.stop();
    if (reduced.matches) {
      Object.assign(this.state, { a: 0, n: 0, s: 0 });
      return Promise.resolve();
    }
    gsap.fromTo(this.state, { n: 0.34 }, { n: 0, duration: 4.5, delay: 0.3, ease: 'power1.in', immediateRender: false });
    return gsap.timeline()
      .to(this.state, { x: 0.75, s: 1, duration: 0.42, ease: 'power3.in' })
      .to(this.state, { a: 0, duration: 0.18, ease: 'none' }, 0.26)
      .then();
  }
}

export function setTimer(el, ms) {
  const left = Math.max(0, ms);
  const tenths = Math.ceil(left / 100);
  const [whole, , part] = el.querySelector('.digits').children;
  whole.textContent = Math.floor(tenths / 10);
  part.textContent = tenths % 10;
  el.querySelector('.run').style.strokeDashoffset = 1 - left / 5000;
}

// Runs one look. Leaving the tab ends it, because a paused look would be a longer look.
export async function look(stage, image, timerEl, ms = 5000) {
  document.body.classList.add('looking');
  document.dispatchEvent(new CustomEvent('glancara:room', { detail: 0 }));
  setTimer(timerEl, ms);
  try {
    await image.arrive();
    await new Promise((resolve) => {
      const start = performance.now();
      const finish = () => {
        gsap.ticker.remove(tick);
        clearTimeout(guard);
        document.removeEventListener('visibilitychange', onHide);
        resolve();
      };
      const tick = () => {
        const left = ms - (performance.now() - start);
        setTimer(timerEl, left);
        if (left <= 0) finish();
      };
      const onHide = () => { if (document.hidden) finish(); };
      const guard = setTimeout(finish, ms + 50);
      document.addEventListener('visibilitychange', onHide);
      gsap.ticker.add(tick);
    });
    await image.die();
  } finally {
    document.body.classList.remove('looking');
    document.dispatchEvent(new CustomEvent('glancara:room', { detail: 1 }));
    stage.dataset.phase = 'dark';
  }
}

export function lightSeats(list, { accepted = 0, pending = 0, you = 0 }) {
  [...list.children].forEach((li, i) => {
    const on = i < accepted ? 'accepted' : i < accepted + pending ? 'pending' : i < accepted + pending + you ? 'you' : '';
    if (on && li.dataset.on !== on && !reduced.matches) gsap.fromTo(li, { y: 14, scaleY: 0.5 }, { y: 0, scaleY: 1, duration: 0.5, delay: i * 0.03, ease: 'back.out(2)', transformOrigin: '50% 100%' });
    if (on) li.dataset.on = on;
    else delete li.dataset.on;
  });
}
