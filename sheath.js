/* 탈것을 타면 무기를 등에 멤: 칼과 지팡이는 비스듬히, 활은 등 가운데에 */
{const put=(o,on)=>{if(!o||!o.slot||!o.bones.spine003)return;const w=o.wp,g=o.bkg;if(!on){if(g){while(g.children.length){const c=g.children[0];g.remove(c);if(c===w)o.slot.add(c)}if(o.slot)o.slot.visible=true}return}
  if(g)for(const c of[...g.children])if(c!==w)g.remove(c);if(!w||g&&w.parent===g)return;if(!g){let sk=null;o.g.traverse(m=>{if(!sk&&m.isSkinnedMesh&&m.skeleton.bones.includes(o.bones.spine003))sk=m});if(!sk)return;const i=sk.skeleton.bones.indexOf(o.bones.spine003),q=o.bkg=new T.Group(),inv=sk.skeleton.boneInverses[i],B=inv.clone().invert(),y=B.elements[13],k=o.opt.cls,W=new T.Matrix4(),big=o.arm?.05:0;
   const[p,r]=k===1?[[.02,y-.02,-.235-big],[0,Math.PI,.62]]:k===2?[[-.12,y-.12,-.225-big],[0,0,.52]]:[[-.255,y+.3,-.215-big],[.06,Math.PI*.5,0]];
   if(k===0)W.makeRotationFromEuler(new T.Euler(.06,0,-2.5)).multiply(new T.Matrix4().makeRotationY(Math.PI/2));else W.makeRotationFromEuler(new T.Euler(...r));W.setPosition(...p);inv.clone().multiply(W).decompose(q.position,q.quaternion,q.scale);o.bones.spine003.add(q)}
  o.slot.remove(w);o.bkg.add(w)};
 const p0=player;player=dt=>{p0(dt);if(P.m)put(P.m,!!P.mt&&!!P.hs);for(const o of peers.values())if(o.m)put(o.m,!!o.hs)}}
