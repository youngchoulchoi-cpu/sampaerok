/* 적 떼: 사냥터마다 적을 더 많이 두고, 쓰러뜨릴수록 떼로 몰려옴 */
{const MN=matchMedia('(pointer:coarse)').matches?1.55:1.85,HD={n:0,t:0,u:[],w:0};
 const p0=populate;populate=()=>{p0();if(PV.on||RD.on||TW.on)return;const l=ZONES.filter(z=>!z.nat||z.nat===S.nat);for(const z of l){const b=z.kind<2?9:z.kind<3?7:6,n=Math.round(b*(MN-1));for(let j=0;j<n;j++)mkUnit({...mobEl(z.kind,false),kind:z.kind},z.x,z.z,z.r*.8)}};
 const ok=()=>started&&!P.dead&&!RD.on&&!PV.on&&!TW.on&&!(typeof SG!=='undefined'&&SG.on)&&!EV.k&&P.x<400&&!inBase(P.x,P.z,S.nat)&&Math.hypot(P.x,P.z)>34;
 const wave_=()=>{HD.u=HD.u.filter(u=>!u.dead&&!u.off);const k=qLvK(),room=14-HD.u.length,n=Math.min(room,Math.min(12,7+HD.w));if(n<4)return;HD.w++;const m=mobAt(k),a0=rnd(TAU);for(let i=0;i<n;i++){const a=a0+(i/n-.5)*2.4,r=rnd(11,16),x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;if(!walk(x,z))continue;const u=mkUnit({...m,kind:k,hp:Math.max(1,Math.round(m.hp*.42)),atk:Math.round(m.atk*.6),xp:Math.round(m.xp*.7),g:Math.round(m.g*.7),sp:m.sp*1.25,tmp:1,ag:1},x,z,1.2);u.agr=1;u.hd=1;HD.u.push(u);later(()=>{smoke&&smoke(x,hgt(x,z),z,4,.8,1.2,0x8a7a62,1.1,1)},i*.04)}toast(HD.w%4===0?'적이 구름처럼 몰려옵니다!':'적 떼가 몰려옵니다!');SFX.horn();shake=Math.max(shake,.25)};
 const s0=slay;slay=(m,cr)=>{s0(m,cr);if(!m||m.boss||m.peer||!ok()||S.lv<4)return;if(!m.hd)HD.n++;if(HD.n>=14&&now-HD.t>16&&P.hp>st.hp*.45){HD.n=0;HD.t=now;later(wave_,.7)}};
 // 쓰러진 적이 더 빨리 다시 나타남
 const t0=unitTick;unitTick=(u,dt)=>{if(u.dead>4.6&&!u.fort&&!u.tmp&&!u.sg&&u.dead<9)u.dead=9.01;t0(u,dt)}}
