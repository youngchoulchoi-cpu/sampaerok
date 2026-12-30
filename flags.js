/* 깃발: 수놓은 비단에 금테·금술·불꽃 가장자리, 금빛 창끝과 붉은 술. 마을·들·성·병사·공성탑이 모두 같은 것을 씀.
   흔들림은 그래픽카드가 셈하고, 깃발 하나는 천·가로대·창끝·술까지 합쳐 한 번에 그림 */
const FLG={U:{value:0},M:{},G:{}};
{const M=Math;
FLG.tx=f=>{const t=new T.TextureLoader().load(f,t=>{try{R.initTexture(t)}catch{}});t.encoding=T.sRGBEncoding;t.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());return t};
FLG.m=k=>{let m=FLG.M[k];if(m)return m;const t=FLG.tx(`bn_${k}.webp`);
 m=FLG.M[k]=new T.MeshStandardMaterial({map:t,roughness:.62,metalness:0,side:T.DoubleSide,alphaTest:.5,envMapIntensity:.9});
 const f=function(s){s.uniforms.fgT=FLG.U;s.vertexShader='uniform float fgT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
{float fv=max(0.,1.-uv.y),fw=uv.y<.0455?0.:smoothstep(0.,.8,fv)*(.30+.70*uv.x),fp=fgT*3.1+dot(transformed.xz,vec2(1.3,1.7))*.35;transformed+=objectNormal*fw*(sin(fp-fv*7.+uv.x*2.2)*.150+sin(fp*1.9-fv*13.+uv.x*4.)*.060+.05*sin(fgT*.7));}`);
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
float fgG;{vec3 c=diffuseColor.rgb;fgG=smoothstep(.10,.30,c.g)*smoothstep(.75,.35,c.b/max(c.r,.01))*step(c.g,c.r);/* 금실 */}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.34,fgG);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.72,fgG);').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{/* 비단 주름: 세로로 깊고 얕은 골 */float a=vUv.x*21.+sin(vUv.y*5.)*1.6;vec3 q=dFdx(-vViewPosition);normal=normalize(normal+normalize(q+vec3(1e-5))*cos(a)*.16*(1.-fgG*.5)*smoothstep(.05,.10,vUv.y));}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.09;/* 뒤에서 비치는 빛 */')};m.onBeforeCompile=f;m.customProgramCacheKey=()=>'flg1';return m};
const cat=l=>{let n=0,ni=0;for(const g of l){n+=g.attributes.position.count;ni+=g.index.count}const o=new T.BufferGeometry(),A={position:new Float32Array(n*3),normal:new Float32Array(n*3),uv:new Float32Array(n*2)},I=new Uint16Array(ni);let v=0,i=0;for(const g of l){for(const k in A)A[k].set(g.attributes[k].array,v*(k==='uv'?2:3));for(let j=0;j<g.index.count;j++)I[i+j]=g.index.array[j]+v;v+=g.attributes.position.count;i+=g.index.count}for(const k in A)o.setAttribute(k,new T.BufferAttribute(A[k],k==='uv'?2:3));o.setIndex(new T.BufferAttribute(I,1));return o};
const sw=(g,u0)=>{/* 그림 맨 아래의 금색·붉은색 조각을 씀 */const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u0+u.getX(i)*.4,.008+u.getY(i)*.028);return g},T4=(g,x,y,z=0,rx=0,ry=0,rz=0)=>{if(rx||ry||rz)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)));g.translate(x,y,z);return g};
/* 천만: 위 가운데가 원점, 아래로 늘어짐 */
FLG.cloth=(w,h,nx=5,ny=10)=>{const g=new T.PlaneGeometry(w,h,nx,ny);g.translate(0,-h/2,0);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,.0458+u.getY(i)*.93);return g};
/* 깃대에 다는 한 벌: 깃대 꼭대기 조금 아래가 원점, 천은 +x 쪽 */
FLG.std=(w,h,lo)=>{const k=[w,h,lo].join();if(FLG.G[k])return FLG.G[k].clone();const s=M.max(.55,M.min(1.4,w/1.3)),l=[FLG.cloth(w,h,lo?4:6,lo?7:12).translate(w/2+.05*s,0,0)],n=lo?6:9;l.push(sw(T4(new T.CylinderGeometry(.024*s,.024*s,w+.34*s,n),w/2-.02*s,.03*s,0,0,0,M.PI/2),0));for(const x of[-.19*s,w+.15*s])l.push(sw(T4(new T.SphereGeometry(.05*s,n,6),x,.03*s),0));
 // 창끝: 받침 고리, 잎 모양 날, 초승달 가지
 const L=new T.LatheGeometry([[.03,0],[.075,.03],[.05,.09],[.085,.14],[.04,.20],[.03,.24]].map(q=>new T.Vector2(q[0]*s,q[1]*s)),n);l.push(sw(T4(L,0,.12*s),0));const b=new T.CylinderGeometry(.001,.075*s,.42*s,4,1);b.scale(1,1,.32);l.push(sw(T4(b,0,.57*s),0));const d=new T.CylinderGeometry(.075*s,.02*s,.12*s,4,1);d.scale(1,1,.32);l.push(sw(T4(d,0,.31*s),0));if(!lo)for(const e of[-1,1]){const c=new T.TorusGeometry(.12*s,.016*s,5,8,M.PI*.62);l.push(sw(T4(c,e*.09*s,.42*s,0,0,e>0?0:M.PI,-.5),0))}
 // 붉은 술: 창끝 밑과 가로대 양끝
 const tas=(x,y,q)=>{l.push(sw(T4(new T.SphereGeometry(.034*q,n,5),x,y),0),sw(T4(new T.CylinderGeometry(.026*q,.062*q,.36*q,n,1,true),x,y-.20*q),.55))};tas(-.19*s,-.06*s,s);tas(w+.15*s,-.06*s,s);const r=new T.CylinderGeometry(.045*s,.115*s,.2*s,n,1,true);l.push(sw(T4(r,0,.03*s),.55));return(FLG.G[k]=cat(l)).clone()};
FLG.wide=n=>FLG['w'+n]||(FLG['w'+n]=new T.MeshStandardMaterial({map:FLG.tx(`gl_fl_${n}.webp`),roughness:.62,side:T.DoubleSide,alphaTest:.45,envMapIntensity:1}));
/* 세워 둔 깃발 */
{const b0=buildWorld;buildWorld=async(...a)=>{const r=await b0(...a);for(const m of banners){const k=NK.find(q=>m.material===WM['f'+q])||'k',h=m.userData.h||5;m.geometry.dispose();m.geometry=FLG.std(h>7?1.9:1.45,h>7?4.6:3.3);m.position.y+=.06;m.material=FLG.m(k);m.geometry.computeBoundingSphere();m.geometry.boundingSphere.radius+=.5}banners.length=0;return r};const s0=setFlag;setFlag=()=>{s0();if(WM.flag)WM.flag.material=FLG.m(war.own)}}
{const w0=worldTick;worldTick=(d,t)=>{w0(d,t);FLG.U.value=t%3600}}
{const f0=sgFlagMk;sgFlagMk=()=>{f0();const f=SG.flg;f.c.material=FLG.wide(S.nat);const t=new T.Mesh(FLG.std(.01,.01),FLG.m(S.nat));t.scale.setScalar(2.4);t.position.y=8.1;f.g.add(t)}}
}
