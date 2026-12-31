// 米兰小屋：浏览器外壳。房间内容在 rooms/ 里，这里只管相机、灯光、开关和界面。
// rooms/index.js 是五个空间的清单，rooms/flat 是整屋外壳和按平面图做的家具，rooms/sofa 和 rooms/small 是按照片做的两间卧室。
import * as T from 'three';
import {OrbitControls} from './lib/controls/OrbitControls.js';
import {EffectComposer} from './lib/postprocessing/EffectComposer.js';
import {RenderPass} from './lib/postprocessing/RenderPass.js';
import {GTAOPass} from './lib/postprocessing/GTAOPass.js';
import {OutputPass} from './lib/postprocessing/OutputPass.js';
import {RoomEnvironment} from './lib/environments/RoomEnvironment.js';
import {catRoom, CAT_INFO} from './catroom.js';
import {V, D, kitMeshes} from './kit.js';
import {ROOMS, H, LOW, FIT, hull, roomAt} from './rooms/index.js';
import * as room from './rooms/sofa/room.js';
import * as flat from './rooms/flat/flat.js';
import * as small from './rooms/small/room.js';
/*背景纯灰 #e4e4e4：先反算色调映射，显示出来才是准确的灰*/const GREY=()=>new T.Color().setRGB(.8169/ren.toneMappingExposure,.8169/ren.toneMappingExposure,.8169/ren.toneMappingExposure);

const $ = i => document.getElementById(i), coarse = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const {info} = room, byId = Object.fromEntries(ROOMS.map(r => [r.id, r])), fit3 = p => p.map((v, i) => v * FIT[i]);

/* ---------- 场景 ---------- */
const box = $('v'), ren = new T.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false; ren.toneMapping = T.NeutralToneMapping; box.append(ren.domElement);
const sc = new T.Scene, cam = new T.PerspectiveCamera(50, 1, .03, 60); sc.environment = new T.PMREMGenerator(ren).fromScene(new RoomEnvironment, .04).texture;
const M = {}, items = []; let OBJ = {}, FL = {}, SM = {}, root = sc, tag = 'sofa'; const sofa = new T.Group; sofa.scale.set(FIT[0], FIT[2], FIT[1]); sc.add(sofa);
const mat = (n, c, r = .7, o = {}) => { M[n] = new T.MeshStandardMaterial({color: c, roughness: r, envMapIntensity: .25, ...o}); M[n].name = n; return M[n]; };
flat.materials(mat); small.materials(mat); room.materials(mat, (n, c, o) => mat(n, c, .12, {transparent: true, opacity: o, depthWrite: false, envMapIntensity: .8}));
const add = (g, geo, m, cast = true) => { if (!M[m]) throw Error('缺少材质 ' + m); const o = new T.Mesh(geo, M[m]); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; };
const reg = (name, size, ev, note) => { const g = new T.Group; g.userData = {name, size, ev, note, room: tag}; root.add(g); items.push(g); return g; };
function quad(g, a, b, c, d, m, face, uv) { // face：这个面要朝向的点
  const n = V(...b).sub(V(...a)).cross(V(...c).sub(V(...a))); if (n.dot(V(...face).sub(V(...a))) < 0) { [b, d] = [d, b]; if (uv) uv = [...uv.slice(0, 2), ...uv.slice(6, 8), ...uv.slice(4, 6), ...uv.slice(2, 4)]; }
  const q = new T.BufferGeometry().setFromPoints([a, b, c, d].map(p => V(...p))); q.setIndex([0, 1, 2, 0, 2, 3]); q.setAttribute('uv', new T.Float32BufferAttribute(uv || [0, 0, 1, 0, 1, 1, 0, 1], 2)); q.computeVertexNormals(); return add(g, q, m);
}
const bx = (g, x0, x1, y0, y1, z0, z1, m) => { const o = add(g, new T.BoxGeometry(x1 - x0, z1 - z0, y1 - y0), m); o.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); return o; };
const at = (g, x, y, a = 0, z = 0) => { g.position.copy(V(x, y, z)); g.rotation.y = a * D; return g; };

/* ---------- 灯光 ---------- */
const lamp = new T.PointLight('#fff3e4', 8.2, 0, 2); lamp.castShadow = true; lamp.shadow.mapSize.setScalar(coarse ? 1024 : 2048); lamp.shadow.bias = -.0006; lamp.shadow.normalBias = .012; lamp.shadow.radius = 5; lamp.shadow.camera.near = .12; lamp.shadow.camera.far = 8;
const up = new T.PointLight('#fff3e8', .8, 0, 2); const hemi = new T.HemisphereLight('#fff6ec', '#b9a58f', 1);
const sun = new T.DirectionalLight('#fff0d8', 0); sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 3; Object.assign(sun.shadow.camera, {left: -6, right: 6, top: 6, bottom: -6, near: .5, far: 26}); sun.target.position.copy(V(1.1, -.9, 1));
const sky = new T.SpotLight('#dbe7ff', 0, 0, 1.3, 1, 1.6); sky.castShadow = true; sky.shadow.mapSize.setScalar(coarse ? 1024 : 2048); sky.shadow.bias = -.001; sky.shadow.normalBias = .06; sky.shadow.radius = 8;
sc.add(lamp, up, hemi, sun, sun.target, sky, sky.target);

// 窗外：两块随天色变化的底色
const OUT = new T.MeshBasicMaterial({color: '#333'}), OUTS = new T.Group, caps = []; sc.add(OUTS); for (const [w, x, y, a] of [[14, 5.5, -.6, -90], [9, .8, 5, 0]]) { const o = new T.Mesh(new T.PlaneGeometry(w, 6), OUT); o.position.copy(V(x, y, 1.7)); o.rotation.y = a * D; OUTS.add(o); }

/* ---------- 状态 ---------- */
const S = {mode: 'orbit', room: 'all', lamp: 1, dims: 0, ev: 0, hour: info.hour, doy: info.doy, face: '', spot: 0};
const anim = {cur: 0, ward: 0, door: 0}, goal = {...anim}; let dirty = 1, shadow = 1; const poke = s => { dirty = 1; if (s) shadow = 1; };
// 米兰：北纬 45.51°，东经 9.23°，欧洲夏令时
function sunPos() { const d = S.doy, B = (d - 81) * 2 * Math.PI / 365, eq = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B), dst = d > 88 && d < 300 ? 2 : 1, ha = (S.hour + (9.23 * 4 + eq) / 60 - dst - 12) * 15 * D, dec = 23.45 * Math.sin(B) * D, la = 45.51 * D, al = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha)), az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(ha)); return {al: al / D, az: (az / D + 360) % 360}; }
const all = () => S.mode === 'orbit' && S.room === 'all', cur = () => byId[S.room] || byId.hall;
function light() {
  const {al, az} = sunPos(), day = Math.min(1, Math.max(0, (al + 7) / 22)), known = S.face !== '', el = al * D, r = (az - S.face) * D, q = cur(), A = all(), l = S.lamp, off = q.win ? (az - S.face - q.win.off) * D : 0;
  const dir = V(Math.cos(r) * Math.cos(el), -Math.sin(r) * Math.cos(el), Math.sin(el)), on = !A && !!q.win && known && al > 0 && Math.cos(off) * Math.cos(el) > .03, veil = q.id === 'sofa' || q.id === 'small' ? .45 + .55 * anim.cur : 1; // veil 是纱帘透光
  if (A) { sun.visible = true; sun.intensity = l ? 1.7 : .25 + 1.5 * day; sun.color.set(l || day > .3 ? '#fff4e6' : '#9fb2e0'); sun.position.copy(V(-2.4, 2.2, 11)); } // 全屋俯瞰：用一盏均匀的顶光代替各房间的灯
  else { sun.intensity = on ? 5 * Math.min(1, al / 12) * veil : 0; sun.visible = sun.intensity > 0; sun.color.set(al < 12 ? '#ffc98f' : '#fff1da'); sun.position.copy(sun.target.position).addScaledVector(dir, 13); }
  lamp.position.copy(V(...q.lamp)); up.position.copy(V(q.lamp[0], q.lamp[1], q.lamp[2] - .7)); lamp.intensity = q.lum; lamp.color.set(q.col || '#fff3e4'); M.amberg.emissiveIntensity = l ? .9 : .05; M.fila.emissiveIntensity = l ? 4 : .1; M.sheer.emissive.set('#dfe6ef'); M.sheer.emissiveIntensity = day * .28; up.intensity = q.lum / 10; lamp.visible = up.visible = !!l && !A;
  if (q.win) { sky.position.copy(V(...q.win.p)); sky.target.position.copy(V(...q.win.t)); } sky.intensity = q.win && !A ? 26 * day * veil : 0; sky.visible = sky.intensity > .2; M.lampshade.emissiveIntensity = l ? 1.6 : 0;
  hemi.intensity = (l ? .80 : .05) + day * 1.05 + .05; hemi.color.set(l ? '#fdf6ec' : day > .2 ? '#e8f0ff' : '#8fa5d8'); hemi.groundColor.set(l ? '#b3a291' : '#9a8d82'); sc.environmentIntensity = .2 + (l ? .35 : 0) + day * .4;
  OUT.color.setRGB(.05 + day * .85, .06 + day * .9, .10 + day * .92); M.curtain.emissive.set('#dfe6ef'); M.curtain.emissiveIntensity = day * .22;
  sc.background = new T.Color(S.mode === 'orbit' ? (l || day > .3 ? '#e4e4e4' : '#4a4d57') : '#1a1c22'); ren.toneMappingExposure = .78 + (l ? 0 : .14 + .35 * (1 - day * .6)); if (S.mode === 'orbit' && (l || day > .3)) sc.background = GREY();
  $('ti').textContent = `太阳高度 ${al.toFixed(0)}°，方位 ${az.toFixed(0)}°。` + (al <= 0 ? '太阳在地平线下。' : A ? '全屋俯瞰不画阳光，选一个房间再看。' : !q.win ? '走廊没有窗。' : !known ? '还不知道窗户朝哪边，所以只画天光，不画阳光。' : on ? '按这个朝向，阳光能照进窗。没有算窗外的遮挡。' : '按这个朝向，太阳不在窗这一侧。'); poke(1);
}
function pose() { OBJ.setCurtain(anim.cur); SM.setCurtain(anim.cur); OBJ.setWard(anim.ward); OBJ.setDoor(anim.door); FL.setDoor(anim.door); OBJ.apron.visible = seen(OBJ.apron.userData); poke(1); }
// 全屋俯瞰用矮墙并收起高处的东西；单间俯瞰只留这一间；走进去时全部画出来
const seen = u => !u.off && (all() ? !u.hi : S.mode === 'orbit' ? u.room === S.room && !u.low : !u.low);
function show() {
  const A = all(), orbit = S.mode === 'orbit'; for (const g of items) g.visible = seen(g.userData) && !(orbit && g.userData.lamp);
  OBJ.trim.visible = !orbit; OUTS.visible = !orbit; caps.forEach(c => c.g.visible = orbit && c.id === S.room); FL.doors.forEach(g => g.scale.y = A ? LOW * .9 / 2.05 : 1);
  paint(); poke(1);
}
const EV = ['#c8553d', '#e2b04a', '#4f8f6a', '#4d7fae'].map(color => [T.FrontSide, T.DoubleSide].map(side => new T.MeshStandardMaterial({color, roughness: .9, side}))); // 墙和画保持单面，俯瞰时才能剖开
function paint() { for (const g of items) g.traverse(o => { if (!o.isMesh) return; o.userData.m ??= o.material; const t = o.userData.m; o.material = !S.ev || (t.transparent && t !== M.curtain && t !== M.sheer) ? t : EV[g.userData.ev][t.side === T.DoubleSide ? 1 : 0]; }); }


/* ---------- 相机 ---------- */
const orb = new OrbitControls(cam, ren.domElement); orb.enableDamping = !calm; orb.minDistance = .6; orb.maxDistance = 30; orb.maxPolarAngle = 1.5; orb.addEventListener('change', () => poke());
let {pos, yaw, pit} = byId.hall.walk, roll = 0; const key = {};
function fit() { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; ren.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2)); ren.setSize(w, h); cmp.setPixelRatio(ren.getPixelRatio()); cmp.setSize(w, h); cam.aspect = w / h; lens(); poke(); }
function lens() {
  if (S.mode === 'orbit') cam.fov = cam.aspect < .8 ? 56 : 38; else if (S.mode === 'walk') cam.fov = cam.aspect < .8 ? 80 : 66;
  else { const [, , , , , , , f, hw, hh] = SPOTS[S.spot]; cam.fov = Math.min(100, 2 * Math.atan(Math.max(hh / f, Math.min(hw / f, 1.1) / cam.aspect)) / D); }
  cam.updateProjectionMatrix();
}
function look() { const a = yaw * D, p = pit * D; cam.position.copy(V(...pos)); cam.up.set(0, 1, 0); cam.lookAt(V(pos[0] + Math.cos(a) * Math.cos(p), pos[1] + Math.sin(a) * Math.cos(p), pos[2] + Math.sin(p))); cam.rotateZ(roll * D); poke(); }
function home() {
  CAT?.leave();
  const tall = cam.aspect < .8; let o, c;
  if (all()) { c = [1.0, -.85, .2]; const k = tall ? 1.62 : Math.max(1.05, 1.55 / cam.aspect); o = tall ? [-2.2, -6.5, 11.5].map(v => v * k) : [-6.9, -.9, 13.2].map(v => v * k); if (!tall && innerWidth > 900) c[1] += .3; } // 横屏时窗在上方，和平面图同向；竖屏转 90 度
  else { const b = hull(cur()), k = (tall ? 1.62 : 1) * Math.max(1, (b[1] - b[0]) / 3.9, (b[3] - b[2]) / 3.6); c = [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2, .75]; o = [-3.1 * k, -4.7 * k, 6 * k]; }
  orb.target.copy(V(...c)); cam.position.copy(V(c[0] + o[0], c[1] + o[1], c[2] + o[2])); orb.update(); poke();
}
function set(k, v) { goal[k] = v; if (calm) { anim[k] = v; pose(); light(); } ui(); }
const start = q => { ({pos, yaw, pit} = q.walk); pos = [...pos]; look(); };
function mode(v) { if (v === 'spot') return spot(S.spot); S.mode = v; roll = 0; orb.enabled = v === 'orbit'; lens(); if (v === 'orbit') { home(); if (S.room === 'all') set('door', 1); } else { if (S.room === 'all') S.room = 'hall'; set('door', 1); start(cur()); } show(); light(); ui(); }
function go(id) { S.room = id; $('i').hidden = true; if (S.mode === 'walk' && id !== 'all') { start(cur()); light(); ui(); } else mode('orbit'); } // 走动时选房间就站到那一间，其余情况切到俯瞰
const SPOTS = [...info.spots, ...small.spots];
function spot(i) {
  const n = SPOTS.length; S.spot = (i + n) % n; const s = SPOTS[S.spot], f3 = s[10] ? p => p : fit3, a = s[4] * D, p = s[5] * D, d = f3([Math.cos(a) * Math.cos(p), Math.sin(a) * Math.cos(p), Math.sin(p)]);
  pos = f3([s[1], s[2], s[3]]); yaw = Math.atan2(d[1], d[0]) / D; pit = Math.atan2(d[2], Math.hypot(d[0], d[1])) / D; roll = s[6]; for (const k in goal) anim[k] = goal[k] = 0; S.lamp = s[12] ?? 1; S.hour = s[11] ?? info.hour; $('th').value = S.hour; S.mode = 'spot'; S.room = s[10] || 'sofa'; orb.enabled = false; lens(); look(); pose(); show(); light(); ui();
}
const M_ = .13, inside = (x, y) => ROOMS.some(q => q.rects.some(b => x > b[0] + .2 && x < b[1] - .2 && y > b[2] + .2 && y < b[3] - .2)) || flat.GATES.some(b => x > b[0] && x < b[1] && y > b[2] && y < b[3]);
const solids = [...info.solids.map(b => [b[0] * FIT[0], b[1] * FIT[0], b[2] * FIT[1], b[3] * FIT[1]]), ...flat.SOLIDS], blocked = (x, y) => !inside(x, y) || solids.some(b => x > b[0] - M_ && x < b[1] + M_ && y > b[2] - M_ && y < b[3] + M_);
function step(dt) {
  if (S.mode !== 'walk') return; const f = (key.w || key.arrowup ? 1 : 0) - (key.s || key.arrowdown ? 1 : 0) - joy[1], r = (key.d ? 1 : 0) - (key.a ? 1 : 0) + joy[0], t = (key.arrowleft ? 1 : 0) - (key.arrowright ? 1 : 0);
  if (t) { yaw += t * 75 * dt; look(); } if (!f && !r) return; const a = yaw * D, sp = 1.2 * dt, x = pos[0] + (Math.cos(a) * f + Math.sin(a) * r) * sp, y = pos[1] + (Math.sin(a) * f - Math.cos(a) * r) * sp;
  if (!blocked(x, pos[1])) pos[0] = x; if (!blocked(pos[0], y)) pos[1] = y; look();
  const q = roomAt(pos[0], pos[1]); if (q && q.id !== S.room) { S.room = q.id; light(); ui(); }
}
let drag = null, moved = 0; const cv = ren.domElement;
cv.addEventListener('pointerdown', e => { moved = 0; drag = [e.clientX, e.clientY]; if (S.mode !== 'orbit') cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (!drag) return; const x = e.clientX - drag[0], y = e.clientY - drag[1]; moved += Math.abs(x) + Math.abs(y); drag = [e.clientX, e.clientY]; if (S.mode === 'orbit') return; const k = cam.fov / box.clientHeight; yaw += x * k; pit = Math.max(-85, Math.min(85, pit + y * k)); look(); });
cv.addEventListener('pointerup', e => { drag = null; if (moved < 6) pick(e); }); cv.addEventListener('pointercancel', () => drag = null);
cv.addEventListener('wheel', e => { if (S.mode === 'orbit') return; e.preventDefault(); cam.fov = Math.max(18, Math.min(100, cam.fov + e.deltaY * .03)); cam.updateProjectionMatrix(); poke(); }, {passive: false});
const rc = new T.Raycaster;
function pick(e) {
  const b = cv.getBoundingClientRect(); rc.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam);
  const h = rc.intersectObjects(items.filter(g => g.visible), true).find(h => h.object.visible && h.object.material.name !== 'glass'); if (CAT?.pick(rc, h ? h.distance : 99)) return showCat(); if (!h) return void ($('i').hidden = true);
  let g = h.object; while (!g.userData.name) g = g.parent; const u = g.userData; $('iN').textContent = u.name; $('iS').textContent = u.size; $('iE').textContent = ['没有依据，纯推测', '只拍到一部分，或做了简化', '照片里看得清楚', '只有平面图，样子是推定的'][u.ev]; $('iT').textContent = u.note; $('i').hidden = false;
}
addEventListener('keydown', e => { if (/INPUT|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey) return; const k = e.key.toLowerCase(); key[k] = 1; if (S.mode === 'walk' && k.startsWith('arrow')) e.preventDefault(); if (S.mode === 'spot' && (k === 'arrowleft' || k === 'arrowright')) spot(S.spot + (k === 'arrowright' ? 1 : -1)); if (k === 'h') bare(!document.body.classList.contains('bare')); });
addEventListener('keyup', e => key[e.key.toLowerCase()] = 0); addEventListener('blur', () => { for (const k in key) key[k] = 0; });
const joy = [0, 0], J = $('joy'); let jd = 0; const js = e => { const b = J.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1, l = Math.max(1, Math.hypot(x, y)); joy[0] = x / l; joy[1] = y / l; J.firstElementChild.style.transform = `translate(${joy[0] * 34}px,${joy[1] * 34}px)`; };
J.addEventListener('pointerdown', e => { jd = 1; J.setPointerCapture(e.pointerId); js(e); }); J.addEventListener('pointermove', e => jd && js(e)); for (const n of ['pointerup', 'pointercancel']) J.addEventListener(n, () => { jd = 0; joy[0] = joy[1] = 0; J.firstElementChild.style.transform = ''; });

/* ---------- 猫咪 ---------- */
let CAT = null; // 组件在 cat.js（模型和动作）、catlife.js（找路和作息）、catroom.js（按钮和点选）
const catFree = (x, y) => (ROOMS.some(q => q.rects.some(b => x > b[0] + .17 && x < b[1] - .17 && y > b[2] + .17 && y < b[3] - .17)) || flat.GATES.some((b, i) => (i === 4 || goal.door && anim.door > .6) && x > b[0] + (i === 4 ? 0 : .05) && x < b[1] - (i === 4 ? 0 : .05) && y > b[2] && y < b[3])) && !solids.some(b => x > b[0] - .11 && x < b[1] + .11 && y > b[2] - .11 && y < b[3] + .11);
const addCat = async () => {
  CAT = await catRoom({ren,coarse,seen:(k,p)=>OC.vis(k,p,.3),T, sc, cam, orb, V, items, poke, calm, box, ao: AO, free: catFree, bounds: [-1.8, 4, -5.2, 3.4], start: [-.6, -2.6, 100],
    nests: [{at: [2.15, .45], from: [2.2, 1.1], a: 20}, {at: [2.2, 2.85], from: [2.0, 2.1], a: 190}, {at: [2.95, -2.75], from: [2.38, -2.76], a: 120}],
    over: () => S.mode === 'orbit', walking: () => S.mode === 'walk', zone: () => S.mode === 'orbit' && S.room !== 'all' ? {id: S.room, rects: cur().rects} : null, eye: () => [pos[0], pos[1], yaw], toOver: () => go('all') || mode('orbit')});
  window.APP.CAT = CAT; poke();
};
const showCat = () => { ['iN', 'iS', 'iE', 'iT'].forEach((k, i) => $(k).textContent = CAT_INFO[i]); $('i').hidden = false; };

/* ---------- 尺寸标注 ---------- */
const dims = new T.Group, lm = new T.LineBasicMaterial({color: '#b8321a'}); dims.visible = false; sc.add(dims);
const lab = [], tagLab = (p, t, id, el = 'span') => { const e = document.createElement(el); e.className = 'lb'; e.textContent = t; e.hidden = true; box.append(e); lab.push([V(...p), e, id]); return e; };
const dimLine = (a, b, t, id) => { const l = new T.Line(new T.BufferGeometry().setFromPoints([V(...a), V(...b)]), lm); l.userData.id = id; dims.add(l); tagLab(a.map((v, i) => (v + b[i]) / 2), t, id); };
for (const [a, b, t] of info.dims) dimLine(fit3(a), fit3(b), t, 'sofa');
for (const q of ROOMS) if (q.id !== 'sofa') { const [a, b, c, d] = hull(q), e = q.id === 'hall' ? -.118 : b; dimLine([a, c - .15, .02], [e, c - .15, .02], `${(e - a + .001).toFixed(2)} m`, q.id); dimLine([a - .15, c, .02], [a - .15, d, .02], `${(d - c).toFixed(2)} m`, q.id); }
dimLine([-2.3, -5.07, .02], [-2.3, 3.32, .02], '屋内总长 8.39 m', 'all'); dimLine([-1.72, 3.9, .02], [3.905, 3.9, .02], '屋内总深 5.63 m', 'all');
for (const q of ROOMS) { const c = q.id === 'hall' ? [-.7, -3.3] : [(q.rects[0][0] + q.rects[0][1]) / 2, (q.rects[0][2] + q.rects[0][3]) / 2], e = tagLab([...c, LOW], q.name, 'name', 'button'); e.className = 'lb rm'; const s = document.createElement('small'); s.textContent = `${q.area} m²`; e.append(s); e.onclick = () => go(q.id); }
const OC = OCC(T, ren, sc, () => cam, () => dirty = 1, {screen: false});
function labels() { const w = box.clientWidth, h = box.clientHeight; for (const l of dims.children) l.visible = l.userData.id === (all() ? 'all' : S.room); for (const [p, e, id] of lab) { const q = p.clone().project(cam); e.hidden = (id === 'name' ? !all() : !S.dims || id !== (all() ? 'all' : S.room)) || q.z > 1 || Math.abs(q.x) > 1 || Math.abs(q.y) > 1 || !OC.vis(e, p, id === 'name' ? .6 : .3); if (!e.hidden) e.style.transform = `translate(-50%,-50%) translate(${(q.x + 1) / 2 * w}px,${(1 - q.y) / 2 * h}px)`; } }

/* ---------- 界面 ---------- */
const press = (i, v) => $(i).setAttribute('aria-pressed', !!v), bare = v => { document.body.classList.toggle('bare', v); $('sh').hidden = !v; };
function ui() {
  CAT?.ui();
  press('m0', S.mode === 'orbit'); press('m1', S.mode === 'walk'); press('m2', S.mode === 'spot'); press('kl', S.lamp); press('kb', goal.cur); press('kw', goal.ward); press('kd', goal.door); press('ks', S.dims); press('ke', S.ev); for (const b of $('rooms').children) b.setAttribute('aria-pressed', b.dataset.id === S.room); const so = S.room === 'sofa'; $('kb').hidden = !so && S.room !== 'small'; $('kw').hidden = !so; $('m2').disabled = false;
  $('b').hidden = S.mode !== 'spot'; $('bn').textContent = SPOTS[S.spot][0]; $('bs').textContent = `${S.spot + 1} / ${SPOTS.length}`; $('key').hidden = !S.ev; J.classList.toggle('on', S.mode === 'walk');
  $('hint').textContent = S.mode === 'orbit' ? '拖动旋转，滚轮缩放，点物品看说明' : S.mode === 'walk' ? (coarse ? '拖动画面转头，左下摇杆走动' : '拖动转头，W A S D 走动') : '拖动环看，左右箭头换机位';
  const h = S.hour, d = new Date(2024, 0, S.doy + 1); $('oh').textContent = `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`; $('od').textContent = `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
}
for (const [id, name] of [['all', '全屋'], ...ROOMS.map(r => [r.id, r.name])]) { const b = document.createElement('button'); b.textContent = name; b.dataset.id = id; b.onclick = () => go(id); $('rooms').append(b); }
$('m0').onclick = () => mode('orbit'); $('m1').onclick = () => mode('walk'); $('m2').onclick = () => spot(S.spot);
$('kl').onclick = () => { S.lamp ^= 1; light(); ui(); }; $('kb').onclick = () => set('cur', goal.cur ? 0 : 1); $('kw').onclick = () => set('ward', goal.ward ? 0 : 1); $('kd').onclick = () => set('door', goal.door ? 0 : 1); $('ks').onclick = () => { S.dims ^= 1; dims.visible = !!S.dims; poke(); ui(); }; $('ke').onclick = () => { S.ev ^= 1; paint(); poke(1); ui(); };
$('th').value = S.hour; $('td').value = S.doy; $('th').oninput = e => { S.hour = +e.target.value; light(); ui(); }; $('td').oninput = e => { S.doy = +e.target.value; light(); ui(); }; $('tf').onchange = e => { S.face = e.target.value; light(); };
const time = (h, l) => { S.hour = h; $('th').value = h; S.lamp = l; light(); ui(); }; $('ty').onclick = () => time(12, 0); $('tn').onclick = () => time(info.hour, 1);
$('b0').onclick = () => spot(S.spot - 1); $('b1').onclick = () => spot(S.spot + 1); $('ix').onclick = () => $('i').hidden = true; $('hd').onclick = () => bare(true); $('sh').onclick = () => bare(false); $('pc').onclick = () => { const o = $('p').classList.toggle('cl'); $('pc').setAttribute('aria-expanded', !o); }; if (innerWidth < 900) $('pc').click();
const tip = $('hp'); $('hb').onclick = () => tip.showModal(); $('hx').onclick = () => tip.close();

/* ---------- 渲染 ---------- */
let AO = null;
const cmp = new EffectComposer(ren, new T.WebGLRenderTarget(4, 4, {type: T.HalfFloatType, samples: 4})); cmp.addPass(new RenderPass(sc, cam));
if (!coarse) { const ao = new GTAOPass(sc, cam, 4, 4); ao.updateGtaoMaterial({radius: .22, distanceExponent: 1.2, thickness: .35, scale: 1, samples: 16}); ao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, radiusExponent: 1, rings: 2, samples: 16}); ao.blendIntensity = .75; ao.normalMaterial.side = T.DoubleSide; cmp.addPass(ao); AO = ao; }
cmp.addPass(new OutputPass);
let last = 0;
function draw() { if (S.mode === 'orbit') { const c = cam.position; for (const {g, b} of caps) if (g.visible) [c.x > b[0], c.x < b[1], -c.z > b[2], -c.z < b[3], c.x > b[0] && -c.z > b[2]].forEach((v, i) => g.children[i] && (g.children[i].visible = v)); } if (AO) AO.normalMaterial.side = S.mode === 'orbit' ? T.FrontSide : T.DoubleSide; if (shadow) { ren.shadowMap.needsUpdate = true; shadow = 0; } dirty = 0; cmp.render(); OC.tick(); if (S.dims || all() || lab.some(l => !l[1].hidden)) labels(); }
function loop(t) {
  if (!window.APP.hold) requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t; step(dt);
  if (S.mode === 'orbit') { orb.update(); }
  let ch = 0; for (const k in goal) { const d = goal[k] - anim[k]; if (d) { anim[k] = Math.abs(d) < .012 ? goal[k] : anim[k] + Math.sign(d) * Math.min(Math.abs(d), dt * 1.5); ch = k === 'cur' ? 2 : Math.max(ch, 1); } } if (ch) { pose(); if (ch === 2) light(); }
  if (CAT?.tick(dt)) dirty = 1;
  if (dirty) { CAT?.detail(); draw(); CAT?.label(); }
}
try {
  let n = 0; const get = u => PK.get(u, k => { n += k; $('lp').textContent = `正在搬家具，已读取 ${Math.round(n / 1024)} KB`; });
  const [K1, K2] = await Promise.all([get(info.kit), get(flat.kitURL)]), kitOf = K => (g, name) => { if (!K[name]) throw Error('缺少零件 ' + name); for (const [m, geo] of kitMeshes(K[name])) add(g, geo, m, !/glass|clear/.test(m)); return g; }, kit = kitOf(K1);
  root = sofa; OBJ = room.build({reg, add, quad, bx, kit, at, sc: sofa, M}); caps.push({g: OBJ.cap, id: 'sofa', b: byId.sofa.rects[0]});
  const HIGH = '墙面 天花板 顶角线 灰紫色床幔 演唱会海报 墙上的卡片 三张节点图纸 窗边的一排小照片 窗户和卷帘盒 窗帘杆 白色纸灯笼 白色条纹纱帘 吸顶灯 门套 房门 柱子上挂的三个包 开关和插座 挂在柜门上的衣物'.split(' '); for (const g of items) if (HIGH.includes(g.userData.name)) g.userData.hi = 1; OBJ.lamp.userData.lamp = 1;
  root = sc; FL = flat.build({reg: (id, ...u) => { tag = id; return reg(...u); }, add, quad, bx, kit: kitOf(K2)});
  tag = 'small'; const ki = kitOf(K2); SM = FL.small({reg, add, quad, kit: ki}); // 烫衣板和沙发卧室照片里的是同一块，直接用那个零件
  { const g = kit(reg('烫衣板', '长约 1.12 米，高 0.76 米', 2, '黑白圆点布面，架在窗边当桌子用。'), 'iron'); g.scale.set(FIT[0], FIT[2], FIT[1]); g.position.copy(V(.03, -5.24, 0)); }
  for (const q of ROOMS) if (q.id !== 'sofa') {
    tag = q.id; if (q.id !== 'small') { const g = kit(reg('吸顶灯', '', 0, '平面图上没有画灯，这盏是为了照明加的。'), 'lamp'); g.position.copy(V(q.lamp[0], q.lamp[1], H)); g.traverse(o => o.castShadow = false); g.userData.hi = g.userData.lamp = 1; }
    q.rects.forEach(b => { const c = new T.Group, e = .09, f = (x0, x1, y0, y1) => bx(c, x0, x1, y0, y1, H, H + .004, 'cut').castShadow = false; f(b[0] - e, b[0], b[2] - e, b[3] + e); f(b[1], b[1] + e, b[2] - e, b[3] + e); f(b[0], b[1], b[2] - e, b[2]); f(b[0], b[1], b[3], b[3] + e); sc.add(c); caps.push({g: c, id: q.id, b}); });
  }
  window.APP = {S, spot, go, blocked, mode, set, cam, poke, light, anim, goal, pose, draw, look, fit}; new ResizeObserver(fit).observe(box); fit(); mode('orbit'); const h0 = location.hash.slice(1).replace('piano', 'small'); if (byId[h0]) go(h0); pose(); light(); ui(); requestAnimationFrame(loop); $('ld').remove(); addCat().catch(e => console.error(e));
} catch (e) { console.error(e); $('lp').textContent = '模型没能加载，请刷新重试。'; }
