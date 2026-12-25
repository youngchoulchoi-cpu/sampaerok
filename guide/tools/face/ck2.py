import sys;sys.argv=['x'];from bake2 import *
for sx,ph in(('f','h_f2_9'),('m','h_m1_7')):
    p=cv2.imread(f'/tmp/fx/{ph}.png');I,D,r,Lr,Lp,La,M,f,f2=fit('n'+sx,p);S=D['skin'];L=D.get('lash');q1=px(I,S['p1']);q0=px(I,S['p0']);dq=field(f2,I);z=S['p1'][:,2]
    q2=q1+bilin(dq,q1)
    E=D['eye'];e1=px(I,E['p1'])
    for n,i in(('위',159),('아래',145),('안',133),('밖',33),('위L',386),('아래L',374)):
        d=np.hypot(*(q1-Lr[i,:2]).T)+(z<z.max()-.09)*999;j=np.argmin(d);print(sx,n,'그림점',Lr[i,:2].round(),'꼭짓점 p0',q0[j].round(),'p1',q1[j].round(),'p2',q2[j].round(),'목표',La[i].round())
    if L:l0,l1=px(I,L['p0']),px(I,L['p1']);w=l1[:,0]<450;print('속눈썹 p0',l0[w].min(0).round(),l0[w].max(0).round(),'p1',l1[w].min(0).round(),l1[w].max(0).round())
    w=e1[:,0]<450;print('눈알',e1[w].min(0).round(),e1[w].max(0).round())
    a=r.copy()
    for t in S['i']:
        if z[t].min()>z.max()-.06:cv2.polylines(a,[q1[t].astype(np.int32)],True,(0,255,0),1)
    b=cv2.imread(f'/tmp/fx/{ph}.png');b=cv2.warpAffine(b,M,(900,900))
    for t in S['i']:
        if z[t].min()>z.max()-.06:cv2.polylines(b,[q2[t].astype(np.int32)],True,(0,255,0),1)
    x0,y0=Lr[OV,:2].min(0).astype(int)-10;x1,y1=Lr[OV,:2].max(0).astype(int)+10;cv2.imwrite(f'/tmp/lgw/ck_{sx}.png',np.hstack([cv2.resize(a[y0:y1,x0:x1],None,fx=2,fy=2),cv2.resize(b[y0:y1,x0:x1],None,fx=2,fy=2)]))
