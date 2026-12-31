/* 小菇亭子：罗先生、袁女士、高校长等设计，放在 Milan 树木图书馆公园的圆形小场地上。
   木肋、编织横板、座椅、家具和铺地是 Sculta 零件（mushroom.bin）；支杆、檩条、折片和引路在这里生成。
   局部坐标和平面图一致：x 向右，y 向上（后侧），z 向上，入口在 -y。 */
{
const PO=[34.56,2221.36],AN=21.3*Math.PI/180,CA=Math.cos(AN),SA=Math.sin(AN),NAME='小菇亭子',NECK=[-10.95,2.25];
const toL=(x,y)=>{x-=PO[0];y-=PO[1];return[x*CA+y*SA,-x*SA+y*CA]},toW=(u,v)=>[PO[0]+u*CA-v*SA,PO[1]+u*SA+v*CA];
const inP=(x,y,m)=>{if(Math.abs(x-PO[0])>16||Math.abs(y-PO[1])>16)return false;const[u,v]=toL(x,y);return u*u+v*v<(7.08+m)**2||v<0&&v>NECK[0]-m&&Math.abs(u)<NECK[1]+m};
// 引擎种树、长草、放街道小品时来问
window.MOGU={no:(x,y,m=.15)=>inP(x,y,m)};
const init=async()=>{const X=c=>CE.X(c),T=THREE,gh=X('gh'),sc=X('sc'),lc=X('lc'),uni=X('uni'),cam=X('cam'),$=i=>document.getElementById(i);
const D=await PK.get('mushroom.bin');
let z0=-1e9;for(let i=0;i<48;i++)for(const r of[0,4,7.1]){const q=toW(r*Math.cos(i/48*6.2832),r*Math.sin(i/48*6.2832));z0=Math.max(z0,gh(...q))}z0+=.07;
const G=new T.Group();G.position.set(PO[0],z0,-PO[1]);G.rotation.y=AN;sc.add(G);
// ---- 材质：木头带细纹，夜里里面亮灯
const MC={wood:'#f2c795',wood2:'#e9ba85',wood3:'#f8d2a4',slat:'#eec08c',deck:'#d08f63',deck2:'#b5744a',deck3:'#d99a6e',oak:'#b98350',oak2:'#a87443',walnut:'#7a4a2e',dark:'#2b2c2e',umb:'#26272a',cream:'#ece3d3',steel:'#aeb3b6',brass:'#b08a4a',conc:'#bdbab4',gravel:'#a1988a',post:'#4b5863',rail:'#6b7780'},M={};
const GR={wood:1,wood2:1,wood3:1,slat:1,deck:1,deck2:1,deck3:1,oak:1,oak2:1,walnut:1,gravel:2,conc:3},LIT=/^(wood\d?|slat|deck\d?|oak2?|walnut|cream|brass|steel|v)$/;
const mat=(k,o)=>{if(M[k])return M[k];const m=new T.MeshLambertMaterial(o||{color:lc(MC[k])}),g=GR[k]||0,li=LIT.test(k)?(k==='v'?.12:.34):0;m.customProgramCacheKey=()=>'mogu'+g+'/'+li;
 m.onBeforeCompile=s=>{s.uniforms.uE=uni.uE;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 mP;').replace('#include <begin_vertex>','#include <begin_vertex>\nmP=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 mP;uniform float uE;float mh(vec2 q){return fract(sin(dot(q,vec2(12.99,78.23)))*43758.5);}float mn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mh(i),mh(i+vec2(1,0)),f.x),mix(mh(i+vec2(0,1)),mh(i+1.),f.x),f.y);}')
 .replace('#include <color_fragment>','#include <color_fragment>\n'+(g===1?'float mf=1.-smoothstep(.004,.03,fwidth(mP.x)+fwidth(mP.y));diffuseColor.rgb*=1.+mf*((mn(vec2(mP.z*46.,(mP.x+mP.y)*2.2))-.5)*.26+(mn(vec2(mP.z*150.,(mP.x-mP.y)*5.))-.5)*.14);':g===2?'float mf=1.-smoothstep(.02,.09,fwidth(mP.x)+fwidth(mP.z));diffuseColor.rgb*=1.+(mn(mP.xz*34.)-.5)*.5*mf+(mn(mP.xz*1.3)-.5)*.12;':g===3?'{vec2 q=mP.xz/1.18,w=fwidth(q)+.0004,f=abs(fract(q)-.5);float j=max(smoothstep(.5-.009-w.x,.5-.004,f.x),smoothstep(.5-.009-w.y,.5-.004,f.y));diffuseColor.rgb*=(1.-.24*j*(1.-smoothstep(.05,.3,w.x+w.y)))*(.96+.08*mh(floor(q+.5)))*(.96+.08*mn(mP.xz*3.));}':''))
 .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(li?`totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.09)+vec3(1.,.66,.36)*uE*${li.toFixed(2)});`:''))};return M[k]=m};
// ---- Sculta 零件
const by=(s,A)=>{if(typeof s!=='string')return new A(s.buffer.slice(s.byteOffset,s.byteOffset+s.byteLength));const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
const P={};for(const g in D.K){P[g]=new T.Group();for(const m in D.K[g]){const[p,n,i,c]=D.K[g][m],p_=by(p,Int16Array),n_=by(n,Int8Array),a=new T.BufferGeometry(),f=new Float32Array(p_.length),q=new Float32Array(p_.length);for(let k=0;k<f.length;k++){f[k]=p_[k]/2000;q[k]=n_[k]/100}a.setAttribute('position',new T.BufferAttribute(f,3));a.setAttribute('normal',new T.BufferAttribute(q,3));a.setIndex(new T.BufferAttribute(by(i,c<65536?Uint16Array:Uint32Array),1));const e=new T.Mesh(a,mat(m));e.castShadow=g!=='pave';e.receiveShadow=true;P[g].add(e)}G.add(P[g])}
// ---- 引路：从圆形铺装接到主步道，顺着地面放坡
{const p=[],n=[],W=NECK[1],K=9,hz=v=>{const t=Math.max(0,Math.min(1,(-6.4-v)/(-6.4-NECK[0])));let g=-1e9;for(const u of[-W,0,W])g=Math.max(g,gh(...toW(u,v)));return(-.012)*(1-t)+(g+.045-z0)*t},Q=(a,b,c,d,m)=>{for(const q of[a,b,c,a,c,d]){p.push(...q);n.push(...m)}};
 for(let k=0;k<K;k++){const a=-6.4+(NECK[0]+6.4)*k/K,b=-6.4+(NECK[0]+6.4)*(k+1)/K,A=hz(a),B=hz(b);Q([-W,B,-b],[W,B,-b],[W,A,-a],[-W,A,-a],[0,1,0]);Q([-W,B-.5,-b],[-W,B,-b],[-W,A,-a],[-W,A-.5,-a],[-1,0,0]);Q([W,B,-b],[W,B-.5,-b],[W,A-.5,-a],[W,A,-a],[1,0,0])}
 const B=hz(NECK[0]),b=-NECK[0];Q([-W,B-.5,b],[W,B-.5,b],[W,B,b],[-W,B,b],[0,0,1]);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n),3));const e=new T.Mesh(g,mat('conc'));e.receiveShadow=true;P.pave.add(e)}
// ---- 屋面：支杆、两道檩条、折片
const RF=new T.Group();G.add(RF);
const rods=L=>{const p=[],n=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();for(const[A,B,r,sd]of L){a.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize();b.set(0,0,1);if(Math.abs(a.z)>.9)b.set(0,1,0);b.addScaledVector(a,-a.dot(b)).normalize();c.crossVectors(a,b);const R=[];for(let i=0;i<sd;i++){const t=(i+.5)/sd*6.28318;R.push([b.x*Math.cos(t)+c.x*Math.sin(t),b.y*Math.cos(t)+c.y*Math.sin(t),b.z*Math.cos(t)+c.z*Math.sin(t)])}
 for(let i=0;i<sd;i++){const u=R[i],v=R[(i+1)%sd],q=[[A,u],[A,v],[B,v],[A,u],[B,v],[B,u]];for(const[o,w]of q){p.push(o[0]+w[0]*r,o[1]+w[1]*r,o[2]+w[2]*r);n.push(...w)}}
 for(let i=1;i+1<sd;i++)for(const w of[R[0],R[i],R[i+1]]){p.push(B[0]+w[0]*r,B[1]+w[1]*r,B[2]+w[2]*r);n.push(a.x,a.y,a.z)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n),3));return g};
const po=[],ra=[],V=[],SP=.285;
D.R.forEach(([y,q],i)=>{y/=1000;const tp=[],lw=[];for(let k=0;k<q.length;k+=4){const a=[q[k]/1000,q[k+1]/1000,-y],b=[q[k+2]/1000,q[k+3]/1000,-y],l=Math.hypot(b[0]-a[0],b[1]-a[1]),s=1-.2/l;po.push([a,b,.024,8]);tp.push(b);lw.push([a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s,-y])}
 for(let k=0;k+1<tp.length;k++){const a=tp[k],b=tp[k+1],c=lw[k],d=lw[k+1],m=(u,v,t)=>[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t,-y];ra.push([m(a,b,-.02),m(a,b,1.02),.011,5],[c,d,.011,5],[m(a,b,.5),m(c,d,.5),.009,4]);
  // 折片：每一格 5 到 7 片，屋脊垂直于木肋；相邻两格错开，形成效果图里的缝
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.atan2(b[1]-a[1],b[0]-a[0]),n=Math.max(3,Math.round((L-.07)/.112)),st=(L-.07)/n;for(let j=0;j<n;j++){const s=(.035+st*(j+.5))/L;V.push([a[0]+(b[0]-a[0])*s-Math.sin(t)*.02,a[1]+(b[1]-a[1])*s+Math.cos(t)*.02,-y+((k+i)%2?.012:-.012),t,st/.112])}}});
for(const[l,k]of[[po,'post'],[ra,'rail']]){const e=new T.Mesh(rods(l),mat(k));e.castShadow=true;e.receiveShadow=true;RF.add(e)}
const vg=new T.BufferGeometry(),VP=new Float32Array(72),VN=new Float32Array(72),VC=new Float32Array(72);vg.setAttribute('position',new T.BufferAttribute(VP,3));vg.setAttribute('normal',new T.BufferAttribute(VN,3));vg.setAttribute('color',new T.BufferAttribute(VC,3));
const cT=lc('#cbc9c5'),cB=lc('#eabf90');
// f=0 夏季展平合拢，f=1 冬季折起打开
const fold=f=>{const w=.0555-.021*f,h=.012+.052*f,z=.137,e=.004;let o=0;const quad=(a,b,c,d,col)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);for(const q of[a,b,c,a,c,d]){VP.set(q,o);VN.set(n.map(x=>x/l),o);VC.set([col.r,col.g,col.b],o);o+=3}};
 for(const s of[-1,1]){const a=[s*w,0,-z],b=[s*w,0,z],c=[0,h,z],d=[0,h,-z],dn=q=>[q[0],q[1]-e,q[2]];s<0?quad(a,b,c,d,cT):quad(b,a,d,c,cT);s<0?quad(dn(d),dn(c),dn(b),dn(a),cB):quad(dn(c),dn(d),dn(a),dn(b),cB)}
 for(const k of['position','normal','color'])vg.attributes[k].needsUpdate=true};
const VM=new T.InstancedMesh(vg,mat('v',{vertexColors:true}),V.length),o3=new T.Object3D(),cc=new T.Color();V.forEach(([x,y,z,t,s],i)=>{o3.position.set(x,y,z);o3.rotation.set(0,0,t);o3.scale.set(s,1,1);o3.updateMatrix();VM.setMatrixAt(i,o3.matrix);const j=.93+.14*(Math.abs(Math.sin(i*12.99)*43758.5)%1);VM.setColorAt(i,cc.setRGB(j,j,j))});VM.frustumCulled=false;VM.castShadow=VM.receiveShadow=true;RF.add(VM);
let F=0,fa=0;fold(0);const setF=v=>{F=v;const f0=fa,t0=performance.now(),k=++setF.k,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,g=()=>{if(k!==setF.k)return;const t=calm?1:Math.min(1,(performance.now()-t0)/900);fa=f0+(v-f0)*t*t*(3-2*t);fold(fa);re();if(t<1)requestAnimationFrame(g)};g();lab()};setF.k=0;
// 阴影只在镜头动时重算，折片变化时请引擎重画
const re=()=>{try{X("key0='';sun.shadow.needsUpdate=true")}catch(e){}CE.draw()};
// ---- 机位
const cap=$('cap');
// 说明卡打开时把画面往上挪，别挡住亭子
const vw=(a,d,h,ty)=>{const m_=innerWidth<=760,c_=!cap.hidden,mo=m_?1.75:c_?1.3:1,w=toW(Math.sin(a)*d*mo,-Math.cos(a)*d*mo),A=new T.Vector3(w[0],z0+ty+(h-ty)*mo,-w[1]),B=new T.Vector3(PO[0],z0+ty,-PO[1]),u=new T.Vector3().subVectors(B,A),k=u.length()*(m_?.17:c_?.2:0);u.normalize();const up=new T.Vector3(0,1,0).addScaledVector(u,-u.y).normalize().multiplyScalar(-k);A.add(up);B.add(up);A.y=Math.max(A.y,z0+1.6);X('flyTo')(A,B,0)},look=()=>open?vw(.42,13,17,.4):vw(.5,18.5,5.2,1.9);
// ---- 说明卡里的三个按钮
const bx=document.createElement('div');bx.className='rg';bx.id='mg';bx.hidden=true;bx.style.gridTemplateColumns='1fr 1fr 1fr';const B=['','',''].map(()=>{const b=document.createElement('button');b.type='button';b.style.padding='0 6px';bx.append(b);return b});cap.querySelector('.rg').before(bx);
let open=false;function lab(){B[0].textContent=F?'合拢折片':'打开折片';B[1].textContent=open?'盖上屋顶':'掀开屋顶';B[2].textContent='走进去'}
const roof=v=>{open=v;RF.visible=!v;P.rib.visible=!v;re();lab()};
B[0].onclick=()=>{if(open)roof(false);setF(F?0:1)};B[1].onclick=()=>{roof(!open);look()};B[2].onclick=async()=>{roof(false);const w=toW(-.3,-7.6);await X('toWalk')(w[0],-w[1]);X(`yaw=${Math.PI+AN};pit=.02;look()`)};lab();
const isM=()=>!cap.hidden&&cap.querySelector('b').textContent===NAME;let was=false;
const chk=()=>{const m=isM();if(bx.hidden===m)bx.hidden=!m;if(m&&!was)look();if(!m&&was&&open)roof(false);was=m};new MutationObserver(chk).observe(cap,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden']});
// ---- 搜索
const NV=X('NV');NV.allp&&NV.allp.push([NAME,...PO,6,'小菇亭子 蘑菇亭 Mushroom Pavilion']);
// ---- 远处不画细节
const R=X('re'),r0=R.render.bind(R),far=()=>{const d=Math.hypot(cam.position.x-PO[0],cam.position.y-z0,cam.position.z+PO[1])*Math.tan(cam.fov*Math.PI/360)/.384;G.visible=d<6000;P.fur.visible=d<260;RF.children[1].visible=d<420;VM.visible=d<2200};R.render=(s,c)=>{if(s===sc)far();return r0(s,c)};
Object.assign(window.MOGU,{G,fold:setF,roof,look,vw,z0,toW});document.body.dataset.mogu=1;re();chk();if(was)look()};
const wait=()=>{if(window.CE&&document.body.dataset.ready==='1')init().catch(e=>console.warn('小菇亭子没有加载',e));else setTimeout(wait,200)};wait();
}
