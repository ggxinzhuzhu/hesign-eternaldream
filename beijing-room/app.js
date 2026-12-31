// 北京小屋。坐标（米）：x 从窗墙往里，y 从床头墙往书桌那面墙，z 向上。three 里是 (x, z, -y)。
import * as T from 'three';
import {OrbitControls} from './lib/controls/OrbitControls.js';
import {EffectComposer} from './lib/postprocessing/EffectComposer.js';
import {RenderPass} from './lib/postprocessing/RenderPass.js';
import {GTAOPass} from './lib/postprocessing/GTAOPass.js';
import {OutputPass} from './lib/postprocessing/OutputPass.js';
import {RoomEnvironment} from './lib/environments/RoomEnvironment.js';
import {catRoom, CAT_INFO} from './catroom.js';

const $ = i => document.getElementById(i), D = Math.PI / 180, V = (x, y, z) => new T.Vector3(x, z, -y);
const coarse = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const L = 4.72, W = 3.5, H = 2.97, ZG = 2.866, CV = .143;            // 长、宽、层高；墙面到 ZG，往上是弧形顶角
const WIN = [.37, 1.56, .95, 2.58], BD = [2.06, 3.22, 2.58], RD = [3.767, 4.598, 2.06], REC = .24; // 窗 y0 y1 z0 z1；阳台门 y0 y1 高；房门 x0 x1 高；洞口深
let seed = 11; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, pick = a => a[Math.floor(R() * a.length)];

/* ---------- 场景 ---------- */
const box = $('v'), ren = new T.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false; ren.toneMapping = T.NeutralToneMapping; box.append(ren.domElement);
const GREY = () => new T.Color().setRGB(...Array(3).fill(.8169 / ren.toneMappingExposure)); // 反算色调映射，显示出来是准确的 #e4e4e4
const sc = new T.Scene, cam = new T.PerspectiveCamera(50, 1, .03, 80); sc.environment = new T.PMREMGenerator(ren).fromScene(new RoomEnvironment, .04).texture;
const M = {}, items = [];
const mat = (n, c, r = .7, o = {}) => { M[n] = new T.MeshStandardMaterial({color: c, roughness: r, envMapIntensity: .3, ...o}); M[n].name = n; return M[n]; };
const add = (g, geo, m, cast = true) => { if (!M[m]) throw Error('缺少材质 ' + m); const o = new T.Mesh(geo, M[m]); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; };
// side：贴在哪面墙上（俯瞰时那面墙朝外就一起收起来）；top：掀屋顶时收起
const reg = (name, size, ev, note, o = {}) => { const g = new T.Group; g.userData = {name, size, ev, note, ...o}; sc.add(g); items.push(g); return g; };
const at = (g, x, y, a = 0, z = 0) => { g.position.copy(V(x, y, z)); g.rotation.y = a * D; return g; };
function quad(g, a, b, c, d, m, face, uv = [0, 0, 1, 0, 1, 1, 0, 1]) { // face：这个面朝向的点
  const n = V(...b).sub(V(...a)).cross(V(...c).sub(V(...a))); if (n.dot(V(...face).sub(V(...a))) < 0) { [b, d] = [d, b]; uv = [...uv.slice(0, 2), ...uv.slice(6, 8), ...uv.slice(4, 6), ...uv.slice(2, 4)]; }
  const q = new T.BufferGeometry().setFromPoints([a, b, c, d].map(p => V(...p))); q.setIndex([0, 1, 2, 0, 2, 3]); q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); q.computeVertexNormals(); return add(g, q, m);
}
const bx = (g, x0, x1, y0, y1, z0, z1, m) => { const o = add(g, new T.BoxGeometry(x1 - x0, z1 - z0, y1 - y0), m); o.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); return o; };

/* ---------- 贴图 ---------- */
function tex(w, h, draw, rx = 0, ry = 0) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); } return t; }
// 旧木头：深浅年轮、裂缝和节疤。up=1 时木纹竖向
const wood = (a, dark, light, up, rx, ry, k = 1) => tex(1024, 1024, (g, w, h) => {
  if (up) { g.translate(0, h); g.rotate(-Math.PI / 2); } g.fillStyle = a; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) { const y = R() * h, d = R() * 26 - 13; g.strokeStyle = R() < .6 ? dark : light; g.globalAlpha = (.04 + R() * .11) * k; g.lineWidth = 1 + R() * 9; g.beginPath(); g.moveTo(-9, y); g.bezierCurveTo(w * .3, y + d, w * .7, y - d, w + 9, y); g.stroke(); }
  for (let i = 0; i < 26; i++) { const x = R() * w, y = R() * h, l = 120 + R() * 420; g.strokeStyle = '#1c120a'; g.globalAlpha = (.25 + R() * .4) * k; g.lineWidth = 1 + R() * 2.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * .5, y + R() * 8 - 4); g.lineTo(x + l, y + R() * 8 - 4); g.stroke(); }
  for (let i = 0; i < 9; i++) { const x = R() * w, y = R() * h, r = 6 + R() * 12; for (let j = 5; j; j--) { g.globalAlpha = .16 * k; g.fillStyle = dark; g.beginPath(); g.ellipse(x, y, r * j * .42, r * j * .24, 0, 0, 7); g.fill(); } }
}, rx, ry);
const smooth = (P, s) => { let i = 0; while (i < P.length - 2 && s > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]], p = P[i - 1] || a, q = P[i + 2] || b, t = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))), t2 = t * t, t3 = t2 * t, k = b[0] - a[0], m0 = (b[1] - p[1]) / (b[0] - p[0]) * k, m1 = (q[1] - a[1]) / (q[0] - a[0]) * k; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * m1; };
const speck = (g, w, h, n, cs, a, l = 3, t = 1) => { for (let i = 0; i < n; i++) { g.globalAlpha = a * (.4 + R() * .6); g.fillStyle = pick(cs); R() < .5 ? g.fillRect(R() * w, R() * h, l * (.5 + R()), t) : g.fillRect(R() * w, R() * h, t, l * (.5 + R())); } g.globalAlpha = 1; };
// 复合地板：每排约 19.5 厘米宽，排里再分三条拼花；接缝位置从照片量出，木纹是随机的
function floorTex() {
  const s = 400, w = L * s | 0, h = W * s | 0; return tex(w, h, g => {
    g.fillStyle = '#c8954f'; g.fillRect(0, 0, w, h); const bw = .195, cs = ['#cf9d58', '#c99450', '#d3a463', '#c48c49', '#cc9853', '#d0a05f'];
    for (let r = -20; r < 6; r++) { const x0 = 3.72 + r * bw; if (x0 + bw < 0 || x0 > L) continue;
      for (let k = 0; k < 3; k++) { const a = (x0 + k * bw / 3) * s, b = bw / 3 * s; let y = -R() * .5; while (y < W) { const l = .28 + R() * .42; g.globalAlpha = .75; g.fillStyle = pick(cs); g.fillRect(a, y * s, b + .6, l * s); g.save(); g.beginPath(); g.rect(a, y * s, b, l * s); g.clip(); for (let i = 0; i < 15; i++) { const p = a + R() * b, d = R() * 8 - 4; g.globalAlpha = .06 + R() * .14; g.strokeStyle = R() < .6 ? '#8f5c26' : '#e8c48c'; g.lineWidth = .6 + R() * 2.4; g.beginPath(); g.moveTo(p, y * s); g.bezierCurveTo(p + d, (y + l * .3) * s, p - d, (y + l * .7) * s, p, (y + l) * s); g.stroke(); } g.restore(); g.globalAlpha = .16; g.fillStyle = '#6e4517'; g.fillRect(a, y * s, b, 1); y += l; } }
      g.globalAlpha = .35; g.fillStyle = '#6b4216'; g.fillRect(x0 * s, 0, 1.2, h); g.globalAlpha = .75; g.fillStyle = '#4b2e10'; for (const y of r % 2 ? [.57, 2.07] : [1.33, 2.83]) g.fillRect(x0 * s, h - y * s, bw * s, 1.8); }
  });
}
const duvetT = () => tex(1024, 1024, (g, w, h) => { g.fillStyle = '#a59ca6'; g.fillRect(0, 0, w, h); speck(g, w, h, 15000, ['#e2dce0', '#d5ccd4', '#f0ebec'], .6, 22, 1.8); speck(g, w, h, 11000, ['#6f6480', '#7f7590', '#5d5472'], .5, 18, 1.5); }, 1.5, 2.4);
const curtT = () => tex(512, 512, (g, w, h) => { g.fillStyle = '#7d7a83'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, ['#85838d', '#5d5b64', '#94929b'], .4, 5, 1.4); }, 2, 4);
const knit = (cs, rx, ry) => tex(256, 256, (g, w, h) => { const n = 32, k = w / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = typeof cs === 'function' ? cs(j / n) : pick(cs); g.fillStyle = '#15151a'; g.fillRect(i * k, j * k, k, k); g.fillStyle = c; g.beginPath(); g.ellipse(i * k + k * .3, j * k + k / 2, k * .24, k * .5, -.45, 0, 7); g.ellipse(i * k + k * .72, j * k + k / 2, k * .24, k * .5, .45, 0, 7); g.fill(); } }, rx, ry);
// 白枕套上的深蓝粗线叶子
const leafPillow = () => tex(1024, 640, (g, w, h) => {
  g.fillStyle = '#eceef2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1d2a5c'; g.lineCap = 'round'; const q = (a, b, c, d, e, f, l) => { g.lineWidth = l; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); };
  for (const [x, y, a, n, l] of [[90, 600, -1.15, 5, 420], [380, 640, -1.5, 5, 460], [650, 620, -1.0, 5, 470], [980, 560, -2.2, 5, 430], [20, 260, -.5, 4, 330], [560, 260, -.7, 4, 330], [880, 200, -1.1, 3, 260]]) { const p = t => [x + Math.cos(a + t * .35) * l * t, y + Math.sin(a + t * .35) * l * t], e = p(1), m = p(.5); q(x, y, m[0], m[1], e[0], e[1], 20); for (let i = 0; i < n; i++) { const t = .12 + i / n * .75, [u, v] = p(t); for (const s of [1, -1]) { const b = a + s * (.75 + .1 * i), r = l * .42 * (1 - t * .55); q(u, v, u + Math.cos(b) * r * .6 - s * 14, v + Math.sin(b) * r * .6 + 16, u + Math.cos(b - s * .3) * r, v + Math.sin(b - s * .3) * r, 15); } } }
});
function deer(g, x, y, k, c) { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = g.strokeStyle = c; g.beginPath(); g.moveTo(-10, 100); g.bezierCurveTo(0, 60, 0, 25, 28, 2); g.lineTo(12, -14); g.lineTo(18, -22); g.lineTo(38, -34); g.lineTo(62, -28); g.bezierCurveTo(72, -10, 74, 20, 96, 34); g.bezierCurveTo(130, 42, 170, 40, 190, 60); g.lineTo(196, 100); g.fill(); g.lineCap = 'round'; for (const s of [-1, 1]) { g.lineWidth = 5; g.beginPath(); g.moveTo(46, -32); g.bezierCurveTo(46 + s * 14, -58, 46 + s * 44, -52, 46 + s * 52, -88); g.stroke(); g.lineWidth = 4; for (const [a, b, d, e] of [[16, -52, 16, -78], [32, -58, 34, -88], [45, -68, 62, -76]]) { g.beginPath(); g.moveTo(46 + s * a, b); g.lineTo(46 + s * d, e); g.stroke(); } } g.restore(); }
const deerT = (bg, c, x) => tex(512, 512, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); speck(g, w, h, 5000, ['#fff', '#888'], .08, 6); deer(g, x, 330, 1.75, c); });
function zebra(g, x, y, k, f, a = 0) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(k * f, k); const P = new Path2D('M-60 -20C-40 -34 20 -34 52 -28C66 -46 78 -66 96 -74L98 -84L104 -76C114 -70 122 -56 128 -44L120 -38C110 -42 102 -44 98 -44C92 -26 84 -6 70 6L68 40L70 72L60 72L56 40L46 12C20 18 -14 18 -30 12L-38 40L-34 72L-44 72L-50 40L-56 8C-66 0 -68 -10 -60 -20Z');
  g.fillStyle = '#f1eee9'; g.fill(P); g.save(); g.clip(P); g.strokeStyle = '#17171a'; g.lineWidth = 5; for (let i = -64; i < 60; i += 10.5) { g.beginPath(); g.moveTo(i, -40); g.quadraticCurveTo(i + 9, -8, i - 3, 24); g.stroke(); } for (let i = 0; i < 9; i++) { g.lineWidth = 4.5; g.beginPath(); g.moveTo(50 + i * 6, -14 - i * 8); g.lineTo(82 + i * 5, 4 - i * 9); g.stroke(); } g.lineWidth = 4; for (let z = 16; z < 72; z += 8) for (const b of [-48, 60]) { g.beginPath(); g.moveTo(b - 12, z); g.lineTo(b + 16, z + 3); g.stroke(); } g.restore();
  g.lineWidth = 1.6; g.strokeStyle = '#17171a'; g.stroke(P); g.fillStyle = '#17171a'; g.beginPath(); g.ellipse(124, -42, 6, 5, .5, 0, 7); g.fill(); g.lineWidth = 4; g.beginPath(); g.moveTo(-62, -14); g.quadraticCurveTo(-74, 0, -70, 22); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(56, -36); g.quadraticCurveTo(74, -66, 94, -80); g.stroke(); g.restore();
}
const zebraT = () => tex(1024, 2048, (g, w, h) => { g.fillStyle = '#e6ddd2'; g.fillRect(0, 0, w, h); speck(g, w, h, 6000, ['#fff', '#b5aa9c'], .1, 8); for (const [x, y, k, f, a] of [[300, 250, 1.8, 1, -.1], [800, 520, 1.9, 1, -.6], [260, 1020, 2.2, -1, 0], [840, 1240, 1.8, 1, .2], [240, 1660, 1.9, 1, -.5], [720, 1820, 2.2, -1, 0]]) zebra(g, x, y, k, f, a); });
// 屏幕画面：不照抄照片里的内容，画的是这间小屋的平面
const screen = () => tex(1024, 640, (g, w, h) => {
  g.fillStyle = '#e8edf5'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(w - 250, 44, 250, h); g.fillStyle = '#d7dfeb'; g.fillRect(0, 0, w, 44); g.fillStyle = '#1d232d'; g.fillRect(0, h - 30, w, 30);
  g.strokeStyle = '#34465f'; g.lineWidth = 5; const k = 118, X = 110, Y = 90, r = (a, b, c, d) => g.strokeRect(X + a * k, Y + (W - d) * k, (c - a) * k, (d - b) * k); r(0, 0, L, W); g.lineWidth = 2; r(.84, .1, 1.92, 2.12); r(1.96, .05, 3.33, .8); r(.3, .04, .75, .78); r(2.86, 2.52, 3.42, 3.48); r(0, 0, .27, 1.69); r(3.5, 2.9, 4.64, 3.44); g.beginPath(); g.arc(X + 4.6 * k, Y + W * k, .83 * k, -Math.PI, -Math.PI / 2); g.stroke();
  g.fillStyle = '#c4cfde'; for (let i = 0; i < 12; i++) g.fillRect(w - 226, 74 + i * 40, 90 + R() * 110, 10); g.fillStyle = '#3f7bd8'; g.fillRect(w - 226, 74, 120, 14);
});
const bookC = () => tex(512, 384, (g, w, h) => { g.fillStyle = '#7a4a38'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.save(); g.translate(R() * w, R() * h); g.rotate(R() * .5 - .25); g.fillStyle = pick(['#e9e2d6', '#2f2a2a', '#c8552f', '#9fb4bd', '#e2b04a', '#f4f0e8', '#5c6d58']); const a = 50 + R() * 90, b = 36 + R() * 60; g.fillRect(-a / 2, -b / 2, a, b); g.restore(); } });
const dotsT = () => tex(256, 256, (g, w, h) => { g.fillStyle = '#e6b22e'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a211b'; for (let i = 0; i < 44; i++) { g.beginPath(); g.ellipse(R() * w, R() * h, 7 + R() * 7, 6 + R() * 6, R() * 3, 0, 7); g.fill(); } }, 6, 6);
const floralT = cs => tex(256, 256, (g, w, h) => { g.fillStyle = cs[0]; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.fillStyle = pick(cs.slice(1)); g.beginPath(); g.ellipse(R() * w, R() * h, 6 + R() * 16, 4 + R() * 8, R() * 3, 0, 7); g.fill(); } }, 5, 5);
const quilt = (n, dx) => tex(512, 512, (g, w, h) => { g.fillStyle = '#707070'; g.fillRect(0, 0, w, h); const k = h / n; for (let j = 0; j < n; j++) { const q = g.createLinearGradient(0, j * k, 0, (j + 1) * k); q.addColorStop(0, '#0a0a0a'); q.addColorStop(.12, '#8a8a8a'); q.addColorStop(.5, '#f2f2f2'); q.addColorStop(.88, '#8a8a8a'); q.addColorStop(1, '#0a0a0a'); g.fillStyle = q; g.fillRect(0, j * k, w, k); } g.filter = 'blur(3px)'; for (let i = 0; i < 170; i++) { g.strokeStyle = R() < .5 ? '#fff' : '#333'; g.globalAlpha = .25; g.lineWidth = 3 + R() * 5; const x = R() * w, y = Math.floor(R() * n) * k; g.beginPath(); g.moveTo(x, y); g.lineTo(x + R() * 24 - 12, y + k * (.3 + R() * .4)); g.stroke(); } }, dx, 1);

/* ---------- 材质 ---------- */
function materials() {
  const m = mat, dbl = {side: T.DoubleSide};
  m('wall', '#ebe6e4', .94, {shadowSide: T.DoubleSide}); m('ceil', '#e9e5e3', .95, dbl); m('groove', '#a59d98', .9, dbl); m('beadw', '#f6f3f1', .8, dbl); m('floor', '#dccfbe', .42, {map: floorTex(), envMapIntensity: .5}); m('floorx', '#8c7f70', .8); m('cut', '#8b8782', 1, dbl);
  const wa = wood('#5a4335', '#2f2019', '#8a6c56', 0, 1.4, 1.4, .8), ro = wood('#4d2a1c', '#240f08', '#7d4a30', 0, 1.6, 1.6, .8); for (const t of [wa, ro]) t.repeat.set(1.5, 1.5);
  m('walnut', '#fff', .55, {map: wa}); m('rosew', '#fff', .42, {map: ro, envMapIntensity: .45}); m('kick', '#a96a2c', .5); m('olive', '#c6bdae', .42, {envMapIntensity: .4}); m('ivory', '#cbc4b8', .42, {envMapIntensity: .4});
  m('duvet', '#fff', .95, {map: duvetT(), ...dbl}); m('curt', '#fff', .92, {map: curtT(), ...dbl}); m('navy', '#1b2657', .85, dbl); m('leafp', '#fff', .85, {map: leafPillow()}); m('deerN', '#fff', .9, {map: deerT('#25305f', '#e8e6e2', 120)}); m('deerW', '#fff', .9, {map: deerT('#e9e2d5', '#2d2a4c', 170)}); m('zebra', '#fff', .92, {map: zebraT(), ...dbl});
  m('knitg', '#fff', 1, {map: knit(['#8d8f98', '#5a5c66', '#b5b6bd', '#43454e'], 2, 3), ...dbl}); m('knitb', '#fff', 1, {map: knit(q => { const t = 1 - q; return t < .25 ? pick(['#12131c', '#1a1c2b']) : t < .55 ? pick(['#2546c4', '#1b2f8a', '#5474e0', '#14152a']) : t < .75 ? pick(['#d8c9d6', '#c98fa8', '#e2d9a8', '#7d86b8']) : pick(['#9a9690', '#6a6863', '#c9c4bb']); }, 2, 1), ...dbl});
  m('puff', '#e6dcc9', .55, {...dbl, bumpMap: quilt(11, 4), bumpScale: 1.6}); m('puffr', '#451822', .55, {...dbl, bumpMap: quilt(5, 2), bumpScale: 1.4}); m('scarf', '#4e3f55', .95, dbl); m('blackc', '#1c1c20', .95, dbl); m('beige', '#cdbda6', .95, dbl); m('padp', '#fff', .8, {...dbl, alphaTest: .5, map: tex(512, 768, (g, w, h) => { const y = t => h * (1 - t); g.fillStyle = '#c0a9b6'; g.beginPath(); g.moveTo(w * .06, y(.30)); g.bezierCurveTo(w * -.02, y(-.03), w * .42, y(-.05), w * .46, y(.10)); g.quadraticCurveTo(w * .5, y(.17), w * .54, y(.10)); g.bezierCurveTo(w * .58, y(-.05), w * 1.02, y(-.03), w * .94, y(.30)); g.lineTo(w * .88, y(.62)); g.quadraticCurveTo(w * .84, y(.99), w * .5, y(.99)); g.quadraticCurveTo(w * .16, y(.99), w * .12, y(.62)); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-atop'; g.strokeStyle = '#8d7885'; g.globalAlpha = .35; g.lineWidth = 1.4; for (let i = 0; i < 110; i++) { g.beginPath(); g.moveTo(0, i * 7); g.quadraticCurveTo(w / 2, i * 7 + 26, w, i * 7); g.stroke(); } g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w * (.5 + s * .24), y(.17), w * .042, h * .085, s * .25, 0, 7); g.fill(); } g.beginPath(); g.ellipse(w * .5, y(.42), w * .10, h * .045, 0, 0, 7); g.fill(); })}); m('shell', '#bdbab6', .5, dbl);
  m('scr', '#000', .25, {emissive: '#fff', emissiveMap: screen(), emissiveIntensity: .85}); m('bookc', '#fff', .5, {map: bookC()}); M.bookc.map.repeat.set(5.2, 7.3); M.bookc.map.wrapS = M.bookc.map.wrapT = T.RepeatWrapping; m('dots', '#fff', .8, {map: dotsT()}); m('floral', '#fff', .85, {map: floralT(['#1e2a2c', '#4e7a4a', '#c9a24a', '#7a2f3f', '#5a7f8c'])});
  m('mirror', '#aeb6ba', .04, {metalness: 1, envMapIntensity: 1.6}); m('galv', '#a9aeb0', .35, {metalness: .7, envMapIntensity: .9}); m('brass', '#b4935a', .4, {metalness: .4}); m('gourdm', '#c0842a', .32, {envMapIntensity: .6}); m('gourdd', '#6d4a22', .6); m('carrot', '#f07d1c', .9); m('carrotg', '#4aa045', .9);
  m('lampglow', '#fff', .6, {emissive: '#fff3e2', emissiveIntensity: 3}); m('shade', '#f6f4f0', .35, {...dbl, emissive: '#fff1e0', emissiveIntensity: .35});
  m('leafA', '#477a35', .42, dbl); m('leafD', '#41693c', .42, dbl); m('leafS', '#8fae62', .5, dbl); m('stem', '#5f7d43', .7);
  const f = {white: ['#f0f0ef', .42], whitep: ['#dfe0df', .5], whitecl: ['#eceae6', .85], black: ['#1b1c1f', .5], dark: ['#2c2622', .8], blackf: ['#1a1a1d', .95], acg: ['#6e6c74', .5], acd: ['#2f2f34', .7], greyc: ['#a8a7a6', .8], greyp: ['#8f8d8c', .5], bedbase: ['#5d6266', .85], cushg: ['#a3a2a7', .85], frost: ['#e4e9ec', .6], cream2: ['#ece7dc', .5], boxw: ['#dfe4ea', .8], paper: ['#f3f1ec', .9], greenb: ['#3f7a55', .7], greenl: ['#2f7d4a', .5], redp: ['#b03a34', .5], redn: ['#b3222a', .6], blueb: ['#3f86a8', .55], royalb: ['#2f4fa8', .5], lilacp: ['#a99fd2', .6], lilac: ['#c3bbe4', .6], lav: ['#6d74b8', .9], mauve: ['#87607c', .7], plum: ['#4a1c2f', .6], plumv: ['#4b3a86', .5], orange: ['#e06a2b', .7], yellow: ['#e8c23c', .7], yellowg: ['#c9c23c', .6], sticky: ['#e9e08a', .85], sticker: ['#efe6c8', .7], kraftl: ['#c79a62', .85], navyblk: ['#20242f', .9], mint: ['#cfe0d2', .6], lace: ['#c5c6cc', .9], meshk: ['#26272b', .6], lapb: ['#232429', .5], keyb: ['#2b2d31', .6], keyc: ['#8b8f90', .5], kbd: ['#1f2023', .65], kbk: ['#2f3135', .55], brownj: ['#6b4630', .35], scalew: ['#eef0f0', .15], fanw: ['#e2ded5', .45], fang: ['#c9c4b9', .5], bluepot: ['#9fc3d0', .45], clay: ['#6e4a35', .6], terra: ['#94452f', .6], soil: ['#3d2c20', 1], bamboo: ['#a67c4c', .6], potw: ['#eeece8', .2], lacepot: ['#d5d2ce', .7], caseg: ['#37433b', .42], caseg2: ['#2b3a32', .45], doorg: ['#5f6468', .6], bagp: ['#e6c3bd', .4], bagb: ['#9cc6e4', .35]};
  for (const k in f) m(k, ...f[k]); for (const k of ['bagp', 'bagb']) Object.assign(M[k], {transparent: true, opacity: .82, side: T.DoubleSide});
  const gl = (n, c, o) => m(n, c, .08, {transparent: true, opacity: o, depthWrite: false, envMapIntensity: 1}); gl('glass', '#bcd0d8', .14); gl('film2', '#dfe2e2', .35);
}

/* ---------- 零件 ---------- */
const dec = (b, A) => { if (typeof b !== 'string') return new A(b.buffer.slice(0)); const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new A(u.buffer); };
let KIT = {}; const kit = (g, ...names) => { for (const name of names) { if (!KIT[name]) throw Error('缺少零件 ' + name); for (const e of KIT[name]) {
  const p = Float32Array.from(dec(e.p, Int16Array), x => x / 3000), n = Float32Array.from(dec(e.n, Int8Array), x => x / 127), uv = new Float32Array(p.length / 3 * 2), q = new T.BufferGeometry;
  for (let i = 0, j = 0; i < p.length; i += 3, j += 2) { const a = Math.abs(n[i]), b = Math.abs(n[i + 1]), c = Math.abs(n[i + 2]); if (b >= a && b >= c) { uv[j] = p[i]; uv[j + 1] = p[i + 2]; } else if (a > c) { const s = e.m === 'logy' ? 1 : 0; uv[j] = p[i + 2 - s]; uv[j + 1] = p[i + 1 + s]; } else { uv[j] = p[i]; uv[j + 1] = p[i + 1]; } }
  q.setAttribute('position', new T.BufferAttribute(p, 3)); q.setAttribute('normal', new T.BufferAttribute(n, 3)); q.setAttribute('uv', new T.BufferAttribute(uv, 2)); q.setIndex(new T.BufferAttribute(dec(e.i, Uint32Array), 1)); add(g, q, e.m, !/glass|clear|film|lampglow/.test(e.m)); } } return g; };
// 参数曲面：f(u, v) 返回房间坐标
function surf(nu, nv, f, uv = (u, v) => [u, v]) {
  const p = [], t = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...V(...f(i / nu, j / nv)).toArray()); t.push(...uv(i / nu, j / nv)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1; I.push(a, c + 1, b, a, c, c + 1); }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(t, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const wob = (x, y) => Math.sin(x * 7.1 + y * 3.3) * .45 + Math.sin(x * 3.1 - y * 8.3 + 1) * .35 + Math.sin(x * 15 + y * 11) * .2 + Math.sin(y * 19 - x * 6) * .14, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// 搭在椅背上的外套：从椅背顶往下垂，下摆张开。局部坐标，椅背在 y ≈ 0.3
const drape = (w0, w1, d0, d1, top, bot, k, cy = .33) => surf(110, 60, (u, v) => {
  const a = u * Math.PI * 2, e = Math.pow(v, .8), sh = Math.pow(1 - Math.pow(1 - Math.min(1, v * 4.5), 2.6), 1 / 2.6), w = (w0 + (w1 - w0) * e) * sh, d = (d0 + (d1 - d0) * e) * sh, n = 1 + k * (.085 * Math.sin(a * 5 + v * 2 + Math.sin(v * 5)) * v + .05 * Math.sin(a * 9 + v * 4) * v + .04 * Math.sin(a * 2 + v * 6)), hem = v > .8 ? .07 * Math.sin(a * 2 + 1) * (v - .8) / .2 : 0;
  return [Math.cos(a) * w * n, cy + Math.sin(a) * d * n, top - (top - bot) * v + hem - .05 * (1 - sh) * 0 - .03 * Math.abs(Math.cos(a)) * (1 - v)];
}, (u, v) => [u * 2, v]);
const heap = (cx, cy, cz, rx, ry, rz, k) => surf(60, 34, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI, x = Math.sin(b) * Math.cos(a), y = Math.sin(b) * Math.sin(a), z = Math.cos(b), n = 1 + Math.sin(x * 5 + y * 4 + k) * .16 + Math.sin(y * 9 - z * 6 + k) * .09 + Math.sin(x * 15 + z * 11) * .05; return [cx + x * rx * n, cy + y * ry * n, cz + z * rz * n]; });

// 叶子：半宽函数生成的曲面，沿叶脉对折一点、叶尖下垂
function leafG(kind) {
  if (kind === 'mon') { // 龟背竹：心形外轮廓，两侧有深裂
    const s = new T.Shape, half = t => .60 * Math.pow(Math.sin(Math.PI * Math.min(1, t * .93 + .07)), .62) * (1 - .25 * t), P = []; for (let i = 0; i <= 72; i++) { const t = i / 72; let w = half(t); const n = [.36, .54, .70, .83].reduce((a, c) => Math.max(a, 1 - Math.abs(t - c) / .035), 0); w *= 1 - .55 * Math.max(0, n); P.push([w, t - .16 * (1 - t) * (w > .2 ? 1 : 0)]); }
    s.moveTo(0, .02); for (const [a, b] of P.slice(1)) s.lineTo(a, b); for (const [a, b] of P.slice(1, -1).reverse()) s.lineTo(-a, b); s.lineTo(0, .02); const g = new T.ShapeGeometry(s), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, .22 * Math.abs(x) - .30 * y * y); } g.computeVertexNormals(); return g;
  }
  const p = [], I = [], n = 9, wf = t => .40 * Math.pow(Math.sin(Math.PI * Math.pow(t, .62)), .85); for (let j = 0; j <= n; j++) { const t = j / n, w = wf(t); for (const u of [-1, -.5, 0, .5, 1]) p.push(u * w, t - .10 * Math.abs(u) * (1 - t) * 1.2, .16 * Math.abs(u) * w * 2 - .28 * t * t); } for (let j = 0; j < n; j++) for (let i = 0; i < 4; i++) { const a = j * 5 + i; I.push(a, a + 1, a + 6, a, a + 6, a + 5); }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function leaves(g, A, m, kind) { const o = new T.InstancedMesh(leafG(kind), M[m], A.length), b = new T.Matrix4, X = new T.Vector3, Z = new T.Vector3, c = new T.Color; A.forEach(([p, dir, s, up = [0, 0, 1]], i) => { Z.copy(V(...up)); X.crossVectors(dir, Z).normalize(); Z.crossVectors(X, dir).normalize(); b.makeBasis(X, dir, Z).scale(new T.Vector3(s, s, s)).setPosition(p); o.setMatrixAt(i, b); o.setColorAt(i, c.setScalar(.55 + R() * .42)); }); o.castShadow = o.receiveShadow = true; g.add(o); }
const curve = P => new T.CatmullRomCurve3(P.map(p => V(...p))), stem = (g, c, r, m = 'stem', n = 14) => add(g, new T.TubeGeometry(c, n, r, 5), m);
// 绿萝：盆口一圈叶子，加几条垂下来的藤
function pothos(g, x, y, z, n, r, h, vines, sc = 1) {
  const A = []; for (let i = 0; i < n; i++) { const a = i * 2.4 + R(), q = r * (.35 + R() * .75), e = [x + Math.cos(a) * q, Math.min(W - .03, y + Math.sin(a) * q), z + h * (.25 + R() * .75)], c = curve([[x + Math.cos(a) * .03, y + Math.sin(a) * .03, z], [x + Math.cos(a) * q * .5, Math.min(W - .03, y + Math.sin(a) * q * .5), z + h * .7], e]); stem(g, c, .0028); A.push([V(...e), V(Math.cos(a), Math.sin(a) * (e[1] > W - .1 ? -.3 : 1), -.25 + R() * .4).normalize(), (.085 + R() * .05) * sc]); }
  for (const P of vines) { const c = curve(P), k = P.length * 3; stem(g, c, .003, 'stem', 40); for (let i = 1; i <= k; i++) { const p = c.getPoint(i / k), a = i * 2.2 + R(); A.push([p, V(-Math.abs(Math.cos(a)) * .7, -Math.abs(Math.sin(a)) * .8, -.5 + R() * .5).normalize(), (.075 + R() * .06) * sc]); } } leaves(g, A, 'leafA');
}
function spider(g, x, y, z, r, n) { for (let i = 0; i < n; i++) { const a = R() * 6.28, l = r * (.6 + R() * .6), h = r * (.5 + R() * .7), w = .0055; add(g, surf(2, 9, (u, v) => { const q = l * v, s = (u - .5) * 2 * w * (1 - v * .9); return [x + Math.cos(a) * q - Math.sin(a) * s, y + Math.sin(a) * q + Math.cos(a) * s, z + h * Math.sin(v * 2.3) * 1.1 - h * v * v * .9]; }), i % 3 ? 'leafS' : 'leafA'); } }
const flip = g => { const n = g.index.array; for (let j = 0; j < n.length; j += 3) [n[j], n[j + 1]] = [n[j + 1], n[j]]; g.computeVertexNormals(); return g; };
// 随手放的衣物：边缘不齐、有几道褶的一小堆
const pile = (cx, cy, z, rx, ry, h, k) => flip(surf(48, 48, (u, v) => { const a = (u * 2 - 1) * 1.02, b = (v * 2 - 1) * 1.02, r = Math.hypot(a, b), m = Math.max(Math.abs(a), Math.abs(b)), q = r ? m / r : 1, x = a * q, y = b * q, s = Math.hypot(x, y), e = 1 + .16 * Math.sin(Math.atan2(y, x) * 3 + k) + .08 * Math.sin(Math.atan2(y, x) * 7 + k * 2), f = .5 + .5 * Math.sin(x * 5 + y * 3 + k + 1.2 * Math.sin(y * 2.6 + k)); return [cx + x * rx * e, cy + y * ry * e, z + h * Math.sqrt(Math.max(0, 1 - s * s)) * (.72 + .24 * f + .09 * Math.sin(x * 6 - y * 7 + k) + .03 * Math.sin(x * 17 + y * 5))]; }));
// 枕头：四角收尖、中间鼓起。局部 x 宽、z 高、y 厚
const pill = (w, h, t, k = 0) => { const f = s => (u, v) => { const a = u * 2 - 1, b = v * 2 - 1, e = Math.pow(Math.max(0, (1 - a ** 4) * (1 - b ** 4)), .42), p = .93 + .07 * a * a * b * b; return [a * w / 2 * (p + .03 * b * b), s * t / 2 * e * (1 + .10 * wob(a * .5 + k, b * .5)), b * h / 2 * (p + .03 * a * a)]; }; return [surf(26, 20, f(1), (u, v) => [1 - u, v]), surf(26, 20, f(-1), (u, v) => [u, v])]; };
const cushion = (g, w, h, t, m, x, y, z, rx, rz, k) => { const q = new T.Group; pill(w, h, t, k).forEach((e, i) => { const o = add(q, e, m); if (i === 1) { const n = e.index.array; for (let j = 0; j < n.length; j += 3) [n[j], n[j + 1]] = [n[j + 1], n[j]]; e.computeVertexNormals(); } }); q.position.copy(V(x, y, z)); q.rotation.set(rx * D, 0, 0); const o = new T.Group; o.add(q); q.position.set(0, 0, 0); o.position.copy(V(x, y, z)); o.rotation.y = rz * D; g.add(o); return o; };
// 帘布：y 从 0 到 w，z 从 z0 到 z1，x 方向起伏；n 个褶
const drapeC = (w, z0, z1, n, k) => surf(120, 24, (u, v) => { const a = u * n * 2 * Math.PI + k, d = .036 * Math.sin(a) + .010 * Math.sin(a * 2.3 + v * 3) * v; return [d + .012 * Math.sin(v * 5 + u * 9) * v, u * w + .012 * Math.sin(a * 2) * (1 - v * .5), z1 - (z1 - z0) * v + .012 * Math.sin(u * 7 + k) * v + .010 * Math.cos(a) * (1 - v) ** 4]; }, (u, v) => [u * w, v]);

/* ---------- 房间 ---------- */
const O = {}, mid = [2.4, 1.75, 1.4];
function build() {
  const X0 = {side: 'x0'}, X1 = {side: 'x1'}, S0 = {side: 'y0'}, S1 = {side: 'y1'}, K = (n, name, size = '', ev = 2, note = '', o = {}) => kit(reg(name, size, ev, note, o), n), wq = (g, a, b, c, d, m = 'wall', f = mid) => quad(g, a, b, c, d, m, f);
  // 墙：单面，俯瞰时朝外的那面自动透开
  const wx = reg('窗这面墙', '约 3.5 米长', 2, '一扇窗，一扇通阳台的双开门。', X0), xq = (a, b, c, d) => wq(wx, [0, a, c], [0, b, c], [0, b, d], [0, a, d]); xq(0, WIN[0], 0, ZG); xq(WIN[1], BD[0], 0, ZG); xq(BD[1], W, 0, ZG); xq(WIN[0], WIN[1], 0, WIN[2]); xq(WIN[0], WIN[1], WIN[3], ZG); xq(BD[0], BD[1], BD[2], ZG);
  wq(wx, [-REC, WIN[0], WIN[2]], [0, WIN[0], WIN[2]], [0, WIN[1], WIN[2]], [-REC, WIN[1], WIN[2]], 'olive', [0, 1, 2]);
  const wy = reg('床头这面墙', '约 4.7 米长', 2, '', S0), yq = (a, b, c, d) => wq(wy, [a, 0, c], [b, 0, c], [b, 0, d], [a, 0, d]); yq(0, RD[0], 0, ZG); yq(RD[1], L, 0, ZG); yq(RD[0], RD[1], RD[2], ZG);
  wq(reg('里墙', '约 3.5 米长', 2, '', X1), [L, 0, 0], [L, W, 0], [L, W, ZG], [L, 0, ZG]); wq(reg('书桌这面墙', '约 4.7 米长', 2, '', S1), [0, W, 0], [L, W, 0], [L, W, ZG], [0, W, ZG]);
  const fl = reg('木地板', '每排约 19.5 厘米宽', 2, '长缝和接头的位置按照片量，木纹是随机的。'); quad(fl, [0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0], 'floor', mid);
  O.caps = [['x0', -.24, 0, -.24, W + .12], ['x1', L, L + .12, -.24, W + .12], ['y0', 0, L, -.24, 0], ['y1', 0, L, W, W + .12]].map(([s, a, b, c, d]) => { const g = new T.Group; g.userData.side = s; quad(g, [a, c, ZG], [b, c, ZG], [b, d, ZG], [a, d, ZG], 'cut', [a, c, 9]).castShadow = false; sc.add(g); return g; });
  // 弧形顶角：四面墙各一条，转角对接
  const cr = reg('弧形顶角', '高约 10 厘米', 2, '老房子的做法：墙和天花板之间是一道内凹的弧，上下各有一条细线。', {top: 1}), ring = (d, z) => [[d, d, z], [L - d, d, z], [L - d, W - d, z], [d, W - d, z]];
  const strip = (m, F, n) => { for (let k = 0; k < 4; k++) add(cr, surf(1, n, (u, v) => { const [d, z] = F(v), P = ring(d, z), a = P[k], b = P[(k + 1) % 4]; return a.map((q, i) => q + (b[i] - q) * u); }), m); };
  strip('ceil', v => { const a = v * Math.PI / 2; return [CV * (1 - Math.cos(a)), ZG + (H - ZG) * Math.sin(a)]; }, 10); strip('groove', v => [.0015, ZG - .006 + .008 * v], 1); strip('beadw', v => [CV - .012 + .03 * v, H - .003 - .012 * Math.sin(v * Math.PI)], 6);
  const ce = reg('天花板', '层高约 2.97 米', 2, '', {top: 1}); add(ce, surf(1, 1, (u, v) => [L * u, W * v, H]), 'ceil'); bx(ce, -.02, L + .02, -.02, W + .02, H + .012, H + .05, 'beadw');
  K('skirt', '踢脚线', '高约 10 厘米', 2);

  // 窗、阳台门、窗帘
  K('wcase', '窗', '约 1.19 × 1.63 米', 2, '米灰色木窗框。', X0); K('sash', '窗扇', '', 1, '窗帘挡着，窗扇的分格是推测的。', X0); K('dcase', '阳台门的门框', '洞口约 1.16 × 2.58 米', 2, '', X0);
  const NB = '下半截的镶板照片里看得到。上半截被窗帘挡着，按常见的玻璃门推测。'; O.b1 = reg('阳台门，左扇', '约 0.58 米宽', 1, NB, X0); kit(O.b1, 'bdA'); O.b1.position.copy(V(-.095, BD[0] + .004, 0)); O.b2 = reg('阳台门，右扇', '约 0.58 米宽', 1, NB, X0); kit(O.b2, 'bdB'); O.b2.position.copy(V(-.095, BD[1] - .004, 0));
  O.cur = []; for (const [n, a, b, z0, z1, k] of [['窗帘', WIN[0], WIN[1], .962, 2.53, 3], ['阳台门的帘子', BD[0], BD[1], .975, 2.55, 2]]) {
    const g = reg(n, '约 1.6 米长', 2, '灰色遮光布，穿在伸缩杆上，可以拉开。', X0), y = z1 - .055; const rod = add(g, new T.CylinderGeometry(.011, .011, b - a, 16), 'white'); rod.rotation.x = Math.PI / 2; rod.position.copy(V(-.035, (a + b) / 2, y));
    for (const s of [0, 1]) { const w = (b - a) / 2 + .02, q = new T.Group; add(q, drapeC(w, z0, z1, k, s * 2.1), 'curt'); for (let i = 0; i < k * 2; i++) { const o = add(q, new T.TorusGeometry(.021, .0045, 8, 22), 'galv'); o.position.copy(V(0, w * (i + .5) / (k * 2), y)); } q.position.copy(V(z0 > .97 ? -.022 : -.035, s ? b : a, 0)); q.scale.z = s ? -1 : 1; g.add(q); O.cur.push([q, s ? -1 : 1]); } }
  K('cover', '暖气罩', '约 1.69 米长，高 0.95 米', 2, '百叶罩着暖气，靠阳台门一头是圆角。', X0); K('switch', '开关', '', 2, '标准 86 面板，整间屋子的尺寸就是用它推算的。', X0); K('sockets', '插座', '', 2);
  K('gourd', '大葫芦', '高约 0.8 米', 2, '系着红绳。'); const po = K('pouches', '小布包', '', 1, '一个白色，一个黄底黑点。'); add(po, pile(.15, .67, .953, .08, .10, .07, 2), 'blackc'); add(po, pile(.14, .84, .953, .07, .08, .075, 5), 'blackc'); add(po, pile(.19, .59, .953, .035, .045, .05, 1), 'carrot'); add(po, pile(.16, 1.50, .953, .05, .045, .05, 4), 'whitecl');
  // 房门和门外
  K('dframe', '房门的门框', '洞口约 0.83 × 2.06 米', 2, '', S0); O.door = K('door', '房门', '约 0.83 米宽', 2, '米白色压花门，黑色把手。', {}); O.door.position.copy(V(RD[1] - .003, .012, 0));
  const co = reg('门外的走廊', '', 0, '照片里只看得到一角，走廊和那扇灰门是推测的。', {inside: 1}); quad(co, [3.55, -REC, 0], [6.6, -REC, 0], [6.6, -1.3, 0], [3.55, -1.3, 0], 'floorx', [4, -.6, 2]); wq(co, [3.55, -1.3, 0], [6.6, -1.3, 0], [6.6, -1.3, 2.6], [3.55, -1.3, 2.6], 'wall', [4, -.6, 1]); wq(co, [6.6, -REC, 0], [6.6, -1.3, 0], [6.6, -1.3, 2.6], [6.6, -REC, 2.6], 'wall', [5, -.6, 1]); wq(co, [RD[1], -REC, 0], [6.6, -REC, 0], [6.6, -REC, 2.6], [RD[1], -REC, 2.6], 'wall', [5, -.6, 1]); quad(co, [3.55, -REC, 2.6], [6.6, -REC, 2.6], [6.6, -1.3, 2.6], [3.55, -1.3, 2.6], 'ceil', [4, -.6, 1]); bx(co, 5.52, 6.30, -1.3, -1.27, 0, 2.02, 'doorg'); for (const [a, b] of [[5.44, 5.52], [6.30, 6.38]]) bx(co, a, b, -1.3, -1.26, 0, 2.10, 'ivory'); bx(co, 5.44, 6.38, -1.3, -1.26, 2.02, 2.10, 'ivory'); const sl = reg('门槛', '', 1, '', S0); quad(sl, [RD[0], 0, .001], [RD[1], 0, .001], [RD[1], -REC, .001], [RD[0], -REC, .001], 'floorx', [4, -.1, 2]);

  // 床
  K('bed', '床', '约 1.2 × 2.0 米', 2, '深蓝色床单。'); K('headrest', '床头靠垫', '两块，各约 0.6 米宽', 2);
  const du = reg('被子', '', 2, '灰紫色细格纹，靠枕头一边卷了起来。褶皱是示意。'), rl = y => Math.exp(-(((y - .86) / .098) ** 2)); add(du, flip(surf(90, 130, (u, v) => {
    const y0 = .72 + .05 * Math.sin(u * 5), y = y0 + (2.19 - y0) * v, a = u * 2 - 1, ea = Math.max(0, Math.abs(a) - .90) / .10, eb = Math.max(0, v - .955) / .045, w = .675 + .035 * Math.sin(v * 4 + 1) + .02 * Math.sin(v * 17 + a * 2), x = 1.4525 + a * w * (1 - .035 * ea * ea) + .02 * Math.sin(y * 3);
    return [x, y - .025 * eb * eb, .548 + .165 * rl(y) * (1 - .45 * Math.abs(a) ** 6) * (1 + .12 * Math.sin(u * 17)) + .020 * wob(x * 1.3, y * 1.1) + .011 * (1 - Math.abs(Math.sin(y * 7 + x * 6 + 1.4 * Math.sin(x * 5)))) ** 3 + .013 * (1 - Math.abs(Math.sin(x * 9 - y * 3.4 + 1.8 * Math.sin(y * 3)))) ** 4 - .20 * ea * ea * (1 - .3 * rl(y)) - .17 * eb * eb + .02 * (1 - a * a)]; }, (u, v) => [u, v])), 'duvet');
  add(du, flip(surf(70, 10, (u, v) => { const x = .86 + 1.185 * u, a = v * Math.PI; return [x, .74 - .05 * Math.sin(a) + .05 * Math.sin(u * 5), .515 + .16 * v * (1 + .1 * Math.sin(u * 17))]; }, (u, v) => [u, v * .1])), 'duvet');
  const sh = reg('床单的下摆', '', 1, ''); add(sh, flip(surf(80, 12, (u, v) => { const y = .2 + 1.95 * u; return [.85 - .02 * v + .012 * Math.sin(u * 40) * v, y, .47 - (.36 + .05 * Math.sin(u * 7)) * v]; })), 'navy'); add(sh, flip(surf(60, 12, (u, v) => { const x = .82 + 1.265 * u; return [x, 2.125 + .035 * v + .018 * Math.sin(u * 28) * v, .49 - (.30 + .07 * Math.sin(u * 6 + 1)) * v]; })), 'navy'); add(sh, surf(80, 12, (u, v) => { const y = .85 + 1.3 * u; return [2.03 + .01 * v, y, .47 - .34 * v]; }), 'navy');
  const pw = reg('枕头', '', 2, '白底深蓝线条，线条是示意。'); cushion(pw, .70, .42, .15, 'leafp', 1.15, .43, .585, 74, 0, 1); const cl = reg('床上的衣服', '', 1, '简化成一团。'); add(cl, pile(1.84, .40, .51, .15, .12, .12, 3), 'beige'); add(cl, pile(1.72, .38, .53, .11, .10, .11, 6), 'whitecl'); add(cl, pile(1.90, .56, .51, .15, .11, .06, 2), 'blackc');
  // 梳妆柜
  K('vanity', '梳妆柜', '约 0.45 × 0.52 × 0.84 米', 2, '翻盖里是带灯圈的镜子。镜子里原来照到的人没有画。'); K('vanstuff', '化妆品', '', 1, '只画了瓶瓶罐罐的大致样子。'); K('lamp2', '小台灯', '', 1); O.stool = K('stool', '抽屉凳', '约 0.43 × 0.4 × 0.42 米', 2, '可以推回柜子里，坐垫是米白色。'); O.book = K('book', '凳子上的本子', '', 1, '封面图案是随意画的。');
  { const r = reg('灰色小地垫', '', 2, ''); quad(r, [.26, .97, .006], [.50, .95, .006], [.52, 1.34, .006], [.27, 1.38, .006], 'knitg', [.4, 1, 2]); } K('scale', '体重秤', '约 0.3 × 0.3 米', 2);
  K('ac', '空调', '约 0.89 米宽', 2, '');
  // 沙发
  const sf = K('sofa', '小沙发', '约 1.34 × 0.76 米', 2, '黑色坐垫，深色木扶手。右半边在照片里被人挡住，按对称补全。'); at(sf, 2.815, .05); add(sf, surf(14, 30, (u, v) => { const y = .12 + .62 * u, a = (v - .5) * 2, s = Math.abs(a); return [-.64 + a * .075 - (s > .5 ? .012 * Math.sin(u * 9) : 0), y, .648 - .20 * Math.max(0, s - .45) / .55 + .012 * Math.sin(u * 8)]; }), 'blackc');
  const dp = reg('小鹿抱枕', '两个，约 40 厘米', 2, '图案照样子重新画的。'); cushion(dp, .40, .38, .13, 'deerW', 2.31, .15, 1.05, 14, 0, 2); cushion(dp, .42, .38, .13, 'deerN', 2.74, .16, 1.04, 16, 4, 5);
  const ca = reg('胡萝卜玩偶', '约 45 厘米', 2, ''), cg = new T.Group; add(cg, new T.LatheGeometry([[0, 0], [.035, .008], [.055, .05], [.075, .20], [.082, .30], [.070, .37], [.035, .40], [0, .405]].map(p => new T.Vector2(...p)), 32), 'carrot'); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4, o = add(cg, new T.CapsuleGeometry(.021, .075, 6, 14), 'carrotg'); o.position.set(Math.cos(a) * .024, .44, Math.sin(a) * .024); o.rotation.set(Math.sin(a) * .28, 0, -Math.cos(a) * .28); } cg.position.copy(V(2.065, .27, .64)); cg.rotation.set(-.16, 0, .10); ca.add(cg);
  // 书桌
  K('desk', '书桌', '约 0.56 × 0.96 米，桌面高 0.78 米', 2, '一边是小书柜，桌板翻下来，用两条细腿撑着。'); K('books', '架子上的书和杂物', '', 1, '只按颜色和厚薄画，没有照抄书名。'); K('topbooks', '书柜顶上的书', '', 1, '也没有照抄书名。'); K('note', '便签', '', 2, '上面的字没有画。', S1); K('wipes', '挂着的洗脸巾', '', 1);
  const bg = reg('挂着的袋子', '', 1); add(bg, surf(30, 16, (u, v) => { const a = u * 6.283, r = .02 + .055 * Math.sin(Math.min(1, v * 1.25) * 2.3); return [2.80 + Math.cos(a) * r * .7, 3.31 + Math.sin(a) * r * 1.3, .66 - .30 * v]; }), 'bagp');
  const lp = K('laptop', '笔记本电脑', '架在支架上', 2, '画面换成了这间小屋的平面图。'), sp = (a, b, d) => { const t = -14 * D, y0 = -.0045 - d, y = y0 * Math.cos(t) - b * Math.sin(t) + .122, z = y0 * Math.sin(t) + b * Math.cos(t) + .168; return [3.24 + y, 2.94 - a, .78 + z]; }; { const a = .168, q = [[-a, .026], [a, .026], [a, .226], [-a, .226]].map(([x, z]) => sp(x, z, 0)); quad(lp, ...q, 'scr', sp(0, .12, 1)).castShadow = false; }
  K('keyboard', '键盘', '', 2); K('mouse', '鼠标和手串', '', 2);
  const ch = K('chair', '椅子', '', 2, '浅灰椅壳、深色木腿，垫着淡紫色坐垫，椅背搭着米白色羽绒服。'), pr = [[.23, .435, .21], [.12, .43, .235], [-.04, .43, .235], [-.16, .47, .235], [-.215, .60, .225], [-.245, .74, .21], [-.262, .83, .17]], sm = (v, k) => smooth(pr.map((p, i) => [i / 6, p[k]]), v), shl = (o, w, v0, v1) => surf(24, 30, (u, v) => { const t = v0 + (v1 - v0) * v, a = u * 2 - 1, b = ss(.35, .75, t), e = Math.sqrt(Math.max(0, 1 - Math.max(0, Math.abs(v * 2 - 1) - .8) ** 2 * 12)); return [a * sm(t, 2) * w * e, sm(t, 0) + a * a * .07 * b + o * b, sm(t, 1) + a * a * .045 * (1 - b) + o * (1 - b)]; }); add(ch, shl(0, 1, 0, 1), 'shell'); add(ch, shl(.018, .94, .10, .97), 'padp'); add(ch, drape(.215, .27, .05, .12, .885, .40, .45, -.27), 'puff'); at(ch, 2.66, 2.93, -90);
  const rg = reg('手织小地毯', '', 2, '蓝黑渐变的粗毛线。'); quad(rg, [2.84, 2.64, .006], [3.26, 2.64, .006], [3.28, 3.12, .006], [2.86, 3.12, .006], 'knitb', [3, 3, 2]); K('footrest', '脚踏', '', 2); K('pack', '双肩包', '', 2, '');
  // 墙角
  K('stand', '墙角的架子', '', 1, '被布盖着，架子本身没有拍到，是推测的。'); const zb = reg('斑马布', '', 2, '斑马是重新画的。'); add(zb, flip(surf(50, 60, (u, v) => { const y = 2.86 + .42 * u, k = v < .14 ? 0 : (v - .14) / .86; return v < .14 ? [3.485 + .30 * (1 - v / .14), y, .848] : [3.478 - .035 * k + .022 * Math.sin(u * 11 + 1) * k, y + .02 * k * Math.sin(u * 6), .845 - .80 * k]; }, (u, v) => [1 - u, 1 - v])), 'zebra'); add(zb, surf(50, 40, (u, v) => { const x = 3.50 + 1.12 * u; return [x, 2.915 - .02 * v + .018 * Math.sin(u * 24) * v, .845 - .55 * v]; }, (u, v) => [u * 2, 1 - v * .7]), 'zebra');
  K('suitcase', '行李箱', '约 0.6 米长', 2, '墨绿色。'); const ac = K('armch', '单人椅', '约 0.7 × 0.72 米', 1, '和沙发是一套，上面堆着羽绒服和围巾。'); add(ac, pile(.06, .32, .45, .29, .25, .40, 2), 'puffr'); add(ac, pile(.10, .24, .76, .20, .15, .15, 5), 'scarf'); add(ac, pile(-.16, .54, .45, .17, .16, .12, 1), 'blackc'); at(ac, 4.48, 2.23, 56);
  { const b = reg('椅子下面的塑料袋', '', 1); add(b, heap(4.05, 2.32, .055, .20, .12, .05, 3), 'bagb'); }
  // 绿植
  const fn = K('fan', '塔扇', '高约 1.1 米', 2, '顶上放着一盆绿萝。'); void fn; const pa = K('fanpot', '塔扇上的绿萝', '', 2, '叶子的位置是示意。'), F = [1.74, 3.33]; pothos(pa, F[0], F[1], 1.25, 20, .17, .20, [[[1.70, 3.27, 1.26], [1.62, 3.17, 1.22], [1.61, 3.14, 1.0], [1.63, 3.15, .72], [1.60, 3.13, .50], [1.68, 3.11, .40], [1.78, 3.12, .46]], [[1.78, 3.26, 1.26], [1.86, 3.17, 1.18], [1.88, 3.15, 1.0], [1.87, 3.14, .84]], [[1.67, 3.32, 1.26], [1.58, 3.30, 1.16], [1.56, 3.29, .98]]], .85);
  pothos(K('lowpot', '地上的绿萝', '', 2, '插着一根竹竿。花盆在照片外面，是推测的。'), 1.33, 3.28, .19, 40, .25, .32, [], .95);
  const mp = K('mpot', '龟背竹', '高约 1.4 米', 2, '白色高盆，坐在木凳上。叶子的位置是示意。'), B = [[-.30, .30, .74, .20], [-.20, .10, .86, .25], [-.05, .24, .92, .20], [.02, -.05, .90, .24], [-.18, -.18, .80, .23], [-.02, -.32, .70, .22], [-.24, -.02, .55, .23], [-.30, -.22, .55, .22], [-.12, -.42, .50, .20], [-.34, .12, .62, .20], [-.20, -.34, .34, .20], [-.10, .06, .40, .18], [-.16, -.46, .20, .17], [-.26, -.30, .02, .19], [-.32, .02, .30, .17], [.04, .20, .62, .18], [.06, -.20, .58, .19]], A = [];
  for (const [dx, dy, dz, s] of B) { const e = [4.44 + dx, 1.50 + dy, .60 + dz], c = curve([[4.44 + dx * .1, 1.50 + dy * .1, .60], [4.44 + dx * .45, 1.50 + dy * .45, .60 + Math.max(dz * .75, .22)], e]); stem(mp, c, .0055, 'stem', 18); const n = Math.hypot(dx, dy) || 1; A.push([V(...e), V(dx / n * .45 - .15, dy / n * .8, -.55).normalize(), s * 1.15, [-1, -.1, .55]]); } leaves(mp, A, 'leafD', 'mon');
  K('rack', '银色小架子', '约 0.32 × 0.26 × 0.66 米', 1, '外面套着透明塑料。'); const rs = K('rackstuff', '架子上的东西', '', 1, '一盆吊兰和几包日用品。'); spider(rs, 4.42, 1.79, .80, .17, 34); spider(rs, 4.50, 1.85, .43, .16, 26);
  kit(reg('吊灯', '灯罩直径约 0.39 米', 2, '', {top: 1, frame: 1}), 'pend', 'pendglow');
}

/* ---------- 灯光 ---------- */
const LAMP = [2.40, 1.75, 2.62], LA = new T.PointLight('#fff4e6', 0, 0, 2), LS = new T.PointLight('#fff4e6', 0, 0, 2); LA.position.copy(V(...LAMP)); LS.position.copy(V(2.4, 1.75, 2.1)); LA.castShadow = true; LA.shadow.mapSize.setScalar(coarse ? 1024 : 2048); LA.shadow.bias = -.0006; LA.shadow.normalBias = .012; LA.shadow.radius = 6; LA.shadow.camera.near = .1; LA.shadow.camera.far = 7; sc.add(LA, LS);
const hemi = new T.HemisphereLight('#f7f6f5', '#b8a48c', 1), top = new T.DirectionalLight('#fff8ee', 0); top.position.copy(V(6.5, 6.5, 10)); top.target.position.copy(V(2.3, 1.7, 0)); top.castShadow = true; top.shadow.mapSize.setScalar(coarse ? 1024 : 2048); top.shadow.bias = -.0004; top.shadow.normalBias = .02; top.shadow.radius = 4; Object.assign(top.shadow.camera, {left: -4, right: 4, top: 4, bottom: -4, near: 2, far: 20}); sc.add(hemi, top, top.target);
const DAY = new T.PointLight('#f2f6ff', 0, 0, 2); DAY.position.copy(V(.45, 1.6, 1.75)); sc.add(DAY); // 拉开窗帘时从窗口进来的天光
const OUT = new T.MeshBasicMaterial({color: '#e4e4e4'}), outs = new T.Group; { const o = new T.Mesh(new T.PlaneGeometry(9, 6), OUT); o.position.copy(V(-1.6, 1.7, 1.7)); o.rotation.y = Math.PI / 2; outs.add(o); sc.add(outs); }

/* ---------- 状态 ---------- */
const S = {mode: 'orbit', la: 1, day: 1, roof: 0, dims: 0, ev: 0, spot: 0, place: 0, tags: 1}, anim = {cu: 0, d1: 1, d2: 0, st: 0}, goal = {...anim};
let dirty = 1, shadow = 1; const poke = s => { dirty = 1; if (s) shadow = 1; };
function light() {
  const orbit = S.mode === 'orbit', open = orbit && !S.roof, a = S.la, day = S.day, w = anim.cu;
  LA.visible = LS.visible = !!a && !open; LA.intensity = 6.2; LS.intensity = 1.6; DAY.visible = !open && !!day; DAY.intensity = .5 + 2.2 * w;
  top.visible = open; top.intensity = day ? 1.35 : .5 + .4 * a; hemi.intensity = open ? (day ? 1.3 : .6 + .45 * a) : .16 + a * .62 + (day ? .24 + .4 * w : 0); sc.environmentIntensity = .25 + a * .25 + (day ? .15 + .2 * w : 0); hemi.color.set(day || a ? '#f7f6f5' : '#8fa3cf');
  M.lampglow.emissiveIntensity = a ? 3 : 0; M.shade.emissiveIntensity = a ? .35 : 0; ren.toneMappingExposure = open ? .80 : a ? .80 : day ? 1.25 - .3 * w : 1.6; OUT.color.copy(day ? GREY() : new T.Color('#1b2233')); sc.background = day || orbit && a ? GREY() : new T.Color('#3b404b'); poke(1);
}
function pose() {
  O.door.rotation.y = -anim.d1 * 81 * D; O.b1.rotation.y = -anim.d2 * 82 * D; O.b2.rotation.y = (3 + anim.d2 * 79) * D; for (const [q, s] of O.cur) q.scale.z = s * (1 - .72 * anim.cu); O.stool.position.copy(V(0, .78 - .222 * anim.st, 0)); O.book.position.copy(V(0, -.222 * anim.st, 0)); O.book.visible = true; light();
}
const EV = ['#c8553d', '#e2b04a', '#4f8f6a'].map(color => [T.FrontSide, T.DoubleSide].map(side => new T.MeshStandardMaterial({color, roughness: .9, side})));
function show() { // 俯瞰时掀掉屋顶，把朝外的墙和贴在上面的东西收起来
  const orbit = S.mode === 'orbit', c = cam.position, away = {x0: c.x < 0, x1: c.x > L, y0: -c.z < 0, y1: -c.z > W}; let ch = 0; const set = (g, v) => { if (g.visible !== v) { g.visible = v; ch = 1; } };
  for (const g of items) { const u = g.userData; set(g, !(orbit && (u.inside || u.side && away[u.side] || u.top && !S.roof))); } O.caps.forEach(g => set(g, orbit && !S.roof && !away[g.userData.side])); set(outs, !orbit); if (ch) poke(1);
}
function paint() { for (const g of items) g.traverse(o => { if (!o.isMesh) return; o.userData.m ??= o.material; const t = o.userData.m; o.material = !S.ev || t.transparent && t !== M.glaze ? t : EV[g.userData.ev][t.side === T.DoubleSide ? 1 : 0]; }); poke(1); }

/* ---------- 相机 ---------- */
// 地方：名称, 说明, 俯瞰的目标点, 相机相对位置, 标签位置
const PLACES = [['整间小屋', '约 4.7 × 3.5 米', [2.35, 1.85, .45], [4.8, 6.1, 6.5]], ['床', '灰紫色被子，白底蓝线枕头', [1.45, 1.05, .5], [1.5, 2.6, 2.1], [1.45, .95, .95]], ['窗和梳妆柜', '大葫芦、带灯的翻盖镜子', [.45, .75, .95], [1.9, 2.1, .95], [.2, .9, 1.55]], ['书桌', '小书柜带翻板，放着笔记本电脑', [3.05, 2.95, .8], [-1.9, -1.6, 1.25], [3.1, 2.95, 1.5]], ['绿植', '龟背竹、吊兰和两盆绿萝', [4.35, 1.6, .75], [-2.3, .5, 1.2], [4.35, 1.5, 1.62]], ['小沙发', '小鹿抱枕、胡萝卜玩偶', [2.64, .4, .6], [.6, 2.5, 1.3], [2.79, .3, 1.32]], ['房门', '米白色压花门', [4.1, .3, 1.0], [-1.7, 3.0, 1.2], [4.18, 0, 2.2]]];
// 由照片反推的机位：名称, x, y, 眼高, 朝向, 俯仰, 侧倾, 焦距, 半宽, 半高
const SPOTS = [['看床头和梳妆柜', 0.506, 2.422, 1.541, -91.17, -20.88, 0.39, 772, 750, 1000], ['看窗和阳台门', 2.261, 2.256, 1.581, -153.49, -10.80, -0.27, 772, 750, 1000], ['看书桌和房门', 0.779, 2.581, 1.666, 2.11, -15.53, -2.00, 772, 750, 1000], ['书桌近看', 2.673, 2.522, 0.718, 57.42, -19.43, -9.17, 772, 750, 1000]];
const orb = new OrbitControls(cam, ren.domElement); orb.enableDamping = !calm; orb.minDistance = .5; orb.maxDistance = 30; orb.maxPolarAngle = 1.52; orb.addEventListener('change', () => { show(); poke(); });
let pos = [4.1, .5, 1.55], yaw = 150, pit = -10, roll = 0, fly = null; const key = {};
const tall = () => cam.aspect < .8;
function lens() { const m = S.mode, s = SPOTS[S.spot]; cam.fov = m === 'orbit' ? (tall() ? 54 : 36) : m === 'walk' ? (tall() ? 82 : 68) : Math.min(100, 2 * Math.atan(Math.max(s[9] / s[7], Math.min(s[8] / s[7], 1.1) / cam.aspect)) / D); if (m === 'spot' && S.exact) cam.fov = 2 * Math.atan(s[9] / s[7]) / D; cam.updateProjectionMatrix(); }
function fit() { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; ren.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2)); ren.setSize(w, h); cmp.setPixelRatio(ren.getPixelRatio()); cmp.setSize(w, h); cam.aspect = w / h; lens(); poke(); }
function look() { const a = yaw * D, p = pit * D; cam.position.copy(V(...pos)); cam.up.set(0, 1, 0); cam.lookAt(V(pos[0] + Math.cos(a) * Math.cos(p), pos[1] + Math.sin(a) * Math.cos(p), pos[2] + Math.sin(p))); cam.rotateZ(roll * D); poke(); }
function place(i, jump) {
  CAT?.leave();
  S.place = (i + PLACES.length) % PLACES.length; const [, , t, o] = PLACES[S.place], k = S.place ? (tall() ? 1.5 : 1.15) : tall() ? 2.2 : Math.max(1, 1.6 / cam.aspect), q = S.place || !tall() ? o : [3.0, 3.6, 5.2];
  const T1 = V(...t), P1 = V(t[0] + q[0] * k, t[1] + q[1] * k, t[2] + q[2] * k); if (S.mode !== 'orbit') { S.mode = 'orbit'; roll = 0; cam.up.set(0, 1, 0); orb.enabled = true; lens(); jump = 1; }
  if (jump || calm) { orb.target.copy(T1); cam.position.copy(P1); orb.update(); fly = null; } else fly = {t: 0, a: cam.position.clone(), b: P1, c: orb.target.clone(), d: T1}; show(); light(); ui();
}
function walk() { CAT?.leave(); S.mode = 'walk'; roll = 0; orb.enabled = false; fly = null; lens(); pos = [3.75, 1.25, 1.55]; yaw = 172; pit = -12; look(); show(); light(); ui(); }
function spot(i) { CAT?.leave(); S.spot = (i + SPOTS.length) % SPOTS.length; const s = SPOTS[S.spot]; S.mode = 'spot'; orb.enabled = false; fly = null; S.la = 1; S.day = 1; Object.assign(goal, {cu: 0, d1: 1, d2: 0, st: 0}); [, pos[0], pos[1], pos[2], yaw, pit, roll] = s; lens(); look(); show(); light(); ui(); }
const SOLID = [[.72, 2.115, 0, 2.2], [.28, .8, 0, .8], [0, .28, 0, 1.7], [2.12, 3.52, 0, .8], [2.86, 3.44, 2.5, W], [2.4, 2.9, 2.68, 3.2], [3.45, L, 2.88, W], [3.5, 3.8, 2.42, 2.78], [3.8, 4.7, 1.95, 2.9], [4.2, L, 1.3, 2.0], [1.55, 1.93, 3.1, W], [1.15, 1.52, 3.05, W]], PAD = .12;
const blocked = (x, y) => x < .2 || x > L - .2 || y < .2 || y > W - .2 || goal.d1 && x > 4.42 && y < .9 || SOLID.some(b => x > b[0] - PAD && x < b[1] + PAD && y > b[2] - PAD && y < b[3] + PAD);
/* ---------- 猫咪：cat.js 管模型和动作，catlife.js 管找路和作息，catroom.js 管按钮和点选 ---------- */
let CAT = null, aim = null; // aim：叫猫过来时视线慢慢放低到的角度
const catFree = (x, y) => x > .22 && x < L - .22 && y > .22 && y < W - .22 && !(goal.d1 && x > 4.36 && y < .95) && !SOLID.some(b => x > b[0] - .14 && x < b[1] + .14 && y > b[2] - .14 && y < b[3] + .14);
const addCat = async () => {
  CAT = await catRoom({seen:(k,p)=>OC.vis(k,p,.3),T, sc, cam, orb, V, items, poke, calm, box, coarse, ren, ao: AO, free: catFree, bounds: [0, L, 0, W], start: [2.55, 1.75, 40],
    nests: [{at: [1.62, 1.55], from: [2.42, 1.55], a: 200}, {at: [2.95, .47], from: [2.95, 1.1], a: 80, pose: 'loaf'}, {at: [1.35, 1.75], from: [1.4, 2.5], a: 60}],
    over: () => S.mode === 'orbit', walking: () => S.mode === 'walk', zone: () => null, eye: () => [pos[0], pos[1], yaw], toOver: () => place(0, 1), look: () => { aim = -34; if (calm) { pit = aim; aim = null; look(); } }}); APP.CAT = CAT; poke();
  for (const i of ['kc', 'kv', 'kf', 'kz']) $(i).addEventListener('click', () => { if (narrow() && kp) panel(kp); }); // 手机上收起面板，才看得见猫
};
function step(dt) {
  if (aim != null) { if (S.mode !== 'walk' || drag) aim = null; else { pit += (aim - pit) * Math.min(1, dt * 2.5); if (Math.abs(aim - pit) < .3) aim = null; look(); } }
  if (S.mode !== 'walk') return; const f = (key.w || key.arrowup ? 1 : 0) - (key.s || key.arrowdown ? 1 : 0) - joy[1], r = (key.d ? 1 : 0) - (key.a ? 1 : 0) + joy[0], t = (key.arrowleft ? 1 : 0) - (key.arrowright ? 1 : 0); if (t) { yaw += t * 75 * dt; look(); } if (!f && !r) return;
  const a = yaw * D, sp = 1.4 * dt, x = pos[0] + (Math.cos(a) * f + Math.sin(a) * r) * sp, y = pos[1] + (Math.sin(a) * f - Math.cos(a) * r) * sp; if (!blocked(x, pos[1])) pos[0] = x; if (!blocked(pos[0], y)) pos[1] = y; look();
}

/* ---------- 操作 ---------- */
let drag = null, moved = 0; const cv = ren.domElement, joy = [0, 0], J = $('joy');
cv.addEventListener('pointerdown', e => { moved = 0; fly = null; drag = [e.clientX, e.clientY]; if (S.mode !== 'orbit') cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (!drag) return; const x = e.clientX - drag[0], y = e.clientY - drag[1]; moved += Math.abs(x) + Math.abs(y); drag = [e.clientX, e.clientY]; if (S.mode === 'orbit') return; const k = cam.fov / box.clientHeight; yaw += x * k; pit = Math.max(-85, Math.min(85, pit + y * k)); look(); });
cv.addEventListener('pointerup', e => { drag = null; if (moved < 6) hit(e); }); cv.addEventListener('pointercancel', () => drag = null);
const zoom = k => { if (S.mode === 'orbit') { cam.position.sub(orb.target).multiplyScalar(k).clampLength(.5, 30).add(orb.target); orb.update(); } else { cam.fov = Math.max(18, Math.min(100, cam.fov * k)); cam.updateProjectionMatrix(); } poke(); };
cv.addEventListener('wheel', e => { if (S.mode === 'orbit') return void (fly = null); e.preventDefault(); zoom(1 + e.deltaY * .0006); }, {passive: false});
const rc = new T.Raycaster;
function hit(e) {
  const b = cv.getBoundingClientRect(); rc.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const h = rc.intersectObjects(items.filter(g => g.visible), true).find(h => !/^(glass|film)$/.test((h.object.userData.m || h.object.material).name)); if (CAT?.pick(rc, h ? h.distance : 99)) { ['iN', 'iS', 'iE', 'iT'].forEach((k, i) => $(k).textContent = CAT_INFO[i]); $('i').hidden = false; if (innerWidth < 761) { $('n').hidden = $('k').hidden = true; ui(); } return; } if (!h) return void ($('i').hidden = true);
  let g = h.object; while (!g.userData.name) g = g.parent; if (g === O.door) toggle('d1'); if (g === O.b1 || g === O.b2) toggle('d2'); if (g === O.stool) toggle('st'); if (O.cur.some(([q]) => q.parent === g)) toggle('cu'); const u = g.userData; $('iN').textContent = u.name; $('iS').textContent = u.size; $('iE').textContent = ['没有拍到，纯推测', '只拍到一部分，或做了简化', '照片里看得清楚'][u.ev]; $('iT').textContent = u.note; $('i').hidden = false; if (innerWidth < 761) { $('n').hidden = $('k').hidden = true; ui(); }
}
addEventListener('keydown', e => { if (/INPUT|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey) return; const k = e.key.toLowerCase(); key[k] = 1; if (S.mode === 'walk' && k.startsWith('arrow')) e.preventDefault(); if (S.mode === 'spot' && (k === 'arrowleft' || k === 'arrowright')) spot(S.spot + (k === 'arrowright' ? 1 : -1)); if (k === 'escape') $('i').hidden = true; if (k === 'h') bare(!document.body.classList.contains('bare')); });
addEventListener('keyup', e => key[e.key.toLowerCase()] = 0); addEventListener('blur', () => { for (const k in key) key[k] = 0; });
const js = e => { const b = J.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1, l = Math.max(1, Math.hypot(x, y)); joy[0] = x / l; joy[1] = y / l; J.firstElementChild.style.transform = `translate(${joy[0] * 34}px,${joy[1] * 34}px)`; }; let jd = 0;
J.addEventListener('pointerdown', e => { jd = 1; J.setPointerCapture(e.pointerId); js(e); }); J.addEventListener('pointermove', e => jd && js(e)); for (const n of ['pointerup', 'pointercancel']) J.addEventListener(n, () => { jd = 0; joy[0] = joy[1] = 0; J.firstElementChild.style.transform = ''; });

/* ---------- 标签和尺寸 ---------- */
const tags = PLACES.map(([n, , , , p], i) => { if (!p) return; const b = document.createElement('button'), s = document.createElement('span'); b.className = 'w'; s.textContent = n; b.append(s, document.createElement('i')); b.onclick = () => place(i); $('wp').append(b); return [V(...p), b]; }).filter(Boolean);
const dims = new T.Group, lm = new T.LineBasicMaterial({color: '#1d2022'}), dl = []; dims.visible = false; sc.add(dims);
for (const [a, b, t] of [[[0, 3.85, .02], [L, 3.85, .02], '约 4.7 m'], [[5.0, 0, .02], [5.0, W, .02], '约 3.5 m'], [[.84, 2.35, .3], [2.065, 2.35, .3], '约 1.2 m'], [[.05, .37, 1.0], [.05, 1.56, 1.0], '约 1.19 m'], [[2.86, 2.44, .8], [3.42, 2.44, .8], '约 0.56 m']]) { dims.add(new T.Line(new T.BufferGeometry().setFromPoints([V(...a), V(...b)]), lm)); for (const p of [a, b]) { const q = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) ? [0, .08] : [.08, 0]; dims.add(new T.Line(new T.BufferGeometry().setFromPoints([V(p[0] - q[0], p[1] - q[1], p[2]), V(p[0] + q[0], p[1] + q[1], p[2])]), lm)); } const e = document.createElement('span'); e.className = 'dl'; e.textContent = t; e.hidden = true; $('wp').append(e); dl.push([V(...a.map((v, i) => (v + b[i]) / 2)), e]); }
const OC = OCC(T, ren, sc, () => cam, () => dirty = 1, {screen: false});
function labels() {
  const w = box.clientWidth, h = box.clientHeight, put = (p, e, on, dy) => { const q = p.clone().project(cam), v = on && q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1 && OC.vis(e, p, dy === '-50%' ? .3 : .6); e.hidden = !v; if (v) e.style.transform = `translate(-50%,${dy}) translate(${(q.x + 1) / 2 * w}px,${(1 - q.y) / 2 * h}px)`; };
  for (const [p, e] of tags) put(p, e, S.tags && S.mode === 'orbit' && S.place === 0 && !S.roof, '-100%'); for (const [p, e] of dl) put(p, e, S.dims, '-50%');
}

/* ---------- 界面 ---------- */
const press = (i, v) => $(i).setAttribute('aria-pressed', !!v), bare = v => { document.body.classList.toggle('bare', v); $('sh').hidden = !v; };
let kp = 0; const narrow = () => innerWidth < 761;
function panel(i) { kp = kp === i ? 0 : i; if (kp && narrow()) { $('n').hidden = true; $('i').hidden = true; } ui(); }
function ui() {
  const m = S.mode; press('M0', m === 'orbit'); press('M1', m === 'walk'); press('M2', m === 'spot'); press('K1', kp === 1); press('K4', kp === 4); press('K5', !$('n').hidden); $('k').hidden = !kp; $('P1').hidden = kp !== 1; $('P4').hidden = kp !== 4; $('kh').textContent = kp === 1 ? '动一动' : '地方'; document.body.classList.toggle('wk', m !== 'orbit');
  press('la', S.la); for (const [k, a, b] of [['cu', '拉开窗帘', '拉上窗帘'], ['d1', '打开房门', '关上房门'], ['d2', '打开阳台门', '关上阳台门'], ['st', '推回抽屉凳', '拉出抽屉凳']]) { press(k, goal[k]); $(k).textContent = goal[k] ? b : a; } press('rf', S.roof); $('rf').textContent = S.roof ? '掀开天花板' : '盖上天花板'; $('rf').disabled = m !== 'orbit'; press('ty', S.day); press('tn', !S.day); press('ds', S.dims); press('ev', S.ev); $('key').hidden = !S.ev; press('b5', S.tags);
  $('bn').textContent = m === 'spot' ? `${SPOTS[S.spot][0]} ${S.spot + 1}/${SPOTS.length}` : m === 'walk' ? '步行' : PLACES[S.place][0]; $('b0').disabled = $('b1').disabled = m === 'walk'; [...$('vl').children].forEach((b, i) => b.setAttribute('aria-current', m === 'orbit' && i === S.place)); J.hidden = !(m === 'walk' && coarse); CAT?.ui();
  $('h').textContent = m === 'orbit' ? (coarse ? '拖动旋转，双指缩放，点物品看说明' : '拖动旋转，滚轮缩放，点物品看说明') : m === 'walk' ? (coarse ? '拖动画面转头，左下摇杆走动' : '拖动转头，W A S D 走动，点门、窗帘和凳子可以动') : '拖动环看，左右箭头换照片'; poke();
}
function toggle(k) { goal[k] = goal[k] ? 0 : 1; if (k === 'd2' && goal.d2) goal.cu = 1; if (calm) { Object.assign(anim, goal); pose(); } ui(); poke(); }
PLACES.forEach(([n, d], i) => { const b = document.createElement('button'), s = document.createElement('span'), t = document.createElement('small'); s.textContent = n; t.textContent = d; s.append(t); b.append(s); b.onclick = () => { place(i); if (narrow()) panel(4); }; $('vl').append(b); });
$('M0').onclick = () => place(0); $('M1').onclick = walk; $('M2').onclick = () => spot(S.spot); $('K1').onclick = () => panel(1); $('K4').onclick = () => panel(4); $('K5').onclick = () => { $('n').hidden = !$('n').hidden; if (narrow()) kp = 0; ui(); }; $('k').querySelector('.x').onclick = () => panel(kp); $('n').querySelector('.x').onclick = () => { $('n').hidden = true; ui(); }; $('nc').onclick = () => { const c = $('n').classList.toggle('cl'); $('nc').setAttribute('aria-expanded', !c); $('nc').textContent = c ? '＋' : '－'; $('nc').setAttribute('aria-label', c ? '展开说明' : '收起说明'); };
$('la').onclick = () => { S.la ^= 1; light(); ui(); }; for (const k of ['cu', 'd1', 'd2', 'st']) $(k).onclick = () => toggle(k); $('rf').onclick = () => { S.roof ^= 1; show(); light(); ui(); }; $('ty').onclick = () => { S.day = 1; light(); ui(); }; $('tn').onclick = () => { S.day = 0; light(); ui(); }; $('ds').onclick = () => { S.dims ^= 1; dims.visible = !!S.dims; ui(); }; $('ev').onclick = () => { S.ev ^= 1; paint(); ui(); };
$('b0').onclick = () => S.mode === 'spot' ? spot(S.spot - 1) : place(S.place - 1); $('b1').onclick = () => S.mode === 'spot' ? spot(S.spot + 1) : place(S.place + 1); $('b2').onclick = () => zoom(.82); $('b3').onclick = () => zoom(1.22); $('b5').onclick = () => { S.tags ^= 1; ui(); }; $('b6').onclick = () => bare(true); $('sh').onclick = () => bare(false); $('ix').onclick = () => $('i').hidden = true;

/* ---------- 渲染 ---------- */
let AO = null; const cmp = new EffectComposer(ren, new T.WebGLRenderTarget(4, 4, {type: T.HalfFloatType, samples: 4})); cmp.addPass(new RenderPass(sc, cam));
if (!coarse) { const ao = new GTAOPass(sc, cam, 4, 4); ao.updateGtaoMaterial({radius: .25, distanceExponent: 1.2, thickness: .35, scale: 1, samples: 16}); ao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, radiusExponent: 1, rings: 2, samples: 16}); ao.blendIntensity = .8; cmp.addPass(ao); AO = ao; } cmp.addPass(new OutputPass);
function draw() { if (AO) AO.normalMaterial.side = S.mode === 'orbit' && !S.roof ? T.FrontSide : T.DoubleSide; if (shadow) { ren.shadowMap.needsUpdate = true; shadow = 0; } dirty = 0; cmp.render(); OC.tick(); labels(); }
let last = 0; function loop(t) {
  if (!APP.hold) requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t; step(dt);
  if (fly) { fly.t = Math.min(1, fly.t + dt / .9); const k = ss(0, 1, fly.t); cam.position.lerpVectors(fly.a, fly.b, k); orb.target.lerpVectors(fly.c, fly.d, k); if (fly.t >= 1) fly = null; poke(); show(); } if (S.mode === 'orbit') orb.update();
  let ch = 0; for (const k in goal) { const d = goal[k] - anim[k]; if (d) { anim[k] = Math.abs(d) < .012 ? goal[k] : anim[k] + Math.sign(d) * Math.min(Math.abs(d), dt * 1.4); ch = 1; } } if (ch) pose(); if (CAT?.tick(dt)) dirty = 1; if (dirty) { CAT?.detail(); draw(); CAT?.label(); }
}
let APP; const pct = p => { $('lx').textContent = Math.round(p) + '%'; $('lp').setAttribute('stroke-dasharray', `${p} 200`); $('ld').setAttribute('aria-valuenow', Math.round(p)); };
try {
  let n = 0; KIT = await PK.get('kit.bin', k => { n += k; pct(Math.min(88, n / 160995 * 88)); });
  await new Promise(r => setTimeout(r, 20)); materials(); pct(94); await new Promise(r => setTimeout(r, 20)); build(); pct(100);
  APP = window.APP = {S, O, T, M, cam, orb, anim, goal, items, place, spot, walk, light, show, pose, draw, look, lens, fit, poke, blocked, toggle, set: (p, y, t) => { pos = p; yaw = y; pit = t; look(); }, get pos() { return pos; }};
  new ResizeObserver(fit).observe(box); fit(); pose(); if (narrow()) $('n').hidden = true; const go = () => { const i = ['', 'bed', 'vanity', 'desk', 'plants', 'sofa', 'door'].indexOf(location.hash.slice(1)); place(Math.max(0, i), 1); }; go(); addEventListener('hashchange', go); requestAnimationFrame(loop); $('ld').remove(); addCat().catch(e => console.error('猫咪没能加载', e));
} catch (e) { console.error(e); $('lt').textContent = '模型没能加载，请刷新重试。'; }
