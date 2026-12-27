const flota=(t,a=1.5,f=1)=>Math.sin(t*f)*a;
const GUION={
// ---------- 1. Camomila: los mensajes sueltos se vuelven una lista ----------
camomila:{T:'900 54px Overlock',F:'Karla',ink:'#1f3a2e',drop:12,dur:44,quieto:[[13,22],[24,27]],
armar(){const e=this.e={},on='<div class="on">'+[14,26,38,20,30,12,34,24,16,36,28,12,22,32,18,10].map(h=>`<u style="height:${h}px"></u>`).join('')+'<b>0:47</b></div>';
 const A=es('A','#ffd84d');cap('A',-3,10.6,'Camila, ¿cuánto hay\nque hacer mañana?',{c:'#1f3a2e',f:58,y:58});
 e.g=[['Valentina','Hola! 12 choux para mañana?',205,262,-3],['Diego',on,385,352,3],['Valentina','<i style="background-image:url(f-lemon.jpg)"></i>6 de estos, porfa',160,480,-2],['Diego','Al final la torta es para 20',345,640,2],['Valentina','¿Y una carrot cake entera?',218,735,-3],['Diego','Sumale otros 12 choux',365,815,3],['Diego','Ojo, Ana es alérgica al maní',222,893,-2],['Diego','y 2 cajas de indis!',400,555,5],['Valentina','¿A qué hora paso?',375,452,-4],['Diego','¿Te llegó mi audio?',255,690,4]].map(([q,x,X,Y,r],i)=>{const n=nuevo(A,'glo',`<small>${q}</small>${x}`);n.v=[X,Y,r];return n});
 const B=es('B','#1f9a69');cap('B',12.6,22.2,'Acá ya está\ntodo sumado',{c:'#fff',f:60,y:54});e.t1=tel(B,['h0']);e.f=D.h0.filas.map(b=>rec(B,'h0',[b[0]-6,b[1],b[2]+12,b[3]],1.36,20));e.n=rec(B,'h0',D.h0.nota,1.3,24);
 const C=es('C','#ffc2cf');cap('C',22.4,29.8,'Entra otro pedido\ny lo confirmás',{c:'#3f1220',f:56,y:58});e.t2=tel(C,['p0','p1']);e.p0=rec(C,'p0',D.p0.ped,1.34,26);e.p1=rec(C,'p1',[16,259.8,358,287],1.34,26);e.tC=toque(C);e.pa=papeles(C,46,['#ffd84d','#1f9a69','#fff','#ff7f9c']);
 cap('C',30.2,37.2,'La lista se\nactualiza sola',{c:'#3f1220',f:58,y:58});e.t3=tel(C,['h1']);const b=D.h1.filas;e.a=[0,2].map(i=>rec(C,'h0',[b[i][0]-6,b[i][1],b[i][2]+12,b[i][3]],1.42,22));e.b=[0,2].map(i=>rec(C,'h1',[b[i][0]-6,b[i][1],b[i][2]+12,b[i][3]],1.42,22));
 this.z=fin('Z','#1f9a69',['choux','tarta','indi','lemon','tindis','carrot'],'flor','Vos horneás.','La cuenta\nya está hecha.','#fff','#ffd84d','#fff')},
dibuja(t){const e=this.e;
 if(vis('A',t,0,13.2)){e.g.forEach((g,i)=>{const T=-1.2+i*.93,q=P(t,T,1),r=res(q),k=inn(P(t,10.3+i*.1,1.3)),[X,Y,rz]=g.v;pos(g,{x:mix(X,270,k)+Math.sin(k*3.1)*60*(i%2?1:-1),y:mix(mix(Y+300,Y,r),620,k)+flota(t+i,3,1.6),rz:rz+(1-r)*12+k*160*(i%2?1:-1),s:(.5+.5*r)*(1-k*.94),o:cl(q*5)*(k<1?1:0),zi:i+2})})}
 if(vis('B',t,11.8,22.9)){circ('B',t,11.8,1.1,270,620);const u=out(P(t,11.9,1.6)),b=io(P(t,13.6,1.2));pos(e.t1,{x:270,y:mix(1300,655,u)+b*50,ry:mix(38,-8,u)+b*4+flota(t,2,.8),rx:mix(-16,5,u),rz:mix(9,-2,u),s:.95-b*.05,zi:1});e.t1.style.filter=`brightness(${1-b*.35})`;
  const hs=e.f.map(x=>x.caja[3]*1.36+10);let y=250;e.f.forEach((x,i)=>{const T=13.8+i*1.35,q=P(t,T,1.1),r=res(q),h=hs[i],Y=y+h/2;y+=h;pos(x,{x:270,y:mix(Y+90,Y,r),z:80,ry:mix(-34,-4,r)+flota(t+i,1),rx:3,s:mix(.62,1,r),o:cl(q*5),zi:10+i})});const q=P(t,19.4,1.1),r=res(q);pos(e.n,{x:270,y:mix(y+120,y+60,r),z:120,rz:mix(8,-1.5,r),s:mix(.6,1.02,r),o:cl(q*5),zi:20})}
 if(vis('C',t,22.2,38.2)){const w=io(P(t,22.2,.9));$('C').style.transform=`translateX(${(1-w)*540}px)`;const s=io(P(t,29.6,.9)),u=out(P(t,22.5,1.6));ve(e.t2,t>=26.3?1:0);pos(e.t2,{x:270-s*560,y:680,ry:mix(60,14,u)+flota(t,2,.8)-s*50,rx:5,rz:-2,s:.92,zi:1});e.t2.style.filter='brightness(.8)';
  const q=P(t,23.4,1.2),r=res(q),f=io(P(t,26.35,1)),o={x:270-s*620,y:mix(640,560,r),z:120,rx:3,ry:-5,rz:-1.5+flota(t,.7),s:mix(.6,1,r)*apr(t,26),o:cl(q*5),zi:10};dosCaras(e.p0,e.p1,o,f);const[x,y]=en(e.p0,D.p0.conf,270,560);e.tC(t,26,x-2,y+4);e.pa(t,26.5,270,540,.9);
  const v=out(P(t,29.9,1.5));pos(e.t3,{x:mix(900,270,v),y:690,ry:mix(-50,8,v)+flota(t,2,.8),rx:5,rz:2,s:.92,o:t<29.8?0:1,zi:2});e.t3.style.filter='brightness(.8)';
  e.a.forEach((a,i)=>{const T=31+i*.5,q=P(t,T,1.1),r=res(q),g=io(P(t,32.6+i*1.1,1.1));dosCaras(a,e.b[i],{x:270,y:mix([400,560][i]+110,[400,560][i],r),z:140,ry:-4,rx:3,s:mix(.6,1.02,r)*(1+Math.sin(g*Math.PI)*.1),o:cl(q*5),zi:12+i},g)})}
 if(vis('Z',t,37.2,99)){circ('Z',t,37.2,1.1,270,480);this.z(t,37.3)}}},
// ---------- 2. In Her Oven: dos celulares, el suyo y el de la clienta ----------
'in-her-oven':{T:'800 54px Sansita',F:'Cabin',ink:'#41191f',drop:12,dur:44,quieto:[[2,5],[13,16],[33,37]],
armar(){const e=this.e={};const A=es('A','#ff9fb8');e.fo=foto(A,'portada',560,560);e.fo.style.borderRadius='50%';cap('A',-3,6.2,'Luisina, lo que\ntocás acá…',{c:'#41191f',f:62,y:50});e.t1=tel(A,['a0']);e.t2=tel(A,['w0']);const c2=cap('A',2.4,6.2,'…se ve allá',{c:'#fff',f:62,y:836});$('A').lastChild.style.textShadow='0 3px 16px #41191faa';
 const B=es('B','transparent');e.arr=nuevo(B,'','','width:540px;height:480px;background:#12382b');e.ab=nuevo(B,'','','width:540px;height:480px;background:#ff9fb8');
 e.ms=nuevo(B,'glo v','<small>Agustina</small>Hola! Quiero hacer este pedido:<br><b>12 Paletas de trufa</b><br>Chocolate con dulce de leche<br>Sábado 16, a las 12:00','width:440px;max-width:none');e.l1=nuevo(B,'pil','Tu celu','background:#6fd3b0;color:#12382b');e.l2=nuevo(B,'pil','El de tu clienta','background:#c42e5c;color:#fff');
 e.i0=rec(B,'a0',D.a0.it,1.4,26);e.i1=rec(B,'a2',D.a2.it,1.4,26);e.sh=rec(B,'a1',[4,548,382,236],1.3,30);const W=[16,232,358,352];e.w0=rec(B,'w0',[16,272,358,283],1.15,26);e.w1=rec(B,'w1',[16,272,358,311.5],1.15,26);e.q1=rec(B,'w1',[26,466,100,30],2.5,40);
 e.w3=rec(B,'w3',[10,600,370,126],1.3,26);e.w4=rec(B,'w4',[8,598,374,138],1.3,26);e.b0=rec(B,'b0',[16,234.5,358,240],1.34,26);e.b1=rec(B,'b1',[16,240.1,358,235],1.34,26);e.i2=rec(B,'a4',D.a4.it,1.4,26);e.w5=rec(B,'w5',[16,272,358,311.5],1.15,26);e.q2=rec(B,'w5',[26,466,100,30],2.5,40);e.q3=rec(B,'a4',D.a4.q,1.75,50);
 e.ch=nuevo(B,'','','width:26px;height:26px;border-radius:50%;background:#ffd96b;box-shadow:0 0 0 9px #ffd96b66,0 0 34px 12px #ffd96b');e.co=[...Array(5)].map((_,i)=>nuevo(B,'','',`width:${20-i*3}px;height:${20-i*3}px;border-radius:50%;background:#ffd96b`));e.tB=toque(B);e.pa=papeles(B,46,['#c42e5c','#fff','#ffd96b','#6fd3b0'],'width:9px;height:32px;border-radius:9px');
 e.fr=nuevo(B,'','','width:540px;height:104px;background:#ffd96b');const Y={c:'#41191f',f:42,y:458};cap('B',6.6,11.4,'Ponés cuántos quedan',Y);cap('B',11.9,16.6,'y ya se ve en tu web',Y);cap('B',17,22.4,'Te encargan una docena',Y);cap('B',23.2,27.6,'Te llega y confirmás',Y);cap('B',31.4,37.2,'Se descuenta solo',Y);cap('B',28,31.2,'Listo, ya quedó',Y);
 this.z=fin('Z','#c42e5c',['paletas-trufa','minipaletas-caja','torta-salchichon','cookies-sable'],'','Vos decorás.','Tu web se pone\nal día sola.','#fff','#ffd96b','#fff')},
chispa(t,a,x0,y0,x1,y1){const e=this.e,f=p=>[mix(x0,x1,p)+Math.sin(p*Math.PI)*110,mix(y0,y1,p)];const p=io(P(t,a,1));const on=t>=a&&p<1;const[x,y]=f(p);pos(e.ch,{x,y,z:200,s:1+Math.sin(p*3.1)*.4,o:on?1:0,zi:950});e.co.forEach((c,i)=>{const q=Math.max(0,p-(i+1)*.05),[X,Y]=f(q);pos(c,{x:X,y:Y,z:199,o:on?.75-i*.12:0,zi:949})})},
dibuja(t){const e=this.e;
 if(vis('A',t,0,7)){const u=out(P(t,-1.2,2)),v=out(P(t,1.9,1.7)),s=inn(P(t,5.6,1));pos(e.fo,{x:270,y:540,s:mix(1.25,1,u),rz:t*1.5,z:-200});pos(e.t1,{x:mix(-60,165,u)-v*28-s*260,y:mix(900,560,u)-s*80,ry:mix(70,22,u)+flota(t,3,1),rx:4,rz:mix(-14,-5,u),s:.63,zi:3});pos(e.t2,{x:mix(800,400,v)+s*260,y:600+s*80,ry:mix(-80,-22,v)+flota(t+2,3,1),rx:4,rz:5,s:.63,zi:4,o:t<1.9?0:1})}
 if(vis('B',t,5.9,38.2)){const w=io(P(t,5.9,1));pos(e.arr,{x:270,y:mix(-250,240,w),zi:0});pos(e.ab,{x:270,y:mix(1210,720,w),zi:0});pos(e.fr,{x:mix(-280,270,w),y:480,z:0,zi:880});const lb=P(t,6.6,1);pos(e.l1,{x:100,y:44,o:cl(lb*3),s:.8+.2*res(lb),zi:20});pos(e.l2,{x:424,y:930,o:cl(lb*3),s:.8+.2*res(lb),zi:870});
  // arriba: su producto
  const a=P(t,6.5,1.1),ar=res(a),sal=inn(P(t,22,.8)),g=io(P(t,10.45,1));const oI={x:270,y:mix(120,240,ar)-sal*420,z:60,ry:-4+flota(t,1),rx:3,s:mix(.7,1,ar)*apr(t,8),o:cl(a*5),zi:5};dosCaras(e.i0,e.i1,oI,g);
  const sh=res(P(t,8.2,1)),sf=inn(P(t,10.2,.7));pos(e.sh,{x:270,y:mix(640,268,sh)+sf*420,z:110,s:apr(t,9.9),o:t<8.2||sf>=1?0:1,zi:8});
  // abajo: la web de la clienta
  const b=P(t,6.9,1.1),br=res(b),bg=io(P(t,11.9,1)),bs=inn(P(t,16.5,.9));dosCaras(e.w0,e.w1,{x:270,y:mix(860,706,br)+bs*460,z:40,ry:4+flota(t+1,1),rx:-2,s:mix(.75,1,br),o:cl(b*5),zi:4},bg);const z=P(t,12.7,1),zr=res(z);pos(e.q1,{x:270,y:716+bs*460,z:160,rz:-3,s:mix(.4,1.12,zr),o:cl(z*5),zi:9});
  // la docena: suma y manda
  const c=P(t,17,1.1),cr=res(c),cf=io(P(t,19.3,1)),cs=inn(P(t,21.9,.8));if(t>=16.9)dosCaras(e.w3,e.w4,{x:270,y:mix(860,715,cr),z:60,ry:4+flota(t,1),s:mix(.7,1,cr)*apr(t,19)*apr(t,21.4)*(1-cs*.9),o:t<17?0:cs>=1?0:1,zi:6},cf);else{no(e.w3);no(e.w4)}
  if(t<14)this.chispa(t,10.9,270,250,270,700);else if(t<27)this.chispa(t,22,270,715,270,250);
  const d=P(t,22.9,1.2),dr=res(d),df=io(P(t,26.4,1)),ds=inn(P(t,31,.9));dosCaras(e.b0,e.b1,{x:270,y:mix(160,250,dr)-ds*460,z:100,ry:-4+flota(t,1),rx:3,s:mix(.3,1,dr)*apr(t,26),o:t<22.9||ds>=1?0:1,zi:7},df);const ms=P(t,22.7,1.2),mr=res(ms),mo=inn(P(t,31,.8));pos(e.ms,{x:270,y:mix(800,715,mr)+mo*420,z:40,rz:mix(8,-1.5,mr)+flota(t,.7),s:mix(.3,1,mr),o:t<22.7||mo>=1?0:cl(ms*5),zi:6});dedos(e.tB,t,[[8,...en(e.i0,D.a0.q,270,240)],[9.9,...en(e.sh,D.a1.ok,270,268)],[19,...en(e.w3,D.w3.add,270,715)],[21.4,...en(e.w4,D.w4.env,270,715)],[26,...en(e.b0,D.b0.conf,270,250)]]);e.pa(t,26.5,270,270,.8);
  // los dos a la vez
  const h=P(t,31.6,1.2),hr=res(h),h2=P(t,32.1,1.2),h2r=res(h2);pos(e.i2,{x:270,y:mix(100,215,hr),z:60,ry:-4+flota(t,1),s:mix(.7,1,hr),o:cl(h*5),zi:5});pos(e.w5,{x:270,y:mix(860,706,h2r),z:40,ry:4,s:mix(.7,1,h2r),o:cl(h2*5),zi:4});const j=P(t,33,1),jr=res(j);pos(e.q3,{x:270,y:365,z:160,rz:-2,s:mix(.4,1.05,jr),o:cl(j*5),zi:9});pos(e.q2,{x:270,y:716,z:160,rz:-3,s:mix(.4,1.12,jr),o:cl(j*5),zi:9});
}
 if(vis('Z',t,37.2,99)){circ('Z',t,37.2,1.1,270,480);this.z(t,37.3)}}},
// ---------- 3. Amour du Chocolat: una sola caja, de la clienta a la mesa de trabajo ----------
'amour-du-chocolat':{T:'italic 700 54px "Lobster Two"',F:'Jost',ink:'#2a1608',drop:14,dur:44,quieto:[[17,23],[33,37]],
armar(){const e=this.e={};const A=es('A','#1c0e05');e.f=foto(A,'portada',620,1020);e.f.style.borderRadius='0';e.v=nuevo(A,'','','width:540px;height:960px;background:linear-gradient(#1c0e05e8,#1c0e0500 38%)');cap('A',-3,4.6,'Celenne, así te llega\nuna caja armada',{c:'#8ceeed',f:58,y:66});
 const B=es('B','#2a1608');e.fb=foto(B,'portada',700,1100);e.fb.style.cssText+='border-radius:0;filter:blur(14px) brightness(.42)';cap('B',5,13.4,'La eligen bombón\npor bombón',{c:'#fff',f:58,y:66});cap('B',13.9,16.4,'¡Caja completa!',{c:'#8ceeed',f:70,y:80});
 e.c=[...Array(10)].map((_,i)=>rec(B,'c'+i,D['c'+i].caja,1.36,28));
 e.m=nuevo(B,'glo',`<small>Florencia</small>Hola! Quiero hacer este pedido:<br><b>1 caja de 9 bombones</b><br>2 Rojo pintado<br>1 Verde pintado<br>2 Dorado<br>1 Maracuyá<br>1 Ganache 70%<br>1 Praliné de nuez<br>1 Caramelo salado<br><b>Jueves 14, a las 12:00</b>`,'width:440px;max-width:none;font-size:27px;line-height:1.4;padding:24px 28px');cap('B',16.8,23.4,'Te llega escrito,\nsabor por sabor',{c:'#fff',f:58,y:66});
 e.p0=rec(B,'p0',D.p0.ped,1.36,26);e.p1=rec(B,'p1',[16,D.p1.ped[1],358,D.p0.ped[3]],1.36,26);cap('B',23.8,29.8,'La confirmás\ncon un toque',{c:'#fff',f:58,y:66});e.tB=toque(B);e.pa=papeles(B,50,['#7fe6e4','#e3b341','#fff','#c9803a'],'width:20px;height:20px;border-radius:50%');
 const C=es('C','#8ceeed');cap('C',30.4,37.2,'Y ya sabés qué\npreparar mañana',{c:'#2a1608',f:58,y:58});e.t=tel(C,['h1']);const r=D.h0.filas,q=D.h1.filas,R=b=>[b[0]-6,b[1],b[2]+12,b[3]];e.r0=rec(C,'h0',R(r[0]),1.42,22);e.r=q.map(b=>rec(C,'h1',R(b),1.42,22));
 this.z=fin('Z','#2a1608',['caja9','mend','pinata','caja4','t70','caja16'],'bola','Vos templás.','El pedido se\nanota solo.','#fff','#8ceeed','#fff')},
dibuja(t){const e=this.e;
 if(vis('A',t,0,5.9)){const d=inn(P(t,4.2,1.3));pos(e.f,{x:270,y:500,s:mix(1.32,1.06,out(P(t,-1.5,6)))+d*1.4,rz:mix(-5,0,out(P(t,-1.5,5)))});pos(e.v,{x:270,y:480});$('A').style.opacity=1}
 if(vis('B',t,4.6,31.2)){circ('B',t,4.6,1.1,270,560);pos(e.fb,{x:270,y:480,z:-150,s:1.15,rz:t*.25,zi:0});
  const q=P(t,4.8,1.4),r=res(q),n=Math.max(0,Math.min(9,Math.floor((t-5.6)/.85))),ul=5.6+n*.85,ap=n>0?Math.sin(Math.PI*P(t,ul,.45)):0,vu=io(P(t,14,1.6)),mo=io(P(t,16.2,1.1));
  const o={x:270,y:mix(760,560,r),z:60,rx:mix(35,6,r),ry:-6+flota(t,3,.8)+vu*360,rz:-1.5,s:mix(.5,1,r)*(1+ap*.035)+Math.sin(vu*Math.PI)*-.12,zi:10};
  e.c.forEach((c,i)=>{if(i===n&&t<16.75)pos(c,{...o,ry:o.ry+mo*180});else no(c)});
  // la caja se da vuelta y es el mensaje
  const m2=io(P(t,23.2,1.1));if(t>=16.75&&t<23.75)pos(e.m,{x:270,y:560,z:60,ry:mo*180-180-6*0+flota(t,2,.8)*mo+m2*180,rz:-1.5,s:1,zi:10});else no(e.m);
  const f=io(P(t,26.75,1));if(t>=23.75){const oo={x:270,y:560,z:80,ry:m2*180-180-4*m2,rx:3,rz:-1.5+flota(t,.6),s:1*apr(t,26.4)*(1-inn(P(t,30.2,1))*.3),zi:11};dosCaras(e.p0,e.p1,oo,f)}else{no(e.p0);no(e.p1)}const[x,y]=en(e.p0,D.p0.conf,270,560);e.tB(t,26.4,x,y+3);e.pa(t,26.9,270,540,.9)}
 if(vis('C',t,30.1,38.2)){circ('C',t,30.1,1.1,270,560);const u=out(P(t,30.3,1.6));pos(e.t,{x:270,y:mix(1200,700,u),ry:mix(40,-9,u)+flota(t,2,.8),rx:5,rz:mix(8,2,u),s:.92,zi:1});e.t.style.filter='brightness(.8)';
  let y=290;const f=io(P(t,33,1.1));e.r.forEach((x,i)=>{const T=31.2+i*.6,q=P(t,T,1.1),r=res(q),h=x.caja[3]*1.42+12,Y=y+h/2;y+=h;const o={x:270,y:mix(Y+100,Y,r),z:90,ry:mix(-30,-4,r),rx:3,s:mix(.62,1,r)*(i?1:1+Math.sin(f*Math.PI)*.1),o:cl(q*5),zi:10+(i?0:5)};if(i)pos(x,o);else dosCaras(e.r0,x,o,f)})}
 if(vis('Z',t,37.2,99)){circ('Z',t,37.2,1.1,270,480);this.z(t,37.3)}}},
// ---------- 4. Dulce María: tres cosas, con números gigantes ----------
'dulce-maria':{T:'italic 400 54px "DM Serif Display"',F:'Work Sans',ink:'#3b1e17',drop:12,dur:44,quieto:[[13,16],[24,27],[31,37]],
armar(){const e=this.e={},nro=(m,n,c)=>nuevo(m,'nro',n,`font:italic 400 760px "DM Serif Display";color:${c}`);
 const A=es('A','#ffc83d');e.n3=nro(A,'3','#ffb200');e.fo=['portada','cascanueces','gomitas','nougat'].map(n=>foto(A,n,230,230,'marco'));cap('A',-3,5,'María, 3 cosas que\nhacés desde el celu',{c:'#3b1e17',f:58,y:62});
 const B=es('B','#f29ab8');e.b=nro(B,'1','#ff83ab');cap('B',5.6,10.9,'Decís cuántos\nquedan',{c:'#3b1e17',f:60,y:62});cap('B',11.7,16.9,'y tu web ya\nlo vende',{c:'#3b1e17',f:60,y:62});e.s=[0,1,2,3].map(i=>rec(B,'s'+i,D['s'+i].it,1.4,24));const c0=D.w0.card,c1=D.w1.card;e.w0=rec(B,'w0',[c0[0],c0[1],358,470],1.12,10);e.w1=rec(B,'w1',[c1[0],c1[1],358,470],1.12,10);e.tB=toque(B);
 const C=es('C','#3b1e17');e.c=nro(C,'2','#5a3024');cap('C',17.6,27,'Confirmás\ncon un toque',{c:'#ffc83d',f:62,y:62});e.p0=rec(C,'p0',D.p0.ped,1.36,14);e.p1=rec(C,'p1',[16,D.p1.ped[1],358,D.p0.ped[3]],1.36,14);e.tC=toque(C);e.pa=papeles(C,46,['#d9417a','#ffc83d','#fff3d6']);
 const E=es('E','#ffc83d');e.d=nro(E,'3','#ffb200');cap('E',27.6,37.2,'Ves qué preparar\nmañana',{c:'#3b1e17',f:60,y:62});e.r=D.h1.filas.map(b=>rec(E,'h1',[b[0]-6,b[1],b[2]+12,b[3]],1.4,14));e.nt=rec(E,'h1',D.h1.nota,1.3,14);
 this.z=fin('Z','#3b1e17',['gomitas','cascanueces','nougat','portada','caja-gomitas-bombones'],'marco','Vos endulzás.','Lo demás se\nordena solo.','#fff3d6','#ffc83d','#fff')},
num(e,t,T,y=610){const q=out(P(t,T,2)),n=res(P(t,T,1.4));pos(e,{x:270+flota(t,6,.5),y:y,z:-120,rz:mix(-24,-6,q),s:mix(.6,1.12,n),zi:0})},
hoja(id,t,a){const w=io(P(t,a,1));$(id).style.transform=w<1?`translateY(${(1-w)*960}px) rotate(${(1-w)*5}deg)`:'none'},
dibuja(t){const e=this.e;
 if(vis('A',t,0,6.2)){this.num(e.n3,t,-1.6,600);[[150,400,-9],[395,470,8],[160,690,6],[390,780,-7]].forEach(([X,Y,r],i)=>{const q=P(t,-1+i*.75,1.2),k=res(q),s=inn(P(t,4.4+i*.12,1));pos(e.fo[i],{x:mix(X<270?-160:700,X,k)+(X<270?-1:1)*s*420,y:Y+flota(t+i,5,1.2),rz:r+(1-k)*40,ry:(1-k)*60,s:1.02,zi:4+i})})}
 if(vis('B',t,5.1,17.8)){this.hoja('B',t,5.1);this.num(e.b,t,5.4);const q=P(t,6,1.2),r=res(q),n=t<8.1?0:t<9.1?1:t<10.1?2:3,ap=apr(t,8)*apr(t,9)*apr(t,10),sb=io(P(t,11,1.1));e.s.forEach((x,i)=>i===n?pos(x,{x:270,y:mix(700,470,r)-sb*150,z:90,ry:-5+flota(t,1.5),rx:3,rz:-1.5,s:mix(.6,1.02,r)*ap*(1-sb*.12),o:cl(q*5),zi:10}):no(x));
  const b=D.s0.mas;const[x,y]=en(e.s[0],b,270,470,1.02);e.tB(t,t<8.5?8:t<9.5?9:10,x,y);
  const w=P(t,10.6,1.3),wr=res(w),g=io(P(t,12,1));dosCaras(e.w0,e.w1,{x:270,y:mix(1300,650,wr),z:60,ry:4+flota(t+1,1.5),rx:3,rz:1.5,s:mix(.8,1,wr),o:cl(w*5),zi:12},g)}
 if(vis('C',t,16.9,28.2)){this.hoja('C',t,16.9);this.num(e.c,t,17.2);const q=P(t,17.9,1.2),r=res(q),f=io(P(t,22.4,1));dosCaras(e.p0,e.p1,{x:270,y:mix(780,560,r),z:90,ry:-5+flota(t,1.5),rx:3,rz:-1.5,s:mix(.6,1,r)*apr(t,22),o:cl(q*5),zi:10},f);const[x,y]=en(e.p0,D.p0.conf,270,560);e.tC(t,22,x,y+3);e.pa(t,22.6,270,540,.9)}
 if(vis('E',t,27.1,38.2)){this.hoja('E',t,27.1);this.num(e.d,t,27.4);let y=240;e.r.forEach((x,i)=>{const T=28.4+i*1,q=P(t,T,1.1),r=res(q),h=x.caja[3]*1.4+12,Y=y+h/2;y+=h;pos(x,{x:mix(i%2?760:-220,270,r),y:Y,z:80,ry:mix(i%2?-50:50,-3,r),rx:3,rz:(i%2?1:-1)*.8,o:cl(q*5),zi:10+i})});const q=P(t,32.6,1.1),r=res(q);pos(e.nt,{x:270,y:mix(y+110,y+56,r),z:120,rz:mix(9,-1.5,r),s:mix(.6,1.02,r),o:cl(q*5),zi:20})}
 if(vis('Z',t,37.2,99)){circ('Z',t,37.2,1.1,270,480);this.z(t,37.3)}}}
};
