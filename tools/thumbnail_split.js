// Split-screen TikTok cover (1080x1920): top image = bad choice, bottom = good choice, title in the middle.
// usage: node tools/thumbnail_split.js <topImg.png> <bottomImg.png> <out.png> "<WORD A>" "<WORD B>"
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [imgA, imgB, OUTP, WA = 'ROTAN', WB = 'BIMBINGAN'] = process.argv.slice(2);
const FONTS = path.join(__dirname, '..', 'fonts');
const b64 = f => fs.readFileSync(f).toString('base64');
const html = `<html><head><style>
@font-face{font-family:P;font-weight:800;src:url(data:font/woff2;base64,${b64(FONTS + '/Poppins-800.woff2')})}
@font-face{font-family:P;font-weight:600;src:url(data:font/woff2;base64,${b64(FONTS + '/Poppins-600.woff2')})}
body{margin:0}</style></head><body><canvas id=c width=1080 height=1920></canvas>
<img id=a src="data:image/png;base64,${b64(imgA)}"><img id=b src="data:image/png;base64,${b64(imgB)}">
<script>
async function go(){ await document.fonts.load('800 50px P'); await document.fonts.load('600 50px P');
const c=document.getElementById('c'),g=c.getContext('2d'),A=document.getElementById('a'),B=document.getElementById('b');
const W=1080,H=1920,mid=1000,tilt=70;
// A top (clip polygon)
g.save();g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.lineTo(W,mid-tilt);g.lineTo(0,mid+tilt);g.closePath();g.clip();
g.drawImage(A,0,330,720,800,0,0,1080,1200); g.fillStyle='rgba(120,0,0,0.25)';g.fillRect(0,0,W,H);g.restore();
// B bottom
g.save();g.beginPath();g.moveTo(0,mid+tilt);g.lineTo(W,mid-tilt);g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.clip();
g.drawImage(B,0,60,720,1100,0,930,1080,1650);g.fillStyle='rgba(255,190,90,0.08)';g.fillRect(0,0,W,H);g.restore();
// vignette top/bottom for text
let gr=g.createLinearGradient(0,0,0,300);gr.addColorStop(0,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,300);
gr=g.createLinearGradient(0,H-560,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.9)');g.fillStyle=gr;g.fillRect(0,H-560,W,560);
// split line glow
g.save();g.shadowColor='#f5c86b';g.shadowBlur=30;g.strokeStyle='#ffe2a0';g.lineWidth=8;g.beginPath();g.moveTo(-10,mid+tilt+2);g.lineTo(W+10,mid-tilt-2);g.stroke();g.restore();
function txt(s,x,y,size,col,w=800,align='center',stroke=10){g.font=w+' '+size+'px P';g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';g.strokeStyle='rgba(0,0,0,.85)';g.lineWidth=stroke;g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y);}
function pill(s,x,y,bg,size=46){g.font='800 '+size+'px P';const w=g.measureText(s).width+64,h=size*1.7;g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=20;g.fillStyle=bg;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,h/2);g.fill();g.restore();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y+2);}
// main title only
{const bg=g.createLinearGradient(0,mid-300,0,mid+300);bg.addColorStop(0,'rgba(0,0,0,0)');bg.addColorStop(.3,'rgba(0,0,0,.45)');bg.addColorStop(.7,'rgba(0,0,0,.45)');bg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=bg;g.fillRect(0,mid-300,W,600);}
txt('${WA}',W/2,mid-120,150,'#ff6b5b',800,'center',16);
txt('vs',W/2,mid+10,80,'#f5c86b',800,'center',12);
txt('${WB}',W/2,mid+130,138,'#6fffd2',800,'center',16);
window.DONE=true;}
window.onload=go;</script></body></html>`;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html); await p.waitForFunction(() => window.DONE === true);
  await (await p.$('#c')).screenshot({ path: OUTP }); await b.close(); })();
