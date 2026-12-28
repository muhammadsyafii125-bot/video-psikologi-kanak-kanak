// Episode 21: Janji Kosong vs Tepati Janji (empty promises vs promises kept). "Journey" style (see episode 04), a mother and son at 5, 10 and 15.
// The same three promises at the same waiting stop: football after work, a rained-off bike ride, the final match. Top: a cobweb spreads over the bench where he waits.
// Bottom: every promise kept rolls in as a new carriage on a little train (ball, bicycle, trophy).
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
  endTop: ['JANJI YANG SELALU DILUPAKAN', 'MENGAJAR ANAK BERHENTI BERHARAP.'], endBot: ['JANJI YANG SELALU DITEPATI', 'MENGAJAR ANAK UNTUK PERCAYA.'],
  note: ['Dalam satu ujian, kanak-kanak menunggu ganjaran lebih lama', 'apabila orang dewasa itu terbukti menepati janjinya'], ref: 'Kidd et al. (2013) · Cognition',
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
  const y0 = P.y0, G = P.G, top = P === PT, C = top ? ['#23273c', '#474b63', '#82849a'] : ['#1a2a72', '#6a4fa0', '#ff9d6e']; const gr = g.createLinearGradient(0, y0, 0, G); gr.addColorStop(0, C[0]); gr.addColorStop(.5, C[1]); gr.addColorStop(1, C[2]); g.fillStyle = gr; g.fillRect(0, y0, W, G - y0 + 40);
  const mx = 590 - cam * .05, my = G - 175; const hl = g.createRadialGradient(mx, my, 10, mx, my, 130); hl.addColorStop(0, top ? 'rgba(210,214,230,.3)' : 'rgba(255,214,130,.6)'); hl.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = hl; g.fillRect(mx - 130, my - 130, 260, 260); g.fillStyle = top ? '#b9bccb' : '#ffe2a0'; g.beginPath(); g.arc(mx, my, 34, 0, TAU); g.fill();
  const wet = soft(clamp((t - 12) / .8)) * (1 - soft(clamp((t - (top ? 20 : 15.7)) / .8)));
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
  mum: t => track(t, 290, [[1.2, .6, 226], [3.95, .75, 600], [4.85, .7, 226], [9.9, 2.8, 960], [20.6, 2.8, 1590], [32.3, .8, 1624]], quick),
};
const B = {
  kid: t => track(t, -260, [[0, 1.4, 70], [10, 2.7, 806], [20.8, 2.7, 1436]], quick),
  mum: t => track(t, 290, [[1.2, .6, 226], [3.95, .75, 600], [4.85, .7, 226], [9.9, 2.8, 960], [20.6, 2.8, 1590], [31.5, .6, 1546]], quick),
};
const cross = (f, x) => { let t = 0; while (f(t) < x) t += .01; return t; };
const GROW = { T: [cross(T.kid, 600), cross(T.kid, 1225)], B: [cross(B.kid, 600), cross(B.kid, 1225)] };   // moments the child passes the 10 and 15 signs
const size = (t, G) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(KS[i][1], KS[i + 1][1], q), lerp(KS[i][2], KS[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; ['T', 'B'].forEach(p => ['kid', 'mum'].forEach(w => { const f = (p === 'T' ? T : B)[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w === 'kid' ? size(t, GROW[p])[0] : 1) * TAU / 136); } PH[p + w] = a; }));
const gait = (p, w, t, s) => { const f = (p === 'T' ? T : B)[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[p + w][Math.min(Math.floor(TOTAL * 120), Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys, v = 1) => { for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };

// ---------- props ----------
const WEBT = [5.6, 8.9, 14.8, 19.3, 27.9, 31.0], FREE = [6.15, 16.4, 31.4];   // top: the cobweb spreads at each broken promise. bottom: a kept promise rolls in as a new carriage
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
const disc = (x, y, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); };
const starPath = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
const ST = [70, 806, 1436], BED = 42, ROOF = -276;
const IN = [[1.35, 9.45], [12.6, 20.15], [23.35, 99]];   // sitting on the bench: from, to
const inBed = t => IN.reduce((v, [a, b]) => Math.max(v, soft(clamp((t - a) / .35)) * (1 - soft(clamp((t - b) / .35)))), 0);
const jump = t => IN.reduce((v, [a, b]) => v - 26 * Math.sin(Math.PI * clamp((t - a) / .35)) - 22 * Math.sin(Math.PI * clamp((t - b) / .35)), 0);
const spin = t => [[4.35, .8], [15.6, .75], [30.9, .6]].reduce((v, [a, d]) => v + soft(clamp((t - a) / d)), 0);   // the waiting clock races on
function ball(x, y, r) { g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = '#f7f9ff'; ink(2.4); g.fill(); g.save(); g.clip(); g.fillStyle = '#2b3350'; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; g.lineTo(Math.cos(a) * r * .38, Math.sin(a) * r * .38); } g.fill(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; g.beginPath(); g.arc(Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02, r * .3, 0, TAU); g.fill(); seg([[Math.cos(a) * r * .38, Math.sin(a) * r * .38], [Math.cos(a) * r, Math.sin(a) * r]], 1.4, '#2b3350'); } g.restore(); g.stroke(); g.restore(); }
function bike(x, y, k, c) { g.save(); g.translate(x, y); g.scale(k, k); [-24, 24].forEach(q => { g.strokeStyle = INK; g.lineWidth = 6.5; g.beginPath(); g.arc(q, -17, 15, 0, TAU); g.stroke(); g.strokeStyle = '#c9d2ea'; g.lineWidth = 2.4; g.stroke(); for (let i = 0; i < 3; i++) { const a = i * 1.05; seg([[q - Math.cos(a) * 14, -17 - Math.sin(a) * 14], [q + Math.cos(a) * 14, -17 + Math.sin(a) * 14]], 1, 'rgba(210,220,245,.6)'); } });
  const fr = [[-24, -17], [-9, -40], [15, -40], [0, -17], [-24, -17]]; out(fr, 5, c, INK); out([[0, -17], [-11, -47]], 4, c, INK); out([[24, -17], [13, -52], [22, -56]], 4.5, c, INK); out([[-18, -48], [-5, -48]], 5, '#2b3350', INK); g.restore(); }
function trophy(x, y, k) { g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = INK; [-1, 1].forEach(s => { g.lineWidth = 7; g.beginPath(); g.arc(s * 15, -38, 9, 0, TAU); g.strokeStyle = INK; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#ffd35e'; g.stroke(); }); box(-14, -8, 28, 9, 2, '#7a4b28'); box(-4, -22, 8, 15, 1, '#f0b93a', 2.2); g.fillStyle = '#ffd35e'; ink(2.8); g.beginPath(); g.moveTo(-18, -54); g.lineTo(18, -54); g.quadraticCurveTo(17, -20, 0, -18); g.quadraticCurveTo(-17, -20, -18, -54); g.fill(); g.stroke(); starPath(0, -38, 8); g.fillStyle = '#fff6cf'; g.fill(); g.restore(); }
function shelter(x, i, p, t) { // waiting stop: glass wall, roof, bench, clock and day card
  const top = p === 'T', wd = top ? '#6a6e7d' : '#c07a3e', wd2 = top ? '#535766' : '#94592c', c = top ? '#5b6072' : ['#ff7d5c', '#28b08d', '#7a6bf0'][i];
  g.fillStyle = top ? 'rgba(66,71,92,.93)' : 'rgba(43,74,150,.93)'; g.fillRect(x - 74, ROOF, 262, -ROOF - 22); g.fillStyle = 'rgba(255,255,255,.055)'; [0, 1, 2].forEach(q => { g.beginPath(); g.moveTo(x - 50 + q * 84, ROOF); g.lineTo(x - 20 + q * 84, ROOF); g.lineTo(x - 60 + q * 84, -22); g.lineTo(x - 74 + q * 84, -22); g.fill(); });
  if (!top) glow(x + 60, ROOF + 26, 170, '255,214,130', .34);
  box(x - 79, ROOF, 10, -ROOF, 2, wd); box(x + 184, ROOF, 10, -ROOF, 2, wd); g.fillStyle = c; ink(3); g.beginPath(); g.moveTo(x - 98, ROOF + 6); g.lineTo(x - 80, ROOF - 20); g.lineTo(x + 196, ROOF - 20); g.lineTo(x + 214, ROOF + 6); g.closePath(); g.fill(); g.stroke();
  for (let q = 0; q < 13; q++) { g.fillStyle = q % 2 ? c : top ? '#868b9c' : '#fff3dc'; ink(2); g.beginPath(); g.arc(x - 86 + q * 24, ROOF + 6, 12, 0, Math.PI); g.fill(); g.stroke(); }
  [-44, 40, 118].forEach(q => box(x + q, -38, 9, 38, 2, wd2)); box(x - 60, -72, 200, 9, 3, wd); box(x - 60, -92, 200, 9, 3, wd); box(x - 62, -BED - 4, 204, 11, 4, wd);
  // clock and calendar on their own pole
  const cx = x - 122; seg([[cx, 0], [cx, -206]], 9, INK); seg([[cx, 0], [cx, -206]], 4.5, wd2); disc(cx, -212, 26, top ? '#d3d6df' : '#fff7e2', 3.4); const h = 5.1 + spin(t) * TAU * 1.0; for (let q = 0; q < 12; q++) { const a = q * TAU / 12; seg([[cx + Math.cos(a) * 20, -212 + Math.sin(a) * 20], [cx + Math.cos(a) * 22, -212 + Math.sin(a) * 22]], 1.8, INK); } seg([[cx, -212], [cx + Math.cos(h) * 11, -212 + Math.sin(h) * 11]], 3.4, INK); const m = -1.57 + spin(t) * TAU * 3; seg([[cx, -212], [cx + Math.cos(m) * 17, -212 + Math.sin(m) * 17]], 2.4, top ? '#5b6072' : '#e2453c');
  if (i === 1) { const f = clamp((t - 15.95) / .35), sq = Math.abs(Math.cos(f * Math.PI)); g.save(); g.translate(cx, -172); g.scale(1, Math.max(.06, sq)); box(-31, 0, 62, 42, 5, '#f5f8ff'); g.fillStyle = top ? '#7b8092' : '#e2453c'; g.fillRect(-29.5, 1.5, 59, 11); g.fillStyle = INK; g.font = '800 14px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(f < .5 ? 'SABTU' : 'AHAD', 0, 28); g.restore(); }
}
// ---------- symbol, top: a cobweb spreads over the bench where he waits ----------
const webR = t => track(t, 0, [[5.6, .9, 105], [8.9, .6, 128], [14.8, .8, 178], [19.3, .6, 200], [27.9, .8, 262], [31, 1, 318]]);
const LEAVE = [10, 20.8, 99];
function web(x, y, r, dir, a) { if (r < 4) return; const n = 6, A = [], sway = Math.sin(NOW * 1.4) * 2; for (let i = 0; i <= n; i++) { const q = .04 + i / n * 1.49, l = r * (.86 + .22 * rnd(i + 4 + (dir > 0 ? 0 : 9))); A.push([Math.cos(q) * dir, Math.sin(q), l]); }
  A.forEach(([p, q, l]) => seg([[x, y], [x + p * l, y + q * l]], 2, `rgba(232,238,255,${a})`)); const rings = Math.max(2, Math.round(r / 34)); g.lineWidth = 1.6; g.strokeStyle = `rgba(232,238,255,${a * .85})`;
  for (let k = 1; k <= rings; k++) { const u = k / rings * .93; g.beginPath(); A.forEach(([p, q, l], i) => { const X = x + p * l * u, Y = y + q * l * u; if (!i) return g.moveTo(X, Y); const [p0, q0, l0] = A[i - 1], mx = (p0 * l0 + p * l) / 2 * u * .86, my = (q0 * l0 + q * l) / 2 * u * .86; g.quadraticCurveTo(x + mx, y + my + sway * u, X, Y); }); g.stroke(); } }
function spider(x, len, k, t) { const y = ROOF + 12 + len + Math.sin(NOW * 1.7) * 4; seg([[x, ROOF + 12], [x, y]], 1.8, 'rgba(232,238,255,.8)'); g.save(); g.translate(x, y); g.scale(k, k); g.rotate(Math.sin(NOW * 1.3) * .08);
  [-1, 1].forEach(s => [0, 1, 2, 3].forEach(i => { const w = Math.sin(NOW * 5 + i * 1.7 + s) * 2, pts = [[s * 9, -3 + i * 5], [s * (24 + i), -14 + i * 9 + w], [s * (30 + i), 2 + i * 10 + w]]; seg(pts, 6, INK); seg(pts, 2.4, '#6c7392'); })); disc(0, 4, 18, '#4b5272', 3); g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.arc(-6, -3, 7, 0, TAU); g.fill(); [-6.5, 6.5].forEach(q => { disc(q, 3, 5.6, '#fff', 2); g.fillStyle = INK; g.beginPath(); g.arc(q - 1.5, 4.5, 2.5, 0, TAU); g.fill(); }); g.restore(); }
function cobwebs(t) { ST.forEach((x, i) => { const now = i === 0 || t > [0, 12.4, 23.2][i]; if (!now) return; const r = webR(Math.min(t, LEAVE[i])) * (i ? soft(clamp((t - [0, 12.4, 23.2][i]) / .6)) : 1); g.save(); g.beginPath(); g.rect(x - 70, ROOF, 256, -ROOF); g.clip(); web(x - 69, ROOF + 12, r, 1, .72); if (i) web(x + 184, ROOF + 12, r * .62, -1, .6); g.restore(); if (r > 40) spider(x + 72, [30, 36, 34][i] + 10 * soft(clamp((r - 100) / 200)), [.55, .8, 1.1][i] * clamp(r / 90), t); }); }
// ---------- symbol, bottom: a little train that gains a carriage with every promise kept ----------
const trainX = t => track(t, 700, [[5.2, .9, 246], [10.1, 2.7, 984], [21, 2.6, 1622], [30.7, .7, 1604]], quick), CARW = 70;
const carIn = (t, i) => 1 - soft(clamp((t - FREE[i] + .55) / .6));   // 1 = still far to the right
const puffAt = FREE;
function wheel(x, r, a) { disc(x, -r, r, '#2b3350', 2.6); g.fillStyle = '#ffd35e'; g.beginPath(); g.arc(x, -r, r * .42, 0, TAU); g.fill(); seg([[x, -r], [x + Math.cos(a) * r * .75, -r + Math.sin(a) * r * .75]], 2.2, '#ffd35e'); }
function train(t) { const X = trainX(t); if (t < 5.1) return; const kk = track(t, 1, [[16.2, .6, 1.06], [30.8, .6, 1.12]]), a = X / 12, v = Math.abs(trainX(t + .03) - trainX(t - .03)) / .06, bob = Math.sin(NOW * 22) * 1.2 * clamp(v / 120); g.save(); g.translate(X, 2); g.scale(kk, kk);
  [0, 1, 2].forEach(i => { if (t < FREE[i] - .56 && !(i === 0 && t > 5.1)) return; const off = i === 0 ? 0 : carIn(t, i) * 330, x = 80 + i * CARW + off, hit = t > FREE[i] ? Math.exp(-(t - FREE[i]) * 5) : 0; g.save(); g.translate(x, bob - 5 * hit);
    seg([[-12, -15], [2, -15]], 6, INK); if (i === 0) ball(31, -56, 17); if (i === 1) bike(31, -40, .72, '#ff5a5f'); if (i === 2) trophy(31, -38, .95); box(0, -45, 62, 33, 5, ['#ff7d5c', '#28b08d', '#7a6bf0'][i], 2.8); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(4, -41, 54, 5); starPath(31, -25, 8); g.fillStyle = '#ffe9a8'; g.fill(); g.restore(); g.save(); g.translate(off, 0); wheel(80 + i * CARW + 15, 9, a - off / 9); wheel(80 + i * CARW + 47, 9, a - off / 9); g.restore(); if (hit > .03) { glow(x + 31, -62, 90, '255,215,120', hit * .8); } });
  g.save(); g.translate(0, bob); box(34, -84, 36, 72, 5, '#2f7bff', 3); box(41, -74, 22, 24, 3, '#ffe9a8', 2.4); box(29, -91, 46, 10, 4, '#e2453c', 2.8); box(-14, -52, 50, 40, 12, '#e2453c', 3); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-6, -46, 38, 5); box(-6, -76, 15, 25, 2, '#2b3350', 2.8); box(-10, -82, 23, 8, 3, '#ffd35e', 2.6); disc(-15, -34, 7, '#fff3b0', 2.6); g.fillStyle = '#ffd35e'; ink(2.6); g.beginPath(); g.moveTo(-12, -14); g.lineTo(-28, -3); g.lineTo(0, -3); g.closePath(); g.fill(); g.stroke(); g.restore(); wheel(0, 11, a); wheel(24, 11, a); wheel(54, 14, a);
  for (let q = 0; q < 5; q++) { const u = (NOW * .7 + q / 5) % 1; g.fillStyle = `rgba(240,245,255,${.55 * (1 - u)})`; g.beginPath(); g.arc(2 + u * (12 + v * .09), -88 - u * 62, 5 + u * 13, 0, TAU); g.fill(); } g.restore();
  puffAt.forEach((q, n) => { const u = (t - q) / 1.8; if (u > 0 && u < 1) for (let i = 0; i < 16; i++) { const an = -Math.PI * (.12 + .76 * rnd(i + n * 20)), d = (70 + 110 * rnd(i + 3)) * (1 - Math.pow(1 - u, 2)); g.save(); g.globalAlpha = 1 - u; g.translate(X + 120 + n * 50 + Math.cos(an) * d, -90 + Math.sin(an) * d + 90 * u * u); g.rotate(u * 5 + i); g.fillStyle = ['#ffd35e', '#ff7d5c', '#5fe0b4', '#9db8ff'][i % 4]; g.fillRect(-4, -3, 8, 6); g.restore(); } }); }
function rails(a, b) { for (let i = Math.floor(a / 26); i < b / 26; i++) { g.fillStyle = '#6b4a33'; g.fillRect(i * 26, 3, 14, 5); } g.fillStyle = '#c9d4f5'; g.fillRect(a, 1, b - a, 3); }
function rain(t, p) { const k = soft(clamp((t - 12.5) / .5)) * (1 - soft(clamp((t - (p === 'T' ? 19.9 : 15.8)) / .5))); if (k <= 0) return; g.strokeStyle = `rgba(175,205,255,${.5 * k})`; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 120; i++) { const u = (NOW * 1.5 + rnd(i)) % 1, x = 420 + rnd(i + 70) * 860 - u * 40, y = -470 + u * 470; if (y > ROOF - 22 && x > 806 - 100 && x < 806 + 214) continue; g.moveTo(x, y); g.lineTo(x - 3, y + 17); } g.stroke(); g.strokeStyle = `rgba(200,220,255,${.5 * k})`; g.lineWidth = 1.5; for (let i = 0; i < 26; i++) { const u = (NOW * 2.2 + rnd(i + 8)) % 1, x = 420 + rnd(i + 33) * 860, r = x > 706 && x < 1020; if (u > .5) continue; g.beginPath(); g.ellipse(x, r ? ROOF - 21 : -1, 9 * u, 3.5 * u, 0, Math.PI, 0); g.stroke(); } }

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Petang ni main bola?', 1.75, 2.85, { dx: -55 }); say('Bkid', 'Petang ni main bola?', 1.75, 2.85, { dx: -55 });
say('Tmum', 'Ibu janji, sayang.', 2.95, 3.95); say('Bmum', 'Ibu janji, sayang.', 2.95, 3.95);
say('Tmum', 'Ibu penat. Lain kali.', 5.55, 6.7);
say('Bkid', 'Yeay, ibu tepati janji!', 7.75, 9.15, { dx: -70 });
say('Tkid', 'Hujan! Tak jadi berbasikal?', 12.95, 14.15, { dx: -220 }); say('Bkid', 'Hujan! Tak jadi berbasikal?', 12.95, 14.15, { dx: -220 });
say('Tmum', 'Nantilah, bila-bila.', 14.2, 15.15); say('Bmum', 'Kita tukar Ahad. Janji!', 15.2, 16.3);
say('Bmum', 'Dah Ahad. Jom, sayang!', 17.95, 19.1); say('Tkid', 'Ibu dah lupa...', 19.15, 20.15, { dx: -220 });
say('Tkid', 'Esok perlawanan akhir saya.', 23.7, 24.95, { dx: -220 }); say('Bkid', 'Esok perlawanan akhir saya.', 23.7, 24.95, { dx: -220 });
say('Tmum', 'Ibu janji datang.', 25.05, 26.3); say('Bmum', 'Ibu janji datang.', 25.05, 26.3);
say('Tkid', 'Tak payah janji, ibu.', 27.85, 29.3, { dx: -220 }); say('Bkid', 'Saya tahu ibu datang.', 29.4, 30.8, { dx: -220 });
say('Tmum', 'Kamu tak percaya ibu?', 30.9, 32.2); say('Bmum', 'Terima kasih sebab percaya.', 32.35, 33.75);
const TALK = { ...STAND, lean: .05, aF: [.75, .75] }, TIRED = { ...STAND, lean: .16, head: .2, aF: [.12, .15], aB: [.05, .15] }, OPEN = { ...STAND, lean: .06, aF: [1.2, .5], aB: [.9, .6] }, CHAIR = { hip: 58, lean: .06, head: .06, fF: [44, 0], fB: [30, 0], aF: [.55, 1.0], aB: [.5, .9] }, PLEDGE = { ...STAND, lean: .08, aF: [1.15, 1.1], aB: [-.05, .2] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x - 24, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
const benchPose = s => { const fy = Math.min(44 / s, 52); return { hip: 15, lean: .03, head: .04, fF: [42, fy], fB: [30, fy], aF: [.55, .55], aB: [.4, .6] }; };
function sitter(p, t, s, hs, keys) { const S0 = benchPose(s), base = track(t, STAND, IN.flatMap(([a, b]) => [[a, .35, S0], [b, .35, STAND]])), b = track(t, S0, keys), k = inBed(t), o = {}; for (const n in base) o[n] = mix(base[n], b[n], k); return { x: (p === 'T' ? T : B).kid(t), y: jump(t) - (BED + 2) * k, s, hs, ...gait(p, 'kid', t, s), f: 1, pose: o }; }
const DROOP = { lean: .16, head: .26, aF: [.25, .35], aB: [.2, .35] }, NORM = { lean: .03, head: .04, aF: [.55, .55], aB: [.4, .6] }, PERK = { lean: .08, head: -.04, aF: [.8, .9], aB: [.7, .9] }, CHEER = { lean: -.02, head: -.02, aF: [1.75, .5], aB: [1.55, .5] };
function setting(p, t) { rain(t, p); ST.forEach((x, i) => shelter(x, i, p, t)); const top = p === 'T';
  if (top || t < FREE[0]) ball(ST[0] - 42, -BED - 18, 14); if (top || t < FREE[1]) bike(ST[1] + 84, 2, 1, top ? '#8f95a6' : '#ff5a5f'); ball(ST[2] - 44, -BED - 19, 15); }
const MFLIP = [[1.0, -1], [3.95, 1], [4.85, -1], [9.7, 1], [12.75, -1], [20.5, 1], [23.35, -1]];
function topScene(t, A) {
  const [s, hs] = size(t, GROW.T); setting('T', t); cobwebs(t); signs(t, GROW.T);
  const kid = sitter('T', t, s, hs, [[1.7, .3, PERK], [4.2, .4, NORM], [5.9, .8, DROOP], [12.4, .1, NORM], [14.8, .8, DROOP], [23.3, .1, NORM], [26.3, .7, DROOP], [30.5, .8, { ...DROOP, lean: .2, head: .3 }]]); kid.look = 'gKid';
  const mum = { x: T.mum(t), s: 1, look: 'gMum', ...gait('T', 'mum', t, 1), f: flip(t, MFLIP) };
  mum.pose = track(t, STAND, [[2.9, .3, PLEDGE], [3.8, .3, STAND], [5.3, .4, TIRED], [9.5, .4, STAND], [14.2, .3, TALK], [15.4, .4, STAND], [25, .3, PLEDGE], [26.4, .4, STAND], [30.8, .3, TALK], [32.3, .6, TIRED]]);
  mum.mood = last(t, 'smile', [[1.8, 'neutral'], [2.95, 'talk'], [3.95, 'smile'], [5, 'tired'], [5.55, 'talk'], [6.7, 'tired'], [10, 'neutral'], [14.3, 'talk'], [15.4, 'neutral'], [25.05, 'talk'], [26.3, 'smile'], [28.3, 'shock'], [29.5, 'sad'], [30.9, 'talk'], [32.2, 'sad']]); mum.lx = .7; mum.ly = .3;
  kid.mood = last(t, 'smile', [[1.75, 'talk'], [2.85, 'hope'], [4.1, 'smile'], [5.4, 'hope'], [5.9, 'shock'], [6.75, 'sad'], [9.6, 'sad'], [11, 'neutral'], [12.7, 'worry'], [12.95, 'talk'], [14.15, 'worry'], [15.4, 'sad'], [19.15, 'talk'], [20.15, 'sad'], [21.5, 'blank'], [23.7, 'talk'], [24.95, 'neutral'], [26.2, 'blank'], [27.85, 'talk'], [29.3, 'sad']]);
  kid.lx = last(t, .8, [[6.7, .4], [10, .8], [15.4, .3], [20.8, .8], [26.3, .1], [27.85, .7], [29.3, .2]]); kid.ly = last(t, -.1, [[6.7, .5], [10, 0], [15.4, .5], [20.8, 0], [26.3, .6], [27.85, 0], [29.3, .5]]); kid.tears = t > 33 ? 1 : t > 6.95 && t < 9 ? 1 : 0;
  A.Tkid = person(kid, t); A.Tmum = person(mum, t);
}
function botScene(t, A) {
  const [s, hs] = size(t, GROW.B); rails(400 - 800, 2400); setting('B', t); train(t); signs(t, GROW.B);
  const kid = sitter('B', t, s, hs, [[1.7, .3, PERK], [4.2, .4, NORM], [5.6, .3, PERK], [6.1, .4, CHEER], [9.1, .3, NORM], [14.5, .4, NORM], [16.6, .3, CHEER], [19.4, .4, NORM], [26, .4, PERK], [30.9, .4, CHEER], [32.8, .6, { ...NORM, lean: .1, head: .1 }]]); kid.look = 'bKid';
  const mum = { x: B.mum(t), s: 1, look: 'bMum', ...gait('B', 'mum', t, 1), f: flip(t, MFLIP) };
  mum.pose = track(t, STAND, [[2.9, .3, PLEDGE], [3.8, .3, STAND], [5.5, .3, OPEN], [8.8, .4, STAND], [15.1, .3, PLEDGE], [16.3, .3, STAND], [17.6, .3, OPEN], [19.3, .4, STAND], [25, .3, PLEDGE], [26.4, .4, STAND], [31.5, .5, STAND], [32.05, .4, { ...CHAIR, lean: .1, aF: [.95, .25], aB: [.6, .8] }]]);
  mum.mood = last(t, 'smile', [[2.95, 'talk'], [3.95, 'smile'], [6.6, 'happy'], [9.4, 'smile'], [12.8, 'worry'], [14.4, 'smile'], [15.2, 'talk'], [16.3, 'happy'], [17.95, 'talk'], [19.1, 'smile'], [25.05, 'talk'], [26.3, 'smile'], [31.2, 'happy'], [32.35, 'talk'], [33.75, 'happy']]); mum.lx = .7; mum.ly = .3;
  kid.mood = last(t, 'smile', [[1.75, 'talk'], [2.85, 'hope'], [4.1, 'smile'], [5.6, 'hope'], [7.1, 'happy'], [7.75, 'hope'], [9.15, 'smile'], [12.7, 'worry'], [12.95, 'talk'], [14.15, 'worry'], [15.7, 'smile'], [16.6, 'hope'], [17.2, 'happy'], [19.4, 'smile'], [23.7, 'talk'], [24.95, 'hope'], [26.3, 'smile'], [26.95, 'happy'], [28, 'smile'], [29.4, 'talk'], [30.8, 'hope'], [31.8, 'happy']]);
  kid.lx = .8; kid.ly = last(t, -.1, [[12.8, 0], [23.6, -.1], [31.9, 0]]);
  A.Bkid = person(kid, t); A.Bmum = person(mum, t);
}

// ---------- panels ----------
const CAM = t => track(t, 90, [[0, 2, 165], [9.8, 3.1, 880], [20.6, 3, 1525]]), ZOOM = t => track(t, 1, [[0, 2, 1.1], [9.8, 1.2, 1], [12.6, 1.2, 1.1], [20.6, 1.2, 1], [23.2, 1.4, 1.1]]);
const PT = { y0: 0, G: G1, moonY: 178, cam: CAM, z: ZOOM };
const PB = { y0: MID, G: G2, moonY: 712, cam: t => CAM(t) + 14 * prog(t, 15.8, .7) + 62 * prog(t, 30.5, .9), z: ZOOM };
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
  B: [A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 90], A => [mid(headC(A.Bkid), headC(A.Bmum), .5), 62]],
};
function panel(P, scene, now) {
  const top = P === PT, t = warp(top ? WARP_T : WARP_B, now), cam = P.cam(t), z0 = P.z(t); let A = {};
  g.save(); g.beginPath(); g.rect(0, P.y0, W, top ? MID : H - MID); g.clip();
  const hit = top ? 0 : 0; g.translate(0, Math.sin(now * 90) * 4 * hit);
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