import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const OUT=new URL('./', import.meta.url).pathname; // writes PNGs + ui-coords.json next to this script
const BASE='https://huanggedv.github.io/CHI-Website-optimization-Accessibility-Award/chi_v2/';
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const NEEDS=['stepfree','sensory','captions'];
const st=(o={})=>p.evaluate((o)=>{localStorage.setItem('chi-profile',JSON.stringify({name:'Lin',email:'',role:'phd',lang:o.lang||'en',firstTime:true,presenting:false,needs:o.needs??['stepfree','sensory','captions']}));localStorage.setItem('chi-welcome','"done"');localStorage.setItem('chi-tour','"done"');localStorage.setItem('chi-lang',JSON.stringify(o.lang||'en'));localStorage.setItem('chi-plan',JSON.stringify(o.plan||['access-beyond-compliance','robots-in-public','learning-together','healthcare-handoffs']));if(o.display)localStorage.setItem('chi-display',JSON.stringify(o.display));else localStorage.removeItem('chi-display');},o);
const go=async(path,scroll=0)=>{await p.goto(BASE+path,{waitUntil:'networkidle0'});await wait(900);if(scroll){await p.evaluate(s=>window.scrollTo(0,s),scroll);await wait(400);}};
// measure: [key, regex, selector, all?]
const measure=(list)=>p.evaluate((list)=>{const o={};for(const [k,re,sel,all,nc] of list){const r=new RegExp(re,'i');const els=[...document.querySelectorAll(sel||'*')].filter(e=>{const q=e.getBoundingClientRect();return q.width>0&&q.bottom>0&&q.top<844&&(r.test(e.textContent.trim())||(e.getAttribute('aria-label')&&r.test(e.getAttribute('aria-label'))))&&(nc||![...e.children].some(c=>r.test(c.textContent.trim())));});
  const box=e=>{const q=e.getBoundingClientRect();return {x:Math.round(q.x),y:Math.round(q.y),w:Math.round(q.width),h:Math.round(q.height),cx:Math.round(q.x+q.width/2),cy:Math.round(q.y+q.height/2)};};
  o[k]=all?els.map(box):(els[0]?box(els[0]):null);}return o;},list);
const C={};
async function snap(name,list){await p.evaluate(()=>{document.activeElement&&document.activeElement.blur&&document.activeElement.blur()});await wait(200);await p.screenshot({path:OUT+name+'.png'});C[name]=list?await measure(list):{};const miss=Object.entries(C[name]).filter(([k,v])=>!v||(Array.isArray(v)&&!v.length)).map(([k])=>k);console.log('ok',name,miss.length?'MISSING '+miss:'');}

await go('welcome/');await p.evaluate(()=>localStorage.clear());await go('welcome/');
await snap('welcomeStart',[['nameInput','','input:not([type=email]):not([type=hidden])'],['emailInput','','input[type=email]'],['language','^English','button,select,[role=combobox]',false,true],['continue','^Continue','button']]);
await st();await go('welcome/?edit=1&step=needs');
await p.evaluate(()=>document.querySelectorAll('input[name=need]').forEach(c=>{if(c.checked)c.click();}));await wait(300);
const needList=[['stepFree','^Step-free routes','label',false,true],['captions','^Live captions','label',false,true],['asl','^Sign language','label',false,true],['lowSensory','^Low sensory','label',false,true],['extraTime','^Extra time','label',false,true],['optionalLine','^Optional','p,small,div,span'],['save','^Save$','button']];
await snap('welcomeNeeds0',needList);
for (const [i,v] of [[1,'stepfree'],[2,'sensory'],[3,'captions']]){await p.evaluate(v=>document.querySelector(`input[name=need][value=${v}]`).click(),v);await wait(300);await snap('welcomeNeeds'+i,needList);}
await st();await go('program/');
await snap('program',[['tangibleCard','^Tangible Futures','a',false,true],['navProgram','^Program$','*'],['navRecommended','^Recommended$','*'],['navMy','^My$','*']]);
await go('program/');await p.evaluate(()=>window.scrollTo(0,280));await wait(400);
await snap('programScrolled',[['tangibleCard','^Tangible Futures','a',false,true]]);
const pb=[['likelyCrowded','^Likely crowded','li,div,span,p'],['notSensory','^Not sensory-friendly','li,div,span,p'],['loudSound','^Loud sound','li,div,span,p'],['flashing','^Flashing lights','li,div,span,p'],['addButton','Add to My plan|In My plan','button']];
await st({plan:['access-beyond-compliance','robots-in-public','learning-together','healthcare-handoffs']});await go('program/?session=playful-bodies',500);
await snap('playful',pb);
for(let i=0;i<4;i++){const r=await p.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(e=>/add to my plan/i.test(e.textContent)&&e.getBoundingClientRect().width>0);if(!e)return null;const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};});if(r)await p.touchscreen.tap(r.x,r.y);await wait(300);if(await p.evaluate(()=>/Heads-up/.test(document.body.innerText)))break;await go('program/?session=playful-bodies',500);}
await snap('playfulAdded',[...pb,['toast','Heads-up','*',false,true]]);
await st();await go('recommended/'.replace('recommended/','program/'));
const recHref=await p.evaluate(()=>{const a=[...document.querySelectorAll('a,button')].find(e=>/^\s*recommended\s*$/i.test(e.textContent));if(a){a.click();return true}return false});await wait(900);
await snap('recommended',[['hai','^Human-AI Interaction$','*'],['firstPaper','^Designing for Access Friction','*']]);
for (const [name,needs] of [['myMoveMei',NEEDS],['myMoveNone',[]]]){await st({needs});await go('my/');await p.evaluate(()=>window.scrollTo(0,document.querySelector('li.move').getBoundingClientRect().top+window.scrollY-300));await wait(400);
  await snap(name,[['moveText','Change floors','span'],['directions','^Directions$','a'],['robots','^Robots Among Us','a'],['learning','^Learning Together','a'],['handoffs','^Care in the Gaps','a']]);}
await st();await go('map/?from='+encodeURIComponent('P1 - Room 123')+'&room='+encodeURIComponent('P2 - Room 211'));
await snap('routeTop',[['directionsTitle','^Directions$','*']]);
await p.evaluate(()=>{const e=[...document.querySelectorAll('*')].find(x=>/^Directions$/.test(x.textContent.trim()));window.scrollTo(0,e.getBoundingClientRect().top+window.scrollY-70)});await wait(400);
await snap('route',[['elevatorB','^Via Elevator B','*'],['elevatorA','^Via Elevator A','*'],['yourTrip','^Your trip$','*'],['tripSvg','','svg',true,true]]);
await go('program/?session=healthcare-handoffs',500);
await snap('handoffs',[['noStepFree','^No step-free access','li,div,span,p'],['liveCaptions','^Live captions on screen','li,div,span,p']]);
await go('map/?level=M2');
await snap('mapM2',[['m219','M219','*'],['legendQuiet','^Quiet$','*'],['legendElevator','^Elevator$','*'],['legendRestroom','^Restro','*'],['legendNursing','^Nursing$','*'],['legendPrayer','^Prayer$','*']]);
await go('program/');await p.evaluate(()=>[...document.querySelectorAll('button')].find(e=>/display/i.test(e.getAttribute('aria-label')||e.textContent)).click());await wait(700);
await snap('display',[['presetDefault','^Default$','*'],['presetLarger','^Larger text$','*'],['presetContrast','^High contrast$','*'],['presetReading','^Easy reading$','*'],['presetCalm','^Calm$','*']]);
for (const [n,d] of [['easyReading',{size:'130',font:'opendyslexic',contrast:'standard',spacing:'wide',motion:'standard',photos:'colour'}],['highContrast',{size:'100',font:'standard',contrast:'high',spacing:'standard',motion:'standard',photos:'colour'}],['larger',{size:'130',font:'standard',contrast:'standard',spacing:'standard',motion:'standard',photos:'colour'}],['calm',{size:'100',font:'standard',contrast:'standard',spacing:'standard',motion:'reduced',photos:'grey'}]]){await st({display:d});await go('program/');await snap(n);}
for (const [n,l] of [['chinese','zh-Hans'],['arabic','ar']]){await st({lang:l});await go('program/');await snap(n);}
await st();await go('accessibility/');await p.evaluate(()=>{const e=[...document.querySelectorAll('h2')].find(x=>/FAQ by Need/i.test(x.textContent));window.scrollTo(0,e.getBoundingClientRect().top+window.scrollY-70)});await wait(400);
await snap('faq',[['mobility','^Mobility$','button,label,a'],['sensory','^Sensory','button,label,a'],['hearing','^Hearing$','button,label,a']]);
await go('program/');await p.click('.chat-launcher');await wait(800);
await snap('askOpen',[['input','','#ask-chi-panel textarea,#ask-chi-panel input'],['suggestions','','#ask-chi-panel li button, #ask-chi-panel ol button, #ask-chi-panel li',true,true]]);
await p.evaluate(()=>document.querySelector('#ask-chi-panel textarea, #ask-chi-panel input').focus());await p.keyboard.type('Which AI session today is step-free and quiet?');await p.keyboard.press('Enter');await wait(4000);
await snap('askAnswer',[['question','^Which AI session','*'],['answer','^For a quiet break','*'],['sourceCards','^ROOM','#ask-chi-panel a, #ask-chi-panel button',true,true]]);
await st();await go('my/');await p.evaluate(()=>{const c=document.querySelector('[aria-label="Close Ask CHI"]');if(c&&c.offsetParent)c.click();});await wait(500);
await snap('myPlan',[['showOnMap','Show on Map','a,button'],['rows','','li.row',true,true],['moves','','li.move',true,true]]);
fs.writeFileSync(OUT+'ui-coords.json',JSON.stringify({_note:'Logical CSS pixels in a 390x844 viewport. Each PNG is 1170x2532 (3x). x,y = top-left; cx,cy = centre.',...C},null,1));
await b.close();
