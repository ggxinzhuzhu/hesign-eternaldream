// 海角潮音 Tidal Edge（设计：廖先生）—— 鲤鱼门石矿场的细部地形和建筑，只在镜头靠近时载入建筑
window.TIDAL=(T,A)=>{ // A：主程序给的材质、相机和工具
const{bin,U,cam,DX,NOISE,groundMat}=A,WX=7591.8,WY=-817.2,F32=T.Float32BufferAttribute;
let G=null,B=null,ld=0,grp=null,near=null,mats=[];const root=new T.Group();
const i16=(s,k)=>{const a=new Int16Array(bin(s)),f=new Float32Array(a.length);for(let i=0;i<a.length;i++)f[i]=a[i]/k;return f};
const tri=(H,n,u,v)=>{let i=u|0,j=v|0;if(i>n-2)i=n-2;if(j>n-2)j=n-2;const a=u-i,b=v-j,k=j*n+i;return a+b<=1?H[k]+(H[k+1]-H[k])*a+(H[k+n]-H[k])*b:H[k+n+1]+(H[k+n]-H[k+n+1])*(1-a)+(H[k+1]-H[k+n+1])*(1-b)};
const inI=(x,y)=>x>=G.i[0]&&x<=G.i[1]&&y>=G.i[2]&&y<=G.i[3],inO=(x,y)=>G&&x>=G.o[0]&&x<=G.o[1]&&y>=G.o[2]&&y<=G.o[3];
const me={root,get ready(){return!!G},
 async load(){if(G)return;const o=await fetch('tidal/ground.json').then(r=>{if(!r.ok)throw Error('tidal '+r.status);return r.json()});o.HO=i16(o.ho,50);o.H=i16(o.h,200);o.HW=i16(o.hw,200);o.R=new Uint8Array(bin(o.r));o.T=await A.tex(new Blob([bin(o.tx)],{type:'image/webp'}));o.ho=o.h=o.hw=o.r=o.tx=null;G=o},
 h(x,y){if(!inO(x,y))return null;if(inI(x,y)){const n=G.i[4],k=(n-1)/(G.i[1]-G.i[0]);return tri(G.HW,n,(x-G.i[0])*k,(y-G.i[2])*k)}return tri(G.HO,G.o[4],(x-G.o[0])/5,(y-G.o[2])/5)},
 // 设计范围内原来的房子和树让开
 cut:(x,y)=>G&&x>7512&&x<7672&&y>-890&&y<-752,noTree(x,y){if(!G||!inI(x,y))return false;const n=G.i[4],k=(n-1)/240,i=Math.round((x-G.i[0])*k),j=Math.round((y-G.i[2])*k);return G.R[j*n+i]>40||G.H[j*n+i]<9||me.cut(x,y)&&G.H[j*n+i]<20},
 touch(L){for(let i=0;i<L.length;i+=2)if(inO(L[i],L[i+1]))return true;return false},
 roads(L,Z){if(!me.touch(L))return[[L,Z]];const bad=(x,y)=>x>7495&&me.cut(Math.max(x,7513),y)||inI(x,y)&&me.rk(x,y)>40&&y<-700,o=[];let a=[],z=[];const end=()=>{if(z.length>1)o.push([a,z]);a=[];z=[]};for(let i=0;i<Z.length;i++){const x=L[i*2],y=L[i*2+1];if(i){const u=L[i*2-2],v=L[i*2-1],m=Math.floor(Math.hypot(x-u,y-v)/6);for(let e=1;e<=m;e++){const f=e/(m+1),X=u+(x-u)*f,Y=v+(y-v)*f;bad(X,Y)?end():(a.push(X,Y),z.push(Z[i-1]+(Z[i]-Z[i-1])*f))}}bad(x,y)?end():(a.push(x,y),z.push(Z[i]))}end();return o},
 rk(x,y){const n=G.i[4],k=(n-1)/240;return G.R[Math.round((y-G.i[2])*k)*n+Math.round((x-G.i[0])*k)]},
 rect:()=>[7280,-920,7960,-240],
 ground(t,cx,cy){ // 替换原来 40 米一格的地面
  grp=new T.Group();const n=G.o[4],P=[],V=[],I=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=G.o[0]+i*5,y=G.o[2]+j*5;P.push(x,G.HO[j*n+i],-y);V.push((x-cx)/8000,(y-cy)/8000)}
  for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const x=G.o[0]+i*5,y=G.o[2]+j*5;if(x>=G.i[0]&&x<G.i[1]&&y>=G.i[2]&&y<G.i[3])continue;const a=j*n+i;I.push(a,a+1,a+n,a+1,a+n+1,a+n)}
  const g=new T.BufferGeometry();g.setAttribute('position',new F32(P,3));g.setAttribute('uv',new F32(V,2));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,groundMat(t,false));grp.add(m);
  const N=G.i[4],s=240/(N-1),p=new Float32Array(N*N*3),u=new Float32Array(N*N*2),r=new Float32Array(N*N),J=new Uint32Array((N-1)*(N-1)*6);let q=0;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,R=G.R[k]/255,e=i&&j&&i<N-1&&j<N-1?R:0,a=Math.sin(i*12.9+j*78.2)*43758.5,b=Math.sin(i*39.3+j*11.1)*24634.6;p.set([G.i[0]+(i+((a-Math.floor(a))-.5)*.75*e)*s,G.H[k],-(G.i[2]+(j+((b-Math.floor(b))-.5)*.75*e)*s)],k*3);u[k*2]=i/(N-1);u[k*2+1]=j/(N-1);r[k]=R}
  for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i,h=G.H;if(Math.abs(h[a]-h[a+N+1])<Math.abs(h[a+1]-h[a+N]))J.set([a,a+1,a+N+1,a,a+N+1,a+N],q);else J.set([a,a+1,a+N,a+1,a+N+1,a+N],q);q+=6}
  const g2=new T.BufferGeometry();g2.setAttribute('position',new T.BufferAttribute(p,3));g2.setAttribute('uv',new T.BufferAttribute(u,2));g2.setAttribute('aK',new T.BufferAttribute(r,1));g2.setIndex(new T.BufferAttribute(J,1));g2.computeVertexNormals();
  me.gm=me.gm||site();const m2=new T.Mesh(g2,me.gm);grp.add(m2);m2.castShadow=true;for(const e of[m,m2])e.receiveShadow=true;root.add(grp);if(near)grp.add(near)},
 drop(){if(!grp)return;if(near)grp.remove(near);root.remove(grp);grp.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material!=me.gm)o.material.dispose()}});grp=null},
 view(d,wake){ // d：镜头到石矿场的距离
  if(!grp)return;if(d<3600&&!B&&ld<3){ld+=10;fetch('tidal/build.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(j=>{B=j;build();if(grp)grp.add(near);ld=0;wake()}).catch(e=>{ld=ld-10+1;console.warn('海角潮音',e.message)})}
  if(near){const v=d<4200;if(near.visible!=v){near.visible=v;wake()}const p=d<700;if(near.plants.visible!=p){near.plants.visible=p;wake()}}}};
const ROCKF=`
float rkH(vec3 w){return ns(w.xy*vec2(.9,.35)+w.z*.7)*.7+ns(w.zy*vec2(.9,.35)+w.x*.6)*.7+ns(w.xy*vec2(2.7,1.3)+w.z*2.1)*.28+ns(w.zy*vec2(2.7,1.3)+w.x*2.)*.28;}
float vq(vec2 p,out float id){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=vec2(hs(i+g),hs(i+g+17.3));vec2 r=g+.15+.7*o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=hs(i+g+5.1);}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
vec3 rockC(vec3 w,vec3 n,float px){vec3 a=abs(n);vec2 q=a.x>a.z?w.zy:w.xy;if(a.y>.75)q=w.xz;float up=step(.75,a.y),id,id2,fd=1.-smoothstep(.1,.7,px),fe=1.-smoothstep(.02,.16,px);
 vec2 j=vec2(ns(q*.21+4.),ns(q*.19+40.))-.5;float c=vq((q+j*2.6)*vec2(.42,mix(.13,.34,up)),id),c2=vq((q+j*1.4)*vec2(1.15,mix(.42,1.05,up)),id2),g1=smoothstep(.42,.62,ns(q*.37+7.)),g2=smoothstep(.40,.65,ns(q*.8+21.));
 vec3 k=mix(vec3(.50,.42,.33),vec3(.68,.60,.48),ns(q*vec2(.16,.05)+3.));k=mix(k,vec3(.42,.36,.31),smoothstep(.55,.8,ns(q*vec2(.33,.045)))*.7*(1.-up));k=mix(k,vec3(.63,.47,.31),smoothstep(.6,.85,ns(q*.11+9.))*.55);k=mix(k,vec3(.74,.70,.62),smoothstep(.60,.78,ns(q*vec2(.21,.035)+31.))*.6);
 k*=.86+.26*mix(id,.5,up*.6);k*=mix(1.,mix(1.,mix(.60,.86,up)+mix(.40,.14,up)*smoothstep(0.,.05,c),g1),fd);k*=mix(1.,mix(1.,mix(.70,.88,up)+mix(.3,.12,up)*smoothstep(0.,.05,c2),g2)*(.88+.24*id2),fe);k*=.86+.28*mix(.5,ns(q*3.1)*.5+ns(q*9.7)*.5,fe);return k;}
`;
function site(){const m=groundMat(G.T,false),f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.vertexShader='attribute float aK;varying float vRk;varying vec3 vNo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRk=aK;vNo=normal;');
  s.fragmentShader=s.fragmentShader.replace('vec3 tx2(','varying float vRk;varying vec3 vNo;'+ROCKF+'vec3 tx2(').replace('diffuseColor.rgb=mix(mix(pv,gr,veg),K*.62,red)*(.72+.56*mac);',`{float pxl=fwidth(vW.x)+fwidth(vW.y)+fwidth(vW.z);vec3 nn=normalize(vNo);float vg=smoothstep(.02,.16,(K.g-max(K.r,K.b))/max(K.g,.01));
    vec3 pp=K*(.9+.2*ns(vW.xz*3.)*(1.-smoothstep(.05,.4,pxl)));float rr=clamp(max(vRk*1.6-.15,1.-smoothstep(.45,.72,nn.y)),0.,1.)*(1.-wat);vec3 rc=pow(rockC(vW,nn,pxl),vec3(2.2))*1.25;rc=mix(rc,vec3(.22,.20,.17),(1.-smoothstep(.2,1.3,vW.y))*.6);
    float moss=smoothstep(.62,.84,nn.y)*vg*smoothstep(3.,6.,vW.y);vec3 base=mix(pp,gr,vg*(1.-smoothstep(.0,.5,-1.)));base=mix(pp,gr*1.05,vg);diffuseColor.rgb=mix(base,mix(rc,gr,moss),rr);}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition),fn=normalize(cross(dx,dy));if(dot(fn,normal)<0.)fn=-fn;float pz=fwidth(vW.x)+fwidth(vW.y)+fwidth(vW.z),kk=clamp(max(vRk*1.6-.15,1.-smoothstep(.45,.72,normalize(vNo).y)),0.,1.)*step(.1,vW.y);float hh=rkH(vW),f2=1.-smoothstep(.2,1.4,pz);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gd=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);vec3 bn=normalize(abs(dt)*normal+gd*.9*f2);normal=normalize(mix(normal,normalize(bn+fn*.75),kk));}`)};
 m.customProgramCacheKey=()=>'tidalG';return m}
function geo(p,flat){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.computeVertexNormals();return g}
function world(s){const f=i16(s,200),o=new Float32Array(f.length);for(let i=0;i<f.length;i+=3){o[i]=f[i]+WX;o[i+1]=f[i+2];o[i+2]=-(f[i+1]+WY)}return o}
function build(){near=new T.Group();
 // 实体：每个三角面带颜色和材质类型
 const p=world(B.p),n=p.length/3,c8=new Uint8Array(bin(B.c)),t8=new Uint8Array(bin(B.t)),c=new Float32Array(n*3),t=new Float32Array(n);for(let i=0;i<n;i++){const k=i/3|0;t[i]=t8[k];for(let e=0;e<3;e++)c[i*3+e]=Math.pow(c8[k*3+e]/255,2.2)}
 const g=geo(p);g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('aT',new T.BufferAttribute(t,1));smooth(g,p,t,n);
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uNt=U.night;s.uniforms.uMode=U.mode;s.vertexShader='attribute float aT;varying float vT;varying vec3 vP,vNo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=aT;vP=position;vNo=normal;');
  s.fragmentShader='uniform float uNt,uMode;varying float vT;varying vec3 vP,vNo;\n'+NOISE+ROCKF+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {int y=int(vT+.5);vec3 a=abs(normalize(vNo)),w=vP;vec2 q=a.y>.6?w.xz:a.x>a.z?w.zy:w.xy;float px=fwidth(q.x)+fwidth(q.y),fe=1.-smoothstep(.02,.14,px),fd=1.-smoothstep(.12,.6,px),id;vec3 k=diffuseColor.rgb;
   if(y==1){k*=.86+.28*mix(.5,ns(q*5.)*.6+ns(q*19.)*.4,fe);k=mix(k,k*vec3(1.12,1.,.86),smoothstep(.5,.8,ns(q*.9))*.5);}
   else if(y==2){float e=vq(q*vec2(2.1,2.7)+ns(q*1.7)*.35,id);k*=mix(1.,.72+.62*id,fd);k=mix(k,k*mix(vec3(1.1,.92,.72),vec3(.92,.95,1.),id),fd*.8);k=mix(k,vec3(.36,.31,.24),(1.-smoothstep(.02,.12,e))*.75*fd);}
   else if(y==3){float e=vq(q*5.5,id);k*=mix(1.,.9+.2*ns(q*2.),fd);k=mix(k,mix(vec3(.20,.15,.11),vec3(.50,.42,.32),id),smoothstep(.22,.34,e)*step(.55,id)*.8*fe);}
   else if(y==4){k*=.82+.32*mix(.5,ns(vec2(q.x*1.3,q.y*22.)),fe);}
   else if(y==5){float r=floor(q.y/.5);vec2 b=a.y>.6?vec2(q.x/.95+.5*mod(floor(q.y/.6),2.),q.y/.6):vec2(q.x/1.1+.5*mod(r,2.),q.y/.5),f=abs(fract(b)-.5);k*=mix(1.,.84+.30*hs(floor(b)),fd);k*=1.-.38*fd*max(smoothstep(.47,.49,f.x),smoothstep(.455,.485,f.y));k*=.92+.16*mix(.5,ns(q*9.),fe);}
   else if(y==8)k=pow(rockC(w,normalize(vNo),px),vec3(2.2))*1.2*(diffuseColor.r*2.8);
   else if(y==9){k*=.93+.14*mix(.5,ns(q*1.7)*.6+ns(q*11.)*.4,fd);}
   else if(y==10){k*=.95+.10*ns(w.xz*1.3+w.y);k*=.93+.14*mix(.5,ns(q*24.),fe);}
   else if(y==11){vec2 f=abs(fract(q/vec2(1.2,.6))-.5);k*=1.-.16*fd*max(smoothstep(.485,.495,f.x),smoothstep(.47,.49,f.y));}
   if(uMode>.5)k=vec3(.62);diffuseColor.rgb=k;}`).replace('#include <emissivemap_fragment>',`{int y=int(vT+.5);if(y==7)totalEmissiveRadiance+=vec3(1.,.74,.42)*(.35+1.5*uNt);
   else if((y==9||y==0||y==4||y==11)&&vP.y>7.5&&vP.x>7556.&&vP.x<7640.&&-vP.z>-818.)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.34)*(.10+uNt*.85);}`)};
 m.customProgramCacheKey=()=>'tidalB';const M=new T.Mesh(g,m);M.castShadow=M.receiveShadow=true;near.add(M);
 // 平台地面用同一张贴图
 const f=world(B.f);near.plants=new T.Group();near.add(near.plants);
 {const u=new Float32Array(f.length/3*2),k=new Float32Array(f.length/3);for(let i=0;i<f.length/3;i++){u[i*2]=(f[i*3]-G.i[0])/240;u[i*2+1]=(-f[i*3+2]-G.i[2])/240}const e=geo(f);e.setAttribute('uv',new T.BufferAttribute(u,2));e.setAttribute('aK',new T.BufferAttribute(k,1));const q=new T.Mesh(e,me.gm);q.receiveShadow=true;near.add(q)}
 // 水池、玻璃
 const wm=new T.MeshPhongMaterial({color:DX.lc('#33454a'),specular:0xaabbbb,shininess:180});near.add(new T.Mesh(geo(world(B.w)),wm));
 const gm=new T.MeshPhongMaterial({color:DX.lc('#6f8286'),specular:0xcfd8da,shininess:120,transparent:true,opacity:.30,depthWrite:false,side:T.DoubleSide});gm.onBeforeCompile=s=>{s.uniforms.uNt=U.night;s.fragmentShader='uniform float uNt;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.70,.38)*uNt*.55;')};const gl=new T.Mesh(geo(world(B.g)),gm);gl.renderOrder=2;near.add(gl);
 // 花草：银芒、鼠尾草、蓍草、草丛、狼尾草、菜
 const SP=[[.80,.72,.55,.55,.55,.34,1.5,9],[.46,.36,.62,.38,.46,.30,.85,10],[.84,.66,.16,.40,.46,.24,.7,9],[.40,.50,.24,.32,.42,.20,.5,8],[.66,.55,.30,.46,.48,.26,1.0,9],[.34,.52,.20,.24,.40,.16,.42,8]],mm=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});mm.onBeforeCompile=DX.noBack;mm.customProgramCacheKey=()=>'tidalV';let sd=5;const R=()=>(sd=sd*16807%2147483647)/2147483647,o=new T.Object3D();
 SP.forEach((s,k)=>{const L=B.v.filter(v=>v[0]==k);if(!L.length)return;const P=[],C=[],Nn=[];for(let i=0;i<s[7]*2;i++){const a=R()*6.28,r=R()*.22,x=Math.cos(a)*r,z=Math.sin(a)*r,h=s[6]*(.65+R()*.5),b=h*(.2+R()*.3),w=.022+R()*.02,X=x+Math.cos(a)*b,Z=z+Math.sin(a)*b,nx=-Math.sin(a)*w,nz=Math.cos(a)*w,tip=i%2||k==3?1:0,m=.62,mx=x+(X-x)*m*.8,mz=z+(Z-z)*m*.8,A=[[x-nx,0,z-nz,0],[x+nx,0,z+nz,0],[mx+nx,h*m,mz+nz,0],[mx-nx,h*m,mz-nz,0]],fw=tip?1.5:.7,D=[[mx-nx*fw,h*m,mz-nz*fw,1],[mx+nx*fw,h*m,mz+nz*fw,1],[X,h*1.02,Z,1]];
   for(const v of[A[0],A[1],A[2],A[0],A[2],A[3],D[0],D[1],D[2]]){P.push(v[0],v[1],v[2]);Nn.push(0,1,0);const j=v[3]?0:3,sh=v[3]?1:.55+.45*v[1]/s[6];C.push(Math.pow(s[j]*sh,2.2),Math.pow(s[j+1]*sh,2.2),Math.pow(s[j+2]*sh,2.2))}}
  const g=new T.BufferGeometry();g.setAttribute('position',new F32(P,3));g.setAttribute('normal',new F32(Nn,3));g.setAttribute('color',new F32(C,3));const I=new T.InstancedMesh(g,mm,L.length);L.forEach((v,i)=>{o.position.set(WX+v[1],v[3],-(WY+v[2]));o.rotation.set(0,i*2.4,0);o.scale.setScalar(v[4]);o.updateMatrix();I.setMatrixAt(i,o.matrix)});I.receiveShadow=true;I.frustumCulled=false;near.plants.add(I)});
 // 崖上灌木和禅园的松
 const lm=new T.MeshLambertMaterial({map:DX.atlas,alphaTest:.42,side:T.DoubleSide,vertexColors:true});lm.onBeforeCompile=DX.noBack;lm.customProgramCacheKey=()=>'leaf';const pdm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:DX.atlas,alphaTest:.42,side:T.DoubleSide});
 const inst=(L,g,f)=>{const I=new T.InstancedMesh(g,lm,L.length),c=new T.Color();L.forEach((v,i)=>{f(v,i);o.updateMatrix();I.setMatrixAt(i,o.matrix);const b=.7+(i*.37%1)*.4;I.setColorAt(i,c.setRGB(b*.95,b,b*.78))});I.customDepthMaterial=pdm;I.castShadow=I.receiveShadow=true;I.frustumCulled=false;near.add(I)};
 inst(A.touch?B.s.filter((_,i)=>i%3==0):B.s,DX.PL[0],(v,i)=>{o.position.set(WX+v[0],v[2]-v[3]*2.6,-(WY+v[1]));o.rotation.set(0,i*1.7,0);o.scale.set(v[3]*1.15,v[3],v[3]*1.15)});
 inst(B.n,DX.PL[2],(v,i)=>{o.position.set(WX+v[0],v[2],-(WY+v[1]));o.rotation.set(0,i*1.3,0);o.scale.set(v[3]*1.25,v[3]*.8,v[3]*1.25)});B=1}
// 穹顶、灯塔、柱子等曲面把法线抹平；石片和石块保持棱角
function smooth(g,p,t,n){const N0=g.attributes.normal.array,mp=new Map(),ok=k=>k==10||k==3||k==0;for(let i=0;i<n;i++){if(!ok(t[i]))continue;const k=Math.round(p[i*3]*100)+','+Math.round(p[i*3+1]*100)+','+Math.round(p[i*3+2]*100);const a=mp.get(k);a?a.push(i):mp.set(k,[i])}
 const N1=N0.slice();for(const L of mp.values())if(L.length<40)for(const a of L){let x=0,y=0,z=0;for(const b of L){const d=N0[a*3]*N0[b*3]+N0[a*3+1]*N0[b*3+1]+N0[a*3+2]*N0[b*3+2];if(d>.8){x+=N0[b*3];y+=N0[b*3+1];z+=N0[b*3+2]}}const l=Math.hypot(x,y,z)||1;N1.set([x/l,y/l,z/l],a*3)}g.setAttribute('normal',new T.BufferAttribute(N1,3))}
return me};
