import asyncio,json,sys
from playwright.async_api import async_playwright
LIB='/home/claude/lib/package/';PORT=sys.argv[1];OUT=sys.argv[2]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':int(__import__('os').environ.get('VW','600')),'height':int(__import__('os').environ.get('VH','560'))})
    pg.on('pageerror',lambda e:print('ERR',str(e)[:300],(e.stack or '')[:500],flush=True));pg.on('console',lambda m:print('CON',m.text[:300],flush=True) if m.type in('error','warning') and 'ERR_FAILED' not in m.text and 'GPU stall' not in m.text else None)
    async def h(r):
      u=r.request.url
      if 'jsdelivr' in u: await r.fulfill(body=open(LIB+u.split('three@0.147.0/')[1]).read(),content_type='text/javascript')
      elif '127.0.0.1' in u: await r.continue_()
      else: await r.abort()
    await pg.route('**/*',h)
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html',timeout=90000)
    await pg.wait_for_function("typeof readyOK!=='undefined'&&readyOK",polling=500,timeout=100000)
    await pg.wait_for_timeout(2500);await pg.mouse.click(300,450);await pg.wait_for_timeout(4000);await pg.screenshot(path='/tmp/lgw/lb1.png')
    print(await pg.evaluate("(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.id+'|'+b.textContent.trim().slice(0,14)).join(' / '))()"))
    for s in sys.argv[3:]:
      if s.startswith('js:'):print(await pg.evaluate(s[3:]))
      else:
        try:await pg.locator('button:visible',has_text=s).first.click(timeout=4000)
        except Exception as e:print('못누름',s)
      await pg.wait_for_timeout(5000);print(s,await pg.evaluate("(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.id+'|'+b.textContent.trim().slice(0,14)).join(' / ')+JSON.stringify({m:LB.m,prev:!!prev,pos:prev&&prev.g.position.toArray(),vis:prev&&prev.g.visible,par:prev&&!!prev.g.parent,cam:cam.position.toArray().map(x=>+x.toFixed(1)),tick:now,hip:prev&&prev.bones.hips.getWorldPosition(V()).toArray()}))()"))
    await pg.screenshot(path=OUT)
    print(await pg.evaluate("(()=>{try{return JSON.stringify({st:typeof started!=='undefined'&&started,kids:sc.children.length,L:typeof LB!=='undefined'?Object.keys(LB).slice(0,20):0})}catch(e){return String(e)}})()"))
    await b.close()
asyncio.run(main())
