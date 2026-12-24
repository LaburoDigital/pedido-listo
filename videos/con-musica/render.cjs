const {chromium}=require('playwright'),{spawn}=require('child_process');const m=process.argv[2],P=require('./plan.json')[m],FPS=30,N=2,casa=m==='casa-merengue';
const T=u=>{const i=Math.max(0,Math.min(P.t.length-2,Math.floor(u*100))),f=u*100-i;return P.t[i]+(P.t[i+1]-P.t[i])*f;};
const url=casa?'http://localhost:8818/v2/escena2.html':'http://localhost:8818/v5/escena.html?m='+m;
// encima de la escena: zoom al compás, golpe grande en la caída, más confetti y precio que frena antes
const extra=`(()=>{const Pz=${JSON.stringify(P.P)},uD=${P.uDrop},prT=${P.prT},pz=${casa?"['220','1.450']":'X.pz'},col=${casa?"['#ffd35a','#ff9fb0','#fff6ee','#7fd6a8']":'X.pap'};
const H=mu('H'),mas=[...Array(70)].map((_,i)=>nuevo(H,'pap','','background:'+col[i%col.length]+';'+(${casa?"''":"X.papF||''"})));const todos=[...e.pa,...mas];
const luz=document.createElement('div');luz.style.cssText='position:absolute;inset:0;background:#fff;z-index:50;pointer-events:none';document.body.append(luz);
const cae=(x,d)=>x<0?0:Math.exp(-x/d);
window.cuadro=(t,u)=>{dibuja(t);num($('n2'),pz[0],pz[1],P(t,prT+.08,.42));
 const b=u/Pz,k=Math.floor(b+1e-6),f=(b-k)*Pz,d=u-uD;
 let g=cae(f,.11)*(k%4==0?.032:k%2==0?.02:.011);
 if((k>=5&&k<10)||(k>=30&&k<32))g*=.35; if(k>=21&&k<23)g*=.25;           // historia, mensaje y precio: quietos para leer
 if(k>=10&&k<=20&&[10,12,14,18,20].includes(k))g+=cae(f,.13)*.03;
 let z=1+g,sx=0,sy=0,r=0;
 if(k>=32&&k<36){const q=cl((b-32)/3.2);z+=.05*q*q;const v=q*q*(b<35.2?1:0);sx=Math.sin(u*71)*3.2*v;sy=Math.cos(u*63)*2.6*v;}
 if(b>=35.2&&b<36)z=1.05-.07*io(cl((b-35.2)/.7));
 if(d>=0){const a=cae(d,.17);z+=.17*a;sx+=Math.sin(d*58)*15*a;sy+=Math.cos(d*49)*17*a;r=Math.sin(d*40)*1.6*a;}
 for(const id of ['A','C','D','G','H','fin']){mu(id).style.transformOrigin='270px 560px';mu(id).style.transform='translate('+sx+'px,'+sy+'px) rotate('+r+'deg) scale('+z+')';}
 luz.style.opacity=d>=0?.55*cae(d,.075):0;
 todos.forEach((x,i)=>{if(d<=0||t>=18.2){pos(x,{o:0});return;}const a=i*2.399,v=430+(i*73%420),w=1-Math.exp(-d*2.6);pos(x,{x:270+Math.cos(a)*v*w*.95,y:600+Math.sin(a)*v*w*1.15-190*w+230*d*d,rz:i*40+d*380,ry:d*520+i*30,z:(i%5)*45,s:1+(i%4)*.22,o:1-P(d,1.7,.4)});});
};})()`;
(async()=>{const b=await chromium.launch();const pgs=await Promise.all([...Array(N)].map(async()=>{const c=await b.newContext({viewport:{width:540,height:960},deviceScaleFactor:2});if(!casa)await c.route(u=>/^\/(firma\.woff2|flor\.svg)$/.test(new URL(u).pathname),r=>r.fulfill({path:__dirname+'/../../v5'+new URL(r.request().url()).pathname}));const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',m,e.message));p.on('response',r=>r.status()>399&&console.log(m,r.status(),r.url()));await p.goto(url);await p.evaluate(()=>listo);await p.waitForTimeout(400);await p.addScriptTag({content:extra});return p;}));
const pinta=(p,u)=>p.evaluate(([t,u])=>cuadro(t,u),[T(u),u]);
if(process.argv[3]){for(const x of process.argv[3].split(',')){await pinta(pgs[0],+x*P.P);await pgs[0].screenshot({path:`v3/pr-${m}-${x}.jpg`,type:'jpeg',scale:'css'});}return b.close();}
const tot=Math.round(P.dur*FPS)*4,ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',FPS*4,'-c:v','mjpeg','-i','-','-r','30','-c:v','libx264','-profile:v','high','-level','4.2','-preset','medium','-crf','20','-g','60','-keyint_min','60','-sc_threshold','0','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','tmix=frames=4,select=eq(mod(n\\,4)\\,3),setpts=N/30/TB,scale=in_range=pc:out_range=tv:out_color_matrix=bt709','-movflags','+faststart','v3/out/'+m+'.mp4'],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<tot;i+=N){const s=await Promise.all(pgs.map(async(p,k)=>{if(i+k>=tot)return;await pinta(p,Math.floor((i+k)/4)/FPS+((i+k)%4)*.0042);return p.screenshot({type:'jpeg',quality:93});}));for(const x of s)if(x&&!ff.stdin.write(x))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(m,tot/4,'cuadros');await b.close();})();
