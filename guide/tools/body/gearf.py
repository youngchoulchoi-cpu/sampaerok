import bpy, numpy as np, pickle, json, struct
from scipy.spatial import cKDTree
B=pickle.load(open('body.pkl','rb'));B['f']=pickle.load(open('body_f2.pkl','rb'))['f'];HX='/home/claude/ext/hz_import_environment/data/input/equipment/';MHD='/home/claude/ext/mh/makehuman/data/'
PI=np.pi;V=lambda *a:np.array(a,float)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
TILE=dict(skin=1,hair=1,eye=1,brow=1,cloth=.5,silk=.5,leather=.5,fur=.3,lam=.2,scale=.2,brig=.24,lace=.2,steel=.5,gold=.4,mask=.5)
def neckline(o):
    # 목은 가늘고 길게, 승모근은 낮춰 어깨까지 한 줄로 흐르게. 얼굴과 뼈대는 그대로
    v=o['v'];n=list(o['names']);W=o['W'];sh=o['H']['DEF-upper_arm.L'][1];nc=sh+.071;x=np.abs(v[:,0]);y=v[:,1];hw=W[:,n.index('DEF-head')];hd=W[:,[i for i,m in enumerate(n) if 'hand' in m or 'f_' in m or 'thumb' in m or 'forearm' in m]].sum(1)
    b=ss(nc-.045,nc+.005,y)*(1-ss(nc+.052,nc+.085,y))*(1-ss(.35,.85,hw))*(hd<.1);zc=np.interp(y,[sh,nc,nc+.08],[.010,.020,.040])
    k=1-.045*b*(1-ss(.055,.10,x));v[:,0]*=k;v[:,2]=zc+(v[:,2]-zc)*(1-.025*b*(1-ss(.055,.10,x)))
    x_=np.abs(v[:,0]);v[:,1]-=.0065*ss(.036,.066,x_)*(1-ss(.080,.135,x_))*ss(sh+.022,sh+.050,y)*(1-ss(nc+.030,nc+.060,y))*(hd<.1)
    # 어깨세모근: 어깨 끝을 채워 목에서 내려온 선이 거의 수평으로 이어지게 함
    v[:,1]+=.0075*np.exp(-((x_-.150)/.034)**2)*np.clip((y-sh-.004)/.034,0,1)*(hd<.5)
def softarm(o,it=14):
    v=o['v'];n=list(o['names']);W=o['W'];qs=o['G']['body'];nb={}
    for q in qs:
        l=[i for i,_ in q]
        for k in range(len(l)):a,b=l[k],l[(k+1)%len(l)];nb.setdefault(a,set()).add(b);nb.setdefault(b,set()).add(a)
    sh=o['H']['DEF-upper_arm.L'][1];x=np.abs(v[:,0]);am=np.exp(-((x-.165)/.050)**2)*ss(sh-.16,sh-.10,v[:,1])*(v[:,1]<sh+.09);ids=[i for i in nb if am[i]>.05]
    for _ in range(it):
        N={i:W[list(nb[i])].mean(0) for i in ids}
        for i in ids:W[i]=W[i]*(1-.6*am[i])+N[i]*.6*am[i]
    W/=W.sum(1,keepdims=True)
B['f']['v0']=B['f']['v'].copy();B['f']['W0']=B['f']['W'].copy();neckline(B['f']);softarm(B['f'])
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
    def cut(s,part,mat,verts_mask,g,off=0.):
        # 몸 표면에서 g>0 인 곳만 남기고 경계를 매끈하게 잘라 냄
        vt=s.b['vt'];nm=np.zeros_like(s.v);qs=s.b['G']['body'];idx={};p=[];uvs=[];w=[];f=[]
        for q in qs:
            a=[i for i,_ in q];x=np.cross(s.v[a[2]]-s.v[a[0]],s.v[a[3 if len(a)>3 else 1]]-s.v[a[1]])
            for i in a:nm[i]+=x
        nm/=np.linalg.norm(nm,axis=1,keepdims=True)+1e-9
        def vid(a,b=None):
            k=a if b is None else (min(a,b),max(a,b))
            if k not in idx:
                idx[k]=len(p)
                if b is None:i,t=a;p.append(s.v[i]+nm[i]*off);uvs.append(vt[t]);w.append(s.W[i])
                else:
                    (i,ti),(j,tj)=k;r=g[i]/(g[i]-g[j]);n_=nm[i]*(1-r)+nm[j]*r;p.append(s.v[i]*(1-r)+s.v[j]*r+n_*off);uvs.append(np.array(vt[ti])*(1-r)+np.array(vt[tj])*r);w.append(s.W[i]*(1-r)+s.W[j]*r)
            return idx[k]
        for q in qs:
            if not all(verts_mask[i] for i,_ in q) or not any(g[i]>0 for i,_ in q):continue
            l=[];q=[tuple(c) for c in q]
            for k in range(len(q)):
                a,b=q[k],q[(k+1)%len(q)]
                if g[a[0]]>0:l.append(vid(a))
                if (g[a[0]]>0)!=(g[b[0]]>0):l.append(vid(a,b))
            f+=[(l[0],l[k],l[k+1]) for k in range(1,len(l)-1)]
        w=np.array(w);w=w/w.sum(1,keepdims=True);s.add(part,mat,p,f,uvs,w);return np.array(p)
    def subfine(s,part,mat,verts_mask,reg,disp,n=5):
        # reg 안의 면은 n×n 으로 잘게 나눠 둥글게 펴고(퐁 테셀레이션) disp 만큼 살을 돋우거나 깎음. 바깥은 sub 와 같음
        vt=s.b['vt'];nm=np.zeros_like(s.v);qs=[q for q in s.b['G']['body']]
        for q in qs:
            a=[i for i,_ in q];x=np.cross(s.v[a[2]]-s.v[a[0]],s.v[a[3 if len(a)>3 else 1]]-s.v[a[1]])
            for i in a:nm[i]+=x
        nm/=np.linalg.norm(nm,axis=1,keepdims=True)+1e-9
        inn=[q for q in qs if all(verts_mask[i] for i,_ in q)];R_=[len(q)==4 and all(reg[i] for i,_ in q) for q in inn];ec={}
        for q,r in zip(inn,R_):
            for k in range(len(q)):
                a,b=q[k][0],q[(k+1)%len(q)][0];e=(min(a,b),max(a,b));ec.setdefault(e,[]).append(r)
        p=[];uvs=[];w=[];f=[];idx={};fx={}
        for q,r in zip(inn,R_):
            i0=[i for i,_ in q];t0=[c for _,c in q]
            if not r:
                l=[]
                for i,c in q:
                    if (i,c) not in idx:idx[(i,c)]=len(p);p.append(s.v[i]);uvs.append(vt[c]);w.append(s.W[i])
                    l.append(idx[(i,c)])
                f+=[(l[0],l[1],l[2])]+([(l[0],l[2],l[3])] if len(l)>3 else []);continue
            fre=[]
            for k in range(4):
                a,b=i0[k],i0[(k+1)%4];fre.append(len(ec[(min(a,b),max(a,b))])<2 or not all(ec[(min(a,b),max(a,b))]))
            c_=nm[i0]@nm[i0].T;al=.65*float(ss(.45,.85,c_.min())) # 접히는 곳(겨드랑이)은 부풀리지 않음
            o=len(p)
            for jj in range(n+1):
                for ii in range(n+1):
                    a,b=ii/n,jj/n;B=np.array([(1-a)*(1-b),a*(1-b),a*b,(1-a)*b]);q0=B@s.v[i0];N_=B@nm[i0];N_/=np.linalg.norm(N_)
                    pr=sum(B[k]*(q0-((q0-s.v[i0[k]])@nm[i0[k]])*nm[i0[k]]) for k in range(4))
                    edge=(jj==0 and fre[0]) or (ii==n and fre[1]) or (jj==n and fre[2]) or (ii==0 and fre[3])
                    P=q0 if edge else q0*(1-al)+pr*al;fx.update({len(p):N_} if edge else {});p.append(P if edge else P+N_*disp(P));uvs.append(B@np.array([vt[c] for c in t0]));w.append(B@s.W[i0])
            for jj in range(n):
                for ii in range(n):
                    a=o+jj*(n+1)+ii;f+=[(a,a+1,a+n+2),(a,a+n+2,a+n+1)]
            if any(fre): # 팔을 굽히면 잘게 나눈 면과 큰 면 사이가 실금처럼 벌어지므로 바로 밑에 큰 면을 한 장 받침
                o=len(p)
                for i,c in q:fx[len(p)]=nm[i];p.append(s.v[i]-nm[i]*.0016);uvs.append(vt[c]);w.append(s.W[i])
                f+=[(o,o+1,o+2),(o,o+2,o+3)]
        w=np.array(w);w=w/w.sum(1,keepdims=True);s.add(part,mat,p,f,uvs,w);s.P[-1]['fx']=fx;return np.array(p)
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
def heart(sh,k,lo=.098,up=.034,bk=.10): # 가슴선: 두 봉우리와 가운데 골, 등은 깊게 파임
    def yt(a):
        a=(a+PI)%(2*PI)-PI;b=np.abs(a);return sh-lo*k+.020*np.exp(-((b-.62)/.62)**4)+up*np.exp(-((b-.50)/.36)**2)-.012*np.exp(-(a/.13)**2)+.020*np.exp(-((b-1.45)/.40)**2)-(bk-.05)*np.clip((b-1.9)/1.2,0,1)**2
    return yt
def slice_r(s,y,A,zc): # 높이 y에서 몸을 수평으로 자른 진짜 살 표면까지의 거리
    if not hasattr(s,'_tr'):
        aw=np.zeros(len(s.v));aw[s.body]=s.armw;T=[]
        for q in s.b['G']['body']:
            l=[i for i,_ in q]
            if max(aw[i] for i in l)>.55:continue
            T.append(l[:3]);len(l)>3 and T.append([l[0],l[2],l[3]])
        s._tr=s.v[np.array(T)]
    T=s._tr;k=(T[:,:,1].min(1)<=y)&(T[:,:,1].max(1)>y);T=T[k];S=[]
    for a_,b_ in((0,1),(1,2),(2,0)):
        p,q=T[:,a_],T[:,b_];d=(p[:,1]-y)*(q[:,1]-y)<0;f_=np.where(d,(y-p[:,1])/np.where(np.abs(q[:,1]-p[:,1])<1e-9,1,q[:,1]-p[:,1]),0);S.append((d,p+(q-p)*f_[:,None]))
    P0=[];P1=[]
    for i in range(len(T)):
        h=[S[c][1][i] for c in range(3) if S[c][0][i]]
        if len(h)>=2:P0.append(h[0]);P1.append(h[1])
    P0=np.array(P0)[:,[0,2]]-[0,zc];P1=np.array(P1)[:,[0,2]]-[0,zc];o=np.full(len(A),np.nan)
    for j,a in enumerate(A):
        dx,dz=np.sin(a),np.cos(a);c0=P0[:,0]*dz-P0[:,1]*dx;c1=P1[:,0]*dz-P1[:,1]*dx;m=c0*c1<=0;w=np.where(np.abs(c0-c1)<1e-9,0,c0/np.where(np.abs(c0-c1)<1e-9,1,c0-c1));X=P0+(P1-P0)*w[:,None];rr=X[:,0]*dx+X[:,1]*dz;m&=rr>0
        if m.any():o[j]=rr[m].max()
    return o
def hugw(s,top,L,amt=.92): # 허리는 살과 똑같이 움직이고 아래로 갈수록 허벅지를 따라감
    base=s.skw(top,L,amt)
    def w(P):
        d,i=s.tree.query(P,k=14);q=1/(d+.010);q/=q.sum(1,keepdims=True);B=(s.bw[i]*q[:,:,None]).sum(1);B/=B.sum(1,keepdims=True);k=(.30+.70*ss(top-.20,top-.06,P[:,1]))[:,None];return B*k+base(P)*(1-k)
    return w
def fitk(s,part,mat,top,bot,a0=0.,a1=2*PI,off=(.0045,.0110),fl=.008,rows=18,n=64,trim='gold',tr=.0030,ruch=0.,frill=0.,add=0.,op=0.,ts=.42): # op: 옆선이 ts 아래에서 가늘게 벌어지는 폭(라디안)
    from scipy.ndimage import gaussian_filter as _g2
    zc=s.tor[np.abs(s.tor[:,1]-top)<.05][:,2].mean();full=a1-a0>6.28;N=96;AA=np.linspace(-PI,PI,N+1)[:-1];yy=np.linspace(bot-.01,top+.012,34)
    R=np.array([slice_r(s,y,AA,zc) for y in yy]);
    for r in R:
        m=np.isnan(r);r[m]=np.interp(AA[m],AA[~m],r[~m],period=2*PI)
    # 다리 사이와 엉덩이 골은 천이 팽팽하게 건너감: 각 높이에서 볼록하게 감쌈
    from scipy.spatial import ConvexHull
    for j,y in enumerate(yy):
        P=np.c_[R[j]*np.sin(AA),R[j]*np.cos(AA)];h=P[ConvexHull(P).vertices];h=np.r_[h,h[:1]];o=np.zeros(N)
        for i,a in enumerate(AA):
            dx,dz=np.sin(a),np.cos(a);c=h[:,0]*dz-h[:,1]*dx;b=-9
            for e in range(len(h)-1):
                if c[e]*c[e+1]<=0 and abs(c[e]-c[e+1])>1e-12:
                    w=c[e]/(c[e]-c[e+1]);q=h[e]+(h[e+1]-h[e])*w;b=max(b,q[0]*dx+q[1]*dz)
            o[i]=b
        k=ss(top-.030,top-.095,y);R[j]=R[j]*(1-k)+np.maximum(o,R[j])*k
    lo=np.maximum.accumulate(R[::-1],0)[::-1];k=ss(s.hip-.02,s.hip-.10,yy)[:,None];R=R*(1-k)+np.maximum(R,np.minimum(lo,R+.012))*k # 엉덩이 아래로는 천이 곧게 떨어짐
    R=_g2(R,(1.0,.8),mode=('nearest','wrap'));A0_=np.linspace(a0,a1,n+1);am_=(a0+a1)/2;wf=hugw(s,top,top-bot);G_=[]
    for j in range(rows):
        t=j/(rows-1);y=top+(bot-top)*t;A=am_+(A0_-am_)*(1-op*max(0,(t-ts)/(1-ts))**.75/max((a1-a0)/2,1e-6));f=np.array([np.interp(y,yy,R[:,i]) for i in range(N)]);r=np.interp((A+PI)%(2*PI)-PI,AA,f,period=2*PI)+off[0]+(off[1]-off[0])*ss(0,.55,t)+fl*t**2.2+add
        if ruch:r=r+ruch*np.sin(t*62+1.7*np.sin(A*2.+.6)+.9*np.sin(A*5.))*ss(.02,.12,t)*(1-ss(.90,.99,t))*(.55+.45*np.sin(A*3.+t*9))
        if frill:kf=ss(1-frill,1,t);r=r+kf*(.020+.0085*np.sin(A*34+.5*np.sin(A*5)))
        G_.append(np.stack([r*np.sin(A),np.full(n+1,y),zc+r*np.cos(A)],1))
    g=np.array(G_)[::-1];f=[]
    for j in range(rows-1):
        for i in range(n):q=j*(n+1)+i;f+=[(q,q+1,q+n+2),(q,q+n+2,q+n+1)]
    du=np.cumsum(np.r_[0,np.linalg.norm(np.diff(g[rows//2],axis=0),axis=1)]);dv=np.linspace(0,top-bot,rows)
    if full:du*=max(1,round(du[-1]/TILE[mat]))*TILE[mat]/du[-1]
    s.add(part,mat,g.reshape(-1,3),f,np.array([[a,b] for b in dv for a in du]),wf(g.reshape(-1,3)))
    if trim:
        s.tube(part,trim,g[0],tr,wf)
        if not full:s.tube(part,trim,g[:,0],tr,wf);s.tube(part,trim,g[:,-1],tr,wf)
    def surf(y,o,a): # 허리띠가 얹힐 자리
        f=np.array([np.interp(y,yy,R[:,i]) for i in range(N)]);r=np.interp((a+PI)%(2*PI)-PI,AA,f,period=2*PI)+off[0]+o;return V(r*np.sin(a),y,zc+r*np.cos(a))
    return surf,wf
def sidetie(s,sf,wf,ac,y,knot=0,mat='silk'):
    # 골반 옆 끈: 앞판과 뒤판을 잇는 가는 끈 두 줄과 매듭
    for d in(.0035,-.0035):s.tube('base',mat,np.array([sf(y+d*(1-abs(u)**3),.0032,ac+u*.62) for u in np.linspace(-1,1,25)]),.0017,wf,n=6)
    if knot is None:return
    a=knot or ac;c=sf(y,.0050,a);T=V(np.cos(a),0,-np.sin(a));O=V(np.sin(a),0,np.cos(a));s.lathe('base','gold',[(.0012,.0034),(.0040,.0018),(.0046,0),(.0030,-.0016)],c,O,wf,10)
    for e in(1,-1):
        s.tube('base',mat,np.array([c+T*e*.013*np.sin(q)+V(0,-.004+.007*np.sin(2*q)*.8-.006*np.sin(q),0)+O*.002*np.sin(q) for q in np.linspace(0,PI,13)]),.0014,wf,n=5)
        s.tube('base',mat,np.array([c,c+T*e*.004+V(0,-.018,0)+O*.0015,c+T*e*.006+V(0,-.040-.006*e,0)]),.0014,wf,n=5);s.lathe('base','gold',[(.0008,.007),(.0026,.004),(.0028,0),(.0012,-.004)],c+T*e*.006+V(0,-.044-.006*e,0),V(0,1,0),wf,8)
def lacing(s,sf,wf,ac,top,bot,op,ts=.46,n=5,mat='gold'):
    L=top-bot;w=lambda t:op*ss(ts,1,t)+.055;P=lambda t,e:sf(top-L*t,.0075,ac+e*w(t));T=np.linspace(ts-.06,.93,n+1)
    for i in range(n):
        for e in(1,-1):
            a,b=P(T[i],e),P(T[i+1],-e);m=(a+b)/2;o=sf(top-L*(T[i]+T[i+1])/2,.0095,ac);q=[a,(a+m)/2*.5+(a+o)/2*.5,m*.35+o*.65,(b+m)/2*.5+(b+o)/2*.5,b];s.tube('base',mat,np.array(q),.0017,wf,n=5)
    for t in T:
        for e in(1,-1):
            p=P(t,e);s.lathe('base','gold',[(.0014,.0022),(.0042,.0016),(.0050,0)],p,V(np.sin(ac),0,np.cos(ac)),wf,8)
    # 아래에서 묶어 늘어뜨린 끈 두 가닥
    for e in(1,-1):
        a=P(T[-1],e);b=sf(top-L*.99,.010,ac+e*.02);s.tube('base',mat,np.array([a,(a+b)/2+V(0,.003,0),b,b+V(np.sin(ac)*.004,-.030,np.cos(ac)*.004),b+V(np.sin(ac)*.002+e*.004,-.062-.008*e,np.cos(ac)*.002)]),.0017,wf,n=5);s.lathe('base','gold',[(.0012,.012),(.0034,.008),(.0040,0),(.0020,-.006)],b+V(np.sin(ac)*.002+e*.004,-.068-.008*e,np.cos(ac)*.002),V(0,1,0),wf,8)
def topf(s,part,mat,bot,yt,off,wf,trim=None,n=56,m=16,tr=.005):
    A=np.linspace(0,2*PI,n+1);yy=np.linspace(bot-.02,s.shY+.09,46);tab=[]
    for y in yy:
        q=s.tor[np.abs(s.tor[:,1]-y)<.04];zc=q[:,2].mean() if len(q) else 0;tab.append((zc,s.rad(s.tor,y,A)))
    Z=np.array([t[0] for t in tab]);R=np.array([t[1] for t in tab]);X_=np.array([slice_r(s,y,A,z) for y,z in zip(yy,Z)]);X_=np.where(np.isnan(X_),R,X_);X_=np.minimum(X_,R+.004)
    from scipy.ndimage import gaussian_filter as _g2;X_=_g2(X_,(.6,.7),mode=('nearest','wrap'));R=np.maximum(X_,_g2(R,(1,1),mode=('nearest','wrap'))*.55+X_*.45)
    # 천은 가슴 아래로 움푹 꺼지지 않고 허리까지 팽팽하게 이어짐
    from scipy.ndimage import gaussian_filter1d as gf;st_=(yy[1]-yy[0]);Rs=gf(np.maximum(R,gf(R,.030/st_,axis=0,mode='nearest')),.022/st_,axis=0,mode='nearest');R0_=X_;R=np.maximum(R*.62+Rs*.38,R-.003);R=gf(R,1.1,axis=1,mode='wrap')
    o=off if callable(off) else (lambda y,a:off);P=[]
    for j in range(m+1):
        r=[]
        for i,a in enumerate(A):
            y=bot+(yt(a)-bot)*(j/m);z=np.interp(y,yy,Z);hg=ss(.42,.92,j/m);q=np.interp(y,yy,R[:,i])*(1-hg)+np.interp(y,yy,R0_[:,i])*hg+o(y,a)*(1-.30*hg);r.append((q*np.sin(a),y,z+q*np.cos(a)))
        P.append(r)
    inn=[]
    for i,a in enumerate(A):
        x=np.array(P[-1][i]);c=np.array([0,x[1],np.interp(x[1],yy,Z)]);d=x-c;inn.append(x-d/np.linalg.norm(d)*.009-V(0,.004,0))
    P.append(inn);g=np.array(P);f=[]
    for j in range(m+1):
        for i in range(n):q=j*(n+1)+i;f+=[(q,q+1,q+n+2),(q,q+n+2,q+n+1)]
    du=np.cumsum(np.r_[0,np.linalg.norm(np.diff(g[m//2],axis=0),axis=1)]);du*=max(1,round(du[-1]/TILE[mat]))*TILE[mat]/du[-1];dv=np.cumsum(np.r_[0,np.linalg.norm(np.diff(g,axis=0),axis=2).mean(1)])
    p=g.reshape(-1,3);s.add(part,mat,p,np.array(f),np.array([[a,b] for b in dv for a in du]),wf(p),ctr=np.c_[np.zeros(len(p)),p[:,1],np.full(len(p),s.tor[:,2].mean())])
    if trim:s.tube(part,trim,g[m]*[1.004,1,1.004],tr,wf,closed=True)
    return g
def skinuv(s,k0,scale):
    q=s.P[k0];q['uv']=q['uv']*TILE[q['mat']]*scale/TILE[q['mat']]
def yoke(s,nation,sh,k,ncol,yt,rig):
    from scipy.ndimage import gaussian_filter as G
    arm=s.bw[:,[i for i,m in enumerate(s.n) if 'arm' in m or 'hand' in m or 'DEF-shoulder' in m]].sum(1);bp=s.bv[(arm<.5)&(s.bv[:,1]>sh-.22)&(np.abs(s.bv[:,0])<.17)];top=ncol+.010
    NU,NV=48,30;zc=lambda y:np.interp(y,[sh-.12,sh,ncol],[s.tor[:,2].mean(),s.tor[:,2].mean()-.004,bp[np.abs(bp[:,1]-ncol)<.02][:,2].mean()])
    # u: 왼쪽 -1 ~ 오른쪽 1, v: 위 0 ~ 아래 1. 위는 목둘레, 아래는 가슴선
    A=np.zeros((NV+1,NU+1));Y=A.copy();R=A.copy()
    for j in range(NV+1):
        v=j/NV
        for i in range(NU+1):
            u=2*i/NU-1;w=1.35*(1-v)**1.6+.92*v**.8 if nation!='c' else 1.55*(1-v)**1.5+1.02*v**.8;a=u*w;A[j,i]=a;yb=yt(a)-.034;Y[j,i]=top+(yb-top)*v
    for j in range(NV+1):
        for i in range(NU+1):
            y=Y[j,i];q=bp[np.abs(bp[:,1]-y)<.022];z=zc(y);d=np.stack([np.sin(A[j,i]),np.cos(A[j,i])]);p=np.stack([q[:,0],q[:,2]-z]);al=d@p;pe=np.abs(p[0]*d[1]-p[1]*d[0]);m=(pe<.020)&(al>0);R[j,i]=al[m].max() if m.any() else np.nan
    # 빈 곳은 옆 값으로 메우고 매끈하게
    for _ in range(40):
        m=np.isnan(R)
        if not m.any():break
        Q=np.pad(R,1,mode='edge');n_=np.nanmean(np.stack([Q[:-2,1:-1],Q[2:,1:-1],Q[1:-1,:-2],Q[1:-1,2:]]),0);R[m]=n_[m]
    R=np.maximum(G(R,(2.2,3.4),mode='nearest'),G(R,1.4,mode='nearest')-.0012);R=G(R,(1.2,2.2),mode='nearest')
    def P(u,v,o):
        i=np.clip((u+1)/2*NU,0,NU-1e-6);j=np.clip(v*NV,0,NV-1e-6);a,b=int(i),int(j);f,g=i-a,j-b;L=lambda M:(M[b,a]*(1-f)+M[b,a+1]*f)*(1-g)+(M[b+1,a]*(1-f)+M[b+1,a+1]*f)*g;aa,y,r=L(A),L(Y),L(R)+o;return V(r*np.sin(aa),y,zc(y)+r*np.cos(aa))
    edge=lambda u,o,v0=0,v1=1,n=22:np.array([P(u,t,o) for t in np.linspace(v0,v1,n)])
    # 쇄골과 어깨선이 드러나게 목 가리개를 걷고 가는 끈만 남김. pk: 가슴 봉우리 쪽 각도
    def strap(u0,v0,u1,v1,o,r,mat='gold',bow=0.):return s.tube('base',mat,np.array([P(u0+(u1-u0)*t+bow*np.sin(np.pi*t),v0+(v1-v0)*t,o) for t in np.linspace(0,1,30)]),r,rig,n=6,flat=.6)
    if nation=='c':
        # 홀터: 목에서 가슴 봉우리로 갈수록 넓어지는 비단 두 폭. 가운데와 어깨는 비움
        for e in(1,-1):
            cn=lambda v:.30+.12*v-.08*np.sin(np.pi*v);wd=lambda v:.075+.115*v**1.5
            s.panel('base','silk',lambda u,v,e=e:P(e*(cn(v)+wd(v)*(2*u-1)),v*.86,(.0050+.0012*np.sin(np.pi*u))*(1-.7*ss(.86,1,v))),12,26,rig,th=.0026,flip=e<0)
            for d in(1,-1):s.tube('base','gold',np.array([P(e*(cn(v)+wd(v)*d),v*.86,.0062*(1-.6*ss(.86,1,v))) for v in np.linspace(0,1,28)]),.0018,rig,n=5)
    elif nation=='k':pass # 어깨와 쇄골을 다 드러낸 일자 넥라인: 목과 어깨에 아무것도 두지 않음
    else:
        # 목 옆에서 반대쪽 가슴으로 엇갈리는 끈
        for e,o in((-1,.0040),(1,.0072)):
            strap(e*.62,.0,-e*.40,1.0,o,.0028,'silk');strap(e*.70,.0,-e*.48,1.0,o,.0014,'gold')
        s.lathe('base','gold',[(.001,.0060),(.0062,.0036),(.0074,0)],P(0,.60,.0098),V(0,.25,1),rig,12)
def clavi(s):
    # 쇄골: 안쪽 끝 마디 → 앞으로 볼록 → 뒤로 오목한 S자 뼈, 위쪽 깊은 웅덩이, 목 아래 패인 곳, 목빗근 두 줄 (미터)
    v=s.v;H=s.H;jx,jy=abs(H['DEF-upper_arm.L'][0]),H['DEF-upper_arm.L'][1];kx=jx/.157;bi=np.array(sorted({i for q in s.b['G']['body'] for i,_ in q}));bp=v[bi]
    cx=np.array([0,.014,.040,.070,.100,.130,.158])*kx;cy=jy+np.array([.014,.017,.020,.023,.029,.036,.040])
    def fz(a,b):
        d=np.hypot(np.abs(bp[:,0])-a,bp[:,1]-b)+(bp[:,2]<0)*9;o=np.argsort(d)[:6];w=1/(d[o]+.002)**2;return (bp[o,2]*w).sum()/w.sum()
    cz=np.array([fz(a,b) for a,b in zip(cx,cy)]);sl=np.clip([(fz(a,b+.014)-fz(a,b-.014))/.028 for a,b in zip(cx,cy)],-3,0);g=lambda d,w:np.exp(-(d/w)**2)
    def h(P):
        x=abs(P[0]);u=x/kx;yc,zc,m=(np.interp(x,cx,q) for q in(cy,cz,sl));d=((P[1]-yc)+(P[2]-zc)*m)/np.sqrt(1+m*m);bk=ss(-.04,-.01,P[2])
        env=ss(.006,.022,u)*(1-ss(.078,.118,u));wd=.0078-.0014*np.sin(np.clip(u/.15,0,1)*np.pi)
        r=.0052*g(d,wd*1.18)*env*(1-.45*ss(.05,.11,u))
        r-=.0088*g(d-.0215,.0150)*env*(.40+.60*g(u-.058,.030))
        r-=.0030*g(d+.0200,.0120)*env*(.35+.65*ss(.04,.08,u))
        r+=.0026*g(u-.021,.0100)*g(d,.0100)
        r-=.0075*g(x,.0115*kx)*g(P[1]-jy-.031,.0125)
        q=P[1]-(jy+.030);r+=.0038*g(u-(.0165+.42*q),.0080)*ss(.0,.014,q)*(1-ss(.060,.095,q))
        return r*bk
    return h
def fbase(s,nation,W,hip,sh,kn,ncol,k,chin):
    v=s.v;y=v[:,1];x=np.abs(v[:,0]);n=s.n;arm=s.W[:,[i for i,m in enumerate(n) if 'upper_arm' in m or 'forearm' in m or 'DEF-shoulder' in m]].sum(1);hand=s.W[:,[i for i,m in enumerate(n) if 'hand' in m or 'f_' in m or 'thumb' in m]].sum(1);hw=s.W[:,s.ix['DEF-head']]+s.W[:,s.ix['DEF-neck']];leg=s.W[:,[s.ix[f'DEF-{p}.{S}'] for p in('thigh','shin') for S in'LR']].sum(1)
    rig=lambda P:s.wn(P,k=10,noarm=True)
    # 살갗: 어깨·쇄골·팔과 허벅지. 옷에 덮이는 가슴과 배, 골반은 만들지 않음
    hd1=s.W[:,s.ix['DEF-head']];m=((y>sh-.150)&(hd1<.62)&(y<ncol+.115))|((arm>.4)&(y>sh-.28))|((arm>.3)&(x>.2));m&=~(hand>.62);az=np.arctan2(v[:,0],v[:,2]-.01);_y=heart(sh,k);m&=(arm>.4)|(y>np.array([_y(a_)-.050 for a_ in az]));s.subfine('base','skin',m,(x<.285)&(hd1<.62),clavi(s),4)
    # 윗옷 속에 들어가는 살은 살짝 안으로 넣어 옷 위로 비어져 나오지 않게 함
    q=s.P[-1];p_=q['p'];a_=np.arctan2(p_[:,0],p_[:,2]-.01);yl_=np.array([_y(c) for c in a_])-.004;ar_=q['w'][:,[i for i,m_ in enumerate(n) if 'upper_arm' in m_ or 'forearm' in m_]].sum(1);d_=np.c_[p_[:,0],p_[:,1]*0,p_[:,2]-.01];d_/=np.linalg.norm(d_,axis=1,keepdims=True)+1e-9;f_=q['f'];_,iv_=np.unique(np.round(p_,5),axis=0,return_inverse=True);iv_=iv_.reshape(-1);ac_=np.zeros((iv_.max()+1,3));fn_=np.cross(p_[f_[:,1]]-p_[f_[:,0]],p_[f_[:,2]]-p_[f_[:,0]])
    for c in range(3):np.add.at(ac_,iv_[f_[:,c]],fn_)
    nr_=ac_[iv_];nr_/=np.linalg.norm(nr_,axis=1,keepdims=True)+1e-12;nr_*=np.sign((nr_*d_).sum(1).mean()) # 가슴 윗면은 거의 위를 보므로 살 표면의 수직 방향으로 넣어야 옷 밑으로 들어감
    p_-=nr_*(.0120*ss(-.007,.004,yl_-p_[:,1])*(1-ss(.150,.178,np.abs(p_[:,0]))))[:,None]
    hid=(p_[:,1]<yl_-.007)&((np.abs(p_[:,0])<.158)&(ar_<.8)|(np.abs(p_[:,0])<.215)&(p_[:,1]<sh-.060));q['f']=q['f'][~hid[q['f']].all(1)]
    ys=hip-.212;HE=.058;yl=ys;s.sub('base','skin',(y<hip+.080)&(y>yl-.03)&(arm<.1)&(hand<.1))
    tt=lambda S,yy:(s.H[f'DEF-thigh.{S}'][1]-yy)/(s.H[f'DEF-thigh.{S}'][1]-s.H[f'DEF-shin.{S}'][1])
    ts=lambda S,yy:(s.H[f'DEF-shin.{S}'][1]-yy)/(s.H[f'DEF-shin.{S}'][1]-s.H[f'DEF-foot.{S}'][1])
    # 드러난 허리와 배
    s.sub('base','skin',(y>hip-.012)&(y<W+.205)&(arm<.1)&(hand<.1)&(leg<.5))
    # 몸에 붙는 짧은 바지
    k0=len(s.P);z=v[:,2];zc=float(np.median(z[(np.abs(y-hip)<.03)&(arm<.1)&(hand<.1)]));bk=ss(-.015,.015,zc-z)
    # 속옷: 다리선은 앞과 옆에서 위로, 뒤는 엉덩이를 다 덮음
    lf=hip-.096+.109*ss(.028,.122,x);lb=hip-.112+.125*ss(.100,.150,x);tp=hip+.014+(.020+.012*bk)*(1-ss(.03,.130+.018*bk,x));s.cut('base','cloth' if nation!='j' else 'leather',(y<hip+.075)&(y>hip-.16)&(arm<.1)&(hand<.1),np.minimum(y-(lf*(1-bk)+lb*bk),tp-y),off=.0014);skinuv(s,k0,1.8)
    front=lambda y_,o=.03,a=0.:(lambda r,z:V(r*np.sin(a),y_,z+r*np.cos(a)))(s.rad(s.tor,max(y_,hip-.05),np.array([a]))[0]+o,s.tor[np.abs(s.tor[:,1]-max(y_,hip-.05))<.04][:,2].mean())
    # 윗옷
    yt=heart(sh,k,{'k':.070,'c':.074,'j':.072}[nation],.022)
    if 1:pass
    topf(s,'coat','silk',W+.158,yt,lambda y_,a:.0075+.004*ss(W+.02,hip,y_),rig,trim='gold',tr=.0042)
    # 가슴선을 따라 흐르는 금실 무늬와 어깨끈, 목걸이 띠
    yb=W+.158
    for e in(1,-1):
        for q0,q1,dy in():s.tube('coat','gold',np.array([front(yb+.010+dy*np.sin(t*PI*.95)**1.2+.012*np.sin(t*9),.0125,e*(q0+(q1-q0)*t)) for t in np.linspace(0,1,18)]),.0021*np.linspace(1.2,.5,18),rig,n=5)
        if 0:s.lathe('coat','gold',[(.001,.007),(.005,.005),(.0075,0)],front(yb+.050,.012,e*.46),V(e*.44,0,1),rig,10)
        if 0:
            A0=front(yt(.62)-.004,.010,e*.62);A2=front(yt(2.55)-.004,.010,e*2.55);A1=V(e*.092,sh+.052*k,-.012)
            s.tube('coat','silk',np.array([(1-t)**2*A0+2*t*(1-t)*(2*A1-.5*A0-.5*A2)+t*t*A2 for t in np.linspace(0,1,16)]),.0052,rig,flat=.45)
    if nation!='c':
        nk=lambda P:s.w1(P,neck=.75,sp3=.25);np_=s.bv[(s.bw[:,s.ix['DEF-neck']]>.25)|(s.bw[:,s.ix['DEF-head']]>.8)*(s.bv[:,1]<chin+.02)]
        if nation=='j': # 가는 초커: 목 살 표면을 그대로 따라 두름
            A_=np.linspace(0,2*PI,73);ys_=np.linspace(ncol+.012,ncol+.062,11);zz=np.array([s.bv[(np.abs(s.bv[:,1]-y_)<.008)&(np.abs(s.bv[:,0])<.075)&(s.bw[:,s.ix['DEF-head']]<.62)][:,2].mean() for y_ in ys_]);RR=np.array([slice_r(s,y_,A_,z_) for y_,z_ in zip(ys_,zz)]);RR=np.where(np.isnan(RR),np.nanmedian(RR),RR);RR=np.minimum(RR,.072)
            from scipy.ndimage import gaussian_filter as _g3;RR=_g3(RR,(1.0,1.4),mode=('nearest','wrap'));cy_=lambda a:ncol+.036-.008*np.cos(a)
            def ck(u,v,o=0.):a=(u-.5)*2*PI;y_=cy_(a)+(v-.5)*.0085;z_=np.interp(y_,ys_,zz);r_=np.interp(y_,ys_,np.array([np.interp((a)%(2*PI),A_,RR[q_]) for q_ in range(len(ys_))]))+.0046+o;return V(r_*np.sin(a),y_,z_+r_*np.cos(a))
            s.panel('base','silk',lambda u,v:ck(u,v),72,2,nk,th=.0016);s.lathe('base','gold',[(.001,.0052),(.0042,.0034),(.0052,0)],ck(.5,.5,.001),V(0,.1,1),nk,14)
    # 가슴에서 목까지 이어지는 앞판: 해동 비치는 레이스, 중원 물방울 트임의 비단, 부상 엇갈린 깃
    yoke(s,nation,sh,k,ncol,yt,rig)
    # 옷깃과 매듭: 나라마다 다름
    if nation=='k':
        for q,l in():s.panel('coat','silk',lambda u,w,q=q,l=l:front(W+.005-w*l*.8,.018+.022*w,(q+(u-.5)*.045*(1+.4*w))/.12),4,10,lambda P:s.w1(P,sp2=.5,sp1=1,hips=.6),th=.003)
    elif nation=='c':
        P=[front(sh-.10*k-.085*t,.014,.05+.62*t**1.4) for t in np.linspace(0,1,12)];s.tube('coat','gold',np.array(P),.0045,rig)
        for t in(.12,.42,.75):s.lathe('coat','gold',[(.001,.010),(.009,.007),(.013,0)],front(sh-.10*k-.085*t,.015,.05+.62*t**1.4),V(.2,0,1),rig,10)
    # 팔: 위팔은 맨살, 팔꿈치 위부터 손목까지 몸에 붙는 긴 장갑과 가는 금 팔찌
    for S in'LR':
        sg_=1 if S=='L' else -1;xa,xb,xh=[s.H[f'DEF-{q}.{S}'][0]*sg_ for q in('upper_arm','forearm','hand')];tg_={'k':.66,'c':.50,'j':.72}[nation];x0_=xa+(xb-xa)*tg_
        k0=len(s.P);s.sub('base',{'k':'boot','c':'stock','j':'boot'}[nation],(v[:,0]*sg_>x0_)&(arm>.35)&(hand<.60),off=.0032)
        if nation!='c':skinuv(s,k0,1.6)
        ring=lambda t_,o,mt,w_=.010:s.limb('base',mt,f'DEF-upper_arm.{S}',f'DEF-forearm.{S}',[(t_-w_*2.2,o-.004),(t_-w_,o),(t_+w_,o),(t_+w_*2.2,o-.004)])
        ring(tg_+.012,.0052,'gold',.009);ring({'k':.30,'c':.24,'j':.34}[nation],.0062,'gold',.010);ring({'k':.36,'c':.30,'j':.40}[nation],.0050,'gold',.005)
        for t_,o_ in((.90,.0062),(.95,.0050)):s.limb('base','gold',f'DEF-forearm.{S}',f'DEF-hand.{S}',[(t_-.016,o_-.004),(t_-.007,o_),(t_+.007,o_),(t_+.016,o_-.004)],wf=lambda P,S=S:s.w1(P,**{'fa'+S:1}))
        if nation=='j': # 장갑 바깥을 따라 엇갈린 끈
            pass
        # 다리: 해동 허벅지 장화, 중원 종아리 장화, 부상 검은 긴 버선
        th=lambda P,S=S:s.wn(P)
        sg=1 if S=='L' else -1;side=(v[:,0]*sg>0)&(leg>.3)&(hand<.1)
        band=lambda yy,o,w,mt:(s.limb('base',mt,f'DEF-thigh.{S}',f'DEF-shin.{S}',[(tt(S,yy+w)-.012,o-.004),(tt(S,yy+w),o+.005),(tt(S,yy-w),o+.005),(tt(S,yy-w)+.012,o-.004)]) if yy>kn+.02 else s.limb('base',mt,f'DEF-shin.{S}',f'DEF-foot.{S}',[(ts(S,yy+w)-.012,o-.004),(ts(S,yy+w),o+.005),(ts(S,yy-w),o+.005),(ts(S,yy-w)+.012,o-.004)]))
        fw=s.W[:,[s.ix[f'DEF-foot.{S}'],s.ix[f'DEF-toe.{S}']]].sum(1)
        fx=s.bv[(s.bw[:,s.ix[f'DEF-foot.{S}']]+s.bw[:,s.ix[f'DEF-toe.{S}']]>.5)];z0,z1=fx[:,2].min()-.008,fx[:,2].max()+.026
        dn=lambda z:-HE*ss(.20,.68,(z-z0)/(z1-z0))
        kb={'k':kn+.035,'c':.050,'j':ys-.004}[nation]
        # 비치는 스타킹과 레이스 띠, 가터 끈
        if nation!='j':
            m_=((v[:,0]*sg>-1e-6)&((leg+fw>.3)|(y>hip-.24))&(hand<.1)&(arm<.1)&(y<hip-.03)) if nation=='k' else ((v[:,0]*sg>0)&(leg+fw>.3)&(hand<.1)&(y<ys));q0=s.sub('base','stock',m_,off=.0020 if nation=='k' else .0030)
            if 1:
                P_=s.P[-1]['p'];P_=np.asarray(P_,float);wf_=s.P[-1]['w'][:,[s.ix[f'DEF-foot.{S}'],s.ix[f'DEF-toe.{S}']]].sum(1);P_[:,1]+=dn(P_[:,2])*np.clip(wf_*1.6-.3,0,1);s.P[-1]['p']=P_
            if nation=='c':band(ys-.010,.0012,.010,'silk');band(ys+.003,.0030,.0018,'gold') # 해동은 허리부터 발끝까지 한 장으로 이어진 스타킹
            for ax_ in((.055,.125) if nation=='c' else ()):
                pp=[]
                for yy in np.linspace(hip-.075,ys-.004,9):
                    q=s.bv[(np.abs(s.bv[:,1]-yy)<.022)&(np.abs(s.bv[:,0]*sg-ax_)<.022)];pp.append((sg*ax_,yy,q[:,2].max()+.0055))
                pp=np.array(pp);pp[:,2]=np.convolve(np.r_[pp[0,2],pp[:,2],pp[-1,2]],[.25,.5,.25],'valid');s.tube('base','silk',pp,.0040,lambda P:s.wn(P,noarm=True),flat=.4);s.lathe('base','gold',[(.001,.004),(.005,.003),(.006,0)],pp[-1]+V(0,.004,.003),V(0,0,1),lambda P:s.wn(P,noarm=True),8)
        # 몸에 붙는 장화
        if nation=='j':
            k0=len(s.P);s.sub('base','boot',(y<kb)&(y>.055)&side,off=.0050);skinuv(s,k0,1.6);band(kb-.004,.0058,.0024,'gold')
            if nation=='j':band(kn+.012,.0080,.0024,'gold');band(kn-.018,.0080,.0024,'gold')
            for yy in np.arange(.13,(kn-.05),.036): # 뒤 끈 장식
                q=s.bv[(np.abs(s.bv[:,1]-yy)<.02)&(s.bv[:,0]*sg>0)&(s.bw[:,s.ix[f'DEF-shin.{S}']]>.3)];cxs=(q[:,0].min()+q[:,0].max())/2;zz=q[:,2].min()-.009
                s.tube('base','gold',np.array([V(cxs-.013,yy+.010,zz+.004),V(cxs,yy,zz),V(cxs+.013,yy-.010,zz+.004)]),.0018,lambda P,S=S:s.w1(P,**{'s'+S:1}),n=4);s.tube('base','gold',np.array([V(cxs+.013,yy+.010,zz+.004),V(cxs,yy,zz-.001),V(cxs-.013,yy-.010,zz+.004)]),.0018,lambda P,S=S:s.w1(P,**{'s'+S:1}),n=4)
        if nation!='k':band(.112,.0085,.0040,'gold')
        # 굽 높은 구두: 앞코는 뾰족하고 뒤는 가는 굽
        prof=[];hh=s.H[f'DEF-foot.{S}'][1]
        for t in np.linspace(0,1,23):
            z=z0+(z1-z0)*t;q=fx[np.abs(fx[:,2]-min(z,z1-.034))<.025];cxx=(q[:,0].min()+q[:,0].max())/2;hwd=(np.ptp(q[:,0])/2+.0045)*(1-.80*ss(.66,1.02,t))*(1-.20*ss(.1,0,t))*(1-.10*np.exp(-((t-.42)/.14)**2));h=min(q[:,1].max()+.009,hh+.03)*(1-.45*ss(.74,1,t))
            if nation=='c':h*=1-.42*ss(.12,.30,t)*(1-ss(.58,.74,t))
            if t in(0,1):hwd*=.45
            a=np.linspace(0,2*PI,17);c=np.sin(a);d_=dn(z);prof.append(np.stack([cxx+hwd*np.sign(np.cos(a))*np.abs(np.cos(a))**.7,d_+.003+np.where(c>0,h*.35+(h*.65)*np.abs(c)**.8,h*.35*(1-np.abs(c)**.5)),np.full(17,z)],1))
        gg=np.array(prof);f=[];nn_=len(gg)-1
        for j in range(nn_):
            for i in range(16):q=j*17+i;f+=[(q,q+1,q+18),(q,q+18,q+17)]
        for e in(0,nn_):f+=[(e*17,e*17+i+1,e*17+i) if e else (0,i,i+1) for i in range(1,15)]
        fwt=lambda P:s.wn(np.c_[P[:,0],P[:,1]-dn(P[:,2]),P[:,2]]);s.add('base','boot',gg.reshape(-1,3),f,np.stack([gg.reshape(-1,3)[:,2],gg.reshape(-1,3)[:,1]],1),fwt(gg.reshape(-1,3)))
        s.tube('base','gold',np.array([gg[j][12]*[1,1,1]+V(0,.0005,0) for j in range(1,nn_)]),.0030,fwt,n=5)
        qh=fx[fx[:,2]<z0+.035];cxh=(qh[:,0].min()+qh[:,0].max())/2;fo=lambda P,S=S:s.w1(P,**{'ft'+S:1})
        s.lathe('base','boot',[(.0050,-HE+.001),(.0055,-HE*.6),(.0085,-HE*.25),(.0155,.004),(.018,.012)],V(cxh,0,z0+.024),V(0,1,0),fo,14);s.lathe('base','gold',[(.001,-HE),(.0062,-HE),(.0062,-HE+.007),(.0054,-HE+.008)],V(cxh,0,z0+.024),V(0,1,0),fo,12)
    # 골반에 늘어지는 가는 사슬
    for lo,rr in():
        for e in(1,-1):
            P=np.array([front(hip+.012-lo*np.sin(t*PI)**.8,.020+.010*np.sin(t*PI),e*(.22+2.55*t)) for t in np.linspace(0,1,26)]);s.tube('base','gold',P,rr,lambda P:s.w1(P,hips=1),n=4)
            for j in range(3,24,5):s.lathe('base','gold',[(.001,.005),(.0042,.003),(.005,0)],P[j],V(P[j][0],0,P[j][2]),lambda P:s.w1(P,hips=1),8)
    # 치마: 골반에 걸쳐 몸에 붙고 옆이 깊게 트임. 뒤로는 비치듯 가벼운 긴 자락 (a=0 이 앞)
    HP=hip+.126 # 배꼽 바로 아래, 골반과 엉덩이를 감싸는 높은 허리선
    if nation=='k': # 왼쪽이 높이 트인 랩 스커트, 앞자락이 한 겹 더 겹침
        sf,wk=fitk(s,'base','silk',HP,hip-.150,-PI*.30,PI*1.62,n=80,ruch=.0016);fitk(s,'base','silk',HP-.001,hip-.166,PI*.92,PI*1.80,n=40,add=.0045,fl=.010)
    elif nation=='c': # 양옆이 골반까지 트인 자락
        sf,wk=fitk(s,'base','silk',HP,hip-.158,-PI*.502,PI*.502,n=52,ruch=.0013,op=.15,ts=.22);fitk(s,'base','silk',HP,hip-.156,PI*.498,PI*1.502,n=52,ruch=.0013,op=.15,ts=.22)
        for ac in(PI*.5,-PI*.5):sidetie(s,sf,wk,ac,hip+.013)
    else: # 딱 붙는 짧은 가죽 치마, 옆트임, 등 뒤 작은 매듭
        sf,wk=fitk(s,'base','leather',HP,hip-.152,-PI*.68,PI*1.322,n=90,op=.16,ts=.22);sidetie(s,sf,wk,PI*1.5,hip+.013,PI*1.321);sidetie(s,sf,wk,PI*.5,hip+.013,None)
        zb=sf(HP,.006,PI)[2];bw=wk
        for e in(1,-1):
            s.panel('base','silk',lambda u,w,e=e:V(e*(.010+.075*np.sin(w*PI*.5)*(1-.15*np.abs(u-.5)*2)),HP+.002+(u-.5)*(.025+.06*np.sin(w*PI*.8))+.02*w,zb-.006-.014*np.sin(w*PI)),6,10,bw,th=.005)
        s.lathe('base','gold',[(.001,.018),(.012,.016),(.018,.008),(.016,-.006)],V(0,HP+.002,zb-.008),V(0,0,-1),bw,14)
    # 허리선에 꼭 맞게 감기는 가는 금 체인 벨트
    hb=lambda a,dy=0.:HP-.006+.004*np.cos(a-.5)+dy
    for dy,rr in((0,.0038),(-.012,.0024)):
        P=np.array([sf(hb(a,dy),.0045+rr*.5,a) for a in np.linspace(0,2*PI,73)]);s.tube('base','gold',P,rr,wk,n=6)
        if dy==0:
            for q in range(0,72,4):s.lathe('base','gold',[(.001,.0055),(.0048,.0035),(.0062,0)],P[q],V(np.sin(q/72*2*PI),0,np.cos(q/72*2*PI)),wk,8)
    bk_=sf(hb(.5),.0085,.5);s.lathe('base','gold',[(.001,.009),(.011,.008),(.0155,.0045),(.019,.005),(.022,0),(.020,-.006)],bk_,V(np.sin(.5),0,np.cos(.5)),wk,20)
def farmor2(s,nation,W,hip,sh,kn,k,front,rig,m2):
    A='armor2'
    yt=heart(sh,k,{'k':.076,'c':.080,'j':.078}[nation],.022)
    if 0:yt={'k':lambda a:sh-.050*k-.042*np.cos(a)+.012*np.cos(2*a),'c':lambda a:sh-.060*k-.028*np.cos(a)+.022*np.cos(2*a),'j':lambda a:sh-.052*k-.032*np.cos(a)+.014*np.cos(2*a)}[nation]
    m2={'k':'boot','c':'scale','j':'boot'}[nation];topf(s,A,m2,W+.148,yt,lambda y,a:.0125,rig,trim='gold',tr=.0040)
    # 가슴받이 테와 가운데 보석, 옆구리 끈
    P=[front(sh-(.245-.040*np.cos(q*2))*k,.026,q) for q in np.linspace(-1.35,1.35,26)];0 and s.tube(A,'gold',np.array(P)*0+np.array([front(W+.160+.020*np.cos(q*2.2),.0165,q) for q in np.linspace(-1.35,1.35,26)]),.0030,rig)
    for e in(1,-1): # 가슴 곡선을 따라 내려오는 가는 금선
        for q0 in():s.tube(A,'gold',np.array([front(W+.156+(yt(e*q0)-W-.160)*t,.0155,e*(q0*(1-.45*(1-t)))) for t in np.linspace(0,1,14)]),.0020*np.linspace(1.3,.7,14),rig,n=5)
    for y0 in():s.tube(A,'leather',np.array([front(y0+.006*np.cos(q*2),.026,q) for q in np.linspace(-.95,.95,16)]),.0045,rig)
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
    # 얼굴 꾸미기 자료가 점 번호로 붙으므로 머리는 예전 모양 그대로 뽑고, 목이 바뀐 만큼(dp)은 줄인 뒤에 더함 (packf.mjs)
    v1_,W1_=s.v,s.W
    if not M:s.v=s.b['v0'];w0=s.b['W0'];s.W=np.pad(w0,((0,0),(0,W1_.shape[1]-w0.shape[1])))
    y=s.v[:,1]
    mask[(s.W[:,s.ix['DEF-head']]+s.W[:,s.ix['DEF-neck']]>.25)|((y>sh-.07)&(np.abs(s.v[:,0])<.07))]=1;s.sub('head','skin',mask);s.v,s.W=v1_,W1_
    if not M: # 목 아래로 겹치는 머리 쪽 살은 몸 살 밑으로 넣어 두 겹이 비치지 않게 함 (점 개수와 순서는 그대로)
        q=s.P[-1];p0_=q['p'];t0_=cKDTree(s.b['v0'][s.body]);p_=p0_+(s.v-s.b['v0'])[np.array(s.body)[t0_.query(p0_)[1]]];f_=q['f'];nr=np.zeros_like(p_);_,iv=np.unique(np.round(p_,5),axis=0,return_inverse=True);iv=iv.reshape(-1);ac_=np.zeros((iv.max()+1,3));fn=np.cross(p_[f_[:,1]]-p_[f_[:,0]],p_[f_[:,2]]-p_[f_[:,0]])
        for c in range(3):np.add.at(ac_,iv[f_[:,c]],fn)
        nr=ac_[iv];nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-12;hh=s.bw[:,s.ix['DEF-head']][t0_.query(p0_)[1]];q['dp']=p_-nr*(.012*(1-ss(.20,.38,hh)))[:,None]-p0_
    s.sub('hands','skin',hand)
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
        coat=[(hip-.06,.022),(hip,.02),(W-.02,.014),(W+.06,.014),(sh-.14*k,.01),(sh-.06*k,.009),(sh-.0*k,.009),(sh+.04*k,.008),(ncol-.01,.004)]
        s.wrap('coat','cloth',coat,sub=3,wf=lambda P:s.wn(P,k=10,noarm=True),rim=False)
        # 겹친 깃
        for d in(1,-1):
            P=[];
            for t in np.linspace(0,1,22):
                if t<.35:a=PI*(1-t/.35*.72);yy=ncol+.004-.02*(t/.35)
                else:u=(t-.35)/.65;a=PI*.28*(1-u)-.35*u*1;yy=ncol-.016-(ncol-.016-(W+.03))*u
                a=a*d;zc=s.tor[np.abs(s.tor[:,1]-min(yy,sh+.05))<.04][:,2].mean();r=s.rad(s.tor,min(yy,sh+.055*k),np.array([a+0.]))[0]+.02+(.004 if d>0 else 0);P.append(V(r*np.sin(a),yy,zc+r*np.cos(a)))
            P=np.array(P);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);C=np.c_[np.zeros(22),P[:,1],np.full(22,s.tor[:,2].mean())];N=P-C;N/=np.linalg.norm(N,axis=1,keepdims=True);Bn=np.cross(T,N);Bn/=np.linalg.norm(Bn,axis=1,keepdims=True)
            def rib(u,v,P=P,Bn=Bn,N=N):
                q=u*21;i=min(int(q),20);t=q-i;e=lambda A:A[i]*(1-t)+A[i+1]*t;x=(v-.5)*2;return e(P)-e(N)*(.008+.006*x*x)+e(Bn)*x*.021*k
            s.panel('coat','silk',rib,42,4,lambda q:s.wn(q,noarm=True),th=.004,flip=d<0)
        wide=not M
        for S in 'LR':
            g=1 if S=='L' else -1
            if M:s.limb('base','cloth',f'DEF-upper_arm.{S}',f'DEF-forearm.{S}',[(-.12,.012),(.1,.02),(.35,.022),(.6,.024),(.85,.022),(1.05,.02)]);s.limb('base','cloth',f'DEF-forearm.{S}',f'DEF-hand.{S}',[(-.05,.024),(.2,.024),(.45,.018),(.7,.014),(.92,.01)])
            else:
                fl=lambda t0:(lambda th,t:np.where(np.cos(th)<0,-np.cos(th)*{'k':.1,'c':.26,'j':.17}[nation]*ss(-.2,1,t+t0)**1.5,0));s.limb('base','cloth',f'DEF-upper_arm.{S}',f'DEF-forearm.{S}',[(-.12,.012),(.1,.018),(.35,.02),(.6,.022),(.85,.024),(1.02,.026)],mod=fl(-1));s.limb('base','cloth',f'DEF-forearm.{S}',f'DEF-hand.{S}',[(-.04,.026),(.2,.028),(.45,.03),(.7,.032),(.95,.036)],mod=fl(0),wf=lambda P,S=S:s.w1(P,**{'fa'+S:1}))
            # 바지·장화
            s.limb('base','cloth',f'DEF-thigh.{S}',f'DEF-shin.{S}',[(-.05,.016),(.15,.022),(.4,.026),(.7,.03),(.9,.03),(1.05,.026)]);s.limb('base','cloth',f'DEF-shin.{S}',f'DEF-foot.{S}',[(-.06,.028),(.1,.026),(.3,.016)])
            bt='leather';s.limb('base',bt,f'DEF-shin.{S}',f'DEF-foot.{S}',[(.2,.016),(.24,.014),(.45,.01),(.7,.01),(.9,.013),(1.0,.013)])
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
            for S in 'LR': # 하카마형 넓은 바지
                s.limb('base','silk',f'DEF-thigh.{S}',f'DEF-shin.{S}',[(-.04,.026),(.2,.045),(.5,.06),(.8,.07),(1.02,.074)],mod=lambda th,t:.01*np.cos(th*9),n=40);s.limb('base','silk',f'DEF-shin.{S}',f'DEF-foot.{S}',[(-.03,.074),(.25,.082),(.5,.09),(.72 if M else .9,.098)],mod=lambda th,t:.013*np.cos(th*9),n=40)
            s.skirt('base','cloth',W+.02,hip-.2,.02,.05,PI*.12,PI*1.88,trim='silk')
        else:s.skirt('base','cloth',W+.02,L[0],.022,L[1],PI*.07,PI*1.93,pleat=L[2],trim='silk',rows=14)
        if not M and nation=='c':s.skirt('base','silk',W+.03,.12,.014,.07,pleat=(.006,24),rows=12)
        # 허리띠
        s.wrap('base','leather' if M else 'silk',[(W-.03,.036),(W-.022,.042),(W+.022,.041),(W+.03,.035)])
        if not M or nation=='j':
            for q in(.03,-.035):s.panel('base','silk',lambda u,v,q=q:V(q+(u-.5)*(.05+.02*v),W-.02-v*.5*k,s.tor[np.abs(s.tor[:,1]-W)<.05][:,2].max()+.05+.05*v),4,8,s.skw(W,.8),th=.003)
        front=lambda y,o=.03,a=0.:(lambda r,z:V(r*np.sin(a),y,z+r*np.cos(a)))(s.rad(s.tor,y,np.array([a]))[0]+o,s.tor[np.abs(s.tor[:,1]-y)<.04][:,2].mean())
        if M:s.lathe('base','gold',[(.001,.012),(.018,.012),(.024,.008),(.032,.008),(.036,.0),(.034,-.012)],front(W,.04),V(0,0,1),lambda P:s.w1(P,sp1=1,hips=1),20)
    rig=lambda P:s.wn(P,k=10,noarm=True)
    # ── 가벼운 갑옷(armor1): 조끼형
    a1={'k':'brig','c':'scale','j':'lace'}[nation]
    if M:
        vest=[(W-.05,.04),(W+.02,.036),(W+.1,.034),(sh-.16*k,.036),(sh-.08*k,.034),(sh-.01*k,.03),(sh+.035*k,.022)]
        s.wrap('armor1',a1,vest,sub=3,wf=rig);s.wrap('armor1','leather',[(sh+.03*k,.02),(sh+.042*k,.022),(sh+.05*k,.018)],wf=rig)
    else:
        topf(s,'armor1',a1,W+.150,heart(sh,k,.080,.022),.0125,rig,trim='leather',tr=.0038)
    n1=5 if nation=='j' else 4
    for i in range(n1):
        a=i/n1*2*PI+(PI/n1);d=PI/n1*.86;s.skirt('armor1',a1,W-.035,hip-.13*k,.05,.05,a-d,a+d,rows=6,n=12,trim='leather',tr=.005,amt=.6) if M else (None)
    for S in 'LR':s.limb('armor1','leather',f'DEF-forearm.{S}',f'DEF-hand.{S}',[(.3,.026),(.34,.028),(.6,.021),(.85,.016),(.9,.018)]) if M else 0
    # ── 중갑(armor2)
    m2={'k':'brig','c':'scale','j':'lace'}[nation];A='armor2'
    if not M:farmor2(s,nation,W,hip,sh,kn,k,front,rig,m2)
    elif nation=='j':
        # 층층이 겹친 몸통 갑옷
        lv=np.linspace(W-.04,sh-.1*k,7);rows=[]
        for a,b in zip(lv[:-1],lv[1:]):rows+=[(a,.05),(a+(b-a)*.9,.042),(b-.001,.038)]
        s.wrap(A,'lace',rows,wf=rig);s.wrap(A,'steel',[(sh-.105*k,.04),(sh-.05*k,.038),(sh+.0*k,.03),(sh+.04*k,.022)],sub=3,wf=rig);s.wrap(A,'gold',[(sh-.112*k,.043),(sh-.1*k,.047),(sh-.09*k,.041)],wf=rig)
        for x in(.075,-.075):s.panel(A,'steel',lambda u,v,x=x:front(sh-.06*k-.15*k*v,.052+.012*np.sin(u*PI),x*7*(1+.1*v)+(u-.5)*.42),8,8,rig,trim='gold')
    else:
        bot=W-.03
        s.wrap(A,m2,[(bot,.044),(W+.03,.04),(W+.1,.042),(sh-.16*k,.046),(sh-.08*k,.042),(sh-.01*k,.032),(sh+.04*k,.022)],sub=3,wf=rig)
        s.wrap(A,'gold',[(sh+.03*k,.028),(sh+.045*k,.034),(sh+.06*k,.024)],wf=rig)
    if nation=='c' and M: # 가슴 거울판과 배 보호판
        for x in((1,-1) if M else (0,)):
            o=front(sh-(.115 if M else .06)*k,.046,x*.62);s.lathe(A,'steel',[(.001,.03),(.03*k,.027),(.058*k,.016),(.066*k,.004)],o,V(x*.42,.05,1),rig,28);s.lathe(A,'gold',[(.063*k,.002),(.066*k,.012),(.074*k,.013),(.079*k,.002),(.078*k,-.02)],o,V(x*.42,.05,1),rig,28)
        o=front(W+.07*k,.048);s.lathe(A,'steel',[(.001,.026),(.03*k,.022),(.05*k,.01)],o,V(0,0,1),rig,24);s.lathe(A,'gold',[(.048*k,.006),(.053*k,.016),(.062*k,.014),(.066*k,-.02)],o,V(0,0,1),rig,24)
        for x in(1,-1):s.tube(A,'leather',[front(yy,.052,x*aa) for yy,aa in((sh+.035*k,.5),(sh-.05*k,.6),(W+.1*k,.15),(W+.07*k,.12))],.008,rig)
        if M:s.tube(A,'gold',[front(sh-.115*k,.056,a) for a in np.linspace(-.35,.35,7)],.009,rig)
    if nation=='k' and M: # 앞여밈 털장식, 용무늬 대신 구름 금장
        s.panel(A,'fur',lambda u,v:front(sh+.02*k-(sh-W+.03)*v,.05+.008*np.sin(u*PI),(u-.5)*.22),4,16,rig,th=.01)
        for yy in np.linspace(W+.05,sh-.06*k,4):s.lathe(A,'gold',[(.001,.014),(.01,.011),(.014,.0)],front(yy,.062),V(0,0,1),rig,12)
        for x in((1,-1) if M else ()):s.lathe(A,'gold',[(.001,.016),(.022,.012),(.027,.016),(.034,.008),(.038,-.01)],front(sh-.045*k,.04,x*.78),V(x*.5,0,1),rig,20)
    # 허리 아래 갑상
    if not M:pass
    elif nation=='k':
        for a0,a1 in((PI*.03,PI*.98),(PI*1.02,PI*1.97)):s.skirt(A,'brig',W-.01,kn-.02 if M else kn-.02,.058,.14 if M else .16,a0,a1,trim='fur',tr=.017,rows=16,n=36,amt=.78)
    else:
        n2=7 if nation=='j' else 6;bt=hip-.24*k if nation=='j' else kn+.02
        for i in range(n2):
            a=(i+.5)/n2*2*PI;d=PI/n2*.9;s.skirt(A,m2,W-.03,bt,.062,.12,a-d,a+d,rows=10,n=12,trim='gold',tr=.0055,amt=.72)
    if M:s.wrap(A,'leather',[(W-.03,.058),(W-.02,.064),(W+.02,.062),(W+.03,.054)],wf=rig)
    if M:o=front(W,.064 if M else .032);s.lathe(A,'gold',[(.001,.02),(.02,.018),(.026,.012),(.036,.014),(.042,.004),(.04,-.014)],o,V(0,0,1),lambda P:s.w1(P,sp1=1,hips=1),24)
    # 어깨 보호대: 여성은 게임 안의 작은 한쪽 장식만
    for S in ('LR' if M else ''):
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
        if M:s.limb(A,'steel' if nation!='k' else 'leather',f'DEF-forearm.{S}',f'DEF-hand.{S}',[(.12,.036),(.18,.036),(.4,.032),(.65,.024),(.88,.019)] if M else [(.22,.018),(.28,.019),(.5,.016),(.7,.013),(.9,.011)],wf=lambda P,S=S:s.w1(P,**{'fa'+S:1}))
        for t,ro in(((.12,.038),(.88,.022)) if M else ()):s.limb(A,'gold',f'DEF-forearm.{S}',f'DEF-hand.{S}',[(t-.025,ro-.002),(t,ro+.006),(t+.025,ro-.002)],wf=lambda P,S=S:s.w1(P,**{'fa'+S:1}))
        if not M:
            if 0:s.limb(A,'steel',f'DEF-shin.{S}',f'DEF-foot.{S}',[(.0,.018),(.06,.022),(.35,.019),(.7,.018),(.93,.021)],wf=lambda P,S=S:s.w1(P,**{'s'+S:1}));s.limb(A,'gold',f'DEF-shin.{S}',f'DEF-foot.{S}',[(-.02,.018),(.0,.026),(.025,.020)],wf=lambda P,S=S:s.w1(P,**{'s'+S:1}));s.limb(A,'gold',f'DEF-shin.{S}',f'DEF-foot.{S}',[(.91,.019),(.93,.026),(.955,.020)],wf=lambda P,S=S:s.w1(P,**{'s'+S:1}))
        elif M or nation=='k':
            s.limb(A,'steel',f'DEF-shin.{S}',f'DEF-foot.{S}',[(.02,.03),(.1,.032),(.35,.024),(.7,.02),(.9,.022)],wf=lambda P,S=S:s.w1(P,**{'s'+S:1}));s.limb(A,'gold',f'DEF-shin.{S}',f'DEF-foot.{S}',[(-.01,.03),(.02,.04),(.05,.032)],wf=lambda P,S=S:s.w1(P,**{'s'+S:1}))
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
        def ao(p,nr,occ,soft=0):
            vs=[];fs=[]
            for q in s.P:
                if q['part'] in occ and q['mat'] not in('hair','brow','lash'):fs+=[[int(a)+len(vs) for a in t] for t in q['f']];vs+=[tuple(x) for x in q['p']]
            
            if soft: # 여자 살은 겹친 층이나 옷이 아니라 몸 하나만으로 그늘을 계산해 목 이음새의 명암을 맞춤
                gq=s.b['G']['body'];us=sorted({i for q in gq for i,_ in q});rm={i:j for j,i in enumerate(us)};vs=[tuple(s.v[i]) for i in us];fs=[[rm[i] for i,_ in q] for q in gq]
            T=BVHTree.FromPolygons(vs,fs);d=rng.normal(size=(18,3));d/=np.linalg.norm(d,axis=1,keepdims=True);r=np.ones(len(p))
            for i in range(len(p)):
                h=0;
                for e in d:
                    c=e@nr[i];e2=e if c>0 else -e
                    if T.ray_cast(Vector(p[i]+nr[i]*(.013 if soft else .004)+e2*.002),Vector(e2),.16)[0] is not None:h+=1
                r[i]=1-(.40 if soft else .85)*h/len(d)
            return r
        for part,mm in parts.items():
            pr=[]
            for mat,l in mm.items():
                P=[];PQ=[];F=[];Uv=[];Wt=[];Nr=[];o=0
                for q in l:
                    p,f=q['p'],q['f'];pq=p;p=p+q['dp'] if 'dp' in q else p;nr=np.zeros_like(p);key=np.round(p,5);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.reshape(-1);fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);acu=np.zeros((inv.max()+1,3))
                    for c in range(3):np.add.at(acu,inv[f[:,c]],fn)
                    nr=acu[inv];nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-12
                    for i_,n_ in q.get('fx',{}).items():nr[i_]=n_
                    P.append(p);PQ.append(pq);F.append(f+o);Uv.append(q['uv']);Wt.append(q['w']);Nr.append(nr);o+=len(p)
                P=np.concatenate(P);F=np.concatenate(F);Uv=np.concatenate(Uv);Wt=np.concatenate(Wt)[:,perm];Nr=np.concatenate(Nr);Uv[:,1]=1-Uv[:,1]
                j=np.argsort(-Wt,1)[:,:4];w=np.take_along_axis(Wt,j,1);w/=np.maximum(w.sum(1,keepdims=True),1e-9)
                occ={'head','hands','base','coat'}|{part};c=ao(P,Nr,occ,mat=='skin' and s.sex=='f') if mat not in('eye','brow','lash') and part!='cape' else np.ones(len(P))
                if mat not in mats:mats.append(mat)
                col=np.c_[np.stack([c]*3,1)*255,np.full(len(P),255)].astype(np.uint8)
                pr.append(dict(attributes=dict(POSITION=ac(np.concatenate(PQ).astype(np.float32),5126,'VEC3',34962,True),NORMAL=ac(Nr.astype(np.float32),5126,'VEC3',34962),TEXCOORD_0=ac(Uv.astype(np.float32),5126,'VEC2',34962),COLOR_0=ac(col,5121,'VEC4',34962,norm=True),JOINTS_0=ac(j.astype(np.uint8),5121,'VEC4',34962),WEIGHTS_0=ac(w.astype(np.float32),5126,'VEC4',34962)),indices=ac(F.reshape(-1).astype(np.uint32),5125,'SCALAR',34963),material=mats.index(mat)))
            meshes.append(dict(name=part,primitives=pr));nodes.append(dict(name='P_'+part,mesh=len(meshes)-1,skin=0))
        hq=[q for q in s.P if 'dp' in q]
        if hq:open(f'{out}/{name}_hd.json','w').write(json.dumps([[round(float(x),6) for x in np.r_[a,b]] for a,b in zip(hq[0]['p'].astype(np.float32),hq[0]['dp'])]))
        nn=len(U);tris=sum(acc[p['indices']]['count']//3 for m in meshes for p in m['primitives'])
        g=dict(asset=dict(version='2.0',generator='unhae'),scene=0,scenes=[dict(nodes=[0]+list(range(nn,len(nodes))))],nodes=nodes,meshes=meshes,skins=[dict(joints=list(range(nn)),inverseBindMatrices=ib,skeleton=0)],materials=[dict(name=m,doubleSided=True) for m in mats],accessors=acc,bufferViews=bv,buffers=[dict(byteLength=len(bin_))])
        js=json.dumps(g,separators=(',',':')).encode();js+=b' '*(-len(js)%4);bin_+=b'\0'*(-len(bin_)%4)
        open(f'{out}/{name}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(bin_))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(bin_),0x004E4942)+bin_);print(name,tris,'tris',(len(js)+len(bin_))//1024,'KB',{m['name']:sum(acc[p['indices']]['count']//3 for p in m['primitives']) for m in meshes})
if __name__=='__main__':
    import sys,os
    TILE.update(lash=1,knot=.3,felt=.3,stock=1,boot=.5);os.makedirs('out',exist_ok=True);sel=sys.argv[1:] or ['mk','mc','mj','fk','fc','fj']
    write({q:build(q[0],q[1]) for q in sel},'out')
