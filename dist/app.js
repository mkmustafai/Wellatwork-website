'use strict';
const views = {
  clinician: {label:'CLINICIAN WORKSPACE',title:"See the full picture of your client's care.",copy:'Review client progress, manage treatment plans and prepare for each session using recorded daily outcomes.',list:['Personalized treatment activities','Planned and recorded outcome review','Client dashboards and appointments'],file:'clinician-dashboard-v2',name:'Clinician',alt:'Well@Work clinician dashboard with client overview, progress and quick actions'},
  client: {label:'CLIENT WORKSPACE',title:'A clear plan. A more confident day.',copy:'Know what is next, record daily activities and understand progress across the categories that matter to your care plan.',list:["Today's activities in one place",'Simple activity outcome check-ins','Category-level progress and resources'],file:'client-dashboard',name:'Client',alt:'Well@Work client dashboard with category progress, assessments, appointments and resources'},
  operations: {label:'ADMINISTRATOR WORKSPACE',title:'A clearer view across your service.',copy:'Manage client journeys, review onboarding and program performance, and monitor activity across your service.',list:['Client and care-stage visibility','Program and onboarding indicators','Client and clinician account management'],file:'admin-dashboard',name:'Administrator',alt:'Well@Work administration dashboard with client journey stages, program distribution and management metrics'}
};
const tabs = [...document.querySelectorAll('[data-tab]')];
const panel = document.getElementById('product-panel');
function selectTab(button, focus=false) {
  const v=views[button.dataset.tab];
  if(!v) return;
  tabs.forEach(b=>{b.setAttribute('aria-selected',String(b===button));b.tabIndex=b===button?0:-1});
  panel.setAttribute('aria-labelledby',button.id);
  for(const [id,value] of Object.entries({'view-label':v.label,'view-title':v.title,'view-copy':v.copy})) document.getElementById(id).textContent=value;
  document.getElementById('view-list').replaceChildren(...v.list.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));
  const img=document.getElementById('dashboard-image');
  img.src='assets/product/'+v.file+'.webp';img.alt=v.alt;
  document.getElementById('dashboard-caption').textContent=v.name+' workspace · Demo data';
  img.parentElement.setAttribute('aria-label','Enlarge '+v.name.toLowerCase()+' dashboard');
  if(focus) button.focus();
}
tabs.forEach(b=>b.addEventListener('click',()=>selectTab(b)));
document.querySelector('.tabs').addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();const i=tabs.indexOf(document.activeElement);
  const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length;
  selectTab(tabs[next],true);
});
const menu=document.querySelector('.menu-toggle'), nav=document.getElementById('main-nav');
function setMenu(open){menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Open menu');nav.classList.toggle('open',open)}
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}});
document.getElementById('demo-form').addEventListener('submit',e=>{
  e.preventDefault();const f=new FormData(e.target);
  const body=['Hello Well@Work team,','','I would like to arrange a demo.','','Name: '+f.get('name'),'Work email: '+f.get('email'),'Organization: '+f.get('organization'),'Interested in: '+f.get('interest'),'','Please contact me to discuss a suitable time.'].join('\n');
  const uri='mailto:hello@wellatwork.ae?subject='+encodeURIComponent('Well@Work demo request - '+f.get('organization'))+'&body='+encodeURIComponent(body);
  document.getElementById('form-status').textContent='If your email app opens, send the prepared message to complete your request. Nothing has been sent by this site.';
  location.href=uri;
});
const dialog=document.getElementById('screenshot-dialog'), enlarged=document.getElementById('enlarged-screenshot');
let opener;
document.querySelectorAll('[data-enlarge]').forEach(button=>button.addEventListener('click',()=>{
  const img=button.querySelector('img');opener=button;
  enlarged.src=img.currentSrc||img.src;enlarged.alt=img.alt;
  document.getElementById('enlarged-caption').textContent=img.alt+(button.hasAttribute('data-concept-preview')?' · Concept preview · Fictional data':button.hasAttribute('data-ui-preview')?' · Fictional data':' · Demo data');
  dialog.showModal();
}));
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{if(opener)opener.focus()});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});

// Five original app screens, shown three at a time on desktop and one on handhelds.
const carousel=document.querySelector('.mobile-carousel');
const gallery=carousel.querySelector('.mobile-gallery');
const cards=[...gallery.querySelectorAll('.mobile-card')];
cards.forEach((card,i)=>card.dataset.screenIndex=i);
const dots=[...carousel.querySelectorAll('[data-gallery-index]')];
const play=carousel.querySelector('.gallery-play');
const compact=matchMedia('(max-width:760px)');
const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
const galleryAnnouncement=document.getElementById('gallery-announcement');
let activeScreen=0, rotating=!reducedMotion.matches, galleryVisible=false, mouseInside=false, galleryFocused=false, timer;
function displayScreens(announce=false){
  const count=compact.matches?1:3;
  const ordered=Array.from({length:cards.length},(_,i)=>cards[(activeScreen+i)%cards.length]);
  if(gallery.firstElementChild!==ordered[0])ordered.forEach(card=>gallery.append(card));
  ordered.forEach((card,i)=>card.hidden=i>=count);
  dots.forEach((dot,i)=>{if(i===activeScreen)dot.setAttribute('aria-current','true');else dot.removeAttribute('aria-current')});
  if(announce)galleryAnnouncement.textContent='Showing '+cards[activeScreen].querySelector('h3').textContent+' ('+(activeScreen+1)+' of '+cards.length+')';
}
function scheduleRotation(){
  clearTimeout(timer);
  if(rotating&&galleryVisible&&!mouseInside&&!galleryFocused&&!document.hidden&&!dialog.open){
    timer=setTimeout(()=>{activeScreen=(activeScreen+1)%cards.length;displayScreens();scheduleRotation()},6500);
  }
}
function updateRotation(){
  play.setAttribute('aria-label',rotating?'Pause automatic rotation':'Start automatic rotation');
  play.innerHTML=rotating?'<span aria-hidden="true">Ⅱ</span> Pause':'<span aria-hidden="true">▶</span> Play';
  scheduleRotation();
}
function chooseScreen(index){
  rotating=false;
  activeScreen=(index+cards.length)%cards.length;
  displayScreens(true);
  updateRotation();
}
carousel.querySelector('[data-gallery-prev]').addEventListener('click',()=>chooseScreen(activeScreen-1));
carousel.querySelector('[data-gallery-next]').addEventListener('click',()=>chooseScreen(activeScreen+1));
dots.forEach((dot,i)=>dot.addEventListener('click',()=>chooseScreen(i)));
play.addEventListener('click',()=>{rotating=!rotating;if(rotating)galleryFocused=false;updateRotation()});
carousel.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){mouseInside=true;scheduleRotation()}});
carousel.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){mouseInside=false;scheduleRotation()}});
carousel.addEventListener('focusin',()=>{galleryFocused=true;scheduleRotation()});
carousel.addEventListener('focusout',e=>{galleryFocused=carousel.contains(e.relatedTarget);scheduleRotation()});
compact.addEventListener('change',()=>{displayScreens();scheduleRotation()});
reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches){rotating=false;updateRotation()}});
document.addEventListener('visibilitychange',scheduleRotation);
dialog.addEventListener('close',scheduleRotation);
new IntersectionObserver(entries=>{galleryVisible=entries[0].isIntersecting;scheduleRotation()},{threshold:.15}).observe(carousel);
carousel.classList.add('is-enhanced');
carousel.querySelectorAll('.gallery-arrow,.gallery-play,.gallery-bottom').forEach(el=>el.hidden=false);
displayScreens();
updateRotation();

// Planned feature concepts. These mockups are illustrative, not released functionality.
const concepts={
  copilot:{label:'01 / AI CLINICAL COPILOT',name:'AI Clinical Copilot',title:'Better prepared for the next session.',copy:"Turn existing session notes into structured follow-ups and a reviewable briefing, using the context of the client's recovery plan.",points:['Upload SOAP/DAP notes or transcripts','Surface unresolved questions and follow-up actions','Prepare clinician-reviewed next-session briefings'],file:'ai-clinical-copilot',alt:'AI Clinical Copilot concept showing clinical note upload, follow-up actions and a next-session briefing'},
  recovery:{label:'02 / RECOVERY INTELLIGENCE',name:'Recovery Intelligence',title:'See recovery as a journey, not a snapshot.',copy:'Bring together activity adherence, functional measures and clinical milestones to support informed conversations about progress over time.',points:['Review multi-week adherence trends','Track functional progress and recovery milestones','Explore longitudinal outcome summaries'],file:'recovery-intelligence',alt:'Recovery Intelligence concept showing adherence trends, functional progress and a recovery milestone tracker'},
  rtw:{label:'03 / SMART RTW MANAGEMENT',name:'Smart RTW Management',title:'Coordinate each step back to work.',copy:'Support graduated return-to-work planning with clear phases, work capacity, approved restrictions and review milestones.',points:['Plan graduated return-to-work stages','Review capacity and work restrictions','Follow case milestones and outstanding actions'],file:'smart-rtw',alt:'Smart Return-to-Work Management concept showing a graduated timeline, capacity and restrictions matrix, and active cases'},
  coach:{label:'04 / DIGITAL RECOVERY COACH',name:'Digital Recovery Coach',title:'Make daily recovery more manageable.',copy:'Support clients between sessions with personalized guidance and check-ins grounded in their clinician-approved plan.',points:['Offer practical pacing and daily guidance','Encourage supportive check-ins','Review achievable daily micro-actions'],file:'digital-recovery-coach',alt:'Digital Recovery Coach concept showing pacing guidance, a coach check-in and daily micro-actions'},
  portal:{label:'05 / EMPLOYER & INSURER PORTAL',name:'Employer & Insurer Portal',title:'Share the right information with the right people.',copy:'Design controlled case visibility for authorized employer and insurer stakeholders, without unnecessary clinical detail.',points:['View approved return-to-work milestones','Review permitted capacity and restrictions','Support consent-aware case coordination'],file:'employer-insurer',alt:'Employer and Insurer Portal concept showing consent notices, authorized return-to-work case summaries and reviews'},
  predictive:{label:'06 / PREDICTIVE ANALYTICS',name:'Predictive Analytics',title:'Identify potential barriers earlier.',copy:'Explore how longitudinal data could help care teams identify cases that may benefit from review. Predictions would be subject to validation, not automated clinical decisions.',points:['Explore possible delay and disengagement indicators','Review contributing factors and trends','Require model validation and clinician oversight'],file:'predictive-analytics',alt:'Predictive Analytics concept showing illustrative risk and adherence trends, validation status and a clinician review queue'}
};
const conceptButtons=[...document.querySelectorAll('[data-concept]')];
const conceptPanel=document.getElementById('concept-panel');
const conceptSelect=document.getElementById('concept-select');
const conceptCounter=document.getElementById('concept-selector-count');
const conceptMobile=matchMedia('(max-width:760px)');
function updateConceptPanelRole(){
  const selected=conceptButtons.find(b=>b.getAttribute('aria-selected')==='true')||conceptButtons[0];
  conceptPanel.setAttribute('role',conceptMobile.matches?'region':'tabpanel');
  conceptPanel.setAttribute('aria-labelledby',conceptMobile.matches?'concept-title':selected.id);
}

function selectConcept(button,focus=false){
  const c=concepts[button.dataset.concept];if(!c)return;
  conceptButtons.forEach(b=>{b.setAttribute('aria-selected',String(b===button));b.tabIndex=b===button?0:-1});
  conceptSelect.value=button.dataset.concept;
  conceptCounter.textContent='Feature '+String(conceptButtons.indexOf(button)+1).padStart(2,'0')+' of '+String(conceptButtons.length).padStart(2,'0');
  updateConceptPanelRole();
  [['concept-label',c.label],['concept-title',c.title],['concept-copy',c.copy],['concept-caption',c.name+' · Concept preview · Fictional data']].forEach(([id,value])=>document.getElementById(id).textContent=value);
  document.getElementById('concept-points').replaceChildren(...c.points.map(p=>{const li=document.createElement('li');li.textContent=p;return li}));
  const image=document.getElementById('concept-image');image.src='assets/concepts/'+c.file+'.webp';image.alt=c.alt;
  image.parentElement.setAttribute('aria-label','Enlarge '+c.name+' concept');
  if(focus)button.focus();
}
conceptButtons.forEach(b=>b.addEventListener('click',()=>selectConcept(b)));
document.querySelector('.concept-tabs').addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
  e.preventDefault();const i=conceptButtons.indexOf(document.activeElement);
  const columns=getComputedStyle(e.currentTarget).gridTemplateColumns.split(' ').length;
  const offset=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:e.key==='ArrowUp'?-columns:columns;
  const next=e.key==='Home'?0:e.key==='End'?conceptButtons.length-1:(i+offset+conceptButtons.length)%conceptButtons.length;
  selectConcept(conceptButtons[next],true);
});

// Native feature picker on narrow screens, synchronized with desktop tabs.
conceptSelect.addEventListener('change',()=>selectConcept(conceptButtons.find(b=>b.dataset.concept===conceptSelect.value)));
function stepConcept(delta){
  const i=conceptButtons.findIndex(b=>b.dataset.concept===conceptSelect.value);
  selectConcept(conceptButtons[(i+delta+conceptButtons.length)%conceptButtons.length]);
}
document.querySelector('[data-concept-prev]').addEventListener('click',()=>stepConcept(-1));
document.querySelector('[data-concept-next]').addEventListener('click',()=>stepConcept(1));
conceptMobile.addEventListener('change',updateConceptPanelRole);
document.getElementById('intelligence').classList.add('concept-mobile-ready');
updateConceptPanelRole();
