// 各房间共用的小工具
import * as T from 'three';
export const D = Math.PI / 180;
export const V = (x, y, z) => new T.Vector3(x, z, -y); // 房间坐标（z 向上）转 three
export const rng = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
export function canvasTex(w, h, draw, rx = 0, ry = 0) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); }
  return t;
}
const dec = (b, A) => { if (typeof b !== 'string') return new A(b.buffer.slice(0)); const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new A(u.buffer); };
// kit.json 里的一个零件：按材质分组的网格，贴图坐标按朝向投影，1 单位 = 1 米
export function kitMeshes(list) {
  return list.map(e => {
    const p = Float32Array.from(dec(e.p, Int16Array), x => x / 5000), n = Float32Array.from(dec(e.n, Int8Array), x => x / 127), uv = new Float32Array(p.length / 3 * 2), g = new T.BufferGeometry;
    for (let i = 0, j = 0; i < p.length; i += 3, j += 2) { const a = Math.abs(n[i]), b = Math.abs(n[i + 1]), c = Math.abs(n[i + 2]); if (b >= a && b >= c) { uv[j] = p[i]; uv[j + 1] = p[i + 2]; } else if (a > c) { uv[j] = p[i + 2]; uv[j + 1] = p[i + 1]; } else { uv[j] = p[i]; uv[j + 1] = p[i + 1]; } }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(dec(e.i, Uint32Array), 1));
    return [e.m, g];
  });
}
