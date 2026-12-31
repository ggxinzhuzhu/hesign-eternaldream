// 北京办公室。坐标（米）：x 从里墙到玻璃隔断再到外间，y 从门窗墙到水槽墙，z 向上。three 里是 (x, z, -y)。
import * as T from 'three';
import {OrbitControls} from './lib/controls/OrbitControls.js';
import {EffectComposer} from './lib/postprocessing/EffectComposer.js';
import {RenderPass} from './lib/postprocessing/RenderPass.js';
import {GTAOPass} from './lib/postprocessing/GTAOPass.js';
import {OutputPass} from './lib/postprocessing/OutputPass.js';
import {RoomEnvironment} from './lib/environments/RoomEnvironment.js';

const $ = i => document.getElementById(i), D = Math.PI / 180, V = (x, y, z) => new T.Vector3(x, z, -y);
const coarse = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const L = 10, W = 5.2, GX = 6.75;                               // 总长、宽、玻璃隔断的位置
const roof = y => 4.50 - .47 * Math.abs(y - 2.62), EAVE = roof(0);
const WINS = [[.63, 2.38, .89, 2.64], [4.90, 6.38, .86, 2.61]], DOOR = [3.68, 4.50, 2.62], REC = .22; // 窗 x0 x1 z0 z1；门 x0 x1 高；洞口深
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
const osb = () => tex(1024, 1024, (g, w) => { g.fillStyle = '#a5835a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { g.save(); g.translate(R() * w, R() * w); g.rotate(R() * 6.3); g.globalAlpha = .55; g.fillStyle = pick(['#a8845a', '#8a6740', '#b99567', '#765535', '#9c774d', '#80603c']); const l = 26 + R() * 62, t = 9 + R() * 20; g.beginPath(); g.moveTo(-l, -t * .4); g.lineTo(l * .7, -t); g.lineTo(l, t * .5); g.lineTo(-l * .6, t); g.fill(); g.restore(); } }, 1.1, 1.1);
// 水泥地：斑驳、裂缝和补过的痕迹，位置从照片量出
function floorTex() {
  const s = 380, w = GX * s | 0, h = W * s | 0; return tex(w, h, g => {
    const P = ([x, y]) => [x * s, h - y * s]; g.fillStyle = '#676d6c'; g.fillRect(0, 0, w, h);
    const cloud = (n, c, r0, r1, a) => { for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h, r = r0 + R() * r1, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c + '00'); g.globalAlpha = a * (.4 + R()); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } };
    cloud(150, '#4b5150', 60, 260, .30); cloud(130, '#7f8583', 40, 200, .24); cloud(700, '#555b5a', 6, 34, .26); cloud(600, '#8a8f8c', 4, 22, .2);
    for (let i = 0; i < 260; i++) { g.globalAlpha = .05 + R() * .08; g.strokeStyle = R() < .5 ? '#4f5554' : '#b3b6b3'; g.lineWidth = 1 + R() * 2; const x = R() * w, y = R() * h, a = R() * 7; g.beginPath(); g.arc(x, y, 60 + R() * 260, a, a + .3 + R() * .8); g.stroke(); }
    const line = (pts, c, lw, a, j = 7) => { g.lineCap = 'round'; for (let i = 0; i < pts.length - 1; i++) { const [a0, a1] = P(pts[i]), [b0, b1] = P(pts[i + 1]), n = 22; let px = a0, py = a1; for (let k = 1; k <= n; k++) { const t = k / n, e = k < n ? 1 : 0, x = a0 + (b0 - a0) * t + (R() - .5) * j * e, y = a1 + (b1 - a1) * t + (R() - .5) * j * e; g.globalAlpha = a * (.5 + R() * .5); g.strokeStyle = c; g.lineWidth = lw * (.5 + R()); g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); px = x; py = y; } } };
    const old = [[[5.3, 4.5], [5.24, 4.1], [5.27, 3.76], [5.40, 3.21], [5.44, 2.78], [5.5, 2.2], [5.8, 1.92], [6.05, 1.57], [6.32, .97]], [[3.9, 1.3], [3.73, 1.1], [3.55, .94], [3.4, .83], [3.40, .55]], [[3.4, .83], [3.28, .9]]];
    for (const l of old) { line(l, '#8f9088', 16, .13, 5); line(l, '#a5a59b', 6, .2, 5); line(l, '#b5b3a8', 1.6, .4, 7); }
    line([[5.8, .8], [5.5, .82], [5.35, .92], [5.14, .77], [4.9, .82]], '#33393a', 2.6, .8); line([[6.2, 1.15], [6.0, 1.0], [5.9, .8], [6.1, .7]], '#454b4b', 2.2, .6, 12);
    g.fillStyle = '#959a96'; for (const [x, y, a, b, r] of [[2.88, 1.1, 78, 34, .5], [2.8, 1.02, 50, 30, .2]]) { const [u, v] = P([x, y]); for (let i = 6; i; i--) { g.globalAlpha = .13; g.beginPath(); g.ellipse(u, v, a * i / 5, b * i / 5, r, 0, 7); g.fill(); } }
    for (let i = 0; i < 120; i++) { const e = R() < .55, [u, v] = P(e ? [R() * GX, R() * .5] : [R() * GX, R() * W]); g.globalAlpha = .5 + R() * .4; g.fillStyle = pick(['#d8dad6', '#c5c7c2', '#e6e7e3']); g.beginPath(); g.ellipse(u, v, 1 + R() * (e ? 5 : 2), .8 + R() * (e ? 3 : 1.5), R() * 6, 0, 7); g.fill(); }
  });
}
// 玻璃隔断的渐变膜：u 从水槽墙一侧到窗一侧，全长 5.2 米，高 2.1 米
const smooth = (P, s) => { let i = 0; while (i < P.length - 2 && s > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]], p = P[i - 1] || a, q = P[i + 2] || b, t = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))), t2 = t * t, t3 = t2 * t, k = b[0] - a[0], m0 = (b[1] - p[1]) / (b[0] - p[0]) * k, m1 = (q[1] - a[1]) / (q[0] - a[0]) * k; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * m1; };
function mark(g, x, y, k) { // 标志：弯月、水滴和托着的手
  g.beginPath(); g.moveTo(x + .012 * k, y - .10 * k); g.bezierCurveTo(x - .13 * k, y - .06 * k, x - .12 * k, y + .08 * k, x - .02 * k, y + .092 * k); g.bezierCurveTo(x + .05 * k, y + .095 * k, x + .08 * k, y + .05 * k, x + .115 * k, y + .025 * k); g.bezierCurveTo(x + .10 * k, y + .005 * k, x + .07 * k, y + .03 * k, x + .03 * k, y + .035 * k); g.bezierCurveTo(x - .05 * k, y + .04 * k, x - .08 * k, y - .05 * k, x + .012 * k, y - .10 * k); g.fill();
  g.beginPath(); g.moveTo(x + .045 * k, y - .05 * k); g.bezierCurveTo(x + .085 * k, y + .005 * k, x + .06 * k, y + .018 * k, x + .045 * k, y + .018 * k); g.bezierCurveTo(x + .03 * k, y + .018 * k, x + .008 * k, y + .005 * k, x + .045 * k, y - .05 * k); g.fill();
}
const film = () => tex(4096, 1654, (g, w, h) => {
  const s = w / W, q = g.createLinearGradient(0, 0, 0, h); [[0, '#eef0ec'], [.2, '#dfe9e6'], [.36, '#a9d2d8'], [.5, '#6cb0c9'], [.64, '#3f86c0'], [.8, '#2852b4'], [1, '#1f2f9e']].forEach(([a, c]) => q.addColorStop(a, c)); g.fillStyle = q; g.fillRect(0, 0, w, h);
  const A = [[0, .55], [.55, .8], [1.2, .98], [1.7, 1.13], [2.3, .84], [2.9, .55], [3.5, .70], [3.95, .78], [4.35, 1.12], [4.8, 1.22], [5.2, 1.0]], B = [[0, .85], [.55, .66], [1.2, .72], [1.7, .38], [2.1, .46], [2.55, .84], [3.0, 1.0], [3.45, .72], [3.8, .45], [4.3, .55], [4.8, .92], [5.2, 1.1]];
  g.strokeStyle = '#fff'; for (let i = 0; i <= 26; i++) { const t = i / 26; g.globalAlpha = i % 26 ? .5 : .85; g.lineWidth = i % 26 ? 1.7 : 3; g.beginPath(); for (let x = 0; x <= w; x += 8) { const u = x / s, z = smooth(A, u) * (1 - t) + smooth(B, u) * t + .10 * Math.sin(t * Math.PI) * Math.sin(u * 2.1); g[x ? 'lineTo' : 'moveTo'](x, h - z * s); } g.stroke(); }
  g.fillStyle = '#fff'; g.textAlign = 'center'; for (const y of [4.82, 3.87, 2.99, 1.96, .95]) { const x = (W - y) * s; g.globalAlpha = .85; mark(g, x, h - 1.45 * s, s); g.font = `600 ${.062 * s}px "PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif`; g.fillText('北京鲸霁科技有限公司', x, h - 1.255 * s); g.font = `500 ${.019 * s}px Arial,sans-serif`; g.fillText('BEIJING JINGJI TECHNOLOGY CO., LTD.', x, h - 1.205 * s); }
});
const plaid = () => tex(256, 256, (g, w) => { g.fillStyle = '#dcd8cd'; g.fillRect(0, 0, w, w); for (const [p, q, c] of [[20, 70, '#9a9c9e'], [130, 40, '#b4b4b0']]) { g.fillStyle = c; g.globalAlpha = .75; g.fillRect(p, 0, q, w); g.fillRect(0, p, w, q); } g.globalAlpha = .3; for (let i = 0; i < 3000; i++) { g.fillStyle = R() < .5 ? '#fff' : '#77797c'; g.fillRect(R() * w, R() * w, 3, 1); } }, 1.6, 2);
const fur = (a, b, c) => tex(256, 256, (g, w) => { g.fillStyle = a; g.fillRect(0, 0, w, w); for (let i = 0; i < 5200; i++) { g.strokeStyle = R() < .5 ? b : c; g.globalAlpha = .35; g.lineWidth = 1 + R(); const x = R() * w, y = R() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + R() * 9 - 4, y + 5 + R() * 9); g.stroke(); } }, 2, 2);
// 屏幕画面：不照抄照片里的内容，画的是这间办公室的线框
const screen = lap => tex(1024, 600, (g, w, h) => {
  const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, lap ? '#2b3442' : '#171d29'); q.addColorStop(1, lap ? '#5c5a72' : '#232c3f'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  if (lap) { for (let i = 0; i < 5; i++) { g.globalAlpha = .22; g.fillStyle = ['#8fb6c9', '#c6d7e1', '#e8cdc5', '#a6b8d8', '#fff'][i]; g.beginPath(); g.moveTo(0, h * (.55 + i * .09)); g.bezierCurveTo(w * .3, h * (.35 + i * .1), w * .6, h * (.8 + i * .05), w, h * (.45 + i * .11)); g.lineTo(w, h); g.lineTo(0, h); g.fill(); } g.globalAlpha = .9; g.fillStyle = '#10141c'; g.fillRect(0, h - 26, w, 26); return; }
  const O = [w * .50, h * .60], p = (x, y, z) => [O[0] + (x - 5) * 52 - (y - 2.6) * 42, O[1] + (x - 5) * 20 + (y - 2.6) * 26 - z * 50], ln = (...a) => { g.beginPath(); a.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](...p(...v))); g.stroke(); };
  g.lineWidth = 2; g.strokeStyle = '#8fc4d8'; ln([0, 0, 0], [10, 0, 0], [10, 5.2, 0], [0, 5.2, 0], [0, 0, 0]); for (const x of [0, 3.32, 6.75, 10]) ln([x, 0, 0], [x, 0, 3], [x, 2.6, 4.5], [x, 5.2, 3], [x, 5.2, 0]); g.strokeStyle = '#e8b88a'; for (const [y, z] of [[0, 3], [1.3, 3.75], [2.6, 4.5], [3.9, 3.75], [5.2, 3]]) ln([0, y, z], [10, y, z]); g.strokeStyle = '#fff'; ln([.3, .95, .75], [2.4, .95, .75], [2.4, 2.2, .75], [.3, 2.2, .75], [.3, .95, .75]);
  g.fillStyle = '#0f141d'; g.fillRect(0, 0, w, 30); g.fillRect(0, 30, 58, h); g.fillRect(w - 190, 30, 190, h); g.fillStyle = '#5d6b82'; for (let i = 0; i < 9; i++) { g.fillRect(18, 52 + i * 48, 22, 22); g.fillRect(w - 172, 56 + i * 44, 60 + R() * 90, 9); g.fillRect(w - 172, 72 + i * 44, 30 + R() * 60, 6); } g.fillStyle = '#7fa8ff'; g.fillRect(18, 100, 22, 22);
});
const label = (t, bg, fg, w = 512, h = 128, z = 84) => tex(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${z}px Arial,sans-serif`; g.fillText(t, w / 2, h / 2 + 4); });

/* ---------- 材质 ---------- */
function materials() {
  const m = mat, dbl = {side: T.DoubleSide};
  m('wall', '#d9dcde', .92, {shadowSide: T.DoubleSide}); m('wallx', '#cdd0d1', .95, {shadowSide: T.DoubleSide}); m('floor', '#fff', .55, {map: floorTex(), envMapIntensity: .5}); m('floorx', '#8b9090', .85); m('cut', '#6d7274', 1, dbl); m('skirt', '#b4b8ba', .6); m('concrete', '#7a7d7a', .9); m('sill', '#c3d6d1', .15, {envMapIntensity: .8});
  const wa = ['#7d5e40', '#2f2013', '#ad8a60'];
  m('logx', '#fff', .85, {map: wood('#6b5340', '#231811', '#947861', 0, .5, 1.5, 1.7)}); m('logy', '#fff', .85, {map: wood(...wa, 1, 1.5, .5, 1.6)}); m('logz', '#d8c8b8', .85, {map: wood('#745638', '#33241a', '#a17d58', 1, 2, 1)});
  const pl = wood('#7a5a37', '#2c1c10', '#a37d4f', 1, 1.1, .45, 1.8); m('plank1', '#ffffff', .9, {map: pl}); m('plank2', '#d9c9ba', .9, {map: pl}); m('plank3', '#b9ab9e', .9, {map: pl}); m('plank4', '#8f8a84', .95, {map: pl}); m('plankd', '#2a1c12', 1);
  m('osb', '#fff', .85, {map: osb()}); m('steelb', '#3d4a56', .5, {metalness: .3}); m('galv', '#9ba3a6', .38, {metalness: .75, envMapIntensity: .9}); m('radw', '#eeeeea', .4); m('frame', '#3f4d5b', .45, {metalness: .25}); m('hinge', '#8f9698', .35, {metalness: .75, envMapIntensity: .9});
  m('lampbody', '#eef0f1', .5); m('lampglow', '#fff', .6, {emissive: '#f4f8ff', emissiveIntensity: 2.4}); M.lampglow2 = M.lampglow.clone(); M.lampglow2.name = 'lampglow2';
  m('blind', '#cfd4d6', .5, dbl); m('film', '#f4f6f7', .12, {transparent: true, opacity: .2, depthWrite: false, envMapIntensity: 1.4, side: T.DoubleSide}); m('glaze', '#fff', .5, {map: film(), transparent: true, opacity: .96, side: T.DoubleSide, emissive: '#fff', emissiveIntensity: .12}); M.glaze.emissiveMap = M.glaze.map;
  m('fabric', '#1d1d20', .95); m('mesh', '#202226', .85); m('leather', '#1b1b1e', .38, {envMapIntensity: .6}); m('gmg', '#5b5b58', .5); m('coat', '#54193a', .5, {side: T.DoubleSide, envMapIntensity: .5, bumpScale: 5, bumpMap: tex(512, 512, (g, w) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, w); g.filter = 'blur(3px)'; for (let i = 0; i < 90; i++) { g.strokeStyle = R() < .5 ? '#fff' : '#000'; g.globalAlpha = .2 + R() * .3; g.lineWidth = 3 + R() * 9; const x = R() * w, y = R() * w, l = 60 + R() * 200, d = R() * 120 - 60; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d, y + l * .5, x + d * .3, y + l); g.stroke(); } }, 1, 1)}); m('fleece', '#fff', 1, {map: fur('#d9d0bb', '#f3ecdc', '#a99c82'), ...dbl}); m('plaid', '#fff', 1, {map: plaid(), ...dbl}); m('furg', '#fff', 1, {map: fur('#9a9da1', '#c9cbce', '#6d7074'), ...dbl});
  m('scr', '#000', .25, {emissive: '#fff', emissiveMap: screen(0), emissiveIntensity: .9}); m('scl', '#000', .25, {emissive: '#fff', emissiveMap: screen(1), emissiveIntensity: .7}); m('off', '#14161a', .18, {envMapIntensity: .8}); m('sticker', '#fff', .6, {map: label("DON'T DO IT", '#efe9e6', '#7e2a2a')});
  m('signt', '#fff', .6, {transparent: true, map: tex(128, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#e3c987'; g.textAlign = 'center'; g.font = '600 78px "STKaiti","KaiTi","Noto Serif SC",serif'; [...'更纯净的水'].forEach((c, i) => g.fillText(c, w / 2, 92 + i * 94)); g.fillStyle = '#3f8a4b'; g.fillRect(4, 250, 14, 90); })});
  m('leafA', '#4c8a3c', .5, dbl); m('leafB', '#3d5c36', .6, dbl); m('leafC', '#5c5a3a', .75, dbl); m('twig', '#5b4a35', .9);
  const f = {black: ['#1b1c1f', .55], dark: ['#33363a', .7], white: ['#eff0f0', .45], whitep: ['#dfe2e2', .5], doorw: ['#e3e5e4', .5], doorp: ['#eceeed', .45], cab: ['#d9dbda', .5], desktop: ['#f1f2f2', .38], frw: ['#e8eaea', .45], traym: ['#a5aaac', .45], trayd: ['#26282b', .8], lapb: ['#232429', .5], lapg: ['#6d7176', .4], keyb: ['#2b2d31', .6], keyc: ['#8b8f90', .5], kbd: ['#25272b', .6], kbk: ['#34373c', .55], royalb: ['#2f4fa8', .5], greenp: ['#4f9a4a', .5], greenp2: ['#9ccf9a', .5], redn: ['#b3282f', .75], cream: ['#e5dcc6', .85], cream2: ['#ece7dc', .45], paper: ['#f3f2ee', .9], tealp: ['#2f9a98', .45], greyp: ['#8a8f93', .5], plum: ['#4a1c2f', .4], plumd: ['#321321', .4], lilacp: ['#a99fd2', .7], navyblk: ['#20242f', .9], orange: ['#e06a2b', .7], orangel: ['#ea8f4c', .7], orangec: ['#ee5a2c', .5], brownl: ['#a77b59', .7], greyc: ['#a6a9ab', .9], greyd: ['#45494d', .55], prn: ['#e9ebec', .4], kraft: ['#b08a5e', .9], kraftl: ['#cda878', .9], kraftd: ['#8a6440', .85], kraftg: ['#8f8a7c', .95], pcg: ['#5d6266', .5], yellow: ['#ecc22d', .6], yellowg: ['#c9c23c', .6], greenl: ['#2f7d4a', .5], greenb: ['#5e8a63', .7], blueb: ['#38689a', .7], counter: ['#a5a8a6', .55], quartz: ['#eceded', .18], sinkb: ['#1c1e20', .4], blueg: ['#3f7e9c', .35], brass: ['#b4935a', .4], brownj: ['#5b3a28', .3], sky: ['#a8d2e6', .7], glove: ['#dcd08a', .7], redp: ['#b03a34', .5], copper: ['#d0702c', .32], vacv: ['#6d5a9a', .4], signb: ['#4a2d26', .6], note: ['#e8cf4a', .7], boxw: ['#dfe4ea', .8], potb: ['#1d2444', .16], potr: ['#a8483c', .6], potg: ['#4d6a64', .5], soil: ['#3d2c20', 1], cabled: ['#4a4d50', .7]};
  for (const k in f) m(k, ...f[k]); M.potb.envMapIntensity = .9; M.quartz.envMapIntensity = .7; M.copper.metalness = .4;
  const gl = (n, c, o) => m(n, c, .08, {transparent: true, opacity: o, depthWrite: false, envMapIntensity: 1}); gl('glass', '#bcd0d8', .13); gl('clear', '#dfe8ea', .35); gl('pet', '#cfe3e6', .42); gl('jarw', '#c8b48a', .55); gl('plumc', '#7d2a55', .75); gl('plastic', '#eef1f2', .6);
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

// 盆栽：枝条加实例化的叶子
const leafGeo = heart => { const s = new T.BufferGeometry, k = heart ? .42 : .24, P = [0, 0, 0, -k, .28, .08, 0, .3, 0, k, .28, .08, -k * .8, .62, .02, 0, .66, -.06, k * .8, .62, .02, 0, 1, -.22]; s.setAttribute('position', new T.Float32BufferAttribute(P, 3)); s.setIndex([0, 2, 1, 0, 3, 2, 1, 2, 5, 1, 5, 4, 2, 3, 6, 2, 6, 5, 4, 5, 7, 5, 6, 7]); s.computeVertexNormals(); return s; };
function leaves(g, L, m, heart) { const o = new T.InstancedMesh(leafGeo(heart), M[m], L.length), d = new T.Object3D; L.forEach(([p, dir, s, r], i) => { d.position.copy(p); d.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); d.rotateY(r); d.scale.setScalar(s); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }); o.castShadow = o.receiveShadow = true; g.add(o); }
const rdir = (up = .1) => new T.Vector3(R() * 2 - 1, R() * 1.3 - .4 + up, R() * 2 - 1).normalize();
function shrub(g, x, y, z, h, r, n, dry) {
  const A = [], B = []; for (let i = 0; i < n; i++) {
    const a = R() * 6.28, q = r * (.25 + R() * .95), e = V(x + Math.cos(a) * q, y + Math.sin(a) * q, z + h * (.35 + R() * .65)), b = V(x + Math.cos(a) * .03, y + Math.sin(a) * .03, z), c = new T.CatmullRomCurve3([b, b.clone().lerp(e, .45).add(new T.Vector3(R() * .05 - .02, h * .12, R() * .05 - .02)), e]);
    add(g, new T.TubeGeometry(c, 6, .0018 + h * .003, 4), 'twig'); for (let j = 0; j < 46; j++) { const p = c.getPoint(.35 + .65 * R()).add(new T.Vector3((R() - .5) * .11, (R() - .5) * .09, (R() - .5) * .11)); (R() < dry ? B : A).push([p, rdir(), .024 + R() * .024, R() * 6]); } }
  leaves(g, A, 'leafB'); if (B.length) leaves(g, B, 'leafC');
}
function pothos(g, x, y, z) { const A = []; for (let i = 0; i < 44; i++) { const a = R() * 6.28, q = .04 + R() * .2, u = R(), e = V(x + Math.cos(a) * q, y + Math.sin(a) * q, z + .06 + .24 * u - q * .5), b = V(x, y, z), c = new T.CatmullRomCurve3([b, b.clone().lerp(e, .5).add(new T.Vector3(0, .06, 0)), e]); add(g, new T.TubeGeometry(c, 5, .0022, 4), 'leafB'); const d = V(Math.cos(a) + R() * .5, Math.sin(a) + R() * .5, -.1 + u * .5).normalize(); A.push([e, d, .085 + R() * .055, R() * 1.4 - .7]); } leaves(g, A, 'leafA', 1); }

/* ---------- 房间 ---------- */
const O = {}, mid = [3.4, 2.6, 1.5], out = [8.4, 2.6, 1.5];
function build() {
  const S0 = {side: 'y0'}, S1 = {side: 'y1'}, X0 = {side: 'x0'}, X1 = {side: 'x1'};
  // 墙：单面，俯瞰时朝外的那面自动透开
  const w0 = reg('门窗这面墙', '', 2, '一扇大门、两扇窗。', S0), wq = (g, a, b, c, d, m = 'wall', f = mid) => quad(g, a, b, c, d, m, f), yq = (g, y, x0, x1, z0, z1, m, f) => wq(g, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], m, f), H = EAVE + .03;
  const cuts = [0, WINS[0][0], WINS[0][1], DOOR[0], DOOR[1], WINS[1][0], WINS[1][1], GX]; for (const i of [0, 2, 4, 6]) yq(w0, 0, cuts[i], cuts[i + 1], 0, H); yq(w0, 0, DOOR[0], DOOR[1], DOOR[2], H);
  for (const [a, b, c, d] of WINS) { yq(w0, 0, a, b, 0, c); yq(w0, 0, a, b, d, H); const f = [(a + b) / 2, -.1, (c + d) / 2]; for (const x of [a, b]) wq(w0, [x, 0, c], [x, -REC, c], [x, -REC, d], [x, 0, d], 'wall', f); wq(w0, [a, 0, d], [b, 0, d], [b, -REC, d], [a, -REC, d], 'wall', f); wq(w0, [a, 0, c], [b, 0, c], [b, -REC, c], [a, -REC, c], 'wall', f); }
  { const [a, b, d] = DOOR, f = [(a + b) / 2, -.1, 1]; for (const x of [a, b]) wq(w0, [x, 0, 0], [x, -REC, 0], [x, -REC, d], [x, 0, d], 'wall', f); wq(w0, [a, 0, d], [b, 0, d], [b, -REC, d], [a, -REC, d], 'wall', f); quad(w0, [a, 0, .001], [b, 0, .001], [b, -.5, .001], [a, -.5, .001], 'concrete', [a, 0, 2]); }
  const w1 = reg('水槽这面墙', '', 2, '', S1); yq(w1, W, 0, GX, 0, H); const w2 = reg('里墙', '白墙到 2.98 米，上面是欧松板', 2, '', X0); wq(w2, [0, 0, 0], [0, W, 0], [0, W, 2.98], [0, 0, 2.98]);
  const fl = reg('水泥地', '', 2, '裂缝和修补的位置按照片量，细小的斑点是随机的。'); quad(fl, [0, 0, 0], [GX, 0, 0], [GX, W, 0], [0, W, 0], 'floor', mid);
  // 隔断后面：没有拍到
  const NOTE = '照片没有拍到隔断后面，所以是空的。长度按总长 10 米减去里间得出。', q = reg('隔断后面', `约 ${(L - GX).toFixed(2)} × 5.2 米`, 0, NOTE); quad(q, [GX, 0, 0], [L, 0, 0], [L, W, 0], [GX, W, 0], 'floorx', out);
  const a0 = reg('隔断后面的墙', '', 0, NOTE, S0), a1 = reg('隔断后面的墙', '', 0, NOTE, S1), a2 = reg('隔断后面的墙', '', 0, NOTE, X1); yq(a0, 0, GX, L, 0, H, 'wallx', out); yq(a1, W, GX, L, 0, H, 'wallx', out); wq(a2, [L, 0, 0], [L, W, 0], [L, W, H], [L, 0, H], 'wallx', out); wq(a2, [L, 0, H], [L, W, H], [L, 2.62, roof(2.62)], [L, 2.62, roof(2.62)], 'wallx', out);
  O.caps = [['x0', -.12, 0, -.12, W + .12], ['x1', L, L + .12, -.12, W + .12], ['y0', 0, L, -.12, 0], ['y1', 0, L, W, W + .12]].map(([s, a, b, c, d]) => { const g = new T.Group; g.userData.side = s; quad(g, [a, c, s === 'x0' ? 2.98 : H], [b, c, s === 'x0' ? 2.98 : H], [b, d, s === 'x0' ? 2.98 : H], [a, d, s === 'x0' ? 2.98 : H], 'cut', [a, c, 9]).castShadow = false; sc.add(g); return g; });
  kit(reg('踢脚线', '高约 10 厘米', 2, ''), 'skirt'); kit(reg('欧松板山墙', '', 2, '', {top: 1, frame: 1}), 'gable');

  // 屋顶
  kit(reg('旧木檩条', '六根圆木，间距约 65 厘米', 2, '粗细和弯曲是示意。', {top: 1, frame: 1}), 'purlin'); kit(reg('大梁和木屋架', '梁底约 2.95 米，每跨约 3.35 米', 2, '两根大圆木，上面立短柱托着檩条。', {top: 1, frame: 1}), 'beam'); kit(reg('钢梁', '', 2, '靠门窗一侧的深灰色工字钢。', {top: 1, frame: 1}), 'steelbeam');
  const pk = reg('屋顶望板', '屋脊约 4.5 米', 2, '旧木板有宽有窄，每块的宽度是随机排的。', {top: 1}); kit(pk, 'planks');
  kit(reg('里面的两盏灯', '每盏约 1.2 米长', 2, '长条平板灯，吊在檩条下面。', {top: 1, frame: 1}), 'lampA', 'lampAglow'); const lb = reg('门口的两盏灯', '每盏约 1.2 米长', 2, '拍照时没有开。', {top: 1, frame: 1}); kit(lb, 'lampB', 'lampBglow'); lb.traverse(o => { if (o.material === M.lampglow) o.material = M.lampglow2; });
  kit(reg('电线管', '', 1, '', {top: 1, frame: 1}), 'conduit'); kit(reg('暖气管', '', 2, '镀锌管，从屋檐下绕到三组暖气。', S1), 'pipes'); kit(reg('墙角的线', '', 1, '', X0), 'wires');
  kit(reg('暖气片', '高约 1.7 米', 2, '', X0), 'rad1'); kit(reg('暖气片', '高约 1.7 米', 2, '上面贴着三个小冰箱贴。', S1), 'rad2'); kit(reg('暖气片', '', 1, '被格子柜挡住，只看得见上半截。', S1), 'rad3');

  // 门
  kit(reg('门框', '洞口约 0.82 × 2.62 米', 2, '', S0), 'doorframe'); O.door = reg('大门', '约 0.72 米宽', 2, '白色门，黑色智能锁。往外开是按门装在墙外侧推测的。', S0); kit(O.door, 'door'); O.door.position.copy(V(DOOR[0] + .052, -REC, 0)); kit(reg('开关', '', 2, '', S0), 'switches'); kit(reg('插座', '', 2, ''), 'sockets');
  // 百叶窗
  O.blinds = WINS.map(([a, b, c, d], i) => {
    const g = reg(i ? '靠隔断的窗' : '工位对面的窗', i ? '约 1.48 × 1.75 米' : '宽 1.75 米（你量的），高约 1.75 米', 2, '白色百叶帘，可以拉起来。窗外没有拍到。', S0), n = 66, o = new T.InstancedMesh(new T.BoxGeometry(b - a - .03, .0012, .032), M.blind, n); o.castShadow = true; o.frustumCulled = false; g.add(o); bx(g, a + .01, b - .01, -.075, -.035, d - .035, d - .005, 'white'); const bar = bx(g, a + .012, b - .012, -.07, -.04, 0, .018, 'white'); for (const k of [.12, .5, .88]) bx(g, a + (b - a) * k - .001, a + (b - a) * k + .001, -.041, -.039, c + .03, d - .03, 'whitep').userData.cord = 1;
    for (const [p, q_, r, s] of [[a, b, c, c + .05], [a, b, d - .05, d], [a, a + .05, c, d], [b - .05, b, c, d], [(a + b) / 2 - .025, (a + b) / 2 + .025, c, d]]) bx(g, p, q_, -.20, -.15, r, s, 'white'); bx(g, a + .004, b - .004, -REC, -.004, c, c + .014, 'sill'); if (!i) bx(g, a - .06, b + .06, 0, .022, c - .075, c - .005, 'white');
    const gl = quad(g, [a, -.17, c], [b, -.17, c], [b, -.17, d], [a, -.17, d], 'glass', mid); gl.castShadow = false; return {o, n, bar, c: c + .03, d: d - .04, x: (a + b) / 2, cords: g.children.filter(m => m.userData.cord)};
  });
  // 玻璃隔断
  const pt = reg('玻璃隔断', '高约 2.88 米，四块玻璃', 2, '下面贴渐变蓝色膜，带公司名和水波纹；上面是透明玻璃。'); kit(pt, 'partition', 'glasstop'); const pan = (g, ya, yb, x = GX, oy = 0) => { const u0 = (W - ya) / W, u1 = (W - yb) / W; quad(g, [x, ya - oy, .05], [x, yb - oy, .05], [x, yb - oy, 2.08], [x, ya - oy, 2.08], 'glaze', [x - 1, ya - oy, 1], [u0, .024, u1, .024, u1, .99, u0, .99]).castShadow = false; }; pan(pt, 5.15, 3.455); pan(pt, 2.595, 1.325); pan(pt, 1.275, .05);
  O.gdoor = reg('玻璃门', '约 0.8 米宽', 2, '合页在靠窗的一侧，长条把手。往哪边开没有拍到。'); kit(O.gdoor, 'gdoor'); pan(O.gdoor, 3.395, 2.655, 0, 2.645); at(O.gdoor, GX, 2.645);

  // 工位
  const K = (n, ...u) => kit(reg(...u), ...[].concat(n));
  K(['mydesk'], '我的桌子', '宽 1.26 米（你量的），对坐两排共深 1.28 米，高约 0.75 米', 2, '两张桌子背靠背，中间有铝轨和走线盖板。'); K('mydesk2', '旁边的桌子', '宽约 0.8 米', 1, '照片里到里墙还留着约 30 厘米。'); K('drawers', '活动柜', '', 1, ''); K('desktower', '桌下的隔板和盒子', '', 1, '');
  const face = (g, w, h, m, f) => { const p = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(([a, b]) => f(a, b)), n = f(0, 0), e = f(0, 0, 1); const [A, B, C, E] = p; return quad(g, A, B, C, E, m, e, [1, 0, 0, 0, 0, 1, 1, 1]); };
  const rx = ([x, y, z], a) => [x, y * Math.cos(a * D) - z * Math.sin(a * D), y * Math.sin(a * D) + z * Math.cos(a * D)], rz = ([x, y, z], a) => [x * Math.cos(a * D) - y * Math.sin(a * D), x * Math.sin(a * D) + y * Math.cos(a * D), z], mv = (p, x, y, z) => [p[0] + x, p[1] + y, p[2] + z];
  const mo = K('monitor', '显示器', '约 27 寸', 2, '画面换成了这间办公室的线框，没有用照片里的内容。'); face(mo, .592, .334, 'scr', (a, b, d = 0) => mv(rz(mv(rx([a, .0182 + d, b - .167], 4), 0, .005, .279), -5), 1.30, 1.60, .75)).castShadow = false;
  const lp = K('laptop', '笔记本电脑', '约 16 寸，架在支架上', 2, '屏幕下面贴着“DON’T DO IT”。画面换成了普通壁纸。'), lt = (a, b, d = 0) => mv(rz(mv(rx([a, .0045 + d, b], 14), 0, -.108, .155), 32), 1.81, 2.03, .75); face(lp, .34, .192, 'scl', (a, b, d) => lt(a, b + .032, d)).castShadow = false; face(lp, .066, .016, 'sticker', (a, b, d) => lt(a + .035, b + .009, d)).castShadow = false;
  K('keyboard', '键盘', '', 2, '黑色，带掌托。'); K('mouse', '鼠标', '', 2, '人体工学款。'); K('notebook', '红色本子', '', 2, ''); K('tapeA', '卷尺', '', 2, '量这间屋子用的那把。'); K('mug', '酒红色保温杯', '', 2, ''); K('tissue', '纸巾', '', 1, ''); K('pouch', '黑色布袋', '', 1, ''); K('headphones', '白色头戴耳机', '', 2, ''); K('casekey', '耳机盒', '', 1, ''); K('strip', '插线板和电线', '', 1, '橙色网线一直垂到地上。'); K('grain', '桌上的小物件', '', 1, '');
  K('printer', '打印机', '', 2, ''); K('wrapped', '套着塑料膜的设备', '', 1, '看不清是什么，只做外形。'); K('router', '路由器和纸盒', '', 1, '');
  const ch = K('chair', '我的椅子', '', 2, '椅背上搭着酒红色外套，里面是米白色绒毛。'); add(ch, drape(.31, .37, .17, .25, 1.07, .42, 1.0, .37), 'coat'); for (const [x, z, k] of [[-.23, .60, 1], [.24, .62, 5]]) { add(ch, heap(x, .10, z, .075, .15, .13, k), 'coat'); } add(ch, heap(-.02, .10, .54, .15, .06, .07, 1), 'fleece'); add(ch, heap(.11, .06, .53, .09, .07, .05, 3), 'fleece'); at(ch, 1.62, 2.56, 37);
  const c2 = reg('同事的椅子', '', 2, '搭着格纹外套，里面是灰色绒毛。'); kit(c2, 'chair'); add(c2, drape(.25, .28, .07, .11, 1.12, .50, .8), 'plaid'); add(c2, heap(-.12, .235, .86, .12, .05, .22, 2), 'furg'); at(c2, .74, 3.17, 172);
  const gc = K('gaming', '电竞椅', '', 2, ''); gc.scale.y = .87; at(gc, 1.76, .52, 172); at(K('visitor', '网布椅', '', 2, ''), 2.72, 1.72, -88); at(K('bow', '弓形椅', '', 2, ''), .93, 4.86, -6); K('sidecab', '矮柜和双肩包', '', 1, '');
  K('desk2', '同事的桌子', '合起来约 1.8 × 1.3 米', 2, '两张拼在一起，外面一张是圆角。'); K('desk2top', '桌上的东西', '', 1, '显示器、主机、笔筒、台历、书包和文件，形状做了简化。');
  // 茶水角
  K('sink', '水槽柜', '约 1.85 × 0.5 × 0.88 米', 2, '灰色柜门，白色石英石台面，黑色水槽。'); K('sinktop', '台面上的东西', '', 1, '热水壶、微波炉、空气炸锅、咖啡机、大桶水和洗手液。'); K('floorsink', '垃圾桶和大桶水', '', 1, ''); K('vac', '吸尘器', '', 2, '立在架子上充电。');
  const sg = K('sign', '“更纯净的水”木牌', '', 2, '', ); quad(sg, [3.35, 5.163, 1.5], [3.51, 5.163, 1.5], [3.51, 5.163, 1.99], [3.35, 5.163, 1.99], 'signt', [3.4, 4, 1.7]).castShadow = false; sg.userData.side = 'y1'; K('ac', '空调', '', 2, '').userData.side = 'y1';
  K('shelfA', '格子柜', '约 1.13 × 1.47 × 0.39 米', 2, ''); K('shelfAstuff', '柜子里的东西', '', 1, '书、纸、药盒和包，只做大致的样子。'); K('shelfB', '格子柜', '约 1.13 × 1.47 × 0.39 米', 2, ''); K('shelfBstuff', '柜子里的东西', '', 1, ''); K('cardboard', '地上的纸板', '', 1, '');
  K('table', '白色长桌', '约 1.2 × 0.6 × 0.73 米', 2, '');
  shrub(K('potA', '深蓝花盆的绿植', '高约 1.1 米', 2, '枝叶是示意。'), 3.27, .40, .62, .50, .27, 26, .3); shrub(K('potB', '白色花盆的绿植', '高约 1.2 米', 2, '枝叶是示意。'), 6.28, 1.58, .55, .62, .28, 26, .12);
  const pc = K('potC', '两盆绿萝', '', 2, ''); pothos(pc, 5.76, 4.60, 1.58); pothos(pc, 5.80, 4.30, 1.59); shrub(K('potD', '小盆栽', '', 2, ''), 6.5, .42, 1.58, .22, .15, 20, 0);
}

/* ---------- 灯光 ---------- */
const pl = (x, sh) => { const l = new T.PointLight('#f3f6ff', 0, 0, 2); l.position.copy(V(x, 2.6, 3.02)); if (sh) { l.castShadow = true; l.shadow.mapSize.setScalar(coarse ? 1024 : 2048); l.shadow.bias = -.0006; l.shadow.normalBias = .015; l.shadow.radius = 6; l.shadow.camera.near = .1; l.shadow.camera.far = 11; } sc.add(l); return l; };
/*灯*/const LA = pl(1.63, 1), LB = pl(4.97, 1), LS = [[1.63, 1.38], [1.63, 3.9], [4.97, 1.38], [4.97, 3.9]].map(([x, y]) => { const l = new T.PointLight('#f3f6ff', 0, 0, 2); l.position.copy(V(x, y, 2.9)); sc.add(l); return l; });
const hemi = new T.HemisphereLight('#f4f7fb', '#a9a49c', 1), top = new T.DirectionalLight('#fff8ee', 0); top.position.copy(V(1.5, 7, 13)); top.target.position.copy(V(5, 2.6, 0)); top.castShadow = true; top.shadow.mapSize.setScalar(coarse ? 1024 : 2048); top.shadow.bias = -.0004; top.shadow.normalBias = .03; top.shadow.radius = 4; Object.assign(top.shadow.camera, {left: -7, right: 7, top: 6, bottom: -6, near: 2, far: 26}); sc.add(hemi, top, top.target);
const OUT = new T.MeshBasicMaterial({color: '#e4e4e4'}), outs = new T.Group; { const o = new T.Mesh(new T.PlaneGeometry(16, 7), OUT); o.position.copy(V(5, -2.2, 1.7)); o.rotation.y = Math.PI; outs.add(o); sc.add(outs); }

/* ---------- 状态 ---------- */
const S = {mode: 'orbit', la: 1, lb: 1, day: 1, roof: 0, dims: 0, ev: 0, spot: 0, place: 0, tags: 1}, anim = {bl: 0, d1: 0, d2: 0}, goal = {...anim};
let dirty = 1, shadow = 1; const poke = s => { dirty = 1; if (s) shadow = 1; };
function light() {
  const orbit = S.mode === 'orbit', open = orbit && !S.roof, a = S.la, b = S.lb, day = S.day;
  LA.visible = !!a && !open; LB.visible = !!b && !open; LA.intensity = LB.intensity = 7; LS.forEach((l, i) => { l.visible = !open && !!(i < 2 ? a : b); l.intensity = 1.6; });
  top.visible = open; top.intensity = day ? 1.5 : .5 + .35 * (a + b); const n = a + b;
  hemi.intensity = open ? (day ? 1.25 : .55 + .35 * n) : .10 + n * .15 + (day ? .34 : 0); sc.environmentIntensity = .25 + n * .15 + (day ? .25 : 0); hemi.color.set(day || n ? '#f4f7fb' : '#8fa3cf');
  M.lampglow.emissiveIntensity = a ? 2.4 : 0; M.lampglow2.emissiveIntensity = b ? 2.4 : 0; M.glaze.emissiveIntensity = .04 + .05 * n + (day ? .06 : 0);
  ren.toneMappingExposure = open ? .74 : n === 2 ? .74 : n ? .95 : day ? 1.3 : 1.6; OUT.color.copy(day ? GREY() : new T.Color('#1b2233')); sc.background = day || orbit && n ? GREY() : new T.Color('#3b404b'); M.blind.emissive.set('#eef3f6'); M.blind.emissiveIntensity = day ? .12 : 0; poke(1);
}
const dm = new T.Object3D;
function pose() {
  O.door.rotation.y = -anim.d1 * 95 * D; O.gdoor.rotation.y = anim.d2 * 88 * D;
  for (const b of O.blinds) { const h = b.d - b.c, k = 1 - anim.bl * .9; for (let i = 0; i < b.n; i++) { dm.position.copy(V(b.x, -.055, b.d - h * k * (i + .5) / b.n)); dm.rotation.set(-(62 - 50 * anim.bl) * D, 0, 0); dm.updateMatrix(); b.o.setMatrixAt(i, dm.matrix); } b.o.instanceMatrix.needsUpdate = true; b.bar.position.y = b.d - h * k - .012; b.cords.forEach(c => { c.scale.y = k; c.position.y = b.d - h * k / 2; }); } poke(1);
}
const EV = ['#c8553d', '#e2b04a', '#4f8f6a'].map(color => [T.FrontSide, T.DoubleSide].map(side => new T.MeshStandardMaterial({color, roughness: .9, side})));
function show() { // 俯瞰时掀掉屋顶，把朝外的墙和贴在上面的东西收起来
  const orbit = S.mode === 'orbit', c = cam.position, away = {x0: c.x < 0, x1: c.x > L, y0: -c.z < 0, y1: -c.z > W}; let ch = 0; const set = (g, v) => { if (g.visible !== v) { g.visible = v; ch = 1; } };
  for (const g of items) { const u = g.userData; set(g, !(orbit && (u.side && away[u.side] || u.top && !S.roof))); } O.caps.forEach(g => set(g, orbit && !S.roof && !away[g.userData.side])); set(outs, !orbit); if (ch) poke(1);
}
function paint() { for (const g of items) g.traverse(o => { if (!o.isMesh) return; o.userData.m ??= o.material; const t = o.userData.m; o.material = !S.ev || t.transparent && t !== M.glaze ? t : EV[g.userData.ev][t.side === T.DoubleSide ? 1 : 0]; }); poke(1); }

/* ---------- 相机 ---------- */
// 地方：名称, 说明, 俯瞰的目标点, 相机相对位置, 标签位置
const PLACES = [['整间办公室', '10 × 5.2 米', [5.2, 2.5, .3], [-3.8, -9.6, 9.6]], ['我的工位', '桌宽 1.26 米，对面是 1.75 米宽的窗', [1.55, 1.85, .75], [.35, 2.3, 1.75], [1.5, 1.75, 1.35]], ['同事的桌子', '两张拼在一起', [1.0, 3.9, .75], [2.0, -1.9, 1.9], [1.0, 3.95, 1.3]], ['茶水角', '水槽柜、微波炉、空气炸锅', [3.5, 4.95, .95], [-.3, -2.7, 1.5], [3.4, 4.95, 1.45]], ['玻璃隔断', '渐变蓝膜，两边是格子柜', [6.5, 2.6, 1.15], [-4.4, -.5, 2.2], [6.75, 2.9, 2.35]], ['大门', '旁边有绿植和长桌', [4.2, .2, 1.1], [.5, 3.9, 2.2], [4.1, 0, 2.2]], ['隔断后面', '没有拍到，是空的', [8.4, 2.6, .8], [-.5, -4.6, 6.2], [8.4, 2.6, .6]]];
// 由照片反推的机位：名称, x, y, 眼高, 朝向, 俯仰, 侧倾, 焦距, 半宽, 半高
const SPOTS = [['看大门和窗', 3.80, 2.12, 1.53, -113, -6, 1, 598, 562.5, 750], ['看里墙和工位', 3.78, 2.27, 1.53, -179.7, -5, -.3, 598, 562.5, 750], ['看木屋顶', 3.86, 2.24, 1.68, 169.2, 17.8, -1.7, 598, 562.5, 750], ['看茶水角', 4.0, 2.4, 1.62, 101.3, -1, -.6, 598, 562.5, 750], ['看玻璃门', 3.96, 2.43, 1.6, 32.4, -.9, .2, 598, 562.5, 750], ['看隔断和长桌', 4.05, 2.16, 1.6, -32, -1.1, -.2, 598, 562.5, 750], ['我的工位', 2.13, 3.15, 1.62, -117.6, -32.1, 6.9, 1126, 750, 562.5], ['工位和打印机', 1.73, 2.97, 1.36, -132.4, -20.7, 1.2, 1126, 750, 562.5], ['大门近看', 3.08, 2.18, 1.52, -63.4, -5, 1.6, 1126, 562.5, 750], ['抬头看屋架', 2.52, 2.67, 1.79, .2, 34, 1.5, 793, 562.5, 750], ['从隔断往回看', 5.28, 2.28, 1.92, 171.7, 38.6, -4.6, 688, 750, 562.5]];
const orb = new OrbitControls(cam, ren.domElement); orb.enableDamping = !calm; orb.minDistance = .5; orb.maxDistance = 30; orb.maxPolarAngle = 1.52; orb.addEventListener('change', () => { show(); poke(); });
let pos = [4.1, .5, 1.6], yaw = 125, pit = -8, roll = 0, fly = null; const key = {};
const tall = () => cam.aspect < .8;
function lens() { const m = S.mode, s = SPOTS[S.spot]; cam.fov = m === 'orbit' ? (tall() ? 54 : 36) : m === 'walk' ? (tall() ? 82 : 68) : Math.min(100, 2 * Math.atan(Math.max(s[9] / s[7], Math.min(s[8] / s[7], 1.1) / cam.aspect)) / D); if (m === 'spot' && S.exact) cam.fov = 2 * Math.atan(s[9] / s[7]) / D; cam.updateProjectionMatrix(); }
function fit() { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; ren.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2)); ren.setSize(w, h); cmp.setPixelRatio(ren.getPixelRatio()); cmp.setSize(w, h); cam.aspect = w / h; lens(); poke(); }
function look() { const a = yaw * D, p = pit * D; cam.position.copy(V(...pos)); cam.up.set(0, 1, 0); cam.lookAt(V(pos[0] + Math.cos(a) * Math.cos(p), pos[1] + Math.sin(a) * Math.cos(p), pos[2] + Math.sin(p))); cam.rotateZ(roll * D); poke(); }
function place(i, jump) {
  S.place = (i + PLACES.length) % PLACES.length; const [, , t, o] = PLACES[S.place], k = S.place ? (tall() ? 1.5 : 1.15) : tall() ? 2.2 : Math.max(1.14, 1.75 / cam.aspect), q = S.place || !tall() ? o : [-6.4, -5.5, 9.4];
  const T1 = V(...t), P1 = V(t[0] + q[0] * k, t[1] + q[1] * k, t[2] + q[2] * k); if (S.mode !== 'orbit') { S.mode = 'orbit'; roll = 0; cam.up.set(0, 1, 0); orb.enabled = true; lens(); jump = 1; }
  if (jump || calm) { orb.target.copy(T1); cam.position.copy(P1); orb.update(); fly = null; } else fly = {t: 0, a: cam.position.clone(), b: P1, c: orb.target.clone(), d: T1}; show(); light(); ui();
}
function walk() { S.mode = 'walk'; roll = 0; orb.enabled = false; fly = null; lens(); pos = [4.1, .55, 1.6]; yaw = 128; pit = -7; look(); show(); light(); ui(); }
function spot(i) { S.spot = (i + SPOTS.length) % SPOTS.length; const s = SPOTS[S.spot]; S.mode = 'spot'; orb.enabled = false; fly = null; S.lb = 0; S.la = 1; S.day = 1; [, pos[0], pos[1], pos[2], yaw, pit, roll] = s; lens(); look(); show(); light(); ui(); }
const SOLID = [[.28, 2.40, .93, 2.25], [.05, 1.89, 3.28, 4.62], [0, .5, 2.4, 2.84], [2.46, 4.35, 4.68, W], [4.35, 4.95, 4.75, W], [4.85, 5.6, 4.98, W], [5.6, 6.02, 4.0, W], [6.32, GX, .06, 1.24], [4.87, 6.13, 0, .62], [3.08, 3.46, .2, .6], [6.1, 6.46, 1.4, 1.77], [1.3, 1.95, 2.25, 2.85], [2.45, 3.0, 1.5, 2.1], [1.65, 2.2, .2, .93], [.45, 1.05, 2.85, 3.3], [.65, 1.2, 4.62, W], [0, .25, 3.95, 4.8], [2.1, 2.46, 4.8, W]], PAD = .16;
const blocked = (x, y) => x < .2 || x > L - .2 || y < .2 || y > W - .2 || Math.abs(x - GX) < .16 && !(goal.d2 && y > 2.78 && y < 3.3) || goal.d2 && x > GX - .1 && x < GX + .85 && Math.abs(y - 2.64) < .06 || SOLID.some(b => x > b[0] - PAD && x < b[1] + PAD && y > b[2] - PAD && y < b[3] + PAD);
function step(dt) {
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
  const b = cv.getBoundingClientRect(); rc.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const h = rc.intersectObjects(items.filter(g => g.visible), true).find(h => !/^(glass|film)$/.test((h.object.userData.m || h.object.material).name)); if (!h) return void ($('i').hidden = true);
  let g = h.object; while (!g.userData.name) g = g.parent; if (g === O.door) toggle('d1'); if (g === O.gdoor) toggle('d2'); const u = g.userData; $('iN').textContent = u.name; $('iS').textContent = u.size; $('iE').textContent = ['没有拍到，纯推测', '只拍到一部分，或做了简化', '照片里看得清楚'][u.ev]; $('iT').textContent = u.note; $('i').hidden = false; if (innerWidth < 761) { $('n').hidden = $('k').hidden = true; ui(); }
}
addEventListener('keydown', e => { if (/INPUT|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey) return; const k = e.key.toLowerCase(); key[k] = 1; if (S.mode === 'walk' && k.startsWith('arrow')) e.preventDefault(); if (S.mode === 'spot' && (k === 'arrowleft' || k === 'arrowright')) spot(S.spot + (k === 'arrowright' ? 1 : -1)); if (k === 'escape') $('i').hidden = true; if (k === 'h') bare(!document.body.classList.contains('bare')); });
addEventListener('keyup', e => key[e.key.toLowerCase()] = 0); addEventListener('blur', () => { for (const k in key) key[k] = 0; });
const js = e => { const b = J.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1, l = Math.max(1, Math.hypot(x, y)); joy[0] = x / l; joy[1] = y / l; J.firstElementChild.style.transform = `translate(${joy[0] * 34}px,${joy[1] * 34}px)`; }; let jd = 0;
J.addEventListener('pointerdown', e => { jd = 1; J.setPointerCapture(e.pointerId); js(e); }); J.addEventListener('pointermove', e => jd && js(e)); for (const n of ['pointerup', 'pointercancel']) J.addEventListener(n, () => { jd = 0; joy[0] = joy[1] = 0; J.firstElementChild.style.transform = ''; });

/* ---------- 标签和尺寸 ---------- */
const tags = PLACES.map(([n, , , , p], i) => { if (!p) return; const b = document.createElement('button'), s = document.createElement('span'); b.className = 'w'; s.textContent = n; b.append(s, document.createElement('i')); b.onclick = () => place(i); $('wp').append(b); return [V(...p), b]; }).filter(Boolean);
const dims = new T.Group, lm = new T.LineBasicMaterial({color: '#1d2022'}), dl = []; dims.visible = false; sc.add(dims);
for (const [a, b, t] of [[[0, -.45, .02], [L, -.45, .02], '10 m'], [[-.35, 0, .02], [-.35, W, .02], '5.2 m'], [[0, 5.55, .02], [GX, 5.55, .02], '约 6.75 m'], [[1.12, 2.30, .77], [2.38, 2.30, .77], '1.26 m'], [[.63, .04, .84], [2.38, .04, .84], '1.75 m'], [[2.48, 4.62, .9], [4.33, 4.62, .9], '约 1.85 m']]) { dims.add(new T.Line(new T.BufferGeometry().setFromPoints([V(...a), V(...b)]), lm)); for (const p of [a, b]) { const q = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) ? [0, .08] : [.08, 0]; dims.add(new T.Line(new T.BufferGeometry().setFromPoints([V(p[0] - q[0], p[1] - q[1], p[2]), V(p[0] + q[0], p[1] + q[1], p[2])]), lm)); } const e = document.createElement('span'); e.className = 'dl'; e.textContent = t; e.hidden = true; $('wp').append(e); dl.push([V(...a.map((v, i) => (v + b[i]) / 2)), e]); }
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
  press('la', S.la); press('lb_', S.lb); press('bl', goal.bl); $('bl').textContent = goal.bl ? '放下百叶窗' : '拉起百叶窗'; press('rf', S.roof); $('rf').textContent = S.roof ? '掀开屋顶' : '盖上屋顶'; $('rf').disabled = m !== 'orbit'; press('d1', goal.d1); $('d1').textContent = goal.d1 ? '关上大门' : '打开大门'; press('d2', goal.d2); $('d2').textContent = goal.d2 ? '关上玻璃门' : '打开玻璃门'; press('ty', S.day); press('tn', !S.day); press('ds', S.dims); press('ev', S.ev); $('key').hidden = !S.ev; press('b5', S.tags);
  $('bn').textContent = m === 'spot' ? `${SPOTS[S.spot][0]} ${S.spot + 1}/${SPOTS.length}` : m === 'walk' ? '步行' : PLACES[S.place][0]; $('b0').disabled = $('b1').disabled = m === 'walk'; [...$('vl').children].forEach((b, i) => b.setAttribute('aria-current', m === 'orbit' && i === S.place)); J.hidden = !(m === 'walk' && coarse);
  $('h').textContent = m === 'orbit' ? (coarse ? '拖动旋转，双指缩放，点物品看说明' : '拖动旋转，滚轮缩放，点物品看说明') : m === 'walk' ? (coarse ? '拖动画面转头，左下摇杆走动' : '拖动转头，W A S D 走动，点门可以打开') : '拖动环看，左右箭头换照片'; poke();
}
function toggle(k) { goal[k] = goal[k] ? 0 : 1; if (calm) { anim[k] = goal[k]; pose(); } ui(); poke(); }
PLACES.forEach(([n, d], i) => { const b = document.createElement('button'), s = document.createElement('span'), t = document.createElement('small'); s.textContent = n; t.textContent = d; s.append(t); b.append(s); b.onclick = () => { place(i); if (narrow()) panel(4); }; $('vl').append(b); });
$('M0').onclick = () => place(0); $('M1').onclick = walk; $('M2').onclick = () => spot(S.spot); $('K1').onclick = () => panel(1); $('K4').onclick = () => panel(4); $('K5').onclick = () => { $('n').hidden = !$('n').hidden; if (narrow()) kp = 0; ui(); }; $('k').querySelector('.x').onclick = () => panel(kp); $('n').querySelector('.x').onclick = () => { $('n').hidden = true; ui(); }; $('nc').onclick = () => { const c = $('n').classList.toggle('cl'); $('nc').setAttribute('aria-expanded', !c); $('nc').textContent = c ? '＋' : '－'; $('nc').setAttribute('aria-label', c ? '展开说明' : '收起说明'); };
$('la').onclick = () => { S.la ^= 1; light(); ui(); }; $('lb_').onclick = () => { S.lb ^= 1; light(); ui(); }; for (const k of ['bl', 'd1', 'd2']) $(k).onclick = () => toggle(k); $('rf').onclick = () => { S.roof ^= 1; show(); light(); ui(); }; $('ty').onclick = () => { S.day = 1; light(); ui(); }; $('tn').onclick = () => { S.day = 0; light(); ui(); }; $('ds').onclick = () => { S.dims ^= 1; dims.visible = !!S.dims; ui(); }; $('ev').onclick = () => { S.ev ^= 1; paint(); ui(); };
$('b0').onclick = () => S.mode === 'spot' ? spot(S.spot - 1) : place(S.place - 1); $('b1').onclick = () => S.mode === 'spot' ? spot(S.spot + 1) : place(S.place + 1); $('b2').onclick = () => zoom(.82); $('b3').onclick = () => zoom(1.22); $('b5').onclick = () => { S.tags ^= 1; ui(); }; $('b6').onclick = () => bare(true); $('sh').onclick = () => bare(false); $('ix').onclick = () => $('i').hidden = true;

/* ---------- 渲染 ---------- */
let AO = null; const cmp = new EffectComposer(ren, new T.WebGLRenderTarget(4, 4, {type: T.HalfFloatType, samples: 4})); cmp.addPass(new RenderPass(sc, cam));
if (!coarse) { const ao = new GTAOPass(sc, cam, 4, 4); ao.updateGtaoMaterial({radius: .25, distanceExponent: 1.2, thickness: .35, scale: 1, samples: 16}); ao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, radiusExponent: 1, rings: 2, samples: 16}); ao.blendIntensity = .8; cmp.addPass(ao); AO = ao; } cmp.addPass(new OutputPass);
function draw() { if (AO) AO.normalMaterial.side = S.mode === 'orbit' ? T.FrontSide : T.DoubleSide; if (shadow) { ren.shadowMap.needsUpdate = true; shadow = 0; } dirty = 0; cmp.render(); OC.tick(); labels(); }
let last = 0; function loop(t) {
  if (!APP.hold) requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t; step(dt);
  if (fly) { fly.t = Math.min(1, fly.t + dt / .9); const k = ss(0, 1, fly.t); cam.position.lerpVectors(fly.a, fly.b, k); orb.target.lerpVectors(fly.c, fly.d, k); if (fly.t >= 1) fly = null; poke(); show(); } if (S.mode === 'orbit') orb.update();
  let ch = 0; for (const k in goal) { const d = goal[k] - anim[k]; if (d) { anim[k] = Math.abs(d) < .012 ? goal[k] : anim[k] + Math.sign(d) * Math.min(Math.abs(d), dt * 1.4); ch = 1; } } if (ch) pose(); if (dirty) draw();
}
let APP; const pct = p => { $('lx').textContent = Math.round(p) + '%'; $('lp').setAttribute('stroke-dasharray', `${p} 200`); $('ld').setAttribute('aria-valuenow', Math.round(p)); };
try {
  let n = 0; KIT = await PK.get('kit.bin', k => { n += k; pct(Math.min(88, n / 253609 * 88)); });
  await new Promise(r => setTimeout(r, 20)); materials(); pct(94); await new Promise(r => setTimeout(r, 20)); build(); pct(100);
  APP = window.APP = {S, O, T, M, cam, orb, anim, goal, items, place, spot, walk, light, show, pose, draw, look, lens, fit, poke, blocked, toggle, set: (p, y, t) => { pos = p; yaw = y; pit = t; look(); }, get pos() { return pos; }};
  new ResizeObserver(fit).observe(box); fit(); pose(); if (narrow()) $('n').hidden = true; const go = () => { const i = ['', 'desk', 'desk2', 'tea', 'glass', 'door', 'back'].indexOf(location.hash.slice(1)); place(Math.max(0, i), 1); }; go(); addEventListener('hashchange', go); requestAnimationFrame(loop); $('ld').remove();
} catch (e) { console.error(e); $('lt').textContent = '模型没能加载，请刷新重试。'; }
