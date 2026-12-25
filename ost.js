/* 나라 노래: 고르는 화면, 본성, 사냥터, 공성전에서 내 나라 노래가 이어서 나오고 사이사이 전투 연주곡이 섞임.
   재생기는 나라마다 하나만 두고, 다른 곡으로 넘어갔다 와도 멈춘 자리부터 이어 틂 */
const OST={k:{f:'ost_k.mp3',n:'달려라 해동이여',hook:149},c:{f:'ost_c.mp3',n:'붉은 깃발 높이',hook:147.8},j:{f:'ost_j.mp3',n:'보랏빛 맹세',hook:119}},OP={n:'',a:null,el:{},fail:{},fc:null,rn:'kcj'[Math.floor(Math.random()*3)],pl:0,it:0,il:0,b0:0,bu:0};
const ostWant=()=>{if(!AC||mute||document.hidden)return'';if(OP.fc&&started&&now<OP.fc.t)return OP.fail[OP.fc.n]?'':OP.fc.n;const n=!started?(typeof LB!=='undefined'&&LB.m==='new'?pn:OP.rn):mWant[0]==='t'?S.nat:'';return OST[n]&&!OP.fail[n]?n:''};
const ostFade=(o,v,s)=>o&&o.g.gain.setTargetAtTime(v,AC.currentTime,s);
function ostEl(n){let o=OP.el[n];if(o)return o;const e=new Audio(OST[n].f);e.preload='auto';e.playsInline=true;const s=AC.createMediaElementSource(e),g=AC.createGain();g.gain.value=0;s.connect(g).connect(mLP);o=OP.el[n]={e,g,s,n,t:0};e.onerror=()=>ostBad(o);return o}
const ostBad=o=>{if(OP.a===o){OP.a=null;OP.n=''}if(OP.el[o.n]===o){delete OP.el[o.n];try{o.g.disconnect();o.s.disconnect()}catch{}}OP.fail[o.n]=1;setTimeout(()=>delete OP.fail[o.n],15000)};
function ostStop(o,s=.5){if(!o)return;ostFade(o,0,s);clearTimeout(o.t);o.t=setTimeout(()=>o.e.pause(),s*4500)}
function ostGo(n,at){const o=ostEl(n);clearTimeout(o.t);const to=()=>{try{if(at!==undefined&&Math.abs(o.e.currentTime-at)>1)o.e.currentTime=at}catch{}};if(at!==undefined){if(o.e.readyState>0)to();else o.e.addEventListener('loadedmetadata',to,{once:true})}const p=o.e.play();p&&p.catch(e=>{if(e&&e.name==='AbortError')return;ostBad(o)});return o}
/* 보스 음악은 정말 싸울 때만 켜고, 끝나도 잠시 이어 감. 스쳐 지나갈 때마다 곡이 바뀌며 끊기던 것을 막음 */
{const near=()=>BS.some(b=>!b.dead&&(tgt===b||b.agr)&&Math.hypot(b.x-P.x,b.z-P.z)<28);
 setMusic=function(k){const n=mNat();if(!started){mWant='title';return}const t=performance.now()/1000,dt=Math.min(1,t-OP.il);OP.il=t;
  if(RD.on||near()){OP.b0=OP.b0||t;if(RD.on||t-OP.b0>2.5)OP.bu=t+7}else OP.b0=0;if(t<OP.bu){mWant='boss';return}
  const w=OP.pl%2?(OP.pl%4===1?'hx_':'h_')+n:'t_'+n;if(OP.pl%2&&mNow===w&&(OP.it+=dt)>(OP.pl%4===1?122:64)){OP.it=0;OP.pl++}mWant=OP.pl%2?(OP.pl%4===1?'hx_':'h_')+n:'t_'+n}}
{const m0=music;let pre=0,on=0;music=function(){if(!AC)return;const w=ostWant();
 if(w!==OP.n){if(OP.a){ostStop(OP.a);OP.a=null}OP.n='';on=0;if(w&&mLP){const f=OP.fc&&OP.fc.n===w&&started&&now<OP.fc.t,o=OP.el[w];OP.a=ostGo(w,f&&!(o&&o.e.currentTime>OST[w].hook-3&&o.e.currentTime<OST[w].hook+20)?OST[w].hook:o&&o.e.ended?0:undefined);OP.n=w;ostFade(OP.a,.95,f?.15:.5);const c=music.cur;if(c){mStop(c);c.st&&mStop(c.st);music.cur=null}mNow='';on=performance.now()}}
 if(OP.n){const e=OP.a.e;if(on&&performance.now()-on>6000){on=0;MB.clear()}
  if(e.duration&&started&&mWant[0]==='t'&&e.currentTime>e.duration-14&&!pre){pre=1;const n=S.nat,x=OP.pl%4===0;track((x?'hx_':'h_')+n).catch(()=>{})}
  if(e.duration&&e.currentTime>e.duration-2.2||e.ended){pre=0;OP.fc=null;if(started&&mWant[0]==='t'){const o=OP.a;OP.pl++;OP.it=0;ostStop(o,.5);setTimeout(()=>{if(OP.a!==o)try{o.e.currentTime=0}catch{}},2600);OP.a=null;OP.n='';mWant=(OP.pl%4===1?'hx_':'h_')+S.nat;return m0()}try{e.currentTime=0}catch{}if(e.paused||e.ended)e.play().catch(()=>{})}
  const k=mWant;mWant='';mNow='title';m0();mNow='';mWant=k;return}m0()}}
const ostHook=n=>{if(OST[n]&&!(OP.n===n))OP.fc={n,t:now+24}};
