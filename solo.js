/* 한 계정은 한 곳에서만: 나중에 접속한 쪽이 이어 가고, 먼저 접속해 있던 쪽은 기록을 남기고 끊김
   ① 같은 브라우저의 다른 탭: 탭끼리 바로 알려 먼저 있던 탭이 저장한 뒤 나감 (게스트도 같음)
   ② 다른 기기: 시작할 때 서버 기록에 이번 접속의 표(sid)를 남김. 먼저 있던 쪽은 다음 저장이 거절되어 끊김
   ③ 접속 정보의 ak(계정에서 가장 오래된 캐릭터 번호를 섞은 값)가 같은 사람이 보이면 40초를 기다리지 않고 바로 저장해 확인함
   끊을지는 늘 서버의 답으로만 정하므로, 남이 ak 를 흉내 내도 끊을 수 없음 */
const SOLO={id:cidNew(),busy:0,off:0,ak:'',seen:new Map(),at:0};
{const bc=typeof BroadcastChannel==='function'?new BroadcastChannel('sp_solo'):null,key=()=>ACT.t?'a:'+ACT.u:'g',lim=(p,ms,v)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(v),ms))]);
 globalThis.soloKick=()=>{if(SOLO.off)return;SOLO.off=1;ACT.stop=1;try{sessionStorage.setItem('sp_kick','1');sessionStorage.removeItem('sp_rs')}catch{}started=false;location.reload()};
 // 저장이 거절됐을 때: 내가 보낸 저장의 답만 못 받은 것이면 번호를 맞춰 계속하고, 다른 접속이 남긴 것이면 끊음
 globalThis.soloOld=async()=>{const r=await acApi('load',{t:ACT.t});if(!r.ok||!started)return;const c=r.d&&Array.isArray(r.d.ch)&&r.d.ch.find(q=>q&&q.cid===r.d.cur);if(c&&c.sid===SOLO.id){ACT.ver=r.ver;ACT.again=1;return}soloKick()};
 /* ── 같은 브라우저의 탭 ── */
 let gone=null,here=null;
 if(bc)bc.onmessage=async e=>{const m=e.data;if(!m||typeof m!=='object')return;
  if(m.q==='take'&&m.id!==SOLO.id&&started&&!SOLO.off&&m.k===key()){bc.postMessage({q:'here',to:m.id});save(1);if(ACT.t){for(let i=0;i<20&&ACT.busy;i++)await new Promise(r=>setTimeout(r,100));await lim(acPush(1),4000)}/* 저장소는 다른 탭에 늦게 비치므로 기록을 그대로 넘겨줌 */bc.postMessage({q:'gone',to:m.id,l:JSON.stringify(ROS.l)});soloKick()}
  else if(m.to===SOLO.id){if(m.q==='here'&&here)here(1);if(m.q==='gone'&&gone){try{SOLO.l=rosClean(JSON.parse(m.l))}catch{}gone(1)}}};
 // 시작한 탭은 끝날 때까지 자물쇠를 쥠: 바쁜 탭이라 답이 늦어도, 있는지 없는지는 바로 알 수 있음
 const LK=typeof navigator.locks==='object'&&navigator.locks,lk=k=>'sp_solo_'+k,hold=()=>{if(LK)LK.request(lk(key()),{mode:'shared'},()=>new Promise(()=>{})).catch(()=>{})},held=async()=>{if(!LK)return null;try{return(await LK.query()).held.some(q=>q.name===lk(key()))}catch{return null}};
 const tabs=async()=>{if(!bc)return;const on=await held();if(on===false)return;const h=new Promise(r=>here=r),g=new Promise(r=>gone=r);bc.postMessage({q:'take',id:SOLO.id,k:key()});if(on||await lim(h,1200,0))await lim(g,9000,0)};
 /* ── 시작하기 전에 서버의 최신 기록을 받고 자리를 차지함. 못 시작하면 null ── */
 const newer=()=>{for(const c of SOLO.l||[]){const i=ROS.l.findIndex(q=>q.cid===c.cid);if(i>=0){if(c.t>ROS.l[i].t)ROS.l[i]=c}else if(!ACT.t&&ROS.l.length<LB.mx)ROS.l.push(c)}};
 const claim=async s=>{const nw=s!==local,cid=s.cid;
  if(!ACT.t){newer();if(nw)return s;const q=ROS.l.find(c=>c.cid===cid);if(q&&q!==s){rosPut();return local=q}return s}
  if(ACT.p)await lim(ACT.p,5000);for(let i=0;i<50&&ACT.busy;i++)await new Promise(r=>setTimeout(r,100));
  ACT.busy=1;try{for(let i=0;i<4;i++){const r=await lim(acApi('load',{t:ACT.t}),9000,{e:'net'});if(r.e==='auth'){location.reload();return null}if(!r.ok)return s;
   const old=ROS.l.slice();ACT.ver=r.ver;ACT.stop=0;acTake(r.d);if(!ROS.l.length)ROS.l=old;newer();let q=ROS.l.find(c=>c.cid===cid);if(!q&&nw&&ROS.l.length<LB.mx)ROS.l.push(q=s);
   if(!q){local=ROS.l[0]||null;lbMode(local?'pick':'new');show();toast(nw?'캐릭터를 더 만들 수 없습니다':'다른 곳에서 지운 캐릭터입니다');return null}
   s=q;s.sid=SOLO.id;local=s;rosPut();const w=await lim(acApi('save',{t:ACT.t,ver:ACT.ver,d:acData()}),9000,{e:'net'});if(w.ok){ACT.ver=w.ver;ACT.at=Date.now();return s}if(w.e!=='old')return s}return s}finally{ACT.busy=0;ACT.again=0}};
 const b0=begin;begin=async s=>{if(started||SOLO.busy||!s)return;SOLO.busy=1;const g=$('go'),t=g.lastChild.textContent;g.disabled=true;g.lastChild.textContent='접속하는 중';
  try{await tabs();s=await claim(s)}catch(e){console.warn('solo',e)}finally{SOLO.busy=0;g.disabled=false;g.lastChild.textContent=t}
  if(!s||started)return;s.sid=SOLO.id;hold();return b0(s)};
 /* ── 다른 기기 빨리 알아채기 ── */
 let src='';setInterval(async()=>{if(!started||!S||!room)return;const c=ACT.t?ROS.l.map(q=>q.cid).filter(Boolean).sort()[0]||'':'';if(c===src)return;src=c;let h=null;if(c)try{h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('파천|'+c)))].slice(0,6).map(b=>b.toString(16).padStart(2,'0')).join('')}catch{}SOLO.ak=h||'';room.presence({ak:h}).catch(()=>{})},1500);
 const on0=onPeers;onPeers=ch=>{on0(ch);if(!started||!SOLO.ak||ACT.stop||!ch||!ch.peers)return;const t=Date.now();if(t-SOLO.at<4000)return;for(const p of ch.peers){if(p.sameTab||!p.presence||p.presence.ak!==SOLO.ak)continue;const n=SOLO.seen.get(p.peer)||0;if(n>=3)continue;SOLO.seen.set(p.peer,n+1);if(SOLO.seen.size>50)SOLO.seen.clear();SOLO.at=t;save(1);acPush(1);return}};
 /* ── 끊긴 뒤 첫 화면의 안내 ── */
 let k='';try{k=sessionStorage.getItem('sp_kick');sessionStorage.removeItem('sp_kick')}catch{}
 if(k){const d=document.createElement('div');d.setAttribute('role','alertdialog');d.style.cssText='position:fixed;inset:0;z-index:90;display:grid;place-items:center;padding:18px;background:#04060bcc';d.innerHTML='<div style="width:min(360px,100%);padding:22px 20px 18px;text-align:center;color:#eee7d8;font:600 15px/1.6 var(--go);word-break:keep-all;background:linear-gradient(#22304af8,#0a0e17f8);border:1px solid #ffd878;box-shadow:0 8px 30px #000d"><b style="display:block;margin-bottom:6px;font:900 21px/1.3 var(--se);color:#ffe9b0">접속이 끊어졌습니다</b>다른 곳에서 같은 계정으로 접속해 이곳의 접속을 끊었습니다.<br>이곳에서 다시 시작하시면 그쪽이 끊어집니다.<br><button type="button" class="bt" style="margin-top:14px;min-width:150px">확인</button></div>';d.querySelector('button').onclick=()=>d.remove();document.body.append(d)}}
