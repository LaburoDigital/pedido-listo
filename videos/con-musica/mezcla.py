import json,subprocess as sp,sys,re,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
PL=json.load(open('v3/plan.json'));SR=48000
def lee(f,ss=0,d=None):
    c=['ffmpeg','-loglevel','error']+['-i',f,'-ss',str(ss)]+(['-t',str(d)] if d else [])+['-ar','48000','-ac','2','-f','f32le','-'];return np.frombuffer(sp.run(c,capture_output=True,check=True).stdout,'<f4').reshape(-1,2).astype(float)
rm=lambda x:np.sqrt((x**2).mean()+1e-12);fl=lambda x,f,k:sosfilt(butter(4 if k=='lowpass' else 2,f,k,fs=SR,output='sos'),x,axis=0)
fx={}
def F(i):
    if i not in fx:
        y=lee(f'fx/{i}.mp3');e=np.sqrt(np.convolve((y**2).mean(1),np.ones(960)/960,'same'));fx[i]=(y/e.max(),int(e.argmax()) if i!=2299 else int(np.argmax(e>.25*e.max())))
    return fx[i]
for m,p in PL.items():
    if len(sys.argv)>1 and m not in sys.argv[1:]:continue
    P=p['P'];S=lambda b:int(round(b*P*SR));n=int(p['dur']*SR);y=lee(f"t/{p['id']}.mp3");d=int((p['drop']-.004)*SR);X=np.zeros((n+SR,2));fd=int(.008*SR)
    L=y[d:d+S(28)];y=y*.16/rm(L)
    def pega(s,b,g=1):
        s=s.copy()*g;s[:fd]*=np.linspace(0,1,fd)[:,None];s[-fd:]*=np.linspace(1,0,fd)[:,None];j=S(b);s=s[:len(X)-j];X[j:j+len(s)]+=s
    # 1) arranca arriba, con el estribillo
    a=y[d:d+S(28)+fd].copy()
    # historia: la música se tapa y se abre justo en la oferta
    t=np.arange(len(a))/SR/P;w=np.interp(t,[3.9,4.1,8.5,10],[0,1,1,0])[:,None];a=a*(1-w)+fl(a,480,'lowpass')*w*1.15
    # medio tiempo de aire antes de que caiga el precio
    a*=np.interp(t,[19.42,19.5,19.97,20],[1,.06,.06,1])[:,None]
    pega(a,0)
    # 2) subida: la parte previa del tema, creciendo; sin repetir golpes (la licencia permite editar, no remezclar)
    q=y[d-S(8):d-S(8)+S(8)].copy();lv=.16/rm(q);x=np.linspace(0,1,len(q));q=q*lv*(10**(np.interp(x,[0,1],[-6,0])/20))[:,None];q=fl(q,90,'highpass');pega(q[:S(7.2)],28)
    X[S(35.2):S(36)]=0
    # 3) caída: estribillo entero, el punto más fuerte
    pega(y[d:d+S(12)+SR//4],36,1.18)
    def pon(i,b,db,pan=0,largo=None):
        s,k=F(i);s=s[:largo] if largo else s;j=S(b)-k;s=s*.16*10**(db/20)*np.array([1-max(0,pan),1+min(0,pan)])
        if j<0:s=s[-j:];j=0
        s=s[:len(X)-j];X[j:j+len(s)]+=s
    for i,b,db,pn in((1461,4,-6,0),(1464,10,-5,.25),(1461,14,-7,0),(1464,28,-6,-.2),(168,32,-9,0),(2356,20,-3,0),(2354,30,-1,0),(1791,36.06,-3,0),(2568,3.8,-4,0),(2568,17,-4,0),(2568,27,-4,0),(2568,35.35,1,0),(2299,36,1,0)):pon(i,b,db,pn)
    # riser grabado: termina donde empieza el silencio
    s,_=F(645);e=np.sqrt(np.convolve((s**2).mean(1),np.ones(9600)/9600,'same'));k=int(e.argmax());r=s[max(0,k-S(7)):k].copy();r*=(np.linspace(0,1,len(r))**1.6*.16*10**(1/20))[:,None];r[-fd:]*=np.linspace(1,0,fd)[:,None];X[S(35.2)-len(r):S(35.2)]+=r
    X=X[:n];z=int(.7*SR);X[n-z:]*=(np.cos(np.linspace(0,np.pi/2,z))**1.3)[:,None]
    f=f'v3/mez-{m}.wav';sf.write(f,X/max(1,abs(X).max()),SR,subtype='FLOAT')
    def lufs(f):
        r=sp.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;r=r[r.rindex('Summary'):];return float(re.search(r'I:\s*(\S+)',r)[1]),float(re.search(r'Peak:\s*(\S+)',r)[1])
    g=-14-lufs(f)[0];o=f'v3/fin-{m}.wav'
    for _ in range(3):
        sp.run(['ffmpeg','-y','-loglevel','error','-i',f,'-af',f'volume={g}dB,aresample=192000,alimiter=limit=0.8:level=false:attack=3:release=60,aresample=48000','-ar','48000',o],check=True);I,K=lufs(o);g+=-14-I
    Y,_=sf.read(o);dB=[round(float(20*np.log10(rm(Y[S(b):S(b+1)])+1e-5))) for b in range(48)]
    e=np.sqrt(np.convolve((fl(Y,4000,'lowpass')**2).mean(1),np.ones(192)/192,'same'))[::48];D=np.maximum(0,e[6:]-e[:-6])
    ms=[int(np.argmax(D[int(b*P*1000)-60:int(b*P*1000)+60]))-57 for b in(2,4,11,12,16,20,24,36,38,40,44)]
    print(m,round(I,1),'LUFS pico',K,'| caída',round(36*P,2),'s | golpe vs corte ms',ms,'\n  ',[dB[i:i+4] for i in range(0,48,4)],flush=True)
