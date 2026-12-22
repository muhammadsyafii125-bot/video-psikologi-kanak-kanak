import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const W = 720, H = 1280, TOTAL = 44;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const ui = document.getElementById('ui').getContext('2d');
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05070c); scene.fog = new THREE.FogExp2(0x0a0f1c, .085);
const camera = new THREE.PerspectiveCamera(46, W / H, 0.05, 60);

// ---------------- helpers ----------------
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const prog = (t, a, d) => ease(clamp((t - a) / d));
const lerp = (a, b, k) => a + (b - a) * k;
const fio = (t, a, b, d = .35) => clamp((t - a) / d) * clamp((b - t) / d);
const R = Math.PI / 2;
const dirY = (dx, dz) => Math.atan2(dx, dz); // rotation.y that faces direction (dx,dz)

function ctex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t;
}
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });
function add(geo, mat, x, y, z, parent = scene) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
const RB = (w, h, d, r = .03) => new RoundedBoxGeometry(w, h, d, 3, r);

// ---------------- textures ----------------
const floorTex = ctex(512, 512, (g, w, h) => {
  const rows = 8, ph = h / rows;
  for (let r = 0; r < rows; r++) {
    let x = -(r % 3) * 70 - rnd() * 60;
    while (x < w) {
      const len = 150 + rnd() * 170, c = 112 + rnd() * 34 | 0;
      g.fillStyle = `rgb(${c + 42},${c - 2},${c - 46})`; g.fillRect(x, r * ph, len, ph);
      g.strokeStyle = 'rgba(70,35,10,0.16)'; g.lineWidth = 1.2;
      for (let k = 0; k < 5; k++) { const yy = r * ph + 6 + rnd() * (ph - 12); g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + len * .3, yy + rnd() * 6 - 3, x + len * .6, yy + rnd() * 6 - 3, x + len, yy); g.stroke(); }
      g.fillStyle = 'rgba(45,22,8,0.55)'; g.fillRect(x, r * ph, 2, ph); x += len;
    }
    g.fillStyle = 'rgba(45,22,8,0.5)'; g.fillRect(0, r * ph, w, 2);
  }
}, [4, 4]);
const wallTex = ctex(256, 256, (g, w, h) => { g.fillStyle = '#efe3cf'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(205,185,150,0.22)'; g.fillRect(x, 0, 10, h); } }, [7, 3]);
const rugTex = ctex(512, 360, (g, w, h) => {
  g.fillStyle = '#7d2433'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ecd6aa'; g.lineWidth = 14; g.strokeRect(22, 22, w - 44, h - 44); g.lineWidth = 4; g.strokeRect(48, 48, w - 96, h - 96);
  const cx = w / 2, cy = h / 2; [[1, '#c98f3e'], [.62, '#2f5d62'], [.3, '#ecd6aa']].forEach(([s, c]) => { g.beginPath(); g.moveTo(cx, cy - 110 * s); g.lineTo(cx + 170 * s, cy); g.lineTo(cx, cy + 110 * s); g.lineTo(cx - 170 * s, cy); g.closePath(); g.fillStyle = c; g.fill(); });
  g.fillStyle = '#c98f3e'; for (let i = 0; i < 10; i++) { [72, h - 72].forEach(y => { g.beginPath(); g.arc(72 + i * 41, y, 6, 0, 6.3); g.fill(); }); }
});
const skyTex = ctex(256, 220, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#78c0f5'); gr.addColorStop(1, '#e8f6ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; [[55, 48], [165, 32]].forEach(([x, y]) => { for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x + i * 16, y + (i % 2) * 6, 15, 0, 6.3); g.fill(); } });
  g.fillStyle = '#86c56f'; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(80, 140, 160, 168); g.quadraticCurveTo(220, 150, w, 172); g.lineTo(w, h); g.fill();
  g.fillStyle = '#6b4a32'; g.fillRect(196, 140, 10, 60); g.fillStyle = '#4f9045'; g.beginPath(); g.arc(201, 125, 36, 0, 6.3); g.fill();
});
const nightTex = ctex(256, 220, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#07112a'); gr.addColorStop(.7, '#1d3a72'); gr.addColorStop(1, '#4a6fb0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${.3 + rnd() * .7})`; g.fillRect(rnd() * w, rnd() * h * .6, 1.5, 1.5); }
  const mg = g.createRadialGradient(70, 55, 4, 70, 55, 60); mg.addColorStop(0, 'rgba(220,235,255,1)'); mg.addColorStop(.25, 'rgba(180,205,255,.5)'); mg.addColorStop(1, 'rgba(120,160,255,0)'); g.fillStyle = mg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#eef4ff'; g.beginPath(); g.arc(70, 55, 14, 0, 6.3); g.fill();
  g.fillStyle = '#0a1426'; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(80, 150, 160, 172); g.quadraticCurveTo(220, 160, w, 176); g.lineTo(w, h); g.fill();
  g.fillRect(196, 140, 10, 60); g.beginPath(); g.arc(201, 125, 36, 0, 6.3); g.fill();
});
const curtainTex = ctex(128, 128, (g, w, h) => { for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#2c7a7b'); gr.addColorStop(.5, '#46a3a3'); gr.addColorStop(1, '#2c7a7b'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); } });
const artA = ctex(200, 160, (g, w, h) => { g.fillStyle = '#f6c177'; g.fillRect(0, 0, w, h); g.fillStyle = '#eb6f60'; g.beginPath(); g.arc(70, 90, 40, 0, 6.3); g.fill(); g.fillStyle = '#31748f'; g.fillRect(0, 115, w, 45); g.fillStyle = '#fff6'; g.fillRect(120, 30, 50, 8); });
const artB = ctex(200, 160, (g, w, h) => { g.fillStyle = '#cfe8e3'; g.fillRect(0, 0, w, h); g.fillStyle = '#3d7068'; g.beginPath(); g.moveTo(0, h); g.lineTo(70, 50); g.lineTo(130, h); g.fill(); g.fillStyle = '#5f9e8f'; g.beginPath(); g.moveTo(70, h); g.lineTo(140, 70); g.lineTo(w, h); g.fill(); g.fillStyle = '#ffd166'; g.beginPath(); g.arc(160, 40, 16, 0, 6.3); g.fill(); });
const famTex = ctex(200, 160, (g, w, h) => {
  g.fillStyle = '#ffe9c7'; g.fillRect(0, 0, w, h);
  [[60, 1, '#f07c9a'], [110, .8, '#ffc83d'], [150, .65, '#ff8fb1']].forEach(([x, s, c]) => { g.fillStyle = '#f2c6a0'; g.beginPath(); g.arc(x, 150 - 95 * s, 15 * s, 0, 6.3); g.fill(); g.fillStyle = c; g.beginPath(); g.roundRect(x - 16 * s, 150 - 78 * s, 32 * s, 60 * s, 10 * s); g.fill(); });
});
const tvTex = ctex(256, 144, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#13233d'); gr.addColorStop(1, '#0b0f1a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,170,255,0.08)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(90, 0); g.lineTo(30, h); g.lineTo(0, h); g.fill(); });
const ballTex = ctex(256, 128, (g, w, h) => { g.fillStyle = '#fafafa'; g.fillRect(0, 0, w, h); g.fillStyle = '#e23b3b'; for (let i = 0; i < 6; i++) g.fillRect(i * 44, 0, 20, h); g.fillStyle = '#ffd23d'; g.fillRect(0, h / 2 - 8, w, 16); });

// ---------------- room ----------------
const wood = M(0x7a5236, { roughness: .55 }), woodDark = M(0x5a3a25, { roughness: .6 }), white = M(0xf4f1ea, { roughness: .6 });
const floor = add(new THREE.PlaneGeometry(9, 9), M(0x9a8a82, { map: floorTex, roughness: .45 }), 0, 0, -0.5); floor.rotation.x = -R; floor.castShadow = false;
const wallMat = M(0x77727a, { map: wallTex, roughness: .95 });
add(new THREE.BoxGeometry(4.5, 3, .1), wallMat, -0.75, 1.5, -3.05); add(new THREE.BoxGeometry(.7, 3, .1), wallMat, 2.75, 1.5, -3.05);
add(new THREE.BoxGeometry(.9, .95, .1), wallMat, 1.95, 2.525, -3.05);
add(new THREE.BoxGeometry(.1, 3, 7), wallMat, -3.05, 1.5, 0.5); add(new THREE.BoxGeometry(.1, 3, 7), wallMat, 3.05, 1.5, 0.5);
add(new THREE.BoxGeometry(4.5, .12, .04), woodDark, -0.75, .06, -2.99); add(new THREE.BoxGeometry(.7, .12, .04), woodDark, 2.75, .06, -2.99);
add(new THREE.BoxGeometry(.04, .12, 7), woodDark, -2.99, .06, 0.5); add(new THREE.BoxGeometry(.04, .12, 7), woodDark, 2.99, .06, 0.5);
// rug
const rug = add(new THREE.PlaneGeometry(2.9, 2.0), M(0xffffff, { map: rugTex, roughness: 1 }), -0.45, .004, -0.95); rug.rotation.x = -R; rug.castShadow = false;
// window + curtains
add(new THREE.BoxGeometry(1.46, 1.24, .05), white, -1.0, 1.68, -2.985);
const glass = add(new THREE.PlaneGeometry(1.32, 1.1), new THREE.MeshBasicMaterial({ map: nightTex }), -1.0, 1.68, -2.955); glass.castShadow = false;
add(new THREE.BoxGeometry(.04, 1.1, .03), white, -1.0, 1.68, -2.94); add(new THREE.BoxGeometry(1.32, .04, .03), white, -1.0, 1.68, -2.94);
add(new THREE.BoxGeometry(1.6, .05, .16), white, -1.0, 1.1, -2.92);
const curtMat = M(0xffffff, { map: curtainTex, roughness: .95 });
add(new THREE.BoxGeometry(.38, 1.75, .05), curtMat, -1.85, 1.55, -2.9); add(new THREE.BoxGeometry(.38, 1.75, .05), curtMat, -0.15, 1.55, -2.9);
add(new THREE.CylinderGeometry(.015, .015, 2.2, 8), woodDark, -1.0, 2.45, -2.9).rotation.z = R;
// sofa
const fab = M(0x3f7f78, { roughness: .95 });
add(RB(2.0, .28, .9, .06), fab, -1.0, .24, -2.42); add(RB(.95, .16, .8, .07), fab, -1.48, .46, -2.36); add(RB(.95, .16, .8, .07), fab, -0.52, .46, -2.36);
add(RB(2.0, .58, .22, .08), fab, -1.0, .7, -2.8); add(RB(.2, .52, .9, .07), fab, -2.05, .45, -2.42); add(RB(.2, .52, .9, .07), fab, 0.05, .45, -2.42);
add(RB(.38, .32, .12, .06), M(0xe0a83a, { roughness: .95 }), -1.75, .72, -2.6).rotation.z = .2;
add(RB(.38, .32, .12, .06), M(0xe8735a, { roughness: .95 }), -0.25, .72, -2.6).rotation.z = -.2;
// coffee table + books
add(RB(1.0, .06, .55, .02), wood, -0.7, .42, -1.1);
[[-1.15, -1.33], [-0.25, -1.33], [-1.15, -.87], [-0.25, -.87]].forEach(([x, z]) => add(new THREE.CylinderGeometry(.025, .02, .4, 10), woodDark, x, .2, z));
add(RB(.28, .05, .2, .01), M(0x2f6fb0), -0.95, .475, -1.1); add(RB(.24, .04, .18, .01), M(0xd9534f), -0.95, .52, -1.1);
// tv cabinet + tv
add(RB(1.5, .45, .42, .02), wood, 0.55, .225, -2.78);
add(RB(.5, .02, .01, .005), woodDark, 0.2, .3, -2.565); add(RB(.5, .02, .01, .005), woodDark, 0.9, .3, -2.565);
add(RB(1.15, .66, .05, .02), M(0x111111, { roughness: .3 }), 0.55, 1.1, -2.94);
const screen = add(new THREE.PlaneGeometry(1.08, .59), new THREE.MeshBasicMaterial({ map: tvTex }), 0.55, 1.1, -2.912); screen.castShadow = false;
add(RB(.2, .3, .04), M(0x111111), 0.55, .6, -2.94);
// frames + clock
function frame(x, y, w, h, tex) { add(RB(w, h, .03, .01), woodDark, x, y, -2.985); const p = add(new THREE.PlaneGeometry(w - .07, h - .07), M(0xffffff, { map: tex, roughness: .7 }), x, y, -2.965); p.castShadow = false; }
frame(0.2, 1.95, .42, .34, artA); frame(0.9, 1.95, .42, .34, artB); frame(-2.35, 1.8, .46, .38, famTex);
const clock = add(new THREE.CylinderGeometry(.17, .17, .04, 32), white, 2.7, 2.2, -2.97); clock.rotation.x = R;
add(new THREE.BoxGeometry(.012, .1, .01), M(0x222222), 2.7, 2.24, -2.945); add(new THREE.BoxGeometry(.07, .012, .01), M(0x222222), 2.73, 2.2, -2.945);
// floor lamp
add(new THREE.CylinderGeometry(.16, .18, .03, 24), M(0x2a2a2a), -2.45, .015, -2.5); add(new THREE.CylinderGeometry(.015, .015, 1.45, 8), M(0x2a2a2a), -2.45, .74, -2.5);
const shade = add(new THREE.CylinderGeometry(.14, .24, .3, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffc46b, emissiveIntensity: .9, side: THREE.DoubleSide }), -2.45, 1.55, -2.5); shade.castShadow = false;
// plant
add(new THREE.CylinderGeometry(.18, .14, .32, 20), M(0xc46a3c), 2.62, .16, -2.55);
const leafM = M(0x3f8f4a, { roughness: .7 });
for (let i = 0; i < 11; i++) { const a = rnd() * 6.3, r = rnd() * .2; const l = add(new THREE.SphereGeometry(.12, 12, 8), leafM, 2.62 + Math.cos(a) * r, .45 + rnd() * .55, -2.55 + Math.sin(a) * r * .7); l.scale.set(.6, 1.4, .35); l.rotation.set(rnd() - .5, a, (rnd() - .5) * 1.2); }
// side table
add(RB(.48, .05, .48, .02), wood, 0.95, .6, -0.35);
[[.75, -.55], [1.15, -.55], [.75, -.15], [1.15, -.15]].forEach(([x, z]) => add(new THREE.CylinderGeometry(.02, .018, .58, 8), woodDark, x, .29, z));
// door
add(new THREE.BoxGeometry(.06, 2.1, .08), white, 1.47, 1.05, -3.0); add(new THREE.BoxGeometry(.06, 2.1, .08), white, 2.43, 1.05, -3.0); add(new THREE.BoxGeometry(1.02, .06, .08), white, 1.95, 2.08, -3.0);
const doorG = new THREE.Group(); doorG.position.set(1.5, 0, -3.02); scene.add(doorG);
add(RB(.9, 2.04, .05, .01), M(0x8a5a3a, { roughness: .5 }), .45, 1.02, 0, doorG); add(new THREE.SphereGeometry(.035, 12, 10), M(0xd4af37, { metalness: .8, roughness: .3 }), .8, 1.0, .05, doorG);
const outside = add(new THREE.PlaneGeometry(.9, 2.05), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }), 1.95, 1.025, -3.15); outside.castShadow = false;

// ---------------- lights ----------------
const hemi = new THREE.HemisphereLight(0xfff0dc, 0x3a2a20, 1.0); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff1dd, 2.0); key.position.set(-2.5, 4.5, 3.5); key.target.position.set(0, 0, -1); key.castShadow = true;
key.shadow.mapSize.set(1536, 1536); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 15 }); key.shadow.bias = -0.0006; key.shadow.normalBias = .02;
scene.add(key); scene.add(key.target);
const lamp = new THREE.PointLight(0xffb866, 6, 7, 1.4); lamp.position.set(-2.45, 1.5, -2.45); scene.add(lamp);
const fill = new THREE.DirectionalLight(0xbfd6ff, .45); fill.position.set(3, 2, 4); scene.add(fill);
const rim = new THREE.SpotLight(0xff3b2b, 0, 9, .6, .6, 1); rim.position.set(1.5, 3.5, 1.5); scene.add(rim); scene.add(rim.target);
const MOODS = {
  warm: { hc: 0x8fa4d0, hi: .28, kc: 0xffe2c0, ki: 1.3, li: 11, fi: .18, ex: 1.0, vr: 1.0, ri: 2.2 },
  tense: { hc: 0x8a9cc8, hi: .24, kc: 0xf2e4d6, ki: 1.15, li: 6, fi: .14, ex: .95, vr: .9, ri: 2.0 },
  cold: { hc: 0x5f73a8, hi: .18, kc: 0xb8c8ff, ki: .9, li: 1.5, fi: .1, ex: .9, vr: 1.2, ri: 2.6 },
  golden: { hc: 0xc9b89a, hi: .3, kc: 0xffd6a0, ki: 1.45, li: 6, fi: .12, ex: .86, vr: .8, ri: 1.8 } };
// volumetric god-rays from the window + cool backlight
const backLight = new THREE.DirectionalLight(0x6f9bff, 2.0); backLight.position.set(-1.2, 3.2, -4.5); backLight.target.position.set(0, .6, 0); scene.add(backLight); scene.add(backLight.target);
const winSpot = new THREE.SpotLight(0x8fb6ff, 9, 8, .5, .8, 1.2); winSpot.position.set(-1.0, 2.0, -2.8); winSpot.target.position.set(.3, 0, .9); scene.add(winSpot); scene.add(winSpot.target);
const rayMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { uTime: { value: 0 }, uInt: { value: 1 }, uCol: { value: new THREE.Color(0x7fa8ff) } },
  vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: 'uniform float uTime,uInt; uniform vec3 uCol; varying vec2 vUv; varying vec3 vW; void main(){ float along=vUv.y; float across=abs(vUv.x-.5)*2.; float edge=smoothstep(1.,.2,across); float len=smoothstep(0.,.35,along)*smoothstep(1.,.75,along); float sh=.7+.3*sin(vW.x*9.+vW.z*4.+uTime*.6)*sin(vW.y*5.-uTime*.4); gl_FragColor=vec4(uCol*edge*len*sh*.32*uInt,1.); }' });
const rays = new THREE.Group(); scene.add(rays);
[[-1.35, 1.95, .5, .9], [-1.0, 1.7, .62, 1.0], [-.68, 1.45, .45, .8], [-1.15, 1.35, .35, .7], [-.8, 2.05, .4, .75]].forEach(([x, y, w, s], i) => {
  const L = 4.2 * s; const g = new THREE.PlaneGeometry(w, L, 1, 1); g.translate(0, -L / 2, 0); g.rotateY(0);
  for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(g, rayMat); m.position.set(x, y, -2.93); m.rotation.set(-1.05 - i * .03, k * R + .25, -.32); rays.add(m); } });
// golden dust particles
const DUST = 1000, dPos = new Float32Array(DUST * 3), dSeed = new Float32Array(DUST * 4);
for (let i = 0; i < DUST; i++) { dSeed.set([rnd(), rnd(), rnd(), rnd()], i * 4); }
const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); dustGeo.setAttribute('seed', new THREE.BufferAttribute(dSeed, 4));
const dustMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uInt: { value: 1 } },
  vertexShader: `attribute vec4 seed; uniform float uTime; varying float vA; varying float vS;
    void main(){ vec3 p=vec3(-2.9+5.8*seed.x, 2.8*seed.y, -2.9+4.6*seed.z);
      float t=uTime*(.04+.06*seed.w);
      p.x+=sin(t*6.+seed.y*30.)*.25; p.y=mod(p.y+t*.6,2.9); p.z+=cos(t*5.+seed.x*20.)*.2;
      vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
      float big=step(.93,seed.w); vS=big;
      gl_PointSize=(big>0.? 40.:14.*(.5+seed.z))*(1.6/-mv.z);
      vA=(.35+.65*abs(sin(uTime*(.6+seed.x*1.5)+seed.z*40.)))*(big>0.?.35:1.); }`,
  fragmentShader: `uniform float uInt; varying float vA; varying float vS;
    void main(){ float d=length(gl_PointCoord-.5)*2.; float a=vS>0.? smoothstep(1.,.6,d)*.6+smoothstep(.75,.7,d)*.15 : smoothstep(1.,0.,d); a=pow(a,1.6);
      gl_FragColor=vec4(vec3(1.,.76,.36)*a*vA*uInt*1.0,1.); }` });
const dust = new THREE.Points(dustGeo, dustMat); dust.frustumCulled = false; scene.add(dust);
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
function mood(a, b = a, k = 0) {
  const A = MOODS[a], B = MOODS[b];
  hemi.color.copy(_c1.set(A.hc)).lerp(_c2.set(B.hc), k); hemi.intensity = lerp(A.hi, B.hi, k);
  key.color.copy(_c1.set(A.kc)).lerp(_c2.set(B.kc), k); key.intensity = lerp(A.ki, B.ki, k);
  lamp.intensity = lerp(A.li, B.li, k); fill.intensity = lerp(A.fi, B.fi, k); renderer.toneMappingExposure = lerp(A.ex, B.ex, k);
  rayMat.uniforms.uInt.value = lerp(A.vr, B.vr, k); backLight.intensity = lerp(A.ri, B.ri, k); winSpot.intensity = 9 * lerp(A.vr, B.vr, k);
}

// ---------------- characters ----------------
const SKIN = 0xf2c6a0, GREY = new THREE.Color(0x6b6f78);
function makeChar(o) {
  const mats = { skin: M(SKIN, { roughness: .55 }), shirt: M(o.shirt, { roughness: .8 }), pants: M(o.pants, { roughness: .8 }), shoe: M(o.shoe || 0xf4f1ea, { roughness: .5 }), dark: M(0x1b1414, { roughness: .25 }), iris: M(o.iris || 0x4a2c1a, { roughness: .2 }) };
  const L1 = .17, L2 = .16;
  const root = new THREE.Group(), hip = new THREE.Group(); root.add(hip);
  const spine = new THREE.Group(); hip.add(spine);
  const pel = add(new THREE.SphereGeometry(.12, 20, 14), mats.pants, 0, 0, 0, hip); pel.scale.set(1.2, .72, .9);
  const torso = add(new THREE.CapsuleGeometry(.14, .14, 8, 20), mats.shirt, 0, .17, 0, spine); torso.scale.set(1.1, 1, .85);
  add(new THREE.TorusGeometry(.085, .02, 8, 20), mats.shirt, 0, .345, 0, spine).rotation.x = R; // collar
  const neck = new THREE.Group(); neck.position.y = .36; spine.add(neck);
  add(new THREE.CylinderGeometry(.05, .055, .06, 12), mats.skin, 0, .02, 0, neck);
  const head = new THREE.Group(); head.position.y = .27; neck.add(head);
  const skull = add(new THREE.SphereGeometry(.29, 40, 30), mats.skin, 0, 0, 0, head); skull.scale.set(1.04, .97, 1);
  [-1, 1].forEach(s2 => add(new THREE.SphereGeometry(.05, 12, 10), mats.skin, s2 * .295, -.02, 0, head).scale.set(.5, 1, .8)); // ears
  // face (designed at small scale, enlarged)
  const fg = new THREE.Group(); fg.scale.setScalar(1.9); head.add(fg);
  const fc = {}; const FZ = .143;
  fc.eyes = [-1, 1].map(s2 => { const e = add(new THREE.SphereGeometry(.034, 20, 16), mats.dark, s2 * .058, .012, FZ, fg); e.scale.set(.85, 1.1, .5); e.castShadow = false;
    const ir = new THREE.Mesh(new THREE.SphereGeometry(.024, 16, 12), mats.iris); ir.position.set(0, -.006, .022); e.add(ir);
    const h1 = new THREE.Mesh(new THREE.SphereGeometry(.0105, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); h1.position.set(.011, .014, .032); e.add(h1);
    const h2 = new THREE.Mesh(new THREE.SphereGeometry(.005, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); h2.position.set(-.01, -.012, .033); e.add(h2); return e; });
  fc.brows = [-1, 1].map(s2 => { const b2 = add(new THREE.CapsuleGeometry(.006, .036, 4, 8), mats.dark, s2 * .06, .075, .128, fg); b2.rotation.z = R; b2.castShadow = false; return b2; });
  const arc = new THREE.TorusGeometry(.026, .007, 6, 18, Math.PI);
  fc.smile = add(arc, mats.dark, 0, -.045, .136, fg); fc.smile.rotation.z = Math.PI; fc.smile.castShadow = false;
  fc.frown = add(arc, mats.dark, 0, -.078, .132, fg); fc.frown.castShadow = false;
  fc.o = add(new THREE.SphereGeometry(.018, 12, 10), M(0x7a2a2a, { roughness: .4 }), 0, -.062, .135, fg); fc.o.scale.set(1, 1.25, .45); fc.o.castShadow = false;
  fc.flat = add(new THREE.CapsuleGeometry(.005, .03, 4, 8), mats.dark, 0, -.06, .138, fg); fc.flat.rotation.z = R; fc.flat.castShadow = false;
  fc.tears = [-1, 1].map(s2 => { const t2 = add(new THREE.SphereGeometry(.014, 10, 8), new THREE.MeshStandardMaterial({ color: 0x8fd3ff, emissive: 0x3a8fd0, emissiveIntensity: .7, roughness: .1 }), s2 * .065, -.02, .14, fg); t2.castShadow = false; return t2; });
  fc.cheeks = [-1, 1].map(s2 => { const c2 = add(new THREE.SphereGeometry(.03, 14, 10), new THREE.MeshBasicMaterial({ color: 0xff7f8a, transparent: true, opacity: o.tudung ? .3 : .45 }), s2 * .096, -.04, .112, fg); c2.castShadow = false; c2.scale.set(1, .6, .35); return c2; });
  add(new THREE.SphereGeometry(.012, 10, 8), mats.skin, 0, -.018, .145, fg).castShadow = false; // nose
  // hair / tudung
  if (o.hair) { const hm = M(o.hair === 'girl' ? 0x3a2418 : 0x2a1a10, { roughness: .55 });
    const cap = add(new THREE.SphereGeometry(.305, 40, 20, 0, Math.PI * 2, 0, 1.35), hm, 0, .01, -.015, head); cap.rotation.x = -.55; cap.scale.set(1.04, 1, 1.02);
    [[-.13, .2], [0, .22], [.13, .2], [-.07, .23], [.07, .23]].forEach(([x, y], i) => { const tf = add(new THREE.SphereGeometry(.075, 14, 10), hm, x, y, .17, head); tf.scale.set(1.1, .6, .7); tf.rotation.z = x * 2; });
    if (o.hair === 'girl') { [-1, 1].forEach(s2 => { add(new THREE.SphereGeometry(.1, 18, 14), hm, s2 * .25, .2, -.06, head); add(new THREE.TorusGeometry(.05, .016, 8, 16), M(0xff5a8a), s2 * .21, .16, -.03, head).rotation.y = s2 * 1.1; }); }
    else { const tuft = add(new THREE.ConeGeometry(.04, .12, 10), hm, .02, .31, .02, head); tuft.rotation.z = -.5; } }
  if (o.tudung) { const tm = M(o.tudung, { roughness: .85, side: THREE.DoubleSide });
    add(new THREE.SphereGeometry(.318, 40, 24, R + .72, Math.PI * 2 - 1.44, 0, Math.PI * .8), tm, 0, 0, 0, head);
    add(new THREE.SphereGeometry(.322, 40, 10, 0, Math.PI * 2, 0, .74), tm, 0, 0, 0, head);
    add(new THREE.CylinderGeometry(.2, .3, .24, 32, 1, true), tm, 0, -.33, -.01, head);
    add(new THREE.TorusGeometry(.2, .012, 6, 40, 2.1), M(0xffffff, { roughness: .6 }), 0, .03, .19, head).rotation.set(0, 0, R - 1.05); }
  // limbs
  const limb = (par, x, y, l1, l2, r1, r2, m1, m2) => { const a2 = new THREE.Group(); a2.position.set(x, y, 0); par.add(a2); add(new THREE.CapsuleGeometry(r1, l1, 4, 12), m1, 0, -l1 / 2, 0, a2); const b2 = new THREE.Group(); b2.position.y = -l1; a2.add(b2); add(new THREE.CapsuleGeometry(r2, l2, 4, 12), m2, 0, -l2 / 2, 0, b2); const end = new THREE.Group(); end.position.y = -l2; b2.add(end); return { a: a2, b: b2, end }; };
  const la = limb(spine, -.17, .29, .14, .13, .048, .044, mats.shirt, mats.skin), ra = limb(spine, .17, .29, .14, .13, .048, .044, mats.shirt, mats.skin);
  [la, ra].forEach(A => add(new THREE.SphereGeometry(.058, 14, 10), mats.skin, 0, -.025, 0, A.end));
  const ll = limb(hip, -.07, -.03, L1, L2, .062, .058, mats.pants, mats.pants), rl = limb(hip, .07, -.03, L1, L2, .062, .058, mats.pants, mats.pants);
  [ll, rl].forEach(L => { add(RB(.13, .09, .22, .04), mats.shoe, 0, -.025, .045, L.end); });
  if (o.skirt) { add(new THREE.CylinderGeometry(.15, .21, .22, 28, 1, true), M(o.shirt, { roughness: .8, side: THREE.DoubleSide }), 0, -.05, 0, hip); }
  scene.add(root);
  return { root, hip, spine, neck, head, la, ra, ll, rl, mats, fc, L1, L2, bs: o.bs || 1, shirt0: new THREE.Color(o.shirt), tears: false };
}
const DEF = { lean: 0, side: 0, head: 0, look: 0, la: [0, .08, .15], ra: [0, .08, .15], ll: [0, 0], rl: [0, 0] };
function pose(f, o = {}) {
  const p = { ...DEF, ...o };
  const legH = v => f.L1 * Math.cos(v[0]) + f.L2 * Math.cos(v[0] - v[1]);
  f.hip.position.y = (p.hipY ?? (0.08 + Math.max(legH(p.ll), legH(p.rl)))) - (p.drop || 0);
  f.spine.rotation.set(p.lean, p.twist || 0, p.side); f.neck.rotation.set(p.head, p.look, 0);
  const arm = (A, v, s) => { A.a.rotation.set(-v[0], 0, s * v[1]); A.b.rotation.set(-v[2], 0, 0); };
  arm(f.la, p.la, -1); arm(f.ra, p.ra, 1);
  const leg = (L, v) => { L.a.rotation.set(-v[0], 0, 0); L.b.rotation.set(v[1], 0, 0); };
  leg(f.ll, p.ll); leg(f.rl, p.rl);
}
const walkP = (ph, amp = 1, extra = {}) => ({
  ll: [.42 * amp * Math.sin(ph), .12 + .55 * amp * Math.max(0, Math.sin(ph + 1.6))],
  rl: [-.42 * amp * Math.sin(ph), .12 + .55 * amp * Math.max(0, Math.sin(ph + 1.6 + Math.PI))],
  la: [-.35 * amp * Math.sin(ph), .08, .3], ra: [.35 * amp * Math.sin(ph), .08, .3], ...extra });
function mixP(a, b, k) { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[key] ?? DEF[key] ?? 0, y = b[key] ?? DEF[key] ?? 0; o[key] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], k)) : lerp(x, y, k); } if (a.hipY !== undefined && b.hipY !== undefined) o.hipY = lerp(a.hipY, b.hipY, k); else if (k < .5) { if (a.hipY !== undefined) o.hipY = a.hipY; else delete o.hipY; } else { if (b.hipY !== undefined) o.hipY = b.hipY; else delete o.hipY; } return o; }
function face(f, kind) {
  const c = f.fc; c.smile.visible = c.frown.visible = c.o.visible = c.flat.visible = false;
  let es = 1, by = .075, ang = 0; c.smile.scale.set(1, 1, 1); c.frown.scale.set(1, 1, 1); c.o.scale.set(1, 1.25, .45);
  switch (kind) {
    case 'happy': c.smile.visible = true; by = .085; break;
    case 'calm': c.smile.visible = true; c.smile.scale.set(.75, .55, 1); break;
    case 'shock': c.o.visible = true; es = 1.35; by = .1; ang = .25; break;
    case 'scared': c.o.visible = true; c.o.scale.set(.75, .9, .45); es = 1.25; by = .09; ang = .45; break;
    case 'sad': c.frown.visible = true; c.frown.scale.set(.8, .7, 1); ang = .45; break;
    case 'angry': c.frown.visible = true; c.frown.scale.set(.85, .55, 1); ang = -.5; es = .9; by = .068; break;
    default: c.flat.visible = true;
  }
  c.eyes.forEach(e => e.scale.set(.85 * es, 1.1 * es, .5));
  c.brows.forEach((b, i) => { b.position.y = by + .005; b.rotation.z = R + (i === 0 ? 1 : -1) * ang; });
  c.tears.forEach((t, i) => { t.visible = f.tears; if (f.tears) { const ph = (T * 1.4 + i * .5) % 1; t.position.y = -.01 - ph * .13; t.scale.setScalar(1 - ph * .4); } });
}
function shirtFade(f, k) { f.mats.shirt.color.copy(f.shirt0).lerp(GREY, k); }
function place(f, x, z, rotY, s = 1) { f.root.visible = true; f.root.position.set(x, 0, z); f.root.rotation.set(0, rotY, 0); f.root.scale.setScalar(s * f.bs); }

const childA = makeChar({ shirt: 0xffc83d, pants: 0x2f4f8f, hair: 'boy', bs: 1.1, shoe: 0xe8503a });
const childB = makeChar({ shirt: 0xffc83d, pants: 0x2f4f8f, hair: 'boy', bs: 1.1, shoe: 0xe8503a });
const mom = makeChar({ shirt: 0x6a5acd, pants: 0x5b4bbd, tudung: 0xf07c9a, skirt: true, bs: 1.15, shoe: 0x3a2a4a });
const adik = makeChar({ shirt: 0xff8fb1, pants: 0x5b7fc4, hair: 'girl', bs: 1.1, shoe: 0xffffff });
const CHARS = [childA, childB, mom, adik];
const rod = add(new THREE.CylinderGeometry(.012, .016, .8, 8), M(0x7a3b1d, { roughness: .6 }), 0, -.36, .02, mom.ra.end);

// poses
const P_GUILT = { lean: .12, head: .3, la: [1.25, .05, 2.0], ra: [1.25, .05, 2.0] };
const P_COWER = { lean: .45, head: .5, ll: [1.3, 2.2], rl: [1.1, 2.0], la: [2.5, .25, 1.9], ra: [2.5, .25, 1.9] };
const P_RAISE = { lean: -.08, ra: [2.9, .1, .35], la: [.35, .15, .4] }, P_HIT = { lean: .22, ra: [.6, .1, .1], la: [.25, .15, .3] };
const P_ANGRY = { lean: -.05, la: [.15, .45, 1.6], ra: [.15, .45, 1.6] };
const P_KNEEL = { lean: .12, ll: [-.2, 1.75], rl: [1.4, 1.55], ra: [1.2, .0, .3], la: [.25, .12, .4], head: .18 };
const P_PICK = { lean: .75, head: -.35, ll: [1.25, 2.05], rl: [1.05, 1.85], la: [1.05, .12, .3], ra: [1.05, .12, .3] };
const P_PUSH = { lean: .3, la: [1.45, .05, .05], ra: [1.45, .05, .05], ll: [.35, .2], rl: [-.3, .1] };
const P_SIT = { hipY: .52, lean: -.08, ll: [1.45, 1.45], rl: [1.45, 1.45], la: [.45, .1, .9], ra: [.45, .1, .9] };
const P_HOLDCUP = { ra: [1.0, .05, .9] };

// ---------------- props ----------------
const vaseG = new THREE.Group(); scene.add(vaseG);
const vaseMat = M(0xc8322a, { roughness: .3, emissive: 0x250303 });
const vprof = [[0, 0], [.07, 0], [.11, .06], [.12, .14], [.08, .24], [.055, .3], [.075, .34]].map(p => new THREE.Vector2(p[0], p[1]));
add(new THREE.LatheGeometry(vprof, 28), vaseMat, 0, 0, 0, vaseG);
add(new THREE.TorusGeometry(.105, .008, 6, 28), M(0xd4af37, { metalness: .7, roughness: .3 }), 0, .17, 0, vaseG).rotation.x = R;
const flowerCols = [0xffd23d, 0xff6fa3, 0xffffff];
const mkFlowers = (par) => flowerCols.map((c, i) => { const g = new THREE.Group(); par.add(g); add(new THREE.CylinderGeometry(.006, .006, .3, 6), M(0x3f8f4a), 0, .15, 0, g); add(new THREE.SphereGeometry(.035, 10, 8), M(c, { roughness: .6 }), 0, .3, 0, g); g.position.set((i - 1) * .025, .25, 0); g.rotation.z = (i - 1) * .35; return g; });
mkFlowers(vaseG);
const fallen = new THREE.Group(); scene.add(fallen); mkFlowers(fallen).forEach((g, i) => { g.position.set((i - 1) * .12, .02, (i - 1) * .06); g.rotation.set(R, 0, i * .9); });
fallen.position.set(1.15, 0, 0.1);
const VASE_HOME = new THREE.Vector3(0.95, .625, -.35), SH_C = new THREE.Vector3(1.12, 0, -.05);
const shards = [];
for (let i = 0; i < 13; i++) { const m = add(new THREE.TetrahedronGeometry(.04 + rnd() * .04), vaseMat, 0, 0, 0); const a = rnd() * 6.3, r = .12 + rnd() * .5;
  shards.push({ m, rest: new THREE.Vector3(SH_C.x + Math.cos(a) * r, .025, SH_C.z + Math.sin(a) * r * .8), rot: [rnd() * 6, rnd() * 6, rnd() * 6], home: new THREE.Vector3(VASE_HOME.x + (rnd() - .5) * .14, VASE_HOME.y + rnd() * .3, VASE_HOME.z + (rnd() - .5) * .14) }); }
const ball = add(new THREE.SphereGeometry(.1, 24, 16), M(0xffffff, { map: ballTex, roughness: .5 }), 0, 0, 0);
const cupG = new THREE.Group(); scene.add(cupG);
add(new THREE.CylinderGeometry(.045, .037, .1, 16), M(0xffffff, { roughness: .4 }), 0, .05, 0, cupG);
add(new THREE.TorusGeometry(.028, .007, 6, 12), M(0xffffff, { roughness: .4 }), .05, .05, 0, cupG);
const puddle = add(new THREE.CircleGeometry(.3, 28), M(0x9b6a3c, { roughness: .15 }), 0, .006, 0); puddle.rotation.x = -R; puddle.castShadow = false;
const sparks = []; for (let i = 0; i < 8; i++) { const s = add(new THREE.OctahedronGeometry(.025), new THREE.MeshBasicMaterial({ color: 0xffe27a }), 0, 0, 0); s.castShadow = false; sparks.push(s); }

function resetProps() {
  CHARS.forEach(f => { f.root.visible = false; f.tears = false; shirtFade(f, 0); });
  vaseG.visible = true; vaseG.position.copy(VASE_HOME); vaseG.rotation.set(0, 0, 0); vaseG.scale.setScalar(1);
  fallen.visible = false; shards.forEach(s => s.m.visible = false); ball.visible = false; cupG.visible = false; puddle.visible = false; rod.visible = false;
  sparks.forEach(s => s.visible = false); doorG.rotation.y = 0; rim.intensity = 0; shake = 0;
}
function brokenState() { vaseG.visible = false; fallen.visible = true; shards.forEach(s => { s.m.visible = true; s.m.position.copy(s.rest); s.m.rotation.set(...s.rot); }); }

// ---------------- camera ----------------
let shake = 0, T = 0;
function cam(px, py, pz, tx, ty, tz) { camera.position.set(px + Math.sin(T * 93) * shake + Math.sin(T * .31) * .06, py + Math.cos(T * 71) * shake + Math.sin(T * .23) * .025, pz + Math.sin(T * .19) * .08); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld(); }
const camL = (a, b, k) => cam(...a.map((v, i) => lerp(v, b[i], k)));

// ---------------- text (Poppins, auto-wrap, safe area) ----------------
const SAFE_W = 540;
function tokens(str) { const out = []; let acc = false; for (const para of str.split('\n')) { const line = []; for (const w of para.split(' ')) { if (!w) continue; const segs = []; let cur = ''; for (const ch of w) { if (ch === '*') { if (cur) segs.push({ s: cur, acc }); cur = ''; acc = !acc; } else cur += ch; } if (cur) segs.push({ s: cur, acc }); line.push({ segs }); } out.push(line); } return out; }
function layout(str, size, maxW, weight) {
  ui.font = `${weight} ${size}px Poppins`; const sp = ui.measureText(' ').width; const lines = [];
  for (const para of tokens(str)) { let cur = [], cw = 0; for (const tk of para) { tk.segs.forEach(g => g.w = ui.measureText(g.s).width); const tw = tk.segs.reduce((a, g) => a + g.w, 0); if (cur.length && cw + sp + tw > maxW) { lines.push({ toks: cur, w: cw }); cur = []; cw = 0; } cw += (cur.length ? sp : 0) + tw; cur.push({ ...tk, tw }); } if (cur.length) lines.push({ toks: cur, w: cw }); }
  return { lines, sp };
}
function textBlock(str, { y, size = 38, weight = 800, color = '#fff', acc = '#f5c86b', a = 1, bg = 'rgba(6,9,16,0.58)', maxW = SAFE_W, lh = 1.28, maxLines = 4, padX = 30, padY = 20 } = {}) {
  if (a <= 0.001) return;
  let L; for (; size > 18; size -= 2) { L = layout(str, size, maxW, weight); if (L.lines.length <= maxLines && Math.max(...L.lines.map(l => l.w)) <= maxW) break; }
  const lhp = size * lh, bh = L.lines.length * lhp, bw = Math.max(...L.lines.map(l => l.w));
  ui.save(); ui.globalAlpha = a;
  if (bg) { ui.fillStyle = bg; ui.shadowColor = 'rgba(0,0,0,.35)'; ui.shadowBlur = 18; ui.beginPath(); ui.roundRect(W / 2 - bw / 2 - padX, y - bh / 2 - padY, bw + padX * 2, bh + padY * 2, 18); ui.fill(); ui.shadowBlur = 0; ui.strokeStyle = 'rgba(245,200,107,0.35)'; ui.lineWidth = 1.5; ui.stroke(); }
  ui.font = `${weight} ${size}px Poppins`; ui.textBaseline = 'middle'; ui.textAlign = 'left';
  if (!bg) { ui.shadowColor = 'rgba(0,0,0,.8)'; ui.shadowBlur = 10; }
  L.lines.forEach((ln, i) => { let x = W / 2 - ln.w / 2; const yy = y - bh / 2 + lhp * (i + .5); ln.toks.forEach(tk => { tk.segs.forEach(g => { ui.fillStyle = g.acc ? acc : color; ui.fillText(g.s, x, yy); x += g.w; }); x += L.sp; }); });
  ui.restore();
}
function pillLabel(str, y, bg, a, size = 26) { if (a <= 0) return; ui.save(); ui.globalAlpha = a; ui.font = `800 ${size}px Poppins`; const w = ui.measureText(str).width + 44; ui.fillStyle = bg; ui.beginPath(); ui.roundRect(W / 2 - w / 2, y - size * .95, w, size * 1.9, size * .95); ui.fill(); ui.fillStyle = '#fff'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(str, W / 2, y + 1); ui.restore(); }
function fade(a, col = '0,0,0') { if (a <= 0) return; ui.fillStyle = `rgba(${col},${a})`; ui.fillRect(0, 0, W, H); }
const header = a => pillLabel('ROTAN vs BIMBINGAN', 92, 'rgba(12,12,20,0.75)', a, 24);
const labelA = a => pillLabel('A · ROTAN', 160, '#c0392b', a, 25), labelB = a => pillLabel('B · BIMBINGAN', 160, '#138a72', a, 25);
const CAP_Y = 905;
const caption = (s, t, a, b, acc = '#ffd84d') => textBlock(s, { y: CAP_Y, a: fio(t, a, b), acc });
function yearsCard(t) { fade(1 - prog(t, .45, .5)); textBlock('Beberapa tahun kemudian…', { y: H / 2, size: 36, weight: 600, bg: null, a: fio(t, 0, 1.05, .25) }); }

// ---------------- scenes ----------------
function sHook(t) {
  mood('warm');
  const C = childA; place(C, -.15, .3, dirY(1.1, -.65), .6);
  // kick then react
  if (t < .15) pose(C, { rl: [-.6, .5], la: [.4, .3, .3], ra: [-.3, .3, .3], lean: .1 });
  else if (t < .5) pose(C, mixP({ rl: [-.6, .5], la: [.4, .3, .3], ra: [-.3, .3, .3] }, { rl: [1.1, .1], la: [-.5, .4, .3], ra: [.6, .4, .3], lean: -.1 }, clamp((t - .15) / .2)));
  else if (t < 1.6) pose(C, mixP({ rl: [1.1, .1], la: [-.5, .4, .3], ra: [.6, .4, .3], lean: -.1 }, { la: [2.6, .3, .3], ra: [2.6, .3, .3] }, prog(t, .6, .5)));
  else pose(C, mixP({ la: [2.6, .3, .3], ra: [2.6, .3, .3] }, P_GUILT, prog(t, 1.9, .4)));
  face(C, t < 1.6 ? 'happy' : 'shock');
  // ball flight (slow-mo feel near impact)
  ball.visible = true;
  const A = new THREE.Vector3(-.02, .1, .25), B = new THREE.Vector3(.93, .78, -.33);
  if (t < .15) ball.position.copy(A);
  else if (t < 1.6) { const u = clamp((t - .15) / 1.45); const uu = 1 - Math.pow(1 - u, 1.6); ball.position.lerpVectors(A, B, uu); ball.position.y += Math.sin(Math.PI * uu) * .45; ball.rotation.set(uu * 20, uu * 8, 0); }
  else { const u = clamp((t - 1.6) / .9); ball.position.set(lerp(B.x, 1.7, u), Math.abs(Math.cos(u * 7)) * .55 * (1 - u) + .1, lerp(B.z, .7, u)); ball.rotation.set(20 + u * 8, 8, 0); }
  // vase
  if (t >= 1.6 && t < 2.0) { const k = (t - 1.6) / .4; vaseG.position.set(VASE_HOME.x + .2 * k, VASE_HOME.y * (1 - k * k), VASE_HOME.z + .25 * k); vaseG.rotation.set(.3 * k, 0, -1.5 * k); }
  else if (t >= 2.0) { vaseG.visible = false; fallen.visible = true; const k = clamp((t - 2.0) / .5);
    shards.forEach(s => { s.m.visible = true; s.m.position.lerpVectors(SH_C, s.rest, ease(k)); s.m.position.y = .025 + Math.sin(Math.PI * k) * .22; s.m.rotation.set(...s.rot.map(r => r * k * 2)); }); }
  shake = t > 2.0 && t < 2.35 ? .025 : 0;
  if (t < 1.6) camL([-.15, .75, 2.2, -.1, .45, -.1], [.2, 1.0, 2.9, .3, .55, -.2], prog(t, .1, 1.5));
  else camL([.2, 1.0, 2.9, .3, .55, -.2], [.2, 1.3, 3.6, .2, .62, -.3], prog(t, 1.9, 1.5));
  // hook text
  textBlock('Anak anda main bola dalam rumah…', { y: 250, size: 40, a: fio(t, .1, 1.95, .25) });
  textBlock('…dan terkena pasu *kesayangan* anda. 😱', { y: 250, size: 40, a: fio(t, 2.0, 4.6, .25), acc: '#ff7a6b' });
  textBlock('Apa reaksi *pertama* anda?', { y: CAP_Y, size: 42, a: fio(t, 2.8, 4.6, .3) });
}
function sEnter(t) {
  mood('warm', 'tense', prog(t, .5, 2)); brokenState();
  place(childA, .45, -.05, dirY(-1, .25 + .35 * prog(t, .6, .6)), .6); pose(childA, P_GUILT); face(childA, t < .9 ? 'shock' : 'scared');
  const wx = lerp(-2.9, -.28, prog(t, 0, 1.7)); place(mom, wx, .02, R - .5 * prog(t, 1.5, .5), 1);
  pose(mom, t < 1.7 ? walkP(t * 6.5, .9) : mixP(walkP(1.7 * 6.5, .9), P_ANGRY, prog(t, 1.7, .4))); face(mom, t < .9 ? 'shock' : 'angry');
  camL([.2, 1.3, 3.6, .2, .62, -.3], [.3, 1.35, 3.4, .0, .75, -.2], prog(t, 0, 1.6));
  header(clamp(t / .4)); caption('Dua reaksi. *Dua masa depan.*', t, .8, 2.95);
}
function sA1(t) {
  mood('tense', 'cold', prog(t, 2, 1.5)); brokenState(); rod.visible = true;
  rim.intensity = t > 1.8 ? 30 * Math.exp(-(t - 2) * 2) : 0; rim.target.position.set(.4, .5, 0);
  place(childA, .45, -.05, -R + .5, .6); place(mom, -.28, .02, R - .5, 1); face(mom, 'angry');
  const th = 2.0;
  if (t < 1.2) pose(mom, mixP(P_ANGRY, P_RAISE, prog(t, .25, .8))); else if (t < th) pose(mom, P_RAISE); else pose(mom, mixP(P_RAISE, P_HIT, clamp((t - th) / .15)));
  pose(childA, mixP(P_GUILT, P_COWER, prog(t, 1.0, .5)));
  childA.tears = t > 2.15; face(childA, t < 2.1 ? 'scared' : 'sad'); shirtFade(childA, prog(t, 2.1, 1.5) * .3);
  shake = t > th && t < th + .3 ? .05 * (1 - (t - th) / .3) : 0;
  camL([1.35, .8, 2.7, .05, .85, -.1], [1.25, .78, 2.55, .05, .85, -.1], t / 4);
  header(1); labelA(fio(t, 0, 4.2, .3));
  fade(t > th ? .42 * Math.exp(-(t - th) * 6) : 0, '255,70,50');
  caption('Dia berhenti… kerana *TAKUT*, bukan kerana *FAHAM*.', t, 2.35, 4.0, '#ff8a7a');
}
function spillScene(t, teen, kind) { // shared layout for years-later scenes
  place(teen, .35, -.3, -R + .45, .86);
  const tw = clamp((t - .6) / .9); place(adik, lerp(-1.25, -.4, tw), -.3, R - .45, .52);
  const trip = 1.6;
  if (t < trip) { pose(adik, mixP(walkP(t * 7, .8), P_HOLDCUP, 1)); cupG.visible = true; cupG.position.copy(adik.ra.end.getWorldPosition(new THREE.Vector3())).add(new THREE.Vector3(0, -.05, .03)); cupG.rotation.set(0, 0, 0); face(adik, 'happy'); }
  else { const k = clamp((t - trip) / .35); cupG.visible = true; cupG.position.set(lerp(-.2, .12, k), Math.max(0, .45 * (1 - k) + Math.sin(k * Math.PI) * .15), -.25); cupG.rotation.set(0, 0, -R * 1.2 * k);
    puddle.visible = true; puddle.position.set(.12, .006, -.25); puddle.scale.setScalar(.15 + .85 * prog(t, trip + .2, .5)); }
  return trip;
}
function sA2(t) {
  mood('cold'); resetLookTV();
  const trip = spillScene(t, childA); shirtFade(childA, .65);
  const tp = 2.3;
  if (t < 1.9) { pose(childA, { la: [.4, .1, 1.4], ra: [.9, .1, 1.6], head: .45 }); face(childA, 'neutral'); }
  else if (t < tp) { pose(childA, mixP({ la: [.4, .1, 1.4], ra: [.9, .1, 1.6], head: .45 }, P_ANGRY, prog(t, 1.9, .25))); face(childA, 'angry'); }
  else { pose(childA, mixP(P_ANGRY, P_PUSH, clamp((t - tp) / .15))); face(childA, 'angry'); }
  if (t >= trip) { const fk = prog(t, tp + .05, .45); adik.root.rotation.z = fk * 1.35; adik.root.position.x = -.4 - fk * .12;
    pose(adik, mixP({ lean: -.1, la: [.8, .3, .4], ra: [.8, .3, .4] }, { la: [2.2, .5, .4], ra: [2.2, .5, .4], head: -.35 }, fk)); adik.tears = t > tp + .4; face(adik, t < tp ? 'shock' : (t < tp + .4 ? 'scared' : 'sad')); }
  shake = t > tp && t < tp + .25 ? .03 : 0;
  cam(-.05, 1.1, 3.35, -.05, .6, -.3);
  header(1); labelA(1); caption('Dia belajar: *yang kuat boleh menyakiti.*', t, 2.45, 3.5, '#ff8a7a');
  yearsCard(t);
}
function resetLookTV() { }
function sA3(t) {
  mood('cold'); shirtFade(childA, .7);
  const T1 = 1.4, T2 = 1.9, T3 = 2.8;
  let x, z;
  if (t < T1) { const k = prog(t, 0, T1); x = lerp(.35, 1.95, k); z = lerp(-.4, -2.55, k); place(childA, x, z, dirY(1.6, -2.15), .86); pose(childA, walkP(t * 6.5, .75, { head: .35 })); }
  else if (t < T2) { place(childA, 1.95, -2.55, Math.PI, .86); pose(childA, { ra: [1.1, .1, .3], head: .3 }); }
  else { const k = clamp((t - T2) / (T3 - T2)); z = lerp(-2.55, -3.7, k); place(childA, 1.95, z, Math.PI, .86); pose(childA, walkP(t * 6.5, .75, { head: .3 })); if (z < -3.3) childA.root.visible = false; }
  face(childA, 'angry');
  const open = t < T1 + .1 ? 0 : t < 3.0 ? prog(t, T1 + .1, .4) : 1 - clamp((t - 3.0) / .12);
  doorG.rotation.y = -1.3 * open;
  shake = t > 3.12 && t < 3.4 ? .03 : 0;
  place(mom, -.55, -.5, dirY(2.4, -2.0), 1); pose(mom, { la: [.9, .15, .3], head: .1, lean: .05 }); face(mom, 'sad');
  cam(-.35, 1.5, 3.3, .75, 1.0, -1.9);
  header(1); labelA(1); caption('Hubungan semakin *JAUH*.', t, 1.0, 3.75, '#ff8a7a');
  fade(prog(t, 3.65, .35), '255,255,255');
}
function sRewind(t) { // 0..0.6
  mood('warm'); brokenState();
  place(childA, .45, -.05, -R + .5, .6); pose(childA, P_GUILT); face(childA, 'scared');
  place(mom, -.28, .02, R - .5, 1); pose(mom, {}); face(mom, 'neutral');
  cam(.3 + Math.sin(t * 60) * .05, 1.35, 3.4, .0, .75, -.2);
  fade(.85 - t, '255,255,255');
  ui.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < H; y += 6) ui.fillRect(0, y, W, 2);
  textBlock('⏪  ULANG SEMULA…', { y: H / 2, size: 46, bg: 'rgba(12,12,20,0.8)', a: 1 });
}
function sB1(t) {
  mood('warm', 'golden', prog(t, .5, 2.5)); brokenState();
  place(childB, .45, -.05, -R + .5, .6); place(mom, -.18, .02, R - .5, 1);
  pose(mom, mixP({}, P_KNEEL, prog(t, .3, .9))); face(mom, t < .8 ? 'neutral' : 'calm');
  pose(childB, mixP(P_GUILT, { head: -.15, la: [.2, .1, .3], ra: [.2, .1, .3] }, prog(t, 1.4, .8)));
  face(childB, t < 1.3 ? 'scared' : t < 2.6 ? 'sad' : 'calm');
  camL([1.05, .95, 2.65, .1, .62, -.15], [.95, .9, 2.45, .1, .6, -.15], t / 3.9);
  header(1); labelB(fio(t, 0, 4.2, .3));
  caption('Tarik nafas. *Turun ke paras anak.*', t, 1.0, 3.75, '#7dffd6');
}
function sB2(t) {
  mood('golden');
  place(mom, .45, .0, dirY(.7, .55), 1); place(childB, 1.7, .2, dirY(-.6, .2), .6);
  const pk = prog(t, 0, .6); pose(mom, mixP(P_KNEEL, P_PICK, pk)); pose(childB, mixP({}, P_PICK, pk));
  const k = prog(t, .8, 1.4);
  fallen.visible = k < 1; vaseG.visible = k >= 1;
  if (k < 1) shards.forEach(s => { s.m.visible = true; s.m.position.lerpVectors(s.rest, s.home, k); s.m.position.y += Math.sin(Math.PI * k) * .3; s.m.rotation.set(...s.rot.map(r => r * (1 - k))); });
  else { vaseG.scale.setScalar(1 + .25 * Math.exp(-(t - 2.2) * 6)); const sk = clamp((t - 2.2) / .8); sparks.forEach((s, i) => { s.visible = sk < 1; const a = i / sparks.length * 6.3 + t; s.position.set(VASE_HOME.x + Math.cos(a) * (.1 + sk * .3), VASE_HOME.y + .2 + Math.sin(a * 1.3) * .15 + sk * .1, VASE_HOME.z + Math.sin(a) * (.1 + sk * .3)); s.scale.setScalar(1 - sk); s.rotation.set(t * 4, t * 3, 0); }); }
  face(mom, t < 2.2 ? 'calm' : 'happy'); face(childB, t < 2.2 ? 'calm' : 'happy');
  cam(1.05, 1.4, 3.3, 1.05, .5, -.3);
  header(1); labelB(1); caption('Betulkan kesilapan *BERSAMA*.', t, .4, 3.45, '#7dffd6');
}
function sB3(t) {
  mood('golden'); const trip = spillScene(t, childB);
  if (t < 1.9) { pose(childB, { la: [.4, .1, 1.4], ra: [.9, .1, 1.6], head: .45 }); face(childB, t < trip ? 'neutral' : 'shock'); }
  else if (t < 2.8) { pose(childB, mixP({}, P_PICK, prog(t, 1.9, .5))); face(childB, 'calm'); if (t > 2.35) { cupG.position.set(.12, .02 + prog(t, 2.35, .4) * .2, -.25); cupG.rotation.set(0, 0, -R * 1.2 * (1 - prog(t, 2.35, .4))); } }
  else { pose(childB, mixP(P_PICK, { ra: [2.1, .1, .6], lean: .15, head: .25 }, prog(t, 2.8, .4))); face(childB, 'happy'); cupG.position.set(.2, .02, -.18); cupG.rotation.set(0, 0, 0); }
  if (t >= trip) { pose(adik, { lean: .1, la: [.5, .2, .4], ra: [.5, .2, .4], head: t < 2.9 ? .3 : -.1 }); face(adik, t < 1.8 ? 'shock' : t < 2.9 ? 'sad' : 'happy'); }
  cam(-.05, 1.1, 3.35, -.05, .6, -.3);
  header(1); labelB(1); caption('Dia belajar: *tanggungjawab & empati.*', t, 2.0, 3.95, '#7dffd6');
  yearsCard(t);
}
function sB4(t) {
  mood('golden');
  place(mom, -1.45, -2.28, 0, 1); pose(mom, { ...P_SIT, ra: [.9, .95, .7], twist: .1 }); face(mom, 'happy');
  place(childB, -.65, -2.28, 0, .86); pose(childB, { ...P_SIT, hipY: .63, head: -.05, twist: -.1 }); face(childB, 'happy');
  place(adik, -.5, -1.55, dirY(-.3, -1), .52); pose(adik, { la: [1.2, .3, .3], ra: [1.4, .3, .3] }); face(adik, 'happy');
  camL([-.85, 1.2, 1.1, -1.0, .75, -2.3], [-.9, 1.15, .9, -1.0, .78, -2.3], t / 3);
  header(1); labelB(1); caption('Hubungan semakin *RAPAT*.', t, .3, 2.95, '#7dffd6');
}
function sEnd(t) {
  sB4(3);
  const k = prog(t, 0, 10); cam(-.9, lerp(1.15, 1.3, k), lerp(.9, 1.6, k), -1.0, .8, -2.3);
  ui.clearRect(0, 0, W, H); grade(); header(1);
  const ea = fio(t, .2, 5.2, .4);
  if (ea > 0) { fade(.72 * ea);
    textBlock('📚 *APA KATA KAJIAN?*', { y: 470, size: 34, bg: null, a: ea });
    textBlock('Ulasan *69 kajian longitudinal* mendapati hukuman fizikal meramal *LEBIH BANYAK* masalah tingkah laku, bukan kurang.', { y: 640, size: 36, weight: 600, a: ea, acc: '#ffd84d', maxLines: 6 });
    textBlock('Heilmann et al. (2021) · The Lancet', { y: 830, size: 22, weight: 600, bg: null, color: '#c9c9d6', a: ea }); }
  const fa = fio(t, 5.4, 10.6, .4);
  if (fa > 0) { fade(.75 * fa);
    textBlock('Disiplin itu *MENGAJAR*,\nbukan menyakiti.', { y: 560, size: 50, bg: null, a: fa, acc: '#7dffd6' });
    textBlock('Anda pilih *A* atau *B*? Komen 👇', { y: 760, size: 34, a: fio(t, 6.0, 10.6, .4) });
    textBlock('Follow untuk tips psikologi kanak-kanak 🧠', { y: 880, size: 26, weight: 600, bg: null, color: '#ffd84d', a: fio(t, 6.6, 10.6, .4) }); }
}

const TL = [[0, 4.6, sHook], [4.6, 7.5, sEnter], [7.5, 11.5, sA1], [11.5, 15, sA2], [15, 19, sA3], [19, 19.6, sRewind],
  [19.6, 23.5, sB1], [23.5, 27, sB2], [27, 31, sB3], [31, 34, sB4], [34, 44, sEnd]];
window.TOTAL = TOTAL;
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .5, .5, .86));
composer.addPass(new OutputPass());
const grains = [0, 1, 2, 3].map(() => { const c = document.createElement('canvas'); c.width = 360; c.height = 640; const g = c.getContext('2d'); const im = g.createImageData(360, 640); for (let i = 0; i < im.data.length; i += 4) { const v = rnd() * 255 | 0; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); return c; });
function grade() { const v = ui.createRadialGradient(W / 2, H * .46, H * .22, W / 2, H * .5, H * .72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.62)'); ui.fillStyle = v; ui.fillRect(0, 0, W, H);
  ui.save(); ui.globalAlpha = .06; ui.globalCompositeOperation = 'overlay'; ui.drawImage(grains[Math.floor(T * 24) % 4], 0, 0, W, H); ui.restore(); }
window.render = function (t) {
  T = t; resetProps(); ui.clearRect(0, 0, W, H); grade(); rayMat.uniforms.uTime.value = t; dustMat.uniforms.uTime.value = t;
  for (const [a, b, fn] of TL) if (t >= a && t < b) { fn(t - a); break; }
  composer.render();
};
document.fonts.load('800 40px Poppins').then(() => document.fonts.load('600 40px Poppins')).then(() => { render(0); window.READY = true; });
window.__dolly = (k, dy = 0) => { const d = new THREE.Vector3(); camera.getWorldDirection(d); camera.position.addScaledVector(d, -k); camera.position.y += dy; camera.updateMatrixWorld(); composer.render(); };
