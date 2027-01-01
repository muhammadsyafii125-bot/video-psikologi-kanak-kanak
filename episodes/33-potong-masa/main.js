// Episode 33: Potong Cakap vs Beri Masa (a mother who finishes her daughter's sentences vs one who waits). "Journey" style (see episode 04): a girl at 5, 9 and 13.
// The same three moments: a find in the garden, the ice-cream stall, the clinic. Top: scissors "POTONG" cut her unfinished words, bigger each time.
// Bottom: a snail "AMBIL MASA" whose shell grows and gains colours until every word comes out.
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
  endTop: ['BILA CAKAP DIPOTONG,', 'ANAK BELAJAR DIAM.'], endBot: ['BILA DIBERI MASA,', 'ANAK BERANI BERCERITA.'],
  note: ['Kajian 24 kanak-kanak prasekolah: ibu lebih kerap memotong', 'cakap anak ketika pertuturan anak tersekat-sekat'], ref: 'Meyers dll. (1985) · Journal of Speech, Language, and Hearing Research',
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
const SIGN = [[-98, 5], [614, 9], [1252, 13]];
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
  gKid: { skin: '#e6e9f0', top: '#c0c5d1', topD: '#9da2b0', leg: '#8d92a1', legD: '#737888', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', tail: 1, hair: '#6f7586', rim: INK },
  gMan: { skin: '#a9aebb', top: '#6d7281', topD: '#565b69', leg: '#565b69', legD: '#464a57', arm: '#7d8292', shoe: '#33363f', sole: '#cfd3dc', hair: '#3f4350', w: 26, rim: INK },
  gDoc: { skin: '#b3b8c4', top: '#dde1ea', topD: '#b9bec9', leg: '#565b69', legD: '#464a57', arm: '#e9ecf2', shoe: '#33363f', sole: '#cfd3dc', hair: '#4b4f5d', specs: 1, w: 26, rim: INK },
  bMum: { skin: '#6fa6ff', top: '#1fa88f', topD: '#14796a', leg: '#1a2146', legD: '#111634', arm: '#35c4a8', shoe: '#05070f', sole: '#ffffff', scarf: '#ff8fa8', w: 25, rim: '#141a40' },
  bKid: { skin: '#8dbcff', top: '#ff7a59', topD: '#c44f32', leg: '#25407a', legD: '#182c58', arm: '#7ab0ff', shoe: '#ffd35e', sole: '#ffffff', tail: 1, hair: '#2a4fc6', rim: '#1c2350' },
  bMan: { skin: '#7fb0ff', top: '#ff5a7f', topD: '#c23a5c', leg: '#1a2146', legD: '#111634', arm: '#ff86a0', shoe: '#05070f', sole: '#ffffff', hair: '#16235e', w: 26, rim: '#141a40' },
  bDoc: { skin: '#79acff', top: '#ffffff', topD: '#cfe0f5', leg: '#1a2146', legD: '#111634', arm: '#f4f8ff', shoe: '#05070f', sole: '#ffffff', hair: '#16235e', specs: 1, w: 26, rim: '#141a40' },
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
  const blink = (t % 3.1) < .11 && !['happy', 'cry', 'sleep', 'laugh'].includes(m);
  if (m === 'happy' || m === 'laugh') { arc(L[0], 1, 5, Math.PI + .2, -.2); arc(R[0], 1, 5, Math.PI + .2, -.2); g.fillStyle = 'rgba(255,120,150,.35)'; [[-3, 8], [22, 8]].forEach(p => { g.beginPath(); g.ellipse(...p, 4, 2.6, 0, 0, TAU); g.fill(); }); }
  else if (m === 'sleep') { arc(L[0], -3, 6, .25, Math.PI - .25); arc(R[0], -3, 6, .25, Math.PI - .25); g.fillStyle = 'rgba(255,120,150,.35)'; [[-3, 9], [22, 9]].forEach(p => { g.beginPath(); g.ellipse(...p, 4, 2.6, 0, 0, TAU); g.fill(); }); }
  else if (m === 'cry') { ln(-2, -4, 6, 0); ln(6, 0, -2, 3); ln(22, -4, 14, 0); ln(14, 0, 22, 3); }
  else if (blink) { ln(L[0] - 5, 0, L[0] + 5, 0); ln(R[0] - 5, 0, R[0] + 5, 0); }
  else { const lid = m === 'tired' || m === 'sad' || m === 'blank' ? g._skin : 0; const k = m === 'shock' ? 1.2 : m === 'hope' ? 1.14 : 1; eye(L, 6.6 * k, 8 * k, lid); eye(R, 6.2 * k, 7.6 * k, lid); if (lid) { ln(L[0] - 6, m === 'tired' ? -2 : -5, L[0] + 6, m === 'tired' ? -2 : -5, 2.2); ln(R[0] - 6, m === 'tired' ? -2 : -5, R[0] + 6, m === 'tired' ? -2 : -5, 2.2); } }
  if (m === 'angry') { ln(-5, -14, 7, -9, 3.6); ln(24, -14, 13, -9, 3.6); } else if (['sad', 'cry', 'tired', 'worry', 'hold', 'fake', 'soft'].includes(m)) { ln(-5, -10, 5, -14, 3); ln(24, -10, 15, -14, 3); } else if (m === 'shock') { ln(-4, -16, 5, -17, 3); ln(14, -17, 22, -16, 3); } else { ln(-4, -13, 6, -13.5, 2.6); ln(13, -13.5, 22, -13, 2.6); }
  const mo = .5 + .5 * Math.sin(t * 13);
  if (m === 'laugh') { g.fillStyle = '#5b2036'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(1, 8); g.lineTo(20, 8); g.quadraticCurveTo(19, 17 + 5 * mo, 10.5, 18 + 5 * mo); g.quadraticCurveTo(2, 17 + 5 * mo, 1, 8); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(3.5, 9, 14, 3); }
  else if (m === 'cry') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(10, 15, 6.5, 5 + 2.5 * mo, 0, 0, TAU); g.fill(); } else if (m === 'angry') { g.fillStyle = '#5b2036'; g.beginPath(); g.ellipse(11, 15, 5.5, 2 + 3 * mo, 0, 0, TAU); g.fill(); }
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
const KS = [[5, .56, 1.28], [9, .73, 1.13], [13, .9, 1.03]];  // age, body scale, head scale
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
const FILL = [5.15, 15.5, 29.3], FLOW = [8.75, 19.0, 30.3], HERO = 33.0;   // FILL: the scissors rise and cut the unfinished words. FLOW: the snail appears. HERO: its shell lets every word out
const CUT = .62, NOTE = ['SAYA...', 'NAK...', 'SAKIT...'];   // seconds after FILL when the blades close
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
const disc = (x, y, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); };
const poly = (pts, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); pts.forEach(q => g.lineTo(...q)); g.closePath(); g.fill(); g.stroke(); };
const rod = (pts, w, c) => { seg(pts, w + 4.5, INK); seg(pts, w, c); };
const word = (s, x, y, z, c) => { g.fillStyle = c; g.font = `800 ${z}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const heart = (x, y, k, c) => { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = c; ink(2.2); g.beginPath(); g.moveTo(0, 13); g.bezierCurveTo(-24, -4, -11, -21, 0, -8); g.bezierCurveTo(11, -21, 24, -4, 0, 13); g.fill(); g.stroke(); g.restore(); };
const star = (x, y, r, c) => { g.fillStyle = c; ink(1.8); g.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? r * .48 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); };
const flower = (x, y, r, c) => { for (let j = 0; j < 5; j++) { const a = j * TAU / 5 - .3; disc(x + Math.cos(a) * r * .75, y + Math.sin(a) * r * .75, r * .55, c, 1.5); } disc(x, y, r * .45, '#ffe28c', 1.3); };
const cone = top => { g.save(); g.rotate(.06); poly([[-9, -6], [9, -6], [0, 20]], top ? '#8a8fa0' : '#e0a35a', 2.4); disc(0, -13, 11, top ? '#6b5f60' : '#fffdf4', 2.6); if (!top) { disc(0, -25, 4, '#ff5a5f', 1.8); [[-5, -14], [4, -17], [3, -9]].forEach(q => disc(...q, 1.3, '#36c08e', .5)); } g.restore(); };
function wall(x0, x1, h, top, c) { box(x0, -h, x1 - x0, h, 4, top ? c[0] : c[1], 3); g.fillStyle = 'rgba(10,13,30,.16)'; g.fillRect(x0 + 2, -46, x1 - x0 - 4, 44); box(x0 - 12, -h - 14, x1 - x0 + 24, 16, 4, top ? '#3f4350' : c[2], 3); }
// a snail, used for the one in the garden and for the symbol. cols: shell rings from outside in
function snailBody(k, skin, dark, cols, glee, blink) {
  g.save(); g.scale(k, k); const st = Math.sin(NOW * 1.8) * 2.5;
  g.fillStyle = skin; ink(3); g.beginPath(); g.moveTo(44, 0); g.quadraticCurveTo(26, -17, 2, -15); g.quadraticCurveTo(-22, -14, -25, -32); g.quadraticCurveTo(-27, -51, -42, -51); g.quadraticCurveTo(-59, -50, -57, -31); g.quadraticCurveTo(-54, -3, -32, 0); g.closePath(); g.fill(); g.stroke();
  [[-50, -50, -58 + st, -72], [-38, -51, -34 + st, -74]].forEach(([a, b, x, y]) => { rod([[a, b], [x, y]], 3.6, skin); disc(x, y - 2, 6.6, '#fff', 2.2); if (glee || blink) { g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 1, 3.4, Math.PI + .2, -.2); g.stroke(); } else { disc(x - 1.5, y - 2, 2.9, INK, .1); } });
  if (glee) { g.fillStyle = '#5b2036'; ink(2); g.beginPath(); g.arc(-46, -35, 6, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); } else { g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.arc(-46, -36, 5, .2, Math.PI - .2); g.stroke(); } g.fillStyle = 'rgba(255,110,110,.4)'; g.beginPath(); g.ellipse(-36, -35, 3.6, 2.6, 0, 0, TAU); g.fill();
  disc(8, -40, 33, cols[0], 3.2); const n = cols.length; for (let j = 1; j < n; j++) disc(8 + j * 1.5, -40 + j * 1.2, 33 * (1 - j / n), cols[j], 1.8);
  g.strokeStyle = dark; g.lineWidth = 3; g.beginPath(); for (let a = 0; a < 15; a += .25) { const r = 2 + a * 1.95; g.lineTo(9 + Math.cos(a + .6) * r, -39 + Math.sin(a + .6) * r); } g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-5, -58, 9, 5, -.6, 0, TAU); g.fill(); g.restore();
}
const pot = (x, top, c) => { [-9, 0, 9].forEach((d, j) => { seg([[x + d * .4, -30], [x + d, -52 - (j % 2) * 9]], 3, top ? '#565b69' : '#2f9a5f'); flower(x + d, -56 - (j % 2) * 9, 7, top ? '#a4a9b6' : c); }); poly([[x - 17, -32], [x + 17, -32], [x + 12, 0], [x - 12, 0]], top ? '#6d7281' : '#d9703f', 2.6); box(x - 20, -37, 40, 9, 3, top ? '#7d8292' : '#ee8a55', 2.4); };
function place(C, i, top, t) {
  const leaf = top ? '#565b69' : '#2f9a5f', leaf2 = top ? '#666b7b' : '#45b874';
  if (i === 0) { // the garden: a tree, a low brick wall, and a big snail on it
    rod([[C - 200, 0], [C - 196, -170]], 18, top ? '#565b69' : '#8f5632'); [[-236, -196, 38], [-164, -196, 36], [-200, -232, 46]].forEach(([x, y, r], j) => disc(C + x, y, r, j % 2 ? leaf : leaf2, 3)); [[-226, -206], [-178, -222], [-198, -250], [-158, -190]].forEach(([x, y]) => disc(C + x, y, 8, top ? '#8a8fa0' : '#ff7a59', 2));
    for (let q = 0; q < 6; q++) poly([[C - 110 + q * 42, 0], [C - 110 + q * 42, -74], [C - 95 + q * 42, -88], [C - 80 + q * 42, -74], [C - 80 + q * 42, 0]], top ? '#747a8a' : '#eaf2ff', 2.6);
    box(C - 122, -56, 262, 9, 3, top ? '#646978' : '#c8d8f5', 2.2);
    box(C + 136, -112, 206, 112, 3, top ? '#5b6072' : '#c96a4a', 3); for (let r = 0; r < 5; r++) for (let q = 0; q < 6; q++) { const x = C + 142 + q * 36 - (r % 2) * 14; if (x < C + 139 || x > C + 312) continue; g.fillStyle = top ? (q + r) % 3 ? '#686d7e' : '#737888' : (q + r) % 3 ? '#dc805c' : '#e99a72'; g.beginPath(); g.roundRect(x, -106 + r * 21, 32, 17, 2); g.fill(); } box(C + 128, -124, 222, 14, 4, top ? '#3f4350' : '#f0c9a0', 3);
    const sx = C + 262 - t * 2.4; g.save(); g.translate(sx, -124); snailBody(.72, top ? '#a4a9b6' : '#ffdf9e', INK, top ? ['#7d8292', '#8a8fa0'] : ['#ff8a4c', '#ffc94d'], 0, NOW % 3.7 < .13); g.restore();
    pot(C + 160, top, '#ff8fb0'); pot(C + 318, top, '#ffd35e');
  } else if (i === 1) { // the ice-cream stall
    rod([[C - 190, 0], [C - 190, -240]], 5, top ? '#8a8fa0' : '#fff'); box(C - 242, -304, 104, 66, 8, top ? '#3f4350' : '#1f5fa8', 3.2); word('AISKRIM', C - 190, -281, 19, '#fff'); word('SEJUK', C - 190, -258, 15, top ? '#cfd3dc' : '#ffe28c');
    for (let q = 0; q < 4; q++) { const x = C - 84 + q * 44; seg([[x, -262 + 9 * Math.sin(q * 1.1 + .5)], [x + 44, -262 + 9 * Math.sin((q + 1) * 1.1 + .5)]], 2, top ? '#8a8fa0' : '#fff'); poly([[x + 8, -258], [x + 32, -258], [x + 20, -234]], top ? '#6d7281' : ['#ff7a59', '#ffd35e', '#36c08e', '#b48bff'][q], 2); }
    const x0 = C + 150, w = 192; box(x0, -232, w, 232, 4, top ? '#5b6072' : '#fff0d8', 3); g.fillStyle = top ? '#3a3e4c' : '#7ad0e0'; ink(2.6); g.beginPath(); g.rect(x0 + 12, -196, w - 24, 104); g.fill(); g.stroke();
    g.save(); g.beginPath(); g.rect(x0 + 13, -195, w - 26, 102); g.clip(); const m = top ? last(t, 'smile', [[12.6, 'neutral'], [14.4, 'worry'], [16, 'neutral']]) : last(t, 'smile', [[13, 'soft'], [18.9, 'happy']]); person({ x: C + 250, y: 62, s: .96, f: -1, look: top ? 'gMan' : 'bMan', pose: { ...STAND, aF: [.2, .3] }, mood: m, lx: .7, ly: .35 }, t); g.restore();
    box(x0 - 8, -96, w + 16, 14, 4, top ? '#7d8292' : '#ffb84d', 3); [0, 1, 2].forEach(q => { const x = x0 + 50 + q * 46, c = top ? ['#a4a9b6', '#6b5f60', '#8a8fa0'][q] : ['#fffdf4', '#8a5a3c', '#ff9fc0'][q]; disc(x, -52, 14, c, 2.4); poly([[x - 12, -46], [x + 12, -46], [x, -12]], top ? '#737888' : '#e0a35a', 2.4); });
    for (let q = 0; q < 6; q++) { g.fillStyle = top ? (q % 2 ? '#8a8fa0' : '#6d7281') : (q % 2 ? '#fff' : '#ff5a7f'); ink(2.6); g.beginPath(); g.moveTo(x0 - 12 + q * 36, -250); g.lineTo(x0 + 24 + q * 36, -250); g.lineTo(x0 + 24 + q * 36, -206); g.arc(x0 + 6 + q * 36, -206, 18, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); }
  } else { // the clinic
    wall(C - 186, C + 350, 290, top, ['#5b6072', '#a9ded6', '#2f8f86']); g.fillStyle = top ? '#4f5464' : '#8accc3'; g.fillRect(C - 184, -96, 532, 94); seg([[C - 184, -96], [C + 348, -96]], 3, INK);
    box(C - 34, -262, 74, 92, 4, '#fff', 2.8); ['A', 'N A', 'K K U'].forEach((s, j) => word(s, C + 3, -241 + j * 26, 25 - j * 6, top ? '#565b69' : '#1a2146'));
    box(C - 172, -272, 126, 38, 6, top ? '#3f4350' : '#1f7f76', 3); word('KLINIK', C - 109, -252, 22, '#fff');
    box(C + 166, -262, 160, 96, 5, top ? '#8a8fa0' : '#cfeaff', 3); seg([[C + 246, -260], [C + 246, -168]], 4, top ? '#565b69' : '#fff'); disc(C + 206, -222, 13, top ? '#b9bccb' : '#ffe28c', 2);
    box(C + 70, -212, 54, 54, 8, '#fff', 2.8); g.fillStyle = top ? '#737888' : '#ff5a5f'; g.fillRect(C + 91, -204, 12, 38); g.fillRect(C + 78, -191, 38, 12);
  }
}
function desk(C, top) { box(C + 164, -82, 176, 14, 4, top ? '#7d8292' : '#ffd9a0', 3); box(C + 174, -70, 156, 70, 3, top ? '#646978' : '#e0a35a', 3); box(C + 186, -60, 132, 24, 3, top ? '#737888' : '#f0bd7c', 2); disc(C + 252, -48, 3.4, INK, .5); box(C + 292, -104, 24, 22, 4, top ? '#a4a9b6' : '#ff7a59', 2.4); [[298, -120], [305, -126], [311, -118]].forEach(([x, y], j) => seg([[C + x + 1, -104], [C + x, y]], 3.4, top ? '#cfd3dc' : ['#5b9bff', '#ffd35e', '#36c08e'][j])); box(C + 172, -89, 40, 7, 2, '#fff', 2); }
// ---------- the symbol. Top: scissors "POTONG" that cut an unfinished speech bubble, bigger each time. Bottom: a snail "AMBIL MASA" whose shell grows and fills with colour ----------
const SX = [162, 868, 1518], SB = [162, 868, 1608], SK = [.8, 1, 1.24], LK = [.82, 1.06, 1.3];
function scissors(i, t) {
  const a = t - FILL[i]; if (a <= 0) return; const k = SK[i], up = 1 - Math.exp(-a * 9) * Math.cos(a * 15), v = a - CUT;
  const snap = v < 0 ? soft(clamp(a / .4)) * .46 - .44 * clamp((v + .09) / .09) : .02 + .2 * Math.max(0, Math.sin(NOW * 2.6)) * clamp(v - .9);
  g.save(); g.translate(SX[i], 0); glow(0, -70 * k, 120 * k, '255,80,80', .16); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 2, 44 * k, 5 * k, 0, 0, TAU); g.fill(); g.scale(k, k * up);
  // the unfinished words, whole until the blades close, then in two halves on the ground
  const tear = [-15, -7, -11, 2, -4, 9, 3, 15], by = -148;
  [-1, 1].forEach(d => { const q = clamp(v / .75), fx = d * (q > 0 ? 6 + 46 * soft(q) : 0), fy = q > 0 ? q * q * 118 : 0, hop = soft(clamp(a / .3)); g.save(); g.translate(fx, by + fy); g.rotate(d * .5 * soft(q)); g.scale(hop, hop); g.beginPath(); g.moveTo(d * 80, -40); for (let j = 0; j < 8; j++) g.lineTo((j % 2 ? 4 : -4) * (v > 0 ? 1 : 0) + (v > 0 ? 0 : -d * .6), -40 + j * 80 / 7); g.lineTo(d * 80, 40); g.closePath(); g.clip();
    g.fillStyle = '#f5f8ff'; ink(3); g.beginPath(); g.roundRect(-52, -20, 104, 38, 11); g.fill(); g.stroke(); word(NOTE[i], 0, 1, 23, '#7a2230'); if (v > 0) { g.strokeStyle = INK; g.lineWidth = 3.4; g.beginPath(); for (let j = 0; j < 8; j++) { const y = -40 + j * 80 / 7; if (Math.abs(y) < 21) g.lineTo(j % 2 ? 4 : -4, y); } g.stroke(); } g.restore(); });
  // two crossed halves turning on one screw
  [-1, 1].forEach(d => { g.save(); g.translate(0, -62); g.rotate(d * (snap * .62 + .02)); const c = d < 0 ? '#aeb4c2' : '#d5dae6';
    g.strokeStyle = INK; g.lineWidth = 15; g.beginPath(); g.ellipse(-d * 20, 40, 14, 18, d * .3, 0, TAU); g.stroke(); seg([[0, 0], [-d * 11, 24]], 15, INK); g.strokeStyle = '#c22f35'; g.lineWidth = 9; g.beginPath(); g.ellipse(-d * 20, 40, 14, 18, d * .3, 0, TAU); g.stroke(); seg([[0, 2], [-d * 11, 24]], 9, '#c22f35');
    g.fillStyle = c; ink(3); g.beginPath(); g.moveTo(-d * 7, 8); g.lineTo(-d * 4, -40); g.lineTo(d * 2, -86); g.quadraticCurveTo(d * 13, -48, d * 10, 8); g.closePath(); g.fill(); g.stroke(); seg([[d * 3, -66], [d * 5, -8]], 1.6, 'rgba(255,255,255,.8)'); g.restore(); });
  disc(0, -62, 6, '#3f4350', 2.6); if (Math.abs(v - .05) < .13) { g.globalAlpha = 1 - Math.abs(v - .05) / .13; for (let j = 0; j < 8; j++) { const an = j * TAU / 8 + .2; seg([[Math.cos(an) * 26, by + Math.sin(an) * 20], [Math.cos(an) * 52, by + Math.sin(an) * 42]], 4, '#ffb0b0'); } g.globalAlpha = 1; }
  const q = soft(clamp((a - .25) / .3)); g.save(); g.scale(q, q); box(-46, -16, 92, 25, 5, '#a31f1f', 2.8); word('POTONG', 0, -2.5, 18, '#fff'); g.restore(); g.restore();
}
function snail(i, t) {
  const v = t - FLOW[i]; if (v <= 0) return; const u = soft(clamp(v / .45)), k = LK[i] * u * (1 + .14 * Math.sin(Math.PI * clamp(v / .7))), glee = i === 2 && t > HERO - .1, hum = glee ? 1 + .03 * Math.sin(NOW * 11) * clamp((HERO + 3 - t) / .6) : 1;
  const cols = [['#ff9f5a', '#ffd35e'], ['#ff8a4c', '#ffd35e', '#5fd0a8'], ['#ff6f7d', '#ffb545', '#ffe28c', '#5fd0a8', '#5b9bff']][i];
  g.save(); g.translate(SB[i] + 4, 0); glow(0, -44 * k, 110 * k, '255,214,120', .45 + (glee ? .2 : 0)); g.save(); g.scale(hum, 2 - hum); snailBody(k, '#ffe3a1', '#7a3a10', cols, glee, (NOW + i) % 3.6 < .12); g.restore();
  const q = soft(clamp((v - .5) / .35)), pw = [72, 92, 118][i]; if (q > 0) { g.scale(q, q); box(-pw / 2, -pw * .07, pw, pw * .22, 5, '#fffaf0', 2.6); word('AMBIL MASA', 0, pw * .045, pw * .142, '#c0531a'); } g.restore();
}
function talkPuff(x, y, k, c, n) { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = c; ink(2.4); g.beginPath(); g.roundRect(-21, -15, 42, 27, 9); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-8, 11); g.lineTo(-10, 21); g.lineTo(3, 11); g.fill(); g.stroke(); g.fillStyle = c; g.fillRect(-7, 7, 9, 4); if (n % 3 === 0) heart(0, 0, .52, '#ff5a7f'); else if (n % 3 === 1) star(0, -1, 9, '#fff'); else [-9, 0, 9].forEach(d => disc(d, -1, 2.6, '#fff', 1)); g.restore(); }
function rising(t) { // every word gets out: rings and a stream of speech bubbles from the shell
  const h = t - HERO, x0 = SB[2] + 14, y0 = -46 * LK[2]; if (h > 0) { for (let j = 0; j < 3; j++) { const q = h * .8 - j * .22; if (q > 0 && q < 1) { g.globalAlpha = .7 * (1 - q); g.strokeStyle = '#ffe28c'; g.lineWidth = 5 * (1 - q) + 1; g.beginPath(); g.arc(x0, y0, 46 + 110 * q, 0, TAU); g.stroke(); g.globalAlpha = 1; } }
    for (let j = 0; j < 13; j++) { const p = (h * .3 + rnd(j)) % 1, on = clamp(h * 2 - rnd(j + 9)), s = j % 2 ? 1 : -1; g.globalAlpha = on * clamp(Math.sin(p * Math.PI) * 1.8); talkPuff(x0 - 60 * p + s * (16 + 150 * p * (.3 + .7 * rnd(j + 3))), y0 - 40 - 190 * p, .5 + .4 * rnd(j + 5), ['#ff8a4c', '#5b9bff', '#36c08e', '#ffc94d', '#b48bff'][j % 5], j); g.globalAlpha = 1; } }
  FLOW.forEach((q, n) => { const a = (t - q - .2) / 1.1; if (a <= 0 || a >= 1) return; const x = SB[n], y = -50 * LK[n]; glow(x, y, 130, '255,214,120', .5 * (1 - a)); for (let j = 0; j < 12; j++) { const an = j * TAU / 12 + n, r = 34 + 80 * a; g.globalAlpha = 1 - a; star(x + Math.cos(an) * r, y + Math.sin(an) * r, 6 * (1 - a) + 2, '#ffe28c'); g.globalAlpha = 1; } });
}

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Ibu, saya... nampak...', 1.6, 3.15); say('Bkid', 'Ibu, saya... nampak...', 1.6, 3.15);
say('Tmum', 'Nampak apa? Cepatlah!', 3.2, 4.8); say('Bmum', 'Cakaplah, ibu tunggu.', 5.0, 6.4);
say('Tkid', 'Tak apalah, ibu.', 7.5, 8.55); say('Bkid', 'Nampak... siput besar!', 8.65, 9.8);
say('Tkid', 'Saya nak... nak...', 12.6, 13.85); say('Bkid', 'Saya nak... nak...', 12.6, 13.85);
say('Tmum', 'Dia nak coklat!', 13.9, 15.3); say('Bmum', 'Ambil masa, sayang.', 15.4, 16.7);
say('Tkid', 'Saya nak kelapa...', 17.75, 18.8); say('Bkid', 'Nak... aiskrim kelapa!', 18.85, 20.1);
say('Tkid', 'Doktor, sakit... di...', 23.3, 24.45); say('Bkid', 'Doktor, sakit... di...', 23.3, 24.45);
say('Tmum', 'Dia sakit perut, doktor.', 24.5, 25.6); say('Bmum', 'Tak apa. Perlahan-lahan.', 25.65, 26.7);
say('Bdoc', 'Doktor pun boleh tunggu.', 27.95, 29.2); say('Tkid', 'Bukan perut...', 29.5, 30.85);
say('Bkid', 'Sakit... kepala, sejak semalam.', 30.95, 32.5);
const KSAD = { ...STAND, lean: .06, head: .14, aF: [.15, .5], aB: [0, .4] }, KDOWN = { ...STAND, lean: .12, head: .2, aF: [.1, .25], aB: [0, .25] };
const KTRY = { ...STAND, lean: .04, aF: [.55, 1.1], aB: [.3, .9] }, KPOINT = { ...STAND, lean: .05, aF: [1.5, .1] }, KHOLD = { ...STAND, aF: [.45, 1.15], aB: [.1, .4] }, KHEAD = { ...STAND, lean: .03, aF: [.35, 1.0], aB: [.2, .7] };
const MWAIT = { ...KNEEL, aF: [.5, .85], aB: [.4, .8] }, MTALK = { ...STAND, lean: .06, aF: [.6, .9] }, MHUG = { ...STAND, lean: .06, aF: [1.05, .3] }, MRUSH = { ...STAND, lean: .12, aF: [1.1, .6], aB: [-.5, 1.3] }, MWATCH = { ...STAND, lean: .03, head: .14, aF: [.55, 1.75], aB: [-.05, .2] }, MSPEAK = { ...STAND, lean: .05, aF: [1.0, .5], aB: [-.1, .3] }, MGIVE = { ...STAND, lean: .12, aF: [1.2, .2] }, MLOW = { ...STAND, lean: .2, head: .08, aF: [.35, .6], aB: [.2, .6] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x - 24, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
function scenery(p, t, A) {
  const top = p === 'T'; C0.forEach((x, i) => place(x, i, top, t)); signs(t, GROW.T);
  const m = top ? last(t, 'smile', [[23.3, 'neutral'], [24.9, 'talk'], [26, 'neutral'], [29.6, 'worry']]) : last(t, 'smile', [[23.4, 'soft'], [27.95, 'talk'], [29.2, 'smile'], [32.6, 'happy']]);
  A[p + 'doc'] = person({ x: C0[2] + 250, s: .98, f: -1, look: top ? 'gDoc' : 'bDoc', pose: { ...STAND, hip: 84, lean: .05, aF: [.5, 1.1], aB: [.4, 1.0] }, mood: m, lx: .7, ly: .3 }, t); desk(C0[2], top);
  [0, 1, 2].forEach(i => top ? scissors(i, t) : snail(i, t)); if (!top) rising(t);
}
function make(t, w, look, face, base, keys, K) { const [s, hs] = K ? size(t, GROW.T, K) : [1, 1]; return { x: T[w](t), s, hs, look, f: flip(t, face), ...gait(w, t, s), pose: track(t, base, keys) }; }
const hold = (o, q, k = 1.15) => { o.lockF = 1; o.propTop = () => { g.save(); g.scale(k, k); q(); g.restore(); }; };
function topScene(t, A) {
  scenery('T', t, A);
  const mum = make(t, 'mum', 'gMum', [[0, -1], [9.8, 1], [12.6, -1], [13.7, 1], [18.2, -1], [20.5, 1], [23.15, -1], [24.3, 1], [28.2, -1], [30.95, 1]], STAND, [[1.9, .4, MWATCH], [3.1, .25, MRUSH], [6.2, .5, MWATCH], [9.3, .4, STAND], [13.7, .3, MSPEAK], [16.4, .5, MWATCH], [18.5, .3, MGIVE], [19.5, .4, STAND], [24.3, .25, MSPEAK], [27.6, .5, MWATCH], [30.6, .4, STAND]]);
  mum.mood = last(t, 'neutral', [[3.1, 'angry'], [4.9, 'tired'], [10, 'neutral'], [13.8, 'talk'], [15.3, 'neutral'], [24.4, 'talk'], [25.7, 'neutral'], [28, 'tired'], [30.8, 'neutral']]); mum.lx = .6; mum.ly = last(t, .3, [[9.3, .1], [13, .3], [13.7, .1], [18.3, .3], [20, .1], [23.1, .2], [24.3, .1], [28.2, .3]]);
  const kid = make(t, 'kid', 'gKid', [[0, 1]], STAND, [[1.4, .3, KTRY], [4.6, .5, KSAD], [6, .5, KDOWN], [9.7, .3, STAND], [12.5, .3, KTRY], [15.2, .4, KSAD], [16.2, .5, KDOWN], [18.9, .3, KHOLD], [20.6, .3, KHOLD], [22.7, .3, STAND], [23.2, .3, KTRY], [25.6, .5, KSAD], [30.9, .5, KDOWN]], KS);
  kid.mood = last(t, 'smile', [[1.4, 'worry'], [3.3, 'shock'], [5.1, 'sad'], [10.4, 'sad'], [12.5, 'worry'], [14.0, 'shock'], [15.3, 'sad'], [20.6, 'tired'], [23.2, 'worry'], [24.6, 'shock'], [26.0, 'hold'], [28.6, 'sad'], [30.9, 'sad']]);
  kid.lx = .7; kid.ly = last(t, 0, [[1.4, -.2], [4.7, .2], [6.3, .4], [7.5, .1], [10, .2], [12.6, -.2], [15.6, .2], [16.8, .7], [17.7, .2], [20, .2], [23.2, -.1], [26.6, .1], [31, .3]]); kid.tears = (t > 6.3 && t < 9) || (t > 16.6 && t < 18.6) || t > 32.5 ? 1 : 0;
  if (t > 19.05 && t < 22.7) hold(kid, () => cone(true), 1.15); else if (t > 18.3 && t < 19.05) hold(mum, () => cone(true), 1);
  A.Tmum = person(mum, t); A.Tkid = person(kid, t);
}
function botScene(t, A) {
  scenery('B', t, A);
  const mum = make(t, 'mumB', 'bMum', [[0, -1], [9.85, 1], [12.6, -1], [20.5, 1], [23.1, -1], [27.9, 1], [29.3, -1]], STAND, [[3.2, .5, MWAIT], [9.5, .3, STAND], [13.2, .4, MLOW], [19.8, .4, STAND], [23.6, .4, MLOW], [25.6, .3, { ...MLOW, aF: [.7, .7] }], [27.8, .3, STAND], [32.7, .4, MHUG]]);
  mum.mood = last(t, 'smile', [[1.8, 'soft'], [5, 'talk'], [6.4, 'smile'], [8.9, 'happy'], [10.6, 'smile'], [13.0, 'soft'], [15.4, 'talk'], [16.7, 'soft'], [19, 'happy'], [20.3, 'smile'], [23.6, 'soft'], [25.65, 'talk'], [26.7, 'soft'], [31.3, 'soft'], [33.2, 'happy']]); mum.lx = .6; mum.ly = last(t, .2, [[3.5, .05], [9.5, .2], [13, .2], [20.2, .1], [23.2, .1], [33, .1]]);
  const kid = make(t, 'kidB', 'bKid', [[0, 1]], STAND, [[1.4, .3, KTRY], [4.2, .4, STAND], [7.7, .3, KTRY], [8.6, .25, KPOINT], [9.9, .3, STAND], [12.5, .3, KTRY], [15.0, .4, STAND], [18.5, .3, KPOINT], [20.15, .3, KHOLD], [22.7, .3, STAND], [23.2, .3, KTRY], [26.2, .3, STAND], [30.7, .3, KHEAD], [32.6, .3, STAND]], KS);
  kid.mood = last(t, 'smile', [[1.4, 'worry'], [3.9, 'soft'], [6.0, 'hope'], [7.5, 'smile'], [8.65, 'hope'], [9.8, 'happy'], [10.6, 'smile'], [12.5, 'worry'], [14.9, 'soft'], [16.0, 'hope'], [17.5, 'smile'], [18.85, 'hope'], [20.1, 'happy'], [21.2, 'smile'], [23.2, 'worry'], [26.1, 'hope'], [26.7, 'soft'], [27.1, 'smile'], [28, 'soft'], [30.9, 'talk'], [32.5, 'smile'], [33.2, 'happy']]);
  kid.lx = .7; kid.ly = last(t, 0, [[1.4, -.2], [3.7, 0], [8.6, -.3], [10, 0], [12.6, -.2], [14.3, -.1], [20, 0], [23.2, -.1]]);
  if (t > 20.15 && t < 22.7) hold(kid, () => cone(false), 1.2);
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
  const hit = !top ? 0 : FILL.reduce((v, q, i) => v + (t > q + CUT ? (.4 + i * .35) * Math.exp(-(t - q - CUT) * 8) : 0), 0); g.translate(0, Math.sin(now * 90) * 4 * hit);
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
