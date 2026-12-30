// Smart guitars in My gear (Dec 2026, the user: "fix the gear lists for smart guitars"): a guitar with its own speaker and effects
// (an Enya Inspire, or any guitar marked "Built-in speaker and effects") gets its own strengths and limits, never "needs an amp".
const {chromium}=require('playwright');const path=require('path');
const APP=process.env.APP||('file://'+path.resolve(__dirname,'../index.html'));
let fail=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)fail++};
const G=[{id:'s1',name:'Enya Inspire Pro SD',brand:'Enya Music',model:'Inspire Pro SD',type:'electric',specs:{}},{id:'s2',name:'Fender Stratocaster',brand:'Fender',model:'Stratocaster',type:'electric',specs:{}},
 {id:'s3',name:'Lava Me 3',brand:'Lava',model:'Me 3',type:'acoustic',specs:{smart:'yes'}},{id:'s4',name:'Enya Nova Go',brand:'Enya',model:'Nova Go',type:'acoustic',specs:{smart:'no'}}];
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{})});
 const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/^https:\/\//,r=>r.abort());
 await p.addInitScript(G=>{localStorage.setItem('tuner.profile',JSON.stringify({name:'T',onboarding:{done:true}}));localStorage.setItem('tuner.instruments',JSON.stringify(G))},G);
 await p.goto(APP);await p.waitForTimeout(600);
 const page=async id=>{await p.evaluate(()=>window.__v2.goSec('gear'));await p.waitForTimeout(300);  await p.click(`[data-open="${id}"]`).catch(async()=>{await p.evaluate(()=>window.__v2.goSec('gear'))});await p.waitForTimeout(400);const t=await p.$eval('#gearOut',e=>e.innerText);
  await p.evaluate(()=>{const b=[...document.querySelectorAll('#gearOut button')].find(x=>/My gear/.test(x.textContent));if(b)b.click()});await p.waitForTimeout(200);return t};
 let t=await page('s1');ok(/Plays out loud with no amp/.test(t)&&/Runs on a battery/.test(t)&&!/Needs an amp/.test(t)&&!/Turn the amp off or to standby/.test(t),'Enya Inspire: smart-guitar strengths and limits, nothing about needing an amp');
 ok(/Thin neck, light strings/.test(t),'…and it keeps what any electric is good at (the easy neck)');
 t=await page('s2');ok(/Needs an amp/.test(t)&&!/Plays out loud with no amp/.test(t),'a plain electric (Fender Strat) is unchanged');
 t=await page('s3');ok(/Plays out loud with no amp/.test(t)&&!/Thin neck/.test(t),'any guitar marked “Built-in speaker and effects” (a Lava Me) gets the smart lists');
 t=await page('s4');ok(!/Plays out loud with no amp/.test(t),'marked “No”, an Enya model the app would take as smart stays a plain guitar');
 ok(!errs.length,'no page errors '+JSON.stringify(errs));await b.close();console.log(fail?fail+' FAILED':'all passed');process.exit(fail?1:0)})();
