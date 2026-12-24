/* 외형: 성별·키·덩치·어깨·얼굴형·이목구비·머리·눈썹·수염·피부. 값은 정수 30칸으로 저장하고 접속 정보로 나눔 */
const LKN=['s','h','b','w','f','hs','hc','sk','ec','br','be','ag','mk','kn'],LKV=['jaw','chin','cheek','bone','esz','eta','egap','eop','nw','nh','nl','mw','lip','mc','ba','age'];
const LKF=['기본형','둥근형','각진형','다이아형','아래넓은형','브이라인','긴 네모형','달걀형'],LKFK=[0,'round','square','diamond','tri','inv','rect','oval'];
const LKHC=[['칠흑',0x17141a],['흑갈색',0x2c1c14],['밤색',0x4f2e1a],['갈색',0x7a4a28],['적갈색',0x7a2c16],['진홍',0xa81c1c],['금색',0xd0a050],['은회색',0xa8b0ba],['백발',0xeeeae2],['쪽빛',0x24386e],['보라',0x5c2f80],['청록',0x1e6e70]],LKSK=[['아주 밝음',1.09,1.07,1.08],['밝음',1.04,1.03,1.03],['보통',1,1,1],['건강함',.9,.84,.79],['구릿빛',.77,.67,.59],['짙음',.56,.45,.38]],LKEC=[['갈색',0x5a2c12],['흑색',0x1c1210],['호박색',0xc07818],['푸른색',0x3a7ad0],['초록색',0x3c9450],['은색',0xa8b4c0],['붉은색',0xc82418],['보라',0x8a48d0]];
const LKH=['짧은 머리','단정한 머리','가르마','헝클 머리','단발','층진 단발','긴 생머리','묶은 머리','땋은 머리','곱슬머리'],LKB=['없음','콧수염','턱수염','콧수염과 턱수염','덥수룩한 수염','까칠한 수염'],LKM=['없음','칼자국','전투 문양','눈화장','이마 꽃무늬','입술 연지','꽃무늬와 연지'];
const lkI=(v,a,b,d)=>{v=Math.round(+v);return isFinite(v)?clamp(v,a,b):d};
function lkRead(a){if(!Array.isArray(a)||a.length<14)return null;const R=[[0,1],[-10,10],[-10,10],[-10,10],[0,7],[-1,10],[0,11],[0,5],[0,7],[-1,7],[0,5],[0,1],[0,6],[0,1]],o={};LKN.forEach((k,i)=>o[k]=lkI(a[i],R[i][0],R[i][1],R[i][0]<0&&i>4?-1:0));o.v=LKV.map((_,i)=>lkI(a[14+i],-10,10,0));return o}
const lkPack=o=>[...LKN.map(k=>o[k]),...o.v],lkDef=(s,n)=>({s,h:0,b:0,w:0,f:0,hs:-1,hc:n==='j'?0:1,sk:2,ec:0,br:-1,be:0,ag:0,mk:0,kn:s?0:1,v:LKV.map(()=>0)});
const LKG={},lkJson=n=>LKG[n]||(LKG[n]=fetch(n+'.json').then(r=>r.json()).then(j=>{const d={S:j.S,k:j.k,p:{}};for(const m in j.p)d.p[m]=j.p[m].map(([s,b])=>{const t=atob(b),a=new Int8Array(t.length);for(let i=0;i<t.length;i++)a[i]=t.charCodeAt(i)<<24>>24;return[s,a]});return d}).catch(e=>{delete LKG[n];throw e}));
const lkMorph=ap=>{const l=[];if(ap.f)l.push([LKFK[ap.f],.92]);LKV.forEach((k,i)=>{const v=ap.v[i]/10;if(v)l.push([k+(v>0?'+':'-'),Math.abs(v)])});return l};
/* 재질: 얼굴은 고해상도 그림을 덧입히고 수염·흉터·화장을 섞음 */
const LKM_={};function lkMat(kind,ap,f){const key=[kind,f,...(kind==='skin'?[ap.sk,ap.be,ap.hc,ap.ag,ap.mk]:kind==='eye'?[ap.ec]:kind==='hair'?[ap.hs,ap.hc]:[ap.hc,ap.br])].join();if(LKM_[key])return LKM_[key];let r;const hc=HEXC(LKHC[ap.hc][1]);
 if(kind==='skin'){const k=LKSK[ap.sk];r=new T.MeshStandardMaterial({map:tex(f?'skin_f.jpg':'skin_m.jpg',1),roughness:.55});r.color.setRGB(k[1],k[2],k[3]);const B=[[0,0,0],[0,1,0],[0,0,1],[0,1,1],[1,1,1],[.34,.3,.3]][ap.be],m=ap.mk;const U={fm:{value:tex(`fs_${f?'f':'m'}${ap.ag}.jpg`,1)},oa:{value:tex('fo_a.webp')},ob:{value:tex('fo_b.webp')},oc:{value:tex('fo_c.webp')},bw:{value:V(...B)},b2:{value:V(m===1?1:0,m===2?1:0,m===3?1:0)},b3:{value:V(m===4||m===6?1:0,m===5||m===6?1:f?.12:0,m===3?.35:f?.16:0)},bc:{value:hc.clone().multiplyScalar(.5)}};
  r.onBeforeCompile=q=>{Object.assign(q.uniforms,U);q.fragmentShader='uniform sampler2D fm,oa,ob,oc;uniform vec3 bw,b2,b3,bc;float lkS=0.;\n'+q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{vec2 u=(vUv-vec2(.755,.355))/vec2(.245,.31);if(u.x>0.&&u.y>0.&&u.y<1.&&u.x<1.){float e=smoothstep(0.,.1,u.x)*smoothstep(0.,.05,u.y)*smoothstep(1.,.95,u.y);vec3 c=diffuse*texture2D(fm,u).rgb;
vec3 a=texture2D(oa,u).rgb,b=texture2D(ob,u).rgb,d=texture2D(oc,u).rgb;
c=mix(c,c*vec3(1.06,.62,.6),d.z*b3.z);c=mix(c,vec3(.52,.035,.05),d.y*b3.y*.82);c=mix(c,c*vec3(1.25,.66,.62)+vec3(.05,.0,.0),b.x*b2.x*.85);c=mix(c,vec3(.42,.02,.015),b.y*b2.y*.9);c=mix(c,vec3(.33,.02,.03),b.z*b2.z*.85);c=mix(c,vec3(.6,.02,.03),d.x*b3.x*.95);
float h=clamp(max(max(a.x*bw.x,a.y*bw.y),a.z*bw.z),0.,1.);c=mix(c,bc,h*.93);lkS=d.y*(.25+b3.y)*e;diffuseColor.rgb=mix(diffuseColor.rgb,c,e);}}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.3,clamp(lkS,0.,1.));')}}
 else if(kind==='eye'){r=new T.MeshStandardMaterial({map:tex('eye.jpg',1),roughness:.1});const c=HEXC(LKEC[ap.ec][1]);r.onBeforeCompile=q=>{q.uniforms.ic={value:c};q.fragmentShader='uniform vec3 ic;\n'+q.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{vec3 g=diffuseColor.rgb;float m=smoothstep(.45,.8,(g.r-g.b)/max(g.r,.004))*smoothstep(.006,.03,g.r);diffuseColor.rgb=mix(g,ic*(.25+g.r*9.),m);}')}}
 else if(kind==='hair'){r=new T.MeshStandardMaterial({map:tex(`hg${ap.hs}.webp`),alphaTest:.42,side:T.DoubleSide,roughness:[2,9].includes(ap.hs)?.72:.42,metalness:.04,color:hc.clone().multiplyScalar(1.9)})}
 else if(kind==='knot')r=new T.MeshStandardMaterial({color:hc.clone().multiplyScalar(.75),roughness:.45});
 else r=new T.MeshStandardMaterial({map:tex(kind==='lash'?'lash.webp':ap.br>=0?`brow${['006','002','009','001','003','005','008','011'][ap.br]}.webp`:'brow001.webp',1),transparent:true,alphaTest:.08,depthWrite:false,roughness:1,color:kind==='lash'?0x100c0a:hc.clone().multiplyScalar(.8),polygonOffset:true,polygonOffsetFactor:-2});
 r.side=T.DoubleSide;r.vertexColors=!['eye','brow','lash'].includes(kind);r.envMapIntensity=.8;return LKM_[key]=r}
/* 얼굴 꼭짓점 옮기기 */
function lkGeo(src,S,add){const p=src.attributes.position,n=p.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=p.getX(i);a[i*3+1]=p.getY(i);a[i*3+2]=p.getZ(i)}add(a,1/S);const g=new T.BufferGeometry();for(const k in src.attributes)if(k!=='position')g.setAttribute(k,src.attributes[k]);g.setAttribute('position',new T.BufferAttribute(a,3));g.setIndex(src.index);return g}
const lkS_=q=>q.skeleton.boneInverses[0].elements;
async function lkLoad(ap){const f=ap.s?'f':'m',m=lkMorph(ap).length;return Promise.all([m?lkJson('face_'+f):null,ap.hs>=0&&ap.hs<10||ap.br>=0?loadG('hair'+f):null])}
function lkApply(o,ap,[face,hair]){const P=o.parts,f=ap.s,L=lkMorph(ap);o.ap=ap;o.lk=lkPack(ap).slice(4).join('.');
 if(!o.lk0){o.lk0={head:[...P.head.children],hair:P.hair.isSkinnedMesh?[P.hair]:[...P.hair.children],geo:new Map()};for(const q of o.lk0.head)o.lk0.geo.set(q,q.geometry)}
 const D=(m,a,k)=>{if(face)for(const[n,w]of L){const i=face.k.indexOf(n);if(i<0||!face.p[m])continue;const[s,d]=face.p[m][i],t=s*w*k;for(let j=0;j<d.length;j++)a[j]+=d[j]*t}};
 for(const q of[...P.head.children])if(q.userData.lkx)P.head.remove(q);
 for(const q of o.lk0.head){const m=q.userData.mt0||(q.userData.mt0=q.userData.mt),g=o.lk0.geo.get(q);q.geometry=L.length&&face?lkGeo(g,lkS_(q)[0],(a,k)=>D(m,a,k)):g;q.userData.mt='ap:'+m}
 for(const q of P.hands.isSkinnedMesh?[P.hands]:P.hands.children)if((q.userData.mt0||q.userData.mt)==='skin'){q.userData.mt0='skin';q.userData.mt='ap:skin'}
 const take=(n,mt)=>{let s=null;hair.scene.traverse(q=>{if(q.isSkinnedMesh&&(q.name===n||q.parent.name===n))s=q});if(!s)return null;const B={};o.m.traverse(b=>{if(b.isBone)B[b.name]=b});const k=new T.SkinnedMesh(s.geometry,s.material);k.bind(new T.Skeleton(s.skeleton.bones.map(b=>B[b.name]),s.skeleton.boneInverses),s.bindMatrix);k.frustumCulled=false;k.castShadow=mt==='hair';k.receiveShadow=true;k.userData.mt='ap:'+mt;k.userData.lkx=1;return k};
 // 눈썹: 고른 모양을 얼굴 변형에 맞춰 옮김
 if(ap.br>=0&&hair){const k=take('P_b'+ap.br,'brow');if(k){const sk=o.lk0.head.find(q=>q.userData.mt0==='skin'),old=o.lk0.head.find(q=>q.userData.mt0==='brow');if(old)old.userData.mt='ap:none';if(L.length&&face){const E=lkS_(k),F=lkS_(sk),sp=o.lk0.geo.get(sk).attributes.position,N=sp.count,W=new Float32Array(N*3);for(let i=0;i<N;i++){W[i*3]=sp.getX(i)*F[0]+F[12];W[i*3+1]=sp.getY(i)*F[5]+F[13];W[i*3+2]=sp.getZ(i)*F[10]+F[14]}const dl=new Float32Array(N*3);D('skin',dl,1);k.geometry=lkGeo(k.geometry,E[0],(a,s)=>{for(let i=0;i<a.length;i+=3){const x=a[i]*E[0]+E[12],y=a[i+1]*E[5]+E[13],z=a[i+2]*E[10]+E[14];let b=0,bd=9;for(let j=0;j<N*3;j+=3){const e=(W[j]-x)**2+(W[j+1]-y)**2+(W[j+2]-z)**2;if(e<bd)bd=e,b=j}for(let c=0;c<3;c++)a[i+c]+=dl[b+c]*s}})}P.head.add(k)}}
 // 머리
 let hg=P.hair;if(hg.isSkinnedMesh&&!hg.userData.lkw){const g=new T.Group();g.name=hg.name;hg.parent.add(g);g.add(hg);hg.userData.lkw=1;P.hair=hg=g}
 for(const q of[...hg.children])if(q.userData.lkx)hg.remove(q);
 for(const q of o.lk0.hair){const m=q.userData.mt0||(q.userData.mt0=q.userData.mt);q.visible=true;q.userData.mt=m==='hair'?(ap.hs===-1?'ap:hair0':'ap:none'):m==='knot'?(ap.kn&&ap.hs!==10?'ap:knot':'ap:none'):ap.kn&&ap.hs!==10?m:'ap:none'}
 if(ap.hs>=0&&ap.hs<10&&hair){const k=take('P_h'+ap.hs,'hair');if(k)hg.add(k)}
 // 체형: 뼈의 굵기만 바꾸고 이어지는 뼈에서 되돌림
 const B=o.bones,b=ap.b/10,wd=ap.w/10,own={hips:1+.1*b,spine001:1+.13*b,spine002:1+.12*b,spine003:1+.1*b+.05*wd,neck:1+.12*b,head:1};for(const s of'LR'){own['shoulder'+s]=1;own['upper_arm'+s]=1+.17*b+.05*wd;own['forearm'+s]=1+.13*b;own['hand'+s]=1;own['thigh'+s]=1+.15*b;own['shin'+s]=1+.12*b;own['foot'+s]=1}
 const par={spine001:'hips',spine002:'spine001',spine003:'spine002',neck:'spine003',head:'neck'};for(const s of'LR'){par['shoulder'+s]='spine003';par['upper_arm'+s]='shoulder'+s;par['forearm'+s]='upper_arm'+s;par['hand'+s]='forearm'+s;par['thigh'+s]='hips';par['shin'+s]='thigh'+s;par['foot'+s]='shin'+s}
 const R=o.rest,rs=(q,v,p)=>{if(R){const e=R.find(x=>x[0]===q);if(e){e[3].copy(v);if(p)e[1].copy(p)}}};
 for(const k in own){const q=B[k];if(!q)continue;const s=own[k]/(par[k]?own[par[k]]:1);if(/shoulder/.test(k)){const u=Math.pow(s,.6);q.scale.set(u,u,u)}else q.scale.set(s,1,s);rs(q,q.scale)}
 for(const s of'LR'){const q=B['upper_arm'+s];if(q){q.userData.p0=q.userData.p0||q.position.clone();q.position.copy(q.userData.p0).multiplyScalar(1+.2*wd+.08*b);rs(q,q.scale,q.position)}}
 o.ht=1+ap.h*.0085;o.g.scale.setScalar(o.ht)}
/* 화면에서 값을 바꿀 때: 같은 인물에 다시 입힘 */
async function lkUpdate(o,ap){const id=o.lkId=(o.lkId||0)+1,r=await lkLoad(ap);if(o.lkId!==id)return;const k0=o.lk;lkApply(o,ap,r);if(k0!==undefined&&k0!==o.lk)for(const k in MG)if(k.includes('|'+k0+'|'))delete MG[k];if(o.cloth){CAPES.delete(o.cloth);o.g.remove(o.cloth.m);o.cloth.g.dispose();o.cloth=null}dress(o,o.opt.eq)}
{const m0=mat;mat=(m,n,f,rar,mob)=>{if(m[0]!=='a'||m[1]!=='p'||m[2]!==':')return m0(m,n,f,rar,mob);const k=m.slice(3);return lkMat.cur?k==='none'?lkNone:k==='hair0'?lkHair0(n,f):lkMat(k,lkMat.cur,f):m0(k==='hair0'?'hair':k,n,f,rar,mob)};
 const d0=dress;dress=(o,e)=>{lkMat.cur=o.ap||null;try{d0(o,e)}finally{lkMat.cur=null}}}
const lkNone=new T.MeshBasicMaterial({visible:false});lkNone.name='none';
const lkHair0=(n,f)=>{const ap=lkMat.cur,k='h0'+n+f+ap.hc;if(LKM_[k])return LKM_[k];const r=mat('hair',n,f,0,0).clone();r.onBeforeCompile=q=>{q.uniforms.hc0={value:HEXC(LKHC[ap.hc][1])};q.fragmentShader='uniform vec3 hc0;\n'+q.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float l=dot(texture2D(map,vUv).rgb,vec3(.3,.55,.15));diffuseColor.rgb=hc0*(.35+l*3.4);}')};r.color.set(0xffffff);r.customProgramCacheKey=()=>'lkh0';return LKM_[k]=r};
