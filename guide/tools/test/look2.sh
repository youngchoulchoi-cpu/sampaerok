# 올리기 전 눈으로 확인: 남·여 실제 게임 화면 → /tmp/lgw/look2.jpg
rm -f /tmp/lgw/lk?.jpg; timeout 500 python3 /tmp/look2r.py ${1:-8123}; python3 -c "
from PIL import Image
import os
L=[f'/tmp/lgw/lk{k}.jpg' for k in range(4) if os.path.exists(f'/tmp/lgw/lk{k}.jpg')]
M=[Image.open(f) for f in L];w=Image.new('RGB',(560*len(M),700))
for i,m in enumerate(M):
    s=700/m.height;m=m.resize((int(m.width*s),700));w.paste(m.crop((m.width//2-280,0,m.width//2+280,700)),(i*560,0))
w.save('/tmp/lgw/look2.jpg',quality=92)"; echo LOOKDONE
