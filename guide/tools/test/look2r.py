import asyncio,sys,json
from playwright.async_api import async_playwright
LIB='/home/claude/lib/package/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':742,'height':674});E=[]
    pg.on('pageerror',lambda e:E.append(str(e)[:300]))
    async def h(r):
      u=r.request.url
      if 'jsdelivr' in u: await r.fulfill(body=open(LIB+u.split('three@0.147.0/')[1]).read(),content_type='text/javascript')
      elif '127.0.0.1' in u: await r.continue_()
      else: await r.abort()
    await pg.route('**/*',h);await pg.add_init_script("window.__fast=1;window.GAME_VER='261226000000';window.claude={use:async()=>null};window.requestAnimationFrame=f=>1")
    await pg.goto(f'http://127.0.0.1:{sys.argv[1]}/index.html',wait_until='commit',timeout=240000);await pg.wait_for_function("typeof readyOK!=='undefined'&&readyOK",polling=300,timeout=240000)
    await pg.evaluate("$('nm').value='청풍';$('go').click()");await pg.wait_for_function("S&&P.m&&P.m.bones",polling=300,timeout=240000)
    await pg.evaluate("""()=>{S.lv=110;S.mounts=[1,2];S.mt=1;S.pm=1;S.gold=34416348;const n=EQP;for(const e of n)S.eq[e]=mkItem(60,3,e.replace(/\\d/,''));S.ss=100;calc();dress(P.m,look());hud&&hud();mBtn();dirty=1;for(let i=0;i<8;i++)tick(.04);render()}""")
    await pg.evaluate("()=>{units.length=0;const s=document.createElement('style');s.textContent='#cht{display:none!important}';document.head.append(s)}")
    for k,(n,c,f) in enumerate((('k',0,-1),('k',1,-1),('k',0,12),('k',1,11))):
      await pg.evaluate("async([n,c,f])=>{S.nat=n;S.cls=c;S.job=0;const a=lkRead(lkAuto(n,c,0));if(f>9){a.f=f;a.br=-1;a.be=a.mk=0;a.v=a.v.map(()=>0)}S.ap=lkPack(a);const o=P.m,m=await makeChar({n,cls:c,job:0,ap:S.ap,eq:look()});m.war=1;sc.remove(o.g);dropTrail(o);if(o.cloth)CAPES.delete(o.cloth);AUR.delete(o);HAL.delete(o);P.m=m;sc.add(m.g);dress(m,look());P.r=Math.PI*.15+(typeof yaw==='number'?0:0)}",[n,c,f])
      for q in range(5):
        await pg.wait_for_timeout(200);await pg.evaluate("()=>{tick(.04);render();const p=V().setFromMatrixPosition(P.m.bones.head.matrixWorld),a=P.r;cam.fov=20;cam.position.set(p.x+Math.sin(a+.25)*4.2,p.y+.1,p.z+Math.cos(a+.25)*4.2);cam.lookAt(p.x,p.y-.42,p.z);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);R.render(sc,cam);const c=document.createElement('canvas');c.width=R.domElement.width;c.height=R.domElement.height;c.getContext('2d').drawImage(R.domElement,0,0);window.__s=c.toDataURL('image/jpeg',.92)}")
      d=await pg.evaluate("()=>window.__s");import base64;open(f'/tmp/lgw/lk{k}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
      print(n,c,f,flush=True)
    print('ERR',E[:4]);await b.close()
asyncio.run(main())
