# 만든 그림을 512 얼굴로 다듬기 비교: CodeFormer, GPEN
import cv2,numpy as np,onnxruntime as rt,lm,sys
so=rt.SessionOptions();so.intra_op_num_threads=2;so.enable_cpu_mem_arena=False
def run(ss,i,cf):
    x=(i[...,::-1].astype(np.float32)/255-.5)/.5;f={'input':x.transpose(2,0,1)[None]}
    if cf:f['weight']=np.array([.95],np.float64)
    y=ss.run(None,f)[0][0];return((y.transpose(1,2,0)[...,::-1]*.5+.5).clip(0,1)*255).astype(np.uint8)
al={}
for k in sys.argv[1:]:
    a=cv2.imread(f'/tmp/fx/g_{k}.png');a=cv2.resize(a,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC);q,s=lm.find(a);A,_=cv2.estimateAffinePartial2D(lm.five(q),lm.FF);al[k]=cv2.warpAffine(a,A,(512,512),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE);print(k,s,flush=True)
ss=rt.InferenceSession('cf.onnx',so,providers=['CPUExecutionProvider']);R={k:[a,run(ss,a,1)] for k,a in al.items()};del ss
ss=rt.InferenceSession('gp.onnx',so,providers=['CPUExecutionProvider']);n=ss.get_inputs()[0].shape[-1];print('gp',n)
for k in al:g=run(ss,cv2.resize(R[k][1],(n,n),interpolation=cv2.INTER_CUBIC),0);cv2.imwrite(f'/tmp/fx/h_{k}.png',g);R[k].append(cv2.resize(g,(512,512),interpolation=cv2.INTER_AREA))
cv2.imwrite('/tmp/lgw/t2.jpg',np.vstack([np.hstack(r) for r in R.values()]))
