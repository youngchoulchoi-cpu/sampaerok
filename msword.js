/* 술사의 마법검: 날이 갈라진 자리에 수정을 품고 날에 빛 글자가 새겨진 검. 모형 hvm<갈래>.json (만드는 곳: guide/tools/heaven/magic.py), 그림은 천명 무기와 같은 hv_*.webp.
   쥐는 자세는 칼과 같고(WPK), 벨 때 칼끝에서 마법이 나감. 의선의 보주장과 적 술사의 지팡이는 그대로 */
const MSWD={on:1,K:['A','A','B','C','C']};
{const TIP=1.075,Y0=.064,CM=new Map();let cur=null;
 // 날의 빛 글자: 뿌리에서 끝으로 빛이 흘러감
 const uT={value:0};const core=(id,h)=>{let m=CM.get(id);if(m)return m;const c=new T.Color(h);m=new T.MeshBasicMaterial({color:c,toneMapped:false,fog:false,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uMs=uT;s.vertexShader=s.vertexShader.replace('void main() {','varying float vMs;void main() {vMs=position.y;');s.fragmentShader=s.fragmentShader.replace('void main() {','uniform float uMs;varying float vMs;void main() {').replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat w_=pow(.5+.5*sin(vMs*7.-uMs*3.2),4.);gl_FragColor.rgb*=.55+1.5*w_;gl_FragColor.rgb+=vec3(.55)*w_*w_;')};m.customProgramCacheKey=()=>'msw';CM.set(id,m);return m};
 const PL=[[.62,.66,.72],[.78,.88,.94],[.72,.86,1.08],[.80,.78,1.12]],GD=[[.62,.50,.36],[.98,.86,.62],[1.16,.80,.34],[1.20,.78,.34]],EN_=[[.16,.12,.10],[.03,.17,.11],[.03,.10,.42],[.17,.04,.42]];
 const pal=r=>[[1,1,1],PL[r],GD[r],EN_[r],[.05,.05,.07],[1,1,1]];
 const d0=dress;dress=(o,e)=>{const s=cur;cur=o.opt;try{return d0(o,e)}finally{cur=s}};
 const sw=()=>cur?MSW(cur):S&&S.cls===2&&JB()!==5;
 // 천명 무기 그림을 쓰는 모형을 무기 자리에 앉힘: k 모형 이름, tip 칼끝 높이, bend 휨, core_ 빛 글자 흐름
 const make=(cls,n,r,en,th,k,tip,o={})=>{const g=WPN0(0,n,r,en),U=g.userData,c=r>3?LG.wcOf([cls,n,r,en,th]):0,q=c?LG.tcOf(c):null,hv=c>63,h=q?new T.Color(q.g).getHex():RARC[r],id=r>3?c:'r'+r,cz=o.cu||(()=>0);
  const strip=()=>{for(const o of[...g.children]){const m=o.material;if(m&&m.isShaderMaterial&&o.geometry!==ballG&&U.E)continue;g.remove(o)}U.fl.length=0;U.tas=null};
  const put=D=>{strip();HVN.dye(D,k,id,r>3?null:pal(r)).forEach((b,i)=>{if(!b)return;const m=new T.Mesh(b,i>1?core(id,h):i?r>3?HVN.gem(c):amat('gem',r,n):HVN.mat());m.castShadow=!i;m.frustumCulled=false;if(i>1)m.layers.enable(1);g.add(m)});
   if(o.gl){glow(g,h,.20+.07*r+(hv?.12:0),0,.225,0,.20).layers.enable(1);if(r>1)glow(g,h,.05+.03*r,0,.70,0,.30).layers.enable(1)}else if(hv)glow(g,h,.26,0,.42,0,.18).layers.enable(1)};
  U.tip=V(0,tip,cz(1));U.path=[0,.12,.25,.4,.55,.7,.85,1].map(t=>V(0,Y0+t*(tip-Y0),cz(t)));U.w=o.w||.028;if(r>3)U.col=h;U.hv=hv?1:0;
  HVN.mat();const F=HVN.load(k);if(F.d)put(F.d);else LOADS.push(F.then(put).catch(()=>{}));return g};
 const kind=(c,L)=>c>63?HVN.K[c&31]||'D':L;MSWD.make=make;MSWD.cur=()=>cur;MSWD.kind=kind;
 const w0=weapon;weapon=(cls,n,r,en=0,th)=>{if(cls!==2||!MSWD.on||!sw())return w0(cls,n,r,en,th);
  if(cur&&(cur.low||cur.raw)){const g=w0(0,n,Math.min(r,3),en);g.userData.ms=1;return g}
  const c=r>3?LG.wcOf([cls,n,r,en,th]):0,g=make(cls,n,r,en,th,'m'+kind(c,MSWD.K[r]),TIP,{gl:1});g.userData.col=c?new T.Color(LG.tcOf(c).g).getHex():RARC[r];g.userData.ms=1;return g};
 /* 베는 동작에 맞춰 검에서 빛이 뻗음 */
 const m0=motion;motion=(o,c,k)=>{m0(o,c,k);if(c===2&&!WPK(o)&&o.wp&&o.wp.userData.tip)trailFor(o,o.wp.userData.col||RARC[Math.max(0,o.opt.eq.w)]).on=.5};
 const at0=attack;attack=()=>{const r=at0();if(r&&S.cls===2&&P.m&&!WPK(P.m)&&!P.mt){const h3=P.cb===3,s=side,c=P.m.wp&&P.m.wp.userData.col||RC();later(()=>{if(P.dead)return;const y=hgt(P.x,P.z)+(P.fh||0);slash(P.x,y+1.18,P.z,h3?2.5:1.9,fR(),h3?0:.2,c,h3?.28:.2,h3?0:s*.75)},.07)}return r};
 const t0=auraTick;auraTick=(dt,t)=>{uT.value=t%6283;return t0(dt,t)};
 // 예전 이름으로 저장된 무기
 const e0=ensure;ensure=()=>{e0();if(S.cls===2&&S.job!==5)for(const i of[S.eq&&S.eq.w,...(S.bag||[])])if(i&&i.s==='w'&&typeof i.n==='string'&&i.n.includes('지팡이'))i.n=i.n.replace('지팡이','마법검')};
 /* ── 동작 ── 칼로 베면서 쏨: 닿는 순간이 .10이라 칼 동작보다 준비를 짧게 */
 if(typeof FIGHT!=='undefined'&&FIGHT.A){const A=FIGHT.A,I=FIGHT.IX,rt=(L,f)=>L.map(k=>{const a=k.a.slice(),t=k.t<=.15?k.t*.70:k.t-.045;f&&f(a,t);return{t,a}}),mk=(n,m,f)=>{const q=A[n];if(q)A[m]={T:q.T-.045,f:rt(q.f,f),m:rt(q.m,f)}},set=(a,g,v)=>FIGHT.GRP[g].forEach((k,i)=>a[I[k]]=v[i]);
  mk('s1','m1');mk('s2','m2');
  // 셋째: 검을 머리 위로 세워 왼손으로 날을 훑고, 내리그으며 앞으로 찌름
  const c3=A.c3,G=s=>FIGHT.G0[s],bd=s=>c3[s].map((k,i,L)=>{const a=k.a.slice(),t=k.t;if(i===L.length-1)return{t,a:G(s).slice()};if(t<=.05){set(a,'wR',[-.10,.96,-.24]);set(a,'cu',[.15])}else if(t<=.21){set(a,'aR',[.16,-.04,.94]);set(a,'wR',[-.02,.10+.0*t,1]);if(t<.15)set(a,'wR',[-.02,.52,.85])}else{set(a,'aR',[.34,.02,.72]);set(a,'wR',[-.12,.62,.78])}return{t,a}});
  A.m3={T:c3.T,f:bd('f'),m:bd('m')};
  A.m4=A.s1}
}
