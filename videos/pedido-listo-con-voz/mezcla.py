# voz + cama de música que baja cuando habla + efectos. Uso: mezcla.py -> out/con.wav y out/sin.wav
import subprocess as sp,re,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,sosfiltfilt
SR=48000;DUR=83.5;n=int(SR*DUR)
def lee(f,ch=2):return np.frombuffer(sp.run(['ffmpeg','-loglevel','error','-i',f,'-ar','48000','-ac',str(ch),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').reshape(-1,ch).astype(float)
def lufs(f):
    r=sp.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;r=r[r.rindex('Summary'):];return float(re.search(r'I:\s*(\S+)',r)[1]),float(re.search(r'Peak:\s*(\S+)',r)[1])
db=lambda x:10**(x/20)
def nivel(x,obj):
    sf.write('out/_t.wav',x*.3,SR,subtype='FLOAT');return x*.3*db(obj-lufs('out/_t.wav')[0])
v=lee('voz/voz.mp3',1)[:,0];v=np.pad(v,(0,max(0,n-len(v))))[:n];v=sosfiltfilt(butter(2,75,'highpass',fs=SR,output='sos'),v)
# compresor suave para que se entienda en el parlante del celu
e=np.sqrt(np.convolve(v**2,np.ones(1440)/1440,'same'))+1e-6;ref=np.percentile(e[e>e.max()*.1],60);v*=np.clip((ref/np.maximum(e,ref*.45))**.35,.6,1.4)
V=nivel(np.stack([v,v],1),-16)
m=lee('../mus/t/532.mp3')[:n];m=np.pad(m,((0,n-len(m)),(0,0)));lo=sosfilt(butter(2,420,'lowpass',fs=SR,output='sos'),m,axis=0)
t=np.arange(n)/SR;ab=np.clip((t-16.9)/.55,0,1)[:,None];m=lo*1.1*(1-ab)+m*ab
M=nivel(m,-28)
h=(np.sqrt(np.convolve(V[:,0]**2,np.ones(4800)/4800,'same'))>.012).astype(float);h=np.convolve(h,np.hanning(19200)/np.hanning(19200).sum(),'same');M*=(db(6)*(1-h)+h)[:,None]
# en el corte de la noche al día la música respira
M*=np.interp(t,[0,.4,16.6,16.9,17.25,17.4,82,83.4],[.3,1,1,.15,.15,1,1,0])[:,None]
E=[(2354,T,-13,p) for T,p in[(.9,.3),(3.4,-.3),(4.3,.3),(6.1,.3),(7.65,-.3),(9.25,.2)]]+[(1464,11.7,-14,0),(2356,15.8,-12,0),(2299,17.4,-9,0),(1461,19.75,-13,0),(2356,21.95,-15,-.3),(2356,22.07,-15,.3),(2356,22.19,-15,0),(2356,22.8,-15,-.3),(2356,23.7,-13,0),(1464,24.65,-15,0),(2568,25.35,-9,0),(2568,26.15,-9,0),(2568,26.95,-9,0),(2354,27.8,-11,0),(1461,30.85,-14,0),(2568,32.15,-7,0),(1791,32.45,-13,0),(2354,33.2,-12,0),(1464,35.5,-14,0)]+[(2356,37.3+i*.22,-14,0) for i in range(3)]+[(1791,38.85,-17,0),(1461,41.2,-14,0),(2568,43.8,-9,0),(2568,44.45,-9,0),(2356,45.5,-11,0),(1464,46.55,-14,0)]+[(2356,49.2+i*.17,-19,(-.3,.3)[i%2]) for i in range(8)]+[(2356,51.95,-12,0),(1461,53.3,-12,0),(1464,55.45,-15,0),(2568,57.55,-8,0),(1791,58.1,-13,0),(2356,59.6,-12,0),(1464,61.5,-15,0),(2356,64.4,-13,0),(1464,66.55,-14,0),(2354,70.1,-14,0),(2356,73.7,-11,0),(1461,74.85,-13,0),(1461,77.4,-14,0),(1791,80.9,-15,0)]
S=np.zeros((n,2));fx={}
for i,T,g,pan in E:
    if i not in fx:
        y=lee(f'../mus/fx/{i}.mp3');q=np.sqrt(np.convolve((y**2).mean(1),np.ones(960)/960,'same'));fx[i]=(y/q.max()*.25,int(np.argmax(q>.7*q.max())))
    s,q=fx[i];j=int(T*SR)-q;s=s*db(g+4)*[1-max(0,pan),1+min(0,pan)]
    if j<0:s=s[-j:];j=0
    s=s[:n-j];S[j:j+len(s)]+=s
for nom,X in(('con',V+M+S),('sin',V+S)):
    sf.write('out/_m.wav',X,SR,subtype='FLOAT');g=-14-lufs('out/_m.wav')[0]
    for _ in range(3):
        sp.run(['ffmpeg','-y','-loglevel','error','-i','out/_m.wav','-af',f'volume={g}dB,aresample=192000,alimiter=limit=0.8:level=false:attack=3:release=60,aresample=48000','-ar','48000',f'out/{nom}.wav'],check=True);I,K=lufs(f'out/{nom}.wav');g+=-14-I
    print(nom,'LUFS',I,'pico',K)
hab=h>.9;r=lambda x,k:20*np.log10(np.sqrt((x[k]**2).mean()));print('voz sobre música hablando: %.1f dB'%(r(V,hab)-r(M,hab)))
