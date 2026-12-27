// Episode 18: Tergesa vs Sabar (rushing in and taking over vs waiting while the child works it out). "Journey" style (see episode 04), a father and daughter at 5, 10 and 15.
// The same three slow jobs in both lives: a fallen block tower, a slipped bicycle chain, a telescope kit. Top: a stopwatch looms larger each time dad takes over, until she stops trying.
// Bottom: dad waits; every job she finishes herself adds steps to a staircase that climbs to a star.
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
  endTop: ['DIA SENTIASA DIGESA.', 'LAMA-LAMA DIA BERHENTI MENCUBA.'], endBot: ['AYAH SABAR MENUNGGU.', 'DIA BELAJAR SAMPAI BOLEH.'],
  note: ['Eksperimen, 150 kanak-kanak 4–5 tahun: bila orang dewasa ambil alih,', 'anak kurang gigih pada tugas seterusnya berbanding bila diajar'], ref: 'Leonard et al. (2021) · Child Development',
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
  const mx = 668 - cam * .015, my = P.moonY; const hl = g.createRadialGradient(mx, my, 10, mx, my, 85); hl.addColorStop(0, 'rgba(190,210,255,.35)'); hl.addColorStop(1, 'rgba(190,210,255,0)'); g.fillStyle = hl; g.fillRect(mx - 90, my - 90, 180, 180);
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
  gDad: { skin: '#b9bec9', top: '#8b909e', topD: '#6d7281', leg: '#777c8b', legD: '#5b606e', arm: '#a4a9b6', shoe: '#33363f', sole: '#cfd3dc', w: 27, hair: '#4a4f5c', old: '#9aa0ae', rim: INK },
  gKid: { skin: '#e6e9f0', top: '#b3b8c4', topD: '#8f95a3', leg: '#9da2b0', legD: '#7b808e', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', tail: 1, hair: '#7a8090', rim: INK },
  bDad: { skin: '#6fa6ff', top: '#141a30', topD: '#0c1020', leg: '#10152a', legD: '#090c1a', arm: '#2f7bff', shoe: '#05070f', sole: '#ffffff', w: 27, hair: '#1a3f9e', old: '#9db8f0', rim: '#4c6bc4' },
  bKid: { skin: '#8dbcff', top: '#18203c', topD: '#0f1428', leg: '#141a33', legD: '#0c1022', arm: '#6ea8ff', shoe: '#ff5a5f', sole: '#ffffff', tail: 1, hair: '#2a5fd6', rim: '#5877cf' },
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
  kid: t => track(t, -260, [[0, 1.7, 82], [4.9, .6, 52], [10, 2.9, 806], [15.7, .6, 766], [20.8, 2.8, 1415], [32.9, .9, 1392]], quick),
  dad: t => track(t, 290, [[4.8, .6, 256], [8.8, .6, 285], [9.9, 2.9, 1010], [15.7, .6, 978], [20.6, 2.9, 1645]], quick),
};
const B = {
  kid: t => track(t, -260, [[0, 1.7, 82], [10, 2.9, 806], [20.8, 2.8, 1436], [30.7, .5, 1450], [32.1, .7, 1428]], quick),
  dad: t => track(t, 290, [[9.9, 2.9, 1010], [20.6, 2.9, 1660], [31.9, 1.1, 1512]], quick),
};
const cross = (f, x) => { let t = 0; while (f(t) < x) t += .01; return t; };
const GROW = { T: [cross(T.kid, 600), cross(T.kid, 1225)], B: [cross(B.kid, 600), cross(B.kid, 1225)] };   // moments the child passes the 10 and 15 signs
const size = (t, G) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(KS[i][1], KS[i + 1][1], q), lerp(KS[i][2], KS[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; ['T', 'B'].forEach(p => ['kid', 'dad'].forEach(w => { const f = (p === 'T' ? T : B)[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w === 'kid' ? size(t, GROW[p])[0] : 1) * TAU / 136); } PH[p + w] = a; }));
const gait = (p, w, t, s) => { const f = (p === 'T' ? T : B)[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[p + w][Math.min(Math.floor(TOTAL * 120), Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys, v = 1) => { for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };

// ---------- props ----------
const FALL = 2.1, FREE = [9.0, 18.3, 31.1];   // tower topples; bottom: when new steps fly in
const STACK = { T: [5.3, .2], B: [8.1, .3] };   // rebuilding: first block, interval
const CHAIN = { T: 18.2, B: 17.75 }, SCOPE = [25.1, 29.4, 30.6];   // chain back on; telescope: leg slips, tube goes up, done
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
const TX = 146, BS = 23, FELL = [[TX - 30, 0], [TX + 20, .3], [TX - 4, -.5], [TX + 48, 1.2], [TX + 74, 2]];
const BCOL = { T: ['#a8858a', '#9aa0b4', '#b3a587', '#8fa39a', '#a8858a'], B: ['#ff6b6b', '#5b9bff', '#ffcf5e', '#5fd0a0', '#ff9f5a'] };
function tower(t, p) { // five blocks: four stand, she adds the fifth, they all fall, then somebody stacks them again
  for (let i = 0; i < 5; i++) {
    const up = [TX + (i % 2 ? 2 : -2), -BS * (i + .5)], q = clamp((t - FALL - (4 - i) * .04) / .5), bk = STACK[p][0] + i * STACK[p][1], r = soft(clamp((t - bk) / (STACK[p][1] * 1.25)));
    if (i === 4 && t < 1.75) continue;
    let x = lerp(up[0], FELL[i][0], q), y = lerp(up[1], -BS / 2, q * q) - (i < 3 ? 6 : 14) * Math.abs(Math.sin(q * Math.PI * 2)) * (1 - q), a = FELL[i][1] * q;
    if (t < FALL) { a = Math.sin((t - 1.75) * 22) * .03 * i * (t > 1.75 ? 1 : 0); x += a * 40; }
    if (r > 0) { x = lerp(x, up[0], r); y = lerp(y, up[1], r) - 26 * Math.sin(Math.PI * r); a = lerp(a, 0, r); }
    block(x, y, a, BCOL[p][i], i);
  }
}
function block(x, y, a, col, i) { g.save(); g.translate(x, y); g.rotate(a); box(-BS / 2, -BS / 2, BS, BS, 4, col, 2.4); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); if (i % 2) g.arc(0, 0, 5, 0, TAU); else { g.moveTo(0, -6); g.lineTo(6, 5); g.lineTo(-6, 5); } g.fill(); g.restore(); }
function bike(x, t, p) {
  const on = soft(clamp((t - CHAIN[p] + .12) / .24)), sp = t > CHAIN[p] ? (1 - Math.exp(-(t - CHAIN[p]) * 1.2)) * 9 : 0, col = p === 'T' ? '#a08088' : '#ff6b6b'; g.save(); g.translate(x, 0);
  seg([[-14, -40], [-24, -1]], 6, INK); seg([[-14, -40], [-24, -1]], 2.6, '#aab4d0');
  [-46, 46].forEach((q, j) => { g.strokeStyle = INK; g.lineWidth = 8.5; g.beginPath(); g.arc(q, -32, 29, 0, TAU); g.stroke(); g.strokeStyle = '#7683ad'; g.lineWidth = 3; g.stroke(); g.strokeStyle = 'rgba(200,212,245,.6)'; g.lineWidth = 1.4; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI + (j ? 0 : sp); g.beginPath(); g.moveTo(q - Math.cos(a) * 25, -32 - Math.sin(a) * 25); g.lineTo(q + Math.cos(a) * 25, -32 + Math.sin(a) * 25); g.stroke(); } });
  const F = [[[-46, -32], [-16, -72], [-3, -32], [-46, -32]], [[-16, -72], [33, -74], [-3, -32]], [[29, -88], [46, -32]], [[-16, -72], [-19, -84]]]; F.forEach(l => seg(l, 9, INK)); F.forEach(l => seg(l, 4.6, col));
  seg([[-31, -86], [-9, -86]], 9, INK); seg([[-31, -86], [-9, -86]], 4, '#59607a'); seg([[29, -88], [40, -97], [49, -92]], 7, INK); seg([[29, -88], [40, -97], [49, -92]], 3, '#cfd6ee');
  g.fillStyle = '#dfe5f7'; ink(2); g.beginPath(); g.arc(-3, -32, 9, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(-46, -32, 5, 0, TAU); g.fill(); g.stroke(); const ca = sp * .6 + .6; seg([[-3, -32], [-3 + Math.cos(ca) * 15, -32 + Math.sin(ca) * 15]], 4, INK);
  // the chain hangs to the ground until it clicks back on
  const dr = lerp(27, 1, on), ch = () => { g.beginPath(); g.moveTo(-46, lerp(-30, -38, on)); g.quadraticCurveTo(-24, lerp(-26, -41, on), -3, -41); g.moveTo(-46, -27); g.bezierCurveTo(-40, -27 + dr, -14, -23 + dr, -3, -23); }; g.lineCap = 'round'; ch(); g.strokeStyle = INK; g.lineWidth = 5.5; g.stroke(); ch(); g.strokeStyle = on > .5 ? '#ffe08a' : '#f2f5ff'; g.lineWidth = 2.8; g.setLineDash([4, 2.5]); g.stroke(); g.setLineDash([]);
  const f = t - CHAIN[p]; if (p === 'B' && f > 0 && f < .7) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; seg([[-24 + Math.cos(a) * (16 + f * 40), -32 + Math.sin(a) * (16 + f * 40)], [-24 + Math.cos(a) * (24 + f * 46), -32 + Math.sin(a) * (24 + f * 46)]], 3 * (1 - f / .7) + .1, '#ffe08a'); }
  g.restore();
}
function scopeTube(L = 1) { g.fillStyle = '#5b9bff'; ink(2.8); g.beginPath(); g.moveTo(-36, -8); g.lineTo(44, -12); g.lineTo(44, 12); g.lineTo(-36, 8); g.closePath(); g.fill(); g.stroke(); box(42, -15, 13, 30, 3, '#ffcf5e'); box(-50, -5.5, 15, 11, 2, '#dfe5f7'); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-32, -5, 72, 4); }
function kit(x, open) { // the cardboard box, with a picture of the telescope on it
  g.save(); g.translate(x, 0); const c0 = open ? '#c99a63' : '#9a8f86'; if (open) { g.fillStyle = '#a87c4a'; ink(2.6); g.beginPath(); g.moveTo(-40, -50); g.lineTo(-58, -66); g.lineTo(-26, -66); g.lineTo(-16, -50); g.moveTo(40, -50); g.lineTo(58, -66); g.lineTo(26, -66); g.lineTo(16, -50); g.fill(); g.stroke(); }
  box(-42, -52, 84, 53, 3, c0); if (!open) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-7, -51, 14, 51); }
  g.fillStyle = '#1a2148'; ink(2); g.beginPath(); g.roundRect(-28, -42, 56, 34, 3); g.fill(); g.stroke(); g.translate(-3, -26); g.save(); g.rotate(-.6); g.scale(.34, .34); if (open) scopeTube(); else { box(-40, -10, 90, 20, 4, '#c5cad6', 5); } g.restore(); [[-9, 12], [0, 13], [9, 12]].forEach(q => seg([[0, 2], q], 2.2, '#dfe5f7')); starPath(19, -8, 5); g.fillStyle = open ? '#ffcf5e' : '#cfd3dc'; g.fill(); g.restore();
}
function starPath(x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
const SX = 1546, SY = -184;
function scope(t) { // legs first; one slips out, she fits it again, then the tube
  const up = prog(t, 23.9, .7), slip = prog(t, SCOPE[0], .3) * (1 - prog(t, 27.8, .9)), tube = prog(t, SCOPE[1], 1); if (t < 23) return;
  const ay = lerp(-8, SY, up), leg = (dx, k) => { const a = [SX, ay], b = [lerp(SX + dx * (2 - up), SX + 62, k), lerp(0, -4, k)], A0 = [lerp(a[0], SX - 22, k), lerp(a[1], -4, k)]; seg([A0, b], 10, INK); seg([A0, b], 5, '#dfe5f7'); };
  leg(-42, 0); leg(4, 0); leg(46, slip); if (up > .5) { g.fillStyle = '#ffcf5e'; ink(2.4); g.beginPath(); g.arc(SX, ay, 8, 0, TAU); g.fill(); g.stroke(); }
  g.save(); g.translate(lerp(SX - 6, SX, tube), lerp(-14, SY - 12, tube)); g.rotate(lerp(0, -.62, tube)); scopeTube(); g.restore();
}
// ---------- symbol, top: a stopwatch that looms larger ----------
const RUSH = [2.95, 14.6, 23.55], STOP = 31.7, STOPV = WARP_T.reduce((v, q, i) => i && STOP > WARP_T[i - 1][1] && STOP <= q[1] ? lerp(WARP_T[i - 1][0], q[0], (STOP - WARP_T[i - 1][1]) / (q[1] - WARP_T[i - 1][1])) : v, 0);   // it grows when dad rushes her; it stops once she has given up
const tick = t => { const n = Math.min(NOW, STOPV) * 2, f = n % 1; return Math.floor(n) + soft(clamp(f / .25)); };
function clock(t, a) {
  if (a <= 0 || t < RUSH[0]) return; const bump = q => 1 + Math.pow(2, -7 * q) * -Math.cos(q * 11), R = RUSH.reduce((r, s, i) => t > s ? r + [46, 26, 28][i] * bump((t - s) / .9) : r, 0), dead = clamp((t - STOP) / .8);
  g.save(); g.globalAlpha *= a; g.translate(lerp(326, W / 2 + 2, prog(t, 9.8, 1.5)), 318); const pl = Math.exp(-((Math.min(NOW, STOPV) * 2) % 1) * 5) * (1 - dead); glow(0, 0, R * 2.1, '255,80,70', (.2 + .28 * pl) * (1 - dead)); g.rotate(Math.sin(NOW * 34) * .035 * pl); g.scale(R / 50 * (1 + .03 * pl), R / 50 * (1 + .03 * pl));
  box(-6, -68, 12, 14, 2, '#8f95a3', 3); box(-11, -75, 22, 9, 4, '#e2453c', 3); g.save(); g.rotate(.7); box(-5, -63, 10, 10, 2, '#8f95a3', 3); g.restore();
  g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 54, 0, TAU); g.fill(); g.fillStyle = dead > .5 ? '#7d6468' : '#e2453c'; g.beginPath(); g.arc(0, 0, 51, 0, TAU); g.fill(); g.fillStyle = '#e9ecf5'; ink(2.5); g.beginPath(); g.arc(0, 0, 41, 0, TAU); g.fill(); g.stroke();
  const A = tick(t) * TAU / 24; g.fillStyle = `rgba(226,69,60,${.3 * (1 - .5 * dead)})`; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 39, -Math.PI / 2, -Math.PI / 2 + A % TAU); g.fill();
  for (let i = 0; i < 12; i++) { const q = i / 12 * TAU, r = i % 3 ? 35 : 31; seg([[Math.cos(q) * r, Math.sin(q) * r], [Math.cos(q) * 38, Math.sin(q) * 38]], i % 3 ? 2 : 3.6, INK); }
  g.rotate(A); seg([[0, 8], [0, -31]], 4, INK); g.fillStyle = '#e2453c'; ink(2); g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill(); g.stroke(); g.restore();
}
// ---------- symbol, bottom: a staircase to a star, three steps for each job she finishes ----------
const ST_IN = i => FREE[Math.floor(i / 3)] + (i % 3) * .32, SFLY = .7, SP = i => [214 + i * 36, 806 - i * 18], STAR = [546, 642];
function stairs(t, a, from) { // panel space, behind the figures
  if (a <= 0) return; g.save(); g.globalAlpha *= a; const n = [...Array(9).keys()].filter(i => t > ST_IN(i) + SFLY).length, cl = clamp((t - 32.6) / 1.2), done = clamp((t - 33.7) / .5);
  glow(...STAR, 34 + n * 5 + 90 * done, '255,215,120', .25 + .05 * n); starPath(...STAR, 11 + n * .7 + 5 * done + Math.sin(NOW * 3) * .8); g.fillStyle = n ? '#ffe08a' : '#8d93bd'; ink(2.2); g.fill(); g.stroke();
  for (let i = 8; i >= 0; i--) { const q = (t - ST_IN(i)) / SFLY; if (q <= 0) continue; const e = soft(clamp(q)), [px, py] = SP(i); g.save(); g.translate(lerp(from[0], px, e), lerp(from[1], py, e) - 40 * Math.sin(Math.PI * e)); g.rotate((1 - e) * 2); const k = lerp(.2, 1, e); g.scale(k, k);
    const hit = q > 1 ? Math.exp(-(t - ST_IN(i) - SFLY) * 5) : 0, lit = Math.max(hit, clamp(1 - Math.abs(cl * 9 - i) / 1.4) * (cl > 0 && cl < 1 ? 1 : 0)); glow(0, 0, 34, '255,205,110', .28 + .5 * lit); box(-20, -2, 40, 24, 3, '#c9743a', 2.2); box(-22, -10, 44, 11, 3, '#ffcf5e', 2.2); if (lit > .02) { g.fillStyle = `rgba(255,255,255,${.75 * lit})`; g.fillRect(-20, -8, 40, 8); } g.restore(); }
  if (cl > 0 && cl < 1) { const i = cl * 9, j = Math.min(8, Math.floor(i)), f = i - j, a0 = SP(j), b0 = j < 8 ? SP(j + 1) : STAR; glow(lerp(a0[0], b0[0], f), lerp(a0[1], b0[1], f) - 22 - 16 * Math.sin(Math.PI * f), 24, '255,250,220', 1); }
  g.restore();
}

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tdad', 'Lambatnya! Cepat sikit!', 2.9, 3.95); say('Bdad', 'Tak apa. Cuba lagi.', 3.9, 4.95);
say('Tdad', 'Tepi. Biar ayah buat.', 4.8, 5.95, { dx: 130 }); say('Bkid', 'Ayah tunggu?', 5.85, 6.75);
say('Bdad', 'Ayah tunggu.', 7.6, 8.55); say('Tkid', 'Saya nak buat sendiri...', 8.45, 9.8);
say('Tkid', 'Kejap, saya cuba.', 13.05, 14.1); say('Bkid', 'Susahlah, ayah.', 13.8, 14.8);
say('Tdad', 'Lama sangat! Ke tepi.', 14.6, 15.75); say('Bdad', 'Perlahan pun tak apa.', 15.45, 16.7);
say('Bkid', 'Dah masuk! Tengok, ayah!', 17.95, 19.1); say('Tdad', 'Dah siap. Jom cepat.', 18.9, 20.2);
say('Tdad', 'Kenapa tak pasang lagi?', 23.5, 24.75); say('Tkid', 'Ayah sajalah yang buat.', 24.9, 26.2);
say('Bdad', 'Nak ayah bantu?', 25.55, 26.65); say('Bkid', 'Kejap. Saya cuba lagi.', 27.55, 28.75);
say('Tdad', 'Kenapa tak cuba dulu?', 28.5, 29.75); say('Tkid', 'Nanti ayah ambil alih juga.', 29.9, 32.2);
say('Bkid', 'Ayah, nampak bintang!', 32.1, 33.6);
const TALK = { ...STAND, lean: .05, aF: [.75, .75] }, POINT = { ...STAND, lean: .13, head: .03, aF: [1.15, .3], aB: [-.35, 1] }, HIPS = { ...STAND, lean: .06, aF: [-.55, 1.5], aB: [-.6, 1.4] }, SHY = { ...STAND, lean: .05, head: .2, aF: [.25, .5], aB: [.2, .5] }, YAY = { ...STAND, lean: -.05, aF: [2.55, .2], aB: [-2.5, -.2] }, HUG = { ...STAND, lean: .1, head: .06, aF: [1.05, .1], aB: [.9, .2] };
const WATCH = { ...STAND, lean: .04, head: .12, aF: [.35, 1.9], aB: [-.1, .3] }, PUT = { ...STAND, lean: .1, head: -.05, aF: [1.75, .2], aB: [1.55, .3] }, LOW = { ...STAND, hip: 88, lean: .38, head: .1, fF: [20, 0], fB: [-22, 0], aF: [.95, .2], aB: [.8, .3] }, FIX = { ...KNEEL, lean: .24, aF: [.85, .45], aB: [.65, .6] }, SITW = { ...SIT, aF: [.55, .9], aB: [-.5, -.1] }, FIT = { ...STAND, lean: .12, aF: [1.5, .1], aB: [1.2, .2] }, UP = { ...STAND, lean: .1, head: -.12, aF: [2, .1], aB: [1.8, .2] }, PEEK = { ...STAND, lean: .12, head: .02, aF: [1.3, .5], aB: [.2, .3] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
const hop = (t, a) => t > a && t < a + .75 ? -18 * Math.abs(Math.sin((t - a) / .375 * Math.PI)) : 0;
const held = p => () => { g.save(); g.translate(6, 0); block(0, 0, 0, BCOL[p][4], 4); g.restore(); };
const busy = (o, r) => ({ ...o, aF: [o.aF[0] + r, o.aF[1] - r * .8], aB: [o.aB[0] - r * .8, o.aB[1] + r * .6] });
const FM = [[2.1, -1], [9.7, 1], [12.85, -1], [20.4, 1], [23.4, -1]];
function topScene(t, A) {
  const [s, hs] = size(t, GROW.T); signs(t, GROW.T); bike(900, t, 'T'); kit(1530, false);
  const dad = { x: T.dad(t), s: 1, look: 'gDad', old: t > 21, ...gait('T', 'dad', t, 1), f: flip(t, FM) };
  dad.pose = track(t, STAND, [[2.3, .4, WATCH], [3.5, .4, HIPS], [4.8, .5, FIX], [6.6, .4, KNEEL], [8.5, .4, STAND], [13.2, .4, WATCH], [14.5, .25, POINT], [15.7, .5, FIX], [18.35, .5, STAND], [19, .3, WATCH], [20.3, .4, STAND], [23.4, .3, POINT], [24.8, .4, HIPS], [26.4, .4, WATCH], [28.4, .3, TALK], [29.7, .5, STAND], [31.8, .8, { ...STAND, head: .12, lean: .04 }]]);
  if (t > 5.3 && t < 6.5) dad.pose = busy(dad.pose, Math.sin(NOW * 16) * .22); if (t > 16.2 && t < 18.2) dad.pose = busy(dad.pose, Math.sin(NOW * 14) * .16);
  dad.mood = last(t, 'smile', [[2.1, 'neutral'], [2.9, 'angry'], [3.95, 'tired'], [4.8, 'angry'], [5.95, 'neutral'], [10, 'neutral'], [13.4, 'tired'], [14.6, 'angry'], [15.75, 'neutral'], [18.9, 'talk'], [20.2, 'neutral'], [23.5, 'angry'], [24.75, 'neutral'], [26.4, 'tired'], [28.5, 'talk'], [29.75, 'neutral'], [30.9, 'shock'], [32.6, 'sad']]);
  dad.lx = .7; dad.ly = last(t, 0, [[2.2, .5], [9.7, 0], [12.9, .4], [20.4, 0], [23.4, .1]]); dad.tears = 0;
  const kid = { x: T.kid(t), s, hs, look: 'gKid', ...gait('T', 'kid', t, s), f: flip(t, [[32.9, -1]]) };
  kid.pose = track(t, { ...STAND, aF: [.9, .8] }, [[1.45, .3, UP], [2.15, .3, { ...STAND, aF: [.8, 1] }], [2.9, .4, SHY], [4, .4, LOW], [4.85, .3, STAND], [5.6, .5, SHY], [8.4, .4, { ...SHY, head: .1 }], [9.9, .4, STAND], [12.7, .5, FIX], [15.6, .4, STAND], [16.3, .4, SHY], [20.6, .4, { ...STAND, head: .14 }], [24.8, .4, { ...STAND, head: .04 }], [26.3, .4, { ...STAND, head: .14 }], [29.8, .4, { ...STAND, head: .02 }], [32.9, .5, { ...STAND, head: .14 }]]);
  if (t > 13 && t < 15.5) kid.pose = busy(kid.pose, Math.sin(NOW * 8) * .12); if (t < 1.8) { kid.propTop = held('T'); kid.lockF = true; }
  kid.mood = last(t, 'happy', [[1.2, 'smile'], [2.15, 'shock'], [2.9, 'worry'], [4.8, 'shock'], [5.6, 'sad'], [8.45, 'talk'], [9.8, 'sad'], [12, 'neutral'], [13.05, 'talk'], [14.1, 'neutral'], [14.6, 'shock'], [15.6, 'worry'], [16.5, 'sad'], [20.4, 'tired'], [24.9, 'talk'], [26.2, 'tired'], [29.9, 'talk'], [32.2, 'tired']]);
  kid.lx = .7; kid.ly = last(t, 0, [[1.9, .3], [2.9, -.3], [4, .4], [4.85, -.1], [5.6, .4], [8.4, -.2], [10, .3], [12.8, .4], [14.6, -.3], [16.3, .4], [24.9, 0], [26.2, .5], [29.9, 0], [32.4, .5]]); kid.tears = t > 6.5 && t < 9.9 ? 1 : t > 16.8 && t < 20 ? 1 : t > 33.2 ? 1 : 0;
  A.Tdad = person(dad, t); tower(t, 'T'); A.Tkid = person(kid, t);
}
function botScene(t, A) {
  const [s, hs] = size(t, GROW.B); signs(t, GROW.B); tower(t, 'B'); bike(900, t, 'B'); kit(1616, true); scope(t);
  const dad = { x: B.dad(t), s: 1, look: 'bDad', old: t > 21, ...gait('B', 'dad', t, 1), f: flip(t, FM) };
  dad.pose = track(t, STAND, [[2.4, .6, KNEEL], [3.8, .3, { ...KNEEL, aF: [1.1, .5] }], [5, .4, KNEEL], [9.3, .5, STAND], [13.6, .7, SITW], [19.2, .6, STAND], [25.4, .4, TALK], [26.7, .5, STAND], [30.9, .4, { ...YAY, aF: [2.3, .2], aB: [-.2, .3] }], [31.8, .6, HUG]]);
  dad.mood = last(t, 'smile', [[2.15, 'shock'], [2.8, 'smile'], [3.9, 'talk'], [4.95, 'smile'], [7.6, 'talk'], [8.55, 'smile'], [9.4, 'happy'], [10.2, 'smile'], [13.8, 'neutral'], [15.45, 'talk'], [16.7, 'smile'], [18, 'happy'], [20.2, 'smile'], [25.1, 'worry'], [25.55, 'talk'], [26.65, 'smile'], [30.8, 'happy']]);
  dad.lx = .7; dad.ly = last(t, 0, [[2.2, .4], [5.6, 0], [9.7, 0], [12.9, .4], [15.4, 0], [20.4, 0], [24, .2], [31, 0]]);
  const kid = { x: B.kid(t), y: hop(t, 9.55) * .7 + hop(t, 18.4) * .7, s, hs, look: 'bKid', bow: '#ffcf5e', ...gait('B', 'kid', t, s), f: 1 };
  kid.pose = track(t, { ...STAND, aF: [.9, .8] }, [[1.45, .3, UP], [2.15, .3, { ...STAND, aF: [.8, 1] }], [2.9, .4, SHY], [5.6, .4, STAND], [7.9, .3, LOW], [8.7, .5, UP], [9.5, .2, YAY], [10, .3, STAND], [12.7, .5, FIX], [17.95, .35, YAY], [19.1, .4, STAND], [23.7, .4, FIT], [25.2, .3, { ...STAND, head: .16, aF: [.8, .6] }], [27.4, .4, LOW], [28.6, .4, FIT], [29.3, .7, UP], [30.6, .5, PEEK], [32, .7, HUG]]);
  if (t > 8 && t < 9.4) kid.pose = busy(kid.pose, Math.sin(NOW * 9) * .15); if (t > 13 && t < 17.7) kid.pose = busy(kid.pose, Math.sin(NOW * (t < 15.4 ? 8 : 5)) * .1); if (t < 1.8) { kid.propTop = held('B'); kid.lockF = true; }
  kid.mood = last(t, 'happy', [[1.2, 'smile'], [2.15, 'shock'], [2.9, 'worry'], [4.6, 'neutral'], [5.85, 'talk'], [6.7, 'hope'], [8, 'smile'], [9.4, 'happy'], [10.3, 'smile'], [12.5, 'neutral'], [13.8, 'talk'], [14.8, 'worry'], [16.2, 'neutral'], [16.9, 'smile'], [17.7, 'hope'], [18.4, 'happy'], [20.3, 'smile'], [24, 'neutral'], [25.15, 'shock'], [25.8, 'worry'], [26.6, 'smile'], [27.55, 'talk'], [28.75, 'neutral'], [29.8, 'smile'], [30.8, 'hope'], [32.1, 'talk'], [33.6, 'happy']]);
  kid.lx = .7; kid.ly = last(t, 0, [[1.9, .3], [2.9, 0], [3.4, .3], [3.9, 0], [7.9, .4], [8.9, 0], [12.8, .4], [13.8, 0], [15, .4], [15.5, 0], [16.8, .4], [18, 0], [25.2, .5], [25.7, 0], [26.6, .1], [27.4, .4], [29.3, -.4], [30.7, -.2], [32, 0]]);
  A.Bdad = person(dad, t); A.Bkid = person(kid, t);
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
  B: [A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 90], A => [mid(headC(A.Bkid), headC(A.Bdad), .5), 64]],
};
function panel(P, scene, now) {
  const top = P === PT, t = warp(top ? WARP_T : WARP_B, now), cam = P.cam(t), z0 = P.z(t); let A = {};
  g.save(); g.beginPath(); g.rect(0, P.y0, W, top ? MID : H - MID); g.clip();
  const hit = top ? RUSH.reduce((v, a, i) => v + (t > a ? Math.exp(-(t - a) * 8) * (.35 + .1 * i) : 0), 0) : 0; g.translate(0, Math.sin(now * 90) * 5 * hit);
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
  else sky(P, t, cam, z); if (top) clock(t, 1 - k * 1.4); else stairs(t, 1 - k * 1.4, [ox + B.kid(t) * z, oy - 110 * z]); if (k > 0) { g.fillStyle = '#10143a'; g.fillRect(-20, P.G - 4, W + 40, 900); g.fillStyle = `rgba(7,11,32,${k})`; g.fillRect(-20, P.G - 1200, W + 40, 1200 - (P.G - P.y0)); }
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