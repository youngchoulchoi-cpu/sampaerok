/* 그래픽 메모리 관리: 기기마다 한도를 정해 두고, 넘으면 오래 안 쓴 그림부터 내림. 다시 쓰이면 저절로 올라옴.
   아이패드는 자기를 맥으로 알리므로 손가락 수로 가려냄. 화면이 한 번이라도 꺼졌던 기기는 더 가볍게 염 */
var MEM=(()=>{const M=Math,U={on:true,up:new Map(),ev:0,dn:0},ua=navigator.userAgent||'',tp=navigator.maxTouchPoints||0;
 const ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh|MacIntel/.test(ua+(navigator.platform||''))&&tp>1,ph=M.min(screen.width,screen.height)<700,dm=navigator.deviceMemory||(ios?0:8);
 let lost=0;try{lost=+localStorage.getItem('gl_lv')||0;const t=+localStorage.getItem('gl_lt')||0;if(lost&&Date.now()-t>6048e5){lost=0;localStorage.removeItem('gl_lv')}}catch{}
 // 한도(MB): 화면 버퍼와 그림자를 뺀 그림·도형의 몫. 등급이 오를수록 가벼움
 U.ios=ios;U.lost=lost;U.lv=M.min(4,(ios?ph?2:1:dm<=3?2:dm<=4&&tp?1:0)+lost);U.cap=[620,250,190,140,100][U.lv];U.tx=[4096,1024,1024,512,512][U.lv];U.ratio=[1.5,1.3,1.2,1,.85][U.lv];U.sh=[2048,1536,1024,1024,1024][U.lv];U.aa=U.lv<3;
 // 기억 공간이 넉넉한 휴대폰도 화면은 작으므로, 그림은 그대로 두고 선명도 배수와 그림자 크기만 한 단계 아래로
 if(!U.lv&&tp&&ph){U.ratio=1.3;U.sh=1536}
 if(U.lv>1)Q=M.min(Q,.55);
 const size=t=>{const i=t.image;if(!i)return 0;const w=i.width||i.videoWidth||0,h=i.height||0;return w*h*(i.depth||1)*(t.format===T.RGFormat?2:t.format===T.RedFormat?1:4)*(t.type===T.FloatType?4:t.type===T.HalfFloatType?2:1)*(t.generateMipmaps?1.334:1)*(t.isCubeTexture?6:1)/1048576};U.size=size;
 /* ── 불러올 때부터 알맞은 크기로: 원본을 줄여 그린 뒤 원본은 놓아줌 ── */
 const KEEP=/^(sky|eye|hg\d|brow|lash|kr_|lg_num|gl_num)/,capOf=u=>{const n=String(u).split('/').pop().split('?')[0];return/^sky/.test(n)?M.max(2048,U.tx):/^(gl_|leaf|tw_dragon|lz_|ep_|rb_|pp_)/.test(n)?M.min(U.tx,1024):/_(n|r)\.(jpg|webp)$/.test(n)?M.min(U.tx,U.lv>1?256:512):U.tx};
 const fit=(im,cap)=>{const w=im.width,h=im.height,k=cap/M.max(w,h);if(!(k<1))return im;const c=document.createElement('canvas');c.width=M.max(1,M.round(w*k));c.height=M.max(1,M.round(h*k));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);return c};
 if(U.lv>0){const l0=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=function(u,ok,pg,er){return l0.call(this,u,t=>{try{const a=t.image,b=fit(a,capOf(u));if(b!==a){t.image=b;t.needsUpdate=true;U.dn++}}catch(e){}ok&&ok(t)},pg,er)}}
 /* ── 올라간 그림의 목록과 마지막으로 쓴 때 ── */
 const a0=T.Texture.prototype.addEventListener;T.Texture.prototype.addEventListener=function(k,f){if(k==='dispose'&&!U.up.has(this))U.up.set(this,{t:performance.now()});return a0.call(this,k,f)};
 const d0=T.Texture.prototype.dispose;T.Texture.prototype.dispose=function(){U.up.delete(this);return d0.call(this)};
 // 그림판(되그릴 수 없는 것)은 건드리지 않음
 const safe=t=>!t.isRenderTargetTexture&&!t.isDepthTexture&&!t.isFramebufferTexture&&!t.isVideoTexture&&!t.isDataArrayTexture&&!t.isData3DTexture&&!t.isDataTexture&&!t.isCubeTexture&&t.image&&(t.image.width>0)&&!t.userData_keep&&t.source&&t.source.data;
 U.hook=R_=>{const gl=R_.getContext(),b0=gl.bindTexture.bind(gl),L=new WeakMap();U.gl=L;gl.bindTexture=(a,x)=>{if(x){const q=L.get(x);if(q)q.t=now_;else L.set(x,{t:now_})}return b0(a,x)};U.R=R_};let now_=performance.now();
 U.sum=()=>{let g=0,b=0;for(const t of U.up.keys())g+=size(t);if(typeof PFX!=='undefined'&&PFX.up){const A=new Set();for(const q of PFX.up.keys()){for(const k in q.attributes){const a=q.attributes[k];A.add(a.data?a.data.array:a.array)}if(q.index)A.add(q.index.array)}for(const a of A)if(a)b+=a.byteLength}return[g,b/1048576]};
 U.trim=(cap=U.cap,age=9000)=>{if(!U.R)return 0;const[g,b]=U.sum();let s=g+b;U.now=s;U.pk=M.max(U.pk||0,s);if(s<=cap)return 0;const l=[],P_=U.R.properties;for(const[t,q]of U.up){if(!safe(t))continue;const w=P_.get(t).__webglTexture,e=w&&U.gl.get(w),u=e?e.t:q.t;if(now_-u>age)l.push([u,t,size(t)])}l.sort((a,b)=>a[0]-b[0]);let n=0;for(const[,t,z]of l){if(s<=cap*.86)break;t.dispose();s-=z;n++}
  // 그래도 넘으면 화면에 없는 도형도 비움
  if(s>cap&&typeof PFX!=='undefined'&&PFX.up){const live=new Set();sc.traverse(m=>{m.geometry&&live.add(m.geometry)});for(const[q,t]of PFX.up)if(!live.has(q)&&now_-t>4000){q.dispose();if(++n>400)break}}
  U.ev+=n;U.now=s;return n};
 setInterval(()=>{now_=performance.now()},250);let k=0;setInterval(()=>{if(U.on&&!document.hidden&&U.R)U.trim(U.cap,[30000,12000,8000,5000,5000][U.lv])},2500);
 // 화면을 가리면(다른 앱으로 가면) 바로 크게 비움: 아이패드는 뒤에 있는 탭부터 메모리를 거둬 감
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&U.R&&U.lv>0)U.trim(U.cap*.6,0)});
 // 꺼졌을 때: 한 단계 가볍게 기억하고 다시 엶. 멈춰 서지 않음
 U.fail=()=>{try{localStorage.setItem('gl_lv',M.min(3,lost+1));localStorage.setItem('gl_lt',Date.now())}catch{}};
 return U})();
