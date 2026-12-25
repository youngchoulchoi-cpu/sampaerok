# MakeHuman(CC0) 인체를 UAL(CC0) 동작 골격의 기본 자세로 맞춤
import numpy as np, json, os, pickle
M='/home/claude/ext/mh/makehuman/data/'; A='/home/claude/ext/gltf-universal-animation-library/glTF/AnimationLibrary_Godot_Standard.gltf'
def load():
    v=[];vt=[];groups={};g=None
    for l in open(M+'3dobjs/base.obj'):
        p=l.split()
        if not p: continue
        if p[0]=='v': v.append([float(x) for x in p[1:4]])
        elif p[0]=='vt': vt.append([float(x) for x in p[1:3]])
        elif p[0]=='g': g=p[1]; groups.setdefault(g,[])
        elif p[0]=='f': groups[g].append([[int(x)-1 if x else -1 for x in q.split('/')[:2]] for q in p[1:]])
    return np.array(v),np.array(vt),groups
def target(v,name,w):
    f=M+'targets/'+name+'.target'
    if not os.path.exists(f): print('no',name); return
    for l in open(f):
        if l[0]=='#': continue
        p=l.split()
        if len(p)==4: v[int(p[0])]+=w*np.array([float(x) for x in p[1:]])
def quatm(q):
    x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def swing(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);d=a@b;K=np.array([[0,-c[2],c[1]],[c[2],0,-c[0]],[-c[1],c[0],0]]);return np.eye(3)+K+K@K/(1+d)
def ual():
    g=json.load(open(A));N=g['nodes'];par={}
    for i,n in enumerate(N):
        for c in n.get('children',[]): par[c]=i
    W={}
    def world(i):
        if i in W: return W[i]
        n=N[i];R=quatm(n.get('rotation',[0,0,0,1]));t=np.array(n.get('translation',[0,0,0]),float)
        if i in par: PR,Pt=world(par[i]);R,t=PR@R,Pt+PR@t
        W[i]=(R,t);return W[i]
    J=g['skins'][0]['joints'];out=[]
    # 부모가 먼저 오도록 정렬
    order=[];
    def add(i):
        if i in order:return
        if i in par and par[i] in J: add(par[i])
        order.append(i)
    for j in J: add(j)
    for i in order: out.append(dict(name=N[i]['name'],parent=N[par[i]]['name'] if par.get(i) in order else None,R=world(i)[0],t=world(i)[1],q=N[i].get('rotation',[0,0,0,1])))
    return out
def build(sex,targets,extra=()):
    v,vt,G=load(); s='male' if sex=='m' else 'female'
    for n,w in targets: target(v,n.replace('$',s),w)
    sk=json.load(open(M+'rigs/default.mhskel'));wj=json.load(open(M+'rigs/default_weights.mhw'))['weights']
    vj=v.copy()
    for n,w in extra: target(v,n.replace('$',s),w)
    vj=vj*.1
    v=v*.1  # m, y up, z front (glTF 좌표와 같음)
    jn=lambda b,e='head':vj[sk['joints'][sk['bones'][b][e]]].mean(0)
    U=ual();ut={b['name']:b['t'] for b in U};B={}
    par={}
    mp={'DEF-hips':'root','DEF-spine.001':'spine04','DEF-spine.002':'spine03','DEF-spine.003':'spine02','DEF-neck':'neck01','DEF-head':'head'}
    for S in 'LR':
        mp.update({f'DEF-shoulder.{S}':f'clavicle.{S}',f'DEF-upper_arm.{S}':f'upperarm01.{S}',f'DEF-forearm.{S}':f'lowerarm01.{S}',f'DEF-hand.{S}':f'wrist.{S}',f'DEF-thigh.{S}':f'upperleg01.{S}',f'DEF-shin.{S}':f'lowerleg01.{S}',f'DEF-foot.{S}':f'foot.{S}',f'DEF-toe.{S}':f'toe2-1.{S}'})
        for a,b in(('thumb',1),('f_index',2),('f_middle',3),('f_ring',4),('f_pinky',5)):
            for k in(1,2,3): mp[f'DEF-{a}.0{k}.{S}']=f'finger{b}-{k}.{S}'
    head={k:jn(m) for k,m in mp.items()}
    if len(extra):
        yk=(head['DEF-neck'][1]*.35+head['DEF-spine.003'][1]*.65)*0+head['DEF-neck'][1];q=np.clip((yk+.005-vj[:,1])/.05,0,1)[:,None];q=q*q*(3-2*q);v=vj+(v-vj)*q
    kids={'upper_arm':'forearm','forearm':'hand','thigh':'shin','shin':'foot'}
    R={};H={}
    for b in U:
        n=b['name'];p=b['parent']
        if n=='root': R[n]=np.eye(3);H[n]=np.zeros(3);head[n]=np.zeros(3);continue
        H[n]=H[p]+R[p]@(head[n]-head[p]) if p!='root' else head[n].copy()
        Rp=R[p];r=Rp;S=n[-1];core=n[4:].split('.')[0]
        if core in kids: c=f'DEF-{kids[core]}.{S}';r=swing(Rp@(head[c]-head[n]),ut[c]-ut[n])@Rp
        elif core=='hand':
            def fr(P): x=P[f'DEF-f_middle.01.{S}']-P[n];x=x/np.linalg.norm(x);y=P[f'DEF-f_pinky.01.{S}']-P[f'DEF-f_index.01.{S}'];y=y-x*(x@y);y/=np.linalg.norm(y);return np.stack([x,y,np.cross(x,y)],1)
            r=fr(ut)@fr(head).T
        elif core=='foot' or core=='toe': r=np.eye(3)
        elif core[:2]=='f_' or core=='thumb':
            k=int(n[-3])
            if k<3: c=n[:-3]+str(k+1)+n[-2:];r=swing(Rp@(head[c]-head[n]),ut[c]-ut[n])@Rp
        R[n]=r
    # 가중치 통합
    names=[b['name'] for b in U];ix={n:i for i,n in enumerate(names)};W=np.zeros((len(v),len(names)));T=np.zeros((len(v),))
    inv={}
    for k,m in mp.items(): inv[m]=k
    def tgt(m):
        S=m[-1] if m[-2]=='.' else ''
        if m in inv: return inv[m]
        for a,b in(('pelvis','DEF-hips'),('root','DEF-hips'),('spine05','DEF-hips'),('spine01','DEF-spine.003'),('breast','DEF-spine.003'),('shoulder01','DEF-shoulder.'+S),('upperarm02','DEF-upper_arm.'+S),('lowerarm02','DEF-forearm.'+S),('metacarpal','DEF-hand.'+S),('upperleg02','DEF-thigh.'+S),('lowerleg02','DEF-shin.'+S),('toe','DEF-toe.'+S),('neck','DEF-neck')):
            if m.startswith(a): return b
        return 'DEF-head'
    tw={'L':np.zeros(len(v)),'R':np.zeros(len(v))}
    for m,l in wj.items():
        a=np.array(l);i=a[:,0].astype(int);W[i,ix[tgt(m)]]+=a[:,1]
        if m.startswith('lowerarm02'): tw[m[-1]][i]+=a[:,1]
    s=W.sum(1);W[s<1e-6,ix['DEF-hips']]=1;W/=W.sum(1,keepdims=True)
    from math import sin,acos
    def half(a,b):  # 두 회전의 중간
        d=b@a.T;c=np.clip((np.trace(d)-1)/2,-1,1);t=acos(c)
        if t<1e-4:return a
        k=np.array([d[2,1]-d[1,2],d[0,2]-d[2,0],d[1,0]-d[0,1]])/(2*sin(t));K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);t*=.55;return (np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K)@a
    out=np.zeros_like(v)
    for n in names:
        w=W[:,ix[n]];k=w>0;hv=v[k]-head[n];o=hv@R[n].T+H[n]
        if n.startswith('DEF-forearm'):
            q=(tw[n[-1]][k]/np.maximum(w[k],1e-6)).clip(0,1)[:,None];ax=ut['DEF-hand.'+n[-1]]-ut[n];ax/=np.linalg.norm(ax)
            Rt=half(R[n],R['DEF-hand.'+n[-1]]);Rt=swing(Rt@(head['DEF-hand.'+n[-1]]-head[n]),ax)@Rt;o=o*(1-q)+(hv@Rt.T+H[n])*q
        out[k]+=w[k][:,None]*o
    f=min(out[[i for q in G['body'] for i,_ in q]][:,1]);out[:,1]-=f
    for n in names:
        if n!='root': H[n]=H[n]-np.array([0,f,0])
    return dict(v=out,vt=vt,G=G,W=W,names=names,H=H,U=U,R0=R)
if __name__=='__main__':
    mu=[('macrodetails/asian-$-young',1)]
    base=mu+[('macrodetails/universal-$-young-maxmuscle-averageweight',.75),('macrodetails/universal-$-young-averagemuscle-averageweight',.25),('macrodetails/proportions/$-young-maxmuscle-averageweight-idealproportions',.8),('macrodetails/height/$-young-maxmuscle-averageweight-maxheight',.25)]
    # 넓은 어깨, 잘록한 허리, 군살 없는 팔다리 (뼈대는 그대로)
    ex=[('torso/torso-vshape-incr',.42),('measure/measure-waist-circ-decr',.44),('stomach/stomach-tone-incr',.95),('measure/measure-hips-circ-decr',.38),('measure/measure-knee-circ-decr',.25),('measure/measure-ankle-circ-decr',.25),('torso/torso-muscle-pectoral-incr',.36),('torso/torso-muscle-dorsi-incr',.35),('torso/torso-scale-horiz-decr',.05),('armslegs/l-upperarm-muscle-incr',.85),('armslegs/r-upperarm-muscle-incr',.85),('armslegs/l-lowerarm-muscle-incr',.55),('armslegs/r-lowerarm-muscle-incr',.55),('buttocks/buttocks-volume-decr',.10),('armslegs/l-upperleg-muscle-incr',.65),('armslegs/r-upperleg-muscle-incr',.65),('armslegs/l-lowerleg-muscle-incr',.55),('armslegs/r-lowerleg-muscle-incr',.55)]
    f=build('m',base,ex);o=pickle.load(open('body_old.pkl','rb'))
    from scipy.spatial import cKDTree
    ov=o['m']['v'];nm=f['names'];sh=f['H']['DEF-upper_arm.L'][1];hand=f['W'][:,[i for i,n in enumerate(nm) if 'hand' in n or 'f_' in n or 'thumb' in n]].sum(1)
    mk=((f['W'][:,nm.index('DEF-head')]+f['W'][:,nm.index('DEF-neck')])>.2)|((ov[:,1]>sh-.075)&(np.abs(ov[:,0])<.075))|(hand>.2)
    d,_=cKDTree(ov[mk]).query(ov);q=np.clip(d/.05,0,1)[:,None];q=q*q*(3-2*q);f['v']=ov+(f['v']-ov)*q
    print('뼈 차이',max(np.abs(f['H'][n]-o['m']['H'][n]).max() for n in f['names']))
    i=[a for q in f['G']['body'] for a,_ in q]
    for y in(1.5,1.42,1.32,1.22,1.12,1.05,.98,.9,.75):
        g=[]
        for z in(o['m'],f):p=z['v'][i];p=p[(np.abs(p[:,1]-y)<.015)&(np.abs(p[:,0])<.26)];g.append((np.ptp(p[:,0]).round(3),np.ptp(p[:,2]).round(3)))
        print(y,g)
    pickle.dump(dict(m=f),open('body_m2.pkl','wb'))
