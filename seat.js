/* 화면 크기별 자리 정리 (맨 나중에 불러 앞의 규칙들을 하나로 맞춤)
   오른쪽 줄은 위에서부터 지도 → 접속·날씨·요새 → 메뉴 → 싸움 단추. 메뉴는 늘 같은 차례로 위에서 아래로 채우고, 싸움 단추에 닿기 전에 왼쪽 다음 줄로 넘어감
   새 메뉴 단추는 ORD 에 이름만 넣으면 됨. 폰의 간단한 화면(body.hs)은 sculptui.js 의 HSM 이 맡고 여기서는 크기만 맞춤 */
{const s=document.createElement('style'),ORD=['more-b','m-bag','m-skill','m-cube','m-fun','m-twq','m-mount'];
s.textContent=`body:not(.hs) #menu{grid-auto-flow:column!important;grid-template-columns:none!important;grid-template-rows:repeat(var(--mr,7),46px)!important;grid-auto-columns:46px!important;gap:6px!important;width:auto!important}
body:not(.hs) #menu>button{width:46px!important;height:46px!important}
${ORD.map((k,i)=>`body:not(.hs) #menu>#${k}{order:${i-9}!important}`).join('')}
/* 물약 개수가 옆 기술의 단축키를 가리지 않게 왼쪽 아래로 */
#act #pot span{right:auto;left:-6px}
body:not(.hs) #net{top:105px!important}body:not(.hs) #wxc{top:125px!important}
#mback{display:none;position:fixed;inset:-40px;z-index:2;pointer-events:auto;background:#04060bb8}body.mo #mback{display:block}body.mo #hud>*:not(#more):not(#mback),body.mo #cht{visibility:hidden!important}body.mo #hud>*:not(#more):not(#mback) *,body.mo #cht *{visibility:hidden!important}
@media(min-height:561px) and (max-height:640px){body:not(.hs) #hud:not(.pv) #view{bottom:178px!important}}
@media(min-height:561px){body:not(.hs) #war{top:126px!important}body:not(.hs) #hud:has(#wxc:not([hidden])) #war{top:146px!important}
 body:not(.hs) #menu{top:var(--mt,184px)!important}body:not(.hs) #hud #mnt{right:11px!important;bottom:264px!important}
 /* 지도 밑에 두 칸도 안 남는 높이: 메뉴를 지도 왼쪽으로 */
 body.mt:not(.hs) #menu{top:8px!important;right:114px!important}}
/* 작은 폰: 조이스틱과 싸움 단추를 같은 비율로 줄여 사이를 띄움 */
@media(max-width:350px) and (orientation:portrait){body.hs #stick{transform:scale(.76)!important;left:8px!important}body.hs #act{transform:scale(.8)!important;right:6px!important}body.hs #log{max-width:calc(100vw - 184px)!important}}
@media(max-height:345px) and (min-width:560px){body.hs #act{transform:scale(.78)!important}body.hs #stick{transform:scale(.78)!important}body.hs #hud #mnt{right:196px!important}}
/* 지도: 확대 단추는 지도 위쪽에 따로 한 줄 */
.mzb{height:auto!important;padding:0 4px 8px!important}.mzb button{margin-top:0!important;width:44px!important;height:44px!important}
#map .mzi>.mbs{transition:left .7s linear,top .7s linear,translate .25s}#map .mzi>.mbs.cr{display:none}`;document.head.append(s);
/* 메뉴 줄 수: 남은 높이를 재서 정함 */
const run=()=>{if(!started||document.hidden)return;const B=document.body,m=$('menu');if(!m||$('hud').hidden||B.classList.contains('hs'))return;const n=[...m.children].filter(e=>getComputedStyle(e).display!=='none').length||1,H=innerHeight;let r=2,top_=0,t=184;
 if(H>560){const hb=$('hud').getBoundingClientRect(),b=[...['war','wxc','net'].map(k=>$(k))].reduce((v,e)=>{if(!e||e.hidden)return v;const q=e.getBoundingClientRect();return q.height>3?Math.max(v,q.bottom):v},106);t=Math.round(b-hb.top)+6;
  const a=['mnt','pkm','auto'].map(k=>$(k)).filter(e=>e&&e.offsetHeight).map(e=>e.getBoundingClientRect().top),lim=(a.length?Math.min(...a):H-320)-6-hb.top;r=Math.floor((lim-t+6)/52);if(r<2){r=2;top_=1}r=Math.min(r,n);
  // 마지막 줄에 하나만 남으면 고르게 나눔
  const c=Math.ceil(n/r);r=Math.ceil(n/c)}
 B.classList.toggle('mt',!!top_);m.style.setProperty('--mr',r);m.style.setProperty('--mt',t+'px')};
addEventListener('resize',()=>{run();setTimeout(run,80)});setInterval(run,700);
/* 메뉴 창: 다른 것을 가리지 않는 빈자리가 있으면 메뉴 단추 왼쪽에 펴고, 없으면(폰·좁은 창) 가운데에 띄우고 뒤를 가림. 바깥을 누르면 닫힘 */
const bk=document.createElement('div');bk.id='mback';bk.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation()});bk.addEventListener('click',e=>{e.stopPropagation();$('more').hidden=true});$('hud').append(bk);
const seat=()=>{const e=$('more'),B=document.body;B.classList.remove('mo');if(e.hidden)return;const W=innerWidth,H=innerHeight,put=(k,v)=>e.style.setProperty(k,v,'important'),hs=B.classList.contains('hs'),m=$('menu').getBoundingClientRect(),hb=$('hud').getBoundingClientRect(),low=H<=560;
 for(const k of['max-height','overflow-y'])e.style.removeProperty(k);put('margin-top','0px');put('width',(low?Math.min(W-16,hs?560:600):W>=440?396:W-20)+'px');put('grid-template-columns',`repeat(${low?7:4},minmax(0,1fr))`);
 const w=e.offsetWidth,h=e.offsetHeight,top=clamp(m.top,8,Math.max(8,H-28-h));let x=0;
 if(!hs&&!low&&W>=900){const q=[...document.querySelectorAll('#act button,#mnt,#pkm,#me,#quest,#gsq,#view,#stick,#bfs>*,#qre')].map(x=>x.getBoundingClientRect()).filter(r=>r.width>3&&r.bottom>top-6&&r.top<top+h+6),ok=x=>x-w>=6&&!q.some(r=>r.left<x+4&&r.right>x-w-4),a=m.left-8,b=Math.min(a,...q.filter(r=>r.left>W/2).map(r=>r.left-8));x=ok(a)?a:ok(b)?b:0}
 let t=top;if(!x){B.classList.add('mo');x=Math.round((W+w)/2);if(h>H-20){put('max-height',H-20+'px');put('overflow-y','auto')}t=Math.max(10,(H-Math.min(h,H-20))/2)}
 put('right',Math.round(W-x)+'px');put('top',Math.round(t-hb.top)+'px')};
new MutationObserver(()=>{seat();setTimeout(seat,0)}).observe($('more'),{attributes:true,attributeFilter:['hidden']});addEventListener('resize',()=>setTimeout(seat,140));
/* 지도 표시 비켜 놓기: 성채는 제자리, 우두머리는 가까운 빈자리로. 작은 표시는 자리가 없으면 확대했을 때 보임 */
const tidy=()=>{const w=document.querySelector('#map .mzi');if(!w||!w.offsetWidth)return;const S_=w.offsetWidth,U=[],hit=(x,y,r)=>U.some(u=>Math.hypot(u[0]-x,u[1]-y)<u[2]+r);for(const e of w.querySelectorAll('[data-a=go]')){const p=PLACES()[+e.dataset.k];if(p&&(p.nat||p.n==='중앙 요새')){const x=e.offsetLeft+e.offsetWidth/2,y=e.offsetTop+e.offsetHeight/2,k=S_/2048;U.push([x,y,15]);/* 이름 글자 자리 */for(const d of[-60,0,60])U.push([x+d*k,y+44*k,16*k])}}
 const L=[...w.querySelectorAll('.mbs')].filter(e=>!e.hidden).sort((a,b)=>a.classList.contains('sm')-b.classList.contains('sm'));for(const e of L){const sm=e.classList.contains('sm'),fr=w.classList.contains('fr'),R=sm?fr?7:16:fr?18:26,x=parseFloat(e.style.left)/100*S_,y=parseFloat(e.style.top)/100*S_;let b=null;for(let d=0;d<=(sm?26:56)&&!b;d+=6)for(let k=0;k<(d?12:1);k++){const a=k/12*Math.PI*2,X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d;if(X>R&&Y>R&&X<S_-R&&Y<S_-R&&!hit(X,Y,R)){b=[X,Y];break}}
  e.classList.toggle('cr',!b);if(b){U.push([...b,R]);const v=Math.round(b[0]-x)+'px '+Math.round(b[1]-y)+'px';if(e.dataset.v!==v){e.dataset.v=v;e.style.translate=v}}}};
{const o0=open;open=w=>{const r=o0(w);if(w==='map')tidy();return r};for(const k in o0)if(!(k in open))open[k]=o0[k]}
let z0=0,t0=0;setInterval(()=>{if(sheet!=='map'||document.hidden)return;const w=document.querySelector('#map .mzi'),z=w&&w.offsetWidth;if(z&&(z!==z0||performance.now()-t0>1400)){z0=z;t0=performance.now();tidy()}},150)}
