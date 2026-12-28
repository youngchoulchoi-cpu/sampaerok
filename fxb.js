/* ── 효과 묶어 그리기 ──
   같은 종류의 효과 조각을 하나로 묶어 한 번에 그립니다. 모양·색·움직임은 그대로이고 그리는 횟수만 줄어듭니다. */
const FXB={on:true,calls:0};
{const off=()=>typeof OPT!=='undefined'&&OPT.fb===0;
 // 양면 투명 재료는 엔진이 두 번 그리며 매번 재료를 다시 계산함: 더하기 방식 재료는 한 번이면 같은 결과
 const h0=function(r,s,c,g,m){if(m.transparent&&m.side===2&&m.blending!==1){m.transparent=false;m.userData.sp=1}},h1=function(r,s,c,g,m){if(m.userData.sp){m.userData.sp=0;m.transparent=true}};
 const one=o=>{o.onBeforeRender=h0;o.onAfterRender=h1;return o};FXB.one=one;
 // 무기·칭호·탈것에 붙은 효과도 모두 한 번에 그림 (전에는 유저 한 명마다 스무 조각을 두 번씩, 매번 재료를 새로 준비하며 그렸음). 얼음처럼 속이 비치는 덩어리만 앞뒤를 나눠 그림
 T.ShaderMaterial.prototype.onBeforeRender=function(){if(this.transparent&&this.side===2&&this.blending===T.CustomBlending&&!this.depthWrite&&FXB.solo!==false&&this.userData.pk!=='sice'&&!(this.defines&&this.defines.K===FXK.ice)){this.transparent=false;this.userData.s1=1}};
 {const b0=R.renderBufferDirect;R.renderBufferDirect=function(c,s,g,m,o,q){const l=o.userData.lm;if(l&&l.lod>0&&(m.isMeshDepthMaterial||m.side===1&&m.transparent/* 머리카락 뒷면 */||l.lod>1&&m.userData.s1)){if(m.userData.s1){m.userData.s1=0;m.transparent=true}return}try{return b0.call(this,c,s,g,m,o,q)}finally{if(m.userData.s1){m.userData.s1=0;m.transparent=true}}}}
 const e0=eff;eff=(g,m,...a)=>{const o=e0(g,m,...a);if(!(m.userData.pk==='sice'))one(o);return o};
 const t0=trailFor;trailFor=(...a)=>{const t=t0(...a);if(t&&t.m)one(t.m);return t};
 const VS0='flat varying float k,op,sd;flat varying vec3 c1,c2;varying vec2 u;varying vec3 N,E,W;uniform float t;uniform sampler2D n;attribute vec4 iA;attribute vec3 iC,iD;\n';
 const FS=FXF.replace('uniform float k,t,op,sd;uniform vec3 c1,c2;','uniform float t;flat varying float k,op,sd;flat varying vec3 c1,c2;');
 const VI=VS0+`#ifdef GR
uniform highp sampler2D hT_;
#endif
void main(){k=iA.x;op=iA.y;sd=iA.z;c1=iC;c2=iD;u=uv;vec3 p=position;
#ifdef GR
 p.y=texelFetch(hT_,ivec2(gl_VertexID,int(iA.w+.5)),0).r;
#endif
#if K==3
 float q=texture2D(n,position.xy*.33+vec2(sd,k*.35)).r+texture2D(n,position.zy*.41+vec2(k*.3,sd)).g*.7;p+=normal*(q-.8)*.75;
#endif
 mat4 M=modelMatrix*instanceMatrix;vec4 w=M*vec4(p,1.);W=w.xyz;vec4 v=viewMatrix*w;mat3 a=mat3(viewMatrix)*mat3(M);N=normalize(mat3(cross(a[1],a[2]),cross(a[2],a[0]),cross(a[0],a[1]))*normal+vec3(0.,0.,1e-9));E=-v.xyz;gl_Position=projectionMatrix*v;}`;
 const VR=VS0+'void main(){k=iA.x;op=iA.y;sd=iA.z;c1=iC;c2=iD;u=uv;W=vec3(iA.w);N=E=vec3(.577);gl_Position=projectionMatrix*(viewMatrix*vec4(position,1.));}';
 const GN=gridG.attributes.position.count,GH=128,hD=new Float32Array(GN*GH),hX=new T.DataTexture(hD,GN,GH,T.RedFormat,T.FloatType);hX.internalFormat='R32F';hX.magFilter=hX.minFilter=T.NearestFilter;hX.generateMipmaps=false;hX.needsUpdate=true;let rows=1;
 const B={},LB=[],geo=new Map([[arcG,'a'],[ballG,'b'],[cylF,'c'],[cylG,'d'],[cryG,'e'],[flat,'f']]),warm=new Set();
 const mat=(kd,v,o)=>{const K=FXK[kd],m=new T.ShaderMaterial({...PREM,defines:{K,...(v===VR?{RB:1}:{}),...(o.gr?{GR:1}:{})},uniforms:{t:FT,n:{value:noiseT},m:{value:o.map||null},hT_:{value:hX}},vertexShader:v,fragmentShader:FS});if(o.off){m.polygonOffset=true;m.polygonOffsetFactor=m.polygonOffsetUnits=-4}m.depthTest=o.dt!==false;return m};
 const dyn=a=>{a.setUsage(T.DynamicDrawUsage);return a};
 const add=(b,ro,kd)=>{b.m.frustumCulled=false;b.m.renderOrder=ro;b.m.layers.enable(1);b.m.matrixAutoUpdate=false;b.m.visible=false;if(kd!=='ice')one(b.m);sc.add(b.m);LB.push(b);return b};
 const inst=(key,kd,g,ro,o,cap=128)=>{const q=new T.BufferGeometry();q.setIndex(g.index);for(const a of['position','normal','uv'])q.setAttribute(a,g.attributes[a]);const b={key,kd,g,ro,o,cap,n:0,L:[],A:dyn(new T.InstancedBufferAttribute(new Float32Array(cap*4),4)),C:dyn(new T.InstancedBufferAttribute(new Float32Array(cap*3),3)),D:dyn(new T.InstancedBufferAttribute(new Float32Array(cap*3),3))};q.setAttribute('iA',b.A);q.setAttribute('iC',b.C);q.setAttribute('iD',b.D);b.m=new T.InstancedMesh(q,mat(kd,VI,o),cap);dyn(b.m.instanceMatrix);b.M=b.m.instanceMatrix;return B[key]=add(b,ro,kd)};
 const RV=4096,rib=(key,kd,ro,o)=>{const q=new T.BufferGeometry(),b={key,kd,rib:1,n:0,v:0,x:0};const at=(n,s)=>{const a=dyn(new T.BufferAttribute(new Float32Array(RV*s),s));q.setAttribute(n,a);return a};b.P=at('position',3);b.U=at('uv',2);b.A=at('iA',4);b.C=at('iC',3);b.D=at('iD',3);b.X=dyn(new T.BufferAttribute(new Uint16Array(RV*3),1));q.setIndex(b.X);b.m=new T.Mesh(q,mat(kd,VR,o));return B[key]=add(b,ro,kd)};
 // 이 효과가 묶을 수 있는 종류인지 처음 한 번만 판단
 const cls=f=>{const m=f.m,mt=m.material,pk=mt.userData&&mt.userData.pk;if(!pk||pk[0]!=='s'||m.children.length||f.p!==sc||!mt.uniforms)return null;const kd=pk.slice(1),g=m.geometry,o={off:mt.polygonOffset,dt:mt.depthTest,map:mt.uniforms.m.value},sx='|'+m.renderOrder+'|'+(o.off?1:0)+(o.dt?1:0)+(o.map?o.map.id:'');
  if(kd==='rib'||kd==='bolt'){if(!g.userData.gp||g.attributes.al===undefined||m.position.lengthSq()>0||m.scale.x!==1||m.rotation.x||m.rotation.y||m.rotation.z)return null;const key='R'+kd+sx;return B[key]||rib(key,kd,m.renderOrder,o)}
  let gk=geo.get(g);const gr=g===gridG||g.userData.gp===gPool;if(!gk&&!gr)return null;if(!warm.has((gr?'G':'I')+kd))return null;if(gr){let r=0;if(g!==gridG){r=g.userData.row;if(r===undefined){if(rows>=GH)return null;r=g.userData.row=rows++}const p=g.attributes.position.array;for(let i=0;i<GN;i++)hD[r*GN+i]=p[i*3+1];hX.needsUpdate=true}m.userData.row=r;o.gr=1;gk='G'}
  const key=gk+kd+sx;return B[key]||inst(key,kd,gr?gridG:g,m.renderOrder,o)};
 const put=(b,m)=>{if(b.n>=b.cap)return;const i=b.n++,u=m.material.uniforms,A=b.A.array,C=b.C.array,D=b.D.array;m.updateMatrix();m.matrix.toArray(b.M.array,i*16);A[i*4]=u.k.value;A[i*4+1]=u.op.value;A[i*4+2]=u.sd.value;A[i*4+3]=m.userData.row||0;const c=u.c1.value,d=u.c2.value;C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b;D[i*3]=d.r;D[i*3+1]=d.g;D[i*3+2]=d.b};
 const putR=(b,m)=>{const g=m.geometry,p=g.attributes.position.array,al=g.attributes.al.array,uv=g.attributes.uv.array,n=al.length,v=b.v;if(v+n>RV)return;const u=m.material.uniforms,c=u.c1.value,d=u.c2.value,k=u.k.value,op=u.op.value,sd=u.sd.value,A=b.A.array,C=b.C.array,D=b.D.array;b.P.array.set(p,v*3);b.U.array.set(uv,v*2);for(let i=0;i<n;i++){const a=(v+i)*4,e=(v+i)*3;A[a]=k;A[a+1]=op;A[a+2]=sd;A[a+3]=al[i];C[e]=c.r;C[e+1]=c.g;C[e+2]=c.b;D[e]=d.r;D[e+1]=d.g;D[e+2]=d.b}const X=b.X.array;let x=b.x;for(let i=0;i<n-2;i+=2){const s=v+i;X[x++]=s;X[x++]=s+1;X[x++]=s+2;X[x++]=s+1;X[x++]=s+3;X[x++]=s+2}b.x=x;b.v+=n;b.n++};
 const up=(a,n)=>{a.updateRange.offset=0;a.updateRange.count=n;a.needsUpdate=true};
 const dst=(a,b)=>b.position.distanceToSquared(cam.position)-a.position.distanceToSquared(cam.position);
 FXB.build=()=>{for(const b of LB){b.n=b.v=b.x=0}if(FXB.on){for(const f of fx){const m=f.m;if(!m)continue;let b=m.userData.fb;if(b===undefined){b=m.userData.fb=m.parent===sc?cls(f):null;if(b)m.layers.set(31)}if(!b||!m.visible||m.parent!==sc)continue;if(b.rib)putR(b,m);else if(b.kd==='ice')b.L.push(m);else{if(b.n>=b.cap)grow(b);put(m.userData.fb=B[b.key],m)}}}
  FXB.calls=0;for(const b of LB){if(b.L&&b.L.length){b.L.sort(dst);for(const m of b.L)put(b,m);b.L.length=0}b.m.visible=b.n>0;if(!b.n)continue;FXB.calls++;if(b.rib){up(b.P,b.v*3);up(b.U,b.v*2);up(b.A,b.v*4);up(b.C,b.v*3);up(b.D,b.v*3);up(b.X,b.x);b.m.geometry.setDrawRange(0,b.x)}else{b.m.count=b.n;up(b.M,b.n*16);up(b.A,b.n*4);up(b.C,b.n*3);up(b.D,b.n*3)}}};
 const grow=b=>{const n=inst(b.key,b.kd,b.g,b.ro,b.o,b.cap*2);LB.splice(LB.indexOf(b),1);n.n=b.n;n.M.array.set(b.M.array);n.A.array.set(b.A.array);n.C.array.set(b.C.array);n.D.array.set(b.D.array);sc.remove(b.m);b.m.geometry.dispose();b.m.material.dispose();b.m.dispose()};
 const w0=warmFx;warmFx=()=>{w0();if(!R.capabilities.isWebGL2){FXB.on=false;return}
  const N=[];for(const[k,o]of[['ring',{}],['circ',{map:circT}],['crack',{map:crackT}],['disc',{}]]){warm.add('G'+k);N.push(inst('G'+k+'|3|11'+(o.map?o.map.id:''),k,gridG,3,{off:true,dt:true,map:o.map||null,gr:1}))}
  for(const[k,g]of[['arc',arcG],['pillar',cylF],['ball',ballG],['dome',ballG],['beam',cylF],['ice',cryG],['disc',flat]]){warm.add('I'+k);N.push(inst(geo.get(g)+k+'|6|01',k,g,6,{off:false,dt:true,map:null}))}
  for(const k of['rib','bolt'])N.push(rib('R'+k+'|6|01',k,6,{off:false,dt:true,map:null}));
  for(const b of N){b.m.visible=true;if(b.rib)b.m.geometry.setDrawRange(0,6);else{b.m.count=1;b.M.array[15]=1}}
  const rt=new T.WebGLRenderTarget(16,16);R.setRenderTarget(rt);R.render(sc,cam);R.setRenderTarget(null);rt.dispose();for(const b of N)b.m.visible=false};
 const r0=render;let dirty_=0;render=(...a)=>{dirty_=0;FXB.build();return r0(...a)};
 // 아이템·얼굴 그림은 같은 화면판에 잠깐 그려 찍음: 찍은 직후 전장을 다시 그려 검게 번쩍이지 않게 함
 const s0=snap;snap=(...a)=>{const c=s0(...a);if(!dirty_&&started){dirty_=1;Promise.resolve().then(()=>{if(dirty_&&started)render()})}return c}}
