/* 지역 날씨: 같은 시각에는 모두가 같은 날씨를 봄. 비·눈·꽃잎·재는 그래픽 칩이 움직이고, 안개·하늘·햇빛·젖은 땅·소리가 함께 바뀜 */
const WX={force:null,on:1,cur:null,reg:'',w:null,ms:0,b0:0};
(()=>{
/* ── 날씨 표 ── o 섞는 정도, f 안개색(붉은 값이 푸른 값보다 작지 않아야 노을빛이 섞이지 않음), F 보이는 거리, s 하늘색, sk 하늘 덮임, l 햇빛, e 전체 밝기, w 젖음(다른 파일이 읽는 값), v 바람(초속), g 돌풍, r 비, d 모래·눈 줄기, dc 줄기 색, n 낱알, k 낱알 종류, m 땅안개, mc 색, mh 높이, q 빗소리, a 바람소리, t 천둥(초당) */
const D={o:0,f:[.7,.7,.7],F:340,s:[1,1,1],sk:0,l:1,e:1,w:0,v:1.6,g:.3,r:0,d:0,dc:[1,1,1],n:0,k:'',m:0,mc:[.8,.84,.88],mh:1,q:0,a:.12,t:0,tc:0xbfd4ff,sv:0},
 RAIN={o:1,f:[.50,.525,.485],F:185,s:[.40,.45,.52],sk:.94,l:.34,e:.86,w:.85,v:3,g:.35,r:.66,m:.12,mc:[.60,.64,.68],q:.6,a:.2},
 WT_={
 clear:{n_:'맑음'},
 leaf:{n_:'단풍 바람',v:3.6,g:.75,n:.5,k:'leaf',a:.42},
 rain:{...RAIN,n_:'비'},
 storm:{...RAIN,n_:'천둥비',sv:1,f:[.345,.37,.33],F:135,s:[.22,.255,.31],sk:.97,l:.18,e:.74,w:1,v:7,g:.6,r:1,m:.2,mc:[.44,.48,.53],q:1,a:.6,t:.085,say:'천둥비가 쏟아집니다'},
 petal:{n_:'꽃바람',v:2.8,g:.6,n:.55,k:'plum',a:.3},
 dust:{n_:'흙바람',o:1,f:[.70,.60,.46],F:200,s:[.95,.80,.60],sk:.6,l:.8,e:.94,v:6.4,g:.8,d:.42,dc:[.80,.68,.50],m:.24,mc:[.74,.62,.47],mh:1.5,a:.6},
 drizzle:{...RAIN,n_:'이슬비',f:[.585,.615,.565],F:200,s:[.56,.61,.67],sk:.88,l:.5,e:.92,w:.6,v:1.4,g:.25,r:.34,m:.16,mc:[.70,.74,.77],q:.3,a:.12},
 fog:{n_:'안개',o:1,f:[.69,.71,.675],F:82,s:[.72,.75,.78],sk:.96,l:.42,e:.95,w:.3,v:.8,g:.2,m:.42,mc:[.80,.83,.85],mh:1.2,a:.05},
 cherry:{n_:'벚꽃 바람',v:2.5,g:.65,n:.8,k:'cherry',a:.26},
 mist:{n_:'옅은 안개',o:1,f:[.69,.715,.675],F:120,s:[.74,.78,.85],sk:.8,l:.62,w:.15,v:.9,g:.2,m:.32,mc:[.82,.85,.89],a:.05},
 snow1:{n_:'가는 눈',o:1,f:[.70,.735,.69],F:165,s:[.72,.78,.87],sk:.8,l:.60,e:.80,v:1.5,g:.35,n:.7,k:'snow',a:.12},
 snow2:{n_:'함박눈',o:1,f:[.58,.615,.565],F:115,s:[.54,.59,.67],sk:.95,l:.32,e:.66,v:2.1,g:.4,n:1,k:'snowB',m:.12,mc:[.74,.78,.84],a:.25},
 bliz:{n_:'눈보라',sv:1,o:1,f:[.565,.60,.55],F:66,s:[.52,.565,.63],sk:.98,l:.24,e:.64,v:12.5,g:.65,d:.62,dc:[.80,.85,.92],n:1,k:'bliz',m:.34,mc:[.74,.785,.85],mh:1.9,a:1,say:'눈보라가 몰아칩니다'},
 heat:{n_:'마른 바람',o:.3,f:[.88,.74,.52],F:230,l:1.02,v:3.2,g:.6,d:.14,dc:[.96,.84,.62],m:.10,mc:[.90,.77,.55],mh:.7,a:.2},
 sandy:{n_:'모래바람',o:1,f:[.80,.63,.40],F:140,s:[.95,.75,.48],sk:.75,l:.8,e:.94,v:8,g:.7,d:.6,dc:[.92,.75,.50],m:.28,mc:[.88,.70,.45],mh:1.4,a:.62},
 sand:{n_:'모래폭풍',sv:1,o:1,f:[.66,.45,.24],F:66,s:[.70,.47,.25],sk:.98,l:.42,e:.82,v:15,g:.6,d:1,dc:[.86,.64,.38],m:.42,mc:[.78,.56,.32],mh:2.3,a:1.05,say:'모래폭풍이 덮쳐 옵니다'},
 bog:{n_:'짙은 물안개',o:1,f:[.40,.47,.38],F:80,s:[.44,.53,.43],sk:.9,l:.85,w:.3,v:.7,g:.2,m:.46,mc:[.55,.64,.52],mh:.9,a:.03},
 bogr:{...RAIN,n_:'늪 비',f:[.335,.39,.32],F:86,s:[.31,.38,.33],l:.62,e:.92,v:1.6,r:.5,m:.26,mc:[.42,.50,.42],q:.45,a:.1},
 fire:{n_:'반딧불이 밤',o:1,f:[.175,.235,.165],F:86,s:[.16,.23,.20],sk:.95,l:.4,e:.78,w:.2,v:.5,g:.15,n:.6,k:'fire',m:.22,mc:[.25,.34,.29],mh:.7},
 ash:{n_:'재 날림',o:1,f:[.31,.205,.17],F:150,s:[.42,.25,.18],sk:.88,l:.9,v:2,g:.45,n:.85,k:'ash',m:.10,mc:[.24,.18,.17],a:.3},
 ember:{n_:'불티 바람',o:1,f:[.40,.19,.10],F:140,s:[.68,.29,.13],sk:.86,l:.92,v:4.2,g:.7,n:1,k:'ember',m:.12,mc:[.36,.19,.13],mh:1.3,a:.55},
 volt:{n_:'붉은 번개',sv:1,o:1,f:[.21,.105,.10],F:100,s:[.24,.10,.09],sk:.95,l:.5,e:.9,v:4.5,g:.6,n:1,k:'ash2',m:.18,mc:[.19,.12,.12],mh:1.4,a:.6,t:.10,tc:0xff5a4a,say:'붉은 번개가 화산을 때립니다'},
 cloud:{n_:'구름 안개',o:1,f:[.735,.765,.72],F:98,s:[.80,.84,.89],sk:.75,l:.7,e:.97,w:.12,v:1.5,g:.3,m:.46,mc:[.86,.89,.915],mh:1.6,a:.16},
 kclear:{n_:'맑은 구름',v:1.8,m:.2,mc:[.90,.93,.95],mh:1.2,a:.15},
 sea:{n_:'바닷바람',v:7,g:.7,d:.16,dc:[.92,.97,1],n:.5,k:'spray',m:.10,mc:[.86,.92,.96],mh:1.1,a:.5},
 squall:{...RAIN,n_:'돌풍비',sv:1,f:[.385,.425,.37],F:140,s:[.25,.31,.36],sk:.96,l:.24,e:.78,w:1,v:11.5,g:.7,r:.95,m:.26,mc:[.52,.59,.63],mh:1.4,q:.9,a:1,t:.03,say:'바다에서 돌풍비가 밀려옵니다'}},
/* 지역마다 날씨가 나올 비중 */
 TB={k:[['clear',34],['leaf',28],['rain',22],['storm',16]],c:[['clear',18],['petal',24],['dust',20],['drizzle',20],['fog',18]],j:[['cherry',42],['clear',12],['rain',24],['mist',22]],
  snow:[['snow1',42],['snow2',33],['bliz',25]],desert:[['heat',42],['sandy',31],['sand',27]],swamp:[['bog',40],['bogr',30],['fire',30]],volc:[['ash',44],['ember',32],['volt',24]],karst:[['cloud',46],['kclear',24],['rain',30]],coast:[['sea',44],['clear',24],['squall',32]]},
 RK=Object.keys(TB),SLOT=300;
for(const k in WT_)WT_[k]={...D,...WT_[k],id:k};
const rh=(a,b)=>{let h=Math.imul(a+11,374761393)^Math.imul(b+7,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
// 다섯 칸마다 비중대로 한 번씩 섞어, 같은 날씨만 오래 이어지지 않게 함
const pickW=(r,t=Date.now()/1000)=>{const i=RK.indexOf(r),n=Math.floor(t/SLOT+i*.37),l=TB[r],sum=l.reduce((s,q)=>s+q[1],0),b=Math.floor(n/5),o=[0,1,2,3,4].sort((x,y)=>rh(b*5+x,i)-rh(b*5+y,i));let v=(o[((n%5)+5)%5]+rh(n,i+40))/5*sum;for(const[k,w]of l)if((v-=w)<=0)return k;return l[0][0]};
WX.table=TB;WX.list=WT_;WX.at=pickW;

/* ── 그림판: 0 눈송이, 2 꽃잎, 3 단풍, 4 은행, 5 재, 6 불티 ── */
const AT=(()=>{const N=128,d=new Uint8Array(N*4*N*2*4),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 const put=(i,f)=>{const ox=i%4*N,oy=(i>>2)*N;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=(x+.5)/N*2-1,v=(y+.5)/N*2-1,[l,a]=f(u,v,x/N,y/N),k=((oy+y)*N*4+ox+x)*4,e=sm(1,.9,Math.max(Math.abs(u),Math.abs(v)));d[k]=d[k+1]=d[k+2]=clamp(l,0,1)*255;d[k+3]=clamp(a*e,0,1)*255}};
 const flake=(u,v,s)=>{const r=Math.hypot(u,v),a=Math.atan2(v,u),w=.60+.06*Math.sin(a*3+s)+.05*Math.sin(a*5+s*2.3)+.03*Math.sin(a*9+s);return sm(w,w*.25,r)};
 put(0,(u,v,p,q)=>{const n=nzAt(p*.9+.2,q*.9+.1);return[.86+.2*n,flake(u,v,1.3)*(.8+.35*n)]});
 put(2,(u,v)=>{const t=(v+1)/2,w=.66*Math.pow(Math.sin(Math.PI*Math.pow(clamp(t,0,1),.62)),.8)*(t<.5?.72+.56*t:1),nt=sm(.0,.05,(1-Math.abs(u)*1.5-0)*.17-(t-.80)),a=sm(w,w-.07,Math.abs(u))*sm(.03,.07,t)*(t>.8?nt:1),vein=Math.abs(Math.sin(u*(16-9*t)))*.05;return[.74+.27*sm(0,.7,t)-vein+.05*Math.abs(u),a]});
 put(3,(u,v)=>{const X=u,Y=v+.32;let a=0,rb=0;for(const[an,L]of[[0,1.16],[.86,.98],[-.86,.98],[1.75,.66],[-1.75,.66]]){const s=Math.sin(an),c=Math.cos(an),y=X*s+Y*c,x=X*c-Y*s,t=y/L;if(t<-.05||t>1)continue;const w=L*(.10+.27*Math.pow(Math.sin(Math.PI*Math.pow(clamp(t,0,1),.8)),1.1))*(1-.0*t)*(1-.17*Math.abs(((t*5.2+Math.abs(x)*2.2)%1)-.5)*2);const e=sm(w,w-.05,Math.abs(x))*sm(1,.93,t);if(e>a)a=e;rb=Math.max(rb,sm(.024,.006,Math.abs(x))*sm(1,.5,t))}const st=sm(.03,.012,Math.abs(X-.05*Y*Y))*(Y<.02&&Y>-.62?1:0);a=Math.max(a,st);return[.68+.30*rb+.22*sm(1.1,.1,Math.hypot(X,Y))+.08*(nzAt(u*.7+.5,v*.7+.5)-.5),a]});
 put(4,(u,v)=>{const X=u,Y=v+.55,r=Math.hypot(X,Y),a=Math.atan2(X,Y),R=1.22+.045*Math.sin(a*11)+.03*Math.sin(a*23+1)-.42*Math.exp(-((a/.07)**2)),f=sm(R,R-.05,r)*sm(1.0,.92,Math.abs(a)/(.55+.45*sm(.05,.5,r)))*sm(.03,.1,r),st=sm(.035,.012,Math.abs(X-.1*Y*Y))*(Y<.08&&Y>-.4?1:0);return[.80+.13*Math.sin(a*38)*sm(.2,.8,r)+.1*sm(.4,1.2,r),Math.max(f,st)]});
 const ash=(u,v,s)=>{const r=Math.hypot(u,v*1.5),a=Math.atan2(v,u),w=.6+.22*Math.sin(a*2+s)+.16*Math.sin(a*5+s*3)+.1*Math.sin(a*11+s);return sm(w,w-.22,r)};
 put(5,(u,v,p,q)=>{const n=nzAt(p*1.2+.6,q*1.2+.2);return[.55+.7*n,ash(u,v,2)*sm(.22,.42,n+.18)]});
 put(6,(u,v)=>{const r=Math.hypot(u,v);return[Math.pow(Math.max(0,1-r/.42),1.1),Math.pow(Math.max(0,1-r),2.4)*.55+sm(.3,.12,r)]});
 const t=new T.DataTexture(d,N*4,N*2,T.RGBAFormat);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();

/* ── 함께 쓰는 값 ── */
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),U={T:{value:0},C:{value:vec()},FW:{value:vec()},ff:{value:300},fc:{value:new T.Color()},px:{value:.002},hf:{value:null},wl:{value:-99},G:{value:vec()},sd:{value:SUND},nz:{value:noiseT},hb:{value:1}},
 PRE=`uniform float T,ff,px,wl,hb;uniform vec3 C,FW,G,fc,sd;uniform sampler2D hf;
float hgt_(vec2 p){return max(texture2D(hf,p/${HS}.+.5).r,wl);}
float fogA(float d){return exp(-pow(d/ff*1.35,1.5));}
vec3 wrap_(vec3 r,vec3 o,vec3 B,vec3 c){return(fract(r+(o-c)/B)-.5)*B+c;}
`,MT=(u,vs,fs)=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,side:T.FrontSide,fog:false,toneMapped:false,uniforms:{...U,...u},vertexShader:PRE+vs,fragmentShader:fs}),
 inst=(P_,ix,n,at)=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P_,3));g.setIndex(ix.concat([...ix].reverse()));/* 앞뒤 모두 보이되 한 번에 그림 (양면 재질은 두 번 그려짐) */let sd=1;for(const[k,f]of at){const a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set(f(i,j=>rh(i*7+j,sd*131)),i*4);sd++;g.setAttribute(k,new T.InstancedBufferAttribute(a,4))}g.instanceCount=1;return g},
 mesh=(g,m,o)=>{const q=new T.Mesh(g,m);q.frustumCulled=false;q.renderOrder=o;q.matrixAutoUpdate=false;q.castShadow=q.receiveShadow=false;sc.add(q);return q},
 QP=[-1,-1,0,1,-1,0,1,1,0,-1,1,0],QI=[0,1,2,0,2,3];

/* ── 1. 줄기: 가까운 빗줄기, 여러 가닥이 든 먼 빗줄기, 바닥 물튐과 물결. 모래폭풍의 모래줄기도 같은 것을 씀 ── */
const NV=12,NA=860,uA={K:{value:new T.Vector4()},O:{value:vec()},BP:{value:vec()},BC:{value:new T.Color()},B4:{value:new T.Vector4()},lq:{value:1},V:{value:vec(0,-1,0)},cl:{value:new T.Color(1,1,1)},sm:{value:0},BX:{value:vec(20,14,20)}};
const mA=mesh(inst(QP,QI,NA,[['s',(i,r)=>[r(0),r(1),r(2),i<=NV?0:i/NA]],['q',(i,r)=>{const k=r(0);return[i<NV?3:i===NV?4:k<.40?0:k<.74?1:2,i<NV?i:Math.floor(r(1)*3),r(2),r(3)]}]]),MT(uA,`attribute vec4 s,q;uniform vec4 K;uniform vec3 O,V,BX;uniform float sm;uniform vec3 BP;uniform vec4 B4;varying vec4 v;varying vec2 u;varying vec3 w3;
void main(){u=position.xy;w3=vec3(0.);v=vec4(q.x,q.z,0.,0.);float a=clamp((K.x-s.w)*22.,0.,1.);gl_Position=vec4(2.,2.,2.,1.);
 if(q.x>3.5){if(B4.x<=.01)return;v.x=4.;vec3 rt=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]);gl_Position=projectionMatrix*viewMatrix*vec4(BP+normalize(rt)*position.x*B4.z+vec3(0.,(position.y*.5+.5)*B4.w,0.),1.);return;}
 if(a<=0.)return;if(q.x>2.5){float an=(q.y+.5+position.x*.5)*6.2831853/12.;w3=vec3(sin(an)*5.5,position.y*5.5,cos(an)*5.5);v.z=min(1.,K.x*1.5);gl_Position=projectionMatrix*viewMatrix*vec4(C+w3,1.);return;}
 float kd=sm>.5&&q.x>1.5?1.:q.x;
 if(kd<1.5){float L=1.+kd,f=.875+.125*q.y;v.x=kd;vec3 B=BX*L,c=C+FW*(4.5+7.*kd),p=wrap_(s.xyz,O*f,B,c),e=abs(p-c)/B;float ed=1.-smoothstep(.36,.5,max(e.x,max(e.y,e.z)));vec3 vp=(viewMatrix*vec4(p,1.)).xyz;float d=-vp.z;if(d<.4)return;
  vec3 dr=mat3(viewMatrix)*normalize(V);vec3 sd_=cross(dr,vp);sd_/=max(length(sd_),1e-4);float w=K.z*(.7+.7*q.w),m=max(w,px*d*.85);a*=mix(1.,w/m,.6);if(kd>.5)m=.42+.3*q.w;float ln=K.y*(.65+.7*q.z)*(1.+.5*kd);
  vp+=dr*ln*.5*position.y+sd_*m*position.x;a*=ed*smoothstep(1.4,4.,d)*mix(1.,fogA(length(vp)),.8)*(kd>.5?(sm>.5?.8:1.7):1.);v.z=a;v.w=q.w*7.;gl_Position=projectionMatrix*vec4(vp,1.);}
 else{float ph=T*(2.6+q.y*.7)+q.z*9.,cy=floor(ph),k=ph-cy;vec2 r=fract(s.xy+vec2(cy*.7548,cy*.5698)),w=G.xz+(r-.5)*vec2(15.);float ring=step(.62,q.w),R=(ring>.5?.03+.17*k:.075+.05*q.z);
  vec3 p;if(ring>.5){w+=position.xy*R;p=vec3(w.x,hgt_(w)+.035,w.y);}else{vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);p=vec3(w.x,hgt_(w)+.01,w.y)+rt*position.x*R+vec3(0.,(position.y*.5+.5)*R*1.9,0.);}
  float d=length(p-cameraPosition);v=vec4(ring>.5?2.4:2.,k,a*fogA(d)*smoothstep(1.,2.5,d)*(1.-smoothstep(13.,19.,d)),q.z*6.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}}`,
`varying vec4 v;varying vec2 u;varying vec3 w3;uniform vec4 K;uniform vec3 cl,V,BC;uniform vec4 B4;uniform float sm,T,px,lq;uniform sampler2D nz;
float ds(vec2 p){return 1.-smoothstep(.2,1.,length(p));}
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
/* 먼 비 장막: 카메라를 둘러싼 통에 빗줄기를 그림. 바람 쪽으로 기울고, 고개를 돌려도 따라오지 않음 */
float lay(float az,float y,float sl,float R,float N,float ln,float sp,float dn,float sd){float cw=6.2831853*R/N,x=az*R-y*sl,c=floor(x/cw),h=h1(vec2(mod(c,N),sd)),rl=ln*2.6,yy=(y+T*sp*(.86+.28*h))/rl+h*37.,r=floor(yy),t=fract(yy)*2.6,g=h1(vec2(mod(c,N)+7.,mod(r,512.)+sd));if(g>dn||t>1.)return 0.;float dx=abs(fract(x/cw)-.5-(h-.5)*.7)*cw,wd=max(.0075,px*R*.8);return smoothstep(wd,wd*.15,dx)*(1.-t)*smoothstep(0.,.05,t)*(.0075/wd*.6+.4)*(.45+.55*fract(g*17.));}
float gust(float az,float y,float vt,float s_){float a=0.;for(int i=0;i<2;i++){float q=T*.42+float(i)*.5,p=fract(q),k=floor(q),w=1.-abs(2.*p-1.);vec2 o=vec2(az*.4774648-vt*(p-.5)*.085,y*.075)+fract(vec2(k*.317+float(i)*.41,k*.173+float(i)*.23));float n=texture2D(nz,o*vec2(1.,1.)).r*.62+texture2D(nz,o*vec2(3.,2.6)).r*.38;a+=w*n;}return smoothstep(.40,.78,a+s_);}
/* 번개: 꺾인 줄기와 가지 둘 */
float jg(float y){float r=0.,m=.5,f=3.;for(int i=0;i<4;i++){float p=y*f+B4.y+f,k=floor(p);r+=(mix(h1(vec2(k,3.)),h1(vec2(k+1.,3.)),p-k)-.5)*m;m*=.42;f*=2.7;}return r;}
void main(){float a=0.;
 if(v.x>3.5){float y=u.y*.5+.5,x=u.x*.9,d=abs(x-jg(y)),g=0.;float w=.011+.006*y,c=1.-smoothstep(w*.4,w,d);g=exp(-d*26.)*.5+exp(-d*7.)*.16;
  for(int i=0;i<2;i++){float s=float(i),yb=.80-.32*s-.1*h1(vec2(B4.y,s)),t=(yb-y)/.38;if(t>0.&&t<1.){float e=abs(x-jg(yb)-(s*2.-1.)*t*.42-(jg(y*1.7+5.+s)-jg(yb*1.7+5.+s))*.8);c=max(c,(1.-smoothstep(.002,.008,e))*(1.-t)*.8);g=max(g,exp(-e*34.)*.35*(1.-t));}}
  float ed=(1.-smoothstep(.72,1.,abs(u.x)))*(1.-smoothstep(.86,1.,y));c*=ed*B4.x;g*=ed*B4.x;if(c+g<.006)discard;gl_FragColor=vec4(mix(BC,vec3(1.),.55)*c+BC*g*(1.-c),c);return;}
 if(v.x>2.5){float R=length(w3.xz),az=atan(w3.x,w3.z),y=w3.y*9./R,vt=V.x*w3.z/R-V.z*w3.x/R;float ed=1.-smoothstep(6.5,8.8,abs(y));
  if(sm<.5){float sl=vt/min(V.y,-4.),k=K.x;a=lay(az,y,sl,9.,230.,1.05,17.,.20+.62*k,1.)*.62+lay(az,y*1.7,sl,15.3,520.,1.0,17.,.22+.62*k,2.)*.46+(lq>.5?lay(az,y*2.8,sl,25.,1000.,1.1,17.,.25+.6*k,3.)*.34:0.);a*=ed*v.z*K.w*2.3;a+=.05*k*k*ed;a=min(a,.75);}
  else{a=gust(az,y,vt,-y*.010)*ed*v.z*(.12+.27*K.x);}
  if(a<.004)discard;gl_FragColor=vec4(cl*a,a);return;}
 if(v.x<.5){float h=u.y*.5+.5;h=sm>.5?1.-u.y*u.y:h*h*(1.-smoothstep(.93,1.,h));a=(1.-u.x*u.x)*h;}
 else if(v.x<1.5){for(int i=0;i<5;i++){float f=float(i),x=-.8+.4*f+.14*sin(v.w+f*2.4),y=u.y*1.6+.6*sin(v.w*1.7+f*3.1);float h=clamp(y*.5+.5,0.,1.);h=sm>.5?1.-(h*2.-1.)*(h*2.-1.):h*h*(1.-smoothstep(.9,1.,h));a+=max(0.,1.-abs(u.x-x)*32.)*h*(.45+.4*fract(f*.37+v.w));}}
 else if(v.x<2.2){vec2 p=vec2(u.x*1.2,u.y*.5+.5);float k=v.y;for(int i=0;i<5;i++){float f=float(i)-2.,z=.5+.5*fract(sin(v.w*3.+f*2.7)*7.);vec2 q=vec2(f*.42*k+.05*sin(v.w*f),3.4*z*k*(1.-k)+.05);a+=ds((p-q)*vec2(13.,11.))*.55;}a+=ds(vec2(p.x*(3.2-1.8*k),(p.y-.08)*5.))*(1.-k)*.45;a*=1.15*(1.-k);}
 else{float r=length(u),k=v.y;a=(exp(-pow((r-.84)/.09,2.))+.35*exp(-pow((r-.48)/.09,2.))*step(.35,k))*(1.-k)*(1.-k)*.42*(1.-smoothstep(.93,1.,r));}
 a=min(1.,clamp(a,0.,1.)*v.z*K.w);if(a<.004)discard;gl_FragColor=vec4(cl*a,a);}`),7);

/* ── 2. 낱알: 눈·꽃잎·단풍·재·불티·반딧불·물보라. 가까운 것은 저마다 입체로 뒤집히며 바람을 타고, 먼 것은 둘러싼 통에 잔 점으로 그림 ── */
const NB_=700,kd=()=>({value:new T.Vector4()}),uB={K:{value:new T.Vector4(0,0,0,0)},O1:{value:vec()},O2:{value:vec()},V1:{value:vec()},V2:{value:vec()},a1:kd(),b1:kd(),a2:kd(),b2:kd(),c1:{value:new T.Color()},d1:{value:new T.Color()},c2:{value:new T.Color()},d2:{value:new T.Color()},m:{value:AT},BX:{value:vec(16,10,16)},li:{value:1},lq:{value:1}};
const PB=[],IB=[];for(let j=0;j<2;j++)for(let i=0;i<3;i++)PB.push(i-1,j*2-1,0);for(let i=0;i<2;i++)IB.push(i,i+1,i+4,i,i+4,i+3);
const mB=mesh(inst(PB,IB,NB_,[['s',(i,r)=>[r(0),r(1),r(2),i<NV?0:i/NB_]],['q',(i,r)=>[r(0),i<NV?9+i:r(1),r(2),r(3)]]]),MT(uB,`attribute vec4 s,q;uniform vec4 K,a1,b1,a2,b2;uniform vec3 O1,O2,V1,V2,BX,c1,d1,c2,d2;uniform float li;varying vec2 u;varying vec4 c;varying float ad;varying vec3 w3;
void main(){float a=clamp((K.x-s.w)*20.,0.,1.);w3=vec3(0.);u=vec2(0.);ad=0.;c=vec4(0.);gl_Position=vec4(2.,2.,2.,1.);if(a<=0.)return;
 if(q.y>8.){if(b1.w<=0.)return;float an=(q.y-9.+.5+position.x*.5)*6.2831853/12.;w3=vec3(sin(an)*5.5,position.y*5.5,cos(an)*5.5);ad=-1.;c=vec4(mix(c1,d1,.35)*li,min(1.,K.x*2.)*b1.y);gl_Position=projectionMatrix*viewMatrix*vec4(C+w3,1.);return;}
 bool sec=q.x<K.y;vec4 A=sec?a2:a1,E=sec?b2:b1;vec3 O=sec?O2:O1,V=sec?V2:V1;/* A: 그림, 크기, 뒤집힘, 늘어남 / E: 흔들림, 투명, 발광, 먼 점 */
 float far=step(.66,q.y),L=1.+far*.8,f=.75+.125*floor(q.z*4.999);vec3 B=BX*L,ce=C+FW*(5.+4.*far),p=wrap_(s.xyz,O*f,B,ce),e=abs(p-ce)/B;float ed=1.-smoothstep(.38,.5,max(e.x,max(e.y,e.z)));float ph=q.w*6.283,t=T*(.7+.9*q.z);
 p.x+=(sin(t*1.7+ph)+.4*sin(t*3.9+ph*2.))*E.x;p.z+=(cos(t*1.3+ph*1.7)+.4*sin(t*4.3+ph))*E.x;p.y+=sin(t*2.1+ph)*E.x*.35;
 vec4 v4=viewMatrix*vec4(p,1.);float d=-v4.z;if(d<.5)return;float z=A.y*(.6+.8*fract(q.w*7.3+s.x));float mz=max(z,px*d*1.3);a*=pow(z/mz,1.2);z=mz;
 vec3 tn=mix(sec?c2:c1,sec?d2:d1,fract(q.w*3.7+s.y));float lt=1.;vec2 pp=position.xy;vec3 o;
 if(A.z>.5){vec3 ax=normalize(vec3(q.x-K.y-.3,q.z-.5,s.z-.5)+vec3(.02,.3,.01));float an=t*A.z*(1.4+q.w)+ph,sn=sin(an),cs=cos(an);vec3 l=vec3(pp*vec2(.8,1.),(pp.x*pp.x-.5)*.34),n=normalize(vec3(-pp.x*.62,0.,1.));l=l*cs+cross(ax,l)*sn+ax*dot(ax,l)*(1.-cs);n=n*cs+cross(ax,n)*sn+ax*dot(ax,n)*(1.-cs);float g=dot(n,sd);lt=.70+.42*abs(g)+.10*n.y;o=mat3(viewMatrix)*l*z;}
 else{vec3 vv=mat3(viewMatrix)*V;float sp=length(vv.xy),st=1.+A.w*sp;vec2 dr=sp>.05?vv.xy/sp:vec2(0.,1.);if(A.w<.001){float r=ph+t*.8;dr=vec2(sin(r),cos(r));}o=vec3(vec2(dr.y,-dr.x)*pp.x*z/pow(st,.25)+dr*pp.y*z*st,0.);a/=pow(st,.30);}
 if(E.z>.01&&E.x>.5){float bl=sin(t*1.3+ph*3.);a*=smoothstep(.0,.8,bl);}else if(E.z>.01)lt*=.75+.35*sin(T*(5.+6.*q.z)+ph);
 v4.xyz+=o;a*=E.y*ed*smoothstep(1.8,4.4,d)*mix(1.,fogA(length(v4.xyz)),E.z>.01?.35:.7);c=vec4(tn*lt*(E.z>.01?1.:li),a);ad=E.z;u=vec2((mod(A.x,4.)+pp.x*.49+.5)*.25,(floor(A.x*.25+.01)+pp.y*.49+.5)*.5);gl_Position=projectionMatrix*v4;}`,
`varying vec2 u;varying vec4 c;varying float ad;varying vec3 w3;uniform sampler2D m;uniform vec4 K,b1;uniform vec3 V1;uniform float T,px,lq;
vec3 h3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
/* 먼 눈: 바람 따라 흐르는 점. 두 벌이 번갈아 나타났다 사라져, 바람이 세도 무늬가 늘어나지 않음 */
float dots(float az,float y,float vt,float vy,float R,float N,float r0,float sd_){float cs=6.2831853*R/N,a=0.,per=min(2.6,R*.55/max(abs(vt),1.));for(int i=0;i<2;i++){float q=T/per+float(i)*.5+sd_*.37,k=floor(q),p=q-k-.5;vec2 g=vec2(az*R-vt*p*per,y-vy*p*per)/cs,c_=floor(g);vec3 h=h3(vec2(mod(c_.x,N),c_.y+51.)+vec2(mod(k,97.)*1.7+float(i)*31.,sd_*19.));vec2 d=(g-c_-.5-(h.xy-.5)*.6)*cs,vd=vec2(vt,vy)/max(length(vec2(vt,vy)),.01);float al=dot(d,vd);d-=vd*al*min(.75,length(vec2(vt,vy))*.055);float r=r0*(.6+.8*h.z),rr=max(r,px*R*1.1);a+=(1.-abs(p)*2.)*(1.-smoothstep(rr*.25,rr,length(d)))*(r/rr)*step(fract(h.z*7.+h.x),b1.w*min(1.,K.x+.15));}return a;}
void main(){if(ad<-.5){float R=length(w3.xz),az=atan(w3.x,w3.z),y=w3.y*10./R,vt=V1.x*w3.z/R-V1.z*w3.x/R,vy=V1.y;float a=dots(az,y,vt,vy,10.,92.,.046,1.)*1.25+dots(az,y*1.8,vt,vy,18.,230.,.048,2.)*1.1;if(lq>.5)a+=dots(az,y*2.7,vt,vy,27.,400.,.052,3.)*.9;a*=c.a*(1.-smoothstep(7.2,9.8,abs(y)));if(a<.006)discard;a=min(a,1.);gl_FragColor=vec4(c.rgb*a,a);return;}
 vec4 t=texture2D(m,u);float a=t.a*c.a;if(a<.006)discard;vec3 k=ad>.01?c.rgb+vec3(.55,.45,.25)*t.r*t.r:c.rgb*t.r;gl_FragColor=vec4(k*a,a*(1.-ad));}`),7);

/* ── 3. 땅안개·모래먼지: 땅 높이를 따라 깔리고 땅과 닿는 곳이 부드럽게 사라짐 ── */
const NC=22,uC={K:{value:new T.Vector4()},O:{value:vec()},cl:{value:new T.Color()},hi:{value:1},sp:{value:0}};
const mC=mesh(inst([-1,-1,0,0,-1,0,1,-1,0,-1,1,0,0,1,0,1,1,0],[0,1,4,0,4,3,1,2,5,1,5,4],NC,[['s',(i,r)=>[r(0),r(1),r(2),i/NC]]]),MT(uC,`attribute vec4 s;uniform vec4 K;uniform vec3 O;uniform float hi;varying vec2 u,n;varying vec3 w;
void main(){u=position.xy;gl_Position=vec4(2.,2.,2.,1.);w=vec3(0.);n=vec2(0.);float a=clamp((K.x-s.w)*${NC}.,0.,1.);if(a<=0.)return;vec3 B=vec3(46.,1.,46.),c=C+FW*14.;c.y=0.;vec3 p=wrap_(vec3(s.x,.5,s.z),O*(.75+.25*floor(s.y*2.99)),B,c);vec2 e=abs(p.xz-c.xz)/46.;float ed=1.-smoothstep(.34,.5,max(e.x,e.y));
 vec2 dv=p.xz-cameraPosition.xz;float d=length(dv);vec2 r=vec2(-dv.y,dv.x)/max(d,.01);float W=4.6+4.4*s.y,H=(1.25+1.1*s.w)*hi;p.xz+=r*W*position.x;float g=hgt_(p.xz),y=hgt_(p.xz-r*W*position.x);p.y=mix(g,y,.35)+H*(position.y*1.+.72);w=vec3(p.y-g,a*ed*smoothstep(3.,8.5,d)*fogA(d*.8),H);n=vec2(position.x*W,position.y*H)*.052+s.xz*7.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
`varying vec2 u,n;varying vec3 w;uniform vec4 K;uniform vec3 cl;uniform float T,sp;uniform sampler2D nz;
void main(){float e=(1.-u.x*u.x)*(1.-u.y*u.y);if(e<=0.||w.y<=0.)discard;float a=texture2D(nz,n+vec2(-T*(.010+sp*.012),T*.006)).r,b=texture2D(nz,n*2.3+vec2(-T*(.02+sp*.03),-T*.011)).r;float q=smoothstep(.30,.86,a*.68+b*.40+(e-.5)*.34);q*=smoothstep(0.,1.,e*1.5)*smoothstep(-.05,.75,w.x);q*=w.y*K.y;if(q<.004)discard;gl_FragColor=vec4(cl*(.94+.12*b)*q,q);}`),4);

/* ── 낱알 종류: a [그림,크기,뒤집힘,늘어남], b [흔들림,투명,발광,먼 점의 양], c 두 색, w 바람 비율, y 오르내림. f 비율만큼은 둘째 종류(a2…) ── */
const FL={
 snow:{a:[0,.055,0,0],b:[.24,1,0,.55],c:[0xffffff,0xe6effa],w:.8,y:-1.05},
 snowB:{a:[0,.092,0,.03],b:[.32,1,0,1],c:[0xffffff,0xe9f1fb],w:.85,y:-1.45},
 bliz:{a:[0,.070,0,.12],b:[.16,.9,0,1],c:[0xffffff,0xe2ecf7],w:1,y:-1.9},
 leaf:{a:[3,.155,1.7,0],b:[.46,1,0,0],c:[0xc83a18,0xe87a1e],w:.85,y:-.85,f:.42,a2:[4,.11,2,0],b2:[.46,1,0,0],c2:[0xf0b428,0xd98e18]},
 plum:{a:[2,.088,2.1,0],b:[.38,.98,0,.10],c:[0xfff0ea,0xf6b9bd],w:.9,y:-.62},
 cherry:{a:[2,.094,2.2,0],b:[.42,.98,0,.20],c:[0xffdce8,0xf9a9c6],w:.95,y:-.66},
 ash:{a:[5,.066,1.3,0],b:[.28,.88,0,.14],c:[0x55504f,0x968c84],w:.8,y:-.62,f:.24,a2:[6,.046,0,.10],b2:[.22,.9,.75,0],c2:[0xff6a1a,0xff9a34],y2:.95},
 ember:{a:[6,.048,0,.13],b:[.26,.95,.75,0],c:[0xff5a14,0xffa03a],w:.9,y:1.25,f:.42,a2:[5,.056,1.4,0],b2:[.26,.85,0,0],c2:[0x4a4040,0x83736a],y2:-.4},
 ash2:{a:[5,.070,1.5,0],b:[.26,.85,0,.14],c:[0x484142,0x8a7c76],w:.9,y:-.9,f:.32,a2:[6,.048,0,.13],b2:[.24,.95,.75,0],c2:[0xff4a14,0xff8a30],y2:1.1},
 fire:{a:[6,.105,0,0],b:[.95,.85,.8,0],c:[0xb8e64a,0xe2f07a],w:.12,y:.02},
 spray:{a:[0,.030,0,.10],b:[.14,.6,0,.22],c:[0xf4fbff,0xd6eaf5],w:1,y:-.75}};
function setFl(k){const e=FL[k],s=uB;s.a1.value.fromArray(e.a);s.b1.value.fromArray(e.b);s.c1.value.set(e.c[0]);s.d1.value.set(e.c[1]);const h=e.f?1:0;s.K.value.y=e.f||0;s.a2.value.fromArray(h?e.a2:e.a);s.b2.value.fromArray(h?e.b2:e.b);s.c2.value.set((h?e.c2:e.c)[0]);s.d2.value.set((h?e.c2:e.c)[1])}
setFl('snow');

/* ── 상태 ── */
const NUM=['o','F','sk','l','e','w','v','g','r','d','n','m','mh','q','a','t'],V3=['f','s','mc','dc'],A={fl:'',st:0,ql:1,wa:.7,ws:2,wx:0,wz:0,gs:0,lt:0,lp:0,snap:1,off:1,x:0,z:0,rc:'',tm:0,dt:0,bk:1};for(const k of NUM)A[k]=D[k];for(const k of V3)A[k]=[...D[k]];A.n=A.r=A.d=A.m=A.o=0;
const SV={f:new T.Color(),F:0,s:new T.Color(),i:0,tn:new T.Color(),tk:0,im:new T.Color(),x:1,ok:0};
const su=sky.material.uniforms;
// 안개·하늘·햇빛·밝기는 화면을 그리는 동안에만 바꾸고 그 자리에서 되돌림. 다른 파일은 늘 원래 값을 봄
function restore(){if(!SV.ok)return;SV.ok=0;sc.fog.color.copy(SV.f);sc.fog.far=SV.F;sun.color.copy(SV.s);sun.intensity=SV.i;su.tn.value.copy(SV.tn);su.tk.value=SV.tk;R.toneMappingExposure=SV.x;if(IMP)IMP.material.uniforms.sc.value.copy(SV.im)}
const cSun=new T.Color(.86,.93,1.02),FLC=new T.Color();
function apply(){const f=sc.fog,o=A.o,fl=A.lt;
 if(o<.004&&fl<.004&&A.sk<.004)return;SV.ok=1;SV.f.copy(f.color);SV.F=f.far;SV.s.copy(sun.color);SV.i=sun.intensity;SV.tn.copy(su.tn.value);SV.tk=su.tk.value;SV.x=R.toneMappingExposure;
 const c=f.color;c.r+=(A.f[0]-c.r)*o;c.g+=(A.f[1]-c.g)*o;c.b+=(A.f[2]-c.b)*o;f.far+=(Math.min(f.far,A.F)-f.far)*o;sun.color.lerp(cSun,o*(1-A.l)*.8);sun.intensity*=1+(A.l-1)*o;R.toneMappingExposure=SV.x*(1+(A.e-1)*o)*(1+fl*.18);
 {const u=su.tn.value,t=su.tk.value,k=Math.max(t,t+(A.sk-t)*o),e=k>.001?clamp(o*1.05,0,1):0;u.r+=(A.s[0]-u.r)*e;u.g+=(A.s[1]-u.g)*e;u.b+=(A.s[2]-u.b)*e;su.tk.value=k}
 if(fl>.004){const q=fl*.5;c.r+=(FLC.r-c.r)*q*.62;c.g+=(FLC.g-c.g)*q*.62;c.b=Math.min(c.b+(FLC.b-c.b)*q*.62,c.r);/* 푸른 값이 붉은 값보다 커지면 노을빛이 섞이므로 막음 */sun.color.lerp(FLC,q);sun.intensity+=fl*1.5;const u=su.tn.value;u.r+=FLC.r*fl*.9;u.g+=FLC.g*fl*.9;u.b+=FLC.b*fl*.9}
 if(IMP){const v=IMP.material.uniforms.sc.value;SV.im.copy(v);v.copy(sun.color).multiplyScalar(sun.intensity*.95)}}

/* ── 지금 있는 곳 ── */
const off=()=>!started||!S||!WX.on||P.x>500||RD.on||TW.on||PV.on&&PV.kind==='a'||SG.on&&SG.inz||document.documentElement.classList.contains('vch');/* 공성전·탑·레이드·비무·승리 연출에서는 끔 */
let rgK='';function where(){const w=bioW(P.x,P.z);let k='',m=0;if(w){w.forEach((v,i)=>{if(AMN[i]===rgK)v+=.12;if(v>m)m=v,k=AMN[i]})}if(m<.42){const g=regW(P.x,P.z);k='';m=0;NK.forEach((n,i)=>{const v=g[i]+(n===rgK?.1:0);if(v>m)m=v,k=n})}return k}
let wT=0,want=WT_.clear,said={};
function choose(){const r=where();if(r!==rgK)rgK=r;const f=WX.force,id=f&&WT_[f]?f:pickW(r);WX.reg=r;if(want.id!==id||!WX.cur){want=WT_[id];WX.cur=id;WX.w=want;chip();const k=id+Math.floor(Date.now()/1000/SLOT+RK.indexOf(r)*.37);if(want.sv&&!said[k]){said[k]=1;log(want.say+'. 날씨가 갤 때까지 사냥 경험치 +10%')}}}
/* ── 천둥번개 ── */
function bolt(){FLC.set(want.tc);if(want.id==='volt')FLC.setRGB(.62,.34,.30);A.lp=.001;const a=Math.atan2(U.FW.value.x,U.FW.value.z)+rnd(-.34,.34)*Math.min(1.6,cam.aspect+.25),d=rnd(85,150),x=cam.position.x+Math.sin(a)*d,z=cam.position.z+Math.cos(a)*d;
 uA.BP.value.set(x,Math.min(24,hgt(clamp(x,-470,470),clamp(z,-470,470)))-2,z);uA.BC.value.set(want.tc);uA.B4.value.set(0,Math.random()*50,d*.2,d*.62);thunder(d/150)}

/* ── 매 화면 ── */
function step_(dt){if(off()){if(BIO.t<-1e3)BIO.t=0}else BIO.t=-1e6;/* 예전 지역 입자는 새 날씨가 대신함 */{const m=performance.now();w0(dt,now);WX.b0+=performance.now()-m}A.dt=Math.min(.2,A.dt+dt);
 if(off()){if(!A.off){A.off=1;for(const k of['o','r','d','n','m','w','q','a','t','lt'])A[k]=0;mA.visible=mB.visible=mC.visible=false;WX.cur=null;chip()}wxSnd(dt);return}
 if(A.off){A.off=0;A.snap=1;rgK='';wT=0}
 if(Math.abs(P.x-A.x)+Math.abs(P.z-A.z)>40)A.snap=1;A.x=P.x;A.z=P.z;if((wT-=dt)<0||A.snap){wT=.6;choose()}
 const W=want,e=A.snap?1:1-Math.exp(-dt*.42);if(A.snap)A.lp=A.lt=0;A.snap=0;
 for(const k of NUM){if(k==='n'||k==='r'||k==='d')continue;A[k]+=(W[k]-A[k])*e}for(const k of V3)for(let i=0;i<3;i++)A[k][i]+=(W[k][i]-A[k][i])*e;
 {let c=0;for(const b of BS)if(!b.dead&&Math.hypot(b.x-P.x,b.z-P.z)<30){c=1;break}A.bk+=((c?.45:1)-A.bk)*Math.min(1,dt)}/* 우두머리 곁에서는 옅게 */
 // 낱알·줄기 종류가 바뀌면 먼저 사라진 뒤 새로 나타남
 {const t=W.n&&W.k===A.fl?W.n:0;A.n+=(t-A.n)*(e===1?1:Math.min(1,dt*(t>A.n?.5:.8)));if(W.n&&W.k!==A.fl&&(A.n<.03||e===1)){A.fl=W.k;setFl(A.fl);A.n=e===1?W.n:0}
  const sm=W.d?1:W.r?0:A.st,v=sm===A.st?(sm?W.d:W.r):0;A.r+=(v-A.r)*(e===1?1:Math.min(1,dt*(v>A.r?.45:.7)));if(sm!==A.st&&(A.r<.03||e===1)){A.st=sm;A.r=e===1?(sm?W.d:W.r):0}}
 // 모든 효과가 함께 타는 바람
 const T_=now,gg=Math.max(0,Math.sin(T_*.41)+.7*Math.sin(T_*.93+1.3)+.45*Math.sin(T_*1.9+.4)-.25)/1.7;A.gs+=(gg-A.gs)*Math.min(1,dt*2);const an=.95+.42*Math.sin(T_*.017)+.16*Math.sin(T_*.13),v=A.v*(1-.25*A.g+A.gs*A.g*1.5);A.ws=v;WX.wet=A.w*A.o;A.wx=Math.sin(an)*v;A.wz=Math.cos(an)*v;WX.wind=v;
 // 천둥
 if(A.lp>0){A.lp+=dt;const q=A.lp;A.lt=(calm?.2:want.id==='volt'?.5:.85)*(q<.07?q/.07:q<.16?1-(q-.07)*8:q<.22?.28+(q-.16)*9:Math.max(0,.82*Math.exp(-(q-.22)*6.5)));if(q>1.2)A.lp=A.lt=0}else if(W.t&&A.o>.75&&Math.random()<dt*W.t)bolt();
 uA.B4.value.x=calm?0:Math.min(1,A.lt*1.25)*(A.lp<.5?1:0);wxSnd(dt)}
{const r0=render;render=(...a)=>{if(A.off)return r0(...a);const t=performance.now();apply();draw(A.dt);A.dt=0;WX.ms+=performance.now()-t;try{return r0(...a)}finally{restore()}}}
const wr=(v,b)=>v-Math.floor(v/b)*b,adv=(o,x,y,z,dt,B)=>{o.x=wr(o.x+x*dt,B.x*16);o.y=wr(o.y+y*dt,B.y*16);o.z=wr(o.z+z*dt,B.z*16)},M46={x:46,y:1,z:46};let bs=0;
function draw(dt){const f=sc.fog.color,cw=cam.matrixWorld.elements,fx_=-cw[8],fz=-cw[10],l=Math.hypot(fx_,fz)||1;
 A.ql+=(clamp(Q*1.05,.34,1)*(W*H<430000?.86:1)-A.ql)*Math.min(1,dt*2);U.T.value=now%7200;U.C.value.copy(cam.position);U.FW.value.set(fx_/l,0,fz/l);U.G.value.set(P.x+fx_/l*2.5,0,P.z+fz/l*2.5);U.ff.value=sc.fog.far;U.fc.value.copy(f);U.px.value=2*Math.tan(cam.fov*.00873)/H;if(!U.hf.value)U.hf.value=WM.hf;U.wl.value=rgK==='swamp'?SWY:rgK==='coast'?SEAY:-60;
 // 화면이 좁으면 상자도 좁혀 같은 수로 더 촘촘하게
 const as=clamp(cam.aspect,.45,1.9),bx=Math.round(8+5*as);if(bx!==bs){bs=bx;uA.BX.value.set(bx+3,12,bx+3);uB.BX.value.set(bx,8,bx)}
 const wx=A.wx,wz=A.wz,li=clamp((f.r+f.g+f.b)/3*.75+.42,.45,1)+A.lt*.2;
 {const n=A.r*A.ql*A.bk,on=n>.012||uA.B4.value.x>.01;mA.visible=on;uA.lq.value=uB.lq.value=A.ql>.72?1:0;if(on){mA.geometry.instanceCount=Math.max(NV+1,Math.min(NA,Math.ceil(n*NA)+1));const s=A.st,v=uA.V.value;if(s)v.set(wx*1.25,-.5+Math.sin(now*1.7)*.35,wz*1.25);else v.set(wx*.62,-15-3*A.r,wz*.62);adv(uA.O.value,v.x,v.y,v.z,dt,uA.BX.value);uA.sm.value=s;const K=uA.K.value;if(s){K.set(n,.4+A.v*.06,.008,.42+.2*A.r);uA.cl.value.setRGB(A.dc[0],A.dc[1],A.dc[2])}else{K.set(n,.55+.6*A.r,.0085,.95+.35*A.r);uA.cl.value.setRGB(f.r*.42+.50,f.g*.42+.52,f.b*.42+.545)}}}
 {const n=A.n*A.ql*A.bk,on=n>.012&&!!A.fl;mB.visible=on;if(on){const E=FL[A.fl];mB.geometry.instanceCount=Math.min(NB_,Math.ceil(n*NB_)+1);const u=uB,a=u.V1.value,b=u.V2.value;a.set(wx*E.w,E.y,wz*E.w);b.set(wx*E.w,E.y2===undefined?E.y:E.y2,wz*E.w);adv(u.O1.value,a.x,a.y,a.z,dt,u.BX.value);adv(u.O2.value,b.x,b.y,b.z,dt,u.BX.value);u.K.value.x=n;u.li.value=li}}
 {const on=A.m>.012;mC.visible=on;if(on){const k=clamp(A.ql*1.1,.45,1);mC.geometry.instanceCount=Math.ceil(NC*k);uC.K.value.set(k,A.m*A.bk,0,0);adv(uC.O.value,wx*.55,0,wz*.55,dt,M46);uC.hi.value=A.mh;uC.sp.value=A.ws;const g=A.lt*.25;uC.cl.value.setRGB(A.mc[0]+(FLC.r-A.mc[0])*g,A.mc[1]+(FLC.g-A.mc[1])*g,A.mc[2]+(FLC.b-A.mc[2])*g)}}}

/* ── 소리 ── */
const SN={g:null,b:{},s:{},t:0,p:{}};
const sLoad=k=>SN.p[k]||(SN.p[k]=fetch(`wx_${k}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>AC.decodeAudioData(b)).then(b=>SN.b[k]=b).catch(()=>{setTimeout(()=>delete SN.p[k],3e4)}));
function wxSnd(dt){if(typeof AC==='undefined'||!AC||AC.state!=='running'||(SN.t-=dt)>0)return;SN.t=.3;const t=AC.currentTime,sl=mute||document.hidden||A.off;if(!SN.g){SN.g=AC.createGain();SN.g.gain.value=0;SN.g.connect(AC.destination)}SN.g.gain.setTargetAtTime(sl?0:VOL.a*.55,t,.35);
 for(const[k,v0]of[['rain',A.q],['wind',A.a*(.62+.5*A.gs*A.g+.0)]]){const v=sl||!VOL.a?0:v0,e=SN.s[k];if(v>.02&&!e){if(SN.b[k]){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=SN.b[k];s.loop=true;s.loopStart=.3;s.loopEnd=18.3;g.gain.value=0;s.connect(g).connect(SN.g);s.start(t,.3+Math.random()*17);SN.s[k]={s,g,z:0}}else sLoad(k)}if(e){e.g.gain.setTargetAtTime(v,t,.9);e.z=v>.01?0:e.z+.3;if(e.z>6){try{e.s.stop()}catch{}e.g.disconnect();delete SN.s[k]}}}if(!sl&&want.t)sLoad('thunder')}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&SN.g)SN.g.gain.cancelScheduledValues(AC.currentTime),SN.g.gain.setValueAtTime(0,AC.currentTime)});
function thunder(d){if(typeof AC==='undefined'||!AC||AC.state!=='running'||mute||!VOL.a||!SN.g||document.hidden)return;const b=SN.b.thunder;if(!b)return void sLoad('thunder');const k=Math.floor(rnd(3)),s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter(),t=AC.currentTime+.25+d*1.9;s.buffer=b;s.playbackRate.value=rnd(.88,1.08);f.type='lowpass';f.frequency.value=7500-5600*d;g.gain.value=1.05-.45*d;s.connect(f).connect(g).connect(SN.g);s.start(t,.05+k*8,7.6)}

/* ── 화면 표시 ── */
let cE=null;
const IC={rain:'M5 12a4 4 0 0 1 .6-7.9A5.5 5.5 0 0 1 16 5.200a3.500 3.500 0 0 1 .6 6.800zM7 15l-1.500 4M11.500 15l-1.500 4M16 15l-1.500 4',storm:'M5 11a4 4 0 0 1 .6-7.900A5.500 5.500 0 0 1 16 4.200a3.500 3.500 0 0 1 .6 6.800M12 9l-3.500 5.500h4L10 21M5.500 14l-1.500 4M18 14l-1.500 4',snow:'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500',wind:'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2.500 2.500 0 1 1-2.500 2.500',fog:'M4 7h13M7 11h13M4 15h12M8 19h12',sun:'M12 8a4 4 0 1 0 .01 0M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.800 1.800M17.200 17.200L19 19M5 19l1.800-1.800M17.200 6.800L19 5',leaf:'M5 19C4 10 9 4 20 4c0 11-6 16-13 14M5 21c2-6 5-9 9-11',bug:'M12 3l1.8 7.200L21 12l-7.200 1.800L12 21l-1.800-7.200L3 12l7.200-1.800z',fire:'M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-6 1-10'},
 IK={clear:'sun',heat:'sun',kclear:'sun',leaf:'leaf',petal:'leaf',cherry:'leaf',rain:'rain',drizzle:'rain',bogr:'rain',storm:'storm',squall:'storm',volt:'storm',snow1:'snow',snow2:'snow',bliz:'snow',dust:'wind',sandy:'wind',sand:'wind',sea:'wind',fog:'fog',mist:'fog',bog:'fog',cloud:'fog',fire:'bug',ash:'fire',ember:'fire'},
 IT={sun:'#ffd66a',leaf:'#ffb0b8',rain:'#8fd0ff',storm:'#ffe36a',snow:'#e4f4ff',wind:'#f0cf94',fog:'#cfd8e0',fire:'#ff9a50',bug:'#d8f07a'};
function chip(){if(!cE){const h=$('hud');if(!h)return;const s=document.createElement('style');s.textContent=`#wxc{position:absolute;right:6px;top:116px;width:100px;box-sizing:border-box;z-index:2;display:flex;justify-content:center;align-items:center;gap:4px;height:19px;padding:0 4px 0 2px;pointer-events:none;font:700 12.5px/19px var(--go);color:#e8eef8;background:#0a0e17c8;border-radius:10px;text-shadow:0 1px 2px #000;white-space:nowrap}#wxc[hidden]{display:none}#wxc svg{width:15px;height:15px;flex:none;fill:none;stroke:var(--w);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}#wxc.sv{color:#ffe4a8;box-shadow:inset 0 0 0 1px #d8a850b0}#hud:is(.tw,.rd,.sg) #wxc{display:none}@media (min-height:561px),(max-width:559px){#wxc:not([hidden])~#war,#hud:has(#wxc:not([hidden])) #war{top:136px}}`;document.head.append(s);cE=document.createElement('div');cE.id='wxc';h.append(cE)}
 const w=WX.w;if(!WX.cur||!w){cE.hidden=true;return}cE.hidden=false;const i=IK[w.id]||'sun';cE.style.setProperty('--w',IT[i]);cE.classList.toggle('sv',!!w.sv);cE.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[i]}"/></svg><span>${w.n_}</span>`;cE.setAttribute('aria-label','날씨 '+w.n_)}

/* ── 잇기 ── */
const w0=worldTick;worldTick=(dt,t)=>{const m=performance.now(),b=WX.b0;step_(dt);WX.ms+=performance.now()-m-(WX.b0-b)};
// 거친 날씨에는 사냥 경험치 +10%
{let inK=0;const s0=slay,g0=gain;slay=(m,cr)=>{inK=1;try{s0(m,cr)}finally{inK=0}};gain=(x,g)=>g0(inK&&WX.cur&&want.sv?Math.round(x*1.1):x,g)}
{const f0=warmFx;warmFx=()=>{const l=[mA,mB,mC];for(const m of l)m.visible=true;try{f0()}finally{for(const m of l)m.visible=false}}}
for(const m of[mA,mB,mC])m.visible=false;
WX.A=A;WX.meshes=[mA,mB,mC];WX.bolt=bolt;WX.snap=()=>{A.snap=1;WX.cur=null};WX.set=k=>{WX.force=k;WX.snap()};
})();
