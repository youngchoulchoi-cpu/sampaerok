/* 필드 PvP: 신청 없이 들판에서 바로 싸움.
   적국 유저는 언제나, 같은 나라 유저는 '무차별'일 때 공격 가능. 레벨 차이는 피해량을 보정해 줄임 */
P.hos={};P.atkd={};P.cap=1e9;
const pwLv=(l,r)=>(l+8)*rbMul(r),pkLv=q=>(q.lv>=5||q.rb>0)&&(S.lv>=5||S.rb>0),hosOn=q=>(P.hos[q.peer]||0)>now;
function pkOk(q){return pkLv(q)&&!ptIn(q)&&(q.nat!==S.nat||!!S.pm||hosOn(q))}
// 상대가 보낸 피해를 받을지: 적국이거나, 상대나 내가 무차별이거나, 내가 먼저 때린 상대
function pkTake(o){return pkLv(o)&&!ptIn(o)&&(o.nat!==S.nat||!!(o.pv&&o.pv.pm)||!!S.pm||(P.atkd[o.peer]||0)>now)}
/* 힘 차이가 뚜렷하면 상한을 풂: 상대의 강한 한 방(공격력 x 0.55 x 2.5)이 내 방어를 뚫고 남긴 피해가 최대 체력의 25%를 넘으면 그만큼 그대로, 100%를 넘으면 한 방에 쓰러짐.
   모아서 온 피해가 한 방으로 여겨지지 않게 상대가 보낸 공격력(A)으로 잼 */
const pkBig=(o,d)=>{const q=defCut(Math.min(d,(o.atk||0)*1.375))/st.hp;return q>.25?Math.min(1,.14+(q-.25)*1.15)*st.hp:0};
function pkHurt(o,d,id){if(P.dead)return;const big=pkBig(o,d),k=o.atk>0&&st.atk>0?clamp(o.atk/st.atk,1,8):1; // 공격력이 몇 배 높으면 상한도 그만큼 늘어남
 const R_=pwLv(o.lv,o.rb)/pwLv(S.lv,S.rb);d*=clamp(Math.pow(1/R_,R_>1?.35:.75),.05,4);d=defCut(d);const c=Math.max(big,Math.min(d,P.cap*k,st.hp*.14*k));if(c<1)return;P.cap=Math.max(0,P.cap-c/k);if(!hosOn(o)&&!((P.atkd[id]||0)>now)){toast(`${o.name} 님의 공격`);SFX.horn();vib(60,40)}P.hos[id]=now+60;P.la=id;P.laT=now;if(gone(tgt)||!tgt.peer&&auto)tgt=o;const s_=st,ev=s_.ev;s_.ev=Math.min(ev,.25);FAIR.off=big>0;FAIR.k=k;try{hurt(Math.ceil(c)+st.def*.5,id)}finally{FAIR.off=false;FAIR.k=1;s_.ev=ev}}
function pkGo(o){if(P.dead)return;const f=tgt!==o;tgt=o;P.chase=1;P.hunt=o.peer;path=[];dest=null;if(f)SFX.ui()}
function pkForce(o){$('pvs').hidden=true;if(!S.pm&&o.nat===S.nat&&!hosOn(o))pkSet(1);pkGo(o)}
function pkSet(v){S.pm=v?1:0;dirty=1;log(v?'무차별: 파티원을 뺀 모두를 공격합니다. 싸울 뜻이 없는 같은 나라 유저를 쓰러뜨리면 전공을 잃고 이름이 붉어집니다.':'전쟁: 적국만 공격합니다.');pkBtn();save()}
const pkBtn=()=>{const b=$('pkm');if(b&&S){b.classList.toggle('on',!!S.pm);b.lastChild.textContent=S.pm?'무차별':'전쟁';b.setAttribute('aria-pressed',!!S.pm)}};
const pkList=()=>[...peers.values()].filter(o=>o.m&&o.x<500&&pkLv(o)&&!ptIn(o)&&(o.nat!==S.nat||S.pm)).map(o=>({o,k:'p'+o.peer,n:o.name,nat:o.nat,lv:o.lv,hp:o.hp,d:Math.hypot(o.x-P.x,o.z-P.z),r:o.pv?o.pv.r:1000,safe:inBase(o.x,o.z,o.nat)})).concat(units.filter(u=>u.rv&&!u.dead&&!u.tw).map(u=>({o:u,k:'u',n:u.n,nat:u.nat,lv:u.lv,hp:u.hp/u.mx,d:Math.hypot(u.x-P.x,u.z-P.z),npc:1}))).sort((a,b)=>a.d-b.d);
function pkView(){const p=pvS(),t=PTR[tierOf(p.r)],l=pkList();return`<div class="pvt" style="--c:${t[2]}"><img alt="${t[0]} 문장" src="${tierImg(tierOf(p.r))}"><div><h3>${t[0]}<small>${p.r}점</small></h3><p>필드 처치 <b>${fmt(p.fk||0)}</b> · 쓰러짐 <b>${fmt(p.fd||0)}</b> · 지금 ${p.ks}연속</p><p>들판에서 적을 만나면 신청 없이 바로 싸웁니다.</p></div></div>
 <div class="row"><button data-a="pkm" data-k="0" class="${S.pm?'':'p'}" aria-pressed="${!S.pm}">전쟁<br>적국만 공격</button><button data-a="pkm" data-k="1" class="${S.pm?'p':''}" aria-pressed="${!!S.pm}">무차별<br>모두 공격</button></div>
 <div class="sec">지금 싸울 수 있는 상대</div>${l.length?l.map(q=>`<div class="li" style="border-left-color:${NAT[q.nat].css}"><span><b style="color:${NAT[q.nat].css}">${esc(q.n)}</b>${q.npc?' (NPC)':''}<small>${q.lv}레벨 · 체력 ${Math.round(q.hp*100)}% · ${Math.round(q.d)}m${q.safe?' · 본성 안':''}</small></span><div class="row" style="flex:none;margin:0;width:88px"><button data-a="pkg" data-k="${esc(q.k)}" ${q.safe?'disabled':'class="p"'}>추격</button></div></div>`).join(''):'<p class="stat">지금은 상대가 없습니다. 사냥하다 보면 적국의 고수(NPC)가 찾아오고, 다른 유저가 접속하면 여기에 바로 나타납니다.</p>'}
 <div class="sec">규칙</div><p class="stat">5레벨부터 싸울 수 있고, 자기 나라 본성 안은 안전합니다. 힘이 비슷하면 한 번에 큰 피해를 입지 않지만, 공격력 차이가 아주 크면 한 방에 쓰러질 수 있습니다. 싸우는 동안에는 체력 회복이 크게 줄고 회피는 25%까지만 됩니다. 이기면 점수와 전공, 경험치를 얻습니다. 져도 장비와 경험치는 잃지 않고 점수만 조금 내려갑니다.</p>`}
/* ── 점수: 이긴 쪽과 진 쪽이 각자 자기 몫을 계산. 같은 상대는 하루 5번까지 ── */
function pkScore(o,win){const p=pvS(),id=o.name+o.nat,c=p.day.o[id]=(p.day.o[id]||0)+1,E=1/(1+Math.pow(10,(clamp(o.pv?o.pv.r:1000,p.r-600,p.r+600)-p.r)/400));let d=win?Math.max(1,Math.round(22*(1-E))):-Math.max(1,Math.round(11*E));if(c>5)d=0;p.r=clamp(p.r+d,0,3000);p.best=Math.max(p.best||0,p.r);win?p.fk=(p.fk||0)+1:p.fd=(p.fd||0)+1;return d}
/* ── 고수(NPC)의 판단: 다가서고, 옆으로 돌고, 큰 기술을 보면 구르고, 예고된 기술을 씀 ── */
const RVN=['흑풍 여강','설산검 도현','혈월 사이토','백호창 위백','무영 시노','취권 노달','철선 하루카','귀궁 막리','단심 소소','광풍 겐지','옥면 진우','파천 곽림'];
function rvMake(lv,k,x,z,r,o={}){const c=o.c===undefined?Math.floor(rnd(3)):o.c,b=SOL(k,lv),g=clamp(1+Math.floor(lv/14),2,4);return mkUnit({...b,n:o.n||RVN[Math.floor(rnd(RVN.length))],hp:Math.round(b.hp*(o.hp||7)),atk:Math.round(b.atk*(o.atk||1.35)),xp:b.xp*(o.xp===undefined?9:o.xp),g:b.g*(o.g===undefined?12:o.g),sp:c?5.4:6,rng:[2.5,11,10.5][c],rv:1,ag:1,scale:o.scale||1.06,br:rvBrain,inv:0,rl:0,dgc:1,sd:1,st_:0,c1:2.5,c2:5,pa:P.acts||0,...(o.x||{}),opt:{n:k,cls:c,eq:{w:g,a:g,h:g,c:-1,e:o.e||6,f:0}}},x,z,r)}
function rvBrain(u,dt){const dp=Math.hypot(P.x-u.x,P.z-u.z);if(u.dead){u.dead+=dt;if(u.o){anim(u.o,0,now,dt);feelDead(u,dt);if(u.dead>3)u.o.g.position.y=hgt(u.x,u.z)-(u.dead-3)*.6}return}
 if(dp<95)spawnModel(u);if(!u.o)return;u.o.g.visible=dp<90;const c=u.opt.cls,a=Math.atan2(P.x-u.x,P.z-u.z),s=Math.sin(a),q=Math.cos(a),safe=!u.tw&&inBase(P.x,P.z,S.nat),go=!P.dead&&!safe&&dp<40;u.agr=go?1:0;
 u.away=go?0:(u.away||0)+dt;let sp=0;for(const k of['acd','inv','dgc','st_','c1','c2'])u[k]-=dt;u.stun=Math.max(0,(u.stun||0)-dt);const fz=u.fx&&u.fx.freeze>0,D=(m)=>u.atk*m;
 if(u.rl>0){u.rl-=dt;slide(u,Math.sin(u.ra)*11.5*dt,Math.cos(u.ra)*11.5*dt,.35);sp=9}
 else if(go&&!fz&&u.stun<=0){heat=Math.max(heat,dp<14?.8:.4);
  if((P.acts||0)!==u.pa){const big=P.ak>1;u.pa=P.acts;if(tgt===u&&u.dgc<=0&&dp<(S.cls?16:6)&&Math.random()<(big?.4:.12)){u.dgc=rnd(3,5);u.rl=.34;u.inv=.42;u.ra=a+(Math.random()<.5?1:-1)*rnd(1.1,2.1);u.o.mv={t:0,d:.34,turn:0,h:.35}}}
  if(u.st_<=0){u.st_=rnd(.8,1.8);u.sd=Math.random()<.5?-1:1}const busy=u.o.lock>.18,y=hgt(u.x,u.z);
  if(!busy){
   if(!u.heal&&u.hp<u.mx*.4){u.heal=1;u.hp+=u.mx*.15;num(u.x,y+2.7,u.z,'기합','#9df0a0',20);circle(u.x,u.z,2.2,0x7ff0a0,1);pillar(u.x,u.z,1,6,0x7ff0a0,.8);u.acd=.6}
   else if(!u.ult&&u.hp<u.mx*.55&&dp<14){u.ult=1;u.acd=1.9;num(u.x,y+2.9,u.z,'필살','#ff9a6a',24);strike(u.o,'sword',.8);SFX.roar();tele('circle',P.x,P.z,{r:5.2},1.5,D(2.6),0xff3010,t=>{inferno(t.x,t.z,t.r,.8);shake=.4})}
   else if(u.c1<=0&&dp<(c?14:9.5)&&dp>(c?0:2.6)){u.c1=rnd(5,7.5);u.acd=.7;num(u.x,y+2.7,u.z,['돌진베기','삼연사','화룡탄'][c],'#ffd0a0',18);
    if(c===0){strike(u.o,'sword',1.5,.2);const L=Math.min(dp-1.4,8.5);later(()=>{if(u.dead)return;for(let i=0;i<9;i++)part(u.x+s*L*i/9,y+rnd(.3,1.7),u.z+q*L*i/9,0,0,0,.35,.4,0xffb080,0,0);slide(u,s*L,q*L,.3);slash(u.x,hgt(u.x,u.z)+1.15,u.z,2.8,a,.1,0xffa070,.3,.7);SFX.swing(1.5);if(Math.hypot(P.x-u.x,P.z-u.z)<3.1)hurt(D(rnd(1.4,1.7)))},.3)}
    else if(c===1){strike(u.o,'shoot',1.2);u.o.bow=.6;for(let i=0;i<3;i++)later(()=>{if(u.dead)return;SFX.arrow();shot(V(u.x,hgt(u.x,u.z)+1.45,u.z),()=>V(P.x,hgt(P.x,P.z)+1.1,P.z),0xffc890,{arrow:1,n:3,size:.2},()=>hurt(D(rnd(.5,.65))))},.1+i*.14)}
    else{strike(u.o,'shoot',1);SFX.fire(.8);later(()=>{if(!u.dead)shot(V(u.x,y+1.5,u.z),()=>V(P.x,hgt(P.x,P.z)+1.1,P.z),0xff8a30,{r:.24,n:5,size:.5,sp:17,cols:[0xff5a10,0xffc050]},()=>{burst(P.x,hgt(P.x,P.z)+1.2,P.z,0xff8030,20,7,.35,.5,0);hurt(D(rnd(1.4,1.7)))})},.18)}}
   else if(u.c2<=0&&dp<(c?14:4.4)){u.c2=rnd(8,11);u.acd=1;num(u.x,y+2.7,u.z,['회천검','낙뢰시','빙결진'][c],'#ffd0a0',18);strike(u.o,c?'shoot':'sword',.9);tele('circle',c?P.x:u.x,c?P.z:u.z,{r:[4.6,3.6,4.4][c]},[.8,1,1.05][c],D(1.8),[0xff7a30,0x5a90ff,0x60c0ff][c],t=>{if(u.dead)return;if(c===0){SFX.swing(1.6);SFX.boom(.4);for(let i=0;i<3;i++)slash(t.x,hgt(t.x,t.z)+.8+i*.3,t.z,t.r*(.7+i*.15),i*2,0,0xffa060,.32);wave(t.x,t.z,t.r,0xffa060,.4)}else if(c===1){SFX.bolt();for(let i=0;i<3;i++)lightning(t.x+rnd(-1.5,1.5),t.z+rnd(-1.5,1.5),0x8fc4ff,.9)}else{SFX.ice();iceField(t.x,t.z,t.r)}})}
   else if(u.acd<=0&&dp<u.rng){u.acd=[1.2,1.15,1.4][c]*rnd(.92,1.25);hitBy(u)}}
  if(!busy||c){const far=c?9.5:2.1,nd=c?5.5:1.2,f=dp>far?1:dp<nd?-1:0,w=u.sd*(c?.75:.3)*(!c&&dp<=far?.6:1),mx=s*f+q*w,mz=q*f-s*w,L=Math.hypot(mx,mz);if(L>.1){sp=u.sp*(busy?.45:f?1:.7);const X=u.x,Z=u.z;slide(u,mx/L*sp*dt,mz/L*sp*dt,.4);if(Math.hypot(u.x-X,u.z-Z)<sp*dt*.2){u.sd*=-1;u.st_=1.5}}}}
 if(go)u.r+=Math.atan2(Math.sin(a-u.r),Math.cos(a-u.r))*Math.min(1,dt*9);const k=u.push||0;if(k>0){u.push=Math.max(0,k-dt*5);if(u.inv<=0)slide(u,u.px*k*dt*3,u.pz*k*dt*3,.4)}u.o.g.position.set(u.x,hgt(u.x,u.z),u.z);u.o.g.rotation.y=u.r;feelUnit(u,dt);u.sp0+=(sp-u.sp0)*Math.min(1,dt*9);anim(u.o,u.sp0,now,dt)}
/* ── 화면: 교전 상대 막대, 태도 단추, 죽었을 때 제자리 부활 ── */
{const s=document.createElement('style');s.textContent=`#stk{left:50%;top:226px;transform:translateX(-50%);width:min(286px,62vw);display:grid;gap:6px;pointer-events:none}#boss:not([hidden])~#stk{top:294px}
#fpv{padding:7px 11px 8px;background:linear-gradient(90deg,#3a0c08e8,#0a0e17e8 60%);border-left:3px solid #ff6a4a;text-shadow:0 1px 2px #000}#fpv b{display:flex;justify-content:space-between;gap:8px;font:900 15px/1.3 var(--se);color:#ffe6d0}#fpv b span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#fpv b em{flex:none;font:800 13px/1.5 var(--go);color:#cfd4dd}#fpv u{display:block;height:9px;margin-top:5px;background:#05070b;border:1px solid #8a4a38}#fpv u i{display:block;height:100%;background:var(--fBs) 0 50%/64px 100%}
#rvv{pointer-events:auto;justify-self:center;min-width:200px}
#pkm{right:93px;bottom:242px;width:50px;height:50px;padding:4px}#pkm span{display:grid;place-items:center;height:100%;border-radius:50%;font:900 14px/1.05 var(--se);color:#dfe3ea;background:radial-gradient(circle at 50% 26%,#33435f,#0c111b 72%);text-shadow:0 1px 2px #000}#pkm.on span{color:#fff;font-size:13px;background:radial-gradient(circle at 50% 26%,#d8442c,#3a0804 74%)}
#hud:is(.pv,.rd,.tw) #pkm,#hud:is(.pv,.rd) #stk{display:none!important}
@media(max-height:560px) and (min-width:560px){#stk{top:146px;left:40%}#boss:not([hidden])~#stk{top:146px}#pkm{right:296px;bottom:150px}}
@media(min-width:700px) and (min-height:561px){#stk{top:112px}#boss:not([hidden])~#stk{top:96px}}`;document.head.append(s);
 const k=document.createElement('div');k.id='stk';k.innerHTML='<div id="fpv" hidden></div><button id="rvv" class="bt" hidden></button>';$('hud').append(k);
 const b=document.createElement('button');b.id='pkm';b.className='orb';b.setAttribute('aria-label','공격 대상 바꾸기: 전쟁 또는 무차별');b.innerHTML='<span>전쟁</span>';b.onclick=()=>{SFX.ui();pkSet(!S.pm)};$('hud').append(b);
 addEventListener('keydown',e=>{if(!started||e.repeat||e.ctrlKey||e.metaKey||e.code!=='KeyX'||sheet||/INPUT|TEXTAREA/.test(e.target.tagName))return;pkSet(!S.pm)});
 $('rvv').onclick=()=>{if(!P.dead||!P.pvd||RD.on||PV.on)return;if((S.rvT||0)>Date.now()){return}S.rvT=Date.now()+45000;P.dead=0;P.hp=st.hp*.6;P.mp=st.mp;P.inv=3;P.pvd=0;if(P.m){P.m.dead=0;resetAnim(P.m)}pillar(P.x,P.z,1.4,9,0xffd070,1.2);wave(P.x,P.z,5,0xffd070,.5);SFX.heal();dirty=1;$('rvv').hidden=true};
 let ft=0,fk='';const ui=dt=>{if((ft-=dt)>0)return;ft=.12;P.cap=Math.min(st.hp*.45,P.cap+st.hp*.026);const e=$('fpv'),h=P.hunt&&peers.get(P.hunt);
  let o=tgt&&(tgt.peer||tgt.rv)&&!gone(tgt)?tgt:P.la&&now-(P.laT||-99)<6?peers.get(P.la):null;if(o&&!o.peer&&!o.rv)o=null;const show=o&&!P.dead&&!sheet;
  if(!show){if(!e.hidden){e.hidden=true;fk=''}}else{const d=Math.round(Math.hypot(o.x-P.x,o.z-P.z)),hp=o.peer?o.hp:o.hp/o.mx,t=o.pv?PTR[tierOf(o.pv.r)][0]+' · ':o.rv?'NPC · ':'',k=[o.name||o.n,d,Math.round(hp*200),o.shd||0].join();if(k!==fk){fk=k;e.innerHTML=`<b><span style="color:${o.pv&&o.pv.red?'#ff5a4a':NAT[o.nat].css}">${esc(o.name||o.n)}</span><em>${t}${o.lv}레벨 · ${d}m</em></b>${o.shd>0?`<small style="display:block;font:800 13px/1.4 var(--go);color:#ffe08a">보호막 ${Math.max(1,Math.round(o.shd*100))}% · 먼저 깨야 체력이 줄어듭니다</small>`:''}<u><i style="width:${clamp(hp,0,1)*100}%"></i></u>`}e.hidden=false}
  const r=$('rvv'),w=(S.rvT||0)-Date.now();if(P.dead&&P.pvd&&!RD.on&&!PV.on){r.hidden=false;r.disabled=w>0;r.textContent=w>0?`제자리 부활 ${Math.ceil(w/1000)}초 뒤 가능`:'제자리에서 부활'}else r.hidden=true;
  // 추격: 상대가 멀면 길을 다시 찾고, 가까우면 바로 공격
  if(h&&!P.dead&&!RD.on&&!PV.on){if(jx||jy||keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD)P.hunt='';else if(!foePeer(h)){if(h.hp<=0||inBase(h.x,h.z,h.nat))P.hunt=''}else{const d=Math.hypot(h.x-P.x,h.z-P.z);if(d<24){if(tgt!==h){tgt=h;path=[]}P.chase=1}else if(now-(P.hT||-9)>1.5){P.hT=now;route(h.x,h.z,8)}}}else if(!h)P.hunt=''};
 const p0=player,h0=hurt,d0=deal,k0=pvKill,ut0=unitTick,ov0=overlay,a0=advAct,b0=begin,hm0=home;
 player=dt=>{p0(dt);if(S)ui(dt);if(!P.dead)P.pvd=0};
 // 죽음: 누구에게 졌는지 기록
 hurt=(d,f)=>{const dead=P.dead;h0(d,f);if(!dead&&P.dead&&!PV.on&&f&&peers.has(f)){const o=peers.get(f),r=pkScore(o,0);P.pvd=1;P.dead=Math.max(P.dead,7);P.hunt='';toast(`${o.name} 님에게 패배${r?` · ${r}점`:''}`);save();fk=''}};
 deal=(m,mul,o)=>{if(m.br&&m.inv>0&&!(m.dead)){num(m.x,hgt(m.x,m.z)+2.4,m.z,'회피','#9fe8ff',17);return}if(m.peer&&!PV.on){P.atkd[m.peer]=now+60;const a=P.pk&&P.pk[m.peer]||0,r=d0(m,mul,o),d=(P.pk&&P.pk[m.peer]||0)-a;if(d>0)ghHit(m,d,a);return r}return d0(m,mul,o)};
 pvKill=(o,k)=>{const bad=o.nat===S.nat&&!(o.pv&&(o.pv.pm||o.pv.red))&&!hosOn(o);k0(o,k);const d=pkScore(o,1);later(()=>toast(`${o.name} 처치${d?` · +${d}점`:''}`),.05);wave(o.x,o.z,6,0xffb050,.6);if(bad){S.honor=Math.max(0,S.honor-30);S.red=Date.now()+600000;log('싸울 뜻이 없는 같은 나라 유저를 쓰러뜨려 전공 30을 잃고, 10분 동안 이름이 붉어집니다.')}if(typeof fnc==='function')fnc('foe');P.hunt='';save(1)};
 unitTick=(u,dt)=>u.br&&!PV.on?u.br(u,dt):ut0(u,dt);
 advAct=(a,k)=>{if(a==='pkm'){pkSet(+k);open('pvp');return true}if(a==='pkg'){const q=pkList().find(q=>q.k===k);if(q&&!q.safe){shut();if(q.o.peer)pkGo(q.o);else{tgt=q.o;P.chase=1;if(q.d>24)route(q.o.x,q.o.z,10)}}else open('pvp');return true}return a0(a,k)};
 // 화면 밖에서 공격하는 상대의 방향, 붉은 이름
 overlay=dt=>{ov0(dt);if(!started||PV.on||RD.on)return;const o=P.la&&now-(P.laT||-99)<5&&peers.get(P.la);if(o&&!P.dead){const q=proj(o.x,hgt(o.x,o.z)+1,o.z);if(!q||q[0]<0||q[0]>W||q[1]<0||q[1]>H){const a=Math.atan2(o.x-P.x,o.z-P.z)-yaw,R=Math.min(W,H)*.3,x=W/2+Math.sin(a)*R,y=H/2+Math.cos(a)*R;o2.save();o2.translate(x,y);o2.rotate(-a);o2.fillStyle='#ff4a34';o2.strokeStyle='#1a0402';o2.lineWidth=3;o2.beginPath();o2.moveTo(0,20);o2.lineTo(13,-8);o2.lineTo(0,-1);o2.lineTo(-13,-8);o2.closePath();o2.stroke();o2.fill();o2.restore()}}
  peers.forEach(q=>{if(!(q.pv&&(q.pv.red||q.pv.pm))||Math.hypot(q.x-P.x,q.z-P.z)>40)return;const p=proj(q.x,hgt(q.x,q.z)+2.1+(q.mt?.8:0),q.z);if(p)text(q.pv.red?'살인자':'무차별',p[0]+46,p[1]-6,12,'#ff6a54')})};
 begin=async s=>{const r=await b0(s);if(S){S.pm=S.pm?1:0;S.red=+S.red||0;pkBtn()}return r}}

/* 다른 창을 보는 동안에도 전장에 남아 있음: 받은 피해·부활·접속 정보를 계속 처리 (멈춘 채 안 죽는 일을 막음) */
{let last=0;setInterval(()=>{if(!started||!S||!document.hidden){last=0;return}const t=performance.now(),dt=last?Math.min(2,(t-last)/1000):1;last=t;if(t-(P.vis||0)<700)return;now+=dt;P.cap=Math.min(st.hp*.45,P.cap+st.hp*.22*dt);P.inv=Math.max(0,(P.inv||0)-dt);if(P.dead){P.dead-=dt;if(P.dead<=0){P.dead=0;P.pvd=0;home();P.hp=st.hp*.6;P.mp=st.mp;if(P.m){P.m.dead=0;resetAnim(P.m)}dirty=1}}else{const s=inBase(P.x,P.z,S.nat);P.hp=Math.min(st.hp,P.hp+st.hp*(s?.07:.008)*dt)}lastS=-9;pushP()},500);const t0=tick;tick=dt=>{P.vis=performance.now();t0(dt)}}

/* 자리를 비워 멈춘 상대(휴대폰 화면 꺼짐, 다른 앱 사용): 피해에 응답이 없으면 내 화면에서 직접 쓰러뜨림 */
const ghMx=o=>(CLS[o.job||o.cls].hp+o.lv*30)*1.9*rbMul(o.rb);
function ghHit(o,d,a){const R_=pwLv(S.lv,S.rb)/pwLv(o.lv,o.rb);if(!o.g0){o.g0=now;o.gd=0;o.ga=a}o.gd+=d*clamp(Math.pow(1/R_,R_>1?.35:.75),.05,4)/ghMx(o)}
{const on0=onPeers,p0=player,ov0=overlay;let t=0;const clr=o=>{o.gw=0;o.gl=0;o.g0=0;o.gd=0;o.fz=0;o.gk=0};
 onPeers=ch=>{const keep=new Map();for(const[k,o]of peers)keep.set(k,o.sg);on0(ch);if(!started||!ch||!ch.peers)return;for(const p of ch.peers){const o=peers.get(p.peer),q=p.presence;if(!o||!q)continue;const sg=[q.x,q.z,q.r,q.a,q.h].join();o.rh=o.hp;if(keep.get(p.peer)!==undefined&&keep.get(p.peer)!==sg)clr(o);o.sg=sg;if(o.fz)o.hp=o.gk?0:Math.max(0,o.rh-o.gd)}};
 player=dt=>{p0(dt);if((t-=dt)>0||!S)return;t=.15;for(const o of peers.values()){if(!o.g0)continue;if(!o.gk&&o.rh<=0){clr(o);continue} /* 정말 쓰러진 사람을 '자리 비움'으로 또 세지 않음 */if(o.gk){if(now-o.gk>14){clr(o);o.hp=o.rh||1}continue}if(!(P.atkd[o.peer]>now+54)){clr(o);o.hp=o.rh===undefined?o.hp:o.rh;continue}o.gw=(o.gw||0)+Math.min(.3,now-(o.gl||now));o.gl=now;if(!o.fz&&o.gw>2.4&&!PV.on)o.fz=1; /* 내 기기가 멈칫한 시간은 빼고 셈: 멀쩡한 상대를 자리 비움으로 보지 않게 */if(!o.fz)continue;o.hp=Math.max(0,(o.rh===undefined?1:o.rh)-o.gd);if(o.hp>0)continue;o.gk=now;if(P.pk)P.pk[o.peer]=o.ga;dirty=1;const n=pvS().day.o[o.name+o.nat]||0;SFX.kill(5);pillar(o.x,o.z,1.5,9,0xff3a20,1);log(`자리를 비운 ${o.name} 님을 쓰러뜨렸습니다.`);if(n<5){S.pk++;gain(80*o.lv,40*o.lv);qhit('pk')}pvKill(o,o.pv?o.pv.k:0);if(tgt===o)tgt=null}};
 overlay=dt=>{ov0(dt);if(!started||PV.on)return;for(const q of peers.values())if(q.fz&&!q.gk&&Math.hypot(q.x-P.x,q.z-P.z)<40){const p=proj(q.x,hgt(q.x,q.z)+2.1+(q.mt?.8:0),q.z);if(p)text('자리 비움',p[0],p[1]-23,13,'#c8d0de')}}}
