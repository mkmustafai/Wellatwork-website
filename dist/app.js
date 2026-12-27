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
  document.getElementById('enlarged-caption').textContent=img.alt+' · Demo data';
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
