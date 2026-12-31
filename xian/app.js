// 西安全市模型 —— 渲染与交互（沿用北京全市模型的程序）。数据坐标：x 向东、y 向北（米），原点在钟楼；three.js 里 z = -y。
{
const $=i=>document.getElementById(i),T=THREE,X0=-122000,Y0=-108000,CS=8000,N=26,ST=N*CS/800,PI=Math.PI;/*配色*/{const C_=T.ShaderChunk;C_.fog_fragment=`#ifdef USE_FOG\n{float D_=smoothstep(.35,.65,dot(fogColor,vec3(.3,.59,.11)));\n#ifdef SOFT_\nD_*=.6;\n#endif\nvec3 o_=gl_FragColor.rgb,q_=o_;float x_=max(q_.r,max(q_.g,q_.b)),n_=min(q_.r,min(q_.g,q_.b)),s_=(x_-n_)/max(x_,.001),l_=dot(q_,vec3(.3,.59,.11));q_=mix(vec3(l_),q_,1.-.0-.24*s_);float g_=smoothstep(.0,.16,(o_.g-max(o_.r*.96,o_.b))/max(x_,.001)),r_=smoothstep(.10,.34,(o_.r-max(o_.g,o_.b))/max(x_,.001));q_=mix(q_,l_*vec3(.80,1.13,.60),g_*.55);q_=mix(q_,l_*vec3(1.30,.90,.72),r_*.45);q_*=1.-.0*smoothstep(.45,.95,l_)-.06*s_*smoothstep(.5,1.,x_);q_=mix(q_,vec3(.80,.84,.84),.07*(1.-smoothstep(.0,.95,l_)*.8));q_=pow(max(q_,0.),vec3(.84));gl_FragColor.rgb=mix(o_,q_,D_);}\n#endif\n`+C_.fog_fragment}/*配色*//*圆*/const RGF=`vec3 rgG(vec3 c){float l=dot(c,vec3(.3,.59,.11));return mix(vec3(l),c,.35)*mix(.3,1.,smoothstep(.08,.6,l));}vec3 rgB(vec3 c,float y){return mix(c,rgG(c),smoothstep(0.,.12,y));}float rgK(vec2 p){return smoothstep(98000.,123000.,length(p-vec2(-19920.,27591.)));}\n`;{const C_=T.ShaderChunk;
C_.fog_pars_vertex+='\n#ifdef USE_FOG\nvarying vec3 rgW,rgV;\n#endif\n';C_.fog_vertex+='\n#ifdef USE_FOG\n{mat3 m_=mat3(viewMatrix);rgV=-(mvPosition.xyz*m_);rgW=-(viewMatrix[3].xyz*m_)-rgV;}\n#endif\n';
C_.fog_pars_fragment+='\n#ifdef USE_FOG\nvarying vec3 rgW,rgV;vec3 rgL(vec3 c){return mix(pow(c*.9478672986+.0521327014,vec3(2.4)),c*.0773993808,vec3(lessThanEqual(c,vec3(.04045))));}\n'+RGF+'#endif\n';
C_.fog_fragment+='\n#ifdef USE_FOG\n{float k_=rgK(rgW.xz);if(k_>.999)discard;if(k_>0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(rgB(rgL(fogColor),normalize(rgV).y),1.)).rgb,k_);}\n#endif\n'}/*圆*/
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const touch=matchMedia('(pointer:coarse)').matches,small=innerWidth<=760;
// 画质：手机少加载一些
const Q={cells:touch?5:12,bld:touch?2600:5200,trees:touch?9000:26000,shadow:touch?1024:2048,px:Math.min(devicePixelRatio||1,touch?1.6:2)};
const bin=s=>{if(typeof s!='string')return s.buffer.slice(0);const b=atob(s),n=b.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=b.charCodeAt(i);return u.buffer};
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};

const CITYN='西安全市',WPX=640,HX=-18000,HY=-9000,HD=innerWidth<innerHeight?430000:320000,HP_=60,CENT=['市中心',0,0,8500,0,260,-420];
/* ---------- 加载进度 ---------- */
const LD={sz:{"base.bin":668406,"kit.bin":94973,"far.bin":265773,"lines.bin":418072,"over0.webp":136528,"mask.webp":34614,"landmarks.json":14561,"props.json":36295},got:{},show:0};
const tot=Object.values(LD.sz).reduce((a,b)=>a+b);
function prog(v){LD.show=Math.max(LD.show,v);const p=$('lp');p.setAttribute('stroke-dasharray',LD.show.toFixed(1)+' 200');$('lx').textContent=Math.floor(LD.show)+'%';$('ld').setAttribute('aria-valuenow',Math.floor(LD.show))}
async function get(f,as='json'){
  const up=n=>{LD.got[f]=Math.min(LD.sz[f],(LD.got[f]||0)+n);prog(Object.values(LD.got).reduce((a,b)=>a+b,0)/tot*88)};
  if(f.endsWith('.bin'))return PK.get(f,up);if(as=='blob')return new Blob(await PK.raw(f,LD.sz[f]?up:0));
  const r=await fetch(f);if(!r.ok)throw Error(f+' '+r.status);
  if(!LD.sz[f]||!r.body)return as=='json'?r.json():r.blob();
  const R=r.body.getReader(),C=[];let n=0;
  for(;;){const{done,value}=await R.read();if(done)break;C.push(value);n+=value.length;LD.got[f]=Math.min(LD.sz[f],n);prog(Object.values(LD.got).reduce((a,b)=>a+b,0)/tot*88)}
  LD.got[f]=LD.sz[f];const b=new Blob(C);return as=='json'?JSON.parse(await b.text()):b;
}

/* ---------- 场景 ---------- */
const ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
ren.setPixelRatio(Q.px);ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
$('v').appendChild(ren.domElement);const cv=ren.domElement;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(45,1,1,4e5);
sc.fog=new T.FogExp2(0xdfe7ea,1e-6);
const sun=new T.DirectionalLight(0xffffff,1.5),hemi=new T.HemisphereLight(0xdfeaf5,0xb9ae98,.75);
sun.castShadow=true;sun.shadow.mapSize.set(Q.shadow,Q.shadow);sun.shadow.bias=-.0006;sc.add(sun,sun.target,hemi);
const U={night:{value:0},lift:{value:.1},uw:{value:10},sunD:{value:new T.Vector3(0,1,0)},sky:{value:new T.Color()},mode:{value:0},mk:{value:null},mask:{value:null},cmask:{value:null},near:{value:1}};
/* 大兴区的画法：贴图、墙面、树、天空和光线取自大兴区城市模型，保持一致 */
const DX=(()=>{
const lc=h=>new T.Color(h).convertSRGBToLinear(),re=ren;
const SK=[[-18,'#050914','#121a2c','#9db4e6',.10,.17,'#40548a','#17171c'],[-7,'#16264a','#5d4f6c','#9db4e6',.07,.24,'#5d6fa4','#28252a'],[-1,'#33507f','#e08c62','#ff8440',.16,.44,'#a3aecf','#453a36'],[5,'#a9b0b8','#e0cfbf','#ffa65e',.95,.46,'#b4c2dc','#665a4c'],[16,'#e4e4e4','#e4e4e4','#ffdcae',1.3,.42,'#d2e0f2','#80776a'],[45,'#e4e4e4','#e4e4e4','#fff1da',1.34,.46,'#dcebff','#b3aa95'],[80,'#e4e4e4','#e4e4e4','#fff6e6',1.3,.48,'#e0eeff','#b3aa95']].map(k=>k.map(v=>typeof v==='string'?lc(v):v));
// 墙面纹理，一张图四个通道，铺一次 2 米：R 清水砖，G 真石漆颗粒，B 面砖，A 石材花纹
const wallT=(()=>{const n=1024,a=new Uint8Array(n*n*4),H=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296},vn=(x,y,c)=>{const X=x/c,Y=y/c,i=Math.floor(X),j=Math.floor(Y),m=n/c,f=X-i,g=Y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),q=(p,r)=>H((p%m)+c*977,(r%m)+c*31);return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v};
 for(let y=0,k=0;y<n;y++){const r=y>>5,ry=y&31,sh=(r&1)*64;for(let x=0;x<n;x++,k+=4){const bx=((x+sh)&1023),c=bx>>7,rx=bx&127,e=Math.min(rx,127-rx,ry,31-ry),g0=H(x,y),g1=vn(x,y,4),g2=vn(x,y,32);
   a[k]=e<2.5?232+g0*16:Math.max(40,Math.min(172,120+(H(c+3,r+11)-.5)*78+(g0-.5)*26+(g1-.5)*30-(e<4?16:0)));
   const s=vn(x+7,y+3,2);a[k+1]=Math.max(0,Math.min(255,128+(g0-.5)*70+(s>.78?62:s<.2?-70:0)+(g1-.5)*34));
   const tx=x&63,ty=y&31,t=Math.min(tx,63-tx,ty,31-ty);a[k+2]=t<1.6?230+g0*18:Math.max(60,Math.min(170,120+(H((x>>6)+91,(y>>5)+7)-.5)*46+(g0-.5)*10+(t<3?-12:0)+(31-ty)*.5-8));
   const w=vn(x,y,128)*.5+vn(x,y,64)*.3+g2*.2;a[k+3]=Math.max(0,Math.min(255,w*190+20+(g0-.5)*46+(s>.8?34:s<.17?-44:0)))}}
 const t=new T.DataTexture(a,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,re.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t})();
const cvs=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');f(x,n);return c},rnd2=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})(),R=(a,b)=>a+rnd2()*(b-a);
const tex_=c=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,re.capabilities.getMaxAnisotropy());return t};
const wrap=(x,n,X,Y,f)=>{for(const i of[-n,0,n])for(const j of[-n,0,n]){if(X+i<-40||X+i>n+40||Y+j<-40||Y+j>n+40)continue;x.save();x.translate(X+i,Y+j);f();x.restore()}};
const TX={
grass:tex_(cvs(512,(x,n)=>{x.fillStyle='#5f7a3a';x.fillRect(0,0,n,n);for(let i=0;i<15000;i++){const h=R(72,98),l=R(20,46);x.strokeStyle=`hsl(${h},${R(28,46)}%,${l}%)`;x.lineWidth=R(.6,1.6);const a=R(0,6.3),d=R(4,13);wrap(x,n,R(0,n),R(0,n),()=>{x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*d,Math.sin(a)*d);x.stroke()})}for(let i=0;i<260;i++){x.fillStyle=`hsla(${R(38,52)},35%,${R(35,58)}%,.5)`;x.fillRect(R(0,n),R(0,n),R(1,4),R(1,3))}})),
slab:tex_(cvs(512,(x,n)=>{x.fillStyle='#a9a69d';x.fillRect(0,0,n,n);for(let i=0;i<15000;i++){x.fillStyle=`hsla(42,6%,${R(48,76)}%,.4)`;x.fillRect(R(0,n),R(0,n),R(1,3),R(1,3))}x.fillStyle='rgba(60,58,52,.6)';x.fillRect(0,0,n,3);x.fillRect(0,0,3,n);x.fillRect(0,256,n,2);x.fillRect(256,0,2,n);for(let i=0;i<14;i++){const g=x.createRadialGradient(0,0,0,0,0,40);g.addColorStop(0,'rgba(50,48,42,.16)');g.addColorStop(1,'rgba(50,48,42,0)');wrap(x,n,R(0,n),R(0,n),()=>{x.fillStyle=g;x.fillRect(-40,-40,80,80)})}}))};
// 树：叶片贴图和五种树形，远处用贴片
const atlas=tex_(cvs(1024,x=>{x.clearRect(0,0,1024,1024);
 const lf=(X,Y,a,l,w,c)=>{x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=c;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.5,-w,l,0);x.quadraticCurveTo(l*.5,w,0,0);x.fill();x.restore()};
 // 阔叶
 for(let i=0;i<26;i++){const a=R(0,6.3),L=R(90,205);x.strokeStyle='#5b4a33';x.lineWidth=2.2;x.beginPath();x.moveTo(256,256);x.lineTo(256+Math.cos(a)*L,256+Math.sin(a)*L);x.stroke()}
 for(let i=0;i<620;i++){const a=R(0,6.3),d=Math.sqrt(rnd2())*212;lf(256+Math.cos(a)*d,256+Math.sin(a)*d,a+R(-1.2,1.2),R(22,38),R(8,14),`hsl(${R(76,100)},${R(34,52)}%,${R(28,62)}%)`)}
 // 松针
 x.save();x.translate(512,0);for(let i=0;i<13;i++){const y=60+i*32;for(const sg of[-1,1]){const L=R(150,215)*(.45+.55*Math.sin((i+2)/15*3.1));x.strokeStyle='#54432f';x.lineWidth=3;x.beginPath();x.moveTo(256,y);x.lineTo(256+sg*L,y+40);x.stroke();for(let k=0;k<58;k++){const t=k/58,X=256+sg*L*t,Y=y+40*t;x.strokeStyle=`hsl(${R(96,140)},${R(20,34)}%,${R(22,46)}%)`;x.lineWidth=R(2.6,5);x.beginPath();x.moveTo(X,Y);x.lineTo(X+sg*R(4,18),Y+R(-22,26));x.stroke()}}}x.restore();
 // 柳条 / 草叶
 for(let i=0;i<30;i++){const X=R(30,482);let px=X,y=520;x.strokeStyle='#7d8040';x.lineWidth=1.6;x.beginPath();x.moveTo(px,y);const E=R(860,1010),dr=R(-.12,.12);while(y<E){y+=9;px+=dr*9;x.lineTo(px,y);for(const q of[-1,1])lf(px,y,1.57+q*R(.3,.8),R(18,30),R(3,5),`hsl(${R(70,92)},${R(36,50)}%,${R(36,60)}%)`)}x.stroke()}
 // 树皮
 x.fillStyle='#7a6b58';x.fillRect(512,512,256,512);for(let i=0;i<900;i++){x.fillStyle=`hsla(30,${R(8,20)}%,${R(20,58)}%,.6)`;x.fillRect(R(512,764),R(512,1000),R(2,5),R(8,34))}
 // 草丛
 for(let i=0;i<130;i++){const X=R(790,1000),h=R(150,480);x.fillStyle=`hsl(${R(66,96)},${R(30,46)}%,${R(28,58)}%)`;x.beginPath();x.moveTo(X-4,1024);x.quadraticCurveTo(X,1024-h*.6,X+R(-34,34),1024-h);x.quadraticCurveTo(X+5,1024-h*.5,X+5,1024);x.fill()}
}));atlas.encoding=T.sRGBEncoding;atlas.wrapS=atlas.wrapT=T.ClampToEdgeWrapping;
const noBack=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')};
const UVQ={leaf:[.02,.52,.48,.98],pine:[.52,.52,.98,.98],willow:[.02,.01,.48,.49],bark:[.51,.02,.74,.48],grass:[.765,.0,.985,.47]};
function plant(f){const P=[],N=[],U=[],C=[];const v=(p,n,u,c)=>{P.push(...p);N.push(...n);U.push(...u);C.push(c,c,c)};
 const cyl=(a,b,r0,r1,n=6)=>{const d=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)).normalize(),X=new T.Vector3(1,.01,.02).cross(d).normalize(),Y=d.clone().cross(X),[u0,v0,u1,v1]=UVQ.bark,L=Math.min(1,Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/4);for(let i=0;i<n;i++){const q=[i,i+1].map(k=>{const t=k/n*6.2832;return X.clone().multiplyScalar(Math.cos(t)).addScaledVector(Y,Math.sin(t))}),p=(e,w,r)=>[e[0]+w.x*r,e[1]+w.y*r,e[2]+w.z*r],uu=[u0+(u1-u0)*i/n,u0+(u1-u0)*(i+1)/n],A=p(a,q[0],r0),B=p(a,q[1],r0),D=p(b,q[1],r1),E=p(b,q[0],r1),vt=v0+(v1-v0)*L;[[A,0,v0],[B,1,v0],[D,1,vt],[A,0,v0],[D,1,vt],[E,0,vt]].forEach(([z,k,w])=>v(z,q[k].toArray(),[uu[k],w],.62))}};
 const card=(p,w,h,q,ry,rx,cen,c=1,up=.35)=>{const M=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,0,'YXZ')),k=[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(([x,y])=>new T.Vector3(x,y,0).applyMatrix4(M).add(new T.Vector3(...p))),[u0,v0,u1,v1]=UVQ[q],uv=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];[0,1,2,0,2,3].forEach(i=>{const n=k[i].clone().sub(new T.Vector3(...cen)).normalize();n.y+=up;n.normalize();const sh=c*(.72+.28*Math.min(1,Math.max(0,(k[i].y-cen[1]+1.5)/3)));v(k[i].toArray(),n.toArray(),uv[i],sh)})};
 f(cyl,card);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(U),2));g.setAttribute('color',new T.BufferAttribute(new Float32Array(C),3));return g}
const crown=(card,cyl,n,cy,rx,ry,sz,base)=>{for(let i=0;i<n;i++){const t=R(0,6.28),z=R(-1,1),q=Math.cbrt(R(.25,1)),c=Math.sqrt(1-z*z)*q,p=[Math.cos(t)*c*rx,cy+z*q*ry,Math.sin(t)*c*rx],s=sz*R(.75,1.25);card([p[0],p[1]-s/2,p[2]],s,s,'leaf',R(0,6.28),R(-.7,.7),[0,cy-.6,0],R(.8,1.12));if(i%9===0)cyl([0,base+R(0,1.2),0],p.map((q,k)=>k===1?q-.3:q*.7),.055,.02,4)}};
const PL=[plant((y,c)=>{y([0,0,0],[.05,2.7,.03],.17,.12,8);y([.05,2.7,.03],[.1,5,0],.12,.05);crown(c,y,120,4.75,2.15,1.75,1.45,2.5)}),
 plant((y,c)=>{y([0,0,0],[0,8.6,0],.17,.04,8);for(let i=0;i<120;i++){const h=R(2.2,10),w=1.25*Math.sin(Math.min(1,(10.6-h)/4)*1.57)*Math.min(1,(h-1.4)/1.4),t=R(0,6.28),d=w*Math.sqrt(rnd2()),s=R(.95,1.4);c([Math.cos(t)*d,h-s/2,Math.sin(t)*d],s,s,'leaf',R(0,6.28),R(-.5,.5),[0,h-.5,0],R(.75,1.08))}}),
 plant((y,c)=>{y([0,0,0],[0,6.4,0],.13,.03,7);for(let k=0;k<9;k++){const h=.55+k*.66,w=1.95*(1-k/10.2),n=7;for(let i=0;i<n;i++){const a=i/n*6.283+k*.7;c([Math.cos(a)*w*.42,h+.55,Math.sin(a)*w*.42],w*1.05,w*1.25,'pine',1.5708-a,1.95,[0,h-.5,0],R(.72,1),.5)}}for(let i=0;i<4;i++)c([0,5.4,0],.9,1.5,'pine',i*.785,0,[0,5,0],1)}),
 plant((y,c)=>{y([0,0,0],[.15,2.6,0],.22,.15,8);for(let i=0;i<7;i++){const a=i*.9;y([.15,2.5,0],[Math.cos(a)*1.7,4.8+R(-.3,.4),Math.sin(a)*1.7],.09,.03,5)}for(let i=0;i<64;i++){const a=R(0,6.28),d=R(.5,2.5),H=R(2.2,3.7),top=5.9-d*d*.17;c([Math.cos(a)*d,top-H,Math.sin(a)*d],1.5,H,'willow',R(0,6.28),R(-.12,.12),[0,3.6,0],R(.85,1.12))}for(let i=0;i<26;i++){const a=R(0,6.28),d=R(0,1.8);c([Math.cos(a)*d,4.7+R(-.2,.5),Math.sin(a)*d],1.3,1.2,'leaf',R(0,6.28),R(-.8,.8),[0,4,0],1)}}),
 plant((y,c)=>{y([0,0,0],[0,2.2,0],.13,.1,8);y([0,2.2,0],[0,6.4,0],.1,.03);for(let i=0;i<110;i++){const h=R(2,7.4),w=1.75*(1-(h-2)/6.4)+.15,t=R(0,6.28),d=w*Math.sqrt(R(.2,1)),s=R(.9,1.35);c([Math.cos(t)*d,h-s/2,Math.sin(t)*d],s,s,'leaf',R(0,6.28),R(-.6,.6),[0,h-.7,0],R(.8,1.12))}})];
const TRH=[6.9,10.9,7.2,6.6,8.2],TRW=[6,4,4.6,6.2,4.6];
function impostor(g,w,h){const S=new T.Scene(),m=new T.Mesh(g,new T.MeshLambertMaterial({map:atlas,alphaTest:.3,side:T.DoubleSide,vertexColors:true}));m.material.onBeforeCompile=noBack;S.add(m,new T.HemisphereLight('#fff','#777',.72));const l=new T.DirectionalLight('#fff',.5);l.position.set(-.5,1,.6);S.add(l);const shot=(cam)=>{const t=new T.WebGLRenderTarget(256,256,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true});const o=re.getClearColor(new T.Color()),a=re.getClearAlpha();re.setClearColor('#3d4a26',0);re.setRenderTarget(t);re.clear();re.render(S,cam);re.setRenderTarget(null);re.setClearColor(o,a);return t.texture};
 const f=new T.OrthographicCamera(-w/2,w/2,h,0,.1,50);f.position.set(0,0,20);f.lookAt(0,0,0);const t=new T.OrthographicCamera(-w/2,w/2,w/2,-w/2,.1,50);t.position.set(0,20,0);t.up.set(0,0,-1);t.lookAt(0,0,0);return[shot(f),shot(t)]}
const quad=(w,h,top)=>{const g=new T.BufferGeometry(),P=[],U=[],N=[],q=(a,b,c,d)=>{[a,b,c,a,c,d].forEach((p,i)=>{P.push(...p);U.push(...[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]][i]);N.push(0,.94,.34)})},x=w/2;if(top)q([-x,h,x],[x,h,x],[x,h,-x],[-x,h,-x]);else{q([-x,0,0],[x,0,0],[x,h,0],[-x,h,0]);q([0,0,x],[0,0,-x],[0,h,-x],[0,h,x])}g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(U),2));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));return g};
return{lc,SK,wallT,TX,atlas,noBack,PL,TRH,TRW,impostor,quad}})();
Object.assign(U,{G:{value:new T.Color()},wall:{value:DX.wallT},uF:{value:.45},leaf:{value:1},ska:{value:new T.Color()},skb:{value:new T.Color()},skc:{value:new T.Color()}});
const sky=new T.Mesh(new T.SphereGeometry(1,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{a:U.ska,b:U.skb,s:U.sunD,c:U.skc,rw:{value:0},n:{value:0},G:U.G},
 vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}',
 fragmentShader:RGF+`uniform float rw;uniform vec3 a,b,s,c,G;uniform float n;varying vec3 p;float h(vec2 q){return fract(sin(dot(q,vec2(12.99,78.23)))*43758.5);}float no(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 k=mix(b,a,pow(smoothstep(0.,.62,y),.62));float m=max(dot(d,s),0.);k+=c*(smoothstep(.99965,.99985,m)*mix(3.,.9,n)+pow(m,900.)*1.2*(1.-n)+pow(m,14.)*.2*(1.-n*.8));if(n>0.){vec3 sd=d*130.,sc=floor(sd);float sh=h(sc.xy+sc.z*17.3);vec3 sf=fract(sd)-.5;k+=n*step(.985,sh)*smoothstep(.22,.02,length(sf))*smoothstep(.02,.3,d.y)*(.4+fract(sh*831.))*.9;}vec2 q=d.xz/(y+.16)*1.5;float f=no(q)*.5+no(q*2.1)*.27+no(q*4.3)*.15+no(q*9.)*.08;k=mix(k,mix(b,vec3(1.),.45*(1.-n)),smoothstep(.52,.8,f)*smoothstep(.03,.25,y)*.62);k=mix(k,rgG(b),smoothstep(0.,.12,-d.y));vec3 W_=b;if(rw>0.){W_=mix(b,vec3(.527,.692,.806),smoothstep(.0,.5,y));vec2 q_=d.xz/(y+.22)*1.15+3.7;float f_=no(q_)*.52+no(q_*2.2)*.27+no(q_*4.7)*.14+no(q_*10.)*.07;W_=mix(W_,vec3(.955,.965,.97),smoothstep(.45,.70,f_)*smoothstep(.015,.2,y)*.85);W_=mix(b,W_,rw);}/*云*/k=mix(k,W_,smoothstep(.62,.76,dot(b,vec3(.3,.59,.11))));gl_FragColor=linearToOutputTexel(vec4(k,1.));}`}));
sky.renderOrder=-9;sky.frustumCulled=false;sc.add(sky);sky.onBeforeRender=()=>{sky.material.uniforms.rw.value=S.mode=='walk'?1:0;sky.material.uniformsNeedUpdate=true};

/* ---------- 地形高度 ---------- */
let base,DEM;const cells=new Map(),cellInfo=new Map();
function hBase(x,y){const u=clamp((x-X0)/ST,0,799.99),v=clamp((y-Y0)/ST,0,799.99),i=u|0,j=v|0,a=u-i,b=v-j,k=j*801+i;return (DEM[k]*(1-a)+DEM[k+1]*a)*(1-b)+(DEM[k+801]*(1-a)+DEM[k+802]*a)*b}
function hCell(c,x,y){const n=c.dn,s=CS/(n-1),u=clamp((x-c.x0)/s,0,n-1.001),v=clamp((y-c.y0)/s,0,n-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*n+i,D=c.dem;
  // 与网格三角形一致的插值，道路才不会陷进地面
  return a+b<=1?D[k]+(D[k+1]-D[k])*a+(D[k+n]-D[k])*b:D[k+n+1]+(D[k+n]-D[k+n+1])*(1-a)+(D[k+1]-D[k+n+1])*(1-b)}
const key=(x,y)=>Math.floor((x-X0)/CS)+'_'+Math.floor((y-Y0)/CS);
function hAt(x,y){const c=cells.get(key(x,y));return c&&c.dem?hCell(c,x,y):hBase(x,y)}

/* ---------- 材质 ---------- */
const NOISE=`float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
`;
function groundMat(map,over,gm){
  const m=new T.MeshLambertMaterial({map});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uCM:U.cmask,uD:U.sunD,uA:U.ska,uT:U.skb,uC:U.skc,uG:U.G,uMode:U.mode,uNt:U.night,uP:{value:cam.position},uGr:{value:DX.TX.grass},uSl:{value:DX.TX.slab},uGm:{value:gm||null},uMk:U.mk});
    s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='varying vec3 vW;uniform sampler2D uCM,uGr,uSl,uGm,uMk;uniform vec3 uD,uA,uT,uC,uG,uP;uniform float uMode,uNt;\n'+NOISE+`float wv(vec2 q){return ns(q*.5)*.5+ns(q*1.4+7.)*.3+ns(q*3.7)*.2;}
vec3 tx2(sampler2D t,vec2 q){vec3 a=texture2D(t,q).rgb,b=texture2D(t,q.yx*.37+.21).rgb;float dd=smoothstep(.08,.9,fwidth(q.x)+fwidth(q.y));return pow(mix(a,mix(a,b,.5),.55),vec3(2.2));}
`+s.fragmentShader
    .replace('#include <map_fragment>',`${over?`{vec2 e_=(vec2(vW.x,-vW.z)-vec2(${X0}.,${Y0}.))/${N*CS}.;if(e_==clamp(e_,0.,1.)&&texture2D(uCM,e_).r>.5)discard;}`:''}
      #include <map_fragment>
      vec3 K=diffuseColor.rgb;float wat=smoothstep(1.9,2.7,K.b/max(K.r,.01)),cd=length(uP-vW);
      float LU=dot(K,vec3(.3,.6,.1)),veg=smoothstep(.03,.26,(K.g-max(K.r,K.b))/max(K.g,.01)),red=smoothstep(1.7,2.4,K.r/max(K.g,.01)),soil=smoothstep(1.55,2.2,K.r/max(K.b,.01))*(1.-veg)*(1.-red);
      float nr=1.-smoothstep(900.,5000.,cd),mac=mix(.5,ns(vW.xz*.035)*.55+ns(vW.xz*.16)*.3+ns(vW.xz*.7)*.15,nr),big=mix(.5,ns(vW.xz*.006),1.-smoothstep(9000.,40000.,cd));
      vec3 gr=tx2(uGr,vW.xz/5.)*vec3(.44,.50,.33)*mix(vec3(.80,.92,.74),vec3(1.14,1.1,.88),big)*clamp(LU/.33,.5,1.75);gr=mix(gr,vec3(dot(gr,vec3(.3,.6,.1)))*vec3(1.05,1.03,.8),mix(.30,.12,nr))*mix(1.35,1.,nr);
      {float fg=1.-smoothstep(.02,.16,fwidth(vW.x)+fwidth(vW.z));gr*=mix(vec3(1.),pow(texture2D(uGr,vW.xz*.61).rgb,vec3(2.2))*4.6,.4*fg);}
      vec3 pv=tx2(uSl,vW.xz/8.)*mix(vec3(.80,.795,.745),vec3(.84,.72,.53),soil)*clamp(LU/.52,.4,1.35);
      ${over?'':`{float lw=texture2D(uGm,vUv).r*(1.-veg)*(1.-wat)*(1.-red)*(1.-soil)*smoothstep(.36,.5,LU)*(1.-smoothstep(9000.,22000.,cd));vec3 g2=tx2(uGr,vW.xz/4.2)*vec3(.50,.58,.37)*mix(vec3(1.12,1.,.80),vec3(.8,.95,.86),ns(vW.xz*.11+3.));gr=mix(gr,g2,lw*(1.-veg));veg=max(veg,lw*mix(.55,smoothstep(.40,.50,ns(vW.xz*.03)*.55+ns(vW.xz*.12+9.)*.45),nr));}`}
      diffuseColor.rgb=mix(mix(pv,gr,veg),K*.62,red)*(.72+.56*mac);
      if(uMode>.5)diffuseColor.rgb=mix(vec3(.62,.61,.58),vec3(.30,.36,.38),wat);
      if(wat>.01){vec3 V=normalize(uP-vW);float am=.3/(1.+cd*.03);vec2 q=vW.xz;float h0=wv(q);vec3 Nw=normalize(vec3((h0-wv(q+vec2(.25,0.)))*am*4.,1.,(h0-wv(q+vec2(0.,.25)))*am*4.)),Rr=reflect(-V,Nw);float fr=.04+.96*pow(1.-max(dot(Nw,V),0.),4.);vec3 sk=mix(uT,uA,smoothstep(-.05,.42,Rr.y));
        if(uMode<.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.112,.285,.365)*(.75+.4*ns(q*.03*step(cd,60000.)))*(1.-fr),wat);totalEmissiveRadiance+=wat*(sk*min(fr,.75)*.85+uC*pow(max(dot(Rr,uD),0.),260.)*1.6*(1.-uNt*.7));}`)
    .replace('#include <fog_fragment>',`#include <fog_fragment>
{vec2 e_=(vec2(vW.x,-vW.z)-vec2(${X0}.,${Y0}.))/${N*CS}.;float o_=(1.-(e_==clamp(e_,0.,1.)?texture2D(uMk,e_).r:0.))*(1.-smoothstep(1.3,1.7,diffuseColor.b/max(diffuseColor.r,.01)))*smoothstep(.35,.65,dot(fogColor,vec3(.3,.59,.11)));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(dot(gl_FragColor.rgb,vec3(.3,.59,.11))*.45+.4918),o_);}`)
    .replace('#include <emissivemap_fragment>',`if(uNt>0.&&wat<.5)totalEmissiveRadiance+=vec3(1.,.72,.38)*(1.-veg)*uNt*.045*LU;`)};
  m.customProgramCacheKey=()=>'g'+over;return m}

// 建筑立面：窗格、层线、屋顶都在着色器里画，不占数据
const FAC=NOISE+`
varying float vT,vS,vR,vHt;varying vec2 vF;varying vec3 vWp;uniform float uNt,uMode;float gEm;varying vec3 vCC,vAA,vNw;varying vec4 vQ;uniform sampler2D uW;uniform float uF;float gM=0.,gH=0.;
float bx(float x,float w,float a){return clamp((w*.5-abs(x-.5))/max(a,.001)+.5,0.,1.);}
vec3 C(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
vec3 facadeO(){
  int t=int(vT+.5);float a=fract(vS*7.13),b=fract(vS*13.71),e=fract(vS*29.37);gEm=0.;
  if(uMode>.5&&uMode<1.5){return vR>.5?vec3(.86):vec3(.78);}
  if(uMode>1.5){float h=vHt;return h<10.?C(214.,222.,224.):h<24.?C(150.,196.,196.):h<50.?C(240.,200.,110.):h<100.?C(232.,140.,72.):C(196.,58.,44.);}
  if(vR>.5){
    vec3 r=C(196.,190.,182.);
    if(t==1){r=a<.45?C(158.,104.,86.):a<.7?C(140.,134.,130.):a<.85?C(112.,136.,164.):C(184.,176.,166.);}
    else if(t==5)r=mix(C(118.,120.,120.),C(142.,142.,138.),a);
    else if(t==7)r=mix(C(86.,94.,96.),C(104.,104.,100.),a);
    else if(t==3)r=a<.35?C(150.,176.,200.):a<.75?C(206.,208.,208.):C(176.,180.,182.);
    else if(t==0)r=a<.3?C(178.,120.,98.):a<.55?C(206.,200.,190.):C(180.,178.,174.);
    else if(t==6)r=C(170.,180.,186.);else if(t==8)r=C(232.,240.,238.);else if(t==9)r=C(224.,220.,212.);
    if(vR>1.5&&t!=8){float w=fwidth(vF.x*3.);r*=mix(.86+.14*step(.5,fract(vF.x*3.)),.93,smoothstep(.3,.8,w));}
    else r*=.93+.09*ns(vWp.xz*.6);
    return r;}
  float y=vF.y,fh=3.,cw=3.6,ww=.56,wh=.52;vec3 w=C(222.,212.,196.);vec3 gl=C(74.,92.,106.);
  if(t==0){w=a<.22?C(226.,214.,192.):a<.40?C(196.,136.,112.):a<.56?C(230.,226.,218.):a<.70?C(214.,184.,152.):a<.82?C(206.,206.,202.):a<.92?C(232.,206.,160.):C(178.,108.,88.);fh=3.;cw=3.+b*1.2;}
  else if(t==1){w=a<.4?C(226.,222.,212.):a<.7?C(188.,120.,96.):C(208.,194.,172.);fh=3.4;cw=3.4;ww=.42;wh=.42;}
  else if(t==5){w=mix(C(142.,140.,136.),C(168.,162.,154.),a);fh=3.6;cw=3.2;ww=.5;wh=.5;gl=C(112.,52.,42.);}
  else if(t==2){w=a<.35?C(214.,210.,202.):a<.6?C(190.,176.,160.):a<.8?C(168.,176.,180.):C(204.,164.,136.);fh=3.9;cw=2.6+b*1.4;ww=.55+.4*e;wh=.56;}
  else if(t==3){w=a<.4?C(206.,212.,216.):a<.7?C(222.,220.,212.):C(158.,180.,202.);fh=max(vHt,5.);cw=6.;ww=.7;wh=.12;}
  else if(t==4){w=mix(C(200.,194.,184.),C(214.,210.,204.),a);fh=3.2;cw=3.;ww=.3;wh=.4;}
  else if(t==6){w=a<.5?C(168.,184.,194.):C(196.,196.,190.);gl=mix(C(84.,116.,138.),C(110.,132.,140.),b);fh=4.;cw=1.7;ww=.86;wh=.80;}
  else if(t==7){w=C(158.,46.,36.);fh=max(vHt,4.);cw=4.2;ww=.62;wh=.5;gl=C(110.,34.,28.);}
  else if(t==8)return C(222.,234.,232.);
  else if(t==9){w=C(214.,214.,208.);gl=C(96.,124.,140.);fh=9.;cw=4.5;ww=.9;wh=.86;}
  vec2 g=vec2(vF.x/cw,y/fh),f=fract(g),aa=fwidth(g);float lod=smoothstep(.3,.85,max(aa.x,aa.y));
  float win=bx(f.x,ww,aa.x)*bx(f.y,wh,aa.y);win=mix(win,ww*wh,lod)*step(0.,y)*(1.-smoothstep(vHt-.7,vHt-.5,y));
  float id=hs(floor(g)+vS*91.);
  vec3 c=w;
  if(t==0){float bal=step(.62,hs(vec2(floor(g.x),vS*37.)));c=mix(c,c*.86,bal*(1.-lod)*bx(f.y,.98,aa.y)*step(f.y,.36));}
  float ln=1.-smoothstep(.0,.05+aa.y,f.y);if(t!=3&&t!=7&&t!=5)c*=1.-.10*ln*(1.-lod);
  if(t==7){c=mix(c,C(212.,208.,198.),1.-smoothstep(.7,.8,y));c=mix(c,C(52.,92.,96.),smoothstep(vHt-1.,vHt-.9,y));}
  vec3 gg=gl*(.8+.5*mix(id,.5,lod))+vec3(.05,.07,.09)*clamp(y/60.,0.,1.);
  c=mix(c,gg,win);
  if((t==0||t==2)&&vHt>12.&&y<3.4&&y>0.&&e>.55){vec3 s=mix(C(90.,100.,108.),C(186.,120.,70.),step(.75,hs(vec2(floor(vF.x/7.),vS*11.))));c=mix(c,s,.75*step(y,2.9)+.35*step(2.9,y));gEm+=uNt*.35*step(y,2.9);}
  c*=mix(.74,1.,smoothstep(0.,7.,y));
  float th=t==6||t==2?.55:.62;gEm+=uNt*win*mix(step(th,id),.16,lod)*(t==3||t==7||t==5||t==4?.25:1.);
  return c;}
float bx(float x,float a,float b,float w){return clamp((x-a)/w+.5,0.,1.)*clamp((b-x)/w+.5,0.,1.);}
float hq(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
// 按材质给墙面加纹理；四次取样都在分支外，编译和绘制都更快
vec4 gW,gV;float gA,gD,gU,gY;
vec3 skin_(vec3 c,float M,float u,float y,float fh,float sd,float nr){
 float br=step(abs(M-1.),.5),ti=step(abs(M-6.),.5),v=mix(gW.r,gW.b,ti),v2=mix(gV.r,gV.b,ti),mo=smoothstep(.7,.88,v),up=smoothstep(.7,.88,v2);
 vec2 P=M==5.?vec2(1.2,.6):M==4.?vec2(2.4,1.35):M==9.?vec2(1.5,fh*.5):vec2(1.8,fh*.5),p=vec2(u,y)/P;if(M==5.)p.x+=.5*mod(floor(p.y),2.);vec2 f=fract(p),w=vec2(gU,gY)/P,e=vec2(.011,.011)/P;
 float j=(1.-bx(f.x,e.x,1.-e.x,w.x)*bx(f.y,e.y,1.-e.y,w.y)),hp=hq(floor(p)+sd*7.),lo=gA-.5;j=min(j,mix(1.,.35,smoothstep(.15,.6,max(w.x,w.y))));
 if(br+ti>.5){c*=1.+(v-.5)*mix(1.05,.6,ti)*(1.-mo);c=mix(c,mix(mix(c*.72,vec3(.70,.68,.64),.55),c*.66+.17,ti),mo*.83);c*=1.-mix(.3,.2,ti)*nr*mo*(1.-up);}
 else if(M==7.){float a=fract(u/.3),fd=1.-smoothstep(.25,.9,gU/.3);c*=1.+fd*(.16*smoothstep(0.,.25,a)*smoothstep(.55,.35,a)-.14*smoothstep(.55,.65,a)*smoothstep(1.,.85,a));c*=1.+lo*.16;}
 else if(M==8.){float q=u/.14;c*=.9+.2*hq(vec2(floor(q),sd*13.));c*=1.+(gW.a-.5)*.3;c*=1.-.4*nr*(1.-bx(fract(q),.05,.95,gU/.14));}
 else{float st=M==5.?1.:0.,co=M==4.?1.:0.,al=M==9.?1.:0.,pa=1.-st-co-al;c*=1.+(gW.a-.5)*(.27*st+.3*co)+(gW.g-.5)*.34*pa+lo*(.3*co+.12*al);c*=1.+(hp-.5)*(.1*st+.08*al);c*=1.-j*max(nr,.25)*(.45*st+.3*co+.42*al+.26*pa*step(.3,sd));}
 return c*(1.-.17*smoothstep(.5,.72,gD*.6+gA*.4));}
vec3 facadeD(vec3 vC,vec3 vA,vec2 vT,vec4 vW,vec3 vN,float vY){gU=fwidth(vW.x)+.0005;gY=fwidth(vY)+.0005;{vec2 q=vec2(vW.x,vY)*.5;gW=texture2D(uW,q);gV=texture2D(uW,q+vec2(-.002,.0045));gA=texture2D(uW,q*.043+fract(vT.y)*3.).a;gD=texture2D(uW,vec2(vW.x*.071+fract(vT.y),vY*.006)).a;}float sh=step(99.5,vT.x),tm=floor(vT.x-sh*100.+.5),t=mod(tm,10.),mt=floor(tm/10.),H=vW.z,L=vW.y,u=vW.x,pt=floor(vT.y+.0004),sd=floor((vT.y-pt)*1000.+.5)/1000.;vec3 c=vC;
 if(L<-.5){float fr=fwidth(vT.y);return c*(1.-.16*step(.82,fract(vW.x/.42))*(1.-smoothstep(.12,.4,fwidth(vW.x))));}if(vN.y>.5)return vA.x>=0.?vA*.95:t==3.?vec3(.60,.66,.69):t==1.?vec3(.45,.27,.21):vec3(.56,.55,.53);
 float fh0=t==0.?3.:t==1.?3.2:t==3.?6.:3.9,n=max(1.,floor(H/fh0+.4)),fh=H/n,fy=vY/fh,f=fract(fy),fl=floor(fy),wy=max(fwidth(vY)/fh,.001);
 float bw=t==0.?3.6:t==1.?3.8:t==3.?6.:3.;float nb=max(1.,floor(L/bw)),b=L/nb,ux=u/b,x=fract(ux),k=floor(ux),wx=max(fwidth(u)/b,.001);
 bool south=vN.z>.5;vec3 gl=mix(vec3(.13,.19,.24),vec3(.30,.38,.43),hq(vec2(k,fl)+sd*91.));float m=0.;gH=hq(vec2(k*3.1+1.,fl*7.7)+sd*37.+floor(H));
 float far=smoothstep(.35,1.1,max(wx,wy));
 if(L<2.5)return c;
 bool gb=L<17.&&abs(vN.z)<.75;float tw=0.;
 if(vA.x>=0.&&t<1.5&&L>2.5){float st=0.;
  if(pt<.5)st=gb?1.:step(2.5,mod(k+floor(sd*3.),4.))*.9;
  else if(pt<1.5){tw=gb?bx(u,L*.5-1.6,L*.5+1.6,fwidth(u)+.001):step(mod(k+1.,5.),.5);st=tw;}
  else if(pt<2.5)st=step(n-2.,fl+.01);
  else if(pt<3.5)st=1.-step(n>9.?3.:2.,fl+.01);
  else if(pt<4.5){float q=mod(k+floor(sd*3.),7.);st=step(2.,fl+.01)*(1.-step(n-2.,fl+.01))*(gb?bx(u,L*.2,L*.8,fwidth(u)+.001):step(.5,q)*(1.-step(4.5,q)));}
  else if(pt<5.5)st=bx(f,-1.,.17,wy);
  else if(pt>6.5&&pt<7.5)st=mix(max(bx(f,-1.,.055,wy),bx(x,.2,.8,wx)*bx(f,.22,.87,wy))*.9,.3,far);
  c=mix(c,vA,st);}
 if(t==0.){ if(L<17.&&!south&&abs(vN.z)<.7){m=bx(u,L*.5-.6,L*.5+.6,fwidth(u)+.001)*bx(f,.32,.8,wy);m*=1.-far;}
   else if(south){float bal=step(.5,fract(k*.5+floor(sd*2.)*.5));m=mix(bx(x,.2,.8,wx)*bx(f,.28,.84,wy),bx(x,.07,.93,wx)*bx(f,.36,.93,wy),bal);
     float mul=bal*(bx(x,.34,.37,wx)+bx(x,.63,.66,wx));m=mix(m*(1.-mul*.8),.46,far);c=mix(c,pt>7.5&&vA.x>=0.?vA:vec3(.93,.92,.89),bal*bx(x,.03,.97,wx)*bx(f,.0,.33,wy)*(pt>7.5?1.-.5*far:(1.-far)*.75));}
   else m=mix(bx(x,.29,.71,wx)*bx(f,.32,.8,wy),.21,far);
   m*=1.-tw*.75;if(pt>5.5&&pt<6.5){m=mix(bx(x,.1,.9,wx)*bx(f,.1,.97,wy),.7,far);gl=mix(gl,vA,.62);}
   if(pt<.5&&vY<fh*(n>9.?2.:1.))c*=vec3(.76,.70,.66);c*=1.-.13*bx(f,.0,.045,wy)*(1.-far);}
 else if(t==1.){m=mix(bx(x,.24,.76,wx)*bx(f,.28,.8,wy),.27,far);if(fl<1.)c*=.84;}
 else if(t==2.){if(H>30.||(mt==2.&&H>9.)){m=mix(bx(x,.05,.95,wx)*bx(f,.14,.97,wy),.74,far);gl=mix(gl,vec3(.36,.47,.53),.5);}else m=mix(bx(x,.14,.86,wx)*bx(f,.27,.8,wy),.38,far);if(fl<1.&&H>7.)c*=.87;}
 else if(t==3.){float r=bx(vY,H-2.2,H-1.,fwidth(vY)+.001);m=mix(bx(x,.06,.94,wx),.88,far)*r;c*=1.-.07*step(.5,fract(u/.9))*(1.-smoothstep(.2,.6,fwidth(u)));if(vY<4.2&&mod(k,4.)==1.)c=mix(c,vec3(.38,.45,.5),bx(x,.12,.88,wx));}
 else m=mix(bx(x,.32,.68,wx)*bx(f,.35,.75,wy),.14,far);
 float nr=1.-smoothstep(.025,.12,fwidth(u)+fwidth(vY));bool pl=t<2.5&&t!=1.&&H>7.&&(H>24.||pt<.5)&&vY<(H>24.?fh*2.:fh);bool shp=sh>.5&&vY<3.72;float ns=max(1.,floor(L/6.6+.5)),sl=L/ns,k2=floor(u/sl),h3=hq(vec2(k2+5.,floor(sd*53.)));
 float M=pl&&mt!=1.&&mt!=7.?5.:mt==7.&&t!=3.?9.:mt;if(shp){c=h3<.3?vec3(.62,.60,.56):h3<.5?vec3(.35,.34,.34):h3<.7?vec3(.56,.40,.30):h3<.85?vec3(.78,.76,.71):vec3(.45,.20,.17);M=h3<.5?5.:h3<.85?6.:1.;}
 c=skin_(c,M,u,vY,shp?3.:fh,sd,nr);if(pl&&H>12.&&!shp){float pt_=H>24.?fh*2.:fh;c*=1.-.3*bx(vY,pt_-.14,pt_+.4,gY)*step(vY,pt_);}if(!shp)c*=.84+.16*smoothstep(0.,.75,vY+.5*gD-.15);
 c*=.94+.09*hq(vec2(floor(u*.7),floor(sd*50.)))*smoothstep(0.,6.,H-vY);
 if(shp){float q=hq(vec2(k2,floor(sd*97.))),fs=fract(u/sl),X=fs*sl,wu=gU,wv=gY;vec3 pc=c;
  float ed=.38,op=bx(X,ed,sl-ed,wu)*bx(vY,.12,2.62,wv),dx=X-sl*(.3+.4*h3),pn=bx(fract((X-ed)/1.45),.035,.965,wu/1.45),door=bx(dx,-.95,.95,wu);
  float gd=mix(pn*bx(vY,.55,2.5,wv),bx(abs(dx),.05,.88,wu)*bx(vY,.14,2.35,wv),door);
  vec3 gi=mix(vec3(.13,.16,.17),vec3(.33,.32,.28),hq(vec2(floor((X-ed)/1.45)+k2*7.,q)))*(.8+.35*smoothstep(.4,2.5,vY));
  gi=mix(gi,vec3(.55,.47,.36),.55*bx(fract(vY/.55),.1,.22,wv/.55)*(1.-door)*step(.45,h3)*nr);
  float ps=step(.62,hq(vec2(floor((X-ed)/1.45)+k2*3.,q*7.)))*(1.-door)*bx(fract((X-ed)/1.45),.2,.75,wu/1.45)*bx(vY,.95,1.95,wv);gi=mix(gi,hq(vec2(k2,floor(X)))<.5?vec3(.78,.24,.18):vec3(.86,.80,.62),ps*.85);
  vec3 fr=h3<.4?vec3(.30,.31,.32):vec3(.68,.69,.68);c=mix(pc,mix(fr,gi,gd),op);c=mix(c,vec3(.40,.40,.39),bx(vY,2.62,3.8,wv));c*=1.-.35*bx(vY,2.42,2.64,wv);
  m=0.;gM=max(gd*op*.8,.0);gH=.97;return c*(.88+.12*smoothstep(0.,2.,vY));}
 if(t<2.5&&far<.9){float w1=t==0.?(south?.2:.29):t==1.?.24:.14,h1=t==0.?(south?.28:.32):t==1.?.28:.27,h2=t==0.&&south?.84:.8,ck=t==0.&&gb&&!south?0.:t==0.&&south&&fract(k*.5+floor(sd*2.)*.5)>.4?0.:t==2.&&(H>30.||(mt==2.&&H>9.))?0.:1.;float o=bx(x,w1-.012,1.-w1+.012,wx)*bx(f,h1-.018,h2+.018,wy),in_=bx(x,w1+.014,.5-.008,wx)+bx(x,.5+.008,1.-w1-.014,wx);in_*=bx(f,h1+.02,h2-.02,wy);float fr=clamp(o-in_,0.,1.)*ck*(1.-far);c=mix(c,vec3(.80,.80,.78),fr);m*=1.-fr;}
 gM=m;c=mix(c,gl,m);c=mix(c,c*.8+.03,bx(vY,H-.45,H+1.,fwidth(vY)+.001));return c*(.86+.14*smoothstep(0.,7.,vY));}
vec3 facade(){int t=int(vT+.5);if(uMode>.5||t==7||t==8)return facadeO();gEm=0.;float sd=vQ.w;
 if(vR>.5){vec3 r=t==1?(sd<.42?vec3(.45,.29,.23):sd<.72?vec3(.50,.49,.47):vec3(.47,.37,.30)):t==3?vec3(.60,.66,.69):t==5?(mix(vec3(.38,.39,.39),vec3(.48,.485,.475),sd)):vec3(.532,.522,.503);r*=.93+.14*fract(sd*7.3);
  if(vR>1.5)r*=1.-.16*step(.82,fract(vF.x/.42))*(1.-smoothstep(.12,.4,fwidth(vF.x/.42)));else r*=.95+.08*ns(vWp.xz*.6);return pow(r,vec3(2.2));}
 vec3 c=facadeD(vCC,vAA,vec2(vQ.y,vQ.z+sd),vec4(vF.x,vQ.x,vHt,0.),vNw,vF.y);
 gEm=uNt*gM*step(uF,gH)*(.45+.6*fract(gH*17.));return pow(c,vec3(2.2));}
`;
const PALV=`varying vec3 vCC,vAA,vNw;varying vec4 vQ;
void pal(float T,float S,float H,float L){float nh=floor(S)/997.,h2=floor(fract(S)*1000.+.5)/1000.,m=3.,pt=0.;int t=int(T+.5);h2=min(h2,.998);float v=h2<.22?fract(h2*31.7):nh;vAA=vec3(-1.,0.,0.);float ty=T;
 if(t==0){vCC=v<0.1000?vec3(0.890,0.839,0.722):v<0.2000?vec3(0.863,0.788,0.635):v<0.3000?vec3(0.863,0.792,0.733):v<0.4000?vec3(0.851,0.765,0.627):v<0.5000?vec3(0.878,0.847,0.796):v<0.6000?vec3(0.867,0.824,0.749):v<0.7000?vec3(0.725,0.769,0.784):v<0.8000?vec3(0.847,0.804,0.733):v<0.9000?vec3(0.812,0.647,0.514):vec3(0.886,0.839,0.753);vAA=v<0.1000?vec3(0.788,0.525,0.447):v<0.2000?vec3(0.659,0.333,0.259):v<0.3000?vec3(0.690,0.376,0.290):v<0.4000?vec3(0.761,0.659,0.471):v<0.5000?vec3(-1.,0.,0.):v<0.6000?vec3(0.788,0.525,0.447):v<0.7000?vec3(-1.,0.,0.):v<0.8000?vec3(0.725,0.518,0.408):v<0.9000?vec3(-1.,0.,0.):vec3(0.690,0.376,0.290);pt=v<0.1000?0.:v<0.2000?0.:v<0.3000?7.:v<0.4000?1.:v<0.5000?0.:v<0.6000?1.:v<0.7000?0.:v<0.8000?2.:v<0.9000?0.:4.;m=H<22.?(h2<.6?3.:h2<.8?6.:4.):h2<.7?3.:6.;}
 else if(t==1){vCC=v<0.3333?vec3(0.788,0.604,0.463):v<0.6667?vec3(0.847,0.749,0.608):vec3(0.718,0.494,0.384);m=h2<.6?3.:1.;}
 else if(t==2||t==6||t==9){vCC=v<0.2500?vec3(0.831,0.816,0.784):v<0.5000?vec3(0.765,0.776,0.776):v<0.7500?vec3(0.867,0.824,0.753):vec3(0.725,0.667,0.596);m=t!=2?2.:h2<.12?2.:h2<.42?3.:h2<.7?5.:h2<.9?6.:4.;ty=2.;}
 else if(t==3){vCC=v<0.3333?vec3(0.827,0.847,0.855):v<0.6667?vec3(0.737,0.796,0.827):vec3(0.871,0.859,0.824);m=7.;}
 else if(t==5){vCC=vec3(.52,.51,.495);m=1.;ty=1.;}
 else{vCC=v<0.5000?vec3(0.796,0.749,0.682):vec3(0.839,0.812,0.765);m=h2<.45?3.:h2<.75?1.:4.;ty=4.;}
 vQ=vec4(L,ty+10.*m+((t==0||t==2)&&H>9.&&fract(h2*29.37)>.62?100.:0.),pt,h2);}
`;
const VTX=PALV+`attribute vec3 iPos,iDim,iMeta;attribute vec2 iRot,aK;varying float vT,vS,vR,vHt;varying vec2 vF;varying vec3 vWp;uniform sampler2D uMask;
vec3 rY(vec3 p){return vec3(iRot.x*p.x+iRot.y*p.z,p.y,-iRot.y*p.x+iRot.x*p.z);}
`;
const VBEG=`vec3 p=position;p.x=p.x*iDim.x+sign(position.x)*aK.y*.55;p.z=p.z*iDim.y+sign(position.z)*aK.y*.55;p.y=position.y*iDim.z+aK.x*min(iDim.y,16.)*.26-aK.y*.12;
vec3 transformed=rY(p)+iPos;`;
function bmat(kind,shadow){ // kind: inst | far | poly
  const m=shadow?new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}):new T.MeshLambertMaterial({color:0xffffff});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uNt:U.night,uMode:U.mode,uMask:U.mask,uW:U.wall,uF:U.uF});let v=s.vertexShader;
    if(kind!='poly'){
      const set=`vT=iMeta.x;vS=iMeta.y;vHt=iDim.z-iMeta.z;vR=normal.y>.3?(normal.y<.95?2.:1.):0.;{float LL=abs(normal.x)>.5?iDim.y:iDim.x;vF=vec2((abs(normal.x)>.5?p.z:p.x)+LL*.5,p.y-iMeta.z);if(vR>1.5)vF=vec2(p.x,p.z);vNw=rY(normal);pal(iMeta.x,iMeta.y,vHt,LL);}`;
      v=VTX+v.replace('#include <beginnormal_vertex>','vec3 objectNormal=rY(normal);').replace('#include <begin_vertex>',VBEG+(shadow?'':set)+(kind=='far'?`if(texture2D(uMask,(vec2(iPos.x,-iPos.z)-vec2(${X0}.,${Y0}.))/${N*CS}.).r>.5)transformed=vec3(0.,-9000.,0.);`:''));
    }else v=PALV+'attribute vec4 aF;attribute vec2 aH;varying float vT,vS,vR,vHt;varying vec2 vF;varying vec3 vWp;\n'+v.replace('#include <begin_vertex>','#include <begin_vertex>\nvF=aF.xy;vT=aF.z;vS=aF.w;vHt=aH.x;vR=normal.y>.5?1.:0.;vNw=normal;pal(aF.z,aF.w,aH.x,aH.y);');
    if(!shadow){v=v.replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader=FAC+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=facade();').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.62,.27)*gEm;')}
    s.vertexShader=v};
  m.customProgramCacheKey=()=>kind+shadow;return m}
const M={inst:bmat('inst'),far:bmat('far'),poly:bmat('poly'),instD:bmat('inst',1),farD:bmat('far',1)};
const kitMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
kitMat.onBeforeCompile=s=>{s.uniforms.uNt=U.night;s.vertexShader='varying vec3 vK,vKn;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvK=position;vKn=normal;');
  s.fragmentShader='uniform float uNt;varying vec3 vK,vKn;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  if(diffuseColor.b>diffuseColor.r*1.12&&abs(vKn.y)<.6){vec2 g=vec2(abs(vKn.x)>abs(vKn.z)?vK.z:vK.x,vK.y)/vec2(3.,4.2),a=fwidth(g),f=abs(fract(g)-.5);vec2 l=smoothstep(.5-.05-a,vec2(.5)-a*.2,f)*(1.-smoothstep(.25,.7,a));float id=fract(sin(dot(floor(g),vec2(12.99,78.23)))*43758.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.333))),.25)*(.92+.2*id*(1.-smoothstep(.3,1.,a.x)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.60,.63),max(l.x*.4,l.y*.7));}`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.8,.5)*uNt*.55;')};
// 道路：宽度内的标线由着色器画
const roadMat=new T.MeshLambertMaterial({side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6});
roadMat.onBeforeCompile=s=>{Object.assign(s.uniforms,{uL:U.lift,uNt:U.night,uMode:U.mode});
  s.vertexShader='attribute vec4 aR;attribute float aE;uniform float uL;varying vec4 vR;varying float vE;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vR=aR;vE=aE;if(aR.w<20.)transformed.y+=uL*(1.+(11.-aR.w)*.05);');
  s.fragmentShader='varying vec4 vR;varying float vE;uniform float uNt,uMode;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   float k=vR.w,x=vR.x,w=vR.z,d=vR.y;vec3 c=k>19.5?vec3(.56,.55,.52):k>8.5&&k<9.5?vec3(.27,.24,.21):k>7.5&&k<8.5?vec3(.33,.29,.215):k>6.5&&k<7.5?vec3(.42,.40,.35):vec3(.158,.156,.150)+.012*k;
   float f=fwidth(x),q=1.-smoothstep(.12,.5,f);
   if(k<5.5||(k>9.5&&k<10.5)){float m=0.;float ed=w*.5-.45;m=max(m,1.-smoothstep(.07,.07+f,abs(abs(x)-ed)));
     float ln=max(1.,floor((w-1.)/3.4+.3)),lw=(w-.9)/ln,u=(x+ed)/lw,ff=abs(fract(u+.5)-.5)*lw;float dash=step(fract(d/15.),.42);
     if(u>.3&&u<ln-.3)m=max(m,(1.-smoothstep(.06,.06+f,ff))*dash);
     vec3 mc=vec3(.80);if(k>2.5&&k<5.5&&abs(x)<1.){m=max(m*step(.5,abs(x)),1.-smoothstep(.07,.07+f,abs(abs(x)-.16)));mc=vec3(.60,.26,.026);}
     float en=k<1.5?1.:smoothstep(7.,9.,min(d,vE-d));if(k>4.5&&k<5.5)en*=.0;c=mix(c,mc,m*q*en*.85);}
   if(k>8.5&&k<9.5){float r=1.-smoothstep(.05,.05+f,abs(abs(x)-.72));float tie=step(fract(d/.6),.4)*step(abs(x),1.25)*(1.-smoothstep(.1,.4,fwidth(d)));c=mix(c,vec3(.42,.38,.33),tie);c=mix(c,vec3(.55),r*q);}
   if(uMode>.5)c=vec3(k>19.5?.62:.70);diffuseColor.rgb=c;`).replace('#include <emissivemap_fragment>','if(vR.w<5.5||(vR.w>9.5&&vR.w<11.))totalEmissiveRadiance+=vec3(1.,.68,.32)*uNt*.075;')};
// 屏幕宽度不变的线：区界、地铁、长城示意、选中的街道
function lineMat(color,w,op=1,dt=true){const m=new T.ShaderMaterial({transparent:true,depthTest:dt,depthWrite:false,uniforms:{uw:U.uw,c:{value:new T.Color(color)},k:{value:w},o:{value:op}},side:T.DoubleSide,
  vertexShader:'attribute vec2 aS;uniform float uw,k;varying float e;varying vec2 rg;void main(){rg=position.xz;vec3 p=position;p.xz+=aS*uw*k;p.y+=uw*1.2;e=0.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:RGF+'varying vec2 rg;uniform vec3 c;uniform float o;void main(){float k=rgK(rg);if(k>.99)discard;gl_FragColor=vec4(pow(c,vec3(1./2.2)),o*(1.-k));}'});return m}
function lineGeo(lines,h,step=0){const P=[],S=[],I=[];for(let L of lines){
    if(step){const o=[];for(let i=0;i<L.length-2;i+=2){const dx=L[i+2]-L[i],dy=L[i+3]-L[i+1],n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/step));for(let k=0;k<n;k++)o.push(L[i]+dx*k/n,L[i+1]+dy*k/n)}o.push(L[L.length-2],L[L.length-1]);L=o}
    const n=L.length/2;for(let i=0;i<n;i++){const a=Math.max(0,i-1)*2,b=Math.min(n-1,i+1)*2;let dx=L[b]-L[a],dy=L[b+1]-L[a+1],l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const x=L[i*2],y=L[i*2+1],z=h(x,y),q=P.length/3;P.push(x,z,-y,x,z,-y);S.push(-dy,-dx,dy,dx);if(i<n-1)I.push(q,q+1,q+2,q+1,q+3,q+2)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('aS',new T.Float32BufferAttribute(S,2));g.setIndex(I);return g}

/* ---------- 单体几何 ---------- */
// 配色种子：整数部分按 260 米街区，小数部分按每栋
const seed=(x,y,h)=>Math.floor(rnd(Math.round(x/260)*12.9+Math.round(y/260)*78.2)*997)+Math.min(.998,Math.round(h*1000)/1000);
function unit(gable){const P=[],Nn=[],K=[];const q=(a,b,c,d,n,k)=>{for(const v of[a,b,c,a,c,d]){P.push(v[0],v[1],v[2]);Nn.push(...n);K.push(v[3]||0,k)}},t=(a,b,c,n)=>{for(const v of[a,b,c]){P.push(v[0],v[1],v[2]);Nn.push(...n);K.push(v[3]||0,0)}};
  const A=.5;q([-A,0,A],[A,0,A],[A,1,A],[-A,1,A],[0,0,1],0);q([A,0,-A],[-A,0,-A],[-A,1,-A],[A,1,-A],[0,0,-1],0);q([A,0,A],[A,0,-A],[A,1,-A],[A,1,A],[1,0,0],0);q([-A,0,-A],[-A,0,A],[-A,1,A],[-A,1,-A],[-1,0,0],0);
  if(!gable)q([-A,1,A],[A,1,A],[A,1,-A],[-A,1,-A],[0,1,0],0);
  else{const y=.887,z=.462;q([-A,1,A],[A,1,A],[A,1,0,1],[-A,1,0,1],[0,y,z],1);q([A,1,-A],[-A,1,-A],[-A,1,0,1],[A,1,0,1],[0,y,-z],1);t([A,1,A],[A,1,-A],[A,1,0,1],[1,0,0]);t([-A,1,-A],[-A,1,A],[-A,1,0,1],[-1,0,0])}
  return{P:new T.Float32BufferAttribute(P,3),N:new T.Float32BufferAttribute(Nn,3),K:new T.Float32BufferAttribute(K,2),n:P.length/3}}
const UB=unit(0),UG=unit(1);
function instMesh(u,n,pos,dim,rot,meta,mat,dep){const g=new T.InstancedBufferGeometry();g.setAttribute('position',u.P);g.setAttribute('normal',u.N);g.setAttribute('aK',u.K);g.instanceCount=n;
  g.setAttribute('iPos',new T.InstancedBufferAttribute(pos,3));g.setAttribute('iDim',new T.InstancedBufferAttribute(dim,3));g.setAttribute('iRot',new T.InstancedBufferAttribute(rot,2));g.setAttribute('iMeta',new T.InstancedBufferAttribute(meta,3));
  const m=new T.Mesh(g,mat);m.customDepthMaterial=dep;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m}
const h8=v=>v<128?v*.5:64+(v-128)*2.5;

/* ---------- 分块 ---------- */
const MK=new T.DataTexture(new Uint8Array(N*N*64),N*4,N*4),CM=new T.DataTexture(new Uint8Array(N*N*4),N,N);U.mask.value=MK;U.cmask.value=CM;MK.needsUpdate=CM.needsUpdate=true;
const layers={bld:1,tree:1,road:1,sub:0,wall:1,dist:1,name:1,lm:1};
const G={ground:new T.Group(),bld:new T.Group(),road:new T.Group(),wall:new T.Group(),lm:new T.Group(),prop:new T.Group()};for(const k in G)sc.add(G[k]);
let kit={},far,lines,LM=[],props,overMat,dirty=2,shDirty=true,busy=0;const wake=(n=2)=>{dirty=Math.max(dirty,n)};
function gridGeo(n,w,hf,skirt){const P=new Float32Array((n*n+n*4)*3),uv=new Float32Array((n*n+n*4)*2),I=[];let q=0;
  const put=(i,j,dy)=>{const x=i/(n-1)*w,y=j/(n-1)*w;P.set([x,hf(i,j)-dy,-y],q*3);uv.set([i/(n-1),j/(n-1)],q*2);return q++};
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)put(i,j,0);
  for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;I.push(a,a+1,a+n,a+1,a+n+1,a+n)}
  const main=I.slice(),nm=q;if(skirt){const E=[k=>[k,0],k=>[n-1,k],k=>[n-1-k,n-1],k=>[0,n-1-k]];for(const f of E){let pt=-1,pb=-1;for(let k=0;k<n;k++){const[i,j]=f(k),t=j*n+i,b=put(i,j,skirt);if(k)I.push(pt,pb,t,t,pb,b);pt=t;pb=b}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P.subarray(0,q*3),3));g.setAttribute('uv',new T.BufferAttribute(uv.subarray(0,q*2),2));g.setIndex(main);g.computeVertexNormals();if(skirt){const A=g.attributes.normal;let e=nm;for(const f of[k=>[k,0],k=>[n-1,k],k=>[n-1-k,n-1],k=>[0,n-1-k]])for(let k=0;k<n;k++,e++){const[i,j]=f(k),t=j*n+i;A.setXYZ(e,A.getX(t),A.getY(t),A.getZ(t))}g.setIndex(I)}return g}
async function tex(blob){let t;try{const b=await createImageBitmap(blob,{imageOrientation:'flipY'});t=new T.Texture(b);t.flipY=false;t.userData={bmp:b}}catch(e){const im=new Image();im.src=URL.createObjectURL(blob);await im.decode();t=new T.Texture(im)}
  t.encoding=T.sRGBEncoding;t.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t}
// 楼间绿地：住宅和公共建筑周围按大兴区的做法铺草，平房片区不铺
function greens(c){const n=160,A=new Float32Array(n*n),B=new Float32Array(n*n),D=new Uint8Array(n*n*4);for(const poly of[0,1])for(let i=0,m=poly?c.np:c.nb;i<m;i++){const r=rec(c,i,poly),t=r.t&15,u=Math.min(n-1,(r.x-c.x0)/50|0),v=Math.min(n-1,(r.y-c.y0)/50|0),a=poly?Math.min(r.A,4000):r.w*r.l;(t<3||t==6||t==9?A:B)[v*n+u]+=t==5||t==7?a*3:a}
  for(let v=0;v<n;v++)for(let u=0;u<n;u++){let a=0,b=0;for(let q=-2;q<3;q++)for(let p=-2;p<3;p++){const x=u+p,y=v+q;if(x<0||y<0||x>=n||y>=n)continue;a+=A[y*n+x];b+=B[y*n+x]}D[(v*n+u)*4]=a<150?0:255*clamp((a-b*.8)/(a+b),0,1)}
  const t=new T.DataTexture(D,n,n);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t}
async function loadCell(c){c.st=1;busy++;try{
  const j=await fetch(`c/${c.k}.json`).then(r=>{if(!r.ok)throw Error('http '+r.status);return r.json()}),t=await tex(new Blob([bin(j.g)],{type:'image/webp'}));j.g=null; // g：地面贴图（webp，base64）
  if(c.st!=1){t.dispose();return}
  const d=new Int16Array(bin(j.d));c.dn=j.dn;c.dem=Float32Array.from(d,v=>v/8);c.j=j;c.tex=t;
  c.b=new Uint8Array(bin(j.b));c.p=new Uint8Array(bin(j.p));c.pv=new Int16Array(bin(j.pv));c.nb=c.b.length/12;c.np=c.p.length/12;c.dv=new DataView(c.b.buffer);c.dp=new DataView(c.p.buffer);
  c.po=new Uint32Array(c.np+1);for(let i=0;i<c.np;i++)c.po[i+1]=c.po[i]+c.dp.getUint16(i*12+4,1)*2;
  c.bs=[0];c.ps=[0];for(let i=0;i<16;i++){c.bs.push(c.bs[i]+j.bc[i]);c.ps.push(c.ps[i]+j.pc[i])}
  // 树木位图
  const r=new Uint8Array(bin(j.t)),tr=new Uint8Array(640000);{let q=0,p=0,v=0;while(p<r.length){let n=0,s=0,b;do{b=r[p++];n|=(b&127)<<s;s+=7}while(b&128);if(v)tr.fill(1,q,q+n);q+=n;v^=1}}for(const L of lines.walls.concat([lines.cl]))for(let i=0;i<L.length-2;i+=2){const n=Math.ceil(Math.hypot(L[i+2]-L[i],L[i+3]-L[i+1])/8);for(let k=0;k<=n;k++){const u=(lerp(L[i],L[i+2],k/n||0)-c.x0)/10|0,v=799-((lerp(L[i+1],L[i+3],k/n||0)-c.y0)/10|0);if(u>0&&u<799&&v>0&&v<799)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)tr[(v+a)*800+u+b]=0}}for(const l of LM)if(l.m&&l.k){const b=l.m.geometry.boundingBox,ex=(b.max.x-b.min.x)/2*l.s[0]+7,ey=(b.max.z-b.min.z)/2*l.s[2]+7,co=Math.cos(l.r*PI/180),si=Math.sin(l.r*PI/180),R=Math.hypot(ex,ey)/10+1|0,u0=(l.x-c.x0)/10,v0=799-(l.y-c.y0)/10;if(u0<-R||u0>800+R||v0<-R||v0>800+R)continue;for(let v=-R;v<=R;v++)for(let u=-R;u<=R;u++){const U_=u0+u|0,V_=v0+v|0,x=u*10,y=-v*10;if(U_>=0&&U_<800&&V_>=0&&V_<800&&Math.abs(x*co+y*si)<ex&&Math.abs(-x*si+y*co)<ey)tr[V_*800+U_]=0}}c.tree=tr;c.gm=greens(c);
  c.g=new T.Mesh(gridGeo(c.dn,CS,(a,b)=>c.dem[b*c.dn+a],60),groundMat(t,false,c.gm));c.g.position.set(c.x0,0,-c.y0);c.g.receiveShadow=true;G.ground.add(c.g);
  CM.image.data[(c.jx*N+c.i)*4]=255;CM.needsUpdate=true;c.sub=Array(16).fill(null);c.st=2;walls(c);placeLM(c);if(hl)hl.re=1;shDirty=true;wake(3)
 }catch(e){c.st=0;c.fail=(c.fail||0)+1;console.warn('cell',c.k,e&&e.message)}finally{busy--;stat()}}
function drop(o,p){if(!o)return;p.remove(o);o.geometry.dispose()}
function freeCell(c){c.st=0;if(!c.g)return;drop(c.g,G.ground);c.g.material.dispose();c.gm&&c.gm.dispose();c.tex.dispose();c.tex.userData.bmp&&c.tex.userData.bmp.close();for(let s=0;s<16;s++)freeSub(c,s);drop(c.road,G.road);drop(c.wall,G.wall);if(c.tw){G.wall.remove(c.tw);c.tw.dispose()}
  c.g=c.road=c.wall=c.tw=c.dem=c.j=c.b=c.p=c.pv=c.tree=c.tex=null;CM.image.data[(c.jx*N+c.i)*4]=0;CM.needsUpdate=true}
function mask(c,s,v){const x=c.i*4+(s&3),y=c.jx*4+(s>>2);MK.image.data[(y*N*4+x)*4]=v;MK.needsUpdate=true}
function rec(c,i,poly){const D=poly?c.dp:c.dv,o=i*12;return{x:c.x0+D.getUint16(o,1)/65535*CS,y:c.y0+D.getUint16(o+2,1)/65535*CS,w:D.getUint16(o+4,1)/10,l:D.getUint16(o+6,1)/10,n:D.getUint16(o+4,1),A:D.getUint16(o+6,1),a:D.getUint8(o+8)/256*PI,h:h8(D.getUint8(o+9)),t:D.getUint8(o+10),d:D.getUint8(o+11)}}
function buildSub(c,s){const o=c.sub[s]=[];const a=c.bs[s],b=c.bs[s+1],box=[],gab=[];
  for(let i=a;i<b;i++){const r=rec(c,i),t=r.t&15;(((t==1||t==5||t==7)&&r.l<20)?gab:box).push([r,i])}
  for(const[L,u]of[[box,UB],[gab,UG]]){const n=L.length;if(!n)continue;const p=new Float32Array(n*3),d=new Float32Array(n*3),q=new Float32Array(n*2),m=new Float32Array(n*3);
    L.forEach(([r,i],k)=>{const cs=Math.cos(r.a),sn=Math.sin(r.a),z=hCell(c,r.x,r.y),hx=r.w/2,hy=r.l/2;let lo=z;for(const[e,f]of[[hx,hy],[-hx,hy],[hx,-hy],[-hx,-hy]])lo=Math.min(lo,hCell(c,r.x+e*cs-f*sn,r.y+e*sn+f*cs));lo-=.4;
      p.set([r.x,lo,-r.y],k*3);d.set([r.w,r.l,z+r.h-lo],k*3);q.set([cs,sn],k*2);m.set([r.t&15,seed(r.x,r.y,rnd(i*1.7+c.i*31+c.jx*57)),z-lo],k*3)});
    const e=instMesh(u,n,p,d,q,m,M.inst,M.instD);G.bld.add(e);o.push(e)}
  const P=[],Nn=[],F=[],H=[];
  for(let i=c.ps[s];i<c.ps[s+1];i++){const r=rec(c,i,1),V=c.pv,k=c.po[i],n=r.n,z=hCell(c,r.x,r.y),sd=seed(r.x,r.y,rnd(i*2.3+c.i*17+c.jx*91)),pts=[];let lo=z;
    for(let e=0;e<n;e++){const x=r.x+V[k+e*2]/10,y=r.y+V[k+e*2+1]/10;pts.push(new T.Vector2(x,y));lo=Math.min(lo,hCell(c,x,y))}lo-=.4;
    const top=z+r.h,t=r.t&15;let run=0,per=0;const lens=pts.map((A,e)=>{const B=pts[(e+1)%n],l=Math.hypot(B.x-A.x,B.y-A.y);per+=l;return l}),curved=lens.filter(l=>l<4).length>n*.6&&per>14; // 弧形外墙按整圈排窗
    for(let e=0;e<n;e++){const A=pts[e],B=pts[(e+1)%n],dx=B.x-A.x,dy=B.y-A.y,l=Math.hypot(dx,dy);if(l<.05)continue;const nx=dy/l,nz=dx/l;
      for(const[v,y,f]of[[A,lo,0],[B,lo,l],[B,top,l],[A,lo,0],[B,top,l],[A,top,0]]){P.push(v.x-c.x0,y,-(v.y-c.y0));Nn.push(nx,0,nz);F.push(curved?run+f:f,y-z,t,sd);H.push(r.h,curved?per:l)}run+=l}
    let tri;try{tri=T.ShapeUtils.triangulateShape(pts,[])}catch(e){tri=[]}
    for(const f of tri)for(const e of f){P.push(pts[e].x-c.x0,top,-(pts[e].y-c.y0));Nn.push(0,1,0);F.push(0,r.h,t,sd);H.push(r.h,0)}}
  if(P.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('aF',new T.Float32BufferAttribute(F,4));g.setAttribute('aH',new T.Float32BufferAttribute(H,2));
    const e=new T.Mesh(g,M.poly);e.position.set(c.x0,0,-c.y0);e.castShadow=e.receiveShadow=true;G.bld.add(e);o.push(e)}
  mask(c,s,255);shDirty=true;wake()}
function freeSub(c,s){const o=c.sub&&c.sub[s];if(!o)return;for(const m of o){G.bld.remove(m);m.geometry.dispose()}c.sub[s]=null;mask(c,s,0)}
// 道路带状网格；高架段带桥身和桥墩
function ribbon(out,L,Z,k,w,h,step,deck){const n=L.length/2;let X=[],Y=[],O=[];
  for(let i=0;i<n;i++){if(i){const dx=L[i*2]-L[i*2-2],dy=L[i*2+1]-L[i*2-1],m=Math.floor(Math.hypot(dx,dy)/step);for(let e=1;e<=m;e++){const f=e/(m+1);X.push(L[i*2-2]+dx*f);Y.push(L[i*2-1]+dy*f);O.push(lerp(Z[i-1],Z[i],f))}}X.push(L[i*2]);Y.push(L[i*2+1]);O.push(Z[i])}
  const m=X.length,D=[0];for(let i=1;i<m;i++)D.push(D[i-1]+Math.hypot(X[i]-X[i-1],Y[i]-Y[i-1]));const len=D[m-1],E=[];let pier=12;
  for(let i=0;i<m;i++){const a=Math.max(0,i-1),b=Math.min(m-1,i+1);let ux=X[b]-X[a],uy=Y[b]-Y[a],l=Math.hypot(ux,uy)||1;ux/=l;uy/=l;let e=w/2;if(i&&i<m-1){const px=X[i]-X[i-1],py=Y[i]-Y[i-1],q=Math.hypot(px,py)||1;e/=Math.max(.6,(px*ux+py*uy)/q)}
    const g=h(X[i],Y[i]),lx=X[i]-uy*e,ly=Y[i]+ux*e,rx=X[i]+uy*e,ry=Y[i]-ux*e;const hl=O[i]>.3?g:Math.max(h(lx,ly),g-1),hr=O[i]>.3?g:Math.max(h(rx,ry),g-1);E.push([lx,ly,hl+O[i],rx,ry,hr+O[i],g])}
  const q0=out.P.length/3;for(let i=0;i<m;i++){const e=E[i];out.P.push(e[0]-out.x,e[2],-(e[1]-out.y),e[3]-out.x,e[5],-(e[4]-out.y));out.N.push(0,1,0,0,1,0);out.R.push(-w/2,D[i],w,k,w/2,D[i],w,k);out.E.push(len,len);if(i<m-1){const q=q0+i*2;out.I.push(q,q+1,q+2,q+1,q+3,q+2)}}
  if(deck&&k<11)for(let i=0;i<m-1;i++){if(O[i]<1&&O[i+1]<1)continue;for(const s of[0,3]){const A=E[i],B=E[i+1],b1=O[i]>3.6?A[2]-1.3:A[6]-1,b2=O[i+1]>3.6?B[2]-1.3:B[6]-1,dx=B[s]-A[s],dy=B[s+1]-A[s+1],l=Math.hypot(dx,dy)||1,sg=s?1:-1,q=out.P.length/3,t1=A[s+2]+(k<7?.9:.2),t2=B[s+2]+(k<7?.9:.2);
        out.P.push(A[s]-out.x,b1,-(A[s+1]-out.y),B[s]-out.x,b2,-(B[s+1]-out.y),B[s]-out.x,t2,-(B[s+1]-out.y),A[s]-out.x,t1,-(A[s+1]-out.y));for(let z=0;z<4;z++){out.N.push(sg*dy/l,0,sg*dx/l);out.R.push(0,0,1,20);out.E.push(1)}out.I.push(q,q+1,q+2,q,q+2,q+3)}
      if(O[i]>3.6&&O[i+1]>3.6){const A=E[i],B=E[i+1],q=out.P.length/3;out.P.push(A[0]-out.x,A[2]-1.3,-(A[1]-out.y),A[3]-out.x,A[5]-1.3,-(A[4]-out.y),B[0]-out.x,B[2]-1.3,-(B[1]-out.y),B[3]-out.x,B[5]-1.3,-(B[4]-out.y));for(let z=0;z<4;z++){out.N.push(0,-1,0);out.R.push(0,0,1,20);out.E.push(1)}out.I.push(q,q+2,q+1,q+1,q+2,q+3);
        while(pier<D[i+1]){if(pier>=D[i]){const f=(pier-D[i])/(D[i+1]-D[i]||1);out.pier.push([lerp(X[i],X[i+1],f),lerp(Y[i],Y[i+1],f),lerp(O[i],O[i+1],f)-1.3,Math.atan2(Y[i+1]-Y[i],X[i+1]-X[i]),w])}pier+=30}}else pier=D[i+1]+6}}
const newOut=(x,y)=>({P:[],N:[],R:[],E:[],I:[],x,y,pier:[]});
function outGeo(o){for(const[x,y,h,a,w]of o.pier){if(h<2)continue;const g=(cells.get(key(x,y))||{}).dem?hAt(x,y):hBase(x,y),cs=Math.cos(a),sn=Math.sin(a),e=.7,f=Math.min(w*.32,3);const C=[[e,f],[-e,f],[-e,-f],[e,-f]].map(([p,q])=>[x+p*cs-q*sn-o.x,-(y+p*sn+q*cs-o.y)]);for(let i=0;i<4;i++){const A=C[i],B=C[(i+1)%4],q=o.P.length/3,nx=(A[0]+B[0])/2-(x-o.x),nz=(A[1]+B[1])/2+(y-o.y),l=Math.hypot(nx,nz)||1;o.P.push(A[0],g-1,A[1],B[0],g-1,B[1],B[0],g+h,B[1],A[0],g+h,A[1]);for(let z=0;z<4;z++){o.N.push(nx/l,0,nz/l);o.R.push(0,0,1,20);o.E.push(1)}o.I.push(q,q+1,q+2,q,q+2,q+3)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(o.N,3));g.setAttribute('aR',new T.Float32BufferAttribute(o.R,4));g.setAttribute('aE',new T.Float32BufferAttribute(o.E,1));g.setIndex(o.I);return g}
function roadData(c){if(c.rd)return c.rd;const j=c.j,h=new Uint16Array(bin(j.r)),p=new Uint16Array(bin(j.rp)),z=new Uint8Array(bin(j.rz)),R=[];let q=0;for(let i=0;i<h.length;i+=4){const n=h[i+2],L=new Float64Array(n*2),Z=new Float32Array(n);for(let e=0;e<n;e++){L[e*2]=c.x0+p[(q+e)*2]/65535*CS;L[e*2+1]=c.y0+p[(q+e)*2+1]/65535*CS;Z[e]=z[q+e]/10}q+=n;R.push({k:h[i],w:h[i+1]/5,L,Z,n:h[i+3]?j.rn[h[i+3]-1]:''})}return c.rd=R}
function buildRoads(c){const o=newOut(c.x0,c.y0),flat=cellInfo.get(c.k)[3],h=(x,y)=>hCell(c,x,y);for(const r of roadData(c))ribbon(o,r.L,r.Z,r.k,r.w,h,flat?90:22,1);
  if(!o.P.length)return c.road=null,c.rdone=1;c.road=new T.Mesh(outGeo(o),roadMat);c.road.position.set(c.x0,0,-c.y0);c.road.receiveShadow=true;c.road.castShadow=true;G.road.add(c.road);c.rdone=1;shDirty=true;wake()}
// 城墙与长城
function walls(c){if(!lines)return;const P=[],Nn=[],C=[],I=[];
  for(const L of lines.walls){for(let i=0;i<L.length-2;i+=2){const x=(L[i]+L[i+2])/2,y=(L[i+1]+L[i+3])/2;if(x<c.x0||x>=c.x0+CS||y<c.y0||y>=c.y0+CS)continue;
      const W=2,Hh=1.6,col=[.42,.34,.24]; // 遗址墙基，做低矮示意
      const dx=L[i+2]-L[i],dy=L[i+3]-L[i+1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,a=[L[i]-ux*W*.4,L[i+1]-uy*W*.4],b=[L[i+2]+ux*W*.4,L[i+3]+uy*W*.4],ha=hAt(...a),hb=hAt(...b),qd=(p,q,r,s,n)=>{const k=P.length/3;P.push(...p,...q,...r,...s);for(let z=0;z<4;z++){Nn.push(...n);C.push(...col)}I.push(k,k+1,k+2,k,k+2,k+3)},v=(p,s,h)=>[p[0]-uy*W*s-c.x0,h,-(p[1]+ux*W*s-c.y0)];
      for(const s of[1,-1]){const n=[-uy*s,0,-ux*s];qd(v(a,s,ha-4),v(b,s,hb-4),v(b,s,hb+Hh+1.3),v(a,s,ha+Hh+1.3),n);qd(v(b,s*.78,hb+Hh),v(a,s*.78,ha+Hh),v(a,s*.78,ha+Hh+1.3),v(b,s*.78,hb+Hh+1.3),[-n[0],0,-n[2]])}
      qd(v(a,1,ha+Hh),v(b,1,hb+Hh),v(b,-1,hb+Hh),v(a,-1,ha+Hh),[0,1,0])}}
  if(P.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);c.wall=new T.Mesh(g,kitMat);c.wall.position.set(c.x0,0,-c.y0);c.wall.castShadow=c.wall.receiveShadow=true;G.wall.add(c.wall)}
  const tw=lines.towers.filter(t=>t[0]>=c.x0&&t[0]<c.x0+CS&&t[1]>=c.y0&&t[1]<c.y0+CS&&hBase(t[0],t[1])>90);if(tw.length&&kit.walltower){const m=new T.InstancedMesh(kitGeo('walltower'),kitMat,tw.length),o=new T.Object3D();tw.forEach((t,i)=>{o.position.set(t[0],hAt(t[0],t[1])+3.4,-t[1]);o.rotation.y=t[2];o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;G.wall.add(c.tw=m)}}

// 明城墙：按实际轮廓挤出的整圈墙体，带垛口和门洞
function cityWall(){const u=new Uint8Array(bin(lines.cw.v)),D=new DataView(u.buffer),n=lines.cw.n,P=new Float32Array(n*3),Q=new Float32Array(n*3),K=new Float32Array(n);
  for(let i=0;i<n;i++){const o=i*10,x=D.getInt16(o,1)/10,y=D.getInt16(o+2,1)/10,z=D.getInt16(o+4,1)/100;P[i*3]=x;P[i*3+1]=hBase(x,y)+z;P[i*3+2]=-y;Q[i*3]=D.getInt8(o+6)/127;Q[i*3+1]=D.getInt8(o+8)/127;Q[i*3+2]=-D.getInt8(o+7)/127;K[i]=z}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,3));g.setAttribute('aZ',new T.BufferAttribute(K,1));
  const m=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uNt=U.night;s.uniforms.uMode=U.mode;s.uniforms.uP={value:cam.position};s.vertexShader='attribute float aZ;varying float vZ;varying vec3 vQ,vM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvZ=aZ;vQ=position;vM=normal;');
    s.fragmentShader='varying float vZ;varying vec3 vQ,vM;uniform vec3 uP;uniform float uNt,uMode;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`vec3 c=pow(vec3(134.,130.,124.)/255.,vec3(2.2));float d=length(uP-vQ),nr=1.-smoothstep(60.,260.,d);
      if(abs(vM.y)<.5){float u=abs(vM.x)>abs(vM.z)?vQ.z:vQ.x;vec2 b=vec2(u/.46,vZ/.13);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);float j=max(step(.94,f.x),step(.86,f.y));c*=mix(1.,1.-.28*j,nr);c*=.86+.26*ns(vec2(u*.11,vZ*.35));c*=mix(.72,1.,smoothstep(-1.,5.,vZ));}
      else{vec2 f=fract(vQ.xz/.5);c*=1.12*mix(1.,1.-.2*max(step(.93,f.x),step(.93,f.y)),nr)*(.92+.14*ns(vQ.xz*.3));}
      if(uMode>.5)c=vec3(.7);diffuseColor.rgb=c;`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.62,.24)*uNt*(abs(vM.y)<.5?.10+.34*smoothstep(7.,13.,vZ):.05);')};
  const e=new T.Mesh(g,m);e.castShadow=e.receiveShadow=true;G.wall.add(e)}

/* ---------- 地标 ---------- */
function kitGeo(k){const o=kit[k];if(o.g)return o.g;const p=new Int16Array(bin(o.p)),c=new Uint8Array(bin(o.c)),n=p.length/3,P=new Float32Array(n*3),C=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=p[i]*o.s;for(let i=0;i<n;i++)for(let e=0;e<3;e++)C[i*3+e]=Math.pow(c[(i/3|0)*3+e]/255,2.2);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();
  // 曲面平滑：同一位置且夹角小的面合并法线
  const N0=g.attributes.normal.array,mp=new Map();for(let i=0;i<n;i++){const k=p[i*3]+','+p[i*3+1]+','+p[i*3+2];(mp.get(k)||mp.set(k,[]).get(k)).push(i)}const N1=new Float32Array(N0.length);for(const L of mp.values())for(const a of L){let x=0,y=0,z=0;for(const b of L){const d=N0[a*3]*N0[b*3]+N0[a*3+1]*N0[b*3+1]+N0[a*3+2]*N0[b*3+2];if(d>.86){x+=N0[b*3];y+=N0[b*3+1];z+=N0[b*3+2]}}const l=Math.hypot(x,y,z)||1;N1.set([x/l,y/l,z/l],a*3)}g.setAttribute('normal',new T.BufferAttribute(N1,3));return o.g=g}
function placeLM(c){for(const l of LM)if(l.m&&(!c||l.x>=c.x0&&l.x<c.x0+CS&&l.y>=c.y0&&l.y<c.y0+CS))l.m.position.y=hAt(l.x,l.y)}
function initLM(){for(const l of LM){if(!l.k||!kit[l.k])continue;const m=new T.Mesh(kitGeo(l.k),kitMat);m.position.set(l.x,0,-l.y);m.rotation.y=l.r*PI/180;m.scale.set(...l.s);m.castShadow=m.receiveShadow=true;l.m=m;l.ht=m.geometry.boundingBox?0:(m.geometry.computeBoundingBox(),m.geometry.boundingBox.max.y)*l.s[1];l.ht=m.geometry.boundingBox.max.y*l.s[1];G.lm.add(m)}placeLM()}

/* ---------- 树、车、灯 ---------- */
// 树：近处用大兴区的五种树形，远处用同一批树拍成的贴片
const TI2=[[.95,1,.8],[1.02,1.05,.82],[.8,.95,.9],[1.1,1.1,.75],[1.35,1.12,.55]],SE={k:TI2.map(()=>[1,1,1])},SPW=[.36,.60,.68,.76,1],IM={},trees=new T.Group();sc.add(trees);
function season(n,sm){const lf=sm(78,115,n)*(1-sm(305,335,n)),au=sm(278,303,n)*(1-sm(330,345,n)),sp=sm(78,100,n)*(1-sm(105,140,n)),wi=1-lf,mix3=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t),W=[.86,.6,.62];U.leaf.value=.4+.6*lf;SE.k=TI2.map((_,k)=>k==2?[1,1-.1*wi,1]:mix3(mix3(mix3([1,1,1],[1.16,1.12,.8],sp),k==4?[1.9,1.25,.3]:k==0?[1.55,.98,.42]:[1.7,1.08,.4],au),W,wi*(1-au)));tk=''}
// 行道树的位置：沿主要道路两侧等距，避开其他车道和房屋
function roadHash(c){if(c.rh)return c.rh;const H=new Map();for(const r of roadData(c)){if(r.k>5&&r.k!=10)continue;for(let i=0;i<r.Z.length-1;i++){const s=[r.L[i*2],r.L[i*2+1],r.L[i*2+2],r.L[i*2+3],r],l=Math.hypot(s[2]-s[0],s[3]-s[1]),n=Math.ceil(l/30)||1;let lk;for(let k=0;k<=n;k++){const q=Math.round((s[0]+(s[2]-s[0])*k/n)/40)+'_'+Math.round((s[1]+(s[3]-s[1])*k/n)/40);if(q==lk)continue;lk=q;(H.get(q)||H.set(q,[]).get(q)).push(s)}}}return c.rh=H}
function onRoad(H,x,y,self){const u=Math.round(x/40),v=Math.round(y/40);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const L=H.get((u+a)+'_'+(v+b));if(L)for(const s of L){if(s[4]==self)continue;const dx=s[2]-s[0],dy=s[3]-s[1],t=clamp(((x-s[0])*dx+(y-s[1])*dy)/(dx*dx+dy*dy||1),0,1);if(Math.hypot(s[0]+dx*t-x,s[1]+dy*t-y)<s[4].w/2+1.6)return true}}return false}
function initTrees(){const thin=(m,c,nb)=>{const kp=c>100?'vUv.x<.505||vUv.y>.5':'vUv.y>.3';m.customProgramCacheKey=()=>'th'+c+nb;m.onBeforeCompile=s=>{if(nb)DX.noBack(s);s.uniforms.uL=U.leaf;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uL;').replace('#include <map_fragment>',`#include <map_fragment>\n{vec2 lq=floor(vUv*${c.toFixed(1)});if(fract(sin(dot(lq,vec2(12.99,78.23)))*43758.5)>uL&&(${kp}))discard;}`)};return m};
  const lm=()=>new T.MeshLambertMaterial({map:DX.atlas,alphaTest:.42,side:T.DoubleSide,vertexColors:true}),dm=()=>new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:DX.atlas,alphaTest:.42,side:T.DoubleSide}),leaf=lm();leaf.onBeforeCompile=DX.noBack;leaf.customProgramCacheKey=()=>'leaf';const leafT=thin(lm(),190,true),leafD=dm(),leafDT=thin(dm(),190,false);
  const add=(n,g,m,cap,sh,d)=>{const i=new T.InstancedMesh(g,m,cap);i.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);i.count=0;i.frustumCulled=false;i.castShadow=sh;i.receiveShadow=true;if(d)i.customDepthMaterial=d;i.cap=cap;IM[n]=i;trees.add(i)};
  DX.PL.forEach((g,k)=>{if(k&&SPW[k]==SPW[k-1])return;add('t'+k,g,k==2?leaf:leafT,touch?200:900,true,k==2?leafD:leafDT);const[a,b]=DX.impostor(g,DX.TRW[k],DX.TRH[k]),M=t=>{const m=new T.MeshLambertMaterial({map:t,alphaTest:.4,side:T.DoubleSide});if(k==2){m.onBeforeCompile=DX.noBack;m.customProgramCacheKey=()=>'fn'}else thin(m,90,true);return m},cap=Math.round(Q.trees*(k==0||k==1||k==4?.5:.2));add('f'+k,DX.quad(DX.TRW[k],DX.TRH[k]),M(a),cap,false);add('g'+k,DX.quad(DX.TRW[k],DX.TRH[k]*.62,1),M(b),cap,false)})}
let tk='';const _m=new T.Matrix4(),_q=new T.Quaternion(),_p=new T.Vector3(),_s=new T.Vector3(),_c=new T.Color(),UP=new T.Vector3(0,1,0);
function plant(){const alt=camAlt();if(!layers.tree||S.dist>5200&&S.mode!='walk'&&S.mode!='fly'||alt>3800){if(tk){for(const k in IM)IM[k].count=0;tk='';wake()}return}
  const e=S.mode=='orbit'?S.dist:Math.max(120,alt*1.5),st=e<650?1:e<1500?2:e<2800?3:5,g=10*st,R=Math.min(g*78*(touch?.6:1),e<650?760:4000),cx=focus.x,cy=focus.y,ex=cam.position.x,ey=-cam.position.z,top=S.mode=='orbit'?S.p>24:S.mode=='fly',RT=st>1?0:touch?70:S.mode=='walk'?95:150,mv=st>1?R*.22:45,k=[st,top,Math.round(cx/mv),Math.round(cy/mv),RT?Math.round(ex/60)+'/'+Math.round(ey/60):0,[...cells.values()].filter(c=>c.st==2).length].join();if(k==tk)return;tk=k;let n=0;const cnt={};
  const put=(nm,x,z,y,ry,sx,sy,col)=>{const m=IM[nm],i=cnt[nm]||0;if(!m||i>=m.cap)return false;cnt[nm]=i+1;_q.setFromAxisAngle(UP,ry);_m.compose(_p.set(x,z,-y),_q,_s.set(sx,sy,sx));m.setMatrixAt(i,_m);m.instanceColor.setXYZ(i,col[0],col[1],col[2]);return true};
  const i0=Math.floor((cx-R)/g),i1=(cx+R)/g,j0=Math.floor((cy-R)/g),j1=(cy+R)/g;
  for(let j=j0;j<j1&&n<Q.trees;j++)for(let i=i0;i<i1&&n<Q.trees;i++){const a=rnd(i*3.1+j*17.7+st),b=rnd(i*7.7+j*5.3+st);const x=(i+.15+a*.7)*g,y=(j+.15+b*.7)*g;if((x-cx)**2+(y-cy)**2>R*R)continue;const c=cells.get(key(x,y));if(!c||c.st!=2)continue;
      const u=(x-c.x0)/10|0,v=799-((y-c.y0)/10|0);if(!c.tree[v*800+u])continue;const f=rnd(i+j*91.7),h=(5.5+f*6.5)*(1+(st-1)*.55),z=hCell(c,x,y)-.15;
      // 同一片林地以一种树为主
      const w=rnd(Math.round(x/140)*3.7+Math.round(y/140)*9.1)*.72+a*.28;let q=0;while(q<4&&w>SPW[q])q++;const s=h/DX.TRH[q]*(q==1?1.25:1),jt=.82+.36*b,col=TI2[q].map((t,m)=>t*SE.k[q][m]*jt*(m?1:.9+.25*f)),ry=f*6.28;n++;
      if(RT&&(x-ex)**2+(y-ey)**2<RT*RT*(S.mode=='orbit'?4:1)&&put('t'+q,x,z,y,ry,s,s,col))continue;put('f'+q,x,z,y,ry,s*1.1,s*1.05,col);if(top)put('g'+q,x,z,y,ry,s*1.1,s,col)}
  if(st<3){const sp=st>1?20:9.5,RR=Math.min(R,st>1?1300:620);for(const c of cells.values()){if(c.st!=2||cx<c.x0-RR||cx>c.x0+CS+RR||cy<c.y0-RR||cy>c.y0+CS+RR)continue;const H=roadHash(c);
      for(const r of roadData(c)){if(r.k<2||r.k>5||r.w<6)continue;const m=r.Z.length;let len=0;for(let i=1;i<m;i++)len+=Math.hypot(r.L[i*2]-r.L[i*2-2],r.L[i*2+1]-r.L[i*2-1]);if(len<34)continue;let d=0,q=13;const kd=rnd(len+r.w)<.6?0:rnd(len*1.7)<.5?4:1;
        for(let i=0;i<m-1;i++){const x=r.L[i*2],y=r.L[i*2+1],dx=r.L[i*2+2]-x,dy=r.L[i*2+3]-y,l=Math.hypot(dx,dy)||1;for(;q<d+l;q+=sp){if(q>len-13)break;const f=(q-d)/l,px=x+dx*f,py=y+dy*f;if((px-cx)**2+(py-cy)**2>RR*RR||lerp(r.Z[i],r.Z[i+1],f)>.2)continue;
            for(const sd of[1,-1]){const o=r.w/2+2.3,tx=px-dy/l*o*sd,ty=py+dx/l*o*sd;if(tx<c.x0||ty<c.y0||tx>=c.x0+CS||ty>=c.y0+CS||onRoad(H,tx,ty,r)||st<2&&inside(tx,ty))continue;const f=rnd(tx*.31+ty*.77),h=(6.2+f*2.6)*(st>1?1.25:1),z=hCell(c,tx,ty)-.1,s=h/DX.TRH[kd]*(kd==1?1.2:1),jt=.84+.3*f,col=TI2[kd].map((t,e)=>t*SE.k[kd][e]*jt),ry=f*6.28;
              if(RT&&(tx-ex)**2+(ty-ey)**2<RT*RT*(S.mode=='orbit'?4:1)&&put('t'+kd,tx,z,ty,ry,s,s,col))continue;put('f'+kd,tx,z,ty,ry,s*1.1,s*1.05,col);if(top)put('g'+kd,tx,z,ty,ry,s*1.1,s,col)}}d+=l}}}}
  for(const k in IM){const m=IM[k];m.count=cnt[k]||0;m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}shDirty=true;wake()}
let cars,lamps,pk='';
function street(){if(!props)return;const near=layers.road&&camAlt()<330&&(S.mode!='orbit'||S.dist<620);if(!near){if(cars&&cars.visible){cars.visible=lamps.visible=false;pk='';wake()}return}
  if(!cars){const mk=(k,n)=>{const[a,b,c]=props[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('normal',new T.Float32BufferAttribute(b,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:true}),n);m.frustumCulled=false;m.castShadow=true;G.prop.add(m);return m};cars=mk('car',900);lamps=mk('lamp',900);cars.setColorAt(0,new T.Color(1,1,1))}
  const cx=focus.x,cy=focus.y,k=Math.round(cx/110)+'_'+Math.round(cy/110)+[...cells.values()].filter(c=>c.st==2).length;if(k==pk)return;pk=k;let a=0,b=0;const CC=['#e9e9e6','#1e2022','#8f9396','#c9cbcb','#7c1f1c','#27405f'].map(h=>{const c=DX.lc(h);return[c.r,c.g,c.b]});
  for(const c of cells.values()){if(c.st!=2||cx<c.x0-450||cx>c.x0+CS+450||cy<c.y0-450||cy>c.y0+CS+450)continue;for(const r of roadData(c)){if(r.k>6&&r.k!=10)continue;let q=6;for(let i=0;i<r.L.length/2-1;i++){const x=r.L[i*2],y=r.L[i*2+1],dx=r.L[i*2+2]-x,dy=r.L[i*2+3]-y,l=Math.hypot(dx,dy);if((x-cx)**2+(y-cy)**2>(450+l)**2)continue;
        for(;q<l;q+=17){const f=q/l,px=x+dx*f,py=y+dy*f;if((px-cx)**2+(py-cy)**2>202500)continue;const s=rnd(px*.13+py*.71),z=hCell(c,px,py)+lerp(r.Z[i],r.Z[i+1],f)+U.lift.value*1.4,ang=Math.atan2(dy,dx),sd=s<.5?1:-1;
          if(rnd(px+py)<(r.k<4?.62:.3)&&a<900){const off=sd*(r.k<3?(rnd(q+px)-.5)*r.w*.55*sd:r.w*(r.k<5?.23:.3));_m.compose(_p.set(px-Math.sin(ang)*off,z,-(py+Math.cos(ang)*off)),_q.setFromAxisAngle(UP,ang+(sd>0&&r.k>2?PI:0)),_s.set(1,1,1));cars.setMatrixAt(a,_m);cars.setColorAt(a++,_c.setRGB(...CC[s*17%6|0]))}
          if((q/17|0)%2==0&&r.k<6&&b<900){const o2=sd*(r.w/2+1);_m.compose(_p.set(px-Math.sin(ang)*o2,z-.1,-(py+Math.cos(ang)*o2)),_q.setFromAxisAngle(UP,ang+(sd>0?0:PI)),_s.set(1,1,1));lamps.setMatrixAt(b++,_m)}}
        q-=l}}}
  cars.count=a;lamps.count=b;cars.visible=lamps.visible=true;cars.instanceMatrix.needsUpdate=lamps.instanceMatrix.needsUpdate=true;cars.instanceColor.needsUpdate=true;shDirty=true;wake()}

/* ---------- 相机 ---------- */
const S={mode:'orbit',x:0,y:20000,dist:235000,yaw:0,p:52,ex:0,ey:0,ez:0,lp:0},focus={x:0,y:0};let fly=null;
const D2=PI/180,camAlt=()=>cam.position.y-hAt(cam.position.x,-cam.position.z);
function placeCam(){
  if(S.mode=='orbit'){S.x=clamp(S.x,X0+3000,X0+N*CS-3000);S.y=clamp(S.y,Y0+3000,Y0+N*CS-3000);S.dist=clamp(S.dist,14,540000);S.p=clamp(S.p,4,89);const h=hAt(S.x,S.y)+Math.min(S.lh||0,S.dist*.4),a=S.yaw*D2,b=S.p*D2,r=S.dist*Math.cos(b);
    // yaw=0 时朝北看
    let ex=S.x-Math.sin(a)*r,ey=S.y-Math.cos(a)*r,ez=h+S.dist*Math.sin(b);ez=Math.max(ez,hAt(ex,ey)+Math.max(1.6,S.dist*.012));cam.position.set(ex,ez,-ey);cam.lookAt(S.x,h,-S.y);focus.x=S.x;focus.y=S.y}
  else{if(S.mode=='walk')S.ez=hAt(S.ex,S.ey)+1.7;else S.ez=clamp(S.ez,hAt(S.ex,S.ey)+3,60000);S.lp=clamp(S.lp,-85,85);const a=S.yaw*D2,b=S.lp*D2;cam.position.set(S.ex,S.ez,-S.ey);cam.lookAt(S.ex+Math.sin(a)*Math.cos(b),S.ez+Math.sin(b),-(S.ey+Math.cos(a)*Math.cos(b)));const f=S.mode=='walk'?150:Math.min(1500,camAlt()*1.4);focus.x=S.ex+Math.sin(a)*f;focus.y=S.ey+Math.cos(a)*f}
  const alt=Math.max(1.5,camAlt()),d=S.mode=='orbit'?S.dist:alt*3;cam.near=clamp(Math.min(alt*.3,d*.05),.25,4000);cam.far=S.mode=='walk'?60000:Math.max(90000,d*3+260000*Math.min(1,alt/3000));{// 画面中心避开左右面板
    const cw=e=>!e.hidden&&e.offsetWidth&&!e.classList.contains('mv')&&!e.classList.contains('cl')?e.offsetWidth+12:0,lw=small||document.body.classList.contains('bare')?0:(innerWidth<1181?96:196)+((window.CUI?CUI.width():0)||cw($('p'))||cw($('t'))),rw=small||S.mode=='fly'||document.body.classList.contains('bare')?0:cw($('n')),tx=S.mode=='walk'?0:Math.round((rw-lw)/2),ch=$('cap').offsetHeight||(small?$('i').offsetHeight:0),ty=S.mode=='orbit'?Math.round(ch*.5):0,e=(p,q)=>Math.abs(q-p)<3?q:p+Math.round((q-p)*.25)||q;if(tx!=offx||ty!=off){offx=e(offx,tx);off=e(off,ty);wake()}if(off||offx)cam.setViewOffset(innerWidth,innerHeight,offx,off,innerWidth,innerHeight);else cam.clearViewOffset()}
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  sky.position.copy(cam.position);U.lift.value=clamp(alt*.0011,.06,14);U.uw.value=(S.mode=='orbit'?S.dist:alt*3)*.0011;
  sc.fog.density=.62/Math.max(26000,alt*9+d*3);
  // 阴影只覆盖镜头附近
  const r=clamp((S.mode=='orbit'?S.dist*.85:Math.max(170,alt*2.2)),90,4200),sh=r<4100&&sunE>1.5;if(sun.castShadow!=sh){sun.castShadow=sh;shDirty=true}
  const st=r/14,fx=Math.round(focus.x/st)*st,fy=Math.round(focus.y/st)*st,k=[fx,fy,r.toFixed(0)].join();if(k!=shK){shK=k;const o=sun.shadow.camera,h=hAt(fx,fy);sun.target.position.set(fx,h,-fy);sun.target.updateMatrixWorld();shR=r;o.left=o.bottom=-r*1.25;o.right=o.top=r*1.25;o.near=10;o.far=r*8+3000;o.updateProjectionMatrix();sun.shadow.normalBias=r/900;placeSun();shDirty=true}}
let off=0,offx=0,shK='',shR=1000,sunE=45;
function flyTo(o,ms=1700){curLM=-1;if(S.mode!='orbit')setMode('orbit',1);bname(o.nm);if(S.mode!='orbit')setMode('orbit',1);S.lh=0;const a={x:S.x,y:S.y,d:S.dist,yaw:S.yaw,p:S.p};const b=Object.assign({x:S.x,y:S.y,d:S.dist,yaw:S.yaw,p:S.p},o);b.yaw=a.yaw+((b.yaw-a.yaw+540)%360+360)%360-180;const L=Math.hypot(b.x-a.x,b.y-a.y),hi=Math.max(a.d,b.d,Math.min(L*1.1,90000));
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)ms=1;fly={a,b,hi:Math.max(0,hi-Math.max(a.d,b.d)),t:0,ms:ms+Math.min(1600,L/40),lh:o.lh||0};wake()}
function setMode(m,quiet){fly=null;stopTour(m!='orbit');if(m!='orbit'&&S.mode=='orbit'){const a=S.yaw*D2;if(m=='walk'){if(S.dist>20000){S.x=CENT[5]??CENT[1];S.y=CENT[6]??CENT[2]}[S.ex,S.ey]=openSpot(S.x,S.y)}else{S.ex=cam.position.x;S.ey=-cam.position.z;S.ez=cam.position.y;if(camAlt()>2500){if(S.dist>20000){S.x=CENT[1];S.y=CENT[2]}S.ex=S.x-Math.sin(a)*900;S.ey=S.y-Math.cos(a)*900;S.ez=hAt(S.x,S.y)+420}}S.lp=m=='walk'?4:-18}
  else if(m=='orbit'&&S.mode!='orbit'){const a=S.yaw*D2;S.dist=S.mode=='walk'?320:Math.max(200,camAlt()*2);S.x=S.ex+Math.sin(a)*60;S.y=S.ey+Math.cos(a)*60;S.p=32}
  else if(m=='walk'&&S.mode=='fly'){[S.ex,S.ey]=openSpot(S.ex,S.ey);S.lp=4}else if(m=='fly'&&S.mode=='walk'){S.ez=hAt(S.ex,S.ey)+120;S.lp=-14}
  S.mode=m;for(const b of document.querySelectorAll('[data-m]'))b.setAttribute('aria-pressed',b.dataset.m==m);if(m!='orbit')S.dist=Math.min(S.dist,3000);document.body.dataset.mode=m;modeUI();tk=pk='';if(!quiet&&m!='orbit')tip(m=='walk'?(touch?'左下摇杆走动，拖动画面转头':'W A S D 或方向键走动，拖动画面转头，Shift 加快'):(touch?'左下摇杆前后左右，拖动画面转向':'W A S D 飞行，Q E 升降，拖动画面转向，Shift 加快'));wake(3)}
function inside(x,y){const c=cells.get(key(x,y));if(!c||c.st!=2)return null;const s=Math.min(3,(y-c.y0)/2000|0)*4+Math.min(3,(x-c.x0)/2000|0);const test=s=>{for(let i=c.bs[s];i<c.bs[s+1];i++){const D=c.dv,o=i*12,bx=c.x0+D.getUint16(o,1)/65535*CS-x,by=c.y0+D.getUint16(o+2,1)/65535*CS-y;if(bx>400||bx<-400||by>400||by<-400)continue;const a=D.getUint8(o+8)/256*PI,cs=Math.cos(a),sn=Math.sin(a);if(Math.abs(bx*cs+by*sn)<D.getUint16(o+4,1)/20&&Math.abs(-bx*sn+by*cs)<D.getUint16(o+6,1)/20)return{c,i,poly:0}}
    for(let i=c.ps[s];i<c.ps[s+1];i++){const r=rec(c,i,1);if(Math.abs(r.x-x)>1600||Math.abs(r.y-y)>1600)continue;let k=c.po[i],n=r.n,q=false,px=(x-r.x)*10,py=(y-r.y)*10,V=c.pv;for(let a=0,b=n-1;a<n;b=a++){const ax=V[k+a*2],ay=V[k+a*2+1],bx=V[k+b*2],by=V[k+b*2+1];if((ay>py)!=(by>py)&&px<(bx-ax)*(py-ay)/(by-ay)+ax)q=!q}if(q)return{c,i,poly:1}}return null};
  return test(s)}
// 步行起点：优先站到最近的地面道路边，朝道路方向看
function roadSpot(x,y){const c=cells.get(key(x,y));if(!c||c.st!=2)return null;let b=null,bd=700;for(const r of roadData(c)){if(r.k<2||r.k==8||r.k==9)continue;for(let i=0;i<r.Z.length-1;i++){if(r.Z[i]>.2||r.Z[i+1]>.2)continue;const ax=r.L[i*2],ay=r.L[i*2+1],dx=r.L[i*2+2]-ax,dy=r.L[i*2+3]-ay,l=dx*dx+dy*dy||1,t=clamp(((x-ax)*dx+(y-ay)*dy)/l,0,1),px=ax+dx*t,py=ay+dy*t,d=Math.hypot(px-x,py-y)+(r.k>5?25:0);if(d<bd){const L=Math.sqrt(l),o=r.k>5?0:r.w/2+2.4;const qx=px+dy/L*o,qy=py-dx/L*o;if(!inside(qx,qy)){bd=d;b=[qx,qy,Math.atan2(dx,dy)/D2]}}}}
  if(b&&Math.cos((b[2]-S.yaw)*D2)<0)b[2]+=180;return b}
function openSpot(x,y){const b=roadSpot(x,y);if(b){S.yaw=b[2];return b}for(let r=0;r<400;r+=6)for(let a=0;a<6.28;a+=.7){const u=x+Math.cos(a)*r,v=y+Math.sin(a)*r;if(!inside(u,v))return[u,v]}return[x,y]}
const ray=new T.Raycaster(),_v=new T.Vector2();
function cast(px,py,bld){const r=cv.getBoundingClientRect();_v.set((px-r.left)/r.width*2-1,1-(py-r.top)/r.height*2);ray.setFromCamera(_v,cam);const o=ray.ray.origin,d=ray.ray.direction;let t=0,pt=0;const L=S.mode=='orbit'?S.dist*6+3000:30000;let lm=null;
  if(bld){const L0=ray.intersectObjects(G.lm.children.filter(m=>m.visible),false)[0];if(L0)lm={t:L0.distance,l:LM.find(l=>l.m==L0.object)}}
  for(let i=0;i<5000&&t<L;i++){const x=o.x+d.x*t,y=o.y+d.y*t,z=-(o.z+d.z*t);const gap=y-hAt(x,z);if(gap<0){let a=pt,b=t;for(let k=0;k<14;k++){const m=(a+b)/2;(o.y+d.y*m-hAt(o.x+d.x*m,-(o.z+d.z*m))<0)?b=m:a=m}if(lm&&lm.t<b)return{lm:lm.l};return{x:o.x+d.x*b,y:-(o.z+d.z*b),z:o.y+d.y*b,t:b}}
    if(lm&&t>lm.t)return{lm:lm.l};
    if(bld&&gap<330&&layers.bld){const h=inside(x,z);if(h){const q=rec(h.c,h.i,h.poly);if(gap<=q.h+(hAt(x,z)-hAt(q.x,q.y))*-1+.5)return{b:h,r:q,t}}}
    pt=t;t+=bld&&gap<330?clamp(gap*.05,.9,4+t*.002):Math.max(1,gap*.35)}
  return null}

/* ---------- 太阳 ---------- */
let day=141,hour=10;
function solar(d,h){const g=2*PI/365*(d-1+(h-12)/24),dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g),eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),ha=((h*60+eq+4*(108.942-120))/4-180)*D2,la=34.261*D2,sn=Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(ha),el=Math.asin(sn),az=Math.atan2(-Math.sin(ha)*Math.cos(dec),Math.sin(dec)*Math.cos(la)-Math.cos(dec)*Math.sin(la)*Math.cos(ha));return[el/D2,((az/D2)+360)%360]}
function placeSun(){const p=sun.target.position,s=U.sunD.value,L=sunE>1.5?s:new T.Vector3(-.35,.8,.45).normalize();sun.position.copy(p).addScaledVector(L,shR*4+1500)}
function setSun(){const[e,a]=solar(day,hour);sunE=e;const E=Math.max(e,-20)*D2,A=a*D2;U.sunD.value.set(Math.sin(A)*Math.cos(E),Math.sin(E),-Math.cos(A)*Math.cos(E));const dl=clamp((e+4)/14,0,1),lo=clamp(1-e/22,0,1)*dl,nt=1-clamp((e+7)/10,0,1);U.night.value=nt;
  {const K=DX.SK;let i=0;while(i<K.length-2&&e>K[i+1][0])i++;const a=K[i],b=K[i+1],f=clamp((e-a[0])/(b[0]-a[0]),0,1),X=(o,k)=>o.copy(a[k]).lerp(b[k],f),Y=k=>a[k]+(b[k]-a[k])*f,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
    X(U.ska.value,1);X(U.skb.value,2);X(U.skc.value,3);sky.material.uniforms.n.value=1-sm(-10,-3,e);X(sun.color,3);sun.intensity=Y(4)*(e>-3&&e<0?.3+.7*(e+3)/3:1);X(hemi.color,6);X(hemi.groundColor,7);hemi.intensity=Y(5);U.night.value=1-sm(-3,5,e);U.uF.value=hour<5?.93:hour<7?.72:hour>23?.8:hour>21.5?.6:.45;
    sc.fog.color.copy(U.skb.value).convertLinearToSRGB();U.sky.value.copy(U.ska.value).lerp(U.skb.value,.5);const up=Math.max(.05,U.sunD.value.y);U.G.value.copy(DX.lc('#b0b5bb'));const g=U.G.value,q=sun.intensity*up;g.r*=sun.color.r*q+hemi.color.r*hemi.intensity;g.g*=sun.color.g*q+hemi.color.g*hemi.intensity;g.b*=sun.color.b*q+hemi.color.b*hemi.intensity;season(day,sm)}
  placeSun();shDirty=true;
  const hh=Math.floor(hour),mm=Math.floor((hour-hh)*60+.01),dt=new Date(Date.UTC(2026,0,Math.floor(day)));$('oh').textContent=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');$('od').textContent=(dt.getUTCMonth()+1)+' 月 '+dt.getUTCDate()+' 日';$('th').value=hour*60;$('td').value=day;$('ti').textContent=e>0?`太阳高度 ${e.toFixed(0)}°，方位 ${a.toFixed(0)}°（正北为 0，顺时针）`:'太阳在地平线以下，显示夜景';sunUI();wake()}

/* ---------- 分块调度 ---------- */
let schT=0;
function schedule(){const alt=camAlt(),cx=focus.x,cy=focus.y,ex=cam.position.x,ey=-cam.position.z,want=[];
  if(!(S.mode=='orbit'&&S.dist>42000)){const R=S.mode=='orbit'?clamp(S.dist*1.1,5500,26000):clamp(alt*6,6500,20000);
    for(const[k,v]of cellInfo){const x=X0+v[0]*CS,y=Y0+v[1]*CS,dd=(px,py)=>Math.hypot(Math.max(x-px,0,px-x-CS),Math.max(y-py,0,py-y-CS)),d=Math.min(dd(cx,cy),dd(ex,ey)*1.05);if(d<R)want.push([d+dd(cx,cy)*.01,k,v])}
    want.sort((a,b)=>a[0]-b[0]);want.length=Math.min(want.length,Q.cells)}
  const ws=new Set(want.map(w=>w[1]));for(const c of cells.values())if(c.st&&!ws.has(c.k)&&(busy<4||c.st==2)){if(cells.size>Q.cells+4||S.dist>60000||1){freeCell(c);cells.delete(c.k)}}
  for(const[,k,v]of want){if(busy>=4)break;let c=cells.get(k);if(!c){c={k,i:v[0],jx:v[1],x0:X0+v[0]*CS,y0:Y0+v[1]*CS,st:0};cells.set(k,c)}if(!c.st&&(c.fail||0)<3)loadCell(c)}
  // 建筑按 2 公里小块建；每轮最多建几块，避免卡顿
  const RB=S.mode=='orbit'?clamp(S.dist*1.25,2200,Q.bld*(S.dist>9000?1.5:1)):Q.bld*.85,job=[];
  for(const c of cells.values()){if(c.st!=2)continue;for(let s=0;s<16;s++){const x=c.x0+(s&3)*2000,y=c.y0+(s>>2)*2000,d=Math.min(Math.hypot(Math.max(x-cx,0,cx-x-2000),Math.max(y-cy,0,cy-y-2000)),Math.hypot(Math.max(x-ex,0,ex-x-2000),Math.max(y-ey,0,ey-y-2000)));if(d<RB&&S.dist<26000&&layers.bld){if(!c.sub[s])job.push([d,c,s])}else if(d>RB*1.25||S.dist>30000)c.sub[s]&&(freeSub(c,s),shDirty=true)}
    const dc=Math.hypot(Math.max(c.x0-cx,0,cx-c.x0-CS),Math.max(c.y0-cy,0,cy-c.y0-CS));if(dc<2600&&S.dist<9000&&layers.road&&!c.rdone)job.push([dc+300,c,-1]);else if(c.road&&(dc>5200||S.dist>14000)){drop(c.road,G.road);c.road=null;c.rdone=0}}
  job.sort((a,b)=>a[0]-b[0]);const t0=performance.now();for(const[,c,s]of job){s<0?buildRoads(c):buildSub(c,s);if(performance.now()-t0>14)break}pend=job.length+busy;if(pend)wake();
  G.road.visible=!!layers.road;trees.visible=!!layers.tree;G.bld.visible=!!layers.bld;if(farM)farM.visible=!!layers.bld&&alt<48000;G.lm.visible=!!layers.lm&&S.dist<70000;G.wall.visible=!!layers.wall;if(wallL)wallL.visible=!!layers.wall&&(S.mode=='orbit'?S.dist>5200:alt>1500);if(subL)subL.visible=!!layers.sub;if(distL)distL.visible=!!layers.dist&&alt>2500;plant();street();stat()}
let pend=1,farM,wallL,subL,distL,hl;
function stat(){const n=[...cells.values()].filter(c=>c.st==2).length;$('st').textContent=busy?'正在加载附近的街区…':small?'':`全市 ${base.total.toLocaleString()} 栋建筑，已载入附近 ${n} 个分块`}

/* ---------- 标签 ---------- */
const pool=[],DN=[];
const OC=OCC(T,ren,sc,()=>cam,()=>wake());
function labels(){const out=[],W=innerWidth,H=innerHeight,d=S.mode=='orbit'?S.dist:camAlt()*4+800;const add=(t,x,y,h,c,f,pr,sub)=>out.push({t,x,y,h,c,f,pr,sub});
  if(layers.name){if(d>26000)base.dist.forEach((q,i)=>add(q.n,q.c[0],q.c[1],0,'ds',()=>pickDist(i),3-i*.01));else if(d>3500)for(const t of base.towns){if(Math.abs(t[1]-focus.x)<d*1.6&&Math.abs(t[2]-focus.y)<d*1.6&&(d<14000||t[3]>1))add(t[0],t[1],t[2],0,'tw',()=>flyTo({x:t[1],y:t[2],d:3200,p:38}),1-Math.hypot(t[1]-focus.x,t[2]-focus.y)/2e5)}}
  if(layers.lm&&d<130000)for(const l of LM){const lim=l.q==1?130000:l.q==2?16000:l.q==3?7000:l.q==4?1500:0;if(l.z.trim()&&!l.hide&&d<lim&&Math.hypot(l.x-focus.x,l.y-focus.y)<d*2.4)add(l.z,l.x,l.y,(l.ht||l.h||20)+d*.006,'lm',()=>showLM(l),l.q==1?4:2.5-l.q*.2)}
  if(layers.sub&&d<16000)for(const s of lines.sta)if(Math.hypot(s[2]-focus.x,s[3]-focus.y)<d*1.3)add(s[0],s[2],s[3],6,'sb',()=>flyTo({x:s[2],y:s[3],d:900,p:35}),2);
  out.sort((a,b)=>b.pr-a.pr);const v=new T.Vector3(),used=[],MK=[...document.querySelectorAll('#wp .w')].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect());let n=0;const max=small?16:34,L=small?0:0;
  for(const o of out){if(n>=max)break;const z=hAt(o.x,o.y)+o.h;v.set(o.x,z,-o.y).project(cam);if(v.z>1||v.z<-1||Math.abs(v.x)>1.02||Math.abs(v.y)>1.02)continue;const px=(v.x+1)/2*W,w=o.t.length*15+22;let py=(1-v.y)/2*H;for(const r of MK)if(r.left<px+w/2&&r.right>px-w/2&&r.top<py&&r.bottom>py-30)py=o.c=='ds'?r.top-3:1e4;if(py>9e3||py<(small?70:20)||(!small&&px-w/2<200))continue;if(used.some(u=>Math.abs(u[0]-px)<(u[2]+w)/2&&Math.abs(u[1]-py)<30))continue;
    // 被山挡住的不显示
    if(o.c!='ds'){let hid=false;const cx=cam.position.x,cy=-cam.position.z,cz=cam.position.y;for(let k=1;k<14;k++){const f=k/15;if(lerp(cz,z,f)<hAt(lerp(cx,o.x,f),lerp(cy,o.y,f))-4){hid=true;break}}if(hid||!OC.vis(o.c+o.t+o.x,v.set(o.x,z,-o.y),o.c=='tw'?150:o.c=='lm'?60:30))continue}
    used.push([px,py,w]);let e=pool[n];if(!e){e=document.createElement('button');e.addEventListener('click',()=>e._f());$('lbs').appendChild(e);pool.push(e)}e._f=o.f;if(e._t!=o.t){e.textContent=e._t=o.t}e.className='lb '+o.c;e.style.transform=`translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-100%)`;e.hidden=false;n++}
  for(;n<pool.length;n++)pool[n].hidden=true}

/* ---------- 地图 ---------- */
let mapImg,mz=0;const mw=()=>{const f=N*CS,s=document.body.classList.contains('roam')&&!$('n').classList.contains('open')?Math.min(f,clamp(camAlt()*12,16000,f)):[f,f*.3,f*.09][mz];return[clamp(focus.x-s/2,X0,X0+f-s),clamp(focus.y+s/2,Y0+s,Y0+f),s]};
function mini(){if(!mapImg||$('n').hidden)return;const c=$('mc'),r=c.clientWidth,rh=c.clientHeight;if(!r)return;const pr=Math.min(2,devicePixelRatio||1),W=Math.round(r*pr),H=Math.round(rh*pr);if(c.width!=W||c.height!=H){c.width=W;c.height=H}const g=c.getContext('2d'),[wx,wy,s]=mw(),q=Math.min(W,H),k=q/s,ox=(W-q)/2,oy=(H-q)/2,m=mapImg.width/(N*CS),X=x=>ox+(x-wx)*k,Y=y=>oy+(wy-y)*k;
  g.fillStyle='#e6e4da';g.fillRect(0,0,W,H);g.imageSmoothingQuality='high';g.drawImage(mapImg,0,0,mapImg.width,mapImg.height,X(X0),Y(Y0+N*CS),N*CS*k,N*CS*k);g.lineJoin='round';for(const[st,w]of[['#fff',3.2],['#8f8a7c',1]]){g.strokeStyle=st;g.lineWidth=w*pr;for(const d of base.dist)for(const p of[d.p,...(d.q||[])]){g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(X(p[i]),Y(p[i+1]));g.closePath();g.stroke()}}
  if(!document.body.classList.contains('roam')||$('n').classList.contains('open')){g.font=`600 ${11*pr}px sans-serif`;g.textAlign='center';g.lineWidth=3*pr;const used=[],L=mz<2?base.dist.map(d=>[d.n,d.c[0],d.c[1]]):base.towns.map(t=>[t[0],t[1],t[2]]);for(const[n,x,y]of L){const px=X(x),py=Y(y),w=n.length*11*pr;if(px-w/2<2||px+w/2>W-2||py<12*pr||py>H-4)continue;if(used.some(u=>Math.abs(u[0]-px)<(u[2]+w)/2+4&&Math.abs(u[1]-py)<14*pr))continue;used.push([px,py,w]);g.strokeStyle='#ffffffd0';g.strokeText(n,px,py);g.fillStyle='#1b1a18';g.fillText(n,px,py)}}
  const x=X(focus.x),y=Y(focus.y),a=(S.yaw-90)*D2,R=clamp((S.mode=='orbit'?S.dist:3000)*k*1.2,18*pr,60*pr);g.fillStyle='#e8962e';g.globalAlpha=.5;g.beginPath();g.moveTo(x,y);g.arc(x,y,R,a-.45,a+.45);g.fill();g.globalAlpha=1;g.strokeStyle='#fff';g.lineWidth=2*pr;g.beginPath();g.arc(x,y,5*pr,0,7);g.fill();g.stroke()}
$('mc').addEventListener('click',e=>{const c=$('mc'),r=c.getBoundingClientRect(),[wx,wy,s]=mw(),q=Math.min(r.width,r.height),x=wx+(e.clientX-r.left-(r.width-q)/2)/q*s,y=wy-(e.clientY-r.top-(r.height-q)/2)/q*s;if(x<X0||y<Y0||x>X0+N*CS||y>Y0+N*CS)return;if(S.mode=='fly'){S.ex=x;S.ey=y;return wake(3)}flyTo({x,y,d:Math.min(S.dist,9000),p:42})});

/* ---------- 信息卡、选择 ---------- */
const TN=['住宅','低层住房','公共或办公建筑','厂房、仓库','小型建筑','平房、老民居','高层塔楼','古建筑','温室大棚','交通枢纽'],SRC=['地图标注的高度','按地图标注的层数换算','卫星影像估算，已校准','按附近建筑推定'];
function card(t,rows,text,en,btn){const i=$('i');$('ih').textContent=t;const d=$('dl');d.replaceChildren();for(const[a,b]of rows||[]){const x=document.createElement('dt'),y=document.createElement('dd');x.textContent=a;y.textContent=b;d.append(x,y)}$('it').textContent=text||'';$('ie').textContent=en||'';$('it').hidden=!text;$('ie').hidden=!en;const g=$('ig');g.replaceChildren();for(const[n,f]of btn||[]){const b=document.createElement('button');b.textContent=n;b.addEventListener('click',f);g.append(b)}i.hidden=false}
function showLM(l,noFly){card(l.z,[['英文名',l.e]],l.t,l.te,[['飞到这里',()=>goLM(l)]]);$('i').lang='zh-CN';if(!noFly)goLM(l)}
let curLM=-1;function goLM(l){flyTo({nm:l.z,x:l.x,y:l.y,d:l.d,yaw:l.yaw,p:l.p,lh:(l.ht||0)*.35},1600);curLM=LM.indexOf(l);air=1;sync()}
function pickDist(i,nofly){const q=base.dist[i];card(q.n,[['面积',q.a.toLocaleString()+' 平方公里'],['模型中的建筑',q.b.toLocaleString()+' 栋']],'','',[]);if(!nofly){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let k=0;k<q.p.length;k+=2){a=Math.min(a,q.p[k]);b=Math.max(b,q.p[k]);c=Math.min(c,q.p[k+1]);d=Math.max(d,q.p[k+1])}flyTo({x:(a+b)/2,y:(c+d)/2,d:Math.max(b-a,d-c)*(small?1.9:1.35),p:50,yaw:0})}mark([q.p])}
function mark(ls,h=hBase,step=400,w=3){if(hl){sc.remove(hl);hl.geometry.dispose();hl=null}if(!ls)return wake();hl=new T.Mesh(lineGeo(ls,h,step),lineMat(TH,w,.95,false));hl.frustumCulled=false;hl.renderOrder=5;sc.add(hl);wake()}
let selM;function select(h){if(selM){sc.remove(selM);selM.geometry.dispose();selM=null}if(!h)return wake();const c=h.c,r=rec(c,h.i,h.poly),z=hAt(r.x,r.y);let pts=[];if(h.poly){const k=c.po[h.i];for(let e=0;e<r.n;e++)pts.push(r.x+c.pv[k+e*2]/10,r.y+c.pv[k+e*2+1]/10)}else{const cs=Math.cos(r.a),sn=Math.sin(r.a);for(const[a,b]of[[1,1],[-1,1],[-1,-1],[1,-1]])pts.push(r.x+a*r.w/2*cs-b*r.l/2*sn,r.y+a*r.w/2*sn+b*r.l/2*cs)}pts.push(pts[0],pts[1]);
  selM=new T.Mesh(lineGeo([pts],()=>z+r.h+.3),lineMat(TH,1.6,1,false));selM.frustumCulled=false;selM.renderOrder=6;sc.add(selM);
  const ix=h.poly?c.nb+h.i:h.i,nm=c.j.nm[ix],t=r.t&15,s=(r.t>>4)&3,A=h.poly?r.A:r.w*r.l;card(nm||TN[t],[...(nm?[['类型',TN[t]]]:[]),['高度',(s<2?'':'约 ')+Math.round(r.h)+' 米'],['高度来源',SRC[s]],['占地',Math.round(A).toLocaleString()+' 平方米'],['轮廓来源',(r.t>>6)&1?'OpenStreetMap':'影像识别'],['所在',base.dist[r.d]?base.dist[r.d].n:'西安市']],'','',[['在这里步行',()=>{S.x=r.x;S.y=r.y;setMode('walk')}]]);wake()}
function click(x,y){const h=cast(x,y,1);mark(null);select(null);if(!h)return $('i').hidden=true;if(h.lm)return h.lm.z.trim()?showLM(h.lm,1):0;if(h.b)return select(h.b);$('i').hidden=true}

/* ---------- 输入 ---------- */
const ptr=new Map();let mv=0,last=0,pinch=0;const keys=new Set();
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY,e.button]);mv=0;fly=null;stopTour(1);pinch=0});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;mv+=Math.abs(dx)+Math.abs(dy);
  if(ptr.size==2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch){if(S.mode=='orbit')S.dist*=clamp(pinch/d,.8,1.25);else if(S.mode=='fly')fwd((d-pinch)*camAlt()*.012)}pinch=d;if(S.mode=='orbit')pan(dx/2,dy/2)}
  else if(S.mode=='orbit'){if(p[2]==2||p[2]==1||e.shiftKey)pan(dx,dy);else{S.yaw=(S.yaw-dx*.28)%360;S.p+=dy*.2}}
  else{S.yaw=(S.yaw+(-dx)*.16*(touch?1.5:1))%360;S.lp+=dy*.13*(touch?1.4:1)}wake()});
const up=e=>{if(!ptr.has(e.pointerId))return;const b=ptr.get(e.pointerId)[2];ptr.delete(e.pointerId);pinch=0;if(e.type=='pointerup'&&mv<7&&b==0){const t=performance.now();if(t-last<330){const h=cast(e.clientX,e.clientY,1);if(h&&S.mode=='orbit'){const q=h.r||h.lm||h;flyTo({x:q.x,y:q.y,d:Math.max(h.r?h.r.h*2.6+70:h.lm?h.lm.d*.6:60,S.dist*.32)},700)}last=0}else{last=t;click(e.clientX,e.clientY)}}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function pan(dx,dy){const k=S.dist*2*Math.tan(cam.fov*D2/2)/innerHeight,a=S.yaw*D2,f=dy*k/Math.max(.35,Math.sin(S.p*D2)),r=-dx*k;S.x+=Math.cos(a)*r+Math.sin(a)*f;S.y+=-Math.sin(a)*r+Math.cos(a)*f}
function zoom(f,x,y){fly=null;if(S.mode!='orbit')return fwd((1-f)*Math.max(20,camAlt()*2));const h=x!=null&&cast(x,y);if(h&&h.x!=null){S.x=lerp(S.x,h.x,1-f);S.y=lerp(S.y,h.y,1-f)}S.dist*=f;wake()}
function fwd(m){const a=S.yaw*D2;S.ex+=Math.sin(a)*m;S.ey+=Math.cos(a)*m;wake()}
cv.addEventListener('wheel',e=>{e.preventDefault();stopTour(1);zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?30:1),-240,240)*.0011),e.clientX,e.clientY)},{passive:false});
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k=='h'){document.body.classList.toggle('bare')}else if(k=='escape'){if(S.mode!='orbit')setMode('orbit');stopTour()}else if(/^(w|a|s|d|q|e|shift|arrow(up|down|left|right))$/.test(k)&&!e.ctrlKey&&!e.metaKey){keys.add(k);if(k[0]=='a'&&k.length>1)e.preventDefault();fly=null;wake()}});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
const joy={x:0,y:0};{const j=$('joy'),n=j.firstElementChild;const m=e=>{const r=j.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;n.style.transform=`translate(${x*36}px,${y*36}px)`;wake()};j.addEventListener('pointerdown',e=>{j.setPointerCapture(e.pointerId);m(e);j._d=1});j.addEventListener('pointermove',e=>j._d&&m(e));const z=()=>{j._d=0;joy.x=joy.y=0;n.style.transform=''};j.addEventListener('pointerup',z);j.addEventListener('pointercancel',z)}
function drive(dt){const h=k=>keys.has(k),f=(h('w')||h('arrowup')?1:0)-(h('s')||h('arrowdown')?1:0)-joy.y,r=(h('d')||h('arrowright')?1:0)-(h('a')||h('arrowleft')?1:0)+joy.x,u=(h('e')?1:0)-(h('q')?1:0);if(!f&&!r&&!u)return;const b=h('shift')?4:1,a=S.yaw*D2;
  if(S.mode=='orbit'){const v=S.dist*.7*dt*b;S.x+=(Math.sin(a)*f+Math.cos(a)*r)*v;S.y+=(Math.cos(a)*f-Math.sin(a)*r)*v}
  else{const v=(S.mode=='walk'?4.5:Math.max(25,camAlt()*.9))*dt*b,nx=(Math.sin(a)*f+Math.cos(a)*r)*v,ny=(Math.cos(a)*f-Math.sin(a)*r)*v;if(S.mode=='walk'){if(!inside(S.ex+nx,S.ey)||inside(S.ex,S.ey))S.ex+=nx;if(!inside(S.ex,S.ey+ny)||inside(S.ex,S.ey))S.ey+=ny}else{S.ex+=nx;S.ey+=ny;S.ez+=u*v+(f?Math.sin(S.lp*D2)*f*v:0)}}wake()}

/* ---------- 导览 ---------- */
let tour=-1;const GUIDE=()=>LM.filter(l=>l.g).sort((a,b)=>a.g-b.g);
function capT(l,sub){const c=$('cap'),p=c.querySelectorAll('p');c.hidden=false;c.querySelector('b').textContent=l.z;for(const q of p)q.hidden=q.classList.contains('tip');const T=[...p].filter(q=>!q.classList.contains('tip'));T[0].textContent=l.t||'';T[0].hidden=!l.t;T[1].textContent=l.te||'';T[1].hidden=!l.te}
function step(i){const g=GUIDE();tour=(i+g.length)%g.length;const l=g[tour];if(small)for(const k of['p','t','n'])$(k).hidden=true;capT(l);$('cn').textContent='下一站';$('cx').textContent=`结束导览 ${tour+1}/${g.length}`;$('i').hidden=true;$('b5').setAttribute('aria-pressed','true');goLM(l);sync()}
function stopTour(keep){if(!keep){$('cap').hidden=true;tour=-1;$('b5').setAttribute('aria-pressed','false')}orb(0)}

/* ---------- 搜索 ---------- */
let idx=null,rds=null,sT;const KT=['地铁站','公园景点','学校','医院','小区','地点','山水','建筑','地点','街道乡镇'];
async function loadIdx(){if(idx)return;idx=[];const[a,b]=await Promise.all([fetch('search.json').then(r=>r.json()),fetch('roads.json').then(r=>r.json())]);idx=a;rds=b;find()}
function find(){const q=$('q').value.trim().toLowerCase(),o=$('hit');o.replaceChildren();if(!q){$('dir').hidden=false;return}$('dir').hidden=true;if(!idx||!idx.length){o.textContent='正在载入地名…';return}
  const R=[];const sc_=(n,e)=>{const a=n.toLowerCase(),i=a.indexOf(q);if(i<0){const j=e?e.toLowerCase().indexOf(q):-1;return j<0?-1:40-j*.2-e.length*.1}return 100-i*3-a.length};
  for(const l of LM){if(!l.z.trim())continue;const s=sc_(l.z,l.e);if(s>=0)R.push([s+45,l.z,'地标',()=>showLM(l)])}
  for(const d of base.dist)if(d.n.includes(q))R.push([200,d.n,'行政区',()=>pickDist(base.dist.indexOf(d))]);
  for(const r of rds){const s=sc_(r[0],r[1]);if(s>=0)R.push([s+(r[2]<4?14:r[2]<5?8:3),r[0],'街道',()=>goRoad(r)])}
  for(const p of idx){const s=sc_(p[0],p[1]);if(s>=0)R.push([s+[20,16,12,12,8,2,14,4,0,12][p[2]],p[0],KT[p[2]],()=>{flyTo({x:p[3],y:p[4],d:p[2]==6?5200:p[2]==9?3200:620,p:36});card(p[0],[['类型',KT[p[2]]],...(p[1]?[['英文名',p[1]]]:[])]);pin(p[3],p[4])}])}
  R.sort((a,b)=>b[0]-a[0]);if(!R.length)o.textContent='没有找到。换个更短的词试试。';for(const r of R.slice(0,40)){const b=document.createElement('button'),s=document.createElement('small');b.append(r[1],s);s.textContent=r[2];b.addEventListener('click',()=>{r[3]();closeN()});o.append(b)}}
function goRoad(r){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const L of r[3])for(let i=0;i<L.length;i+=2){a=Math.min(a,L[i]);b=Math.max(b,L[i]);c=Math.min(c,L[i+1]);d=Math.max(d,L[i+1])}const len=r[3].reduce((s,L)=>{for(let i=2;i<L.length;i+=2)s+=Math.hypot(L[i]-L[i-2],L[i+1]-L[i-1]);return s},0);
  // 同名道路可能分散在几个区，取最大的一段居中
  if(b-a>30000&&r[2]>3){const L=r[3].reduce((m,q)=>q.length>m.length?q:m);a=Math.min(...L.filter((_,i)=>i%2==0));b=Math.max(...L.filter((_,i)=>i%2==0));c=Math.min(...L.filter((_,i)=>i%2));d=Math.max(...L.filter((_,i)=>i%2))}
  flyTo({x:(a+b)/2,y:(c+d)/2,d:clamp(Math.max(b-a,d-c)*1.5,500,150000),p:50,yaw:0});mark(r[3],hAt,120,2.4);card(r[0],[['类型','街道'],...(r[1]?[['英文名',r[1]]]:[]),['图上线路合计',(len/1000).toFixed(1)+' 公里']],'线路合计把双向车道和同名路段分别计算。')}
function pin(x,y){const o=[];for(let a=0;a<=24;a++)o.push(x+Math.cos(a/12*PI)*22,y+Math.sin(a/12*PI)*22);mark([o],hAt,0,1.5)}

/* ---------- 界面（与大兴区一致） ---------- */
const TH='#b8321a';let play=0,turn=0,air=0;const DIR=[];let dirK=1;
const tip=t=>{const e=$('tip');e.textContent=t;e.hidden=false;clearTimeout(e._t);e._t=setTimeout(()=>e.hidden=true,4200)},press=(e,v)=>e.setAttribute('aria-pressed',!!v);
const bname=t=>{$('bn').textContent=t||CITYN};
function orb(v){turn=v;press($('b4'),v);if(v)wake()}
const PNK=['p','t','n'],PNMIN={p:240,t:260,n:290},PNS=(()=>{let o={};try{o=JSON.parse(localStorage.getItem('city-panels'))||{}}catch(e){}const R={};PNK.forEach(k=>{const v=o[k]||{};R[k]={};for(const q of['x','y','w','h','mh'])if(Number.isFinite(v[q]))R[k][q]=v[q]});return R})(),pmob=()=>innerWidth<=760,pmini=k=>k==='n'&&document.body.classList.contains('roam')&&!$('n').classList.contains('open'),psave_=()=>{try{localStorage.setItem('city-panels',JSON.stringify(PNS))}catch(e){}};
let pz=6,pq=0;const pdraw=k=>{if(!pq)pq=requestAnimationFrame(()=>{pq=0;if(k==='t')path();else if(k==='n'){mT=0;mini()}})},clampN=(v,a,b)=>Math.max(a,Math.min(Math.max(a,b),v));
function place(k){const e=$(k),s=PNS[k],y=e.style,W=innerWidth,H=innerHeight;for(const q of['left','top','right','bottom','width','height','max-height'])y.removeProperty(q);const mini=pmini(k),c=!!s.c&&!mini;e.classList.toggle('cl',c);e.classList.toggle('mv',!mini&&!pmob()&&(s.x!==undefined||!!s.w||!!s.h));const b=e.querySelector('.co');b.textContent=c?'＋':'－';b.title=c?'展开':'收起';b.setAttribute('aria-label',c?'展开面板':'收起面板');b.setAttribute('aria-expanded',!c);if(mini){y.removeProperty('z-index');return}
 if(pmob()){if(c){y.setProperty('height','auto','important')}else if(s.mh){const h=clampN(s.mh,150,H-210)+'px';y.setProperty('height',h,'important');y.setProperty('max-height',h,'important')}return}
 if(s.w)y.width=clampN(s.w,PNMIN[k],W-24)+'px';if(s.x!==undefined){const w=e.offsetWidth||s.w||320,x=clampN(s.x,0,W-w),t=clampN(s.y,0,H-52);y.left=x+'px';y.top=t+'px';y.right=y.bottom='auto';y.maxHeight=(H-t-8)+'px'}
 if(s.h&&!c){const t=s.x!==undefined?clampN(s.y,0,H-52):e.offsetTop;y.height=clampN(s.h,160,H-t-8)+'px';y.maxHeight='none';y.bottom='auto'}if(c){y.height='auto';if(k==='n')y.bottom='auto'}}
function preset(k){PNS[k]={};place(k);pdraw(k);psave_();wake(3)}
function pmove(k,dx,dy,R){const s=PNS[k];s.x=clampN(R.left+dx,0,innerWidth-R.width);s.y=clampN(R.top+dy,0,innerHeight-52);if(k==='n'&&!s.c)s.h=R.height;place(k)}
function psize(k,d,dx,dy,R){const s=PNS[k],W=innerWidth,H=innerHeight,own=k==='n'?'l':'r';if(d.includes('l')||d.includes('r')){const L=d.includes('l'),w=L?clampN(R.width-dx,PNMIN[k],R.right-4):clampN(R.width+dx,PNMIN[k],W-R.left-4);s.w=w;if(s.x!==undefined||!d.includes(own)){s.x=L?R.right-w:R.left;s.y=R.top;if(k==='n'&&!s.c&&!s.h)s.h=R.height}}if(d.includes('b'))s.h=clampN(R.height+dy,160,H-R.top-8);place(k);pdraw(k)}
PNK.forEach(k=>{const e=$(k),h=e.querySelector('.ph');let g=null;e.addEventListener('pointerdown',()=>{if(!pmini(k)&&!pmob()){if(++pz>50)pz=6;e.style.zIndex=pz}},true);
 const start=(ev,d)=>{if(ev.button)return;g={d,x:ev.clientX,y:ev.clientY,R:e.getBoundingClientRect(),on:false};ev.currentTarget.setPointerCapture(ev.pointerId)},mv=ev=>{if(!g)return;const dx=ev.clientX-g.x,dy=ev.clientY-g.y;if(!g.on){if(Math.hypot(dx,dy)<4)return;g.on=true;e.classList.add('dr');document.body.classList.add('pdr')}if(g.d)psize(k,g.d,dx,dy,g.R);else if(pmob()){PNS[k].c=0;PNS[k].mh=clampN(g.R.height-dy,150,innerHeight-210);place(k);pdraw(k)}else pmove(k,dx,dy,g.R)},end=()=>{if(!g)return;const on=g.on;g=null;e.classList.remove('dr');document.body.classList.remove('pdr');if(on){psave_();pdraw(k);wake(3)}};
 h.addEventListener('pointerdown',ev=>{const b=ev.target.closest('button');if(!b||b.classList.contains('gp'))start(ev,'')});h.addEventListener('pointermove',mv);h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end);h.addEventListener('dblclick',ev=>{if(!ev.target.closest('button'))preset(k)});
 e.querySelectorAll('.rz').forEach(z=>{z.addEventListener('pointerdown',ev=>{ev.preventDefault();start(ev,z.dataset.d)});z.addEventListener('pointermove',mv);z.addEventListener('pointerup',end);z.addEventListener('pointercancel',end)});
 const AR={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]};e.querySelector('.gp').addEventListener('keydown',ev=>{const a=AR[ev.key];if(!a)return;ev.preventDefault();ev.stopPropagation();const R=e.getBoundingClientRect();if(pmob()){PNS[k].mh=R.height-a[1];place(k)}else pmove(k,a[0],a[1],R);psave_();wake(3)});e.querySelector('.rc_').addEventListener('keydown',ev=>{const a=AR[ev.key];if(!a)return;ev.preventDefault();ev.stopPropagation();psize(k,k==='n'?'bl':'br',a[0],a[1],e.getBoundingClientRect());psave_();wake(3)});
 e.querySelector('.ro').onclick=()=>preset(k);e.querySelector('.co').onclick=()=>{PNS[k].c=PNS[k].c?0:1;place(k);if(!PNS[k].c)pdraw(k);wake(3)}});
addEventListener('resize',()=>PNK.forEach(place));PNK.forEach(place);
const roam=()=>document.body.classList.contains('roam');
function sync(){for(const b of document.querySelectorAll('[data-p]')){const k=b.dataset.p;press(b,k=='n'&&roam()?$('n').classList.contains('open'):!$(k).hidden)}for(const b of document.querySelectorAll('[data-m]')){const m=b.dataset.m;press(b,m=='air'?S.mode=='orbit'&&air:m=='orbit'?S.mode=='orbit'&&!air:m==S.mode)}wake()}
function modeUI(){const f=S.mode=='fly';document.body.classList.toggle('roam',f);$('n').classList.remove('open');if(f){$('p').hidden=true;$('n').hidden=false}else if(small)$('n').hidden=true;$('r6').hidden=!f;if(S.mode!='orbit'){air=0;bname(f?'全域漫游':'街道步行')}else bname();place('n');sync();requestAnimationFrame(mini)}
function panel(k,on){if(k=='n'&&roam()){$('n').classList.toggle('open',on);place('n')}else{for(const q of['p','t','n'])if(q!=k&&(small||k!='n'&&q!='n'))$(q).hidden=true;$(k).hidden=!on;if(on){PNS[k].c=0;place(k);if(small){stopTour();$('i').hidden=true}if(k=='t')path();if(k=='n')list();if(k=='p')loadIdx()}}sync();requestAnimationFrame(mini)}
const closeN=()=>{if(small){for(const k of['p','t','n'])$(k).hidden=true;sync()}};
for(const b of document.querySelectorAll('[data-p]'))b.addEventListener('click',()=>panel(b.dataset.p,b.getAttribute('aria-pressed')!='true'));$('nm').addEventListener('click',()=>panel('n',true));
for(const b of document.querySelectorAll('[data-x]'))b.addEventListener('click',()=>{if(b.dataset.x!='i')return panel(b.dataset.x,false);$('i').hidden=true;select(null);mark(null);sync()});
for(const b of document.querySelectorAll('[data-m]'))b.addEventListener('click',()=>{const m=b.dataset.m;if(m=='air'){if(S.mode!='orbit')setMode('orbit',1);return step(tour<0?0:tour)}air=0;stopTour();setMode(m)});
$('r6').addEventListener('click',()=>setMode('orbit'));$('r5').addEventListener('click',()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>tip('这里不能全屏，可以把窗口放大。'))});
const LB=[...document.querySelectorAll('[data-l]')],setL=(b,v)=>{const k=b.dataset.l;layers[k]=v?1:0;press(b,v);tk=pk='';if(k=='bld'&&!v)for(const c of cells.values())for(let s=0;s<16;s++)freeSub(c,s);shDirty=true;wake(4)};
for(const b of LB){press(b,layers[b.dataset.l]);b.addEventListener('click',()=>setL(b,!layers[b.dataset.l]))}$('la').addEventListener('click',()=>{const L=LB.filter(b=>b.closest('#ly')),v=L.some(b=>!layers[b.dataset.l]);L.forEach(b=>setL(b,v))});
for(const b of document.querySelectorAll('[data-s]'))b.addEventListener('click',()=>{U.mode.value=+b.dataset.s;for(const q of document.querySelectorAll('[data-s]'))press(q,q==b);$('key').hidden=b.dataset.s!=2;wake()});
$('q').addEventListener('keydown',e=>e.stopPropagation());$('nq').addEventListener('keydown',e=>e.stopPropagation());$('q').addEventListener('focus',loadIdx);$('q').addEventListener('input',()=>{loadIdx();clearTimeout(sT);sT=setTimeout(find,140)});
// 目录
const NT=[...document.querySelectorAll('#nt button')];NT.forEach((b,i)=>b.addEventListener('click',()=>{dirK=i;list()}));$('nq').addEventListener('input',()=>list());
function list(){const e=$('ls2'),q=$('nq').value.trim().toLowerCase();e.textContent='';NT.forEach((b,i)=>press(b,i==dirK));const D=DIR[dirK];if(!D)return;const G=new Map();let n=0;const el=(t,x)=>{const o=document.createElement(t);if(x!=null)o.textContent=x;return o};
  D[1].forEach(([nm,sub,f],i)=>{if(q&&!nm.toLowerCase().includes(q)&&!String(sub).toLowerCase().includes(q))return;n++;const k=dirK==2?sub:'';(G.get(k)||G.set(k,[]).get(k)).push([nm,sub,f,i])});
  const row=(o,[nm,sub,f,i],s)=>{const b=el('button');b.append(el('code',String(i+1).padStart(3,'0')),el('span',nm));if(s&&sub)b.append(el('small',sub));b.addEventListener('click',()=>{stopTour();f();closeN()});o.append(b)};
  if(!n)return e.append(Object.assign(el('div','没有找到。'),{className:'e'}));if(dirK!=2){const h=el('h4',D[0]);h.append(el('small',n+' 个'));e.append(h);for(const r of G.get(''))row(e,r,1)}else for(const[k,L]of[...G].sort((a,b)=>a[0].localeCompare(b[0],'zh'))){const d=el('details'),s=el('summary',k);s.append(el('small',L.length));d.append(s);d.open=!!q;d.addEventListener('toggle',()=>{if(d.open&&d.childElementCount<2)L.forEach(r=>row(d,r,0))});if(q)L.forEach(r=>row(d,r,0));e.append(d)}}
const NS_=[...document.querySelectorAll('#ns button')];const mapZ=z=>{mz=clamp(z,0,2);press(NS_[0],mz==0);press(NS_[1],mz==2);mini()};NS_[0].addEventListener('click',()=>{mapZ(0);home()});NS_[1].addEventListener('click',()=>{mapZ(2);center()});NS_[2].addEventListener('click',()=>mapZ(mz+1));NS_[3].addEventListener('click',()=>mapZ(mz-1));
// 日照
$('th').addEventListener('input',e=>{hour=e.target.value/60;setPlay(0);setSun()});$('td').addEventListener('input',e=>{day=+e.target.value;setPlay(0);setSun()});const setPlay=v=>{play=play==v?0:v;press($('pl'),play==1);press($('pd'),play==2);wake()};$('pl').addEventListener('click',()=>setPlay(1));$('pd').addEventListener('click',()=>setPlay(2));
$('nw').addEventListener('click',()=>{const n=new Date(Date.now()+8*36e5);day=Math.floor((n-Date.UTC(n.getUTCFullYear(),0,0))/864e5);hour=n.getUTCHours()+n.getUTCMinutes()/60;setPlay(0);setSun()});for(const b of document.querySelectorAll('[data-d]'))b.addEventListener('click',()=>{day=+b.dataset.d;setSun()});for(const b of document.querySelectorAll('[data-h]'))b.addEventListener('click',()=>{hour=+b.dataset.h;setSun()});
function sunUI(){const dt=new Date(Date.UTC(2026,0,Math.round(day))),t=$('oh').textContent;$('Kts').textContent=$('tp').textContent=`${dt.getUTCMonth()+1}月${dt.getUTCDate()}日 ${t}`;path()}
function path(){const c=$('sp');if($('t').hidden)return;const w=c.clientWidth,h=c.clientHeight,k=Math.min(2,devicePixelRatio);if(!w)return;c.width=w*k;c.height=h*k;const x=c.getContext('2d'),dim=getComputedStyle($('ti')).color;x.scale(k,k);x.font='12px sans-serif';const L=8,R0=w-8,B=h-20,px=a=>L+(a-45)/270*(R0-L),py=e=>B-e/90*(B-8);
  x.strokeStyle=dim;x.globalAlpha=.35;for(const e of[0,30,60]){x.beginPath();x.moveTo(L,py(e));x.lineTo(R0,py(e));x.stroke()}x.globalAlpha=1;x.fillStyle=dim;x.fillText('60°',L,py(60)-3);x.fillText('30°',L,py(30)-3);x.textAlign='center';for(const[a,t]of[[90,'东'],[180,'南'],[270,'西']])x.fillText(t,px(a),h-5);
  const arc=(d,col,wd,da)=>{x.strokeStyle=col;x.lineWidth=wd;x.setLineDash(da||[]);x.beginPath();let on=0,pa=0;for(let t=4;t<=20;t+=.1){const[e,a]=solar(d,t);if(e<0)continue;if(on&&Math.abs(a-pa)>60)on=0;pa=a;x[on?'lineTo':'moveTo'](px(a),py(e));on=1}x.stroke();x.setLineDash([])},noon=d=>{let m=0;for(let t=11;t<14;t+=.1)m=Math.max(m,solar(d,t)[0]);return m};
  arc(172,dim,1,[3,3]);arc(355,dim,1,[3,3]);x.fillText('夏至',px(180),py(noon(172))+16);x.fillText('冬至',px(180),py(noon(355))+14);arc(day,'#d9622b',2.5);x.strokeStyle='#3b76b8';x.lineWidth=1.8;x.beginPath();let on=0,pa=0;for(let n=1;n<=366;n+=4){const[e,a]=solar(n,hour);if(e<0||on&&Math.abs(a-pa)>60){on=0;if(e<0)continue}pa=a;x[on?'lineTo':'moveTo'](px(a),py(e));on=1}x.stroke();const[e,a]=solar(day,hour);if(e>0){x.fillStyle='#d9622b';x.beginPath();x.arc(px(a),py(e),6.5,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=2;x.stroke()}}
// 底部
const hop=d=>{if(S.mode!='orbit')setMode('orbit',1);const g=GUIDE(),i=tour>=0?tour:g.findIndex(l=>LM.indexOf(l)==curLM);step(i<0?(d>0?0:g.length-1):i+d)};$('b0').addEventListener('click',()=>hop(-1));$('b1').addEventListener('click',()=>hop(1));$('b5').addEventListener('click',()=>tour<0?step(0):stopTour());$('b4').addEventListener('click',()=>orb(turn?0:1));$('b2').addEventListener('click',()=>zoom(.7));$('b3').addEventListener('click',()=>zoom(1.42));$('cp').addEventListener('click',()=>{if(S.mode=='orbit')flyTo({nm:$('bn').textContent,yaw:0},500);else{S.yaw=0;wake()}});$('cn').addEventListener('click',()=>step(tour+1));$('cx').addEventListener('click',()=>stopTour());
// 面板占住画面时，把全市视角拉远到放得下
function fitD(){const n=$('n'),a=small?innerWidth:innerWidth-(innerWidth<1181?96:196)-24-(innerWidth>1000?312:0)-(n.hidden?0:n.offsetWidth+12);return small?HD:Math.min(HD*1.7,HD*Math.max(1,WPX*innerHeight/760/a))}
function home(){air=0;stopTour();mark(null);select(null);$('i').hidden=true;flyTo({nm:CITYN,x:HX,y:HY,d:fitD(),yaw:0,p:HP_});sync()}
function center(){air=0;stopTour();flyTo({nm:CENT[0],x:CENT[1],y:CENT[2],d:CENT[3],yaw:CENT[4]||0,p:42});sync()}
$('v0').addEventListener('click',()=>{home();closeN()});$('v1').addEventListener('click',()=>{center();closeN()});
{const H=$('hp');$('hb').addEventListener('click',()=>H.showModal());$('hx').addEventListener('click',()=>H.close());H.addEventListener('click',e=>{if(e.target==H)H.close()});const A=[...H.querySelectorAll('nav button')],B=[...H.querySelectorAll('section>div')];A.forEach((b,i)=>b.addEventListener('click',()=>{A.forEach((q,j)=>press(q,i==j));B.forEach((d,j)=>d.hidden=i!=j);H.querySelector('section').scrollTop=0}))}
$('hd').addEventListener('click',()=>document.body.classList.add('bare'));$('sh').addEventListener('click',()=>document.body.classList.remove('bare'));
addEventListener('resize',size);function size(){ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=innerWidth<innerHeight?58:45;wake(3)}

/* ---------- 主循环：画面不变时不重绘 ---------- */
let pt=performance.now(),mT=0,qual=Q.px,slow=0;
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.1,(t-pt)/1000);pt=t;
  if(play){if(play==1)hour=(hour+dt*1.6)%24;else day=day+dt*18>365.9?1:day+dt*18;setSun()}if(turn&&S.mode=='orbit'&&!fly&&!ptr.size){S.yaw=(S.yaw+dt*7)%360;wake()}
  if(fly){fly.t=Math.min(1,fly.t+dt*1000/fly.ms);const k=fly.t<.5?4*fly.t**3:1-(-2*fly.t+2)**3/2,{a,b}=fly;S.x=lerp(a.x,b.x,k);S.y=lerp(a.y,b.y,k);S.dist=Math.exp(lerp(Math.log(a.d),Math.log(b.d),k))+fly.hi*Math.sin(PI*k);S.yaw=lerp(a.yaw,b.yaw,k);S.p=lerp(a.p,b.p,k);S.lh=fly.lh*k;if(fly.t>=1)fly=null;wake()}
  if(keys.size||joy.x||joy.y)drive(dt);
  if(t-schT>(pend?60:260)&&(dirty||pend)){schT=t;placeCam();schedule()}
  if(!dirty)return;dirty--;placeCam();if(shDirty&&sun.castShadow){ren.shadowMap.needsUpdate=true;shDirty=false}ren.render(sc,cam);OC.tick();labels();window.CUI&&CUI.frame();if(t-mT>120&&!$('n').hidden){mT=t;mini()}$('cp').firstElementChild.style.transform=`rotate(${-S.yaw}deg)`}
// 先用小底图出画面，再换成原尺寸
async function full(ot){const ov=await get('over.webp','blob'),t=await tex(ov);overMat.map=t;ot.dispose();mapImg=await createImageBitmap(ov,{resizeWidth:2048,resizeHeight:2048,resizeQuality:'high'}).catch(()=>mapImg);wake(3)}
async function start(){
  const[b,ov,k,f,l,m,p,mk]=await Promise.all([get('base.bin'),get('over0.webp','blob'),get('kit.bin'),get('far.bin'),get('lines.bin'),get('landmarks.json'),get('props.json'),get('mask.webp','blob')]);U.mk.value=await tex(mk);U.mk.value.needsUpdate=true;prog(90);
  base=b;kit=k;lines=l;LM=m;props=p;DEM=Float32Array.from(new Int16Array(bin(b.dem)),v=>v/4);for(const c of b.cells)cellInfo.set(c[0]+'_'+c[1],c);
  const ot=await tex(ov);overMat=groundMat(ot,true);mapImg=await createImageBitmap(ov,{resizeWidth:2048,resizeHeight:2048,resizeQuality:'high'}).catch(()=>null);
  // 圆比数据范围大的地方，用镜像的底图补一圈，只在淡出的边缘里看得到
  {const w=N*CS/8,m=25,F=v=>{v=((v%1600)+1600)%1600;return v>800?1600-v:v};for(let j=-4;j<12;j++)for(let i=-4;i<12;i++){if(i>=0&&i<8&&j>=0&&j<8)continue;const x0=X0+i*w,y0=Y0+j*w;if(Math.hypot(clamp(-19920,x0,x0+w)-(-19920),clamp(-27591,y0,y0+w)-(-27591))>123000)continue;
   const g=gridGeo(m+1,w,(a,c)=>DEM[F((j*m+c)*4)*801+F((i*m+a)*4)],0),uv=g.attributes.uv;for(let q=0;q<uv.count;q++)uv.setXY(q,F((i+uv.getX(q))*100)/800,F((j+uv.getY(q))*100)/800);const e=new T.Mesh(g,overMat);e.position.set(x0,0,-y0);G.ground.add(e)}}
  // 全市地形分 8×8 块，便于剔除
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){const g=gridGeo(101,ST*100,(a,c)=>DEM[(j*100+c)*801+i*100+a],0),uv=g.attributes.uv;for(let q=0;q<uv.count;q++)uv.setXY(q,(uv.getX(q)+i)/8,(uv.getY(q)+j)/8);const e=new T.Mesh(g,overMat);e.position.set(X0+i*ST*100,0,-(Y0+j*ST*100));G.ground.add(e)}
  prog(94);
  {const D=new DataView(bin(f.f)),n=D.byteLength/16,p=new Float32Array(n*3),d=new Float32Array(n*3),q=new Float32Array(n*2),o=new Float32Array(n*3);for(let i=0;i<n;i++){const e=i*16,x=D.getFloat32(e,1),y=D.getFloat32(e+4,1),a=D.getUint8(e+14)/256*PI;p.set([x,hBase(x,y)-1,-y],i*3);d.set([D.getUint16(e+8,1)/10,D.getUint16(e+10,1)/10,D.getUint16(e+12,1)/10+1],i*3);q.set([Math.cos(a),Math.sin(a)],i*2);o.set([D.getUint8(e+15),seed(x,y,rnd(i*1.3)),1],i*3)}farM=instMesh(UB,n,p,d,q,o,M.far,M.farD);farM.castShadow=false;G.lm.parent.add(farM)}
  wallL=new T.Mesh(lineGeo([l.cl],(x,y)=>hBase(x,y)+16,200),lineMat('#5b4a3a',1.5,.9));subL=new T.Mesh(lineGeo(l.sub,(x,y)=>hBase(x,y)+9),lineMat('#1f6fb2',1.7,.85));distL=new T.Mesh(lineGeo(b.dist.map(d=>d.p),(x,y)=>hBase(x,y)+12,300),lineMat('#fff6dc',.9,.9));for(const e of[wallL,subL,distL]){e.frustumCulled=false;e.renderOrder=3;sc.add(e)}
  cityWall();initLM();initTrees();prog(97);
  const sec=(h,L)=>DIR.push([h,L]);
  sec('区县',b.dist.map((d,i)=>[d.n,d.b.toLocaleString()+' 栋',()=>pickDist(i)]).sort((x,y)=>x[0].localeCompare(y[0],'zh')));sec('地标',LM.filter(l=>l.z.trim()&&l.q<4).map(l=>[l.z,l.e,()=>showLM(l)]));sec('街道乡镇',b.towns.slice().sort((x,y)=>x[0].localeCompare(y[0],'zh')).map(t=>[t[0],b.dist[t[4]].n,()=>flyTo({x:t[1],y:t[2],d:3200,p:38})]));
  for(const e of document.querySelectorAll('.nb'))e.textContent=b.total.toLocaleString();if(small)$('n').hidden=true;list();sync();size();setSun();S.x=HX;S.y=HY;S.dist=fitD();S.p=HP_;S.yaw=0;document.body.dataset.mode='orbit';
  requestAnimationFrame(frame);setTimeout(()=>{prog(100);$('ld').classList.add('x');document.body.classList.remove('ld');setTimeout(()=>$('ld').remove(),600);full(ot).catch(()=>0);document.body.dataset.ready='1';wake(3)},350)}
// 给 ui/city-ui.js 用的接口。经纬度换算与 geo.py 的横轴墨卡托一致（原点钟楼）
const EA=6378137,E2=.00669437999014,EP=E2/(1-E2),FM=p=>EA*((1-E2/4-3*E2*E2/64)*p-(3*E2/8+3*E2*E2/32)*Math.sin(2*p)+15*E2*E2/256*Math.sin(4*p)),M0=FM(34.26111*D2),
xy=(la,lo)=>{const p=la*D2,c=Math.cos(p),n=EA/Math.sqrt(1-E2*Math.sin(p)**2),t=Math.tan(p)**2,C=EP*c*c,a=(lo-108.94236)*D2*c;return[n*(a+(1-t+C)*a**3/6),FM(p)-M0+n*Math.tan(p)*(a*a/2+(5-t+9*C+4*C*C)*a**4/24)]},
ll=(x,y)=>{let la=34.26111+y/110900,lo=108.94236+x/(111320*Math.cos(la*D2));for(let i=0;i<6;i++){const q=xy(la,lo);la+=(y-q[1])/110900;lo+=(x-q[0])/(111320*Math.cos(la*D2))}return[la,lo]};
const pv=new T.Vector3();let AIR=null;const airL=()=>AIR||(AIR=LM.filter(l=>l.z.trim()).map(l=>Object.assign([l.z,l.x,l.y,l.d,0,0,0,l.t||'',l.te||''],{l})));
const clear=()=>{stopTour();mark(null);select(null);$('i').hidden=true};
window.CE={get NV(){return{air:airL()}},xy,ll,inside:(x,y)=>base.dist.some(d=>{let q=false;const P=d.p,n=P.length;for(let a=0,b=n-2;a<n;b=a,a+=2)if((P[a+1]>y)!=(P[b+1]>y)&&x<(P[b]-P[a])*(y-P[a+1])/(P[b+1]-P[a+1])+P[a])q=!q;return q}),
find:n=>{const q=n.trim().toLowerCase(),p=idx&&idx.find(p=>p[0].toLowerCase()==q||p[1]&&p[1].toLowerCase()==q);return p?[p[3],p[4]]:null},ready:loadIdx,here:()=>[focus.x,focus.y],draw:()=>wake(2),sync:()=>{sync();wake(2)},cur:()=>curLM<0?-1:airL().findIndex(a=>a.l==LM[curLM]),on:()=>!document.body.matches('.bare,.ld'),dist:()=>S.mode=='orbit'?S.dist:Math.max(40,camAlt()),
px:(x,y,h,k,r)=>{pv.set(x,hAt(x,y)+h,-y);const d=pv.distanceTo(cam.position),o=!k||OC.vis(k,pv,r);pv.project(cam);return[(pv.x+1)/2*innerWidth,(1-pv.y)/2*innerHeight,pv.z,d,o]},stop:clear,site:i=>{const l=airL()[i].l;if(small)$('n').hidden=true;goLM(l)},fly:(x,y,r)=>flyTo({x,y,d:r*1.6,p:36}),dedupe:N=>{for(const l of LM)if(N.some(n=>l.z.startsWith(n)))l.hide=1;wake(2)}};
// 供检查用
window.XA={S,cells,flyTo,setMode,step,select,wake,U,layers,get pend(){return pend},get fly(){return fly},info:ren.info,set(o){fly=null;Object.assign(S,o);wake(4)},sun(d,h){day=d;hour=h;setSun()},goRoad:n=>goRoad(rds.find(r=>r[0]==n)),click};
start().catch(e=>{$('lx').textContent='!';$('le').hidden=false;console.error(e)});
}
