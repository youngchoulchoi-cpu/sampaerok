# 눈썹 다시 그리기: 사진에서 온 V자 눈썹을 지우고, 실제 얼굴 모양에 맞춰 자연스러운 일자 눈썹을 그림
# python3 brow.py f:1 f:2 ... (원본은 fs_bak)
import sys
A=sys.argv[1:];sys.argv=['x'];import cv2,json,base64,re,numpy as np,bake
from bake import load
GD='/home/claude/art/game/';BK='/home/claude/fg/fs_bak/';TW,TH=1024,1296
def ss(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def uvtri(uv,tri,val,W=TW,H=TH):
    U=np.c_[(uv[:,0]-.755)/.245*W,(uv[:,1]-.355)/.31*H];out=np.full((H,W,val.shape[1]),99.,np.float32)
    for t in tri:
        a,b,c=U[t];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-1;x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+1
        if x1<0 or y1<0 or x0>=W or y0>=H:continue
        x0=max(x0,0);y0=max(y0,0);x1=min(x1,W-1);y1=min(y1,H-1);X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-6:continue
        u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;w=(u>=-.02)&(v>=-.02)&(u+v<=1.02)
        out[y0:y1+1,x0:x1+1][w]=((1-u-v)[...,None]*val[t[0]]+u[...,None]*val[t[1]]+v[...,None]*val[t[2]])[w]
    return out
src=open(GD+'look.js').read();BT=[dict((a,float(b)) for a,b in re.findall(r"'([a-z]+[+-])':([.\d]+)",x)) for x in re.search(r'LKBT=\[(\{.*?\}),(\{.*?\})\]',src).groups()]
def one(sx,n):
    I,D=load('n'+sx)[:2];J=json.load(open(f'{GD}face_{sx}.json'));bt={f'p{n}':1.,**BT[sx=='f']};P={}
    for m in('skin','eye'):
        p=D[m]['p0'].copy()
        for k,w in bt.items():
            s,b=J['p'][m][J['k'].index(k)];a=np.frombuffer(base64.b64decode(b),np.int8).astype(np.float32)
            if len(a)>=p.size:p+=(a[:p.size].reshape(-1,3)*s*w)
        P[m]=p
    e=P['eye'];im=cv2.imread(f'{BK}fs_{sx}p{n}.jpg').astype(np.float32);V=uvtri(D['skin']['uv'],D['skin']['i'],P['skin']);out=im.copy();rng=np.random.RandomState(7+int(n));no=rng.rand(400,400).astype(np.float32)
    zf=P['skin'][:,2].max();fr=V[...,2]>zf-.11
    for s in(-1,1):
        q=e[e[:,0]*s>0];cx,cy=np.abs(q[:,0]).mean()*1000,q[:,1].mean()*1000;x=V[...,0]*s*1000;y=V[...,1]*1000-cy
        # 1) 옛 눈썹 지우기: 주변 살빛으로 메움
        reg=(ss(x,2,8)*(1-ss(x,cx+34,cx+42))*ss(y,12,15)*(1-ss(y,46,54))*fr).astype(np.float32);L=out@np.float32([.11,.59,.30]);hold=(reg>.02).astype(np.uint8)
        ring=((x>0)&(x<cx+44)&(y>12)&(y<58)&fr);ref=np.median(L[ring]);dk=((L<ref*.93)&(reg>.02)).astype(np.uint8);dk=cv2.dilate(dk,np.ones((13,13),np.uint8));w=(1-dk).astype(np.float32)*ring
        fill=np.zeros_like(out);den=np.zeros_like(w)
        for sg,k_ in((9,1.),(24,.05),(60,.002)):
            fill+=k_*cv2.GaussianBlur(out*w[...,None],(0,0),sg);den+=k_*cv2.GaussianBlur(w,(0,0),sg)
        fill/=den[...,None]+1e-6;g=cv2.GaussianBlur(dk.astype(np.float32),(0,0),4)*reg;fill+=(rng.randn(*L.shape)*1.6)[...,None];out=out*(1-g[...,None])+fill*g[...,None]
        # 2) 새 눈썹: 머리는 옅고 눈썹 산은 아주 낮게, 꼬리만 살짝 내려가는 일자
        f=sx=='f';x0,x1=(cx-15.5,cx+19.5) if f else (cx-17,cx+20);t=(x-x0)/(x1-x0);yb=18.6 if f else 16.0;yc=yb+(.9 if f else .7)*np.sin(np.clip(t,0,1)*np.pi*.95)-1.5*ss(t,.62,1.05)
        th=(3.3 if f else 4.5)*(ss(t,-.12,.18)*.35+.65)*(1-(.72 if f else .58)*ss(t,.52,1.02));v=(y-yc)/np.maximum(th,.3)
        body=np.clip(1-np.abs(v)**2.2,0,1)*ss(t,-.06,.20)*(1-ss(t,.93,1.06))
        # 털 결: 안쪽은 위로, 바깥은 옆으로 눕는 가는 줄
        an=np.deg2rad(62-52*ss(t,.0,.45)-14*ss(t,.6,1.));c_=x*np.sin(an)-y*np.cos(an);l_=x*np.cos(an)+y*np.sin(an)
        h=cv2.remap(no,((c_*6.2)%398).astype(np.float32),((l_*.55+40)%398).astype(np.float32),cv2.INTER_LINEAR);h=ss(h,.18,.72)
        a=body*(.46+.52*h)*(1.04 if f else 1.08)*fr;a=cv2.GaussianBlur(a.astype(np.float32),(0,0),.8);col=np.float32([30,36,50] if f else [22,24,30]);out=out*(1-a[...,None])+col*a[...,None]
    if sx=='f': # 어른스러운 음영: 볼 옆과 턱선은 은근히 어둡게, 콧대와 이마·턱 끝은 밝게, 살빛은 덜 노랗게
        x=np.abs(V[...,0])*1000;y=V[...,1]*1000-cy;sh_=ss(x,34,58)*(1-ss(y,-12,14))*ss(y,-86,-60)*fr;hl=(np.exp(-(x/5.5)**2)*(1-ss(y,-2,14))*ss(y,-40,-26)+.7*np.exp(-(x/15)**2-((y-34)/12)**2)+.6*np.exp(-(x/9)**2-((y+84)/8)**2))*fr
        k=np.clip(cv2.GaussianBlur(sh_.astype(np.float32),(0,0),14),0,1)[...,None];q=np.clip(cv2.GaussianBlur(hl.astype(np.float32),(0,0),5),0,1)[...,None];out=out*(1-k*np.float32([.15,.135,.085]))*(1+q*.055)
        g=cv2.GaussianBlur((fr&(V[...,0]<9)).astype(np.float32),(0,0),12)[...,None];out=out*(1+g*np.float32([.045,-.004,.0]))
    if sx=='m': # 남자다운 얼굴: 볼 홍조와 입술 붉은 기를 빼고, 광대 아래와 턱선에 그늘
        x=np.abs(V[...,0])*1000;y=V[...,1]*1000-cy;w=np.clip(cv2.GaussianBlur((fr*(ss(x,8,20)*(1-ss(y,-8,4))*ss(y,-60,-45)).astype(np.float32)).astype(np.float32),(0,0),12),0,1)[...,None];tone=np.median(out[(x>10)&(x<30)&(y>30)&(y<48)&fr],0);L=(out@np.float32([.11,.59,.30]))[...,None];sk=L*tone/(tone@np.float32([.11,.59,.30]));out=out*(1-w*.7)+sk*w*.7
        l=np.clip(cv2.GaussianBlur((fr*(1-ss(x,24,32))*(1-ss(y,-50,-44))*ss(y,-84,-76)).astype(np.float32),(0,0),6),0,1)[...,None];L=(out@np.float32([.11,.59,.30]))[...,None];sk=L*tone/(tone@np.float32([.11,.59,.30]));out=out*(1-l*.5)+sk*l*.5
        s_=np.clip(cv2.GaussianBlur((fr*ss(x,30,52)*(1-ss(y,-26,-8))).astype(np.float32),(0,0),14),0,1)[...,None];out=out*(1-s_*np.float32([.24,.21,.16]))
    cv2.imwrite(f'{GD}fs_{sx}p{n}.jpg',out.clip(0,255).astype(np.uint8),[1,91]);cv2.imwrite(f'/tmp/lgw/bk_{sx}{n}.jpg',cv2.rotate(out.clip(0,255).astype(np.uint8),cv2.ROTATE_90_CLOCKWISE));print(sx,n,'eye',round(float(cx),1),round(float(cy),1),'ok')
for a in A:one(*a.split(':'))
