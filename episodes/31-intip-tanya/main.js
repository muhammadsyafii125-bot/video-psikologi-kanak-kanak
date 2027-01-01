// Episode 31: Intip vs Tanya (a mother who reads, searches and checks in secret vs one who hands it back and asks). "Journey" style (see episode 04): a boy at 8, 12 and 16 and his mother.
// The same three moments: his diary, a bad day at school, a message on his phone. Top: a padlock "RAHSIA" slams shut between them, bigger and with more chains each time.
// Bottom: she asks, and a door "CERITA" opens wider each time, with more flowers around it.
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
  endTop: ['BILA PRIVASI DICEROBOH,', 'ANAK MAKIN BERAHSIA.'], endBot: ['BILA KITA BERTANYA,', 'ANAK LEBIH BERCERITA.'],
  note: ['Kajian 455 pelajar: pemantauan sembunyi-sembunyi dikaitkan dengan', 'lebih berahsia, manakala bertanya dikaitkan dengan lebih bercerita'], ref: 'Hawk (2016) · Journal of Adolescence',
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
const SIGN = [[-98, 8], [614, 12], [1252, 16]];
function sky(P, t, cam, z) {
  const y0 = P.y0, G = P.G, top = P === PT, C = top ? ['#23273c', '#474b63', '#82849a'] : ['#1f4a86', '#4f9fb8', '#ffe0a8']; const gr = g.createLinearGradient(0, y0, 0, G); gr.addColorStop(0, C[0]); gr.addColorStop(.5, C[1]); gr.addColorStop(1, C[2]); g.fillStyle = gr; g.fillRect(0, y0, W, G - y0 + 40);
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
  gMum: { skin: '#b9bec9', top: '#7d8292', topD: '#646978', leg: '#565b69', legD: '#464a57', arm: '#8b90a0', shoe: '#33363f', sole: '#cfd3dc', scarf: '#5f6474', w: 25, rim: INK },
  gKid: { skin: '#e6e9f0', top: '#c0c5d1', topD: '#9da2b0', leg: '#8d92a1', legD: '#737888', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', hair: '#6f7586', rim: INK },
  bMum: { skin: '#6fa6ff', top: '#e0577f', topD: '#a83a5c', leg: '#1a2146', legD: '#111634', arm: '#f07699', shoe: '#05070f', sole: '#ffffff', scarf: '#3fc1b0', w: 25, rim: '#141a40' },
  bKid: { skin: '#8dbcff', top: '#ffc23d', topD: '#c98a1c', leg: '#25407a', legD: '#182c58', arm: '#7ab0ff', shoe: '#ff5a5f', sole: '#ffffff', hair: '#2a4fc6', rim: '#1c2350' },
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
const KS = [[8, .6, 1.24], [12, .78, 1.1], [16, .97, 1.0]];  // age, body scale, head scale
const quick = q => q < .12 ? q * q / .24 / .94 : q > .9 ? 1 - (1 - q) * (1 - q) / .2 / .94 : (q - .06) / .89;
const C0 = [165, 880, 1525];   // centre of each of the three places
const T = {
  kid: t => track(t, -190, [[0, 1.4, 50], [10, 2.5, 752], [20.8, 2.5, 1402]], quick),
  mum: t => track(t, 282, [[9.9, 2.6, 990], [20.6, 2.3, 1642], [31.1, 2.4, 1900]], quick),
  mumB: t => track(t, 282, [[9.9, 2.6, 990], [20.6, 2.3, 1642], [31.9, 1.1, 1494]], quick),
};
T.kidB = T.kid;
const cross = (f, x) => { let t = 0; while (f(t) < x) t += .01; return t; };
const GROW = { T: [cross(T.kid, 600), cross(T.kid, 1235)] }; GROW.B = GROW.T;   // moments he passes the 12 and 16 signs
const size = (t, G, K = KS) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(K[i][1], K[i + 1][1], q), lerp(K[i][2], K[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; ['kid', 'mum', 'mumB', 'kidB'].forEach(w => { const f = T[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w[0] === 'm' ? 1 : size(t, GROW.T)[0]) * TAU / 136); } PH[w] = a; });
const gait = (w, t, s) => { const f = T[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[w][Math.min(Math.floor(TOTAL * 120), Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys, v = 1) => { for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };

// ---------- props ----------
const FILL = [5.15, 15.5, 29.3], FLOW = [8.75, 19.0, 30.3], HERO = 33.0;   // FILL: the padlock slams down and snaps shut. FLOW: the door appears and swings open. HERO: hearts pour out of it
const BUZZ = 22.5, RUMMAGE = 14.2;
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
const disc = (x, y, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); };
const poly = (pts, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); pts.forEach(q => g.lineTo(...q)); g.closePath(); g.fill(); g.stroke(); };
const rod = (pts, w, c) => { seg(pts, w + 4.5, INK); seg(pts, w, c); };
const word = (s, x, y, z, c) => { g.fillStyle = c; g.font = `800 ${z}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const heart = (x, y, k, c) => { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = c; ink(2.2); g.beginPath(); g.moveTo(0, 13); g.bezierCurveTo(-24, -4, -11, -21, 0, -8); g.bezierCurveTo(11, -21, 24, -4, 0, 13); g.fill(); g.stroke(); g.restore(); };
const star = (x, y, r, c) => { g.fillStyle = c; ink(1.8); g.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? r * .48 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); };
const flower = (x, y, r, c) => { for (let j = 0; j < 5; j++) { const a = j * TAU / 5 - .3; disc(x + Math.cos(a) * r * .75, y + Math.sin(a) * r * .75, r * .55, c, 1.5); } disc(x, y, r * .45, '#ffe28c', 1.3); };
// what is private to him: a diary, a school bag, a phone
const diary = top => { g.save(); g.rotate(-.12); box(-17, -32, 36, 44, 4, top ? '#8a8fa0' : '#ff8a4c', 2.8); g.fillStyle = 'rgba(10,13,30,.3)'; g.fillRect(-15.5, -30.5, 6, 41); heart(4, -15, .5, top ? '#cfd3dc' : '#fff3da'); box(13, -14, 9, 8, 2, top ? '#cfd3dc' : '#ffd35e', 1.8); g.restore(); };
const diaryOpen = top => { [-1, 1].forEach(d => { poly([[0, -26], [d * 27, -32], [d * 27, 4], [0, 10]], top ? '#8a8fa0' : '#ff8a4c', 2.8); poly([[0, -27], [d * 23, -31], [d * 23, 1], [0, 7]], '#fffdf4', 1.8); for (let j = 0; j < 4; j++) seg([[d * 5, -20 + j * 6], [d * 19, -22.5 + j * 6]], 1.5, '#8a8fa0'); }); };
function bag(top, open) { g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(0, -3, 9, Math.PI, 0); g.stroke(); g.strokeStyle = top ? '#737888' : '#2f6fd6'; g.lineWidth = 3; g.stroke(); box(-24, -2, 48, 52, 12, top ? '#8a8fa0' : '#4a8cf0', 3); if (open) { g.fillStyle = '#23273c'; ink(2.4); g.beginPath(); g.ellipse(0, 4, 20, 7, 0, 0, TAU); g.fill(); g.stroke(); } else seg([[-17, 10], [17, 10]], 2.2, INK); box(-16, 22, 32, 21, 6, top ? '#a4a9b6' : '#ffc94d', 2.4); seg([[-10, 28], [10, 28]], 2, INK); }
const phone = top => { g.save(); g.rotate(.12); glow(0, -14, 34, top ? '200,215,255' : '140,225,255', .5); box(-12, -36, 24, 44, 5, '#141a40', 2.6); g.fillStyle = top ? '#cfd8ee' : '#9fe6ff'; g.beginPath(); g.roundRect(-9, -32, 18, 35, 2); g.fill(); box(-7, -28, 11, 6, 2, '#fff', 1); box(-3, -19, 10, 6, 2, top ? '#8a8fa0' : '#5b9bff', 1); box(-7, -10, 11, 6, 2, '#fff', 1); g.restore(); };
function wall(x0, x1, h, top, c) { box(x0, -h, x1 - x0, h, 4, top ? c[0] : c[1], 3); g.fillStyle = 'rgba(10,13,30,.16)'; g.fillRect(x0 + 2, -46, x1 - x0 - 4, 44); box(x0 - 12, -h - 14, x1 - x0 + 24, 16, 4, top ? '#3f4350' : c[2], 3); }
function place(C, i, top, t) {
  const wood = top ? '#6d7281' : '#b9774a', woodD = top ? '#565b69' : '#8f5632';
  if (i === 0) { // the study corner: a bookshelf and a writing desk
    wall(C - 172, C + 300, 262, top, ['#5b6072', '#f3d3b0', '#7a5bb5']);
    if (!top) glow(C - 45, -196, 80, '255,240,180', .5); box(C - 84, -236, 78, 84, 38, top ? '#a4a9b6' : '#9adcf5', 3); seg([[C - 45, -235], [C - 45, -153]], 3, INK); seg([[C - 83, -190], [C - 7, -190]], 3, INK);
    box(C + 160, -236, 128, 236, 5, woodD, 3); [0, 1, 2, 3].forEach(r => { box(C + 168, -228 + r * 56, 112, 48, 2, top ? '#3f4350' : '#5f3820', 2); for (let q = 0; q < 8; q++) { const h = 28 + rnd(q + r * 9) * 14, x = C + 171 + q * 13.4; if (rnd(q * 3 + r) < .12) continue; box(x, -180 + r * 56 - h, 11.5, h, 1.5, top ? ['#8a8fa0', '#a4a9b6', '#737888'][(q + r) % 3] : ['#ff7a59', '#5b9bff', '#ffc94d', '#4fbf8f', '#b48bff'][(q * 2 + r) % 5], 1.8); } });
    box(C + 26, -228, 92, 58, 3, wood, 2.8); box(C + 32, -222, 80, 46, 1, top ? '#b9bccb' : '#dff3ff', 1.8); poly([[C + 34, -178], [C + 58, -206], [C + 76, -188], [C + 90, -202], [C + 110, -178]], top ? '#8a8fa0' : '#4fbf8f', 1.6); disc(C + 97, -211, 5, top ? '#cfd3dc' : '#ffc94d', 1.4);
  } else if (i === 1) { // outside the school, waiting on the bench
    wall(C - 186, C + 300, 236, top, ['#565b6d', '#ffe3a1', '#d8643f']); [0, 1, 2, 3].forEach(q => { const x = C - 166 + q * 120; box(x, -152, 84, 62, 3, top ? '#8a8fa0' : '#8fd0ee', 2.8); seg([[x + 42, -151], [x + 42, -91]], 2.6, INK); seg([[x + 1, -121], [x + 83, -121]], 2.6, INK); });
    poly([[C - 52, -248], [C + 64, -300], [C + 180, -248]], top ? '#474b5b' : '#d8643f', 3); disc(C + 64, -268, 12, top ? '#b9bccb' : '#fff3da', 2.4); seg([[C + 64, -268], [C + 64, -276]], 2, INK); seg([[C + 64, -268], [C + 69, -266]], 2, INK);
    box(C + 146, -220, 146, 36, 5, top ? '#3f4350' : '#1f5fa8', 3.2); word('SEKOLAH', C + 219, -201, 23, '#fff');
    [C + 166, C + 276].forEach(x => rod([[x, -40], [x, -3]], 5, top ? '#474b5b' : '#3b4a8a')); box(C + 148, -92, 146, 12, 4, wood, 2.6); box(C + 148, -74, 146, 12, 4, wood, 2.6); box(C + 142, -48, 158, 12, 4, wood, 2.8);
    if (!(top && t > 13.95)) { g.save(); g.translate(C + 196, -98); bag(top, false); g.restore(); }
  } else { // his bedroom at night
    wall(C - 186, C + 320, 290, top, ['#4b5062', '#3f6fa8', '#274a7c']);
    box(C + 62, -262, 74, 82, 4, '#141a40', 3); disc(C + 112, -240, 10, top ? '#b9bccb' : '#ffe2a0', 1.6); [[78, -246], [84, -208], [118, -204]].forEach(([x, y]) => star(C + x, y, 3.5, '#fff')); seg([[C + 99, -261], [C + 99, -181]], 3, INK);
    for (let q = 0; q < 11; q++) { const x = C - 176 + q * 49, y = -277 + 9 * Math.sin(q * 1.5) ; if (q) seg([[x - 49, -277 + 9 * Math.sin((q - 1) * 1.5)], [x, y]], 1.8, INK); } for (let q = 0; q < 11; q++) { const x = C - 176 + q * 49, y = -271 + 9 * Math.sin(q * 1.5); if (!top) glow(x, y, 16, '255,214,120', .5); disc(x, y, 4, top ? '#a4a9b6' : ['#ffd35e', '#ff8fa8', '#8fe3c8'][q % 3], 1.5); }
    box(C + 168, -252, 62, 78, 2, top ? '#8a8fa0' : '#ff8a4c', 2.6); disc(C + 199, -216, 17, top ? '#cfd3dc' : '#fff', 2.4); poly([0, 1, 2, 3, 4].map(j => [C + 199 + Math.sin(j * TAU / 5) * 7, -216 - Math.cos(j * TAU / 5) * 7]), INK, 1);
    box(C + 156, -66, 48, 66, 4, wood, 2.8); seg([[C + 158, -36], [C + 202, -36]], 2.2, INK); disc(C + 180, -50, 3, '#ffd35e', 1.4);
    box(C + 300, -112, 14, 112, 4, woodD, 2.8); box(C + 212, -52, 96, 30, 6, top ? '#a4a9b6' : '#8fe3c8', 2.8); box(C + 208, -28, 98, 16, 3, wood, 2.8); box(C + 262, -70, 38, 22, 9, '#fff', 2.6);
    if (t < 22.95) { const b = t > BUZZ ? Math.sin(NOW * 70) * 1.6 : 0; g.save(); g.translate(C + 180 + b, -74); phone(top); g.restore(); if (b) [-1, 1].forEach(d => [0, 1].forEach(j => { g.strokeStyle = top ? '#e6e9f0' : '#9fe6ff'; g.lineWidth = 2.4; g.beginPath(); g.arc(C + 180, -90, 24 + j * 8, d > 0 ? -.5 : Math.PI - .5, d > 0 ? .5 : Math.PI + .5); g.stroke(); })); }
  }
}
// ---------- the symbol. Top: a padlock "RAHSIA" that slams shut, bigger each time. Bottom: a door "CERITA" that opens wider each time ----------
const SX = [162, 868, 1518], LW = [66, 84, 104], LH = [58, 74, 92], DW = [72, 84, 98], DH = [142, 186, 236], OPEN = [.75, 1.0, 1.25];
function chainTo(x0, y0, x1, y1, sag) { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 9), P = k => [lerp(x0, x1, k), lerp(y0, y1, k) + sag * Math.sin(Math.PI * k)]; for (let j = 0; j <= n; j++) { const k = j / n, a = P(k), b = P(Math.min(1, k + .03)), an = Math.atan2(b[1] - a[1], b[0] - a[0] + .001); g.save(); g.translate(...a); g.rotate(an); g.strokeStyle = INK; g.lineWidth = 5.6; g.beginPath(); g.ellipse(0, 0, 6.4, j % 2 ? 1.2 : 4, 0, 0, TAU); g.stroke(); g.strokeStyle = '#b6bbc8'; g.lineWidth = 2.5; g.stroke(); g.restore(); } }
function padlock(i, t) {
  const v = t - FILL[i] + .22; if (v <= 0) return; const w = LW[i], h = LH[i], drop = clamp(v / .22), a = v - .22, r = w * .31, shut = a < .16 ? 0 : clamp((a - .16) / .07), sq = a > 0 ? 1 - .13 * Math.exp(-a * 9) * Math.cos(a * 24) : 1;
  g.save(); g.translate(SX[i], -(1 - drop * drop) * 240); g.scale(2 - sq, sq); g.globalAlpha *= clamp(drop * 3); glow(0, -h * .8, h * 1.7, '255,80,80', .18);
  if (a > 0) [-1, 1].forEach(s => [[.5, .05], [.34, .13]].forEach(([x, y]) => seg([[s * w * .4, 3], [s * w * (.5 + x * clamp(a * 5)), 4 + w * y]], 2.6, '#0a0d1e')));
  const up = (1 - shut) * h * .24, y0 = -h - up, top = y0 - h * .3; [[w * .17 + 5, INK], [w * .17, '#cfd3dc']].forEach(([lw, c]) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'butt'; g.beginPath(); g.moveTo(-r, -h + 6); g.lineTo(-r, top); g.arc(0, top, r, Math.PI, 0); g.lineTo(r, y0 + 6 + (shut < 1 ? -3 : 0)); g.stroke(); });
  box(-w / 2, -h, w, h, 9 + i * 2, '#7d8292', 3.4); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.roundRect(-w / 2 + 4, -h + 4, w - 8, h * .16, 5); g.fill(); [-1, 1].forEach(s => [-1, 1].forEach(q => disc(s * (w / 2 - 7), -h / 2 + q * (h / 2 - 7), 2.4, '#4b4f5d', 1.2)));
  if (shut) for (let j = 0; j <= i; j++) { const k = soft(clamp((a - .25 - j * .12) / .3)); if (k > 0) { const s = j % 2 ? -1 : 1, yy = j === 2 ? -h * .12 : -h * .92; if (j < 2) chainTo(-s * w * .5, yy, lerp(-s * w * .5, s * w * .5, k), lerp(yy, -h * .1, k), 2); else chainTo(-w * .5, -h - r * .5, lerp(-w * .5, w * .5, k), -h - r * .5, 5); } }
  box(-w * .46, -h * .67, w * .92, h * .36, 4, '#a31f1f', 2.8); word('RAHSIA', 0, -h * .475, w * .215, '#fff'); disc(0, -h * .17, h * .065, INK, 1); g.restore();
}
function door(i, t) {
  const v = t - FLOW[i]; if (v <= 0) return; const w = DW[i], h = DH[i], u = soft(clamp(v / .4)), k = u * (1 + .12 * Math.sin(Math.PI * clamp(v / .6))), o = ease(clamp((v - .4) / .9)), an = OPEN[i] * o + .02 * Math.sin(NOW * 1.4) * o, hw = w / 2, arch = (x, y, a) => { g.beginPath(); g.moveTo(-x, 0); g.lineTo(-x, -y + a); g.ellipse(0, -y + a, x, a, 0, Math.PI, TAU); g.lineTo(x, 0); g.closePath(); };
  g.save(); g.translate(SX[i], 0); g.scale(k, k); glow(0, -h * .5, h * .85, '255,214,120', .3 + .35 * o);
  g.fillStyle = '#e09a2a'; ink(3.4); arch(hw + 10, h + 11, hw * .72 + 8); g.fill(); g.stroke();
  const gr = g.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, '#ffb45e'); gr.addColorStop(.55, '#ffe28c'); gr.addColorStop(1, '#fff6d2'); g.fillStyle = gr; arch(hw, h, hw * .72); g.fill(); g.stroke();
  g.save(); arch(hw, h, hw * .72); g.clip(); disc(hw * .2, -h * .42, w * .17, '#fff6d2', 1.6); g.fillStyle = '#6cc48f'; ink(2); g.beginPath(); g.ellipse(hw * .5, 2, w * .62, h * .2, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#4fae7c'; g.beginPath(); g.ellipse(-hw * .5, 6, w * .5, h * .15, 0, 0, TAU); g.fill(); g.stroke(); g.restore();
  // the leaf swings on its left hinge
  const c = Math.cos(an), s = Math.sin(an) * w * .16; g.save(); g.transform(c, s / w * .9, 0, 1, -hw * (1 - c), s * .45); g.fillStyle = '#e2604a'; ink(3); arch(hw, h, hw * .72); g.fill(); g.stroke(); g.fillStyle = '#f0806a'; [[-hw + 9, -h * .7, h * .28], [-hw + 9, -h * .36, h * .29]].forEach(([x, y, hh]) => { ink(2.2); g.beginPath(); g.roundRect(x, y, w - 18, hh, 4); g.fill(); g.stroke(); }); disc(hw - 9, -h * .4, 4.5, '#ffd35e', 2); heart(0, -h * .82, w * .0075, '#ffd35e'); g.restore();
  const n = [7, 11, 15][i]; for (let j = 0; j < n; j++) { const q = clamp((v - .7 - j * .06) / .35); if (q <= 0) continue; const a = Math.PI + (j / (n - 1)) * Math.PI, L = hw * .72 + 8, x = Math.cos(a) * (hw + 6), y = -h - 11 + L + Math.sin(a) * (L - 2) + (Math.abs(Math.cos(a)) > .97 ? 20 : 0); flower(x, y, (6.5 + i * 1.2) * soft(q), ['#ff8fa8', '#fff', '#b48bff'][j % 3]); }
  [-1, 1].forEach(d => [0, 1, 2].slice(0, i + 1).forEach(j => { const q = soft(clamp((v - .9 - j * .1) / .4)); if (q > 0) flower(d * (hw + 7), -h * .5 + j * h * .17, (5.5 + i) * q, ['#ffc94d', '#ff8fa8', '#fff'][j]); }));
  const pw = w * 1.08, ph = [22, 26, 31][i]; box(-pw / 2, -h - 14 - ph, pw, ph, 6, '#fffaf0', 2.8); word('CERITA', 0, -h - 13 - ph / 2, ph * .68, '#c0531a'); g.restore();
}
function rising(t) { // his stories pour out of the open door
  const h = t - HERO; if (h > 0) for (let j = 0; j < 16; j++) { const s = j % 2 ? 1 : -1, p = (h * .36 + rnd(j)) % 1, on = clamp(h * 2 - rnd(j + 9)); g.globalAlpha = on * Math.sin(p * Math.PI); heart(SX[2] + s * (20 + 120 * p * (.4 + .6 * rnd(j + 3))), -DH[2] * .75 - 90 * p, .4 + .35 * rnd(j + 5), ['#ff5a7d', '#ffc94d', '#ff8a4c'][j % 3]); g.globalAlpha = 1; }
  [...FLOW, HERO].forEach((q, i) => { const a = (t - q - .5) / 1.1; if (a <= 0 || a >= 1) return; const n = Math.min(i, 2), x = SX[n], y = -DH[n] * .6; glow(x, y, 130, '255,214,120', .5 * (1 - a)); for (let j = 0; j < 12; j++) { const an = j * TAU / 12 + i, r = 34 + 80 * a; g.globalAlpha = 1 - a; star(x + Math.cos(an) * r, y + Math.sin(an) * r, 6 * (1 - a) + 2, '#ffe28c'); g.globalAlpha = 1; } });
}

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Itu diari saya, ibu.', 1.6, 2.8); say('Bkid', 'Itu diari saya, ibu.', 1.6, 2.8);
say('Tmum', 'Ibu nak baca sekejap.', 3.3, 4.7); say('Bmum', 'Ibu tak buka pun.', 5.0, 6.4);
say('Tkid', 'Itu rahsia saya...', 7.5, 8.55); say('Bmum', 'Nak cerita? Ibu dengar.', 8.65, 9.8);
say('Tkid', 'Hari ini teruk, ibu.', 12.6, 13.7); say('Bkid', 'Hari ini teruk, ibu.', 12.6, 13.7);
say('Tmum', 'Ibu periksa beg dulu.', 14.0, 15.3); say('Bmum', 'Boleh ibu tahu kenapa?', 15.4, 16.7);
say('Tkid', 'Lain kali saya diam.', 17.75, 18.8); say('Bkid', 'Ada kawan ejek saya.', 18.85, 20.1, { dx: -80 });
say('Tkid', 'Itu telefon saya, ibu.', 23.3, 24.5); say('Bkid', 'Itu telefon saya, ibu.', 23.3, 24.5);
say('Tmum', 'Siapa hantar mesej ni?', 24.6, 25.6); say('Bmum', 'Ada mesej masuk tadi.', 25.65, 26.7);
say('Bmum', 'Kamu okey? Ibu ada.', 27.95, 29.2); say('Tkid', 'Tak ada apa-apa, ibu.', 29.5, 30.85);
say('Bkid', 'Ibu, saya nak cerita.', 30.95, 32.3, { dx: -70 });
const KSAD = { ...STAND, lean: .06, head: .14, aF: [.15, .5], aB: [0, .4] }, KTALK = { ...STAND, aF: [.45, .9] }, KDOWN = { ...STAND, lean: .12, head: .2, aF: [.1, .25], aB: [0, .25] };
const KREACH = { ...STAND, lean: .1, aF: [1.15, .3] }, KHOLD = { ...STAND, aF: [.45, 1.15], aB: [.3, 1.2] };
const MHOLD = { ...STAND, aF: [.45, 1.15] }, MREAD = { ...STAND, lean: .05, head: .16, aF: [.5, 1.5], aB: [.4, 1.5] }, MGIVE = { ...STAND, lean: .12, aF: [1.2, .2] }, MTALK = { ...STAND, lean: .06, aF: [.6, .9] }, MPICK = { ...STAND, lean: .2, aF: [.9, .1] }, MBAG = { ...STAND, lean: .08, head: .16, aF: [.55, .75], aB: [.7, .9] }, MKNEE = { ...KNEEL, aF: [.5, .85], aB: [.4, .8] }, MHUG = { ...STAND, lean: .06, aF: [1.05, .3] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x - 24, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
function scenery(p, t) { const top = p === 'T'; C0.forEach((x, i) => place(x, i, top, t)); signs(t, GROW.T); [0, 1, 2].forEach(i => top ? padlock(i, t) : door(i, t)); if (!top) rising(t); }
function make(t, w, look, face, base, keys, K) { const [s, hs] = K ? size(t, GROW.T, K) : [1, 1]; return { x: T[w](t), s, hs, look, f: flip(t, face), ...gait(w, t, s), pose: track(t, base, keys) }; }
const hold = (o, q, k = 1.15) => { o.lockF = 1; o.propTop = () => { g.save(); g.scale(k, k); q(); g.restore(); }; };
function rummage(t) { bag(true, true); const v = t - RUMMAGE; if (v > 0 && v < 3) for (let j = 0; j < 7; j++) { const q = (v - j * .2) / .9; if (q <= 0 || q >= 1) continue; const d = j % 2 ? 1 : -.55; g.save(); g.globalAlpha *= clamp((1 - q) * 4); g.translate(d * (10 + 52 * q), -110 * Math.sin(Math.PI * q * .8) + 4); g.rotate(q * 5 * d); if (j % 3 === 2) { box(-14, -2.5, 28, 5, 1, '#cfd3dc', 1.8); } else { box(-9, -12, 18, 24, 1, '#fffdf4', 2); seg([[-5, -5], [5, -5]], 1.4, '#8a8fa0'); seg([[-5, 1], [5, 1]], 1.4, '#8a8fa0'); } g.restore(); } }
function topScene(t, A) {
  scenery('T', t);
  const mum = make(t, 'mum', 'gMum', [[0, -1], [9.8, 1], [12.6, -1], [13.6, 1], [14.05, -1], [20.5, 1], [23.15, -1], [30.95, 1]], MHOLD, [[2.9, .4, MREAD], [9.3, .4, STAND], [13.6, .3, MPICK], [14.05, .3, MBAG], [20.2, .4, STAND], [22.7, .25, MPICK], [23.1, .3, MREAD]]);
  mum.mood = last(t, 'neutral', [[2.9, 'shock'], [3.3, 'talk'], [4.7, 'neutral'], [9.6, 'neutral'], [14, 'talk'], [15.3, 'neutral'], [22.9, 'shock'], [23.6, 'neutral'], [24.6, 'angry'], [25.6, 'neutral']]); mum.lx = .6; mum.ly = last(t, .1, [[2.9, .6], [9.3, .1], [14.1, .7], [20, .1], [23.1, .6]]);
  const bob = t > RUMMAGE && t < 16.8 ? Math.sin(NOW * 22) * .12 : 0; mum.pose.aB = [mum.pose.aB[0] + bob, mum.pose.aB[1]];
  if (t < 10.6) hold(mum, () => (t > 3.05 && t < 9.4 ? diaryOpen : diary)(true)); else if (t > 13.95 && t < 20.9) hold(mum, () => rummage(t), 1); else if (t > 22.95) hold(mum, () => phone(true));
  const kid = make(t, 'kid', 'gKid', [[0, 1]], STAND, [[1.5, .3, KREACH], [4.6, .5, KSAD], [6, .5, KDOWN], [9.7, .3, STAND], [12.5, .3, KTALK], [14.4, .4, KREACH], [15.5, .4, KSAD], [16.2, .5, KDOWN], [20.6, .3, STAND], [23.2, .3, KREACH], [25.6, .5, KSAD], [30.9, .5, KDOWN]], KS);
  kid.mood = last(t, 'smile', [[1.3, 'shock'], [1.6, 'worry'], [3.2, 'shock'], [5.1, 'sad'], [10.4, 'sad'], [12.6, 'worry'], [14.2, 'shock'], [15.6, 'sad'], [20.6, 'tired'], [23.1, 'shock'], [24.4, 'worry'], [26.3, 'hold'], [28.6, 'sad'], [29.4, 'fake'], [30.9, 'sad']]);
  kid.lx = .7; kid.ly = last(t, 0, [[1.4, -.2], [4.7, .2], [6.3, .4], [7.5, .1], [10, .2], [12.6, -.2], [15.6, .2], [16.8, .7], [17.7, .2], [20, .2], [23.2, -.1], [26.6, .1], [31, .3]]); kid.tears = (t > 6.3 && t < 9) || (t > 16.6 && t < 19.4) || t > 32.5 ? 1 : 0;
  A.Tmum = person(mum, t); A.Tkid = person(kid, t);
}
function botScene(t, A) {
  scenery('B', t);
  const mum = make(t, 'mumB', 'bMum', [[0, -1], [9.85, 1], [12.6, -1], [20.5, 1], [23.15, -1]], MHOLD, [[4.9, .4, MGIVE], [6.5, .3, STAND], [8.3, .4, MKNEE], [9.5, .3, STAND], [15.3, .3, MTALK], [16.8, .3, STAND], [22.7, .25, MPICK], [23.1, .3, MHOLD], [25.6, .3, MGIVE], [26.75, .3, STAND], [27.8, .3, MTALK], [29.3, .4, STAND], [32.7, .4, MHUG]]);
  mum.mood = last(t, 'smile', [[2.9, 'soft'], [5, 'talk'], [6.4, 'smile'], [8.65, 'talk'], [9.8, 'happy'], [10.6, 'smile'], [13.2, 'worry'], [15.4, 'talk'], [16.7, 'soft'], [20.2, 'smile'], [22.9, 'neutral'], [23.6, 'soft'], [25.65, 'talk'], [26.7, 'smile'], [27.95, 'talk'], [29.2, 'soft'], [31.5, 'smile'], [33.2, 'happy']]); mum.lx = .6; mum.ly = last(t, .2, [[8.4, .1], [13, .3], [20.2, .1], [23.2, .1], [33, .1]]);
  if (t < 6.2) hold(mum, () => diary(false)); else if (t > 22.95 && t < 26.55) hold(mum, () => phone(false));
  const kid = make(t, 'kidB', 'bKid', [[0, 1]], STAND, [[1.5, .3, KREACH], [3, .4, STAND], [5.9, .3, KREACH], [6.4, .35, KHOLD], [12.5, .3, KTALK], [14.2, .4, KSAD], [16.7, .4, STAND], [18.7, .3, KTALK], [20.4, .3, STAND], [23.2, .3, KREACH], [24.8, .3, STAND], [26.3, .25, KREACH], [26.75, .3, KHOLD], [30.9, .3, KTALK], [32.6, .4, STAND]], KS);
  kid.mood = last(t, 'smile', [[1.3, 'shock'], [1.6, 'worry'], [6.0, 'hope'], [6.5, 'smile'], [7.5, 'soft'], [8.9, 'happy'], [10.4, 'smile'], [11.6, 'sad'], [12.6, 'worry'], [14.2, 'sad'], [15.9, 'hope'], [17.6, 'soft'], [18.85, 'talk'], [20.1, 'smile'], [23.1, 'shock'], [23.9, 'worry'], [26.3, 'hope'], [27.1, 'smile'], [28, 'soft'], [30.9, 'talk'], [32.3, 'smile'], [33.2, 'happy']]);
  kid.lx = .7; kid.ly = last(t, 0, [[1.4, -.2], [10, 0], [12.6, -.2], [14.3, .3], [15.8, -.2], [20, 0], [23.2, -.1]]);
  if (t > 6.2 && t < 10.9) hold(kid, () => diary(false), 1.3); else if (t > 26.55 && t < 30.9) hold(kid, () => phone(false), 1.1);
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
  B: [A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 90], A => [mid(headC(A.Bmum), headC(A.Bkid), .5), 66]],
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
