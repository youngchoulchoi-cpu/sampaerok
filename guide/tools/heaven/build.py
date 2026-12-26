from parts import *;import sys
R2=lambda M,*k:np.linalg.multi_dot([M,*k]) if k else M
DH=dragon_head(5200,'back');DU=dragon_head(5200,'up',1.1);DS=dragon_head(2400,'back',.9);PH=phoenix_head()
# 머리를 놓기: 앞쪽 f, 위쪽 u 방향, 크기 s
def place(m,h,o,f,u,s):
    f=np.asarray(f,float);f/=np.linalg.norm(f);u=np.asarray(u,float);u=u-f*(u@f);u/=np.linalg.norm(u);m.merge(h,basis(o,f*s,u*s,np.cross(f,u)*s))
def collar(m,y,r,el=(.85,1.),h=.008,k=32):ring(m,r,.006,h,'band',GO,tr(0,y,0),k,4,el)
def bead(m,y,r,el=(.85,1.),k=24):lathe(m,[(r*.72,-r*.34),(r*.93,-r*.22),(r,0),(r*.93,r*.22),(r*.72,r*.34)],k,'pol',GO,tr(0,y,0),50,el)
def rosette(m,o,ax,r,n,sl=(GO,EN),gem=.36): # 앞을 보는 꽃 판
    ax=np.asarray(ax,float);u=V(0,1,0);v=np.cross(ax,u)
    for L,(q,rr,tl) in enumerate(((n,r,.18),(n,r*.70,.42))):
        for i in range(q):
            a=(i+.5*L)*2*math.pi/q;d=u*math.cos(a)+v*math.sin(a);feather(m,np.asarray(o)+d*r*.16+ax*(.0015+.003*L),d+ax*tl,ax,rr*.86,rr*(2.5/q),-.10,0,sl[L%2],GO,5,.0016,'pol',.8)
    gemcut(m,np.asarray(o)+ax*r*.10,r*gem,ax,1.,12);tor(m,np.asarray(o)+ax*r*.10,ax,r*gem*1.12,r*.055)
def tor(m,o,ax,r,w,k=28,sl=GO,tile='pol',a0=0,a1=2*math.pi):
    ax=np.asarray(ax,float);ax/=np.linalg.norm(ax);u=np.cross(ax,(0,0,1) if abs(ax[2])<.9 else (0,1,0));u/=np.linalg.norm(u);v=np.cross(ax,u);C=[np.asarray(o)+r*(u*math.cos(t)+v*math.sin(t)) for t in np.linspace(a0,a1,k)];sweep(m,C,w,w,tile,sl,7,ax,.4,cap=a1-a0<6.2)
def pommel_ring(m,y,r):
    lathe(m,[(.012,.0),(.021,-.006),(.024,-.014),(.018,-.022),(.010,-.026)],20,'pol',GO,tr(0,y,0),50,(.85,1));tor(m,(0,y-.026-r,0),(1,0,0),r,.0052,30);gemcut(m,(0,y-.026-r,0),r*.55,(1,0,0),1.25,10)
    for s in(1,-1):horn(m,[(0,y-.022,s*.010),(0,y-.034,s*(r+.012)),(0,y-.060,s*(r+.020)),(0,y-.078,s*(r+.008))],.0058,.0008,12,fl=.6)
# ── 칼
def sword(k):
    m=Mesh();grip(m,-.158,.036)
    for y in(-.158,.036):collar(m,y,.0245)
    collar(m,-.062,.0215,h=.0045)
    if k=='D':
        cu=lambda t:-.040*t*t;wf=lambda t:((.0300*(1+.16*math.exp(-((t-.02)/.05)**2)-.16*math.sin(math.pi*min(1,t*1.25))+.20*math.exp(-((t-.80)/.10)**2)))*(1 if t<.84 else max(.0,1-((t-.84)/.16)**1.7))+.0002,)*2
        blade(m,.985,wf,cu,.0062,'bD',.105)
        place(m,DH,(0,.108,.012),(0,1,0),(0,0,1),.150)
        # 목이 자루로 이어짐, 아래로 말린 구름 코등이
        lathe(m,[(.021,.040),(.030,.048),(.034,.060),(.032,.075)],24,'scale',GO,None,50,(.85,1))
        for s in(1,-1):
            horn(m,[(0,.050,s*.024),(0,.040,s*.058),(0,.052,s*.090),(0,.078,s*.094),(0,.084,s*.074),(0,.070,s*.068)],.0105,.0015,22,fl=.62,seg=.05)
            horn(m,[(0,.046,s*.030),(0,.022,s*.052),(0,.002,s*.050),(0,-.004,s*.036)],.0070,.001,14,fl=.6)
            for i in range(3): # 날 밑동의 불꽃 가시
                y=.27+.045*i;w=wf((y-.105)/.985)[0];horn(m,[(0,y-.03,s*w*.55),(0,y,s*(w+.010)),(0,y+.040,s*(w+.020-.004*i)),(0,y+.062,s*(w+.012-.004*i))],.0085-.001*i,.0006,10,fl=.42)
        pommel_ring(m,-.162,.021)
    elif k=='P':
        cu=lambda t:0;wf=lambda t:((.0255+.0125*math.sin(math.pi*min(1,max(0,(t-.12)/.80)))**1.6+.008*math.exp(-(t/.06)**2))*(1 if t<.78 else max(0,1-((t-.78)/.22)**1.9))+.0002,)*2
        blade(m,.99,wf,cu,.0060,'bP',.080,tip=.80)
        for s in(1,-1):
            # 세 겹 날개: 큰 깃 → 덮는 깃
            for L,(n,a0,a1,l0,l1,w,off,x) in enumerate(((9,4,78,.215,.150,.0145,.030,.000),(8,8,80,.140,.098,.0130,.026,.0042),(6,14,84,.078,.060,.0110,.020,.0080))):
                for i in range(n):
                    t=i/(n-1);a=math.radians(a0+(a1-a0)*t);d=V(0,math.sin(a),s*math.cos(a));o=V(0,.066+.012*t,s*(off-.014*t));l=l0+(l1-l0)*t
                    for f in((1,-1) if L else (0,)):
                        feather(m,o+V((f or 0)*(x+.0008*i*0),0,0),d+V((f or 0)*.05,0,0),(f or 1,0,0),l,w,(.05 if f else .0),-.16*s*(f or 1),GO if L!=1 else EN,EN if L!=1 else GO,9 if L<2 else 6,.0019,'fea',.60 if L==0 else .72)
        for s in(1,-1):rosette(m,(s*.0125,.066,0),(s,0,0),.031,10)
        lathe(m,[(.021,.040),(.027,.046),(.026,.060),(.020,.075)],24,'gold',GO,None,50,(.75,1))
        lathe(m,[(.012,.0),(.021,-.005),(.023,-.012),(.016,-.020)],20,'pol',GO,tr(0,-.158,0),50,(.85,1));place(m,PH,(0,-.212,.004),(0,-.35,1),(0,1,.35),.070)
    else:
        cu=lambda t:0;wf=lambda t:((.0275-.004*t+.010*math.exp(-((t-.16)/.05)**2)+.006*math.exp(-((t-.86)/.05)**2))*(1 if t<.86 else max(0,1-((t-.86)/.14)**1.35))+.0002,)*2
        blade(m,.985,wf,cu,.0062,'bS',.070,tip=.88)
        # 초승달 코등이: 두께가 변하는 달, 안쪽에 남빛 테
        for r,w,sl,x in((.112,.021,GO,.0075),(.098,.0075,EN,.0098)):
            an=np.linspace(math.radians(196),math.radians(-16),44);C=[(0,.150-0.0+r*math.sin(-abs(0)+a+math.pi)*1.0,r*math.cos(a+math.pi)) for a in an];sweep(m,C,lambda t:w*math.sin(math.pi*t)**.62+.0006,lambda t:x*math.sin(math.pi*t)**.5+.0006,'gold' if sl==GO else 'pol',sl,10,(0,0,1) if 0 else (0,1,0),.085,shape=lambda a:(np.sign(np.cos(a))*np.abs(np.cos(a))**.9,np.sign(np.sin(a))*np.abs(np.sin(a))**1.1))
        for s in(1,-1):
            for i in range(9): # 별빛 살
                a=math.radians(-90+(i-4)*21);d=V(0,math.sin(a),math.cos(a));l=.050 if i%2==0 else .030;o=V(0,.150,0)+d*.118;gemcut(m,o+d*l*.25,.0050,(1,0,0),1.,8) if i%2 and s>0 else None
                if s>0:horn(m,[o-d*.012,o+d*l*.4,o+d*l],.0068 if i%2==0 else .0050,.0005,6,fl=.6)
            rosette(m,(s*.0110,.060,0),(s,0,0),.030,8,(GO,GO),.44);gemcut(m,(s*.0072,.150,0),.0115,(s,0,0),2.1,10);tor(m,(s*.0070,.150,0),(1,0,0),.0165,.0016)
            for i in range(3):gemcut(m,(s*.0050,.205+.034*i,0),.0050-.0008*i,(s,0,0),1.7,8)
            horn(m,[(0,.060,s*.020),(0,.046,s*.048),(0,.056,s*.070),(0,.074,s*.066)],.0080,.001,14,fl=.6)
        lathe(m,[(.021,.040),(.028,.046),(.027,.062),(.020,.078)],24,'gold',GO,None,50,(.8,1))
        lathe(m,[(.012,.0),(.021,-.005),(.023,-.012),(.014,-.022)],20,'pol',GO,tr(0,-.158,0),50,(.85,1));an=np.linspace(-.4,math.pi+.4,26);sweep(m,[(0,-.200-.024*math.sin(a),.024*math.cos(a)) for a in an],lambda t:.0085*math.sin(math.pi*t)**.7+.0004,lambda t:.0050*math.sin(math.pi*t)**.6+.0004,'pol',GO,8,(0,1,0),.4);gemcut(m,(0,-.196,0),.011,(1,0,0),1.35,10)
    shade(m,.0030);return m
# ── 활: 앞(적 쪽)이 +z. 시위 자리는 예전 값 그대로
def lim(e):return spline([(0,e*y*1.2,z) for y,z in((0,.022),(.1,.034),(.22,.03),(.4,-.028),(.56,-.1),(.68,-.12),(.78,-.09),(.85,-.02))],80)
def limb(m,e,w,tile='lac',sl=LA):
    C=lim(e);T,X,Y=frames(C,(1,0,0));f=lambda t:w*(1-.55*t);sweep(m,C,lambda t:f(t)*.86,lambda t:f(t)*1.0,tile,sl,12,(1,0,0),.13)
    sweep(m,C+Y*np.array([f(t)*.80*(1 if (Y[0]@V(0,0,1))>0 else -1) for t in np.linspace(0,1,80)])[:,None],lambda t:f(t)*.62,lambda t:f(t)*.42,'gold',GO,8,(1,0,0),.12);return C,T,Y*(1 if (Y[0]@V(0,0,1))>0 else -1),f
def bandon(m,C,T,i,r,h=.007):
    t=T[i];x=V(1,0,0);z=np.cross(x,t);z/=np.linalg.norm(z);ring(m,r,.005,h,'band',GO,basis(C[i],x,t,z),24,4)
def bow(k):
    m=Mesh();grip_=np.linspace(0,1,2);P=Mesh();grip(P,-.075,.075,.0165,.021);m.merge(P,tr(0,0,.022))
    for s in(1,-1):ring(m,.0265,.006,.008,'band',GO,tr(0,s*.078,.024),28,4,(.85,1));ring(m,.0285,.006,.004,'pol',GO,tr(0,s*.092,.026),28,4,(.85,1))
    for e in(1,-1):
        C,T,Y,f=limb(m,e,.0205 if k!='S' else .0190)
        for i in(14,40,60,72):bandon(m,C,T,i,f(i/79)*1.22,.006)
        tp=C[-1];horn(m,[C[-4],tp,tp+V(0,e*.030,.018),tp+V(0,e*.040,.046),tp+V(0,e*.022,.064)],.0125,.002,14)
        if k=='D':
            # 용이 활몸을 감아 오르며 끝에서 입을 벌림
            n=150;i0,i1=8,66;idx=np.linspace(i0,i1,n);D=[];
            for j,q in enumerate(idx):
                a=q-int(q);i=int(q);c=C[i]*(1-a)+C[min(79,i+1)]*a;y=Y[i]*(1-a)+Y[min(79,i+1)]*a;t=j/(n-1);an=t*2*math.pi*2.75+math.pi*.25;r=f(q/79)+.0095;D.append(c+(V(1,0,0)*math.sin(an)+y*math.cos(an))*r)
            sweep(m,D,lambda t:.0030+.0092*math.sin(math.pi*min(1,.10+.72*t))**.8,lambda t:.0030+.0092*math.sin(math.pi*min(1,.10+.72*t))**.8,'scale',GO,10,(1,0,0),.075)
            i=66;place(m,DS,C[i]+Y[i]*.020+T[i]*.028,T[i]+Y[i]*.55,Y[i]-T[i]*.3,.088)
            for j in range(9):
                i=16+j*5;c=C[i]+Y[i]*f(i/79)*.9;s=.9-.05*j;horn(m,[c,c+(Y[i]*.030+T[i]*.012)*s,c+(Y[i]*.042+T[i]*.046)*s,c+(Y[i]*.030+T[i]*.074)*s],.0100*s,.0006,10,fl=.40,sl=GO if j%2 else EN)
            gemcut(m,(0,e*.112,.055),.0125,(0,0,1),1.5,10)
        elif k=='P':
            for L,(st,l0,l1,w,lift,rk) in enumerate(((5,.205,.120,.0165,.46,1.1),(5,.120,.078,.0140,.70,.95))):
                for j in range(12):
                    i=9+j*st-(2 if L else 0);t=j/11
                    if i>70:continue
                    l=l0+(l1-l0)*t
                    for s in(1,-1):feather(m,C[i]+Y[i]*f(i/79)*.55+V(s*f(i/79)*.55,0,0),T[i]+Y[i]*lift*(1-.35*t)+V(s*(.16+.16*L),0,0),V(s,0,0)+Y[i]*.25,l,w*(1-.25*t),.06,0,GO if L else EN,EN if L else GO,8,.0018,'fea',.62)
            i=70;place(m,PH,C[i]+Y[i]*.022+T[i]*.02,T[i]+Y[i]*.8,Y[i]-T[i],.085)
        else:
            # 바깥에 겹친 초승달 칼날과 사이의 별
            j=np.arange(10,76);t=np.linspace(0,1,len(j));O=np.array([C[a]+Y[a]*(.018+.066*math.sin(math.pi*b)**.8) for a,b in zip(j,t)]);bl=lambda a:(np.cos(a),np.sin(a)*(1-.0*np.cos(a)))
            sweep(m,O,lambda q:.0032*math.sin(math.pi*q)**.4+.0006,lambda q:.0150*math.sin(math.pi*q)**.7+.0008,'steel',ST,8,(1,0,0),.12,shape=lambda a:(np.sign(np.cos(a))*np.abs(np.cos(a))**2.2,np.sin(a)),crease=20);sweep(m,O-0.0,lambda q:.0050*math.sin(math.pi*q)**.4+.0005,lambda q:.0052*math.sin(math.pi*q)**.5+.0005,'pol',GO,8,(1,0,0),.12)
            for a in range(5):
                q=9+a*11;i=j[0]+q;p=(C[i]+Y[i]*f(i/79)+O[q])/2;s=.0125-.0012*a;gemcut(m,p,s,(1,0,0),1.7,8);tor(m,p,(1,0,0),s*1.35,.0016,20)
                horn(m,[C[i]+Y[i]*f(i/79)*.8,p-Y[i]*s*1.2],.004,.0025,3);horn(m,[p+Y[i]*s*1.2,O[q]],.0025,.004,3);horn(m,[O[q]+Y[i]*.010,O[q]+Y[i]*.028+T[i]*.010,O[q]+Y[i]*.036+T[i]*.034],.0075,.0005,8,fl=.45)
            gemcut(m,(0,e*.112,.055),.0125,(0,0,1),1.5,10)
    if k=='P':
        for s in(1,-1):rosette(m,(s*.017,.108,.026),(s,0,0),.026,10);rosette(m,(s*.017,-.108,.026),(s,0,0),.026,10)
    shade(m,.0036);return m
# ── 지팡이: 고리 한가운데 y=1.084
def staff(k):
    m=Mesh();cy=1.084;sweep(m,[(0,y,0) for y in np.linspace(-.63,.90,18)],lambda t:.0150+.0035*(1-t),lambda t:.0150+.0035*(1-t),'lac',LA,14,(1,0,0),.14)
    for y in(-.60,-.34,-.30,.30,.34,.80):collar(m,y,.0245,(1,1),.008)
    for y in(-.32,.32):bead(m,y,.025,(1,1))
    P=Mesh();grip(P,-.16,.22,.0185,.0185);m.merge(P,np.eye(4))
    lathe(m,[(.019,-.61),(.027,-.625),(.030,-.645),(.020,-.665),(.013,-.69),(.0005,-.78)],16,'pol',GO,None,30)
    lathe(m,[(.018,.80),(.036,.835),(.040,.850),(.026,.868),(.030,.884),(.044,.905),(.047,.918),(.030,.934),(.014,.94)],28,'gold',GO,None,40,rep=2)
    ball(m,(0,cy,0),.066,28)
    if k=='D':
        P=[]
        for t in np.linspace(0,1,120):a=t*2*math.pi*3.1;r=.027+.006*t;P.append((math.sin(a)*r,.36+.47*t,math.cos(a)*r))
        a_=np.linspace(0,1,70);x0=np.array(P[-1]);L=[(0.02,.875,.030),(-.050,.915,.028)]
        for t in np.linspace(0,1,56):a=math.radians(232-t*212);r=.150+.012*t;L.append((math.cos(a)*r,cy+math.sin(a)*r,.018*(1-t)))
        C=spline(np.vstack([P,L]),340);wd=lambda t:.0035+.0150*math.sin(math.pi*min(1,.06+.80*t))**.75;sweep(m,C,wd,wd,'scale',GO,12,(0,0,1),.095)
        T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)
        for i in range(215,332,7): # 등지느러미
            o=C[i];d=o-V(0,cy,0);d[2]=0;d/=np.linalg.norm(d);w=wd(i/339);horn(m,[o+d*w*.7,o+d*(w+.022)-T[i]*.006,o+d*(w+.034)-T[i]*.030],.0088,.0005,7,fl=.32,sl=EN,tile='fea',seg=.2,ref=(0,0,1))
        o=C[-1];d=V(0,cy,0)-o;d/=np.linalg.norm(d);place(m,DU,o+T[-1]*.030-d*.004,T[-1]*.55+d*.95,-d*.6+T[-1]*.8,.160)
        for i in range(4): # 아래에서 구슬을 받치는 발톱
            a=math.pi/4+i*math.pi/2;c,q=math.cos(a),math.sin(a);horn(m,[(c*.018,.915,q*.018),(c*.058,.965,q*.058),(c*.072,1.02,q*.072),(c*.060,cy-.018,q*.060)],.0100,.0009,14)
    elif k=='P':
        for s in(1,-1):
            for L,(n,a0,a1,l0,l1,w,z,sl) in enumerate(((11,-24,80,.255,.215,.0195,0,GO),(9,-16,78,.165,.140,.0175,.006,EN),(7,-4,74,.095,.085,.0150,.011,GO))):
                for i in range(n):
                    t=i/(n-1);a=math.radians(a0+(a1-a0)*t);d=V(s*math.cos(a),math.sin(a),0);b=math.radians(-62+120*t);o=V(s*math.cos(b)*.070,cy+math.sin(b)*.074-.004,0);l=l0+(l1-l0)*t-.03*math.cos(math.pi*t*1.)
                    for f in((1,-1) if L else (0,)):feather(m,o+V(0,0,(f or 0)*z),d+V(0,0,(f or 0)*.10),(0,0,f or 1),l,w,.05 if f else 0,.20*s*(f or 1),sl,EN if sl==GO else GO,9,.0022,'fea',.62)
        tor(m,(0,cy,0),(0,0,1),.078,.0070,44);tor(m,(0,cy,0),(0,0,1),.092,.0032,44,EN)
        for i in range(5):a=math.radians(-90+(i-2)*30);feather(m,(math.cos(a)*.05,.93+.0*i,0),(math.cos(a)*.9,math.sin(a),0),(0,0,1),.13-.02*abs(i-2),.014,.0,0,GO,EN,8,.002)
        place(m,PH,(0,cy+.115,.004),(.35,.35,1),(0,1,-.3),.125)
        for s in(1,-1):horn(m,[(0,.90,s*.02),(s*.02,.95,s*.055),(s*.01,1.00,s*.075),(0,cy-.03,s*.070)],.0085,.001,14)
    else:
        for r,w,sl,x in((.172,.031,GO,.0105),(.153,.0100,EN,.0140)):
            an=np.linspace(math.radians(-62),math.radians(242),60);C=[(r*math.sin(a-math.pi/2)*1.,cy-r*math.cos(a-math.pi/2)*1.,0) for a in an];sweep(m,C,lambda t:w*math.sin(math.pi*t)**.62+.0006,lambda t:x*math.sin(math.pi*t)**.5+.0006,'gold' if sl==GO else 'pol',sl,12,(0,1,0),.105)
        for i in range(13):
            a=math.radians(-90+(i-6)*19);d=V(math.cos(a),math.sin(a),0);o=V(0,cy,0)+d*.184;l=.075 if i%2==0 else .040
            if i==6:continue
            horn(m,[o-d*.010,o+d*l*.4,o+d*l],.0100 if i%2==0 else .0070,.0006,7,fl=.55)
            if i%2:gemcut(m,o+d*(l+.010),.0075,(0,0,1),1.5,8)
        for ax,r in(((.25,1,.25),.106),((-.5,.55,.65),.122)):
            ax=V(*ax);ax/=np.linalg.norm(ax);u=np.cross(ax,(0,0,1));u/=np.linalg.norm(u);ring(m,r,.0035,.0062,'band',GO,basis((0,cy,0),u,ax,np.cross(u,ax)),48,4)
            for i in range(4):a=i*math.pi/2+.4;p=V(0,cy,0)+(u*math.cos(a)+np.cross(ax,u)*math.sin(a))*r;gemcut(m,p,.0085,(0,0,1),1.,8)
        for s in(1,-1):horn(m,[(0,.905,0),(s*.03,.945,.02*s),(s*.018,.985,.045*s),(0,cy-.045,.050*s)],.0085,.001,12)
        gemcut(m,(0,cy+.172,0),.020,(0,0,1),1.6,10);tor(m,(0,cy+.172,0),(0,0,1),.028,.003)
        for i in range(8):a=i*math.pi/4;d=V(math.cos(a),math.sin(a),0);horn(m,[V(0,cy+.172,0)+d*.028,V(0,cy+.172,0)+d*(.056 if i%2==0 else .042)],.0050,.0004,4,fl=.6)
    shade(m,.0036);return m
if __name__=='__main__':
    B={}
    for i,(n,f) in enumerate((('0',sword),('1',bow),('2',staff))):
        if len(sys.argv)>1 and n not in sys.argv[1]:continue
        for k in 'DPS':
            m=f(k);nm='h'+n+k;pack({nm:m},f'hv{n}{k}.json',1.6/32767);B[nm]=m
    import pickle;pickle.dump({k:v.p for k,v in B.items()},open('b.pkl','wb'))
    from prev import draw;from PIL import Image
    L=[draw(m,math.pi/2 if n[1]!='2' else 0,0,430,900) for n,m in B.items()];Image.fromarray(np.hstack(L)).save('b.jpg',quality=92)
