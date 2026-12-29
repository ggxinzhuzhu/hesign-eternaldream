// 新界面的小补充：左上角城市名；天黑时文字换成浅色
{const h=document.querySelector('.pn h1');const t=document.createElement('div');t.id='tt';t.setAttribute('aria-hidden','true');const d=document.currentScript.dataset;t.textContent=d.city||(h?h.textContent:document.title);
if(d.ll){const s=document.createElement('small');s.textContent=d.ll;t.append(s)}document.body.append(t);
// 按太阳时刻判断：界面里的“一天”滑杆和说明文字
const th=document.getElementById('th'),ti=document.getElementById('ti'),f=()=>{const s=ti?ti.textContent:'';document.body.classList.toggle('nt',!!(/地平线以下/.test(s)||(m=>m&&+m[1]<6)(s.match(/高度角?\s*(-?\d+)°/))||!!th&&(+th.value>1230||+th.value<290)))};f();if(ti)new MutationObserver(f).observe(ti,{childList:true,characterData:true,subtree:true});if(th)th.addEventListener('input',f)}
