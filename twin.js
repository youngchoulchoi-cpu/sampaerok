/* 쌍검의 왼손 칼도 오른손과 똑같이: 강화 빛과 불꽃·번개, 떠다니는 장식, 베는 검광 */
{const two=o=>o&&o.opt&&o.opt.job===3&&o.wp2&&o.slot2&&o.wp2.parent&&o.wp2.userData.path&&o.slot2.visible;
 const a0=auraTick;auraTick=(dt,t)=>{a0(dt,t);let L=null;for(const o of AUR){if(!two(o))continue;const U=o.wp2.userData;if(U.E||U.fl&&U.fl.length||U.tas||U.rar>=3)(L||(L=[])).push(o)}if(!L)return;
  // 같은 셈을 왼손 칼로 한 번 더 (몸의 기운은 두 번 그리지 않음)
  const all=[...AUR],sv=L.map(o=>[o.wp,o.arm]);AUR.clear();for(const o of L){o.wp=o.wp2;o.arm=null;AUR.add(o)}try{a0(dt*.8,t+.37)}finally{L.forEach((o,i)=>{o.wp=sv[i][0];o.arm=sv[i][1]});AUR.clear();for(const o of all)AUR.add(o)}};
 const t0=trailFor;trailFor=(o,c)=>{const t=t0(o,c);if(two(o)){if(!o.tl2)o.tl2={opt:o.opt,get wp(){return o.wp2}};t0(o.tl2,c)}return t};
 const k0=trailTick;trailTick=(dt=.016)=>{for(const t of trails){const f=t.o.tl2;if(f&&f.trail)f.trail.on=two(t.o)?t.on:0}return k0(dt)};
 const d0=dropTrail;dropTrail=o=>{if(o&&o.tl2){d0(o.tl2);o.tl2=null}return d0(o)}}
