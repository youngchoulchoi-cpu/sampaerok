#!/bin/bash
# 게임 폴더를 바깥 웹 주소용으로 묶음
set -e
G=${GSRC:-/home/claude/art/game}; O=/home/claude/p2p/site; V=${1:-$(TZ=Asia/Seoul date +%y%m%d%H%M%S)}
npx esbuild entry.js --bundle --format=iife --minify --target=es2022 --charset=utf8 --legal-comments=inline --outfile=net.js --log-level=error
rm -rf $O; mkdir -p $O; cp $G/*.{js,css,mp3,jpg,webp,png,json} $O/ 2>/dev/null || true
cp net.js glue.js cover.jpg icon.png LICENSE-3RD.txt README.md check.html $O/; sed -i "s/net.js?v=0/net.js?v=$V/" $O/check.html; cp node_modules/three/build/three.min.js $O/ 2>/dev/null || cp /home/claude/lib/package/build/three.min.js $O/; cp /home/claude/lib/package/examples/js/loaders/GLTFLoader.js $O/
python3 - "$V" <<'P'
import re,sys,os
V=sys.argv[1];G=(os.environ.get('GSRC') or '/home/claude/art/game')+'/';O='/home/claude/p2p/site/'
s=open(G+'index.html').read()
s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
s=re.sub(r'https://cdn\.jsdelivr\.net/npm/three@[^"]*/three\.min\.js','three.min.js',s);s=re.sub(r'https://cdn\.jsdelivr\.net/npm/three@[^"]*/GLTFLoader\.js','GLTFLoader.js',s)
s=s.replace('<script src="tip.js"></script>','<script src="tip.js"></script><script src="net.js"></script><script src="glue.js"></script>')
D='아스테온·카르디안·세이란 세 나라가 겨루는 3D 웹 MMORPG. 바로 접속해 친구와 함께 싸우세요.'
s=s.replace('<script src="skin.js">',f'<script>var GAME_VER="{V}"</script><script src="skin.js">',1);open(O+'ver.json','w').write('{"v":"'+V+'"}')
s=s.replace('<title>파천: 세 개의 왕좌</title>',f'<title>파천: 세 개의 왕좌</title>\n<meta name="description" content="{D}">\n<meta property="og:title" content="파천: 세 개의 왕좌"><meta property="og:description" content="{D}"><meta property="og:type" content="website"><meta property="og:image" content="cover.jpg">\n<meta name="theme-color" content="#070a10"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="파천: 세 개의 왕좌">\n<link rel="icon" href="icon.png"><link rel="apple-touch-icon" href="icon.png"><link rel="manifest" href="app.webmanifest">')
s=s.replace('"불러오지 못했습니다. 새로고침해 주십시오"','(()=>{try{const c=document.createElement("canvas");return c.getContext("webgl2")||c.getContext("webgl")}catch{return 0}})()?"불러오지 못했습니다. 새로고침해 주십시오":"이 브라우저는 3D 화면을 지원하지 않습니다"')
s=re.sub(r'(src|href)="([a-zA-Z0-9_.]+\.(?:js|css))"',lambda m:f'{m[1]}="{m[2]}?v={V}"',s)
open(O+'index.html','w').write(s)
import json
json.dump({"name":"파천: 세 개의 왕좌","short_name":"파천","start_url":".","display":"fullscreen","orientation":"any","background_color":"#070a10","theme_color":"#070a10","icons":[{"src":"icon.png","sizes":"512x512","type":"image/png"}]},open(O+'app.webmanifest','w'),ensure_ascii=False)
import hashlib
M={f:hashlib.md5(open(O+f,'rb').read()).hexdigest()[:10] for f in sorted(os.listdir(O)) if re.search(r'\.(js|css|mp3|jpg|webp|png|json)$',f) and f not in('ver.json','sw.js','net.js')}
# 그림·모델·소리 주소 뒤에 내용 표시를 붙여, 옛 저장본이 새 판에 섞이지 않게 함
AM={f:h for f,h in M.items() if not re.search(r'\.(js|css)$',f)}
open(O+'man.js','w').write('/* 파일마다 내용 표시: 내용이 바뀌면 주소도 바뀌어 옛 저장본을 쓰지 않음 */\n{const AM='+json.dumps(AM,separators=(',',':'))+';window.PC_AV=u=>{if(typeof u!=="string")return u;const m=/^(?:\\.\\/)?([\\w.-]+)(\\?.*)?$/.exec(u);if(!m||!AM[m[1]])return u;return m[1]+"?v="+AM[m[1]]+(m[2]?"&"+m[2].slice(1):"")};const f0=window.fetch.bind(window);window.fetch=(u,o)=>f0(PC_AV(u),o)}\n')
s=open(O+'index.html').read();k=re.search(r'<script src="three\.min\.js\?v=[^"]+"></script>',s);assert k
s=s.replace(k[0],f'<script src="man.js?v={V}"></script>'+k[0]+'<script>THREE.DefaultLoadingManager.setURLModifier(PC_AV)</script>',1);open(O+'index.html','w').write(s)
open(O+'sw.js','w').write(open('/home/claude/p2p/sw.src.js').read().replace('__V__',V).replace('__M__',json.dumps(M,separators=(',',':'))))
open(O+'.nojekyll','w').write('')
P
