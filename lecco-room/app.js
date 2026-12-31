// 莱科小屋。这里是“我的房间”和整体界面，其他房间在 flat.js。x 从窗墙到衣柜墙，y 从门墙到床头墙，z 向上（米）。three 里是 (x, z, -y)。
import * as T from 'three';
import {OrbitControls} from './lib/controls/OrbitControls.js';
import {EffectComposer} from './lib/postprocessing/EffectComposer.js';
import {RenderPass} from './lib/postprocessing/RenderPass.js';
import {GTAOPass} from './lib/postprocessing/GTAOPass.js';
import {OutputPass} from './lib/postprocessing/OutputPass.js';
import {ROOMS,PASS,BLOCK,roomAt,materials,buildFlat} from './flat.js';
import {RoomEnvironment} from './lib/environments/RoomEnvironment.js';
import {catRoom,CAT_INFO} from './catroom.js';
/*背景纯灰 #e4e4e4：先反算色调映射，显示出来才是准确的灰*/const GREY=()=>new T.Color().setRGB(.8169/ren.toneMappingExposure,.8169/ren.toneMappingExposure,.8169/ren.toneMappingExposure);
const $=i=>document.getElementById(i),L=5.42,W=3.14,H=3.44,V=(x,y,z)=>new T.Vector3(x,z,-y),D=Math.PI/180;
const coarse=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---------- 画布贴图 ---------- */
function tex(w,h,draw,rx=0,ry=0){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rx){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)}return t}
const hsl=(h,s,l)=>`hsl(${h} ${s}% ${l}%)`;
// 人字拼地板：6:1 的木条，与墙成 45°
const FX=-.5,FW=L+.5,PX=460,parquet=tex(Math.round(FW*PX),Math.round(W*PX),(g,w,h)=>{
  g.fillStyle='#6d4f36';g.fillRect(0,0,w,h);const n=6,s=.071*PX;g.translate(w/2,h/2);g.rotate(-Math.PI/4);
  const plank=(x,y,ww,hh)=>{const t=R(),l=37+R()*13,c=hsl(25+t*8,24+R()*9,l);g.save();g.translate(x*s,y*s);g.beginPath();g.rect(.7,.7,ww*s-1.4,hh*s-1.4);g.clip();g.fillStyle=c;g.fillRect(0,0,ww*s,hh*s);
    const len=Math.max(ww,hh)*s;if(hh>ww){g.translate(ww*s,0);g.rotate(Math.PI/2)}
    for(let i=0;i<13;i++){const yy=R()*s;g.strokeStyle=`rgba(${R()<.65?'74,44,22':'245,220,180'},${.06+R()*.16})`;g.lineWidth=.5+R()*1.4;g.beginPath();g.moveTo(0,yy);g.bezierCurveTo(len*.3,yy+R()*5-2.5,len*.6,yy+R()*5-2.5,len,yy+R()*4-2);g.stroke()}g.restore()};
  for(let j=-90;j<90;j++)for(let k=-9;k<9;k++){const x=j+2*n*k,y=j;if(Math.hypot(x,y)*s<w*.75){plank(x,y,n,1);plank(x+n,y+1-n,1,n)}}});
const wood=(a,b)=>tex(512,512,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<230;i++){const x=R()*w;g.strokeStyle=b;g.globalAlpha=.02+R()*.05;g.lineWidth=2+R()*14;g.beginPath();g.moveTo(x,0);const d=R()*18-9;g.bezierCurveTo(x+d,h*.3,x-d,h*.7,x,h);g.stroke()}},1.4,.55);
function flower(g,x,y,s){for(let i=0;i<5;i++){const a=i*1.257+x;g.fillStyle='#f6f1e4';g.beginPath();g.ellipse(x+Math.cos(a)*s*.62,y+Math.sin(a)*s*.62,s*.55,s*.42,a,0,7);g.fill()}g.fillStyle='#c79a2a';g.beginPath();g.arc(x,y,s*.2,0,7);g.fill()}
const floral=tex(1024,1024,(g,w)=>{g.fillStyle='#c7962f';g.fillRect(0,0,w,w);
  const wrap=(x,y,f)=>{for(const dx of[-w,0,w])for(const dy of[-w,0,w]){g.save();g.translate(x+dx,y+dy);f();g.restore()}};
  const bunch=(x,y,a,s)=>wrap(x,y,()=>{g.rotate(a);g.scale(s,s);g.strokeStyle='#33402a';g.lineWidth=2.6;for(let i=-3;i<4;i++){g.beginPath();g.moveTo(0,62);g.quadraticCurveTo(i*4,20,i*17,-14-(3-Math.abs(i))*9);g.stroke();g.beginPath();g.moveTo(0,58);g.lineTo(i*8,92-Math.abs(i)*3);g.stroke()}for(const[p,q]of[[-52,-8],[-30,-34],[0,-48],[30,-34],[52,-8],[-20,-6],[20,-8],[0,-22]])flower(g,p,q,15)});
  const sprig=(x,y,a,s)=>wrap(x,y,()=>{g.rotate(a);g.scale(s,s);g.strokeStyle='#33402a';g.lineWidth=2.4;g.beginPath();g.moveTo(-34,22);g.quadraticCurveTo(0,8,34,-22);g.stroke();g.fillStyle='#2f3d2b';for(const[p,q,r]of[[-14,2,-.9],[4,-10,-1.2],[14,10,.5]]){g.beginPath();g.ellipse(p,q,17,7,r,0,7);g.fill()}flower(g,36,-24,8)});
  const bud=(x,y,a)=>wrap(x,y,()=>{g.rotate(a);g.strokeStyle='#4a5230';g.lineWidth=2;g.beginPath();g.moveTo(-18,6);g.lineTo(16,-4);g.stroke();flower(g,18,-6,8);flower(g,4,-10,6)});
  [[150,170,.2],[660,120,-.3],[400,430,.35],[900,470,-.2],[170,720,-.35],[650,760,.25]].forEach(a=>bunch(...a,1));[[400,130,.4],[900,190,2.6],[660,440,.1],[130,440,2.9],[420,780,.5],[910,790,-.4]].forEach(a=>sprig(...a,1));[[290,290,.3],[540,270,2],[780,310,.6],[280,590,1.2],[540,610,.2],[790,620,2.4],[60,900,.4],[300,930,2.1],[540,940,.5],[800,950,1.5]].forEach(a=>bud(...a))},1.15,1.15);
const hound=tex(256,256,(g,w)=>{g.fillStyle='#eeeae2';g.fillRect(0,0,w,w);g.fillStyle='#161616';const u=w/8;for(let i=0;i<2;i++)for(let j=0;j<2;j++){const x=i*4*u,y=j*4*u;g.fillRect(x,y,2*u,2*u);for(const[a,b]of[[2,0],[0,2]])for(let k=0;k<2;k++){g.beginPath();const p=x+(a+(a?k:0))*u,q=y+(b+(b?k:0))*u;if(a){g.moveTo(p,q+u);g.lineTo(p+u,q);g.lineTo(p+u,q+u);g.lineTo(p,q+2*u)}else{g.moveTo(p+u,q);g.lineTo(p+2*u,q);g.lineTo(p+u,q+u);g.lineTo(p,q+u)}g.fill()}}},1,1);
const dots=(bg,fg)=>tex(256,256,(g,w)=>{g.fillStyle=bg;g.fillRect(0,0,w,w);for(let i=0;i<9;i++){const x=(i%3)*85+30+(i%2)*12,y=(i/3|0)*85+36;for(let k=0;k<5;k++){g.fillStyle=fg;g.beginPath();g.arc(x+Math.cos(k*1.257)*9,y+Math.sin(k*1.257)*9,6.5,0,7);g.fill()}g.fillStyle='#c9a55a';g.beginPath();g.arc(x,y,4,0,7);g.fill()}},4,4);
const ceilT=tex(1024,1024,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);g.strokeStyle='#b9b5ae';g.lineWidth=5;g.strokeRect(0,0,w,w);g.strokeStyle='#f6f4f0';g.lineWidth=2;g.strokeRect(5,5,w-10,w-10)},1,1);
const weave=c=>tex(128,128,(g,w)=>{g.fillStyle=c;g.fillRect(0,0,w,w);for(let i=0;i<1500;i++){g.fillStyle=R()<.5?'#0002':'#fff3';g.fillRect(R()*w,R()*w,3,1)}},5,5);
const leafT=tex(1024,1024,(g,w)=>{g.fillStyle='#8fb0dd';g.fillRect(0,0,w,w);for(let i=0;i<5200;i++){const x=R()*w,y=R()*w;if(y<150+60*Math.sin(x/90)&&R()<.8)continue;const l=14+R()*24;g.fillStyle=hsl(105+R()*30,32,l);g.save();g.translate(x,y);g.rotate(R()*7);for(let k=-2;k<3;k++){g.save();g.rotate(k*.5);g.beginPath();g.ellipse(0,-15,4.5,16,0,0,7);g.fill();g.restore()}g.restore()}for(let i=0;i<46;i++){const x=R()*w,y=180+R()*800;for(let k=0;k<16;k++){g.fillStyle='#efe9df';g.beginPath();g.arc(x+(R()-.5)*(3+k*.7),y+k*2.6,2.4,0,7);g.fill()}}});
const shutT=tex(512,1024,(g,w,h)=>{for(let y=0;y<h;y+=32){const k=g.createLinearGradient(0,y,0,y+32);k.addColorStop(0,'#8d7458');k.addColorStop(.5,'#a98d6c');k.addColorStop(1,'#5f4c39');g.fillStyle=k;g.fillRect(0,y,w,32);if(y%96==0){g.fillStyle='#7f9be0';for(let x=6;x<w;x+=20)g.fillRect(x,y+1,12,4)}}});
const flagT=tex(300,200,(g,w,h)=>{['#d62a2a','#ef8a22','#f2d32c','#2f8a3c','#2b4fa8','#6b2c86'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,i*h/6,w,h/6+1)});['#111','#6b4423','#6cc3e8','#f0a9bd','#fff'].forEach((c,i)=>{const d=130-i*24;g.fillStyle=c;g.beginPath();g.moveTo(0,h/2-d);g.lineTo(d,h/2);g.lineTo(0,h/2+d);g.fill()})});

const shadeT=tex(1024,256,(g,w,h)=>{g.fillStyle='#f3ebe0';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.strokeStyle=R()<.5?'#fffdf8':'#cfc0ae';g.globalAlpha=.15+R()*.4;g.lineWidth=.6+R()*2.5;const x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+R()*60-30,y+R()*80-40);g.lineTo(x+R()*90-45,y+R()*120-60);g.stroke()}});
/* ---------- 材质 ---------- */
const M={},m=(n,c,r=.7,o={})=>M[n]=new T.MeshStandardMaterial({color:c,roughness:r,envMapIntensity:.25,...o}),two={side:T.DoubleSide};
m('wall','#e6e2dc',.95,{shadowSide:T.DoubleSide});m('ceil','#eeebe6',.95,{map:ceilT,shadowSide:T.DoubleSide});m('floor','#ffffff',.55,{map:parquet});m('skirt','#2a1d17',.5);m('cut','#3b352f',1);
m('cherry','#fff',.45,{map:wood('#83502c','#4a2208')});m('cherry2','#fff',.5,{map:wood('#94572a','#4c2207')});m('edge','#d08a48',.5);m('oakveneer','#fff',.5,{map:wood('#a87f5a','#5a3a22')});
m('floral','#fff',.95,{map:floral,...two});m('floralp','#efe0d8',.95,{map:dots('#efe2da','#d9a0a4')});m('floralw','#fff',.95,{map:dots('#f3eee6','#a5705a')});m('dotgrey','#fff',.55,{map:dots('#6d6c74','#f4f2ee')});m('hound','#fff',.9,{map:hound});m('rug','#fff',1,{map:weave('#a9a59c')});
m('kraft','#b98d62',.9);m('kraftd','#7d5a3a',.9);m('steel','#b9bcbf',.32,{metalness:.85,envMapIntensity:.9});m('gold','#b99a55',.4,{metalness:.5});m('stone','#4a4643',.6);
for(const[n,c,r]of[['white','#eeece8',.5],['clearw','#dfe3e4',.4],['pvc','#e9e8e6',.4],['doorwhite','#e4e0da',.5],['cream','#e4dcc8',.45],['creambox','#d8d0b4',.8],['paper','#f1efe9',.9],['black','#1b1a1b',.55],['grey','#9b9ca0',.7],['sheetgrey','#85807e',.95],['slate','#4a4d54',.85],['navyblk','#1d1f29',.95],['navy','#2b3a5c',.8],['blue','#1557d6',.45],['bluedark','#1d3f73',.7],['royal','#1a2aa8',.9],['teal','#2e9c8f',.6],['red','#cf3a1c',.4],['redcloth','#b3261e',.95],['green','#35b23a',.5],['greencloth','#4d7a34',.95],['greenbag','#0f6b4c',.6],['lime','#a9cf62',.95],['lime2','#7fb63c',.7],['pink','#e8b3ae',.5],['lilac','#8f7fc4',.7],['purple','#6d35a8',.95],['brown','#6e4540',.95],['brownp','#a5703f',1],['brownd','#5a3a22',1],['tan','#b58a55',1],['banana','#d8ad3a',.7],['fur','#8a7a74',1],['storage','#a9adb6',.85],['tote','#77787a',.9],['feltgrey','#8b8b8a',1],['coat','#55565a',.6],['coatb','#26272b',.6],['creamc','#ddd3ad',.8],['shoeA','#d8d4cc',.9],['shoeB','#bfa9a0',.9],['shoeC','#a9a6a4',.9]])m(n,c,r);
M.lime.color.set('#b0a63a');
const gl=(n,c,o)=>m(n,c,.12,{transparent:true,opacity:o,depthWrite:false,envMapIntensity:.8});gl('glass','#9fb8c8',.14);gl('clear','#e6edf0',.38);gl('greyglass','#8d929a',.6);gl('redglass','#a5202c',.7);
m('bulb','#fff',1,{emissive:'#fff1dc',emissiveIntensity:4});m('shade','#f7efe4',.9,{emissive:'#fffaf2',emissiveIntensity:1.1,emissiveMap:shadeT,map:shadeT,...two});m('blind','#9a98a0',.5,two);m('flag','#fff',.9,{map:flagT,...two});m('shut','#fff',.8,{map:shutT});
M.leaf=new T.MeshBasicMaterial({map:leafT});
materials(M,m,tex,wood,R);M.leaf2=new T.MeshBasicMaterial({map:leafT});for(const n in M)M[n].name=n;

/* ---------- 场景 ---------- */
const box=$('v'),ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.toneMapping=T.NeutralToneMapping;box.append(ren.domElement);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.03,80),pm=new T.PMREMGenerator(ren);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
const OBJ=[],items=[];
// 说明：名称、尺寸、依据（2 照片清楚，1 只见一部分或已简化，0 没拍到）、备注
function reg(g,name,size,ev,note,day=0){g.userData={name,size,ev,note,day};sc.add(g);items.push(g);return g}
const add=(g,geo,mat,cs=1,rs=1)=>{const o=new T.Mesh(geo,M[mat]);o.castShadow=!!cs;o.receiveShadow=!!rs;g.add(o);return o};
let REF=null;// 设了 REF 时，面自动朝向这个点
function quad(g,a,b,c,d,mat,uv){if(REF){const n=V(...b).sub(V(...a)).cross(V(...c).sub(V(...a)));if(n.dot(V(...REF).sub(V(...a)))<0)[b,d]=[d,b]}const q=new T.BufferGeometry().setFromPoints([a,b,c,d].map(p=>V(...p)));q.setIndex([0,1,2,0,2,3]);q.setAttribute('uv',new T.Float32BufferAttribute(uv||[0,0,1,0,1,1,0,1],2));q.computeVertexNormals();return add(g,q,mat)}
const bx=(g,x0,x1,y0,y1,z0,z1,mat)=>{const o=add(g,new T.BoxGeometry(x1-x0,z1-z0,y1-y0),mat);o.position.copy(V((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));return o};
{ // 墙、地、顶：单面朝内，从外面看自动剖开
  const w=OBJ.walls=reg(new T.Group,'墙面',`房间约 ${L} × ${W} 米`,2,'尺寸由五张照片联合反推，误差估计在几厘米到十几厘米。');
  const X0=[.95,2.45,2.8];
  REF=[2.7,1.6,1.7];quad(w,[0,W,0],[0,X0[1],0],[0,X0[1],H],[0,W,H],'wall');quad(w,[0,X0[0],0],[0,0,0],[0,0,H],[0,X0[0],H],'wall');quad(w,[0,X0[1],X0[2]],[0,X0[0],X0[2]],[0,X0[0],H],[0,X0[1],H],'wall');
  REF=[-.25,1.7,1.4];quad(w,[-.5,X0[1],0],[-.5,X0[0],0],[-.5,X0[0],.95],[-.5,X0[1],.95],'wall');quad(w,[0,X0[1],0],[-.5,X0[1],0],[-.5,X0[1],X0[2]],[0,X0[1],X0[2]],'wall');quad(w,[-.5,X0[0],0],[0,X0[0],0],[0,X0[0],X0[2]],[-.5,X0[0],X0[2]],'wall');quad(w,[-.5,X0[1],X0[2]],[-.5,X0[0],X0[2]],[0,X0[0],X0[2]],[0,X0[1],X0[2]],'wall');
  REF=[2.7,1.6,1.7];quad(w,[L,W,0],[0,W,0],[0,W,H],[L,W,H],'wall');quad(w,[L,0,0],[L,W,0],[L,W,H],[L,0,H],'wall');
  quad(w,[0,0,0],[3,0,0],[3,0,H],[0,0,H],'wall');quad(w,[3.8,0,0],[L,0,0],[L,0,H],[3.8,0,H],'wall');quad(w,[3,0,2.1],[3.8,0,2.1],[3.8,0,H],[3,0,H],'wall');
  REF=null;const f=reg(new T.Group,'人字拼木地板','木条约 7 × 42 厘米，与墙成 45°',2,'木纹和色差是按照片色调生成的，不是逐块对应。'),u=x=>(x-FX)/FW,q=(a,b,c,d)=>quad(f,[a,c,0],[b,c,0],[b,d,0],[a,d,0],'floor',[u(a),c/W,u(b),c/W,u(b),d/W,u(a),d/W]);q(0,L,0,W);q(-.5,0,.95,2.45);
  const c=OBJ.ceil=reg(new T.Group,'吊顶','层高约 3.44 米，60 厘米方板',2,'分格约 60 厘米，正好用来核对整个房间的比例。'),k=(x,y)=>[(x-.40)/.6,(y-.63)/.605];quad(c,[0,W,H],[L,W,H],[L,0,H],[0,0,H],'ceil',[...k(0,W),...k(L,W),...k(L,0),...k(0,0)]);M.ceil.map.wrapS=M.ceil.map.wrapT=T.RepeatWrapping;
  const s=reg(new T.Group,'深色踢脚线','高约 9 厘米',2,''),z=.09,t=.014;bx(s,0,t,0,.95,0,z,'skirt');bx(s,0,t,2.45,W,0,z,'skirt');bx(s,-.5,0,2.45-t,2.45,0,z,'skirt');bx(s,-.5,0,.95,.95+t,0,z,'skirt');bx(s,-.5,-.5+t,.95,2.45,0,z,'skirt');bx(s,0,L,W-t,W,0,z,'skirt');bx(s,L-t,L,0,W,0,z,'skirt');bx(s,0,2.92,0,t,0,z,'skirt');bx(s,3.87,L,0,t,0,z,'skirt');
  const e=new T.Group,b=.1;sc.add(e);OBJ.cap=e;[[-b,0,-b,W+b],[L,L+b,-b,W+b],[0,L,-b,0],[0,L,W,W+b]].forEach(([a,c,d,g])=>quad(e,[a,d,H],[c,d,H],[c,g,H],[a,g,H],'cut').castShadow=false);
  const p=reg(new T.Group,'温控器和插座','',2,'');for(const[a,y,zz,ww]of[[0,.86,1.05,.13]])bx(p,0,.018,y-ww/2,y+ww/2,zz-.04,zz+.04,'steel'),bx(p,.018,.021,y-.03,y+.03,zz-.028,zz+.028,'black');for(const[x,zz]of[[.2,.33],[3.52,.83]])bx(p,x-.05,x+.05,W-.012,W,zz-.035,zz+.035,'steel'),bx(p,x-.028,x+.028,W-.015,W-.012,zz-.025,zz+.025,'black');
  const v=reg(new T.Group,'墙上圆形盖板','直径约 15 厘米',2,''),o=add(v,new T.CylinderGeometry(.075,.075,.012,40),'cream');o.rotation.z=Math.PI/2;o.position.copy(V(L-.006,.26,3.27));OBJ.vent=v;
  const out=add(new T.Group,new T.PlaneGeometry(7,7),'leaf',0,0);out.rotation.y=Math.PI/2;out.position.copy(V(-3.2,1.7,2.1));sc.add(out);OBJ.leaf=out;
}
const dec=(b,A)=>{if(typeof b!=='string')return new A(b.buffer.slice(0));const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new A(u.buffer)};
function kitGroup(K,k){const g=new T.Group;for(const e of K[k]){const q=dec(e.p,Int16Array),p=Float32Array.from(q,x=>x/5000),n=Float32Array.from(dec(e.n,Int8Array),x=>x/127),uv=new Float32Array(p.length/3*2),geo=new T.BufferGeometry;
  for(let i=0,j=0;i<p.length;i+=3,j+=2){const a=Math.abs(n[i]),b=Math.abs(n[i+1]),c=Math.abs(n[i+2]);if(b>=a&&b>=c){uv[j]=p[i];uv[j+1]=p[i+2]}else if(a>c){uv[j]=p[i+2];uv[j+1]=p[i+1]}else{uv[j]=p[i];uv[j+1]=p[i+1]}}
  geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('normal',new T.BufferAttribute(n,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(new T.BufferAttribute(dec(e.i,Uint32Array),1));add(g,geo,M[e.m]?e.m:'grey',!/glass|clear|bulb/.test(e.m))}return g}
// 布料：平铺后在边缘垂下
function cloth(x0,x1,y0,y1,z,dl,dr,df,puff,amp){const nx=96,ny=110,P=[],U=[],I=[],n=(x,y)=>Math.sin(x*7.1+y*3.3)*.45+Math.sin(x*3.1-y*8.3+1)*.35+Math.sin(x*15+y*11)*.2+Math.sin(y*19-x*6)*.14+Math.sin(x*31+Math.sin(y*9)*2)*.10+Math.sin(y*37+Math.sin(x*13)*3)*.09;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const s=x0-dl+(x1-x0+dl+dr)*i/nx,t=y0-df+(y1-y0+df)*j/ny;let x=s,y=t,d=0;const fold=(e,r)=>e<=0?[0,0]:e<r*1.57?[Math.sin(e/r)*r,r*(1-Math.cos(e/r))]:[r,r+e-r*1.57],r=.05;
    if(s<x0){const[a,b]=fold(x0-s,r);x=x0-a;d+=b}if(s>x1){const[a,b]=fold(s-x1,r);x=x1+a;d+=b}if(t<y0){const[a,b]=fold(y0-t,r);y=y0-a;d=Math.max(d,b)+Math.min(d,b)*.35}
    const u=Math.min(1,Math.max(0,(x-x0)/(x1-x0))),v=Math.min(1,Math.max(0,(y-y0)/(y1-y0))),w=Math.min(1,16*u*(1-u))*Math.min(1,16*v*(1-v)+.15),e=n(s,t);
    const o=d>0?amp*.7*e:0;P.push(...V(x+(s<x0?-Math.abs(o):s>x1?Math.abs(o):0),y-(t<y0?Math.abs(o):0),z+puff*w+amp*e*(d>0?.3:1)-d).toArray());U.push(s,t)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1;I.push(a,b,c+1,a,c+1,c)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
const at=(g,x,y,a=0,z=0)=>(g.position.copy(V(x,y,z)),g.rotation.y=a*D,g);
function build(K,F){OBJ.flat=buildFlat(K,F,{V,M,kitGroup,quad,bx,sc,items,D,L,W,H});const k=n=>kitGroup(K,n);
  reg(k('bed'),'实木床','约 1.27 × 2.0 米，床头高 1.05 米',2,'按宽度推测是 120 × 200 的床垫。');
  add(reg(new T.Group,'黄色碎花床罩','',2,'花型按照片重画，位置不是逐朵对应。',1),cloth(2.12,3.36,1.09,3.02,.59,.09,.2,.16,.0,.009),'floral');
  const dv=reg(new T.Group,'黄色碎花被子','',2,'褶皱是示意。',2);add(dv,cloth(2.09,3.38,1.10,2.68,.635,.23,.16,.17,.07,.034),'floral');
  const ty=reg(k('toys'),'枕头、玩偶和拖鞋','',1,'玩偶只做了大致形状。',2);
  reg(k('wardrobe'),'三门衣柜','约 1.47 × 0.58 × 2.6 米',2,'宽和高来自照片，深度按常见的 58 厘米取值。');
  const wd=(x,y,s)=>{const g=reg(k('wdoor'),'衣柜门','每扇约 49 厘米宽',2,'可以开合。');g.position.copy(V(x,y,0));if(s<0)g.scale.z=-1;g.userData.s=s;return g};OBJ.wd=[wd(4.82,3.10,-1),wd(4.82,2.12,1),wd(4.82,1.63,1)];
  M.cherry2.side=M.edge.side=T.DoubleSide;
  reg(k('inwd'),'衣柜里的衣物','',1,'衣服和收纳包只表示位置、颜色和大小。',1);
  reg(k('desk'),'白色书桌','约 1.06 × 0.58 × 0.74 米',2,'');
  at(reg(k('fold'),'折叠桌','约 0.82 × 0.38 米',2,'入住当天放在窗洞里。',1),-.075,1.37,0);
  at(reg(k('fold'),'折叠桌','约 0.82 × 0.38 米',2,'后来搬到了衣柜旁边。',2),5.08,.66,90).scale.set(.98,1,1.45);
  at(reg(k('chair'),'蓝色转椅','座高约 47 厘米',2,'',1),.98,.50,20);at(reg(k('chair'),'蓝色转椅','座高约 47 厘米',2,'',2),.70,.50,12);
  at(reg(k('chair2'),'黑色椅子','',1,'大部分被纸箱挡住，椅腿是推测的。',2),4.78,.62,0);
  at(reg(k('lounge'),'红色管架躺椅','宽约 70 厘米',1,'后半部分被桌子挡住，按同类躺椅补全。',2),.02,1.70,0);
  reg(k('radiator'),'铸铁暖气片','高约 1 米',1,'片数被纸箱挡住，按约 10 片推测。');
  OBJ.door=reg(k('rdoor'),'白色房门','门扇约 0.80 × 2.09 米',2,'可以开合。');OBJ.door.position.copy(V(3.80,-.02,0));reg(k('casing'),'门套','外沿高 2.17 米',2,'全屋比例用标准门高做参照。');
  reg(k('window'),'窗户','洞口约 1.50 × 1.82 米',2,'墙很厚，窗洞深约 50 厘米。');const sh=reg(k('sash'),'开着的窗扇','',2,'');sh.position.copy(V(-.42,2.40,0));sh.rotation.y=-100*D*-1;OBJ.sash=sh;
  const lp=OBJ.lamp=reg(k('lamp'),'吊灯','灯罩直径约 38 厘米',2,'');lp.position.copy(V(2.53,1.52,2.765));const pts=[];for(let i=0;i<=14;i++){const t=i/14;pts.push(new T.Vector2(.193+.010*Math.pow(2*t-1,2)-.004,-.155+.31*t))}const lg=new T.LatheGeometry(pts,72),lpz=lg.attributes.position;for(let i=0;i<lpz.count;i++){const a=i*12.9898,q=1+(Math.sin(a)*.5+Math.sin(i*.37)*.5)*.012;lpz.setX(i,lpz.getX(i)*q);lpz.setZ(i,lpz.getZ(i)*q)}lg.computeVertexNormals();add(lp,lg,'shade',0,0);lp.traverse(o=>o.castShadow=false);
  reg(k('desk2'),'书桌上的东西','',1,'台灯、电脑、水壶等，形状做了简化。',2);const fl=reg(new T.Group,'小旗','',1,'',2),fg=new T.PlaneGeometry(.24,.17,10,1),fp=fg.attributes.position;for(let i=0;i<fp.count;i++)fp.setZ(i,Math.sin(fp.getX(i)*22)*.012);fg.computeVertexNormals();const fm=add(fl,fg,'flag');fm.position.copy(V(.10,.19,1.19));fm.rotation.y=80*D;
  reg(k('corner'),'窗边角落','粉色小桌约 56 × 44 厘米',1,'纸抽屉柜、三脚架、收纳凳、小桌和书。',2);
  reg(k('nook'),'衣柜旁的角落','纸箱约 44 × 66 × 47 厘米',1,'鞋架、挂钩、水桶、桌面杂物和背包，小件只做大致形状。',2);
  reg(k('day1'),'入住当天的物品','',1,'拖把、床头小桌、装在袋里的枕头。',1).children.slice();
  const rg=reg(new T.Group,'灰色地毯','约 1.4 × 0.85 米',1,'',2);bx(rg,-.05,1.38,2.22,3.08,0,.006,'rug');
  const mt=reg(new T.Group,'千鸟格地垫','约 0.55 × 0.95 米',2,'',2),mg=new T.PlaneGeometry(.55,.96);mg.rotateX(-Math.PI/2);const mu=mg.attributes.uv;for(let i=0;i<mu.count;i++)mu.setXY(i,mu.getX(i)*6,mu.getY(i)*10.5);const mo=add(mt,mg,'hound');mo.position.copy(V(.72,.54,.006));
  const bg=OBJ.blind=reg(new T.Group,'百叶帘','宽约 1.57 米',2,'可以升降。'),sg=new T.BoxGeometry(.026,.0012,1.57),N=86,im=new T.InstancedMesh(sg,M.blind,N);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;bg.add(im);bx(bg,.008,.045,.88,2.45,3.385,3.42,'blind');OBJ.bot=bx(bg,.012,.04,.88,2.45,0,.018,'blind');OBJ.cords=[1.15,2.2,2.41].map(y=>{const o=add(bg,new T.CylinderGeometry(.0012,.0012,1,5),'white',0);o.position.copy(V(.03,y,0));return o});OBJ.im=im;
  const st=reg(new T.Group,'窗外卷帘','',1,'');quad(st,[-.56,.95,.98],[-.56,2.45,.98],[-.56,2.45,2.8],[-.56,.95,2.8],'shut');OBJ.shut=st;
  void ty}

/* ---------- 灯光 ---------- */
const lamp=new T.PointLight('#fff3e4',30,0,2);lamp.position.copy(V(2.53,1.52,2.62));lamp.castShadow=true;lamp.shadow.mapSize.set(coarse?1024:2048,coarse?1024:2048);lamp.shadow.bias=-.0006;lamp.shadow.normalBias=.012;lamp.shadow.radius=5;lamp.shadow.camera.near=.12;lamp.shadow.camera.far=8;
const up=new T.PointLight('#ffeedd',1.3,0,2);up.position.copy(V(2.53,1.52,2.95));const hemi=new T.HemisphereLight('#fff6ec','#b98f6b',1);
const sun=new T.DirectionalLight('#fff0d8',0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.radius=3;Object.assign(sun.shadow.camera,{left:-3.6,right:3.6,top:3.6,bottom:-3.6,near:.5,far:16});sun.target.position.copy(V(2.4,1.6,1.2));
const sky=new T.SpotLight('#dbe7ff',0,0,1.35,1,1.6);sky.position.copy(V(-1.1,1.7,2.3));sky.target.position.copy(V(3,1.6,.6));sky.castShadow=true;sky.shadow.mapSize.set(1024,1024);sky.shadow.bias=-.001;sky.shadow.normalBias=.06;sky.shadow.radius=8;
sc.add(lamp,up,hemi,sun,sun.target,sky,sky.target);

/* ---------- 状态 ---------- */
const S={room:0,mode:'orbit',day:2,lamp:1,blind:.0,ward:0,door:1,dims:0,ev:0,hour:21,doy:120,face:90,spot:0,sash:1};
const anim={ward:0,door:1,blind:0};let dirty=1,shadow=1;const poke=(s)=>{dirty=1;if(s)shadow=1};
// 莱科：北纬 45.86°，东经 9.39°，欧洲夏令时
function sunPos(){const d=S.doy,B=(d-81)*2*Math.PI/365,eq=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),dst=d>88&&d<300?2:1,st=S.hour+(9.39*4+eq)/60-dst,ha=(st-12)*15*D,dec=23.45*Math.sin(B)*D,la=45.86*D,al=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(ha)),az=Math.atan2(-Math.sin(ha),Math.tan(dec)*Math.cos(la)-Math.sin(la)*Math.cos(ha));return{al:al/D,az:(az/D+360)%360}}
function light(){const{al,az}=sunPos(),day=Math.min(1,Math.max(0,(al+7)/22)),op=1-anim.blind*.93;
  const r=(az-S.face)*D,el=al*D,f=Math.cos(r)*Math.cos(el);// 窗外法线为 -x；方位角顺时针
  const rm=ROOMS[S.room],flat=S.mode==='flat',wn=rm.win||rm.out&&[0,0,rm.out],inside=S.mode==='orbit'||S.mode==='spot'&&!S.room;
  const dir=V(-Math.cos(r)*Math.cos(el),Math.sin(r)*Math.cos(el),Math.sin(el));// 面朝窗外时，右手边是 +y
  const on=al>0&&(!!wn&&(wn[2]<0?f:-f)>.03),cx=(rm.r[0]+rm.r[1])/2,cy=(rm.r[2]+rm.r[3])/2;if(S.room===0)sun.target.position.copy(V(2.4,1.6,1.2));else sun.target.position.copy(V(cx,cy,1.2));sun.intensity=on?5.5*Math.min(1,al/12)*(anim.blind>.5?.25:1):0;sun.visible=sun.intensity>0;sun.color.set(al<12?'#ffc98f':'#fff1da');sun.position.copy(sun.target.position).addScaledVector(dir,8);
  if(rm.win){const[x,y,o]=rm.win;sky.position.copy(V(x+o*1.1,y,2.3));sky.target.position.copy(V(x-o*3,y-.1,.6))}
  sky.intensity=rm.win?24*day*(S.room?1:op):0;sky.visible=sky.intensity>.2;const l=S.lamp;lamp.visible=up.visible=!!l;M.shade.emissiveIntensity=l?1.25:0;M.bulb.emissiveIntensity=l?4:0;lamp.intensity=rm.warm||rm.id==='hallA'?5:rm.id==='pass'?6:S.mode==='walk'&&rm.win&&op>.5?11-6*day:11;lamp.color.set(rm.warm?'#ffdcaa':'#fff3e4');if(rm.lamp){lamp.position.copy(V(...rm.lamp));up.position.copy(V(rm.lamp[0],rm.lamp[1],Math.min(rm.h-.25,rm.lamp[2]+.33)))}else lamp.visible=up.visible=false;M.clight.emissiveIntensity=l?2.4:0;
  hemi.intensity=(l?.78:.04)+day*op*1.1+.05;hemi.color.set(l?'#fbf7f4':day>.2?'#e8f0ff':'#8fa5d8');hemi.groundColor.set(l?'#a99a90':'#9a8d82');sc.environmentIntensity=.2+(l?.4:0)+day*.4;
  const k=.05+day*1.05;for(const n of['leaf','leaf2','fir'])M[n].color.setRGB(k*(day<.5?.55:1),k*(day<.5?.75:1),k*(day<.5?1.5:1));M.skyp.color.setRGB(.79*k,.86*k,.95*k*(day<.5?1.5:1));
  sc.background=new T.Color(S.mode==='orbit'?(l||day>.3?'#e4e4e4':'#4a4d57'):'#1a1c22');ren.toneMappingExposure=.76+(l?0:.14)+(l?0:.35*(1-day*.6));if(S.mode==='orbit'&&(l||day>.3))sc.background=GREY();
  $('ti').textContent=`太阳高度 ${al.toFixed(0)}°，方位 ${az.toFixed(0)}°。`+(al<=0?'太阳在地平线下。':on?anim.blind>.5?'朝窗方向有太阳，但窗帘放着。':'阳光能照进窗。':wn?'太阳不在窗这一侧。':'这一间没有窗。');
  if(flat){// 俯瞰整套：固定的斜顶光，不随时刻变化
    lamp.visible=up.visible=sky.visible=false;sun.visible=true;sun.intensity=2.1;sun.color.set('#fff4e6');sun.target.position.copy(V(6.6,-2.2,0));sun.position.copy(V(6.6+3.2,-2.2-5,12));hemi.intensity=1.5;hemi.color.set('#ffffff');hemi.groundColor.set('#a99a90');sc.environmentIntensity=.6;ren.toneMappingExposure=.8;sc.background=GREY();M.clight.emissiveIntensity=.6;$('ti').textContent='俯瞰整套时用固定光照。走进房间后，再按这里的时刻和日期显示日照。'}
  const e=flat?10:S.room?4.4:3.6;if(sun.shadow.camera.right!==e){Object.assign(sun.shadow.camera,{left:-e,right:e,top:e,bottom:-e,far:flat?30:16});sun.shadow.camera.updateProjectionMatrix()}poke(1)}
function pose(){const o=OBJ,a=anim;if(!o.im)return;o.wd.forEach((g,i)=>g.rotation.y=g.userData.s*[88,90,96][i]*a.ward*D);o.door.rotation.y=-a.door*96*D;
  const top=3.38,bot=2.86+(1.27-2.86)*a.blind,n=o.im.count,tm=new T.Matrix4,e=new T.Euler(0,0,(.42*a.blind+.15));for(let i=0;i<n;i++)o.im.setMatrixAt(i,tm.makeRotationFromEuler(e).setPosition(V(.026,1.665,top-(top-bot-.02)*(i+.5)/n)));o.im.instanceMatrix.needsUpdate=true;o.bot.position.y=bot;o.cords.forEach((c,i)=>{const z=i<2?bot:.55;c.scale.y=top-z;c.position.y=(top+z)/2});o.shut.visible=a.blind>.6;o.sash.rotation.y=-(a.blind>.6?28:78)*D;poke(1)}
function show(){for(const g of items)if(g.userData.day)g.visible=g.userData.day===S.day;const o=S.mode==='orbit',f=S.mode==='flat',q=OBJ.flat;for(const g of q.all)g.visible=!o;for(const g of q.low)g.visible=f;for(const g of q.high)g.visible=!o&&!f;q.view.forEach((g,i)=>g.visible=!o&&!f&&(i!==1||S.room!==0));OBJ.leaf.visible=!o&&!f&&S.room===0;OBJ.cap.visible=o;for(const g of[OBJ.walls,OBJ.ceil,OBJ.lamp,OBJ.blind])g.visible=!f;$('kl').disabled=$('kb').disabled=$('ty').disabled=$('tn').disabled=$('th').disabled=$('td').disabled=$('tf').disabled=f;dims.visible=!!S.dims&&!f&&S.room===0;paint();poke(1)}
const EV=['#c8553d','#e2b04a','#4f8f6a','#4a7fb0'].map(c=>new T.MeshStandardMaterial({color:c,roughness:.9,side:T.FrontSide}));
function paint(){for(const g of items)g.traverse(o=>{if(!o.isMesh)return;if(g.userData.ev==null)return;o.userData.m??=o.material;const t=o.userData.m;if(!S.ev)o.material=t;else if(!t.transparent){const e=EV[g.userData.ev];o.material=e}})}

/* ---------- 相机 ---------- */
const orb=new OrbitControls(cam,ren.domElement);orb.enableDamping=!calm;orb.minDistance=.6;orb.maxDistance=34;orb.maxPolarAngle=1.5;orb.addEventListener('change',()=>poke());
// 由照片反推的机位：x, y, 眼高, 朝向, 俯仰, 焦距(px), 半宽, 半高
const SP=[['门口看窗和床',2,3.30,.02,1.66,130.5,-7.2,836,1000,750],['床边看门口角落',2,1.23,1.07,1.62,-13.5,3.6,1395,750,1000],['进门第一眼',1,3.50,.03,1.70,132.1,-6.1,907,750,1000],['低头看地板',1,3.50,.03,1.66,137.4,-46,913,750,1000],['从床上看衣柜',1,1.75,2.45,1.38,.4,-3.3,1426,750,1000],
// 其他房间：按房间尺寸反推，精度低一些；末两位是所在房间和是否开灯
['门厅看厨房',2,6.56,-2.72,1.67,176.4,-7.1,1190,750,1000,1,0],['走廊看白床卧室',2,4.02,-3.80,1.47,215,-5,1190,750,1000,2,0],['门口看黑床卧室',2,10.85,-2.78,1.46,-38,-9,907,750,1000,8,0]];
let yaw=130,pit=0,pos=[3.3,.5,1.62];const key={};
function fit(){const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;ren.setPixelRatio(Math.min(devicePixelRatio,coarse?1.5:2));ren.setSize(w,h);cmp.setPixelRatio(ren.getPixelRatio());cmp.setSize(w,h);cam.aspect=w/h;lens();poke()}
function lens(){if(S.mode==='orbit'||S.mode==='flat')cam.fov=cam.aspect<.8?58:38;else if(S.mode==='walk')cam.fov=cam.aspect<.8?78:62;else{const s=SP[S.spot],t=Math.max(s[8]/s[6+1],s[7+1-0]&&s[9]/s[7]);cam.fov=2*Math.atan(Math.max(s[9]/s[7],Math.min(s[8]/s[7],1.2)/cam.aspect))/D;void t;cam.fov=Math.min(cam.fov,100)}cam.updateProjectionMatrix()}
function look(){const a=yaw*D,p=pit*D;cam.position.copy(V(...pos));cam.up.set(0,1,0);cam.lookAt(V(pos[0]+Math.cos(a)*Math.cos(p),pos[1]+Math.sin(a)*Math.cos(p),pos[2]+Math.sin(p)));poke()}
const HOME=()=>cam.aspect<.8?[V(6.6,-6.6,9.4),V(2.6,1.6,.7)]:[V(6.7,-5.0,7.3),V(2.75,1.55,.8)];
const HOMEF=()=>cam.aspect<.8?[V(18.5,-5.5,27),V(7.6,-2.3,0)]:[V(20.8,-7.4,18.8),V(8.3,-2.3,0)];
function home(){CAT?.leave();const[a,b]=S.mode==='flat'?HOMEF():HOME();cam.position.copy(a);orb.target.copy(b);orb.update();poke()}
const goal={ward:0,door:1,blind:0};function set(k,v){goal[k]=v;if(calm){anim[k]=v;pose();light()}ui()}
function mode(v){S.mode=v;orb.enabled=v==='orbit'||v==='flat';if(v==='orbit'||v==='flat'){S.room=0;S.pick=-1;lens();home()}else if(v==='walk'){goal.door=anim.door=1;pose();enter(S.pick>0?S.pick:0)}else return spot(S.spot);lens();show();light();ui()}
// 走动时进到某一间；俯瞰时把镜头移到那一间上方
function enter(i){S.room=S.pick=i;const a=ROOMS[i].at;pos=[a[0],a[1],1.62];yaw=a[2];pit=a[3];look()}
function room(d){const n=ROOMS.length;if(S.mode==='walk'){enter((S.room+d+n)%n);show();light()}else{S.pick=((S.pick??-1)+d+n+1)%(n+1);if(S.pick===n)S.pick=-1;if(S.pick<0)home();else{CAT?.leave();const[a,b,c,e]=ROOMS[S.pick].r,x=(a+b)/2,y=(c+e)/2,k=Math.max(5.2,Math.max(b-a,e-c)*1.7)*(cam.aspect<.8?1.25:1);orb.target.copy(V(x,y,.4));cam.position.copy(V(x+k*.72,y-k*.3,k*1.05));orb.update();poke()}}ui()}
function spot(i){S.spot=(i+SP.length)%SP.length;const s=SP[S.spot];S.day=s[1];S.room=s[10]||0;pos=[s[2],s[3],s[4]];yaw=s[5];pit=s[6];goal.ward=S.spot===4?1:0;goal.door=S.spot===1?0:S.spot===0?.53:1;goal.blind=S.spot<2?1:0;S.lamp=s[11]??1;S.hour=s[10]?10.5:S.spot<2?21.5:20.5;S.doy=s[10]?98:120;$('td').value=S.doy;$('th').value=S.hour;for(const k in goal)anim[k]=goal[k];S.mode='spot';orb.enabled=false;lens();look();pose();show();light();ui()}
// 行走时的障碍
const solid=()=>[[2.05,3.42,1.03,W],[4.8,L,1.6,W],[0,.62,0,1.1],[4.2,4.9,0,.24],...(S.day===1?[[-.5,.38,1.15,1.6],[3.98,4.44,2.68,W],[.75,1.25,.25,.8]]:[[-.45,.45,1.3,2.08],[-.5,.75,2.1,W],[.66,1.26,2.29,2.78],[.5,.98,.25,.78],[3.96,4.48,.15,.86],[4.6,L,0,1.6]]),...BLOCK];
function step(dt){if(S.mode!=='walk')return;const f=(key.w||key.arrowup?1:0)-(key.s||key.arrowdown?1:0)-joy[1],r=(key.d?1:0)-(key.a?1:0)+joy[0],t=(key.arrowleft?1:0)-(key.arrowright?1:0);if(t){yaw+=t*75*dt;look()}if(!f&&!r)return;const a=yaw*D,sp=1.3*dt,dx=(Math.cos(a)*f+Math.sin(a)*r)*sp,dy=(Math.sin(a)*f-Math.cos(a)*r)*sp,B=solid(),ok=(x,y)=>(ROOMS.some(({r:[a,b,c,d],h})=>x>a+.2&&x<b-.2&&y>c+.2&&y<d-.2)||PASS.some(p=>(p[4]!=='my'||goal.door)&&x>p[0]&&x<p[1]&&y>p[2]&&y<p[3]))&&!B.some(b=>x>b[0]-.14&&x<b[1]+.14&&y>b[2]-.14&&y<b[3]+.14);if(ok(pos[0]+dx,pos[1]))pos[0]+=dx;if(ok(pos[0],pos[1]+dy))pos[1]+=dy;const n=roomAt(...pos);if(n!==S.room){S.room=S.pick=n;show();light();ui()}look()}
let drag=null,moved=0;const cv=ren.domElement;
cv.addEventListener('pointerdown',e=>{moved=0;drag=[e.clientX,e.clientY];if(!orb.enabled)cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;const x=e.clientX-drag[0],y=e.clientY-drag[1];moved+=Math.abs(x)+Math.abs(y);drag=[e.clientX,e.clientY];if(orb.enabled)return;const k=cam.fov/box.clientHeight;yaw+=x*k;pit=Math.max(-85,Math.min(85,pit+y*k));look()});
cv.addEventListener('pointerup',e=>{drag=null;if(moved<6)pick(e)});cv.addEventListener('pointercancel',()=>drag=null);
cv.addEventListener('wheel',e=>{if(orb.enabled)return;e.preventDefault();cam.fov=Math.max(18,Math.min(100,cam.fov+e.deltaY*.03));cam.updateProjectionMatrix();poke()},{passive:false});
const showCat=()=>{['iN','iS','iE','iT'].forEach((k,i)=>$(k).textContent=CAT_INFO[i]);$('i').hidden=false};const rc=new T.Raycaster;function pick(e){const b=cv.getBoundingClientRect();rc.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const h=rc.intersectObjects(items.filter(g=>g.visible),true).find(h=>h.object.visible&&h.object.material.name!=='glass');if(CAT?.pick(rc,h?h.distance:99))return showCat();if(!h)return void($('i').hidden=true);let g=h.object;while(!g.userData.name)g=g.parent;if(!g)return;const u=g.userData;$('iN').textContent=u.name;$('iS').textContent=u.size;$('iE').textContent=['没拍到，纯推测','只拍到一部分，或做了简化','照片里看得清楚','只有平面图，没有照片'][u.ev];$('iT').textContent=u.note;$('i').hidden=false}
addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();key[k]=1;if(S.mode==='walk'&&k.startsWith('arrow'))e.preventDefault();if(S.mode==='spot'&&(k==='arrowleft'||k==='arrowright'))spot(S.spot+(k==='arrowright'?1:-1));if(k==='h')bare(!document.body.classList.contains('bare'))});addEventListener('keyup',e=>key[e.key.toLowerCase()]=0);addEventListener('blur',()=>{for(const k in key)key[k]=0});
const joy=[0,0],J=$('joy'),js=e=>{const b=J.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1,l=Math.max(1,Math.hypot(x,y));joy[0]=x/l;joy[1]=y/l;J.firstElementChild.style.transform=`translate(${joy[0]*34}px,${joy[1]*34}px)`};let jd=0;J.addEventListener('pointerdown',e=>{jd=1;J.setPointerCapture(e.pointerId);js(e)});J.addEventListener('pointermove',e=>jd&&js(e));for(const n of['pointerup','pointercancel'])J.addEventListener(n,()=>{jd=0;joy[0]=joy[1]=0;J.firstElementChild.style.transform=''});

/* ---------- 猫咪 ---------- */
let CAT=null,AO=null;// 组件在 cat.js（模型和动作）、catlife.js（找路和作息）、catroom.js（按钮和点选）
const catFree=(x,y)=>(ROOMS.some(({r:[a,b,c,d]})=>x>a+.17&&x<b-.17&&y>c+.17&&y<d-.17)||PASS.some(p=>(p[4]!=='my'||goal.door&&anim.door>.6)&&x>p[0]+.08&&x<p[1]-.08&&y>p[2]&&y<p[3]))&&!solid().some(b=>x>b[0]-.12&&x<b[1]+.12&&y>b[2]-.12&&y<b[3]+.12);
const addCat=async()=>{CAT=await catRoom({ren,coarse,seen:(k,p)=>OC.vis(k,p,.3),T,sc,cam,orb,V,items,poke,calm,box,ao:AO,free:catFree,bounds:[-1.5,14.9,-7.7,3.2],start:[1.7,.62,-20],
  nests:[{at:[2.72,1.62],from:[2.72,.85],a:200},{at:[2.1,-6.1],from:[2.1,-5.2],a:20},{at:[11.9,-4.75],from:[12.85,-4.75],a:170}],
  over:()=>orb.enabled,walking:()=>S.mode==='walk',zone:()=>S.mode==='orbit'?{id:'my',rects:[ROOMS[0].r]}:null,eye:()=>[pos[0],pos[1],yaw],toOver:()=>mode('flat')});window.APP.CAT=CAT;poke()};

/* ---------- 尺寸标注 ---------- */
const dims=new T.Group;sc.add(dims);const lm=new T.LineBasicMaterial({color:'#b8321a'}),lab=[];
[[[0,-.16,.02],[L,-.16,.02],'5.42 m'],[[-.16,0,.02],[-.16,W,.02],'3.14 m'],[[L+.12,W,0],[L+.12,W,H],'层高 3.44 m'],[[2.1,.98,.02],[3.37,.98,.02],'床宽 1.27 m'],[[4.74,1.63,2.62],[4.74,3.10,2.62],'衣柜 1.47 m'],[[.12,.95,2.8],[.12,2.45,2.8],'窗洞 1.50 m']].forEach(([a,b,t])=>{dims.add(new T.Line(new T.BufferGeometry().setFromPoints([V(...a),V(...b)]),lm));const e=document.createElement('span');e.className='lb';e.textContent=t;e.hidden=true;$('v').append(e);lab.push([V(...a.map((v,i)=>(v+b[i])/2)),e])});dims.visible=false;
const tags=ROOMS.filter(o=>o.id!=='pass').map(o=>{const e=document.createElement('span');e.className='lb rm';e.hidden=true;$('v').append(e);return[V((o.r[0]+o.r[1])/2,(o.r[2]+o.r[3])/2,.9),e,o]});
const OC=OCC(T,ren,sc,()=>cam,()=>dirty=1,{screen:false});
function labels(){const w=box.clientWidth,h=box.clientHeight;for(const[p,e]of lab){const q=p.clone().project(cam);e.hidden=!dims.visible||q.z>1||Math.abs(q.x)>1||Math.abs(q.y)>1||!OC.vis(e,p,.3);if(!e.hidden)e.style.transform=`translate(-50%,-50%) translate(${(q.x+1)/2*w}px,${(1-q.y)/2*h}px)`}
  for(const[p,e,o]of tags){const q=p.clone().project(cam);e.hidden=S.mode!=='flat'||q.z>1||Math.abs(q.x)>1||Math.abs(q.y)>1||!OC.vis(e,p,.6);if(e.hidden)continue;const t=S.dims?`${o.name} ${(o.r[1]-o.r[0]).toFixed(1)} × ${(o.r[3]-o.r[2]).toFixed(1)} m`:o.name;if(e.textContent!==t)e.textContent=t;e.style.transform=`translate(-50%,-50%) translate(${(q.x+1)/2*w}px,${(1-q.y)/2*h}px)`}}

/* ---------- 界面 ---------- */
const press=(i,v)=>$(i).setAttribute('aria-pressed',!!v),bare=v=>{document.body.classList.toggle('bare',v);$('sh').hidden=!v};
function ui(){CAT?.ui();press('mf',S.mode==='flat');press('m0',S.mode==='orbit');press('m1',S.mode==='walk');press('m2',S.mode==='spot');press('d1',S.day===1);press('d2',S.day===2);press('kl',S.lamp);press('kb',goal.blind);press('kw',goal.ward);press('kd',goal.door);press('ks',S.dims);press('ke',S.ev);$('b').hidden=S.mode==='orbit';const sp=S.mode==='spot',rm=S.mode==='walk'?ROOMS[S.room]:ROOMS[S.pick];$('bn').textContent=sp?SP[S.spot][0]:rm?rm.name:'整套小屋';$('bs').textContent=sp?SP[S.spot][10]?'2024 年 4 月 8 日':SP[S.spot][1]===1?'4 月 30 日':'5 月上旬':rm?rm.sub||(rm.area?`图上 ${rm.area.toFixed(2)} m²`:'门厅连过道 11.32 m²'):'左右箭头逐间看';$('b0').setAttribute('aria-label',sp?'上一个机位':'上一间');$('b1').setAttribute('aria-label',sp?'下一个机位':'下一间');$('b').setAttribute('aria-label',sp?'切换照片机位':'切换房间');$('key').hidden=!S.ev;$('joy').classList.toggle('on',S.mode==='walk');$('hint').textContent=S.mode==='orbit'||S.mode==='flat'?'拖动旋转，滚轮缩放，点物品看说明':S.mode==='walk'?(coarse?'拖动画面转头，左下摇杆走动':'拖动转头，W A S D 走动'):'拖动环看，左右箭头换机位';const h=S.hour;$('oh').textContent=`${String(Math.floor(h)).padStart(2,'0')}:${String(Math.round(h%1*60)).padStart(2,'0')}`;const d=new Date(2024,0,S.doy+1);$('od').textContent=`${d.getMonth()+1} 月 ${d.getDate()} 日`}
$('mf').onclick=()=>mode('flat');$('m0').onclick=()=>mode('orbit');$('m1').onclick=()=>mode('walk');$('m2').onclick=()=>spot(S.spot);const day=d=>{S.day=d;if(S.mode==='spot')return spot(d===1?2:0);show();ui()};$('d1').onclick=()=>day(1);$('d2').onclick=()=>day(2);
$('kl').onclick=()=>{S.lamp^=1;light();ui()};$('kb').onclick=()=>set('blind',goal.blind?0:1);$('kw').onclick=()=>set('ward',goal.ward?0:1);$('kd').onclick=()=>set('door',goal.door?0:1);$('ks').onclick=()=>{S.dims^=1;show();ui()};$('ke').onclick=()=>{S.ev^=1;paint();poke(1);ui()};
$('th').oninput=e=>{S.hour=+e.target.value;light();ui()};$('td').oninput=e=>{S.doy=+e.target.value;light();ui()};$('tf').onchange=e=>{S.face=+e.target.value;light()};
$('ty').onclick=()=>{S.hour=8.5;$('th').value=8.5;S.lamp=0;set('blind',0);light();ui()};$('tn').onclick=()=>{S.hour=21.5;$('th').value=21.5;S.lamp=1;light();ui()};
const go=d=>S.mode==='spot'?spot(S.spot+d):room(d);$('b0').onclick=()=>go(-1);$('b1').onclick=()=>go(1);$('ix').onclick=()=>$('i').hidden=true;$('hd').onclick=()=>bare(true);$('sh').onclick=()=>bare(false);$('pc').onclick=()=>{const o=$('p').classList.toggle('cl');$('pc').setAttribute('aria-expanded',!o)};if(innerWidth<900)$('pc').click();
const tip=$('hp');$('hb').onclick=()=>tip.showModal();$('hx').onclick=()=>tip.close();

/* ---------- 渲染 ---------- */
const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}),cmp=new EffectComposer(ren,rt);cmp.addPass(new RenderPass(sc,cam));if(!coarse){const ao=new GTAOPass(sc,cam,4,4);ao.updateGtaoMaterial({radius:.22,distanceExponent:1.2,thickness:.35,scale:1,samples:16});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,radiusExponent:1,rings:2,samples:16});ao.blendIntensity=.75;cmp.addPass(ao);AO=ao}cmp.addPass(new OutputPass);
let last=0;function loop(t){requestAnimationFrame(loop);if(window.APP?.hold)return;const dt=Math.min(.05,(t-last)/1000);last=t;step(dt);if(S.mode==='flat'){orb.update();OBJ.vent.visible=false}else if(S.mode==='orbit'){orb.update();const c=cam.position;[c.x>0,c.x<L,-c.z>0,-c.z<W].forEach((v,i)=>OBJ.cap.children[i].visible=v);OBJ.vent.visible=c.x<L}else OBJ.vent.visible=true;let ch=0;for(const k in goal){const d=goal[k]-anim[k];if(d){anim[k]=Math.abs(d)<.012?goal[k]:anim[k]+Math.sign(d)*Math.min(Math.abs(d),dt*1.5);ch=k==='blind'?2:Math.max(ch,1)}}if(ch){pose();if(ch===2)light()}
  if(CAT?.tick(dt))dirty=1;if(!dirty)return;dirty=0;CAT?.detail();CAT?.label();if(shadow){ren.shadowMap.needsUpdate=true;shadow=0}cmp.render();OC.tick();if(S.mode==='flat'||S.dims||lab.some(l=>!l[1].hidden)||tags.some(l=>!l[1].hidden))labels()}
(async()=>{try{let n=0;const up=k=>{n+=k;$('lp').textContent=`正在搬家具，已读取 ${Math.round(n/1024)} KB`},[K1,K2]=await Promise.all([PK.get('kit.bin',up),PK.get('flat.bin',up)]);build(K1,K2);
  new ResizeObserver(fit).observe(box);fit();goal.blind=anim.blind=0;S.hour=10;S.doy=98;$('th').value=10;$('td').value=98;mode('flat');pose();light();ui();requestAnimationFrame(loop);$('ld').remove();window.APP={enter,room,show,look,ui,home,get pos(){return pos},step,key,draw(){dirty=0;ren.shadowMap.needsUpdate=true;if(orb.enabled)orb.update();cmp.render();labels()},pose,lens,S,spot,mode,set,cam,poke,light,anim,goal,SP};addCat().catch(e=>console.error(e))}catch(e){console.error(e);$('lp').textContent='模型没能加载，请刷新重试。'}})();
