# 몸 피부 그림에 복근 새기기: 여자 11자, 남자 식스팩
import sys,copy,numpy as np,cv2
which=sys.argv[1:] or ['f','m'];sys.argv=['x','none']
G=lambda d,s:np.exp(-(d/s)**2)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
for sx in which:
    src=open('gearf.py' if sx=='f' else 'gearm.py').read();i=src.index('\nRIG=[]') if '\nRIG=[]' in src else src.index('\ndef build(');ns={'__name__':'q'};exec(compile(src[:i],'g','exec'),ns)
    s=ns['Kit'](copy.deepcopy(ns['B'][sx]),sx);v=s.v;W=s.waist;hip=s.hip;sh=s.shY;bodyv=np.array(s.body) if np.asarray(s.body).dtype!=bool else np.where(s.body)[0]
    arm=s.W[:,[j for j,n in enumerate(s.n) if any(q in n for q in('arm','hand','shoulder','f_','thumb','palm'))]].sum(1)
    c=(np.abs(v[:,0])<.006)&(v[:,1]>hip+.03)&(v[:,1]<sh-.12)&(arm<.1);fz=v[c];o=np.argsort(fz[:,1]);fz=fz[o];keep=fz[:,2]>np.median(fz[:,2]);fz=fz[keep];
    sm=np.interp(fz[:,1],fz[:,1],np.convolve(np.pad(fz[:,2],3,'edge'),np.ones(7)/7,'valid'));nv=fz[np.argmin(np.where((fz[:,1]>hip+.05)&(fz[:,1]<W+.09),fz[:,2]-sm,9)),1];print(sx,'허리',W,'골반',hip,'어깨',sh,'배꼽',nv)
    # 굴곡(미터) 그림: x -.2~.2, y hip-.06 ~ sh-.12, 1mm
    y0,y1=hip-.05,sh-.10;Y,X=np.mgrid[y0:y1:.001,-.2:.2:.001];a=np.abs(X);u=Y-nv
    if sx=='f':
        lx=.031+.010*ss(-.02,.14,u)-.007*ss(0,-.09,u);env=ss(-.115,-.055,u)*(1-ss(.125,.175,u))
        # 실제 11자: 넓고 얕은 바깥 골, 배꼽 위 가운데 옅은 골, 세로 배꼽, 매끈한 아랫배. 가로줄 없음
        lx=.043+.012*ss(-.02,.15,u)-.008*ss(0,-.08,u);top=1-ss(.11,.20,u);low=ss(-.085,.015,u)
        h=-.0040*np.where(a<lx,G(a-lx,.015),G(a-lx,.026))*top*(.35+.65*low)*ss(-.12,-.05,u)
        h+=.0016*np.exp(-((a-.021)/.014)**2)*ss(-.03,.03,u)*top
        h+=-.0021*G(a,.0075)*ss(.006,.030,u)*(1-ss(.13,.20,u))
        h+=.0018*np.exp(-(a/.034)**2-((u+.050)/.036)**2) # 아랫배 살짝 도톰
        h+=-.0052*np.exp(-(a/.0036)**2-(u/.0085)**2)+-.0022*np.exp(-(a/.0085)**2-((u-.002)/.015)**2) # 배꼽
        h+=-.0026*G(a-(.070+.60*(u+.070)),.018)*ss(-.10,-.07,u)*(1-ss(-.03,.02,u))
        amp,tint=1.0,np.float32([.62,.80,1.])
    else:
        # 해부 자리: 가로 힘줄은 배꼽, 명치, 그 가운데. 좌우 높이가 조금씩 다르고 위로 살짝 휨
        u=u-.022;sd_=np.sign(X);lx=.058+.012*ss(-.02,.17,u)-.018*ss(0,-.10,u);env=ss(-.125,-.05,u)*(1-ss(.175,.215,u))
        h=-.0062*np.where(a<lx,G(a-lx,.010),G(a-lx,.020))*env;h+=-.0056*G(a,.0085)*ss(-.02,.02,u)*(1-ss(.18,.23,u))+-.0018*G(a,.007)*ss(-.10,-.05,u)*(1-ss(-.02,.02,u))
        ins=1-ss(lx-.012,lx+.003,a)
        for q,d,w_ in((.004,.0046,.0095),(.087,.0056,.0095),(.168,.0044,.0105)):h+=-d*G(u-q-.16*a+.55*a*a/.06-.004*sd_,w_)*ins
        h+=-.0014*G(u+.062-.2*a,.010)*ins
        for q,b,c_ in((-.030,.0024,.032),(.046,.0046,.034),(.128,.0044,.033)):h+=b*np.exp(-((a-lx*.52)/(lx*.46))**4-((u-q-.10*a-.002*sd_)/c_)**4)
        h+=-.0046*G(a-(.092+.62*(u+.070)),.017)*ss(-.14,-.10,u)*(1-ss(-.03,.02,u))
        h+=.0028*np.exp(-((a-.112)/.026)**2)*ss(-.03,.04,u)*(1-ss(.08,.14,u)) # 배바깥빗근
        for q in(.085,.115,.145,.175):h+=-.0026*G(u-q-.55*(a-.115),.0085)*ss(.088,.104,a)*(1-ss(.13,.155,a))
        h+=-.0052*np.exp(-(a/.0050)**2-((u-.0)/.0085)**2) # 배꼽
        amp,tint=.62,np.float32([.62,.80,1.])
    h=cv2.GaussianBlur(h.astype(np.float32),(0,0),1.2 if sx=='f' else 2.0);gy,gx=np.gradient(h,.001);nz=1/np.sqrt(1+gx*gx+gy*gy);ny=-gy*nz;sd=(ny*.50+nz*.86)/.86;ao=(h-cv2.GaussianBlur(h,(0,0),14))
    S=1+(sd-1)*.80*amp+np.clip(ao*95,-.30,.16)*amp;S=S.astype(np.float32);SI=S;HB=h.copy()
    # 그림 좌표로 옮김
    im=cv2.imread(f'skin_{sx}0.jpg').astype(np.float32);H,Wd=im.shape[:2];K=np.ones((H,Wd),np.float32);vt=np.array(s.b['vt'],float);nm=np.zeros_like(v)
    qs=s.b['G']['body']
    for q in qs:
        t=[i for i,_ in q];n=np.cross(v[t[2]]-v[t[0]],v[t[3 if len(t)>3 else 1]]-v[t[1]])
        for i in t:nm[i]+=n
    nm/=np.linalg.norm(nm,axis=1,keepdims=True)+1e-9;flip=1 if sx else 0;cnt=0
    for q in qs:
        i0=[i for i,_ in q];p=v[i0]
        if p[:,1].max()<y0 or p[:,1].min()>y1 or np.abs(p[:,0]).max()>.19 or nm[i0,2].mean()<.05 or arm[i0].max()>.15:continue
        U=vt[[t for _,t in q]]*[1,-1]+[0,1]
        for tri in((0,1,2),(0,2,3))if len(q)>3 else((0,1,2),):
            A=U[list(tri)]*[Wd,H];P=p[list(tri)];N=nm[i0][list(tri)][:,2];x0,yy0=np.floor(A.min(0)).astype(int)-1;x1,yy1=np.ceil(A.max(0)).astype(int)+1;xx,yy=np.meshgrid(np.arange(max(x0,0),min(x1,Wd-1)+1),np.arange(max(yy0,0),min(yy1,H-1)+1));d=(A[1,0]-A[0,0])*(A[2,1]-A[0,1])-(A[2,0]-A[0,0])*(A[1,1]-A[0,1])
            if abs(d)<1e-9:continue
            e=.06;uu=((xx+.5-A[0,0])*(A[2,1]-A[0,1])-(A[2,0]-A[0,0])*(yy+.5-A[0,1]))/d;w=((A[1,0]-A[0,0])*(yy+.5-A[0,1])-(xx+.5-A[0,0])*(A[1,1]-A[0,1]))/d;g=(uu>=-e)&(w>=-e)&(uu+w<=1+e)
            px=(1-uu-w)*P[0,0]+uu*P[1,0]+w*P[2,0];py=(1-uu-w)*P[0,1]+uu*P[1,1]+w*P[2,1];nzv=(1-uu-w)*N[0]+uu*N[1]+w*N[2];val=cv2.remap(S,((px+.2)/.001).astype(np.float32),((py-y0)/.001).astype(np.float32),cv2.INTER_LINEAR,borderValue=1.);val=1+(val-1)*ss(.05,.45,nzv);K[yy[g],xx[g]]=np.maximum(val[g],.55);cnt+=1
    # 팔다리와 등: 근육 사이 골을 살 표면 위에서 바로 계산
    J=s.H;F=sx=='f';ks=1. if F else 1.15
    wrap=lambda d:(d+np.pi)%(2*np.pi)-np.pi;D=np.deg2rad
    def frame(A,Bn,P): # 축을 따라 t, 둘레 각 th(앞 0, 바깥 +90도)
        o,e=np.array(J[A]),np.array(J[Bn]);ax=e-o;L=np.linalg.norm(ax);ax/=L;r=P-o;t=r@ax/L;sg=np.sign(o[0]);fr=np.array([0,0,1.]);fr=fr-ax*(fr@ax);fr/=np.linalg.norm(fr);ou=np.cross(ax,fr);ou=ou*np.sign(ou[0]*sg if abs(ou[0])>.2 else 1);q=r-np.outer(r@ax,ax);return t,np.arctan2(q@ou,q@fr),L
    gr=lambda th,c,w,r=.07:np.exp(-((wrap(th-D(c)))*r/w)**2)
    def Hleg(P,S):
        t,th,L=frame('DEF-thigh.'+S,'DEF-shin.'+S,P);up=ss(.02,.16,t)*(1-ss(.93,1.0,t))
        h=-.0036*np.exp(-(wrap(th-D(38-10*t))*.072/.0085)**2)*ss(.12,.3,t)*(1-ss(.80,.93,t)) # 곧은근과 바깥넓은근 사이
        h+=-.0038*np.exp(-(wrap(th-D(-20-16*t))*.068/.0085)**2)*ss(.38,.58,t)*(1-ss(.90,.99,t))
        h+=.0042*np.exp(-((wrap(th-D(-46))*.062)/.024)**2-((t-.84)*L/.040)**2) # 무릎 위 안쪽 물방울 근육
        h+=.0030*np.exp(-((wrap(th-D(50))*.062)/.026)**2-((t-.70)*L/.070)**2)
        h+=.0026*np.exp(-((wrap(th-D(8))*.07)/.026)**2-((t-.42)*L/.13)**2)
        h+=-.0030*np.exp(-(wrap(th-D(52-150*t))*.07/.010)**2)*ss(-.02,.06,t)*(1-ss(.42,.62,t)) # 넙다리빗근
        h+=-.0042*np.exp(-(wrap(th-D(104))*.075/.010)**2)*ss(.10,.26,t)*(1-ss(.84,.97,t)) # 옆선
        h+=-.0034*np.exp(-(wrap(th-D(180))*.07/.011)**2)*ss(.24,.40,t)*(1-ss(.86,1.,t)) # 뒤허벅지 가운데
        h+=-.0030*np.exp(-(wrap(th-D(-112))*.07/.012)**2)*ss(.35,.5,t)*(1-ss(.86,.97,t))
        h+=-.0030*np.exp(-((t-.955)*L/.010)**2)*np.exp(-(wrap(th)/.6)**4) # 무릎뼈 위
        t2,th2,L2=frame('DEF-shin.'+S,'DEF-foot.'+S,P)
        g=-.0034*np.exp(-(wrap(th2-D(180))*.05/.009)**2)*ss(.04,.12,t2)*(1-ss(.36,.46,t2))+-.0036*np.exp(-((t2-.46-.05*np.cos(th2-D(150)))*L2/.011)**2)*(np.cos(th2)<-.1)+-.0028*np.exp(-(wrap(th2-D(68))*.045/.008)**2)*ss(.05,.15,t2)*(1-ss(.62,.8,t2))+-.0026*np.exp(-(wrap(th2-D(-72))*.045/.009)**2)*ss(.08,.2,t2)*(1-ss(.52,.66,t2))
        return np.where(t<1.0,h,g)*ks*(.95 if F else 1.)
    def Harm(P,S):
        t,th,L=frame('DEF-upper_arm.'+S,'DEF-forearm.'+S,P);m=.55 if F else 1.25
        h=-.0036*np.exp(-(wrap(th-D(78))*.045/.008)**2)*ss(.28,.42,t)*(1-ss(.86,.97,t))+-.0034*np.exp(-(wrap(th-D(-95))*.045/.008)**2)*ss(.25,.4,t)*(1-ss(.84,.95,t))
        h+=-.0040*np.exp(-((t-.30-.09*np.cos(th))*L/.010)**2)*ss(.0,.5,np.cos(th-D(60))) # 어깨세모근 끝
        h+=.0036*np.exp(-((wrap(th)*.045)/.022)**2-((t-.58)*L/.050)**2)
        t2,th2,L2=frame('DEF-forearm.'+S,'DEF-hand.'+S,P);g=-.0026*np.exp(-(wrap(th2-D(40))*.036/.007)**2)*ss(.02,.1,t2)*(1-ss(.5,.72,t2))+-.0022*np.exp(-(wrap(th2-D(-60))*.036/.007)**2)*ss(.05,.15,t2)*(1-ss(.45,.65,t2))
        return np.where(t<1.,h,g)*m
    def Hback(P):
        x_=np.abs(P[:,0]);y_=P[:,1];m=.85 if F else 1.25
        h=-.0060*G(x_,.0095)*ss(hip+.06,hip+.12,y_)*(1-ss(sh-.02,sh+.04,y_)) # 등골
        h+=.0030*G(x_-.032,.018)*ss(hip+.05,hip+.10,y_)*(1-ss(hip+.26,hip+.34,y_))
        q=sh-.115+.25*(x_-.06);h+=-.0036*G(y_-q,.012)*ss(.035,.06,x_)*(1-ss(.13,.17,x_)) # 날개뼈 아래
        h+=-.0034*G(x_-(.045+.16*(y_-hip-.18)/.2),.011)*ss(hip+.16,hip+.22,y_)*(1-ss(sh-.12,sh-.08,y_))
        for e in(1,-1):h+=-.0040*np.exp(-((P[:,0]-e*.038)/.009)**2-((y_-hip-.085)/.010)**2) # 허리 보조개
        return h*m
    # 쇄골: 목 아래 패인 곳에서 어깨 끝까지 가는 뼈 선, 그 위의 움푹한 그늘, 목빗근 두 줄
    jx,jy=abs(J['DEF-upper_arm.L'][0]),J['DEF-upper_arm.L'][1];kx=jx/.157
    cx_=np.array([0,.014,.04,.07,.10,.13,.155])*kx;cy_=jy+np.array([.016,.020,.026,.029,.033,.038,.037]);bi=np.array(sorted({i for q in qs for i,_ in q}));bp=v[bi]
    def fz_(x_,y_):
        d=np.hypot(np.abs(bp[:,0])-x_,bp[:,1]-y_)+(bp[:,2]<0.0)*9;o_=np.argsort(d)[:6];w_=1/(d[o_]+.002)**2;return (bp[o_,2]*w_).sum()/w_.sum()
    cz_=np.array([fz_(a,b) for a,b in zip(cx_,cy_)]);cs_=np.array([(fz_(a,b+.014)-fz_(a,b-.014))/.028 for a,b in zip(cx_,cy_)]).clip(-3,0);print('쇄골 z',cz_.round(3),cs_.round(2))
    def Hclav(P):
        x_=np.abs(P[:,0]);yc=np.interp(x_,cx_,cy_);zc=np.interp(x_,cx_,cz_);sl=np.interp(x_,cx_,cs_);n_=np.sqrt(1+sl*sl);d=((P[:,1]-yc)+(P[:,2]-zc)*sl)/n_
        env=ss(.008,.024,x_/kx)*(1-(ss(.078,.118,x_/kx) if F else ss(.128,.158,x_/kx)));wd=.0062-.0012*np.sin(np.clip(x_/kx/.15,0,1)*np.pi)
        h=.0046*np.exp(-(d/wd)**2)*env
        h+=-.0058*np.exp(-((d-.0165)/.0105)**2)*env*(.45+.55*np.exp(-((x_/kx-.072)/.040)**2))
        h+=-.0022*np.exp(-((d+.0165)/.0095)**2)*env*(.4+.6*ss(.06,.11,x_/kx))
        h+=.0022*np.exp(-((x_/kx-.020)/.0080)**2-(d/.0080)**2) # 안쪽 끝 마디
        h+=-.0050*np.exp(-(x_/(.0100*kx))**2-((P[:,1]-jy-.030)/.0105)**2) # 목 아래 패인 곳
        u_=P[:,1]-(jy+.030);h+=.0030*np.exp(-((x_/kx-(.016+.42*u_))/.0068)**2)*ss(.0,.014,u_)*(1-ss(.060,.095,u_))
        return h*(.30 if F else 1.1) # 여자는 굴곡 대부분을 실제 살 모양(gearf.clavi)으로 만듦
    R0=lambda P,f,N,e=.004:0
    Hbel=lambda P:cv2.remap(HB,((P[:,0]+.2)/.001).astype(np.float32)[:,None],((P[:,1]-y0)/.001).astype(np.float32)[:,None],cv2.INTER_LINEAR,borderValue=0.)[:,0].astype(float)
    SL=np.zeros((H,Wd,2),np.float32)
    def slope(f,P,N,pt,uv_,xy,wt=1.):
        # 그림의 u, v 방향으로 살 표면을 따라간 기울기
        e1,e2=pt[1]-pt[0],pt[2]-pt[0];d1,d2=uv_[1]-uv_[0],uv_[2]-uv_[0];dt=d1[0]*d2[1]-d1[1]*d2[0]
        if abs(dt)<1e-12:return
        Tu=(e1*d2[1]-e2*d1[1])/dt;Tv=(e2*d1[0]-e1*d2[0])/dt;Tu/=np.linalg.norm(Tu)+1e-12;Tv/=np.linalg.norm(Tv)+1e-12;e=.003
        SL[xy[0],xy[1],0]=(f(P+Tu*e)-f(P-Tu*e))/(2*e)*wt;SL[xy[0],xy[1],1]=(f(P+Tv*e)-f(P-Tv*e))/(2*e)*wt
    def shade(f,P,N):
        up=np.array([0,1.,0]);tu=up-N*N[:,1:2];tu/=np.linalg.norm(tu,axis=1,keepdims=True)+1e-9;ts=np.cross(N,tu);e=.0025;h0=f(P);gu=(f(P+tu*e)-f(P-tu*e))/(2*e);rg=0
        for k in range(8):
            a_=k*np.pi/4;rg=rg+f(P+(tu*np.cos(a_)+ts*np.sin(a_))*.013)/8
        return 1+np.clip(-gu*.46,-.22,.16)+np.clip((h0-rg)*105,-.30,.15)
    for q in qs: # 배
        i0=[i for i,_ in q];p=v[i0]
        if p[:,1].max()<y0 or p[:,1].min()>y1 or np.abs(p[:,0]).max()>.19 or nm[i0,2].mean()<.05 or arm[i0].max()>.15:continue
        U=vt[[t for _,t in q]]*[1,-1]+[0,1]
        for tri in((0,1,2),(0,2,3))if len(q)>3 else((0,1,2),):
            A=U[list(tri)]*[Wd,H];Pt=p[list(tri)];Nt=nm[i0][list(tri)];x0,yy0=np.floor(A.min(0)).astype(int)-1;x1,yy1=np.ceil(A.max(0)).astype(int)+1;xx,yy=np.meshgrid(np.arange(max(x0,0),min(x1,Wd-1)+1),np.arange(max(yy0,0),min(yy1,H-1)+1));d=(A[1,0]-A[0,0])*(A[2,1]-A[0,1])-(A[2,0]-A[0,0])*(A[1,1]-A[0,1])
            if abs(d)<1e-9:continue
            e=.06;uu=((xx+.5-A[0,0])*(A[2,1]-A[0,1])-(A[2,0]-A[0,0])*(yy+.5-A[0,1]))/d;w=((A[1,0]-A[0,0])*(yy+.5-A[0,1])-(xx+.5-A[0,0])*(A[1,1]-A[0,1]))/d;g=(uu>=-e)&(w>=-e)&(uu+w<=1+e)
            if not g.any():continue
            uu,w=uu[g][:,None],w[g][:,None];P3=(1-uu-w)*Pt[0]+uu*Pt[1]+w*Pt[2];N3=(1-uu-w)*Nt[0]+uu*Nt[1]+w*Nt[2];slope(Hbel,P3,N3,Pt,U[list(tri)],(yy[g],xx[g]),ss(.05,.45,N3[:,2]))
    nI={n:j for j,n in enumerate(s.n)};wl={S:s.W[:,[nI['DEF-thigh.'+S],nI['DEF-shin.'+S]]].sum(1) for S in'LR'};wa={S:s.W[:,[nI['DEF-upper_arm.'+S],nI['DEF-forearm.'+S]]].sum(1) for S in'LR'}
    for q in qs:
        i0=[i for i,_ in q];p=v[i0];jobs=[]
        for S in'LR':
            if wl[S][i0].min()>.35:jobs.append((lambda P,S=S:Hleg(P,S),0))
            if wa[S][i0].min()>.5:jobs.append((lambda P,S=S:Harm(P,S),0))
        if not jobs and nm[i0,2].mean()<-.05 and arm[i0].max()<.4 and p[:,1].min()>hip+.02 and p[:,1].max()<sh+.05:jobs.append((Hback,1))
        if not jobs and p[:,1].min()>jy-.035 and p[:,1].max()<jy+.135 and np.abs(p[:,0]).max()<.185*kx and p[:,2].max()>-.02 and nm[i0,2].mean()>-.35:jobs.append((Hclav,2))
        if not jobs:continue
        U=vt[[t for _,t in q]]*[1,-1]+[0,1]
        for tri in((0,1,2),(0,2,3))if len(q)>3 else((0,1,2),):
            A=U[list(tri)]*[Wd,H];Pt=p[list(tri)];Nt=nm[i0][list(tri)];x0,yy0=np.floor(A.min(0)).astype(int)-1;x1,yy1=np.ceil(A.max(0)).astype(int)+1;xx,yy=np.meshgrid(np.arange(max(x0,0),min(x1,Wd-1)+1),np.arange(max(yy0,0),min(yy1,H-1)+1));d=(A[1,0]-A[0,0])*(A[2,1]-A[0,1])-(A[2,0]-A[0,0])*(A[1,1]-A[0,1])
            if abs(d)<1e-9:continue
            e=.06;uu=((xx+.5-A[0,0])*(A[2,1]-A[0,1])-(A[2,0]-A[0,0])*(yy+.5-A[0,1]))/d;w=((A[1,0]-A[0,0])*(yy+.5-A[0,1])-(xx+.5-A[0,0])*(A[1,1]-A[0,1]))/d;g=(uu>=-e)&(w>=-e)&(uu+w<=1+e)
            if not g.any():continue
            uu,w=uu[g][:,None],w[g][:,None];P3=(1-uu-w)*Pt[0]+uu*Pt[1]+w*Pt[2];N3=(1-uu-w)*Nt[0]+uu*Nt[1]+w*Nt[2];N3/=np.linalg.norm(N3,axis=1,keepdims=True)+1e-9;K[yy[g],xx[g]]=np.clip(shade(jobs[0][0],P3,N3),.6,1.2);slope(jobs[0][0],P3,N3,Pt,U[list(tri)]*[1,1],(yy[g],xx[g]))
    K=1+cv2.GaussianBlur(K-1,(0,0),7)*(.55 if F else .75) # 색은 아주 넓고 옅은 그늘만
    SL=cv2.GaussianBlur(SL,(0,0),1.0 if F else 1.3)*(1.25 if F else 1.6);print('기울기',np.abs(SL).max(),np.percentile(np.abs(SL),99));nb=np.full((H,Wd,3),128,np.uint8);nb[...,2]=(np.clip(.5+SL[...,0]/2,0,1)*255).round();nb[...,1]=(np.clip(.5+SL[...,1]/2,0,1)*255).round();cv2.imwrite(f'game/skb_{sx}.webp',nb,[cv2.IMWRITE_WEBP_QUALITY,96])
    dk=np.clip(1-K,0,1)[...,None];lt=np.clip(K-1,0,1)[...,None];out=im*(1-dk*np.float32([1.12,1.05,.86]))*(1+lt*.9);cv2.imwrite(f'game/skin_{sx}.jpg',out.clip(0,255).astype(np.uint8),[1,92]);print('칠한 면',cnt,'범위',K.min(),K.max())
    a=(np.clip(SI,0,1.3)/1.3*255).astype(np.uint8)[::-1];cv2.imwrite(f'/tmp/lgw/abs_{sx}.png',a)
