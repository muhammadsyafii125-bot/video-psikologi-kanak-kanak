// Episode 25: Tahan Tangis vs Luah Rasa ("boys don't cry" vs feelings are allowed). "Journey" style (see episode 04): a boy at 5, 10 and 15 and his father.
// The same three moments: a dropped ice cream, a lost match, a grandfather who is gone. Top: he is told not to cry, and a corked jar of held-back tears grows behind him.
// Bottom: his father lets him cry, and the water becomes a fountain that gains a tier at every age.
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
  endTop: ['BILA AIR MATA DILARANG,', 'ANAK BELAJAR SEMBUNYIKAN RASA.'], endBot: ['BILA AIR MATA DITERIMA,', 'ANAK TAHU DIA TAK SENDIRIAN.'],
  note: ['Dewasa muda yang ingat emosinya dihukum atau diabaikan', 'semasa kecil melaporkan lebih banyak tekanan psikologi'], ref: 'Garside et al. (2002) · Sex Roles',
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
  gDad: { skin: '#b9bec9', top: '#7d8292', topD: '#646978', leg: '#565b69', legD: '#464a57', arm: '#a4a9b6', shoe: '#33363f', sole: '#cfd3dc', hair: '#3f4350', w: 27, specs: 1, rim: INK },
  gKid: { skin: '#e6e9f0', top: '#c0c5d1', topD: '#9da2b0', leg: '#8d92a1', legD: '#737888', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', hair: '#6f7586', rim: INK },
  bDad: { skin: '#6fa6ff', top: '#8a4fd0', topD: '#5f3399', leg: '#1a2146', legD: '#111634', arm: '#5c97ff', shoe: '#05070f', sole: '#ffffff', hair: '#152a78', w: 27, specs: 1, rim: '#141a40' },
  bKid: { skin: '#8dbcff', top: '#35c28b', topD: '#1f8a62', leg: '#3a2348', legD: '#281633', arm: '#7ab0ff', shoe: '#ffd35e', sole: '#ffffff', hair: '#2a4fc6', rim: '#1c2350' },
};
const seg = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach(q => g.lineTo(...q)); g.stroke(); };
const out = (pts, w, col, rim) => { seg(pts, w + 5, rim); seg(pts, w, col); };
function knee(a, b, L, dir = 1) { const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), 1, 2 * L - .01), h = Math.sqrt(L * L - d * d / 4); return [a[0] + dx / 2 + dir * dy / d * h, a[1] + dy / 2 - dir * dx / d * h]; }
const STAND = { hip: 110, lean: .02, head: 0, fF: [8, 0], fB: [-8, 0], aF: [.08, .18], aB: [-.06, .2] };
const KNEEL = { hip: 60, lean: .18, head: .12, fF: [38, 0], fB: [-52, 0], aF: [.9, .7], aB: [.75, .75] };
const SIT = { hip: 15, lean: -.02, head: .12, fF: [66, 0], fB: [54, 0], aF: [.75, .55], aB: [.7, .6] };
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
const C0 = [165, 880, 1525];   // centre of each of the three places
const T = {
  kid: t => track(t, -130, [[0, 1.4, 70], [10, 2.6, 785], [20.8, 2.6, 1430]], quick),
  dad: t => track(t, 285, [[10, 2.7, 1000], [20.8, 2.7, 1645]], quick),
  dadB: t => track(t, 285, [[4.6, .55, 172], [9.0, .35, 146], [10, 2.7, 1000], [14.5, .55, 902], [20.8, 2.7, 1645], [25.6, .7, 1528]], quick),
};
const B = T;
const cross = (f, x) => { let t = 0; while (f(t) < x) t += .01; return t; };
const GROW = { T: [cross(T.kid, 600), cross(T.kid, 1225)] }; GROW.B = GROW.T;   // moments he passes the 10 and 15 signs
const size = (t, G, K = KS) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(K[i][1], K[i + 1][1], q), lerp(K[i][2], K[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; ['kid', 'dad', 'dadB'].forEach(w => { const f = T[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w !== 'kid' ? 1 : size(t, GROW.T)[0]) * TAU / 136); } PH[w] = a; });
const gait = (w, t, s) => { const f = T[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[w][Math.min(Math.floor(TOTAL * 120), Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys, v = 1) => { for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };

// ---------- props ----------
const FILL = [5.5, 15.9, 29.7], FLOW = [8.95, 19.5, 28.6], DROP = 2.3;   // FILL: a bigger jar of held-back tears. FLOW: a taller fountain. DROP: the ice cream falls
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
const disc = (x, y, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); };
const poly = (pts, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); pts.forEach(q => g.lineTo(...q)); g.closePath(); g.fill(); g.stroke(); };
const rod = (pts, w, c) => { seg(pts, w + 4.5, INK); seg(pts, w, c); };
const word = (s, x, y, z, c) => { g.fillStyle = c; g.font = `800 ${z}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const drop = (x, y, r, c) => { g.fillStyle = c; ink(2); g.beginPath(); g.moveTo(x, y - r * 1.7); g.quadraticCurveTo(x + r * 1.2, y - r * .3, x + r, y + r * .25); g.arc(x, y + r * .25, r, 0, Math.PI); g.quadraticCurveTo(x - r * 1.2, y - r * .3, x, y - r * 1.7); g.fill(); g.stroke(); };
const heart = (x, y, k, c) => { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = c; ink(2.2); g.beginPath(); g.moveTo(0, 13); g.bezierCurveTo(-24, -4, -11, -21, 0, -8); g.bezierCurveTo(11, -21, 24, -4, 0, 13); g.fill(); g.stroke(); g.restore(); };
function place(C, i, top) {
  if (i === 0) { // playground with an ice cream cart
    const a = top ? '#7a7f8e' : '#ff8a4c', b = top ? '#9a9fae' : '#ffd35e', r = top ? '#5d6274' : '#e0527f';
    rod([[C - 30, 0], [C - 30, -150]], 7, a); rod([[C + 22, 0], [C + 22, -150]], 7, a); [-30, -58, -86, -114].forEach(y => rod([[C - 30, y], [C + 22, y]], 5, b)); box(C - 40, -124, 72, 9, 3, r); poly([[C - 46, -160], [C - 4, -200], [C + 38, -160]], r, 3);
    g.fillStyle = b; ink(3); g.beginPath(); g.moveTo(C + 30, -122); g.bezierCurveTo(C + 78, -118, C + 84, -26, C + 142, -14); g.lineTo(C + 142, -4); g.bezierCurveTo(C + 74, -8, C + 64, -98, C + 30, -108); g.closePath(); g.fill(); g.stroke();
    const x = C + 246, w = top ? '#a9aebb' : '#fff3d6'; rod([[x + 34, -70], [x + 34, -206]], 5, top ? '#8a8fa0' : '#e8edff');
    for (let q = 0; q < 6; q++) { const p = x - 40 + q * 25; g.fillStyle = q % 2 ? w : r; ink(2.2); g.beginPath(); g.moveTo(x + 35, -246); g.lineTo(p, -198); g.quadraticCurveTo(p + 12, -186, p + 25, -198); g.closePath(); g.fill(); g.stroke(); }
    box(x - 34, -92, 132, 66, 8, w, 3); box(x - 40, -100, 144, 13, 5, r, 3); g.fillStyle = r; ink(2.2);
    poly([[x - 4, -58], [x + 14, -58], [x + 5, -32]], top ? '#8a8fa0' : '#d99a52', 2.2); disc(x + 5, -65, 11, top ? '#c6cad6' : '#ff9fc0', 2.2); word('AISKRIM', x + 54, -58, 15, top ? '#5d6274' : '#c23c68');
    [x - 8, x + 72].forEach(q => { disc(q, -17, 17, top ? '#474b5b' : '#3a2f6b', 3); disc(q, -17, 6, w, 2); });
  } else if (i === 1) { // football goal and scoreboard
    const p = top ? '#c6cad6' : '#ffffff', x0 = C - 60, x1 = C + 196; g.strokeStyle = top ? 'rgba(200,205,220,.3)' : 'rgba(235,242,255,.45)'; g.lineWidth = 1.6;
    for (let q = 0; q <= 16; q++) { g.beginPath(); g.moveTo(x0 + q * 16, -172); g.lineTo(x0 + 14 + q * 14.3, 0); g.stroke(); } for (let q = 1; q < 11; q++) { g.beginPath(); g.moveTo(x0, -172 + q * 16); g.lineTo(x1, -172 + q * 16); g.stroke(); }
    rod([[x0, 0], [x0, -174], [x1, -174], [x1, 0]], 8, p);
    const sx = C + 262; rod([[sx - 30, 0], [sx - 30, -120]], 6, top ? '#7a7f8e' : '#8f9be8'); rod([[sx + 30, 0], [sx + 30, -120]], 6, top ? '#7a7f8e' : '#8f9be8'); box(sx - 54, -214, 108, 96, 8, top ? '#33363f' : '#173a5e', 3); word('KITA', sx - 25, -198, 13, p); word('LAWAN', sx + 25, -198, 13, p); box(sx - 45, -186, 40, 56, 5, '#0a0d1e', 2); box(sx + 5, -186, 40, 56, 5, '#0a0d1e', 2); word('0', sx - 25, -156, 40, top ? '#b9bec9' : '#ffd35e'); word('3', sx + 25, -156, 40, top ? '#b9bec9' : '#ffd35e');
  } else { // grandfather's porch: his empty rocking chair
    const w = top ? '#474b5b' : '#7d5a8c', d = top ? '#3a3d4b' : '#67486f', r = top ? '#5d6274' : '#2f8f86', x0 = C - 50, x1 = C + 330;
    g.fillStyle = w; ink(3); g.beginPath(); g.rect(x0, -186, x1 - x0, 186); g.fill(); g.stroke(); g.strokeStyle = d; g.lineWidth = 2.5; for (let q = 1; q < 11; q++) { g.beginPath(); g.moveTo(x0 + q * 35, -186); g.lineTo(x0 + q * 35, 0); g.stroke(); }
    poly([[x0 - 30, -182], [x0 + 34, -258], [x1 + 20, -258], [x1 + 40, -182]], r, 3);
    if (!top) glow(C + 214, -110, 130, '255,205,120', .5);
    // his photo
    box(C + 34, -166, 62, 74, 4, top ? '#8a8fa0' : '#e8b23c', 3); g.fillStyle = top ? '#b9bec9' : '#dff0ff'; g.fillRect(C + 41, -159, 48, 60); g.save(); g.beginPath(); g.rect(C + 41, -159, 48, 60); g.clip(); disc(C + 65, -98, 20, top ? '#6d7281' : '#fffaf0', 2); disc(C + 65, -128, 14, top ? '#d5d9e3' : '#8dbcff', 2); box(C + 52, -149, 26, 12, 3, '#22283f', 2); seg([[C + 60, -128], [C + 60, -127]], 3, INK); seg([[C + 70, -128], [C + 70, -127]], 3, INK); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(C + 65, -123, 5, .3, Math.PI - .3); g.stroke(); seg([[C + 59, -121], [C + 71, -121]], 2.6, '#fff'); g.restore();
    // rocking chair with his songkok on the seat
    const c = top ? '#8a8fa0' : '#c98b52', an = Math.sin(NOW * 1.7) * .07; g.save(); g.translate(C + 222, 0); g.rotate(an); g.translate(0, -4);
    g.strokeStyle = INK; g.lineCap = 'round'; [[9.5, INK], [5, c]].forEach(([l, s]) => { g.strokeStyle = s; g.lineWidth = l; g.beginPath(); g.arc(0, -150, 150, Math.PI / 2 - .37, Math.PI / 2 + .37); g.stroke(); });
    rod([[-26, -50], [-32, -6]], 5, c); rod([[28, -50], [32, -6]], 5, c); rod([[30, -52], [46, -138]], 6, c); [8, 22].forEach(q => rod([[31 + q * .0 - 0, -62 - q * 2.6], [31 + q * .5, -62 - q * 2.6]], 3, c)); box(-34, -57, 70, 10, 4, c, 2.6); rod([[-26, -56], [-28, -86], [36, -88]], 5, c); box(-20, -76, 34, 19, 4, '#22283f', 2.4); g.fillStyle = top ? '#8a8fa0' : '#ffd35e'; g.fillRect(-18, -63, 30, 3); g.restore();
  }
}
function extras(p, t) { const top = p === 'T', C = C0[0]; // things on the ground
  const u = clamp((t - DROP) / .38), x = 100;
  if (t >= DROP) { if (u < 1) disc(lerp(98, x + 6, u), lerp(-88, -5, u * u), 9, top ? '#d5d9e3' : '#ff9fc0', 2.2); else { const q = 1 + .25 * Math.exp(-(t - DROP - .38) * 6); g.fillStyle = top ? '#d5d9e3' : '#ff9fc0'; ink(2.2); g.beginPath(); g.ellipse(x + 6, -1, 19 * q, 5, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(x + 6, -4, 8, Math.PI, 0); g.fill(); g.stroke(); } }
  const bx = 832; disc(bx, -13, 13, '#f4f7ff', 2.4); g.fillStyle = INK; [[0, -13, 4.6], [-9, -19, 3], [9, -18, 3], [-6, -5, 3], [7, -5, 3]].forEach(([a, b, r]) => { g.beginPath(); g.arc(bx + a, b, r, 0, TAU); g.fill(); });
}
const cone = (scoop, top) => { g.save(); g.rotate(.12); poly([[-7, -10], [7, -10], [0, 14]], top ? '#8a8fa0' : '#d99a52', 2.2); if (scoop) disc(0, -17, 10, top ? '#d5d9e3' : '#ff9fc0', 2.2); g.restore(); };
// ---------- symbol, top: a corked jar of tears he was told to hold back ----------
const SX = [165 - 180, 880 - 184, 1525 - 194], JW = [31, 41, 50], JH = [92, 158, 226];
function jars(t, head) { FILL.forEach((q, i) => { const u = soft(clamp((t - q) / .5)); if (u <= 0) return; const w = JW[i], h = JH[i], k = u * (1 + .12 * Math.sin(Math.PI * u)), lv = lerp(.12, .9, soft(clamp((t - q - .4) / (i === 2 ? 2.2 : 2.6)))), sh = Math.sin(NOW * 34) * .7 * (lv > .7 ? 1 : 0); g.save(); g.translate(SX[i] + sh, 0); g.scale(k, k);
  const jar = () => { g.beginPath(); g.moveTo(-w * .58, -h); g.lineTo(-w * .58, -h + 9); g.quadraticCurveTo(-w, -h + 14, -w, -h + 34); g.lineTo(-w, -10); g.quadraticCurveTo(-w, 0, -w + 10, 0); g.lineTo(w - 10, 0); g.quadraticCurveTo(w, 0, w, -10); g.lineTo(w, -h + 34); g.quadraticCurveTo(w, -h + 14, w * .58, -h + 9); g.lineTo(w * .58, -h); g.closePath(); };
  glow(0, -h * .45, h * .75, '110,170,240', .3 * lv); g.fillStyle = 'rgba(200,215,240,.22)'; jar(); g.fill(); g.save(); jar(); g.clip(); const y = -h * lv, gr = g.createLinearGradient(0, y, 0, 0); gr.addColorStop(0, '#86c4f5'); gr.addColorStop(1, '#2f64ad'); g.fillStyle = gr; g.beginPath(); g.moveTo(-w, 0); for (let j = 0; j <= 12; j++) g.lineTo(-w + j * w / 6, y + Math.sin(NOW * 5 + j * .9) * 2.4); g.lineTo(w, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; for (let j = 0; j < 5 + 3 * i; j++) { const v = (NOW * .22 + rnd(j + i * 9)) % 1; g.beginPath(); g.arc(-w * .75 + rnd(j + 20) * w * 1.5, y * v, 1.6 + rnd(j) * 2, 0, TAU); g.fill(); } g.restore();
  g.strokeStyle = INK; g.lineWidth = 6; jar(); g.stroke(); g.strokeStyle = '#dfe6f7'; g.lineWidth = 2.6; jar(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.roundRect(-w + 8, -h + 36, 5, h - 58, 3); g.fill();
  const jit = lv > .75 ? Math.abs(Math.sin(NOW * 17)) * 3 : 0; box(-w * .52, -h - 13 - jit, w * 1.04, 19, 4, '#8a6f58', 2.6);
  const bw = w * 1.62, bh = w * .5; box(-bw / 2, -h * .42 - bh / 2, bw, bh, 5, '#f4f7ff', 2.4); word('TAHAN', 0, -h * .42 + 1, w * .38, '#39435f'); g.restore();
  for (let j = 0; j < 5; j++) { const a = (t - q - .35 - j * .2) / .55; if (a > 0 && a < 1) { const x = lerp(head[0], SX[i], a), y = lerp(head[1] + 10, -h - 14, a) - 60 * a * (1 - a); drop(x, y, 4 + i, 'rgba(130,205,255,.95)'); } } }); }
// ---------- symbol, bottom: a fountain; tears that are allowed to flow ----------
const FW = [44, 56, 68];
function fountains(t) { FLOW.forEach((q, i) => { const u = soft(clamp((t - q) / .7)); if (u <= 0) return; const n = i + 1, w = FW[i], k = u * (1 + .1 * Math.sin(Math.PI * u)), st = [54, 54, 52][i], ty = -26 - n * st, wat = clamp((t - q - .4) / .6); g.save(); g.translate(SX[i], 0); g.scale(k, k); glow(0, ty * .6, 70 + 50 * n, '140,225,255', .4 + .25 * Math.exp(-Math.max(0, t - q - .7)));
  const tw = j => w * (1 - .27 * (j + 1)) + 4;  // bowls get smaller upwards
  box(-7, ty, 14, -ty - 8, 3, '#dfe6f7', 2.6);
  const fall = (x0, y0, x1, y1, s) => { g.strokeStyle = 'rgba(150,225,255,.9)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y0 - 3, x1, y1); g.stroke(); for (let m = 0; m < 3; m++) { const a = (NOW * 1.5 + m / 3 + s) % 1, iq = 1 - a, x = iq * iq * x0 + 2 * iq * a * x1 + a * a * x1, y = iq * iq * y0 + 2 * iq * a * (y0 - 3) + a * a * y1; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); } };
  for (let j = 0; j < n; j++) { const y = -26 - (j + 1) * st, r = tw(j); if (wat > 0) { const yb = j ? -26 - j * st : -20; g.globalAlpha *= wat; [-1, 1].forEach(s => { fall(s * (r - 3), y - 1, s * (r + 7), yb, .3 * j + s * .1); }); g.globalAlpha /= wat; }
    g.fillStyle = ['#ff9fc0', '#ffd35e', '#8fe3c8'][j]; ink(2.6); g.beginPath(); g.moveTo(-r, y - 4); g.lineTo(r, y - 4); g.quadraticCurveTo(r * .7, y + 15, 0, y + 15); g.quadraticCurveTo(-r * .7, y + 15, -r, y - 4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#aee9ff'; g.beginPath(); g.ellipse(0, y - 4, r - 3, 3.4, 0, 0, TAU); g.fill(); }
  if (wat > 0) for (let m = 0; m < 14; m++) { const a = (NOW * .9 + m / 14) % 1, s = m % 2 ? 1 : -1, v = (.35 + .65 * rnd(m)) * (tw(n - 1) - 6); g.fillStyle = `rgba(190,238,255,${wat})`; g.beginPath(); g.arc(s * v * a, ty - 8 - (118 * a * (1 - a)) * (.8 + .25 * i), 2.8, 0, TAU); g.fill(); }
  heart(0, ty - 22 - 3 * Math.sin(NOW * 3), .72 + .14 * i + .04 * Math.sin(NOW * 6), '#ff5a7d');
  box(-w, -24, w * 2, 24, 8, '#8f9be8', 2.8); g.fillStyle = '#aee9ff'; ink(2.2); g.beginPath(); g.ellipse(0, -24, w - 3, 6, 0, 0, TAU); g.fill(); g.stroke();
  g.restore(); }); }

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Aiskrim saya jatuh!', 2.95, 3.95); say('Bkid', 'Aiskrim saya jatuh!', 2.95, 3.95);
say('Tdad', 'Anak lelaki jangan menangis!', 4.05, 5.2); say('Bdad', 'Sedih, ya? Menangislah.', 5.3, 6.4);
say('Tkid', 'Saya tak menangis...', 7.55, 8.45); say('Bdad', 'Mari, ayah peluk.', 8.6, 9.75);
say('Tkid', 'Kami kalah, ayah.', 13.0, 13.9); say('Bkid', 'Kami kalah, ayah.', 13.0, 13.9);
say('Tdad', 'Lap air mata tu!', 14.0, 14.95); say('Bdad', 'Kecewa, ya? Ayah faham.', 15.05, 16.05);
say('Tdad', 'Lelaki kena kuat!', 16.1, 16.95); say('Tkid', 'Saya okey, ayah.', 17.75, 18.55); say('Bkid', 'Dah lega sikit, ayah.', 18.6, 19.6);
say('Tdad', 'Kamu rindu atuk?', 24.3, 25.35); say('Bdad', 'Kamu rindu atuk?', 24.3, 25.35);
say('Tkid', 'Tak. Saya okey.', 25.45, 26.4); say('Bkid', 'Rindu sangat, ayah.', 27.5, 28.45);
say('Tdad', 'Ceritalah pada ayah.', 28.5, 29.55); say('Bdad', 'Ayah pun rindu.', 29.65, 30.75);
say('Tkid', 'Saya dah lupa caranya.', 30.85, 32.05); say('Bkid', 'Terima kasih, ayah.', 32.15, 33.3);
const CARRY = { ...STAND, aF: [.5, 1.2] }, KSAD = { ...STAND, lean: .06, head: .14, aF: [.15, .5], aB: [0, .4] }, KWIPE = { ...STAND, lean: .1, head: .16, aF: [.75, 2.1] }, KSTIFF = { ...STAND, lean: -.02, head: .06, aF: [-.1, .08], aB: [-.16, .08] }, KTALK = { ...STAND, aF: [.45, .9] }, KDOWN = { ...STAND, lean: .12, head: .2, aF: [.1, .25], aB: [0, .25] };
const DPOINT = { ...STAND, lean: .1, aF: [1.3, .1] }, DARMS = { ...STAND, lean: -.02, aF: [.35, 1.9], aB: [.3, 1.8] }, DTALK = { ...STAND, lean: .06, aF: [.7, .8] }, DK = { ...KNEEL, aF: [.5, .85], aB: [.4, .8] }, DHUG = { ...KNEEL, lean: .26, head: 0, aF: [.75, .6], aB: [.65, .7] }, DARM = { ...STAND, lean: .05, head: .05, aF: [.75, .75], aB: [.3, .6] }, DDROP = { ...STAND, lean: .06, head: .16, aF: [.3, .5] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x - 24, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
const headAt = t => { const [s, hs] = size(t, GROW.T); return [T.kid(t), -(180 + 27 * hs) * s]; };
function scenery(p, t) { const top = p === 'T'; C0.forEach((x, i) => place(x, i, top)); signs(t, GROW.T); if (top) jars(t, headAt(t)); else fountains(t); extras(p, t); }
function kidBase(t, look, keys) { const [s, hs] = size(t, GROW.T); const top = look === 'gKid';
  const o = { x: T.kid(t), s, hs, look, f: 1, ...gait('kid', t, s), pose: track(t, CARRY, keys) }; if (t < 9.9) { o.lockF = 1; if (t < (top ? 5.6 : 9)) o.propTop = () => cone(t < DROP, top); } return o; }
function dadBase(t, look, keys) { return { x: T[look === 'bDad' ? 'dadB' : 'dad'](t), s: 1, look, f: flip(t, [[0, -1], [9.85, 1], [12.75, -1], [20.65, 1], [23.45, -1]], -1), ...gait(look === 'bDad' ? 'dadB' : 'dad', t, 1), pose: track(t, STAND, keys) }; }
function topScene(t, A) {
  scenery('T', t); const dad = dadBase(t, 'gDad', [[4, .3, DPOINT], [5.4, .4, DARMS], [9.7, .3, STAND], [13.9, .3, DPOINT], [15, .3, DARMS], [16.1, .25, DPOINT], [17.0, .4, DARMS], [20.5, .3, STAND], [24.2, .4, DTALK], [25.6, .5, STAND], [28.4, .4, DTALK], [30.9, .7, DDROP]]);
  dad.mood = last(t, 'smile', [[2.7, 'neutral'], [4, 'angry'], [6.5, 'neutral'], [13.9, 'angry'], [15, 'neutral'], [16.1, 'angry'], [17.1, 'neutral'], [24.3, 'talk'], [25.35, 'neutral'], [26.6, 'worry'], [28.5, 'talk'], [29.55, 'worry'], [31.2, 'sad']]); dad.lx = .7; dad.ly = last(t, .4, [[10, 0], [13, .3], [20.6, 0], [31.4, .3]]);
  const kid = kidBase(t, 'gKid', [[2.7, .3, KSAD], [5.4, .3, KWIPE], [6.1, .3, KSTIFF], [9.8, .3, STAND], [12.9, .3, KSAD], [15.1, .3, KWIPE], [15.9, .3, KSTIFF], [20.6, .3, STAND], [24, .4, KSAD], [28.6, .5, KDOWN], [30.8, .5, KSAD]]);
  kid.mood = last(t, 'happy', [[2.35, 'shock'], [2.95, 'cry'], [4.4, 'shock'], [5.3, 'hold'], [10.4, 'neutral'], [12.6, 'sad'], [14.2, 'shock'], [15, 'hold'], [16.95, 'fake'], [18.7, 'hold'], [20.6, 'neutral'], [23.6, 'blank'], [28.6, 'tired'], [30.8, 'sad']]);
  kid.lx = last(t, .7, [[2.4, .4], [4.2, .7], [6.4, .4], [10, .7], [12.6, .4], [14, .7], [23.8, .6], [26, .2], [28.5, .5], [30.9, .5]]); kid.ly = last(t, 0, [[2.4, .8], [4.2, -.3], [6.4, .1], [10, 0], [12.6, .4], [14, -.2], [23.8, 0], [26, .5], [28.5, .3], [30.9, .1]]); kid.tears = (t > 3 && t < 5.4) || (t > 12.8 && t < 15.1) ? 1 : 0;
  A.Tdad = person(dad, t); A.Tkid = person(kid, t);
}
function botScene(t, A) {
  scenery('B', t); const dad = dadBase(t, 'bDad', [[4.8, .45, DK], [8.8, .4, DHUG], [9.7, .3, STAND], [14.75, .4, DK], [20.4, .3, STAND], [24.2, .4, DTALK], [26, .4, DARM]]);
  dad.mood = last(t, 'smile', [[2.7, 'worry'], [5.3, 'talk'], [6.4, 'worry'], [8.6, 'talk'], [9.6, 'smile'], [12.9, 'worry'], [15.05, 'talk'], [16.05, 'smile'], [19.6, 'happy'], [21, 'smile'], [24.3, 'talk'], [25.35, 'worry'], [29.65, 'talk'], [30.75, 'soft'], [33.3, 'soft']]); dad.lx = .7; dad.ly = last(t, .4, [[10, 0], [13, .3], [14.9, .05], [20.6, 0]]); dad.tears = t > 29.2 ? 1 : 0;
  const kid = kidBase(t, 'bKid', [[2.7, .3, KSAD], [9, .4, KTALK], [9.8, .3, STAND], [12.9, .3, KSAD], [18.5, .3, KTALK], [20.6, .3, STAND], [24, .4, KSAD], [32.1, .4, STAND]]);
  kid.mood = last(t, 'happy', [[2.35, 'shock'], [2.95, 'cry'], [8.7, 'sad'], [9.3, 'soft'], [10.3, 'smile'], [12.6, 'sad'], [15.2, 'cry'], [16.7, 'soft'], [18.6, 'talk'], [19.6, 'happy'], [21, 'smile'], [23.6, 'sad'], [26.2, 'sad'], [28.6, 'cry'], [30.7, 'soft'], [32.15, 'talk'], [33.3, 'soft']]);
  kid.lx = .7; kid.ly = last(t, 0, [[2.4, .8], [4.2, -.2], [10, 0], [12.6, .4], [15.1, 0], [23.8, .2], [27, 0]]); kid.tears = (t > 3 && t < 9.9) || (t > 12.8 && t < 19) || t > 24 ? 1 : 0;
  A.Bdad = person(dad, t); A.Bkid = person(kid, t);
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
  B: [A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 90], A => [mid(headC(A.Bkid), headC(A.Bdad), .5), 58]],
};
function panel(P, scene, now) {
  const top = P === PT, t = warp(top ? WARP_T : WARP_B, now), cam = P.cam(t), z0 = P.z(t); let A = {};
  g.save(); g.beginPath(); g.rect(0, P.y0, W, top ? MID : H - MID); g.clip();
  const hit = top ? FILL.reduce((v, q, i) => v + (t > q ? (.5 + i * .4) * Math.exp(-(t - q) * 8) : 0), 0) : 0; g.translate(0, Math.sin(now * 90) * 4 * hit);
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
