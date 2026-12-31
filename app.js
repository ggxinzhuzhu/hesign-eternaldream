{const T=THREE,V=T.Vector3,{R,SC,ll,toLL,frame,globe,clouds,mini,stand}=MODELS,$=i=>document.getElementById(i),KEY='earth-online-cities';
let mine=[];try{mine=(JSON.parse(localStorage.getItem(KEY))||[]).filter(q=>q&&typeof q.name=='string'&&isFinite(q.lat)&&isFinite(q.lon)&&KINDS[q.kind])}catch{}
for(const q of mine)q.name=EN[q.name]||q.name;
// 和内置地点同名的，只当作“我和这里”的标签
const base=n=>PLACES.find(p=>p.name==n);let tags=mine.filter(q=>base(q.name));mine=mine.filter(q=>!base(q.name));for(const q of tags)base(q.name).kind=q.kind;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify([...tags,...mine].map(({id,name,kind,lat,lon})=>({id,name,kind,lat,lon}))))}catch{}};
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const rd=new T.WebGLRenderer({antialias:true,alpha:true});rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFShadowMap;$('v').append(rd.domElement);
const sc=new T.Scene,cam=new T.PerspectiveCamera(32,1,.1,200),hemi=new T.AmbientLight('#ffffff',.52),sun=new T.DirectionalLight('#fffaf0',.5);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=2.4;sc.add(hemi,sun,sun.target);
sc.add(globe(()=>{ready=dirty=true}).g);const sky=clouds();sc.add(sky);
let dirty=true,ready=false;const MINIS=PLACES.filter(q=>q.mini);for(const q of MINIS)sc.add(q.obj=mini(q));
function theme(){const d=false; // 用户要浅灰背景、黑色引线，页面固定用浅色
 dirty=true}
theme();

// 视角：st 是地球视角，fo 是地点近景视角，mix 在两者之间过渡
const HOME={lon:60,lat:33,d:44},st={...HOME},go={...HOME},fo={az:.35,el:.5,d:5.6},fg={...fo};let sel=null,near=null,mix=0,zoom=1;
const eff=d=>d>=20?d*zoom:R+(d-R)*(20*zoom-R)/(20-R),uneff=e=>e>=20*zoom?e/zoom:R+(e-R)*(20-R)/(20*zoom-R);
const pose=()=>{const p=ll(st.lat,st.lon,eff(st.d)),t=new V,u=new V(0,1,0);if(near&&mix>0){const m=frame(near.lat,near.lon),e=new V,n=new V,s=new V;m.extractBasis(e,n,s);
  const t2=ll(near.lat,near.lon,R+.2+.38*SC),dir=s.multiplyScalar(Math.cos(fo.az)).addScaledVector(e,Math.sin(fo.az)).multiplyScalar(Math.cos(fo.el)).addScaledVector(n,Math.sin(fo.el)),p2=t2.clone().addScaledVector(dir,fo.d*(zoom>1?1.5:1.08)),k=mix*mix*(3-2*mix),r=p.length()*(1-k)+p2.length()*k;
  p.lerp(p2,k).setLength(r);t.lerp(t2,k);u.lerp(n,k).normalize()}cam.position.copy(p);cam.up.copy(u);cam.lookAt(t);
 // 光从观看者左上方来；近景时缩小阴影范围
 const S=near&&mix>.5?3:12,c=sun.shadow.camera,c0=S==3?ll(near.lat,near.lon,R):new V;sun.target.position.copy(c0);sun.position.copy(c0).add(new V(-.5,.62,.85).applyQuaternion(cam.quaternion).multiplyScalar(30));if(c.right!=S){c.left=c.bottom=-S;c.right=c.top=S;c.near=5;c.far=60;c.updateProjectionMatrix()}};
let w=0,h=0,crisp=1,ema=16;const size=()=>{w=innerWidth;h=innerHeight;rd.setPixelRatio(Math.min(devicePixelRatio||1,2)*crisp);rd.setSize(w,h);cam.aspect=w/h;const wide=w>=900;zoom=wide?1:Math.max(1,.98/(w/h)*.95);const open=!$('i').hidden;cam.setViewOffset(w,h,wide?-184:0,wide?open?h*.045:0:open?h*.12:0,w,h);dirty=true};addEventListener("resize",()=>{const a=w>=900;size();if(a!=w>=900)drawLabels()});

// 地球周围的点缀：小行星、圆点、小十字、三道竖线。位置以地球半径为单位，跟着地球一起放大缩小
const SP={ring:'<g class="b"><ellipse rx="37" ry="10" class="r" transform="rotate(-18)"/><circle r="21" fill="#f3d6c3"/><path d="M-20 -5a21 21 0 0 0 9 23q14 -4 26 -18z" fill="#ecc6b1" opacity=".55"/><path d="M-35.2 11.400A37 10 -18 0 0 35.200 -11.400" class="r"/></g>',moon:'<g class="b"><circle r="15" fill="#a9c3e2"/><circle cx="-5" cy="-3" r="3.600" fill="#97b4d8"/><circle cx="5" cy="5" r="2.400" fill="#97b4d8"/></g>',lil:'<g class="b"><circle r="10" fill="#d3cce4"/></g>',dot:'<g class="b"><circle r="6" fill="#f3d6c3"/></g>',py:'<path class="p b" stroke="#eed59b" d="M-9 0H9M0 -9V9"/>',pb:'<path class="p b" stroke="#aecde4" d="M-9 0H9M0 -9V9"/>',heart:'<path class="b" fill="#a5d3b4" d="M0 13C-9 6-15 0-15-6.500C-15-11.500-11.500-14-8-14C-4.500-14-1.500-12 0-8.500C1.500-12 4.500-14 8-14C11.500-14 15-11.500 15-6.500C15 0 9 6 0 13Z"/>',bar:'<path class="p b" stroke="#ecdcd6" d="M-10 -14V14M0 -21V18M10 -17V10"/>'};
const SPW=[['ring',1.2,-.9],['moon',1.16,.82],['lil',-1.2,.7],['py',-.98,.98],['pb',-1.12,-.86],['py',.92,-1.06],['bar',1.34,.42],['dot',-1.3,.28],['heart',-1.27,-.5]],SPN=[['ring',.72,-1.5],['moon',.82,1.36],['lil',-.86,1.26],['py',-.42,1.5],['pb',-.78,-1.42],['dot',.3,1.32],['heart',.22,1.66],['py',.12,-1.34]];
let spw=null;function space(K){const wide=w>=900,s=$('sp');if(spw!=wide){spw=wide;s.innerHTML=(wide?SPW:SPN).map(([k])=>`<g>${SP[k]}</g>`).join('')}s.style.opacity=1-K;if(K>.99)return;const d=cam.position.length(),r=h/2*Math.tan(Math.asin(R/d))/Math.tan(cam.fov*Math.PI/360),cx=w/2-cam.view.offsetX,cy=h/2-cam.view.offsetY,z=wide?Math.min(1.15,h/800):.8;(wide?SPW:SPN).forEach(([,x,y],i)=>s.children[i].setAttribute('transform',`translate(${(cx+x*r).toFixed(1)} ${(cy+y*r).toFixed(1)}) scale(${z})`))}

// 坐标点、引线和标签：远看标城市，近看标入口
const labels=[],NS='http://www.w3.org/2000/svg',svg=$('ln');const mk=(tag,cls)=>{const e=document.createElement(tag);e.className=cls;$('lbs').append(e);return e},sv=t=>svg.appendChild(document.createElementNS(NS,t));
const deg=(v,p,n)=>Math.abs(v).toFixed(2)+'°'+(v<0?n:p);
// 密集的国家远看只标国家名和地点数，放大到放得下时再逐个标城市
const groups=new Map,apart=(a,b)=>Math.hypot(a.lat-b.lat,(a.lon-b.lon)*Math.cos(a.lat*Math.PI/180)),tight=q=>all().some(o=>o!=q&&apart(o,q)<2.5);
function region(c){const L=lands().get(c)||[];if(!L.length)return;moved=true;const la=L.map(q=>q.lat),lo=L.map(q=>q.lon),a=Math.min(...la),b=Math.max(...la),x=Math.min(...lo),y=Math.max(...lo),m=(a+b)/2,wide=w>=900,V=wide?.62:.42,H=wide?.5:.66,e=Math.max((b-a+.6)/V,(y-x+.6)*Math.cos(m*Math.PI/180)/H*h/w)*Math.PI/180*R;go.lat=m;go.lon=st.lon+short((x+y)/2-st.lon);go.d=Math.min(34,Math.max(MIN,uneff(R+e/2/Math.tan(cam.fov*Math.PI/360))))}
const MIN=11.3;
function drawLabels(){groups.clear();$('lbs').textContent='';svg.textContent='';labels.length=0;const add=(e,q,p,far,dir)=>{const path=sv('path'),dot=sv('circle');dot.setAttribute('r',far?5:3.5);dot.style.fill=far?KINDS[q.kind]:'#fff';const l={e,q,p,far,path,dot,on:false,bw:e.offsetWidth,bh:e.offsetHeight,c:-1,dir:dir||[1,-1],x:null};labels.push(l);return l};
 for(const[c,L]of lands()){if(L.length<3||c=='其他')continue;const la=L.reduce((s,q)=>s+q.lat,0)/L.length,lo=L.reduce((s,q)=>s+q.lon,0)/L.length,q=[...L].sort((a,b)=>apart(a,{lat:la,lon:lo})-apart(b,{lat:la,lon:lo}))[0],e=mk('button','lb');e.append(c,el_('small','',L.length+' 个地方'));e.onclick=()=>{land=c;list();region(c)};const l=add(e,q,ll(q.lat,q.lon,R+.01),1,{意大利:[-1,1],瑞士:[-1,-1]}[c]);l.grp=c;groups.set(c,{L,on:true})}
 for(const q of all()){const e=mk('button','lb');const s=document.createElement('small');s.textContent=q.ask?'待确认':deg(q.lat,'N','S')+' '+deg(q.lon,'E','W');e.append(q.name);if(q.ask||q.trip&&sel==q||!tight(q)&&w>=900)e.append(s);if(q.trip&&sel==q){e.classList.add('ph');const m=new Image(54,72);m.src=pic(q,0,'s');m.alt='';e.prepend(m)}e.onclick=()=>open(q);add(e,q,ll(q.lat,q.lon,R+.01),1,q.dir).c0=COUNTRY(q.name);for(const l of q.links||[]){if(!l.at)continue;const a=mk('a','lb sm');a.textContent=l.short||l.t;a.href=l.u;add(a,q,new V(...l.at).applyMatrix4(frame(q.lat,q.lon,R+.2,SC)),0)}}dirty=true}
const DIR=[[1,-1],[-1,-1],[1,.15],[-1,.15],[1,1],[-1,1],[0,-1],[0,1]];
const side=(a,b,c,d,x,y)=>(c-a)*(y-b)-(d-b)*(x-a),cross=(s,o)=>side(...s,o[0],o[1])*side(...s,o[2],o[3])<0&&side(...o,s[0],s[1])*side(...o,s[2],s[3])<0,thru=(s,b)=>cross(s,[b[0],b[1],b[2],b[3]])||cross(s,[b[0],b[3],b[2],b[1]]);
function place(){const v=new V,cp=cam.position,on=[],pp=h/2/Math.tan(cam.fov*Math.PI/360)/(cp.length()-R)*R*Math.PI/180;
 for(const G of groups.values()){let m=0;for(const a of G.L)for(const b of G.L)m=Math.max(m,apart(a,b));const x=m*pp/(G.L.length*(G.L.length>4?22:16));G.on=x<(G.on?1:.85)}
 // 紧挨着已合并国家的地点（如 Basel 边上的 Weil am Rhein），远看也只留圆点
 const by=q=>[...groups.values()].some(G=>G.on&&!G.L.includes(q)&&G.L.some(o=>apart(o,q)<.6));
 for(const l of labels){const vis=l.far?mix<.3&&l.p.clone().normalize().dot(cp.clone().normalize())>R/cp.length()+.03:near==l.q&&mix>.8,G=groups.get(l.grp||l.c0),s=vis&&(!l.far||(l.grp?G.on:!(G&&G.on)&&!by(l.q)||l.q==sel));l.on=vis&&!l.grp;l.e.style.visibility=s?'visible':'hidden';l.path.style.display=s?'':'none';l.dot.style.display=l.on?'':'none';if(l.far)l.dot.setAttribute('r',s?5:3.5);if(!vis){l.x=null;continue}v.copy(l.p).project(cam);l.dx=(v.x/2+.5)*w;l.dy=(-v.y/2+.5)*h;l.dot.setAttribute('cx',l.dx);l.dot.setAttribute('cy',l.dy);if(!s){l.x=null;continue}
  // 点在画面外的不参加排位
  if(l.far&&(l.dx<(w>=900?374:-6)||l.dy<(w>=900?0:150)||l.dx>w||l.dy>h)){l.e.style.visibility='hidden';l.path.style.display='none';if(w<900){l.dot.style.display='none';l.on=false}l.x=null;continue}on.push(l)}
 on.sort((a,b)=>(b.q==sel)-(a.q==sel)||chip(a.q)-chip(b.q));
 // 逐个找不挡别人的位置；上一次的位置还能用就不动，免得转动时乱跳
 const boxes=[],segs=[],wide=w>=900,top=wide?8:156,left=wide?374:6,foot=wide?6:84,U=wide?46:42,N=wide?24:40,ib=$('i').hidden?null:$('i').getBoundingClientRect();
 const hit=(b,l)=>{let n=0;if(ib&&b[0]<ib.right+8&&b[2]>ib.left-8&&b[1]<ib.bottom+8&&b[3]>ib.top-8)n+=4;for(const o of boxes)if(b[0]<o[2]+6&&b[2]>o[0]-6&&b[1]<o[3]+6&&b[3]>o[1]-6)n+=4;for(const o of on)if(o!=l&&o.dx>b[0]-8&&o.dx<b[2]+8&&o.dy>b[1]-8&&o.dy<b[3]+8)n+=2;if(b[0]<left)n+=3;if(b[2]>w-6)n+=3;if(b[1]<top)n+=3;if(b[3]>h-foot)n+=3;
  // 引线至少露出一小段
  if(Math.hypot(Math.max(b[0]-l.dx,l.dx-b[2],0),Math.max(b[1]-l.dy,l.dy-b[3],0))<16)n+=1;
  // 引线不穿过别的标签，也不和别的引线交叉
  const s=[l.dx,l.dy,(b[0]+b[2])/2,(b[1]+b[3])/2];if(l.dx>b[0]-6&&l.dx<b[2]+6&&l.dy>b[1]-6&&l.dy<b[3]+6)n+=3;for(const o of segs)if(cross(s,o))n+=2;
  for(const o of on)if(o!=l&&Math.hypot(o.dx-l.dx,o.dy-l.dy)>14){const X=s[2]-s[0],Y=s[3]-s[1],k=Math.max(0,Math.min(1,((o.dx-s[0])*X+(o.dy-s[1])*Y)/(X*X+Y*Y||1)));if(Math.hypot(s[0]+X*k-o.dx,s[1]+Y*k-o.dy)<9)n+=2}
  for(const o of boxes)if(thru(s,o))n+=3;for(const o of segs)if(thru(o,b))n+=3;return n};
 const at=(l,c)=>{const k=1+(c>>3)*.9,d=c%8==0?l.dir:DIR.filter(d=>d[0]!=l.dir[0]||d[1]!=l.dir[1])[c%8-1]||[1,-1],ex=l.dx+d[0]*U*k,ey=l.dy+d[1]*U*.9*k,x=Math.max(left,Math.min(w-6-l.bw,d[0]>0?ex:d[0]<0?ex-l.bw:ex-l.bw/2)),y=ey-l.bh/2;return[x,y,x+l.bw,y+l.bh,ex,ey]};
 // keep：沿用上一次的位置；全部重排一遍如果冲突更少，就换成重排的结果
 const solve=(O,keep)=>{boxes.length=segs.length=0;let sum=0;const R=new Map;for(const l of O){let b,c=l.c,n;if(!l.far){const x=l.dx>0&&l.dx<w?Math.max(wide?left:8,Math.min(w-8-l.bw,l.dx-l.bw/2)):l.dx-l.bw/2,y0=Math.max(top,l.dy-24-l.bh),o=boxes.find(o=>x<o[2]+6&&x+l.bw>o[0]-6&&y0<o[3]+6&&y0+l.bh>o[1]-6),y=o?Math.max(top,o[1]-8-l.bh):y0;b=[x,y,x+l.bw,y+l.bh,l.dx,y+l.bh]}else{if(keep&&c>=0){b=at(l,c);n=hit(b,l)}if(!b||n){let m=1e9;for(let k=0;k<N;k++){const t=at(l,k),v=hit(t,l)+k*.02;if(v<m){m=v;b=t;c=k}}n=Math.floor(m)}sum+=n+(c>=24?.3:0);segs.push([l.dx,l.dy,(b[0]+b[2])/2,(b[1]+b[3])/2])}boxes.push(b);R.set(l,[b,c])}return[sum,R]};
 // 全部重排比较费时，转动时最多每 0.3 秒排一次
 let best=solve(on,1);const now=performance.now(),due=now-solved>300||on.length!=solvedN;if(best[0]&&!due)dirty2=true;if(best[0]&&due)for(const O of [on,on.slice().reverse(),on.slice().sort((p,q)=>p.dy-q.dy),on.slice().sort((p,q)=>q.dx-p.dx),...on.length>14?[]:on.map((_,i)=>[...on.slice(i),...on.slice(0,i)]).slice(1)]){if(!best[0])break;const s=solve(O,0);if(s[0]<best[0])best=s}if(due){solved=performance.now();solvedN=on.length}
 for(const l of on){const[b,c]=best[1].get(l);l.c=c;const no=l.far&&!l.grp&&l.q!=sel&&mix<.3&&cp.length()<20*zoom&&(c>=(chip(l.q)?20:40)||crowd(best[1],l,on)); // 近看还是放不下的，先只留点，再放大就出来
  l.e.style.visibility=no?'hidden':'visible';l.path.style.display=no?'none':'';const e=calm.matches||l.x==null||!l.far?1:.25;l.x=l.x==null?b[0]-l.dx:l.x+(b[0]-l.dx-l.x)*e;l.y=l.y==null||e==1?b[1]-l.dy:l.y+(b[1]-l.dy-l.y)*e;if(Math.abs(b[0]-l.dx-l.x)+Math.abs(b[1]-l.dy-l.y)>.5)dirty2=true;
  const x=l.dx+l.x,y=l.dy+l.y;l.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  // 引线：略带弧度的一笔，两端都碰到东西
  const ex=x+l.bw/2,ey=l.far?y+l.bh/2:y+l.bh,mx=(l.dx+ex)/2+(ey-l.dy)*.06,my=(l.dy+ey)/2-(ex-l.dx)*.06;l.path.setAttribute('d',`M${l.dx.toFixed(1)} ${l.dy.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);l.dot.setAttribute('cx',l.dx);l.dot.setAttribute('cy',l.dy)}}
let dirty2=false,solved=-1e9,solvedN=-1;
// 和排在前面的标签重叠
const crowd=(M,l,on)=>{const b=M.get(l)[0];for(const o of on){if(o==l)return false;const a=M.get(o)[0];if(o.e.style.visibility!='hidden'&&b[0]<a[2]&&b[2]>a[0]&&b[1]<a[3]&&b[3]>a[1])return true}};
const pic=(q,i,s='')=>`trips/${q.id}/${i+1}${s}.jpg`;
const short=d=>((d+540)%360)-180;
const all=()=>[...PLACES,...mine];
// 导览分三级：国家、城市、项目。国家是小标题，城市一直看得见，点城市才展开项目；手机上先选国家。项目的类别有城市模型、设计项目、小屋、精修建筑、旅行照片
const chip=q=>q.todo&&!q.links?1:0,lands=()=>{const M=new Map;for(const q of all()){const c=COUNTRY(q.name);M.has(c)||M.set(c,[]);M.get(c).push(q)}const o=M.get('其他');if(o){M.delete('其他');M.set('其他',o)}for(const L of M.values())L.sort((a,b)=>chip(a)-chip(b));return M},tops=()=>[...lands().values()].flat(),el_=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e},KO=Object.keys(BRANCH);
const kids=q=>{const L=[...q.links||[]];if(q.trip){L.push({t:`${q.trip.photos.length} 张照片`,k:'旅行照片',d:q.trip.when,run:()=>view(q,0)});}return L.sort((a,b)=>KO.indexOf(a.k)-KO.indexOf(b.k))};
function branch(l,full){const e=el_(l.wait?'div':l.run?'button':'a',l.wait?'br w':'br'),i=el_('i'),s=el_('span','',l.t);if(l.run)e.onclick=l.run;else if(l.u)e.href=l.u;i.style.setProperty('--k',BRANCH[l.k]);if((full||l.wait)&&l.d)s.append(el_('em','',l.d));e.append(i,s,el_('small','',l.k));return e}
const brief=q=>{const L=kids(q),d=L.filter(l=>l.k=='设计项目');return d.length?'设计项目：'+d.map(l=>l.wait?'待补充':l.t).join('、'):[...new Set(L.map(l=>l.k))].join('、')};
let ex=null,land=null;
function list(){const A=tops();$('ls').textContent='';$('nn').textContent=A.length;$('nd').textContent=`个地方，${A.flatMap(kids).filter(l=>l.k=='设计项目'&&!l.wait).length} 个设计项目`;$('hm').className=sel?'':'on';const G=lands();if(!G.has(land))land=[...G.keys()][0];$('ct').replaceChildren(...[...G].map(([c,L])=>{const b=el_('button','',c);b.append(el_('small','',String(L.length)));b.setAttribute('aria-pressed',c==land);b.onclick=()=>{land=c;list();$('ls').scrollLeft=0;if(!sel)region(c)};return b}));
 for(const[c,L]of G){const g=el_('li','ld'),h=el_('h2'),hb=el_('button','',c),cu=el_('ul');hb.append(el_('small','',`${L.length} 个地方`));hb.title='在地球上看'+c;hb.onclick=()=>{if(sel)home();land=c;list();region(c)};h.append(hb);let td=null;g.classList.toggle('cur',c==land);g.append(h,cu);$('ls').append(g);for(const q of L){if(chip(q)){if(!td){td=el_('li','td');td.append(el_('p','','去过，模型待制作'));cu.append(td)}const b=el_('button','o',q.name);b.setAttribute('aria-pressed',sel==q);b.onclick=()=>{open(q);$('ls').querySelectorAll('.o')[A.indexOf(q)]?.focus({preventScroll:true})};td.append(b);if(sel==q){if(innerWidth<900)$('ls').scrollLeft=b.offsetLeft-60;else b.scrollIntoView({block:'nearest'})}continue}const li=el_('li'),r=el_('div','rw'),b=el_('button','o'),i=el_('i'),n=el_('span','',q.name),K=kids(q),on=sel==q,op=K.length&&ex==q.id;b.setAttribute('aria-pressed',on);i.style.setProperty('--k',KINDS[q.kind]);if(K.length&&!op)n.append(el_('em','',brief(q)));b.append(i,n,el_('small','',['城市模型','设计作品'].includes(q.kind)?'':q.kind));if(K.length){b.setAttribute('aria-expanded',!!op);b.append(el_('u'))}
  b.onclick=()=>{if(sel==q&&K.length&&innerWidth>=900){ex=op?null:q.id;list()}else open(q);$('ls').querySelectorAll('.o')[A.indexOf(q)]?.focus({preventScroll:true})};r.append(b);li.append(r);
  if(mine.includes(q)){const x=el_('button','x','×');x.setAttribute('aria-label','移除'+q.name);x.onclick=()=>{mine=mine.filter(o=>o!=q);save();if(sel==q)home();list();drawLabels();say(q.name+'已移除','撤销',()=>{mine.push(q);save();list();drawLabels()})};r.append(x)}
  if(op){const u=el_('ul','kd');u.setAttribute('aria-label',q.name+'里的项目');for(const l of K){const k=el_('li');k.append(branch(l));u.append(k)}li.append(u)}
  cu.append(li);if(on){if(innerWidth<900)$('ls').scrollLeft=li.offsetLeft-$('ls').offsetLeft-60;else li.scrollIntoView({block:'nearest'})}}}}
const got={};function pre(q){const u=q.links&&q.links[0]&&q.links[0].u.split('#')[0];if(!u||got[u]||navigator.connection&&navigator.connection.saveData)return;got[u]=1;for(const f of (window.PRE||{})[u]||[]){const l=document.createElement('link');l.rel='prefetch';l.href=new URL(u+f,document.baseURI).href;document.head.append(l)}}
function open(q){if(picking)stopPick();sel=q;ex=q.id;land=COUNTRY(q.name);const K=q.trip?[]:kids(q);moved=true;$('in').textContent=q.name;$('ik').textContent=q.kind;$('ik').style.setProperty('--k',KINDS[q.kind]);$('ic').textContent=(COUNTRY(q.name)+'　').replace('其他　','')+deg(q.lat,'N','S')+'　'+deg(q.lon,'E','W');$('ip').textContent=q.trip?`${q.trip.when}，${q.trip.photos.length} 张照片`:q.todo?(q.ask?q.ask+'。':'')+'模型待制作':q.note||(K.length==1&&!K[0].wait&&K[0].d)||(q.links?'':'模型还没开始做');$('ig').textContent='';if(K.length>1||K[0]?.wait)$('ig').append(...K.map(l=>branch(l,1)));else for(const l of K){const a=el_('a','go');a.href=l.u;a.append(el_('span','',l.t));$('ig').append(a)}
 $('ig').classList.toggle('ts',!!q.trip);$('ig').classList.toggle('bg',K.length>1||!!K[0]?.wait);if(q.trip)q.trip.photos.forEach((p,i)=>{const b=document.createElement('button'),m=new Image;b.className='th';b.setAttribute('aria-label',`看大图：${p.alt}`);m.src=pic(q,i,'s');m.alt='';b.append(m);b.onclick=()=>view(q,i);$('ig').append(b)});
 pre(q);$('i').hidden=false;go.lon=st.lon+short(q.lon-st.lon);go.lat=q.lat;go.d=q.mini?30:q.trip?25:tight(q)?12.4:q.todo?20:34;list();drawLabels();size();hash(PLACES.includes(q)?q.id:'')}
// 地名册：上面按“我和这里”的关系计数，没说过关系的算“待确认”；下面按国家、城市、项目排
const GROUPS=[['住过','住过'],['上学','上学'],['留学','留学'],['去过','去过'],['城市模型','待确认'],['设计作品','有设计项目的地方']];
function book(){const A=tops(),D=A.flatMap(kids).filter(l=>l.k=='设计项目'&&!l.wait).length;$('bs').textContent=$('bl').textContent='';const tile=(k,n,t)=>{const c=el_('div');c.style.setProperty('--k',k);c.append(el_('b','',String(n)),el_('span','',t));$('bs').append(c)};
 for(const[k,t]of GROUPS){const L=A.filter(q=>q.kind==k);if(L.length&&k!='设计作品')tile(KINDS[k],L.length,t)}
 for(const[c,L]of lands()){const ul=el_('ul');
  for(const q of L){const li=el_('li'),b=el_('button'),i=el_('i'),K=kids(q);i.style.setProperty('--k',KINDS[q.kind]);b.append(i,el_('b','',q.name),el_('small','',q.ask?'去过，位置待确认':q.todo?'去过，模型待制作':{城市模型:'待确认',设计作品:''}[q.kind]??q.kind));b.onclick=()=>{$('bd').close();open(q)};li.append(b);if(K.length){const u=el_('ul','kd');for(const l of K){const e=el_('li');e.append(branch(l,1));u.append(e)}li.append(u)}ul.append(li)}const h=el_('h3','',c);h.append(el_('small','',`${L.length} 个地方`));$('bl').append(h,ul)}
 if(D)tile(BRANCH['设计项目'],D,'设计项目');$('bd').showModal()}
$('bk').onclick=book;$('bx').onclick=()=>$('bd').close();
// 旅行照片大图
let vq=null,vi=0;function view(q,i){const P=q.trip.photos;vq=q;vi=(i+P.length)%P.length;const p=P[vi];$('pi').src=pic(q,vi);$('pi').alt=p.alt;$('pt').textContent=p.at;$('pd').textContent=p.day;$('pn').textContent=`${vi+1} / ${P.length}`;if(!$('pv').open)$('pv').showModal()}
$('pa').onclick=()=>view(vq,vi-1);$('pb').onclick=()=>view(vq,vi+1);$('px').onclick=()=>$('pv').close();$('pv').addEventListener('keydown',e=>{if(e.key=='ArrowLeft')view(vq,vi-1);if(e.key=='ArrowRight')view(vq,vi+1)});let sx=null;$('pi').addEventListener('pointerdown',e=>sx=e.clientX);$('pi').addEventListener('pointerup',e=>{if(sx!=null&&Math.abs(e.clientX-sx)>40)view(vq,vi+(e.clientX<sx?1:-1));sx=null});
function home(){const t=sel&&sel.trip;sel=ex=null;if(t)drawLabels();go.d=HOME.d;$('i').hidden=true;list();size();hash('')}
const hash=s=>{try{history.replaceState(null,'',s?'#'+s:location.pathname+location.search)}catch{}};
$('ix').onclick=$('hm').onclick=home;

// 拖动、缩放、点击
const el=rd.domElement,pt=new Map;let moved=false,drag=0,pinch=0,picking=null;
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size==1)drag=0;pinch=0});
el.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];pt.set(e.pointerId,[e.clientX,e.clientY]);moved=true;
 if(pt.size==2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)scale(pinch/d);pinch=d;drag=99;return}
 drag+=Math.abs(dx)+Math.abs(dy);if(sel&&sel.mini){fg.az-=dx*.006;fg.el=Math.min(1.35,Math.max(.22,fg.el+dy*.005))}else{const k=.0052*(go.d-R);go.lon-=dx*k;go.lat=Math.min(80,Math.max(-80,go.lat+dy*k))}});
const end=e=>{const had=pt.delete(e.pointerId);pinch=0;if(had&&e.type=='pointerup'&&drag<7&&!pt.size)tap(e)};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
function scale(k){moved=true;if(sel&&sel.mini){fg.d=Math.max(3.4,fg.d*k);if(fg.d>10)home()}else{go.d=Math.min(60,go.d>20.5&&k>1?go.d*k:Math.max(MIN,R+(go.d-R)*(go.d<20?k**1.6:k)));
 // 对着某座城市一直放大，就进入它的立体微缩城市
 if(k<1&&go.d<23&&!picking){const c=ll(go.lat,go.lon,1);let q=null,m=.24,n=0;for(const p of PLACES){const d=ll(p.lat,p.lon,1).distanceTo(c);if(d<.24)n++;if(d<m){m=d;q=p}}if(q&&q!=sel&&(n<5||go.d<MIN+.2))open(q)}}}
el.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.002))},{passive:false});
const ray=new T.Raycaster,ball=new T.Sphere(new V,R);
function tap(e){ray.setFromCamera({x:e.clientX/w*2-1,y:1-e.clientY/h*2},cam);const hit=ray.ray.intersectSphere(ball,new V);if(picking){if(!hit){return}const{lat,lon}=toLL(hit),p=picking;stopPick();put({...p,lat:+lat.toFixed(2),lon:+lon.toFixed(2)});return}
 let best=null,bd=22;if(mix<.3)for(const l of labels)if(l.far&&l.on){const d=Math.hypot(e.clientX-l.dx,e.clientY-l.dy);if(d<bd){bd=d;best=l.q}}if(best){const c=COUNTRY(best.name);if(groups.get(c)?.on){land=c;list();region(c)}else if(best!=sel)open(best)}}
addEventListener('keydown',e=>{if(e.target.closest('dialog,input,select'))return;const k={ArrowLeft:[-9,0],ArrowRight:[9,0],ArrowUp:[0,7],ArrowDown:[0,-7]}[e.key];if(k){moved=true;if(sel&&sel.mini)fg.az+=k[0]*.03;else{go.lon+=k[0];go.lat=Math.min(80,Math.max(-80,go.lat+k[1]))}}else if(e.key=='+'||e.key=='=')scale(.88);else if(e.key=='-')scale(1.14);else if(e.key=='Escape'){if(picking)stopPick();else if(sel)home()}});

// 添加城市
$('dl').append(...CITIES.map(c=>{const o=document.createElement('option');o.value=c.name;if(c.cn!=c.name)o.label=c.cn;return o}));
let mt=0;function say(t,btn,fn){clearTimeout(mt);$('mt').textContent=t;$('mx').hidden=!btn;$('mx').textContent=btn||'';$('mx').onclick=()=>{$('m').hidden=true;fn&&fn()};$('m').hidden=false;if(!picking)mt=setTimeout(()=>$('m').hidden=true,5000)}
function stopPick(){picking=null;document.body.classList.remove('pick');$('m').hidden=true}
function put(q){q.id='m'+Date.now();mine.push(q);save();drawLabels();open(q)}
$('add').onclick=()=>{$('er').hidden=true;$('dg').showModal()};$('dx').onclick=()=>$('dg').close();
$('f').onsubmit=e=>{e.preventDefault();const name=(n=>EN[n]||[...PLACES,...CITIES].find(c=>c.name.toLowerCase()==n.toLowerCase())?.name||n)($('q').value.trim().replace(/市$/,'')),kind=$('k').value,err=t=>{$('er').textContent=t;$('er').hidden=false};if(!name)return err('先写一个城市名称。');const p=base(name);if(p){p.kind=kind;tags=tags.filter(q=>q.name!=name);tags.push({id:p.id,name,kind,lat:p.lat,lon:p.lon});save();$('dg').close();$('q').value='';drawLabels();open(p);return say(`${name}已标为“${kind}”`)}if(all().some(q=>q.name==name))return err(name+'已经在地球上了。');const c=CITIES.find(c=>c.name==name);$('dg').close();$('q').value='';if(c)put({name,kind,lat:c.lat,lon:c.lon});else{home();picking={name,kind};document.body.classList.add('pick');say(`在地球上点一下${name}的位置`,'取消',stopPick)}};
$('cp').onclick=async()=>{const out=[...tags,...mine];if(!out.length)return say('先添加城市，再复制名单');const t='我的城市名单：\n'+out.map(q=>`${q.name}（${q.kind}）${q.lat}, ${q.lon}`).join('\n');try{await navigator.clipboard.writeText(t);say('名单已复制，粘贴发给 Claude 就行')}catch{$('ip').textContent='浏览器没有允许复制，请手动选中下面的文字。';$('in').textContent='我的城市名单';$('ik').textContent=$('ic').textContent='';$('ig').className='';const a=document.createElement('textarea');a.readOnly=true;a.value=t;$('ig').replaceChildren(a);$('i').hidden=false;a.select()}};
self.claude?.hot?.snapshot?.(()=>({q:$('q').value,k:$('k').value,o:$('dg').open}));self.claude?.hot?.ready?.(d=>{if(d?.o){$('q').value=d.q||'';$('k').value=d.k||'去过';$('dg').showModal()}});

size();list();drawLabels();$('ld').remove();
const byHash=()=>{const q=PLACES.find(p=>[p.id,...p.old||[]].includes(location.hash.slice(1)));if(q&&q!=sel)open(q)};byHash();addEventListener('hashchange',byHash);
let last=performance.now();
let sk=0;function step(dt){const t=last/1000,drift=mix==0&&!calm.matches;if(drift)sk+=dt;const f=calm.matches?1:1-Math.exp(-dt*5);let d=0;const ease=(a,b)=>{for(const k in a){const x=(b[k]-a[k])*f;d+=Math.abs(x);a[k]+=x}};if(!moved&&!calm.matches)go.lon=HOME.lon+Math.sin(t*.25)*5;ease(st,go);ease(fo,fg);if(mix==0&&near!=sel){near=sel&&sel.mini?sel:null;Object.assign(fo,{az:near&&near.az||.35,el:.5,d:5.6});Object.assign(fg,fo)}const m=sel&&near==sel?1:0;if(mix!=m){mix=calm.matches?m:m?Math.min(1,mix+dt/1.5):Math.max(0,mix-dt/1.1);d=1}if(d>1e-4||dirty||dirty2){dirty=dirty2=false;pose();cam.updateMatrixWorld();const K=mix*mix*(3-2*mix);stand.value=(1-K)*Math.max(0,Math.min(1,(cam.position.length()-R-2)/8));for(const q of MINIS)q.obj.userData.fit(near==q?K:0);hemi.intensity=1-.20*K;sun.intensity=.31*K;place();space(K);sky.userData.move(sk,Math.max(0,1-2*K));rd.render(sc,cam)}
 else if(drift){sky.userData.move(sk,1);rd.render(sc,cam)}}
let run=true;const loop=n=>{const gap=n-last,dt=Math.min(.1,gap/1000);last=n;if(gap<200&&(ema+=(gap-ema)*.05)>38&&crisp>.55){crisp*=.8;ema=20;size()}if(run)step(dt);requestAnimationFrame(loop)};requestAnimationFrame(loop);
window.EARTH={sky,region,labels,go,scale,ready:()=>ready,step,open,home,all,stop:()=>run=false}}
