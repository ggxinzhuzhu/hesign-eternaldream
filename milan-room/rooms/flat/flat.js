// 整套小屋的墙、地、门、窗，以及沙发卧室以外四个空间。位置来自平面图，材质、颜色和高度是推定的。
import {V, D, canvasTex, rng} from '../../kit.js';
import {H, LOW} from '../index.js';
export const kitURL = new URL('./kit.json', import.meta.url);
const E = .236, X1 = 3.905, B = -1.72, DH = 2.044;
// 门洞和窗洞：沿墙的起止、下沿、上沿
const DO = {sofa: [.364, 1.213, 0, DH], kit: [-1.31, -.505, 0, DH], piano: [-2.69, -1.87, 0, DH], bath: [-1.01, -.19, 0, DH], entry: [-1.505, -.68, 0, 2.08]};
const WI = {sofa: [.688, 1.854, .84, 2.57], kit: [-1.27, -.45, .95, 2.45], piano: [-3.75, -2.14, .86, 2.55], bath: [-1.30, -.55, 1.10, 2.30]};
// 走动时能站的范围：门口的通道（房间本身由 rects 给出）
export const GATES = [[.50, 1.08, -.4, .3], [.9, 1.65, -1.2, -.62], [-.4, .3, -2.57, -1.99], [-.9, -.3, -.4, .3], [-.4, .2, -1.32, -.45]];
export const SOLIDS = [[3.2, 3.9, -1.67, -1.02], [1.78, 2.95, -1.67, -1.15], [2.5, 3.42, -4.24, -2.24], [3.42, 3.9, -4.24, -2.78], [3.38, 3.9, -2.06, -1.78], [0, 1.52, -4.24, -3.7], [1.52, 2.54, -4.24, -3.64], [1.68, 2.24, -3.22, -2.66], [.84, 2.15, -2.32, -1.78], [1.26, 1.7, -2.47, -2.24],
  [-1.72, -1.06, 2.68, 3.32], [-1.72, -1.15, 2.17, 2.6], [-1.72, -.98, 1.6, 2.05], [-1.72, -1.15, 1.0, 1.52], [-1.72, -1.0, 0, .8], [-1.72, -.98, -.95, -.13], [-1.72, -1.08, -2.22, -.95]];

const R = rng(29);
export function materials(m) {
  // 平面图只画了轮廓，墙地都用中性的素色
  m('tilek', '#fff', .45, {map: tile('#d9d4ca', '#bfb8ab')}); m('tilet', '#fff', .35, {map: tile('#cfd6d8', '#b0babd')}); m('planeb', '#fff', .6, {map: fleck('#c9c0b3')}); m('planeh', '#fff', .55, {map: fleck('#d3cabd')});
  m('wallk', '#ece7dc', .95, {shadowSide: 2}); m('wallt', '#e6eaea', .8, {shadowSide: 2}); m('wallb', '#e8e3da', .95, {shadowSide: 2}); m('wallh', '#eae4d8', .95, {shadowSide: 2}); m('ceil2', '#dcd7d0', .95, {shadowSide: 2}); m('lowwall', '#efe8da', .95); m('lowcut', '#4a423a', 1); m('base', '#b9ae9f', .9);
}
const tile = (c, l) => canvasTex(256, 256, g => { g.fillStyle = l; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = c; g.globalAlpha = .93 + R() * .07; g.fillRect(i * 128 + 1.5, j * 128 + 1.5, 125, 125); } }, 2.5, 2.5);
const fleck = c => canvasTex(512, 512, g => { g.fillStyle = c; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { g.fillStyle = ['#fff6', '#0001', '#8a7a6844', '#fff9'][i % 4]; g.beginPath(); g.ellipse(R() * 512, R() * 512, 1 + R() * 4, 1 + R() * 3, R() * 3, 0, 7); g.fill(); } }, 1.1, 1.1);

// reg(空间, 名称, 尺寸, 依据, 说明)：依据 3 表示来自平面图
export function build({reg, add, quad, bx, kit}) {
  const out = {doors: []}, hi = g => (g.userData.hi = 1, g), PL = '平面图上有这件东西，位置和占地照图，高度、颜色和样子是推定的。';
  /* 完整高度的墙：每个空间只画朝里的一面，从外面看能看穿 */
  const wall = (g, m, ax, at, a, b, holes, eye) => {
    const P = (s, z) => ax === 'x' ? [at, s, z] : [s, at, z], q = (s, e, z0, z1) => e - s > .001 && z1 - z0 > .001 && quad(g, P(s, z0), P(e, z0), P(e, z1), P(s, z1), m, eye); let c = a;
    for (const h of [...holes].sort((p, q) => p[0] - q[0])) { q(c, h[0], 0, H); q(h[0], h[1], 0, h[2]); q(h[0], h[1], h[3], H); c = h[1]; } q(c, b, 0, H);
  };
  const reveal = (g, m, ax, p, q, h) => { // 洞口的侧壁，p 到 q 是墙厚
    const P = (s, t, z) => ax === 'x' ? [t, s, z] : [s, t, z], c = P((h[0] + h[1]) / 2, (p + q) / 2, (h[2] + h[3]) / 2), f = (...v) => quad(g, ...v, m, c);
    f(P(h[0], p, h[2]), P(h[0], q, h[2]), P(h[0], q, h[3]), P(h[0], p, h[3])); f(P(h[1], p, h[2]), P(h[1], q, h[2]), P(h[1], q, h[3]), P(h[1], p, h[3])); f(P(h[0], p, h[3]), P(h[0], q, h[3]), P(h[1], q, h[3]), P(h[1], p, h[3])); if (h[2]) f(P(h[0], p, h[2]), P(h[0], q, h[2]), P(h[1], q, h[2]), P(h[1], p, h[2]));
  };
  const shell = (id, r, m, fl, holes, label, note) => {
    const [x0, x1, y0, y1] = r, e = [(x0 + x1) / 2, (y0 + y1) / 2, 1.4], w = hi(reg(id, '墙面', label, 3, '位置照平面图，颜色是推定的。')), f = reg(id, '地面', '', 3, note), c = hi(reg(id, '天花板', '高度按沙发卧室推定', 0, '')); w.userData.wall = f.userData.floor = 1;
    wall(w, m, 'x', x0, y0, y1, holes.x0 || [], e); wall(w, m, 'x', x1, y0, y1, holes.x1 || [], e); wall(w, m, 'y', y0, x0, x1, holes.y0 || [], e); wall(w, m, 'y', y1, x0, x1, holes.y1 || [], e);
    quad(f, [x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], fl, e, [x0, y0, x1, y0, x1, y1, x0, y1]); quad(c, [x0, y0, H], [x1, y0, H], [x1, y1, H], [x0, y1, H], 'ceil2', e); return w;
  };
  const open = [0, H], K = 0; const wk = shell('kitchen', [1.31, X1, -1.666, -.13], 'wallk', 'tilek', {x1: [WI.kit], x0: [DO.kit]}, '约 2.60 × 1.54 米', '方砖是推定的。');
  reveal(wk, 'wallk', 'x', X1, X1 + E, WI.kit); reveal(wk, 'wallk', 'x', 1.22, 1.31, DO.kit);
  const wb = shell('piano', [0, X1, -4.236, -1.785], 'wallb', 'planeb', {x1: [WI.piano], x0: [DO.piano]}, '约 3.91 × 2.45 米', '地面材质是推定的。'); reveal(wb, 'wallb', 'x', X1, X1 + E, WI.piano); reveal(wb, 'wallb', 'x', -.118, 0, DO.piano);
  const wt = shell('bath', [B, -.118, 0, 3.32], 'wallt', 'tilet', {y1: [WI.bath], y0: [DO.bath]}, '约 3.32 × 1.60 米', '方砖是推定的。'); reveal(wt, 'wallt', 'y', 3.32, 3.32 + E, WI.bath); reveal(wt, 'wallt', 'y', -.13, 0, DO.bath);
  const wh = shell('hall', [B, -.118, -5.07, -.13], 'wallh', 'planeh', {x1: [[-1.54, -.13, ...open], DO.piano], y0: [DO.entry], y1: [DO.bath]}, '长约 4.94 米，宽约 1.60 米', '地面材质是推定的。');
  shell('hall', [-.118, 1.22, -1.54, -.13], 'wallh', 'planeh', {x0: [[-1.54, -.13, ...open]], x1: [DO.kit], y1: [DO.sofa]}, '约 1.34 × 1.41 米', '地面材质是推定的。'); reveal(wh, 'wallh', 'y', -.13, 0, DO.sofa); reveal(wh, 'wallh', 'y', -5.07 - E, -5.07, DO.entry); bx(wh, -.118, .16, -.226, -.13, 0, H, 'wallh');
  /* 门槛和整层底板 */
  const bs = reg('*', '地面', '', 3, ''); bx(bs, B - E, X1 + E, -4.236 - E, 3.32 + E, -.10, -.004, 'base'); bx(bs, B - E, .12, -5.07 - E, -4.236 - E, -.10, -.004, 'base'); bs.userData.walk = 1;
  /* 俯瞰用的矮墙 */
  const lw = reg('*', '墙体', '俯瞰时只画到 1.15 米高', 3, '外墙约 24 厘米厚，内墙约 9 到 25 厘米厚，照平面图。'); lw.userData.low = 1;
  const lo = (x0, x1, y0, y1, z = LOW) => { bx(lw, x0, x1, y0, y1, 0, z, 'lowwall'); bx(lw, x0, x1, y0, y1, z, z + .006, 'lowcut').castShadow = false; }, T = X1 + E, U = 3.32 + E, S = -4.236, F = -5.07 - E;
  lo(X1, T, WI.sofa[1], U); lo(X1, T, WI.kit[1], WI.sofa[0]); lo(X1, T, WI.piano[1], WI.kit[0]); lo(X1, T, S - E, WI.piano[0]); lo(X1, T, WI.sofa[0], WI.sofa[1], .84); lo(X1, T, WI.kit[0], WI.kit[1], .95); lo(X1, T, WI.piano[0], WI.piano[1], .86);
  lo(WI.bath[1], X1, 3.32, U); lo(B - E, WI.bath[0], 3.32, U); lo(WI.bath[0], WI.bath[1], 3.32, U, 1.10); lo(B - E, B, F, 3.32); lo(.12, X1, S - E, S); lo(-.118, .12, F, S); lo(B, DO.entry[0], F, -5.07); lo(DO.entry[1], -.118, F, -5.07);
  lo(-.118, 0, 0, 3.32); lo(-.118, .16, -.226, 0); lo(.16, DO.sofa[0], -.13, 0); lo(DO.sofa[1], X1, -.13, 0); lo(DO.bath[1], -.118, -.13, 0); lo(B, DO.bath[0], -.13, 0);
  lo(1.22, 1.31, DO.kit[1], -.13); lo(1.22, 1.31, -1.666, DO.kit[0]); lo(1.31, X1, -1.785, -1.666); lo(-.118, 1.31, -1.785, -1.54); lo(-.118, 0, DO.piano[1], -1.785); lo(-.118, 0, S, DO.piano[0]);
  /* 门：铰链和开启方向照平面图 */
  const door = (id, name, h, ang, sw, low, k = 'door') => { const g = kit(reg(id, name, '门洞约 0.8 米宽', 3, '开启方向照平面图，门的样子是推定的。'), k); g.position.copy(V(...h, 0)); g.userData.ang = ang; g.userData.sw = sw; if (low) g.userData.low = 1; out.doors.push(g); return g; };
  door('kitchen', '厨房门', [1.265, -1.306], 90, -82); door('piano', '钢琴卧室门', [-.06, -1.876], -90, 82); door('bath', '卫生间门', [-1.004, -.065], 0, 82); door('hall', '入户门', [-.685, -5.19], 180, 0, 0, 'entry'); door('sofa', '沙发卧室门', [.37, -.03], 0, 72, 1);
  out.setDoor = v => out.doors.forEach(g => g.rotation.y = (g.userData.ang + g.userData.sw * v) * D);
  const cas = (id, ax, p, q, h, col = 'trim') => { const g = hi(reg(id, '门套', '', 0, '')), w = .055, f = (s, e, z0, z1) => { for (const t of [p - .012, q]) ax === 'x' ? bx(g, t, t + .012, s, e, z0, z1, col) : bx(g, s, e, t, t + .012, z0, z1, col); }; f(h[0] - w, h[0], 0, h[3] + w); f(h[1], h[1] + w, 0, h[3] + w); f(h[0], h[1], h[3], h[3] + w); };
  cas('kitchen', 'x', 1.22, 1.31, DO.kit); cas('piano', 'x', -.118, 0, DO.piano); cas('bath', 'y', -.13, 0, DO.bath);
  /* 家具 */
  const k = (id, n, ...u) => kit(reg(id, ...u), n);
  hi(k('kitchen', 'w_k', '厨房窗', '洞口约 0.82 米宽', 3, '宽度照平面图，窗台高度和分格是推定的。')); hi(k('piano', 'w_b', '钢琴卧室的窗', '洞口约 1.61 米宽', 3, '宽度照平面图，窗台高度和分格是推定的。')); hi(k('bath', 'w_t', '卫生间窗', '洞口约 0.75 米宽', 3, '宽度照平面图，窗台高度是推定的。'));
  k('kitchen', 'k_stove', '四眼炉灶', '约 0.60 × 0.60 米', 3, '平面图上画着四个炉眼。下面的烤箱是推定的。'); k('kitchen', 'k_sink', '双槽水槽和沥水板', '约 1.13 × 0.50 米', 3, '两个水槽和沥水板照平面图，下面的柜子是推定的。');
  k('piano', 'b_bed', '单人床', '约 1.93 × 0.85 米', 3, PL); k('piano', 'b_low', '窗下的两只柜子', '约 1.44 × 0.42 米', 3, PL); k('piano', 'b_side', '墙角小柜', '约 0.50 × 0.27 米', 3, PL); k('piano', 'b_mat', '窗边的灰色区域', '约 0.70 × 0.46 米', 1, '平面图上这里有一块灰色，没有文字说明，先当作地垫画。');
  k('piano', 'b_ward', '三门衣柜', '约 1.50 × 0.50 米', 3, PL); k('piano', 'b_desk', '白色桌子', '约 0.97 × 0.58 米', 3, PL); k('piano', 'b_chair', '椅子', '', 3, PL); k('piano', 'b_piano', '钢琴', '约 1.29 米宽', 3, '平面图上画着琴键。是立式钢琴还是电钢琴看不出来，按小型立式琴画。'); k('piano', 'b_bench', '琴凳', '约 0.43 × 0.20 米', 3, PL);
  k('bath', 't_wash', '洗衣机', '约 0.60 × 0.58 米', 1, '平面图上是带圆形图案的方框，按洗衣机理解。'); k('bath', 't_bidet', '净身盆', '', 1, '平面图上是带龙头的椭圆盆，挨着马桶，按净身盆理解。'); k('bath', 't_wc', '马桶', '', 3, PL); k('bath', 't_basin', '洗手盆', '直径约 0.47 米', 3, PL); k('bath', 't_shower', '淋浴盆', '约 0.79 × 0.71 米', 3, '地漏位置照平面图。'); hi(k('bath', 't_showerup', '淋浴花洒和玻璃隔断', '', 0, '平面图上只有淋浴盆，花洒和隔断是推测的。'));
  k('hall', 'h_fridge', '冰箱', '约 0.75 × 0.71 米', 1, '平面图上是带雪花图案的方框，按冰箱理解。高度是推定的。'); k('hall', 'h_wood', '木纹柜子', '约 1.27 × 0.60 米', 1, '平面图上是一块木纹长方形，可能是柜子或台面，先按矮柜画。');
  return out;
}
