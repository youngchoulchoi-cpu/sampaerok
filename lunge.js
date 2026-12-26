/* 내딛는 하체: 벨 때마다 한 발을 크게 내딛어 앞무릎을 깊이 굽히고, 반대 다리는 뒤로 길게 뻗음. 타마다 앞발이 바뀜.
   상체 동작(fight.js, msword.js, gsword.js)은 그대로 두고 골반·발·무릎과 몸 기울기만 다시 씀. 달리면서 벨 때는 쓰이지 않음 */
const LUNGE={on:1};
if(typeof FIGHT!=='undefined'&&FIGHT.A){const A=FIGHT.A,I=FIGHT.IX,G=FIGHT.GRP,cl=(x,a,b)=>x<a?a:x>b?b:x,put=(a,g,v)=>G[g].forEach((k,i)=>{if(v[i]!==undefined&&v[i]!==null)a[I[k]]=v[i]});
 // 시간에 따른 값 (닿는 순간 hit): 뒤로 힘 모으기 → 발을 들어 내딛기 → 앞으로 쏟으며 가라앉기 → 버티기 → 일어서기
 const cur=(P,t)=>{if(t<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(t<=P[i][0]){const a=P[i-1],b=P[i],u=(t-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*u*u*(3-2*u)}return P[P.length-1][1]};
 const FR=[[0,.12],[.35,.34],[.72,.94],[1,1],[2.7,1.02],[4,.80]],// 앞발이 나가는 정도 (시간은 닿는 순간을 1로)
  LF=[[0,.035],[.35,.105],[.72,.0],[4,0]],// 앞발 들기
  BK=[[0,.62],[.72,.92],[1,1],[2.7,1.04],[4,.82]],// 뒷발이 빠지는 정도
  DN=[[0,.40],[.35,.30],[.72,.70],[1,.92],[1.7,1.06],[2.7,.90],[4,.55]],// 가라앉기
  HZ=[[0,-.75],[.35,-.45],[.72,.35],[1,.85],[1.7,1],[2.7,.80],[4,.40]],// 골반이 앞뒤로
  LE=[[0,-.35],[.72,.45],[1,1],[1.7,.9],[2.7,.25],[4,0]];// 몸 기울기
 const go=(n,lead,o={})=>{const q=A[n];if(!q||q.lg)return;q.lg=1;const hit=o.hit||.16;for(const s of['f','m'])q[s]=q[s].map((k,i,L)=>{if(i===L.length-1)return k;const a=k.a.slice(),t=k.t/hit,f=s==='f',D=o.d===undefined?1:o.d,fz=(f?.51:.54)*D,bz=(f?-.44:-.48)*D,dn=(f?.225:.215)*D,hz=.105*D,fx=f?.045:.125,bx=f?.055:.150,F=lead==='L'?'L':'R',B=F==='L'?'R':'L',up=o.up?cur(o.up,t):0;
   put(a,'f'+F,[fx,cur(FR,t)*fz,cur(LF,t)*(f?.9:1),.06]);put(a,'f'+B,[bx,cur(BK,t)*bz,(t>.6?.022:.006)+up*.6,f?.42:.62]);
   a[I.hd]=Math.max(.02,cur(DN,t)*dn+(o.dn||0)*(t>=1?1:0));a[I.hz]=cur(HZ,t)*hz;a[I.hx]=(F==='L'?1:-1)*(f?.012:.006);
   a[I['k'+F]]=f?-.06:.10;a[I['k'+B]]=f?-.10:.16;if(up){put(a,'u',[up,up*.8])}else put(a,'u',[0,0]);
   // 앞발이 오른발이면 골반도 오른쪽이 앞으로
   if(F==='R'){a[I.hy]=cl(a[I.hy]*.45+.22,-.10,.60)}else a[I.hy]=cl(a[I.hy]-.06,-.62,.50);
   const e=cur(LE,t)*(o.le===undefined?1:o.le);a[I.cp]=cl(a[I.cp]+.17*e,-.24,.62);a[I.hp]=cl(a[I.hp]+.07*e,-.12,.30);a[I.np]=cl(a[I.np]-.10*e,-.30,.30);a[I.hr]*=.6;return{t:k.t,a}})};
 LUNGE.go=go;LUNGE.old={};for(const n in A)LUNGE.old[n]={T:A[n].T,f:A[n].f.map(k=>({t:k.t,a:k.a.slice()})),m:A[n].m.map(k=>({t:k.t,a:k.a.slice()}))};
 const J=[[0,.05],[.35,.16],[.72,.07],[.95,0],[4,0]];// 뛰어 내려찍기
 for(const p of['s','d'])go(p+'1','L'),go(p+'2','R'),go(p+'3','L',{hit:.19,d:1.12,dn:.02,up:J});
 go('g1','L',{d:1.12});go('g2','R',{d:1.12});go('g3','L',{hit:.19,d:1.22,dn:.03,up:J});
 go('m1','L',{hit:.105});go('m2','R',{hit:.105});go('m3','L',{hit:.115,d:1.05});
 go('c1','L',{hit:.105,d:.80,le:.6});go('c2','R',{hit:.105,d:.80,le:.6});go('c3','L',{hit:.105,d:.90,le:.6});go('c4','L',{hit:.16,d:.9});go('k1','L',{hit:.10,d:.9});
 // 활: 앞뒤로 넓게 벌리고 낮게 버팀. 뒷무릎까지 살짝 굽힘
 for(const n of['b1','b2','b3']){const q=A[n];if(!q||q.lg)continue;q.lg=1;for(const s of['f','m'])q[s]=q[s].map((k,i,L)=>{if(i===L.length-1)return k;const a=k.a.slice(),f=s==='f',w=cl(Math.min(1,(q.T-k.t)/.4),0,1);a[I.fLz]=(f?.31:.38)*w+a[I.fLz]*(1-w);a[I.fRz]=(f?-.29:-.36)*w+a[I.fRz]*(1-w);a[I.hd]+=(f?.07:.10)*w;return{t:k.t,a}})}
}
