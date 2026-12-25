# 화면 크기마다 전투 화면과 모든 창을 열어 겹침·잘림을 찾음. 인자: 포트 [w x h 필터]
t=open('/tmp/ov.py').read();i=t.index("    for w,hh in(");j=t.index("    await b.close()")
JS=r"""(mode)=>{const W=innerWidth,H=innerHeight,O=[],vis=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.05||r.width<8||r.height<8)return 0;for(let p=e;p&&p!==document.body;p=p.parentElement){const q=getComputedStyle(p);if(q.display==='none'||q.visibility==='hidden'||+q.opacity<.05||p.hidden)return 0}return r},nm=e=>e.id||(e.dataset&&(e.dataset.n||e.dataset.a&&e.dataset.a+':'+(e.dataset.k||'')))||String(e.className).split(' ')[0]||e.tagName;
 const rd=q=>{const r=q[2];return Math.abs(r.width-r.height)<4&&/50%|999/.test(getComputedStyle(q[1]).borderRadius)||/^(mini|stick|atk|s\d|ult|dodge|pot|ss|pkm)$/.test(q[0])},far=(a,b)=>{const c=r=>[(r.left+r.right)/2,(r.top+r.bottom)/2,Math.min(r.width,r.height)/2],A=c(a[2]),B=c(b[2]);if(rd(a)&&rd(b))return Math.hypot(A[0]-B[0],A[1]-B[1])>A[2]+B[2]-5;const f=(o,r)=>Math.hypot(Math.max(r.left-o[0],0,o[0]-r.right),Math.max(r.top-o[1],0,o[1]-r.bottom))>o[2]-5;return rd(a)?f(A,b[2]):rd(b)?f(B,a[2]):false};
 const scr=e=>{for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll/.test(s.overflowY+s.overflowX)&&(p.scrollHeight>p.clientHeight+2||p.scrollWidth>p.clientWidth+2))return p}return null};
 const inter=(a,b)=>[Math.min(a.right,b.right)-Math.max(a.left,b.left),Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)];
 if(mode==='hud'){const Q='#hud>*:not(#toast):not(#act):not(#menu):not(#stk):not(#vig):not(#exp),#act button,#menu>button,#cht,#more';const L=[];for(const e of document.querySelectorAll(Q)){const r=vis(e);if(r)L.push([nm(e),e,r])}
  for(const[n,e,r]of L)if(r.left<-3||r.top<-3||r.right>W+3||r.bottom>H+3)O.push(['밖',n,r.left|0,r.top|0,r.right|0,r.bottom|0]);
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a[1].contains(b[1])||b[1].contains(a[1]))continue;const[x,y]=inter(a[2],b[2]);if(x>6&&y>6&&!far(a,b))O.push(['겹침',a[0],b[0],x|0,y|0])}}
 else{const S=document.querySelector(mode);if(!S)return[['없음',mode]];const P=S.firstElementChild&&S.id==='sheet'?S.firstElementChild:S,pr=P.getBoundingClientRect();if(pr.left<-2||pr.top<-2||pr.right>W+2||pr.bottom>H+2)O.push(['창밖',pr.left|0,pr.top|0,pr.right|0,pr.bottom|0]);
  const L=[];for(const e of S.querySelectorAll('button,input,textarea,select,summary')){const r=vis(e);if(!r)continue;const sc=scr(e);if(r.left<-2||r.right>W+2)O.push(['옆으로 나감',nm(e),r.left|0,r.right|0]);if(!sc&&(r.top<-2||r.bottom>H+2))O.push(['아래로 잘림',nm(e),r.top|0,r.bottom|0]);if(r.right>pr.right+14||r.left<pr.left-14)O.push(['창 밖 단추',nm(e),r.left|0,r.right|0]);if(e.scrollWidth>e.clientWidth+4&&e.tagName==='BUTTON'&&getComputedStyle(e).overflow==='hidden')O.push(['글자 잘림',nm(e),e.textContent.trim().slice(0,12),e.scrollWidth-e.clientWidth]);L.push([nm(e),e,r,sc])}
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a[1].contains(b[1])||b[1].contains(a[1])||a[3]!==b[3])continue;const[x,y]=inter(a[2],b[2]);if(x>5&&y>5)O.push(['단추 겹침',a[0],b[0],x|0,y|0])}
  for(const e of S.querySelectorAll('b,span,p,small,h2,h3,h4,td,th')){if(e.children.length)continue;const r=vis(e);if(!r||!e.textContent.trim())continue;const s=getComputedStyle(e);if(e.tagName!=='H2'&&e.scrollWidth>e.clientWidth+3&&s.overflow!=='visible'&&s.textOverflow!=='ellipsis'&&s.display!=='inline')O.push(['글 잘림',e.textContent.trim().slice(0,14),e.scrollWidth-e.clientWidth]);if(r.right>W+2||r.left<-2)O.push(['글 나감',e.textContent.trim().slice(0,14),r.left|0,r.right|0])}}
 return O.slice(0,14)}"""
body='''
    JS=r"""%s"""
    pg.on('pageerror',lambda e:print('ERR',str(e)[:200]))
    VP=((344,882),(360,640),(390,844),(412,915),(674,742),(742,655),(742,600),(717,512),(844,390),(915,412),(820,1180),(1180,820),(1280,720),(1920,1080))
    import os
    if os.environ.get('VP'):VP=[tuple(map(int,q.split('x'))) for q in os.environ['VP'].split()]
    WN=os.environ.get('WN','hud skill raid bag map rank chat shop set fun job mount party pvp rebirth cube siege sink char').split()
    seen={}
    for w,hh in VP:
      await pg.set_viewport_size({'width':w,'height':hh});await pg.wait_for_timeout(350)
      for n in WN:
        try:
          if n=='hud':
            await pg.evaluate("(()=>{try{shut()}catch{};$('more').hidden=true;try{hud()}catch{};const c=$('combo');c.classList.add('on');c.style.opacity=1;if(!c.textContent.trim())c.innerHTML='<b>127</b><i>연속 처치</i>';$('boss').hidden=false})()")
            await pg.wait_for_timeout(200);r=await pg.evaluate(JS,'hud')
          else:
            await pg.evaluate("n=>{$('boss').hidden=true;try{open(n)}catch(e){throw Error(n+' '+e.message)}}",n);await pg.wait_for_timeout(250);r=await pg.evaluate(JS,'#sheet')
        except Exception as e:r=[['오류',str(e)[:120]]]
        if r:print(w,hh,n,json.dumps(r,ensure_ascii=False),flush=True)
        if os.environ.get('SH'):await pg.screenshot(path=f'/tmp/lgw/s_{w}_{n}.png')
      print('--',w,hh,flush=True)
'''%JS
import sys
open('/tmp/sweep_run.py','w').write(t[:i]+body+t[j:])
