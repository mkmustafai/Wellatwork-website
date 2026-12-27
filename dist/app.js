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
