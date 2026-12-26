/* 장비 창: 왼쪽은 인물만 크게, 오른쪽은 묶어 정리한 진열장. 칸을 누르면 그 부위로 다가감 */
{const G=[['무기 · 방어구',['w','h','a','k','g','b','l']],['장신구',['n','e1','e2','r1','r2','c']]];
 // [볼 높이, 확대, 도는 각도]
 const FOC={w:[1.0,1.25,-.5],h:[1.56,2.3,-.2],a:[1.20,1.75,-.2],k:[1.0,1.15,2.75],g:[.95,1.9,-.5],b:[.10,2.1,-.5],l:[.98,2.1,-.15],n:[1.40,2.5,-.1],e1:[1.55,2.7,-1.1],e2:[1.55,2.7,1.1],r1:[.88,2.3,-.6],r2:[.88,2.3,.5],c:[.98,2.0,.35]};
 const cel=(e,k)=>{const i=S.eq[k];return`<div class="gc${i?' r'+i.r+LG.c(i):' em'}" style="--c:${i?LG.col(i):'#46536e'}">${e(k)}<span>${SLOT[k][0]}</span></div>`};
 const info=()=>{const i=sel&&sel[0]==='e'&&S.eq[sel[1]];return i?`<div class="gi" style="--c:${LG.col(i)}"><b>${esc(i.n)}${i.e?` <em style="color:${ECL(i.e)}">+${i.e}</em>`:''}</b><small>힘 ${fmt(Math.round(pw(i)))}${(i.o||[]).slice(0,2).map(q=>` · ${OPT[q[0]][0]} +${q[1]}%`).join('')}</small><button data-a="gxd">강화 · 자세히</button></div>`:'<div class="gi none">장비를 누르면 가까이 보여 드립니다.</div>'};
 globalThis.DOLLV=e=>`<div id="doll" class="gx"><div class="gxb"><div id="body"></div><p>끌어서 회전 · 벌려서 확대</p></div><div class="gxs">${G.map(([t,l])=>`<h4>${t}</h4><div class="gg">${l.map(k=>cel(e,k)).join('')}</div>`).join('')}${info()}</div></div>`;
 // 부위로 부드럽게 다가가기
 let tw=0,last='';const go=(y,z,a)=>{const s=[DR.fy===undefined?.87+.55*(DR.z-1)/1.8:DR.fy,DR.z,DR.a],t=[y===undefined?.87:y,z,a],da=Math.atan2(Math.sin(t[2]-s[2]),Math.cos(t[2]-s[2])),t0=performance.now(),id=++tw;DR.v=0;const f=()=>{if(id!==tw||DR.on)return;const u=Math.min(1,(performance.now()-t0)/420),q=u*u*(3-2*u);DR.fy=s[0]+(t[0]-s[0])*q;DR.z=s[1]+(t[1]-s[1])*q;DR.a=s[2]+da*q;DR.d=1;if(u<1)setTimeout(f,33);else if(y===undefined)DR.fy=undefined};f()};
 const o0=open;open=w=>{const was=sheet;if((w==='bag'||w==='char')&&was!==w){Object.assign(DR,{a:-.25,p:.04,z:1,v:0,fy:undefined});last='';tw++}o0(w);if(w!=='bag')return;const k=sel&&sel[0]==='e'&&S.eq[sel[1]]?sel[1]:'';if(k!==last){last=k;const f=FOC[k];f?go(...f):go(undefined,1,-.25)}};
 addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a="gxd"]');if(!b)return;const d=$('bd').querySelector('.det');d&&d.scrollIntoView({behavior:'smooth',block:'start'})});
 const s=document.createElement('style');s.textContent=`
#doll.gx{display:grid!important;grid-template-columns:minmax(0,1fr) 268px;gap:12px;align-items:stretch;height:auto;width:100%;max-width:none!important;margin:0 0 10px;justify-items:stretch;justify-content:stretch;overflow:visible;background:none}
.gxb{position:relative;min-height:430px;overflow:hidden;border-radius:6px;background:radial-gradient(60% 9% at 50% 91%,#ffd98a55,#0000 100%),radial-gradient(48% 5% at 50% 91%,#0009,#0000 100%),radial-gradient(75% 60% at 50% 38%,#5d7299aa,#1a263f88 58%,#070b1500 100%)}
.gxb::after{content:'';position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 1px #c9a35a44,inset 0 0 46px #05080faa;border-radius:6px}
#doll.gx #body{position:absolute;inset:0;width:100%;height:100%!important;touch-action:none;cursor:grab;transform:none;aspect-ratio:auto}
#doll.gx #body.dr{cursor:grabbing}
#doll.gx #body canvas{position:absolute;left:50%;top:0;transform:translateX(-50%);height:100%!important;width:auto!important;max-width:none;-webkit-mask:linear-gradient(90deg,#0000,#000 9% 91%,#0000);mask:linear-gradient(90deg,#0000,#000 9% 91%,#0000)}
.gxb p{position:absolute;left:0;right:0;bottom:6px;margin:0;text-align:center;font:500 12px var(--go);color:#cfd8ea;opacity:.75;text-shadow:0 1px 3px #000;pointer-events:none}
.gxs{display:flex;flex-direction:column;min-width:0}
.gxs h4{margin:0 0 7px;line-height:1.2;padding:0 0 4px;font:900 14px var(--se);color:#e9cf96;border-bottom:1px solid #c9a35a44}.gg+h4{margin-top:10px}
.gxs .gg{margin:0;padding:0;background:none;border:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px 6px}
.gc{min-width:0;text-align:center}.gc>span{display:block;margin-top:3px;font:600 12px/1.2 var(--go);color:#c3cbda;white-space:nowrap}.gc.em>span{color:#6f7b92}
#doll.gx .gc .sl{display:block;position:relative;width:100%;height:auto;aspect-ratio:1;margin:0;min-height:0}
#doll.gx .gc .sl::before{display:none!important;content:none!important}
#doll.gx .gc .sl b{font:900 13px var(--go);right:4px;top:2px;text-shadow:0 0 3px #000,0 1px 2px #000}
#doll.gx .gc .sl[aria-pressed=true]{outline:2px solid #ffe6a8;outline-offset:1px;filter:brightness(1.12)}
.gi{margin-top:auto;padding:9px 10px;border-left:3px solid var(--c);background:linear-gradient(90deg,color-mix(in srgb,var(--c) 20%,#0000),#0000)}
.gi b{display:block;font:900 15px/1.3 var(--se);color:var(--c)}.gi em{font-style:normal}.gi small{display:block;margin:2px 0 6px;font:500 12.5px/1.4 var(--go);color:#cfd4dd}.gi button{min-height:36px;padding:0 12px;font-size:13px}
.gi.none{margin-top:auto;border:0;background:none;padding:10px 0 0;font:500 13px var(--go);color:#8c97ad}
@media (max-width:620px){#doll.gx{grid-template-columns:minmax(0,1fr);gap:8px}.gxb{min-height:0;height:min(46vh,360px)}.gxs .gg{grid-template-columns:repeat(5,minmax(0,1fr))}}
@media (max-height:520px){.gxb{min-height:300px}}`;document.head.append(s);
}
