// 米兰小屋 · 小房间（平面图右边的卧室）。按五张照片做，坐标和整屋一致（见 rooms/index.js）。
// 硬质家具在 rooms/flat 的零件包里（gen/small_parts.py），这里是墙面、布料、墙上的画和开合。
import * as T from 'three';
import {V, D, canvasTex, rng} from '../../kit.js';
import {surface} from '../sofa/room.js';
import {H, LOW} from '../index.js';

const X1 = 3.905, Y0 = -4.236, Y1 = -1.785, R = rng(53), pick = a => a[Math.floor(R() * a.length)];
export const RECT = [0, X1, Y0, Y1];
// 照片机位：名称, x, y, 眼高, 朝向, 俯仰, 侧倾, 焦距, 半宽, 半高, 空间, 时刻, 灯
export const spots = [
  ['小房间门口看窗', .31, -2.85, 1.55, -11.4, -14.4, 2.4, 669, 750, 560.5, 'small', 14, 0],
  ['小房间床尾看床头', 2.23, -2.52, 1.25, -48, -27, -4, 1040, 525, 700, 'small', 21.75, 1],
];
export const SOLIDS = [[2.5, 3.42, -4.24, -2.24], [3.42, 3.9, -4.24, -2.95], [.28, 1.52, -4.24, -3.7], [1.52, 2.5, -4.24, -3.64], [1.7, 2.18, -3.5, -3.0], [.78, 1.62, -2.12, -1.78], [1.62, 2.52, -2.5, -1.78], [1.25, 1.57, -2.47, -2.12]];

/* ---------- 贴图 ---------- */
// 大块碎拼大理石：白灰底带纹，夹几块褐色
function marble() {
  const px = 380, w = Math.round(X1 * px), h = Math.round((Y1 - Y0) * px), S = [];
  for (let i = 0; i < 20000 && S.length < 420; i++) { const x = -.1 + R() * (X1 + .2), y = -.1 + R() * 2.65, d = .065 + Math.pow(R(), 1.3) * .20; if (!S.some(s => Math.hypot(s[0] - x, s[1] - y) < d)) S.push([x, y]); }
  return canvasTex(w, h, g => {
    g.fillStyle = '#a5a49d'; g.fillRect(0, 0, w, h);
    for (const s of S) {
      let p = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].map(q => [s[0] + q[0], s[1] + q[1]]);
      for (const q of S) { const dx = q[0] - s[0], dy = q[1] - s[1], d = Math.hypot(dx, dy); if (!d || d > 1) continue; const nx = dx / d, ny = dy / d, lim = d / 2 - .0014, o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], da = (a[0] - s[0]) * nx + (a[1] - s[1]) * ny - lim, db = (b[0] - s[0]) * nx + (b[1] - s[1]) * ny - lim; if (da <= 0) o.push(a); if (da * db < 0) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } p = o; if (!p.length) break; }
      if (p.length < 3) continue; const dark = R() < .16 + .16 * Math.sin(s[0] * 2.3 + s[1] * 3.1);
      g.save(); g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * px, h - y * px)); g.closePath(); g.fillStyle = dark ? pick(['#a48e74', '#8d7a63', '#b9a88c', '#77705f', '#9a7f66']) : pick(['#d4d6d1', '#c4c9c5', '#b3bbb7', '#e0e0db', '#cbccc4']); g.fill(); g.clip();
      const cx = s[0] * px, cy = h - s[1] * px; for (let i = 0; i < 9; i++) { g.strokeStyle = dark ? pick(['#5d4f3f', '#d8c9b0']) : pick(['#8b9694', '#a5adab', '#fff']); g.globalAlpha = .10 + R() * .2; g.lineWidth = .7 + R() * 5; const a = R() * 3.1, c = Math.cos(a) * 90, e = Math.sin(a) * 90, ox = R() * 90 - 45, oy = R() * 90 - 45; g.beginPath(); g.moveTo(cx - c + ox, cy - e + oy); g.bezierCurveTo(cx - c * .3 + ox + R() * 30 - 15, cy - e * .3 + oy + R() * 30 - 15, cx + c * .3 + ox + R() * 30 - 15, cy + e * .3 + oy + R() * 30 - 15, cx + c + ox, cy + e + oy); g.stroke(); }
      g.restore();
    }
  });
}
// 白底黑点：一格 1 米，点直径约 2 厘米，间距约 18 厘米
const dots = () => canvasTex(1024, 1024, (g, w) => { g.fillStyle = '#f0f0ec'; g.fillRect(0, 0, w, w); g.fillStyle = '#17171a'; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = (i + (j % 2 ? .75 : .25) + (R() - .5) * .22) * w / 6, y = (j + .5 + (R() - .5) * .22) * w / 6; g.beginPath(); g.ellipse(x, y, 11 + R() * 2, 9 + R() * 2, R() * 3, 0, 7); g.fill(); } }, 1, 1);
const floral = () => canvasTex(512, 320, (g, w, h) => { g.fillStyle = '#f5eae4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { g.fillStyle = '#efc3c8'; g.globalAlpha = .5; g.beginPath(); g.ellipse(R() * w, R() * h, 60, 34, R(), 0, 7); g.fill(); } g.globalAlpha = 1; for (const [x, y] of [[80, 110], [125, 150], [150, 95], [330, 130], [385, 120], [360, 170], [455, 220], [230, 250], [60, 260]]) { g.fillStyle = '#6f8a5a'; g.beginPath(); g.ellipse(x + 22, y + 18, 14, 6, .6, 0, 7); g.fill(); for (let k = 0; k < 6; k++) { const a = k * 1.047; g.fillStyle = k % 2 ? '#c2447e' : '#d8699a'; g.beginPath(); g.ellipse(x + Math.cos(a) * 13, y + Math.sin(a) * 13, 11, 8, a, 0, 7); g.fill(); } g.fillStyle = '#f3d9a0'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } });
const camo = () => canvasTex(512, 512, (g, w) => { g.fillStyle = '#6f6a4e'; g.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { g.fillStyle = pick(['#8d8662', '#a59c78', '#4a4a35', '#5a5a3f', '#b4a987']); g.beginPath(); g.ellipse(R() * w, R() * w, 8 + R() * 26, 6 + R() * 16, R() * 3, 0, 7); g.fill(); } }, 1.4, 1.4);
const stripes = () => canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#efe9df'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c1b20'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 32, w, 18); }, 1, 5);
const leaves = () => canvasTex(256, 256, (g, w) => { g.fillStyle = '#eee9de'; g.fillRect(0, 0, w, w); g.strokeStyle = g.fillStyle = '#5b5d4c'; for (const [x, y, a] of [[60, 60, .4], [180, 90, -.5], [100, 180, .1], [215, 210, .6]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillRect(-1, -34, 2, 68); for (let k = -3; k < 4; k++) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 9, k * 9, 9, 3, s * -.6, 0, 7); g.fill(); } g.restore(); } }, 1, 1);
const damask = () => canvasTex(512, 512, (g, w) => { g.fillStyle = '#b79a3c'; g.fillRect(0, 0, w, w); g.fillStyle = '#e3d9ae'; for (let i = 0; i < 26; i++) { const x = R() * w, y = R() * w; for (let k = 0; k < 6; k++) { const a = k * 1.047 + i; g.globalAlpha = .75; g.beginPath(); g.ellipse(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 18, 10, a, 0, 7); g.fill(); } } });
const weave = () => canvasTex(128, 128, g => { g.fillStyle = '#9b9186'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 8) { g.fillStyle = pick(['#c3b8a8', '#847a70', '#6f675f', '#d0c6b6']); g.fillRect(x + (y % 8 ? 4 : 0), y, 6, 2.4); } }, 7, 12);
const board = () => canvasTex(432, 528, g => { for (let j = 0; j < 11; j++) for (let i = 0; i < 9; i++) { g.fillStyle = (i + j) % 2 ? '#f3f1ec' : '#161515'; g.fillRect(i * 48, j * 48, 48, 48); } g.fillStyle = '#6f94d8'; g.fillRect(3 * 48, 3 * 48, 48, 48); g.fillStyle = '#e8743a'; g.fillRect(8 * 48, 48, 48, 48); });
// 墙上的画片：只按大小、位置和大致颜色重画；日程表只留色块，不写内容
const art = (w, h, f) => canvasTex(w, h, f), noise = (g, w, h, cs, n, s) => { for (let i = 0; i < n; i++) { g.fillStyle = pick(cs); g.globalAlpha = .5; g.beginPath(); g.ellipse(R() * w, R() * h, R() * s + 2, R() * s * .7 + 2, R() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; };
const ART = {
  mountain: () => art(240, 340, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h * .5); s.addColorStop(0, '#d8cdb0'); s.addColorStop(1, '#b9a988'); g.fillStyle = s; g.fillRect(0, 0, w, h); for (const [y, c, k] of [[90, '#6d6a5b', 70], [150, '#4d4c3f', 40], [215, '#35382c', 20]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); g.lineTo(0, y); for (let x = 0; x <= w; x += 20) g.lineTo(x, y - Math.abs(Math.sin(x * .021 + y)) * k - R() * 10); g.lineTo(w, h); g.fill(); } g.fillStyle = '#8a7a52'; g.fillRect(0, 285, w, 55); g.fillStyle = '#efe6d2'; for (const x of [95, 130, 165]) { g.beginPath(); g.ellipse(x, 292, 14, 8, 0, 0, 7); g.fill(); } g.fillStyle = '#b0432b'; g.fillRect(34, 262, 12, 28); }),
  orange: () => art(120, 220, (g, w, h) => { g.fillStyle = '#cf6a33'; g.fillRect(0, 0, w, h); noise(g, w, h * .6, ['#a94f28', '#e08a4c', '#8c4426'], 50, 14); }),
  pink: () => art(110, 170, (g, w, h) => { g.fillStyle = '#e3bfae'; g.fillRect(0, 0, w, h); noise(g, w, h, ['#c86b62', '#f1ddcf', '#9c7a6a'], 60, 8); }),
  dark: () => art(200, 80, (g, w, h) => { g.fillStyle = '#1d1c1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#cfc8bb'; g.beginPath(); g.moveTo(0, 0); g.lineTo(40, 0); g.lineTo(16, h); g.lineTo(0, h); g.fill(); noise(g, w, h, ['#5a5652', '#8f877b'], 18, 6); }),
  gold: () => art(100, 110, (g, w, h) => { g.fillStyle = '#d99a3e'; g.fillRect(0, 0, w, h); noise(g, w, h, ['#a35a22', '#f0c678', '#5a3420'], 30, 12); }),
  books: () => art(320, 200, (g, w, h) => { g.fillStyle = '#e6e2ae'; g.fillRect(0, 0, w, h); noise(g, w, h, ['#c9cf8c', '#f3efcf'], 90, 5); ['#d8bb6a', '#3a322c', '#c1552c', '#2f3322'].forEach((c, i) => { g.fillStyle = c; g.fillRect(32 + i * 66, 48, 56, 82); g.fillStyle = '#efe4c6'; g.fillRect(42 + i * 66, 60, 36, 8); g.beginPath(); g.arc(60 + i * 66, 98, 13, 0, 7); g.fill(); }); }),
  frame: () => art(140, 210, (g, w, h) => { g.fillStyle = '#e9dcc6'; g.fillRect(0, 0, w, h); noise(g, w, h, ['#bfae90', '#d8c39c'], 60, 6); g.fillStyle = '#2b2420'; g.fillRect(34, 60, 68, 92); g.fillStyle = '#7d5a34'; g.fillRect(48, 78, 40, 56); }),
  sheet: () => art(220, 320, (g, w, h) => { g.fillStyle = '#eeebdf'; g.fillRect(0, 0, w, h); ['#2e2b2a', '#4d6a4d', '#23211f', '#d5b24a', '#3a3a3a', '#d0a93f'].forEach((c, i) => { g.fillStyle = c; g.fillRect(20 + i % 3 * 66, 60 + (i / 3 | 0) * 92, 46, 66); g.fillStyle = '#f3efe2'; g.fillRect(30 + i % 3 * 66, 74 + (i / 3 | 0) * 92, 26, 34); }); }),
  land: () => art(260, 160, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#d5c9ae'); s.addColorStop(.48, '#bfb290'); s.addColorStop(.52, '#5d5335'); s.addColorStop(1, '#2f2c1e'); g.fillStyle = s; g.fillRect(0, 0, w, h); }),
  plan: () => art(560, 400, (g, w, h) => { g.fillStyle = '#efedea'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c5c3c6'; g.lineWidth = 1; for (let i = 1; i < 16; i++) { g.strokeRect(20, i * 24, 240, 0); g.strokeRect(300, i * 24, 240, 0); } for (let i = 0; i < 13; i++) { g.fillStyle = pick(['#d8c33e', '#5fa4d6', '#b75aa8', '#9bbf5a', '#e08a45', '#7a7c82']); g.fillRect(70 + (i % 2) * 90, 26 + i * 26, 88, 22); } g.fillStyle = '#7a7c90'; for (const y of [70, 160, 250, 330]) g.fillRect(320, y, 200, 14); g.fillStyle = '#d6d3d0'; g.fillRect(279, 0, 2, h); }),
};

/* ---------- 材质 ---------- */
export function materials(m) {
  const two = {side: T.DoubleSide};
  m('green', '#66b398', .92, {shadowSide: T.DoubleSide}); m('yband', '#dccb8e', .92, two); m('ceilw', '#e6e3dd', .95, {shadowSide: T.DoubleSide}); m('marble', '#fff', .28, {map: marble(), envMapIntensity: .5});
  m('dotw', '#dcdcd9', .95, {map: dots(), ...two}); m('piping', '#8d4a5c', .8); m('floral', '#fff', .95, {map: floral(), ...two}); m('camo', '#fff', .95, {map: camo(), ...two}); m('striped', '#fff', .95, {map: stripes(), ...two}); m('leafbag', '#fff', .95, {map: leaves(), ...two}); m('damask', '#fff', .95, {map: damask()}); m('rug', '#fff', 1, {map: weave()});
  m('quiltw', '#dedcd6', .95, two); m('cush', '#26252a', .95, two); m('scarf', '#e6d3c8', .95, two); m('blackc', '#17161b', .95, two); m('greenc', '#a9c94b', .9, two); m('sheer', '#f4f2ee', .95, {...two, transparent: true, opacity: .74, depthWrite: false});
  m('greyfab', '#6d6e74', .95); m('sheetbr', '#8a7f7c', .95); m('pine', '#c98f4e', .6); m('amber', '#c98a2c', .3); m('amberg', '#e0982f', .1, {transparent: true, opacity: .62, depthWrite: false, emissive: '#e88a1c', emissiveIntensity: .5, envMapIntensity: .9}); m('fila', '#ffe2a0', .5, {emissive: '#ffd27a', emissiveIntensity: 3}); m('bulbw', '#fff', .5, {emissive: '#fff2dc', emissiveIntensity: 1}); m('dollp', '#5d3a8a', .9); m('pinkh', '#e0489a', .5); m('goldf', '#d9a430', .22, {metalness: .85, envMapIntensity: 1.5});
}

/* ---------- 布料 ---------- */
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const wob = (x, y) => Math.sin(x * 7.1 + y * 3.3) * .45 + Math.sin(x * 3.1 - y * 8.3 + 1) * .35 + Math.sin(x * 15 + y * 11) * .2 + Math.sin(y * 19 - x * 6) * .14 + Math.sin(x * 31 + Math.sin(y * 9) * 2) * .08;
const crease = (x, y) => { let s = 0; for (const [a, b, f, k] of [[.9, .4, 3.1, 0], [-.5, .9, 3.7, 2], [.3, -1, 5.3, 4], [1, -.6, 6.1, 1]]) s += Math.pow(1 - Math.abs(Math.sin((a * x + b * y + .10 * Math.sin(x * 5 + y * 4 + k)) * f + k)), 5) * (.5 + .5 * Math.sin(x * 4.1 * b - y * 3.3 * a + k)); return s; };
// 被子：y 从床尾到枕边，x 从走道侧到窗侧；两侧垂下来，走道侧露出一条床单
const TOP = .535;
function duvet() {
  return surface(170, 190, (u, v) => {
    const s = -.10 + 1.12 * u, y = -2.20 - 1.32 * v, edge = .06 + .05 * Math.sin(v * 5 + .6) + .10 * ss(.75, 1, v), e = wob(s * 1.5, y * 1.4), puff = Math.pow(Math.max(0, Math.min(1, u * 5, (1 - u) * 5, v * 7 + .12)), .6);
    let x = 2.52 + edge + s, z = TOP + (.075 + .022 * e + .03 * Math.sin(v * 9 + u * 3) * u + .034 * crease(s, y)) * puff + .012; const over = x - 3.42; if (over > 0) { x = 3.42 + .03 * (1 - Math.exp(-over * 20)); z -= over * 1.25; } const out = -(y + 2.256); return [x, y + .008 * e, out < 0 ? z - Math.min(.30, -out * 3.4) : z];
  }, (u, v) => [u * 1.12, v * 1.32], 1);
}
// 翻折的被头：一道鼓起来的卷边，里面也是黑点
const cuff = () => surface(110, 36, (u, v) => {
  const x = 2.50 + .96 * u, a = v * Math.PI * 1.12, e = wob(x * 1.8, v * 1.3), c = -3.46 - .10 * Math.sin(u * 3 + .4) - .06 * u, r = .15 * (1 + .12 * Math.sin(u * 8)), end = Math.min(1, u * 9 + .1, (1 - u) * 9 + .1), dx = u > .97 ? .02 : 0;
  return [x + dx, c + Math.cos(a) * r, TOP + .012 + Math.max(0, Math.sin(a)) * (.115 + .018 * e + .022 * crease(x, v)) * Math.pow(end, .5) - (u < .05 ? .04 : 0)];
}, (u, v) => [u * .96, v * .5], 1);
const cuffLine = () => { const p = []; for (let i = 0; i <= 40; i++) { const u = .02 + .96 * i / 40, x = 2.50 + .96 * u, c = -3.46 - .10 * Math.sin(u * 3 + .4) - .06 * u, r = .15 * (1 + .12 * Math.sin(u * 8)), a = 1.0, e = wob(x * 1.8, a / Math.PI / 1.12 * 1.3), end = Math.min(1, u * 9 + .1, (1 - u) * 9 + .1); p.push(V(x, c + Math.cos(a) * r, TOP + .014 + Math.sin(a) * (.115 + .018 * e) * Math.sqrt(end))); } return new T.TubeGeometry(new T.CatmullRomCurve3(p), 80, .005, 6); };
// 枕头形状：圆角方块鼓起，局部坐标
const cushion = (rx, ry, rz) => surface(44, 40, (u, v) => { const a = u * Math.PI * 2, b = (v - .5) * Math.PI, k = (c, n) => Math.sign(c) * Math.pow(Math.abs(c), n); return [k(Math.cos(b), .35) * k(Math.cos(a), .45) * rx, k(Math.cos(b), .35) * k(Math.sin(a), .45) * ry, Math.sin(b) * rz * (1 + .08 * Math.sin(a * 3))]; }, (u, v) => { const a = u * Math.PI * 2, c = Math.pow(Math.cos((v - .5) * Math.PI), .35), q = (x, n) => Math.sign(x) * Math.pow(Math.abs(x), n); return [.5 + .5 * c * q(Math.cos(a), .45), .5 + .5 * c * q(Math.sin(a), .45)]; });
// 叠起来的厚被子：边缘圆鼓，表面有褶
const fold = (cx, cy, cz, rx, ry, rz, k) => surface(90, 50, (u, v) => { const a = -u * Math.PI * 2, b = v * Math.PI, q = (c, n) => Math.sign(c) * Math.pow(Math.abs(c), n), x = q(Math.sin(b), .5) * q(Math.cos(a), .6), y = q(Math.sin(b), .5) * q(Math.sin(a), .6), z = q(Math.cos(b), .7), n = 1 + .035 * wob(x * 1.6 + k, y * 1.8 + z) + .02 * Math.sin(x * 22 + y * 9 + k) * Math.abs(z); return [cx + x * rx * n, cy + y * ry * n, cz + z * rz * n]; });
// 对折两次、搭在箱子上的厚被子：侧面有一层层的折线，绗缝线把表面分成格
const quilt = (cx, cy, cz, rx, ry, rz) => surface(170, 110, (u, v) => { const a = -u * Math.PI * 2, b = v * Math.PI, q = (c, n) => Math.sign(c) * Math.pow(Math.abs(c), n), x = q(Math.sin(b), .4) * q(Math.cos(a), .55), y = q(Math.sin(b), .4) * q(Math.sin(a), .55), z = q(Math.cos(b), .75), side = Math.max(0, 1 - Math.pow(Math.abs(z), 4)), lay = Math.pow(Math.abs(Math.cos(z * 5.2 + .25 * Math.sin(x * 4 + y * 3))), 6) * side * (y < .2 ? 1 : .3), sew = Math.pow(Math.abs(Math.sin(x * 5)), .3) * Math.pow(Math.abs(Math.sin(y * 5)), .3), n = 1 + .03 * wob(x * 1.4, y * 1.5 + z) - .07 * lay; return [cx + x * rx * n * (1 - .07 * z), cy + y * ry * n * (1 - .07 * z), cz + z * rz * (1 + .05 * wob(x, y)) + (z > .6 ? .018 * sew : 0)]; });
const cloth = (x, y, z0, z1, w, th, ang, k = 0, uv = [1, 1]) => surface(48, 40, (u, v) => { const a = u * Math.PI * 2, c = Math.cos(ang * D), s = Math.sin(ang * D), t = Math.cos(a) * w * Math.min(1, .55 + v * 3) * (1 + .04 * Math.sin(v * 7 + k)), n = Math.sin(a) * th * Math.min(1, .3 + v * 4) * (1 + .5 * Math.sin(t * 40 + k)); return [x + c * t - s * n, y + s * t + c * n, z0 + (z1 - z0) * v - Math.abs(Math.cos(a)) * .03 * (1 - v)]; }, (u, v) => [u * uv[0], v * uv[1]], 1);

/* ---------- 房间 ---------- */
// reg(名称, 尺寸, 依据, 说明)
export function build({reg, add, quad, kit, WI, DO}) {
  const O = {}, hi = g => (g.userData.hi = 1, g), k = (n, ...u) => kit(reg(...u), n), eye = [2, -3, 1.4];
  const pane = (g, w, h, map, x, y, z, ry, rz = 0) => { const o = add(g, new T.PlaneGeometry(w, h), 'paper'); o.material = new T.MeshStandardMaterial({map, roughness: .85, envMapIntensity: .25}); o.position.copy(V(x, y, z)); o.rotation.set(0, ry, rz); return o; };
  // 左墙上的画，看过去时 x 增大是向右（ry = 0 时面朝 -y）
  const onL = (g, x, z, w, h, map, y = Y1 - .004) => pane(g, w, h, map, x, y, z, 0), onR = (g, x, z, w, h, map, r = 0) => pane(g, w, h, map, x, Y0 + .005, z, Math.PI, r);
  const yb = hi(reg('黄色块', '高约 0.70 米', 2, '从棋盘格画后面开始，绕过墙角到窗边。照片都偏色，黄色是综合几张判断的。')), z0 = 1.11, z1 = 1.81;
  quad(yb, [2.26, Y1 - .002, z0], [X1, Y1 - .002, z0], [X1, Y1 - .002, z1], [2.26, Y1 - .002, z1], 'yband', eye); quad(yb, [X1 - .002, Y1, z0], [X1 - .002, WI[1], z0], [X1 - .002, WI[1], z1], [X1 - .002, Y1, z1], 'yband', eye);
  // 俯瞰时矮墙的绿色内面
  const lw = reg('绿墙', '', 2, '俯瞰时墙只画到 1.15 米高。'), lq = (a, b, h = LOW) => quad(lw, [...a, 0], [...b, 0], [...b, h], [...a, h], 'green', eye); lw.userData.low = 1; const e = .003;
  lq([0, Y0 + e], [X1, Y0 + e]); lq([0, Y1 - e], [X1, Y1 - e]); lq([e, Y0], [e, DO[0]]); lq([e, DO[1]], [e, Y1]); lq([X1 - e, Y0], [X1 - e, WI[0]]); lq([X1 - e, WI[1]], [X1 - e, Y1]); lq([X1 - e, WI[0]], [X1 - e, WI[1]], WI[2]);

  k('s_bed', '床', '约 0.88 × 1.97 米', 2, '灰色软包床头，灰褐色床单。位置和大小照平面图。');
  const du = reg('白底黑点的被子', '', 2, '白底黑色小圆点，被头翻折，镶一道暗红细边。点的位置和褶皱是示意。'); add(du, duvet(), 'dotw'); add(du, cuff(), 'dotw'); add(du, cuffLine(), 'piping');
  const pl = reg('枕头', '', 2, '粉色花枕巾，下面一只是和被子同款的黑点。'), p1 = add(pl, cushion(.33, .21, .06), 'dotw'), p2 = add(pl, cushion(.30, .20, .065), 'floral'); p1.position.copy(V(2.90, -3.84, .60)); p2.position.copy(V(2.86, -4.06, .74)); p2.rotation.x = -.95;
  const cu = reg('黑色靠垫', '', 2, ''), c1 = add(cu, cushion(.20, .20, .06), 'cush'); c1.position.copy(V(3.27, -3.98, .745)); c1.rotation.set(-1.25, 0, -.35);
  k('s_dolls', '床头的两只小玩偶', '', 1, '一只紫色，一只米色。');
  k('s_ward', '白色衣柜', '约 1.20 × 0.52 米，高约 1.77 米', 2, '照片里看得到两扇门，第三扇在画面外，按平面图的位置补上。');
  k('s_desk', '白色书桌', '约 0.95 × 0.58 米', 2, '圆桌腿。位置照平面图。'); k('s_desktop', '书桌上的东西', '', 1, '杯子、卷纸和小瓶子，做了简化。'); k('s_lamp', '黑色长臂台灯', '', 2, '夹在书桌靠床的一角。');
  const bg = reg('书桌上的黑色包', '', 1, ''); add(bg, fold(1.90, -3.90, .85, .19, .15, .12, 3), 'blackc');
  const ch = k('s_chair', '弓形钢管椅', '', 1, '照片里大半被外套盖住，坐垫是推定的。'); const ct = reg('迷彩外套', '', 2, '搭在椅背上，花纹是重新画的。');
  add(ct, surface(60, 60, (u, v) => { const x = 1.69 + .50 * u, a = (v - .5) * 2, d = .055 + .02 * Math.sin(u * 14 + v * 3) + .05 * Math.abs(a), drop = Math.abs(a) < .1 ? 0 : (Math.abs(a) - .1) * (a < 0 ? .62 : .42); return [x + (u - .5) * .10 * Math.abs(a) + .012 * Math.sin(v * 20), -3.05 - Math.sign(a) * Math.min(1, Math.abs(a) * 8) * d, .885 - drop + .012 * wob(u * 2, v * 3) + (Math.abs(a) > .9 ? .03 * Math.sin(u * 9) : 0)]; }, (u, v) => [u, v * 1.8], 1), 'camo'); { const c = V(1.94, -3.26, 0); for (const g of [ch, ct]) { g.rotation.y = 38 * D; g.position.copy(c).sub(c.clone().applyAxisAngle(new T.Vector3(0, 1, 0), 38 * D)); } }
  k('s_shelf', '松木架子', '约 0.80 × 0.30 米，高约 1.62 米', 2, '照片里没拍到左端，长度是推定的。'); k('s_shelfstuff', '架子上的东西', '', 1, '纸箱、灯泡盒、塑料盒和大纸袋，只做大致形状，不带商标。');
  const gb = hi(reg('金色字母 G 气球', '', 2, '放在架子顶上。')), gp = []; for (let i = 0; i <= 26; i++) { const a = (48 + i / 26 * 268) * D; gp.push(V(1.22 + Math.cos(a) * .115, -1.93, 1.785 + Math.sin(a) * .145)); } gp.push(V(1.315, -1.93, 1.765), V(1.25, -1.93, 1.768));
  add(gb, new T.TubeGeometry(new T.CatmullRomCurve3(gp), 90, .040, 16), 'goldf'); for (const q of [gp[0], gp.at(-1)]) { const s = add(gb, new T.SphereGeometry(.040, 16, 12), 'goldf'); s.position.copy(q); }
  const hk = reg('架子上挂的帽子、包和布', '', 1, '黑色棒球帽和小包、印叶子的布袋、绿色的布。'); add(hk, cloth(1.62, -2.13, 1.50, 1.17, .085, .035, 80), 'blackc'); add(hk, cloth(1.63, -2.14, 1.16, .92, .055, .045, 80, 2), 'blackc'); add(hk, cloth(1.66, -1.93, 1.52, 1.22, .10, .03, 85, 1, [2, 1.4]), 'leafbag'); add(hk, cloth(.90, -2.12, 1.02, .62, .06, .02, 5, 3), 'greenc');
  k('s_rack', '黑色挂衣杆', '高约 1.34 米', 2, ''); const cl = reg('挂着的衣服', '', 2, '浅色围巾、黑白条纹上衣和黑色上衣。');
  add(cl, cloth(1.78, -1.95, 1.31, .22, .035, .025, 60, 1), 'scarf'); add(cl, cloth(1.93, -1.95, 1.19, .58, .13, .035, 145, 2), 'striped'); add(cl, cloth(2.06, -1.95, 1.19, .40, .14, .03, 145, 4), 'blackc');
  k('s_box', '白色收纳箱', '', 1, '外面捆着黑色带子，大半被厚被子盖住。'); const ql = reg('叠起来的白色厚被子', '', 2, ''); add(ql, quilt(2.25, -2.26, .55, .27, .25, .27), 'quiltw');
  k('s_carton', '地上的纸箱', '', 2, ''); const mt = reg('黄色花布', '', 1, '铺在挂衣杆下面，边界只拍到一部分。'); quad(mt, [1.63, -2.30, .006], [2.02, -2.30, .006], [2.02, -1.84, .006], [1.63, -1.84, .006], 'damask', eye);
  const rg = reg('床边的编织地毯', '', 1, '照片只拍到一角，大小是推定的。'); quad(rg, [1.98, -3.62, .005], [2.56, -3.62, .005], [2.56, -2.52, .005], [1.98, -2.52, .005], 'rug', eye);
  k('s_irontop', '烫衣板上的东西', '', 1, '橙色盒子、台灯、黄色文件夹、绿瓶子、碗和收纳盒，做了简化。'); k('s_rad', '窗下的暖气', '', 1, '隔着窗帘只看得到一部分。');
  hi(k('s_rod', '窗帘杆', '长约 1.9 米', 2, '')); hi(k('s_shutter', '卷帘', '', 1, '画成只放下一截。')); O.bulb = hi(k('s_bulb', '琥珀色球形灯泡', '', 2, '吊得多低是推定的。')); O.bulb.position.copy(V(2.40, -3.10, H)); O.bulb.traverse(o => o.castShadow = false); O.bulb.userData.lamp = 1;
  const cb = hi(reg('黑白棋盘格画', '约 0.42 × 0.49 米', 2, '有一格蓝色和一格橙色。')); onL(cb, 2.19, 1.665, .42, .49, board(), Y1 - .022); for (const [x, w, h2, z] of [[2.19, .42, .02, 1.91], [2.19, .42, .02, 1.42]]) { const b = add(cb, new T.BoxGeometry(w, .003, .02), 'white'); b.position.copy(V(x, Y1 - .011, z)); } for (const x of [1.98, 2.40]) { const b = add(cb, new T.BoxGeometry(.003, .49, .02), 'white'); b.position.copy(V(x, Y1 - .011, 1.665)); }
  onL(hi(reg('两页日程表', '', 1, '只画了色块，没有照抄内容。')), 2.40, 1.27, .40, .285, ART.plan());
  const ps = hi(reg('墙上贴的画片', '', 2, '按位置、大小和大致颜色重新画，不是原图。')); [['orange', 3.50, 1.485, .10, .19], ['pink', 3.32, 1.365, .087, .145], ['dark', 3.20, 1.465, .163, .065], ['gold', 3.06, 1.525, .08, .09], ['mountain', 2.905, 1.60, .207, .30], ['frame', 3.065, 1.29, .105, .162], ['books', 2.585, 1.495, .275, .18], ['sheet', 2.82, 1.09, .18, .255], ['land', 2.355, 1.275, .21, .135]].forEach(([n, x, z, w, h], i) => onR(ps, x, z, w, h, ART[n](), (i % 3 - 1) * .015));

  // 纱帘：两片，拉开时收到两边
  const cs = hi(reg('白色纱帘', '落地，宽约 1.7 米', 2, '可以拉开。')), P = [[-2.03, -2.88, 0], [-3.74, -2.86, 1]].map(([p, q, i]) => { const o = add(cs, new T.BufferGeometry, 'sheer'); o.userData = {p, q, i}; o.renderOrder = 2; return o; });
  O.setCurtain = v => P.forEach(o => { const {p, q, i} = o.userData, r = p + (q - p) * (1 - .74 * v), am = .020 + .020 * v; o.geometry.dispose(); o.geometry = surface(240, 20, (u, w) => [3.80 + am * Math.sin(u * Math.PI * 2 * 11 + .8 * Math.sin(w * 2 + u * 9)) * (.45 + .55 * w), p + (r - p) * u, 2.885 - 2.86 * w], u => [u * 4, 0], !i); o.castShadow = o.receiveShadow = false; });
  return O;
}
