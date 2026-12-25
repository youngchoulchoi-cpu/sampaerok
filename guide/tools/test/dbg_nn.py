import asyncio,json,sys
from playwright.async_api import async_playwright
LIB='/home/claude/lib/package/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':960,'height':600})
    pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    async def h(r):
      u=r.request.url
      if 'jsdelivr' in u: await r.fulfill(body=open(LIB+u.split('three@0.147.0/')[1]).read(),content_type='text/javascript')
      elif '127.0.0.1' in u: await r.continue_()
      else: await r.abort()
    await pg.route('**/*',h)
    await pg.add_init_script("window.__fast=1;for(const n of[\"drawElements\",\"drawArrays\",\"drawElementsInstanced\",\"drawArraysInstanced\"]){const f=WebGL2RenderingContext.prototype[n];WebGL2RenderingContext.prototype[n]=function(...a){if(window.__nodraw)return;return f.apply(this,a)}}window.claude={use:async()=>null};window.requestAnimationFrame=f=>1")
    await pg.goto('http://127.0.0.1:8123/index.html')
    await pg.wait_for_function("typeof readyOK!=='undefined'&&readyOK",polling=300,timeout=90000)
    for l in open(sys.argv[1]).read().split('\n//--\n'):
      r=await pg.evaluate(l)
      if r is not None: print(json.dumps(r,ensure_ascii=False))
    if len(sys.argv)>2: await pg.screenshot(path=sys.argv[2])
    await b.close()
asyncio.run(main())
