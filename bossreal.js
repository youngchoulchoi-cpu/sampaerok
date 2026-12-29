/* 우두머리 실감: 한 벌로 쓰는 살갗·비늘·뿔·쇠·돌·얼음 재질, 이음매 없이 빚는 조각기, 무게가 실린 움직임. 모습과 움직임만 다루고 판정·능력치는 건드리지 않음 */
const BRL={on:1};
{const M=Math,{sin,cos,PI,abs,hypot}=M,cl=(x,a,b)=>x<a?a:x>b?b:x,wait=()=>new Promise(r=>setTimeout(r,0));
/* ── 1. 조약돌 비늘 그림: R 칸 가장자리까지 거리, GB 면 기울기, A 칸마다 다른 값. 이어 붙음 ── */
let WT=null;const wt=BRL.wt=()=>{if(WT)return WT;const S=256,C=14,H=new Float32Array((S)*(S)),D=new Uint8Array(S*S*4),h=(x,y,k)=>{const s=sin(((x+C)%C)*127.1+((y+C)%C)*311.7+k*74.7)*43758.5453;return s-M.floor(s)};
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S*C,v=y/S*C,a=M.floor(u),b=M.floor(v);let d1=9,d2=9,id=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=a+i,Y=b+j,dx=X+.15+.7*h(X,Y,1)-u,dy=Y+.15+.7*h(X,Y,2)-v,d=M.sqrt(dx*dx+dy*dy);if(d<d1){d2=d1;d1=d;id=h(X,Y,3)}else if(d<d2)d2=d}const e=cl((d2-d1)*1.35,0,1);H[y*S+x]=M.pow(e,.5);D[(y*S+x)*4]=e*255;D[(y*S+x)*4+3]=id*255}
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const q=(i,j)=>H[((y+j+S)%S)*S+(x+i+S)%S],o=(y*S+x)*4;D[o+1]=cl(127.5-(q(1,0)-q(-1,0))*210,0,255);D[o+2]=cl(127.5-(q(0,1)-q(0,-1))*210,0,255)}
 WT=new T.DataTexture(D,S,S,T.RGBAFormat);WT.wrapS=WT.wrapT=T.RepeatWrapping;WT.minFilter=T.LinearMipmapLinearFilter;WT.magFilter=T.LinearFilter;WT.generateMipmaps=true;WT.anisotropy=4;WT.needsUpdate=true;return WT};
/* ── 2. 재질: 꼭짓점 색의 네째 값으로 갈래를 나눔. 1 바탕(비늘·돌·껍질…) .65 쇠 .35 뿔 .1 뼈·이빨 ── */
const AV={leather:.059,fur:.07,scale:.262,rock:.136,bark:.037,steel:.391,wood:.044};
const VH='varying vec3 vBp,vBn;varying mat3 vBm;\n',VB='#include <worldpos_vertex>\nvBp=position;vBn=normal.xyz;\n#ifdef USE_SKINNING\nvBm=normalMatrix*mat3(bindMatrixInverse*skinMatrix*bindMatrix);\n#elif defined(USE_INSTANCING)\nvBm=normalMatrix*mat3(instanceMatrix);\n#else\nvBm=normalMatrix;\n#endif\n';
const FH=`uniform sampler2D tA,tN,tS,tQ,wT_,nZ_;uniform vec4 u1,u2,u3;uniform vec3 gC_;uniform float fA_,bT_,uT_;
float bL_(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
`;
const FC=`#include <color_fragment>
vec3 bN_=normalize(vBn),bw=pow(abs(bN_),vec3(4.));bw/=bw.x+bw.y+bw.z;vec2 qx_=vBp.zy,qy_=vBp.xz,qz_=vBp.xy;
#define TP_(t,s) (texture2D(t,qx_*(s))*bw.x+texture2D(t,qy_*(s))*bw.y+texture2D(t,qz_*(s))*bw.z)
float kA_=fA_;
#if defined(USE_COLOR_ALPHA)
if(fA_<0.)kA_=vColor.a;
#endif
float kP=step(.82,kA_),kM=step(.5,kA_)*(1.-kP),kH=step(.22,kA_)*(1.-step(.5,kA_)),kB=1.-step(.22,kA_);
vec4 nA=TP_(nZ_,u3.w*.42),nB=TP_(nZ_,u3.w*2.3),wX=TP_(wT_,u2.x);float bR_=0.,bM_=0.,wE=0.;
if(kP>.5){float L=bL_(TP_(tA,u1.x).rgb)/bT_;diffuseColor.rgb*=mix(1.,L,u1.z);bR_=(1.-clamp(L,0.,1.6))*.22;
 diffuseColor.rgb*=1.-u2.z*(1.-smoothstep(.02,.34,wX.r));diffuseColor.rgb*=1.+(wX.a-.5)*.42*min(1.,u2.z*1.6);bR_+=.25*u2.z*(1.-smoothstep(.0,.3,wX.r));}
else if(kM>.5){float L=bL_(TP_(tS,u3.w*.9).rgb)/.391,sc_=nB.g;diffuseColor.rgb*=mix(.72,1.12,smoothstep(.25,.75,nA.r))*mix(1.,L,.9);bM_=1.;bR_=.12+(1.-L)*.5+(sc_-.5)*.30;
 float ru=smoothstep(.56,.80,nA.g*.55+nB.r*.55);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.50,.34,.24)+vec3(.012,.006,.002),ru*u3.x);bR_+=ru*.4*u3.x;bM_-=ru*.55*u3.x;}
else if(kH>.5){diffuseColor.rgb*=.78;vec2 h_=vUv;float s=texture2D(nZ_,vec2(h_.x*9.,h_.y*1.3)).g,r=.5+.5*sin(h_.y*46.+(nA.r-.5)*9.+s*2.),t=smoothstep(.45,1.,h_.y);diffuseColor.rgb*=mix(.62,1.28,s)*mix(.80,1.06,r*(1.-t)+t);diffuseColor.rgb*=mix(1.,.62,t);diffuseColor.rgb*=.80+.4*nB.r;bR_=.16-.16*t+(.5-s)*.25;}
else{float s=nB.r*.6+nA.g*.4;diffuseColor.rgb*=mix(vec3(.62,.52,.38),vec3(1.10,1.07,1.02),smoothstep(.25,.62,s));bR_=(.5-s)*.4;}
{float d=smoothstep(.50,.80,nA.r)*u3.x;diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.54,.46),d);bR_+=d*.14;
#ifndef FLAT_SHADED
 vec3 g=normalize(vNormal),a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);float cv=(dot(dFdx(g),a)+dot(dFdy(g),b))/(dot(a,a)+dot(b,b)+1e-7)*length(vBm[1]);
 wE=smoothstep(5.,18.,cv/max(.2,u3.w))*smoothstep(.35,.62,nB.r+.12)*u2.w*(kM+kP*.5);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.7+.05,wE);diffuseColor.rgb*=1.-.35*smoothstep(-4.,-16.,cv/max(.2,u3.w));
#endif
}
#ifdef BR_ICE
vec3 eV=normalize(transpose(vBm)*normalize(vViewPosition));float fz_=pow(1.-abs(dot(normalize(vBm*bN_),normalize(vViewPosition))),2.);
vec3 ps=vBp;vBpS=vBp-eV*.35/u3.w;{vec2 a=vBpS.zy*bw.x+vBpS.xz*bw.y+vBpS.xy*bw.z;vec4 k1=texture2D(wT_,a*.075*u3.w+nA.rg*.05),k2=texture2D(wT_,(a+.2*eV.xy)*.16*u3.w+nB.rg*.03);float c1=smoothstep(.085,.0,k1.r),c2=smoothstep(.07,.0,k2.r)*.55,cd=smoothstep(.3,.75,nA.r);
 vec3 dp=diffuseColor.rgb*diffuseColor.rgb*mix(.26,.62,cd);float up=smoothstep(.45,.95,normalize(vBn).y+(nB.r-.5)*.7);iC_=(c1+c2)*(.35+.65*k1.a);
 diffuseColor.rgb=mix(dp,diffuseColor.rgb,fz_*.55)+iC_*diffuseColor.rgb*.55;diffuseColor.rgb=mix(diffuseColor.rgb,gC_*(.72+.3*nB.r),up*u3.x);iF_=fz_;bR_=up*.55*u3.x+(nB.g-.4)*.18;}
#endif
`;
const FN=`#include <normal_fragment_maps>
{vec3 p_=vec3(0.);
if(kP>.5&&u1.y>0.){vec3 a=texture2D(tN,qx_*u1.x).xyz*2.-1.,b=texture2D(tN,qy_*u1.x).xyz*2.-1.,c=texture2D(tN,qz_*u1.x).xyz*2.-1.;p_+=(bw.x*vec3(0.,a.y,a.x)+bw.y*vec3(b.x,0.,b.y)+bw.z*vec3(c.x,c.y,0.))*u1.y;}
if(kM>.5){vec3 a=texture2D(tQ,qx_*u3.w).xyz*2.-1.,b=texture2D(tQ,qy_*u3.w).xyz*2.-1.,c=texture2D(tQ,qz_*u3.w).xyz*2.-1.;p_+=(bw.x*vec3(0.,a.y,a.x)+bw.y*vec3(b.x,0.,b.y)+bw.z*vec3(c.x,c.y,0.))*.5;}
if(kP>.5&&u2.y>0.){vec2 a=texture2D(wT_,qx_*u2.x).gb*2.-1.,b=texture2D(wT_,qy_*u2.x).gb*2.-1.,c=texture2D(wT_,qz_*u2.x).gb*2.-1.;p_+=(bw.x*vec3(0.,a.y,a.x)+bw.y*vec3(b.x,0.,b.y)+bw.z*vec3(c.x,c.y,0.))*u2.y;}
if(kM<.5&&kP<.5){p_+=(vec3(nB.r,nB.g,nA.g)-.5)*.35;}
mat3 bm_=mat3(normalize(vBm[0]),normalize(vBm[1]),normalize(vBm[2]));normal=normalize(normal+bm_*p_);}
`;
const FE=`#include <emissivemap_fragment>
if(u3.z>0.){float w=TP_(wT_,u3.w*.115+0.).r,w2=TP_(wT_,u3.w*.31).r,m=smoothstep(.50,.68,nA.r*.8+nA.g*.25),l=smoothstep(.10+.05*nB.r,.0,w)*m+smoothstep(.06,.0,w2)*m*.35;float pu=.72+.28*sin(uT_*1.5+vBp.y*2.+nA.r*8.);totalEmissiveRadiance+=gC_*l*u3.z*pu*kP;diffuseColor.rgb*=1.-.75*smoothstep(.2,.02,w)*m*kP;}
#ifdef BR_ICE
totalEmissiveRadiance+=diffuseColor.rgb*(.05+.34*iF_)+gC_*iC_*.05;
#endif
`;
const hook=(s,U,ice)=>{Object.assign(s.uniforms,U);if(s.fragmentShader.indexOf('#include <color_fragment>')<0)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',FC.replace('#include <color_fragment>','')+'#include <roughnessmap_fragment>');if(s.fragmentShader.indexOf('#include <emissivemap_fragment>')<0)s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <emissivemap_fragment>\n#include <lights_physical_fragment>');s.vertexShader=VH+s.vertexShader.replace('#include <worldpos_vertex>',VB);s.fragmentShader=(ice?'#define BR_ICE\nvec3 vBpS;float iC_=0.,iF_=0.;\n':'')+VH+FH+s.fragmentShader.replace('#include <color_fragment>',FC).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.52,kM);roughnessFactor=mix(roughnessFactor,.44,kH);roughnessFactor=mix(roughnessFactor,.40,kB);roughnessFactor=clamp(roughnessFactor+bR_-wE*.2,.05,1.);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor*kP,.92,clamp(bM_,0.,1.));').replace('#include <normal_fragment_maps>',FN).replace('#include <emissivemap_fragment>',FE)};
// 갈래: [그림, 크기, 요철, 색결, | 칸 크기, 칸 요철, 칸 틈, 모서리 닳음, | 때, 거칠기, 쇠붙이, 결 크기]
const KD={gear:['leather',1.6,.8,.6,3,0,0,.8,.55,.62,0,2],hide:['leather',1.3,.9,.55,1.6,.55,.34,0,.7,.66,0,1.4],drake:['scale',1.5,.45,.55,1.15,.62,.55,.15,.6,.56,.03,1.3],chit:['leather',2.2,.30,.6,1.5,.10,.10,.55,.75,.36,.04,1.6],shell:['rock',.55,.7,.5,.16,.95,.72,.5,.6,.55,0,.9],rock:['rock',.42,1.0,.72,.20,.38,.34,.7,.6,.86,0,.5],bark:['bark',.55,1.35,.85,.22,.0,.0,.55,.65,.92,0,.6],mane:['fur',2.2,1.1,.9,2,0,0,0,.4,.72,0,2],ice:['rock',.30,.32,.0,.2,.16,0,0,.8,.16,.02,.5],obs:['rock',.30,.22,.0,.2,.22,0,0,.12,.13,.10,.5]};
const MC=new Map();
// o: 색·바탕 고정값(f)·빛나는 금(g,gv)·양면(ds)·꼭짓점 색 끔(nv)·크기(s)
BRL.m=(kind,o={})=>{const k=kind+JSON.stringify(o);let m=MC.get(k);if(m)return m;const q=KD[kind],ice=kind==='ice'||kind==='obs',s=o.s||1;m=new T.MeshStandardMaterial({color:o.c===undefined?0xffffff:o.c,vertexColors:!o.nv,roughness:o.r===undefined?q[9]:o.r,metalness:q[10],envMapIntensity:o.e||(ice?1.3:kind==='gear'||kind==='chit'?1:.75),flatShading:!!o.fl,side:o.ds?T.DoubleSide:T.FrontSide});m.defines={...m.defines,USE_UV:''};
 const U=BRL.U(kind,o);
 m.onBeforeCompile=z=>hook(z,U,ice);m.customProgramCacheKey=()=>'brl'+(ice?1:0);m.userData.brl=1;MC.set(k,m);return m};
BRL.U=(kind,o={})=>{const q=KD[kind],s=o.s||1;return{tA:{value:tex(q[0]+'_a.jpg',1)},tN:{value:tex(q[0]+'_n.jpg')},tS:{value:tex('steel_a.jpg',1)},tQ:{value:tex('steel_n.jpg')},wT_:{value:wt()},nZ_:{value:noiseT},u1:{value:new T.Vector4(q[1]*s,q[2],q[3],0)},u2:{value:new T.Vector4(q[4]*s,q[5],q[6],q[7])},u3:{value:new T.Vector4(o.d===undefined?q[8]:o.d,0,o.gv||0,q[11]*s)},gC_:{value:new T.Color(o.g===undefined?0xf4faff:o.g)},fA_:{value:o.f===undefined?-1:o.f},bT_:{value:AV[q[0]]},uT_:FT}};
/* 짐승 몸(빛깔은 원래 셰이더가 정함) 위에 돌기 진 비늘·주름을 얹음 */
BRL.over=(m,kind,o)=>{const f=m.onBeforeCompile,U=BRL.U(kind,o),k0=m.customProgramCacheKey();m.defines={...m.defines,USE_UV:''};m.onBeforeCompile=z=>{f(z);hook(z,U,0)};m.customProgramCacheKey=()=>'brlo'+k0.length+k0.slice(0,60);m.needsUpdate=true;m.userData.brl=1;return m};
BRL.hook=hook;BRL.KD=KD;BRL.AV=AV;
/* 젖은 눈: 앞쪽 극을 +z 로 둔 공. 홍채 결, 동공, 눈꺼풀 그늘 */
BRL.eyeG=(r,x,y,z,ry=0,rx=0)=>{const g=new T.SphereGeometry(r,20,14);g.rotateX(PI/2);g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z);return g};
// 눈꺼풀: 위(1)는 안쪽이 처져 매서워 보이고 아래(-1)는 얕게 받침
BRL.lidG=(r,x,y,z,ry,e,up=1)=>{const g=new T.SphereGeometry(r,22,8,0,TAU,0,up>0?1.22:.86);if(up<0)g.rotateX(PI);g.rotateX(up>0?-.16:.10);g.rotateZ(up>0?e*.30:0);g.rotateY(ry);g.translate(x,y,z);return g};
// 원색을 자연에서 볼 법한 채도로 낮춤
const hs_={h:0,s:0,l:0};BRL.nat=(c,k=.6)=>{const q=HEXC(c).clone();q.getHSL(hs_);return q.setHSL(hs_.h,hs_.s*k,hs_.l*.94).getHex()};
BRL.eye=(c,o={})=>{const k='eye'+c+JSON.stringify(o);let m=MC.get(k);if(m)return m;m=new T.MeshStandardMaterial({color:0xffffff,roughness:.06,metalness:0,envMapIntensity:1.5});m.defines={...m.defines,USE_UV:''};m.onBeforeCompile=s=>{Object.assign(s.uniforms,{ec:{value:HEXC(c)},es:{value:o.slit===undefined?1:o.slit},eg:{value:o.g===undefined?.5:o.g},nZ_:{value:noiseT}});s.fragmentShader='uniform vec3 ec;uniform float es,eg;uniform sampler2D nZ_;float eI=0.,eP=0.;\n'+s.fragmentShader.replace('#include <color_fragment>','{float a=(1.-vUv.y)*3.14159,b=vUv.x*6.28318;vec2 p=a*vec2(cos(b),sin(b));float r=length(p),n=texture2D(nZ_,vec2(vUv.x*3.,r*.35)).g,n2=texture2D(nZ_,vec2(vUv.x*8.,r*.8)).r;eI=smoothstep(1.22,1.10,r);float pr=mix(length(p)*1.18,length(p*vec2(4.6,1.05)),es);eP=smoothstep(.62,.50,pr);vec3 ir=mix(ec,ec*ec,.35)*(.22+.80*smoothstep(1.1,.25,r))*(.45+.9*n)*(.7+.5*n2);ir*=smoothstep(1.18,.86,r)*.92+.08;diffuseColor.rgb=mix(mix(vec3(.055,.026,.018),vec3(.015,.007,.006),smoothstep(1.1,1.5,r)),ir,eI)*(1.-eP*.985);}').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*eg*eI*(1.-eP);')};m.customProgramCacheKey=()=>'brleye';MC.set(k,m);return m};
/* ── 3. 여러 조각을 갈래와 함께 한 덩어리로 (옛 Mk 와 쓰는 법이 같음) ── */
const MOSS=[.07,.13,.03];class Bk{constructor(kd=1){this.L=[];this.kd=kd}k(v){this.kd=v;return this}
 add(g,c,m,ms=0,mc){this.L.push([g,c&&c.isColor?c:HEXC(c),m,ms,mc?HEXC(mc):null,this.kd]);return this}
 build(uv=0,flat=0){let n=0,t=0;for(const q of this.L){if(flat){if(q[0].index)q[0]=q[0].toNonIndexed();q[2]&&q[0].applyMatrix4(q[2]);q[2]=null;q[0].computeVertexNormals()}else if(q[2])q[0].applyMatrix4(q[2]);const p=q[0].attributes.position.count;n+=p;t+=q[0].index?q[0].index.count:p}
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*4),U=new Float32Array(n*2),I=n>65535?new Uint32Array(t):new Uint16Array(t);let v=0,w=0;
  for(const[g,c,,ms,mc,kd]of this.L){const p=g.attributes.position,k=g.attributes.normal,u=g.attributes.uv,ca=g.attributes.color,q=mc?[mc.r,mc.g,mc.b]:MOSS,A=ca&&ca.itemSize===4;for(let i=0;i<p.count;i++){const o=(v+i)*3,z=(v+i)*4,ny=k.getY(i);P[o]=p.getX(i);P[o+1]=p.getY(i);P[o+2]=p.getZ(i);N[o]=k.getX(i);N[o+1]=ny;N[o+2]=k.getZ(i);const e=.72+.28*cl(ny*.6+.6,0,1),s=ms*cl((ny-.35)*2.2,0,1);if(A){C[z]=ca.getX(i)*e;C[z+1]=ca.getY(i)*e;C[z+2]=ca.getZ(i)*e}else{const h=e*(ca?ca.getX(i):1);C[z]=c.r*h;C[z+1]=c.g*h;C[z+2]=c.b*h}C[z]+=(q[0]-C[z])*s;C[z+1]+=(q[1]-C[z+1])*s;C[z+2]+=(q[2]-C[z+2])*s;C[z+3]=A?ca.getW(i):kd;if(u){U[(v+i)*2]=u.getX(i);U[(v+i)*2+1]=u.getY(i)}}
   if(g.index)for(let i=0;i<g.index.count;i++)I[w++]=v+g.index.getX(i);else for(let i=0;i<p.count;i++)I[w++]=v+i;v+=p.count;if(!g.userData.keep)g.dispose()}
  const g=new T.BufferGeometry();for(const[k,a,s]of[['position',P,3],['normal',N,3],['color',C,4],['uv',U,2]])g.setAttribute(k,new T.BufferAttribute(a,s));g.setIndex(new T.BufferAttribute(I,1));this.L.length=0;return g}}
BRL.Mk=Bk;
/* ── 4. 조각기: 거리 함수로 부드럽게 이어 붙인 덩어리를 겉면으로 바꿈. 색과 갈래는 자리마다 ── */
const sm=BRL.sm=(a,b,k)=>{const h=k-abs(a-b);return h>0?M.min(a,b)-h*h/(4*k):M.min(a,b)},sx=BRL.sx=(a,b,k)=>-sm(-a,-b,k),
el=BRL.el=(x,y,z,a,b,c)=>{const u=x/a,v=y/b,w=z/c,k=M.sqrt(u*u+v*v+w*w);if(k<1e-5)return-M.min(a,b,c);const p=u/a,q=v/b,r=w/c;return k*(k-1)/M.sqrt(p*p+q*q+r*r)},
cp=BRL.cp=(x,y,z,ax,ay,az,bx,by,bz,r0,r1)=>{const X=bx-ax,Y=by-ay,Z=bz-az,t=cl(((x-ax)*X+(y-ay)*Y+(z-az)*Z)/(X*X+Y*Y+Z*Z),0,1),p=x-ax-X*t,q=y-ay-Y*t,r=z-az-Z*t;return M.sqrt(p*p+q*q+r*r)-r0-(r1-r0)*t},
bx=BRL.bx=(x,y,z,a,b,c,r)=>{const p=abs(x)-a+r,q=abs(y)-b+r,s=abs(z)-c+r;return hypot(M.max(p,0),M.max(q,0),M.max(s,0))+M.min(M.max(p,q,s),0)-r},
ns=BRL.ns=(x,y,z,s=0)=>(sin(x*2.1+s+1.3*sin(z*1.7+s))*cos(z*2.7+s*1.7)*.5+sin(y*3.1+x*1.3+s*2.3)*.5);
const SC_=new Map();
// f 거리, lo·hi 상자, st 칸 크기, col(x,y,z,n)→[색,갈래]
BRL.sculpt=async(key,f,lo,hi,st,col)=>{const hit=SC_.get(key);if(hit)return hit;const go=(async()=>{let tm=performance.now();const nap=async()=>{if(performance.now()-tm>7){await wait();tm=performance.now()}};
 const B=4,nx=M.ceil((hi[0]-lo[0])/st/B)*B+1,ny=M.ceil((hi[1]-lo[1])/st/B)*B+1,nz=M.ceil((hi[2]-lo[2])/st/B)*B+1,D=new Float32Array(nx*ny*nz).fill(9),id=(i,j,k)=>(k*ny+j)*nx+i,R=st*B*.87*1.7;
 for(let k=0;k<nz-1;k+=B){for(let j=0;j<ny-1;j+=B)for(let i=0;i<nx-1;i+=B){const c=f(lo[0]+(i+B/2)*st,lo[1]+(j+B/2)*st,lo[2]+(k+B/2)*st);if(abs(c)>R){for(let z=k;z<=k+B;z++)for(let y=j;y<=j+B;y++)for(let x=i;x<=i+B;x++){const o=id(x,y,z);if(D[o]===9)D[o]=c>0?8:-8}continue}for(let z=k;z<=k+B;z++)for(let y=j;y<=j+B;y++)for(let x=i;x<=i+B;x++){const o=id(x,y,z);if(abs(D[o])>=8)D[o]=f(lo[0]+x*st,lo[1]+y*st,lo[2]+z*st)}}await nap()}
 const V_=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[];const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],d=new Float64Array(8);
 for(let k=0;k<nz-1;k++){for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;for(let c=0;c<8;c++){d[c]=D[id(i+(c&1),j+(c>>1&1),k+(c>>2))];if(d[c]<0)m|=1<<c}if(m===0||m===255)continue;let n=0,x=0,y=0,z=0;for(const[a,b]of E){if((m>>a&1)===(m>>b&1))continue;const t=d[a]/(d[a]-d[b]);x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2)+((b>>2)-(a>>2))*t;n++}V_[id(i,j,k)]=P.length/3;P.push(lo[0]+(i+x/n)*st,lo[1]+(j+y/n)*st,lo[2]+(k+z/n)*st)}await nap()}
 const qd=(a,b,c,e,s)=>{if(a<0||b<0||c<0||e<0)return;s?I.push(a,b,c,a,c,e):I.push(a,c,b,a,e,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=D[id(i,j,k)]<0;if(a!==D[id(i+1,j,k)]<0)qd(V_[id(i,j-1,k-1)],V_[id(i,j,k-1)],V_[id(i,j,k)],V_[id(i,j-1,k)],a);if(a!==D[id(i,j+1,k)]<0)qd(V_[id(i-1,j,k-1)],V_[id(i-1,j,k)],V_[id(i,j,k)],V_[id(i,j,k-1)],a);if(a!==D[id(i,j,k+1)]<0)qd(V_[id(i-1,j-1,k)],V_[id(i,j-1,k)],V_[id(i,j,k)],V_[id(i-1,j,k)],a)}
 await nap();const n=P.length/3,p=new Float32Array(P),N=new Float32Array(n*3),C=new Float32Array(n*4),h=st*.6;
 for(let i=0;i<n;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2],d0=f(x,y,z);let a=f(x+h,y,z)-f(x-h,y,z),b=f(x,y+h,z)-f(x,y-h,z),c=f(x,y,z+h)-f(x,y,z-h);const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l;const e=cl(d0,-st,st);p[i*3]=x-a*e;p[i*3+1]=y-b*e;p[i*3+2]=z-c*e;N[i*3]=a;N[i*3+1]=b;N[i*3+2]=c;
  // 오목한 곳의 그늘
  let ao=0;for(const q of[2,4.5,8]){const w=st*q;ao+=cl(f(x+a*w,y+b*w,z+c*w)/w,0,1)}ao=.34+.66*M.pow(ao/3,1.3);const[q,kd]=col(x,y,z,a,b,c);C[i*4]=q.r*ao;C[i*4+1]=q.g*ao;C[i*4+2]=q.b*ao;C[i*4+3]=kd;if(i%400===0)await nap()}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,4));g.setIndex(I);return g})();SC_.set(key,go);go.catch(()=>SC_.delete(key));return go};
// 원본은 남겨 두고 옮겨 쓸 사본
BRL.use=async(...a)=>(await BRL.sculpt(...a)).clone();
/* 해골 (어깨 장식) */
BRL.skull=()=>{const b=HEXC(0xd2c4a2),k=HEXC(0x1a120c);return BRL.use('skull',(x,y,z)=>{const X=abs(x);let d=el(x,y-.035,z+.02,.088,.085,.105);d=sm(d,el(x,y+.045,z-.035,.055,.05,.055),.05);d=sm(d,cp(X,y,z,.045,-.02,.075,.082,-.015,.0,.016,.013),.02);d=sm(d,cp(X,y,z,.012,.022,.085,.06,.018,.062,.015,.014),.02);d=sx(d,-el(X-.036,y+.002,z-.085,.024,.022,.035),.012);d=sx(d,-el(x,y+.034,z-.098,.012,.018,.022),.008);d=sm(d,bx(x,y+.075,z-.045,.036,.014,.034,.012),.02);if(y<-.055&&z>.03)d+=.0035*M.max(0,cos(x*420));d=sm(d,cp(X,y,z,.056,-.06,-.01,.03,-.115,.055,.013,.013),.012);return d},[-.12,-.15,-.15],[.12,.14,.13],.0085,(x,y,z)=>[el(abs(x)-.036,y+.002,z-.08,.022,.02,.035)<.002?k:b,.1])};
/* 용·뱀 머리: 위턱까지의 머리와 아래턱을 따로 빚음. c 는 [등, 배, 등마루] 색 */
BRL.serpHead=async(key,c,o)=>{const c1=HEXC(c[0]),c2=HEXC(c[1]),c3=HEXC(c[2]||c[0]),mo=HEXC(0x5a1a1c),L=o.long===undefined?1:o.long,W=o.wide||1,br=o.brow===undefined?1:o.brow,Z=1.42*L;
 const up=(x,y,z)=>{const X=abs(x)/W;let d=el(X,y-.15,z-.02,.44,.34,.56);d=sm(d,cp(X,y,z,0,.0,-.1,0,-.12,-.75,.40,.44),.2);{const t=cl((z-.4)/(Z-.4),0,1),r=.31+(.185-.31)*t,q=hypot(X*.92,(y-(.12-.05*t))*1.28);d=sm(d,M.max(q-r,(z-Z)*.8,.3-z),.16)}
  d=sm(d,el(X-.11,y-.13,z-Z+.03,.125,.115,.17),.08);d=sm(d,cp(X,y,z,.17,.33,.98*L,.40,.45,.34,.055*br+.02,.10*br+.01),.10);d=sm(d,cp(X,y,z,.40,.44,.34,.46,.36,-.10,.10*br,.05),.10);
  d=sm(d,el(X-.36,y+.02,z-.22,.19,.23,.34),.12);d=sm(d,cp(X,y,z,.27,-.045,.42,.15,-.05,Z-.02,.07,.055),.05);
  for(let i=0;i<4;i++){const q=.66*L+i*.19*L;d=sm(d,el(x,y-.335+.045*i,z-q,.055,.045,.075),.06)}
  if(o.spk)for(let i=0;i<3;i++)d=sm(d,cp(X,y,z,.42,.16-.17*i,.10,.66-.05*i,.17-.25*i,-.36,.075,.012),.05);
  d=sx(d,-(hypot(X-.355,y-.265,z-.70)-.115),.05);d=sm(d,cp(X,y,z,.30,.165,.84,.42,.19,.56,.030,.032),.045);d=sx(d,-el(X-.125,y-.165,z-Z-.12,.042,.034,.075),.03);
  // 입천장
  if(z>.1)d=sx(d,-(y+.10),.035);return d+.006*ns(x*9,y*9,z*9,2)};
 const cu=(x,y,z,a,b)=>{const X=abs(x)/W,q=c1.clone();if(b<-.55&&z>.2&&y<-.02)return[mo,.1];const v=ss(.02,-.30,y-(z>.3?-.0:.1)*.4);q.lerp(c2,v*.85);if(y>.30&&X<.2)q.lerp(c3,.5);if(z<-.1)q.lerp(c2,ss(.1,-.35,y));return[q.multiplyScalar(.86+.22*ns(x*4,y*4,z*4,5)),1]};
 const jw=(x,y,z)=>{const X=abs(x)/W;let d=cp(X,y,z,.27,-.19,.10,.11,-.20,1.30*L,.095,.075);d=sm(d,cp(x/W,y*1.5,z,0,-.33,.15,0,-.31,1.28*L,.22,.13),.10);d=sm(d,el(x,y+.27,z-1.22*L,.12,.11,.17),.06);d=sx(d,y+.155,.03);if(o.spk)d=sm(d,cp(X,y,z,.10,-.30,.9,.10,-.46,.62,.04,.008),.04);
  const tg=el(x,y+.17,z-.80*L,.095,.045+.01*cos(x*30),.46);return M.min(d,tg)},cj=(x,y,z,a,b)=>{const X=abs(x)/W;if(X<.125&&y>-.19&&z<1.28*L&&z>.3)return[HEXC(0x8a2c34),.1];if(b>.6&&y>-.2)return[mo,.1];return[c2.clone().lerp(c1,ss(-.34,-.18,y)*.75).multiplyScalar(.88+.2*ns(x*4,y*4,z*4,8)),1]};
 const st=o.st||.036;return[await BRL.use(key+'u',up,[-.86*W,-.72,-.62],[.86*W,.72,Z+.2],st,cu),await BRL.use(key+'j',jw,[-.42*W,-.54,-.06],[.42*W,-.06,1.52*L],st,cj),Z]};
/* 지네 머리: 납작한 머리판과 갈라진 이마, 겹눈 자리 */
BRL.bugHead=(key,c)=>{const c1=HEXC(c[0]).multiplyScalar(.75),c2=HEXC(c[1]),c3=HEXC(c[2]||c[0]);return BRL.use(key,(x,y,z)=>{const X=abs(x);let d=el(x,y-.10,z-.15,.58,.30,.62);d=sm(d,el(X-.26,y-.13,z-.52,.24,.20,.26),.10);d=sm(d,cp(x,y,z,0,.05,-.2,0,.0,-.6,.40,.36),.2);d=sx(d,-cp(x,y,z,0,.44,.9,0,.42,.0,.05,.02),.09);d=sm(d,el(X-.20,y+.12,z-.55,.18,.13,.26),.08);d=sx(d,-el(x,y+.10,z-.92,.10,.09,.18),.05);d=sm(d,cp(X,y,z,.50,.02,.05,.44,-.06,.45,.09,.07),.07);if(z<-.05)d+=.02*M.sign(sin(z*22))*ss(-.05,-.2,z);return d+.004*ns(x*12,y*12,z*12,3)},[-.75,-.42,-.95],[.75,.52,.95],.040,(x,y,z,a,b)=>[(b<-.25?c2:c1).clone().lerp(c3,ss(.25,-.4,z)*.5).multiplyScalar(.85+.3*ns(x*5,y*5,z*5,4)),1])};
/* 거신의 얼굴: 눈구멍, 콧대, 광대, 다문 입. st 로 돌의 각짐을 정함 */
BRL.face=(key,A,o={})=>{const a=A[2].isColor?A[2]:HEXC(A[2]),b=A[1].isColor?A[1]:HEXC(A[1]),r=o.r===undefined?.05:o.r,wood=o.wood,mt_=o.open;return BRL.use(key,(x,y,z)=>{const X=abs(x);let d=bx(x*(1+.18*cl(.5-y,0,1)),y-.52,z,.58,.72,.50,.20);d=sm(d,el(x,y-.62,z-.12,.50,.52,.50),.12);d=sm(d,cp(X,y,z,.08,.90,.58,.52,1.0,.36,.115,.10),.07);d=sm(d,cp(x,y,z,0,.92,.52,0,.44,.70,.075,.135),.07);d=sm(d,el(X-.085,y-.43,z-.64,.075,.06,.07),.03);d=sm(d,el(X-.42,y-.46,z-.40,.17,.12,.18),.10);
  d=sx(d,-el(X-.27,y-.69,z-.62,.155,.105,.20),.05);d=sm(d,el(x,y-.18,z-.44,.33,.13,.20),.08);d=mt_?sx(d,-el(x,y-.13,z-.64,.30,.10+.02*cos(x*20),.20),.04):sx(d,-bx(x,y-.18+.10*x*x,z-.66,.30,.018,.12,.01),.035);d=sm(d,el(x,y+.10,z-.42,.24,.17,.20),.09);d=sm(d,cp(X,y,z,.56,.35,.0,.30,-.10,.36,.12,.10),.10);d=sx(d,-cp(X,y,z,.20,.42,.66,.30,.12,.60,.03,.02),.05);
  if(wood){d+=.035*sin(hypot(X-.27,(y-.69)*1.2)*34+3*ns(x*2,y*2,z*2,1))*.5+.022*sin(x*30+4*ns(x,y*2,z,3))}else d+=r*ns(x*3.4,y*3.1,z*3.7,o.s||1)+r*.45*ns(x*9,y*8,z*9,2)+.02*M.abs(ns(x*5,y*14,z*5,6));return d},[-.86,-.42,-.72],[.86,1.40,.96],o.st||.048,(x,y,z)=>[(ns(x*2,y*2,z*2,3)>.1?b:a),1])};
/* 고목의 팔다리: 꼬인 뿌리 가닥이 엉겨 붙은 기둥. 아래(-y)로 l 만큼 */
BRL.limb=(key,A,l,r,o={})=>{const a=A[0].isColor?A[0]:HEXC(A[0]),b=A[2].isColor?A[2]:HEXC(A[2]),n=o.n||5,tw=o.tw||1.1,s=o.s||1,fe=o.end;return BRL.use(key,(x,y,z)=>{let t=-y/l,d=cp(x,y,z,0,.05,0,0,-l,0,r*.72,r*.62*(o.tp||1));for(let i=0;i<n;i++){const p=i/n*TAU+s,g=t*tw*(i%2?1:.55)+p,R=r*(.62+.12*sin(t*5+i*2+s))*(1+(o.tp===undefined?0:o.tp-1)*cl(t,0,1));const qx=x-cos(g)*R,qz=z-sin(g)*R;const e=M.max(hypot(qx,qz)-r*(.30+.07*sin(t*9+i*3)),y-.12,-l-.05-y);d=sm(d,e,r*.24)}
  if(fe==='hand')for(let i=0;i<4;i++){const e=(i-1.5)*.30*r*2;d=sm(d,cp(x,y,z,e*.75,-l+.05,r*.25,e*1.15,-l-.34*(i%3?1.1:.9),r*.62,r*.24,r*.17),r*.18);d=sm(d,cp(x,y,z,e*1.15,-l-.34*(i%3?1.1:.9),r*.62,e*1.05,-l-.68,r*.42,r*.17,r*.05),r*.06)}
  if(fe==='foot')for(let i=0;i<5;i++){const p=(i-2)*.62;d=sm(d,cp(x,y,z,sin(p)*r*.4,-l+.12,cos(p)*r*.4,sin(p)*r*1.75,-l-.06,cos(p)*r*(1.85),r*.30,r*.08),r*.22)}
  if(o.kn)d=sm(d,el(x,y+l*o.kn,z-r*.45,r*.55,r*.42,r*.5),r*.3);
  return d+r*.055*sin(M.atan2(z,x)*13+y*3.2+3*ns(x*2,y*1.4,z*2,s))+r*.05*ns(x*7,y*3,z*7,s)},[-r*2.3,-l-.85,-r*2.0],[r*2.3,r*.95,r*2.5],o.st||.062,(x,y,z)=>[(ns(x*3,y*1.5,z*3,s)>.12?b:a),1])};
BRL.trunk=(key,A,o={})=>{const a=A[0].isColor?A[0]:HEXC(A[0]),b=A[2].isColor?A[2]:HEXC(A[2]);return BRL.use(key,(x,y,z)=>{const X=abs(x);let d=el(x,y-1.25,z,1.18,1.0,.80);d=sm(d,cp(x,y,z,0,.55,0,0,-.35,0,.78,.72),.35);d=sm(d,cp(X,y,z,.5,1.75,-.05,1.65,1.95,-.05,.52,.46),.35);
  for(let i=0;i<9;i++){const p=(i-4)*.42+.1,q=p+.5*sin(i*2.1);d=sm(d,cp(x,y,z,sin(p)*.62,-.35,cos(p)*.55,sin(q)*1.12,1.05,cos(q)*.72,.17,.20),.10);d=sm(d,cp(x,y,z,sin(q)*1.12,1.05,cos(q)*.72,sin(q)*(.95+.1*i%2),2.05,cos(q)*.42,.20,.14),.10)}
  d=sm(d,el(X-.55,y-1.45,z-.55,.42,.30,.26),.14);d=sx(d,-el(x,y-1.16,z-.92,.21,.30,.26),.10);
  return d+.035*sin(x*15+3*ns(x*1.2,y*1.6,z,2)+y*2)*cl(z+.6,0,1)+.05*ns(x*4,y*2.2,z*4,3)},[-2.3,-1.0,-1.15],[2.3,2.75,1.35],o.st||.095,(x,y,z)=>[(ns(x*2,y*1.2,z*2,3)>.1?b:a),1])};
/* ── 5. 무게가 실린 움직임: 목표를 따라가는 용수철. 끝나면 저절로 넘쳤다가 돌아옴 ── */
const sp_=BRL.sp=(o,k,to,dt,f=3,z=.55)=>{const S=o.sp_||(o.sp_={});let q=S[k];if(!q)q=S[k]=[to,0];const w=f*TAU;let n=M.max(1,M.ceil(dt/.012));if(n>8){q[0]=to;q[1]=0;return to}const h=dt/n;while(n--){q[1]+=(w*w*(to-q[0])-2*z*w*q[1])*h;q[0]+=q[1]*h}return q[0]};
BRL.kick=(o,k,v)=>{const S=o.sp_||(o.sp_={});(S[k]||(S[k]=[0,0]))[1]+=v};
const se=k=>{k=cl(k,0,1);return k*k*(3-2*k)};
// 힘 모으기 0→1, 내려침 뒤 -1 까지 넘어갔다가 풀림. 예고가 터지는 때(기술 길이의 9할)에 맞춤
BRL.wind=(t,a=.62,b=.90)=>t<a?se(t/a):t<b?1-.06*sin((t-a)*60)*((t-a)/(b-a)):1-2*se((t-b)/(1-b));
// 우두머리 b 에서 다친 정도·도는 빠르기·바라볼 곳을 읽음
const inf=BRL.inf=(o,b,dt)=>{const I=o.if_||(o.if_={hp:b.hp,r:b.r,w:0,ht:0,lk:0,pt:0,v:0,ac:0});if(!(dt>0))return I;const d=b.r-I.r,w=M.atan2(sin(d),cos(d))/dt;I.r=b.r;I.w+=(cl(w,-5,5)-I.w)*M.min(1,dt*8);I.hit=0;if(b.hp!==undefined&&I.hp!==undefined&&b.hp<I.hp&&!b.dead&&(I.ht-=dt)<=0){I.hit=cl(.35+(I.hp-b.hp)/(b.mx||1)*30,.35,1);I.ht=.42;I.sd=rnd()<.5?-1:1}else if(I.ht>0)I.ht-=dt;I.hp=b.hp;
 let y=0,p=0;if(typeof P!=='undefined'&&!b.dead&&(b.eg||b.raid||b.ow||!b.lk_)&&!P.dead){const dx=P.x-b.x,dz=P.z-b.z,D=hypot(dx,dz);if(D<30&&D>.5){const a=M.atan2(dx,dz)-b.r;y=M.atan2(sin(a),cos(a));y=abs(y)>2.1?0:cl(y,-.85,.85);p=cl(((b.h||3)*.8-1.4)/D,-.2,.6)}}I.lk=y;I.pt=p;return I};
/* 사람 뼈대 위에 더하는 숨·무게 옮김·시선·움찔. 본래 동작 뒤에 살짝만 돌림 */
const ax=(b,x,y,z)=>{if(!b)return;x&&b.rotateX(x);y&&b.rotateY(y);z&&b.rotateZ(z)};
const HB=['spine001','spine002','spine003','neck','head','shoulderL','shoulderR'];
BRL.hum=(o,b,dt,k=1)=>{const B=o.bones;if(!B||!B.spine002||!B.head)return;const U_=o.hu_||(o.hu_=HB.map(()=>[new T.Quaternion(9,9,9,9),new T.Quaternion()]));HB.forEach((n,i)=>{const q=B[n];if(!q)return;if(q.quaternion.equals(U_[i][0]))q.quaternion.copy(U_[i][1]);else U_[i][1].copy(q.quaternion)});const I=inf(o,b,dt),a=b.act,t=a?cl(a.t/a.d,0,1):0,D=b.dead?0:1,s=now*1.45+(b.id||1);if(I.hit){BRL.kick(o,'hx',-I.hit*2.6);BRL.kick(o,'hy',I.hit*I.sd*2.2)}
 const big=a&&/slam|heavy|pounce|dive|leap/.test(a.k),call=a&&/roar|cast|howl|call/.test(a.k),u=a?BRL.wind(t):0,lean=sp_(o,'ln',D*(big?-.13*u:call?-.10*sin(PI*t):a&&a.k!=='weak'?-.06*u:0),dt,2.6,.5),hx=sp_(o,'hx',0,dt,2.2,.35),hy=sp_(o,'hy',0,dt,2,.35),ly=sp_(o,'ly',D*I.lk*(a?.35:.8),dt,.9,.8),lp=sp_(o,'lp',D*I.pt*(a?.3:1),dt,.9,.8),tw=sp_(o,'tw',cl(-I.w*.05,-.16,.16)*D,dt,1.4,.45),br=sin(s)*D;
 const n=k*.5;ax(B.spine001,(lean+hx)*n,(hy+tw)*n*.6,.010*sin(s*.5)*D*k);ax(B.spine002,(lean+hx)*n-.012*br*k,(hy+tw+ly*.25)*n,0);ax(B.spine003,-.010*br*k,ly*.18*k,0);ax(B.neck,(.006*br+lp*.30-lean*.4)*k,ly*.26*k,0);if(!o.lkY)ax(B.head,(lp*.45-lean*.5-hx*.6)*k,(ly*.34-tw*.5)*k,.02*sin(s*.31)*k*D);if(B.shoulderL&&B.shoulderR){ax(B.shoulderL,0,0,.010*br*k);ax(B.shoulderR,0,0,-.010*br*k)}HB.forEach((n,i)=>{B[n]&&U_[i][0].copy(B[n].quaternion)})};
/* 쓰러짐: 무릎이 풀리고, 점점 빠르게 넘어가 땅에서 한 번 튐 → [무릎, 기울기] */
BRL.fall=(d,T_=1.15)=>{const k=se(d/(T_*.45)),u=cl((d-T_*.22)/(T_*.78),0,1);let e=u*u*u;if(d>T_){const v=(d-T_)/.34;e=v<1?1-.055*sin(PI*v):1}return[k,e]};
/* ── 6. 사람형: 꾸밈 없는 우두머리에게도 정밀한 얼굴과 머리카락을 줌 ── */
BRL.body=m=>{if(!m)return false;const s=m.map&&m.map.image&&m.map.image.src||'';if(/skin_|\/eye\.|brow|lash|hg\d|hair/.test(s))return true;if(typeof LKM_!=='undefined')for(const k in LKM_)if(LKM_[k]===m)return true;return false};
BRL.skin=m=>{const s=m&&m.map&&m.map.image&&m.map.image.src||'';return/skin_/.test(s)};
BRL.ap=(opt,look)=>{try{const o=lkRead(opt.ap||lkAuto(opt.n,opt.cls,opt.job));return lkPack({...o,...look})}catch{return opt.ap}};
const FL={0:{hc:8,hs:6,sk:4,be:4,mk:2,ec:6},1:{hc:8,hs:6,sk:0,ec:3},2:{hc:0,hs:7,sk:1,ec:7,mk:1},3:{hc:1,hs:3,be:4,sk:4,ec:2}};
if(typeof FB!=='undefined')for(const b of FB)if(b.opt&&!b.opt.ap&&FL[b.id]&&typeof lkRead==='function'){const p=BRL.ap(b.opt,FL[b.id]);if(p){b.opt={...b.opt,ap:p};if(typeof BS!=='undefined')for(const q of BS)if(q.id===b.id&&!q.raid&&!q.md)q.opt=b.opt}}
/* ── 7. 짐승 머리 신장과 신: 매끈한 머리에 털·비늘을 입히고, 신은 정밀한 사람 얼굴로 ── */
const DK={rabbit:['fur',.020],boar:['fur',.030],rat:['fur',.013],goat:['fur',.024],horse:['fur',.008],ox:['fur',.013],tiger:['fur',.022],dog:['fur',.028],monkey:['fur',.022],rooster:['fea',0],snake:['sca',0],dragon:['sca',0]},
GL={god0:{hc:0,hs:7,sk:2,be:0,ec:3},god1:{hc:8,hs:7,sk:0,ec:7},god2:{hc:8,hs:6,sk:1,be:4,ec:6},god3:{hc:10,hs:8,sk:0,ec:7}},CMP=new Map();
const comps=(k,g)=>{let r=CMP.get(k);if(r)return r;const p=g.attributes.position,I=g.index.array,A=g.attributes.aM.array,n=p.count,pr=[...Array(n).keys()],f=i=>{while(pr[i]!==i)i=pr[i]=pr[pr[i]];return i},mp=new Map(),C=new Map();for(let i=0;i<n;i++){const s=M.round(p.getX(i)*400)+','+M.round(p.getY(i)*400)+','+M.round(p.getZ(i)*400);mp.has(s)?pr[f(i)]=f(mp.get(s)):mp.set(s,i)}for(let i=0;i<I.length;i+=3){pr[f(I[i])]=f(I[i+1]);pr[f(I[i+1])]=f(I[i+2])}
 for(let i=0;i<n;i++){const q=f(i);let c=C.get(q);if(!c)C.set(q,c={n:0,a:[9,9,9],b:[-9,-9,-9],m:[0,0,0],t:[]});c.n++;const v=[p.getX(i),p.getY(i),p.getZ(i)];for(let j=0;j<3;j++){c.a[j]=M.min(c.a[j],v[j]);c.b[j]=M.max(c.b[j],v[j]);c.m[j]+=A[i*4+j]}}for(let i=0;i<I.length;i+=3)C.get(f(I[i])).t.push(I[i],I[i+1],I[i+2]);r=[...C.values()].sort((a,b)=>b.n-a.n);for(const c of r){c.m=c.m.map(v=>v/c.n);c.c=c.a.map((v,j)=>(v+c.b[j])/2);c.s=c.a.map((v,j)=>c.b[j]-v)}CMP.set(k,r);return r},
sub=(g,L)=>{const o=new T.BufferGeometry();for(const a in g.attributes)o.setAttribute(a,g.attributes[a]);const I=[];for(const c of L)for(const i of c.t)I.push(i);o.setIndex(I);return o},DM=new Map();
const headM=(m0,kd,len,sh,ey,cen)=>{const k=[kd,len,sh,ey.join()].join();let m=DM.get(k);if(m)return m;m=m0.clone();m.envMapIntensity=1;const f=m0.onBeforeCompile,U={wT_:{value:wt()},nZ_:{value:noiseT},fT_:{value:tex(kd==='sca'?'leather_n.jpg':'fur_n.jpg')},fA2:{value:tex('fur_a.jpg',1)},eA_:{value:new T.Vector4(...(ey[0]||[0,9,0,0]))},eB_:{value:new T.Vector4(...(ey[1]||[0,9,0,0]))},cN_:{value:new T.Vector3(...cen)}};
 m.onBeforeCompile=z=>{f(z);Object.assign(z.uniforms,U);z.vertexShader='varying mat3 vBm;varying vec3 vBn;varying float vSh;uniform vec3 cN_;\n'+z.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvBn=normal.xyz;vBm=normalMatrix;\n').replace('#include <project_vertex>',sh?`vSh=(float(gl_InstanceID)+1.)/${sh.toFixed(1)};{float bk=smoothstep(.02,-.16,position.z)+smoothstep(cN_.y-.02,cN_.y-.20,position.y),l=${len.toFixed(4)}*(.55+1.9*min(1.,bk))*smoothstep(.45,.62,aM.x)*step(aM.y,.2)*(1.-.75*smoothstep(.16,.30,position.z));if(l<.0015)l=-.02;transformed+=normalize(normal.xyz)*l*vSh+vec3(0.,-.55,-.45)*l*vSh*vSh;}\n#include <project_vertex>`:'vSh=0.;\n#include <project_vertex>');
  z.fragmentShader='varying mat3 vBm;varying vec3 vBn;varying float vSh;uniform sampler2D wT_,nZ_,fT_,fA2;uniform vec4 eA_,eB_;uniform vec3 cN_;\n'+z.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 bN=normalize(vBn),w=pow(abs(bN),vec3(4.));w/=w.x+w.y+w.z;vec2 x=vO_.zy,y=vO_.xz,q=vO_.xy;float org=(1.-smoothstep(${kd==='sca'?'.36,.55':'.1,.3'},vM_.y))*(1.-smoothstep(.12,.25,vM_.z)),big=texture2D(nZ_,q*2.1+x*.7).r,fin=texture2D(nZ_,(q+x)*9.).r;vec3 pn=vec3(0.);
${kd==='fur'?`#define F3_(t,s) (texture2D(t,x*(s))*w.x+texture2D(t,y*(s))*w.y+texture2D(t,q*(s))*w.z)
 float fu=org*smoothstep(.40,.60,vM_.x),L=dot(F3_(fA2,3.4).rgb,vec3(.33))/.07;diffuseColor.rgb*=mix(1.,(.42+.58*min(L,2.))*(.74+.52*big),fu);vec3 a=texture2D(fT_,x*3.4).xyz*2.-1.,b=texture2D(fT_,y*3.4).xyz*2.-1.,c=texture2D(fT_,q*3.4).xyz*2.-1.;pn=(w.x*vec3(0.,a.y,a.x)+w.y*vec3(b.x,0.,b.y)+w.z*vec3(c.x,c.y,0.))*fu*.9;roughnessFactor=mix(roughnessFactor,.78,fu);
 float nk=org*(1.-smoothstep(.40,.60,vM_.x));diffuseColor.rgb*=1.-nk*.35*(1.-fin);`:kd==='sca'?`float fr=smoothstep(.10,.32,vO_.z),sc=mix(3.4,6.0,fr);vec4 c0=texture2D(wT_,x*sc)*w.x+texture2D(wT_,y*sc)*w.y+texture2D(wT_,q*sc)*w.z;vec2 a=texture2D(wT_,x*sc).gb*2.-1.,b=texture2D(wT_,y*sc).gb*2.-1.,c=texture2D(wT_,q*sc).gb*2.-1.;pn=(w.x*vec3(0.,a.y,a.x)+w.y*vec3(b.x,0.,b.y)+w.z*vec3(c.x,c.y,0.))*org*.75;diffuseColor.rgb*=mix(1.,(.36+.64*smoothstep(.0,.34,c0.r))*(.72+.56*c0.a)*(.75+.5*big),org);roughnessFactor=mix(roughnessFactor,.40+.35*(1.-c0.r)+.2*(fin-.5),org);`:kd==='non'?'':`org*=smoothstep(.49,.54,vM_.x);float r=floor(x.y*46.),f=fract(x.y*46.);vec2 u=vec2(fract((x.x+q.x*.6)*34.+.5*mod(r,2.))-.5,f);float e=length(vec2(u.x*1.15,(u.y-.95)*.9)),k=smoothstep(.62,.46,e),br=.5+.5*sin((abs(u.x)*3.+u.y)*22.);diffuseColor.rgb*=mix(1.,mix(.40,.80+.30*br,k)*(.70+.60*big),org);pn=vec3(u.x*.5,(.5-u.y)*.8,0.)*org*k;roughnessFactor=mix(roughnessFactor,.66,org);`}
 mat3 bm=mat3(normalize(vBm[0]),normalize(vBm[1]),normalize(vBm[2]));normal=normalize(normal+bm*pn);
 // 눈: 테두리는 어둡게, 가운데 동공, 위쪽은 눈꺼풀 그늘
 for(int i=0;i<2;i++){vec4 E=i==0?eA_:eB_;vec3 d=(vO_-E.xyz)/max(E.w,.001);float l=length(d);if(l<1.35){float ir=1.-smoothstep(.60,1.10,length(d.xy*vec2(1.,1.))),lid=smoothstep(.95,.30,d.y);diffuseColor.rgb*=mix(.10,1.,lid)*mix(.35,1.,ir)*(.55+.7*texture2D(nZ_,vec2(atan(d.y,d.x)*1.6,l*.4)).g);if(vM_.z>.1)roughnessFactor=.05;}else{float sh=1.-smoothstep(1.35,2.3,l);diffuseColor.rgb*=1.-.45*sh*org;}}
}`).replace('totalEmissiveRadiance+=bc_*vM_.z*2.6*pl_','totalEmissiveRadiance+=diffuseColor.rgb*vM_.z*.5*pl_').replace('uRm*fr_*(.10+.30*bc_)','uRm*fr_*(.02+.10*bc_)')
  if(sh)z.fragmentShader=z.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{vec3 bn=abs(vBn);vec2 f=bn.y>bn.x&&bn.y>bn.z?vO_.xz:bn.x>bn.z?vO_.zy:vO_.xy;vec2 g=f*vec2(420.,330.),c=floor(g);g.x+=.5*mod(c.y,2.);c=floor(g);float r=fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453);vec2 o=fract(g)-.5+(vec2(fract(r*17.3),fract(r*57.1))-.5)*.4;float t=.35+.65*r;if(vSh>t||length(o)>.60*(1.-vSh/t)+.10||vM_.x<.45||vM_.y>.2)discard;}`).replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=.45+.7*vSh;reflectedLight.directDiffuse*=.62+.5*vSh;\n#include <aomap_fragment>');
 };m.customProgramCacheKey=()=>'brlh'+kd+(sh?sh+'_'+len:'');DM.set(k,m);return m};
// 물먹은 듯 번들거리던 가죽 바지·천을 마른 가죽으로
const TM=new Map(),tame=m=>{if(m&&BRL.skin(m)){/* 다리에 칠한 바지도 마른 가죽으로 */let r=TM.get(m);if(r)return r;r=m.clone();const f=m.onBeforeCompile,k=m.customProgramCacheKey();r.onBeforeCompile=(s,...a)=>{f.call(m,s,...a);if(s.fragmentShader.includes('lgM'))s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','roughnessFactor=mix(roughnessFactor,max(roughnessFactor,.70),lgM);metalnessFactor*=1.-lgM*.85;diffuseColor.rgb*=1.-lgM*.18;\n#include <lights_physical_fragment>')};r.customProgramCacheKey=()=>'brt'+k;TM.set(m,r);return r}
 if(!m||!m.isMeshStandardMaterial||!/^(lea|lea2|wolB|iron)$/.test(m.name||''))return m;let r=TM.get(m);if(r)return r;r=m.clone();const f=m.onBeforeCompile,ir=m.name==='iron';const k=m.customProgramCacheKey();r.onBeforeCompile=(s,...a)=>{f.call(m,s,...a);s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>',`roughnessFactor=max(roughnessFactor,${ir?'.50':'.68'});metalnessFactor*=${ir?'.80':'.12'};diffuseColor.rgb*=${ir?'.72':'.80'};\n#include <lights_physical_fragment>`)};r.customProgramCacheKey=()=>'brg'+(ir?1:0)+k;r.envMapIntensity=ir?1.1:.7;TM.set(m,r);return r};
BRL.tame=o=>{for(const q of[...(o.mg||[]),...(o.gx||[])])q.material=Array.isArray(q.material)?q.material.map(tame):tame(q.material)};
BRL.div=()=>{if(typeof DIV==='undefined'||!DIV.make||DIV.make.brl)return;const mk0=DIV.make;let god=null;{const h0=RB2.human;RB2.human=async(opt,s,c)=>{const G=god;god=null;if(!G)return h0(opt,s,c);const o=await h0({...opt,ap:BRL.ap({n:opt.n,cls:opt.cls,job:opt.job},G.l)},s,{...c,skin:undefined,bald:0,hair:undefined});G.g=o.mg[0].geometry;G.v=[...o.mg,...o.bones.head.children].map(q=>[q,q.visible]);return o}}
 const mk=DIV.make=async(q,D)=>{const k=q[0],G=GL[k]?{l:GL[k]}:null;god=G;let o;try{o=await mk0(q,D)}finally{god=null}try{BRL.tame(o);for(const r of[o.dvH,o.wpn])r&&r.traverse(q=>{if(q.isMesh&&q.geometry.attributes.aM)q.material=headM(q.material,'non',0,0,[],[0,0,0])});G?asGod(o,k,G):await asBeast(o,k)}catch(e){console.warn('우두머리 다듬기',e)}
  const a0=o.an;o.an=(b,dt,sp)=>{a0(b,dt,sp);if(G&&G.ok)o.bones.head.scale.setScalar(1);BRL.hum(o,b,dt,.8)};return o};mk.brl=1};
const meshOf=(o,g)=>{let r=null;o.g.traverse(q=>{if(q.isMesh&&!q.isSkinnedMesh&&q.geometry===g)r=q});return r},headOf=o=>{const L=[];o.bones.head.traverse(q=>{if(q.isMesh&&!q.isSkinnedMesh&&q.geometry.attributes.aM)L.push(q)});return L};
async function asBeast(o,k){const K=DK[k],[hm,bm]=headOf(o);if(!K||!hm)return;const g=hm.geometry,C=comps(k,g),main=C[0],cen=main.c,E=C.filter(c=>c!==main&&c.m[0]<45&&c.m[2]>40&&M.max(...c.s)<.055&&c.n>50&&abs(c.c[0]-cen[0])>.03).slice(0,2),ey=E.map(c=>[...c.c,M.max(...c.s)/2*1.05]);if(ey.length===1){const e=ey[0];ey.push([2*cen[0]-e[0],e[1],e[2],e[3]])}
 const fur=K[0]==='fur';let L=C;if(fur&&k!=='horse')L=C.filter(c=>c===main||!(c.n<=10&&c.m[0]>190));hm.geometry=sub(g,L);const m0_=hm.material;hm.material=headM(hm.material,K[0],0,0,ey,cen);if(bm)bm.material=headM(bm.material,K[0],0,0,ey,cen);
 if(fur&&Q>.3&&!(typeof OPTV!=='undefined'&&OPTV.lt)){const n=Q>=1?9:Q>=.5?7:5,sg=sub(g,[main]);for(const[G,src]of[[sg,hm],bm&&[bm.geometry,bm]].filter(Boolean)){const im=new T.InstancedMesh(G,headM(m0_,'fur',K[1]*(k==='horse'?1:1.15),n,ey,cen),n),I=new T.Matrix4();for(let i=0;i<n;i++)im.setMatrixAt(i,I);im.frustumCulled=false;im.userData.r2=1;src.add(im)}}
 // 눈꺼풀
 if(ey.length){const B=new Bk(1),p=g.attributes.position,c=g.attributes.aC.array;let i0=0,bd=9;for(const i of main.t){const d=hypot(p.getX(i)-ey[0][0],p.getY(i)-ey[0][1]-.05,p.getZ(i)-ey[0][2]);if(d<bd){bd=d;i0=i}}const col=new T.Color(M.pow(c[i0*4]/255,2),M.pow(c[i0*4+1]/255,2),M.pow(c[i0*4+2]/255,2)).multiplyScalar(.55);for(const e of ey){const s=e[0]>cen[0]?1:-1;for(const u of[1,-1])B.add(BRL.lidG(e[3]*(u>0?1.16:1.13),e[0],e[1],e[2],s*.7,s,u),col)}const l=new T.Mesh(B.build(),BRL.m('hide',{f:1,s:4}));l.frustumCulled=false;l.userData.r2=1;hm.add(l)}}
function asGod(o,k,G){if(!G.g)return;const hs=headOf(o),hm=hs[0],hb=o.bones.head;if(!hm)return;const C=comps(k,hm.geometry),gold=C.filter(c=>c.m[1]>200).sort((a,b)=>b.n-a.n)[0];o.mg[0].geometry=G.g;for(const[q,v]of G.v)if(!q.geometry||!q.geometry.attributes.aM)q.visible=v;hb.scale.setScalar(1);G.ok=1;for(const q of hs)q.visible=false;
 if(gold){// 관만 남겨 사람 머리 둘레에 맞춰 씌움
  const lo=gold.a[1],L=C.filter(c=>c===gold||c.a[1]>lo-.02&&c.b[1]>lo+.03&&(c.m[1]>120||c.m[2]>60||c.n<60&&c.m[0]<90)),ms=o.g.scale.x;o.g.scale.setScalar(1);o.g.updateMatrixWorld(true);const H=o.at('head',0,0,0),y=V().setFromMatrixPosition(hb.matrixWorld),s=.262/M.max(.12,M.min(gold.s[0],.30)),c=new T.Mesh(sub(hm.geometry,L),headM(hm.material,'non',0,0,[],[0,0,0]));c.scale.setScalar(s);c.position.set(y.x-gold.c[0]*s,y.y+.128-lo*s,y.z+.012-gold.c[2]*s);c.rotation.x=-.05;c.castShadow=true;c.frustumCulled=false;c.userData.r2=1;H.add(c);o.g.scale.setScalar(ms);o.g.updateMatrixWorld(true)}}
/* ── 8. 들판 우두머리 넷: 원뿔 뿔 대신 휜 뿔, 몸짓에 숨과 무게 ── */
BRL.fld=()=>{if(BRL.fl_||typeof spawnModel!=='function')return;BRL.fl_=1;const s0=spawnModel;spawnModel=async u=>{const had=u.o,q=await s0(u);try{if(u.o&&!had&&u.boss&&u.o.bones&&u.o.bones.head){if(u.horn){const H=u.o.bones.head,B=new Bk(.35),k=u.horn;H.traverse(e=>{if(e.isMesh&&e.material===spawnModel.hm||e.isMesh&&e.material===s0.hm)e.visible=false});for(const s of[-1,1])B.add(horn([[s*.050,.135,.045],[s*.085,.19,.055],[s*.115,.24+.02*k,.03],[s*.10,.30+.045*k,-.01]],.019,.002,26,12),0x5a4636);const m=new T.Mesh(B.build(),BRL.m('gear'));m.castShadow=true;H.add(m)}}}catch(e){console.warn('뿔',e)}return q};Object.assign(spawnModel,s0);};
addEventListener('load',()=>{try{BRL.div();BRL.fld()}catch(e){console.warn('신장',e)}});
/* 셰이더를 못 만드는 기기면 보이지 않는 우두머리가 되지 않게 민무늬로 되돌림 */
const okP=new Set();BRL.safe=()=>{if(!BRL.on||!MC.size||typeof R==='undefined')return;const gl=R.getContext();for(const p of R.info.programs){if(okP.has(p.id)||p.cacheKey.indexOf('brl')<0)continue;if(gl.getProgramParameter(p.program,gl.LINK_STATUS)||gl.isContextLost()){okP.add(p.id);continue}BRL.on=0;for(const m of MC.values()){m.onBeforeCompile=()=>{};m.customProgramCacheKey=()=>'brl_plain';m.needsUpdate=true}return}};
setInterval(()=>{try{BRL.safe()}catch{}},2500);
}
