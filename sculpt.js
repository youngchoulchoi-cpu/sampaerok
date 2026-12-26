/* 얼굴 빚기: 얼굴의 부위 하나하나를 좌우·위아래·앞뒤로 밀고 당김.
   K 는 저장 순서라서 새 부위는 반드시 맨 뒤에만 더함. 값은 -20~20, 20일 때 움직이는 거리가 amp(mm)
   자리는 정수리에서 아래로, 머리 가운데에서 옆·앞으로 잰 mm: [여자, 남자] */
const SCP=(()=>{const U={P:{
 fh:{n:'이마',g:'l',c:[[0,66,82],[0,76,104]],r:[34,20,30],amp:[0,0,9]},
 gl:{n:'미간',g:'n',c:[[0,93,83],[0,102,106]],r:[13,8,20],amp:[0,0,7]},
 na:{n:'콧대',g:'n',c:[[0,107,80],[0,119,101]],r:[8,10,20],lo:19,amp:[0,0,9]},
 nb:{n:'콧대 옆면',g:'n',c:[[7,115,77],[8.5,127,98]],r:[5,13,14],pr:1,amp:[4,0,0]},
 dr:{n:'콧등',g:'n',c:[[0,125,87],[0,138,109]],r:[8,9,18],amp:[0,0,7]},
 tp:{n:'코끝',g:'n',c:[[0,141,97],[0,155,119]],r:[10,10,16],amp:[0,7,9]},
 al:{n:'콧볼',g:'n',c:[[13,143,82],[15.5,158,101]],r:[7,8,13],pr:1,amp:[6,6,5]},
 cl:{n:'인중',g:'m',c:[[0,155,87],[0,174,108]],r:[9,6,14],amp:[0,0,5]},
 ey:{n:'눈',g:'e',c:[[29.4,105,68],[31.6,116,88]],r:[17,14,30],hi:24,pr:1,pl:1.75,amp:[8,8,6]},
 ic:{n:'눈 앞머리',g:'e',c:[[15.5,107.5,68],[18,119,88]],r:[6,6,14],pr:1,amp:[5,5,0]},
 oc:{n:'눈꼬리',g:'e',c:[[42,104,60],[47,114.5,78]],r:[8,7,16],pr:1,amp:[6,7,0]},
 ul:{n:'윗눈꺼풀',g:'e',c:[[29,100,74],[32,111,93]],r:[11,4.6,13],pr:1,amp:[0,5,4]},
 ll:{n:'눈밑',g:'e',c:[[29,111,73],[32,123,91]],r:[11,5,13],pr:1,amp:[0,5,5]},
 br:{n:'눈썹 앞',g:'b',c:[[14,93,80],[18,102.5,102]],r:[11,8,18],pr:1,amp:[5,8,7]},
 bo:{n:'눈썹 꼬리',g:'b',c:[[38,92,68],[42,102,88]],r:[13,9,20],pr:1,amp:[5,9,7]},
 up:{n:'윗입술',g:'m',c:[[0,165,90],[0,186,113]],r:[15,5.5,11],amp:[0,5,7]},
 lp:{n:'아랫입술',g:'m',c:[[0,180,86],[0,201,108]],r:[14,6.5,11],amp:[0,5,7]},
 mc:{n:'입꼬리',g:'m',c:[[21.5,171.5,76],[23.5,193,96]],r:[10,9,16],pr:1,amp:[5,5.5,5]},
 mo:{n:'입 전체',g:'m',c:[[0,172,84],[0,194,106]],r:[24,15,24],pl:1.8,amp:[0,9,8]},
 ck:{n:'광대',g:'l',c:[[46,126,58],[50,138,76]],r:[18,14,26],pr:1,amp:[8,8,9]},
 fc:{n:'앞볼',g:'l',c:[[30,137,70],[34,152,90]],r:[14,14,22],pr:1,amp:[6,7,9]},
 bu:{n:'볼살',g:'l',c:[[42,160,52],[46,180,70]],r:[17,17,28],pr:1,amp:[10,6,9]},
 ja:{n:'턱 모서리',g:'l',c:[[50,178,20],[56,196,30]],r:[22,20,30],pr:1,amp:[12,10,8]},
 jl:{n:'턱선',g:'l',c:[[30,198,55],[36,220,74]],r:[16,14,24],pr:1,amp:[10,9,7]},
 ch:{n:'턱끝',g:'l',c:[[0,198,77],[0,222,99]],r:[17,13,24],amp:[0,12,11]},
 te:{n:'관자놀이',g:'l',c:[[60,88,40],[65,96,56]],r:[17,24,30],pr:1,amp:[8,0,0]},
 ea:{n:'귀',g:'l',c:[[76,125,-5],[85,138,-2]],r:[13,30,22],pr:1,amp:[10,9,6]}}};
 const A='xyz',M=Math,ss_=(a,b,x)=>{x=M.max(0,M.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};U.K=[];for(const k in U.P)for(let i=0;i<3;i++)if(U.P[k].amp[i])U.K.push(k+'_'+A[i]);
 U.K.push('mu','dl');/* 화장 정도: 자리는 여기 고정, 새 부위는 이 뒤로 *//* 바탕 골격: 한국인 얼굴에 혼혈 느낌. 깊은 눈매, 눈 사이부터 높은 콧대, 눈썹뼈와 앞광대, 정돈된 턱선. 고른 값에 더해짐 [남, 여] */
 U.B=[{gl_z:5,na_z:10,dr_z:3,tp_z:3,al_x:-4,br_z:10,bo_z:7,ey_z:-7,ul_y:4,ul_z:-7,oc_x:4,ck_z:4,bu_x:-6,ja_x:5,ch_z:6,ch_y:-3,up_z:2,lp_z:3},{gl_z:2,na_z:10,dr_z:3,nb_x:-4,tp_z:4,tp_y:3,al_x:-6,br_z:7,br_y:-2,bo_z:5,bo_y:8,ey_z:-9,ul_y:1,ul_z:-5,ll_z:3,oc_x:9,oc_y:5,ic_x:-3,fc_z:3,ck_z:4,ck_x:-4,bu_x:-6,ja_x:-6,jl_x:-4,ch_z:4,up_z:2,lp_z:2}];
 U.val=(ap,i)=>(ap.v[16+i]||0)+(U.B[ap.s?1:0][U.K[i]]||0);U.has=()=>true;U.idx=k=>16+U.K.indexOf(k);
 // 머리 자리표: 정수리 높이와 앞뒤 가운데
 const fr=lk=>{if(lk.fr)return lk.fr;const q=lk.head.find(q=>(q.userData.mt0||q.userData.mt)==='skin'),F=lkS_(q),p=lk.geo.get(q).attributes.position,N=p.count;let T_=-9,a=9,b=-9;for(let i=0;i<N;i++)T_=M.max(T_,p.getY(i)*F[5]+F[13]);for(let i=0;i<N;i++)if(p.getY(i)*F[5]+F[13]>T_-.14){const z=p.getZ(i)*F[10]+F[14];a=M.min(a,z);b=M.max(b,z)}return lk.fr=[T_,(a+b)/2]};U.fr=fr;
 // 부위의 힘이 닿는 정도: 가운데 1, 멀수록 부드럽게 0. pl 은 가운데가 평평한 것(눈·입 전체를 모양 그대로 옮김)
 const wt=(d,c,x,y,z,sx)=>{const dy=y-c[1],a=(x-sx*c[0])/d.r[0],b=dy/(d.lo&&dy>0?d.lo:d.hi&&dy<0?d.hi:d.r[1]),e=(z-c[2])/d.r[2],q=a*a+b*b+e*e;if(d.pl){const r=M.sqrt(q);return r<=1?1:1-ss_(1,d.pl,r)}return q>7?0:M.exp(-q*.8)*(1-ss_(4.5,7,q))};
 const WM=new WeakMap(),EC=[[29.4,105,62.8],[31.6,116,82.4]],ER=[13.1,14.7];
 // 부위마다 움직일 점과 세기를 한 번만 셈
 const tab=(m,g,F,f,T_,c0)=>{let t=WM.get(g);if(t)return t;const p=g.attributes.position,N=p.count,X=new Float32Array(N*3);for(let i=0;i<N;i++){X[i*3]=(p.getX(i)*F[0]+F[12])*1e3;X[i*3+1]=(T_-p.getY(i)*F[5]-F[13])*1e3;X[i*3+2]=(p.getZ(i)*F[10]+F[14]-c0)*1e3}
  const L={};for(const k in U.P){const d=U.P[k],c=d.c[f?0:1],I=[],W=[],S=[];for(let i=0;i<N;i++){const x=X[i*3],y=X[i*3+1],z=X[i*3+2];if(y>262)continue;const a=wt(d,c,x,y,z,1),b=d.pr?wt(d,c,x,y,z,-1):0;if(a+b>.004){I.push(i);W.push(M.min(1,a+b));S.push(d.pr?a-b:0)}}L[k]=[I,W,S]}
  t={X,N,L};if(m==='skin'){t.e=[];for(let i=0;i<N;i++)for(const s of[1,-1]){const c=EC[f?0:1],r=M.hypot(X[i*3]-s*c[0],X[i*3+1]-c[1],X[i*3+2]-c[2]);if(r<ER[f?0:1]+5)t.e.push([i,s,r])}}WM.set(g,t);return t};
 // 한 점의 움직임 (눈알처럼 통째로 옮길 것에 씀)
 const at=(ap,x,y,z,no)=>{const o=[0,0,0],f=ap.s?0:1;U.K.forEach((n,i)=>{const v=U.val(ap,i);if(!v||n==='mu'||n==='dl')return;const[k,a]=n.split('_'),j=A.indexOf(a),d=U.P[k];if(no&&no.includes(k))return;const p=wt(d,d.c[f],x,y,z,1),q=d.pr?wt(d,d.c[f],x,y,z,-1):0;o[j]+=v/20*d.amp[j]*(j?M.min(1,p+q):p-q)});return o};
 /* a 에 더함: 앞뒤·위아래는 그대로, 좌우는 바깥쪽이 + */
 U.add=(ap,m,q,g,F,a,k,lk)=>{const[T_,c0]=fr(lk),f=ap.s?1:0,t=tab(m,g,F,f,T_,c0),N=t.N,D=new Float32Array(N*3);
  if(m==='eye'){const c=EC[f?0:1],l=at(ap,c[0],c[1],c[2],['ic','oc','ul','ll','nb']);for(let i=0;i<N;i++){const s=t.X[i*3]>0?1:-1;D[i*3]=l[0]*s;D[i*3+1]=l[1];D[i*3+2]=l[2]}}
  else{U.K.forEach((n,i)=>{const v=U.val(ap,i);if(!v||n==='mu'||n==='dl')return;const[b,e]=n.split('_'),j=A.indexOf(e),w=v/20*U.P[b].amp[j],[I,W,S]=t.L[b],Q=j?W:S;for(let h=0;h<I.length;h++)D[I[h]*3+j]+=Q[h]*w});
   // 눈꺼풀은 눈알 속으로 파고들지 않음
   if(m==='skin'){const c=EC[f?0:1],l=at(ap,c[0],c[1],c[2],['ic','oc','ul','ll','nb']);for(const[i,s,r]of t.e){const x=t.X[i*3]+D[i*3]-s*(c[0]+l[0]),y=t.X[i*3+1]-D[i*3+1]-(c[1]-l[1]),z=t.X[i*3+2]+D[i*3+2]-(c[2]+l[2]),d=M.hypot(x,y,z)||1;const R_=M.min(r,ER[f?0:1]+1.4);if(d<R_){const u=R_/d-1;D[i*3]+=x*u;D[i*3+1]-=y*u;D[i*3+2]+=z*u}}}}
  const u=k*1e-3;for(let i=0;i<N*3;i++)a[i]+=D[i]*u};
 return U})();
