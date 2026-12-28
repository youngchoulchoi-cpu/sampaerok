/* 청소: 사라진 병사·괴물·임시 모형을 화면과 그래픽 메모리에서 완전히 비움 (쌓이면 점점 느려짐) */
const GCB={q:new Set(),t:0,n:0};
{const bury=o=>{if(!o||o.isLight||o.isSprite)return;let k=0;o.traverse(m=>{if(m.isSkinnedMesh)k=1});if(k)GCB.q.add(o)};
 for(const s of[sc,iS]){const r0=s.remove;s.remove=function(...a){const v=r0.apply(this,a);for(const o of a)bury(o);return v}}
 const drop=o=>{if(!o)return;try{dropTrail(o)}catch{}AUR.delete(o);if(o.cloth)CAPES.delete(o.cloth);if(o.cloth&&o.cloth.m&&o.cloth.m.parent)o.cloth.m.parent.remove(o.cloth.m);sc.remove(o.g)};
 // 몹을 새로 깔 때 예전 모형을 반드시 치움
 const p0=populate;populate=()=>{for(const u of units){u.off=1;if(u.o){drop(u.o);u.o=null}}p0()};
 const sweep=()=>{const dead=[];for(const o of GCB.q){GCB.q.delete(o);if(!o.parent&&!(typeof PFX!=='undefined'&&PFX.give(o)))dead.push(o)}if(!dead.length)return;const live=new Set();for(const s of[sc,iS])s.traverse(m=>{m.geometry&&live.add(m.geometry)});if(P.m)P.m.g.traverse(m=>{m.geometry&&live.add(m.geometry)});for(const o of dead)o.traverse(m=>{if(m.isSkinnedMesh&&m.skeleton&&m.skeleton.boneTexture)m.skeleton.dispose();if(m.geometry&&!live.has(m.geometry)){live.add(m.geometry);m.geometry.dispose();GCB.n++}})};
 // 아주 멀어진 몹의 모형도 내려놓음. 다시 가까이 가면 새로 나타남
 const far=()=>{if(!started||PV.on)return;for(const u of units)if(u.o&&!u.boss&&!u.sg&&!u.tmp&&!u.dead&&Math.hypot(u.x-P.x,u.z-P.z)>Math.max(115,MEM.far.mk+45)){drop(u.o);u.o=null}};
 // 최소화 중에도 싸움이 이어지므로 청소도 쉬지 않음
 setInterval(()=>{try{GCB.t++%2||far();sweep()}catch(e){console.warn('clean',e)}},2500);GCB.sweep=sweep;GCB.far=far}
