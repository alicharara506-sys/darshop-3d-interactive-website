// Dot Grid background (after React Bits' "Dot Grid"): a field of small dots that keeps moving on
// its own. A soft wave runs through the dots and an orange glow drifts across them; the glow follows
// the mouse, or a finger on phones, and drifts again once you let go.
// Light on phones: one small canvas, about 30 frames a second there, the plain dots drawn as a
// single shape, and it stops when it is off screen. When the phone asks for reduced motion it stays
// moving at full speed, only with a smaller wave and push (the user chose this on 2026-11-23).
//
//   const grid = mountDotGrid(element)   // fills the element (which must be positioned)
//   grid.destroy()

const MM = q => typeof matchMedia === 'function' && matchMedia(q).matches;
const REDUCED = MM('(prefers-reduced-motion: reduce)');
const COARSE = MM('(hover: none), (pointer: coarse)');

export function mountDotGrid(host, opts = {}) {
  const gap = opts.gap ?? 26;          // distance between dots, px
  const size = opts.size ?? 2.6;       // dot diameter, px
  const reach = opts.reach ?? (COARSE ? 170 : 140); // how far the glow reaches, px
  const push = opts.push ?? 7;         // how far dots lean away from the glow, px
  const wave = opts.wave ?? 1.6;       // how far the idle wave moves each dot, px
  const base = opts.base ?? [21, 23, 26, COARSE ? 0.17 : 0.13];
  const lit = opts.lit ?? [217, 79, 30, 0.95];
  const frameMs = COARSE ? 32 : 0;     // ~30 fps on phones

  const canvas = document.createElement('canvas');
  canvas.className = 'dg-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  host.classList.add('dg-on');
  const ctx = canvas.getContext('2d');

  let w = 0, h = 0, dpr = 1, cols = 0, rows = 0;
  let gx = -9999, gy = -9999;          // where the glow is now (eases toward its target)
  let tx = 0, ty = 0;                  // where it is heading
  let px = 0, py = 0, lastTouch = -1e9; // last pointer / finger position
  let frame = 0, visible = true, last = 0;

  function resize() {
    const r = host.getBoundingClientRect();
    w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height));
    dpr = Math.min(devicePixelRatio || 1, COARSE ? 1.25 : 1.5);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    cols = Math.ceil(w / gap) + 1; rows = Math.ceil(h / gap) + 1;
    if (gx < -999) { gx = w * 0.7; gy = h * 0.35; }
    draw(performance.now());
  }

  function draw(now) {
    const t = now / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const ox = (w - (cols - 1) * gap) / 2, oy = (h - (rows - 1) * gap) / 2;
    const r0 = size / 2, lean = REDUCED ? push * 0.5 : push, sway = REDUCED ? wave * 0.7 : wave;
    const litDots = [];
    ctx.fillStyle = `rgba(${base[0]},${base[1]},${base[2]},${base[3]})`;
    ctx.beginPath();
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        let x = ox + i * gap, y = oy + j * gap;
        {                                    // the idle wave, travelling diagonally
          const ph = (x + y) * 0.018 - t * 1.4;
          x += Math.cos(ph) * sway; y += Math.sin(ph) * sway;
        }
        const dx = x - gx, dy = y - gy, d = Math.hypot(dx, dy);
        if (d < reach) {
          let k = 1 - d / reach; k = k * k * (3 - 2 * k);
          if (d > 0.5 && lean) { x += (dx / d) * lean * k; y += (dy / d) * lean * k; }
          litDots.push(x, y, k);
        } else {
          ctx.moveTo(x + r0, y);
          ctx.arc(x, y, r0, 0, Math.PI * 2);
        }
      }
    }
    ctx.fill();
    for (let n = 0; n < litDots.length; n += 3) {
      const k = litDots[n + 2], c = base.map((v, q) => v + (lit[q] - v) * k);
      ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${c[3]})`;
      ctx.beginPath();
      ctx.arc(litDots[n], litDots[n + 1], r0 * (1 + k * (COARSE ? 1.1 : 0.7)), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (frameMs && now - last < frameMs) return;
    last = now;
    const t = now / 1000;
    const following = now - lastTouch < 1200;
    if (following) { tx = px; ty = py; }                   // following the pointer or finger
    else {                                                 // drifting on its own
      tx = w * (0.5 + 0.4 * Math.sin(t * 0.62));
      ty = h * (0.45 + 0.32 * Math.sin(t * 0.47 + 1.3));
    }
    const ease = following ? 0.25 : 0.07;
    gx += (tx - gx) * ease; gy += (ty - gy) * ease;
    draw(now);
  }
  const start = () => { if (!frame && visible) frame = requestAnimationFrame(tick); };
  const stop = () => { cancelAnimationFrame(frame); frame = 0; };

  function point(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    if (clientY < r.top || clientY > r.bottom || clientX < r.left || clientX > r.right) return;
    px = clientX - r.left; py = clientY - r.top;
    lastTouch = performance.now();
  }
  const onPointer = e => point(e.clientX, e.clientY);
  const onTouch = e => { const tt = e.touches[0]; if (tt) point(tt.clientX, tt.clientY); };

  const ro = new ResizeObserver(resize);
  ro.observe(host);
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); else stop(); });
  io.observe(host);
  const onVis = () => { if (document.hidden) stop(); else start(); };
  document.addEventListener('visibilitychange', onVis);
  addEventListener('pointermove', onPointer, { passive: true });
  addEventListener('pointerdown', onPointer, { passive: true });
  if (COARSE) addEventListener('touchmove', onTouch, { passive: true });   // only stores the point; drawing stays at 30 fps
  resize();
  start();

  return {
    destroy() {
      stop();
      ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      removeEventListener('pointermove', onPointer);
      removeEventListener('pointerdown', onPointer);
      removeEventListener('touchmove', onTouch);
      canvas.remove(); host.classList.remove('dg-on');
    },
  };
}

// Mounts a grid on every element matching `selector` inside `root` that has none yet.
const mounted = new Map();
export function mountDotGrids(root, selector) {
  for (const [el, g] of mounted) if (!el.isConnected) { g.destroy(); mounted.delete(el); }
  root.querySelectorAll(selector).forEach((el) => { if (!mounted.has(el)) mounted.set(el, mountDotGrid(el)); });
}
