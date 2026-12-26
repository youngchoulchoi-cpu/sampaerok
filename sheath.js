/* 탈것을 타면 무기를 등에 멤: 칼과 지팡이는 비스듬히, 활은 등 가운데에 */
{// 쌍검의 두 번째 칼: 반대쪽 어깨에서 엇갈려 멤
 const put2=(o,on)=>{const s=o.slot2;if(!s||o.opt.job!==3)return;let g=o.bkg2;if(!on){if(g)while(g.children.length)s.add(g.children[0]);return}
  if(!s.children.length)return;if(!g){let sk=null;o.g.traverse(m=>{if(!sk&&m.isSkinnedMesh&&m.skeleton.bones.includes(o.bones.spine003))sk=m});if(!sk)return;const inv=sk.skeleton.boneInverses[sk.skeleton.bones.indexOf(o.bones.spine003)],y=inv.clone().invert().elements[13],W=new T.Matrix4().makeRotationFromEuler(new T.Euler(.06,0,2.5)).multiply(new T.Matrix4().makeRotationY(Math.PI/2));g=o.bkg2=new T.Group();W.setPosition(.255,y+.3,(o.f?-.160:-.238)-(o.arm?(o.f?.012:.05):0));inv.clone().multiply(W).decompose(g.position,g.quaternion,g.scale);o.bones.spine003.add(g)}
  while(g.children.length)g.remove(g.children[0]);while(s.children.length)g.add(s.children[0])};
 globalThis.SHEATH=(o,on)=>put(o,on);const put=(o,on)=>{if(!o||!o.slot||!o.bones.spine003)return;put2(o,on);const w=o.wp,g=o.bkg;if(!on){if(g){while(g.children.length){const c=g.children[0];g.remove(c);if(c===w)o.slot.add(c)}if(o.slot)o.slot.visible=true}return}
  if(g)for(const c of[...g.children])if(c!==w)g.remove(c);if(!w||g&&w.parent===g)return;if(!g){let sk=null;o.g.traverse(m=>{if(!sk&&m.isSkinnedMesh&&m.skeleton.bones.includes(o.bones.spine003))sk=m});if(!sk)return;const i=sk.skeleton.bones.indexOf(o.bones.spine003),q=o.bkg=new T.Group(),inv=sk.skeleton.boneInverses[i],B=inv.clone().invert(),y=B.elements[13],k=o.opt.cls,W=new T.Matrix4(),big=o.arm?(o.f?.012:.05):0,zb=o.f?-.140:-.215;
   const[p,r]=k===1?[[.02,y-.02,zb-.02-big],[0,Math.PI,.62]]:k===2?[[-.12,y-.12,zb-.01-big],[0,0,.52]]:[[-.255,y+.3,zb-big],[.06,Math.PI*.5,0]];
   if(k===0)W.makeRotationFromEuler(new T.Euler(.06,0,-2.5)).multiply(new T.Matrix4().makeRotationY(Math.PI/2));else W.makeRotationFromEuler(new T.Euler(...r));W.setPosition(...p);inv.clone().multiply(W).decompose(q.position,q.quaternion,q.scale);o.bones.spine003.add(q)}
  o.slot.remove(w);o.bkg.add(w)};
 const p0=player;player=dt=>{p0(dt);if(P.m)put(P.m,!!P.mt&&!!P.hs&&!(P.m.rfw>now));for(const o of peers.values())if(o.m)put(o.m,!!o.hs&&!(o.m.rfw>now))}}
