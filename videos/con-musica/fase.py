import json,subprocess as sp,numpy as np
from scipy.signal import butter,sosfiltfilt
from scipy.ndimage import uniform_filter1d as uf
SR=24000;H=48 # 2 ms
def lee(i):return np.frombuffer(sp.run(['ffmpeg','-loglevel','error','-i',f't/{i}.mp3','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float)
for m,p in json.load(open('v3/plan.json')).items():
    y=lee(p['id']);P=p['P'];o=p['drop'];B={}
    for n,(a,b) in dict(bombo=(35,110),caja=(180,900),click=(2000,5000),hat=(7500,11500)).items():
        x=sosfiltfilt(butter(3,[a,b],'bandpass',fs=SR,output='sos'),y)**2;x=uf(x,240 if a<100 else 96)[::H];e=np.sqrt(x);d=np.maximum(0,e[4:]-e[:-4]);B[n]=(e,np.r_[0,0,d,0,0])
    # fase fina del pulso con los ataques graves (30 pulsos tras la caída)
    d=B['bombo'][1];c=B['click'][1];ph=np.arange(0,P,.002);k=np.arange(4,60);f=lambda d,q:np.array([d[((o+(k)*q+a)*SR/H).astype(int)].mean() for a in ph])
    print(m,'id',p['id'],'P',round(P,4))
    for n in B:
        v=f(B[n][1],P);v=v/v.max();top=[int(i) for i in np.argsort(-v)];s=[]
        for i in top:
            if all(min(abs(i-j),len(ph)-abs(i-j))>25 for j in s):s.append(i)
            if len(s)==3:break
        print('   %-6s fases ms (fuerza):'%n,[(i*2,round(float(v[i]),2)) for i in s])
    e=B['bombo'][0];print('   grave por medio pulso desde -4:',[int(round(20*np.log10(e[int((o+b/2*P)*SR/H):int((o+(b+1)/2*P)*SR/H)].max()+1e-5))) for b in range(-8,20)])
