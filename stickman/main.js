import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const W = 720, H = 1280, TOTAL = 42.5;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const ui = document.getElementById('ui').getContext('2d');
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x07080d);
const camera = new THREE.PerspectiveCamera(24, W / H, .5, 80);

let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const prog = (t, a, d) => ease(clamp((t - a) / d));
const lerp = (a, b, k) => a + (b - a) * k;
const fio = (t, a, b, d = .3) => clamp((t - a) / d) * clamp((b - t) / d);
const PI = Math.PI, R = PI / 2;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });
const RB = (w, h, d, r = .03) => new RoundedBoxGeometry(w, h, d, 3, r);
function add(geo, mat, x, y, z, parent = scene) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; }
function ctex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const glowTex = ctex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glow(color, s, parent = scene) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); sp.scale.setScalar(s); parent.add(sp); return sp; }

// ---------------- house (cutaway) ----------------
const ROOMS = [0, 3.6, 7.2, 10.8, 14.4], RW = 3.6, FH = 2.5;
const wallCols = ['#27324f', '#3a3833', '#41323f', '#2f4038', '#33294a'];
const wallTex = ROOMS.map((_, i) => ctex(256, 256, (g, w, h) => { g.fillStyle = wallCols[i]; g.fillRect(0, 0, w, h);
  if (i === 1) { g.strokeStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 16; x < w; x += 32) g.strokeRect(x, y, 32, 32); }
  else { for (let x = 0; x < w; x += 24) { g.fillStyle = 'rgba(255,255,255,.025)'; g.fillRect(x, 0, 8, h); } }
  if (i === 4) { g.fillStyle = 'rgba(255,230,150,.35)'; for (let k = 0; k < 14; k++) { const x = rnd() * w, y = rnd() * h * .7; g.beginPath(); for (let j = 0; j < 10; j++) { const a = j * PI / 5 - R, r = j % 2 ? 3 : 7; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } } }));
const floorMat = M(0x3b2a22, { roughness: .6 }), slabMat = M(0x2b2b30, { roughness: .9 }), trimMat = M(0x4a4a52, { roughness: .8 });
ROOMS.forEach((cx, i) => { add(new THREE.PlaneGeometry(RW, FH), M(0xffffff, { map: wallTex[i], roughness: .95 }), cx, FH / 2, -.6); });
add(new THREE.BoxGeometry(RW * 5 + .3, .16, 1.6), floorMat, 7.2, -.08, .2);
add(new THREE.BoxGeometry(RW * 5 + .3, .14, 1.6), slabMat, 7.2, FH + .07, .2);
for (let k = 0; k <= 5; k++) add(new THREE.BoxGeometry(.14, FH, 1.4), slabMat, -1.8 + k * RW, FH / 2, .1);
// attic + roof truss
add(new THREE.PlaneGeometry(RW * 5 + .3, .8), M(0x15161c), 7.2, FH + .54, -.6);
add(new THREE.BoxGeometry(RW * 5 + .5, .12, 1.7), slabMat, 7.2, FH + .98, .2);
for (let k = 0; k < 20; k++) { const x = -1.8 + k * .9 + .45, b = add(new THREE.BoxGeometry(.05, .95, .05), M(0x34302c), x, FH + .55, -.4); b.rotation.z = (k % 2 ? 1 : -1) * .45; }
// foundation + ground
add(new THREE.BoxGeometry(RW * 5 + .6, .5, 1.8), M(0x1d1d22), 7.2, -.41, .2);
add(new THREE.PlaneGeometry(60, 20), M(0x0c0d12, { roughness: 1 }), 7.2, -.66, 0).rotation.x = -R;
// city silhouettes far behind
for (let k = 0; k < 40; k++) { const w = .8 + rnd() * 1.4, h = 2 + rnd() * 5; add(new THREE.BoxGeometry(w, h, .3), M(0x0b0d16, { roughness: 1 }), -10 + k * 1.2, h / 2 - .6, -8 - rnd() * 3); }
// windows (night)
const nightTex = ctex(128, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1230'); gr.addColorStop(1, '#22386a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 25; i++) { g.fillStyle = `rgba(255,255,255,${.3 + rnd() * .6})`; g.fillRect(rnd() * w, rnd() * h * .7, 1.5, 1.5); } });
function windowAt(x, y, w = .7, h = .8) { add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: nightTex, color: 0x8899cc }), x, y, -.59); const fm = M(0x1a1a20); add(new THREE.BoxGeometry(w + .08, .05, .04), fm, x, y + h / 2, -.57); add(new THREE.BoxGeometry(w + .08, .05, .04), fm, x, y - h / 2, -.57); add(new THREE.BoxGeometry(.05, h, .04), fm, x - w / 2, y, -.57); add(new THREE.BoxGeometry(.05, h, .04), fm, x + w / 2, y, -.57); add(new THREE.BoxGeometry(.03, h, .03), fm, x, y, -.56); add(new THREE.BoxGeometry(w, .03, .03), fm, x, y, -.56); }
// doors
function door(x) { add(RB(.62, 1.55, .05, .01), M(0x8a5a36, { roughness: .6 }), x, .78, -.57); add(new THREE.SphereGeometry(.03, 10, 8), M(0xd4af37, { metalness: .8, roughness: .3 }), x + .22, .8, -.53); }
// pendant lights
const lamps = ROOMS.map((cx, i) => { add(new THREE.CylinderGeometry(.006, .006, .45), M(0x111111), cx, FH - .22, -.1); const bulb = add(new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe3b0 }), cx, FH - .47, -.1); const sp = glow(0xffc27a, .75); sp.position.copy(bulb.position); const L = new THREE.PointLight(0xffc98a, 5, 5.5, 1.3); L.position.set(cx, FH - .55, .3); scene.add(L); return { L, sp, bulb }; });
scene.add(new THREE.HemisphereLight(0x8094d0, 0x1a1410, .55));
const front = new THREE.DirectionalLight(0xc8d4ff, .5); front.position.set(2, 3, 10); scene.add(front);

// ---- room 0: bedroom
windowAt(-.9, 1.55); door(1.3);
add(RB(1.35, .22, .7, .03), M(0x6b4a34), -.25, .2, -.15); add(RB(.08, .55, .7, .02), M(0x6b4a34), -.92, .38, -.15);
add(RB(1.25, .12, .64, .05), M(0xe8e4ff), -.25, .36, -.15);
const blanket0 = add(RB(.85, .1, .68, .05), M(0x5d5fc4, { roughness: .9 }), -.05, .42, -.12);
add(RB(.3, .08, .4, .04), M(0xffffff), -.72, .45, -.15);
add(RB(.3, .32, .3, .02), M(0x5a3d2c), -1.25, .16, -.2);
const clock = add(RB(.16, .1, .06, .02), M(0x222222), -1.25, .38, -.2); const clockFace = add(new THREE.PlaneGeometry(.12, .06), new THREE.MeshBasicMaterial({ color: 0xff3030 }), -1.25, .38, -.165);
// ---- room 1: kitchen / dining
windowAt(3.0, 1.6, .6, .6); door(4.9);
add(RB(1.0, .06, .55, .02), M(0x7a5236), 3.5, .62, -.15); [[3.08, -.35], [3.92, -.35], [3.08, .05], [3.92, .05]].forEach(([x, z]) => add(new THREE.CylinderGeometry(.025, .025, .6), M(0x5a3a25), x, .3, z));
add(RB(.36, .05, .36, .02), M(0x5a3a25), 4.25, .4, -.15); add(RB(.05, .5, .36, .02), M(0x5a3a25), 4.42, .65, -.15);
add(RB(1.3, .9, .5, .02), M(0x5c6470), 2.55, .45, -.35); add(RB(1.3, .05, .52, .01), M(0xbfc4cc), 2.55, .92, -.35);
const cup = new THREE.Group(); scene.add(cup); add(new THREE.CylinderGeometry(.05, .04, .12, 16), M(0xffffff, { roughness: .3 }), 0, .06, 0, cup);
const puddle = add(new THREE.CircleGeometry(.28, 24), M(0xf4f4f0, { roughness: .1 }), 3.7, .655, -.15); puddle.rotation.x = -R;
const rag = add(RB(.18, .03, .12, .01), M(0x5bc0de), 3.2, .66, -.2);
// ---- room 2: living room
windowAt(6.5, 1.55); door(8.55);
add(RB(1.3, .3, .6, .06), M(0x2f6f6a), 6.55, .28, -.25); add(RB(1.3, .45, .16, .06), M(0x2f6f6a), 6.55, .55, -.5); add(RB(.14, .4, .6, .05), M(0x2f6f6a), 5.95, .4, -.25); add(RB(.14, .4, .6, .05), M(0x2f6f6a), 7.15, .4, -.25);
add(RB(.9, .4, .35, .02), M(0x4a3426), 8.15, .2, -.4);
const tv = add(RB(.85, .5, .05, .02), M(0x0d0d10, { roughness: .3 }), 8.15, .75, -.45);
const tvScreen = add(new THREE.PlaneGeometry(.78, .43), new THREE.MeshBasicMaterial({ color: 0x050508 }), 8.15, .75, -.42);
const tvGlow = glow(0x7a5cff, 0); tvGlow.position.set(8.15, .75, -.3);
const blocks = new THREE.Group(); scene.add(blocks); [[0, 0, 0xff5a5a], [.13, 0, 0x5ab0ff], [.065, .11, 0xffd23d], [-.13, 0, 0x6be07a]].forEach(([x, y, c]) => add(RB(.11, .11, .11, .02), M(c), x, y + .055, 0, blocks)); blocks.position.set(7.35, 0, .15);
// ---- room 3: study
windowAt(11.3, 1.6, .6, .7); door(9.6);
add(RB(1.0, .06, .5, .02), M(0x6b4a34), 11.05, .66, -.25); add(RB(.06, .64, .46, .01), M(0x5a3a25), 10.6, .33, -.25); add(RB(.06, .64, .46, .01), M(0x5a3a25), 11.5, .33, -.25);
add(RB(.36, .05, .36, .02), M(0x3d5a80), 11.75, .4, -.1); add(RB(.05, .5, .36, .02), M(0x3d5a80), 11.92, .65, -.1);
add(RB(.3, .02, .22, .005), M(0xffffff), 11.25, .7, -.2); add(new THREE.CylinderGeometry(.08, .1, .02, 16), M(0x222222), 10.75, .7, -.35); add(new THREE.CylinderGeometry(.01, .01, .35), M(0x222222), 10.75, .87, -.35);
const deskLampHead = add(new THREE.ConeGeometry(.09, .12, 16, 1, true), M(0x222222, { side: THREE.DoubleSide }), 10.82, 1.04, -.35); deskLampHead.rotation.z = -.6; const deskGlow = glow(0xffd28a, .7); deskGlow.position.set(10.9, .98, -.3);
add(RB(.9, 1.4, .3, .02), M(0x4a3426), 12.15, .7, -.45); for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) add(RB(.07, .22, .2, .01), M([0xc0392b, 0x2980b9, 0xf1c40f, 0x27ae60, 0x8e44ad][(r + k) % 5]), 11.85 + k * .1, .2 + r * .34, -.4);
// ---- room 4: child bedroom (bedtime)
windowAt(13.75, 1.55); door(15.8);
add(RB(1.35, .22, .7, .03), M(0x7a6a9a), 14.75, .2, -.15); add(RB(.08, .6, .7, .02), M(0x7a6a9a), 15.42, .4, -.15);
add(RB(1.25, .12, .64, .05), M(0xf0ecff), 14.75, .36, -.15); const blanket4 = add(RB(.85, .1, .68, .05), M(0xf08ab0, { roughness: .9 }), 14.6, .42, -.12); add(RB(.3, .08, .4, .04), M(0xffffff), 15.22, .45, -.15);
add(RB(.36, .05, .36, .02), M(0x8a6a4a), 13.8, .42, -.05); add(RB(.05, .5, .36, .02), M(0x8a6a4a), 13.63, .67, -.05);
const nightLamp = glow(0xffb070, .9); nightLamp.position.set(15.95, .5, -.3); add(new THREE.SphereGeometry(.07, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffd0a0 }), 15.95, .5, -.3);

// ---------------- rain ----------------
const RAIN = 1400, rPos = new Float32Array(RAIN * 6), rSeed = [];
for (let i = 0; i < RAIN; i++) { const front = i % 3 === 0; rSeed.push([-4 + rnd() * 24, rnd() * 10, front ? 1.6 + rnd() * 3 : -1 - rnd() * 6, .7 + rnd() * .6]); }
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0x9fb2d8, transparent: true, opacity: .35 })); rain.frustumCulled = false; scene.add(rain);
function updRain(t) { for (let i = 0; i < RAIN; i++) { const [x, y0, z, sp] = rSeed[i]; const y = 6.5 - ((y0 + t * 7 * sp) % 7.5); const dx = -.04; rPos.set([x, y, z, x + dx, y - .22, z], i * 6); } rainGeo.attributes.position.needsUpdate = true; }

// ---------------- stickmen ----------------
function makeStick(color, o = {}) {
  const mat = M(color, { roughness: .45, emissive: o.emissive || 0x000000, emissiveIntensity: o.ei || 0 });
  const root = new THREE.Group(), hip = new THREE.Group(); root.add(hip); scene.add(root);
  const r = .042, L = .27, A = .24;
  const spine = new THREE.Group(); hip.add(spine);
  add(new THREE.CapsuleGeometry(r, .48, 4, 10), mat, 0, .25, 0, spine);
  const neck = new THREE.Group(); neck.position.y = .52; spine.add(neck);
  const head = add(new THREE.SphereGeometry(.135, 24, 18), mat, 0, .16, 0, neck);
  const limb = (par, x, y, l) => { const a = new THREE.Group(); a.position.set(x, y, 0); par.add(a); add(new THREE.CapsuleGeometry(r * .9, l, 4, 8), mat, 0, -l / 2, 0, a); const b = new THREE.Group(); b.position.y = -l; a.add(b); add(new THREE.CapsuleGeometry(r * .9, l, 4, 8), mat, 0, -l / 2, 0, b); const end = new THREE.Group(); end.position.y = -l; b.add(end); add(new THREE.SphereGeometry(r * 1.05, 10, 8), mat, 0, 0, 0, end); return { a, b, end }; };
  const la = limb(spine, 0, .47, A), ra = limb(spine, 0, .47, A), ll = limb(hip, 0, 0, L), rl = limb(hip, 0, 0, L);
  la.a.position.z = -.03; ll.a.position.z = -.03; ra.a.position.z = .03; rl.a.position.z = .03;
  const shadow = add(new THREE.CircleGeometry(.25, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .35, depthWrite: false }), 0, .005, 0); shadow.rotation.x = -R;
  return { root, hip, spine, neck, head, la, ra, ll, rl, mat, L, shadow, label: o.label, lcol: o.lcol || '#fff', color: new THREE.Color(color) };
}
const DEF = { la: [.15, .25], ra: [-.1, .25], ll: [.05, -.05], rl: [-.05, -.05], lean: 0, head: 0 };
function pose(f, p0) { const p = { ...DEF, ...p0 };
  const lh = v => f.L * Math.cos(v[0]) + f.L * Math.cos(v[0] + v[1]);
  f.hip.position.y = p.hy ?? (.045 + Math.max(lh(p.ll), lh(p.rl)));
  f.spine.rotation.z = -p.lean; f.neck.rotation.z = -p.head;
  [[f.la, p.la], [f.ra, p.ra], [f.ll, p.ll], [f.rl, p.rl]].forEach(([l, v]) => { l.a.rotation.z = v[0]; l.b.rotation.z = v[1]; });
}
const walk = (ph, amp = 1) => ({ ll: [.45 * amp * Math.sin(ph), -.7 * amp * Math.max(0, Math.sin(ph + 1.7))], rl: [-.45 * amp * Math.sin(ph), -.7 * amp * Math.max(0, Math.sin(ph + 1.7 + PI))], la: [-.4 * amp * Math.sin(ph), .3], ra: [.4 * amp * Math.sin(ph), .3], hb: Math.abs(Math.cos(ph)) * .02 });
function mixP(a, b, k) { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[key] ?? DEF[key] ?? 0, y = b[key] ?? DEF[key] ?? 0; o[key] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], k)) : lerp(x, y, k); } if (a.hy === undefined) { if (b.hy === undefined) delete o.hy; else o.hy = k < 1 ? undefined : b.hy; } if (o.hy === undefined) delete o.hy; return o; }
// signatures: rotate root for lying
function place(f, x, face = 1, y = 0, rz = 0, s = 1) { f.root.visible = true; f.root.position.set(x, y, .15); f.root.scale.set(face * s, s, s); f.root.rotation.set(0, 0, rz); f.shadow.visible = rz === 0 && y === 0; f.shadow.position.set(x, .005, .15); f.shadow.scale.setScalar(s); }

const sabar = makeStick(0xf2f2f2, { label: 'SABAR', lcol: '#ffffff' });
const marah = makeStick(0xd1245a, { emissive: 0xff1f5a, ei: .55, label: 'MARAH', lcol: '#ff5c8a' });
const anak = makeStick(0xffd76a, { label: 'ANAK', lcol: '#ffd76a' });
const FIGS = [sabar, marah, anak];
const mLight = new THREE.PointLight(0xff2a6a, 3, 2.5, 1.5); scene.add(mLight);
const orb = glow(0xff4f8a, .5); const orbCore = add(new THREE.SphereGeometry(.045, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffd0e0 }), 0, 0, 0);
// aura motes around MARAH
const AUR = 40, aura = []; for (let i = 0; i < AUR; i++) { const s = glow(0xff3f7a, .06); aura.push([s, rnd() * 6.3, rnd(), rnd()]); }

// ---------------- effects ----------------
function makeBurst(color, n = 26) { const g = new THREE.Group(); scene.add(g); const sh = []; const mt = new THREE.MeshBasicMaterial({ color });
  for (let i = 0; i < n; i++) { const m = add(new THREE.TetrahedronGeometry(.025 + rnd() * .035), mt, 0, 0, 0, g); const a = rnd() * 6.3; sh.push({ m, v: [Math.cos(a) * (1 + rnd() * 2.2), Math.sin(a) * (1.2 + rnd() * 2) + 1, (rnd() - .5) * 1.5], r: [rnd() * 9, rnd() * 9] }); }
  const fl = glow(color, 0, g); const ring = glow(0xffffff, 0, g); const L = new THREE.PointLight(color, 0, 4, 1.5); g.add(L);
  return { g, sh, fl, ring, L, upd(t, p) { g.visible = t >= 0 && t < 1.4; if (!g.visible) return; g.position.copy(p); sh.forEach(s => { s.m.position.set(s.v[0] * t, s.v[1] * t - 4.5 * t * t, s.v[2] * t); s.m.rotation.set(s.r[0] * t, s.r[1] * t, 0); s.m.scale.setScalar(Math.max(0, 1 - t / 1.3)); }); const k = Math.exp(-t * 7); fl.scale.setScalar(1.15 * k + .01); ring.scale.setScalar(.3 + t * 2.5); ring.material.opacity = Math.max(0, .8 - t * 2); L.intensity = 14 * k; } }; }
const bursts = { b0: makeBurst(0xff5c9a), b1: makeBurst(0xffffff), b2: makeBurst(0x9fd8ff), b3: makeBurst(0xff5c9a), b4: makeBurst(0xff3f7a, 40), b5: makeBurst(0xffe08a) };
const beamMat = new THREE.MeshBasicMaterial({ color: 0xff4f8a, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false });
const beam = add(new THREE.CylinderGeometry(.018, .018, 1, 8, 1, true), beamMat, 0, 0, 0);
function setBeam(a, b, on) { beam.visible = on > 0; if (!on) return; const d = new THREE.Vector3().subVectors(b, a); beam.position.copy(a).addScaledVector(d, .5); beam.scale.set(1 + Math.sin(T * 60) * .3, d.length(), 1); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); beamMat.opacity = .8 * on; }
const rodMat = M(0xd1245a, { emissive: 0xff2a6a, emissiveIntensity: 1.2 });
const rodA = add(new THREE.CylinderGeometry(.014, .014, .35, 8), rodMat, 0, 0, 0), rodB = add(new THREE.CylinderGeometry(.014, .014, .35, 8), rodMat, 0, 0, 0);
const drawBubble = (g) => { g.clearRect(0, 0, 256, 160); g.fillStyle = '#ff2a6a'; g.shadowColor = '#ff2a6a'; g.shadowBlur = 20; g.beginPath(); g.roundRect(20, 20, 216, 100, 40); g.fill(); g.beginPath(); g.moveTo(60, 110); g.lineTo(40, 150); g.lineTo(100, 115); g.fill(); g.shadowBlur = 0; g.fillStyle = '#fff'; g.font = '800 54px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BODOH!', 128, 72); };
const bubbleTex = ctex(256, 160, drawBubble);
const bubble = add(new THREE.PlaneGeometry(.55, .34), new THREE.MeshBasicMaterial({ map: bubbleTex, transparent: true, depthWrite: false }), 0, 0, .3);
const heartTex = ctex(128, 128, (g) => { g.fillStyle = '#ff6b8a'; g.shadowColor = '#ff8aa5'; g.shadowBlur = 18; g.beginPath(); g.moveTo(64, 108); g.bezierCurveTo(10, 70, 14, 22, 44, 22); g.bezierCurveTo(56, 22, 64, 32, 64, 40); g.bezierCurveTo(64, 32, 72, 22, 84, 22); g.bezierCurveTo(114, 22, 118, 70, 64, 108); g.fill(); });
const hearts = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false })); scene.add(s); return s; });
const phone = add(RB(.08, .14, .015, .01), M(0x111111), 0, 0, 0); const phoneGlow = glow(0x8fb0ff, .3, phone); phoneGlow.position.z = .02;
const book = add(RB(.22, .16, .03, .01), M(0x3a7bd5), 0, 0, 0);

function resetAll() { FIGS.forEach(f => { f.root.visible = false; f.shadow.visible = false; }); Object.values(bursts).forEach(b => b.g.visible = false); beam.visible = false; rodA.visible = rodB.visible = false; bubble.visible = false; hearts.forEach(h => h.visible = false); phone.visible = false; book.visible = false; puddle.visible = false; rag.position.set(3.2, .66, -.2); cup.position.set(3.55, .65, -.15); cup.rotation.set(0, 0, 0); tvScreen.material.color.set(0x050508); tvGlow.scale.setScalar(.001); orb.visible = orbCore.visible = true; aura.forEach(a => a[0].visible = true); mLight.intensity = 3; marah.mat.opacity = 1; marah.mat.transparent = false; marah.root.scale.y = 1; clockFace.material.color.set(0x401010); }
const wp = (o) => o.getWorldPosition(new THREE.Vector3());
function marahFx(alpha = 1, orbOn = 1) { if (!marah.root.visible) { orb.visible = orbCore.visible = false; aura.forEach(a => a[0].visible = false); mLight.intensity = 0; return; }
  const hand = wp(marah.ra.end); orb.position.copy(hand); orbCore.position.copy(hand); const pulse = .45 + .1 * Math.sin(T * 9); orb.scale.setScalar(pulse * orbOn * alpha + .001); orbCore.visible = orbOn * alpha > .2; orb.material.opacity = alpha;
  mLight.position.copy(hand).add(new THREE.Vector3(0, .3, .5)); mLight.intensity = 3 * alpha;
  const c = wp(marah.spine).add(new THREE.Vector3(0, .35, 0));
  aura.forEach(([s, a, r, sp]) => { const ph = (T * (.3 + sp * .4) + r) % 1; s.position.set(c.x + Math.cos(a + T * .8) * (.18 + r * .2), c.y - .5 + ph * 1.3, c.z + Math.sin(a) * .15); s.scale.setScalar(.07 * (1 - ph) * alpha + .001); s.visible = true; });
  marah.mat.emissiveIntensity = (.45 + .2 * Math.sin(T * 7)) * alpha; }

// ---------------- camera ----------------
let T = 0, shake = 0;
function cam(x, y, d, tx = x, ty = y) { camera.position.set(x + Math.sin(T * 91) * shake, y + Math.cos(T * 77) * shake, d); camera.lookAt(tx, ty, 0); camera.updateMatrixWorld(); }
const D0 = 13.6;

// ---------------- text ----------------
function proj(v) { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
function labels(a = 1) { if (a <= 0) return; ui.save(); ui.globalAlpha = a; ui.font = '800 19px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle';
  FIGS.forEach(f => { if (!f.root.visible || f.hideLabel) return; const p = wp(f.head).add(new THREE.Vector3(0, .32 * f.root.scale.y, 0)); const [x, y] = proj(p); ui.shadowColor = 'rgba(0,0,0,.9)'; ui.shadowBlur = 8; ui.fillStyle = f.lcol; ui.fillText(f.label, x, y); });
  ui.restore(); }
const CAP_Y = 300;
function cap(str, a, col = '#fff', acc = '#ff5c8a') { if (a <= 0) return; const size = 38; ui.save(); ui.font = `800 ${size}px Poppins`; const w = ui.measureText(str.replace(/\*/g, '')).width; ui.globalAlpha = a; ui.fillStyle = 'rgba(5,6,12,0.68)'; ui.beginPath(); ui.roundRect(W / 2 - w / 2 - 28, CAP_Y - size * .95, w + 56, size * 1.9, 22); ui.fill(); ui.strokeStyle = 'rgba(255,255,255,0.12)'; ui.lineWidth = 1.5; ui.stroke(); ui.restore(); textC(str, CAP_Y, size, a, col, acc); }
function eff(line, ref, a) { if (a <= 0) return; const y = CAP_Y + 92; ui.save(); ui.globalAlpha = a; ui.font = '600 23px Poppins'; const w1 = ui.measureText(line).width; ui.font = '600 17px Poppins'; const w = Math.max(w1, ui.measureText(ref).width) + 44;
  ui.fillStyle = 'rgba(40,30,8,0.72)'; ui.beginPath(); ui.roundRect(W / 2 - w / 2, y - 30, w, 64, 16); ui.fill(); ui.strokeStyle = 'rgba(245,200,107,0.5)'; ui.lineWidth = 1.5; ui.stroke();
  ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillStyle = '#ffe1a0'; ui.font = '600 23px Poppins'; ui.fillText(line, W / 2, y - 9); ui.fillStyle = 'rgba(255,255,255,.7)'; ui.font = '600 17px Poppins'; ui.fillText(ref, W / 2, y + 17); ui.restore(); }
function textC(str, y, size, a, col = '#fff', acc = '#ff5c8a', weight = 800) { if (a <= 0) return; ui.save(); ui.globalAlpha = a; ui.font = `${weight} ${size}px Poppins`; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.shadowColor = 'rgba(0,0,0,.9)'; ui.shadowBlur = 14;
  const lines = str.split('\n'); lines.forEach((ln, i) => { const segs = []; let accOn = false, cur = ''; for (const ch of ln) { if (ch === '*') { segs.push([cur, accOn]); cur = ''; accOn = !accOn; } else cur += ch; } segs.push([cur, accOn]); const w = segs.reduce((s, [x]) => s + ui.measureText(x).width, 0); let x = W / 2 - w / 2; const yy = y + (i - (lines.length - 1) / 2) * size * 1.3; segs.forEach(([s, ac]) => { ui.fillStyle = ac ? acc : col; ui.fillText(s, x, yy); x += ui.measureText(s).width; }); }); ui.restore(); }
function vignette() { const v = ui.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); ui.fillStyle = v; ui.fillRect(0, 0, W, H); }

// ---------------- scenes ----------------
// Scene 0 (0-1.8): establishing shot of the house in the rain
function s0(t) { cam(lerp(7.2, 0, prog(t, .2, 1.6)), lerp(2.2, 1.25, prog(t, .2, 1.6)), lerp(34, D0, prog(t, .1, 1.7)));
  place(anak, -.3, 1, .43, -R, .62); pose(anak, { la: [.1, .2], ra: [.1, .2] }); }
// Scene 1 (1.8-8.2): morning. child won't wake; MARAH beams anger at SABAR, SABAR shakes it off, wakes child gently
function s1(t) { cam(0, 1.25, D0 - prog(t, 0, 6) * 2);
  const blink = Math.floor(T * 4) % 2; clockFace.material.color.set(t < 3.8 && blink ? 0xff2a2a : 0x401010);
  // anak sleeping then sits up
  if (t < 4.6) { place(anak, -.3, 1, .43, -R, .62); pose(anak, { la: [.1, .2], ra: [.1, .2] }); }
  else { const k = prog(t, 4.6, .6); place(anak, -.45, 1, lerp(.43, .52, k), lerp(-R, 0, k), .62); pose(anak, { ll: [R, 0], rl: [R, 0], hy: .02, la: [lerp(.1, 2.6, prog(t, 5.3, .4)), .2], ra: [lerp(.1, 2.4, prog(t, 5.3, .4)), .2] }); }
  // marah on right
  place(marah, 1.08, -1); const mk = prog(t, .6, .5);
  pose(marah, t < 1.0 ? walk(t * 7, .6) : mixP({}, { ra: [1.4, .1], la: [.3, .3], lean: .1 }, mk));
  // sabar walks in from door, gets hit by beam, shakes it off
  const walkIn = prog(t, 0, 1.6); place(sabar, lerp(-1.65, -.95, walkIn) + (t > 2.8 ? prog(t, 3.6, .8) * .45 : 0), 1);
  if (t < 1.6) pose(sabar, walk(t * 7));
  else if (t < 2.9) { const k = clamp((t - 1.6) / .3); pose(sabar, mixP({}, { lean: -.25, la: [1.8, 1.2], ra: [1.8, 1.2], head: .3 }, k)); sabar.mat.color.copy(sabar.color).lerp(new THREE.Color(0xff3060), k * .8); shake = .006; }
  else if (t < 3.5) { pose(sabar, { lean: .15, la: [-.6, .2], ra: [.6, .2] }); sabar.mat.color.copy(sabar.color); shake = 0; }
  else if (t < 4.3) pose(sabar, walk((t - 3.5) * 7, .7));
  else { pose(sabar, mixP({}, { lean: .45, ra: [1.2, .2], la: [.9, .3] }, prog(t, 4.3, .3))); }
  if (t >= 2.9) sabar.mat.color.copy(sabar.color);
  setBeam(wp(marah.ra.end), wp(sabar.head), t > 1.6 && t < 2.9 ? 1 : 0);
  bursts.b0.upd(t - 2.9, wp(sabar.spine).add(new THREE.Vector3(0, .4, .2)));
  // marah recoils
  if (t > 2.9) { const rk = prog(t, 2.9, .4); marah.root.position.x = 1.08 + rk * .2; pose(marah, mixP({ ra: [1.4, .1], la: [.3, .3] }, { lean: -.35, ra: [.5, .6], la: [.6, .6] }, rk)); }
  if (t > 5.6) { const k = prog(t, 5.6, .6); hearts[0].visible = true; hearts[0].position.copy(wp(anak.head)).add(new THREE.Vector3(.2, .25 + k * .4, .2)); hearts[0].scale.setScalar(.25 * Math.sin(PI * clamp(k * 1.2)) + .001); }
  marahFx(1, t < 2.9 ? 1 : .5);
  cap('Pagi. Anak *tak nak bangun*.', fio(t, .2, 2.6)); cap('Lembut, tapi *tegas*.', fio(t, 3.0, 6.4), '#fff', '#8fe9ff');
  eff('Kawalan kasar → lebih banyak masalah tingkah laku', 'Pinquart, 2017 · Developmental Psychology · 1,435 kajian', fio(t, 3.2, 6.4));
}
// Scene 2 (8.2-14.4): breakfast spill; MARAH conjures a rod; SABAR snaps it, hands a cloth
function s2(t) { cam(3.6, 1.2, D0 - 1.2 - prog(t, 0, 6) * 1.5);
  place(anak, 4.22, -1, 0, 0, .62); pose(anak, { hy: .44 / .62 * .62 + .0, ll: [R, -R], rl: [R, -R], la: [t < 1.2 ? 1.4 : .6, .4], ra: [t < 1.2 ? 1.6 : .8, .3], head: t > 1.3 && t < 4.5 ? .35 : 0 });
  anak.hip.position.y = .44 / .62;
  // cup knocked at 1.0
  if (t < 1.0) cup.position.set(3.95, .65, -.15); else { const k = clamp((t - 1.0) / .25); cup.position.set(3.95 - k * .2, .65 + Math.sin(k * PI) * .05, -.15); cup.rotation.z = k * R; puddle.visible = true; puddle.position.set(3.65, .656, -.15); puddle.scale.setScalar(.2 + .8 * prog(t, 1.0, .5)); }
  place(marah, 4.9, -1); place(sabar, 2.75, 1);
  pose(marah, t < 1.4 ? {} : t < 3.2 ? mixP({}, { ra: [1.6, .1], la: [1.2, .3], lean: .1 }, prog(t, 1.4, .3)) : { lean: -.3, ra: [.5, .6], la: [.6, .6] });
  // rod: forms at marah hand 1.6-2.2, flies to sabar hand 2.2-2.8, snap at 3.2
  const sh = wp(sabar.ra.end), mh = wp(marah.ra.end);
  if (t > 1.6 && t < 3.2) { const k = prog(t, 2.2, .6); const p = mh.clone().lerp(sh, k); rodA.visible = true; rodA.position.copy(p).add(new THREE.Vector3(0, .17, 0)); rodA.rotation.set(0, 0, -.3); rodA.scale.y = 2 * clamp((t - 1.6) / .4); }
  if (t >= 3.2 && t < 4.2) { const k = (t - 3.2); rodA.visible = rodB.visible = true; rodA.scale.y = rodB.scale.y = 1; rodA.position.copy(sh).add(new THREE.Vector3(-.15 - k * .9, .25 + k * 1.2 - 3 * k * k, 0)); rodA.rotation.z = k * 9; rodB.position.copy(sh).add(new THREE.Vector3(.15 + k * .9, .2 + k * 1.0 - 3 * k * k, 0)); rodB.rotation.z = -k * 8; }
  if (t < 2.6) pose(sabar, mixP({}, { ra: [.4, .2], la: [-.3, .2], head: -.1 }, prog(t, 1.0, .4)));
  else if (t < 3.2) pose(sabar, mixP({ ra: [1.5, .4] }, { ra: [1.8, 1.6], la: [1.8, 1.6], lean: -.1 }, prog(t, 2.7, .4)));
  else if (t < 4.2) pose(sabar, { ra: [2.6, .2], la: [2.6, .2], lean: -.15 });
  else { const k = prog(t, 4.2, .8); place(sabar, lerp(2.75, 3.05, k), 1); pose(sabar, t < 5 ? walk(t * 7, .6) : { lean: .35, ra: [1.5, .1] }); }
  bursts.b1.upd(t - 3.2, sh.clone().add(new THREE.Vector3(0, .15, .1)));
  if (t > 3.2) shake = t < 3.45 ? .02 : 0;
  // rag: sabar slides cloth, child wipes
  if (t > 4.8) { const k = prog(t, 4.8, .6); rag.position.set(lerp(3.2, 3.6, k) + (t > 5.4 ? Math.sin(t * 14) * .06 : 0), .66, -.15); puddle.scale.setScalar(1 - .7 * prog(t, 5.4, .8)); pose(anak, { hy: .44 / .62, ll: [R, -R], rl: [R, -R], la: [.9, .5], ra: [1.3 + (t > 5.4 ? Math.sin(t * 14) * .2 : 0), .4] }); anak.hip.position.y = .44 / .62; }
  marahFx(1, t < 3.2 ? 1 : .4);
  cap('Susu tumpah.', fio(t, .3, 2.0)); cap('Pukul? Atau *ajar*?', fio(t, 2.1, 6.2), '#fff', '#8fe9ff');
  eff('Kesan pukul: masalah tingkah laku makin bertambah', 'Heilmann et al., 2021 · The Lancet · 69 kajian', fio(t, 2.6, 6.2));
}
// Scene 3 (14.4-20.6): tantrum for TV; MARAH switches the TV on; SABAR turns it off and plays with the child
function s3(t) { cam(7.2, 1.2, D0 - 1.0 - prog(t, 0, 6) * 1.2);
  place(marah, 8.68, -1); place(sabar, 6.2, 1);
  const tvOn = t > 1.2 && t < 3.3;
  // child tantrum on floor until 3.3, then plays with blocks
  if (t < 3.3) { place(anak, 7.55, -1, .1, -R + Math.sin(t * 9) * .05, .62); pose(anak, { la: [2.5 + Math.sin(t * 18) * .5, .3], ra: [2.3 - Math.sin(t * 18) * .5, .3], ll: [Math.sin(t * 16) * .6, -.3], rl: [-Math.sin(t * 16) * .6, -.3], hy: 0 }); anak.hip.position.y = 0; }
  else { place(anak, 7.6, -1, 0, 0, .62); pose(anak, { hy: .14, ll: [R, -R * 1.6], rl: [R, -R * 1.6], la: [1.1 + Math.sin(t * 6) * .3, .4], ra: [.9, .4], lean: .2 }); anak.hip.position.y = .14; }
  pose(marah, t < 1.0 ? {} : t < 3.3 ? mixP({}, { ra: [1.5, .1], la: [.2, .3] }, prog(t, 1.0, .3)) : { lean: -.35, ra: [.4, .6], la: [.6, .6] });
  setBeam(wp(marah.ra.end), new THREE.Vector3(8.15, .75, -.4), t > 1.0 && t < 1.5 ? 1 : 0);
  if (tvOn) { tvScreen.material.color.setHSL((t * .5) % 1, .7, .55); tvGlow.scale.setScalar(1.4 + Math.sin(t * 13) * .2); }
  if (t < 1.4) pose(sabar, walk(t * 7, .6)); else if (t < 2.6) { place(sabar, lerp(6.2, 7.75, prog(t, 1.4, 1.2)), 1); pose(sabar, walk(t * 7)); }
  else if (t < 3.6) { place(sabar, 7.75, 1); pose(sabar, mixP({}, { ra: [1.6, -.2], lean: .1 }, prog(t, 2.7, .4))); }
  else { const k = prog(t, 3.6, .6); place(sabar, lerp(7.75, 7.2, k), -1); pose(sabar, t < 4.2 ? walk(t * 7, .6) : { hy: .14, ll: [R, -R * 1.6], rl: [R, -R * 1.6], la: [1.0, .4], ra: [1.2 + Math.sin(t * 5) * .2, .4], lean: .2 }); if (t > 4.2) sabar.hip.position.y = .14; }
  bursts.b2.upd(t - 3.3, new THREE.Vector3(8.15, .75, -.3));
  if (t > 3.3) { marah.root.position.x = 8.68 + prog(t, 3.3, .5) * .25; }
  if (t > 4.6) { [0, 1].forEach(i => { const k = clamp((t - 4.6 - i * .5) / 1.1); const h = hearts[i]; h.visible = k > 0 && k < 1; h.position.set(7.4 + i * .2, .6 + k * .7, .3); h.scale.setScalar(.22 * Math.sin(PI * k) + .001); }); }
  marahFx(t < 3.3 ? 1 : .75, t < 1.5 ? 1 : .4);
  cap('Anak mengamuk nak *skrin*.', fio(t, .3, 2.9), '#fff', '#b49bff'); cap('Hadir. Bukan *alihkan*.', fio(t, 3.5, 6.0), '#fff', '#8fe9ff');
}
// Scene 4 (20.6-27.0): homework tears; MARAH throws a "BODOH!" bubble; SABAR smashes it and hugs the child
function s4(t) { cam(10.95, 1.15, D0 - 1.2 - prog(t, 0, 6) * 1.6);
  place(marah, 12.25, -1); place(sabar, 10.05, 1);
  const hug = t > 3.6;
  if (!hug) { place(anak, 11.72, -1, 0, 0, .62); pose(anak, { hy: .44 / .62, ll: [R, -R], rl: [R, -R], la: [2.5, 1.6], ra: [2.5, 1.6], lean: .4, head: .3 + Math.sin(t * 10) * .04 }); anak.hip.position.y = .44 / .62; }
  else { place(anak, 11.4, -1, 0, 0, .62); pose(anak, { la: [2.1, .6], ra: [2.3, .4], head: -.15 }); }
  pose(marah, t < .8 ? {} : t < 2.6 ? mixP({}, { ra: [1.8, -.2], la: [1.0, .3], lean: .15 }, prog(t, .8, .3)) : { lean: -.4, ra: [.4, .7], la: [.5, .7] });
  // bubble travels 1.2-2.4 from marah to sabar mouth; smashed at 2.5
  if (t > 1.0 && t < 2.5) { bubble.visible = true; const a = wp(marah.ra.end).add(new THREE.Vector3(0, .25, .2)), b = wp(sabar.head).add(new THREE.Vector3(.35, .15, .2)); const k = prog(t, 1.2, 1.1); bubble.position.copy(a.lerp(b, k)); const s = clamp((t - 1.0) / .25); bubble.scale.setScalar(s * (1 + .05 * Math.sin(t * 20))); }
  if (t < 1.8) pose(sabar, mixP(walk(t * 7, .5), {}, prog(t, 1.0, .4)));
  else if (t < 2.5) pose(sabar, mixP({}, { ra: [.2, 2.4], la: [.4, .6], lean: -.15 }, prog(t, 1.8, .4)));
  else if (t < 3.0) pose(sabar, { ra: [1.9, 0], la: [.2, .6], lean: .2 });
  else if (t < 3.6) { place(sabar, lerp(10.05, 11.0, prog(t, 3.0, .6)), 1); pose(sabar, walk(t * 7, .7)); }
  else { place(sabar, 11.05, 1); pose(sabar, { ll: [-.2, -1.5], rl: [1.4, -1.5], lean: .3, la: [1.5, .9], ra: [1.4, 1.0] }); }
  bursts.b3.upd(t - 2.5, wp(sabar.head).add(new THREE.Vector3(.35, .15, .2)));
  if (t > 2.5) shake = t < 2.75 ? .02 : 0;
  if (t > 2.5) marah.root.position.x = 12.25 + prog(t, 2.5, .5) * .3;
  if (t > 4.2) { [0, 1, 2].forEach(i => { const k = clamp((t - 4.2 - i * .45) / 1.2); const h = hearts[i]; h.visible = k > 0 && k < 1; h.position.set(11.2 + (i - 1) * .2, 1.0 + k * .7, .4); h.scale.setScalar(.24 * Math.sin(PI * k) + .001); }); }
  marahFx(t < 2.5 ? 1 : .55, t < 1.3 ? 1 : .3);
  cap('Kerja sekolah. Anak *menangis*.', fio(t, .2, 2.3)); cap('Kata-kata *melekat* seumur hidup.', fio(t, 2.8, 6.4), '#fff', '#8fe9ff');
  eff('Jeritan & hinaan → salah laku & kemurungan remaja', 'Wang & Kenny, 2014 · Child Development · 976 keluarga', fio(t, 3.0, 6.4));
}
// Scene 5 (27.0-31.6): bedtime; weakened MARAH offers a phone; SABAR reads a story; MARAH dissolves
function s5(t) { cam(14.6, 1.15, D0 - 1.5 - prog(t, 0, 4.6) * 1.2);
  place(anak, 14.95, -1, .43, R, .62); pose(anak, { la: [.1, .2], ra: [.1, .2] });
  place(sabar, 13.85, 1); pose(sabar, { hy: .48, ll: [R, -R], rl: [R, -R], la: [1.1, .9], ra: [1.2, .8], head: .15 }); sabar.hip.position.y = .48;
  book.visible = true; book.position.copy(wp(sabar.ra.end)).add(new THREE.Vector3(.05, .06, .1)); book.rotation.set(0, 0, .2 + Math.sin(t * 2) * .05);
  const fade = 1 - prog(t, 2.3, 1.6);
  place(marah, 15.95 - prog(t, 0, 1.2) * .3, -1); marah.root.scale.y = .9 + .1 * fade;
  pose(marah, t < 1.0 ? walk(t * 5, .4) : { ra: [1.5, .1], la: [.2, .3], lean: .25 + (1 - fade) * .4 });
  if (t > 1.0 && t < 2.4) { phone.visible = true; const a = wp(marah.ra.end), b = wp(sabar.la.end).add(new THREE.Vector3(.1, .2, .1)); phone.position.copy(a.lerp(b, prog(t, 1.2, .8))); phone.rotation.z = t * 3; }
  bursts.b4.upd(t - 2.4, wp(marah.spine).add(new THREE.Vector3(0, .4, 0)));
  if (t > 3.6) marah.root.visible = false;
  marah.mat.transparent = true; marah.mat.opacity = fade; marahFx(fade, .4 * fade);
  if (t > 2.6) { const k = clamp((t - 2.6) / 1.4); hearts[0].visible = true; hearts[0].position.set(14.6, 1.1 + k * .5, .4); hearts[0].scale.setScalar(.24 * Math.sin(PI * k) + .001); }
  cap('Malam. *Cerita*, bukan skrin.', fio(t, .2, 2.2), '#fff', '#ffd76a'); cap('*Kehangatan* melindungi anak.', fio(t, 2.4, 4.8), '#fff', '#ffd76a');
  eff('Ibu bapa yang hangat → kurang masalah tingkah laku', 'Pinquart, 2017 · Developmental Psychology', fio(t, 2.6, 4.8));
}
// Scene 6 (31.6-37): pull back to the whole house; closing message
function sE(t) { s5(4.6); marah.root.visible = false; orb.visible = orbCore.visible = false; aura.forEach(a => a[0].visible = false); mLight.intensity = 0; cam(14.6, 1.15, D0 - 2.7 + t * .08);
  ui.clearRect(0, 0, W, H); vignette(); const a = fio(t, 0, 5, .4); ui.fillStyle = `rgba(4,5,10,${.78 * a})`; ui.fillRect(0, 0, W, H);
  textC('📚 KESAN *MARAH* PADA ANAK', 250, 34, a, '#fff', '#ff5c8a');
  const items = [['Pukul → masalah tingkah laku bertambah,', 'tiada kesan baik jangka panjang', 'Heilmann et al. (2021), The Lancet'], ['Jerit & hina → salah laku dan', 'simptom kemurungan meningkat', 'Wang & Kenny (2014), Child Development'], ['Kawalan kasar paling kuat dikaitkan', 'dengan masalah tingkah laku', 'Pinquart (2017), Developmental Psychology']];
  items.forEach(([l1, l2, ref], i) => { const ia = fio(t, .5 + i * .6, 5, .35) * a; if (ia <= 0) return; const y = 400 + i * 175; ui.save(); ui.globalAlpha = ia; ui.fillStyle = 'rgba(255,255,255,0.06)'; ui.beginPath(); ui.roundRect(80, y - 62, 560, 150, 20); ui.fill(); ui.strokeStyle = 'rgba(255,92,138,.45)'; ui.lineWidth = 1.5; ui.stroke(); ui.restore();
    textC(l1, y - 22, 26, ia, '#fff'); textC(l2, y + 12, 26, ia, '#fff'); textC(ref, y + 56, 18, ia, '#f5c86b', '#f5c86b', 600); });
}
function s6(t) { s5(4.6 + t * .2); marah.root.visible = false; orb.visible = orbCore.visible = false; aura.forEach(a => a[0].visible = false); mLight.intensity = 0;
  const k = prog(t, 0, 2.6); cam(lerp(14.6, 7.2, k), lerp(1.15, 1.8, k), lerp(D0 - 2.7, 40, k));
  ui.clearRect(0, 0, W, H); vignette();
  textC('*MARAH* datang setiap hari.', 330, 40, fio(t, .8, 6, .5), '#fff', '#ff5c8a');
  textC('*SABAR* perlu dipilih\nsetiap hari.', 450, 40, fio(t, 1.8, 6, .5), '#fff', '#ffffff');
  textC('Follow untuk psikologi kanak-kanak', 620, 26, fio(t, 3.0, 6, .5), '#f5c86b', '#f5c86b', 600);
}

const TL = [[0, 1.8, s0], [1.8, 8.2, s1], [8.2, 14.4, s2], [14.4, 20.6, s3], [20.6, 27.0, s4], [27.0, 31.6, s5], [31.6, 37.1, sE], [37.1, 42.5, s6]];
// whip-pan transitions: blend camera between scene ends with motion blur-ish flash
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .55, .5, .75)); composer.addPass(new OutputPass());
window.TOTAL = TOTAL;
window.render = function (t) {
  T = t; shake = 0; resetAll(); ui.clearRect(0, 0, W, H); updRain(t); vignette();
  sabar.mat.color.copy(sabar.color);
  for (const [a, b, fn] of TL) if (t >= a && t < b) { fn(t - a); break; }
  labels(t < 31.6 ? fio(t, 1.6, 31.8, .3) : 0);
  // cut flashes between rooms
  for (const c of [8.2, 14.4, 20.6, 27.0]) { const d = Math.abs(t - c); if (d < .12) { ui.fillStyle = `rgba(0,0,0,${1 - d / .12})`; ui.fillRect(0, 0, W, H); } }
  if (t < .4) { ui.fillStyle = `rgba(0,0,0,${1 - t / .4})`; ui.fillRect(0, 0, W, H); }
  if (t > TOTAL - .8) { ui.fillStyle = `rgba(0,0,0,${(t - TOTAL + .8) / .8})`; ui.fillRect(0, 0, W, H); }
  composer.render();
};
document.fonts.load('800 40px Poppins').then(() => document.fonts.load('600 40px Poppins')).then(() => { drawBubble(bubbleTex.image.getContext('2d')); bubbleTex.needsUpdate = true; render(0); window.READY = true; });
