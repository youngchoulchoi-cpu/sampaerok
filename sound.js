/* 소리: 녹음 파일 없이 전부 실시간 합성한 오리지널 효과음과 전쟁 음악 */
let AC,AOUT,out,wet,mus,mute=false,NB;try{mute=localStorage.getItem('sp_mute')==='1'}catch{}
function audioOn(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'})}catch{return}
 // 모든 소리가 마지막에 지나는 곳: 여러 소리가 겹쳐도 한계를 넘어 찌그러지지 않게 함
 {const g=AC.createGain(),l=AC.createDynamicsCompressor(),w=AC.createWaveShaper(),c=new Float32Array(4097);g.gain.value=.85;l.threshold.value=-4;l.knee.value=4;l.ratio.value=20;l.attack.value=.002;l.release.value=.12;for(let i=0;i<4097;i++){const x=i/2048-1,a=Math.abs(x);c[i]=Math.sign(x)*(a<.8?a:.8+.17*Math.tanh((a-.8)/.17))}w.curve=c;g.connect(l).connect(w).connect(AC.destination);AOUT=g}
 const cmp=AC.createDynamicsCompressor();cmp.threshold.value=-16;cmp.ratio.value=5;cmp.attack.value=.002;cmp.release.value=.14;out=AC.createGain();out.gain.value=mute?0:.9;out.connect(cmp).connect(AOUT);
 NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const ir=AC.createBuffer(2,AC.sampleRate*2.2,AC.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3.2)}const cv=AC.createConvolver();cv.buffer=ir;wet=AC.createGain();wet.gain.value=.34;wet.connect(cv).connect(out);mus=AC.createGain();mus.gain.value=.55;mus.connect(out);mus.connect(wet);loadSfx()}
const env=(g,t,v,a,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
function tone(f0,f1,d,v,ty='sine',at=0,rv=0,a=.002,to){if(!AC||mute)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(18,f1),t+d);env(g,t,v,a,d);o.connect(g).connect(to||out);if(rv)g.connect(wet);o.start(t);o.stop(t+a+d+.02)}
function nz(f0,f1,d,v,q=1,ty='bandpass',at=0,rv=0,a=.002,to){if(!AC||mute)return;f0=Math.min(f0,20000);f1=Math.min(f1,20000);const t=AC.currentTime+at,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;f.type=ty;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+d);env(g,t,v,a,d);s.connect(f).connect(g).connect(to||out);if(rv)g.connect(wet);s.start(t,Math.random()*1.5);s.stop(t+a+d+.02)}
const metal=(b,v,d,at=0)=>[1,1.483,1.932,2.546,3.27,4.61].forEach((k,i)=>tone(b*k*(1+Math.random()*.012),b*k*.985,d/(1+i*.35),v/(1+i*.8),i%2?'triangle':'square',at,1));
const pluck=(f,v,at=0,d=1.4,to)=>{tone(f,f*.998,d,v,'triangle',at,1,.003,to);tone(f*2.003,f*2,d*.5,v*.45,'sawtooth',at,0,.002,to);nz(f*6,f*3,.03,v*.5,2,'bandpass',at,0,.001,to)};
const SCALE=[0,3,5,7,10];const note=(i,b=220)=>b*Math.pow(2,(SCALE[((i%5)+5)%5]+12*Math.floor(i/5))/12);
let combo=0;
const VOL={m:1,s:1,a:1};try{const v=JSON.parse(localStorage.getItem('sp_vol')||'{}');for(const k in VOL)if(v[k]>=0&&v[k]<=1.5)VOL[k]=+v[k]}catch{}

const SFX={
 swing(h=1){nz(500*h,2600*h,.13,.22,1.4,'bandpass',0,0,.03);nz(3000,900,.12,.08,3,'bandpass',.05)},
 hit(cr,big){ // 살을 파고드는 저음 + 뼈 부서지는 중음 + 칼날 울림
  tone(cr?210:170,cr?34:48,cr?.34:.19,cr?1:.72);nz(cr?2600:1900,260,cr?.2:.11,cr?.75:.5,.7,'lowpass');nz(5200,2400,.05,.35,1.5,'highpass');metal(cr?1240:980+Math.random()*240,cr?.075:.035,cr?.5:.2);if(cr){tone(70,27,.6,.95,'sine',.01,1);nz(900,90,.45,.42,.6,'lowpass',.02,1);tone(1760,2637,.18,.09,'triangle',.03,1);tone(2637,3520,.22,.07,'triangle',.08,1)}},
 kill(n){tone(120,30,.5,1,'sine',0,1);nz(1400,80,.4,.6,.7,'lowpass',0,1);const k=Math.min(14,n);[0,1,2].forEach(i=>pluck(note(k+i*2,330),.16+.012*k,.04+i*.055,.6));if(n%5===0){metal(620+n*8,.1,1.1,.03);tone(55,28,1,1,'sine',.02,1)}},
 hurt(){tone(130,55,.16,.55);nz(1100,240,.13,.38,.9,'lowpass')},
 die(){tone(160,28,1.4,.8,'sawtooth',0,1);nz(700,60,1.2,.5,.8,'lowpass',0,1)},
 fire(p=1){nz(300,2400,.28,.5*p,.8,'bandpass',0,1,.05);tone(90,260,.25,.3*p,'sawtooth',0,0,.04)},
 boom(p=1){tone(140,22,1.1*p,1,'sine',0,1);tone(68,24,1.3*p,.9,'triangle',.02,1);nz(3400,60,.9*p,.95,.5,'lowpass',0,1);nz(6000,900,.12,.6,.6,'highpass');for(let i=0;i<6;i++)nz(rnd(500,2200),200,.09,.22,2,'bandpass',.12+i*rnd(.05,.09),1)},
 bolt(){nz(9000,500,.42,.95,.5,'highpass',0,1);for(let i=0;i<5;i++)nz(rnd(2500,7000),400,.05,.6,1.2,'bandpass',i*.035);tone(62,24,.9,1,'sawtooth',.04,1);tone(1900,120,.13,.3,'square')},
 ice(){for(let i=0;i<9;i++)tone(rnd(1900,4800),rnd(1500,4000),.35,.07,'triangle',i*.035,1);nz(7000,3000,.5,.35,3,'bandpass',0,1);tone(110,40,.5,.6,'sine',.05,1)},
 wind(){nz(400,2600,.7,.5,2.4,'bandpass',0,1,.2);nz(1800,500,.8,.28,3,'bandpass',.2,1,.1);[5,7,9].forEach((n,i)=>pluck(note(n),.1,.1+i*.08,1))},
 heal(){[4,6,8,11].forEach((n,i)=>{tone(note(n),note(n),1,.13,'sine',i*.08,1,.03);tone(note(n)*2,note(n)*2,.7,.05,'triangle',i*.08+.02,1,.02)})},
 roar(){tone(95,58,1.1,.6,'sawtooth',0,1,.12);tone(143,84,1,.35,'square',.02,1,.12);nz(420,180,1.1,.7,2,'bandpass',0,1,.1);SFX.gong(.7)},
 arrow(){tone(620,130,.09,.35,'triangle');nz(1200,5200,.16,.3,2.4,'bandpass',.02,0,.01)},
 gong(v=1){[1,1.41,1.98,2.63,3.44,4.9].forEach((k,i)=>tone(96*k,95*k,3.2/(1+i*.4),.3*v/(1+i*.6),'sine',0,1,.01));nz(700,250,.8,.2*v,1,'bandpass',0,1,.02)},
 level(){SFX.gong(.8);[0,2,4,5,7,9,10].forEach((n,i)=>pluck(note(n+3),.2,.1+i*.07,1.4));tone(60,30,1,.8,'sine',0,1)},
 horn(){[110,165,220].forEach((f,i)=>{tone(f*.94,f,1.7,.24,'sawtooth',i*.02,1,.22);tone(f,f,1.7,.16,'square',i*.02,1,.25)});drum(0,1);drum(.4,.7);drum(.6,1)},
 coin(){tone(1568,1568,.08,.1,'square');tone(2349,2349,.22,.1,'square',.06,1)},
 equip(){metal(1500,.06,.35);nz(2600,900,.09,.3,1.5);tone(190,90,.12,.4,'triangle',.03)},
 item(r){[0,2,4,6,8].slice(0,2+r).forEach((n,i)=>pluck(note(n+r*2+3),.15,i*.06,.8));if(r>2)SFX.gong(.6)},
 combo(){metal(1900,.07,.5);tone(180,40,.4,.9,'sine',0,1);[7,9,12].forEach((n,i)=>pluck(note(n,330),.16,i*.04,.6))},charge(){tone(70,420,.75,.4,'sawtooth',0,1,.3);nz(300,5200,.8,.35,2,'bandpass',0,1,.4)},ult(){SFX.gong(1.3);tone(50,28,1.6,1,'sine',0,1);tone(110,440,.9,.35,'sawtooth',0,1,.4);nz(200,7000,.9,.4,1.5,'bandpass',0,1,.5)},dodge(){nz(900,3600,.2,.35,1.3,'bandpass',0,0,.04)},hole(){tone(220,26,1.9,.8,'sawtooth',0,1,.5);nz(4000,120,1.8,.5,1.5,'bandpass',0,1,.6)},warn(){tone(740,740,.12,.14,'square',0,1);tone(740,740,.12,.14,'square',.2,1)},up(ok){if(ok){metal(880,.09,.9);[3,5,7,10].forEach((n,i)=>pluck(note(n),.18,i*.06,1))}else{tone(300,70,.5,.35,'sawtooth',0,1);metal(300,.06,.4)}},
 step(){nz(500,160,.05,.055,1,'lowpass')},ui(){tone(900,1300,.05,.06,'triangle')}};
function drum(at,v,to){tone(96,41,.38,v*.85,'sine',at,1,.002,to);nz(900,120,.07,v*.35,.8,'lowpass',at,0,.001,to)}
const tick2=(at,v)=>nz(3800,2600,.035,v*.16,2,'bandpass',at,0,.001,mus);
// 직접 작곡한 음악: 나라마다 본성·사냥 곡이 다르고, 전투가 붙으면 직업별 연주가 같은 박자로 겹쳐짐
const TRK=/*TRK*/{"t_k":64.0,"t_c":61.276599,"t_j":61.538458,"h_k":64.0,"h_c":66.206893,"h_j":61.714286,"hx_k":60.759501,"hy_k":60.759501,"hx_c":64.0,"hy_c":64.0,"hx_j":59.259252,"hy_j":59.259252,"war":60.0,"title":67.5,"boss":58.181814,"s_k0":16.0,"s_k1":16.0,"s_k2":16.0,"s_c0":16.551723,"s_c1":16.551723,"s_c2":16.551723,"s_j0":20.571429,"s_j1":20.571429,"s_j2":20.571429},MB=new Map();let mE1,mE2,heat=0,mNow='',mLP,mWant='t_k',mTm=0,DKG=null;
async function track(k){if(MB.has(k)){const b=MB.get(k);MB.delete(k);MB.set(k,b);return b}const b=await AC.decodeAudioData(await(await FGET(k+'.mp3')).arrayBuffer());MB.set(k,b);if(MB.size>(MEM.lv?1:2))MB.delete(MB.keys().next().value);return b}
const mNat=()=>typeof S!=='undefined'&&S?S.nat:typeof pn!=='undefined'?pn:'k';
// 사냥 곡: 새 곡 두 바퀴, 예전 곡 한 바퀴를 번갈아 틂. 폭주 중에는 새 곡
let hsT=0,hsL=0;function huntSong(){const t=performance.now()/1000;if(t-hsL<2)hsT+=t-hsL;hsL=t;return hsT%390<124||typeof FV!=='undefined'&&FV.t>now?'hx_':'h_'}
function setMusic(k){const n=mNat();if(typeof started!=='undefined'&&!started){mWant='title';return}mWant=k==='town'?'t_'+n:k==='hunt'?huntSong()+n:(RD.on||BS.some(b=>!b.dead&&Math.hypot(b.x-P.x,b.z-P.z)<28))?'boss':'war'}
function mPlay(b,L,at,g0){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.loop=true;s.loopStart=.3;s.loopEnd=.3+L;s.connect(g).connect(mLP);g.gain.setValueAtTime(.0001,at);if(g0)g.gain.linearRampToValueAtTime(g0,at+1.2);s.start(at,.5);return{s,g}}
const mStop=o=>{const t=AC.currentTime;o.g.gain.cancelScheduledValues(t);o.g.gain.setTargetAtTime(0,t,.45);o.s.stop(t+2.6)};
function music(){heat=Math.max(0,heat-.0022);if(!AC)return;if(!mLP){mLP=AC.createBiquadFilter();mLP.type='lowpass';mLP.frequency.value=18000;mus.disconnect();DKG=AC.createGain();DKG.gain.value=1;mus.connect(DKG).connect(out);
  // 전투 중에는 배경음의 타격음 자리(저음·중고음)를 비워 효과음이 앞에 들리게 함
  mE1=AC.createBiquadFilter();mE1.type='lowshelf';mE1.frequency.value=150;mE2=AC.createBiquadFilter();mE2.type='peaking';mE2.frequency.value=2400;mE2.Q.value=.6;mLP.connect(mE1).connect(mE2).connect(mus)}
 const t=AC.currentTime,c=music.cur;if(t-mTm>.25){mTm=t;/* 공성전·난전의 관현악은 싸우는 동안에도 또렷하게 */const gd_=/_(sg|el|bo|ra)\d$/.test(mNow),calm=(mNow[0]==='h'||mNow[0]==='b'&&mNow[1]==='_')&&heat<.2;mus.gain.setTargetAtTime(document.hidden?0:VOL.m*(mNow==='title'?.8:mNow[0]==='t'?.55:calm?.78:.88)*(heat>.3?(gd_?1.7:.5):1),t,heat>.3?.12:calm?1.2:.5);if(mE1){const q=heat>.3?(gd_?.15:1):0;mE1.gain.setTargetAtTime(-5*q,t,q?.12:.8);mE2.gain.setTargetAtTime(-7*q,t,q?.12:.8)}if(c&&c.st)c.st.g.gain.setTargetAtTime(heat>.3?.8:.0001,t,heat>.3?.35:1.8)}
 if(TRK[mWant]&&mWant!==mNow&&!music.b){music.b=1;const k=mWant,sk=k[0]==='h'&&S?(k[1]==='x'?'hy_'+k[3]:'s_'+k[2]+S.cls):null;Promise.all([track(k),sk&&TRK[sk]?track(sk).catch(()=>null):null]).then(([b,sb])=>{const at=AC.currentTime+.06,n=mPlay(b,TRK[k],at,1);if(sb)n.st=mPlay(sb,TRK[sk],at,0);if(c){mStop(c);c.st&&mStop(c.st)}music.cur=n;mNow=k}).catch(()=>{}).then(()=>{setTimeout(()=>music.b=0,1200)})}}

/* 긴 소리 묶음을 가볍게: 한 줄(모노) 32kHz로 바꿔 메모리를 3분의 1로 */
const audLite=async b=>{try{const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!O||b.sampleRate<=32000&&b.numberOfChannels===1)return b;const o=new O(1,Math.ceil(b.duration*32000),32000),s=o.createBufferSource();s.buffer=b;s.connect(o.destination);s.start();return await o.startRendering()}catch{return b}};
