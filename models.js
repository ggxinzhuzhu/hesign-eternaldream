// 几何工具、地球和微缩场景。地球是淡色平涂：海一整块浅蓝，陆地是圆润的浅绿色块，分区 zone.webp 由 mkzone.py 用真实植被算出，湖泊、高原和海浪 detail.webp 由 mkdetail.py 画出，河流 rivers.js 由 mkriver.py 生成；几朵小云环绕。
{const T=THREE,V=T.Vector3,R=10;
T.ColorManagement.legacyMode=true;
const EARTH={sea:'#b9d6ea',shore:'#cbe2f0',land:'#a9cfb7',forest:'#97c2a8',dry:'#c6dabb',high:'#bccfb6',peak:'#cbd8c8',river:'#b4d4ea',wave:'#d3e7f3',ice:'#eef4f3'};
// 微缩城市的颜色：都归到首页的几组淡彩里，保留原来的深浅关系。OV 里的是指定颜色
const SEA='#b3d3ea',GRASS='#b9d8c1',OV={'#2f93ac':SEA,'#3aa6d8':SEA,'#4aa3ad':'#c3deee','#6d9ab8':'#c3deee','#86b069':GRASS,'#a9b98a':GRASS,'#a3b57e':GRASS,'#b4bd88':GRASS,'#9fb27a':GRASS,'#c9b98a':'#ece2ca','#8a6446':'#c3aa93'};
const FAM=[[.0,.035,.40],[.045,.045,.44],[.075,.075,.44],[.118,.115,.50],[.17,.17,.32],[.27,.385,.27],[.40,.40,.26],[.47,.52,.28],[.56,.565,.42],[.65,.60,.34],[.80,.74,.25],[.95,1.02,.38],[1.0,1.035,.40]],memo={};
const mute=c=>{if(memo[c])return memo[c];const o=new T.Color((OV[c]||c).replace('!',''));if(OV[c]||c[1]=='!')return memo[c]=o;const H={};o.getHSL(H);const l=o.r*.3+o.g*.59+o.b*.11,L=.57+.385*l;let h=H.h,s;
 // 灰和米色只留一点点色相，其余颜色按色相归组
 const chroma=Math.max(o.r,o.g,o.b)-Math.min(o.r,o.g,o.b);let k=FAM.findIndex(f=>f[0]>=h);if(k<1)k=1;const a=FAM[k-1],b=FAM[k],t=(h-a[0])/(b[0]-a[0]||1);h=(a[1]+(b[1]-a[1])*t)%1;s=(a[2]+(b[2]-a[2])*t)*Math.min(1,.18+chroma*2.1);
 return memo[c]=o.setHSL(h,s,L)};
const stand={value:1}; // stand：远看 1，飞近城市 0
const flat=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g};
class Batch{
 constructor(){this.p=[];this.c=[];this.n=[]}
 lock(){return this}free(){return this}
 add(g,col,x=0,y=0,z=0,sx=1,sy=1,sz=1,ry=0,frame){
  if(g===cyl&&sx>.09)g=cylH;else if(g===cone&&sx>.12)g=peak;g=g.index?g.toNonIndexed():g;if(!g.attributes.normal)g.computeVertexNormals();const m=new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new V(sx,sy,sz));if(frame)m.premultiply(frame);
  const a=g.attributes.position,b=g.attributes.normal,nm=new T.Matrix3().getNormalMatrix(m),v=new V;let k,lo=1e9,hi=-1e9;const one=typeof col!='function'&&mute(col),n0=this.p.length;
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);if(i%3==0)k=one||mute(col(i/3));this.c.push(k.r,k.g,k.b)}
  for(let i=n0+1;i<this.p.length;i+=3){lo=Math.min(lo,this.p[i]);hi=Math.max(hi,this.p[i])}if(hi-lo>.06&&lo>-.05&&lo<.09)for(let i=n0;i<this.p.length;i+=3){const t=Math.min(1,(this.p[i+1]-lo)/Math.min(.22,hi-lo)),q=.88+.12*t;this.c[i]*=q;this.c[i+1]*=q;this.c[i+2]*=q}return this}
 mesh(o={}){const g=new T.BufferGeometry,f=(n,a)=>g.setAttribute(n,new T.Float32BufferAttribute(a,3));f('position',this.p);f('normal',this.n);f('color',this.c);const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,...o}));m.castShadow=m.receiveShadow=true;return m}
}
// 底面都在 y=0 的基本形
const up=(g,h=.5)=>g.translate(0,h,0),box=up(new T.BoxGeometry(1,1,1)),cyl=up(new T.CylinderGeometry(1,1,1,28)),pyr=flat(up(new T.CylinderGeometry(0,.7071,1,4).rotateY(Math.PI/4))),cone=up(new T.ConeGeometry(1,1,14)),ball=new T.IcosahedronGeometry(1,2),cylH=up(new T.CylinderGeometry(1,1,1,96));
// 山：带几道山脊的圆锥，越靠近山顶越收
const peak=up(new T.ConeGeometry(1,1,48,10));{const a=peak.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),t=Math.atan2(z,x),k=1+(Math.sin(t*5+y*3)*.09+Math.sin(t*11-y*6)*.045)*Math.min(1,Math.max(0,(.74-y)*3))-.10*Math.sin(Math.min(1,y)*Math.PI);a.setX(i,x*k);a.setZ(i,z*k)}peak.computeVertexNormals()}
const gable=new T.BufferGeometry;{const a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-.5,1,0],f=[.5,1,0];gable.setAttribute('position',new T.Float32BufferAttribute([a,b,f,a,f,e,c,d,e,c,e,f,b,c,f,d,a,e].flat(),3))}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const ll=(lat,lon,r=R)=>{lat*=Math.PI/180;lon*=Math.PI/180;return new V(r*Math.cos(lat)*Math.cos(lon),r*Math.sin(lat),-r*Math.cos(lat)*Math.sin(lon))};
const toLL=v=>({lat:Math.asin(v.y/v.length())*180/Math.PI,lon:Math.atan2(-v.z,v.x)*180/Math.PI});
// 当地坐标：x 向东，y 向上，z 向南
const frame=(lat,lon,r=R,s=1)=>{const n=ll(lat,lon,1),e=new V(0,1,0).cross(n).normalize(),so=e.clone().cross(n);return new T.Matrix4().makeBasis(e,n,so).scale(new V(s,s,s)).setPosition(n.clone().multiplyScalar(r))};
const tree=(b,x,y,z,r,h,f)=>{const q=Math.abs(Math.round(x*97+z*61)),c=['#!a6cdb1','#!97c2a5','#!b4d3b0','#!a3c9b9'][q%4],d=['#!b5d7bd','#!a7cdb3','#!c2dcbb','#!b2d3c5'][q%4],a=q*1.7;
 b.add(cyl,'#8a6446',x,y,z,r*.17,h*.5,r*.17,0,f);if(q%5==0){b.add(ball,c,x,y+h*.66,z,r*.72,h*.5,r*.72,a,f);return}
 b.add(ball,c,x,y+h*.60,z,r*1.02,h*.32,r*1.02,a,f).add(ball,d,x+Math.cos(a)*r*.36,y+h*.80,z+Math.sin(a)*r*.36,r*.70,h*.22,r*.70,a,f).add(ball,c,x-Math.cos(a+.6)*r*.52,y+h*.52,z-Math.sin(a+.6)*r*.52,r*.62,h*.19,r*.62,a,f)};
// 小帆船
const sail=(b,x,y,z,ry,s=1)=>{const f=new T.Matrix4().makeRotationY(ry).scale(new V(s,s,s)).setPosition(x,y,z),h=new T.Shape;h.moveTo(-.07,-.022);h.quadraticCurveTo(.02,-.034,.085,0);h.quadraticCurveTo(.02,.034,-.07,.022);h.closePath();const tri=(p)=>new T.ExtrudeGeometry(new T.Shape(p.map(q=>new T.Vector2(...q))),{depth:.004,bevelEnabled:false});
 b.add(new T.ExtrudeGeometry(h,{depth:.022,bevelEnabled:false,curveSegments:10}).rotateX(-Math.PI/2),'#!fbfaf6',0,0,0,1,1,1,0,f).add(cyl,'#!d9c3ad',.012,.02,0,.0028,.2,.0028,0,f).add(tri([[-.066,.035],[.006,.035],[.006,.2]]),'#!ffffff',0,0,-.002,1,1,1,0,f).add(tri([[.02,.035],[.074,.035],[.02,.165]]),'#!f3d6c3',0,0,-.002,1,1,1,0,f)};
// 陆地遮罩：窄模糊给海岸线，宽模糊给近岸的水纹
const W=1440,H=720;let mask=new Float32Array(W*H);{let i=0,v=0;for(const n of LAND.split(',')){const k=parseInt(n,36);if(v)mask.fill(1,i,i+k);i+=k;v^=1}}
const blur=(a,r)=>{const t=new Float32Array(W*H),o=new Float32Array(W*H),e=r;for(let y=0;y<H;y++){r=Math.min(90,Math.round(e/Math.cos((y+.5-H/2)/H*Math.PI)));const k=1/(2*r+1);let s=0;for(let x=-r;x<=r;x++)s+=a[y*W+(x+W)%W];for(let x=0;x<W;x++){t[y*W+x]=s*k;s+=a[y*W+(x+r+1)%W]-a[y*W+(x-r+W)%W]}}r=e;const k=1/(2*r+1);for(let x=0;x<W;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.min(H-1,Math.max(0,y))*W+x];for(let y=0;y<H;y++){o[y*W+x]=s*k;s+=t[Math.min(H-1,y+r+1)*W+x]-t[Math.max(0,y-r)*W+x]}}return o};
const near1=blur(blur(blur(mask,1),1),1),wide=blur(blur(near1,5),4);mask=null;
const ss=(x,p,q)=>{x=Math.min(1,Math.max(0,(x-p)/(q-p)));return x*x*(3-2*x)};
// 环绕的小云：平涂的圆角云片，始终正对观看者，转到地球背后会被挡住。[起始纬度, 起始经度, 飘动方向(0 向东，正数偏北), 离地高度, 大小, 速度]
const CLOUD=[[-1,61,8,1.12,1.6,1],[-11,127,40,1.14,1.2,0.9],[4,-4,-30,1.14,1.35,0.8],[70,158,-20,1.13,1.15,0.85],[40,-78,20,1.15,1,1.1],[-28,-126,10,1.12,1.3,1],[-53,-167,-15,1.13,1.2,0.9]];
const cloudTex=v=>{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),blob=()=>{g.beginPath();for(const[x,y,r]of[[[150,150,56],[235,108,78],[335,140,62]],[[170,140,62],[290,118,72],[370,160,42]]][v]){g.moveTo(x+r,y);g.arc(x,y,r,0,7)}g.roundRect(v?104:92,130,v?312:308,76,38);g.fill()};
 g.fillStyle='#d5e2ea';blob();g.globalCompositeOperation='source-atop';g.translate(-9,-15);g.fillStyle='#ffffff';blob();const t=new T.CanvasTexture(c);t.premultiplyAlpha=true;return t};
function clouds(){const g=new T.Group,M=[0,1].map(v=>new T.SpriteMaterial({map:cloudTex(v),transparent:true,depthWrite:false,premultipliedAlpha:true}));const L=CLOUD.map(([la,lo,dir,h,k,v],i)=>{const m=new T.Sprite(M[i%2]);m.scale.set(k*2,k,1);g.add(m);const p=ll(la,lo,1),d=new V(0,1,0).cross(p).normalize().applyAxisAngle(p,dir*Math.PI/180);return{m,p,d,h:h*R,v}});
 // t 是秒；op 是整体透明度，飞近城市时淡出
 g.userData.move=(t,op)=>{g.visible=op>.01;for(const x of M){x.opacity=op;x.color.setScalar(op)}for(const c of L){const a=t*.022*c.v;c.m.position.copy(c.p).multiplyScalar(Math.cos(a)*c.h).addScaledVector(c.d,Math.sin(a)*c.h)}};g.userData.move(0,1);return g}

// 河流：贴着球面的细长带子，上游细、下游略粗，放大也不会糊
function rivers(){const P=[],O=[],I=[],e=new V,u=new V;for(const s of RIVERS.split(';')){const a=s.split(',').map(Number),q=[],wd=[];let x=0,y=0;for(let i=0;i<a.length;i+=3){x+=a[i];y+=a[i+1];q.push(ll(y/40,x/40,1));wd.push(a[i+2])}if(q.length<2)continue;
  const c=new T.CatmullRomCurve3(q,false,'centripetal'),n=(q.length-1)*3,b=P.length/3;for(let i=0;i<=n;i++){const t=i/n,k=t*(q.length-1),j=Math.min(q.length-2,Math.floor(k)),p=c.getPoint(t).normalize(),wi=.0055+.0021*(wd[j]+(wd[j+1]-wd[j])*(k-j));u.copy(c.getTangent(t));e.crossVectors(u,p).normalize();for(const m of[-1,1]){P.push(p.x*R*1.0008,p.y*R*1.0008,p.z*R*1.0008);O.push(e.x*m*wi,e.y*m*wi,e.z*m*wi)}if(i)I.push(b+2*i-2,b+2*i-1,b+2*i,b+2*i,b+2*i-1,b+2*i+1)}}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('off',new T.Float32BufferAttribute(O,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.map(v=>v/R),3));g.setIndex(I);
 // 飞近时把带子收窄，近看也是细线；颜色和旁边的海面同样处理
 const m=new T.MeshLambertMaterial({color:EARTH.river,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});m.onBeforeCompile=s=>{s.uniforms.stand=stand;s.vertexShader='attribute vec3 off;uniform float stand;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+off*mix(.4,1.,stand);');s.fragmentShader='uniform float stand;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(.95,1.,stand);')};
 const o=new T.Mesh(g,m);o.receiveShadow=true;return o}
function globe(ready){
 const g=new T.Group,a=new Uint8Array(W*H*4);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x),o=((H-1-y)*W+x)*4;a[o]=near1[i]*255;a[o+1]=wide[i]*255;a[o+3]=255}
 const tM=new T.DataTexture(a,W,H,T.RGBAFormat);tM.minFilter=tM.magFilter=T.LinearFilter;tM.wrapS=T.RepeatWrapping;tM.needsUpdate=true;
 let got=0;const tB=new T.TextureLoader().load('zone.webp',()=>++got==2&&ready()),tE=new T.TextureLoader().load('detail.webp',()=>++got==2&&ready());for(const t of[tB,tE]){t.wrapS=T.RepeatWrapping;t.generateMipmaps=false;t.minFilter=T.LinearFilter}
 const C=k=>new T.Color(EARTH[k]),mat=new T.MeshLambertMaterial({color:'#ffffff'}),un={tM:{value:tM},tB:{value:tB},tE:{value:tE},cH:{value:C('high')},cP:{value:C('peak')},cR:{value:C('river')},cV:{value:C('wave')},cS:{value:C('sea')},cW:{value:C('shore')},cL:{value:C('land')},cF:{value:C('forest')},cD:{value:C('dry')},cI:{value:C('ice')},stand};
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,un);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vP;uniform sampler2D tM,tB,tE;uniform vec3 cH,cP,cR,cV,cS,cW,cL,cF,cD,cI;uniform float stand;
vec2 uvOf(vec3 d){return vec2(atan(-d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);}
// 平涂色块：边缘只留一两个像素的过渡
float cut(float v,float e){float a=clamp(length(vec2(dFdx(v),dFdy(v))),.004,.2);return smoothstep(-a,a,v-e);}`).replace('#include <color_fragment>',`
 vec3 d=normalize(vP),nv=normalize(vNormal);vec2 u=uvOf(d);vec4 m=texture2D(tM,u),z=texture2D(tB,u),e=texture2D(tE,u);
 // 海是一整块浅蓝，近岸一圈更浅
 vec3 sea=mix(cS,cV,cut(e.b,.5));sea=mix(sea,cW,cut(m.g,.27));
 vec3 o=mix(cL,cF,cut(z.r,.5));o=mix(o,cD,cut(z.g,.5));o=mix(o,cH,cut(e.g,.25));o=mix(o,cP,cut(e.g,.75));o=mix(o,cI,cut(z.b,.5));o=mix(o,cR,cut(e.r,.42));
 o=mix(sea,o,cut(m.r,.43));
 // 右下一弯很淡的影子，只为看得出是球
 float t=dot(nv,normalize(vec3(-.42,.5,.76)));o*=mix(1.,1.-.055*(1.-cut(t,.34)),stand);
 diffuseColor.rgb=o*mix(.95,1.,stand);`)};
 const sea=new T.Mesh(new T.SphereGeometry(R,192,120),mat);sea.receiveShadow=true;g.add(sea,rivers());return{g}}

// 底座：一圈白色收边，下面是米白的圆角台座，中间嵌一道淡色线
const ringOf=p=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),112),tile=b=>b.add(ringOf([[.992,-.03],[1.016,-.026],[1.022,-.014],[1.022,.02],[1.016,.031],[.996,.034],[.990,.03]]),'#!fbfaf7',0,0,0).add(ringOf([[0,-.16],[.90,-.16],[.945,-.152],[.968,-.13],[.980,-.02],[.985,0]]),'#!eee9df',0,0,0).add(ringOf([[.972,-.092],[.984,-.088],[.986,-.076],[.976,-.072]]),'#!c9dccf',0,0,0);
const house=(b,w,x,z,s,wall,roof,ry=0)=>{const f=new T.Matrix4().makeRotationY(ry).setPosition(x,0,z),q=Math.abs(Math.round(x*83+z*47)),D=.4*s,W='#!fbf8f2';
 b.add(box,wall,0,0,0,s,s*.8,s*.8,0,f).add(box,'#!ddd6ca',0,.03,0,s*1.03,s*.07,s*.83,0,f);
 // 屋檐、屋顶和屋脊
 b.add(box,W,0,s*.775,0,s*1.13,s*.035,s*.97,0,f).add(gable,roof,0,s*.81,0,s*1.17,s*.42,s*1.02,0,f).add(gable,wall,0,s*.80,0,s*1.176,s*.33,s*.80,0,f).add(box,'#!f0dccf',0,s*1.21,0,s*1.18,s*.028,s*.05,0,f);
 if(!/^#[68]/.test(roof))b.add(box,W,(q%2?.27:-.27)*s,s*.95,-s*.2,s*.11,s*.36,s*.11,0,f).add(box,'#!d9b9a8',(q%2?.27:-.27)*s,s*1.31,-s*.2,s*.14,s*.03,s*.14,0,f);
 // 正面：门在中间或一侧，两扇带白框的窗；山墙上各一扇小窗
 const win=(u,v,ww,hh)=>{b.add(box,W,u*s,v*s,D+.001,ww*s*1.4,hh*s*1.22,.008,0,f);w.add(box,'#ffd98a',u*s,(v+hh*.11)*s,D+.003,ww*s,hh*s,.009,0,f)};
 win(-.31,.40,.14,.2);win(.31,.40,.14,.2);b.add(box,W,0,.03,D+.001,.24*s,.47*s,.008,0,f).add(box,'#!c79f8b',0,.03,D+.004,.17*s,.42*s,.008,0,f);
 for(const e of[-1,1]){b.add(box,W,e*(s*.5+.001),s*.42,0,.008,s*.24,s*.2,0,f);w.add(box,'#ffd98a',e*(s*.5+.003),s*.445,0,.009,s*.19,s*.14,0,f)}};
const frus=flat(up(new T.CylinderGeometry(.42,.7071,1,4).rotateY(Math.PI/4))),cr=up(new T.CylinderGeometry(.5,1,1,16));
// 放射状的大兴机场航站楼
const airport=(b,w,A)=>{const F=(r,x,y,z)=>new T.Matrix4().makeRotationY(r).setPosition(x,y,z).premultiply(A);b.add(cyl,'#c9cac4',0,.03,.05,.72,.006,.72,0,A);
  for(let i=0;i<6;i++){const f=F(i*Math.PI/3+Math.PI/6,0,.03,.05);b.add(box,'#efe9dc',.31,0,0,.5,.07,.13,0,f);b.add(gable,'#d99a4e',.31,.07,0,.52,.06,.17,0,f);for(const q of[.2,.32,.44])w.add(box,'#ffe2a3',q,.03,.068,.07,.025,.01,0,f)}
  b.add(new T.SphereGeometry(1,18,8,0,Math.PI*2,0,Math.PI/2),i=>i%4<1?'#f3dcae':'#dda052',0,.05,.05,.25,.2,.25,0,A);
  for(const[x,z,r]of[[-.52,.56,.7],[.5,.58,-.7]]){const f=F(r,x,.06,z);b.add(box,'#ffffff',0,0,0,.05,.05,.26,0,f).add(box,'#dfe6e8',0,.015,0,.26,.015,.06,0,f).add(box,'#b8321a',0,.04,-.11,.015,.07,.045,0,f)}};
const MINI={
 // 西西里海边的老砖窑：长条石砌窑身、拱洞、高烟囱，一端接玻璃温室
 kiln(){const b=new Batch,w=new Batch;tile(b,'#a08c6c');b.add(cyl,'#c9b98a',0,0,0,1,.03,1);
  const sh=new T.Shape;sh.moveTo(-.96,.28);sh.quadraticCurveTo(-.4,.4,0,.5);sh.quadraticCurveTo(.45,.62,.8,.6);sh.absarc(0,0,1,.6435,Math.PI-.284,false);const sea=new T.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false,curveSegments:90}).rotateX(Math.PI/2).translate(0,.05,0);b.add(sea,'#3aa6d8');
  const S='#d9c39a',D='#6b5a48',X0=-.62,X1=.22,z0=-.34,z1=.06;b.add(box,S,(X0+X1)/2,.03,(z0+z1)/2,X1-X0,.24,z1-z0);
  for(let i=0;i<7;i++){const x=X0+.07+i*.117;b.add(box,D,x,.03,z1+.002,.06,.11,.012).add(new T.CylinderGeometry(.03,.03,.012,16).rotateX(Math.PI/2),D,x,.14,z1+.002)}
  b.add(box,S,(X0+X1)/2,.27,(z0+z1)/2,X1-X0,.13,.17);for(let i=0;i<6;i++)b.add(box,D,X0+.1+i*.128,.3,(z0+z1)/2+.087,.045,.06,.008);
  b.add(gable,'#b4603f',(X0+X1)/2,.4,(z0+z1)/2,X1-X0+.02,.07,.2);
  for(const s of[-1,1])b.add(box,'#b4603f',(X0+X1)/2,.27,(z0+z1)/2+s*.145,X1-X0+.02,.018,.12);
  b.add(new T.CylinderGeometry(.036,.062,.86,20).translate(0,.43,0),'#c98a5e',.02,.03,-.14).add(new T.CylinderGeometry(.046,.04,.04,20),'#b4603f',.02,.89,-.14);
  const G='#a9dcea',F='#8a5a34',gx=.45,gz=-.14,gw=.42,gd=.4;b.add(box,G,gx,.03,gz,gw,.22,gd).add(gable,'#c3e9f2',gx,.25,gz,gw,.15,gd);
  for(let i=0;i<=5;i++){const x=gx-gw/2+i*gw/5;for(const s of[-1,1])b.add(box,F,x,.03,gz+s*gd/2,.012,.22,.012);for(const s of[-1,1]){const L=Math.hypot(gd/2,.15),a=Math.atan2(.15,gd/2);b.add(box,F,0,0,0,.012,.012,L,0,new T.Matrix4().makeRotationX(s*a).setPosition(x,.25+.075-.003,gz+s*gd/4))}}
  for(const s of[-1,1])b.add(box,F,gx,.135,gz+s*gd/2,gw,.012,.012).add(box,F,gx,.24,gz+s*gd/2,gw,.014,.014);b.add(box,F,gx,.395,gz,gw+.02,.014,.014);
  for(const[x,z]of[[-.75,.02],[-.5,-.6],[-.1,-.62],[.25,-.7],[.62,-.52],[.8,-.2],[-.75,-.35]])tree(b,x,.03,z,.055,.2);
  sail(b,.35,.05,.78,.3,.95);
  return[b,w]},
 // 普西亚诺湖边山脚下的老楼改造：石墙老楼、深色金属阁楼、西端玻璃大厅、东北角新体量，前面是广场和湖滨公园
 casa(){const b=new Batch,w=new Batch,P=.03,K='#3f4448',S='#d9c7a2',W='#c08a52';tile(b,'#a08c6c');b.add(cyl,'#9fb27a',0,0,0,1,P,1);
  // 地形（伦巴第 5 米数据）：西边湖岸最低，缓坡上到老楼，东边几乎平，东北有一座带房子的小山坡，北面背后是 Cornizzolo 山。H 是比湖岸高多少
  const ss=(v)=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)},SH=[[-1,-.32],[-.6,-.47],[-.2,-.72],[.2,-.79],[.733,-.68],[1,-.6]],xs=z=>{let k=0;while(k<4&&z>SH[k+1][0])k++;const a=SH[k],c=SH[k+1];return a[1]+(c[1]-a[1])*(z-a[0])/(c[0]-a[0])};
  const H=(x,z)=>{const s=xs(z)+.015;return .11*ss((x-s)/Math.max(.1,-.36-s))+.03*ss((x-.7)/.24)+.25*ss(1.12-Math.hypot(x-.76,(z+.56)*1.1)/.36)};
  {const g=[],I=[],k_=[],N=120,M=44,q=(i,k)=>{const r=k/M*.988,a=i/N*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r;return[x,P+H(x,z)+.0005,z]};for(let i=0;i<=N;i++)for(let k=0;k<=M;k++){g.push(...q(i%N,k));if(i<N&&k<M){const n=i*(M+1)+k,o=n+M+1;I.push(n,o+1,n+1);if(k)I.push(n,o,o+1)}}for(let i=0;i<N;i++){const a=q(i,M),c=q(i+1,M);k_.push(...a,...c,c[0],P,c[2],...a,c[0],P,c[2],a[0],P,a[2])}
   const G=new T.BufferGeometry,K=new T.BufferGeometry;G.setAttribute('position',new T.Float32BufferAttribute(g,3));G.setIndex(I);G.computeVertexNormals();K.setAttribute('position',new T.Float32BufferAttribute(k_,3));K.computeVertexNormals();b.add(G,'#9fb27a').add(K,'#!a3c4ad')}
  // 之后加的东西都放到坡上：mode 是数字就整体抬高，是 H 就逐点贴着坡
  let mode=0;for(const t of[b,w]){const add=t.add;t.add=function(...a){const n=this.p.length;add.apply(this,a);if(mode)for(let i=n;i<this.p.length;i+=3)this.p[i+1]+=mode===H?H(this.p[i],this.p[i+2]):mode;return this}}
  const sh=new T.Shape;sh.moveTo(-.34,.94);sh.quadraticCurveTo(-.5,.5,-.72,.2);sh.quadraticCurveTo(-.8,-.2,-.68,-.733);sh.absarc(0,0,1,Math.PI+.823,Math.PI-1.224,true);b.add(new T.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:false,curveSegments:90}).rotateX(-Math.PI/2),'#2f93ac',0,P,0);
  for(const[x,z,r,h]of[[-.02,-.66,.33,.8],[.2,-.68,.32,.62],[.4,-.7,.27,.46]])b.add(cone,'#!a9ccb4',x,P,z,r,h,r*.84,x*7);
  mode=.11;const fan=new T.Shape;fan.moveTo(.86,.02);fan.absarc(.62,.04,.98,Math.PI*.82,Math.PI*1.2,false);fan.lineTo(.8,-.42);b.add(new T.ExtrudeGeometry(fan,{depth:.006,bevelEnabled:false,curveSegments:48}).rotateX(-Math.PI/2),'#d9cbb0',0,P,0);
  // 老墙和窗、金属阁楼
  const x0=-.14,x1=.62,z=-.1,d=.3,y1=P+.17,L=x1-x0,cx=(x0+x1)/2;b.add(box,S,cx,P,z,L,.17,d);
  b.add(box,'#!cfc7ba',cx,P,z,L+.012,.016,d+.012).add(box,'#!f6f1e6',cx,P+.088,z,L+.006,.006,d+.006);
  for(let i=0;i<9;i++)for(const y of[.045,.112])for(const s of[-1,1]){if(i==4&&y<.1&&s>0)continue;const X=x0+.06+i*.08;b.add(box,'#!f8f4ea',X,P+y-.005,z+s*(d/2+.001),.032,.048,.007);w.add(box,'#5c6468',X,P+y,z+s*(d/2+.003),.022,.038,.007)}
  b.add(box,'#!f8f4ea',x0+.38,P,z+d/2+.002,.05,.078,.01).add(box,'#!c79f8b',x0+.38,P,z+d/2+.006,.036,.07,.008);
  b.add(box,K,cx-.03,y1,z,L-.06,.045,d+.01).add(gable,K,cx-.03,y1+.045,z,L-.06,.115,d+.03);
  {const a=Math.atan2(.115,.165);for(let i=0;i<6;i++)b.add(box,'#a9cbd4',0,0,0,.032,.008,.07,0,new T.Matrix4().makeRotationX(a).setPosition(x0+.12+i*.085,y1+.045+.058,z+.084))}
  // 金属屋面的立边、屋脊和檐口
  {const a=Math.atan2(.115,(d+.03)/2),n=Math.hypot(.115,(d+.03)/2);for(let i=0;i<=16;i++)for(const s of[-1,1])b.add(box,'#!b4bfc4',0,0,0,.004,.006,n,0,new T.Matrix4().makeRotationX(s*a).setPosition(x0+.012+i*(L-.085)/16,y1+.045+.0575,z+s*(d+.03)/4));b.add(box,'#!c3cdd1',cx-.03,y1+.157,z,L-.055,.007,.014);for(const s of[-1,1])b.add(box,'#!dfe5e6',cx-.03,y1+.04,z+s*(d/2+.013),L-.05,.008,.01)}
  // 玻璃大厅和木柱
  const g0=-.29,gw=.15,gx=g0+gw/2,gh=.2;b.add(box,'#a9cbd4',gx,P,z,gw,gh,d).add(gable,'#b9d6dc',gx,P+gh,z,gw,.105,d);
  for(let i=0;i<=3;i++){const x=g0+i*gw/3;for(const s of[-1,1])b.add(box,i?W:K,x,P,z+s*d/2,.012,gh,.012);for(const s of[-1,1]){const H=Math.hypot(d/2,.105),a=Math.atan2(.105,d/2);b.add(box,K,0,0,0,.012,.012,H,0,new T.Matrix4().makeRotationX(s*a).setPosition(x,P+gh+.052,z+s*d/4))}}
  for(const q of[-.075,0,.075])b.add(box,W,g0-.002,P,z+q,.012,gh+(q?.05:.1),.012);b.add(box,K,g0-.002,P+gh*.5,z,.012,.012,d);
  // 东北角新体量、屏幕墙和大台阶
  b.add(box,'#aaa59b',.62,P,-.27,.2,.17,.2).add(box,'#8d6a4c',.62,P+.17,-.27,.17,.005,.17).add(box,'#e9e6dd',.723,P+.04,-.27,.006,.11,.16);
  for(let i=0;i<5;i++)b.add(box,'#c4beb1',.18+i*.07,P,-.31,.07,.018+i*.018,.1);
  // 两个水池、空中步道、骑行道和活动区
  for(const[x,q,r,t]of[[-.5,.12,.1,.08],[-.44,-.34,.075,.055]]){mode=H(x,q)+.004;b.add(cyl,'#!d9e4d2',x,P-.03,q,r*1.15,.03,t*1.15);b.add(cyl,'#4aa3ad',x,P,q,r,.004,t)}
  mode=H;
  // 空中步道：一条顺滑的木板带，两侧细栏杆
  {const at=t=>[-.56+.13*Math.sin(t*5),.34-.86*t],nr=t=>{const x=.65*Math.cos(t*5),y=-.86,l=Math.hypot(x,y);return[-y/l,x/l]},N=60,e=(t,o)=>{const p=at(t),n=nr(t);return[p[0]+n[0]*o,p[1]+n[1]*o]},A=[],B=[];for(let i=0;i<=N;i++){A.push(e(i/N,.027));B.unshift(e(i/N,-.027))}
   b.add(new T.ExtrudeGeometry(new T.Shape([...A,...B].map(q=>new T.Vector2(q[0],-q[1]))),{depth:.01,bevelEnabled:false}).rotateX(-Math.PI/2),'#!e3c3ae',0,P+.05,0);
   for(const o of[-.026,.026]){b.add(new T.TubeGeometry(new T.CatmullRomCurve3(A.map((_,i)=>{const q=e(i/N,o);return new V(q[0],P+.088,q[1])})),80,.0028,5),'#!fbfaf7',0,0,0);for(let i=0;i<=N;i+=4){const q=e(i/N,o);b.add(cyl,'#!fbfaf7',q[0],P+.055,q[1],.0022,.034,.0022)}}
   for(let i=3;i<N;i+=8){const q=at(i/N);b.add(cyl,'#!c9cfd1',q[0],P,q[1],.006,.05,.006)}}
  // 小路和长椅
  {const g=(p,wd)=>b.add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new V(q[0],0,q[1]))),50,wd,6).scale(1,.12,1),'#!f1e9d9',0,P+.001,0);g([[-.52,.36],[-.38,.5],[-.16,.6],[.1,.72],[.3,.9]],.017);g([[-.02,.42],[-.04,.55],[-.02,.68]],.014);
   for(const[x,q,r]of[[-.1,.27,0],[.1,.29,0],[.3,.27,0]])b.add(box,'#!d9b9a0',x,P+.014,q,.055,.005,.018,r).add(box,'#!c9cfd1',x-.02,P,q,.004,.014,.014,r).add(box,'#!c9cfd1',x+.02,P,q,.004,.014,.014,r)}
  mode=.11;for(const[x,q,r]of[[-.2,.62,.12],[.04,.76,.11]])b.add(cyl,'#c3cf86',x,P,q,r,.007,r);b.add(new T.SphereGeometry(1,8,5,0,Math.PI*2,0,Math.PI/2),'#dfe3e2',.04,P,.76,.05,.045,.05);b.add(box,'#6d9ab8',.26,P,.42,.2,.008,.12);
  // 镇上的房子
  let n=0;for(const[x,q]of[[.5,.48],[.7,.36],[.64,.64],[.84,.14],[.87,-.1],[.4,.74],[.86,.36],[.66,-.55],[.8,-.5],[.74,-.4],[.9,-.32]]){mode=H(x,q);house(b,w,x,q,.12+(n%3)*.012,['#e9c98c','#f0dcb4','#efe3cd'][n%3],['#b5532f','#a84a2c','#c0623a'][n++%3],n*.13-.5)}
  for(const[x,q]of[[-.08,.16],[.08,.17],[.24,.17],[.4,.17],[-.32,.28],[-.14,.42],[-.46,.44],[-.4,-.12],[-.28,-.4],[-.18,-.56],[-.56,.3],[.1,-.36],[-.14,.86],[.18,.6],[-.24,-.7],[.38,-.38],[-.62,-.1],[.74,.1],[.56,-.5],[.72,-.63],[.86,-.42],[.76,.52],[-.42,.68],[.94,.02]]){mode=H(x,q);tree(b,x,P,q,.042,.16)}
  mode=0;
  sail(b,-.80,P+.012,.22,-.25,1);
  return[b,w]},
 // 莱科：湖在西南，雷塞戈内山的锯齿山脊在后，圣尼科洛钟楼在中间
 lecco(){const b=new Batch,w=new Batch;tile(b,'#8a7a63');b.add(cyl,'#86b069',0,0,0,1,.03,1);
  const s=new T.Shape;s.absarc(0,0,.985,Math.PI*.82,Math.PI*1.62,false);s.quadraticCurveTo(.02,-.38,-.3,-.12);s.quadraticCurveTo(-.55,.15,-.8,.57);
  b.add(new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false,curveSegments:72}).rotateX(-Math.PI/2),'#2f93ac',0,.03,0);
  for(const[x,z,r,h]of[[-.52,-.62,.3,.4],[-.28,-.7,.32,.58],[-.06,-.7,.3,.72],[.14,-.68,.28,.66],[.33,-.64,.28,.76],[.5,-.52,.27,.62],[.66,-.35,.23,.42]]){b.add(cone,'#6f8f5e',x,0,z,r*1.12,h*.62,r*1.05,x*9);b.add(cone,'#b3aa9c',x,0,z,r,h,r*.86,x*7);b.add(cone,'#eeeae2',x,h*.76,z,r*.25,h*.245,r*.215,x*7)}
  const wl=['#e9c98c','#e3a97a','#f0dcb4','#d98f6b','#efe3cd'],rf=['#b5532f','#a84a2c','#c0623a'];let n=0;
  for(const[x,z]of[[-.42,-.28],[-.26,-.3],[.06,-.24],[.22,-.3],[.4,-.24],[.56,-.12],[.12,-.04],[.3,-.06],[.1,.16],[.28,.14],[.2,.62],[.66,.08],[.8,.2],[-.06,-.4],[.06,.38],[.34,.78],[.78,.42]])house(b,w,x,z,.12+rnd()*.03,wl[n%5],rf[n++%3],(rnd()-.5)*.6);
  // 钟楼
  b.add(box,'#c9bfae',-.12,.03,0,.13,.6,.13).add(box,'#e6dfd1',-.12,.63,0,.16,.03,.16).add(box,'#d8cfbf',-.12,.66,0,.12,.14,.12).add(box,'#e6dfd1',-.12,.8,0,.15,.02,.15).add(pyr,'#7d8a86',-.12,.82,0,.12,.28,.12);for(const y of[.2,.36,.52])w.add(box,'#ffd98a',-.12,y,.067,.03,.07,.01);w.add(box,'#fff1cf',-.12,.69,.062,.05,.08,.01);
  // 莱科小屋：画大一些，方便点到
  house(b,w,.5,.42,.3,'#f6ead2','#b8321a',-.35);b.add(box,'#c0623a',.56,.3,.36,.045,.13,.045);
  // 埃尔纳山台上的毕设小木屋
  b.add(new T.CylinderGeometry(.09,.19,.3,24),'#86b069',.62,.17,-.25);for(const[x,z,r]of[[.575,-.27,.3],[.665,-.26,-.3],[.62,-.2,.1]])b.add(box,'#c89a6a',x,.32,z,.042,.036,.054,r).add(gable,'#7d6350',x,.356,z,.054,.036,.064,r);
  // 小船和湖边的树
  sail(b,-.56,.042,.36,.5,1.15);sail(b,-.36,.042,.72,-.3,.8);
  for(const[x,z]of[[-.2,.1],[-.03,.28],[.03,.55],[.12,.82],[.62,.66],[.86,-.02],[-.62,-.38],[-.4,-.08]])tree(b,x,.03,z,.045,.2);
  return[b,w]},
 // 米兰：大教堂在中间，后面是斯福尔扎城堡、垂直森林和新门区尖塔，前面是运河和有轨电车
 milan(){const b=new Batch,w=new Batch,M='#f3ebe2',M2='#e2d5cb';tile(b,'#8a7a63');b.add(cyl,'#a9b98a',0,0,0,1,.03,1);b.add(box,'#d9cdbd',-.08,.03,.02,.86,.006,.74);
  const sp=(x,z,y,h,r=.022)=>b.add(box,M,x,y,z,r*1.5,h*.4,r*1.5).add(pyr,M,x,y+h*.4,z,r*2,h*.6,r*2);
  // 大教堂：正面朝南，方便一眼认出
  b.add(box,M2,-.08,.03,-.16,.34,.2,.5);
  const f=new T.Matrix4().makeRotationY(Math.PI/2).setPosition(-.08,.03,-.16);b.add(box,M,0,0,0,.5,.3,.17,0,f).add(gable,'#cfc3ba',0,.3,0,.5,.07,.19,0,f);b.add(box,M,-.08,.03,-.24,.5,.27,.13);
  const face=new T.Shape([[-.2,0],[.2,0],[.2,.2],[.1,.29],[0,.4],[-.1,.29],[-.2,.2]].map(p=>new T.Vector2(...p)));b.add(new T.ExtrudeGeometry(face,{depth:.035,bevelEnabled:false}),M,-.08,.03,.09);
  for(const[x,h]of[[-.2,.36],[-.1,.45],[0,.55],[.1,.45],[.2,.36]])sp(-.08+x,.108,.03+h-.17,.24);
  for(const x of[-.15,0,.15])b.add(box,'#6d5a4e',-.08+x,.03,.127,.05,x?.08:.12,.006);for(const x of[-.15,-.075,.075,.15])w.add(box,'#ffd98a',-.08+x,.17,.127,.03,.05,.006);w.add(box,'#ffd98a',-.08,.2,.127,.045,.09,.006);
  for(let z=-.38;z<.05;z+=.085)for(const x of[-.17,.17]){sp(-.08+x,z,.2,.2);sp(-.08+x*.52,z,.32,.15,.016);w.add(box,'#ffd98a',-.08+x*1.012,.09,z+.04,.006,.09,.03)}
  b.add(new T.CylinderGeometry(.07,.085,.16,8),M,-.08,.44,-.24);sp(-.08,-.24,.5,.36,.034);b.add(ball,'#f2c069',-.08,.875,-.24,.017,.026,.017);
  // 斯福尔扎城堡
  b.add(box,'#b5674a',-.66,.03,-.36,.34,.13,.26).add(box,'#a9b98a',-.66,.165,-.36,.24,.002,.16);for(const[x,z]of[[-.83,-.23],[-.49,-.23]])b.add(cyl,'#a55a40',x,.03,z,.05,.2,.05).add(cone,'#8f4a35',x,.23,z,.058,.05,.058);
  b.add(box,'#b5674a',-.66,.03,-.23,.1,.28,.09).add(box,'#c57a5a',-.66,.31,-.23,.13,.03,.12).add(box,'#b5674a',-.66,.34,-.23,.07,.09,.065).add(pyr,'#8f4a35',-.66,.43,-.23,.09,.07,.085);w.add(box,'#ffd98a',-.66,.2,-.183,.03,.05,.006);
  // 垂直森林和新门区尖塔
  for(const[x,z,h]of[[.3,-.6,.5],[.47,-.52,.38]]){b.add(box,'#7d7f80',x,.03,z,.12,h,.12);for(let y=.07;y<h;y+=.055)for(let k=0;k<4;k++){const a=k*Math.PI/2+(y*31%1);b.add(ball,k%2?'#4f8f50':'#6aa35a',x+Math.cos(a)*.072,y+.03,z+Math.sin(a)*.072,.028,.026,.028)}for(let y=.09;y<h;y+=.11)w.add(box,'#ffd98a',x-.02,y,z+.061,.04,.025,.006)}
  b.add(cyl,'#8fb6c2',.68,.03,-.4,.085,.5,.065).add(cyl,'#a9ccd5',.68,.53,-.4,.06,.05,.045).add(cone,'#e8eef0',.68,.58,-.4,.02,.3,.02);for(let y=.1;y<.5;y+=.08)w.add(box,'#ffe2a3',.68,y,-.338,.08,.02,.01);
  // 运河、桥、电车
  b.add(box,'#c9b9a2',-.08,.028,.66,1.36,.012,.2).add(box,'#2f93ac',-.08,.034,.66,1.36,.012,.15).add(box,'#d8c8b0',-.3,.045,.66,.08,.03,.22);
  b.add(box,'#8b8780',-.08,.034,.43,1.62,.006,.09);b.add(box,'#f0b93a',-.4,.05,.43,.3,.1,.065).add(box,'#f4ead2',-.4,.15,.43,.28,.02,.055);for(let i=-2;i<3;i++)w.add(box,'#ffe9b8',-.4+i*.054,.09,.465,.036,.04,.004);
  const wl=['#e8b56a','#e3a97a','#f0dcb4','#d98f6b','#efe3cd'];let n=0;
  for(const[x,z]of[[.36,-.32],[.52,-.26],[.8,-.14],[-.46,-.02],[-.64,.02],[-.82,.08],[.8,.1],[-.35,-.62],[-.12,-.78],[.1,-.7],[-.5,.84],[-.3,.88],[-.08,.88],[.14,.88],[.36,.84]])house(b,w,x,z,.13+(n%3)*.012,wl[n%5],['#b5532f','#a84a2c','#c0623a'][n++%3],0);
  // 小菇亭子：一道道木肋排成蘑菇伞，外面盖浅色折片，立在新门区的公园里。画大一些，方便点到
  {const px=.255,pz=.1,ry=.2,q=new T.Matrix4().makeRotationY(ry).setPosition(px,.03,pz);b.add(cyl,'#e9e0d0',px,.034,pz,.15,.006,.13);
   const rib=new T.Shape;rib.moveTo(.07,0);rib.bezierCurveTo(.072,.05,.075,.06,.1,.062);rib.bezierCurveTo(.15,.07,.135,.165,0,.17);rib.bezierCurveTo(-.135,.165,-.15,.07,-.1,.062);rib.bezierCurveTo(-.075,.06,-.072,.05,-.07,0);rib.lineTo(-.05,0);rib.bezierCurveTo(-.05,.11,-.03,.125,0,.125);rib.bezierCurveTo(.03,.125,.05,.11,.05,0);
   const g=new T.ExtrudeGeometry(rib,{depth:.007,bevelEnabled:false,curveSegments:10}),cap=new T.Shape;cap.moveTo(.118,.095);cap.bezierCurveTo(.11,.16,.05,.178,0,.178);cap.bezierCurveTo(-.05,.178,-.11,.16,-.118,.095);cap.bezierCurveTo(-.1,.15,-.05,.168,0,.168);cap.bezierCurveTo(.05,.168,.1,.15,.118,.095);const c=new T.ExtrudeGeometry(cap,{depth:.009,bevelEnabled:false,curveSegments:10});
   for(let i=-5;i<=5;i++){const z=i*.02,k=Math.sqrt(1-(i/6.4)**2);b.add(g,'#cf9f6b',0,0,z-.0035,k,.55+.45*k,1,0,q).add(c,'#f6efe2',0,0,z+.004,k*1.02,(.55+.45*k)*1.02,1,0,q)}}
  // 米兰小屋：画大一些，方便点到
  house(b,w,.55,.24,.26,'#f6ead2','#b8321a',-.3);b.add(box,'#c0623a',.6,.27,.19,.04,.12,.04);
  for(const[x,z]of[[-.9,-.12],[-.62,-.62],[-.78,-.52],[.12,-.5],[.86,.34],[-.88,.3],[.6,.76],[.72,.62],[-.72,.62]])tree(b,x,.03,z,.045,.19);
  return[b,w]},
 // 北京：紫禁城在中间，北面群山上有长城，东面是国贸，南面是天坛和大兴机场
 beijing(){const b=new Batch,w=new Batch,P=.03,red='#a8382a',gold='#dba23a';tile(b,'#8a7a63');b.add(cyl,'#a3b57e',0,0,0,1,P,1);b.add(box,'#d5cdbf',-.1,P,-.02,.62,.006,.62);
  const hip=(x,y,z,sx,h,sz,c)=>b.add(frus,c,x,y,z,sx,h*.55,sz).add(gable,c,x,y+h*.5,z,sx*.62,h*.5,sz*.6);
  // 山和长城
  const hl=[[-.72,-.52,.25,.34],[-.5,-.68,.27,.46],[-.24,-.76,.24,.4],[.02,-.8,.23,.5],[.27,-.76,.24,.42],[.5,-.68,.25,.48],[.72,-.52,.22,.32]];for(const[x,z,r,h]of hl)b.add(cone,'#6f9560',x,0,z,r,h,r*.85,x*8).add(cone,'#87a86c',x+.05,0,z+.1,r*.7,h*.55,r*.6,x*5);
  b.lock();for(let i=0;i<hl.length-1;i++){const p=hl[i],q=hl[i+1],a=Math.atan2(-(q[1]-p[1]),q[0]-p[0]);for(let k=0;k<12;k++){const t=k/12,y=p[3]*(1-t)+q[3]*t-Math.sin(t*Math.PI)*.17;b.add(box,'#d8c7a4',p[0]+(q[0]-p[0])*t,0,p[1]+(q[1]-p[1])*t,.03,y+.03,.035,a)}}b.free();
  for(const[x,z,r,h]of hl){b.add(box,'#e2d2b0',x,h-.04,z,.075,.12,.075).add(box,'#c7b48e',x,h+.08,z,.088,.02,.088);w.add(box,'#ffd98a',x,h,z+.038,.022,.035,.004)}
  // 紫禁城：红墙、角楼、城楼
  for(const[x,z,sx,sz]of[[-.1,-.3,.56,.03],[-.38,-.02,.03,.58],[.18,-.02,.03,.58],[-.1,.26,.56,.03]])b.add(box,red,x,P,z,sx,.08,sz).add(box,gold,x,P+.08,z,sx+.012,.012,sz+.012);
  for(const x of[-.38,.18])for(const z of[-.3,.26]){b.add(box,red,x,P,z,.06,.13,.06);hip(x,P+.13,z,.1,.06,.1,gold)}
  b.add(box,red,-.1,P,.26,.26,.13,.08);for(const x of[-.08,0,.08])b.add(box,'#4d2019',-.1+x,P,.301,.03,.065,.004);b.add(box,'#c4513c',-.1,P+.13,.26,.2,.055,.055);hip(-.1,P+.18,.26,.27,.08,.12,gold);for(let i=-2;i<3;i++)w.add(box,'#ffd98a',-.1+i*.036,P+.14,.289,.018,.03,.004);
  b.add(box,'#f1ebe0',-.1,P,-.06,.36,.03,.26).add(box,'#f7f2e9',-.1,P+.03,-.06,.31,.03,.21).add(box,red,-.1,P+.06,-.06,.25,.13,.13);hip(-.1,P+.18,-.06,.34,.07,.22,gold);b.add(box,red,-.1,P+.24,-.06,.22,.05,.1);hip(-.1,P+.29,-.06,.3,.12,.18,gold);for(let i=-3;i<4;i++)w.add(box,'#ffd98a',-.1+i*.034,P+.08,.007,.018,.07,.004);
  b.add(box,red,-.1,P,-.22,.18,.09,.07);hip(-.1,P+.09,-.22,.24,.08,.12,gold);
  // 天坛
  for(const[r,y]of[[.17,0],[.14,.022],[.11,.044]])b.add(cyl,'#f4efe6',.5,P+y,.3,r,.022,r);let y=P+.066;for(const[r,h]of[[.082,.075],[.062,.04],[.042,.035]]){b.add(cyl,red,.5,y,.3,r,h,r);y+=h;b.add(cr,'#2f5f9e',.5,y,.3,r*1.38,.034,r*1.38);y+=.024}b.add(cone,'#2f5f9e',.5,y,.3,.05,.06,.05).add(ball,gold,.5,y+.068,.3,.016,.02,.016);for(let i=0;i<5;i++){const a=.3+i*.6;w.add(box,'#ffd98a',.5+Math.cos(a)*.081,P+.08,.3+Math.sin(a)*.081,.016,.04,.016,-a)}
  // 央视大楼、中国尊和国贸
  const g='#7f9aa6';b.add(box,g,.46,P,-.2,.2,.05,.2).add(box,g,.4,P,-.14,.08,.36,.08).add(box,g,.52,P,-.26,.08,.36,.08).add(box,'#8faab5',.46,P+.3,-.14,.2,.08,.08).add(box,'#8faab5',.52,P+.3,-.2,.08,.08,.2);
  b.add(new T.LatheGeometry([[.075,0],[.056,.2],[.05,.34],[.07,.58],[.066,.6],[0,.6]].map(p=>new T.Vector2(...p)),10),'#a9c6cf',.72,P,-.14);for(let y=.1;y<.56;y+=.08)w.add(box,'#ffe2a3',.72,y,-.083,.05,.016,.012);
  for(const[x,z,h]of[[.68,.06,.3],[.82,.02,.24],[.6,-.4,.24],[.86,-.22,.28]]){b.add(box,'#b8c3c4',x,P,z,.09,h,.09);for(let y=.08;y<h;y+=.07)w.add(box,'#ffd98a',x,y,z+.046,.06,.022,.004)}
  // 胡同
  for(const[x,z]of[[-.56,-.3],[-.72,-.24],[-.58,-.12],[-.76,-.06],[-.6,.06],[-.8,.12],[-.62,.24],[-.8,.3],[-.56,.42],[-.72,.48],[.32,.06],[.3,-.42],[.32,-.12]])house(b,w,x,z,.12,'#cdbfae','#6d7378',(x*50|0)%2?Math.PI/2:0);
  airport(b,w,new T.Matrix4().makeScale(.4,.5,.4).setPosition(.02,.02,.66));
  for(const[x,z]of[[-.45,.7],[-.32,.86],[.42,.78],[.56,.66],[.7,.52],[.8,.38],[.34,.44],[.7,.22],[-.3,.42],[.1,.4],[-.9,-.1]])tree(b,x,P,z,.045,.18);
  return[b,w]},
 // 香港：近处是九龙，中间是维港，对岸是中环高楼和太平山。飞近时从北往南看，窗户朝北
 hongkong(){const b=new Batch,w=new Batch,P=.05,t=Math.PI;tile(b,'#6f8790');b.add(cyl,'#2f93ac',0,0,0,1,.025,1);
  const isle=(pts,c,side)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],-p[1])));b.add(new T.ExtrudeGeometry(s,{depth:P,bevelEnabled:false}).rotateX(-Math.PI/2),c)};
  isle([[-.62,-.76],[-.3,-.93],[.1,-.97],[.5,-.84],[.78,-.6],[.74,-.4],[.5,-.36],[.42,-.24],[.2,-.2],[.14,-.06],[-.1,-.05],[-.2,-.22],[-.56,-.24],[-.68,-.46]],'#c9c5b4');
  isle([[-.6,.36],[-.36,.24],[0,.2],[.3,.17],[.62,.26],[.86,.42],[.7,.66],[.4,.86],[.1,.95],[-.2,.93],[-.46,.8],[-.66,.58]],'#a9b98a');isle([[-.93,.1],[-.8,.02],[-.7,.12],[-.74,.3],[-.88,.36]],'#8fae6b');
  // 高楼：南北两面都有灯
  const tw=(x,z,sx,h,sz,c,g=.055)=>{b.add(box,c,x,P,z,sx,h,sz);for(let y=P+.04;y<P+h-.02;y+=g)w.add(box,'#ffe2a3',x,y,z,sx*.7,.017,sz+.006)};
  // 太平山和凌霄阁
  for(const[x,z,r,h]of[[-.3,.72,.27,.42],[-.06,.76,.26,.5],[.2,.72,.25,.4],[.44,.62,.23,.33],[-.5,.6,.16,.24],[.64,.5,.16,.22]])b.add(cone,'#5f9457',x,.02,z,r,h,r*.8,x*7).add(cone,'#79a866',x+.07,.02,z-.08,r*.66,h*.6,r*.6,x*5);
  b.add(box,'#e8e4da',-.07,.43,.72,.05,.08,.05).add(box,'#f4f1ea',-.07,.5,.72,.15,.025,.07).add(box,'#c9d3d6',-.07,.525,.72,.19,.018,.085);w.add(box,'#ffe2a3',-.07,.508,.72,.13,.012,.075);
  // 港岛：国金二期、汇丰、中银、中环中心、合和和会展中心
  tw(-.2,.33,.1,.6,.1,'#b9cbd2');for(const[s,y]of[[.084,.6],[.06,.635]])b.add(box,'#d7e2e5',-.2,P+y,.33,s,.035,s);for(const x of[-.036,-.012,.012,.036])b.add(box,'#e6eef0',-.2+x,P+.66,.33,.01,.035,.05);
  const tri=new T.ExtrudeGeometry(new T.Shape([[0,0],[.5,-.5],[.5,.5]].map(p=>new T.Vector2(...p))),{depth:1,bevelEnabled:false}).rotateX(-Math.PI/2);[[.62,'#7fa9bd'],[.5,'#93bccd'],[.4,'#86b1c4'],[.28,'#9cc3d2']].forEach(([h,c],i)=>b.add(tri,c,.02,P,.35,.12,h,.12,i*Math.PI/2+Math.PI));for(const x of[.045,.062])b.add(cyl,'#f4f1ea',x-.04,P+.6,.35,.004,.15,.004);
  for(let y=.1;y<.3;y+=.06)w.add(box,'#ffe2a3',.02,y,.35,.08,.012,.127);
  tw(-.08,.32,.1,.24,.06,'#a8b0b2',.045);for(const x of[-.125,-.035])b.add(box,'#7d878a',x,P,.32,.014,.27,.07);tw(.3,.34,.09,.48,.09,'#d9b987');b.add(pyr,'#e6c998',.3,P+.48,.34,.09,.09,.09).add(cyl,'#f4f1ea',.3,P+.55,.34,.005,.12,.005);
  for(const[x,z,h,c]of[[-.34,.36,.34,'#c4ccd0'],[-.44,.42,.26,'#d8c9b2'],[-.3,.46,.3,'#b7a9a0'],[-.12,.47,.32,'#cfd6d6'],[.13,.33,.28,'#c2b8a8'],[.17,.45,.36,'#aebcc4'],[.42,.36,.3,'#cdd3d2'],[.52,.4,.24,'#d9b7a0'],[.62,.4,.19,'#c4ccd0'],[.42,.48,.26,'#d6cdbb'],[-.54,.44,.18,'#c9b3a4']])tw(x,z,.075,h,.07,c);
  b.add(box,'#dfe5e6',.27,P,.2,.16,.035,.09).add(new T.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2),i=>i%4<2?'#eef2f2':'#c9d5d8',.27,P+.03,.18,.12,.055,.075);w.add(box,'#ffe2a3',.27,P+.01,.153,.14,.016,.004);
  // 摩天轮
  const ring=new T.TorusGeometry(.06,.005,5,20);b.add(ring,'#f4f1ea',.1,P+.075,.235);for(let i=0;i<6;i++)b.add(box,'#e4e9ea',.1,P+.075,.235,.003,.06,.003,0).add(ball,'#e8674c',.1+Math.cos(i*1.047)*.06,P+.075+Math.sin(i*1.047)*.06,.235,.01,.01,.01);b.add(box,'#e4e9ea',.1,P,.25,.05,.075,.006);
  // 九龙：尖沙咀钟楼、文化中心、环球贸易广场和唐楼
  tw(-.5,-.36,.12,.72,.12,'#9fb9c4',.06);b.add(box,'#c7d8de',-.5,P+.72,-.36,.1,.03,.1);tw(-.36,-.36,.075,.3,.075,'#b9c9cf');tw(-.5,-.54,.08,.28,.07,'#c4ccd0');
  b.add(box,'#b2583e',.08,P,-.1,.036,.17,.036).add(box,'#eadfc8',.08,P+.115,-.1,.042,.035,.042).add(cyl,'#eadfc8',.08,P+.17,-.1,.016,.03,.016).add(ball,'#eadfc8',.08,P+.2,-.1,.018,.018,.018);b.add(gable,'#e3cdb0',-.04,P,-.14,.17,.09,.08,.15);
  const tl=['#e58f7b','#7fb7ae','#efc66b','#d9d2c4','#9fb7d4','#e2a9b4','#c7d49a'];let n=0;for(let i=0;i<5;i++)for(let k=0;k<4;k++){const x=-.24+i*.15+(k%2)*.02,z=-.3-k*.15;if(x*x+z*z>.72||(i==0&&k==0))continue;const h=.09+((i*3+k*5)%4)*.025;b.add(box,tl[n%7],x,P,z,.1,h,.09).add(box,'#8f9696',x,P+h,z,.105,.01,.095);for(let y=P+.025;y<P+h-.02;y+=.036)for(const q of[-.03,0,.03])w.add(box,'#ffd98a',x+q,y,z-.046,.017,.018,.004);if(n%3==0)b.add(box,['#d8364a','#2fa36b','#f2c14a'][n/3%3|0],x+.045,P+h*.45,z-.075,.008,.06,.045);n++}
  for(const[x,z,h]of[[.56,-.46,.24],[.66,-.52,.3],[.52,-.6,.27],[-.38,-.62,.2],[-.44,-.76,.16]])tw(x,z,.065,h,.065,'#e0c9b4',.04);
  // 鲤鱼门的海角潮音：盘旋上升的灯塔
  b.add(cyl,'#d8cfbf',.71,P,-.44,.075,.02,.075);for(let i=0;i<22;i++){const a=i*.62,r=.052-i*.0013;b.add(box,'#!e6d3bd',.71+Math.cos(a)*r,P+.015+i*.0085,-.44+Math.sin(a)*r,.03,.014,.036,-a)}b.add(new T.CylinderGeometry(.018,.034,.2,16),'#!f6f1e6',.71,P+.1,-.44).add(cyl,'#!dc9b86',.71,P+.2,-.44,.024,.012,.024).add(cyl,'#!f3dc9f',.71,P+.212,-.44,.014,.03,.014).add(cone,'#!dc9b86',.71,P+.242,-.44,.022,.028,.022);
  // 天星小轮、红帆船和渡轮航迹
  const boat=(x,z,r,s)=>new T.Matrix4().makeRotationY(r).scale(new V(s,s,s)).setPosition(x,.025,z);
  for(const[x,z,r]of[[-.02,.07,1.2],[.44,-.04,.2]]){const f=boat(x,z,r,1);b.add(box,'#2f6b4c',0,0,0,.13,.022,.045,0,f).add(box,'#f4f1ea',0,.022,0,.11,.02,.04,0,f).add(box,'#2f6b4c',0,.042,0,.115,.006,.044,0,f).add(box,'#f4f1ea',0,.048,0,.05,.018,.028,0,f).add(cyl,'#e2b13c',0,.066,0,.007,.022,.007,0,f)}
  {const f=boat(-.36,.06,.25,1.25);b.add(box,'#6b4226',0,0,0,.15,.026,.04,0,f).add(box,'#6b4226',.06,.026,0,.035,.02,.04,0,f);const sl=new T.ExtrudeGeometry(new T.Shape([[0,0],[.05,.015],[.045,.09],[.012,.12]].map(p=>new T.Vector2(...p))),{depth:.005,bevelEnabled:false});for(const[x,s]of[[-.075,.8],[-.03,1.15],[.03,.8]])b.add(sl,'#b8321a',x,.03,0,s,s,1,0,f)}
  // 大屿山的天坛大佛
  b.add(cone,'#5f9457',-.82,.02,.2,.13,.17,.13).add(cyl,'#e8e2d4',-.82,.14,.2,.05,.03,.05);b.add(cone,'#a07f45',-.82,.17,.2,.045,.07,.04).add(ball,'#a07f45',-.82,.215,.2,.026,.03,.022).add(ball,'#b08d50',-.82,.253,.2,.014,.018,.014);
  for(const[x,z]of[[-.62,-.6],[.34,-.84],[.12,-.9],[.7,-.44],[-.18,-.86],[.3,-.25],[-.58,-.28],[-.52,.34],[.74,.42]])tree(b,x,P,z,.034,.12);
  return[b,w]},
 // 西安：城墙围着钟楼和鼓楼，东南是大雁塔，东边是兵马俑，南面是秦岭
 xian(){const b=new Batch,w=new Batch,P=.03,red='#a63a2c',grn='#3f7566',wall='#9a938a',cap='#b5aea3';tile(b,'#8a7a63');b.add(cyl,'#b4bd88',0,0,0,1,P,1);
  const hip=(x,y,z,sx,h,sz,c)=>b.add(frus,c,x,y,z,sx,h*.55,sz).add(gable,c,x,y+h*.5,z,sx*.62,h*.5,sz*.6),X=.52,N=-.6,S=.3,M=(N+S)/2;
  b.add(box,'#d6ccb9',0,P,M,X*2,.006,S-N).add(box,'#a9a49b',0,P+.004,M,X*2,.006,.05).add(box,'#a9a49b',0,P+.004,M,.05,.006,S-N);
  // 城墙、垛口、城门楼和角楼
  b.lock();
  for(const z of[N,S]){b.add(box,wall,0,P,z,X*2+.05,.1,.055);for(let x=-X;x<=X;x+=.052)b.add(box,cap,x,P+.1,z+(z>0?.022:-.022),.03,.022,.012)}
  for(const x of[-X,X]){b.add(box,wall,x,P,M,.055,.1,S-N);for(let z=N;z<=S;z+=.052)b.add(box,cap,x+(x>0?.022:-.022),P+.1,z,.012,.022,.03)}b.free();
  for(const[x,z,r]of[[0,S,0],[0,N,0],[X,M,1],[-X,M,1]]){const f=(a,c)=>r?[c,a]:[a,c];b.add(box,wall,x,P,z,...[f(.24,.11)[0],.11,f(.24,.11)[1]]);b.add(box,'#3a2a24',x,P,z,f(.05,.114)[0],.062,f(.05,.114)[1]);b.add(box,red,x,P+.11,z,f(.17,.07)[0],.06,f(.17,.07)[1]);hip(x,P+.17,z,f(.22,.12)[0],.07,f(.22,.12)[1],'#5f6b68');for(let i=-2;i<3;i++)w.add(box,'#ffd98a',x+(r?0:i*.03),P+.12,z+(r?i*.03:0),f(.016,.074)[0],.032,f(.016,.074)[1])}
  for(const x of[-X,X])for(const z of[N,S]){b.add(box,wall,x,P,z,.1,.11,.1).add(box,red,x,P+.11,z,.06,.04,.06);hip(x,P+.15,z,.095,.05,.095,'#5f6b68')}
  // 钟楼：砖台、两层绿瓦、金顶
  b.add(box,'#b3a893',0,P,M,.21,.075,.21);for(const r of[0,1])b.add(box,'#4d3a2c',0,P,M,r?.05:.214,.045,r?.214:.05);b.add(box,red,0,P+.075,M,.135,.07,.135);b.add(frus,grn,0,P+.145,M,.2,.04,.2);b.add(box,red,0,P+.18,M,.1,.055,.1);b.add(frus,grn,0,P+.232,M,.165,.035,.165).add(pyr,grn,0,P+.262,M,.095,.09,.095).add(ball,'#e0ad3c',0,P+.36,M,.016,.022,.016);for(let i=-1;i<2;i++)w.add(box,'#ffd98a',i*.038,P+.085,M+.069,.022,.045,.004).add(box,'#ffd98a',i*.028,P+.187,M+.052,.016,.034,.004);
  // 鼓楼
  b.add(box,'#b3a893',-.25,P,-.27,.2,.07,.13).add(box,'#4d3a2c',-.25,P,-.27,.045,.042,.134).add(box,red,-.25,P+.07,-.27,.16,.06,.085);hip(-.25,P+.13,-.27,.215,.05,.14,grn);b.add(box,red,-.25,P+.165,-.27,.13,.04,.06);hip(-.25,P+.2,-.27,.19,.075,.115,grn);
  // 大雁塔、小雁塔
  const pag=(x,z,n,s,h,c)=>{b.add(box,'#cfc4ae',x,P,z,s*1.7,.025,s*1.7);let y=P+.025;for(let i=0;i<n;i++){const k=s*(1-i/n*.52),d=h*(1-i/n*.35);b.add(box,c,x,y,z,k,d,k).add(box,'#a98a5c',x,y+d-.008,z,k*1.13,.012,k*1.13);if(n<9)for(const[p,q]of[[0,1],[1,0]])w.add(box,'#ffd98a',x+p*k*.5,y+d*.2,z+q*k*.5,p?.005:.022,d*.45,p?.022:.005);y+=d}b.add(pyr,'#a98a5c',x,y,z,s*.52,.05,s*.52).add(cone,'#6f6250',x,y+.04,z,.008,.05,.008)};
  pag(.44,.55,7,.16,.082,'#cda872');pag(-.13,.5,12,.085,.03,'#c4a478');
  for(const[x,z,r]of[[.44,.41,0],[.29,.56,1],[.59,.56,1]])b.add(box,red,x,P,z,r?.05:.16,.04,r?.16:.05).add(gable,'#5d6462',x,P+.04,z,.18,.035,.075,r?Math.PI/2:0);
  // 兵马俑：坑道里成列的陶俑
  b.add(box,'#a07c54',.76,P,-.2,.3,.012,.36);for(let i=0;i<5;i++)b.add(box,'#c49a6a',.63+i*.065,P,-.2,.014,.04,.36);for(let i=0;i<4;i++)for(let k=0;k<7;k++){const x=.662+i*.065,z=-.35+k*.05;b.add(box,'#b98d62',x,P+.012,z,.024,.05,.018).add(ball,'#c99f74',x,P+.075,z,.011,.013,.011)}
  // 高新区高楼
  for(const[x,z,h,s]of[[-.62,.5,.46,.085],[-.76,.42,.3,.08],[-.5,.6,.26,.075],[-.76,.57,.24,.075],[-.62,.36,.22,.07],[-.45,.46,.2,.065]]){b.add(box,h>.4?'#8fb4c2':'#b4c0c2',x,P,z,s,h,s);for(let y=.08;y<h;y+=.06)w.add(box,'#ffe2a3',x,y,z+s/2+.001,s*.66,.018,.004)}
  // 秦岭：在最南边，做矮一些，不挡住城
  for(const[x,z,r,h]of[[-.48,.73,.13,.16],[-.27,.80,.145,.21],[-.03,.82,.14,.18],[.21,.79,.145,.22],[.43,.74,.13,.16]])b.add(cone,'#6f9560',x,0,z,r,h,r*.7,x*8).add(cone,'#87a86c',x+.06,0,z-.03,r*.7,h*.6,r*.6,x*5);
  // 城里的街巷和北面的房子
  let n=0;for(const[x,z]of[[-.4,-.42],[-.24,-.46],[-.4,-.28],[.2,-.42],[.36,-.4],[.2,-.27],[.38,-.25],[-.4,.02],[-.24,.06],[-.38,.16],[.22,.04],[.38,.02],[.24,.17],[.4,.17],[-.16,.18],[-.42,-.76],[-.2,-.78],[.05,-.8],[.28,-.76],[-.76,-.3],[-.74,-.1],[-.78,.1],[.72,.2]])house(b,w,x,z,.1+(n%3)*.01,['#d9cdb8','#cdbfae','#e2cfa9'][n%3],['#6d7378','#8a5a48','#6d7378'][n++%3],(x*50|0)%2?Math.PI/2:0);
  for(const[x,z]of[[-.68,-.5],[-.6,.12],[.62,.3],[.76,.36],[.66,.5],[.28,.68],[.58,.7],[.12,.42],[.16,.6],[-.3,.42],[-.28,.62],[.6,-.62],[.44,-.74],[-.86,-.02],[.88,.08]])tree(b,x,P,z,.042,.16);
  return[b,w]}
};

const SC=1.3;
// 微缩城市：远看时不画，k 从 0 到 1 时从地面长出来
function mini(q){const g=new T.Group,[b,w]=MINI[q.mini](),win=w.mesh({vertexColors:false,color:'#9db4c2'});win.castShadow=false;g.add(b.mesh(),win);g.matrixAutoUpdate=false;g.userData.win=win;g.userData.fit=k=>{const s=Math.max(0,k*1.25-.25);g.visible=s>.01;if(g.visible)g.matrix.copy(frame(q.lat,q.lon,R+.2*s,SC*s))};g.userData.fit(0);return g}
window.MODELS={clouds,R,SC,ll,toLL,frame,globe,mini,stand}}
