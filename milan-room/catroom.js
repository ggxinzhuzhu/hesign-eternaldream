// 把猫接进一套房间模型：按钮、点选、标签、只在需要时重画。小屋页面共用。这份接的是写实长毛版（cat.bin）。
import {loadCat} from './cat.js';
import {catLife} from './catlife.js';
// o：{T, sc, cam, orb, V, items, free, bounds, nests, start, calm, over(), zone(), eye(), toOver(), poke(), box, ao}
//   over() 是否俯瞰；zone() 返回 {id, rects} 或 null；eye() 返回 [x, y, 朝向度]；toOver() 切到俯瞰
export async function catRoom(o) {
  const {T, sc, cam, orb, V, box, poke, calm} = o, $ = i => document.getElementById(i), cat = await loadCat(T, 'cat10.pk.bin', {quality: o.coarse ? .55 : 1}), rc = new T.Raycaster, down = new T.Vector3(0, -1, 0); sc.add(cat.root);
  const height = (x, y) => { let h = null; for (const [a, b] of [[0, 0], [.12, 0], [-.12, 0], [0, .12], [0, -.12]]) { rc.set(V(x + a, y + b, 1.45), down); rc.far = 1.4; const q = rc.intersectObjects(o.items.filter(g => g.visible), true).find(q => q.object.visible); if (q) h = Math.max(h ?? 0, q.point.y); } rc.far = Infinity; return h == null ? null : h - .012; };
  const life = catLife({T, cat, free: o.free, bounds: o.bounds, nests: o.nests, start: o.start, height, calm});
  // 描边和地上的影子不参与环境光遮蔽，否则会糊出一圈黑
  if (o.ao) { const f = o.ao._overrideVisibility.bind(o.ao); o.ao._overrideVisibility = () => { f(); for (const m of cat.outlines) m.visible = false; }; }
  const tag = document.createElement('span'); tag.className = 'lb rm ct'; tag.hidden = true; box.append(tag);
  let watch = false, follow = false, key = '', acc = 0, say = 0, look = 0, word = ''; const p = new T.Vector3, q = new T.Vector3, fr = new T.Frustum, m4 = new T.Matrix4, ball = new T.Sphere(new T.Vector3, .45);
  const speak = (t, s = 2) => { word = t; say = s; poke(); if (calm) { label(); setTimeout(() => { say = 0; label(); }, s * 1000); } };
  const label = () => { p.copy(cat.root.position); p.y += cat.state.pose === 'stand' || cat.state.pose === 'sit' ? .5 : .36; q.copy(p).project(cam); const far = o.over() && cam.position.distanceTo(p) > 5; tag.hidden = !(say > 0 || far) || o.seen && !o.seen(tag, p) || q.z > 1 || Math.abs(q.x) > 1 || Math.abs(q.y) > 1; if (tag.hidden) return; const t = say > 0 ? word : '猫咪'; if (tag.textContent !== t) tag.textContent = t; tag.style.transform = `translate(-50%,-100%) translate(${(q.x + 1) / 2 * box.clientWidth}px,${(1 - q.y) / 2 * box.clientHeight}px)`; };
  const zone = () => { const z = o.zone(), k = z ? z.id : ''; if (k === key) return; key = k; life.zone = z ? (x, y) => z.rects.some(b => x > b[0] && x < b[1] && y > b[2] && y < b[3]) : null; if (z) { const b = z.rects[0]; life.fit((b[0] + b[1]) / 2, (b[2] + b[3]) / 2); } };
  // 看猫的机位：从猫的正面偏一点开始，找一个没被墙和家具挡住的角度
  function frame() {
    const [x, y, z] = life.pos, t = V(x, y, z + .18), a0 = .5 - life.yaw * Math.PI / 180, k = cam.aspect < .8 ? 1.45 : 1.1, vis = o.items.filter(g => g.visible), d = new T.Vector3; let best = null, far = 0;
    find: for (const e of [38, 55, 70]) for (let i = 0; i < 12; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 6, r = e * Math.PI / 180, L = 1.8 * k; d.set(Math.cos(a) * Math.cos(r), Math.sin(r), Math.sin(a) * Math.cos(r)); rc.set(t.clone().addScaledVector(d, L), d.clone().negate()); rc.far = L - .3; const h = rc.intersectObjects(vis, true).find(q => q.object.visible), clear = h ? L - h.distance : L; if (clear > far) { far = clear; best = d.clone().multiplyScalar(L); } if (!h) break find; }
    rc.far = Infinity; orb.target.copy(t); cam.position.copy(t).add(best); orb.update(); poke();
  }
  const ui = () => { const over = o.over(); if (!over) watch = false; $('kc').setAttribute('aria-pressed', watch); document.body.classList.toggle('cw', watch); $('kf').setAttribute('aria-pressed', follow); $('kf').disabled = !o.walking(); if (!o.walking() && follow) { follow = false; life.follow(null); $('kf').setAttribute('aria-pressed', false); } };
  $('kc').onclick = () => { if (watch) { watch = false; ui(); return; } if (!o.over()) o.toOver(); zone(); watch = true; frame(); ui(); };
  $('kv').onclick = () => { zone(); let ok; if (o.over()) ok = life.come(orb.target.x, -orb.target.z); else { const [x, y, a] = o.eye(); ok = life.come(x, y, a); if (ok) o.look?.(); } speak(ok ? '喵' : '它现在过不来'); };
  $('kf').onclick = () => { follow = !follow; life.follow(follow ? () => o.eye() : null); if (follow) speak('喵'); ui(); };
  $('kz').onclick = () => { zone(); life.sleep(); poke(); };
  for (const i of ['kc', 'kv', 'kz']) $(i).disabled = false;
  const api = {
    // 按猫在屏幕上的大小决定画多少根毛，按看它的角度换正面或侧面头型
    detail() { cat.view(cam); cat.detail(box.clientHeight * o.ren.getPixelRatio() / 2 / Math.tan(cam.fov * Math.PI / 360) / Math.max(.3, cam.position.distanceTo(cat.root.position))); },
    cat, life, ui, frame, height, leave() { if (watch) { watch = false; ui(); } },  speak, label,
    // 返回 true 表示这一帧要重画
    tick(dt) {
      zone(); if (calm) return false; acc += dt; const d = cam.position.distanceTo(cat.root.position), busy = life.task === 'go' || life.nest && life.pos[2] < .1, gap = busy || say > 0 ? 1 / 32 : d > 6 ? .2 : 1 / 26; if (acc < gap) return false;
      const t = Math.min(acc, .2), was = life.pos; acc = 0; say -= t; cat.lookAt(!o.over() || watch ? (d < 3.2 ? cam.position : null) : null); for (let n = Math.ceil(t / .05), i = 0; i < n; i++) life.update(t / n);
      if (watch) { const now = life.pos, mv = V(now[0] - was[0], now[1] - was[1], now[2] - was[2]); orb.target.add(mv); cam.position.add(mv); look += t; if (look > .7 && busy) { look = 0; const c = cat.root.position.clone(); c.y += .2; const v = c.sub(cam.position), L = v.length(); rc.set(cam.position, v.normalize()); rc.far = L - .25; const hit = rc.intersectObjects(o.items.filter(g => g.visible), true).some(q => q.object.visible); rc.far = Infinity; if (hit) frame(); } } // 走到墙后面就换个角度
      ball.center.copy(cat.root.position).y += .2; fr.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const see = fr.intersectsSphere(ball); if (!see) tag.hidden = true; return see || watch;
    },
    // 点到猫（且没被东西挡住）就摸一下
    pick(ray, dist) { cat.root.updateMatrixWorld(true); const h = ray.intersectObject(cat.hit, false)[0]; if (!h || h.distance > dist + .1) return false; life.pet(); speak('喵～', 2.4); if (calm) { cat.state.hold = 0; } return true; },
  };
  ui(); return api;
}
export const CAT_INFO = ['你的猫', '长毛黑白猫', '正脸照你指定的图，花纹照实拍', '点它可以摸一摸。它会自己走动、跳上床或沙发睡觉。大小是按普通成年猫估的。'];
