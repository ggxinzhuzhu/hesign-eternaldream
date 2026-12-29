// 猫在房间里的生活：找路、走动、跳上床或沙发、休息、过来找人。
// 平面坐标用房间模型的约定：x、y 是地面，z 向上；three 里是 (x, z, -y)。
//   const life = catLife({T, cat, free, bounds, nests, height, calm});
//   free(x, y) 能不能站；bounds [x0, x1, y0, y1]；nests [{at: [x, y], from: [x, y], a: 朝向度, pose}]；height(x, y) 从上往下量家具表面高度，量不到返回 null
//   每帧 life.update(dt)。life.zone 设成 (x, y) => bool 时只在这个范围里活动。
export function catLife({T, cat, free, bounds, nests = [], height = () => null, calm = false, start = [0, 0, 0]}) {
  const C = .1, nx = Math.ceil((bounds[1] - bounds[0]) / C), ny = Math.ceil((bounds[3] - bounds[2]) / C), root = cat.root, D = Math.PI / 180;
  let x = start[0], y = start[1], z = 0, yaw = start[2] * D, path = [], task = 'rest', left = 5, nest = null, hop = null, follow = null, after = null, speed = 0, turn = 0, plan = 0;
  const L = {zone: null, auto: true}, ok = (a, b) => (!L.zone || L.zone(a, b)) && free(a, b), cell = (a, b) => [Math.floor((a - bounds[0]) / C), Math.floor((b - bounds[2]) / C)], mid = (i, j) => [bounds[0] + (i + .5) * C, bounds[2] + (j + .5) * C];
  const put = () => { root.position.set(x, z, -y); root.rotation.y = yaw; };
  const near = (a, b, r = 1.2) => { if (ok(a, b)) return [a, b]; for (let d = C; d <= r; d += C) for (let k = 0; k < 16; k++) { const p = a + Math.cos(k * Math.PI / 8) * d, q = b + Math.sin(k * Math.PI / 8) * d; if (ok(p, q)) return [p, q]; } return null; };
  // 从起点向外一圈圈找，得到每格的来路；goal 为空时返回能走到的所有格子
  function search(goal) {
    const s0 = near(x, y); if (!s0) return null; const [si, sj] = cell(...s0), from = new Int32Array(nx * ny).fill(-1), dist = new Float32Array(nx * ny).fill(1e9), key = (i, j) => j * nx + i, gk = goal ? key(...cell(...goal)) : -1; const can = new Int8Array(nx * ny);
    const good = (i, j) => { if (i < 0 || j < 0 || i >= nx || j >= ny) return false; const k = key(i, j); if (!can[k]) can[k] = ok(...mid(i, j)) ? 1 : -1; return can[k] > 0; };
    let Q = [[si, sj]]; dist[key(si, sj)] = 0; const seen = []; for (let h = 0; h < Q.length; h++) { const [i, j] = Q[h], k = key(i, j); seen.push(k); if (k === gk) break; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { if (!good(i + a, j + b) || a && b && !(good(i + a, j) && good(i, j + b))) continue; const n = key(i + a, j + b), d = dist[k] + Math.hypot(a, b); if (d < dist[n] - 1e-4) { if (dist[n] > 1e8) Q.push([i + a, j + b]); dist[n] = d; from[n] = k; } } }
    if (!goal) return seen.map(k => mid(k % nx, k / nx | 0)); if (gk !== key(si, sj) && from[gk] < 0) return null;
    const P = [goal]; for (let k = from[gk]; k >= 0; k = from[k]) P.push(mid(k % nx, k / nx | 0)); P.reverse(); // 拉直：能直走就不绕格子
    const out = [], see = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .05); for (let i = 0; i <= n; i++) if (!ok(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
    let a = [x, y], i = 0; while (i < P.length) { let j = P.length - 1; while (j > i && !see(a, P[j])) j--; out.push(P[j]); a = P[j]; i = j + 1; } return out;
  }
  const rest = (pose, t) => { cat.pose(pose); task = 'rest'; left = t; path = []; after = null; }, rnd = (a, b) => a + Math.random() * (b - a);
  function leap(tx, ty, tz, then) { hop = {x, y, z, tx, ty, tz, t: 0, d: Math.max(.34, Math.hypot(tx - x, ty - y) * .5 + Math.abs(tz - z) * .25), then}; cat.pose('stand'); }
  function go(gx, gy, then) { // 走到某处；在床上就先跳下来
    if (hop) return false; if (nest) { const n = nest, g = near(...n.from); if (!g) return false; nest = null; leap(g[0], g[1], 0, () => go(gx, gy, then)); return true; }
    const g = near(gx, gy), p = g && search(g); if (!p) return false; path = p; after = then; task = 'go'; cat.pose('stand'); return true;
  }
  const climb = n => go(...n.from, () => { const h = height(...n.at); if (h == null || h > 1.1) return rest('sit', 6); nest = n; leap(n.at[0], n.at[1], h, () => { yaw = n.a * D; rest(n.pose || 'sleep', rnd(25, 50)); }); });
  const okNests = () => nests.filter(n => (!L.zone || L.zone(...n.at)) && ok(...(near(...n.from, .5) || [NaN, NaN])));
  function wander() {
    const u = Math.random(), N = okNests(); if (nest && u < .55) return rest(u < .3 ? 'loaf' : 'sleep', rnd(12, 30)); if (N.length && u < .22 && !nest && climb(N[Math.random() * N.length | 0])) return;
    if (u < .45) return rest(u < .33 ? 'loaf' : 'sit', rnd(6, 16)); const all = search(null); if (!all || all.length < 4) return rest('sit', 8); const far = all.slice(all.length * .25 | 0), q = far[Math.random() * far.length | 0]; go(q[0], q[1], () => rest(['sit', 'stand', 'loaf'][Math.random() * 3 | 0], rnd(4, 12))) || rest('sit', 6);
  }
  Object.defineProperties(L, Object.getOwnPropertyDescriptors({
    go, get pos() { return [x, y, z]; }, get task() { return task; }, get yaw() { return yaw / D; }, get nest() { return nest; }, get path() { return path; }, search: g => search(g), nests,
    place(a, b, deg = 0, pose = 'sit') { x = a; y = b; z = 0; yaw = deg * D; nest = hop = null; path = []; rest(pose, 6); put(); cat.update(1); },
    // 来到这个人面前坐下；fwd 是人面朝的方向（度）
    come(px, py, fwd = null) { let t = [px, py]; if (fwd != null) for (const d of [1.8, 1.5, 1.2, .9]) { t = [px + Math.cos(fwd * D) * d, py + Math.sin(fwd * D) * d]; if (ok(...t) && search(t)) break; } const f = () => { yaw = Math.atan2(py - y, px - x); rest('sit', 14); }; if (calm) { const g = near(...t); if (!g || !search(g)) return false; nest = hop = null; [x, y] = g; z = 0; f(); put(); cat.snap(); return true; } return go(...t, fwd == null ? () => rest('sit', 14) : f); },
    follow(fn) { follow = fn; plan = 0; if (!fn && task === 'go') rest('sit', 6); },
    sleep() { const N = okNests().sort((a, b) => Math.hypot(a.at[0] - x, a.at[1] - y) - Math.hypot(b.at[0] - x, b.at[1] - y)); if (nest) { rest('sleep', 60); return true; } for (const n of N) { if (calm) { const h = height(...n.at); if (h == null || h > 1.1) continue; nest = n; [x, y] = n.at; z = h; yaw = n.a * D; rest('sleep', 60); put(); cat.snap(); return true; } if (climb(n)) { n.pose ??= 'sleep'; return true; } } rest('sleep', 40); return true; },
    pet() { cat.pet(); if (cat.state.pose === 'sleep') cat.pose('loaf'); if (task === 'rest') left = Math.max(left, 4); },
    // 限定范围后如果猫不在范围里，直接放进去
    fit(a, b) { if (L.zone && !L.zone(x, y)) { const g = near(a, b, 3); if (g) L.place(g[0], g[1], rnd(0, 360), 'sit'); } },
    update(dt) {
      if (hop) { hop.t += dt / hop.d; const t = Math.min(1, hop.t), e = t * t * (3 - 2 * t), want = Math.atan2(hop.ty - hop.y, hop.tx - hop.x); yaw += wrap(want - yaw) * Math.min(1, dt * 14); x = hop.x + (hop.tx - hop.x) * e; y = hop.y + (hop.ty - hop.y) * e; const top = Math.max(hop.z, hop.tz) + .12; z = (1 - t) * (1 - t) * hop.z + 2 * t * (1 - t) * (2 * top - (hop.z + hop.tz) / 2) + t * t * hop.tz; put(); cat.update(dt); if (t >= 1) { z = hop.tz; const f = hop.then; hop = null; f && f(); } return; }
      if (follow) { plan -= dt; const [px, py] = follow(), d = Math.hypot(px - x, py - y); if (plan <= 0 && d > 1.15) { plan = .5; const u = Math.atan2(y - py, x - px); go(px + Math.cos(u) * .7, py + Math.sin(u) * .7, () => rest('sit', 9)); } }
      if (task === 'go') {
        if (!path.length) { speed = 0; const f = after; after = null; task = 'rest'; left = 5; f && f(); }
        else { const [gx, gy] = path[0], d = Math.hypot(gx - x, gy - y), w = wrap(Math.atan2(gy - y, gx - x) - yaw), max = follow ? .85 : .36; turn = Math.max(-.5, Math.min(.5, w)); yaw += Math.sign(w) * Math.min(Math.abs(w), dt * 4.2);
          speed += ((Math.abs(w) > .9 ? .05 : max) - speed) * Math.min(1, dt * 6); const s = Math.min(d, speed * dt), a = Math.atan2(gy - y, gx - x), k = Math.max(0, Math.cos(w)); x += Math.cos(a) * s * k; y += Math.sin(a) * s * k; if (d < .03 || d <= s) path.shift(); }
      } else { speed *= Math.max(0, 1 - dt * 10); turn = 0; left -= dt; if (left < 0) { if (follow) rest('sit', 9); else if (L.auto && !calm) wander(); else left = 9; } }
      put(); cat.update(dt, task === 'go' ? Math.max(speed, .06) : 0, turn);
    },
  }));
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)); put(); cat.pose('sit'); cat.snap(); return L;
}
