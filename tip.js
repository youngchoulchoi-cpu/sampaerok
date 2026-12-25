/* 도움말 풍선: 마우스를 올리거나 손가락으로 길게 누르면 기술 이름과 설명이 뜸 */
{const s=document.createElement('style');s.textContent=`#tip{position:fixed;left:0;top:0;z-index:60;width:max-content;max-width:min(272px,calc(100vw - 16px));padding:10px 13px 11px;pointer-events:none;color:#dfe3ea;font:500 14px/1.45 var(--go);background:linear-gradient(#1b2436f7,#0a0e17f7);border:1px solid #c9964c;border-radius:6px;box-shadow:0 6px 20px #000c,inset 0 0 0 1px #0009;word-break:keep-all;text-align:left}
#tip[hidden]{display:none}#tip b{display:flex;align-items:center;gap:8px;font:800 17px/1.25 var(--go);color:#ffe9bd}#tip b kbd{position:static;min-width:20px;height:20px;padding:0 6px;display:inline-grid;place-items:center;font:800 12px/1 var(--go);color:#fff2cf;background:#0008;border:1px solid #c9964c99;border-radius:4px;transform:none}
#tip p{margin:5px 0 0}#tip .tg{white-space:nowrap}#tip .ts{display:flex;flex-wrap:wrap;gap:4px;margin-top:7px}#tip .no{color:#ffb090}#tip .ok{color:#8affd6}`;document.head.append(s);
 const t=document.createElement('div');t.id='tip';t.setAttribute('role','tooltip');t.hidden=true;document.body.append(t);
 const tg=(v,c)=>`<span class="tg"${c?` style="--t:${c}"`:''}>${v}</span>`,box=(n,k,d,x='')=>`<b>${n}${k?`<kbd>${k}</kbd>`:''}</b>${d?`<p>${d}</p>`:''}${x}`,sec=v=>+v.toFixed(1)+'초';
 const skTip=(i,k)=>{const q=CLS[JB()].sk[i],d=SKD[JB()][i];if(!q||!d)return'';const l=S.sk.l[i]||1,lk=S.lv<REQ[i],U=i===ULT,cd=P.cd[i]>0?Math.ceil(P.cd[i]):0,x=[];
  if(!lk)x.push(tg(l+'단계','#ffe08c'));if(q[1])x.push(tg(`피해 ${Math.round(q[1]*(1+.12*(l-1))*100)}%`));x.push(tg(U?'투지 100':'기력 '+q[2]));if(!U)x.push(tg('재사용 '+sec(q[3]*(1-(st.cl||0))*(l>=10?.8:1))));if(d[1]&&ST[d[1]])x.push(tg(ST[d[1]][0],ST[d[1]][1]));if(d[2])x.push(tg('마무리','#ffe08c'));
  const no=lk?(i>8?RSK[i-9]+'차 환생에 배웁니다':(REQ[i]>1e6?'기술 창에서 배울 수 있습니다':REQ[i]+'레벨에 배웁니다')):U&&P.ug<100?`투지 ${Math.floor(P.ug)}/100`:cd?`${cd}초 뒤에 다시 쓸 수 있습니다`:!U&&P.mp<q[2]?'기력이 부족합니다':'';
  return box(q[0],k,d[0],`<div class="ts">${x.join('')}</div>${no?`<p class="no">${no}</p>`:''}`)};
 const T_={atk:()=>box('공격','Space','가까운 적을 공격합니다. 누르고 있으면 계속 공격합니다.'),ult:()=>skTip(ULT,'E'),dodge:()=>box('회피','Shift','구르며 공격을 피합니다.',P.dgc>0?`<p class="no">${Math.ceil(P.dgc)}초 뒤에 다시 쓸 수 있습니다</p>`:''),pot:()=>box('회복약','Q','마시면 체력을 회복합니다.',`<div class="ts">${tg('보유 '+fmt(S.pot)+'개')}</div>`),auto:()=>box('자동 사냥','F','임무에 맞는 사냥터로 가서 알아서 싸웁니다.',`<p class="${auto?'ok':'no'}">${auto?'켜짐':'꺼짐'}</p>`),ss:()=>box(shN(),'T',shT()+'. 공격할 때마다 1개씩 씁니다.',`<div class="ts">${tg('보유 '+fmt(S.shot)+'개')}</div><p class="${S.son?'ok':'no'}">${S.son?'켜짐':'꺼짐'}</p>`),mnt:()=>box('탈것 타기·내리기','Z')};
 const MK={'m-bag':'B','m-skill':'K','m-raid':'L','m-map':'M','m-rank':'P','m-set':'O','m-chat':'Enter','m-party':'N','m-pvp':'V',mini:'M',me:'H','m-fun':'J','m-cube':'U',pkm:'X'};
 const SEL='#act button,#slots button,#bd .skr .orb,#menu button,#mini,#mnt,#me,#pkm';
 const html=e=>{if(!S||!started)return'';const m=/^s([0-3])$/.exec(e.id);if(m)return skTip(S.sk.q[+m[1]],+m[1]+1);if(e.dataset.a==='slot')return skTip(S.sk.q[+e.dataset.k],+e.dataset.k+1);if(e.closest('.skr'))return skTip([...e.closest('#bd').querySelectorAll('.skr')].indexOf(e.closest('.skr')));if(T_[e.id])return T_[e.id]();const n=e.getAttribute('aria-label')||e.dataset.n;return n?box(n,MK[e.id]):''};
 let el=null,px=0,py=0,last='',ht=0;
 const hide=()=>{el=null;last='';t.hidden=true},put=()=>{const h=el&&html(el);if(!h)return hide();if(h!==last){t.innerHTML=last=h}t.hidden=false;const r=el.getBoundingClientRect(),w=t.offsetWidth,H=t.offsetHeight,A=el.closest('#act'),L=A?Math.min(...[...A.children].map(b=>b.offsetWidth?b.getBoundingClientRect().left:1e4))-w-12:0,side=L>innerWidth*.34;let x=side?L:clamp(r.left+r.width/2-w/2,8,Math.max(8,innerWidth-w-8)),y=side?Math.max(8,r.top+r.height/2-H/2):r.top-H-10;if(y<8)y=r.bottom+10;if(y+H>innerHeight-8)y=Math.max(8,innerHeight-H-8);t.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`};
 const at=n=>n&&n.closest?n.closest(SEL):null;
 addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;px=e.clientX;py=e.clientY;if(e.buttons)return;const b=at(e.target);if(b===el)return;if(!b)return hide();el=b;last='';put()},true);
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){px=e.clientX;py=e.clientY}},{capture:true,passive:true});
 document.documentElement.addEventListener('pointerleave',hide);addEventListener('blur',hide);
 // 손가락: 0.45초 누르고 있으면 보이고, 떼면 사라짐
 addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;clearTimeout(ht);hide();const b=at(e.target);if(b&&b.id!=='atk')ht=setTimeout(()=>{if(!b.isConnected)return;el=b;put()},450)},true);
 for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerType==='mouse')return;clearTimeout(ht);hide()},true);
 // 남은 시간 갱신. 단추가 새로 그려졌으면 같은 자리의 단추를 다시 찾음
 setInterval(()=>{if(!el)return;if(!el.isConnected||!el.offsetWidth){el=at(document.elementFromPoint(px,py));last='';if(!el)return hide()}put()},200)}
