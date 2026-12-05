
(function(){
  const CRUMB={msp:'sandtons.com/my-spain-plan/',beckham:'sandtons.com/services/tax/beckham-law/',visa:'sandtons.com/services/visa/',nie:'sandtons.com/services/nie/',timeline:'sandtons.com/move-to-spain/',health:'sandtons.com/services/healthcare/',insurance:'sandtons.com/services/insurance/',schools:'sandtons.com/services/school-education/',pm:'sandtons.com/property-management/',settle:'sandtons.com/living-in-spain/',tax:'sandtons.com/services/tax/',cost:'sandtons.com/services/cost-of-living/',mortgage:'sandtons.com/services/mortgages/',buying:'sandtons.com/services/buying-property/',transfer:'sandtons.com/services/money-transfer/',rental:'sandtons.com/services/renting-property/',fms:''};
  let cur='msp', view='inline', fmsCur='l0';
  /* Find My Spain page views: the page changes the opening; the tool and its answers stay the same */
  const LIFE={coastal:'Coastal living',city:'City living',island:'Island living',interior:'Interior living'};
  const HS={'golf-homes':'Golf Homes','resort-style-living':'Resort Style Living','branded-residences':'Branded Residences',beachfront:'Beachfront',beachside:'Beachside','sea-mountain-views':'Sea & Mountain Views','luxury-villas':'Luxury Villas','city-suburbs':'City & Suburbs','fincas-countryside':'Fincas & Countryside',islands:'Islands','new-build-homes':'New Build Homes','land-rebuilds':'Land & Rebuilds'};
  const PAGES={l0:{code:'L0',kind:'l0',key:'',crumb:'sandtons.com/locations/',k:'LOCATIONS',h:'Where in Spain?',p:'Coast, city, island or inland: explore Spain by the life you want.',img:'MSP-L-coastal.jpg',full:1},
    p0:{code:'P0',kind:'p0',key:'',crumb:'sandtons.com/property/',k:'PROPERTY',h:'Homes in Spain',p:'Twelve ways to live: find the homestyle that suits you, to rent or to buy.',img:'MSP-H-luxury-villas.jpg',full:1},
    'l2':{code:'L2',kind:'l2',key:'Málaga',crumb:'sandtons.com/locations/malaga/',k:'MÁLAGA PROVINCE',h:'Málaga',p:'The Costa del Sol, Málaga City, the Axarquía and the Serranía de Ronda.',img:'MSP-L-coastal.jpg'},
    'l3':{code:'L3',kind:'l3',key:'costa-del-sol',crumb:'sandtons.com/locations/malaga/costa-del-sol/',k:'COSTA DEL SOL',h:'Costa del Sol',p:'Marbella, Estepona, Casares and the coast between.',img:'MSP-L-coastal.jpg'},
    'l4':{code:'L4',kind:'l4',key:'estepona',crumb:'sandtons.com/locations/malaga/costa-del-sol/estepona/',k:'ESTEPONA',h:'Estepona',p:'The Garden of the Costa del Sol: an old town, a long promenade and golf all around.',img:'MSP-L-coastal.jpg'},
    'l5':{code:'L5',kind:'l5',key:'seghers',crumb:'sandtons.com/locations/malaga/costa-del-sol/estepona/seghers/',k:'SEGHERS, ESTEPONA',h:'Seghers',p:'A Spanish neighbourhood a short walk from Estepona old town.',img:'MSP-L-coastal.jpg'},
    'l5b':{code:'L5',kind:'l5',key:'finca-cortesin',crumb:'sandtons.com/locations/malaga/costa-del-sol/casares/finca-cortesin/',k:'FINCA CORTESÍN, CASARES',h:'Finca Cortesín',p:'A resort with a championship course, a hotel and a beach club.',img:'MSP-H-golf-homes.jpg'},
    'p2':{code:'P2',kind:'p2',key:'Málaga',crumb:'sandtons.com/property/malaga/',k:'HOMES IN MÁLAGA',h:'Homes in Málaga',p:'Apartments, townhouses and villas across the province.',img:'MSP-H-sea-mountain-views.jpg'},
    'p3':{code:'P3',kind:'p3',key:'costa-del-sol',crumb:'sandtons.com/property/malaga/costa-del-sol/',k:'HOMES ON THE COSTA DEL SOL',h:'Costa del Sol homes',p:'From frontline golf to beachside apartments.',img:'MSP-H-beachside.jpg'},
    'p4':{code:'P4',kind:'p4',key:'estepona',crumb:'sandtons.com/property/malaga/costa-del-sol/estepona/',k:'HOMES IN ESTEPONA',h:'Estepona homes',p:'New builds, townhouses and villas around Estepona.',img:'MSP-H-new-build-homes.jpg'},
    'p5':{code:'P5',kind:'p5',key:'seghers',crumb:'sandtons.com/property/malaga/costa-del-sol/estepona/seghers/',k:'HOMES IN SEGHERS',h:'Seghers homes',p:'Apartments and townhouses a walk from the old town.',img:'MSP-H-city-suburbs.jpg'}};
  Object.keys(LIFE).forEach(k=>PAGES['l1-'+k]={code:'L1',kind:'l1',key:k,crumb:'sandtons.com/locations/'+(k==='interior'?'authentic-interior':k)+'/',k:'LIFESTYLE',h:LIFE[k],p:'Explore '+LIFE[k].toLowerCase()+' in Spain, place by place.',img:'MSP-L-'+k+'.jpg',full:1});
  Object.keys(HS).forEach(k=>PAGES['p1-'+k]={code:'P1',kind:'p1',key:k,crumb:'sandtons.com/property/'+k+'/',k:'HOMESTYLE',h:HS[k],p:'Homes and the life around them: '+HS[k].toLowerCase()+' in Spain.',img:'MSP-H-'+k+'.jpg',full:1});
  function fmsPage(id, keep){
    const pg=PAGES[id]||PAGES.l0; fmsCur=id;
    const intro=pg.full?`<div class="pgintro"><span class="pgcode">${pg.code} CONTAINER, FULL</span><h2>${pg.kind==='p1'?'Find the '+pg.h.toLowerCase()+' life that suits you':pg.kind==='l1'?'Find your '+pg.h.toLowerCase().replace(' living','')+' life':'Find the places that suit your Lifestyle &amp; Homestyle'}</h2><p>Tell us how you want to live. We will show three places to explore, the homes that suit you, and why.</p></div>`:'';
    const compact=pg.full?'':`<div class="pgover"><span class="pgcode">${pg.code} PAGE OVERVIEW</span><h2>About ${pg.h}</h2><p>The first overview of the page sits here: character, setting, homes and who it suits.</p></div><div class="pgcompact"><div><span class="pgcode">${pg.code} CONTAINER, COMPACT</span><h3>${pg.kind[0]==='l'?'Could '+pg.h+' suit your life?':'Find the home that fits your life here'}</h3><p>Check it against your priorities, budget and everyday needs.</p></div><a data-tool="fms">Find My Spain</a></div>`;
    $('#fms-page').innerHTML=`<div class="pghero" style="background-image:url(img/${pg.img})"><p class="k">${pg.k}</p><h1>${pg.h}</h1><p>${pg.p}</p><div class="bt"><a class="b1" data-tool="fms">Find My Spain</a><a class="b2 msp-open" href="/my-spain-plan/">Build My Spain Plan</a></div></div>${intro}${compact}`;
    $('#crumb').textContent=pg.crumb; $('#fms-after').hidden=false;
    const t=SandtonsTools.tools.fms; if(t) t.setEntry(pg.kind,pg.key);
    if(!keep) window.scrollTo(0,0); setTimeout(height,120);
  }
  const $=s=>document.querySelector(s);
  function mspCard(){return `<article class="st-card-t"><div class="st-card-ph" style="background-image:linear-gradient(90deg,rgba(68,17,6,.9),rgba(68,17,6,.35)),url(img/MSP-01-hero.jpg)"><p class="st-k">YOUR WHOLE MOVE</p><h3>My Spain Plan</h3><p>Your visa route, monthly costs, the places that fit you and your next steps, in one plan.</p></div><div class="st-card-b"><p class="st-k">EXAMPLE: MIKE AND JENNI</p><p class="st-card-fig"><b>Non-Lucrative Visa</b></p><p class="st-sm">Coastal living, Costa del Sol. Rent first.</p><a class="st-btn" href="#my-spain-plan-tool" data-mspgo="1">Build My Spain Plan</a><p class="st-sm">About 2 minutes.</p></div></article>`;}
  function height(){ const h=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight); parent.postMessage({st:'h',h},'*'); }
  function closeAll(){ Object.values(SandtonsTools.tools).forEach(t=>t.closePopup()); const x=document.getElementById('msp-close'); const m=document.getElementById('msp-modal'); if(m&&!m.hidden&&x) x.click(); }
  function openCur(){ if(cur==='msp'){ const b=document.createElement('a'); b.className='msp-open'; b.href='/my-spain-plan/'; document.body.appendChild(b); b.click(); b.remove(); } else SandtonsTools.tools[cur].openPopup(); }
  function apply(){
    closeAll();
    $('#pg-inline').hidden=view!=='inline'; $('#pg-popup').hidden=view!=='popup'; $('#pg-tools').hidden=view!=='tools';
    document.querySelectorAll('[data-slot]').forEach(el=>el.hidden=el.dataset.slot!==cur);
    $('#crumb').textContent=CRUMB[cur];
    if(view==='tools') $('#tp-grid').innerHTML=mspCard()+SandtonsTools.cards();
    if(view==='popup') setTimeout(openCur,60);
    window.scrollTo(0,0); setTimeout(height,80);
  }
  $('#openbtn').addEventListener('click',openCur);
  window.addEventListener('message',e=>{
    const m=e.data||{}; if(m.st!=='cmd') return;
    if(m.tool) cur=m.tool; if(m.view) view=m.view;
    if(m.do==='page'){ fmsPage(m.page); return; }
    if(m.do==='show') { apply(); if(cur==='fms') fmsPage(fmsCur, true); }
    if(m.do==='example'){ if(view!=='inline'){view='inline';apply();} SandtonsTools.tools[cur].showExample({name:m.name,st:m.state},m.days==null?undefined:m.days); window.scrollTo(0,0); }
    if(m.do==='restart'){ if(cur==='msp'){ try{sessionStorage.removeItem('msp_state_v1');}catch(x){} parent.postMessage({st:'reload'},'*'); return; } SandtonsTools.tools[cur].restart(); window.scrollTo(0,0); }
    setTimeout(height,120);
  });
  new ResizeObserver(height).observe(document.body);
  document.addEventListener('click',()=>setTimeout(height,120));
  /* pop-ups: tell the Showroom when one opens or closes, so it shows the pop-up at screen size instead of lost in a long page */
  let popWas=false;
  function popCheck(){ const open=!!document.querySelector('.st-modal:not([hidden])')||!!(document.getElementById('msp-modal')&&!document.getElementById('msp-modal').hidden); if(open!==popWas){ popWas=open; parent.postMessage({st:'pop',open},'*'); } }
  new MutationObserver(popCheck).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
  /* links that leave the tool (service pages, guides, booking, privacy) cannot open inside the preview: the Showroom shows where each one goes */
  document.addEventListener('click',e=>{
    if(e.defaultPrevented) return; const a=e.target.closest('a[href]'); if(!a) return;
    const h=a.getAttribute('href')||''; if(!h||h.charAt(0)==='#'||/^(tel|javascript):/i.test(h)) return;
    e.preventDefault(); parent.postMessage({st:'link',url:/^mailto:/i.test(h)?decodeURIComponent(h):a.href.replace(location.origin,'https://sandtons.com'),text:(a.textContent||'').trim().replace(/\s+/g,' ')},'*');
  });
  function boot(){ if(!window.SandtonsTools||!SandtonsTools.tools.rental) return setTimeout(boot,30); apply(); parent.postMessage({st:'ready'},'*'); }
  boot();
})();
