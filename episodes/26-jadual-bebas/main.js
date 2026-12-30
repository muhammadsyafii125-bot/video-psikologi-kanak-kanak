// Episode 26: Jadual Penuh vs Main Bebas (every hour filled vs time of her own). "Journey" style (see episode 04): a girl at 5, 10 and 15 and her mother.
// The same three moments: she wants to build a rocket, she wants to finish it, then a free day. Top: there is always a class, and a timetable board grows until no row is empty.
// Bottom: she is given time, and a bottle rocket grows into a real one that lifts off.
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
  endTop: ['BILA SETIAP JAM DIATUR,', 'ANAK LUPA CARA MEMILIH.'], endBot: ['BILA ADA MASA BEBAS,', 'ANAK BELAJAR MENGATUR DIRI.'],
  note: ['Kajian: kanak-kanak 6–7 tahun yang lebih banyak masa bebas', 'lebih baik dalam ujian mengatur tindakan sendiri'], ref: 'Barker et al. (2014) · Frontiers in Psychology',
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
const SIGN = [[-98, 5], [614, 10], [1252, 15]];
function sky(P, t, cam, z) {
  const y0 = P.y0, G = P.G, top = P === PT, C = top ? ['#23273c', '#474b63', '#82849a'] : ['#2b3a86', '#7d6cc0', '#ffb59a']; const gr = g.createLinearGradient(0, y0, 0, G); gr.addColorStop(0, C[0]); gr.addColorStop(.5, C[1]); gr.addColorStop(1, C[2]); g.fillStyle = gr; g.fillRect(0, y0, W, G - y0 + 40);
  const mx = 590 - cam * .05, my = G - 175; const hl = g.createRadialGradient(mx, my, 10, mx, my, 130); hl.addColorStop(0, top ? 'rgba(210,214,230,.3)' : 'rgba(255,214,130,.6)'); hl.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = hl; g.fillRect(mx - 130, my - 130, 260, 260); g.fillStyle = top ? '#b9bccb' : '#ffe2a0'; g.beginPath(); g.arc(mx, my, 34, 0, TAU); g.fill();
  const wet = 0;
  for (let i = 0; i < 7; i++) { const x = ((i * 190 + t * 7 - cam * .08) % 1330 + 1330) % 1330 - 200, y = y0 + 95 + rnd(i + 2) * 120; g.fillStyle = top ? `rgba(150,155,178,${.3 + .3 * wet})` : `rgba(${lerp(255, 130, wet)},${lerp(215, 145, wet)},${lerp(225, 200, wet)},${.32 + .35 * wet})`; g.beginPath(); [[-42, 4, 22], [-14, -9, 30], [20, -4, 26], [46, 6, 17]].forEach(([a, b, r]) => { g.moveTo(x + a + r, y + b); g.arc(x + a, y + b, r, 0, TAU); }); g.fill(); }
  if (wet) { g.fillStyle = `rgba(16,22,52,${.42 * wet})`; g.fillRect(0, y0, W, G - y0 + 40); }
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
  gKid: { skin: '#e6e9f0', top: '#b3b8c4', topD: '#8f95a3', leg: '#8d92a1', legD: '#737888', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', tail: 1, hair: '#6f7586', rim: INK },
  bMum: { skin: '#6fa6ff', top: '#1f8f9c', topD: '#14656f', leg: '#1a2146', legD: '#111634', arm: '#5c97ff', shoe: '#05070f', sole: '#ffffff', scarf: '#e0668f', rim: '#141a40' },
  bKid: { skin: '#8dbcff', top: '#ff8f4d', topD: '#c9632a', leg: '#3a2f7a', legD: '#282058', arm: '#7ab0ff', shoe: '#ffd35e', sole: '#ffffff', tail: 1, hair: '#2a4fc6', rim: '#1c2350' },
};
const seg = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach(q => g.lineTo(...q)); g.stroke(); };
const out = (pts, w, col, rim) => { seg(pts, w + 5, rim); seg(pts, w, col); };
function knee(a, b, L, dir = 1) { const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), 1, 2 * L - .01), h = Math.sqrt(L * L - d * d / 4); return [a[0] + dx / 2 + dir * dy / d * h, a[1] + dy / 2 - dir * dx / d * h]; }
const STAND = { hip: 110, lean: .02, head: 0, fF: [8, 0], fB: [-8, 0], aF: [.08, .18], aB: [-.06, .2] };
const KNEEL = { hip: 60, lean: .18, head: .12, fF: [38, 0], fB: [-52, 0], aF: [.9, .7], aB: [.75, .75] };
const SIT = { hip: 15, lean: -.02, head: .12, fF: [66, 0], fB: [54, 0], aF: [.75, .55], aB: [.7, .6] };
const face = (m, x) => ({ m, ...x });
function drawFace(m, t, lx, ly, tears) {
  const L = [3, -1], R = [17, -1], eye = (e, rx, ry, up = 0) => { g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(e[0], e[1], rx, ry, 0, 0, TAU); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#2a4fae'; g.beginPath(); g.arc(e[0] + lx * 2.6, e[1] + ly * 3, 4.3, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(e[0] + lx * 2.8, e[1] + ly * 3.2, 2.5, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(e[0] + lx * 2.6 - 1.4, e[1] + ly * 3 - 1.7, 1.3, 0, TAU); g.fill(); if (m === 'hold' || m === 'fake') { g.fillStyle = 'rgba(130,205,255,.85)'; g.beginPath(); g.ellipse(e[0], e[1] + 8.6 + Math.sin(t * 6) * .5, 9, 5.4, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(e[0] + 3, e[1] + 4.6, 1.4, 0, TAU); g.fill(); } if (up) { g.fillStyle = up; g.fillRect(e[0] - 9, e[1] - 11, 18, m === 'tired' ? 10 : 7); } g.restore(); };
  const ln = (a, b, x, y, w = 2.8) => seg([[a, b], [x, y]], w, INK), arc = (x, y, r, a, b, w = 2.8) => { g.strokeStyle = INK; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
  const blink = (t % 3.1) < .11 && !['happy', 'cry', 'sleep'].includes(m);
  if (m === 'happy') { arc(L[0], 1, 5, Math.PI + .2, -.2); arc(R[0], 1, 5, Math.PI + .2, -.2); g.fillStyle = 'rgba(255,120,150,.35)'; [[-3, 8], [22, 8]].forEach(p => { g.beginPath(); g.ellipse(...p, 4, 2.6, 0, 0, TAU); g.fill(); }); }
  else if (m === 'sleep') { arc(L[0], -3, 6, .25, Math.PI - .25); arc(R[0], -3, 6, .25, Math.PI - .25); g.fillStyle = 'rgba(255,120,150,.35)'; [[-3, 9], [22, 9]].forEach(p => { g.beginPath(); g.ellipse(...p, 4, 2.6, 0, 0, TAU); g.fill(); }); }
  else if (m === 'cry') { ln(-2, -4, 6, 0); ln(6, 0, -2, 3); ln(22, -4, 14, 0); ln(14, 0, 22, 3); }
  else if (blink) { ln(L[0] - 5, 0, L[0] + 5, 0); ln(R[0] - 5, 0, R[0] + 5, 0); }
  else { const lid = m === 'tired' || m === 'sad' || m === 'blank' ? g._skin : 0; const k = m === 'shock' ? 1.2 : m === 'hope' ? 1.14 : 1; eye(L, 6.6 * k, 8 * k, lid); eye(R, 6.2 * k, 7.6 * k, lid); if (lid) { ln(L[0] - 6, m === 'tired' ? -2 : -5, L[0] + 6, m === 'tired' ? -2 : -5, 2.2); ln(R[0] - 6, m === 'tired' ? -2 : -5, R[0] + 6, m === 'tired' ? -2 : -5, 2.2); } }
  if (m === 'angry') { ln(-5, -14, 7, -9, 3.6); ln(24, -14, 13, -9, 3.6); } else if (['sad', 'cry', 'tired', 'worry', 'hold', 'fake', 'soft'].includes(m)) { ln(-5, -10, 5, -14, 3); ln(24, -10, 15, -14, 3); } else if (m === 'shock') { ln(-4, -16, 5, -17, 3); ln(14, -17, 22, -16, 3); } else { ln(-4, -13, 6, -13.5, 2.6); ln(13, -13.5, 22, -13, 2.6); }
  const mo = .5 + .5 * Math.sin(t * 13);
  if (m === 'cry') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(10, 15, 6.5, 5 + 2.5 * mo, 0, 0, TAU); g.fill(); } else if (m === 'angry') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 15, 5.5, 2 + 3 * mo, 0, 0, TAU); g.fill(); }
  else if (m === 'talk') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 14, 4.5, 1.6 + 2.6 * mo, 0, 0, TAU); g.fill(); } else if (m === 'shock') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 16, 3.6, 4.6, 0, 0, TAU); g.fill(); }
  else if (m === 'happy' || m === 'smile' || m === 'sleep' || m === 'soft') arc(10, 10, 6.5, .25, Math.PI - .25); else if (['sad', 'tired', 'worry'].includes(m)) { const q = tears ? Math.sin(t * 27) * .55 : 0; arc(11 + q, 19, 5.5 + q * .4, Math.PI + .35, -.35); } else if (m === 'hold') { const q = Math.sin(t * 27) * .7; seg([[3, 16.5 - q], [6.5, 14 + q], [10, 16.5 - q], [13.5, 14 + q], [17, 16.5 - q]], 2.7, INK); } else if (m === 'fake') { const q = Math.sin(t * 25) * .5; arc(10 + q, 10.5, 6, .3, Math.PI - .3); } else if (m === 'hope') { g.fillStyle = '#5b2036'; g.beginPath(); g.arc(10, 11, 6.5, 0, Math.PI); g.fill(); } else ln(7, 14, 15, 14);
  if (tears) [[L[0] - 3, 0], [R[0] + 3, .45]].forEach(([x, o]) => { const q = (t * (tears > 1 ? 1.7 : .55) + o) % 1; g.fillStyle = `rgba(214,242,255,${1 - q * .4})`; g.strokeStyle = `rgba(28,70,140,${.8 - q * .4})`; g.lineWidth = 1.1; g.beginPath(); g.ellipse(x, 7 + q * 26, 2.9, 4.2, 0, 0, TAU); g.fill(); g.stroke(); });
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
const C0 = [165, 880, 1525];   // centre of each of the three places
const T = {
  kid: t => track(t, -130, [[0, 1.4, 70], [10, 2.6, 785], [20.8, 2.6, 1430]], quick),
  mum: t => track(t, 285, [[10, 2.7, 1000], [20.8, 2.7, 1645]], quick),
  mumB: t => track(t, 285, [[4.6, .55, 172], [9.0, .35, 146], [10, 2.7, 1000], [14.5, .55, 902], [20.8, 2.7, 1645], [25.6, .7, 1528]], quick),
};
const B = T;
const cross = (f, x) => { let t = 0; while (f(t) < x) t += .01; return t; };
const GROW = { T: [cross(T.kid, 600), cross(T.kid, 1225)] }; GROW.B = GROW.T;   // moments he passes the 10 and 15 signs
const size = (t, G, K = KS) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(K[i][1], K[i + 1][1], q), lerp(K[i][2], K[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; ['kid', 'mum', 'mumB'].forEach(w => { const f = T[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w !== 'kid' ? 1 : size(t, GROW.T)[0]) * TAU / 136); } PH[w] = a; });
const gait = (w, t, s) => { const f = T[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[w][Math.min(Math.floor(TOTAL * 120), Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys, v = 1) => { for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };

// ---------- props ----------
const FILL = [5.5, 15.9, 25.5], FLOW = [8.95, 19.5, 27.6], DROP = 5.2, LIFT = 31.9;   // FILL: a fuller timetable. FLOW: a bigger rocket. DROP: the bottle is let go (top). LIFT: launch
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
const disc = (x, y, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); };
const poly = (pts, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); pts.forEach(q => g.lineTo(...q)); g.closePath(); g.fill(); g.stroke(); };
const rod = (pts, w, c) => { seg(pts, w + 4.5, INK); seg(pts, w, c); };
const word = (s, x, y, z, c) => { g.fillStyle = c; g.font = `800 ${z}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const heart = (x, y, k, c) => { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = c; ink(2.2); g.beginPath(); g.moveTo(0, 13); g.bezierCurveTo(-24, -4, -11, -21, 0, -8); g.bezierCurveTo(11, -21, 24, -4, 0, 13); g.fill(); g.stroke(); g.restore(); };
function place(C, i, top) {
  if (i === 0) { // home, with a recycling box she finds the bottle in
    const w = top ? '#5b6072' : '#f2c58f', r = top ? '#474b5b' : '#c2506b', d = top ? '#3f4350' : '#7a4a9c', x0 = C - 20, x1 = C + 232;
    box(x0, -158, x1 - x0, 158, 2, w, 3); poly([[x0 - 26, -154], [x0 + 34, -236], [x1 - 34, -236], [x1 + 26, -154]], r, 3); g.strokeStyle = 'rgba(10,13,30,.3)'; g.lineWidth = 2; for (let q = 1; q < 4; q++) { g.beginPath(); g.moveTo(x0 - 26 + q * 14, -154 - q * 20); g.lineTo(x1 + 26 - q * 14, -154 - q * 20); g.stroke(); }
    if (!top) glow(C + 168, -92, 80, '255,225,140', .5); box(C + 126, -128, 84, 62, 4, top ? '#8a8fa0' : '#ffe7a3', 3); seg([[C + 168, -127], [C + 168, -67]], 3, INK); seg([[C + 127, -97], [C + 209, -97]], 3, INK);
    box(C + 28, -118, 58, 118, 4, d, 3); disc(C + 76, -58, 4, top ? '#b9bec9' : '#ffd35e', 2);
    const x = C + 282; [[-16, -58, .2], [6, -62, -.15], [20, -56, .3]].forEach(([a, b, q], j) => { g.save(); g.translate(x + a, b); g.rotate(q); box(-6, -14, 12, 30, 4, top ? '#a4a9b6' : ['#8fe3c8', '#aee9ff', '#ffd35e'][j], 2.2); box(-3, -20, 6, 7, 2, top ? '#737888' : '#ff5a7d', 1.8); g.restore(); });
    box(x - 34, -52, 68, 52, 5, top ? '#737888' : '#2f8f5f', 3); word('KITAR', x, -34, 14, '#fff'); word('SEMULA', x, -18, 14, '#fff');
  } else if (i === 1) { // the tuition centre
    const w = top ? '#565b69' : '#7f8fe0', x0 = C - 66, x1 = C + 292; box(x0, -232, x1 - x0, 232, 3, w, 3); box(x0 - 10, -242, x1 - x0 + 20, 16, 4, top ? '#3f4350' : '#4a3f9c', 3);
    box(x0 + 26, -218, x1 - x0 - 52, 42, 6, top ? '#33363f' : '#2b2468', 3); word('PUSAT TUISYEN', (x0 + x1) / 2, -196, 27, top ? '#d5d9e3' : '#ffd35e');
    [x0 + 22, x0 + 262].forEach(x => { if (!top) glow(x + 36, -118, 70, '255,225,140', .35); box(x, -156, 74, 74, 4, top ? '#8a8fa0' : '#ffe7a3', 3); seg([[x + 37, -155], [x + 37, -83]], 3, INK); });
    box(C + 74, -132, 84, 132, 4, top ? '#3f4350' : '#3a2f7a', 3); seg([[C + 116, -130], [C + 116, -2]], 3, INK); [C + 107, C + 125].forEach(q => seg([[q, -74], [q, -54]], 4, top ? '#b9bec9' : '#ffd35e'));
  } else { // hilltop with an observatory
    const w = top ? '#6d7281' : '#e6ebfa', d = top ? '#474b5b' : '#3f7fd0', x = C + 232; for (let q = 0; q < 16; q++) { const a = .35 + .35 * Math.sin(NOW * 2 + q * 2); g.fillStyle = `rgba(255,255,255,${top ? a * .4 : a})`; g.beginPath(); g.arc(C - 330 + q * 47, -300 - rnd(q + 3) * 110, 1.6 + rnd(q) * 1.6, 0, TAU); g.fill(); }
    g.save(); g.translate(x, -124); g.rotate(-.75); box(20, -15, 100, 30, 5, top ? '#8a8fa0' : '#ffd35e', 3); box(112, -19, 16, 38, 4, top ? '#5d6274' : '#ff8f4d', 3); g.restore();
    g.fillStyle = d; ink(3); g.beginPath(); g.arc(x, -112, 84, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(10,13,30,.35)'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, -112, 40, 84, 0, Math.PI, 0); g.stroke();
    box(x - 78, -112, 156, 112, 3, w, 3); box(x - 88, -120, 176, 14, 4, top ? '#5d6274' : '#2b5fae', 3); box(x - 24, -78, 48, 78, 4, top ? '#3f4350' : '#3a2f7a', 3); [-52, 52].forEach(q => disc(x + q, -62, 13, top ? '#8a8fa0' : '#ffe7a3', 3));
  }
}
const bottle = top => { box(-7, -24, 14, 34, 5, top ? '#c6cad6' : '#aee9ff', 2.2); box(-4, -32, 8, 9, 2, top ? '#737888' : '#ff5a7d', 2); };
function extras(p, t) { if (p !== 'T' || t < DROP) return; const u = clamp((t - DROP) / .4), hop = u < 1 ? 0 : Math.abs(Math.sin((t - DROP - .4) * 9)) * 9 * Math.exp(-(t - DROP - .4) * 4); g.save(); g.translate(lerp(98, 122, u), lerp(-58, -7, u * u) - hop); g.rotate(u * 1.57); bottle(1); g.restore(); }
// ---------- symbol, top: a timetable board whose rows fill until none is empty ----------
const SX = [165 - 184, 880 - 188, 1525 - 201], JW = [36, 46, 52], JH = [112, 172, 238];
const ROWS = [['PIANO', 'BALET', 'RENANG'], ['TUISYEN', 'RENANG', 'PIANO', 'TUISYEN', 'BALET'], ['TUISYEN', 'SAINS', 'PIANO', 'TUISYEN', 'DEBAT', 'UJIAN', 'RENANG', 'TUISYEN']];
const RC = ['#8d95ab', '#737b93', '#9aa0b2', '#666d84'], STEP = [0.3, 0.24, 0.16];
function boards(t) { FILL.forEach((q, i) => { const u = soft(clamp((t - q) / .5)); if (u <= 0) return; const w = JW[i], h = JH[i], n = ROWS[i].length, hd = 24 + 4 * i, rh = (h - hd - 20) / n, k = u * (1 + .12 * Math.sin(Math.PI * u)); g.save(); g.translate(SX[i], 0); g.scale(k, k);
  glow(0, -h * .5, h * .7, '255,90,95', .16); rod([[-w * .7, -14], [-w * .8, 0]], 5, '#565b69'); rod([[w * .7, -14], [w * .8, 0]], 5, '#565b69');
  box(-w, -h, w * 2, h - 8, 7, '#f4f7ff', 3); g.fillStyle = '#d8484d'; ink(3); g.beginPath(); g.roundRect(-w, -h, w * 2, hd, [7, 7, 0, 0]); g.fill(); g.stroke(); word('JADUAL', 0, -h + hd / 2 + 1, w * .36, '#fff'); [-.8, .8].forEach(a => rod([[a * w, -h - 6], [a * w, -h + 4]], 3, '#dfe6f7'));
  ROWS[i].forEach((r, j) => { const y = -h + hd + 4 + j * rh; g.strokeStyle = 'rgba(57,67,95,.35)'; g.lineWidth = 1.4; g.setLineDash([4, 3]); g.strokeRect(-w + 7, y + 1.5, w * 2 - 14, rh - 4); g.setLineDash([]); const a = clamp((t - q - .5 - j * STEP[i]) / .16); if (a > 0) { const z = 1 + .7 * (1 - a); g.save(); g.globalAlpha *= a; g.translate(0, y + rh / 2 - .5); g.scale(z, z); box(-w + 6, -rh / 2 + 1.5, w * 2 - 12, rh - 3, 4, RC[j % 4], 2); word(r, 0, 1, Math.min(rh * .62, w * .34), '#fff'); g.restore(); } });
  g.restore(); }); }
// ---------- symbol, bottom: her rocket ----------
function flame(y, w, len) { [['#ff7a3c', 1], ['#ffd35e', .66], ['#fff', .34]].forEach(([c, q]) => { const l = len * q * (1 + .16 * Math.sin(NOW * 47 + q * 9)); g.fillStyle = c; g.beginPath(); g.moveTo(-w * q, y); g.quadraticCurveTo(-w * q, y + l * .5, 0, y + l); g.quadraticCurveTo(w * q, y + l * .5, w * q, y); g.fill(); }); }
function rockets(t) { FLOW.forEach((q, i) => { const u = soft(clamp((t - q) / .6)); if (u <= 0) return; const k = u * (1 + .14 * Math.sin(Math.PI * u)), x = SX[i], up = i === 2 ? Math.max(0, t - LIFT) : 0, y = -170 * up * up - 14 * up, burn = i === 2 ? clamp((t - LIFT + .75) / .5) : 0;
  if (burn > 0) for (let j = 0; j < 26; j++) { const a = (t - LIFT + .75 - j * .06) / 2.2; if (a > 0 && a < 1) { const s = j % 2 ? 1 : -1; g.fillStyle = `rgba(${j % 3 ? '238,242,255' : '255,214,180'},${.75 * (1 - a)})`; g.beginPath(); g.arc(x + s * (14 + 120 * Math.sqrt(a) * rnd(j)), -10 - 34 * a * rnd(j + 5), 10 + 26 * a, 0, TAU); g.fill(); } }
  if (up > 0) for (let j = 0; j < 40; j++) { const yy = y * (j / 40); g.fillStyle = `rgba(255,236,205,${.3 * clamp(1.6 - up * .5)})`; g.beginPath(); g.arc(x + Math.sin(j * 2.1 + NOW) * 5, yy - 14, 9 + 5 * rnd(j) + up * 3, 0, TAU); g.fill(); }
  g.save(); g.translate(x, 0); g.scale(k, k); box(-[26, 34, 46][i], -9, [52, 68, 92][i], 9, 3, '#8f9be8', 2.6);
  g.translate(burn && !up ? Math.sin(NOW * 70) * 1.6 : 0, y - 9); glow(0, -60 - 34 * i, 74 + 44 * i, '255,205,120', .38 + .3 * Math.exp(-Math.max(0, t - q - .6)));
  if (burn > 0) { glow(0, 0, 120, '255,180,80', .8 * burn); flame(-10, 17, (26 + 70 * clamp(up * 2)) * burn); }
  if (i === 0) { // a bottle with paper fins
    poly([[-13, -22], [-25, 0], [-11, -6]], '#ff5a7d', 2.4); poly([[13, -22], [25, 0], [11, -6]], '#ff5a7d', 2.4); box(-13, -64, 26, 60, 8, '#aee9ff', 2.8); box(-13, -44, 26, 15, 0, '#ffd35e', 2.2); poly([[-13, -62], [0, -92], [13, -62]], '#ff8f4d', 2.6); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-8, -60, 4, 13);
  } else if (i === 1) { // tins and cardboard, taped together
    poly([[-19, -48], [-38, 0], [-17, -10]], '#ff5a7d', 2.6); poly([[19, -48], [38, 0], [17, -10]], '#ff5a7d', 2.6); box(-19, -62, 38, 56, 4, '#d99a52', 2.8); box(-19, -112, 38, 52, 4, '#8fe3c8', 2.8); poly([[-19, -110], [0, -154], [19, -110]], '#ff8f4d', 2.8); disc(0, -86, 11, '#fff', 2.6); disc(0, -86, 7, '#3f7fd0', 1.6); g.save(); g.translate(0, -60); g.rotate(-.08); box(-23, -5, 46, 10, 2, '#ffd35e', 2); g.restore(); heart(0, -32, .62, '#ff5a7d');
  } else { // the real thing
    [-1, 1].forEach(s => { poly([[s * 25, -84], [s * 52, -6], [s * 24, -20]], '#ff5a7d', 3); box(s * 33 - 7, -74, 14, 62, 6, '#ffd35e', 2.6); }); box(-12, -16, 24, 12, 3, '#565b9a', 2.6);
    g.fillStyle = '#f7f9ff'; ink(3.2); g.beginPath(); g.moveTo(-25, -14); g.lineTo(-27, -120); g.quadraticCurveTo(-24, -182, 0, -214); g.quadraticCurveTo(24, -182, 27, -120); g.lineTo(25, -14); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#ff8f4d'; g.fillRect(-40, -220, 80, 58); g.fillStyle = '#3f7fd0'; g.fillRect(-40, -62, 80, 14); g.fillStyle = 'rgba(40,60,130,.14)'; g.fillRect(9, -220, 30, 220); g.restore(); seg([[-24, -162], [24, -162]], 3, INK);
    disc(0, -126, 15, '#ffd35e', 3); disc(0, -126, 10, '#3f7fd0', 2); seg([[-5, -130], [-2, -132]], 2.6, '#fff'); heart(0, -86, .95, '#ff5a7d'); seg([[0, -214], [0, -230]], 3, INK); disc(0, -232, 4.5, '#ff5a7d', 2.2);
  }
  g.restore();
  for (let j = 0; j < 8; j++) { const a = (t - q - .15) / .9; if (a > 0 && a < 1) { const an = j * TAU / 8, r = (34 + 22 * i) + 60 * a; g.fillStyle = `rgba(255,226,140,${1 - a})`; g.beginPath(); g.arc(x + Math.cos(an) * r, -(46 + 32 * i) + Math.sin(an) * r, 4 * (1 - a) + 1, 0, TAU); g.fill(); } } }); }

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Saya nak buat roket!', 2.4, 3.6); say('Bkid', 'Saya nak buat roket!', 2.4, 3.6);
say('Tmum', 'Cepat! Kelas piano.', 3.75, 5.0); say('Bmum', 'Seronoknya! Binalah.', 5.15, 6.4);
say('Tkid', 'Sekejap pun tak boleh?', 7.5, 8.5); say('Bmum', 'Ini masa kamu.', 8.6, 9.75);
say('Tkid', 'Saya nak siapkan roket!', 13.0, 13.9); say('Bkid', 'Saya nak siapkan roket!', 13.0, 13.9);
say('Tmum', 'Lepas tuisyen. Cepat!', 14.0, 14.95); say('Bmum', 'Kamu perlukan apa lagi?', 15.05, 16.05);
say('Tmum', 'Esok kelas renang pula.', 16.1, 16.95); say('Tkid', 'Bila saya boleh main?', 17.7, 18.55); say('Bkid', 'Saya cuba sendiri dulu!', 18.6, 19.6);
say('Tmum', 'Kamu lapang. Nak buat apa?', 23.9, 25.2); say('Bmum', 'Kamu lapang. Nak buat apa?', 23.9, 25.2);
say('Tkid', 'Entah. Apa jadual saya?', 25.35, 26.5); say('Bkid', 'Roket saya dah siap!', 27.45, 28.4);
say('Tmum', 'Pilihlah apa kamu suka.', 28.5, 29.5); say('Tkid', 'Dulu saya suka roket.', 29.6, 30.75);
say('Bkid', 'Tiga, dua, satu!', 30.85, 31.95);
const CARRY = { ...STAND, aF: [.5, 1.2] }, KSAD = { ...STAND, lean: .06, head: .14, aF: [.15, .5], aB: [0, .4] }, KWIPE = { ...STAND, lean: .1, head: .16, aF: [.75, 2.1] }, KSTIFF = { ...STAND, lean: -.02, head: .06, aF: [-.1, .08], aB: [-.16, .08] }, KTALK = { ...STAND, aF: [.45, .9] }, KDOWN = { ...STAND, lean: .12, head: .2, aF: [.1, .25], aB: [0, .25] };
const KCOUNT = { ...STAND, aB: [-1.7, -.3] }, KCHEER = { ...STAND, lean: -.04, aF: [.2, .3], aB: [-2.3, -.3] };
const DPOINT = { ...STAND, lean: .1, aF: [1.3, .1] }, DARMS = { ...STAND, lean: -.02, aF: [.35, 1.9], aB: [.3, 1.8] }, DTALK = { ...STAND, lean: .06, aF: [.7, .8] }, DK = { ...KNEEL, aF: [.5, .85], aB: [.4, .8] }, DHUG = { ...KNEEL, lean: .26, head: 0, aF: [.75, .6], aB: [.65, .7] }, DARM = { ...STAND, lean: .05, head: .05, aF: [.75, .75], aB: [.3, .6] }, DDROP = { ...STAND, lean: .06, head: .16, aF: [.3, .5] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x - 24, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
function scenery(p, t) { const top = p === 'T'; C0.forEach((x, i) => place(x, i, top)); signs(t, GROW.T); if (top) boards(t); else rockets(t); extras(p, t); }
function kidBase(t, look, keys) { const [s, hs] = size(t, GROW.T); const top = look === 'gKid';
  const o = { x: T.kid(t), s, hs, look, f: 1, ...gait('kid', t, s), pose: track(t, CARRY, keys) }; if (t < 9.9) { o.lockF = 1; if (t < (top ? DROP : 9)) o.propTop = () => bottle(top); } return o; }
function mumBase(t, look, keys) { return { x: T[look === 'bMum' ? 'mumB' : 'mum'](t), s: 1, look, f: flip(t, [[0, -1], [9.85, 1], [12.75, -1], [20.65, 1], [23.45, -1]], -1), ...gait(look === 'bMum' ? 'mumB' : 'mum', t, 1), pose: track(t, STAND, keys) }; }
function topScene(t, A) {
  scenery('T', t); const mum = mumBase(t, 'gMum', [[3.7, .3, DPOINT], [5.4, .4, DTALK], [9.7, .3, STAND], [13.9, .3, DPOINT], [15, .3, DTALK], [16.1, .25, DPOINT], [17.0, .4, STAND], [23.8, .4, DTALK], [25.4, .5, STAND], [28.4, .4, DTALK], [30, .7, DDROP]]);
  mum.mood = last(t, 'smile', [[2.4, 'neutral'], [3.75, 'angry'], [5, 'neutral'], [14, 'angry'], [15, 'neutral'], [16.1, 'talk'], [17, 'neutral'], [23.9, 'talk'], [25.2, 'smile'], [26, 'worry'], [28.5, 'talk'], [29.5, 'worry'], [30.6, 'sad']]); mum.lx = .7; mum.ly = last(t, .4, [[10, 0], [13, .3], [20.6, 0], [31.4, .3]]);
  const kid = kidBase(t, 'gKid', [[2.3, .3, KTALK], [3.9, .3, KSAD], [9.8, .3, STAND], [12.9, .3, KTALK], [14.2, .3, KSAD], [15.9, .4, KDOWN], [17.7, .3, KSAD], [20.6, .3, STAND], [25.3, .4, KTALK], [26.6, .4, STAND], [28.6, .5, KDOWN], [29.6, .5, KSAD]]);
  kid.mood = last(t, 'happy', [[2.4, 'hope'], [3.9, 'shock'], [5, 'sad'], [10.4, 'neutral'], [13, 'hope'], [14.2, 'shock'], [15, 'tired'], [20.6, 'tired'], [23.6, 'blank'], [28.6, 'tired'], [29.6, 'sad']]);
  kid.lx = last(t, .7, [[5.6, .5], [10, .7], [26, .1], [28.5, .5]]); kid.ly = last(t, 0, [[4, -.3], [5.2, .6], [6.4, .15], [10, 0], [14, -.2], [16, .3], [23.8, 0], [28.5, .4], [29.6, .1]]); kid.tears = (t > 6.4 && t < 8.6) || t > 33 ? 1 : 0;
  A.Tmum = person(mum, t); A.Tkid = person(kid, t);
}
function botScene(t, A) {
  scenery('B', t); const mum = mumBase(t, 'bMum', [[4.7, .45, DK], [9.7, .3, STAND], [14.75, .4, DK], [20.4, .3, STAND], [23.8, .4, DTALK], [25.4, .4, STAND], [28, .4, DARM], [32, .5, STAND]]);
  mum.mood = last(t, 'smile', [[5.15, 'talk'], [6.4, 'smile'], [8.6, 'talk'], [9.7, 'smile'], [15.05, 'talk'], [16.05, 'smile'], [19.6, 'happy'], [21, 'smile'], [23.9, 'talk'], [25.2, 'smile'], [28.3, 'happy'], [30.5, 'smile'], [31.9, 'hope']]); mum.lx = last(t, .7, [[31.9, .5]]); mum.ly = last(t, .4, [[4.9, 0], [10, 0], [13, .3], [14.9, .05], [20.6, 0], [31.9, -.4], [32.6, -.9]]);
  const kid = kidBase(t, 'bKid', [[2.3, .3, KTALK], [9, .4, KTALK], [9.8, .3, STAND], [12.9, .3, KTALK], [14.2, .3, STAND], [18.5, .3, KTALK], [20.6, .3, STAND], [27.4, .4, KTALK], [30.8, .4, KCOUNT], [32, .35, KCHEER], [33.6, .4, STAND]]);
  kid.mood = last(t, 'happy', [[2.4, 'hope'], [3.7, 'neutral'], [5.3, 'hope'], [9, 'happy'], [10.3, 'smile'], [13, 'hope'], [14, 'neutral'], [15.4, 'hope'], [18.6, 'talk'], [19.6, 'happy'], [21, 'smile'], [25.3, 'smile'], [26.2, 'hope'], [28.4, 'happy'], [30.85, 'talk'], [31.95, 'hope']]);
  kid.lx = last(t, .7, [[31.9, .3]]); kid.ly = last(t, 0, [[4, -.2], [5.2, 0], [31.9, -.4], [32.6, -.9]]);
  A.Bmum = person(mum, t); A.Bkid = person(kid, t);
}

// ---------- panels ----------
const CAM = t => track(t, 150, [[0, 2, 165], [9.8, 3.1, 868], [20.6, 3, 1525]]), ZOOM = t => track(t, 1.04, [[0, 2, 1.08], [9.8, 1.2, 1], [12.4, 1.2, 1.12], [20.6, 1.2, 1], [23.2, 1.4, 1.06]]);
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
  B: [A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 90], A => [mid(headC(A.Bkid), headC(A.Bmum), .5), 58]],
};
function panel(P, scene, now) {
  const top = P === PT, t = warp(top ? WARP_T : WARP_B, now), cam = P.cam(t), z0 = P.z(t); let A = {};
  g.save(); g.beginPath(); g.rect(0, P.y0, W, top ? MID : H - MID); g.clip();
  const hit = !top ? (t > LIFT - .7 && t < LIFT + 1.6 ? .35 : 0) : FILL.reduce((v, q, i) => v + (t > q ? (.5 + i * .4) * Math.exp(-(t - q) * 8) : 0), 0); g.translate(0, Math.sin(now * 90) * 4 * hit);
  // camera: wide framing, pushed in to a face during a close-up
  let k = 0, z = z0, ox = W / 2 - cam * z0, oy = P.G; const n = CLOSE.findIndex(q => now > q[0] && now < q[3]);
  if (n >= 0) {
    const q = CLOSE[n]; k = Math.min(prog(now, q[0], q[1] - q[0]), 1 - prog(now, q[2], q[3] - q[2]));
    g.save(); g.beginPath(); g.rect(0, 0, 0, 0); g.clip(); scene(t, A); g.restore();          // dry run, only to find the heads
    const [F, R] = FOCUS[top ? 'T' : 'B'][n](A), hr = HR * size(t, GROW.T).reduce((a, b) => a * b), z1 = R / hr * (1 + .05 * clamp((now - q[1]) / (q[2] - q[1])));
    z = z0 * Math.pow(z1 / z0, k); const px = lerp(W / 2 + (F[0] - cam) * z0, W / 2, k), py = lerp(P.G + F[1] * z0, top ? 345 : 805, k); ox = px - F[0] * z; oy = py - F[1] * z; A = {};
  }
  const V = p => [ox + p[0] * z, oy + p[1] * z];
  // background drifts less than the figures and falls out of focus
  g.save(); if (k > 0) { const m = 1 + .45 * k, sh = (oy - P.G) * .3; g.translate(W / 2, P.G + sh); g.scale(m, m); g.translate(-W / 2, -P.G); }
  if (k > .05) { const back = g; g = soft1.getContext('2d'); g.setTransform(.5, 0, 0, .5, 0, 0); g.clearRect(0, 0, W, H); sky(P, t, cam, z); g = back; const q = soft2.getContext('2d'); q.clearRect(0, 0, W, H); q.filter = `blur(${2.4 * k}px)`; q.drawImage(soft1, 0, 0); q.filter = 'none'; g.drawImage(soft2, 0, (P.y0 + 6) / 2, W / 2, (P.G + 30 - P.y0) / 2, 0, P.y0 + 6, W, P.G + 30 - P.y0); }
  else sky(P, t, cam, z); if (k > 0) { g.fillStyle = '#10143a'; g.fillRect(-20, P.G - 4, W + 40, 900); g.fillStyle = `rgba(7,11,32,${k})`; g.fillRect(-20, P.G - 1200, W + 40, 1200 - (P.G - P.y0)); }
  g.restore();
  if (!top) { const w = prog(t, 9.2, 1) * .05 + prog(t, 32, 2) * .08 + k * (n > 0 ? .16 : 0), cy = k ? lerp(G2 - 120, 800, k) : G2 - 120; const gr = g.createRadialGradient(W / 2, cy, 30, W / 2, cy, 420); gr.addColorStop(0, `rgba(255,190,100,${w * 1.6})`); gr.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = gr; g.fillRect(0, MID, W, 680); }
  g.save(); g.translate(ox, oy); g.scale(z, z); ground(P, -ox / z, (W - ox) / z);
  const mood = top ? prog(t, 5, 1) * .05 + prog(t, 15.2, 1) * .06 + prog(t, 28, 1) * .08 : 0;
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
