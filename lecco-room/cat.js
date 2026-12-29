// 猫咪宠物组件。用法：
//   import {loadCat} from './cat.js'; const cat = await loadCat(THREE, './cat.json'); scene.add(cat.root);
//   cat.pose('sit'); 每帧 cat.update(dt)。root 的 +x 是猫的前方，y 向上，单位米；与地图、房间无关。
// 组件不 import three，由调用方传入，所以也能用在别的 three 版本里。
export const POSES = ['stand', 'walk', 'sit', 'loaf', 'sleep'];
const dec = (b, A) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new A(u.buffer); };
const F = (a, k) => Float32Array.from(a, v => v / k), lerp = (a, b, t) => a + (b - a) * t, D = Math.PI / 180;

// 每个姿势：hy 臀高，hx 臀前后，pit 身体各段俯仰（度，正为抬头），leg 前后脚落点（相对站立时），foot 后脚掌俯仰，head 头的俯仰，tail 尾巴各节 [上下, 左右]
const P = {
  stand: {hx: 0, hy: 0, hips: 0, spine: 0, chest: 0, neck: 4, head: -4, fx: 0, fy: 0, fz: 0, bx: 0, by: 0, bz: 0, foot: 0, sq: 1, tv: [30, 22, 14, 4, -8, -18, -22, -20], th: [0, 0, 0, 0, 0, 0, 0, 0], sway: 1, lid: 0},
  walk: {hx: 0, hy: -.006, hips: 0, spine: 0, chest: 0, neck: 0, head: 0, fx: 0, fy: 0, fz: 0, bx: 0, by: 0, bz: 0, foot: 0, sq: 1, tv: [-22, -18, -10, 2, 12, 18, 16, 12], th: [0, 0, 0, 0, 0, 0, 0, 0], sway: .8, lid: 0},
  sit: {hx: .012, hy: -.098, hips: 40, spine: 8, chest: 4, neck: -14, head: -34, fx: -.055, fy: 0, fz: -.006, bx: .075, by: -.030, bz: .024, foot: 78, sq: .80, tv: [46, -8, -34, -4, 0, 0, 0, 0], th: [8, 16, 26, 32, 32, 28, 24, 20], sway: .35, lid: .06},
  loaf: {hx: .01, hy: -.094, hips: -1, spine: 1, chest: 1, neck: 6, head: -4, fx: -.035, fy: .008, fz: -.004, bx: .07, by: -.032, bz: .012, foot: 80, sq: .96, tv: [48, 0, -42, -6, 0, 0, 0, 0], th: [22, 26, 30, 32, 30, 24, 18, 14], sway: .25, lid: .30},
  sleep: {hx: .01, hy: -.100, hips: -1, spine: -3, chest: -4, neck: -34, head: 8, fx: .01, fy: .004, fz: -.004, bx: .07, by: -.036, bz: .012, foot: 82, sq: .94, tv: [48, 0, -42, -6, 0, 0, 0, 0], th: [26, 30, 34, 36, 32, 28, 22, 18], sway: .08, lid: 1},
};

export async function loadCat(T, url) {
  const r = await fetch(url); if (!r.ok) throw Error('cat ' + r.status); return makeCat(T, await r.json());
}
export function makeCat(T, J) {
  const root = new T.Group, g = new T.BufferGeometry, U = {uLid: {value: 0}, uLook: {value: new T.Vector2}, uPupil: {value: .5}}, col = dec(J.c, Uint8Array);
  root.name = '猫咪';
  const set = (n, a, k, norm) => g.setAttribute(n, new T.BufferAttribute(a, k, norm));
  set('position', F(dec(J.p, Int16Array), 50000), 3); set('normal', dec(J.n, Int8Array), 3, true); set('outl', dec(J.o, Int8Array), 3, true); set('rest', g.attributes.position.array.slice(), 3);
  const lin = new Float32Array(col.length), C = new T.Color; for (let i = 0; i < col.length; i += 3) { C.setRGB(col[i] / 255, col[i + 1] / 255, col[i + 2] / 255); if (C.convertSRGBToLinear) C.convertSRGBToLinear(); C.toArray(lin, i); } set('color', lin, 3);
  set('skinIndex', dec(J.si, Uint8Array), 4); set('skinWeight', dec(J.sw, Uint8Array), 4, true); g.setIndex(new T.BufferAttribute(dec(J.i, Uint16Array), 1));
  // 骨架：绑定姿势里所有骨头都不带旋转
  const B = {}, list = J.bones.map(([n, p, q]) => { const b = new T.Bone; b.name = n; b.userData.at = new T.Vector3(...q); B[n] = b; return b; });
  J.bones.forEach(([n, p, q], i) => { const b = list[i]; if (p < 0) { b.position.set(...q); root.add(b); } else { b.position.copy(b.userData.at).sub(list[p].userData.at); list[p].add(b); } b.userData.rest = b.position.clone(); });
  root.updateMatrixWorld(true);
  // 四级明暗加彩铅排线
  const gd = new T.DataTexture(new Uint8Array([140, 196, 236, 255].flatMap(v => [v, v, v, 255])), 4, 1); gd.minFilter = gd.magFilter = T.NearestFilter; gd.needsUpdate = true;
  const fur = new T.MeshToonMaterial({vertexColors: true, gradientMap: gd, side: T.DoubleSide}); fur.name = 'catfur';
  fur.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec3 rest;varying vec3 vRest;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest=rest;');
    s.fragmentShader = 'varying vec3 vRest;float ch(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}\nfloat pencil(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch(i),ch(i+vec2(1,0)),f.x),mix(ch(i+vec2(0,1)),ch(i+1.),f.x),f.y);}\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      {vec3 q=vRest*1000.;float k=pencil(vec2(q.x*.10+q.y*.05,(q.y-q.x*.35+abs(q.z)*.6)*.75))*.65+pencil(vec2(q.x*.3,(q.y+q.z)*1.3))*.35;float l=dot(diffuseColor.rgb,vec3(.33));
       diffuseColor.rgb*=l>.35?mix(vec3(.87,.86,.90),vec3(1.03),smoothstep(.20,.50,k)):mix(vec3(.75),vec3(1.6,1.5,1.55),smoothstep(.50,.85,k));}`);
  };
  const skel = new T.Skeleton(list), body = new T.SkinnedMesh(g, fur); body.name = 'catbody'; root.add(body); body.bind(skel, new T.Matrix4); body.frustumCulled = false; body.receiveShadow = true;
  // 手绘描边：背面外扩，并往远处推一点，只留外轮廓和主要毛簇
  const ink = new T.MeshBasicMaterial({color: '#2a1d24', side: T.BackSide}), W = {value: .0021}, PUSH = {value: .016};
  ink.onBeforeCompile = s => { s.uniforms.uW = W; s.uniforms.uPush = PUSH;
    s.vertexShader = 'attribute vec3 outl;uniform float uW,uPush;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{vec4 e=modelViewMatrix*vec4(position,1.);float w=uW*clamp(-e.z/1.1,.45,2.6);transformed+=outl*w*(.75+.5*fract(sin(dot(position.xy,vec2(91.7,47.3)))*437.5));}')
      .replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 m=mvPosition;m.xyz*=1.+uPush/max(.05,-m.z);vec4 c=projectionMatrix*m;gl_Position.z=c.z/c.w*gl_Position.w;}'); };
  const line = new T.SkinnedMesh(g, ink); line.name = 'catline'; root.add(line); line.bind(skel, new T.Matrix4); line.frustumCulled = false; line.renderOrder = -1;
  // 眼睛：虹膜、瞳孔、高光和眼皮都画在一个小球上
  const eyes = [1, -1].map(s => {
    const m = new T.MeshToonMaterial({color: '#fff', gradientMap: gd}); m.name = 'cateye';
    m.onBeforeCompile = q => { Object.assign(q.uniforms, U, {uSide: {value: s}});
      q.vertexShader = 'varying vec3 vE;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=normalize(position);');
      q.fragmentShader = 'varying vec3 vE;uniform float uLid,uPupil,uSide;uniform vec2 uLook;\n' + q.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        {vec2 p=vec2(-vE.z*uSide,vE.y);vec2 q=p-vec2(uLook.x*uSide,uLook.y);float r=length(q);vec3 ink=vec3(.022,.012,.018);
         vec3 c=mix(vec3(.62,.62,.10),vec3(.30,.40,.07),smoothstep(.15,.62,r));c=mix(c,vec3(.80,.74,.22),smoothstep(-.1,-.55,q.y)*.6);c*=.88+.24*fract(sin(floor(atan(q.y,q.x)*9.)*12.98)*43.7);
         c=mix(c,ink,smoothstep(.66,.72,r));c=mix(ink,c,smoothstep(.92,1.02,length(q/vec2(.34*uPupil+.05,.50))));c=mix(c,vec3(1.),1.-smoothstep(.13,.17,length(p-vec2(-.20*uSide,.27))));
         float up=mix(.66-.42*p.x*p.x+.05*p.x,-.52+.36*p.x*p.x,uLid),dn=-.60+.38*p.x*p.x;float a=p.y-up,b=dn-p.y;
         vec3 lid=mix(vec3(.84,.82,.78),vec3(.022,.017,.02),uSide>0.?smoothstep(-.42,-.36,p.y):smoothstep(.24,.30,p.y));c=mix(c,ink,smoothstep(-.13,-.09,a));c=mix(c,lid,smoothstep(.02,.05,a));c=mix(c,ink,smoothstep(-.07,-.04,b));c=mix(c,vec3(.80,.74,.64),smoothstep(.02,.05,b));diffuseColor.rgb=c;}`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.22;'); };
    m.customProgramCacheKey = () => 'cateye';
    const e = new T.Mesh(new T.SphereGeometry(.0185, 32, 24), m); e.position.set(.2560, .2920, -s * .0300).sub(B.head.userData.at); e.rotation.y = s * 21 * D; e.scale.set(.92, 1, 1); B.head.add(e); return e;
  });
  // 脚下的一团影子，代替实时投影
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 3, 32, 32, 31); gr.addColorStop(0, 'rgba(38,24,34,.50)'); gr.addColorStop(.55, 'rgba(38,24,34,.30)'); gr.addColorStop(1, 'rgba(38,24,34,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const sh = new T.Mesh(new T.PlaneGeometry(.52, .27), new T.MeshBasicMaterial({map: new T.CanvasTexture(cv), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2})); sh.name = 'catshadow'; sh.rotation.x = -Math.PI / 2; sh.position.set(-.01, .004, 0); sh.renderOrder = 1; root.add(sh);
  const hit = new T.Mesh(new T.BoxGeometry(.52, .36, .22), new T.MeshBasicMaterial); hit.position.set(.0, .18, 0); hit.visible = false; hit.name = 'cathit'; root.add(hit); // 只用来点选

  /* ---------- 动作 ---------- */
  const at = n => B[n].userData.at, cur = structuredClone(P.stand), S = {pose: 'stand', speed: 0, phase: 0, t: 0, look: [0, 0], lookGoal: null, blink: 3, lid: 0, happy: 0, turn: 0, gait: 0, hold: 0, twitch: 2};
  const len = (a, b) => Math.hypot(at(a).x - at(b).x, at(a).y - at(b).y), ang = (a, b) => Math.atan2(at(b).y - at(a).y, at(b).x - at(a).x);
  const LEG = ['L', 'R'].flatMap(s => [{s, k: 'f', a: 'fu' + s, b: 'fl' + s, c: 'fp' + s, off: s === 'L' ? .25 : .75, bend: -1}, {s, k: 'b', a: 'hu' + s, b: 'hl' + s, c: 'hp' + s, off: s === 'L' ? 0 : .5, bend: 1}]);
  for (const l of LEG) { l.l1 = len(l.a, l.b); l.l2 = len(l.b, l.c); l.a1 = ang(l.a, l.b); l.a2 = ang(l.b, l.c); l.z = at(l.a).z; }
  const q0 = new T.Quaternion, q1 = new T.Quaternion, eu = new T.Euler, v = new T.Vector3, m4 = new T.Matrix4, ez = (b, z, y = 0, x = 0) => b.rotation.set(x, y, z, 'YZX');
  function leg(l, sumPitch) {
    const f = l.k === 'f', o = cur, sg = l.s === 'L' ? -1 : 1; let tx = at(l.c).x + (f ? o.fx : o.bx), ty = at(l.c).y + (f ? o.fy : o.by), foot = f ? 0 : o.foot * D;
    if (S.gait > .001) { const u = (S.phase + l.off) % 1, duty = .62, st = .062 * Math.min(1.25, S.speed / .32 + .3); let dx, dy = 0; if (u < duty) dx = lerp(st, -st, u / duty); else { const w = (u - duty) / (1 - duty); dx = lerp(-st, st, w * w * (3 - 2 * w)); dy = Math.sin(w * Math.PI) * .026; foot -= Math.sin(w * Math.PI) * .55 * S.gait; } tx += dx * S.gait; ty += dy * S.gait; }
    const b = B[l.a]; b.updateWorldMatrix(true, false); v.setFromMatrixPosition(m4.copy(root.matrixWorld).invert().multiply(b.matrixWorld));
    const dx = tx - v.x, dy = ty - v.y, d0 = Math.hypot(dx, dy), k = Math.max(1, d0 / ((l.l1 + l.l2) * .995)), l1 = l.l1 * k, l2 = l.l2 * k, d = Math.max(d0, Math.abs(l1 - l2) + .001);
    const base = Math.atan2(dy, dx), c1 = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), a1 = base + l.bend * c1, ex = v.x + Math.cos(a1) * l1, ey = v.y + Math.sin(a1) * l1, a2 = Math.atan2(v.y + dy - ey, v.x + dx - ex);
    const w1 = a1 - l.a1, w2 = a2 - l.a2; ez(B[l.a], w1 - sumPitch, 0, sg * -(f ? o.fz : o.bz) * 9); ez(B[l.b], w2 - w1); ez(B[l.c], foot - w2);
    B[l.b].position.copy(B[l.b].userData.rest).multiplyScalar(k); B[l.c].position.copy(B[l.c].userData.rest).multiplyScalar(k);
  }
  function apply() {
    const o = cur, t = S.t, w = S.gait, ph = S.phase * Math.PI * 2, br = Math.sin(t * (S.pose === 'sleep' ? 1.3 : 2.1));
    B.hips.position.set(at('hips').x + o.hx, at('hips').y + o.hy + Math.sin(ph * 2) * .0035 * w, 0);
    const yaw = Math.sin(ph) * 3.5 * D * w, tn = S.turn; ez(B.hips, o.hips * D, yaw); ez(B.spine, (o.spine + br * .5) * D, -yaw + tn * .35); ez(B.chest, o.chest * D, -yaw * .6 + tn * .35);
    for (const n of ['spine', 'chest']) B[n].position.copy(B[n].userData.rest).multiplyScalar(o.sq);
    B.spine.scale.setScalar(1 + br * .012); B.chest.scale.setScalar(1 / (1 + br * .012));
    const sp = (o.hips + o.spine + br * .5 + o.chest) * D; ez(B.neck, o.neck * D + S.look[1] * .35 + Math.sin(ph * 2 + 1) * .03 * w, S.look[0] * .4); ez(B.head, o.head * D + S.look[1] * .65 + S.happy * .12, S.look[0] * .6, S.happy * .16 * Math.sin(t * 2.2));
    root.updateWorldMatrix(true, false); for (const l of LEG) leg(l, l.k === 'f' ? sp : o.hips * D);
    const up = S.pose === 'stand' ? S.happy : 0; let cp = 0, cy = 0; q0.setFromEuler(eu.set(0, 0, -o.hips * D)); for (let i = 0; i < 8; i++) { const a = Math.sin(t * 1.25 - i * .55) * 7 * o.sway * (i > 1 ? 1 : .5) + Math.sin(t * .43 - i * .3) * 4 * o.sway; cp += lerp(o.tv[i], UPT[i], up) * D; cy += (o.th[i] + a) * D; q1.setFromEuler(eu.set(0, cy, cp, 'YZX')); B['t' + i].quaternion.copy(q0).multiply(q1); q0.copy(q1).invert(); }
    const tw = S.twitch < .18 ? Math.sin(S.twitch / .18 * Math.PI) : 0; ez(B.earL, tw * .3, tw * .5, -o.lid * .10); ez(B.earR, S.happy * .1, S.happy * -.2, o.lid * .10);
    U.uLid.value = Math.max(o.lid, S.lid, S.happy); U.uLook.value.set(-S.look[0] * .16, S.look[1] * .14);
    sh.scale.set(1, 1 + (1 - o.sq) * .5, 1);
  }
  const UPT = [-52, -18, -6, 0, 8, 14, 16, 14], NUM = Object.keys(P.stand).filter(k => typeof P.stand[k] === 'number');
  const cat = {
    root, body, line, eyes, bones: B, hit, state: S, poses: P,
    get outlines() { return [line, sh]; }, // 画 AO / 法线时要先藏起来的东西
    pose(n) { if (!P[n]) throw Error('没有这个姿势：' + n); S.pose = n; return cat; },
    // 看向世界坐标里的一点；传 null 恢复自然张望
    lookAt(p) { S.lookGoal = p ? p.clone() : null; }, pet() { S.hold = 2.6; },
    snap() { for (let i = 0; i < 90; i++) cat.update(.05); },
    // speed：米/秒，由调用方移动 root，这里只管迈步；turn：转弯时身体弯曲的弧度
    update(dt, speed = 0, turn = 0) {
      const walk = speed > .01, g_ = P[walk ? 'walk' : S.pose], k = 1 - Math.exp(-dt * (walk ? 9 : 4.6)); S.t += dt; S.speed = speed; S.phase = (S.phase + dt * speed / .21) % 1; S.gait = lerp(S.gait, walk ? 1 : 0, 1 - Math.exp(-dt * 8)); S.turn = lerp(S.turn, turn, 1 - Math.exp(-dt * 6));
      for (const n of NUM) cur[n] = lerp(cur[n], g_[n], k); for (let i = 0; i < 8; i++) { cur.tv[i] = lerp(cur.tv[i], g_.tv[i], k * .8); cur.th[i] = lerp(cur.th[i], g_.th[i], k * .8); }
      S.hold = Math.max(0, S.hold - dt); S.happy = lerp(S.happy, S.hold > 0 && S.pose !== 'sleep' ? 1 : 0, 1 - Math.exp(-dt * 5)); S.blink -= dt; if (S.blink < 0) S.blink = 2.4 + Math.random() * 4; S.lid = S.blink < .22 ? Math.sin(S.blink / .22 * Math.PI) : 0; S.twitch -= dt; if (S.twitch < 0) S.twitch = 3 + Math.random() * 6;
      let ly = 0, lp = 0; if (S.lookGoal && S.pose !== 'sleep') { root.updateWorldMatrix(true, false); v.copy(S.lookGoal); root.worldToLocal(v); v.x -= .2; v.y -= .3; ly = Math.atan2(-v.z, v.x); lp = Math.atan2(v.y, Math.hypot(v.x, v.z)); if (Math.abs(ly) > 1.9) ly = lp = 0; ly = Math.max(-1.05, Math.min(1.05, ly)); lp = Math.max(-.5, Math.min(.6, lp)); } else if (S.pose !== 'sleep') { ly = Math.sin(S.t * .37) * Math.sin(S.t * .23 + 1) * .55; lp = Math.sin(S.t * .31) * .1; }
      const q = 1 - Math.exp(-dt * 4); S.look[0] = lerp(S.look[0], ly, q); S.look[1] = lerp(S.look[1], lp, q); apply();
    },
  };
  apply(); return cat;
}
