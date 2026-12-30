/* 여자 옷차림: 다리는 모두 매끈한 맨다리. 신발은 모두 굽이 있음(뾰족구두·발목 끈 샌들힐·무릎 롱부츠·허벅지 롱부츠). 윗옷·치마 실루엣과 신발을 등급·나라·직업·세트마다 다르게 골라 입힘.
   살결 고르기와 부츠 가죽은 새 그물 없이 다리 살 재질 위에 그림. 저장값(S)은 읽지도 바꾸지도 않음. 부품 모양은 wear_*.json 을 세 나라가 함께 쓰고, 지금 차림에 드는 것만 받음 */
const WEAR=(()=>{const W={on:true,err:0};
 // 다리와 신발: b 부츠 윗선 높이(없으면 맨다리) / s 신발 / x 덧붙이는 부품
 const KN=.476,TH=.669,LEG=W.LEG={pump:{s:'sh0',x:[]},strap:{s:'sh1',x:[]},knee:{b:KN,s:'sh0',x:['leg7']},thigh:{b:TH,s:'sh0',x:['leg4']}},
 // 옷 한 벌: t 윗옷(없으면 원래 갑옷), k 치마(없으면 원래 치마)
 SUIT=W.SUIT={base:{},corset:{t:['tpB','nkB'],k:'skB'},gown:{t:['tpB','nkB'],k:'skC'},halter:{t:['tpC'],k:'skC'},halterwrap:{t:['tpC'],k:'skD'},offsh:{t:['tpD'],k:'skD'},offmini:{t:['tpD'],k:'skB'},armorwrap:{k:'skD'},armorgown:{k:'skC'}},
 // 차례: 이웃한 등급·직업·나라끼리 겹치지 않게
 LO=['pump','strap','thigh','pump','knee','strap','pump','knee','thigh','strap','pump','thigh','strap'],SO=['base','corset','offsh','gown','base','halterwrap','armorwrap','halter','corset','offmini','armorgown'];
 W.auto=(opt,e)=>{const n=Math.max(0,'kcj'.indexOf(opt.n)),j=opt.job||opt.cls||0,a=(e.a===undefined?-1:e.a)+1,t=a===5&&e.ta||0;return[LO[(n*5+j*3+a*4+t*2)%13],opt.low?'base':SO[(n+j*3+a*5+t*2)%11]]};
 const own=new Map();let force=null;W.set=(o,leg,suit)=>{own.set(o.g,[leg,suit]);dress(o,o.opt.eq)};W.force=(leg,suit)=>{force=leg||suit?[leg,suit]:null};
 const choose=(opt,e,g)=>{const hv=typeof WHV!=='undefined'?WHV.pick(opt,e):null,a=W.auto(opt,e),f=g&&own.get(g)||opt.wr||force||a,k=hv?WHV.leg(hv):LEG[f[0]]?f[0]:a[0],s=SUIT[f[1]]?f[1]:a[1],br=opt.low?0:e.b===undefined||e.b<2?0:e.b,L=LEG[k],U=hv&&WHV.ready(hv)?{}:SUIT[s],P=[L.s,...L.x];if(opt.low){if(L.b)P.push(L.b>.6?'bs4':'bs7')}else{if(br)P.push('shg1');if(br>2)P.push('shg2');if(U.t)P.push(...U.t);if(U.k)P.push(U.k);if(U.k==='skD')P.push('skE')}return{k:[k,hv?'h'+hv:s,br].join('.'),L,U,P,hv}};
 /* 부품 파일: 차림에 드는 것만 받음 */
 const FOF={toe:'la',sh0:'la',sh1:'la',leg4:'lb',leg7:'lb',shg1:'lg',shg2:'lg',tpB:'tb',nkB:'tb',tpC:'tc',tpD:'td',skB:'sb',skC:'sc',skD:'sd',skE:'sd'},fOf=(p,low)=>low?'legl':FOF[p],LIB=W.LIB={},WAIT={};
 const bin=(s,C)=>{const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return new C(u.buffer)};
 const load=f=>WAIT[f]||(WAIT[f]=FGET('wear_'+f+'.json').then(r=>r.json()).then(j=>LIB[f]=j).catch(e=>{delete WAIT[f];throw e}));
 W.load=(ps,low)=>Promise.all([...new Set(ps.map(p=>fOf(p,low)))].map(load));
 /* 부품을 이 사람의 몸 좌표로 풀어 붙임 (모형 파일마다 좌표 눈금이 달라서) */
 const GC=new Map(),conv=(J,q,to,key)=>{let g=GC.get(key);if(g)return g;const b=lkS_(to),n=q.n,p=bin(q.p,Uint16Array),r=bin(q.r,Int8Array),t=bin(q.t,Uint16Array),c=bin(q.c,Uint8Array),j=bin(q.j,Uint8Array),w=bin(q.w,Uint8Array),B=to.skeleton.bones.map(x=>x.name),map=J.bones.map(x=>Math.max(0,B.indexOf(T.PropertyBinding.sanitizeNodeName(x)))),P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),C=new Float32Array(n*4),I=new Uint16Array(n*4),Wt=new Float32Array(n*4),u=q.u;
  for(let i=0;i<n;i++){for(let k=0;k<3;k++){P[i*3+k]=(p[i*3+k]/65535*J.b[3]+J.b[k]-b[12+k])/b[k*5];N[i*3+k]=r[i*3+k]/127}for(let k=0;k<2;k++)U[i*2+k]=u[k]+t[i*2+k]/65535*(u[k+2]-u[k]);C[i*4]=C[i*4+1]=C[i*4+2]=c[i]/255;C[i*4+3]=1;let s=0;for(let k=0;k<4;k++)s+=w[i*4+k];for(let k=0;k<4;k++){I[i*4+k]=map[j[i*4+k]];Wt[i*4+k]=w[i*4+k]/(s||1)}}
  g=new T.BufferGeometry();const A=(k,a,z)=>g.setAttribute(k,new T.BufferAttribute(a,z));A('position',P,3);A('normal',N,3);A('uv',U,2);A('color',C,4);A('skinIndex',I,4);A('skinWeight',Wt,4);g.setIndex(new T.BufferAttribute(bin(q.i,n>65535?Uint32Array:Uint16Array),1));GC.set(key,g);return g};
 const one=(g,f)=>{let r=null;g&&g.traverse(q=>{if(!r&&q.isSkinnedMesh&&(!f||f(q)))r=q});return r},skinOf=o=>one(o.parts.base,q=>(q.userData.mt0||q.userData.mt)==='skin');
 const attach=(o,k)=>{if(o.parts[k])return o.parts[k];const J=LIB[fOf(k,o.opt.low)],to=skinOf(o);if(!J||!J.p[k]||!to)return null;const G=new T.Group();G.name='P_'+k;J.p[k].forEach((q,i)=>{const m=new T.SkinnedMesh(conv(J,q,to,[o.opt.n,o.opt.low?1:0,k,i].join()),to.material);m.bind(to.skeleton,to.bindMatrix);m.frustumCulled=false;m.userData.mt=q.m;m.castShadow=q.m!=='sheer';m.receiveShadow=true;G.add(m)});o.m.add(G);return o.parts[k]=G};
 /* 다리 재질: 원래 살 재질 위에서 살빛을 몸통·팔과 같은 빛으로 고르고 요철을 매끈하게 폄. 부츠를 신으면 그 아래를 가죽으로 바꿈. 같은 살과 같은 차림이면 함께 씀 */
 const LM=new Map(),BC={k:[.0057,.00167,.00031],c:[.0651,.0145,.0017],j:[.0036,.00104,.00027]};
 const VS='varying vec3 vLp;uniform vec4 lgT;uniform float lgZ;\n',FS=`varying vec3 vLp;uniform float lgZ,lgF;uniform vec4 lgE;uniform vec3 lgB,lgU;float lgM=0.,lgR=.5;
float lh1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float lno(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lh1(i),lh1(i+vec2(1.,0.)),f.x),mix(lh1(i+vec2(0.,1.)),lh1(i+1.),f.x),f.y);}
vec3 lbp(vec3 n,float h){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec3 r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);d*=gl_FrontFacing?1.:-1.;vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);float gl=length(g);g*=min(1.,.55*abs(d)/max(gl,1e-12));return normalize(max(abs(d),1e-9)*n-g);}
`,CUT=`if(lgF>.5&&vLp.y<.06&&(vLp.z>.095||vLp.y<-.035&&vLp.z>-.09))discard;
if(vLp.y>lgE.x&&vLp.y<lgE.y){float ca=atan(vLp.x,vLp.z-.020);if(lgE.w>1.5)ca=abs(ca);float cd=abs(ca-lgE.z);cd=min(cd,6.2831853-cd);if(lgE.w<.5||cd>.42)discard;}
`,FX=`#include <normal_fragment_maps>
if(vLp.y<.92){float y=vLp.y,yw=max(fwidth(y),1e-5),sx=vLp.x<0.?-1.:1.;vec3 ln=normalize(vNormal);if(!gl_FrontFacing)ln=-ln;
 vec2 q=vec2(vLp.x*sx-.092,vLp.z-mix(-.018,.036,smoothstep(.36,.62,y)));float an=atan(q.x,q.y),r=length(q),mb=lgZ>0.?clamp((lgZ-y)/yw+.5,0.,1.):0.;
 if(mb>0.){ // 롱부츠 가죽: 발목과 무릎 뒤의 가로 주름, 뒤 봉제선, 스친 자국
  float w1=smoothstep(.215,.13,y)*smoothstep(.055,.085,y),w2=lgZ>.6?exp(-pow((y-.485)/.055,2.))*(.35+.65*smoothstep(.2,-.8,cos(an))):0.,w3=lgZ>.6?.20*smoothstep(.52,.60,y):.10;
  float n1=lno(vec2(an*1.6+sx*7.,y*23.)),n2=lno(vec2(an*3.7,y*61.)+9.),nf=lno(vec2(an*r*620.,y*620.));
  float ph=y*330.+n1*7.+sin(an*2.+sx)*1.3,cr=sin(ph)*.6+sin(ph*.47+n2*5.)*.5;float h=cr*.00062*(w1+w2)+(n1-.5)*.0022*(w1+w2+w3)+nf*.00005*clamp(1.-yw*700.,0.,1.);
  float sm=(3.14159-abs(an))*r;h-=.0006*exp(-pow(sm/.0011,2.))*clamp(1.-yw*260.,0.,1.);
  vec3 bn=lbp(ln,h);float sc=smoothstep(.62,.95,n2)*(w1+w2*.8)+.35*smoothstep(.3,1.1,cr)*(w1+w2);vec3 bc=lgB*(.86+.28*n1);bc=mix(bc,bc*2.1+vec3(.004),clamp(sc,0.,1.)*.5);
  diffuseColor.rgb=mix(diffuseColor.rgb,bc,mb);normal=normalize(mix(normal,bn,mb));lgR=mix(lgR,clamp(.27+.14*n2+.16*sc,.2,.6),mb);lgM=mix(lgM,1.,mb);}
}`;
 const UCM=new Map(),uC=ta=>{let c=UCM.get(ta);if(!c){c=new T.Color(.02,.02,.024);try{const q=LG.tcOf(ta),x=q.s&&q.s.isColor?q.s.clone():HEXC(q.s),h={};x.getHSL(h);c.setHSL(h.h,Math.min(.6,h.s*.8),clamp(h.l*.30,.022,.07))}catch{}UCM.set(ta,c)}return c};
 const legMat=(base,to,L,n,E_,bc,uc)=>{const S_=lkS_(to),b=L.b||0,key=[base.uuid,S_[0].toFixed(5),S_[13].toFixed(4),n,b,L.s,E_,b&&bc?bc.getHex():'',uc?uc.getHex():''].join();let m=LM.get(key);if(m)return m;m=base.clone();const k0=base.customProgramCacheKey(),o0=base.onBeforeCompile,U={lgT:{value:new T.Vector4(S_[0],S_[12],S_[13],S_[14])},lgZ:{value:b},lgF:{value:L.s==='sh0'?1:0},lgB:{value:bc?V(bc.r,bc.g,bc.b):V(...(BC[n]||BC.k))},lgE:{value:new T.Vector4(...E_)},lgU:{value:uc?V(uc.r,uc.g,uc.b):V(.02,.02,.024)}};
  m.onBeforeCompile=(q,r)=>{o0&&o0.call(base,q,r);Object.assign(q.uniforms,U);q.vertexShader=VS+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLp=position*lgT.x+lgT.yzw;if(lgZ>0.)transformed+=normal*(.0040*smoothstep(.050,.095,vLp.y)*(1.-smoothstep(lgZ-.010,lgZ-.002,vLp.y))/lgT.x);').replace('#include <project_vertex>','#include <project_vertex>\n{float nd=.050*smoothstep(.42,.52,vLp.y)*(1.-smoothstep(1.03,1.09,vLp.y))*(1.-smoothstep(.27,.31,abs(vLp.x)));vec4 np=projectionMatrix*(mvPosition-vec4(0.,0.,nd,0.));gl_Position.z=np.z/np.w*gl_Position.w;}');
   q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\n'+FS).replace('#include <map_fragment>',CUT+'#include <map_fragment>\nif(vLp.y>.80&&vLp.y<1.50){vec3 u=diffuseColor.rgb;float a=max(u.r,max(u.g,u.b)),z=(a-min(u.r,min(u.g,u.b)))/max(a,1e-4);diffuseColor.rgb=mix(lgU*(.55+a*1.6),u,smoothstep(.10,.24,z));}').replace('#include <normal_fragment_maps>',FX).replace('#include <lights_physical_fragment>','roughnessFactor=mix(roughnessFactor,lgR,lgM);\n#include <lights_physical_fragment>').replace('/*NBK*/','nbk=1.-lgM;')};
  m.customProgramCacheKey=()=>k0+'|leg11';LM.set(key,m);if(LM.size>60)LM.delete(LM.keys().next().value);base.addEventListener('dispose',()=>{m.dispose();LM.delete(key)});return m};
 /* 천 재질: 비단은 결을 따라 흐르는 윤기, 가죽은 잔주름과 닳은 자국, 얇은 비단은 비스듬히 볼수록 짙게 비침 */
 const CM=new Map(),NOI=FS.slice(FS.indexOf('float lh1')),SH=(base,kind,to,E_)=>{const S_=E_&&lkS_(to),key=base.uuid+kind+(E_?[E_,S_[0].toFixed(5),S_[13].toFixed(4)].join():'');let m=CM.get(key);if(m)return m;m=base.clone();const o0=base.onBeforeCompile,k0=base.customProgramCacheKey();if(kind==='sheer'){m.transparent=true;m.depthWrite=false;m.side=T.DoubleSide;m.metalness=0;m.metalnessMap=null;m.roughness=.62}
  if(kind==='leather'||kind==='boot'){m.roughnessMap=null;m.metalnessMap=null;m.metalness=0;m.roughness=kind==='boot'?base.userData.ro||.34:.46}else if(kind==='silk'){m.metalnessMap=null;m.metalness=0;m.roughnessMap=null;m.roughness=.52}if(kind==='silk'||kind==='sheer')m.normalScale=new T.Vector2(.45,.45);
  m.onBeforeCompile=(q,r)=>{o0&&o0.call(base,q,r);let f=q.fragmentShader.replace('#include <common>','#include <common>\n'+NOI);
   if(kind==='leather'||kind==='boot')f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec2 u=vUv*${kind==='boot'?'46.':'40.'};float w=max(fwidth(u.x),fwidth(u.y)),k=clamp(1.4-w*1.6,0.,1.),a=lno(u*vec2(.8,1.15)+lno(u*.7)*2.),b=lno(u*2.7+4.),e=lno(vUv*9.);float cr=1.-abs(a*2.-1.);cr*=cr*cr;normal=lbp(normal,((b-.5)*.00010-cr*.00016*(.25+.75*e))*k);float ao=vColor.r,sc=smoothstep(.55,.95,e*.6+b*.5)*(.4+.6*smoothstep(.6,1.,ao));diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.30*cr*k),diffuseColor.rgb*1.55+.006,sc*.45);roughnessFactor=clamp(roughnessFactor+.16*sc-.05*cr+.10*(b-.5),.18,.8);}`);
   else if(kind!=='cloth'){f=f.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
{vec3 v_=normalize(vViewPosition),tg=normalize(vTg-normal*dot(vTg,normal)+1e-5);tg=normalize(tg+normal*(lno(vUv*vec2(90.,5.))-.5)*.16);vec3 L_=directionalLights[0].direction,h_=normalize(L_+v_);float d=dot(tg,h_),s=sqrt(max(0.,1.-d*d)),nl=smoothstep(-.05,.85,dot(normal,L_));reflectedLight.directSpecular+=directionalLights[0].color*nl*(pow(s,90.)*.16+pow(s,18.)*.10)*(diffuseColor.rgb*1.15+.012);float fz=1.-abs(dot(normalize(vViewPosition),normal));reflectedLight.indirectDiffuse+=diffuseColor.rgb*pow(fz,3.)*.35;}
#endif`).replace('#include <common>','#include <common>\nvarying vec3 vTg;');
    q.vertexShader='varying vec3 vTg;\n'+q.vertexShader.replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n#ifdef USE_SKINNING\nvTg=(modelViewMatrix*skinMatrix*vec4(0.,1.,0.,0.)).xyz;\n#else\nvTg=(modelViewMatrix*vec4(0.,1.,0.,0.)).xyz;\n#endif');
    f=f.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,diffuse*.47,.55);');
    if(kind==='sheer')f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float lc=max(abs(dot(normalize(vViewPosition),normal)),.16),hm=vUv.y,al=1.-pow(1.-.30,1./lc),b=smoothstep(.90,1.,hm);vec2 u=vec2(vUv.x*11.,(1.-hm)*11.);float w=max(fwidth(u.x)+fwidth(u.y),.001),pt=0.;if(b>0.){vec2 c=vec2(fract(u.x)-.5,u.y-.52);float r=length(c),an=atan(c.y,c.x),d=r-.26-.10*cos(an*6.);pt=clamp(.5-(abs(d)-.022)/w,0.,1.)+clamp(.5-(r-.07)/w,0.,1.)+clamp(.5-(abs(u.y-.10)-.03)/w,0.,1.)+clamp(.5-(abs(u.y-1.02)-.02)/w,0.,1.);pt*=clamp(1.5-w*2.5,0.,1.);}al=mix(al,min(1.,al+.16),b);diffuseColor.rgb=mix(diffuseColor.rgb*1.25+.02,vec3(.52,.36,.13),clamp(pt,0.,1.)*.85);diffuseColor.a=clamp(max(al,pt*.9),0.,.97);}`)}
   if(E_){q.uniforms.lgT={value:new T.Vector4(S_[0],S_[12],S_[13],S_[14])};q.uniforms.lgF={value:0};q.uniforms.lgE={value:new T.Vector4(...E_)};q.vertexShader='varying vec3 vLp;uniform vec4 lgT;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLp=position*lgT.x+lgT.yzw;');f=f.replace('#include <common>','#include <common>\nvarying vec3 vLp;uniform float lgF;uniform vec4 lgE;').replace('#include <map_fragment>',CUT+'#include <map_fragment>')}
   q.fragmentShader=f};
  m.customProgramCacheKey=()=>k0+'|cl5'+kind+(E_?'c':'');CM.set(key,m);base.addEventListener('dispose',()=>{m.dispose();CM.delete(key)});return m};
 W.SH=SH;
 /* 신발 색: 치마 비단 색을 따라감. 구두·샌들은 치마와 같은 색을 한 톤 깊게 한 에나멜, 롱부츠는 같은 색의 짙은 가죽. 장갑도 같은 빛으로 맞춤 */
 const SM_=new Map(),tone=(n,rar,e,mob)=>{const q=rar===4&&e.ta&&!mob&&LG.tcOf?LG.tcOf(e.ta):null,s=q?null:mat('silk',n,1,rar,mob,e.ta),g=!q&&!mob&&GTN[n]&&GTN[n][rar]&&GTN[n][rar][2],c=q?(q.s&&q.s.isColor?q.s.clone():HEXC(q.s)):g?HEXC(g):s.color.clone(),h={};c.getHSL(h);return h},shoeC=(n,rar,e,mob,b)=>{const h=tone(n,rar,e,mob),gr=h.s<.10,c=new T.Color();if(b)return c.setHSL(h.h,gr?h.s:clamp(h.s*1.05,.42,.88),clamp(h.l*.34,.022,.085));return c.setHSL(h.h,gr?h.s:clamp(h.s*1.12,.5,.95),clamp(h.l*.78,.055,.34))},
  shoeM=(n,rar,e,mob,b,fx)=>{const c=fx?HEXC(fx):shoeC(n,rar,e,mob,b),k=[c.getHex(),b?1:0].join();let m=SM_.get(k);if(m)return m;m=mat('boot',n,1,rar,mob,e.ta).clone();m.map=null;m.color=c;m.vertexColors=true;m.side=T.DoubleSide;m.envMapIntensity=1.35;m.userData={ro:b?.30:.20};SM_.set(k,m);return m};
 /* 옷 고르기와 입히기 */
 const suit=o=>{const e=o.opt.eq||{},Q=o.parts,low=!!o.opt.low,rar=Math.max(0,e.a||0),c=choose(o.opt,e,o.g),miss=c.P.filter(p=>!LIB[fOf(p,low)]);if(!skinOf(o))return null;
  if(miss.length){const id=o.wrId=(o.wrId||0)+1;W.load(miss,low).then(()=>{if(o.wrId===id&&o.opt.eq&&!o.pooled)dress(o,o.opt.eq)}).catch(()=>{W.err++})}
  const sk=skinOf(o).material,ok=p=>LIB[fOf(p,low)];if(c.U.t&&c.U.t.every(ok))for(const k of['coat','armor1','armor2','nkA'])if(Q[k])Q[k].visible=false;if(c.U.k&&ok(c.U.k)&&Q.skA)Q.skA.visible=false;
  for(const p of c.P){const g=attach(o,p);if(!g)continue;g.visible=true;g.traverse(q=>{if(q.isSkinnedMesh)q.material=p==='toe'?sk:q.userData.mt==='sheer'?SH(mat('silk',o.opt.n,1,rar,o.opt.mob,e.ta),'sheer'):mat(q.userData.mt,o.opt.n,1,rar,o.opt.mob,e.ta)})}
  const sk_=c.U.k&&ok(c.U.k)?c.U.k:'skA';c.ls=sk_==='skA'&&o.opt.n==='j'; // 부상의 기본 치마는 속옷과 같은 가죽이라 가려진 곳을 잘라 내지 않음
  c.E=sk_==='skA'?{k:[.822,.985,0,0],c:[.822,.985,1.5708,2],j:[.822,.985,-2.133,1]}[o.opt.n]||[9,0,0,0]:sk_==='skB'?[.822,.985,-.942,1]:sk_==='skD'?[.822,.985,0,0]:[.822,.985,0,0];
  // 신화·천명: 몸에서 떠낸 한 벌로 갈아입힘 (wheav.js)
  if(c.hv){if(WHV.ready(c.hv)){for(const k of['coat','armor1','armor2','nkA','skA'])if(Q[k])Q[k].visible=false;WHV.wear(o,c.hv,skinOf(o),e);c.E=[9,0,0,0];c.ls=false}else WHV.load(c.hv).then(()=>{if(o.opt.eq&&!o.pooled)dress(o,o.opt.eq)}).catch(()=>{W.err++})}
  // 코르셋을 입으면 장갑·구두·속옷을 같은 가죽으로 맞춤 (한 벌처럼 보이고 그리는 횟수도 줄어듦)
  if(!low&&c.U.t&&c.U.t[0]==='tpB'&&c.U.t.every(ok)){const lm=mat('leather',o.opt.n,1,rar,o.opt.mob,e.ta);for(const k in Q)if(Q[k].visible)Q[k].traverse(q=>{if(q.isSkinnedMesh&&q.userData.mt==='cloth'&&k==='base')q.material=lm})}
  if(!o.opt.mob){c.bm=shoeM(o.opt.n,rar,e,0,c.L.b,c.hv&&WHV.boot(c.hv));c.bc=c.bm.color;for(const k in Q)if(Q[k].visible)Q[k].traverse(q=>{if(q.isSkinnedMesh&&q.userData.mt==='boot')q.material=c.bm})}
  c.k+=miss.length?'?'+miss.join():'';c.sk=sk;c.rar=rar;return c};
 const g0=merge;merge=(o,key)=>{let c=null;if(W.on&&o.f&&!o.opt.raw&&o.parts.skA)try{c=suit(o)}catch(x){W.err++;console.warn('옷차림',x)}
  g0(o,c?key+'|W'+c.k+'|':key);o.wear=c&&c.k;if(!c||o.opt.low)return;
  try{const to=skinOf(o),n=o.opt.n,e=o.opt.eq||{},K=new Map();for(const k of['silk','leather','boot','cloth'])K.set(mat(k,n,1,c.rar,o.opt.mob,e.ta),k);if(c.bm)K.set(c.bm,'boot');for(const q of o.mg){if(q.material===c.sk){q.material=legMat(c.sk,to,c.L,n,c.E,c.bc,uC(e.ta))}else{const k=K.get(q.material);if(k)q.material=(k==='cloth'||k==='leather'&&!c.ls)&&c.E[0]<9?SH(q.material,k,to,c.E):SH(q.material,k)}if(q.material.transparent&&q.material.userData)q.castShadow=q.castShadow&&!CM.has(q.material)}}catch(x){W.err++;console.warn('옷차림',x)}};
 const m0=makeChar;makeChar=async p=>{if(W.on&&!p.raw)try{await W.load(choose(p,p.eq||{},null).P,p.low)}catch{}return m0(p)};
 /* 굽과 땅: 자세 계산(grip·move)이 모두 끝난 뒤 굽 끝과 발볼의 높이를 재어, 묻힌 만큼 몸을 올리고 서 있을 때는 발바닥을 땅과 나란히 눕힘.
    다음 화면에서 먼저 되돌리므로 다른 자세 계산은 이 손질을 보지 않음 */
 const HL=[-.051,-.151],BL=[.110,-.1435],A=V(),B_=V(),C=V(),X=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion();
 const legs=o=>o.hlF||(o.hlF=['L','R'].map(s=>{const b=o.bones['foot'+s];if(!b)return null;const q=new T.Quaternion();for(let k=b;k&&k!==o.g;k=k.parent)q.premultiply(k.userData.q||k.quaternion);const v=q.invert();return{b,h:V(0,HL[1],HL[0]).applyQuaternion(v),t:V(0,BL[1],BL[0]).applyQuaternion(v),q:new T.Quaternion(),on:0}}));
 const undo=o=>{if(!o.hlU)return;o.m.position.y-=o.hlU;o.hlU=0;for(const l of o.hlF)if(l&&l.on){if(l.b.quaternion.equals(l.w))l.b.quaternion.copy(l.q);l.on=0}};
 const heel=(o,sp,dt)=>{if(!W.on||!o.f||o.opt.low||o.opt.raw||!o.wear)return;const F=legs(o);if(!F[0]||!F[1])return;const gy=hgt(o.g.position.x,o.g.position.z),off=o.dead||o.hs||o.mt||o.rl>0||o===P.m&&P.mt||Math.abs(o.g.position.y-gy)>.06;let low=9;const st=off?0:clamp(1-(sp||0)/1.2,0,1)*(o.hit||o.lock>0?0:1),sc=o.g.scale.x||1;o.hlS=(o.hlS||0)+(st-(o.hlS||0))*Math.min(1,dt*7);
  if(!off){o.g.updateMatrixWorld(true);for(const l of F){const M=l.b.matrixWorld;for(let k=0;k<2;k++){A.copy(l.h).applyMatrix4(M);B_.copy(l.t).applyMatrix4(M);if(k||o.hlS<.02||A.y>=B_.y)break;
     // 앞코가 들린 발: 굽과 발볼이 같은 높이가 되게 발목을 앞으로 눕힘
     C.subVectors(B_,A);const d=Math.hypot(C.x,C.z);if(d<.02)break;X.set(C.z/d,0,-C.x/d);l.q.copy(l.b.quaternion);q2.setFromAxisAngle(X,Math.min(.5,Math.atan2(C.y,d))*o.hlS);l.b.getWorldQuaternion(q1);l.b.parent.getWorldQuaternion(q3);l.b.quaternion.copy(q3.invert().multiply(q2).multiply(q1));(l.w||(l.w=new T.Quaternion())).copy(l.b.quaternion);l.on=1;l.b.updateWorldMatrix(false,true)}
    low=Math.min(low,A.y-hgt(A.x,A.z),B_.y-hgt(B_.x,B_.z))}}
  const w=off?0:clamp(-low,0,.10),u=o.hlL===undefined?w:o.hlL;o.hlL=u+(w-u)*Math.min(1,dt*(w>u?20:4));if(o.hlL>.0005||F.some(l=>l.on)){o.hlU=o.hlL/sc||1e-9;o.m.position.y+=o.hlU;o.g.updateMatrixWorld(true)}};
 const late=()=>{const c0=charAt;charAt=(o,x,z,r,sp,dt)=>{if(o&&o.hlU)undo(o);const q=c0(o,x,z,r,sp,dt);if(o&&o.f&&!o.opt.low&&(o===P.m||Math.hypot(x-cam.position.x,z-cam.position.z)<22))try{heel(o,sp||0,dt||.016)}catch(e){if(!W.err++)console.warn('굽',e)}return q}};
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',late):late();W.undo=undo;
 return W})();
