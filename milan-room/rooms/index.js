// 米兰小屋的五个空间，坐标统一（米）：x 向窗外，y 向平面图的左边，z 向上；原点是沙发卧室靠走廊、靠厨房的角。
// 平面图比例：左边卧室 12.98 m² 对应 309 × 363 像素，1 像素约 1.075 厘米。
export const H = 2.98, LOW = 1.15;
// 沙发卧室的零件按照片推算的大小制作，再整体缩放到平面图的尺寸：x、y、z 的比例
export const FIT = [3.905 / 4.07, 3.32 / 3.67, H / 3.12];
// rect：[x0, x1, y0, y1]；lamp：灯的位置；lum：亮度；win：天光从哪里照向哪里，off 是这扇窗相对窗墙的朝向差
export const ROOMS = [
  {id: 'sofa', name: '沙发卧室', area: 12.98, rects: [[0, 3.905, 0, 3.32]], lamp: [1.957, 1.665, 2.80], lum: 8.2, win: {p: [4.96, 1.27, 2.0], t: [.96, 1.63, .57], off: 0}, walk: {pos: [1.0, 1.36, 1.55], yaw: 27, pit: -8}},
  {id: 'small', name: '小房间', area: 9.54, rects: [[0, 3.905, -4.236, -1.785]], lamp: [2.40, -3.10, 2.42], lum: 4.2, col: '#ffdfb4', win: {p: [5.1, -2.95, 2.0], t: [1, -3.0, .6], off: 0}, walk: {pos: [.45, -2.75, 1.55], yaw: -8, pit: -14}},
  {id: 'kitchen', name: '厨房', area: 4.21, rects: [[1.31, 3.905, -1.666, -.13]], lamp: [2.6, -.9, 2.72], lum: 5, win: {p: [5.0, -.86, 2.0], t: [2, -.9, .7], off: 0}, walk: {pos: [1.6, -.5, 1.55], yaw: -20, pit: -14}},
  {id: 'bath', name: '卫生间', area: 5.32, rects: [[-1.72, -.118, 0, 3.32]], lamp: [-.9, 1.6, 2.72], lum: 5.4, win: {p: [-.9, 4.5, 2.0], t: [-1, 1, .7], off: -90}, walk: {pos: [-.45, .35, 1.55], yaw: 106, pit: -16}},
  {id: 'hall', name: '走廊', area: 7.99, rects: [[-1.72, -.118, -5.07, -.13], [-.118, 1.22, -1.54, -.13]], lamp: [-.8, -2.3, 2.72], lum: 6, win: null, walk: {pos: [-.75, -4.5, 1.55], yaw: 88, pit: -8}},
];
export const hull = r => r.rects.reduce((a, b) => [Math.min(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[3], b[3])]);
export const roomAt = (x, y) => ROOMS.find(r => r.rects.some(b => x > b[0] && x < b[1] && y > b[2] && y < b[3]));
