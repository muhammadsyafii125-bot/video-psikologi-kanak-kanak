// Episode 13: Hukum vs Baiki (punishment vs logical consequences). "Journey" style (see episode 04), a father and son at 5, 10 and 15.
// The same three mistakes in both lives. Top: every mistake earns a red card that keeps growing. Bottom: every mistake gets repaired, and the boy's toolbox keeps filling up.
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
  endTop: ['YANG DIA INGAT: HUKUMAN.', 'JADI DIA SOROK KESILAPAN.'], endBot: ['YANG DIA INGAT: CARA MEMBAIKI.', 'JADI DIA BERANI MENGAKU.'],
  note: ['Kajian 84 kanak-kanak (3–4 tahun): murid sekolah yang kuat', 'menghukum lebih ramai berbohong selepas langgar arahan'], ref: 'Talwar et al. (2011) · Child Development',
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
  gMum: { skin: '#b9bec9', top: '#8b909e', topD: '#6d7281', leg: '#5f6473', legD: '#4b4f5d', arm: '#a4a9b6', shoe: '#33363f', sole: '#cfd3dc', hair: '#565b69', specs: 1, w: 27, rim: INK },
  gKid: { skin: '#e6e9f0', top: '#b3b8c4', topD: '#8f95a3', leg: '#9da2b0', legD: '#7b808e', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', hair: '#7a8090', rim: INK },
  bMum: { skin: '#6fa6ff', top: '#1c2a5c', topD: '#131d42', leg: '#10152a', legD: '#090c1a', arm: '#2f7bff', shoe: '#05070f', sole: '#ffffff', hair: '#16255a', specs: 1, w: 27, rim: '#4c6bc4' },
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
  if (C.specs) { g.strokeStyle = '#f4f7ff'; g.lineWidth = 2.2; [[2.4, 8.8], [18, 8]].forEach(([x, r]) => { g.beginPath(); g.arc(x, -1, r, 0, TAU); g.stroke(); }); seg([[-6.4, -2], [-22, -5]], 2.2, '#f4f7ff'); }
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
T.kid = t => track(t, -260, [[0, 1.7, 62], [7.3, 2.8, 640], [15.5, 3.4, 1306], [29.6, 1.4, 1262]], q => q < .12 ? q * q / .24 / .94 : q > .9 ? 1 - (1 - q) * (1 - q) / .2 / .94 : (q - .06) / .89);
T.mum = t => track(t, -130, [[0, 2, 216], [6.9, 3.1, 815], [15.4, 3.8, 1500], [23.6, .6, 1482]], soft);
const B = {};
B.kid = t => track(t, -260, [[0, 1.7, 62], [5.7, .5, 84], [8.5, 1.9, 640], [18.1, 2.9, 1302]], soft);
B.mum = t => track(t, -130, [[0, 2, 216], [8.5, 2.25, 768], [17.9, 2.9, 1484]], soft);
const GROW = { T: [9.3, 17.8], B: [9.7, 20.1] };              // moments the child passes the 10 and 15 signs
const size = (t, G) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(KS[i][1], KS[i + 1][1], q), lerp(KS[i][2], KS[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; [['T', 'kid'], ['T', 'mum'], ['B', 'kid'], ['B', 'mum']].forEach(([p, w]) => { const f = (p === 'T' ? T : B)[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w === 'kid' ? size(t, GROW[p])[0] : 1) * TAU / 136); } PH[p + w] = a; });
const gait = (p, w, t, s) => { const f = (p === 'T' ? T : B)[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[p + w][Math.min(Math.floor(TOTAL * 120), Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys) => { let v = 1; for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };
const pop1 = q => q <= 0 ? 0 : q >= 1 ? 1 : 1 + Math.pow(2, -9 * q) * -Math.cos(q * 9);

// ---------- props ----------
const HIT = 10.25, RED = '#e2453c', WAVES = [4.7, 11.7, 20], FREE = [7.1, 15.2, 28.6];   // each punishment the card grows; each repair the toolbox grows
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
function crayon(t) { const k = clamp((t - 1.5) / 1.2); return [100 + 34 * k + 5 * Math.sin(t * 17), -78 + 10 * Math.cos(t * 13)]; }
function wall(t, wipe) { // a garden wall with a crayon portrait of father on it
  g.fillStyle = '#d9d3c4'; ink(2.6); g.beginPath(); g.roundRect(46, -132, 134, 134, 3); g.fill(); g.stroke(); g.fillStyle = '#a99f8c'; g.beginPath(); g.roundRect(40, -140, 146, 13, 4); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(120,108,88,.35)'; g.lineWidth = 1.6; for (let r = 0; r < 5; r++) { const y = -104 + r * 25; g.beginPath(); g.moveTo(48, y); g.lineTo(178, y); g.stroke(); for (let i = 0; i < 4; i++) { const x = 66 + i * 34 + (r % 2) * 16; if (x < 176) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, Math.min(0, y + 25)); g.stroke(); } } }
  const S = [['#e2453c', [[133, -96], [128, -102], [121, -103], [114, -99], [112, -92], [114, -85], [121, -81], [128, -83], [133, -89], [132, -98]]], ['#2f7bff', [[122, -80], [123, -50]]], ['#2f7bff', [[106, -72], [122, -68], [140, -76]]], ['#2f7bff', [[111, -28], [123, -50], [135, -28]]], ['#e2453c', [[118, -93], [118.5, -92]]], ['#e2453c', [[127, -94], [127.5, -93]]], ['#e2453c', [[118, -88], [122, -86], [127, -89]]], ['#ff8a2a', [[160, -78], [150, -90], [154, -99], [160, -94], [166, -99], [170, -90], [160, -78]]]];
  const n = S.length * clamp((t - 1.1) / 1.6); g.save(); g.globalAlpha *= 1 - wipe; S.forEach(([c, p], i) => { const k = clamp(n - i); if (k <= 0) return; const m = Math.max(2, Math.ceil(p.length * k)); seg(p.slice(0, m), 3.2, c); }); g.restore();
  if (wipe > .02 && wipe < 1) for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(108 + rnd(i) * 48, -100 + rnd(i + 9) * 60 - wipe * 14, 3 + 4 * rnd(i + 4), 0, TAU); g.fill(); }
}
function home(t, fix) { // the neighbour's house with one big window that the football breaks
  const x = 722; g.save(); g.translate(x, 0); g.fillStyle = '#3a477f'; g.strokeStyle = '#8b9ae0'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath(); g.rect(-82, -166, 164, 168); g.fill(); g.stroke(); g.fillStyle = '#54407a'; g.beginPath(); g.moveTo(-100, -164); g.lineTo(-58, -214); g.lineTo(58, -214); g.lineTo(100, -164); g.closePath(); g.fill(); g.stroke();
  const br = t > HIT && fix < .5; g.fillStyle = br ? '#141a3c' : '#ffd98a'; ink(3); g.fillRect(-32, -146, 64, 64); if (!br) { glow(0, -114, 70, '255,215,140', .3); seg([[-22, -96], [-4, -134]], 4, 'rgba(255,255,255,.6)'); seg([[-10, -94], [4, -122]], 3, 'rgba(255,255,255,.5)'); }
  else { g.fillStyle = '#ffd98a'; ink(1.6); [[[-32, -146], [-6, -146], [-20, -128]], [[32, -146], [32, -118], [14, -136]], [[-32, -82], [-32, -108], [-16, -92]], [[32, -82], [6, -82], [22, -98]], [[-4, -82], [-14, -82], [-8, -96]]].forEach(q => { g.beginPath(); q.forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); g.stroke(); }); }
  g.strokeStyle = '#f0f3ff'; g.lineWidth = 6; g.strokeRect(-32, -146, 64, 64); g.fillStyle = '#f0f3ff'; g.fillRect(-39, -82, 78, 7); g.restore();
  const q = (t - HIT) / .7; if (q > 0 && q < 1) for (let i = 0; i < 12; i++) { const a = rnd(i) * TAU, d = 60 * q * (.4 + rnd(i + 3)); g.save(); g.translate(x + Math.cos(a) * d, -114 + Math.sin(a) * d * .6 + 90 * q * q); g.rotate(a + q * 6); g.globalAlpha *= 1 - q; g.fillStyle = '#ffeab8'; g.beginPath(); g.moveTo(-5, 4); g.lineTo(0, -6); g.lineTo(5, 3); g.fill(); g.restore(); }
}
function ball(t, kx, gone) { // football: dribbled, kicked into the window, drops back
  if (t < 8.9 || gone >= 1) return; let x, y; const a = clamp((t - HIT + .3) / .3), b = clamp((t - HIT) / .55);
  if (a <= 0) { x = kx + 34; y = -11 - Math.abs(Math.sin(t * 9)) * 5; } else if (a < 1) { x = lerp(kx + 34, 722, a); y = lerp(-11, -114, soft(a)); } else { x = 722 - 8 * b; y = lerp(-114, -11, b * b) - Math.max(0, Math.sin(clamp((t - HIT - .55) / .35) * Math.PI)) * 16; }
  g.save(); g.translate(x, y - 40 * gone); g.rotate(x * .05); g.globalAlpha *= 1 - gone; g.fillStyle = '#fff'; ink(2.4); g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); for (let i = 0; i < 5; i++) g.lineTo(Math.cos(i / 5 * TAU) * 4.4, Math.sin(i / 5 * TAU) * 4.4); g.fill(); for (let i = 0; i < 5; i++) seg([[Math.cos(i / 5 * TAU) * 4, Math.sin(i / 5 * TAU) * 4], [Math.cos(i / 5 * TAU) * 10, Math.sin(i / 5 * TAU) * 10]], 1.6, INK); g.restore();
}
const BX = 1396;
function bike(fix, col) { // front wheel buckled until it is repaired
  const r = 29, bad = 1 - fix, wheel = (x, w) => { g.save(); g.translate(x, -r); for (const [lw, c] of [[8, INK], [4, '#cfd8ee']]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = r * (1 - .2 * w * (.5 + .5 * Math.sin(a * 2 + .8)) - .12 * w * Math.sin(a * 3)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.stroke(); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, q = r * (.94 - .25 * w * rnd(i + 1)); seg([[0, 0], [Math.cos(a + w * .3) * q, Math.sin(a) * q]], 1.4, '#cfd8ee'); } g.restore(); };
  g.save(); g.translate(BX, 0); g.rotate(-.05 * bad); wheel(-42, bad); wheel(42, 0); const F = [[[-42, -r], [-30, -78]], [[-32, -66], [24, -68]], [[-32, -62], [4, -r]], [[4, -r], [28, -80]], [[4, -r], [42, -r]], [[42, -r], [24, -68]]]; F.forEach(p => seg(p, 9, INK)); F.forEach(p => seg(p, 4.6, col));
  seg([[-30, -78], [-27, -92 + 5 * bad], [-44, -96 + 16 * bad]], 7, INK); seg([[-30, -78], [-27, -92 + 5 * bad], [-44, -96 + 16 * bad]], 3.4, '#cfd8ee'); g.fillStyle = '#39435f'; ink(2.4); g.beginPath(); g.roundRect(14, -87, 30, 8, 4); g.fill(); g.stroke(); g.beginPath(); g.arc(4, -r, 8, 0, TAU); g.fill(); g.stroke();
  g.strokeStyle = '#ffc94d'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(4, -r - 7); g.lineTo(42, -r - 4); g.moveTo(42, -r + 4); g.quadraticCurveTo(24, -r + 6 + 24 * bad, 4, -r + 7); g.stroke(); g.restore();
}
function sheet(k, up) { // the cloth he hides it under
  if (k <= 0 || up >= 1) return; g.save(); g.translate(BX + 40 * up, -110 * up - 60 * (1 - k)); g.rotate(.5 * up); g.globalAlpha *= Math.min(1, k * 2) * (1 - up); g.fillStyle = '#7b7f92'; ink(3); g.beginPath(); g.moveTo(-82, -3); g.quadraticCurveTo(-78, -62, -48, -100); g.quadraticCurveTo(-20, -108, 0, -88); g.quadraticCurveTo(26, -104, 48, -90); g.quadraticCurveTo(76, -58, 82, -3); for (let i = 1; i <= 8; i++) g.quadraticCurveTo(82 - i * 20.5 + 10, i % 2 ? -12 : 2, 82 - i * 20.5, -3); g.fill(); g.stroke(); [[-44, -90, -56, -14], [2, -82, -6, -14], [46, -82, 52, -14]].forEach(q => seg([[q[0], q[1]], [q[2], q[3]]], 2.2, 'rgba(10,13,30,.4)')); g.restore();
}
function lamp(x) {
  const gr = g.createLinearGradient(0, -232, 0, 0); gr.addColorStop(0, 'rgba(255,222,140,.42)'); gr.addColorStop(1, 'rgba(255,222,140,.05)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 62, -232); g.lineTo(x - 28, -232); g.lineTo(x + 45, 0); g.lineTo(x - 135, 0); g.fill(); glow(x - 45, -232, 55, '255,222,140', .55);
  const P = [[x, 0], [x, -232], [x - 10, -246], [x - 42, -246]]; seg(P, 9, INK); seg(P, 4.6, '#7d93b8'); g.fillStyle = '#ffe9a8'; ink(2.6); g.beginPath(); g.moveTo(x - 62, -231); g.lineTo(x - 28, -231); g.lineTo(x - 35, -248); g.lineTo(x - 55, -248); g.closePath(); g.fill(); g.stroke();
}
function houses() { [[-150, 1.05, 0], [330, 1, 1], [470, .8, 2], [1085, .9, 3], [1735, 1, 5]].forEach(([x, k, i]) => { g.save(); g.translate(x, 0); g.scale(k, k); g.fillStyle = '#2b3566'; g.strokeStyle = '#7f8ed0'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); g.rect(-46, -92, 92, 94); g.fill(); g.stroke(); g.fillStyle = '#3c4886'; g.beginPath(); g.moveTo(-60, -90); g.lineTo(0, -138); g.lineTo(60, -90); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#1a2148'; g.beginPath(); g.roundRect(-11, -42, 24, 43, 4); g.fill(); g.stroke(); [-29, 30].forEach((q, j) => { g.fillStyle = `rgba(255,208,120,${(i + j) % 3 ? .9 : .25})`; g.beginPath(); g.roundRect(q - 10, -72, 20, 20, 3); g.fill(); g.stroke(); seg([[q, -71], [q, -53]], 1.8, '#7f8ed0'); }); g.restore(); }); }
// ---------- symbols: a referee's red card that grows with every punishment; a toolbox that fills with every repair ----------
const cardH = t => 46 * pop1(clamp((t - WAVES[0]) / .45)) + 20 * pop1(clamp((t - WAVES[1]) / .5)) + 26 * pop1(clamp((t - WAVES[2]) / .6));
function card(h, t) { // drawn at the hand
  if (h < 2) return; const w = h * .7, a = WAVES.reduce((v, q) => Math.max(v, t > q ? Math.exp(-(t - q) * 2.4) : 0), 0); g.save(); g.rotate(.1 + Math.sin(NOW * 2) * .04);
  if (a > .05) { glow(0, -h * .5, h * 1.5, '255,80,70', .7 * a); for (let i = 0; i < 9; i++) { const q = -Math.PI * (i / 8) , r0 = h * .85, r1 = h * (.95 + .3 * a); g.save(); g.globalAlpha *= a; seg([[Math.cos(q) * r0, -h * .5 + Math.sin(q) * r0], [Math.cos(q) * r1, -h * .5 + Math.sin(q) * r1]], 4, '#ff9b92'); g.restore(); } }
  g.fillStyle = RED; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-w / 2, -h, w, h, h * .1); g.stroke(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.roundRect(-w / 2 + 3, -h + 3, w - 6, h - 6, h * .07); g.stroke(); const z = w * .2; seg([[-z, -h * .56 - z], [z, -h * .56 + z]], h * .09, '#fff'); seg([[z, -h * .56 - z], [-z, -h * .56 + z]], h * .09, '#fff'); g.restore();
}
function box(t) { // origin: the handle
  const k = FREE.map(a => pop1(clamp((t - a) / .6))); if (k[0] <= 0) return; const z = (1.12 + .2 * k[1] + .22 * k[2]) * Math.min(1.1, k[0]); g.save(); g.scale(z, z); glow(0, 22, 60, '255,205,110', .35 + .15 * k[2]);
  g.save(); g.translate(-17, 12); g.rotate(-.25); g.fillStyle = '#ffd94d'; ink(2.4); g.beginPath(); g.roundRect(-7, -9, 14, 20, 3); g.fill(); g.stroke(); g.fillStyle = '#4fd6c2'; g.fillRect(-7, -9, 14, 6); g.strokeRect(-7, -9, 14, 6); g.restore();
  if (k[1] > 0) { g.save(); g.translate(17, 14); g.rotate(.3); g.scale(k[1], k[1]); seg([[0, 8], [0, -14]], 7, INK); seg([[0, 8], [0, -14]], 3.6, '#c98a4b'); g.fillStyle = '#cfd8ee'; ink(2.4); g.beginPath(); g.roundRect(-10, -23, 20, 10, 2); g.fill(); g.stroke(); g.restore(); }
  if (k[2] > 0) { g.save(); g.translate(1, 12); g.scale(k[2], k[2]); wrench(); g.restore(); }
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(0, 10, 10, Math.PI, 0); g.stroke(); g.strokeStyle = '#cfd8ee'; g.lineWidth = 2.6; g.stroke();
  g.fillStyle = '#ff9a3c'; ink(3); g.beginPath(); g.roundRect(-27, 12, 54, 27, 4); g.fill(); g.stroke(); g.fillStyle = '#ffb868'; g.fillRect(-25, 14, 50, 6); g.fillStyle = '#fff'; g.save(); g.translate(0, 29); heartPath(5); g.fill(); g.restore(); g.restore();
}
function wrench() { seg([[0, 8], [0, -18]], 8, INK); g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(0, -25, 7, -.9, Math.PI + .9); g.stroke(); seg([[0, 8], [0, -18]], 4.4, '#9fe0ff'); g.strokeStyle = '#9fe0ff'; g.lineWidth = 5.4; g.beginPath(); g.arc(0, -25, 7, -.9, Math.PI + .9); g.stroke(); }
function sponge() { g.fillStyle = '#ffd94d'; ink(3); g.beginPath(); g.roundRect(-5, -13, 18, 26, 5); g.fill(); g.stroke(); g.fillStyle = '#4fd6c2'; g.beginPath(); g.roundRect(8, -13, 7, 26, 3); g.fill(); g.stroke(); }
function pencil() { g.save(); g.rotate(.9); seg([[-4, 0], [14, 0]], 9, INK); seg([[-4, 0], [12, 0]], 5.5, RED); g.restore(); }
const star = (x, y, r, a) => { g.save(); g.globalAlpha *= a; g.translate(x, y); g.fillStyle = '#ffe9a8'; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU, k = i % 2 ? r * .36 : r; g.lineTo(Math.cos(q) * k, Math.sin(q) * k); } g.fill(); g.restore(); };

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Saya lukis ayah!', 3.35, 4.4, { dx: -20 }); say('Bkid', 'Saya lukis ayah!', 3.35, 4.4, { dx: -20 });
say('Tmum', 'Conteng dinding? Masuk bilik!', 4.8, 6.2); say('Bmum', 'Cantik! Tapi dinding kotor.', 4.9, 6.0);
say('Bkid', 'Saya lap, ayah!', 6.25, 7.2, { dx: -75 });
say('Tkid', 'Saya tak sengaja...', 10.65, 11.55, { dx: -40 }); say('Bkid', 'Saya tak sengaja...', 10.65, 11.6, { dx: -90 });
say('Tmum', 'Bola ni ayah buang!', 11.75, 12.75); say('Bmum', 'Macam mana nak betulkan?', 12.7, 13.75);
say('Tmum', 'Tiada bola sebulan!', 13.5, 14.6); say('Bkid', 'Guna duit tabung saya.', 14, 15); say('Bmum', 'Jom, ayah bantu pasang.', 15.05, 15.95);
say('Tmum', 'Siapa rosakkan basikal ayah?!', 20, 21.3); say('Tkid', 'Entah. Bukan saya.', 22, 23.2, { dx: -50 });
say('Bkid', 'Ayah, saya rosakkan basikal.', 21.7, 22.7, { dx: -30 }); say('Bmum', 'Terima kasih sebab jujur.', 23.4, 24.6);
say('Tmum', 'Kenapa tak mengaku?', 25, 26.2); say('Bkid', 'Biar saya baiki.', 25.8, 26.8);
say('Tkid', 'Nanti ayah hukum lagi.', 27.4, 29.3, { dx: -95 }); say('Bmum', 'Ayah bangga dengan kamu.', 29.2, 30.4);
say('Bkid', 'Silap boleh dibaiki, ayah.', 31, 33.3, { dx: 145 });
const HUDDLE = { ...STAND, hip: 104, lean: .12, head: .14, aF: [.35, 1.2], aB: [.5, 1.1] }, FLINCH = { ...STAND, hip: 102, lean: -.1, head: .06, aF: [.7, .8], aB: [.6, 1.1] };
const CARD = { ...STAND, lean: .04, head: .05, aF: [1.9, .9], aB: [-.7, 1.4] }, CARRY = { ...STAND, aF: [1.75, .95] }, DOWN = { ...STAND, aF: [.5, .5] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
function reach(o, p) { const q = o.pose, sx = Math.sin(q.lean) * TOR * .9, sy = -q.hip - Math.cos(q.lean) * TOR * .9, dx = (p[0] - o.x) / (o.s * o.f) - sx, dy = p[1] / o.s - sy, d = clamp(Math.hypot(dx, dy), 4, 2 * ARM - .5), h = Math.acos(d / (2 * ARM)); return [Math.atan2(dx, dy) - h, 2 * h]; }
const put = (o, arm, p, k) => { if (k > 0) o.pose = { ...o.pose, [arm]: mix(o.pose[arm], reach(o, p), k) }; };
const shake = (t, a, b, v = 1) => t > a && t < b ? Math.sin(NOW * 46) * 1.3 * v : 0;
const draw = (o, t) => put(o, 'aF', crayon(t), prog(t, 1.2, .3) * (1 - prog(t, 2.6, .3)));

function topScene(t, A) {
  const [s, hs] = size(t, GROW.T), kx = T.kid(t), hidden = prog(t, 18.7, .7), up = prog(t, 24, .9); houses(); lamp(985); lamp(1650); wall(t, 0); home(t, 0); signs(t, GROW.T); ball(t, kx, prog(t, 12.6, .5)); bike(0, '#8f95a3'); sheet(hidden, up);
  const fall = clamp((t - 27.9) / .7), h = cardH(t), mum = { x: T.mum(t), s: 1, look: 'gMum', ...gait('T', 'mum', t, 1), f: flip(t, [[2.4, -1], [6.7, 1], [10.3, -1], [15.2, 1], [19.5, -1]]) };
  mum.pose = track(t, STAND, [[2.9, .4, { ...STAND, lean: .06, head: .08 }], [4.5, .35, CARD], [6.5, .4, CARRY], [10.4, .2, CARRY], [11.5, .3, CARD], [14.8, .4, CARRY], [19.7, .3, CARD], [21.6, .5, CARRY], [23.8, .3, { ...CARRY, lean: .16, aB: [1.2, .3] }], [24.7, .4, CARRY], [27.4, .6, { ...STAND, lean: .06, head: .14, aF: [.6, .4] }], [29.4, .7, { ...STAND, lean: .1, head: .2 }]]);
  mum.lockF = t > 4.4; mum.propTop = t < 27.9 ? () => card(h, t) : null;
  mum.mood = last(t, 'smile', [[2.6, 'shock'], [3.6, 'neutral'], [4.6, 'angry'], [6.2, 'neutral'], [10.3, 'shock'], [10.9, 'neutral'], [11.6, 'angry'], [12.8, 'neutral'], [13.5, 'angry'], [14.7, 'neutral'], [20, 'angry'], [21.4, 'neutral'], [24, 'shock'], [24.9, 'talk'], [26.2, 'worry'], [27.9, 'shock'], [29.3, 'sad']]);
  mum.lx = .7; mum.ly = last(t, 0, [[2.6, .5], [6.7, 0], [10.3, .3], [15.2, 0], [19.6, .1], [24, .5], [25, .1], [29.2, .5], [30.7, .15]]); mum.tears = t > 29.8 ? 1 : 0;
  const kid = { x: kx + shake(t, 4.8, 6.3) + shake(t, 11.7, 12.8) + shake(t, 13.5, 14.6), s, hs, look: 'gKid', ...gait('T', 'kid', t, s), f: flip(t, [[29.5, -1]]), propTop: t < 4.8 ? pencil : null };
  kid.pose = track(t, { ...STAND, aF: [.7, .8] }, [[2.8, .3, { ...STAND, lean: -.02, aF: [.5, 1], aB: [.3, .4] }], [4.8, .2, FLINCH], [5.4, .4, HUDDLE], [6.5, .4, { ...STAND, lean: .1, head: .26, aF: [.2, .5] }], [9.2, .3, STAND], [10.3, .2, FLINCH], [10.8, .3, HUDDLE], [12.6, .4, { ...STAND, lean: .12, aF: [1.2, .3] }], [13.5, .25, FLINCH], [14.3, .5, { ...STAND, head: .24, lean: .06 }], [18.6, .25, { ...STAND, lean: .14, aF: [1.5, .2], aB: [1.3, .2] }], [19.4, .3, { ...STAND, aF: [-.5, .5], aB: [-.6, .6] }], [22, .4, { ...STAND, lean: -.05, aF: [.5, 1.2], aB: [-.6, .6] }], [23.3, .3, { ...STAND, aB: [-.5, .5] }], [24.2, .3, FLINCH], [25.4, .5, { ...STAND, head: .22, lean: .05 }], [29.5, .5, { ...STAND, head: .3, lean: .08 }]]);
  draw(kid, t);
  kid.mood = last(t, 'smile', [[1, 'happy'], [2.7, 'hope'], [4.75, 'shock'], [5.5, 'worry'], [6.3, 'cry'], [8.6, 'sad'], [10.2, 'shock'], [10.65, 'worry'], [12.6, 'shock'], [13.2, 'worry'], [14.3, 'sad'], [17.8, 'worry'], [19.4, 'gulp'], [22, 'talk'], [23.2, 'gulp'], [24.1, 'shock'], [25, 'sad'], [27.4, 'talk'], [29.3, 'sad']]);
  kid.lx = last(t, .7, [[22, -.5], [23.4, .3], [27.4, .7]]); kid.ly = last(t, 0, [[2.7, -.3], [5.5, -.2], [6.3, .2], [8.6, .5], [10.6, -.2], [14.3, .4], [18.6, .4], [19.5, 0], [22, .4], [25, .5], [27.4, -.1], [29.3, .7]]);
  kid.tears = t > 5.6 && t < 9 ? 1 : t > 14 && t < 17 ? 1 : 0;
  A.Tkid = person(kid, t); A.Tmum = person(mum, t); if (t > 4.7 && t < 27.9) A.Tmum.top = [A.Tmum.hand[0] - 6, A.Tmum.hand[1] - h - 4];
  if (t > 27.9) { g.save(); g.translate(lerp(1482 - 40, 1482 - 52, fall), lerp(-150, -3, fall * fall)); g.rotate(1.5 * fall); g.scale(1, lerp(1, .8, fall)); card(h * lerp(1, .8, fall), t); g.restore(); }
}
function botScene(t, A) {
  const [s, hs] = size(t, GROW.B), kx = B.kid(t), wipe = prog(t, 6.2, 1), pane = t > 17 ? 1 : 0, fixed = prog(t, 27.7, .9), low = prog(t, 26.6, .5) * (1 - prog(t, 28.7, .5)); houses(); lamp(985); lamp(1650); wall(t, wipe); home(t, pane); signs(t, GROW.B); ball(t, kx, 0); bike(fixed, '#ff9a3c');
  const mum = { x: B.mum(t), s: 1, look: 'bMum', ...gait('B', 'mum', t, 1), f: flip(t, [[2.4, -1], [8.3, 1], [10.3, -1], [17.8, 1], [21, -1]]) };
  const LOW = { ...KNEEL, lean: .14, head: .08, aF: [.9, .5], aB: [.9, .4] };
  mum.pose = track(t, STAND, [[2.9, .4, { ...STAND, lean: .06, head: .08 }], [4.1, .6, LOW], [8, .4, STAND], [10.3, .3, { ...STAND, aF: [.4, .5] }], [11.5, .6, LOW], [15.1, .6, { ...LOW, lean: .32, head: 0 }], [16.7, .5, STAND], [21.4, .5, { ...STAND, lean: .06, head: .1, aF: [.5, .4] }], [28.9, .6, { ...STAND, lean: .05, head: .06, aF: [.8, .6] }]]);
  mum.mood = last(t, 'smile', [[2.6, 'shock'], [3.6, 'smile'], [4.9, 'talk'], [6, 'smile'], [7.2, 'happy'], [8.7, 'smile'], [10.3, 'shock'], [11.2, 'neutral'], [12.7, 'talk'], [13.75, 'neutral'], [14.4, 'smile'], [15.05, 'talk'], [15.95, 'smile'], [16.4, 'happy'], [17.4, 'smile'], [21.3, 'worry'], [22.7, 'neutral'], [23.4, 'talk'], [24.6, 'smile'], [29.2, 'talk'], [30.4, 'smile'], [31.4, 'happy']]);
  mum.lx = .7; mum.ly = last(t, 0, [[2.6, .5], [4.8, .1], [8.3, 0], [10.3, .4], [11.8, 0], [17.4, .1], [21.2, .2], [26.8, .6], [28.9, .1]]);
  const has = t > FREE[0], ground = t > 26.6;
  const kid = { x: kx + shake(t, 10.4, 11.6), s, hs, look: 'bKid', ...gait('B', 'kid', t, s), f: 1, propTop: t < 4.6 ? pencil : t > 5.7 && t < 7.1 ? sponge : low > .3 ? wrench : null };
  kid.pose = track(t, { ...STAND, aF: [.7, .8] }, [[2.8, .3, { ...STAND, lean: -.02, aF: [.5, 1], aB: [.3, .4] }], [4.7, .3, { ...STAND, aF: [.3, .4] }], [7.2, .3, STAND], [10.3, .2, { ...FLINCH, aF: STAND.aF }], [10.8, .3, { ...HUDDLE, aF: STAND.aF }], [12.4, .4, { ...STAND, head: .16 }], [13.9, .4, { ...STAND, aB: [.7, .9] }], [15.2, .4, STAND], [21.4, .4, { ...STAND, head: .12, aB: [.5, 1] }], [23.6, .5, STAND], [26.5, .5, { ...KNEEL, lean: .3, head: .1, aF: [.8, .4] }], [28.7, .5, { ...STAND, aF: [.3, .4] }]]);
  draw(kid, t); put(kid, 'aF', [128 + 16 * Math.sin(t * 13), -72 + 20 * Math.cos(t * 6)], prog(t, 5.9, .3) * (1 - prog(t, 7, .25))); put(kid, 'aF', [BX - 44 + 5 * Math.sin(t * 14), -34 + 5 * Math.cos(t * 14)], low);
  kid.lockF = has; if (has && !ground) kid.propTop = () => box(t);
  // father's hand on his shoulder at 10
  put(mum, 'aF', [kx + 16, -112], prog(t, 15.3, .5) * (1 - prog(t, 16.6, .3)));
  kid.mood = last(t, 'smile', [[1, 'happy'], [2.7, 'hope'], [4.9, 'neutral'], [5.5, 'worry'], [6.2, 'talk'], [7.1, 'happy'], [8.8, 'smile'], [10.2, 'shock'], [10.65, 'worry'], [13.7, 'neutral'], [14, 'talk'], [15, 'smile'], [16.2, 'happy'], [17.6, 'smile'], [20, 'worry'], [21.7, 'talk'], [22.7, 'worry'], [24.2, 'smile'], [25.8, 'talk'], [26.8, 'neutral'], [28.5, 'happy'], [29.6, 'smile'], [31, 'talk'], [32.1, 'happy']]);
  kid.lx = .7; kid.ly = last(t, 0, [[2.7, -.3], [4.7, 0], [10.4, -.2], [12.2, .3], [13.6, 0], [20, .4], [21.7, 0], [22.8, .3], [23.6, 0], [26.6, .6], [28.6, 0]]);
  if (ground) { g.save(); g.translate(1246, -39 * 1.4 * s); g.scale(s, s); box(t); g.restore(); }
  if (t > 4 && t < 9) { A.Bkid = person(kid, t); A.Bmum = person(mum, t); } else { A.Bmum = person(mum, t); A.Bkid = person(kid, t); }
  [[6.95, 130, -80], [17, 722, -114], [28.5, BX, -60]].forEach(([a, x, y], n) => { const q = clamp((t - a) / (n ? 1.1 : .5)); if (q > 0 && q < 1) for (let i = 0; i < 9 + n * 3; i++) { const an = i / (9 + n * 3) * TAU + n, r = (40 + 16 * n) * (1 + .7 * soft(q)); star(x + Math.cos(an) * r, y + Math.sin(an) * r * .8, 8 + 3 * rnd(i), 1 - q); } });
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
const side = q => [q[0] + 17, q[1] + 5];   // keeps his drawing in the frame
const FOCUS = {
  T: [A => [side(headC(A.Tkid)), 92], A => [headC(A.Tkid), 92], A => [headC(A.Tkid), 88], A => [headC(A.Tmum), 88]],
  B: [A => [side(headC(A.Bkid)), 92], A => [mid(headC(A.Bkid), headC(A.Bmum), .5), 60], A => [mid(headC(A.Bkid), headC(A.Bmum), .5), 66], A => [mid(headC(A.Bkid), headC(A.Bmum), .5), 72]],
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
