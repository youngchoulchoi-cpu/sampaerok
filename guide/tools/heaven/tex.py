# 천명 무기 그림 한 벌(2048x1024): 높이→굴곡, 파인 곳은 어둡게. 색은 무채색에 가깝게 두고 게임에서 물들임
import cairocffi as cairo,numpy as np,cv2,math
W,H=2048,1024;rng=np.random.default_rng(7)
A=np.zeros((H,W,3),np.float32);HT=np.zeros((H,W),np.float32);R=np.full((H,W),.4,np.float32);M=np.ones((H,W),np.float32)
def noise(h,w,sy,sx,o=1):
    n=np.zeros((h,w),np.float32);a=1;t=0
    for i in range(o):
        g=rng.random((max(2,int(h/sy*2**i)+2),max(2,int(w/sx*2**i)+2)),np.float32);n+=a*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC);t+=a;a*=.5
    return n/t
def layer(w,h,f,s=2):
    sf=cairo.ImageSurface(cairo.FORMAT_A8,w*s,h*s);c=cairo.Context(sf);c.scale(s,s);c.set_source_rgba(1,1,1,1);c.set_line_cap(1);c.set_line_join(1);f(c);b=np.frombuffer(sf.get_data(),np.uint8).reshape(h*s,sf.get_stride())[:,:w*s];return cv2.resize(b,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def puff(m,r): # 가장자리가 둥근 돋을새김
    b=(m>.5).astype(np.uint8);d=cv2.distanceTransform(cv2.copyMakeBorder(b,4,4,4,4,cv2.BORDER_REPLICATE),cv2.DIST_L2,5)[4:-4,4:-4];d=cv2.GaussianBlur(np.minimum(d,r)/r,(0,0),.8);return np.sqrt(np.clip(1-(1-d)**2,0,1))*np.clip(m*1.5,0,1)
def taper(c,p,w0,w1): # 굵기가 변하는 획
    n=len(p)
    L=[];Q=[]
    for i,(x,y) in enumerate(p):
        a=p[max(0,i-1)];b=p[min(n-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1;t=i/(n-1);w=(w0(t) if callable(w0) else w0+(w1-w0)*t)/2;L.append((x-dy/l*w,y+dx/l*w));Q.append((x+dy/l*w,y-dx/l*w))
    c.move_to(*L[0]);[c.line_to(*q) for q in L[1:]+Q[::-1]];c.close_path();c.fill()
def spiral(x,y,r,a0,d,turn=1.6,n=36):
    return [(x+math.cos(a0+d*turn*2*math.pi*t)*r*(1-t)**.8,y+math.sin(a0+d*turn*2*math.pi*t)*r*(1-t)**.8) for t in np.linspace(0,1,n)]
def leaf(c,x,y,a,l,w):
    P=[];Q=[]
    for t in np.linspace(0,1,14):
        u=t*l;b=a+.7*t;cx=x+math.cos(b)*u;cy=y+math.sin(b)*u;ww=w*math.sin(math.pi*t**.7)**.9;P.append((cx-math.sin(b)*ww,cy+math.cos(b)*ww));Q.append((cx+math.sin(b)*ww,cy-math.cos(b)*ww))
    c.move_to(*P[0]);[c.line_to(*q) for q in P[1:]+Q[::-1]];c.close_path();c.fill()
def vine(c,w,h,per,k=1,y0=None): # 당초문
    y0=h/2 if y0 is None else y0;a=h*.30
    P=[(x,y0+a*math.sin(x/per*2*math.pi)) for x in np.arange(-per,w+per,3.)];taper(c,P,3.2*k,3.2*k)
    for i in range(-1,int(w/per*2)+2):
        s=1 if i%2 else -1;x=per*(.25+i*.5);y=y0-s*a*.1;taper(c,[(x-per*.16,y0+a*-s*-.8)]+spiral(x,y,h*.29,math.pi/2*s,-s),4.4*k,1.2*k);c.arc(x,y,h*.045,0,7);c.fill()
        for j,(dx,an) in enumerate([(-.17,-s*2.3),(.17,-s*.6),(.08,s*1.2),(-.08,s*2.2)]):leaf(c,x+dx*per,y0+(s if j<2 else -s)*a*(.55 if j<2 else 1.05),an,h*.25,h*.062*k)
def dots(w,h,p,r): # 어자문: 작은 고리를 촘촘히 찍은 바탕
    def f(c):
        c.set_line_width(r*.55);j=0;y=0
        while y<h+p:
            x=(p/2 if j%2 else 0)
            while x<w+p:c.new_sub_path();c.arc(x,y,r,0,7);c.stroke();x+=p
            y+=p*.87;j+=1
    return layer(w,h,f)
def put(x,y,a,ht,r,m=1.):
    h,w=ht.shape;A[y:y+h,x:x+w]=a if a.ndim==3 else a[...,None];HT[y:y+h,x:x+w]=ht;R[y:y+h,x:x+w]=r;M[y:y+h,x:x+w]=m
GOLD=np.array([1.,.86,.56],np.float32)
# ── 날 셋: 가로=날 길이, 세로=앞날→등(칼은 양쪽 같은 그림)
def dragon(c,P,w0): # 옆에서 본 용: 비늘 등지느러미, 다리, 머리
    n=len(P);wf=lambda t:w0*(.35+.75*math.sin(math.pi*min(1,t*.62+.2)))*(1 if t<.94 else 1.05)
    taper(c,P,wf,0)
    for i in range(3,n-6,3):
        (x0,y0),(x1,y1)=P[i],P[i+1];a=math.atan2(y1-y0,x1-x0);w=wf(i/n);c.save();c.translate(x0-math.sin(a)*-w*.5,y0-math.cos(a)*w*.5);c.rotate(a);c.move_to(-w*.3,2);c.line_to(-w*.55,-w*.6);c.line_to(w*.35,2);c.close_path();c.fill();c.restore()
    for f in(.3,.66):
        i=int(n*f);x,y=P[i];a=math.atan2(P[i+1][1]-y,P[i+1][0]-x);c.save();c.translate(x,y);c.rotate(a);taper(c,[(0,0),(w0*.8,w0*.9),(w0*1.9,w0*.75),(w0*2.5,w0*1.2)],w0*.5,w0*.24)
        for q in(-.5,0,.5):taper(c,[(w0*2.4,w0*1.15),(w0*(3-abs(q)*.4),w0*(1.3+q)),(w0*(3.3-abs(q)*.4),w0*(1.6+q*1.5))],w0*.2,.6)
        c.restore()
    x,y=P[-1];a=math.atan2(y-P[-4][1],x-P[-4][0]);c.save();c.translate(x,y);c.rotate(a);s=w0/10
    c.move_to(-6*s,-6*s);c.curve_to(2*s,-10*s,8*s,-6*s,13*s,-6*s);c.curve_to(19*s,-8*s,24*s,-5*s,23*s,-1*s);c.line_to(11*s,1*s);c.line_to(21*s,6*s);c.curve_to(16*s,10*s,6*s,9*s,-6*s,6*s);c.close_path();c.fill()
    for q in(0,1,2,3):taper(c,[(-2*s,(-5+q*3)*s),(-13*s,(-10+q*5)*s),(-24*s,(-9+q*6)*s),(-31*s,(-14+q*8)*s)],4.4*s,.5)
    taper(c,[(3*s,-7*s),(-6*s,-15*s),(-20*s,-17*s)],3*s,.6);taper(c,[(22*s,-4*s),(30*s,-10*s),(26*s,-15*s),(20*s,-13*s)],1.7*s,.5);c.restore()
def steel(w,h,k):
    g=np.zeros((h,w),np.float32);yy,xx=np.mgrid[0:h,0:w].astype(np.float32);n1=noise(h,w,46,260,3);n2=noise(h,w,20,110,2)
    ph=(yy*.9+n1*150+n2*36)/ (9 if k==0 else 7);g=.5+.5*np.sin(ph) # 접쇠 물결
    v=(yy+.5)/h;e=np.minimum(v,1-v)*2 # 0 날 → 1 가운데
    ham=.30+.045*np.sin(xx/60)+.03*np.sin(xx/23+1)+.05*(noise(h,w,h,70,2)-.5)*2
    hm=1/(1+np.exp((e-ham)*46)) # 날무늬
    fine=noise(h,w,2.2,300,1)
    a=.60+.13*(g-.5)*(1-hm)+.24*hm+.05*(fine-.5);r=.26+.10*g*(1-hm)+.17*hm+.05*fine;return a,r,g*(1-hm)*.05,e,hm
S_=170
for k in range(3):
    w,h=2048,S_;a,r,ht,e,hm=steel(w,h,k)
    def orn(c,k=k):
        if k==0:
            P=[(x,h/2+h*.10*math.sin(x/82.)*(1-max(0,(x-1150)/900)*.5)) for x in np.arange(190,1330,5.)];dragon(c,P,21)
            for i in range(9):
                x=290+i*118;s=1 if i%2 else -1
                for q in range(3):taper(c,spiral(x+q*17,h/2+s*h*.2*(-1)+(q%2)*5*s,9,q,s,1.3),3,1)
            for i in range(5):c.arc(1420+i*56,h/2,6-i*.9,0,7);c.fill()
            for i in range(5):taper(c,spiral(1425+i*56,h/2,17-i*2,i,1,1.),3,.8)
        elif k==1:
            for i in range(26): # 깃털이 불꽃처럼 겹쳐 올라감
                x=70+i*62;s=1-i/34
                for q in(-1,1):
                    taper(c,[(x,h/2),(x+30,h/2+q*h*.10*s),(x+74,h/2+q*h*.17*s),(x+124,h/2+q*h*.12*s)],13*s+1,.8)
                    taper(c,[(x+38,h/2+q*h*.05*s),(x+76,h/2+q*h*.075*s),(x+112,h/2+q*h*.03*s)],5*s+.6,.6)
            taper(c,[(20,h/2),(1500,h/2),(1790,h/2)],5,1)
        else:
            rg=np.random.default_rng(3);P=[(60+i*112,h/2+(rg.random()-.5)*h*.30) for i in range(15)]
            c.set_line_width(1.8);c.move_to(*P[0]);[c.line_to(*p) for p in P[1:]];c.stroke()
            for i,(x,y) in enumerate(P):
                rr=15 if i%3==0 else 9;c.new_path()
                for j in range(16):
                    q=rr*(1 if j%4==0 else .55 if j%2==0 else .2);an=j*math.pi/8;c.line_to(x+math.cos(an)*q,y+math.sin(an)*q)
                c.close_path();c.fill()
                if i%3==0:c.set_line_width(1.5);c.arc(x,y,21,0,7);c.stroke()
            for i in range(70):c.arc(40+rg.random()*1700,h/2+(rg.random()-.5)*h*.36,.8+1.3*rg.random(),0,7);c.fill()
    o=layer(w,h,orn,3)
    def lines(c):
        for q in(-1,1):taper(c,[(0,h/2+q*h*.235),(1500,h/2+q*h*.222),(1860,h/2+q*h*.03)],3.4,1.6)
    ln=layer(w,h,lines,3);g=np.clip(o+ln,0,1);p=puff(g,5)
    edge=cv2.GaussianBlur(g,(0,0),2.2)*(1-g) # 상감 둘레 그늘
    body=np.clip((.24-np.abs((np.arange(h)[:,None]+.5)/h-.5))*30,0,1)*np.ones((1,w),np.float32);body*=np.clip((1880-np.arange(w))/160,0,1)
    a=a*(1-.36*body) # 가운데 골은 짙은 쇠
    st=np.stack([a*.97,a*.99,a*1.03],-1);st*=(1-.65*edge)[...,None];gd=GOLD*(.80+.22*p+.05*(noise(h,w,3,8)-.5))[...,None];col=st*(1-g[...,None])+gd*g[...,None]
    put(0,k*S_,np.clip(col,0,1),ht+.55*p*g-.12*edge,np.clip(r*(1-g)+(.24+.1*noise(h,w,6,6))*g+.2*edge,.1,1),.70+.30*g)
Y=512
# ── 금 바탕 네 종류
w=h=512
wear=noise(h,w,60,60,4);sc=layer(w,h,lambda c:[c.set_line_width(.7)]+[(c.move_to(x,y),c.line_to(x+math.cos(a)*l,y+math.sin(a)*l),c.stroke()) for x,y,a,l in zip(rng.random(420)*w,rng.random(420)*h,rng.random(420)*7,rng.random(420)*46)])
def scroll(c):
    for j in range(4):vine(c,w,128,170.67,1.15,64+j*128)
v=layer(w,h,scroll,3);d=dots(w,h,9,2.7);p=puff(v,7);ed=cv2.GaussianBlur(v,(0,0),3)*(1-v)
ht=.95*p+.22*d*(1-v)-.1*ed;a=(.50+.13*d)*(1-v)+(.86+.14*p)*v;a*=1-.38*ed;a*=.88+.24*(wear-.5);put(0,Y,np.clip(a,0,1),ht,np.clip(.50*(1-v)+.24*v+.12*(wear-.4)+.12*sc*v,.12,1))
# 비늘: 가로=둘레, 세로=머리→꼬리. 이음매 없이
nx,ny=8,11;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);best=np.full((h,w),-1e9,np.float32);lit=np.zeros((h,w),np.float32);cx_,cy_=w/nx,h/ny
for j in range(-3,ny+3):
    for i in range(-1,nx+2):
        X=(i+(.5 if j%2 else 0))*cx_;Yc=j*cy_;dx=(xx-X)/(cx_*.60);dy=(yy-Yc)/(cy_*1.45);inn=(np.abs(dx)<1)&(dy>=-1.2)&(dy<1-np.abs(dx)**2.2)
        z=(-j*1.)+0*dx;h1=.25+.75*np.clip((dy+1)/2,0,1)-.35*dx*dx+.16*np.exp(-(dx/.09)**2)*(dy>-.6)
        rim=np.clip((1-np.abs(dx)**2.2-dy)*5,0,1);m=inn&(z>best);best[m]=z[m];ht_=h1*(.55+.45*rim);lit[m]=ht_[m]
lit=cv2.GaussianBlur(lit,(0,0),.9);cav=np.clip((cv2.GaussianBlur(lit,(0,0),6)-lit)*2.2,0,1);a=np.clip((.55+.50*lit)*(1-.75*cav)*(.9+.2*(wear-.5)),0,1);put(512,Y,a,lit*1.5,np.clip(.46-.24*lit+.3*cav,.12,1))
# 닦은 금 / 결 있는 쇠
w=h=256
def sub(n):return noise(h,w,n,n,3)
s1=cv2.resize(sc,(256,256));q=sub(50);put(1024,Y,np.clip(.90+.14*(q-.5)-.05*s1,0,1),q*.10-.05*s1,np.clip(.20+.16*q+.12*s1,.1,1))
b=noise(h,w,1.4,200,2);put(1024,Y+256,np.clip(.80+.18*(b-.5),0,1),b*.10,np.clip(.24+.18*b,.1,1))
# 옻칠 + 금가루
fl=(rng.random((h,w))>.985).astype(np.float32);fl=cv2.GaussianBlur(fl,(0,0),.7)*2.2;fl*=np.clip(noise(h,w,60,60,2)*3-1.1,0,1);fl=np.clip(fl,0,1);col=np.ones((h,w,3),np.float32)*.42*(.94+.1*sub(30))[...,None]*(1-fl[...,None])+GOLD*1.0*fl[...,None];put(1280,Y,col,sub(40)*.06,np.clip(.16+.12*sub(20)+.1*fl,.08,1),np.clip(fl*1.1+.05,0,1))
# 깃: 가로=폭(가운데 깃대), 세로=뿌리→끝
yy,xx=np.mgrid[0:h,0:w].astype(np.float32);u=(xx/w-.5)*2;ph=(yy+np.abs(u)*74)/2.1+noise(h,w,60,60)*3;brb=.5+.5*np.sin(ph);sh=np.exp(-(u/.075)**2);split=np.clip(np.sin((yy+np.abs(u)*74)/37+np.sign(u))*14-13,0,1)*(np.abs(u)>.25)
ht=.34*brb*(1-sh)+1.25*sh-.7*split;a=np.clip((.70+.20*brb)*(1-sh)+.98*sh-.4*split,0,1)*np.clip(.72+.35*(yy/h),0,1);edgeg=np.clip((np.abs(u)-.86)*14,0,1);a=np.clip(a+.3*edgeg,0,1);put(1280,Y+256,a,ht+.5*edgeg,np.clip(.36-.12*brb+.2*split,.12,1))
# 손잡이: 가오리 가죽 위로 마름모 끈 감기. 세로가 자루 길이
w,h=256,512;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);ry=np.zeros((h,w),np.float32)
for i in range(2600):
    x,y,rr=rng.random()*w,rng.random()*h,2.2+rng.random()*2.2;x0,x1,y0,y1=int(max(0,x-6)),int(min(w,x+7)),int(max(0,y-6)),int(min(h,y+7));dd=1-((xx[y0:y1,x0:x1]-x)**2+(yy[y0:y1,x0:x1]-y)**2)/rr**2;ry[y0:y1,x0:x1]=np.maximum(ry[y0:y1,x0:x1],np.sqrt(np.clip(dd,0,1)))
per=64;br=.30
def band(s):
    t=((yy/per+s*xx/128)%1);d=np.abs(t-.5);wv=np.sqrt(np.clip(1-(d/br)**2,0,1));al=(yy*s*1.0-xx*.5*1)/3.1;tw=.75+.25*np.sin((t-.5)*70);tw2=.85+.15*np.sin(al*2.2+np.floor(t*9)*1.3);return wv,tw*tw2,((xx/64+ (s>0))%2<1)
b1,t1,o1=band(1);b2,t2,_=band(-1);top=((np.floor(xx/64)+np.floor(yy/64))%2<1);z1=b1*(1+.35*top)*t1;z2=b2*(1+.35*(~top))*t2;hh=np.maximum(z1,z2);cord=np.clip(np.maximum(b1,b2)*4,0,1)
ao=np.clip(cv2.GaussianBlur(cord,(0,0),7),0,1)*(1-cord);ht=ry*.35*(1-cord)+(.5+.9*hh)*cord;a=np.stack([(.80+.2*ry)*(1-.55*ao)*np.array(1.)]*3,-1)*np.array([.93,.90,.80],np.float32);cc=np.stack([.28+.62*hh/1.35]*3,-1)
cordM=cord;a=a*(1-cord[...,None])+cc*cord[...,None];put(1536,Y,np.clip(a,0,1),ht,.42*(1-cord)+.62*cord,0.)
# 옥 / 테두리 띠
w=h=256;n=noise(h,w,90,90,4);n2=noise(h,w,24,24,3);col=np.stack([.72+.2*n,.80+.16*n,.78+.18*n],-1)*(.86+.2*n2)[...,None];put(1792,Y,np.clip(col,0,1),n2*.05,.13+.08*n2,0.)
def bd(c):
    for j in range(2):
        y=j*128
        c.rectangle(0,y+4,256,8);c.fill();c.rectangle(0,y+116,256,8);c.fill()
        c.set_line_width(7);c.set_line_cap(2)
        for i in range(5): # 번개무늬
            x=i*64;[c.line_to(*p) for p in[(x-4,y+100),(x-4,y+28),(x+48,y+28),(x+48,y+82),(x+16,y+82),(x+16,y+54),(x+30,y+54)]];c.stroke()
            c.move_to(x-4,y+100);c.line_to(x+60,y+100);c.stroke()
v=layer(w,h,bd,3);p=puff(v,4);ed=cv2.GaussianBlur(v,(0,0),3)*(1-v);d=dots(w,h,7,2.1);put(1792,Y+256,np.clip(((.42+.12*d)*(1-v)+(.9+.1*p)*v)*(1-.4*ed),0,1),.9*p+.15*d*(1-v),np.clip(.52*(1-v)+.22*v,.1,1))
# 굴곡 그림
def nrm(h,k):
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8*k;gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8*k;n=np.stack([-gx,-gy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);return n*.5+.5
K=np.zeros_like(HT)
N=nrm(HT,5.);bgr=lambda x:np.clip(x[...,::-1]*255+.5,0,255).astype(np.uint8)
import sys;from PIL import Image
Image.fromarray(np.clip(A*255,0,255).astype(np.uint8)).save('hv_a.png');Image.fromarray(np.clip(N*255,0,255).astype(np.uint8)).save('hv_n.png')
r=np.stack([np.zeros_like(R),np.clip(R,.05,1),M],-1);Image.fromarray(np.clip(r*255,0,255).astype(np.uint8)).resize((1024,512),Image.LANCZOS).save('hv_r.png')
for n,q in(('a',86),('n',88),('r',82)):Image.open(f'hv_{n}.png').save(f'hv_{n}.webp',quality=q,method=6)
