// 不知道哪个bro的room（廖先生设计）。坐标（米）：x 从窗墙外皮到门墙外皮，y 从空调洞一侧到飘窗一侧，z 向上。three 里是 (x, z, -y)。
import * as T from 'three';
import {OrbitControls} from './lib/controls/OrbitControls.js';
import {EffectComposer} from './lib/postprocessing/EffectComposer.js';
import {RenderPass} from './lib/postprocessing/RenderPass.js';
import {GTAOPass} from './lib/postprocessing/GTAOPass.js';
import {OutputPass} from './lib/postprocessing/OutputPass.js';
import {RoomEnvironment} from './lib/environments/RoomEnvironment.js';

const $ = i => document.getElementById(i), D = Math.PI / 180, V = (x, y, z) => new T.Vector3(x, z, -y);
const coarse = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// 尺寸取自廖先生的 SketchUp 原文件，和 gen/dims.json 一致
const L = 2.99, W = 2.845, H = 2.56, IN = {x0: .76, x1: 2.79, y0: .2, y1: 2.22}, DOOR = {y0: .245, y1: .945, x: 2.89};

/* ---------- 场景 ---------- */
const box = $('v'), ren = new T.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false; ren.toneMapping = T.NeutralToneMapping; box.append(ren.domElement);
const grey = v => new T.Color().setRGB(...Array(3).fill(v / ren.toneMappingExposure)), GREY = () => grey(.8169); // 反算色调映射，显示出来是准确的 #e4e4e4
const sc = new T.Scene, cam = new T.PerspectiveCamera(50, 1, .03, 80); sc.environment = new T.PMREMGenerator(ren).fromScene(new RoomEnvironment, .04).texture;
const M = {}, items = [];
const mat = (n, c, r = .8, o = {}) => { M[n] = new T.MeshStandardMaterial({color: c, roughness: r, envMapIntensity: .3, ...o}); M[n].name = n; };
function materials() { // 设计里没有给材质，颜色是 Claude 配的
  mat('wall', '#f1f0ed', .92); mat('slab', '#b9bab9', .95); mat('floor', '#cfcdc8', .7); mat('sill', '#dcdad5', .45); mat('skirt', '#e4e2dd', .7);
  mat('frame', '#4a4f52', .45, {metalness: .3}); mat('sash', '#565c5f', .45, {metalness: .3}); mat('grille', '#2b2f31', .5, {metalness: .3}); mat('metal', '#9fa3a4', .3, {metalness: .8}); mat('doorp', '#c9d3cd', .6);
  mat('glass', '#cfe3df', .08, {transparent: true, opacity: .28, depthWrite: false, envMapIntensity: 1}); mat('lampglow', '#ffffff', .6, {emissive: '#fff3df', emissiveIntensity: 1});
  for (const n of ['wall', 'skirt', 'sill', 'slab', 'floor', 'doorp']) M[n].shadowSide = T.DoubleSide; // 墙角不漏光
}
const dec = (b, A) => { if (typeof b !== 'string') return new A(b.buffer.slice(0)); const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new A(u.buffer); };
// 线稿：面按朝向分三档灰，棱线分看得见的实线和被挡住的虚线，跟 SketchUp 截图的画法一致
const FLAT = new T.MeshBasicMaterial({vertexColors: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1}), FLATG = new T.MeshBasicMaterial({color: '#cfe0dc', transparent: true, opacity: .35, depthWrite: false});
const LS = new T.LineBasicMaterial({color: '#1d2022'}), LH = new T.LineDashedMaterial({color: '#6d7376', dashSize: .035, gapSize: .035, depthFunc: T.GreaterDepth, depthWrite: false});
let KIT = {};
function kit(g, name) {
  if (!KIT[name]) throw Error('缺少零件 ' + name);
  for (const e of KIT[name]) {
    const p = Float32Array.from(dec(e.p, Int16Array), x => x / 3000), n = Float32Array.from(dec(e.n, Int8Array), x => x / 127), c = new Float32Array(p.length), q = new T.BufferGeometry;
    for (let i = 0; i < p.length; i += 3) c.fill(Math.abs(n[i + 1]) > .7 ? .43 : Math.abs(n[i + 2]) > .7 ? .60 : n[i] > .7 ? .44 : 1, i, i + 3);
    q.setAttribute('position', new T.BufferAttribute(p, 3)); q.setAttribute('normal', new T.BufferAttribute(n, 3)); q.setAttribute('color', new T.BufferAttribute(c, 3)); q.setIndex(new T.BufferAttribute(dec(e.i, Uint32Array), 1));
    const o = new T.Mesh(q, M[e.m]); o.castShadow = !/glass|lampglow/.test(e.m); o.receiveShadow = true; g.add(o);
    if (e.m === 'glass') continue; const E = new T.EdgesGeometry(q, 30);
    for (const m of [LS, LH]) { const l = new T.LineSegments(E, m); if (m === LH) { l.computeLineDistances(); l.renderOrder = 2; } l.userData.line = 1; l.visible = false; g.add(l); }
  }
  return g;
}
// 纸片人：平涂原色加黑线，不受灯光影响；绕脚下的竖轴转向镜头
const thick = {value: 1}, INK = new T.MeshBasicMaterial({color: '#0c0c0c', side: T.DoubleSide}), PAPER = [], BEHIND = new T.LineBasicMaterial({color: '#6d7376', depthFunc: T.GreaterDepth, depthWrite: false});
INK.onBeforeCompile = s => { s.uniforms.thick = thick; s.vertexShader = 'attribute vec2 off; uniform float thick;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.xy += off * thick;'); }; // 离远了线条自动加粗，跟 SketchUp 一样
// 反算曝光和色调映射，让显示出来的就是原文件的颜色
function exact(m, k) { const c = m.userData.c, e = ren.toneMappingExposure, y = Math.min(c.r, c.g, c.b) * k, d = y < .04 ? Math.sqrt(y / 6.25) - y : .04; m.color.setRGB((c.r * k + d) / e, (c.g * k + d) / e, (c.b * k + d) / e); }
function teddy(g, d) {
  const xy = (b, z) => { const a = dec(b, Int16Array), p = new Float32Array(a.length / 2 * 3); for (let i = 0, j = 0; i < a.length; i += 2) { p[j++] = a[i] / d.q; p[j++] = a[i + 1] / d.q; p[j++] = z; } return new T.BufferAttribute(p, 3); };
  const add = (e, m, z) => { const q = new T.BufferGeometry; q.setAttribute('position', xy(e.p, z)); q.setIndex(new T.BufferAttribute(dec(e.i, Uint16Array), 1)); if (e.o) q.setAttribute('off', new T.BufferAttribute(Float32Array.from(dec(e.o, Int16Array), x => x / 1e6), 2)); q.computeVertexNormals(); const o = new T.Mesh(q, m); o.castShadow = true; o.userData.keep = 1; g.add(o); };
  for (const f of d.faces) { const m = new T.MeshBasicMaterial({color: f.c, side: T.DoubleSide}); m.userData.c = m.color.clone(); PAPER.push(m); add(f, m, 0); }
  add(d.ink, INK, .002); const q = new T.BufferGeometry; q.setAttribute('position', xy(d.edges, .002)); const l = new T.LineSegments(q, BEHIND); l.renderOrder = 2; l.userData.line = 1; l.visible = false; g.add(l); g.position.copy(V(...d.at, 0));
}
function face() { const p = O.man.position; thick.value = Math.max(1, cam.position.distanceTo(p) * 862 / (cam.projectionMatrix.elements[5] * box.clientHeight)); const a = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); if (Math.abs(a - O.man.rotation.y) > 1e-4) { O.man.rotation.y = a; shadow = 1; } }
// lo：1 只在剖开上半截时出现，-1 剖开时收起；only：只在步行时出现
const reg = (name, size, ev, note, o = {}) => { const g = new T.Group; g.userData = {name, size, ev, note, ...o}; sc.add(g); items.push(g); return g; };

/* ---------- 房间 ---------- */
const O = {};
function build() {
  const K = (n, ...u) => kit(reg(...u), n), wn = ['飘窗的窗', '宽 1.334 米，高 1.43 米', 2, '上面两扇各高 1 米，下面一格高 43 厘米。开法原文件里没有画。'], gn = ['窗花', '铁条宽约 3 毫米', 2, '在玻璃靠屋里的一侧。上面两扇是里外两层的回字，下面一格是横竖条。'];
  const s = ['墙', '外轮廓 2.99 × 2.845 米，高 2.56 米', 2, '窗边的墙厚 76 厘米。飘窗侧面往墙里多凹进去 26 厘米。']; K('shell', ...s, {lo: -1}); K('shellcut', ...s, {lo: 1});
  K('slab', '楼板', '厚 20 厘米', 2, ''); K('floor', '地面', '2.03 × 2.02 米', 2, '约 4.1 平方米，不算飘窗。');
  K('beam1', '窗边的大梁', '宽 0.92 米，底面离地 2.28 米', 2, '比窗墙往屋里多伸出 16 厘米。', {lo: -1}); K('beam2', '窗上的过梁', '底面离地 2 米', 2, '', {lo: -1}); K('beam3', '门边的梁', '宽 0.36 米，底面离地 2.28 米', 2, '', {lo: -1});
  K('sill', '飘窗台', '离地 57 厘米，深 78 厘米', 2, '从窗外一直铺到屋里，够坐一个人。'); K('skirt', '踢脚线', '高 10 厘米，厚 1 厘米', 2, '');
  K('window', ...wn, {lo: -1}); K('windowcut', ...wn, {lo: 1}); K('grille', ...gn, {lo: -1}); K('grillecut', ...gn, {lo: 1});
  O.door = K('door', '门', '0.70 × 2.12 米，厚 3 厘米，点一下开关', 1, '门板是原文件里的，把手和开门方向是推测。', {lo: -1}); O.door.position.copy(V(DOOR.x, DOOR.y0, 0));
  O.ceil = K('ceil', '天花板', '', 0, '设计里没有画，走进屋里时才盖上。', {ceil: 1, lo: -1}); O.lamp = K('lamp', '吸顶灯', '', 0, '设计里没有画，为了照明加的。', {ceil: 1, lo: -1});
  O.man = reg('纸片人', '连帽子高 1.76 米', 2, 'SketchUp 自带的比例人物 Teddy。轮廓、颜色和站的位置都取自原文件，跟原来一样总是正面朝着你。', {man: 1}); teddy(O.man, KIT.teddy);
}
const HOLE = {name: '空调洞', size: '0.65 × 0.43 米，离地 1.60 米', ev: 2, note: '穿透 76 厘米厚的墙。用途是按样子理解的，大小放得下一台窗口式空调。'};

/* ---------- 灯光 ---------- */
const LA = new T.PointLight('#fff1dd', 0, 0, 2); LA.position.copy(V(1.73, 1.18, 2.36)); LA.castShadow = true; LA.shadow.mapSize.setScalar(coarse ? 1024 : 2048); LA.shadow.bias = -.0006; LA.shadow.normalBias = .012; LA.shadow.radius = 6; LA.shadow.camera.near = .08; LA.shadow.camera.far = 6;
const hemi = new T.HemisphereLight('#f4f7fb', '#a9a49c', 1), top = new T.DirectionalLight('#fff6ea', 0); top.position.copy(V(-3.2, -2.6, 8)); top.target.position.copy(V(1.5, 1.4, 0)); top.castShadow = true; top.shadow.mapSize.setScalar(coarse ? 1024 : 2048); top.shadow.bias = -.0004; top.shadow.normalBias = .02; top.shadow.radius = 4; Object.assign(top.shadow.camera, {left: -3, right: 3, top: 3, bottom: -3, near: 2, far: 16});
const sky = new T.SpotLight('#e3ecf8', 0, 0, 1.2, 1, 1.4); sky.position.copy(V(-1.3, 1.75, 2.1)); sky.target.position.copy(V(1.9, 1.2, .5)); sky.castShadow = true; sky.shadow.mapSize.setScalar(1024); sky.shadow.bias = -.001; sky.shadow.normalBias = .03; sky.shadow.radius = 8; sc.add(LA, hemi, top, top.target, sky, sky.target);

/* ---------- 状态 ---------- */
const S = {mode: 'orbit', la: 1, day: 1, low: 0, line: 0, man: 1, dims: 0, ev: 0, spot: 0, place: 0, tags: 1}, anim = {d1: 0}, goal = {...anim};
let dirty = 1, shadow = 1; const poke = s => { dirty = 1; if (s) shadow = 1; };
function light() {
  lamps(); const k = S.day || S.line || S.la ? 1 : .3; for (const m of PAPER) exact(m, k); // 关灯的晚上跟着变暗
}
function lamps() {
  const inn = S.mode === 'walk', a = S.la, day = S.day;
  if (S.line) { ren.toneMappingExposure = 1; sc.background = GREY(); sky.visible = LA.visible = top.visible = false; return poke(1); }
  LA.visible = !!a && (inn || !day); LA.intensity = inn ? 4.2 : 3.4; top.visible = !inn; top.intensity = day ? 1.9 : .35; sky.visible = inn && !!day; sky.intensity = 13;
  hemi.intensity = inn ? .25 + (day ? .75 : 0) + a * .35 : day ? 1.15 : .45; hemi.color.set(day || a ? '#f4f7fb' : '#8fa3cf'); sc.environmentIntensity = (inn ? .35 : .4) + (day ? .3 : 0); M.lampglow.emissiveIntensity = a ? 1.6 : 0;
  ren.toneMappingExposure = inn ? (day ? .86 : a ? .95 : 1.5) : .74; sc.background = day || a && !inn ? GREY() : new T.Color('#2b303b'); poke(1);
}
function pose() { O.door.rotation.y = anim.d1 * 88 * D; poke(1); }
const EV = ['#c8553d', '#e2b04a', '#4f8f6a'].map(color => new T.MeshStandardMaterial({color, roughness: .9}));
function show() {
  const inn = S.mode === 'walk', low = S.low && !inn;
  for (const g of items) { const u = g.userData; g.visible = !(u.lo === 1 && !low || u.lo === -1 && low || u.ceil && !inn || u.man && !S.man); }
  for (const g of items) g.traverse(o => { if (o.userData.line) return void (o.visible = !!S.line); if (!o.isMesh || o.userData.keep) return; o.userData.m ??= o.material; const t = o.userData.m, gl = t.name === 'glass'; o.material = S.line ? (gl ? FLATG : FLAT) : S.ev && !gl ? EV[g.userData.ev] : t; }); poke(1);
}

/* ---------- 相机 ---------- */
// 地方：名称, 说明, 俯瞰的目标点, 相机相对位置, 标签位置
const PLACES = [['整间小屋', '外轮廓 2.99 × 2.845 米', [1.46, 1.39, .95], [4.2, -4.6, 5.4]], ['飘窗', '窗台离地 57 厘米，深 78 厘米', [.6, 1.6, .75], [2.7, -1.7, 1.9], [.45, 1.65, .6]], ['窗花', '从外面看', [.18, 1.68, 1.25], [-3.3, -.7, .7], [.19, 1.72, 1.95]], ['空调洞', '0.65 × 0.43 米', [.2, .75, 1.6], [-2.8, -1.1, .9], [0, .626, 1.82]], ['门', '0.70 × 2.12 米', [2.8, .75, 1.1], [3.6, -1.3, 1.5], [2.99, .595, 2.12]]];
// 廖先生截图的机位，由截图反算：名称, 相机 xyz, 目标 xyz, 焦距, 主点 x y, 图宽, 图高（像素）
const SPOTS = [['从窗外看', -7.879, 3.455, 4.68, 1.189, 1.287, 0.589, 1347.3, 428.8, 354.7, 990, 673], ['从空调洞一侧看', -1.85, -5.863, 7.009, 1.118, 1.34, 0.919, 1333.1, 462.9, 546.1, 1102, 902], ['从门口一侧往下看', 5.823, -1.844, 8.727, 1.218, 0.882, 1.17, 1330.9, 678.5, 530.3, 1332, 917]];
const orb = new OrbitControls(cam, ren.domElement); orb.enableDamping = !calm; orb.minDistance = .5; orb.maxDistance = 24; orb.maxPolarAngle = 1.75; orb.addEventListener('change', () => poke());
const START = {pos: [2.3, .75, 1.55], yaw: 150, pit: -10}; let {pos, yaw, pit} = START, fly = null; const key = {};
const tall = () => cam.aspect < .8;
function lens() {
  const w = box.clientWidth, h = box.clientHeight; cam.clearViewOffset();
  if (S.mode === 'spot') { // 主点不在画面中心，用偏移的视窗还原
    const [, , , , , , , f, cx, cy, iw, ih] = SPOTS[S.spot], k = S.exact ? 1 : Math.min(w / iw, h / ih) * (innerWidth < 761 ? 1 : .86), ox = (cx - iw / 2) * k + w / 2, oy = (cy - ih / 2) * k + h / 2, fw = 2 * Math.max(ox, w - ox), fh = 2 * Math.max(oy, h - oy);
    cam.fov = 2 * Math.atan(fh / 2 / (f * k)) / D; cam.aspect = fw / fh; cam.setViewOffset(fw, fh, fw / 2 - ox, fh / 2 - oy, w, h);
  } else { cam.aspect = w / h; if (S.mode === 'orbit' && w > 1000 && !$('n').hidden && !$('n').classList.contains('cl')) cam.setViewOffset(w, h, 130, 0, w, h); // 给右边的说明让出位置
    cam.fov = S.mode === 'orbit' ? (tall() ? 46 : 32) : tall() ? 84 : 72; }
  cam.updateProjectionMatrix();
}
function fit() { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; ren.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2)); ren.setSize(w, h); cmp.setPixelRatio(ren.getPixelRatio()); cmp.setSize(w, h); cam.aspect = w / h; lens(); poke(); }
function look() { const a = yaw * D, p = pit * D; cam.position.copy(V(...pos)); cam.up.set(0, 1, 0); cam.lookAt(V(pos[0] + Math.cos(a) * Math.cos(p), pos[1] + Math.sin(a) * Math.cos(p), pos[2] + Math.sin(p))); poke(); }
function place(i, jump) {
  const was = S.place; S.place = (i + PLACES.length) % PLACES.length; if (S.place === 1) S.low = 1; else if (was === 1) S.low = 0; // 看飘窗时剖开上半截，不然被大梁挡住
  const [, , t, o] = PLACES[S.place]; if (S.mode !== 'orbit') { S.mode = 'orbit'; orb.enabled = true; jump = 1; lens(); } const k = S.place ? (tall() ? 1.5 : 1.2) : tall() ? 1.7 : Math.max(1.3, 1.8 / cam.aspect);
  const T1 = V(...t), P1 = V(t[0] + o[0] * k, t[1] + o[1] * k, t[2] + o[2] * k);
  if (jump || calm) { orb.target.copy(T1); cam.position.copy(P1); orb.update(); fly = null; } else fly = {t: 0, a: cam.position.clone(), b: P1, c: orb.target.clone(), d: T1}; show(); light(); ui();
}
function walk() { S.mode = 'walk'; S.line = 0; orb.enabled = false; fly = null; lens(); ({pos, yaw, pit} = START); pos = [...pos]; look(); show(); light(); ui(); }
function spot(i) { S.spot = (i + SPOTS.length) % SPOTS.length; const s = SPOTS[S.spot]; if (S.mode !== 'spot') S.line = 1; S.mode = 'spot'; S.low = 0; fly = null; orb.enabled = true; lens(); cam.up.set(0, 1, 0); cam.position.copy(V(s[1], s[2], s[3])); orb.target.copy(V(s[4], s[5], s[6])); orb.update(); show(); light(); ui(); }
// 走动：屋里，加上门开时的门洞
const PAD = .17, blocked = (x, y) => !(x > IN.x0 + PAD && x < IN.x1 - PAD && y > IN.y0 + PAD && y < IN.y1 - PAD || goal.d1 && x > IN.x1 - PAD - .01 && x < 3.9 && y > DOOR.y0 + .2 && y < DOOR.y1 - .2);
function step(dt) {
  if (S.mode !== 'walk') return; const f = (key.w || key.arrowup ? 1 : 0) - (key.s || key.arrowdown ? 1 : 0) - joy[1], r = (key.d ? 1 : 0) - (key.a ? 1 : 0) + joy[0], t = (key.arrowleft ? 1 : 0) - (key.arrowright ? 1 : 0); if (t) { yaw += t * 75 * dt; look(); } if (!f && !r) return;
  const a = yaw * D, sp = .9 * dt, x = pos[0] + (Math.cos(a) * f + Math.sin(a) * r) * sp, y = pos[1] + (Math.sin(a) * f - Math.cos(a) * r) * sp; if (!blocked(x, pos[1])) pos[0] = x; if (!blocked(pos[0], y)) pos[1] = y; look();
}

/* ---------- 操作 ---------- */
let drag = null, moved = 0; const cv = ren.domElement, joy = [0, 0], J = $('joy');
cv.addEventListener('pointerdown', e => { moved = 0; fly = null; drag = [e.clientX, e.clientY]; if (S.mode === 'walk') cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (!drag) return; const x = e.clientX - drag[0], y = e.clientY - drag[1]; moved += Math.abs(x) + Math.abs(y); drag = [e.clientX, e.clientY]; if (S.mode !== 'walk') return; const k = cam.fov / box.clientHeight; yaw += x * k; pit = Math.max(-85, Math.min(85, pit + y * k)); look(); });
cv.addEventListener('pointerup', e => { drag = null; if (moved < 6) hit(e); }); cv.addEventListener('pointercancel', () => drag = null);
const zoom = k => { if (S.mode !== 'walk') { cam.position.sub(orb.target).multiplyScalar(k).clampLength(.5, 24).add(orb.target); orb.update(); } else { cam.fov = Math.max(18, Math.min(100, cam.fov * k)); cam.updateProjectionMatrix(); } poke(); };
cv.addEventListener('wheel', e => { if (S.mode !== 'walk') return void (fly = null); e.preventDefault(); zoom(1 + e.deltaY * .0006); }, {passive: false});
const rc = new T.Raycaster;
function hit(e) {
  const b = cv.getBoundingClientRect(); rc.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const h = rc.intersectObjects(items.filter(g => g.visible), true).find(h => h.object.isMesh && h.object.userData.m?.name !== 'glass'); if (!h) return void ($('i').hidden = true);
  let g = h.object; while (!g.userData.name) g = g.parent; if (g === O.door) toggle('d1'); const p = h.point, y = -p.z, inHole = p.x > .01 && p.x < .75 && y > .29 && y < .96 && p.y > 1.59 && p.y < 2.04, u = inHole ? HOLE : g.userData;
  $('iN').textContent = u.name; $('iS').textContent = u.size; $('iE').textContent = ['原文件里没有，是加的', '一部分是推测的', '跟原文件一致'][u.ev]; $('iT').textContent = u.note; $('i').hidden = false; if (innerWidth < 761) { $('n').hidden = true; kp = 0; ui(); }
}
addEventListener('keydown', e => { if (/INPUT|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey) return; const k = e.key.toLowerCase(); key[k] = 1; if (S.mode === 'walk' && k.startsWith('arrow')) e.preventDefault(); if (S.mode === 'spot' && (k === 'arrowleft' || k === 'arrowright')) spot(S.spot + (k === 'arrowright' ? 1 : -1)); if (k === 'escape') $('i').hidden = true; if (k === 'h') bare(!document.body.classList.contains('bare')); });
addEventListener('keyup', e => key[e.key.toLowerCase()] = 0); addEventListener('blur', () => { for (const k in key) key[k] = 0; });
const js = e => { const b = J.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1, l = Math.max(1, Math.hypot(x, y)); joy[0] = x / l; joy[1] = y / l; J.firstElementChild.style.transform = `translate(${joy[0] * 34}px,${joy[1] * 34}px)`; }; let jd = 0;
J.addEventListener('pointerdown', e => { jd = 1; J.setPointerCapture(e.pointerId); js(e); }); J.addEventListener('pointermove', e => jd && js(e)); for (const n of ['pointerup', 'pointercancel']) J.addEventListener(n, () => { jd = 0; joy[0] = joy[1] = 0; J.firstElementChild.style.transform = ''; });

/* ---------- 标签和尺寸 ---------- */
const tags = PLACES.map(([n, , , , p], i) => { if (!p) return; const b = document.createElement('button'), s = document.createElement('span'); b.className = 'w'; s.textContent = n; b.append(s, document.createElement('i')); b.onclick = () => place(i); $('wp').append(b); return [V(...p), b]; }).filter(Boolean);
const dims = new T.Group, lm = new T.LineBasicMaterial({color: '#1d2022'}), dl = []; dims.visible = false; sc.add(dims);
for (const [a, b, t] of [[[0, -.3, 0], [L, -.3, 0], '2.99 m'], [[L + .3, 0, 0], [L + .3, W, 0], '2.845 m'], [[-.12, -.12, 0], [-.12, -.12, H], '2.56 m'], [[IN.x0, .4, .02], [IN.x1, .4, .02], '净深 2.03 m'], [[2.6, IN.y0, .02], [2.6, IN.y1, .02], '净宽 2.02 m'], [[0, 1.3, .58], [IN.x0, 1.3, .58], '窗边墙厚 0.76 m']]) { dims.add(new T.Line(new T.BufferGeometry().setFromPoints([V(...a), V(...b)]), lm)); for (const p of [a, b]) { const q = Math.abs(a[0] - b[0]) > .1 ? [0, .05] : [.05, 0]; dims.add(new T.Line(new T.BufferGeometry().setFromPoints([V(p[0] - q[0], p[1] - q[1], p[2]), V(p[0] + q[0], p[1] + q[1], p[2])]), lm)); } const e = document.createElement('span'); e.className = 'dl'; e.textContent = t; e.hidden = true; $('wp').append(e); dl.push([V(...a.map((v, i) => (v + b[i]) / 2)), e]); }
const OC = OCC(T, ren, sc, () => cam, () => dirty = 1, {screen: false});
function labels() {
  const w = box.clientWidth, h = box.clientHeight, put = (p, e, on, dy) => { const q = p.clone().project(cam), v = on && q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1 && OC.vis(e, p, dy === '-50%' ? .3 : .6); e.hidden = !v; if (v) e.style.transform = `translate(-50%,${dy}) translate(${(q.x + 1) / 2 * w}px,${(1 - q.y) / 2 * h}px)`; };
  tags.forEach(([p, e], i) => put(p, e, S.tags && (!S.low || !i) && !S.dims && S.mode === 'orbit' && S.place === 0, '-100%')); for (const [p, e] of dl) put(p, e, S.dims, '-50%');
}

/* ---------- 界面 ---------- */
const press = (i, v) => $(i).setAttribute('aria-pressed', !!v), bare = v => { document.body.classList.toggle('bare', v); $('sh').hidden = !v; };
let kp = 0; const narrow = () => innerWidth < 761;
function panel(i) { kp = kp === i ? 0 : i; if (kp && narrow()) { $('n').hidden = true; $('i').hidden = true; } ui(); }
function ui() {
  const m = S.mode; press('M0', m === 'orbit'); press('M1', m === 'walk'); press('M2', m === 'spot'); press('K1', kp === 1); press('K4', kp === 4); press('K5', !$('n').hidden); $('k').hidden = !kp; $('P1').hidden = kp !== 1; $('P4').hidden = kp !== 4; $('kh').textContent = kp === 1 ? '动一动' : '地方'; document.body.classList.toggle('wk', m !== 'orbit');
  press('ln', S.line); $('ln').disabled = m === 'walk'; press('lo', S.low); $('lo').disabled = m !== 'orbit'; press('d1', goal.d1); $('d1').textContent = goal.d1 ? '关上门' : '打开门'; press('la', S.la); press('mn', S.man); press('ty', S.day); press('tn', !S.day); press('ds', S.dims); press('ev', S.ev); $('ev').disabled = !!S.line; $('key').hidden = !S.ev || !!S.line; press('b5', S.tags);
  $('bn').textContent = m === 'spot' ? `${SPOTS[S.spot][0]} ${S.spot + 1}/${SPOTS.length}` : m === 'walk' ? '步行' : PLACES[S.place][0]; $('b0').disabled = $('b1').disabled = m === 'walk'; [...$('vl').children].forEach((b, i) => b.setAttribute('aria-current', m === 'orbit' && i === S.place)); J.hidden = !(m === 'walk' && coarse);
  $('h').textContent = m === 'walk' ? (coarse ? '拖动画面转头，左下摇杆走动' : '拖动转头，W A S D 走动，点门可以打开') : m === 'spot' ? '跟廖先生截图同一个角度，拖动可以转开' : coarse ? '拖动旋转，双指缩放，点物品看说明' : '拖动旋转，滚轮缩放，点物品看说明'; document.body.classList.toggle('nt', !S.day && !S.line && !(S.la && m !== 'walk')); poke();
}
function toggle(k) { goal[k] = goal[k] ? 0 : 1; if (calm) { anim[k] = goal[k]; pose(); } ui(); poke(); }
PLACES.forEach(([n, d], i) => { const b = document.createElement('button'), s = document.createElement('span'), t = document.createElement('small'); s.textContent = n; t.textContent = d; s.append(t); b.append(s); b.onclick = () => { place(i); if (narrow()) panel(4); }; $('vl').append(b); });
$('M0').onclick = () => place(0); $('M1').onclick = walk; $('M2').onclick = () => spot(S.spot); $('K1').onclick = () => panel(1); $('K4').onclick = () => panel(4); $('K5').onclick = () => { $('n').hidden = !$('n').hidden; if (narrow()) kp = 0; lens(); ui(); }; $('k').querySelector('.x').onclick = () => panel(kp); $('n').querySelector('.x').onclick = () => { $('n').hidden = true; lens(); ui(); }; $('nc').onclick = () => { const c = $('n').classList.toggle('cl'); $('nc').setAttribute('aria-expanded', !c); $('nc').textContent = c ? '＋' : '－'; $('nc').setAttribute('aria-label', c ? '展开说明' : '收起说明'); lens(); poke(); };
const flip = (id, k, f) => $(id).onclick = () => { S[k] ^= 1; f(); ui(); }; flip('ln', 'line', () => { show(); light(); }); flip('lo', 'low', show); flip('mn', 'man', show); flip('la', 'la', light); flip('ev', 'ev', show); flip('ds', 'dims', () => dims.visible = !!S.dims); $('d1').onclick = () => toggle('d1'); $('ty').onclick = () => { S.day = 1; light(); ui(); }; $('tn').onclick = () => { S.day = 0; light(); ui(); };
$('b0').onclick = () => S.mode === 'spot' ? spot(S.spot - 1) : place(S.place - 1); $('b1').onclick = () => S.mode === 'spot' ? spot(S.spot + 1) : place(S.place + 1); $('b2').onclick = () => zoom(.82); $('b3').onclick = () => zoom(1.22); $('b5').onclick = () => { S.tags ^= 1; ui(); }; $('b6').onclick = () => bare(true); $('sh').onclick = () => bare(false); $('ix').onclick = () => $('i').hidden = true;

/* ---------- 渲染 ---------- */
let AO = null; const cmp = new EffectComposer(ren, new T.WebGLRenderTarget(4, 4, {type: T.HalfFloatType, samples: 4})); cmp.addPass(new RenderPass(sc, cam));
if (!coarse) { const ao = new GTAOPass(sc, cam, 4, 4); ao.updateGtaoMaterial({radius: .25, distanceExponent: 1.2, thickness: .35, scale: 1, samples: 16}); ao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, radiusExponent: 1, rings: 2, samples: 16}); ao.blendIntensity = .8; cmp.addPass(ao); AO = ao; } cmp.addPass(new OutputPass);
function draw() { face(); if (AO) AO.enabled = !S.line; if (shadow) { ren.shadowMap.needsUpdate = true; shadow = 0; } dirty = 0; cmp.render(); OC.tick(); labels(); }
let last = 0; function loop(t) {
  if (!APP.hold) requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t; step(dt);
  if (fly) { fly.t = Math.min(1, fly.t + dt / .9); const k = ss(0, 1, fly.t); cam.position.lerpVectors(fly.a, fly.b, k); orb.target.lerpVectors(fly.c, fly.d, k); if (fly.t >= 1) fly = null; poke(); } if (S.mode !== 'walk') orb.update();
  let ch = 0; for (const k in goal) { const d = goal[k] - anim[k]; if (d) { anim[k] = Math.abs(d) < .012 ? goal[k] : anim[k] + Math.sign(d) * Math.min(Math.abs(d), dt * 1.4); ch = 1; } } if (ch) pose(); if (dirty) draw();
}
let APP; const pct = p => { $('lx').textContent = Math.round(p) + '%'; $('lp').setAttribute('stroke-dasharray', `${p} 200`); $('ld').setAttribute('aria-valuenow', Math.round(p)); };
try {
  let n = 0; KIT = await PK.get('kit.bin', k => { n += k; pct(Math.min(88, n / 45902 * 88)); });
  materials(); build(); pct(100);
  APP = window.APP = {S, O, T, M, cam, orb, anim, goal, items, place, spot, walk, light, show, pose, draw, look, lens, fit, poke, blocked, toggle, set: (p, y, t) => { pos = p; yaw = y; pit = t; look(); }, get pos() { return pos; }};
  new ResizeObserver(fit).observe(box); fit(); pose(); if (narrow()) $('n').hidden = true;
  const go = () => { const h = location.hash.slice(1); h === 'walk' ? walk() : h === 'design' ? spot(0) : place(Math.max(0, ['', 'bay', 'grille', 'ac', 'door'].indexOf(h)), 1); }; go(); addEventListener('hashchange', go); requestAnimationFrame(loop); $('ld').remove();
} catch (e) { console.error(e); $('lt').textContent = '模型没能加载，请刷新重试。'; }
