/* 자리 배치기: 잠깐 뜨는 표시(연속 처치, 알림, 전리품, 지역 이름 …)가 단추나 다른 표시를 가리지 않게, 뜰 때마다 화면을 재서 가장 가까운 빈자리로 옮김.
   새 단추나 새 표시를 넣어도 여기서 알아서 피하므로 화면 크기마다 자리를 숫자로 적지 않아도 됨. 새로 뜨는 표시는 F 에 이름만 더함 (앞에 있을수록 제자리를 지킴) */
const DOCK={on:1,F:['boss','evt','twb','txb','rgn','toast','combo','cpf','loot','fla','fvt','stk','txr','txl'],
 // 가리면 안 되는 것. 단추는 이름을 적지 않아도 모두 들어감
 O:'#hud button,#me,#mini,#stick,#net,#war,#rinfo,#twi,#gsq,#sgh,#pty,#bfs>*,#view,#exp,#cht form,#cht .tb'};
{const M=Math,G=5,vis=e=>{if(!e||e.hidden||!e.isConnected)return null;const c=getComputedStyle(e);if(c.visibility==='hidden'||c.display==='none'||+c.opacity<.04)return null;const r=e.getBoundingClientRect();return r.width>3&&r.height>3?r:null};
 // 표시의 본디 자리(옮긴 만큼을 뺀 것). 화면 가득한 틀은 안에 든 것만 잼
 const box=e=>{let r=vis(e);if(!r)return null;const d=[0,0],kids=[...e.children].map(vis).filter(Boolean);let l=r.left,t=r.top,R_=r.right,b=r.bottom;if(r.width>innerWidth*.86){if(!kids.length)return null;l=M.min(...kids.map(q=>q.left));R_=M.max(...kids.map(q=>q.right));t=M.min(...kids.map(q=>q.top));b=M.max(...kids.map(q=>q.bottom))}else{const w=e.offsetWidth||r.width,h=e.offsetHeight||r.height,cx=(l+R_)/2,cy=(t+b)/2;if(w>r.width){l=cx-w/2;R_=cx+w/2}if(h>r.height){t=cy-h/2;b=cy+h/2}for(const q of kids)if(getComputedStyle(e).overflow==='visible'){l=M.min(l,q.left);R_=M.max(R_,q.right);t=M.min(t,q.top);b=M.max(b,q.bottom)}}return[l-d[0],t-d[1],R_-d[0],b-d[1]]};
 const hit=(a,x,y,o)=>a[0]+x<o[2]+G&&a[2]+x>o[0]-G&&a[1]+y<o[3]+G&&a[3]+y>o[1]-G,over=(a,x,y,o)=>M.max(0,M.min(a[2]+x,o[2])-M.max(a[0]+x,o[0]))*M.max(0,M.min(a[3]+y,o[3])-M.max(a[1]+y,o[1]));
 const put=(e,x,y,z)=>{e.dk=[x,y,z];e.style.translate=x||y?`${x}px ${y}px`:'';e.style.scale=z<1?String(z):''};
 const run=()=>{if(!DOCK.on||!started||document.hidden)return;const hud_=$('hud');if(!hud_||hud_.hidden)return;const L=[];for(const id of DOCK.F){const e=$(id);if(e&&e.dk&&(e.style.translate||e.style.scale)){e.style.translate='';e.style.scale=''}}for(const id of DOCK.F){const e=$(id),b=e&&box(e);if(b)L.push([e,b,id]);else if(e&&e.dk&&(e.dk[0]||e.dk[1])){/* 숨은 동안은 그대로 두었다가 다시 뜰 때 새로 잼 */}}if(!L.length)return;
  const W=innerWidth,H=innerHeight,O=[],own=new Set(L.map(q=>q[0]));for(const e of document.querySelectorAll(DOCK.O)){let p=e,in_=0;while(p&&p!==hud_){if(own.has(p)){in_=1;break}p=p.parentElement}if(in_)continue;const r=vis(e);if(r)O.push([r.left,r.top,r.right,r.bottom,/^(me|war|net|quest|rinfo|qre|gsq)$/.test(e.id)?1:0])}
  for(const[e,a0,id]of L){const cx=(a0[0]+a0[2])/2,cy=(a0[1]+a0[3])/2,w0=a0[2]-a0[0],h0=a0[3]-a0[1],fr=e.getBoundingClientRect(),ox=(fr.left+fr.right)/2,oy=(fr.top+fr.bottom)/2,C=[W*.5-46,H*.42,W*.5+46,H*.68];let R_=null;
   for(const z of[1,.86,.74,.64]){// 줄이면 틀의 가운데를 중심으로 작아짐
    const mx=ox+(cx-ox)*z,my=oy+(cy-oy)*z,a=[mx-w0*z/2,my-h0*z/2,mx+w0*z/2,my+h0*z/2],lim=(x,y)=>a[0]+x>=3&&a[2]+x<=W-3&&a[1]+y>=2&&a[3]+y<=H-18;
    const cost=(x,y)=>{let s=M.hypot(x,y*.8);for(const o of O)if(hit(a,x,y,o))s+=o[4]&&id==='toast'?160+over(a,x,y,o)*.02:4000+over(a,x,y,o)*3;if(id!=='toast'&&id!=='boss')s+=over(a,x,y,C)*.04;return s};let bx=0,by=0,bs=cost(0,0)+(lim(0,0)?0:300);
    if(bs>=1){const X0=3-a[0],X1=W-3-a[2],Y0=2-a[1],Y1=H-18-a[3],sx=M.max(8,(X1-X0)/60),sy=M.max(6,(Y1-Y0)/90);for(let y=Y0;y<=Y1;y+=sy)for(let x=X0;x<=X1;x+=sx){if(M.hypot(x,y*.8)>=bs)continue;const s=cost(x,y);if(s<bs){bs=s;bx=M.round(x);by=M.round(y)}}
     // 아까 자리도 아직 비어 있으면 흔들지 않음
     const d=e.dk;if(d&&d[2]===z&&(d[0]||d[1])&&lim(d[0],d[1])){const s=cost(d[0],d[1]);if(s<bs+36){bs=s;bx=d[0];by=d[1]}}}
    if(!R_||bs<R_[0]-300)R_=[bs,bx,by,z,a];if(bs<4000)break}// 알림 띠는 2초면 사라지므로, 정 자리가 없으면 누르지 않는 글자 위에는 잠깐 겹쳐도 됨
   const[,bx,by,z,a]=R_;put(e,bx,by,z);O.push([a[0]+bx,a[1]+by,a[2]+bx,a[3]+by])}};
 DOCK.run=run;DOCK.box=box;
 // 뜨는 순간 바로(그려지기 전에) 자리를 잡고, 바뀌는 단추는 0.3초마다 다시 봄
 let q=0;const now_=()=>{if(q)return;q=1;queueMicrotask(()=>{q=0;run()})},seen=new WeakSet(),mo=new MutationObserver(l=>{for(const m of l)if(m.attributeName!=='style'){now_();return}}),watch=()=>{for(const id of DOCK.F){const e=$(id);if(e&&!seen.has(e)){seen.add(e);mo.observe(e,{attributes:true,attributeFilter:['class','hidden'],childList:true,characterData:true,subtree:id!=='boss'})}}};
 watch();setInterval(()=>{watch();run()},300);addEventListener('resize',()=>setTimeout(run,60));new MutationObserver(l=>{for(const m of l)if(m.addedNodes.length){watch();now_();return}}).observe($('hud'),{childList:true})}
/* 숫자가 길어져 칸을 넘치면 글자를 그 칸에 맞게 줄임 (가방·캐릭터 창의 능력치) */
{const fitN=()=>{for(const b of document.querySelectorAll('#bd .st b,#bd #wnum b')){if(b.dataset.t===b.textContent+innerWidth)continue;b.style.fontSize='';b.style.whiteSpace='nowrap';const p=b.parentElement;if(!p||!p.clientWidth)continue;b.style.display='inline-block';const w=p.clientWidth-parseFloat(getComputedStyle(p).paddingLeft)-parseFloat(getComputedStyle(p).paddingRight)-2,r=b.offsetWidth;b.style.display='';if(r>w&&w>10)b.style.fontSize=Math.max(9.5,parseFloat(getComputedStyle(b).fontSize)*w/r).toFixed(1)+'px';b.dataset.t=b.textContent+innerWidth}};const o0=open;open=w=>{const r=o0(w);if(w==='bag'||w==='char')fitN();return r};for(const k in o0)if(!(k in open))open[k]=o0[k]}
