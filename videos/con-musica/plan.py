import json,itertools,math,numpy as np
from scipy.interpolate import PchipInterpolator
A=[0,2.15,4.6,6.85,8.9,13.2,15.2,16.72,17.9]; may={2,3,5,6,8}
M={'casa-merengue':(13,114.90,.403,0,0),'camomila':(692,120.01,.026,1,10),'republica':(696,109.99,.540,2,2),'amour-du-chocolat':(699,89.96,.599,2,0),'in-her-oven':(158,119.99,.027,0,0),'dulce-maria':(963,95.97,.573,1,4)}
O={}
for m,(i,bpm,f,q,bar) in M.items():
    P=60/bpm;D=np.diff(A);best=(9,)
    for ns in itertools.product(*[[max(1,round(d/P)-1),round(d/P),round(d/P)+1] for d in D]):
        c=0;a=0
        for k,n in enumerate(ns):
            r=math.log(n*P/D[k]);c+=r*r*(2.2 if r<0 else 1)*(1+2*(k in(1,)));a+=n
            if k+1 in may:c+=(.05 if a%2 else 0)+(.012 if a%4==2 else 0)
        best=min(best,(c,ns))
    ns=best[1];U=np.r_[0,np.cumsum(ns)*P];fin=math.ceil((U[-1]+2.3)/P)*P;fin=round(fin*30)/30
    g=PchipInterpolator(np.r_[U,fin+1],np.r_[A,17.9+fin+1-U[-1]]);u=np.arange(0,fin+.2,.001);t=g(u);v=np.diff(t)/.001
    O[m]=dict(id=i,bpm=bpm,desde=f+(q+4*bar)*P,U=U.tolist(),A=A,dur=fin,u=u[::10].round(3).tolist(),t=t[::10].round(4).tolist());print(m,ns,'dur %.2f'%fin,'velocidad %.2f a %.2f'%(v.min(),v.max()))
json.dump(O,open('plan.json','w'));open('plan.js','w').write('module.exports='+json.dumps(O))
