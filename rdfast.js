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
{const M=Math,TA=TAU,{raw,geo,stdM}=DIV;
/* ── 혈월제단의 우두머리: 구천탑의 신 넷과 열두 지신이 내려와 싸움. 걸음·내려치기·기 모으기는 그래픽 쪽에서 몸을 굽혀 만듦.
   모형에 등 쪽 면이 없으므로 카메라에게 등을 완전히 보이지 않게 몸을 돌림 ── */
if(typeof RB2!=='undefined'){const PI=M.PI,cl=clamp,se=k=>{k=cl(k,0,1);return k*k*(3-2*k)},B_={uB:{value:new T.Vector4()},uG:{value:0}},UU={uP:{value:V(0,0,0)},uT:{value:0},uM:{value:new T.Vector4()},uRm:{value:new T.Color(.5,.6,1)},nz:{value:noiseT}};let RM_=null;
const mat=()=>RM_||(RM_=stdM({...UU,...B_},{value:new T.Color(.55,.60,.72)},1));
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
const UP_=/^(cast|call|howl|roar|rear|perch)$/,HV=/^(slam|heavy|punch|pounce|dive|stomp)$/;
const make=async(q,D)=>{const J=await raw(),m=J.m.find(e=>e.k===q[0]);if(!m)throw Error('div '+q[0]);const g=geo(J.u,m),n=g.attributes.normal,h=new Uint8Array(m.n);J.u=0;for(let i=0;i<m.n;i++)h[i]=n.array[i*4+3]*2;g.setAttribute('aH',new T.BufferAttribute(h,1,true));
 const o={g:new T.Group(),mg:[],bones:{},act:{},opt:{cls:0,eq:{}},ms:q[1],div:q[0]},N=new T.Group(),e=new T.Mesh(g,mat()),god=q[0].startsWith('god'),rg=q[0]==='god0'||q[0]==='dog';/* 칼을 짚고 선 둘은 칼이 휘지 않게 몸통째 기울임 */e.frustumCulled=false;e.castShadow=true;e.userData.r2=1;N.add(e);o.g.add(N);const y0=-m.lo[1]+.03;let w=0,ph=0,cy=0;
 o.an=(b,dt,sp)=>{const k=b.act,t=k?cl(k.t/k.d,0,1):0,s=sin_(PI*t),x=B_.uB.value;B_.uG.value=god?1:0;UU.uT.value=now;UU.uP.value.set(P.x,1.2,P.z);UU.uRm.value.set(D.c).multiplyScalar(.8);w+=((sp>.2&&!b.dead?1:0)-w)*M.min(1,dt*7);ph+=dt*sp/q[1]*4.2;
  let y=y0+(god?.16+.05*M.sin(now*1.1):.035*w*M.abs(M.cos(ph))),z=0,rx=(god?.13:.07)*w,ry=0,tw=.10*w*M.sin(ph),pt=0,gl=0;
  if(k&&!b.dead){if(UP_.test(k.k)){pt=-.20*s;y+=(god?.22:.05)*s;gl=s}else if(k.k==='spin'||k.k==='sweep'){tw=1.05*M.sin(TA*t);ry=.45*M.sin(TA*t);y+=.10*s;gl=.4*s}else if(HV.test(k.k)){const u=t<.60?se(t/.60):t<.72?1-(t-.60)/.12*2:-(1-se((t-.72)/.28));pt=u>0?-.30*u:-.62*u;tw=.55*u;y+=.16*M.max(0,u);z=-.22*u;gl=M.max(0,-u)}else if(k.k!=='weak'){const u=t<.35?se(t/.35):t<.55?1-(t-.35)/.20*2:-(1-se((t-.55)/.45));tw=.62*u;pt=u>0?-.10*u:-.34*u;z=-.26*u;gl=.5*M.max(0,-u)}else{pt=.42*M.min(1,s*3);gl=0}}
  if(b.dead){const e_=se(b.dead/1.3);rx=-1.48*e_;y=y0*(1-e_)+.30*e_;tw=pt=0}
  if(rg){ry+=tw*.7;rx+=pt*.6;tw*=.1;pt*=.1}x.set(w,ph,tw,pt);UU.uM.value.x+=(gl*.8-UU.uM.value.x)*M.min(1,dt*9);
  // 등을 보이지 않게: 카메라 쪽에서 105도 안으로
  let a=M.atan2(cam.position.x-b.x,cam.position.z-b.z)-b.r;a=M.atan2(M.sin(a),M.cos(a));const c=b.dead?0:M.abs(a)>1.83?a-M.sign(a)*1.83:0;cy+=(c-cy)*M.min(1,dt*12);N.position.set(0,y,z);N.rotation.set(rx,ry+cy,0,'YXZ')};
 return o},sin_=M.sin;
const PC={},BLK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==',i0=RB2.img,KS=Object.keys(R_);DIV.RK=R_;
for(const k of KS){const q=R_[k],D=RAID.find(d=>d.k===k),f0=RB2.MK[k];if(!D||!f0)continue;D.n=q[3];D.e=q[4];if(q[5])D.d=q[5];D.h=q[2];D.sc=q[1]*.95;if(q[6])RB2.ADD[k][0]=q[6];if(q[7])q[7].forEach((n,i)=>{if(D.tp[i])D.tp[i][0]=n});RB2.MK[k]=async()=>{try{return await make(q,D)}catch(e){console.warn('div raid',e);return f0()}}}
{const f=RB2.MK.twin;RB2.MK.twin=async()=>{const o=await f();o.ly=.13;return o}}
{const t=RAID.find(d=>d.k==='drown');if(t)t.tp[3][1]='맞으면 신장 앞으로 끌려갑니다';const u=RAID.find(d=>d.k==='monk');if(u)u.tp[3][1]='신장의 곁으로 달려드십시오';const v=RAID.find(d=>d.k==='xax');if(v)v.tp[1][1]='나간 칼날은 비스듬히 돌아옵니다'}
RB2.img=k=>R_[k]?(PC[k]||BLK)+`#rb_${k}.webp`:i0?i0(k):null;
{const im=new Image();im.onload=()=>{const s=im.naturalWidth/4;KS.forEach((k,i)=>{const c=document.createElement('canvas');c.width=c.height=s;c.getContext('2d').drawImage(im,(i%4)*s,(i/4|0)*s,s,s,0,0,s,s);PC[k]=c.toDataURL('image/webp',.88)});if(typeof sheet!=='undefined'&&sheet==='raid'&&S)open('raid')};im.src='rb_div.webp'}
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
