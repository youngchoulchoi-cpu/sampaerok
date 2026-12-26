# 빠른 확인 그림: 소프트웨어로 면을 칠함(그림+굴곡 없이 법선 조명)
import numpy as np,cv2,sys
from PIL import Image
A=np.asarray(Image.open('hv_a.png')).astype(np.float32)/255
def draw(m,ry=0,rx=0,W=500,H=700,cen=None,ext=None,rz=0):
    from geo import rot
    R=(rot('z',rz)@rot('x',rx)@rot('y',ry))[:3,:3];Z=np.full((H,W),-1e9,np.float32);I=np.full((H,W,3),.27,np.float32);T=np.array([[1,1,1],[.8,.85,.95],[1,.74,.33],[.12,.35,.85],[.2,.25,.4],[.8,.95,.9]])
    al=[(k,q) for k in range(3) for q in m.p[k]];allp=np.vstack([q[0] for _,q in al])@R.T;c=(allp.max(0)+allp.min(0))/2 if cen is None else R@np.array(cen);e=(ext or max((allp[:,0].max()-allp[:,0].min())/W,(allp[:,1].max()-allp[:,1].min())/H)*max(W,H)*1.05)/max(W,H)
    for k,(P,N,U,S,Hh) in al:
        p=(P@R.T-c)/e;p=np.stack([p[:,0]+W/2,H/2-p[:,1],p[:,2]],1).reshape(-1,3,3);n=(N@R.T).reshape(-1,3,3);u=U.reshape(-1,3,2);s=S.reshape(-1,3);h=Hh.reshape(-1,3)
        a=(p[:,1,0]-p[:,0,0])*(p[:,2,1]-p[:,0,1])-(p[:,2,0]-p[:,0,0])*(p[:,1,1]-p[:,0,1])
        for i in np.nonzero(a<-1e-6 if k<2 else np.abs(a)>1e-6)[0]:
            q=p[i];x0,x1=int(max(0,q[:,0].min())),int(min(W-1,q[:,0].max()+1));y0,y1=int(max(0,q[:,1].min())),int(min(H-1,q[:,1].max()+1))
            if x1<x0 or y1<y0:continue
            yy,xx=np.mgrid[y0:y1+1,x0:x1+1]+.5;w1=((xx-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(yy-q[0,1]))/a[i];w2=((q[1,0]-q[0,0])*(yy-q[0,1])-(xx-q[0,0])*(q[1,1]-q[0,1]))/a[i];w0=1-w1-w2;M=(w0>=0)&(w1>=0)&(w2>=0)
            if not M.any():continue
            z=w0*q[0,2]+w1*q[1,2]+w2*q[2,2];sub=Z[y0:y1+1,x0:x1+1];M&=z>sub
            if not M.any():continue
            sub[M]=z[M];w=np.stack([w0[M],w1[M],w2[M]],1);nn=w@n[i];nn/=np.linalg.norm(nn,axis=1,keepdims=True);uv=w@u[i];sh=w@h[i]
            if k==2:col=np.tile([.7,.95,1.],(len(w),1))
            else:
                t=A[np.clip((uv[:,1]*1024).astype(int),0,1023),np.clip((uv[:,0]*2048).astype(int),0,2047)] if k==0 else np.tile([.25,.6,1.],(len(w),1));t=t*T[s[i,0]] if k==0 else t
                r=2*nn[:,2:3]*nn-np.array([0,0,1.]);env=.25+.55*np.clip(r[:,1:2]*.6+.35,0,1)+.9*np.clip(r@np.array([[.45],[.6],[.66]]),0,1)**14+.5*np.clip(r@np.array([[-.8],[.2],[.5]]),0,1)**6;col=t*env*1.25*sh[:,None]
            I[y0:y1+1,x0:x1+1][M]=col
    return (np.clip(I,0,1)**(1/1.5)*255).astype(np.uint8)
