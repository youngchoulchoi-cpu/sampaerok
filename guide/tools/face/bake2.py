# 사진 얼굴 하나를 게임 얼굴로: python3 bake2.py <번호> <f|m> <h_xxx.png> ...
import sys,cv2,numpy as np,json,base64
A=sys.argv[1:];sys.argv=['x'];import bake,lm
from bake import *
GD='/home/claude/art/game/';TW,TH=1024,1296
def uvtri(uv,tri,val,W=TW,H=TH):
    U=np.c_[(uv[:,0]-.755)/.245*W,(uv[:,1]-.355)/.31*H];out=np.zeros((H,W,val.shape[1]),np.float32);ok=np.zeros((H,W),bool)
    for t in tri:
        a,b,c=U[t];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-1;x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+1
        if x1<0 or y1<0 or x0>=W or y0>=H:continue
        x0=max(x0,0);y0=max(y0,0);x1=min(x1,W-1);y1=min(y1,H-1);X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-6:continue
        u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;e=.02;w=(u>=-e)&(v>=-e)&(u+v<=1+e)
        out[y0:y1+1,x0:x1+1][w]=((1-u-v)[...,None]*val[t[0]]+u[...,None]*val[t[1]]+v[...,None]*val[t[2]])[w];ok[y0:y1+1,x0:x1+1]|=w
    return out,ok
def smooth(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def one(n,sx,ph,geo=1.):
    k='n'+sx;p=cv2.imread(ph);I,D,r,Lr,Lp,La,M,f,f2=fit(k,p);dq=field(f2,I)*geo;dt=field(f,I)*geo;W=I['W']
    # 꼭짓점: 화면에서 밀린 만큼 얼굴 앞쪽만 옮김
    S=D['skin'];zf=S['p1'][:,2].max();res={};q0=px(I,S['p1'])
    for m,E in D.items():
        q=px(I,E['p1']);z=E['p1'][:,2];w=smooth(z,zf-.135,zf-.075)if m=='skin'else np.ones(len(z))
        if m=='eye': # 눈알은 눈마다 통째로
            d=np.zeros((len(q),2))
            for s in(-1,1):
                g=E['p1'][:,0]*s>0;c=q[g].mean(0);d[g]=bilin(dq,c[None])[0]
        else:d=bilin(dq,q)*w[:,None]
        dl=np.c_[d[:,0]/I['K'],-d[:,1]/I['K'],np.zeros(len(d))];E['p2']=E['p1']+dl;E['qt']=q+(bilin(dt,q)*w[:,None] if m!='eye' else d);res[m]=E['p2']-E['p0']
    # 피부 그림
    q2=px(I,S['p2']);T=S['p2'][S['i']];nn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);vn=np.zeros_like(S['p2'])
    for j in range(3):np.add.at(vn,S['i'][:,j],nn)
    _,iv=np.unique(np.round(S['p2'],5),axis=0,return_inverse=True);iv=iv.ravel();sv=np.zeros((iv.max()+1,3));np.add.at(sv,iv,vn);vn=sv[iv];vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-9
    V_,ok=uvtri(S['uv'],S['i'],np.c_[S['qt'],vn[:,2],S['p2'][:,2]]);iM=cv2.invertAffineTransform(M);X=V_[...,0]*iM[0,0]+V_[...,1]*iM[0,1]+iM[0,2];Y=V_[...,0]*iM[1,0]+V_[...,1]*iM[1,1]+iM[1,2]
    P=p.astype(np.float32);h=p.shape[0]
    # 조명 덜기: 넓은 밝기 차이만 절반 낮춤
    L=P@np.float32([.11,.59,.30]);ov=np.zeros(L.shape,np.uint8);cv2.fillPoly(ov,[Lp[OV,:2].astype(np.int32)],255);w=(ov>0).astype(np.float32);b=h*.09;LF=cv2.GaussianBlur(L*w,(0,0),b)/(cv2.GaussianBlur(w,(0,0),b)+1e-3);mL=L[ov>0].mean();G=np.where(ov>0,(mL/np.maximum(LF,20))**.55,1.);G=cv2.GaussianBlur(G.astype(np.float32),(0,0),h*.02);P=P*G[...,None]
    tx=cv2.remap(P,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255)
    # 얼굴 안쪽만 부드럽게 섞음. 이마는 머리 선 아래까지
    c=Lp[OV,:2].mean(0);po=c+(Lp[OV,:2]-c)*np.float32([.965,.95]);mk=np.zeros(L.shape,np.uint8);cv2.fillPoly(mk,[po.astype(np.int32)],255);di=cv2.distanceTransform(mk,cv2.DIST_L2,5);mm=smooth(di,0,h*.055).astype(np.float32);mw=cv2.remap(mm,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR,borderValue=0)*smooth(V_[...,2],.12,.42)*ok
    B0=cv2.imread(f'{GD}fs_{sx}0.jpg').astype(np.float32);body=np.median(B0[60:200,960:1010].reshape(-1,3),0) # 목 쪽 살색
    if sx=='m':body=np.median(B0[60:200,960:1010].reshape(-1,3),0)
    ck=tx[mw>.9];ts=np.median(ck,0);print(n,'살색',ts.round(),'몸',body.round(),'넓이',(mw>.5).mean().round(3))
    tx2=tx*(body/ts)
    # 바탕: 얼굴 둘레의 색을 몸 살색으로 맞춤
    face=np.zeros((TH,TW),np.uint8);face[ok&(V_[...,2]>-.2)&(V_[...,3]>zf-.16)]=255;bl=cv2.GaussianBlur(B0,(0,0),40);fw=cv2.GaussianBlur(face.astype(np.float32)/255,(0,0),30)[...,None];hair=smooth(np.linalg.norm(bl-np.median(B0[620:680,120:200].reshape(-1,3),0),axis=2),20,70)[...,None]
    B=B0*(1-fw)+(B0*(body/np.maximum(bl,30))*.6+body*.4)*fw
    out=(B*(1-mw[...,None])+tx2*mw[...,None]).clip(0,255).astype(np.uint8);cv2.imwrite(f'{GD}fs_{sx}p{n}.jpg',out,[1,90])
    # 확인용: 화면 위치로 되돌려 그림
    return res,out
def save(sx,new):
    fn=f'{GD}face_{sx}.json';J=json.load(open(fn))
    for n,res in new.items():
        nm=f'p{n}'
        if nm not in J['k']:
            J['k'].append(nm)
            for m in J['p']:J['p'][m].append(None)
        i=J['k'].index(nm)
        for m in J['p']:
            a=res[m].ravel() if m in res else np.zeros(3);s=max(np.abs(a).max()/127,1e-8);J['p'][m][i]=[float(f'{s:.4g}'),base64.b64encode(np.round(a/s).astype(np.int8).tobytes()).decode()]
    for m in J['p']:
        for i,x in enumerate(J['p'][m]):
            if x is None:J['p'][m][i]=J['p'][m][0]
    json.dump(J,open(fn,'w'),separators=(',',':'))
if __name__=='__main__':
    N={}
    for a in A:
        n,sx,ph=a.split(':');r,o=one(n,sx,ph);N.setdefault(sx,{})[n]=r;cv2.imwrite(f'/tmp/lgw/bk_{sx}{n}.jpg',cv2.rotate(o,cv2.ROTATE_90_CLOCKWISE))
    for sx in N:save(sx,N[sx])
