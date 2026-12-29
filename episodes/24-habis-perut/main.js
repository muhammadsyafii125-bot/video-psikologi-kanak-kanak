// Episode 24: Paksa Habis vs Dengar Perut (clean your plate vs listen to your belly). "Journey" style (see episode 04): a boy at 5, 10 and 15 and his father, at home, at a feast and at a food stall.
// The same three moments: "I'm full", a small helping, "are you full?". Top: he must finish, and a tower of loaded plates piles up behind him.
// Bottom: his father asks what his belly says, and a compass that points at CUKUP (enough) grows.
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
  endTop: ['BILA DIPAKSA HABISKAN,', 'ANAK LUPA SUARA PERUTNYA.'], endBot: ['BILA PERUTNYA DIDENGAR,', 'ANAK TAHU ERTI CUKUP.'],
  note: ['Dalam satu kajian, anak prasekolah makan lebih banyak', 'dan kurang merungut apabila tidak dipaksa habiskan makanan'], ref: 'Galloway et al. (2006) · Appetite',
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
  gDad: { skin: '#b9bec9', top: '#7d8292', topD: '#646978', leg: '#565b69', legD: '#464a57', arm: '#a4a9b6', shoe: '#33363f', sole: '#cfd3dc', hair: '#3f4350', w: 27, specs: 1, rim: INK },
  gKid: { skin: '#e6e9f0', top: '#c0c5d1', topD: '#9da2b0', leg: '#8d92a1', legD: '#737888', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', hair: '#6f7586', rim: INK },
  bDad: { skin: '#6fa6ff', top: '#1f9d8a', topD: '#14695f', leg: '#1a2146', legD: '#111634', arm: '#5c97ff', shoe: '#05070f', sole: '#ffffff', hair: '#152a78', w: 27, specs: 1, rim: '#141a40' },
  bKid: { skin: '#8dbcff', top: '#ff9a3d', topD: '#c46a1e', leg: '#3a2348', legD: '#281633', arm: '#7ab0ff', shoe: '#ffd35e', sole: '#ffffff', hair: '#2a4fc6', rim: '#1c2350' },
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
  if (m === 'angry') { ln(-5, -14, 7, -9, 3.6); ln(24, -14, 13, -9, 3.6); } else if (['sad', 'cry', 'tired', 'worry', 'stuff'].includes(m)) { ln(-5, -10, 5, -14, 3); ln(24, -10, 15, -14, 3); } else if (m === 'shock') { ln(-4, -16, 5, -17, 3); ln(14, -17, 22, -16, 3); } else { ln(-4, -13, 6, -13.5, 2.6); ln(13, -13.5, 22, -13, 2.6); }
  const mo = .5 + .5 * Math.sin(t * 13);
  if (m === 'cry') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(10, 15, 6.5, 5 + 2.5 * mo, 0, 0, TAU); g.fill(); } else if (m === 'angry') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 15, 5.5, 2 + 3 * mo, 0, 0, TAU); g.fill(); }
  else if (m === 'talk') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 14, 4.5, 1.6 + 2.6 * mo, 0, 0, TAU); g.fill(); } else if (m === 'shock') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 16, 3.6, 4.6, 0, 0, TAU); g.fill(); }
  else if (m === 'happy' || m === 'smile' || m === 'sleep') arc(10, 10, 6.5, .25, Math.PI - .25); else if (['sad', 'tired', 'worry'].includes(m)) { const q = tears ? Math.sin(t * 27) * .55 : 0; arc(11 + q, 19, 5.5 + q * .4, Math.PI + .35, -.35); } else if (m === 'stuff') { const q = 1 + .06 * Math.sin(t * 9); [[-4, 13], [23, 13]].forEach(([x, y]) => { g.fillStyle = g._skin; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 8.5 * q, 0, TAU); g.fill(); g.beginPath(); g.arc(x, y, 8.5 * q, x < 0 ? .3 : .1, x < 0 ? Math.PI : Math.PI - .4); g.stroke(); g.fillStyle = 'rgba(255,120,130,.4)'; g.beginPath(); g.arc(x, y, 4.5, 0, TAU); g.fill(); }); arc(10, 18, 3.5, Math.PI + .3, -.3); } else if (m === 'gulp') { seg([[5, 15], [8, 13.5], [11, 15.5], [14, 13.5], [17, 15]], 2.6, INK); } else if (m === 'hope') { g.fillStyle = '#5b2036'; g.beginPath(); g.arc(10, 11, 6.5, 0, Math.PI); g.fill(); } else ln(7, 14, 15, 14);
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
const C0 = [165, 880, 1525];   // centre of each of the three eating places
const T = {
  kid: t => track(t, -260, [[0, 1.4, 70], [10, 2.6, 785], [20.8, 2.6, 1430]], quick),
  dad: t => track(t, 285, [[10, 2.7, 1000], [20.8, 2.7, 1645]], quick),
};
const B = T;
const cross = (f, x) => { let t = 0; while (f(t) < x) t += .01; return t; };
const GROW = { T: [cross(T.kid, 600), cross(T.kid, 1225)] }; GROW.B = GROW.T;   // moments he passes the 10 and 15 signs
const size = (t, G, K = KS) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(K[i][1], K[i + 1][1], q), lerp(K[i][2], K[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; ['kid', 'dad'].forEach(w => { const f = T[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w === 'dad' ? 1 : size(t, GROW.T)[0]) * TAU / 136); } PH[w] = a; });
const gait = (w, t, s) => { const f = T[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[w][Math.min(Math.floor(TOTAL * 120), Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys, v = 1) => { for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };

// ---------- props ----------
const STACK = [5.3, 15.75, 29.7], PLATES = [4, 8, 13], DIAL = [8.95, 19.3, 28.6], EAT = [[2.0, 2.9], [13.9, 14.0], [23.7, 24.5]], SIT_AT = [[1.45, 9.65], [12.75, 20.45], [23.5, 99]];   // STACK: another tower of plates piles up. DIAL: the belly compass grows
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
const disc = (x, y, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); };
const poly = (pts, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); pts.forEach(q => g.lineTo(...q)); g.closePath(); g.fill(); g.stroke(); };
function bulbs(a, b, sag, n, top) { const L = q => [lerp(a[0], b[0], q), lerp(a[1], b[1], q) + sag * 4 * q * (1 - q)]; g.strokeStyle = 'rgba(225,232,255,.6)'; g.lineWidth = 1.8; g.beginPath(); for (let q = 0; q <= 20; q++) g.lineTo(...L(q / 20)); g.stroke(); for (let q = 1; q < n; q++) { const [x, y] = L(q / n), v = .6 + .4 * Math.sin(NOW * 3 + q * 2); if (!top) glow(x, y + 6, 18, '255,205,110', .5 * v); g.fillStyle = top ? '#777d90' : ['#ffd35e', '#ff8fa3', '#8fe3ff'][q % 3]; g.beginPath(); g.arc(x, y + 6, 4.6, 0, TAU); g.fill(); } }
function place(C, i, top) {
  if (i === 0) { // wooden kampung house
    const w = top ? '#474b5b' : '#8d5138', d = top ? '#3a3d4b' : '#743f2c', r = top ? '#5d6274' : '#c9483c', x0 = C - 50, x1 = C + 330;
    g.fillStyle = w; ink(3); g.beginPath(); g.rect(x0, -176, x1 - x0, 176); g.fill(); g.stroke(); g.strokeStyle = d; g.lineWidth = 2.5; for (let q = 1; q < 9; q++) { g.beginPath(); g.moveTo(x0, -176 + q * 20); g.lineTo(x1, -176 + q * 20); g.stroke(); }
    if (!top) glow(C + 32, -118, 90, '255,214,130', .4); box(C + 2, -152, 62, 60, 3, top ? '#6d7281' : '#ffdf9a', 3); seg([[C + 33, -152], [C + 33, -92]], 3, INK); seg([[C + 2, -122], [C + 64, -122]], 3, INK); poly([[C + 2, -152], [C - 20, -146], [C - 20, -86], [C + 2, -92]], r, 2.4); poly([[C + 64, -152], [C + 86, -146], [C + 86, -86], [C + 64, -92]], r, 2.4);
    box(C + 176, -140, 66, 140, 3, d, 3); poly([[x0 - 30, -172], [x0 + 40, -252], [x1 + 20, -252], [x1 + 40, -172]], r, 3); g.fillStyle = top ? '#c6cad6' : '#ffe9c4'; for (let q = 0; q < 13; q++) { const x = x0 - 14 + q * 32; g.beginPath(); g.moveTo(x - 12, -171); g.lineTo(x + 12, -171); g.lineTo(x, -156); g.fill(); }
  } else if (i === 1) { // feast tent
    const a = top ? '#5d6274' : '#e8b23c', b = top ? '#8a8fa0' : '#fff3d6', wd = top ? '#6a6e7d' : '#e8edff', x0 = C - 90, x1 = C + 310, n = 10, w = (x1 - x0) / n;
    [x0 + 6, x1 - 6].forEach(x => box(x - 4, -226, 8, 226, 2, wd, 2.4)); g.fillStyle = top ? 'rgba(80,85,105,.75)' : 'rgba(130,60,90,.75)'; g.fillRect(x0 + 10, -200, x1 - x0 - 20, 160);
    for (let q = 0; q < n; q++) poly([[x0 + 170 + q * 6, -296], [x0 + 176 + q * 6, -296], [x0 + (q + 1) * w, -222], [x0 + q * w, -222]], q % 2 ? b : a, 1.6); for (let q = 0; q < n; q++) { g.fillStyle = q % 2 ? b : a; ink(2.2); g.beginPath(); g.arc(x0 + (q + .5) * w, -222, w / 2, 0, Math.PI); g.fill(); g.stroke(); }
    bulbs([x0 + 10, -190], [x1 - 10, -190], 16, 11, top); box(C + 178, -66, 118, 66, 3, a, 3); [0, 1].forEach(q => { const x = C + 208 + q * 56; g.fillStyle = top ? '#9a9fae' : '#dfe6f7'; ink(2.4); g.beginPath(); g.arc(x, -70, 23, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); disc(x, -95, 4, top ? '#c6cad6' : '#ffd35e', 2); });
  } else { // food stall
    const a = top ? '#5d6274' : '#2f8f86', b = top ? '#8a8fa0' : '#fff3d6', d = top ? '#3d4150' : '#5a2f45', x0 = C - 40, x1 = C + 320;
    g.fillStyle = d; ink(3); g.beginPath(); g.rect(x0 + 14, -190, x1 - x0 - 28, 190); g.fill(); g.stroke(); if (!top) glow(C + 110, -120, 150, '255,200,120', .35);
    [0, 1].forEach(q => { box(x0 + 40 + q * 0, -138 + q * 0, 0, 0, 0, d, 0); seg([[C + 170, -130 + q * 36], [C + 296, -130 + q * 36]], 5, top ? '#767b8b' : '#c98b52'); for (let j = 0; j < 4; j++) box(C + 180 + j * 28, -152 + q * 36, 15, 20, 4, top ? '#9a9fae' : ['#ff8a4c', '#ffd35e', '#8fe3ff', '#ff8fa3'][(j + q) % 4], 2); });
    box(C + 168, -62, 150, 62, 3, top ? '#6d7281' : '#c98b52', 3); const n = 9, w = (x1 - x0) / n; for (let q = 0; q < n; q++) { g.fillStyle = q % 2 ? b : a; ink(2.2); g.beginPath(); g.moveTo(x0 + q * w, -216); g.lineTo(x0 + (q + 1) * w, -216); g.lineTo(x0 + (q + 1) * w, -184); g.arc(x0 + (q + .5) * w, -184, w / 2, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); }
    box(C + 34, -262, 176, 42, 7, top ? '#474b5b' : '#c9362f', 3); g.fillStyle = top ? '#c6cad6' : '#fff3d6'; g.font = '800 24px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WARUNG', C + 122, -240); bulbs([x0 + 4, -176], [x1 - 4, -176], 10, 10, top);
  }
}
// ---------- the table: [height, plate x from the child] ----------
const TH = [42, 58, 73], PX = [42, 52, 62], KX = [70, 785, 1430];
function food(p, i, t) { if (i === 0) return p === 'T' ? track(t, 1, [[2.0, .9, .55], [5.6, 1.1, .4]]) : track(t, 1, [[2.0, .9, .55], [8.9, .25, 0]]); if (i === 1) return p === 'T' ? track(t, 0, [[13.25, .3, .6], [15.3, .7, 1.75]]) : track(t, 0, [[13.25, .3, .6], [16.9, 2, .06]]); return track(t, 1, [[23.7, .9, .45]]); }
function rice(x, y, q, top, k = 1) { if (q < .04) return; g.save(); g.translate(x, y); g.scale(k, k); const w = 17 + 6 * Math.min(1, q), h = 21 * q; g.fillStyle = top ? '#e3e6ee' : '#fffaf0'; ink(2.2); g.beginPath(); g.moveTo(-w, 0); g.bezierCurveTo(-w * .8, -h * 1.15, w * .8, -h * 1.15, w, 0); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = top ? '#8a8fa0' : '#d8483f'; g.beginPath(); g.ellipse(-3, -h * .85, 10, 5, 0, 0, TAU); g.fill(); g.fillStyle = top ? '#767b8b' : '#4fae5a'; g.beginPath(); g.ellipse(12, -3, 7, 5, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(60,70,110,.35)'; for (let j = 0; j < 9; j++) g.fillRect(-w + rnd(j) * 2 * w, -rnd(j + 9) * h * .7, 3, 1.4); g.restore(); g.restore(); }
function dish(x, y, w, top, c) { g.fillStyle = c || (top ? '#c6cad6' : '#f3f7ff'); ink(2.2); g.beginPath(); g.moveTo(x - w, y - 7); g.lineTo(x + w, y - 7); g.quadraticCurveTo(x + w * .72, y, x + w * .45, y); g.lineTo(x - w * .45, y); g.quadraticCurveTo(x - w * .72, y, x - w, y - 7); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = top ? '#8f95a3' : '#5b9bff'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - w * .82, y - 4.6); g.lineTo(x + w * .82, y - 4.6); g.stroke(); }
function table(p, i, t) { const top = p === 'T', C = C0[i], h = TH[i], c = top ? '#7a7f8e' : '#c98b52', d = top ? '#5d6274' : '#9c6236', x0 = C - 76, x1 = C + 92;
  box(x0 + 12, -h + 6, 9, h - 6, 2, d, 2.4); box(x1 - 21, -h + 6, 9, h - 6, 2, d, 2.4); box(x0, -h, x1 - x0, 9, 4, c, 2.6);
  const px = KX[i] + PX[i], q = food(p, i, t); dish(px, -h, 27, top); rice(px, -h - 6, q, top);
  const gx = C + 28; g.fillStyle = top ? 'rgba(190,196,210,.8)' : 'rgba(255,150,90,.9)'; ink(2.2); g.beginPath(); g.moveTo(gx - 7, -h - 22); g.lineTo(gx + 7, -h - 22); g.lineTo(gx + 5, -h - 1); g.lineTo(gx - 5, -h - 1); g.closePath(); g.fill(); g.stroke();
  if (i === 0 && !top) { const u = soft(clamp((t - 8.75) / .3)), v = soft(clamp((t - 9.25) / .25)); if (u > 0) { g.save(); g.translate(C + 62, -h); g.scale(u, u); box(-19, -20, 38, 20, 4, '#8fe3ff', 2.4); g.fillStyle = '#fffaf0'; g.fillRect(-15, -15, 30, 11); box(-21, -27 - 22 * (1 - v), 42, 8, 3, '#ff5a5f', 2.4); g.restore(); } }
}
const stool = (x, h, top) => { box(x - 15, -h, 30, 7, 3, top ? '#7a7f8e' : '#e0527f', 2.4); [[-11, -14], [11, 14]].forEach(([a, b]) => seg([[x + a, -h + 7], [x + b, -1]], 6, INK)); [[-11, -14], [11, 14]].forEach(([a, b]) => seg([[x + a, -h + 7], [x + b, -1]], 2.6, top ? '#9a9fae' : '#ffb3c8')); };
// ---------- symbol, top: a tower of plates that must all be emptied ----------
const SX = [165 - 172, 880 - 178, 1525 - 190];
function towers(t) { STACK.forEach((q, i) => { if (t < q) return; const w = [36, 42, 47][i], st = [23, 21, 21][i]; for (let j = 0; j < PLATES[i]; j++) { const a = t - q - j * (i ? .085 : .12); if (a < 0) break; const u = clamp(a / .2), y = -j * st - 150 * (1 - u) * (1 - u), sw = Math.sin(NOW * 2.3 + j * .12) * (j * j) * [.12, .06, .05][i] + (j % 2 ? 2 : -2) + j * j * [.2, .09, .07][i]; g.save(); g.globalAlpha = clamp(a / .08); g.translate(SX[i] + sw, y); g.rotate(Math.sin(NOW * 2.3 + j * .12) * .012 * j * (i ? .6 : 1)); dish(0, 0, w, true); rice(0, -6, .82, true, w / 27); g.restore(); } }); }
// ---------- symbol, bottom: a belly compass that learns to point at "enough" ----------
const DR = [44, 56, 66];
function dials(t) { DIAL.forEach((q, i) => { const u = soft(clamp((t - q) / .8)); if (u <= 0) return; const R = DR[i], cy = -(R + 58), hot = Math.exp(-Math.max(0, t - q - .8) * 1.5), k = u * (1 + .1 * Math.sin(Math.PI * u)); g.save(); g.translate(SX[i], 0); g.scale(k, k);
  glow(0, cy, R * 2, '255,215,130', .32 + .3 * hot); box(-6, cy + R, 12, -cy - R, 2, '#e8edff', 2.6); box(-22, -9, 44, 9, 3, '#e8edff', 2.6);
  for (let j = 0; j < 6 + 3 * i; j++) { const a = NOW * .35 + j * TAU / (6 + 3 * i), r = R + 15 + 5 * Math.sin(NOW * 3 + j * 2), z = 2.2 + 1.6 * Math.sin(NOW * 4 + j); g.fillStyle = 'rgba(255,240,180,.95)'; g.beginPath(); g.arc(Math.cos(a) * r, cy + Math.sin(a) * r, Math.max(.6, z), 0, TAU); g.fill(); }
  disc(0, cy, R, '#ffc94d', 3); disc(0, cy, R * .84, '#fffaf0', 2.2);
  [['#ff8a5c', -.92, -.32], ['#4fc77a', -.32, .32], ['#ff8a5c', .32, .92]].forEach(([c, a, b]) => { g.strokeStyle = c; g.lineWidth = R * .2; g.lineCap = 'butt'; g.beginPath(); g.arc(0, cy, R * .67, a * Math.PI * .8 - Math.PI / 2, b * Math.PI * .8 - Math.PI / 2); g.stroke(); });
  const a = t - q, an = Math.sin(a * 5.5) * 1.9 * Math.exp(-a * 1.5) + .05 * Math.sin(NOW * 2); g.save(); g.translate(0, cy); g.rotate(an); poly([[-R * .1, 0], [0, -R * .68], [R * .1, 0]], '#e2453c', 2); poly([[-R * .1, 0], [0, R * .3], [R * .1, 0]], '#9fb4e8', 2); g.restore();
  g.save(); g.translate(0, cy + 1); g.scale(R / 58, R / 58); g.fillStyle = '#ff5a7d'; ink(2); g.beginPath(); g.moveTo(0, 11); g.bezierCurveTo(-20, -4, -9, -17, 0, -7); g.bezierCurveTo(9, -17, 20, -4, 0, 11); g.fill(); g.stroke(); g.restore();
  const bw = R * 1.62, bh = R * .44; box(-bw / 2, cy + R * .62, bw, bh, 6, '#1d8a4e', 2.6); g.fillStyle = '#fff'; g.font = `800 ${R * .33}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CUKUP', 0, cy + R * .62 + bh / 2 + 1); g.restore(); }); }

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Dah kenyang, ayah.', 3.0, 3.95); say('Bkid', 'Dah kenyang, ayah.', 3.0, 3.95);
say('Tdad', 'Habiskan! Jangan membazir!', 4.05, 5.15); say('Bdad', 'Perut kamu kata apa?', 5.25, 6.4);
say('Tkid', 'Perut dah penuh...', 7.55, 8.4); say('Bkid', 'Dia kata, cukup!', 8.5, 9.4); say('Bdad', 'Okey, kita simpan.', 9.45, 10.4);
say('Tdad', 'Jom makan kenduri!', 13.0, 13.85); say('Bdad', 'Jom makan kenduri!', 13.0, 13.85);
say('Tkid', 'Nak sikit saja, ayah.', 13.95, 14.9); say('Bkid', 'Nak sikit saja, ayah.', 13.95, 14.9);
say('Tdad', 'Mana cukup! Tambah lagi!', 14.95, 15.95); say('Bdad', 'Boleh. Lapar nanti, tambah.', 16.0, 17.0);
say('Tkid', 'Kalau tak habis?', 17.7, 18.45); say('Tdad', 'Tak boleh main!', 18.5, 19.2); say('Bkid', 'Cukup! Sedap, ayah!', 19.4, 20.35);
say('Tdad', 'Dah kenyang, nak?', 24.6, 25.55); say('Bdad', 'Dah kenyang, nak?', 24.6, 25.55);
say('Tkid', 'Saya... tak tahu.', 25.65, 26.55); say('Bkid', 'Dah cukup, ayah.', 27.55, 28.45);
say('Tkid', 'Ayah yang selalu tentukan.', 28.5, 29.65); say('Bdad', 'Bagus. Ayah percaya kamu.', 29.75, 30.85);
say('Tkid', 'Perut saya dah senyap.', 30.95, 32.1); say('Bkid', 'Esok saya masak, ya?', 32.2, 33.25);
const CH = { hip: 58, lean: .05, head: .03, fF: [40, 0], fB: [26, 0], aF: [.55, .9], aB: [.45, .9] }, BITE = { aF: [.5, 2.0] };
const BELLY = { ...CH, head: .08, aF: [-.5, 1.7], aB: [-.3, 1.5] }, SLUMP = { ...CH, lean: .16, head: .2, aF: [.35, .9], aB: [.25, .9] }, KTALK = { ...CH, aF: [.6, 1.3] }, SULKC = { ...CH, lean: .1, head: .14, aF: [.1, .9], aB: [0, .9] };
const DC = { ...CH, hip: 60, lean: .06, aF: [.35, .9], aB: [.3, .9] }, DPOINT = { ...DC, lean: .14, aF: [1.35, .1] }, DSERVE = { ...DC, lean: .3, aF: [1.2, .3] }, DSOFT = { ...DC, lean: .2, head: .04, aF: [.7, .8] }, DARMS = { ...DC, lean: -.02, aF: [.35, 1.9], aB: [.3, 1.8] }, DDROP = { ...DC, lean: .12, head: .16, aF: [.2, .6] }, DHEART = { ...DC, lean: .12, aF: [.3, 2.0] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x - 24, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
const spoon = top => { g.save(); g.rotate(-.5); seg([[-7, 5], [13, -9]], 5.6, INK); seg([[-7, 5], [13, -9]], 2.6, '#dfe6f7'); g.fillStyle = top ? '#c6cad6' : '#dfe6f7'; ink(2); g.beginPath(); g.ellipse(18, -12, 7.5, 5, -.6, 0, TAU); g.fill(); g.stroke(); g.restore(); };
const seated = t => SIT_AT.findIndex(([a, b]) => t >= a && t < b);
function scenery(p, t) { const top = p === 'T'; C0.forEach((x, i) => place(x, i, top)); signs(t, GROW.T); if (top) towers(t); else dials(t); const s = seated(t);
  C0.forEach((x, i) => { stool(KX[i] - 2, 50 * KS[i][1], top); stool(x + 120, 52, top); if (i !== s) table(p, i, t); }); }
function kidBase(t, look, keys) { const [s, hs] = size(t, GROW.T); const sit = SIT_AT.flatMap(([a, b]) => [[a, .4, CH], [b, .3, STAND]]), all = [...sit, ...keys].sort((a, b) => a[0] - b[0]);
  const o = { x: T.kid(t), s, hs, look, f: 1, ...gait('kid', t, s) }; let po = track(t, STAND, all);
  EAT.concat(look === 'bKid' ? [[17.0, 19.0]] : []).forEach(([a, b]) => { if (t > a && t < b) { const k = .5 - .5 * Math.cos((t - a) * TAU / .6); po = { ...po, aF: mix(po.aF, BITE.aF, k * clamp((b - t) / .2) * clamp((t - a) / .15)) }; } }); o.pose = po; return o; }
function dadBase(t, look, keys) { const sit = [[0, .01, DC], [9.7, .3, STAND], [12.85, .4, DC], [20.5, .3, STAND], [23.6, .4, DC]], all = [...sit, ...keys].sort((a, b) => a[0] - b[0]);
  return { x: T.dad(t), s: 1, look, f: flip(t, [[0, -1], [9.85, 1], [12.75, -1], [20.65, 1], [23.45, -1]], -1), ...gait('dad', t, 1), pose: track(t, DC, all) }; }
const eating = (t, top) => { const s = seated(t); return s >= 0 && (s === 0 ? t < (top ? 9 : 5.2) && t > 1.9 : s === 1 ? t > 13.7 && t < (top ? 20.3 : 19.2) : t > 23.6 && t < 25.4); };
function topScene(t, A) {
  scenery('T', t); const dad = dadBase(t, 'gDad', [[4, .3, DPOINT], [5.4, .4, DARMS], [13.1, .3, DSERVE], [13.8, .3, DC], [15, .35, DSERVE], [16.2, .4, DARMS], [18.4, .25, DPOINT], [19.3, .3, DARMS], [24.5, .3, DSOFT], [28.8, .5, DC], [31.2, .7, DDROP]]);
  dad.mood = last(t, 'smile', [[3.4, 'neutral'], [4, 'angry'], [6.5, 'neutral'], [10, 'neutral'], [13, 'talk'], [13.85, 'smile'], [14.9, 'angry'], [16.2, 'neutral'], [18.5, 'angry'], [20, 'neutral'], [24.6, 'talk'], [25.55, 'neutral'], [28.9, 'shock'], [30.6, 'worry'], [31.4, 'sad']]); dad.lx = .7; dad.ly = last(t, .3, [[10, 0], [13, .3], [31.4, .5]]);
  const kid = kidBase(t, 'gKid', [[3, .3, KTALK], [4.1, .4, CH], [5.7, .4, BELLY], [9, .3, CH], [14, .3, KTALK], [15.4, .5, SLUMP], [25.6, .5, SULKC], [28.5, .4, SULKC], [30.8, .6, { ...BELLY, head: .16 }]]);
  kid.mood = last(t, 'smile', [[3, 'talk'], [3.95, 'neutral'], [4.2, 'worry'], [5.3, 'shock'], [5.8, 'stuff'], [7.5, 'sad'], [10.5, 'neutral'], [13, 'smile'], [13.95, 'talk'], [14.9, 'worry'], [15.75, 'shock'], [16.4, 'sad'], [20.6, 'neutral'], [23.7, 'neutral'], [25.4, 'worry'], [26.5, 'blank'], [28.5, 'tired'], [30.9, 'sad']]);
  kid.lx = last(t, .7, [[6.5, .3], [10, .7], [15.7, .6], [25.4, .3], [28.5, .7], [30.9, .3]]); kid.ly = last(t, .2, [[5.8, .4], [10, 0], [13, .2], [15.8, .7], [17.7, .1], [20.6, .1], [25.5, .4], [28.5, 0], [30.9, .6]]); kid.tears = (t > 6 && t < 9.5) || (t > 16.6 && t < 19.8) || t > 31.3 ? 1 : 0;
  if (eating(t, true)) kid.propTop = () => spoon(true);
  if (t > 15 && t < 16.2) dad.propTop = () => { spoon(true); };
  A.Tdad = person(dad, t); A.Tkid = person(kid, t); const s = seated(t); if (s >= 0) table('T', s, t);
}
function botScene(t, A) {
  scenery('B', t); const dad = dadBase(t, 'bDad', [[5.1, .4, DSOFT], [8.7, .3, DSERVE], [9.4, .25, DC], [13.1, .3, DSERVE], [13.8, .3, DC], [16, .3, DSOFT], [17.4, .4, DC], [24.5, .3, DSOFT], [28.6, .5, DC], [29.8, .4, DSOFT], [31.4, .5, DHEART]]);
  dad.mood = last(t, 'smile', [[3.1, 'neutral'], [5.2, 'talk'], [6.4, 'smile'], [8.5, 'happy'], [9.45, 'talk'], [10.4, 'smile'], [13, 'talk'], [13.85, 'smile'], [16, 'talk'], [17, 'smile'], [19.4, 'happy'], [21, 'smile'], [24.6, 'talk'], [25.55, 'smile'], [28.4, 'happy'], [29.75, 'talk'], [30.85, 'smile'], [32.8, 'happy']]); dad.lx = .7; dad.ly = last(t, .3, [[10, 0], [13, .3]]);
  const kid = kidBase(t, 'bKid', [[3, .3, KTALK], [4.1, .4, CH], [6.0, .4, BELLY], [8.4, .3, KTALK], [14, .3, KTALK], [15, .4, CH], [19.3, .3, BELLY], [25.6, .5, BELLY], [27.6, .4, BELLY], [30.4, .4, CH], [32.1, .4, KTALK], [33.4, .5, CH]]);
  kid.mood = last(t, 'smile', [[3, 'talk'], [3.95, 'worry'], [5.3, 'neutral'], [6.3, 'sleep'], [7.35, 'hope'], [8.5, 'talk'], [9.4, 'happy'], [10.5, 'smile'], [13.95, 'talk'], [14.9, 'neutral'], [16.6, 'hope'], [17.1, 'happy'], [18.6, 'smile'], [19.4, 'talk'], [20.35, 'happy'], [21, 'smile'], [25.7, 'neutral'], [26.2, 'sleep'], [27.25, 'smile'], [27.55, 'talk'], [28.45, 'happy'], [29.8, 'smile'], [30.8, 'hope'], [32.2, 'talk'], [33.25, 'happy']]);
  kid.lx = .7; kid.ly = last(t, .2, [[7.3, 0], [10, 0], [13, .2], [16.5, .1]]);
  if (eating(t, false)) kid.propTop = () => spoon(false);
  A.Bdad = person(dad, t); A.Bkid = person(kid, t); const s = seated(t); if (s >= 0) table('B', s, t);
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
  const hit = top ? STACK.reduce((v, q, i) => v + (t > q ? (1 + i * .6) * Math.exp(-(t - q) * 8) : 0), 0) : 0; g.translate(0, Math.sin(now * 90) * 4 * hit);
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
