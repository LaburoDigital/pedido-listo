import json,subprocess as sp,re,sys,numpy as np,soundfile as sf
P=json.load(open('plan.json'));SR=48000
def lee(f,ss=0,d=None):
    c=['ffmpeg','-loglevel','error','-ss',str(ss)]+(['-t',str(d)] if d else [])+['-i',f,'-ar','48000','-ac','2','-f','f32le','-'];return np.frombuffer(sp.run(c,capture_output=True,check=True).stdout,'<f4').reshape(-1,2).astype(float)
fx={};
def F(i):
    if i not in fx:
        y=lee(f'fx/{i}.mp3');e=np.sqrt(np.convolve((y**2).mean(1),np.ones(960)/960,'same'));k=e.argmax();fx[i]=(y/e[k],k)
    return fx[i]
rm=lambda x:np.sqrt((x**2).mean())
for m,p in P.items():
    if len(sys.argv)>1 and m not in sys.argv[1:]:continue
    n=int(p['dur']*SR);y=lee(f"t/{p['id']}.mp3",p['desde']-.012,p['dur']+.1)[:n].copy();y*=.12/rm(y[:int(p['U'][-1]*SR)]);v=lambda t:float(np.interp(t,p['t'],p['u']))
    g=np.ones(n);a=int(.03*SR);g[:a]=np.linspace(0,1,a);z=int(1.4*SR);g[n-z:]*=np.cos(np.linspace(0,np.pi/2,z))**1.5
    c=v(16.72);i0,i1,i2=[int(x*SR) for x in(c-.36,c-.26,c-.012)];g[i0:i1]*=np.linspace(1,.12,i1-i0);g[i1:i2]*=.12;g[i2:i2+400]*=np.linspace(.12,1,400)
    X=y*g[:,None];E=[]
    def pon(i,t,db,pan=0,pico=True):
        s,k=F(i);j=int(v(t)*SR)-k;w=int(v(t)*SR);loc=max(rm(y[max(0,w-SR//2):w+SR//2]),.06);s=s*loc*10**(db/20)*np.array([1-max(0,pan),1+min(0,pan)])
        if j<0:s=s[-j:];j=0
        s=s[:n-j];X[j:j+len(s)]+=s;E.append((round(v(t),2),i,db))
    for i,t,db,pn in((1461,2.35,-3,0),(1464,4.61,-3,.25),(1461,6.86,-4,0),(168,11.33,-8,0),(1464,13.25,-3,-.2),(168,15.21,-7,0)):pon(i,t,db,pn)
    for t in[1.95,8.35]+([] if m in('amour-du-chocolat','dulce-maria') else [9.75])+[12.6,16.48]:pon(2568,t,-2)
    pon(2356,9.33,-6);pon(2354,13.82,1);pon(1791,16.74,-1)
    sf.write(f'mez-{m}.wav',X*.8/max(.8,abs(X).max()),SR,subtype='PCM_24')
    j=sp.run(['ffmpeg','-hide_banner','-i',f'mez-{m}.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;q=json.loads(j[j.rindex('{'):])
    sp.run(['ffmpeg','-y','-loglevel','error','-i',f'mez-{m}.wav','-af',f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={q['input_i']}:measured_TP={q['input_tp']}:measured_LRA={q['input_lra']}:measured_thresh={q['input_thresh']}:offset={q['target_offset']}:linear=true",'-ar','48000',f'fin-{m}.wav'],check=True)
    r=sp.run(['ffmpeg','-hide_banner','-nostats','-i',f'fin-{m}.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;r=r[r.rindex('Summary'):]
    print(m,re.search(r'I:\s*(\S+)',r)[1],'LUFS pico',re.search(r'Peak:\s*(\S+)',r)[1],E,flush=True)
