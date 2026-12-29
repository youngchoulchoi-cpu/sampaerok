/* 실사 풍경 2: realism.js 위에 한 겹 더함. 절벽의 골·층리·풀, 바랜 나무와 회벽, 나뭇잎의 빛 비침, 가는 풀잎, 실제 밝기의 하늘, 햇빛과 하늘빛의 비율.
   약한 기기·WebGL1·가볍게 하기에서는 붙이지 않고, 켜고 끌 때마다 예전 셰이더로 그대로 돌아감. 새 그림 파일과 그리기 횟수는 늘지 않음 */
const LR={on:false,ok:0,l:[],bad:0};
if(typeof RL!=='undefined'&&RL.patch&&R.capabilities.isWebGL2&&Q0_>=1&&(()=>{try{return localStorage.getItem('nolr1')!=='1'}catch{return true}})()&&!/[?&]nolr/.test(location.search)){LR.ok=1;
const lite=()=>{if(typeof OPTV!=='undefined')return!!OPTV.lt;try{return!!JSON.parse(localStorage.getItem('pc_opt')||'{}').lt}catch{return false}};LR.on=!lite();
const rep=RL.rep;
/* 표준 재질: 켜져 있을 때만 덧댐. 상태가 바뀌면 열쇠가 달라져 다시 만들어짐 */
const std=(m,key,f)=>{if(!m||m.lr_)return;m.lr_=1;const o=m.onBeforeCompile,k0=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):()=>'';m.onBeforeCompile=(s,r)=>{o&&o.call(m,s,r);if(LR.on)f(s)};m.customProgramCacheKey=()=>(LR.on?'lr_'+key+'|':'')+k0();m.needsUpdate=true;LR.l.push(()=>{m.needsUpdate=true})};
/* 직접 쓴 셰이더: 두 벌을 갖고 있다가 바꿔 끼움 */
const raw=(m,vs,fs)=>{if(!m||m.lr_)return;m.lr_=1;const a=[m.vertexShader,m.fragmentShader],b=[vs?vs(a[0]):a[0],fs?fs(a[1]):a[1]],go=()=>{const q=LR.on?b:a;m.vertexShader=q[0];m.fragmentShader=q[1];m.needsUpdate=true};go();LR.l.push(go)};
const val=(o,k,v)=>{const v0=o[k],go=()=>{o[k]=LR.on?v:v0};go();LR.l.push(go)};
LR.set=on=>{on=!!on&&!LR.bad;if(on===LR.on)return;LR.on=on;for(const f of LR.l)f()};
/* 높이 값으로 면을 울퉁불퉁하게 (미터 단위) */
const BUMP=`vec3 lrB(vec3 n,float h,float k){vec3 p=-vViewPosition,a=dFdx(p),b=dFdy(p);float x=dFdx(h),y=dFdy(h);vec3 r=cross(b,n),q=cross(n,a);float d=dot(a,r);vec3 g=sign(d)*(x*r+y*q)*k;float l=length(g),m=abs(d)*.7+1e-9;g*=min(1.,m/max(l,1e-9));return normalize(abs(d)*n-g);}
`,main='void main() {',SUNSKY=(a,b,c,k)=>`#include <lights_fragment_end>
reflectedLight.directDiffuse*=vec3(${a},${b},${c});reflectedLight.indirectDiffuse*=${k};`;
const BACK=`
#if NUM_DIR_LIGHTS>0
#ifndef FLAT_SHADED
reflectedLight.directDiffuse*=smoothstep(-.04,.16,dot(normalize(vNormal),directionalLights[0].direction));reflectedLight.directSpecular*=smoothstep(.0,.3,dot(normalize(vNormal),directionalLights[0].direction));
#endif
#endif
`;
/* 돌산의 겉모습: 세로로 팬 골, 휘어진 층, 큰 무늬와 작은 무늬를 겹쳐 되풀이를 지움. 땅·바위·돌기둥이 함께 씀 */
const ROCK=(S,p,n)=>`vec3 rw=abs(${n});rw*=rw;rw*=rw;rw/=rw.x+rw.y+rw.z;float rx=rw.x/(rw.x+rw.z+1e-4);
 float g1=mix(texture2D(nz,vec2(${p}.x*.019,${p}.y*.0060+.2),1.4).g,texture2D(nz,vec2(${p}.z*.019+.4,${p}.y*.0060),1.4).g,rx),g2=mix(texture2D(nz,vec2(${p}.x*.071+${p}.y*.012,${p}.y*.019),1.4).g,texture2D(nz,vec2(${p}.z*.071-${p}.y*.012,${p}.y*.019+.5),1.4).g,rx);
 float ly=${p}.y*.034+texture2D(nz,${p}.xz*.0071).r*.30+g1*.05,s1=texture2D(nz,vec2(.31+${p}.x*.0012+${p}.z*.0009,ly)).r,s2_=texture2D(nz,vec2(.77+${p}.z*.0021,ly*3.7),1.4).g;
 vec3 ra=vec3(0.),rb=vec3(0.);const float S_=${S};if(rw.x>.04){ra+=texture2D(${p==='vWp'?'m_rock':'map'},${p}.zy*S_).rgb*rw.x;rb+=texture2D(${p==='vWp'?'m_rock':'map'},${p}.zy*S_*.29+.37).rgb*rw.x;}if(rw.y>.04){ra+=texture2D(${p==='vWp'?'m_rock':'map'},${p}.xz*S_).rgb*rw.y;rb+=texture2D(${p==='vWp'?'m_rock':'map'},${p}.zx*S_*.29+.37).rgb*rw.y;}if(rw.z>.04){ra+=texture2D(${p==='vWp'?'m_rock':'map'},${p}.xy*S_).rgb*rw.z;rb+=texture2D(${p==='vWp'?'m_rock':'map'},${p}.xy*S_*.29+.37).rgb*rw.z;}
 float rn_=smoothstep(95.,14.,length(vViewPosition)),rl_=dot(ra,vec3(.34)),rm_=dot(rb,vec3(.34)),cv_=smoothstep(.16,.62,g1*.58+g2*.42);
 vec3 rc=mix(vec3(rl_),ra,.55);rc=mix(vec3(.150,.143,.128),rc,mix(.40,.74,rn_))*(.56+3.1*rm_);rc*=mix(.56,1.16,cv_)*mix(vec3(.80,.82,.86),vec3(1.20,1.10,.95),smoothstep(.32,.66,s1))*(.89+.22*s2_);
 rc*=1.-.24*smoothstep(.50,.80,texture2D(nz,vec2((${p}.x+${p}.z)*.17,${p}.y*.011+.6)).g)*(1.-rw.y);
 float rh_=g1*2.1+g2*.42+s2_*.10+s1*.30+(rl_*.10+rm_*.22)*rn_;`;
/* ── 땅 ── */
const ground=()=>std(WM.ground.material,'gnd',s=>{let f=s.fragmentShader;const i=f.indexOf('// 바위 비탈'),j=f.indexOf('{float sn=',i);if(i<0||j<0){console.warn('LR gnd');return}
 f=f.slice(0,i)+`// 바위 비탈 2
if(rk>.005&&wp<.995){${ROCK('.105','vWp','vNw')}
 rc*=mix(vec3(1.10,1.05,.96),mix(vec3(1.34,1.26,1.10),vec3(.78,.84,.94),vRg.z),max(vRg.y,vRg.z));
 float vg=smoothstep(.50,.70,vNw.y*.52+(g2-.5)*.55+(z3.r-.5)*.34+z1.b*.30-(1.-cv_)*.10)*(1.-cov);rc=mix(rc,tn*mix(vec3(.42),vec3(.80,.78,.70),z2.g)*(.35+1.05*z3.g),vg*.86);
 float ek=smoothstep(.30,.70,rk+(rl_-.15)*1.5*(1.-rk)*rk*4.);A=mix(A,rc,ek);nn=mix(nn,vec3(0.,0.,1.),ek);lrH=rh_*(1.-vg*.55);lrK=ek;rg_=mix(rg_,.92,ek);}
`+f.slice(j);
 // 풀밭: 울퉁불퉁함을 줄이고, 마른 자리와 흙이 드러난 자리를 섞음
 f=rep(f,'nn.xy=n*.95*(1.-fr*.7);}','A=mix(A,vec3(dot(A,vec3(.34,.56,.10)))*vec3(1.16,1.02,.62),.16);float br_=smoothstep(.60,.80,z2.b*.45+z1.g*.40+z3.r*.28)*(1.-fr*.5);A=mix(A,vec3(.118,.086,.050)*(.55+.9*z3.g),br_*.38);nn.xy=n*.58*(1.-fr*.7);}');
 // 돌바닥: 가운데는 발길에 닳아 밝고, 가장자리는 흙먼지가 앉음
 f=rep(f,'float e=smoothstep(.30,.70,wp+(dot(a,vec3(.33))-.17)*1.3*(1.-wp)*wp*4.);','a=mix(vec3(dot(a,vec3(.33))),a,.80)*vec3(1.03,1.,.94);float ds_=smoothstep(.42,.78,z2.g*.6+z1.r*.5+z3.b*.12);a=mix(a,vec3(.165,.128,.086)*(.7+.6*z3.g),ds_*.34*smoothstep(.22,.06,a.g)+ds_*.12);float e=smoothstep(.30,.70,wp+(dot(a,vec3(.33))-.17)*1.3*(1.-wp)*wp*4.);');
 f=rep(f,'A*=1.-vRg.a*.60;diffuseColor.rgb*=A;','A*=1.-vRg.a*.52;diffuseColor.rgb*=A*vTn;');
 f=rep(f,'normal=perturbNormal2Arb(-vViewPosition,normal,mapN,faceDirection);}','normal=perturbNormal2Arb(-vViewPosition,normal,mapN,faceDirection);if(lrK>.01)normal=lrB(normal,lrH,lrK*mix(.4,.72,smoothstep(140.,20.,length(vViewPosition))));}');
 f=rep(f,'#include <lights_fragment_end>',SUNSKY('.95','.99','1.08','mix(1.22,2.0,lrK)')+BACK);
 s.vertexShader='attribute vec3 tn;varying vec3 vTn;\n'+rep(s.vertexShader,'#include <begin_vertex>','#include <begin_vertex>\nvTn=1.+tn*.72;');
 s.fragmentShader='varying vec3 vTn;float lrH=0.,lrK=0.;\n'+rep(f,main,BUMP+main)});
/* ── 흩어진 바위와 돌기둥 ── */
const rocks=()=>{const g=k=>s=>{let f=s.fragmentShader;const i=f.indexOf('vec3 na=texture2D(nz,vWr.xz*.16'),j=f.indexOf('up*.84);',i);if(i<0||j<0){console.warn('LR rock');return}
 f=f.slice(0,i)+`vec3 na=texture2D(nz,vWr.xz*.16+vWr.y*.09).rgb;${ROCK('.20','vWr','vWn')}
 float up=smoothstep(${k?'.50,.90':'.52,.94'},vWn.y+(na.r-.5)*1.1+(g2-.5)*.4);rkH=rh_*${k?'.8':'.5'};rc*=${k?'1.36':'1.18'};
 // 흰 지의류 얼룩, 땅에 닿는 곳의 흙때
 float lc=smoothstep(.62,.74,texture2D(nz,vWr.xy*.31+vWr.z*.23).r)*rn_;rc=mix(rc,vec3(.30,.31,.25)*(.7+rl_*2.),lc*.45);
 diffuseColor.rgb=mix(rc,vec3(.082,.090,.036)*(.45+1.1*na.g)*(.6+rl_*3.),up*.72);`+f.slice(j+8);
 f=f.replace('*.065;normal=','*1.;gd*=min(1.,abs(dt)*1.2/max(length(gd),1e-9));normal=');
 s.fragmentShader=rep(f,'#include <lights_fragment_end>',SUNSKY('.96','.99','1.06','2.1')+BACK)};
 std(WM.moss,'rk0',g(0));const K=RL.lod[1];if(K&&K.A.material!==WM.moss)std(K.A.material,'rk1',g(1))};
/* ── 이름난 곳의 돌과 통나무 (land.js) ── */
const marks=()=>{if(typeof XK==='undefined')return;std(XK.M.rock(),'mk',s=>{s.uniforms.nz={value:noiseT};s.vertexShader='varying vec3 vWr,vWn;\n'+rep(s.vertexShader,'#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
mat4 lm=modelMatrix*instanceMatrix;
#else
mat4 lm=modelMatrix;
#endif
vWr=(lm*vec4(position,1.)).xyz;vWn=normalize(mat3(lm)*normal);`);
 let f=rep(s.fragmentShader,'#include <map_fragment>',`${ROCK('.21','vWr','vWn')}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.34))),.38)*rc*3.0;`);
 f=rep(f,'#include <normal_fragment_maps>','normal=lrB(normal,rh_,.55);');f=rep(f,'#include <roughnessmap_fragment>','float roughnessFactor=.92;');f=rep(f,'#include <metalnessmap_fragment>','float metalnessFactor=0.;');
 s.fragmentShader='varying vec3 vWr,vWn;uniform sampler2D nz;\n'+rep(rep(f,'#include <lights_fragment_end>',SUNSKY('.96','.99','1.06','2.1')+BACK),main,BUMP+main)})};
/* ── 건물: 바랜 칠, 빗물 자국, 되풀이되지 않는 벽 ── */
const house=()=>{const T_={wall:'s',slab:'s',rock:'s',plaster:'p',white:'p',wood:'w',red:'r',green:'r',blue:'r',band:'b',door:'b',thatch:'t',roofk:'o',roofc:'o',roofj:'o'};
 for(const k in T_){const t=T_[k],m=WM[k];if(!m)continue;if(t==='w'||t==='r')val(m,'normalScale',new T.Vector2(.55,.55));if(t==='p')val(m,'normalScale',new T.Vector2(.5,.5));
  std(m,'h'+(k==='rock'?'k':t),s=>{let f=s.fragmentShader;if(!f.includes('varying vec3 vWq')){return}
  const N='vec3 q0=texture2D(nz,vec2(vWq.x+vWq.z,vWq.y)*.043+.1).rgb,q1=texture2D(nz,vec2((vWq.x-vWq.z)*.9,vWq.y*.10)*.55).rgb,q2=texture2D(nz,vec2(vWq.x+vWq.z,vWq.y*1.1)*.63).rgb;float lm_=dot(diffuseColor.rgb,vec3(.30,.55,.15));';
  // 벽: 얼룩 그림을 두 크기로 겹쳐 드물게만 남기고, 처마 아래로 흐른 빗물과 튄 흙을 따로 그림
  if(t==='p')f=rep(f,'#include <map_fragment>',`vec4 tx=texture2D(map,vUv),ty=texture2D(map,vUv*vec2(.61,.53)+.37);{float kp=smoothstep(.56,.70,texture2D(nz,vec2(vWq.x+vWq.z,vWq.y)*.031+.7).r);float d1=smoothstep(.42,.24,dot(tx.rgb,vec3(.34))),d2=smoothstep(.42,.24,dot(ty.rgb,vec3(.34)));vec3 mn=vec3(.555,.482,.362);tx.rgb=mix(mix(tx.rgb,mn,.45),mn,d1*(1.-kp));ty.rgb=mix(mix(ty.rgb,mn,.45),mn,d2);tx.rgb=mix(tx.rgb,ty.rgb,.45);}diffuseColor*=tx;`);
  if(k==='rock')f=rep(rep(rep(f,'#include <map_fragment>',`vec3 nW=normalize(cross(dFdx(vWq),dFdy(vWq))+1e-6);${ROCK('.21','vWq','nW')}diffuseColor.rgb*=rc*1.25;`),'#include <normal_fragment_maps>','normal=lrB(normal,rh_,.5);'),main,BUMP+main);
  const X={
  p:`diffuseColor.rgb*=.86*mix(.80,1.12,q0.r)*mix(vec3(1.),vec3(.80,.74,.64),smoothstep(.56,.82,q1.g)*.75)*(.92+.16*q2.g);`,
  s:`diffuseColor.rgb=mix(vec3(lm_),diffuseColor.rgb,.78)*mix(vec3(.74,.75,.76),vec3(1.20,1.13,1.02),q0.r)*(1.-.30*smoothstep(.55,.80,q1.g));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.29,.235)*(.6+q2.g*.7),smoothstep(.66,.78,q2.r*.7+q0.g*.36)*.42);`,
  w:`diffuseColor.rgb=mix(diffuseColor.rgb*1.45,vec3(lm_)*vec3(2.35,1.66,1.14),.24+.34*smoothstep(.42,.72,q0.r))*(.74+.62*q1.g);`,
  r:`diffuseColor.rgb=mix(diffuseColor.rgb*1.25,vec3(lm_)*vec3(1.9,1.35,1.12),.22+.30*smoothstep(.42,.72,q0.r))*(.70+.58*q1.g);{float pe=smoothstep(.62,.72,q2.r*.62+q1.r*.30+q0.b*.18);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.082,.055)*(.5+q2.g),pe*.62);}`,
  b:`diffuseColor.rgb=mix(vec3(lm_),diffuseColor.rgb,.80)*(.82+.34*q0.r);`,
  t:`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lm_)*vec3(1.22,1.08,.80),.12+.42*q0.r)*(.72+.62*q2.g)*(.80+.40*q1.r);`,
  o:`diffuseColor.rgb=mix(vec3(lm_),diffuseColor.rgb,.74)*(.74+.55*q2.g)*mix(vec3(.88,.92,.98),vec3(1.14,1.07,.96),q0.r);`}[t];
  f=rep(f,'#include <roughnessmap_fragment>',`{${N}${X}}\n#include <roughnessmap_fragment>`);if(t==='o')f=f.replace('smoothstep(.62,.86,n1.r*.6+n2.g*.5)*.55)','smoothstep(.62,.86,n1.r*.6+n2.g*.5)*.26)');
  s.fragmentShader=rep(f,'#include <lights_fragment_end>',SUNSKY(...(t==='p'?['.84','.90','1.02','vec3(1.72,1.62,1.46)']:['.94','.98','1.08',k==='rock'?'2.0':'1.28']))+(k==='rock'?BACK:''))})}};
/* ── 나무: 잎마다 다른 색, 해를 등진 잎의 비침, 잎 사이 그늘, 잿빛 껍질 ── */
const trees=()=>{const f0=s=>{s.uniforms.lz={value:noiseT};let f=s.fragmentShader;
  f=rep(f,'(hx*r1+hy*r2)*.30;','(hx*r1+hy*r2)*.055*smoothstep(14.,2.5,length(vViewPosition));gd*=min(1.,abs(dt)*.28/max(length(gd),1e-9));');
 f=rep(f,'diffuseColor.rgb=mix(b,vec3(.050,.034,.022),.30)*tn_*1.35;','float bl_=dot(b,vec3(.34));vec3 lz_=texture2D(lz,vec2(vBp.x+vBp.z,vBp.y*.35)*.45).rgb;b=mix(mix(vec3(.050,.038,.028),b,smoothstep(40.,8.,length(vViewPosition))*.6+.4),vec3(bl_*1.5+.018),.42);diffuseColor.rgb=b*tn_*mix(1.3,2.3,lz_.r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.21,.17),smoothstep(.62,.74,lz_.g*.7+lz_.b*.4)*.30);');
 // 잎: 지나친 원색을 눌러 주고, 송이마다 누렇거나 푸르게
 const i=f.indexOf('else{float gy=dot(diffuseColor.rgb,vec3(.3,.55,.15))'),j=f.indexOf('mx_-.16,0.));}',i);if(i<0||j<0)console.warn('LR leaf');else f=f.slice(0,i)+`else{vec3 lt_=texture2D(map,vUv).rgb;float tl_=dot(lt_,vec3(.34)),gy=dot(diffuseColor.rgb,vec3(.3,.55,.15)),mx_=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),mi_=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)),sa_=(mx_-mi_)/max(mx_,.001);
  vec3 v_=texture2D(lz,vBp.xz*.21+vBp.y*.13).rgb;float w_=texture2D(lz,vUv*vec2(23.,11.)).b;float pk_=smoothstep(-.02,.06,(diffuseColor.b-diffuseColor.g)/max(mx_,.001))*step(diffuseColor.g,diffuseColor.r),red_=smoothstep(.10,.55,(diffuseColor.r-diffuseColor.g)/max(mx_,.001))*(1.-pk_);
  diffuseColor.rgb=mix(vec3(gy)*mix(vec3(1.),vec3(1.5,.92,.60),red_),diffuseColor.rgb,mix(.86,.56,sa_));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(gy)*mix(vec3(1.18,1.10,.40),vec3(1.75,1.15,.42),red_),smoothstep(.46,.74,v_.r)*.42*sa_*(1.-pk_));diffuseColor.rgb*=(.80+.40*w_)*(.84+.32*v_.g);diffuseColor.rgb*=1./(1.+1.5*max(mx_-.20,0.));}`+f.slice(j+14);
 f=rep(f,'reflectedLight.directSpecular*=.35;}','reflectedLight.directSpecular*=.35;\n#if NUM_DIR_LIGHTS>0\nif(rlB<.5&&vSn<.1){float bk_=clamp(dot(-normal,directionalLights[0].direction)*.8+.25,0.,1.);reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*vec3(.92,1.08,.55)*bk_*.115;}\n#endif\n}');
 f=rep(f,'diffuseColor.rgb*vec3(.185,.215,.220);','diffuseColor.rgb*vec3(.225,.260,.270);');
 s.fragmentShader='uniform sampler2D lz;\n'+f};std(WM.leaf,'lf',f0);const c=CLUT.fern&&CLUT.fern.material;if(c&&c!==WM.leaf)std(c,'lc',f0)};
const imp=()=>IMP&&raw(IMP.material,0,f=>rep(f,'al=mix(vec3(gy),al,.88);','float mi_=min(al.r,min(al.g,al.b)),sa_=(mx_-mi_)/max(mx_,.001),rd_=smoothstep(.10,.55,(al.r-al.g)/max(mx_,.001));al=mix(vec3(gy)*mix(vec3(1.),vec3(1.5,.92,.60),rd_),al,mix(.86,.56,sa_));'));
/* ── 풀: 가는 잎, 어두운 밑동, 마른 끝 ── */
const grass=()=>raw(WM.grass.material,v=>{v=rep(v,'p.x*=(.034+.044*d)*(.75+.6*fract(bo.w*7.3));p.y*=.64*s;','p.x*=(.0215+.060*d)*(.7+.7*fract(bo.w*7.3));p.y*=.64*s*(.72+.5*fract(bo.w*17.1));');
 v=rep(v,'vec3 ab=tn*mix(.30,1.28,ty);','tn=mix(vec3(dot(tn,vec3(.32,.58,.10))),tn,.78);tn=mix(tn,vec3(.36,.315,.20),smoothstep(.62,1.,position.y)*.30*fract(of.y*31.+bo.z));vec3 ab=tn*mix(.16,1.16,ty);');return v});
/* ── 연못과 해자: 청록 물감 같던 물을 깊은 녹갈색으로 (바다는 그대로) ── */
const water=()=>raw(WM.water,0,f=>{f=rep(f,'float sw=1.-smoothstep(.03,.09,abs(w.y+1.35));','float sw=1.-smoothstep(.03,.09,abs(w.y+1.35)),fw=step(-2.3,w.y);{vec3 k2=mix(bed*vec3(.82,.80,.72),vec3(.130,.165,.115),smoothstep(.03,.7,dp));k2=mix(k2,vec3(.030,.062,.056),smoothstep(.5,2.4,dp));k=mix(k,k2,fw*.85);}');return rep(f,'k+=vec3(.03,.09,.08)*','k+=mix(vec3(.03,.09,.08),vec3(.03,.05,.03),fw)*')});
/* ── 하늘: 그림은 이미 펴진 값으로 읽히는데 한 번 더 펴서 어둡고 짙던 것을, 보이는 하늘에서만 바로잡음 (비치는 빛은 그대로) ── */
const heaven=()=>{raw(sky.material,0,f=>rep(f,'if(env>.5){','if(env<.5){k=srgb(k);float hl=dot(k,vec3(.22,.70,.08));k=mix(vec3(hl),k,mix(.62,.80,smoothstep(.05,.5,d.y)));k*=mix(vec3(.93,.95,.97),vec3(.70,.76,.80),smoothstep(.10,.75,d.y));}if(env>.5){'));
 const st=document.createElement('style');st.textContent='html.lr #vig{background:linear-gradient(#0005,#0000 13%,#0000 80%,#0007)}';document.head.append(st);const go=()=>document.documentElement.classList.toggle('lr',LR.on);go();LR.l.push(go)};
const safe=(n,f)=>{try{f()}catch(e){console.warn('LR '+n,e)}};
safe('sky',heaven);
{const w0=buildWorld;buildWorld=async()=>{await w0();for(const[n,f]of[['ground',ground],['rock',rocks],['mark',marks],['house',house],['tree',trees],['grass',grass],['water',water]]){await bwNap();safe(n,f)}}}
{const b0=bakeImp;bakeImp=()=>{b0();safe('imp',imp)}}
/* 가볍게 하기를 켜고 끄면 따라감. 재질이 만들어지지 않는 기기에서는 이 겹만 끄고 기록함 */
LR.fail=()=>{LR.bad=1;try{localStorage.setItem('nolr1','1')}catch{}LR.on=false;for(const f of LR.l)f()};
setInterval(()=>{const on=!lite();if(started&&on!==LR.on&&!LR.bad)LR.set(on)},1500)}
