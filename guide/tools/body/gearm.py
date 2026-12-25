import bpy, numpy as np, pickle, json, struct
from scipy.spatial import cKDTree
B=pickle.load(open('body.pkl','rb'));B['m']=pickle.load(open('body_m2.pkl','rb'))['m'];B['f']=pickle.load(open('body_f2.pkl','rb'))['f'];HX='/home/claude/ext/hz_import_environment/data/input/equipment/';MHD='/home/claude/ext/mh/makehuman/data/'
PI=np.pi;V=lambda *a:np.array(a,float)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
TILE=dict(skin=1,hair=1,eye=1,brow=1,cloth=.5,silk=.5,leather=.5,fur=.3,lam=.2,scale=.2,brig=.24,lace=.2,steel=.5,gold=.4,mask=.5)
class Kit:
    def __init__(s,b,sex):
        s.b=b;s.sex=sex;s.v=b['v'];s.W=b['W'];s.n=list(b['names']);s.ix={n:i for i,n in enumerate(s.n)};s.H=b['H'];s.P=[]
        s.body=sorted({i for q in b['G']['body'] for i,_ in q});bv=s.v[s.body];s.bv=bv;s.bw=s.W[s.body];s.tree=cKDTree(bv)
        arm=sum(s.bw[:,s.ix[f'DEF-{p}.{S}']] for p in('upper_arm','forearm','hand') for S in 'LR');fing=np.array([('f_' in n or 'thumb' in n) for n in s.n]);arm=arm+s.bw[:,fing].sum(1);s.armw=arm
        s.tor=bv[(arm<.35)&(s.bw[:,s.ix['DEF-head']]<.5)&(bv[:,1]>s.H['DEF-thigh.L'][1]-.12)];s.head=bv[s.bw[:,s.ix['DEF-head']]>.6]
        s.shY=s.H['DEF-upper_arm.L'][1];s.waist=s.H['DEF-spine.001'][1]+.0;s.hip=s.H['DEF-hips'][1];s.k=s.v[s.body][:,1].max()/1.81
    def joint(s,n,par,pos): s.n.append(n);s.ix[n]=len(s.n)-1;s.H[n]=pos;s.W=np.pad(s.W,((0,0),(0,1)));s.bw=np.pad(s.bw,((0,0),(0,1)));s.b['U'].append(dict(name=n,parent=par,R=np.eye(3),t=pos,q=None))
    # 신체 단면 반경
    def rad(s,pts,y,th,cx=0,cz=0,h=.022):
        q=pts[np.abs(pts[:,1]-y)<h];
        if len(q)<6: q=pts[np.argsort(np.abs(pts[:,1]-y))[:24]]
        d=np.stack([np.sin(th),np.cos(th)],1);p=q[:,[0,2]]-[cx,cz];sup=(p@d.T).max(0)
        # 지지함수 → 볼록 윤곽의 반경
        r=np.full(len(th),9.);D=th[:,None]-th[None];c=np.cos(D);
        r=np.where(c>.15,sup[None]/np.maximum(c,.15),9).min(1)
        if pts is s.tor and y>s.shY-.01:
            nr=.066 if s.sex=='m' else .054;t=np.clip((y-s.shY+.01)/(.07*s.k+.01),0,1);r=np.minimum(r,nr+.15*(1-t)**1.15)
        return r
    def wn(s,p,k=6,noarm=False):
        d,i=s.tree.query(p,k=k);w=1/(d+.004);w/=w.sum(1,keepdims=True);W=(s.bw[i]*w[...,None]).sum(1)
        if noarm:
            for S in 'LR':
                for q in('upper_arm','forearm','hand'):W[:,s.ix[f'DEF-{q}.{S}']]*=.12
            W/=W.sum(1,keepdims=True)
        return W
    def w1(s,p,**kw):
        W=np.zeros((len(p),len(s.n)))
        for k,x in kw.items(): W[:,s.ix[{'sp3':'DEF-spine.003','sp2':'DEF-spine.002','sp1':'DEF-spine.001','hips':'DEF-hips','head':'DEF-head','neck':'DEF-neck','uaL':'DEF-upper_arm.L','uaR':'DEF-upper_arm.R','shL':'DEF-shoulder.L','shR':'DEF-shoulder.R','faL':'DEF-forearm.L','faR':'DEF-forearm.R','tL':'DEF-thigh.L','tR':'DEF-thigh.R','sL':'DEF-shin.L','sR':'DEF-shin.R','ftL':'DEF-foot.L','ftR':'DEF-foot.R','hdL':'DEF-hand.L','hdR':'DEF-hand.R','toL':'DEF-toe.L','toR':'DEF-toe.R','c1':'cape1','c2':'cape2','c3':'cape3'}[k]]]=x
        return W/W.sum(1,keepdims=True)
    def add(s,part,mat,p,f,uv,w,col=None,ctr=None):
        p=np.asarray(p,float);f=np.asarray(f,int)
        if ctr is not None:
            nr=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);
            if (nr*(p[f].mean(1)-ctr[f].mean(1))).sum()<0:f=f[:,::-1]
        uv=np.asarray(uv,float)/TILE[mat];s.P.append(dict(part=part,mat=mat,p=p,f=np.asarray(f,int),uv=uv,w=w,col=col))
    def grid(s,fn,nu,nv,closed=False,flip=False):
        U=np.linspace(0,1,nu+1);Vv=np.linspace(0,1,nv+1);p=np.array([[fn(u,v) for u in U] for v in Vv]).reshape(-1,3);f=[]
        for j in range(nv):
            for i in range(nu):
                a=j*(nu+1)+i;f+=[(a,a+1,a+nu+2),(a,a+nu+2,a+nu+1)]
        f=np.array(f);f=f[:,::-1] if flip else f
        g=p.reshape(nv+1,nu+1,3);du=np.cumsum(np.r_[0,np.linalg.norm(np.diff(g[nv//2],axis=0),axis=1)]);dv=np.cumsum(np.r_[0,np.linalg.norm(np.diff(g.mean(1),axis=0),axis=1)]);uv=np.array([[a,b] for b in dv for a in du]);return p,f,uv
    # 신체에 맞춘 둘레면: rows=[(y,offset,확대x,확대z)]
    def wrap(s,part,mat,rows,pts=None,cx=0,cz=None,n=56,a0=0,a1=2*PI,wf=None,mod=None,rim=True,sub=1):
        pts=s.tor if pts is None else pts;th=np.linspace(a0,a1,n+1)+PI;R=[];Y=[]
        rows=[np.array((list(r)+[1,1])[:4],float) for r in rows]
        q=[]
        for a,b in zip(rows[:-1],rows[1:]):
            for k in range(sub):q.append(a+(b-a)*k/sub)
        q.append(rows[-1]);p=[]
        for j,(y,o,sx,sz) in enumerate(q):
            zc=cz if cz is not None else pts[np.abs(pts[:,1]-y)<.04][:,2].mean() if (np.abs(pts[:,1]-y)<.04).any() else 0
            r=s.rad(pts,y,th,cx,zc)+o
            if mod is not None:r=r+mod(th-PI,y,j/(len(q)-1))
            p.append(np.stack([cx+r*np.sin(th)*sx,np.full(n+1,y),zc+r*np.cos(th)*sz],1))
        if rim:
            for e,z in((0,1),(-1,-2)):
                c=p[e];cc=c.mean(0);d=c-cc;L=np.linalg.norm(d,axis=1,keepdims=True);inn=cc+d*(1-.012/np.maximum(L,.03));inn[:,1]+=(p[z][0,1]-c[0,1])*0.15
                if e==0:p=[inn]+p
                else:p=p+[inn]
        g=np.array(p);nv=len(g)-1;P=g.reshape(-1,3);f=[]
        up=g[-1][0,1]>g[0][0,1]
        for j in range(nv):
            for i in range(n):
                a=j*(n+1)+i;f+=[(a,a+1,a+n+2),(a,a+n+2,a+n+1)]
        f=np.array(f);f=f if up else f[:,::-1]
        m=g[len(g)//2];du=np.cumsum(np.r_[0,np.linalg.norm(np.diff(m,axis=0),axis=1)]);
        if a1-a0>6.28:du*=max(1,round(du[-1]/TILE[mat]))*TILE[mat]/du[-1]
        dv=np.cumsum(np.r_[0,np.linalg.norm(np.diff(g,axis=0),axis=2).mean(1)]);uv=np.array([[a,b] for b in dv for a in du])
        s.add(part,mat,P,f,uv,(wf or (lambda P:s.wn(P,noarm=True)))(P));return g
    # 팔다리 통
    def limb(s,part,mat,bone,to,rows,n=26,wf=None,ang=None,mod=None):
        a,b=s.H[bone],s.H[to];ax=(b-a);L=np.linalg.norm(ax);ax/=L;up=V(0,1,0) if abs(ax[1])<.7 else V(0,0,1);up=up-ax*(up@ax);up/=np.linalg.norm(up);sd=np.cross(up,ax)
        S=bone[-1];keys=[bone,to]+([f'DEF-shoulder.{S}'] if 'arm' in bone else []);m=(s.bw[:,[s.ix[k] for k in keys]].sum(1)>.4);m&=(s.bv[:,0]>0) if S=='L' else (s.bv[:,0]<0);q=s.bv[m]-a;t=q@ax;qu,qs=q@up,q@sd
        th=np.linspace(0,2*PI,n+1) if ang is None else np.linspace(ang[0],ang[1],n+1);P=[]
        for j,r in enumerate(rows):
            tt,o=r[0]*L,r[1];k=np.abs(t-tt)<.025
            if k.sum()<8:k=np.argsort(np.abs(t-tt))[:16]
            cu,cs=(np.percentile(qu[k],[3,97]).mean(),np.percentile(qs[k],[3,97]).mean());pp=np.stack([qu[k]-cu,qs[k]-cs],1);d=np.stack([np.cos(th),np.sin(th)],1);sp=np.clip((pp@d.T).max(0),0,.13);rr=sp+o
            if mod is not None: rr=rr+mod(th,r[0])
            P.append(a+ax*tt+np.outer(cu+rr*np.cos(th),up)+np.outer(cs+rr*np.sin(th),sd))
        if ang is None:
            for e,z in((0,1),(-1,-2)):
                c=P[e];cc=c.mean(0);inn=cc+(c-cc)*.86+(P[z]-c)*.1
                P=[inn]+P if e==0 else P+[inn]
        g=np.array(P);f=[]
        for j in range(len(g)-1):
            for i in range(n):
                x=j*(n+1)+i;f+=[(x,x+n+2,x+1),(x,x+n+1,x+n+2)]
        m=g[len(g)//2];du=np.cumsum(np.r_[0,np.linalg.norm(np.diff(m,axis=0),axis=1)]);dv=np.cumsum(np.r_[0,np.linalg.norm(np.diff(g,axis=0),axis=2).mean(1)])
        if ang is None:du*=max(1,round(du[-1]/TILE[mat]))*TILE[mat]/du[-1]
        f=np.array(f)
        # 바깥을 향하도록 면 방향 보정
        PP=g.reshape(-1,3);tri=PP[f[len(f)//2]];nr=np.cross(tri[1]-tri[0],tri[2]-tri[0]);ce=tri.mean(0)-(a+ax*((tri.mean(0)-a)@ax))
        if nr@ce<0:f=f[:,::-1]
        s.add(part,mat,PP,f,np.array([[x,y] for y in dv for x in du]),(wf or s.wn)(PP))
    # 두께가 있는 굽은 판
    def panel(s,part,mat,fn,nu,nv,w,th=.006,flip=False,trim=None,tr=.006):
        p,f,uv=s.grid(fn,nu,nv,flip=flip);n=np.zeros_like(p)
        for a,b,c in f:
            q=np.cross(p[b]-p[a],p[c]-p[a]);n[a]+=q;n[b]+=q;n[c]+=q
        n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;q=p-n*th;N=len(p);E=[i for i in range(nu)]+[nu+j*(nu+1) for j in range(nv)]+[N-1-i for i in range(nu)]+[(nv-j)*(nu+1) for j in range(nv)];ff=[]
        for i in range(len(E)):
            a,b=E[i],E[(i+1)%len(E)];ff+=[(a,a+N,b),(b,a+N,b+N)]
        s.add(part,mat,np.r_[p,q],np.r_[f,f[:,::-1]+N,np.array(ff)[:, ::(-1 if flip else 1)]],np.r_[uv,uv],w(np.r_[p,q]))
        if trim: s.tube(part,trim,np.array([p[i] for i in E]+[p[E[0]]]),tr,w,closed=True)
        return p.reshape(nv+1,nu+1,3)
    def tube(s,part,mat,path,r,w,n=7,closed=False,flat=1):
        path=np.asarray(path,float);m=len(path);r=np.broadcast_to(r,(m,));T=np.gradient(path,axis=0)
        if closed:T[0]=T[-1]=path[1]-path[-2]
        T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;u=V(.13,.95,.28);P=[]
        for i in range(m):
            u=u-T[i]*(u@T[i]);u/=np.linalg.norm(u)+1e-9;v=np.cross(T[i],u);a=np.linspace(0,2*PI,n+1);P.append(path[i]+r[i]*(np.outer(np.cos(a),u)*flat+np.outer(np.sin(a),v)))
        g=np.array(P);f=[]
        for j in range(m-1):
            for i in range(n):
                x=j*(n+1)+i;f+=[(x,x+1,x+n+2),(x,x+n+2,x+n+1)]
        L=np.cumsum(np.r_[0,np.linalg.norm(np.diff(path,axis=0),axis=1)]);s.add(part,mat,g.reshape(-1,3),f,np.array([[a/n*.06,b] for b in L for a in range(n+1)]),w(g.reshape(-1,3)),ctr=np.repeat(path,n+1,0))
    def lathe(s,part,mat,prof,o,ax,w,n=24,sx=1):
        o=np.array(o,float);ax=np.array(ax,float);ax/=np.linalg.norm(ax);u=V(0,1,0) if abs(ax[1])<.9 else V(0,0,1);u=u-ax*(u@ax);u/=np.linalg.norm(u);v=np.cross(ax,u);a=np.linspace(0,2*PI,n+1);P=[o+ax*h+r*(np.outer(np.cos(a),u)+np.outer(np.sin(a),v)*sx) for r,h in prof];g=np.array(P);f=[]
        for j in range(len(g)-1):
            for i in range(n):
                x=j*(n+1)+i;f+=[(x,x+1,x+n+2),(x,x+n+2,x+n+1)]
        L=np.cumsum(np.r_[0,[np.hypot(prof[i+1][0]-prof[i][0],prof[i+1][1]-prof[i][1]) for i in range(len(prof)-1)]]);R=max(r for r,_ in prof);s.add(part,mat,g.reshape(-1,3),f,np.array([[t*R,b] for b in L for t in a]),w(g.reshape(-1,3)),ctr=np.tile(o-ax*.02,(len(prof)*(n+1),1)))
    # 치마·옷자락: 허벅지와 함께 움직이는 가중치
    def skw(s,top,L,amt=.8):
        def w(P):
            t=ss(0,.75,(top-P[:,1])/L)*amt;k=ss(-.09,.09,P[:,0]);kn=s.H['DEF-shin.L'][1];sh=ss(kn+.05,kn-.35,P[:,1])*.45;W=np.zeros((len(P),len(s.n)));W[:,s.ix['DEF-hips']]=1-t
            W[:,s.ix['DEF-thigh.L']]=t*k*(1-sh);W[:,s.ix['DEF-thigh.R']]=t*(1-k)*(1-sh);W[:,s.ix['DEF-shin.L']]=t*k*sh;W[:,s.ix['DEF-shin.R']]=t*(1-k)*sh;return W
        return w
    def skirt(s,part,mat,top,bot,off,flare,a0=0,a1=2*PI,pleat=(0,0),rows=12,n=72,amt=.8,trim=None,tr=.008,zf=.9,curve=1.3):
        ts=np.linspace(0,1,rows);ref=top
        base=s.rad(s.tor,max(ref,s.hip-.02),np.linspace(a0,a1,n+1)+PI);w=s.skw(top,top-bot,amt);th=np.linspace(a0,a1,n+1)+PI;hipr=s.rad(s.tor,s.hip-.04,th);P=[]
        for t in ts:
            y=top+(bot-top)*t;r0=s.rad(s.tor,y,th) if y>s.hip-.04 else hipr;r=np.maximum(r0,hipr*min(1,t*3) if y<s.hip+.05 else r0)+off+flare*t**curve+pleat[0]*np.cos(th*pleat[1])*t**.7
            zc=s.tor[np.abs(s.tor[:,1]-max(y,s.hip-.04))<.05][:,2].mean();P.append(np.stack([r*np.sin(th),np.full(n+1,y),zc+r*np.cos(th)*zf],1))
        g=np.array(P)[::-1];f=[]
        for j in range(rows-1):
            for i in range(n):
                a=j*(n+1)+i;f+=[(a,a+1,a+n+2),(a,a+n+2,a+n+1)]
        du=np.cumsum(np.r_[0,np.linalg.norm(np.diff(g[0],axis=0),axis=1)])*.8;dv=np.linspace(0,top-bot,rows)
        if a1-a0>6.28:du*=max(1,round(du[-1]/TILE[mat]))*TILE[mat]/du[-1]
        s.add(part,mat,g.reshape(-1,3),f,np.array([[a,b] for b in dv for a in du]),w(g.reshape(-1,3)))
        if trim:
            s.tube(part,trim,g[0],tr,w)
            if a1-a0<6.28:s.tube(part,trim,g[:,0],tr,w);s.tube(part,trim,g[:,-1],tr,w)
        return g
    def sub(s,part,mat,verts_mask,off=0,uv=True,thick=0):
        idx={};p=[];uvs=[];w=[];f=[];vt=s.b['vt'];nm=np.zeros_like(s.v)
        qs=s.b['G']['body']
        for q in qs:
            a=[i for i,_ in q];x=np.cross(s.v[a[2]]-s.v[a[0]],s.v[a[3 if len(a)>3 else 1]]-s.v[a[1]]);
            for i in a:nm[i]+=x
        nm/=np.linalg.norm(nm,axis=1,keepdims=True)+1e-9
        for q in qs:
            if not all(verts_mask[i] for i,_ in q):continue
            l=[]
            for i,t in q:
                if (i,t) not in idx:idx[(i,t)]=len(p);p.append(s.v[i]+nm[i]*off);uvs.append(vt[t]);w.append(s.W[i])
                l.append(idx[(i,t)])
            f+=[(l[0],l[1],l[2])]+([(l[0],l[2],l[3])] if len(l)>3 else [])
        w=np.array(w);w=w/w.sum(1,keepdims=True);s.add(part,mat,p,f,uvs,w);return np.array(p)
    # MakeHuman 부속(머리카락·눈·눈썹)
    def clo(s,part,mat,path,wh=None):
        v=[];vt=[];f=[];import os
        d=os.path.dirname(path);L=[l.split() for l in open(path)];obj=[l[1] for l in L if l and l[0]=='obj_file'][0];sc={}
        for l in L:
            if l and l[0] in('x_scale','y_scale','z_scale'):sc[l[0][0]]=(int(l[1]),int(l[2]),float(l[3]))
        i=[k for k,l in enumerate(L) if l and l[0]=='verts'][0]+1;R=[]
        while i<len(L):
            if not L[i]:
                i+=1
                if R:break
                continue
            try:R.append([float(x) for x in L[i]])
            except ValueError:
                if R:break
            i+=1
        S=[abs(s.v[a][k]-s.v[b][k])/(c) if c else 1 for k,(a,b,c) in enumerate((sc.get('x',(0,0,0)),sc.get('y',(0,0,0)),sc.get('z',(0,0,0))))]
        p=[];w=[]
        for r in R:
            if len(r)==1:p.append(s.v[int(r[0])]);w.append(s.W[int(r[0])])
            else:
                a,b,c=map(int,r[:3]);p.append(s.v[a]*r[3]+s.v[b]*r[4]+s.v[c]*r[5]+np.array(r[6:9])*S);w.append(s.W[a]*r[3]+s.W[b]*r[4]+s.W[c]*r[5])
        p=np.array(p);w=np.clip(np.array(w),0,None);w/=w.sum(1,keepdims=True)
        F=[];T=[]
        for l in open(d+'/'+obj):
            q=l.split()
            if not q:continue
            if q[0]=='vt':T.append([float(x) for x in q[1:3]])
            elif q[0]=='f':F.append([[int(x)-1 for x in z.split('/')[:2]] for z in q[1:]])
        ix={};P=[];U=[];W=[];O=[]
        for q in F:
            l=[]
            for a,b in q:
                if (a,b) not in ix:ix[(a,b)]=len(P);P.append(p[a]);U.append(T[b]);W.append(w[a])
                l.append(ix[(a,b)])
            for k in range(1,len(l)-1):O.append((l[0],l[k],l[k+1]))
        P=np.array(P);s.add(part,mat,P,O,U,wh(P) if wh else np.array(W));return P

# ═════ 여성 무사 옷 ═════
# 윗선이 각도마다 다른 몸통 옷 (a=0 앞, PI 뒤)
def openv(s,part,mat,bot,top,gap,off,wf,trim='gold',tr=.005,n=60,m=22):
    # 앞이 열린 조끼: gap(t) 만큼 벌어지고 가장자리에 테를 두름
    from scipy.ndimage import gaussian_filter1d as gf
    A=np.linspace(0,2*PI,97);yy=np.linspace(bot-.02,s.shY+.09,46);Z=[];R=[]
    for y in yy:
        q=s.tor[np.abs(s.tor[:,1]-y)<.04];zc=q[:,2].mean();Z.append(zc);R.append(s.rad(s.tor,y,A))
    Z=np.array(Z);R=np.array(R);st_=yy[1]-yy[0];Rs=gf(np.maximum(R,gf(R,.045/st_,axis=0,mode='nearest')),.022/st_,axis=0,mode='nearest');R=gf(np.maximum(R*.25+Rs*.75,R-.001),1.1,axis=1,mode='wrap')
    P=[]
    for j in range(m+1):
        t_=j/m;g=gap(t_);r_=[]
        for i in range(n+1):
            a=g+(2*PI-2*g)*i/n;y=bot+(top-bot)*t_;z=np.interp(y,yy,Z);q=np.interp(a,A,np.array([np.interp(y,yy,R[:,c]) for c in range(97)]) if i==0 else _row)
            if i==0:_row=np.array([np.interp(y,yy,R[:,c]) for c in range(97)]);q=np.interp(a,A,_row)
            q+=off+.004*np.exp(-min(i,n-i)/2.5);r_.append((q*np.sin(a),y,z+q*np.cos(a)))
        P.append(r_)
    g_=np.array(P);f=[]
    for j in range(m):
        for i in range(n):q=j*(n+1)+i;f+=[(q,q+1,q+n+2),(q,q+n+2,q+n+1)]
    p=g_.reshape(-1,3);N=p-np.c_[np.zeros(len(p)),p[:,1],np.full(len(p),s.tor[:,2].mean())];N/=np.linalg.norm(N,axis=1,keepdims=True)
    du=np.cumsum(np.r_[0,np.linalg.norm(np.diff(g_[m//2],axis=0),axis=1)]);dv=np.cumsum(np.r_[0,np.linalg.norm(np.diff(g_,axis=0),axis=2).mean(1)]);uv=np.array([[a,b] for b in dv for a in du]);F=np.array(f);K=len(p)
    s.add(part,mat,np.r_[p,p-N*.006],np.r_[F,F[:,::-1]+K],np.r_[uv,uv],wf(np.r_[p,p-N*.006]))
    e=np.r_[g_[:,0],g_[m,1:-1],g_[::-1,n]];s.tube(part,trim,e,tr,wf);s.tube(part,trim,g_[0],tr*.8,wf);return g_
def topf(s,part,mat,bot,yt,off,wf,trim=None,n=56,m=16,tr=.005):
    A=np.linspace(0,2*PI,n+1);yy=np.linspace(bot-.02,s.shY+.09,46);tab=[]
    for y in yy:
        q=s.tor[np.abs(s.tor[:,1]-y)<.04];zc=q[:,2].mean() if len(q) else 0;tab.append((zc,s.rad(s.tor,y,A)))
    Z=np.array([t[0] for t in tab]);R=np.array([t[1] for t in tab])
    # 천은 가슴 아래로 움푹 꺼지지 않고 허리까지 팽팽하게 이어짐
    from scipy.ndimage import gaussian_filter1d as gf;st_=(yy[1]-yy[0]);Rs=gf(np.maximum(R,gf(R,.030/st_,axis=0,mode='nearest')),.022/st_,axis=0,mode='nearest');R=np.maximum(R*.25+Rs*.75,R-.004);R=gf(R,1.1,axis=1,mode='wrap')
    o=off if callable(off) else (lambda y,a:off);P=[]
    for j in range(m+1):
        r=[]
        for i,a in enumerate(A):
            y=bot+(yt(a)-bot)*(j/m);z=np.interp(y,yy,Z);q=np.interp(y,yy,R[:,i])+o(y,a);r.append((q*np.sin(a),y,z+q*np.cos(a)))
        P.append(r)
    inn=[]
    for i,a in enumerate(A):
        x=np.array(P[-1][i]);c=np.array([0,x[1],np.interp(x[1],yy,Z)]);d=x-c;inn.append(x-d/np.linalg.norm(d)*.014)
    P.append(inn);g=np.array(P);f=[]
    for j in range(m+1):
        for i in range(n):q=j*(n+1)+i;f+=[(q,q+1,q+n+2),(q,q+n+2,q+n+1)]
    du=np.cumsum(np.r_[0,np.linalg.norm(np.diff(g[m//2],axis=0),axis=1)]);du*=max(1,round(du[-1]/TILE[mat]))*TILE[mat]/du[-1];dv=np.cumsum(np.r_[0,np.linalg.norm(np.diff(g,axis=0),axis=2).mean(1)])
    p=g.reshape(-1,3);s.add(part,mat,p,np.array(f),np.array([[a,b] for b in dv for a in du]),wf(p),ctr=np.c_[np.zeros(len(p)),p[:,1],np.full(len(p),s.tor[:,2].mean())])
    if trim:s.tube(part,trim,g[m]*[1.004,1,1.004],tr,wf,closed=True)
    return g
def skinuv(s,k0,scale):
    q=s.P[k0];q['uv']=q['uv']*TILE[q['mat']]*scale/TILE[q['mat']]
def fbase(s,nation,W,hip,sh,kn,ncol,k,chin):
    v=s.v;y=v[:,1];x=np.abs(v[:,0]);n=s.n;arm=s.W[:,[i for i,m in enumerate(n) if 'upper_arm' in m or 'forearm' in m or 'DEF-shoulder' in m]].sum(1);hand=s.W[:,[i for i,m in enumerate(n) if 'hand' in m or 'f_' in m or 'thumb' in m]].sum(1);hw=s.W[:,s.ix['DEF-head']]+s.W[:,s.ix['DEF-neck']];leg=s.W[:,[s.ix[f'DEF-{p}.{S}'] for p in('thigh','shin') for S in'LR']].sum(1)
    rig=lambda P:s.wn(P,k=10,noarm=True)
    # 살갗: 어깨·쇄골·팔과 허벅지. 옷에 덮이는 가슴과 배, 골반은 만들지 않음
    m=((y>sh-.115)&(hw<.6))|((arm>.4)&(y>sh-.28))|((arm>.3)&(x>.2));m&=~(hand>.62);s.sub('base','skin',m)
    yl={'k':hip-.295,'c':kn-.075,'j':hip-.300}[nation];s.sub('base','skin',(y<hip-.02)&(y>yl-.03)&(leg>.3)&(hand<.1))
    tt=lambda S,yy:(s.H[f'DEF-thigh.{S}'][1]-yy)/(s.H[f'DEF-thigh.{S}'][1]-s.H[f'DEF-shin.{S}'][1])
    ts=lambda S,yy:(s.H[f'DEF-shin.{S}'][1]-yy)/(s.H[f'DEF-shin.{S}'][1]-s.H[f'DEF-foot.{S}'][1])
    # 몸에 붙는 짧은 바지
    k0=len(s.P);s.sub('base','cloth' if nation!='j' else 'leather',(y<W+.02)&(y>hip-.155)&(arm<.1)&(hand<.1),off=.0065);skinuv(s,k0,1.8)
    front=lambda y_,o=.03,a=0.:(lambda r,z:V(r*np.sin(a),y_,z+r*np.cos(a)))(s.rad(s.tor,max(y_,hip-.05),np.array([a]))[0]+o,s.tor[np.abs(s.tor[:,1]-max(y_,hip-.05))<.04][:,2].mean())
    # 윗옷
    if nation=='k':yt=lambda a:sh-.055*k-.030*np.cos(a)+.012*np.cos(2*a)
    elif nation=='c':yt=lambda a:sh-.068*k-.004*np.cos(a)+.024*np.cos(2*a)
    else:yt=lambda a:sh-.060*k-.018*np.cos(a)+.014*np.cos(2*a)
    topf(s,'coat','cloth',W-.045,yt,lambda y_,a:.0075+.004*ss(W+.02,hip,y_),rig,trim='silk',tr=.0055)
    # 옷깃과 매듭: 나라마다 다름
    if nation=='k':
        for q,l in((.02,.34),(-.025,.27)):s.panel('coat','silk',lambda u,w,q=q,l=l:front(W+.075-w*l,.018+.022*w,(q+(u-.5)*.045*(1+.4*w))/.12),4,10,lambda P:s.w1(P,sp2=.5,sp1=1,hips=.6),th=.003)
    elif nation=='c':
        P=[front(sh-.10*k-.20*t,.014,.05+.62*t**1.4) for t in np.linspace(0,1,12)];s.tube('coat','gold',np.array(P),.0045,rig)
        for t in(.12,.42,.75):s.lathe('coat','gold',[(.001,.010),(.009,.007),(.013,0)],front(sh-.10*k-.20*t,.015,.05+.62*t**1.4),V(.2,0,1),rig,10)
        nk=lambda P:s.w1(P,neck=.7,sp3=.3);s.wrap('coat','silk',[(ncol-.012,.012),(ncol+.012,.009),(ncol+.030,.010)],wf=nk,pts=s.bv[(s.bw[:,s.ix['DEF-neck']]>.25)|(s.bw[:,s.ix['DEF-head']]>.8)*(s.bv[:,1]<chin+.02)] ,n=30)
        for e in(1,-1):
            A0=V(e*.030,ncol-.004,s.bv[(np.abs(s.bv[:,1]-ncol)<.02)&(np.abs(s.bv[:,0])<.04)][:,2].max()+.012);A1=front(yt(.42)-.004,.016,e*.42);s.tube('coat','silk',np.array([A0*(1-t)+A1*t+V(0,0,.016*np.sin(t*PI)) for t in np.linspace(0,1,10)]),.0075,rig,flat=.5)
    # 소매: 어깨를 드러내고 위팔부터 시작
    for S in'LR':
        t0={'k':.16,'c':.62,'j':.34}[nation];wd={'k':.10,'c':.24,'j':.20}[nation]
        fl=lambda q0,w=wd:(lambda th,t:np.where(np.cos(th)<0,-np.cos(th)*w*ss(-.15,1,t+q0)**1.6,0))
        ro=[r for r in[(.16,.007),(.34,.010),(.5,.014),(.62,.016),(.85,.021),(1.02,.025)] if r[0]>=t0]
        if len(ro)>1:s.limb('base','cloth',f'DEF-upper_arm.{S}',f'DEF-forearm.{S}',ro,mod=fl(-1))
        s.limb('base','cloth',f'DEF-forearm.{S}',f'DEF-hand.{S}',[(-.04,.025),(.2,.026),(.45,.027),(.7,.029),(.95,.032)],mod=fl(0),wf=lambda P,S=S:s.w1(P,**{'fa'+S:1}))
        s.limb('base','silk',f'DEF-upper_arm.{S}',f'DEF-forearm.{S}',[(t0-.02,.008),(t0+.02,.013),(t0+.07,.012),(t0+.10,.008)])
        # 다리: 해동 허벅지 장화, 중원 종아리 장화, 부상 검은 긴 버선
        th=lambda P,S=S:s.wn(P)
        sg=1 if S=='L' else -1;side=(v[:,0]*sg>0)&(leg>.3)&(hand<.1)
        band=lambda yy,o,w,mt:(s.limb('base',mt,f'DEF-thigh.{S}',f'DEF-shin.{S}',[(tt(S,yy+w)-.012,o-.004),(tt(S,yy+w),o+.005),(tt(S,yy-w),o+.005),(tt(S,yy-w)+.012,o-.004)]) if yy>kn+.02 else s.limb('base',mt,f'DEF-shin.{S}',f'DEF-foot.{S}',[(ts(S,yy+w)-.012,o-.004),(ts(S,yy+w),o+.005),(ts(S,yy-w),o+.005),(ts(S,yy-w)+.012,o-.004)]))
        if nation=='j':k0=len(s.P);s.sub('base','felt',(y<yl)&(y>.16)&side,off=.004);skinuv(s,k0,1.8);band(yl-.012,.006,.012,'silk');bt_=.265
        else:bt_=yl
        k0=len(s.P);s.sub('base','leather',(y<bt_)&(y>.055)&side,off=.0085);skinuv(s,k0,1.8);band(bt_-.014,.010,.014,'silk')
        if nation=='k':band(kn+.005+.03,.009,.007,'gold')
        band(.125,.012,.006,'gold')
        fx=s.bv[(s.bw[:,s.ix[f'DEF-foot.{S}']]+s.bw[:,s.ix[f'DEF-toe.{S}']]>.5)];z0,z1=fx[:,2].min()-.010,fx[:,2].max()+.016;prof=[];hh=s.H[f'DEF-foot.{S}'][1]
        for t in np.linspace(0,1,17):
            z=z0+(z1-z0)*t;q=fx[np.abs(fx[:,2]-z)<.025];cxx=(q[:,0].min()+q[:,0].max())/2;hwd=(np.ptp(q[:,0])/2+.006)*(1-.45*ss(.80,1,t))*(1-.25*ss(.1,0,t));h=min(q[:,1].max()+.011,hh+.03)*(1-.3*ss(.85,1,t));e=.010*ss(.75,1,t)*(nation!='j')
            if t in(0,1):hwd*=.5
            a=np.linspace(0,2*PI,17);c=np.sin(a);prof.append(np.stack([cxx+hwd*np.sign(np.cos(a))*np.abs(np.cos(a))**.7,e+np.where(c>0,h*.35+(h*.65)*np.abs(c)**.8,h*.35*(1-np.abs(c)**.5)),np.full(17,z)],1))
        gg=np.array(prof);f=[]
        for j in range(16):
            for i in range(16):q=j*17+i;f+=[(q,q+1,q+18),(q,q+18,q+17)]
        for e in(0,16):f+=[(e*17,e*17+i+1,e*17+i) if e else (0,i,i+1) for i in range(1,15)]
        s.add('base','leather',gg.reshape(-1,3),f,np.stack([gg.reshape(-1,3)[:,2],gg.reshape(-1,3)[:,1]],1),s.wn(gg.reshape(-1,3)))
    # 치마: a=PI 가 앞, 0 이 뒤
    if nation=='k': # 주름진 짧은 치마 위로 뒷자락이 길게
        s.skirt('base','cloth',W-.0,hip-.185,.017,.066,PI*.02,PI*1.98,pleat=(.008,26),trim='silk',tr=.006,rows=10,n=96,amt=.85)
        s.skirt('base','silk',W+.01,.26,.024,.17,-PI*.46,PI*.46,pleat=(.012,14),trim='gold',tr=.0055,rows=14,n=48,amt=.55)
    elif nation=='c': # 앞뒤로 길고 옆이 깊게 트인 비단 자락
        s.skirt('base','silk',W+.0,.30,.013,.050,PI*.78,PI*1.22,trim='gold',tr=.0055,rows=14,n=18,amt=.80,pleat=(.003,10))
        s.skirt('base','silk',W+.0,.17,.016,.190,-PI*.36,PI*.36,trim='gold',tr=.0055,rows=16,n=36,amt=.55,pleat=(.006,12))
        for e in(1,-1):s.skirt('base','cloth',W+.0,hip-.11,.010,.022,PI*(1-e*.48)-PI*.27,PI*(1-e*.48)+PI*.27,trim='silk',tr=.0045,rows=6,n=16,amt=.8)
    else: # 겹겹이 짧은 치마와 등 뒤 큰 매듭
        s.skirt('base','silk',W+.0,hip-.150,.012,.075,PI*.02,PI*1.98,pleat=(.010,20),trim='gold',tr=.005,rows=9,n=96,amt=.85)
        s.skirt('base','cloth',W+.0,hip-.085,.022,.060,PI*.10,PI*1.90,pleat=(.007,16),trim='silk',tr=.0055,rows=7,n=72,amt=.7)
        zb=s.tor[np.abs(s.tor[:,1]-W)<.04][:,2].min()-.02;bw=lambda P:s.w1(P,sp1=1,hips=.6)
        for e in(1,-1):
            s.panel('base','silk',lambda u,w,e=e:V(e*(.015+.155*np.sin(w*PI*.5)*(1-.15*np.abs(u-.5)*2)),W+.055+(u-.5)*(.045+.12*np.sin(w*PI*.8))+.05*w,zb-.014-.028*np.sin(w*PI)),6,10,bw,th=.008)
            s.panel('base','silk',lambda u,w,e=e:V(e*(.03+.08*w+(u-.5)*.075),W+.03-w*.62,zb-.03-.10*w-.012*np.sin(w*7)),4,14,s.skw(W,.8,.3),th=.003,trim='gold',tr=.004)
        s.lathe('base','gold',[(.001,.030),(.020,.026),(.030,.012),(.026,-.01)],V(0,W+.055,zb-.03),V(0,0,-1),bw,14)
    # 넓은 허리 매듭
    if nation=='j':s.wrap('base','silk',[(W-.035,.012),(W-.028,.018),(W+.055,.017),(W+.063,.010)],wf=rig);s.wrap('base','gold',[(W+.004,.019),(W+.010,.023),(W+.016,.019)],wf=rig)
    else:s.wrap('base','leather' if nation=='k' else 'silk',[(W-.028,.012),(W-.021,.019),(W+.020,.019),(W+.027,.012)],wf=rig);s.lathe('base','gold',[(.001,.012),(.014,.011),(.020,.006),(.026,.007),(.029,0),(.027,-.010)],front(W,.022),V(0,0,1),lambda P:s.w1(P,sp1=1,hips=1),20)
    if nation!='c':
        for q in((.05,-.05) if nation=='k' else ()):s.panel('base','silk',lambda u,w,q=q:front(W-.02-w*.40,.026+.05*w,(q+(u-.5)*(.045+.015*w))/.15),4,9,s.skw(W,.7),th=.003,trim='gold',tr=.0035)
def farmor2(s,nation,W,hip,sh,kn,k,front,rig,m2):
    A='armor2'
    yt={'k':lambda a:sh-.050*k-.026*np.cos(a)+.012*np.cos(2*a),'c':lambda a:sh-.060*k-.004*np.cos(a)+.022*np.cos(2*a),'j':lambda a:sh-.052*k-.016*np.cos(a)+.014*np.cos(2*a)}[nation]
    topf(s,A,m2,W-.055,yt,lambda y,a:.0150,rig,trim='gold',tr=.0065)
    # 가슴받이 테와 가운데 보석, 옆구리 끈
    P=[front(sh-(.245-.040*np.cos(q*2))*k,.026,q) for q in np.linspace(-1.35,1.35,26)];s.tube(A,'gold',np.array(P),.0060,rig)
    s.lathe(A,'gold',[(.001,.018),(.013,.016),(.019,.010),(.026,.011),(.030,.002),(.027,-.010)],front(sh-.185*k,.026),V(0,.05,1),rig,18)
    for y0 in(W+.040,W+.072):s.tube(A,'leather',np.array([front(y0+.006*np.cos(q*2),.026,q) for q in np.linspace(-.95,.95,16)]),.0045,rig)
    # 골반을 감싸는 짧은 갑상: 앞은 트여 있음
    if nation=='k':sp=[(.10,.62),(1.38,1.90)];bot=hip-.155
    elif nation=='c':sp=[(.44,.76),(1.24,1.56),(.12,.40),(1.60,1.88)];bot=hip-.135
    else:sp=[(.40,.70),(1.30,1.60),(.08,.36),(1.64,1.92)];bot=hip-.120
    for i,(a0,a1) in enumerate(sp):s.skirt(A,m2,W-.030,bot-(.03 if i<2 else 0),.030,.045,PI*a0,PI*a1,trim='fur' if nation=='k' else 'gold',tr=.010 if nation=='k' else .005,rows=9,n=18,amt=.75)
RIG=[]
def build(sex,nation):
    import copy
    s=Kit(copy.deepcopy(B[sex]),sex);M=sex=='m';k=s.k
    zb=s.tor[np.abs(s.tor[:,1]-s.shY)<.05][:,2].min()
    for i in range(3):s.joint(f'cape{i+1}','DEF-spine.003' if i==0 else f'cape{i}',V(0,s.shY+.02-i*.42*k,zb-.03))
    hy=s.head[:,1];chin=hy.min();top=hy.max();hc=s.head.mean(0);ncol=s.shY+.075*k
    W=s.waist;hip=s.hip;sh=s.shY;kn=s.H['DEF-shin.L'][1]
    # ── 피부: 머리·목·손
    y=s.v[:,1];mask=np.zeros(len(s.v),bool);hand=s.W[:,[i for i,n in enumerate(s.n) if 'hand' in n or 'f_' in n or 'thumb' in n]].sum(1)>.35
    mask[(s.W[:,s.ix['DEF-head']]+s.W[:,s.ix['DEF-neck']]>.25)|((y>sh-.07)&(np.abs(s.v[:,0])<.07))]=1;s.sub('head','skin',mask);s.sub('hands','skin',hand)
    s.clo('head','eye',MHD+'eyes/low-poly/low-poly.mhclo')
    E=HX+'eyebrows/';import glob
    n={'k':'006','c':'002','j':'009'}[nation] if M else {'k':'001','c':'003','j':'001'}[nation]
    for S in('Left','Right'):
        s.clo('head','brow',f'{E}Eyebrows-{n}/{S}Eyebrow-{n}.mhclo');s.clo('head','lash',f'{HX}eyelashes/normal_eyelashes/{S}Eyelash.mhclo') if not M else 0
    hair={'k':'braid01/Hair-Braid01','c':'long01/Hair-Long01','j':'ponytail01/Hair-Ponytail01'}[nation] if not M else {'k':'short04/Hair-Short04','c':'long01/Hair-Long01','j':'short02/Hair-Short02'}[nation]
    try:s.clo('hair','hair',HX+'hair/'+hair+'.mhclo')
    except FileNotFoundError:
        g=glob.glob(HX+'hair/'+hair.split('/')[0]+'/*.mhclo')[0];s.clo('hair','hair',g)
    if M: # 상투
        c=V(0,top-.01,hc[2]-.045);w=lambda P:s.w1(P,head=1);s.lathe('hair','knot',[(.001,-.02),(.026,-.012),(.022,.012),(.031,.028),(.029,.048),(.012,.06),(.001,.062)],c,V(0,1,-.5),w,14);s.lathe('hair','silk',[(.026,.006),(.029,.012),(.026,.018)],c,V(0,1,-.5),w,14)
    front=lambda y,o=.03,a=0.:(lambda r,z:V(r*np.sin(a),y,z+r*np.cos(a)))(s.rad(s.tor,y,np.array([a]))[0]+o,s.tor[np.abs(s.tor[:,1]-y)<.04][:,2].mean())
    if not M:fbase(s,nation,W,hip,sh,kn,ncol,k,chin)
    else:
    # ── 기본 의복
        wr=lambda P:s.wn(P,noarm=False)
        coat=[(hip-.06,.012),(hip,.011),(W-.02,.007),(W+.06,.007),(sh-.14*k,.007),(sh-.06*k,.008),(sh-.0*k,.009),(sh+.04*k,.008),(ncol-.01,.004)]
        # 깃 사이로 가슴 근육이 보이도록 앞을 깊게 엶
        def vn(a,lift=0.):
            b=np.abs((a+PI)%(2*PI)-PI);u=np.clip((PI*.28-b)/(PI*.28+.35),0,1);lo=ncol-.016-(ncol-.016-(W+.03))*u;return np.where(b<PI*.28,np.minimum(lo+.010,sh+.045*k),sh+.045*k)+lift
        s.wrap('coat','cloth',[(hip-.06,.012),(hip,.011),(W-.02,.007),(W+.005,.007)],sub=3,wf=lambda P:s.wn(P,k=10,noarm=True),rim=False)
        gp={'k':lambda t:.36+.30*t,'c':lambda t:.42+.26*t,'j':lambda t:.34+.36*t}[nation]
        openv(s,'coat','cloth',W-.004,sh+.040*k,lambda t:gp(t)+.10,.0065,lambda P:s.wn(P,k=10,noarm=True),trim='silk',tr=.0060)
        # 드러난 가슴과 위팔 살갗
        yv,xv=s.v[:,1],np.abs(s.v[:,0]);ar=s.W[:,[i for i,m in enumerate(s.n) if 'upper_arm' in m or 'forearm' in m or 'DEF-shoulder' in m]].sum(1);hd_=s.W[:,[i for i,m in enumerate(s.n) if 'hand' in m or 'f_' in m or 'thumb' in m]].sum(1);hw_=s.W[:,s.ix['DEF-head']]+s.W[:,s.ix['DEF-neck']]
        s.sub('base','skin',((yv>W-.03)&(yv<ncol+.02)&(xv<.19)&(hw_<.7)&(hd_<.1)&(s.v[:,2]>s.tor[:,2].mean()+.015))|((ar>.35)&(hd_<.62)&(yv>sh-.30)))
        wide=not M
        for S in 'LR':
            g=1 if S=='L' else -1
            if M:s.limb('base','cloth',f'DEF-upper_arm.{S}',f'DEF-forearm.{S}',[(-.12,.010),(.02,.012),(.14,.013),(.17,.009)]);s.limb('base','gold',f'DEF-upper_arm.{S}',f'DEF-forearm.{S}',[(.14,.010),(.155,.0155),(.17,.010)]);s.limb('base','leather',f'DEF-upper_arm.{S}',f'DEF-forearm.{S}',[(.70,.002),(.71,.0065),(.80,.0065),(.81,.002)]);s.limb('base','cloth',f'DEF-forearm.{S}',f'DEF-hand.{S}',[(.24,.003),(.26,.0085),(.45,.0085),(.7,.0075),(.92,.007)])
            else:
                fl=lambda t0:(lambda th,t:np.where(np.cos(th)<0,-np.cos(th)*{'k':.1,'c':.26,'j':.17}[nation]*ss(-.2,1,t+t0)**1.5,0));s.limb('base','cloth',f'DEF-upper_arm.{S}',f'DEF-forearm.{S}',[(-.12,.012),(.1,.018),(.35,.02),(.6,.022),(.85,.024),(1.02,.026)],mod=fl(-1));s.limb('base','cloth',f'DEF-forearm.{S}',f'DEF-hand.{S}',[(-.04,.026),(.2,.028),(.45,.03),(.7,.032),(.95,.036)],mod=fl(0),wf=lambda P,S=S:s.w1(P,**{'fa'+S:1}))
            # 바지·장화
            if nation!='j':s.limb('base','cloth',f'DEF-thigh.{S}',f'DEF-shin.{S}',[(-.05,.010),(.15,.011),(.4,.010),(.7,.010),(.9,.011),(1.05,.011)]);s.limb('base','cloth',f'DEF-shin.{S}',f'DEF-foot.{S}',[(-.06,.012),(.1,.011),(.3,.009)])
            bt='leather';s.limb('base',bt,f'DEF-shin.{S}',f'DEF-foot.{S}',([(-.02,.014),(.02,.020),(.05,.013),(.24,.010),(.45,.008),(.7,.008),(.9,.012),(1.0,.013)] if nation!='j' else [(.5,.008),(.7,.008),(.9,.012),(1.0,.013)]))
            fx=s.bv[(s.bw[:,s.ix[f'DEF-foot.{S}']]+s.bw[:,s.ix[f'DEF-toe.{S}']]>.5)];z0,z1=fx[:,2].min()-.012,fx[:,2].max()+.022;prof=[];hh=s.H[f'DEF-foot.{S}'][1]
            for t in np.linspace(0,1,15):
                z=z0+(z1-z0)*t;q=fx[np.abs(fx[:,2]-z)<.025];cxx=(q[:,0].min()+q[:,0].max())/2;hw=(np.ptp(q[:,0])/2+.01)*(1-.35*ss(.86,1,t))*(1-.25*ss(.1,0,t));h=min(q[:,1].max()+.014,hh+.03)*(1-.3*ss(.85,1,t))+(.018*ss(.8,1,t) if nation!='j' else 0);e=.012*ss(.75,1,t)*(nation!='j')
                if t in(0,1):hw*=.55
                a=np.linspace(0,2*PI,17);c=np.sin(a);prof.append(np.stack([cxx+hw*np.sign(np.cos(a))*np.abs(np.cos(a))**.7,e+np.where(c>0,h*.35+(h*.65)*np.abs(c)**.8,h*.35*(1-np.abs(c)**.5)),np.full(17,z)],1))
            gg=np.array(prof);f=[]
            for j in range(14):
                for i in range(16):x=j*17+i;f+=[(x,x+1,x+18),(x,x+18,x+17)]
            for e in(0,14):f+=[(e*17,e*17+i+1,e*17+i) if e else (0,i,i+1) for i in range(1,15)]
            s.add('base',bt,gg.reshape(-1,3),f,np.stack([gg.reshape(-1,3)[:,2],gg.reshape(-1,3)[:,1]],1),s.wn(gg.reshape(-1,3)))
        # 기본 옷자락
        L={'k':(kn-.08,.12,(.012,18)),'c':(kn-.14,.1,(.006,14)),'j':(kn-.22,.15,(.02,12))}[nation] if M else {'k':(.16,.15,(.016,26)),'c':(.05,.15,(.012,20)),'j':(.12,.1,(.015,14))}[nation]
        if nation=='j':
            for S in 'LR': # 몸에 붙는 바지와 종아리 감개
                s.limb('base','silk',f'DEF-thigh.{S}',f'DEF-shin.{S}',[(-.04,.0125),(.2,.014),(.5,.0135),(.8,.0125),(1.02,.0125)],n=30);s.limb('base','leather',f'DEF-shin.{S}',f'DEF-foot.{S}',[(-.02,.014),(.02,.019),(.05,.013),(.25,.010),(.5,.0085),(.72 if M else .9,.009)],n=30)
            s.skirt('base','cloth',W+.02,kn+.02,.012,.055,-PI*.34,PI*.34,trim='silk',rows=14)
        elif nation=='k':s.skirt('base','cloth',W+.02,kn-.14,.012,.075,-PI*.30,PI*.30,pleat=(.005,14),trim='silk',rows=16)
        else:s.skirt('base','cloth',W+.02,kn-.24,.012,.085,-PI*.32,PI*.32,pleat=(.005,12),trim='silk',rows=16)
        if not M and nation=='c':s.skirt('base','silk',W+.03,.12,.014,.07,pleat=(.006,24),rows=12)
        # 허리띠
        s.wrap('base','leather' if M else 'silk',[(W-.032,.017),(W-.026,.022),(W+.026,.021),(W+.032,.016)])
        if not M or nation=='j':
            for q in(.03,-.035):s.panel('base','silk',lambda u,v,q=q:V(q+(u-.5)*(.05+.02*v),W-.02-v*.5*k,s.tor[np.abs(s.tor[:,1]-W)<.05][:,2].max()+.05+.05*v),4,8,s.skw(W,.8),th=.003)
        front=lambda y,o=.03,a=0.:(lambda r,z:V(r*np.sin(a),y,z+r*np.cos(a)))(s.rad(s.tor,y,np.array([a]))[0]+o,s.tor[np.abs(s.tor[:,1]-y)<.04][:,2].mean())
        if M:s.lathe('base','gold',[(.001,.012),(.018,.012),(.024,.008),(.032,.008),(.036,.0),(.034,-.012)],front(W,.021),V(0,0,1),lambda P:s.w1(P,sp1=1,hips=1),20)
    rig=lambda P:s.wn(P,k=10,noarm=True)
    # ── 가벼운 갑옷(armor1): 조끼형
    a1={'k':'brig','c':'scale','j':'lace'}[nation]
    if M:
        vest=[(W-.05,.021),(W+.02,.016),(W+.1,.018),(sh-.16*k,.017),(sh-.08*k,.019),(sh-.01*k,.018),(sh+.035*k,.018)]
        openv(s,'armor1',a1,W+.012,sh+.034*k,gp,.0135,rig,trim='leather',tr=.0065)
    else:
        topf(s,'armor1',a1,W-.030,lambda a:sh-.075*k+.02*np.cos(2*a)-.012*np.cos(a),.015,rig,trim='leather')
    n1=5 if nation=='j' else 4
    for i in range(n1):
        a=i/n1*2*PI+(PI/n1);d=PI/n1*.86;s.skirt('armor1',a1,W-.035,hip-.11*k,.026,.032,a-d,a+d,rows=6,n=12,trim='leather',tr=.005,amt=.6) if M else (s.skirt('armor1',a1,W-.05,hip-.085,.024,.03,a-d,a+d,rows=6,n=12,trim='leather',tr=.0045,amt=.6) if abs(a-PI)>.75 else None)
    for S in 'LR':s.limb('armor1','leather',f'DEF-forearm.{S}',f'DEF-hand.{S}',[(.24,.015),(.28,.018),(.6,.014),(.85,.011),(.9,.013)]) if M else 0
    # ── 중갑(armor2)
    m2={'k':'brig','c':'scale','j':'lace'}[nation];A='armor2'
    if not M:farmor2(s,nation,W,hip,sh,kn,k,front,rig,m2)
    elif nation=='j':
        openv(s,A,'lace',W+.012,sh+.036*k,gp,.0150,rig,tr=.0058)
    else:
        bot=W-.03
        openv(s,A,m2,W+.012,sh+.036*k,gp,.0150,rig,tr=.0058)
    if M: # 열린 앞을 잇는 가죽끈과 고리, 등급 문장
        for y_,t_ in((sh-.200*k,.42),(W+.055,.12)):
            g_=gp(t_)+.05;c=np.array([front(y_-.006*np.cos(q/g_*PI/2),.014,q) for q in np.linspace(-g_,g_,15)]);s.tube(A,'leather',c,.0062,rig,flat=.45)
            for e in(1,-1):s.lathe(A,'gold',[(.001,.010),(.009,.008),(.013,0)],c[-1 if e>0 else 0]+V(0,0,.004),V(np.sin(e*g_),0,np.cos(g_)),rig,12)
        s.lathe(A,'gold',[(.001,.012),(.010,.011),(.015,.006),(.020,.007),(.023,0)],front(sh-.200*k-.006,.016),V(0,.05,1),rig,18)
    if 0: # 가슴 거울판과 배 보호판
        for x in((1,-1) if M else (0,)):
            o=front(sh-(.115 if M else .06)*k,.036,x*.62);s.lathe(A,'steel',[(.001,.03),(.03*k,.027),(.058*k,.016),(.066*k,.004)],o,V(x*.42,.05,1),rig,28);s.lathe(A,'gold',[(.063*k,.002),(.066*k,.012),(.074*k,.013),(.079*k,.002),(.078*k,-.02)],o,V(x*.42,.05,1),rig,28)
        o=front(W+.07*k,.030);s.lathe(A,'steel',[(.001,.026),(.03*k,.022),(.05*k,.01)],o,V(0,0,1),rig,24);s.lathe(A,'gold',[(.048*k,.006),(.053*k,.016),(.062*k,.014),(.066*k,-.02)],o,V(0,0,1),rig,24)
        for x in(1,-1):s.tube(A,'leather',[front(yy,.052,x*aa) for yy,aa in((sh+.035*k,.5),(sh-.05*k,.6),(W+.1*k,.15),(W+.07*k,.12))],.008,rig)
        if M:s.tube(A,'gold',[front(sh-.115*k,.056,a) for a in np.linspace(-.35,.35,7)],.009,rig)
    if 0: # 앞여밈 털장식, 용무늬 대신 구름 금장
        s.panel(A,'fur',lambda u,v:front(sh+.02*k-(sh-W+.03)*v,.026+.014*np.sin(np.clip(1-v,0,1)*PI*.5)+.006*np.sin(u*PI),(u-.5)*.18),4,16,rig,th=.01)
        for yy in np.linspace(W+.05,sh-.06*k,4):s.lathe(A,'gold',[(.001,.014),(.01,.011),(.014,.0)],front(yy,.062),V(0,0,1),rig,12)
        for x in((1,-1) if M else ()):s.lathe(A,'gold',[(.001,.016),(.022,.012),(.027,.016),(.034,.008),(.038,-.01)],front(sh-.045*k,.04,x*.78),V(x*.5,0,1),rig,20)
    # 허리 아래 갑상
    if not M:pass
    elif nation=='k':
        for a0,a1 in((PI*.16,PI*.70),(PI*1.30,PI*1.84)):s.skirt(A,'brig',W-.01,hip-.20*k,.030,.045 if M else .16,a0,a1,trim='fur',tr=.017,rows=16,n=36,amt=.78)
    else:
        n2=7 if nation=='j' else 6;bt=hip-.17*k if nation=='j' else hip-.20*k
        for i in range(n2):
            a=(i+.5)/n2*2*PI;d=PI/n2*.9;s.skirt(A,m2,W-.03,bt,.036,.058,a-d,a+d,rows=10,n=12,trim='gold',tr=.0055,amt=.72)
    if M:s.wrap(A,'leather',[(W-.032,.036),(W-.024,.042),(W+.024,.041),(W+.032,.034)],wf=rig)
    else:s.wrap(A,'leather',[(W-.028,.024),(W-.02,.030),(W+.018,.030),(W+.026,.024)],wf=rig)
    o=front(W,.042 if M else .032);s.lathe(A,'gold',[(.001,.02),(.02,.018),(.026,.012),(.036,.014),(.042,.004),(.04,-.014)],o,V(0,0,1),lambda P:s.w1(P,sp1=1,hips=1),24)
    # 어깨 보호대
    for S in 'LR':
        g=1 if S=='L' else -1;o=s.H[f'DEF-upper_arm.{S}'];wsh=lambda P,S=S:s.w1(P,**{'ua'+S:.72,'sh'+S:.28});r0=(.078 if M else .062)
        def plate(x0,x1,r1,r2,ph,mat,trim='gold',curl=0,dz=0):
            def fn(u,v):
                a=(u-.5)*2*ph;r=r1+(r2-r1)*v**1.3+curl*v**4;x=x0+(x1-x0)*v;return o+V(g*x,np.cos(a)*r-.005-(.0 if dz==0 else dz*(1-np.cos(a))),np.sin(a)*r*1.05)
            s.panel(A,mat,fn,16,7,wsh,th=.005,trim=trim,tr=.0055,flip=(g>0))
        if nation=='j':
            for i in range(5):plate(-.03+i*.052*k,.03+i*.052*k,r0+.03+i*.004,r0+.036+i*.006,1.15,'lace' if i else 'steel','gold' if i in(0,4) else None,dz=.05)
        elif nation=='c':
            plate(-.06,.075*k,r0+.012,r0+.034,1.5,'gold',curl=.02);plate(.03,.14*k,r0+.02,r0+.03,1.35,'scale',curl=.012);plate(.1*k,.2*k,r0+.016,r0+.028,1.25,'scale',curl=.012);s.lathe(A,'steel',[(.001,.026),(.024,.02),(.036,.004)],o+V(g*.02,r0+.02,.02),V(g*.35,1,.35),wsh,18)
        else:
            for i in range(3):plate(-.05+i*.05*k,.035+i*.056*k,r0+.012+i*.003,r0+.024+i*.003,1.4-i*.08,'steel' if i<1 else 'brig')
            s.lathe(A,'gold',[(.001,.016),(.02,.012),(.026,.014),(.034,.0)],o+V(g*-.015,r0+.012,0),V(g*.2,1,0),wsh,18)
        # 팔·정강이 보호대
        s.limb(A,'steel' if nation!='k' else 'leather',f'DEF-forearm.{S}',f'DEF-hand.{S}',[(.12,.022),(.18,.023),(.4,.020),(.65,.017),(.88,.014)] if M else [(.22,.018),(.28,.019),(.5,.016),(.7,.013),(.9,.011)],wf=lambda P,S=S:s.w1(P,**{'fa'+S:1}))
        for t,ro in(((.12,.025),(.88,.017)) if M else ((.24,.019),(.88,.012))):s.limb(A,'gold',f'DEF-forearm.{S}',f'DEF-hand.{S}',[(t-.025,ro-.002),(t,ro+.006),(t+.025,ro-.002)],wf=lambda P,S=S:s.w1(P,**{'fa'+S:1}))
        if not M:
            s.limb(A,'steel',f'DEF-shin.{S}',f'DEF-foot.{S}',[(.0,.018),(.06,.022),(.35,.019),(.7,.018),(.93,.021)],wf=lambda P,S=S:s.w1(P,**{'s'+S:1}));s.limb(A,'gold',f'DEF-shin.{S}',f'DEF-foot.{S}',[(-.02,.018),(.0,.026),(.025,.020)],wf=lambda P,S=S:s.w1(P,**{'s'+S:1}));s.limb(A,'gold',f'DEF-shin.{S}',f'DEF-foot.{S}',[(.91,.019),(.93,.026),(.955,.020)],wf=lambda P,S=S:s.w1(P,**{'s'+S:1}))
        elif M or nation=='k':
            s.limb(A,'steel',f'DEF-shin.{S}',f'DEF-foot.{S}',[(.02,.021),(.1,.023),(.35,.018),(.7,.016),(.9,.018)],wf=lambda P,S=S:s.w1(P,**{'s'+S:1}));s.limb(A,'gold',f'DEF-shin.{S}',f'DEF-foot.{S}',[(-.01,.022),(.02,.029),(.05,.023)],wf=lambda P,S=S:s.w1(P,**{'s'+S:1}))
    # ── 투구 helm1(가죽·천) helm2(중갑)
    hw=lambda P:s.w1(P,head=1);HD=s.head;ey=chin+(top-chin)*.52;br=chin+(top-chin)*.66;cz=hc[2]
    hr=lambda y,o,a:(lambda r:V(r*np.sin(a),y,cz+r*np.cos(a)))(s.rad(HD,y,np.array([a]))[0]+o)
    if M:
        s.wrap('helm1','leather',[(br-.005,.012),(br+.01,.018),(br+.035,.016),(br+.05,.012)],pts=HD,cz=cz,wf=hw);s.lathe('helm1','gold',[(.001,.012),(.012,.01),(.016,0)],hr(br+.022,.018,0),V(0,.1,1),hw,16)
        for q in(.012,-.014):s.panel('helm1','leather',lambda u,v,q=q:hr(br+.02,.02,PI)+V(q+(u-.5)*.022,-v*.24,-.012-.03*v),3,6,lambda P:s.w1(P,head=1),th=.002)
    else:
        if nation=='k': # 전립형 모자
            s.lathe('helm1','felt',[(.0,.16),(.05,.158),(.082,.135),(.1,.07),(.108,.012),(.2,-.004),(.215,.0),(.2,-.012),(.105,-.004)],V(0,br+.02,cz),V(0,1,-.06),hw,36);s.lathe('helm1','silk',[(.105,.012),(.107,.03),(.103,.034)],V(0,br+.02,cz),V(0,1,-.06),hw,36);s.lathe('helm1','gold',[(.001,.03),(.01,.02),(.012,.0)],V(0,br+.175,cz-.01),V(0,1,0),hw,12)
        else:
            w0=s.w1
            for a in([-.5,.5] if nation=='c' else [.9]):
                o=hr(top-.035,.012,a);s.lathe('helm1','gold',[(.001,.012),(.012,.01),(.02,.004),(.022,-.004)],o,V(np.sin(a),.35,np.cos(a)),hw,10)
                for q in range(5):b=q/5*2*PI;s.lathe('helm1','silk',[(.001,.01),(.01,.006),(.013,-.002)],o+V(.02*np.cos(b),.02*np.sin(b),0),V(np.sin(a),.35,np.cos(a)),hw,8)
            if nation=='c':s.tube('helm1','gold',[hr(top-.03+.02*np.sin((a+1.1)/2.2*PI),.016,a) for a in np.linspace(-1.1,1.1,16)],.005,hw)
    H='helm2'
    dome=lambda o,mat,pk,rib=None:s.wrap(H,mat,[(br-.012,o)]+[(br-.012+(top+.016-(br-.012))*t,o) for t in(.2,.4,.6,.78,.9)]+[(top+.012+pk*.0,-.02)],pts=HD,cz=cz,wf=hw,mod=rib,rim=False)
    if M or nation!='c':
        R0=s.rad(HD,br,np.array([0.,PI/2]),0,cz);
        def shell(mat,pr,sxz=1.0,rib=0,n=48):
            a=np.linspace(0,2*PI,n+1)+PI;rr=s.rad(HD,br,a,0,cz)+.022;P=[]
            for r,h in pr:P.append(np.stack([rr*r*np.sin(a)*(1+rib*np.cos(a*16)**8),np.full(n+1,br-.01+h),cz-.004+rr*r*np.cos(a)*(1+rib*np.cos(a*16)**8)],1))
            g=np.array(P);f=[]
            for j in range(len(g)-1):
                for i in range(n):x=j*(n+1)+i;f+=[(x,x+1,x+n+2),(x,x+n+2,x+n+1)]
            s.add(H,mat,g.reshape(-1,3),f,np.array([[t/n*.6,b*.03] for b in range(len(g)) for t in range(n+1)]),hw(g.reshape(-1,3)))
        ht=top-br+.035
        if nation=='k':shell('steel',[(1,0),(1.02,.03),(.99,.06),(.88,ht*.72),(.66,ht*.98),(.38,ht*1.2),(.16,ht*1.36),(.09,ht*1.42)]);tipY=br-.01+ht*1.4
        elif nation=='c':shell('steel',[(1,0),(1.02,.03),(.99,.06),(.9,ht*.7),(.7,ht*.93),(.4,ht*1.08),(.13,ht*1.14)]);tipY=br-.01+ht*1.12
        else:shell('steel',[(1,0),(1.03,.03),(1.0,.06),(.92,ht*.7),(.73,ht*.93),(.42,ht*1.07),(.1,ht*1.11)],rib=.035,n=96);tipY=br-.01+ht*1.09
        shell('gold',[(1.0,-.012),(1.06,-.008),(1.065,.012),(1.03,.02)])
        # 앞챙
        s.panel(H,'steel',lambda u,v:hr(br-.012-.012*v-.01*v*np.cos((u-.5)*3),.026+v*(.05 if nation!='j' else .035),(u-.5)*2.1),14,4,hw,th=.004,trim='gold',tr=.004,flip=True)
        # 목가리개
        if nation=='j':
            for i in range(4):s.panel(H,'lace',lambda u,v,i=i:hr(br-.02-i*.032-.036*v,.03+i*.024+.03*v,.95+(2*PI-1.9)*u),30,2,hw,th=.004,trim='gold' if i==3 else None,tr=.004,flip=True)
            for x in(1,-1):s.tube(H,'gold',[hr(br+.02,.03,x*.12)+V(x*.13*np.sin(t*1.9)*k,.2*t*k+.01,.03-.05*t) for t in np.linspace(0,1,14)],.013*np.linspace(1,.12,14)**.8,hw,n=8,flat=.35)
            s.lathe(H,'gold',[(.001,.012),(.014,.01),(.02,.0)],hr(br+.022,.034,0),V(0,.2,1),hw,16)
        else:
            m='brig' if nation=='k' else 'scale'
            for a0,a1,ln in((.98,1.9,.16),(1.95,2*PI-1.95,.19),(2*PI-1.9,2*PI-.98,.16)):s.panel(H,m,lambda u,v,a0=a0,a1=a1,ln=ln:hr(br-.012-ln*k*v,.024+.045*v**1.5,a0+(a1-a0)*u),14,6,hw,th=.006,trim='fur' if nation=='k' else 'gold',tr=.012 if nation=='k' else .004,flip=True)
        if nation=='k':
            s.lathe(H,'gold',[(.02,-.01),(.026,.0),(.014,.012),(.008,.03),(.014,.04),(.006,.055),(.004,.13),(.009,.15),(.001,.2)],V(0,tipY,cz-.004),V(0,1,0),hw,14)
            for i in range(16):a=i/16*2*PI;s.tube(H,'silk',[V(np.sin(a)*q,tipY+.125-e,cz-.004+np.cos(a)*q) for q,e in((.004,0),(.02,.004),(.032,.03),(.034,.075),(.03,.11))],.0055,hw,n=4)
            for a in np.linspace(0,2*PI,9)[:-1]:s.lathe(H,'gold',[(.001,.01),(.009,.007),(.012,0)],hr(br+.004,.032,a),V(np.sin(a),0,np.cos(a)),hw,10)
            s.lathe(H,'gold',[(.001,.016),(.02,.013),(.026,.017),(.034,.006),(.036,-.006)],hr(br+.045,.026,0),V(0,.35,1),hw,20)
        if nation=='c':
            s.lathe(H,'gold',[(.022,-.01),(.03,.004),(.016,.02),(.01,.05),(.014,.06),(.001,.075)],V(0,tipY,cz-.004),V(0,1,0),hw,14)
            for i in range(9):b=(i-4)*.12;s.tube(H,'silk',[V(b*.35*t*k,tipY+.05+.2*t-.12*t**3,cz-.01-.24*t**1.7) for t in np.linspace(0,1,9)],.011*np.linspace(1,.25,9),hw,n=5,flat=.4)
            for x in(1,-1):
                for q in range(3):s.tube(H,'gold',[hr(br+.02,.03,x*1.25)+V(x*(.02+.05*t+.02*q),.015*q+t*(.13-.03*q),-.01-.07*t-.03*q) for t in np.linspace(0,1,8)],.012*np.linspace(1,.1,8),hw,n=6,flat=.35)
            s.lathe(H,'gold',[(.001,.014),(.018,.012),(.026,.004),(.03,-.004)],hr(br+.025,.032,0),V(0,.2,1),hw,18)
    if not M and nation=='c': # 금관
        s.wrap(H,'gold',[(br+.012,.01),(br+.02,.018),(br+.042,.016),(br+.05,.009)],pts=HD,cz=cz,wf=hw)
        for i in range(-3,4):s.tube(H,'gold',[hr(br+.045,.016,i*.24)+V(i*.007*t,(.13-.022*abs(i))*t,.012*np.sin(t*PI)) for t in np.linspace(0,1,8)],.011*np.linspace(1,.15,8),hw,n=6,flat=.3)
        s.lathe(H,'silk',[(.001,.012),(.012,.009),(.015,0)],hr(br+.032,.02,0),V(0,.1,1),hw,14)
    # ── 망토
    zc=zb-.035
    def cape(u,v):
        x=(u-.5)*2;w=.2*k+.3*k*v;y=sh+.055*k-v*(sh-.12);return V(x*w*(1-.12*x*x*(1-v)),y-.03*x*x*(1-v),zc-.03-.2*v+.075*x*x*(1-v)+.03*np.cos(x*9)*v**.7)
    def cw(P):
        t=(sh+.055*k-P[:,1])/(sh-.12);W=np.zeros((len(P),len(s.n)));a=ss(.0,.28,t);b=ss(.3,.62,t);c=ss(.62,.95,t);W[:,s.ix['DEF-spine.003']]=1-a;W[:,s.ix['cape1']]=a*(1-b);W[:,s.ix['cape2']]=a*b*(1-c);W[:,s.ix['cape3']]=a*b*c;return W
    s.panel('cape','silk',cape,28,22,cw,th=.004,trim='gold',tr=.006,flip=False);return s

def write(kits,out):
    from mathutils.bvhtree import BVHTree;from mathutils import Vector
    rng=np.random.default_rng(1)
    for name,s in kits.items():
        n=len(s.n);nodes=[];U=s.b['U'];ui={u['name']:u for u in U};ord_=[u['name'] for u in U];ni={m:i for i,m in enumerate(ord_)};bin_=b'';acc=[];bv=[];meshes=[];mats=[];RW={u['name']:u['R'] for u in U}
        def buf(a,tgt=None):
            nonlocal bin_
            a=np.ascontiguousarray(a);bin_+=b'\0'*(-len(bin_)%4);bv.append(dict(buffer=0,byteOffset=len(bin_),byteLength=a.nbytes,**({'target':tgt} if tgt else {})));bin_+=a.tobytes();return len(bv)-1
        def ac(a,ct,ty,tgt=None,mm=False,norm=False):
            d=dict(bufferView=buf(a,tgt),componentType=ct,count=len(a),type=ty)
            if mm:d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
            if norm:d['normalized']=True
            acc.append(d);return len(acc)-1
        for u in U:
            p=u['parent'];R=u['R'];t=s.H[u['name']]
            if p:Rl=RW[p].T@R;tl=RW[p].T@(t-s.H[p])
            else:Rl=R;tl=t
            q=u['q']
            if q is None:
                from mathutils import Matrix;m=Matrix(Rl.tolist()).to_quaternion();q=[m.x,m.y,m.z,m.w]
            nodes.append(dict(name=u['name'],translation=[float(x) for x in tl],rotation=[float(x) for x in q],children=[ni[c['name']] for c in U if c['parent']==u['name']]))
        for x in nodes:
            if not x['children']:del x['children']
        perm=[s.ix[m] for m in ord_];ibm=[]
        for u in U:
            M=np.eye(4);M[:3,:3]=u['R'];M[:3,3]=s.H[u['name']];ibm.append(np.linalg.inv(M).T.reshape(-1))
        ib=ac(np.array(ibm,np.float32),5126,'MAT4')
        # 부품 묶음별 그림자(AO)
        parts={}
        for q in s.P:parts.setdefault(q['part'],{}).setdefault(q['mat'],[]).append(q)
        def ao(p,nr,occ):
            vs=[];fs=[]
            for q in s.P:
                if q['part'] in occ and q['mat'] not in('hair','brow','lash'):fs+=[[int(a)+len(vs) for a in t] for t in q['f']];vs+=[tuple(x) for x in q['p']]
            T=BVHTree.FromPolygons(vs,fs);d=rng.normal(size=(18,3));d/=np.linalg.norm(d,axis=1,keepdims=True);r=np.ones(len(p))
            for i in range(len(p)):
                h=0;
                for e in d:
                    c=e@nr[i];e2=e if c>0 else -e
                    if T.ray_cast(Vector(p[i]+nr[i]*.004+e2*.002),Vector(e2),.16)[0] is not None:h+=1
                r[i]=1-.85*h/len(d)
            return r
        for part,mm in parts.items():
            pr=[]
            for mat,l in mm.items():
                P=[];F=[];Uv=[];Wt=[];Nr=[];o=0
                for q in l:
                    p,f=q['p'],q['f'];nr=np.zeros_like(p);key=np.round(p,5);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.reshape(-1);fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);acu=np.zeros((inv.max()+1,3))
                    for c in range(3):np.add.at(acu,inv[f[:,c]],fn)
                    nr=acu[inv];nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-12;P.append(p);F.append(f+o);Uv.append(q['uv']);Wt.append(q['w']);Nr.append(nr);o+=len(p)
                P=np.concatenate(P);F=np.concatenate(F);Uv=np.concatenate(Uv);Wt=np.concatenate(Wt)[:,perm];Nr=np.concatenate(Nr);Uv[:,1]=1-Uv[:,1]
                j=np.argsort(-Wt,1)[:,:4];w=np.take_along_axis(Wt,j,1);w/=np.maximum(w.sum(1,keepdims=True),1e-9)
                occ={'head','hands','base','coat'}|{part};c=ao(P,Nr,occ) if mat not in('eye','brow','lash') and part!='cape' else np.ones(len(P))
                if mat not in mats:mats.append(mat)
                col=np.c_[np.stack([c]*3,1)*255,np.full(len(P),255)].astype(np.uint8)
                pr.append(dict(attributes=dict(POSITION=ac(P.astype(np.float32),5126,'VEC3',34962,True),NORMAL=ac(Nr.astype(np.float32),5126,'VEC3',34962),TEXCOORD_0=ac(Uv.astype(np.float32),5126,'VEC2',34962),COLOR_0=ac(col,5121,'VEC4',34962,norm=True),JOINTS_0=ac(j.astype(np.uint8),5121,'VEC4',34962),WEIGHTS_0=ac(w.astype(np.float32),5126,'VEC4',34962)),indices=ac(F.reshape(-1).astype(np.uint32),5125,'SCALAR',34963),material=mats.index(mat)))
            meshes.append(dict(name=part,primitives=pr));nodes.append(dict(name='P_'+part,mesh=len(meshes)-1,skin=0))
        nn=len(U);tris=sum(acc[p['indices']]['count']//3 for m in meshes for p in m['primitives'])
        g=dict(asset=dict(version='2.0',generator='unhae'),scene=0,scenes=[dict(nodes=[0]+list(range(nn,len(nodes))))],nodes=nodes,meshes=meshes,skins=[dict(joints=list(range(nn)),inverseBindMatrices=ib,skeleton=0)],materials=[dict(name=m,doubleSided=True) for m in mats],accessors=acc,bufferViews=bv,buffers=[dict(byteLength=len(bin_))])
        js=json.dumps(g,separators=(',',':')).encode();js+=b' '*(-len(js)%4);bin_+=b'\0'*(-len(bin_)%4)
        open(f'{out}/{name}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(bin_))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(bin_),0x004E4942)+bin_);print(name,tris,'tris',(len(js)+len(bin_))//1024,'KB',{m['name']:sum(acc[p['indices']]['count']//3 for p in m['primitives']) for m in meshes})
if __name__=='__main__':
    import sys,os
    TILE.update(lash=1,knot=.3,felt=.3);os.makedirs('out',exist_ok=True);sel=sys.argv[1:] or ['mk','mc','mj','fk','fc','fj']
    write({q:build(q[0],q[1]) for q in sel},'out')
