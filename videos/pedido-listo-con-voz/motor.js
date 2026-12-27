// Todo se mide en pulsos de la música (t). Cada cuadro sale solo de t: nada corre por su cuenta.
let D,TIT;const $=i=>document.getElementById(i),cl=x=>Math.max(0,Math.min(1,x)),P=(t,a,d)=>cl((t-a)/d),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,out=x=>1-Math.pow(1-x,4),inn=x=>x*x*x,mix=(a,b,p)=>a+(b-a)*p;
const res=x=>x<=0?0:x>=1?1:1+Math.pow(2,-9*x)*Math.sin((x*8-.75)*2.094)*.75;
function es(id,bg){const e=document.createElement('div');e.className='es';e.id=id;e.style.background=bg;e.innerHTML='<div class="mu"></div>';document.body.append(e);return e.firstChild}
function nuevo(pa,cls,html='',st=''){const e=document.createElement('div');e.className='pz '+cls;e.innerHTML=html;e.style.cssText=st;pa.append(e);return e}
function pos(e,o={}){const{x=270,y=560,z=0,rx=0,ry=0,rz=0,s=1,o:op=1,zi}=o;e.style.opacity=op;e.style.visibility=op<=0?'hidden':'visible';if(zi!=null)e.style.zIndex=zi;e.style.transform=`translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s}) translate(-50%,-50%)`}
const no=e=>pos(e,{o:0});
const tel=(pa,imgs)=>{const e=nuevo(pa,'tel',[...Array(6)].map((_,i)=>`<div class="b" style="transform:translateZ(${-2-i*3}px)"></div>`).join('')+`<div class="pa" style="transform:translateZ(1px)"><div>${imgs.map(i=>`<img src="${i}.jpg">`).join('')}</div></div>`);e.im=[...e.querySelectorAll('img')];return e};
const ve=(e,n)=>e.im.forEach((x,i)=>x.style.opacity=i===0||i===n?1:0);
// recorte de una pantalla real: caja en puntos de la pantalla de 390, ampliada k veces
const rec=(pa,img,[x,y,w,h],k,r=22,pad=0)=>{x-=pad;y-=pad;w+=pad*2;h+=pad*2;const e=nuevo(pa,'rec','',`width:${w*k}px;height:${h*k}px;border-radius:${r}px;background-image:url(${img}.jpg);background-size:${390*k}px auto;background-position:${-x*k}px ${-y*k}px`);e.caja=[x,y,w,h];e.k=k;return e};
// dónde cae un botón de la pantalla dentro de un recorte centrado en (cx,cy) con escala s
const en=(e,b,cx,cy,s=1)=>[cx+(b[0]+b[2]/2-e.caja[0]-e.caja[2]/2)*e.k*s,cy+(b[1]+b[3]/2-e.caja[1]-e.caja[3]/2)*e.k*s];
const foto=(pa,n,w,h,c='')=>nuevo(pa,'foto '+c,'',`width:${w}px;height:${h}px;background-image:url(f-${n}.jpg)`);
const caps=[];function cap(id,a,b,tx,{c='#000',y=64,f=54,l=1.04}={}){const d=document.createElement('div');d.className='cap';d.style.cssText=`color:${c};top:${y}px;font:${TIT.replace(/\d+px/,f+'px/'+l)}`;d.innerHTML=tx.split('\n').map(l=>l.split(' ').map(w=>`<span>${w}</span>`).join(' ')).join('<br>');$(id).append(d);caps.push({a,b,d,p:[...d.querySelectorAll('span')]})}
function pintaCap(k,t){const s=1-P(t,k.b-.35,.35);k.d.style.opacity=t<k.a||t>=k.b?0:s;k.p.forEach((x,i)=>{const q=P(t,k.a+i*.13,.9),r=res(q);x.style.opacity=cl(q*5);x.style.transform=`translateY(${(1-r)*38}px) rotate(${(1-r)*(i%2?5:-5)}deg)`})}
function toque(pa){const o=nuevo(pa,'onda'),d=nuevo(pa,'dedo');return(t,T,x,y)=>{const e=out(P(t,T-1.1,.9)),ap=Math.sin(Math.PI*P(t,T-.2,.5)),w=P(t,T,.8);pos(d,{x:x+(1-e)*100,y:y+(1-e)*140,s:1-.28*ap,z:260,o:t<T-1.1?0:cl(e*2)*(1-P(t,T+.5,.4)),zi:890});pos(o,{x,y,z:255,s:1+w*1.7,o:w>0&&w<1?1-w:0,zi:889})}}
// un solo dedo para varios toques: [[pulso, x, y], ...]
const dedos=(f,t,l)=>{const n=l.find(([T])=>t<T+1);n?f(t,n[0],n[1],n[2]):f(-9,0,0,0)};
const apr=(t,T)=>1-.035*Math.sin(Math.PI*P(t,T-.2,.5)); // se hunde al tocarlo
const vis=(id,t,a,b)=>{const s=t>=a&&t<b;$(id).style.display=s?'block':'none';return s};
const circ=(id,t,a,d,x,y)=>{const c=io(P(t,a,d));$(id).style.clipPath=c<1?`circle(${c*1150}px at ${x}px ${y}px)`:'none'};
function dosCaras(a,b,o,f){pos(a,{...o,ry:(o.ry||0)+f*180});pos(b,{...o,ry:(o.ry||0)+f*180-180})}
function papeles(pa,n,col,st=''){const e=[...Array(n)].map((_,i)=>nuevo(pa,'pap','',`background:${col[i%col.length]};${st}`));return(t,T,x0,y0,f=1)=>{const d=(t-T)*.5;e.forEach((x,i)=>{if(d<=0||d>1.7)return no(x);const a=i*2.399,v=(380+(i*73%420))*f,w=1-Math.exp(-d*2.6);pos(x,{x:x0+Math.cos(a)*v*w*.8,y:y0+Math.sin(a)*v*w-150*w+260*d*d,rz:i*40+d*380,ry:d*520+i*30,z:(i%5)*30+200,s:.8+(i%4)*.2,o:1-P(d,1.2,.5),zi:880})})}}
const medir=()=>{};
// zoom suave al compás y golpe en la caída
function temblor(t,G){const k=Math.floor(t+1e-6),f=(t-k)*.5,d=(t-G.drop)*.5;let g=Math.exp(-f/.11)*(k%4==0?.016:k%2==0?.01:.005);if(G.quieto.some(([a,b])=>t>=a&&t<b))g*=.25;let z=1+g,sx=0,sy=0;if(d>=0){const a=Math.exp(-d/.17);z+=.09*a;sx=Math.sin(d*58)*9*a;sy=Math.cos(d*49)*10*a}document.querySelectorAll('.mu').forEach(m=>{m.style.transformOrigin='270px 520px';m.style.transform=`translate(${sx}px,${sy}px) scale(${z})`})}
// cierre: la frase y sus fotos girando alrededor
function fin(id,bg,fotos,cls,l1,l2,c1,c2,c3){const m=es(id,bg),r=fotos.concat(fotos).slice(0,8).map(n=>foto(m,n,164,164,cls));const h=[[l1,c1,66,350],[l2,c2,52,430],['Pedido Listo',c3,30,600]].map(([x,c,f,y],i)=>{const e=document.createElement('div');e.style.cssText=`position:absolute;left:26px;right:26px;top:${y}px;text-align:center;color:${c};letter-spacing:-1px;z-index:900;font:${i<2?TIT.replace(/\d+px/,f+'px/1.06'):`700 ${f}px ${GUION[M].F}`}`;e.innerHTML=x.replace('\n','<br>');$(id).append(e);return e});
return(t,T)=>{r.forEach((x,i)=>{const a=(i*45+(t-T)*9-60*(1-out(P(t,T,2.4))))*Math.PI/180,q=res(P(t,T+.2+i*.08,1.5));pos(x,{x:270+Math.cos(a)*335*q,y:480+Math.sin(a)*395*q,s:mix(.2,1,q),rz:Math.sin(a)*8})});h.forEach((x,i)=>{const q=P(t,T+.5+i*.5,1.1),s=res(q);x.style.opacity=cl(q*4);x.style.transform=`translateY(${(1-s)*36}px) scale(${.8+.2*s})`})}}
