/* 구천의 탑 원형 투기장과 관중: 하늘에 뜬 경기장, 사람·환수·정령·신, 별로 이루어진 절대좌.
   관중의 움직임은 모두 그래픽 쪽에서 계산하고, 여기서는 분위기 숫자 몇 개만 바꿈 */
const AU={on:0,ok:0,g:null,c:0,b:0,h:0,E:null,ms:0};
{const M=Math,N8=22.5*M.PI/180,CALM=matchMedia('(prefers-reduced-motion: reduce)').matches,F=24,NH=22,BW=33,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},nap=(ms=0)=>new Promise(r=>setTimeout(r,ms));
/* ───────── 1. 모형 자료 풀기 ───────── */
let RAW=null;const getRaw=()=>RAW||(RAW=(async()=>{const J=await(await FGET('tw_aud.json')).json(),s=J.d;J.d=0;let u;if(Uint8Array.fromBase64)u=Uint8Array.fromBase64(s);else{const b=atob(s);u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i)}
 J.u=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());return J})().catch(e=>{RAW=null;throw e}));
function geo(J,m){const u=J.u,n=m.n,P_=new Float32Array(n*3),k=m.sc*8/65535;let o=m.o;for(let c=0;c<3;c++){let v=0;for(let i=0;i<n;i++){const z=u[o+i]|u[o+n+i]<<8;v=(v+((z>>1)^-(z&1)))|0;P_[i*3+c]=m.lo[c]+v*k}o+=n*2}
 const C=new Uint8Array(n*4),K=new Uint8Array(n*4);for(let c=0;c<4;c++){let v=0;for(let i=0;i<n;i++){v=(v+u[o+i])&255;C[i*4+c]=v}o+=n}for(let c=0;c<4;c++){for(let i=0;i<n;i++)K[i*4+c]=u[o+i];o+=n}
 const t=m.t,I=new Uint16Array(t);let v=0;for(let i=0;i<t;i++){const z=u[o+i]|u[o+t+i]<<8;v=(v+((z>>1)^-(z&1)))&65535;I[i]=v}
 const N=new Float32Array(n*3);for(let i=0;i<t;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,x=P_[b]-P_[a],y=P_[b+1]-P_[a+1],z=P_[b+2]-P_[a+2],p=P_[c]-P_[a],q=P_[c+1]-P_[a+1],r=P_[c+2]-P_[a+2],X=y*r-z*q,Y=z*p-x*r,Z=x*q-y*p;for(const j of[a,b,c]){N[j]+=X;N[j+1]+=Y;N[j+2]+=Z}}const N8_=new Int8Array(n*4);for(let i=0;i<n;i++){const l=M.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let c=0;c<3;c++)N8_[i*4+c]=N[i*3+c]/l*127}
 return{P:P_,N:N8_,C,K,I,n,t}}
/* ───────── 2. 동작 미리 굽기: 뼈마다 3칸, 동작마다 25줄 ───────── */
const UPQ=new T.Quaternion(),qa=()=>new T.Quaternion(),dir=(x,y,z)=>V(x,y,z).normalize(),eq=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ')),Sn=M.sin,CO=M.cos,TA=M.PI*2;
// 사람 동작: 팔다리는 뻗을 방향으로 적음. u=0..1
const HC=[
 u=>({sp:[.02+Sn(u*TA)*.015,Sn(u*TA)*.08,Sn(u*TA)*.03],hd:[Sn(u*TA*2)*.05,Sn(u*TA)*.45,0],aL:[[.22,-1,.05],[.12,-1,.22]],aR:[[-.22,-1,.05],[-.12,-1,.22]],hx:Sn(u*TA)*.02}),
 u=>({sp:[.04,-.18+Sn(u*TA)*.06,.02],hd:[.05*Sn(u*TA*3),.75+.12*Sn(u*TA*2),.05],aL:[[.25,-1,.1],[.1,-1,.3]],aR:[[-.3,-.9,.25],[-.15+.25*Sn(u*TA*2),.1+.35*Sn(u*TA*4),1]],hx:.02}),
 u=>{const p=Sn(u*TA*2),j=M.max(0,p);return{y:j*.20,kn:.10+M.max(0,-p)*.42+j*.12,sp:[-.06-.08*j,0,.05*Sn(u*TA)],hd:[-.22,.1*Sn(u*TA),0],aL:[[.42-.12*j,.75+.35*j,.12],[.22+.25*(1-j),1,.10+.4*(1-j)]],aR:[[-.42+.12*j,.75+.35*j,.12],[-.22-.25*(1-j),1,.10+.4*(1-j)]]}},
 u=>{const w=Sn(u*TA*2);return{kn:.06,sp:[-.03,.05*w,-.10+.05*w],hd:[-.12,.12*w,.10],aL:[[.35,-.85,.1],[-.35,-.35,.8]],aR:[[-.35-.15*w,1,.1],[.05-.75*w,1,.12]],hx:.03*w}},
 u=>{const c=.5+.5*Sn(u*TA*4),d=.03+.13*c;return{kn:.05+.03*c,sp:[.05,.06*Sn(u*TA),0],hd:[-.08,.1*Sn(u*TA),.05*Sn(u*TA)],aL:[[.42,-.72,.62],[-.62+d*2.2,.52,.75]],aR:[[-.42,-.72,.62],[.62-d*2.2,.52,.75]]}},
 u=>{const p=M.max(0,Sn(u*TA*2)),q=1-p;return{y:p*.05,kn:.12+.18*q,sp:[-.02+.10*q,.16,.08],hd:[-.16,-.1,0],aL:[[.4,-.7,-.2],[.1,-.25,1]],aR:[[-.30-.1*q,.55+.55*p-.5*q,.35],[-.05,1,.25*q]]}},
 u=>{const p=.5+.5*Sn(u*TA*3);return{kn:.10,sp:[.20+.08*p,.22,0],hd:[-.12,.30*Sn(u*TA*2),.0],aL:[[.45,-.6,-.35],[-.3,-.5,.7]],aR:[[-.18,-.18+.10*p,1],[-.10+.05*p,.02+.26*p,1]]}},
 u=>{const p=Sn(u*TA),q=M.max(0,p);return{kn:.08,sp:[.12+.05*p,.1*p,0],hd:[.08,.42*Sn(u*TA*2),0],aL:[[.55,-.35+.35*q,.6],[.35,-.35+1.2*q,.8]],aR:[[-.55,-.35+.35*q,.6],[-.35,-.35+1.2*q,.8]]}},
 u=>{const p=Sn(u*TA)*.03;return{kn:.10,sp:[-.10+p,0,0],hd:[.02,0,0],aL:[[.38,-.8,.55],[-.62,1.05,.42+p]],aR:[[-.38,-.8,.55],[.62,1.05,.42+p]]}},
 // 신: 옥좌에 앉음 / 한 손을 들어 치하 / 턱을 괴고 못마땅해함
 u=>({sit:1,sp:[.02+.02*Sn(u*TA),.04*Sn(u*TA),0],hd:[.12+.03*Sn(u*TA),.16*Sn(u*TA),0],aL:[[.62,-.80,.12],[.12,-.16,1]],aR:[[-.62,-.80,.12],[-.12,-.16,1]],ha:u*N8*4/3}),
 u=>({sit:1,sp:[-.03,.10,.02],hd:[.06,.08*Sn(u*TA),.05],aL:[[.62,-.80,.12],[.12,-.16,1]],aR:[[-.72,.12+.05*Sn(u*TA),.65],[-.30+.18*Sn(u*TA*2),1,.42]],ha:u*N8*4/3}),
 u=>({sit:1,sp:[.16,-.12,-.10],hd:[.10,.10,-.18+.04*Sn(u*TA)],aL:[[.55,-.62,.55],[-.80,.72,.28]],aR:[[-.62,-.80,.12],[-.12,-.16,1]],ha:u*N8*4/3})];
const HP=[-1,0,1,2,3,4,3,6,7,8,3,10,11,12,0,14,15,0,17,18,-1,-1];
function human(H,D){const h=H.map(a=>V(...a)),r=[];for(const[a,b]of[[7,8],[8,9],[11,12],[12,13],[14,15],[15,16],[17,18],[18,19]])r[a]=h[b].clone().sub(h[a]).normalize();const L=h[14].distanceTo(h[15])+h[15].distanceTo(h[16]),Lt=h[14].distanceTo(h[15]);
 return(c,u,put)=>{const p=HC[c](u),R=[],G=[],T_=[],q=(i,l)=>{const a=HP[i];R[i]=l;if(a<0){G[i]=l.clone();return}G[i]=G[a].clone().multiply(l);T_[i]=h[i].clone().sub(h[a]).applyQuaternion(G[a]).add(T_[a])},[sx,sy,sz]=p.sp;
  let kn=p.kn||.03,dy=(p.y||0)-L*(1-CO(kn));if(p.sit)dy=.74-h[0].y;R[0]=eq(sx*.2,sy*.2,0);G[0]=R[0].clone();T_[0]=h[0].clone().add(V(p.hx||0,dy,p.sit?-.12-h[0].z:0));for(const i of[1,2,3])q(i,eq(sx*.3,sy*.27,sz/3));const g3=G[3].clone(),dn=(d,s)=>dir(d[0],d[1],d[2]);q(4,eq(p.hd[0]*.3-sx*.3,p.hd[1]*.35,p.hd[2]*.3));q(5,eq(p.hd[0]*.7-sx*.3,p.hd[1]*.65,p.hd[2]*.7));
  for(const[s,a]of[[6,p.aL],[10,p.aR]]){const up=M.max(0,dir(...a[0]).y)*.35*(s===6?1:-1);q(s,eq(0,0,up));const iS=R[s].clone().invert(),d1=dn(a[0]).applyQuaternion(iS),d2=dn(a[1]).applyQuaternion(iS),r1=qa().setFromUnitVectors(r[s+1],d1);q(s+1,r1);q(s+2,qa().setFromUnitVectors(r[s+2],d2.applyQuaternion(r1.clone().invert())));q(s+3,qa())}
  for(const[s,e]of[[14,1],[17,-1]]){const gi=G[0].clone().invert(),d1=p.sit?dir(e*.30,-.16,1):dir(e*.05,-CO(kn),Sn(kn)),d2=p.sit?dir(e*.05,-1,.10):dir(0,-CO(kn),-Sn(kn)),r1=qa().setFromUnitVectors(r[s],d1.applyQuaternion(gi));q(s,r1);q(s+1,qa().setFromUnitVectors(r[s+1],d2.applyQuaternion(G[s].clone().invert())));q(s+2,G[s+1].clone().invert())}
  G[20]=qa();T_[20]=V();h[21]=h[21]||V(0,1.72,-.62);G[21]=eq(0,0,p.ha||0);T_[21]=h[21].clone();if(!h[20])h[20]=V();for(let i=0;i<NH;i++)put(i,G[i],T_[i],h[i])}}
// 환수 동작: 0 숨쉬며 둘러봄, 1 포효하며 앞발 들기, 2 고개 젓고 땅 긁기, 3 몸 낮추고 지켜봄
function beast(B,bird){const h=B.map(b=>V(b[1],b[2],b[3]));return(c,u,put)=>{const G=[],T_=[],E={},s=Sn(u*TA),s2=Sn(u*TA*2),k=c===1?ss(0,.25,u)*(1-ss(.7,1,u)):0;E[0]=[0,0,0];let y=0;
  if(c===0){E[5]=[.03*s,.32*s,0];E[6]=[.05*s2,.30*s,.04*s];E[4]=[.015*s2,.05*s,0]}else if(c===1){E[1]=[bird?-.15*k:-.42*k,0,0];y=k*(bird?.45:.05);E[5]=[-.42*k,0,0];E[6]=[-.30*k+.10*k*Sn(u*TA*7),0,0];for(const i of[17,25]){E[i]=[-.55*k-.2*k*Sn(u*TA*3+i),0,0];E[i+1]=[1.0*k,0,0]}for(const i of[13,21])E[i]=[.42*k,0,0]}
  else if(c===2){E[5]=[.35,.28*Sn(u*TA*3),0];E[6]=[.15,.32*Sn(u*TA*3+.4),.12*s];E[4]=[.12,0,0];E[17]=[-.3*M.max(0,Sn(u*TA*3)),0,0];E[18]=[.6*M.max(0,Sn(u*TA*3)),0,0]}else{E[5]=[.30,.05*s,0];E[6]=[-.12,.06*s,0];E[4]=[.10,0,0];y=-.03}
  for(let i=0;i<6;i++)E[7+i]=[c===1?-.18*k:.02*s,(c===2?.16:.12)*Sn(u*TA*(c===2?2:1)-i*.8),0];const f=bird?(c===1?Sn(u*TA*4)*.75*k:.0):(c===1?Sn(u*TA*3)*.5*k:0),fo=(c===1?1-k:1);for(const[i,e]of[[29,1],[31,-1]]){E[i]=[0,e*fo*1.05,e*(f+.12*k-fo*.18+.03*s)];E[i+1]=[0,e*fo*1.2,e*(f*.7-fo*.35)]}
  B.forEach((b,i)=>{const l=E[i]?eq(...E[i]):qa(),a=b[0];if(a<0){G[i]=l;T_[i]=h[i].clone();T_[i].y+=y}else{G[i]=G[a].clone().multiply(l);T_[i]=h[i].clone().sub(h[a]).applyQuaternion(G[a]).add(T_[a])}put(i,G[i],T_[i],h[i])})}}
const HF=T.DataUtils.toHalfFloat;
async function clips(J){const rigs=[],key={},row={};for(const s in J.sk){const k=JSON.stringify(J.sk[s].slice(0,20));if(key[k]===undefined){key[k]=rigs.length;rigs.push([human(J.sk[s]),HC.length])}row[s]=key[k]}for(const b in J.bsk){row[b]=rigs.length;rigs.push([beast(J.bsk[b],b==='phoenix'),4])}
 let n=0;const at=rigs.map(r=>{const v=n;n+=r[1]*(F+1);return v}),W=BW*3,D=new Uint16Array(W*n*4),v=V(),X=V(),Y=V(),Z=V(),m=new T.Matrix4();let t0=performance.now();
 for(let r=0;r<rigs.length;r++)for(let c=0;c<rigs[r][1];c++){for(let f=0;f<=F;f++){const y=at[r]+c*(F+1)+f;rigs[r][0](c,(f%F)/F,(b,q,t,h)=>{m.makeRotationFromQuaternion(q);const e=m.elements;v.copy(h).applyQuaternion(q);const o=(y*W+b*3)*4;D[o]=HF(e[0]);D[o+1]=HF(e[4]);D[o+2]=HF(e[8]);D[o+3]=HF(t.x-v.x);D[o+4]=HF(e[1]);D[o+5]=HF(e[5]);D[o+6]=HF(e[9]);D[o+7]=HF(t.y-v.y);D[o+8]=HF(e[2]);D[o+9]=HF(e[6]);D[o+10]=HF(e[10]);D[o+11]=HF(t.z-v.z)})}if(performance.now()-t0>7){await nap();t0=performance.now()}}
 const t=new T.DataTexture(D,W,n,T.RGBAFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;const o={};for(const k in row)o[k]=at[row[k]];return{t,row:o,W,n}}
/* ───────── 3. 셰이더 ───────── */
const U={uT:{value:0},uA:{value:null},uSz:{value:new T.Vector2(1,1)},uM:{value:new T.Vector4()},uS:{value:null},uW:{value:new T.Vector2(-9,0)},uL:{value:SUND.clone()},uSu:{value:new T.Color(1,.9,.7)},uSk:{value:new T.Color(.5,.6,.8)},uGd:{value:new T.Color(.3,.25,.2)},uRm:{value:new T.Color(.5,.6,1)},uSt:{value:1},uC0:{value:new T.Vector2(AX,0)}},fogU=()=>({fogColor:{value:new T.Color()},fogNear:{value:1},fogFar:{value:100}});
const VS=`uniform highp sampler2D uA;uniform vec2 uSz,uW,uC0;uniform float uT;uniform vec4 uM;uniform highp sampler2D uS;attribute vec4 aC,aB;attribute vec2 aS;varying vec3 vN,vC,vW,vO;varying vec4 vX;
#include <common>
#include <fog_pars_vertex>
mat4 bn(float b,float y){float x=b*3.;vec4 p=texture2D(uA,vec2((x+.5)/uSz.x,y)),q=texture2D(uA,vec2((x+1.5)/uSz.x,y)),r=texture2D(uA,vec2((x+2.5)/uSz.x,y));return mat4(p.x,q.x,r.x,0.,p.y,q.y,r.y,0.,p.z,q.z,r.z,0.,p.w,q.w,r.w,1.);}
float rw(float k,float s,float o){return(k+.5+fract(uT*s+o)*${F}.)/uSz.y;}
void main(){int sr_=int(aS.x+.5);vec4 iP=texelFetch(uS,ivec2(0,sr_),0),iS=texelFetch(uS,ivec2(1,sr_),0),iK=texelFetch(uS,ivec2(2,sr_),0),iV=texelFetch(uS,ivec2(3,sr_),0);
 // 흥분한 정도가 저마다의 문턱을 넘으면 환호·야유·숨죽임으로 넘어감
 float th=iV.w,wv=0.;if(uW.y>.01){float a=atan(iP.x-uC0.x,iP.z-uC0.y)-uW.x;a=abs(mod(a+3.14159,6.28318)-3.14159);wv=uW.y*smoothstep(.55,.15,a);}
 float c=max(smoothstep(th,th+.16,uM.x),wv),b=smoothstep(th,th+.16,uM.y),h=smoothstep(th*.6,th*.6+.2,uM.z);
 float k=iK.y,s=iV.y,w=c;if(b>w){k=iK.z;s=iV.z;w=b;}if(h*.95>w){k=iK.w;s=.4;w=h;}
 float y0=rw(iK.x,iV.x,iS.y),y1=rw(k,s,iS.y),u=aB.z/255.;mat4 m=bn(aB.x,y0)*u;if(u<.99)m+=bn(aB.y,y0)*(1.-u);if(w>.004){mat4 n=bn(aB.x,y1)*u;if(u<.99)n+=bn(aB.y,y1)*(1.-u);m=m*(1.-w)+n*w;}
 vec3 p=(m*vec4(position,1.)).xyz*iS.x;float cr=cos(iP.w),sr=sin(iP.w);mat3 R=mat3(cr,0.,-sr,0.,1.,0.,sr,0.,cr);
 vec4 mvPosition=viewMatrix*vec4(R*p+iP.xyz,1.);vN=R*mat3(m)*normal;vW=R*p+iP.xyz;vO=position;gl_Position=projectionMatrix*mvPosition;
 vec3 cl=aC.rgb*aC.rgb;float a=aC.a;vX=vec4(a,aB.w/255.,iS.zw);
#ifdef PPL
 if(iS.z<.5&&a>.25)cl*=texelFetch(uS,ivec2(a>.75?4:5,sr_),0).rgb*1.12;
#endif
#ifdef SKYG
 vX.w=iS.w;cl=texelFetch(uS,ivec2(4,sr_),0).rgb;if(aB.w>10.){vec4 q=projectionMatrix*(mvPosition+vec4(0.,0.,iS.x*.42,0.));gl_Position.z=q.z/q.w*gl_Position.w;}
#endif
 vC=cl;
 #include <fog_vertex>
}`;
const LIT=`uniform vec3 uL,uSu,uSk,uGd,uRm;vec3 lit(vec3 c,vec3 n,vec3 v){float d=dot(n,uL);vec3 l=mix(uGd,uSk,n.y*.5+.5)+uSu*(max(d,0.)*.9+max(d*.5+.5,0.)*.14);float f=pow(1.-max(dot(n,v),0.),3.);return c*l+uRm*f*(.10+.35*c)*(.45+.55*max(n.y+.3,0.));}`;
const FSH=`uniform sampler2D nz;uniform float uT,uSt;varying vec3 vN,vC,vW,vO;varying vec4 vX;
#include <common>
#include <fog_pars_fragment>
${LIT}
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,v)<0.)n=-n;
#ifdef SKYG
 // 별로 이루어진 몸: 속은 밤하늘, 가장자리는 빛, 뼈대는 별자리 선
 float f=pow(1.-max(dot(n,v),0.),2.6);vec3 q=vO*vec3(34.),g=floor(q),e=fract(q)-.5;float r=h3(g),st=smoothstep(.965,1.,r)*smoothstep(.36,.0,length(e))*(.5+.5*sin(uT*(1.+3.*h3(g+3.))+r*60.));
 q=vO*13.;g=floor(q);e=fract(q)-.5;r=h3(g+9.);st+=smoothstep(.93,1.,r)*smoothstep(.24,.0,length(e))*2.*(.6+.4*sin(uT*1.3+r*99.));
 float nb=.5+.5*sin(vO.y*3.1+vO.x*2.3+sin(vO.x*5.+uT*.12)*1.2);vec3 ng=mix(vec3(.006,.009,.034),vC*.15,nb*nb);vec3 c=ng+vC*vC*f*1.5+vC*f*.25+vec3(.9,.95,1.)*st*1.7+vC*vX.x*.30;if(vX.y>.5)c=mix(vC,vec3(1.),.45)*1.1;
 float a=smoothstep(.05,.75,vO.y)*uSt*(.90+.10*f);gl_FragColor=vec4(c*a,a*.95);
#else
 vec3 c=lit(vC,n,v);
#ifdef GOD
 if(vX.z>.5)c+=vC*step(.8,vX.x)*1.6;else{
 // 비단 무늬, 조각된 금, 옥좌의 결
 float al=vX.x,nn=texture2D(nz,vO.xy*1.9+vO.z*1.3).r,fr=pow(1.-max(dot(n,v),0.),2.5);if(al>.03&&al<.08){vec2 q=vec2(atan(vO.x,vO.z+.3)*7.,vO.y*9.);q.x+=.5*mod(floor(q.y),2.);vec2 g=fract(q)-.5;float rr=length(g),m=smoothstep(.05,.0,abs(rr-.24-.07*cos(atan(g.y,g.x)*6.)))+smoothstep(.09,.05,rr);c+=vec3(.95,.62,.22)*m*(.10+.45*max(dot(n,uL),0.)+fr*.4);c*=.80+.4*nn;}else if(al>.08){float w=sin(vO.y*46.+sin(vO.x*31.)*2.2)*sin(vO.x*52.+sin(vO.y*27.)*1.8);c*=(.50+.36*nn+.20*w)*mix(vec3(1.),vec3(1.05,.86,.62),step(c.b,c.r*.75));float sp=pow(max(dot(reflect(-uL,n),v),0.),14.);c+=vC*(sp*1.6+fr*.8)+vC*al*(.55+.35*sin(uT*1.2+vO.x*3.));}else c*=.82+.36*nn;c+=uRm*fr*.30;}
#endif
#ifdef PPL
 c+=vC*vX.z*step(.8,vX.x)*1.6;
#endif
#ifdef BAKE
 gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),1.);return;
#endif
 gl_FragColor=vec4(c,1.);
#endif
 #include <tonemapping_fragment>
 #include <encodings_fragment>
#ifndef SKYG
 #include <fog_fragment>
#endif
}`;
const mk=(def,o={})=>new T.ShaderMaterial({defines:def,vertexShader:VS,fragmentShader:FSH,uniforms:{...U,nz:{value:noiseT},...fogU()},fog:!def.SKYG&&!def.BAKE,side:T.DoubleSide,...o});
/* 멀리 있는 관중: 같은 모형을 그림판에 미리 찍어 한 번에 그림 */
const IU={uI:{value:null}},IV_=`uniform vec2 uW,uC0;uniform float uT;uniform vec4 uM;attribute vec4 aQ;attribute vec3 aT;varying vec2 vU;varying vec3 vL;uniform vec3 uL,uSu,uSk,uGd;
#include <common>
#include <fog_pars_vertex>
void main(){vec4 iP=vec4(position,aQ.x),iS=vec4(aQ.yzw,aT.x);vec2 uv=vec2(mod(aT.z,2.),floor(aT.z*.5));float th=iS.w,wv=0.;if(uW.y>.01){float a=iP.w+3.14159-uW.x;a=abs(mod(a+3.14159,6.28318)-3.14159);wv=uW.y*smoothstep(.5,.12,a);}
 float c=max(step(th,uM.x),step(.4,wv)),b=step(th,uM.y),h=step(th,uM.z*1.3),bt=step(.5,fract(uT*(1.5+th)+iS.y)),f=floor(fract(uT*.13+iS.y)*2.),y=0.;
 if(c>.5){f=(iS.y<.62?2.:4.)+bt;y=iS.y<.62?abs(sin((uT*(1.5+th)+iS.y)*3.14159*2.))*.16:0.;}else if(b>.5){f=6.;y=.03*bt;}else if(h>.5)f=7.;
 float cr=cos(iP.w),sr=sin(iP.w);vec3 p=vec3((uv.x-.5)*1.2,uv.y*2.4-.05+y,0.)*iS.x;p=vec3(cr*p.x,p.y,-sr*p.x);vec4 mvPosition=viewMatrix*vec4(p+iP.xyz,1.);gl_Position=projectionMatrix*mvPosition;
 float t=floor(iS.z/16.),r=iS.z-t*16.;vU=vec2((t*8.+f+uv.x)/32.,(r+uv.y)/16.);vec3 n=vec3(sr,.35,cr);vL=(mix(uGd,uSk,.72)+uSu*(max(dot(normalize(n),uL),0.)*.85+.16))*aT.y;
 #include <fog_vertex>
}`,IF_=`uniform sampler2D uI;varying vec2 vU;varying vec3 vL;
#include <common>
#include <fog_pars_fragment>
void main(){vec4 t=texture2D(uI,vU);if(t.a<.42)discard;vec3 c=t.rgb/max(t.a,.4);gl_FragColor=vec4(c*c*vL,1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
 #include <fog_fragment>
}`;
/* 정령과 불꽃: 카메라를 보는 판 한 장씩, 모양은 셰이더가 그림. 종류 0 불 1 물 2 바람 3 나무 4 화롯불 5 등불빛 6 별똥 */
const SV_=`uniform float uT;uniform vec4 uM;attribute vec4 iP,iS;varying vec2 vU;varying float vK,vR;void main(){vK=iS.y;vR=iS.z;vU=uv*2.-1.;float t=uT*(.5+.3*iS.z)+iS.z*40.;vec3 o=iP.xyz;float e=0.;if(iS.y<3.5){e=uM.x*.5;o+=vec3(sin(t*.7)*.9,sin(t*1.3)*.35+abs(sin(uT*4.+iS.z*20.))*e*.9,cos(t*.6)*.9);}vec4 m=viewMatrix*vec4(o,1.);vec2 p=position.xy;m.xy+=p*iS.x*(iS.y>3.5&&iS.y<4.5?vec2(1.,1.45):vec2(1.));gl_Position=projectionMatrix*m;}`,
SF_=`uniform float uT;uniform vec4 uM;uniform sampler2D nz;varying vec2 vU;varying float vK,vR;
void main(){vec2 u=vU;float t=uT+vR*30.;vec3 c;float a,k=vK;
 if(k>4.5){float r=length(u);a=pow(max(0.,1.-r),2.);gl_FragColor=vec4(vec3(1.,.58,.26)*a*.62,0.);return;}
 if(k>3.5){vec2 q=vec2(u.x*.5,u.y*.42-t*1.15);float n=texture2D(nz,q*.55+vR).r*.65+texture2D(nz,q*1.3).g*.35;float y=u.y*.5+.5;float w=mix(.62,.05,pow(y,.8));float f=smoothstep(w,w*.25,abs(u.x+(n-.5)*.75*y));f*=smoothstep(.0,.12,y)*smoothstep(1.,.35,y+(n-.5)*.9);c=mix(vec3(1.,.22,.03),vec3(1.,.78,.32),smoothstep(.25,.95,f))*f*1.7;gl_FragColor=vec4(c,f*.35);}
 else{vec2 p=u-vec2(0.,-.12);float w=texture2D(nz,vec2(u.x*.35+vR,u.y*.35-t*(k<.5?.5:.18))).r-.5;float tail=smoothstep(-.1,.95,p.y);p.x+=w*(k<1.5?.55:.9)*tail+sin(p.y*5.-t*3.)*.10*tail;float body=length(p*vec2(1.25+tail*1.6,p.y>0.?.62:1.12))-.36;float in_=smoothstep(.05,-.06,body),gw=exp(-max(body,0.)*5.5);
 vec3 a0=k<.5?vec3(1.,.30,.05):k<1.5?vec3(.10,.50,1.):k<2.5?vec3(.55,.95,.90):vec3(.35,.90,.25),a1=k<.5?vec3(1.,.80,.30):k<1.5?vec3(.65,.95,1.):k<2.5?vec3(.95,1.,1.):vec3(.90,1.,.55);
 c=mix(a0,a1,smoothstep(.1,-.32,body)+w*.5)*in_*.95+a0*gw*.42*(1.-in_);
 if(k>1.5&&k<2.5){float s=abs(length(u*vec2(1.,1.3))-.68+.10*sin(atan(u.y,u.x)*3.+t*4.));c+=a0*smoothstep(.06,.0,s)*.5;}
 if(k>2.5){for(int i=0;i<5;i++){float g=t*1.2+float(i)*1.2566;vec2 l=u-vec2(cos(g)*.72,sin(g)*.34);float d=length(l*vec2(1.,2.2));c+=a1*smoothstep(.13,.02,d)*.6;}}
 // 눈: 가끔 깜박이고, 신이 나면 웃는 눈
 float bl=step(.05,fract(t*.21));vec2 ey=vec2(abs(p.x)-.135,p.y+.02);float hp=step(.45,uM.x);float eo=length(ey*vec2(1.,mix(5.,.72,bl)))-.050,es=abs(length(ey+vec2(0.,.035))-.055)-.016+step(ey.y,-.035)*9.;float e=smoothstep(.018,-.012,mix(eo,es,hp));c=mix(c,vec3(.03,.02,.05),e*in_);a=max(in_*.85,gw*.15);gl_FragColor=vec4(c,a);}
 gl_FragColor.rgb=pow(1.-exp(-gl_FragColor.rgb*1.25),vec3(.62));gl_FragColor.rgb*=smoothstep(1.,.86,max(abs(vU.x),abs(vU.y)));}`;
/* 하늘: 구름바다·별하늘·폭풍·용암빛·극광·붉은 노을을 숫자로 오감 */
const KU={a:{value:new T.Color()},b:{value:new T.Color()},c:{value:new T.Color()},cl:{value:new T.Color()},cd:{value:new T.Color()},ls:{value:new T.Color()},q:{value:new T.Vector4()},fl:{value:0},uT:U.uT,nz:{value:noiseT},s:{value:SUND},su:U.uSu},
KF=`varying vec3 v;uniform vec3 a,b,c,cl,cd,ls,s,su;uniform vec4 q;uniform float uT,fl;uniform sampler2D nz;
float fb(vec2 p){return texture2D(nz,p).r*.56+texture2D(nz,p*2.17+.31).r*.28+texture2D(nz,p*4.9+.7).r*.16;}
float hs(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.55);}
void main(){vec3 d=normalize(v);float t=uT;vec3 k;float m=max(dot(d,s),0.);
 if(d.y>-.015){float y=max(d.y,0.);k=mix(b,a,smoothstep(.10,.62,y));k=mix(c,k,smoothstep(0.,.24,y));
  if(q.x>.01){vec3 p=d*150.,g=floor(p);float r=hs(g),z=length(fract(p)-.5);k+=vec3(.85,.92,1.)*step(.985,r)*smoothstep(.42,.05,z)*(.55+.45*sin(t*2.+r*900.))*q.x*smoothstep(.02,.2,y)*1.3;p=d*52.;g=floor(p);r=hs(g+7.);z=length(fract(p)-.5);k+=mix(vec3(1.,.82,.6),vec3(.65,.8,1.),hs(g))*step(.988,r)*smoothstep(.26,.0,z)*q.x*1.6;
   float w=dot(d,normalize(vec3(.5,.55,-.35)));float n=fb(d.xz*.55+d.y*.3);k+=(ls*.9+vec3(.10,.12,.22))*exp(-w*w*16.)*smoothstep(.30,.75,n)*q.x*.75;}
  if(q.y>.01){float an=atan(d.x,d.z);for(int i=0;i<2;i++){float f=float(i),n=texture2D(nz,vec2(an*.16+f*.4+t*.004,.2+f*.3)).r,h=.24+f*.14+(n-.5)*.42,st=texture2D(nz,vec2(an*2.2+f+n,t*.02)).g;float g=smoothstep(-.015,.02,y-h)*exp(-max(y-h,0.)*(6.5-f));k+=mix(vec3(.10,1.,.55),vec3(.55,.25,1.),clamp((y-h)*3.6,0.,1.))*g*(.35+st*.9)*q.y*.62;}}
  float cv=smoothstep(.0,.12,y);if(cv>0.){vec2 p=d.xz/(y+.20)*.085+t*vec2(.0016,.0007)*(1.+q.w*5.);float n=fb(p),n2=fb(p+vec2(-.018,.014)),dn=smoothstep(.62-q.z*.36,.86-q.z*.30,n);vec3 w=mix(cd,cl,clamp(.5+(n-n2)*4.2,0.,1.));w+=su*pow(m,6.)*.35*(1.-dn);k=mix(k,w,dn*cv*.92);}
  k+=su*(pow(m,900.)*3.*(1.-q.z)+pow(m,22.)*.10);
 }else k=c;
 // 구름바다: 경기장 아래로 끝없이 깔림
 float lo=smoothstep(.012,-.05,d.y);if(lo>0.){float h=1./(max(-d.y,.0)+.035);vec2 p=d.xz*h*.085+t*vec2(.0022,.0012);float n=fb(p),n2=fb(p+vec2(-.022,.026)),far=smoothstep(26.,7.,h);vec3 w=mix(cd,cl,clamp(.46+(n-n2)*5.2+(n-.5)*.7,0.,1.));float gp=smoothstep(.47,.30,n);w=mix(w,ls,gp*.75);w=mix(c,w,far*.85+.10);k=mix(k,w,lo);}
 if(fl>.004)k+=vec3(.55,.62,.85)*fl*(.35+.65*fb(d.xz*.6+d.y));gl_FragColor=vec4(k,1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`;
/* 비단: 바람에 물결치는 깃발·드리개·차양을 한 번에 그림 */
const CV_=`uniform float uT;attribute vec4 aC;varying vec3 vN,vC,vW;varying vec2 vU;
#include <fog_pars_vertex>
void main(){vec3 p=position;float w=aC.a,h=uT*2.1+p.x*.55+p.z*.55+p.y*.7;float d=(sin(h)*.6+sin(h*2.3+1.)*.3)*w;p+=normal*d*.42;p.y+=abs(d)*.05;vN=normalize(normal+vec3(cos(h)*.35*w,0.,sin(h*1.3)*.35*w));vC=aC.rgb*aC.rgb;vW=p;vU=uv;vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`,CF_=`varying vec3 vN,vC,vW;varying vec2 vU;uniform sampler2D nz;
#include <common>
#include <fog_pars_fragment>
${LIT}
void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,v)<0.)n=-n;vec3 c=vC;float e=min(min(vU.x,1.-vU.x)*fract(vU.y+.0001)*0.+min(vU.x,1.-vU.x),1.);float g=smoothstep(.085,.075,e)*smoothstep(.03,.04,e);
 vec2 q=(vU-vec2(.5,.62))*vec2(1.,2.6);float r=length(q),a=atan(q.y,q.x);float em=smoothstep(.022,.008,abs(r-.30))+smoothstep(.02,.0,abs(r-.20-.05*cos(a*9.)))+smoothstep(.10,.08,r);g=max(g,min(em,1.)*step(r,.34));
 c=mix(c,vec3(.85,.52,.16),g*.92);c*=.82+.3*texture2D(nz,vW.xy*.9+vW.z*.7).r;vec3 o=lit(c,n,v)+c*max(dot(-n,uL),0.)*uSu*.28;gl_FragColor=vec4(o,1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
 #include <fog_fragment>
}`;
/* 재질은 한 번만 만들어 두고 계속 씀 (다시 들어올 때 새로 준비할 일이 없음) */
let MT_=null;const mats=()=>MT_||(MT_=(()=>{const k={ppl:mk({PPL:1}),god:mk({GOD:1}),sky:mk({SKYG:1},{transparent:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,toneMapped:true}),bake:(m=>{m.uniforms.uS={value:null};return m})(mk({PPL:1,BAKE:1},{toneMapped:false})),
  far:new T.ShaderMaterial({vertexShader:IV_,fragmentShader:IF_,uniforms:{...U,...IU,...fogU()},fog:true}),
  spr:new T.ShaderMaterial({vertexShader:SV_,fragmentShader:SF_,uniforms:{uT:U.uT,uM:U.uM,nz:{value:noiseT}},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}),
  dome:new T.ShaderMaterial({vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',fragmentShader:KF,uniforms:KU,side:T.BackSide,depthWrite:false,fog:false}),
  silk:new T.ShaderMaterial({vertexShader:CV_,fragmentShader:CF_,uniforms:{...U,nz:{value:noiseT},...fogU()},fog:true,side:T.DoubleSide})};
 // 돌·금·나무는 게임 재질을 그대로 이어 쓰되 빛 받는 정도만 따로
 for(const n of['slab','wall','gold','red','lamp','roofk','rock','door','wood']){const m=WM[n],c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.userData={...m.userData};c.en=m.envMapIntensity;k[n]=c}
 k.floor=new T.MeshStandardMaterial({color:0xdcd8d2,roughness:1.35,metalness:1,envMapIntensity:.9});k.floor.en=.9;return k})());
/* ───────── 4. 경기장 짓기 ───────── */
const ang=(a,r)=>[AX+Sn(a)*r,CO(a)*r],GATE=a=>{const q=((a%(M.PI/2))+M.PI/2)%(M.PI/2);return M.min(q,M.PI/2-q)};
// 돌림판: (반지름,높이) 두 점을 잇는 띠. up이면 위, 아니면 안쪽/바깥쪽을 봄
function strip(r1,y1,r2,y2,n=96,flip=0,cut){const P_=[],N=[],U_=[],dx=r2-r1,dy=y2-y1,l=M.hypot(dx,dy);let nr=-dy/l,ny=dx/l;if(flip){nr=-nr;ny=-ny}for(let i=0;i<n;i++){const a=i/n*TA,b=(i+1)/n*TA;if(cut&&cut((a+b)/2))continue;const q=[[a,r1,y1],[b,r1,y1],[b,r2,y2],[a,r2,y2]],o=flip?[0,1,2,0,2,3]:[0,2,1,0,3,2];for(const k of o){const[t,r,y]=q[k];P_.push(Sn(t)*r,y,CO(t)*r);N.push(Sn(t)*nr,ny,CO(t)*nr);U_.push(0,0)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P_,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U_,2));return g}
const ROW=[];for(let k=0;k<4;k++)ROW.push([24.6+k*1.22,.15+k*.56]);const FROW=[];for(let k=0;k<6;k++)FROW.push([30.4+k*1.12,3.1+k*.62]);
// 카메라가 갈 수 있는 곳(반지름 23.6, 높이 0~33의 원기둥) 어디서 봐도 등을 돌린 면만 버림: 화면은 완전히 같음
const EY=[];for(let i=0;i<16;i++)for(const y of[0,33])EY.push([AX+Sn(i/16*TA)*23.6,y,CO(i/16*TA)*23.6]);
function trimG(g){const p=g.attributes.position.array,n=p.length/9,K=[];for(let i=0;i<n;i++){const o=i*9,ax=p[o],ay=p[o+1],az=p[o+2],bx=p[o+3]-ax,by=p[o+4]-ay,bz=p[o+5]-az,cx=p[o+6]-ax,cy=p[o+7]-ay,cz=p[o+8]-az,X=by*cz-bz*cy,Y=bz*cx-bx*cz,Z=bx*cy-by*cx;for(const e of EY)if(X*(e[0]-ax)+Y*(e[1]-ay)+Z*(e[2]-az)>-1e-4){K.push(i);break}}if(K.length===n)return;for(const k in g.attributes){const a=g.attributes[k],z=a.itemSize*3,A=new a.array.constructor(K.length*z);K.forEach((s,j)=>A.set(a.array.subarray(s*z,s*z+z),j*z));g.setAttribute(k,new T.BufferAttribute(A,a.itemSize,a.normalized))}}
async function build(M_){const g=new T.Group(),B=new Batch(),B2=new Batch(),cy=(a,b,h,n=16,o)=>new T.CylinderGeometry(a,b,h,n,1,!!o),bx=(b,m,x,y,z,w,h,d,r=0,u=2)=>b.add(m,new T.BoxGeometry(w,h,d),x,y,z,r,0,0,1,u),st=(b,m,r1,y1,r2,y2,u=3,n=96,fl=0,cut)=>b.add(m,strip(r1,y1,r2,y2,n,fl,cut),AX,0,0,0,0,0,1,u);const cg=a=>GATE(a)<.098;
 // 가운데 투기장: 문양 바닥, 금테 두른 옆면, 아래로 뾰족한 뜬 바위
 {const P_=[],U_=[],N=[],I=[],R_=[0.02,1.6,3.4,6.6,9.4,12.4,14.2,16.2],n=128;R_.forEach(r=>{for(let i=0;i<=n;i++){const a=i/n*TA;P_.push(Sn(a)*r,0,CO(a)*r);N.push(0,1,0);U_.push(i/n*8,r/16.2)}});for(let j=0;j<R_.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,b,a+1,a+1,b,b+1)}const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(P_,3));f.setAttribute('normal',new T.Float32BufferAttribute(N,3));f.setAttribute('uv',new T.Float32BufferAttribute(U_,2));f.setIndex(I);const m=new T.Mesh(f,M_.floor);m.position.set(AX,.012,0);m.receiveShadow=true;m.renderOrder=1;g.add(m)}
 st(B,M_.gold,16.2,.012,16.42,.03,1);st(B,M_.slab,16.42,.03,16.9,-.02,2);st(B,M_.slab,16.9,-.02,16.9,-.5,2,96,1);st(B,M_.gold,16.9,-.5,17.02,-.62,1,96,1);st(B,M_.wall,16.6,-.62,16.2,-2.6,3,96,1);st(B,M_.slab,16.8,-2.6,15.4,-3.4,3,96,1);
 {const c=new T.CylinderGeometry(15.4,1.4,19,40,9,true),p=c.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=M.atan2(x,z),t=.5-y/19,k=1+t*(.30*Sn(a*5+t*7)+.22*Sn(a*11-t*13)+.14*Sn(a*3+t*4))-t*(1-t)*.5;p.setXYZ(i,x*k,y+Sn(a*7)*t*1.4,z*k)}c.computeVertexNormals();B2.add(M_.rock,c,AX,-12.9,0,0,0,0,1,6)}
 // 난간: 연꽃 기둥과 돌 난간
 for(let i=0;i<48;i++){const a=(i+.5)/48*TA,[x,z]=ang(a,16.62);if(GATE(a)<.12)continue;if(i%2){B.add(M_.slab,cy(.15,.19,.72,8),x,.36,z,a,0,0,1,1);B.add(M_.gold,new T.SphereGeometry(.17,10,7),x,.86,z,0,0,0,[1,1.2,1],1);B.add(M_.slab,cy(.22,.15,.08,8),x,.72,z,a,0,0,1,1)}else for(const y of[.30,.56])bx(B,M_.slab,x,y,z,2.0,.10,.12,a,1)}
 for(const a of[0,1,2,3].map(i=>i*M.PI/2)){const s=Sn(a),c=CO(a),at=(u,r)=>[AX+s*r+c*u,c*r-s*u];
  // 다리: 완만한 무지개 모양
  for(let k=0;k<9;k++){const r=16.9+k*.84,h=Sn((k+.5)/9*M.PI)*.28,[x,z]=at(0,r+.42);bx(B,M_.slab,x,-.18+h,z,3.4,.30,.90,a,2);for(const e of[-1,1]){const[u,v]=at(e*1.62,r+.42);bx(B,M_.wall,u,.36+h,v,.16,.10,.90,a,1);if(k%2===0){B.add(M_.slab,cy(.09,.11,.62,6),u,.28+h,v,0,0,0,1,1);B.add(M_.gold,new T.SphereGeometry(.11,8,6),u,.64+h,v,0,0,0,1,1)}}}
  // 문루: 쌍기둥, 두 겹 기와지붕, 금장 문
  {const[x,z]=at(0,26.2);bx(B2,M_.wall,x,1.2,z,5.0,8.6,3.2,a,3);const[dx,dz]=at(0,24.55);bx(B2,M_.door,dx,1.55,dz,2.6,3.2,.14,a,2.6);for(const e of[-1,1]){const[u,v]=at(e*1.55,24.4);B2.add(M_.red,cy(.20,.24,5.2,12),u,2.5,v,0,0,0,1,2);B2.add(M_.gold,cy(.30,.32,.3,12),u,.1,v,0,0,0,1,1);B2.add(M_.gold,cy(.30,.24,.24,12),u,5.0,v,0,0,0,1,1);const[p,q]=at(e*2.55,24.3);B2.add(M_.slab,cy(.36,.46,1.1,10),p,.5,q,0,0,0,1,1);B2.add(M_.gold,cy(.52,.26,.36,12),p,1.2,q,0,0,0,1,1);SP.push([p,2.0,q,.72,4])}bx(B2,M_.gold,dx,3.35,dz,3.1,.16,.3,a,1);bx(B2,M_.red,dx,4.55,dz,4.4,.30,.34,a,2);
   for(const[w,h,y,d]of[[4.7,1.15,6.0,2.9],[3.1,1.1,7.4,2.0]]){const f=new T.CylinderGeometry(w*.42,w*.92,h,4,3);f.rotateY(M.PI/4);const p=f.attributes.position;for(let i=0;i<p.count;i++){const t=.5-p.getY(i)/h;p.setY(i,p.getY(i)+(t>.6?M.min(1,M.abs(p.getX(i)*p.getZ(i))/(w*w*.30))*.42*t:0)-Sn(t*M.PI)*.12)}f.scale(1,1,d/w);f.computeVertexNormals();B2.add(M_.roofk,f,x,y,z,a,0,0,1,2);bx(B2,M_.gold,x,y+h*.5+.05,z,w*1.0,.16,.22,a,1)}bx(B2,M_.wall,x,6.75,z,3.0,.7,1.5,a,2)}}
 await nap();
 // 관람석: 앞쪽 네 단, 띠벽, 뒤쪽 여섯 단, 신들의 단
 st(B2,M_.wall,23.7,-6,23.7,.78,3,96,0,cg);st(B2,M_.gold,23.62,.78,24.0,.86,1,96,0,cg);st(B2,M_.gold,23.62,.66,23.62,.78,1,96,0,cg);st(B2,M_.wall,24.0,.86,24.0,.15,2,96,1,cg);st(B2,M_.rock,23.7,-6,30,-15,6,64,1);
 for(let k=0;k<4;k++){const r=24+k*1.22,y=.15+k*.56;st(B2,M_.slab,r,y,r+1.22,y,3,96,0,cg);if(k<3){st(B2,M_.wall,r+1.22,y,r+1.22,y+.5,2.4,96,0,cg);st(B2,M_.gold,r+1.20,y+.5,r+1.22,y+.56,1,96,0,cg)}}
 st(B2,M_.wall,28.88,1.83,28.88,3.55,3);st(B2,M_.gold,28.80,2.5,28.80,2.62,1);st(B2,M_.gold,28.78,3.55,29.12,3.64,1);st(B2,M_.wall,29.12,3.64,29.12,2.95,2,96,1);st(B2,M_.slab,29.12,2.95,29.9,2.95,3);
 for(let k=0;k<6;k++){const r=29.9+k*1.12,y=3.1+k*.62;st(B2,M_.wall,r,y-(k?.62:.15),r,y,2.4);st(B2,M_.slab,r,y,r+1.12,y,3)}st(B2,M_.wall,36.62,6.2,36.62,7.2,2.6);st(B2,M_.gold,36.52,7.2,36.9,7.28,1);st(B2,M_.slab,36.9,7.2,49.5,7.2,4);st(B2,M_.wall,49.5,7.2,49.5,4,4,96,1);st(B2,M_.rock,49.5,4,30,-15,7,64,1);
 // 앞 담장의 부조: 아치 벽감과 연꽃
 for(let i=0;i<64;i++){const a=(i+.5)/64*TA;if(GATE(a)<.13)continue;const[x,z]=ang(a,23.66);if(i%2){bx(B2,M_.slab,x,-1.6,z,.34,4.6,.30,a,2);bx(B2,M_.gold,x,.45,z,.42,.12,.36,a,1)}else{const t=new T.TorusGeometry(.80,.075,5,12,M.PI);B2.add(M_.slab,t,x,-1.0,z,a,0,0,1,1);bx(B2,M_.slab,x,-2.7,z,1.5,.10,.16,a,1)}}
 await nap();
 // 통로의 깃대와 화로, 등롱
 for(let i=0;i<32;i++){const a=(i+.5)/32*TA,[x,z]=ang(a,29.45);if(i%4===0){B2.add(M_.slab,cy(.26,.34,.9,10),x,3.4,z,0,0,0,1,1);B2.add(M_.gold,cy(.46,.20,.34,12),x,3.98,z,0,0,0,1,1);SP.push([x,4.75,z,.66,4])}else if(i%4===2){B2.add(M_.red,cy(.07,.09,7.4,8),x,6.6,z,0,0,0,1,2);B2.add(M_.gold,new T.ConeGeometry(.16,.55,8),x,10.5,z,0,0,0,1,1);bx(B2,M_.gold,x,9.95,z,1.9,.10,.10,a,1)}else{B2.add(M_.wood,cy(.05,.06,2.6,6),x,4.3,z,0,0,0,1,1);B2.add(M_.lamp,new T.SphereGeometry(.30,12,9),x,5.65,z,0,0,0,[1,1.2,1],1);for(const e of[-.36,.36])B2.add(M_.gold,cy(.15,.15,.07,10),x,5.65+e,z,0,0,0,1,1);SP.push([x,5.65,z,1.5,5])}}
 // 신들의 자리: 단과 뒤를 두르는 거대한 기둥·아치
 for(let i=0;i<8;i++){const a=(i+.5)/8*TA,[x,z]=ang(a,42.6);bx(B2,M_.slab,x,7.45,z,8.4,.5,7.4,a,3);bx(B2,M_.gold,x,7.74,z,8.0,.08,7.0,a,1)}
 for(let i=0;i<16;i++){const a=i/16*TA,[x,z]=ang(a,47.6);B2.add(M_.wall,cy(1.35,1.55,1.4,8),x,7.9,z,a,0,0,1,2.5);B2.add(M_.slab,cy(.92,1.08,13.4,18),x,15.2,z,a,0,0,1,3);for(const y of[9.0,12.6,21.0])B2.add(M_.gold,cy(1.14,1.14,.26,18),x,y,z,0,0,0,1,1);B2.add(M_.wall,cy(1.75,1.05,1.0,8),x,22.0,z,a,0,0,1,2);
  const b=(i+.5)/16*TA,[u,v]=ang(b,47.0),t=new T.TorusGeometry(8.35,.55,6,20,M.PI);t.scale(1,.42,1.5);B2.add(M_.slab,t,u,22.3,v,b,0,0,1,3);const t2=new T.TorusGeometry(7.75,.13,5,20,M.PI);t2.scale(1,.40,1);B2.add(M_.gold,t2,u,22.3,v,b,0,0,1,1);bx(B2,M_.wall,u,26.6,v,18.8,.9,2.0,b,3);bx(B2,M_.gold,u,27.15,v,18.8,.2,2.2,b,1);B2.add(M_.gold,new T.SphereGeometry(.55,12,9),x,28.1,z,0,0,0,[1,1.5,1],1);B2.add(M_.lamp,new T.SphereGeometry(.62,12,9),u,20.6,v,0,0,0,[1,1.25,1],1);B2.add(M_.gold,cy(.05,.05,3.2,5),u,22.8,v,0,0,0,1,1);SP.push([u,20.6,v,3.2,5])}
 await nap();
 // 멀리 떠 있는 섬과 전각
 for(let i=0;i<11;i++){const a=i/11*TA+hh(i,2)*.4,r=105+hh(i,3)*85,y=-14+hh(i,4)*30,w=9+hh(i,5)*13,[x,z]=ang(a,r),c=new T.CylinderGeometry(w,w*.12,w*1.6,14,6),p=c.attributes.position;for(let k=0;k<p.count;k++){const X=p.getX(k),Y=p.getY(k),Z=p.getZ(k),b=M.atan2(X,Z),t=.5-Y/(w*1.6),q=1+.24*Sn(b*3+i+t*4)+.12*Sn(b*7+t*9);p.setXYZ(k,X*q,Y+(t<.02?hh(k,i)*w*.10:0),Z*q)}c.computeVertexNormals();B2.add(M_.rock,c,x,y-w*.8,z,0,0,0,1,7);if(i%2===0)for(let k=0;k<3;k++){const h=2.6,s=(1-k*.24)*w*.36;bx(B2,M_.red,x,y+1.1+k*h,z,s*1.2,h*.7,s*1.2,a,3);const f=new T.CylinderGeometry(s*.5,s*1.25,h*.42,4,1);f.rotateY(M.PI/4);B2.add(M_.roofk,f,x,y+1.1+k*h+h*.52,z,a,0,0,1,3)}}
 B.build(g,true);let nb=g.children.length;B2.build(g,false);for(let i=0;i<g.children.length;i++){const m=g.children[i];m.matrixAutoUpdate=false;m.updateMatrix();m.castShadow=m.castShadow&&m.material===M_.slab;m.renderOrder=m.material===M_.rock?7:i<nb?1:6;if(m.geometry.attributes.dm&&!m.castShadow)trimG(m.geometry);if(i%6===5)await nap()}
 // 비단
 {const P_=[],N=[],U_=[],C=[],pal=[[.78,.16,.14],[.16,.34,.72],[.46,.22,.70],[.86,.60,.20],[.12,.50,.46]],q=(f,nu,nv,col)=>{const p=(i,j)=>f(i/nu,j/nv),n=V(),e=V();for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1);n.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(e.set(d[0]-a[0],d[1]-a[1],d[2]-a[2])).normalize();for(const[k,s,t]of[[a,i,j],[b,i+1,j],[c,i+1,j+1],[a,i,j],[c,i+1,j+1],[d,i,j+1]]){P_.push(k[0],k[1],k[2]);N.push(n.x,n.y,n.z);U_.push(s/nu,1-t/nv);C.push(...col,k[3])}}};
  const hang=(a,r,y,w,h,col,sw=1,tail=.12)=>{const[x,z]=ang(a,r),c=CO(a),s=-Sn(a);q((u,v)=>{const X=(u-.5)*w,dn=h*(v+(v>.99?-tail*M.abs(u-.5)*2:0));return[x+c*X,y-dn,z+s*X,sw*v]},4,8,col)};
  for(let i=0;i<32;i++){const a=(i+.5)/32*TA;if(GATE(a)<.16)continue;if(i%2===0)hang(a,23.45,.62,1.35,4.4,pal[(i>>1)%5],.35)}for(let i=2;i<32;i+=4)hang((i+.5)/32*TA,29.22,9.9,1.7,5.2,pal[(i>>2)%5],.9);
  for(let i=0;i<16;i++){const a=(i+.5)/16*TA;for(const e of[-1,1])hang(a+e*.135,46.4,24.6,1.9,14.5,pal[(i*2+(e>0?1:0))%5],1.1);
   // 기둥 사이를 잇는 처진 비단
   const A=ang(i/16*TA,46.2),D=ang((i+1)/16*TA,46.2);q((u,v)=>{const k=1-4*(u-.5)**2;return[A[0]+(D[0]-A[0])*u,25.6-k*(2.2+v*1.3)-v*.4,A[1]+(D[1]-A[1])*u,.5*k*v]},14,2,pal[(i+3)%5])}
  // 뒤쪽 관람석 위 차양: 기둥에서 앞으로 뻗음
  const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(P_,3));b.setAttribute('normal',new T.Float32BufferAttribute(N,3));b.setAttribute('uv',new T.Float32BufferAttribute(U_,2));b.setAttribute('aC',new T.Float32BufferAttribute(C,4));const m=new T.Mesh(b,M_.silk);m.frustumCulled=false;m.renderOrder=5;g.add(m)}
 return g}
/* ───────── 5. 관중 자리 정하기 ───────── */
let SP=[];const DYE=[0xf4efe2,0xe8e0cc,0xd84a3a,0x3f6fc0,0x4f9a78,0xe0a83c,0x8a5ab8,0xd87aa0,0x5a6a7c,0xb8703c,0x2f4a6a,0xc8d8e0,0x7a2f34,0x9ab85a,0xf0c8b0,0x486058].map(h=>{const c=new T.Color(h),g=c.r*.3+c.g*.55+c.b*.15;return[c.r,c.g,c.b].map((v,i)=>v*.74+g*[.28,.255,.22][i])});
function seats(J,CL){const rnd_=(()=>{let s=9871;return()=>(s=s*16807%2147483647)/2147483647})(),G=[],Gb=[],add=(k,x,y,z,ry,sc_,o={})=>{const m=J.m.find(q=>q.k===k),r=CL.row[m.b||m.s],b=(c)=>r+c*(F+1),l=o.big?Gb:G,R=rnd_;let K,V_;
   if(m.b){K=[b(0),b(1),b(2),b(3)];V_=[.10+R()*.06,.30+R()*.12,.34+R()*.1,.12+R()*.5]}else if(m.g){K=[b(9),b(10),b(11),b(9)];V_=[.055+R()*.02,.13,.06,.25+R()*.3]}
   else{const c=[2,2,3,4,4,5][R()*6|0],e=[6,6,7][R()*3|0],i=R()<.28?1:0;K=[b(i),b(c),b(e),b(8)];V_=[i?.16+R()*.1:.10+R()*.12,c===4?.55+R()*.25:c===3?.42+R()*.2:.62+R()*.34,.38+R()*.22,.04+R()*.80]}
   const p=DYE[R()*DYE.length|0],q=DYE[R()*DYE.length|0],v=.75+R()*.35;l.push({k,a:(M.atan2(x-AX,z)+TA)%TA,d:[x,y,z,ry,sc_,R(),m.b?1:0,R(),...K,...V_,...p.map(e=>e*v),0,...q.map(e=>e*v),0]})};
 const{PK,BK,GK}=KS(J),WT_=[3,3,3,1.6,2,1,2,1.3,2.4,1,2.4,1,1.6,2],ws=WT_.reduce((a,b)=>a+b),pick=()=>{let r=rnd_()*ws;for(let i=0;i<PK.length;i++)if((r-=WT_[i])<0)return PK[i];return PK[0]};
 // 앞자리 사이사이의 환수
 const bz=[];for(let i=0;i<20;i++){const a=(i+.5)/20*TA+(rnd_()-.5)*.06;if(GATE(a)<.17)continue;const k=BK[i%BK.length],r=26.0,[x,z]=ang(a,r);bz.push(a);add(k,x,ROW[1][1],z,a+M.PI+(rnd_()-.5)*.3,k==='phoenix'?1.35:1.25)}
 if(globalThis.DIV_||typeof DIV!=='undefined'&&DIV.on){bz.length=0;G.length=0}const lim=(Q<.6?.8:1)*(typeof DIV!=='undefined'&&DIV.on?.9:1);ROW.forEach(([r,y],k)=>{const n=M.round(r*TA/(.86/lim));for(let i=0;i<n;i++){const a=(i+(k%2)*.5+(rnd_()-.5)*.35)/n*TA;if(GATE(a)<.108||rnd_()<.05)continue;if(k<3&&bz.some(b=>M.abs(M.atan2(Sn(a-b),CO(a-b)))<(k===1?.062:.045)))continue;const kd=rnd_()<.08,[x,z]=ang(a,r+(rnd_()-.5)*.35);add(pick(),x,y,z,a+M.PI+(rnd_()-.5)*.35,(kd?.68:.95+rnd_()*.12)+(kd&&k?.0:0))}});
 // 신과 거대한 환수: 한 칸씩 번갈아
 const dv=typeof DIV!=='undefined'&&DIV.on;for(let i=0;i<8&&!dv;i++){const a=(i+.5)/8*TA,[x,z]=ang(a,43.4);add(GK[(i+1)%4],x,7.76,z,a+M.PI,i>3?4.7:5.2,{big:1})}
 for(let i=0;i<8&&!dv;i++){const a=i/8*TA,[x,z]=ang(a,40.4);add(BK[(i*3+1)%BK.length],x,7.2,z,a+M.PI+(rnd_()-.5)*.2,3.3,{big:1})}
 // 정령
 for(let i=0;i<96&&!dv;i++){const a=rnd_()*TA,f=i%4,[x,z]=ang(a,i<40?24.2+rnd_()*3.5:i<76?29.5+rnd_()*7:19+rnd_()*4);SP.push([x,i<40?2.6+rnd_()*2.2:i<76?6.4+rnd_()*3.4:-2+rnd_()*3,z,.34+rnd_()*.30+(i>40&&i<76?.2:0),f])}
 // 멀리 있는 관중
 const L=[];FROW.forEach(([r,y],k)=>{const n=M.round(r*TA/.80);for(let i=0;i<n;i++){if(rnd_()<.07)continue;const a=(i+(k%2)*.5+(rnd_()-.5)*.3)/n*TA,[x,z]=ang(a,r+(rnd_()-.5)*.25),m=PK.indexOf(pick()),v=.80+rnd_()*.35;L.push([x,y,z,a+M.PI,(rnd_()<.07?.7:.95+rnd_()*.13),rnd_(),m+16*(rnd_()*4|0),.04+rnd_()*.82,v,v,v])}});
 return{G,Gb,L,GK}}
const KS=J=>{const f=t=>J.m.filter(m=>!m.l&&t(m)).map(m=>m.k);return{PK:f(m=>!m.b&&!m.g),BK:f(m=>m.b),GK:f(m=>m.g)}};
/* 여러 자리를 도형 하나로: 각도 차례로 이어 붙여, 보이는 호만 잘라 그림. 자리마다 다른 값은 그림(uS)의 한 줄 */
const seatT=l=>{const D=new Float32Array(l.length*24);l.forEach((q,i)=>D.set(q.d,i*24));const t=new T.DataTexture(D,6,l.length,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t};
async function join(l,row0,gm,lv){let n=0,t=0;for(const q of l){const g=gm(q.k,lv);n+=g.n;t+=g.t}const P_=new Float32Array(n*3),N=new Int8Array(n*4),C=new Uint8Array(n*4),K=new Uint8Array(n*4),S_=new Uint16Array(n*2),I=new Uint32Array(t),off=new Uint32Array(l.length+1);let v=0,o=0,t0=performance.now();
 for(let i=0;i<l.length;i++){const g=gm(l[i].k,lv);P_.set(g.P,v*3);N.set(g.N,v*4);C.set(g.C,v*4);K.set(g.K,v*4);for(let j=v;j<v+g.n;j++)S_[j*2]=row0+i;for(let j=0;j<g.t;j++)I[o+j]=g.I[j]+v;v+=g.n;o+=g.t;off[i+1]=o;if(performance.now()-t0>6){await nap();t0=performance.now()}}
 return{at:{position:new T.BufferAttribute(P_,3),normal:new T.BufferAttribute(N,4,true),aC:new T.BufferAttribute(C,4,true),aB:new T.BufferAttribute(K,4),aS:new T.BufferAttribute(S_,2)},ix:new T.BufferAttribute(I,1),off}}
// 같은 자료를 나눠 쓰는 조각 몇 개: 조각마다 그릴 구간만 다름
function piecesG(D,k,mat,ro,g,E){const L=[];for(let i=0;i<k;i++){const q=new T.BufferGeometry();for(const a in D.at)q.setAttribute(a,D.at[a]);q.setIndex(D.ix);q.setDrawRange(0,3);const e=new T.Mesh(q,mat);e.frustumCulled=false;e.renderOrder=ro;g.add(e);E.ge.push(q);L.push(e)}return L}
const NB=192,bins=l=>{const b=new Uint16Array(NB+1);let i=0;for(let k=0;k<=NB;k++){while(i<l.length&&l[i].a<k/NB*TA)i++;b[k]=i}b[NB]=l.length;return b};
/* 그림판 굽기: 인물 14명 × 옷 색 4가지 × 자세 8가지를 한 장에 */
async function impostor(J,CL,gm,PK){const rt=new T.WebGLRenderTarget(2048,2048,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true}),s=new T.Scene(),c=new T.OrthographicCamera(0,38.4,38.4,0,-5,5);c.position.z=2;const FR_=[[0,.1],[1,.5],[2,.125],[2,.4],[4,.06],[4,.19],[6,.2],[8,0]];
 const L=[];PK.forEach((k,r)=>{const b=CL.row[J.m.find(q=>q.k===k).s];for(let i=0;i<32;i++){const t=i>>3,[cl,ph]=FR_[i&7],w=b+cl*(F+1);L.push({k,d:[(i+.5)*1.2,r*2.4+.05,0,.12*((r+t)%3-1),1,ph,0,0,w,w,w,w,0,0,0,9,...DYE[(r*5+t*3)%DYE.length],0,...DYE[(r*3+t*5+4)%DYE.length],0]})}});
 const tx=seatT(L),D=await join(L,0,gm,0),q=new T.BufferGeometry(),bm=mats().bake;for(const a in D.at)q.setAttribute(a,D.at[a]);q.setIndex(D.ix);bm.uniforms.uS.value=tx;{const e=new T.Mesh(q,bm);e.frustumCulled=false;s.add(e)}
 const sv={L:U.uL.value.clone(),Su:U.uSu.value.clone(),Sk:U.uSk.value.clone(),G:U.uGd.value.clone(),R:U.uRm.value.clone()},tg=R.getRenderTarget(),cc=R.getClearColor(new T.Color()),ca=R.getClearAlpha(),sh=R.shadowMap.autoUpdate,t0=U.uT.value,m0=U.uM.value.clone();
 U.uL.value.set(.35,.75,.6).normalize();U.uSu.value.setRGB(.62,.60,.56);U.uSk.value.setRGB(.55,.57,.62);U.uGd.value.setRGB(.24,.22,.20);U.uRm.value.setRGB(.1,.1,.12);U.uT.value=0;U.uM.value.set(0,0,0,0);R.shadowMap.autoUpdate=false;
 try{R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(s,c)}finally{R.setRenderTarget(tg);R.setClearColor(cc,ca);R.shadowMap.autoUpdate=sh;U.uL.value.copy(sv.L);U.uSu.value.copy(sv.Su);U.uSk.value.copy(sv.Sk);U.uGd.value.copy(sv.G);U.uRm.value.copy(sv.R);U.uT.value=t0;U.uM.value.copy(m0)}
 q.dispose();tx.dispose();bm.uniforms.uS.value=null;return rt}
/* ───────── 6. 준비와 정리 ───────── */
let bz=null,gen=0,VIS=[],FT_=[];const LTx=(n,srgb)=>new Promise((ok,no)=>texL.load(n,t=>{t.flipY=false;t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.anisotropy=4;if(srgb)t.encoding=T.sRGBEncoding;ok(t)},undefined,no));
AU.prep=()=>bz||(bz=(async()=>{const id=gen,E={tx:[],ge:[]};SP=[];
 const[J,...tx]=await Promise.all([getRaw(),LTx('tw_fa.webp',1),LTx('tw_fn.webp'),LTx('tw_fr.webp')]);E.tx.push(...tx);await nap();const M_=mats();M_.floor.map=tx[0];M_.floor.normalMap=tx[1];M_.floor.roughnessMap=M_.floor.metalnessMap=tx[2];M_.floor.aoMap=null;M_.floor.normalScale.set(1.1,1.1);
 const CL=await clips(J);U.uA.value=CL.t;U.uSz.value.set(CL.W,CL.n);E.tx.push(CL.t);const g=await build(M_);await nap();
 const geos={};let t0=performance.now();for(const m of J.m){geos[m.k+(m.l||0)]=geo(J,m);if(performance.now()-t0>6){await nap();t0=performance.now()}}const gm=(k,l)=>geos[k+l];
 const st_=seats(J,CL),{PK}=KS(J),by=(a,b)=>a.a-b.a;st_.G.sort(by);st_.Gb.sort(by);await nap();
 // 절대좌: 신의 모형을 산보다 크게 하늘에 앉히고 별로 칠함
 const Sk=[],C4=[[1,.62,.28],[.45,.80,1],[.50,1,.70],[.82,.55,1]];for(let i=0;i<6&&!(typeof DIV!=='undefined'&&DIV.on);i++){const j=[3,1,0,2,3,1][i],k=st_.GK[j],b=CL.row[J.m.find(q=>q.k===k).s],a=i/6*TA+.26,[x,z]=ang(a,250);Sk.push({k,a,d:[x,-18,z,a+M.PI,i%2?62:70,i*.17,0,1,...[9,10,11,9].map(c=>b+c*(F+1)),.035,.09,.05,.3+.08*i,...(i===4?[1,.55,.62]:i===5?[1,.86,.50]:C4[j]),0,0,0,0,0]})}
 const all=[...st_.G,...st_.Gb,...Sk],nG=st_.G.length,nB=st_.Gb.length;E.tx.push(U.uS.value=seatT(all));
 VIS=[];const arc=async(l,row,lv,k,mat,ro,r0,r1,mg)=>{const D=await join(l,row,gm,lv);VIS.push({L:piecesG(D,k,mat,ro,g,E),off:D.off,b:bins(l),lv,r0,r1,mg,u:0});await nap()};
 await arc(st_.G,0,0,3,M_.ppl,2,24.6,28.4,.05);await arc(st_.G,0,1,4,M_.ppl,3,24.6,28.4,.05);if(nB)await arc(st_.Gb,nG,0,2,M_.god,4,40.4,43.4,.15);if(Sk.length)await arc(Sk,nG+nB,1,2,M_.sky,60,250,250,.36);if(AU.extra)try{await AU.extra(E,g)}catch(x){console.warn('신들',x)}
 {const l=st_.L.map(q=>({q,a:(q[3]-M.PI+TA)%TA})).sort(by),n=l.length,P_=new Float32Array(n*12),Q_=new Float32Array(n*16),T_=new Float32Array(n*12),I=new Uint32Array(n*6),off=new Uint32Array(n+1);l.forEach(({q},i)=>{for(let c=0;c<4;c++){const v=i*4+c;P_.set([q[0],q[1],q[2]],v*3);Q_.set([q[3],q[4],q[5],q[6]],v*4);T_.set([q[7],q[8],c],v*3)}I.set([0,1,2,1,3,2].map(e=>e+i*4),i*6);off[i+1]=i*6+6});
  const D={at:{position:new T.BufferAttribute(P_,3),aQ:new T.BufferAttribute(Q_,4),aT:new T.BufferAttribute(T_,3)},ix:new T.BufferAttribute(I,1)};VIS.push({L:piecesG(D,2,M_.far,5,g,E),off,b:bins(l),lv:-1,r0:30.4,r1:36,mg:.05,u:0})}
 {const L=SP.map((s,i)=>[s[0],s[1],s[2],0,s[3]*2,s[4],hh(i,7),0]),q=new T.InstancedBufferGeometry(),p=new T.PlaneGeometry(1,1),A=new Float32Array(L.length*4),B_=new Float32Array(L.length*4);q.setIndex(p.index);q.setAttribute('position',p.attributes.position);q.setAttribute('uv',p.attributes.uv);L.forEach((l,i)=>{A.set(l.slice(0,4),i*4);B_.set(l.slice(4),i*4)});q.setAttribute('iP',new T.InstancedBufferAttribute(A,4));q.setAttribute('iS',new T.InstancedBufferAttribute(B_,4));q.instanceCount=L.length;const e=new T.Mesh(q,M_.spr);e.frustumCulled=false;e.renderOrder=6;g.add(e);E.ge.push(q)}
 E.rt=await impostor(J,CL,gm,PK);IU.uI.value=E.rt.texture;M_.far.uniforms.uI.value=E.rt.texture;await nap();
 {const e=new T.Mesh(new T.SphereGeometry(470,32,20),M_.dome);e.frustumCulled=false;e.renderOrder=50;g.add(e);E.dome=e}
 for(const t of tx)R.initTexture(t);R.initTexture(CL.t);await nap();
 for(const m of g.children)m.updateMatrixWorld(true);const vs=g.children.map(m=>m.visible);g.children.forEach(m=>m.visible=true);if(typeof PFX!=='undefined'&&PFX.warm)await PFX.warm(g,2500);else R.compile(sc,cam);if(typeof RF!=='undefined'&&RF.upl)await RF.upl([g]);g.children.forEach((m,i)=>m.visible=vs[i]);
 g.visible=false;sc.add(g);E.g=g;AU.E=E;AU.ok=1;lastV=null;if(id!==gen||!AU.on&&!AU.want){free()}return 1})().catch(e=>{console.warn('투기장',e);bz=null;AU.bad=(AU.bad||0)+1;throw e}));
function free(){const E=AU.E;if(!E)return;AU.E=null;AU.ok=0;bz=null;gen++;sc.remove(E.g);E.g.traverse(m=>{if(m.geometry)m.geometry.dispose()});for(const q of E.ge)q.dispose();for(const t of E.tx)t.dispose();E.rt.dispose();const m=mats();m.floor.map=m.floor.normalMap=m.floor.roughnessMap=m.floor.metalnessMap=null;IU.uI.value=m.far.uniforms.uI.value=null;U.uA.value=U.uS.value=null;VIS=[];SP=[]}
AU.free=free;AU.U=U;AU.say=(...a)=>say(...a);AU.mats=()=>mats();
/* ───────── 7. 층에 따른 하늘과 빛 ───────── */
const H3=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},TH=[
 {n:'구름바다',a:0x2f62b0,b:0x86b4e0,c:0xf0d4ac,cl:0xf2dccb,cd:0x6f82b4,ls:0x4a70b8,q:[0,0,.34,0],su:0xffdcae,si:3.1,sk:0x8fb0dc,gd:0x6a5a48,rm:0xffd9a0,en:.95,fg:0xd8c8b8,ff:330,st:.80},
 {n:'별하늘',a:0x050a24,b:0x101c4e,c:0x3a4684,cl:0x5a68a8,cd:0x141c44,ls:0x4a3a90,q:[1,0,.10,0],su:0xb8ccff,si:1.9,sk:0x4a62a8,gd:0x3a2a28,rm:0x9ab8ff,en:.52,fg:0x2c3668,ff:300,st:1},
 {n:'폭풍',a:0x141c28,b:0x2c3a48,c:0x5c6c78,cl:0x8494a0,cd:0x1a222c,ls:0x26343e,q:[0,0,1,1],su:0xc4d4e4,si:1.7,sk:0x5c7488,gd:0x2c2c30,rm:0x9ad0ff,en:.55,fg:0x4c5a66,ff:230,st:.95},
 {n:'용암빛',a:0x1a0608,b:0x4a120c,c:0xc4501c,cl:0xb8502c,cd:0x2a0c0c,ls:0xff6a14,q:[.25,0,.55,.4],su:0xffb070,si:2.3,sk:0x7a3c30,gd:0x7a2c10,rm:0xff8a40,en:.6,fg:0x74301c,ff:270,st:1},
 {n:'극광',a:0x04121e,b:0x0c2c44,c:0x4a8098,cl:0xa8ccd8,cd:0x20404e,ls:0x1c5a60,q:[.8,1,.06,0],su:0xb8e4ec,si:1.45,sk:0x4a8a98,gd:0x28343a,rm:0x80ffd8,en:.58,fg:0x386478,ff:290,st:1},
 {n:'핏빛 노을',a:0x1e1438,b:0x74305c,c:0xff9058,cl:0xffa884,cd:0x4a2450,ls:0x8a2c50,q:[.45,0,.42,0],su:0xffa878,si:2.6,sk:0x8a5a88,gd:0x5a3030,rm:0xffa0c0,en:.72,fg:0xb0685c,ff:300,st:.95}];
for(const t of TH)for(const k of['a','b','c','cl','cd','ls','su','sk','gd','rm','fg'])t[k]=H3(t[k]);
const flat_=t=>[...t.a,...t.b,...t.c,...t.cl,...t.cd,...t.ls,...t.q,...t.su,t.si,...t.sk,...t.gd,...t.rm,t.en,...t.fg,t.ff,t.st];const FL=TH.map(flat_);let cur=null,flT=0,flV=0;
const theme=f=>M.floor(M.max(0,f-1)/10)%TH.length;
function sky_(dt,snap){const A=FL[theme(TW.f||1)];if(!cur||snap)cur=A.slice();let mv=0;const k=1-M.exp(-dt*1.1);for(let i=0;i<A.length;i++){const d=A[i]-cur[i];if(d){cur[i]=M.abs(d)<.0005?A[i]:cur[i]+d*k;mv=1}}
 if(TW.f&&TH[theme(TW.f)].q[3]>.9){if((flT-=dt)<0){flT=3+M.random()*7;flV=CALM?.12:.55}}flV=M.max(0,flV-dt*2.4);KU.fl.value=flV*(.6+.4*M.sin(now*60));
 if(!mv&&!snap)return;const c=cur,s=(u,i)=>u.value.setRGB(c[i],c[i+1],c[i+2]);s(KU.a,0);s(KU.b,3);s(KU.c,6);s(KU.cl,9);s(KU.cd,12);s(KU.ls,15);KU.q.value.set(c[18],c[19],c[20],c[21]);const si=c[25]/3.2;U.uSu.value.setRGB(c[22]*si*2.0,c[23]*si*2.0,c[24]*si*2.0);U.uSk.value.setRGB(c[26]*1.25,c[27]*1.25,c[28]*1.25);U.uGd.value.setRGB(c[29]*.8,c[30]*.8,c[31]*.8);U.uRm.value.setRGB(c[32],c[33],c[34]);sun.color.setRGB(c[22],c[23],c[24]);sun.intensity=c[25];sc.fog.color.setRGB(c[36],c[37],c[38]);sc.fog.far=c[39];U.uSt.value=c[40];const m=mats();for(const n in m)if(m[n].en!==undefined)m[n].envMapIntensity=m[n].en*c[35]}
/* ───────── 8. 보이는 호만 그림: 카메라가 움직였을 때만 구간을 다시 정함 (올려 보내는 자료 없음) ───────── */
let lastV=null;const LV=[0,0,0,0,0,0],wr=a=>M.atan2(M.sin(a),M.cos(a));
const hit=(x,z,f,R)=>{const s=M.sin(f),c=M.cos(f),b=x*s+z*c,t=-b+M.sqrt(M.max(0,b*b-(x*x+z*z-R*R)));return M.atan2(x+t*s,z+t*c)};
function cull(){const c=cam.position,e=cam.matrixWorld.elements,fx=-e[8],fy=-e[9],fz=-e[10];if(lastV&&M.abs(c.x-LV[0])+M.abs(c.z-LV[1])<.25&&fx*LV[2]+fy*LV[3]+fz*LV[4]>.99997&&cam.projectionMatrix.elements[0]===LV[5])return;lastV=LV;LV[0]=c.x;LV[1]=c.z;LV[2]=fx;LV[3]=fy;LV[4]=fz;LV[5]=cam.projectionMatrix.elements[0];
 // 화면 네 귀퉁이가 향하는 방향에서 좌우로 가장 넓은 각도를 구함
 const az=M.atan2(fx,fz),hs=M.hypot(fx,fz),tx=1/cam.projectionMatrix.elements[0],ty=1/cam.projectionMatrix.elements[5],uy=e[5],uh=-(e[4]*fx+e[6]*fz)/(hs||1);let half=0;for(let i=-1;i<2;i+=2){const f=hs-i*ty*uh;half=M.max(half,f<.12?9:M.atan(tx/f))}half+=.02;const x=c.x-AX,z=c.z,rc=M.hypot(x,z),ac=M.atan2(x,z);
 for(const v of VIS){let lo=-M.PI,hi=M.PI,m=0;const full=half>1.45||rc>v.r0-.4;if(!full){m=hit(x,z,az,v.r0);lo=9;hi=-9;for(let k=0;k<2;k++){const R_=k?v.r1:v.r0,a=wr(hit(x,z,az-half,R_)-m),b=wr(hit(x,z,az+half,R_)-m);lo=M.min(lo,a,b);hi=M.max(hi,a,b)}lo-=v.mg;hi+=v.mg;if(hi-lo>TA-.1){lo=-M.PI;hi=M.PI}}
  // 24미터보다 가까운 쪽은 촘촘한 모형, 먼 쪽은 가벼운 모형
  let nw=9;if(v.r0<29&&v.lv>=0){const R_=26.5,q=rc<.5?-2:(rc*rc+R_*R_-(typeof DIV!=='undefined'&&DIV.on?225:576))/(2*rc*R_);nw=q>=1?0:q<=-1?9:M.acos(q)}
  const i0=M.floor((m+lo)/TA*NB),i1=M.min(i0+NB,M.ceil((m+hi)/TA*NB));let u=0,s0=-1,tot=0;const seg=v.L;for(let i=i0;i<=i1;i++){const k=((i%NB)+NB)%NB;let on=i<i1;if(on&&v.lv>=0&&v.r0<29){const nr=M.abs(wr((k+.5)/NB*TA-ac))<nw;on=v.lv?!nr:nr}
   // 한 바퀴를 넘어가는 곳에서는 구간을 끊음
   if(s0>=0&&(!on||k===0)){const en=k===0?NB:k,a=v.off[v.b[s0]],b=v.off[v.b[en]];if(b>a&&u<seg.length){const p=seg[u++];p.geometry.drawRange.start=a;p.geometry.drawRange.count=b-a;p.visible=true;tot+=b-a}s0=-1}if(on&&s0<0)s0=k}
  while(u<seg.length)seg[u++].visible=false;v.c=tot/3|0}}
/* ───────── 10. 관중의 마음과 절대좌의 말 ───────── */
const WHO=[['만월을 삼킨 자','가'],['새벽을 짓는 연꽃','이'],['부러지지 않은 첫 칼','이'],['천 년을 앉은 솔','이'],['꿈을 세는 뿔','이'],['비 갠 뒤의 무지개못','이']],WC=['#d9b0ff','#a8dcff','#ffc890','#b0f0b8','#ffb0bc','#ffe49a'];
const SAY={kill:['그대의 검에 흥미를 보입니다','“쉬지 마라. 좋은 장단이다.”','무릎을 치며 웃습니다','“한 호흡에 셋이라. 눈을 뗄 수 없군.”','몸을 앞으로 기울입니다'],crit:['“방금 그 한 수, 다시 보여라.”','눈빛이 번뜩입니다','“급소를 아는구나.”'],clear:['“올라오라. 다음 층이 기다린다.”','고개를 끄덕입니다','잔을 들어 보입니다','“제법이다. 아직 돌아가지 마라.”'],boss:['“문을 지키던 자가 무너졌다. 하늘이 기억하리라.”','옥좌에서 일어나 손뼉을 칩니다','그대의 이름을 별에 새깁니다'],dodge:['“종이 한 장 차이였다.”','숨을 삼켰다가 크게 웃습니다','“바람을 읽는 발이로구나.”'],idle:['턱을 괴고 하품합니다','“칼이 녹스는 소리가 들리는구나.”','“구경하러 온 것은 나다. 그대가 아니라.”','시선을 거두려 합니다'],hurt:['“막아라. 맞는 것도 재주라 할 셈이냐.”','눈살을 찌푸립니다','“물러설 줄 아는 것도 무예다.”'],dead:['“여기까지인가. 다시 오라.”','조용히 눈을 감습니다','“쓰러진 자리를 기억해 두어라.”'],come:['“저것을 넘은 자는 많지 않다.”','숨을 죽이고 지켜봅니다','“보아라. 문을 지키는 자가 온다.”'],time:['“모래가 다 떨어져 간다.”','“서둘러라. 하늘은 기다리지 않는다.”'],day:['새로운 하늘이 열리는 것을 바라봅니다']};
let sayT=0,gF=-1,box=null,boxT=0,idl=0,hits=0,hitT=0,lst={},prevSt='',prevF=0,wv=0,wvT=9,stk=0,bless=0,cr0=0,low=0;
const say=(k,pri=0,gift)=>{if(!pri&&now<sayT)return;if(!TW.on)return;sayT=now+(pri?9:13)+M.random()*6;const i=k==='dead'?3:M.floor(M.random()*6),l=SAY[k];let j=M.floor(M.random()*l.length);if(j===lst[k])j=(j+1)%l.length;lst[k]=j;const t=l[j],q=t[0]==='“';if(!box){box=document.createElement('div');box.id='aum';box.setAttribute('role','status');$('hud').append(box)}box.style.setProperty('--c',WC[i]);box.innerHTML=`<b>「${WHO[i][0]}」</b>${q?`<q>${t}</q>`:`<span>${WHO[i][1]} ${t}</span>`}${gift?`<em>${gift}</em>`:''}`;box.className='';void box.offsetWidth;box.className='on';boxT=now+(gift?5.2:4.2)};
// 후원: 한 층에 한 번까지만
const gift=k=>{if(gF===TW.f||TW.f<=0)return 0;gF=TW.f;const gold=M.random()<.6;let t;if(gold){const v=M.round(20+twLv(TW.f)*5);S.gold+=v;TW.got[0]+=v;t=`후원 ${fmt(v)}냥`;SFX.coin();dirty=1}else{bless=now+12;calc();t='12초 동안 공격력 8%'}say(k,1,t);later(()=>{if(!TW.on)return;pillar(P.x,P.z,.9,16,gold?0xffd070:0xb090ff,.9,P);circle(P.x,P.z,1.8,gold?0xffd070:0xb090ff,.9)},.15);return 1};
const up=(v,m=1)=>{AU.c=M.min(m,AU.c+v);AU.b*=.4;idl=0},down=(v,m=1)=>{AU.b=M.min(m,AU.b+v);AU.c*=.5};AU.up=up;AU.down=down;
function mind(dt){const f=TW.st==='fight',al=f?TW.u.length:0;
 if(TW.f!==prevF){if(prevF&&theme(TW.f)!==theme(prevF)){say('day',1)}prevF=TW.f;low=0;hits=0;idl=0;if(TW.u.some(u=>u.tb)){AU.h=1;hT=3.2;say('come',1)}}
 if(TW.st!==prevSt){if(prevSt==='fight'&&(TW.st==='pick'||TW.st==='')&&!P.dead){const bs=TW.f%5===0;up(1);cd=bs?4.5:2.6;wv=.001;wvA=yaw+M.PI-2.2;if(bs||M.random()<.22)gift(bs?'boss':'clear')||say(bs?'boss':'clear',bs)}if(TW.st==='end'){if(P.dead||S.fn.tb<=TW.n0){down(.8);bd=2.4;say('dead',1)}else{up(.9);cd=4;}}prevSt=TW.st}
 if(f&&!P.dead){if(TW.t<15&&!low){low=1;AU.h=.9;hT=2.5;say('time')}
  // 오래 가만히 있으면 야유
  if(P.sp>.5&&heat>.05)idl=M.max(0,idl-dt*2);if(now-lastD>1.2)idl+=dt;if(idl>8){idl=2.5;down(.6,.9);bd=1.6;say('idle')}}
 if(P.dead&&!cr0){cr0=1;AU.c*=.2}else if(!P.dead)cr0=0;
 cd=M.max(0,cd-dt);bd=M.max(0,bd-dt);hT=M.max(0,hT-dt);AU.c=M.max(0,AU.c-dt*(cd>0?.05:.30));AU.b=M.max(0,AU.b-dt*(bd>0?.05:.45));AU.h=M.max(0,AU.h-dt*(hT>0?0:.8));if((hitT-=dt)<0){hitT=3;hits*=.5}
 if(wv>0){wvA+=dt*1.9;wv+=dt;if(wv>4.2)wv=0}U.uW.value.set(wvA,wv>0?M.min(1,wv*3)*M.min(1,(4.2-wv)*2):0);
 if(bless&&now>bless){bless=0;calc()}if(box&&boxT&&now>boxT){boxT=0;box.className=''}}
let cd=0,bd=0,hT=0,wvA=0,lastD=0;
/* ───────── 11. 게임에 잇기 ───────── */
// 탑 안에서는 보이지도 않는 바깥 세상(땅·숲·성·바위와 그 그림자)을 그리지 않음
let hid=null;const outside=q=>{if(!q.visible||!q.isMesh||q.userData.cw||q===sky||q.layers.mask!==1||q.renderOrder>1)return false;const g=q.geometry;if(!g||q.position.x>600)return false;if(q.isInstancedMesh){const A=q.instanceMatrix.array;for(let i=0;i<q.count;i++)if(A[i*16+12]>600)return false;return true}if(!g.boundingSphere)g.computeBoundingSphere();const s=g.boundingSphere;return !(s.center.x+q.position.x+s.radius>700)};
const world=on=>{if(on){if(hid)for(const q of hid)q.visible=true;hid=null;return}if(hid)return;hid=[];for(const q of sc.children)if(outside(q)){q.visible=false;hid.push(q)}};
const show=v=>{const E=AU.E;if(!E)return;E.g.visible=v;sky.visible=!v;world(!v);if(v){lastV=null;cur=null;sky_(0,1)}};
AU.tick=dt=>{const t0=performance.now();U.uT.value=now%3600;U.uM.value.set(CALM?AU.c*.6:AU.c,AU.b,AU.h,0);mind(dt);if(AU.E&&AU.E.g.visible){sky_(dt);AU.E.dome.position.copy(cam.position);cull()}AU.ms+=(performance.now()-t0-AU.ms)*.05};
{const s=document.createElement('style');s.textContent=`
#aum{position:absolute;left:50%;top:228px;z-index:2;transform:translate(-50%,-8px);width:max-content;max-width:min(360px,76vw);padding:8px 14px 10px;text-align:center;font:600 13.5px/1.42 var(--go);color:#eef0f8;word-break:keep-all;pointer-events:none;opacity:0;transition:opacity .45s,transform .45s;background:radial-gradient(closest-side,#0a0c22e0,#0a0c22a8 62%,#0a0c2200);text-shadow:0 1px 3px #000,0 0 6px #000}#aum.on{opacity:1;transform:translate(-50%,0)}#aum b{font:900 14.5px/1.4 var(--se);color:var(--c);text-shadow:0 0 9px color-mix(in srgb,var(--c) 60%,#0000),0 1px 2px #000}#aum q{display:block;quotes:none;font:700 15px/1.4 var(--se);color:#fff6e2}#aum em{display:block;font:800 13px/1.5 var(--go);font-style:normal;color:#ffd878}
@media(max-height:560px) and (min-width:560px){#aum{top:56px;max-width:300px}}
#auv{position:absolute;inset:0;z-index:55;display:grid;place-content:center;justify-items:center;gap:6px;text-align:center;background:radial-gradient(circle at 50% 42%,#27306a,#0a0c24 55%,#04050e);transition:opacity .5s;pointer-events:auto}#auv.x{opacity:0;pointer-events:none}#auv b{font:900 30px/1.2 var(--se);color:#fff0c8;text-shadow:0 0 18px #ffb84a}#auv span{font:600 15px var(--go);color:#c8d0ee}#auv i{width:120px;height:120px;border-radius:50%;background:conic-gradient(from 0deg,#ffe2a000,#ffe2a0,#ffe2a000 40%,#a8c8ff00 50%,#a8c8ff 75%,#a8c8ff00);mask:radial-gradient(closest-side,#0000 80%,#000 82% 96%,#0000);-webkit-mask:radial-gradient(closest-side,#0000 80%,#000 82% 96%,#0000);animation:auR 1.6s linear infinite}@keyframes auR{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){#auv i{animation-duration:6s}#aum{transition:none}}`;document.head.append(s)}
// 들고 날 때의 잠깐 멈칫을 '느린 기기'로 잘못 보고 화질을 낮추지 않게 함
const calmQ=()=>{if(typeof GV2!=='undefined')GV2.skip=M.max(GV2.skip,4)};const veil=()=>{const e=document.createElement('div');e.id='auv';e.innerHTML='<i></i><b>구천의 탑</b><span>하늘의 투기장으로 오르는 중</span>';document.body.append(e);return e};
{const i0=twIn,o0=twOut,v0=twView,w0=worldTick,s0=slay,h0=hurt,p0=perfect,c0=calc,d0=deal,cu0=camUpd,n0=twNext;let hold=0;
 // 탑 창을 열면 미리 준비를 시작해 입장이 바로 되게 함
 twView=(...a)=>{if(!AU.on&&(AU.bad||0)<3){AU.want=now+60;AU.prep().catch(()=>{});}return v0(...a)};
 const dum={visible:false};twNext=()=>{if(hold)return;return n0()};
 twIn=fr=>{if((AU.bad||0)>=3)return i0(fr);if(TW.on)return i0(fr);const a=WM.arena;WM.arena=a||dum;const vz=WM.arena.visible;hold=1;try{i0(fr)}finally{hold=0;WM.arena.visible=false;WM.arena=a;if(a)a.visible=vz&&!TW.on}if(!TW.on)return;
  AU.on=1;AU.want=0;pit=.17;yaw=0;prevF=0;prevSt='';gF=-1;bless=0;AU.c=AU.b=AU.h=0;idl=0;sayT=now+6;const e=veil(),t=performance.now(),id=++AU.id_;TW.f=twStart()-1;
  (async()=>{let ok=0;try{await Promise.race([AU.prep(),nap(15000).then(()=>{throw Error('늦음')})]);ok=1;const f=twStart();await Promise.race([Promise.all([...looks(f),...looks(f+1),...looks(f+4)]),nap(7000)])}catch(q){console.warn(q)}if(!TW.on||id!==AU.id_){e.remove();return}if(ok){TW.f=twStart();show(true);TW.f--}else{AU.on=0;pvBuild();WM.arena.visible=true}lastD=now;await nap(M.max(60,650-(performance.now()-t)));if(TW.on&&id===AU.id_)n0();calmQ();e.classList.add('x');setTimeout(()=>e.remove(),520)})()};AU.id_=0;
 const looks=f=>{if(typeof CW==='undefined'||!CW.on||!CW.lookOf)return[];const L=twLv(f),l=[];for(const k of f<4?[0,1]:f<8?[1,2]:[0,1,2,3])l.push(CW.lookOf(MOB[k].opt,MOB[k].horn));if(f>2)for(const k of FOES()){const o=SOL(k,L).opt;for(let c=0;c<3;c++)l.push(CW.lookOf({...o,cls:c}))}return l.map(q=>q.p)};AU.looks=looks;
 twOut=()=>{if(!TW.on)return o0();const a=WM.arena;WM.arena=a||dum;try{o0()}finally{WM.arena=a}AU.on=0;AU.id_++;bless=0;show(false);sky.visible=true;calmQ();if(box){box.remove();box=null}cur=null;AU.want=now+2;setTimeout(tidy,1500)};
 const tidy=()=>{if(!AU.on&&AU.E&&!(AU.want>now))free()};setInterval(()=>{if(!document.hidden)tidy()},2000);
 worldTick=(dt,t)=>{w0(dt,t);if(AU.on)AU.tick(dt)};
 slay=(m,cr)=>{s0(m,cr);if(!AU.on||!m.tw)return;lastD=now;stk=now-(slay.t||-9)<4?stk+1:1;slay.t=now;up(m.tb?1:.16+.07*M.min(6,stk));if(m.tb){cd=4;}else if(stk>=3&&stk%3===0){cd=1.2;if(stk>=6&&M.random()<.2)gift('kill')||say('kill');else say('kill')}else if(stk<3);};
 deal=(m,mul,o)=>{const h=m&&m.hp,r=d0(m,mul,o);if(AU.on&&m&&m.tw&&h>m.hp){lastD=now;idl=M.max(0,idl-.6);const d=h-m.hp;if(d>st.atk*mul*1.55&&!(o&&o.tick)){up(.07,.62);if(mul>2.4&&M.random()<.3){say('crit')}}}return r};
 hurt=(d,f)=>{const h=P.hp;h0(d,f);if(!AU.on||P.hp>=h||P.dead)return;hits+=1;if(hits>7&&now-lastD>.9||hits>16){hits=0;down(.45,.8);bd=1.2;say('hurt')}else if(h-P.hp>st.hp*.18){}};
 perfect=(...a)=>{const t=P.pfT,r=p0(...a);if(AU.on&&P.pfT!==t){up(.45);cd=.8;say('dodge')}return r};
 calc=()=>{c0();if(AU.on&&bless>now&&st)st.atk*=1.08};
 // 카메라가 관람석 속으로 파고들지 않게 함
 camUpd=dt=>{cu0(dt);if(!AU.on||CM==='first')return;const c=cam.position,x=c.x-AX,z=c.z,r=M.hypot(x,z),L=22.9;if(r>L&&c.y<30){const k=L/r,ex=r-L;c.x=AX+x*k;c.z=z*k;c.y+=M.min(9,ex*.55);cam.lookAt(cp.x,cp.y+1.35,cp.z)}if(W<H&&CM!=='quarter')cam.rotateX(.05)}}
}
