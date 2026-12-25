/* 망토와 후광 · 등 뒤에 매달던 깃발·부채·날개를 모두 없애고 빛으로 된 후광과 수놓은 큰 망토로 바꿈
   그림은 ck_*.webp 묶음에서 입은 것만 한 칸씩 잘라 씀. 움직임은 전부 그래픽 칩에서 계산 */
const CKL={on:1,ready:Promise.resolve(),n:0};
{const M=Math,PHONE=M.min(screen.width,screen.height)<700;
CR_.back=CR_.base=()=>{};
/* ── 그림 묶음 ── */
const IM={},img=f=>IM[f]||(IM[f]=new Promise((ok,no)=>{let n=0;const go=()=>{const m=new Image();m.onload=()=>ok(m);m.onerror=()=>{if(++n>5){delete IM[f];no(Error(f))}else setTimeout(go,300*n*n)};m.src='ck_'+f+'.webp'+(n?'?r='+n:'')};go();setTimeout(()=>delete IM[f],25000)}));
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
// 칸 자리: [묶음, x, y, 너비]
const NI={k:0,c:1,j:2},cellC=id=>{const k=id[0],i=+id.slice(1);if(k==='s')return['abc'[i/5|0],i%5*512,0,512];if(k==='z')return[i<6?'y':'z',i%3*448,(i%6/3|0)*1008,448];return['l',i%6*384,(i/6|0)*864,384]},cellH=i=>i<15?['abc'[i/5|0],i%5*512,1152]:['l',(i-15)*512,1728];
const TXC=new Map(),TXH=new Map(),wait=p=>{const q=p.catch(()=>{});CKL.ready=Promise.all([CKL.ready,q]);LOADS.push(q)};
function capeTex(id,col){let t=TXC.get(id);if(t){t.used=performance.now();return t}const[c,x]=cv(2,2);x.fillStyle='#'+HEXC(col).getHexString();x.fillRect(0,0,2,1);x.fillStyle='#000';x.fillRect(0,1.34,2,1);t=new T.CanvasTexture(c);t.flipY=false;t.encoding=T.sRGBEncoding;t.anisotropy=PHONE?4:8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.used=performance.now();TXC.set(id,t);
 const[f,X,Y,s]=cellC(id);wait(img(f).then(m=>{const h=s*2.25,[c,x]=cv(s,h);x.drawImage(m,X,Y,s,h,0,0,s,h);t.dispose();t.image=c;t.needsUpdate=true}));return t}
// 회색 세 장을 빨강·초록·파랑에 담아 한 장으로
function haloTex(i){let t=TXH.get(i);if(t)return t;const[c]=cv(2,2);t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=2;TXH.set(i,t);const[f,X,Y]=cellH(i);wait(img(f).then(m=>{const n=512,[c,x]=cv(n,n),[b,y]=cv(n,n);x.fillStyle='#000';x.fillRect(0,0,n,n);x.globalCompositeOperation='lighter';[[0,0,512,'#f00'],[0,512,256,'#0f0'],[256,512,256,'#00f']].forEach(([a,d,s,k])=>{y.globalCompositeOperation='copy';y.drawImage(m,X+a+1,Y+d+1,s-2,s-2,0,0,n,n);y.globalCompositeOperation='multiply';y.fillStyle=k;y.fillRect(0,0,n,n);x.drawImage(b,0,0)});t.dispose();t.image=c;t.needsUpdate=true}));return t}
/* ── 망토 도면 고르기 ── */
// 천명은 십이지 신장: 0 쥐 1 소 2 범 3 토끼 4 용 5 뱀 6 말 7 양 8 원숭이 9 닭 10 개 11 돼지
const ZO=[6,4,7,5,3,9,3,11,2,4,1,0,10,8,5],ZT={6:.55,9:.35,14:.55},DEF={k:0,c:5,j:13};
//           불   번개  반짝
const FX_=[[1,0,.6],[.0,.12,.6],[0,0,.8],[.85,.35,.4],[0,0,1.1],[.9,0,.7],[0,0,.8],[.22,0,.2],[0,1,.5],[.30,0,.7],[.85,0,.7],[0,0,1.3],[.12,0,.4],[.15,0,.9],[1,0,.8]];
const LC={k:[0x46525e,0x2c6a8c,0x2650b8,0x5a24a0],c:[0x5c4634,0x8a3a24,0x2a5ab8,0x7a1c8a],j:[0x44484c,0x2a6a50,0x2a56c0,0x5a1c90]},LT={k:[0x9aa4ac,0xb8d4e0,0xe0c878,0xf0c860],c:[0xa89880,0xe0c090,0xe8d080,0xffd070],j:[0x98a09c,0xc0d8b0,0xd8e4f4,0xe8c070]};
// 무엇을 입었는지 → {그림, 색}
function look_(n,r,code){const C=h=>h&&h.isColor?h.clone():HEXC(h);if(r===4){const c=code||DEF[n],q=LG.tcOf(c),z=q.gr>1,f=FX_[q.th];return{id:z?'z'+ZO[q.th]:'s'+q.th,key:'L'+c,g:C(q.gem).lerp(C(q.g),.25),t:C(q.t),d:C(q.d),s:C(q.s),f:[f[0]*(1+.15*q.gr),f[1]*(1+.2*q.gr),f[2]*(1+.35*q.gr),q.gr],k:z&&ZT[q.th]||0,h:q.th,gr:q.gr}}
 return{id:'l'+(NI[n]*4+r),key:n+r,g:C(RARC[r]),t:C(LT[n][r]),d:C(LC[n][r]).multiplyScalar(.45),s:C(LC[n][r]),f:[r>2?.30:0,0,r>1?.25*(r-1):0,0],k:0,h:15+NI[n],gr:0}}
const MTC=new Map();
function ckMat(L){let m=MTC.get(L.key);if(m){m.map=capeTex(L.id,L.s);return m}m=new T.MeshStandardMaterial({map:capeTex(L.id,L.s),alphaTest:.5,side:T.DoubleSide,roughness:.8,metalness:0,envMapIntensity:.55});m.userData.ck=L;
 const U={cT:FT,cN:{value:noiseT},cG:{value:L.g},cR:{value:L.t},cL:{value:L.s.clone().lerp(L.d,.35)},cS:{value:L.s},cF:{value:new T.Vector4(...L.f)},cK:{value:L.k}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute float aK;varying float vK;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvK=aK;');
  s.fragmentShader=`varying float vK;uniform float cT,cK;uniform sampler2D cN;uniform vec3 cG,cR,cL,cS;uniform vec4 cF;float ckG,ckE,ckI;vec2 ckU;
vec3 ckH(float h){return .55+.45*cos(6.2832*(h+vec3(0.,.33,.67)));}
`+s.fragmentShader.replace('#include <map_fragment>',`ckU=vec2(clamp(vUv.x,.004,.996),clamp(vUv.y*1.5,0.,.995));vec4 ckA=texture2D(map,vec2(vUv.x,min(vUv.y,.665)));ckG=pow(texture2D(map,vec2(ckU.x*.5,.6675+ckU.y/3.)).r,.4545);ckE=pow(texture2D(map,vec2(.5+ckU.x*.5,.6675+ckU.y/3.)).r,.4545);ckI=gl_FrontFacing?1.:0.;
 {float l=dot(ckA.rgb,vec3(.3,.55,.15));ckA.rgb=mix(ckA.rgb,cS*l*2.3,cK*(1.-ckG));}
 // 안감: 겉감의 무늬가 비치는 어두운 비단
 if(vK<.5){if(ckI>.5){float l=dot(ckA.rgb,vec3(.3,.55,.15));ckA.rgb=cL*(.16+.30*l);ckG*=.25;ckE=0.;}}else{ckI=0.;ckA=vec4(vK<1.5?cR*.9:vK<2.5?cG*.35:cL*(.45+.25*sin(vUv.x*60.)),1.);ckG=vK<1.5?1.:vK<2.5?.3:0.;ckE=vK>1.5&&vK<2.5?1.:0.;}
 ckA.rgb=pow(ckA.rgb,vec3(1.18))*1.06;diffuseColor*=ckA;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.90,.27,ckG);').replace('#include <metalnessmap_fragment>','float metalnessFactor=ckG*.78;')
  .replace('#include <emissivemap_fragment>',`{float u=ckU.x,v=ckU.y,o=1.-ckI,c=step(vK,.5);vec3 e=diffuseColor.rgb*.21;
 float a1=texture2D(cN,vec2(u*1.3,v*.9+cT*.17)).r,a2=texture2D(cN,vec2(u*2.7+.31,v*1.6+cT*.33)).g,n=a1*.55+a2*.45;
 // 수놓은 불꽃·눈·보석이 숨 쉬듯 빛남
 e+=(diffuseColor.rgb*1.0+cG*diffuseColor.rgb*.8+cG*.05)*ckE*(.35+1.0*n)*(1.+.12*cF.w);
 // 밑단에서 타오르는 불길
 float h=(1.-v)*2.7,f=smoothstep(h-.05,h+.30,n*1.5-.42)*c;f*=f;e+=mix(cG*vec3(.9,.45,.35),mix(cG,vec3(1.,.95,.8),.35),f)*f*cF.x*(.55+.35*ckE);
 // 금실을 따라 달리는 번개
 float k=floor(cT*5.),r=fract(sin(k*12.99)*43758.5),b1=abs(texture2D(cN,vec2(u*1.1+r,v*.7+r*3.)).r-.5),b=smoothstep(.030,.0,b1)*step(.45,r)*(1.-fract(cT*5.)*.75);e+=(cG*.8+.35)*b*cF.y*c*1.5;e+=cG*ckE*step(.72,r)*(1.-fract(cT*5.))*cF.y*.9;
 // 금실 위를 훑는 윤기
 float q=fract(u*.55+v*.8-cT*.13),g=smoothstep(.10,.0,abs(q-.5));e+=cR*ckG*(g*.75+.05);if(cF.w>.5)e+=ckG*(cF.w>1.5?vec3(1.,.82,.45)*(.07+.07*sin(cT*1.6+v*9.)):ckH(u*.9+v*1.3-cT*.12)*.12);
 // 떠오르는 불티와 별빛
 vec2 p=vec2(u*13.,v*19.+cT*.55),i=floor(p);vec2 z=fract(sin(vec2(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3))))*43758.5);float d=length(fract(p)-.25-.5*z)*(1.4+2.*z.y);e+=(cG*.75+.25)*smoothstep(.22,.0,d)*step(.80,z.x)*(.5+.5*sin(cT*(2.+3.*z.y)+z.x*40.))*cF.z*c*1.5;
 totalEmissiveRadiance+=min(e,vec3(1.1))*o;}`)};
 m.customProgramCacheKey=()=>'ck2';MTC.set(L.key,m);return m}
/* ── 천 위에 덧붙는 옷깃과 어깨 걸쇠: 천과 같은 한 번에 그림 ── */
globalThis.ckGeo=(c,g)=>{const n0=c.X*c.Y,A=g.attributes;c.uv0=A.uv;c.ix0=g.index;const uv=new Float32Array(n0*2);for(let j=0;j<c.Y;j++)for(let i=0;i<c.X;i++){uv[(j*c.X+i)*2]=i/(c.X-1);uv[(j*c.X+i)*2+1]=j/(c.Y-1)/1.5}
 // 발목 뒤로 차올린 발도 천을 밀어내게
 const B0=c.o.bones;for(const s of'LR'){const a=B0['foot'+s],b=a&&a.children.find(q=>q.isBone);if(b)c.cap.push({a,b,r:.080*c.k,A:V(),B:V()})}
 // 다리는 어느 쪽에서 닿아도 천을 늘 등 뒤로만 밀어냄
 for(const K of c.cap)if(/thigh|shin|foot/.test(K.a.name)||'LR'.split('').some(s=>K.a===B0['thigh'+s]||K.a===B0['shin'+s]||K.a===B0['foot'+s]))K.bk=1;
 if(c.o.opt.low){c.uv1=new T.BufferAttribute(uv,2);return}
 const P=[],N=[],K=[],U=[],I=[],k=c.k,top=c.top,R=c.R,mid=(c.NX>>1)*3,zc=R[mid+2],add=(nu,nv,kd,fn,wrap)=>{const b=n0+K.length;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=fn(i/nu,j/nv);P.push(p.x,p.y,p.z);const e=1e-3,a=fn(M.min(1,i/nu+e),j/nv),a0=fn(M.max(0,i/nu-e),j/nv),d=fn(i/nu,M.min(1,j/nv+e)),d0=fn(i/nu,M.max(0,j/nv-e));a.sub(a0).cross(d.sub(d0)).normalize();if(!(a.lengthSq()>.1))a.set(0,0,-1);N.push(a.x,a.y,a.z);K.push(kd);U.push(i/nu,.2)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=b+j*(nu+1)+i;I.push(q,q+1,q+nu+1,q+1,q+nu+2,q+nu+1)}};
 // 목 뒤로 선 깃
 const col=(u,v)=>{const a=(u*2-1),t=a*1.62,r=(.122+.052*v)*k;return V(M.sin(t)*r*1.08,top-.045+(.078-.034*a*a)*v-.030*a*a,zc+.150*k-M.cos(t)*r*1.12)};if(!c.o.f)add(18,3,3,col);
 const tube=(fn,r,kd,nu)=>add(nu,5,kd,(u,v)=>{const p=fn(u),t=fn(M.min(1,u+.01)).sub(fn(M.max(0,u-.01))).normalize(),s=V(0,1,0).cross(t).normalize(),w=t.clone().cross(s),a=v*TAU;return p.addScaledVector(s,M.cos(a)*r).addScaledVector(w,M.sin(a)*r)});if(!c.o.f){tube(u=>col(u,1),.0062,1,20);tube(u=>col(u,0),.0058,1,20)}
 // 여성은 긴 머리와 어깨선이 살도록 선 깃 대신 윗단에 금실만
 else tube(u=>{const x=u*(c.NX-1),i=M.min(c.NX-2,x|0),f=x-i,g=d=>R[i*3+d]+(R[i*3+3+d]-R[i*3+d])*f;return V(g(0),g(1)+.002,g(2)-.002)},.0058,1,20);
 // 양 어깨 걸쇠: 겹테 둥근 판과 구슬
 for(const e of[-1,1]){const O=V(e*.152*k,top-.050,zc+.012*k),D=V(e*.55,.35,-.75).normalize(),X_=V(0,1,0).cross(D).normalize(),Y_=D.clone().cross(X_),dome=(r,h,kd,b,nv)=>add(12,nv,kd,(u,v)=>{const a=-u*TAU,q=M.cos(v*1.5708),z=M.sin(v*1.5708);return O.clone().addScaledVector(X_,M.cos(a)*r*q).addScaledVector(Y_,M.sin(a)*r*q).addScaledVector(D,b+h*z)});dome(.040*k,.012,1,.004,2);dome(.029*k,.016,1,.008,2);dome(.018*k,.018,2,.017,3)}
 const n=K.length,xp=new Float32Array((n0+n)*3),xn=new Float32Array((n0+n)*3),xu=new Float32Array((n0+n)*2),xk=new Float32Array(n0+n),xc=new Float32Array((n0+n)*3).fill(1);xu.set(uv);xu.set(U,n0*2);xk.set(K,n0);const u0=new Float32Array((n0+n)*2);u0.set(c.uv0.array);c.uv0=new T.BufferAttribute(u0,2);
 g.setAttribute('position',new T.BufferAttribute(xp,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(xn,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',c.uv0);g.setAttribute('color',new T.BufferAttribute(xc,3));g.setAttribute('aK',new T.BufferAttribute(xk,1));c.uv1=new T.BufferAttribute(xu,2);
 const i0=Array.from(c.ix0.array);c.ix1=new T.BufferAttribute(new Uint16Array([...i0,...I]),1);c.gr0=g.groups.slice();c.xt=[n0,n,new Float32Array(P),new Float32Array(N)]};
globalThis.ckRun=c=>{const[n0,n,P,N]=c.xt,e=cM.elements,A=c.g.attributes.position.array,B=c.g.attributes.normal.array,s=1/(M.hypot(e[0],e[1],e[2])||1);if(!c.art)return;for(let i=0,j=n0*3;i<n*3;i+=3,j+=3){const x=P[i],y=P[i+1],z=P[i+2],a=N[i],b=N[i+1],d=N[i+2];A[j]=e[0]*x+e[4]*y+e[8]*z+e[12];A[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13];A[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14];B[j]=(e[0]*a+e[4]*b+e[8]*d)*s;B[j+1]=(e[1]*a+e[5]*b+e[9]*d)*s;B[j+2]=(e[2]*a+e[6]*b+e[10]*d)*s}};
/* ── 입힐 때 ── */
let cur=null;
{const c0=capeOn;capeOn=(o,on,n,rar,mob)=>{c0(o,on,n,rar,mob);const c=o.cloth;if(!c||!c.uv1)return;const art=!!(on&&!mob&&!o.opt.low&&c.ix1&&NI[n]!==undefined);c.art=art;const g=c.g;if(!on)return;
  if(art){const e=cur||{};c.L=look_(n,rar,rar===4?(e.k>=0?e.tk:e.ta)||0:0);c.m.material=ckMat(c.L);g.setAttribute('uv',c.uv1);g.setIndex(c.ix1);g.clearGroups()}
  else if(c.ix1){g.setAttribute('uv',c.uv0);g.setIndex(c.ix0);g.clearGroups();for(const q of c.gr0)g.addGroup(q.start,q.count,q.materialIndex)}};
 const d0=dress;dress=(o,e)=>{const p=cur;cur=e;try{return d0(o,e)}finally{cur=p;bowCap(o);if(!o.opt.raw)halo(o,e);trim()}}}
// 손에 든 활이 망토를 뚫지 않게: 활대도 천을 뒤로 밀어냄
function bowCap(o){const c=o.cloth;if(!c||c.o.opt.low)return;const i=c.cap.findIndex(K=>K.wp);if(i>=0){if(c.cap[i].a.parent===o.wp)return;for(const x of[c.cap[i].a,c.cap[i].b])x.parent&&x.parent.remove(x);c.cap.splice(i,1)}if(!o.wp||o.opt.cls!==1)return;const a=new T.Object3D(),b=new T.Object3D();a.position.y=-1.12;b.position.y=.5;o.wp.add(a,b);c.cap.push({a,b,r:.085*c.k,A:V(),B:V(),wp:1,bk:1})}
// 오래 안 쓰는 그림과 재질은 비움
function trim(){if(TXC.size<14)return;const use=new Set();for(const c of CAPES)if(c.L)use.add(c.L.id);for(const[k,t]of[...TXC].sort((a,b)=>a[1].used-b[1].used)){if(TXC.size<10)break;if(use.has(k)||performance.now()-t.used<8000)continue;t.dispose();TXC.delete(k);for(const[q,m]of MTC)if(m.userData.ck.id===k){m.dispose();MTC.delete(q)}}}
/* ═════ 후광: 늘 몸 너머(카메라 반대쪽)에 서는 한 장짜리 빛. 얼굴을 가리지 않음 ═════ */
const HG=new T.PlaneGeometry(2,2),HM=new Map(),VS=`varying vec2 u;uniform float sz;void main(){u=position.xy;vec3 c=modelMatrix[3].xyz,r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),w=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),d=c-cameraPosition;d.y=0.;float s=length(modelMatrix[1].xyz);d=normalize(d+1e-4);vec3 p=c+(r*u.x+w*u.y)*sz*s+d*.34*s;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
FS=`varying vec2 u;uniform sampler2D m,nz;uniform vec3 a,b,w;uniform float t,g,op,q,rb,sp;uniform vec3 rc;
vec2 R(vec2 p,float n){float c=cos(n),s=sin(n);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
vec3 S(vec2 p){return texture2D(m,vec2(.5+p.x*.5,.5-p.y*.5)).rgb*step(max(abs(p.x),abs(p.y)),1.);}
vec3 I_(float h){return .6+.4*cos(6.2832*(h+vec3(0.,.33,.67)));}
void main(){float d=length(u);if(d>1.)discard;float n=atan(u.y,u.x);vec2 p=u*q;float D=d*q;
 vec4 z=texture2D(nz,vec2(n*.4775,D*.55-t*.16));vec4 y=texture2D(nz,vec2(n*.9549+.3,D*.8-t*.27));float f=z.r*.6+y.g*.4;
 vec2 e=p*(1.+(f-.5)*.07);
 float A=S(R(e,t*.10*sp)).r,B=S(R(p,-t*.17*sp)).g,C=S(R(e*(1.-(f-.5)*.18),t*.04)).b*(.35+1.3*f);
 float br=.88+.12*sin(t*1.5);
 vec3 c=mix(b*.9,a,smoothstep(.08,.62,A))*A;c=mix(c,mix(a,w,.62)*A,smoothstep(.62,1.,A)*.75);c*=1.12-.30*smoothstep(.45,.95,D)+.25*z.g;c+=mix(a,w,.45)*B*.72+mix(b,a,.35+.5*f)*C*.80;float k=A+B*.6+C*.6;
 c+=w*pow(A,6.)*.30;
 // 뒤에서 번지는 부드러운 빛
 float o=exp(-pow((D-.56)*4.2,2.))*.34+exp(-D*D*3.4)*.30;c+=mix(b,a,.5)*o*(.75+.5*f);k+=o;
 // 신화: 바깥에 거꾸로 도는 큰 겹과 무지갯빛, 천명: 금빛 햇살과 셋째 겹
 if(g>.5){vec2 r2=R(p*.735,-t*.06);vec3 s=S(r2);float x=s.r*.55+s.g*.35;c+=mix(a,I_(n*.159+t*.08),g>1.5?.15:.6)*x*.75;k+=x*.6;c=mix(c,c*(.55+.9*I_(n*.318-D*.6+t*.10)),g>1.5?.12:.42);}
 if(g>1.5){float r3=pow(abs(cos(n*9.+t*.10)),14.)*smoothstep(.55,.75,D)*smoothstep(1.62,.9,D)*(.5+f);r3+=pow(abs(cos(n*18.-t*.16)),30.)*smoothstep(.6,.8,D)*smoothstep(1.35,.9,D)*.7;c+=vec3(1.,.80,.42)*r3*.75;k+=r3*.6;float x=S(R(p*.60,t*.05)).r*smoothstep(1.7,1.2,D);c+=vec3(1.,.86,.55)*x*.42;k+=x*.4;}
 // 환생·강화: 얇은 바깥 고리와 도는 구슬
 if(rb>0.){float r0=q-.07,v=exp(-pow((D-r0)*42.,2.))*.75+exp(-pow((D-r0)*11.,2.))*.20,j=fract((n+t*.22)*rb*.15915)-.5;v+=exp(-(j*j*620./rb/rb*39.+pow((D-r0)*26.,2.)))*1.2;c+=rc*v;k+=v*.7;}
 float F=op*br*smoothstep(1.,.93,d)*(.72+.28*smoothstep(-.75,.05,u.y));c=c/(1.+.30*max(c.r,max(c.g,c.b)));
 gl_FragColor=vec4(c*F*1.12,clamp(k*.62,0.,.80)*F);}`;
const up=new T.Vector3();
function halo(o,e){const old=o.halo;if(old){old.parent&&old.parent.remove(old);o.halo=null;HAL.delete(o)}if(o.opt.low||o.opt.mob||NI[o.opt.n]===undefined||!CKL.on)return;const hr=o.hrb||0;let r=-1,c=0;if(e.k>=0){r=e.k;c=e.tk}else if(e.a>=3){r=e.a;c=e.ta}if(o.cloth&&o.cloth.m&&!o.cloth.m.visible&&r<4)r=M.min(r,3);if(r<2&&!hr)return;
 const tr=typeof TIER==='function'?TIER(e.f||0):0,L=r>1?look_(o.opt.n,r,r===4?c||0:0):null,H=HLC[M.min(3,M.floor((M.max(1,hr)-1)/3))],hc=hr?HEXC(H[0]):tr>2?HEXC(ENC(e.f)):null,ex=L&&(hr||tr>2),gr=L?L.gr:0,q=[1,1.36,1.62][gr]+(ex?.10:0),key=[L?L.key:'R',ex?hr+'_'+(hr?0:tr):L?0:hr].join('|');
 let m=HM.get(key);if(!m){const a=L?L.g:HEXC(H[0]),b=L?L.s.clone().lerp(L.g,.18):HEXC(H[0]).multiplyScalar(.55),w=L?L.t.clone().lerp(new T.Color(1,1,1),.35):HEXC(H[2]);
  // 어두운 세트 색은 빛에 맞게 끌어올림
  const hs={};b.getHSL(hs);if(hs.l<.38)b.setHSL(hs.h,hs.s,.38);const op=!L?.42+.045*hr:r===4?.60:r===3?.48:.30;
  m=new T.ShaderMaterial({...PREM,side:T.FrontSide,toneMapped:false,fog:false,vertexShader:VS,fragmentShader:FS,uniforms:{m:{value:haloTex(L?L.h:18)},nz:{value:noiseT},t:FT,a:{value:a},b:{value:b},w:{value:w},g:{value:gr},op:{value:op},q:{value:q},sz:{value:(r===4?.66:r===3?.56:r===2?.50:.52+.014*hr)*(1+(q-1)*.62)},rb:{value:ex?M.max(6,hr*2||tr*2):0},rc:{value:hc||new T.Color()},sp:{value:L&&L.h===8?2.2:1}}});HM.set(key,m)}
 const h=new T.Mesh(HG,m);h.frustumCulled=false;h.renderOrder=2;h.userData.ck=1;
 h.onBeforeRender=()=>{const b=o.bones.head.matrixWorld.elements,s=o.g.scale.x*(o.g.parent&&o.g.parent!==sc?1:1);h.matrixWorld.makeScale(s,s,s).setPosition(b[12],b[13]+.03*s,b[14])};o.g.add(h);o.halo=h;HAL.add(o)}
rbHalo=(o,r)=>{o.hrb=r;halo(o,o.opt.eq||{})};
{const a0=auraTick;auraTick=(dt,t)=>{a0(dt,t);for(const o of HAL){const h=o.halo;if(!h||!h.userData.ck)continue;const p=o.g.position;if(h.visible&&M.hypot(p.x-cam.position.x,p.z-cam.position.z)>42)h.visible=false}}}
Object.assign(CKL,{look:look_,halo,tex:capeTex,TXC,TXH,MTC,HM})}
