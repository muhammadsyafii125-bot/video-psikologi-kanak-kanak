// Episode 09: Rutin vs Huru-hara. "Journey" style (see episode 04), a father and daughter at 5, 10 and 15.
// One ball of yarn, two lives. Top: every chaotic night adds to a tangle over her head. Bottom: every repeated routine knits a longer scarf, then a blanket.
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
  endTop: ['SETIAP MALAM LAIN CERITA.', 'FIKIRANNYA JADI KUSUT.'], endBot: ['SETIAP MALAM RUTIN SAMA.', 'DIA TAHU CARA BERTENANG.'],
  note: ['Rutin tidur yang konsisten dikaitkan dengan anak', 'lebih cepat lelap dan kurang terjaga waktu malam'], ref: 'Mindell et al. (2015) · SLEEP · 10,085 kanak-kanak, termasuk Malaysia',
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
  const y0 = P.y0, G = P.G; const gr = g.createLinearGradient(0, y0, 0, G); gr.addColorStop(0, '#0d0a24'); gr.addColorStop(.5, '#21184a'); gr.addColorStop(1, '#4a3272'); g.fillStyle = gr; g.fillRect(0, y0, W, G - y0 + 40);
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(200,215,255,${(.18 + .3 * rnd(i + 9)) * (.7 + .3 * Math.sin(t * 2 + i))})`; g.beginPath(); g.arc((rnd(i) * 900 - cam * .02 + 900) % 900 - 60, y0 + rnd(i + 50) * (G - y0) * .62, .8 + rnd(i + 3) * 1.1, 0, TAU); g.fill(); }
  const dawn = prog(t, 9.2, 1.1) * (1 - prog(t, 15.8, 1.8)); if (dawn > 0) { const q = g.createLinearGradient(0, y0, 0, G); q.addColorStop(0, '#3d4f9a'); q.addColorStop(.5, '#b86f9a'); q.addColorStop(1, '#ffb27a'); g.save(); g.globalAlpha = dawn * .85; g.fillStyle = q; g.fillRect(0, y0, W, G - y0 + 40); g.globalAlpha = dawn; glow(190, G - 150, 130, '255,225,150', .8); g.fillStyle = '#ffe9b5'; g.beginPath(); g.arc(190, G - 150, 30, 0, TAU); g.fill(); g.restore(); }
  // moon
  g.save(); g.globalAlpha = 1 - dawn;
  const mx = 545 - cam * .015, my = P.moonY; const hl = g.createRadialGradient(mx, my, 10, mx, my, 85); hl.addColorStop(0, 'rgba(190,210,255,.35)'); hl.addColorStop(1, 'rgba(190,210,255,0)'); g.fillStyle = hl; g.fillRect(mx - 90, my - 90, 180, 180);
  g.fillStyle = '#e9eefb'; g.beginPath(); g.arc(mx, my, 20, 0, TAU); g.fill(); g.fillStyle = 'rgba(150,165,205,.45)'; [[-6, -4, 4], [6, 5, 3], [3, -9, 2.4]].forEach(([a, b, r]) => { g.beginPath(); g.arc(mx + a, my + b, r, 0, TAU); g.fill(); });
  g.restore();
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
T.dad = t => track(t, -130, [[0, 2.1, 205], [6.9, 3.1, 815], [15.5, 3.2, 1484], [24.9, .9, 1466]], soft);
const B = {};
B.kid = t => track(t, -260, [[0, 2, 60], [7, .5, 92], [8.5, 2.2, 660], [17.7, 3, 1322]], soft);
B.dad = t => track(t, -130, [[0, 2.1, 205], [8.5, 2.25, 775], [17.7, 3.05, 1444], [27.2, .8, 1420]], soft);
const GROW = { T: [9.55, 18.3], B: [9.8, 19.9] };              // moments the child passes the 10 and 15 signs
const size = (t, G) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(KS[i][1], KS[i + 1][1], q), lerp(KS[i][2], KS[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; [['T', 'kid'], ['T', 'dad'], ['B', 'kid'], ['B', 'dad']].forEach(([p, w]) => { const f = (p === 'T' ? T : B)[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w === 'kid' ? size(t, GROW[p])[0] : 1) * TAU / 136); } PH[p + w] = a; });
const gait = (p, w, t, s) => { const f = (p === 'T' ? T : B)[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[p + w][Math.min(TOTAL * 120, Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys) => { let v = 1; for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };

const pop1 = q => q <= 0 ? 0 : q >= 1 ? 1 : 1 + Math.pow(2, -9 * q) * -Math.cos(q * 9);
// ---------- props ----------
function phone(x, y, k, rot) { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.strokeStyle = INK; g.lineWidth = 2.4; g.lineJoin = 'round'; g.fillStyle = '#e9edf7'; g.beginPath(); g.roundRect(-13, -23, 26, 46, 6); g.fill(); g.stroke(); g.fillStyle = '#7fd4ff'; g.beginPath(); g.roundRect(-9.5, -18, 19, 34, 2); g.fill(); g.restore(); }
function teddy(x, y, rot, k) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.strokeStyle = INK; g.lineWidth = 2.2; const c1 = '#c98a54', c2 = '#f0c795', el = (a, b, r1, r2, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(a, b, r1, r2, 0, 0, TAU); g.fill(); g.stroke(); };
  el(-10, 20, 6, 5, c1); el(10, 20, 6, 5, c1); el(-13, 5, 5, 7, c1); el(13, 5, 5, 7, c1); el(0, 9, 12, 13, c1); el(-10, -21, 5.5, 5.5, c1); el(10, -21, 5.5, 5.5, c1); el(0, -11, 13.5, 12, c1); g.fillStyle = c2; g.beginPath(); g.ellipse(0, -7, 6, 4.6, 0, 0, TAU); g.ellipse(0, 11, 6.5, 7.5, 0, 0, TAU); g.fill(); g.fillStyle = INK; [[-5, -13, 1.8], [5, -13, 1.8], [0, -9, 2]].forEach(q => { g.beginPath(); g.arc(...q, 0, TAU); g.fill(); }); g.restore(); }
function openBook(x, y, k, rot) { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); glow(0, -8, 60, '255,215,130', .4); g.strokeStyle = INK; g.lineWidth = 2.4; g.lineJoin = 'round'; g.fillStyle = '#e2564f'; g.beginPath(); g.roundRect(-27, -13, 54, 25, 3); g.fill(); g.stroke(); [-1, 1].forEach(d => { g.fillStyle = '#fff8e6'; g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(d * 12, -21, d * 24, -15); g.lineTo(d * 24, 7); g.quadraticCurveTo(d * 12, 1, 0, 9); g.closePath(); g.fill(); g.stroke(); }); g.fillStyle = '#f5b942'; g.beginPath(); g.arc(-13, -6, 5, 0, TAU); g.fill(); g.fillStyle = '#fff8e6'; g.beginPath(); g.arc(-10.5, -7.5, 4.2, 0, TAU); g.fill(); [-10, -5, 0].forEach(q => seg([[7, q], [18, q - 1.5]], 1.8, '#9aa3c0')); g.restore(); }
function textbook(x, y, rot, k) { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.strokeStyle = INK; g.lineWidth = 2.4; g.fillStyle = '#4bb58a'; g.beginPath(); g.roundRect(-15, -20, 30, 40, 3); g.fill(); g.stroke(); g.fillStyle = '#eafff5'; g.beginPath(); g.roundRect(-9, -13, 18, 9, 2); g.fill(); seg([[-11, -18], [-11, 18]], 2, '#2d7e5e'); g.restore(); }
const RING = 10.2, CRASH = 10.38;
function clock(x, t) { // alarm clock on a stool, the same morning in both lives
  const on = t > RING && t < 12.4 ? 1 : 0, sh = on * Math.sin(NOW * 75);
  g.save(); g.translate(x, 0); g.strokeStyle = INK; g.lineWidth = 2.4; g.lineJoin = 'round'; g.fillStyle = '#a8764f'; [-15, 11].forEach(q => { g.beginPath(); g.rect(q, -32, 5, 32); g.fill(); g.stroke(); }); g.beginPath(); g.roundRect(-22, -38, 44, 8, 3); g.fill(); g.stroke();
  g.translate(sh * 2.4, -60); g.rotate(sh * .1); [[-10, 18, -15, 24], [10, 18, 15, 24]].forEach(([a, b, c2, d]) => seg([[a, b], [c2, d - 2]], 5, INK)); [-1, 1].forEach(d => { g.fillStyle = '#ffd35c'; g.beginPath(); g.arc(d * 13, -18, 8, 0, TAU); g.fill(); g.stroke(); }); g.fillStyle = '#ef5b52'; g.beginPath(); g.arc(0, 0, 21, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 15.5, 0, TAU); g.fill(); g.stroke(); seg([[0, 0], [0, -10]], 2.6, INK); seg([[0, 0], [7, 4]], 2.6, INK);
  if (on) { g.strokeStyle = '#ffe28a'; g.lineWidth = 3; g.lineCap = 'round'; [-1, 1].forEach(d => [30, 39].forEach((r, i) => { g.globalAlpha = .5 + .5 * Math.sin(NOW * 22 + i * 2); g.beginPath(); const m = d > 0 ? -.55 : Math.PI + .55; g.arc(0, 0, r, m - .32, m + .32); g.stroke(); })); }
  g.restore();
}
const TICK = [13.8, 14.4, 15];
function chart(x, t) { // the routine they draw together: brush teeth, story, sleep
  const k = pop1(clamp((t - 13) / .5)); if (t < 13) return; g.save(); g.translate(x, 0); g.strokeStyle = INK; g.lineWidth = 2.6; g.fillStyle = '#a8764f'; g.beginPath(); g.rect(-3, -100, 6, 100); g.fill(); g.stroke(); g.translate(0, -138); g.scale(k, k); g.fillStyle = '#fff6df'; g.lineJoin = 'round'; g.beginPath(); g.roundRect(-33, -48, 66, 96, 7); g.fill(); g.stroke();
  TICK.forEach((a, i) => { const q = pop1(clamp((t - a) / .35)), y = -30 + i * 30; if (t < a) return; g.save(); g.translate(-13, y); g.scale(q, q); g.lineWidth = 2;
    if (i === 0) { seg([[-10, 6], [9, -5]], 4.5, '#3aa7d8'); seg([[4, -7], [9, -10]], 5, '#ff8fb0'); } else if (i === 1) { g.fillStyle = '#e2564f'; g.beginPath(); g.roundRect(-11, -8, 22, 16, 2); g.fill(); g.fillStyle = '#fff'; g.fillRect(-8.5, -6, 7.5, 12); g.fillRect(1, -6, 7.5, 12); } else { g.fillStyle = '#5a6fd8'; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill(); g.fillStyle = '#fff6df'; g.beginPath(); g.arc(5, -3, 8.5, 0, TAU); g.fill(); } g.restore();
    const r = clamp((t - a - .2) / .25); if (r > 0) { g.save(); g.translate(15, y); g.scale(pop1(r), pop1(r)); seg([[-7, 0], [-2, 6], [8, -7]], 4.5, '#2fa866'); g.restore(); } }); g.restore();
}
// sleeping houses with lit windows
function houses(t) { [[-150, 1.05, 0], [330, 1, 1], [455, .8, 2], [905, 1.05, 3], [1030, .85, 4], [1580, 1, 5]].forEach(([x, k, i]) => { g.save(); g.translate(x, 0); g.scale(k, k); g.fillStyle = '#2d2566'; g.strokeStyle = '#7566bd'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); g.rect(-46, -92, 92, 94); g.fill(); g.stroke(); g.fillStyle = '#43388a'; g.beginPath(); g.moveTo(-60, -90); g.lineTo(0, -138); g.lineTo(60, -90); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#1b1547'; g.beginPath(); g.roundRect(-11, -42, 24, 43, 4); g.fill(); g.stroke(); [-29, 30].forEach((q, j) => { const L = (i + j) % 3 ? .9 : .22; g.fillStyle = `rgba(255,208,120,${L})`; g.beginPath(); g.roundRect(q - 10, -72, 20, 20, 3); g.fill(); g.stroke(); seg([[q, -71], [q, -53]], 1.8, '#7566bd'); }); g.restore(); }); }
// ---------- yarn: the same ball follows both children ----------
function yarnBall(x, col, dark, r = 13) { g.save(); g.translate(x, -r); g.rotate(x / r); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke(); g.clip(); g.strokeStyle = dark; g.lineWidth = 1.8; [-9, -3, 3, 9].forEach(q => { g.beginPath(); g.arc(q - 12, q, 16, -1, 1); g.stroke(); g.beginPath(); g.arc(q, q + 13, 15, -2.4, -.6); g.stroke(); }); g.restore(); }
function strand(a, b, sag, col, w = 3) { [[w + 2.6, INK], [w, col]].forEach(([lw, cc]) => { g.strokeStyle = cc; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.bezierCurveTo(a[0] - 30, a[1] + 10, b[0] - 34 + Math.sin(NOW * 1.4) * 6, lerp(a[1], b[1], .6) + sag, b[0], b[1]); g.stroke(); }); }
const WAVES = [4.9, 13.2, 22.3], KNOT = [[0, -58, 34, 19, '#d9657f'], [-4, -70, 62, 32, '#b86bd0'], [4, -76, 100, 46, '#ef7d5e']];
function tangle(t) {
  const s = size(t, GROW.T)[0], u = 1 + .5 * (s - .56) / .39, sit = prog(t, 24.9, .9), hy = -s * lerp(210, 118, sit) + (s < .7 ? 4 : 0), kx = T.kid(t - .06), bx = T.kid(t - .25) - 62 * u; yarnBall(bx, '#d9657f', '#8e3350');
  if (t < WAVES[0]) return; const n = WAVES.filter(a => t > a).length - 1; strand([kx - KNOT[n][2] * u * .55, hy + KNOT[n][1] * u + 8], [bx, -22], 10, '#d9657f');
  glow(kx, hy - 74 * u, (60 + 40 * n) * u, '215,70,110', .3);
  KNOT.forEach(([dx, dy, rx, ry, col], w) => { const q = soft(clamp((t - WAVES[w]) / 1.1)); if (q <= 0) return; const N = 90 + w * 70, m = Math.floor(N * q), j = 1 + .03 * Math.sin(NOW * 2.3 + w); const pt = i => { const a = i * .23; return [kx + (dx + rx * j * (.64 * Math.sin(a * 1.31 + w) + .36 * Math.sin(a * 3.17 + w * 2 + NOW * .25))) * u, hy + (dy + ry * (.62 * Math.cos(a * 1.73 + w * 3) + .38 * Math.sin(a * 2.61 + NOW * .3))) * u]; };
    [[6, INK], [3.4, col]].forEach(([lw, cc]) => { g.strokeStyle = cc; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= m; i++) { const [a, b] = pt(i), [c2, d] = pt(i + 1); i ? g.quadraticCurveTo(a, b, (a + c2) / 2, (b + d) / 2) : g.moveTo((a + c2) / 2, (b + d) / 2); } g.stroke(); }); });
}
function wrapT(t, K) { const q = soft(clamp((t - WAVES[2] - .5) / 1)); if (q <= 0) return; const [x, y] = K.chest; [[0, 6, .18, '#ef7d5e'], [-3, 19, -.14, '#b86bd0'], [-6, 31, .1, '#d9657f']].forEach(([dx, dy, r, col], i) => [[6, INK], [3.4, col]].forEach(([lw, cc]) => { g.strokeStyle = cc; g.lineWidth = lw; g.beginPath(); g.ellipse(x - 12 + dx, y + dy, 25 - i, 7, r, .3, .3 + TAU * q * .98); g.stroke(); })); }
const FREE = [6.9, 15.1, 27.9], WOOL = ['#ffb13d', '#fff0d2', '#ff7f7a', '#4fd6c2'];
const knitV = (x, y, r, col) => { g.strokeStyle = col; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x, y + r * .6); g.lineTo(x + r, y - r); g.stroke(); };
function scarf(t, K) { // behind the child: a new length is knitted at every stage
  const s = K.s, hs = size(t, GROW.B)[1], bx = B.kid(t - .25) - 66 * (1 + .4 * (s - .56)); yarnBall(bx, '#ffb13d', '#c26a12'); const q0 = prog(t, FREE[0], 1), q1 = prog(t, FREE[1], 1.1), q2 = prog(t, FREE[2], 1); if (t <= FREE[0]) return;
  const nx = K.head[0] - 8 * s, ny = K.head[1] + 34 * s + HR * hs * s * .92, L = (46 * q0 + 78 * q1) * (1 - .75 * q2), w = 13 + 7 * q1, n = Math.max(3, Math.round(L / 6)), v = clamp(Math.abs(B.kid(t + .05) - B.kid(t - .05)) / 12);
  const P = i => { const k = i / n; return [nx - k * L * lerp(.55, .95, v), ny + k * L * lerp(.75, .15, v) + Math.sin(NOW * 3.2 - k * 4) * 7 * k]; };
  strand(P(n), [bx, -20], 6, '#ffb13d', 2.6);
  for (let ps = 0; ps < 2; ps++) for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1); g.lineCap = ps ? 'butt' : 'round'; g.strokeStyle = ps ? WOOL[Math.floor(i / 3) % 4] : INK; g.lineWidth = ps ? w : w + 5; g.beginPath(); g.moveTo(...a); g.lineTo(lerp(a[0], b[0], 1.12), lerp(a[1], b[1], 1.12)); g.stroke(); if (ps) knitV((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2.4, 'rgba(90,40,10,.4)'); }
}
function collar(t, K) { const q = prog(t, FREE[0], .6); if (q <= 0) return; const s = K.s, hs = size(t, GROW.B)[1], x = K.head[0] - 1 * s, y = K.head[1] + 34 * s + HR * hs * s + 6 * s, w = 17 * s * hs, h = 6.5 * s * hs; g.save(); g.translate(x, y); g.scale(q, q); g.fillStyle = '#ffb13d'; g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); g.roundRect(-w, -h, w * 2, h * 2, h); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#ff7f7a'; g.fillRect(-w * .45, -h, w * .4, h * 2); g.fillStyle = '#fff0d2'; g.fillRect(w * .2, -h, w * .4, h * 2); g.restore(); g.restore(); }
function knitFill(path, x0, x1, y0, y1) { g.save(); path(); g.fillStyle = WOOL[0]; g.fill(); g.clip(); for (let x = x0, i = 0; x < x1; x += 15, i++) { g.fillStyle = WOOL[i % 4]; g.fillRect(x, y0, 15.5, y1 - y0); for (let y = y0 + 5; y < y1; y += 8) knitV(x + 7.5, y, 3, 'rgba(90,40,10,.28)'); } g.restore(); path(); g.strokeStyle = INK; g.lineWidth = 2.8; g.lineJoin = 'round'; g.stroke(); }
function shawl(t, kx, dx) { const q = soft(clamp((t - FREE[2]) / 1.1)); if (q <= 0) return; const a = kx - 34, b = lerp(kx, dx + 38, q), h = 84 * q; knitFill(() => { g.beginPath(); g.moveTo(a, 2); g.quadraticCurveTo(a - 2, -h, a + 26, -h); g.quadraticCurveTo((a + b) / 2, -h * .72, b - 26, -h * 1.06); g.quadraticCurveTo(b + 4, -h, b, 2); g.closePath(); }, a - 8, b + 8, -100, 4); }
function lap(t, kx, dx) { const q = soft(clamp((t - FREE[2] - .7) / 1)); if (q <= 0) return; const a = kx - 14, b = lerp(kx, dx + 14, q); knitFill(() => { g.beginPath(); g.moveTo(a, 3); g.lineTo(a + 2, -26); for (let i = 1; i <= 6; i++) { const x = lerp(a + 2, b - 2, i / 6), p = lerp(a + 2, b - 2, (i - .5) / 6); g.quadraticCurveTo(p, -31 - (i % 2) * 5 + Math.sin(NOW * 2 + i) * .7, x, -28); } g.lineTo(b, 3); g.closePath(); }, a - 4, b + 4, -42, 4); }
const star = (x, y, r, a) => { g.save(); g.globalAlpha *= a; g.translate(x, y); g.fillStyle = '#ffe9a8'; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU, k = i % 2 ? r * .36 : r; g.lineTo(Math.cos(q) * k, Math.sin(q) * k); } g.fill(); g.restore(); };
const dust = (x, k, n = 7, w = 1) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { g.fillStyle = `rgba(150,170,225,${.35 * (1 - k)})`; g.beginPath(); g.arc(x + (i - (n - 1) / 2) * 13 * w * (.6 + k), -4 - k * 13 * rnd(i + 3), 5 + 7 * k, 0, TAU); g.fill(); } };

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Tak nak tidur lagi!', 2.45, 3.36, { dx: -60 }); say('Bkid', 'Tak nak tidur lagi!', 2.45, 3.36, { dx: -60 });
say('Tdad', 'Main dululah. Ayah sibuk.', 3.5, 4.75); say('Tdad', 'Kenapa belum tidur lagi?!', 4.95, 6.1); say('Bdad', 'Gosok gigi, cerita, tidur.', 5.9, 7.2);
say('Tkid', 'Alamak, dah lewat!', 10.9, 12.3, { dx: -70 }); say('Bkid', 'Alamak, dah lewat!', 10.9, 12.3, { dx: -100 });
say('Tdad', 'Itulah, tidur lambat lagi!', 12.5, 14.1); say('Bdad', 'Jom buat jadual sama-sama.', 14.1, 15.6);
say('Tkid', 'Esok peperiksaan. Saya risau.', 19.6, 20.9, { dx: -60 }); say('Tdad', 'Tidur sajalah. Ayah sibuk.', 21.1, 22.3, { dx: 60 }); say('Tkid', 'Tak boleh tidur, ayah.', 24.1, 25.4, { dx: -60 });
say('Bkid', 'Esok peperiksaan. Saya risau.', 22.5, 23.8, { dx: -40 }); say('Bdad', 'Jom, macam biasa.', 25.5, 26.9);
say('Tkid', 'Kepala saya serabut, ayah.', 27.8, 29.8, { dx: -40 }); say('Bkid', 'Dah tenang. Terima kasih, ayah.', 31, 33.4, { dx: 40 });
const OOPS = { ...STAND, lean: -.1, head: .06, aF: [.75, .5], aB: [.5, .6] }, TANTRUM = { ...STAND, lean: -.06, head: -.06, aF: [.55, -.35], aB: [-.6, .3] }, WIPE = { hip: 46, lean: .62, head: -.2, fF: [36, 0], fB: [-50, 0], aF: [.35, .1], aB: [.1, .3] }, READ = { ...STAND, lean: .06, head: .16, aF: [.85, 1.05], aB: [.6, 1.2] }, HOLD = { ...STAND, aF: [.5, 1.3] };

function topScene(t, A) {
  const [s, hs] = size(t, GROW.T); houses(t);
  SIGN.forEach(([x, n], i) => sign(x, n, i ? Math.max(0, 1 - Math.abs(t - GROW.T[i - 1] - .15) / .4) : 0));
  clock(738, t); tangle(t);
  const dad = { x: T.dad(t), s: 1, look: 'gDad', old: t > 18, ...gait('T', 'dad', t, 1), f: flip(t, [[2.4, -1], [6.4, 1], [11, -1], [15.3, 1], [19.3, -1]]) };
  const POINT = { ...STAND, lean: .06, head: .06, aF: [1.45, .1], aB: [-.2, .4] };
  dad.pose = track(t, STAND, [[3.2, .3, READ], [4.7, .25, POINT], [6, .4, STAND], [12.4, .4, POINT], [14, .5, STAND], [19.7, .5, READ], [22.6, .4, { ...STAND, lean: .1, head: .2, aF: [.4, .3], aB: [.1, .3] }], [25.2, 1, { ...SIT, lean: .16, head: .12, aF: [.75, .5], aB: [.4, .9] }], [30.7, 1.2, { ...SIT, lean: .2, head: .2, aF: [.75, .5], aB: [.4, .9] }]]);
  dad.mood = last(t, 'neutral', [[2.5, 'shock'], [3.2, 'neutral'], [3.6, 'talk'], [4.7, 'angry'], [6.6, 'neutral'], [CRASH, 'shock'], [12.3, 'angry'], [15, 'neutral'], [21.1, 'talk'], [22.3, 'neutral'], [22.7, 'shock'], [24.2, 'worry'], [25, 'sad']]);
  dad.lx = .8; dad.ly = last(t, 0, [[2.5, .8], [4.7, .6], [6.4, 0], [CRASH, .8], [12.4, .4], [15.4, 0], [19.8, .9], [22.7, 0], [30.4, .1]]); dad.tears = t > 27 ? 1 : 0;
  const kid = { x: T.kid(t), s, hs, look: 'gKid', ...gait('T', 'kid', t, s), f: 1 };
  const LOW = { ...SIT, lean: .22, head: .24, aF: [.5, 1.1], aB: [.45, 1.1] };
  kid.pose = track(t, HOLD, [[2.2, .25, TANTRUM], [4.3, .4, { ...STAND, lean: .08, head: .1 }], [CRASH, .25, OOPS], [13.2, .5, { ...STAND, lean: .1, head: .16, aF: [.2, .3] }], [15.6, .5, { ...STAND, lean: .12, head: .14 }], [18.4, .4, HOLD], [22.4, .4, { ...HOLD, lean: .1, head: .16 }], [24.9, .9, LOW]]);
  kid.lockF = t < 3 || t > 18.4;
  kid.mood = last(t, 'smile', [[2.3, 'cry'], [3.6, 'neutral'], [4.9, 'worry'], [5.6, 'sad'], [8.4, 'tired'], [CRASH, 'shock'], [12.4, 'worry'], [13.4, 'sad'], [16, 'tired'], [18.5, 'worry'], [22.2, 'sad'], [24.1, 'tired'], [27.6, 'sad']]);
  kid.tears = t > 2.5 && t < 3.6 || t > 5.8 && t < 7.6 || t > 14.2 && t < 16 || t > 25 ? 1 : 0; kid.lx = .7; kid.ly = last(t, 0, [[3.6, -.4], [5.6, .5], [8.4, .1], [CRASH, .5], [12.4, -.5], [13.4, .5], [18.5, .1], [22.2, .6], [24, 0], [25.5, .4]]);
  A.Tdad = person(dad, t); A.Tkid = person(kid, t); wrapT(t, A.Tkid);
  const H = A.Tkid.hand, D = A.Tdad.hand; drops(t, H, 0);
  if (t > 3.2 && t < 4.75) phone(D[0] - 3, D[1] - 6, .8 * prog(t, 3.2, .25) * (1 - prog(t, 4.6, .15)), -.2); if (t > 19.7) { const q = clamp((t - 22.7) / .32); phone(lerp(D[0] - 3, 1428, q), lerp(D[1] - 6, -8, q * q), .8 * prog(t, 19.7, .25), lerp(-.2, -1.45, q)); }
  if (t > 18.3) textbook(H[0] + 3, H[1] - 4, .12, .8 * prog(t, 18.3, .25) * (1 - prog(t, 24.9, .4)));
}
// the teddy: in her hand, thrown at 2.25; below, father hands it back (give 0..1)
function drops(t, H, give) { if (t > 10.3) return; const q = clamp((t - 2.25) / .4), a = 1 - prog(t, 9.6, .5), hx = H[0] + 3, hy = H[1] - 3; let x = hx, y = hy, r = .05; if (t >= 2.25) { x = lerp(96, 126, q); y = lerp(-62, -10, q * q) - Math.sin(q * Math.PI) * 26; r = lerp(.05, 1.45, q); } if (give) { x = lerp(x, hx, give); y = lerp(y, hy, give) - Math.sin(give * Math.PI) * 20; r = lerp(r, .05, give); } g.save(); g.globalAlpha *= give ? a : 1; teddy(x, y, r, .72); g.restore(); dust(126, clamp((t - 2.65) / .5), 5, .7); }
function botScene(t, A) {
  const [s, hs] = size(t, GROW.B); houses(t);
  SIGN.forEach(([x, n], i) => sign(x, n, i ? Math.max(0, 1 - Math.abs(t - GROW.B[i - 1] - .15) / .4) : 0));
  chart(722, t); if (t < 13.1) { g.save(); g.globalAlpha *= 1 - prog(t, 12.6, .4); clock(722, t); g.restore(); }
  const dad = { x: B.dad(t), s: 1, look: 'bDad', old: t > 18, ...gait('B', 'dad', t, 1), f: flip(t, [[2.4, -1], [8.4, 1], [11, -1], [17.5, 1], [23.9, -1]]) };
  const wr = Math.sin(NOW * 9) * .1, LEAN = { ...KNEEL, lean: .22, aF: [.75, .35], aB: [.55, .5] }, STORY = { ...KNEEL, lean: .12, head: .1, aF: [.55, .75], aB: [.45, .7] }, DRAW = { ...STAND, lean: .05, head: .06, aF: [1.25 + wr, .35 - wr], aB: [-.05, .2] };
  dad.pose = track(t, STAND, [[3.7, .6, { ...WIPE, lean: .5, aF: [.6, .1] }], [5, .5, LEAN], [5.9, .4, STORY], [8.2, .4, STAND], [11.3, .4, { ...STAND, lean: .1, head: .15 }], [13, .5, DRAW], [15.3, .4, { ...LEAN, hip: 66 }], [17.1, .5, STAND], [24.6, .4, { ...STAND, lean: .1, head: .1, aF: [1, .5] }], [27.3, .8, { ...SIT, lean: .04, head: .04, aF: [.8, .3], aB: [.5, .6] }]]);
  dad.mood = last(t, 'neutral', [[2.5, 'shock'], [3.7, 'smile'], [5.9, 'talk'], [7.2, 'happy'], [8.4, 'smile'], [CRASH, 'shock'], [12, 'neutral'], [12.8, 'smile'], [14.1, 'talk'], [15.6, 'happy'], [17.6, 'smile'], [22.6, 'neutral'], [24.6, 'smile'], [25.5, 'talk'], [26.9, 'smile'], [31.6, 'happy']]);
  dad.lx = .7; dad.ly = last(t, 0, [[2.5, .7], [8.4, .1], [11.1, .6], [13.4, .1], [15.4, .3], [17.5, .1]]);
  const kid = { x: B.kid(t), s, hs, look: 'bKid', ...gait('B', 'kid', t, s), f: 1 };
  const JOY = { ...STAND, lean: .02, head: -.1, aF: [1.1, .6], aB: [.7, .6] };
  kid.pose = track(t, HOLD, [[2.2, .25, TANTRUM], [4.7, .4, HOLD], [8.4, .4, HOLD], [CRASH, .25, OOPS], [13.3, .4, { ...STAND, head: -.08 }], [15.2, .3, JOY], [17.1, .4, STAND], [21.7, .4, { ...HOLD, head: .12 }], [27.3, .8, { ...SIT, lean: .08, head: .1, aF: [.8, .8] }], [28.6, .8, { ...SIT, lean: .02, head: .02, aF: [.6, .8] }], [30.2, .7, { ...SIT, lean: .04, head: -.04, aF: [.4, .7] }]]);
  kid.lockF = t < 10 || t > 21.7;
  kid.mood = last(t, 'smile', [[2.3, 'cry'], [3.6, 'worry'], [5.2, 'neutral'], [5.9, 'hope'], [7.2, 'happy'], [8.6, 'smile'], [CRASH, 'shock'], [12.4, 'worry'], [13.5, 'neutral'], [14.2, 'smile'], [15.2, 'happy'], [17.6, 'smile'], [21.8, 'worry'], [27.2, 'neutral'], [28.6, 'hope'], [30, 'smile'], [31, 'happy']]);
  kid.tears = t > 2.5 && t < 3.6 ? 1 : 0; kid.lx = .7; kid.ly = last(t, 0, [[3.6, -.3], [5.2, .4], [7, 0], [CRASH, .5], [12.4, -.3], [13.5, -.4], [15.4, 0], [21.8, .3], [23.8, -.2], [28, .5], [30.2, -.1]]);
  let K; { g.save(); g.beginPath(); g.rect(0, 0, 0, 0); g.clip(); K = person(kid, t); g.restore(); }   // find her neck first: the scarf hangs behind her
  scarf(t, K); shawl(t, kid.x, dad.x);
  if (t > 27) { A.Bdad = person(dad, t); A.Bkid = person(kid, t); collar(t, A.Bkid); lap(t, kid.x, dad.x); } else { A.Bkid = person(kid, t); collar(t, A.Bkid); A.Bdad = person(dad, t); }
  const H = A.Bkid.hand, D = A.Bdad.hand; drops(t, H, prog(t, 4.6, .7)); const bk = prog(t, 6, .35) * (1 - prog(t, 8.1, .3)); openBook(D[0] - 6, D[1] - 2, .95 * bk, 0);
  if (t > 21.7) textbook(H[0] + 3, H[1] - 4, .12, .8 * prog(t, 21.7, .25) * (1 - prog(t, 26.9, .4)));
  if (t > 13 && t < 15.3) seg([[D[0], D[1]], [D[0] - 9, D[1] - 9]], 5, '#ffd35c');
  FREE.forEach((a, n) => { const q = clamp((t - a) / 1.1), [x, y] = [[92, -90], [664, -120], [1372, -60]][n]; if (q > 0 && q < 1) for (let i = 0; i < 9 + n * 3; i++) { const an = i / (9 + n * 3) * TAU + n, r = (50 + 34 * n) * (.45 + soft(q)); star(x + Math.cos(an) * r, y + Math.sin(an) * r * .8, 7 + 3 * rnd(i), 1 - q); } });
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
  T: [A => [headC(A.Tkid), 92], A => [headC(A.Tkid), 96], A => [headC(A.Tkid), 96], A => [mid(headC(A.Tkid), headC(A.Tdad), .54), 70]],
  B: [A => [headC(A.Bkid), 92], A => [mid(headC(A.Bkid), headC(A.Bdad), .46), 76], A => [mid(headC(A.Bkid), headC(A.Bdad), .46), 80], A => [mid(headC(A.Bkid), headC(A.Bdad), .45), 84]],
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
