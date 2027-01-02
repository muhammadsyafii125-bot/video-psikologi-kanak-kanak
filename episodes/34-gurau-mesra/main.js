// Episode 34: Gurau Kasar vs Gurau Mesra (a father who jokes about his daughter's looks vs one who jokes with her). "Journey" style (see episode 04): a girl at 6, 10 and 13.
// The same three moments: her new ribbon, a family photo, her birthday cake. Top: a funhouse mirror "CUMA GURAU" that bends her reflection, bigger each time.
// Bottom: a popcorn box "KETAWA BERSAMA" that grows and finally bursts.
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
  endTop: ['GURAUAN TENTANG RUPA,', 'ANAK SIMPAN LAMA.'], endBot: ['GURAUAN YANG MESRA,', 'SEMUA IKUT KETAWA.'],
  note: ['Kajian 372 pelajar perempuan: usikan ayah tentang rupa', 'berkait dengan rasa tidak puas hati terhadap badan sendiri'], ref: 'Keery dll. (2005) · Journal of Adolescent Health',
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
const SIGN = [[-98, 6], [614, 10], [1252, 13]];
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
  gDad: { skin: '#b9bec9', top: '#6d7281', topD: '#565b69', leg: '#4b4f5d', legD: '#3d414e', arm: '#8b90a0', shoe: '#33363f', sole: '#cfd3dc', hair: '#3f4350', w: 27, rim: INK },
  bDad: { skin: '#6fa6ff', top: '#ffb52e', topD: '#cf8612', leg: '#1a2146', legD: '#111634', arm: '#ffc95e', shoe: '#05070f', sole: '#ffffff', hair: '#16235e', w: 27, rim: '#141a40' },
  gKid: { skin: '#e6e9f0', top: '#c0c5d1', topD: '#9da2b0', leg: '#8d92a1', legD: '#737888', arm: '#d5d9e3', shoe: '#ff5a5f', sole: '#e9ecf2', curl: 1, hair: '#6f7586', rim: INK },
  gMan: { skin: '#a9aebb', top: '#6d7281', topD: '#565b69', leg: '#565b69', legD: '#464a57', arm: '#7d8292', shoe: '#33363f', sole: '#cfd3dc', hair: '#3f4350', w: 26, rim: INK },
  gDoc: { skin: '#b3b8c4', top: '#dde1ea', topD: '#b9bec9', leg: '#565b69', legD: '#464a57', arm: '#e9ecf2', shoe: '#33363f', sole: '#cfd3dc', hair: '#4b4f5d', specs: 1, w: 26, rim: INK },
  bMum: { skin: '#6fa6ff', top: '#1fa88f', topD: '#14796a', leg: '#1a2146', legD: '#111634', arm: '#35c4a8', shoe: '#05070f', sole: '#ffffff', scarf: '#ff8fa8', w: 25, rim: '#141a40' },
  bKid: { skin: '#8dbcff', top: '#b06bff', topD: '#7d3fc4', leg: '#25407a', legD: '#182c58', arm: '#7ab0ff', shoe: '#ffd35e', sole: '#ffffff', curl: 1, hair: '#2a4fc6', rim: '#1c2350' },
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
    if (C.curl) { const q = []; for (let j = 0; j < 9; j++) { const a = Math.PI * (.68 + j * .128), b = Math.sin(NOW * 2.4 + j) * .7; q.push([-3 + Math.cos(a) * (HR + 5 + b), -3 + Math.sin(a) * (HR + 5 + b), 14]); } g.fillStyle = C.rim; q.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r + 2.6, 0, TAU); g.fill(); }); g.fillStyle = C.hair; q.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; q.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 3.4, 5.4); g.stroke(); }); }
    g.fillStyle = C.rim; g.beginPath(); g.arc(0, 0, HR + 2.4, 0, TAU); g.fill(); g.fillStyle = C.skin; g.beginPath(); g.arc(0, 0, HR, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.arc(-7, -9, 11, 0, TAU); g.fill();
    if (C.curl) { [[-21, -12, 9], [-13, -21, 10], [0, -24, 10], [12, -22, 8]].forEach(([x, y, r]) => { g.fillStyle = C.hair; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }); }
    else if (C.hair) { g.fillStyle = o.old && C.old ? C.old : C.hair; g.strokeStyle = C.rim; g.lineWidth = 2.2; g.beginPath(); g.arc(0, 0, HR + 1.5, Math.PI * (C.tail ? .98 : .88), -.42); g.quadraticCurveTo(12, C.tail ? -21 : -18, -6, -17); g.quadraticCurveTo(-18, -14, C.tail ? -20 : -19, C.tail ? -2 : 8); g.closePath(); g.fill(); g.stroke(); if (C.tail) { g.fillStyle = o.bow || '#cfd3dc'; g.beginPath(); g.arc(-25, -13, 5, 0, TAU); g.fill(); g.stroke(); } }
    if (o.ribbon) { const q = o.ribbon; g.save(); g.translate(C.curl ? -12 : -2, C.curl ? -38 : -31); g.rotate(-.15 + Math.sin(NOW * 3) * .05); g.scale(q, q); ribbon(C.skin[1] === 'b' || C.skin[1] === 'e' ? '#a4a9b6' : '#ff4f7b'); g.restore(); }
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
function ribbon(c) { [-1, 1].forEach(d => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(d * 8, -17, d * 27, -17, d * 24, 0); g.bezierCurveTo(d * 27, 15, d * 8, 13, 0, 0); g.fill(); g.stroke(); }); g.beginPath(); g.roundRect(-5.5, -6, 11, 12, 4); g.fill(); g.stroke(); }
function glow(x, y, r, rgb, a = 1) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(.25, `rgba(${rgb},${a * .45})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }

// ---------- timelines ----------
const KS = [[6, .58, 1.27], [10, .75, 1.12], [13, .9, 1.03]];  // age, body scale, head scale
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
const FILL = [5.15, 15.5, 29.3], FLOW = [8.75, 19.0, 30.3], HERO = 33.0;   // FILL: the mirror rises and bends. FLOW: the popcorn box lands. HERO: it bursts
const CUT = .62;   // seconds after FILL when the glass bends
const ink = (w = 2.4) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
const box = (x, y, w, h, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
const disc = (x, y, r, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); };
const poly = (pts, c, lw = 2.6) => { g.fillStyle = c; ink(lw); g.beginPath(); pts.forEach(q => g.lineTo(...q)); g.closePath(); g.fill(); g.stroke(); };
const rod = (pts, w, c) => { seg(pts, w + 4.5, INK); seg(pts, w, c); };
const word = (s, x, y, z, c) => { g.fillStyle = c; g.font = `800 ${z}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const heart = (x, y, k, c) => { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = c; ink(2.2); g.beginPath(); g.moveTo(0, 13); g.bezierCurveTo(-24, -4, -11, -21, 0, -8); g.bezierCurveTo(11, -21, 24, -4, 0, 13); g.fill(); g.stroke(); g.restore(); };
const star = (x, y, r, c) => { g.fillStyle = c; ink(1.8); g.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? r * .48 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); };
const flower = (x, y, r, c) => { for (let j = 0; j < 5; j++) { const a = j * TAU / 5 - .3; disc(x + Math.cos(a) * r * .75, y + Math.sin(a) * r * .75, r * .55, c, 1.5); } disc(x, y, r * .45, '#ffe28c', 1.3); };
function wall(x0, x1, h, top, c) { box(x0, -h, x1 - x0, h, 4, top ? c[0] : c[1], 3); g.fillStyle = 'rgba(10,13,30,.16)'; g.fillRect(x0 + 2, -46, x1 - x0 - 4, 44); box(x0 - 12, -h - 14, x1 - x0 + 24, 16, 4, top ? '#3f4350' : c[2], 3); }
const pot = (x, top, c) => { [-9, 0, 9].forEach((d, j) => { seg([[x + d * .4, -30], [x + d, -52 - (j % 2) * 9]], 3, top ? '#565b69' : '#2f9a5f'); flower(x + d, -56 - (j % 2) * 9, 7, top ? '#a4a9b6' : c); }); poly([[x - 17, -32], [x + 17, -32], [x + 12, 0], [x - 12, 0]], top ? '#6d7281' : '#d9703f', 2.6); box(x - 20, -37, 40, 9, 3, top ? '#7d8292' : '#ee8a55', 2.4); };
const bunting = (x0, n, y, top) => { for (let q = 0; q < n; q++) { const x = x0 + q * 44; seg([[x, y + 9 * Math.sin(q * 1.1 + .5)], [x + 44, y + 9 * Math.sin((q + 1) * 1.1 + .5)]], 2, top ? '#8a8fa0' : '#fff'); poly([[x + 8, y + 4], [x + 32, y + 4], [x + 20, y + 28]], top ? '#6d7281' : ['#ff7a59', '#ffd35e', '#36c08e', '#b48bff'][q % 4], 2); } };
const balloon = (x, y, c, t) => { const w = Math.sin(NOW * 1.3 + x) * 4; seg([[x, y + 80], [x + w, y + 20]], 1.8, '#cfd3dc'); g.fillStyle = c; ink(2.6); g.beginPath(); g.ellipse(x + w, y, 19, 23, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(x + w - 7, y - 8, 4, 7, .4, 0, TAU); g.fill(); };
function place(C, i, top, t) {
  if (i === 0) { // home: window, family pictures, a sofa, a coat rack
    wall(C - 180, C + 330, 288, top, ['#5b6072', '#ffcfa8', '#c9744a']); for (let q = 0; q < 12; q++) { g.fillStyle = top ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.22)'; g.fillRect(C - 172 + q * 42, -284, 18, 238); }
    box(C - 76, -262, 128, 100, 5, top ? '#8a8fa0' : '#aee3ff', 3.4); disc(C + 18, -232, 12, top ? '#b9bccb' : '#ffe28c', 2); seg([[C - 12, -260], [C - 12, -164]], 4, top ? '#565b69' : '#fff'); [[-88, -1], [64, 1]].forEach(([x, d]) => poly([[C + x - 14, -270], [C + x + 14, -270], [C + x + 10 + d * 6, -150], [C + x - 10 + d * 6, -150]], top ? '#737888' : '#ff8fb0', 2.6)); rod([[C - 108, -272], [C + 84, -272]], 4, top ? '#3f4350' : '#8f5632');
    box(C + 200, -256, 54, 60, 4, top ? '#8a8fa0' : '#fffaf0', 3); heart(C + 227, -226, .8, top ? '#565b69' : '#ff5a7f'); box(C + 268, -240, 44, 44, 4, top ? '#8a8fa0' : '#fffaf0', 3); star(C + 290, -218, 13, top ? '#565b69' : '#ffc94d');
    const c = top ? '#6d7281' : '#2fa69a', c2 = top ? '#7d8292' : '#49c4b6'; box(C + 176, -104, 160, 74, 14, c, 3); box(C + 190, -58, 132, 30, 8, c2, 2.6); box(C + 166, -74, 26, 66, 10, c2, 3); box(C + 320, -74, 26, 66, 10, c2, 3); g.save(); g.translate(C + 226, -76); g.rotate(-.2); box(-18, -18, 36, 34, 7, top ? '#8a8fa0' : '#ffd35e', 2.4); g.restore();
    pot(C - 150, top, '#ff8fb0');
  } else if (i === 1) { // a family day out: a photo corner under a canopy, and a photographer
    [C - 210, C + 118].forEach(x => rod([[x, 0], [x, -262]], 7, top ? '#8a8fa0' : '#fff')); for (let q = 0; q < 8; q++) { g.fillStyle = top ? (q % 2 ? '#8a8fa0' : '#6d7281') : (q % 2 ? '#fff' : '#36b0ff'); ink(2.6); g.beginPath(); g.moveTo(C - 226 + q * 45, -300); g.lineTo(C - 181 + q * 45, -300); g.lineTo(C - 181 + q * 45, -262); g.arc(C - 203.5 + q * 45, -262, 22.5, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); }
    box(C - 192, -214, 292, 176, 6, top ? '#5b6072' : '#ffe0ec', 3); for (let q = 0; q < 14; q++) { const x = C - 176 + (q % 7) * 43, y = -192 + Math.floor(q / 7) * 130; flower(x, y, 10, top ? '#8a8fa0' : ['#ff7a9c', '#ffb545', '#b48bff'][q % 3]); } box(C - 142, -298, 192, 34, 7, top ? '#3f4350' : '#fff6d8', 3); word('HARI KELUARGA', C - 46, -280, 19, top ? '#cfd3dc' : '#c23a6c');
    balloon(C + 146, -232, top ? '#7d8292' : '#ff7a59', t); balloon(C + 182, -258, top ? '#6d7281' : '#ffd35e', t); 
    person({ x: C + 292, s: .98, f: -1, look: top ? 'gMan' : 'bMan', pose: { ...STAND, lean: .05, aF: [1.1, .5], aB: [.9, .6] }, mood: top ? last(t, 'smile', [[14.2, 'neutral'], [16.2, 'worry']]) : last(t, 'smile', [[15.5, 'happy']]), lx: .7, ly: .1 }, t);
    [[-20, 0], [0, 0], [22, 0]].forEach(([d]) => rod([[C + 222, -118], [C + 222 + d, 0]], 4, top ? '#3f4350' : '#3a4270')); box(C + 198, -154, 48, 36, 6, top ? '#3f4350' : '#26305e', 3); disc(C + 198, -136, 12, top ? '#8a8fa0' : '#8fd8ff', 3); box(C + 210, -164, 20, 10, 3, top ? '#565b69' : '#ff5a7f', 2.4);
    const f = t - 19.15; if (!top && f > 0 && f < .5) glow(C + 192, -136, 150 * (1 - f), '255,255,240', .95 * (1 - f * 2));
  } else { // her birthday at home
    wall(C - 190, C + 350, 292, top, ['#565b6c', '#9fc4ff', '#3a62b8']); g.fillStyle = top ? '#4c5060' : '#7ba8f2'; g.fillRect(C - 188, -92, 536, 90); seg([[C - 188, -92], [C + 348, -92]], 3, INK); bunting(C - 184, 2, -282, top); bunting(C + 156, 4, -282, top);
    box(C - 92, -286, 240, 42, 8, top ? '#3f4350' : '#fff6d8', 3); word('SELAMAT HARI JADI', C + 28, -264, 20, top ? '#cfd3dc' : '#c23a6c');
    balloon(C - 158, -206, top ? '#7d8292' : '#ff7a59', t); balloon(C + 160, -214, top ? '#6d7281' : '#ffd35e', t); balloon(C + 322, -220, top ? '#7d8292' : '#36c08e', t);
  }
}
function desk(C, top) { // table with the birthday cake
  box(C + 164, -82, 180, 14, 4, top ? '#7d8292' : '#ffd9a0', 3); [C + 178, C + 318].forEach(x => box(x, -68, 12, 68, 3, top ? '#646978' : '#c98a4a', 2.6));
  const x = C + 218; box(x - 36, -112, 72, 30, 5, top ? '#8a8fa0' : '#ff9fc0', 2.8); box(x - 25, -136, 50, 25, 5, top ? '#a4a9b6' : '#fff4e0', 2.8); [-24, -8, 8, 24].forEach(d => disc(x + d, -110, 6, top ? '#b9bec9' : '#fff', 1.6)); [-13, 0, 13].forEach((d, j) => { box(x + d - 2.5, -152, 5, 16, 1, top ? '#6d7281' : ['#5b9bff', '#ffd35e', '#36c08e'][j], 1.6); if (!top) { const q = 1 + .15 * Math.sin(NOW * 11 + j); glow(x + d, -158, 15, '255,210,110', .8); g.fillStyle = '#ffb52e'; g.beginPath(); g.ellipse(x + d, -157, 2.6, 5 * q, 0, 0, TAU); g.fill(); } });
  box(C + 290, -89, 40, 7, 3, '#fff', 2);
}

// ---------- the symbol. Top: a funhouse mirror "CUMA GURAU" that bends her reflection, bigger each time. Bottom: a popcorn box "KETAWA BERSAMA" that grows and bursts ----------
const SX = [166, 868, 1518], SB = [166, 868, 1608], SK = [.74, .96, 1.22], LK = [.8, 1.02, 1.28];
function mirror(i, t) {
  const a = t - FILL[i]; if (a <= 0) return; const k = SK[i], up = 1 - Math.exp(-a * 9) * Math.cos(a * 15), v = soft(clamp((a - CUT) / .5)), w = Math.sin(NOW * 2.2) * v, ring = a > CUT ? Math.exp(-(a - CUT) * 2.2) * Math.sin((a - CUT) * 26) : 0;
  const edge = (r, n = 40) => { g.beginPath(); for (let j = 0; j <= n; j++) { const q = j / n * TAU, y = Math.sin(q), b = 1 + (.1 * Math.sin(y * 5 + NOW * 1.6) + .05 * ring) * v; g.lineTo(Math.cos(q) * (42 + r) * b, -104 + y * (70 + r)); } g.closePath(); };
  g.save(); g.translate(SX[i], 0); glow(0, -95 * k, 130 * k, '170,140,255', .2); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 2, 46 * k, 5 * k, 0, 0, TAU); g.fill(); g.scale(k, k * up);
  rod([[-20, -4], [0, -34], [20, -4]], 6, '#4b3a78'); edge(9); g.fillStyle = '#6a4fb0'; ink(3.4); g.fill(); g.stroke(); disc(0, -184, 8, '#8f74d8', 2.6);
  edge(0); g.fillStyle = '#cdd6ea'; ink(2.6); g.fill(); g.stroke(); g.save(); edge(-1); g.clip();
  g.strokeStyle = 'rgba(120,130,175,.5)'; g.lineWidth = 2.5; for (let j = 0; j < 6; j++) { g.beginPath(); for (let x = -46; x <= 46; x += 6) g.lineTo(x, -160 + j * 24 + Math.sin(x * .11 + j + NOW * 2) * 7 * v); g.stroke(); }
  // her reflection, straight at first, then bent out of shape
  const hx = 1 + v * ([.1, .62, .5][i] + .07 * w), hy = 1 - v * ([.06, .24, .2][i] + .05 * w), fl = 1 + v * ([.55, .15, .25][i]); g.translate(4 * w, -112);
  g.fillStyle = '#9da2b0'; ink(2.6); g.beginPath(); g.ellipse(0, 52, 15 * (1 + v * [0, .2, .95][i]), 32, 0, 0, TAU); g.fill(); g.stroke();
  for (let j = 0; j < 9; j++) { const q = Math.PI * (.95 + j * .1375), r = 20 * fl; disc(Math.cos(q) * r * hx, Math.sin(q) * r * hy - 2, 8.5 * (1 + (fl - 1) * .5), '#6f7586', 2); }
  g.save(); g.scale(hx, hy); disc(0, 0, 20, '#e6e9f0', 2.4); [-7, 7].forEach((x, j) => { disc(x, -2, 4.4 + (j ? 1.4 * v : 0), '#fff', 1.6); disc(x, -1, 2, INK, .2); }); g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); for (let x = -7; x <= 7; x++) g.lineTo(x, 10 + Math.sin(x * .9) * 1.8 * v); g.stroke(); g.restore();
  g.restore(); g.globalAlpha = .6; seg([[-26, -142], [-14, -160]], 5, '#fff'); seg([[-27, -124], [-20, -134]], 4, '#fff'); g.globalAlpha = 1;
  const q = soft(clamp((a - .25) / .3)); g.save(); g.scale(q, q); box(-54, -22, 108, 25, 5, '#a31f1f', 2.8); word('CUMA GURAU', 0, -8.5, 14.5, '#fff'); g.restore(); g.restore();
}
const corn = (x, y, r, a, c = '#fff6d6') => { g.save(); g.translate(x, y); g.rotate(a); [[-.55, .1], [.5, .2], [0, -.55], [.05, .5]].forEach(q => disc(q[0] * r, q[1] * r, r * .62, c, 1.8)); g.fillStyle = c; g.beginPath(); g.arc(0, 0, r * .6, 0, TAU); g.fill(); g.fillStyle = '#ffc94d'; g.beginPath(); g.arc(r * .1, r * .05, r * .28, 0, TAU); g.fill(); g.restore(); };
function popcorn(i, t) {
  const v = t - FLOW[i]; if (v <= 0) return; const u = soft(clamp(v / .4)), k = LK[i] * u * (1 + .16 * Math.sin(Math.PI * clamp(v / .6))), glee = i === 2 && t > HERO - .1, sh = glee ? Math.sin(NOW * 34) * 1.6 * clamp((HERO + 3 - t) / .8) : 0;
  g.save(); g.translate(SB[i] + sh, 0); glow(0, -60 * k, 120 * k, '255,214,120', .45 + (glee ? .2 : 0)); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 2, 40 * k, 5 * k, 0, 0, TAU); g.fill(); g.scale(k, k);
  for (let j = 0; j < 5; j++) { const p = (NOW * .75 + rnd(j + i * 7)) % 1, d = (rnd(j + 3) - .5) * 74, on = clamp(v * 2 - 1); g.globalAlpha = on * clamp((1 - p) * 4); corn(d * p * 1.2, -92 - 58 * Math.sin(p * Math.PI), 7, p * 6 + j); g.globalAlpha = 1; }   // a few always popping
  [[-26, -88], [-9, -91], [9, -91], [26, -88], [-18, -101], [0, -105], [18, -101], [-7, -114], [9, -113]].forEach(([x, y], j) => corn(x, y + Math.sin(NOW * 5 + j) * .8, 11.5, j * 1.3, j % 3 ? '#fff6d6' : '#ffe9a8'));
  const X = (q, y) => (q - .5) * (52 + 24 * y); g.fillStyle = '#fff'; poly([[-26, 0], [26, 0], [38, -84], [-38, -84]], '#fff', 3.2); for (let j = 0; j < 7; j += 2) { g.fillStyle = '#ff4f5e'; g.beginPath(); g.moveTo(X(j / 7, 0), -1.5); g.lineTo(X((j + 1) / 7, 0), -1.5); g.lineTo(X((j + 1) / 7, 1), -82.5); g.lineTo(X(j / 7, 1), -82.5); g.fill(); } ink(3.2); g.beginPath(); g.moveTo(-26, 0); g.lineTo(26, 0); g.lineTo(38, -84); g.lineTo(-38, -84); g.closePath(); g.stroke();
  const q = soft(clamp((v - .4) / .35)); if (q > 0) { g.translate(0, -44); g.scale(q, q); box(-42, -18, 84, 36, 7, '#fffaf0', 2.6); word('KETAWA', 0, -6, 16, '#c0311a'); word('BERSAMA', 0, 9, 13.5, '#c0311a'); } g.restore();
}
function rising(t) { // the box bursts: rings, and popcorn raining over both of them
  const h = t - HERO, x0 = SB[2], y0 = -100 * LK[2]; if (h > 0) { for (let j = 0; j < 3; j++) { const q = h * .8 - j * .22; if (q > 0 && q < 1) { g.globalAlpha = .7 * (1 - q); g.strokeStyle = '#ffe28c'; g.lineWidth = 5 * (1 - q) + 1; g.beginPath(); g.arc(x0, y0, 46 + 110 * q, 0, TAU); g.stroke(); g.globalAlpha = 1; } }
    for (let j = 0; j < 22; j++) { const p = (h * .42 + rnd(j)) % 1, on = clamp(h * 3 - rnd(j + 9)), vx = (rnd(j + 3) - .68) * 430; g.globalAlpha = on * clamp((1 - p) * 5); corn(x0 + vx * p, y0 - 30 - 560 * p * (1 - p) * (.5 + .4 * rnd(j + 5)) + 130 * p * p, 9 + 5 * rnd(j + 5), p * 9 + j, j % 3 ? '#fff6d6' : '#ffe08a'); g.globalAlpha = 1; } }
  FLOW.forEach((q, n) => { const a = (t - q - .2) / 1.1; if (a <= 0 || a >= 1) return; const x = SB[n], y = -60 * LK[n]; glow(x, y, 130, '255,214,120', .5 * (1 - a)); for (let j = 0; j < 12; j++) { const an = j * TAU / 12 + n, r = 34 + 80 * a; g.globalAlpha = 1 - a; star(x + Math.cos(an) * r, y + Math.sin(an) * r, 6 * (1 - a) + 2, '#ffe28c'); g.globalAlpha = 1; } });
}
const photo = () => { g.save(); g.rotate(-.12); box(-20, -30, 40, 44, 3, '#fff', 2.4); g.fillStyle = '#8fd8ff'; g.fillRect(-15, -25, 30, 27); disc(-5, -10, 7, '#6fa6ff', 1.5); disc(7, -8, 6, '#2a4fc6', 1.5); disc(8, -7, 4.2, '#8dbcff', 1); g.restore(); };

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Tkid', 'Ayah, cantik tak?', 1.6, 3.15); say('Bkid', 'Ayah, cantik tak?', 1.6, 3.15);
say('Tdad', 'Rambut macam penyapu!', 3.2, 4.8); say('Bdad', 'Cantik! Ayah pun nak!', 5.0, 6.4);
say('Tkid', 'Tak payah reben, ayah.', 7.5, 8.55); say('Bkid', 'Ayah pun comel!', 8.65, 9.8);
say('Tkid', 'Ayah, jom bergambar!', 12.6, 13.85); say('Bkid', 'Ayah, jom bergambar!', 12.6, 13.85);
say('Tdad', 'Pipi pau! Muat ke?', 13.9, 15.3); say('Bdad', 'Semua sebut... cendol!', 15.4, 16.7);
say('Tkid', 'Saya tak nak bergambar.', 17.75, 18.8); say('Bkid', 'Cendol! Cendol lagi!', 18.85, 20.1);
say('Tkid', 'Jom potong kek!', 23.3, 24.45); say('Bkid', 'Jom potong kek!', 23.3, 24.45);
say('Tdad', 'Jangan banyak, nanti bulat!', 24.5, 25.6); say('Bdad', 'Potong besar untuk awak!', 25.65, 26.7);
say('Bmum', 'Ayah dah curi krim!', 27.95, 29.2); say('Tkid', 'Saya tak lapar.', 29.5, 30.85);
say('Bkid', 'Nah, reben untuk ayah!', 30.95, 32.5);
const KSAD = { ...STAND, lean: .06, head: .14, aF: [.15, .5], aB: [0, .4] }, KDOWN = { ...STAND, lean: .12, head: .2, aF: [.1, .25], aB: [0, .25] };
const KTRY = { ...STAND, lean: .04, aF: [.55, 1.1], aB: [.3, .9] }, KPOINT = { ...STAND, lean: .05, aF: [1.5, .1] }, KHOLD = { ...STAND, aF: [.45, 1.15], aB: [.1, .4] }, KHEAD = { ...STAND, lean: .03, aF: [.35, 1.0], aB: [.2, .7] };
const MWAIT = { ...KNEEL, aF: [.5, .85], aB: [.4, .8] }, MTALK = { ...STAND, lean: .06, aF: [.6, .9] }, MHUG = { ...STAND, lean: .06, aF: [1.05, .3] }, MRUSH = { ...STAND, lean: .12, aF: [1.1, .6], aB: [-.5, 1.3] }, MWATCH = { ...STAND, lean: .03, head: .14, aF: [.55, 1.75], aB: [-.05, .2] }, MSPEAK = { ...STAND, lean: .05, aF: [1.0, .5], aB: [-.1, .3] }, MGIVE = { ...STAND, lean: .12, aF: [1.2, .2] }, MLOW = { ...STAND, lean: .2, head: .08, aF: [.35, .6], aB: [.2, .6] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x - 24, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
function scenery(p, t, A) {
  const top = p === 'T'; C0.forEach((x, i) => place(x, i, top, t)); signs(t, GROW.T);
  const m = top ? last(t, 'smile', [[24.9, 'neutral'], [26, 'worry']]) : last(t, 'smile', [[27.95, 'talk'], [29.2, 'happy'], [30.4, 'smile'], [32.6, 'happy']]);
  A[p + 'mum'] = person({ x: C0[2] + 286, s: .96, f: -1, look: top ? 'gMum' : 'bMum', pose: { ...STAND, lean: .04, aF: [.5, 1.1], aB: [.4, 1.0] }, mood: m, lx: .7, ly: .2 }, t); desk(C0[2], top);
  [0, 1, 2].forEach(i => top ? mirror(i, t) : popcorn(i, t)); if (!top) rising(t);
}
function make(t, w, look, face, base, keys, K) { const [s, hs] = K ? size(t, GROW.T, K) : [1, 1]; return { x: T[w](t), s, hs, look, f: flip(t, face), ...gait(w, t, s), pose: track(t, base, keys) }; }
const hold = (o, q, k = 1.15) => { o.lockF = 1; o.propTop = () => { g.save(); g.scale(k, k); q(); g.restore(); }; };
const LAUGH = t => ({ ...STAND, lean: -.07 + .03 * Math.sin(NOW * 9), head: -.06, aF: [.45, 1.9], aB: [-.05, .2] }), MPOINT = { ...STAND, lean: .05, aF: [1.25, .25], aB: [-.1, .3] }, MRIB = { ...STAND, lean: .05, aF: [2.5, .9], aB: [-.1, .2] };
const KRIB = { ...STAND, lean: -.02, aF: [.35, .5], aB: [-.35, -.3] };
function topScene(t, A) {
  scenery('T', t, A); const L = LAUGH(t);
  const dad = make(t, 'mum', 'gDad', [[0, -1], [9.8, 1], [12.6, -1], [18.9, 1], [19.9, -1], [20.5, 1], [23.15, -1], [30.95, 1]], STAND, [[1.9, .4, MWATCH], [3.1, .25, MPOINT], [4.5, .3, L], [6.6, .5, MWATCH], [9.3, .4, STAND], [13.7, .3, MPOINT], [15, .3, L], [17.2, .5, STAND], [24.3, .25, MPOINT], [25.6, .3, L], [27.9, .5, STAND]]);
  dad.mood = last(t, 'smile', [[3.1, 'laugh'], [6.8, 'smile'], [10, 'neutral'], [12.6, 'smile'], [13.8, 'laugh'], [17.4, 'smile'], [20.6, 'neutral'], [23.2, 'smile'], [24.4, 'laugh'], [28, 'smile'], [30.8, 'neutral']]); dad.lx = .6; dad.ly = last(t, .3, [[9.3, .1], [13, .3], [20, .1], [23.1, .2], [30.8, .1]]);
  const kid = make(t, 'kid', 'gKid', [[0, 1]], STAND, [[1.4, .3, KRIB], [3.9, .5, KSAD], [6, .5, KDOWN], [9.7, .3, STAND], [12.5, .3, KTRY], [14.6, .4, KSAD], [16.2, .5, KDOWN], [22.7, .3, STAND], [23.2, .3, KTRY], [25.2, .5, KSAD], [30.9, .5, KDOWN]], KS);
  kid.mood = last(t, 'smile', [[1.4, 'hope'], [3.5, 'shock'], [4.7, 'sad'], [6.3, 'fake'], [7.5, 'sad'], [10.4, 'neutral'], [12.5, 'smile'], [14.2, 'shock'], [15.3, 'sad'], [20.6, 'tired'], [23.2, 'smile'], [24.9, 'shock'], [25.9, 'hold'], [28.6, 'sad']]);
  kid.lx = .7; kid.ly = last(t, 0, [[1.4, -.2], [4.7, .2], [6.3, 0], [7.5, .3], [10, .2], [12.6, -.2], [15.6, .2], [16.8, .6], [17.7, .2], [20, .3], [23.2, -.1], [26.6, .1], [31, .3]]); kid.tears = (t > 16.6 && t < 18.6) || t > 32.5 ? 1 : 0;
  kid.ribbon = 1 - soft(clamp((t - 8.2) / .3)); if (t > 8.45 && t < 9.9) hold(kid, () => ribbon('#a4a9b6'), .8);
  A.Tdad = person(dad, t); A.Tkid = person(kid, t);
}
function botScene(t, A) {
  scenery('B', t, A);
  const dad = make(t, 'mumB', 'bDad', [[0, -1], [9.85, 1], [12.6, -1], [20.5, 1], [23.1, -1], [27.9, 1], [29.3, -1]], STAND, [[3.2, .5, MLOW], [4.9, .35, MRIB], [6.4, .4, MLOW], [9.5, .3, STAND], [13.2, .4, MLOW], [15.3, .3, MPOINT], [17, .4, MLOW], [19.8, .4, STAND], [23.6, .4, MLOW], [25.6, .3, { ...MLOW, aF: [.7, .7] }], [27.8, .3, STAND], [32.7, .4, MHUG]]);
  dad.mood = last(t, 'smile', [[3.2, 'hope'], [4.9, 'talk'], [6.4, 'happy'], [10.6, 'smile'], [15.4, 'laugh'], [16.7, 'smile'], [19, 'laugh'], [20.3, 'smile'], [23.6, 'soft'], [25.65, 'talk'], [26.7, 'soft'], [28.2, 'shock'], [29.3, 'laugh'], [30.9, 'smile'], [32.8, 'laugh']]); dad.lx = .6; dad.ly = last(t, .2, [[3.5, .05], [9.5, .2], [20.2, .1], [33, .1]]);
  dad.ribbon = soft(clamp((t - 5.3) / .25)) * (1 - soft(clamp((t - 10.6) / .3))) || soft(clamp((t - 32.5) / .25)); if (t > 4.9 && t < 5.4) hold(dad, () => ribbon('#ff4f7b'), .9);
  const kid = make(t, 'kidB', 'bKid', [[0, 1]], STAND, [[1.4, .3, KRIB], [4.2, .4, STAND], [8.6, .25, KPOINT], [9.9, .3, STAND], [12.5, .3, KTRY], [15.0, .4, STAND], [18.5, .3, KTRY], [20.15, .3, KHOLD], [22.7, .3, STAND], [23.2, .3, KTRY], [26.2, .3, STAND], [30.4, .3, KPOINT], [32.6, .3, STAND]], KS);
  kid.mood = last(t, 'smile', [[1.4, 'hope'], [3.9, 'smile'], [5.6, 'hope'], [7.1, 'laugh'], [9.8, 'happy'], [10.6, 'smile'], [14.9, 'smile'], [15.8, 'hope'], [17.2, 'laugh'], [20.1, 'happy'], [21.2, 'smile'], [25.4, 'smile'], [26.3, 'hope'], [27.1, 'happy'], [28, 'smile'], [29.1, 'laugh'], [30.4, 'hope'], [32.7, 'laugh']]);
  kid.lx = .7; kid.ly = last(t, 0, [[1.4, -.2], [3.7, 0], [8.6, -.3], [10, 0], [12.6, -.2], [14.3, -.1], [20, 0], [23.2, -.1]]); kid.ribbon = 1;
  if (t > 20.15 && t < 22.7) hold(kid, photo, 1.1); else if (t > 30.5 && t < 32.5) hold(kid, () => ribbon('#ff4f7b'), .9);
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
  B: [A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 92], A => [headC(A.Bkid), 90], A => [mid(headC(A.Bdad), headC(A.Bkid), .5), 66]],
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
