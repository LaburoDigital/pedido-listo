import json,numpy as np
from scipy.interpolate import PchipInterpolator
M={'casa-merengue':(927,120.0,10.034,9.85),'camomila':(928,120.0,15.998,9.85),'republica':(1140,120.0,7.998,9.85),'amour-du-chocolat':(207,120.0,87.978,10.05),'in-her-oven':(1119,119.98,7.994,9.85),'dulce-maria':(776,118.0,16.292,10.05)}
O={}
for m,(i,bpm,d,pt) in M.items():
    A=[(0,0),(2,1.1),(4,2.15),(6,3.1),(8,3.95),(9.3,4.4),(10,4.6),(11,5.3),(12,6.05),(13.3,6.62),(14,6.85),(16,7.75),(17,8.35),(18,8.9),(19,9.62),(20,pt+.17),(23,10.88),(24,11.6),(25,11.87),(26,12.15),(27,12.6),(28,13.2),(30,13.9),(31.3,15.0),(32,15.2),(34,15.88),(35.35,16.48),(36,16.72),(38,17.2),(40,17.9),(41,18.15),(42,18.4),(44,18.9),(50,20.4)]
    b,t=map(np.array,zip(*A));P=60/bpm;g=PchipInterpolator(b*P,t);u=np.arange(0,49.5*P,.01);v=np.diff(g(u))/.01
    O[m]=dict(id=i,bpm=bpm,P=P,drop=d,prT=pt,uDrop=36*P,dur=round(48*P*30)/30,t=g(u).round(4).tolist());print(m,'dur %.2f drop %.2f precio %.2f vel %.2f-%.2f'%(48*P,36*P,20*P,v.min(),v.max()))
json.dump(O,open('v3/plan.json','w'))
