import subprocess as sp,re,sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
SR=48000;Q='../mus/'
# tema, segundos por pulso, segundo de la caída en el tema, pulso de la caída en el video, efectos (id, pulso, dB, paneo)
V={'camomila':(928,.5,15.998,12,[(2356,-.1+i*.93,-7,(-.4,.4)[i%2]) for i in range(1,11)]+[(1464,11.4,-2,0),(2299,12,0,0)]+[(2356,14+i*1.35,-6,0) for i in range(4)]+[(1791,19.7,-9,0),(1461,22.6,-5,.3),(2354,23.6,-2,0),(2568,26,0,0),(1791,26.5,-4,0),(1464,29.9,-6,-.3),(2356,33.1,-4,0),(2356,34.2,-4,0),(1461,37.6,-4,0)]),
'in-her-oven':(1119,60/119.98,7.994,12,[(1461,2.3,-5,.4),(1464,6.2,-4,0),(2568,8,0,0),(2568,9.9,0,0),(168,11.4,-5,0),(2299,12,0,0),(2356,12.8,-3,0),(1464,17,-6,0),(2568,19,0,0),(2568,21.4,0,0),(168,22.4,-6,0),(2354,23,-1,0),(2568,26,0,0),(1791,26.5,-4,0),(2356,32,-5,0),(2356,33.2,-2,0),(1461,37.6,-4,0)]),
'amour-du-chocolat':(207,.5,87.978,14,[(1461,5,-5,0)]+[(2356,5.6+i*.85,-3,(-.3,0,.3)[(i-1)%3]) for i in range(1,10)]+[(2299,14,0,0),(1464,14.8,-4,0),(168,16.7,-6,0),(2354,17,-2,0),(1464,23.7,-6,0),(2568,26.4,0,0),(1791,26.9,-4,0),(1461,30.5,-4,0),(2356,31.4,-6,0),(2356,32,-6,0),(2356,32.6,-6,0),(1791,33.6,-7,0),(1461,37.6,-4,0)]),
'dulce-maria':(776,60/118,16.292,12,[(1464,.1,-7,.3),(1464,.9,-7,-.3),(1464,1.6,-7,.3),(1461,5.5,-4,0),(2568,8,0,0),(2568,9,0,0),(2568,10,0,0),(1464,10.8,-6,0),(2299,12,0,0),(1791,12.6,-8,0),(1461,17.3,-4,0),(2568,22,0,0),(1791,22.6,-4,0),(1461,27.5,-4,0)]+[(2356,28.6+i,-5,(-.3,.3)[i%2]) for i in range(4)]+[(2356,32.8,-5,0),(1461,37.6,-4,0)])}
def lee(f):return np.frombuffer(sp.run(['ffmpeg','-loglevel','error','-i',f,'-ar','48000','-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').reshape(-1,2).astype(float)
rm=lambda x:np.sqrt((x**2).mean()+1e-12);env=lambda s,w:np.sqrt(np.convolve((s**2).mean(1),np.ones(w)/w,'same'));lp=lambda x,f:sosfilt(butter(4,f,'lowpass',fs=SR,output='sos'),x,axis=0)
fx={}
def F(i):
    if i not in fx:
        y=lee(Q+f'fx/{i}.mp3');e=env(y,960);fx[i]=(y/e.max(),int(e.argmax()) if i!=2299 else int(np.argmax(e>.25*e.max())))
    return fx[i]
def lufs(f):
    r=sp.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;r=r[r.rindex('Summary'):];return float(re.search(r'I:\s*(\S+)',r)[1]),float(re.search(r'Peak:\s*(\S+)',r)[1])
for m in sys.argv[1:] or V:
    tid,P,dr,b0,E=V[m];S=lambda b:int(round(b*P*SR));n=S(44);y=lee(Q+f't/{tid}.mp3');d=int((dr-.004)*SR);a=y[d-S(b0):d-S(b0)+n].copy();assert len(a)==n
    c=a[S(b0):S(b0+24)];k=.16/rm(c);pre=rm(a[:S(b0-1)])*k/.16;a*=k;t=np.arange(n)/SR/P
    # un solo tramo del tema, seguido: lo de antes de la caída sube hasta -4 dB y hay medio pulso de aire
    g=np.interp(t,[0,b0-.6,b0-.55,b0-.04,b0],[1,1.12,.08,.08,1]);sub=min(4.0,max(1,.6/pre));g=np.where(t<b0-.04,g*sub,g);X=a*g[:,None]
    for i,b,db,pan in E:
        s,q=F(i);j=S(b)-q;s=s*.16*10**(db/20)*np.array([1-max(0,pan),1+min(0,pan)])
        if j<0:s=s[-j:];j=0
        s=s[:n-j];X[j:j+len(s)]+=s
    s,_=F(645);k=int(env(s,9600).argmax());r=s[max(0,k-S(6)):k].copy();r*=(np.linspace(0,1,len(r))**1.8*.16)[:,None];r[-400:]*=np.linspace(1,0,400)[:,None];j=S(b0-.55);r=r[-j:];X[j-len(r):j]+=r
    X[:480]*=np.linspace(0,1,480)[:,None];z=int(1.1*SR);X[-z:]*=(np.cos(np.linspace(0,np.pi/2,z))**1.3)[:,None]
    f=f'out/{m}-mez.wav';o=f'out/{m}.wav';sf.write(f,X/max(1,abs(X).max()),SR,subtype='FLOAT');g=-14-lufs(f)[0]
    for _ in range(3):
        sp.run(['ffmpeg','-y','-loglevel','error','-i',f,'-af',f'volume={g}dB,aresample=192000,alimiter=limit=0.8:level=false:attack=3:release=60,aresample=48000','-ar','48000',o],check=True);I,K=lufs(o);g+=-14-I
    Y,_=sf.read(o);D=env(lp(Y,4000),192)[::48];D=np.maximum(0,D[6:]-D[:-6]);ms=[int(np.argmax(D[int(b*P*1000)-60:int(b*P*1000)+60]))-57 for b in(b0,16,20,24,28,32,36,40)]
    dB=[round(float(20*np.log10(rm(Y[S(b):S(b+2)])+1e-5))) for b in range(0,44,2)];print(m,round(I,1),'LUFS pico',K,'previo x%.1f'%sub,'golpes ms',ms,dB,flush=True)
