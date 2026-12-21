/* Sketchnote lessons: one page on dot-grid paper, drawn stroke by stroke with a pen, a grey marker and one accent marker,
   step by step under the learner's taps; at the end the camera pulls back and the page reads as one poster.
   Grammar of the style adapted from "Sketchnote" in Lemo-Opuscar (MIT, github.com/lemomo-ai/lemo-opuscar);
   colours, font and code are Matesha's own. No video: a lesson is a few hundred bytes of drawing instructions.
   Sketch.open(lesson, {lang, start, labels, title}) shows a lesson over the current screen; closing returns to it. */
(function (root) {
  const TAU = Math.PI * 2;
  const FONT = "'Pangolin', 'Segoe Print', 'Comic Sans MS', system-ui, sans-serif";
  /* glyphs the subset font lacks are drawn with the system font; √ is drawn by hand so its bar covers the radicand */
  const ALT = /[αβγπₙ⁻ⁿ→←₀-₉ˣʸᵐᶜ⁺∫⊥↔∈′✓]/, GREEK = /[αβγπ]/;
  const PAGE_W = 360;

  function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
  function resample(pts, step) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
      for (let k = 1; k <= n; k++) out.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
    }
    return out;
  }
  /* the hand's tremor: three sines along the normal, a fixed seed per stroke, only the phase "boils" */
  function jitter(P, amp, seed, boil) {
    const r = rng(seed), a = r() * TAU, b = r() * TAU, c = r() * TAU, ph = boil * 0.5;
    return P.map(([x, y], i) => {
      const j = Math.min(i + 1, P.length - 1), k = Math.max(i - 1, 0);
      let nx = -(P[j][1] - P[k][1]), ny = P[j][0] - P[k][0]; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
      const o = amp * (0.6 * Math.sin(i * 0.05 + a + ph) + 0.3 * Math.sin(i * 0.23 + b + ph) + 0.15 * Math.sin(i * 0.9 + c + ph * 2));
      return [x + nx * o, y + ny * o];
    });
  }
  const poly = (P, close) => { const p = new Path2D(); p.moveTo(P[0][0], P[0][1]); for (const q of P.slice(1)) p.lineTo(q[0], q[1]); if (close) p.closePath(); return p; };

  /* colours follow the app theme: paper = card surface, ink = text, accent = the app's green */
  function palette() {
    const cs = getComputedStyle(document.documentElement), v = (k, d) => (cs.getPropertyValue(k).trim() || d);
    const hex = h => { const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(h); return m ? m.slice(1).map(x => parseInt(x, 16)) : null; };
    const paper = v('--surface', '#ffffff'), ink = v('--text', '#16261f'), acc = v('--accent', '#1a7d5c');
    const p = hex(paper) || [255, 255, 255], dark = p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11 < 110, a = hex(acc) || [26, 125, 92], i = hex(ink) || [22, 38, 31];
    return {
      dark, paper, ink, note: v('--muted', '#4b6a5b'), dot: v('--line', '#cfe5d8'), accD: acc,
      acc: `rgba(${a.join(',')},${dark ? 0.55 : 0.42})`,
      g1: `rgba(${i.join(',')},${dark ? 0.16 : 0.09})`, g2: `rgba(${i.join(',')},${dark ? 0.26 : 0.17})`,
      op: dark ? 'source-over' : 'multiply'
    };
  }

  const S = {
    line: (x0, y0, x1, y1) => [[x0, y0], [x1, y1]],
    rect(x, y, w, h, r = 10) {
      const P = []; const arc = (cx, cy, a0) => { for (let i = 0; i <= 6; i++) { const a = a0 + i / 6 * Math.PI / 2; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
      arc(x + w - r, y + r, -Math.PI / 2); arc(x + w - r, y + h - r, 0); arc(x + r, y + h - r, Math.PI / 2); arc(x + r, y + r, Math.PI); P.push(P[0]); return P;
    },
    circle(cx, cy, r, a0 = 0, a1 = TAU) { const P = [], n = Math.max(8, Math.round(Math.abs(a1 - a0) * r / 4)); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return P; },
    fn(f, x0, x1, ox, oy, sx, sy) { const P = []; for (let i = 0; i <= 40; i++) { const x = x0 + (x1 - x0) * i / 40; P.push([ox + x * sx, oy - f(x) * sy]); } return P; },
    arrow(x0, y0, x1, y1, w = 14) {
      const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, hl = w * 1.6, hw = w * 1.3, bx = x1 - ux * hl, by = y1 - uy * hl, h = w / 2;
      return [[x0 + nx * h, y0 + ny * h], [bx + nx * h, by + ny * h], [bx + nx * hw, by + ny * hw], [x1, y1], [bx - nx * hw, by - ny * hw], [bx - nx * h, by - ny * h], [x0 - nx * h, y0 - ny * h], [x0 + nx * h, y0 + ny * h]];
    }
  };

  /* ---- drawing tools; k = 0..1 is how far the pen has got ---- */
  function inkDraw(ctx, C, pts, o, k, seed, boil) {
    const { w = 2.4, amp = 1, dash = null } = o, base = resample(pts, 3), n = Math.max(2, Math.floor(base.length * k));
    ctx.save(); ctx.strokeStyle = o.col === 'note' ? C.note : o.col === 'acc' ? C.accD : C.ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (dash) ctx.setLineDash(dash);
    for (let p = 0; p < 2; p++) {
      ctx.globalAlpha = p ? 0.4 : 0.92; ctx.lineWidth = w * (p ? 0.6 : 1);
      ctx.stroke(poly(jitter(base, amp * (p ? 1.5 : 1), seed + p * 31, boil).slice(0, n), false));
    }
    ctx.restore();
  }
  function markerDraw(ctx, C, pts, o, k, seed) {
    const { w = 12, ang = -0.55, cut = null } = o, col = C[o.col || 'g1'] || o.col, r = rng(seed);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + w, stop = -R + 2 * R * k;
    ctx.save();
    const path = poly(pts, true); if (cut) { path.addPath(poly(cut, true)); ctx.clip(path, 'evenodd'); } else ctx.clip(path);
    ctx.globalCompositeOperation = C.op; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.translate(cx, cy); ctx.rotate(ang);
    for (let s = -R; s < R; s += w * 0.62 * (0.85 + r() * 0.3)) {
      const lw = w * (0.9 + r() * 0.18), bow = (r() - 0.5) * 8, a = (r() - 0.5) * 12, b = (r() - 0.5) * 12;
      if (s >= stop) break;
      ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-R + a, s); ctx.quadraticCurveTo(0, s + bow, R + b, s); ctx.stroke();
    }
    ctx.restore();
  }
  function swashDraw(ctx, C, pts, o, k, seed) {
    const P = jitter(resample(pts, 3), 1, seed, 0), n = Math.max(2, Math.ceil(P.length * k));
    ctx.save(); ctx.globalCompositeOperation = C.op; ctx.strokeStyle = C.acc; ctx.lineWidth = o.w || 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.stroke(poly(P.slice(0, n), false)); ctx.restore();
  }
  /* hand lettering: letter by letter at writing speed, each with a small fixed tilt and bob */
  function textDraw(ctx, C, s, x, y, o, k, seed, boil) {
    const { size = 26, bold = 0, align = 'left' } = o, r = rng(seed), col = o.col === 'acc' ? C.accD : bold ? C.ink : C.note;
    const font = c => (ALT.test(c) ? `${GREEK.test(c) ? 'italic ' : ''}${bold ? 700 : 400} ${size * 0.9}px Georgia, system-ui, serif` : `${size}px ${FONT}`);
    const ch = [...s], W = ch.map(c => { if (c === '√') return size * 0.5; ctx.font = font(c); return ctx.measureText(c).width + (bold ? size * 0.02 : 0); });
    const tot = W.reduce((a, b) => a + b, 0), shown = k * ch.length;
    let cx = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x;
    ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = col;
    for (let i = 0; i < ch.length; i++) {
      const tilt = (r() - 0.5) * 0.07, bob = (r() - 0.5) * size * 0.06, part = Math.min(1, Math.max(0, shown - i));
      if (part > 0 && ch[i] === '√') {
        let j = i + 1, rw = 0; if (ch[j] === '(') { while (j < ch.length && ch[j] !== ')') rw += W[j++]; if (j < ch.length) rw += W[j++]; } else while (j < ch.length && !/[\s)+=:;,−-]/.test(ch[j])) rw += W[j++];
        const s0 = size, top = y - s0 * 0.78, P = [[cx + s0 * 0.02, y - s0 * 0.32], [cx + s0 * 0.13, y - s0 * 0.38], [cx + s0 * 0.25, y + s0 * 0.04], [cx + s0 * 0.44, top], [cx + W[i] + rw + s0 * 0.04, top]];
        inkDraw(ctx, C, P, { w: Math.max(1.6, s0 * (bold ? 0.075 : 0.06)), amp: 0.5, col: o.col === 'acc' ? 'acc' : bold ? 'ink' : 'note' }, part, seed + i, boil);
      } else if (part > 0) {
        ctx.save(); ctx.font = font(ch[i]); ctx.translate(cx + W[i] / 2, y + bob); ctx.rotate(tilt);
        ctx.beginPath(); ctx.rect(-W[i] / 2 - 3, -size * 1.1, (W[i] + 6) * part, size * 1.6); ctx.clip();
        ctx.fillText(ch[i], -W[i] / 2, 0);
        if (bold) { ctx.lineWidth = size * 0.035; ctx.strokeText(ch[i], -W[i] / 2, 0); }
        ctx.restore();
      }
      cx += W[i];
    }
    ctx.restore();
  }

  /* ---- builder: a lesson calls B.step(), then registers strokes; time runs on inside each step ---- */
  function builder(measure) {
    const steps = []; let cur = null, t = 0, seed = 7;
    const add = (d, draw, gap = 0.05) => { cur.els.push({ t0: t, d, draw, seed: seed++ }); t += d + gap; };
    const B = {
      S,
      step(focus) { cur = { els: [], focus }; steps.push(cur); t = 0.15; },
      ink(P, o = {}) { const L = P.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0); add(o.d || Math.min(0.9, 0.15 + L / 700), (ctx, C, k, e, b) => inkDraw(ctx, C, P, o, k, e.seed, b)); },
      marker(P, o = {}) { add(o.d || 0.45, (ctx, C, k, e) => markerDraw(ctx, C, P, o, k, e.seed)); },
      swash(P, o = {}) { add(o.d || 0.35, (ctx, C, k, e) => swashDraw(ctx, C, P, o, k, e.seed)); },
      fill(P) { cur.els.push({ t0: t, d: 0.01, seed: seed++, draw: (ctx, C) => { ctx.fillStyle = C.paper; ctx.fill(poly(P, true)); } }); },
      text(s, x, y, o = {}) { add(o.d || Math.max(0.25, [...s].length * 0.05), (ctx, C, k, e, b) => textDraw(ctx, C, s, x, y, o, k, e.seed, b), 0.08); },
      width: (s, size) => measure(s, size),
      box(x, y, w, h) { const P = S.rect(x, y, w, h, 12); B.marker(S.rect(x + 8, y + 9, w, h, 12), { col: 'g2', d: 0.3, cut: P }); B.fill(P); B.ink(P, { w: 2.2 }); },
      ribbon(s, cx, cy, size = 30, o = {}) {
        const w = measure(s, size) + 40, h = size * 1.35, x = cx - w / 2, y = cy - h / 2;
        const tail = (sx, dir) => [[sx, y + 10], [sx + dir * 26, y + 10], [sx + dir * 16, y + 10 + h / 2], [sx + dir * 26, y + h + 10], [sx, y + h + 10]];
        for (const [sx, dir] of [[x, -1], [x + w, 1]]) { B.marker(tail(sx, dir), { col: 'g2', d: 0.15 }); B.ink(tail(sx, dir), { w: 1.7, d: 0.15 }); }
        const P = [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]; B.fill(P);
        B.marker(P, { col: o.col || 'acc', d: 0.3 }); B.ink(P, { w: 2.2 });
        B.text(s, cx, cy + size * 0.33, { size, bold: 1, align: 'center' });
      },
      fat(x0, y0, x1, y1, o = {}) { const P = S.arrow(x0, y0, x1, y1, o.w || 12); B.marker(P, { col: 'acc', d: 0.25 }); B.ink(P, { w: 1.8 }); },
      loop(cx, cy, rx, ry) { const P = []; for (let i = 0; i <= 48; i++) { const a = -2.2 + i / 48 * (TAU + 0.5); P.push([cx + rx * Math.cos(a) * (1 + 0.04 * Math.sin(a * 3)), cy + ry * Math.sin(a)]); } B.swash(P, { w: 5, d: 0.5 }); },
      dots(P, r = 5) { for (const [x, y] of P) B.marker(S.circle(x, y, r), { col: 'accD', d: 0.1, w: 4 }); },
      warn(cx, cy) { B.ink(S.circle(cx, cy, 22), { w: 2.4, d: 0.3 }); B.marker(S.circle(cx, cy, 21), { col: 'g1', d: 0.2 }); B.text('!', cx, cy + 13, { size: 36, bold: 1, align: 'center', d: 0.15 }); },
      steps
    };
    return B;
  }

  /* ---- player: one camera over one page; taps move it on ---- */
  function player(cv, lesson, opt = {}) {
    const mctx = document.createElement('canvas').getContext('2d');
    const B = builder((s, size) => { mctx.font = `${size}px ${FONT}`; return mctx.measureText(s).width; });
    lesson.draw(B, opt.lang || 0); const steps = B.steps, H = lesson.height;
    const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let idx = Math.min(Math.max(0, opt.start | 0), steps.length - 1), t0 = 0, poster = false, raf = 0, cam = null, from = null, to = null, camT0 = 0;
    const ctx = cv.getContext('2d'), C = palette();
    const end = s => Math.max(...s.els.map(e => e.t0 + e.d));
    const busy = now => (now - t0) / 1000 < end(steps[idx]) || (to && now - camT0 < 900);
    function aim() {
      const vw = cv.clientWidth, vh = cv.clientHeight, z = Math.min(vw / PAGE_W, 1.5);
      if (poster) { const zp = Math.min(z, (vh - 16) / H); return { y: H / 2, z: zp }; }
      return { y: Math.min(Math.max(steps[idx].focus, vh / 2 / z), Math.max(vh / 2 / z, H - vh / 2 / z)), z };
    }
    function go(i) { idx = i; t0 = still ? -1e9 : performance.now(); from = cam || aim(); to = aim(); camT0 = still ? -1e9 : performance.now(); opt.onStep && opt.onStep(idx, steps.length, poster); kick(); }
    const ease = x => (x < 0.5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2);
    function frame(now) {
      raf = 0;
      const dpr = Math.min(3, window.devicePixelRatio || 1), vw = cv.clientWidth, vh = cv.clientHeight;
      if (!vw || !vh) return;
      if (cv.width !== Math.round(vw * dpr) || cv.height !== Math.round(vh * dpr)) { cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); to = aim(); from = from || to; }
      const k = Math.min(1, (now - camT0) / 900), e = ease(k);
      cam = { y: from.y + (to.y - from.y) * e, z: Math.exp(Math.log(from.z) + (Math.log(to.z) - Math.log(from.z)) * e) };
      const live = busy(now), boil = live ? Math.floor(now / 83) % 3 : 0; // new wobble every 2 frames at 24 fps while drawing, still when done
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = C.paper; ctx.fillRect(0, 0, vw, vh);
      ctx.translate(vw / 2, vh / 2); ctx.scale(cam.z, cam.z); ctx.translate(-PAGE_W / 2, -cam.y);
      ctx.fillStyle = C.dot;
      const y0 = cam.y - vh / 2 / cam.z - 20, y1 = cam.y + vh / 2 / cam.z + 20, x0 = PAGE_W / 2 - vw / 2 / cam.z - 20, x1 = PAGE_W / 2 + vw / 2 / cam.z + 20;
      for (let y = Math.floor(y0 / 20) * 20; y < y1; y += 20) for (let x = Math.floor(x0 / 20) * 20; x < x1; x += 20) ctx.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
      const t = (now - t0) / 1000;
      for (let i = 0; i <= idx; i++) for (const el of steps[i].els) {
        const p = i < idx || poster ? 1 : Math.min(1, Math.max(0, (t - el.t0) / el.d));
        if (p > 0) el.draw(ctx, C, p, el, boil);
      }
      if (live) kick();
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const ro = window.ResizeObserver ? new ResizeObserver(() => { to = aim(); from = to; kick(); }) : null;
    if (ro) ro.observe(cv);
    go(idx);
    return {
      /* a tap finishes the stroke in progress, then moves to the next block, then pulls back to the whole page */
      next() {
        const now = performance.now();
        if ((now - t0) / 1000 < end(steps[idx])) { t0 = -1e9; kick(); return 'finish'; }
        if (idx < steps.length - 1) { go(idx + 1); return 'next'; }
        if (!poster) { poster = true; go(idx); return 'poster'; }
        return 'done';
      },
      replay() { poster = false; cam = null; go(0); },
      stop() { if (raf) cancelAnimationFrame(raf); raf = 0; if (ro) ro.disconnect(); },
      get count() { return steps.length; }
    };
  }

  /* ---- overlay over the current screen; closing returns exactly where the learner was ---- */
  function open(lesson, opt = {}) {
    close();
    const L = opt.labels || { next: 'Дальше', again: 'Заново', done: 'Готово', close: 'Закрыть' };
    const el = document.createElement('div');
    el.className = 'sketch'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', opt.title || ''); el.dataset.testid = 'lesson-view';
    el.innerHTML = `<canvas role="img" aria-label="${(opt.title || '').replace(/[<&"]/g, '')}"></canvas>
      <div class="sk-bar"><button type="button" class="sk-x" data-sk="close" aria-label="${L.close}">×</button><span class="sk-dots" aria-hidden="true"></span>
      <button type="button" class="sk-again" data-sk="again">${L.again}</button><button type="button" class="sk-next" data-sk="next" data-testid="lesson-next">${L.next}</button></div>`;
    document.body.appendChild(el);
    const dots = el.querySelector('.sk-dots'), nextBtn = el.querySelector('.sk-next');
    const state = { el, P: null, key: null, back: document.activeElement };
    const begin = () => {
      if (current !== state) return;
      state.P = player(el.querySelector('canvas'), lesson, {
        lang: opt.lang, start: opt.start,
        onStep(i, n, poster) { dots.innerHTML = Array.from({ length: n }, (_, k) => `<i${k <= i ? ' class="on"' : ''}></i>`).join(''); nextBtn.textContent = poster ? L.done : L.next; }
      });
    };
    const act = a => { if (a === 'close') return close(); if (!state.P) return; if (a === 'again') return state.P.replay(); if (state.P.next() === 'done') close(); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-sk]'); if (b) act(b.dataset.sk); else if (e.target.tagName === 'CANVAS') act('next'); });
    const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); act('next'); } };
    document.addEventListener('keydown', key);
    state.key = key; current = state;
    nextBtn.focus();
    /* the hand font must be loaded before the page is laid out, or the words are measured in the fallback font */
    const font = document.fonts && document.fonts.load ? Promise.race([document.fonts.load(`26px ${FONT}`), new Promise(ok => setTimeout(ok, 1500))]) : Promise.resolve();
    font.then(begin, begin);
  }
  let current = null;
  function close() {
    if (!current) return;
    const { el, P, key, back } = current; current = null;
    if (P) P.stop(); document.removeEventListener('keydown', key); el.remove();
    if (back && back.focus && document.contains(back)) back.focus();
  }

  const api = { open, close, player, builder, FONT };
  if (typeof module !== 'undefined') module.exports = api; else root.Sketch = api;
})(this);
