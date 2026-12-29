/* ── 레이드 멈칫 없애기 ──
   우두머리·전장·부하·효과를 토벌 창을 여는 순간부터 뒤에서 잘게 나눠 준비하고, 덜 끝났으면 입장 장막 뒤에서 마저 끝낸 뒤 시작함.
   셰이더는 그래픽 장치가 따로 만드는 동안 기다리지 않다가, 다 되면 이어 붙임. 보이는 모습은 그대로임 */
var RF={on:true,log:[]};
{const M=Math,now_=()=>performance.now(),gl=R.getContext(),PC=gl.getExtension('KHR_parallel_shader_compile'),CS=PC&&PC.COMPLETION_STATUS_KHR,GP=gl.getProgramParameter,AU=gl.ACTIVE_UNIFORMS;
 const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,HX=n=>'#'+n.toString(16).padStart(6,'0');
 /* 1) 쉬어 가기: 한 조각이 정한 시간을 넘으면 화면 한 장을 그릴 틈을 줌 */
 let t0=0,hot=0;const lim=()=>hot?12:5.5,ch=new MessageChannel(),Wq=[];ch.port1.onmessage=()=>{const l=Wq.splice(0);t0=now_();for(const f of l)f()};
 const nap=()=>new Promise(r=>{if(hot||document.hidden){Wq.push(r);if(Wq.length===1)ch.port2.postMessage(0)}else setTimeout(()=>{t0=now_();r()},12)}),br=()=>now_()-t0<lim()?0:nap(),wait=ms=>new Promise(r=>setTimeout(()=>{t0=now_();r()},ms));RF.br=br;
 /* 2) 셰이더를 기다리지 않고 맡기기: 다 만들어지기 전에 엔진이 결과를 물어보면 그 자리에서 물러났다가, 다 된 뒤 같은 자리부터 이어 감 */
 const SK={},OKP=new WeakSet(),pend=new Set();let arm=0;const ready=p=>!PC||GP.call(gl,p,CS)!==false;if(PC)gl.getProgramParameter=function(p,q){if(arm&&q===AU&&!OKP.has(p)){pend.add(p);throw SK}return GP.call(gl,p,q)};
 RF.pend=p=>{if(!pend.has(p))return false;if(ready(p)){pend.delete(p);OKP.add(p);return false}return true};
 let TL=null;const F0=Object.create(sc),F1=Object.create(sc),RT=new T.WebGLRenderTarget(4,4,{depthBuffer:true});F0.traverseVisible=f=>{for(const c of sc.children)if(c.isLight&&c.visible)f(c)};F1.traverseVisible=()=>{};
 const one=typeof FXB!=='undefined'&&FXB.one?FXB.one({}).onBeforeRender:0,own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 // 엔진이 물러날 때 어질러 둔 상태를 되돌리기 위해, 물러남은 순회 안에서 처리함
 F0.traverse=F1.traverse=f=>{try{f(TL)}catch(e){if(e!==SK)throw e;TL.no=1}};
 const go=(o,m,F)=>{TL=Object.create(o,{material:{value:m}});TL.no=0;R.compile(F,cam);return !TL.no};
 // v: 0 화면, 1 빛 번짐 화면, 2 그림자
 const run=(it,v,a,f)=>{let{o,m}=it,F=f||(v===1?F1:F0),ok=1;if(v===2){if(o.customDepthMaterial)m=o.customDepthMaterial;else{const b=PFX.dm;if(!b||!PFX.dep||m.alphaTest>0||m.displacementMap)return 1;const s=b.side;b.side=m.shadowSide!==null&&m.shadowSide!==undefined?m.shadowSide:[1,0,2][m.side];m=PFX.dep(o,b);b.side=s}}
  const rt=R.getRenderTarget(),A=arm;R.setRenderTarget(v===1||v===2?RT:null);arm=a;const s=m.side,t=m.transparent;try{if(v!==2&&t&&s===2){if(one&&own(o,'onBeforeRender')&&o.onBeforeRender===one&&m.blending!==1){m.transparent=false;ok=go(o,m,F)}else for(const k of[1,0]){m.side=k;ok=go(o,m,F)&&ok}}else ok=go(o,m,F)}finally{m.side=s;m.transparent=t;arm=A;R.setRenderTarget(rt)}return ok};
 const done_=new WeakMap(),list=(roots,all)=>{const L=[],S_=new Set();for(const r of roots)r&&r.traverse(o=>{if(!o.material||!(o.isMesh||o.isSprite||o.isPoints||o.isLine))return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m)continue;const k=(o.isSkinnedMesh?'s':'')+(o.isInstancedMesh?'i':'')+(o.instanceColor?'c':'')+(own(o,'onBeforeRender')?'o':''),id=m.uuid+k;if(S_.has(id))continue;S_.add(id);const d=done_.get(m);if(d&&d.has(k)&&!all)continue;L.push({o,m,k,b:(o.layers.mask&2)!==0,s:o.castShadow&&!!o.isMesh})}});return L};
 RF.comp=async(roots,ms=8000)=>{for(const p of R.info.programs)if(!pend.has(p.program))OKP.add(p.program);const L=list(roots),kn=new Set(R.info.programs),W_=[],vs=it=>[it.s?2:-1,it.b?1:-1,0];
  for(const it of L)for(const v of vs(it))if(v>=0){await br();const n=R.info.programs.length;try{if(!run(it,v,PC?1:0))W_.push([it,v])}catch(e){console.warn('rf',e)}if(!PC&&R.info.programs.length>n)await nap()}
  const a=now_(),mine=new Set(R.info.programs.map(p=>p.program));if(W_.length)await wait(hot?20:60);while([...pend].some(p=>mine.has(p)&&RF.pend(p))&&now_()-a<(hot?3500:ms))await wait(hot?8:24);
  for(const[it,v]of W_){await br();try{run(it,v,hot?0:PC?1:0)}catch(e){console.warn('rf',e)}}
  for(const it of L){let d=done_.get(it.m);if(!d)done_.set(it.m,d=new Set());d.add(it.k)}
  let n=0;for(const p of R.info.programs){if(!kn.has(p)&&!p.pin_){p.pin_=1;p.usedTimes++;n++}}return n};
 // 모형을 새로 만들 때 쓰던 준비도 기다리지 않는 방식으로
 if(PC&&PFX.warm){const w0=PFX.warm;PFX.warm=(g,ms=400)=>ms>0&&RF.on?RF.comp([g],Math.max(ms,1500)):w0(g,ms)}
 /* 3) 그림과 도형을 조금씩 그래픽 메모리로 올림 (4×4 화면에 그려 보내므로 눈에 띄지 않음) */
 const F2=Object.create(sc),M0=new T.MeshBasicMaterial({color:0,fog:false,toneMapped:false});for(const[k,v]of Object.entries({children:[],background:null,environment:null,fog:null,overrideMaterial:M0,matrixWorldAutoUpdate:false}))Object.defineProperty(F2,k,{value:v,writable:true});
 const c2=new T.PerspectiveCamera();c2.layers.enableAll();const upT=t=>{const p=R.properties.get(t);if(!t||!t.isTexture||t.isRenderTargetTexture||t.version<1||p.__version===t.version||t.isVideoTexture)return 0;const i=t.image;if(!i||i.complete===false||!(i.width>0))return 0;try{R.initTexture(t)}catch{return 0}return 1};
 const texs=m=>{const l=[];for(const k in m)if(m[k]&&m[k].isTexture)l.push(m[k]);if(m.uniforms)for(const k in m.uniforms){const v=m.uniforms[k]&&m.uniforms[k].value;v&&v.isTexture&&l.push(v)}return l};
 const geoB=g=>{let n=g.index?g.index.array.byteLength:0;for(const k in g.attributes){const a=g.attributes[k];n+=(a.array||a.data&&a.data.array||[]).byteLength||0}return n};
 RF.upl=async roots=>{const G=[],S_=new Set(),TX=new Set();for(const r of roots)r&&r.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)for(const t of texs(m))TX.add(t);if(o.isMesh&&o.geometry&&!S_.has(o.geometry)){S_.add(o.geometry);if(!PFX.up||!PFX.up.has(o.geometry)||o.isInstancedMesh)G.push(o)}});
  for(const t of TX){await br();if(upT(t))await nap()}let l=[],n=0;const send=()=>{if(!l.length)return;const rt=R.getRenderTarget();F2.children=l.map(o=>Object.create(o,{children:{value:[]},parent:{value:null},visible:{value:true,writable:true},frustumCulled:{value:false},layers:{value:c2.layers},castShadow:{value:false},onBeforeRender:{value:()=>{}},onAfterRender:{value:()=>{}},modelViewMatrix:{value:new T.Matrix4()},normalMatrix:{value:new T.Matrix3()}}));R.setRenderTarget(RT);try{R.render(F2,c2)}catch(e){console.warn('rf up',e)}finally{R.setRenderTarget(rt);F2.children=[]}l=[];n=0};
  for(const o of G){const b=geoB(o.geometry);if(l.length&&n+b>(hot?6e5:2.6e5)){await br();send();await nap()}l.push(o);n+=b}if(l.length){await br();send()}};
 /* 4) 효과 재료: 빛 번짐 화면에서 쓰는 짝까지 한 번만 준비 */
 let fxP=null;RF.fx=()=>fxP||(fxP=(async()=>{const L=[],k=warmFx.keep;if(k){if(one)for(const o of k.children)if(o.isMesh&&o.material.isShaderMaterial||o.isMesh&&o.material.blending!==1)FXB.one(o);L.push(k)}const sl=WM.raid&&WM.raid.children.find(q=>q.name==='seal');if(one&&sl&&!own(sl,'onBeforeRender'))FXB.one(sl);for(const o of sc.children)if(o.material&&(o.layers.mask&2)&&!o.children.length)L.push(o);await RF.comp(L);await RF.upl(L)})().catch(e=>console.warn('rf fx',e)));
 /* 4-2) 물건 그림을 찍기 전에 그 재료의 셰이더를 먼저 맡겨 둠 (전리품 창이 뜰 때 멈추지 않게) */
 RF.ic=async o=>{if(!PC)return;try{if(!iS.children.length)snap(new T.Group(),8,8,c=>c.position.set(0,0,2));const F=Object.create(iS);F.traverseVisible=f=>{for(const c of iS.children)if(c.isLight)f(c)};F.traverse=F0.traverse;if(!F.environment)Object.defineProperty(F,'environment',{value:sc.environment});for(const p of R.info.programs)if(!pend.has(p.program))OKP.add(p.program);const W_=[];for(const it of list([o],1)){await br();if(!run(it,3,1,F))W_.push(it)}if(!W_.length)return;await wait(40);const a=now_();while([...pend].some(p=>RF.pend(p))&&now_()-a<1200)await wait(24);for(const it of W_){await br();run(it,3,0,F)}}catch(e){console.warn('rf ic',e)}};
 /* 4-3) 풀 높이 그림(4MB)은 바뀐 네모만 올림 */
 RF.hf=(i0,i1,j0,j1)=>{const t=WM.hf,p=R.properties.get(t);if(!p.__webglTexture||p.__version!==t.version||i1<i0||j1<j0){t.needsUpdate=true;return}R.state.bindTexture(gl.TEXTURE_2D,p.__webglTexture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.pixelStorei(gl.UNPACK_ROW_LENGTH,HTN);gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,i0);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,j0);gl.texSubImage2D(gl.TEXTURE_2D,0,i0,j0,i1-i0+1,j1-j0+1,gl.RGBA,gl.FLOAT,HTA);gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0);gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,0);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);R.state.unbindTexture()};
 /* 5) 우두머리 한 벌 준비: 모형, 전장, 부수는 물건, 부하 모습, 장판 */
 const C=new Map();RF.C=C;const drop=e=>{C.delete(e.k);e.dead=1;if(e.done&&!e.use)bury(e)},bury=e=>{if(e.o){if(e.cl)for(const[c,p]of e.cl)p&&p.add(c.m);RB2.free(e.o);e.o=null}if(e.ag){e.ag.traverse(q=>{q.isMesh&&q.geometry.dispose();q.isSprite&&q.material.dispose()});e.ag.userData.mm&&e.ag.userData.mm.dispose();e.ag=null}for(const k in e.ob)for(const q of e.ob[k]){q[0].dispose();q[1].dispose()}e.ob={}};
 const trim=k=>{for(const e of[...C.values()])if(e.k!==k&&!e.use)drop(e)};
 const parts=o=>o?o.two?[o.A,o.B]:[o]:[],pr=(e,v)=>{e.pg=v;const c=$('rdc');if(c&&e.k===c.dataset.k)c.style.setProperty('--p',v)};
 const addsOf=D=>{const obs={},looks=[];RB2.dry=(k,o)=>{if(k)obs[k]=(obs[k]||0)+1;else looks.push(o)};try{RB2.ADD[D.k][1]()}catch(e){console.warn('rf add',e)}finally{RB2.dry=null}return[obs,looks]};
 RF.roots=e=>{const o=e.o;return[o.g,...parts(o).map(q=>q.g),...parts(o).map(q=>q.cloth&&q.cloth.m),e.ag,e.x]};
 // 전리품은 같은 확률로 미리 뽑아 그림까지 찍어 둠 (이긴 순간에 만들면 크게 멈칫함). 레벨이 바뀌면 다시 뽑음
 const i_=new WeakSet(),loot=async e=>{const D=e.D,L=S.lv,n=RAID.indexOf(D)<4?2:3;if(!e.lt||e.lL!==L||e.lt.length<n){e.lL=L;e.lt=Array.from({length:n},()=>RF.roll(D,L))}const a=now_();for(;;){const w=e.lt.filter(i=>!icon(i));if(!w.length&&globalThis.rfEq)for(const i of e.lt)if(!i_.has(i)){i_.add(i);await br();await Promise.race([rfEq(i,new Image()),wait(1500)]);await wait(hot?6:40)}if(!w.length||e.dead||now_()-a>(hot?1600:9000))return;if(!hot&&RD.on)return;const h=heat;heat=0;const p=iconTick();heat=h;await p;await wait(hot?6:40)}};
 RF.roll=(D,L)=>mkItem(M.max(D.lv+2,M.min(L,D.lv*3)),M.min(4,D.r+(rnd()<.35?1:0)+(rnd()<.12?1:0)));RB2.pre=(D,L)=>{const e=C.get(D.k);return e&&e.lt&&e.lL===L&&e.lt.shift()||null};
 RF.prep=D=>{let e=C.get(D.k);if(e)return e.p;trim(D.k);e={k:D.k,D,o:null,ag:null,ob:{},pg:0};C.set(D.k,e);const st=()=>{if(e.dead)throw 'rf 그만둠'};
  e.p=(async()=>{await wait(0);const[obs,looks]=addsOf(D),LK=typeof CW!=='undefined'&&CW.on?looks.filter(q=>q.opt).map(q=>CW.lookOf(q.opt,q.horn)):[];pr(e,.08);
   for(let i=0;;i++)try{e.o=await RB2.MK[D.k]();break}catch(x){if(i>2||e.dead)throw x;await wait(900)}pr(e,.4);await br();for(const q of parts(e.o))if(q.cloth)CAPES.delete(q.cloth);st();
   const g=new T.Group();if(D.ar)await RB2.props(D.k,g,D);e.ag=g;pr(e,.52);st();
   const x=e.x=new T.Group(),mk=(ge,m,l)=>{const q=new T.Mesh(ge,m);q.castShadow=true;if(l)q.layers.enable(1);x.add(q);return q};
   for(const k in obs)for(let i=0;i<obs[k];i++){await br();const[B,G,y]=RB2.OBJ[k]();await br();const b=B.build();b.userData.rf=1;await br();const c=G.build();c.userData.rf=1;(e.ob[k]=e.ob[k]||[]).push([b,c,y]);mk(b,k==='bell'||k==='sun'?RB2.metalM():k==='totem'?RB2.stoneM():RB2.glossM());mk(c,RB2.litM(D.c,.82),1).castShadow=false}
   mk(RB2.rkF(),RB2.stoneM());glow(x,D.c,1);const dc=[];for(let i=0;i<9;i++){await br();dc.push(RB2.decal('circle',RX,0,1))}for(const q of dc)RB2.undecal(q);x.add(new T.Mesh(dc[0].geometry,dc[0].material));pr(e,.6);st();
   await RF.fx();pr(e,.68);await RF.comp([...RF.roots(e),WM.raid]);pr(e,.84);st();await RF.upl(RF.roots(e));pr(e,.93);
   await Promise.race([Promise.all(LK.map(l=>l.p)),wait(hot?2500:9000)]);if(!e.dead)await loot(e).catch(()=>{});e.done=1;pr(e,1);if(e.dead)bury(e);return e})().catch(x=>{if(C.get(D.k)===e)C.delete(D.k);e.dead=1;if(!e.use)bury(e);if(x!=='rf 그만둠')throw x;return null});return e.p};
 // 다시 쓰는 모형은 처음 자세로 되돌림
 const fresh=e=>{const o=e.o;for(const q of parts(o)){q.dead=0;q.lock=0;if(q.mix&&q.act&&q.act.idle){resetAnim(q);for(const k in q.bones){const b=q.bones[k];if(b.userData.q)b.quaternion.copy(b.userData.q)}play(q,'idle',0)}if(q.cloth&&q.cloth.m.visible){q.cloth.ok=0;q.cloth.off=0;CAPES.add(q.cloth)}}if(o.two)o.tw={x:0,z:0,r:0,y:0};o.dead=0;if(o.lg)for(const l of o.lg){l.x=1e9;l.t=1}o.w&&typeof o.w==='number'&&(o.w=0);o.g.visible=true;o.g.position.set(RX,-60,-6);o.g.rotation.set(0,0,0);if(e.cl){for(const[c,p]of e.cl)p&&p.add(c.m);e.cl=null}};
 RB2.ag=D=>{const e=C.get(D.k);return e&&e.ag||null};RB2.agK=(D,g)=>{const e=D&&C.get(D.k);return!!(e&&e.ag===g)};let oi=0;RB2.ob=k=>{const e=RD.D&&C.get(RD.D.k),l=e&&e.ob[k];return l&&l.length?l[oi++%l.length]:null};
 /* 6) 입장: 장막 뒤에서 준비를 마저 끝내고 시작 */
 RF.enter=async(D,b)=>{const a=now_(),ok=()=>RD.b===b&&RD.on;hot=1;try{let e=C.get(D.k);trim(D.k);if(e)pr(e,e.pg);const w=e&&e.done;e=await RF.prep(D);if(!e||e.dead)e=await RF.prep(D);if(!ok())return null;if(!e)throw Error('준비 실패');if(w){const v=RF.roots(e);await RF.comp(v);await RF.upl(v);await loot(e).catch(()=>{})}if(!ok())return null;
   e.use=1;RB2.arenaOn(D);e.x.visible=false;sc.add(e.x);const left=1150-(now_()-a);if(left>0)await wait(left);if(!ok()){e.use=0;sc.remove(e.x);return null}fresh(e);await br();RF.ms=now_()-a;return e.o}finally{hot=0}};
 // 나갈 때: 방금 싸운 한 벌만 남김. 그래픽 메모리는 20초 동안 안 쓰면 저절로 비워짐
 RB2.oK=b=>{const e=C.get(b.k);if(!e||!b.o||e.o!==b.o)return false;e.use=0;sc.remove(e.x);e.cl=[];for(const q of parts(e.o)){if(q.trail)dropTrail(q);AUR.delete(q);if(q.cloth){CAPES.delete(q.cloth);const p=q.cloth.m.parent;if(p===sc){sc.remove(q.cloth.m);e.cl.push([q.cloth,p])}}}for(const g of new Set([e.o.g,...parts(e.o).map(q=>q.g)]))if(g.parent===sc)sc.remove(g);if(typeof GCB!=='undefined'){GCB.q.delete(e.o.g);for(const q of parts(e.o)){GCB.q.delete(q.g);q.cloth&&GCB.q.delete(q.cloth.m)}}trim(b.k);return true};
 // 토벌 창에서 고른 우두머리는 미리 준비 (0.35초 머문 것만)
 {const o0=open;let tm=0;open=(...a)=>{const r=o0(...a);clearTimeout(tm);if(a[0]==='raid'&&RF.on&&started&&!RD.on)tm=setTimeout(()=>{if(sheet!=='raid'||RD.on)return;const e=document.querySelector('#bd .rvh img'),k=e&&(/rb_(\w+)\.webp/.exec(e.getAttribute('src')||'')||[])[1],i=RAID.findIndex(d=>d.k===k),D=RAID[i];if(!D||S.lv<D.lv&&!(S.rb>0))return;if([...C.values()].some(q=>q.use))return;RF.prep(D).catch(()=>{})},350);return r}}
 /* 7) 장막이 화면을 다 덮은 동안에는 뒤의 전장을 그리지 않음 */
 RF.cov=()=>{const b=RD.on&&RD.b;return!!(b&&b.st==='in'&&!b.o&&$('rdc'))};{const r0=render;render=(...a)=>{if(RF.cov())return;return r0(...a)}}
 /* 8) 입장 장막과 돌아가는 장막 */
 const veil=D=>{let e=$('rfv');if(!e){e=document.createElement('div');e.id='rfv';document.body.append(e)}e.className='';e.style.setProperty('--c',HX(D?D.c:0xffb050));e.innerHTML='<b>전장으로 돌아갑니다</b><i><u></u></i>';return e},unveil=f=>{const e=$('rfv');if(!e)return;if(f){e.remove();return}e.classList.add('x');setTimeout(()=>{if(e.classList.contains('x'))e.remove()},420)};
 RF.curt=(D,on)=>{let e=$('rdc');if(!on){e&&e.remove();return}unveil(1);if(!e){e=document.createElement('div');e.id='rdc';$('hud').append(e)}e.dataset.k=D.k;e.style.setProperty('--c',HX(D.c));e.style.setProperty('--d',HX(D.c2||D.c));e.style.setProperty('--p',.03);const im=RB2.img&&RB2.img(D.k)||`rb_${D.k}.webp`,t=D.tp[M.floor(Math.random()*D.tp.length)];
  e.innerHTML=`<i class="rdk"></i><div class="rfa"><i class="rfb" style="background-image:url(${im})"></i><i class="rfr"></i><i class="rfr b"></i><img alt="" src="${im}"><i class="rfg"></i></div><div class="rfe">${'<i></i>'.repeat(CALM?0:12)}</div><div class="nm"><img alt="" src="${im}"><p><small>${D.e}</small><b>${D.n}</b><u></u></p></div><div class="rft"><i><u></u></i><p><b>${t[0]}</b> ${t[1]}</p></div>`;e.className=''};
 /* 9) 퇴장: 돌아온 순간 한꺼번에 나타나던 적을 여러 화면에 나눠 세움 */
 let th=0,fn=0;{const s0=spawnModel,f=u=>{if(u.o||u.busy)return;if(th&&!u.boss){if(now_()>th)th=0;else if(fn>=(typeof CW!=='undefined'&&CW.on&&u.opt&&u.opt.low?3:1)){return}else fn+=u.opt&&u.opt.low?1:3}return s0(u)};f.hm=s0.hm;spawnModel=f;const t1=tick;tick=dt=>{fn=0;return t1(dt)}}
 {const o0=raidOut;let iv=0;raidOut=()=>{if(!RD.on)return o0();const D=RD.D;veil(D);const r=o0();if(RD.on){unveil(1);return r}th=now_()+5000;const a=now_();clearInterval(iv);iv=setInterval(()=>{const t=now_()-a;if(t<420)return;if(t>1700||!units.some(u=>!u.o&&!u.dead&&u.opt&&M.hypot(u.x-P.x,u.z-P.z)<48)){clearInterval(iv);unveil()}},60);return r}}
 // 한가할 때 효과 재료의 짝을 미리 준비
 const iv0=setInterval(()=>{if(!started||typeof BOOT!=='undefined'&&!BOOT.done||document.hidden)return;clearInterval(iv0);setTimeout(()=>RF.fx(),2500)},1000);
 const s=document.createElement('style');s.textContent=`
#rdc .rdk{background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--c) 34%,#05060c),#04050a 74%)}
#rdc .rfa{position:absolute;left:50%;top:39%;width:min(66vw,42vh);aspect-ratio:1;transform:translate(-50%,-50%)}#rdc .rfa>*{position:absolute;inset:0;border-radius:50%}
#rdc .rfa img{width:100%;height:100%;object-fit:cover;object-position:50% 22%;box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 60%,#fff2cc),0 0 0 9px #05060cc0,0 0 0 11px color-mix(in srgb,var(--c) 70%,#c99a4c),0 0 70px color-mix(in srgb,var(--c) 70%,#0000);animation:rfZ .55s cubic-bezier(.15,1.2,.35,1) both}@keyframes rfZ{from{transform:scale(1.45);opacity:0}}
#rdc .rfb{inset:-75%!important;background-size:cover;background-position:50% 25%;filter:blur(34px) saturate(1.3);opacity:.42;-webkit-mask:radial-gradient(circle,#000 18%,#0000 66%);mask:radial-gradient(circle,#000 18%,#0000 66%);animation:rfD 7s linear infinite alternate}@keyframes rfD{to{transform:scale(1.12) rotate(5deg)}}
#rdc .rfr{inset:-13%!important;background:conic-gradient(from 0deg,#0000 0 6%,var(--c) 14%,#fff3d0 16%,#0000 17% 48%,var(--d) 62%,#fff3d0 64%,#0000 65%);-webkit-mask:radial-gradient(closest-side,#0000 94.5%,#000 95.5% 98.5%,#0000 99.5%);mask:radial-gradient(closest-side,#0000 94.5%,#000 95.5% 98.5%,#0000 99.5%);animation:rfS 3.2s linear infinite}#rdc .rfr.b{inset:-20%!important;opacity:.6;animation:rfS 5.4s linear infinite reverse}@keyframes rfS{to{transform:rotate(1turn)}}
#rdc .rfg{background:linear-gradient(112deg,#fff0 38%,#fff7 50%,#fff0 62%);background-size:300% 100%;overflow:hidden;animation:rfG 1.7s .35s ease-out both}@keyframes rfG{from{background-position:100% 0;opacity:1}to{background-position:0 0;opacity:0}}
#rdc .rfe i{position:absolute;left:calc(8% + 7.6%*var(--i));bottom:-3vh;width:5px;height:5px;border-radius:50%;background:radial-gradient(circle,#fff6d8,var(--c) 55%,#0000 72%);box-shadow:0 0 10px var(--c);animation:rfU 3.4s linear infinite}@keyframes rfU{from{transform:translate(0,0) scale(1)}30%{opacity:1}to{transform:translate(4vw,-78vh) scale(.3);opacity:0}}${Array.from({length:12},(_,i)=>`#rdc .rfe i:nth-child(${i+1}){--i:${(i*5)%12};animation-delay:-${(i*.71%3.4).toFixed(2)}s;animation-duration:${(2.8+(i*.37%1.6)).toFixed(2)}s}`).join('')}
#rdc .nm{transition:none}#rdc:not(.gx) .nm{flex-direction:column;text-align:center;bottom:21vh}#rdc:not(.gx) .nm img{display:none}#rdc:not(.gx) .nm u{background:linear-gradient(90deg,#0000,var(--c),#0000)}
#rdc .rft{position:absolute;left:50%;bottom:12.6vh;width:min(560px,88vw);transform:translateX(-50%);text-align:center}#rdc .rft i{display:block;position:relative;height:3px;border-radius:2px;overflow:hidden;background:#fff2;margin:0 12% 9px}#rdc .rft u{position:absolute;inset:0;margin:0;height:auto;transform-origin:0 50%;transform:scaleX(var(--p));transition:transform .45s ease-out;background:linear-gradient(90deg,var(--c),#fff1c4)}#rdc .rft i::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#0000,#fff,#0000);animation:rfL 1.1s linear infinite}@keyframes rfL{from{transform:translateX(-100%)}to{transform:translateX(100%)}}#rdc .rft p{font:700 15px/1.45 var(--go);color:#e9e2d2;text-shadow:0 1px 3px #000}#rdc .rft p b{display:inline;font:900 16px/1.4 var(--se);letter-spacing:0;color:color-mix(in srgb,var(--c) 55%,#fff);margin-right:5px;animation:none;text-shadow:0 1px 3px #000}
#rdc.gx :is(.rfa,.rfe,.rft){animation:rfO .5s forwards}@keyframes rfO{to{opacity:0}}#rdc.gx .rfa{animation:rfQ .5s forwards}@keyframes rfQ{to{opacity:0;transform:translate(-50%,-50%) scale(1.25)}}
@media(max-height:560px){#rdc .rfa{width:46vh;top:36%}#rdc:not(.gx) .nm{bottom:23vh}#rdc .rft{bottom:12vh}#rdc .rft i{margin-bottom:4px}#rdc .rft p{font-size:14px}}
#rfv{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--c) 20%,#0b0d16),#05060c 70%);transition:opacity .4s}#rfv.x{opacity:0;pointer-events:none}#rfv b{font:900 23px var(--se);color:#ffe9bc;text-shadow:0 0 16px var(--c)}#rfv i{position:relative;width:min(220px,54vw);height:4px;border-radius:3px;overflow:hidden;background:#000;box-shadow:0 0 0 1px #c99a4c88}#rfv u{position:absolute;inset:0;background:linear-gradient(90deg,#0000,#ffd878,#0000);animation:rfL 1s linear infinite}
@media(prefers-reduced-motion:reduce){#rdc :is(.rfr,.rfb,.rfg,.rfa img){animation:none}#rdc .rfg{display:none}}`;document.head.append(s)}
{const M=Math;
if(typeof RB2!=='undefined'){
// 번호: [모형, 크기, 키, 이름, 별호, 설명, 부하 알림, 기술 이름 바꿈]
const R_={
fox:['rabbit',2.7,5,'토끼 신장 설요','달을 찧는 은빛 떡메','달 방아를 찧다 내려온 토끼 신장. 떡메가 떨어진 자리마다 달빛 불씨가 튑니다.','달 등불이 켜졌습니다. 등불을 모두 끄십시오',['달빛 불씨','그림자 토끼','떡메 부채','달빛 홀림']],
giant:['boar',2.9,5.4,'멧돼지 신장 암두','산을 들이받는 철퇴','마을을 지키던 신장. 금줄이 끊긴 날부터 산 것을 모두 침입자로 여깁니다.'],
drown:['rat',3,5.6,'쥐 신장 해곡','밤물결을 타는 검객','열두 신장 가운데 맨 먼저 도착한 검객. 한밤의 물길을 따라 소리 없이 다가옵니다.',0,['물살 베기','밀물','소용돌이','쇠사슬']],
monk:['goat',3.1,5.8,'양 신장 벽력','하늘의 북을 울리는 지팡이','깨달음을 재촉하려 하늘의 북을 훔친 뒤로, 한 걸음마다 벼락이 따릅니다.'],
asura:['horse',3.4,6.6,'말 신장 적풍','혈월제단의 붉은 창','붉은 달이 뜰 때마다 제단에서 깨어나는 창의 주인. 한낮의 불길을 갑주에 둘렀습니다.','불의 군졸이 나타났습니다. 모두 쓰러뜨리십시오'],
crow:['rooster',3.5,6.8,'닭 신장 금일','해를 부르는 불꽃 깃','울음 한 번에 해를 불러내는 신장. 날갯짓 한 번에 낮과 밤이 뒤바뀝니다.'],
xsn:['snake',3.6,7,'뱀 신장 소연','달 우물을 지키는 비늘'],
xbu:['ox',3.8,7.6,'소 신장 우마','무쇠 화덕에서 태어난 도끼'],
xsw:['god1',3.5,7.4,'빙궁여신 설화','얼어붙은 궁의 마지막 신','주군이 떠난 줄 모르고 얼음 속에서 백 년을 지키다 신이 되었습니다. 옷자락에 닿은 숨결부터 얼어붙습니다.','얼음 수정이 여신을 감쌉니다. 수정을 모두 부수십시오'],
xtr:['god2',3.6,7.6,'만년목신 단목','가을을 놓지 못한 숲의 어른'],
xax:['tiger',4,8,'호랑이 신장 철우','백 번 이기고 갇힌 장군',0,'흑철 군기가 꽂혔습니다. 군기를 모두 꺾으십시오',['몰아치는 언월도','던진 칼날','전장의 함성','네 깃발']],
xbd:['god3',3.7,7.8,'천뢰월신 뇌응','먹구름을 거느린 달의 신','태어나기도 전에 벼락을 세 번 맞은 신. 목소리가 천둥보다 먼저 닿습니다.',0,['벼락 그물','세모 비행','달라붙는 정전기','달빛 부채']],
xbg:['dog',4,7.6,'개 신장 사갑','왕릉을 지키는 큰 칼','왕의 무덤을 지키라 세운 신장이 왕도 무덤도 모래에 묻힌 뒤까지 홀로 남았습니다.',0,['모래 밑 사냥','이어진 발톱','개미지옥','송곳니']],
xcr:['monkey',4.2,8,'원숭이 신장 자염','별을 훔친 여의봉','떨어진 별을 통째로 삼킨 신장. 털 한 올마다 별 조각이 박혀 있습니다.','별 수정이 신장을 되살립니다. 모두 부수십시오',['세모 빛살','벌집 가시','양팔 내려찍기','수정비']],
xdr:['dragon',4.2,8.6,'용 신장 적린','지옥불을 삼킨 창'],
xem:['god0',4.2,9,'파천검신 혼천','하늘을 베어 낸 마지막 신','이름 셋으로 나뉜 하늘을 하나로 만들겠다며 칼을 들었고, 하늘이 먼저 부러졌습니다.','하늘 군기 여섯이 검신을 지킵니다. 모두 꺾으십시오']};
/* ── 혈월제단의 신 넷과 열두 지신: 뼈대가 있는 몸에 구천탑 모형의 머리·관·무기·후광을 옮겨 붙임. 걷기·베기·찌르기·주문이 온몸으로 이어짐 ── */
{const M=Math,PI=M.PI,TA=TAU,{raw,geo,stdM}=DIV,cl=clamp,se=k=>{k=cl(k,0,1);return k*k*(3-2*k)},v3=a=>new T.Vector3(...a);
const UU={uP:{value:V(0,0,0)},uT:{value:0},uM:{value:new T.Vector4()},uRm:{value:new T.Color(.5,.6,1)},nz:{value:noiseT}};let RM_=null;const mat=()=>RM_||(RM_=stdM(UU,{value:new T.Color(.55,.60,.72)},0));
// 모형: [무기 끝, 무기 밑(칼은 코등이), 종류 p 자루 s 칼 r 봉, 무기 배율], 몸: [성별 1남 2여, 옷 갈래, 옷 등급], 색 [천, 금속 띠, 나머지, 살빛, 망토], 동작 [베기들, 큰 기술들]
const Z={rat:{w:[[-.60,1.97,-.50],[-.49,1.53,.20],'s',1.15],b:[1,3,1],c:[0x34363c,0xc8a868,0xd8d4cc,0x9a94a0],m:[['s1','s2','s3'],['s3','s2']]},
ox:{w:[[.30,2.46,.29],[-.38,.11,.30],'p',1],b:[1,1,2],c:[0x4a1a10,0xd89a40,0x241c1c,0x7a4a34],m:[['g1','g2'],['g3']]},
tiger:{w:[[.24,2.13,.29],[-.50,.11,.28],'p',1],b:[1,6,2],c:[0x8a1c14,0xe0a040,0x2a1a18,0xd08848],m:[['g2','g1'],['g3']]},
rabbit:{w:[[-.31,1.80,.06],[-.34,.12,.04],'p',1.05],b:[1,9,1],c:[0x1c3c9a,0xe0b860,0xc8d0e0,0xf0e8e8],m:[['g1','g3'],['g3']]},
dragon:{w:[[-.03,3.08,-.33],[-.72,1.14,.44],'p',1.05],b:[1,5,2],c:[0x0c4a50,0xe0a848,0x14282c,0x3c9a98],m:[['g2','g1','g3'],['g3']]},
snake:{w:[[-.57,.43,.90],[-.35,.99,.07],'s',1.15],b:[1,11,1],c:[0x0a5a36,0x9adcb0,0x0c2a1e,0x3c9a5c],m:[['s2','s1','s3'],['s3']]},
horse:{w:[[.35,2.56,.32],[-.37,.11,.30],'p',1],b:[1,3,2],c:[0x9a1410,0xe8a038,0x2a1414,0xb8583a],m:[['g1','g2'],['g3']]},
goat:{w:[[.22,2.12,.28],[-.48,.11,.29],'p',1],b:[1,2,1],c:[0xd8ccac,0xe0a840,0x6a5a48,0xe8dcc8],m:[['g2','g1'],['g3']]},
monkey:{w:[[-.67,1.88,-.47],[-.22,1.10,.98],'r',1.25],b:[1,7,1],c:[0xb07818,0xffd060,0x5a3818,0xd89a5a],m:[['g1','g2','g3'],['g3','g1']]},
rooster:{w:[[-.82,.40,.71],[-.30,1.02,.13],'s',1.15],b:[1,8,1],c:[0xc83a10,0xffc040,0x2c2a30,0xb88840],m:[['s1','s2','s3'],['s3']]},
dog:{w:[[.04,.20,.67],[-.01,1.57,.31],'s',1.1],b:[1,10,2],c:[0x1c3a58,0xb8c8d8,0x343c48,0x90a0b0],m:[['g1','g2'],['g3']]},
boar:{w:[[-.16,2.64,-.13],[-.56,1.61,.23],'p',1.15],b:[1,4,1],c:[0x4a2a60,0xc09048,0x2c2428,0x8a5c40],m:[['s3','s1'],['s3']]},
god0:{w:[[.11,.31,.60],[.01,1.57,.30],'s',1.15],b:[1,0,2],c:[0x8a0c10,0xe8b048,0x1c1618],m:[['g1','g2'],['g3']]},
god1:{b:[2,1,2],c:[0xd8e8f8,0xe0c078,0xb8d0e8],m:[['c1','c2'],['c3']]},
god2:{w:[[-.37,2.26,.05],[-.24,.11,.07],'p',1],b:[1,12,0],c:[0x1c6a48,0xe0c070,0xe0e4d8],m:[['g2','g1'],['g3']]},
god3:{b:[2,4,2],c:[0x6a30b8,0xe8c070,0xc8b0e8],m:[['c1','c2'],['c3']]}};DIV.Z=Z;const SK={},NH=new WeakMap();
// 살에서 머리 부분의 면을 뺌 (모양 자료는 함께 씀)
const noHead=(q,hb)=>{const g=q.geometry;let r=NH.get(g);if(!r){const h=q.skeleton.bones.indexOf(hb),A=g.attributes.skinIndex,W=g.attributes.skinWeight,n=A.count,H=new Uint8Array(n),gt=['getX','getY','getZ','getW'];for(let i=0;i<n;i++){let w=0;for(const f of gt)if(A[f](i)===h)w+=W[f](i);H[i]=w>.55?1:0}const ix=g.index?g.index.array:null,m=ix?ix.length:n,I=[];for(let i=0;i<m;i+=3){const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2;if(H[a]+H[b]+H[c]<2)I.push(a,b,c)}r=new T.BufferGeometry();for(const k in g.attributes)r.setAttribute(k,g.attributes[k]);r.setIndex(I);NH.set(g,r)}q.geometry=r};
// 조각 나누기: 이어진 삼각형끼리 한 조각
const split=(g)=>{const p=g.attributes.position,N=g.attributes.normal,ix=g.index.array,n=p.count,pr=new Int32Array(n).map((_,i)=>i),f=i=>{while(pr[i]!==i){pr[i]=pr[pr[i]];i=pr[i]}return i},mp=new Map();for(let i=0;i<n;i++){const k=M.round(p.getX(i)*400)+','+M.round(p.getY(i)*400)+','+M.round(p.getZ(i)*400),q=mp.get(k);if(q!==undefined)pr[f(i)]=f(q);else mp.set(k,i)}for(let i=0;i<ix.length;i+=3){pr[f(ix[i])]=f(ix[i+1]);pr[f(ix[i+1])]=f(ix[i+2])}const C=new Map();for(let i=0;i<n;i++){const r=f(i);let c=C.get(r);if(!c)C.set(r,c={v:[],t:[],h:0,b:new T.Box3()});c.v.push(i);c.h+=N.array[i*4+3]/127;c.b.expandByPoint(new T.Vector3(p.getX(i),p.getY(i),p.getZ(i)))}for(let i=0;i<ix.length;i+=3)C.get(f(ix[i])).t.push(ix[i],ix[i+1],ix[i+2]);for(const c of C.values()){c.h/=c.v.length;c.c=c.b.getCenter(new T.Vector3())}return[...C.values()]};
const pack=(g,L,still)=>{const mp=new Map(),I=[];for(const c of L)for(const i of c.t){let j=mp.get(i);if(j===undefined)mp.set(i,j=mp.size);I.push(j)}const n=mp.size,o=new T.BufferGeometry();for(const[a,s]of[['position',3],['normal',4],['aC',4],['aM',4]]){const A=g.attributes[a],D=new A.array.constructor(n*s);for(const[i,j]of mp)for(let k=0;k<s;k++)D[j*s+k]=A.array[i*s+k];if(a==='aM'&&still)for(let j=0;j<n;j++)D[j*4+3]=0;o.setAttribute(a,new T.BufferAttribute(D,s,A.normalized))}o.setAttribute('aH',new T.BufferAttribute(new Uint8Array(n),1,true));o.setIndex(I);return o};
// 뒤통수: 앞면만 있는 머리를 뒤로 눌러 뒤집고 털빛으로 칠함
const back=(g,zc,k,hc)=>{const o=g.clone(),p=o.attributes.position,N=o.attributes.normal.array,C=o.attributes.aC.array,E=o.attributes.aM.array,n=p.count;let r=0,q=0,b=0;for(let i=0;i<n;i++){r+=C[i*4];q+=C[i*4+1];b+=C[i*4+2]}r/=n;q/=n;b/=n;if(hc!==undefined){r=hc>>16;q=hc>>8&255;b=hc&255}for(let i=0;i<n;i++){const l=.75+.35*(C[i*4+3]/255);C[i*4]=M.min(255,r*l);C[i*4+1]=M.min(255,q*l);C[i*4+2]=M.min(255,b*l);E[i*4+2]=0;p.setZ(i,zc-(p.getZ(i)-zc)*k);N[i*4+2]=-N[i*4+2]}const I=o.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}return o};
const cut=async k=>{const J=await raw(),m=J.m.find(e=>e.k===k);if(!m)throw Error('div '+k);const g=geo(J.u,m);J.u=0;const C=split(g),q=Z[k],R={};R.head=C.filter(c=>c.h>.42);const rest=C.filter(c=>c.h<=.42),mc=R.head.reduce((a,c)=>c.v.length>a.v.length?c:a);R.cx=mc.c.x;
 if(q.w){const a=v3(q.w[0]),b=v3(q.w[1]),L=a.distanceTo(b),d=a.clone().sub(b).divideScalar(L),p=g.attributes.position,x=new T.Vector3(),ty=q.w[2];R.wp=rest.filter(c=>{let mr=0,lo=9,hi=-9;for(const i of c.v){x.fromBufferAttribute(p,i).sub(b);const t=x.dot(d);lo=M.min(lo,t);hi=M.max(hi,t);mr=M.max(mr,x.addScaledVector(d,-t).length())}const u=(lo+hi)/2;if(ty==='p')return mr<.075&&lo>-.12&&hi<L+.9||u>L-.42&&u<L+.8&&lo>L-.75&&mr<.42;if(ty==='r')return mr<.085&&lo>-.15&&hi<L+.15;return mr<.16&&lo>-.42&&hi<L+.12&&(hi>.2||hi-lo<.45)&&(mr<.045||u<.12&&hi-lo<.25||hi>L-.2)});
  // 자루에서 이어진 조각만 남김 (떨어져 떠다니는 조각은 버림)
  {let main=R.wp.reduce((a,c)=>{const s=c=>c.b.getSize(x).length();return s(c)>s(a)?c:a},R.wp[0]);const keep=new Set([main]);let ch=1;const pts=c=>c.pt||(c.pt=c.v.map(i=>new T.Vector3().fromBufferAttribute(p,i)));while(ch){ch=0;for(const c of R.wp)if(!keep.has(c)){const bb=c.b.clone().expandByScalar(.035);for(const k of keep)if(bb.intersectsBox(k.b)){const A=pts(c),B=pts(k);let ok=0;if(k===main){for(const v of A){const q=v.clone().sub(b),t=q.dot(d);if(q.addScaledVector(d,-t).length()<.07){ok=1;break}}}if(!ok)for(const u of A){for(const v of B)if(u.distanceToSquared(v)<.0016){ok=1;break}if(ok)break}if(ok){keep.add(c);ch=1;break}}}}R.wp=R.wp.filter(c=>keep.has(c))}
  // 손 → 끝을 +y, 날의 넓은 쪽을 z 로
  const w=new T.Vector3(),big=R.wp.filter(c=>ty!=='p'||c.c.clone().sub(b).dot(d)>L-.5).reduce((a,c)=>c.v.length>a.v.length?c:a,R.wp[0]);let bm=0;for(const i of big.v){x.fromBufferAttribute(p,i).sub(b);x.addScaledVector(d,-x.dot(d));if(x.length()>bm){bm=x.length();w.copy(x)}}w.normalize();const s=new T.Vector3().crossVectors(d,w).normalize(),gp=ty==='s'?-.09:ty==='p'?L*.40:L*.42,O=b.clone().addScaledVector(d,gp);R.wm=new T.Matrix4().makeBasis(s,d,w).setPosition(O).invert();const e=new T.Vector3();R.wl=[0,0];for(const c of R.wp)for(const i of c.v){e.fromBufferAttribute(p,i).applyMatrix4(R.wm);R.wl[0]=M.min(R.wl[0],e.y);R.wl[1]=M.max(R.wl[1],e.y)}}
 if(k.startsWith('god')){const W=new Set(R.wp||[]);R.halo=rest.filter(c=>{if(W.has(c))return false;const b=c.b,sx=b.max.x-b.min.x;return b.min.y>.25&&(sx>1.2||b.max.z<-.02&&(sx>.7||M.abs(c.c.x)>.40||c.c.y>1.95))})}
 const o={cx:R.cx,wl:R.wl,wm:R.wm,head:pack(g,R.head)};o.back=back(pack(g,R.head.filter(c=>c===mc||c.v.length>60&&c.c.z<.16)),-.03,.42,{god0:0x1a1210,god1:0xa8c4e4,god2:0xe4e4dc,god3:0xb8a4dc}[k]);if(R.wp)o.wp=pack(g,R.wp,1);if(R.halo&&R.halo.length)o.halo=pack(g,R.halo);o.n=[R.head.length,(R.wp||[]).length,(R.halo||[]).length];g.dispose();return o};
const NM={quick:0,stab:0,bite:0,punch:0,slash:0,heavy:1,slam:1,pounce:1,dive:1,charge:1,throw:1,sweep:2,flap:2,cast:3,call:3,howl:3,roar:3,rear:3};
const make=async(q,D)=>{const k=q[0],z=Z[k],c=z.c,fem=z.b[0]===2,P_=await cut(k),ap=[fem?1:0,...Array(29).fill(0)],mage=fem;
 const eq={w:mage?-1:-1,a:4,h:-1,c:-1,k:4,b:4,e:0,f:0,z:-1,ta:z.b[1]|z.b[2]<<5,tk:69,th:0,ts:0,gs:0},o=await RB2.human({n:D.k==='xem'?'c':'k',cls:mage?2:0,job:0,ap,eq},q[1]*1.08,fem?{bald:1}:{a:c[0],b:c[1],c:c[2],e:0,skin:c[3],bald:1,cp:c[4]||c[0]});
 if(!fem){const q=o.mg[0],m=q.material;if(!SK[k]){const r=SK[k]=m.clone();r.onBeforeCompile=m.onBeforeCompile;r.customProgramCacheKey=m.customProgramCacheKey;r.color.multiply(HEXC(c[3]||0xfff0e6))}q.material=SK[k]}
 noHead(o.mg[0],o.bones.head);for(const c of[...o.bones.head.children])if(c.isMesh)c.visible=false;
 // 사람 머리는 작게 줄여 새 머리 속에 넣음
 const hb=o.bones.head;hb.scale.setScalar(.5);o.g.updateMatrixWorld(true);const sh=z.y||0,H=o.at('head',-P_.cx,.01+sh,z.z||0),mt=mat(),add=(g,p)=>{const e=new T.Mesh(g,mt);e.castShadow=true;e.userData.r2=1;e.frustumCulled=false;p.add(e);return e};add(P_.head,H);if(P_.back)add(P_.back,H);
 if(o.halo){o.halo.parent&&o.halo.parent.remove(o.halo);o.halo=null}HAL.delete(o);if(o.cloth){const c=o.cloth.m;CAPES.delete(o.cloth);c.parent&&c.parent.remove(c);o.cloth=null}
 if(P_.halo){const S=o.at('spine002',-P_.cx*.5,0,-.05);o.dvH=S;add(P_.halo,S)}
 if(P_.wp){const K=new T.Group();K.scale.setScalar(z.w[3]);const e=add(P_.wp,K);e.matrixAutoUpdate=false;e.matrix.copy(P_.wm);o.slot.add(K);o.wpn=K;if(z.m[0][0][0]==='g'){K.userData.gs=1;o.wp=o.wp||K}}
 for(const q of o.mg){const si=q.geometry.attributes.skinIndex,B_=q.skeleton&&q.skeleton.bones,m=[].concat(q.material)[0];if(m&&m.name==='none'){q.visible=false;continue}if(!si||!B_||q===o.mg[0])continue;let n=0,h=0;for(let j=0;j<si.count;j+=5){n++;const b=B_[si.getX(j)];if(b&&b===o.bones.head)h++}if(h/n>.9)q.visible=false}
 o.war=1;o.div=k;let la=null,i1=0,i2=0,mv='',sq=0,ly=0;const CP=new T.Vector3(),GP=new T.Vector3(),a0=(b,dt,sp)=>{const g=o.g,r0=g.rotation.y;GP.copy(g.position);CP.copy(cam.position);cam.position.set(b.x+3,CP.y,b.z+3);o.dead=b.dead?1:0;try{charAt(o,b.x,b.z,b.r,(sp||0)/o.ms*1.25,dt*(b.dead?1:.9))}finally{cam.position.copy(CP)}g.position.copy(GP);g.rotation.y=r0},god=k.startsWith('god');
 /* 밑창: 발·발가락 뼈에 붙은 점 가운데 아래쪽만 골라, 매 순간 바닥 문양(0.06) 바로 위에 세움 */
 let SV=null;const sv=new T.Vector3(),soleY=()=>{const g=o.g;if(!SV){SV=[];g.traverse(q=>{if(!q.isSkinnedMesh)return;const p=q.geometry.attributes.position,si=q.geometry.attributes.skinIndex,ft=q.skeleton.bones.map(b=>/foot|toe/i.test(b.name)?/R$/.test(b.name)?2:1:0);for(const sd of[1,2]){let l=[],lo=1e9,hi=-1e9;for(let i=0;i<p.count;i++)if(ft[si.getX(i)]===sd){const y=p.getY(i);l.push(i);lo=M.min(lo,y);hi=M.max(hi,y)}if(!l.length)continue;l=l.filter(i=>p.getY(i)<lo+(hi-lo)*.35);const n=M.ceil(l.length/36);SV.push([q,l.filter((_,k)=>k%n===0)])}})}
  g.updateMatrixWorld(true);let lo=1e9;for(const[q,l]of SV){let a=q,v=1;for(;a&&a!==g;a=a.parent)if(!a.visible)v=0;if(!v)continue;for(const i of l){sv.fromBufferAttribute(q.geometry.attributes.position,i);q.boneTransform(i,sv);sv.applyMatrix4(q.matrixWorld);if(sv.y<lo)lo=sv.y}}return lo>1e8?null:lo-g.matrixWorld.elements[13]};
 o.an=(b,dt,sp)=>{UU.uT.value=now;UU.uRm.value.set(D.c).multiplyScalar(.55);const a=b.act,F=o.mvm;hb.scale.setScalar(.5);
  if(a&&a!==la){la=a;const t=NM[a.k];mv=a.k==='weak'?'':t===3?'c3':t===1?z.m[1][i2++%z.m[1].length]:t===2?z.m[0][i1++%z.m[0].length]:t===0?z.m[0][i1++%z.m[0].length]:'';if(mv&&F&&FIGHT.A[mv])FIGHT.go(o,mv)}
  if(!a)la=null;
  // 예고가 차오르는 동안 힘을 모으고, 터지는 순간에 휘두름
  if(a&&mv&&F&&FIGHT.A[mv]){const x=a.t/a.d;F.fn=mv;F.ft=x<.3?.055*se(x/.3):x<.86?.055+.02*(x-.3)/.56:.075+.10*(x-.86)/.14;F.fk=1}
  a0(b,dt,sp);hb.scale.setScalar(.5);
  let y=0,rx=0,ry=0,fz=0;if(a&&!b.dead){const x=a.t/a.d,wu=se(x/.5)*(1-se((x-.84)/.12)),im=se((x-.84)/.12);if(a.k==='weak'){rx=.30*M.min(1,a.t*3)*(1-se((x-.9)/.1))}else if(NM[a.k]===3){y=(god?.35:.12)*M.sin(PI*x);rx=-.10*M.sin(PI*x)}else{fz=-.14*wu+.26*im;y=NM[a.k]===1?.10*wu:0;rx=-.10*wu+.09*im;if(NM[a.k]===2)ry=-.5*wu+im*(TA+.0)}sq=im}else sq*=M.max(0,1-dt*6);
  if(!a&&!b.dead){fz=.26*sq;rx=.09*sq}
  if(!b.dead)y+=M.max(0,rx)*.42;if(god&&!b.dead){ly=.06+.035*M.sin(now*1.4)}else ly*=M.max(0,1-dt*3);
  const m=o.m;m.position.set((o.m0?o.m0[0].x:0),(o.m0?o.m0[0].y:0)+y+ly,(o.m0?o.m0[0].z:0)+fz);m.rotation.set(rx,ry,0,'YXZ');if(!b.dead){const sy=soleY();if(sy!==null){const up=.08+(god?ly:0)-sy;if(up>0||!a)m.position.y+=up/o.g.scale.y}}if(o.dvH)o.dvH.rotation.z=.035*M.sin(now*.9)};
 return RB2.finish(o)};DIV.make=make;DIV.cut=cut;
}
const PC={},BLK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==',i0=RB2.img,KS=Object.keys(R_);DIV.RK=R_;
for(const k of KS){const q=R_[k],D=RAID.find(d=>d.k===k),f0=RB2.MK[k];if(!D||!f0)continue;D.n=q[3];D.e=q[4];if(q[5])D.d=q[5];D.h=q[2];D.sc=q[1]*.95;if(q[6])RB2.ADD[k][0]=q[6];if(q[7])q[7].forEach((n,i)=>{if(D.tp[i])D.tp[i][0]=n});RB2.MK[k]=async()=>{try{return await DIV.make(q,D)}catch(e){console.warn('div raid',e);return f0()}}}
{const f=RB2.MK.twin;RB2.MK.twin=async()=>{const o=await f();o.ly=.25;return o}}
{const t=RAID.find(d=>d.k==='drown');if(t)t.tp[3][1]='맞으면 신장 앞으로 끌려갑니다';const u=RAID.find(d=>d.k==='monk');if(u)u.tp[3][1]='신장의 곁으로 달려드십시오';const v=RAID.find(d=>d.k==='xax');if(v)v.tp[1][1]='나간 칼날은 비스듬히 돌아옵니다'}
/* 여덟 장을 잘라 만드는 일은 레이드 창을 처음 열 때, 또는 시작하고 한참 뒤에 (시작할 때 0.3초를 먹었음) */
let ld=()=>{ld=()=>{};cut_()};{const t=setInterval(()=>{if(!started||now<45||document.hidden)return;clearInterval(t);ld()},5000)}
RB2.img=k=>R_[k]?(ld(),PC[k]||BLK)+`#rb_${k}.webp`:i0?i0(k):null;
const cut_=()=>{const im=new Image();im.onload=()=>{const s=im.naturalWidth/4;KS.forEach((k,i)=>{const c=document.createElement('canvas');c.width=c.height=s;c.getContext('2d').drawImage(im,(i%4)*s,(i/4|0)*s,s,s,0,0,s,s);PC[k]=c.toDataURL('image/webp',.88)});if(typeof sheet!=='undefined'&&sheet==='raid'&&S)open('raid')};im.src='rb_div.webp'};
}
}

/* ── 우두머리 대사: 싸우기 전 [우두머리, 나], 쓰러졌을 때 [우두머리, 나], 졌을 때 [우두머리]. 누르면 넘어가고 자동 반복 때는 건너뜀 ── */
{const W={
fox:['쉿. 달이 방아 소리를 듣고 있어. 네 심장도 곱게 빻아 줄까?','떡메부터 내려놓으시지. 달은 내가 재워 주겠다.','아아… 달빛이 식었네. 방아는… 네가 찧어 줘.','편히 쉬어라. 오늘 밤은 조용할 것이다.','벌써 끝이야? 한 절구도 안 됐는데.'],
giant:['금줄을 넘은 발이로구나. 산도 나를 막지 못했거늘!','지키던 마을은 이제 없다. 그만 눈을 떠라.','이제야… 들린다. 마을의 닭 우는 소리가….','그대가 지킨 것은 내가 이어 지키겠다.','크하하! 산에 들이받힌 기분이 어떠냐!'],
drown:['늦었군. 밤의 물길에서는 먼저 온 자가 살아남지.','먼저 왔으니 먼저 떠나게 해 주마.','내가… 두 번째라니. 물이 참 맑구나….','순서는 끝난 뒤에 정해지는 법이다.','보았나? 칼은 못 보아도 물결은 보았겠지.'],
monk:['듣거라! 이 북소리 한 번에 백 년의 번뇌가 타 버린다!','훔친 북으로 깨달음을 얻겠다고?','허허… 고요하구나. 이것이… 그토록 찾던 소리였나.','북은 하늘에 돌려놓겠다.','아직 귀가 덜 열렸구나. 다시 오너라.'],
twin:['월아: 하나를 베면. 월하: 다른 하나가 너를 벤다.','그럼 둘을 함께 베면 되겠군.','월하야… 손을 놓지 마. / 응, 언니. 이제 같이 가자.','달은 둘이어도 밤은 하나다.','둘이서 하나를 못 이길 리가 없잖아?'],
spider:['어서 와. 네가 누울 비단은 벌써 다 짜 두었단다.','그 비단, 네 수의로 쓰게 될 것이다.','실이… 다 풀려 버렸네. 곱게 짰는데….','묶인 자들은 이제 자유다.','움직일수록 조여 온단다. 착하지?'],
asura:['붉은 달이 떴다! 내 창 앞에 설 자가 아직 남아 있었느냐!','오늘 밤을 끝으로 그 달은 지지 않겠나.','좋은 승부였다… 달려라. 멈추지 말고….','제단의 불은 꺼졌다. 이제 쉬어라.','느리다! 말발굽 소리도 못 들었느냐!'],
crow:['내가 울기 전에는 아침도 오지 않는다!','그렇다면 오늘 아침은 내가 부르지.','해가… 나 없이도 뜨는구나. 곱다….','그대가 부른 아침을 모두 기억할 것이다.','울음 한 번에 쓰러지다니, 싱거운 아침이로다!'],
xsn:['달 우물에 비친 네 얼굴… 이미 가라앉고 있구나.','우물이 깊어 봐야 하늘보다 깊겠느냐.','물 위로… 달이 보인다. 참 오랜만이야….','우물은 메우지 않겠다. 달이 쉴 곳이니.','가라앉으렴. 아래는 조용하단다.'],
xbu:['화덕이 식기 전에 와 주었군. 마침 쇠가 모자랐다!','나는 두들길수록 단단해지는 쇠다.','훌륭한… 담금질이었다. 내 도끼는 네가 녹여라….','그 쇠로 가장 좋은 검을 벼리겠다.','무른 쇠로다! 다시 달구어 오너라!'],
xsw:['주군께서 돌아오실 때까지, 누구도 이 문을 지날 수 없다.','백 년이 지났다. 기다림을 끝내도 좋다.','눈이… 녹는구나. 주군, 봄이 왔습니다….','그대의 충절은 얼지 않을 것이다.','너도 얼음 속에서 함께 기다리거라.'],
xtr:['낙엽 한 장 허락하지 않으리라. 이 숲의 가을은 끝나지 않는다.','잎이 져야 새싹이 돋는다.','그렇구나… 놓아야… 봄이 오는 것을….','만 년을 버텼으니, 이제 쉬어도 된다.','거름이 되어라. 숲은 너를 잊지 않으마.'],
xax:['백 번을 이겼다. 그 끝이 이 쇠사슬이었지. 너는 몇 번째냐!','백한 번째. 그리고 마지막이다.','하하! 드디어… 졌다! 이리도 후련할 줄이야….','장군, 이제 아무도 그대를 가두지 못한다.','아직 멀었다! 나를 이겨 줄 자는 어디 있느냐!'],
xbd:['먹구름이 묻는다. 벼락을 견딘 적이 있느냐?','견딘 적은 없다. 베어 본 적은 있지.','천둥이… 멎었네. 이렇게 조용한 하늘은… 처음이야.','하늘도 가끔은 쉬어야 한다.','목소리만으로도 쓰러지는구나.'],
xbg:['왕의 잠을 깨우지 마라. 한 발만 더 오면 문다.','무덤은 모래가 되었다. 지킬 왕은 이제 없다.','폐하… 저도 이제… 곁에 눕겠습니다….','끝까지 지켰다. 그것으로 충분하다.','돌아가라. 왕께서 주무신다.'],
xcr:['별 맛을 아느냐? 하나 더 떨어뜨려 줄 테니 받아 먹어 봐라!','훔친 별이다. 토해 내게 해 주지.','우키… 배부르게 놀았다. 별은… 제자리에 걸어 다오….','밤하늘에서 다시 보자, 도둑 원숭이.','깔깔! 별 하나에 나가떨어졌구나!'],
xdr:['지옥도 나를 태우지 못했다. 네 불꽃은 얼마나 뜨거우냐?','뜨거움은 창끝에서 보여 주마.','불이… 꺼져 간다. 처음으로… 시원하구나….','지옥불은 여기서 끝난다.','재도 남기지 마라. 바람이 귀찮아한다.'],
xem:['하늘은 셋으로 부서졌고, 나는 그것을 이으려 했다. 너도 하늘을 베러 왔느냐?','아니. 그대가 놓지 못한 칼을 거두러 왔다.','부러진 것은… 하늘이 아니라 나였군. 남은 하늘을… 부탁한다.','세 개의 왕좌는 내가 짊어지겠다.','아직 이르다. 하늘은 그런 칼에 열리지 않는다.']};
RB2.SAY=W;let cur=null;const nm=k=>RAID.find(d=>d.k===k),box=()=>{let e=$('rsay');if(!e){e=document.createElement('div');e.id='rsay';e.setAttribute('aria-live','polite');$('hud').append(e);e.onclick=()=>cur&&step()}return e},off=()=>{const e=$('rsay');e&&e.remove();cur=null};
const step=()=>{const c=cur;if(!c)return;if(++c.i>=c.l.length){off();c.end();return}const[me,t]=c.l[c.i],D=c.D,e=box();c.t=0;c.d=M.max(2,1+t.length*.062);e.className=(me?'me':'')+(c.full?' fu':'');e.style.setProperty('--c',me?'#ffd98a':HX(D.c));e.innerHTML=`${me?'':`<img alt="" src="${RB2.img&&RB2.img(D.k)||`rb_${D.k}.webp`}">`}<p><b></b><span></span><i>눌러서 넘기기 ▸</i></p>`;e.querySelector('b').textContent=me?S.name:D.n;e.querySelector('span').textContent=t},M=Math,HX=n=>'#'+n.toString(16).padStart(6,'0');
const start=(D,l,full,end)=>{off();cur={D,l,full,end,i:-1,t:0,d:0,tk:RD.tk};step()},quick=()=>RD.help||RB2.LP.on||RD.b&&RD.b.others.size>0;
RB2.sayWin=(D,go)=>{const w=W[D.k];if(!w||quick())return 0;const tk=RD.tk;later(()=>{if(RD.on&&RD.tk===tk)start(D,[[0,w[2]],[1,w[3]]],0,go)},.8);return 1};
RB2.sayFail=D=>{off();const w=W[D.k];return w?`<q class="rsq">${w[4]}</q>`:''};
let seen=-1;const t0=tick;tick=dt=>{const r=t0(dt);if(!started)return r;const b=RD.on&&RD.b;if(cur&&(!RD.on||cur.tk!==RD.tk))off();
 if(b&&b.st==='in'&&seen!==RD.tk){if(!b.o)RB2.ET=0;else{seen=RD.tk;const w=W[b.k];if(w&&!quick()){RB2.ET=1e9;b.sy=1}}}
 if(b&&b.st==='in'&&b.sy===1&&b.it>2.9){b.sy=2;start(RD.D,[[0,W[b.k][0]],[1,W[b.k][1]]],1,()=>{RB2.ET=0;RD.t0=M.max(RD.t0,Date.now())})}
 if(cur&&(cur.t+=dt)>cur.d)step();return r};
const s=document.createElement('style');s.textContent=`#hud:has(#rsay) #rdc :is(.nm,.rfa,.rft){visibility:hidden}#rsay{position:fixed;left:0;right:0;bottom:0;z-index:9;display:flex;align-items:flex-end;justify-content:center;gap:14px;padding:0 16px calc(13vh + env(safe-area-inset-bottom));cursor:pointer;pointer-events:auto;animation:rsI .28s ease-out both}#rsay.fu{top:0}@keyframes rsI{from{opacity:0;transform:translateY(12px)}}
#rsay img{flex:none;width:92px;height:92px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px var(--c),0 0 20px var(--c)}#rsay p{position:relative;box-sizing:border-box;width:min(620px,100%);margin:0;padding:13px 18px 26px;border-radius:16px 5px;background:#070a13e8;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--c) 65%,#0000),0 6px 26px #000a}
#rsay b{display:block;font:900 17px/1.3 var(--se);color:color-mix(in srgb,var(--c) 55%,#fff)}#rsay span{display:block;margin-top:5px;font:700 18px/1.5 var(--go);color:#fff6e4;word-break:keep-all}#rsay i{position:absolute;right:14px;bottom:7px;font:600 12px/1 var(--go);color:#b9b3a4}#rsay.me p{border-radius:5px 16px;text-align:right}
.rsq{display:block;margin:0 0 8px;font:700 16px/1.45 var(--se);color:#ffe2b0;quotes:'「' '」'}@media(max-height:560px){#rsay{padding-bottom:12vh}#rsay img{width:66px;height:66px}#rsay p{padding:8px 14px 20px}#rsay span{font-size:16px}}@media(prefers-reduced-motion:reduce){#rsay{animation:none}}`;document.head.append(s)}
