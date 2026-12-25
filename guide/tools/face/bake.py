# 사진 얼굴 → 게임 얼굴: 점 맞추기, 꼭짓점 이동, 피부 그림 굽기
import cv2,numpy as np,json,sys,lm
from scipy.interpolate import RBFInterpolator
F='/tmp/fx/'
def load(k):
    I=json.load(open(F+k+'.json'));D={}
    for m in('skin','eye','brow','lash'):
        if m not in I:continue
        g=lambda t,d,c:np.fromfile(f'{F}{k}_{m}_{t}.bin',d).reshape(-1,c)
        D[m]=dict(p0=g('p0',np.float32,3),p1=g('p1',np.float32,3),uv=g('uv',np.float32,2),i=g('i',np.uint32,3))
    return I,D
def px(I,P):return np.c_[I['W']/2+P[:,0]*I['K'],I['W']/2-(P[:,1]-I['cy'])*I['K']]
def zmap(I,D):
    W=I['W'];q=px(I,D['p1']);z=D['p1'][:,2];Z=np.full((W,W),-9.,np.float32)
    for t in D['i']:
        a,b,c=q[t];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int);x0=max(x0,0);y0=max(y0,0);x1=min(x1,W-1);y1=min(y1,W-1)
        if x1<x0 or y1<y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-6:continue
        u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;w=(u>=-.001)&(v>=-.001)&(u+v<=1.001);zz=z[t[0]]*(1-u-v)+z[t[1]]*u+z[t[2]]*v;S=Z[y0:y1+1,x0:x1+1];S[w&(zz>S)]=zz[w&(zz>S)]
    return Z
def marks(im,box=None):
    h,w=im.shape[:2]
    return lm.find(im,box or (int(w*.1),int(h*.05),int(w*.9),int(h*.85)))
OV=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
def sim(A,B): # A를 B에 맞추는 닮음 변환
    M,_=cv2.estimateAffinePartial2D(A.astype(np.float32),B.astype(np.float32),method=cv2.LMEDS);return M
LID=.24
NEU={}
def fit(k,photo,geo=.9,zk=.0):
    I,D=load(k);r=cv2.imread(F+k+'.png');Lr=marks(r)[0];p=photo;
    if NEU.get(k[0]): # 꾸미지 않은 바탕 얼굴을 쓰고, 그림에서 찾은 점은 같은 살 위의 자리로 옮김
        S=D['skin'];q=px(I,S['p1']);q0=px(I,S['p0']);T=S['i'];A,B,C=q[T[:,0]],q[T[:,1]],q[T[:,2]];z=S['p1'][:,2][T].mean(1);de=(B[:,0]-A[:,0])*(C[:,1]-A[:,1])-(C[:,0]-A[:,0])*(B[:,1]-A[:,1]);de[np.abs(de)<1e-6]=1e-6
        for i in range(468):
            X,Y=Lr[i,:2];u=((X-A[:,0])*(C[:,1]-A[:,1])-(C[:,0]-A[:,0])*(Y-A[:,1]))/de;v=((B[:,0]-A[:,0])*(Y-A[:,1])-(X-A[:,0])*(B[:,1]-A[:,1]))/de;g=np.where((u>=-.01)&(v>=-.01)&(u+v<=1.01)&(z>z.max()-.12))[0]
            if len(g):j=g[np.argmax(z[g])];Lr[i,:2]=(1-u[j]-v[j])*q0[T[j,0]]+u[j]*q0[T[j,1]]+v[j]*q0[T[j,2]]
            else:j=np.argmin(np.hypot(*(q-[X,Y]).T)+(S['p1'][:,2]<S['p1'][:,2].max()-.1)*999);Lr[i,:2]=Lr[i,:2]+q0[j]-q[j]
        for m in D:D[m]['p1']=D[m]['p0'].copy()
    Lp=marks(p,(0,0,p.shape[1],p.shape[0]))[0]
    # 좌우 대칭으로 다듬은 목표 점: 사진의 비율은 살리고 기울기는 없앰
    core=[33,133,362,263,168,1,152,10,61,291,234,454];M=sim(Lp[core,:2],Lr[core,:2])
    # 얼굴 높이에 맞춰 크기 고정
    La=Lp[:,:2]@M[:,:2].T+M[:,2];d=La-Lr[:,:2]
    # 윤곽은 절반만, 이목구비는 그대로 따름
    w=np.ones(468);far=cv2.distanceTransform(255-cv2.polylines(np.zeros(r.shape[:2],np.uint8),[Lr[OV,:2].astype(np.int32)],True,255,1),cv2.DIST_L2,5)
    H=Lr[152,1]-Lr[10,1];cx=Lr[[234,454],0].mean();cy=Lr[[10,152],1].mean()
    an=[(cx+np.cos(a)*H*.86,cy-H*.12+np.sin(a)*H*.95) for a in np.linspace(0,2*np.pi,28)[:-1]]
    # 눈썹 점은 맨얼굴에서 잘못 잡히므로 빼고, 눈 둘레를 따라가게 함
    BR=[247,30,29,27,28,56,190,467,260,259,257,258,286,414,70,63,105,66,107,55,65,52,53,46,336,296,334,293,300,285,295,282,283,276,223,222,221,224,225,443,442,441,444,445,113,342,189,413,124,353,156,383,193,417,8,9,108,337,69,299,104,333,68,298,71,301,139,368]
    ok=np.ones(468,bool);ok[BR]=False
    # 이마는 눈 평균만큼만 약하게
    ed=d[[159,145,33,133,386,374,263,362]].mean(0);br=Lr[BR,:2];bd=np.tile(ed*.6,(len(BR),1))
    X=np.r_[Lr[ok,:2],br[::3],an];Y=np.r_[d[ok],bd[::3],np.zeros((len(an),2))]
    f=RBFInterpolator(X/100,Y,kernel='thin_plate_spline',smoothing=.004,neighbors=120)
    # 눈꺼풀은 사진보다 살짝 내려 놀란 눈이 되지 않게
    d2=d.copy();U=[(246,7),(161,163),(160,144),(159,145),(158,153),(157,154),(173,155),(466,249),(388,390),(387,373),(386,374),(385,380),(384,381),(398,382)]
    for a,b in U:d2[a]+=(La[b]-La[a])*LID
    f2=RBFInterpolator(X/100,np.r_[d2[ok],bd[::3],np.zeros((len(an),2))],kernel='thin_plate_spline',smoothing=.004,neighbors=120)
    return I,D,r,Lr,Lp,La,M,f,f2
def field(f,I,step=6):
    W=I['W'];g=np.arange(0,W+step,step);xx,yy=np.meshgrid(g,g);v=f(np.c_[xx.ravel(),yy.ravel()]/100.).reshape(len(g),len(g),2).astype(np.float32)
    return cv2.resize(v,(W+step,W+step),interpolation=cv2.INTER_CUBIC)[:W,:W]
def bilin(m,q):return cv2.remap(m,q[:,0].astype(np.float32)[:,None],q[:,1].astype(np.float32)[:,None],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)[:,0]
