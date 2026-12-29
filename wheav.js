/* 여자 신화·천명 옷. 신화: a 봉황 · b 용 · c 달과 별  천명: d 백금 갑옷 드레스 · e 붉은 천마복 · f 흑요 야회복 · g 은갑 무관 (재질은 whmat.js)
   몸 표면에서 바로 떠내 몸과 같은 뼈 무게를 씀. 만드는 곳은 guide/tools/suit_f. 옷을 입히는 자리는 wear.js 의 suit() 안 (WHV.wear) */
const WHV=(()=>{const U={on:true,err:0,force:null},ut={value:0},
 // 세트마다 어울리는 옷: 0 주홍 1 은룡 2 취옥 3 흑요 4 한천 5 금오 6 화우 7 묵향 8 뇌정 9 창해 10 피안 11 성좌 12 철옹 13 만금 14 혼불
 ST='abbbcaaccbacbac',S2='edfgfdefggegddf',LEGS={a:'thigh',b:'thigh',c:'strap',d:'strap',e:'thigh',f:'strap',g:'thigh'},HAVE='abcdefg',
 // 신발 색을 옷에 맞춤
 BOOT={d:0xcfc6b6,e:0x1a0f0c,f:0x0c0c12,g:0x10131c};U.boot=k=>BOOT[k];
 // 신화는 a·b·c, 천명은 d 이후의 옷을 세트마다 나눠 입힘
 U.pick=(opt,e)=>{if(!U.on||!opt||opt.low||opt.raw||opt.mob||!e||e.a!==4)return null;const c=e.ta||0,g=c>>5;if(U.force)return U.force;if(g<1)return null;if(g>1){const k=S2[c&31]||'d';return HAVE.includes(k)?k:'d'}return ST[c&31]||'a'};
 U.leg=k=>LEGS[k];
 const LIB={},WAIT={},bin=(s,C)=>{const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return new C(u.buffer)};U.load=k=>WAIT[k]||(WAIT[k]=FGET('wh_fH'+k+'.json').then(r=>r.json()).then(j=>LIB[k]=j).catch(e=>{delete WAIT[k];throw e}));U.ready=k=>!!LIB[k];
 const GC=new Map(),conv=(J,q,to,key)=>{let g=GC.get(key);if(g)return g;const b=lkS_(to),n=q.n,p=bin(q.p,Uint16Array),r=bin(q.r,Int8Array),t=bin(q.t,Uint16Array),c=bin(q.c,Uint8Array),j=bin(q.j,Uint8Array),w=bin(q.w,Uint8Array),B=to.skeleton.bones.map(x=>x.name),E=['DEF-apL','DEF-apR','DEF-abL','DEF-abR'],map=J.bones.map(x=>{const i=E.indexOf(x);return i<0?Math.max(0,B.indexOf(T.PropertyBinding.sanitizeNodeName(x))):B.length+i}),P=new Float32Array(n*3),N=new Float32Array(n*3),V2=new Float32Array(n*2),C4=new Float32Array(n*4),I=new Uint16Array(n*4),W=new Float32Array(n*4),u=q.u;
  for(let i=0;i<n;i++){for(let k=0;k<3;k++){P[i*3+k]=(p[i*3+k]/65535*J.b[3]+J.b[k]-b[12+k])/b[k*5];N[i*3+k]=r[i*3+k]/127}for(let k=0;k<2;k++)V2[i*2+k]=u[k]+t[i*2+k]/65535*(u[k+2]-u[k]);C4[i*4]=C4[i*4+1]=C4[i*4+2]=c[i]/255;C4[i*4+3]=1;let s=0;for(let k=0;k<4;k++)s+=w[i*4+k];for(let k=0;k<4;k++){I[i*4+k]=map[j[i*4+k]];W[i*4+k]=w[i*4+k]/(s||1)}}
  g=new T.BufferGeometry();const A=(k,a,z)=>g.setAttribute(k,new T.BufferAttribute(a,z));A('position',P,3);A('normal',N,3);A('uv',V2,2);A('color',C4,4);A('skinIndex',I,4);A('skinWeight',W,4);g.setIndex(new T.BufferAttribute(bin(q.i,n>65535?Uint32Array:Uint16Array),1));GC.set(key,g);if(GC.size>40)GC.delete(GC.keys().next().value);return g};
 const skel=(o,to)=>{if(o.sSk)return o.sSk;const S=gSurf(o.src,o.f,o.opt.n,1,1);apBones(o,S);const b=lkS_(to),M=new T.Matrix4().set(b[0],0,0,b[12],0,b[0],0,b[13],0,0,b[0],b[14],0,0,0,1),K=['apL','apR','abL','abR'];return o.sSk=new T.Skeleton([...to.skeleton.bones,...K.map(k=>o.bones[k])],[...to.skeleton.boneInverses,...K.map(k=>S.I[k.replace('ab','ap')].clone().multiply(M))])};
 /* 재질: 금은 세트의 테 색, 깃과 비늘은 칠보처럼 비스듬히 볼 때 빛 색으로 바뀌고, 금선 위로 빛이 천천히 흐름 */
 const MT=new Map(),HS=(c,f)=>{const h={};c.getHSL(h);const[H,S_,L]=f(h.h,h.s,h.l);return new T.Color().setHSL(((H%1)+1)%1,clamp(S_,0,1),clamp(L,0,1))};
 const flow=(m,g,k,ir)=>{const G={value:g};m.onBeforeCompile=q=>{q.uniforms.whT=ut;q.uniforms.whG=G;q.vertexShader='varying vec3 whP;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwhP=(bindMatrix*vec4(position,1.)).xyz;');q.fragmentShader='varying vec3 whP;uniform float whT;uniform vec3 whG;\n'+q.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{float s=whP.y*1.15+abs(whP.x)*.75+whP.z*.25;float f=fract(s*.62-whT*.16);float b=smoothstep(.0,.05,f)*smoothstep(.22,.05,f);totalEmissiveRadiance+=whG*b*${k.toFixed(3)};${ir?`float fz=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));diffuseColor.rgb=mix(diffuseColor.rgb,whG*.55+diffuseColor.rgb*.4,pow(fz,1.7)*${ir.toFixed(2)});totalEmissiveRadiance+=whG*pow(fz,3.)*${(ir*.16).toFixed(3)};`:''}}`)};m.customProgramCacheKey=()=>'whv1'+k+ir;return m};
 U.mat=(k,n,ta,r)=>{const key=[k,k==='sheer'?n:'',ta].join();let m=MT.get(key);if(m)return m;const q=LG.tcOf(ta),gr=q.gr,wh=[1,4,7,13].includes(ta&31),C=h=>h&&h.isColor?h.clone():HEXC(h),t=C(q.t),d=C(q.d),mm=C(q.m),s=C(q.s),g=C(q.g),gm=C(q.gem||q.g),O={side:T.DoubleSide,vertexColors:true},E=(c,a={})=>new T.MeshStandardMaterial({...O,color:c,metalness:1,...a});
  if(WHM.has(k))m=WHM.make(k,ta,ut);
  else if(k==='sheer')m=WEAR.SH(mat('silk',n,1,4,0,ta),'sheer');
  else if(k==='gold')m=flow(E(HS(t,(h,x,l)=>[h,x,clamp(l,.44,.60)]),{roughness:.26,envMapIntensity:1.7,emissive:t.clone().multiplyScalar(.04)}),gm,.07+.09*gr,0);
  else if(k==='gold2')m=E(HS(t,(h,x,l)=>[h-.012,Math.min(1,x*1.05),Math.max(.34,l*.74)]),{roughness:.34,envMapIntensity:1.6});
  else if(k==='silver')m=flow(E(HS(C(0xe4e9f4).lerp(g,.10),(h,x,l)=>[h,x,l]),{roughness:.20,envMapIntensity:1.95}),gm,.06+.08*gr,0);
  else if(k==='gem')m=new T.MeshStandardMaterial({...O,color:gm.clone().multiplyScalar(.8),metalness:.25,roughness:.05,envMapIntensity:1.9,emissive:gm,emissiveIntensity:.55});
  else if(k==='en'||k==='en2'){const b=k==='en'?(wh?HS(d.lerp(s,.35),(h,x,l)=>[h,x*1.05,clamp(l,.16,.34)]):HS(s.lerp(mm,.25),(h,x,l)=>[h,Math.min(.95,x*1.15),clamp(l*.62,.10,.30)])):HS(mm.lerp(g,.35),(h,x,l)=>[h,Math.min(.95,x*1.1),clamp(l*.9,.30,.55)]);m=flow(E(b,{roughness:.24,metalness:.92,envMapIntensity:1.9}),gm,.04+.05*gr,.75)}
  else if(k==='dark')m=flow(E(HS(d.lerp(C(0x15161d),.62),(h,x,l)=>[h,x*.95,clamp(l*.7,.030,.075)]),{roughness:.34,metalness:.72,envMapIntensity:1.7}),gm,0,.30);
  else{const a=k==='satin'?HS(s.lerp(C(0xf6eddc),.60),(h,x,l)=>[h,Math.min(.55,x*.8),clamp(l,.52,.78)]):(ta&31)===8?HS(d.lerp(s,.06),(h,x,l)=>[h,x,clamp(l,.07,.12)]):(ta&31)===5?HS(d,(h,x,l)=>[h-.01,Math.min(.9,x),.20]):wh?HS(s,(h,x,l)=>[h,Math.min(.72,x*.75),clamp(l*.92,.30,.78)]):HS(s,(h,x,l)=>[h,Math.min(.95,x*1.1),clamp(l*.80,.12,.50)]);m=new T.MeshPhysicalMaterial({...O,color:a,metalness:.12,roughness:.46,envMapIntensity:1.15,sheen:1,sheenRoughness:.35,sheenColor:HS(a.clone(),(h,x,l)=>[h,x*.8,Math.min(.85,l*1.5+.1)])});}
  if(k==='silkb'){m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
{float hy=(bindMatrix*vec4(position,1.)).y*1.25+.9,nd=.034*smoothstep(.62,.68,hy)*(1.-smoothstep(1.03,1.08,hy));vec4 np=projectionMatrix*(mvPosition-vec4(0.,0.,nd,0.));gl_Position.z=np.z/np.w*gl_Position.w;}`)};m.customProgramCacheKey=()=>'whsb1'}m.name='wh_'+(k==='silkb'?'silk':k);MT.set(key,m);if(MT.size>90)MT.delete(MT.keys().next().value);return m};
 const NAMES=[...'abcdefghi'].map(k=>'wh_'+k);
 U.hide=o=>{o.hvl=0;for(const k of NAMES)if(o.parts[k])o.parts[k].visible=false};
 // to: 살 부품
 U.wear=(o,k,to,e)=>{U.hide(o);const J=LIB[k];if(!J||!to)return false;let G=o.parts['wh_'+k];if(!G){G=new T.Group();G.name='P_wh_'+k;const sk=skel(o,to);J.p['fH'+k].forEach((q,i)=>{const m=new T.SkinnedMesh(conv(J,q,to,[o.opt.n,k,i].join()),to.material);m.bind(sk,to.bindMatrix);m.frustumCulled=false;m.userData.mt='wh_'+q.m+(k==='d'&&q.m==='silk'?'b':'');m.castShadow=!/^(sheer|she|emb)$/.test(q.m);m.receiveShadow=true;G.add(m)});o.m.add(G);o.parts['wh_'+k]=G}o.hvl=/[d-i]/.test(k)?1:0;G.visible=true;G.traverse(q=>{if(q.isSkinnedMesh)q.material=U.mat(q.userData.mt.slice(3),o.opt.n,e.ta||0)});return true};
 // 어깨·가슴·허리의 옛 장식은 빼고 (새 옷에 모두 들어 있음)
 const g0=gearOn;gearOn=(o,e,src)=>{if(o.f&&U.pick(o.opt,e)&&LIB[U.pick(o.opt,e)])e={...e,a:-1};return g0(o,e,src)};
 // 옛 장갑·속옷·금장식을 빼고 합침
 const m0=merge;merge=(o,key)=>{const e=o.opt.eq||{},k=o.f?U.pick(o.opt,e):null;if(o.f&&(!k||!LIB[k]))U.hide(o);if(!k||!LIB[k]||!o.parts.base)return m0(o,key);const cut=[];o.parts.base.traverse(q=>{if(q.isSkinnedMesh&&/^(stock|boot|silk|gold|steel|cloth|leather)$/.test(q.userData.mt0||q.userData.mt))cut.push([q,q.parent])});for(const[q,p]of cut)p.remove(q);try{m0(o,key+'|H'+k+'|');for(const q of o.mg||[])if(q.material&&/^wh_(silk|satin|sheer|she|emb)$/.test(q.material.name))q.castShadow=false}finally{for(const[q,p]of cut)p.add(q)}};
 const c0=makeChar;makeChar=async p=>{try{const l=p.ap?lkRead(p.ap):null,k=(l?l.s:!(p.cls===0&&p.job!==3))?U.pick(p,p.eq||{}):null;if(k)await U.load(k)}catch{U.err++}return c0(p)};
 const a0=auraTick;auraTick=(dt,t)=>{ut.value=t%6250;return a0(dt,t)};
 U.LIB=LIB;return U})();
