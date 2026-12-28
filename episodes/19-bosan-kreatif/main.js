// Episode 19: Bosan vs Kreatif (filling every bored moment vs leaving room for it). "Journey" style (see episode 04), a mother and son at 5, 10 and 15.
// The same three empty afternoons and the same cardboard in both lives. Top: every time mum fills the gap, the wind-up key on his back grows, until he only waits to be wound.
// Bottom: she lets him be bored; the cardboard becomes a ship, a robot and a flying bird, and a chalk drawing comes alive in the sky each time.
const TOTAL = 49.4, END = 41.3;
// Each panel runs on its own story clock so both reactions land at the same moment, in slow motion.
// [video time, story time] pairs, strict JSON on one line each: audio.py reads them too.
const WARP_T = [[0,0],[6.9,6.9],[8.3,7.46],[17.9,17.06],[19.4,17.66],[28.5,26.76],[30.1,27.4],[36.9,34.2],[39.9,35.4],[49.4,44.9]];
const WARP_B = [[0,0],[6.9,6.9],[8.3,7.46],[17.9,17.06],[19.4,17.66],[28.5,26.76],[30.1,27.4],[36.9,34.2],[39.9,35.4],[49.4,44.9]];
// Simultaneous close-ups: [zoom starts, zoom done, starts leaving, back to wide]
const CLOSE = [[6.6, 7.15, 8.3, 8.9], [17.6, 18.15, 19.4, 20.0], [28.2, 28.75, 30.1, 30.7], [36.5, 37.3, 39.9, 41.3]];
const warp = (m, t) => { let i = 0; while (i < m.length - 2 && t > m[i + 1][0]) i++; const [a, b] = [m[i], m[i + 1]]; return a[1] + (t - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); };
let NOW = 0;   // video time: faces, tears and breathing keep real speed while the story slows down
const TXT = {
  handle: 'Psikologi Kanak-kanak', follow: 'Follow untuk lagi',
  endTop: ['MASANYA SENTIASA DIISI.', 'LAMA-LAMA DIA HANYA MENUNGGU.'], endBot: ['DIA DIBERI RUANG UNTUK BOSAN.', 'DIA BELAJAR MENCIPTA SENDIRI.'],
  note: ['Kajian 70 kanak-kanak 6 tahun: lebih banyak masa bebas berkait', 'dengan kebolehan lebih baik mengarah tindakan sendiri'], ref: 'Barker et al. (2014) · Frontiers in Psychology',
};
const W = 720, H = 1280, MID = 600, G1 = 545, G2 = 960, TAU = Math.PI * 2;
const c = document.getElementById('c'), main = c.getContext('2d'); let g = main;
// blur once on a small copy: a canvas filter on every draw call is very slow without a GPU
const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), soft1 = mk(W / 2, H / 2), soft2 = mk(W / 2, H / 2);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, soft = t => t * t * (3 - 2 * t);
const prog = (t, a, d) => ease(clamp((t - a) / d));
const rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : typeof a === 'number' ? lerp(a, b, k) : k < .5 ? a : b;
// track: [start, duration, value] in order; numbers, arrays and pose objects blend
function track(t, base, keys, fn = soft) { let v = base; for (const [a, d, to] of keys) { if (t < a) break; const k = fn(clamp((t - a) / d)); if (typeof base === 'object' && !Array.isArray(base)) { const o = { ...v }; for (const n in to) o[n] = mix(v[n], to[n], k); v = o; } else v = mix(v, to, k); } return v; }
const last = (t, base, keys) => { let v = base; for (const [a, to] of keys) if (t >= a) v = to; return v; };

// ---------- world ----------
const SIGN = [[-128, 5], [600, 10], [1225, 15]];
function sky(P, t, cam, z) {
  const y0 = P.y0, G = P.G; const gr = g.createLinearGradient(0, y0, 0, G); gr.addColorStop(0, '#0b0f2e'); gr.addColorStop(.5, '#262a63'); gr.addColorStop(1, '#5a5496'); g.fillStyle = gr; g.fillRect(0, y0, W, G - y0 + 40);
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(200,215,255,${(.18 + .3 * rnd(i + 9)) * (.7 + .3 * Math.sin(t * 2 + i))})`; g.beginPath(); g.arc((rnd(i) * 900 - cam * .02 + 900) % 900 - 60, y0 + rnd(i + 50) * (G - y0) * .62, .8 + rnd(i + 3) * 1.1, 0, TAU); g.fill(); }
  const dawn = 0;
  // moon
  g.save(); g.globalAlpha = 1 - dawn;
  const mx = 668 - cam * .015, my = P.moonY; const hl = g.createRadialGradient(mx, my, 10, mx, my, 85); hl.addColorStop(0, 'rgba(190,210,255,.35)'); hl.addColorStop(1, 'rgba(190,210,255,0)'); g.fillStyle = hl; g.fillRect(mx - 90, my - 90, 180, 180);
  g.fillStyle = '#e9eefb'; g.beginPath(); g.arc(mx, my, 20, 0, TAU); g.fill(); g.fillStyle = 'rgba(150,165,205,.45)'; [[-6, -4, 4], [6, 5, 3], [3, -9, 2.4]].forEach(([a, b, r]) => { g.beginPath(); g.arc(mx + a, my + b, r, 0, TAU); g.fill(); });
  g.restore();
  // rounded hills and pines, parallax
  [[.1, 178, 74, '#2b2f68', 1], [.2, 128, 58, '#20245a', 2]].forEach(([k, h, r, col, sd]) => { g.fillStyle = col; g.strokeStyle = 'rgba(160,165,240,.25)'; g.lineWidth = 1.5; const o = cam * k; for (let i = Math.floor(o / 105) - 1; i < o / 105 + 9; i++) { const x = i * 105 - o, rr = r + rnd(i * 3 + sd) * 38; g.beginPath(); g.arc(x, G - h + 40 + rnd(i + sd) * 26, rr, Math.PI, 0); g.lineTo(x + rr, G); g.lineTo(x - rr, G); g.fill(); g.beginPath(); g.arc(x, G - h + 40 + rnd(i + sd) * 26, rr, Math.PI * 1.15, -.15 * Math.PI); g.stroke(); } g.fillRect(0, G - h + 58, W, h); });
  [[.32, 120, '#171b48', 24], [.5, 92, '#10143a', 30]].forEach(([k, h, col, st]) => { g.fillStyle = col; const o = cam * k; for (let i = Math.floor(o / st) - 1; i < (o + W) / st + 2; i++) { const x = i * st - o, hh = h * (.65 + .5 * rnd(i + st)); g.beginPath(); g.moveTo(x - st * .62, G); g.quadraticCurveTo(x - 3, G - hh * .6, x, G - hh); g.quadraticCurveTo(x + 3, G - hh * .6, x + st * .62, G); g.fill(); } });
}
function ground(P, camL, camR) { // world units, y = 0 is the surface
  const gr = g.createLinearGradient(0, 0, 0, 330); gr.addColorStop(0, '#2a3170'); gr.addColorStop(.12, '#1a1f4e'); gr.addColorStop(1, '#070a1c'); g.fillStyle = gr; g.fillRect(camL - 50, 0, camR - camL + 100, 420);
  g.fillStyle = '#9aa6ee'; g.fillRect(camL - 50, -1, camR - camL + 100, 2.6);
  for (let i = Math.floor(camL / 17) - 1; i < camR / 17 + 1; i++) { if (rnd(i) > .45) { const x = i * 17 + rnd(i + 2) * 9; g.strokeStyle = 'rgba(110,140,225,.75)'; g.lineWidth = 1.5; g.lineCap = 'round'; for (let j = -1; j < 2; j++) { g.beginPath(); g.moveTo(x + j * 2.5, 0); g.lineTo(x + j * 4.5, -4 - rnd(i * 3 + j) * 7); g.stroke(); } } g.fillStyle = `rgba(110,135,205,${.12 + .16 * rnd(i + 7)})`; g.beginPath(); g.ellipse(i * 17 + rnd(i) * 12, 14 + rnd(i + 31) * 40, 2 + rnd(i + 5) * 4, 1.5 + rnd(i + 6) * 2, 0, 0, TAU); g.fill(); }
}
function sign(x, n, pop) { g.save(); g.translate(x, 0); g.fillStyle = '#6f8be0'; g.fillRect(-3, -138, 6, 138); g.translate(0, -166); const k = 1 + .22 * pop; g.scale(k, k); g.shadowColor = 'rgba(255,255,255,.9)'; g.shadowBlur = 26 * pop; g.fillStyle = '#0f1a40'; g.strokeStyle = '#fff'; g.lineWidth = 3.4; g.beginPath(); g.roundRect(-39, -29, 78, 58, 9); g.fill(); g.stroke(); g.shadowBlur = 0; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 30px Poppins'; g.fillText(n, 0, -6); g.font = '600 12px Poppins'; g.fillStyle = '#b9c8f7'; g.fillText('TAHUN', 0, 17); g.restore(); }

// ---------- rig ----------
const INK = '#0a0d1e', LEG = 54, ARM = 38, TOR = 70, HR = 27;
const LOOK = {
  gMum: { skin: '#b9bec9', top: '#8b909e', topD: '#6d7281', leg: '#777c8b', legD: '#5b606e', arm: '#a4a9b6', shoe: '#33363f', sole: '#cfd3dc', scarf: '#626878', rim: INK },
  gKid: { skin: '#e6e9f0', top: '#b3b8c4', topD: '#8f95a3', leg: '#9da2b0', legD: '#7b808e', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', hair: '#7a8090', rim: INK },
  bMum: { skin: '#6fa6ff', top: '#141a30', topD: '#0c1020', leg: '#10152a', legD: '#090c1a', arm: '#2f7bff', shoe: '#05070f', sole: '#ffffff', scarf: '#2458cf', rim: '#4c6bc4' },
  bKid: { skin: '#8dbcff', top: '#18203c', topD: '#0f1428', leg: '#141a33', legD: '#0c1022', arm: '#6ea8ff', shoe: '#ff5a5f', sole: '#ffffff', hair: '#2a5fd6', rim: '#5877cf' },
};
const seg = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach(q => g.lineTo(...q)); g.stroke(); };
const out = (pts, w, col, rim) => { seg(pts, w + 5, rim); seg(pts, w, col); };
function knee(a, b, L, dir = 1) { const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), 1, 2 * L - .01), h = Math.sqrt(L * L - d * d / 4); return [a[0] + dx / 2 + dir * dy / d * h, a[1] + dy / 2 - dir * dx / d * h]; }
const STAND = { hip: 110, lean: .02, head: 0, fF: [8, 0], fB: [-8, 0], aF: [.08, .18], aB: [-.06, .2] };
const KNEEL = { hip: 60, lean: .18, head: .12, fF: [38, 0], fB: [-52, 0], aF: [.9, .7], aB: [.75, .75] };
const SIT = { hip: 15, lean: -.02, head: .12, fF: [66, 0], fB: [54, 0], aF: [.75, .55], aB: [.7, .6] };
const face = (m, x) => ({ m, ...x });
function drawFace(m, t, lx, ly, tears) {
  const L = [3, -1], R = [17, -1], eye = (e, rx, ry, up = 0) => { g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(e[0], e[1], rx, ry, 0, 0, TAU); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#2a4fae'; g.beginPath(); g.arc(e[0] + lx * 2.6, e[1] + ly * 3, 4.3, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(e[0] + lx * 2.8, e[1] + ly * 3.2, 2.5, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(e[0] + lx * 2.6 - 1.4, e[1] + ly * 3 - 1.7, 1.3, 0, TAU); g.fill(); if (up) { g.fillStyle = up; g.fillRect(e[0] - 9, e[1] - 11, 18, m === 'tired' ? 10 : 7); } g.restore(); };
  const ln = (a, b, x, y, w = 2.8) => seg([[a, b], [x, y]], w, INK), arc = (x, y, r, a, b, w = 2.8) => { g.strokeStyle = INK; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
  const blink = (t % 3.1) < .11 && !['happy', 'cry'].includes(m);
  if (m === 'happy') { arc(L[0], 1, 5, Math.PI + .2, -.2); arc(R[0], 1, 5, Math.PI + .2, -.2); g.fillStyle = 'rgba(255,120,150,.35)'; [[-3, 8], [22, 8]].forEach(p => { g.beginPath(); g.ellipse(...p, 4, 2.6, 0, 0, TAU); g.fill(); }); }
  else if (m === 'cry') { ln(-2, -4, 6, 0); ln(6, 0, -2, 3); ln(22, -4, 14, 0); ln(14, 0, 22, 3); }
  else if (blink) { ln(L[0] - 5, 0, L[0] + 5, 0); ln(R[0] - 5, 0, R[0] + 5, 0); }
  else { const lid = m === 'tired' || m === 'sad' || m === 'blank' ? g._skin : 0; const k = m === 'shock' ? 1.2 : m === 'hope' ? 1.14 : 1; eye(L, 6.6 * k, 8 * k, lid); eye(R, 6.2 * k, 7.6 * k, lid); if (lid) { ln(L[0] - 6, m === 'tired' ? -2 : -5, L[0] + 6, m === 'tired' ? -2 : -5, 2.2); ln(R[0] - 6, m === 'tired' ? -2 : -5, R[0] + 6, m === 'tired' ? -2 : -5, 2.2); } }
  if (m === 'angry') { ln(-5, -14, 7, -9, 3.6); ln(24, -14, 13, -9, 3.6); } else if (['sad', 'cry', 'tired', 'worry'].includes(m)) { ln(-5, -10, 5, -14, 3); ln(24, -10, 15, -14, 3); } else if (m === 'shock') { ln(-4, -16, 5, -17, 3); ln(14, -17, 22, -16, 3); } else { ln(-4, -13, 6, -13.5, 2.6); ln(13, -13.5, 22, -13, 2.6); }
  const mo = .5 + .5 * Math.sin(t * 13);
  if (m === 'cry') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(10, 15, 6.5, 5 + 2.5 * mo, 0, 0, TAU); g.fill(); } else if (m === 'angry') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 15, 5.5, 2 + 3 * mo, 0, 0, TAU); g.fill(); }
  else if (m === 'talk') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 14, 4.5, 1.6 + 2.6 * mo, 0, 0, TAU); g.fill(); } else if (m === 'shock') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 16, 3.6, 4.6, 0, 0, TAU); g.fill(); }
  else if (m === 'happy' || m === 'smile') arc(10, 10, 6.5, .25, Math.PI - .25); else if (['sad', 'tired', 'worry'].includes(m)) { const q = tears ? Math.sin(t * 27) * .55 : 0; arc(11 + q, 19, 5.5 + q * .4, Math.PI + .35, -.35); } else if (m === 'gulp') { seg([[5, 15], [8, 13.5], [11, 15.5], [14, 13.5], [17, 15]], 2.6, INK); } else if (m === 'hope') { g.fillStyle = '#5b2036'; g.beginPath(); g.arc(10, 11, 6.5, 0, Math.PI); g.fill(); } else ln(7, 14, 15, 14);
  if (tears) [[L[0] - 3, 0], [R[0] + 3, .45]].forEach(([x, o]) => { const q = (t * (tears > 1 ? 1.7 : .55) + o) % 1; g.fillStyle = `rgba(130,205,255,${1 - q * .5})`; g.beginPath(); g.ellipse(x, 7 + q * 26, 2.6, 3.8, 0, 0, TAU); g.fill(); });
}
// returns world anchors (head, chest, hand, bag)
function person(o, t) {
  const p = o.pose, C = LOOK[o.look], s = o.s, F = o.f, hs = o.hs || 1, amp = o.amp || 0, ph = o.ph || 0;
  const fF = [...p.fF], fB = [...p.fB]; let hip = p.hip, aF = [...p.aF], aB = [...p.aB], lean = p.lean;
  if (amp > 0) { const st = (q) => [Math.cos(q) * 34, -Math.max(0, -Math.sin(q)) * 15]; const a = st(ph), b = st(ph + Math.PI); fF[0] = lerp(fF[0], a[0], amp); fF[1] = lerp(fF[1], a[1], amp); fB[0] = lerp(fB[0], b[0], amp); fB[1] = lerp(fB[1], b[1], amp); hip -= amp * (5 + 3 * Math.cos(ph * 2)); const sw = Math.cos(ph) * .55 * amp; if (!o.lockF) aF[0] -= sw; if (!o.lockB) aB[0] += sw; lean += .05 * amp; }
  hip += Math.sin(NOW * 2.1 + s * 9) * .7;
  const h = [0, -hip], n = [Math.sin(lean) * TOR, -hip - Math.cos(lean) * TOR], sh = [lerp(h[0], n[0], .9), lerp(h[1], n[1], .9)];
  const arm = ([a, b]) => { const e = [sh[0] + Math.sin(a) * ARM, sh[1] + Math.cos(a) * ARM]; return [sh, e, [e[0] + Math.sin(a + b) * ARM, e[1] + Math.cos(a + b) * ARM]]; };
  const A = arm(aF), B = arm(aB), R = HR * hs, hd = [n[0] + Math.sin(lean + p.head) * (R + 3), n[1] - Math.cos(lean + p.head) * (R + 1)];
  g.save(); g.translate(o.x, o.y || 0); g.globalAlpha *= o.a ?? 1;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 3, 46 * s, 5 * s, 0, 0, TAU); g.fill();
  g.scale(s * F, s);
  const leg = (f, col, bare) => { const an = [f[0], f[1] - 7]; out([h, knee(h, an, LEG), an], 14, col, C.rim); if (bare) { g.fillStyle = C.rim; g.beginPath(); g.roundRect(an[0] - 10, an[1] - 5, 33, 14, 7); g.fill(); g.fillStyle = C.skin; g.beginPath(); g.roundRect(an[0] - 8, an[1] - 3, 29, 10, 5); g.fill(); return; } g.fillStyle = C.rim; g.beginPath(); g.roundRect(an[0] - 11, an[1] - 5, 35, 15, 7); g.fill(); g.fillStyle = C.shoe; g.beginPath(); g.roundRect(an[0] - 9, an[1] - 3, 31, 10, 5); g.fill(); g.fillStyle = C.sole; g.fillRect(an[0] - 6, an[1] + 4, 25, 3); };
  out(B, 11.5, C.topD, C.rim); if (o.propB) { g.save(); g.translate(...B[2]); o.propB(); g.restore(); } leg(fB, C.legD);
  if (o.key) windKey(h, n, ...o.key);
  leg(fF, C.leg, o.bare);
  if (C.scarf) { const nx = Math.cos(lean), ny = Math.sin(lean); g.fillStyle = C.top; g.strokeStyle = C.rim; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(n[0] - 9 * nx, n[1] - 9 * ny); const hy = Math.min(h[1] + 24, -9); g.lineTo(h[0] - 15, hy); g.quadraticCurveTo(h[0], Math.min(hy + 7, -3), h[0] + 17, hy); g.lineTo(n[0] + 10 * nx, n[1] + 10 * ny); g.closePath(); g.fill(); g.stroke(); }
  else out([h, n], C.w || 20, C.top, C.rim);
  // head
  g.save(); g.translate(...hd); g.rotate((lean * .4 + p.head)); g.scale(hs, hs);
  if (C.scarf) { g.fillStyle = C.scarf; g.strokeStyle = C.rim; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-30, 4); g.bezierCurveTo(-36, -38, 30, -44, 31, -4); g.bezierCurveTo(32, 18, 22, 28, 20, 44); g.quadraticCurveTo(-4, 56, -26, 42); g.quadraticCurveTo(-24, 24, -30, 4); g.fill(); g.stroke(); g.fillStyle = C.skin; g.beginPath(); g.ellipse(6, -1, 22.5, 24, 0, 0, TAU); g.fill(); g.stroke(); }
  else { if (C.tail) { const w = Math.sin(NOW * 3 + o.x * .05) * .12; g.save(); g.translate(-24, -10); g.rotate(.5 + w + lean * .5); g.fillStyle = C.hair; g.strokeStyle = C.rim; g.lineWidth = 2.6; g.beginPath(); g.moveTo(4, -7); g.bezierCurveTo(-26, -16, -30, 18, -12, 34); g.bezierCurveTo(-8, 18, -2, 12, 6, 7); g.fill(); g.stroke(); g.restore(); }
    g.fillStyle = C.rim; g.beginPath(); g.arc(0, 0, HR + 2.4, 0, TAU); g.fill(); g.fillStyle = C.skin; g.beginPath(); g.arc(0, 0, HR, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.arc(-7, -9, 11, 0, TAU); g.fill();
    if (C.hair) { g.fillStyle = o.old && C.old ? C.old : C.hair; g.strokeStyle = C.rim; g.lineWidth = 2.2; g.beginPath(); g.arc(0, 0, HR + 1.5, Math.PI * (C.tail ? .98 : .88), -.42); g.quadraticCurveTo(12, C.tail ? -21 : -18, -6, -17); g.quadraticCurveTo(-18, -14, C.tail ? -20 : -19, C.tail ? -2 : 8); g.closePath(); g.fill(); g.stroke(); if (C.tail) { g.fillStyle = o.bow || '#cfd3dc'; g.beginPath(); g.arc(-25, -13, 5, 0, TAU); g.fill(); g.stroke(); } }
    if (o.phones) { g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(-2, 0, HR + 4, Math.PI * 1.03, -.9); g.stroke(); g.strokeStyle = '#59607a'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#59607a'; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.ellipse(-20, 4, 8, 12, 0, 0, TAU); g.fill(); g.stroke(); } }
  g._skin = C.skin; drawFace(o.mood || 'neutral', NOW + (o.x > 0 ? .7 : 0), o.lx ?? .5, o.ly ?? 0, o.tears || 0);
  if (C.specs) { g.strokeStyle = '#f4f7ff'; g.lineWidth = 2.2; [[2.4, 8.8], [18, 8]].forEach(([x, r]) => { g.beginPath(); g.arc(x, -1, r, 0, TAU); g.stroke(); }); seg([[-6.4, -2], [-22, -5]], 2.2, '#f4f7ff'); }
  if (o.lit) { const L = o.lit * (.8 + .12 * Math.sin(NOW * 9) + .08 * Math.sin(NOW * 23)); g.beginPath(); g.arc(0, 0, HR + 1, 0, TAU); g.clip(); const q = g.createRadialGradient(26, 24, 2, 26, 24, 58); q.addColorStop(0, `rgba(90,225,255,${.6 * L})`); q.addColorStop(1, 'rgba(90,225,255,0)'); g.fillStyle = q; g.fillRect(-40, -40, 80, 80); }
  g.restore();
  if (o.prop) { g.save(); g.translate(...A[2]); o.prop(); g.restore(); }
  out(A, 11.5, C.arm, C.rim); if (o.propTop) { g.save(); g.translate(...A[2]); o.propTop(); g.restore(); }
  g.restore();
  const w = q => [o.x + q[0] * s * F, (o.y || 0) + q[1] * s];
  return { head: w([hd[0], hd[1] - R - 6]), chest: w([n[0] + 14, n[1] + 22]), hand: w(A[2]), bag: w([-26, -hip - TOR * .75]), s };
}
function glow(x, y, r, rgb, a = 1) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(.25, `rgba(${rgb},${a * .45})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }

// ---------- timelines ----------
const KS = [[5, .56, 1.28], [10, .76, 1.12], [15, .95, 1.02]];  // age, body scale, head scale
const quick = q => q < .12 ? q * q / .24 / .94 : q > .9 ? 1 - (1 - q) * (1 - q) / .2 / .94 : (q - .06) / .89;
const T = {
  kid: t => track(t, -260, [[0, 1.5, 70], [10, 2.9, 806], [20.8, 2.8, 1415]], quick),
  mum: t => track(t, 290, [[9.9, 2.9, 1010], [20.6, 2.9, 1645]], quick),
};
const B = {
  kid: t => track(t, -260, [[0, 1.5, 70], [7.6, .65, 156], [10.1, 2.8, 806], [20.8, 2.8, 1436], [32.1, .7, 1428]], quick),
  mum: t => track(t, 290, [[9.9, 2.9, 1010], [20.6, 2.9, 1665], [32, 1.1, 1512]], quick),
};
const cross = (f, x) => { let t = 0; while (f(t) < x) t += .01; return t; };
const GROW = { T: [cross(T.kid, 600), cross(T.kid, 1225)], B: [cross(B.kid, 600), cross(B.kid, 1225)] };   // moments the child passes the 10 and 15 signs
const size = (t, G) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(KS[i][1], KS[i + 1][1], q), lerp(KS[i][2], KS[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; ['T', 'B'].forEach(p => ['kid', 'mum'].forEach(w => { const f = (p === 'T' ? T : B)[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w === 'kid' ? size(t, GROW[p])[0] : 1) * TAU / 136); } PH[p + w] = a; }));
const gait = (p, w, t, s) => { const f = (p === 'T' ? T : B)[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[p + w][Math.min(Math.floor(TOTAL * 120), Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys, v = 1) => { for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };

// ---------- props ----------
const WIND = [4.3, 8.9, 15.2, 19.3], STOP = 23.4, FREE = [9.0, 17.95, 31.2];   // top: each time mum fills the gap the key is wound; it stops for good before 15. bottom: a chalk drawing comes alive
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
const starPath = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
const pop = (t, a, d = .5) => t < a ? 0 : 1 + Math.pow(2, -8 * (t - a) / d) * -Math.cos((t - a) / d * 9);
const CARD = { T: ['#a39a90', '#857c73', '#bdb5ab'], B: ['#d6a064', '#b07c45', '#ecc08a'] };
function carton(x, w, h, p, open) { const [c0, c1, c2] = CARD[p]; if (open) { g.fillStyle = c1; ink(2.6); g.beginPath(); g.moveTo(x - w / 2, -h); g.lineTo(x - w / 2 - 15, -h - 12); g.lineTo(x - w / 2 + 12, -h - 13); g.lineTo(x - w / 2 + 20, -h); g.moveTo(x + w / 2, -h); g.lineTo(x + w / 2 + 15, -h - 12); g.lineTo(x + w / 2 - 12, -h - 13); g.lineTo(x + w / 2 - 20, -h); g.fill(); g.stroke(); } box(x - w / 2, -h, w, h, 3, c0); g.fillStyle = c2; g.fillRect(x - 6, -h + 1.5, 12, h * .3); }
// age 5: an empty box. In the bottom life it becomes a ship
const BX = 162;
function ship(t, front) {
  const go = pop(t, 8.45, .6), rock = t > 8.4 && t < 10 ? Math.sin(NOW * 5) * .05 : 0; g.save(); g.translate(BX, 0); g.rotate(rock);
  if (!front) { if (go > 0) { seg([[30, -40], [30, -40 - 96 * go]], 8, INK); seg([[30, -40], [30, -40 - 96 * go]], 3.6, '#ecc08a'); g.save(); g.translate(30, -132 * go); g.scale(go, go); g.fillStyle = '#fff6df'; ink(2.6); const w = Math.sin(NOW * 4) * 4; g.beginPath(); g.moveTo(3, 0); g.quadraticCurveTo(46 + w, 26, 3, 66); g.closePath(); g.fill(); g.stroke(); starPath(17, 32, 9); g.fillStyle = '#ff6b6b'; g.fill(); g.restore(); } }
  else { carton(0, 88, 46, 'B', false); if (go > 0) { g.save(); g.globalAlpha *= clamp(go); [-24, 0, 24].forEach(q => { g.fillStyle = '#5b9bff'; ink(2.2); g.beginPath(); g.arc(q, -22, 7.5, 0, TAU); g.fill(); g.stroke(); }); g.restore(); g.strokeStyle = '#8fc4ff'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 22; i++) g.lineTo(-66 + i * 6, -3 + Math.sin(i * .9 + NOW * 6) * 3); g.stroke(); } }
  g.restore();
}
// age 10: three boxes; in the bottom life they become a robot
function robot(x, t, p) {
  const m = (a, d = .6) => p === 'T' ? 0 : soft(clamp((t - a) / d)), arcUp = q => -34 * Math.sin(Math.PI * q), a = m(14.3), b = m(15.6), l = m(16.75), on = p === 'B' ? clamp((t - 17.75) / .15) : 0, C = CARD[p];
  const part = (x0, y0, x1, y1, q, w, h, f) => { g.save(); g.translate(lerp(x0, x1, q), lerp(y0, y1, q) + arcUp(q)); box(-w / 2, -h / 2, w, h, 4, C[0]); g.fillStyle = C[2]; if (q < .5) g.fillRect(-5, -h / 2 + 1.5, 10, h * .32); if (f) f(); g.restore(); };
  g.save(); g.translate(x, on ? -7 * Math.abs(Math.sin((t - 17.75) * 6)) * clamp(1 - (t - 17.75) / 2) : 0);
  if (a > .9) [-15, 15].forEach(q => box(q - 8, -19, 16, 19, 3, C[1]));
  if (l > 0) { const wv = on * (Math.sin(NOW * 7) * .35 + .5); [[-1, 1.0], [1, 1.0 + wv * 1.6]].forEach(([s, an]) => { const e = [s * 33 + s * Math.sin(an) * 30 * l, -64 + Math.cos(an) * 30 * l]; seg([[s * 30, -64], e], 13, INK); seg([[s * 30, -64], e], 7.5, '#dfe5f7'); }); }
  part(0, -28, 0, -47, a, 64, 56, a > .9 ? () => { box(-17, -8, 34, 20, 3, '#5b9bff', 2); [-9, 0, 9].forEach((q, i) => { g.fillStyle = on ? ['#ffe08a', '#7de0b0', '#ff8a8a'][i] : '#33406e'; g.beginPath(); g.arc(q, 2, 3.2, 0, TAU); g.fill(); }); } : 0);
  part(52, -20, 0, -96, b, 50, 40, b > .9 ? () => { [-11, 11].forEach(q => { if (on) glow(q, -2, 20, '255,225,120', .7); g.fillStyle = on ? '#fff3b0' : '#33406e'; ink(2); g.beginPath(); g.arc(q, -2, 6.5, 0, TAU); g.fill(); g.stroke(); }); if (on) { g.beginPath(); g.arc(0, 5, 8, .3, Math.PI - .3); ink(2.4); g.stroke(); } } : 0);
  if (l > 0) { seg([[0, -116], [0, -116 - 15 * l]], 4, INK); g.fillStyle = on ? '#ff6b6b' : '#8a5a5a'; ink(2); g.beginPath(); g.arc(0, -118 - 15 * l, 5, 0, TAU); g.fill(); g.stroke(); }
  g.restore();
}
// age 15: cardboard sheets and sticks; in the bottom life they become a bird that really flies
const SX = 1546;
function sheets(x, p, k = 1) { const C = CARD[p]; for (let i = 0; i < 3; i++) if (i < 3 * k) { g.save(); g.translate(x + (i - 1) * 5, -4 - i * 8); g.rotate((i - 1) * .04); box(-44, -4, 88, 8, 2, C[i % 2 ? 2 : 0], 2.2); g.restore(); } seg([[x - 34, -30], [x + 40, -36]], 6.5, INK); seg([[x - 34, -30], [x + 40, -36]], 2.8, C[2]); }
const FLY = 30.9;
const birdAt = t => { const u = soft(clamp((t - FLY) / 1.5)); return [SX + 78 * u + 8 * u * Math.sin(NOW * 1.3), lerp(-66, -222, u) + 6 * u * Math.sin(NOW * 2.2)]; };
function bird(t) {
  if (t < 24.6) return; const b = pop(t, 24.6, .5), w1 = pop(t, 26.6, .5), w2 = pop(t, 28.5, .5), hd = pop(t, 29.5, .5), fl = t > 30.4 ? Math.sin(NOW * 8) * .55 : Math.sin(NOW * 2) * .05, [x, y] = birdAt(t);
  if (t < FLY + .1) { seg([[SX - 20, 0], [SX, -56], [SX + 20, 0]], 8, INK); seg([[SX - 20, 0], [SX, -56], [SX + 20, 0]], 3.6, '#dfe5f7'); }
  if (t > FLY - .2) glow(x, y, 80, '255,205,110', .35 * clamp((t - FLY + .2) / .5));
  const wing = (k, col, s) => { if (k <= 0) return; g.save(); g.translate(0, -4); g.scale(k, k * (s + fl * (s > 0 ? 1.2 : 1))); g.fillStyle = col; ink(2.4); g.beginPath(); g.moveTo(-14, 0); g.lineTo(-34, -52); g.lineTo(-12, -44); g.lineTo(0, -58); g.lineTo(12, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); };
  g.save(); g.translate(x, y); g.scale(-b * .9, b * .9); wing(w2, '#b07c45', .8); g.fillStyle = '#d6a064'; ink(2.6); g.beginPath(); g.moveTo(-54, -10); g.lineTo(-26, -4); g.quadraticCurveTo(0, -16, 30, -8); g.lineTo(30, 6); g.quadraticCurveTo(0, 18, -26, 5); g.lineTo(-54, 12); g.closePath(); g.fill(); g.stroke();
  if (hd > 0) { g.save(); g.translate(36, -8); g.scale(hd, hd); g.fillStyle = '#ffcf5e'; ink(2); g.beginPath(); g.moveTo(9, -5); g.lineTo(26, 1); g.lineTo(9, 6); g.fill(); g.stroke(); box(-12, -13, 25, 24, 6, '#ecc08a'); g.fillStyle = INK; g.beginPath(); g.arc(3, -3, 2.8, 0, TAU); g.fill(); g.restore(); } wing(w1, '#ff8a5c', 1); g.restore();
}
// toys mum throws in to fill the quiet: they amuse for a moment, then stop
function toys(t) {
  const c0 = soft(clamp((t - 3.7) / .6)); if (t > 3.7) { const run = clamp((t - 4.3) / .3) * clamp((5.9 - t) / .9), x = lerp(236, 112, c0) + Math.sin((t - 4.3) * 7) * 13 * run; g.save(); g.translate(x, lerp(-84, 0, c0) - 34 * Math.sin(Math.PI * c0)); box(-11, -25, 21, 12, 4, '#9fb0c8', 2.2); box(-21, -16, 42, 12, 4, '#b98088', 2.2); [-11, 11].forEach(q => { g.fillStyle = '#33363f'; ink(2); g.beginPath(); g.arc(q, -5, 5.5, 0, TAU); g.fill(); g.stroke(); }); g.restore(); }
  const b0 = soft(clamp((t - 8.5) / .5)); if (t > 8.5) { g.save(); g.translate(lerp(238, 208 - 6, b0), lerp(-90, -13, b0) - 26 * Math.abs(Math.sin(Math.PI * clamp((t - 8.5) / 1.3) * 2)) * clamp((9.8 - t) / 1.3)); g.fillStyle = '#b9a987'; ink(2.4); g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 13, .4, 2.2); g.moveTo(-12, -4); g.quadraticCurveTo(0, 4, 12, -5); g.stroke(); g.restore(); }
}
const planner = () => { g.save(); g.translate(8, -14); g.rotate(-.05); box(-30, -38, 60, 74, 4, '#d9dde8', 2.8); g.fillStyle = '#9a6a72'; g.fillRect(-28.5, -36, 57, 13); for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) { g.fillStyle = ['#a8858a', '#8f9ab8', '#b3a587', '#8fa39a'][(r * 3 + q) % 4]; g.fillRect(-26 + q * 13.3, -19 + r * 13, 11.5, 11); } g.restore(); };
// ---------- symbol, top: a wind-up key on his back, bigger at every age ----------
const keyTurn = t => WIND.reduce((v, a) => { const q = t - a; return q > 0 ? v + 14 * (1 - Math.exp(-q * 1.3)) : v; }, 0), wound = t => WIND.reduce((v, a) => Math.max(v, t > a ? Math.exp(-(t - a) * .9) : 0), 0);
function windKey(h, n, k, a, lit) { // drawn in body space, behind the torso
  const x = lerp(h[0], n[0], .62) - 8, y = lerp(h[1], n[1], .62), q = Math.cos(a), sy = (Math.abs(q) < .16 ? .16 * (q < 0 ? -1 : 1) : q); g.save(); g.translate(x, y); g.scale(k, k); glow(-34, 0, 62, '255,80,70', .18 + .4 * lit);
  seg([[4, 0], [-34, 0]], 13, INK); seg([[4, 0], [-34, 0]], 7.5, '#9a3a36'); g.translate(-40, 0); g.scale(1, sy); [-1, 1].forEach(s => { g.fillStyle = q > 0 === s > 0 ? '#e2453c' : '#c23a33'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(0, s * 23, 15, 21, 0, 0, TAU); g.closePath(); g.moveTo(6, s * 25); g.ellipse(0, s * 25, 6, 9, 0, 0, TAU, true); g.closePath(); g.fill('evenodd'); g.stroke(); }); g.restore(); g.save(); g.translate(x - 40 * k, y); g.fillStyle = '#f07a6e'; ink(2.4); g.beginPath(); g.arc(0, 0, 7 * k, 0, TAU); g.fill(); g.stroke(); g.restore();
}
// ---------- symbol, bottom: chalk drawings come alive in the sky, one for each thing he makes ----------
function chalk(pts, w = 3) { [[8, 'rgba(255,205,110,.22)'], [w, '#fff3cf']].forEach(([lw, c]) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; pts.forEach(p => { g.beginPath(); if (typeof p === 'function') p(); else p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); }); }); }
const DOOD = [
  [84, 704, .9, () => [[[-34, 4], [-22, 22], [24, 22], [36, 4], [-34, 4]], [[0, 4], [0, -38]], () => { g.moveTo(0, -38); g.quadraticCurveTo(30, -20, 2, -4); }, () => { for (let i = 0; i < 20; i++) g.lineTo(-48 + i * 5, 31 + Math.sin(i * .9 + NOW * 5) * 3.5); }]],
  [186, 688, .95, () => [() => g.roundRect(-20, -8, 40, 32, 4), () => g.roundRect(-15, -36, 30, 23, 4), [[-20, 0], [-34, 12]], [[20, 0], [36, -12 + 8 * Math.sin(NOW * 6)]], [[-9, 24], [-9, 34]], [[9, 24], [9, 34]], [[0, -36], [0, -45]], () => g.arc(-6, -26, 2, 0, TAU), () => g.arc(6, -26, 2, 0, TAU)]],
  [592, 806, 1.05, () => [() => { g.moveTo(-46, 0); g.bezierCurveTo(-46, -34, 20, -34, 42, -2); g.bezierCurveTo(48, 2, 56, -4, 58, -18); g.moveTo(42, -2); g.bezierCurveTo(52, 6, 62, 2, 68, -6); g.moveTo(42, 2); g.bezierCurveTo(10, 28, -44, 26, -46, 0); }, () => g.arc(-28, -4, 2.2, 0, TAU), () => { const q = Math.sin(NOW * 4) * 10; g.moveTo(-6, 6); g.quadraticCurveTo(4, 30 + q, 20, 28 + q); g.quadraticCurveTo(18, 14, 8, 5); }, () => { g.moveTo(-14, -30); g.quadraticCurveTo(-16, -44, -26, -44); g.moveTo(-14, -30); g.quadraticCurveTo(-12, -44, -2, -44); }]],
];
function doodles(t, a, from) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; DOOD.forEach(([x, y, s, f], i) => { const q = clamp((t - FREE[i]) / 1.1); if (q <= 0) return; const e = soft(q), hit = Math.exp(-Math.max(0, t - FREE[i] - 1.1) * 2.5), X = lerp(from[0], x, e) + 7 * Math.sin(NOW * .9 + i * 2), Y = lerp(from[1], y, e) - 30 * Math.sin(Math.PI * e) + 5 * Math.sin(NOW * 1.7 + i), k = s * lerp(.15, 1, e) * (1 + .12 * hit * (q >= 1 ? 1 : 0)); glow(X, Y, 78 * k, '255,205,110', .16 + .3 * hit); g.save(); g.translate(X, Y); g.scale(k, k); g.rotate(Math.sin(NOW * 1.4 + i) * .05); chalk(f()); g.restore();
    for (let j = 0; j < 7; j++) { const u = (NOW * .4 + j / 7) % 1, an = j * 2.4 + i; g.fillStyle = `rgba(255,235,170,${.7 * (1 - u) * e})`; g.beginPath(); g.arc(X + Math.cos(an) * (28 + 34 * u), Y + Math.sin(an) * (20 + 22 * u), 1.7, 0, TAU); g.fill(); } }); g.restore();
}

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Bosanlah, mak.', 1.9, 3.0); say('Bkid', 'Bosanlah, mak.', 1.9, 3.0);
say('Tmum', 'Nah, mainan baru!', 3.3, 4.6); say('Bmum', 'Bosan pun tak apa.', 4.7, 5.9);
say('Tkid', 'Bosan lagi...', 5.95, 6.95); say('Bkid', 'Kotak ni... jadi kapal!', 7.75, 9.15, { dx: -70 });
say('Tmum', 'Nah, satu lagi!', 8.6, 9.8);
say('Tkid', 'Tak ada apa nak buat.', 12.9, 14.0); say('Bkid', 'Tak ada apa nak buat.', 12.9, 14.0);
say('Tmum', 'Mak dah isi jadual!', 14.3, 15.6); say('Bmum', 'Nanti datanglah idea.', 15.7, 16.95);
say('Bkid', 'Robot! Saya buat sendiri!', 17.95, 19.15); say('Tkid', 'Lepas ni apa, mak?', 19.2, 20.4);
say('Tkid', 'Saya nak buat apa?', 23.7, 24.9); say('Bmum', 'Bosan lagi?', 24.9, 25.7);
say('Tmum', 'Cubalah fikir sendiri.', 25.6, 26.75); say('Bkid', 'Taklah. Ada idea!', 26.7, 27.75);
say('Tkid', 'Saya tak tahu caranya.', 28.0, 29.6);
say('Bkid', 'Mak, tengok! Dia terbang!', 31.7, 33.4);
const TALK = { ...STAND, lean: .05, aF: [.75, .75] }, POINT = { ...STAND, lean: .1, head: .03, aF: [1.0, .4], aB: [-.2, .4] }, GIVE = { ...STAND, lean: .12, head: .05, aF: [1.2, .15], aB: [.9, .3] }, SHY = { ...STAND, lean: .05, head: .18, aF: [.12, .15], aB: [-.02, .15] }, YAY = { ...STAND, lean: -.05, aF: [1.95, .15], aB: [-2.05, -.15] }, HUG = { ...STAND, lean: .1, head: .06, aF: [1.05, .1], aB: [.9, .2] };
const WATCH = { ...STAND, lean: .04, head: .12, aF: [.35, 1.9], aB: [-.1, .3] }, LOW = { ...STAND, hip: 88, lean: .38, head: .1, fF: [20, 0], fB: [-22, 0], aF: [.95, .2], aB: [.8, .3] }, FIX = { ...KNEEL, lean: .24, aF: [.85, .45], aB: [.65, .6] }, SITW = { ...SIT, aF: [.55, .9], aB: [-.5, -.1] }, FIT = { ...STAND, lean: .12, aF: [1.5, .1], aB: [1.2, .2] }, UP = { ...STAND, lean: .1, head: -.12, aF: [2, .1], aB: [1.8, .2] }, THINK = { ...STAND, lean: .02, head: -.06, aF: [.5, .5], aB: [-.06, .2] }, DOLL = { ...STAND, lean: .03, head: .1, aF: [.1, .06], aB: [-.1, .06] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
const hop = (t, a) => t > a && t < a + .75 ? -18 * Math.abs(Math.sin((t - a) / .375 * Math.PI)) : 0;
const busy = (o, r) => ({ ...o, aF: [o.aF[0] + r, o.aF[1] - r * .8], aB: [o.aB[0] - r * .8, o.aB[1] + r * .6] });
const FM = [[1.6, -1], [9.7, 1], [12.85, -1], [20.6, 1], [23.4, -1]];
function topScene(t, A) {
  const [s, hs] = size(t, GROW.T); signs(t, GROW.T); carton(BX, 88, 46, 'T', true); robot(900, t, 'T'); sheets(SX, 'T');
  const mum = { x: T.mum(t), s: 1, look: 'gMum', ...gait('T', 'mum', t, 1), f: flip(t, FM) };
  mum.pose = track(t, STAND, [[3.0, .4, GIVE], [4.6, .5, STAND], [8.1, .3, GIVE], [9.4, .4, STAND], [13.9, .4, POINT], [16.4, .8, { ...POINT, aF: [.7, .6] }], [20.4, .4, { ...STAND, aF: [.3, .9] }], [25.4, .4, TALK], [26.9, .5, STAND], [30.8, .8, { ...STAND, head: .1, aF: [.6, 1.9] }]]);
  if (t > 13.9 && t < 22) mum.propTop = planner;
  mum.mood = last(t, 'smile', [[3.3, 'talk'], [4.6, 'happy'], [6, 'neutral'], [8.6, 'talk'], [9.8, 'smile'], [14.3, 'talk'], [15.6, 'smile'], [19.6, 'neutral'], [25.6, 'talk'], [26.75, 'neutral'], [28.3, 'worry'], [29.8, 'shock'], [31.4, 'sad']]); mum.lx = .7; mum.ly = last(t, 0, [[1.6, .4], [9.7, 0], [12.9, .3], [20.4, 0]]);
  const w = wound(t) * (t < STOP ? 1 : 0), kid = { x: T.kid(t), s, hs, look: 'gKid', ...gait('T', 'kid', t, s), f: 1, key: [lerp(lerp(.95, 1.05, prog(t, GROW.T[0], .5)), 1.32, prog(t, GROW.T[1], .5)), keyTurn(t), w] };
  kid.y = -5 * w * Math.abs(Math.sin(NOW * 11)) * (kid.amp > .2 || t > 6.2 && t < 8.8 ? 0 : 1);
  kid.pose = track(t, STAND, [[1.7, .4, SHY], [4.2, .3, LOW], [5.6, .5, DOLL], [9.0, .3, { ...DOLL, aF: [.5, .5] }], [9.9, .3, DOLL], [12.8, .3, SHY], [15.2, .3, DOLL], [23.6, .4, { ...DOLL, head: 0 }], [25, .5, DOLL], [27.9, .4, { ...DOLL, head: .02 }], [30, .6, { ...DOLL, head: .15 }]]);
  if (t > 4.3 && t < 5.5) kid.pose = busy(kid.pose, Math.sin(NOW * 12) * .2);
  kid.mood = last(t, 'smile', [[1.7, 'blank'], [1.9, 'talk'], [3, 'blank'], [3.7, 'hope'], [4.3, 'happy'], [5.4, 'neutral'], [5.95, 'sad'], [8.6, 'shock'], [9.1, 'blank'], [12.9, 'talk'], [14, 'blank'], [14.7, 'shock'], [15.5, 'worry'], [16.6, 'tired'], [19.2, 'talk'], [20.4, 'tired'], [23.7, 'talk'], [24.9, 'tired'], [25.8, 'worry'], [28, 'talk'], [29.6, 'sad']]);
  kid.lx = .7; kid.ly = last(t, 0, [[1.7, .4], [2, 0], [4.1, .5], [5.9, .2], [9.8, .2], [14.6, 0], [16, .4], [19.2, 0], [20.6, .4], [23.7, 0], [25, .4], [28, 0], [30, .5]]); kid.tears = t > 33.4 ? 1 : 0;
  A.Tmum = person(mum, t); A.Tkid = person(kid, t); toys(t);
}
function botScene(t, A) {
  const [s, hs] = size(t, GROW.B); signs(t, GROW.B); ship(t, false); robot(900, t, 'B'); if (t < 29) sheets(1610, 'B', 1 - prog(t, 24.6, 4)); bird(t);
  const mum = { x: B.mum(t), s: 1, look: 'bMum', ...gait('B', 'mum', t, 1), f: flip(t, FM) };
  mum.pose = track(t, STAND, [[3.2, .6, KNEEL], [4.6, .3, { ...KNEEL, aF: [1.1, .5] }], [5.9, .4, KNEEL], [9.2, .5, STAND], [14, .7, SITW], [19.5, .6, STAND], [24.8, .4, TALK], [25.9, .5, STAND], [31, .4, { ...YAY, aF: [1.9, .15], aB: [-.2, .3] }], [32, .6, HUG]]);
  mum.mood = last(t, 'smile', [[4.7, 'talk'], [5.9, 'smile'], [8.6, 'happy'], [10.4, 'smile'], [15.7, 'talk'], [16.95, 'smile'], [18, 'happy'], [20.2, 'smile'], [24.9, 'talk'], [25.7, 'smile'], [31, 'happy']]); mum.lx = .7; mum.ly = last(t, 0, [[1.6, .4], [3.6, 0], [9.7, 0], [24, .1], [31, -.3], [32.2, 0]]);
  const inBox = soft(clamp((t - 8.1) / .2)) * (1 - soft(clamp((t - 10.1) / .25))), kid = { x: B.kid(t), y: hop(t, 7.95) * 1.6 + hop(t, 10) + hop(t, 18.3) * .7 - 6 * inBox, s, hs, look: 'bKid', ...gait('B', 'kid', t, s), f: 1 };
  kid.pose = track(t, STAND, [[1.7, .4, SHY], [5.6, .5, THINK], [7.6, .3, STAND], [8.5, .3, YAY], [9.7, .3, STAND], [12.8, .3, SHY], [14.1, .4, LOW], [15.2, .4, FIT], [16.4, .3, LOW], [17.2, .4, FIT], [17.95, .3, YAY], [19.3, .4, STAND], [23.7, .4, { ...THINK, head: .05 }], [24.5, .4, FIT], [26.6, .4, THINK], [27.7, .4, FIT], [30.6, .35, UP], [32, .7, HUG]]);
  if ((t > 14.2 && t < 17.8) || (t > 27.9 && t < 30.4)) kid.pose = busy(kid.pose, Math.sin(NOW * 8) * .12);
  kid.mood = last(t, 'smile', [[1.7, 'blank'], [1.9, 'talk'], [3, 'blank'], [4.9, 'neutral'], [6.5, 'smile'], [7.0, 'hope'], [8.6, 'happy'], [10.3, 'smile'], [12.7, 'blank'], [12.9, 'talk'], [14, 'neutral'], [15.3, 'smile'], [17.2, 'hope'], [18.0, 'happy'], [20.3, 'smile'], [23.6, 'neutral'], [25.5, 'smile'], [26.7, 'hope'], [27.9, 'smile'], [30.6, 'hope'], [31.7, 'talk'], [33.4, 'happy']]);
  kid.lx = .7; kid.ly = last(t, 0, [[1.7, .4], [2, 0], [5.6, .4], [8.4, 0], [12.9, 0], [14.1, .4], [18, 0], [24, .4], [26.6, 0], [28, .3], [30.7, -.5], [32.4, 0]]);
  A.Bmum = person(mum, t); A.Bkid = person(kid, t); ship(t, true);
  if (t > FLY) { const [x, y] = birdAt(t), h = A.Bkid.hand; g.strokeStyle = 'rgba(255,243,207,.8)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(...h); g.quadraticCurveTo((h[0] + x) / 2 + 14, (h[1] + y) / 2 + 16, x, y + 8); g.stroke(); }
}

// ---------- panels ----------
const CAM = t => track(t, 90, [[0, 2, 165], [9.8, 3.1, 880], [20.6, 3, 1525]]), ZOOM = t => track(t, 1, [[0, 2, 1.1], [9.8, 1.2, 1], [12.6, 1.2, 1.1], [20.6, 1.2, 1], [23.2, 1.4, 1.1]]);
const PT = { y0: 0, G: G1, moonY: 178, cam: CAM, z: ZOOM };
const PB = { y0: MID, G: G2, moonY: 712, cam: CAM, z: ZOOM };
function bubble(b, t, A, P, V) {
  if (t < b.a || t > b.b + .15) return; const an = A[b.who], [sx, sy0] = V(an.top || an.head), sy = sy0 - 12, k = t < b.b ? 1 + Math.pow(2, -9 * clamp((t - b.a) / .4)) * -Math.cos((t - b.a) * 17) : 1 - (t - b.b) / .15;
  g.save(); g.font = '600 25px Poppins'; const w = g.measureText(b.txt).width + 34, h = 48, x = clamp(sx + (b.dx || 0), w / 2 + 22, W - w / 2 - 22), y = Math.max(P.y0 + (P.y0 ? 40 : 150), sy - h / 2 - 8 - (b.up || 0));
  g.translate(sx, sy); g.scale(k, k); g.translate(-sx, -sy); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 14; g.fillStyle = '#f5f8ff'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 12); g.fill(); g.shadowBlur = 0; g.beginPath(); const tx = clamp(sx, x - w / 2 + 24, x + w / 2 - 24); g.moveTo(tx - 10, y + h / 2 - 2); g.lineTo(lerp(tx, sx, .4), y + h / 2 + 13); g.lineTo(tx + 10, y + h / 2 - 2); g.fill();
  g.fillStyle = P === PT ? '#39435f' : '#1d5be0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.txt, x, y + 2); g.restore();
}
// what each close-up frames: centre in world units and head radius on screen
const mid = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const headC = q => [q.head[0], q.head[1] + 34 * q.s];
const FOCUS = {
  T: [A => [headC(A.Tkid), 92], A => [headC(A.Tkid), 92], A => [headC(A.Tkid), 90], A => [headC(A.Tkid), 90]],
  B: [A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 90], A => [mid(headC(A.Bkid), headC(A.Bmum), .5), 64]],
};
function panel(P, scene, now) {
  const top = P === PT, t = warp(top ? WARP_T : WARP_B, now), cam = P.cam(t), z0 = P.z(t); let A = {};
  g.save(); g.beginPath(); g.rect(0, P.y0, W, top ? MID : H - MID); g.clip();
  const hit = top ? WIND.reduce((v, a, i) => v + (t > a ? Math.exp(-(t - a) * 8) * (.2 + .06 * i) : 0), 0) : 0; g.translate(0, Math.sin(now * 90) * 5 * hit);
  // camera: wide framing, pushed in to a face during a close-up
  let k = 0, z = z0, ox = W / 2 - cam * z0, oy = P.G; const n = CLOSE.findIndex(q => now > q[0] && now < q[3]);
  if (n >= 0) {
    const q = CLOSE[n]; k = Math.min(prog(now, q[0], q[1] - q[0]), 1 - prog(now, q[2], q[3] - q[2]));
    g.save(); g.beginPath(); g.rect(0, 0, 0, 0); g.clip(); scene(t, A); g.restore();          // dry run, only to find the heads
    const [F, R] = FOCUS[top ? 'T' : 'B'][n](A), hr = HR * size(t, top ? GROW.T : GROW.B).reduce((a, b) => a * b), z1 = R / hr * (1 + .05 * clamp((now - q[1]) / (q[2] - q[1])));
    z = z0 * Math.pow(z1 / z0, k); const px = lerp(W / 2 + (F[0] - cam) * z0, W / 2, k), py = lerp(P.G + F[1] * z0, top ? 345 : 805, k); ox = px - F[0] * z; oy = py - F[1] * z; A = {};
  }
  const V = p => [ox + p[0] * z, oy + p[1] * z];
  // background drifts less than the figures and falls out of focus
  g.save(); if (k > 0) { const m = 1 + .45 * k, sh = (oy - P.G) * .3; g.translate(W / 2, P.G + sh); g.scale(m, m); g.translate(-W / 2, -P.G); }
  if (k > .05) { const back = g; g = soft1.getContext('2d'); g.setTransform(.5, 0, 0, .5, 0, 0); g.clearRect(0, 0, W, H); sky(P, t, cam, z); g = back; const q = soft2.getContext('2d'); q.clearRect(0, 0, W, H); q.filter = `blur(${2.4 * k}px)`; q.drawImage(soft1, 0, 0); q.filter = 'none'; g.drawImage(soft2, 0, (P.y0 + 6) / 2, W / 2, (P.G + 30 - P.y0) / 2, 0, P.y0 + 6, W, P.G + 30 - P.y0); }
  else sky(P, t, cam, z); if (!top) doodles(t, 1 - k * 1.4, [ox + B.kid(t) * z, oy - 110 * z]); if (k > 0) { g.fillStyle = '#10143a'; g.fillRect(-20, P.G - 4, W + 40, 900); g.fillStyle = `rgba(7,11,32,${k})`; g.fillRect(-20, P.G - 1200, W + 40, 1200 - (P.G - P.y0)); }
  g.restore();
  if (!top) { const w = prog(t, 8.7, 1) * .05 + prog(t, 30.6, 2) * .08 + k * (n > 0 ? .16 : 0), cy = k ? lerp(G2 - 120, 800, k) : G2 - 120; const gr = g.createRadialGradient(W / 2, cy, 30, W / 2, cy, 420); gr.addColorStop(0, `rgba(255,190,100,${w * 1.6})`); gr.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = gr; g.fillRect(0, MID, W, 680); }
  g.save(); g.translate(ox, oy); g.scale(z, z); ground(P, -ox / z, (W - ox) / z);
  const mood = top ? prog(t, 4.1, 1) * .06 + prog(t, 14.6, 1) * .08 + prog(t, 25.9, 2) * .1 : 0;
  scene(t, A); g.restore();
  if (top) { g.fillStyle = `rgba(4,6,18,${mood * (1 - .6 * k)})`; g.fillRect(0, 0, W, MID); }
  if (k > 0) { // soft vignette pulls the eye to the face; darker floor keeps the handle readable
    const cy = top ? 345 : 805, v = g.createRadialGradient(W / 2, cy, 170, W / 2, cy, 470); v.addColorStop(0, 'rgba(3,5,18,0)'); v.addColorStop(1, `rgba(3,5,18,${.62 * k})`); g.fillStyle = v; g.fillRect(0, P.y0, W, 700);
    if (!top) { const b = g.createLinearGradient(0, 930, 0, 1010); b.addColorStop(0, 'rgba(6,9,26,0)'); b.addColorStop(1, `rgba(6,9,26,${.94 * k})`); g.fillStyle = b; g.fillRect(0, 930, W, 350); }
  }
  bubbles.filter(b => b.who[0] === (top ? 'T' : 'B')).forEach(b => bubble(b, t, A, P, V));
  g.restore();
}
function ctext(s, y, size, col, a, wt = 800, max = 650) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${wt} ${size}px Poppins`; const w = g.measureText(s).width; if (w > max) g.font = `${wt} ${size * max / w}px Poppins`; g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 12; g.fillText(s, W / 2, y); g.restore(); }
window.TOTAL = TOTAL;
window.render = function (t) {
  g.setTransform(1.5, 0, 0, 1.5, 0, 0); g.clearRect(0, 0, W, H); g.filter = 'none';
  NOW = t; panel(PT, topScene, t); panel(PB, botScene, t);
  let gr = g.createLinearGradient(0, MID - 26, 0, MID + 26); gr.addColorStop(0, 'rgba(3,5,16,0)'); gr.addColorStop(.5, 'rgba(3,5,16,.95)'); gr.addColorStop(1, 'rgba(3,5,16,0)'); g.fillStyle = gr; g.fillRect(0, MID - 26, W, 52);
  const e = prog(t, END, .8);
  if (e > 0) { const q1 = soft1.getContext('2d'), q2 = soft2.getContext('2d'); q1.setTransform(1, 0, 0, 1, 0, 0); q1.clearRect(0, 0, W, H); q1.drawImage(c, 0, 0, W / 2, H / 2); q2.clearRect(0, 0, W, H); q2.filter = `blur(${3.7 * e}px)`; q2.drawImage(soft1, 0, 0); q2.filter = 'none'; g.save(); g.globalAlpha = clamp(e * 4); g.drawImage(soft2, 0, 0, W, H); g.restore(); g.fillStyle = `rgba(5,8,24,${.5 * e})`; g.fillRect(0, 0, W, H); }
  const on = (a) => clamp((t - a) / .45);
  ctext(TXT.endTop[0], 330, 36, '#fff', on(END + .5)); ctext(TXT.endTop[1], 378, 36, '#9aa6c8', on(END + 1.3));
  ctext(TXT.endBot[0], 700, 36, '#fff', on(END + 2.2)); ctext(TXT.endBot[1], 748, 36, '#5b9bff', on(END + 3));
  ctext(TXT.note[0], 832, 22, '#e9ecf7', on(END + 3.8), 600); ctext(TXT.note[1], 862, 22, '#e9ecf7', on(END + 3.8), 600); ctext(TXT.ref, 898, 18, '#f5c86b', on(END + 3.8), 600);
  ctext(TXT.handle, 1012, 25, '#e6ebfa', .92, 800); ctext(TXT.follow, 1044, 18, '#8fb0f5', .92, 600);
};
document.fonts.load('800 30px Poppins').then(() => document.fonts.load('600 19px Poppins')).then(() => { render(0); window.READY = true; });