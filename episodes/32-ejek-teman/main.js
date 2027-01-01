// Episode 32: Ejek Takut vs Teman Hadapi (a father who laughs at his son's fears vs one who stays beside him and tries a small step). "Journey" style (see episode 04): a boy at 6, 10 and 14.
// The same three fears: a dark room, the pool, the stage. Top: a jack-in-the-box "PENAKUT" bursts open laughing, bigger each time.
// Bottom: a lion "BERANI" grows with him: a cub, a young lion, then a full mane that roars.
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
  endTop: ['BILA TAKUT DIEJEK,', 'ANAK BELAJAR SEMBUNYI.'], endBot: ['BILA TAKUT DITEMANI,', 'ANAK BELAJAR BERANI.'],
  note: ['Kajian anak 5–9 tahun: bila ibu bapa belajar memberi galakan,', 'anak lebih berani mendekati haiwan yang ditakutinya'], ref: 'Ewing dll. (2019) · British Journal of Clinical Psychology',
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
const SIGN = [[-98, 6], [614, 10], [1252, 14]];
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
  gMum: { skin: '#b9bec9', top: '#7d8292', topD: '#646978', leg: '#565b69', legD: '#464a57', arm: '#8b90a0', shoe: '#33363f', sole: '#cfd3dc', hair: '#4b4f5d', w: 27, rim: INK },
  gKid: { skin: '#e6e9f0', top: '#c0c5d1', topD: '#9da2b0', leg: '#8d92a1', legD: '#737888', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', hair: '#6f7586', rim: INK },
  bMum: { skin: '#6fa6ff', top: '#e8743b', topD: '#b04f20', leg: '#1a2146', legD: '#111634', arm: '#ff9155', shoe: '#05070f', sole: '#ffffff', hair: '#16235e', w: 27, rim: '#141a40' },
  bKid: { skin: '#8dbcff', top: '#36c08e', topD: '#1f8a63', leg: '#25407a', legD: '#182c58', arm: '#7ab0ff', shoe: '#ff5a5f', sole: '#ffffff', hair: '#2a4fc6', rim: '#1c2350' },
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
const KS = [[6, .57, 1.27], [10, .75, 1.12], [14, .93, 1.02]];  // age, body scale, head scale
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
const FILL = [5.15, 15.5, 29.3], FLOW = [8.75, 19.0, 30.3], HERO = 33.0;   // FILL: the box drops and the clown springs out. FLOW: the lion appears. HERO: it roars and stars fly
const LAUGH = [3.2, 14.0, 24.6], LIGHT = 6.45;   // he laughs; the torch lights the dark room
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
const disc = (x, y, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); };
const poly = (pts, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); pts.forEach(q => g.lineTo(...q)); g.closePath(); g.fill(); g.stroke(); };
const rod = (pts, w, c) => { seg(pts, w + 4.5, INK); seg(pts, w, c); };
const word = (s, x, y, z, c) => { g.fillStyle = c; g.font = `800 ${z}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const heart = (x, y, k, c) => { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = c; ink(2.2); g.beginPath(); g.moveTo(0, 13); g.bezierCurveTo(-24, -4, -11, -21, 0, -8); g.bezierCurveTo(11, -21, 24, -4, 0, 13); g.fill(); g.stroke(); g.restore(); };
const star = (x, y, r, c) => { g.fillStyle = c; ink(1.8); g.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? r * .48 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); };
const flower = (x, y, r, c) => { for (let j = 0; j < 5; j++) { const a = j * TAU / 5 - .3; disc(x + Math.cos(a) * r * .75, y + Math.sin(a) * r * .75, r * .55, c, 1.5); } disc(x, y, r * .45, '#ffe28c', 1.3); };
// what he is handed: a torch, a swimming board, a microphone
const torch = () => { g.save(); g.rotate(-.08); box(-9, -6, 26, 12, 4, '#ff5a5f', 2.6); poly([[16, -7], [27, -12], [27, 12], [16, 7]], '#ffc94d', 2.6); g.fillStyle = '#fff6d2'; ink(1.8); g.beginPath(); g.ellipse(28, 0, 4, 11, 0, 0, TAU); g.fill(); g.stroke(); glow(32, 0, 26, '255,240,170', .8); g.restore(); };
const board = top => { g.save(); g.rotate(.1); g.fillStyle = top ? '#a4a9b6' : '#ffc94d'; ink(3); g.beginPath(); g.moveTo(-15, 20); g.lineTo(-15, -22); g.quadraticCurveTo(-13, -42, 2, -42); g.quadraticCurveTo(17, -42, 19, -22); g.lineTo(19, 20); g.quadraticCurveTo(2, 27, -15, 20); g.fill(); g.stroke(); seg([[-13, 8], [17, 8]], 4, top ? '#646978' : '#ff5a5f'); star(2, -18, 8, top ? '#cfd3dc' : '#fff'); g.restore(); };
const mic = top => { g.save(); g.rotate(.2); box(-4, -14, 8, 27, 3, top ? '#565b69' : '#3b4a8a', 2.4); disc(0, -20, 9.5, top ? '#a4a9b6' : '#cfd8ee', 2.6); seg([[-7, -22], [7, -22]], 1.3, INK); seg([[-7, -17], [7, -17]], 1.3, INK); seg([[0, -28], [0, -12]], 1.3, INK); g.restore(); };
function wall(x0, x1, h, top, c) { box(x0, -h, x1 - x0, h, 4, top ? c[0] : c[1], 3); g.fillStyle = 'rgba(10,13,30,.16)'; g.fillRect(x0 + 2, -46, x1 - x0 - 4, 44); box(x0 - 12, -h - 14, x1 - x0 + 24, 16, 4, top ? '#3f4350' : c[2], 3); }
function place(C, i, top, t) {
  const wood = top ? '#6d7281' : '#b9774a', woodD = top ? '#565b69' : '#8f5632';
  if (i === 0) { // bedtime: a hallway and the door of a dark room
    wall(C - 172, C + 330, 262, top, ['#5b6072', '#8f86d6', '#5b4ea6']); for (let q = 0; q < 9; q++) for (let r = 0; r < 3; r++) star(C - 150 + q * 56 + (r % 2) * 28, -232 + r * 62, 3.6, top ? '#737888' : '#b3abea');
    box(C - 84, -222, 76, 78, 38, '#141a40', 3); disc(C - 38, -196, 11, top ? '#b9bccb' : '#ffe2a0', 1.6); star(C - 62, -176, 4, '#fff'); star(C - 42, -162, 3, '#fff'); seg([[C - 46, -221], [C - 46, -145]], 3, INK);
    box(C + 30, -212, 62, 54, 3, wood, 2.8); box(C + 36, -206, 50, 42, 1, top ? '#b9bccb' : '#ffe3a1', 1.8); disc(C + 52, -186, 8, top ? '#8a8fa0' : '#5b9bff', 1.6); disc(C + 70, -182, 6, top ? '#8a8fa0' : '#36c08e', 1.6); box(C + 46, -178, 13, 13, 3, top ? '#8a8fa0' : '#5b9bff', 1.2); box(C + 65, -176, 10, 11, 3, top ? '#8a8fa0' : '#36c08e', 1.2);
    // the dark room: two eyes glow inside; the torch shows they belong to a teddy on a shelf
    const X = C + 158, lit = top ? 0 : soft(clamp((t - LIGHT) / .5)) * clamp((11.2 - t) / .5), by = NOW % 2.7 < .12 ? .12 : 1; box(X - 11, -215, 146, 215, 4, wood, 3); g.fillStyle = '#05060f'; g.fillRect(X, -204, 124, 203); g.save(); g.beginPath(); g.rect(X, -204, 124, 203); g.clip();
    const ex = X + 62, ey = -118;
    if (lit) { g.globalAlpha = lit; const q = g.createRadialGradient(ex, ey, 8, ex, ey, 105); q.addColorStop(0, '#fff3b8'); q.addColorStop(.7, '#e6b768'); q.addColorStop(1, '#5a4a7c'); g.fillStyle = q; g.fillRect(X, -204, 124, 203); box(X + 12, -84, 100, 9, 2, '#b9774a', 2.4); [-1, 1].forEach(d => { disc(ex + d * 19, ey - 20, 9, '#a8693c', 2.4); disc(ex + d * 19, ey - 20, 4, '#f0c08c', 1); }); box(ex - 20, ey + 10, 40, 25, 11, '#a8693c', 2.4); disc(ex, ey, 25, '#b9774a', 2.6); g.fillStyle = '#f0c08c'; ink(1.8); g.beginPath(); g.ellipse(ex, ey + 9, 11, 8, 0, 0, TAU); g.fill(); g.stroke(); disc(ex, ey + 5, 3, INK, 1); disc(ex - 9, ey - 5, 3.2, INK, 1); disc(ex + 9, ey - 5, 3.2, INK, 1); g.strokeStyle = INK; g.lineWidth = 1.8; g.beginPath(); g.arc(ex, ey + 8, 5, .3, Math.PI - .3); g.stroke(); box(X + 14, -42, 34, 40, 3, '#ff7a59', 2.4); disc(X + 86, -17, 15, '#5b9bff', 2.4); g.globalAlpha = 1; }
    if (lit < 1) { g.globalAlpha = 1 - lit; glow(ex, ey - 5, 50, '255,220,90', .25); [-1, 1].forEach(d => { g.fillStyle = '#ffe28c'; g.beginPath(); g.ellipse(ex + d * 13, ey - 5, 8, 9 * by, 0, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.ellipse(ex + d * 13 - 2, ey - 5, 2.6, 6 * by, 0, 0, TAU); g.fill(); }); g.globalAlpha = 1; }
    g.restore(); const beam = lit * clamp((10 - t) / .4); if (beam) { g.globalAlpha = beam * .5; const q = g.createLinearGradient(C - 85, 0, ex, 0); q.addColorStop(0, 'rgba(255,240,160,.9)'); q.addColorStop(1, 'rgba(255,240,160,.25)'); g.fillStyle = q; g.beginPath(); g.moveTo(C - 56, -86); g.lineTo(ex, ey - 62); g.lineTo(ex, ey + 50); g.closePath(); g.fill(); g.globalAlpha = 1; }
  } else if (i === 1) { // the swimming pool
    for (let q = 0; q < 11; q++) box(C - 190 + q * 50, -118, 38, 118, 5, top ? (q % 2 ? '#6d7281' : '#636877') : (q % 2 ? '#ffe3a1' : '#fff3da'), 2.6); box(C - 196, -92, 560, 10, 3, top ? '#565b69' : '#ffc94d', 2.4);
    rod([[C - 60, 0], [C - 60, -214]], 5, top ? '#8a8fa0' : '#fff'); [0, 1, 2, 3].forEach(q => { const a = Math.PI + q * Math.PI / 4; g.fillStyle = top ? (q % 2 ? '#8a8fa0' : '#a4a9b6') : (q % 2 ? '#fff' : '#ff5a5f'); ink(2.6); g.beginPath(); g.moveTo(C - 60, -214); g.ellipse(C - 60, -196, 86, 56, 0, a, a + Math.PI / 4); g.closePath(); g.fill(); g.stroke(); });
    [C + 166, C + 294].forEach(x => rod([[x, 0], [x, -190]], 5, top ? '#8a8fa0' : '#3b4a8a')); box(C + 152, -226, 156, 38, 6, top ? '#3f4350' : '#1f5fa8', 3.2); word('KOLAM RENANG', C + 230, -206, 17.5, '#fff');
    // raised pool with moving water
    const x0 = C + 156, x1 = C + 372; g.fillStyle = top ? '#737b92' : '#3fb6e8'; ink(3); g.beginPath(); g.moveTo(x0, 0); for (let x = x0; x <= x1; x += 8) g.lineTo(x, -76 - 5 * Math.sin(x * .07 + NOW * 2.6)); g.lineTo(x1, 0); g.fill(); g.stroke(); for (let q = 0; q < 6; q++) { const x = x0 + 14 + ((q * 41 + NOW * 9) % 190); seg([[x, -66 + (q % 3) * 7], [x + 14, -66 + (q % 3) * 7]], 2.4, top ? '#a4a9b6' : '#c8f1ff'); }
    box(x0 - 6, -50, x1 - x0 + 12, 50, 4, top ? '#8a8fa0' : '#eaf6ff', 3); for (let q = 0; q < 9; q++) seg([[x0 + 18 + q * 24, -48], [x0 + 18 + q * 24, -2]], 1.6, top ? '#646978' : '#9bc7e0'); seg([[x0 - 4, -25], [x1 + 4, -25]], 1.6, top ? '#646978' : '#9bc7e0');
    [C + 184, C + 208].forEach(x => { g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 10, 0); g.lineTo(x - 10, -92); g.arc(x, -92, 10, Math.PI, 0); g.lineTo(x + 10, -62); g.stroke(); g.strokeStyle = top ? '#cfd3dc' : '#fff'; g.lineWidth = 4; g.stroke(); });
    { const x = C + 286, y = -84 + 3 * Math.sin(NOW * 2.6); for (let q = 0; q < 8; q++) { g.fillStyle = top ? (q % 2 ? '#8a8fa0' : '#cfd3dc') : (q % 2 ? '#ff5a5f' : '#fff'); ink(2); g.beginPath(); g.ellipse(x, y, 30, 12, 0, q * TAU / 8, (q + 1) * TAU / 8); g.ellipse(x, y - 1, 13, 4, 0, (q + 1) * TAU / 8, q * TAU / 8, true); g.closePath(); g.fill(); g.stroke(); } }
    if (t < 13.9 || top) { g.save(); g.translate(C + 146, -24); g.rotate(.08); board(top); g.restore(); }
  } else { // the school stage
    wall(C - 186, C + 350, 290, top, ['#4b5062', '#5a2f7d', '#3f1f5c']); const red = top ? ['#6d7281', '#5f6473'] : ['#d8435a', '#b32f48'];
    // the crowd in their seats
    box(C + 150, -182, 190, 182, 4, '#141a40', 3); for (let r = 0; r < 3; r++) for (let q = 0; q < 6; q++) { const x = C + 166 + q * 33 - (r % 2) * 14, y = -142 + r * 50, up = !top && t > HERO ? Math.abs(Math.sin(NOW * 7 + q * 1.3 + r)) * 6 : 0; if (x < C + 160) continue; const c = top ? ['#8a8fa0', '#a4a9b6', '#737888'][(q + r) % 3] : ['#8dbcff', '#ffb98a', '#9fe3c8', '#ffd98a'][(q * 3 + r) % 4]; box(x - 13, y + 11 - up, 26, 30, 8, top ? '#565b69' : ['#ff7a59', '#5b9bff', '#b48bff'][(q + r) % 3], 2); disc(x, y - up, 12, c, 2.2); disc(x - 4, y - 1 - up, 1.8, INK, .6); disc(x + 4, y - 1 - up, 1.8, INK, .6); if (!top && t > 27.9) { g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y + 2 - up, 4, .3, Math.PI - .3); g.stroke(); } }
    [[C - 186, 76], [C + 84, 66]].forEach(([x, w]) => { for (let q = 0; q < 4; q++) box(x + q * w / 4, -284, w / 4 + 1, 284, 2, red[q % 2], 2.2); });
    for (let q = 0; q < 8; q++) { g.fillStyle = red[q % 2]; ink(2.4); g.beginPath(); g.arc(C - 156 + q * 68, -278, 34, 0, Math.PI); g.fill(); g.stroke(); }
    box(C + 156, -230, 174, 40, 6, top ? '#3f4350' : '#ffc94d', 3); word('PENTAS CERITA', C + 243, -209, 20, top ? '#fff' : '#7a3a10');
    if (!top) { g.globalAlpha = .16 + .12 * prog(t, 31, 1); g.fillStyle = '#fff3b8'; g.beginPath(); g.moveTo(C - 60, -284); g.lineTo(C - 190, 0); g.lineTo(C + 30, 0); g.closePath(); g.fill(); g.globalAlpha = 1; }
    rod([[C + 158, -2], [C + 158, -106]], 4, top ? '#8a8fa0' : '#cfd8ee'); g.fillStyle = top ? '#565b69' : '#3b4a8a'; ink(2.4); g.beginPath(); g.ellipse(C + 158, -3, 18, 5, 0, 0, TAU); g.fill(); g.stroke(); if (top || t < 22.95) { g.save(); g.translate(C + 158, -116); mic(top); g.restore(); }
  }
}
// ---------- the symbol. Top: a jack-in-the-box "PENAKUT" that bursts out laughing, bigger each time. Bottom: a lion "BERANI" that grows up with him ----------
const SX = [162, 868, 1518], SB = [162, 868, 1578], BW = [74, 92, 114], BH = [44, 56, 70], UP = [34, 56, 86], LK = [.62, .88, 1.2];
function clown(i, t) {
  const v = t - FILL[i] + .22; if (v <= 0) return; const w = BW[i], h = BH[i], drop = clamp(v / .22), a = v - .22, sq = a > 0 ? 1 - .12 * Math.exp(-a * 9) * Math.cos(a * 24) : 1, k = w / 92;
  const o = a < .2 ? 0 : 1 - Math.exp(-(a - .2) * 5) * Math.cos((a - .2) * 17), L = UP[i] * o * (1 + .05 * Math.sin(NOW * 7)), sw = .1 * Math.sin(NOW * 3.3 + i) * clamp(o), lid = clamp((a - .15) / .12);
  g.save(); g.translate(SX[i], -(1 - drop * drop) * 240); g.scale(2 - sq, sq); g.globalAlpha *= clamp(drop * 3); glow(0, -h, h * 2.4, '255,80,80', .16);
  // lid, hinged at the back
  g.save(); g.translate(w / 2, -h); g.rotate(2.0 * lid); box(-w, -7, w, 9, 3, '#a31f1f', 2.8); g.restore();
  if (o > 0) { const hx = Math.sin(sw) * (L + 20 * k), hy = -h - L - 20 * k, n = 9; [[7, INK], [3.4, '#cfd3dc']].forEach(([lw, c]) => { g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); for (let j = 0; j <= n; j++) g.lineTo(hx * j / n + (j % 2 ? 1 : -1) * 11 * k, lerp(-h + 4, hy + 16 * k, j / n)); g.stroke(); });
    g.save(); g.translate(hx, hy); g.rotate(sw * 1.6 + .07 * Math.sin(NOW * 19)); g.scale(k, k);
    [-1, 0, 1].forEach(d => { poly([[d * 15 - 11, -17], [d * 31, -46 - (d ? 0 : 10)], [d * 15 + 11, -17]], d ? '#a31f1f' : '#565b69', 2.6); disc(d * 31, -47 - (d ? 0 : 10), 5, '#cfd3dc', 2); });
    for (let j = 0; j < 7; j++) disc(-21 + j * 7, 24 + 3 * Math.cos((j - 3) * .5), 6, j % 2 ? '#a31f1f' : '#cfd3dc', 1.8);
    disc(0, 0, 26, '#e6e9f0', 3); g.strokeStyle = INK; g.lineWidth = 3; g.lineCap = 'round'; [-10, 10].forEach(x => { g.beginPath(); g.arc(x, -4, 5.5, Math.PI + .1, -.1); g.stroke(); });
    const mo = .5 + .5 * Math.sin(NOW * 15); g.fillStyle = '#3a0f1a'; ink(2.4); g.beginPath(); g.moveTo(-15, 5); g.quadraticCurveTo(0, 10, 15, 5); g.quadraticCurveTo(12, 17 + 5 * mo, 0, 18 + 5 * mo); g.quadraticCurveTo(-12, 17 + 5 * mo, -15, 5); g.fill(); g.stroke(); disc(0, 1, 5, '#ff4f5e', 2); g.restore();
    for (let j = 0; j < 3 + i; j++) { const q = (NOW * .7 + j / (3 + i)) % 1, d = j % 2 ? 1 : -1; g.save(); g.globalAlpha *= Math.sin(q * Math.PI) * clamp(o); g.translate(hx + d * (30 + 24 * q) * k, hy - (10 + 40 * q) * k); g.rotate(d * .25); const z = (13 + i * 2) * (.8 + .4 * q); g.font = `800 ${z}px Poppins`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = INK; g.strokeText('HA', 0, 0); g.fillStyle = '#ff7a7f'; g.fillText('HA', 0, 0); g.restore(); } }
  box(-w / 2, -h, w, h, 5, '#7d8292', 3.4); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(-w / 2 + 4, -h + 4, w - 8, h * .14); box(-w * .45, -h * .72, w * .9, h * .44, 4, '#a31f1f', 2.6); word('PENAKUT', 0, -h * .49, w * .168, '#fff'); disc(-w * .36, -h * .13, 3, '#cfd3dc', 1.2); disc(w * .36, -h * .13, 3, '#cfd3dc', 1.2); g.restore();
}
function lion(i, t) {
  const v = t - FLOW[i]; if (v <= 0) return; const u = soft(clamp(v / .45)), k = LK[i] * u * (1 + .16 * Math.sin(Math.PI * clamp(v / .7))), F = '#ffb545', FD = '#e8902a', M = '#b9521f', roar = i === 2 ? clamp((t - HERO) / .25) * clamp((HERO + 2.9 - t) / .5) : 0, br = 1 + .012 * Math.sin(NOW * 2.4);
  g.save(); g.translate(SB[i], 0); glow(0, -60 * k, 110 * k, '255,214,120', .45); g.scale(k, k * br);
  // tail, body, paws
  const tw = Math.sin(NOW * 2.8) * 9; [[11, INK], [6.5, FD]].forEach(([lw, c]) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(24, -12); g.quadraticCurveTo(62, -8, 56 + tw * .5, -44); g.stroke(); }); disc(56 + tw * .5, -50, 9, M, 2.6);
  g.fillStyle = F; ink(3); g.beginPath(); g.moveTo(-27, -4); g.quadraticCurveTo(-36, -58, 0, -66); g.quadraticCurveTo(38, -58, 31, -4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffe0a0'; g.beginPath(); g.ellipse(0, -30, 14, 22, 0, 0, TAU); g.fill();
  [-1, 1].forEach(d => { box(d * 15 - 9, -34, 18, 34, 8, F, 2.8); box(d * 15 - 12, -11, 24, 11, 5.5, F, 2.6); seg([[d * 15 - 3, -6], [d * 15 - 3, -2]], 1.8, INK); seg([[d * 15 + 4, -6], [d * 15 + 4, -2]], 1.8, INK); });
  g.translate(0, -84 - 3 * roar); g.rotate(.03 * Math.sin(NOW * 1.7) - .05 * roar); const R = 29 + (i ? 0 : 1);
  // the mane is what grows: a tuft, a ring, then a full double mane
  if (i > 0) [[i === 2 ? 1.72 : 0, '#8f3c14', 15], [i === 2 ? 1.42 : 1.34, M, 13]].forEach(([m, c, n]) => { if (!m) return; const mm = R * (m + .1 * roar) * soft(clamp((v - .25) / .6)); g.fillStyle = c; ink(3); g.beginPath(); for (let j = 0; j <= n * 2; j++) { const an = j * Math.PI / n - Math.PI / 2, r = mm * (j % 2 ? .86 : 1.04) + Math.sin(NOW * 2 + j) * .7; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); g.fill(); g.stroke(); });
  [-1, 1].forEach(d => { disc(d * 21, -21, 10, F, 2.8); disc(d * 21, -21, 4.6, '#ff9f8a', 1); }); disc(0, 0, R, F, 3); if (!i) [-1, 0, 1].forEach(d => poly([[d * 7 - 5, -25], [d * 11, -39 + Math.abs(d) * 5], [d * 7 + 5, -25]], M, 2.2));
  g.fillStyle = '#fff0cc'; ink(2.2); g.beginPath(); g.ellipse(0, 11, 15, 11, 0, 0, TAU); g.fill(); g.stroke();
  const bl = (NOW + i) % 3.4 < .12; [-1, 1].forEach(d => { if (roar > .5) { g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(d * 11, -5, 5, Math.PI + .2, -.2); g.stroke(); } else if (bl) seg([[d * 11 - 4, -5], [d * 11 + 4, -5]], 2.8, INK); else { disc(d * 11, -6, 5, INK, 1); disc(d * 11 - 1.5, -8, 1.8, '#fff', .01); } seg([[d * 7, -15 + (i === 2 ? 2 : 0)], [d * 16, -16]], 2.6, INK); g.fillStyle = 'rgba(255,110,110,.35)'; g.beginPath(); g.ellipse(d * 20, 5, 4.5, 3, 0, 0, TAU); g.fill(); });
  if (roar > .1) { g.fillStyle = '#5b2036'; ink(2.4); g.beginPath(); g.ellipse(0, 15, 9, 9 * roar, 0, 0, TAU); g.fill(); g.stroke(); poly([[-6, 8], [-3, 8], [-4.5, 12]], '#fff', 1); poly([[6, 8], [3, 8], [4.5, 12]], '#fff', 1); } else { g.strokeStyle = INK; g.lineWidth = 2.4; [-1, 1].forEach(d => { g.beginPath(); g.arc(d * 4.5, 10, 4.5, .1, Math.PI - .1); g.stroke(); }); }
  poly([[-5.5, 2], [5.5, 2], [0, 8]], '#8f3c14', 2); g.restore();
  // name tag at its feet
  const q = soft(clamp((v - .5) / .35)), pw = [58, 76, 98][i]; if (q > 0) { g.save(); g.translate(SB[i], 0); g.scale(q, q); box(-pw / 2, -pw * .1, pw, pw * .3, 5, '#fffaf0', 2.6); word('BERANI', 0, pw * .06, pw * .2, '#c0531a'); g.restore(); }
}
function rising(t) { // the roar: rings and stars
  const h = t - HERO, x0 = SB[2], y0 = -84 * LK[2]; if (h > 0) { for (let j = 0; j < 3; j++) { const q = h * .8 - j * .22; if (q > 0 && q < 1) { g.globalAlpha = .7 * (1 - q); g.strokeStyle = '#ffe28c'; g.lineWidth = 5 * (1 - q) + 1; g.beginPath(); g.arc(x0, y0, 50 + 110 * q, 0, TAU); g.stroke(); g.globalAlpha = 1; } }
    for (let j = 0; j < 16; j++) { const p = (h * .36 + rnd(j)) % 1, on = clamp(h * 2 - rnd(j + 9)), s = j % 2 ? 1 : -1; g.globalAlpha = on * Math.sin(p * Math.PI); star(x0 - 70 + s * (20 + 150 * p * (.4 + .6 * rnd(j + 3))), -120 - 110 * p, 6 + 5 * rnd(j + 5), ['#ff8a4c', '#ffe28c', '#fff'][j % 3]); g.globalAlpha = 1; } }
  FLOW.forEach((q, n) => { const a = (t - q - .2) / 1.1; if (a <= 0 || a >= 1) return; const x = SB[n], y = -70 * LK[n]; glow(x, y, 130, '255,214,120', .5 * (1 - a)); for (let j = 0; j < 12; j++) { const an = j * TAU / 12 + n, r = 34 + 80 * a; g.globalAlpha = 1 - a; star(x + Math.cos(an) * r, y + Math.sin(an) * r, 6 * (1 - a) + 2, '#ffe28c'); g.globalAlpha = 1; } });
}

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Gelap... saya takut.', 1.6, 2.8); say('Bkid', 'Gelap... saya takut.', 1.6, 2.8);
say('Tmum', 'Alah, penakut!', 3.3, 4.7); say('Bmum', 'Ayah teman. Pegang lampu.', 5.0, 6.4);
say('Tkid', 'Jangan gelak, ayah...', 7.5, 8.55); say('Bkid', 'Tak ada hantu pun!', 8.65, 9.8);
say('Tkid', 'Airnya dalam, ayah...', 12.6, 13.7); say('Bkid', 'Airnya dalam, ayah...', 12.6, 13.7);
say('Tmum', 'Budak kecil pun berani!', 14.0, 15.3); say('Bmum', 'Kita cuba di tepi.', 15.4, 16.7);
say('Tkid', 'Saya tak nak cuba.', 17.75, 18.8); say('Bkid', 'Saya nak cuba, ayah!', 18.85, 20.1);
say('Tkid', 'Ramai orang. Saya gementar.', 23.3, 24.5); say('Bkid', 'Ramai orang. Saya gementar.', 23.3, 24.5);
say('Tmum', 'Menggigil? Lawaknya!', 24.6, 25.6); say('Bmum', 'Ayah pun pernah takut.', 25.65, 26.7);
say('Bmum', 'Mula dengan satu ayat.', 27.95, 29.2); say('Tkid', 'Saya tarik diri.', 29.5, 30.85);
say('Bkid', 'Saya boleh, ayah!', 30.95, 32.3, { dx: -40 });
const KSAD = { ...STAND, lean: .06, head: .14, aF: [.15, .5], aB: [0, .4] }, KTALK = { ...STAND, aF: [.45, .9] }, KDOWN = { ...STAND, lean: .12, head: .2, aF: [.1, .25], aB: [0, .25] };
const KREACH = { ...STAND, lean: .1, aF: [1.15, .3] }, KHOLD = { ...STAND, aF: [.45, 1.15], aB: [.3, 1.2] };
const MHOLD = { ...STAND, aF: [.45, 1.15] }, MREAD = { ...STAND, lean: .05, head: .16, aF: [.5, 1.5], aB: [.4, 1.5] }, MGIVE = { ...STAND, lean: .12, aF: [1.2, .2] }, MTALK = { ...STAND, lean: .06, aF: [.6, .9] }, MPICK = { ...STAND, lean: .2, aF: [.9, .1] }, MBAG = { ...STAND, lean: .08, head: .16, aF: [.55, .75], aB: [.7, .9] }, MKNEE = { ...KNEEL, aF: [.5, .85], aB: [.4, .8] }, MHUG = { ...STAND, lean: .06, aF: [1.05, .3] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x - 24, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
function scenery(p, t) { const top = p === 'T'; C0.forEach((x, i) => place(x, i, top, t)); signs(t, GROW.T); [0, 1, 2].forEach(i => top ? clown(i, t) : lion(i, t)); if (!top) rising(t); }
function make(t, w, look, face, base, keys, K) { const [s, hs] = K ? size(t, GROW.T, K) : [1, 1]; return { x: T[w](t), s, hs, look, f: flip(t, face), ...gait(w, t, s), pose: track(t, base, keys) }; }
const hold = (o, q, k = 1.15) => { o.lockF = 1; o.propTop = () => { g.save(); g.scale(k, k); q(); g.restore(); }; };
const KFEAR = { ...STAND, lean: -.1, head: .1, aF: [.5, 1.7], aB: [.4, 1.8] }, KMIC = { ...STAND, aF: [.35, 1.55] };
const DLAUGH = { ...STAND, lean: -.13, head: -.12, aF: [1.25, .25], aB: [.35, 1.5] }, DARMS = { ...STAND, lean: -.04, aF: [.5, 1.75], aB: [.45, 1.6] };
function topScene(t, A) {
  scenery('T', t);
  const mum = make(t, 'mum', 'gMum', [[0, -1], [9.8, 1], [12.6, -1], [20.5, 1], [23.15, -1], [30.95, 1]], STAND, [[3.0, .3, DLAUGH], [6.2, .5, DARMS], [9.3, .4, STAND], [13.8, .3, DLAUGH], [16.4, .5, DARMS], [20.2, .4, STAND], [24.4, .3, DLAUGH], [27.6, .5, DARMS], [30.6, .4, STAND]]);
  mum.mood = last(t, 'neutral', [[1.6, 'smile'], [3.1, 'laugh'], [6.2, 'smile'], [10, 'neutral'], [13.9, 'laugh'], [16.4, 'smile'], [20.4, 'neutral'], [24.5, 'laugh'], [27.6, 'smile'], [30.8, 'neutral']]); mum.lx = .6; mum.ly = last(t, .3, [[9.3, .1], [13, .3], [20, .1], [23.1, .2]]);
  if (mum.mood === 'laugh') { const q = Math.sin(NOW * 20); mum.pose.lean += .025 * q; mum.pose.hip += 1.6 * q; }
  const kid = make(t, 'kid', 'gKid', [[0, 1]], STAND, [[1.4, .3, KFEAR], [4.6, .5, KSAD], [6, .5, KDOWN], [9.7, .3, STAND], [12.5, .3, KFEAR], [15.5, .4, KSAD], [16.2, .5, KDOWN], [20.6, .3, STAND], [23.2, .3, KFEAR], [25.6, .5, KSAD], [30.9, .5, KDOWN]], KS);
  kid.mood = last(t, 'smile', [[1.2, 'shock'], [1.6, 'worry'], [3.3, 'shock'], [5.1, 'sad'], [10.4, 'sad'], [12.3, 'shock'], [12.7, 'worry'], [14.2, 'shock'], [15.6, 'sad'], [20.6, 'tired'], [23.0, 'shock'], [23.4, 'worry'], [26.3, 'hold'], [28.6, 'sad'], [30.9, 'sad']]);
  kid.lx = .7; kid.ly = last(t, 0, [[1.4, -.2], [4.7, .2], [6.3, .4], [7.5, .1], [10, .2], [12.6, -.2], [15.6, .2], [16.8, .7], [17.7, .2], [20, .2], [23.2, -.1], [26.6, .1], [31, .3]]); kid.tears = (t > 6.3 && t < 9) || (t > 16.6 && t < 19.4) || t > 32.5 ? 1 : 0;
  shiver(kid, t); A.Tmum = person(mum, t); A.Tkid = person(kid, t);
}
function shiver(k, t) { const v = [[1.3, 4.6], [12.4, 15.4], [23.1, 26]].some(([a, b]) => t > a && t < b); if (v) k.x += Math.sin(NOW * 62) * .9; }
function botScene(t, A) {
  scenery('B', t);
  const mum = make(t, 'mumB', 'bMum', [[0, -1], [9.85, 1], [12.6, -1], [13.55, 1], [14.0, -1], [20.5, 1], [22.6, 1], [23.1, -1]], STAND, [[3.2, .5, MKNEE], [4.9, .35, { ...MKNEE, aF: [1.25, .2] }], [6.5, .3, MKNEE], [9.5, .3, STAND], [13.5, .3, MPICK], [14.0, .3, MHOLD], [15.3, .3, MGIVE], [16.8, .3, STAND], [22.7, .25, MPICK], [23.1, .3, MHOLD], [25.6, .3, MGIVE], [26.75, .3, STAND], [27.8, .3, MTALK], [29.3, .4, STAND], [32.7, .4, MHUG]]);
  mum.mood = last(t, 'smile', [[1.8, 'soft'], [5, 'talk'], [6.4, 'smile'], [8.7, 'happy'], [10.6, 'smile'], [13.2, 'soft'], [15.4, 'talk'], [16.7, 'soft'], [19, 'happy'], [20.3, 'smile'], [23.6, 'soft'], [25.65, 'talk'], [26.7, 'smile'], [27.95, 'talk'], [29.2, 'soft'], [31.1, 'happy'], [32, 'smile'], [33.2, 'happy']]); mum.lx = .6; mum.ly = last(t, .2, [[3.5, .05], [9.5, .2], [13, .3], [20.2, .1], [23.2, .1], [33, .1]]);
  if (t > 3.6 && t < 6.2) hold(mum, torch, 1); else if (t > 13.9 && t < 16.45) hold(mum, () => board(false), 1.15); else if (t > 22.95 && t < 26.55) hold(mum, () => mic(false), 1.2);
  const kid = make(t, 'kidB', 'bKid', [[0, 1]], STAND, [[1.4, .3, KFEAR], [3.6, .4, STAND], [5.9, .3, KREACH], [6.4, .35, { ...KHOLD, aF: [.7, .95] }], [10.6, .3, STAND], [12.5, .3, KFEAR], [14.2, .4, KSAD], [16.1, .3, KREACH], [16.7, .4, KHOLD], [20.4, .3, STAND], [23.2, .3, KFEAR], [24.9, .3, STAND], [26.3, .25, KREACH], [26.75, .3, KMIC]], KS);
  kid.mood = last(t, 'smile', [[1.2, 'shock'], [1.6, 'worry'], [4.0, 'soft'], [6.0, 'hope'], [6.5, 'hope'], [7.4, 'smile'], [8.65, 'happy'], [10.4, 'smile'], [12.3, 'shock'], [12.7, 'worry'], [14.2, 'worry'], [15.9, 'hope'], [17.5, 'smile'], [18.85, 'hope'], [20.1, 'smile'], [23.0, 'shock'], [23.4, 'worry'], [26.1, 'hope'], [26.7, 'soft'], [27.2, 'smile'], [28, 'soft'], [30.9, 'talk'], [32.3, 'smile'], [33.2, 'happy']]);
  kid.lx = .7; kid.ly = last(t, 0, [[1.4, -.2], [3.7, 0], [10, 0], [12.6, -.2], [14.3, .1], [15.8, -.2], [20, 0], [23.2, -.1]]); shiver(kid, t);
  if (t > 6.2 && t < 10.9) hold(kid, torch, 1.25); else if (t > 16.45 && t < 20.7) hold(kid, () => board(false), 1.1); else if (t > 26.55) hold(kid, () => mic(false), 1.05);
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
