/* 구천의 탑 전용 음악 30곡: 전투 20, 우두머리 6, 쉰 층 위 4. 직접 작곡한 관현악 연주곡.
   같은 곡이 연달아 나오지 않게 섞은 주머니에서 하나씩 꺼내고, 다음 곡은 미리 받아 둠.
   풀어 놓은 곡은 지금 곡과 다음 곡 둘뿐. 파일을 못 받으면 예전 탑 음악(b_*_to1, to2)으로 조용히 돌아감 */
const TB={L:/*L*/{0:72.7273,1:78.0,2:78.0,3:78.0,4:77.7273,5:77.5,6:78.0952,7:77.3077,8:74.7826,9:78.0488,10:69.7297,11:76.8539,12:74.1176,13:78.2222,14:77.9221,15:76.0976,16:78.2022,17:77.8378,18:71.25,19:69.0411,20:76.5957,21:78.0882,22:72.6316,23:78.1513,24:70.2857,25:69.2553,26:78.1395,27:77.1429,28:68.3333,29:77.9618}/*END*/,G:{n:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19],b:[20,21,22,23,24,25],e:[26,27,28,29]},
 MIN:20,FLR:45,PRE:.1,k:'',s:'',f:0,nx:'',ns:'',at:0,bt:0,buf:new Map(),ing:{},bag:{},last:'',lastH:0,bad:{},off:0,err:0,log:[]};
{const NM=i=>'b_tb_'+String(i).padStart(2,'0');for(const i in TB.L)TRK[NM(i)]=TB.L[i];
 const ours=k=>typeof k==='string'&&k.startsWith('b_tb_'),T_=()=>performance.now()/1000,ok=k=>!(TB.bad[k]>T_());
 // 섞은 주머니: 다 나올 때까지 되풀이하지 않고, 새로 섞을 때는 최근에 나온 곡을 뒤로 보냄
 const draw=g=>{let b=TB.bag[g];for(let r=0;r<2;r++){if(!b||!b.length){b=TB.G[g].map(NM).filter(k=>TRK[k]);for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}const re=(TB.his||[]).filter(k=>b.includes(k)).slice(-Math.ceil(b.length*.4));b=[...b.filter(k=>!re.includes(k)),...re];TB.bag[g]=b}
   const i=b.findIndex(k=>ok(k)&&k!==TB.last&&k!==TB.k);if(i>=0)return b.splice(i,1)[0];b=null}return''};
 // 상황: 다섯 층마다 우두머리, 쉰 층 위로는 웅장한 곡을 번갈아 섞음
 const pick=s=>{let g=s;if(s==='h'){g=TB.lastH?'n':'e';TB.lastH=TB.lastH?0:1;if(Math.random()<.25)g=g==='n'?'e':'n'}return draw(g)||draw(s==='b'?'e':'n')||draw('n')};
 const sit=f=>f>0&&f%5===0?'b':f>50?'h':'n';
 const load=k=>TB.buf.has(k)?Promise.resolve(TB.buf.get(k)):TB.ing[k]||(TB.ing[k]=(async()=>{try{let r;for(let i=0;;i++){try{r=await fetch(k.slice(2)+'.mp3'+(i?'?r='+i:''));if(!r.ok)throw Error(r.status);break}catch(e){if(i>=2)throw e;await new Promise(q=>setTimeout(q,400*(i+1)))}}
   const raw=await r.arrayBuffer(),b=await dec(raw);b.tb=k;if(TB.on&&(k===TB.k||k===TB.nx)){TB.buf.set(k,b);if(TB.buf.size>(MEM.lv?1:2))tidy()}TB.err=0;return b}
  catch(e){TB.bad[k]=T_()+90;if(TB.nx===k)TB.nx='';if(++TB.err>=3){TB.off=T_()+60;TB.err=0}throw e}finally{delete TB.ing[k]}})());
 const dec=async a=>{const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(O&&(navigator.maxTouchPoints||0)>0){try{return await new O(2,1,32000).decodeAudioData(a.slice(0))}catch{}}return AC.decodeAudioData(a)};
 const tidy=()=>{for(const k of TB.buf.keys())if(k!==TB.k&&k!==TB.nx)TB.buf.delete(k)};
 const t0=track;track=k=>ours(k)?load(k):t0(k);
 // 틀기: 곡 앞머리가 그대로 들리게 처음부터, 앞 곡은 2초에 걸쳐 물러남
 const p0=mPlay;mPlay=(b,L,at,g0)=>{if(!b||!b.tb)return p0(b,L,at,g0);const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.loop=true;s.loopStart=0;s.loopEnd=b.duration;s.connect(g).connect(mLP);const v=TB.lv();g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(v,at+(TB.hot?.12:.7));TB.bt=at;TB.hot=0;s.onended=()=>{try{s.disconnect();g.disconnect();s.buffer=null}catch{}};s.start(at,TB.PRE*.6);
  TB.log.push([Math.round(T_()),TB.f,TB.s,b.tb]);if(TB.log.length>40)TB.log.shift();if(!TB.clr){TB.clr=1;setTimeout(()=>{if(TB.on)MB.clear()},3500)}return{s,g,tb:1}};
 // 탑에서는 늘 싸우는 중이라 전투 때 줄이는 폭을 조금 돌려줌
 TB.lv=()=>heat>.3?1.5:1.15;
 const go=(k,s,hot)=>{TB.last=TB.k||TB.last;TB.k=k;TB.his=[...(TB.his||[]).filter(x=>x!==k),k].slice(-30);TB.s=s;TB.at=T_();TB.bt=0;TB.hot=hot;if(TB.nx===k){TB.nx='';TB.ns=''}},off=()=>{if(!TB.on)return;TB.on=0;TB.last=TB.k||TB.last;TB.k=TB.nx=TB.s=TB.ns='';TB.f=0;TB.clr=0;setTimeout(()=>{if(!TB.on)TB.buf.clear()},3000);if(typeof BGM!=='undefined'){BGM.cur='';BGM.s=''}};
 const s0=setMusic;setMusic=function(k){const t=T_();if(!started||!S||!TW.on||RD.on||PV.on||!AC||TB.off>t||typeof BGM!=='undefined'&&!BGM.on){off();return s0(k)}
  if(TW.st==='fight'&&TW.f!==TB.f){TB.f=TW.f;TB.ch=1}
  if(!TB.f){if(!TB.nx){TB.on=1;TB.ns=sit(TW.f+1);TB.nx=pick(TB.ns);if(TB.nx)load(TB.nx).catch(()=>{})}return} // 막이 내려와 있는 동안 첫 곡을 받아 둠
  const s=sit(TB.f),on=mNow===TB.k&&TB.bt>0,age=on?AC.currentTime-TB.bt:0,L=TRK[TB.k]||0;let c='';
  if(!TB.on||!TB.k){TB.on=1;c=1}
  else if(!ok(TB.k)&&!on)c=1;                                  // 못 받은 곡은 건너뜀
  else if(s==='b'&&TB.s!=='b')c=2;                             // 우두머리는 바로
  else if(on&&age>=L-.05)c=1;                                  // 곡이 끝남
  else if(on&&TB.ch&&(s!==TB.s?age>=TB.MIN:TB.f!==TB.f0&&age>=TB.FLR))c=1; // 층이 바뀜
  if(c){TB.ch=0;TB.f0=TB.f;const n=TB.nx&&TB.ns===s&&ok(TB.nx)?TB.nx:pick(s);if(!n){TB.off=t+60;off();return s0(k)}go(n,s,c===2||!mNow)}
  // 다음 곡 미리 받기: 다음 층이 우두머리면 우두머리 곡으로
  if(TB.ch&&on&&s===TB.s)TB.ch=0;
  if(on&&age>5){const w=TB.f%5===4&&L-age>14?'b':sit(TB.f)==='b'?(TB.f>50?'h':'n'):s;if(!TB.nx||!ok(TB.nx)||TB.ns!==w){const back=TB.nx&&TB.bag[TB.ns==='h'?(TB.G.e.map(NM).includes(TB.nx)?'e':'n'):TB.ns];if(back&&ok(TB.nx)&&!back.includes(TB.nx))back.unshift(TB.nx);TB.nx=pick(w);TB.ns=w;tidy();if(TB.nx)load(TB.nx).catch(()=>{})}
   if(TB.buf.size>(MEM.lv?1:2))tidy()}
  const m=music.cur;if(m&&m.tb&&t-(TB.vt||0)>.3){TB.vt=t;if(age>1)m.g.gain.setTargetAtTime(TB.lv(),AC.currentTime,.6)}
  mWant=TB.k}
 // 다른 앱에 다녀오면: 나가 있는 동안 곡을 멈춰 두었다가 멈춘 자리부터 이어 틂. 브라우저가 막으면 첫 손길에 켬
 const wake=()=>{if(!AC||document.hidden||AC.state==='closed')return;if(AC.state!=='running')Promise.resolve(AC.resume()).catch(()=>{});TB.sl=0};
 document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden){if(TB.on&&TW.on&&AC.state==='running'){TB.sl=1;Promise.resolve(AC.suspend()).catch(()=>{})}}else if(TB.sl||TB.on)wake()});
 addEventListener('pageshow',()=>{if(TB.sl)wake()});for(const e of['pointerdown','touchend','keydown'])addEventListener(e,()=>{if((TB.on||TB.sl)&&AC&&AC.state!=='running')wake()},{capture:true,passive:true})}
