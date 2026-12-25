// Episode 10: Upah vs Terima Kasih. "Journey" style (see episode 04), a mother and son at 5, 10 and 15.
// The same boy helps by instinct in both lives. Top: every favour is paid, and a bigger price tag is tied to him. Bottom: every favour is thanked, and heart balloons gather.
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
  endTop: ['SETIAP PERTOLONGAN DIBAYAR.', 'DIA TOLONG KERANA UPAH.'], endBot: ['SETIAP PERTOLONGAN DIHARGAI.', 'DIA TOLONG KERANA SAYANG.'],
  note: ['Bayi 20 bulan yang diberi hadiah kerana menolong jadi kurang', 'menolong selepas itu, berbanding bayi yang dipuji'], ref: 'Warneken et al. (2014) · Motivation Science',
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
const SIGN = [[0, 5], [600, 10], [1200, 15]];
function sky(P, t, cam, z) {
  const y0 = P.y0, G = P.G; const gr = g.createLinearGradient(0, y0, 0, G); gr.addColorStop(0, '#061a2b'); gr.addColorStop(.5, '#0f3a4e'); gr.addColorStop(1, '#2f7272'); g.fillStyle = gr; g.fillRect(0, y0, W, G - y0 + 40);
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(200,215,255,${(.18 + .3 * rnd(i + 9)) * (.7 + .3 * Math.sin(t * 2 + i))})`; g.beginPath(); g.arc((rnd(i) * 900 - cam * .02 + 900) % 900 - 60, y0 + rnd(i + 50) * (G - y0) * .62, .8 + rnd(i + 3) * 1.1, 0, TAU); g.fill(); }
  const dawn = 0;
  // moon
  g.save(); g.globalAlpha = 1 - dawn;
  const mx = 545 - cam * .015, my = P.moonY; const hl = g.createRadialGradient(mx, my, 10, mx, my, 85); hl.addColorStop(0, 'rgba(190,210,255,.35)'); hl.addColorStop(1, 'rgba(190,210,255,0)'); g.fillStyle = hl; g.fillRect(mx - 90, my - 90, 180, 180);
  g.fillStyle = '#e9eefb'; g.beginPath(); g.arc(mx, my, 20, 0, TAU); g.fill(); g.fillStyle = 'rgba(150,165,205,.45)'; [[-6, -4, 4], [6, 5, 3], [3, -9, 2.4]].forEach(([a, b, r]) => { g.beginPath(); g.arc(mx + a, my + b, r, 0, TAU); g.fill(); });
  g.restore();
  // rounded hills and pines, parallax
  [[.1, 178, 74, '#174a5a', 1], [.2, 128, 58, '#113c4c', 2]].forEach(([k, h, r, col, sd]) => { g.fillStyle = col; g.strokeStyle = 'rgba(120,220,215,.25)'; g.lineWidth = 1.5; const o = cam * k; for (let i = Math.floor(o / 105) - 1; i < o / 105 + 9; i++) { const x = i * 105 - o, rr = r + rnd(i * 3 + sd) * 38; g.beginPath(); g.arc(x, G - h + 40 + rnd(i + sd) * 26, rr, Math.PI, 0); g.lineTo(x + rr, G); g.lineTo(x - rr, G); g.fill(); g.beginPath(); g.arc(x, G - h + 40 + rnd(i + sd) * 26, rr, Math.PI * 1.15, -.15 * Math.PI); g.stroke(); } g.fillRect(0, G - h + 58, W, h); });
  [[.32, 120, '#0c2c3a', 24], [.5, 92, '#08202c', 30]].forEach(([k, h, col, st]) => { g.fillStyle = col; const o = cam * k; for (let i = Math.floor(o / st) - 1; i < (o + W) / st + 2; i++) { const x = i * st - o, hh = h * (.65 + .5 * rnd(i + st)); g.beginPath(); g.moveTo(x - st * .62, G); g.quadraticCurveTo(x - 3, G - hh * .6, x, G - hh); g.quadraticCurveTo(x + 3, G - hh * .6, x + st * .62, G); g.fill(); } });
}
function ground(P, camL, camR) { // world units, y = 0 is the surface
  const gr = g.createLinearGradient(0, 0, 0, 330); gr.addColorStop(0, '#17485a'); gr.addColorStop(.12, '#0f3142'); gr.addColorStop(1, '#070a1c'); g.fillStyle = gr; g.fillRect(camL - 50, 0, camR - camL + 100, 420);
  g.fillStyle = '#7fd0c8'; g.fillRect(camL - 50, -1, camR - camL + 100, 2.6);
  for (let i = Math.floor(camL / 17) - 1; i < camR / 17 + 1; i++) { if (rnd(i) > .45) { const x = i * 17 + rnd(i + 2) * 9; g.strokeStyle = 'rgba(110,140,225,.75)'; g.lineWidth = 1.5; g.lineCap = 'round'; for (let j = -1; j < 2; j++) { g.beginPath(); g.moveTo(x + j * 2.5, 0); g.lineTo(x + j * 4.5, -4 - rnd(i * 3 + j) * 7); g.stroke(); } } g.fillStyle = `rgba(110,135,205,${.12 + .16 * rnd(i + 7)})`; g.beginPath(); g.ellipse(i * 17 + rnd(i) * 12, 14 + rnd(i + 31) * 40, 2 + rnd(i + 5) * 4, 1.5 + rnd(i + 6) * 2, 0, 0, TAU); g.fill(); }
}
function sign(x, n, pop) { g.save(); g.translate(x, 0); g.fillStyle = '#6f8be0'; g.fillRect(-3, -138, 6, 138); g.translate(0, -166); const k = 1 + .22 * pop; g.scale(k, k); g.shadowColor = 'rgba(255,255,255,.9)'; g.shadowBlur = 26 * pop; g.fillStyle = '#0f1a40'; g.strokeStyle = '#fff'; g.lineWidth = 3.4; g.beginPath(); g.roundRect(-39, -29, 78, 58, 9); g.fill(); g.stroke(); g.shadowBlur = 0; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 30px Poppins'; g.fillText(n, 0, -6); g.font = '600 12px Poppins'; g.fillStyle = '#b9c8f7'; g.fillText('TAHUN', 0, 17); g.restore(); }

// ---------- rig ----------
const INK = '#0a0d1e', LEG = 54, ARM = 38, TOR = 70, HR = 27;
const LOOK = {
  gMum: { skin: '#b9bec9', top: '#8b909e', topD: '#6d7281', leg: '#777c8b', legD: '#5b606e', arm: '#a4a9b6', shoe: '#33363f', sole: '#cfd3dc', scarf: '#626878', rim: INK },
  gKid: { skin: '#e6e9f0', top: '#b3b8c4', topD: '#8f95a3', leg: '#9da2b0', legD: '#7b808e', arm: '#d5d9e3', shoe: '#3a3d47', sole: '#e9ecf2', hair: '#6d7384', rim: INK },
  bMum: { skin: '#6fa6ff', top: '#141a30', topD: '#0c1020', leg: '#10152a', legD: '#090c1a', arm: '#2f7bff', shoe: '#05070f', sole: '#ffffff', scarf: '#2458cf', rim: '#4c6bc4' },
  bKid: { skin: '#8dbcff', top: '#18203c', topD: '#0f1428', leg: '#141a33', legD: '#0c1022', arm: '#6ea8ff', shoe: '#05070f', sole: '#ffffff', hair: '#2a5fd6', rim: '#5877cf' },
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
T.kid = t => track(t, -260, [[0, 2, 60], [7.3, 3.2, 660], [15.9, 3.6, 1306], [27.4, 1.2, 1246]], q => q < .12 ? q * q / .24 / .94 : q > .9 ? 1 - (1 - q) * (1 - q) / .2 / .94 : (q - .06) / .89);
T.mum = t => track(t, -130, [[0, 2.1, 205], [6.9, 3.1, 815], [15.5, 3.2, 1484]], soft);
const B = {};
B.kid = t => track(t, -260, [[0, 2, 60], [8.5, 2.2, 660], [17.7, 3, 1322]], soft);
B.mum = t => track(t, -130, [[0, 2.1, 205], [8.5, 2.25, 775], [17.7, 3.05, 1444], [27.2, .8, 1444]], soft);
const GROW = { T: [9.55, 18.3], B: [9.8, 19.9] };              // moments the child passes the 10 and 15 signs
const size = (t, G) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(KS[i][1], KS[i + 1][1], q), lerp(KS[i][2], KS[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; [['T', 'kid'], ['T', 'mum'], ['B', 'kid'], ['B', 'mum']].forEach(([p, w]) => { const f = (p === 'T' ? T : B)[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w === 'kid' ? size(t, GROW[p])[0] : 1) * TAU / 136); } PH[p + w] = a; });
const gait = (p, w, t, s) => { const f = (p === 'T' ? T : B)[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[p + w][Math.min(TOTAL * 120, Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys) => { let v = 1; for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };

const pop1 = q => q <= 0 ? 0 : q >= 1 ? 1 : 1 + Math.pow(2, -9 * q) * -Math.cos(q * 9);
// ---------- props ----------
function phone(x, y, k, rot) { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.strokeStyle = INK; g.lineWidth = 2.4; g.lineJoin = 'round'; g.fillStyle = '#e9edf7'; g.beginPath(); g.roundRect(-13, -23, 26, 46, 6); g.fill(); g.stroke(); g.fillStyle = '#7fd4ff'; g.beginPath(); g.roundRect(-9.5, -18, 19, 34, 2); g.fill(); g.restore(); }
function candy(x, y, k) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); seg([[0, 0], [0, 24]], 5, INK); seg([[0, 0], [0, 23]], 2.6, '#fff'); g.fillStyle = '#ff5f8f'; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.arc(0, -8, 13, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i < 26; i++) { const a = i * .42, r = i * .38; g.lineTo(Math.cos(a) * r, -8 + Math.sin(a) * r); } g.stroke(); g.restore(); }
function note(x, y, k, rot) { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.fillStyle = '#7fd69a'; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.roundRect(-25, -14, 50, 28, 3); g.fill(); g.stroke(); g.strokeStyle = '#2d7e5e'; g.lineWidth = 1.5; g.strokeRect(-20.5, -9.5, 41, 19); g.fillStyle = '#1f5f45'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 13px Poppins'; g.fillText('RM5', 0, 1); g.restore(); }
function basket(x, y, rot, full = 1) { // origin = handle
  g.save(); g.translate(x, y); g.rotate(rot); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(0, 20, 20, Math.PI, 0); g.stroke(); g.strokeStyle = '#c98a4a'; g.lineWidth = 3.4; g.stroke();
  if (full > 0) [[-11, 17], [2, 14], [13, 18]].slice(0, Math.ceil(full * 3)).forEach(q => orange(q[0], q[1], 8.5));
  g.fillStyle = '#d99a55'; g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-25, 19); g.lineTo(25, 19); g.lineTo(19, 46); g.lineTo(-19, 46); g.closePath(); g.fill(); g.stroke(); [[-21, 28, 21, 28], [-20, 37, 20, 37]].forEach(q => seg([[q[0], q[1]], [q[2], q[3]]], 1.8, '#93602c')); [-9, 0, 9].forEach(q => seg([[q, 21], [q * .85, 44]], 1.6, '#93602c')); g.restore(); }
function orange(x, y, r = 9) { g.fillStyle = '#ff9d2e'; g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(x - r * .35, y - r * .35, r * .28, 0, TAU); g.fill(); seg([[x, y - r], [x + 4, y - r - 3]], 2.6, '#58b368'); }
// oranges roll out of the basket at t0; each is [ground x, moment it is picked up]; they travel through hand h into basket b
function oranges(t, t0, b, h, list) { list.forEach(([gx, tp], i) => { const a = t0 + i * .07; if (t < a) return; const q = clamp((t - a) / .45), sx = b[0], sy = b[1] + 20; let x = lerp(sx, gx, q), y = lerp(sy, -9, q * q) - Math.sin(clamp(q * 1.4) * Math.PI) * 10; if (tp && t > tp) { const p = soft(clamp((t - tp) / .25)), v = clamp((t - tp - .4) / .4); if (v >= 1) return; x = lerp(lerp(gx, h[0], p), b[0], v); y = lerp(lerp(-9, h[1] - 6, p), b[1] + 16, v) - Math.sin(v * Math.PI) * 24; } orange(x, y); }); }
function broom(h, gx, k = 1) { if (k <= 0) return; g.save(); g.globalAlpha *= k; const f = [gx, -14], d = [h[0] - f[0], h[1] - f[1]], L = Math.hypot(...d), u = [d[0] / L, d[1] / L], tip = [f[0] + u[0] * 118, f[1] + u[1] * 118]; seg([f, tip], 8, INK); seg([f, tip], 4.4, '#c98a4a'); g.translate(...f); g.rotate(Math.atan2(u[0], -u[1])); g.fillStyle = '#f2c65a'; g.strokeStyle = INK; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-7, -8); g.lineTo(7, -8); g.lineTo(17, 15); g.lineTo(-17, 15); g.closePath(); g.fill(); g.stroke(); [-7, 0, 7].forEach(q => seg([[q * .5, -4], [q * 1.2, 13]], 1.5, '#a87a1f')); g.restore(); }
function tree(x) { g.save(); g.translate(x, 0); out([[0, 0], [-3, -80], [2, -120]], 17, '#5c3d5e', INK); out([[-2, -85], [28, -118]], 8, '#5c3d5e', INK); g.strokeStyle = INK; g.lineWidth = 3; const bl = [[-42, -140, 32], [38, -138, 34], [0, -172, 40], [-4, -132, 32]]; bl.forEach(q => { g.beginPath(); g.arc(...q, 0, TAU); g.stroke(); }); bl.forEach((q, i) => { g.fillStyle = ['#c9693f', '#d98445', '#e0964c', '#c9693f'][i]; g.beginPath(); g.arc(...q, 0, TAU); g.fill(); }); g.restore(); }
const GUST = 10.2;
function leaves(t, sweep) { const gone = 1 - prog(t, 21, 1); if (t < GUST || gone <= 0) return; for (let i = 0; i < 22; i++) { const a = GUST + rnd(i) * .5, q = clamp((t - a) / .75); if (q <= 0) continue; const gx = 655 + rnd(i + 40) * 170, px = lerp(gx, 716 + (rnd(i + 9) - .5) * 58, sweep), py = lerp(-4, -4 - rnd(i + 70) * 24, sweep); const x = lerp(870 + (rnd(i + 3) - .5) * 90, px, q) + Math.sin(q * 9 + i) * 14 * (1 - q), y = lerp(-150, py, q); g.save(); g.translate(x, y); g.rotate(i + q * 5 + sweep * 2); g.scale(1.15, 1.15); g.fillStyle = ['#ef8a3c', '#e9b13f', '#d95f45'][i % 3]; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(0, -7, 8, 0); g.quadraticCurveTo(0, 7, -8, 0); g.fill(); g.stroke(); g.restore(); } }
function bench(x) { g.save(); g.translate(x, 0); g.fillStyle = '#a8764f'; g.strokeStyle = INK; g.lineWidth = 2.6; [-34, 26].forEach(q => { g.beginPath(); g.rect(q, -40, 8, 40); g.fill(); g.stroke(); }); g.beginPath(); g.roundRect(-46, -48, 92, 10, 4); g.fill(); g.stroke(); g.restore(); }
function houses(t) { [[-150, 1.05, 0], [330, 1, 1], [455, .8, 2], [1040, 1, 3], [1580, 1, 5]].forEach(([x, k, i]) => { g.save(); g.translate(x, 0); g.scale(k, k); g.fillStyle = '#1d4a5c'; g.strokeStyle = '#5fa3ad'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); g.rect(-46, -92, 92, 94); g.fill(); g.stroke(); g.fillStyle = '#2b6675'; g.beginPath(); g.moveTo(-60, -90); g.lineTo(0, -138); g.lineTo(60, -90); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#123340'; g.beginPath(); g.roundRect(-11, -42, 24, 43, 4); g.fill(); g.stroke(); [-29, 30].forEach((q, j) => { const L = (i + j) % 3 ? .9 : .25; g.fillStyle = `rgba(255,208,120,${L})`; g.beginPath(); g.roundRect(q - 10, -72, 20, 20, 3); g.fill(); g.stroke(); seg([[q, -71], [q, -53]], 1.8, '#5fa3ad'); }); g.restore(); }); }
// ---------- symbols: price tags pile up on one child, heart balloons lift the other ----------
const WAVES = [5.7, 13.75, 21.95];   // each paid favour ties on a bigger price tag
function neck(K) { const s = K.s; return [K.head[0] - 9 * s, K.head[1] + 72 * s]; }
function tags(t, K) {
  if (t < WAVES[0]) return; const u = K.s, [nx, ny] = neck(K), v = clamp((T.kid(t + .05) - T.kid(t - .05)) / 14, -1, 1);
  [[-38, 2, 1.0, '#ffd76a'], [-70, 34, 1.15, '#ffb04d'], [-62, -58, 1.65, '#ff6f61']].forEach(([dx, dy, k, col], i) => { const q = pop1(clamp((t - WAVES[i]) / .6)); if (t < WAVES[i]) return; const sc = u < .7 ? u * 1.25 : u, x = nx + dx * sc - v * 8, y = ny + dy * sc + Math.sin(NOW * 2 + i) * 2;
    [[4.4, INK], [2, '#e9edf7']].forEach(([lw, cc]) => { g.strokeStyle = cc; g.lineWidth = lw; g.beginPath(); g.moveTo(nx, ny); g.quadraticCurveTo((nx + x) / 2, Math.max(ny, y) + 9 * sc, x, y); g.stroke(); });
    g.save(); g.translate(x, y); g.rotate(.14 * Math.sin(NOW * 2.4 + i * 2) + v * .35 + .08); g.scale(q * k * sc, q * k * sc); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 2.8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-9, -7); g.lineTo(9, -7); g.lineTo(23, 7); g.lineTo(23, 43); g.lineTo(-23, 43); g.lineTo(-23, 7); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 1, 4, 0, TAU); g.fill(); g.stroke();
    if (i === 0) candy(0, 23, .72); else { g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${i === 1 ? 17 : 13.5}px Poppins`; g.fillText(i === 1 ? 'RM5' : 'RM50', 0, 26); } g.restore(); });
}
const FREE = [6.95, 14.75, 27.6];    // each sincere thank-you ties on more balloons
const BAL = [[-44, -26, 17, '#ff6b7d', 0], [-78, -52, 17, '#ffc94d', 1], [-34, -78, 18, '#4fd6c2', 1], [-112, -20, 17, '#ff9a5c', 2], [-104, -92, 19, '#b78bff', 2], [-62, -122, 20, '#ff6b7d', 2], [-10, -128, 18, '#ffc94d', 2]];
function balloons(t, K) {
  if (t < FREE[0]) return; const s = K.s, sc = s < .7 ? s * 1.25 : s, [nx, ny] = neck(K), hx = K.head[0], hy = K.head[1] + 34 * s, v = clamp((B.kid(t + .05) - B.kid(t - .05)) / 14, -1, 1);
  const P = BAL.map(([dx, dy, r, col, w], i) => { const q = pop1(clamp((t - FREE[w] - (i % 4) * .13) / .7)); return { q, r: r * sc * q, col, x: lerp(nx, hx + dx * sc - v * 16 + Math.sin(NOW * 1.5 + i * 1.9) * 4, Math.min(1, q)), y: lerp(ny, hy + dy * sc + Math.sin(NOW * 1.9 + i) * 4, Math.min(1, q)) }; }).filter(p => p.q > 0);
  glow(hx - 50 * sc, hy - 50 * sc, 110 * sc, '255,190,130', .22);
  P.forEach(p => { g.strokeStyle = 'rgba(235,240,255,.85)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(nx, ny); g.quadraticCurveTo(p.x - 4, lerp(ny, p.y, .4), p.x, p.y + p.r); g.stroke(); });
  P.forEach(p => { g.save(); g.translate(p.x, p.y); g.rotate(Math.sin(NOW * 1.5 + p.x * .01) * .08); g.fillStyle = p.col; g.strokeStyle = INK; g.lineWidth = 2.4; g.lineJoin = 'round'; heartPath(p.r); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-p.r * .5, -p.r * .42, p.r * .2, p.r * .13, -.6, 0, TAU); g.fill(); g.restore(); });
}
const star = (x, y, r, a) => { g.save(); g.globalAlpha *= a; g.translate(x, y); g.fillStyle = '#ffe9a8'; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU, k = i % 2 ? r * .36 : r; g.lineTo(Math.cos(q) * k, Math.sin(q) * k); } g.fill(); g.restore(); };

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Saya tolong, ibu!', 3.45, 4.7, { dx: -30 }); say('Bkid', 'Saya tolong, ibu!', 3.45, 4.7, { dx: -30 });
say('Tmum', 'Nah, gula-gula upahnya.', 5.0, 6.3); say('Bmum', 'Terima kasih! Lega ibu.', 6.35, 7.55);
say('Tmum', 'Tolong ibu sapu daun?', 10.9, 12.0); say('Bmum', 'Tolong ibu sapu daun?', 10.9, 12.0);
say('Tkid', 'Upahnya berapa, ibu?', 12.15, 13.15, { dx: -20 }); say('Tmum', 'Lima ringgit. Cepat!', 13.3, 14.25);
say('Bmum', 'Terima kasih, sayang. Cepat siap!', 14.4, 15.6);
say('Tmum', 'Aduh! Tolong ibu, nak.', 20.55, 21.55); say('Tkid', 'Berapa ibu nak bayar?', 21.75, 22.9, { dx: -20 });
say('Bkid', 'Ibu duduk. Biar saya.', 23.05, 24.35, { dx: 30 });
say('Tmum', 'Ibu tak ada duit.', 24.7, 25.85); say('Tkid', 'Kalau macam tu, malaslah.', 26.1, 27.35, { dx: -20 });
say('Bmum', 'Baiknya hati anak ibu.', 27.4, 28.75);
say('Tmum', 'Dulu dia tolong tanpa diminta.', 29.2, 30.6); say('Bkid', 'Ibu pun selalu tolong saya.', 31, 33.3, { dx: 50 });
const PICK = { ...KNEEL, lean: .5, head: -.1, aF: [.75, .15], aB: [.2, .4] }, HOLD = { ...STAND, aF: [.5, 1.3] }, CARRY = { ...STAND, aF: [.42, .5] }, SPILL = { ...STAND, lean: .1, head: .1, aF: [.6, .3], aB: [.7, .8] }, GIVE = { ...STAND, lean: .12, head: .12, aF: [1.05, .15] };
const SITB = { hip: 50, lean: .06, head: .1, fF: [50, 0], fB: [36, 0], aF: [.55, .7], aB: [.4, .7] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
const SP3 = { T: 20.3, B: 21 };
const lost = (t, a) => t < a ? 1 : 0;
const ghost = (o, t) => { g.save(); g.beginPath(); g.rect(0, 0, 0, 0); g.clip(); const K = person(o, t); g.restore(); return K; };   // find the neck first: the symbols are tied behind the child

function topScene(t, A) {
  const [s, hs] = size(t, GROW.T); houses(t); tree(880); bench(1590); signs(t, GROW.T); leaves(t, 0);
  const mum = { x: T.mum(t), s: 1, look: 'gMum', ...gait('T', 'mum', t, 1), f: flip(t, [[2.4, -1], [6.7, 1], [10.7, -1], [15.3, 1], [19.7, -1]]) }, sw = Math.sin(NOW * 7) * .12 * (t > 10 && t < 10.7 || t > 11.9 && t < 12.6 ? 1 : 0);
  mum.pose = track(t, CARRY, [[2.2, .25, SPILL], [3.6, .4, CARRY], [4.9, .4, { ...CARRY, lean: .16, head: .14, aB: [.95, .2] }], [6.5, .3, CARRY], [8.9, .4, { ...STAND, aF: [.75 + sw, .3] }], [13.2, .4, { ...STAND, lean: .08, head: .1, aF: [.75, .3], aB: [1.15, .15] }], [14.6, .5, { ...STAND, head: .06, aF: [.6, .3], aB: [.1, .2] }], [16, .4, CARRY], [20.25, .25, SPILL], [21.6, .4, { ...SPILL, lean: .04, aF: [.3, .3] }], [26.6, .9, { ...KNEEL, lean: .26, head: .18, aF: [.7, .3], aB: [.4, .5] }]]);
  mum.lockF = t < 10 || t > 15.8;
  mum.mood = last(t, 'smile', [[2.3, 'shock'], [3.7, 'smile'], [5, 'talk'], [6.3, 'smile'], [7, 'neutral'], [GUST, 'shock'], [10.9, 'talk'], [12, 'smile'], [12.4, 'shock'], [13.3, 'talk'], [14.25, 'worry'], [15.6, 'tired'], [20.3, 'shock'], [21.1, 'worry'], [22, 'shock'], [23.4, 'worry'], [25.8, 'sad']]);
  mum.lx = .7; mum.ly = last(t, 0, [[2.4, .6], [6.7, 0], [GUST, .6], [10.9, .3], [15.4, 0], [20.4, .4], [26, .1], [28, .35], [30.7, .1]]); mum.tears = t > 27.8 ? 1 : 0;
  const kid = { x: T.kid(t), s, hs, look: 'gKid', ...gait('T', 'kid', t, s), f: flip(t, [[27.3, -1]]) };
  kid.pose = track(t, STAND, [[2.3, .25, { ...STAND, lean: .06, head: .06, aF: [.5, .6], aB: [.4, .6] }], [3.45, .35, PICK], [5, .3, STAND], [5.45, .3, HOLD], [7.6, .5, STAND], [10.3, .3, { ...STAND, aF: [.3, .8] }], [12.1, .3, { ...STAND, head: -.08, aF: [1, .75], aB: [.1, .3] }], [13.7, .4, HOLD], [15.6, .4, STAND], [18.4, .4, HOLD], [21.7, .3, { ...HOLD, head: -.05, aB: [.9, .8] }], [23.4, .4, HOLD], [27.3, .4, { ...HOLD, head: .16 }]]);
  kid.lockF = t > 5 && t < 8 || t > 18.4;
  kid.mood = last(t, 'smile', [[2.35, 'shock'], [2.9, 'worry'], [3.45, 'talk'], [4.7, 'smile'], [5.7, 'hope'], [7.4, 'smile'], [GUST, 'shock'], [10.9, 'neutral'], [12.15, 'talk'], [13.15, 'smile'], [13.8, 'hope'], [15.6, 'smile'], [18.4, 'blank'], [20.35, 'neutral'], [21.75, 'talk'], [22.9, 'neutral'], [25.7, 'blank'], [26.1, 'talk'], [27.35, 'blank']]);
  kid.lx = .7; kid.ly = last(t, 0, [[2.3, .7], [3.3, .3], [4.7, -.4], [5.6, .75], [7.4, 0], [GUST, .4], [10.9, -.3], [13.8, .8], [15.6, 0], [18.4, .7], [20.35, .2], [21.7, -.1], [25, .1], [27.4, .7]]);
  const K = ghost(kid, t); tags(t, K);
  A.Tmum = person(mum, t); A.Tkid = person(kid, t); const H = A.Tkid.hand, D = A.Tmum.hand;
  // basket and oranges
  const bk = (1 - prog(t, 7.6, .5)) + prog(t, 16, .5), down = prog(t, 26.6, .7), b = [lerp(D[0], 1410, down), lerp(D[1], -47, down)], tilt = (prog(t, 2.2, .2) * (1 - prog(t, 3, .4)) + prog(t, 20.25, .2) * (1 - prog(t, 21.6, .4))) * -1.15;
  if (bk > 0) { g.save(); g.globalAlpha *= bk; basket(b[0], b[1], tilt, t < 2.3 || t > 4.9 && t < 20.35 ? 1 : 0); g.restore(); }
  if (t < 6) oranges(t, 2.25, b, H, [[112, 3.75], [138, 4.15], [94, 3.4]]); if (t > 20) oranges(t, SP3.T, [D[0], b[1]], D, [[1392, 0], [1426, 29], [1364, 0], [1448, 27.9], [1378, 0]]);
  if (t > 8.8 && t < 16.3) broom(D, D[0] - 16 + sw * 120, prog(t, 8.9, .4) * (1 - prog(t, 15.8, .4)));
  // pay: candy, then RM5
  if (t > 5 && t < 8.2) { const q = prog(t, 5.25, .5); candy(lerp(D[0] - 26, H[0] + 2, q), lerp(D[1] - 8, H[1] - 9, q), .85 * prog(t, 5, .2) * (1 - prog(t, 7.7, .4))); }
  if (t > 13.3 && t < 16.2) { const q = prog(t, 13.55, .45); note(lerp(765, H[0] + 6, q), lerp(-105, H[1] - 6, q), .85 * prog(t, 13.3, .2) * (1 - prog(t, 15.7, .4)), -.12); }
  if (t > 18.4) phone(H[0] + 3 * kid.f, H[1] - 6, .78 * prog(t, 18.4, .25), .12);
}
function botScene(t, A) {
  const [s, hs] = size(t, GROW.B); houses(t); tree(880); bench(1444); signs(t, GROW.B); leaves(t, prog(t, 12.6, 2.2));
  const mum = { x: B.mum(t), s: 1, look: 'bMum', ...gait('B', 'mum', t, 1), f: flip(t, [[2.4, -1], [8.3, 1], [10.7, -1], [17.4, 1], [20.8, -1]]) }, on = t > 12.6 && t < 14.6 ? 1 : 0, sw = Math.sin(NOW * 6) * .15 * on;
  mum.pose = track(t, CARRY, [[2.2, .25, SPILL], [3.6, .4, CARRY], [5.6, .5, { ...KNEEL, lean: .16, head: .1, aF: [.35, .3], aB: [.9, .35] }], [8.1, .4, CARRY], [9.7, .4, { ...STAND, aF: [.75 + sw, .3] }], [15, .4, { ...STAND, lean: .14, head: .16, aF: [.5, .3], aB: [.5, .5] }], [17.2, .4, CARRY], [20.95, .25, SPILL], [22.6, .4, { ...SPILL, lean: .02, aF: [.3, .3] }], [24, .8, SITB]]);
  mum.lockF = t < 10.5 || t > 17;
  mum.mood = last(t, 'smile', [[2.3, 'shock'], [3.7, 'smile'], [6.35, 'talk'], [7.55, 'happy'], [8.7, 'smile'], [GUST, 'shock'], [10.9, 'talk'], [12, 'smile'], [14.4, 'talk'], [15.6, 'happy'], [17.6, 'smile'], [19.6, 'tired'], [21, 'shock'], [22, 'worry'], [23.6, 'smile'], [27.4, 'talk'], [28.75, 'smile'], [31.4, 'happy']]);
  mum.lx = .7; mum.ly = last(t, 0, [[2.4, .6], [8.3, 0], [GUST, .6], [10.9, .3], [17.4, 0], [21, .5], [24.6, .3], [30, .1]]);
  const kid = { x: B.kid(t), s, hs, look: 'bKid', ...gait('B', 'kid', t, s), f: 1 }, ks = Math.sin(NOW * 6 + 1.4) * .15 * on;
  kid.pose = track(t, STAND, [[2.3, .25, { ...STAND, lean: .06, head: .06, aF: [.5, .6], aB: [.4, .6] }], [3.45, .35, PICK], [5, .4, STAND], [6.9, .3, { ...STAND, head: -.08, aF: [.5, .5], aB: [.4, .5] }], [8.4, .4, STAND], [10.3, .3, { ...STAND, aF: [.3, .8] }], [12.1, .4, { ...STAND, lean: .08, aF: [.75 + ks, .4] }], [14.9, .4, { ...STAND, head: -.08, aF: [.6, .4], aB: [.3, .4] }], [17.2, .4, STAND], [19.4, .4, HOLD], [21.2, .3, { ...STAND, lean: .08, aF: [.5, .6] }], [22.9, .3, { ...STAND, aF: [.9, .4], aB: [.3, .4] }], [24.4, .4, PICK], [27, .5, { ...KNEEL, lean: .06, head: .02, aF: [.55, .5], aB: [.4, .6] }]]);
  kid.lockF = t > 10.2 && t < 16 || t > 19.4;
  kid.mood = last(t, 'smile', [[2.35, 'shock'], [2.9, 'worry'], [3.45, 'talk'], [4.7, 'smile'], [6.9, 'happy'], [8.8, 'smile'], [GUST, 'shock'], [10.9, 'smile'], [15, 'happy'], [17.6, 'smile'], [19.5, 'neutral'], [21.05, 'shock'], [21.8, 'worry'], [23.05, 'talk'], [24.35, 'smile'], [28, 'happy'], [30.2, 'smile'], [31, 'talk'], [32.2, 'happy']]);
  kid.lx = .7; kid.ly = last(t, 0, [[2.3, .7], [3.3, .3], [4.7, -.3], [8.6, 0], [GUST, .4], [10.9, -.2], [12.4, .5], [14.4, -.3], [17.5, 0], [19.5, .7], [21, .4], [22, 0], [24.4, .6], [27, -.05]]);
  const K = ghost(kid, t); balloons(t, K);
  A.Bmum = person(mum, t); A.Bkid = person(kid, t); const H = A.Bkid.hand, D = A.Bmum.hand;
  const bk = (1 - prog(t, 8.5, .5)) + prog(t, 18, .5), down = prog(t, 23.6, .6), b = [lerp(D[0], 1392, down), lerp(D[1], -47, down)], tilt = (prog(t, 2.2, .2) * (1 - prog(t, 3, .4)) + prog(t, 20.95, .2) * (1 - prog(t, 22.6, .4))) * -1.15;
  if (bk > 0) { g.save(); g.globalAlpha *= bk; basket(b[0], b[1], tilt, t < 2.3 || t > 4.9 && t < 21.05 ? 1 : t > 25.2 ? clamp((t - 25) / 1.6, .1, 1) : 0); g.restore(); }
  if (t < 6) oranges(t, 2.25, b, H, [[112, 3.75], [138, 4.15], [94, 3.4]]); if (t > 20) oranges(t, SP3.B, b, H, [[1372, 24.5], [1356, 25], [1384, 25.5], [1366, 26]]);
  if (t > 9.6 && t < 17.8) broom(D, D[0] - 16 + sw * 110, prog(t, 9.7, .4) * (1 - prog(t, 17, .4)));
  if (t > 12.1 && t < 17.8) broom(H, H[0] + 14 + ks * 100, prog(t, 12.2, .3) * (1 - prog(t, 17, .4)));
  if (t > 19.4 && t < 21.8) phone(H[0] + 3, H[1] - 6, .78 * prog(t, 19.4, .25) * (1 - prog(t, 21.2, .3)), .12);
  FREE.forEach((a, n) => { const q = clamp((t - a) / 1.1), [x, y] = [[2, -128], [600, -150], [1260, -190]][n]; if (q > 0 && q < 1) for (let i = 0; i < 9 + n * 3; i++) { const an = i / (9 + n * 3) * TAU + n, r = (40 + 26 * n) * (.45 + soft(q)); star(x + Math.cos(an) * r, y + Math.sin(an) * r * .8, 7 + 3 * rnd(i), 1 - q); } });
}

// ---------- panels ----------
const PT = { y0: 0, G: G1, moonY: 178, cam: t => track(t, -90, [[0, 2.2, 130], [7, 3.3, 735], [15.6, 3.8, 1384], [24.9, 2, 1388]]), z: t => track(t, 1.12, [[0, 1.5, 1], [2.3, 1.2, 1.16], [6.8, 1, 1], [10.6, 1.4, 1.13], [15.4, 1.2, 1], [19.4, 1, 1.08], [25.2, 3, 1.22], [31, 4, 1.3]]) };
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
  T: [A => [headC(A.Tkid), 92], A => [headC(A.Tkid), 92], A => [mid(headC(A.Tkid), headC(A.Tmum), .5), 68], A => [headC(A.Tmum), 88]],
  B: [A => [headC(A.Bkid), 92], A => [mid(headC(A.Bkid), headC(A.Bmum), .5), 60], A => [mid(headC(A.Bkid), headC(A.Bmum), .5), 66], A => [mid(headC(A.Bkid), headC(A.Bmum), .5), 80]],
};
function panel(P, scene, now) {
  const top = P === PT, t = warp(top ? WARP_T : WARP_B, now), cam = P.cam(t), z0 = P.z(t); let A = {};
  g.save(); g.beginPath(); g.rect(0, P.y0, W, top ? MID : H - MID); g.clip();
  const hit = top ? WAVES.reduce((v, a, i) => v + (t > a ? Math.exp(-(t - a) * 7) * (.5 + .5 * i) : 0), 0) : 0; g.translate(0, Math.sin(now * 90) * 5 * hit);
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
  else sky(P, t, cam, z); if (k > 0) { g.fillStyle = '#08202c'; g.fillRect(-20, P.G - 4, W + 40, 900); g.fillStyle = `rgba(7,11,32,${k})`; g.fillRect(-20, P.G - 1200, W + 40, 1200 - (P.G - P.y0)); }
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
