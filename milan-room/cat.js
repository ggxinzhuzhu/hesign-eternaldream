// 猫咪宠物组件（写实长毛版）。用法：
//   import {loadCat} from './cat.js'; const cat = await loadCat(THREE, './cat.bin'); scene.add(cat.root);
//   cat.pose('sit'); 每帧 cat.update(dt)。root 的 +x 是猫的前方，y 向上，单位米；与地图、房间无关。
// 组件不 import three，由调用方传入。cat.bin 由 web/export.py 生成：皮肤网格、骨骼权重、每根毛的 5 个点和颜色。
export const POSES = ['stand', 'walk', 'sit', 'loaf', 'sleep', 'stretch', 'paw', 'lick'];
const lerp = (a, b, t) => a + (b - a) * t, D = Math.PI / 180;

// 每个姿势：hy 臀高，hx 臀前后，pit 身体各段俯仰（度，正为抬头），leg 前后脚落点（相对站立时），foot 后脚掌俯仰，head 头的俯仰，tail 尾巴各节 [上下, 左右]，rx/ry/rf 只管右前爪（抬爪、舔爪）
const P = {
  stand: {hx: 0, hy: 0, hips: 0, spine: 0, chest: 0, neck: 4, head: -4, fx: 0, fy: 0, fz: 0, bx: 0, by: 0, bz: 0, foot: 0, sq: 1, tv: [30, 22, 14, 4, -8, -18, -22, -20], th: [0, 0, 0, 0, 0, 0, 0, 0], sway: 1, lid: 0, rx: 0, ry: 0, rf: 0},
  walk: {hx: 0, hy: -.016, hips: 5, spine: 0, chest: -4, neck: 0, head: 0, fx: 0, fy: 0, fz: 0, bx: 0, by: 0, bz: 0, foot: 0, sq: 1, tv: [40, 26, 8, -6, -14, -20, -16, -10], th: [0, 0, 0, 0, 0, 0, 0, 0], sway: .8, lid: 0, rx: 0, ry: 0, rf: 0},
  sit: {hx: .012, hy: -.098, hips: 40, spine: 6, chest: -4, neck: -6, head: -34, fx: -.055, fy: 0, fz: -.006, bx: .075, by: -.030, bz: .024, foot: 78, sq: .80, tv: [46, -8, -34, -4, 0, 0, 0, 0], th: [8, 16, 26, 32, 32, 28, 24, 20], sway: .35, lid: .06, rx: 0, ry: 0, rf: 0},
  loaf: {hx: .01, hy: -.094, hips: -1, spine: 1, chest: 1, neck: 6, head: -4, fx: -.035, fy: .008, fz: -.004, bx: .07, by: -.032, bz: .012, foot: 80, sq: .96, tv: [48, 0, -42, -6, 0, 0, 0, 0], th: [22, 26, 30, 32, 30, 24, 18, 14], sway: .25, lid: .30, rx: 0, ry: 0, rf: 0},
  sleep: {hx: .01, hy: -.100, hips: -1, spine: -3, chest: -4, neck: -34, head: 8, fx: .01, fy: .004, fz: -.004, bx: .07, by: -.036, bz: .012, foot: 82, sq: .94, tv: [48, 0, -42, -6, 0, 0, 0, 0], th: [26, 30, 34, 36, 32, 28, 22, 18], sway: .08, lid: 1, rx: 0, ry: 0, rf: 0},
  stretch: {hx: -.03, hy: -.004, hips: -17, spine: -9, chest: 2, neck: 26, head: 12, fx: .085, fy: 0, fz: 0, bx: 0, by: 0, bz: 0, foot: 0, sq: 1.06, tv: [-46, -14, -4, 4, 10, 14, 12, 10], th: [0, 0, 0, 0, 0, 0, 0, 0], sway: .5, lid: .55, rx: 0, ry: 0, rf: 0},
};
P.paw = {...P.sit, rx: .085, ry: .085, rf: -10, head: -32, sway: .5};
P.lick = {...P.sit, rx: .050, ry: .118, rf: 62, neck: -22, head: -52, lid: .5};

const TY = {'<i2': Int16Array, '|i1': Int8Array, '|u1': Uint8Array, '<u2': Uint16Array, '<u4': Uint32Array};
// onProgress(已下载字节, 总字节)
export async function loadCat(T, url, opt = {}) {
  let got = 0; const {J, A: Z} = await PK.get(url, opt.onProgress && (k => opt.onProgress(got += k, opt.bytes || 0))), A = {}; for (const [n, t] of J.a) A[n] = new TY[t](Z[n].buffer.slice(0)); return makeCat(T, J, A, opt);
}
export function makeCat(T, J, A, opt = {}) {
  const root = new T.Group, g = new T.BufferGeometry, U = {uLid: {value: 0}, uLook: {value: new T.Vector2}, uPupil: {value: 1}}, uFront = {value: 0}; root.name = '猫咪';
  const set = (geo, n, a, k, norm) => geo.setAttribute(n, new T.BufferAttribute(a, k, norm)), LUT = Float32Array.from({length: 256}, (_, i) => { const c = i / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
  set(g, 'position', Float32Array.from(A.p, v => v / 50000), 3); set(g, 'normal', A.n, 3, true); set(g, 'color', Float32Array.from(A.c, v => LUT[v]), 3); set(g, 'aFront', A.pm, 3, true); set(g, 'skinIndex', A.si, 4); set(g, 'skinWeight', A.sw, 4, true); g.setIndex(new T.BufferAttribute(A.i, 1));
  // 骨架：绑定姿势里所有骨头都不带旋转
  const B = {}, list = J.bones.map(([n, p, q]) => { const b = new T.Bone; b.name = n; b.userData.at = new T.Vector3(...q); B[n] = b; return b; });
  J.bones.forEach(([n, p, q], i) => { const b = list[i]; if (p < 0) { b.position.set(...q); root.add(b); } else { b.position.copy(b.userData.at).sub(list[p].userData.at); list[p].add(b); } b.userData.rest = b.position.clone(); });
  root.updateMatrixWorld(true);
  const skin = new T.MeshStandardMaterial({vertexColors: true, roughness: .62, envMapIntensity: .35}); skin.name = 'catskin';
  // 正面和侧面各有一个定稿头型，差几毫米：aFront 是从侧面头型到正面头型的位移，按看它的角度过渡
  const FR = 127 / 20000; skin.onBeforeCompile = s => { s.uniforms.uFront = uFront; s.vertexShader = 'attribute vec3 aFront;uniform float uFront;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed+=aFront*uFront*${FR};`); };
  const skel = new T.Skeleton(list), body = new T.SkinnedMesh(g, skin); body.name = 'catbody'; root.add(body); body.bind(skel, new T.Matrix4); body.frustumCulled = false; body.receiveShadow = true;

  /* ---------- 毛：每根是一条跟着 5 个点弯的细带，点是离线梳好的（打绺、往下垂） ---------- */
  const FUR = Math.min(J.strands, opt.strands || J.strands), fg = new T.InstancedBufferGeometry, inst = (n, a, k, norm) => fg.setAttribute(n, new T.InstancedBufferAttribute(a, k, norm)), tp = [], ti = [];
  for (let i = 0; i < 4; i++) tp.push(-1, i, 0, 1, i, 0); tp.push(0, 4, 0); for (let i = 0; i < 3; i++) { const k = i * 2; ti.push(k, k + 1, k + 3, k, k + 3, k + 2); } ti.push(6, 7, 8); fg.setAttribute('position', new T.Float32BufferAttribute(tp, 3)); fg.setIndex(ti);
  const n0 = J.strands, iR = new Float32Array(n0 * 4), O = [0, 1, 2, 3].map(() => new Int8Array(n0 * 4)), rs = Math.random; for (let s = 0; s < n0; s++) { for (let e = 0; e < 3; e++) iR[s * 4 + e] = A.r[s * 3 + e] / 50000; iR[s * 4 + 3] = A.os[s] / 200000; for (let q = 0; q < 4; q++) for (let e = 0; e < 3; e++) O[q][s * 4 + e] = A.o[s * 12 + q * 3 + e]; O[0][s * 4 + 3] = rs() * 127; }
  inst('normal', A.hn, 3, true); inst('iRoot', iR, 4); O.forEach((a, q) => inst('iO' + q, a, 4, true)); inst('iCol', A.hc, 4, true); inst('aFront', A.hm, 3, true); inst('skinIndex', A.hi, 4); inst('skinWeight', A.hw, 4, true); fg.instanceCount = FUR;
  const W = {uFront, uWide: {value: 1}, uSway: {value: 0}, uMin: {value: .0001}}, furM = new T.MeshStandardMaterial({color: '#fff', roughness: .72, envMapIntensity: .55, side: T.DoubleSide}); furM.name = 'catfur';
  furM.onBeforeCompile = s => {
    Object.assign(s.uniforms, W);
    s.vertexShader = 'attribute vec4 iRoot,iO0,iO1,iO2,iO3,iCol;attribute vec3 aFront;uniform float uFront,uWide,uSway,uMin;varying vec3 vCol;varying vec3 vTan;varying float vT;\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', `float k4=position.y;vec3 z0=vec3(0.),c1=k4<.5?z0:k4<1.5?iO0.xyz:k4<2.5?iO1.xyz:k4<3.5?iO2.xyz:iO3.xyz,c0=k4<1.5?z0:k4<2.5?iO0.xyz:k4<3.5?iO1.xyz:iO2.xyz,c2=k4<.5?iO0.xyz:k4<1.5?iO1.xyz:k4<2.5?iO2.xyz:iO3.xyz;
        vec3 tg=normalize(c2-c0+vec3(1e-5));float ft=k4*.25,wh=step(.995,iCol.a);vT=mix(ft,1.,wh);vec3 objectNormal=normalize(normal+.35*normalize(iO3.xyz+vec3(1e-4)));
        vec3 cl=pow(iCol.rgb,vec3(2.2));vCol=cl*mix(.62,1.05,smoothstep(0.,.55,vT));`)
      .replace('#include <begin_vertex>', `vec3 transformed=iRoot.xyz+aFront*uFront*${FR}+c1*iRoot.w;transformed+=cross(normal,tg)*sin(uSway+iO0.w*6.3+iRoot.x*30.)*.018*iRoot.w*ft*ft*(1.-wh);`)
      .replace('#include <project_vertex>', `vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);
        vec3 tv=normalize(mat3(modelViewMatrix)*(mat3(bindMatrixInverse)*mat3(skinMatrix)*mat3(bindMatrix)*tg));vTan=tv;vec3 sd=normalize(cross(tv,normalize(mvPosition.xyz))+vec3(1e-5));float hw=wh>.5?max(.00012,uMin*.55):max(iCol.a*.00046*uWide,uMin);mvPosition.xyz+=sd*position.x*hw*(1.-.72*ft);vNormal=normalize(vNormal+sd*position.x*.30);gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader = 'varying vec3 vCol;varying vec3 vTan;varying float vT;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb*=vCol;').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;')
      // 毛会透光：暗面不至于死黑；顺着毛有一道柔和的光泽
      .replace('#include <opaque_fragment>', `outgoingLight+=diffuseColor.rgb*.05;
        #if NUM_DIR_LIGHTS>0
        {vec3 hh=normalize(directionalLights[0].direction+normalize(vViewPosition));float th=dot(normalize(vTan),hh),sp=pow(sqrt(max(0.,1.-th*th)),42.)*max(0.,dot(normal,directionalLights[0].direction)+.25);outgoingLight+=directionalLights[0].color*sp*vT*mix(vec3(.022,.018,.016),vec3(.05),diffuseColor.r);}
        #endif
        #include <opaque_fragment>`);
  };
  const fur = new T.SkinnedMesh(fg, furM); fur.name = 'catfur'; root.add(fur); fur.bind(skel, new T.Matrix4); fur.frustumCulled = false; fur.receiveShadow = true;

  // 眼睛：圆而深的大瞳孔，外面一圈琥珀黄；眼皮画在球面上，眨眼时合拢
  const eyes = [1, -1].map((s, k) => {
    const m = new T.MeshStandardMaterial({color: '#fff', roughness: .06, envMapIntensity: 1.1}); m.name = 'cateye';
    m.onBeforeCompile = q => { Object.assign(q.uniforms, U, {uSide: {value: s}});
      q.vertexShader = 'varying vec3 vE;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=normalize(position);');
      q.fragmentShader = 'varying vec3 vE;uniform float uLid,uPupil,uSide;uniform vec2 uLook;float eLid=0.;\n' + q.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        {vec2 p=vec2(-vE.z*uSide,vE.y);vec2 q=p-vec2(uLook.x*uSide,uLook.y);float r=length(q),an=atan(q.y,q.x);
         float fib=fract(sin(floor(an*26.)*12.98)*43.7)*.5+fract(sin(floor(an*61.)*7.1)*91.3)*.5;float pr=.56*uPupil;vec3 c=mix(vec3(.40,.21,.025),vec3(.72,.44,.07),smoothstep(pr,pr+.12,r))*(.86+.24*fib);
         c=mix(c,vec3(.030,.018,.010),smoothstep(.68,.74,r));c=mix(vec3(.004,.004,.006),c,smoothstep(pr-.02,pr+.03,r));if(vE.x<0.)c=vec3(.02,.014,.014);
         c+=vec3(1.)*(1.-smoothstep(.050,.080,length(p-vec2(-.20*uSide,.26))))+vec3(.42,.47,.55)*(1.-smoothstep(.04,.075,length((p-vec2(.24*uSide,.20))*vec2(1.5,1.))));
         float up=mix(1.05,-.52,uLid)+.30*p.x*p.x*uLid-.25*p.x*uLid*(1.-uLid),d=p.y-up;c*=1.-.45*smoothstep(-.28,.0,d);eLid=smoothstep(.0,.03,d);
         vec3 lid=mix(vec3(.022,.014,.013),uSide>0.?vec3(.020,.015,.015):vec3(.60,.54,.49),smoothstep(.04,.14,d));c=mix(c,lid,eLid);diffuseColor.rgb=c;}`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.85,eLid);'); };
    m.customProgramCacheKey = () => 'cateye5';
    const e = new T.Mesh(new T.SphereGeometry(J.er, 48, 32), m); e.position.set(...J.eye[k]).sub(B.head.userData.at); e.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), new T.Vector3(...J.gaze[k])); B.head.add(e); return e;
  });
  // 脚下的一团影子，代替实时投影
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 3, 32, 32, 31); gr.addColorStop(0, 'rgba(20,14,14,.62)'); gr.addColorStop(.5, 'rgba(20,14,14,.34)'); gr.addColorStop(1, 'rgba(20,14,14,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const sh = new T.Mesh(new T.PlaneGeometry(.50, .25), new T.MeshBasicMaterial({map: new T.CanvasTexture(cv), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2})); sh.name = 'catshadow'; sh.rotation.x = -Math.PI / 2; sh.position.set(-.01, .004, 0); sh.renderOrder = 1; root.add(sh);
  const hit = new T.Mesh(new T.BoxGeometry(.48, .30, .18), new T.MeshBasicMaterial); hit.position.set(.0, .16, 0); hit.visible = false; hit.name = 'cathit'; root.add(hit); // 只用来点选

  /* ---------- 动作 ---------- */
  const at = n => B[n].userData.at, cur = structuredClone(P.stand), S = {pose: 'stand', speed: 0, phase: 0, t: 0, look: [0, 0], lookGoal: null, blink: 3, lid: 0, happy: 0, turn: 0, gait: 0, hold: 0, twitch: 2};
  const len = (a, b) => Math.hypot(at(a).x - at(b).x, at(a).y - at(b).y), ang = (a, b) => Math.atan2(at(b).y - at(a).y, at(b).x - at(a).x);
  const LEG = ['L', 'R'].flatMap(s => [{s, k: 'f', a: 'fu' + s, b: 'fl' + s, c: 'fp' + s, off: s === 'L' ? .25 : .75, bend: -1}, {s, k: 'b', a: 'hu' + s, b: 'hl' + s, c: 'hp' + s, off: s === 'L' ? 0 : .5, bend: 1}]);
  for (const l of LEG) { l.l1 = len(l.a, l.b); l.l2 = len(l.b, l.c); l.a1 = ang(l.a, l.b); l.a2 = ang(l.b, l.c); l.z = at(l.a).z; }
  const q0 = new T.Quaternion, q1 = new T.Quaternion, eu = new T.Euler, v = new T.Vector3, m4 = new T.Matrix4, ez = (b, z, y = 0, x = 0) => b.rotation.set(x, y, z, 'YZX');
  function leg(l, sumPitch) {
    const f = l.k === 'f', o = cur, sg = l.s === 'L' ? -1 : 1; let tx = at(l.c).x + (f ? o.fx : o.bx) + (l.k + l.s === 'fR' ? o.rx : 0), ty = at(l.c).y + (f ? o.fy : o.by) + (l.k + l.s === 'fR' ? o.ry + (S.pose === 'lick' ? Math.sin(S.t * 7) * .006 : 0) : 0), foot = f ? (l.s === 'R' ? o.rf * D : 0) : o.foot * D;
    if (S.gait > .001) { const u = (S.phase + l.off) % 1, duty = .62, st = .070 * Math.min(1.25, S.speed / .32 + .3); let dx, dy = 0; if (u < duty) dx = lerp(st, -st, u / duty); else { const w = (u - duty) / (1 - duty); dx = lerp(-st, st, w * w * (3 - 2 * w)); dy = Math.sin(w * Math.PI) * .026; foot -= Math.sin(w * Math.PI) * .55 * S.gait; } tx += dx * S.gait; ty += dy * S.gait; }
    const b = B[l.a]; b.updateWorldMatrix(true, false); v.setFromMatrixPosition(m4.copy(root.matrixWorld).invert().multiply(b.matrixWorld));
    const dx = tx - v.x, dy = ty - v.y, d0 = Math.hypot(dx, dy), k = Math.max(1, d0 / ((l.l1 + l.l2) * .995)), l1 = l.l1 * k, l2 = l.l2 * k, d = Math.max(d0, Math.abs(l1 - l2) + .001);
    const base = Math.atan2(dy, dx), c1 = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), a1 = base + l.bend * c1, ex = v.x + Math.cos(a1) * l1, ey = v.y + Math.sin(a1) * l1, a2 = Math.atan2(v.y + dy - ey, v.x + dx - ex);
    const w1 = a1 - l.a1, w2 = a2 - l.a2; ez(B[l.a], w1 - sumPitch, 0, sg * -(f ? o.fz : o.bz) * 9); ez(B[l.b], w2 - w1); ez(B[l.c], foot - w2);
    B[l.b].position.copy(B[l.b].userData.rest).multiplyScalar(k); B[l.c].position.copy(B[l.c].userData.rest).multiplyScalar(k);
  }
  const EAX = J.earax.map(a => new T.Vector3(...a)), EAR = 55 * D, vf = new T.Vector3, vc = new T.Vector3;
  // 耳朵也有两种朝向：正面朝前，侧面朝外
  const qe = [new T.Quaternion, new T.Quaternion]; function ears(keep) { ['earL', 'earR'].forEach((n, i) => { if (!keep) qe[i].copy(B[n].quaternion); B[n].quaternion.setFromAxisAngle(EAX[i], (i ? -1 : 1) * EAR * (1 - uFront.value)).multiply(qe[i]); B[n].scale.setScalar(lerp(i ? .85 : .93, 1, uFront.value)); }); }
  function apply() {
    const o = cur, t = S.t, w = S.gait, ph = S.phase * Math.PI * 2, br = Math.sin(t * (S.pose === 'sleep' ? 1.3 : 2.1));
    B.hips.position.set(at('hips').x + o.hx, at('hips').y + o.hy + Math.sin(ph * 2) * .0035 * w, 0);
    const yaw = Math.sin(ph) * 3.5 * D * w, tn = S.turn; ez(B.hips, o.hips * D, yaw); ez(B.spine, (o.spine + br * .5) * D, -yaw + tn * .35); ez(B.chest, o.chest * D, -yaw * .6 + tn * .35);
    for (const n of ['spine', 'chest']) B[n].position.copy(B[n].userData.rest).multiplyScalar(o.sq);
    B.spine.scale.setScalar(1 + br * .012); B.chest.scale.setScalar(1 / (1 + br * .012));
    const sp = (o.hips + o.spine + br * .5 + o.chest) * D; ez(B.neck, o.neck * D + S.look[1] * .35 + Math.sin(ph * 2 + 1) * .03 * w, S.look[0] * .4); ez(B.head, (o.head + (S.pose === 'lick' ? Math.sin(t * 7) * 5 : 0)) * D + S.look[1] * .65 + S.happy * .12, S.look[0] * .6, S.happy * .16 * Math.sin(t * 2.2));
    root.updateWorldMatrix(true, false); for (const l of LEG) leg(l, l.k === 'f' ? sp : o.hips * D);
    const up = S.pose === 'stand' ? S.happy : 0; let cp = 0, cy = 0; q0.setFromEuler(eu.set(0, 0, -o.hips * D)); for (let i = 0; i < 8; i++) { const a = Math.sin(t * 1.25 - i * .55) * 7 * o.sway * (i > 1 ? 1 : .5) + Math.sin(t * .43 - i * .3) * 4 * o.sway; cp += lerp(o.tv[i], UPT[i], up) * D; cy += (o.th[i] + a) * D; q1.setFromEuler(eu.set(0, cy, cp, 'YZX')); B['t' + i].quaternion.copy(q0).multiply(q1); q0.copy(q1).invert(); }
    const tw = S.twitch < .18 ? Math.sin(S.twitch / .18 * Math.PI) : 0; ez(B.earL, tw * .3, tw * .5, -o.lid * .10); ez(B.earR, S.happy * .1, S.happy * -.2, o.lid * .10); ears();
    W.uSway.value = t * 1.3; U.uLid.value = Math.max(o.lid, S.lid, S.happy); U.uLook.value.set(-S.look[0] * .16, S.look[1] * .14);
    sh.scale.set(1, 1 + (1 - o.sq) * .5, 1);
  }
  const UPT = [-52, -18, -6, 0, 8, 14, 16, 14], NUM = Object.keys(P.stand).filter(k => typeof P.stand[k] === 'number');
  const cat = {
    root, body, fur, eyes, bones: B, quality: opt.quality || 1, hit, state: S, poses: P,
    get outlines() { return [fur, sh]; }, // 画 AO / 法线时要先藏起来的东西
    // 离得远就少画些毛、每根画粗一点；px 是一米在屏幕上占的像素
    detail(px) { const k = Math.min(1, Math.max(.10, px / 1700)) * (cat.quality ?? 1); fg.instanceCount = Math.max(J.whisk, Math.round(FUR * k)); W.uWide.value = Math.min(4, Math.sqrt(J.strands / fg.instanceCount)); W.uMin.value = .42 / px; },
    pose(n) { if (!P[n]) throw Error('没有这个姿势：' + n); S.pose = n; return cat; },
    // 看向世界坐标里的一点；传 null 恢复自然张望
    lookAt(p) { S.lookGoal = p ? p.clone() : null; }, pet() { S.hold = 2.6; },
    snap() { for (let i = 0; i < 90; i++) cat.update(.05); },
    // 每次画之前告诉它从哪里看：正对脸用正面头型，转到侧面过渡成侧面头型
    view(cam) { B.head.updateWorldMatrix(true, false); vf.set(1, -.12, 0).transformDirection(B.head.matrixWorld); vc.setFromMatrixPosition(cam.matrixWorld).sub(v.setFromMatrixPosition(B.head.matrixWorld)).normalize(); const a = Math.acos(Math.max(-1, Math.min(1, vf.dot(vc)))) / D, t = Math.max(0, Math.min(1, (68 - a) / 44)); uFront.value = t * t * (3 - 2 * t); ears(true); },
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
