// Episode 28: Tidak Pernah Salah vs Minta Maaf (a father who is never wrong vs one who says sorry to his child). "Journey" style (see episode 04): a girl at 5, 10 and 15 and her father.
// The same three moments: he spills coffee on her drawing, he is an hour late at school, then she breaks his mug. Top: he blames her, and a cactus "AYAH BETUL" grows between them.
// Bottom: he says sorry, and the stained drawing folds into a paper crane that grows with her.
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
  endTop: ['AYAH TAK PERNAH SALAH,', 'ANAK BELAJAR MENYOROK.'], endBot: ['AYAH BERANI MINTA MAAF,', 'ANAK BERANI MENGAKU.'],
  note: ['Kajian 288 remaja: maaf yang mengutamakan perasaan anak dikaitkan', 'dengan hubungan anak dan ibu bapa yang lebih memuaskan'], ref: 'Robichaud et al. (2025) · J. of Research on Adolescence',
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
  const y0 = P.y0, G = P.G, top = P === PT, C = top ? ['#23273c', '#474b63', '#82849a'] : ['#2b3a86', '#7d6cc0', '#ffb59a']; const gr = g.createLinearGradient(0, y0, 0, G); gr.addColorStop(0, C[0]); gr.addColorStop(.5, C[1]); gr.addColorStop(1, C[2]); g.fillStyle = gr; g.fillRect(0, y0, W, G - y0 + 40);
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
  gDad: { skin: '#b9bec9', top: '#7d8292', topD: '#646978', leg: '#565b69', legD: '#464a57', arm: '#a4a9b6', shoe: '#33363f', sole: '#cfd3dc', hair: '#3f4350', w: 27, rim: INK },
  gKid: { skin: '#e6e9f0', top: '#c0c5d1', topD: '#9da2b0', leg: '#8d92a1', legD: '#737888', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', tail: 1, hair: '#6f7586', rim: INK },
  bDad: { skin: '#6fa6ff', top: '#e08a3c', topD: '#a85f22', leg: '#1a2146', legD: '#111634', arm: '#5c97ff', shoe: '#05070f', sole: '#ffffff', hair: '#152a78', w: 27, rim: '#141a40' },
  bKid: { skin: '#8dbcff', top: '#f2648f', topD: '#b03c63', leg: '#3a2f7a', legD: '#282058', arm: '#7ab0ff', shoe: '#ffd35e', sole: '#ffffff', tail: 1, hair: '#2a4fc6', rim: '#1c2350' },
};
const seg = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach(q => g.lineTo(...q)); g.stroke(); };
const out = (pts, w, col, rim) => { seg(pts, w + 5, rim); seg(pts, w, col); };
function knee(a, b, L, dir = 1) { const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), 1, 2 * L - .01), h = Math.sqrt(L * L - d * d / 4); return [a[0] + dx / 2 + dir * dy / d * h, a[1] + dy / 2 - dir * dx / d * h]; }
const STAND = { hip: 110, lean: .02, head: 0, fF: [8, 0], fB: [-8, 0], aF: [.08, .18], aB: [-.06, .2] };
const KNEEL = { hip: 60, lean: .18, head: .12, fF: [38, 0], fB: [-52, 0], aF: [.9, .7], aB: [.75, .75] };
const SIT = { hip: 62, lean: -.06, head: .1, fF: [52, 0], fB: [40, 0], aF: [.45, .9], aB: [.35, .9] };
const face = (m, x) => ({ m, ...x });
function drawFace(m, t, lx, ly, tears) {
  const L = [3, -1], R = [17, -1], eye = (e, rx, ry, up = 0) => { g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(e[0], e[1], rx, ry, 0, 0, TAU); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#2a4fae'; g.beginPath(); g.arc(e[0] + lx * 2.6, e[1] + ly * 3, 4.3, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(e[0] + lx * 2.8, e[1] + ly * 3.2, 2.5, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(e[0] + lx * 2.6 - 1.4, e[1] + ly * 3 - 1.7, 1.3, 0, TAU); g.fill(); if (m === 'hold' || m === 'fake') { g.fillStyle = 'rgba(130,205,255,.85)'; g.beginPath(); g.ellipse(e[0], e[1] + 8.6 + Math.sin(t * 6) * .5, 9, 5.4, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(e[0] + 3, e[1] + 4.6, 1.4, 0, TAU); g.fill(); } if (up) { g.fillStyle = up; g.fillRect(e[0] - 9, e[1] - 11, 18, m === 'tired' ? 10 : 7); } g.restore(); };
  const ln = (a, b, x, y, w = 2.8) => seg([[a, b], [x, y]], w, INK), arc = (x, y, r, a, b, w = 2.8) => { g.strokeStyle = INK; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
  const blink = (t % 3.1) < .11 && !['happy', 'cry', 'sleep'].includes(m);
  if (m === 'happy') { arc(L[0], 1, 5, Math.PI + .2, -.2); arc(R[0], 1, 5, Math.PI + .2, -.2); g.fillStyle = 'rgba(255,120,150,.35)'; [[-3, 8], [22, 8]].forEach(p => { g.beginPath(); g.ellipse(...p, 4, 2.6, 0, 0, TAU); g.fill(); }); }
  else if (m === 'sleep') { arc(L[0], -3, 6, .25, Math.PI - .25); arc(R[0], -3, 6, .25, Math.PI - .25); g.fillStyle = 'rgba(255,120,150,.35)'; [[-3, 9], [22, 9]].forEach(p => { g.beginPath(); g.ellipse(...p, 4, 2.6, 0, 0, TAU); g.fill(); }); }
  else if (m === 'cry') { ln(-2, -4, 6, 0); ln(6, 0, -2, 3); ln(22, -4, 14, 0); ln(14, 0, 22, 3); }
  else if (blink) { ln(L[0] - 5, 0, L[0] + 5, 0); ln(R[0] - 5, 0, R[0] + 5, 0); }
  else { const lid = m === 'tired' || m === 'sad' || m === 'blank' ? g._skin : 0; const k = m === 'shock' ? 1.2 : m === 'hope' ? 1.14 : 1; eye(L, 6.6 * k, 8 * k, lid); eye(R, 6.2 * k, 7.6 * k, lid); if (lid) { ln(L[0] - 6, m === 'tired' ? -2 : -5, L[0] + 6, m === 'tired' ? -2 : -5, 2.2); ln(R[0] - 6, m === 'tired' ? -2 : -5, R[0] + 6, m === 'tired' ? -2 : -5, 2.2); } }
  if (m === 'angry') { ln(-5, -14, 7, -9, 3.6); ln(24, -14, 13, -9, 3.6); } else if (['sad', 'cry', 'tired', 'worry', 'hold', 'fake', 'soft'].includes(m)) { ln(-5, -10, 5, -14, 3); ln(24, -10, 15, -14, 3); } else if (m === 'shock') { ln(-4, -16, 5, -17, 3); ln(14, -17, 22, -16, 3); } else { ln(-4, -13, 6, -13.5, 2.6); ln(13, -13.5, 22, -13, 2.6); }
  const mo = .5 + .5 * Math.sin(t * 13);
  if (m === 'cry') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(10, 15, 6.5, 5 + 2.5 * mo, 0, 0, TAU); g.fill(); } else if (m === 'angry') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 15, 5.5, 2 + 3 * mo, 0, 0, TAU); g.fill(); }
  else if (m === 'talk') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 14, 4.5, 1.6 + 2.6 * mo, 0, 0, TAU); g.fill(); } else if (m === 'shock') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 16, 3.6, 4.6, 0, 0, TAU); g.fill(); }
  else if (m === 'happy' || m === 'smile' || m === 'sleep' || m === 'soft') arc(10, 10, 6.5, .25, Math.PI - .25); else if (['sad', 'tired', 'worry'].includes(m)) { const q = tears ? Math.sin(t * 27) * .55 : 0; arc(11 + q, 19, 5.5 + q * .4, Math.PI + .35, -.35); } else if (m === 'hold') { const q = Math.sin(t * 27) * .7; seg([[3, 16.5 - q], [6.5, 14 + q], [10, 16.5 - q], [13.5, 14 + q], [17, 16.5 - q]], 2.7, INK); } else if (m === 'fake') { const q = Math.sin(t * 25) * .5; arc(10 + q, 10.5, 6, .3, Math.PI - .3); } else if (m === 'hope') { g.fillStyle = '#5b2036'; g.beginPath(); g.arc(10, 11, 6.5, 0, Math.PI); g.fill(); } else ln(7, 14, 15, 14);
  if (tears) [[L[0] - 3, 0], [R[0] + 3, .45]].forEach(([x, o]) => { const q = (t * (tears > 1 ? 1.7 : .55) + o) % 1; g.fillStyle = `rgba(214,242,255,${1 - q * .4})`; g.strokeStyle = `rgba(28,70,140,${.8 - q * .4})`; g.lineWidth = 1.1; g.beginPath(); g.ellipse(x, 7 + q * 26, 2.9, 4.2, 0, 0, TAU); g.fill(); g.stroke(); });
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
  if (o.cape) cape(n, o.cape);
  out(B, 11.5, C.topD, C.rim); if (o.propB) { g.save(); g.translate(...B[2]); o.propB(); g.restore(); } leg(fB, C.legD, o.bare);
  leg(fF, C.leg, o.bare);
  if (C.scarf) { const nx = Math.cos(lean), ny = Math.sin(lean); g.fillStyle = C.top; g.strokeStyle = C.rim; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(n[0] - 9 * nx, n[1] - 9 * ny); const hy = Math.min(h[1] + 24, -9); g.lineTo(h[0] - 15, hy); g.quadraticCurveTo(h[0], Math.min(hy + 7, -3), h[0] + 17, hy); g.lineTo(n[0] + 10 * nx, n[1] + 10 * ny); g.closePath(); g.fill(); g.stroke(); }
  else out([h, n], C.w || 20, C.top, C.rim);
  if (o.cape) { g.fillStyle = '#ff4f5e'; g.strokeStyle = C.rim; g.lineWidth = 2.4; g.beginPath(); g.ellipse(n[0] + 1, n[1] + 5, 13, 6.5, lean, 0, TAU); g.fill(); g.stroke(); }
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
const C0 = [165, 880, 1525];   // centre of each of the three places
const T = {
  kid: t => track(t, -130, [[0, 1.4, 70], [10, 2.6, 785], [20.8, 2.6, 1430]], quick),
  mum: t => track(t, 285, [[3.1, .7, 172], [4.9, .7, 268], [9.9, 2.5, 1420], [12.8, 1, 1000], [20.8, 2.7, 1689]], quick),
  mumB: t => track(t, 285, [[3.1, .7, 172], [9.9, 2.5, 1420], [12.8, 1, 1000], [20.8, 2.7, 1689], [29.6, .8, 1556]], quick),
  kidB: t => track(t, -130, [[0, 1.4, 70], [10, 2.6, 785], [20.8, 2.6, 1430]], quick),
};
const cross = (f, x) => { let t = 0; while (f(t) < x) t += .01; return t; };
const GROW = { T: [cross(T.kid, 600), cross(T.kid, 1225)] }; GROW.B = GROW.T;   // moments he passes the 10 and 15 signs
const size = (t, G, K = KS) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(K[i][1], K[i + 1][1], q), lerp(K[i][2], K[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; ['kid', 'mum', 'mumB', 'kidB'].forEach(w => { const f = T[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w[0] !== 'k' ? 1 : size(t, GROW.T)[0]) * TAU / 136); } PH[w] = a; });
const gait = (w, t, s) => { const f = T[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[w][Math.min(Math.floor(TOTAL * 120), Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys, v = 1) => { for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };

// ---------- props ----------
const FILL = [5.7, 15.6, 26.1], FLOW = [8.95, 19.2, 28.4], SPILL = 3.95, HERO = 32.6, SMASH = 23.7;   // FILL: the cactus grows. FLOW: the crane grows. SPILL: coffee on the drawing. SMASH: the mug hits the floor. HERO: the crane circles above them
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
const disc = (x, y, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); };
const poly = (pts, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); pts.forEach(q => g.lineTo(...q)); g.closePath(); g.fill(); g.stroke(); };
const rod = (pts, w, c) => { seg(pts, w + 4.5, INK); seg(pts, w, c); };
const word = (s, x, y, z, c) => { g.fillStyle = c; g.font = `800 ${z}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const heart = (x, y, k, c) => { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = c; ink(2.2); g.beginPath(); g.moveTo(0, 13); g.bezierCurveTo(-24, -4, -11, -21, 0, -8); g.bezierCurveTo(11, -21, 24, -4, 0, 13); g.fill(); g.stroke(); g.restore(); };
const doodle = (top, stain) => { // her drawing: father and daughter under a sun
  poly([[-20, -28], [22, -28], [22, 6], [-20, 6]], '#fffdf4', 2.4); disc(14, -21, 4, top ? '#c9ccd6' : '#ffd35e', 1.2);
  [[-8, 1.25, '#5b9bff'], [5, .85, '#f2648f']].forEach(([x, k, c]) => { const q = top ? '#8a8fa0' : c; disc(x, 1 - 17 * k, 3.6 * k, q, 1.1); seg([[x, 1 - 13 * k], [x, 1 - 5 * k]], 2, q); seg([[x - 3, 2], [x, 1 - 5 * k], [x + 3, 2]], 1.8, q); }); seg([[-7, -10], [5, -8]], 1.6, top ? '#8a8fa0' : '#5b9bff');
  if (stain > 0) { g.fillStyle = 'rgba(112,62,24,.78)'; [[2, -12, 9], [-7, -5, 6], [10, -4, 5], [11, -19, 3], [-13, -18, 2.6]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r * stain, 0, TAU); g.fill(); }); } };
const mug = (c, full) => { g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(12, -8, 6.5, -1.4, 1.4); g.stroke(); g.strokeStyle = c; g.lineWidth = 3; g.stroke(); box(-11, -20, 22, 24, 4, c, 2.4); g.fillStyle = full ? '#6b3c18' : INK; g.beginPath(); g.ellipse(0, -19, 9, 3, 0, 0, TAU); g.fill(); heart(0, -6, .32, '#ff5a5f'); };
function wall(x0, x1, h, top, c) { box(x0, -h, x1 - x0, h, 4, top ? c[0] : c[1], 3); g.fillStyle = 'rgba(10,13,30,.16)'; g.fillRect(x0 + 2, -46, x1 - x0 - 4, 44); box(x0 - 12, -h - 14, x1 - x0 + 24, 16, 4, top ? '#3f4350' : '#a34a5e', 3); }
function place(C, i, top) {
  const s = warp(top ? WARP_T : WARP_B, NOW);
  if (i === 0) { // living room corner with a bookshelf and her crayons
    wall(C - 150, C + 296, 262, top, ['#5b6072', '#f0c08a']);
    if (!top) glow(C + 15, -196, 90, '255,235,170', .45); box(C - 24, -238, 78, 62, 4, top ? '#8a8fa0' : '#ffe7a3', 3); seg([[C + 15, -237], [C + 15, -177]], 3, INK); seg([[C - 23, -207], [C + 53, -207]], 3, INK);
    box(C - 112, -226, 52, 40, 3, top ? '#a4a9b6' : '#fff', 2.6); heart(C - 86, -205, .7, top ? '#8a8fa0' : '#ff8fae');
    box(C + 176, -196, 108, 196, 5, top ? '#6d7281' : '#a8693c', 3); [0, 1, 2].forEach(r => { box(C + 184, -188 + r * 62, 92, 52, 3, top ? '#474b5b' : '#6b3d22', 2.2); for (let q = 0; q < 6; q++) { const h = 30 + rnd(q + r * 9) * 15; box(C + 188 + q * 14, -137 + r * 62 - h, 12, h, 2, top ? ['#8a8fa0', '#a4a9b6', '#737888'][(q + r) % 3] : ['#ff7a59', '#5b9bff', '#ffd35e', '#8fe3c8'][(q + r) % 4], 1.8); } });
  } else if (i === 1) { // the school gate, long after the last bell
    wall(C - 170, C + 40, 236, top, ['#5b6072', '#e9a27a']); box(C - 150, -226, 118, 32, 5, top ? '#474b5b' : '#1d5be0', 2.6); word('SEKOLAH', C - 91, -209, 20, '#fff');
    const k = clamp((s - 11.4) / 2.1), a = -Math.PI / 2 + k * TAU, b = Math.PI / 3 + k * TAU / 12; disc(C + 4, -196, 25, top ? '#cfd3dc' : '#fff', 3); seg([[C + 4, -196], [C + 4 + Math.cos(a) * 18, -196 + Math.sin(a) * 18]], 3, INK); seg([[C + 4, -196], [C + 4 + Math.cos(b) * 11, -196 + Math.sin(b) * 11]], 3.6, '#e2453c');   // an hour goes by
    const c = top ? '#737888' : '#ffd35e'; for (let q = 0; q < 9; q++) rod([[C + 66 + q * 24, 0], [C + 66 + q * 24, -104 - (q % 2) * 10]], 5, c); rod([[C + 58, -84], [C + 266, -84]], 5, c); rod([[C + 58, -26], [C + 266, -26]], 5, c);
  } else { // the dining room at night, his favourite mug on the table
    wall(C - 96, C + 300, 280, top, ['#4b5062', '#4a5fae']);
    box(C + 20, -248, 74, 66, 4, '#141a40', 3); disc(C + 72, -226, 11, top ? '#b9bccb' : '#ffe2a0', 1.6); seg([[C + 57, -247], [C + 57, -183]], 3, INK);
    box(C + 214, -240, 62, 50, 4, top ? '#a4a9b6' : '#fff3da', 3); disc(C + 234, -217, 8, top ? '#737888' : '#5b9bff', 2); disc(C + 255, -212, 6.5, top ? '#737888' : '#f2648f', 2);
    const w = top ? '#6d7281' : '#a8693c'; [C - 48, C + 14].forEach(x => rod([[x, -84], [x, -2]], 6, w)); box(C - 62, -94, 90, 13, 4, w, 3);
    const u = clamp((s - 23.35) / (SMASH - 23.35)), mc = top ? '#cfd3dc' : '#fff3da';
    if (u < 1) { g.save(); g.translate(C - 24 + 58 * u, -98 + 92 * u * u); g.rotate(2.4 * u); mug(mc, 0); g.restore(); }
    else { const e = 1 - Math.pow(1 - clamp((s - SMASH) / .35), 2), gone = top ? 1 : 1 - clamp((s - 31.4) / .8); g.save(); g.globalAlpha *= gone; [[-26, .5, 9], [-9, 2.1, 12], [8, 3.9, 10], [24, 5.2, 8], [40, 1.2, 6]].forEach(([x, r, z]) => { g.save(); g.translate(C + 34 + x * e, -5 - 26 * Math.sin(Math.PI * e)); g.rotate(r + e * 2); poly([[-z, -z * .6], [z * .8, -z * .7], [z, z * .3], [0, z * .7], [-z * .7, z * .4]], mc, 2.2); g.restore(); }); g.restore(); }
  }
}
function extras(p, t) { // the coffee flies from his mug to her drawing; the top one ends up on the floor
  if (t > SPILL && t < SPILL + .42) for (let j = 0; j < 7; j++) { const u = clamp((t - SPILL - j * .018) / .3); if (u <= 0 || u >= 1) continue; disc(lerp(114, 98 + j * 1.5, u), lerp(-142, -82, u) - 20 * Math.sin(u * Math.PI), 5 - j * .4, '#7a4620', 1.6); }
  if (p === 'T' && t > 5.3) { const u = soft(clamp((t - 5.3) / .6)); g.save(); g.translate(lerp(100, 112, u), lerp(-78, -3, u)); g.rotate(Math.sin(u * 7) * .3 * (1 - u)); g.scale(.95, lerp(.95, .28, u)); doodle(1, 1); g.restore(); }
}
// ---------- symbol, top: a cactus of pride that grows between them ----------
const SX = [170, 893, 1560], CH = [98, 146, 206];
function cacti(t) { FILL.forEach((q, i) => { const u = soft(clamp((t - q) / .5)); if (u <= 0) return; const h = CH[i], w = h * .15, k = u * (1 + .16 * Math.sin(Math.PI * u)), G = '#4fae62', D = '#2f7d45', L = '#8fdc8f', py = -h * .3; g.save(); g.translate(SX[i], 0); g.scale(k, k); glow(0, -h * .55, h * .6, '255,90,95', .2);
  const col = (pts, z) => { seg(pts, z + 5.5, INK); seg(pts, z, G); }, thorn = (x, y, a) => seg([[x, y], [x + Math.cos(a) * h * .055, y + Math.sin(a) * h * .055]], 1.9, '#fff6dc');
  if (i >= 0) col([[0, -h * .42], [w * 1.75, -h * .42], [w * 1.75, -h * .62]], w * .85); if (i > 0) col([[0, -h * .52], [-w * 1.75, -h * .52], [-w * 1.75, -h * .74]], w * .85); if (i > 1) col([[w * .2, -h * .7], [w * 1.45, -h * .7], [w * 1.45, -h * .86]], w * .65);
  col([[0, py], [0, -h * .93]], w * 1.5); [-.38, 0, .38].forEach(a => seg([[a * w, py], [a * w, -h * .93]], 1.5, a ? D : L));
  for (let j = 0; j < 5; j++) { const y = -h * (.45 + j * .11); thorn(w * .8, y, -.35); thorn(-w * .8, y + h * .04, Math.PI + .35); } thorn(-w * .3, -h * 1.0, -2); thorn(w * .3, -h * 1.0, -1.1); thorn(w * 2.2, -h * .55, -.3); if (i > 0) thorn(-w * 2.2, -h * .66, Math.PI + .3);
  poly([[-w * 1.75, py], [w * 1.75, py], [w * 1.35, 0], [-w * 1.35, 0]], '#d9694a', 3); box(-w * 2, py - h * .045, w * 4, h * .1, 4, '#f08a63', 2.8);
  box(-w * 2.15, -h * .245, w * 4.3, h * .225, 5, '#fffaf0', 2.6); word('AYAH', 0, -h * .177, h * .108, '#d8484d'); word('BETUL', 0, -h * .077, h * .108, '#d8484d');
  g.restore(); }); }
// ---------- symbol, bottom: the spoiled drawing becomes a paper crane, bigger at every age ----------
const star = (x, y, r, c) => { g.fillStyle = c; ink(1.8); g.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? r * .48 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); };
function craneAt(t) { const [s] = size(t, GROW.B), b = Math.sin(NOW * 2.2) * 5, u = soft(clamp((t - FLOW[0]) / .8)), h = soft(clamp((t - HERO) / 1.3)); const x = T.kidB(t) - lerp(62, 92, clamp((s - .56) / .39)), y = lerp(-122, -196, clamp((s - .56) / .39)) + b;
  return [lerp(lerp(100, x, u), T.kidB(t) - 104, h), lerp(lerp(-78, y, u) - 40 * Math.sin(u * Math.PI), -176 + b, h)]; }
function crane(t) { if (t < FLOW[0]) return; const [x, y] = craneAt(t), pop = FLOW.reduce((v, q) => v + (t > q ? .3 * Math.sin(Math.PI * clamp((t - q) / .7)) : 0), 0), z = track(t, .3, [[FLOW[0], .7, .62], [FLOW[1], .7, .95], [FLOW[2], .7, 1.3]]) + pop, f = Math.sin(NOW * 5.5), up = -30 - 20 * f;
  glow(x, y, 88 * z, '255,214,140', .42); g.save(); g.translate(x, y); g.rotate(-.08 + .05 * f); g.scale(z, z);
  poly([[-4, 0], [-12, up * .9 - 4], [16, -4]], '#ffc3d3', 2);                       // far wing
  poly([[-10, 2], [-46, -20], [-2, -7]], '#ffe1ea', 2); poly([[6, -4], [32, -34], [16, 5]], '#ffe1ea', 2); poly([[32, -34], [45, -27], [29, -28]], '#ff8fae', 2);   // tail, neck, beak
  poly([[-18, -3], [2, -11], [22, -1], [2, 13]], '#fff8ee', 2);
  poly([[-13, -1], [-4, up - 10], [17, 0]], '#fffdf6', 2.2); g.save(); g.beginPath(); [[-13, -1], [-4, up - 10], [17, 0]].forEach(q => g.lineTo(...q)); g.closePath(); g.clip(); g.fillStyle = 'rgba(150,92,46,.5)'; g.beginPath(); g.arc(3, -6, 7, 0, TAU); g.fill(); seg([[-9, -3], [-4, up - 6]], 1.5, '#5b9bff'); g.restore();   // the coffee stain is still there
  heart(4, 5, .32, '#ff5a5f'); g.restore(); }
function sparks(t) { [...FLOW, HERO].forEach((q, i) => { const a = (t - q - .1) / 1.1; if (a <= 0 || a >= 1) return; const [x, y] = craneAt(t); glow(x, y, 120, '255,205,120', .5 * (1 - a)); for (let j = 0; j < 12; j++) { const an = j * TAU / 12 + i, r = 30 + 14 * Math.min(i, 2) + 60 * a; g.globalAlpha = 1 - a; star(x + Math.cos(an) * r, y + Math.sin(an) * r, 6 * (1 - a) + 2, '#ffe28c'); g.globalAlpha = 1; } }); }

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Ayah, tengok lukisan saya!', 1.8, 3.1); say('Bkid', 'Ayah, tengok lukisan saya!', 1.8, 3.1);
say('Tmum', 'Siapa suruh lari sini?', 4.3, 5.4); say('Bmum', 'Maaf. Ayah yang cuai.', 5.45, 6.6);
say('Tkid', 'Tapi ayah yang tumpahkan...', 7.5, 8.6); say('Bmum', 'Jom kita lipat burung.', 8.7, 9.75);
say('Tkid', 'Dah sejam saya tunggu.', 13.6, 14.6); say('Bkid', 'Dah sejam saya tunggu.', 13.6, 14.6);
say('Tmum', 'Jangan melawan ayah!', 14.7, 15.75); say('Bmum', 'Ayah salah. Maaf, nak.', 15.8, 17.0);
say('Tkid', 'Saya cuma takut tadi.', 17.75, 18.75); say('Bkid', 'Saya maafkan ayah.', 18.9, 19.95);
say('Tmum', 'Siapa pecahkan cawan ayah?', 24.3, 25.5); say('Bmum', 'Siapa pecahkan cawan ayah?', 24.3, 25.5);
say('Tkid', 'Bukan saya.', 25.6, 26.5); say('Bkid', 'Saya, ayah. Maafkan saya.', 27.45, 28.45);
say('Tmum', 'Kenapa tak mengaku?', 28.5, 29.5); say('Tkid', 'Ayah pun tak pernah.', 29.6, 30.8);
say('Bmum', 'Terima kasih sebab jujur.', 30.9, 32.0); say('Bkid', 'Ayah yang ajar saya.', 32.1, 33.3, { dx: 70 });
const CARRY = { ...STAND, aF: [.5, 1.2] }, KSAD = { ...STAND, lean: .06, head: .14, aF: [.15, .5], aB: [0, .4] }, KTALK = { ...STAND, aF: [.45, .9] }, KDOWN = { ...STAND, lean: .12, head: .2, aF: [.1, .25], aB: [0, .25] };
const KSHOW = { ...STAND, lean: .02, head: -.08, aF: [.95, .85], aB: [.7, .9] }, KREACH = { ...STAND, lean: .1, aF: [1.05, .35] }, KHIDE = { ...STAND, lean: .02, head: .1, aF: [-.45, -.5], aB: [-.6, -.5] }, KHEART = { ...STAND, lean: .05, head: .04, aF: [.35, 1.9], aB: [.2, 1.9] }, KPICK = { ...KNEEL, lean: .16, head: -.06, aF: [.55, .6], aB: [.4, .6] };
const DPOINT = { ...STAND, lean: .1, aF: [1.3, .1] }, DTALK = { ...STAND, lean: .06, aF: [.7, .8] }, DK = { ...KNEEL, aF: [.5, .85], aB: [.4, .8] }, DHOLD = { ...STAND, aF: [.5, 1.1] }, DHANG = { ...STAND, aF: [1.72, .2], aB: [1.6, .2] };
const DMUG = { ...STAND, aF: [.5, 1.1] }, DSPILL = { ...STAND, lean: .16, aF: [.62, 1.25] }, DARMS = { ...STAND, lean: -.05, aF: [.55, 1.95], aB: [.45, 1.9] }, DPICK = { ...KNEEL, lean: .14, head: .02, aF: [.6, .6], aB: [.45, .6] }, DSORRY = { ...STAND, lean: .14, head: .1, aF: [.3, 1.9], aB: [.6, .8] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x - 24, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
function scenery(p, t) { const top = p === 'T'; C0.forEach((x, i) => place(x, i, top)); signs(t, GROW.T); if (top) cacti(t); else { sparks(t); crane(t); } extras(p, t); }
function kidBase(t, look, keys) { const top = look === 'gKid', w = top ? 'kid' : 'kidB', [s, hs] = size(t, GROW.T);
  const o = { x: T[w](t), s, hs, look, f: 1, ...gait(w, t, s), pose: track(t, CARRY, keys) }; if (t < (top ? 5.35 : FLOW[0] + .05)) { o.lockF = o.lockB = 1; o.propTop = () => { g.save(); g.scale(1.45, 1.45); doodle(top, clamp((t - SPILL - .25) / .25)); g.restore(); }; } return o; }
function mumBase(t, look, keys) { const w = look === 'bDad' ? 'mumB' : 'mum', o = { x: T[w](t), s: 1, look, f: flip(t, [[0, 1], [3.05, -1], [9.85, 1], [12.6, -1], [20.65, 1], [24.1, -1]], 1), ...gait(w, t, 1), pose: track(t, DMUG, keys) }; if (t < (w === 'mum' ? 9.8 : 4.75)) { o.lockF = 1; o.prop = () => { g.save(); g.rotate(-1.5 * clamp((t - SPILL + .1) / .15) * (1 - clamp((t - 4.4) / .3))); mug(w === 'mum' ? '#cfd3dc' : '#fff3da', t < SPILL); g.restore(); }; } return o; }
function topScene(t, A) {
  scenery('T', t); const mum = mumBase(t, 'gDad', [[3.7, .25, DSPILL], [4.35, .35, DMUG], [9.7, .3, STAND], [14.6, .3, DPOINT], [15.8, .4, DARMS], [20.3, .4, STAND], [24.2, .3, DPOINT], [25.6, .4, DARMS], [28.4, .3, DPOINT], [29.7, .6, STAND]]);
  mum.mood = last(t, 'neutral', [[3.2, 'smile'], [3.95, 'shock'], [4.3, 'angry'], [5.4, 'neutral'], [14.6, 'angry'], [15.8, 'neutral'], [23.75, 'shock'], [24.3, 'angry'], [25.6, 'neutral'], [28.5, 'angry'], [29.5, 'shock'], [30.8, 'sad']]); mum.lx = .7; mum.ly = last(t, 0, [[3.1, .5], [9.8, 0], [13, .3], [20.6, 0], [24.2, .1], [31, .5]]);
  const kid = kidBase(t, 'gKid', [[1.5, .3, KSHOW], [4.4, .4, KSAD], [9.8, .3, STAND], [13.5, .3, KTALK], [14.8, .3, KSAD], [16, .4, KDOWN], [17.2, .3, KSAD], [20.6, .3, STAND], [23.05, .28, KREACH], [23.8, .3, STAND], [24.4, .4, KHIDE], [29.5, .4, KSAD]]);
  kid.mood = last(t, 'happy', [[1.9, 'hope'], [3.95, 'shock'], [5, 'sad'], [10.4, 'neutral'], [12.6, 'worry'], [14.7, 'shock'], [15.8, 'sad'], [20.6, 'tired'], [23.4, 'shock'], [24.6, 'worry'], [29.5, 'sad']]);
  kid.lx = last(t, .7, [[5.6, .5], [10, .7], [25.5, -.5], [26.5, -.75], [28.4, .6]]); kid.ly = last(t, -.2, [[4, .4], [6.4, .15], [10, 0], [13.6, -.2], [15.8, .3], [20.6, 0], [23.4, .7], [24.3, -.1], [25.5, .3], [29.5, 0]]); kid.tears = (t > 6.2 && t < 8.6) || (t > 16.4 && t < 19.2) || t > 33 ? 1 : 0;
  A.Tmum = person(mum, t); A.Tkid = person(kid, t);
}
function botScene(t, A) {
  scenery('B', t); const mum = mumBase(t, 'bDad', [[3.7, .25, DSPILL], [4.75, .45, DK], [9.6, .3, STAND], [15.7, .3, DSORRY], [18.6, .4, STAND], [24.2, .3, DTALK], [25.7, .4, STAND], [30.3, .5, DPICK]]);
  mum.mood = last(t, 'neutral', [[3.2, 'smile'], [3.95, 'shock'], [4.6, 'worry'], [5.45, 'talk'], [6.6, 'soft'], [8.7, 'talk'], [9.7, 'smile'], [12.7, 'worry'], [15.8, 'talk'], [17, 'soft'], [19.2, 'happy'], [20.6, 'smile'], [23.75, 'shock'], [24.3, 'talk'], [25.6, 'neutral'], [28.4, 'soft'], [30.9, 'talk'], [32, 'smile'], [33.2, 'happy']]); mum.lx = .7; mum.ly = last(t, 0, [[3.1, .5], [4.9, 0], [13, .3], [20.6, 0], [30.6, 0]]);
  const kid = kidBase(t, 'bKid', [[1.5, .3, KSHOW], [4.4, .4, CARRY], [9.6, .3, STAND], [13.5, .3, KTALK], [14.8, .3, KSAD], [17.2, .4, STAND], [18.7, .3, KTALK], [20.6, .3, STAND], [23.05, .28, KREACH], [23.8, .3, STAND], [24.4, .4, KHIDE], [26.4, .4, KHEART], [28.8, .4, STAND], [30.3, .5, KPICK]]);
  kid.mood = last(t, 'happy', [[1.9, 'hope'], [3.95, 'shock'], [4.6, 'sad'], [6.4, 'hope'], [7.05, 'smile'], [8.95, 'happy'], [10.4, 'neutral'], [12.6, 'worry'], [16.3, 'hope'], [17.3, 'smile'], [19.2, 'happy'], [20.6, 'smile'], [23.4, 'shock'], [24.6, 'worry'], [28.45, 'worry'], [29.6, 'hope'], [32.1, 'talk'], [33.2, 'happy']]);
  kid.lx = .7; kid.ly = last(t, -.2, [[4, .4], [5.2, 0], [10, 0], [13.6, -.2], [20.6, 0], [23.4, .7], [24.3, -.1], [25.5, .4], [26.9, -.05]]); kid.tears = t > 5.2 && t < 6.9 ? 1 : 0;
  A.Bmum = person(mum, t); A.Bkid = person(kid, t);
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
  B: [A => [mid(headC(A.Bkid), headC(A.Bmum), .42), 60], A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 90], A => [mid(headC(A.Bkid), headC(A.Bmum), .5), 58]],
};
function panel(P, scene, now) {
  const top = P === PT, t = warp(top ? WARP_T : WARP_B, now), cam = P.cam(t), z0 = P.z(t); let A = {};
  g.save(); g.beginPath(); g.rect(0, P.y0, W, top ? MID : H - MID); g.clip();
  const hit = !top ? 0 : FILL.reduce((v, q, i) => v + (t > q ? (.5 + i * .4) * Math.exp(-(t - q) * 8) : 0), 0); g.translate(0, Math.sin(now * 90) * 4 * hit);
  // camera: wide framing, pushed in to a face during a close-up
  let k = 0, z = z0, ox = W / 2 - cam * z0, oy = P.G; const n = CLOSE.findIndex(q => now > q[0] && now < q[3]);
  if (n >= 0) {
    const q = CLOSE[n]; k = Math.min(prog(now, q[0], q[1] - q[0]), 1 - prog(now, q[2], q[3] - q[2]));
    g.save(); g.beginPath(); g.rect(0, 0, 0, 0); g.clip(); scene(t, A); g.restore();          // dry run, only to find the heads
    const [F, R] = FOCUS[top ? 'T' : 'B'][n](A), hr = HR * size(t, GROW.T).reduce((a, b) => a * b), z1 = R / hr * (1 + .05 * clamp((now - q[1]) / (q[2] - q[1])));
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
  const mood = top ? prog(t, 5, 1) * .05 + prog(t, 15.6, 1) * .06 + prog(t, 28, 1) * .08 : 0;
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
