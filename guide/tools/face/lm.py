# 얼굴 점 468개 찾기 (mediapipe 모델을 직접 실행)
import numpy as np,cv2
from ai_edge_litert.interpreter import Interpreter
M='/tmp/mpw/m/mediapipe/modules/face_landmark/face_landmark.tflite'
_i=Interpreter(M);_i.allocate_tensors();_in=_i.get_input_details()[0];_o=_i.get_output_details()
def raw(c):
    x=cv2.resize(c,(192,192),interpolation=cv2.INTER_AREA)[...,::-1].astype(np.float32)/255
    _i.set_tensor(_in['index'],x[None]);_i.invoke();R=[_i.get_tensor(o['index']) for o in _o];p=[r for r in R if r.size==1404][0].reshape(468,3);s=[float(r.reshape(-1)[0]) for r in R if r.size==1];return p/192,s
def find(im,box=None):
    h,w=im.shape[:2];b=box or (0,0,w,h)
    for k in range(5):
        x0,y0,x1,y1=b;S=x1-x0;m=cv2.warpAffine(im,np.float32([[1,0,-x0],[0,1,-y0]]),(int(S),int(S)),borderMode=cv2.BORDER_REPLICATE);p,s=raw(m);q=p*S;q[:,0]+=x0;q[:,1]+=y0
        lo,hi=q[:,:2].min(0),q[:,:2].max(0);c=(lo+hi)/2;r=max(hi-lo)*.75;b=(c[0]-r,c[1]-r,c[0]+r,c[1]+r)
    return q,s
L_EYE=[33,133,159,145];R_EYE=[362,263,386,374]
def five(q):return np.float32([q[[33,133]].mean(0)[:2],q[[362,263]].mean(0)[:2],q[1][:2],q[61][:2],q[291][:2]])
FF=np.float32([[192.98138,239.94708],[318.90277,240.1936],[256.63416,314.01935],[201.26117,371.41043],[313.08905,371.15118]])
