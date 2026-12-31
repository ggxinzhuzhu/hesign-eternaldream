// 读压缩过的模型数据（.bin）。PK.get(网址, 每收到一段的回调) 返回原来的对象；原来是 base64 的地方变成字节数组。
// 网页开头可以先把 fetch 放进 window.PQ，数据和脚本就能同时下载。打包脚本是 pack.py。
(()=>{const me=document.currentScript.src,TA={1:Uint8Array,2:Uint16Array,4:Uint32Array};
const open_=async u=>{const q=window.PQ&&PQ[u];if(q){delete PQ[u];const r=await q.catch(()=>0);if(r&&r.ok)return r}for(let i=0;;i++)try{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);return r}catch(e){if(i>1)throw e;await new Promise(q=>setTimeout(q,700*(i+1)))}};
const raw=async(u,cb)=>{const r=await open_(u);if(!r.body)return[new Uint8Array(await r.arrayBuffer())];const R=r.body.getReader(),C=[];for(;;){const{done,value}=await R.read();if(done)break;C.push(value);cb&&cb(value.length)}return C};
let old;const unz=async C=>{const b=new Blob(C);if(window.DecompressionStream)return new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 await(old=old||new Promise((ok,no)=>{const s=document.createElement('script');s.src=me.replace('pk.js','fflate.js');s.onload=ok;s.onerror=no;document.head.append(s)}));const u=fflate.gunzipSync(new Uint8Array(await b.arrayBuffer()));return u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength)};
const un=(b,o,[len,es,a,c,ty])=>{const n=len/es,out=new Uint8Array(len);if(es===1)out.set(new Uint8Array(b,o,len));else{const s=new Uint8Array(b,o,len);for(let e=0;e<es;e++)for(let i=0,k=e*n,j=e;i<n;i++,j+=es)out[j]=s[k++]}
 const v=new TA[es](out.buffer);if(a&&es>1)for(let i=0;i<n;i++)v[i]=v[i]>>>1^-(v[i]&1);
 for(const l of[c,a])if(l)for(let i=l;i<n;i++)v[i]+=v[i-l];return ty===1?Array.from(new Int16Array(out.buffer)):ty===2?Array.from(new Int32Array(out.buffer)):out};
window.PK={raw,async get(u,cb){const b=await unz(await raw(u,cb)),hl=new DataView(b).getUint32(0,true),{k,d}=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl))),B=[];let o=4+hl;for(const q of k){B.push(un(b,o,q));o+=q[0]}
 const w=v=>{if(typeof v==='string')return v.charCodeAt(0)===1?B[+v.slice(1)]:v;if(v&&typeof v==='object')for(const i in v){const x=v[i];if(typeof x==='string'?x.charCodeAt(0)===1:x&&typeof x==='object')v[i]=w(x)}return v};return w(d)},
 // 图片：先画小图，画面出来以后再换大图
 img:async u=>{const m=new Image();m.src=URL.createObjectURL(new Blob(await raw(u)));await m.decode();return m}}})();
