cd /home/claude/art; [ "$1" = b ] && python3 bodyf.py >/tmp/gf/b.txt; timeout 400 nice -n -10 python3 gearf.py fk fc fj 2>&1 | grep -i "error\|tris\|Trace"; node packf.mjs | grep KB; python3 /tmp/gf/cmp.py | cut -c1-20; python3 -c "
import base64,json
for n in('fk','fc','fj','fkl','fcl','fjl'):
    b=open(f'/home/claude/art/pubf/{n}.glb','rb').read();open(f'/home/claude/art/game/{n}.glb','wb').write(b);open(f'/home/claude/art/game/{n}.glb.json','w').write(json.dumps({'b':base64.b64encode(b).decode()}))"
