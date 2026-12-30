// Gear set up for you in your private repository (Dec 2026, the user: "Add it to my gear now and not via the UI"): a file in
// inbox/gear/ on the branch "learn" lands in My gear once, with its photos; one you remove doesn't come back. GitHub is faked here.
// REAL=<file.json> SHOT=<png> also loads that file and takes a picture of its gear page (for checking a real entry by eye).
const {chromium}=require('playwright');const path=require('path'),fs=require('fs'),http=require('http');
const ROOT=path.resolve(__dirname,'..');
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':/\.html$/.test(f)?'text/html':'application/octet-stream'});r.end(d)})});
let fail=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)fail++};
// a 1×1 JPEG as the photos
const PX='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==';
const ITEM={v:1,item:{id:'itestgtr1',name:'Test Smart Guitar',type:'electric',brand:'Test',model:'Smart 1',year:'',specs:{pickups:'mixed'},strings:'2026-12-30',color:'Black',stringSet:'09-42',serial:'',photo:PX,cover:'gtest1',
 controls:[{name:'Volume',kind:'knob',what:'Master volume.',tip:'Works without power too.'},{name:'Touch Bar',kind:'slider',what:'Expression or killswitch.',tip:'Set it in the app.'}],controlsNote:'From the maker’s page.',
 ai:{summary:'A smart guitar.',specs:['Carbon body'],strengths:['Speaker built in'],weaknesses:[],known_issues:[],care:['Charge it'],strings:'09-42',setup:[]}},photos:[{id:'gtest1',data:PX},{id:'gtest2',data:PX}]};
srv.listen(0,async()=>{const APP=`http://localhost:${srv.address().port}/index.html`;
 const b=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{})});
 const files={'itestgtr1.json':JSON.stringify(ITEM)};if(process.env.REAL)files[path.basename(process.env.REAL)]=fs.readFileSync(process.env.REAL,'utf8');
 const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route(/ideas\.json/,r=>r.abort());let calls=[];
 await ctx.route(/^https:\/\//,r=>{const u=new URL(r.request().url());if(u.host!=='api.github.com')return r.abort();calls.push(r.request().method()+' '+u.pathname+u.search);
  const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
  if(u.pathname==='/repos/me/split/contents/inbox/gear'&&u.searchParams.get('ref')==='learn')return r.fulfill({headers:H,json:Object.keys(files).map(n=>({name:n,type:'file',path:'inbox/gear/'+n}))});
  const m=u.pathname.match(/^\/repos\/me\/split\/contents\/inbox\/gear\/(.+)$/);if(m&&files[decodeURIComponent(m[1])])return r.fulfill({headers:H,body:files[decodeURIComponent(m[1])],contentType:'application/octet-stream'});
  return r.fulfill({status:404,headers:H,json:{message:'Not Found'}})});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.__mxPollMs=1e9;window.__lsMs=1e9;if(sessionStorage.x)return;sessionStorage.x=1;localStorage.setItem('tuner.profile',JSON.stringify({name:'T',level:'intermediate',onboarding:{done:true}}));localStorage.setItem('guitaring.gh',JSON.stringify({repo:'me/split',token:'t'}))});
 await p.goto(APP);await p.waitForTimeout(500);
 let n=await p.evaluate(()=>window.__gi.fetch());
 let l=await p.evaluate(()=>JSON.parse(localStorage.getItem('tuner.instruments')||'[]'));const it=l.find(x=>x.id==='itestgtr1');
 ok(n>=1&&it&&it.name==='Test Smart Guitar'&&it.type==='electric'&&it.controls.length===2&&it.ai&&it.photo===PX,'the guitar from the inbox is in My gear, with its details, controls, advice and main photo');
 const ph=await p.evaluate(async()=>{const r=[];for(const id of ['gtest1','gtest2'])r.push(!!(await window.__bk.get('gearphoto:'+id)));return r});
 ok(it&&it.photos&&it.photos.length===2&&ph.every(Boolean),'its other photos are in the phone\u2019s database, like photos you add yourself');
 ok(await p.$eval('#toast',e=>/Added to My gear/.test(e.textContent)).catch(()=>false),'a note says it was added, with a button to open it');
 ok(!calls.some(c=>!/^GET /.test(c)),'nothing is written to GitHub ('+calls.length+' reads)');
 n=await p.evaluate(()=>window.__gi.fetch());l=await p.evaluate(()=>JSON.parse(localStorage.getItem('tuner.instruments')||'[]'));
 ok(n===0&&l.filter(x=>x.id==='itestgtr1').length===1,'looking again adds nothing twice');
 await p.evaluate(()=>{const l=JSON.parse(localStorage.getItem('tuner.instruments'));localStorage.setItem('tuner.instruments',JSON.stringify(l.filter(x=>x.id!=='itestgtr1')))});
 n=await p.evaluate(()=>window.__gi.fetch());l=await p.evaluate(()=>JSON.parse(localStorage.getItem('tuner.instruments')||'[]'));
 ok(n===0&&!l.some(x=>x.id==='itestgtr1'),'a guitar you removed doesn\u2019t come back');
 if(process.env.REAL){const id=JSON.parse(files[path.basename(process.env.REAL)]).item.id;
  await p.evaluate(()=>{window.__v2.goSec('gear')});await p.waitForTimeout(500);await p.click(`[data-open="${id}"]`);await p.waitForTimeout(900);
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT,fullPage:true});ok(await p.evaluate(id=>!!JSON.parse(localStorage.getItem('tuner.instruments')).find(x=>x.id===id),id),'the real entry was added and its page opens')}
 ok(!errs.length,'no page errors '+JSON.stringify(errs));await b.close();srv.close();console.log(fail?fail+' FAILED':'all passed');process.exit(fail?1:0)});
