// Episode 03: Pujian Usaha vs Pujian Pandai. Top = a praise balloon that bursts at the first failure; bottom = failures become steps.
const CONFIG = {
  top: 'JANGAN LABEL',
  bottom: 'PUJI USAHA',
  note: 'Puji “pandai”: kurang gigih selepas gagal berbanding puji usaha',
  ref: 'Mueller et al. (1998) · J. Personality & Social Psychology · 6 kajian',
  total: 16,   // keep it an even number so the top panel loops cleanly
  cuSubject: { from: 2.4, to: 4.7, line: 'Pujian “pandai”', word: 'MUDAH PECAH', accent: '#ffc93c' },
  cuTop: { from: 4.7, to: 7.5, line: 'Anak rasa', word: 'TAK PANDAI', accent: '#8fc4ff' },
  cuBottom: { from: 10.7, to: 14, line: 'Puji usaha, anak terus', word: 'MENCUBA', accent: '#7ff0c0' },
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
function label(txt, y) { if (window.NOTEXT) return; g.save(); g.font = '800 30px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '3px'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10; g.fillStyle = '#fff'; g.fillText(txt, W / 2, y); g.restore(); }

// small face for the wide shots
function miniFace(x, y, r, f, mood) {
  g.save(); g.translate(x + f * r * .28, y); g.scale(f, 1); g.strokeStyle = g.fillStyle = '#1b1d2a'; g.lineCap = 'round'; g.lineWidth = r * .13;
  const L = (a, b, c2, d) => { g.beginPath(); g.moveTo(a * r, b * r); g.lineTo(c2 * r, d * r); g.stroke(); };
  if (mood === 'happy') [-.26, .3].forEach(e => { g.beginPath(); g.arc(e * r, 0, r * .15, Math.PI, TAU); g.stroke(); });
  else [-.26, .3].forEach(e => { g.beginPath(); g.ellipse(e * r, -.05 * r, r * .1, r * (mood === 'scared' ? .17 : .12), 0, 0, TAU); g.fill(); });
  if (mood === 'sad') { L(-.5, -.26, -.12, -.42); L(.55, -.26, .18, -.42); }
  if (mood === 'angry') { L(-.5, -.42, -.1, -.24); L(.55, -.42, .16, -.24); }
  g.beginPath();
  if (mood === 'happy') { g.arc(.02 * r, .24 * r, r * .24, .15, Math.PI - .15); g.stroke(); }
  else if (mood === 'scared') { g.ellipse(.02 * r, .46 * r, r * .13, r * .19, 0, 0, TAU); g.fill(); }
  else if (mood === 'angry' || mood === 'sad') { g.arc(.02 * r, .6 * r, r * .2, Math.PI + .2, TAU - .2); g.stroke(); }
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
// ---------- episode props ----------
const CYC = [[0, 3.78, 7.9], [7.9, 9.45, TOTAL]];     // top panel: [start, balloon pops, reset]; first pop is seen in the close-up
const STEP = [8.0, 8.5, 9.0], SD = .42;               // bottom panel: hop times
const HUG = 9.5;
function ik(f, sh, to, L) { const dx = (to[0] - sh[0]) * f, dy = to[1] - sh[1], d = Math.min(Math.hypot(dx, dy), 2 * L - .01), b = Math.acos(d / (2 * L)); return [Math.atan2(dx, dy) - b, 2 * b]; }
function starPath(R, inr = .6) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * inr : R; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }
// foil star balloon; (x,y) is the centre
function starBalloon(x, y, R, rot, sx = 1, sy = 1, strain = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, sy); g.lineJoin = 'round';
  g.fillStyle = '#b97a12'; g.beginPath(); g.moveTo(0, R * .72); g.lineTo(-R * .1, R * .93); g.lineTo(R * .1, R * .93); g.fill();
  const r = R * .84; starPath(r); g.lineWidth = R * .36; g.strokeStyle = 'rgba(20,12,24,.8)'; g.stroke();
  const gr = g.createRadialGradient(-R * .3, -R * .35, R * .05, 0, 0, R * 1.1); gr.addColorStop(0, '#fff1b0'); gr.addColorStop(.4, '#ffc93c'); gr.addColorStop(1, strain > .5 ? '#f0762a' : '#e8961e');
  starPath(r); g.lineWidth = R * .28; g.strokeStyle = gr; g.stroke(); g.fillStyle = gr; g.fill();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineCap = 'round'; g.lineWidth = R * .06; g.beginPath(); g.moveTo(-R * .16, -R * .62); g.lineTo(-R * .3, -R * .36); g.stroke(); g.beginPath(); g.moveTo(-R * .6, -R * .25); g.lineTo(-R * .74, -R * .23); g.stroke();
  g.font = `800 ${R * .3}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#7a2f08'; g.fillText('PANDAI', 0, R * .08);
  g.restore();
}
// failed test paper
function paper(x, y, w, rot, alpha = 1, sq = 1) {
  if (alpha <= 0) return; const h = w * 1.25; g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(rot); g.scale(1, sq);
  g.fillStyle = 'rgba(12,14,28,.7)'; g.fillRect(-w / 2 - w * .03, -h / 2 - w * .03, w * 1.06, h + w * .06); g.fillStyle = '#f4f1e8'; g.fillRect(-w / 2, -h / 2, w, h);
  g.strokeStyle = 'rgba(90,110,160,.35)'; g.lineWidth = w * .025; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(-w * .4, -h / 2 + h * i / 6); g.lineTo(w * .4, -h / 2 + h * i / 6); g.stroke(); }
  g.strokeStyle = '#e23b3b'; g.lineWidth = w * .12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w * .24, -w * .26); g.lineTo(w * .24, w * .26); g.moveTo(w * .24, -w * .26); g.lineTo(-w * .24, w * .26); g.stroke(); g.restore();
}
function scrap(x, y, s, rot, alpha = 1) { if (alpha <= 0) return; g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = '#ffc93c'; g.strokeStyle = 'rgba(20,12,24,.6)'; g.lineWidth = .12; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-1, -.3); g.quadraticCurveTo(-.2, -.9, .9, -.6); g.lineTo(.4, .1); g.lineTo(.8, .7); g.quadraticCurveTo(-.2, .3, -.7, .8); g.closePath(); g.fill(); g.stroke(); g.restore(); }
// building block: failed (cross) until stepped on, then a tick
function block(x, y, w, h, lit, sc = 1) {
  const r = 7 * sc; g.save(); g.fillStyle = 'rgba(12,14,28,.75)'; g.beginPath(); g.roundRect(x - 3 * sc, y - 3 * sc, w + 6 * sc, h + 6 * sc, r + 2 * sc); g.fill();
  g.fillStyle = '#5b678f'; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  g.globalAlpha = lit; g.shadowColor = 'rgba(110,240,190,.8)'; g.shadowBlur = 20 * lit; g.fillStyle = '#2fb98a'; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.shadowBlur = 0; g.globalAlpha = 1;
  g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.roundRect(x + 4 * sc, y + 3 * sc, w - 8 * sc, 5 * sc, 3 * sc); g.fill();
  const m = 8 * sc, cx = x + w / 2, cy = y + 17 * sc; g.lineWidth = 5 * sc; g.lineCap = g.lineJoin = 'round';
  g.globalAlpha = 1 - lit; g.strokeStyle = '#ff8a80'; g.beginPath(); g.moveTo(cx - m, cy - m); g.lineTo(cx + m, cy + m); g.moveTo(cx + m, cy - m); g.lineTo(cx - m, cy + m); g.stroke();
  g.globalAlpha = lit; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(cx - m * 1.1, cy); g.lineTo(cx - m * .2, cy + m * .9); g.lineTo(cx + m * 1.2, cy - m * .9); g.stroke(); g.restore();
}
const H1 = [...Array(5)].map((_, i) => ({ dy: -150 + (i * 37) % 120, ph: i * 1.7, sp: 2 + (i % 3) }));
const H2 = [...Array(9)].map((_, i) => ({ a: i / 9 * TAU, r: 75 + (i * 23) % 50, ph: i * 1.3, sx: (i % 2 ? 1 : -1) * (260 + (i * 41) % 120), sy: -100 + (i * 57) % 150 }));

// ---------- wide shot ----------
const KX = 505;
function topPanel(t) {
  const [a0, pop, end] = CYC.find(q => t < q[2]) || CYC[1];
  const dead = t >= pop, since = t - pop, rec = prog(t, end - .5, .5);       // rec: child gets back up for the next balloon
  const amp = dead ? Math.max(1 - clamp(since / .2), 0) : clamp((t - a0) / .2), h = amp * (.5 - .5 * Math.cos(t * TAU * 1.5));
  const k = clamp((t - a0) / (pop - a0)), size = 16 + 40 * (1 - Math.pow(1 - k, 1.6));
  const jit = !dead && k > .7 ? Math.sin(t * 70) * 1.8 * (k - .7) / .3 : 0;
  // pump
  const px = 243, hy = G1 - 112 - h * 38;
  const lift = dead ? 38 * (1 - Math.pow(clamp(since / .28), 2)) : 38 * prog(k, .1, .8);
  const sit = dead ? prog(since, .25, .35) * (1 - rec) : 0;
  const hold = [KX + jit, G1 - lift - 166];
  const hoseEnd = dead ? [lerp(lerp(hold[0], 400, prog(since, 0, .5)), hold[0], rec), lerp(lerp(hold[1], G1 - 5, prog(since, 0, .5)), hold[1], rec)] : hold;
  g.lineCap = 'round'; [[9, 'rgba(12,14,28,.7)'], [5, '#8fa0cc']].forEach(([w, col]) => { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(px + 12, G1 - 10); g.bezierCurveTo(350, G1 + 6, 430, G1 - (dead ? 10 * (1 - rec) + 60 * rec : 60), hoseEnd[0], hoseEnd[1]); g.stroke(); });
  // paper (the failure) flies in and bursts the balloon
  if (!dead) { const q = prog(t, pop - .75, .75); if (t > pop - .75) paper(lerp(760, KX + size + 14, q * q), lerp(215, hold[1] - size * .8, q), 40, lerp(1.2, -.5, q)); }
  const pose = { lean: .3 + .16 * (1 - h) * amp, mood: dead && rec < .5 ? 'neutral' : 'happy', ll: [-.12, 0], rl: [.22, -.12] };
  const s0 = [165 + Math.sin(pose.lean) * 70, G1 - 6 - 121 - Math.cos(pose.lean) * 70];
  pose.la = ik(1, s0, [px - 10, hy], 44); pose.ra = ik(1, s0, [px + 4, hy], 44);
  line([[px, G1 - 60], [px, hy]], 6, '#aeb6cc'); g.fillStyle = 'rgba(12,14,28,.8)'; g.beginPath(); g.roundRect(px - 13, G1 - 80, 26, 80, 6); g.fill(); g.fillStyle = '#d9534a'; g.beginPath(); g.roundRect(px - 10, G1 - 77, 20, 74, 5); g.fill(); line([[px - 20, G1 - 3], [px + 20, G1 - 3]], 7, '#7d879f');
  line([[px - 18, hy], [px + 18, hy]], 9, '#e8ebf4');
  fig(165, G1, 1, pose, GREY);
  // child
  const kick = dead ? 0 : Math.sin(t * 7) * .28 * clamp(lift / 15);
  const up = { ll: [kick, -.15], rl: [-kick, -.15], la: [-2.45, -1.2], ra: [2.45, 1.2], lean: 0, head: 0 }, down = { ll: [1.4, .1], rl: [1.25, .1], la: [.55, .7], ra: [.75, .7], lean: .32, head: .4 };
  const mix = {}; for (const n in up) mix[n] = Array.isArray(up[n]) ? up[n].map((v, i) => lerp(v, down[n][i], sit)) : lerp(up[n], down[n], sit);
  if (sit > 0) mix.hipY = lerp(127, 14, sit); mix.mood = dead ? (since < .35 ? 'scared' : 'sad') : k > .75 ? 'scared' : 'happy'; if (rec > .5) mix.mood = 'neutral';
  fig(KX + jit * .5, G1 - Math.max(0, lift), .6, mix, KID);
  if (!dead) starBalloon(hold[0], hold[1] - size * .88, size, Math.sin(t * 2.2) * .04, 1 + h * .05, 1 - h * .04, k);
  else {
    if (rec > 0) starBalloon(hold[0], hold[1] - 16 * .88, 16 * rec, 0);
    if (since < .25) { const q = since / .25; g.strokeStyle = `rgba(255,235,170,${1 - q})`; g.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(hold[0] + Math.cos(a) * (25 + 40 * q), 265 + Math.sin(a) * (25 + 40 * q)); g.lineTo(hold[0] + Math.cos(a) * (40 + 60 * q), 265 + Math.sin(a) * (40 + 60 * q)); g.stroke(); } }
    for (let i = 0; i < 9; i++) { const vx = (i - 4) * 26, fy = 262 + -70 * Math.sin(i * 2.1) * since + 330 * since * since, gy = G1 - 5 + (i % 3) * 2; scrap(KX + vx * Math.min(1.6, since * 1.6), Math.min(gy, fy), 9 + i % 3 * 2, i + since * 5 * (fy < gy), 1 - rec); }
    const q = clamp(since / .9), e = q * q; paper(lerp(KX + 70, KX + 92, q), lerp(222, G1 - 24, e), 40, lerp(-.5, .12, q) + Math.sin(q * 9) * .3 * (1 - q), 1 - rec);
    if (since < 2) for (let i = 0; i < 6; i++) { const u = clamp(since / 1.7); heart(KX + 20 + (60 + i * 34) * u, 400 - 40 * i * u - 40 * u + 10 * Math.sin(u * 9 + i), 17, t * 14 + i, clamp((1 - u) * 2)); }
    const td = (since * 1.1) % 1; if (sit > .9) { g.fillStyle = `rgba(140,200,255,${1 - td})`; g.beginPath(); g.arc(KX + 42, 468 + td * 34, 3.6, 0, TAU); g.fill(); }
  }
  H1.forEach((q, i) => { const u = ((t * q.sp / TOTAL) + i / 5) % 1; heart(KX + 65 + u * 190, G1 + q.dy + 20 + Math.sin(t * TAU / 2 + q.ph) * 12, 15, t * TAU + q.ph, clamp((1 - u) * 3) * clamp(u * 8)); });
}
const BX = [500, 426, 352], BW = 72, BH = 30;
function bottomPanel(t) {
  const hugK = prog(t, HUG, .5), out = prog(t, TOTAL - .7, .6), inn = clamp(t / .5);
  H2.forEach((h, i) => { const k = prog(t, STEP[0] - .3 + i * .12, 2); const cx = 320, cy = G2 - 180; const ox = cx + Math.cos(h.a + t * .7) * h.r * 1.5, oy = cy + Math.sin(h.a + t * .7) * h.r * .62;
    heart(lerp(cx + h.sx, ox, k) + (ox - cx) * out, lerp(cy + h.sy, oy, k) + Math.sin(t * 3 + h.ph) * 6 - out * 40, 16, t * 12 + h.ph, inn * (1 - out)); });
  BX.forEach((x, i) => block(x, G2 - BH * (i + 1), BW, BH * (i + 1), prog(t, STEP[i] + SD - .08, .3) * (1 - out)));
  // child: tries once and slips, then climbs step by step towards the parent
  const xs = [625, ...BX.map(x => x + BW / 2 + 2)]; let x = xs[0], y = 0, hop = 0, n = 0;
  STEP.forEach((s, i) => { if (t >= s) { const q = clamp((t - s) / SD), e = q * q * (3 - 2 * q); x = lerp(xs[i], xs[i + 1], e); y = lerp(BH * i, BH * (i + 1), e) + Math.sin(Math.PI * q) * 24; hop = q < 1 ? Math.sin(Math.PI * q) : 0; n = i + 1; } });
  const tq = clamp((t - .6) / .9), tr = Math.sin(Math.PI * tq); if (t < STEP[0]) { x -= 34 * tr; y += 20 * tr; hop = tr; }
  const cheer = Math.sin(t * TAU) * .12;
  const kp = { ll: [lerp(.05, .9, hop), lerp(0, -1.1, hop)], rl: [lerp(-.05, -.35, hop), lerp(0, -.4, hop)], la: [lerp(lerp(.3, 1.3, hop), 2.5 + cheer, hugK), .4], ra: [lerp(lerp(.15, 1.0, hop), 1.55, hugK), lerp(.5, .1, hugK)], lean: .08 + .1 * hop, mood: n || hop ? 'happy' : 'neutral' };
  g.save(); g.globalAlpha = inn * (1 - out); fig(x, G2 - y, .65, { ...kp, face: -1 }, KID); g.restore();
  const clap = (1 - hugK) * Math.sin(t * TAU * 1.5) * .14;
  const wave = { la: [lerp(1.15 + clap, 2.6 + cheer, hugK * (1 - out)), .5], ra: [lerp(1.35 - clap, 1.72, hugK * (1 - out)), lerp(.35, .1, hugK)], ll: [-.1, 0], rl: [.14, -.05], lean: .06, bob: hugK * (1 - out) * Math.abs(Math.sin(t * TAU)) * 4, mood: 'happy' };
  fig(238, G2, 1, wave, BLUE);
}
const fit = (txt, wt, size, max) => { g.font = `${wt} ${size}px Poppins`; const w = g.measureText(txt).width; if (w > max) g.font = `${wt} ${size * max / w}px Poppins`; };
function footnote(a) { if (a <= 0 || window.NOTEXT) return; g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = a;
  fit(CONFIG.note, 600, 20, 650); g.fillStyle = '#e9ecf7'; g.fillText(CONFIG.note, W / 2, G2 + 30); fit(CONFIG.ref, 600, 17, 650); g.fillStyle = '#f5c86b'; g.fillText(CONFIG.ref, W / 2, G2 + 57); g.restore(); }

// ---------- close-ups ----------
const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach(q => g.lineTo(...q)); g.stroke(); };
const limbCU = (pts, w, col) => { line(pts, w + 8, 'rgba(12,14,28,.75)'); line(pts, w, col); };
function ballHead(x, y, r, col, dark) { g.fillStyle = 'rgba(12,14,28,.75)'; g.beginPath(); g.arc(x, y, r + 4, 0, TAU); g.fill(); const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.1); gr.addColorStop(0, col); gr.addColorStop(1, dark); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
const INK = '#1b1d2a';
function bigEye(x, y, r, lx, ly) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, r, r * 1.2, 0, 0, TAU); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + lx, y + ly, r * .42, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + lx - r * .13, y + ly - r * .16, r * .14, 0, TAU); g.fill(); }
function closedEye(x, y, r, w = 9) { g.strokeStyle = INK; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, Math.PI + .25, TAU - .25); g.stroke(); }
function blush(x, y, r, a = .4) { g.fillStyle = `rgba(255,110,120,${a})`; g.beginPath(); g.ellipse(x, y, r, r * .6, 0, 0, TAU); g.fill(); }
function cuText(cu, u) { if (window.NOTEXT) return; const a = clamp((u - .25) / .35), k = 1 + .25 * (1 - prog(u, .45, .35)); g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 16;
  g.globalAlpha = a; g.font = '600 40px Poppins'; g.fillStyle = '#fff'; g.fillText(cu.line, W / 2, 185); g.globalAlpha = clamp((u - .45) / .25); g.translate(W / 2, 260); g.scale(k, k); fit(cu.word, 800, 84, 600); g.fillStyle = cu.accent; g.fillText(cu.word, 0, 0); g.restore(); }
function bgCU(c0, c1, c2) { const gr = g.createRadialGradient(W / 2, 620, 60, W / 2, 620, 820); gr.addColorStop(0, c0); gr.addColorStop(.6, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(-100, -100, W + 200, H + 200); }
// 1) the balloon: pumped bigger and bigger until the failed test paper touches it
const POPU = CYC[0][1] - CONFIG.cuSubject.from + .22;
function closeBalloon(u, t) {
  const q = clamp(u / POPU), dead = u >= POPU, s = u - POPU, cx = 350, cy = 650;
  bgCU('#6a4a2a', '#33204a', '#0d0c1c');
  const pulse = .5 - .5 * Math.cos(t * TAU * 1.5), R = 165 + 110 * Math.pow(q, .8) + pulse * 12 * (1 - q * .5), jit = Math.sin(u * 85) * 6 * clamp((q - .5) * 2);
  const hit = dead ? Math.exp(-s * 7) : 0;
  g.save(); g.translate(Math.sin(u * 95) * 14 * hit, Math.cos(u * 80) * 14 * hit);
  // rays
  g.save(); g.translate(cx, cy); g.rotate(u * .15); for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.fillStyle = `rgba(255,205,110,${dead ? .07 * Math.max(0, 1 - s * 3) : .05 + .05 * q})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -950); g.lineTo(90, -950); g.fill(); } g.restore();
  // pump, driven by a grey fist
  const py = 965 + (dead ? 0 : (1 - pulse) * 75), bx = 120;
  limbCU([[bx, 1110], [bx, py]], 24, '#aeb6cc'); g.fillStyle = 'rgba(12,14,28,.8)'; g.beginPath(); g.roundRect(bx - 46, 1080, 92, 300, 16); g.fill(); g.fillStyle = '#d9534a'; g.beginPath(); g.roundRect(bx - 38, 1088, 76, 300, 12); g.fill();
  limbCU([[bx - 82, py], [bx + 82, py]], 28, '#e8ebf4');
  limbCU([[-130, py - 190], [bx - 60, py - 66], [bx - 6, py - 12]], 62, '#a9adb9');
  g.lineWidth = 6; g.strokeStyle = 'rgba(12,14,28,.85)'; for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#d3d6de' : '#cbced8'; g.beginPath(); g.roundRect(bx - 58 + i * 27, py - 36, 29, 72, 14); g.fill(); g.stroke(); }
  // hose
  const e = dead ? [lerp(cx, 470, prog(s, 0, .5)), lerp(cy + 250, 1210, prog(s, 0, .5))] : [cx + jit, cy + R * .92];
  [[38, 'rgba(12,14,28,.75)'], [28, '#8fa0cc']].forEach(([w, col]) => { g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx + 40, 1180); g.bezierCurveTo(260, 1230, 380, 1200, ...e); g.stroke(); });
  if (!dead) {
    starBalloon(cx + jit, cy, R, Math.sin(u * 3) * .03 + jit * .002, 1 + .03 * pulse, 1 - .02 * pulse, q);
    // strain marks
    if (q > .55) { g.strokeStyle = `rgba(255,250,220,${(q - .55) * 2})`; g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i + .5) * TAU / 5, r = R * .95 + jit; g.beginPath(); g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(cx + Math.cos(a) * (r + 34), cy + Math.sin(a) * (r + 34)); g.stroke(); } }
    const f = clamp((u - .55) / (POPU - .55)), k = f * f; paper(lerp(960, cx + R + 72, k), lerp(430, cy - 10, k), 170, lerp(1.1, -.62, f));
  } else {
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + (i % 3) * .2, v = 520 + (i * 97) % 460, d = 90 + v * (1 - Math.exp(-s * 3)) * .72; scrap(cx + Math.cos(a) * d, cy + Math.sin(a) * d * (Math.sin(a) < 0 ? .36 : 1) + 420 * s * s, 26 + (i * 13) % 30, a * 2 + s * (5 + i % 4), clamp((1.4 - s) * 2)); }
    const w = clamp(s / .3); if (w < 1) { g.strokeStyle = `rgba(255,240,190,${1 - w})`; g.lineWidth = 26 * (1 - w) + 2; g.beginPath(); g.arc(cx, cy, 120 + 215 * w, 0, TAU); g.stroke(); }
    paper(lerp(cx + 340, cx + 10, prog(s, 0, .5)), lerp(cy - 10, cy + 40, prog(s, 0, .8)) + s * 20, lerp(170, 235, prog(s, 0, .5)), lerp(-.62, .07, prog(s, 0, .7)) + Math.sin(s * 6) * .05);
    if (s < .1) { g.fillStyle = `rgba(255,248,225,${.8 * (1 - s / .1)})`; g.fillRect(-100, -100, W + 200, H + 200); }
  }
  g.restore();
}
// 2) child: "maybe I'm not clever" - tears, limp scraps in hand, the failed paper hanging over them
function closeSad(u, t) {
  const sob = Math.max(0, Math.sin(u * TAU * 1.1)) * 7;
  bgCU('#34436e', '#1c2448', '#0a0d1c');
  g.save(); g.globalAlpha = .5; paper(585, 535 + Math.sin(u * 1.5) * 8, 225, .16 + Math.sin(u * 1.2) * .03); g.restore();
  for (let i = 0; i < 9; i++) { const q = (u * .16 + i / 9) % 1; scrap(50 + (i * 157) % 640 + Math.sin(u * 2 + i) * 20, 330 + q * 760, 12 + i % 3 * 5, i + u * 1.5, .55 * clamp(q * 6) * clamp((1 - q) * 4)); }
  const x = 335, y = 700 + sob, r = 168;
  limbCU([[x + 4, y + 130], [x - 6, 1360]], 98, '#e9e4d6'); ballHead(x, y, r, '#ffd65c', '#d99a2a');
  const e1 = [x - 66, y + 4], e2 = [x + 62, y + 4]; bigEye(...e1, 42, 4, 20); bigEye(...e2, 42, 4, 20);
  // heavy upper lids
  [e1, e2].forEach(([ex, ey]) => { g.save(); g.beginPath(); g.ellipse(ex, ey, 43, 52, 0, 0, TAU); g.clip(); g.fillStyle = '#f2bd45'; g.fillRect(ex - 50, ey - 60, 100, 34); g.restore(); line([[ex - 39, ey - 26], [ex + 39, ey - 26]], 7, INK); });
  line([[x - 118, y - 58], [x - 38, y - 96]], 13, INK); line([[x + 114, y - 58], [x + 34, y - 96]], 13, INK);
  g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k <= 20; k++) { const mx = x - 46 + k * 4.4, my = y + 92 + Math.pow((k - 10) / 10, 2) * 24 + Math.sin(k * 1.1 + u * 24) * 2.5; k ? g.lineTo(mx, my) : g.moveTo(mx, my); } g.stroke();
  [[e1[0] - 14, 0], [e2[0] + 14, .5]].forEach(([tx, o]) => { g.fillStyle = 'rgba(125,205,255,.55)'; g.beginPath(); g.roundRect(tx - 8, y + 52, 16, 74, 8); g.fill(); const q = (u * .9 + o) % 1; g.fillStyle = '#9adcff'; g.beginPath(); g.ellipse(tx, y + 62 + q * 130, 12, 17, 0, 0, TAU); g.fill(); });
  // hands cupping what is left of the star
  scrap(x - 6, 985 + sob * .5, 88, .1); scrap(x + 52, 1000 + sob * .5, 52, 1.9);
  limbCU([[x - 48, y + 290], [x - 175, 1090], [x - 62, 1035 + sob * .5]], 40, '#e9e4d6'); limbCU([[x + 48, y + 290], [x + 180, 1090], [x + 66, 1035 + sob * .5]], 40, '#e9e4d6');
  const v = g.createRadialGradient(W / 2, 680, 300, W / 2, 680, 820); v.addColorStop(0, 'rgba(5,10,30,0)'); v.addColorStop(1, 'rgba(5,10,30,.7)'); g.fillStyle = v; g.fillRect(-100, -100, W + 200, H + 200);
}
// 3) child keeps building, block after block, with the parent right behind
function closeTry(u, t) {
  bgCU('#6a5570', '#2b3a66', '#0f1430');
  const gl = g.createRadialGradient(360, 660, 30, 360, 660, 480); gl.addColorStop(0, 'rgba(255,205,130,.45)'); gl.addColorStop(1, 'rgba(255,205,130,0)'); g.fillStyle = gl; g.fillRect(-100, -100, W + 200, H + 200);
  for (let i = 0; i < 8; i++) { const q = (u * .28 + i / 8) % 1; heart(60 + (i * 173) % 600 + Math.sin(u * 2 + i) * 14, 1000 - q * 640, 22 + (i % 3) * 9, u * 5 + i, clamp(q * 5) * clamp((1 - q) * 4) * .8); }
  const place = prog(u, .55, .75), done = prog(u, 1.35, .3), joy = done * Math.abs(Math.sin((u - 1.3) * TAU * .8)) * 12, br = Math.sin(u * TAU * .35) * 4;
  // parent
  const px = 205, py = 560 + br, cx = 345, cy = 745 - joy;
  limbCU([[px - 5, py + 130], [px - 45, 1360]], 116, '#20232e'); ballHead(px, py, 148, '#5b9bff', '#2566dd');
  closedEye(px - 16, py + 6, 25, 10); closedEye(px + 76, py + 6, 25, 10); blush(px - 46, py + 48, 25, .35); g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(px + 32, py + 34, 34, .3, Math.PI - .3); g.stroke();
  // tower: earlier misses already turned into steps
  const B = 138, tx = 520, base = 1290; [0, 1].forEach(i => block(tx + (i ? 6 : -4), base - B * (i + 1), B, B - 6, 1, 3.4));
  const by = lerp(840, base - B * 3, place) - 60 * Math.sin(Math.PI * clamp(place)), blx = lerp(480, tx, place), rot = lerp(-.25, 0, place);
  // child
  limbCU([[cx, cy + 110], [cx - 8, 1360]], 94, '#e9e4d6'); ballHead(cx, cy, 142, '#ffd65c', '#eeb038');
  if (done < .5) { bigEye(cx - 34, cy - 4, 35, 12, 8); bigEye(cx + 66, cy - 4, 35, 12, 8); line([[cx - 78, cy - 66], [cx - 14, cy - 56]], 11, INK); line([[cx + 108, cy - 66], [cx + 46, cy - 56]], 11, INK); line([[cx - 2, cy + 66], [cx + 40, cy + 62]], 10, INK); }
  else { closedEye(cx - 34, cy + 2, 27, 11); closedEye(cx + 66, cy + 2, 27, 11); g.fillStyle = '#7c2436'; g.beginPath(); g.arc(cx + 16, cy + 36, 40, 0, Math.PI); g.closePath(); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
  blush(cx - 74, cy + 40, 24, .5); blush(cx + 104, cy + 40, 22, .5);
  // effort: a bead of sweat
  if (done < .9) { const q = (u * .9) % 1; g.fillStyle = `rgba(150,220,255,${.95 * (1 - q)})`; g.beginPath(); g.ellipse(cx - 118, cy - 70 + q * 60, 10, 15, 0, 0, TAU); g.fill(); }
  g.save(); g.translate(blx + B / 2, by + B / 2); g.rotate(rot); block(-B / 2, -B / 2, B, B - 6, done, 3.4); g.restore();
  if (done > 0 && u < 2.4) { const w = clamp((u - 1.35) / .8); g.strokeStyle = `rgba(150,255,210,${.8 * (1 - w)})`; g.lineWidth = 8; g.lineCap = 'round'; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = 100 + 60 * w; g.beginPath(); g.moveTo(tx + B / 2 + Math.cos(a) * r, base - B * 2.5 + Math.sin(a) * r); g.lineTo(tx + B / 2 + Math.cos(a) * (r + 26), base - B * 2.5 + Math.sin(a) * (r + 26)); g.stroke(); } }
  // child's arms carry the block, then cheer
  const hx = lerp(blx + 16, 480, done), hy = lerp(by + 96, 640 - joy, done);
  limbCU([[cx + 40, cy + 215], [lerp(cx + 120, cx + 165, done), lerp(cy + 260, cy + 120, done)], [hx, hy]], 40, '#e9e4d6');
  // parent's hand resting on the child's shoulder
  limbCU([[px - 40, py + 230], [px - 50, cy + 330], [cx - 48, cy + 190 + Math.sin(u * TAU * .8) * 5]], 52, '#2f7bff');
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
  { inF: [KX, 270], outF: [KX + 20, 460], shots: [[CONFIG.cuSubject, closeBalloon], [CONFIG.cuTop, closeSad]] },
  { inF: [320, 720], outF: [320, 720], shots: [[CONFIG.cuBottom, closeTry]] },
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
