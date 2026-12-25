# 사진 같은 얼굴 만들기 (LCM, CPU)
import numpy as np,onnxruntime as rt,cv2,sys,time,json,gc
D='/home/claude/fg/lcm/';so=rt.SessionOptions();so.intra_op_num_threads=2;so.enable_cpu_mem_arena=False;so.enable_mem_pattern=False
S=lambda p:rt.InferenceSession(D+p,so,providers=['CPUExecutionProvider'])
v=json.load(open(D+'tokenizer/vocab.json'));m=[tuple(l.split()) for l in open(D+'tokenizer/merges.txt').read().split('\n')[1:] if len(l.split())==2]
rk={p:i for i,p in enumerate(m)};import re
def enc(s):
    o=[]
    for w in re.findall(r"[a-z]+|[0-9]|[^\sa-z0-9]+",s.lower()):
        c=list(w[:-1])+[w[-1]+'</w>']
        while len(c)>1:
            b=min(range(len(c)-1),key=lambda i:rk.get((c[i],c[i+1]),1e9))
            if (c[b],c[b+1]) not in rk:break
            c[b:b+2]=[c[b]+c[b+1]]
        o+=[v[x] for x in c]
    return o
def ids(t):a=[49406]+enc(t)[:75]+[49407];return np.array([a+[49407]*(77-len(a))])
B="RAW photo, frontal passport head shot portrait of {who}, looking straight at the camera, symmetrical, calm neutral expression, closed mouth, hair tightly slicked back, bare forehead, bare neck, detailed natural skin pores, soft even diffuse light, plain grey background, 85mm, sharp focus, 8k uhd"
W={'fk':"a stunningly beautiful 27 year old woman, korean swedish mix, actress, oval face, large almond eyes, full lips",'fc':"a stunningly beautiful 29 year old woman, chinese italian mix, supermodel, sharp jawline, cat eyes, red lips",'fj':"a stunningly beautiful 26 year old woman, japanese russian mix, elven supermodel, delicate face, luminous eyes, soft pink lips, fair skin",'mk':"an extremely handsome 28 year old man, korean swedish mix, movie star, clean sharp jawline, thick eyebrows, high nose, short hair",'mc':"an extremely handsome 32 year old man, chinese italian mix, heroic movie star, chiseled jaw, deep set eyes, light stubble, short hair",'mj':"an extremely handsome 27 year old man, japanese russian mix, elven male model, slim sharp face, piercing narrow eyes, high nose, short hair"}
import os
MODE=sys.argv[1];K_=sys.argv[2:]
B="RAW photo, passport photograph of {who}, straight front view, facing camera, symmetrical face, calm confident neutral expression, closed mouth, hair pulled back, detailed natural skin with visible pores, soft even light, plain grey background, 85mm, sharp focus, photorealistic, 8k uhd, dslr"
Q={
'f1':('fk','breathtakingly beautiful sexy korean film star, alluring mature woman aged 33, seductive confident gaze, pure elegant beauty, large clear double eyelid dark brown eyes, long lashes, soft straight eyebrows, full pink lips, small slim face, v-line jaw, high slim nose bridge, flawless glowing skin, black hair in tight bun'),
'f2':('fc',"a stunningly beautiful sexy 34 year old eurasian woman, half chinese half italian supermodel, seductive dark cat eyes, winged eyeliner, arched eyebrows, slim sharp jawline, full deep red lips, black hair in tight bun"),
'f3':('fj',"a stunningly beautiful sultry 37 year old eurasian woman, half japanese half russian film actress, mature, smoky eye makeup, heavy lidded grey eyes, high cheekbones, sculpted face, full wine red lips, dark hair in tight bun"),
'f4':('fk',"a stunningly beautiful sexy 33 year old spanish supermodel, sun tanned skin, seductive hazel eyes, full glossy lips, high cheekbones, dark brown hair in tight bun"),
'f5':('fc',"a stunningly beautiful sexy 33 year old chinese high fashion model, mature adult woman, east asian, long narrow seductive eyes, high cheekbones, sculpted jaw, straight black eyebrows, full red lips, black hair in tight bun"),
'f6':('fj','breathtakingly beautiful sexy korean film star, alluring mature woman aged 33, seductive confident gaze, bright lovely beauty, big sparkling double eyelid eyes, gentle smile, glossy coral lips, rosy cheeks, small slim face, v-line jaw, high slim nose bridge, flawless glowing skin, black hair in tight bun'),
'f7':('fc','breathtakingly beautiful sexy korean film star, alluring mature woman aged 33, seductive confident gaze, sultry mature beauty, deep large double eyelid eyes, smoky eyeliner, sculpted cheekbones, full burgundy lips, small slim face, v-line jaw, high slim nose bridge, flawless glowing skin, black hair in tight bun'),
'f8':('fk',"a stunningly beautiful sultry 38 year old french actress, mature, bedroom green eyes, smoky makeup, elegant nose, high cheekbones, deep rose full lips, auburn hair in tight bun"),
'm1':('mk',"a gorgeous 26 year old male k-pop idol, korean, east asian, clean shaven smooth chin, straight thick black eyebrows, big dark eyes, slim nose, glowing fair skin, black hair"),
'm2':('mc',"a ruggedly handsome tough 35 year old eurasian man, half korean half italian action movie star, strong square jaw, intense dark eyes, heavy black eyebrows, short stubble beard, faint scar, black hair"),
'm3':('mj',"a gorgeous 27 year old eurasian man, half japanese half russian fashion model, clean shaven, very slim delicate sharp face, porcelain skin, long narrow grey eyes, black hair"),
'm4':('mc',"a ruggedly handsome tough 33 year old warrior man, east asian, mongolian actor, bronze sun tanned skin, broad jaw, strong cheekbones, fierce piercing dark eyes, thick black eyebrows, short beard, black hair"),
'm5':('mk',"a gorgeous 29 year old korean drama actor, east asian man, clean shaven, warm gentle dark eyes, natural eyebrows, smooth skin, dark brown hair"),
'm6':('mj',"a gorgeous 31 year old english aristocrat man, clean shaven, cold blue grey eyes, long straight nose, sharp cheekbones, pale skin, dark blond hair"),
'm7':('mc','a gorgeous 32 year old korean action drama lead actor, tough masculine, strong jawline, deep double eyelid eyes, thick black eyebrows, high straight nose, very light stubble, tan skin, short black hair'),
'm8':('mj',"a gorgeous 30 year old eurasian man, half korean half swedish actor, clean shaven, refined masculine face, large light brown eyes, thin nose, brown hair"),
'f9':('fk','breathtakingly beautiful sexy korean film star, alluring mature woman aged 33, seductive confident gaze, sexy chic beauty, large cat shaped double eyelid eyes, winged eyeliner, arched eyebrows, full red lips, small slim face, v-line jaw, high slim nose bridge, flawless glowing skin, black hair in tight bun'),
'f10':('fj','breathtakingly beautiful sexy korean film star, alluring mature woman aged 33, seductive confident gaze, half korean half french, luminous large hazel eyes, defined eyelids, sculpted nose, soft rose lips, small slim face, v-line jaw, high slim nose bridge, flawless glowing skin, brown hair in tight bun'),
'f11':('fc','breathtakingly beautiful sexy korean film star, alluring mature woman aged 33, seductive confident gaze, fresh charming beauty, large round double eyelid eyes, dimples, natural eyebrows, peach lips, small slim face, v-line jaw, high slim nose bridge, flawless glowing skin, black hair in tight bun'),
'f12':('fk','a stunningly beautiful sexy 33 year old korean fashion model, mature adult woman, east asian, sharp fox eyes, winged eyeliner, slim high nose, pointed chin, glossy nude lips, black hair in tight bun'),
'f13':('fj','breathtakingly beautiful sexy korean film star, alluring mature woman aged 33, seductive confident gaze, glamorous sexy beauty, honey tan skin, large almond double eyelid eyes, bronze eyeshadow, full glossy nude lips, small slim face, v-line jaw, high slim nose bridge, flawless glowing skin, black hair in tight bun'),
'f14':('fc','breathtakingly beautiful sexy korean film star, alluring mature woman aged 33, seductive confident gaze, cold noble beauty, large long double eyelid eyes, sharp refined features, straight eyebrows, muted rose lips, small slim face, v-line jaw, high slim nose bridge, flawless glowing skin, black hair in tight bun'),
'f15':('fk','a stunningly beautiful sultry 38 year old chinese film actress, mature femme fatale, east asian, long phoenix eyes, thin arched eyebrows, smoky makeup, dark red full lips, black hair in tight bun'),
'f16':('fc','breathtakingly beautiful sexy korean film star, alluring mature woman aged 33, seductive confident gaze, seductive mature beauty, half korean half italian, deep set large brown eyes, elegant nose, crimson full lips, small slim face, v-line jaw, high slim nose bridge, flawless glowing skin, black hair in tight bun'),
'm9':('mc','a gorgeous 30 year old korean actor, clean shaven, charismatic cold handsome, sharp jawline, long deep eyes, high straight nose, thick straight eyebrows, black hair'),
'm10':('mk','a ruggedly handsome tough 36 year old korean action movie star, east asian, broad square jaw, sharp single eyelid eyes, thick eyebrows, stubble, black hair'),
'm11':('mj','a gorgeous 30 year old chinese drama actor, east asian, clean shaven, noble refined face, phoenix eyes, sword shaped eyebrows, high nose, fair skin, black hair'),
'm12':('mk','a gorgeous 31 year old eurasian man, half korean half french model, clean shaven, warm brown eyes, soft charming smile, defined jaw, wavy brown hair'),
'm13':('mc','a gorgeous 31 year old half korean half spanish actor, clean shaven, tan skin, passionate deep dark eyes, thick eyebrows, high nose, strong jaw, black hair'),
'm14':('mj','a gorgeous 29 year old korean model, clean shaven, small slim face, sleek sharp jaw, elegant long eyes, high nose, fair skin, black hair'),
'm15':('mk','a gorgeous 28 year old japanese actor, east asian, clean shaven, cool sleepy eyes, slim jaw, natural eyebrows, smooth skin, dark hair'),
'm16':('mc','a gorgeous 33 year old korean historical drama general actor, clean shaven, noble strong face, piercing eyes, thick eyebrows, square jaw, black hair')}
W={a:b[1] for a,b in Q.items()}
import shutil
for k,q_ in Q.items():
    if not os.path.exists(f'/tmp/fx/i_{k}.npy') and os.path.exists(f'/tmp/fx/i_{q_[0]}.npy'):shutil.copy(f'/tmp/fx/i_{q_[0]}.npy',f'/tmp/fx/i_{k}.npy')
if MODE=='pre':
    te=None if all(os.path.exists(f'/tmp/fx/e_{q}.npy') for q in W) else S('text_encoder/model.onnx');dt=te.get_inputs()[0].type if te else ''
    for k in [q for q in W if te and not os.path.exists(f'/tmp/fx/e_{q}.npy')]:np.save(f'/tmp/fx/e_{k}.npy',te.run(None,{te.get_inputs()[0].name:ids(B.format(who=W[k])).astype(np.int64 if '64' in dt else np.int32)})[0])
    del te;gc.collect();ve=S('vae_encoder/model.onnx');n=ve.get_inputs()[0];h=np.float16 if '16' in n.type else np.float32
    for k in K_:
        a=cv2.resize(cv2.imread(f'/tmp/fx/{k}_init.png'),(384,512),interpolation=cv2.INTER_AREA)[...,::-1].astype(np.float32)/127.5-1;y=ve.run(None,{n.name:a.transpose(2,0,1)[None].astype(h)})[0].astype(np.float32);print(k,y.shape,y.std());np.save(f'/tmp/fx/i_{k}.npy',(y[:,:4]*.18215 if y.std()>1.5 else y[:,:4]))
    sys.exit()
un=S('unet/model.onnx');I={i.name:(i.shape,i.type) for i in un.get_inputs()}
b=np.linspace(.00085**.5,.012**.5,1000)**2;ac=np.cumprod(1-b);f16=lambda n:np.float16 if '16' in I[n][1] else np.float32
def wemb(w):
    w=np.array([w*1000.]);h=128;e=np.exp(np.arange(h)*-(np.log(10000)/(h-1)));e=w[:,None]*e[None];return np.concatenate([np.sin(e),np.cos(e)],1).astype(np.float32)
for a in K_:
    k,sd,st,N=a.split(':');N=int(N);T0=int(float(st)*999);ts=np.linspace(T0,T0/N*.9,N).astype(int);g=np.random.default_rng(int(sd));x0=np.load(f'/tmp/fx/i_{k}.npy');E=np.load(f'/tmp/fx/e_{k}.npy');x=(ac[ts[0]]**.5*x0+(1-ac[ts[0]])**.5*g.normal(size=x0.shape)).astype(np.float32);t0=time.time()
    for i,t in enumerate(ts):
        d={'sample':x.astype(f16('sample')),'timestep':np.array([t]).astype(np.int64 if 'int' in I['timestep'][1] else f16('timestep')).reshape([1]*len(I['timestep'][0])),'encoder_hidden_states':E.astype(f16('encoder_hidden_states'))}
        if 'timestep_cond' in I:d['timestep_cond']=wemb(7.5).astype(f16('timestep_cond'))
        e=un.run(None,d)[0].astype(np.float32);at=ac[t];p0=(x-(1-at)**.5*e)/at**.5;sc=t*10.;cs=.25/(sc*sc+.25);co=sc/(sc*sc+.25)**.5;den=cs*x+co*p0
        if i<N-1:ap=ac[ts[i+1]];x=(ap**.5*den+(1-ap)**.5*g.normal(size=x.shape)).astype(np.float32)
        else:x=den.astype(np.float32)
        print(a,i,round(time.time()-t0),flush=True)
    np.save(f'/tmp/fx/lat_{k}_{sd}.npy',x);print(a,'완료',flush=True)
print('done',flush=True)
