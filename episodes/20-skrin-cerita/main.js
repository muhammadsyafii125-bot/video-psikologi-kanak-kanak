// Episode 20: Skrin vs Cerita (a screen at bedtime vs a story at bedtime). "Journey" style (see episode 04), a father and daughter at 5, 10 and 15.
// The same three nights in both lives: not sleepy yet, missing grandma, a power cut. Top: an owl with screen-blue eyes lands on her bed and grows every night.
// Bottom: a pop-up book (Sang Kancil) opens into a bigger paper world each time, until she falls asleep beside it.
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
  endTop: ['SETIAP MALAM DITEMANI SKRIN.', 'MATANYA LUPA CARA UNTUK LENA.'], endBot: ['SETIAP MALAM DITEMANI CERITA.', 'DIA LENA DENGAN RASA DISAYANGI.'],
  note: ['Kajian 4,274 kanak-kanak: rutin membaca, bercerita atau menyanyi', 'sebelum tidur berkait dengan tidur lebih lama dan skor lisan lebih baik'], ref: 'Hale et al. (2011) · Journal of Family Psychology',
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
  gDad: { skin: '#b9bec9', top: '#8b909e', topD: '#6d7281', leg: '#777c8b', legD: '#5b606e', arm: '#a4a9b6', shoe: '#33363f', sole: '#cfd3dc', w: 27, hair: '#4a4f5c', old: '#9aa0ae', rim: INK },
  gKid: { skin: '#e6e9f0', top: '#b3b8c4', topD: '#8f95a3', leg: '#9da2b0', legD: '#7b808e', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', tail: 1, hair: '#7a8090', rim: INK },
  bDad: { skin: '#6fa6ff', top: '#141a30', topD: '#0c1020', leg: '#10152a', legD: '#090c1a', arm: '#2f7bff', shoe: '#05070f', sole: '#ffffff', w: 27, hair: '#1a3f9e', old: '#9db8f0', rim: '#4c6bc4' },
  bKid: { skin: '#8dbcff', top: '#18203c', topD: '#0f1428', leg: '#141a33', legD: '#0c1022', arm: '#6ea8ff', shoe: '#ff5a5f', sole: '#ffffff', tail: 1, hair: '#2a5fd6', rim: '#5877cf' },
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
  const blink = (t % 3.1) < .11 && !['happy', 'cry', 'sleep'].includes(m);
  if (m === 'happy') { arc(L[0], 1, 5, Math.PI + .2, -.2); arc(R[0], 1, 5, Math.PI + .2, -.2); g.fillStyle = 'rgba(255,120,150,.35)'; [[-3, 8], [22, 8]].forEach(p => { g.beginPath(); g.ellipse(...p, 4, 2.6, 0, 0, TAU); g.fill(); }); }
  else if (m === 'sleep') { arc(L[0], -3, 6, .25, Math.PI - .25); arc(R[0], -3, 6, .25, Math.PI - .25); g.fillStyle = 'rgba(255,120,150,.35)'; [[-3, 9], [22, 9]].forEach(p => { g.beginPath(); g.ellipse(...p, 4, 2.6, 0, 0, TAU); g.fill(); }); }
  else if (m === 'cry') { ln(-2, -4, 6, 0); ln(6, 0, -2, 3); ln(22, -4, 14, 0); ln(14, 0, 22, 3); }
  else if (blink) { ln(L[0] - 5, 0, L[0] + 5, 0); ln(R[0] - 5, 0, R[0] + 5, 0); }
  else { const lid = m === 'tired' || m === 'sad' || m === 'blank' ? g._skin : 0; const k = m === 'shock' ? 1.2 : m === 'hope' ? 1.14 : 1; eye(L, 6.6 * k, 8 * k, lid); eye(R, 6.2 * k, 7.6 * k, lid); if (lid) { ln(L[0] - 6, m === 'tired' ? -2 : -5, L[0] + 6, m === 'tired' ? -2 : -5, 2.2); ln(R[0] - 6, m === 'tired' ? -2 : -5, R[0] + 6, m === 'tired' ? -2 : -5, 2.2); } }
  if (m === 'angry') { ln(-5, -14, 7, -9, 3.6); ln(24, -14, 13, -9, 3.6); } else if (['sad', 'cry', 'tired', 'worry'].includes(m)) { ln(-5, -10, 5, -14, 3); ln(24, -10, 15, -14, 3); } else if (m === 'shock') { ln(-4, -16, 5, -17, 3); ln(14, -17, 22, -16, 3); } else { ln(-4, -13, 6, -13.5, 2.6); ln(13, -13.5, 22, -13, 2.6); }
  const mo = .5 + .5 * Math.sin(t * 13);
  if (m === 'cry') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(10, 15, 6.5, 5 + 2.5 * mo, 0, 0, TAU); g.fill(); } else if (m === 'angry') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 15, 5.5, 2 + 3 * mo, 0, 0, TAU); g.fill(); }
  else if (m === 'talk') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 14, 4.5, 1.6 + 2.6 * mo, 0, 0, TAU); g.fill(); } else if (m === 'shock') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 16, 3.6, 4.6, 0, 0, TAU); g.fill(); }
  else if (m === 'happy' || m === 'smile' || m === 'sleep') arc(10, 10, 6.5, .25, Math.PI - .25); else if (['sad', 'tired', 'worry'].includes(m)) { const q = tears ? Math.sin(t * 27) * .55 : 0; arc(11 + q, 19, 5.5 + q * .4, Math.PI + .35, -.35); } else if (m === 'gulp') { seg([[5, 15], [8, 13.5], [11, 15.5], [14, 13.5], [17, 15]], 2.6, INK); } else if (m === 'hope') { g.fillStyle = '#5b2036'; g.beginPath(); g.arc(10, 11, 6.5, 0, Math.PI); g.fill(); } else ln(7, 14, 15, 14);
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
  out(B, 11.5, C.topD, C.rim); if (o.propB) { g.save(); g.translate(...B[2]); o.propB(); g.restore(); } leg(fB, C.legD, o.bare);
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
  kid: t => track(t, -260, [[0, 1.4, 70], [10, 2.7, 806], [20.8, 2.7, 1436]], quick),
  mum: t => track(t, 290, [[3.0, .6, 222], [4.7, .9, 350], [9.9, 2.9, 1088], [20.6, 2.9, 1718]], quick),
};
const B = {
  kid: t => track(t, -260, [[0, 1.4, 70], [10, 2.7, 806], [20.8, 2.7, 1436]], quick),
  mum: t => track(t, 290, [[9.9, 2.9, 1026], [20.6, 2.9, 1656], [31.5, 1, 1546]], quick),
};
const cross = (f, x) => { let t = 0; while (f(t) < x) t += .01; return t; };
const GROW = { T: [cross(T.kid, 600), cross(T.kid, 1225)], B: [cross(B.kid, 600), cross(B.kid, 1225)] };   // moments the child passes the 10 and 15 signs
const size = (t, G) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(KS[i][1], KS[i + 1][1], q), lerp(KS[i][2], KS[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; ['T', 'B'].forEach(p => ['kid', 'mum'].forEach(w => { const f = (p === 'T' ? T : B)[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w === 'kid' ? size(t, GROW[p])[0] : 1) * TAU / 136); } PH[p + w] = a; }));
const gait = (p, w, t, s) => { const f = (p === 'T' ? T : B)[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[p + w][Math.min(Math.floor(TOTAL * 120), Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys, v = 1) => { for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };

// ---------- props ----------
const HOOT = [5.2, 8.9, 15.2, 19.3, 25.9, 30.2], FREE = [6.7, 16.95, 31.3], DARK = 23.5;   // top: the owl grows at each hoot. bottom: the pop-up book opens
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
const starPath = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
const pop = (t, a, d = .5) => t < a ? 0 : 1 + Math.pow(2, -8 * (t - a) / d) * -Math.cos((t - a) / d * 9);
const ST = [70, 806, 1436], BED = 42;
const IN = [[1.35, 9.45], [12.6, 20.15], [23.35, 99]];   // in bed: from, to
const inBed = t => IN.reduce((v, [a, b]) => Math.max(v, soft(clamp((t - a) / .35)) * (1 - soft(clamp((t - b) / .35)))), 0);
const jump = t => IN.reduce((v, [a, b]) => v - 30 * Math.sin(Math.PI * clamp((t - a) / .35)) - 24 * Math.sin(Math.PI * clamp((t - b) / .35)), 0);
const lampOn = (t, i) => i < 2 ? 1 : t < DARK ? 1 : 0;
function room(x, i, p, t) { // wallpaper, window, lamp and bed frame
  const top = p === 'T', L = lampOn(t, i), wl = x - 142, ww = 470, wh = 300;
  g.fillStyle = top ? '#3a3f55' : '#27407f'; ink(3); g.beginPath(); g.roundRect(wl, -wh, ww, wh, [16, 16, 0, 0]); g.fill(); g.stroke();
  g.save(); g.clip(); g.fillStyle = top ? 'rgba(255,255,255,.045)' : 'rgba(160,200,255,.08)'; for (let q = 0; q < 12; q++) g.fillRect(wl + q * 42, -wh, 18, wh);
  g.fillStyle = top ? '#2d3145' : '#1c3068'; g.fillRect(wl, -26, ww, 26);
  const nx = wl + ww - 78, ny = -218; box(nx - 40, ny - 46, 80, 92, 6, '#0e1540', 5); g.fillStyle = '#e9eefb'; g.beginPath(); g.arc(nx - 21, ny - 24, 10, 0, TAU); g.fill(); g.fillStyle = '#0e1540'; g.beginPath(); g.arc(nx - 15, ny - 27, 8.5, 0, TAU); g.fill(); g.strokeStyle = top ? '#7b8092' : '#7fa4ec'; g.lineWidth = 4; g.strokeRect(nx - 40, ny - 46, 80, 92); seg([[nx, ny - 46], [nx, ny + 46]], 3, g.strokeStyle); seg([[nx - 40, ny], [nx + 40, ny]], 3, g.strokeStyle);
  const lx = wl + 34, ly = -150; seg([[lx - 34, ly + 8], [lx, ly + 8], [lx, ly]], 5, INK); if (L) glow(lx, ly, 150, top ? '225,225,205' : '255,205,120', top ? .28 : .5); g.fillStyle = L ? (top ? '#d8d6c4' : '#ffd77e') : '#565b70'; ink(2.6); g.beginPath(); g.moveTo(lx - 12, ly - 26); g.lineTo(lx + 12, ly - 26); g.lineTo(lx + 22, ly); g.lineTo(lx - 22, ly); g.closePath(); g.fill(); g.stroke();
  if (!L) { g.fillStyle = 'rgba(4,7,26,.5)'; g.fillRect(wl, -wh, ww, wh); } g.restore();
  const wd = top ? '#6a6e7d' : '#a86f3c', wd2 = top ? '#555968' : '#87562c';
  box(x - 60, -112, 14, 112, 5, wd); box(x - 52, -104, 10, 64, 3, wd2, 2); box(x - 50, -BED + 4, 206, 20, 4, wd2); box(x + 148, -72, 12, 72, 4, wd);
  box(x - 48, -BED - 6, 198, 17, 7, top ? '#c9ccd6' : '#f3f6ff'); g.save(); g.translate(x - 34, -BED - 20); g.rotate(-1.15); box(-20, -9, 40, 19, 9, top ? '#dfe2ea' : '#ffffff', 2.4); g.restore();
}
function blanket(x, i, p, k, s) { // k: how much a pair of legs lifts it
  const top = p === 'T', a = x + lerp(26, 6, k), y = -BED - 7, h = lerp(5, 36 * s + 8, k); g.fillStyle = top ? '#7f8597' : ['#ff8a5c', '#7a6bf0', '#2fa58c'][i]; ink(2.8);
  g.beginPath(); g.moveTo(a - 4, y + 4); g.bezierCurveTo(a, y - h * 1.25, a + 34 * s + 6, y - h, a + 62 * s, y - h * .92); g.quadraticCurveTo(x + 146, y - 7, x + 149, y + 4); g.lineTo(x + 149, -16); for (let q = 0; q < 7; q++) { const w = (x + 149 - a + 4) / 7, e = x + 149 - q * w; g.quadraticCurveTo(e - w / 2, -9, e - w, -16); } g.closePath(); g.fill(); g.stroke();
  g.save(); g.clip(); g.fillStyle = top ? 'rgba(255,255,255,.13)' : 'rgba(255,255,255,.3)'; for (let q = 0; q < 5; q++) { if (top) g.fillRect(a + 14 + q * 28, y - 40, 7, 90); else { starPath(a + 24 + q * 27, y + (q % 2 ? 20 : 6), 6); g.fill(); } } g.restore();
}
function stool(x, p) { const c = p === 'T' ? '#6a6e7d' : '#a86f3c'; seg([[x - 16, 0], [x - 12, -42]], 9, INK); seg([[x + 16, 0], [x + 12, -42]], 9, INK); seg([[x - 16, 0], [x - 12, -42]], 4.5, c); seg([[x + 16, 0], [x + 12, -42]], 4.5, c); box(x - 25, -48, 50, 10, 4, c); }
const tablet = (lit, vid) => () => { g.save(); g.translate(7, -6); g.rotate(-.32); if (lit) glow(-4, -4, 74, '90,225,255', .5 * lit); box(-7, -27, 13, 52, 4, '#23283a', 2.6); g.fillStyle = lit ? `rgba(120,235,255,${lit})` : '#3a4058'; g.fillRect(-7, -22, 4, 42); g.restore(); };
const closedBook = () => { g.save(); g.translate(5, -8); g.rotate(-.2); box(-19, -24, 38, 47, 4, '#e2574c', 2.8); g.fillStyle = '#fff3cf'; g.fillRect(-13, -17, 26, 11); starPath(0, 9, 8); g.fillStyle = '#ffd35e'; g.fill(); g.restore(); };
// ---------- symbol, top: an owl with screen-blue eyes, bigger at every age ----------
const owlK = t => track(t, .5, [[8.9, .5, .6], [15.2, .5, .86], [19.3, .5, .98], [25.9, .6, 1.2], [30.2, .8, 1.42]]), hoot = t => HOOT.reduce((v, a) => Math.max(v, t > a ? Math.exp(-(t - a) * 2.6) : 0), 0);
const owlAt = t => { const p = track(t, [430, -330], [[4.3, .9, [ST[0] + 152, -70]], [10.1, 2.8, [ST[1] + 152, -70]], [20.9, 2.7, [ST[2] + 146, -70]]]), f = Math.max(...[[4.3, .9], [10.1, 2.8], [20.9, 2.7]].map(([a, d]) => t > a && t < a + d ? Math.sin(Math.PI * (t - a) / d) : 0)); return [p[0], p[1] - (t > 6 ? 95 * f : 0), f]; };
function owl(t) {
  if (t < 4.3) return; const [x, y, fly] = owlAt(t), h = hoot(t), k = owlK(t) * (1 + .07 * h), br = Math.sin(NOW * 2) * 1.2; g.save(); g.translate(x, y); g.scale(k, k);
  glow(0, -92, 150, '70,215,255', .2 + .3 * h);
  if (fly > .05) [-1, 1].forEach(s => { g.save(); g.translate(s * 34, -74); g.rotate(s * (-.35 + Math.sin(NOW * 13) * .6)); g.fillStyle = '#3c4362'; ink(3); g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(s * 60, -34, s * 88, 4); g.quadraticCurveTo(s * 48, 26, 0, 22); g.closePath(); g.fill(); g.stroke(); g.restore(); });
  [-14, 14].forEach(q => { g.fillStyle = '#e0a04a'; ink(2.4); g.beginPath(); g.ellipse(q, -1, 10, 6, 0, 0, TAU); g.fill(); g.stroke(); });
  g.fillStyle = '#4b5377'; ink(3.4); g.beginPath(); g.moveTo(-44, -146); g.quadraticCurveTo(-22, -138, 0, -134); g.quadraticCurveTo(22, -138, 44, -146); g.bezierCurveTo(50, -112, 58 + br, -60, 38, -16); g.quadraticCurveTo(0, 6, -38, -16); g.bezierCurveTo(-58 - br, -60, -50, -112, -44, -146); g.fill(); g.stroke();
  g.fillStyle = '#7d86ab'; g.beginPath(); g.ellipse(0, -40, 26, 32, 0, 0, TAU); g.fill(); g.strokeStyle = '#4b5377'; g.lineWidth = 3; for (let r = 0; r < 3; r++) for (let q = -1; q < 2; q++) { g.beginPath(); g.arc(q * 14 + (r % 2 ? 6 : 0), -56 + r * 15, 5, .2, Math.PI - .2); g.stroke(); }
  if (fly <= .05) [-1, 1].forEach(s => { g.fillStyle = '#3c4362'; ink(2.8); g.beginPath(); g.moveTo(s * 45, -84); g.quadraticCurveTo(s * 66, -44, s * 34, -14); g.quadraticCurveTo(s * 34, -52, s * 45, -84); g.fill(); g.stroke(); });
  const r0 = 21 + 2 * h; [-22, 22].forEach(q => { glow(q, -104, 48, '90,230,255', .55); g.fillStyle = '#7deaff'; ink(3.2); g.beginPath(); g.arc(q, -104, r0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#d9fbff'; g.beginPath(); g.arc(q, -104, r0 * .7, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(q - 5, -101, 8.5, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(q - 8, -105, 3, 0, TAU); g.fill(); });
  g.fillStyle = '#f0b354'; ink(2.4); g.beginPath(); g.moveTo(-7, -92); g.lineTo(7, -92); g.lineTo(0, -76); g.closePath(); g.fill(); g.stroke(); g.restore();
}
// ---------- symbol, bottom: a pop-up book whose paper world gets bigger at every age ----------
const paperTree = (x, h, c) => { box(x - 4, -h * .45, 8, h * .45, 1, '#b07c45', 2); g.fillStyle = c; ink(2.2); [0, 1, 2].forEach(q => { const y = -h * (.3 + q * .22), w = h * (.34 - q * .07); g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y - h * .36); g.lineTo(x + w, y); g.closePath(); g.fill(); g.stroke(); }); };
function kancil(x, y, k) { g.save(); g.translate(x, y); g.scale(k, k); const st = Math.sin(NOW * 5) * 2; [[-15, st], [-9, -st], [11, st], [17, -st]].forEach(([q, d]) => { seg([[q, -20], [q + d, 0]], 7, INK); seg([[q, -20], [q + d, 0]], 3, '#a9682f'); });
  g.fillStyle = '#d18a46'; ink(2.4); g.beginPath(); g.ellipse(0, -27, 24, 13, -.08, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-23, -31); g.lineTo(-32, -37); g.lineTo(-23, -25); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(12, -34); g.lineTo(21, -54); g.lineTo(33, -50); g.lineTo(23, -24); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(20, -58); g.lineTo(12, -76); g.lineTo(27, -64); g.fill(); g.stroke(); g.beginPath(); g.ellipse(30, -55, 14, 9.5, .22, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff3dc'; g.beginPath(); g.ellipse(4, -21, 13, 5, 0, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(30, -57, 2.7, 0, TAU); g.fill(); g.beginPath(); g.arc(43, -52, 2.5, 0, TAU); g.fill(); g.restore(); }
function croc(x, y, i) { g.save(); g.translate(x, y + Math.sin(NOW * 2 + i) * 2); g.fillStyle = '#4fae5e'; ink(2.3); g.beginPath(); g.moveTo(-34, 2); g.quadraticCurveTo(-22, -13, 2, -11); for (let q = 0; q < 2; q++) g.lineTo(6 + q * 9, -9); g.quadraticCurveTo(26, -13, 40, -4); g.lineTo(40, 4); g.lineTo(-30, 6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(14, -12, 5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(15, -12, 2.2, 0, TAU); g.fill(); g.restore(); }
function popup(x, y, k, lvl, t, a) { // a: moment it opens
  const o = clamp((t - a) / .3); if (o <= 0) return; const up = d => Math.max(0, pop(t, a + d, .55)); g.save(); g.translate(x, y); g.scale(k * soft(o), k); glow(0, -60, 175, '255,205,110', .5 * o);
  const lay = (d, f) => { const u = up(d); if (u <= 0) return; g.save(); g.scale(1, u); f(); g.restore(); };
  if (lvl > 2) lay(.5, () => { g.fillStyle = '#5a63c9'; ink(2.6); g.beginPath(); g.moveTo(-112, 0); g.quadraticCurveTo(-84, -112, -46, -74); g.quadraticCurveTo(-10, -152, 34, -86); g.quadraticCurveTo(74, -124, 112, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(62, -134, 19, 0, TAU); g.fill(); g.stroke(); [[-70, -128, 9], [-30, -152, 7], [18, -146, 8], [100, -108, 7]].forEach(([q, w, r]) => { starPath(q, w, r); g.fillStyle = '#fff3b0'; g.fill(); ink(1.8); g.stroke(); }); });
  if (lvl > 1) lay(.32, () => { paperTree(-84, 98, '#2f9d72'); paperTree(88, 86, '#2f9d72'); }); lay(.2, () => { paperTree(-56, 74, '#58c98a'); if (lvl > 1) paperTree(62, 64, '#58c98a'); });
  g.fillStyle = '#fffaf0'; ink(2.8); [-1, 1].forEach(s => { g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(s * 45, -13, s * 98, -2); g.lineTo(s * 104, 9); g.quadraticCurveTo(s * 48, 0, 0, 12); g.closePath(); g.fill(); g.stroke(); });
  if (lvl > 1) { g.save(); g.globalAlpha *= clamp(up(.3)); g.strokeStyle = '#4aa8ff'; g.lineWidth = 8; g.beginPath(); for (let q = 0; q <= 26; q++) g.lineTo(-84 + q * 6.5, -4 + Math.sin(q * .9 + NOW * 4) * 2.4); g.stroke(); g.restore(); lay(.45, () => { croc(-38, -8, 0); croc(42, -8, 2); }); }
  const j = lvl > 1 ? (Math.sin(NOW * 1.25) * .5 + .5) : .5, hp = Math.abs(Math.sin(NOW * 3.75)) * (lvl > 1 ? 13 : 4); lay(.1, () => kancil(lvl > 1 ? lerp(-36, 34, j) : 14, (lvl > 1 ? -19 : -3) - hp, lvl > 1 ? .8 : .95)); g.restore();
  for (let q = 0; q < 9; q++) { const u = (NOW * .3 + q / 9) % 1; g.fillStyle = `rgba(255,235,170,${.8 * (1 - u) * o})`; g.beginPath(); g.arc(x + (rnd(q) - .5) * 210 * k + Math.sin(NOW + q) * 6, y - 20 - u * 170 * k, 1.9, 0, TAU); g.fill(); }
}
const zzz = (x, y, t, a) => { if (t < a) return; for (let i = 0; i < 3; i++) { const u = (NOW * .33 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(Math.PI * u) * .9 * clamp((t - a) * 2); g.font = `800 ${11 + 11 * u}px Poppins`; g.fillStyle = '#dbe8ff'; g.textAlign = 'center'; g.fillText('z', x - 10 - 22 * u, y - 4 - 42 * u); g.restore(); } };

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Belum mengantuk, ayah.', 1.9, 3.1); say('Bkid', 'Belum mengantuk, ayah.', 1.9, 3.1);
say('Tdad', 'Nah, tengok video.', 3.3, 4.5); say('Bdad', 'Jom, kita baca buku.', 4.7, 5.9);
say('Tkid', 'Satu lagi, ayah!', 5.95, 6.95); say('Bkid', 'Sekali lagi, ayah!', 7.75, 9.15);
say('Tkid', 'Saya rindu nenek, ayah.', 12.95, 14.15); say('Bkid', 'Saya rindu nenek, ayah.', 12.95, 14.15);
say('Tdad', 'Tengok video, nanti lupa.', 14.3, 15.6); say('Bdad', 'Nenek suka cerita ni.', 15.7, 16.9);
say('Bkid', 'Macam suara nenek!', 17.95, 19.15); say('Tkid', 'Satu video lagi...', 19.2, 20.2);
say('Tkid', 'Eh, lampu terpadam!', 23.75, 24.85); say('Bkid', 'Eh, lampu terpadam!', 23.75, 24.85);
say('Tdad', 'Tidur sajalah.', 24.95, 25.8); say('Bdad', 'Ingat lagi buku ni?', 25.85, 26.8);
say('Tkid', 'Saya lupa cara tidur.', 28.0, 29.55);
say('Bkid', 'Sang Kancil! Bacalah, ayah.', 29.65, 31.2); say('Bdad', 'Selamat malam, sayang.', 32.75, 34.05);
const BEDP = { ...SIT, fF: [98, 0], fB: [92, 0], lean: -.1, head: .16, aF: [.45, .75], aB: [.35, .8] }, HOLD = { ...BEDP, head: .2, aF: [.5, 1.05], aB: [.45, 1.05] }, GLAD = { ...BEDP, lean: .02, head: .06, aF: [1.0, 1.3], aB: [.9, 1.3] }, DOZE = { ...BEDP, lean: -.06, head: .3, aF: [.35, .7], aB: [.3, .7] };
const TALK = { ...STAND, lean: .05, aF: [.75, .75] }, GIVE = { ...STAND, lean: .2, head: .05, aF: [1.1, .25], aB: [.2, .3] }, CHAIR = { hip: 58, lean: .06, head: .08, fF: [44, 0], fB: [30, 0], aF: [.55, 1.0], aB: [.5, .9] }, SHOW = { ...CHAIR, lean: .14, aF: [1.1, .5], aB: [.9, .5] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
const WALK = t => t > 9.6 && t < 12.7 || t > 20.3 && t < 23.4 || t < 1.4;
const base = t => track(t, STAND, IN.flatMap(([a, b]) => [[a, .35, BEDP], [b, .35, STAND]]));
const inPose = (t, keys) => track(t, BEDP, keys);
function sleeper(p, t, s, hs, keys) { const k = inBed(t), a = base(t), b = inPose(t, keys), o = {}; for (const n in a) o[n] = mix(a[n], b[n], k); return { x: (p === 'T' ? T : B).kid(t), y: jump(t) - (BED + 2) * k, s, hs, ...gait(p, 'kid', t, s), f: 1, bare: 1, pose: o }; }
const stage = (p, t, back, kid, s) => { const k = inBed(t), n = ST.findIndex(x => Math.abs(kid.x - x) < 40); ST.forEach((x, i) => { room(x, i, p, t); if (i !== n || k < .5) blanket(x, i, p, 0, 1); }); back(); return () => { if (n >= 0 && k >= .5) blanket(ST[n], n, p, k, s); }; };
function topScene(t, A) {
  const [s, hs] = size(t, GROW.T), has = t > 3.95, lit = t < DARK ? 1 : clamp(1 - (t - DARK - .1) / .1);
  const kid = sleeper('T', t, s, hs, [[3.7, .4, HOLD], [23.6, .4, { ...HOLD, aF: [.35, .9], head: .1 }], [26, .6, BEDP], [30, .6, { ...BEDP, head: .1 }]]); kid.look = 'gKid';
  const over = stage('T', t, () => owl(t), kid, s); signs(t, GROW.T);
  const dad = { x: T.mum(t), s: 1, look: 'gDad', old: t > 20, ...gait('T', 'mum', t, 1), f: flip(t, [[1.2, -1], [4.65, 1], [5.6, -1], [9.7, 1], [12.85, -1], [20.6, 1], [23.4, -1]]) };
  dad.pose = track(t, STAND, [[3.2, .4, GIVE], [4.3, .4, STAND], [14.2, .4, TALK], [15.7, .5, STAND], [24.9, .3, TALK], [25.9, .5, STAND]]);
  if (t > 2.2 && !has) dad.prop = tablet(.9);
  dad.mood = last(t, 'smile', [[1.9, 'neutral'], [3.3, 'talk'], [4.5, 'smile'], [6, 'neutral'], [13, 'worry'], [14.3, 'talk'], [15.6, 'neutral'], [23.6, 'shock'], [24.95, 'talk'], [25.8, 'neutral'], [28.3, 'worry'], [30, 'sad']]); dad.lx = .7; dad.ly = .3;
  if (has && t < 26.2) { kid.prop = tablet(lit); kid.lit = lit * 1.1; }
  kid.mood = last(t, 'smile', [[1.7, 'neutral'], [1.9, 'talk'], [3.1, 'neutral'], [3.9, 'hope'], [5.95, 'talk'], [6.75, 'shock'], [8.7, 'tired'], [12.8, 'sad'], [12.95, 'talk'], [14.15, 'sad'], [15.8, 'blank'], [16.7, 'tired'], [19.2, 'talk'], [20.2, 'tired'], [23.5, 'shock'], [23.75, 'talk'], [24.85, 'worry'], [28, 'talk'], [29.55, 'worry']]);
  kid.lx = last(t, .7, [[26.3, .8], [31.5, .5]]); kid.ly = last(t, 0, [[1.7, 0], [4, .5], [5.95, 0], [6.75, .5], [12.7, 0], [15.6, .6], [19.2, .4], [23.5, 0], [26.2, 0], [31, -.1]]); kid.tears = t > 32.5 ? 1 : 0;
  A.Tkid = person(kid, t); over(); A.Tdad = person(dad, t);
}
function botScene(t, A) {
  const [s, hs] = size(t, GROW.B), kid = sleeper('B', t, s, hs, [[5.8, .4, { ...BEDP, lean: .02 }], [6.8, .5, GLAD], [9.2, .2, BEDP], [15.8, .4, { ...BEDP, lean: 0 }], [17.2, .4, GLAD], [19.6, .4, BEDP], [26.0, .5, { ...BEDP, lean: 0, head: .08 }], [29.4, .4, GLAD], [32.2, 1.2, DOZE]]); kid.look = 'bKid'; kid.bow = '#ffc94d';
  const shut = [9.2, 19.8, 99], over = stage('B', t, () => { [0, 1, 2].forEach(i => { stool(ST[i] + 220, 'B'); if (i < 2 && t < shut[i] + .4) { g.save(); g.globalAlpha *= 1 - clamp((t - shut[i]) / .4); popup(ST[i] + 108 + 14 * i, -BED - 20 - 10 * i, [.62, .8][i], i + 1, t, FREE[i]); g.restore(); } }); popup(ST[2] + 205, -50, 1.16, 3, t, FREE[2]); }, kid, s); signs(t, GROW.B);
  const dad = { x: B.mum(t), s: 1, look: 'bDad', old: t > 20, ...gait('B', 'mum', t, 1), f: flip(t, [[1.2, -1], [9.7, 1], [12.85, -1], [20.6, 1], [23.4, -1]]) };
  dad.pose = track(t, STAND, [[3.3, .5, CHAIR], [4.5, .3, SHOW], [5.9, .4, CHAIR], [9.4, .4, STAND], [13.2, .5, CHAIR], [15.6, .3, SHOW], [16.9, .4, CHAIR], [20.1, .4, STAND], [24.2, .5, CHAIR], [25.7, .3, SHOW], [27.6, .5, CHAIR], [31.1, .4, STAND], [32.35, .5, { ...CHAIR, lean: .04, aF: [.9, .3], aB: [.6, .8] }]]);
  if (t > 3.9 && t < FREE[0] || t > 9.4 && t < FREE[1] || t > 20 && t < FREE[2]) dad.prop = closedBook;
  dad.mood = last(t, 'smile', [[4.7, 'talk'], [5.9, 'smile'], [6.9, 'happy'], [9.2, 'smile'], [13.1, 'sad'], [14.3, 'smile'], [15.7, 'talk'], [16.9, 'happy'], [19.6, 'smile'], [23.5, 'shock'], [24.4, 'smile'], [25.85, 'talk'], [26.8, 'smile'], [30, 'happy'], [32.75, 'talk'], [34.05, 'smile']]); dad.lx = .7; dad.ly = .3;
  kid.mood = last(t, 'smile', [[1.7, 'neutral'], [1.9, 'talk'], [3.1, 'neutral'], [4.8, 'smile'], [6.7, 'hope'], [7.1, 'happy'], [7.75, 'hope'], [9.2, 'smile'], [12.8, 'sad'], [12.95, 'talk'], [14.15, 'sad'], [16, 'neutral'], [16.8, 'hope'], [17.3, 'happy'], [19.8, 'smile'], [23.5, 'shock'], [23.75, 'talk'], [24.85, 'worry'], [26.2, 'smile'], [26.7, 'hope'], [29.65, 'talk'], [31.2, 'happy'], [32.6, 'smile'], [33.4, 'sleep']]);
  kid.lx = .8; kid.ly = last(t, 0, [[6.7, .3], [12.8, .2], [16.6, .3], [23.5, 0], [31.2, 0]]);
  A.Bkid = person(kid, t); over(); A.Bdad = person(dad, t); zzz(A.Bkid.head[0], A.Bkid.head[1] + 8, t, 33.9);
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
  B: [A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 90], A => [mid(headC(A.Bkid), headC(A.Bdad), .5), 62]],
};
function panel(P, scene, now) {
  const top = P === PT, t = warp(top ? WARP_T : WARP_B, now), cam = P.cam(t), z0 = P.z(t); let A = {};
  g.save(); g.beginPath(); g.rect(0, P.y0, W, top ? MID : H - MID); g.clip();
  const hit = top ? HOOT.reduce((v, a, i) => v + (t > a ? Math.exp(-(t - a) * 8) * (.12 + .04 * i) : 0), 0) : 0; g.translate(0, Math.sin(now * 90) * 4 * hit);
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
  else sky(P, t, cam, z); if (k > 0) { g.fillStyle = '#10143a'; g.fillRect(-20, P.G - 4, W + 40, 900); g.fillStyle = `rgba(7,11,32,${k})`; g.fillRect(-20, P.G - 1200, W + 40, 1200 - (P.G - P.y0)); }
  g.restore();
  if (!top) { const w = prog(t, 6.9, 1) * .05 + prog(t, 31.3, 2) * .08 + k * (n > 0 ? .16 : 0), cy = k ? lerp(G2 - 120, 800, k) : G2 - 120; const gr = g.createRadialGradient(W / 2, cy, 30, W / 2, cy, 420); gr.addColorStop(0, `rgba(255,190,100,${w * 1.6})`); gr.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = gr; g.fillRect(0, MID, W, 680); }
  g.save(); g.translate(ox, oy); g.scale(z, z); ground(P, -ox / z, (W - ox) / z);
  const mood = top ? prog(t, 5, 1) * .05 + prog(t, 15.2, 1) * .06 + prog(t, DARK, .1) * .14 : 0;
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