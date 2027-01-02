// Episode 35: Paksa Peluk vs Beri Pilihan (a mother who makes her son hug relatives vs one who lets him choose how to greet). "Journey" style (see episode 04): a boy at 5, 9 and 13.
// The same three moments: an aunt at Hari Raya, an uncle at a wedding, a friend who keeps pushing him at the beach. Top: a puppeteer's bar "IKUT SAJA" that lifts his arms, with more strings each time.
// Bottom: a traffic light "SAYA PILIH" that he controls, bigger each time, and it turns green when HE asks for a hug.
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
  endTop: ['DIPAKSA PELUK,', 'ANAK BELAJAR DIAM.'], endBot: ['DIBERI PILIHAN,', 'ANAK BELAJAR BERSUARA.'],
  note: ['Kajian temu bual 21 ibu: semua mengakui pentingnya', 'anak kecil diberi pilihan tentang kemesraan dan badan'], ref: 'Adegbesan (2021) · University of North Carolina at Greensboro',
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
  gMak: { skin: '#a9aebb', top: '#5f6474', topD: '#4c5060', leg: '#565b69', legD: '#464a57', arm: '#737888', shoe: '#33363f', sole: '#cfd3dc', scarf: '#8b90a0', w: 29, rim: INK },
  bMak: { skin: '#7fb0ff', top: '#9a63e8', topD: '#6f3fb8', leg: '#1a2146', legD: '#111634', arm: '#b58af5', shoe: '#05070f', sole: '#ffffff', scarf: '#ffd35e', w: 29, rim: '#141a40' },
  gPal: { skin: '#c9cdd8', top: '#7d8292', topD: '#646978', leg: '#565b69', legD: '#464a57', arm: '#9da2b0', shoe: '#33363f', sole: '#cfd3dc', hair: '#33363f', w: 22, rim: INK },
  bPal: { skin: '#9cc6ff', top: '#ff9a3c', topD: '#cf7016', leg: '#1a2146', legD: '#111634', arm: '#ffb56e', shoe: '#05070f', sole: '#ffffff', hair: '#2b1f5e', w: 22, rim: '#141a40' },
  gMum: { skin: '#b9bec9', top: '#7d8292', topD: '#646978', leg: '#565b69', legD: '#464a57', arm: '#8b90a0', shoe: '#33363f', sole: '#cfd3dc', scarf: '#5f6474', w: 25, rim: INK },
  gDad: { skin: '#b9bec9', top: '#6d7281', topD: '#565b69', leg: '#4b4f5d', legD: '#3d414e', arm: '#8b90a0', shoe: '#33363f', sole: '#cfd3dc', hair: '#3f4350', w: 27, rim: INK },
  bDad: { skin: '#6fa6ff', top: '#ffb52e', topD: '#cf8612', leg: '#1a2146', legD: '#111634', arm: '#ffc95e', shoe: '#05070f', sole: '#ffffff', hair: '#16235e', w: 27, rim: '#141a40' },
  gKid: { skin: '#e6e9f0', top: '#c0c5d1', topD: '#9da2b0', leg: '#8d92a1', legD: '#737888', arm: '#d5d9e3', shoe: '#4b4f5d', sole: '#e9ecf2', hair: '#4b4f5d', rim: INK },
  gMan: { skin: '#a9aebb', top: '#6d7281', topD: '#565b69', leg: '#565b69', legD: '#464a57', arm: '#7d8292', shoe: '#33363f', sole: '#cfd3dc', hair: '#3f4350', w: 26, rim: INK },
  gDoc: { skin: '#b3b8c4', top: '#dde1ea', topD: '#b9bec9', leg: '#565b69', legD: '#464a57', arm: '#e9ecf2', shoe: '#33363f', sole: '#cfd3dc', hair: '#4b4f5d', specs: 1, w: 26, rim: INK },
  bMum: { skin: '#6fa6ff', top: '#ff7a9c', topD: '#c94f72', leg: '#1a2146', legD: '#111634', arm: '#ff9db6', shoe: '#05070f', sole: '#ffffff', scarf: '#ffe0ec', w: 25, rim: '#141a40' },
  bKid: { skin: '#8dbcff', top: '#35c46f', topD: '#1f8f4c', leg: '#25407a', legD: '#182c58', arm: '#62dc93', shoe: '#ffd35e', sole: '#ffffff', hair: '#16235e', rim: '#1c2350' },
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
    if (o.songkok > .05) { g.save(); g.translate(-3, -19); g.rotate(-.1); g.scale(o.songkok, o.songkok); g.fillStyle = C.skin === '#8dbcff' ? '#1a2146' : '#33363f'; g.strokeStyle = C.rim; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-25, 5); g.lineTo(-21, -19); g.quadraticCurveTo(0, -25, 22, -18); g.lineTo(25, 4); g.quadraticCurveTo(0, -3, -25, 5); g.fill(); g.stroke(); seg([[-17, -4], [0, -7], [17, -4]], 2, C.skin === '#8dbcff' ? '#ffd35e' : '#737888'); g.restore(); }
    if (o.phones) { g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(-2, 0, HR + 4, Math.PI * 1.03, -.9); g.stroke(); g.strokeStyle = '#59607a'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#59607a'; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.ellipse(-20, 4, 8, 12, 0, 0, TAU); g.fill(); g.stroke(); } }
  g._skin = C.skin; drawFace(o.mood || 'neutral', NOW + (o.x > 0 ? .7 : 0), o.lx ?? .5, o.ly ?? 0, o.tears || 0);
  if (C.specs) { g.strokeStyle = '#f4f7ff'; g.lineWidth = 2.2; [[2.4, 8.8], [18, 8]].forEach(([x, r]) => { g.beginPath(); g.arc(x, -1, r, 0, TAU); g.stroke(); }); seg([[-6.4, -2], [-22, -5]], 2.2, '#f4f7ff'); }
  if (o.lit) { const L = o.lit * (.8 + .12 * Math.sin(NOW * 9) + .08 * Math.sin(NOW * 23)); g.beginPath(); g.arc(0, 0, HR + 1, 0, TAU); g.clip(); const q = g.createRadialGradient(26, 24, 2, 26, 24, 58); q.addColorStop(0, `rgba(90,225,255,${.6 * L})`); q.addColorStop(1, 'rgba(90,225,255,0)'); g.fillStyle = q; g.fillRect(-40, -40, 80, 80); }
  g.restore();
  if (o.prop) { g.save(); g.translate(...A[2]); o.prop(); g.restore(); }
  out(A, 11.5, C.arm, C.rim); if (o.propTop) { g.save(); g.translate(...A[2]); o.propTop(); g.restore(); }
  g.restore();
  const w = q => [o.x + q[0] * s * F, (o.y || 0) + q[1] * s];
  return { head: w([hd[0], hd[1] - R - 6]), chest: w([n[0] + 14, n[1] + 22]), hand: w(A[2]), handB: w(B[2]), elb: w(A[1]), neck: w(n), bag: w([-26, -hip - TOR * .75]), s };
}
function glow(x, y, r, rgb, a = 1) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(.25, `rgba(${rgb},${a * .45})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }

// ---------- timelines ----------
const KS = [[5, .56, 1.3], [9, .73, 1.14], [13, .9, 1.03]];  // age, body scale, head scale
const quick = q => q < .12 ? q * q / .24 / .94 : q > .9 ? 1 - (1 - q) * (1 - q) / .2 / .94 : (q - .06) / .89;
const C0 = [165, 880, 1525];   // centre of each of the three places
const T = {
  kid: t => track(t, -190, [[0, 1.4, 50], [10, 2.5, 752], [20.8, 2.5, 1402]], quick),
  mum: t => track(t, 282, [[9.9, 2.6, 990], [20.6, 2.3, 1642]], quick),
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
const FILL = [5.15, 15.5, 29.3], FLOW = [8.75, 19.0, 30.3], HERO = 33.0;   // FILL: new strings drop. FLOW: the traffic light lands. HERO: it turns green
const CUT = .62;   // seconds after FILL when the strings pull tight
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
const ketupat = (x, y, c, c2) => { seg([[x, y - 34], [x, y - 14]], 2, c2); [-5, 5].forEach(d => seg([[x, y + 13], [x + d, y + 30]], 2.4, c2)); poly([[x, y - 17], [x + 17, y], [x, y + 17], [x - 17, y]], c, 2.4); [[-8, 9], [0, 17]].forEach(() => 0); [[-11, -6, 6, 11], [-6, -11, 11, 6], [11, -6, -6, 11], [6, -11, -11, 6]].forEach(q => seg([[x + q[0], y + q[1]], [x + q[2], y + q[3]]], 1.8, c2)); };
const ball = (x, y, r, top) => { disc(x, y, r, top ? '#a4a9b6' : '#fff', 2.6); [0, 1, 2].forEach(j => { g.fillStyle = top ? '#7d8292' : ['#ff5a7f', '#ffd35e', '#36b0ff'][j]; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r - 1.5, j * 2.09 + NOW * .4, j * 2.09 + 1.05 + NOW * .4); g.fill(); }); };
function place(C, i, top, t) {
  if (i === 0) { // Hari Raya at the aunt's wooden house
    wall(C - 180, C + 340, 288, top, ['#5b6072', '#e8a86a', '#8f5632']); for (let q = 0; q < 13; q++) seg([[C - 176 + q * 42, -284], [C - 176 + q * 42, -4]], 2, top ? 'rgba(20,22,34,.35)' : 'rgba(120,62,24,.4)');
    box(C - 92, -226, 136, 92, 4, top ? '#8a8fa0' : '#aee3ff', 3.4); seg([[C - 24, -224], [C - 24, -136]], 4, top ? '#565b69' : '#8f5632'); [[-96, 1], [32, -1]].forEach(([x]) => poly([[C + x - 10, -232], [C + x + 26, -232], [C + x + 20, -128], [C + x - 4, -128]], top ? '#737888' : '#36c08e', 2.6)); rod([[C - 114, -232], [C + 66, -232]], 4, top ? '#3f4350' : '#8f5632');
    for (const q of [0, 1, 2, 5]) ketupat(C - 148 + q * 88, -256, top ? '#8a8fa0' : ['#ffd35e', '#7ddf64'][q % 2], top ? '#565b69' : '#2f8f4a');
    box(C + 74, -280, 196, 32, 7, top ? '#3f4350' : '#1f7a4a', 3); word('SELAMAT HARI RAYA', C + 172, -263, 17, top ? '#cfd3dc' : '#ffe28c');
    box(C + 300, -62, 62, 10, 3, top ? '#6d7281' : '#a8642f', 2.6); [306, 346].forEach(x => box(C + x, -52, 9, 52, 2, top ? '#565b69' : '#8f5632', 2.4)); [[312, '#ff7a59'], [340, '#ffd35e']].forEach(([x, c]) => { box(C + x - 10, -88, 21, 25, 5, top ? '#a4a9b6' : c, 2.4); box(C + x - 11, -95, 23, 8, 3, top ? '#7d8292' : '#fff', 2); });
    pot(C - 150, top, '#ff8fb0');
    person({ x: C + 262, s: 1, f: -1, look: top ? 'gMak' : 'bMak', pose: track(t, STAND, [[.9, .4, OPEN], [5.2, .5, STAND], ...(top ? [[6.2, .5, OPEN]] : [[8.9, .25, WAVE], [10.4, .4, STAND]])]), mood: last(t, 'smile', [[1.5, 'talk'], [3.1, 'smile'], ...(top ? [] : [[8.9, 'laugh']])]), lx: .7, ly: .25 }, t);
  } else if (i === 1) { // a wedding: the dais, drapes and flowers
    box(C - 206, -286, 330, 250, 8, top ? '#565b6c' : '#ffd6e4', 3); for (let q = 0; q < 9; q++) { const x = C - 200 + q * 36; g.fillStyle = top ? (q % 2 ? '#646978' : '#5b6072') : (q % 2 ? '#ffc0d6' : '#ffe9f0'); g.fillRect(x, -282, 34, 242); }
    for (let q = 0; q < 4; q++) { g.fillStyle = top ? '#8a8fa0' : '#fff'; ink(2.4); g.beginPath(); g.moveTo(C - 206 + q * 82.5, -286); g.lineTo(C - 123.5 + q * 82.5, -286); g.quadraticCurveTo(C - 165 + q * 82.5, -222, C - 206 + q * 82.5, -286); g.fill(); g.stroke(); flower(C - 206 + q * 82.5, -280, 11, top ? '#a4a9b6' : '#ff7a9c'); } flower(C + 124, -280, 11, top ? '#a4a9b6' : '#ff7a9c');
    box(C - 126, -246, 172, 34, 7, top ? '#3f4350' : '#fff6d8', 3); word('MAJLIS KAHWIN', C - 40, -228, 19, top ? '#cfd3dc' : '#c23a6c');
    box(C - 190, -134, 46, 104, 12, top ? '#7d8292' : '#ffc94d', 3); box(C + 62, -134, 46, 104, 12, top ? '#7d8292' : '#ffc94d', 3); box(C - 214, -38, 346, 38, 5, top ? '#4c5060' : '#c9567f', 3);
    [C - 236, C + 160].forEach(x => { rod([[x, 0], [x, -150]], 5, top ? '#8a8fa0' : '#ffd35e'); for (let q = 0; q < 9; q++) { const a = Math.PI + q * Math.PI / 8; rod([[x, -150], [x + Math.cos(a) * 24, -162 + Math.sin(a) * 30], [x + Math.cos(a) * 44, -146 + Math.sin(a) * 14]], 3, top ? '#a4a9b6' : ['#ff5a7f', '#ffd35e', '#36c08e'][q % 3]); } });
    person({ x: C + 262, s: 1.02, f: -1, look: top ? 'gMan' : 'bMan', songkok: 1, pose: track(t, STAND, [[11.9, .4, OPEN], [16.2, .5, STAND], ...(top ? [[17, .5, OPEN]] : [[18.9, .3, SALAM]])]), mood: last(t, 'smile', [[12.5, 'talk'], [13.9, 'smile'], ...(top ? [] : [[18.6, 'happy']])]), lx: .7, ly: .2 }, t);
  } else { // a family day at the beach
    const x0 = C - 262, x1 = C + 700, gr = g.createLinearGradient(0, -104, 0, -24); gr.addColorStop(0, top ? '#646978' : '#2f9fd8'); gr.addColorStop(1, top ? '#8a8fa0' : '#9be8ee'); g.fillStyle = gr; g.beginPath(); g.moveTo(x0, 0); g.quadraticCurveTo(x0 + 20, -104, x0 + 90, -104); g.lineTo(x1, -104); g.lineTo(x1, 0); g.fill();
    for (let j = 0; j < 3; j++) { g.strokeStyle = `rgba(255,255,255,${top ? .25 : .6})`; g.lineWidth = 2.4; g.beginPath(); for (let x = x0 + 80 - j * 22; x < x1; x += 8) g.lineTo(x, -84 + j * 20 + Math.sin(x * .07 + t * 1.6 + j * 2) * 2.6); g.stroke(); }
    const bx = C + 62 + Math.sin(NOW * .5) * 12; poly([[bx - 2, -176], [bx - 2, -112], [bx - 44, -112]], top ? '#a4a9b6' : '#fff', 2.6); poly([[bx + 4, -168], [bx + 4, -112], [bx + 34, -112]], top ? '#8a8fa0' : '#ff7a59', 2.6); poly([[bx - 50, -106], [bx + 46, -106], [bx + 32, -86], [bx - 38, -86]], top ? '#565b69' : '#a8642f', 2.6);
    g.fillStyle = top ? '#7d8292' : '#f3d08c'; g.beginPath(); g.moveTo(x0 - 40, 2); g.quadraticCurveTo(x0 + 60, -34, x0 + 240, -28); g.lineTo(x1, -24); g.lineTo(x1, 2); g.fill();
    rod([[C - 196, 0], [C - 186, -110], [C - 158, -222]], 13, top ? '#565b69' : '#a8642f'); for (let q = 0; q < 7; q++) { const a = -Math.PI * 1.12 + q * .58, w = Math.sin(NOW * 1.4 + q) * 5, L = 86, x = C - 158, y = -224; g.fillStyle = top ? '#6d7281' : q % 2 ? '#2f9a5f' : '#49c47a'; ink(2.6); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * .6, y + Math.sin(a) * L * .6 - 30, x + Math.cos(a) * L, y + Math.sin(a) * L * .5 + 22 + w); g.quadraticCurveTo(x + Math.cos(a) * L * .45, y + Math.sin(a) * L * .4 - 4, x, y); g.fill(); g.stroke(); } [[-8, 6], [7, 8]].forEach(([a, b]) => disc(C - 158 + a, -224 + b, 8, top ? '#4c5060' : '#8f5632', 2.2));
    ball(C + 232, -17, 17, top);
  }
}

// ---------- the symbol. Top: a puppeteer's bar "IKUT SAJA" over the boy, more strings each time. Bottom: a traffic light "SAYA PILIH" that he controls ----------
const SB = [166, 868, 1716], BK = [.86, 1.06, 1.3], BY = [292, 312, 347], LK = [.78, 1, 1.24];
function puppet(t, x, q) {   // q: the boy's anchors, found by a dry run
  if (t <= FILL[0]) return; const n = FILL.filter(v => t > v).length - 1, a = t - FILL[n], up = 1 - Math.exp(-a * 7) * Math.cos(a * 11), old = n ? n - 1 : 0;
  const k = n ? lerp(BK[old], BK[n], up) : BK[0], y = n ? -lerp(BY[old], BY[n], up) : -BY[0] - 260 * (1 - up), pull = FILL.reduce((v, f) => v + (t > f + CUT ? Math.exp(-(t - f - CUT) * 5) * Math.sin((t - f - CUT) * 34) : 0), 0);
  const ends = [[-58, q.handB], [58, q.hand], [-30, [q.neck[0] - 12 * q.s, q.neck[1] + 10 * q.s]], [30, q.elb], [-78, [q.x - 10 * q.s, q.neck[1] + 46 * q.s]], [78, [q.hand[0] - 6, q.hand[1]]]], m = [2, 4, 6][n];
  ends.slice(0, m).forEach(([d, e], j) => { const f = j >= [0, 2, 4][n] ? clamp(a / CUT) : 1, p0 = [x + d * k, y + 6], p1 = [lerp(p0[0], e[0], f), lerp(p0[1], e[1], f)]; g.strokeStyle = 'rgba(10,13,30,.7)'; g.lineWidth = 3.4; g.lineCap = 'round'; for (let w = 0; w < 2; w++) { g.beginPath(); g.moveTo(...p0); g.quadraticCurveTo((p0[0] + p1[0]) / 2 + pull * 5, (p0[1] + p1[1]) / 2, ...p1); g.stroke(); g.strokeStyle = '#ff6b6b'; g.lineWidth = 1.7; } });
  g.save(); g.translate(x, y); g.rotate(Math.sin(NOW * 1.7) * .035 + pull * .03); g.scale(k, k); glow(0, 0, 120, '255,80,80', .22);
  rod([[-34, -16], [34, 12]], 8, '#5f3a22'); rod([[-82, 0], [82, 0]], 11, '#8f5632');
  box(-20, -64, 40, 30, 8, '#33363f', 2.8); box(-24, -40, 48, 30, 12, '#e6e9f0', 2.8); [-17, -6, 5, 16].forEach(d => box(d - 5.5, -20, 11, 27, 5.5, '#e6e9f0', 2.4));   // a gloved hand on the bar
  box(-52, 6, 104, 25, 5, '#a31f1f', 2.8); word('IKUT SAJA', 0, 19.5, 16, '#fff'); g.restore();
}
const LAMP = (i, t) => i === 0 ? last(t, 1, [[9.3, 2]]) : i === 1 ? last(t, 0, [[19.75, 2]]) : last(t, 0, [[HERO, 2]]);   // 0 red, 1 amber, 2 green
function light(i, t) {
  const v = t - FLOW[i]; if (v <= 0) return; const u = soft(clamp(v / .4)), k = LK[i] * u * (1 + .16 * Math.sin(Math.PI * clamp(v / .6))), on = LAMP(i, t), C = [['#ff4f5e', '#5a2230', '255,80,90'], ['#ffc94d', '#5a4a20', '255,201,77'], ['#3ddc84', '#1c4f38', '70,235,140']];
  g.save(); g.translate(SB[i], 0); glow(0, -110 * k, 130 * k, C[on][2], .42); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 2, 34 * k, 5 * k, 0, 0, TAU); g.fill(); g.scale(k, k);
  box(-22, -9, 44, 10, 4, '#26305e', 2.6); rod([[0, -8], [0, -66]], 8, '#3a4a8a'); box(-26, -168, 52, 106, 13, '#26305e', 3.2);
  [0, 1, 2].forEach(j => { const y = -150 + j * 31.5, lit = j === on; if (lit) glow(0, y, 34, C[j][2], .75); disc(0, y, 13, lit ? C[j][0] : C[j][1], 2.4); if (lit && j === 2) heart(0, y + 2, .5, '#fff'); if (lit && j === 0) { seg([[-5, y - 5], [5, y + 5]], 3.6, '#fff'); seg([[5, y - 5], [-5, y + 5]], 3.6, '#fff'); } if (lit && j === 1) [-5, 0, 5].forEach(d => { g.fillStyle = '#fff'; g.beginPath(); g.arc(d, y, 2, 0, TAU); g.fill(); }); });
  const q = soft(clamp((v - .4) / .35)); if (q > 0) { g.translate(0, -44); g.scale(q, q); box(-50, -14, 100, 27, 7, '#fffaf0', 2.6); word('SAYA PILIH', 0, .5, 15.5, '#1f7a4a'); } g.restore();
}
function rising(t) { // green at last: rings and hearts around the two of them
  const h = t - HERO, x0 = 1450, y0 = -170; if (h > 0) { for (let j = 0; j < 3; j++) { const q = h * .7 - j * .22; if (q > 0 && q < 1) { g.globalAlpha = .7 * (1 - q); g.strokeStyle = '#8dffc0'; g.lineWidth = 5 * (1 - q) + 1; g.beginPath(); g.arc(SB[2], -150 * LK[2], 40 + 120 * q, 0, TAU); g.stroke(); g.globalAlpha = 1; } }
    for (let j = 0; j < 20; j++) { const p = (h * .3 + rnd(j)) % 1, on = clamp(h * 2 - rnd(j + 9)), d = (j % 2 ? 1 : -1) * (98 + 100 * rnd(j + 3)); g.globalAlpha = on * clamp(p * 5) * clamp((1 - p) * 4); heart(x0 + d + Math.sin(p * 6 + j) * 8, y0 + 130 - 270 * p, .5 + .4 * rnd(j + 5), ['#ff5a7f', '#ffd35e', '#3ddc84'][j % 3]); g.globalAlpha = 1; } }
  FLOW.forEach((q, n) => { const a = (t - q - .2) / 1.1; if (a <= 0 || a >= 1) return; const x = SB[n], y = -100 * LK[n]; glow(x, y, 130, '255,214,120', .5 * (1 - a)); for (let j = 0; j < 12; j++) { const an = j * TAU / 12 + n, r = 34 + 80 * a; g.globalAlpha = 1 - a; star(x + Math.cos(an) * r, y + Math.sin(an) * r, 6 * (1 - a) + 2, '#ffe28c'); g.globalAlpha = 1; } });
}

const bubbles = [];
const say = (who, txt, a, b, o = {}) => bubbles.push({ who, txt, a, b, ...o });
say('Trel', 'Mari peluk Mak Long!', 1.6, 3.15); say('Brel', 'Mari peluk Mak Long!', 1.6, 3.15);
say('Tmum', 'Peluk cepat! Jangan sombong!', 3.2, 4.8); say('Bmum', 'Nak peluk atau lambai?', 5.0, 6.4);
say('Tkid', 'Saya malu, ibu...', 7.5, 8.55); say('Bkid', 'Lambai! Hai, Mak Long!', 8.65, 9.8);
say('Trel2', 'Sini, peluk Pak Long!', 12.5, 13.75); say('Brel2', 'Sini, peluk Pak Long!', 12.5, 13.75);
say('Tmum', 'Jangan degil! Ikut saja!', 13.8, 15.3); say('Bkid', 'Saya nak salam saja.', 15.35, 16.7);
say('Tkid', 'Kenapa saya kena ikut?', 17.75, 18.8); say('Bmum', 'Boleh! Awak yang pilih.', 18.85, 20.1);
say('Tkid', 'Kawan asyik tolak saya.', 23.2, 24.45); say('Bkid', 'Kawan asyik tolak saya.', 23.2, 24.45);
say('Tmum', 'Kenapa awak diam saja?', 24.5, 25.6); say('Bmum', 'Lepas itu awak buat apa?', 25.65, 26.7);
say('Bkid', 'Saya cakap, tak nak!', 27.95, 29.2); say('Tkid', 'Ibu suruh ikut saja.', 29.5, 30.85);
say('Bkid', 'Ibu, saya nak peluk!', 30.95, 32.4); say('Bmum', 'Ibu bangga dengan awak.', 32.5, 33.6);
const OPEN = { ...STAND, lean: .1, aF: [1.15, .25], aB: [1.5, .35] }, WAVE = { ...STAND, lean: .02, aF: [2.3, .5], aB: [-.06, .2] }, SALAM = { ...STAND, lean: .14, head: .06, aF: [1.05, .2], aB: [.9, .3] };
const KSAD = { ...STAND, lean: .06, head: .14, aF: [.15, .5], aB: [0, .4] }, KDOWN = { ...STAND, lean: .12, head: .2, aF: [.1, .25], aB: [0, .25] }, KSHY = { ...STAND, lean: -.1, head: .06, aF: [.3, 1.0], aB: [.2, .8] };
const KPUP = { ...STAND, lean: -.05, head: .02, aF: [1.5, .2], aB: [1.75, .15], fF: [14, -5] }, KTRY = { ...STAND, lean: .04, aF: [.55, 1.1], aB: [.3, .9] }, KHUG = { ...STAND, lean: .1, aF: [1.1, .25], aB: [1.2, .2] };
const MPOINT = { ...STAND, lean: .08, aF: [1.25, .2], aB: [-.1, .3] }, MHUG = { ...STAND, lean: .08, aF: [1.05, .3], aB: [.9, .3] }, MASK = { ...STAND, lean: .2, head: .08, aF: [.6, 1.0], aB: [.2, .6] }, MLOW = { ...STAND, lean: .18, head: .08, aF: [.35, .6], aB: [.2, .6] }, MHIP = { ...STAND, lean: .04, aF: [.5, -1.5 + 2.9], aB: [-.1, .3] }, MGUILT = { ...STAND, lean: .1, head: .14, aF: [.5, 1.5], aB: [.1, .4] };
const signs = (t, G) => SIGN.forEach(([x, n], i) => sign(x - 24, n, i ? Math.max(0, 1 - Math.abs(t - G[i - 1] - .15) / .4) : 0));
function scenery(p, t, A) {
  const top = p === 'T'; C0.forEach((x, i) => place(x, i, top, t)); signs(t, GROW.T);
  A[p + 'rel'] = { head: [C0[0] + 262, -238] }; A[p + 'rel2'] = { head: [C0[1] + 262, -246] };
  // the friend at the beach: still shoving on top, sorry and waving below
  const e = .5 + .5 * Math.sin(NOW * 5); person({ x: C0[2] + 296, s: .88, hs: 1.04, f: -1, look: top ? 'gPal' : 'bPal', pose: top ? { ...STAND, lean: .08 + .05 * e, aF: [1.2 + .25 * e, .1], aB: [1.05 + .25 * e, .1] } : track(t, { ...STAND, aF: [.3, .9] }, [[28.4, .4, WAVE]]), mood: top ? 'laugh' : last(t, 'neutral', [[24, 'worry'], [28.4, 'smile'], [33, 'happy']]), lx: .7, ly: 0 }, t);
  if (!top) { [0, 1, 2].forEach(i => light(i, t)); rising(t); }
}
function make(t, w, look, face, base, keys, K) { const [s, hs] = K ? size(t, GROW.T, K) : [1, 1]; return { x: T[w](t), s, hs, look, f: flip(t, face), ...gait(w, t, s), pose: track(t, base, keys) }; }
const dry = (o, t) => { g.save(); g.beginPath(); g.rect(0, 0, 0, 0); g.clip(); const a = person(o, t); g.restore(); return a; };
function topScene(t, A) {
  scenery('T', t, A);
  const mum = make(t, 'mum', 'gMum', [[0, -1], [9.8, 1], [12.6, 1], [13.6, -1], [20.5, 1], [23.0, -1]], STAND, [[3.0, .3, MPOINT], [5, .5, MHIP], [9.3, .4, STAND], [13.6, .3, MPOINT], [15.6, .5, MHIP], [20.2, .4, STAND], [24.3, .3, MPOINT], [25.9, .5, STAND], [30.6, .7, MGUILT]]);
  mum.mood = last(t, 'smile', [[3.0, 'angry'], [4.9, 'neutral'], [10, 'smile'], [13.7, 'angry'], [15.5, 'neutral'], [24.3, 'angry'], [25.7, 'neutral'], [29.8, 'shock'], [31.3, 'sad']]); mum.lx = .6; mum.ly = last(t, .3, [[9.3, .1], [13, .3], [20, .1], [23.1, .2], [31.3, .5]]);
  const kid = make(t, 'kid', 'gKid', [[0, 1]], STAND, [[1.4, .5, KSHY], [FILL[0] + CUT, .22, KPUP], [8.9, .5, KSAD], [9.8, .3, STAND], [12.5, .4, KSHY], [FILL[1] + CUT, .22, KPUP], [19.1, .5, KSAD], [20.5, .3, STAND], [22.9, .4, KSAD], [FILL[2] + CUT, .25, { ...KPUP, aF: [1.0, .5], aB: [1.1, .4], head: .12, fF: [8, 0] }], [31, .8, KDOWN]], KS);
  kid.mood = last(t, 'smile', [[1.5, 'worry'], [5.8, 'shock'], [6.5, 'worry'], [7.3, 'hold'], [8.6, 'sad'], [10.4, 'neutral'], [12.5, 'worry'], [16.1, 'shock'], [16.8, 'worry'], [17.5, 'hold'], [18.9, 'sad'], [20.6, 'tired'], [23.2, 'worry'], [24.9, 'shock'], [25.9, 'hold'], [28.6, 'sad']]);
  kid.lx = last(t, .6, [[3.2, .2], [5.8, .8], [13.8, .4], [16.1, .8]]); kid.ly = last(t, 0, [[1.4, -.2], [5.8, -.4], [6.6, 0], [7.4, .3], [10, .2], [12.5, -.2], [16.1, -.4], [16.9, 0], [17.6, .3], [20, .3], [23.2, -.1], [26.6, .1], [31, .4]]); kid.tears = (t > 17.1 && t < 19) || t > 32.5 ? 1 : 0; kid.songkok = 1 - soft(clamp((t - 21) / .5));
  A.Tmum = person(mum, t); puppet(t, kid.x + 6, { ...dry(kid, t), x: kid.x }); A.Tkid = person(kid, t);
}
function botScene(t, A) {
  scenery('B', t, A);
  const mum = make(t, 'mumB', 'bMum', [[0, -1], [9.85, 1], [14.2, -1], [20.5, 1], [23.1, -1]], STAND, [[3.4, .5, MLOW], [4.9, .35, MASK], [6.6, .4, MLOW], [9.3, .3, STAND], [14.4, .4, MLOW], [18.7, .3, MASK], [20.2, .3, STAND], [23.6, .4, MLOW], [25.6, .3, MASK], [27.8, .4, STAND], [32.6, .4, MHUG]]);
  mum.mood = last(t, 'smile', [[3.4, 'soft'], [4.9, 'talk'], [6.4, 'soft'], [8.8, 'happy'], [10.6, 'smile'], [14.4, 'soft'], [18.8, 'talk'], [20.1, 'happy'], [21.3, 'smile'], [23.6, 'worry'], [25.65, 'talk'], [26.7, 'soft'], [28.4, 'hope'], [29.3, 'happy'], [30.9, 'hope'], [32.5, 'happy']]); mum.lx = .6; mum.ly = last(t, .2, [[3.5, .1], [9.5, .2], [20.2, .1], [33, .1]]);
  const kid = make(t, 'kidB', 'bKid', [[0, 1]], STAND, [[1.4, .5, KSHY], [5.6, .5, STAND], [8.55, .25, WAVE], [10.0, .3, STAND], [12.5, .4, KSHY], [15.2, .4, KTRY], [18.0, .4, STAND], [19.3, .35, SALAM], [20.5, .3, STAND], [22.9, .3, KSAD], [25.4, .4, STAND], [27.8, .3, KTRY], [30, .4, STAND], [30.9, .3, KTRY], [32.3, .4, KHUG]], KS);
  kid.mood = last(t, 'smile', [[1.5, 'worry'], [5.2, 'hope'], [7.1, 'smile'], [7.6, 'laugh'], [9.8, 'happy'], [10.6, 'smile'], [12.5, 'worry'], [14.6, 'neutral'], [15.3, 'talk'], [16.7, 'hope'], [17.5, 'smile'], [18.9, 'happy'], [21.2, 'smile'], [22.9, 'worry'], [25.5, 'neutral'], [26.5, 'hope'], [27.2, 'smile'], [27.95, 'talk'], [29.1, 'smile'], [30.9, 'hope'], [32.5, 'happy']]);
  kid.lx = .7; kid.ly = last(t, 0, [[1.4, -.2], [5, -.1], [7, 0], [12.5, -.2], [18.8, -.1], [20, 0], [23.2, -.1]]); kid.songkok = 1 - soft(clamp((t - 21) / .5));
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
