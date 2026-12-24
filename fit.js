/* 화면 맞춤: 브라우저 확대를 막고, 이미 확대된 화면은 되돌림. 경험치 바는 맨 아래, 채팅창은 그 위 */
{const s=document.createElement('style');s.textContent=`html{touch-action:none;-ms-touch-action:none}button,input,select,a,label{touch-action:pan-x pan-y!important}#hud button,#stick,#act button,#view button,#title #lbg,canvas{touch-action:none!important}
html.zm,html.zm *{touch-action:pinch-zoom pan-x pan-y!important}
#fitb{position:fixed;left:0;top:0;z-index:99;transform-origin:0 0;min-height:52px;padding:0 20px;font:900 17px var(--go);color:#fff4d8;background:linear-gradient(#b8391f,#7a1a10);border:2px solid #ffd878;box-shadow:0 6px 24px #000c;touch-action:manipulation!important}#fitb[hidden]{display:none}
#exp{height:15px;background:#05070be0;border-top:1px solid #8a6a38}#exp::before{content:attr(data-t);position:absolute;inset:0;z-index:2;text-align:center;font:800 11.5px/14px var(--go);color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000;letter-spacing:.02em}
#exp{position:fixed!important;left:env(safe-area-inset-left,0px)!important;right:env(safe-area-inset-right,0px)!important;bottom:env(safe-area-inset-bottom,0px)!important}
@media(max-width:699px){#cht{bottom:calc(env(safe-area-inset-bottom,0px) + 16px)}#hud.hc{bottom:calc(env(safe-area-inset-bottom,0px) + 57px)}}
@media(min-width:700px){#cht{bottom:calc(env(safe-area-inset-bottom,0px) + 22px)}#hud.hc{bottom:calc(env(safe-area-inset-bottom,0px) + 9px)}}`;document.head.append(s);
 const VP=document.querySelector('meta[name=viewport]'),V0='width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';if(VP)VP.content=V0;
 const vv=window.visualViewport,Z=()=>vv?vv.scale:1,no=e=>{if(e.cancelable)e.preventDefault()};
 // 두 손가락 확대, 두 번 두드려 확대, Ctrl+휠 확대를 모두 막음 (게임 안 줌은 그대로)
 for(const k of['gesturestart','gesturechange','gestureend'])document.addEventListener(k,no,{passive:false});
 document.addEventListener('touchmove',e=>{if(e.touches.length>1&&Z()<1.02)no(e)},{passive:false,capture:true});
 let lt=0,lx=0,ly=0;document.addEventListener('touchend',e=>{const c=e.changedTouches[0],t=Date.now();if(c&&t-lt<320&&Math.hypot(c.clientX-lx,c.clientY-ly)<34&&!e.target.closest('button,input,a,label,#cht'))no(e);lt=t;if(c){lx=c.clientX;ly=c.clientY}},{passive:false});
 addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)no(e)},{passive:false,capture:true});
 const b=document.createElement('button');b.id='fitb';b.textContent='화면 크기 되돌리기';b.hidden=true;document.body.append(b);
 const reset=()=>{if(!VP)return;VP.content='width=device-width,initial-scale=1.001,minimum-scale=1,maximum-scale=1.001';requestAnimationFrame(()=>requestAnimationFrame(()=>VP.content=V0));setTimeout(()=>VP.content=V0,120)};
 let zt=0,tr=0;const chk=()=>{if(!vv)return;const z=Z(),on=z>1.03;document.documentElement.classList.toggle('zm',on);if(!on){b.hidden=true;zt=tr=0;return}if(!zt)zt=Date.now();if(tr<3){tr++;reset()}
  b.hidden=Date.now()-zt<700;b.style.transform=`translate(${vv.offsetLeft+vv.width/2}px,${vv.offsetTop+vv.height*.3}px) scale(${1/z}) translate(-50%,-50%)`};
 if(vv){vv.addEventListener('resize',chk);vv.addEventListener('scroll',chk);setInterval(chk,800)}
 b.onclick=()=>{const a=document.activeElement;a&&a.blur&&a.blur();reset();setTimeout(()=>{if(Z()>1.03&&typeof UPD!=='undefined'&&UPD.re)UPD.re()},500)};
 // 글을 쓰고 나면 화면이 밀리거나 커진 것을 되돌림
 addEventListener('focusout',()=>setTimeout(()=>{scrollTo(0,0);document.documentElement.scrollTop=document.body.scrollTop=0;chk()},80));
 // PC에서 이미 확대해 둔 경우
 const pc=()=>{const k=outerWidth/innerWidth;return matchMedia('(pointer:fine)').matches&&!/Android|iPhone|iPad/.test(navigator.userAgent)&&self===top&&outerWidth>0&&k>1.3};
 const b0=begin;begin=async s=>{const r=await b0(s);if(pc())later(()=>log('화면이 크게 보이시면 Ctrl(맥은 Command)과 숫자 0을 함께 눌러 주십시오. 원래 크기로 돌아옵니다.'),3);return r};
 let xk='';const h0=hud;hud=()=>{h0();if(!S)return;const p=S.lv>=MAXLV?100:S.exp/need(S.lv)*100,k=`${S.lv}레벨 · 경험치 ${p>=100?'100':p.toFixed(1)}%`;if(k!==xk){xk=k;const e=$('exp');e.dataset.t=k;e.setAttribute('aria-label',k)}}}
