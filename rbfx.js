/* 환생 연출 (5초): 기 모으기 → 빛의 막 → 폭발 → 재탄생. 그림 조각은 한 번만 만들어 두고 색만 바꿔 씀.
   환생 자체는 폭발 순간에 이루어짐. 바깥에서 쓰는 이름은 RBX 하나 */
var RBX=(()=>{const M=Math,U={on:0,t:0,g:null,tier:-1},TB=2.05,TE=5.4,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},C=()=>new T.Color(),un={t:{value:0},k:{value:0},f:{value:0},a:{value:C()},b:{value:C()},w:{value:C()},nz:{value:noiseT}};
 const VS='varying vec2 u;varying vec3 n,p;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);p=-m.xyz;gl_Position=projectionMatrix*m;}',HD='uniform float t,k,f;uniform vec3 a,b,w;uniform sampler2D nz;varying vec2 u;varying vec3 n,p;\n';
 const mat=(fs,o={})=>new T.ShaderMaterial({uniforms:un,vertexShader:VS,fragmentShader:HD+fs,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,toneMapped:false,...o});
 // 몸을 감싸고 오르는 기운 줄기
 const ribbon=(turn,r0,r1,h,wd,ph)=>{const N=90,P_=[],V_=[],I=[];for(let i=0;i<=N;i++){const s=i/N,A=ph+s*turn*6.2832,r=r0+(r1-r0)*M.pow(s,.8),y=h*M.pow(s,1.15),W_=wd*M.sin(M.PI*M.min(1,s*1.08))+.01;for(const e of[-1,1]){P_.push(M.cos(A)*(r+e*W_*.18),y+e*W_,M.sin(A)*(r+e*W_*.18));V_.push(s,e*.5+.5)}if(i<N){const q=i*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P_,3));g.setAttribute('uv',new T.Float32BufferAttribute(V_,2));g.setIndex(I);g.computeVertexNormals();return g};
 const build=()=>{const g=U.g=new T.Group(),add=(q,m,n)=>{const o=new T.Mesh(q,m);o.frustumCulled=false;o.layers.enable(1);o.renderOrder=5;g.add(o);U[n]=o;return o};g.visible=false;
  const fl=new T.PlaneGeometry(1,1).rotateX(-M.PI/2);U.rings=[0,1,2,3].map(i=>add(fl,new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,toneMapped:false}),'rg'+i));
  const rm=mat('void main(){float e=1.-abs(u.y*2.-1.);float z=texture2D(nz,vec2(u.x*1.6-t*.9,u.y*.35+t*.07)).r;float hd=smoothstep(0.,.10,u.x)*smoothstep(1.,.72,u.x)*smoothstep(-.05,.25,k*1.5-u.x);float c=pow(e,1.6)*(.35+1.5*z*z);float cr=pow(e,9.);gl_FragColor=vec4((mix(a,b,z)*c*.8+w*cr*.55)*hd*(1.-f),1.);}');
  U.vx=new T.Group();g.add(U.vx);for(const[tn,r0,r1,h,w,p]of[[1.7,2.7,.62,3.0,.20,0],[1.7,2.7,.62,3.0,.20,2.09],[1.7,2.7,.62,3.0,.20,4.19],[2.4,1.7,.85,2.5,.09,1.1],[2.4,1.7,.85,2.5,.09,4.2]]){const o=new T.Mesh(ribbon(tn,r0,r1,h,w,p),rm);o.frustumCulled=false;o.layers.enable(1);o.renderOrder=6;U.vx.add(o)}
  // 빛의 막: 아래에서 위로 덮이고, 터지기 직전에 금이 감
  add(new T.SphereGeometry(1,44,30),mat('void main(){vec3 V=normalize(p),N=normalize(n);float fr=pow(1.-abs(dot(V,N)),1.7);float z=texture2D(nz,vec2(u.x*3.+t*.12,u.y*1.5-t*.55)).r,q=texture2D(nz,vec2(u.x*5.-t*.2,u.y*3.-t*.9)).r;float cv=smoothstep(.0,.12,k*1.18-u.y+(z-.5)*.22),ed=cv*(1.-smoothstep(.10,.26,k*1.18-u.y+(z-.5)*.22));float ck=smoothstep(.030,.0,abs(texture2D(nz,u*vec2(2.6,1.7)).r-.5))*f;vec3 c=mix(a,b,q)*(fr*.95+.035+.35*z*z*fr)*cv+w*(ed*.8+ck*1.5*cv+pow(fr,5.)*.5*cv);gl_FragColor=vec4(c,1.);}',{side:T.FrontSide}),'sh');U.sh.scale.set(1.02,1.42,1.02);
  // 하늘까지 솟는 빛기둥
  const bm=mat('void main(){vec3 V=normalize(vec3(p.x,0.,p.z)),N=normalize(vec3(n.x,0.,n.z));float e=pow(abs(dot(V,N)),1.6);float z=texture2D(nz,vec2(u.x*4.,u.y*1.4-t*1.6)).r,q=texture2D(nz,vec2(u.x*9.+t*.1,u.y*.7-t*2.6)).r;float y=smoothstep(1.,.35,u.y)*smoothstep(0.,.015,u.y);vec3 c=(mix(a,b,z)*(.45+1.1*z)+w*pow(q,3.)*1.6)*e*y*f;gl_FragColor=vec4(c*.17,1.);}');add(new T.CylinderGeometry(1,1,46,48,1,true).translate(0,23,0),bm,'bm');add(new T.CylinderGeometry(1,1,46,28,1,true).translate(0,23,0),bm,'bn');
  // 퍼지는 구체 충격파
  add(new T.SphereGeometry(1,40,24),mat('void main(){vec3 V=normalize(p),N=normalize(n);float fr=pow(1.-abs(dot(V,N)),3.);float z=texture2D(nz,u*vec2(4.,2.)+t*.1).r;gl_FragColor=vec4((mix(a,w,fr)*fr*(.4+.6*z))*f*.34,1.);}'),'wv');
  // 파편
  const n=U.n=Q<1?46:84,im=U.im=new T.InstancedMesh(new T.TetrahedronGeometry(.11),new T.MeshBasicMaterial({color:0xffffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}),n);im.frustumCulled=false;im.layers.enable(1);im.renderOrder=6;g.add(im);U.sd=Array.from({length:n},()=>{const a=rnd(TAU),e=M.acos(rnd(-.75,1)),v=rnd(5,13);return{x:M.sin(e)*M.cos(a),y:M.cos(e),z:M.sin(e)*M.sin(a),v,s:rnd(.5,1.7),r:[rnd(TAU),rnd(TAU),rnd(-9,9),rnd(-9,9)]}});
  sc.add(g);
  const s=document.createElement('style');s.textContent='#rbxd{position:fixed;inset:0;z-index:1;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 46%,#0000 18%,#04050cc8 78%)}#rbxf{position:fixed;inset:0;z-index:1;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 44%,#fffdf0 0,var(--c,#ffd27a) 40%,#0000 82%)}';document.head.append(s);for(const i of['rbxd','rbxf']){const e=document.createElement('div');e.id=i;e.setAttribute('aria-hidden','true');U[i]=e;R.domElement.after(e)}};
 const paint=r=>{const q=rbTier(r),c=HLC[q];un.a.value.set(c[0]);un.b.value.set(c[1]).lerp(new T.Color(0xffa040),q===8||q===7?.35:.12);un.w.value.set(c[2]);U.c=c;if(U.tier===q)return;U.tier=q;U.rings.forEach((o,i)=>{o.material.map=halTex(q,i%2);o.material.needsUpdate=true});U.im.material.color.set(c[2]);U.rbxf.style.setProperty('--c',c[1])};
 // 환생할 수 있게 되면 미리 그래픽에 올려 두어 처음 눌러도 멈칫하지 않음
 U.warm=()=>{if(U.w1||!started)return;U.w1=1;try{if(!U.g)build();paint(S.rb+1);const v=U.g.visible;U.g.visible=true;U.g.position.set(P.x,-900,P.z);R.compile(sc,cam);for(const o of U.rings)R.initTexture(o.material.map);U.g.visible=v}catch(e){console.warn('환생 연출',e)}};
 const m4=new T.Matrix4(),qq=new T.Quaternion(),eu=new T.Euler(),v3=V(),s3=V();
 U.play=go=>{if(U.on)return;if(!U.g)build();paint(S.rb+1);U.on=1;U.t=0;U.dy=1;U.go=go;view_();U.y0=yaw;U.d0=dist;U.p0=pit;U.pt=0;U.g.visible=true;U.lf=0;if(P.mt)mountOff();P.fall=0;P.inv=TE+2;auto=false;path=[];dest=null;tgt=null;P.chase=0;if(P.m)P.m.war=0;SFX.charge();SFX.gong(.7);if(typeof POSES!=='undefined'&&P.m)POSES.ev(P.m,'lv');U.low=matchMedia('(prefers-reduced-motion:reduce)').matches};
 // 가리는 물건(석등·나무·벽)이 없는 방향을 골라 그쪽으로 돌아감
 const view_=()=>{const N=typeof PFX!=='undefined'&&PFX.near?PFX.near(P.x,P.z):OBS,free=a=>{let m=9;for(const d of[2,3.2,4.4,5.6,6.8]){const X=P.x+M.sin(a)*d,Z=P.z+M.cos(a)*d;for(const o of N)m=M.min(m,M.hypot(o[0]-X,o[1]-Z)-(o[2]||.5));if(hgt(X,Z)>hgt(P.x,P.z)+1.6)m=M.min(m,-1);if(!walk(X,Z))m=M.min(m,-.5)}return m};let b=null,bs=-1e9;for(let i=0;i<24;i++)for(const s of[1,-1]){const a=yaw+(i%2?1:-1)*M.ceil(i/2)*.2618;let m=9;for(let k=0;k<=4;k++)m=M.min(m,free(a+s*k*.26));const q=M.min(m,1.2)*3-M.abs(wrap(a-yaw))*.35;if(q>bs){bs=q;b=[a,s]}}U.yt=b[0];U.dy=b[1]};
 const stop=()=>{U.on=0;U.lf=0;if(U.g)U.g.visible=false;U.rbxd.style.opacity=U.rbxf.style.opacity=0};
 const burst_=()=>{const x=P.x,z=P.z,y=hgt(x,z),c=U.c,go=U.go;U.go=null;go&&go();SFX.boom(2);SFX.crumble&&SFX.crumble();SFX.bolt&&SFX.bolt();shake=1;fovk=M.max(fovk||0,.6);for(let i=0;i<2;i++)later(()=>wave(x,z,9+i*6,c[0],.7),i*.16);crack(x,z,4.2,c[0]);rocksUp(x,z,6);dust(x,z,4,10,0x9a8a74);flash(x,y+2,z,c[0],3.4,.45);for(let i=0;i<6;i++)later(()=>{const a=i/6*TAU+.3;lightning(x+M.cos(a)*4.2,z+M.sin(a)*4.2,c[0],.8)},.08+i*.07);
  for(let i=0;i<70*Q;i++){const a=rnd(TAU),e=rnd(-.2,1.2),v=rnd(4,12);part(x,y+1.6,z,M.cos(a)*M.cos(e)*v,M.sin(e)*v,M.sin(a)*M.cos(e)*v,rnd(.7,1.6),rnd(.06,.18),i%3?c[0]:0xffffff,3,.6,i%4?0:1)}};
 U.tick=dt=>{if(!U.on)return;if(P.dead||!S){stop();return}U.t+=dt;const t=U.t,g=U.g,x=P.x,z=P.z,y=hgt(x,z),ch=sm(0,TB-.25,t),af=t-TB;un.t.value+=dt*(1+ch*1.6);g.position.set(x,y,z);jx=jy=0;path=[];dest=null;P.inv=M.max(P.inv,1);
  U.lf=1.05*sm(.35,TB-.2,t)*(1-sm(TB+.75,TB+2.0,t))+(t>1?M.sin(t*3.1)*.03*(1-sm(TB+.7,TB+1.6,t)):0);
  // 문양 고리: 땅에서 하나씩 솟아 몸을 감싸고, 폭발하면 넓게 퍼짐
  U.rings.forEach((o,i)=>{const s=sm(i*.22,i*.22+.7,t),k=af>0?1+M.pow(M.min(1,af/.9),.5)*(2.6-i*.4):1,h=i===0?.05:sm(.4+i*.25,TB-.1,t)*(i*.92)+.05,sz=[5.6,3.4,2.7,2.1][i];o.scale.setScalar(sz*s*k);o.position.y=h+(af>0&&i?af*.5:0);o.rotation.y+=dt*(i%2?-1:1)*(.5+ch*2.4+i*.3);o.material.opacity=s*(af>0?(i?.6*(1-sm(0,.8,af)):.55*(1-sm(1.6,3.2,af))):[.5,.42,.38,.34][i])});
  un.k.value=ch;U.vx.visible=af<.3;U.vx.rotation.y-=dt*(1.6+ch*7);U.vx.scale.set(1-.25*ch,1,1-.25*ch);
  // 막과 금: 폭발 뒤에는 같은 값으로 빛기둥과 충격파의 세기를 나타냄
  const sh=U.sh;sh.visible=t>.75&&af<0;if(af<0){un.f.value=sm(TB-.55,TB-.05,t);sh.position.y=1.12+U.lf*.9;const b=1+.03*M.sin(t*31)*un.f.value;sh.scale.set(1.02*b,1.42*b,1.02*b);if(sh.visible)un.k.value=sm(.75,TB-.35,t)}else un.f.value=M.min(1,af*9)*(1-sm(1.1,2.6,af));
  U.vx.visible=af<0;U.bm.visible=U.bn.visible=af>=0&&af<2.7;if(af>=0){const e=1-M.pow(1-M.min(1,af/.35),3),q=1-sm(.9,2.6,af)*.75;U.bm.scale.set(2.5*e*q,1,2.5*e*q);U.bn.scale.set(1.05*e*q,1,1.05*e*q);U.bn.rotation.y+=dt*2}
  const wv=U.wv;wv.visible=af>=0&&af<.75;if(wv.visible){const r=.8+M.pow(af/.75,.55)*13;wv.scale.setScalar(r);wv.position.y=1.4}
  const im=U.im;im.visible=af>=0&&af<1.9;if(im.visible){U.sd.forEach((d,i)=>{const w=d.v*(1-M.exp(-af*2.1))/2.1;v3.set(d.x*(.9+w),1.5+d.y*(1.2+w)-2.4*af*af,d.z*(.9+w));if(v3.y<.05)v3.y=.05;eu.set(d.r[0]+d.r[2]*af,d.r[1]+d.r[3]*af,0);s3.setScalar(d.s*(1-sm(1,1.9,af)));im.setMatrixAt(i,m4.compose(v3,qq.setFromEuler(eu),s3))});im.instanceMatrix.needsUpdate=true;im.material.opacity=1-sm(1.1,1.9,af)}
  // 빨려 드는 불씨 → 내려앉는 불티와 깃털
  U.pt+=dt*(af<0?150*(.3+ch):af<2.8?46:0)*Q;for(;U.pt>=1;U.pt--){const a=rnd(TAU);if(af<0){const r=rnd(2.4,4.6),h=rnd(0,3.2);part(x+M.cos(a)*r,y+h,z+M.sin(a)*r,-M.cos(a)*r*1.5-M.sin(a)*2.4,(1.3+U.lf-h)*1.3,-M.sin(a)*r*1.5+M.cos(a)*2.4,.62,rnd(.10,.24),rnd()<.7?U.c[0]:0xffffff,0,.1,rnd()<.25?1:0)}else{const r=M.sqrt(rnd())*4.2;part(x+M.cos(a)*r,y+rnd(3,6.5),z+M.sin(a)*r,rnd(-.4,.4),rnd(-1.5,-.6),rnd(-.4,.4),rnd(1.4,2.4),rnd(.07,.17),rnd()<.65?U.c[0]:0xfff4d8,.15,.4,rnd()<.4?7:1)}}
  if(af<0&&t>.6&&rnd()<dt*7){const a=rnd(TAU),r=rnd(1.6,3);zig(V(x+M.cos(a)*r,y+.1,z+M.sin(a)*r),V(x,y+1.2+U.lf,z),U.c[0],.14,.16,.5)}
  if(af>=0&&U.go)burst_();
  // 카메라: 천천히 돌아 들어갔다가 폭발에 물러남
  if(!U.low&&t<TE-.5){if(t<.9)yaw+=wrap(U.yt-yaw)*M.min(1,dt*4.5);yaw+=U.dy*dt*(af<0?.36:.14)*(1-sm(TE-1.6,TE-.5,t));const w=af<0?4.3:6.6;dist+=(w-dist)*M.min(1,dt*(af<0?1.4:5));pit+=((af<0?.10:.16)-pit)*M.min(1,dt*2)}else dist+=(U.d0-dist)*M.min(1,dt*3);
  U.rbxd.style.opacity=(.85*sm(0,.8,t)*(1-sm(TB,TB+.5,t))+.35*sm(TB+.3,TB+.6,t)*(1-sm(TB+1.6,TE-.6,t))).toFixed(3);U.rbxf.style.opacity=(U.low?0:af>=0?.55*M.exp(-af*9):sm(TB-.12,TB,t)*.5).toFixed(3);
  if(t>=TE)stop()};
 {const c0=charAt;charAt=(o,x,z,r,sp,dt)=>{const q=c0(o,x,z,r,sp,dt);if(U.on&&o===P.m&&U.lf>0){o.g.position.y+=U.lf;o.g.updateMatrixWorld(true)}return q}}
 {const p0=player;player=dt=>{if(U.on){jx=jy=0;for(const k in keys)keys[k]=0}p0(dt);U.tick(dt);if(!U.on&&!U.w1&&S&&S.rb<RBM&&S.lv>=rbNeed())U.warm()}}
 {const r0=rebirth;rebirth=()=>{if(U.on)return;if(S.rb>=RBM||S.lv<rbNeed()||PV.on||PV.st||RD.on||TW.on||P.dead||!P.m)return r0();shut();U.play(()=>r0())}}
 // 환생이 끝나면 다음 단계 빛깔도 미리 준비
 {const l0=onLevel;onLevel=()=>{l0();U.w1=0}}
 return U})();
