/* 살아 있는 살결과 눈: look.js 의 피부·눈 재질 위에 덧입힘 (move.js 가 넣은 표정 코드 뒤에 붙음)
   피부 — 살 속으로 번지는 빛(붉은빛이 더 멀리), 자리마다 다른 혈색과 번들거림, 얇은 귀를 지나온 빛, 햇볕에서 하얗게 날아가지 않는 밝기
   눈 — 알맞은 크기의 눈동자, 눈꺼풀 그늘, 핏기 도는 흰자, 눈물 자국의 반짝임. 빛의 세기를 따라가므로 밤에도 혼자 빛나지 않음 */
const FLESH={on:1,U:{sk:{value:new T.Vector4(.24,.60,.52,1)},ey:{value:new T.Vector4(1,1,1,1)}}};
{const LOW=()=>Q<1||typeof OPTV!=='undefined'&&OPTV.lt,U=FLESH.U;
 // 얼굴 그림 자리(가로 = 정수리에서 턱, 세로 = 좌우). 가운데가 .5245 이므로 좌우를 접어서 씀
 const REG=`
float flG(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
float flH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float flN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(flH(i),flH(i+vec2(1.,0.)),f.x),mix(flH(i+vec2(0.,1.)),flH(i+vec2(1.,1.)),f.x),f.y);}
`,
 SKP=REG+`uniform vec4 flA;vec3 flNg=vec3(0.,0.,1.);float flT=0.,flO=0.,flW=0.,flX=1.;
`,
 // 1) 혈색: 그림에 구워진 얼룩을 고르게 펴고, 살 밑의 핏기를 자리마다 다르게
 COL=f=>`
{vec2 u=(vUv-vec2(.755,.355))/vec2(.245,.31);float e=(u.x>0.&&u.y>0.&&u.y<1.&&u.x<1.)?smoothstep(0.,.1,u.x)*smoothstep(0.,.05,u.y)*smoothstep(1.,.95,u.y):0.;
 float n1=flN(vUv*46.),n2=flN(vUv*130.+7.),n3=flN(vUv*420.+3.);
 if(e>0.){vec2 p=vec2(u.x,abs(u.y-.5245));float lip=flG(p,vec2(.630,.0),vec2(.052,.080)),eye=flG(p,vec2(.340,.108),vec2(.040,.075)),brow=flG(p,vec2(.265,.11),vec2(.030,.085)),nos=flG(p,vec2(.505,.03),vec2(.035,.040)),kp=clamp(1.-1.15*max(max(lip,eye),max(brow*.8,nos)),0.,1.);
#ifdef FLHI
  vec3 lo=textureLod(fm,u,5.6).rgb,av=textureLod(fm,vec2(.42,.5245),8.).rgb;diffuseColor.rgb*=mix(vec3(1.),clamp(av/max(lo,vec3(.02)),.6,1.6),.50*kp*e);
#endif
  float ch=flG(p,vec2(.455,.205),vec2(.085,.085)),nt=flG(p,vec2(.462,.0),vec2(.050,.050)),ear=flG(p,vec2(.375,.455),vec2(.085,.050)),cn=flG(p,vec2(.780,.0),vec2(.060,.09)),fh=flG(p,vec2(.150,.0),vec2(.085,.20)),br=flG(p,vec2(.40,.0),vec2(.09,.028)),ue=flG(p,vec2(.392,.108),vec2(.020,.060)),jaw=smoothstep(.56,.68,u.x)*(1.-lip);
  float b=clamp(ch*.62+nt*.60+ear*.95+cn*.30+eye*.30,0.,1.)*(.70+.6*n1);diffuseColor.rgb*=mix(vec3(1.),${f?'vec3(1.05,.80,.79)':'vec3(1.03,.80,.76)'},b*e*${f?'.16':'.36'});diffuseColor.rgb*=mix(vec3(1.),vec3(1.,.985,.90),fh*.7*e);diffuseColor.rgb*=mix(vec3(1.),vec3(.90,.84,.88),ue*.55*e);
  ${f?'':'diffuseColor.rgb*=mix(vec3(1.),vec3(.86,.89,.92),jaw*(.55+.45*n3)*.62*e);'}
  // 입술 세로 주름
  float lw=flN(vec2(u.x*26.,u.y*330.));diffuseColor.rgb*=1.-lip*e*.24*smoothstep(.45,.95,lw);
  // 콧구멍·눈구석·입 사이처럼 오목한 곳은 붉은 그늘
  float cv=max(flG(p,vec2(.512,.022),vec2(.012,.015)),flG(p,vec2(.342,.040),vec2(.016,.014))*.5);diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.42,.38),cv*.8*e);
  flO=e*clamp(fh*.62+nt*.95+br*.8+cn*.38+flG(p,vec2(.565,.0),vec2(.02,.05))*.4-ch*.42,-.5,1.);flT=e*clamp(ear*1.1+flG(p,vec2(.495,.050),vec2(.020,.020))*.35,0.,1.);flW=lip*e;}
{float hr=smoothstep(.115,.02,u.x+.018*(n2-.5)+.10*smoothstep(.16,.40,abs(u.y-.5245)-.0)*0.);diffuseColor.rgb*=mix(vec3(1.),vec3(.46,.38,.35),hr*.75);}
 // 눈구멍 안쪽 살: 새빨간 바탕이 눈꼬리로 비치지 않게
 {vec2 k=(vUv-vec2(.078,.41))/vec2(.085,.055);if(dot(k,k)<1.)diffuseColor.rgb*=vec3(.20,.24,.24);}
 // 온몸: 얼룩덜룩한 핏기와 옅은 점
 float v=n1*.6+n2*.4-.5;diffuseColor.rgb*=1.+vec3(.03,-.075,-.080)*v*2.;diffuseColor.rgb*=.965+.07*n3;
#ifdef FLHI
 {vec2 g=vUv*vec2(150.,150.),c=floor(g);float r=flH(c+17.);if(r>.972){vec2 o=vec2(flH(c+3.),flH(c+9.))*.6+.2;float d=length(fract(g)-o),s=.05+.13*flH(c+5.);diffuseColor.rgb*=mix(vec3(1.),vec3(.70,.55,.48),smoothstep(s,s*.35,d)*(.25+.5*flH(c+1.)));}}
#endif
 // 몸의 살빛을 얼굴과 맞춤: 주황기를 덜고, 넓은 얼룩과 비치는 핏줄 기운을 옅게 더함. 얼굴은 조금 덜 희게
 {float bd=1.-e,n4=flN(vUv*17.+3.);vec3 c=diffuseColor.rgb;float l=dot(c,vec3(.3,.55,.15));c=mix(c,mix(vec3(l),c,.74)*vec3(.97,1.0,1.05),bd);c*=mix(vec3(1.),mix(vec3(1.05,.97,.94),vec3(.93,.98,1.0),smoothstep(.3,.7,n4)),bd*.8);c*=mix(vec3(1.),vec3(.93,.895,.865),e);diffuseColor.rgb=c*(.955+.09*flN(vUv*900.));}
 flX=.6+.8*n3;}
`,
 // 2) 빛: 붉은빛은 그늘 쪽으로 더 번지고, 살결 요철은 푸른빛에서 더 또렷함. 번들거림은 넓은 것과 좁은 것 두 겹
 DIR=`
#if NUM_DIR_LIGHTS>0
#define FLSUN directionalLights[0]
#endif
void flDirect(const in IncidentLight dl,const in GeometricContext g,const in PhysicalMaterial m,inout ReflectedLight r){vec3 L=dl.direction;float a=dot(g.normal,L),s=dot(flNg,L);
 vec3 w=vec3(.25,.12,.07),nl=mix(vec3(s),vec3(a),vec3(.30,.68,.84)),d=clamp((nl+w)/(1.+w),0.,1.);d*=mix(d,vec3(1.),vec3(.55,.8,.9));vec3 c=dl.color;
#if NUM_DIR_LIGHTS>0
 vec3 S0=FLSUN.color;if(dot(L,FLSUN.direction)>.9999){float sh=clamp(dl.color.g/max(S0.g,1e-4),0.,1.),k=smoothstep(.22,-.08,s);vec3 q=vec3(pow(sh,.88),sh,pow(sh,1.06));q=max(q,vec3(.105,.068,.054)*k);c=S0*q;
  // 얇은 살(귀·콧방울)을 지나온 빛
  float t=pow(clamp(dot(g.viewDir,-normalize(L+flNg*.35)),0.,1.),2.)*flT+.22*flT*clamp(-s,0.,1.);r.directDiffuse+=S0*vec3(.60,.115,.045)*t*.55*max(sh,.12);}
#endif
 r.directDiffuse+=c*d*BRDF_Lambert(m.diffuseColor);
 vec3 I=dl.color*clamp(a,0.,1.);
#ifdef FLHI
 vec3 n2=normalize(mix(g.normal,flNg,.35)+vec3(1e-5));// 겹마다 제 쪽 빛 각도를 곱해야 테두리에서 터지지 않음
 r.directSpecular+=I*.80*BRDF_GGX(L,g.viewDir,g.normal,m.specularColor,m.specularF90,min(1.,m.roughness*1.22))+dl.color*clamp(dot(n2,L),0.,1.)*.24*BRDF_GGX(L,g.viewDir,n2,m.specularColor,m.specularF90,max(.16,m.roughness*.62));
#else
 r.directSpecular+=I*BRDF_GGX(L,g.viewDir,g.normal,m.specularColor,m.specularF90,m.roughness);
#endif
 // 솜털: 비스듬한 곳에 도는 보얀 테
 float f=1.-clamp(dot(flNg,g.viewDir),0.,1.);f*=f*f;r.directSpecular+=dl.color*m.diffuseColor*f*clamp(s+.45,0.,1.)*.10;}
#undef RE_Direct
#define RE_Direct flDirect
`,
 // 3) 밝기: 햇볕을 바로 받아도 살빛이 남게 눌러 줌
 TON='vec3 totalDiffuse=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;{float l=max(totalDiffuse.r,max(totalDiffuse.g,totalDiffuse.b)),a=flA.x,b=flA.y;if(l>a){float k=(a+(b-a)*(1.-exp(-(l-a)/(b-a))))/l;totalDiffuse*=k;}}';
 const EYV='#ifdef USE_SKINNING\n{vec3 o_=dot(mvB,mvB)<1e-6?vec3(0.):mvB;vEo=dot(mvB,mvB)<1e-6?normal:transformed-o_;vEd=dot(mvB,mvB)<1e-6?normal:position-o_;vEs=mvB.x>0.?1.:-1.;}\n#else\nvEo=vEd=normal;vEs=1.;\n#endif\n#include <skinning_vertex>',
 EYM=p=>REG+`uniform vec3 ic;uniform vec4 flE;varying vec3 vEo,vEd;varying float vEs;float eI=0.,eU=0.,eL=0.;
`,
 EYC=`
{vec3 o=normalize(vEo),d=normalize(vEd);vec2 ce=vUv.x<vUv.y?vec2(.292,.71):vec2(.705,.297),q=vUv-ce;float r=length(q)/.107/.89/flE.x,an=atan(q.y,q.x);
 float el=atan(o.y,length(o.xz))*57.3,az=atan(o.x*vEs,o.z)*57.3;// 바깥쪽이 +
 vec3 tx=texture2D(map,ce+q/.89/flE.x*.985).rgb,ts=texture2D(map,ce+normalize(q+1e-5)*(.118+.050*clamp((r-1.)/1.6,0.,1.))).rgb;
 // 흰자: 새하얗지 않고, 구석으로 갈수록 핏기와 실핏줄
 float cr=smoothstep(12.,44.,abs(az)),vn=smoothstep(.62,.95,flN(vec2(an*9.,r*3.)+flN(vec2(an*22.,r*9.))*1.6))*smoothstep(1.15,2.2,r);
 vec3 sc_=mix(vec3(.66,.60,.55),vec3(.58,.40,.34),cr*.62)*(.82+.30*dot(ts,vec3(.45)));sc_=mix(sc_,sc_*vec3(1.,.55,.50),vn*.45);float nz=smoothstep(-25.,-46.,az);sc_=mix(sc_,vec3(.52,.24,.20),nz*.85);
 // 홍채: 결이 살아 있는 고리, 어두운 테, 아래쪽이 더 밝음
 vec3 ic_=max(ic,vec3(.060,.030,.016));{float hi=max(ic_.r,max(ic_.g,ic_.b)),l=dot(ic_,vec3(.3,.55,.15)),k=smoothstep(.16,.45,hi);ic_=mix(ic_,mix(vec3(l),ic_,.72)*.52,k);}float fi=clamp((tx.r-.02)*3.4,0.,1.6),st=.72+.5*flN(vec2(an*26.,r*2.2));vec3 iv=ic_*(.34+1.75*fi)*st;iv*=mix(1.25,.72,smoothstep(.45,.9,r));iv+=ic_*vec3(1.3,1.1,.9)*smoothstep(.62,.40,r)*.35;iv*=1.+.55*clamp(-(d.y-.0)*2.6,-.6,1.);
 float pu=smoothstep(.40,.33,r),lb=smoothstep(.74,1.0,r);iv=mix(iv,vec3(.010,.008,.008),pu);iv=mix(iv,vec3(.020,.015,.013),lb*.82);
 eI=1.-smoothstep(.93,1.09,r);diffuseColor.rgb=mix(sc_,iv,eI);
 // 눈꺼풀이 드리우는 그늘과 눈가 오목한 어둠
 eU=smoothstep(17.,-1.,el);eL=smoothstep(-21.,-11.,el);float ao=mix(.20,1.,eU)*mix(.55,1.,eL)*mix(1.,.55,smoothstep(26.,54.,abs(az)));diffuseColor.rgb*=mix(vec3(ao),vec3(1.),.0)*mix(vec3(1.05,.93,.90),vec3(1.),ao);eU=ao;}
`,
 EYE=`#include <lights_fragment_end>
{vec3 li=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.008));float ll=min(1.4,dot(li,vec3(.35,.5,.15)));vec3 n=normalize(vNormal);
 float a=max(dot(n,normalize(vec3(-.20,.25,1.))),0.),b=max(dot(n,normalize(vec3(.18,-.20,1.))),0.);
 float el=atan(normalize(vEo).y,length(normalize(vEo).xz))*57.3;reflectedLight.indirectSpecular*=.55*eU;reflectedLight.directSpecular*=.6*eU;
 totalEmissiveRadiance=vec3(1.,.98,.95)*min(1.6,ll*1.7)*flE.y*(smoothstep(.9945,.9978,a)*.95+smoothstep(.985,.9995,b)*.10*eI)*smoothstep(.10,.5,eU);
 // 아래 눈꺼풀에 고인 눈물
 totalEmissiveRadiance+=vec3(1.,.95,.92)*ll*.16*smoothstep(-10.5,-13.,el)*smoothstep(-17.,-14.,el)*(.4+.6*smoothstep(.93,.99,a));}`;
 const RP=(s,a,b)=>{if(!s.includes(a)){FLESH.miss=(FLESH.miss||'')+'|'+a.slice(0,40);return s}return s.replace(a,()=>b)};
 const m0=lkMat;lkMat=(kind,ap,f)=>{const r=m0(kind,ap,f);if(!FLESH.on||kind!=='skin'&&kind!=='eye'||r.userData.fl||f&&typeof nbMat!=='undefined'&&kind==='skin')return r;/* 새 여자 몸(nbMat)은 그림 배치가 달라 얼굴 자리표가 안 맞으므로 제 재질 그대로 둠 */r.userData.fl=1;const b0=r.onBeforeCompile,k0=r.customProgramCacheKey();
  if(kind==='skin'){if(!LOW())r.defines={...r.defines,FLHI:''};r.onBeforeCompile=function(q,g){b0.call(r,q,g);q.uniforms.flA=U.sk;let s=q.fragmentShader;
    s=RP(s,'diffuseColor.rgb*=mix(vec3(1.),vColor.rgb,lkF);','{vec3 vc=clamp(vColor.rgb,.02,1.);diffuseColor.rgb*=mix(vec3(1.),pow(vc,vec3(.50,.60,.62)),lkF);}'+COL(f));
    s=RP(s,'#include <normal_fragment_maps>','flNg=normal;\n#include <normal_fragment_maps>');s=RP(s,'*f*.30*(1.-lkS));','*f*flA.z*(1.-lkS));');
    s=RP(s,'#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>'+DIR);
    s=RP(s,'#include <lights_physical_fragment>','roughnessFactor=mix(clamp(roughnessFactor*1.16+.05-flO*.12+(flX-1.)*.16,.30,.85),.30+.14*flX,flW);\n#include <lights_physical_fragment>\nmaterial.specularColor*=mix(.62,.95,flW)*(.75+.35*flX);');
    s=RP(s,'vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;',TON);
    q.fragmentShader=SKP+s};r.customProgramCacheKey=()=>k0+'|fl4'}
  else{r.onBeforeCompile=function(q,g){b0.call(r,q,g);q.uniforms.flE=U.ey;const v='#include <skinning_vertex>';q.vertexShader='varying vec3 vEo,vEd;varying float vEs;\n'+RP(q.vertexShader,v,EYV);let s=q.fragmentShader;const i=s.indexOf('uniform vec3 ic;');if(i>=0)s=s.replace('uniform vec3 ic;','');
    // look.js 가 넣은 눈 그림과 늘 켜진 반짝임을 새 것으로 바꿈
    const cut=(a,z,n)=>{const i=s.indexOf(a),j=i<0?-1:s.indexOf(z,i);if(j<0){FLESH.miss=(FLESH.miss||'')+'|'+a.slice(0,30);return}s=s.slice(0,i)+n+s.slice(j+z.length)};
    cut(ap.f>9?'{vec2 ce=vUv.x<vUv.y':'#include <map_fragment>','smoothstep(.02,.42,normalize(vNormal).y);}',EYC);cut('#include <lights_fragment_end>','*.28);}',EYE);
    q.fragmentShader=EYM()+s};r.customProgramCacheKey=()=>k0+'|fle3';r.roughness=.16;r.envMapIntensity=.7}
  return r}}
/* 남자 등과 어깨 뒤: 옷 속이라 지워 둔 살 때문에 옷깃 뒤가 톱니처럼 찢겨 보이던 것을 고침.
   열린 테두리를 매끈하게 펴고 얇은 면으로 이음. 합칠 때만 바꿔 끼우고, 본래 모양은 그대로 둠 */
{const FB=new WeakMap(),fill=q=>{const g=q.geometry;if(FB.has(g))return FB.get(g);let r=g;try{const p=g.attributes.position,x=g.index,n=p.count,K=new Map(),id=new Int32Array(n);for(let i=0;i<n;i++){const k=Math.round(p.getX(i)*1e4)+','+Math.round(p.getY(i)*1e4)+','+Math.round(p.getZ(i)*1e4);if(!K.has(k))K.set(k,i);id[i]=K.get(k)}
  const E=new Set(),nx=new Map(),vis=new Set();for(let i=0;i<x.count;i+=3)for(let j=0;j<3;j++)E.add(id[x.getX(i+j)]*n+id[x.getX(i+(j+1)%3)]);for(const e of E){const a=Math.floor(e/n),b=e%n;if(!E.has(b*n+a))nx.set(a,b)}
  let L=null;for(const s of nx.keys()){if(vis.has(s))continue;const l=[];let c=s;while(c!==undefined&&!vis.has(c)){vis.add(c);l.push(c);c=nx.get(c)}if(c===s&&l.length>60&&(!L||l.length>L.length))L=l}
  if(L){// 비어 있는 곳은 목 옆에서 어깨 위까지의 띠. 그 테두리를 고르게 펴고, 어깨 근육 모양의 곡선으로 뒤쪽 옷 밑까지 이음
   const b=lkS_(q),S=[b[0],b[5],b[10]],O=[b[12],b[13],b[14]],N=L.length;let Z=L.map(i=>[p.getX(i)*S[0]+O[0],p.getY(i)*S[1]+O[1],p.getZ(i)*S[2]+O[2]]);
   let t0=0;const tp=i=>Z[i][1]-Math.abs(Z[i][0])*3;for(let i=1;i<N;i++)if(tp(i)>tp(t0))t0=i;const at=(i,s)=>((t0+s*i)%N+N)%N,I0=4,I1=25,top=new Set();for(let i=I0+1;i<I1;i++)for(const s of[1,-1])top.add(at(i,s));
   for(let t=0;t<5;t++)Z=Z.map((c,i)=>top.has(i)?c.map((v,k)=>v*.4+(Z[(i+1)%N][k]+Z[(i+N-1)%N][k])*.3):c);
   // 이어 붙인 면 안쪽은 훨씬 매끈한 줄을 따라가 톱니 물결이 번지지 않게 함
   let Y=Z;for(let t=0;t<40;t++)Y=Y.map((c,i)=>top.has(i)?c.map((v,k)=>v*.4+(Y[(i+1)%N][k]+Y[(i+N-1)%N][k])*.3):c);
   const C=6,J=C+1,RW=I1-I0,G=[],nr=[],NV=[],ix=[],W=new Map(L.map((v,i)=>[v,i])),lo=(c,k)=>(c[k]-O[k])/S[k];
   const V_=(a,b)=>a.map((v,k)=>v-b[k]),X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
   for(const sd of[1,-1]){const o0=G.length,sx=Math.sign(Z[at(12,sd)][0])||1;for(let i=0;i<=RW;i++){const a=Z[at(i+I0,sd)],w=i/RW,e=[sx*(.030+.150*w),1.526-.086*w-.018*Math.sin(w*Math.PI),-.040-.034*w];for(let j=0;j<=C;j++){const v=j/C,u=Math.sin(v*Math.PI),y_=Y[at(i+I0,sd)],r_=Math.min(1,j/2),B=a.map((q,k)=>q+(y_[k]-q)*r_);G.push([B[0]*(1-v)+e[0]*v,B[1]*(1-v)+e[1]*v+u*(.003+.023*Math.max(0,1-w*1.35))-(j?.002:0),B[2]*(1-v)+e[2]*v]);nr.push(L[at(i+I0,sd)])}}
    const Q=(i,j)=>G[o0+i*J+j],n0=NV.length;let y=0;for(let i=0;i<=RW;i++)for(let j=0;j<=C;j++){const c=X(V_(Q(i,Math.min(C,j+1)),Q(i,Math.max(0,j-1))),V_(Q(Math.min(RW,i+1),j),Q(Math.max(0,i-1),j))),l=Math.hypot(...c)||1;NV.push(c.map(v=>v/l));y+=c[1]/l}
    const fl=y<0;if(fl)for(let i=n0;i<NV.length;i++)NV[i]=NV[i].map(v=>-v);for(let i=0;i<RW;i++)for(let j=0;j<C;j++){const u=n+o0+i*J+j,T_=[u,u+1,u+J,u+1,u+J+1,u+J];for(let k=0;k<6;k+=3)fl?ix.push(T_[k+1],T_[k],T_[k+2]):ix.push(T_[k],T_[k+1],T_[k+2])}}
   const inn=G,m=G.length;
   r=new T.BufferGeometry();for(const k in g.attributes){const s=g.attributes[k],z=s.itemSize,/* 여러 자료를 한 줄로 엮어 둔 것도 있음 */R_=s.data?s.data.array:s.array,sd=s.data?s.data.stride:z,of=s.data?s.offset:0,fp=k==='position',a=fp?new Float32Array((n+m)*z):new R_.constructor((n+m)*z);
    for(let i=0;i<n+m;i++){const w=i<n&&fp?W.get(id[i]):undefined;for(let c=0;c<z;c++)a[i*z+c]=fp?(i>=n?lo(inn[i-n],c):w!==undefined?lo(Z[w],c):[p.getX(i),p.getY(i),p.getZ(i)][c]):i>=n&&k==='normal'&&(i-n)%J>0?(s.normalized||R_.constructor!==Float32Array?NV[i-n][c]*(R_ instanceof Int8Array?127:R_ instanceof Int16Array?32767:1)||0:NV[i-n][c]):R_[(i<n?i:nr[i-n])*sd+of+c]}
    r.setAttribute(k,new T.BufferAttribute(a,z,fp?false:s.normalized))}
   const I=new(n+m>65535?Uint32Array:Uint16Array)(x.count+ix.length);I.set(x.array.subarray(0,x.count));I.set(ix,x.count);r.setIndex(new T.BufferAttribute(I,1));r.boundingSphere=g.boundingSphere;r.boundingBox=g.boundingBox}}catch(e){r=g;console.warn('살 메우기',e.message)}FB.set(g,r);return r};FLESH.fill=fill;
 const m1=merge;merge=(o,key)=>{if(o.f||!o.parts.base)return m1(o,key);const l=[];o.parts.base.traverse(q=>{if(q.isSkinnedMesh&&(q.userData.mt0||q.userData.mt)==='skin'&&!q.geometry.morphAttributes.position){const g=q.geometry,f=fill(q);if(f!==g){l.push([q,g]);q.geometry=f}}});try{return m1(o,key)}finally{for(const[q,g]of l)q.geometry=g}}}
