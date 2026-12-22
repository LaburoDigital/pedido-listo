# Pasa fotos/<comercio>/<producto>.png a <comercio>/mi-tienda/fotos-demo.js (livianas, embebidas). Correr desde esta carpeta. Necesita Pillow.
import base64,io,json,re,os
from PIL import Image
L=[(m, f[:-4], 0) for m in sorted(os.listdir('fotos')) if os.path.isdir('fotos/'+m) for f in sorted(os.listdir('fotos/'+m))]
for m in ['camomila','republica','amour-du-chocolat','in-her-oven','dulce-maria']:
    lado=400 if m=='republica' else 600
    ps=[(n,Image.open(f'fotos/{m}/{n}.png').convert('RGB').resize((lado,lado),Image.LANCZOS)) for a,n,_ in L if a==m]
    for q in range(84,40,-4):
        o={}
        for n,im in ps:
            b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6)
            o[re.sub(r'^(\d)-','\\1:',n)]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
        t=sum(map(len,o.values()))
        if t<950_000: break
    s='// Fotos de ejemplo de la muestra, livianas y embebidas (originales en fotos/%s/). Lo genera cargar-fotos.py.\nwindow.DEMO_FOTOS = %s;\nwindow.DEMO_DATOS.productos.forEach((p) => { if (!p.imagen_url) p.imagen_url = window.DEMO_FOTOS[p.id] || ""; });\n'%(m,json.dumps(o,indent=1))
    open(f'{m}/mi-tienda/fotos-demo.js','w').write(s); print(m,len(o),f'q{q}',t//1024,'KB')
