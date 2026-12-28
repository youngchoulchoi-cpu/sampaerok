/* 맞는 피해의 상한: 들판에서 한 방에 체력이 사라지지 않게 함.
   다른 유저의 공격은 한 번에 최대 체력의 9~14%, 1초에 26%까지 (아무리 강한 상대라도 혼자서는 4초 넘게 버팀). 적과 필드 보스는 한 번에 16~28%, 1초에 45%까지.
   보스 레이드 · 구천탑 · 공성전 · 결투는 저마다의 규칙이 있으므로 건드리지 않음 */
const FAIR={one:.16,big:.28,sec:.45,pk:.09,pkBig:.14,pkSec:.26,k:1,log:[]};
{const M=Math;let t0=-9,sum=0,p0=-9,ps=0;const free=()=>!started||!S||!st||RD.on||TW.on||PV.on||typeof SG!=='undefined'&&SG.on;
 const h0=hurt;hurt=(d,f)=>{if(free()||P.dead||FAIR.off)return h0(d,f);const H=st.hp,k=S.lv>50?.35:.15;if(now-t0>1){t0=now;sum=0}
  let c;if(f){if(now-p0>1){p0=now;ps=0}const k_=FAIR.k;c=M.min(H*FAIR.pkBig*k_,M.max(0,H*FAIR.pkSec*k_-ps),(d-st.def*.5>H*.5?H*FAIR.pkBig:H*FAIR.pk)*k_);c=M.min(c,M.max(0,H*FAIR.sec*k_-sum));if(c<1)return;d=M.min(d,c+st.def*.5)}
  else{const r=M.max(d*k,d-st.def*.5);c=M.min(r>H*.45?H*FAIR.big:H*FAIR.one*(r>H*.16?1.25:1),M.max(H*.01,H*FAIR.sec-sum));d=M.min(d,c/k,c+st.def*.5)}
  const a=P.hp;h0(d,f);const l=M.max(0,a-P.hp);sum+=l;if(f)ps+=l;FAIR.log.push([+now.toFixed(1),f?'유저':'적',M.round(l/H*1000)/10]);if(FAIR.log.length>40)FAIR.log.shift()}}
/* 능력치를 다시 셈할 때 현재 체력·기력이 새지 않게 함.
   최대 체력은 여러 파일(직업·환생·활동·만금전·탑 …)이 차례로 곱하는데, 셈 도중의 작은 최대값에 맞춰 현재 체력을 깎는 곳이 있어
   버프·처치·장비 때문에 다시 셈할 때마다 보너스만큼의 체력이 사라졌음. 모든 셈이 끝난 뒤의 최대값에만 맞춤 */
{const c0=calc;calc=()=>{const h=P.hp,m=P.mp;c0();if(typeof h==='number'&&isFinite(h))P.hp=P.dead?P.hp:Math.min(h,st.hp);if(typeof m==='number'&&isFinite(m))P.mp=Math.min(m,st.mp)}}
/* 방어구의 기운: 수련·환생·옵션이 공격에만 쌓이면 방어가 20분의 1까지 뒤처졌음.
   방어구 여섯 자리가 내 공격력의 일부(천명 +15 여섯 자리면 25%)를 방어력에 더해 줌. 등급과 강화가 높을수록 큼. 더하기만 하므로 방어 옵션의 가치는 그대로 */
const GDF={w:{a:.08,h:.05,k:.04,l:.03,b:.03,g:.02},r:[.1,.15,.25,.4,.6,.8,1],
 of:i=>i&&GDF.w[i.s]?GDF.w[i.s]*GDF.r[Math.min(6,i.r===4?4+(i.g||0):i.r)]*(.4+.04*Math.min(15,i.e||0)):0,
 sum:()=>{let n=0;for(const k in S.eq)n+=GDF.of(S.eq[k]);return n},
 /* 깊은 레이드·공성전에서 받는 피해의 배수: 내 방어가 그 레벨 기준의 r배면 r^-0.12, 많아도 절반까지 */
 cut:()=>{if(typeof RB2==='undefined'||!RB2.tb||!S||!st)return 1;const r=st.def/(RB2.tb('D',S.lv)*Math.pow(rbMul(S.rb),.6));return r>1?Math.max(.5,Math.pow(r,-.12)):1}};
{const c0=calc;calc=()=>{c0();if(!S||!st||PV.on&&PV.kind!=='d')return;const x=st.atk*GDF.sum();if(x>0&&isFinite(x)){st.def=Math.round(st.def+x);st.cp=Math.round(st.cp+x*7)}};
 const g0=gearMore;gearMore=i=>{const v=GDF.of(i);return g0(i)+(v?`<p class="gm">방어구의 기운: 내 공격력의 <b>${(v*100).toFixed(1)}%</b>만큼 방어력이 더 오릅니다. 등급과 강화가 높을수록 커집니다.</p>`:'')}}
