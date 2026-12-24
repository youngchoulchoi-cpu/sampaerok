/* 나라 노래: 본성과 캐릭터 고르는 화면, 공성 승리 때 나옴. 긴 노래라 조금씩 받아 재생하고 끝과 처음을 겹쳐 이음 */
const OST={k:{f:'ost_k.mp3',n:'달려라 해동이여',hook:149},c:{f:'ost_c.mp3',n:'붉은 깃발 높이',hook:147.8},j:{f:'ost_j.mp3',n:'보랏빛 맹세',hook:119}},OP={n:'',a:null,b:null,g:null,fail:{},fc:null,pos:{}};
const ostWant=()=>{if(!AC||mute||document.hidden)return'';if(OP.fc&&started&&now<OP.fc.t)return OP.fc.n;let n='';if(!started)n=typeof LB==='undefined'||LB.m==='splash'||LB.m==='x'?'':LB.m==='new'?pn:local?local.nat:pn;else if(mWant==='t_'+S.nat)n=S.nat;return OST[n]&&!OP.fail[n]?n:''};
function ostEl(n){const e=new Audio(OST[n].f);e.preload='auto';e.playsInline=true;const s=AC.createMediaElementSource(e),g=AC.createGain();g.gain.value=0;s.connect(g).connect(mLP);return{e,g,n}}
const ostFade=(o,v,s)=>o&&o.g.gain.setTargetAtTime(v,AC.currentTime,s);
function ostStop(o,s=.5){if(!o)return;ostFade(o,0,s);setTimeout(()=>{o.e.pause();o.e.removeAttribute('src');o.e.load();try{o.g.disconnect()}catch{}},s*5000)}
function ostGo(n,at){const o=ostEl(n);if(at){o.e.currentTime=at;o.e.addEventListener('loadedmetadata',()=>{if(Math.abs(o.e.currentTime-at)>1)o.e.currentTime=at},{once:true})}const p=o.e.play();p&&p.catch(()=>{if(OP.a===o){OP.a=null;OP.n='';OP.fail[n]=1;setTimeout(()=>delete OP.fail[n],15000)}});o.e.onerror=()=>{if(OP.a===o){OP.a=null;OP.n='';OP.fail[n]=1}};return o}
{const m0=music;music=function(){if(!AC)return;const w=ostWant();if(w!==OP.n){if(OP.a){OP.pos[OP.n]=OP.a.e.currentTime;ostStop(OP.a);OP.a=null}OP.n='';if(w&&mLP){const f=OP.fc&&OP.fc.n===w&&now<OP.fc.t;OP.a=ostGo(w,f?OST[w].hook:started&&OP.pos[w]<120?OP.pos[w]:0);OP.n=w;ostFade(OP.a,.95,f?.08:.5);const c=music.cur;if(c){mStop(c);c.st&&mStop(c.st);music.cur=null}mNow=''}}
 if(OP.n){if(OP.a){const e=OP.a.e;if(e.duration&&e.currentTime>e.duration-2.4){const o=OP.a;OP.a=ostGo(OP.n,0);ostFade(OP.a,.95,.25);ostStop(o,.7)}}const k=mWant;mWant='';mNow='title';m0();mNow='';mWant=k;return}m0()}}
const ostHook=n=>{if(OST[n])OP.fc={n,t:now+24}};
