/* 가방 넓히기: 냥으로 10칸씩 */
{const MX=300,B0=BAGN,n_=()=>S&&Number.isFinite(S.bx)?clamp(S.bx|0,0,(MX-B0)/10):0,cost=n=>Math.round(20000*Math.pow(1.42,n)/1000)*1000;
 globalThis.bagN=()=>B0+n_()*10;
 {const e0=ensure;ensure=()=>{e0();S.bx=n_()}}
 globalThis.bagUp=()=>{const n=n_(),m=bagN()>=MX;return m?`<p class="stat">가방을 끝까지 넓히셨습니다.</p>`:`<div class="bgu"><span>가방 넓히기 <b>${bagN()} → ${bagN()+10}칸</b></span><button data-a="bagx" ${S.gold<cost(n)?'disabled':''}>${fmt(cost(n))}냥</button></div>`};
 {const a0=advAct;advAct=(a,k)=>{if(a!=='bagx')return a0(a,k);const c=cost(n_());if(bagN()>=MX||S.gold<c)return true;S.gold-=c;S.bx=n_()+1;SFX.equip();SFX.coin();toast(`가방이 ${bagN()}칸이 되었습니다`);save(1);hud();open('bag');return true}}
 const s=document.createElement('style');s.textContent=`.bgu{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0 4px;padding:9px 12px;border-radius:10px;background:linear-gradient(90deg,#3a2a10aa,#0a0e1799);box-shadow:inset 0 0 0 1px #c99a4c88;font:700 14px/1.35 var(--go);color:#eee7d8}.bgu b{display:block;color:#ffe08c;font-size:16px}.bgu button{flex:none;min-width:118px;min-height:46px}`;document.head.append(s)}
