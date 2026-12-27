/* 검격: 붓으로 그은 듯한 검기, 베인 자국, 연격 열기, 칼 소리
   검기는 전부 한 번에(인스턴스 1회), 자국도 한 번에 그림. 매 순간 새로 만드는 물체 없음 */
{const CALM=matchMedia('(prefers-reduced-motion: reduce)').matches,AN=40,MN=72,V3=()=>new T.Vector3(),TL=new T.TextureLoader(),
 tx=(f,w)=>{const t=TL.load(f,q=>{try{R.initTexture(q)}catch{}});t.wrapS=w?T.RepeatWrapping:T.ClampToEdgeWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t},
 srgb=h=>new T.Color(h).convertLinearToSRGB(),pool=(n,w,geo,names)=>{const a=names.map(k=>{const q=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);geo.setAttribute(k,q);return q});return a};
 /* ── 검기 ── */
 const aG=new T.InstancedBufferGeometry();{const N=40,M=2,p=[],ix=[];for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){p.push(i/N,j/M,0);if(i<N&&j<M){const k=i*(M+1)+j;ix.push(k,k+1,k+M+1,k+1,k+M+2,k+M+1,k,k+M+1,k+1,k+1,k+M+1,k+M+2)}}aG.setAttribute('position',new T.Float32BufferAttribute(p,3));aG.setIndex(ix);aG.instanceCount=0}
 const aA=pool(AN,4,aG,['iC','iX','iZ','iK','c1','c2','c3']),arcT=tx('bl_arc.webp',1);
 const aM=new T.ShaderMaterial({...PREM,side:T.FrontSide,uniforms:{m:{value:arcT},bl:BLM},vertexShader:`attribute vec4 iC,iX,iZ,iK,c1,c2,c3;varying vec2 u;varying vec4 K,A,B,C;void main(){u=position.xy;K=iK;A=c1;B=c2;C=c3;float a=mix(iX.w,iZ.w,u.x),h=.72*iK.z,r=1.-h*(1.-u.y);vec3 n=cross(iZ.xyz,iX.xyz),p=iC.xyz+(iX.xyz*sin(a)*r+iZ.xyz*cos(a)*r+n*(1.-u.y)*h*.16)*iC.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec2 u;varying vec4 K,A,B,C;uniform sampler2D m;uniform float bl;float T4(float b,vec2 p){return texture2D(m,vec2(p.x,(3.-b+clamp(fract(p.y),.03,.97))*.25)).r;}
void main(){float k=K.x,sd=K.y,ht=B.w;float h=1.-pow(1.-min(1.,k*2.3),2.4),tl=pow(max(0.,k*1.25-.1),1.5);h=h*1.02;if(u.x>h||u.x<tl)discard;float s=(u.x-tl)/max(.001,h-tl);
 float w=pow(max(0.,sin(3.1416*pow(s,1.3))),1.05)*(1.-.35*k)+.012;float d=1.-u.y,x=d/w;
 float b=T4(1.,vec2(u.x*1.1+sd,d*.95+sd)),st=T4(0.,vec2(u.x*1.3-k*.9+sd,d*1.05+sd*3.)),ln=T4(3.,vec2(u.x*1.5-k*1.5+sd,d*1.3+sd*5.)),cl=T4(2.,vec2(u.x*1.5+sd*7.,d*.8+sd));
 x+=(b-.5)*.62*smoothstep(.12,.8,x);if(x>1.)discard;
 float er=smoothstep(.36,1.,k)*1.35-s*.42;float ds=smoothstep(er-.06,er+.16,cl*.8+b*.2);
 float core=(exp(-pow((d-.03-.05*w)/(.018+.05*w),2.))+.5*exp(-pow((d-.36*w)/(.012+.03*w),2.))*b)*smoothstep(.02,.4,s)*(1.-smoothstep(.5,1.,k))*(.7+.45*ht);
 float hd=exp(-pow((.9-s)/.09,2.))*exp(-pow(d/.22,2.))*(1.-smoothstep(.3,.6,k));
 float bd=pow(1.-x,.8)*(.42+.95*st*(.5+.5*s))+ln*.55*(1.-x)*(.6+ht);
 float ink=smoothstep(.42,.8,x)*(1.-smoothstep(.93,1.,x))*(.35+.65*b)*(.45+.55*s);
 float al=clamp(bd*1.75,0.,1.)*(.3+.7*smoothstep(0.,.75,s));vec3 c=mix(B.rgb,A.rgb,smoothstep(.04,.5,bd));c=mix(c,C.rgb,smoothstep(.1,.0,abs(d-.1*w-.05))*.6*smoothstep(.2,.7,s));vec3 wh=mix(A.rgb,vec3(1.),.72);c=mix(c,wh,clamp(smoothstep(.85,1.5,bd)*.5+core+hd,0.,1.)*.92);
 al=max(al,clamp(core*1.1+hd,0.,1.));float ia=ink*.8*(1.-al);
 al*=ds*A.w;ia*=ds*A.w;if(al+ia<.006)discard;if(bl>.5){gl_FragColor=vec4(c*al*(.4+.25*ht+.5*core),al);return;}
 gl_FragColor=vec4(c*al+B.rgb*.12*ia,al*.86+ia);}`});
 const aO=new T.Mesh(aG,aM);aO.frustumCulled=false;aO.renderOrder=7;aO.layers.enable(1);sc.add(aO);
 const L=Array.from({length:AN},()=>({on:0,t:0,d:.3,ex:0,r:1,c:V3(),x:V3(),z:V3(),a0:0,a1:0,sd:0,w:.6,op:1,ht:0,c1:new T.Color(),c2:new T.Color(),c3:new T.Color(),f:0}));let li_=0;
 const _E=new T.Euler(0,0,0,'YXZ'),_M=new T.Matrix4(),_n=V3(),_v=V3(),_p=V3(),_q=V3(),_x=V3(),_y=V3();
 // 옆에서 보면 선이 되어 버리므로, 카메라에 넓은 면이 보일 만큼만 기울임
 const orient=(o,x,y,z,yaw_,tl,ro,mn)=>{_v.set(cam.position.x-x,cam.position.y-y,cam.position.z-z).normalize();let best=-1,br=ro;for(let i=0;i<9;i++){const q=ro+(i?((i%2?1:-1)*Math.ceil(i/2)*.17):0);_E.set(tl,yaw_,q);_M.makeRotationFromEuler(_E);const e=_M.elements,d=Math.abs(e[4]*_v.x+e[5]*_v.y+e[6]*_v.z);if(d>best+.02){best=d;br=q}if(d>=mn){br=q;break}}_E.set(tl,yaw_,br);_M.makeRotationFromEuler(_E);const e=_M.elements;o.x.set(e[0],e[1],e[2]);o.z.set(e[8],e[9],e[10])};
 const arc=(x,y,z,r,yaw_,tl,ro,a0,a1,d,w,op,c1,c2,c3,ht,dl=0,mn=.42)=>{const o=L[li_=(li_+1)%AN];orient(o,x,y,z,yaw_,tl,ro,mn);o.on=1;o.t=-dl;o.d=d;o.r=r;o.c.set(x,y,z);o.a0=a0;o.a1=a1;o.w=w;o.op=op;o.ht=ht;o.sd=Math.random();o.c1.copy(c1);o.c2.copy(c2);o.c3.copy(c3);return o};
 /* ── 자국: 0 벤 금 1 별빛 2 먹물 3 고리 4 땅 갈라짐 5 불티 줄기 6 갈라진 금 7 별빛2 ── */
 const mG=new T.InstancedBufferGeometry();mG.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));mG.setIndex([0,1,2,0,2,3,0,2,1,0,3,2]);mG.instanceCount=0;
 const mA=pool(MN,4,mG,['iP','iX','iY','c1','c2']),mM=new T.ShaderMaterial({...PREM,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8,uniforms:{m:{value:tx('bl_mark.webp')},n:{value:arcT},bl:BLM},vertexShader:`attribute vec4 iP,iX,iY,c1,c2;varying vec2 q;varying vec4 A,B;varying vec3 Z;void main(){q=position.xy;A=c1;B=c2;float k=iX.w,ty=mod(iP.w,10.);Z=vec3(k,iY.w,ty);vec2 s=vec2(1.);
  if(ty<.5||ty==6.){float e=1.-pow(1.-min(1.,k*4.),3.);s=vec2(.25+.75*e+.25*k,(1.-smoothstep(.25,1.,k)*.9)*(.6+.6*e));}else if(ty==3.){s=vec2(.12+.88*(1.-pow(1.-k,3.)));}else if(ty==1.||ty==7.){s=vec2((.45+.75*(1.-pow(1.-min(1.,k*3.),3.)))*(1.-.35*smoothstep(.4,1.,k)));}else if(ty==2.||ty==5.){float e=1.-pow(1.-min(1.,k*1.6),3.);s=vec2(.35+.75*e,.45+.6*e);}
  vec3 o=iX.xyz*position.x*s.x+iY.xyz*position.y*s.y;if(ty==2.||ty==5.)o+=iX.xyz*s.x*.8;gl_Position=projectionMatrix*viewMatrix*vec4(iP.xyz+o,1.);}`,
  fragmentShader:`varying vec2 q;varying vec4 A,B;varying vec3 Z;uniform sampler2D m,n;uniform float bl;void main(){float k=Z.x,ty=Z.z;vec2 p=q*.5+.5;float v=texture2D(m,(vec2(mod(ty,4.),ty<3.5?1.:0.)+p)*vec2(.25,.5)).r;float nz=texture2D(n,vec2(p.x*.7+Z.y,(1.+clamp(p.y*.6+.2,.05,.95))*.25)).r;
  float er=ty==4.?smoothstep(.45,1.,k):smoothstep(.3,1.,k);v*=ty==4.?1.-er:smoothstep(er*1.15-.2,er*1.15,nz+.02);float hot=ty==4.?1.-smoothstep(.05,.5,k):1.;float a=smoothstep(.03,.34,v);float g=smoothstep(.3,.62,v),w=smoothstep(.62,.92,v);
  vec3 c=mix(B.rgb,A.rgb,g*hot);c=mix(c,mix(A.rgb,vec3(1.),.82),w*hot);if(ty==4.)c=mix(vec3(.03,.024,.022),c,clamp(g*hot*1.2,0.,1.));if(ty==2.){c=mix(B.rgb*.55,A.rgb,smoothstep(.5,.85,v)*.7);}
  float lum=ty==4.?g*hot:ty==2.?.25:max(g,.2);a*=A.w;if(ty==3.)a*=1.-k*k;if(a<.006)discard;if(bl>.5){gl_FragColor=vec4(c*a*lum*.62,a*lum);return;}gl_FragColor=vec4(c*a,a*(ty==4.||ty==2.?1.:1.-.3*g));}`});
 const mO=new T.Mesh(mG,mM);mO.frustumCulled=false;mO.renderOrder=7;mO.layers.enable(1);sc.add(mO);
 const G=Array.from({length:MN},()=>({on:0,t:0,d:.2,p:V3(),x:V3(),y:V3(),ty:0,sd:0,op:1,c1:new T.Color(),c2:new T.Color()}));let gi=0;
 const mark=(ty,d,op,c1,c2,dl=0)=>{const o=G[gi=(gi+1)%MN];o.on=1;o.t=-dl;o.d=d;o.ty=ty;o.op=op;o.sd=Math.random();o.c1.copy(c1);o.c2.copy(c2);return o};
 // 화면을 보는 자국: 방향 벡터를 화면에 눕혀 그 방향으로 길게
 const bill=(ty,x,y,z,D,ro,l,h,d,op,c1,c2,near=.45,dl=0)=>{const o=mark(ty,d,op,c1,c2,dl);_v.set(cam.position.x-x,cam.position.y-y,cam.position.z-z).normalize();o.p.set(x,y,z).addScaledVector(_v,near);_x.copy(D).addScaledVector(_v,-D.dot(_v));if(_x.lengthSq()<.02)_x.set(-_v.z,.3,_v.x);_x.normalize();_y.crossVectors(_v,_x);const c=Math.cos(ro),s=Math.sin(ro);o.x.copy(_x).multiplyScalar(c).addScaledVector(_y,s);o.y.crossVectors(_v,o.x).multiplyScalar(h);o.x.multiplyScalar(l);return o};
 const flat_=(ty,x,z,r,d,op,c1,c2,dl=0)=>{const o=mark(ty,d,op,c1,c2,dl),e=.6,a=Math.random()*TAU,y=hgt(x,z),nx=(hgt(x-e,z)-hgt(x+e,z))/(2*e),nz=(hgt(x,z-e)-hgt(x,z+e))/(2*e);_n.set(nx,1,nz).normalize();o.p.set(x,y+.13,z);_x.set(Math.cos(a),0,Math.sin(a));_y.crossVectors(_n,_x).normalize();_x.crossVectors(_y,_n);o.x.copy(_x).multiplyScalar(r);o.y.copy(_y).multiplyScalar(r);return o};
 /* ── 색: 나라의 빛 + 무기 등급의 빛 ── */
 const NP={k:[0x3a9dff,0x0a2390,0xd8f0ff],c:[0xff9418,0xa80c06,0xffdc78],j:[0xa458ff,0x34088c,0xff8ad0]},WH=srgb(0xffffff),INK=new T.Color(.03,.022,.04),GOLD=srgb(0xffb83a),GD=srgb(0xb02404),pal={k:'',b:new T.Color(),d:new T.Color(),r:new T.Color(),g:0,e:0,p:0,n:'k',hx:0,hr:0};
 const PALS=()=>{const n=NP[S.nat]?S.nat:'k',w=S.eq.w,g=w?w.r:0,e=w?w.e||0:0,k=n+g+'_'+e;if(pal.k!==k){pal.k=k;pal.n=n;pal.g=g;pal.e=e;pal.p=Math.min(1,g*.17+e*.025);const q=NP[n],R_=srgb(RARC[g]);pal.b.copy(srgb(q[0]));if(g>1)pal.b.lerp(R_,.3);pal.d.copy(srgb(q[1]));if(g>1)pal.d.lerp(R_,.1);pal.r.copy(g>1?R_:srgb(q[2]));pal.hx=q[0];pal.hr=g>1?RARC[g]:q[2]}return pal};
 // 아무 색이나 짝색과 함께 (기술에서 부르는 검기)
 const CC={},any=c=>{c=typeof c==='number'?c:_c.set(c).getHex();if(CC[c])return CC[c];const q=new T.Color(c),h={};q.getHSL(h);const w=h.s<.12;return CC[c]=[w?srgb(0xbfe0ff):srgb(c),w?srgb(0x24408c):dual(c).convertLinearToSRGB(),w?WH:srgb(c).lerp(WH,.55)]};
 /* ── 연격 열기 0~1 ── */
 const H={v:0,t:-9,n:0};const heat_=a=>{H.v=Math.min(1,H.v+a);H.t=now};
 /* ── 칼 소리 ── */
 const SX={"w":[[0.5,0.235],[0.8049,0.216],[1.0905,0.245],[1.4051,0.216],[1.6912,0.215]],"W":[[1.9762,0.418],[2.4641,0.44]],"c":[[2.9742,0.202],[3.2462,0.202],[3.5182,0.202],[3.7902,0.202],[4.0622,0.202],[4.3343,0.202]],"s":[[4.6063,0.55],[5.2263,0.55]],"C":[[5.8463,0.474],[6.3903,0.474],[6.9344,0.474]],"K":[[7.4784,0.522],[8.0704,0.522],[8.6624,0.522]],"e":[[9.2544,0.12],[9.4444,0.12],[9.6345,0.12]]};
 let B=null,bO=0,bp=0,vN=0,vT=-1,vC=0;const lst={},ld=async()=>{if(bp||!AC||!SB)return;bp=1;try{const b=await AC.decodeAudioData(await(await FGET('blade.mp3')).arrayBuffer()),d=b.getChannelData(0),sr=b.sampleRate;let i=0;for(;i<sr*.48;i++)if(Math.abs(d[i])>.35)break;bO=i<sr*.47?i/sr-.1:0;B=b}catch(e){bp=0;ld.f=(ld.f||0)+1}};
 const ply=(n,v,r=1,m,at=0,pri=0)=>{if(!B||mute||vN>(pri?15:10))return;v*=VOL.s;let pan=0;if(m){const dx=m.x-P.x,dz=m.z-P.z,d=Math.hypot(dx,dz);v/=1+(d/13)**2;pan=clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/11,-.6,.6)}if(v<.02)return;const l=SX[n];let k=Math.floor(Math.random()*l.length);if(k===lst[n])k=(k+1)%l.length;lst[n]=k;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=B;s.playbackRate.value=r*(1+.08*(Math.random()-.5));g.gain.value=v;s.connect(g);if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;g.connect(p).connect(sBus)}else g.connect(sBus);vN++;s.onended=()=>{vN--;g.disconnect()};s.start(AC.currentTime+at,Math.max(0,l[k][0]+bO),l[k][1])};
 const mine=()=>S&&S.cls===0&&B&&!mute;let klT=0,klN=0;
 {const s0=SFX.swing,h0=SFX.hit,k0=SFX.kill;
  // 적과 다른 사람의 칼질은 1보다 작게 부르므로 그대로 둠
  SFX.swing=(h=1,u)=>{if(u||!mine()||h<1)return s0(h,u);const t=AC.currentTime;if(t-(lst.wt||0)<.045)return;lst.wt=t;const p=1+.1*H.v;if(h>1.4){ply('W',.9,(1.12-Math.min(.22,(h-1.4)*.12))*p,0,0,1);return}ply('w',.72+.12*H.v,(.9+h*.1)*p);if(H.v>.3)ply('e',.22*H.v,1.05+.1*H.v,0,.055)};
  SFX.hit=(cr,big,m,o={})=>{if(!mine())return h0(cr,big,m,o);const t=AC.currentTime;if(o.tick){if(t-(lst.tk||0)>.08){lst.tk=t;ply('c',.3,1.15,m)}return}if(t-vT>.045){vT=t;vC=0}const i=vC++;if(i>2)return;const p=1+.13*H.v;
   if(cr){if(!i){ply('C',1.04,.98+.08*H.v,m,0,1);duck(.34,.16)}else ply('c',.6,p,m,.012*i)}else ply('c',(big?1:.88)*(i?.55:1),p*(big?.9:1),m,.014*i);if(!i&&H.v>.15)ply('e',.1+.34*H.v,1+.14*H.v,m,.006);if(m&&m.boss)smp('hb',{x:m.x,z:m.z,v:.6,gap:.07});if(m&&!m.boss&&m.hp>0&&Math.random()<.22)smp('eh',{x:m.x,z:m.z,v:.42,r:m.kind>1?.82:1.05,gap:.3})};
  SFX.kill=(n,m)=>{if(!mine())return k0(n,m);const t=AC.currentTime;klN=t-klT<.22?klN+1:1;klT=t;if(klN<=2)ply('K',klN>1?.6:1,(m&&m.kind>1?.93:1)*(1+Math.min(.14,n*.012)),m,klN>1?.03:0,1);if(klN===3){ply('s',.8,1.06,0,.03,1);duck(.35,.3)}const p=m?{x:m.x,z:m.z}:{};smp('ed',{...p,v:.45,gap:.1,r:m&&m.kind>1?.85:1.05});if(n%5===0){smp('bm',{...p,v:.55,r:1.1});duck(.4,.3)}}}
 /* ── 화면 가장자리 먹 붓자국 ── */
 let ik=null,ikT=-9;const ink=(a,ms=230)=>{if(CALM||now-ikT<.3&&a<.9)return;ikT=now;if(!ik){ik=document.createElement('div');ik.id='blk';ik.setAttribute('aria-hidden','true');ik.style.cssText='position:fixed;inset:-3%;pointer-events:none;opacity:0;z-index:1;background:url(bl_ink.webp) center/100% 100% no-repeat;will-change:opacity,transform';document.body.appendChild(ik)}ik.animate&&ik.animate([{opacity:a,transform:`scale(1.12) rotate(${Math.random()<.5?0:180}deg)`},{opacity:a*.85,offset:.3},{opacity:0,transform:'scale(1)'}],{duration:ms,easing:'ease-out'})};
 /* ── 잔상: 직전 자세를 얼려 나라의 빛으로 테두리만 남김 ── */
 const gM=[0,1].map(()=>new T.ShaderMaterial({...PREM,side:T.FrontSide,uniforms:{c:{value:new T.Color()},o:{value:0},n:{value:arcT}},vertexShader:`varying float f;varying vec3 w;
#include <common>
#include <skinning_pars_vertex>
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 v=viewMatrix*vec4(transformed,1.);vec3 N=normalize((viewMatrix*vec4(objectNormal,0.)).xyz);f=1.-abs(dot(N,normalize(-v.xyz)));w=transformed;gl_Position=projectionMatrix*v;}`,fragmentShader:`varying float f;varying vec3 w;uniform vec3 c;uniform float o;uniform sampler2D n;void main(){float z=texture2D(n,vec2(w.x*.3+w.z*.3,(1.+clamp(fract(w.y*.9),.04,.96))*.25)).r;float a=(.14+.86*pow(f,1.5))*o*smoothstep(1.-o*1.5,1.2-o*1.5,z+.25);if(a<.01)discard;gl_FragColor=vec4(c*a,a*.45);}`})),
 gB=[0,1].map(i=>({t:9,d:.3,m:[],s:new Map()}));let gb=0;
 const frz=(b,src)=>{let k=b.s.get(src);if(!k){if(b.s.size>4)b.s.clear();k=new T.Skeleton(src.bones,src.boneInverses);k.update=()=>{};k.computeBoneTexture();b.s.set(src,k)}k.boneMatrices.set(src.boneMatrices);k.boneTexture.needsUpdate=true;return k};
 const shade=(d=.28,op=.8)=>{const o=P.m;if(!o||!o.mg||Q<.4||CALM||P.mt)return;const b=gB[gb^=1];if(b.src!==o.mg){b.src=o.mg;b.l=[...o.mg].sort((a,c)=>c.geometry.attributes.position.count-a.geometry.attributes.position.count).slice(0,3)}for(let i=0;i<3;i++){const q=b.l[i];let m=b.m[i];if(!q||!q.skeleton.boneMatrices){if(m)m.visible=false;continue}if(!m){m=b.m[i]=new T.SkinnedMesh(q.geometry,gM[gB.indexOf(b)]);m.bindMode='detached';m.frustumCulled=false;m.renderOrder=5;m.matrixAutoUpdate=false;sc.add(m)}m.geometry=q.geometry;m.bindMatrix.copy(q.bindMatrix);m.bindMatrixInverse.identity();m.skeleton=frz(b,q.skeleton);m.visible=true}b.t=0;b.d=d;b.op=op;const u=gM[gB.indexOf(b)].uniforms;u.c.value.copy(PALS().b).lerp(pal.r,.35)};
 /* ── 베는 몸짓: 같은 동작이라도 1타는 오른쪽→왼쪽, 2타는 왼쪽→오른쪽, 3타는 뛰어올라 내려찍음 ── */
 const BP={k:0,t:9,d:.4,l:0},SB3=['spine001','spine002','spine003'],es=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 {const c0=charAt;charAt=(o,x,z,r,sp,dt)=>{c0(o,x,z,r,sp,dt);if(o!==P.m||BP.t>=BP.d||o.dead||P.mt)return;BP.t+=dt;const t=BP.t,u=Math.min(1,t/BP.d),bk=1-es((u-.55)/.45);let y=0;if(BP.k===1)y=(t<.05?-.5*es(t/.05):-.5+1.05*es((t-.05)/.12))*bk;else if(BP.k===2)y=(t<.05?.95*es(t/.05):.95-1.6*es((t-.05)/.13))*bk;if(y)for(const n of SB3){const b=o.bones[n];b&&b.rotateY(y/3)}if(BP.l>0){const e=Math.sin(Math.PI*Math.min(1,t/.34))*BP.l;o.g.position.x+=Math.sin(r)*e;o.g.position.z+=Math.cos(r)*e}}}
 /* ── 기본 공격 ── */
 const LB={t:-9,cb:0,yaw:0,ro:0,dir:1,tg:V3()};let sw=null;
 const petal_=(x,y,z,s,c,n)=>{const q=PALS();for(let i=0;i<n*Q;i++){const a=rnd(-1.3,1.3),e=rnd(1.4,2.5),X=s*Math.cos(a)+c*Math.sin(a),Z=c*Math.cos(a)-s*Math.sin(a);if(q.n==='j')part(x+X*e,y+rnd(-.5,.6),z+Z*e,X*rnd(1,3)+Z*2,rnd(.4,1.8),Z*rnd(1,3)-X*2,rnd(.6,1.1),rnd(.09,.16),i%3?0xff8ccc:0xc79bff,1.2,1.4,7);else if(q.n==='c')part(x+X*e,y+rnd(-.5,.6),z+Z*e,X*rnd(1,4),rnd(1,3),Z*rnd(1,4),rnd(.35,.7),rnd(.05,.1),i%2?0xff9020:0xff4a10,-1,1.5,0);else part(x+X*e,y+rnd(-.5,.6),z+Z*e,X*rnd(1,4),rnd(.2,1.6),Z*rnd(1,4),rnd(.35,.7),rnd(.05,.09),i%3?0x8fd0ff:0xe8f8ff,.6,1.5,i%2?4:0)}};
 const blade=cb=>{const q=PALS(),yw=fR(),s=Math.sin(yw),c=Math.cos(yw),y=hgt(P.x,P.z)+(P.rfy||0)*.8,h=H.v,pw=q.p,x=P.x+s*.25,z=P.z+c*.25,ht=.25+.45*pw+.3*h,big=1+.1*pw+.08*h;let ro,dir,tl=.06;
  if(cb===1){ro=-.52;dir=1}else if(cb===2){ro=.3;dir=-1}else{ro=-1.2;dir=1}if(P.mt&&P.hs&&cb<3){ro=cb===2?1.02:-1.02}LB.t=now;LB.cb=cb;LB.yaw=yw;LB.ro=ro;LB.dir=dir;
  let o;if(cb<3){const y1=y+1.12;o=arc(x,y1,z,2.42*big,yw,tl,ro,-1.95*dir,1.8*dir,.32,1,1,q.b,q.d,q.r,ht);arc(x,y1-.05,z,2.05*big,yw+.1*dir,tl,ro+.1*dir,-1.7*dir,1.45*dir,.36,.62,.6+.2*pw,q.b,q.d,q.r,ht,.035);if(q.g>1||h>.35)arc(x,y1+.05,z,2.74*big,yw,tl,ro-.06*dir,-1.3*dir,1.95*dir,.26,.26,.6+.4*h,q.r,q.d,q.r,ht,.02);if(q.g>3||h>.7)arc(x,y1,z,1.6*big,yw,tl+.25,-ro*.7,1.8*dir,-1.6*dir,.3,.4,.6,q.r,q.d,q.b,ht,.05);if(h>.45)shade(.22,.55+.2*h)}
  else{const y1=y+1.35;o=arc(x,y1,z,3*big,yw,0,ro,-2.5,1.25,.38,1.05,1,q.b,q.d,q.r,ht+.15,0,.5);arc(x,y1,z,2.55*big,yw,0,ro+.12,-2.2,1.05,.4,.55,.6,q.r,q.d,q.b,ht,.035,.5);if(q.g>2||h>.5)arc(x,y1,z,3.4*big,yw,0,ro-.1,-1.9,1.35,.3,.24,.7,q.r,q.d,q.r,ht,.02,.5)}
  if(cb===3)shade(.36,.95);LB.tg.copy(o.x).multiplyScalar(dir);if(cb===3)LB.tg.set(c*.3,-1,-s*.3).normalize()
  if(q.g>1||h>.4||cb===3)petal_(x,y+1.1,z,s,c,(cb===3?7:3)+q.g*1.5+h*4)};
 const slam=()=>{const q=PALS(),yw=LB.yaw,s=Math.sin(yw),c=Math.cos(yw),X=P.x+s*1.75,Z=P.z+c*1.75,y=hgt(X,Z),h=H.v,k=1+.12*q.p+.12*h;
  arc(X,y+1,Z,2.5*k,yw,.1,.42,1.9,-1.9,.3,.6,.9,q.b,q.d,q.r,.5+.4*h,.02);
  flat_(4,X,Z,1.9*k,1.5,1,q.b,INK);flat_(3,X,Z,3.2*k,.34,.9,q.b,q.d);if(q.g>2||h>.6)flat_(3,X,Z,4.4*k,.42,.6,q.r,q.d,.05);
  for(let i=0;i<12*Q;i++){const a=rnd(TAU),v=rnd(2,5);part(X+Math.cos(a)*.5,y+.15,Z+Math.sin(a)*.5,Math.cos(a)*v,rnd(3,7.5),Math.sin(a)*v,rnd(.4,.75),rnd(.06,.15),i%3?0x5a4c3e:0x8c7a64,16,.4,4)}dust(X,Z,1.5,9);
  if(B){ply('s',.78+.14*h,1+.05*h,0,0,1)}if(!CALM){shake=Math.max(shake,.24+.08*h);CK.y-=.09;fovk=Math.max(fovk,.7)}vib(18)};
 {const a0=attack;attack=()=>{if(!S||S.cls!==0)return a0();const n=fx.length,r=a0();if(!r)return r;sw0=1;const cb=P.cb,o=P.m;for(let i=n;i<fx.length;i++){const f=fx[i];if(f&&!f.m&&f.dur===.16)f.dur=cb===3?.2:.15}
   sw={cb,t:now+(cb===3?.1:.075),x:cb===3?now+.2:0};if(o&&!P.mt){BP.k=cb;BP.t=0;BP.d=cb===3?.4:.36;BP.l=tgt&&!CALM?clamp(td(tgt)-1.1,0,.45):0;if(cb===1)strike(o,'sword',1.25,.3);else if(cb===2)strike(o,'sword',.35,.425,.34);else{strike(o,'sword',1.22,.17);o.mv={t:0,d:.25,h:.62}}if(o.trail)o.trail.on=0}if(cb===3&&B)ply('W',.8,1.12+.08*H.v,0,0,1);return r}}
 // 기존 검기 부름을 모두 새 검기로
 {slash=(x,y,z,r,rot,tilt,c,d=.26,roll=0)=>{const me=S&&S.cls===0&&x===P.x&&z===P.z;if(me&&sw0>0&&(r===2.3||r===3.1)){sw0--;eat=r===3.1?1:0;return}const[b,k,w]=any(c);if(me&&r===2.9&&now-LB.t<.3){arc(x,y,z,2.62,LB.yaw,.06,LB.ro,-1.6*LB.dir,1.9*LB.dir,.3,.3,.85,b,k,w,.6,.01);return}
   const dir=Math.abs(roll)<.25?1:roll>0?-1:1,ht=S&&S.cls===0?.3+.4*PALS().p+.3*H.v:.35;arc(x,y,z,r*1.04,rot,tilt,roll,-1.95*dir,1.95*dir,d*1.45,.74,1,b,k,w,ht,0,.34);if(r<9)arc(x,y+.05,z,r*.84,rot+.12*dir,tilt,roll+.1*dir,-1.7*dir,1.6*dir,d*1.6,.46,.5,b,k,w,ht,.03,.34);
   for(let i=0;i<4*Q;i++){const a=rot+rnd(-1.5,1.7),s=Math.sin(a),k=Math.cos(a);part(x+s*r*.92,y+rnd(-.1,.1)-s*Math.sin(roll)*r*.9,z+k*r*.92,(k*7+s*2)*dir,rnd(-.5,2),(-s*7+k*2)*dir,rnd(.18,.36),rnd(.07,.12),c,3,2,1)}}}
 let sw0=0,eat=0,inD=0;{const p0=part,d0=deal,e0=eff;part=(x,y,z,a,b,c,l,s,k,g,d,ty)=>p0(x,y,z,a,b,c,l,inD&&(ty===5||ty===6)&&s>1.9?s*.5:s,k,g,d,ty);deal=(m,u,o)=>{if(!S||S.cls!==0||inD)return d0(m,u,o);inD=1;try{return d0(m,u,o)}finally{inD=0}};eff=(g,m,d,u,p)=>{if(eat&&m.userData.pk==='sring'){eat=0;const q=PALS();m.uniforms.c1.value.copy(q.b);m.uniforms.c2.value.copy(q.d);m.uniforms.op.value=.55}return e0(g,m,d,u,p)}}
 /* ── 맞는 순간 ── */
 const FL=FBW.clone();FL.opacity=.5;let hN=0,hF=-1,crT=-9,mkT=-9,mkN=0;
 {const i0=impact;impact=(m,y,d,cr,mul,o)=>{if(!S||S.cls!==0||o.tick)return i0(m,y,d,cr,mul,o);if(hF!==now){hF=now;hN=0}const i=hN++,big=cr||mul>2,q=PALS(),a=Math.atan2(m.x-P.x,m.z-P.z),s=Math.sin(a),c=Math.cos(a),e=m.boss?m.scale*.4:.18,x=m.x-s*e,z=m.z-c*e,h=H.v,dead=m.hp-d<=0&&!m.boss&&!m.peer,sz=m.boss?1.5:1;heat_(cr?.07:i?.012:.035);if(cr&&typeof qinc==='function')qinc('cr');
   const T_=now-LB.t<.34?LB.tg:_q.set(c*(Math.random()<.5?1:-1),rnd(-.7,.4),-s).normalize();
   if(i<5){const l=(cr?1.75:big?1.45:1.15)*sz*(1+.15*h);bill(0,x,y+rnd(-.12,.12),z,T_,rnd(-.16,.16),l,l*(cr?.44:.4),cr?.26:.2,1,cr?GOLD:q.b,cr?GD:q.d);
    if(i<3)bill(5,x,y,z,T_,rnd(-.2,.2),(cr?1.35:.85)*sz,(cr?1:.62)*sz,cr?.24:.17,.95,cr?GOLD:q.r,q.d,.3);if(i<3&&(cr||i===0))bill(2,x,y-.05,z,T_,rnd(-.4,.4),(cr?1.1:.62)*sz,(cr?.9:.5)*sz,cr?.34:.24,.75,q.d,INK,.15)}
   if(i<8){const n=(cr?14:big?8:5)*(i<3?1:.5)*Q;for(let j=0;j<n;j++){const v=rnd(4,cr?15:10),k=rnd(.15,1);part(x,y+rnd(-.15,.15),z,(T_.x*k+s*(1-k)+rnd(-.35,.35))*v,(T_.y*k+rnd(-.1,.55))*v,(T_.z*k+c*(1-k)+rnd(-.35,.35))*v,rnd(.15,cr?.5:.32),rnd(.07,cr?.16:.11),j%3===0?0xffffff:cr?(j%2?0xffc040:0xff6a18):j%2?q.hx:q.hr,10,2.2,1)}}
   if(cr&&now-crT>.05){crT=now;const l=1.95*sz;bill(6,x,y,z,T_,1.15,l,l*.4,.3,1,GOLD,GD,.5,.03);bill(1,x,y,z,T_,rnd(3),.95*sz,.95*sz,.17,.9,GOLD,GD,.42);flat_(3,m.x,m.z,2.3,.32,.85,GOLD,GD);flash(x,y,z,0xffb050,5,.18);dust(m.x,m.z,1.3,5);if(!CALM){SPL=.85;SPC=pal.n==='j'?'#e8ccff':pal.n==='k'?'#d6ecff':'#ffe2a0'}ink(.72);fovk=Math.max(fovk,1.25)}else if(!cr&&i===0){bill(7,x,y,z,T_,rnd(3),.5*sz*(1+.4*h),.5*sz*(1+.4*h),.13,.85,q.r,q.d,.4);fovk=Math.max(fovk,big?.5:.22)}
   if(dead){heat_(.08);const l=2.5;if(i<4)bill(6,x,y+.1,z,T_,rnd(-.25,.25)+(cr?-.6:.5),l,l*.34,.36,1,q.r,q.d,.55,.02);if(i<3){bill(2,x,y,z,T_,rnd(-.5,.5),1.35,1.1,.42,.85,q.d,INK,.1);flat_(3,m.x,m.z,1.9,.36,.8,q.b,q.d)}if(now-mkT>.25){mkT=now;mkN=0}if(++mkN===3){const X=P.x+Math.sin(fR())*1.4,Z=P.z+Math.cos(fR())*1.4;flat_(3,X,Z,5.2,.5,1,q.r,q.d);flat_(4,X,Z,2.6,1.6,1,q.b,INK);ink(.95,300);if(!CALM){SPL=1;SPC=pal.n==='j'?'#e8ccff':pal.n==='k'?'#d6ecff':'#ffd890'}heat_(.15);petal_(P.x,hgt(P.x,P.z)+1,P.z,Math.sin(fR()),Math.cos(fR()),14)}}
   if(i<4)bodyFlash(m.o,cr?FBC:(FL.color.copy(q.r).lerp(q.b,.4),FL),cr?.1:.06);m.rk=1;m.rp=(cr?1.25:big?.85:.5)*(m.boss?.12:1);m.ra=a;hold(cr?.07:big?.045:.028,cr);const k=CALM||i>2?0:cr?.17:big?.1:.055;CK.x+=(s*.6+T_.x*.5)*k;CK.z+=(c*.6+T_.z*.5)*k;CK.y+=(T_.y*.6-.2)*k;shake=Math.max(shake,cr?.3:big?.18:.08);vib(cr?[22,16,34]:big?16:7,cr?60:110)}}
 /* ── 매 순간 ── */
 const upA=()=>{let w=0;for(const o of L){if(!o.on||o.t<0)continue;const k=o.t/o.d,i=w*4,[C,X,Z,K,A,B_,D]=aA;w++;const r=o.r*(.94+.08*(1-(1-k)*(1-k)));C.array[i]=o.c.x;C.array[i+1]=o.c.y;C.array[i+2]=o.c.z;C.array[i+3]=r;X.array[i]=o.x.x;X.array[i+1]=o.x.y;X.array[i+2]=o.x.z;X.array[i+3]=o.a0;Z.array[i]=o.z.x;Z.array[i+1]=o.z.y;Z.array[i+2]=o.z.z;Z.array[i+3]=o.a1;K.array[i]=k;K.array[i+1]=o.sd;K.array[i+2]=o.w;A.array[i]=o.c1.r;A.array[i+1]=o.c1.g;A.array[i+2]=o.c1.b;A.array[i+3]=o.op;B_.array[i]=o.c2.r;B_.array[i+1]=o.c2.g;B_.array[i+2]=o.c2.b;B_.array[i+3]=o.ht;D.array[i]=o.c3.r;D.array[i+1]=o.c3.g;D.array[i+2]=o.c3.b}return w},
 upM=()=>{let w=0;for(const o of G){if(!o.on||o.t<0)continue;const i=w*4,[p,X,Y,A,B_]=mA;w++;p.array[i]=o.p.x;p.array[i+1]=o.p.y;p.array[i+2]=o.p.z;p.array[i+3]=o.ty;X.array[i]=o.x.x;X.array[i+1]=o.x.y;X.array[i+2]=o.x.z;X.array[i+3]=o.t/o.d;Y.array[i]=o.y.x;Y.array[i+1]=o.y.y;Y.array[i+2]=o.y.z;Y.array[i+3]=o.sd;A.array[i]=o.c1.r;A.array[i+1]=o.c1.g;A.array[i+2]=o.c1.b;A.array[i+3]=o.op;B_.array[i]=o.c2.r;B_.array[i+1]=o.c2.g;B_.array[i+2]=o.c2.b}return w},
 fl=(g,at,w)=>{g.instanceCount=w;if(w)for(const q of at){q.updateRange.offset=0;q.updateRange.count=w*4;q.needsUpdate=true}};let ldT_=0;
 const step=dt=>{if(sw&&now>=sw.t&&!sw.f){sw.f=1;if(P.dead||!P.m)sw=null;else{blade(sw.cb);if(sw.cb<3)sw=null}}if(sw&&sw.f&&now>=sw.x){sw=null;slam()}
  let a=0;for(const o of L)if(o.on){o.t+=dt;if(o.t>=o.d)o.on=0;else a=1}fl(aG,aA,a?upA():0);a=0;for(const o of G)if(o.on){o.t+=dt;if(o.t>=o.d)o.on=0;else a=1}fl(mG,mA,a?upM():0);
  for(let i=0;i<2;i++){const b=gB[i];if(b.t<b.d){b.t+=dt;const k=Math.max(0,1-b.t/b.d);gM[i].uniforms.o.value=k*b.op;if(!k)for(const m of b.m)m&&(m.visible=false)}}
  if(H.v>0&&now-H.t>1.5)H.v=Math.max(0,H.v-dt*.5);if(started&&!bp&&SB&&S&&S.cls===0&&(ldT_-=dt)<0&&(ld.f||0)<4){ldT_=3;ld()}
  }
 ;{const f0=fxTick;fxTick=dt=>{f0(dt);step(dt)}}
 // 처음 휘두를 때 멈칫하지 않게 미리 준비
 {const w0=warmFx;warmFx=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,-900,0,0,-900,0,0,-900,0],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(new Array(12).fill(0),4));g.setAttribute('skinWeight',new T.Float32BufferAttribute([1,0,0,0,1,0,0,0,1,0,0,0],4));const b=new T.Bone(),k=new T.SkinnedMesh(g,gM[0]);k.add(b);k.bind(new T.Skeleton([b]));k.frustumCulled=false;sc.add(k);w0();sc.remove(k)}}
 var BLK={H,L,G,mark,arc,blade,slam,get buf(){return B},ld,shade,ply}}
