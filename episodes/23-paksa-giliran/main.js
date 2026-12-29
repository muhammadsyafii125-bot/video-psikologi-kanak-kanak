// Episode 23: Paksa Kongsi vs Ajar Giliran (forced sharing vs teaching turns). "Journey" style (see episode 04): a sister at 5, 10 and 15, her little brother and their mother at a funfair.
// The same three requests: her teddy, her robot, her camera. Top: a fairground claw marked KONGSI comes down and takes it, bigger each time.
// Bottom: she finishes, then hands it over herself, and a Ferris wheel (everyone gets a turn) grows and lights up.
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
  endTop: ['BILA DIPAKSA KONGSI,', 'ANAK BELAJAR MENYOROK.'], endBot: ['BILA DIAJAR GILIRAN,', 'ANAK BELAJAR MEMBERI.'],
  note: ['Dalam satu kajian, anak 3 hingga 4 tahun yang memilih sendiri', 'memberi barang miliknya, lebih banyak berkongsi selepas itu'], ref: 'Chernyak et al. (2013) · Psychological Science',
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
  const y0 = P.y0, G = P.G, top = P === PT, C = top ? ['#23273c', '#474b63', '#82849a'] : ['#17457e', '#3f86b0', '#ffc78a']; const gr = g.createLinearGradient(0, y0, 0, G); gr.addColorStop(0, C[0]); gr.addColorStop(.5, C[1]); gr.addColorStop(1, C[2]); g.fillStyle = gr; g.fillRect(0, y0, W, G - y0 + 40);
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
  gKid: { skin: '#e6e9f0', top: '#b3b8c4', topD: '#8f95a3', leg: '#9da2b0', legD: '#7b808e', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', tail: 1, hair: '#7a8090', rim: INK },
  gAdik: { skin: '#eceef4', top: '#c6cad6', topD: '#a2a7b6', leg: '#aab0bf', legD: '#878d9d', arm: '#dde0e9', shoe: '#59607a', sole: '#e9ecf2', hair: '#8d93a3', rim: INK },
  bMum: { skin: '#6fa6ff', top: '#141a30', topD: '#0c1020', leg: '#10152a', legD: '#090c1a', arm: '#2f7bff', shoe: '#05070f', sole: '#ffffff', scarf: '#2458cf', rim: '#4c6bc4' },
  bKid: { skin: '#8dbcff', top: '#e0527f', topD: '#a93a60', leg: '#3a2348', legD: '#281633', arm: '#6ea8ff', shoe: '#ffd35e', sole: '#ffffff', tail: 1, hair: '#2a4fc6', rim: '#1c2350' },
  bAdik: { skin: '#a9ceff', top: '#1f9d8a', topD: '#14695f', leg: '#141a33', legD: '#0c1022', arm: '#8fbcff', shoe: '#ff5a5f', sole: '#ffffff', hair: '#3d62d8', rim: '#1c2350' },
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
const KS = [[5, .56, 1.28], [10, .76, 1.12], [15, .95, 1.02]], KA = [[3, .45, 1.34], [8, .64, 1.18], [13, .83, 1.06]];  // age, body scale, head scale (abang, adik)
const quick = q => q < .12 ? q * q / .24 / .94 : q > .9 ? 1 - (1 - q) * (1 - q) / .2 / .94 : (q - .06) / .89;
const C0 = [165, 880, 1525];   // centre of each of the three yards
const T = {
  kid: t => track(t, -260, [[0, 1.4, 70], [10, 2.6, 785], [20.8, 2.6, 1430]], quick),
  adik: t => track(t, 370, [[9.9, 2.6, 1085], [20.7, 2.6, 1730]], quick),
  dad: t => track(t, -330, [[2.1, .9, -50], [10.1, 2.7, 665], [20.9, 2.7, 1288]], quick),
};
const B = {
  kid: t => track(t, -260, [[0, 1.4, 70], [8.05, .5, 210], [10, 2.6, 785], [17.9, .45, 900], [20.8, 2.6, 1430], [28.7, .8, 1590]], quick),
  adik: T.adik,
  dad: T.dad,
};
const cross = (f, x) => { let t = 0; while (f(t) < x) t += .01; return t; };
const GROW = { T: [cross(T.kid, 600), cross(T.kid, 1225)], B: [cross(B.kid, 600), cross(B.kid, 1225)] };   // moments the brother passes the 10 and 15 signs
const size = (t, G, K = KS) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(K[i][1], K[i + 1][1], q), lerp(K[i][2], K[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; ['T', 'B'].forEach(p => ['kid', 'adik', 'dad'].forEach(w => { const f = (p === 'T' ? T : B)[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w === 'dad' ? 1 : size(t, GROW[p], w === 'kid' ? KS : KA)[0]) * TAU / 136); } PH[p + w] = a; }));
const gait = (p, w, t, s) => { const f = (p === 'T' ? T : B)[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[p + w][Math.min(Math.floor(TOTAL * 120), Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys, v = 1) => { for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };

// ---------- props ----------
const STAMP = [5.35, 15.7, 28.9], GIVE = [8.6, 18.35, 29.9], BOW = [9.1, 19.2, 30.5], SNAP = [33.45];   // STAMP: the claw closes on her toy. GIVE: she hands it over herself. BOW: the wheel grows. SNAP: camera flash
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
const disc = (x, y, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); };
function fair(C, i, top) { // striped tent, snack booth, fence and a string of bulbs
  const a = top ? '#5d6274' : ['#d8483f', '#2f8f86', '#8a5bc0'][i], b = top ? '#8a8fa0' : '#ffe9c4', wd = top ? '#6a6e7d' : '#c98b52';
  for (let q = -10; q < 11; q++) { const x = C + q * 32; box(x - 4, -42, 8, 42, 2, wd, 2); } box(C - 330, -34, 660, 7, 2, wd, 2);
  const hx = C - 236, hw = 88; g.save(); g.beginPath(); g.rect(hx - hw, -128, hw * 2, 128); g.fillStyle = b; g.fill(); g.clip(); g.fillStyle = a; for (let q = 0; q < 4; q++) g.fillRect(hx - hw + q * 50.3, -128, 25, 128); g.fillStyle = top ? '#3a3e4c' : '#4a1f38'; g.beginPath(); g.moveTo(hx, -100); g.quadraticCurveTo(hx + 6, -30, hx + 34, 0); g.lineTo(hx - 34, 0); g.quadraticCurveTo(hx - 6, -30, hx, -100); g.fill(); g.restore(); ink(3); g.strokeRect(hx - hw, -128, hw * 2, 128);
  for (let q = 0; q < 6; q++) { g.fillStyle = q % 2 ? b : a; g.beginPath(); g.moveTo(hx, -226); g.lineTo(hx - 104 + q * 34.7, -128); g.lineTo(hx - 104 + (q + 1) * 34.7, -128); g.closePath(); g.fill(); } ink(3); g.beginPath(); g.moveTo(hx, -226); g.lineTo(hx + 104, -128); g.lineTo(hx - 104, -128); g.closePath(); g.stroke();
  for (let q = 0; q < 6; q++) { g.fillStyle = q % 2 ? b : a; ink(2.2); g.beginPath(); g.arc(hx - 86.6 + q * 34.7, -128, 17.3, 0, Math.PI); g.fill(); g.stroke(); }
  seg([[hx, -226], [hx, -252]], 3, INK); g.fillStyle = top ? '#777d90' : '#ffd35e'; g.beginPath(); g.moveTo(hx, -252); g.lineTo(hx + 24 + 3 * Math.sin(NOW * 4), -244); g.lineTo(hx, -236); g.fill();
  const tx = C + 258; if (!top) glow(tx, -95, 90, '255,214,130', .45); box(tx - 56, -64, 112, 64, 4, a, 3); box(tx - 50, -132, 6, 70, 1, wd, 2); box(tx + 44, -132, 6, 70, 1, wd, 2); for (let q = 0; q < 6; q++) { g.fillStyle = q % 2 ? b : a; ink(2.2); g.beginPath(); g.moveTo(tx - 54 + q * 18, -158); g.lineTo(tx - 36 + q * 18, -158); g.lineTo(tx - 44 + q * 22, -126); g.arc(tx - 55 + q * 22, -126, 11, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); }
  const L = q => [lerp(hx + 4, tx, q), lerp(-232, -160, q) + 90 * q * (1 - q)]; g.strokeStyle = 'rgba(225,232,255,.6)'; g.lineWidth = 1.8; g.beginPath(); for (let q = 0; q <= 20; q++) g.lineTo(...L(q / 20)); g.stroke();
  for (let q = 1; q < 11; q++) { const [x, y] = L(q / 11), v = top ? 0 : .6 + .4 * Math.sin(NOW * 3 + q * 2); if (!top) glow(x, y + 6, 18, '255,205,110', .5 * v); g.fillStyle = top ? '#777d90' : ['#ffd35e', '#ff8fa3', '#8fe3ff'][q % 3]; g.beginPath(); g.arc(x, y + 6, 4.6, 0, TAU); g.fill(); }
}
// ---------- the three toys, drawn around their centre ----------
const TOY = [
  top => { const c = top ? '#9a9fae' : '#c98146', l = top ? '#c6cad6' : '#f2cfa0'; [[-9, -19], [9, -19]].forEach(q => disc(...q, 5.5, c, 2.2)); [[-9, 15], [9, 15]].forEach(q => disc(...q, 6.5, c, 2.2)); [[-14, 1], [14, 1]].forEach(q => disc(...q, 5.5, c, 2.2)); disc(0, 6, 13, c, 2.2); disc(0, 7, 7.5, l, .1); disc(0, -11, 12, c, 2.2); g.fillStyle = l; g.beginPath(); g.ellipse(0, -7, 6, 4.5, 0, 0, TAU); g.fill(); g.fillStyle = INK; [[-4.5, -13, 1.8], [4.5, -13, 1.8], [0, -8.5, 2]].forEach(q => { g.beginPath(); g.arc(...q, 0, TAU); g.fill(); }); g.fillStyle = top ? '#6d7281' : '#ff5a5f'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-9, -4); g.lineTo(-9, 5); g.lineTo(9, -4); g.lineTo(9, 5); g.closePath(); g.fill(); },
  top => { const c = top ? '#a4a9b6' : '#3fc7e8', d = top ? '#767b8b' : '#ffb84d', on = Math.sin(NOW * 7) > 0; box(-11, 14, 8, 12, 2, d, 2.2); box(3, 14, 8, 12, 2, d, 2.2); box(-22, -4, 7, 16, 3, d, 2.2); box(15, -4, 7, 16, 3, d, 2.2); box(-15, -7, 30, 23, 4, c, 2.4); disc(0, 4, 5, top ? '#c6cad6' : on ? '#ff5a5f' : '#ffd35e', 2); seg([[0, -26], [0, -34]], 2.6, INK); disc(0, -35, 3.4, top ? '#c6cad6' : on ? '#ffd35e' : '#ff5a5f', 2); box(-12, -27, 24, 19, 5, c, 2.4); g.fillStyle = top ? '#eceef4' : '#fff7c4'; [[-5, -19], [5, -19]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill(); }); seg([[-4, -12.5], [4, -12.5]], 2, INK); },
  top => { const c = top ? '#5b6072' : '#2b3358', d = top ? '#9a9fae' : '#ff8a4c'; box(-8, -23, 16, 9, 3, c, 2.4); box(-25, -16, 50, 33, 6, c, 2.6); g.fillStyle = d; g.fillRect(-23.5, -8, 47, 6); disc(0, 2, 12, '#e9ecf2', 2.4); disc(0, 2, 8, top ? '#767b8b' : '#3f86d0', 2); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(-3, -1, 2.4, 0, TAU); g.fill(); g.fillStyle = '#fff7c4'; g.fillRect(14, -13, 7, 4); },
];
const TK = [.86, 1, 1], WS = [215, 935, 1580];
// where the claw tip is, given her hand K and his hand D
const CK = [.85, 1.15, 1.65];
function clawAt(i, t, K, D) { const q = STAMP[i], a = t - q, top = -300 - 30 * i; if (a < 0) return [K[0], lerp(-820, K[1], soft(clamp((a + 1) / 1)))]; const up = soft(clamp(a / .36)), ac = soft(clamp((a - .28) / .5)), dn = soft(clamp((a - .74) / .36)), hi = -[165, 200, 262][i]; if (a < 1.12) return [lerp(K[0], D[0], ac), lerp(lerp(K[1], hi, up), D[1], dn)]; return [D[0], lerp(D[1], top - 560, soft(clamp((a - 1.15) / 1)))]; }
function claw(i, t, x, y) { // a fairground claw on a cable, marked KONGSI
  const k = CK[i], a = t - STAMP[i], open = a < 0 ? 1 : a < 1.1 ? .12 : 1, sw = Math.sin(t * 5) * .03; g.save(); g.translate(x, y); g.scale(k, k); g.rotate(sw);
  seg([[0, -78], [0, -900]], 6, INK); seg([[0, -78], [0, -900]], 2.6, '#aeb4c4');
  [-1, 0, 1].forEach(s => { const w = 21 + 13 * open, pts = s ? [[s * 12, -40], [s * (w + 6), -20], [s * w * .9, 6], [s * (6 + 17 * open), 22]] : [[0, -40], [0, -24]]; seg(pts, 11, INK); seg(pts, 6, '#d5dae6'); });
  box(-15, -56, 30, 18, 5, '#7d8294', 3); box(-46, -88, 92, 34, 7, '#b5413b', 3); box(-41, -83, 82, 24, 3, '#f3f0ea', 1.8); g.fillStyle = '#c9362f'; g.font = '800 19px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KONGSI', 0, -70); g.restore();
  if (a > 0 && a < .4) { g.strokeStyle = `rgba(235,238,250,${.8 * (1 - a * 2.5)})`; g.lineWidth = 4; g.beginPath(); g.arc(x, y, k * (34 + 130 * a), 0, TAU); g.stroke(); } }
function toys(p, t, A) { const top = p === 'T', K = A[p + 'kid'].hand, D = A[p + 'adik'].hand, G = GROW[p];
  for (let i = 0; i < 3; i++) { const a0 = i ? G[i - 1] : -9, a1 = i < 2 ? G[i] : 99; if (t < a0 || t > a1 + .3) continue; const pop = i ? soft(clamp((t - a0) / .4)) : 1, k = TK[i] * pop * (1 - clamp((t - a1) / .3)); let q, r = 0;
    if (top) { const a = t - STAMP[i]; q = a < 0 ? K : a < 1.12 ? clawAt(i, t, K, D) : D; if (a > 0 && a < 1.12) r = Math.sin(t * 14) * .12; }
    else { const u = soft(clamp((t - GIVE[i]) / .55)); q = [lerp(K[0], D[0], u), lerp(K[1], D[1], u) - 26 * Math.sin(Math.PI * u)]; r = -.25 * Math.sin(Math.PI * u); if (u > 0 && u < 1) glow(q[0], q[1], 70, '255,225,150', .7); }
    g.save(); g.translate(...q); g.rotate(r); g.scale(k, k); TOY[i](top); g.restore(); }
  if (top) STAMP.forEach((q, i) => { if (t > q - 1.02 && t < q + 2.3) claw(i, t, ...clawAt(i, t, K, D)); });
  else { const f = t - SNAP[0]; if (f > 0 && f < .6) { glow(D[0], D[1], 330, '255,255,255', 1 - f / .6); } } }
// ---------- symbol, bottom: a Ferris wheel, everyone gets a turn; more cabins at every age ----------
const WR = [92, 122, 148], WN = [5, 8, 12], HUE = ['#ff5a5f', '#ffd93d', '#3fc7e8', '#ff9a3d', '#b06bf0', '#4fd07a'];
function wheels(t) { BOW.forEach((q, i) => { const u = soft(clamp((t - q) / 1)); if (u <= 0) return; const Rr = WR[i], k = u * (1 + .08 * Math.sin(Math.PI * u)), cy = -(Rr + 30), n = WN[i], rot = NOW * .3 + 3 * (1 - u), hot = Math.exp(-Math.max(0, t - q - 1) * 1.5);
  g.save(); g.translate(WS[i], 0); g.scale(k, k); glow(0, cy, Rr * 1.75, '255,205,130', .3 + .25 * hot);
  out([[-Rr * .55, 0], [0, cy], [Rr * .55, 0]], 7, '#e8edff', INK);
  g.strokeStyle = 'rgba(232,237,255,.75)'; g.lineWidth = 2; for (let j = 0; j < n; j++) { const a = rot + j * TAU / n; g.beginPath(); g.moveTo(0, cy); g.lineTo(Math.cos(a) * Rr, cy + Math.sin(a) * Rr); g.stroke(); }
  [[Rr, 7, INK], [Rr, 3.6, '#ffd98a'], [Rr * .72, 2.4, 'rgba(255,217,138,.8)']].forEach(([r, w, c]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, cy, r, 0, TAU); g.stroke(); });
  for (let j = 0; j < n * 4; j++) { const a = rot + j * TAU / n / 4, v = .5 + .5 * Math.sin(NOW * 6 - j * 1.3); g.fillStyle = `rgba(255,250,215,${.35 + .65 * v})`; g.beginPath(); g.arc(Math.cos(a) * Rr, cy + Math.sin(a) * Rr, 2 + 1.4 * v, 0, TAU); g.fill(); }
  disc(0, cy, 13 + 2 * i, '#ff5a7d', 2.6); g.fillStyle = '#fff'; g.save(); g.translate(0, cy + 1); g.scale(.62 + .08 * i, .62 + .08 * i); g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-17, -3, -8, -15, 0, -6); g.bezierCurveTo(8, -15, 17, -3, 0, 9); g.fill(); g.restore();
  for (let j = 0; j < n; j++) { const a = rot + j * TAU / n, x = Math.cos(a) * Rr, y = cy + Math.sin(a) * Rr; g.save(); g.translate(x, y); g.rotate(Math.sin(NOW * 2 + j) * .08); seg([[0, 0], [0, 7]], 2.4, INK); g.fillStyle = HUE[j % 6]; ink(2.2); g.beginPath(); g.arc(0, 15, 11, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff3cf'; g.fillRect(-9, 15, 18, 6); g.fillStyle = '#5b9bff'; [-4, 4].forEach(s => { g.beginPath(); g.arc(s, 18.5, 3.2, 0, TAU); g.fill(); }); box(-11, 20, 22, 9, 3, HUE[j % 6], 2.2); g.restore(); }
  g.restore(); }); }

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tadik', 'Nak beruang tu!', 2.0, 2.95); say('Badik', 'Nak beruang tu!', 2.0, 2.95);
say('Tkid', 'Kakak baru main...', 3.05, 4.0); say('Bkid', 'Kakak baru main...', 3.05, 4.0);
say('Tdad', 'Kongsi! Bagi adik!', 4.1, 5.1); say('Bdad', 'Habis main, giliran adik.', 5.15, 6.4);
say('Tdad', 'Kan bagus kongsi.', 7.5, 8.35); say('Bkid', 'Nah, giliran adik!', 8.45, 9.6);
say('Tadik', 'Nak main robot!', 13.0, 13.9); say('Badik', 'Nak main robot!', 13.0, 13.9);
say('Tdad', 'Kakak kena mengalah!', 14.0, 14.95); say('Bkid', 'Dua minit lagi, ya?', 14.95, 15.85);
say('Tkid', 'Asyik kakak saja...', 15.9, 16.75); say('Badik', 'Okey, adik tunggu.', 15.9, 16.75);
say('Tadik', 'Yeay, adik punya!', 17.75, 18.6); say('Badik', 'Terima kasih, kakak!', 18.75, 19.85);
say('Tadik', 'Pinjam kamera, kakak?', 24.0, 25.05); say('Badik', 'Pinjam kamera, kakak?', 24.0, 25.05);
say('Tkid', 'Jangan sentuh!', 25.2, 26.2);
say('Tdad', 'Bagi adik! Sekarang!', 27.6, 28.5); say('Bkid', 'Boleh! Kakak ajarkan.', 28.6, 29.8);
say('Tkid', 'Ambillah semuanya!', 29.9, 30.9); say('Bkid', 'Tekan butang ini.', 31.0, 31.9);
say('Tadik', 'Kakak tak sayang adik?', 31.95, 32.95); say('Badik', 'Senyum, kakak!', 33.0, 33.7);
const POINT = { ...STAND, lean: .1, aF: [1.35, .1], aB: [-.35, 1.5] }, HIPS = { ...STAND, aF: [-.35, 1.5], aB: [-.45, 1.5] }, TALK = { ...STAND, lean: .08, aF: [.75, .75] }, LOOKD = { ...STAND, lean: .16, head: .12, aF: [.6, .8] }, SULK = { ...STAND, lean: .02, head: .16, aF: [.75, 1.75], aB: [.65, 1.7] }, DROOP = { ...STAND, lean: .12, head: .24, aF: [.1, .15], aB: [.02, .15] }, KICKP = { ...STAND, lean: -.1, fF: [40, -20], aF: [-.6, .2], aB: [.7, .3] }, REACH = { ...STAND, hip: 96, lean: .28, head: .02, fF: [18, 0], fB: [-20, 0], aF: [1.2, .25], aB: [1.0, .3] }, CHEER = { ...STAND, lean: -.03, aF: [1.25, .85], aB: [-1.2, -.9] }, HEART = { ...STAND, lean: .1, head: .1, aF: [.55, 1.75], aB: [.05, .2] }, PLAY = { ...STAND, aF: [.25, 1.15], aB: [.35, 1.5] }, HOLD = { ...DROOP, aF: [.12, .5] };
const HUG = { ...STAND, aF: [.35, 1.25], aB: [.25, 1.3] }, HIDE = { ...STAND, lean: -.06, aF: [-.75, -.35], aB: [.5, .9] }, OFFER = { ...STAND, lean: .12, aF: [1.05, .35], aB: [.2, .5] }, TAKE = { ...STAND, lean: .06, aF: [1.05, .35], aB: [.9, .4] }, LOST = { ...STAND, lean: .1, aF: [1.5, .5], aB: [1.2, .5] }, SHOOT = { ...STAND, lean: .02, aF: [1.0, .75], aB: [.9, .8] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x - 24, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
function setting(p, t) { const top = p === 'T'; C0.forEach((x, i) => fair(x, i, top)); if (!top) wheels(t); signs(t, GROW[p]); }
function topScene(t, A) {
  const [s, hs] = size(t, GROW.T), [as, ahs] = size(t, GROW.T, KA); setting('T', t);
  const dad = { x: T.dad(t), s: 1, look: 'gMum', f: 1, ...gait('T', 'dad', t, 1) };
  dad.pose = track(t, STAND, [[4, .3, POINT], [5.2, .4, HIPS], [7.4, .3, TALK], [8.6, .4, STAND], [13.9, .3, POINT], [15, .4, HIPS], [20.4, .4, STAND], [25.4, .4, HIPS], [27.5, .3, POINT], [28.7, .4, HIPS]]);
  dad.mood = last(t, 'neutral', [[3.6, 'angry'], [7.5, 'talk'], [8.35, 'smile'], [13.7, 'angry'], [18, 'smile'], [21, 'neutral'], [25.3, 'angry'], [31, 'neutral']]); dad.lx = .7; dad.ly = .4;
  const kid = { x: T.kid(t), s, hs, look: 'gKid', bow: '#d5d9e3', f: flip(t, [[31.0, -1]]), ...gait('T', 'kid', t, s) };
  kid.pose = track(t, HUG, [[5.35, .25, LOST], [6.3, .5, DROOP], [9.6, .4, STAND], [10.3, .5, HUG], [15.7, .25, LOST], [16.4, .5, DROOP], [20.4, .4, STAND], [21.6, .5, HUG], [25.05, .22, HIDE], [28.95, .3, LOST], [30, .5, SULK], [31.2, .5, DROOP]]);
  kid.mood = last(t, 'happy', [[1.6, 'smile'], [2.3, 'worry'], [3.05, 'talk'], [4, 'worry'], [5.35, 'shock'], [6.1, 'cry'], [8.6, 'sad'], [10.5, 'neutral'], [11.4, 'smile'], [13.2, 'worry'], [15.7, 'shock'], [15.95, 'talk'], [16.75, 'sad'], [19.9, 'neutral'], [21.6, 'smile'], [24.2, 'worry'], [25.15, 'angry'], [28.9, 'shock'], [29.8, 'angry'], [31.2, 'sad']]);
  kid.lx = last(t, .7, [[25.4, .8]]); kid.ly = last(t, .1, [[6, .3], [8.6, .4], [10.5, 0], [16.5, .4], [20, 0], [31.2, .5]]); kid.tears = (t > 6 && t < 9.4) || (t > 16.4 && t < 19.8) || t > 31.6 ? 1 : 0;
  const adik = { x: T.adik(t), s: as, hs: ahs, look: 'gAdik', f: flip(t, [[0, -1], [9.75, 1], [12.4, -1], [20.6, 1], [23.2, -1]]), ...gait('T', 'adik', t, as) };
  adik.pose = track(t, STAND, [[1.9, .3, TAKE], [3.2, .4, STAND], [5.6, .4, TAKE], [6.6, .3, HUG], [10.4, .3, STAND], [12.9, .3, TAKE], [14, .4, STAND], [15.9, .4, TAKE], [17, .3, HUG], [21.2, .3, STAND], [23.9, .3, TAKE], [25.3, .4, STAND], [29.1, .4, TAKE], [30.2, .4, HUG]]);
  adik.mood = last(t, 'smile', [[1.9, 'hope'], [3.1, 'neutral'], [6.3, 'happy'], [10, 'smile'], [13, 'hope'], [14, 'neutral'], [16.7, 'happy'], [20.5, 'smile'], [23.9, 'hope'], [25.2, 'worry'], [30, 'worry'], [31.95, 'talk'], [32.95, 'sad']]);
  adik.lx = .6; adik.ly = last(t, .1, [[31, .1]]);
  A.Tdad = person(dad, t); A.Tadik = person(adik, t); A.Tkid = person(kid, t); toys('T', t, A);
}
function botScene(t, A) {
  const [s, hs] = size(t, GROW.B), [as, ahs] = size(t, GROW.B, KA); setting('B', t);
  const dad = { x: B.dad(t), s: 1, look: 'bMum', f: 1, ...gait('B', 'dad', t, 1) };
  dad.pose = track(t, STAND, [[4.05, .5, { ...KNEEL, aF: [.55, .5] }], [5.1, .3, { ...KNEEL, aF: [1.2, .2] }], [6.3, .4, { ...KNEEL, aF: [.55, .5] }], [9.4, .5, STAND], [30.3, .4, HEART]]);
  dad.mood = last(t, 'smile', [[3.1, 'neutral'], [5.15, 'talk'], [6.4, 'smile'], [8.6, 'happy'], [10.5, 'smile'], [18.4, 'happy'], [21, 'smile'], [30, 'happy']]); dad.lx = .7; dad.ly = .3;
  const kid = { x: B.kid(t), s, hs, look: 'bKid', bow: '#ffd35e', f: 1, ...gait('B', 'kid', t, s) };
  kid.pose = track(t, HUG, [[8.4, .25, OFFER], [9.2, .3, CHEER], [9.9, .3, STAND], [10.3, .5, HUG], [18.1, .25, OFFER], [19, .3, CHEER], [20.3, .4, STAND], [21.6, .5, HUG], [29.6, .3, OFFER], [30.7, .4, TALK], [32.2, .5, HEART]]);
  kid.mood = last(t, 'happy', [[1.6, 'smile'], [2.3, 'worry'], [3.05, 'talk'], [4, 'worry'], [6.0, 'hope'], [7.1, 'happy'], [8.1, 'smile'], [8.45, 'talk'], [9.4, 'happy'], [10.5, 'smile'], [14.95, 'talk'], [15.85, 'smile'], [18.4, 'happy'], [21, 'smile'], [25.1, 'hope'], [27, 'happy'], [28.6, 'talk'], [29.8, 'smile'], [31, 'talk'], [31.9, 'smile'], [33.1, 'happy']]);
  kid.lx = last(t, .7, [[4.2, -.6], [6.6, .5]]); kid.ly = last(t, .1, [[4.2, -.3], [6.6, .1]]);
  const adik = { x: B.adik(t), s: as, hs: ahs, look: 'bAdik', f: flip(t, [[0, -1], [9.75, 1], [12.4, -1], [20.6, 1], [23.2, -1]]), ...gait('B', 'adik', t, as) };
  adik.pose = track(t, STAND, [[1.9, .3, TAKE], [3.2, .4, STAND], [8.5, .3, TAKE], [9.3, .3, HUG], [10.4, .3, STAND], [12.9, .3, TAKE], [14, .4, STAND], [18.15, .3, TAKE], [19.1, .3, HUG], [21.2, .3, STAND], [23.9, .3, TAKE], [25.3, .4, STAND], [29.7, .3, TAKE], [30.6, .4, HUG], [32.7, .3, SHOOT], [33.6, .25, HUG]]);
  adik.mood = last(t, 'smile', [[1.9, 'hope'], [3.1, 'neutral'], [5.6, 'smile'], [8.4, 'hope'], [9.2, 'happy'], [10.5, 'smile'], [13, 'hope'], [14, 'neutral'], [15.9, 'talk'], [16.75, 'hope'], [18.6, 'happy'], [21, 'smile'], [23.9, 'hope'], [30, 'happy'], [31, 'smile'], [33, 'talk'], [33.65, 'happy']]);
  adik.lx = .6; adik.ly = last(t, .1, [[31, .5], [32.6, 0]]);
  A.Bdad = person(dad, t); A.Badik = person(adik, t); A.Bkid = person(kid, t); toys('B', t, A);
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
  B: [A => [headC(A.Bkid), 92], A => [headC(A.Badik), 92], A => [headC(A.Bkid), 90], A => [mid(headC(A.Bkid), headC(A.Badik), .5), 62]],
};
const HSIZE = { T: [KS, KS, KS, KS], B: [KS, KA, KS, KS] };
function panel(P, scene, now) {
  const top = P === PT, t = warp(top ? WARP_T : WARP_B, now), cam = P.cam(t), z0 = P.z(t); let A = {};
  g.save(); g.beginPath(); g.rect(0, P.y0, W, top ? MID : H - MID); g.clip();
  const hit = top ? STAMP.reduce((v, q, i) => v + (t > q ? (1 + i * .6) * Math.exp(-(t - q) * 8) : 0), 0) : 0; g.translate(0, Math.sin(now * 90) * 4 * hit);
  // camera: wide framing, pushed in to a face during a close-up
  let k = 0, z = z0, ox = W / 2 - cam * z0, oy = P.G; const n = CLOSE.findIndex(q => now > q[0] && now < q[3]);
  if (n >= 0) {
    const q = CLOSE[n]; k = Math.min(prog(now, q[0], q[1] - q[0]), 1 - prog(now, q[2], q[3] - q[2]));
    g.save(); g.beginPath(); g.rect(0, 0, 0, 0); g.clip(); scene(t, A); g.restore();          // dry run, only to find the heads
    const [F, R] = FOCUS[top ? 'T' : 'B'][n](A), hr = HR * size(t, top ? GROW.T : GROW.B, HSIZE[top ? 'T' : 'B'][n]).reduce((a, b) => a * b), z1 = R / hr * (1 + .05 * clamp((now - q[1]) / (q[2] - q[1])));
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
