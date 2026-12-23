// Episode 03 remade in the "journey" style (see episode 04): Pandai vs Usaha, a mother and daughter at 3, 8 and 15.
// Top: every "pandai" makes a glass crown bigger, until one failed test shatters it. Bottom: every bit of effort waters a plant that becomes a tree.
const TOTAL = 48.6, END = 40.5;
// Each panel runs on its own story clock so both reactions land at the same moment, in slow motion.
// [video time, story time] pairs, strict JSON on one line each: audio.py reads them too.
const WARP_T = [[0,0],[2.95,2.95],[4.15,3.3],[7.3,6.45],[8.5,6.7],[10.1,6.8],[13.5,10.9],[17.15,14.55],[18.7,14.9],[20.4,15.2],[24.6,19.8],[35.7,30.9],[39.2,32.2],[48.6,41]];
const WARP_B = [[0,0],[2.95,2.95],[4.15,3.3],[8.5,7.65],[10.1,8.2],[13.5,10.9],[18.7,16.1],[20.4,16.7],[28.5,23.5],[35.7,30.7],[39.2,33.6],[48.6,43]];
// Simultaneous close-ups: [zoom starts, zoom done, starts leaving, back to wide]
const CLOSE = [[2.75, 3.25, 4.0, 4.5], [8.25, 8.8, 10.0, 10.6], [18.45, 19, 20.3, 20.9], [35.5, 36.4, 39.1, 40.5]];
const warp = (m, t) => { let i = 0; while (i < m.length - 2 && t > m[i + 1][0]) i++; const [a, b] = [m[i], m[i + 1]]; return a[1] + (t - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); };
let NOW = 0;   // video time: faces, tears and breathing keep real speed while the story slows down
const TXT = {
  handle: 'Psikologi Kanak-kanak', follow: 'Follow untuk lagi',
  endTop: ['DIPUJI KERANA PANDAI.', 'SEKALI GAGAL, DIA BERHENTI.'], endBot: ['DIPUJI KERANA USAHA.', 'SEKALI GAGAL, DIA CUBA LAGI.'],
  note: ['Kanak-kanak yang dipuji “pandai” kurang gigih', 'selepas gagal, berbanding yang dipuji usaha'], ref: 'Mueller & Dweck (1998) · J. Personality & Social Psychology · 6 kajian',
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
const SIGN = [[0, 3], [600, 8], [1200, 15]];
function sky(P, t, cam, z) {
  const y0 = P.y0, G = P.G; const gr = g.createLinearGradient(0, y0, 0, G); gr.addColorStop(0, '#0d0a24'); gr.addColorStop(.5, '#21184a'); gr.addColorStop(1, '#4a3272'); g.fillStyle = gr; g.fillRect(0, y0, W, G - y0 + 40);
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(200,215,255,${(.18 + .3 * rnd(i + 9)) * (.7 + .3 * Math.sin(t * 2 + i))})`; g.beginPath(); g.arc((rnd(i) * 900 - cam * .02 + 900) % 900 - 60, y0 + rnd(i + 50) * (G - y0) * .62, .8 + rnd(i + 3) * 1.1, 0, TAU); g.fill(); }
  // moon
  const mx = 545 - cam * .015, my = P.moonY; const hl = g.createRadialGradient(mx, my, 10, mx, my, 85); hl.addColorStop(0, 'rgba(190,210,255,.35)'); hl.addColorStop(1, 'rgba(190,210,255,0)'); g.fillStyle = hl; g.fillRect(mx - 90, my - 90, 180, 180);
  g.fillStyle = '#e9eefb'; g.beginPath(); g.arc(mx, my, 20, 0, TAU); g.fill(); g.fillStyle = 'rgba(150,165,205,.45)'; [[-6, -4, 4], [6, 5, 3], [3, -9, 2.4]].forEach(([a, b, r]) => { g.beginPath(); g.arc(mx + a, my + b, r, 0, TAU); g.fill(); });
  // rounded hills and pines, parallax
  [[.1, 178, 74, '#30256a', 1], [.2, 128, 58, '#251c55', 2]].forEach(([k, h, r, col, sd]) => { g.fillStyle = col; g.strokeStyle = 'rgba(160,130,235,.28)'; g.lineWidth = 1.5; const o = cam * k; for (let i = Math.floor(o / 105) - 1; i < o / 105 + 9; i++) { const x = i * 105 - o, rr = r + rnd(i * 3 + sd) * 38; g.beginPath(); g.arc(x, G - h + 40 + rnd(i + sd) * 26, rr, Math.PI, 0); g.lineTo(x + rr, G); g.lineTo(x - rr, G); g.fill(); g.beginPath(); g.arc(x, G - h + 40 + rnd(i + sd) * 26, rr, Math.PI * 1.15, -.15 * Math.PI); g.stroke(); } g.fillRect(0, G - h + 58, W, h); });
  [[.32, 120, '#1a1440', 24], [.5, 92, '#120e30', 30]].forEach(([k, h, col, st]) => { g.fillStyle = col; const o = cam * k; for (let i = Math.floor(o / st) - 1; i < (o + W) / st + 2; i++) { const x = i * st - o, hh = h * (.65 + .5 * rnd(i + st)); g.beginPath(); g.moveTo(x - st * .62, G); g.quadraticCurveTo(x - 3, G - hh * .6, x, G - hh); g.quadraticCurveTo(x + 3, G - hh * .6, x + st * .62, G); g.fill(); } });
}
function ground(P, camL, camR) { // world units, y = 0 is the surface
  const gr = g.createLinearGradient(0, 0, 0, 330); gr.addColorStop(0, '#2b215c'); gr.addColorStop(.12, '#1d1745'); gr.addColorStop(1, '#070a1c'); g.fillStyle = gr; g.fillRect(camL - 50, 0, camR - camL + 100, 420);
  g.fillStyle = '#a38fe6'; g.fillRect(camL - 50, -1, camR - camL + 100, 2.6);
  for (let i = Math.floor(camL / 17) - 1; i < camR / 17 + 1; i++) { if (rnd(i) > .45) { const x = i * 17 + rnd(i + 2) * 9; g.strokeStyle = 'rgba(110,140,225,.75)'; g.lineWidth = 1.5; g.lineCap = 'round'; for (let j = -1; j < 2; j++) { g.beginPath(); g.moveTo(x + j * 2.5, 0); g.lineTo(x + j * 4.5, -4 - rnd(i * 3 + j) * 7); g.stroke(); } } g.fillStyle = `rgba(110,135,205,${.12 + .16 * rnd(i + 7)})`; g.beginPath(); g.ellipse(i * 17 + rnd(i) * 12, 14 + rnd(i + 31) * 40, 2 + rnd(i + 5) * 4, 1.5 + rnd(i + 6) * 2, 0, 0, TAU); g.fill(); }
}
function sign(x, n, pop) { g.save(); g.translate(x, 0); g.fillStyle = '#6f8be0'; g.fillRect(-3, -138, 6, 138); g.translate(0, -166); const k = 1 + .22 * pop; g.scale(k, k); g.shadowColor = 'rgba(255,255,255,.9)'; g.shadowBlur = 26 * pop; g.fillStyle = '#0f1a40'; g.strokeStyle = '#fff'; g.lineWidth = 3.4; g.beginPath(); g.roundRect(-39, -29, 78, 58, 9); g.fill(); g.stroke(); g.shadowBlur = 0; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 30px Poppins'; g.fillText(n, 0, -6); g.font = '600 12px Poppins'; g.fillStyle = '#b9c8f7'; g.fillText('TAHUN', 0, 17); g.restore(); }

// ---------- rig ----------
const INK = '#0a0d1e', LEG = 54, ARM = 38, TOR = 70, HR = 27;
const LOOK = {
  gMum: { skin: '#b9bec9', top: '#8b909e', topD: '#6d7281', leg: '#777c8b', legD: '#5b606e', arm: '#a4a9b6', shoe: '#33363f', sole: '#cfd3dc', scarf: '#626878', rim: INK },
  gKid: { skin: '#e6e9f0', top: '#b3b8c4', topD: '#8f95a3', leg: '#9da2b0', legD: '#7b808e', arm: '#d5d9e3', shoe: '#3a3d47', sole: '#e9ecf2', tail: 1, hair: '#7a8090', rim: INK },
  bMum: { skin: '#6fa6ff', top: '#141a30', topD: '#0c1020', leg: '#10152a', legD: '#090c1a', arm: '#2f7bff', shoe: '#05070f', sole: '#ffffff', scarf: '#2458cf', rim: '#4c6bc4' },
  bKid: { skin: '#8dbcff', top: '#18203c', topD: '#0f1428', leg: '#141a33', legD: '#0c1022', arm: '#6ea8ff', shoe: '#05070f', sole: '#ffffff', tail: 1, hair: '#2a5fd6', rim: '#5877cf' },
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
  const leg = (f, col) => { const an = [f[0], f[1] - 7]; out([h, knee(h, an, LEG), an], 14, col, C.rim); g.fillStyle = C.rim; g.beginPath(); g.roundRect(an[0] - 11, an[1] - 5, 35, 15, 7); g.fill(); g.fillStyle = C.shoe; g.beginPath(); g.roundRect(an[0] - 9, an[1] - 3, 31, 10, 5); g.fill(); g.fillStyle = C.sole; g.fillRect(an[0] - 6, an[1] + 4, 25, 3); };
  out(B, 11.5, C.topD, C.rim); leg(fB, C.legD);
  if (o.bag !== undefined) drawBag(o.bag, h, n, lean, t);
  leg(fF, C.leg);
  if (C.scarf) { const nx = Math.cos(lean), ny = Math.sin(lean); g.fillStyle = C.top; g.strokeStyle = C.rim; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(n[0] - 9 * nx, n[1] - 9 * ny); const hy = Math.min(h[1] + 24, -9); g.lineTo(h[0] - 15, hy); g.quadraticCurveTo(h[0], Math.min(hy + 7, -3), h[0] + 17, hy); g.lineTo(n[0] + 10 * nx, n[1] + 10 * ny); g.closePath(); g.fill(); g.stroke(); }
  else out([h, n], C.w || 20, C.top, C.rim);
  if (o.bag !== undefined) { seg([[n[0] - 7, n[1] + 4], [n[0] + 9, n[1] + 20], [h[0] + 6, h[1] - 18]], 5, '#40506f'); }
  // head
  g.save(); g.translate(...hd); g.rotate((lean * .4 + p.head)); g.scale(hs, hs);
  if (C.scarf) { g.fillStyle = C.scarf; g.strokeStyle = C.rim; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-30, 4); g.bezierCurveTo(-36, -38, 30, -44, 31, -4); g.bezierCurveTo(32, 18, 22, 28, 20, 44); g.quadraticCurveTo(-4, 56, -26, 42); g.quadraticCurveTo(-24, 24, -30, 4); g.fill(); g.stroke(); g.fillStyle = C.skin; g.beginPath(); g.ellipse(6, -1, 22.5, 24, 0, 0, TAU); g.fill(); g.stroke(); }
  else { if (C.tail) { const w = Math.sin(NOW * 3 + o.x * .05) * .12; g.save(); g.translate(-24, -10); g.rotate(.5 + w + lean * .5); g.fillStyle = C.hair; g.strokeStyle = C.rim; g.lineWidth = 2.6; g.beginPath(); g.moveTo(4, -7); g.bezierCurveTo(-26, -16, -30, 18, -12, 34); g.bezierCurveTo(-8, 18, -2, 12, 6, 7); g.fill(); g.stroke(); g.restore(); }
    g.fillStyle = C.rim; g.beginPath(); g.arc(0, 0, HR + 2.4, 0, TAU); g.fill(); g.fillStyle = C.skin; g.beginPath(); g.arc(0, 0, HR, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.arc(-7, -9, 11, 0, TAU); g.fill();
    if (C.hair) { g.fillStyle = o.old && C.old ? C.old : C.hair; g.strokeStyle = C.rim; g.lineWidth = 2.2; g.beginPath(); g.arc(0, 0, HR + 1.5, Math.PI * (C.tail ? .98 : .88), -.42); g.quadraticCurveTo(12, C.tail ? -21 : -18, -6, -17); g.quadraticCurveTo(-18, -14, C.tail ? -20 : -19, C.tail ? -2 : 8); g.closePath(); g.fill(); g.stroke(); if (C.tail) { g.fillStyle = o.bow || '#cfd3dc'; g.beginPath(); g.arc(-25, -13, 5, 0, TAU); g.fill(); g.stroke(); } }
    if (o.phones) { g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(-2, 0, HR + 4, Math.PI * 1.03, -.9); g.stroke(); g.strokeStyle = '#59607a'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#59607a'; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.ellipse(-20, 4, 8, 12, 0, 0, TAU); g.fill(); g.stroke(); } }
  g._skin = C.skin; drawFace(o.mood || 'neutral', NOW + (o.x > 0 ? .7 : 0), o.lx ?? .5, o.ly ?? 0, o.tears || 0);
  if (o.lit) { const L = o.lit * (.8 + .12 * Math.sin(NOW * 9) + .08 * Math.sin(NOW * 23)); g.beginPath(); g.arc(0, 0, HR + 1, 0, TAU); g.clip(); const q = g.createRadialGradient(26, 24, 2, 26, 24, 58); q.addColorStop(0, `rgba(90,225,255,${.6 * L})`); q.addColorStop(1, 'rgba(90,225,255,0)'); g.fillStyle = q; g.fillRect(-40, -40, 80, 80); }
  g.restore();
  if (o.prop) { g.save(); g.translate(...A[2]); o.prop(); g.restore(); }
  out(A, 11.5, C.arm, C.rim); if (o.propTop) { g.save(); g.translate(...A[2]); o.propTop(); g.restore(); }
  g.restore();
  const w = q => [o.x + q[0] * s * F, (o.y || 0) + q[1] * s];
  return { head: w([hd[0], hd[1] - R - 6]), chest: w([n[0] + 14, n[1] + 22]), hand: w(A[2]), bag: w([-26, -hip - TOR * .75]), s };
}
function rock(r, seed, col = '#8a93ab') { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = r * (.82 + .3 * rnd(i + seed)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q * .88); } g.closePath(); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = Math.max(1.6, r * .1); g.lineJoin = 'round'; g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(-r * .6, -r * .25); g.lineTo(-r * .1, -r * .62); g.lineTo(r * .4, -r * .4); g.lineTo(-r * .1, -r * .1); g.fill(); g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.moveTo(r * .75, 0); g.lineTo(r * .3, r * .6); g.lineTo(-r * .3, r * .6); g.lineTo(r * .2, r * .1); g.fill(); }
function drawBag(load, h, n, lean, t) { // bag on the back; load 0..3 stones
  const w = 26 + load * 15, hh = 46 + load * 12, cx = lerp(h[0], n[0], .62) - 12 - w / 2, cy = lerp(h[1], n[1], .5) - load * 3;
  g.save(); g.translate(cx, cy); g.rotate(lean * .8);
  [[0, -.52, 9.5], [-.25, -.58, 12.5], [.2, -.72, 15]].forEach(([x, y, r], i) => { const k = clamp(load - i); if (k > .6) { g.save(); g.translate(x * w, y * hh); rock(r, i * 5 + 2); g.restore(); } });
  g.fillStyle = '#3d4b6e'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(-w / 2, -hh / 2, w, hh, 12); g.fill(); g.stroke(); g.fillStyle = '#4d5d86'; g.beginPath(); g.roundRect(-w / 2 + 4, 0, w - 8, hh * .36, 6); g.fill(); g.stroke();
  g.restore();
}
function glow(x, y, r, rgb, a = 1) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(.25, `rgba(${rgb},${a * .45})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function heartPath(r) { g.beginPath(); g.moveTo(0, r * .9); g.bezierCurveTo(-r * 1.7, -r * .25, -r * .85, -r * 1.35, 0, -r * .5); g.bezierCurveTo(r * .85, -r * 1.35, r * 1.7, -r * .25, 0, r * .9); }
function light(x, y, r, a = 1, t = 0) { glow(x, y, r * 5.5, '255,205,110', .55 * a * (.88 + .12 * Math.sin(t * 5 + x))); g.save(); g.globalAlpha *= a; g.translate(x, y); g.fillStyle = '#ffe9a8'; heartPath(r); g.fill(); g.restore(); }
function drop(x, y, r, a = 1) { glow(x, y, r * 4, '110,175,255', .5 * a); g.save(); g.globalAlpha *= a; g.translate(x, y); g.fillStyle = '#a9d4ff'; g.beginPath(); g.moveTo(0, -r * 1.5); g.quadraticCurveTo(r * 1.3, r * .1, 0, r); g.quadraticCurveTo(-r * 1.3, r * .1, 0, -r * 1.5); g.fill(); g.restore(); }

// ---------- timelines ----------
const KS = [[5, .56, 1.28], [10, .76, 1.12], [15, .95, 1.02]];  // age, body scale, head scale
const T = {}; // top
T.kid = t => track(t, -260, [[0, 2, 60], [7.3, 3.2, 660], [15.9, 3.6, 1306]], q => q < .12 ? q * q / .24 / .94 : q > .9 ? 1 - (1 - q) * (1 - q) / .2 / .94 : (q - .06) / .89);
T.mom = t => track(t, -130, [[0, 2.1, 205], [6.9, 3.1, 815], [15.5, 3.2, 1484], [24.9, .9, 1466]], soft);
const B = {};
B.kid = t => track(t, -260, [[0, 2, 60], [7, .5, 92], [8.5, 2.2, 660], [17.7, 3, 1322]], soft);
B.mom = t => track(t, -130, [[0, 2.1, 205], [8.5, 2.25, 775], [17.7, 3.05, 1444], [27.2, .8, 1420]], soft);
const GROW = { T: [9.55, 18.3], B: [9.8, 19.9] };              // moments the child passes the 10 and 15 signs
const size = (t, G) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(KS[i][1], KS[i + 1][1], q), lerp(KS[i][2], KS[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; [['T', 'kid'], ['T', 'mom'], ['B', 'kid'], ['B', 'mom']].forEach(([p, w]) => { const f = (p === 'T' ? T : B)[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w === 'kid' ? size(t, GROW[p])[0] : 1) * TAU / 136); } PH[p + w] = a; });
const gait = (p, w, t, s) => { const f = (p === 'T' ? T : B)[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[p + w][Math.min(TOTAL * 120, Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys) => { let v = 1; for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };

const pop1 = q => q <= 0 ? 0 : q >= 1 ? 1 : 1 + Math.pow(2, -9 * q) * -Math.cos(q * 9);
// the child's work: her first letter, a hard sum, a failed test
function paper(x, y, k, rot, kind, grey) {
  if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.fillStyle = grey ? '#d3d7e0' : '#fff6e0'; g.strokeStyle = INK; g.lineWidth = 1.8; g.beginPath(); g.roundRect(-19, -23, 38, 46, 3); g.fill(); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (kind === 'A') { g.fillStyle = grey ? '#7d8392' : '#2f6bff'; g.font = '800 31px Poppins'; g.fillText('A', 0, 2); }
  else { g.strokeStyle = 'rgba(60,70,100,.35)'; g.lineWidth = 1.6; [9, 15].forEach(q => { g.beginPath(); g.moveTo(-13, q); g.lineTo(13, q); g.stroke(); });
    if (kind === 'fail') { g.fillStyle = '#d92f2f'; g.font = '800 20px Poppins'; g.fillText('32', 0, -7); g.strokeStyle = '#d92f2f'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, -8, 15, 11, -.1, 0, TAU); g.stroke(); }
    else { g.fillStyle = '#2b3350'; g.font = '800 14px Poppins'; g.fillText('7×8', 0, -13); if (kind === 'ok') { g.strokeStyle = '#1fa463'; g.lineWidth = 4.5; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-9, 5); g.lineTo(-2, 12); g.lineTo(11, -4); g.stroke(); } else { g.fillStyle = '#d98a1f'; g.fillText('= ?', 0, 2); } } }
  g.restore();
}
// glass crown that says PANDAI; w is its width, base sits at y = 0
function crownPath(w) { const h = w * .62; g.beginPath(); g.moveTo(-w * .46, 0); g.lineTo(-w * .54, -h * .8); g.lineTo(-w * .26, -h * .45); g.lineTo(0, -h); g.lineTo(w * .26, -h * .45); g.lineTo(w * .54, -h * .8); g.lineTo(w * .46, 0); g.closePath(); }
function crown(x, y, w, rot, crack = 0) {
  if (w <= 0) return; glow(x, y - w * .3, w * 1.15, '255,205,90', .34 * (1 - crack * .6)); g.save(); g.translate(x, y); g.rotate(rot); g.lineJoin = 'round';
  const h = w * .62, gr = g.createLinearGradient(-w / 2, -h, w / 2, 0); gr.addColorStop(0, '#fff3b8'); gr.addColorStop(.45, '#ffc93f'); gr.addColorStop(1, '#e8971c'); crownPath(w); g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = Math.max(1.6, w * .035); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(-w * .42, -h * .5); g.lineTo(-w * .3, -h * .4); g.lineTo(-w * .32, -h * .32); g.lineTo(-w * .41, -h * .36); g.fill();
  [[-.54, .84], [0, 1.04], [.54, .84]].forEach(([a, b], i) => { g.fillStyle = i === 1 ? '#ff6b7f' : '#7fd4ff'; g.lineWidth = Math.max(1.2, w * .025); g.beginPath(); g.arc(a * w, -b * h, w * .062, 0, TAU); g.fill(); g.stroke(); });
  g.fillStyle = '#7a3b05'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${w * .165}px Poppins`; g.fillText('PANDAI', 0, -h * .19);
  if (crack > 0) { g.save(); crownPath(w); g.clip(); g.strokeStyle = '#3b1c05'; g.lineWidth = Math.max(1.2, w * .024); [[0, -1, .08, -.62, -.07, -.38, .06, 0], [.06, -.55, .28, -.4, .2, -.18, .4, 0], [-.05, -.42, -.24, -.3, -.2, -.12, -.4, .02]].forEach((q, i) => { const n = clamp(crack * 1.6 - i * .3) * 3; g.beginPath(); g.moveTo(q[0] * w, q[1] * h); for (let j = 1; j <= 3; j++) { const f = clamp(n - j + 1); g.lineTo(lerp(q[j * 2 - 2], q[j * 2], f) * w, lerp(q[j * 2 - 1], q[j * 2 + 1], f) * h); } g.stroke(); }); g.restore(); }
  g.restore();
}
function shards(x, y, w, dt) { // the crown in pieces: they fly, fall and stay on the ground
  for (let i = 0; i < 15; i++) { const vx = (i - 7) * 17 + 24 * (rnd(i) - .5), vy = -130 - 150 * rnd(i + 4), y0 = y - w * .3 * rnd(i + 8), land = (-vy + Math.sqrt(vy * vy + 2 * 620 * -y0)) / 620, q = Math.min(dt, land), r = w * (.07 + .08 * rnd(i + 2));
    g.save(); g.translate(x + (i - 7) * w * .06 + vx * q, Math.min(-r * .3, y0 + vy * q + 310 * q * q)); g.rotate(rnd(i) * 6 + q * (rnd(i + 1) - .5) * 16); g.fillStyle = i % 4 ? (i % 2 ? '#ffc93f' : '#ffe48f') : '#e8971c'; g.strokeStyle = INK; g.lineWidth = 1.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-r, r * .6); g.lineTo(-r * .2, -r); g.lineTo(r, r * .3); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  const f = clamp(dt / .5); if (f < 1) { glow(x, y - w * .3, w * (1 + 1.4 * f), '255,225,150', .8 * (1 - f)); }
}
// a plant that grows from a sprout to a tree with glowing hearts
const leaf = (x, y, r, a, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = Math.max(1.4, r * .1); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * .5, -r * .6, r * 1.4, 0); g.quadraticCurveTo(r * .5, r * .6, 0, 0); g.fill(); g.stroke(); g.restore(); };
function plant(x, h, t, a, d, stage) {
  g.fillStyle = '#4a3040'; g.strokeStyle = INK; g.lineWidth = 2; const m = 13 + h * .12; if (t > a - 5) { g.beginPath(); g.ellipse(x, 0, m, m * .36, 0, Math.PI, 0); g.fill(); g.stroke(); }
  if (t < a) return; const q = soft(clamp((t - a) / d)), hh = h * q, sw = Math.sin(NOW * 1.6 + x) * .015 * h, lit = prog(t, a + d, .5);
  if (lit) glow(x, -h * .7, h * .95, '255,200,110', .3 * lit);
  const tw = 3 + h * .075, top = [x + sw, -hh];
  if (stage === 2) { g.fillStyle = '#8a5a3c'; g.beginPath(); g.moveTo(x - tw * q, 0); g.quadraticCurveTo(x - tw * .4, -hh * .3, top[0] - tw * .3, top[1] * .72); g.lineTo(top[0] + tw * .3, top[1] * .72); g.quadraticCurveTo(x + tw * .4, -hh * .3, x + tw * q, 0); g.closePath(); g.lineWidth = 2.6; g.fill(); g.stroke();
    const BL = [[-.34, -.66, .21], [.34, -.68, .21], [-.2, -.88, .22], [.2, -.9, .22], [0, -.74, .25], [0, -1.04, .19]];
    BL.forEach(([bx, by, r], i) => { const k = pop1(clamp((q - .35 - i * .08) / .25)); if (k <= 0) return; g.fillStyle = INK; g.beginPath(); g.arc(x + bx * h + sw, by * h * lerp(.75, 1, q), r * h * k + 2.4, 0, TAU); g.fill(); });
    BL.forEach(([bx, by, r], i) => { const k = pop1(clamp((q - .35 - i * .08) / .25)); if (k <= 0) return; g.fillStyle = ['#2f9e63', '#37a86b', '#3fb574', '#46bd7a', '#54c987', '#62d694'][i]; g.beginPath(); g.arc(x + bx * h + sw, by * h * lerp(.75, 1, q), r * h * k, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.arc(x + bx * h + sw - r * h * .25, by * h * lerp(.75, 1, q) - r * h * .3, r * h * .45 * k, 0, TAU); g.fill(); });
    [[-.4, -.62], [-.14, -.7], [.18, -.62], [.42, -.74], [-.26, -.94], [.06, -.92], [.28, -1], [-.02, -1.12]].forEach(([bx, by], i) => { const k = pop1(clamp((t - a - d - i * .1) / .4)); if (k > 0) light(x + bx * h + sw, by * h, h * .034 * k, 1, NOW + i); });
  } else { seg([[x, 0], [x + sw * .4, -hh * .5], top], tw + 3, INK); seg([[x, 0], [x + sw * .4, -hh * .5], top], tw, '#4fc07c');
    const L = stage ? [[.3, -1, .3], [.42, 1, .3], [.6, -1, .28], [.74, 1, .26], [1, -1, .24], [1, 1, .24]] : [[.98, -1, .5], [.98, 1, .5]];
    L.forEach(([f, sd, r], i) => { const k = pop1(clamp((q - f * .75) / .25)); if (k > 0) leaf(x + sw * f, -hh * f, h * r * k, sd > 0 ? -.45 : Math.PI + .45, i % 2 ? '#62d694' : '#46bd7a'); });
    if (stage && lit) light(top[0], -h - 7, 6 * lit, 1, NOW);
  }
}
function can() { g.save(); g.rotate(.35); g.fillStyle = '#ffb84d'; g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.roundRect(-13, -4, 27, 24, 5); g.fill(); g.stroke(); g.beginPath(); g.moveTo(13, 12); g.lineTo(33, -3); g.lineTo(37, 2); g.lineTo(14, 19); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -5, 10, Math.PI, 0); g.lineWidth = 5.5; g.stroke(); g.strokeStyle = '#ffb84d'; g.lineWidth = 2.6; g.stroke(); g.restore(); }
const dust = (x, k, n = 7, w = 1) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { g.fillStyle = `rgba(150,170,225,${.35 * (1 - k)})`; g.beginPath(); g.arc(x + (i - (n - 1) / 2) * 13 * w * (.6 + k), -4 - k * 13 * rnd(i + 3), 5 + 7 * k, 0, TAU); g.fill(); } };

const BREAK = 20.6, CROWN = [4.6, 13.2, 18.4];                  // the crown lands, grows, grows again; one failed test breaks it
const PLANT = [[152, 44, 5.9, 1.5], [722, 96, 15.1, 1.3], [1384, 205, 27.9, 1.9]];   // x, height, starts, takes
const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Mama, tengok!', 2.3, 3.36, { dx: 20 }); say('Bkid', 'Mama, tengok!', 2.3, 3.36, { dx: 20 });
say('Tmum', 'Pandainya anak mama!', 3.7, 5.4); say('Bmum', 'Kamu cuba banyak kali!', 5.5, 7.1);
say('Tkid', 'Soalan ni susah...', 10.9, 12.3); say('Bkid', 'Soalan ni susah...', 10.9, 12.3, { dx: -95 });
say('Tmum', 'Kamu kan pandai!', 12.5, 14); say('Tkid', 'Tak nak. Takut salah.', 14.15, 14.8); say('Bmum', 'Jom cuba cara lain.', 14.2, 15.8);
say('Tmum', 'Eh, bukan kamu pandai?', 21.2, 22.8); say('Tkid', 'Rupanya saya tak pandai.', 23.3, 24.9, { dx: 30 });
say('Bkid', 'Saya gagal, mama.', 24.7, 26.1); say('Bmum', 'Apa kita boleh cuba?', 26.3, 27.7);
say('Tkid', 'Saya tak nak cuba.', 28, 30.1, { dx: 30 }); say('Bkid', 'Esok saya cuba lagi!', 31, 33.4, { dx: 40 });
const SHOW = { ...STAND, lean: .05, head: -.22, aF: [1.05, .75], aB: [.4, .9] }, READ = { ...STAND, lean: .06, head: .16, aF: [.85, 1.05], aB: [.6, 1.2] };

function topScene(t, A) {
  const [s, hs] = size(t, GROW.T);
  SIGN.forEach(([x, n], i) => sign(x, n, i ? Math.max(0, 1 - Math.abs(t - GROW.T[i - 1] - .15) / .4) : 0));
  const mum = { x: T.mom(t), s: 1, look: 'gMum', ...gait('T', 'mom', t, 1), f: flip(t, [[2.4, -1], [6.4, 1], [11, -1], [15.3, 1], [19.3, -1]]) };
  const PRAISE = { ...STAND, lean: .16, head: .12, aF: [1.15, .35], aB: [.7, .6] };
  mum.pose = track(t, STAND, [[3.5, .4, PRAISE], [5.6, .6, STAND], [12.4, .4, PRAISE], [14.1, .5, { ...STAND, aF: [.4, .5] }], [15.1, .5, STAND], [21, .4, { ...STAND, lean: .1, head: .08, aF: [.95, .6] }], [23.4, .8, { ...STAND, lean: .1, head: .3, aF: [.05, .1], aB: [-.05, .1] }], [25.2, 1, { ...SIT, lean: .16, head: .12, aF: [1.22, .12], aB: [.4, .9] }], [30.7, 1.2, { ...SIT, lean: .2, head: .2, aF: [1.22, .12], aB: [.4, .9] }]]);
  mum.mood = last(t, 'neutral', [[2.6, 'smile'], [3.7, 'talk'], [5.4, 'happy'], [6.6, 'smile'], [11.2, 'neutral'], [12.5, 'talk'], [14, 'smile'], [19.6, 'neutral'], [BREAK, 'shock'], [21.2, 'talk'], [22.8, 'worry'], [25, 'sad']]);
  mum.lx = .8; mum.ly = last(t, 0, [[2.5, .8], [6.4, 0], [11, .5], [15.4, 0], [19.4, .3], [30.4, .1]]); mum.tears = t > 27 ? 1 : 0;
  const kid = { x: T.kid(t), s, hs, look: 'gKid', ...gait('T', 'kid', t, s), f: 1 };
  const LOW = { ...SIT, lean: .22, head: .24, aF: [.5, 1.1], aB: [.45, 1.1] };
  kid.pose = track(t, { ...STAND, aF: [.6, 1.2] }, [[2.1, .3, SHOW], [4.3, .3, { ...STAND, head: -.05 }], [5, .3, { ...STAND, head: -.06, aF: [.7, .9], aB: [.6, .9] }], [6.1, .4, { ...STAND, head: .04 }], [10.3, .4, READ], [12.7, .5, { ...STAND, head: .08, aF: [.25, .3] }], [15.6, .5, { ...STAND, lean: .1, head: .1 }], [19.5, .4, READ], [20.6, .15, { ...STAND, lean: -.1, head: -.08, aF: [.9, .9], aB: [.6, 1.1] }], [22.6, .6, { ...STAND, lean: .12, head: .3, aF: [.15, .2], aB: [.05, .2] }], [24.9, .9, LOW]]);
  kid.lockF = t < 3 || t > 10.3 && t < 12.8;
  kid.mood = last(t, 'smile', [[2.2, 'hope'], [5, 'happy'], [6, 'smile'], [6.45, 'worry'], [8.4, 'neutral'], [10.4, 'worry'], [12.6, 'gulp'], [14.1, 'worry'], [16, 'neutral'], [18.5, 'worry'], [19.8, 'gulp'], [BREAK, 'shock'], [21.6, 'sad'], [23.2, 'cry'], [25, 'sad']]);
  kid.tears = t > 14.7 && t < 15.8 ? 1 : t > 21.6 ? 1 : 0; kid.lx = .7; kid.ly = last(t, 0, [[2.1, -.6], [5, -.7], [6.3, -1], [8.4, 0], [10.3, .7], [12.6, -.5], [14.1, .3], [16, .4], [18.5, -.9], [19.7, .8], [20.7, -.3], [22.6, .8]]);
  A.Tmum = person(mum, t); A.Tkid = person(kid, t);
  // the crown: drops on her head at 3, too big at 8, enormous at 15
  const w = lerp(lerp(34, 60, pop1(clamp((t - CROWN[1]) / .5))), 92, pop1(clamp((t - CROWN[2]) / .5))), fall = clamp((t - CROWN[0]) / .4), top = A.Tkid.head, tilt = kid.pose.lean * .4 + kid.pose.head;
  if (t > CROWN[0] && t < BREAK) { const shake = prog(t, 19.9, .6) * Math.sin(NOW * 55) * 1.6, tip = Math.sin(NOW * 2.6) * .05 * (t > 6 ? 1 : 0); crown(top[0] + shake + tilt * 20 * s, top[1] + 11 * s - (1 - fall * fall) * 70, w, tilt * .8 + tip, clamp((t - 19.9) / .7)); A.Tkid.top = [top[0], top[1] - w * .62 * fall]; }
  else if (t >= BREAK) shards(1306, -205, 92, t - BREAK);
  // her work: held up, then forgotten on the ground
  const H = A.Tkid.hand;
  if (t < 4.4) paper(H[0] + 4, H[1] - 10, .62, .08, 'A'); else { const q = clamp((t - 4.4) / .7); paper(lerp(98, 118, q) + Math.sin(q * 8) * 8 * (1 - q), lerp(-78, -4, q * q), .62, lerp(.1, 1.5, q), 'A', q > .6); }
  if (t > 10.2 && t < 12.9) paper(H[0] + 5, H[1] - 9, .85 * prog(t, 10.2, .25), -.05, 'sum'); else if (t >= 12.9) { const q = clamp((t - 12.9) / 1.2); paper(lerp(704, 730, q) + Math.sin(q * 9) * 13 * (1 - q), lerp(-92, -5, q * q), .85, lerp(0, 1.5, q), 'sum', q > .6); }
  if (t > 19.5 && t < 22.6) paper(H[0] + 5, H[1] - 9, 1 * prog(t, 19.5, .25), -.05, 'fail'); else if (t >= 22.6) { const q = clamp((t - 22.6) / 1.1); paper(lerp(1345, 1378, q) + Math.sin(q * 9) * 12 * (1 - q), lerp(-110, -6, q * q), 1, lerp(0, 1.45, q), 'fail', false); }
  dust(1306, clamp((t - BREAK - .5) / .6), 9, 1.3);
}
function botScene(t, A) {
  const [s, hs] = size(t, GROW.B);
  plant(...PLANT[2].slice(0, 2), t, ...PLANT[2].slice(2), 2);
  const dim = prog(NOW, CLOSE[3][0], .8) * (1 - prog(NOW, CLOSE[3][2], 1)); if (dim > 0) { g.fillStyle = `rgba(24,20,52,${.5 * dim})`; g.fillRect(1240, -320, 290, 320); }   // the tree steps back so the faces read
  SIGN.forEach(([x, n], i) => sign(x, n, i ? Math.max(0, 1 - Math.abs(t - GROW.B[i - 1] - .15) / .4) : 0));
  const mum = { x: B.mom(t), s: 1, look: 'bMum', ...gait('B', 'mom', t, 1), f: flip(t, [[2.4, -1], [8.4, 1], [11, -1], [17.5, 1], [23.9, -1]]) };
  const point = Math.sin((t - 14.2) * 5) * .14 * (t > 14.2 && t < 15.8 ? 1 : 0), LEAN = { ...KNEEL, lean: .22, aF: [.75, .35], aB: [.55, .5] };
  mum.pose = track(t, STAND, [[4.2, .6, { ...KNEEL, aF: [.9, .5] }], [5.6, .4, LEAN], [8.2, .4, STAND], [11.3, .4, { ...STAND, lean: .1, head: .15 }], [13, .6, { ...LEAN, hip: 66, aF: [1.15 + point, .3] }], [17.1, .5, STAND], [24.5, .4, { ...STAND, lean: .05, head: .05, aF: [.4, .5] }], [26.2, .4, { ...STAND, lean: .1, head: .1, aF: [1, .5] }], [27.3, .8, { ...SIT, lean: .04, head: .04, aF: [1, .3], aB: [.5, .6] }]]);
  mum.mood = last(t, 'neutral', [[2.6, 'smile'], [5.4, 'talk'], [7.1, 'happy'], [8.4, 'smile'], [11.2, 'neutral'], [12.6, 'smile'], [14.1, 'talk'], [15.8, 'happy'], [17.6, 'smile'], [24.6, 'neutral'], [26.2, 'talk'], [27.7, 'smile'], [31.6, 'happy']]);
  mum.lx = .7; mum.ly = last(t, 0, [[2.5, .7], [8.4, .1], [11.1, .6], [13.4, .3], [17.5, .1]]);
  const kid = { x: B.kid(t), s, hs, look: 'bKid', bow: '#ffb84d', ...gait('B', 'kid', t, s), f: 1 };
  const WATER = { ...STAND, lean: .1, head: .1, aF: [1.05, .45], aB: [.5, .7] };
  kid.pose = track(t, { ...STAND, aF: [.6, 1.2] }, [[2.1, .3, SHOW], [5.3, .4, WATER], [7.4, .4, { ...STAND, lean: .02, head: -.12, aF: [1.95, .5], aB: [1.85, .5] }], [8.4, .4, STAND], [10.3, .4, READ], [15, .4, { ...STAND, lean: .1, head: .1, aF: [.85, .9], aB: [.9, .7] }], [16.1, .3, { ...STAND, head: -.08, aF: [2.2, .4], aB: [2, .4] }], [17.1, .4, STAND], [22, .4, { ...READ, head: .24 }], [27.3, .8, { ...SIT, lean: .08, head: .1, aF: [.8, .8] }], [28.6, .8, { ...SIT, lean: .02, head: -.06, aF: [.8, .8] }], [30.2, .7, { ...SIT, lean: .04, head: -.04, aF: [.4, .7] }]]);
  if (t > 7.5 && t < 8.4 || t > 16.2 && t < 17.1) kid.y = -Math.abs(Math.sin(NOW * 7)) * 9 * s;
  kid.lockF = t < 3 || t > 10.3 && t < 15 || t > 22;
  kid.mood = last(t, 'smile', [[2.2, 'hope'], [4.4, 'smile'], [7.2, 'happy'], [8.6, 'smile'], [10.4, 'worry'], [13.2, 'neutral'], [15, 'smile'], [15.9, 'happy'], [17.6, 'smile'], [22, 'sad'], [27.4, 'neutral'], [28.6, 'hope'], [30, 'smile'], [31, 'happy']]);
  kid.lx = .7; kid.ly = last(t, 0, [[2.1, -.6], [5.5, .5], [7.3, 0], [10.3, .7], [13, -.2], [14.9, .6], [16, 0], [22, .8], [26.2, -.2], [28.4, -.8], [30.6, -.1]]);
  if (t > 5.2 && t < 7.4) { const q = prog(t, 5.2, .25) * (1 - prog(t, 7.1, .25)); kid.propTop = () => { g.scale(q, q); can(); }; }
  plant(...PLANT[0].slice(0, 2), t, ...PLANT[0].slice(2), 0); plant(...PLANT[1].slice(0, 2), t, ...PLANT[1].slice(2), 1);
  if (t > 27) { A.Bmum = person(mum, t); A.Bkid = person(kid, t); } else { A.Bkid = person(kid, t); A.Bmum = person(mum, t); }
  const H = A.Bkid.hand;
  if (t > 5.6 && t < 7.1) for (let i = 0; i < 6; i++) { const q = (t * 2.2 + i / 6) % 1; drop(H[0] + 21 + q * 14 + rnd(i) * 3, lerp(H[1] + 2, -3, q * q), 2.2, .9); }
  if (t < 5.6) paper(H[0] + 4, H[1] - 10, .62 * (1 - prog(t, 5.1, .35)), .08, 'A');
  if (t > 10.2 && t < 17.6) paper(H[0] + 5, H[1] - 9, .85 * prog(t, 10.2, .25) * (1 - prog(t, 17.2, .35)), -.05, t > 15.7 ? 'ok' : 'sum');
  if (t > 21.9) paper(H[0] + 5, H[1] - 9, prog(t, 21.9, .25), -.05, 'fail');
  PLANT.forEach(([x, h, a, d]) => { const q = clamp((t - a - d) / .8); if (q > 0 && q < 1) { g.strokeStyle = `rgba(190,255,200,${.8 * (1 - q)})`; g.lineWidth = 3; g.beginPath(); g.arc(x, -h * .6, h * (.6 + .9 * q), 0, TAU); g.stroke(); for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + 1, rr = h * (.6 + 1 * q); g.save(); g.globalAlpha = 1 - q; g.translate(x + Math.cos(an) * rr, -h * .6 + Math.sin(an) * rr * .8); g.fillStyle = i % 2 ? '#ffe9a8' : '#8fe8ae'; heartPath(3 + h * .012); g.fill(); g.restore(); } } });
}

// ---------- panels ----------
const PT = { y0: 0, G: G1, moonY: 178, cam: t => track(t, -90, [[0, 2.2, 130], [7, 3.3, 735], [15.6, 3.8, 1384], [24.9, 2, 1388]]), z: t => track(t, 1.12, [[0, 1.5, 1], [2.3, 1.2, 1.16], [6.8, 1, 1], [10.6, 1.4, 1.13], [15.4, 1.2, 1], [19.4, 1, 1.08], [25.2, 3, 1.4], [31, 4, 1.6]]) };
const PB = { y0: MID, G: G2, moonY: 712, cam: t => track(t, -90, [[0, 2.2, 130], [8.4, 2.5, 715], [17.6, 3.2, 1378], [26.6, 1.4, 1370]]), z: t => track(t, 1.1, [[0, 1.5, 1], [4.4, 1.2, 1.18], [8.2, 1, 1], [13, 1.2, 1.14], [17, 1, 1], [24.4, 1, 1.08], [28, 2, 1]]) };
function bubble(b, t, A, P, V) {
  if (t < b.a || t > b.b + .15) return; const an = A[b.who], [sx, sy0] = V(an.top || an.head), sy = sy0 - 12, k = t < b.b ? 1 + Math.pow(2, -9 * clamp((t - b.a) / .4)) * -Math.cos((t - b.a) * 17) : 1 - (t - b.b) / .15;
  g.save(); g.font = '600 25px Poppins'; const w = g.measureText(b.txt).width + 34, h = 48, x = clamp(sx + (b.dx || 0), w / 2 + 22, W - w / 2 - 22), y = Math.max(P.y0 + (P.y0 ? 40 : 150), sy - h / 2 - 8);
  g.translate(sx, sy); g.scale(k, k); g.translate(-sx, -sy); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 14; g.fillStyle = '#f5f8ff'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 12); g.fill(); g.shadowBlur = 0; g.beginPath(); g.moveTo(sx - 10, y + h / 2 - 2); g.lineTo(sx, y + h / 2 + 13); g.lineTo(sx + 10, y + h / 2 - 2); g.fill();
  g.fillStyle = P === PT ? '#39435f' : '#1d5be0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.txt, x, y + 2); g.restore();
}
// what each close-up frames: centre in world units and head radius on screen
const mid = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const headC = q => [q.head[0], q.head[1] + 34 * q.s];
const FOCUS = {
  T: [A => [headC(A.Tkid), 92], A => [headC(A.Tkid), 96], A => [headC(A.Tkid), 96], A => [mid(headC(A.Tkid), headC(A.Tmum), .54), 70]],
  B: [A => [headC(A.Bkid), 92], A => [mid(headC(A.Bkid), headC(A.Bmum), .46), 76], A => [mid(headC(A.Bkid), headC(A.Bmum), .46), 80], A => [mid(headC(A.Bkid), headC(A.Bmum), .45), 84]],
};
function panel(P, scene, now) {
  const top = P === PT, t = warp(top ? WARP_T : WARP_B, now), cam = P.cam(t), z0 = P.z(t); let A = {};
  g.save(); g.beginPath(); g.rect(0, P.y0, W, top ? MID : H - MID); g.clip();
  const hit = top ? (t > BREAK ? Math.exp(-(t - BREAK) * 7) * 1.5 : 0) : 0; g.translate(0, Math.sin(now * 90) * 5 * hit);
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
  else sky(P, t, cam, z); if (k > 0) { g.fillStyle = '#120e30'; g.fillRect(-20, P.G - 4, W + 40, 900); g.fillStyle = `rgba(7,11,32,${k})`; g.fillRect(-20, P.G - 1200, W + 40, 1200 - (P.G - P.y0)); }
  g.restore();
  if (!top) { const w = prog(t, 7.4, 1) * .05 + prog(t, 28, 3) * .08 + k * (n > 0 ? .16 : 0), cy = k ? lerp(G2 - 120, 800, k) : G2 - 120; const gr = g.createRadialGradient(W / 2, cy, 30, W / 2, cy, 420); gr.addColorStop(0, `rgba(255,190,100,${w * 1.6})`); gr.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = gr; g.fillRect(0, MID, W, 680); }
  g.save(); g.translate(ox, oy); g.scale(z, z); ground(P, -ox / z, (W - ox) / z);
  const mood = top ? prog(t, 6, 1) * .06 + prog(t, 14, 1) * .08 + prog(t, 23.4, 2) * .12 : 0;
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
