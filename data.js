'use strict';
const $=i=>document.getElementById(i),T=window.THREE,TAU=Math.PI*2;T.ColorManagement.legacyMode=false;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),fmt=n=>Math.floor(n).toLocaleString('ko-KR'),ico=d=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const GLOST=(()=>{try{return +sessionStorage.getItem('gl_lost')||0}catch{return 0}})(),Q0_=GLOST>0||(navigator.deviceMemory||4)<4||(navigator.hardwareConcurrency||4)<4?.55:1;let Q=Q0_; // 기기 성능에 따른 효과 양
let S=null;const JBASE=[0,1,2,0,0,2],JB=()=>S.job||S.cls,jobOf=(j,c)=>{j=Math.floor(+j||0);return j>2&&j<6&&JBASE[j]===c?j:0};
/* 밸런스. 세 나라의 능력치는 완전히 같고 외형만 다름 */
const CLS=[
 {n:'검객',s:'근접 · 튼튼함',d:'앞장서서 적진을 가르는 무사입니다. 체력과 방어가 높아 처음 하시는 분께 적합합니다.',hp:190,mp:70,atk:15,def:7,rng:3,spd:.72,ic:'M4 20l3-3M6 14l4 4M9 15L20 4l-1 5-8 8',
  sk:[['섬광베기',2.4,8,4,0,'M3 17L21 5M8 19l4-3M15 12l5-1'],['회천검',1.9,18,8,6,'M20 12a8 8 0 1 1-3-6M20 3v4h-4'],['투신강림',0,18,18,-1,'M12 2l3 6 6 1-4 5 1 7-6-3-6 3 1-7-4-5 6-1z'],['천붕참',5.4,32,18,6,'M12 2v14M8 12l4 5 4-5M3 21l4-3M21 21l-4-3M12 21v-2'],['일섬',4.2,16,11,2.2,''],['흡성파',1.6,20,13,9,''],['검우만천',4.6,30,16,9,''],['분신난무',5.6,34,17,8,''],['용검멸천',14,0,0,13,'']]},
 {n:'궁수',s:'원거리 · 치명타',d:'멀리서 급소를 꿰뚫습니다. 공격이 빠르고 치명타가 자주 터집니다.',hp:145,mp:85,atk:12,def:4,rng:15,spd:.6,ic:'M6 3c12 3 12 15 0 18M6 3v18M3 12h18M18 9l3 3-3 3',
  sk:[['삼연사',2.5,9,4,0,'M3 7h15M15 4l3 3-3 3M3 17h15M15 14l3 3-3 3M9 12h11'],['낙뢰시',2,20,8,6,'M13 2L5 13h6l-2 9 9-12h-6z'],['질풍신보',0,18,18,-1,'M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7'],['봉황시',5.6,34,18,6,'M2 8c5 0 7 3 10 8 3-5 5-8 10-8-3 6-6 9-10 12C8 17 5 14 2 8zM12 4v6'],['빙화시',2.4,16,11,5,''],['산탄연궁',3.4,18,10,10,''],['만천화우',4.8,28,16,7,''],['관월시',5.2,30,15,2,''],['구천낙성',14,0,0,13,'']]},
 {n:'술사',s:'원거리 · 광역',d:'룬이 새겨진 마법검을 휘둘러 불과 얼음, 벼락을 부릅니다. 공격력이 가장 높지만 체력이 낮습니다.',hp:125,mp:130,atk:18,def:3,rng:13,spd:.95,ic:'M12 21V9M12 3a4 4 0 1 0 0 6 4 4 0 0 0 0-6M8 14l4 3 4-3',
  sk:[['화룡탄',2.6,11,4,2.5,'M12 3c4 5 6 7 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 2 2 3-5z'],['빙결진',2.1,22,8,6.5,'M12 2v20M3.500 7l17 10M20.500 7l-17 10M9 4l3 3 3-3M9 20l3-3 3 3'],['월광치유',0,26,16,-1,'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z'],['천뢰멸세',5.8,46,20,8,'M14 14a4 4 0 1 0 5 5 4 4 0 0 0-5-5M12 12L3 3M16 11l-6-6M11 16l-6-6'],['연쇄뢰',3.2,18,9,9,''],['화염선풍',4.8,28,15,4,''],['빙백검우',4.4,30,14,6,''],['흑성',5,38,20,8,''],['삼원멸진',14,0,0,13,'']]}];
const MOB=[
 {n:'산적',lv:1,hp:55,atk:10,xp:13,g:8,sp:3.3,opt:{n:'k',cls:0,low:1,mob:3,eq:{w:0,a:0,h:0}}},
 {n:'망자병',lv:5,hp:210,atk:23,xp:42,g:20,sp:3,opt:{n:'c',cls:0,low:1,mob:1,eq:{w:0,a:2,h:2}}},
 {n:'적귀',lv:9,hp:460,atk:42,xp:100,g:42,sp:4.4,ag:1,scale:1.14,horn:1,opt:{n:'j',cls:0,low:1,mob:2,eq:{w:1,a:-1,h:-1}}},
 {n:'철혈무장',lv:14,hp:980,atk:70,xp:230,g:90,sp:4,ag:1,scale:1.24,opt:{n:'j',cls:0,low:1,mob:1,eq:{w:2,a:2,h:2}}}];
{const B=MOB[3],mk=(lv,o)=>{const q=(a,b,p)=>Math.pow(a/b,p);MOB.push({lv,hp:Math.round(B.hp*q(lv+3,17,1.62)),atk:Math.round(B.atk*q(lv+6,20,1.06)),xp:Math.round(B.xp*q(lv,14,1.45)),g:Math.round(B.g*q(lv,14,1.15)),sp:4.2,ag:1,...o})};
mk(18,{n:'설인',sp:4,scale:1.5,horn:1.2,opt:{n:'c',cls:0,low:1,mob:2,eq:{w:2,a:3,h:-1}}});mk(23,{n:'사막 약탈자',sp:4.6,scale:1.12,opt:{n:'k',cls:0,low:1,mob:3,eq:{w:3,a:1,h:2}}});mk(28,{n:'늪귀',sp:3.8,scale:1.3,horn:1.6,opt:{n:'j',cls:0,low:1,mob:2,eq:{w:0,a:-1,h:-1}}});mk(34,{n:'화염무장',sp:4.3,scale:1.38,opt:{n:'c',cls:0,low:1,mob:1,eq:{w:4,a:4,h:4}}});mk(40,{n:'석림 검귀',sp:5,scale:1.18,opt:{n:'j',cls:0,low:1,mob:1,eq:{w:3,a:3,h:3}}});mk(46,{n:'해적 두목',sp:4.6,scale:1.28,opt:{n:'k',cls:0,low:1,mob:3,eq:{w:3,a:3,h:1}}})}
const BOSS={n:'천년귀왕',lv:18,hp:15000,atk:140,cycle:300};
const RAR=[['평범한','#c9cfd2'],['정예','#8fdc8a'],['명장의','#6cc0ff'],['영웅의','#cf97ff'],['전설의','#ffb14d']];
// 무기를 다루는 갈래: 0 칼 · 1 활 · 2 지팡이. 술사는 마법검을 들어 칼처럼 쥐고 벰 (의선과 적 술사는 지팡이)
const MSW=o=>o.cls===2&&o.job!==5&&!o.mob&&!o.sp,WPK=o=>MSW(o.opt)?0:o.opt.cls;
const SLOT={w:['무기',['검','활','마법검','쌍검','검','보주장']],h:['투구',['투구','투구','관','투구','투구','관']],a:['갑옷',['갑옷','갑옷','법의','갑옷','갑옷','법의']],c:['장신구',['호패','호패','호패','호패','호패','호패']]};
const need=l=>Math.floor(55*Math.pow(l,1.8)*(l>1000?Math.pow(1000/l,.72):1)),MAXLV=9999; // 1000레벨부터는 한 레벨에 드는 사냥이 차츰 줄어듦

/* 기술: 배우는 레벨, 설명, 거는 상태, 마무리 여부 */
const REQ=[1,1,3,5,8,12,16,20,10],ULT=8,RSK=[1,4,7];REQ.slice().forEach((l,i)=>Object.defineProperty(REQ,i,{configurable:true,get:()=>S&&S.rb>0?1:l}));RSK.forEach((r,i)=>Object.defineProperty(REQ,9+i,{configurable:true,get:()=>S&&(S.rb||0)>=r?1:1e9}));
const SKD=[[['적에게 돌진해 베고 출혈을 겁니다.','bleed'],['회전하며 주위를 여러 번 벱니다.'],['8초 동안 받는 피해가 절반이 되고 공격력이 오릅니다.'],['하늘에서 거대한 검을 떨어뜨립니다. 빙결된 적을 산산조각 냅니다.',0,1],['칼을 거둔 채 적진을 관통합니다. 지나간 자리의 모든 적이 베입니다.','bleed'],['주위의 적을 끌어당긴 뒤 충격파로 기절시킵니다.'],['혼의 검 열네 자루를 띄워 주위 적에게 쏟아붓습니다.'],['적 사이를 순간이동하며 여섯 번 벱니다.','bleed',1],['용의 기운을 불러 전장을 가릅니다.','burn',1]],
[['화살 세 발을 연달아 쏩니다.'],['벼락을 불러 감전시킵니다.','shock'],['8초 동안 공격 속도와 이동 속도가 크게 오릅니다.'],['불새를 날려 폭발과 화상을 일으킵니다.','burn',1],['얼음 화살이 터지며 주위를 얼립니다.','freeze'],['앞쪽 부채꼴로 화살 아홉 발을 뿌립니다. 가까울수록 많이 맞습니다.','bleed'],['화살비가 2초 동안 쏟아집니다.','burn'],['일직선의 모든 적을 꿰뚫는 빛을 쏩니다.','shock',1],['아홉 하늘의 별을 떨어뜨립니다.','burn',1]],
[['쌍둥이 화룡이 날아가 폭발합니다.','burn'],['땅에서 얼음이 솟아 적을 얼립니다.','freeze'],['체력을 회복하고 8초 동안 피해량이 오릅니다.'],['벼락과 운석을 함께 부릅니다.','shock',1],['벼락이 적 여섯에게 옮겨 다닙니다.','shock'],['불의 회오리가 적을 쫓으며 태웁니다.','burn'],['얼음창 열두 자루를 연달아 꽂습니다.','freeze'],['검은 별이 적을 빨아들인 뒤 붕괴합니다.',0,1],['불, 얼음, 벼락의 봉인을 겹쳐 폭발시킵니다.','burn',1]]];
const ST={bleed:['출혈','#ff5a50'],burn:['화상','#ff9a3a'],freeze:['빙결','#8fe0ff'],shock:['감전','#d9a8ff']};
/* 강화 옵션: 등급별 기본 개수 + 3강마다 1개 */
const OPT={ls:['HP 흡혈',1.1],cr:['치명타 확률',2.2],cd:['치명타 피해',7],as:['공격 속도',3.2],ak:['공격력',4],df:['방어력',6],hp:['최대 체력',5],cl:['재사용 감소',2],sd:['상태 이상 피해',9],ms:['이동 속도',2],ev:['회피율',2]};
const OSL={w:['ls','cr','cd','as','ak','sd'],h:['hp','df','cl','cr','ls','ev'],a:['hp','df','ls','cl','ms','ev'],c:['cr','cd','as','cl','ak','ms','sd','ev']},OB=[0,1,1,2,3],OM=[1,1.15,1.4,1.75,2.2];
const mkOpt=(i,used)=>{const p=OSL[i.s].filter(k=>!used.includes(k)),k=(p.length?p:OSL[i.s])[Math.floor(rnd((p.length||OSL[i.s].length)))];return[k,Math.round(OPT[k][1]*OM[i.r]*rnd(.8,1.25)*10)/10]};
const fixOpt=i=>{i.o=i.o||[];const n=OB[i.r]+Math.floor(i.e/3);while(i.o.length<n)i.o.push(mkOpt(i,i.o.map(o=>o[0])));return i};
/* 보스 */
const FB=[{id:0,n:'천년귀왕',lv:18,hp:15000,atk:140,cyc:300,off:0,scale:3,horn:1.5,pat:'fire',col:0xff4a18,x:0,z:0,opt:{n:'c',cls:0,mob:2,eq:{w:4,a:4,h:-1}},d:'불길을 연달아 터뜨립니다'},
{id:1,n:'빙설마희',lv:14,hp:11000,atk:112,cyc:600,off:0,scale:2.5,pat:'ice',col:0x7fd0ff,opt:{n:'j',cls:2,eq:{w:3,a:3,h:1,c:3}},d:'안쪽과 바깥쪽을 번갈아 얼립니다'},
{id:2,n:'흑뢰장군',lv:22,hp:27000,atk:165,cyc:600,off:200,scale:2.7,pat:'bolt',col:0xb58aff,opt:{n:'j',cls:0,eq:{w:4,a:4,h:4}},d:'벼락의 길을 여러 갈래로 긋습니다'},
{id:3,n:'거암역사',lv:28,hp:44000,atk:200,cyc:600,off:400,scale:3.5,pat:'quake',col:0xffb050,opt:{n:'c',cls:0,mob:1,eq:{w:2,a:2,h:2}},d:'거대한 내려찍기와 퍼지는 지진'}];
const RAID=[{n:'하급',lv:15,hp:26000,atk:120,st:3,r:1},{n:'중급',lv:26,hp:90000,atk:215,st:7,r:2},{n:'상급',lv:38,hp:260000,atk:340,st:15,r:3},{n:'최상급',lv:100,hp:9e5,atk:900,st:25,r:3},{n:'지옥',lv:300,hp:3.6e6,atk:2700,st:50,r:4},{n:'나락',lv:700,hp:1.05e7,atk:6300,st:90,r:4}],RX=600;
