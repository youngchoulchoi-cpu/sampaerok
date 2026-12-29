/* ── 헛일 걷어내기 ──
   보이는 모습은 그대로 두고, 화면에 안 나오는 계산과 만들고 버리는 일을 없앰 */
const PFX={pool:new Map(),n:0,hit:0,mk:0,cul:0,on:true};
{// 1) 셰이더를 만들 때마다 멈춰 서서 오류 검사를 기다리지 않음
 R.debug.checkShaderErrors=false;
 // 2) 장애물은 4미터 칸으로 나눠 두고 가까운 것만 비교 (전에는 움직일 때마다 2천 개를 전부 비교)
 {let G=null;const C=4,E=[],dirty=()=>{G=null},p0=Array.prototype.push,s0=Array.prototype.splice;
  Object.defineProperty(OBS,'push',{value(...a){G=null;return p0.apply(this,a)},enumerable:false,configurable:true});Object.defineProperty(OBS,'splice',{value(...a){G=null;return s0.apply(this,a)},enumerable:false,configurable:true});
  const mk=()=>{G=new Map();G.n=OBS.length;for(const b of OBS){const r=b[2]+1.6,x0=Math.floor((b[0]-r)/C),x1=Math.floor((b[0]+r)/C),z0=Math.floor((b[1]-r)/C),z1=Math.floor((b[1]+r)/C);for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){const k=i*4099+j;let l=G.get(k);if(!l)G.set(k,l=[]);l.push(b)}}};
  const near_=(x,z)=>{if(!G||G.n!==OBS.length)mk();return G.get(Math.floor(x/C)*4099+Math.floor(z/C))||E};PFX.near=near_;PFX.dirty=dirty;
  slide1=(o,dx,dz,r)=>{if(walk(o.x+dx,o.z+dz)){o.x+=dx;o.z+=dz}const L=Math.hypot(dx,dz);for(const b of near_(o.x,o.z)){const x=o.x-b[0],z=o.z-b[1],m=b[2]+r;if(x>m||x<-m||z>m||z<-m)continue;const d=Math.hypot(x,z);if(d<m&&d>.001){const s=(x*dz-z*dx)>0?1:-1;o.x=b[0]+x/d*m-z/d*s*L*.7;o.z=b[1]+z/d*m+x/d*s*L*.7}}}}
 // 3) 합쳐 그리는 적은 원래 부품(안 보이는 30여 개)을 떼어 둠
 const strip=o=>{if(o.sp_||!o.bt||!o.mg||o.mg.indexOf(o.bt)<0)return;o.sp_=1;for(const k in o.parts){const p=o.parts[k];if(p.parent&&!p.visible)p.parent.remove(p)}for(const q of o.bh||[])if(!q.children.length&&q.parent)q.parent.remove(q)};
 // 4) 쓰러진 적의 모형은 버리지 않고 두었다가 같은 적이 나올 때 다시 씀
 const keyOf=p=>p.low&&!p.raw?JSON.stringify(p):null,CAP=30;
 PFX.take=k=>{const l=PFX.pool.get(k);if(!l||!l.length)return null;PFX.n--;PFX.hit++;return l.pop()};
 PFX.give=g=>{const o=g.userData.pm;if(!o||!PFX.on)return false;if(o.pooled)return true;if(PFX.n>=CAP){for(const[k,l]of PFX.pool)if(l.length&&k!==o.pk){const x=l.shift();x.g.userData.pm=null;x.pooled=0;PFX.n--;GCB.q.add(x.g);break}if(PFX.n>=CAP)return false}
  try{dropTrail(o)}catch{}AUR.delete(o);if(o.cloth)CAPES.delete(o.cloth);if(!PFX.pool.has(o.pk))PFX.pool.set(o.pk,[]);PFX.pool.get(o.pk).push(o);o.pooled=1;PFX.n++;return true};
 const wake=o=>{o.pooled=0;const g=o.g,m=o.m,t=o.m0;g.position.set(0,0,0);g.rotation.set(0,0,0);g.visible=true;m.position.copy(t[0]);m.quaternion.copy(t[1]);m.scale.copy(t[2]);o.dead=0;o.lock=0;o.run=0;o.rev=0;o.bow=0;o.cul=0;o.cad=0;resetAnim(o);for(const k in o.bones){const b=o.bones[k];if(b.userData.q)b.quaternion.copy(b.userData.q)}play(o,'idle',0);const U=o.wp&&o.wp.userData;if(U&&(U.fl.length||U.tier||U.tas)||o.arm)AUR.add(o);if(o.cloth&&o.cloth.m.visible){o.cloth.ok=0;o.cloth.off=0;CAPES.add(o.cloth)}return o};
 {const m0=makeChar;let from=null;makeChar=async p=>{const k=from===p?keyOf(p):null;from=null;if(k){const o=PFX.take(k);if(o){wake(o);return o}}PFX.mk++;const o=await m0(p);o.m0=[o.m.position.clone(),o.m.quaternion.clone(),o.m.scale.clone()];if(k){o.pk=k;o.g.userData.pm=o}return o};
  const s0=spawnModel;spawnModel=u=>{if(u.o||u.busy)return;from=u.horn||u.boss||u.br||u.gd?null:u.opt;const r=s0(u);from=null;return r}}
 // 5) 화면 밖에 있는 사람과 적은 그리지도, 뼈를 계산하지도 않음
 const FR=new T.Frustum(),PM=new T.Matrix4(),SP=new T.Sphere(),hid=[];
 const cull=(o,x,y,z,s)=>{if(!o||!o.g||!o.g.visible||!o.g.parent)return;strip(o);SP.center.set(x,y+1.1*s,z);SP.radius=2.9*s;if(FR.intersectsSphere(SP))o.cul=0;else{o.cul=1;o.g.visible=false;o.g.matrixWorldAutoUpdate=false;hid.push(o.g)}};
 {const r0=render;render=(...a)=>{if(PFX.on&&started){cam.updateMatrixWorld();PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);FR.setFromProjectionMatrix(PM);for(const u of units)if(u.o)cull(u.o,u.x,u.o.g.position.y,u.z,u.o.g.scale.x||1);for(const q of peers.values())if(q.m)if(q.m.lod>2&&q.m.g.visible&&q.m.g.parent){/* 몹시 붐빌 때 먼 유저는 이름만 */q.m.cul=1;q.m.g.visible=false;q.m.g.matrixWorldAutoUpdate=false;hid.push(q.m.g)}else cull(q.m,q.m.g.position.x,q.m.g.position.y,q.m.g.position.z,q.mt||q.v?2:1.2);if(typeof SG!=='undefined'&&SG.al)for(const m of SG.al)if(m.o)cull(m.o,m.o.g.position.x,m.o.g.position.y,m.o.g.position.z,1)}
   PFX.cul=hid.length;try{return r0(...a)}finally{for(const g of hid){g.visible=true;g.matrixWorldAutoUpdate=true}hid.length=0}}}
 {const a0=anim;anim=(o,sp,t,dt)=>{if(o.cul&&!o.dead&&PFX.on){o.cad=(o.cad||0)+dt;if(o.lock>0){o.lock-=dt;if(o.lock<=0)o.hit=null}return}if(o.cad){dt+=Math.min(.25,o.cad);o.cad=0}return a0(o,sp,t,dt)};
  const c0=capeRun;capeRun=(c,dt,t)=>{if(c.o.cul&&PFX.on){c.ok=0;return}return c0(c,dt,t)}}
 // 6) 빛 번짐을 위해 한 번 더 그릴 때: 자리 계산을 되풀이하지 않고, 조명 상태를 따로 기억함
 //    (전에는 두 번 그릴 때마다 조명 수가 달라져 조명을 받는 모든 재질을 화면마다 다시 계산했음)
 {const r0=R.render.bind(R),B2=Object.create(sc);Object.defineProperty(B2,'matrixWorldAutoUpdate',{value:false,writable:true});R.render=(s,c)=>{if(s===sc&&BLM.value===1&&PFX.on)return r0(B2,c);if(s===sc&&SHH.on&&(SHH.n^=1)){const m=R.shadowMap,a=m.autoUpdate;m.autoUpdate=false;try{return r0(s,c)}finally{m.autoUpdate=a}}return r0(s,c)};
  // 같은 재질을 서로 다른 설정으로 번갈아 쓰지 않도록 쓰임새마다 짝을 따로 둠
  const TW_=new WeakMap(),twin=m=>{let b=TW_.get(m);if(!b){const u=m.uniforms;m.uniforms={};b=m.clone();m.uniforms=u;b.uniforms=u;b.userData=m.userData;TW_.set(m,b);m.addEventListener('dispose',()=>{b.dispose();TW_.delete(m)})}b.side=m.side;b.transparent=m.transparent;b.blending=m.blending;b.depthWrite=m.depthWrite;b.depthTest=m.depthTest;b.visible=m.visible;b.polygonOffset=m.polygonOffset;b.polygonOffsetFactor=m.polygonOffsetFactor;b.polygonOffsetUnits=m.polygonOffsetUnits;return b};
  const DM={},dep=(o,m)=>{PFX.dm=m;const k=(o.isInstancedMesh?'i':o.isSkinnedMesh?'s':'m')+m.side+(m.wireframe?'w':'');return DM[k]||(DM[k]=m.clone())};
  PFX.dep=dep;const b0=R.renderBufferDirect;R.renderBufferDirect=function(c,s,g,m,o,q){if(PFX.on){if(BLM.value===1){if(m.isShaderMaterial)m=twin(m)}else if(m.isMeshDepthMaterial&&!m.alphaTest&&!m.map&&!m.alphaMap&&!m.displacementMap&&!o.customDepthMaterial)m=dep(o,m)}return b0.call(this,c,s,g,m,o,q)}}
 // 6-2) 한동안 그리지 않은 도형은 그래픽 메모리에서 비움 (다시 쓰면 저절로 올라감). 전에는 전리품 그림이나 사라진 적의 도형이 계속 쌓였음
 {const UP=new Map(),a0=T.BufferGeometry.prototype.addEventListener;T.BufferGeometry.prototype.addEventListener=function(t,f){if(t==='dispose')UP.set(this,performance.now());return a0.call(this,t,f)};PFX.up=UP;
  const d0=T.BufferGeometry.prototype.dispose;T.BufferGeometry.prototype.dispose=function(){UP.delete(this);return d0.call(this)};
  const b1=R.renderBufferDirect;let tn=0;R.renderBufferDirect=function(c,s,g,m,o,q){if(UP.has(g))UP.set(g,tn);return b1.call(this,c,s,g,m,o,q)};
  setInterval(()=>{tn=performance.now();if(document.hidden||!started||!PFX.on||(PFX.gt=(PFX.gt||0)+1)%8)return;const live=new Set();sc.traverse(m=>{m.geometry&&live.add(m.geometry)});let n=0;for(const[g,t]of UP)if(tn-t>20000&&!live.has(g)){g.dispose();if(++n>60)break}},1000)}
 // 7) 새 모형은 합치기가 끝난 뒤 화면에 넣고, 셰이더는 뒤에서 미리 준비함
 {const F=Object.create(sc),gl_=R.getContext(),PC=gl_.getExtension('KHR_parallel_shader_compile');let ob=null;F.traverseVisible=f=>{for(const c of sc.children)if(c.isLight&&c.visible)f(c)};F.traverse=f=>ob.traverse(f);
  PFX.warm=async(g,ms=400)=>{const n=R.info.programs.length,ids=new Set(R.info.programs);ob=g;try{R.compile(F,cam)}catch(e){console.warn('warm',e)}ob=null;if(!PC||R.info.programs.length===n)return;const l=R.info.programs.filter(p=>!ids.has(p)),t=performance.now();while(performance.now()-t<ms&&l.some(p=>p.program&&!gl_.getProgramParameter(p.program,PC.COMPLETION_STATUS_KHR)))await new Promise(r=>setTimeout(r,16))};
  const m0=makeChar;makeChar=async p=>{const o=await m0(p);if(o.warmed_)return o;o.warmed_=1;if(p.low&&!p.raw&&BAT.on){await Promise.all(LOADS);for(let i=0;i<4&&!o.bt;i++)await 0;strip(o);for(const q of o.mg||[])q.castShadow=false;if(o.slot)o.slot.traverse(q=>{q.castShadow=false})}if(started&&!p.raw)await PFX.warm(o.g);return o}}
}
