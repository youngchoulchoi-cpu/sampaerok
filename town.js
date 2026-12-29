/* 본성 마을: 성문 앞 장터 거리, 성 밖의 집과 텃밭, 주민. 자리는 world.js 의 TOWN.
   건물은 가까이 갔을 때 조금씩 나눠 지어 시작이 느려지지 않게 하고, 공성 중에는 병사의 길을 막지 않게 치움 */
const VIL={l:[],on:{},st:{},max:30,vis:0};
{const M=Math,{sin,cos,PI}=M,HF=PI/2;let K=null;
 /* ── 자리: [옆, 성문 쪽, 바라보는 쪽] ── */
 const SHOPS=[27.3,31.6,41.2,45.5].flatMap(v=>[[-9.6,v,HF],[9.6,v,-HF]]);
 const HOMES=[-22,-12.5,-3].flatMap(v=>[[-31.2,v,-HF],[-42.2,v,HF]]).concat([-22,-13,-4,5].flatMap(v=>[[31.2,v,HF],[42.2,v,-HF]]));
 const PLOTS=[[-42.2,-17.3],[-42.2,-7.8],[-31.2,-7.8],[42.2,-17.5],[42.2,.5],[31.2,-8.5]];
 const STALLS=[[-6.3,13.4,HF],[6.3,13.4,-HF],[-6.3,17.2,HF],[6.3,17.2,-HF]];
 const POSTS=[[-8.1,-2.7,1.35],[8.1,-2.7,-1.35],[-6.9,5.4,1.6],[6.9,5.4,-1.6]],WELL=[0,-2.6];
 const NAMES={k:['포목점','약방','주막','떡집','도자기점','서책방','어물전','잡화점'],c:['비단집','약재상','찻집','만두집','도자기점','서화점','등불집','잡화점'],j:['포목점','약재상','찻집','경단집','도자기점','지물포','부채집','잡화점']},HALLN=['상점','대장간','마구간','객사'];
 // 부딪히는 자리는 처음부터 있음 (건물이 아직 안 그려졌어도 길이 바뀌지 않게)
 const OB={k:[],c:[],j:[]};
 {const b0=buildBiomes;buildBiomes=(B,k_)=>{b0(B,k_);K=k_;for(const k of NK){const o=(u,v,r,h)=>{const p=TOWN.at(k,u,v),e=[p[0],p[1],r,h];OB[k].push(e);OBS.push(e)};
   for(const[u,v]of SHOPS)o(u,v,2.3,4);for(const[u,v]of HOMES)o(u,v,2.5,4);for(const[u,v]of STALLS)o(u,v,.95,2.2);for(const[u,v]of POSTS)o(u,v,.22,2);o(...WELL,1.05,2.4)}}}
 /* ── 색 조각: 물건·채소·흙을 그림 한 장의 색으로 한 번에 그림 ── */
 const PAL=[0x5c4630,0x6f9440,0x4f7a34,0xd8743a,0xc8382c,0xe8c25a,0xf0e8d8,0x3c5a8c,0x8a4a78,0x9a6a3c,0x2c2622,0xb8c4c8,0xe8a0b0,0x7a8a90,0xd8cdb4,0x3a7a6a];let palM=null;
 const pal=()=>{if(palM)return palM;const c=document.createElement('canvas');c.width=PAL.length*4;c.height=4;const x=c.getContext('2d');PAL.forEach((h,i)=>{x.fillStyle='#'+h.toString(16).padStart(6,'0');x.fillRect(i*4,0,4,4)});const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;return palM=new T.MeshStandardMaterial({map:t,roughness:.85,metalness:0,envMapIntensity:.7})};
 /* ── 간판 글씨 ── */
 const signM=k=>{const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d'),bg={k:'#2a1c12',c:'#7a1810',j:'#d8c8a4'}[k],fg={k:'#f2dfae',c:'#ffd870',j:'#201a16'}[k];[...NAMES[k],...HALLN].forEach((n,i)=>{const X=(i%2)*256,Y=(i>>1)*84;x.fillStyle=bg;x.fillRect(X,Y,256,84);x.strokeStyle=fg;x.globalAlpha=.55;x.lineWidth=4;x.strokeRect(X+8,Y+8,240,68);x.globalAlpha=1;x.fillStyle=fg;x.font="900 48px 'Noto Serif KR',serif";x.textAlign='center';x.textBaseline='middle';x.fillText(n,X+128,Y+45)});const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return new T.MeshStandardMaterial({map:t,roughness:.7,metalness:0,envMapIntensity:.6})};
 /* ── 짓는 도구 ── */
 const kit=(k,B)=>{const P=pal(),S=signM(k),cyl=K.cyl,q=(u,v,t)=>{const[x,z]=TOWN.at(k,u,v),r=NAT[k].a+PI+t,c=cos(r),s=sin(r);return{x,z,r,y:hgt(x,z),at:(a,b)=>[x+c*a+s*b,z-s*a+c*b]}};
  const col=(g,i)=>{const h=g.index?g.toNonIndexed():g.clone(),n=h.attributes.position.count,U=new Float32Array(n*2);for(let j=0;j<n;j++){U[j*2]=(i+.5)/PAL.length;U[j*2+1]=.5}h.setAttribute('uv',new T.BufferAttribute(U,2));return h};
  const E={B,q,cyl,bx:(m,F,a,h,b,w,H,d,uv=2,rx=0)=>{const p=F.at(a,b);B.add(m,new T.BoxGeometry(w,H,d),p[0],F.y+h,p[1],F.r,rx,0,1,uv)},cy:(m,F,a,h,b,r0,r1,H,n=8)=>{const p=F.at(a,b);B.add(m,cyl(r0,r1,H,n),p[0],F.y+h,p[1],F.r,0,0,1,2)},
   c:(i,F,a,h,b,g,t=0,rx=0)=>{const p=F.at(a,b);B.add(P,col(g,i),p[0],F.y+h,p[1],F.r+t,rx,0,1,0)},
   sign:(F,i,a,h,b,w)=>{const p=F.at(a,b),g=new T.PlaneGeometry(w,w*.33),U=g.attributes.uv,X=(i%2)*.5,Y=(i>>1)*84/512;for(let j=0;j<4;j++)U.setXY(j,X+U.getX(j)*.5,1-Y-(1-U.getY(j))*84/512);B.add(S,g,p[0],F.y+h,p[1],F.r,0,0,1,0)},
   door:(F,a,h,b,w,H,t=0)=>{const p=F.at(a,b),g=new T.PlaneGeometry(w,H),U=g.attributes.uv;for(let j=0;j<4;j++)U.setXY(j,U.getX(j),1-U.getY(j));B.add(WM.door,g,p[0],F.y+h,p[1],F.r+t,0,0,1,0)},
   lamp:(F,a,h,b)=>{const p=F.at(a,b);B.add(WM.lamp,new T.SphereGeometry(.17,8,6),p[0],F.y+h,p[1],0,0,0,[1,1.25,1],1);B.add(WM.wood,cyl(.01,.01,.3,4),p[0],F.y+h+.33,p[1],0,0,0,1,1)},
   roof:(m,F,h,w,d,H,up,ov,lo)=>K.roof(m,F.x,F.y+h,F.z,w,d,H,F.r,up,ov,lo,k)};return E};
 const jarG=lathe([[.12,0],[.22,.12],[.24,.3],[.16,.46],[.18,.5]],9),ballG=new T.SphereGeometry(.12,6,5),boxG=(a,b,c)=>new T.BoxGeometry(a,b,c);
 /* 가게마다 다른 물건: 천 두루마리, 약재, 술독, 떡, 그릇, 책, 생선, 잡화 */
 const goods=(E,F,i,b,h)=>{const r=(a,c)=>hh(a*3.1+i,c*7.7+F.x);for(let n=0;n<7;n++){const a=-1.35+n*.45;
   if(i===0||i===5&&F.k!=='k')E.c([4,7,5,8,6,15,12][n],F,a,h+.1,b,new T.CylinderGeometry(.1,.1,.7,7),0,HF);
   else if(i===1){E.c(9,F,a,h+.08,b,boxG(.36,.16,.5));E.c([1,2,14,9,3,5,1][n],F,a,h+.17,b,boxG(.3,.08,.42))}
   else if(i===2)E.c([10,9,10,13,9,10,13][n],F,a,h,b,jarG);
   else if(i===3){E.c(9,F,a,h+.04,b,new T.CylinderGeometry(.2,.2,.08,10));for(let j=0;j<3;j++)E.c([6,12,1][(n+j)%3],F,a+(j-1)*.11,h+.13,b+(j%2)*.1,ballG)}
   else if(i===4)E.c([11,6,15,11,14,7,6][n],F,a,h,b,lathe([[.08,0],[.17,.1],[.2,.24],[.1,.38],[.12,.42]],9));
   else if(i===5)for(let j=0;j<3;j++)E.c([7,4,9,15,6][(n+j)%5],F,a,h+.05+j*.1,b,boxG(.3,.09,.42),r(n,j)*.4-.2);
   else if(i===6)if(F.k==='k'){E.c(13,F,a,h+.06,b,new T.ConeGeometry(.09,.6,6),0,HF);E.c(9,F,a,h+.01,b,boxG(.4,.03,.66))}else E.c([4,5,3,6,4,5,12][n],F,a,h+.18,b,new T.SphereGeometry(.17,8,6));
   else E.c([3,1,5,9,4,14,7][n],F,a,h+.12,b,boxG(.26,.24,.3),r(n,1))}};
 const shop=(E,k,i,[u,v,t])=>{const F=E.q(u,v,t),w=4,d=4.2,pm=k==='c'?WM.red:k==='k'?WM.wood:WM.wood,bm=k==='k'?WM.green:k==='c'?WM.blue:WM.wood,wl=k==='j'?WM.white:WM.plaster,H=2.7;F.k=k;PATCH.push([F.x,F.z,3,.4]);
  E.bx(WM.wall,F,0,.05,0,w+.5,.5,d+.6);E.bx(WM.wood,F,0,.33,.1,w+.2,.08,d+.4);E.bx(wl,F,0,.35+H/2,-d/2+.12,w,H,.16);for(const e of[-1,1])E.bx(wl,F,e*(w/2-.1),.35+H/2,-.55,.14,H,d-1.2);
  for(const a of[-1,1])for(const b of[-d/2,.55,d/2])E.cy(pm,F,a*w/2,.35+H/2,b,.1,.12,H);E.bx(pm,F,0,.35+H-.1,d/2,w+.3,.22,.16);E.bx(bm,F,0,.35+H-.36,d/2,w+.1,.12,.12);for(const e of[-1,1])E.bx(pm,F,e*w/2,.35+H-.1,0,.16,.22,d+.2);
  // 진열대와 선반
  E.bx(WM.wood,F,0,.72,d/2-.35,3.4,.7,.62);E.bx(WM.wood,F,0,1.1,d/2-.35,3.6,.06,.78);goods(E,F,i,d/2-.35,1.13);for(const h of[1.35,2.05])E.bx(WM.wood,F,0,h,-d/2+.42,3.4,.05,.45);goods(E,F,i,-d/2+.42,1.38);
  // 차양: 나라 색 천
  E.bx(WM['f'+k],F,0,2.62,d/2+.72,w-.1,.04,1.35,1,.34);for(const e of[-1,1])E.cy(WM.wood,F,e*(w/2-.15),1.35,d/2+1.3,.035,.045,2.1,5);
  E.roof(WM['roof'+k],F,.35+H+.1,w,d-.6,1.15,k==='c'?.7:.35,.55,0);E.sign(F,i,0,.35+H+.32,d/2+.68,1.9);E.bx(WM.wood,F,0,.35+H+.32,d/2+.62,2.02,.74,.06);
  E.lamp(F,-w/2+.25,2.25,d/2+.5);E.lamp(F,w/2-.25,2.25,d/2+.5);if(k!=='c')for(let j=0;j<3;j++)E.c(k==='k'?10:9,F,-w/2-.05+j*.1,0,-d/2-.55-j*.02,jarG)};
 const home=(E,k,i,[u,v,t])=>{const F=E.q(u,v,t),th=k==='k'?i%3>0:k==='j'?i%3===1:0,w=5.2+(i%2)*.4,d=3.5,H=2.3,pm=k==='c'?WM.red:WM.wood,wl=k==='j'?WM.white:WM.plaster;PATCH.push([F.x,F.z,3.6,.45]);F.y-=.12;
  E.bx(WM.wall,F,0,.12,0,w+.7,.6,d+.7);E.bx(wl,F,0,.42+H/2,0,w-.2,H,d-.2);for(const a of[-1,-.33,.33,1])for(const b of[-1,1])E.cy(pm,F,a*w/2,.42+H/2,b*d/2,.09,.11,H,7);for(const b of[-1,1]){E.bx(pm,F,0,.42+H-.08,b*d/2,w+.3,.18,.18);E.bx(pm,F,0,.62,b*d/2,w,.12,.12)}
  E.door(F,-w*.17,1.42,d/2-.06,w*.26,1.75);E.door(F,w*.17,1.42,d/2-.06,w*.26,1.75);E.door(F,w*.38,1.75,-d/2+.06,.9,.8,PI);
  // 툇마루와 살림
  E.bx(WM.wood,F,0,.52,d/2+.5,w*.72,.09,.9);for(const e of[-1,1])E.cy(WM.wood,F,e*w*.33,.27,d/2+.85,.06,.06,.5,5);E.bx(WM.slab,F,0,.16,d/2+1.2,1.1,.22,.5);
  E.roof(th?WM.thatch:WM['roof'+k],F,.42+H+.08,w,d,k==='j'?2.1:th?1.8:1.35,th?.1:k==='c'?.8:.4,.8,0);
  for(let j=0;j<4;j++)E.c(k==='c'?9:10,F,-w/2-.62,.12,-d*.35+j*.46,jarG);for(let j=0;j<9;j++)E.cy(WM.bark,F,w/2+.42,.24+(j/3|0)*.2,-.9+(j%3)*.0,.09,.09,1.3,6);
  if(i%4===0){E.cy(WM.wood,F,w/2+.7,.95,d/2+.3,.04,.05,1.9,5);E.cy(WM.wood,F,w/2+.7,.95,d/2+2.3,.04,.05,1.9,5);E.bx(WM.wood,F,w/2+.7,1.82,d/2+1.3,.03,.03,2);for(let j=0;j<3;j++)E.bx(WM[['fk','plaster','fj'][j]],F,w/2+.7,1.42,d/2+.7+j*.6,.02,.76,.5,1)}
  if(k!=='k')E.lamp(F,w*.43,2.1,d/2+.35)};
 const plot=(E,k,i,[u,v])=>{const F=E.q(u,v,0),W=4.4,D=2.6;E.c(0,F,0,.06,0,boxG(W,.16,D));for(let r=0;r<4;r++){const b=-D/2+.38+r*.62;E.c(0,F,0,.17,b,boxG(W-.3,.12,.3));for(let j=0;j<9;j++){const a=-W/2+.4+j*.45,s=.8+.5*hh(i*9+r,j);if((i+r)%3===0){E.c(1,F,a,.3*s,b,new T.ConeGeometry(.16*s,.42*s,5));}else if((i+r)%3===1)E.c(2,F,a,.27,b,new T.SphereGeometry(.17*s,6,4));else{E.c(2,F,a,.32,b,new T.ConeGeometry(.13,.4,4));if(j%3===1)E.c(i%2?3:4,F,a+.14,.26,b+.05,ballG)}}}
  for(const e of[-1,1])for(let j=0;j<=4;j++)E.cy(WM.wood,F,-W/2-.12+j*(W+.24)/4,.32,e*(D/2+.15),.03,.04,.75,5);for(const e of[-1,1])for(const h of[.32,.56])E.bx(WM.wood,F,0,h,e*(D/2+.15),W+.3,.04,.04)};
 const stall=(E,k,i,[u,v,t])=>{const F=E.q(u,v,t);F.k=k;for(const a of[-1,1])for(const b of[-1,1])E.cy(WM.wood,F,a*1.1,1.1,b*.6,.04,.05,2.2,5);E.bx(WM.wood,F,0,.8,.15,2.2,.07,.95);for(const e of[-1,1])E.bx(WM.wood,F,e*.95,.4,.15,.07,.8,.8);for(const e of[-1,1])E.bx(WM[e>0?'f'+k:'plaster'],F,0,2.32,e*.42,2.6,.03,.95,1,e*.3);
  for(let n=0;n<5;n++)for(let m=0;m<2;m++){const a=-.85+n*.42,b=-.05+m*.42;E.c(9,F,a,.88,b,boxG(.36,.1,.36));for(let j=0;j<3;j++)E.c([3,4,1,5][(i+n)%4],F,a+(j-1)*.09,.98,b+(j%2-.5)*.12,ballG)}};
 const post=(E,k,i,[u,v,t])=>{const F=E.q(u,v,t);for(const e of[-1,1])E.cy(WM.wood,F,e*.72,.95,0,.05,.07,1.9,6);E.bx(k==='c'?WM.red:WM.wood,F,0,1.62,0,1.5,.56,.07);E.sign(F,8+i,0,1.62,.045,1.42);E.sign({...F,r:F.r+PI},8+i,0,1.62,0,.01);E.bx(k==='k'?WM.roofk:WM.wood,F,0,1.98,0,1.8,.08,.36)};
 const well=(E,k)=>{const F=E.q(...WELL,0);E.cy(WM.wall,F,0,.35,0,.86,.95,.8,12);E.cy(WM.slab,F,0,.78,0,.98,.98,.12,12);E.c(10,F,0,.85,0,new T.CylinderGeometry(.7,.7,.02,12));for(const e of[-1,1])E.cy(WM.wood,F,e*.95,1.25,0,.07,.08,2.3,6);E.bx(WM.wood,F,0,2,0,2.1,.1,.1);E.cy(WM.wood,F,.2,1.5,0,.01,.01,.9,4);E.c(9,F,.2,1,0,new T.CylinderGeometry(.16,.13,.26,8));E.roof(k==='k'?WM.thatch:WM['roof'+k],F,2.4,1.5,1,.6,.12,.35,1)};
 /* ── 조금씩 나눠 짓기: 한 화면에 몇 천분의 일 초만 씀 ── */
 const G={},Q_=[];
 const start=k=>{if(G[k])return;const g=G[k]=new T.Group();g.name='town';sc.add(g);const parts=[[['well'],...STALLS.map((p,i)=>['stall',i,p]),...POSTS.map((p,i)=>['post',i,p]),...SHOPS.map((p,i)=>['shop',i,p])],...[-1,1].map(e=>[...HOMES.map((p,i)=>['home',i,p]),...PLOTS.map((p,i)=>['plot',i,p])].filter(q=>q[2][0]*e>0))];
  parts.forEach(l=>{let B=null,E=null;l.forEach(q=>Q_.push(()=>{if(!B){B=new Batch();E=kit(k,B)}const o=K.swB(B);try{({well,stall,post,shop,home,plot})[q[0]](E,k,q[1],q[2])}finally{K.swB(o)}}));Q_.push(()=>{const m=[...B.m];const rest=m.map(e=>()=>{B.m=new Map([e]);B.build(g)});Q_.unshift(...rest)})});Q_.push(()=>{g.ok=1})};
 const step=()=>{const t=performance.now();while(Q_.length&&performance.now()-t<(slow>2?2.5:4))Q_.shift()()};
 /* ── 주민 ── */
 const SAY={shop:['어서 오십시오. 필요한 것을 보여 드리지요.','회복약은 넉넉히 챙기셨습니까?'],forge:['쇠는 거짓말을 하지 않습니다. 장비를 봅시다.','무뎌진 날은 바로 벼려야지요.'],mount:['오늘은 말들이 기운이 넘칩니다.','먼 길에는 좋은 탈것이 제일입니다.'],inn:['먼 길 오셨군요. 잠시 쉬어 가십시오.','성안에 계시면 상처가 빨리 아뭅니다.'],
  sell:['싱싱한 것만 골라 왔습니다.','오늘은 손님이 많군요.','천천히 둘러보십시오.','좋은 물건은 일찍 나갑니다.'],talk:['요새 주인이 또 바뀌었다지요?','밤에는 제단 쪽으로 가지 마십시오.','어제 떠도는 우두머리를 봤다더군요.','구천탑을 오르는 무사가 늘었습니다.'],walk:['길 조심하십시오.','날이 좋습니다.','장터에 가는 길입니다.','무사님 덕분에 마음이 놓입니다.'],farm:['올해는 농사가 잘되었습니다.','비가 와야 할 텐데요.','흙은 정직합니다.'],home:['우리 마을에 잘 오셨습니다.','저녁 지을 때가 되었군요.','조용해서 살기 좋은 곳입니다.']};
 const WHO={shop:'상점 주인',forge:'대장장이',mount:'마구간지기',inn:'객사 주인',sell:'장사꾼',talk:'주민',walk:'행인',farm:'농부',home:'주민'};
 // [하는 일, 옆, 성문 쪽, 바라보는 쪽, 모습, 걷는 길, 되짚어 걷기]. 앞쪽일수록 먼저 나옴
 const LANE=e=>[[0,36.6],[e*15,36.6],[e*21,23],[e*26,13],[e*36.5,10.5],[e*36.5,-26]];
 const PPL=[['shop',-7.2,-.1,1.35,0],['forge',7.2,-.1,-1.35,1],['mount',-6,7.8,1.4,3],['sell',-6.3,42.6,HF,2],['sell',6.3,29,-HF,4],['walk',1.7,8,0,3,[[1.7,5],[1.7,45],[-1.7,45],[-1.7,5]]],['talk',-3.4,38.6,0,4],['talk',-3.4,40.1,PI,1],['inn',6,7.8,-1.4,2],['walk',2.7,30,0,5,[[-2.6,26],[-2.6,46],[2.6,46],[2.6,26]]],
  ['farm',-39.4,-16.6,-1.9,0],['farm',39.4,-16.8,1.9,3],['walk',36.5,0,0,2,LANE(1),1],['walk',-36.5,0,0,4,LANE(-1),1],['sell',-7.6,13.4,HF,5],['sell',7.6,17.2,-HF,0],['talk',2,-1.4,PI,2],['talk',2,-3,0,5],['sell',6.3,43.9,-HF,1],['sell',-6.3,33,HF,5],
  ['talk',-35.3,-8,-1.2,2],['talk',-36.8,-7.5,1.9,0],['talk',35.4,-9,1.2,5],['talk',36.9,-8.5,-1.9,3],['sell',6.3,40,-HF,3],['walk',4.2,0,0,0,[[4.2,3.6],[4.2,-3.8],[-4.2,-3.8],[-4.2,3.6]]],['home',-38.6,-22.6,HF+PI,4],['home',38.6,4.6,HF,1],['walk',36,-20,0,4,[[35.7,-25],[35.7,9],[37.3,9],[37.3,-25]]],['walk',-36,-20,0,3,[[-35.7,-25],[-35.7,4],[-37.3,4],[-37.3,-25]]]];
 VIL.N=PPL.length;
 /* ── 평상복: 몸 둘레를 재어 그보다 조금 크게 떠서 입힘 (저고리·치마·도포·소매·허리띠·삿갓) ── */
 // [몸틀, 웃옷, 아래옷, 띠, 깃, 삿갓]
 const LOOK={k:[[0,0xf0e4c8,0x8c2f3c,0x8c2f3c,0xffffff,0],[1,0xe8dfca,0xcfc3a4,0x3c4660,0xffffff,0],[0,0xe9c860,0x34507c,0x34507c,0xffffff,0],[1,0xa89068,0xd8ccb0,0x6a4a2c,0xf0e8d8,1],[0,0xd8a0a8,0x5c7a58,0x5c7a58,0xffffff,0],[1,0x4c6484,0xdcd4c0,0x202430,0xf0e8d8,0]],
  c:[[0,0xb03830,0x7a2028,0xe0b050,0xf0d890,0],[1,0x3c4a5c,0x3c4a5c,0x8c2a20,0xd8ccb0,0],[0,0x4c8478,0xd8ccb0,0xb03830,0xf0e8d8,0],[1,0x9c8458,0x9c8458,0x4a3420,0xe8dcc0,1],[0,0xd8a850,0x8c4a2c,0x7a2028,0xffffff,0],[1,0x7a3028,0x7a3028,0x201814,0xe0c070,0]],
  j:[[0,0x5c4a80,0x5c4a80,0xe0c070,0xf0e8d8,0],[1,0x34405c,0x34405c,0xc8bca0,0xe8e0d0,0],[0,0xc87888,0xc87888,0x6a8c5c,0xffffff,0],[1,0x7c7258,0x54503c,0x2c2822,0xd8ccb0,1],[0,0x4c7c8c,0x4c7c8c,0xd86a4a,0xffffff,0],[1,0x5a4438,0x5a4438,0xb8a888,0xe8dcc0,0]]},
  opt=(k,i)=>({n:k,cls:LOOK[k][i][0]?0:1,low:1,eq:{w:-1,a:0,h:-1,c:-1,v:i}});
 let clM=null;const clothM=()=>{if(clM)return clM;const t=(n,s)=>{const q=tex(n,s);return q};clM=new T.MeshStandardMaterial({name:'cloth',vertexColors:true,normalMap:t('cloth_n.jpg'),roughness:.95,metalness:0,envMapIntensity:.45,side:T.DoubleSide});clM.normalScale.set(.55,.55);
  // 천의 결: 실 올의 밝기 차이, 접힌 골의 그늘, 빛이 비스듬할 때 보풀이 밝아짐
  clM.onBeforeCompile=q=>{q.uniforms.clA={value:t('cloth_a.jpg',1)};q.fragmentShader='uniform sampler2D clA;\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float w=dot(texture2D(clA,vUv).rgb,vec3(.33)),b=dot(texture2D(clA,vUv*.13).rgb,vec3(.33));diffuseColor.rgb*=.62+1.0*w+.5*(b-.3);}').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{float f=1.-abs(dot(normal,normalize(vViewPosition)));reflectedLight.indirectDiffuse+=diffuseColor.rgb*f*f*f*.10;}')};clM.customProgramCacheKey=()=>'vilcloth';return clM};
 // 주민은 겉옷 아래에 갑옷을 입지 않음
 {const m0=merge;merge=(o,key)=>{const v=o.opt.eq&&o.opt.eq.v!==undefined&&!o.opt.raw;if(!v)return m0(o,key);for(const k of['coat','armor1','armor2','cape','skA','nkA'])if(o.parts[k])o.parts[k].visible=false;/* 전투용 장화·끈·속갑옷 고르기를 건너뜀 */const a=o.parts.skA;delete o.parts.skA;try{return m0(o,key+'|평복')}finally{if(a)o.parts.skA=a}};
  if(typeof SUT!=='undefined'){const p0=SUT.pick;SUT.pick=(op,e)=>e&&e.v!==undefined?null:p0(op,e)}const g0=gearOn;gearOn=(o,e,s)=>e&&e.v!==undefined?undefined:g0(o,e,s)}
 VIL.dress=(o,op)=>{const[cl,c1,c2,c3,c4,hat]=LOOK[op.n][op.eq.v],fem=cl===0,src=(o.mg||[]).filter(q=>q.isSkinnedMesh&&q.geometry.attributes.skinIndex);if(!src.length)return;
  const sk=src[0].skeleton,nm=sk.bones.map(b=>b.name.replace('DEF-','')),bi=n=>M.max(0,nm.indexOf(n)),arm=/upper_arm|forearm|hand|f_|thumb/,up=/neck|head/,A=[],B_=[];
  // 몸의 점 모으기: 몸통과 팔을 나눔
  for(const q of src){if(/hair|knot|brow|lash|eye/.test(q.material.name+(q.material.userData.k||'')))continue;const g=q.geometry.attributes,mp=q.skeleton===sk?null:q.skeleton.bones.map(b=>sk.bones.indexOf(b));for(let i=0;i<g.position.count;i++){let b=0;for(let j=1;j<4;j++)if(g.skinWeight.array[i*4+j]>g.skinWeight.array[i*4+b])b=j;const J=x=>mp?M.max(0,mp[x]):x,n=nm[J(g.skinIndex.array[i*4+b])]||'';if(up.test(n)&&g.position.getY(i)>.51)continue;const e=[g.position.getX(i),g.position.getY(i),g.position.getZ(i),[0,1,2,3].map(j=>J(g.skinIndex.array[i*4+j])),[0,1,2,3].map(j=>g.skinWeight.array[i*4+j])];(arm.test(n)?A:B_).push(e)}}
  const P_=[],N_=[],C_=[],J_=[],W_=[],I_=[],col=new T.Color(),near=(L,x,y,z)=>{let m=1e9,b=L[0];for(const e of L){const d=(e[0]-x)**2+(e[1]-y)**2+(e[2]-z)**2;if(d<m)m=d,b=e}return b};
  const UV=[],vert=(x,y,z,c,j,w)=>{P_.push(x,y,z);UV.push(M.atan2(x,z-.02)*1.1,y*4.2);col.set(c);C_.push(col.r,col.g,col.b);J_.push(...j);W_.push(...w)};
  // 고리를 쌓아 면을 만듦. 색이 바뀌는 곳은 고리를 겹쳐 또렷하게
  const SM=[],tube=(rings,n)=>{const s=P_.length/3;rings.forEach((_,r)=>SM.push([s+r*(n+1),s+r*(n+1)+n]));rings.forEach(f=>{for(let i=0;i<=n;i++)f(i/n*TAU)});for(let r=0;r<rings.length-1;r++)for(let i=0;i<n;i++){const a=s+r*(n+1)+i,b=a+n+1;I_.push(a,b,a+1,a+1,b,b+1)}};
  const N=o.opt.low?18:40,cz=y=>{const l=B_.filter(e=>M.abs(e[1]-y)<.05);let a=9,b=-9;for(const e of l){a=M.min(a,e[2]);b=M.max(b,e[2])}return l.length?(a+b)/2:0};
  const fit=y=>{const z=cz(y),R_=new Float32Array(N).fill(.05);for(const e of B_)if(M.abs(e[1]-y)<.045&&M.abs(e[0])<.24){const i=M.round((M.atan2(e[0],e[2]-z)+TAU)/TAU*N)%N,r=hyp(e[0],e[2]-z);const D=N>20?3:1;for(let d=-D;d<=D;d++){const k=(i+d+N)%N;R_[k]=M.max(R_[k],r*(1-.06*M.abs(d)/D))}}/* 천은 몸의 굴곡을 다 따라가지 않고 팽팽히 건너감 */for(let s=0;s<(N>20?4:0);s++){const q=R_.slice();for(let i=0;i<N;i++)R_[i]=M.max(q[i],(q[(i+N-1)%N]+q[(i+1)%N])/2)}return[z,R_]};
  const z0=cz(0),hip=bi('hips'),leg=(x,y,s)=>{const t=clamp(-y/.35,0,1)*.72,l=clamp(.5+x*4.5,0,1),kn=clamp((-y-.45)/.3,0,1)*.5,T_=t*(1-kn),S_=t*kn;return[l>.5?[hip,bi('thighL'),bi('shinL'),bi('thighR')]:[hip,bi('thighR'),bi('shinR'),bi('thighL')],(m=>[1-t,T_*m,S_,T_*(1-m)])(M.max(l,1-l))]};
  const long=fem||op.n!=='k',hem=fem?-.93:long?-.8:-.34,top=.415,wa=fem&&op.n==='k'?.2:.03,wh=fem&&op.n==='k'?.025:op.n==='j'&&fem?.075:.032;
  const Ys=[top,.36,.30,.24,wa+wh+.02,wa+wh].filter((y,i,l)=>i===l.length-1||y>wa+wh+.005),row=(y,c,g)=>{const[z,R_]=fit(y),sh=y>.33?1:0;return t=>{const i=t/TAU*N,a=M.floor(i)%N,f=i-M.floor(i),r=(R_[a]*(1-f)+R_[(a+1)%N]*f)*1+g;let x=sin(t)*r,Z=z+cos(t)*r;if(sh&&M.abs(x)>.17)x=M.sign(x)*.17;const e=near(B_,x,y,Z),fr=cos(t)>.55&&M.abs(sin(t))<(y-wa)*.55+.05&&M.abs(sin(t))>(y-wa)*.55-.16;vert(x,y,Z,c===c1&&fr?c4:c,e[3],e[4])}};
  const nk=(y,r,c,w,g=.012)=>{const[z,R_]=fit(y);return t=>{const i=t/TAU*N,a=M.floor(i)%N,f=i-M.floor(i),q=M.max(r*(1-.15*M.abs(cos(t))),M.min(R_[a]*(1-f)+R_[(a+1)%N]*f,w)+g),x=sin(t)*q,Z=z+cos(t)*q,e=near(B_,x,y,Z);vert(x,y,Z,c,e[3],e[4])}},ny=.44,HQ=!o.opt.low;if(!HQ)tube([nk(ny+.042,.066,c4,.115),nk(ny+.02,.085,c4,.13,.016),nk(ny+.02,.085,c1,.13,.018),nk(ny,.13,c1,.17,.02),...(N>20?[top,.39,.36,.33,.30,.27,.24,.21,.18,.15,.12,.09].filter(y=>y>wa+wh+.01).concat(wa+wh):Ys).map(y=>row(y,c1,op.n==='k'?.02:.03)),row(wa+wh,c3,.03),row(wa-wh,c3,.03),row(wa-wh,c2,.022)],N);else tube([row(wa+wh,c3,.026),row(wa+wh*.3,c3,.032),row(wa-wh*.3,c3,.032),row(wa-wh,c3,.026)],N);
  // 정밀 모습의 저고리: 살갗 면을 그대로 떠서 밖으로 띄우고, 팽팽히 건너가게 여러 번 고른 뒤 소매를 넓힘
  const shell=()=>{const skM=new Set();for(const k in o.parts)o.parts[k].traverse(q=>{if(q.isMesh&&/skin/.test(q.userData.mt||''))skM.add(q.material)});const qs=src.filter(q=>skM.has(q.material)),id=new Map(),p=[],n0=[],wj=[],ww=[],T_=[],WR=.6,yT=x=>.462-.05*ss(.05,.16,M.abs(x)),yB=wa+(fem&&op.n==='k'?-.015:-.01);
   for(const q of qs){const g=q.geometry.attributes,I=q.geometry.index,mp=q.skeleton===sk?null:q.skeleton.bones.map(b=>M.max(0,sk.bones.indexOf(b))),vi=i=>{const x=g.position.getX(i),y=g.position.getY(i),z=g.position.getZ(i),k=M.round(x*4e3)+','+M.round(y*4e3)+','+M.round(z*4e3);let v=id.get(k);if(v===undefined){v=p.length/3;id.set(k,v);p.push(x,y,z);n0.push(0,0,0);wj.push([0,1,2,3].map(j=>{const b=g.skinIndex.array[i*4+j];return mp?mp[b]:b}));ww.push([0,1,2,3].map(j=>g.skinWeight.array[i*4+j]))}n0[v*3]+=g.normal.getX(i);n0[v*3+1]+=g.normal.getY(i);n0[v*3+2]+=g.normal.getZ(i);return v};
    const inn=i=>{const x=g.position.getX(i),y=g.position.getY(i);return M.abs(x)<WR&&y>yB&&(M.abs(x)>.2||y<.475&&hyp(x,g.position.getZ(i)-zN)>(y>.43?.062:0))};
    for(let i=0;i<I.count;i+=3){const a=I.getX(i),b=I.getX(i+1),c=I.getX(i+2);if(inn(a)&&inn(b)&&inn(c)||(inn(a)||inn(b)||inn(c))&&M.max(g.position.getY(a),g.position.getY(b),g.position.getY(c))<.42)T_.push(vi(a),vi(b),vi(c))}}
   const V_=p.length/3,nb=Array.from({length:V_},()=>new Set()),ec=new Map();for(let i=0;i<T_.length;i+=3)for(const[a,b]of[[0,1],[1,2],[2,0]]){const u=T_[i+a],w=T_[i+b];nb[u].add(w);nb[w].add(u);const k=u<w?u+'_'+w:w+'_'+u;ec.set(k,(ec.get(k)||0)+1)}const bd=new Uint8Array(V_);for(const[k,c]of ec)if(c===1){const[u,w]=k.split('_');bd[u]=bd[w]=1}
   for(let i=0;i<V_;i++){const l=hyp(n0[i*3],hyp(n0[i*3+1],n0[i*3+2]))||1;for(let d=0;d<3;d++)n0[i*3+d]/=l}
   const mn=.011,q_=new Float32Array(V_*3);for(let i=0;i<V_*3;i++)q_[i]=p[i]+n0[i]*(mn+.004);
   for(let it=0;it<26;it++){const r=q_.slice();for(let i=0;i<V_;i++){const L=nb[i];if(!L.size||bd[i])continue;const at=M.abs(p[i*3])>.24?.35:.75;let x=0,y=0,z=0;for(const j of L){x+=r[j*3];y+=r[j*3+1];z+=r[j*3+2]}const c=L.size;q_[i*3]+=(x/c-r[i*3])*at;q_[i*3+1]+=(y/c-r[i*3+1])*at;q_[i*3+2]+=(z/c-r[i*3+2])*at;const d=(q_[i*3]-p[i*3])*n0[i*3]+(q_[i*3+1]-p[i*3+1])*n0[i*3+1]+(q_[i*3+2]-p[i*3+2])*n0[i*3+2];if(d<mn)for(let e=0;e<3;e++)q_[i*3+e]+=n0[i*3+e]*(mn-d)}}
   // 팔의 가운데 줄을 재어 소매를 넓히고, 팔꿈치와 겨드랑이에 주름을 잡음
   const ax=[];for(let b=0;b<12;b++){let y=0,z=0,c=0;for(let i=0;i<V_;i++){const x=M.abs(p[i*3]);if(x>=.18+b*.036&&x<.216+b*.036){y+=p[i*3+1];z+=p[i*3+2];c++}}ax.push(c?[y/c,z/c]:ax[b-1]||[.37,0])}const axA=x=>{const f=clamp((x-.198)/.036,0,10.99),i=f|0,k=f-i;return[ax[i][0]*(1-k)+ax[i+1][0]*k,ax[i][1]*(1-k)+ax[i+1][1]*k]},fl={k:.55,c:.95,j:1.25}[op.n]*(fem?1:.8);
   const b0=P_.length/3;for(let i=0;i<V_;i++){let x=q_[i*3],y=q_[i*3+1],z=q_[i*3+2];const X=M.abs(p[i*3]),s=clamp((X-.2)/.4,0,1);if(X>WR){x=M.sign(x)*WR}
    if(s>0){const[cy,cz_]=axA(X),a=M.atan2(z-cz_,y-cy),k=1+.10*ss(0,.12,s)+fl*s*s+(.05*sin(X*88+a*1.5+ps)+.035*sin(X*51-a*2))*ss(.04,.2,s)*(1-.5*s)+.10*M.exp(-(((X-.40)/.035)**2))*M.max(0,sin(a*2+1));y=cy+(y-cy)*k;z=cz_+(z-cz_)*k}
    else{const lo=1-ss(yB+.005,yB+.13,p[i*3+1]),w=.012*lo*(1+.6*sin(M.atan2(x,z-zN)*11+ps))+.0035*sin(x*38+p[i*3+1]*46+ps)*ss(.1,.2,.42-p[i*3+1]);x+=n0[i*3]*w;z+=n0[i*3+2]*w}
    if(X<.24&&y<yB)y=yB;const cuff=X>WR-.035;vert(x,y,z,cuff?c4:c1,wj[i],ww[i]);UV[UV.length-2]=X>.2?M.atan2(z,y-.37)*.35:M.atan2(x,z-.02)*1.1;UV[UV.length-1]=X>.2?X*4.2:y*4.2}
   for(const t of T_)I_.push(b0+t);
   // 옷 앞면의 깊이: 깃과 고름을 그 위에 얹음
   const fz=(x,y,pad=0)=>{let w=0,z=0,m=-9;for(let i=b0;i<P_.length/3;i++){const dx=P_[i*3]-x,dy=P_[i*3+1]-y,d=dx*dx+dy*dy;if(d>.0022||P_[i*3+2]<zN)continue;const k=1/(d+2e-5);w+=k;z+=P_[i*3+2]*k;if(P_[i*3+2]>m)m=P_[i*3+2]}return w?z/w*.7+m*.3+pad:null};
   const end0=P_.length/3,strip=(pt,wd,c,pad,K=16)=>{const L=[];for(let i=0;i<=K;i++){const[x,y,zz]=pt(i/K),[x1,y1]=pt(M.min(1,i/K+.02)),[x2,y2]=pt(M.max(0,i/K-.02));let tx=x1-x2,ty=y1-y2;const l=hyp(tx,ty)||1;tx/=l;ty/=l;L.push([-1,-.5,.5,1].map((e,j)=>{const X=x-ty*wd*e,Y=y+tx*wd*e,z=zz!==undefined?zz:fz(X,Y);return[X,Y,(z===null?zN+.1:z)+(j===1||j===2?pad+.004:pad)]}))}const s=P_.length/3;for(const r of L)for(const q of r){const e=near(B_,q[0],q[1],q[2]-.02);vert(q[0],q[1],q[2],c,e[3],e[4])}for(let i=0;i<K;i++)for(let j=0;j<3;j++){const a=s+i*4+j;I_.push(a,a+1,a+4,a+1,a+5,a+4)}};
   const yE=wa+(fem&&op.n==='k'?.06:.045);strip(t=>[.058-.085*t,.452-.10*t],.013,c4,.003,10);strip(t=>[-.058+.150*t-.02*t*t,.452-(.452-yE)*t],op.n==='k'?.015:.018,c4,.008);if(op.n!=='k')strip(t=>[-.074+.150*t-.02*t*t,.440-(.440-yE)*t],.007,c3,.007);
   if(op.n==='k'&&fem){const X=.062,Y=yE+.012;strip(t=>[X-.028+.056*t,Y],.012,c3,.014,4);for(const[dx,L_]of[[-.012,.24],[.016,.30]])strip(t=>{const y=Y-L_*t,x=X+dx*(1+t*1.6);let m=-9;for(let i=0;i<end0;i++)if(M.abs(P_[i*3]-x)<.03&&M.abs(P_[i*3+1]-y)<.03)m=M.max(m,P_[i*3+2]);return[x,y,(m>-9?m:zN+.15)+.012]},.011,c3,0,12)}
   // 목을 감싸는 깃
   tube([[.052,.012],[.036,.020],[.012,.024],[-.004,.018]].map(([h,g])=>{const[z,R_]=fitN(.44+h);return t=>{const i=t/TAU*N,a=M.floor(i)%N,f=i-M.floor(i),fr=ss(.35,.95,cos(t)),r=R_[a]*(1-f)+R_[(a+1)%N]*f+g*.55,y=.44+h-fr*.012,x=sin(t)*r,Z=z+cos(t)*r,e=near(B_,x,y,Z);vert(x,y,Z,c4,e[3],e[4])}}),N)};
  const zN=(()=>{const l=B_.filter(e=>e[1]>.44&&M.abs(e[0])<.08);let a=9,b=-9;for(const e of l){a=M.min(a,e[2]);b=M.max(b,e[2])}return l.length?(a+b)/2:0})(),fitN=y=>{const R_=new Float32Array(N).fill(.04);for(const e of B_)if(M.abs(e[1]-y)<.018&&hyp(e[0],e[2]-zN)<.10){const i=M.round((M.atan2(e[0],e[2]-zN)+TAU)/TAU*N)%N,r=hyp(e[0],e[2]-zN);for(let d=-3;d<=3;d++){const k=(i+d+N)%N;R_[k]=M.max(R_[k],r*(1-.015*M.abs(d)))}}for(let s=0;s<4;s++){const q=R_.slice();for(let i=0;i<N;i++)R_[i]=(q[i]*2+q[(i+N-1)%N]+q[(i+1)%N])/4}return[zN,R_]};
  const f1=fit(wa-wh),nS=N>20?16:7,ps=op.eq.v*1.7,fold=t=>.55*sin(t*9+ps)+.3*sin(t*15+ps*2+1)+.25*sin(t*5-ps),sr=[];for(let s=0;s<=nS;s++){const u=op.n!=='k'&&s===nS-1?.955:s/nS,y=(wa-wh)*(1-u)+hem*u,fy=y>-.3?fit(y):null;sr.push(t=>{const i=t/TAU*N,a=M.floor(i)%N,f=i-M.floor(i),g=R_=>R_[a]*(1-f)+R_[(a+1)%N]*f,fl=(fem?.31:long?.27:.24)*(1+(N>20?.085*fold(t+.12*sin(u*3+ps)):.045*cos(t*9))*u),base=g(f1[1])+.022,r=M.max(base*(1-u)+fl*M.pow(u,.7)*(1-.12*M.abs(cos(t)))+(1-M.pow(u,.7)-(1-u))*0,fy?g(fy[1])+.02:0),x=sin(t)*r,z=f1[0]*(1-u)+z0*u+cos(t)*r,q=leg(x,y);if(y>0){const e=near(B_,x,y,z);vert(x,y,z,c2,e[3],e[4])}else vert(x,y,z,op.n!=='k'&&s>=nS?c3:c2,...q)})}if(op.n!=='k'){const e=sr[nS-1],l=C_;sr.splice(nS,0,t=>{e(t);col.set(c3);l[l.length-3]=col.r;l[l.length-2]=col.g;l[l.length-1]=col.b})}tube(sr,N);
  if(HQ)shell();
  // 소매
  else for(const s of[-1,1]){const xs=N>20?[.15,.18,.21,.24,.27,.3,.33,.36,.39,.42,.45,.48,.51,.54,.57,.6,.6,.63]:[.15,.22,.3,.38,.46,.54,.6,.6,.63];const rows=xs.map((x,i)=>{let y0=0,z=0,n=0,r=.035;for(const e of A)if(M.abs(e[0]*s-x)<.045){y0+=e[1];z+=e[2];n++}if(n<4)return null;y0/=n;z/=n;for(const e of A)if(M.abs(e[0]*s-x)<.045)r=M.max(r,M.min(.1,hyp(e[1]-y0,e[2]-z)));r+=N>20?.0045*sin(x*95+s*2)*(x>.2?1:0):0;const w=(op.n==='k'?.012:.02)+x*(op.n==='j'?.07:op.n==='c'?.05:.03);return t=>{const Y=y0+cos(t)*(r+w)-(cos(t)<0?w*.8:0),Z=z+sin(t)*(r+w*.5),e=near(A,s*x,Y,Z);vert(s*x,Y,Z,i>xs.length-3?c4:c1,e[3],e[4])}}).filter(Boolean);if(rows.length>2)tube(rows,N>20?20:10)}
  if(hat){const h=bi('head'),H=(r,y,c)=>t=>vert(sin(t)*r,y,.0+cos(t)*r,c,[h,0,0,0],[1,0,0,0]);tube([H(.01,.86,0xb89858),H(.12,.79,0xc8a868),H(.29,.70,0xd0b478),H(.29,.695,0x8a6c3c),H(.10,.74,0x6a5230)],16)}
  const g=new T.BufferGeometry(),n=P_.length/3;g.setAttribute('position',new T.Float32BufferAttribute(P_,3));g.setAttribute('color',new T.Float32BufferAttribute(C_,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(J_),4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(W_,4));g.setIndex(I_);g.computeVertexNormals();{const a=g.attributes.normal.array;for(const[i,j]of SM)for(let d=0;d<3;d++)a[i*3+d]=a[j*3+d]=(a[i*3+d]+a[j*3+d])/2}
  const m=new T.SkinnedMesh(g,clothM());m.bind(sk,src[0].bindMatrix);m.frustumCulled=false;src[0].parent.add(m);o.vil=m};
 const seed=()=>{for(const k of NK)PPL.forEach(([w,u,v,t,l,p,b],i)=>{const[x,z]=TOWN.at(k,u,v);VIL.l.push({k,i,w,x,z,r:NAT[k].a+PI+t,r0:NAT[k].a+PI+t,l,p:p&&p.map(q=>TOWN.at(k,...q)),pi:0,pd:1,bk:b,sp:1.05+.35*hh(i,3),wt:hh(i,5)*4,sp0:0,ad:0,fr:i,sc:.95+.08*hh(i,8),s:hh(i,2)*4|0,st:0})});
  // 걷는 사람은 가장 가까운 길목부터
  for(const q of VIL.l)if(q.p){let m=0;q.p.forEach((a,i)=>{if(hyp(a[0]-q.x,a[1]-q.z)<hyp(q.p[m][0]-q.x,q.p[m][1]-q.z))m=i});q.pi=m;q.x=q.p[m][0];q.z=q.p[m][1]}};
 const drop=q=>{if(q.o){sc.remove(q.o.g);q.o=null}};
 const cap=()=>typeof OPTV!=='undefined'&&OPTV.lt?12:slow>3||typeof CRD!=='undefined'&&CRD.lv>=3?12:slow>1||typeof CRD!=='undefined'&&CRD.lv>=2?20:VIL.N;
 const siege=k=>typeof SG!=='undefined'&&SG.on&&SG.k===k;
 const live=(q,dt,d)=>{let mv=0;if(q.st>0){q.st-=dt;const a=M.atan2(P.x-q.x,P.z-q.z);q.r+=M.atan2(sin(a-q.r),cos(a-q.r))*M.min(1,dt*6)}
  else if(q.p){if(q.wt>0)q.wt-=dt;else{const g=q.p[q.pi],dx=g[0]-q.x,dz=g[1]-q.z,e=hyp(dx,dz);if(e<.25){if(q.bk){if(q.pi+q.pd<0||q.pi+q.pd>=q.p.length){q.pd=-q.pd;q.wt=2+hh(now|0,q.i)*4}q.pi+=q.pd}else q.pi=(q.pi+1)%q.p.length;if(hh(q.i,now|0)<.3)q.wt=1+2*hh(now|0,q.i+4)}else if(d<1.3&&(P.x-q.x)*dx+(P.z-q.z)*dz>0)q.wt=.6;/* 사람이 앞을 막으면 잠깐 섬 */else{const s=M.min(e,q.sp*dt),a=M.atan2(dx,dz);q.x+=dx/e*s;q.z+=dz/e*s;q.r+=M.atan2(sin(a-q.r),cos(a-q.r))*M.min(1,dt*7);mv=q.sp}}}
  else q.r+=M.atan2(sin(q.r0-q.r),cos(q.r0-q.r))*M.min(1,dt*3);
  q.sp0+=(mv-q.sp0)*M.min(1,dt*9)};
 let ct=0,near_=null;
 VIL.tick=dt=>{if(!K||!started)return;if(!VIL.l.length)seed();const away=P.x>400||RD.on||PV.on||typeof TW!=='undefined'&&TW.on;
  if((ct-=dt)<=0){ct=.4;near_=null;for(const k of NK){const d=hyp(P.x-NAT[k].x,P.z-NAT[k].z),h=siege(k);if(d<185&&!away)start(k);if(d<120)near_=k;if(G[k])G[k].visible=d<300&&!h;if(h!==!!VIL.st[k]){VIL.st[k]=h;for(const e of OB[k]){const i=OBS.indexOf(e);if(h&&i>=0)OBS.splice(i,1);else if(!h&&i<0)OBS.push(e)}}}}
  if(Q_.length)step();VIL.vis=0;const C=cap(),V_=C<VIL.N?38:58;if(!(typeof CW!=='undefined'&&CW.on))return;
  for(const q of VIL.l){const d=q.k===near_&&!away&&!VIL.st[q.k]&&q.i<C?hyp(P.x-q.x,P.z-q.z):999;if(d>V_+12){drop(q);continue}
   if(!q.o){const L=CW.lookOf(opt(q.k,q.l));if(!L.ok||L.bad)continue;q.o=CW.mk(L,opt(q.k,q.l));q.o.g.scale.setScalar(q.sc);sc.add(q.o.g)}
   live(q,dt,d);const g=q.o.g;g.visible=d<V_;if(!g.visible)continue;VIL.vis++;g.position.set(q.x,hgt(q.x,q.z),q.z);g.rotation.y=q.r;const hz=d<16?1:d<30?2:4;q.ad+=dt;if(++q.fr%hz===0){anim(q.o,q.sp0,now,q.ad);q.ad=0}
   // 가까이 가면 가끔 먼저 말을 검
   if(d<6&&!q.bub&&(q.nt||0)<now&&!heat){q.nt=now+18+rnd(20);if(rnd()<.4)talk(q)}if(q.bub&&q.bub[1]<now)q.bub=null}};
 const talk=q=>{const l=SAY[q.w];q.bub=[l[q.s++%l.length],now+3.2];q.st=q.p?2.6:3.2};
 /* 누르면 말을 하고, 상점·대장간·마구간 사람은 창을 엶. 멀면 다가간 뒤에 */
 let goal=null;const act=q=>{goal=null;talk(q);SFX.ui();const own=q.k===S.nat;if(q.w==='shop'){if(own)open('shop');else toast('다른 나라 상점은 이용할 수 없습니다')}else if(q.w==='forge'){open('bag');toast('강화할 장비를 누르십시오')}else if(q.w==='mount')open('mount')};
 VIL.act=act;VIL.tap=(X,Y)=>{goal=null;if(!VIL.vis||typeof SG!=='undefined'&&SG.on&&SG.inz)return false;let b=null,m=1e9;for(const q of VIL.l){if(!q.o||!q.o.g.visible)continue;const d=hyp(q.x-P.x,q.z-P.z);if(d>30)continue;const y=hgt(q.x,q.z),a=proj(q.x,y+1.75,q.z),c=proj(q.x,y,q.z);if(!a||!c)continue;const h=M.max(26,c[1]-a[1]),w=M.max(16,h*.3);if(M.abs(X-a[0])<w&&Y>a[1]-10&&Y<a[1]+h+6){const z=hyp(q.x-cam.position.x,q.z-cam.position.z);if(z<m)m=z,b=q}}
  if(!b)return false;/* 바로 앞의 적을 누른 것이면 적이 먼저 */for(const u of units)if(!u.dead&&hyp(u.x-b.x,u.z-b.z)<2)return false;if(hyp(b.x-P.x,b.z-P.z)<4.5)act(b);else{auto=false;P.chase=0;tgt=null;route(b.x,b.z,2.6);goal=[b,now+25];hud()}return true};
 const follow=()=>{if(!goal)return;const[q,t]=goal;if(now>t||P.dead||auto||tgt||jx||jy||keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||!q.o){goal=null;return}q.wt=M.max(q.wt,.3);if(hyp(q.x-P.x,q.z-P.z)<3.6){path=[];dest=null;act(q)}};
 {const w0=worldTick;worldTick=(dt,t)=>{w0(dt,t);try{VIL.tick(dt);follow()}catch(e){if(!VIL.er){VIL.er=1;console.warn('마을',e)}}}}
 {const o0=overlay;overlay=dt=>{o0(dt);if(!VIL.vis||!started)return;for(const q of VIL.l){if(!q.o||!q.o.g.visible)continue;const d=hyp(q.x-P.x,q.z-P.z),sv=/shop|forge|mount/.test(q.w);if(d>(sv?16:q.bub?14:7))continue;const p=proj(q.x,hgt(q.x,q.z)+1.95,q.z);if(!p)continue;if(q.bub)bubble(q.bub[0],[p[0],p[1]+6]);else text(WHO[q.w],p[0],p[1]-2,sv?14:12,sv?'#ffe08a':'#dfe8d8')}}}
 VIL.G=G;VIL.Q=Q_;VIL.OB=OB;VIL.PPL=PPL;
}
