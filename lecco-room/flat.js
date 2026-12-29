// 莱科小屋其他房间：沿用“我的房间”的坐标，x 从东面窗墙往里，y 从门墙到床头墙，z 向上（米）。
// 位置和大小来自平面图（按图上面积换算），家具、材质来自 2024 年 4 月 8 日的照片。
import * as T from 'three';
export const CUT = 1.2; // 整套俯瞰时墙体的高度
const DOOR = 2.1;
// 房间：r 平面范围 [x0,x1,y0,y1]，h 层高，at 进门后的站位 [x,y,朝向,俯仰]，win 采光口 [x,y,朝外方向]，area 图上面积
export const ROOMS = [
  {id: 'my', name: '我的房间', sub: '图上标 Living Room', r: [0, 5.42, 0, 3.14], h: 3.44, at: [3.35, .55, 128, -6], lamp: [2.53, 1.52, 2.62], win: [0, 1.7, -1], area: 14.32},
  {id: 'kitchen', name: '厨房', r: [0, 5.38, -3.49, -.12], h: 3.44, at: [5.0, -2.2, 172, -6], lamp: [2.1, -1.55, 2.25], win: [0, -2.13, -1], area: 18.08},
  {id: 'bedA', name: '白床卧室', sub: '图上左上角', r: [0, 3.67, -7.59, -3.61], h: 3.44, at: [3.42, -4.15, 207, -9], lamp: [1.75, -5.6, 3.3], win: [0, -5.57, -1], area: 14.5},
  {id: 'hallA', name: '小走廊', r: [3.79, 5.4, -4.6, -3.61], h: 2.7, at: [4.75, -3.85, 215, -8], lamp: [4.6, -4.1, 2.55], area: 1.59},
  {id: 'bathA', name: '淋浴间', sub: '图上左上角', r: [3.79, 5.4, -7.59, -4.73], h: 2.55, at: [4.62, -4.95, 268, -12], lamp: [4.6, -5.9, 2.45], warm: 1, area: 4.61},
  {id: 'hall', name: '门厅', r: [5.5, 8.24, -3.49, -.12], h: 3.44, at: [5.95, -1.0, -34, -8], lamp: [6.85, -1.8, 3.2], area: 11.32},
  {id: 'pass', name: '过道', r: [8.24, 10.45, -3.49, -2.515], h: 3.0, at: [8.6, -2.95, 0, -8], lamp: [9.4, -3.0, 2.8], area: 0},
  {id: 'bathB', name: '米色瓷砖卫生间', sub: '图上下方', r: [8.32, 10.43, -7.12, -3.61], h: 3.1, at: [9.42, -3.78, 272, -13], lamp: [9.35, -5.4, 2.9], warm: 1, area: 7.47},
  {id: 'bedB', name: '黑床卧室', sub: '图上最下方', r: [10.59, 13.61, -7.12, -2.515], h: 3.44, at: [10.95, -3.05, -32, -9], lamp: [12.1, -4.6, 3.2], win: [13.61, -4.24, 1], area: 14.01},
  {id: 'balA', name: '厨房阳台', r: [-1.45, -.6, -2.96, -.87], h: 0, at: [-.95, -1.9, 0, -4], area: 1.7, out: -1},
  {id: 'balB', name: '卧室阳台', r: [13.96, 14.81, -5.4, -3.02], h: 0, at: [14.35, -4.2, 180, -4], area: 2.03, out: 1}];
// 门洞，走动时可以穿过；my 是“我的房间”的门，关上就不能过
export const PASS = [[2.98, 3.82, -.4, .4, 'my'], [-.8, .4, -2.72, -1.54], [4.3, 5.1, -3.9, -3.2], [3.4, 4.1, -4.52, -3.75], [4.02, 4.8, -5.0, -4.3], [5.1, 5.8, -3.12, -2.16], [8.0, 8.6, -3.49, -2.515], [9.1, 9.86, -3.9, -3.2], [10.2, 10.9, -3.45, -2.67], [13.3, 14.2, -4.82, -3.65]];
export const BLOCK = [[0, .64, -3.49, -2.89], [.64, 3.7, -3.49, -2.85], [.62, 2.25, -1.75, -.2], [4.2, 4.85, -.32, -.12],
  [1.2, 2.95, -7.59, -5.5], [-.2, .4, -6.1, -5.05], [0, .45, -7.59, -7.2], [0, 2.4, -4.4, -3.61], [3.79, 5.4, -7.59, -6.72], [4.85, 5.4, -6.62, -5.05],
  [6.6, 7.3, -3.49, -2.9], [8.05, 8.24, -2.45, -1.85], [9.75, 10.43, -4.52, -3.61], [8.32, 9.0, -6.6, -4.9], [9.95, 10.43, -6.75, -5.95],
  [10.59, 12.6, -5.5, -4.05], [10.59, 12.4, -7.12, -6.48], [13.0, 13.61, -3.55, -2.52], [10.59, 11.05, -4.05, -3.55], [13.25, 13.61, -7.12, -6.75]];
export const roomAt = (x, y) => { let b = 0, bd = 1e9; ROOMS.forEach((o, i) => { const [a, c, d, e] = o.r, q = Math.hypot(Math.max(a - x, 0, x - c), Math.max(d - y, 0, y - e)); if (q < bd) { bd = q; b = i; } }); return b; };

// 墙：沿 a 轴从 a0 到 a1，厚度 c0 到 c1，o 是洞口 [起, 止, 下沿, 上沿]
const WALLS = [
  ['y', -7.83, 3.4, -.6, -.006, [[-6.33, -4.81, 0, 2.8], [-2.76, -1.5, 0, 2.42], [.95, 2.45, 0, 2.8]]],
  ['x', -.006, 5.64, -7.83, -7.59], ['y', -7.59, -3.73, 5.4, 5.64],
  ['y', -7.59, -3.61, 3.67, 3.79, [[-4.54, -3.74, 0, DOOR]]], ['x', 3.79, 5.4, -4.73, -4.6, [[4.0, 4.8, 0, DOOR]]],
  ['x', -.006, 5.4, -3.61, -3.49, [[4.3, 5.1, 0, DOOR]]], ['x', 5.4, 8.08, -3.73, -3.49],
  ['y', -7.36, -3.49, 8.08, 8.32], ['x', 8.32, 13.61, -7.36, -7.12], ['x', 8.32, 10.45, -3.61, -3.49, [[9.08, 9.88, 0, DOOR]]],
  ['y', -7.12, -2.515, 10.45, 10.59, [[-3.46, -2.66, 0, DOOR]]], ['x', 8.24, 13.61, -2.515, -2.27],
  ['y', -7.36, -2.27, 13.61, 13.96, [[-4.87, -3.61, 0, 2.42]]], ['y', -3.49, .12, 8.24, 8.48, [[-3.49, -2.515, 0, 2.35], [-1.58, -.78, 0, DOOR]]],
  ['x', 5.426, 8.24, -.12, .12], ['y', -3.49, -.12, 5.38, 5.5, [[-3.13, -2.15, 0, 2.4]]],
  ['x', -.006, 5.426, -.12, -.006, [[3.0, 3.8, 0, 2.1]]], ['x', -.006, 5.426, 3.146, 3.4], ['y', -.006, 3.4, 5.426, 5.7]];

export function materials(M, m, tex, wood, R) {
  const two = {side: T.DoubleSide};
  const cloud = tex(1024, 1024, (g, w) => {
    g.fillStyle = '#4b423c'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 420; i++) { const x = R() * w, y = R() * w, r = 30 + R() * 150, c = R() < .5 ? '110,92,76' : '30,25,23'; for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) { if (x + dx < -r || x + dx > w + r || y + dy < -r || y + dy > w + r) continue; const k = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); k.addColorStop(0, `rgba(${c},.10)`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r); } }
    for (let i = 0; i < 260; i++) { g.strokeStyle = R() < .6 ? 'rgba(160,140,120,.10)' : 'rgba(20,16,14,.16)'; g.lineWidth = .8 + R() * 2.2; const x = R() * w, y = R() * w, a = R() * 7; g.beginPath(); g.arc(x, y, 20 + R() * 90, a, a + .5 + R()); g.stroke(); }
  }, .4, .4);
  const tile = tex(800, 400, (g, w, h) => { g.fillStyle = '#b9ab90'; g.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const l = 82 + R() * 3; g.fillStyle = `hsl(40 34% ${l}%)`; g.fillRect(c * 400 + 2, r * 100 + 2, 396, 96); } }, 1, 1);
  const rust = tex(512, 512, (g, w) => { g.fillStyle = '#6a4a36'; g.fillRect(0, 0, w, w); for (let i = 0; i < 420; i++) { g.strokeStyle = R() < .55 ? '#2f1e15' : '#94705200'.slice(0, 7); g.globalAlpha = .05 + R() * .22; g.lineWidth = 1 + R() * 7; const y = R() * w; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + R() * 14 - 7, w * .7, y + R() * 14 - 7, w, y); g.stroke(); } }, 1.2, 1.2);
  const fir = seed => tex(1024, 1024, (g, w) => { g.fillStyle = '#c9dcf2'; g.fillRect(0, 0, w, w); for (let t = 0; t < 7; t++) { const cx = 70 + t * 150 + R() * 60, top = 160 + R() * 330; for (let i = 0; i < 900; i++) { const k = R(), y = top + k * (w - top), s = 14 + k * 170; g.strokeStyle = `hsl(${seed + R() * 26} 28% ${16 + R() * 26}%)`; g.lineWidth = 3 + R() * 6; const x = cx + (R() * 2 - 1) * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x - cx) * .12 + R() * 10 - 5, y + 12 + R() * 14); g.stroke(); } } });
  m('resin', '#fff', .38, {map: cloud}); m('tile', '#fff', .45, {map: tile}); m('greige', '#b9a792', .6); m('wall2', '#e6e2dc', .95); m('cut2', '#4a433c', 1); m('ceil2', '#eeebe6', .95, {shadowSide: T.DoubleSide});
  m('kfront', '#dcd8d3', .5); m('ktop', '#6d6561', .45); m('plinth', '#8a7d72', .6); m('splash', '#b3b5b8', .4, {metalness: .4}); m('blackw', '#23262b', .55); m('screenk', '#0c0d10', .2); m('sheetw', '#efeef2', .9); m('piping', '#9db7b4', .7);
  m('mirrorg', '#b9c3c8', .08, {metalness: .95, envMapIntensity: 1.1}); m('rustic', '#fff', .7, {map: rust}); m('edoorw', '#fff', .4, {map: wood('#4a211a', '#23100c')}); m('parapet', '#ddd6b8', .9); m('basinw', '#d9d8d4', .3); m('deck', '#a58d80', .85); m('clight', '#fff', 1, {emissive: '#fff1dc', emissiveIntensity: 2});
  M.fir = new T.MeshBasicMaterial({map: fir(95)}); M.fir.name = 'fir'; M.skyp = new T.MeshBasicMaterial({color: '#c9dcf2'}); M.skyp.name = 'skyp';
}

export function buildFlat(K, F, {V, M, kitGroup, quad, bx, sc, items, D, L, W, H}) {
  const all = [], low = [], high = [];
  const reg = (g, name, size, ev, note, to = all) => { g.userData = {name, size, ev, note, day: 0, flat: 1}; sc.add(g); items.push(g); to.push(g); return g; };
  const k = n => kitGroup(F, n), put = (g, x, y, a = 0, z = 0) => { g.position.copy(V(x, y, z)); g.rotation.y = a * D; return g; };
  // 墙体：矮墙给俯瞰用，整墙给走动用
  const wallSet = (top, g) => {
    const b = (x0, x1, y0, y1, z0, z1) => { if (z1 - z0 < .01) return; const o = bx(g, x0, x1, y0, y1, z0, z1, 'wall2'); if (top < H && Math.abs(z1 - top) < .001) { o.material = [M.wall2, M.wall2, M.cut2, M.wall2, M.wall2, M.wall2]; } };
    for (const [ax, a0, a1, c0, c1, os = []] of WALLS) {
      const s = (p, q, z0, z1) => { if (q - p > .001) ax === 'x' ? b(p, q, c0, c1, z0, Math.min(z1, top)) : b(c0, c1, p, q, z0, Math.min(z1, top)); };
      let p = a0; for (const [q, r, z0, z1] of os) { s(p, q, 0, top); if (z0 > 0) s(q, r, 0, z0); if (z1 < top) s(q, r, z1, top); p = r; } s(p, a1, 0, top);
    }
    for (const [y0, y1] of [[-6.33, -4.81], [.95, 2.45]]) b(-.6, -.506, y0, y1, 0, .95);
  };
  const wl = reg(new T.Group, '墙体', '俯瞰时只显示下半截', 3, '位置和厚度来自平面图。', low), wh = reg(new T.Group, '墙体', '层高按我的房间取 3.44 米', 3, '位置和厚度来自平面图。', high);
  wallSet(CUT, wl); wallSet(H, wh);
  // 地面、吊顶、踢脚线
  const wood2 = new Set(['kitchen']), size = o => `${o.area ? `平面图标注 ${o.area.toFixed(2)} 平方米，` : ''}约 ${(o.r[1] - o.r[0]).toFixed(2)} × ${(o.r[3] - o.r[2]).toFixed(2)} 米`;
  const face = (g, a, b, c, d, z, mat, up, uv) => { const q = quad(g, ...(up ? [[a, c, z], [b, c, z], [b, d, z], [a, d, z]] : [[a, d, z], [b, d, z], [b, c, z], [a, c, z]]), mat, uv); return q; };
  for (const o of ROOMS) {
    if (o.id === 'my') continue; const [a, b, c, d] = o.r, g = reg(new T.Group, o.name, o.id === 'pass' ? '宽约 0.98 米' : o.id === 'hall' ? '连过道共 11.32 平方米（平面图标注）' : size(o), 2, o.h ? wood2.has(o.id) ? '人字拼木地板，和我的房间相同。' : '深色地面，照片里像是整体涂抹的树脂或微水泥。' : '地面颜色按照片，深度来自平面图。');
    if (wood2.has(o.id)) face(g, a, b, c, d, 0, 'floor', 1, [(a + .5) / 5.92, 0, (b + .5) / 5.92, 0, (b + .5) / 5.92, 1, (a + .5) / 5.92, 1]);
    else if (o.h) face(g, a, b, c, d, 0, 'resin', 1, [a, c, b, c, b, d, a, d]); else bx(g, a, b, c, d, -.15, 0, 'deck');
    if (o.h) {
      const grid = o.id === 'kitchen' || o.id === 'bedA', e = reg(new T.Group, '吊顶', `按 ${o.h.toFixed(2)} 米建`, grid ? 1 : 3, '层高是推测的，照片里只能看出大致高低。', high);
      face(e, a - .1, b + .1, c - .1, d + .1, o.h, grid ? 'ceil' : 'ceil2', 0, [a / .6, d / 1.2, b / .6, d / 1.2, b / .6, c / 1.2, a / .6, c / 1.2]);
      if (!o.warm) { // 踢脚线：避开门洞
        const s = reg(new T.Group, '深色踢脚线', '高约 9 厘米', 2, ''), t = .014, z = .09;
        for (const [ax, fix, p0, p1, sg] of [['y', a, c, d, 1], ['y', b, c, d, -1], ['x', c, a, b, 1], ['x', d, a, b, -1]]) {
          const cut = []; let solid = 0; for (const [wx, w0, w1, c0, c1, os = []] of WALLS) if (wx === ax && Math.min(Math.abs(c0 - fix), Math.abs(c1 - fix)) < .02 && w1 > p0 && w0 < p1) { solid = 1; for (const q of os) if (q[2] === 0) cut.push([q[0] - .08, q[1] + .08]); }
          if (!solid) continue; let p = p0; for (const [q, r] of [...cut.sort((m, n) => m[0] - n[0]), [p1, p1]]) { const e1 = Math.min(q, p1); if (e1 - p > .02) ax === 'x' ? bx(s, p, e1, Math.min(fix, fix + sg * t), Math.max(fix, fix + sg * t), 0, z, 'skirt') : bx(s, Math.min(fix, fix + sg * t), Math.max(fix, fix + sg * t), p, e1, 0, z, 'skirt'); p = Math.max(p, r); }
        }
      }
    }
  }
  { // 门槛处的地面
    const g = reg(new T.Group, '门洞地面', '', 2, ''); for (const [a, b, c, d, w] of [[3, 3.8, -.13, .001, 1], [-.6, 0, -2.76, -1.5, 1], [5.38, 5.5, -3.13, -2.15, 1], [4.3, 5.1, -3.61, -3.49], [3.67, 3.79, -4.54, -3.74], [4, 4.8, -4.73, -4.6], [8.2, 8.5, -3.49, -2.515], [9.08, 9.88, -3.61, -3.49], [10.45, 10.59, -3.46, -2.66], [13.61, 13.96, -4.87, -3.61], [-.5, 0, -6.33, -4.81]])
      w ? face(g, a, b, c, d, .001, 'floor', 1, [(a + .5) / 5.92, .3, (b + .5) / 5.92, .3, (b + .5) / 5.92, .3 + (d - c) / 3.37, (a + .5) / 5.92, .3 + (d - c) / 3.37]) : face(g, a, b, c, d, .001, 'resin', 1, [a, c, b, c, b, d, a, d]);
  }
  const G = (key, x, y, a, z, name, size, ev, note, to) => reg(put(k(key), x, y, a, z), name, size, ev, note, to);
  // 门：复用我的房间的门扇和门套
  const door = (hx, hy, a) => { const g = reg(kitGroup(K, 'rdoor'), '白色房门', '门扇约 0.80 × 2.09 米', 2, '款式和我的房间相同，位置来自平面图。'); put(g, hx, hy, a - 180); };
  door(3.70, -3.745, 180); door(4.005, -4.70, 269); door(5.095, -3.58, 270); door(9.085, -3.58, 267); door(10.56, -2.665, 0);
  const casing = (x, y, a) => { const i = kitGroup(K, 'casing'), g = new T.Group; i.position.x = -3.4; g.add(i); put(g, x, y, a); reg(g, '门套', '外沿高 2.17 米', 2, ''); };
  casing(3.4, -.12, 180); casing(4.7, -3.49, 0); casing(4.7, -3.61, 180); casing(3.67, -4.14, 90); casing(3.79, -4.14, -90); casing(4.4, -4.6, 0); casing(4.4, -4.73, 180); casing(9.48, -3.49, 0); casing(9.48, -3.61, 180); casing(10.45, -3.06, 90); casing(10.59, -3.06, -90);
  const ed = G('edoor', 8.27, -1.18, 180, 0, '入户门', '约 0.80 × 2.10 米', 1, '深色木门，照片里只拍到一条边，门板花纹是推测的。');
  // 厨房
  G('kitchen', 0, -3.49, 90, 0, '橱柜', '沿墙约 3.7 米', 1, '由近到远是水槽、沥水板、灶台和两组高柜。高柜正面只看到一条边，烤箱和冰箱位置是推测的。');
  all.at(-1).scale.z = -1.06;
  G('ac', 2.75, -3.49, 90, 2.72, '空调', '', 1, '');
  G('tv', 0, -.72, 0, 1.55, '壁挂电视', '宽约 80 厘米', 2, '');
  G('table', 1.55, -1.02, 0, 0, '白色餐桌', '约 1.53 × 1.0 米', 2, '大小来自平面图。');
  for (const [x, y, a] of [[1.15, -1.72, 90], [1.85, -1.72, 90], [1.15, -.38, -90], [1.85, -.38, -90], [.52, -1.02, 0], [2.58, -1.02, 180]]) G('fchair', x, y, a, 0, '黑色餐椅', '', 2, '照片里有六把以上，按平面图放六把。');
  G('kpend', 1.95, -1.45, 90, 3.44, '弧形玻璃吊灯', '', 2, '');
  G('radk', 4.5, -.12, -90, 0, '铸铁暖气片', '', 1, '前面被木板挡住，片数是推测的。');
  const board = (x, s, y0, y1, z0, z1) => { const g = reg(new T.Group, '卷帘盒盖板', '', 2, '', high); bx(g, s > 0 ? x : x - .03, s > 0 ? x + .03 : x, y0, y1, z0, z1, 'white'); };
  board(0, 1, -2.98, -1.32, 2.46, 2.9); board(0, 1, -6.5, -4.64, 2.78, 3.16); board(13.61, -1, -5.08, -3.4, 2.46, 2.92);
  // 阳台
  G('french', -.44, -2.13, 180, 0, '阳台门', '约 1.22 × 2.4 米', 2, '宽度来自平面图。'); G('french', 13.86, -4.24, 0, 0, '阳台门', '约 1.22 × 2.4 米', 2, '宽度来自平面图。');
  G('rail1', -.6, -1.915, 180, 0, '厨房阳台栏杆', '', 1, '浅色竖条栏杆，透过玻璃门看到一部分。'); G('rail2', 13.96, -4.21, 0, 0, '卧室阳台', '', 1, '实心矮墙加玻璃，透过玻璃门看到一部分。');
  // 白床卧室
  const win = new T.Group; win.add(kitGroup(K, 'window')); const s = kitGroup(K, 'sash'); s.position.copy(V(-.42, 2.4, 0)); win.add(s); put(win, 0, -7.27); reg(win, '窗户', '洞口约 1.50 × 1.82 米', 2, '款式和我的房间相同。');
  G('bedA', 0, 0, 0, 0, '白色双人床', '约 1.66 × 2.06 米', 2, '床头带搁架，床下有抽屉。'); put(all.at(-1), 2.08, -7.58, 90);
  G('mirror', .02, -7.36, 28, 0, '落地镜柜', '高约 1.7 米', 2, ''); put(all.at(-1), .30, -7.42, 62);
  G('deskA', -.18, -5.66, 0, 0, '白色书桌', '约 1.02 × 0.52 米', 2, '半嵌在窗洞里。');
  G('ward24', 1.2, -3.615, -90, 0, '衣柜', '约 2.4 × 0.74 米', 3, '只在平面图上有，照片没拍到，样式是推测的。');
  G('panel', 1.75, -5.6, 90, 3.44, '长方形灯板', '约 1.2 × 0.32 米', 2, '', high);
  // 淋浴间
  G('showA', 4.595, -7.585, 90, 0, '淋浴房', '宽约 1.6 米', 2, '推拉玻璃门，占满整面墙。');
  G('wc', 5.4, -6.36, 180, 0, '坐便器', '', 2, ''); G('basinA', 5.4, -5.5, 180, 0, '洗手盆', '', 1, '照片里只露出一角。');
  G('towel', 3.79, -6.35, 0, .95, '毛巾架暖气', '', 2, '');
  // 门厅
  G('radh', 8.24, -2.14, 180, 0, '铸铁暖气片', '8 片', 2, ''); G('usink', 6.95, -3.49, 90, 0, '水槽', '', 3, '平面图上有这个图标，照片没拍到。图上的位置正好挡住通厨房的开口，所以沿墙挪开了一些。');
  G('coat', 10.2, -2.72, 0, 0, '白色衣帽架', '', 1, '照片里只拍到一部分。');
  // 下方卫生间
  G('showB', 10.43, -3.615, 180, 0, '角落淋浴房', '约 0.70 × 0.86 米', 2, '平面图没画洁具，位置和大小按照片估计。');
  all.at(-1).scale.x = .81;
  G('basinB', 10.43, -6.3, 180, 0, '方形洗手盆和镜柜', '', 2, '位置按照片估计。');
  { const g = reg(new T.Group, '贴砖矮台', '高约 1.1 米', 2, '水箱藏在里面。'); const o = bx(g, 8.32, 8.5, -7.12, -4.75, 0, 1.12, 'tile'), q = o.geometry.attributes, p = q.position, n = q.normal; for (let i = 0; i < p.count; i++) q.uv.setXY(i, (Math.abs(n.getX(i)) > .5 ? p.getZ(i) : Math.abs(n.getY(i)) > .5 ? p.getZ(i) : p.getX(i)) / .8, (Math.abs(n.getY(i)) > .5 ? p.getX(i) : p.getY(i) + .56) / .4); }
  G('bidet', 8.5, -5.35, 0, 0, '净身盆', '', 2, ''); G('wc', 8.5, -6.1, 0, 0, '坐便器', '', 2, '');
  { const g = reg(new T.Group, '灯槽', '', 2, '远端墙上的一道横板，灯藏在上面。', high); bx(g, 8.32, 10.43, -7.12, -6.62, 2.42, 2.47, 'wall2'); bx(g, 8.34, 10.41, -7.1, -6.75, 2.475, 2.49, 'clight'); }
  // 瓷砖和墙面涂层，贴在墙外 4 毫米
  const clad = (o, mat, h, sw, name, size, to) => { const g = reg(new T.Group, name, size, 2, '', to), [a, b, c, d] = o.r, e = .004;
    for (const [ax, fix, p0, p1, sg] of [['y', a, c, d, 1], ['y', b, c, d, -1], ['x', c, a, b, 1], ['x', d, a, b, -1]]) {
      const os = WALLS.filter(w => w[0] === ax && Math.min(Math.abs(w[3] - fix), Math.abs(w[4] - fix)) < .03).flatMap(w => w[5] || []).filter(q => q[1] > p0 && q[0] < p1).map(q => [q[0] - .08, q[1] + .08]);
      let p = p0; for (const [q, r] of [...os, [p1, p1]]) { if (q - p > .02) { const f = fix + sg * e, pt = (t, z) => ax === 'x' ? [t, f, z] : [f, t, z], fl = (ax === 'x') === (sg > 0); const v = fl ? [pt(q, 0), pt(p, 0), pt(p, h), pt(q, h)] : [pt(p, 0), pt(q, 0), pt(q, h), pt(p, h)], u = [p / .8, q / .8]; quad(g, ...v, mat, fl ? [u[1], 0, u[0], 0, u[0], h / .4, u[1], h / .4] : [u[0], 0, u[1], 0, u[1], h / .4, u[0], h / .4]); } p = r; }
    } };
  const by = i => ROOMS.find(o => o.id === i);
  for (const [h, to] of [[2.36, high], [CUT - .002, low]]) { clad(by('bathB'), 'tile', h, 0, '米色长条瓷砖', '约 40 × 10 厘米', to); clad(by('bathA'), 'greige', h, 0, '浅褐色墙面', '贴到约 2.1 米高', to); }
  // 黑床卧室
  G('bedB', 10.62, -4.76, 0, 0, '黑色铁架床', '约 1.4 × 2.0 米', 2, '照片里床垫还没拆塑料膜。平面图画的是 1.2 米宽，这里按照片放宽。');
  G('ward18', 11.5, -7.12, 90, 0, '棕色衣柜', '约 1.78 × 0.62 米', 1, '只拍到两扇门，宽度来自平面图，高度是估计的。');
  G('deskB', 13.61, -3.02, 180, 0, '做旧木纹书桌', '约 1.0 × 0.6 米', 2, '');
  G('night', 10.63, -3.80, 0, 0, '黑色床头桌和台灯', '', 1, ''); G('flamp', 13.4, -6.9, 90, 0, '黑色落地灯', '高约 1.85 米', 2, '');
  G('blindB', 13.61, -4.24, 180, 3.34, '收起的百叶帘', '', 2, '', high); G('ventB', 13.61, -2.95, 180, 2.55, '圆形通风口', '', 2, '', high);
  for (const [x, y, z] of [[4.6, -4.1, 2.7], [4.6, -5.9, 2.55], [6.85, -1.8, 3.44], [9.4, -3.0, 3.0], [12.1, -4.6, 3.44]]) G('clamp', x, y, 0, z, '吸顶灯', '', 0, '照片里没拍到，样式和位置是推测的。', high);
  // 窗外
  const out = (mat, x, y, z, w, h, a) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), M[mat]); o.position.copy(V(x, y, z)); o.rotation.y = a * Math.PI / 2; const g = new T.Group; g.add(o); sc.add(g); return g; };
  const view = [out('skyp', -14, -2, 4, 60, 30, 1), out('leaf2', -5.5, -3.9, 1.2, 10, 10, 1), out('skyp', 28, -4, 4, 60, 30, -1), out('fir', 21, -4.4, 1.0, 14, 14, -1)];
  return {all, low, high, view};
}
