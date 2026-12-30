/* 실사 재질: 사진에서 뜬 그림(rl_*, cloth, dirt)에 맞춰 민무늬로 남던 것을 손봄. 한지 등, 깃발과 차양 천, 밭흙, 얼음.
   그리기 횟수는 늘지 않고, 셰이더 덧댐은 landreal 이 켜져 있을 때만 붙어 가볍게 하기에서는 저절로 빠짐 */
{const w0=buildWorld,st=(m,k,f)=>{if(typeof LR!=='undefined'&&LR.std&&m)LR.std(m,k,f)};
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h);for(let v=0;v<h;v++)for(let u=0;u<w;u++){const q=f(u/w,v/h,u,v),o=(v*w+u)*4;im.data[o]=q[0]*255;im.data[o+1]=q[1]*255;im.data[o+2]=q[2]*255;im.data[o+3]=255}x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
 // 한지 등: 대나무 살, 종이 섬유, 가운데가 밝고 위아래가 어두운 불빛
 const lamp=()=>{const m=WM.lamp,S=Math.sin,PI=Math.PI,t=cv(256,128,(u,v,x,y)=>{const rb=Math.pow(Math.abs(S(v*PI*9)),.35),gl=Math.pow(S(PI*Math.min(1,Math.max(0,v))),.8),fb=.9+.1*hh(x>>3,y)+.07*hh(x,y>>2),sm=Math.pow(Math.abs(S(u*PI*8)),.12),k=(.30+.70*gl)*(.52+.48*rb)*fb*(.82+.18*sm);return[Math.min(1,k*1.02),k*(.60+.17*gl),k*(.27+.17*gl)]});
  m.map=m.emissiveMap=t;m.color.set(0xd8c6a4);m.emissive.setRGB(1,.86,.66);m.emissiveIntensity=.95;m.roughness=.85;m.needsUpdate=true};
 // 깃발·차양·군막: 비단 무늬 대신 올이 보이는 무명. 볕에 바랜 데와 때, 뒤에서 비치는 빛
 const flag=()=>{for(const k of NK){const m=WM['f'+k];if(!m)continue;m.map=tex('cloth_a.jpg',1);m.normalMap=tex('cloth_n.jpg');m.roughnessMap=m.metalnessMap=null;m.roughness=.94;m.metalness=0;m.envMapIntensity=.5;m.needsUpdate=true;
   st(m,'flg',s=>{s.uniforms.nzF={value:noiseT};s.fragmentShader='uniform sampler2D nzF;\n'+LR.rep(s.fragmentShader,'#include <map_fragment>',`#include <map_fragment>
{float a=texture2D(nzF,vUv*vec2(.17,.06)).r,b=texture2D(nzF,vUv*.55+.3).g,w=texture2D(map,vUv*3.1).g,l=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l)*vec3(1.35,1.25,1.08)+.02,.16+.34*smoothstep(.40,.75,a))*(.62+.55*b)*(.55+.75*w);}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.10;')})}};
 // 얼음: 속에 갇힌 금과 기포, 겉에 앉은 서리, 비스듬히 볼수록 밝은 테
 const ice=()=>{// 먼 설원의 얼음(XK.M.ice)은 셰이더를 붙이면 시작이 2.5초 늦어져 밝기만 맞춤
  if(typeof XK!=='undefined'&&XK.M&&XK.M.ice){const q=XK.M.ice();q.emissiveIntensity=.14;q.roughness=.22}const m=WM.ice;if(m){m.emissiveIntensity=.13;m.roughness=.2;st(m,'ice',s=>{s.uniforms.nzI={value:noiseT};s.vertexShader='varying vec3 vIc;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 iq=vec4(position,1.);\n#ifdef USE_INSTANCING\niq=instanceMatrix*iq;\n#endif\nvIc=(modelMatrix*iq).xyz;');
  s.fragmentShader='varying vec3 vIc;uniform sampler2D nzI;\n'+LR.rep(s.fragmentShader,'#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
{vec3 V_=normalize(vIc-cameraPosition),I=vIc+V_*.55;vec2 a=vec2(I.x+I.z*.8,I.y*.36),b=vec2(vIc.x-vIc.z,vIc.y*.8);vec3 n1=texture2D(nzI,a*.21).rgb,n2=texture2D(nzI,a*.67+.4).rgb,n3=texture2D(nzI,b*.9).rgb;
 float ck=smoothstep(.045,.0,abs(n1.r-.5))*smoothstep(.42,.62,n2.g)+smoothstep(.03,.0,abs(n2.r-.47))*.6,fr=smoothstep(.50,.78,n3.g*.6+n1.b*.5),cl=smoothstep(.3,.8,n1.g);
 vec3 dp=mix(vec3(.10,.24,.33),vec3(.36,.57,.66),cl);diffuseColor.rgb=mix(dp,vec3(.72,.84,.90),clamp(ck*.75,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.88,.93),fr*.62);roughnessFactor=mix(.10,.78,fr);}`)})}};
 buildWorld=async()=>{const r=await w0();for(const f of[lamp,flag,ice])try{f()}catch(e){console.warn('재질',e.message)}return r}}
/* ── 옷과 갑옷: 가죽은 구김과 닳은 자국, 천은 접힌 결, 쇠는 때와 흠집. 매끈한 비닐·장난감처럼 보이던 것을 바로잡음.
   그림 파일은 늘지 않고 이미 있는 잡음 그림만 읽음. 가볍게 하기에서는 저절로 빠짐 ── */
if(typeof LR!=='undefined'&&LR.ok&&typeof noiseT!=='undefined'){const rep=LR.rep,F={
 // 가죽: 굵은 구김 + 잔금, 튀어나온 곳은 닳아 밝고 거칢
 l:['float a=texture2D(gz,vUv*.9).g,b=texture2D(gz,vUv*vec2(3.1,2.3)+.37).r,c=texture2D(gz,vUv*vec2(.55,1.9)+.6).r,e=1.-abs(c*2.-1.);gN=vec4(a,b,smoothstep(.80,.98,e),texture2D(gz,vUv*9.+.2).g);diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.55,.15))),diffuseColor.rgb,.85)*(.74+.38*a)*(.82+.32*b)*(1.-.20*gN.z);{float w=smoothstep(.50,.70,b*.55+gN.w*.45);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.45+vec3(.010,.009,.007),w*.40);}',
  'roughnessFactor=clamp(.62+.22*gN.y-.10*gN.x+.10*gN.w,.50,.92);','textureLod(gz,vUv*.9,1.5).g*.0055+textureLod(gz,vUv*vec2(3.1,2.3)+.37,1.).r*.0010-smoothstep(.70,1.,1.-abs(textureLod(gz,vUv*vec2(.55,1.9)+.6,.5).r*2.-1.))*.0013'],
 // 천: 느슨한 접힘과 바랜 얼룩
 c:['float a=texture2D(gz,vUv*vec2(1.1,.42)).g,b=texture2D(gz,vUv*2.1+.4).r;gN=vec4(a,b,0.,0.);diffuseColor.rgb*=(.80+.28*a)*(.88+.20*b);',
  'roughnessFactor=clamp(roughnessFactor*.9+.10+.10*gN.y,.3,1.);','textureLod(gz,vUv*vec2(1.1,.42),2.).g*.006+textureLod(gz,vUv*vec2(2.2,1.3)+.3,1.5).r*.0014'],
 // 쇠·금: 틈에 낀 때, 고르지 않은 윤, 가는 흠집
 m:['float a=texture2D(gz,vUv*.55).g,b=texture2D(gz,vUv*2.3+.4).r,c=texture2D(gz,vUv*vec2(.7,9.)).r;gN=vec4(a,b,c,0.);diffuseColor.rgb*=(.70+.42*a)*(.84+.28*b);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.42,.36,.30),smoothstep(.62,.80,b*.6+a*.4)*.32);',
  'roughnessFactor=clamp(roughnessFactor*(.78+.62*gN.y)+.10*smoothstep(.60,.72,gN.z),.12,.95);','']},
 put=(m,t)=>{if(!m||!m.isMeshStandardMaterial||!m.map||m.lr_)return m;const[c,r,h]=F[t];if(t==='l')m.envMapIntensity=Math.min(m.envMapIntensity,.7);/* 본래 셰이더가 다르면 열쇠도 다르게: 등급 물들임·망토 안감이 서로 섞이지 않게 */let kh=7;for(const c of String(m.onBeforeCompile))kh=(kh*31+c.charCodeAt(0))|0;LR.std(m,'gr'+t+kh,s=>{s.uniforms.gz={value:noiseT};let f='uniform sampler2D gz;vec4 gN;\n'+s.fragmentShader;if(h&&!f.includes('vec3 lrB('))f=rep(f,'void main() {',LR.BUMP+'void main() {');
  f=rep(f,'#include <color_fragment>','#include <color_fragment>\n{'+c+'}');f=rep(f,'#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+r);if(t==='l')f=rep(f,'#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=.55+.35*gN.w;reflectedLight.indirectSpecular*=.75;');if(h)f=rep(f,'#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float h='+h+';normal=lrB(normal,h,smoothstep(16.,5.,length(vViewPosition)));}');s.fragmentShader=f});return m};
 const K={leather:'l',cloth:'c',silk:'c',cape:'c',felt:'c',steel:'m',gold:'m',scale:'m',brig:'c',lace:'m'};
 const m0=mat;mat=function(m,...a){return K[m]?put(m0(m,...a),K[m]):m0(m,...a)};
 if(typeof SUT!=='undefined'&&SUT.mat){const s0=SUT.mat,Z=k=>/^lea|^iron$/.test(k)?'l':/^(silk2?|ink|tun2?|wool|wolB|cot|ram|cord|coat)$/.test(k)?'c':/^(lam|sca)$/.test(k)?'m':0;SUT.mat=(k,...a)=>{const z=Z(k),m=s0(k,...a);return z?put(m,z):m}}
 LR.put=put}
