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
