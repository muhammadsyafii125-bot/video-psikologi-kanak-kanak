// Episode 17: Label vs Tingkah Laku (labelling the child vs naming the behaviour). "Journey" style (see episode 04), a mother and son at 5, 10 and 15.
// The same three slips in both lives: mud on clean laundry, a hungry cat, a skipped class. Top: every slip sticks more name labels on him ("SAYA NAKAL").
// Bottom: only the behaviour is named and put right; each time, more pieces join a jigsaw portrait of him. One slip is one piece, never the whole boy.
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
  endTop: ['DIA DILABEL SETIAP KALI SILAP.', 'LAMA-LAMA DIA PERCAYA.'], endBot: ['IBU TEGUR PERBUATANNYA.', 'DIA BELAJAR MEMBETULKANNYA.'],
  note: ['Kajian lakonan, 67 kanak-kanak 5–6 tahun: bila dirinya dikritik,', 'anak lebih cenderung putus asa berbanding bila caranya dikritik'], ref: 'Kamins et al. (1999) · Developmental Psychology',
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
function glow(x, y, r, rgb, a = 1) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(.25, `rgba(${rgb},${a * .45})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }

// ---------- timelines ----------
const KS = [[5, .56, 1.28], [10, .76, 1.12], [15, .95, 1.02]];  // age, body scale, head scale
const quick = q => q < .12 ? q * q / .24 / .94 : q > .9 ? 1 - (1 - q) * (1 - q) / .2 / .94 : (q - .06) / .89;
const T = {
  kid: t => track(t, -260, [[0, 1.7, 60], [10, 2.9, 780], [20.8, 2.8, 1415], [32.9, .9, 1392]], quick),
  mum: t => track(t, 290, [[9.8, 3, 1010], [20.6, 2.9, 1645]], quick),
};
const B = {
  kid: t => track(t, -260, [[0, 1.7, 60], [8.1, .6, 96], [10, 2.9, 780], [17.9, .5, 812], [20.8, 2.8, 1415], [32, 1.1, 1382]], quick),
  mum: t => track(t, 290, [[8.1, .7, 252], [9.8, 3, 1010], [20.6, 2.9, 1645], [32, 1.1, 1462]], quick),
};
const cross = (f, x) => { let t = 0; while (f(t) < x) t += .01; return t; };
const GROW = { T: [cross(T.kid, 600), cross(T.kid, 1225)], B: [cross(B.kid, 600), cross(B.kid, 1225)] };   // moments the child passes the 10 and 15 signs
const size = (t, G) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(KS[i][1], KS[i + 1][1], q), lerp(KS[i][2], KS[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; ['T', 'B'].forEach(p => ['kid', 'mum'].forEach(w => { const f = (p === 'T' ? T : B)[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w === 'kid' ? size(t, GROW[p])[0] : 1) * TAU / 136); } PH[p + w] = a; }));
const gait = (p, w, t, s) => { const f = (p === 'T' ? T : B)[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[p + w][Math.min(Math.floor(TOTAL * 120), Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys, v = 1) => { for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };
const pop1 = q => q <= 0 ? 0 : q >= 1 ? 1 : 1 + Math.pow(2, -9 * q) * -Math.cos(q * 9);

// ---------- props ----------
const SPLASH = 2, FREE = [8.75, 19, 30.6];   // bottom: when the jigsaw pieces fly in
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
function puddle(x, t) { const r = t > SPLASH ? Math.sin((t - SPLASH) * 16) * Math.exp(-(t - SPLASH) * 3) * 6 : 0; g.fillStyle = INK; g.beginPath(); g.ellipse(x, 5, 56 + r, 9.5, 0, 0, TAU); g.fill(); g.fillStyle = '#7a5a44'; g.beginPath(); g.ellipse(x, 5, 53 + r, 7, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,235,210,.3)'; g.beginPath(); g.ellipse(x - 14, 3, 20, 2, 0, 0, TAU); g.fill(); }
const MUD = [[146, -122, 8], [166, -104, 11], [190, -126, 7], [152, -84, 7], [184, -86, 9], [203, -104, 5]];
function splash(x, t) { // mud flies from the puddle; six drops reach the clean sheet
  const q = t - SPLASH; if (q < 0 || q > .9) return; g.fillStyle = '#8a6850'; ink(1.6);
  MUD.forEach(([mx, my, r], i) => { const k = q / (.3 + i * .025); if (k < 1) { g.beginPath(); g.arc(lerp(x + 10, mx, k), lerp(-4, my, k) - 40 * k * (1 - k), r * .6, 0, TAU); g.fill(); g.stroke(); } });
  for (let i = 0; i < 12; i++) { const a = -Math.PI * (.12 + .76 * i / 11), v = 130 + 80 * rnd(i), X = x + Math.cos(a) * v * q, Y = Math.sin(a) * v * q + 330 * q * q; if (Y < 2) { g.beginPath(); g.arc(X, Y, 2.5 + 3 * rnd(i + 9), 0, TAU); g.fill(); g.stroke(); } }
}
function laundry(t, clean) { // a sheet and a shirt on the line
  const sway = Math.sin(NOW * 1.6) * 2.5; [118, 400].forEach(x => { seg([[x, 0], [x, -158]], 9, INK); seg([[x, 0], [x, -158]], 4.6, '#8a6a58'); });
  g.strokeStyle = '#cdd6f5'; g.lineWidth = 2; g.beginPath(); g.moveTo(118, -154); g.quadraticCurveTo(259, -138, 400, -154); g.stroke();
  g.fillStyle = '#f3f6ff'; ink(2.6); g.beginPath(); g.moveTo(130, -152); g.lineTo(214, -147); g.quadraticCurveTo(218 + sway, -100, 214 + sway, -62); g.quadraticCurveTo(172 + sway, -56, 131 + sway, -64); g.quadraticCurveTo(128, -100, 130, -152); g.fill(); g.stroke();
  MUD.forEach(([x, y, r], i) => { const k = clamp((t - SPLASH - .3 - i * .025) / .12) * (1 - clean * 1); if (k > 0) { g.fillStyle = `rgba(138,104,80,${clamp(k * 1.4)})`; g.beginPath(); for (let j = 0; j < 9; j++) { const a = j / 9 * TAU, q = r * k * (.75 + .5 * rnd(i * 9 + j)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.fillRect(x - 1.5, y, 3, r * 1.9 * k); } });
  g.fillStyle = '#9fb4e8'; ink(2.6); g.beginPath(); [[336, -148], [348, -143], [360, -143], [372, -149], [392, -132], [381, -121], [374, -127], [375 + sway, -84], [333 + sway, -84], [334, -127], [327, -121], [316, -132]].forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); g.stroke();
  [134, 210, 340, 370].forEach(x => box(x - 2, -156, 4, 11, 1, '#ffcf5e', 1.4));
  if (clean > 0 && clean < 1) for (let i = 0; i < 9; i++) { const q = (clean * 1.5 + rnd(i)) % 1; g.fillStyle = `rgba(255,255,255,${.75 * (1 - q)})`; g.strokeStyle = 'rgba(120,160,235,.8)'; g.lineWidth = 1.4; g.beginPath(); g.arc(140 + rnd(i + 4) * 66, -72 - rnd(i + 8) * 55 - q * 26, 4 + 5 * rnd(i + 2), 0, TAU); g.fill(); g.stroke(); }
}
function cat(x, fed, col, dark) { // sits facing the boy; bowl in front
  g.save(); g.translate(x, 0); const w = Math.sin(NOW * 2.4) * 7; g.beginPath(); g.moveTo(17, -7); g.bezierCurveTo(40, -2, 38 + w, -28, 30 + w, -42); g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = 'round'; g.stroke(); g.strokeStyle = col; g.lineWidth = 6.5; g.stroke();
  g.fillStyle = col; ink(2.6); g.beginPath(); g.moveTo(-14, 0); g.bezierCurveTo(-17, -32, -6, -42, 4, -42); g.bezierCurveTo(22, -40, 26, -14, 22, 0); g.closePath(); g.fill(); g.stroke(); seg([[-6, -1], [-5, -14]], 2, dark);
  g.translate(-3, -49 + (fed ? Math.abs(Math.sin(NOW * 7)) * 3 : 0)); g.fillStyle = col; ink(2.6); [[-1, -15], [1, 15]].forEach(([s, a]) => { g.beginPath(); g.moveTo(a - 8, -8); g.lineTo(a + s * 2, -27); g.lineTo(a + 6, -6); g.fill(); g.stroke(); }); g.beginPath(); g.ellipse(0, 0, 21, 17.5, 0, 0, TAU); g.fill(); g.stroke(); [-5, 0, 5].forEach(q => seg([[q, -15], [q * .8, -9]], 2.2, dark));
  if (fed) [-9, 7].forEach(q => { ink(2.4); g.beginPath(); g.arc(q, 0, 4, Math.PI + .2, -.2); g.stroke(); }); else [-9, 7].forEach(q => { g.fillStyle = '#fff'; ink(1.8); g.beginPath(); g.ellipse(q, -1, 5, 6, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(q - 1, -2, 2.9, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(q - 2, -3.4, 1.1, 0, TAU); g.fill(); });
  g.fillStyle = '#ff9fb0'; g.beginPath(); g.arc(-1, 5, 2.2, 0, TAU); g.fill(); ink(1.8); g.beginPath(); if (fed) { g.arc(-4, 8, 3, .1, Math.PI - .1); g.moveTo(5, 8); g.arc(2, 8, 3, .1, Math.PI - .1); } else g.arc(-1, 13, 4, Math.PI + .4, -.4); g.stroke(); [[-1, -14], [1, 12]].forEach(([s, a]) => [3, 7].forEach(y => seg([[a, y], [a + s * 13, y + (y - 5) * .8]], 1.3, INK))); g.restore();
}
function bowl(x, food) { g.save(); g.translate(x, 0); if (food > 0) { g.fillStyle = '#c98a4b'; ink(2); g.beginPath(); g.ellipse(0, -13, 15 * food, 8 * food, 0, Math.PI, 0); g.fill(); g.stroke(); } g.fillStyle = '#e8705f'; ink(2.6); g.beginPath(); g.moveTo(-19, -14); g.lineTo(19, -14); g.lineTo(14, 0); g.lineTo(-14, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); }
function pack() { g.save(); g.translate(8, -3); g.rotate(1.9); box(-10, -17, 20, 32, 3, '#ffcf5e', 2.4); g.fillStyle = '#e8705f'; g.fillRect(-8, -5, 16, 9); g.restore(); }
function letter() { g.save(); g.translate(7, -5); g.rotate(.12); box(-12, -16, 24, 31, 2, '#fff', 2.4); [-8, -2, 4].forEach(y => seg([[-7, y], [7, y]], 1.8, '#8fa0cc')); g.fillStyle = '#e2453c'; g.beginPath(); g.arc(5, 10, 3.4, 0, TAU); g.fill(); g.restore(); }
function lamp(x) {
  const gr = g.createLinearGradient(0, -232, 0, 0); gr.addColorStop(0, 'rgba(255,222,140,.42)'); gr.addColorStop(1, 'rgba(255,222,140,.05)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 62, -232); g.lineTo(x - 28, -232); g.lineTo(x + 45, 0); g.lineTo(x - 135, 0); g.fill(); glow(x - 45, -232, 55, '255,222,140', .55);
  const P = [[x, 0], [x, -232], [x - 10, -246], [x - 42, -246]]; seg(P, 9, INK); seg(P, 4.6, '#7d93b8'); g.fillStyle = '#ffe9a8'; ink(2.6); g.beginPath(); g.moveTo(x - 62, -231); g.lineTo(x - 28, -231); g.lineTo(x - 35, -248); g.lineTo(x - 55, -248); g.closePath(); g.fill(); g.stroke();
}
function school(x) { g.save(); g.translate(x, 0); g.strokeStyle = '#7f8ed0'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.fillStyle = '#2b3566'; g.beginPath(); g.rect(-120, -96, 240, 98); g.fill(); g.stroke(); g.fillStyle = '#3c4886'; g.beginPath(); g.moveTo(-46, -94); g.lineTo(0, -140); g.lineTo(46, -94); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e9eefb'; g.beginPath(); g.arc(0, -110, 10, 0, TAU); g.fill(); g.stroke(); seg([[0, -110], [0, -116]], 2, INK); seg([[0, -110], [4, -108]], 2, INK); g.fillStyle = '#1a2148'; g.beginPath(); g.roundRect(-16, -46, 32, 47, 4); g.fill(); g.stroke(); [-96, -56, 56, 96].forEach((q, i) => [-76, -38].forEach((y, j) => { g.fillStyle = `rgba(255,208,120,${(i + j) % 2 ? .75 : .22})`; g.beginPath(); g.roundRect(q - 11, y, 22, 20, 3); g.fill(); g.stroke(); })); g.restore(); }
// ---------- symbol, top: name labels ("SAYA ...") that stick to him and never come off ----------
const LABEL = [[3.75, 'NAKAL', 0], [14.2, 'MALAS', 1], [16.4, 'CUAI', 2], [24.05, 'DEGIL', 3], [25.55, 'TERUK', 4], [30.9, 'NAKAL', 5]], FLY = .42;   // [leaves the mouth, word, slot]; the last one he sticks on himself
const HIT = LABEL.map(l => l[0] + FLY);
function label(x, y, w, a, k, big = 1) { g.save(); g.translate(x, y); g.rotate(a); g.scale(k * big, k * big); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 5; g.fillStyle = '#e2453c'; ink(2.4); g.beginPath(); g.roundRect(-38, -17, 76, 34, 5); g.fill(); g.shadowBlur = 0; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-34.5, -6.5, 69, 20, 2.5); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 7.5px Poppins'; g.fillText('SAYA', 0, -11); g.fillStyle = INK; g.font = '800 17px Poppins'; g.fillText(w, 0, 4.6); g.restore(); }
function labels(t, kid, mum, s) {
  const nx = kid.chest[0] - 14 * s * kid.f, ny = kid.chest[1] - 22 * s, big = lerp(.86, 1.14, clamp((s - .56) / .39));
  [4, 3, 2, 1, 0, 5].map(i => LABEL[i]).forEach(([a, w, i]) => { const q = (t - a) / FLY; if (q <= 0) return; const last = i === 5, S = last ? [0, 0] : [[0, 0], [-9, 1], [8, 2], [-8, 3], [9, 4]][i];
    const X = nx + S[0] * s, Y = ny + (15 + 7 * s) * big + (S[1] * 27) * s * 1.02, R = (last ? -.05 : [-.1, .12, -.09, .1, -.13][i]) + (q > 1 ? .22 * Math.exp(-(t - a - FLY) * 6) * Math.sin((t - a) * 24) : 0);
    if (q >= 1) return label(X, Y, w, R, 1 + .3 * Math.exp(-(t - a - FLY) * 9), last ? big * 1.12 : big);
    const F = last ? kid.hand : [mum.head[0] - 52, mum.head[1] + 48], e = q * q * (3 - 2 * q); label(lerp(F[0], X, e), lerp(F[1], Y, e) - 46 * Math.sin(Math.PI * q) * (last ? .2 : 1), w, R + (1 - q) * 1.6, lerp(.3, 1.25, e), big); });
}
// ---------- symbol, bottom: a jigsaw portrait of the boy ----------
const PS = 54, SLOTS = [[0, 0], [2, 2], [1, 0], [0, 2], [2, 0], [0, 1], [2, 1], [1, 2], [1, 1]];   // 3 per age; the middle of the face comes last
const PT_IN = i => FREE[Math.floor(i / 3)] + (i % 3) * .32, PFLY = .7;
function edge(ax, ay, bx, by, k) { // one side of a piece with a round tab (k = 1 out, -1 in, 0 flat)
  if (!k) return g.lineTo(bx, by); const dx = bx - ax, dy = by - ay, P = (u, v) => [ax + dx * u + dy * v * k, ay + dy * u - dx * v * k];
  g.lineTo(...P(.38, 0)); g.bezierCurveTo(...P(.42, .07), ...P(.3, .12), ...P(.34, .2)); g.bezierCurveTo(...P(.4, .31), ...P(.6, .31), ...P(.66, .2)); g.bezierCurveTo(...P(.7, .12), ...P(.58, .07), ...P(.62, 0)); g.lineTo(bx, by);
}
const TAB = (c, r, v) => rnd(c * 7 + r * 3 + (v ? 40 : 0)) > .5 ? 1 : -1;
function piecePath(c0, r) { const x = (c0 - 1.5) * PS, y = (r - 1.5) * PS, e = x + PS, f = y + PS; g.beginPath(); g.moveTo(x, y); edge(x, y, e, y, r ? -TAB(c0, r - 1, 0) : 0); edge(e, y, e, f, c0 < 2 ? TAB(c0, r, 1) : 0); edge(e, f, x, f, r < 2 ? TAB(c0, r, 0) : 0); edge(x, f, x, y, c0 ? -TAB(c0 - 1, r, 1) : 0); g.closePath(); }
function portrait() { const s = PS * 1.5; const gr = g.createLinearGradient(0, -s, 0, s); gr.addColorStop(0, '#ffe08a'); gr.addColorStop(1, '#ff9f5a'); g.fillStyle = gr; g.fillRect(-s - 20, -s - 20, 2 * s + 40, 2 * s + 40); for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 150, i / 12 * TAU, (i + .5) / 12 * TAU); g.fill(); }
  const C = LOOK.bKid; g.fillStyle = C.top; g.beginPath(); g.ellipse(0, 88, 46, 34, 0, 0, TAU); g.fill(); g.scale(1.9, 1.9); g.fillStyle = C.rim; g.beginPath(); g.arc(0, 0, HR + 1.6, 0, TAU); g.fill(); g.fillStyle = C.skin; g.beginPath(); g.arc(0, 0, HR, 0, TAU); g.fill(); g.fillStyle = C.hair; g.strokeStyle = C.rim; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, HR + 1, Math.PI * .92, -.3); g.quadraticCurveTo(12, -18, -6, -17); g.quadraticCurveTo(-18, -14, -21, 4); g.closePath(); g.fill(); g.stroke(); g.translate(-9, 0); drawFace('happy', 0, 0, 0, 0); }
function jigsaw(t, a, from) { // panel space, behind the figures; pieces rise from the boy
  if (a <= 0 || t < FREE[0]) return; g.save(); g.globalAlpha *= a; g.translate(W / 2, 706); const done = clamp((t - PT_IN(8) - PFLY) / .8), n = SLOTS.filter((_, i) => t > PT_IN(i) + PFLY).length;
  glow(0, 0, 130 + 60 * done, '255,205,110', .16 + .035 * n + .12 * done * (1 + .3 * Math.sin(NOW * 3))); g.save(); g.globalAlpha *= clamp((t - FREE[0]) * 2) * (1 - done); g.fillStyle = 'rgba(12,16,48,.55)'; g.strokeStyle = 'rgba(200,215,255,.5)'; g.lineWidth = 1.6; g.setLineDash([5, 5]); g.beginPath(); g.roundRect(-PS * 1.5, -PS * 1.5, PS * 3, PS * 3, 3); g.fill(); g.stroke(); g.restore();
  SLOTS.forEach(([c0, r], i) => { const q = (t - PT_IN(i)) / PFLY; if (q <= 0) return; const e = soft(clamp(q)), cx = (c0 - 1) * PS, cy = (r - 1) * PS; g.save(); if (q < 1) { const fx = from[0] - W / 2, fy = from[1] - 706; g.translate(lerp(fx, cx, e), lerp(fy, cy, e) - 40 * Math.sin(Math.PI * e)); g.rotate((1 - e) * (i % 2 ? 2 : -2)); const k = lerp(.2, 1, e); g.scale(k, k); g.translate(-cx, -cy); }
    g.save(); piecePath(c0, r); g.clip(); portrait(); g.restore(); piecePath(c0, r); g.strokeStyle = `rgba(20,26,70,${.85 - .35 * done})`; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke(); const fl = q > 1 ? Math.exp(-(t - PT_IN(i) - PFLY) * 5) : 0; if (fl > .02) { g.fillStyle = `rgba(255,255,255,${.7 * fl})`; g.fill(); } g.restore(); });
  g.restore();
}

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tmum', 'Eh, budak nakal!', 3.1, 4.5); say('Bmum', 'Cadar ini jadi kotor.', 3.1, 4.4);
say('Tkid', 'Saya nak main saja...', 4.65, 5.75); say('Bkid', 'Maaf, ibu.', 4.6, 5.5);
say('Tmum', 'Nakal tetap nakal!', 5.85, 6.7); say('Bmum', 'Jom kita basuh.', 5.65, 6.7);
say('Tkid', 'Saya budak nakal?', 7.95, 9.5); say('Bkid', 'Saya tolong, ibu!', 7.7, 8.7);
say('Tcat', 'Miau...', 12.4, 13.3); say('Bcat', 'Miau...', 12.4, 13.3);
say('Tmum', 'Lupa lagi? Pemalas!', 13.45, 14.75); say('Bmum', 'Kucing belum diberi makan.', 13.45, 14.8);
say('Tkid', 'Saya cuma terlupa...', 14.9, 15.8); say('Bkid', 'Saya terlupa, ibu.', 14.95, 15.9);
say('Tmum', 'Memang tak boleh harap!', 15.9, 16.95); say('Bmum', 'Apa kita boleh buat?', 16, 16.95);
say('Tkid', 'Buat pun, tetap pemalas.', 18, 19.7); say('Bkid', 'Saya beri makan sekarang!', 17.9, 19, { dx: -90 });
say('Tmum', 'Ponteng kelas lagi?!', 23.4, 24.6); say('Bmum', 'Ponteng kelas itu salah.', 23.4, 24.6);
say('Tmum', 'Memang anak bermasalah!', 24.9, 26.4); say('Bmum', 'Ada apa sebenarnya?', 24.9, 26.4);
say('Tmum', 'Kenapa perangai macam ini?', 28, 29.5); say('Bkid', 'Saya malu tak faham matematik.', 27.9, 29.4);
say('Tkid', 'Kan ibu kata saya nakal.', 30, 32.8); say('Bmum', 'Jom kita cari bantuan.', 29.55, 30.7);
say('Bkid', 'Esok saya masuk kelas.', 31.2, 32.9, { dx: -90 });
const TALK = { ...STAND, lean: .05, aF: [.75, .75] }, POINT = { ...STAND, lean: .13, head: .03, aF: [1.15, .3], aB: [-.35, 1] }, HIPS = { ...STAND, lean: .06, aF: [-.55, 1.5], aB: [-.6, 1.4] }, FOLD = { ...STAND, lean: -.05, head: -.02, aF: [.35, 1.75], aB: [.4, 1.6] }, SHY = { ...STAND, lean: .05, head: .2, aF: [.25, .5], aB: [.2, .5] }, YAY = { ...STAND, lean: -.05, aF: [2.55, .2], aB: [-2.5, -.2] }, HANG = { ...STAND, lean: .04, head: -.06, aF: [2.2, .3], aB: [2, .5] }, READ = { ...STAND, head: .1, aF: [.45, 1.25] }, HUG = { ...STAND, lean: .1, head: .06, aF: [1.05, .1], aB: [.9, .2] }, SCRUB = { ...STAND, lean: .08, aF: [1.9, .3], aB: [1.6, .5] }, POUR = { ...STAND, lean: .12, head: .1, aF: [1.2, .2] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
const leap = t => t > 1.4 && t < SPLASH ? -52 * Math.sin((t - 1.4) / (SPLASH - 1.4) * Math.PI) : 0;
const hop = (t, a) => t > a && t < a + .75 ? -18 * Math.abs(Math.sin((t - a) / .375 * Math.PI)) : 0;
const CATX = 912, BOWLX = 868;
function set(t, G, clean, food, top) { school(1560); lamp(1810); lamp(1120); laundry(t, clean); puddle(60, t); signs(t, G); cat(CATX, food > .5, top ? '#a9a49f' : '#f0a254', top ? '#77726e' : '#b86d2a'); bowl(BOWLX, food); }
const FM = [[2.2, -1], [9.6, 1], [12.9, -1], [20.4, 1], [23.35, -1]];
function topScene(t, A) {
  const [s, hs] = size(t, GROW.T); set(t, GROW.T, 0, 0, 1);
  const mum = { x: T.mum(t), s: 1, look: 'gMum', ...gait('T', 'mum', t, 1), f: flip(t, FM) };
  mum.pose = track(t, HANG, [[2.1, .3, STAND], [3, .25, POINT], [4.6, .4, HIPS], [5.8, .25, POINT], [6.8, .4, FOLD], [9.7, .4, STAND], [13.35, .25, POINT], [14.8, .4, HIPS], [15.85, .25, POINT], [17, .4, FOLD], [20.4, .4, READ], [24.8, .3, { ...READ, lean: .13, aB: [.9, .5] }], [26.5, .4, READ], [27.9, .3, { ...READ, aB: [1, .8] }], [29.6, .4, READ], [31.6, .7, { ...STAND, head: .1, lean: .03 }]]);
  mum.mood = last(t, 'smile', [[2.05, 'shock'], [2.9, 'angry'], [4.6, 'neutral'], [5.75, 'angry'], [6.75, 'tired'], [10, 'neutral'], [13.4, 'angry'], [14.8, 'tired'], [15.85, 'angry'], [17, 'tired'], [20.5, 'neutral'], [22, 'worry'], [23.35, 'angry'], [26.5, 'tired'], [28, 'angry'], [29.6, 'neutral'], [30.8, 'shock'], [32.8, 'sad']]);
  mum.lx = .7; mum.ly = last(t, 0, [[2.2, .45], [9.7, 0], [12.9, .35], [20.4, .4], [23.4, .1], [27.9, .1]]); mum.tears = t > 33.4 ? 1 : 0;
  if (t > 20.7) { mum.propTop = letter; mum.lockF = true; }
  const kid = { x: T.kid(t), y: leap(t), s, hs, look: 'gKid', ...gait('T', 'kid', t, s), f: flip(t, [[32.9, -1]]) };
  kid.pose = track(t, STAND, [[1.35, .2, YAY], [2.5, .4, STAND], [3.2, .4, SHY], [4.6, .3, { ...STAND, aF: [.7, .5] }], [5.8, .4, SHY], [7.9, .4, { ...SHY, head: .12 }], [9.9, .4, STAND], [13.4, .4, { ...STAND, head: .08 }], [14.8, .3, { ...STAND, aF: [.7, .5] }], [15.9, .4, SHY], [18, .4, { ...SHY, head: .12 }], [20.6, .4, { ...STAND, head: .12 }], [23.4, .4, { ...SHY, head: .1 }], [29.9, .4, { ...STAND, head: .02 }], [30.6, .3, { ...STAND, aF: [.6, 2] }], [31.7, .5, STAND], [32.9, .5, { ...STAND, head: .12 }]]);
  kid.mood = last(t, 'happy', [[2.6, 'smile'], [3.1, 'shock'], [4.3, 'worry'], [4.65, 'talk'], [5.75, 'shock'], [6.4, 'sad'], [7.95, 'talk'], [9.3, 'sad'], [12.4, 'neutral'], [13.45, 'shock'], [14.6, 'worry'], [14.9, 'talk'], [15.8, 'shock'], [16.7, 'sad'], [18, 'talk'], [19.6, 'tired'], [23.4, 'worry'], [24.5, 'sad'], [25.9, 'tired'], [30, 'talk'], [32.6, 'tired']]);
  kid.lx = last(t, .7, [[33.1, .3]]); kid.ly = last(t, 0, [[3, -.3], [6.75, .3], [8, -.3], [9.5, .5], [12.4, .5], [13.4, -.3], [16.95, .3], [18, .1], [19.7, .5], [23.4, -.1], [26, .4], [30, 0], [33, .4]]); kid.tears = t > 6.6 && t < 10 ? 1 : t > 16.7 && t < 19.8 ? 1 : t > 33 ? 1 : 0;
  A.Tcat = { head: [CATX - 3, -80] }; A.Tmum = person(mum, t); A.Tkid = person(kid, t); A.Tkid.f = kid.f; splash(60, t); labels(t, A.Tkid, A.Tmum, s);
}
function botScene(t, A) {
  const [s, hs] = size(t, GROW.B), clean = prog(t, 8.3, 1.2), food = prog(t, 18.1, .7); set(t, GROW.B, clean, food, 0);
  const rub = t > 8.2 && t < 9.7 ? Math.sin(NOW * 13) * .16 : 0;
  const mum = { x: B.mum(t), s: 1, look: 'bMum', ...gait('B', 'mum', t, 1), f: flip(t, FM) };
  mum.pose = track(t, HANG, [[2.1, .3, STAND], [3, .3, TALK], [4.5, .4, STAND], [5.6, .3, TALK], [6.8, .4, STAND], [8.1, .4, SCRUB], [9.6, .3, STAND], [13.4, .3, TALK], [14.9, .4, STAND], [15.9, .3, TALK], [17, .4, STAND], [20.4, .4, READ], [24.8, .4, { ...READ, aB: [.8, .7] }], [26.5, .4, READ], [29.5, .3, { ...READ, aB: [.9, .7] }], [30.7, .4, READ], [32, .7, HUG]]);
  mum.pose = { ...mum.pose, aF: [mum.pose.aF[0] + rub, mum.pose.aF[1]] };
  mum.mood = last(t, 'smile', [[2.05, 'shock'], [2.9, 'worry'], [3.1, 'talk'], [4.4, 'neutral'], [5.2, 'smile'], [5.65, 'talk'], [6.7, 'smile'], [8.5, 'happy'], [10, 'smile'], [12.9, 'neutral'], [13.45, 'talk'], [14.8, 'neutral'], [16, 'talk'], [16.95, 'smile'], [19.2, 'happy'], [20.5, 'smile'], [22, 'worry'], [23.4, 'talk'], [24.6, 'worry'], [24.9, 'talk'], [26.4, 'neutral'], [27.9, 'worry'], [29.5, 'talk'], [30.7, 'smile'], [32.9, 'happy']]);
  mum.lx = .7; mum.ly = last(t, 0, [[2.2, .45], [9.7, 0], [12.9, .35], [20.4, .4], [23.4, .1]]);
  if (t > 20.7 && t < 32) { mum.propTop = letter; mum.lockF = true; }
  const kid = { x: B.kid(t), y: leap(t) + hop(t, 9.2) * .7 + hop(t, 19.3) * .6, s, hs, look: 'bKid', ...gait('B', 'kid', t, s), f: 1 };
  kid.pose = track(t, STAND, [[1.35, .2, YAY], [2.5, .4, STAND], [3.2, .4, SHY], [5.4, .4, STAND], [8.1, .4, SCRUB], [9.6, .3, STAND], [13.6, .4, SHY], [15.9, .4, STAND], [17.7, .3, POUR], [19, .4, STAND], [23.4, .4, { ...SHY, head: .1 }], [27.7, .4, { ...STAND, head: .04 }], [31.3, .4, STAND], [32, .8, HUG]]);
  if (rub) kid.pose = { ...kid.pose, aF: [kid.pose.aF[0] - rub, kid.pose.aF[1]] };
  kid.mood = last(t, 'happy', [[2.6, 'smile'], [3.1, 'worry'], [4.6, 'talk'], [5.5, 'worry'], [5.9, 'hope'], [6.8, 'smile'], [7.7, 'talk'], [8.6, 'happy'], [10, 'smile'], [12.4, 'neutral'], [13.6, 'worry'], [14.95, 'talk'], [15.9, 'neutral'], [16.5, 'hope'], [17.1, 'smile'], [17.9, 'talk'], [18.9, 'happy'], [20.6, 'smile'], [22.8, 'neutral'], [23.4, 'worry'], [25.4, 'sad'], [26.6, 'hope'], [27.9, 'talk'], [29.4, 'worry'], [30, 'hope'], [30.9, 'smile'], [31.2, 'talk'], [32.9, 'happy']]);
  kid.lx = .7; kid.ly = last(t, 0, [[3, -.35], [8.1, -.4], [9.8, 0], [12.4, .5], [13.4, -.3], [17.9, .5], [19, 0], [23.4, -.1], [25, .4], [26.6, -.15], [31, 0]]);
  if (t > 17.6 && t < 19) { kid.propTop = pack; kid.lockF = true; }
  A.Bcat = { head: [CATX - 3, -80] }; A.Bmum = person(mum, t); A.Bkid = person(kid, t); splash(60, t);
  if (t > 18 && t < 18.8) for (let i = 0; i < 9; i++) { const q = (t * 2.6 + i / 9) % 1; g.fillStyle = '#c98a4b'; g.beginPath(); g.arc(lerp(A.Bkid.hand[0] + 16, BOWLX + (rnd(i) - .5) * 16, q), lerp(A.Bkid.hand[1] + 6, -14, q * q), 2.6, 0, TAU); g.fill(); }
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
  const hit = top ? HIT.reduce((v, a, i) => v + (t > a ? Math.exp(-(t - a) * 8) * (.35 + .1 * i) : 0), 0) : 0; g.translate(0, Math.sin(now * 90) * 5 * hit);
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
  else sky(P, t, cam, z); if (!top) jigsaw(t, 1 - k * 1.4, [ox + B.kid(t) * z, oy - 110 * z]); if (k > 0) { g.fillStyle = '#10143a'; g.fillRect(-20, P.G - 4, W + 40, 900); g.fillStyle = `rgba(7,11,32,${k})`; g.fillRect(-20, P.G - 1200, W + 40, 1200 - (P.G - P.y0)); }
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