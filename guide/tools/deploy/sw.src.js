/* 한 번 받은 게임 파일을 기기에 두고 다시 씀. 내용이 바뀐 파일만 새로 받음 */
const V='__V__',M=__M__,C='pc1',B=new URL('./',location).pathname;
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(C),ok=new Set(Object.entries(M).map(([f,h])=>f+'?h='+h));for(const r of await c.keys()){const u=new URL(r.url);if(!ok.has(decodeURIComponent(u.pathname.slice(B.length))+u.search))await c.delete(r)}await clients.claim()})()));
addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;const u=new URL(r.url);if(u.origin!==location.origin||!u.pathname.startsWith(B))return;const f=decodeURIComponent(u.pathname.slice(B.length)),h=M[f],v=u.searchParams.get('v');if(!h||v&&v!==V&&v!==h)return;
 e.respondWith((async()=>{let c=null;const k=B+f+'?h='+h;try{c=await caches.open(C);const m=await c.match(k);if(m)return m}catch{}const p=await fetch(new Request(u.href,{cache:'no-cache'}));if(p.status===200&&c){const q=p.clone();e.waitUntil(c.put(k,q).catch(()=>{}))}return p})())});
