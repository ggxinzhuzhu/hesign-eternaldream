// 精修建筑：汇丰总行大厦、中大李兆基建筑学大楼、兰芳园中环总店。靠近时才载入
window.FINE=(T,A)=>{
const{bin,U,cam,NOISE}=A,R=Math.PI/180,root=new T.Group();let DM=null,LMs=null;
// w：原来房子让开的范围（楼的局部坐标，米）；d：载入距离；h：楼高
const L=[{f:'hsbc',o:[-1016.33,-1463.4],a:-15.55,w:[[-41,40,-37,38]],d:3200,h:190},{f:'cuhk',o:[4360.43,13590.85],a:45.75,w:[[-42,40,-20,22]],d:2600,h:40},{f:'lfy',o:[-1602,-1202],a:-59.4,w:[[-15,11,-1,8.4]],d:1500,h:12}];
for(const s of L){s.c=Math.cos(s.a*R);s.s=Math.sin(s.a*R)}
const HF={'5_5p206':14}; // 旁边几栋按官方模型改正高度
const loc=(s,x,y)=>{x-=s.o[0];y-=s.o[1];return[x*s.c+y*s.s,-x*s.s+y*s.c]},hit=(s,x,y,e)=>{if(Math.abs(x-s.o[0])>90||Math.abs(y-s.o[1])>90)return false;const p=loc(s,x,y);return s.w.some(w=>p[0]>w[0]-e&&p[0]<w[1]+e&&p[1]>w[2]-e&&p[1]<w[3]+e)};
const me={root,L,hh:(k,i,p,h)=>HF[k+(p?'p':'b')+i]||h,
 load:async()=>{if(DM)return;DM=await fetch('fine/dem.json').then(r=>{if(!r.ok)throw Error('dem '+r.status);return r.json()}).catch(e=>(console.warn(e.message),[]))},
 dem(c){for(const p of DM||[])if(p.k==c.k)for(let j=0;j<p.d.length/p.w;j++)for(let i=0;i<p.w;i++)c.dem[(p.j+j)*c.dn+p.i+i]=p.d[j*p.w+i]/10}, // 官方 5 米地形
 cut:(x,y)=>L.some(s=>hit(s,x,y,0)),at:(x,y)=>L.find(s=>hit(s,x,y,1)),
 // 光线碰到哪一处（按外框），返回距离
 ray(r){let b=null;for(const s of L)if(s.g&&s.g.visible){const o=r.ray.clone();s.g.updateMatrixWorld();o.applyMatrix4(s.im=s.im||s.g.matrixWorld.clone().invert());const t=new T.Vector3();for(const w of s.hb||[]){if(o.intersectBox(w,t)){const d=t.distanceTo(o.origin);if(!b||d<b.d)b={d,s}}}}return b},
 link(LM){LMs=LM},
 view(wake,lm){const X=cam.position.x,Y=-cam.position.z,H=cam.position.y;for(const s of L){const d=Math.hypot(X-s.o[0],Y-s.o[1],H);if(d<s.d&&!s.g&&(s.ld||0)<3){s.ld=(s.ld||0)+10;get(s).then(()=>{s.ld=0;wake()}).catch(e=>{s.ld-=9;console.warn(s.f,e.message)})}
  if(s.g){const v=lm&&d<s.d*1.6;if(s.g.visible!=v){s.g.visible=v;wake()}const l=LMs&&LMs.find(l=>l.fn==s.f);if(l&&l.m&&l.m.visible==v){l.m.visible=!v;wake()}}}},
 get pend(){return L.some(s=>s.ld>=10)}};
async function get(s){const j=await fetch(`fine/${s.f}.json`).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
 const b=new Uint8Array(await new Response(new Blob([bin(j.z)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),n=j.nv,t=j.nt,V=[];let o=0;
 for(let k=0;k<5;k++){const a=new Uint16Array(b.buffer.slice(o,o+n*2));for(let i=1;i<n;i++)a[i]+=a[i-1];V.push(a);o+=n*2}
 const ix=new Int32Array(b.buffer.slice(o,o+t*12));o+=t*12;for(let i=1;i<ix.length;i++)ix[i]+=ix[i-1];const C=b.subarray(o,o+t*3);o+=t*3;const K=b.subarray(o,o+t);o+=t;const Q=new Uint16Array(b.buffer.slice(o,o+j.ng*18));
 const p=new Float32Array(t*9),c=new Float32Array(t*9),u=new Float32Array(t*6),a=new Float32Array(t*3),pow=Float32Array.from({length:256},(_,i)=>Math.pow(i/127.5,2.2));
 for(let i=0;i<t*3;i++){const v=ix[i],k=i/3|0,y=K[k],ph=y==1||y==2||y==18;p[i*3]=(V[0][v]-32768)/j.s;p[i*3+2]=-(V[1][v]-32768)/j.s;p[i*3+1]=(V[2][v]-32768)/j.s+j.zc;u[i*2]=ph?V[3][v]/65535:(V[3][v]-32768)/100;u[i*2+1]=ph?V[4][v]/65535:(V[4][v]-32768)/100;a[i]=y;for(let e=0;e<3;e++)c[i*3+e]=pow[C[e*t+k]]}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.computeVertexNormals();g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('aT',new T.BufferAttribute(a,1));smooth(g,p,a);
 const im=await new Promise((k,e)=>{const i=new Image;i.onload=()=>k(i);i.onerror=()=>e(Error('贴图'));i.src=`fine/${s.f}.webp`}),tx=new T.Texture(im);tx.encoding=T.sRGBEncoding;tx.anisotropy=8;tx.needsUpdate=true;
 const G=new T.Group(),m=new T.Mesh(g,mat(tx,j)),dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});m.castShadow=m.receiveShadow=true;dm.onBeforeCompile=railD;m.customDepthMaterial=dm;G.add(m);
 if(j.ng){const q=new Float32Array(j.ng*9);for(let i=0;i<q.length;i+=3){q[i]=(Q[i]-32768)/j.s;q[i+2]=-(Q[i+1]-32768)/j.s;q[i+1]=(Q[i+2]-32768)/j.s+j.zc}const e=new T.BufferGeometry();e.setAttribute('position',new T.BufferAttribute(q,3));e.computeVertexNormals();
  const gm=new T.MeshPhongMaterial({color:new T.Color(j.gc||'#8fb0a8').convertSRGBToLinear(),specular:0xc8d2d4,shininess:110,transparent:true,opacity:j.go||.3,depthWrite:false,side:T.DoubleSide});gm.onBeforeCompile=x=>{x.uniforms.uNt=U.night;x.fragmentShader='uniform float uNt;\n'+x.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.74,.42)*uNt*.22;')};const w=new T.Mesh(e,gm);w.renderOrder=2;G.add(w)}
 G.position.set(j.o[0],0,-j.o[1]);G.rotation.y=j.a*R;s.hb=(j.hb||[]).map(w=>new T.Box3(new T.Vector3(w[0],w[4],-w[3]),new T.Vector3(w[1],w[5],-w[2])));s.g=G;root.add(G)}
// uK：全市调淡颜色时，近看保留多少原色
const RAILF='bool rl(vec2 u){float px=max(fwidth(u.x),1e-4),py=max(fwidth(u.y),1e-4);float y=u.y;bool b=y>.93||abs(y-.62)<.03||abs(y-.31)<.03||y<.05;return b||abs(fract(u.x/1.5)-.5)*1.5<max(.025,px*.5);}\n';
function railD(s){s.vertexShader='attribute float aT;varying float vT;varying vec2 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=aT;vR=uv;');s.fragmentShader='varying float vT;varying vec2 vR;\n'+RAILF+s.fragmentShader.replace('#include <map_fragment>','if(int(vT+.5)==3&&!rl(vR))discard;')}
function mat(tx,j){const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uNt=U.night;s.uniforms.uMode=U.mode;s.uniforms.uA={value:tx};s.uniforms.uK={value:j.keep||.3};s.uniforms.uL={value:Array.from({length:5},(_,i)=>{const l=(j.li||[])[i];return l?new T.Vector4(l[0],l[2],-l[1],l[3]):new T.Vector4(0,-999,0,1)})};
 s.vertexShader='attribute float aT;varying float vT;varying vec3 vP,vNo;varying vec2 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=aT;vP=position;vNo=normal;vR=uv;');
 s.fragmentShader='uniform float uNt,uMode,uK;uniform sampler2D uA;uniform vec4 uL[5];varying float vT;varying vec3 vP,vNo;varying vec2 vR;vec3 gE=vec3(0.);float gF=0.;\n'+NOISE+RAILF+`
float ln(float v,float w,float px){return 1.-smoothstep(w,w+px,abs(fract(v)-.5)*2.);}
float hx(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {int y=int(vT+.5);vec3 a=abs(normalize(vNo)),w=vP;vec2 q=a.y>.6?w.xz:a.x>a.z?w.zy:w.xy;float px=fwidth(q.x)+fwidth(q.y),fe=1.-smoothstep(.015,.10,px),fd=1.-smoothstep(.10,.5,px),fm=1.-smoothstep(.3,1.3,px);vec3 k=diffuseColor.rgb;
 if(y==18){vec4 t=texture2D(uA,vR);if(t.a<.4)discard;k*=t.rgb;gE+=k*(.05+uNt*.75);}
 else if(y==1||y==2){vec4 t4=texture2D(uA,vR);if(t4.a<.4)discard;vec3 t=t4.rgb;float l=dot(t,vec3(.3,.6,.1)),bl=clamp((max(t.g,t.b)-t.r)/(l+.02),0.,1.),gl=(1.-smoothstep(.10,.24,l))*smoothstep(.02,.25,bl+(y==2?.2:0.));k*=t;k*=1.+(.10*ns(q*6.)+.08*ns(q*23.)-.09)*fe;gF=gl*.55;
  if(y==2){float z=w.y,b=z<54.?11.35:z<85.?58.4:z<118.?93.5:124.7,f=fract((z-b)/3.9),fl=floor((z-b)/3.9),bay=w.x/1.2;float gz=step(.03,f)*step(f,.70);vec2 c=vec2(floor(bay),fl);
   float mu=smoothstep(.93,.99,abs(fract(bay)-.5)*2.);k=mix(k,k*mix(1.,.55,mu*gz)+vec3(.02)*mu*gz,fd);
   float lit=step(.45,hx(vec2(floor(w.x/4.8),fl)))*(.55+.45*hx(c));gE+=vec3(1.,.80,.52)*uNt*gz*lit*.62*(.55+.45*ns(vec2(w.x*.9,w.y*1.7))+.25*l)*(1.-.5*mu);}
  else gE+=k*vec3(.62,.95,.9)*uNt*gl*1.7;gE+=k*.07*(1.-uNt);}
 else if(y==3){if(!rl(vR))discard;}
 else if(y==4){k*=.90+.2*mix(.5,ns(q*1.1)*.55+ns(q*5.)*.45,fm);k*=1.-.10*fm*smoothstep(.45,.8,ns(vec2(q.x*1.7,q.y*.12)));vec2 g=q/vec2(2.4,1.2),h=abs(fract(g)-.5)*2.;k*=1.-.22*fd*max(smoothstep(.985,.995,h.x),smoothstep(.97,.99,h.y));vec2 t=(fract(q/vec2(1.2,.6)+.5)-.5)*vec2(1.2,.6);k*=1.-.5*fe*(1.-smoothstep(.02,.035,length(t)));}
 else if(y==5){k*=.96+.08*mix(.5,ns(q*1.3)*.6+ns(vec2(q.x*2.2,q.y*.25))*.4,fm);}
 else if(y==6){vec2 g=q/vec2(1.2,1.);float mx=1.-smoothstep(.03,.03+px*1.2,abs(fract(g.x)-.5)*1.2),fl=floor(w.y/3.9);vec2 c=floor(g);k*=.75+.5*hx(c.xx);k=mix(k,vec3(.10,.11,.11),mx*fd);float it=.5+.5*ns(vec2(q.x*.8,w.y*1.4));gE+=vec3(1.,.78,.48)*uNt*(.25+.55*step(.35,hx(vec2(floor(q.x/3.6),fl))))*it*(1.-mx*.7);gF=.75*(1.-mx*fd);}
 else if(y==7){gE+=k*(.12+1.35*uNt);}
 else if(y==8){k*=.82+.32*mix(.5,ns(vec2(q.x*24.,q.y*1.1)),fe);float e=abs(fract(q.x/.14)-.5)*2.;k*=1.-.45*fd*smoothstep(.86,.95,e);}
 else if(y==9){float e=sin(q.x*6.2832/.09);k*=1.+.13*e*(1.-smoothstep(.012,.05,px));k=mix(k,k*vec3(.78,.66,.55),smoothstep(.60,.85,ns(q*2.3)*.7+ns(q*9.)*.3)*.6);}
 else if(y==10){vec2 g=q/vec2(.9,.9),h=abs(fract(g)-.5)*2.;k*=mix(1.,.90+.18*hx(floor(g)),fm);k*=1.-.25*fd*max(smoothstep(.975,.99,h.x),smoothstep(.975,.99,h.y));k*=.93+.14*mix(.5,ns(q*13.),fe);}
 else if(y==11){vec2 g=q/vec2(1.05,1.05),h=abs(fract(g)-.5)*2.;float e=max(h.x,h.y);k=mix(k,vec3(.55,.57,.57),smoothstep(.93,.97,e)*fd);vec2 z=abs(fract(q/.175)-.5)*2.;k*=1.+.25*fe*smoothstep(.85,.95,max(z.x,z.y));gF=.45;}
 else if(y==12){k*=.55+.75*mix(.5,ns(q*7.)*.6+ns(q*21.)*.4,fd);}
 else if(y==13){k*=1.+(.10*ns(vec2(q.x*40.,q.y*3.))-.05)*fe;gF=.10;}
 else if(y==14){vec2 g=q/vec2(.1,.1),h=abs(fract(g)-.5)*2.;k*=mix(1.,.9+.2*hx(floor(g)),fd);k*=1.-.3*fe*max(smoothstep(.86,.95,h.x),smoothstep(.86,.95,h.y));}
 else if(y==15){float e=fract(w.y/.15);k*=mix(1.,.55+.6*e,1.-smoothstep(.03,.12,px));}
 else if(y==16){float st=smoothstep(.45,.75,ns(vec2(q.x*1.3,q.y*.16)))*.5+smoothstep(.55,.85,ns(q*.7))*.4;k*=1.-.35*st*fm;k*=.95+.1*mix(.5,ns(q*9.),fe);}
 if(uNt>.01){float e=0.;for(int i=0;i<5;i++){float d=max(0.,1.-distance(w,uL[i].xyz)/uL[i].w);e+=d*d;}gE+=k*vec3(1.,.82,.56)*uNt*min(e*1.25,1.1);}
 if(uMode>.5)k=vec3(.62);diffuseColor.rgb=k;}`).replace('#include <fog_fragment>',`{vec3 p_=gl_FragColor.rgb;float n_=uK*(1.-smoothstep(120.,700.,length(vViewPosition)));\n#include <fog_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,p_,n_);}`).replace('#include <emissivemap_fragment>',`if(uMode<.5)totalEmissiveRadiance+=gE;
 if(gF>.01&&uMode<.5){vec3 v=normalize(vViewPosition),r=reflect(-v,normal);vec3 rw=(vec4(r,0.)*viewMatrix).xyz;float F=.10+.90*pow(1.-clamp(dot(v,normal),0.,1.),4.);vec3 sk=mix(vec3(.52,.58,.60),vec3(.20,.33,.52),clamp(rw.y*1.4,0.,1.));sk=mix(vec3(.16,.18,.18),sk,smoothstep(-.12,.10,rw.y+.12*ns(vP.xz*.2+rw.xz*5.)));totalEmissiveRadiance+=sk*F*gF*(1.-uNt*.96);}`)};
 m.customProgramCacheKey=()=>'fine';return m}
// 铜狮和圆管把法线抹平
function smooth(g,p,t){const N0=g.attributes.normal.array,mp=new Map(),n=t.length;for(let i=0;i<n;i++)if(t[i]==17||t[i]==12){const k=Math.round(p[i*3]*100)*7e9+Math.round(p[i*3+1]*100)*9e4+Math.round(p[i*3+2]*100);const a=mp.get(k);a?a.push(i):mp.set(k,[i])}
 const N1=N0.slice();for(const l of mp.values())if(l.length<60)for(const a of l){let x=0,y=0,z=0;for(const b of l){if(N0[a*3]*N0[b*3]+N0[a*3+1]*N0[b*3+1]+N0[a*3+2]*N0[b*3+2]>.72){x+=N0[b*3];y+=N0[b*3+1];z+=N0[b*3+2]}}const q=Math.hypot(x,y,z)||1;N1.set([x/q,y/q,z/q],a*3)}g.setAttribute('normal',new T.BufferAttribute(N1,3))}
return me};
