// Split-screen metaphor loop (top = wrong way, bottom = right way). 2D canvas, deterministic render(t).
// Edit CONFIG for a new episode. Close-up drawings live in closeTop() / closeBottom().
const CONFIG = {
  top: 'JANGAN PAKSA',
  bottom: 'TARIK HATI',
  note: 'Hukuman fizikal meramal LEBIH BANYAK masalah tingkah laku',
  ref: 'Heilmann et al. (2021) · The Lancet · 69 kajian',
  total: 16,   // keep it an even number so the top panel loops cleanly
  // close-ups: camera zooms from the split screen into a face, holds, then zooms back out
  cuRod: { from: 2.4, to: 4.7, line: 'Bila rotan', word: 'DIHAYUN', accent: '#ffb347' },   // the object itself; swing starts at from+1.45, cut lands before contact
  cuTop: { from: 4.7, to: 7.5, line: 'Anak rasa', word: 'TAKUT', accent: '#ff6b5f' },
  cuBottom: { from: 10.7, to: 14, line: 'Anak rasa', word: 'SELAMAT', accent: '#7ff0c0' },
};
const W = 720, H = 1280, TOTAL = CONFIG.total;
const c = document.getElementById('c'), g = c.getContext('2d');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const prog = (t, a, d) => ease(clamp((t - a) / d));
const lerp = (a, b, k) => a + (b - a) * k;
const TAU = Math.PI * 2;
const G1 = 525, G2 = 905;               // ground lines of the two panels
const L1 = 165, L2 = 585;               // label y

// ---------- background ----------
function background() {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#141a33'); gr.addColorStop(.45, '#1b2444'); gr.addColorStop(.72, '#18203d'); gr.addColorStop(1, '#0c1022');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  [[G1, 380], [G2, 380]].forEach(([y, h]) => { const r = g.createRadialGradient(W / 2, y - 120, 20, W / 2, y - 120, h); r.addColorStop(0, 'rgba(90,120,200,0.16)'); r.addColorStop(1, 'rgba(90,120,200,0)'); g.fillStyle = r; g.fillRect(0, y - 500, W, 520); });
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, G2, W, H - G2);
  g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, G1, W, 6);
  [G1, G2].forEach(y => { g.fillStyle = 'rgba(160,185,255,0.55)'; g.fillRect(0, y, W, 2); });
}
function label(txt, y) { g.save(); g.font = '800 30px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '3px'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10; g.fillStyle = '#fff'; g.fillText(txt, W / 2, y); g.restore(); }

// small face for the wide shots
function miniFace(x, y, r, f, mood) {
  g.save(); g.translate(x + f * r * .28, y); g.scale(f, 1); g.strokeStyle = g.fillStyle = '#1b1d2a'; g.lineCap = 'round'; g.lineWidth = r * .13;
  const L = (a, b, c2, d) => { g.beginPath(); g.moveTo(a * r, b * r); g.lineTo(c2 * r, d * r); g.stroke(); };
  if (mood === 'happy') [-.26, .3].forEach(e => { g.beginPath(); g.arc(e * r, 0, r * .15, Math.PI, TAU); g.stroke(); });
  else [-.26, .3].forEach(e => { g.beginPath(); g.ellipse(e * r, -.05 * r, r * .1, r * (mood === 'scared' ? .17 : .12), 0, 0, TAU); g.fill(); });
  if (mood === 'angry') { L(-.5, -.42, -.1, -.24); L(.55, -.42, .16, -.24); }
  g.beginPath();
  if (mood === 'happy') { g.arc(.02 * r, .24 * r, r * .24, .15, Math.PI - .15); g.stroke(); }
  else if (mood === 'scared') { g.ellipse(.02 * r, .46 * r, r * .13, r * .19, 0, 0, TAU); g.fill(); }
  else if (mood === 'angry') { g.arc(.02 * r, .6 * r, r * .2, Math.PI + .2, TAU - .2); g.stroke(); }
  else { L(-.12, .4, .16, .4); }
  g.restore();
}

// ---------- stick figure ----------
// pose angles in radians from straight down; positive = towards facing direction
function fig(x, gy, s, p0, col) {
  const p = { ll: [.05, -.05], rl: [-.05, -.05], la: [.15, .3], ra: [-.1, .3], ...p0 };
  const f = p.face || 1, TH = 62 * s, SH = 60 * s, TO = 78 * s, UA = 44 * s, FA = 44 * s, HR = 21 * s;
  const leg = ([h, k]) => [TH * Math.cos(h) + SH * Math.cos(h + k)];
  const hipY = p.hipY !== undefined ? gy - p.hipY * s : gy - 6 * s - Math.max(leg(p.ll)[0], leg(p.rl)[0]) - (p.bob || 0) * s;
  const P = (ox, oy, a, l) => [ox + f * Math.sin(a) * l, oy + Math.cos(a) * l];
  const hip = [x, hipY], lean = p.lean || 0;
  const neck = [x + f * Math.sin(lean) * TO, hipY - Math.cos(lean) * TO];
  const head = [neck[0] + f * Math.sin(lean + (p.head || 0)) * (HR + 6 * s), neck[1] - Math.cos(lean + (p.head || 0)) * (HR + 6 * s)];
  const sh = [lerp(hip[0], neck[0], .9), lerp(hip[1], neck[1], .9)];
  const limb = (o, [a1, a2], l1, l2) => { const m = P(o[0], o[1], a1, l1); const e = P(m[0], m[1], a1 + a2, l2); return [o, m, e]; };
  const LL = limb(hip, p.ll, TH, SH), RL = limb(hip, p.rl, TH, SH), LA = limb(sh, p.la, UA, FA), RA = limb(sh, p.ra, UA, FA);
  const stroke = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach(q => g.lineTo(...q)); g.stroke(); };
  const lw = 11 * s;
  // shadow
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, gy + 3, 40 * s, 6 * s, 0, 0, TAU); g.fill();
  // far limbs (darker)
  [LL, LA].forEach(L => { stroke(L, lw + 3 * s, col.outline); stroke(L, lw, col.far); });
  stroke([hip, neck], lw * 1.25 + 3 * s, col.outline); stroke([hip, neck], lw * 1.25, col.body);
  [RL].forEach(L => { stroke(L, lw + 3 * s, col.outline); stroke(L, lw, col.body); });
  // shoes
  [LL, RL].forEach((L, i) => { const e = L[2]; g.fillStyle = i ? col.shoe : col.shoeFar; g.beginPath(); g.roundRect(e[0] - 7 * s + f * 5 * s, e[1] - 3 * s, 22 * s, 9 * s, 4 * s); g.fill(); });
  // head
  g.fillStyle = col.outline; g.beginPath(); g.arc(head[0], head[1], HR + 1.5 * s, 0, TAU); g.fill();
  g.fillStyle = col.head; g.beginPath(); g.arc(head[0], head[1], HR, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(head[0] - f * 6 * s, head[1] - 7 * s, HR * .45, 0, TAU); g.fill();
  if (p.mood) miniFace(head[0], head[1], HR, f, p.mood);
  if (p.prop) p.prop(RA[2], f, s);
  stroke(RA, lw + 3 * s, col.outline); stroke(RA, lw, col.arm || col.body);
  return { head, hand: RA[2], hand2: LA[2], neck };
}
const GREY = { body: '#c9ccd4', far: '#8d919c', head: '#d9dce3', outline: 'rgba(40,44,60,.55)', shoe: '#2a2d36', shoeFar: '#1d2027' };
const BLUE = { body: '#15171d', far: '#0b0c10', head: '#2f7bff', arm: '#2f7bff', outline: 'rgba(0,0,0,.6)', shoe: '#f2f2f2', shoeFar: '#bbbbbb' };
const KID = { body: '#e9e4d6', far: '#b5ae9c', head: '#ffcf4a', outline: 'rgba(40,44,60,.5)', shoe: '#e0503a', shoeFar: '#a83a2a' };

const run = (ph, a = 1) => ({ ll: [.75 * a * Math.sin(ph), -(.25 + 1.2 * a * Math.max(0, Math.sin(ph + 1.9)))], rl: [-.75 * a * Math.sin(ph), -(.25 + 1.2 * a * Math.max(0, Math.sin(ph + 1.9 + Math.PI)))], la: [-.9 * a * Math.sin(ph), 1.2], ra: [.9 * a * Math.sin(ph), 1.2], lean: .28 * a, bob: Math.abs(Math.cos(ph)) * 7 * a });
const walk = (ph, a = 1) => ({ ll: [.45 * a * Math.sin(ph), -.6 * a * Math.max(0, Math.sin(ph + 1.8))], rl: [-.45 * a * Math.sin(ph), -.6 * a * Math.max(0, Math.sin(ph + 1.8 + Math.PI))], la: [-.45 * a * Math.sin(ph), .3], ra: [.45 * a * Math.sin(ph), .3], lean: .05, bob: Math.abs(Math.cos(ph)) * 3 });

// ---------- hearts (the "butterflies") ----------
function heart(x, y, sz, flap, alpha = 1, col = '#ff5f86') {
  if (alpha <= 0) return; g.save(); g.globalAlpha = alpha; g.translate(x, y); g.scale(sz * (.75 + .25 * Math.abs(Math.cos(flap))), sz);
  g.shadowColor = 'rgba(255,90,130,.6)'; g.shadowBlur = 12;
  g.fillStyle = col; g.beginPath(); g.moveTo(0, .35); g.bezierCurveTo(-.9, -.2, -.5, -.95, 0, -.45); g.bezierCurveTo(.5, -.95, .9, -.2, 0, .35); g.fill();
  g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(-.25, -.5, .13, .08, -.6, 0, TAU); g.fill(); g.restore();
}
const H1 = [...Array(7)].map((_, i) => ({ dy: -150 + (i * 37) % 120, ph: i * 1.7, sp: 1 + (i % 3) }));
const H2 = [...Array(9)].map((_, i) => ({ a: i / 9 * TAU, r: 75 + (i * 23) % 50, ph: i * 1.3, sx: (i % 2 ? 1 : -1) * (260 + (i * 41) % 120), sy: -120 + (i * 57) % 150 }));
const HUG = CONFIG.cuBottom.from - .8, WALK = CONFIG.cuTop.to + .3;   // child starts walking after the first close-up

// ---------- wide shot ----------
function topPanel(t) {
  const ph = t / TOTAL * TAU * 22;      // whole number of strides -> seamless loop
  g.strokeStyle = 'rgba(160,185,255,.18)'; g.lineWidth = 2; for (let k = 0; k < 9; k++) { const x = ((k * 90 - t * 180) % 810 + 810) % 810 - 45; g.beginPath(); g.moveTo(x, G1 + 14); g.lineTo(x + 34, G1 + 14); g.stroke(); }
  const pr = run(ph, 1); pr.ra = [2.05 + .2 * Math.sin(ph * 2), .35]; pr.mood = 'angry';
  pr.prop = (h) => { const a = -.75 + .45 * Math.sin(ph * 2); g.strokeStyle = '#a5673c'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(h[0], h[1]); g.lineTo(h[0] + Math.cos(a) * 75, h[1] + Math.sin(a) * 75); g.stroke(); };
  fig(190, G1, 1, pr, GREY);
  const am = .5 + .5 * Math.sin(t * TAU * 2); g.strokeStyle = `rgba(255,90,90,${.5 + .4 * am})`; g.lineWidth = 4;
  for (let k = 0; k < 3; k++) { const a = -.6 + k * .35; g.beginPath(); g.moveTo(275 + Math.cos(a) * 30, 345 + Math.sin(a) * 30); g.lineTo(275 + Math.cos(a) * (46 + am * 8), 345 + Math.sin(a) * (46 + am * 8)); g.stroke(); }
  const kp = run(ph + 1.2, .9); kp.la = [-1.2, -1.6]; kp.ra = [1.5 + .3 * Math.sin(ph), 1.1]; kp.mood = 'scared';
  fig(430, G1, .8, kp, KID);
  const sd = (t * 2) % 1; g.fillStyle = `rgba(140,200,255,${1 - sd})`; g.beginPath(); g.arc(415 - sd * 24, 330 - sd * 10 + sd * sd * 40, 4, 0, TAU); g.fill();
  H1.forEach((h, i) => { const u = ((t * h.sp / TOTAL * 1) + i / 7) % 1; heart(530 + u * 230, G1 + h.dy + Math.sin(t * TAU / 2 + h.ph) * 14, 17, t * 14 + h.ph, clamp((1 - u) * 3) * clamp(u * 8)); });
}
function bottomPanel(t) {
  const hugK = prog(t, HUG, .6), out = prog(t, TOTAL - .7, .6), inn = clamp(t / .5);
  const kneel = { hipY: 70, ll: [-.15, -1.45], rl: [1.5, -1.6], lean: .12, la: [lerp(1.15, 1.3, hugK), lerp(.25, .3, hugK)], ra: [lerp(1.55, 1.35, hugK) + Math.sin(t * TAU / 2) * .04, lerp(.05, .25, hugK)], head: lerp(.05, .1, hugK), mood: 'happy' };
  const hesitate = t < WALK;
  const kx = hesitate ? 560 : lerp(560, 362, prog(t, WALK, HUG - WALK));
  g.save(); g.globalAlpha = inn * (1 - out);
  const kp = hesitate ? { la: [.5, 1.3], ra: [.4, 1.5], head: .12, mood: 'neutral' } : t < HUG ? { ...walk((t - WALK) * 9, .9), mood: 'happy' } : { la: [lerp(.3, 1.7, hugK), .2], ra: [lerp(.3, 1.55, hugK), .3], lean: .14 * hugK, mood: 'happy' };
  fig(kx, G2, .8, { ...kp, face: -1 }, KID); g.restore();
  fig(270, G2, 1, kneel, BLUE);
  H2.forEach((h, i) => { const k = prog(t, WALK - .4 + i * .12, 2.2); const cx = 325, cy = G2 - 150; const ox = cx + Math.cos(h.a + t * .7) * h.r * 1.15, oy = cy + Math.sin(h.a + t * .7) * h.r * .6 - 10;
    heart(lerp(cx + h.sx, ox, k) + (ox - cx) * out, lerp(cy + h.sy, oy, k) + Math.sin(t * 3 + h.ph) * 6 - out * 40, 16, t * 12 + h.ph, inn * (1 - out)); });
}
function footnote(a) { if (a <= 0) return; g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = a;
  g.font = '600 20px Poppins'; g.fillStyle = '#e9ecf7'; g.fillText(CONFIG.note, W / 2, G2 + 30); g.font = '600 17px Poppins'; g.fillStyle = '#f5c86b'; g.fillText(CONFIG.ref, W / 2, G2 + 57); g.restore(); }

// ---------- close-ups ----------
const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach(q => g.lineTo(...q)); g.stroke(); };
const limbCU = (pts, w, col) => { line(pts, w + 8, 'rgba(12,14,28,.75)'); line(pts, w, col); };
function ballHead(x, y, r, col, dark) { g.fillStyle = 'rgba(12,14,28,.75)'; g.beginPath(); g.arc(x, y, r + 4, 0, TAU); g.fill(); const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.1); gr.addColorStop(0, col); gr.addColorStop(1, dark); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
const INK = '#1b1d2a';
function bigEye(x, y, r, lx, ly) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, r, r * 1.2, 0, 0, TAU); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + lx, y + ly, r * .42, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + lx - r * .13, y + ly - r * .16, r * .14, 0, TAU); g.fill(); }
function closedEye(x, y, r, w = 9) { g.strokeStyle = INK; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, Math.PI + .25, TAU - .25); g.stroke(); }
function blush(x, y, r, a = .4) { g.fillStyle = `rgba(255,110,120,${a})`; g.beginPath(); g.ellipse(x, y, r, r * .6, 0, 0, TAU); g.fill(); }
function cuText(cu, u) { const a = clamp((u - .25) / .35), k = 1 + .25 * (1 - prog(u, .45, .35)); g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 16;
  g.globalAlpha = a; g.font = '600 40px Poppins'; g.fillStyle = '#fff'; g.fillText(cu.line, W / 2, 185); g.globalAlpha = clamp((u - .45) / .25); g.translate(W / 2, 260); g.scale(k, k); g.font = '800 84px Poppins'; g.fillStyle = cu.accent; g.fillText(cu.word, 0, 0); g.restore(); }
function bgCU(c0, c1, c2) { const gr = g.createRadialGradient(W / 2, 620, 60, W / 2, 620, 820); gr.addColorStop(0, c0); gr.addColorStop(.6, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(-100, -100, W + 200, H + 200); }
// the rod itself: slow wind-up, a held breath, then the swing. Freezes ABOVE the child, never shows contact.
const SW0 = 1.45, SW1 = 1.95;
function rodPose(u) {
  const w = prog(u, 0, 1.2), q = clamp((u - SW0) / (SW1 - SW0)), k = q * q * q;
  const fa = lerp(lerp(-1.0, -1.32, w), -.42, k), ra = lerp(lerp(-1.35, -1.88, w), .1, k), E = [75, 850];
  return { E, h: [E[0] + Math.cos(fa) * 330, E[1] + Math.sin(fa) * 330], ra, bend: q > 0 && q < 1 ? -90 * Math.sin(Math.PI * q) : 14 * Math.sin(u * 40) * Math.exp(-Math.max(0, u - SW1) * 9) * (u > SW1 ? 1 : 0) };
}
function drawRod(p, alpha, hand) {
  g.save(); g.globalAlpha *= alpha; g.translate(p.h[0], p.h[1]); g.rotate(p.ra);
  const L = 390, at = v => [(-95 + (L + 95) * v), p.bend * v * v];
  const curve = (w0, w1, col, off = 0) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 24; i++) { const [x, y] = at(i / 24); const w = lerp(w0, w1, i / 24) / 2; i ? g.lineTo(x, y - w + off) : g.moveTo(x, y - w + off); } for (let i = 24; i >= 0; i--) { const [x, y] = at(i / 24); g.lineTo(x, y + lerp(w0, w1, i / 24) / 2 + off); } g.closePath(); g.fill(); };
  curve(42, 26, 'rgba(12,8,14,.85)'); curve(32, 17, '#b9793f'); curve(9, 4, 'rgba(255,225,170,.6)', -6);
  [.34, .5, .66, .82, .95].forEach(v => { const [x, y] = at(v), w = lerp(32, 17, v) / 2 + 2; g.strokeStyle = '#6d3f1c'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - w); g.lineTo(x, y + w); g.stroke(); });
  if (hand) { // fist wrapped around the rod
    g.lineWidth = 6; g.strokeStyle = 'rgba(12,14,28,.85)'; g.fillStyle = '#b4b8c4'; g.beginPath(); g.roundRect(-62, -52, 124, 112, 40); g.fill(); g.stroke();
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#d3d6de' : '#cbced8'; g.beginPath(); g.roundRect(-60 + i * 30, -46, 32, 84, 15); g.fill(); g.stroke(); }
    g.fillStyle = '#dfe2e9'; g.beginPath(); g.roundRect(-34, 22, 84, 34, 17); g.fill(); g.stroke();
  }
  g.restore();
}
function closeRod(u, t) {
  const p = rodPose(u), q = clamp((u - SW0) / (SW1 - SW0)), hit = u > SW1 ? Math.exp(-(u - SW1) * 9) : 0;
  bgCU('#5a2430', '#2c1526', '#0c0a16');
  g.save(); g.translate(Math.sin(u * 95) * 12 * hit, Math.cos(u * 80) * 12 * hit);
  // speed lines streaking towards the child
  if (q > 0) { g.save(); g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + i * .7, r0 = 380 + (i * 67) % 190, r1 = r0 + 120 + 240 * q; g.strokeStyle = `rgba(255,215,190,${.32 * q})`; g.lineWidth = 3 + i % 4; g.beginPath(); g.moveTo(480 + Math.cos(a) * r0, 760 + Math.sin(a) * r0); g.lineTo(480 + Math.cos(a) * r1, 760 + Math.sin(a) * r1); g.stroke(); } g.restore(); }
  // cowering child under the rod
  const sh = Math.sin(u * 62) * 3, x = 545 + sh, y = 965 + 16 * q, r = 92;
  limbCU([[x - 10, y + 190], [x - 135, y + 140], [x - 100 + sh, y - 25]], 28, '#e9e4d6'); limbCU([[x + 30, y + 190], [x + 140, y + 140], [x + 104 - sh, y - 25]], 28, '#e9e4d6');
  limbCU([[x + 5, y + 70], [x + 30, 1400]], 62, '#e9e4d6'); ballHead(x, y, r, '#ffd65c', '#e8a92c');
  bigEye(x - 42, y - 6, 24, -7, -9); bigEye(x + 26, y - 6, 24, -7, -9); line([[x - 72, y - 36], [x - 30, y - 54]], 9, INK); line([[x + 56, y - 36], [x + 14, y - 54]], 9, INK);
  g.fillStyle = INK; g.beginPath(); g.ellipse(x - 8, y + 46, 13, 15 + 7 * q, 0, 0, TAU); g.fill();
  // motion trail
  if (u > SW0) for (let i = 9; i >= 1; i--) { const v = u - i * .02; if (v > SW0 && v < SW1) drawRod(rodPose(v), .3 * (1 - i / 10), false); }
  // arm, rod, fist
  const tr = Math.sin(u * 55) * 2.5 * prog(u, .5, .7) * (1 - q); p.h[0] += tr; p.h[1] -= tr;
  limbCU([[-120, 1080], p.E, p.h], 84, '#a9adb9'); drawRod(p, 1, true);
  g.restore();
  const v = g.createRadialGradient(W / 2, 700, 300, W / 2, 700, 820); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,0,6,.65)'); g.fillStyle = v; g.fillRect(-100, -100, W + 200, H + 200);
}
// child: terrified, parent looming behind with the rod
function closeTop(u, t) {
  const beat = Math.pow(Math.max(0, Math.sin(u * TAU * 1.3)), 6), sh = Math.sin(u * 70) * 2.5;
  bgCU('#4a2038', '#2a1732', '#0d0c1c');
  // looming parent
  const sw = Math.sin(u * TAU * .9) * .12, px = 185 + u * 8, py = 430;
  g.save(); g.globalAlpha = .95; limbCU([[px - 5, py + 100], [px - 70, 1400]], 74, '#8b8f9c'); const hand = [px + 205, py - 25 + sw * 90];
  const a = -.42 + sw * 1.6; line([hand, [hand[0] + Math.cos(a) * 190, hand[1] + Math.sin(a) * 190]], 18, '#a5673c');
  limbCU([[px - 10, py + 150], [px + 125, py + 90], hand], 46, '#a3a7b3'); ballHead(px, py, 100, '#d9dce3', '#9a9eac');
  line([[px - 28, py - 42], [px + 18, py - 18]], 13, INK); line([[px + 86, py - 42], [px + 46, py - 18]], 13, INK);
  g.fillStyle = INK; [[px + 2, py + 2], [px + 62, py + 2]].forEach(e => { g.beginPath(); g.arc(e[0], e[1], 10, 0, TAU); g.fill(); });
  g.fillStyle = '#5b1c28'; g.beginPath(); g.ellipse(px + 32, py + 48, 28, 20 + 8 * Math.abs(Math.sin(u * 9)), 0, 0, TAU); g.fill(); g.restore();
  // child
  const x = 430 + sh, y = 720, r = 165;
  // hands guarding
  limbCU([[x - 40, y + 300], [x - 165, y + 330], [x - 150 + sh, y + 175]], 40, '#e9e4d6'); limbCU([[x + 40, y + 300], [x + 175, y + 330], [x + 150 - sh, y + 175]], 40, '#e9e4d6');
  limbCU([[x, y + 130], [x + 6, 1330]], 96, '#e9e4d6'); ballHead(x, y, r, '#ffd65c', '#e8a92c');
  const e1 = [x - 72, y - 18], e2 = [x + 52, y - 18]; bigEye(...e1, 42, -13, -14); bigEye(...e2, 42, -13, -14);
  line([[x - 122, y - 72], [x - 48, y - 104]], 13, INK); line([[x + 102, y - 72], [x + 30, y - 104]], 13, INK);
  // trembling mouth
  g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k <= 20; k++) { const mx = x - 55 + k * 4.4, my = y + 88 + Math.pow((k - 10) / 10, 2) * 16 + Math.sin(k * 1.25 + u * 30) * 4; k ? g.lineTo(mx, my) : g.moveTo(mx, my); } g.stroke();
  // tears
  [[e1[0] - 14, 0], [e2[0] + 14, .5]].forEach(([tx, o]) => { g.fillStyle = 'rgba(125,205,255,.55)'; g.beginPath(); g.roundRect(tx - 8, y + 30, 16, 92, 8); g.fill(); const q = (u * 1.1 + o) % 1; g.fillStyle = '#9adcff'; g.beginPath(); g.ellipse(tx, y + 40 + q * 130, 12, 17, 0, 0, TAU); g.fill(); });
  // red pulse
  const v = g.createRadialGradient(W / 2, 640, 300, W / 2, 640, 800); v.addColorStop(0, 'rgba(255,30,50,0)'); v.addColorStop(1, `rgba(255,30,50,${.16 + .24 * beat})`); g.fillStyle = v; g.fillRect(-100, -100, W + 200, H + 200);
}
// hug: cheek to cheek, calm
function closeBottom(u, t) {
  bgCU('#5a4a6e', '#2b2f5e', '#0f1430');
  const gl = g.createRadialGradient(360, 640, 30, 360, 640, 460); gl.addColorStop(0, 'rgba(255,205,130,.42)'); gl.addColorStop(1, 'rgba(255,205,130,0)'); g.fillStyle = gl; g.fillRect(-100, -100, W + 200, H + 200);
  const br = Math.sin(u * TAU * .35) * 5, k = prog(u, 0, .7);
  const px = lerp(215, 238, k), py = 575 + br, cx = lerp(515, 470, k), cy = 725 + br * .6;
  for (let i = 0; i < 9; i++) { const q = (u * .28 + i / 9) % 1; heart(70 + (i * 173) % 590 + Math.sin(u * 2 + i) * 14, 1000 - q * 640, 24 + (i % 3) * 9, u * 5 + i, clamp(q * 5) * clamp((1 - q) * 4) * .85); }
  limbCU([[px - 5, py + 130], [px - 40, 1330]], 112, '#20232e');
  limbCU([[cx + 5, cy + 110], [cx + 30, 1330]], 92, '#e9e4d6');
  ballHead(px, py, 158, '#5b9bff', '#2566dd'); ballHead(cx, cy, 138, '#ffd65c', '#eeb038');
  closedEye(px - 22, py + 10, 26, 10); closedEye(px + 74, py + 10, 26, 10); blush(px - 52, py + 52, 26, .35);
  g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(px + 28, py + 40, 34, .3, Math.PI - .3); g.stroke();
  closedEye(cx - 62, cy + 6, 24, 10); closedEye(cx + 28, cy + 6, 24, 10); blush(cx - 88, cy + 44, 24, .5); blush(cx + 58, cy + 44, 24, .5);
  g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(cx - 17, cy + 30, 32, .25, Math.PI - .25); g.stroke();
  // arms: child holds parent, parent wraps child and pats gently
  limbCU([[cx - 5, cy + 200], [px + 70, cy + 235], [px - 40, cy + 170]], 38, '#e9e4d6');
  const pat = Math.sin(u * TAU * .8) * 7; limbCU([[px - 30, py + 235], [px + 130, cy + 300], [cx + 78, cy + 215 + pat]], 50, '#2f7bff');
}

// ---------- camera ----------
// zoom the split screen towards a face, cross-fade to the drawn close-up, and back out
const ZOOM = .45, X = .22;
function wide(t, focus, k) {
  const z = 1 + 2.2 * k; g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-lerp(W / 2, focus[0], k), -lerp(H / 2, focus[1], k));
  background(); const la = 1 - clamp(k * 3); g.save(); g.globalAlpha = la; label(CONFIG.top, L1); label(CONFIG.bottom, L2); g.restore();
  g.save(); g.beginPath(); g.rect(0, 0, W, G1 + 30); g.clip(); topPanel(t); g.restore(); bottomPanel(t); footnote(la); g.restore();
}
window.TOTAL = TOTAL;
// each group: zoom in from the split screen, hard-cut through its shots, zoom back out
const GROUPS = [
  { inF: [255, 330], outF: [455, 355], shots: [[CONFIG.cuRod, closeRod], [CONFIG.cuTop, closeTop]] },
  { inF: [325, 730], outF: [325, 730], shots: [[CONFIG.cuBottom, closeBottom]] },
];
const layer = document.createElement('canvas'), keep = document.createElement('canvas');
[layer, keep].forEach(l => { l.width = c.width; l.height = c.height; });
const copy = to => { const q = to.getContext('2d'); q.clearRect(0, 0, to.width, to.height); q.drawImage(c, 0, 0); };
window.render = function (t) {
  g.setTransform(1.5, 0, 0, 1.5, 0, 0); g.clearRect(0, 0, W, H);
  let focus = [W / 2, H / 2], k = 0, cu = null, a = 0, flash = 0;
  for (const G of GROUPS) {
    const from = G.shots[0][0].from, to = G.shots[G.shots.length - 1][0].to;
    if (t < from - ZOOM || t > to + ZOOM) continue;
    focus = t < from ? G.inF : G.outF; k = t < from ? prog(t, from - ZOOM, ZOOM) : t > to ? 1 - prog(t, to, ZOOM) : 1;
    a = clamp((t - from + X) / X) * clamp((to + X - t) / X);
    const n = G.shots.filter(S => t >= S[0].from).length; cu = G.shots[Math.max(0, n - 1)];
    if (n > 1) flash = clamp(1 - (t - cu[0].from) / .16);
  }
  if (a < 1) wide(t, focus, k);
  if (!cu || a <= 0) return;
  const u = Math.max(0, t - cu[0].from + X);
  if (a === 1) drawCU(cu, u, t);
  else { // composite the close-up as one layer so nothing shows through
    copy(keep); drawCU(cu, u, t); copy(layer);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(keep, 0, 0); g.globalAlpha = a; g.drawImage(layer, 0, 0); g.restore();
  }
  if (flash > 0) { g.fillStyle = `rgba(255,240,225,${flash * .85})`; g.fillRect(0, 0, W, H); }
};
function drawCU([C, draw], u, t) { const z = 1 + u * .022; g.save(); g.translate(W / 2, 640); g.scale(z, z); g.translate(-W / 2, -640); draw(u, t); g.restore(); cuText(C, u); }
document.fonts.load('800 30px Poppins').then(() => document.fonts.load('600 19px Poppins')).then(() => { render(0); window.READY = true; });
