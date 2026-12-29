// 米兰小屋 · 沙发卧室（有照片的那间）。
// 下面的坐标是照片推算的大小；外壳会按平面图整体缩放（rooms/index.js 的 FIT），界面上写的是缩放后的尺寸。
// 坐标（米）：x 从书架墙到窗墙，y 从沙发墙到床边墙，z 向上。three 里是 (x, z, -y)。
import * as T from 'three';
import {V, D, canvasTex, rng} from '../../kit.js';

export const L = 4.07, W = 3.67, H = 3.12;
const P = .302, Q = .398;                       // 门边柱子：凸出 0.30，宽 0.40
const DOOR = [.38, 1.265, 2.14];                // 门洞 x0, x1, 高
const WIN = [.76, 2.05, .88, 2.69];             // 窗洞 y0, y1, z0, z1

export const info = {
  kit: new URL('./kit.json', import.meta.url),
  size: [L, W, H],
  center: [2.03, 1.8, .75],
  walkStart: {pos: [1.05, 1.5, 1.62], yaw: 28, pit: -8},
  lamp: [2.04, 1.84, 2.93],
  hour: 21.75, doy: 26,
  // 由照片反推的机位：名称, x, y, 眼高, 朝向, 俯仰, 侧倾, 焦距, 半宽, 半高（后三项单位相同）
  spots: [
    ['书架边看床和窗', .92, .35, 1.40, 50.7, -5.3, -3.9, 589.6, 750, 562.5],
    ['书架边看书桌', .89, .59, 1.45, 117.3, -4.9, .6, 589.6, 562.5, 750],
    ['窗边看房门', 3.34, 2.43, 1.51, -134.1, -1.9, .2, 589.6, 562.5, 750],
    ['床边看沙发和窗', 1.30, 2.87, 1.14, -53.5, .6, -1.9, 589.6, 562.5, 750],
    ['沙发正面', 1.74, 2.47, 1.13, -81.2, -2.1, -.4, 1165.8, 562.5, 750],
  ],
  // 行走时的障碍 x0, x1, y0, y1
  solids: [[0, .34, 0, 1.2], [0, .47, 1.17, 1.92], [0, .36, 1.92, 2.34], [0, .98, 2.2, W], [.96, 2.98, 2.68, W], [2.98, L, 2.36, W],
    [2.72, 3.02, 2.36, 2.7], [3.55, L, 1.02, 2.45], [3.18, L, 0, .64], [1.4, 3.18, 0, .9], [1.40, 1.86, .90, 1.50], [2.76, 3.0, .93, 1.14]],
  dims: [
    [[0, -.18, .02], [L, -.18, .02], '3.91 m'], [[-.18, 0, .02], [-.18, W, .02], '3.32 m'], [[-.12, W, 0], [-.12, W, H], '层高 2.98 m'],
    [[.98, 2.64, .02], [2.96, 2.64, .02], '床长 1.90 m'], [[3.12, .66, 2.12], [4.02, .66, 2.12], '衣柜 0.79 m'], [[1.42, .94, .02], [3.14, .94, .02], '沙发 1.65 m'], [[.5, 1.192, 1.13], [.5, 1.898, 1.13], '抽屉柜 0.64 m'],
  ],
};

/* ---------- 贴图 ---------- */
const R = rng(11), pick = a => a[Math.floor(R() * a.length)];

// 碎拼石地面。红褐色石块的位置是从照片量出来的，其余石块按照片的大小和颜色随机生成。
const RUST = [[2.49, 1.95], [2.71, 1.57], [2.43, 1.38], [2.30, 1.52], [2.93, 1.93], [3.25, 2.05], [3.09, 2.22], [2.77, 2.33], [1.81, 2.03], [1.57, 1.73], [1.39, 1.47], [1.77, 1.44], [3.6, 1.77], [1.41, 2.06], [1.01, 2.25], [2.18, 1.73], [1.95, 2.5], [1.35, 2.56], [3.39, 1.38], [2.81, 1.05], [2.38, .99], [3.18, .92], [2.03, 1.32], [.59, 2.12], [3.61, 2.21], [1.30, 1.06], [.9, 1.1], [.62, .85]];
function floorTex() {
  const px = 440, w = Math.round(L * px), h = Math.round(W * px), S = [];
  for (const [x, y] of RUST) S.push([x, y, 1]);
  const near = (x, y, d) => S.some(s => Math.hypot(s[0] - x, s[1] - y) < d);
  for (let i = 0; i < 30000 && S.length < 2100; i++) { const x = -.1 + R() * (L + .2), y = -.1 + R() * (W + .2); if (!near(x, y, .046 + R() * .046)) S.push([x, y, 0]); }
  return canvasTex(w, h, g => {
    g.fillStyle = '#b3a593'; g.fillRect(0, 0, w, h);
    for (const s of S) {
      let p = []; const n = s[2] ? 4 : 9; for (let i = 0; i < n; i++) { const a = s[0] * 9 + i * 6.283 / n + (s[2] ? R() * .5 : 0), r = s[2] ? .036 + R() * .022 : .16; p.push([s[0] + Math.cos(a) * r, s[1] + Math.sin(a) * r]); }
      for (const q of S) {
        const dx = q[0] - s[0], dy = q[1] - s[1], d = Math.hypot(dx, dy); if (!d || d > .32) continue;
        const nx = dx / d, ny = dy / d, lim = d / 2 - .0035, o = [];
        for (let i = 0; i < p.length; i++) {
          const a = p[i], b = p[(i + 1) % p.length], da = (a[0] - s[0]) * nx + (a[1] - s[1]) * ny - lim, db = (b[0] - s[0]) * nx + (b[1] - s[1]) * ny - lim;
          if (da <= 0) o.push(a); if (da * db < 0) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
        }
        p = o; if (!p.length) break;
      }
      if (p.length < 3) continue;
      const c = s[2] ? pick(['#8a4a2c', '#94532f', '#7c4128']) : pick(['#d3c6b7', '#cabcab', '#d8ccbe', '#c2b3a1', '#c9bbaa', '#b9aa98', '#a69785', '#978978', '#8b7d6d', '#92846f', '#dcd2c6', '#b3a391']);
      g.save(); g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * px, h - y * px)); g.closePath(); g.fillStyle = c; g.fill(); g.clip();
      const cx = s[0] * px, cy = h - s[1] * px;
      for (let i = 0; i < 4; i++) { g.strokeStyle = R() < .5 ? '#7a6a5a' : '#fff8ee'; g.globalAlpha = .08 + R() * .14; g.lineWidth = .6 + R() * 2.5; g.beginPath(); g.moveTo(cx - 60 + R() * 120, cy - 60); g.quadraticCurveTo(cx + R() * 60 - 30, cy, cx - 60 + R() * 120, cy + 60); g.stroke(); }
      g.restore();
    }
  });
}
const grain = (a, b, rx, ry, up = 0, n = 200) => canvasTex(512, 512, (g, w, h) => {
  if (up) { g.translate(0, h); g.rotate(-Math.PI / 2); }
  g.fillStyle = a; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const y = R() * h, d = R() * 16 - 8; g.strokeStyle = b; g.globalAlpha = .03 + R() * .07; g.lineWidth = 1 + R() * 9; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + d, w * .7, y - d, w, y); g.stroke(); }
}, rx, ry);
const speck = (c, k, n = 2600, rep = 4) => canvasTex(256, 256, (g, w) => { g.fillStyle = c; g.fillRect(0, 0, w, w); for (let i = 0; i < n; i++) { g.fillStyle = R() < .5 ? `rgba(0,0,0,${k})` : `rgba(255,255,255,${k})`; g.fillRect(R() * w, R() * w, 1 + R() * 3, 1); } }, rep, rep);
const flowers = (g, x, y, s) => { for (let i = 0; i < 5; i++) { const a = i * 1.257 + x; g.fillStyle = '#f7f2e6'; g.beginPath(); g.ellipse(x + Math.cos(a) * s * .6, y + Math.sin(a) * s * .6, s * .5, s * .4, a, 0, 7); g.fill(); } g.fillStyle = '#c79a2a'; g.beginPath(); g.arc(x, y, s * .2, 0, 7); g.fill(); };
const duvetTex = () => canvasTex(1024, 1024, (g, w) => {
  g.fillStyle = '#b98a26'; g.fillRect(0, 0, w, w);
  for (const [x, y] of [[190, 220], [640, 150], [420, 560], [860, 520], [180, 820], [690, 860]]) for (let i = 0; i < 9; i++) flowers(g, x + (R() - .5) * 130, y + (R() - .5) * 100, 15);
  for (let i = 0; i < 14; i++) flowers(g, R() * w, R() * w, 9);
}, 1, 1);
const leopard = () => canvasTex(512, 512, (g, w) => {
  g.fillStyle = '#b89d7e'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 1400; i++) { g.fillStyle = pick(['#b59a78', '#d8c4a8', '#a98c69']); g.fillRect(R() * w, R() * w, 2, 5); }
  for (let i = 0; i < 330; i++) { const x = R() * w, y = R() * w, r = 8 + R() * 7; g.fillStyle = '#8d6b48'; g.beginPath(); g.arc(x, y, r * .7, 0, 7); g.fill(); g.strokeStyle = '#2d2119'; g.lineWidth = 5; for (let k = 0; k < 3; k++) { const a = R() * 7; g.beginPath(); g.arc(x, y, r, a, a + .9 + R() * .7); g.stroke(); } }
}, 2.6, 2.6);
const cells = (nx, ny, extra = []) => canvasTex(nx * 48, ny * 48, g => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { g.fillStyle = (i + j) % 2 ? '#f3f1ec' : '#161515'; g.fillRect(i * 48, j * 48, 48, 48); } for (const [i, j, c] of extra) { g.fillStyle = c; g.fillRect(i * 48, j * 48, 48, 48); } });
const curtainTex = () => canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#e2dddf'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = '#fbf8f4'; g.fillRect(i * 32 + 6, 0, 4, h); g.fillStyle = '#d5cfd4'; g.fillRect(i * 32 + 18, 0, 6, h); } }, 1, 1);

// 墙上的画：按照片的构图重画，不是原图
const sheet = k => canvasTex(420, 594, (g, w, h) => { // A3 节点大样图
  g.fillStyle = '#eeebee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3b3a45'; const ln = (a, b, c, d, t = 2) => { g.lineWidth = t; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  if (k === 0) { ln(200, 140, 200, 440, 9); ln(200, 140, 270, 140, 7); ln(200, 440, 270, 440, 7); g.lineWidth = 3; g.strokeRect(225, 150, 40, 285); ln(90, 230, 170, 230, 3); ln(170, 230, 170, 310, 3); ln(170, 310, 90, 310, 3); }
  if (k === 1) { for (const y of [200, 222, 250, 290]) ln(50, y, 300, y, 4); g.lineWidth = 6; g.strokeRect(215, 290, 80, 80); ln(215, 190, 330, 190, 9); g.lineWidth = 2; g.strokeRect(250, 70, 130, 40); ln(310, 70, 330, 110); }
  if (k === 2) { ln(60, 130, 330, 110, 6); g.lineWidth = 4; g.strokeRect(20, 235, 185, 60); g.strokeRect(225, 125, 95, 290); ln(110, 140, 110, 235, 3); ln(130, 140, 130, 235, 3); ln(225, 415, 330, 420, 9); ln(330, 420, 390, 480, 2); }
  g.globalAlpha = .7; for (let i = 0; i < 26; i++) { const y = 70 + i * 13; ln(345, y, 345 + 20 + R() * 45, y, 2); } for (let i = 0; i < 9; i++) ln(30, 80 + i * 38, 60 + R() * 40, 80 + i * 38, 2);
  ln(60, 520, 330, 512, 5); ln(60, 540, 250, 536, 2); g.beginPath(); g.arc(40, 560, 16, 0, 7); g.fillStyle = '#777'; g.fill();
});
const poster = () => canvasTex(600, 850, (g, w, h) => {
  const b = g.createLinearGradient(0, 0, w, h); b.addColorStop(0, '#4d2f6b'); b.addColorStop(.4, '#a03f33'); b.addColorStop(.7, '#cf7a4c'); b.addColorStop(1, '#86649a'); g.fillStyle = b; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.strokeStyle = pick(['#f3b98a', '#5b3b80', '#d96a4d', '#f0d0c0']); g.globalAlpha = .16; g.lineWidth = 14 + R() * 40; g.beginPath(); const y = R() * h; g.moveTo(-20, y); g.bezierCurveTo(w * .3, y - 190 + R() * 90, w * .7, y + 160, w + 20, y - 120 + R() * 200); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = '#e9c08a'; g.beginPath(); g.ellipse(285, 170, 58, 84, .1, 0, 7); g.fill(); g.beginPath(); g.moveTo(330, 150); g.quadraticCurveTo(390, 260, 345, 330); g.lineTo(290, 250); g.fill();
  g.fillStyle = '#e8b79a'; g.beginPath(); g.ellipse(280, 160, 34, 46, 0, 0, 7); g.fill(); g.fillRect(262, 195, 34, 50); g.strokeStyle = '#e8b79a'; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(215, 260); g.lineTo(178, 400); g.lineTo(130, 520); g.stroke(); g.beginPath(); g.moveTo(355, 265); g.lineTo(408, 400); g.lineTo(350, 500); g.stroke();
  g.fillStyle = '#aebfd2'; g.beginPath(); g.moveTo(205, 245); g.lineTo(365, 245); g.quadraticCurveTo(330, 380, 372, 500); g.lineTo(345, 560); g.lineTo(225, 560); g.lineTo(200, 500); g.quadraticCurveTo(245, 380, 205, 245); g.fill();
  for (let i = 0; i < 420; i++) { g.fillStyle = pick(['#fff', '#7f93b4', '#e6eef8']); g.fillRect(215 + R() * 145, 250 + R() * 300, 4, 4); }
  g.fillStyle = '#e8b79a'; g.fillRect(222, 555, 54, 90); g.fillRect(296, 555, 54, 90);
  const f = g.createLinearGradient(0, 560, 0, h); f.addColorStop(0, '#0000'); f.addColorStop(.35, '#b98cb0cc'); f.addColorStop(1, '#d9b7cc'); g.fillStyle = f; g.fillRect(0, 560, w, h - 560);
  g.fillStyle = '#1c1420'; g.textAlign = 'center'; const t = (s, y, z, m) => { g.save(); g.font = `700 ${z}px Georgia,"Times New Roman",serif`; const k = m / g.measureText(s).width; g.translate(w / 2, y); g.scale(k, 1.35); g.fillText(s, 0, 0); g.restore(); }; t('TAYLOR SWIFT', 735, 84, 540); t('THE ERAS TOUR', 810, 52, 540);
});
const card = (bg, draw, rep = 0) => canvasTex(300, 400, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); draw(g, w, h); }, rep, rep);
const lines = (g, x, y, w, n, c, s = 12) => { g.fillStyle = c; for (let i = 0; i < n; i++) g.fillRect(x, y + i * s, w * (.7 + R() * .3), 3); };
const blobs = (bg, cs, n = 16, rep = 0) => card(bg, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = pick(cs); g.globalAlpha = .75; g.beginPath(); g.ellipse(R() * w, R() * h, 15 + R() * 60, 12 + R() * 45, R() * 3, 0, 7); g.fill(); } }, rep);
const word = (bg, fg, ws, z) => card(bg, (g, w, h) => { g.fillStyle = fg; g.textAlign = 'center'; g.font = `800 ${z}px Arial,sans-serif`; ws.forEach((s, i) => { g.save(); g.translate(w / 2, (i + .85) * h / ws.length); g.scale(Math.min(1.1, w * .92 / g.measureText(s).width), 1); g.fillText(s, 0, 0); g.restore(); }); });
const stripes = cs => canvasTex(64, 300, (g, w, h) => cs.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h / cs.length, w, h / cs.length + 1); }));
const RAIN = ['#d8322a', '#ee8a22', '#f1d22c', '#2f8a48', '#2b4fa8', '#6b2c86'];

/* ---------- 材质 ---------- */
export function materials(m, gl) {
  m('wall', '#e9dfcd', .95, {shadowSide: T.DoubleSide}); m('ceil', '#d2cac5', .95, {shadowSide: T.DoubleSide}); m('floor', '#fff', .42, {map: floorTex(), envMapIntensity: .45}); m('cut', '#4a423a', 1); m('cornice', '#f4f1ea', .8); m('skirt', '#43261d', .55); m('hall', '#4a4643', 1);
  m('oak', '#fff', .55, {map: grain('#d3b88c', '#8f6c40', 1.6, 1.6)}); m('oakd', '#7c5f3d', .8); m('ashwood', '#fff', .6, {map: grain('#cdbba3', '#947c60', 1.2, 1.2, 1)}); m('wenge', '#fff', .5, {map: grain('#37241f', '#150b09', 1.5, 1.5)});
  m('deskblack', '#211d1c', .45); m('dotcloth', '#fff', .85, {map: canvasTex(256, 256, g => { g.fillStyle = '#efede8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#17171a'; for (const [x, y] of [[64, 64], [192, 192]]) for (const dx of [-256, 0, 256]) { g.beginPath(); g.ellipse(x + dx, y, 46, 46, 0, 0, 7); g.fill(); } }, 4.6, 4.6)});
  m('chev', '#fff', .85, {map: canvasTex(128, 128, g => { g.fillStyle = '#efece6'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#8b8883'; g.lineWidth = 13; for (let y = -32; y < 160; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 32); g.lineTo(128, y); g.stroke(); } }, 12, 12)});
  m('paisley', '#fff', .9, {map: blobs('#6b5140', ['#d9cbb6', '#8d6a4a', '#3b2d28', '#a98d6c', '#efe6d6'], 90, 3)}); m('jute', '#fff', .95, {map: speck('#a58560', .12)}); m('storaged', '#fff', .95, {map: speck('#4b4a4f', .14)});
  m('sheet', '#7d7680', .95); m('bedgrey', '#8d8b98', .9); m('duvet', '#fff', .95, {map: duvetTex(), side: T.DoubleSide}); m('sofacover', '#fff', .95, {map: speck('#d6c281', .05, 1800, 5), side: T.DoubleSide}); m('cloth', '#353439', .95); m('clothd', '#2c2b30', .95, {side: T.DoubleSide}); m('polka', '#fff', .95, {side: T.DoubleSide, map: canvasTex(128, 128, g => { g.fillStyle = '#8f7350'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#e8dfcc'; for (const [x, y] of [[32, 32], [96, 96]]) { g.beginPath(); g.ellipse(x, y, 15, 19, .3, 0, 7); g.fill(); } }, 3, 7)}); m('leopard', '#fff', 1, {map: leopard(), side: T.DoubleSide}); m('canopy', '#958ca2', .92, {side: T.DoubleSide});
  m('pillow', '#fff', .95, {map: canvasTex(256, 64, g => { for (let i = 0; i < 16; i++) { g.fillStyle = '#f3efe8'; g.fillRect(i * 16, 0, 11, 64); g.fillStyle = '#d5cec4'; g.fillRect(i * 16 + 11, 0, 5, 64); } }, 1, 1)});
  m('curtain', '#fff', .95, {map: curtainTex(), side: T.DoubleSide, transparent: true, opacity: .80, depthWrite: false}); m('steel', '#b9bcbf', .32, {metalness: .85, envMapIntensity: .9}); m('brass', '#b08a4a', .4, {metalness: .6}); m('leather', '#17161a', .28, {envMapIntensity: .6}); m('screen', '#20242c', .15, {envMapIntensity: .8});
  m('navycase', '#1c2142', .3, {envMapIntensity: .6}); m('lampshade', '#fdf9f2', .7, {emissive: '#fff6ea', emissiveIntensity: 1.6}); m('shadew', '#f3f0ea', .9, {side: T.DoubleSide}); m('grille', '#6f7378', .5);
  const flat = {black: ['#1b1a1c', .6], dark: ['#38353a', .85], white: ['#f0eeea', .45], whitep: ['#ecebe8', .5], whitew: ['#eeece6', .5], cream: ['#e2d9c2', .7], trim: ['#e2dbcf', .6], doorw: ['#e6dfd2', .55], kick: ['#8e8a88', .5], paper: ['#f1eee9', .9], note: ['#f3e8a8', .9], kraft: ['#b28a5f', .9], kraftl: ['#c5a57e', .9], kraftd: ['#96683a', .9], orangeb: ['#d9792c', .8], orange: ['#dd7a2c', .7], yellow: ['#e9c21f', .6], yellowp: ['#dcae3c', .6], teal: ['#2a9aa3', .5], sky: ['#a9c4dd', .6], royalb: ['#2a55b0', .5], navy: ['#28345a', .7], navyblk: ['#1c1e2a', .95], greyp: ['#7d7f86', .6], greypb: ['#716a6c', .8], greyc: ['#aaa49f', .95], sagec: ['#98a27c', .95], storage: ['#8f8d92', .95], mauve: ['#9a7f8d', .95], redp: ['#c5322a', .45], redcloth: ['#7e2528', .95], greenp: ['#2f9150', .5], jar: ['#8a3a22', .3], winered: ['#5d1f2c', .5], violet: ['#5a3f92', .7], sage: ['#b4c0a8', .4], brownd: ['#5b3a24', .7], bear: ['#6b4229', .9], mat: ['#285f8c', .9], blueback: ['#1b3fae', .7], bluegrey: ['#6b7a9c', .6], suitcaset: ['#b8733a', .45], beigecase: ['#d3c6a8', .5], denim: ['#2e2f36', .95], olivec: ['#4d5742', 1], olive: ['#b7a83f', .6], canvas: ['#e3dccb', .95], canvasp: ['#e6d8cc', .95], tealc: ['#22625f', .9], pinkb: ['#e3aaa4', .55], pinkp: ['#e0a196', .7], leatherb: ['#a7622f', .6], lilac: ['#c3b6d6', .8], stone: ['#d8d3c9', .5], lampbase: ['#e8e5df', .6]};
  for (const k in flat) m(k, ...flat[k]);
  gl('glass', '#9fb8c8', .16); gl('clear', '#e6edf0', .42); gl('clearw', '#eef0f2', .7);
  m('lantern', '#f6f1e6', .9); m('rainbow', '#fff', .35, {map: stripes(RAIN)}); m('out', '#cfd6dd', 1);
}

/* ---------- 布料 ---------- */
const wob = (x, y) => Math.sin(x * 7.1 + y * 3.3) * .45 + Math.sin(x * 3.1 - y * 8.3 + 1) * .35 + Math.sin(x * 15 + y * 11) * .2 + Math.sin(y * 19 - x * 6) * .14 + Math.sin(x * 31 + Math.sin(y * 9) * 2) * .1 + Math.sin(y * 37 + Math.sin(x * 13) * 3) * .09;
// 揉成一团的布：半径随方向平滑起伏，没有接缝
const heap = (cx, cy, cz, rx, ry, rz, k = 0) => surface(80, 44, (u, v) => {
  const a = -u * Math.PI * 2, b = v * Math.PI, x = Math.sin(b) * Math.cos(a), y = Math.sin(b) * Math.sin(a), z = Math.cos(b), n = Math.sin(x * 4 + y * 3 + k) * .12 + Math.sin(y * 7 - z * 5 + x * 2 + k * 2) * .07 + Math.sin(x * 11 + z * 9 - y * 4 + k) * .045;
  return [cx + x * rx * (1 + n), cy + y * ry * (1 + n), cz + (z < 0 ? z * .55 : z) * rz * (1 + n * 1.6)];
});
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// flip 用来翻面：绕 z 轴逆时针、自上而下的曲面要翻，外侧才是正面
// 按参数网格生成曲面，f(u, v) 返回房间坐标 [x, y, z]，uv(u, v) 返回贴图坐标
export function surface(nu, nv, f, uv = (u, v) => [u, v], flip = 0) {
  const p = [], t = [], I = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...V(...f(i / nu, j / nv)).toArray()); t.push(...uv(i / nu, j / nv)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1; flip ? I.push(a, c + 1, b, a, c, c + 1) : I.push(a, b, c + 1, a, c + 1, c); }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(t, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function sofaCover() {
  const x0 = 1.44, x1 = 3.13, y0 = .03, y1 = .80, r = .05;
  const top = (x, y) => { const seat = .435 + .018 * Math.sin((x - 1.6) * 4.6) - .035 * Math.exp(-(((x - 2.36) / .02) ** 2)), back = .745 * (1 - ss(.24, .36, y)) + .43 * ss(.24, .36, y) - .02 * Math.exp(-(((x - 2.36) / .03) ** 2)), arm = Math.max(1 - ss(1.60, 1.70, x), ss(2.90, 3.0, x)) * (.60 - .10 * ss(.35, .8, y)); return Math.max(seat, back, arm); };
  const fold = e => e <= 0 ? [0, 0] : e < r * 1.57 ? [Math.sin(e / r) * r, r * (1 - Math.cos(e / r))] : [r, r + e - r * 1.57];
  const dl = .46, dr = .52, df = .44;
  return surface(150, 130, (u, v) => {
    const s = x0 - dl + (x1 - x0 + dl + dr) * u, t = y0 + (y1 - y0 + df) * v; let x = s, y = t, d = 0, k = 0;
    if (s < x0) { const [a, b] = fold(x0 - s); x = x0 - a; d += b; k = 1; } if (s > x1) { const [a, b] = fold(s - x1); x = x1 + a; d += b; k = 1; } if (t > y1) { const [a, b] = fold(t - y1); y = y1 + a; d = Math.max(d, b) + Math.min(d, b) * .3; k = 1; }
    const e = wob(s * 1.2, t), along = t > y1 ? s : t, h = top(Math.min(x1, Math.max(x0, x)), Math.min(y1, y)), hang = Math.min(1, d / .2) * (.010 + .020 * (.5 + .5 * Math.sin(along * 26 + 2.2 * Math.sin(along * 7))) + .012 * (.5 + .5 * Math.sin(along * 61 + 1)));
    if (s < x0) x -= hang; if (s > x1) x += hang; if (t > y1) y += hang;
    return [x, y, Math.max(.05 + .025 * Math.abs(e), h - d + (k && d > .03 ? 0 : .009 * e))];
  }, (u, v) => [u * 2.6, v * 1.2]);
}
const duvet = () => surface(120, 70, (u, v) => {
  const a = v * 2 - 1, x = 1.04 + 1.02 * u, mid = 3.12 + .04 * Math.sin(u * 5), wd = (.27 + .05 * Math.sin(u * 9)) * Math.min(1, .55 + 4 * u, .5 + 5 * (1 - u)), y = mid + a * wd, e = wob(x * 1.7, y * 1.6);
  return [x + .03 * Math.sin(a * 5), y + .02 * e * (1 - a * a), .537 + (.15 + .035 * Math.sin(u * 7 + 1) + .028 * e) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 2.6)), .6) * Math.min(1, 9 * u + .12, 9 * (1 - u) + .12)];
}, (u, v) => [u * 1.5, v * .9]);
function pillow() {
  return surface(48, 48, (u, v) => { const a = u * Math.PI * 2, b = (v - .5) * Math.PI, k = (c, n) => Math.sign(c) * Math.pow(Math.abs(c), n), cx = k(Math.cos(b), .35) * k(Math.cos(a), .4) * .235, cy = k(Math.cos(b), .35) * k(Math.sin(a), .4) * .165, z = Math.sin(b) * .055; return [cx, cy, z]; }, (u, v) => { const a = u * Math.PI * 2; return [.5 + Math.cos(a) * .5 * Math.cos((v - .5) * Math.PI), .5]; });
}
// 床幔：圆锥顶，环下成褶，左前方留口，前角搭到床沿外
function canopy() {
  const c = [2.97, 3.23], full = Math.PI * 2;
  const cone = surface(72, 8, (u, v) => { const a = u * full, r = .37 * v; return [c[0] + Math.cos(a) * r, Math.min(3.655, c[1] + Math.sin(a) * r), 2.84 - .40 * Math.pow(v, 1.15)]; }, undefined, 1);
  const skirt = surface(560, 60, (u, v) => {
    const o = 33 * Math.pow(v, .7), a0 = (194 + o) * D, a1 = (554 - o) * D, a = a0 + (a1 - a0) * u, ca = Math.cos(a), sa = Math.sin(a), t = Math.pow(v, 1.15);
    const lim = Math.min(ca < 0 ? .66 / -ca : .30 / Math.max(ca, .02), sa < 0 ? .515 / -sa : .40 / Math.max(sa, .02), .80), rad = .37 + (lim - .37) * t, pl = (.011 + .016 * v) * Math.sin(a * 44 + Math.sin(a * 7) * 2 + v * 1.5) + .012 * Math.sin(a * 13 + v * 4) * v;
    const corner = Math.exp(-(((a / D - 222) / 9) ** 2)), low = .56 + .02 * Math.sin(a * 9) - .30 * corner; let x = c[0] + ca * (rad + pl), y = c[1] + sa * (rad + pl) - corner * .10 * t; const z = 2.44 + (low - 2.44) * v;
    return [Math.min(3.42, x), Math.min(3.655, y), z];
  }, undefined, 1);
  return [cone, skirt];
}
// 搭在椅背上的豹纹外套，局部坐标以转椅中心为原点，椅背在 y = -0.25
function coat() {
  const body = surface(72, 46, (u, v) => { const a = u * Math.PI * 2, z = .86 - .69 * v, w = (.235 + .03 * Math.sin(v * 5) + .02 * v) * Math.min(1, .35 + 5 * v), d = (.105 + .035 * Math.sin(v * 3)) * Math.min(1, .3 + 6 * v), k = 1 + .10 * Math.sin(a * 5 + v * 4) * v + .05 * wob(a * 1.1, v * 3), cut = v > .72 ? .05 * Math.sin(a * 3 + 1) * (v - .72) / .28 : 0; return [Math.cos(a) * w * k, -.27 + Math.sin(a) * d * k, z + cut]; }, (u, v) => [u * 1.5, v], 1);
  const hood = surface(40, 26, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI, k = 1 + .10 * wob(a, b * 1.3); return [-.09 + Math.sin(b) * Math.cos(a) * .165 * k, -.345 + Math.sin(b) * Math.sin(a) * .095 * k, .755 + Math.cos(b) * .125 * k]; }, (u, v) => [u, v * .6], 1);
  const sleeve = (x, y, z0, z1, r) => surface(28, 22, (u, v) => { const a = u * Math.PI * 2, q = r * (.75 + .45 * v) * Math.min(1, .3 + 6 * v) * (1 + .09 * wob(a * 1.3, v * 4)); return [x + Math.cos(a) * q + (x < 0 ? -.03 : .03) * Math.sin(v * 3), y + Math.sin(a) * q - .03 * v, z0 + (z1 - z0) * v]; }, (u, v) => [u * .7, v], 1);
  const cap = surface(20, 4, (u, v) => { const a = u * Math.PI * 2; return [Math.cos(a) * .24 * v, -.27 + Math.sin(a) * .1 * v, .20]; });
  return [body, hood, sleeve(-.19, -.31, .66, .24, .062), sleeve(.17, -.30, .60, .14, .06), cap];
}

/* ---------- 房间 ---------- */
// api：reg 登记一件可点的物品，add 加网格，quad 加朝向参考点的面，bx 加方盒，kit 取 Sculta 零件
export function build({reg, add, quad, bx, kit, at, sc, M}) {
  const O = {}, mid = [2, 1.8, 1.5];
  const pane = (g, w, h, map, x, y, z, ry, rough = .85) => { const o = add(g, new T.PlaneGeometry(w, h), 'paper'); o.material = new T.MeshStandardMaterial({map, roughness: rough, envMapIntensity: .25}); o.position.copy(V(x, y, z)); o.rotation.y = ry; return o; };
  const onS = (g, x1, x0, z1, z0, map) => pane(g, x1 - x0, z1 - z0, map, (x0 + x1) / 2, .004, (z0 + z1) / 2, Math.PI);

  const w = reg('墙面', '房间约 3.91 × 3.32 米', 2, '大小以平面图的 12.98 平方米为准，家具的位置和比例来自照片。');
  const wq = (a, b, c, d) => quad(w, a, b, c, d, 'wall', mid);
  wq([DOOR[1], 0, 0], [L, 0, 0], [L, 0, H], [DOOR[1], 0, H]); wq([P, 0, 0], [DOOR[0], 0, 0], [DOOR[0], 0, H], [P, 0, H]); wq([DOOR[0], 0, DOOR[2]], [DOOR[1], 0, DOOR[2]], [DOOR[1], 0, H], [DOOR[0], 0, H]);
  wq([0, W, 0], [L, W, 0], [L, W, H], [0, W, H]); wq([0, Q, 0], [0, W, 0], [0, W, H], [0, Q, H]); wq([P, 0, 0], [P, Q, 0], [P, Q, H], [P, 0, H]); quad(w, [0, Q, 0], [P, Q, 0], [P, Q, H], [0, Q, H], 'wall', [.15, 2, 1.5]);
  const [a, b, c, d] = WIN; wq([L, 0, 0], [L, a, 0], [L, a, H], [L, 0, H]); wq([L, b, 0], [L, W, 0], [L, W, H], [L, b, H]); wq([L, a, 0], [L, b, 0], [L, b, c], [L, a, c]); wq([L, a, d], [L, b, d], [L, b, H], [L, a, H]);
  const wr = [L + .1, 1.4, 1.8], X = L + .26; quad(w, [L, a, c], [X, a, c], [X, a, d], [L, a, d], 'wall', wr); quad(w, [L, b, c], [X, b, c], [X, b, d], [L, b, d], 'wall', wr); quad(w, [L, a, d], [X, a, d], [X, b, d], [L, b, d], 'wall', wr); quad(w, [L, a, c], [X, a, c], [X, b, c], [L, b, c], 'wall', wr);
  const fl = reg('碎拼石地面', '石块约 5 到 15 厘米', 2, '红褐色石块的位置是从照片量的，其他石块按照片的大小和颜色随机生成。'); quad(fl, [0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0], 'floor', mid, [0, 0, 1, 0, 1, 1, 0, 1]);
  const ce = reg('天花板', '层高约 2.98 米', 2, ''); quad(ce, [0, 0, H], [L, 0, H], [L, W, H], [0, W, H], 'ceil', mid);
  const co = reg('顶角线', '', 2, '细的白色线条。'), k = .035, t = .018; bx(co, 0, L, W - t, W, H - k, H, 'cornice'); bx(co, L - t, L, 0, W, H - k, H, 'cornice'); bx(co, P, L, 0, t, H - k, H, 'cornice'); bx(co, 0, t, Q, W, H - k, H, 'cornice'); bx(co, P, P + t, 0, Q, H - k, H, 'cornice'); bx(co, 0, P + t, Q, Q + t, H - k, H, 'cornice');
  const sk = reg('深色踢脚线', '高约 8 厘米', 2, ''), z = .08, s = .012; bx(sk, 0, L, W - s, W, 0, z, 'skirt'); bx(sk, L - s, L, 0, W, 0, z, 'skirt'); bx(sk, 1.31, L, 0, s, 0, z, 'skirt'); bx(sk, 0, s, Q, W, 0, z, 'skirt'); bx(sk, P, P + s, 0, Q, 0, z, 'skirt'); bx(sk, 0, P + s, Q, Q + s, 0, z, 'skirt');
  O.cap = new T.Group; sc.add(O.cap); const e = .1; [[-e, 0, -e, W + e], [L, L + e, -e, W + e], [0, L, -e, 0], [0, L, W, W + e]].forEach(([p, q, r, u]) => quad(O.cap, [p, r, H], [q, r, H], [q, u, H], [p, u, H], 'cut', [2, 2, 9]).castShadow = false); quad(O.cap, [0, 0, H], [P, 0, H], [P, Q, H], [0, Q, H], 'cut', [2, 2, 9]).castShadow = false;
  O.trim = co;

  // 固定的零件：名称, 尺寸, 依据（2 清楚，1 部分或简化，0 没拍到）, 说明
  const K = (n, ...u) => kit(reg(...u), n);
  K('bed', '床', '约 0.85 × 1.90 米', 2, '单人床。灰色软包床架，深灰床单。床尾伸到小白桌旁的部分被床幔挡住。'); K('underbed', '床下的收纳', '', 1, '只看得见箱子的正面。'); K('bedside', '床上的平板和小物件', '', 1, '');
  K('desk', '黑色书桌', '约 0.92 × 1.17 米，高 0.70 米', 2, '台面中间有一道拼缝。桌腿被椅子挡住，是推测的。'); K('desktop', '书桌上的东西', '', 1, '台灯、保温杯、碗、瓶罐和笔，形状做了简化，不带商标。');
  K('dresser', '六抽屉柜', '约 0.64 × 0.43 × 1.06 米', 2, ''); K('dressertop', '抽屉柜上的东西', '', 1, '瓶罐、刷子盒和两只棕熊。');
  K('shelf', '顶天立地书架', '宽约 0.69 米，层板深约 0.30 米', 2, '两根立柱用螺杆顶住天花板。'); const ss1 = K('shelfstuff', '书架上的东西', '', 1, '盒子、文件夹、瓶罐和布包，只做大致形状和颜色。'); K('shelffloor', '书架底层', '', 1, '瓶子、塑料袋和蓝色瑜伽垫。');
  const rb = add(ss1, new T.BoxGeometry(.13, .22, .34), 'rainbow'); rb.position.copy(V(.24, .82, 1.94));
  const pt = reg('波点布袋', '', 1, '挂在书架前沿。'); add(pt, surface(30, 40, (u, v) => [.365 + .018 * Math.sin(u * 16 + v * 4) * (.3 + v), .90 + (u - .5) * (.07 + .17 * Math.min(1, v * 1.6)), .93 - .60 * v]), 'polka');
  for (const [n, m] of [['boots', '短靴'], ['bootsd', '门边的靴子'], ['bootsofa', '沙发旁的鞋']]) K(n, m, '', 1, '');
  K('appliance', '白色箱体', '高约 0.76 米', 1, '在抽屉柜和书桌之间，看不出是什么电器，只按外形做。'); K('appliance2', '黑色纸袋和杂物', '', 1, ''); const tw = reg('搭着的蓝色布', '', 1, '');
  add(tw, surface(40, 30, (u, v) => { const x = .0 + .40 * u, r = Math.max(0, x - .335); return [Math.min(x, .335 + .012 + .006 * Math.sin(v * 40)), 1.95 + .37 * v, .815 + .004 * wob(u * 5, v * 5) - (x > .335 ? r * 2.6 : 0)]; }), 'sky').material.side = T.DoubleSide;
  K('wardrobe', '衣柜', '约 0.79 × 0.55 × 2.01 米', 2, '里面没有拍到，只放了一块层板和一根挂杆。'); K('wardbag', '衣柜顶上的棕色箱子', '', 1, '外面包着透明塑料。'); O.apron = K('apron', '挂在柜门上的衣物', '', 1, '打开柜门时会先收起来。'); K('wardgap', '衣柜和窗之间的板子', '', 1, '');
  O.wd = [1, -1].map(q => { const g = reg('衣柜门', '每扇约 39 厘米宽', 2, '可以开合。'); kit(g, 'wdoor'); g.position.copy(V(q > 0 ? 3.203 : 4.024, .607, 0)); g.scale.x = q; g.userData.s = q; return g; });
  const ck = reg('黑白格子板', '约 0.38 × 0.47 米', 2, '有一格蓝色和一格橙色。'); pane(ck, .42, .49, cells(9, 11, [[3, 3, '#2f5fc4'], [8, 2, '#e08a24']]), 3.198, .295, 1.455, -Math.PI / 2);
  const cd = reg('柜侧的三张卡片', '', 1, ''); [['#7b7480', ['#b8aeb8', '#4b4552']], ['#2b2f63', ['#e0a83a', '#c96b4a']], ['#1a1a1d', ['#e4e0da', '#7c7a80']]].forEach(([p, q], i) => pane(cd, .155, .085, blobs(p, q), 3.198, .425, 1.10 - i * .10, -Math.PI / 2));

  const so = reg('盖着黄布的沙发', '约 1.65 × 0.77 米', 2, '布料的褶皱是示意。沙发本身被布盖住，看不到款式。'); kit(so, 'sofabase'); add(so, sofaCover(), 'sofacover');
  K('sofastuff', '沙发上的东西', '', 1, '灰色收纳箱、粉色板子、帆布包、纸和充电线。'); const cl = reg('收纳箱上的黑色衣服', '', 1, '');
  add(cl, heap(2.80, .58, .68, .21, .18, .12, 1), 'cloth'); add(cl, heap(2.68, .52, .73, .15, .15, .10, 4), 'cloth');
  const jn = reg('沙发扶手上的黑色包', '', 1, ''); add(jn, heap(1.58, .42, .60, .11, .17, .055, 2), 'cloth'); add(jn, heap(1.61, .50, .64, .07, .10, .05, 5), 'cloth');
  at(K('stool', '白色收纳凳', '约 0.29 × 0.27 × 0.29 米', 2, ''), 1.59, 1.12, 43);
  const tb = reg('黑色帆布袋', '', 1, '靠在凳子旁，图案简化成了橙色字块。'); add(tb, surface(40, 30, (u, v) => { const p = u * Math.PI * 2; return [Math.sign(Math.cos(p)) * Math.abs(Math.cos(p)) ** .6 * (.15 - .015 * v) * Math.min(1, 9 * v + .02), Math.sign(Math.sin(p)) * Math.abs(Math.sin(p)) ** .6 * (.05 - .02 * v) * Math.min(1, 9 * v + .02) + .008 * Math.sin(v * 7 + Math.cos(p) * 3), .008 + .36 * v]; }), 'clothd');
  const lt = pane(tb, .20, .09, word('#1b1a1c', '#cf5a24', ['BRERA'], 150), 0, 0, .15, 0); lt.position.copy(V(0, -.062, .13)); lt.rotation.y = 0; const lt2 = lt.clone(); lt2.rotation.y = Math.PI; lt2.position.copy(V(0, .062, .13)); tb.add(lt2); at(tb, 1.72, 1.40, 137);
  at(kit(reg('暖风机', '高约 0.27 米', 2, ''), 'fan'), 2.90, .97, 160); at(kit(reg('转椅', '座高约 46 厘米', 1, '椅背和坐垫大多被外套盖住。'), 'chair'), .70, 2.50, 0);
  const ct = reg('豹纹外套', '', 2, '搭在椅背上，毛绒花纹是重新画的。'); coat().forEach(q => add(ct, q, 'leopard')); at(ct, .68, 2.50, 0); const pb = add(ct, new T.SphereGeometry(1, 28, 18), 'blueback'); pb.scale.set(.040, .088, .02); pb.position.copy(V(.165, -.385, .665));

  K('iron', '烫衣板', '长约 1.12 米，高 0.76 米', 2, '黑白圆点布面，当桌子用。'); K('irontop', '烫衣板上的东西', '', 1, '打印机、纸巾盒、笔记本等。'); K('ironunder', '烫衣板下面', '', 1, '黑色背包、纸袋、红圈水盆和电线。');
  K('tripod', '黑色方盒和三脚架', '盒子约 0.20 米宽，顶高 1.26 米', 2, '有镜头，看起来像投影仪。'); K('wtable', '白色小桌', '约 0.64 米宽', 1, '后半部分被床幔挡住。'); K('wtabletop', '白色小桌上的东西', '', 1, ''); K('cases', '行李箱', '蓝黑色的高约 0.76 米', 1, '桌下还有一只米色的，旁边是黑色背包。');
  K('disc', '地上的蓝灰色圆盖', '直径约 11 厘米', 2, '可能是地漏盖。'); K('plates', '开关和插座', '', 2, '');

  add(reg('黄色碎花被子', '', 2, '花型是重新画的，褶皱是示意。'), duvet(), 'duvet'); const pi = reg('白色条纹枕头', '', 2, ''); add(pi, pillow(), 'pillow'); pi.position.copy(V(2.20, 2.98, .665)); pi.rotation.set(.62, -.06, .0);
  const cn = reg('灰紫色床幔', '顶高约 2.71 米', 2, '挂在天花板的钩子上，前角搭到床沿外。褶皱是示意。'); canopy().forEach(q => add(cn, q, 'canopy')); add(cn, new T.CylinderGeometry(.004, .004, .28, 8), 'cream').position.copy(V(2.97, 3.23, 2.98));

  // 门
  K('casing', '门套', '外沿高 2.09 米', 2, ''); const dr = O.door = kit(reg('房门', '门扇约 0.83 × 2.04 米', 2, '可以开合。门上挂着灰布、外套和小毛巾。'), 'rdoor'); dr.position.copy(V(.383, .012, 0));
  const jk = new T.Group; kit(jk, 'jacket'); jk.position.copy(V(.75, .0, 2.0)); dr.add(jk); add(dr, surface(50, 90, (u, v) => [.16 + .56 * u, .014 + .006 * Math.sin(u * 23 + v * 3) + .004 * Math.sin(v * 44), 1.90 - 1.68 * v]), 'kick').material = Object.assign(M.canopy.clone(), {color: new T.Color('#8f8e98')});
  pane(dr, .23, .10, card('#f4f1ec', g => lines(g, 40, 110, 210, 4, '#6b6872', 50)), .50, .006, 1.96, Math.PI);
  K('bags', '柱子上挂的三个包', '', 1, '米白帆布包、花布包和麻布包，图案做了简化。');

  // 墙上的画
  const ps = reg('演唱会海报', 'A3', 2, '按照片的构图重画，人物只是示意。'); onS(ps, 2.41, 2.11, 1.605, 1.185, poster()); const pc = reg('墙上的卡片', '', 2, '按照片的位置和构图重画。');
  onS(pc, 2.41, 2.253, 1.178, .978, card('#17171a', (g, w) => { g.fillStyle = '#f2f0ea'; for (const x of [20, 110, 200]) { g.beginPath(); g.arc(x + 40, 60, 40, Math.PI, 0); g.rect(x, 60, 80, 65); g.fill(); } lines(g, 22, 165, w * .75, 10, '#9a98a0'); }));
  onS(pc, 2.41, 2.27, .97, .76, word('#f1efea', '#1a1a1c', ['ALWAYS', 'BETA.', 'NEVER', 'WASTE.'], 92)); onS(pc, 2.03, 1.93, 1.17, 1.02, card('#efece6', g => { g.fillStyle = '#c8372b'; g.beginPath(); g.ellipse(150, 120, 115, 78, 0, 0, 7); g.fill(); g.fillStyle = '#3a1512'; g.beginPath(); g.ellipse(150, 118, 72, 32, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(98, 98, 104, 14); lines(g, 45, 245, 210, 5, '#55525a', 20); }));
  onS(pc, 1.90, 1.755, 1.172, .965, card('#f1eff0', g => { g.fillStyle = '#e09a4a'; g.font = '700 34px monospace'; g.fillText('WPITHTENA', 40, 165); g.fillStyle = '#222'; g.fillRect(125, 350, 60, 16); })); onS(pc, 2.17, 2.07, .965, .82, blobs('#141416', ['#57555c', '#9a989e', '#2b2a30'])); onS(pc, 1.475, 1.39, 1.44, 1.36, card('#f0e6a6', g => lines(g, 60, 110, 170, 4, '#8b8352', 55)));
  const dw = reg('三张节点图纸', 'A3', 2, '照片里的家具比例用这三张 A3 图纸和海报做参照。线条是示意。'); [[.19, .49, 1.47, 1.045], [.515, .815, 1.49, 1.07], [.85, 1.15, 1.505, 1.09]].forEach(([p, q, r, u], i) => pane(dw, .297, .42, sheet(i), (p + q) / 2, W - .004, (r + u) / 2, 0));
  const ph = reg('窗边的一排小照片', '', 1, '只表示位置和颜色。'); [[3.52, 1.44, .10, .085, ['#b9b0ac', '#2e2a2c']], [3.25, 1.46, .11, .085, ['#a9b2bf', '#6f5a58']], [3.0, 1.46, .125, .085, ['#c7432a', '#2a1a18']], [2.73, 1.42, .11, .15, ['#8f5c42', '#5a3a30']], [2.49, 1.46, .12, .08, ['#5b1f24', '#e0b880']], [2.29, 1.38, .09, .16, ['#3c3560', '#c9577a']], [2.29, 1.56, .10, .07, ['#efeeec', '#c9c7c4']]].forEach(([yy, zz, ww, hh, cs]) => pane(ph, ww, hh, blobs(cs[0], cs, 9), L - .004, yy, zz, -Math.PI / 2));
  const fg = reg('书桌上的彩虹旗', '', 1, ''), ft = canvasTex(300, 200, (g, w, hh) => { RAIN.forEach((q, i) => { g.fillStyle = q; g.fillRect(0, i * hh / 6, w, hh / 6 + 1); }); ['#111', '#6b4423', '#6cc3e8', '#f0a9bd', '#fff', '#efc62c'].forEach((q, i) => { const r = 150 - i * 22; g.fillStyle = q; g.beginPath(); g.moveTo(0, hh / 2 - r); g.lineTo(r, hh / 2); g.lineTo(0, hh / 2 + r); g.fill(); }); }); const fp = pane(fg, .27, .19, ft, .33, 3.56, .97, 0); fp.material.side = T.DoubleSide; fp.rotation.set(0, .1, -.75);

  // 窗、窗帘、灯
  K('window', '窗户和卷帘盒', '洞口约 1.17 × 1.73 米', 1, '隔着纱帘只能看出轮廓，窗扇分格和窗台高度是推测的。'); K('rod', '窗帘杆', '长约 1.6 米', 2, ''); K('lantern', '白色纸灯笼', '直径约 19 厘米', 2, '');
  const cu = reg('白色条纹纱帘', '宽约 1.4 米', 2, '可以拉开。'); O.cur = [[2.24, 1.36], [.70, 1.36]].map(([p, q], i) => { const o = add(cu, new T.BufferGeometry, 'curtain'); o.userData = {p, q, i}; o.renderOrder = 2; return o; });
  O.setCurtain = v => O.cur.forEach(o => { const {p, q, i} = o.userData, r = p + (q - p) * (1 - .74 * v), n = i ? 15 : 11, am = (i ? .024 : .013) + .022 * v; o.geometry.dispose(); o.geometry = surface(260, 24, (u, w2) => { const j = u * Math.PI * 2 * n, top = 2.93 - .035 * Math.abs(Math.sin(u * Math.PI * (i ? 9 : 7))) * (1 - w2); return [3.965 + am * Math.sin(j + .8 * Math.sin(w2 * 2 + u * 9)) * (.45 + .55 * w2), p + (r - p) * u, top + (.05 - top) * w2]; }, u => [u * 4.2, 0], !i); o.castShadow = o.receiveShadow = false; });
  const lp = O.lamp = kit(reg('吸顶灯', '', 1, '照片里过曝，只能确定它在天花板中间偏书架一侧，灯罩形状是推测的。'), 'lamp'); lp.position.copy(V(2.04, 1.84, H)); lp.traverse(o => o.castShadow = false);
  O.setWard = v => { O.wd.forEach(g => g.rotation.y = g.userData.s * 88 * v * D); O.apron.userData.off = v > .02; }; O.setDoor = v => { O.door.rotation.y = v * 72 * D; };
  return O;
}
