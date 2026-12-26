/* 화면 맞춤: 브라우저 확대를 막고, 이미 확대된 화면은 되돌림. 경험치 바는 맨 아래, 채팅창은 그 위 */
{const s=document.createElement('style');s.textContent=`html{touch-action:none;-ms-touch-action:none}button,input,select,a,label{touch-action:pan-x pan-y!important}#hud button,#stick,#act button,#view button,#title #lbg,canvas{touch-action:none!important}
html,body{width:100%;height:100%}
#exp{height:15px;background:#05070be0;border-top:1px solid #8a6a38}#exp::before{content:attr(data-t);position:absolute;inset:0;z-index:2;text-align:center;font:800 11.5px/14px var(--go);color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000;letter-spacing:.02em}
#exp{position:fixed!important;left:env(safe-area-inset-left,0px)!important;right:env(safe-area-inset-right,0px)!important;bottom:env(safe-area-inset-bottom,0px)!important}
@media(max-width:699px){#cht{bottom:calc(env(safe-area-inset-bottom,0px) + 16px)}#hud.hc{bottom:calc(env(safe-area-inset-bottom,0px) + 57px)}}
@media(min-width:700px){#cht{bottom:calc(env(safe-area-inset-bottom,0px) + 22px)}#hud.hc{bottom:calc(env(safe-area-inset-bottom,0px) + 9px)}}#quest{max-height:104px;overflow:hidden}`;document.head.append(s);
 const VP=document.querySelector('meta[name=viewport]'),V0='width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';if(VP)VP.content=V0;
 const no=e=>{if(e.cancelable)e.preventDefault()},vv=window.visualViewport,Z=()=>vv?vv.scale:1,TX='input,textarea,select';
 // ① 확대가 아예 생기지 않게 함. 브라우저 설정과 상관없이 두 손가락 동작과 두드림을 브라우저에 넘기지 않고, 누름은 게임이 직접 전달
 for(const k of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(k,no,{passive:false,capture:true});
 let sx=0,sy=0,st=0,mt=0,fl=0,ls=0;document.addEventListener('scroll',()=>ls=Date.now(),{capture:true,passive:true});
 document.addEventListener('touchstart',e=>{const c=e.changedTouches[0];if(e.touches.length>1){mt=1;no(e);return}mt=0;fl=Date.now()-ls<90;if(c){sx=c.clientX;sy=c.clientY;st=Date.now()}},{passive:false,capture:true});
 document.addEventListener('touchmove',e=>{if(e.touches.length>1)no(e)},{passive:false,capture:true});
 document.addEventListener('touchend',e=>{const c=e.changedTouches[0],q=e.target;if(!c||!e.cancelable||q.closest&&q.closest(TX))return;if(mt){no(e);return}if(fl||Date.now()-st>480||Math.hypot(c.clientX-sx,c.clientY-sy)>13)return;e.preventDefault();let g=q;
  const a=document.activeElement;if(a&&a!==document.body&&a.matches(TX)&&!(q.closest&&q.closest('label,#cht')))a.blur();
  if(!q.isConnected){const n=document.elementFromPoint(c.clientX,c.clientY),A=q.closest&&q.closest('button'),B=n&&n.closest('button');if(!A||!B||JSON.stringify(A.dataset)!==JSON.stringify(B.dataset)||A.className!==B.className)return;g=B}
  g.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,composed:true,view:window,clientX:c.clientX,clientY:c.clientY,detail:1}))},{passive:false,capture:true});
 addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)no(e)},{passive:false,capture:true});
 // ② 이미 확대된 화면: 새로 열지 않고 그 자리에서 되돌림. 설정으로 돌아가지 않으면 화면 전체를 확대된 만큼 줄여 보이는 크기를 원래대로 맞춤
 const R_=document.body,reset=()=>{if(!VP)return;VP.content='width=device-width,initial-scale=1.001,minimum-scale=1,maximum-scale=1.001';requestAnimationFrame(()=>requestAnimationFrame(()=>VP.content=V0));setTimeout(()=>VP.content=V0,120)};
 let zt=0,on=0;const chk=()=>{if(!vv)return;const z=Z();if(z<1.02){zt=0;if(on){on=0;R_.style.transform=R_.style.transformOrigin='';dispatchEvent(new Event('resize'))}return}if(!zt){zt=Date.now();reset();setTimeout(chk,160);return}if(Date.now()-zt<140)return;on=1;R_.style.transformOrigin='0 0';R_.style.transform=`translate(${vv.offsetLeft}px,${vv.offsetTop}px) scale(${(vv.width/document.documentElement.clientWidth).toFixed(5)})`};
 if(vv){vv.addEventListener('resize',chk);vv.addEventListener('scroll',chk);setInterval(chk,400)}
 // 글을 쓰고 나면 화면이 밀리거나 커진 것을 되돌림
 addEventListener('focusout',()=>setTimeout(()=>{scrollTo(0,0);document.documentElement.scrollTop=document.body.scrollTop=0;chk()},80));
 // PC에서 이미 확대해 둔 경우
 const pc=()=>{const k=outerWidth/innerWidth;return matchMedia('(pointer:fine)').matches&&!/Android|iPhone|iPad/.test(navigator.userAgent)&&self===top&&outerWidth>0&&k>1.3};
 const b0=begin;begin=async s=>{const r=await b0(s);if(pc())later(()=>log('화면이 크게 보이시면 Ctrl(맥은 Command)과 숫자 0을 함께 눌러 주십시오. 원래 크기로 돌아옵니다.'),3);return r};
 // 왼쪽 칸 자리 잡기: 임무 글이 길어지거나 다른 표시가 생기면 버프와 파티 표시를 그 아래로 내려 겹치지 않게 함
 const OB=['me','rinfo','twi','quest','gsq','qre','sgh','fpv','evt','boss','twb','rest','view'],vis=e=>{if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(e).visibility!=='hidden'?r:null};
 const seat=()=>{if(!started||sheet||Z()>1.02)return;const hy=$('hud').getBoundingClientRect().top,B=OB.map(i=>vis($(i))).filter(Boolean),put=(id,min)=>{const e=$(id),r=vis(e);if(!r||!e.childElementCount)return;const w=r.width,h=r.height,x0=7;let bx=x0,by=min,ok=0;for(let x=x0,c=0;c<4&&!ok;c++){let y=min,q=null;for(let n=0;n<9;n++){q=B.find(b=>b.left<x+w+2&&b.right>x-2&&b.top<y+h+3&&b.bottom>y-3);if(!q)break;y=q.bottom+6}if(!q&&y+h<innerHeight*.7){bx=x;by=y;ok=1}else{const R=B.filter(b=>b.right>x-2&&b.left<x+w&&b.bottom>min-3&&b.top<min+h);x=R.length?Math.max(...R.map(b=>b.right))+9:x+60}}if(!ok)return;if(Math.abs(by-r.top)>1.5)e.style.top=Math.round(by-hy)+'px';if(Math.abs(bx-r.left)>1.5)e.style.left=Math.round(bx)+'px';B.push({left:bx,right:bx+w,top:by,bottom:by+h})};
  const m=$('menu'),mr=vis(m),q=innerHeight>560&&vis($('gsq'))||vis($('quest'));if(mr&&innerHeight>560){const y=q&&q.right>mr.left-4&&q.bottom>166?q.bottom+6:172;if(Math.abs(y-mr.top)>1.5)m.style.top=Math.round(y-hy)+'px';B.push({left:mr.left,right:mr.right,top:y,bottom:y+mr.height})}else if(m)m.style.top='';
  bufPut(B,hy);put('pty',112);typeof DOCK!=='undefined'&&DOCK.run()};
 // 버프 줄: 겹치지 않는 빈자리를 찾고, 자리가 좁으면 줄 수를 바꿔 끼움
 const bufPut=(B,hy)=>{const e=$('bfs'),n=e&&e.childElementCount;if(!n||!vis(e))return;const W=innerWidth,H=innerHeight,O=B.map(r=>[r.left,r.top,r.right,r.bottom]);for(const q of document.querySelectorAll('#stick,#act button,#mini,#net,#cht form,#cht .tb,#cht .ls,#ss,#pot,#mnt,#pkm,#war,#exp')){const r=vis(q);if(r)O.push([r.left,r.top,r.right,r.bottom])}{const p=typeof DOCK!=='undefined'&&DOCK.pin&&DOCK.pin();if(p)O.push(p)}
  let best=null;for(const c of[5,4,6,8,3,11]){const k=Math.min(c,n),w=k*36-4,h=Math.ceil(n/k)*44-4;for(let y=112;y+h<H*.8;y+=5)for(let x=7;x+w<W-6;x+=9){let s=y+x*.7+(c===5?0:12);if(x<W*.62&&x+w>W*.38&&y<H*.78&&y+h>H*.34)s+=260;if(best&&s>=best[0])continue;let hit=0;for(const o of O)if(o[0]<x+w+4&&o[2]>x-4&&o[1]<y+h+5&&o[3]>y-5){hit=1;break}if(!hit)best=[s,x,y,w]}}
  if(!best)return;const[,x,y,w]=best,z=Math.round(y-hy)+'px';if(e.style.width!==w+1+'px')e.style.width=w+1+'px';if(e.style.left!==x+'px')e.style.left=x+'px';if(e.style.top!==z)e.style.top=z;B.push({left:x,right:x+w,top:y,bottom:y+Math.ceil(n/Math.floor((w+5)/36))*44})};
 setInterval(seat,600);globalThis.SEAT=seat;
 // 레이드에 들어가거나 남은 시간 창·버프 줄의 크기가 바뀌면 기다리지 않고 바로 자리를 다시 잡음
 {const go=()=>{clearTimeout(go.t);go.t=setTimeout(seat,30)};if(typeof ResizeObserver!=='undefined'){const o=new ResizeObserver(go);for(const i of['rinfo','bfs','quest','hud']){const e=$(i);e&&o.observe(e)}}new MutationObserver(go).observe($('hud'),{attributes:true,attributeFilter:['class']})}
 let xk='';const h0=hud;hud=()=>{h0();if(!S)return;const p=S.lv>=MAXLV?100:S.exp/need(S.lv)*100,k=`${S.lv}레벨 · 경험치 ${p>=100?'100':p.toFixed(1)}%`;if(k!==xk){xk=k;const e=$('exp');e.dataset.t=k;e.setAttribute('aria-label',k)}}}
