// 图标遮挡：隔一小会儿用低分辨率画一遍深度，看每个图标前面有没有东西挡着。挡住就藏，转到看得见再出现。
// const O=OCC(THREE,renderer,scene,()=>camera,redraw);  每次画完 O.tick();  显示前 O.vis(唯一对象, 世界坐标, 自身半径)
window.OCC=function(T,ren,sc,cam,redraw,opt){
  const o=Object.assign({w:384,gap:160,tol:.004,min:.05},opt),gl=ren.getContext(),mem=new Map,EPS=1e-7;
  let dead=!(typeof WebGL2RenderingContext!=='undefined'&&gl instanceof WebGL2RenderingContext),rt,out,qs,qc,mat,pbo,buf,D=null,busy=0,last=-1e9,cost=30,timer=0,self=0,seen=new Float64Array(32),W=0,H=0,V=new T.Vector3,n=0;
  function size(c){const w=o.w,h=Math.max(32,Math.round(w/(c.aspect||1)))&~1;if(rt&&W===w&&H===h)return;W=w;H=h;for(const r of[rt,out])if(r){r.depthTexture&&r.depthTexture.dispose();r.dispose()}
    const p={minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false};rt=new T.WebGLRenderTarget(w,h,p);rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);out=new T.WebGLRenderTarget(w,h,{...p,depthBuffer:false});
    // 和画到屏幕时用同一套着色器，免得第一次要重新编译
    if(o.screen!==false){rt.isXRRenderTarget=true;if('outputEncoding'in ren)rt.texture.encoding=ren.outputEncoding;else rt.texture.colorSpace=ren.outputColorSpace}
    if(!mat){mat=new T.ShaderMaterial({uniforms:{d:{value:null},n:{value:1},f:{value:2},o:{value:0}},depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'precision highp float;uniform highp sampler2D d;uniform float n,f,o;varying vec2 u;void main(){float z=texture2D(d,u).r,v=z;if(o<.5){v=n*f/(f-(f-n)*z);v=log2(v/n)/log2(f/n);}v=clamp(v,0.,.999999);vec3 e=fract(v*vec3(1.,256.,65536.));e.xy-=e.yz/256.;gl_FragColor=vec4(e*256./255.,1.);}'});
      qs=new T.Scene;const m=new T.Mesh(new T.PlaneGeometry(2,2),mat);m.frustumCulled=false;qs.add(m);qc=new T.OrthographicCamera(-1,1,1,-1,0,1);pbo=gl.createBuffer()}
    mat.uniforms.d.value=rt.depthTexture;buf=new Uint8Array(w*h*4)}
  const sig=c=>{let m=0;for(let i=0;i<16;i++){const a=c.matrixWorld.elements[i],b=c.projectionMatrix.elements[i];m=Math.max(m,Math.abs(a-seen[i])/(1+Math.abs(a)),Math.abs(b-seen[16+i])/(1+Math.abs(b)))}return m>EPS};
  function probe(){timer=0;if(dead||busy||document.hidden)return;const c=cam(),t0=performance.now();last=t0;busy=1;n++;
    const R=ren.getRenderTarget(),au=ren.shadowMap.autoUpdate,nu=ren.shadowMap.needsUpdate,ac=ren.autoClear;let q;
    try{size(c);c.updateMatrixWorld();for(let i=0;i<16;i++){seen[i]=c.matrixWorld.elements[i];seen[16+i]=c.projectionMatrix.elements[i]}
      q={v:c.matrixWorldInverse.clone(),w:c.matrixWorld.clone(),p:c.projectionMatrix.clone(),n:c.near,f:c.far};const E=q.p.elements;if(q.o=E[11]===0){const d=-2/E[10],a=-E[14]*d;q.n=(a-d)/2;q.f=(a+d)/2}
      ren.shadowMap.autoUpdate=ren.shadowMap.needsUpdate=false;ren.autoClear=true;o.before&&o.before();ren.setRenderTarget(rt);ren.render(sc,c);o.after&&o.after();
      mat.uniforms.o.value=q.o?1:0;mat.uniforms.n.value=q.n;mat.uniforms.f.value=q.f;ren.setRenderTarget(out);ren.render(qs,qc);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo);gl.bufferData(gl.PIXEL_PACK_BUFFER,buf.length,gl.STREAM_READ);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)}
    catch(e){dead=1;console.warn('occ',e.message)}
    ren.setRenderTarget(R);ren.autoClear=ac;ren.shadowMap.autoUpdate=au;ren.shadowMap.needsUpdate=nu;if(dead)return;
    const s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0),cpu=performance.now()-t0;gl.flush();
    const wait=()=>{if(gl.isContextLost()){busy=0;return}const r=gl.clientWaitSync(s,0,0);if(r===gl.TIMEOUT_EXPIRED&&performance.now()-t0<4000)return setTimeout(wait,8);gl.deleteSync(s);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,buf);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
      cost=cost*.6+Math.max(cpu,(performance.now()-t0)*.5)*.4;busy=0;q.W=W;q.H=H;D=q;let ch=0;for(const[k,m]of mem){if(n-m.n>40){mem.delete(k);continue}const b=m.s;test(m);if(m.s!==b)ch=1}
      if(ch){self=1;redraw()}if(sig(cam()))plan()};
    setTimeout(wait,4)}
  const plan=()=>{if(!timer&&!busy&&!dead)timer=setTimeout(probe,Math.max(0,last+Math.max(o.gap,Math.min(900,cost*4))-performance.now()))};
  // 9 个点里大半被挡住才藏，少半被挡住才放出来，免得在边上闪
  function test(m){if(!D)return;V.copy(m.p).applyMatrix4(D.v);const z=-V.z,P=D.p.elements;if(z<=D.n){m.s=0;return}const O=D.o,x=O?P[0]*V.x+P[12]:(P[0]*V.x+P[8]*V.z)/z,y=O?P[5]*V.y+P[13]:(P[5]*V.y+P[9]*V.z)/z;if(Math.abs(x)>1||Math.abs(y)>1)return;
    const cx=Math.min(D.W-1,Math.floor((x+1)/2*D.W)),cy=Math.min(D.H-1,Math.floor((y+1)/2*D.H)),L=O?0:Math.log2(D.f/D.n),tol=Math.max(o.min,z*o.tol);let h=0,a=0;
    for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=cx+i,Y=cy+j;if(X<0||Y<0||X>=D.W||Y>=D.H)continue;a++;const k=(Y*D.W+X)*4,e=buf[k]/256+buf[k+1]/65536+buf[k+2]/16777216,s=O?D.n+(D.f-D.n)*e:D.n*Math.pow(2,e*L);if(s>z-tol)continue;
      if(m.r){const A=(X+.5)/D.W*2-1,B=(Y+.5)/D.H*2-1;V.set(O?(A-P[12])/P[0]:(A+P[8])*s/P[0],O?(B-P[13])/P[5]:(B+P[9])*s/P[5],-s).applyMatrix4(D.w);if(Math.hypot(V.x-m.p.x,V.z-m.p.z,o.ball?V.y-m.p.y:0)<m.r)continue}h++}
    if(a)m.s=m.s===1?(h/a<.75?1:0):(h/a<.45?1:0)}
  return{tick(){if(dead)return;if(self){self=0;if(!sig(cam()))return}if(sig(cam())||performance.now()-last>1500)plan()},
    vis(k,p,r){if(dead)return true;let m=mem.get(k);if(!m){m={p:p.clone(),r:r||0,s:-1,n};mem.set(k,m);test(m);if(!D)plan()}else{if(m.r!==(r||0)||m.p.distanceToSquared(p)>1e-6){m.p.copy(p);m.r=r||0;test(m)}m.n=n}return m.s===1},
    again(){last=Math.min(last,performance.now()-o.gap);plan()},get info(){return{mem,n,cost,dead,size:mem.size,D,buf}}}};
