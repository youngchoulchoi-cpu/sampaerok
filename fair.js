/* 맞는 피해의 상한: 들판에서 한 방에 체력이 사라지지 않게 함.
   다른 유저의 공격은 한 번에 최대 체력의 9~14%, 1초에 26%까지 (아무리 강한 상대라도 혼자서는 4초 넘게 버팀). 적과 필드 보스는 한 번에 16~28%, 1초에 45%까지.
   보스 레이드 · 구천탑 · 공성전 · 결투는 저마다의 규칙이 있으므로 건드리지 않음 */
const FAIR={one:.16,big:.28,sec:.45,pk:.09,pkBig:.14,pkSec:.26,log:[]};
{const M=Math;let t0=-9,sum=0,p0=-9,ps=0;const free=()=>!started||!S||!st||RD.on||TW.on||PV.on||typeof SG!=='undefined'&&SG.on;
 const h0=hurt;hurt=(d,f)=>{if(free()||P.dead)return h0(d,f);const H=st.hp,k=S.lv>50?.35:.15;if(now-t0>1){t0=now;sum=0}
  let c;if(f){if(now-p0>1){p0=now;ps=0}c=M.min(H*FAIR.pkBig,M.max(0,H*FAIR.pkSec-ps),d-st.def*.5>H*.5?H*FAIR.pkBig:H*FAIR.pk);c=M.min(c,M.max(0,H*FAIR.sec-sum));if(c<1)return;d=M.min(d,c+st.def*.5)}
  else{const r=M.max(d*k,d-st.def*.5);c=M.min(r>H*.45?H*FAIR.big:H*FAIR.one*(r>H*.16?1.25:1),M.max(H*.01,H*FAIR.sec-sum));d=M.min(d,c/k,c+st.def*.5)}
  const a=P.hp;h0(d,f);const l=M.max(0,a-P.hp);sum+=l;if(f)ps+=l;FAIR.log.push([+now.toFixed(1),f?'유저':'적',M.round(l/H*1000)/10]);if(FAIR.log.length>40)FAIR.log.shift()}}
/* 능력치를 다시 셈할 때 현재 체력·기력이 새지 않게 함.
   최대 체력은 여러 파일(직업·환생·활동·만금전·탑 …)이 차례로 곱하는데, 셈 도중의 작은 최대값에 맞춰 현재 체력을 깎는 곳이 있어
   버프·처치·장비 때문에 다시 셈할 때마다 보너스만큼의 체력이 사라졌음. 모든 셈이 끝난 뒤의 최대값에만 맞춤 */
{const c0=calc;calc=()=>{const h=P.hp,m=P.mp;c0();if(typeof h==='number'&&isFinite(h))P.hp=P.dead?P.hp:Math.min(h,st.hp);if(typeof m==='number'&&isFinite(m))P.mp=Math.min(m,st.mp)}}
