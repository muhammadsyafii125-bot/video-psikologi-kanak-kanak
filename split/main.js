// Split-screen metaphor loop (top = wrong way, bottom = right way). 2D canvas, deterministic render(t).
// Edit CONFIG for a new episode.
const CONFIG = {
  top: 'JANGAN PAKSA',
  bottom: 'TARIK HATI',
  note: 'Hukuman fizikal meramal LEBIH BANYAK masalah tingkah laku',
  ref: 'Heilmann et al. (2021) · The Lancet · 69 kajian',
  total: 10,
};
const W = 720, H = 1280, TOTAL = CONFIG.total;
const c = document.getElementById('c'), g = c.getContext('2d');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const prog = (t, a, d) => ease(clamp((t - a) / d));
const lerp = (a, b, k) => a + (b - a) * k;
const TAU = Math.PI * 2;
const G1 = 525, G2 = 905;               // ground lines of the two panels
const L1 = 195, L2 = 585;               // label y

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
const H2 = [...Array(9)].map((_, i) => ({ a: i / 9 * TAU, r: 70 + (i * 23) % 50, ph: i * 1.3, sx: (i % 2 ? 1 : -1) * (260 + (i * 41) % 120), sy: -170 + (i * 57) % 200 }));

// ---------- scenes ----------
function topPanel(t) {
  const ph = t * TAU * 1.6;             // 16 strides in 10 s -> seamless loop
  // parent chases with a raised rod (runs in place, ground dashes scroll)
  g.strokeStyle = 'rgba(160,185,255,.18)'; g.lineWidth = 2; for (let k = 0; k < 9; k++) { const x = ((k * 90 - t * 180) % 810 + 810) % 810 - 45; g.beginPath(); g.moveTo(x, G1 + 14); g.lineTo(x + 34, G1 + 14); g.stroke(); }
  const pr = run(ph, 1); pr.ra = [2.35 + .25 * Math.sin(ph * 2), .35];
  const rodPose = { ...pr, prop: (h, f, s) => { const a = -.75 + .45 * Math.sin(ph * 2); g.strokeStyle = '#7a4a2a'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(h[0], h[1]); g.lineTo(h[0] + Math.cos(a) * 75, h[1] + Math.sin(a) * 75); g.stroke(); } };
  g.save(); g.globalAlpha = 1; fig(190, G1, 1, rodPose, GREY); g.restore();
  // anger marks
  const am = .5 + .5 * Math.sin(t * TAU * 2); g.strokeStyle = `rgba(255,90,90,${.5 + .4 * am})`; g.lineWidth = 4;
  for (let k = 0; k < 3; k++) { const a = -.6 + k * .35; g.beginPath(); g.moveTo(245 + Math.cos(a) * 30, 345 + Math.sin(a) * 30); g.lineTo(245 + Math.cos(a) * (46 + am * 8), 345 + Math.sin(a) * (46 + am * 8)); g.stroke(); }
  // child runs away, looking back, smaller
  const kp = run(ph + 1.2, .9); kp.head = -.5; kp.la = [-1.2, -1.6]; kp.ra = [2.6, .4];
  fig(430, G1, .62, kp, KID);
  // sweat drops
  const sd = (t * 2) % 1; g.fillStyle = `rgba(140,200,255,${1 - sd})`; g.beginPath(); g.arc(470 + sd * 20, 395 - sd * 10 + sd * sd * 40, 4, 0, TAU); g.fill();
  // hearts flee ahead
  H1.forEach((h, i) => { const u = ((t * h.sp / 10) + i / 7) % 1; const x = 520 + u * 260; const y = G1 + h.dy + Math.sin(t * 3 + h.ph) * 14; heart(x, y, 15, t * 14 + h.ph, clamp((1 - u) * 3) * clamp(u * 8)); });
}
function bottomPanel(t) {
  // parent kneels, open arms; child walks in and hugs; hearts gather
  const hugK = prog(t, 3.2, .6);
  const kneel = { hipY: 70, ll: [-.15, -1.45], rl: [1.5, -1.6], lean: .12, la: [lerp(1.15, 1.3, hugK), lerp(.25, 1.5, hugK)], ra: [lerp(1.55, 1.45, hugK), lerp(.05, 1.6, hugK)], head: lerp(.25, .1, hugK) };
  fig(285, G2, 1, kneel, BLUE);
  let kx;
  if (t < 1.0) kx = 760; else if (t < 3.2) kx = lerp(760, 372, prog(t, 1.0, 2.2)); else kx = 372;
  const fade = 1 - prog(t, 9.3, .6);
  if (fade > 0) { g.save(); g.globalAlpha = fade; const kp = t < 3.2 ? { ...walk(t * 9, .9), face: -1 } : { face: -1, la: [lerp(.3, 1.9, hugK), lerp(.3, 1.2, hugK)], ra: [lerp(.3, 1.7, hugK), lerp(.3, 1.3, hugK)], lean: lerp(0, .2, hugK), head: -.1 }; fig(kx, G2, .62, kp, KID); g.restore(); }
  // hearts drift in from edges, then orbit the pair
  H2.forEach((h, i) => { const k = prog(t, .2 + i * .15, 3.2); const cx = 320, cy = G2 - 150; const ox = cx + Math.cos(h.a + t * .7) * h.r * (1 + .1 * Math.sin(t * 2 + i)), oy = cy + Math.sin(h.a + t * .7) * h.r * .55;
    const x = lerp(cx + h.sx, ox, k), y = lerp(cy + h.sy, oy, k) + Math.sin(t * 3 + h.ph) * 6;
    const out = prog(t, 9.2, .8); heart(x + (x - cx) * out * 1.5, y - out * 60, 14, t * 12 + h.ph, clamp(t / .6) * (1 - out)); });
  if (hugK > 0) { const pk = clamp((t - 3.6) / 1.2); if (pk > 0 && pk < 1) heart(330, G2 - 200 - pk * 60, 22 * Math.sin(Math.PI * pk), 0, 1, '#ff8fb0'); }
}
function footnote(t) { g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = clamp(t / .5) * (1 - prog(t, TOTAL - .4, .4)) * .95;
  g.font = '600 19px Poppins'; g.fillStyle = '#e9ecf7'; g.fillText(CONFIG.note, W / 2, G2 + 48); g.font = '600 15px Poppins'; g.fillStyle = '#f5c86b'; g.fillText(CONFIG.ref, W / 2, G2 + 74); g.restore(); }

window.TOTAL = TOTAL;
window.render = function (t) {
  g.clearRect(0, 0, W, H); background();
  label(CONFIG.top, L1); label(CONFIG.bottom, L2);
  topPanel(t); bottomPanel(t); footnote(t);
};
document.fonts.load('800 30px Poppins').then(() => document.fonts.load('600 19px Poppins')).then(() => { render(0); window.READY = true; });
