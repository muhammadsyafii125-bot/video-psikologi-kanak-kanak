// Episode 12: Leter vs Soalan. "Journey" style (see episode 04), a mother and daughter at 5, 10 and 15.
// The same three mishaps in both lives. Top: every mishap gets a lecture and a megaphone grows over the mother. Bottom: she asks first, and a tin-can telephone line fills up with the girl's stories.
const TOTAL = 49.4, END = 41.3;
// Each panel runs on its own story clock so both reactions land at the same moment, in slow motion.
// [video time, story time] pairs, strict JSON on one line each: audio.py reads them too.
const WARP_T = [[0,0],[2.95,2.95],[4.15,3.3],[8.1,6.45],[9.3,6.7],[10.9,6.8],[14.3,10.9],[17.95,14.55],[19.5,14.9],[21.2,15.2],[25.4,19.8],[36.5,30.9],[40,32.2],[49.4,41]];
const WARP_B = [[0,0],[2.95,2.95],[4.15,3.3],[9.3,7.65],[10.9,8.2],[14.3,10.9],[19.5,16.1],[21.2,16.7],[29.3,23.5],[36.5,30.7],[40,33.6],[49.4,43]];
// Simultaneous close-ups: [zoom starts, zoom done, starts leaving, back to wide]
const CLOSE = [[2.75, 3.25, 4.0, 4.5], [9.05, 9.6, 10.8, 11.4], [19.25, 19.8, 21.1, 21.7], [36.3, 37.2, 39.9, 41.3]];
const warp = (m, t) => { let i = 0; while (i < m.length - 2 && t > m[i + 1][0]) i++; const [a, b] = [m[i], m[i + 1]]; return a[1] + (t - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); };
let NOW = 0;   // video time: faces, tears and breathing keep real speed while the story slows down
const TXT = {
  handle: 'Psikologi Kanak-kanak', follow: 'Follow untuk lagi',
  endTop: ['DILETER SETIAP KALI SILAP.', 'DIA BERHENTI BERCERITA.'], endBot: ['DITANYA SETIAP KALI SILAP.', 'DIA TERUS BERCERITA.'],
  note: ['Kajian ke atas 351 remaja: ibu bapa yang lebih banyak', 'bertanya berkait dengan anak yang lebih banyak bercerita'], ref: 'Baudat et al. (2019) · Journal of Child and Family Studies',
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
  const y0 = P.y0, G = P.G; const gr = g.createLinearGradient(0, y0, 0, G); gr.addColorStop(0, '#0b0f2e'); gr.addColorStop(.5, '#262a63'); gr.addColorStop(1, '#5a5496'); g.fillStyle = gr; g.fillRect(0, y0, W, G - y0 + 40);
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(200,215,255,${(.18 + .3 * rnd(i + 9)) * (.7 + .3 * Math.sin(t * 2 + i))})`; g.beginPath(); g.arc((rnd(i) * 900 - cam * .02 + 900) % 900 - 60, y0 + rnd(i + 50) * (G - y0) * .62, .8 + rnd(i + 3) * 1.1, 0, TAU); g.fill(); }
  const dawn = 0;
  // moon
  g.save(); g.globalAlpha = 1 - dawn;
  const mx = 545 - cam * .015, my = P.moonY; const hl = g.createRadialGradient(mx, my, 10, mx, my, 85); hl.addColorStop(0, 'rgba(190,210,255,.35)'); hl.addColorStop(1, 'rgba(190,210,255,0)'); g.fillStyle = hl; g.fillRect(mx - 90, my - 90, 180, 180);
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
  gKid: { skin: '#e6e9f0', top: '#b3b8c4', topD: '#8f95a3', leg: '#9da2b0', legD: '#7b808e', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', tail: 1, hair: '#7a8090', rim: INK },
  bMum: { skin: '#6fa6ff', top: '#141a30', topD: '#0c1020', leg: '#10152a', legD: '#090c1a', arm: '#2f7bff', shoe: '#05070f', sole: '#ffffff', scarf: '#2458cf', rim: '#4c6bc4' },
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
  out(B, 11.5, C.topD, C.rim); leg(fB, C.legD);
  if (o.bag !== undefined) drawBag(o.bag, h, n, lean, t);
  leg(fF, C.leg, o.bare);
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
T.kid = t => track(t, -260, [[0, 2, 60], [7.3, 3.2, 660], [15.9, 3.6, 1306], [29.4, 1.6, 1215]], q => q < .12 ? q * q / .24 / .94 : q > .9 ? 1 - (1 - q) * (1 - q) / .2 / .94 : (q - .06) / .89);
T.mum = t => track(t, -130, [[0, 2.1, 205], [6.9, 3.1, 815], [14.6, 3.6, 1484], [25.4, .7, 1450]], soft);
const B = {};
B.kid = t => track(t, -260, [[0, 2, 60], [5, .7, 100], [8.5, 2.2, 660], [18.1, 2.9, 1322]], soft);
B.mum = t => track(t, -130, [[0, 2.1, 205], [8.5, 2.25, 764], [17.9, 2.9, 1444], [26, .8, 1440]], soft);
const GROW = { T: [9.55, 18.3], B: [9.8, 20.1] };              // moments the child passes the 10 and 15 signs
const size = (t, G) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(KS[i][1], KS[i + 1][1], q), lerp(KS[i][2], KS[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; [['T', 'kid'], ['T', 'mum'], ['B', 'kid'], ['B', 'mum']].forEach(([p, w]) => { const f = (p === 'T' ? T : B)[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w === 'kid' ? size(t, GROW[p])[0] : 1) * TAU / 136); } PH[p + w] = a; });
const gait = (p, w, t, s) => { const f = (p === 'T' ? T : B)[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[p + w][Math.min(Math.floor(TOTAL * 120), Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys) => { let v = 1; for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };
const pop1 = q => q <= 0 ? 0 : q >= 1 ? 1 : 1 + Math.pow(2, -9 * q) * -Math.cos(q * 9);

// ---------- props ----------
const CRASH = 2.3, SHOE = 19.2, RED = '#ff5a5f';
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
function flower(x, y, rot, k = 1) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); seg([[0, 0], [2, -14], [0, -26]], 6, INK); seg([[0, 0], [2, -14], [0, -26]], 3, '#5fc98a'); ink(2); g.fillStyle = '#ff8fb1'; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.beginPath(); g.arc(Math.cos(a) * 7, -31 + Math.sin(a) * 7, 5.4, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = '#ffd35c'; g.beginPath(); g.arc(0, -31, 5, 0, TAU); g.fill(); g.stroke(); g.restore(); }
function pot(t) { // a flowerpot on a stool: bumped, tips over and breaks
  const q = clamp((t - CRASH) / .4), x = 112; g.fillStyle = '#8b6b4d'; ink(); g.beginPath(); g.roundRect(x - 17, -30, 34, 7, 2); g.fill(); g.stroke(); [[-12, -16], [12, 16]].forEach(([a, b]) => { seg([[x + a, -23], [x + b, 0]], 6, INK); seg([[x + a, -23], [x + b, 0]], 2.6, '#8b6b4d'); });
  if (q < 1) { g.save(); g.translate(x + 30 * q, -30 + 30 * q * q); g.rotate(1.9 * q); flower(0, -18, 0); g.fillStyle = '#e0784a'; ink(); g.beginPath(); g.moveTo(-13, -21); g.lineTo(13, -21); g.lineTo(9, 0); g.lineTo(-9, 0); g.closePath(); g.fill(); g.stroke(); g.fillRect(-15, -24, 30, 6); g.strokeRect(-15, -24, 30, 6); g.restore(); return; }
  g.fillStyle = '#4a3426'; ink(2); g.beginPath(); g.ellipse(x + 34, -2, 20, 6, 0, Math.PI, 0); g.fill(); g.stroke(); flower(x + 32, -5, 1.35);
  [[16, .4, 9], [30, 2.1, 7], [45, 1.1, 9], [54, 3, 6]].forEach(([dx, r, z], i) => { const f = soft(clamp((t - CRASH - .4) / .25)); g.save(); g.translate(x + 34 + (dx - 34) * f, -5 - Math.sin(f * Math.PI) * 16); g.rotate(r); g.fillStyle = i % 2 ? '#c9643a' : '#e0784a'; ink(2); g.beginPath(); g.moveTo(-z, z * .5); g.lineTo(z * .2, -z * .7); g.lineTo(z, z * .4); g.closePath(); g.fill(); g.stroke(); g.restore(); });
}
function can() { g.save(); g.translate(8, 12); g.scale(1.35, 1.35); g.fillStyle = '#4fd6c2'; ink(2.4); g.beginPath(); g.moveTo(10, -2); g.lineTo(27, -15); g.lineTo(30, -11); g.lineTo(11, 8); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-13, -8, 25, 21, 4); g.fill(); g.stroke(); g.beginPath(); g.arc(-1, -9, 9, Math.PI, 0); g.stroke(); g.restore(); }
function shoe(x, y, rot, k = 1.35) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.fillStyle = INK; g.beginPath(); g.roundRect(-13, -8, 35, 17, 7); g.fill(); g.fillStyle = RED; g.beginPath(); g.roundRect(-11, -6, 31, 11, 5); g.fill(); g.fillStyle = '#fff'; g.fillRect(-8, 3, 26, 3); g.restore(); }
const LX = 985;
function lamp(x, t, top) { // street lamp, with the stolen shoe hanging from it by its lace
  const gr = g.createLinearGradient(0, -232, 0, 0); gr.addColorStop(0, 'rgba(255,222,140,.42)'); gr.addColorStop(1, 'rgba(255,222,140,.05)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 62, -232); g.lineTo(x - 28, -232); g.lineTo(x + 45, 0); g.lineTo(x - 135, 0); g.fill(); glow(x - 45, -232, 55, '255,222,140', .55);
  const P = [[x, 0], [x, -232], [x - 10, -246], [x - 42, -246]]; seg(P, 9, INK); seg(P, 4.6, '#7d93b8'); g.fillStyle = '#ffe9a8'; ink(2.6); g.beginPath(); g.moveTo(x - 62, -231); g.lineTo(x - 28, -231); g.lineTo(x - 35, -248); g.lineTo(x - 55, -248); g.closePath(); g.fill(); g.stroke();
  if (t < 8 || (!top && t > SHOE + .5)) return; const q = top ? 0 : clamp((t - SHOE) / .5), sw = Math.sin(NOW * 1.7) * .14; if (q <= 0) { g.save(); g.translate(x - 20, -246); g.rotate(sw); seg([[0, 0], [0, 38]], 2.4, '#fff'); shoe(-5, 50, .5); g.restore(); } else shoe(x - 24, lerp(-200, -6, q * q), .5 * (1 - q));
}
function clock(x) { // a street clock: half past ten at night
  const y = -205; seg([[x, 0], [x, y]], 10, INK); seg([[x, 0], [x, y]], 5, '#7d93b8'); glow(x, y - 28, 80, '255,222,140', .4); g.fillStyle = '#7d93b8'; ink(3); g.beginPath(); g.arc(x, y - 28, 36, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(x, y - 28, 29, 0, TAU); g.fill(); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; seg([[x + Math.sin(a) * 22, y - 28 - Math.cos(a) * 22], [x + Math.sin(a) * 25, y - 28 - Math.cos(a) * 25]], 2, INK); } const h = 10.5 / 12 * TAU; seg([[x, y - 28], [x + Math.sin(h) * 13, y - 28 - Math.cos(h) * 13]], 4, INK); seg([[x, y - 28], [x, y - 9]], 3, '#e2453c');
}
function houses() { [[-150, 1.05, 0], [330, 1, 1], [455, .8, 2], [1085, .9, 3], [1735, 1, 5]].forEach(([x, k, i]) => { g.save(); g.translate(x, 0); g.scale(k, k); g.fillStyle = '#2b3566'; g.strokeStyle = '#7f8ed0'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); g.rect(-46, -92, 92, 94); g.fill(); g.stroke(); g.fillStyle = '#3c4886'; g.beginPath(); g.moveTo(-60, -90); g.lineTo(0, -138); g.lineTo(60, -90); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#1a2148'; g.beginPath(); g.roundRect(-11, -42, 24, 43, 4); g.fill(); g.stroke(); [-29, 30].forEach((q, j) => { g.fillStyle = `rgba(255,208,120,${(i + j) % 3 ? .9 : .25})`; g.beginPath(); g.roundRect(q - 10, -72, 20, 20, 3); g.fill(); g.stroke(); seg([[q, -71], [q, -53]], 1.8, '#7f8ed0'); }); g.restore(); }); }
// ---------- symbols: talking AT the child is a megaphone that grows; asking opens a tin-can telephone line that fills with her stories ----------
const WAVES = [4.7, 10.6, 20];      // each lecture, the megaphone grows
const LOUD = [[4.7, 6.1], [10.6, 11.9], [13.7, 14.6], [20, 21.4]];
const FREE = [6.75, 14.6, 26.6];    // each time she tells her story, the line grows
function horn(t, K, D) { // returns its top, so that speech bubbles sit above it
  const k = pop1(clamp((t - WAVES[0]) / .5)); if (k <= 0) return null; const dead = prog(t, 27.9, 1.1);
  const r = (30 + 12 * pop1(clamp((t - WAVES[1]) / .6)) + 20 * pop1(clamp((t - WAVES[2]) / .7))) * Math.min(1.12, k) * (1 - .3 * dead), loud = LOUD.some(q => t > q[0] && t < q[1]), dir = D.f > 0 ? 1 : -1;
  const x = D.head[0] + dir * r * .3, y = D.head[1] - r * .78 - 4 + (loud ? Math.sin(NOW * 50) * 1.6 : 0), tx = K.head[0], ty = K.head[1] + 10, aim = clamp(Math.atan2(ty - y, Math.abs(tx - x)), -.1, .5) * (loud ? 1 : .3) + .75 * dead;
  if (loud) for (let i = 0; i < 4; i++) { const q = (NOW * .95 + i / 4) % 1, d = lerp(r * 1.1, Math.max(r * 2.3, Math.hypot(tx - x, ty - y) * .82), q), z = (11 + r * .16) * (.7 + .6 * q); g.save(); g.globalAlpha *= Math.sin(Math.PI * q); g.translate(x + dir * Math.cos(aim) * d, y + Math.sin(aim) * d + (i % 2 ? 1 : -1) * r * .5 * q); g.rotate(Math.sin(i * 3 + NOW * 5) * .2); g.font = `800 ${z}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = INK; g.strokeText('BLA', 0, 0); g.fillStyle = i % 2 ? '#ff8d85' : '#ffc3bd'; g.fillText('BLA', 0, 0); g.restore(); }
  g.save(); g.translate(x, y); g.scale(dir, 1); g.rotate(aim); ink(3);
  g.fillStyle = '#5d6478'; g.beginPath(); g.roundRect(-r * .5, r * .12, r * .2, r * .52, 4); g.fill(); g.stroke();
  g.fillStyle = '#e9edf7'; g.beginPath(); g.moveTo(-r * .72, -r * .2); g.lineTo(r * .62, -r * .58); g.lineTo(r * .62, r * .58); g.lineTo(-r * .72, r * .2); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e2453c'; g.beginPath(); g.moveTo(r * .2, -r * .46); g.lineTo(r * .62, -r * .58); g.lineTo(r * .62, r * .58); g.lineTo(r * .2, r * .46); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#8f231d'; g.beginPath(); g.ellipse(r * .64, 0, r * .17, r * .6, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = '#5d6478'; g.beginPath(); g.roundRect(-r * .86, -r * .26, r * .18, r * .52, 4); g.fill(); g.stroke(); g.restore();
  return [D.head[0], y - r * .72];
}
const STORY = ['#ff6b7d', '#ffc94d', '#4fd6c2', '#b78bff', '#ff9a5c', '#7fd4ff', '#ff6b7d'];
function tin(x, y, r, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#c9d6ea'; ink(2.4); g.beginPath(); g.roundRect(-r * .8, -r, r * 1.6, r * 2, 3); g.fill(); g.stroke(); g.fillStyle = '#ff6b7d'; g.fillRect(-r * .8, -r * .5, r * 1.6, r); g.strokeRect(-r * .8, -r * .5, r * 1.6, r); g.restore(); }
function line(t, K, D) {
  const k = FREE.map(a => pop1(clamp((t - a) / .7))); if (k[0] <= 0) return null;
  const r = (9 + 3 * k[1] + 3 * k[2]) * Math.min(1, k[0]), n = [2, 4, 6][k[2] > 0 ? 2 : k[1] > 0 ? 1 : 0], a = [K.head[0] - 5, K.head[1] - r - 1], b = [D.head[0] + 5, D.head[1] - r - 1], up = 14 + 12 * k[1] + 12 * k[2], m = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - up * 1.5 - 8];
  const Q = q => [(1 - q) * (1 - q) * a[0] + 2 * q * (1 - q) * m[0] + q * q * b[0], (1 - q) * (1 - q) * a[1] + 2 * q * (1 - q) * m[1] + q * q * b[1]], pts = Array.from({ length: 21 }, (_, i) => Q(i / 20));
  glow(m[0], (a[1] + m[1]) / 2, 60 + 40 * k[1] + 40 * k[2], '255,200,120', .28); seg(pts, 6, INK); seg(pts, 2.8, '#ffe9b8'); tin(...a, r, -.35); tin(...b, r, .35);
  for (let i = 0; i < n; i++) { const born = i < 2 ? k[0] : i < 4 ? k[1] : k[2], q = .5 + (i - (n - 1) / 2) * (.66 / Math.max(1, n - 1)) * (n < 3 ? .5 : 1), [x, y] = Q(q), z = (8 + 1.6 * k[1] + .6 * k[2]) * clamp(born, 0, 1.15); if (z < 1) continue;   // her stories: little speech bubbles riding the string
    g.save(); g.translate(x, y - 1 + Math.sin(NOW * 3 + i * 1.3) * 1.5); g.rotate(Math.sin(NOW * 2 + i) * .1); g.fillStyle = STORY[i]; ink(2.2); g.beginPath(); g.moveTo(-z * .4, z * .6); g.lineTo(-z * .6, z * 1.4); g.lineTo(z * .3, z * .7); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-z, -z * .8, z * 2, z * 1.55, z * .5); g.fill(); g.stroke(); g.fillStyle = '#fff'; if (i % 2) { g.save(); heartPath(z * .4); g.fill(); g.restore(); } else for (let j = -1; j < 2; j++) { g.beginPath(); g.arc(j * z * .5, 0, z * .15, 0, TAU); g.fill(); } g.restore(); }
  return m[1] + (Math.min(a[1], b[1]) - m[1]) * .42 - 8 - 3 * k[1];
}
const star = (x, y, r, a) => { g.save(); g.globalAlpha *= a; g.translate(x, y); g.fillStyle = '#ffe9a8'; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU, k = i % 2 ? r * .36 : r; g.lineTo(Math.cos(q) * k, Math.sin(q) * k); } g.fill(); g.restore(); };

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Ibu, pasu pecah...', 3.4, 4.5, { dx: -30 }); say('Bkid', 'Ibu, pasu pecah...', 3.4, 4.5, { dx: -30 });
say('Tmum', 'Berapa kali ibu pesan?!', 4.7, 5.95); say('Bmum', 'Apa jadi, sayang?', 5.8, 6.65);
say('Bkid', 'Adik nak siram bunga ibu.', 6.75, 7.75);
say('Tmum', 'Kasut pun boleh hilang?!', 10.6, 11.8); say('Bmum', 'Apa jadi hari ni?', 11.9, 12.95);
say('Tkid', 'Ibu, sebenarnya...', 12.8, 13.65, { dx: -62 }); say('Tmum', 'Ibu belum habis cakap!', 13.7, 14.6);
say('Bkid', 'Kawan sorok kasut saya.', 14.65, 15.85); say('Bmum', 'Kita cari sama-sama.', 16.9, 17.95);
say('Tmum', 'Pukul berapa ni?!', 20, 21.2); say('Bmum', 'Ibu risau. Apa jadi?', 21.7, 22.75);
say('Tkid', 'Tak ada apa-apa.', 23, 24.1, { dx: -50 }); say('Bkid', 'Kawan ajak buat benda salah.', 24, 25.1);
say('Tmum', 'Kenapa tak cerita dengan ibu?', 25.6, 26.8); say('Bkid', 'Jadi saya balik.', 26.6, 27.6);
say('Tkid', 'Ibu tak pernah tanya.', 27.9, 29.3, { dx: -80 }); say('Bmum', 'Terima kasih cerita pada ibu.', 29.1, 30.5);
say('Bkid', 'Ibu selalu tanya dulu.', 31, 33.3, { dx: 145 });
const HOLD = { ...STAND, aF: [.35, 1.2] }, HUDDLE = { ...STAND, hip: 104, lean: .12, head: .14, aF: [.35, 1.2], aB: [.5, 1.1] }, FLINCH = { ...STAND, hip: 102, lean: -.1, head: .06, aF: [.7, .8], aB: [.6, 1.1] };
const POINT = { ...STAND, lean: .1, head: .1, aF: [1.2, .1] }, HIPS = { ...STAND, lean: .06, head: .08, aF: [-.75, 1.5], aB: [-.7, 1.4] }, SHRUG = { ...STAND, lean: -.04, head: -.04, aF: [.25, .15], aB: [-.2, .5] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
const ghost = (o, t) => { g.save(); g.beginPath(); g.rect(0, 0, 0, 0); g.clip(); const K = person(o, t); g.restore(); K.f = o.f; return K; };   // find the heads first: the symbols are drawn behind the people
// arm angles that put a hand on world point p
function reach(o, p) { const q = o.pose, sx = Math.sin(q.lean) * TOR * .9, sy = -q.hip - Math.cos(q.lean) * TOR * .9, dx = (p[0] - o.x) / (o.s * o.f) - sx, dy = p[1] / o.s - sy, d = clamp(Math.hypot(dx, dy), 4, 2 * ARM - .5), h = Math.acos(d / (2 * ARM)); return [Math.atan2(dx, dy) - h, 2 * h]; }
const put = (o, arm, p, k) => { if (k > 0) o.pose = { ...o.pose, [arm]: mix(o.pose[arm], reach(o, p), k) }; };
const shake = (t, a, b, v = 1) => t > a && t < b ? Math.sin(NOW * 46) * 1.3 * v : 0;

function topScene(t, A) {
  const [s, hs] = size(t, GROW.T); houses(); clock(1600); lamp(LX, t, true); signs(t, GROW.T); pot(t);
  const mum = { x: T.mum(t), s: 1, look: 'gMum', ...gait('T', 'mum', t, 1), f: flip(t, [[2.6, -1], [6.7, 1], [10.2, -1], [14.6, 1], [19, -1]]) };
  mum.pose = track(t, STAND, [[2.3, .2, { ...STAND, lean: -.06, aF: [.5, .5], aB: [.4, .5] }], [3.3, .4, STAND], [4.5, .4, POINT], [6.4, .3, STAND], [10.3, .3, HIPS], [13.6, .25, POINT], [14.5, .3, STAND], [19, .4, HIPS], [20, .3, POINT], [21.4, .4, HIPS], [25.2, .5, { ...STAND, lean: .12, head: .12, aF: [.85, .3], aB: [.6, .4] }], [29.2, .7, { ...STAND, lean: .1, head: .2 }]]);
  mum.mood = last(t, 'smile', [[2.35, 'shock'], [3.2, 'neutral'], [4.6, 'angry'], [6, 'neutral'], [10.3, 'shock'], [10.6, 'angry'], [11.9, 'neutral'], [13.7, 'angry'], [14.7, 'neutral'], [20, 'angry'], [21.4, 'neutral'], [24.2, 'worry'], [25.6, 'talk'], [26.8, 'worry'], [28.4, 'shock'], [29.3, 'sad']]);
  mum.lx = .7; mum.ly = last(t, 0, [[2.6, .5], [6.7, 0], [10.2, .4], [14.6, 0], [19.4, .1], [29, .35], [30.7, .1]]); mum.tears = t > 29.5 ? 1 : 0;
  const kid = { x: T.kid(t) + shake(t, 2.4, 6) + shake(t, 10.6, 11.9) + shake(t, 13.7, 14.8), s, hs, look: 'gKid', ...gait('T', 'kid', t, s), f: flip(t, [[29.3, -1]]), bare: t > GROW.T[0] && t < GROW.T[1] + .2, phones: t > GROW.T[1] + .2, prop: t < GROW.T[0] ? can : null };
  kid.pose = track(t, { ...STAND, aF: [.7, .8] }, [[2.3, .2, FLINCH], [3.4, .3, HUDDLE], [5, .5, { ...STAND, lean: .1, head: .3, aF: [.2, .5] }], [9.6, .3, STAND], [10.6, .3, HUDDLE], [12.6, .3, { ...STAND, lean: .08, aF: [.8, .6] }], [13.7, .25, { ...FLINCH, aF: [.35, 1] }], [14.6, .5, { ...STAND, head: .26, lean: .06 }], [18.4, .4, STAND], [20.1, .2, { ...STAND, lean: -.06 }], [22.8, .4, SHRUG], [24.2, .4, STAND], [29.3, .5, { ...STAND, head: .3, lean: .08 }]]);
  kid.lockF = t < 9.55;
  kid.mood = last(t, 'smile', [[2.35, 'shock'], [3.4, 'cry'], [4.5, 'worry'], [5.1, 'sad'], [9.6, 'sad'], [10.6, 'worry'], [12.8, 'talk'], [13.7, 'shock'], [14.3, 'sad'], [18.6, 'blank'], [23, 'talk'], [24.1, 'blank'], [27.9, 'sad'], [29.3, 'blank']]);
  kid.lx = last(t, .7, [[22.8, -.5], [24.3, .3], [27.6, .7]]); kid.ly = last(t, 0, [[2.35, .5], [3.4, -.3], [5, .6], [9.6, .3], [10.6, -.2], [14.3, .5], [18.6, .5], [20.1, 0], [23, .4], [27.7, 0], [29.3, .7]]);
  kid.tears = t > 5 && t < 9 ? 1 : t > 14.2 && t < 17 ? 1 : 0;
  const K = ghost(kid, t), D = ghost(mum, t), top = horn(t, K, D);
  A.Tmum = person(mum, t); A.Tkid = person(kid, t); if (top) A.Tmum.top = top;
}
function botScene(t, A) {
  const [s, hs] = size(t, GROW.B); houses(); clock(1600); lamp(LX, t, false); signs(t, GROW.B); pot(t);
  const mum = { x: B.mum(t), s: 1, look: 'bMum', ...gait('B', 'mum', t, 1), f: flip(t, [[2.6, -1], [8.3, 1], [10.2, -1], [17.8, 1], [21, -1]]) };
  const LOW = { ...KNEEL, lean: .14, head: .08, aF: [1.1, .3], aB: [.9, .4] };
  mum.pose = track(t, STAND, [[2.3, .2, { ...STAND, lean: -.06, aF: [.5, .5], aB: [.4, .5] }], [3.3, .4, STAND], [4.5, .6, LOW], [8, .4, STAND], [10.2, .3, { ...STAND, aF: [.4, .5] }], [11.1, .6, LOW], [17.2, .5, STAND], [21.4, .5, { ...STAND, lean: .08, head: .1, aF: [.6, .4] }], [26.8, .6, { ...STAND, lean: .04, head: .06 }]]);
  mum.mood = last(t, 'smile', [[2.35, 'shock'], [3.2, 'worry'], [4.8, 'smile'], [5.8, 'talk'], [6.65, 'smile'], [7.5, 'happy'], [8.7, 'smile'], [10.2, 'shock'], [11, 'neutral'], [11.9, 'talk'], [12.95, 'neutral'], [14.8, 'worry'], [15.7, 'smile'], [16.9, 'talk'], [17.95, 'smile'], [20.8, 'worry'], [21.7, 'talk'], [22.75, 'worry'], [26.7, 'hope'], [27.7, 'smile'], [29.1, 'talk'], [30.5, 'smile'], [31.6, 'happy']]);
  mum.lx = .7; mum.ly = last(t, 0, [[2.6, .5], [4.8, .1], [8.3, 0], [10.2, .4], [11.4, 0], [17.4, .3], [17.9, 0], [21.2, .15]]);
  const kid = { x: B.kid(t) + shake(t, 2.4, 4.7), s, hs, look: 'bKid', ...gait('B', 'kid', t, s), f: 1, bare: t > GROW.B[0] && t < SHOE + .5, prop: t < GROW.B[0] ? can : null };
  kid.pose = track(t, { ...STAND, aF: [.7, .8] }, [[2.3, .2, FLINCH], [3.4, .3, HUDDLE], [5.4, .4, { ...STAND, lean: .06, aF: [.5, .7] }], [9.9, .3, { ...STAND, head: .1 }], [10.6, .3, HUDDLE], [12.4, .4, { ...STAND, head: .2 }], [14.5, .4, { ...STAND, aF: [.5, .8] }], [17, .4, STAND], [21.6, .4, { ...STAND, head: .1 }], [23.9, .4, { ...STAND, aF: [.75, .5] }], [27, .5, STAND]]);
  kid.lockF = t < 9.8;
  // arms: a hand on the little one's back at 5, on her shoulder at 10, holding hands at 15
  put(mum, 'aF', [kid.x - 4, -60], prog(t, 6.9, .5) * (1 - prog(t, 7.9, .4))); put(mum, 'aF', [kid.x + 14, -118], prog(t, 14.9, .5) * (1 - prog(t, 17, .3))); const hh = prog(t, 27.7, .7), hp = [(kid.x + mum.x) / 2, -112]; put(mum, 'aF', hp, hh); put(kid, 'aF', hp, hh);
  kid.mood = last(t, 'smile', [[2.35, 'shock'], [3.4, 'cry'], [4.5, 'worry'], [6.2, 'hope'], [6.75, 'talk'], [7.6, 'happy'], [8.8, 'smile'], [9.9, 'sad'], [11.9, 'sad'], [13.2, 'worry'], [14.65, 'talk'], [15.6, 'smile'], [17.9, 'smile'], [19.5, 'happy'], [20.6, 'worry'], [24, 'talk'], [25.1, 'worry'], [26.6, 'talk'], [27.6, 'smile'], [31, 'talk'], [32.1, 'happy']]);
  kid.lx = .7; kid.ly = last(t, 0, [[2.35, .5], [3.4, -.3], [4.6, 0], [9.9, .5], [11.6, .1], [12.5, .5], [13.6, 0], [21.7, .4], [22.7, 0]]); kid.tears = t > 12 && t < 14.4 ? 1 : 0;
  const K = ghost(kid, t), D = ghost(mum, t), y = line(t, K, D);
  if (t > 4.4 && t < 9) { A.Bkid = person(kid, t); A.Bmum = person(mum, t); } else { A.Bmum = person(mum, t); A.Bkid = person(kid, t); }
  const h = prog(t, 15.2, .3) * (1 - prog(t, 16.9, .3)); if (h > 0) { const C = LOOK.bMum, e = A.Bmum.hand; g.save(); g.globalAlpha *= h; g.fillStyle = C.arm; g.strokeStyle = C.rim; g.lineWidth = 2.4; g.beginPath(); g.arc(e[0], e[1], 7.5, 0, TAU); g.fill(); g.stroke(); g.restore(); }
  if (y !== null) { A.Bkid.top = [A.Bkid.head[0], y]; A.Bmum.top = [A.Bmum.head[0], y]; }
  FREE.forEach((a, n) => { const q = clamp((t - a) / 1.1), [x, y] = [[150, -190], [712, -225], [1375, -290]][n]; if (q > 0 && q < 1) for (let i = 0; i < 9 + n * 3; i++) { const an = i / (9 + n * 3) * TAU + n, r = (40 + 18 * n) * (1 + .7 * soft(q)); star(x + Math.cos(an) * r, y + Math.sin(an) * r * .7, 7 + 3 * rnd(i), 1 - q); } });
}

// ---------- panels ----------
const PT = { y0: 0, G: G1, moonY: 178, cam: t => track(t, -90, [[0, 2.2, 130], [7, 3.3, 735], [15.6, 3.8, 1395], [25, 2, 1375]]), z: t => track(t, 1.12, [[0, 1.5, 1], [2.3, 1.2, 1.14], [6.8, 1, 1], [10.6, 1.4, 1.1], [15.4, 1.2, 1], [27, 3, 1.06]]) };
const PB = { y0: MID, G: G2, moonY: 712, cam: t => track(t, -90, [[0, 2.2, 130], [8.4, 2.5, 715], [17.8, 3.1, 1385], [26.6, 1.4, 1378]]), z: t => track(t, 1.1, [[0, 1.5, 1], [4.4, 1.2, 1.16], [8.2, 1, 1], [13, 1.2, 1.06], [17, 1, 1], [26, 1.4, .92]]) };
function bubble(b, t, A, P, V) {
  if (t < b.a || t > b.b + .15) return; const an = A[b.who], [sx, sy0] = V(an.top || an.head), sy = sy0 - 12, k = t < b.b ? 1 + Math.pow(2, -9 * clamp((t - b.a) / .4)) * -Math.cos((t - b.a) * 17) : 1 - (t - b.b) / .15;
  g.save(); g.font = '600 25px Poppins'; const w = g.measureText(b.txt).width + 34, h = 48, x = clamp(sx + (b.dx || 0), w / 2 + 22, W - w / 2 - 22), y = Math.max(P.y0 + (P.y0 ? 40 : 150), sy - h / 2 - 8);
  g.translate(sx, sy); g.scale(k, k); g.translate(-sx, -sy); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 14; g.fillStyle = '#f5f8ff'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 12); g.fill(); g.shadowBlur = 0; g.beginPath(); const tx = clamp(sx, x - w / 2 + 24, x + w / 2 - 24); g.moveTo(tx - 10, y + h / 2 - 2); g.lineTo(lerp(tx, sx, .4), y + h / 2 + 13); g.lineTo(tx + 10, y + h / 2 - 2); g.fill();
  g.fillStyle = P === PT ? '#39435f' : '#1d5be0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.txt, x, y + 2); g.restore();
}
// what each close-up frames: centre in world units and head radius on screen
const mid = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const headC = q => [q.head[0], q.head[1] + 34 * q.s];
const FOCUS = {
  T: [A => [headC(A.Tkid), 92], A => [headC(A.Tkid), 92], A => [headC(A.Tkid), 88], A => [headC(A.Tmum), 88]],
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
  else sky(P, t, cam, z); if (k > 0) { g.fillStyle = '#10143a'; g.fillRect(-20, P.G - 4, W + 40, 900); g.fillStyle = `rgba(7,11,32,${k})`; g.fillRect(-20, P.G - 1200, W + 40, 1200 - (P.G - P.y0)); }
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
