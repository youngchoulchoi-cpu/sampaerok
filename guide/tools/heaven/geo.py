import numpy as np,math
from numba import njit,prange
from skimage.measure import marching_cubes
import pyfqmr
# 그림 자리(픽셀): x0,y0,x1,y1
TL=dict(bD=(0,0,2048,170),bP=(0,170,2048,340),bS=(0,340,2048,510),gold=(0,512,512,1024),scale=(512,512,1024,1024),pol=(1024,512,1280,768),steel=(1024,768,1280,1024),lac=(1280,512,1536,768),fea=(1280,768,1536,1024),wrap=(1536,512,1792,1024),jade=(1792,512,2048,768),band=(1792,770,2048,896))
AS_,ST,GO,EN,LA,JA=0,1,2,3,4,5
V=lambda *a:np.array(a,float)
def uvt(t,u,v,p=1.5):
    x0,y0,x1,y1=TL[t];return np.stack([(x0+p+np.clip(u,0,1)*(x1-x0-2*p))/2048,(y0+p+np.clip(v,0,1)*(y1-y0-2*p))/1024],-1)
@njit(cache=True)
def _nor(P,F,W,nw,cr):
    nf=len(F);fn=np.zeros((nf,3));cnt=np.zeros(nw+1,np.int64)
    for i in range(nf):
        a=P[F[i,1]]-P[F[i,0]];b=P[F[i,2]]-P[F[i,0]];fn[i,0]=a[1]*b[2]-a[2]*b[1];fn[i,1]=a[2]*b[0]-a[0]*b[2];fn[i,2]=a[0]*b[1]-a[1]*b[0]
        for k in range(3):cnt[W[F[i,k]]+1]+=1
    st=np.cumsum(cnt);pos=st.copy();adj=np.zeros(nf*3,np.int64)
    for i in range(nf):
        for k in range(3):w=W[F[i,k]];adj[pos[w]]=i;pos[w]+=1
    out=np.zeros((nf,3,3))
    for i in range(nf):
        li=math.sqrt((fn[i]**2).sum())+1e-20
        for k in range(3):
            w=W[F[i,k]];s=np.zeros(3)
            for q in range(st[w],st[w+1]):
                j=adj[q];lj=math.sqrt((fn[j]**2).sum())+1e-20
                if (fn[i]*fn[j]).sum()/(li*lj)>cr:s+=fn[j]
            l=math.sqrt((s**2).sum())
            out[i,k]=s/l if l>0 else fn[i]/li
    return out
class Mesh:
    def __init__(s):s.p=[[],[],[]]
    def add(s,P,F,UV=None,sl=GO,part=0,crease=50,sh=1.,M=None,vol=True,N=None):
        P=np.asarray(P,float);F=np.asarray(F,np.int64)
        if M is not None:P=P@M[:3,:3].T+M[:3,3]
        a,b,c=P[F[:,0]],P[F[:,1]],P[F[:,2]];ok=np.linalg.norm(np.cross(b-a,c-a),axis=1)>1e-13;F=F[ok];a,b,c=a[ok],b[ok],c[ok]
        if vol and (a*np.cross(b,c)).sum()<0 if not vol=='c' else False:F=F[:,::-1].copy()
        if vol and vol!='c':
            m=P.mean(0);a,b,c=P[F[:,0]]-m,P[F[:,1]]-m,P[F[:,2]]-m
            if (a*np.cross(b,c)).sum()<0:F=F[:,::-1].copy()
        if UV is None:UV=np.zeros((len(P),2))
        _,W=np.unique(np.round(P,6),axis=0,return_inverse=True);W=W.reshape(-1).astype(np.int64);n=_nor(P,F,W,int(W.max())+1,math.cos(math.radians(crease)))
        sh=np.broadcast_to(np.asarray(sh,float),(len(P),));sl=np.broadcast_to(np.asarray(sl),(len(P),))
        s.p[part].append((P[F].reshape(-1,3),n.reshape(-1,3),UV[F].reshape(-1,2),sl[F].reshape(-1),sh[F].reshape(-1)))
    def merge(s,o,M):
        R=M[:3,:3];fl=np.linalg.det(R)<0
        for k in range(3):
            for P,N,U,S,H in o.p[k]:
                P=P@R.T+M[:3,3];Q=np.linalg.inv(R).T;N=N@Q.T;N=N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12);t=(P,N,U,S,H)
                if fl:i=np.arange(len(P)).reshape(-1,3)[:,::-1].reshape(-1);t=tuple(q[i] for q in t)
                s.p[k].append(t)
    def tris(s):return [sum(len(q[0]) for q in k)//3 for k in s.p]
def rot(ax,a):
    c,s=math.cos(a),math.sin(a);M=np.eye(4);i,j={'x':(1,2),'y':(2,0),'z':(0,1)}[ax];M[i,i]=c;M[j,j]=c;M[i,j]=-s;M[j,i]=s;return M
def tr(x,y,z):M=np.eye(4);M[:3,3]=(x,y,z);return M
def sc(x,y=None,z=None):y=x if y is None else y;z=x if z is None else z;return np.diag([x,y,z,1.])
def basis(o,x,y,z):M=np.eye(4);M[:3,0]=x;M[:3,1]=y;M[:3,2]=z;M[:3,3]=o;return M
def spline(p,n):
    p=np.asarray(p,float);m=len(p);P=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1)**.5)];t=np.linspace(0,d[-1],n);o=[]
    D=np.r_[-(d[1]),d,2*d[-1]-d[-2]]
    for q in t:
        i=min(max(np.searchsorted(d,q,side='right')-1,0),m-2)+1;t0,t1,t2,t3=D[i-1],D[i],D[i+1],D[i+2];a,b,c,e=P[i-1],P[i],P[i+1],P[i+2]
        A1=(t1-q)/(t1-t0)*a+(q-t0)/(t1-t0)*b;A2=(t2-q)/(t2-t1)*b+(q-t1)/(t2-t1)*c;A3=(t3-q)/(t3-t2)*c+(q-t2)/(t3-t2)*e;B1=(t2-q)/(t2-t0)*A1+(q-t0)/(t2-t0)*A2;B2=(t3-q)/(t3-t1)*A2+(q-t1)/(t3-t1)*A3;o.append((t2-q)/(t2-t1)*B1+(q-t1)/(t2-t1)*B2)
    return np.array(o)
def frames(C,ref):
    T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);X=[];r=np.asarray(ref,float)
    for t in T:
        r=r-t*(r@t);r/=np.linalg.norm(r)+1e-12;X.append(r.copy())
    X=np.array(X);return T,X,np.cross(T,X)
# 굵기 a(폭 방향 X), b(두께)로 훑기. 그림은 seg 조각마다 한 번
def sweep(m,C,a,b,tile='pol',sl=GO,k=10,ref=(1,0,0),seg=.1,shape=None,crease=60,part=0,sh=1.,cap=True,urep=1):
    C=np.asarray(C,float);n=len(C);T,X,Y=frames(C,ref);t=np.linspace(0,1,n);a=np.array([a(q) for q in t]) if callable(a) else np.full(n,a);b=np.array([b(q) for q in t]) if callable(b) else np.full(n,b)
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];ns=max(1,int(round(L[-1]/seg)));sl_=L[-1]/ns+1e-12
    an=np.linspace(0,2*np.pi,k+1);sx,sy=(np.cos(an),np.sin(an)) if shape is None else shape(an)
    R=C[:,None]+X[:,None]*(a[:,None]*sx)[...,None]+Y[:,None]*(b[:,None]*sy)[...,None]
    P=[];U=[];F=[];S=[];o=0;uu=np.linspace(0,1,k+1)
    for i in range(n-1):
        j0=min(int((L[i]+1e-9)/sl_),ns-1);v0=(L[i]-j0*sl_)/sl_;v1=(L[i+1]-j0*sl_)/sl_
        P+=[R[i],R[i+1]];U+=[uvt(tile,uu,np.full(k+1,v0)),uvt(tile,uu,np.full(k+1,min(v1,1)))]
        for q in range(k):F+=[(o+q,o+k+1+q,o+q+1),(o+q+1,o+k+1+q,o+k+2+q)]
        o+=2*k+2
    if cap:
        for i in(0,n-1):
            if max(a[i],b[i])<8e-4:continue
            P+=[R[i],C[i][None]];U+=[uvt('pol',.5+.4*np.cos(an),.5+.4*np.sin(an)),uvt('pol',V(.5),V(.5))];F+=[(o+q,o+q+1,o+k+1) if i else (o+q+1,o+q,o+k+1) for q in range(k)];o+=k+2
    m.add(np.vstack(P),F,np.vstack(U),sl,part,crease,sh)
def horn(m,p,r0,r1=.0006,n=14,fl=1.,tile='pol',sl=GO,k=8,ref=(1,0,0),ring=0,pw=.85,**z):
    C=spline(p,n);f=lambda t:(r0+(r1-r0)*t**pw)*(1+ring*(.5+.5*math.sin(t*ring*260 if ring else 0)))
    sweep(m,C,lambda t:f(t)*fl,f,tile,sl,k,ref,**z)
def lathe(m,pr,k=24,tile='pol',sl=GO,M=None,crease=35,ell=(1,1),rep=1,part=0):
    pr=np.asarray(pr,float);an=np.linspace(0,2*np.pi,k+1);P=[];U=[];F=[];o=0;L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pr,axis=0),axis=1))];L/=L[-1]
    for i in range(len(pr)-1):
        for q in range(k):
            P+=[(pr[i+e][0]*math.sin(an[q+f])*ell[0],pr[i+e][1],pr[i+e][0]*math.cos(an[q+f])*ell[1]) for e,f in((0,0),(0,1),(1,0),(1,1))]
            kk=k//rep;u0=(q%kk)/kk;u1=u0+1/kk;U+=[uvt(tile,V(u0,u1,u0,u1),V(L[i],L[i],L[i+1],L[i+1]))];F+=[(o,o+1,o+2),(o+1,o+3,o+2)];o+=4
    m.add(P,F,np.vstack(U),sl,part,crease,1.,M,vol=True)
def ring(m,r,w,h,tile='band',sl=GO,M=None,k=32,rep=4,ell=(1,1)): # 네모 단면 띠. 축은 y
    pr=[(r-w,-h),(r-w*.1,-h),(r,-h*.86),(r,h*.86),(r-w*.1,h),(r-w,h),(r-w,-h)];an=np.linspace(0,2*np.pi,k+1);P=[];U=[];F=[];o=0
    for i in range(6):
        big=i==2;kk=max(1,k//rep)
        for q in range(k):
            P+=[(pr[i+e][0]*math.sin(an[q+f])*ell[0],pr[i+e][1],pr[i+e][0]*math.cos(an[q+f])*ell[1]) for e,f in((0,0),(0,1),(1,0),(1,1))];u0=(q%kk)/kk;u1=u0+1/kk
            U+=[uvt(tile if big else 'pol',V(u0,u1,u0,u1),V(0,0,1,1) if big else V(.3,.3,.5,.5))];F+=[(o,o+1,o+2),(o+1,o+3,o+2)];o+=4
    m.add(P,F,np.vstack(U),sl,0,35,1.,M,vol=True)
# 깃 한 장: 뿌리 o, 끝으로 d, 앞면 n. 활처럼 휘고 가운데가 도톰
def feather(m,o,d,n,L,w,curl=.18,side=0.,sl=GO,tip=EN,seg=9,th=.0016,tile='fea',tk=.62):
    d=np.asarray(d,float);d/=np.linalg.norm(d);n=np.asarray(n,float);n=n-d*(n@d);n/=np.linalg.norm(n);x=np.cross(d,n);o=np.asarray(o,float);P=[];U=[];S=[];F=[];H=[]
    for i in range(seg+1):
        t=i/seg;c=o+d*L*t*(1-.10*t)+n*(L*curl*(t*t-.25*t))+x*(side*L*t*t);ww=w*(.30+.95*math.sin(math.pi*min(1,.12+t*.88))**.62)*(1-t**5) if t<1 else .0002;h=th*(1-.75*t)
        for f in(1,-1):
            for u,b in((-1,-.10),(-.5,.25),(0,1.15),(.5,.25),(1,-.10)):
                P.append(c+x*ww*u+n*(h*(b if f>0 else -.5 if abs(u)<1 else b)-abs(u)**2*w*.20));U.append((.5+.5*u,t));S.append(tip if t>tk else sl);H.append(.80+.20*min(1,t*2.2))
    for i in range(seg):
        for f in(0,1):
            for q in range(4):
                a=i*10+f*5+q;b=a+10;F+=[(a,b,a+1),(a+1,b,b+1)] if f==0 else [(a,a+1,b),(a+1,b+1,b)]
    U=np.array(U);m.add(P,F,uvt(tile,U[:,0],U[:,1]),S,0,40,H,vol=True)
def gemcut(m,o,r,ax=(1,0,0),el=1.,k=10,part=1,dp=.75): # 깎은 보석(양면)
    ax=np.asarray(ax,float);ax/=np.linalg.norm(ax);u=np.cross(ax,(0,1,0) if abs(ax[1])<.9 else (0,0,1));u/=np.linalg.norm(u);v=np.cross(ax,u);v2=v
    if abs(ax[1])<.9:v=V(0,1,0)-ax*ax[1];v/=np.linalg.norm(v);u=np.cross(v,ax)
    R=[(0,dp*.62,0),(.55,dp*.62,0),(.86,dp*.32,.5),(1,0,0),(.86,-dp*.32,.5),(.55,-dp*.62,0),(0,-dp*.62,0)];P=[];F=[]
    for rr,h,of in R:
        for q in range(k):a=(q+of)*2*math.pi/k;P.append(np.asarray(o)+u*r*rr*math.cos(a)+v*r*el*rr*math.sin(a)+ax*r*h)
    for i in range(len(R)-1):
        for q in range(k):a,b=i*k+q,i*k+(q+1)%k;F+=[(a,b,a+k),(b,b+k,a+k)]
    m.add(P,F,None,GO,part,8,1.)
def ball(m,o,r,k=20,part=1,sl=JA,tile='jade'):
    P=[];U=[];F=[]
    for i in range(k//2+1):
        for j in range(k+1):a=i*math.pi/(k//2);b=j*2*math.pi/k;P.append(np.asarray(o)+r*V(math.sin(a)*math.cos(b),math.cos(a),math.sin(a)*math.sin(b)));U.append((j/k,i/(k//2)))
    for i in range(k//2):
        for j in range(k):q=i*(k+1)+j;F+=[(q,q+1,q+k+1),(q+1,q+k+2,q+k+1)]
    U=np.array(U);m.add(P,F,uvt(tile,U[:,0],U[:,1]),sl,part,80,1.)
# ── 덩어리 조각(거리장)
@njit(cache=True)
def sm(a,b,k):
    h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25
@njit(cache=True)
def cap(x,y,z,A):
    bx,by,bz=A[3]-A[0],A[4]-A[1],A[5]-A[2];px,py,pz=x-A[0],y-A[1],z-A[2];t=(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz+1e-12);t=min(1.,max(0.,t));return math.sqrt((px-bx*t)**2+(py-by*t)**2+((pz-bz*t))**2)-(A[6]+(A[7]-A[6])*t)
@njit(cache=True)
def ell(x,y,z,A):
    k0=math.sqrt(((x-A[0])/A[3])**2+((y-A[1])/A[4])**2+((z-A[2])/A[5])**2);k1=math.sqrt(((x-A[0])/A[3]**2)**2+((y-A[1])/A[4]**2)**2+((z-A[2])/A[5]**2)**2)+1e-9;return k0*(k0-1)/k1
@njit(parallel=True,cache=True)
def field(X,Y,Z,CP,EL,kc,ke,SC,ks,hard):
    o=np.empty((len(X),len(Y),len(Z)),np.float32)
    for i in prange(len(X)):
        for j in range(len(Y)):
            for k in range(len(Z)):
                x,y,z=X[i],Y[j],abs(Z[k]);d=9.
                for q in range(len(EL)):d=sm(d,ell(x,y,z,EL[q]),ke[q])
                for q in range(len(CP)):d=sm(d,cap(x,y,z,CP[q]),kc[q])
                for q in range(len(SC)):d=-sm(-d,cap(x,y,z,SC[q]),ks[q])
                for q in range(len(hard)):d=min(d,cap(x,y,z,hard[q]))
                o[i,j,k]=d
    return o
def sculpt(m,lo,hi,st,CP,EL,SC,hard,tri,uvs,sl=GO,crease=70):
    G=[np.arange(lo[i],hi[i]+st,st) for i in range(3)];cp=np.array([c[:8] for c in CP],float);kc=np.array([c[8] for c in CP]);el=np.array([c[:6] for c in EL],float);ke=np.array([c[6] for c in EL]);sc_=np.array([c[:8] for c in SC],float);ks=np.array([c[8] for c in SC]);hd=np.array(hard,float)
    f=field(*G,cp,el,kc,ke,sc_,ks,hd);P,F,_,_=marching_cubes(f,0.,spacing=(st,)*3);P+=np.array(lo);S=pyfqmr.Simplify();S.setMesh(P,F);S.simplify_mesh(target_count=tri,aggressiveness=5,preserve_border=True,verbose=False);P,F,_=S.getMesh()
    # 면마다 가장 바라보는 쪽으로 그림을 폄
    a,b,c=P[F[:,0]],P[F[:,1]],P[F[:,2]];n=np.abs(np.cross(b-a,c-a));ax=n.argmax(1);Q=P[F].reshape(-1,3);ax=np.repeat(ax,3);u=np.where(ax==0,Q[:,2],Q[:,0]);v=np.where(ax==1,Q[:,2],Q[:,1]);UV=uvs(u,v,Q);m.add(Q,np.arange(len(Q)).reshape(-1,3),UV,sl,0,crease,1.,vol=False)
# ── 어둡게 앉는 그늘(틈·겹친 자리)
def shade(m,vx=.0035):
    from scipy.ndimage import gaussian_filter,map_coordinates
    T=np.vstack([q[0] for k in m.p[:2] for q in k]).reshape(-1,3,3);lo=T.reshape(-1,3).min(0)-.05;hi=T.reshape(-1,3).max(0)+.05;n=np.ceil((hi-lo)/vx).astype(int);g=np.zeros(n,np.float32);A=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)/2;k=np.maximum(1,(A/vx**2*2.5)).astype(int);i=np.repeat(np.arange(len(T)),k);r=np.random.default_rng(1).random((len(i),2));f=r.sum(1)>1;r[f]=1-r[f];p=T[i,0]+(T[i,1]-T[i,0])*r[:,:1]+(T[i,2]-T[i,0])*r[:,1:];q=((p-lo)/vx).astype(int);g[tuple(q.T)]=1
    B=[(gaussian_filter(g,s),s*vx*1.5,w) for s,w in((1.3,1.0),(2.8,1.5))]
    for kk in range(1):
        for z,(P,N,U,S,H) in enumerate(m.p[kk]):
            o=np.zeros(len(P))
            for b,d,w in B:o+=w*map_coordinates(b,((P+N*d-lo)/vx-.5).T,order=1)
            m.p[kk][z]=(P,N,U,S,np.clip(H*np.clip(1.15-1.9*np.clip(o-.10,0,1),.20,1),0,1))
# ── 저장: wpr.js와 같은 꼴
def pack(items,fn,S3=1.35/32767):
    import json,base64,struct
    buf=bytearray();h={}
    def al(b):
        buf.extend(b);buf.extend(b'\0'*((4-len(b)%4)%4))
    for nm,m in items.items():
        h[nm]=[]
        for k in m.p:
            if not k:h[nm].append([0,0,0]);continue
            P,N,U,S,H=[np.concatenate([q[i] for q in k]) for i in range(5)];pq=np.clip(np.round(P/S3),-32767,32767).astype('<i2');nq=np.round(N*127).astype(np.int8);uq=np.round(np.clip(U,0,1)*65535).astype('<u2');sq=np.stack([S.astype(np.uint8),np.round(H*255).astype(np.uint8)],-1)
            key=np.concatenate([pq.view(np.uint8).reshape(len(P),-1),nq.view(np.uint8).reshape(len(P),-1),uq.view(np.uint8).reshape(len(P),-1),sq],1);_,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1)
            # 삼각형이 처음 쓰는 순서로 다시 줄 세움
            F=inv.reshape(-1,3);F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])];fl=F.reshape(-1);_,fi=np.unique(fl,return_index=True);od=fl[np.sort(fi)];re=np.zeros(len(ix),np.int64);re[od]=np.arange(len(od));F=re[F];ix=ix[od];assert len(ix)<65536,(nm,len(ix))
            h[nm].append([len(ix),F.size,len(buf)]);al(pq[ix].tobytes());al(uq[ix].tobytes());al(F.astype('<u2').tobytes());al(nq[ix].tobytes());al(sq[ix].tobytes())
    j=json.dumps(h,separators=(',',':')).encode();j+=b' '*((4-(len(j))%4)%4);b=struct.pack('<I',len(j))+j+bytes(buf);open(fn,'w').write(json.dumps({'b':base64.b64encode(b).decode()}));print(fn,len(b)//1024,'KB',{k:[(v[0],v[1]//3) for v in q] for k,q in h.items()})
