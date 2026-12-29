/* 화면 자리: 메뉴 세로 배치, 경험치 두께, 임무 창 간격 */
{const s=document.createElement('style');s.textContent=`/* ── 메뉴 단추: 햄버거부터 아래로 한 줄. 화면이 낮으면 두 줄 ── */
#menu{display:grid!important;grid-template-columns:46px;gap:5px!important;direction:rtl;right:7px!important}#menu>button{direction:ltr}#more-b{order:-9!important}#more.fz{right:62px!important;top:176px!important;margin-top:0!important}
@media(max-height:760px),(max-height:860px) and (max-width:699px){#menu{grid-template-columns:46px 46px}#more.fz{right:8px!important;top:334px!important}}
@media(max-height:720px) and (max-width:699px){#menu{grid-template-columns:repeat(6,44px);gap:4px!important}#menu>button{width:44px!important;height:44px!important}#more.fz{top:230px!important}}
@media(max-width:699px) and (min-height:861px){#more.fz{width:min(300px,calc(100vw - 76px))!important}}
/* 단추가 일곱(구천탑 포함)이라 한 줄이 탈것 단추까지 내려감: 낮은 화면은 두 줄·세 줄로 */
@media(min-height:761px) and (max-height:960px){#menu{grid-template-columns:46px 46px}}
@media(min-width:700px) and (min-height:561px) and (max-height:760px){#menu{grid-template-columns:repeat(3,46px)}}
@media(max-height:560px) and (min-width:560px){#menu{grid-template-columns:repeat(4,46px)!important}}
@media(max-height:560px) and (min-width:560px){#menu{right:114px!important;gap:4px!important}#more.fz{right:218px!important;top:6px!important}#war{top:7px!important;left:50%!important;right:auto!important;transform:translateX(-62%);white-space:nowrap}#war br{display:none}}
/* 정탄 단추: 낮고 넓은 화면에서는 메뉴 밑이 좁아 무차별 단추 왼쪽으로 옮김. 요새 주인은 한 줄로 */
@media(min-width:700px) and (min-height:561px) and (max-height:720px){#hud #ss{right:160px!important;bottom:173px!important;top:auto!important;left:auto!important}}
@media(min-width:700px) and (min-height:561px) and (max-height:720px){#hud #mnt{right:6px;bottom:258px}}
@media(min-height:561px),(max-width:559px){#war{white-space:nowrap;width:auto!important;font-size:12px!important;letter-spacing:-.4px}}
/* ── 경험치: 맨 아래에 붙는 두툼한 금빛 물길 ── */
#exp{height:calc(17px + env(safe-area-inset-bottom,0px))!important;background:linear-gradient(#0b0d16,#04050a)!important;box-shadow:0 -1px 0 #ffe2a0,0 -3px 0 #a87428,0 -4px 0 #3a2208,0 -5px 0 #d9a84e,0 -8px 12px #000b!important}
.xq{inset:0 0 auto 0!important;height:17px!important}.xq::after{content:'';position:absolute;inset:0;background:linear-gradient(#ffffff5c 0,#ffffff14 30%,#0000 46%,#0000 66%,#00000066)}
.xk{top:0!important;height:17px!important;width:2px!important;margin-left:-1px!important;background:linear-gradient(#ffe9ae,#8a5a1c)!important;opacity:.8;box-shadow:0 0 3px #000!important}
#exp::before{height:17px!important;font:800 13px/17px var(--go)!important;color:#fff6d8!important;text-shadow:0 1px 2px #000,0 0 4px #000,0 0 4px #000!important}
/* ── 용 꼬리 아래로 임무 창과 그 자리의 창들을 내림 ── */
:root{--q0:143px}@media(max-width:409px){:root{--q0:134px}}@media(max-width:388px){:root{--q0:126px}}@media(max-width:368px){:root{--q0:120px}}@media(max-width:350px){:root{--q0:107px}}
#quest,#sgh,#rinfo,#hud.rd #rinfo:not([hidden]){top:var(--q0)!important}#qre{top:calc(var(--q0) + 4px)!important}#hud #twi{top:calc(var(--q0) + 4px)!important}
/* 연속 처치는 메뉴 단추 왼쪽에 */
#hud #combo{right:60px!important;top:204px!important;padding:7px 14px 8px 34px!important;z-index:5!important;background:linear-gradient(90deg,#090c1200,#090c12c8 34%,#090c12c8 76%,#090c1200)!important}
@media(max-height:760px),(max-height:860px) and (max-width:699px){#hud #combo{right:108px!important}}
@media(max-height:720px) and (max-width:699px){#hud #combo{right:4px!important;top:236px!important;font-size:44px!important}}
@media(max-height:560px) and (min-width:560px){#hud #combo{right:226px!important;top:52px!important;font-size:40px!important}}
/* 아래 단추와 채팅은 경험치 위로 */
@media(max-width:699px){#cht{bottom:calc(24px + env(safe-area-inset-bottom,0px))!important}#hud.hc{bottom:calc(65px + env(safe-area-inset-bottom,0px))!important}}
@media(min-width:700px){#cht{bottom:calc(27px + env(safe-area-inset-bottom,0px))!important}#hud.hc{bottom:calc(13px + env(safe-area-inset-bottom,0px))!important}}
#hud:not(.hc){bottom:calc(13px + env(safe-area-inset-bottom,0px))!important}
/* 폭이 아주 좁은 폰: 조이스틱과 싸움 단추를 함께 줄여 겹치지 않게 */
@media(max-width:384px) and (orientation:portrait){#stick{transform:scale(.80);transform-origin:0 100%}#act{transform:scale(.92);transform-origin:100% 100%}#pkm{translate:5px 29px}}
@media(max-width:350px) and (orientation:portrait){#stick{transform:scale(.76)}#act{transform:scale(.88)}}`;document.head.append(s)}

/* 메뉴 창이 화면 밖으로 나가지 않게: 열릴 때 자리를 재서 옆으로 넓히거나 위로 올림 */
{const e=$('more'),put=(k,v)=>e.style.setProperty(k,v,'important'),fit=()=>{for(const k of['top','right','width','grid-template-columns','max-height','overflow-y'])e.style.removeProperty(k);const c=$('cht'),cb=$('combo');if(cb)cb.style.visibility=e.hidden?'':'hidden';if(c)c.style.visibility='';if(e.hidden)return;
 const H=innerHeight-24,box=()=>e.getBoundingClientRect(),h=()=>e.offsetHeight;let t=e.offsetTop+(e.offsetParent?e.offsetParent.getBoundingClientRect().top:0),o=t-e.offsetTop;
 if(t+h()>H){const m=$('menu').getBoundingClientRect();if(innerWidth>=600&&m.left>420){put('right',innerWidth-m.left+8+'px');put('width','396px');put('grid-template-columns','repeat(4,1fr)');t=m.top}t=Math.max(8,Math.min(t,H-h()));put('top',t-o+'px');if(h()>H-8){put('max-height',H-8+'px');put('overflow-y','auto')}}
 if(c){const a=box(),b=c.getBoundingClientRect();if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>4&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>4)c.style.visibility='hidden'}};
 new MutationObserver(fit).observe(e,{attributes:true,attributeFilter:['hidden']});addEventListener('resize',()=>e.hidden||fit())}

/* 설정: 휴대폰 진동과 화면 흔들림. 기기마다 따로 기억 */
var OPTV={vb:1,sk:1,bg:1,hs:1,lt:0};{try{Object.assign(OPTV,JSON.parse(localStorage.getItem('pc_opt')||'{}'))}catch{}
 const o=open,a0=advAct,row=()=>`<div class="sec">전투 진동</div><div class="row"><button data-a="opt" data-k="vb">휴대폰 진동 ${OPTV.vb?'끄기':'켜기'}</button><button data-a="opt" data-k="sk">화면 흔들림 ${OPTV.sk?'끄기':'켜기'}</button><button data-a="opt" data-k="bg">다른 앱에서도 계속 ${OPTV.bg?'끄기':'켜기'}</button><button data-a="opt" data-k="hs">폰에서 간단한 화면 ${OPTV.hs?'끄기':'켜기'}</button></div>`;
 open=w=>{const r=o(w);if(w==='set'){const d=document.createElement('div');d.innerHTML=row();d.id='optv';$('bd').prepend(d)}return r};
 advAct=(a,k,b)=>{if(a!=='opt')return a0(a,k,b);OPTV[k]=OPTV[k]?0:1;if(!OPTV.vb&&navigator.vibrate)try{navigator.vibrate(0)}catch{}try{localStorage.setItem('pc_opt',JSON.stringify(OPTV))}catch{}if(k==='lt'){GV2.up=0;GV2.mx=6;if(OPTV.lt)GV2.boot();else{slow=0;CRD.lv=0;CRD.t=0;GV2.set()}}toast((k==='lt'?'가볍게 하기':k==='hs'?'간단한 화면을':k==='bg'?'다른 앱에서도 계속하기':k==='vb'?'휴대폰 진동을':'화면 흔들림을').replace(/기$/,'기를')+(OPTV[k]?' 켰습니다':' 껐습니다'));const e=$('optv');if(e)e.innerHTML=row();if(k==='hs'&&typeof HSM!=='undefined')HSM.run();return true}}

/* 레벨 상승과 보상 고르기: 화면 크기에 맞춰 작게, 함께 뜨면 레벨 상승은 위쪽 작은 표시로 */
{const s=document.createElement('style');s.textContent=`#lvu{--w:min(216px,42vw,33vh)!important}#lvu.g-big{--w:min(250px,48vw,38vh)!important}#lvu.g-cp{--w:min(126px,27vw,19vh)!important}
#lvu .g-bx{top:clamp(8px,9.5vh,96px)!important}#lvu.g-cp .g-bx{top:clamp(2px,5.5vh,48px)!important}#lvu .g-sb{font-size:12.5px!important;gap:0 10px!important}#lvu .g-sb b{font-size:14px!important}
#qcd{width:min(330px,86vw)!important;top:clamp(84px,25vh,230px)!important}
#qcd>div.cs{gap:10px!important;margin:6px 4px 0!important}#qcd button.rw{max-height:none!important;aspect-ratio:.78!important}#qcd .hd b{font-size:17px!important;padding:3px 30px 4px!important}#qcd .hd p{font-size:12.5px!important;margin-top:2px!important}
#qcd .rw .t b{font-size:13.5px!important}#qcd .rw .t span{font-size:12.5px!important;margin-top:1px!important}#qcd .rw .t i{font-size:11.5px!important;margin-top:1px!important}#qcd button.rw .bs{font-size:11px!important;padding:2px 7px!important;top:4px!important}#qcd>i{margin:34px 22% 0!important;height:4px!important}
@media(max-height:560px){#qcd{top:8vh!important;width:min(300px,44vw)!important}}
@media(min-width:1100px) and (min-height:760px){#lvu{--w:300px!important}#lvu.g-big{--w:340px!important}#lvu.g-cp{--w:180px!important}#qcd{width:420px!important}#qcd .rw .t b{font-size:15.5px!important}#qcd .rw .t span{font-size:14px!important}}`;document.head.append(s);
 const q0=qcShow;qcShow=(...a)=>{const e=$('lvu');if(e&&!e.hidden)e.classList.add('g-cp');return q0(...a)}}

/* 전투력은 늘 띄우지 않고, 장비를 바꾸거나 강화해 달라졌을 때만 잠깐 보여 줌 */
{const s=document.createElement('style');s.textContent='#gold span+span,#talk{display:none!important}#cpf{position:fixed;left:50%;top:22%;transform:translate(-50%,8px);z-index:6;padding:7px 18px;border-radius:18px;background:linear-gradient(90deg,#0a0e1700,#0a0e17d8 18%,#0a0e17d8 82%,#0a0e1700);font:800 17px/1.3 var(--go);color:#ffe9b8;text-shadow:0 1px 2px #000;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .25s,transform .25s}#cpf.on{opacity:1;transform:translate(-50%,0)}#cpf b{margin-left:8px;color:#7ff0a8}#cpf.dn b{color:#ff9a88}';document.head.append(s);
 const e=document.createElement('div');e.id='cpf';e.setAttribute('role','status');document.body.append(e);let sg='',cp=0,who=null,tm=0;
 const sig=()=>EQP.map(k=>{const i=S.eq[k];return i?[i.s,i.r,i.e||0,i.l||0,(i.k||[]).join('.')].join('_'):'-'}).join();
 setInterval(()=>{if(typeof S==='undefined'||!S||!started||!S.eq||typeof st==='undefined'||!st.cp)return;const g=sig();if(who!==S.name+S.lv){who=S.name+S.lv;sg=g;cp=st.cp;return}if(g===sg){cp=st.cp;return}const d=Math.round(st.cp-cp);sg=g;cp=st.cp;if(!d)return;e.className=d<0?'dn':'';e.innerHTML=`전투력 ${fmt(st.cp)}<b>${d>0?'▲':'▼'} ${fmt(Math.abs(d))}</b>`;void e.offsetWidth;e.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>e.classList.remove('on'),2200)},400)}
