/* 시작 준비: 급한 것부터 하고, 나머지는 첫 화면이 뜬 뒤에 조금씩 나눠서 함 */
const BOOT={q:[],on:0,done:0};
{const nap=(ms=0)=>new Promise(r=>setTimeout(r,ms)),gone_=()=>document.hidden;
 // 모형 파일은 지형을 만드는 동안 미리 받아 둠
 BOOT.pre=()=>{const n=local?[local.nat,local.job||local.cls,local.ap]:[pn,pc],ap=n[2]?lkRead(n[2]):null,f=ap?ap.s:JBASE[n[1]]===0&&n[1]!==3?0:1;for(const k of[(f?'f':'m')+n[0],f?'hairf':'hairm'])loadG(k).catch(()=>{});try{fetch('face_'+(f?'f':'m')+'.json').catch(()=>{})}catch{}};
 // 보이는 것들의 셰이더를 하나씩 준비 (한꺼번에 하면 화면이 통째로 멈춤)
 const seen=new WeakSet(),mats=root=>{const L=[];root.traverse(o=>{const m=o.material;if(!m||!(o.isMesh||o.isSprite||o.isPoints||o.isLine))return;for(const x of Array.isArray(m)?m:[m])if(!seen.has(x)){seen.add(x);L.push(o);break}});return L};
 const warm=async(L,ms)=>{let t=performance.now();for(const o of L){try{const k=o.children,v=o.visible;o.visible=true;o.children=[];try{PFX.warm(o,0)}finally{o.children=k;o.visible=v}}catch{}if(performance.now()-t>(BOOT.fast?140:ms)){await nap();t=performance.now()}}};
 BOOT.scene=async()=>{if(typeof PFX==='undefined'||!PFX.warm)return;const L=[];sc.traverseVisible(o=>{const m=o.material;if(!m||!(o.isMesh||o.isSprite||o.isPoints))return;for(const x of Array.isArray(m)?m:[m])if(!seen.has(x)){seen.add(x);L.push(o);break}});await warm(L,24)};
 BOOT.need=()=>{if(!BOOT.ma){BOOT.ma=1;menuArt()}};
 BOOT.post=()=>BOOT.p=(async()=>{await nap(500);BOOT.need();await nap(200);if(!bigMap)drawMap();await nap(200);
  // 효과 재료: 목록만 모아 두었다가 한 장면에 조금씩
  const rc=R.compile,rr=R.render,L=[];R.compile=s=>{L.push(...mats(s))};R.render=()=>{};try{warmFx()}catch(e){console.warn('warm',e)}finally{R.compile=rc;R.render=rr}await warm(L,16);BOOT.done=1})();
 {const b0=begin;begin=async s=>{BOOT.need();if(!bigMap)setTimeout(()=>{if(!bigMap)drawMap()},400);
  // 준비가 덜 끝났으면 잠깐 막을 치고 마저 끝낸 뒤 시작 (싸우는 도중에 멈추지 않게)
  if(!BOOT.done&&BOOT.p){BOOT.fast=1;const c=document.createElement('div');c.id='bcv';c.innerHTML='<b>전장으로 이동 중</b><i><u></u></i>';document.body.append(c);const t=performance.now();await Promise.race([BOOT.p,nap(12000)]);const r=await b0(s);await nap(Math.max(0,500-(performance.now()-t)));c.classList.add('x');setTimeout(()=>c.remove(),450);BOOT.fast=0;return r}
  return b0(s)}}
 {const m0=mapView;mapView=()=>{if(!bigMap)drawMap();return m0()}}
 // 첫 화면 음악: 화면을 한 번 누르면 바로 시작 (브라우저가 그 전에는 소리를 막음)
 {const l0=loadSfx;loadSfx=async()=>{while(!readyOK)await nap(250);return l0()}}
 const say=()=>{const e=document.querySelector('#lsp .tap');if(e&&!readyOK&&!AC&&!e.dataset.s&&/준비하는/.test(e.textContent)){e.dataset.s=1;e.insertAdjacentHTML('beforeend','<small>화면을 누르면 노래가 나옵니다</small>')}};
 const go=()=>{if(!AC)audioOn();const e=document.querySelector('#lsp .tap small');if(e)e.remove()};
 for(const n of['pointerdown','keydown','touchend'])addEventListener(n,()=>{if(!started)go()},{capture:true,passive:true});
 sndCan(k=>{if(k&&!started)go()});
 say();const iv=setInterval(()=>{if(readyOK){clearInterval(iv);const w=$('bsy');w&&w.remove();return}say();/* 오래 걸리면 멈춘 것이 아님을 알림 */if(performance.now()>9000&&!$('bsy')){const e=document.querySelector('#lsp .tap');if(e){const q=document.createElement('small');q.id='bsy';q.textContent='다른 게임이 켜져 있으면 준비가 조금 더 걸립니다. 그대로 기다려 주세요';e.append(q)}}if(AC)try{music()}catch{}},200);
 const s=document.createElement('style');s.textContent=`#bcv{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:radial-gradient(circle at 50% 45%,#2a1408,#05060c 70%);transition:opacity .4s}#bcv.x{opacity:0;pointer-events:none}#bcv b{font:900 24px var(--se);color:#ffe6a8;text-shadow:0 0 16px #ff9a30}#bcv i{position:relative;width:min(260px,60vw);height:5px;border-radius:3px;overflow:hidden;background:#000;box-shadow:0 0 0 1px #c99a4c}#bcv u{position:absolute;inset:0;background:linear-gradient(90deg,#0000,#ffd878,#0000);animation:lxS 1.1s infinite}#lsp .tap small{display:block;margin-top:7px;font:700 14px var(--go);letter-spacing:0;color:#ffe2a0;opacity:.92}#lsp:not(.ok) i{overflow:hidden}#lsp:not(.ok) i::after{content:'';position:absolute;inset:0;background:linear-gradient(100deg,#fff0 35%,#fff9 50%,#fff0 65%);animation:lxS 1.6s infinite}`;document.head.append(s)}
/* 받다가 실패한 그림은 잠시 뒤 스스로 다시 받음 */
{const N=new WeakMap();addEventListener('error',e=>{const m=e.target;if(!m||m.tagName!=='IMG')return;const s=m.getAttribute('src')||'';if(!/^[\w.-]+\.(webp|jpg|png)(\?|$)/.test(s))return;const n=(N.get(m)||0)+1;if(n>6)return;N.set(m,n);setTimeout(()=>{if((m.getAttribute('src')||'')===s)m.src=s.split('?')[0]+'?r='+n+Date.now()%1e5},400*n*n)},true);
 // 자주 여는 창의 그림은 한가할 때 미리 받아 둠
 const L=['rb_monk','rb_fox','rb_spider','rb_crow','rb_drown','rb_giant','rb_twin','rb_asura','rb_f0','rb_f1','rb_f2','rb_f3','rw_tkt'];const iv=setInterval(()=>{if(!started||!BOOT.done||document.hidden)return;clearInterval(iv);let i=0;const go=()=>{if(i>=L.length)return;const m=new Image();m.onload=m.onerror=()=>setTimeout(go,250);m.src=L[i++]+'.webp'};setTimeout(go,9000)},2000)}
/* 캐릭터 고르는 화면: 빈 곳 어디를 밀어도 캐릭터가 돌아감 */
{const T_=$('title'),bg=$('lbg'),s=document.createElement('style');s.textContent=`
@media(min-width:700px) and (orientation:portrait){#title::before{background:linear-gradient(#05070d00 52%,#05070db8 74%,#05070dee)!important}#title #make{left:50%!important;right:auto!important;top:auto!important;bottom:calc(22px + env(safe-area-inset-bottom,0px))!important;transform:translateX(-50%)!important;width:min(560px,86vw)!important}#lch{flex-wrap:nowrap;overflow-x:auto;max-height:none}#title.new #lch,#title.s3 #lch{display:none}}
#lrt{left:0;right:0;display:none;justify-content:space-between;padding:0 10px;pointer-events:none;top:40%;z-index:1}#title.pick #lrt,#title.new #lrt{display:flex}#lrt button{all:unset;box-sizing:border-box;pointer-events:auto;touch-action:none;width:50px;height:50px;border-radius:50%;display:grid;place-items:center;color:#ffe9b8;background:radial-gradient(circle at 50% 30%,#2b3a56d8,#0a0e17d8);border:1.5px solid #c99a4c;box-shadow:0 2px 8px #0008;cursor:pointer}#lrt button:active{filter:brightness(1.5)}#lrt svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
@media(min-width:700px) and (orientation:landscape){#lrt{right:470px}}@media(max-height:560px) and (min-width:560px){#lrt{right:52vw;top:42%}}`;document.head.append(s);
 T_.addEventListener('pointerdown',e=>{if(e.target===bg||T_.classList.contains('splash')||e.target.closest('button,input,a,label,select,textarea,#lch,#desc,#lbx'))return;bg.onpointerdown(e)});
 const b=document.createElement('div');b.id='lrt';b.innerHTML='<button type="button" aria-label="왼쪽으로 돌리기"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 3-6.2M7 2v4.4h4.4"/></svg></button><button type="button" aria-label="오른쪽으로 돌리기"><svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-3-6.2M17 2v4.4h-4.4"/></svg></button>';bg.after(b);
 [...b.children].forEach((q,i)=>{const d=i?1:-1;let on=0,t=0;const run=n=>{if(!on)return;const dt=Math.min(.05,(n-t)/1000);t=n;LB.r+=d*dt*2.6;requestAnimationFrame(run)};q.onpointerdown=e=>{e.preventDefault();q.setPointerCapture(e.pointerId);on=1;LB.tch=1;LB.dr=1;LB.rv=0;t=performance.now();requestAnimationFrame(run)};q.onpointerup=q.onpointercancel=()=>{if(!on)return;on=0;LB.dr=0;LB.rv=d*.03}})}
/* 자동 이동 지킴이: 나아가지 못하면 옆으로 돌아가고, 그래도 안 되면 길을 다시 찾음 */
{let bx=0,bz=0,bt=0,n=0,G=null;const r0=route;route=(x,z,s)=>{const v=r0(x,z,s);if(path.length)G={x,z,s:s===undefined?2:s};return v};
 const p0=player;player=dt=>{p0(dt);if(!path.length||P.dead||P.rl>0){bt=0;if(!path.length)n=0;bx=P.x;bz=P.z;return}
  if((bt+=dt)<.9)return;const d=Math.hypot(P.x-bx,P.z-bz);bt=0;bx=P.x;bz=P.z;if(d>1.6){if(n>0)n-=.34;return}n++;
  const q=path[0],a=Math.atan2(q[0]-P.x,q[1]-P.z);let ok=0;for(const k of n%2?[1.3,-1.3,1.9,-1.9,2.6]:[-1.3,1.3,-1.9,1.9,2.6]){for(const L of[5+n*1.5,3]){const x=P.x+Math.sin(a+k)*L,z=P.z+Math.cos(a+k)*L;if(walk(x,z)&&!(PFX.near?PFX.near(x,z):OBS).some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+.5)){path.unshift([x,z,1.2]);ok=1;break}}if(ok)break}
  if(n>=4&&G){n=1;const g=G;if(Math.hypot(g.x-P.x,g.z-P.z)>g.s+3){let m=null;for(let r=2;r<9&&!m;r+=1.5)for(let i=0;i<12;i++){const x=P.x+Math.sin(i*.524)*r,z=P.z+Math.cos(i*.524)*r;if(walk(x,z)&&!OBS.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+.7)&&Math.hypot(x-q[0],z-q[1])<Math.hypot(P.x-q[0],P.z-q[1])){m=[x,z];break}}if(m){P.x=m[0];P.z=m[1]}route(g.x,g.z,g.s)}else path=[]}}}
