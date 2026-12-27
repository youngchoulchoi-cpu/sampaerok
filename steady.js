/* 튕김과 뒤늦게 나타나는 물건 막기 */
{const M=Math;
 // 1) 시점을 돌리면 나무·풀을 기다리지 않고 바로 다시 늘어놓음
 {const f0=floraTick;let y0=9,d0=0;floraTick=(dt,t)=>{cam.getWorldDirection(_v2);const y=M.atan2(_v2.x,_v2.z),d=M.abs(M.atan2(M.sin(y-y0),M.cos(y-y0)));if(d>.10){FT0=0;y0=y}return f0(dt,t)}}
 // 2) 아무도 입고 있지 않은 옷 조각을 비움
 let t0=0;const prune=()=>{const k=Object.keys(MG);if(k.length<170)return 0;const use=new Set();sc.traverse(o=>{if(o.isSkinnedMesh)use.add(o.geometry)});for(const e of BS)if(e.o&&e.o.mg)e.o.mg.forEach(q=>use.add(q.geometry));let n=0;for(const q of k){if(use.has(MG[q]))continue;MG[q].dispose();delete MG[q];if(k.length-++n<110)break}return n};
 {const p0=player;player=dt=>{p0(dt);if((t0-=dt)<0){t0=20;prune()}}}
 globalThis.STEADY={prune};
 // 3) 휴대폰이 그래픽 메모리를 거둬 가면 검은 화면으로 멈추지 않고, 저장한 뒤 한 단계 가볍게 다시 엶
 let gone_=0;$('gl').addEventListener('webglcontextlost',e=>{e.preventDefault();if(gone_)return;gone_=1;try{if(typeof started!=='undefined'&&started&&S)save(1)}catch{}const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:#0a0e17;color:#ffe9bd;font:800 18px var(--go);text-align:center;padding:24px';d.textContent=typeof TW!=='undefined'&&TW.on?'기기의 메모리가 부족해 화면을 다시 불러옵니다. 구천탑은 오르시던 층부터 이어집니다.':'화면을 다시 불러오고 있습니다. 진행 상황은 저장되었습니다.';document.body.append(d);MEM.fail();let n=0;try{n=+sessionStorage.getItem('gl_lost')||0;sessionStorage.setItem('gl_lost',n+1)}catch{}
  // 멈춰 서지 않고 매번 한 단계 가볍게 다시 엶. 여섯 번 넘게 이어질 때만 안내하고, 누르면 다시 시도
  if(n<6)setTimeout(()=>location.reload(),900+n*700);else{d.textContent='기기의 메모리가 부족합니다. 다른 앱이나 탭을 닫으신 뒤 화면을 눌러 주십시오.';d.onclick=()=>{try{sessionStorage.setItem('gl_lost',2)}catch{}location.reload()}}})}
