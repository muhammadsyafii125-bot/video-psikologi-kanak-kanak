// Episode 22: Paksa Minta Maaf vs Ajar Empati (forced apology vs teaching empathy). "Journey" style (see episode 04): a brother at 5, 10 and 15, his little sister and their father.
// The same three hurts: her block tower, her drawing, her song. Top: a rubber stamp reading MAAF slams down between them, bigger each time.
// Bottom: a rainbow from brother to sister gains colours each time he understands how she feels.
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
  endTop: ['MAAF YANG DIPAKSA', 'HANYA TINGGAL DI BIBIR.'], endBot: ['MAAF YANG DIFAHAMI', 'SAMPAI KE HATI.'],
  note: ['Dalam satu kajian, kanak-kanak 7 hingga 9 tahun menilai', 'maaf yang dipaksa kurang berkesan memujuk hati mangsa'], ref: 'Smith et al. (2018) · Merrill-Palmer Quarterly',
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
  gDad: { skin: '#b9bec9', top: '#8b909e', topD: '#6d7281', leg: '#777c8b', legD: '#5b606e', arm: '#a4a9b6', shoe: '#33363f', sole: '#cfd3dc', w: 27, hair: '#4a4f5c', old: '#9aa0ae', rim: INK },
  gKid: { skin: '#e6e9f0', top: '#b3b8c4', topD: '#8f95a3', leg: '#9da2b0', legD: '#7b808e', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', hair: '#7a8090', rim: INK },
  gAdik: { skin: '#eceef4', top: '#c6cad6', topD: '#a2a7b6', leg: '#aab0bf', legD: '#878d9d', arm: '#dde0e9', shoe: '#59607a', sole: '#e9ecf2', tail: 1, hair: '#8d93a3', rim: INK },
  bDad: { skin: '#6fa6ff', top: '#141a30', topD: '#0c1020', leg: '#10152a', legD: '#090c1a', arm: '#2f7bff', shoe: '#05070f', sole: '#ffffff', w: 27, hair: '#1a3f9e', old: '#9db8f0', rim: '#4c6bc4' },
  bKid: { skin: '#8dbcff', top: '#18203c', topD: '#0f1428', leg: '#141a33', legD: '#0c1022', arm: '#6ea8ff', shoe: '#ff5a5f', sole: '#ffffff', hair: '#2a5fd6', rim: '#5877cf' },
  bAdik: { skin: '#a9ceff', top: '#e0527f', topD: '#a93a60', leg: '#3a2348', legD: '#281633', arm: '#8fbcff', shoe: '#ffd35e', sole: '#ffffff', tail: 1, hair: '#3d4fd0', rim: '#1c2350' },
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
  adik: t => track(t, 370, [[9.9, 2.6, 1085], [20.7, 2.6, 1730], [31.5, .7, 1768]], quick),
  dad: t => track(t, -330, [[2.1, .9, -50], [10.1, 2.7, 665], [20.9, 2.7, 1310]], quick),
};
const B = {
  kid: t => track(t, -260, [[0, 1.4, 70], [8.3, .45, 138], [10, 2.6, 785], [18.9, .5, 862], [20.8, 2.6, 1430], [30.5, .8, 1600]], quick),
  adik: T.adik && (t => track(t, 370, [[9.9, 2.6, 1085], [20.7, 2.6, 1730]], quick)),
  dad: t => track(t, -330, [[2.1, .9, -50], [10.1, 2.7, 665], [20.9, 2.7, 1310]], quick),
};
const cross = (f, x) => { let t = 0; while (f(t) < x) t += .01; return t; };
const GROW = { T: [cross(T.kid, 600), cross(T.kid, 1225)], B: [cross(B.kid, 600), cross(B.kid, 1225)] };   // moments the brother passes the 10 and 15 signs
const size = (t, G, K = KS) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(K[i][1], K[i + 1][1], q), lerp(K[i][2], K[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; ['T', 'B'].forEach(p => ['kid', 'adik', 'dad'].forEach(w => { const f = (p === 'T' ? T : B)[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w === 'dad' ? 1 : size(t, GROW[p], w === 'kid' ? KS : KA)[0]) * TAU / 136); } PH[p + w] = a; }));
const gait = (p, w, t, s) => { const f = (p === 'T' ? T : B)[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[p + w][Math.min(Math.floor(TOTAL * 120), Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys, v = 1) => { for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };

// ---------- props ----------
const KICK = [1.45, 12.75], HIT = [1.8, 13.05], STAMP = [5.35, 15.7, 28.4], BOW = [9.2, 19.8, 32.0], FIX = [8.6, 19.1];   // HIT: the ball lands. STAMP: top symbol slams down. BOW: bottom symbol grows. FIX: they repair it together
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
const disc = (x, y, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); };
function ball(x, y, r, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = '#f7f9ff'; ink(2.4); g.fill(); g.save(); g.clip(); g.fillStyle = '#2b3350'; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; g.lineTo(Math.cos(a) * r * .38, Math.sin(a) * r * .38); } g.fill(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; g.beginPath(); g.arc(Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02, r * .3, 0, TAU); g.fill(); } g.restore(); g.stroke(); g.restore(); }
function yard(C, i, top) { // little wooden house, fence, tree and paper lanterns
  const wall = top ? '#5d6274' : ['#c9713f', '#2f8f86', '#8a5bc0'][i], roof = top ? '#454a5b' : ['#7c2f35', '#1d4f63', '#4a2d78'][i], wd = top ? '#6a6e7d' : '#e9cfa6';
  for (let q = -10; q < 11; q++) { const x = C + q * 32; g.fillStyle = wd; ink(2); g.beginPath(); g.moveTo(x - 8, 0); g.lineTo(x - 8, -44); g.lineTo(x, -54); g.lineTo(x + 8, -44); g.lineTo(x + 8, 0); g.closePath(); g.fill(); g.stroke(); } box(C - 330, -36, 660, 7, 2, wd, 2);
  const tx = C + 268; box(tx - 9, -150, 18, 150, 3, top ? '#4f5260' : '#7a4b28'); g.fillStyle = top ? '#596070' : '#2c9a6a'; ink(3); g.beginPath(); [[0, -196, 52], [-42, -166, 34], [40, -164, 36]].forEach(([a, b, r]) => { g.moveTo(tx + a + r, b); g.arc(tx + a, b, r, 0, TAU); }); g.stroke(); g.fill();
  const hx = C - 236; box(hx - 84, -160, 172, 160, 3, wall, 3); for (let q = 1; q < 6; q++) seg([[hx - 82, -160 + q * 26], [hx + 86, -160 + q * 26]], 1.4, 'rgba(0,0,0,.2)'); g.fillStyle = roof; ink(3.2); g.beginPath(); g.moveTo(hx - 106, -154); g.lineTo(hx, -232); g.lineTo(hx + 110, -154); g.closePath(); g.fill(); g.stroke();
  if (!top) glow(hx + 46, -104, 90, '255,214,130', .5); box(hx + 18, -128, 52, 50, 3, top ? '#8a90a3' : '#ffe2a0'); seg([[hx + 44, -128], [hx + 44, -78]], 2.4, INK); seg([[hx + 18, -103], [hx + 70, -103]], 2.4, INK);
  const L = q => [lerp(hx + 90, tx - 50, q), -212 + 70 * q * (1 - q)]; g.strokeStyle = 'rgba(225,232,255,.6)'; g.lineWidth = 1.8; g.beginPath(); for (let q = 0; q <= 20; q++) g.lineTo(...L(q / 20)); g.stroke();
  for (let q = 2; q < 6; q++) { const [x, y] = L(q / 6); if (!top) glow(x, y + 13, 30, '255,205,110', .4); g.fillStyle = top ? '#777d90' : ['#ffb84d', '#ff7d5c', '#ffd98a'][q % 3]; ink(2); g.beginPath(); g.ellipse(x, y + 13, 9, 11, 0, 0, TAU); g.fill(); g.stroke(); }
}
const BL = [[-28, -13, 0, 0], [0, -13, 0, 1], [28, -13, 0, 2], [-14, -39, 0, 3], [14, -39, 0, 4], [0, -65, 0, 5], [0, -91, 0, 6]], FALL = [[-66, -13, -.2], [-38, -12, 1.4], [44, -13, .3], [-90, -12, 2.6], [72, -13, 1.9], [12, -14, .8], [100, -11, 3.3]];
const fallen = (t, p) => p === 'T' ? soft(clamp((t - HIT[0]) / .5)) : soft(clamp((t - HIT[0]) / .5)) * (1 - soft(clamp((t - FIX[0]) / .8)));
function tower(x, t, p) { const top = p === 'T'; BL.forEach(([a, b, , i]) => { const f = FALL[i], up = t < FIX[0] ? 0 : 1, k = up && !top ? 1 - soft(clamp((t - FIX[0] - i * .09) / .4)) : soft(clamp((t - HIT[0] - (6 - i) * .015) / .45)); g.save(); g.translate(x + lerp(a, f[0], k), lerp(b, f[1], k) - 34 * Math.sin(Math.PI * k)); g.rotate(f[2] * k); const c = top ? ['#8b909e', '#767b8b', '#a4a9b6'][i % 3] : ['#ff7d5c', '#ffd35e', '#28b08d', '#7a6bf0', '#ff9db5', '#5b9bff', '#ffd35e'][i]; if (i === 6) { g.fillStyle = c; ink(2.6); g.beginPath(); g.moveTo(-14, 13); g.lineTo(0, -13); g.lineTo(14, 13); g.closePath(); g.fill(); g.stroke(); } else { box(-13, -13, 26, 26, 4, c); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-9, -9, 18, 4); } g.restore(); }); }
function picture(top) { // adik's drawing: the two of them holding hands under the sun
  g.fillStyle = '#f7f4ea'; g.fillRect(-44, -36, 88, 72); g.fillStyle = top ? '#b9bdc9' : '#a9dcff'; g.fillRect(-40, -32, 80, 46); g.fillStyle = top ? '#8f95a3' : '#7ccf86'; g.fillRect(-40, 14, 80, 18); g.fillStyle = top ? '#dfe2ea' : '#ffd35e'; g.beginPath(); g.arc(26, -20, 8, 0, TAU); g.fill();
  [[-13, 1, top ? '#5b6072' : '#2a5fd6'], [11, .82, top ? '#747a8c' : '#ff6f9c']].forEach(([x, k, c]) => { g.save(); g.translate(x, 22); g.scale(k, k); seg([[0, -24], [0, -10], [-6, 0]], 3.4, c); seg([[0, -10], [6, 0]], 3.4, c); seg([[-11, -14], [0, -20], [11, -14]], 3.2, c); g.fillStyle = c; g.beginPath(); g.arc(0, -31, 7.5, 0, TAU); g.fill(); g.restore(); });
  g.strokeStyle = INK; g.lineWidth = 2.6; g.strokeRect(-44, -36, 88, 72); }
const ZIG = [[0, -40], [7, -24], [-6, -10], [6, 4], [-5, 18], [3, 40]];
function easel(x, t, p) { const top = p === 'T', tear = soft(clamp((t - HIT[1]) / .4)) * (top ? 1 : 1 - soft(clamp((t - FIX[1]) / .5))), wd = top ? '#6a6e7d' : '#a8672f'; out([[x - 34, 0], [x, -140], [x + 34, 0]], 6, wd, INK); out([[x, -140], [x + 6, -4]], 5, wd, INK); out([[x - 40, -48], [x + 40, -48]], 7, wd, INK);
  [-1, 1].forEach(s => { g.save(); g.translate(x + s * 15 * tear, -90 + (s > 0 ? 10 : 2) * tear); g.rotate(s * .2 * tear); g.beginPath(); ZIG.forEach(q => g.lineTo(...q)); g.lineTo(s * 60, 40); g.lineTo(s * 60, -40); g.closePath(); if (tear > .01) g.clip(); else if (s > 0) { g.restore(); return; } picture(top); g.restore(); });
  const tp = top ? 0 : soft(clamp((t - FIX[1] - .45) / .25)); if (tp) [[-26, .5], [2, -.45], [25, .4]].forEach(([y, a]) => { g.save(); g.translate(x, -90 + y); g.rotate(a); g.globalAlpha = tp; g.fillStyle = '#ffe08a'; g.strokeStyle = 'rgba(120,80,20,.6)'; g.lineWidth = 1.4; g.beginPath(); g.rect(-17, -5, 34, 10); g.fill(); g.stroke(); g.restore(); }); }
function uke(top) { g.save(); g.rotate(-.42); out([[8, 0], [52, 0]], 5, top ? '#5b6072' : '#7a4b28', INK); box(50, -6, 14, 12, 3, top ? '#5b6072' : '#7a4b28', 2.2); const c = top ? '#9a9fae' : '#ffb84d'; g.fillStyle = c; ink(5); g.beginPath(); g.arc(-10, 0, 17, 0, TAU); g.moveTo(24, 0); g.arc(10, 0, 13, 0, TAU); g.stroke(); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(4, 0, 5.5, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1; [-1.8, 1.8].forEach(q => { g.beginPath(); g.moveTo(-18, q); g.lineTo(52, q); g.stroke(); }); g.restore(); }
function notes(x, y, t, top) { const on = clamp((t - 22.6) / .5) * (1 - clamp((t - 24.8) / .3)); if (on <= 0) return; for (let i = 0; i < 4; i++) { const u = (NOW * .5 + i / 4) % 1; g.save(); g.globalAlpha = on * Math.sin(Math.PI * u); g.translate(x - 20 - i * 9 + Math.sin(u * 7 + i) * 9, y - 95 * u); g.fillStyle = g.strokeStyle = top ? '#cfd4e2' : ['#ffd35e', '#ff9db5', '#8fe3ff'][i % 3]; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 6, 4.5, -.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(5, -1); g.lineTo(5, -21); g.quadraticCurveTo(13, -18, 13, -10); g.stroke(); g.restore(); } }
// ---------- symbol, top: a rubber stamp that says MAAF lands between them, bigger at every age ----------
const SX = [215, 893, 1580], SK = [.8, 1.0, 1.5];
function slip(x, y, r, k) { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); g.fillStyle = '#eceff6'; ink(2); g.beginPath(); g.rect(-24, -13, 48, 26); g.fill(); g.stroke(); g.strokeStyle = g.fillStyle = '#d8433c'; g.lineWidth = 1.8; g.strokeRect(-20, -9, 40, 18); g.font = '800 13px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MAAF', 0, 1); g.restore(); }
function stamps(t) { STAMP.forEach((q, i) => { if (t < q - .32) return; const u = clamp((t - q + .32) / .32), y = -420 * (1 - u * u), a = t - q, sq = a > 0 ? 1 - .16 * Math.exp(-a * 9) * Math.cos(a * 26) : 1.04, k = SK[i];
  if (a > 0) for (let j = 0; j < 4 + i * 4; j++) { const v = clamp(a / .9), d = (j % 2 ? 1 : -1) * (48 + 60 * rnd(j + i * 9)) * k * (.75 + .25 * Math.sqrt(v)), h = -110 * k * Math.sin(Math.PI * v) * (.5 + rnd(j + 4)); if (Math.abs(d) < 175) slip(SX[i] + d * Math.sqrt(v), -5 + 9 * rnd(j) + h, (rnd(j + 2) - .5) * (1.1 - v * .5) + (1 - v) * 5, .62 + .1 * i); }
  g.save(); g.translate(SX[i], y); g.scale(k * (2 - sq), k * sq); box(-12, -112, 24, 66, 6, '#7d3b34', 3); disc(0, -122, 25, '#a34a40', 3); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(-8, -130, 9, 6, -.5, 0, TAU); g.fill(); box(-52, -56, 104, 44, 7, '#a34a40', 3); box(-46, -13, 92, 13, 2, '#2b2230', 2.6); box(-43, -50, 86, 30, 3, '#f3f0ea', 2.2); g.fillStyle = '#d8433c'; g.font = '800 25px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MAAF', 0, -33); g.restore();
  if (a > 0 && a < .5) { g.strokeStyle = `rgba(235,238,250,${.8 * (1 - a * 2)})`; g.lineWidth = 4; g.beginPath(); g.ellipse(SX[i], 0, k * (60 + 170 * a), k * (8 + 16 * a), 0, Math.PI, TAU); g.stroke(); } }); }
// ---------- symbol, bottom: a rainbow from brother to sister that gains colours at every age ----------
const BX = [222, 935, 1600], BR = [128, 158, 196], BN = [3, 5, 7], HUE = ['#ff5a5f', '#ff9a3d', '#ffd93d', '#4fd07a', '#3fc7e8', '#5b7bff', '#b06bf0'];
function rainbows(t) { BOW.forEach((q, i) => { const u = soft(clamp((t - q) / 1)); if (u <= 0) return; const w = 9 + i, n = BN[i], end = Math.PI * (1 + u), hot = Math.exp(-Math.max(0, t - q - 1) * 1.6); g.save(); g.lineCap = 'butt'; glow(BX[i], -BR[i] * .7, BR[i] * 1.7, '255,220,160', .22 * u + .12 * hot); g.globalAlpha = .9; g.lineWidth = n * w + 5; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(BX[i], 0, BR[i] + (n - 1) * w / 2, Math.PI, end); g.stroke();
  for (let j = 0; j < n; j++) { g.strokeStyle = HUE[j]; g.lineWidth = w + .6; g.beginPath(); g.arc(BX[i], 0, BR[i] + (n - 1 - j) * w, Math.PI, end); g.stroke(); } const R = BR[i] + (n - 1) * w / 2; g.globalAlpha = 1;
  if (u < 1) glow(BX[i] + Math.cos(end) * R, Math.sin(end) * R, 60, '255,250,215', .95); [[-1, clamp(u * 5)], [1, clamp(u * 5 - 4)]].forEach(([s, k]) => { if (k <= 0) return; g.fillStyle = '#f4f7ff'; g.beginPath(); [[-22, -6, 13], [-5, -14, 17], [16, -7, 14]].forEach(([a, b, r]) => { g.moveTo(BX[i] + s * R + (a + r) * k, b * k); g.arc(BX[i] + s * R + a * k, b * k, r * k, 0, TAU); }); g.fill(); });
  for (let j = 0; j < 10 + 5 * i; j++) { const a = Math.PI * (1 + rnd(j + 3)), v = .5 + .5 * Math.sin(NOW * 3 + j * 2.1), r = R + (rnd(j + 40) - .5) * 96; if (a > end) continue; const X = BX[i] + Math.cos(a) * r, Y = Math.sin(a) * r, z = 5 * v; g.strokeStyle = `rgba(255,250,220,${.9 * v})`; g.lineWidth = 1.8; g.beginPath(); g.moveTo(X - z, Y); g.lineTo(X + z, Y); g.moveTo(X, Y - z); g.lineTo(X, Y + z); g.stroke(); } g.restore(); }); }

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tadik', 'Menara adik!', 2.0, 2.95); say('Badik', 'Menara adik!', 2.0, 2.95);
say('Tdad', 'Minta maaf! Cepat!', 3.05, 4.05); say('Bdad', 'Tengok muka adik.', 4.05, 5.05);
say('Tkid', 'Maaf...', 5.05, 5.85); say('Bkid', 'Adik sedih...', 5.85, 6.75, { dx: 70 });
say('Tdad', 'Dah. Selesai.', 7.5, 8.35); say('Bkid', 'Jom bina balik!', 8.4, 9.5);
say('Tadik', 'Lukisan adik koyak!', 13.15, 14.05); say('Badik', 'Lukisan adik koyak!', 13.15, 14.05);
say('Tdad', 'Minta maaf sekarang!', 14.1, 14.95); say('Bdad', 'Apa adik rasa?', 14.8, 15.7);
say('Tkid', 'Maaf, maaf.', 15.3, 16.1); say('Bkid', 'Penat adik lukis, kan?', 15.8, 16.9, { dx: 95 });
say('Tadik', 'Abang tak maksudkan pun.', 17.85, 19); say('Bkid', 'Jom kita tampal.', 19, 20);
say('Tkid', 'Suara adik sumbang!', 24.0, 25.05); say('Bkid', 'Suara adik sumbang!', 24.0, 25.05);
say('Tdad', 'Minta maaf! Sekarang!', 25.2, 26.2);
say('Tkid', 'Maaf. Puas hati?', 27.85, 28.85); say('Bkid', 'Abang lukakan hati adik.', 28.9, 30.1);
say('Tadik', 'Maaf abang kosong.', 30.15, 31.3); say('Bkid', 'Abang minta maaf, adik.', 31.35, 32.5);
say('Badik', 'Adik maafkan abang.', 32.55, 33.7);
const POINT = { ...STAND, lean: .1, aF: [1.35, .1], aB: [-.35, 1.5] }, HIPS = { ...STAND, aF: [-.35, 1.5], aB: [-.45, 1.5] }, TALK = { ...STAND, lean: .08, aF: [.75, .75] }, LOOKD = { ...STAND, lean: .16, head: .12, aF: [.6, .8] }, SULK = { ...STAND, lean: .02, head: .16, aF: [.75, 1.75], aB: [.65, 1.7] }, DROOP = { ...STAND, lean: .12, head: .24, aF: [.1, .15], aB: [.02, .15] }, KICKP = { ...STAND, lean: -.1, fF: [40, -20], aF: [-.6, .2], aB: [.7, .3] }, REACH = { ...STAND, hip: 96, lean: .28, head: .02, fF: [18, 0], fB: [-20, 0], aF: [1.2, .25], aB: [1.0, .3] }, CHEER = { ...STAND, lean: -.03, aF: [2.3, .25], aB: [2.05, .25] }, HEART = { ...STAND, lean: .1, head: .1, aF: [.55, 1.75], aB: [.05, .2] }, PLAY = { ...STAND, aF: [.25, 1.15], aB: [.35, 1.5] }, HOLD = { ...DROOP, aF: [.12, .5] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x - 24, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
function balls(p, t) { const f = p === 'T' ? T : B; KICK.forEach((k, i) => { const x0 = [100, 822][i], x1 = [186, 950][i], y1 = [-46, -84][i], r = [11, 13][i], rest = [250, 965][i] - (i ? 4 : 0); if (t < k) { const x = f.kid(t) + [26, 34][i]; if (t > (i ? 10 : 0)) ball(x, -r, r, x / r); return; } if (t > [11.5, 99][i]) return; const u = clamp((t - k) / (HIT[i] - k)), v = clamp((t - HIT[i]) / 1), X = u < 1 ? lerp(x0, x1, u) : lerp(x1, rest, Math.sqrt(v)), Y = u < 1 ? lerp(-r, y1, Math.sin(u * 1.57)) : lerp(y1, -r, v * v) - Math.abs(Math.sin(v * 6.28)) * 20 * (1 - v); ball(X, Y, r, X / r); }); }
function setting(p, t) { const top = p === 'T'; C0.forEach((x, i) => yard(x, i, top)); if (!top) rainbows(t); easel(990, t, p); tower(215, t, p); if (top) stamps(t); balls(p, t); signs(t, GROW[p]); }
const KFLIP = [[31.2, -1]];
function topScene(t, A) {
  const [s, hs] = size(t, GROW.T), [as, ahs] = size(t, GROW.T, KA); setting('T', t);
  const dad = { x: T.dad(t), s: 1, look: 'gDad', f: 1, ...gait('T', 'dad', t, 1) };
  dad.pose = track(t, STAND, [[2.9, .3, POINT], [4.1, .4, HIPS], [7.4, .3, TALK], [8.6, .4, STAND], [13.9, .3, POINT], [15, .4, HIPS], [20.4, .4, STAND], [25.1, .3, POINT], [26.3, .4, HIPS]]);
  dad.mood = last(t, 'angry', [[7.5, 'talk'], [8.35, 'neutral'], [13.2, 'angry'], [18, 'neutral'], [25, 'angry'], [29, 'neutral'], [31, 'smile']]); dad.lx = .7; dad.ly = .4;
  const kid = { x: T.kid(t), s, hs, look: 'gKid', f: flip(t, KFLIP), ...gait('T', 'kid', t, s) };
  kid.pose = track(t, STAND, [[1.35, .12, KICKP], [1.7, .3, STAND], [3.2, .4, SULK], [9.6, .4, STAND], [12.65, .12, KICKP], [13, .3, STAND], [14.3, .4, SULK], [20.4, .4, STAND], [23.9, .3, TALK], [25.2, .4, SULK]]);
  kid.mood = last(t, 'smile', [[1.8, 'shock'], [3.1, 'worry'], [4, 'angry'], [5.05, 'talk'], [5.85, 'angry'], [8.5, 'neutral'], [11, 'smile'], [13.05, 'shock'], [14.2, 'neutral'], [15.3, 'talk'], [16.1, 'blank'], [20, 'neutral'], [24, 'talk'], [25.05, 'neutral'], [25.6, 'blank'], [27.85, 'talk'], [28.85, 'blank']]);
  kid.lx = last(t, .7, [[4, -.9], [8.5, .7], [14.6, -.7], [20.4, .7], [25.6, -.8], [27.85, .7], [28.9, .2]]); kid.ly = last(t, .1, [[4, .3], [8.5, 0], [14.6, -.5], [20.4, 0], [25.6, -.5], [28, .2]]);
  const adik = { x: T.adik(t), s: as, hs: ahs, look: 'gAdik', bow: '#d5d9e3', f: flip(t, [[0, -1], [9.75, 1], [12.4, -1], [20.6, 1], [23.2, -1], [31.4, 1]]), ...gait('T', 'adik', t, as) };
  adik.pose = track(t, STAND, [[.3, .4, TALK], [1.9, .3, { ...STAND, aF: [1.1, .3], aB: [.9, .4] }], [3.2, .5, DROOP], [9.7, .4, STAND], [13.1, .3, { ...STAND, aF: [1.1, .3], aB: [.9, .4] }], [14.2, .5, DROOP], [20.3, .4, STAND], [22.3, .4, PLAY], [25, .5, HOLD]]);
  adik.mood = last(t, 'happy', [[1.85, 'shock'], [2.5, 'cry'], [4.2, 'sad'], [11, 'neutral'], [12.4, 'smile'], [13.1, 'shock'], [13.9, 'sad'], [17.85, 'talk'], [19, 'sad'], [21.5, 'neutral'], [22.6, 'happy'], [24.7, 'shock'], [25.5, 'sad'], [30.15, 'talk'], [31.3, 'sad']]);
  adik.lx = last(t, .6, [[4.2, .2], [13.1, .5], [17, .1], [21, .6], [25.5, .3], [31.3, .3]]); adik.ly = last(t, .2, [[4.2, .6], [17, .5], [21, 0], [25.5, .5]]); adik.tears = (t > 2.4 && t < 9) || (t > 14.4 && t < 20.4) || t > 26.4 ? 1 : 0;
  if (t > 22.3) adik.prop = () => uke(true);
  A.Tdad = person(dad, t); A.Tadik = person(adik, t); A.Tkid = person(kid, t); notes(adik.x, A.Tadik.head[1] - 6, t, true);
}
function botScene(t, A) {
  const [s, hs] = size(t, GROW.B), [as, ahs] = size(t, GROW.B, KA); setting('B', t);
  const dad = { x: B.dad(t), s: 1, look: 'bDad', f: 1, ...gait('B', 'dad', t, 1) };
  dad.pose = track(t, STAND, [[2.95, .5, { ...KNEEL, aF: [.55, .5] }], [4, .3, { ...KNEEL, aF: [1.3, .1] }], [5.2, .4, { ...KNEEL, aF: [.55, .5] }], [9.4, .5, STAND], [14.6, .3, TALK], [15.8, .4, STAND], [25.3, .4, LOOKD], [28, .4, STAND], [32.2, .4, HEART]]);
  dad.mood = last(t, 'worry', [[4.05, 'talk'], [5.05, 'neutral'], [6, 'smile'], [9, 'happy'], [10.5, 'smile'], [13.1, 'worry'], [14.8, 'talk'], [15.7, 'smile'], [19.8, 'happy'], [21, 'smile'], [24.4, 'worry'], [29, 'smile'], [32, 'happy']]); dad.lx = .7; dad.ly = .3;
  const kid = { x: B.kid(t), s, hs, look: 'bKid', f: 1, ...gait('B', 'kid', t, s) };
  kid.pose = track(t, STAND, [[1.35, .12, KICKP], [1.7, .3, STAND], [5.8, .4, DROOP], [8.35, .3, REACH], [9.5, .3, CHEER], [9.9, .3, STAND], [12.65, .12, KICKP], [13, .3, STAND], [15.7, .4, TALK], [18.95, .3, REACH], [20, .3, CHEER], [20.6, .3, STAND], [23.9, .3, TALK], [25.2, .5, DROOP], [28.8, .4, HEART], [32.7, .5, STAND]]);
  kid.mood = last(t, 'smile', [[1.8, 'shock'], [3, 'worry'], [5.85, 'talk'], [6.75, 'sad'], [8.2, 'smile'], [8.4, 'talk'], [9.5, 'happy'], [10.5, 'smile'], [13.05, 'shock'], [14.1, 'worry'], [15.8, 'talk'], [16.9, 'worry'], [18.5, 'smile'], [19, 'talk'], [20, 'happy'], [21, 'smile'], [24, 'talk'], [25.05, 'shock'], [25.8, 'worry'], [26.6, 'sad'], [28.9, 'talk'], [30.1, 'worry'], [31.35, 'talk'], [32.5, 'hope'], [33.4, 'happy']]);
  kid.lx = .7; kid.ly = last(t, .1, [[4.3, .2], [6.7, .4], [8, 0], [26.4, .35], [28.9, .1]]); kid.tears = t > 26.7 && t < 31 ? 1 : 0;
  const adik = { x: B.adik(t), s: as, hs: ahs, look: 'bAdik', bow: '#ff8fb0', f: flip(t, [[0, -1], [9.75, 1], [12.4, -1], [20.6, 1], [23.2, -1]]), ...gait('B', 'adik', t, as) };
  adik.pose = track(t, STAND, [[.3, .4, TALK], [1.9, .3, { ...STAND, aF: [1.1, .3], aB: [.9, .4] }], [3.2, .5, DROOP], [8.7, .4, TALK], [9.3, .3, CHEER], [9.8, .3, STAND], [13.1, .3, { ...STAND, aF: [1.1, .3], aB: [.9, .4] }], [14.2, .5, DROOP], [17.8, .4, STAND], [19.9, .3, CHEER], [20.5, .3, STAND], [22.3, .4, PLAY], [25, .5, HOLD], [32.4, .5, PLAY]]);
  adik.mood = last(t, 'happy', [[1.85, 'shock'], [2.5, 'cry'], [4.2, 'sad'], [8.5, 'hope'], [9.3, 'happy'], [11, 'smile'], [13.1, 'shock'], [13.9, 'sad'], [16.95, 'hope'], [18.3, 'smile'], [19.8, 'happy'], [21, 'smile'], [22.6, 'happy'], [24.7, 'shock'], [25.5, 'sad'], [31, 'hope'], [32.55, 'talk'], [33.7, 'happy']]);
  adik.lx = .6; adik.ly = last(t, .1, [[4.2, .5], [8.4, 0], [14.2, .4], [16.8, -.1], [25.5, .5], [30.4, -.1]]); adik.tears = (t > 2.4 && t < 8.3) || (t > 14.4 && t < 17.3) || (t > 26.4 && t < 31) ? 1 : 0;
  if (t > 22.3) adik.prop = () => uke(false);
  A.Bdad = person(dad, t); A.Badik = person(adik, t); A.Bkid = person(kid, t); notes(adik.x, A.Badik.head[1] - 6, t, false);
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
  T: [A => [headC(A.Tkid), 92], A => [headC(A.Tadik), 92], A => [headC(A.Tkid), 90], A => [headC(A.Tadik), 90]],
  B: [A => [headC(A.Bkid), 92], A => [headC(A.Badik), 92], A => [headC(A.Bkid), 90], A => [mid(headC(A.Bkid), headC(A.Badik), .5), 62]],
};
const HSIZE = { T: [KS, KA, KS, KA], B: [KS, KA, KS, KS] };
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