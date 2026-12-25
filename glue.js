globalThis.__gp=()=>peers;window.__netUI&&__netUI();
/* 받은 파일을 기기에 저장해 다음 접속을 빠르게 */
if('serviceWorker'in navigator&&location.protocol==='https:')addEventListener('load',()=>setTimeout(()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{}),1500));
