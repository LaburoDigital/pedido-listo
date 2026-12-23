const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
(async()=>{const prueba=process.argv[2]==='prueba',b=await chromium.launch(),c=await b.newContext({viewport:{width:540,height:960},deviceScaleFactor:prueba?1:2,timezoneId:'America/Montevideo',locale:'es-UY'});
await c.route('**/__escena.html',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync('escena.html','utf8')}));
await c.addInitScript(()=>{const f=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(o){f.call(this,typeof o==='object'?{...o,behavior:'instant'}:o)};
 if(window!==top){window.open=u=>{top.MSG=decodeURIComponent(String(u).split('text=')[1]||'');return null};addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='::-webkit-scrollbar{display:none}html{scroll-behavior:auto!important}body>.muestra,.demo-aviso,.muestra-aviso{display:none!important}';document.head.append(s);
  const quita=()=>[...document.querySelectorAll('body *')].filter(e=>/^Muestra(:| de Pedido Listo)/.test(e.textContent.trim())&&e.textContent.length<260).slice(0,1).forEach(e=>e.style.display='none');quita();new MutationObserver(quita).observe(document.body,{childList:true,subtree:true});});}});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.clock.install({time:new Date('2027-01-12T11:02:00-03:00')});
await p.goto('http://localhost:8805/__escena.html');await p.waitForTimeout(1500);await p.evaluate(()=>document.fonts.ready);await p.clock.pauseAt(new Date('2027-01-12T11:02:10-03:00'));
let ff;if(!prueba)ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','slow','-crf','19','-pix_fmt','yuv420p','-vf','scale=in_range=pc:out_range=tv','-movflags','+faststart','camomila.mp4'],{stdio:['pipe','inherit','inherit']});
let n=0;while(await p.evaluate(()=>paso())){await p.clock.runFor(n%3?33:34);
 if(await p.evaluate(()=>!!document.getElementById('pt')&&document.getElementById('pt').contentDocument.querySelectorAll('.tab').length===0))await p.waitForTimeout(60);
 if(prueba){if(n%45===0)await p.screenshot({path:`cuadros/${String(n).padStart(5,'0')}.jpg`,type:'jpeg'});}
 else{const s=await p.screenshot({type:'jpeg',quality:95});if(!ff.stdin.write(s))await new Promise(r=>ff.stdin.once('drain',r));}n++;}
if(ff){ff.stdin.end();await new Promise(r=>ff.on('close',r));}console.log('cuadros',n,'segundos',n/30);await b.close();})().catch(e=>{console.log(e.message);process.exit(1)});
