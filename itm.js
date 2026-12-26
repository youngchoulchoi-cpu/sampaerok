/* 아이템 그림: 미리 구워 둔 모음 그림(it_*.webp)을 잘라 씀
   장갑·신발·허리띠·목걸이·귀걸이·반지·호패·망토 = 구운 그림, 무기·갑옷·투구 = 실제 입는 모형을 한 번만 찍어 새 바탕에 얹음
   받지 못하면 예전 방식(실행 중에 찍기)으로 대신 그리고, 나중에 받아지면 바꿔 끼움 */
const ITM={on:true,at:{},n:0,ms:0};
{const N=160,CN=128,BK=new Set('gblnerck'),A=ITM.at,FB=new Map(),M=Math,cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
/* ── 받기: 필요한 자리만, 실패하면 간격을 두고 다시 ── */
const load=n=>{const a=A[n]||(A[n]={n,ok:0,f:0,t:0});if(a.ok)return Promise.resolve(a);if(a.p)return a.p;if(performance.now()<a.t)return Promise.resolve(null);
 return a.p=(async()=>{try{const r=await fetch(n+'.webp'+(a.f?'?r='+a.f:''));if(!r.ok)throw Error(r.status);const b=await r.blob();let m;try{m=await createImageBitmap(b)}catch{m=await new Promise((s,j)=>{const q=new Image(),u=URL.createObjectURL(b);q.onload=()=>{URL.revokeObjectURL(u);s(q)};q.onerror=j;q.src=u})}a.m=m;a.ok=1;if(n==='it_cell')cells(m);else heal(n);return a}
  catch(e){a.f++;const w=M.min(120,8*a.f)*1000;a.t=performance.now()+w;if(a.f<9)setTimeout(()=>{a.t=0;load(n)},w);return null}finally{a.p=null}})()};
ITM.load=load;
// 예전 방식으로 대신 그렸던 그림을 새 그림으로 바꿈
const heal=n=>{for(const[k,i]of FB){if('it_'+i.s!==n)continue;FB.delete(k);delete icons[k];icon(i)}};
/* ── 전설: 회색 그림 + 재질 표시 → 세트 색 다섯 가지로 물들임. 밝은 곳은 희게, 어두운 곳은 바탕색으로 ── */
const rgb=c=>{c=new T.Color(c);return[c.r,c.g,c.b]},mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),mul=(a,k)=>a.map(v=>v*k),WH=[1,1,1],
ramp=st=>{const o=new Float32Array(768);for(let l=0;l<256;l++){const x=l/255;let i=0;while(i<st.length-2&&x>st[i+1][0])i++;const[a,p]=st[i],[b,q]=st[i+1],k=M.min(1,M.max(0,(x-a)/(b-a)));for(let j=0;j<3;j++)o[l*3+j]=M.min(255,255*(p[j]+(q[j]-p[j])*k))}return o};
const LU=new Map(),lut=th=>{let u=LU.get(th);if(u)return u;const q=LG.tcOf?LG.tcOf(th):{m:0xc98a22,t:0xf6cd74,d:0x97180a,s:0xc41c10,g:0xff9a30},m=rgb(q.m),t=rgb(q.t),d=rgb(q.d),s=rgb(q.s),g=rgb(q.g),lo=(c,k)=>mix(mul(c,k),mul(d,.5),.35);
 u=[ramp([[0,lo(m,.05)],[.28,lo(m,.42)],[.68,m],[.88,mix(m,WH,.45)],[1,mix(m,WH,.95)]]),ramp([[0,lo(t,.06)],[.28,lo(t,.45)],[.7,t],[.9,mix(t,WH,.5)],[1,WH]]),ramp([[0,mul(g,.12)],[.3,mul(g,.5)],[.58,g],[.8,mix(g,WH,.5)],[1,WH]]),ramp([[0,mul(s,.1)],[.3,mul(s,.52)],[.58,s],[.85,mix(s,WH,.42)],[1,mix(s,WH,.85)]]),ramp([[0,mul(d,.25)],[.24,d],[.42,mix(d,s,.35)],[.7,mix(mix(d,s,.4),WH,.4)],[1,mix(d,WH,.9)]])];LU.set(th,u);return u};
const TN=new Map(),tint=(s,v,th)=>{const k=s+v+','+th;let c=TN.get(k);if(c)return c;const m=A['it_'+s].m,[c1,x1]=cv(N);x1.drawImage(m,v*N,4*N,N,N,0,0,N,N);const[,x2]=cv(N);x2.drawImage(m,v*N,5*N,N,N,0,0,N,N);const I=x1.getImageData(0,0,N,N),D=I.data,K=x2.getImageData(0,0,N,N).data,[a,b,g,h,e]=lut(th);
 for(let i=0;i<D.length;i+=4){if(D[i+3]<2)continue;const l=D[i]*3,r=K[i]/255,q=K[i+1]/255,z=K[i+2]/255,cl=M.min(r,z),wm=r-cl,wg=z-cl,wd=M.max(0,1-r-q-z+cl),w=1/(cl+wm+wg+q+wd);for(let j=0;j<3;j++)D[i+j]=(a[l+j]*wm+b[l+j]*q+g[l+j]*wg+h[l+j]*cl+e[l+j]*wd)*w}
 x1.putImageData(I,0,0);const G=th>>5;if(G){ // 신화는 무지갯빛, 천명은 흰 금빛이 겉에 감돎
  const[c3,x3]=cv(N);x3.drawImage(c1,0,0);const q=x1.createLinearGradient(0,0,N,N);(G>1?['#ffe9a0','#ffb21e','#fff6d8','#ff9a10','#ffe9a0']:['#ff3aa8','#ffc21a','#2affa8','#2a90ff','#b04aff']).forEach((c,i)=>q.addColorStop(i/4,c));x1.globalCompositeOperation='overlay';x1.globalAlpha=G>1?.42:.5;x1.fillStyle=q;x1.fillRect(0,0,N,N);x1.globalAlpha=1;x1.globalCompositeOperation='destination-in';x1.drawImage(c3,0,0);x1.globalCompositeOperation='source-over'}
 TN.set(k,c1);if(TN.size>50)TN.delete(TN.keys().next().value);return c1};
const art=(i,th)=>{if(i.r===4)return tint(i.s,(i.v||0)%5,th);const[c,x]=cv(N);x.drawImage(A['it_'+i.s].m,((i.v||0)%5)*N,M.max(0,i.r)*N,N,N,0,0,N,N);return c};
/* ── 무기·갑옷·투구: 같은 물건은 한 번만 찍어 아이콘과 큰 그림이 나눠 씀 ── */
const SH=new Map(),sb0=shotBig,
shoot=(o,set,sl)=>{const s=M.min(220,W,H),L=iS.children;let bk=null;if(L.length>1&&L[0].isLight&&L[1].isLight){bk=[0,1].map(i=>[L[i].position.clone(),L[i].intensity,L[i].color.getHex()]);L[0].position.set(-2.4,3.4,3.6);L[0].intensity=2.9;L[0].color.set(0xfff0d6);L[1].position.set(3.4,1.8,-2.6);L[1].intensity=3.4;L[1].color.set(0x8fb8ff)}
 let c;const wd=sl==='a'||sl==='h'?C_=>{set(C_);C_.fov*=1.3}:set;try{c=sb0(o,wd,s)}finally{if(bk)bk.forEach((b,i)=>{L[i].position.copy(b[0]);L[i].intensity=b[1];L[i].color.set(b[2])})}
 // 빈 곳을 잘라 내고 칸에 꽉 차게 가운데로
 if(sl==='a'){const x=c.getContext('2d'),n=c.width,q=x.createLinearGradient(0,n*.684,0,n*.738);q.addColorStop(0,'#0000');q.addColorStop(1,'#000');x.save();x.globalCompositeOperation='destination-out';x.fillStyle=q;x.fillRect(0,n*.684,n,n*.32);x.restore()} // 갑옷: 발목 쪽에 따로 뜬 조각은 잘라 냄
 const n=c.width,D=c.getContext('2d').getImageData(0,0,n,n).data;let a=n,b=n,e=0,f=0;for(let y=0;y<n;y+=2)for(let x=0;x<n;x+=2)if(D[(y*n+x)*4+3]>36){if(x<a)a=x;if(x>e)e=x;if(y<b)b=y;if(y>f)f=y}
 if(e-a<n*.1||f-b<n*.1)return[c,0];a=M.max(0,a-3);b=M.max(0,b-3);e=M.min(n,e+4);f=M.min(n,f+4);const w=e-a,h=f-b,z=200/M.max(w,h),[r,x]=cv(208);x.imageSmoothingQuality='high';x.drawImage(c,a,b,w,h,104-w*z/2,104-h*z/2,w*z,h*z);return[r,1]};
const io0=iconObj;iconObj=async(i,n=S.nat,c=S.cls)=>{if(!ITM.on)return io0(i,n,c);if(BK.has(i.s))load('it_'+i.s);await load('it_cell');const k=ikey(i,n,c);if(BK.has(i.s)){if(await load('it_'+i.s))return[{itm:i,k},()=>{}];FB.set(k,{...i});return io0(i,n,c)}
 if(SH.has(k))return[{itm:i,k,c:SH.get(k)},()=>{}];const r=await io0(i,n,c);if(r[0]&&r[0].userData)Object.assign(r[0].userData,{ik:k,is:i.s});return r};
const pic=(o,set,th)=>{if(o.itm)return o.c||art(o.itm,th===undefined?LG.t(o.itm):th);const k=o.userData&&o.userData.ik,[c,ok]=shoot(o,set,o.userData&&o.userData.is);ITM.n++;if(k&&ok){SH.set(k,c);if(SH.size>48)SH.delete(SH.keys().next().value)}return c};
/* ── 바탕판: 희귀도 7단계, 전설은 세트 색으로 물들임 ── */
const PN=new Map(),panel=(r,th)=>{const g=r===4?th>>5:0,k=r<4?r:4+g,key=r<4?r:'L'+th;let c=PN.get(key);if(c)return c;let x;[c,x]=cv(CN);const a=A.it_cell;if(!a||!a.ok){const q=IBG[M.min(4,r)],b=r===4&&LG.tcOf?LG.tcOf(th).b||q:q,G=x.createRadialGradient(64,58,4,64,64,92);G.addColorStop(0,b[0]);G.addColorStop(.42,b[1]);G.addColorStop(1,b[2]);x.fillStyle=G;x.fillRect(0,0,CN,CN);return c}
 x.drawImage(a.m,k*CN,CN,CN,CN,0,0,CN,CN);if(r===4){const b=LG.tcOf?LG.tcOf(th).b:IBG[4],[p,q,z]=b.map(rgb),R_=ramp([[0,mul(z,.6)],[.3,mix(z,q,.4)],[.55,mul(q,.8)],[.78,mix(q,p,.3)],[1,mix(q,p,.85)]]),I=x.getImageData(0,0,CN,CN),D=I.data;for(let i=0;i<D.length;i+=4){const l=D[i]*3;D[i]=R_[l];D[i+1]=R_[l+1];D[i+2]=R_[l+2]}x.putImageData(I,0,0);
  if(g===1){const G=x.createConicGradient?x.createConicGradient(.6,64,64):null;if(G){['#ff6ec4','#ffd86a','#7dffcf','#6ab8ff','#c98aff','#ff6ec4'].forEach((c,i)=>G.addColorStop(i/5,c));x.globalCompositeOperation='overlay';x.globalAlpha=.8;x.fillStyle=G;x.fillRect(0,0,CN,CN);x.globalAlpha=1}}
  if(g===2){const G=x.createRadialGradient(64,60,2,64,64,88);G.addColorStop(0,'#fffbe0');G.addColorStop(.4,'#ffd25a99');G.addColorStop(1,'#ffb02a22');x.globalCompositeOperation='soft-light';x.fillStyle=G;x.fillRect(0,0,CN,CN);x.fillRect(0,0,CN,CN)}}
 x.globalCompositeOperation='source-over';PN.set(key,c);if(PN.size>40)PN.delete(PN.keys().next().value);return c};
const star=(x,X,Y,s,c)=>{x.save();x.globalCompositeOperation='lighter';x.translate(X,Y);const q=x.createRadialGradient(0,0,0,0,0,s);q.addColorStop(0,'#fff');q.addColorStop(.25,c);q.addColorStop(1,'#0000');x.fillStyle=q;x.beginPath();for(let i=0;i<8;i++){const k=i%2?s*.12:s;x.lineTo(M.cos(i*.7854)*k,M.sin(i*.7854)*k)}x.fill();x.restore()};
const GL=['#d8dce4','#7dff9a','#6cc4ff','#d08aff','#ffd070'];
iconArt=(o,set,r,en=0,th=0)=>{const t0=performance.now(),p=pic(o,set,th),[c,x]=cv(N),C=N/2,g=r===4?th>>5:0,w=o.itm?!o.c:0,col=r===4&&LG.tcOf?'#'+new T.Color(LG.tcOf(th).g).getHexString():GL[r],ct=N*.14;
 // 네 귀를 접은 판: 칸 테두리의 모서리 장식이 가려지지 않게
 x.beginPath();for(const[a,b]of[[ct,0],[N-ct,0],[N,ct],[N,N-ct],[N-ct,N],[ct,N],[0,N-ct],[0,ct]])x.lineTo(a,b);x.closePath();x.clip();x.imageSmoothingQuality='high';x.drawImage(panel(r,th),0,0,N,N);
 x.fillStyle='#04060c'+['20','28','2c','40','2e'][r];x.fillRect(0,0,N,N);
 // 물건 뒤의 빛
 let G=x.createRadialGradient(C,C,2,C,C,N*.52);G.addColorStop(0,col+['28','34','3c','40','24'][r]);G.addColorStop(1,col+'00');x.globalCompositeOperation='lighter';x.fillStyle=G;x.fillRect(0,0,N,N);
 if(g){const n=g>1?22:14;for(let i=0;i<n;i++){const a=i/n*6.283+.1,l=N*(i%2?.66:.5),q=x.createLinearGradient(C,C,C+M.cos(a)*l,C+M.sin(a)*l);q.addColorStop(.2,(g>1?'#fff0b0':['#ff9ad8','#ffe08a','#8affd8','#8ac4ff'][i%4])+(g>1?'5a':'48'));q.addColorStop(1,'#0000');x.fillStyle=q;x.beginPath();x.moveTo(C,C);x.lineTo(C+M.cos(a-.05)*l,C+M.sin(a-.05)*l);x.lineTo(C+M.cos(a+.05)*l,C+M.sin(a+.05)*l);x.fill()}}
 x.globalCompositeOperation='source-over';G=x.createRadialGradient(C,C,N*.2,C,C,N*.72);G.addColorStop(0,'#0000');G.addColorStop(1,'#000b');x.fillStyle=G;x.fillRect(0,0,N,N);
 // 그림자 → 등급 빛 → 물건
 const m=w?5:7,d=()=>x.drawImage(p,m,m,N-m*2,N-m*2),t=typeof TIER==='function'?TIER(en):0,hc=t?'#'+new T.Color(ENC(en)).getHexString():col;x.shadowColor='#000';x.shadowBlur=5;d();x.shadowColor='#000d';x.shadowBlur=9;x.shadowOffsetX=3;x.shadowOffsetY=6;d();x.shadowOffsetX=x.shadowOffsetY=0;
 if(r>1||t){x.shadowColor=hc;x.shadowBlur=[0,5,7,11,13][r]+t*4+g*3;d();if(r>3||t>2)d()}x.shadowColor='#0000';x.shadowBlur=0;d();
 if(r>2)star(x,N*.76,N*.22,N*(.06+.02*r),col);if(r>3){star(x,N*.2,N*.7,N*.1,col);star(x,N*.34,N*.17,N*.07,'#fff')}if(g){star(x,N*.84,N*.62,N*.12,g>1?'#fff0a0':'#8af0ff');star(x,N*.15,N*.33,N*.12,g>1?'#ffe070':'#ff9ae0');g>1&&star(x,C,N*.1,N*.15,'#fff6c0')}
 G=x.createLinearGradient(0,0,0,N*.42);G.addColorStop(0,'#ffffff26');G.addColorStop(1,'#ffffff00');x.fillStyle=G;x.fillRect(0,0,N,N*.42);ITM.ms+=performance.now()-t0;return c};
{const big=(o,set,n)=>{const p=pic(o,set);return p};globalThis.shotBig=(o,set,n=240)=>ITM.on?big(o,set,n):sb0(o,set,n)}
/* ── 가방을 열면 바로 보이게: 받아 둔 그림은 그 자리에서 잘라 줌 (한 번에 오래 붙잡지 않게 시간 한도) ── */
{let w0=0,u=0,on=0;const ic0=icon,BQ=new Map(),mk=(k,i)=>icons[k]=iconArt({itm:i,k},null,i.r,i.e||0,LG.t(i)).toDataURL('image/webp',.9),
 // 밀린 것은 모형 찍기 줄과 따로, 짧게 끊어서 처리. 싸우는 중에는 천천히
 pump=async()=>{on=1;try{while(BQ.size){const t=performance.now();do{const e=BQ.entries().next().value;if(!e)break;const[k,[i,n,c]]=e;BQ.delete(k);if(icons[k])continue;await load('it_cell');if(!await load('it_'+i.s)){FB.set(k,i);ic0(i,n,c);continue}
   try{if(typeof TRB!=='undefined')icons[k]=await TRB.url(iconArt({itm:i,k},null,i.r,i.e||0,LG.t(i)));else mk(k,i);document.querySelectorAll(`img[data-i="${k}"]`).forEach(e=>{e.src=icons[k];e.style.opacity=1})}catch{icons[k]=' '}}while(performance.now()-t<(sheet?12:6));await new Promise(r=>setTimeout(r,started&&!sheet?180:24))}}finally{on=0}};
 icon=(i,n=S.nat,c=S.cls)=>{const k=ikey(i,n,c);if(icons[k])return icons[k];if(!ITM.on||!BK.has(i.s))return ic0(i,n,c);load('it_cell');load('it_'+i.s);const a=A['it_'+i.s],t=performance.now();if(t-w0>60){w0=t;u=0}
  if(a.ok&&A.it_cell.ok&&u<16){const r=mk(k,i);u+=performance.now()-t;return r}if(!FB.has(k)&&!BQ.has(k)){BQ.set(k,[{...i},n,c]);if(!on)pump()}return''}}
/* ── 칸 테두리와 보상 카드 뒤 무늬 ── */
const cells=m=>{const st=document.documentElement.style;document.documentElement.classList.add('itm');const put=(c,...v)=>c.toBlob(b=>{if(!b)return;const u=URL.createObjectURL(b);for(const n of v)st.setProperty(n,`url(${u})`)},'image/webp',.92);PN.clear();
 for(let k=0;k<7;k++){const[c,x]=cv(CN);x.drawImage(m,k*CN,0,CN,CN,0,0,CN,CN);put(c,k<5?'--r'+k:'--lg'+(k-4));if(k<5)put(panel(k,0),'--ip'+k);if(!k){x.globalCompositeOperation='source-atop';x.fillStyle='#05070dc8';x.fillRect(CN*.1,CN*.1,CN*.8,CN*.8);x.fillStyle='#05070d66';x.fillRect(0,0,CN,CN);put(c,'--rx')}}
 // 판 없이 먼저 그려진 아이콘은 새 판으로 다시
 for(const k in icons)if(/^[gblnerck],/.test(k))delete icons[k]};
const s=document.createElement('style');s.textContent=`.sl.g1 img{inset:9%;width:82%;height:82%}.sl.g2 img{inset:10.5%;width:79%;height:79%}
.sl.r3{box-shadow:0 0 7px #a44cff66}.sl.r4:not(.g1):not(.g2){box-shadow:0 0 9px #ff9a3080}.sl.g1{box-shadow:0 0 11px #ff7ad0aa,0 0 4px #7ae8ff}.sl.g2{box-shadow:0 0 15px #ffd24ae0,0 0 5px #fff}
${[0,1,2,3,4].map(k=>`.itm #qcd .rw[style*="--n:${k}"] .ry{background:var(--ip${k}) center/70% 70% no-repeat;-webkit-mask:radial-gradient(closest-side,#000 34%,#0000 66%);mask:radial-gradient(closest-side,#000 34%,#0000 66%);opacity:.92}`).join('')}`;document.head.append(s);
// 칸 테두리는 작은 파일이라 한가할 때 미리 받아 둠. 자리별 그림은 그 장비가 처음 보일 때 받음
const iv=setInterval(()=>{if(!started||document.hidden)return;clearInterval(iv);setTimeout(()=>load('it_cell'),8000)},3000)}
