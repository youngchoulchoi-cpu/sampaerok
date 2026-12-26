import asyncio,sys,base64
from playwright.async_api import async_playwright
L='/home/claude/lib/package/'
name=sys.argv[1];mode=sys.argv[2];out=sys.argv[3]
JS="""async([glb,mode])=>{const T=THREE,r=new T.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});r.setSize(1500,1000);r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.setScissorTest(true);
const s=new T.Scene();s.background=new T.Color(0x4a5262);const k=new T.DirectionalLight(0xfff0e0,1.25);k.position.set(-1.2,2.6,1.6);s.add(k);const f=new T.DirectionalLight(0xc0d0ff,.25);f.position.set(2,.6,1.4);s.add(f);s.add(new T.HemisphereLight(0xffffff,0x806858,.28));
const g=await new Promise((a,b)=>new T.GLTFLoader().parse(Uint8Array.from(atob(glb),c=>c.charCodeAt(0)).buffer,'',a,b));
const tx=await new Promise(a=>new T.TextureLoader().load('skin.jpg',a));tx.flipY=false;tx.encoding=T.sRGBEncoding;tx.anisotropy=8;
g.scene.traverse(q=>{if(q.isMesh){const n=q.material.name,p=q.parent.name+q.name;q.frustumCulled=false;const sk=n==='skin';q.visible=/P_(base|head|coat)/.test(p)||/P_(base|head|coat)/.test(q.name);if(mode==='skin'&&!sk)q.visible=false;q.material=new T.MeshStandardMaterial({color:sk?0xffffff:0x303848,map:sk&&mode!=='geo'?tx:null,roughness:.55,side:T.DoubleSide,vertexColors:mode==='ao'});if(mode==='geo'&&sk)q.material.color.set(0xd8b8a4)}});s.add(g.scene);g.scene.updateMatrixWorld(true);const ARM0=[];g.scene.traverse(q=>{if(q.isBone)ARM0.push([q,q.quaternion.clone()])});g.scene.traverse(q=>{const m=/upper_arm\.?([LR])$/.exec(q.name||'');if(q.isBone&&m){const e=m[1]==='L'?1:-1,W=new T.Quaternion();q.parent.getWorldQuaternion(W);const R=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-e*1.30);q.quaternion.premultiply(W.clone().invert().multiply(R).multiply(W))}const h=/shoulder\.?([LR])$/.exec(q.name||'');if(q.isBone&&h){const e=h[1]==='L'?1:-1,W=new T.Quaternion();q.parent.getWorldQuaternion(W);const R=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),0);q.quaternion.premultiply(W.clone().invert().multiply(R).multiply(W))}});
const V=[[.0,1.45,2.7],[1.7,1.75,2.0],[-1.7,1.6,2.0],[.0,1.45,2.7]];for(let i=0;i<4;i++){if(i===3){for(const[q,k]of ARM0)q.quaternion.copy(k);g.scene.updateMatrixWorld(true)}const x=(i%2)*750,y=(i>>1)*500;r.setViewport(x,y,750,500);r.setScissor(x,y,750,500);const c=new T.PerspectiveCamera(8.5,1.5,.1,20);c.position.set(...V[i]);c.lookAt(0,1.35,.02);r.render(s,c)}return 1}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1500,'height':1000})
    async def h(r):
      u=r.request.url.split('/')[-1]
      F={'v.html':'/tmp/bv/v.html','three.js':L+'build/three.js','GLTFLoader.js':L+'examples/js/loaders/GLTFLoader.js','skin.jpg':'/home/claude/art/game/skin_f.jpg'}.get(u)
      await (r.fulfill(path=F) if F else r.abort())
    await pg.route('**/*',h);pg.on('pageerror',lambda e:print(e));pg.on('console',lambda e:print(e.text[:200]))
    await pg.goto('http://x.test/v.html');await pg.evaluate(JS,[base64.b64encode(open(name,'rb').read()).decode(),mode]);await pg.screenshot(path=out,type='jpeg',quality=92);await b.close()
asyncio.run(main())
