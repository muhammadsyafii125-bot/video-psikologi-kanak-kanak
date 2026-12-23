// Episode 05: Skrin vs Main Bersama. "Journey" style (see episode 04), a father and daughter at 3, 8 and 15.
// Top: every invitation is answered with a screen, and the screen grows until it is a wall. Bottom: every "jom" adds to a house of blocks.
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
  endTop: ['DULU DIA YANG AJAK.', 'SEKARANG AYAH YANG TUNGGU.'], endBot: ['DULU AYAH LUANGKAN MASA.', 'SEKARANG DIA MASIH AJAK.'],
  note: ['Anak 1 hingga 3 tahun: bila masa skrin bertambah,', 'perbualan dengan ibu bapa berkurang'], ref: 'Brushe et al. (2024) · JAMA Pediatrics · 220 keluarga',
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
  gDad: { skin: '#b9bec9', top: '#8b909e', topD: '#6d7281', leg: '#777c8b', legD: '#5b606e', arm: '#a4a9b6', shoe: '#33363f', sole: '#cfd3dc', w: 27, hair: '#4a4f5c', old: '#9aa0ae', rim: INK },
  gKid: { skin: '#e6e9f0', top: '#b3b8c4', topD: '#8f95a3', leg: '#9da2b0', legD: '#7b808e', arm: '#d5d9e3', shoe: '#3a3d47', sole: '#e9ecf2', tail: 1, hair: '#7a8090', rim: INK },
  bDad: { skin: '#6fa6ff', top: '#141a30', topD: '#0c1020', leg: '#10152a', legD: '#090c1a', arm: '#2f7bff', shoe: '#05070f', sole: '#ffffff', w: 27, hair: '#1a3f9e', old: '#9db8f0', rim: '#4c6bc4' },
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

const phone = () => { g.save(); g.rotate(.5); g.fillStyle = '#0b1024'; g.strokeStyle = '#dfe6fb'; g.lineWidth = 2; g.beginPath(); g.roundRect(-8, -26, 16, 30, 4); g.fill(); g.stroke(); g.fillStyle = '#9fd0ff'; g.fillRect(-5, -22, 10, 21); g.restore(); glow(-8, -14, 60, '150,200,255', .3); };
function block(x, y, r, col, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = Math.max(1.4, r * .14); g.beginPath(); g.roundRect(-r, -r, r * 2, r * 2, r * .22); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-r * .72, -r * .74, r * 1.3, r * .24); g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.arc(0, r * .12, r * .38, 0, TAU); g.fill(); g.restore(); }
// a screen: small in the hand at 3, a wall at 15
function screen(x, y, w, h, rot, on = 1) {
  const f = .85 + .1 * Math.sin(NOW * 9) + .05 * Math.sin(NOW * 23); glow(x - w * .4, y, h * 1.5, '80,215,255', .42 * f * on);
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#0a0f22'; g.strokeStyle = '#dbe6ff'; g.lineWidth = Math.max(1.4, w * .05); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, w * .14); g.fill(); g.stroke();
  const b = w * .1, gr = g.createLinearGradient(0, -h / 2, 0, h / 2), hue = 190 + 22 * Math.sin(NOW * 2.3); gr.addColorStop(0, `hsl(${hue},95%,${76 * f}%)`); gr.addColorStop(1, `hsl(${hue + 28},90%,${56 * f}%)`); g.fillStyle = gr; g.beginPath(); g.roundRect(-w / 2 + b, -h / 2 + b, w - 2 * b, h - 2 * b, w * .06); g.fill();
  const q = w * .2; g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(-q * .7, -q); g.lineTo(q, 0); g.lineTo(-q * .7, q); g.fill(); g.restore();
}
// the drawing: a house, father and child
function paper(x, y, k, rot, warm) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.fillStyle = warm ? '#fff6e0' : '#dfe3ec'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.rect(-24, -18, 48, 36); g.fill(); g.stroke(); g.lineWidth = 2; g.lineJoin = 'round'; g.strokeStyle = warm ? '#e2574c' : '#767c8b'; g.strokeRect(-17, -2, 15, 13); g.beginPath(); g.moveTo(-20, -2); g.lineTo(-9.5, -12); g.lineTo(1, -2); g.stroke(); g.strokeStyle = warm ? '#2f6bff' : '#8a90a0'; [[8, -6, 1], [17, 0, .7]].forEach(([a, b, q]) => { g.beginPath(); g.arc(a, b, 3.2 * q, 0, TAU); g.moveTo(a, b + 3 * q); g.lineTo(a, b + 11 * q); g.moveTo(a - 4 * q, b + 6 * q); g.lineTo(a + 4 * q, b + 6 * q); g.stroke(); }); g.restore(); }
const COL = ['#ffb84d', '#ff7d6b', '#7ed0a6', '#ffe08a', '#b79cff'];
const pop1 = q => q <= 0 ? 0 : q >= 1 ? 1 : 1 + Math.pow(2, -9 * q) * -Math.cos(q * 9);
function house(x, w, t, a, d) { // nine blocks drop in one by one, then the roof, then the window lights up
  if (t < a) return; const r = w / 6, k = i => clamp((t - a - i / 11 * d) / .28);
  const lit = prog(t, a + d, .5); if (lit) glow(x, -w * .5, w * 1.25, '255,195,100', .3 * lit);
  for (let i = 0; i < 9; i++) { const q = k(i); if (q <= 0) continue; const cx = x + (i % 3 - 1) * r * 2, cy = -r - Math.floor(i / 3) * r * 2; g.save(); g.globalAlpha = clamp(q * 3); block(cx, cy - (1 - q * q) * 60, r, COL[(i * 2 + Math.floor(i / 3)) % 5]); g.restore(); }
  const q = pop1(clamp((t - a - .84 * d) / .4)); if (q > 0) { g.save(); g.translate(x, -w); g.scale(q, q); g.fillStyle = '#e2574c'; g.strokeStyle = INK; g.lineWidth = Math.max(1.6, w * .02); g.lineJoin = 'round'; g.beginPath(); g.moveTo(-w * .62, 0); g.lineTo(0, -w * .42); g.lineTo(w * .62, 0); g.closePath(); g.fill(); g.stroke(); g.translate(0, -w * .15); g.fillStyle = '#ffe9a8'; heartPath(w * .07); g.fill(); g.restore(); }
  if (lit) { g.save(); g.globalAlpha = lit; g.fillStyle = '#ffdf8f'; g.strokeStyle = INK; g.lineWidth = Math.max(1.4, w * .018); g.beginPath(); g.roundRect(x - r * .8, -r * 5.7, r * 1.6, r * 1.6, r * .2); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x, -r * 5.7); g.lineTo(x, -r * 4.1); g.moveTo(x - r * .8, -r * 4.9); g.lineTo(x + r * .8, -r * 4.9); g.stroke(); g.restore(); }
}
const dust = (x, k, n = 7, w = 1) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { g.fillStyle = `rgba(150,170,225,${.35 * (1 - k)})`; g.beginPath(); g.arc(x + (i - (n - 1) / 2) * 13 * w * (.6 + k), -4 - k * 13 * rnd(i + 3), 5 + 7 * k, 0, TAU); g.fill(); } };

const WALL = 20.6, NANTI = 23.3;                                // the screen lands as a wall; the echo of dad's own word
const HOUSE = [[150, 44, 5.8, 1.6], [718, 84, 15.1, 1.3], [1372, 200, 27.9, 1.9]];   // x, width, starts, takes
const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Ayah, jom main!', 2.3, 3.36, { dx: 20 }); say('Bkid', 'Ayah, jom main!', 2.3, 3.36, { dx: 20 });
say('Tdad', 'Nah, tengok video.', 3.7, 5.3); say('Bdad', 'Jom! Kita bina.', 5.5, 7.1);
say('Tkid', 'Tengok lukisan saya!', 10.9, 12.3); say('Bkid', 'Tengok lukisan saya!', 10.9, 12.3, { dx: -30 });
say('Tdad', 'Nanti. Main tablet dulu.', 12.5, 14.1); say('Bdad', 'Wah! Ini kita?', 14.2, 15.8);
say('Tdad', 'Jom makan sama-sama?', 21, 22.7); say('Tkid', 'Nanti.', NANTI, 24.9);
say('Bkid', 'Ayah, jom main!', 24.7, 26.1); say('Bdad', 'Jom!', 26.3, 27.3);
say('Tdad', 'Ayah rindu kamu.', 27.7, 30.1); say('Bkid', 'Macam dulu-dulu.', 31, 33.4, { dx: 40 });
const HOLD = { aF: [.35, 1.35], aB: [.3, 1.3] };

function topScene(t, A) {
  const [s, hs] = size(t, GROW.T);
  SIGN.forEach(([x, n], i) => sign(x, n, i ? Math.max(0, 1 - Math.abs(t - GROW.T[i - 1] - .15) / .4) : 0));
  const dad = { x: T.mom(t), s: 1, look: 'gDad', old: t > 18.3, ...gait('T', 'mom', t, 1), f: flip(t, [[3.3, -1], [6.4, 1], [12.3, -1], [15.3, 1], [19.3, -1]]) };
  const PHONE = { ...STAND, aF: [.7, 1.75], head: .22 };
  dad.pose = track(t, PHONE, [[3.4, .35, { ...STAND, lean: .3, head: .1, aF: [1.05, .2] }], [5.1, .5, STAND], [6.6, .5, PHONE], [15.1, .5, STAND], [20.7, .5, { ...STAND, lean: .12, head: .1, aF: [1.1, .5] }], [22.6, .4, { ...STAND, aF: [.5, .5] }], [23.7, .8, { ...STAND, lean: .1, head: .32, aF: [.05, .1], aB: [-.05, .1] }], [25.2, 1, { ...SIT, lean: .16, head: .12, aF: [1.22, .12], aB: [.4, .9] }], [30.7, 1.2, { ...SIT, lean: .2, head: .2, aF: [1.22, .12], aB: [.4, .9] }]]);
  dad.mood = last(t, 'neutral', [[12.4, 'neutral'], [18.9, 'smile'], [20.8, 'talk'], [22.7, 'smile'], [NANTI + .3, 'worry'], [25, 'sad']]);
  dad.lx = .8; dad.ly = last(t, .9, [[3.3, .8], [6.4, .9], [15.4, 0], [19.4, .3], [25, .3], [30.4, .1]]); dad.tears = t > 27 ? 1 : 0;
  if (t < 3.35 || t > 6.7 && t < 15.3) { dad.prop = phone; dad.lockF = 1; }
  // child: small screen (from 4.8), larger one at 8, a wall at 15
  const kid = { x: T.kid(t), s, hs, look: 'gKid', ...gait('T', 'kid', t, s), f: 1, phones: t > 18.45 };
  const DOWN = { ...STAND, ...HOLD, lean: .1, head: .22 }, LOW = { ...SIT, lean: .3, head: .22, aF: [.5, 1.1], aB: [.45, 1.1] };
  kid.pose = track(t, { ...STAND, aF: [.6, 1.2] }, [[2.1, .3, { ...STAND, lean: .05, head: -.22, aF: [1.05, .75], aB: [.4, .9] }], [3.7, .4, { ...STAND, head: -.12, aF: [.8, .7] }], [4.7, .5, { ...STAND, ...HOLD, head: .05 }], [5.6, .8, DOWN], [10.3, .4, { ...STAND, head: -.2, aF: [1, .8], aB: [.8, .95] }], [12.7, .5, { ...STAND, head: .2, aF: [.25, .3] }], [13.9, .5, { ...DOWN, head: .12 }], [15.3, .5, DOWN], [19.6, .8, LOW]]);
  kid.lockF = t < 3 || t > 5 && t < 10.3 || t > 14; kid.lockB = t > 5 && t < 10.3 || t > 14;
  kid.mood = last(t, 'smile', [[2.2, 'hope'], [3.5, 'smile'], [4, 'neutral'], [5.1, 'smile'], [5.9, 'neutral'], [6.35, 'blank'], [10.3, 'hope'], [12.6, 'worry'], [13.3, 'sad'], [15.9, 'blank']]);
  kid.tears = t > 14.4 && t < 15.8 ? 1 : 0; kid.lx = .7; kid.ly = last(t, 0, [[2.1, -.6], [4.2, .3], [5.2, .8], [10.3, -.6], [12.7, .6], [14.7, -.1], [15.35, .8], [20.6, .1]]);
  kid.lit = clamp(prog(t, 4.9, .5) - prog(t, 10.1, .3) + prog(t, 14, .5));
  // the screen goes with them; lowered while the drawing is up
  const g1 = prog(t, GROW.T[0], .45), up = prog(t, 19.7, WALL - 19.7), low = prog(t, 10, .4) - prog(t, 13.7, .5), w = lerp(lerp(25, 42, g1), 52, up), h = lerp(lerp(34, 58, g1), 214, up);
  const spot = [kid.x - 14 * s, -58 * s];
  if (low > .5) screen(...spot, w, h, .15, .4);
  A.Tdad = person(dad, t); A.Tkid = person(kid, t);
  if (t > 3.5 && low <= .5) { const give = soft(clamp((t - 4.25) / .55)), K = A.Tkid.hand, D = A.Tdad.hand; let p = [lerp(D[0], K[0] + 3, give), lerp(D[1], K[1], give)]; p = [lerp(p[0], spot[0], low * 2 * .5), lerp(p[1], spot[1], low * .5)];
    const lift = Math.sin(clamp(up) * Math.PI) * 60; screen(lerp(p[0], 1392, up), lerp(p[1], -h / 2, up) - lift, w * Math.min(1, prog(t, 3.5, .3)), h * Math.min(1, prog(t, 3.5, .3)), lerp(-.3, 0, up)); }
  // the block she brought, dropped and left behind
  if (t < 4.55) block(A.Tkid.hand[0] + 3, A.Tkid.hand[1] - 7, 8, '#ffb84d', .1); else { const q = t - 4.55, y = Math.min(-8, -92 + 700 * q * q); block(108 + Math.min(q, .35) * 26, y, 8, '#c9a266', Math.min(q, .35) * 4.6 + .1); }
  if (t > 10.2 && t < 12.9) paper(A.Tkid.hand[0] + 5, A.Tkid.hand[1] - 9, .95 * prog(t, 10.2, .25), -.05, true);
  else if (t >= 12.9) { const q = clamp((t - 12.9) / 1.3); paper(lerp(704, 727, q) + Math.sin(q * 9) * 13 * (1 - q), lerp(-92, -5, q * q), .95, Math.sin(q * 8) * .5 * (1 - q) + 1.45 * 0, false); }
  dust(1392, clamp((t - WALL) / .6), 9, 1.2); dust(kid.x, clamp((t - 20.3) / .5), 5);
}
function botScene(t, A) {
  const [s, hs] = size(t, GROW.B);
  HOUSE.slice(2).forEach(h => house(h[0], h[1], t, h[2], h[3]));
  const dim = prog(NOW, CLOSE[3][0], .8) * (1 - prog(NOW, CLOSE[3][2], 1)); if (dim > 0) { g.fillStyle = `rgba(34,20,52,${.66 * dim})`; g.fillRect(1240, -320, 270, 320); }   // the house steps back so the faces read
  SIGN.forEach(([x, n], i) => sign(x, n, i ? Math.max(0, 1 - Math.abs(t - GROW.B[i - 1] - .15) / .4) : 0));
  const dad = { x: B.mom(t), s: 1, look: 'bDad', old: t > 19.9, ...gait('B', 'mom', t, 1), f: flip(t, [[3.6, -1], [8.4, 1], [11, -1], [17.5, 1], [24.4, -1], [27.3, 1]]) };
  const place = Math.sin((t - 5.8) * 6) * .16 * (t > 5.8 && t < 7.4 || t > 15.1 && t < 16.4 ? 1 : 0), PLAY = { ...KNEEL, lean: .22, aF: [.75 + place, .35], aB: [.55 - place, .5] };
  dad.pose = track(t, { ...STAND, aF: [.7, 1.75], head: .22 }, [[3.3, .4, STAND], [4.2, .6, { ...KNEEL, aF: [.9, .5] }], [5.6, .4, PLAY], [8.2, .4, STAND], [11.3, .4, { ...STAND, lean: .1, head: .15 }], [13, .6, { ...PLAY, hip: 66 }], [17.1, .5, STAND], [24.5, .4, { ...STAND, lean: .05, head: .05, aF: [.4, .5] }], [27.2, .8, { ...SIT, lean: .02, head: .02, aF: [.6, .5], aB: [-.95, -.35] }]]);
  dad.mood = last(t, 'neutral', [[3.4, 'smile'], [5.4, 'talk'], [7.1, 'happy'], [8.4, 'smile'], [11.2, 'smile'], [14.1, 'talk'], [15.8, 'happy'], [17.6, 'smile'], [26.2, 'talk'], [27.4, 'smile'], [31.4, 'happy']]);
  dad.lx = last(t, .7, [[27.3, -.8]]); dad.ly = last(t, .9, [[3.3, .7], [8.4, .1], [11.1, .6], [13.4, .3], [17.5, .1]]);
  if (t < 3.3) { dad.prop = phone; dad.lockF = 1; }
  const kid = { x: B.kid(t), s, hs, look: 'bKid', bow: '#ffb84d', ...gait('B', 'kid', t, s), f: 1 };
  kid.pose = track(t, { ...STAND, aF: [.6, 1.2] }, [[2.1, .3, { ...STAND, lean: .05, head: -.22, aF: [1.05, .75], aB: [.4, .9] }], [5.5, .4, { ...STAND, lean: .12, head: .05, aF: [.7 - place, .6], aB: [.6 + place, .6] }], [7.4, .4, { ...STAND, lean: .02, head: -.12, aF: [2.3, .3], aB: [2.1, .3] }], [8.4, .4, STAND], [10.3, .4, { ...STAND, head: -.2, aF: [1, .8], aB: [.8, .95] }], [15, .4, { ...STAND, lean: .1, aF: [.75, .5], aB: [.6, .6] }], [16.1, .3, { ...STAND, head: -.08, aF: [2.2, .4], aB: [2, .4] }], [17.1, .4, STAND], [24.1, .4, { ...STAND, lean: .04, head: -.1, aF: [1.05, .75] }], [27.2, .8, { ...SIT, lean: .06, head: -.02 }], [31, .7, { ...SIT, lean: .14, head: .16 }]]);
  if (t > 7.5 && t < 8.4 || t > 16.2 && t < 17.1) kid.y = -Math.abs(Math.sin(NOW * 7)) * 9 * s;
  kid.lockF = t < 3 || t > 24 && t < 27;
  kid.mood = last(t, 'smile', [[2.2, 'hope'], [4.4, 'smile'], [7.2, 'happy'], [8.6, 'smile'], [10.3, 'hope'], [12.6, 'smile'], [15.9, 'happy'], [17.6, 'smile'], [24.5, 'hope'], [26.2, 'smile'], [31, 'happy']]);
  kid.lx = .7; kid.ly = last(t, 0, [[2.1, -.6], [5.5, .5], [7.3, 0], [10.3, -.5], [14.9, .3], [16, 0], [24.4, -.2], [28, -.1]]);
  HOUSE.slice(0, 2).forEach(h => house(h[0], h[1], t, h[2], h[3]));
  if (t > 27) { A.Bdad = person(dad, t); A.Bkid = person(kid, t); } else { A.Bkid = person(kid, t); A.Bdad = person(dad, t); }
  const put = soft(clamp((t - 5.5) / .4)), H = A.Bkid.hand;
  if (t < 5.95) block(lerp(H[0] + 3, 136, put), lerp(H[1] - 7, -8, put), 8, '#ffb84d', .1 * (1 - put));
  if (t > 10.2 && t < 15.3) { const q = soft(clamp((t - 14.8) / .45)); paper(lerp(H[0] + 5, 718, q), lerp(H[1] - 9, -45, q), .95 * prog(t, 10.2, .25) * (1 - q * .9), -.05, true); }
  if (t > 24 && t < 28.1) { const q = soft(clamp((t - 27.5) / .5)); block(lerp(H[0] + 3, 1372, q), lerp(H[1] - 7, -30, q), 11 * prog(t, 24, .25), '#ffb84d', .1); }
  HOUSE.forEach(([x, w, a, d]) => { const q = clamp((t - a - d) / .8); if (q > 0 && q < 1) { g.strokeStyle = `rgba(255,220,140,${.8 * (1 - q)})`; g.lineWidth = 3; g.beginPath(); g.arc(x, -w * .6, w * (.6 + .9 * q), 0, TAU); g.stroke(); for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + 1, rr = w * (.6 + 1 * q); g.save(); g.globalAlpha = 1 - q; g.translate(x + Math.cos(an) * rr, -w * .6 + Math.sin(an) * rr * .8); g.fillStyle = i % 2 ? '#ffe9a8' : '#ff9d8f'; heartPath(3 + w * .012); g.fill(); g.restore(); } } });
}

// ---------- panels ----------
const PT = { y0: 0, G: G1, moonY: 178, cam: t => track(t, -90, [[0, 2.2, 130], [7, 3.3, 735], [15.6, 3.8, 1384], [24.9, 2, 1388]]), z: t => track(t, 1.12, [[0, 1.5, 1], [2.3, 1.2, 1.16], [6.8, 1, 1], [10.6, 1.4, 1.13], [15.4, 1.2, 1], [19.4, 1, 1.08], [25.2, 3, 1.4], [31, 4, 1.6]]) };
const PB = { y0: MID, G: G2, moonY: 712, cam: t => track(t, -90, [[0, 2.2, 130], [8.4, 2.5, 715], [17.6, 3.2, 1378], [26.6, 1.4, 1370]]), z: t => track(t, 1.1, [[0, 1.5, 1], [4.4, 1.2, 1.18], [8.2, 1, 1], [13, 1.2, 1.14], [17, 1, 1], [24.4, 1, 1.08], [28, 2, 1]]) };
function bubble(b, t, A, P, V) {
  if (t < b.a || t > b.b + .15) return; const an = A[b.who], [sx, sy0] = V(an.head), sy = sy0 - 12, k = t < b.b ? 1 + Math.pow(2, -9 * clamp((t - b.a) / .4)) * -Math.cos((t - b.a) * 17) : 1 - (t - b.b) / .15;
  g.save(); g.font = '600 25px Poppins'; const w = g.measureText(b.txt).width + 34, h = 48, x = clamp(sx + (b.dx || 0), w / 2 + 22, W - w / 2 - 22), y = Math.max(P.y0 + (P.y0 ? 40 : 150), sy - h / 2 - 8);
  g.translate(sx, sy); g.scale(k, k); g.translate(-sx, -sy); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 14; g.fillStyle = '#f5f8ff'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 12); g.fill(); g.shadowBlur = 0; g.beginPath(); g.moveTo(sx - 10, y + h / 2 - 2); g.lineTo(sx, y + h / 2 + 13); g.lineTo(sx + 10, y + h / 2 - 2); g.fill();
  g.fillStyle = P === PT ? '#39435f' : '#1d5be0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.txt, x, y + 2); g.restore();
}
// what each close-up frames: centre in world units and head radius on screen
const mid = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const headC = q => [q.head[0], q.head[1] + 34 * q.s];
const FOCUS = {
  T: [A => [headC(A.Tkid), 92], A => [headC(A.Tkid), 96], A => [headC(A.Tkid), 96], A => [mid(headC(A.Tkid), headC(A.Tdad), .54), 70]],
  B: [A => [headC(A.Bkid), 92], A => [mid(headC(A.Bkid), headC(A.Bdad), .46), 76], A => [mid(headC(A.Bkid), headC(A.Bdad), .46), 80], A => [mid(headC(A.Bkid), headC(A.Bdad), .45), 84]],
};
function panel(P, scene, now) {
  const top = P === PT, t = warp(top ? WARP_T : WARP_B, now), cam = P.cam(t), z0 = P.z(t); let A = {};
  g.save(); g.beginPath(); g.rect(0, P.y0, W, top ? MID : H - MID); g.clip();
  const hit = top ? (t > WALL ? Math.exp(-(t - WALL) * 7) * 1.6 : 0) + (t > NANTI ? Math.exp(-(t - NANTI) * 8) * .7 : 0) : 0; g.translate(0, Math.sin(now * 90) * 5 * hit);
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
