// Episode 16: Gaduh vs Damai (parents' conflict in front of the child). "Journey" style (see episode 04): a daughter between her mother and father at 5, 10 and 15.
// The same three disagreements in both lives: late for a birthday, lost on a trip, a boarding-school offer. Top: every fight cracks the sky like glass, until pieces fall out.
// Bottom: the sky cracks too, but each time they make up the crack is mended with gold.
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
  endTop: ['DIA MEMBESAR DALAM PERGADUHAN.', 'JADI DIA CARI TEMPAT SENYAP.'], endBot: ['DIA NAMPAK MEREKA BERBAIK.', 'JADI RUMAH TEMPAT DIA PULANG.'],
  note: ['Kajian 1,297 ibu: konflik yang merosakkan dikaitkan dengan anak rasa', 'kurang selamat; berselisih secara membina, dengan rasa lebih selamat'], ref: 'Lee et al. (2019) · Journal of Interpersonal Violence',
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
  const mx = 545 - cam * .015, my = P.moonY; const hl = g.createRadialGradient(mx, my, 10, mx, my, 85); hl.addColorStop(0, 'rgba(190,210,255,.35)'); hl.addColorStop(1, 'rgba(190,210,255,0)'); g.fillStyle = hl; g.fillRect(mx - 90, my - 90, 180, 180);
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
  gMum: { skin: '#b9bec9', top: '#8b909e', topD: '#6d7281', leg: '#777c8b', legD: '#5b606e', arm: '#a4a9b6', shoe: '#33363f', sole: '#cfd3dc', scarf: '#626878', rim: INK },
  gKid: { skin: '#e6e9f0', top: '#b3b8c4', topD: '#8f95a3', leg: '#9da2b0', legD: '#7b808e', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', tail: 1, hair: '#7a8090', rim: INK },
  bDad: { skin: '#6fa6ff', top: '#141a30', topD: '#0c1020', leg: '#10152a', legD: '#090c1a', arm: '#2f7bff', shoe: '#05070f', sole: '#ffffff', w: 27, hair: '#1a3f9e', old: '#9db8f0', rim: '#4c6bc4' },
  bMum: { skin: '#6fa6ff', top: '#141a30', topD: '#0c1020', leg: '#10152a', legD: '#090c1a', arm: '#2f7bff', shoe: '#05070f', sole: '#ffffff', scarf: '#2458cf', rim: '#4c6bc4' },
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
const quick = q => q < .12 ? q * q / .24 / .94 : q > .9 ? 1 - (1 - q) * (1 - q) / .2 / .94 : (q - .06) / .89;
// top: the parents stand further apart each time; bottom: closer
const T = {
  kid: t => track(t, 130, [[10, 2.9, 840], [20.8, 2.8, 1480]], quick),
  mum: t => track(t, -16, [[9.9, 3, 676], [20.7, 2.9, 1308]], quick),
  dad: t => track(t, 620, [[0, 1.9, 278], [10.1, 2.9, 1004], [20.9, 2.8, 1654]], quick),
};
const B = {
  kid: t => track(t, 130, [[10, 2.9, 840], [20.8, 2.8, 1480]], quick),
  mum: t => track(t, -16, [[4.6, .9, 14], [9.9, 3, 690], [16.1, .8, 716], [20.7, 2.9, 1338], [32, 1.1, 1398]], soft),
  dad: t => track(t, 620, [[0, 1.9, 278], [4.6, .9, 244], [10.1, 2.9, 990], [16.1, .8, 960], [20.9, 2.8, 1622], [32, 1.1, 1562]], q => q),
};
const cross = (f, x) => { let t = 0; while (f(t) < x) t += .01; return t; };
const GROW = { T: [cross(T.kid, 600), cross(T.kid, 1225)], B: [cross(B.kid, 600), cross(B.kid, 1225)] };   // moments the child passes the 10 and 15 signs
const size = (t, G) => { const k = prog(t, G[0], .45) + prog(t, G[1], .45), i = Math.min(1, Math.floor(k)), q = k - i; return [lerp(KS[i][1], KS[i + 1][1], q), lerp(KS[i][2], KS[i + 1][2], q)]; };
// walking phase integrates travelled distance so feet do not slide
const PH = {}; ['T', 'B'].forEach(p => ['kid', 'mum', 'dad'].forEach(w => { const f = (p === 'T' ? T : B)[w], a = [0]; for (let i = 1; i <= TOTAL * 120; i++) { const t = i / 120; a.push(a[i - 1] + Math.abs(f(t) - f(t - 1 / 120)) / (w === 'kid' ? size(t, GROW[p])[0] : 1) * TAU / 136); } PH[p + w] = a; }));
const gait = (p, w, t, s) => { const f = (p === 'T' ? T : B)[w], v = Math.abs(f(t + .04) - f(t - .04)) / .08; return { ph: PH[p + w][Math.min(Math.floor(TOTAL * 120), Math.max(0, Math.round(t * 120)))], amp: clamp(v / (90 * s)) }; };
const flip = (t, keys, v = 1) => { for (const [a, to] of keys) if (t >= a) v = lerp(v, to, soft(clamp((t - a) / .22))); return Math.abs(v) < .08 ? .08 : v; };
const pop1 = q => q <= 0 ? 0 : q >= 1 ? 1 : 1 + Math.pow(2, -9 * q) * -Math.cos(q * 9);

// ---------- props ----------
const WAVES = [4.5, 15.3, 25.9], SPLIT = [3.2, 14.2, 24.7], FREE = [5.4, 16.1, 27.7];   // top: each fight cracks the sky; bottom: it cracks, then is mended with gold
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
function cake(x, fire) { // birthday cake on a little table
  g.save(); g.translate(x, 0); seg([[-22, 0], [-17, -38]], 8, INK); seg([[22, 0], [17, -38]], 8, INK); seg([[-22, 0], [-17, -38]], 4, '#8a6a58'); seg([[22, 0], [17, -38]], 4, '#8a6a58'); box(-31, -45, 62, 9, 3, '#a88068');
  box(-22, -66, 44, 21, 4, '#ffb3c6'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-21, -65); g.lineTo(21, -65); for (let i = 0; i < 4; i++) g.quadraticCurveTo(21 - i * 10.5 - 5.2, -50 - (i % 2) * 3, 21 - (i + 1) * 10.5, -60); g.fill(); box(-2.5, -80, 5, 14, 1, '#7fc4ff', 1.8);
  if (fire > 0) { const f = 1 + .15 * Math.sin(NOW * 17); glow(0, -87, 42, '255,200,100', .7 * fire); g.fillStyle = '#ffd45e'; g.beginPath(); g.moveTo(0, -87 - 9 * f * fire); g.quadraticCurveTo(6, -84, 0, -80); g.quadraticCurveTo(-6, -84, 0, -87 - 9 * f * fire); g.fill(); }
  else if (fire < 0) { const q = clamp(-fire); g.strokeStyle = `rgba(200,210,235,${.7 * (1 - q)})`; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i < 12; i++) g.lineTo(Math.sin(i * .8 + NOW * 3) * i * .5, -82 - i * 4 * q); g.stroke(); }
  g.restore();
}
function map(k = 1) { if (k <= 0) return; g.save(); g.translate(8, -4); g.rotate(-.25); g.scale(k, k); g.fillStyle = '#f3ead0'; ink(2.4); g.beginPath(); g.moveTo(-21, -13); g.lineTo(-7, -17); g.lineTo(7, -13); g.lineTo(21, -17); g.lineTo(21, 13); g.lineTo(7, 17); g.lineTo(-7, 13); g.lineTo(-21, 17); g.closePath(); g.fill(); g.stroke(); seg([[-7, -16], [-7, 12]], 1.4, '#b9a97a'); seg([[7, -12], [7, 16]], 1.4, '#b9a97a'); g.setLineDash([3, 4]); g.lineCap = 'butt'; g.strokeStyle = '#e2453c'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-15, 8); g.quadraticCurveTo(-4, -12, 3, 2); g.lineTo(14, -7); g.stroke(); g.setLineDash([]); g.restore(); }
function letter() { g.save(); g.translate(7, -5); g.rotate(.12); box(-12, -16, 24, 31, 2, '#fff', 2.4); [-8, -2, 4].forEach(y => seg([[-7, y], [7, y]], 1.8, '#8fa0cc')); g.fillStyle = '#e2453c'; g.beginPath(); g.arc(5, 10, 3.4, 0, TAU); g.fill(); g.restore(); }
function guide(x) { seg([[x, 0], [x, -176]], 10, INK); seg([[x, 0], [x, -176]], 5, '#8a6a58'); [[-168, 1, '#4a78c9'], [-138, -1, '#4b9a78'], [-108, 1, '#a88068']].forEach(([y, d, c]) => { g.save(); g.translate(x, y); g.scale(d, 1); g.fillStyle = c; ink(2.6); g.beginPath(); g.moveTo(-15, -11); g.lineTo(34, -11); g.lineTo(46, 0); g.lineTo(34, 11); g.lineTo(-15, 11); g.closePath(); g.fill(); g.stroke(); seg([[-5, 0], [27, 0]], 2.6, 'rgba(255,255,255,.75)'); g.restore(); }); }
function suitcase(x) { g.save(); g.translate(x, 0); g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.roundRect(-10, -68, 20, 20, 5); g.stroke(); g.strokeStyle = '#8fa0cc'; g.lineWidth = 4; g.stroke(); box(-27, -54, 54, 50, 7, '#c9584f', 3); [-13, 13].forEach(q => seg([[q, -52], [q, -6]], 3, 'rgba(10,13,30,.45)')); [-17, 17].forEach(q => { g.fillStyle = INK; g.beginPath(); g.arc(q, -2, 4.5, 0, TAU); g.fill(); }); g.restore(); }
function lamp(x) {
  const gr = g.createLinearGradient(0, -232, 0, 0); gr.addColorStop(0, 'rgba(255,222,140,.42)'); gr.addColorStop(1, 'rgba(255,222,140,.05)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 62, -232); g.lineTo(x - 28, -232); g.lineTo(x + 45, 0); g.lineTo(x - 135, 0); g.fill(); glow(x - 45, -232, 55, '255,222,140', .55);
  const P = [[x, 0], [x, -232], [x - 10, -246], [x - 42, -246]]; seg(P, 9, INK); seg(P, 4.6, '#7d93b8'); g.fillStyle = '#ffe9a8'; ink(2.6); g.beginPath(); g.moveTo(x - 62, -231); g.lineTo(x - 28, -231); g.lineTo(x - 35, -248); g.lineTo(x - 55, -248); g.closePath(); g.fill(); g.stroke();
}
function houses() { [[62, 1.25, 1], [430, .85, 2], [1390, 1.05, 3], [1580, 1.25, 4]].forEach(([x, k, i]) => { g.save(); g.translate(x, 0); g.scale(k, k); g.fillStyle = '#2b3566'; g.strokeStyle = '#7f8ed0'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); g.rect(-46, -92, 92, 94); g.fill(); g.stroke(); g.fillStyle = '#3c4886'; g.beginPath(); g.moveTo(-60, -90); g.lineTo(0, -138); g.lineTo(60, -90); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#1a2148'; g.beginPath(); g.roundRect(-11, -42, 24, 43, 4); g.fill(); g.stroke(); [-29, 30].forEach((q, j) => { g.fillStyle = `rgba(255,208,120,${(i + j) % 3 ? .9 : .25})`; g.beginPath(); g.roundRect(q - 10, -72, 20, 20, 3); g.fill(); g.stroke(); seg([[q, -71], [q, -53]], 1.8, '#7f8ed0'); }); g.restore(); }); }
// ---------- symbol: the sky behind the family as a pane of glass ----------
const RAYS = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU + .22 * (rnd(i + 80) - .5) + .2, p = [[0, 0]]; for (let j = 1; j <= 9; j++) { const r = j * 50, w = a + (rnd(i * 13 + j) - .5) * .3; p.push([Math.cos(w) * r, Math.sin(w) * r * .82]); } return p; });
const NRAY = i => i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2, REACH = [[3, 5, 9], [0, 4.4, 8], [0, 0, 7]];   // which event starts each ray, and how far it runs after every event
function cut(pts, n) { const o = []; for (let j = 0; j < pts.length && j <= n; j++) o.push(pts[j]); const f = Math.floor(n), q = n - f; if (q > 0 && f + 1 < pts.length) o.push(mix(pts[f], pts[f + 1], q)); return o; }
const len = (t, K, i, sp) => { const n = NRAY(i); return K.reduce((v, a, e) => lerp(v, REACH[n][e], 1 - Math.pow(1 - clamp((t - a) / sp), 3)), 0); };
const RING = [[2, 0], [4, 1], [6, 2]];
function line(P, w, col) { if (P.length > 1) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); P.forEach(p => g.lineTo(...p)); g.stroke(); } }
const HOLES = [[1, 4, 6], [4, 4, 6], [7, 2, 4], [10, 4, 6], [8, 4, 6], [0, 2, 4]];
function glass(t, top, a) { // panel space, behind the figures
  if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(W / 2, top ? 262 : 748); const K = top ? WAVES : SPLIT;
  if (top) HOLES.forEach(([i, r0, r1], h) => { const q = t - WAVES[2] - .12 - h * .55; if (q <= 0) return; const A = RAYS[i], C = RAYS[(i + 1) % 12], P = [A[r0], A[r1], C[r1], C[r0]], cx = (P[0][0] + P[2][0]) / 2, cy = (P[0][1] + P[2][1]) / 2; g.fillStyle = '#02030a'; g.beginPath(); P.forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); g.save(); g.translate(cx, cy + 260 * q * q); g.rotate((h % 2 ? 1 : -1) * q * .9); g.fillStyle = 'rgba(120,130,205,.8)'; g.strokeStyle = '#eef3ff'; g.lineWidth = 2; g.beginPath(); P.forEach(p => g.lineTo((p[0] - cx) * .94, (p[1] - cy) * .94)); g.closePath(); if (q < 1.4) { g.fill(); g.stroke(); } g.restore(); });
  const lines = (T0, sp, w, col) => { RAYS.forEach((R, i) => { const n = len(t, T0, i, sp); if (n > .05) line(cut(R, n), w, col); }); RING.forEach(([r, e]) => { const q = clamp((t - T0[e] - sp * .5) / sp); if (q > 0) for (let i = 0; i < 12; i++) { const n = (i + 1) % 12; if (rnd(i * 3 + r) < .72 && len(t, T0, i, sp) >= r && len(t, T0, n, sp) >= r) line([RAYS[i][r], mix(RAYS[i][r], RAYS[n][r], q)], w * .8, col); } }); };
  const flash = K.reduce((v, k) => v + (t > k ? Math.exp(-(t - k) * 5) : 0), 0); if (top && flash > .02) glow(0, 0, 260, '225,235,255', .5 * flash);
  g.save(); g.translate(1.5, 2.5); lines(K, .35, top ? 5 : 4, 'rgba(3,5,18,.55)'); g.restore(); lines(K, .35, top ? 3 : 2.2, top ? 'rgba(232,240,255,.92)' : 'rgba(225,235,255,.75)');
  if (!top) { lines(FREE, 1.1, 13, 'rgba(255,190,80,.2)'); lines(FREE, 1.1, 4.6, '#ffcf5e'); lines(FREE, 1.1, 1.6, '#fff3c4'); RAYS.forEach((R, i) => { const n = len(t, FREE, i, 1.1), q = clamp((n - 1) / 1); if (q > 0) { const p = cut(R, n).pop(), s = 1 + .2 * Math.sin(NOW * 3 + i); glow(p[0], p[1], 20 * q * s, '255,215,120', .8); } }); }
  g.restore();
}

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tmum', 'Kenapa lambat lagi?', 2, 3.3); say('Bmum', 'Kenapa lambat lagi?', 2, 3.3);
say('Tdad', 'Awak asyik membebel!', 3.45, 4.6); say('Bdad', 'Maaf, abang lambat.', 4.4, 5.6);
say('Tmum', 'Awak memang tak kisah!', 5.35, 6.55); say('Bmum', 'Saya cuma risau tadi.', 7.7, 8.85);
say('Tkid', 'Siapa nak tiup lilin?', 8.4, 9.8, { up: 92 }); say('Bkid', 'Jom tiup sama-sama!', 8.95, 10.1, { up: 92 });
say('Tmum', 'Kita sesat lagi?', 13, 14.1); say('Bmum', 'Kita sesat lagi?', 13, 14.1);
say('Tdad', 'Awak yang salah tunjuk!', 14.25, 15.5); say('Bdad', 'Abang tersilap jalan. Maaf.', 15.1, 16.5);
say('Tkid', 'Semua ini salah saya?', 17.95, 19.3, { up: 44 }); say('Bmum', 'Tak apa. Cari sama-sama.', 17.95, 19.2);
say('Tdad', 'Jangan menyampuk!', 19.45, 20.5); say('Bkid', 'Saya nampak jalannya!', 19.35, 20.6, { up: 44 });
say('Tmum', 'Dia patut masuk asrama.', 23.6, 24.8); say('Bmum', 'Dia patut masuk asrama.', 23.6, 24.8);
say('Tdad', 'Awak selalu nak menang!', 24.9, 26.2); say('Bdad', 'Kita tanya dia dulu.', 25.3, 26.5);
say('Tkid', 'Saya pilih asrama.', 27.75, 29); say('Bkid', 'Saya nak cuba asrama.', 28.3, 29.5);
say('Tmum', 'Kenapa, sayang?', 29.2, 30.3); say('Bdad', 'Ayah dan ibu sokong.', 29.8, 31);
say('Tkid', 'Sebab di sana senyap.', 30.6, 32.8); say('Bkid', 'Nanti saya rindu rumah.', 31.6, 33.5);
const TALK = { ...STAND, lean: .05, aF: [.75, .75] }, POINT = { ...STAND, lean: .13, head: .03, aF: [1.15, .3], aB: [-.35, 1] }, HIPS = { ...STAND, lean: .06, aF: [-.55, 1.5], aB: [-.6, 1.4] }, FOLD = { ...STAND, lean: -.05, head: -.02, aF: [.35, 1.75], aB: [.4, 1.6] }, SHY = { ...STAND, lean: .05, head: .22, aF: [.25, .5], aB: [.2, .5] }, MAP = { ...STAND, lean: .05, head: .12, aF: [.5, 1.15], aB: [.45, 1.1] }, YAY = { ...STAND, lean: -.05, aF: [2.55, .2], aB: [-2.5, -.2] }, HOLD = { ...STAND, aF: [.35, 1.2] }, HUG = { ...STAND, lean: .1, head: .06, aF: [1.05, .1], aB: [.9, .2] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
const hop = (t, a) => t > a && t < a + .75 ? -18 * Math.abs(Math.sin((t - a) / .375 * Math.PI)) : 0;
const shiver = (t, a, b) => t > a && t < b ? Math.sin(NOW * 44) * 1.1 : 0;
function set(t, G, fire) { houses(); if (t > 15) suitcase(1426); lamp(470); lamp(1790); guide(1090); signs(t, G); cake(196, fire); }
const FM = [[9.9, 1], [12.9, 1]], FD = [[10, 1], [12.95, -1], [20.75, 1], [23.7, -1]];
function topScene(t, A) {
  const [s, hs] = size(t, GROW.T), old = t > GROW.T[1]; set(t, GROW.T, t < 9.3 ? 1 - .45 * prog(t, 4.6, 3) : -(t - 9.3) / 1.4);
  const mum = { x: T.mum(t), s: 1, look: 'gMum', ...gait('T', 'mum', t, 1), f: flip(t, [[6.9, -1], [9.7, 1], [19.5, -1], [20.6, 1], [26.6, -1], [28.3, 1]]) };
  mum.pose = track(t, STAND, [[1.7, .4, HIPS], [3.4, .3, FOLD], [5.2, .25, POINT], [6.7, .4, FOLD], [9.8, .4, STAND], [13, .3, TALK], [14.3, .3, HIPS], [15.6, .25, POINT], [17.4, .4, FOLD], [20.6, .4, STAND], [23.5, .3, POINT], [24.9, .3, HIPS], [26.4, .4, FOLD], [28.4, .5, STAND], [32.3, .7, SHY]]);
  mum.mood = last(t, 'worry', [[2, 'angry'], [3.4, 'neutral'], [4.4, 'shock'], [5.2, 'angry'], [6.7, 'tired'], [10, 'neutral'], [13, 'talk'], [14.2, 'shock'], [15.5, 'angry'], [17.2, 'tired'], [20.7, 'neutral'], [23.6, 'talk'], [24.9, 'angry'], [27.8, 'neutral'], [28.4, 'worry'], [29.2, 'talk'], [30.3, 'worry'], [31.8, 'shock'], [33, 'sad']]); mum.lx = .7; mum.ly = last(t, 0, [[29, .1]]); mum.tears = t > 33.4 ? 1 : 0;
  const dad = { x: T.dad(t), s: 1, look: 'gDad', old, ...gait('T', 'dad', t, 1), f: flip(t, [[6.8, 1], [7, 1], ...FD, [26.7, 1], [28.4, -1]], -1) };
  dad.pose = track(t, STAND, [[2.4, .4, HIPS], [3.35, .25, POINT], [5, .4, HIPS], [6.6, .4, FOLD], [9.9, .4, STAND], [12.6, .4, MAP], [14.1, .25, { ...POINT, aB: MAP.aB }], [15.7, .4, HIPS], [19.4, .25, { ...POINT, aF: [.8, .5] }], [20.7, .4, STAND], [23.9, .4, FOLD], [24.8, .25, POINT], [26.5, .4, FOLD], [28.5, .5, STAND], [32.4, .7, SHY]]);
  dad.mood = last(t, 'tired', [[2.4, 'neutral'], [3.4, 'angry'], [6.6, 'tired'], [10, 'neutral'], [14.2, 'angry'], [15.6, 'neutral'], [16.2, 'angry'], [17.5, 'tired'], [19.4, 'angry'], [20.7, 'neutral'], [24, 'worry'], [24.8, 'angry'], [27.8, 'shock'], [29, 'worry'], [31.8, 'shock'], [33, 'sad']]); dad.lx = .7; dad.ly = last(t, 0, [[12.7, .6], [14.1, 0], [19.4, .3], [20.6, 0]]);
  if (t > 12.4 && t < 14.2) { dad.propTop = () => map(pop1(clamp((t - 12.4) / .3)) * (1 - prog(t, 13.95, .25))); dad.lockF = true; }
  const kid = { x: T.kid(t) + shiver(t, 4.5, 8.3) + shiver(t, 15.3, 17.6), y: hop(t, .5), s, hs, look: 'gKid', bow: '#cfd3dc', ...gait('T', 'kid', t, s), f: flip(t, [[2, -1], [3.45, 1], [5.4, -1], [6.7, 1], [13, -1], [14.3, 1], [15.8, -1], [16.9, 1], [23.6, -1], [24.9, 1], [29.2, -1], [30.5, 1]]) };
  kid.pose = track(t, YAY, [[1.4, .5, STAND], [3.6, .4, SHY], [8.4, .4, { ...STAND, aF: [1, .3] }], [9.6, .5, SHY], [13, .4, STAND], [14.6, .4, SHY], [17.8, .4, { ...STAND, head: .08 }], [19.5, .3, SHY], [23.2, .4, HOLD], [25, .4, { ...HOLD, head: .14 }], [27.6, .4, HOLD], [32.8, .8, { ...HOLD, head: .1 }]]);
  kid.mood = last(t, 'happy', [[1.9, 'hope'], [2.4, 'worry'], [4.5, 'shock'], [5.3, 'worry'], [6.8, 'sad'], [8.4, 'talk'], [9.8, 'sad'], [12.9, 'neutral'], [14.3, 'worry'], [15.3, 'shock'], [16.3, 'worry'], [16.9, 'sad'], [17.95, 'talk'], [19.3, 'worry'], [19.5, 'sad'], [22.6, 'neutral'], [24.9, 'tired'], [27.75, 'talk'], [29, 'tired'], [30.6, 'talk'], [32.8, 'tired']]);
  kid.lx = .7; kid.ly = last(t, 0, [[2, -.5], [6.6, .15], [8.4, -.3], [9.7, .5], [13, -.3], [16.8, .15], [18, -.3], [19.4, .5], [22.5, 0], [26, .35], [27.7, 0], [33.4, .3]]); kid.tears = t > 6.6 && t < 10 ? 1 : t > 16.6 && t < 22 ? 1 : t > 33.2 ? 1 : 0;
  if (old) { kid.propTop = letter; kid.lockF = true; }
  A.Tmum = person(mum, t); A.Tdad = person(dad, t); A.Tkid = person(kid, t);
}
function botScene(t, A) {
  const [s, hs] = size(t, GROW.B), old = t > GROW.B[1]; set(t, GROW.B, t < 10.05 ? 1 : -(t - 10.05) / 1.4);
  const mum = { x: B.mum(t), s: 1, look: 'bMum', ...gait('B', 'mum', t, 1), f: 1 };
  mum.pose = track(t, STAND, [[1.7, .4, HIPS], [4.8, .5, STAND], [7.6, .3, TALK], [9, .4, { ...STAND, head: .12, lean: .06 }], [10, .4, STAND], [13, .3, TALK], [14.3, .3, HIPS], [15.9, .5, STAND], [17.9, .3, TALK], [19.3, .4, { ...STAND, head: .08 }], [20.6, .4, STAND], [23.5, .3, TALK], [25, .4, STAND], [28.3, .4, { ...STAND, head: .04 }], [32, .8, HUG]]);
  mum.mood = last(t, 'worry', [[2, 'angry'], [3.4, 'worry'], [5.1, 'neutral'], [5.8, 'smile'], [7.7, 'talk'], [8.85, 'smile'], [9.7, 'happy'], [10.6, 'smile'], [13, 'talk'], [14.2, 'worry'], [16, 'smile'], [17.95, 'talk'], [19.2, 'smile'], [20.2, 'happy'], [21.6, 'smile'], [23.6, 'talk'], [24.8, 'worry'], [26, 'smile'], [28.3, 'hope'], [29.6, 'smile'], [31.6, 'smile'], [33, 'happy']]); mum.lx = .7; mum.ly = last(t, 0, [[8.9, .4], [10.4, 0], [19.3, .25], [20.8, 0]]);
  const dad = { x: B.dad(t), s: 1, look: 'bDad', old, ...gait('B', 'dad', t, 1), f: flip(t, FD, -1) };
  dad.pose = track(t, STAND, [[2.4, .4, { ...STAND, head: .1 }], [4.2, .4, { ...TALK, head: .1 }], [5.8, .4, STAND], [9, .4, { ...STAND, head: .12, lean: .06 }], [10, .4, STAND], [12.6, .4, MAP], [15, .3, { ...MAP, head: .02 }], [17.2, .4, MAP], [20.5, .4, STAND], [25.2, .3, TALK], [26.6, .4, STAND], [29.7, .3, TALK], [31, .4, STAND], [32, .8, HUG]]);
  dad.mood = last(t, 'tired', [[2.4, 'worry'], [4.4, 'talk'], [5.6, 'smile'], [9.7, 'happy'], [10.6, 'smile'], [13, 'neutral'], [14.2, 'worry'], [15.1, 'talk'], [16.5, 'smile'], [20.2, 'happy'], [21.6, 'smile'], [24, 'neutral'], [25.3, 'talk'], [26.5, 'smile'], [29.8, 'talk'], [31, 'smile'], [33, 'happy']]); dad.lx = .7; dad.ly = last(t, 0, [[8.9, .4], [10.4, 0], [12.7, .6], [15, 0], [17.3, .6], [20.6, 0], [25.2, .15]]);
  if (t > 12.4 && t < 21) { dad.propTop = () => map(pop1(clamp((t - 12.4) / .3)) * (1 - prog(t, 20.6, .3))); dad.lockF = true; }
  const kid = { x: B.kid(t), y: hop(t, .5) + hop(t, 9.9) * .7 + hop(t, 19.5) * .8, s, hs, look: 'bKid', bow: '#ffc94d', ...gait('B', 'kid', t, s), f: flip(t, [[2, -1], [4.2, 1], [7.7, -1], [8.9, 1], [13, -1], [15, 1], [17.9, -1], [19.2, 1], [23.6, -1], [25.2, 1], [31.4, -1], [33.4, 1]]) };
  kid.pose = track(t, YAY, [[1.4, .5, STAND], [3.4, .4, SHY], [5.4, .4, STAND], [8.9, .3, YAY], [10.2, .4, STAND], [14.4, .4, { ...SHY, head: .1 }], [16.4, .4, STAND], [19.3, .3, { ...STAND, aF: [1.75, .1] }], [20.7, .4, STAND], [23.2, .4, HOLD]]);
  kid.mood = last(t, 'happy', [[1.9, 'hope'], [2.4, 'worry'], [5.4, 'hope'], [7, 'smile'], [8.95, 'happy'], [12.9, 'neutral'], [14.2, 'worry'], [16.2, 'hope'], [17.2, 'smile'], [19.35, 'happy'], [21.8, 'smile'], [23.6, 'neutral'], [24.8, 'worry'], [26, 'hope'], [27.1, 'smile'], [28.3, 'talk'], [29.5, 'smile'], [31.6, 'talk'], [33.5, 'smile'], [34.6, 'happy']]);
  kid.lx = .7; kid.ly = last(t, 0, [[2, -.5], [7.6, -.3], [10.4, 0], [13, -.35], [16.7, -.1], [17.9, -.3], [20, 0]]);
  if (old) { kid.propTop = letter; kid.lockF = true; }
  A.Bmum = person(mum, t); A.Bdad = person(dad, t); A.Bkid = person(kid, t);
}

// ---------- panels ----------
const CAM = t => track(t, 60, [[0, 2, 130], [9.9, 3.1, 840], [20.7, 3, 1480]]), ZOOM = t => track(t, 1, [[0, 2, 1.1], [9.9, 1.2, 1], [12.6, 1.2, 1.06], [20.6, 1.2, 1], [23.4, 1.4, 1.1]]);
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
  B: [A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 90], A => [headC(A.Bkid), 58]],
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
  else sky(P, t, cam, z); glass(t, top, 1 - k * 1.4); if (k > 0) { g.fillStyle = '#10143a'; g.fillRect(-20, P.G - 4, W + 40, 900); g.fillStyle = `rgba(7,11,32,${k})`; g.fillRect(-20, P.G - 1200, W + 40, 1200 - (P.G - P.y0)); }
  g.restore();
  if (!top) { const w = prog(t, 5.4, 1) * .05 + prog(t, 28, 3) * .08 + k * (n > 0 ? .16 : 0), cy = k ? lerp(G2 - 120, 800, k) : G2 - 120; const gr = g.createRadialGradient(W / 2, cy, 30, W / 2, cy, 420); gr.addColorStop(0, `rgba(255,190,100,${w * 1.6})`); gr.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = gr; g.fillRect(0, MID, W, 680); }
  g.save(); g.translate(ox, oy); g.scale(z, z); ground(P, -ox / z, (W - ox) / z);
  const mood = top ? prog(t, 4.5, 1) * .06 + prog(t, 15.3, 1) * .08 + prog(t, 25.9, 2) * .1 : 0;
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