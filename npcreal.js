/* 적과 주민의 정밀 모습: 저마다 얼굴·머리·살빛을 정해 crowd.js 가 정밀 인물에서 떠내게 함 */
if(typeof CW!=='undefined'&&CW.on){
 const h_=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)};
 // 저장 순서 LKN: s h b w f hs hc sk ec br be ag mk kn
 CW.hqOf=opt=>{if(!opt||!/^[kcj]$/.test(opt.n))return null;const e=opt.eq||{},f=opt.cls===0&&opt.job!==3?0:1,H=h_(JSON.stringify([opt.n,opt.cls,opt.mob||0,e])),a=lkRead(lkAuto(opt.n,opt.cls,opt.job||opt.cls));if(!a)return null;a.s=f;
  a.f=9+1+H%(f?LKPN[1]-1:LKPN[0]-1);a.br=-1;
  if(e.v!==undefined){a.f=10+(e.v*3+'kcj'.indexOf(opt.n)*2)%(f?8:7);a.hs=(f?[1,6,1,7,1,6]:[1,1,8,7,1,8])[e.v]||1;a.sk=[1,2,1,3,2,3][e.v];a.hc=[0,1,1,0,2,1][e.v];a.be=f?0:[0,0,0,5,0,3][e.v];a.b=f?-1:-3;a.w=f?0:-2}
  else if(opt.mob===3){a.sk=3+H%2;a.be=[3,4,5,2][H%4];a.hs=[3,8,3][H%3];a.hc=1;a.mk=H%3===0?1:0;a.b=3}
  else if(opt.mob===1){a.sk=1;a.be=[0,3,5][H%3];a.hs=3;a.hc=7;a.ec=5;a.b=-1}
  else if(opt.mob===2){a.sk=3;a.be=0;a.hs=3;a.hc=0;a.ec=6;a.b=5;a.w=3}
  return{...opt,low:0,mob:0,ap:lkPack(a)}};
 // 살빛: 망자는 핏기 없는 잿빛, 도깨비는 검붉은 살 (물감 같은 원색 대신 살결이 비치게)
 const TN={1:[.70,.74,.66],2:[.64,.45,.41]},TM_=new Map();
 CW.tone=(o,opt)=>{if(!o.blob){o.blob=new T.Mesh(blobG,blobM);o.blob.position.y=.05;o.g.add(o.blob)}const c=TN[opt.mob]||[1,1,1];const sk=new Set();for(const k in o.parts)o.parts[k].traverse(q=>{if(q.isMesh&&/^ap:(skin|nface)$/.test(q.userData.mt))sk.add(q.material)});
  /* 새 여자 몸은 다리 재질(wear.js legMat)이 사본이라 그림 이름으로도 찾음. 눈알(neye)은 뺌 */const nb=m=>o.nb&&m&&m.map&&m.map.image&&/nb_[bh]\./.test(m.map.image.src||'')&&m.vertexColors;
  o.g.traverse(q=>{if(!q.isMesh||Array.isArray(q.material)||!sk.has(q.material)&&!nb(q.material))return;const m=q.material,k=m.uuid+(opt.mob||0);let r=TM_.get(k);if(!r){r=m.clone();r.onBeforeCompile=m.onBeforeCompile;r.customProgramCacheKey=m.customProgramCacheKey;r.color.multiply(new T.Color(...c));r.userData={...m.userData,cwK:1};/* 살이라는 표시: 무리에서 적마다 살빛을 달리함 */TM_.set(k,r)}q.material=r})};
}
