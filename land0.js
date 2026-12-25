/* 새 땅 여섯 곳의 모양: 옛 대륙 바깥을 두 배 가까이 넓힘. 땅 계산(world.js)보다 먼저 읽히며, 옛 땅의 자리는 그대로 둠 */
const XW=(()=>{
const M=Math,D=180/M.PI,FR=418,F2=FR*FR,CK=120,CN=50,CE=2.4;
/* 0 빙해 · 1 천년 숲 · 2 군도 · 3 초원 · 4 협곡 · 5 흑원. cl은 날씨와 빛을 정하는 옛 여섯 지역의 비중 */
const R=[
 {n:'북해 빙원',d:'바다까지 얼어붙은 땅',k:10,cl:[1,0,0,0,0,0],z:[[70,-545,'서릿발 들'],[-200,-610,'얼음 무덤']],L:[-70,-742,'빙백궁'],g:.06,col:[.92,.96,1]},
 {n:'천년 숲',d:'나무가 하늘을 가린 태고의 숲',k:11,cl:[0,0,.12,0,.42,0],z:[[-430,-440,'이끼 골'],[-640,-560,'고목 그늘']],L:[-610,-385,'세계수'],g:1,col:[.42,.56,.34]},
 {n:'해무 군도',d:'안개 속에 떠 있는 섬들',k:12,cl:[0,0,0,0,0,1],z:[[-615,95,'첫째 섬'],[-520,395,'넷째 섬']],L:[-690,262,'바다 신문'],g:.8,col:[.72,.72,.50]},
 {n:'금빛 초원',d:'옛 왕들이 잠든 끝없는 풀밭',k:13,cl:[0,0,0,0,0,0],z:[[-70,560,'말무덤 언덕'],[130,650,'바람 벌']],L:[10,738,'선돌 고리'],g:1.05,col:[.80,.66,.32]},
 {n:'붉은 협곡',d:'피처럼 붉은 절벽의 미로',k:14,cl:[0,1,0,0,0,0],z:[[345,430,'붉은 문턱'],[285,625,'메아리 골']],L:[392,566,'하늘 다리'],g:.05,col:[.74,.36,.22]},
 {n:'귀곡 흑원',d:'용의 뼈가 묻힌 검은 벌판',k:15,cl:[0,0,.25,.35,0,0],z:[[325,-450,'재의 문'],[290,-655,'귀곡 벌']],L:[386,-560,'용의 무덤'],g:.10,col:[.30,.27,.36]}];
/* 옛 산맥을 넘는 고갯길 다섯 (각도) */
const PA=[165.7,-134.3,-14.3,45.7,137].map(a=>a/D),PG=PA.map(a=>({a,i:[M.sin(a)*362,M.cos(a)*362],o:[M.sin(a)*478,M.cos(a)*478]}));
const PR=[0,1,3,4,5];// 고개마다 이어지는 새 땅
const pd=(x,z)=>{let d=99;for(const a of PA){const s=M.sin(a),c=M.cos(a);if(x*s+z*c>0){const q=M.abs(x*c-z*s);if(q<d)d=q}}return d};
const Z=(i,j)=>R[i].z[j],P=(i)=>PG[i].o,RS=[];
const ln=(...p)=>{for(let i=1;i<p.length;i++)RS.push([p[i-1][0],p[i-1][1],p[i][0],p[i][1]])};
for(const p of PG){const k=436/478;ln([p.o[0]*k,p.o[1]*k],p.o)}// 고개 끝과 새 길 사이
ln(P(0),Z(0,0),[-20,-585],Z(0,1),[-150,-700],R[0].L);ln(Z(0,0),[190,-600],Z(5,1));
ln(P(1),Z(1,0),[-520,-430],[-590,-418]);ln(Z(1,0),[-520,-540],Z(1,1));ln(Z(0,1),[-330,-600],[-440,-590],[-520,-540]);
ln([-590,-418],[-690,-330],[-690,-190],[-640,-60],Z(2,0),[-655,190],[-672,250]);ln([-655,190],[-590,300],Z(2,1),[-470,480],[-330,540],[-200,570],Z(3,0));
ln(Z(2,1),[-610,418],[-690,405]);ln(P(2),Z(3,0),[20,620],Z(3,1));ln([20,620],[12,712]);ln(Z(3,1),[210,650],Z(4,1));
ln(P(3),Z(4,0),[318,520],Z(4,1));ln([318,520],[366,552]);ln(P(4),Z(5,0),[318,-545],Z(5,1));ln([318,-545],[366,-556]);
const sg=(q,x,z)=>{const dx=q[2]-q[0],dz=q[3]-q[1];let t=((x-q[0])*dx+(z-q[1])*dz)/(dx*dx+dz*dz);t=t<0?0:t>1?1:t;const a=x-q[0]-dx*t,b=z-q[1]-dz*t;return M.sqrt(a*a+b*b)};
const rd=(x,z,l=RS)=>{let d=99;for(const q of l){const e=sg(q,x,z);if(e<d)d=e}return d};
/* 섬: x,z,반지름 · 왕의 무덤: x,z,반지름,높이 · 얼음 호수 */
const IS=[[-615,95,80],[-662,192,46],[-694,264,54],[-590,312,56],[-520,395,82],[-466,484,54],[-700,410,62],[-640,530,62],[-742,150,34],[-425,330,40],[-345,545,60],[-540,220,36],[-740,600,44],[-520,640,50],[-430,690,34],[-480,120,26]],
 TM=[[-150,650,21,9],[-115,690,16,7],[-190,610,14,6],[60,560,17,7],[95,590,12,5],[205,560,19,8],[230,730,22,9],[-60,730,15,6],[180,715,13,5],[-215,700,18,8]],LK=[-40,-650,82];
const SG=[[30,62,4],[62,120,6],[120,152,5],[152,180.1,0],[-180.1,-155,0],[-155,-94,1],[-94,-28,2],[-28,30,3]];
const W=new Float64Array(7),wt=(x,z)=>{const a=M.atan2(x,z)*D+(vn(x*.012+5,z*.012+3)-.5)*11;W.fill(0);let s=0;for(const[p,q,i]of SG){const e=5,u=M.min(p<-180?9:a-p+e,q>180?9:q-a+e);if(u>0){const v=u>=2*e?1:u/(2*e);W[i]+=v;s+=v}}if(!s){W[0]=1;s=1}for(let i=0;i<7;i++)W[i]/=s;return W};
const H=[0,0,0],// 높이, 막힘, 길 거리
 cell=(x,z,l=RS)=>{const w=wt(x,z),q=rd(x,z,l),rf=.25+.75*ss(3,15,q),rm=ss(6,20,q),b=fbm(x*.017+9,z*.017+4)-.42,g0=1-M.abs(fbm(x*.024+5,z*.024)*2-1);let f=1;
  for(const r of R){for(const e of r.z){const dx=x-e[0],dz=z-e[1];if(dx<48&&dx>-48&&dz<48&&dz>-48)f*=ss(17,40,M.sqrt(dx*dx+dz*dz))}const dx=x-r.L[0],dz=z-r.L[1];if(dx<62&&dx>-62&&dz<62&&dz>-62)f*=ss(26,50,M.sqrt(dx*dx+dz*dz))}
  const fb=(.15+.85*f)*rf,fm=f*rm;let h=0,m=0;
  if(w[0]>0){const k=1-ss(LK[2]-20,LK[2],hyp((x-LK[0])/1.3,z-LK[1])),c=ss(.60,.665,vn(x*.02+40,z*.02+7))*fm*(1-k);h+=w[0]*((1.6+(b*10+g0*g0*g0*5)*fb)*(1-k)-1*k+c*(11+4*b));m+=w[0]*c}
  if(w[1]>0){const c=ss(.70,.75,vn(x*.022+70,z*.022+19))*fm;h+=w[1]*((b*13+g0*2.4)*fb+c*9);m+=w[1]*c}
  if(w[2]>0){let k=0;const n=(vn(x*.045,z*.045+8)-.5)*16;for(const e of IS){const dx=x-e[0],dz=z-e[1],r=e[2]*1.15;if(dx<r&&dx>-r&&dz<r&&dz>-r)k=M.max(k,1-ss(e[2]*.5,e[2],M.sqrt(dx*dx+dz*dz)+n))}const s=M.max(k*8.6+k*b*7*fb,5*(1-ss(4,10,q)));h+=w[2]*(-6.6+s)}
  if(w[3]>0){let t=0;for(const e of TM){const dx=x-e[0],dz=z-e[1],d=(dx*dx+dz*dz)/(e[2]*e[2]);if(d<1)t=M.max(t,e[3]*M.pow(1-d,1.3))}h+=w[3]*(1+(b*7+g0)*fb+t)}
  if(w[4]>0){const c=vn(x*.0165+11,z*.0165+23)*.74+vn(x*.041,z*.041+6)*.26,k=ss(.435,.47,c)*fm,k2=ss(.54,.575,c)*fm;h+=w[4]*(b*4*fb+k*(12+b*5)+k2*9);m+=w[4]*k}
  if(w[5]>0){const c=1-M.abs(vn(x*.0175+3,z*.0175+51)*2-1),k=ss(.86,.93,c)*fm;h+=w[5]*((b*9+g0*g0*4)*fb+k*(8+g0*5));m+=w[5]*k}
  // 땅끝: 높은 산으로 두르고 그 너머는 가라앉힘. 섬 쪽은 바다가 이어짐
  {const E=M.min(437-x,x+782,782-z,z+782)+(vn(x*.03,z*.03+17)-.5)*20,e=(1-ss(0,38,E))*(1-w[2]);if(e>0){h+=e*(5+g0*g0*g0*25)-ss(16,46,-E)*46*(1-w[2]);m=M.max(m,E<17?1:0)}else if(E<6)m=1}
  if(w[6]>0){h+=w[6]*(6+g0*g0*18);if(w[6]>.3)m=1}
  H[0]=h;H[1]=m;H[2]=q;return H};
const lnd=(x,z)=>{const w=wt(x,z);return 1-w[6]},LND=(x,z)=>{const a=M.atan2(x,z)*D;return 1-ss(57,66,a)*(1-ss(112,121,a))};
/* 옛 산맥에서 새 땅으로 이어지는 높이 */
const raw=(x,z,r)=>{if(r>452&&x<439)return cell(x,z)[0];const k=LND(x,z),t=ss(FR,452,r)*k;let h=hOut(x,z,r);if(t<=0)return h;const w=bioW0(x,z);h+=ss(428,456,r)*24*(1-(w?w[5]:0))*k;return h*(1-t)+cell(x,z)[0]*t};
const ps=(x,z)=>ss(6,17,pd(x,z));
const far=(x,z)=>x<490&&x*x+z*z>F2;
/* 땅 한 조각(120걸음)의 높이·막힘·길 거리. 가까워지면 조금씩 미리 셈 */
const G=new Map(),NG=CN+3,key=(i,j)=>(i+9)*64+j+9,ci=v=>M.floor((v+480)/CK);
function*mk(i,j){const g={h:new Float32Array(NG*NG),m:new Uint8Array(NG*NG),r:new Uint8Array(NG*NG),i,j},x0=i*CK-480,z0=j*CK-480,l=RS.filter(q=>M.min(q[0],q[2])<x0+CK+40&&M.max(q[0],q[2])>x0-40&&M.min(q[1],q[3])<z0+CK+40&&M.max(q[1],q[3])>z0-40);
 for(let b=0;b<NG;b++){for(let a=0;a<NG;a++){const x=x0+(a-1)*CE,z=z0+(b-1)*CE,k=b*NG+a,r=M.sqrt(x*x+z*z);let h,m,q;if(r<=452){h=raw(x,z,r);m=pd(x,z)<7?0:1;q=rd(x,z,l)}else{const c=cell(x,z,l);h=c[0];m=c[1];q=c[2]}g.h[k]=h;g.m[k]=m*255;g.r[k]=M.min(255,q*8)}if(b%3===2)yield 0}
 G.set(key(i,j),g);return g}
let lk=-1e9,lv=[0,0,0,0];
/* 어디서나 같은 값: 조각이 있으면 읽고, 없으면 네 귀퉁이만 바로 셈 */
const h=(x,z)=>{const u=(x+480)/CE,v=(z+480)/CE,a=M.floor(u),b=M.floor(v),s=u-a,t=v-b,i=M.floor(a/CN),j=M.floor(b/CN),g=G.get(key(i,j));if(g){const k=(b-j*CN+1)*NG+a-i*CN+1,A=g.h;return(A[k]*(1-s)+A[k+1]*s)*(1-t)+(A[k+NG]*(1-s)+A[k+NG+1]*s)*t}
 const c=a*4096+b;if(c!==lk){lk=c;const f=(p,q)=>{const X=p*CE-480,Z_=q*CE-480;return raw(X,Z_,M.sqrt(X*X+Z_*Z_))};lv=[f(a,b),f(a+1,b),f(a,b+1),f(a+1,b+1)]}return(lv[0]*(1-s)+lv[1]*s)*(1-t)+(lv[2]*(1-s)+lv[3]*s)*t};
const blk=(x,z)=>{const g=G.get(key(ci(x),ci(z)));if(g){const a=M.round((x+480)/CE)-g.i*CN+1,b=M.round((z+480)/CE)-g.j*CN+1;return g.m[b*NG+a]/255}return cell(x,z)[1]};
const own=(i,j)=>i<0||j<0||i>7||j>7||((i<1||i>6)&&(j<2||j>5)&&!((i<1||i>6)&&(j===2||j===5)))||((j<1||j>6)&&(i<2||i>5));// 통째로 새 땅인 조각
return{R,PG,PR,RS,IS,TM,LK,CK,CN,CE,NG,F2,G,wt,rd,pd,cell,raw,ps,far,mk,h,blk,key,ci,own,LND,MW:830,
 roads:()=>RS.concat([[...pol(REG[3].a+.10,254),...pol(PA[4],330)],[...pol(PA[4],330),...PG[4].o]],[0,1,2,3].map(i=>{const p=PG[i],q=[p.i[0]*.89,p.i[1]*.89];return[...q,...p.o]})),
 bio:(x,z)=>{const w=wt(x,z),o=[0,0,0,0,0,0];let s=0;for(let i=0;i<6;i++)if(w[i]>0)for(let k=0;k<6;k++){o[k]+=w[i]*R[i].cl[k];s+=w[i]*R[i].cl[k]}return s>.02?o:null},
 at:(x,z)=>{const w=wt(x,z);let m=0;for(let i=1;i<6;i++)if(w[i]>w[m])m=i;return m},
 walk:(x,z)=>{const r2=x*x+z*z;if(r2<204304)return x<439&&pd(x,z)<7;if(x>430||x<-772||z>772||z<-772)return false;return blk(x,z)<.38&&h(x,z)>-2.75},
 trail:()=>false,places:()=>[]}})();
