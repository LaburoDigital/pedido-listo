// Pantallas reales para los videos nuevos. Cada captura guarda además la caja de lo que se amplía o se toca.
const {chromium,devices}=require('playwright'),fs=require('fs');const B='http://localhost:8807/';
(async()=>{const b=await chromium.launch();for(const m of (process.argv[2]||'camomila,in-her-oven,amour-du-chocolat,dulce-maria').split(',')){
fs.mkdirSync(m,{recursive:true});const c=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:790},deviceScaleFactor:3,reducedMotion:'reduce',locale:'es-UY',timezoneId:'America/Montevideo'});let wa='';
await c.route(/wa\.me/,r=>{wa=decodeURIComponent(r.request().url().split('text=')[1]||'');r.fulfill({status:204})});
const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>console.log(m,'ERR',e.message));await p.clock.setFixedTime(new Date('2027-01-13T11:02:00-03:00'));
const D={},w=n=>p.waitForTimeout(n||300),L=s=>typeof s==='string'?p.locator(s).first():s;
const est=()=>p.addStyleTag({content:'.demo,.nota-demo,.toast,#toast,.vista-previa{display:none!important}*{caret-color:transparent!important;scrollbar-width:none!important}html{scroll-behavior:auto!important}*,*::before,*::after{transition:none!important;animation:none!important}'});
const sinMuestra=()=>p.evaluate(()=>{[...document.querySelectorAll('body *')].filter(e=>/^Muestra(:| de| con)/.test(e.textContent.trim())&&e.textContent.length<200).slice(0,1).forEach(e=>e.style.display='none')});
const f=async(n,o={})=>{await sinMuestra();await w(250);D[n]={};for(const k in o){const r=await L(o[k]).boundingBox();if(!r)console.log(m,n,k,'NO');else D[n][k]=[r.x,r.y,r.width,r.height].map(x=>Math.round(x*10)/10)}await p.screenshot({path:`${m}/${n}.jpg`,type:'jpeg',quality:93})};
const ver=async(s,y)=>{await L(s).evaluate((e,y)=>{let q=e.parentElement;while(q&&q!==document.body&&q!==document.documentElement){if(q.scrollHeight>q.clientHeight+8&&/auto|scroll/.test(getComputedStyle(q).overflowY))break;q=q.parentElement}const d=e.getBoundingClientRect().top-y;if(q&&q!==document.body&&q!==document.documentElement)q.scrollTop+=d;else scrollBy(0,d)},y);await w(200)};
const panel=async(t='productos')=>{await p.goto(B+'mi-tienda/?demo='+m);await w(1200);await est();await p.evaluate(t=>setTab(t),t);await w(600);await sinMuestra()};
const filas=()=>p.evaluate(()=>[...document.querySelectorAll('.hacer li')].map(x=>x.getBoundingClientRect()).map(r=>[r.x,r.y,r.width,r.height]));
const hacer=async n=>{await p.click('text="Para hacer"');await w(500);await p.evaluate(()=>scrollTo(0,0));await f(n,{seg:'text="Para hacer"'});D[n].filas=await filas();const q=p.locator('.hacer-nota');if(await q.count()){const r=await q.boundingBox();D[n].nota=[r.x,r.y,r.width,r.height]}D[n].tarjeta=Object.values(await p.locator('.hacer').boundingBox())};
const ped=t=>p.locator('.pedido',{hasText:t}).first();const prod=t=>p.locator('.producto,.list>*,[data-id]',{hasText:t}).filter({has:p.locator('img')}).first();
try{await require('./pasos.cjs')[m]({p,D,f,w,ver,panel,hacer,ped,prod,est,L,B,m,sinMuestra});}catch(e){console.log(m,'CORTE',e.message.slice(0,500));await p.screenshot({path:m+'/corte.jpg',type:'jpeg'})}
D.wa=wa;fs.writeFileSync(m+'/d.json',JSON.stringify(D));console.log(m,Object.keys(D).join(' '));await c.close()}await b.close()})();
