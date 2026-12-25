import asyncio,json,sys,base64
from playwright.async_api import async_playwright
LIB='/home/claude/lib/package/'
VP={'f':(736,840),'m':(412,892),'d':(960,600),'s':(480,600),'l':(892,412)}
async def main():
  vp=sys.argv[2] if len(sys.argv)>2 else 'd'
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    w,h_=VP[vp];pg=await b.new_page(viewport={'width':w,'height':h_})
    pg.on('pageerror',lambda e:print('ERR',str(e)[:500]))
    pg.on('console',lambda m:print('CON',m.type,m.text[:300]) if m.type in('error','warning') and 'ERR_FAILED' not in m.text and 'GPU stall' not in m.text else None)
    async def h(r):
      u=r.request.url
      if 'jsdelivr' in u: await r.fulfill(body=open(LIB+u.split('three@0.147.0/')[1]).read(),content_type='text/javascript')
      elif '127.0.0.1' in u: await r.continue_()
      else: await r.abort()
    await pg.route('**/*',h)
    await pg.add_init_script("window.__fast=1;window.claude={use:async()=>null};window.requestAnimationFrame=f=>1")
    await pg.goto('http://127.0.0.1:8123/index.html')
    await pg.wait_for_function("typeof readyOK!=='undefined'&&readyOK",polling=300,timeout=60000)
    open('/tmp/pw/up','w').write('1');import os,time
    t0=time.time()
    while time.time()-t0<6000:
      if not os.path.exists('/tmp/pw/in.js'): await asyncio.sleep(.3);continue
      s=open('/tmp/pw/in.js').read();os.remove('/tmp/pw/in.js');out=''
      for l in s.split('\n//--\n'):
        try:
          if l.startswith('SHOT '): await pg.screenshot(path=l.split()[1]);continue
          if l.strip()=='QUIT': await b.close();return
          r=await pg.evaluate(l)
          if isinstance(r,dict) and 'file' in r:
            for f,d in zip(r['file'],r['data']): open(f,'wb').write(base64.b64decode(d.split(',')[1]))
            out+='files '+str(r.get('info',''))+'\n'
          elif r is not None: out+=json.dumps(r,ensure_ascii=False)[:5000]+'\n'
        except Exception as e: out+='EXC '+str(e)[:400]+'\n'
      open('/tmp/pw/out.txt','w').write(out+'END')
    await b.close()
asyncio.run(main())
