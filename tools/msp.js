
(function(){
const CFG = window.MSP_CONFIG || {};
const A = CFG.img || A+'img/';
/* ============ RULES DATA: in WordPress, one JSON file exported from Page Control and the rules map ============ */
const P = {
  dnvBase: 3000.67, dnvFirstFamily: 1125.25, dnvEachMore: 375.08,   /* 200%, 75%, 25% of 2027 SMI (€18,004 / 12 = €1,500.33); 2026 was €2,849 */
  nlvBase: 2400, nlvEach: 600,
  beckhamRate: 24, beckhamCap: 600000,
  /* Cost matrix 2026.10 (My Spain Plan Cost Matrix.xlsx) */
  living: {solo:[1400,2000], couple:[2200,3000], family:[3000,4200]}, livingPerExtraChild:[400,600],
  housing: {1:{s:[1300,1900],l:[1800,2600]}, 2:{s:[1900,2800],l:[2600,3800]}, 3:{s:[2800,4000],l:[3800,5500]}, 4:{s:[4000,6000],l:[5500,9000]}},
  rentBand: {r1:[1500,2500], r2:[2500,4000], r3:[4000,6000], r4:[6000,9000]},
  running: {b1:[450,750], b2:[650,1000], b3:[900,1400], b4:[1300,2500]},
  health: [80,180], school: [800,1600], fees: 1.8
};
const S = 'https://sandtons.com', US = 'https://sandtons.com/us';
const SVC = {
  visa:{n:'Visa',u:'/services/visa/',g:'Visas Made Simple'}, nie:{n:'NIE',u:'/services/nie/',g:'NIE Made Simple'},
  tax:{n:'Tax',u:'/services/tax/',g:'Tax Made Simple'}, beckham:{n:'Beckham Law',u:'/services/tax/beckham-law/',g:'Beckham Law Made Simple'},
  money:{n:'Money Transfer',u:'/services/money-transfer/',g:'Money Transfer Made Simple'}, health:{n:'Healthcare',u:'/healthcare/',g:'Healthcare Made Simple'},
  insurance:{n:'Insurance',u:'/services/insurance/',g:'Insurance Made Simple'}, schools:{n:'Schools',u:'/services/school-education/',g:'Schools Made Simple'},
  buying:{n:'Buying Property',u:'/services/buying-property/',g:'Buying Property Made Simple'}, mortgages:{n:'Mortgages',u:'/services/mortgages/',g:'Mortgages Made Simple'},
  rental:{n:'Renting Property',u:'/services/renting-property/',g:'Spanish Rental Made Simple'}, pm:{n:'Property Management',u:'/property-management/',g:'Property Management Made Simple'},
  cost:{n:'Cost of Living',u:'/services/cost-of-living/',g:'Cost of Living Made Simple'}
};
const COVERS = {beckham:A+'MSP-guide-beckham.jpg',buying:A+'MSP-guide-buying.jpg',cost:A+'MSP-guide-cost.jpg',health:A+'MSP-guide-health.jpg',insurance:A+'MSP-guide-insurance.jpg',living:A+'MSP-guide-living.jpg',money:A+'MSP-guide-money.jpg',mortgages:A+'MSP-guide-mortgages.jpg',moving:A+'MSP-guide-moving.jpg',nie:A+'MSP-guide-nie.jpg',pm:A+'MSP-guide-pm.jpg',rental:A+'MSP-guide-rental.jpg',schools:A+'MSP-guide-schools.jpg',tax:A+'MSP-guide-tax.jpg',visa:A+'MSP-guide-visa.jpg'}; /* Plan services tab, Guide cover image. Only the Mortgages cover exists so far. */
const GUIDE_URL = {"visa": "https://sandtons.com/wp-content/uploads/2026/09/Sandtons-Spanish-Visas-Made-Simple.pdf", "nie": "https://sandtons.com/wp-content/uploads/2026/09/Sandtons-NIE-Made-Made-Simple.pdf", "tax": "https://sandtons.com/wp-content/uploads/2026/09/Sandtons-Spain-Tax-Made-Simple-.pdf", "beckham": "https://sandtons.com/wp-content/uploads/2026/09/Sandtons-Beckham-Law-Fact-Sheet.pdf", "money": "https://sandtons.com/wp-content/uploads/2026/10/Money-Transfer-Made-Simple-October-2026.pdf", "health": "https://sandtons.com/wp-content/uploads/2026/10/Healthcare-Made-Simple-October-2026.pdf", "insurance": "https://sandtons.com/wp-content/uploads/2026/10/Insurance-Made-Simple-October-2026.pdf", "schools": "https://sandtons.com/wp-content/uploads/2026/10/Schools-Made-Simple-October-2026.pdf", "buying": "https://sandtons.com/wp-content/uploads/2026/10/Buying-Made-Simple-October-2026.pdf", "mortgages": "https://sandtons.com/wp-content/uploads/2026/10/Sandtons-Mortgages-Made-Simple.pdf", "pm": "https://sandtons.com/wp-content/uploads/2026/10/Property-Management-Made-Simple-October-2026.pdf", "cost": "https://sandtons.com/wp-content/uploads/2026/10/Cost-of-Living-Made-Simple-October-2026.pdf", "rental": "https://sandtons.com/wp-content/uploads/2026/11/Rental-Made-Simple-November-2026-1.pdf"};
const BOOK_URL = {"visa": "https://scheduler.zoom.us/sandtons/visas-made-simple-spain-", "nie": "https://scheduler.zoom.us/sandtons/nie-made-simple-spain-", "tax": "https://scheduler.zoom.us/sandtons/taxes-made-simple-spain-us-", "beckham": "https://scheduler.zoom.us/sandtons/taxes-made-simple-spain-us-", "money": "https://scheduler.zoom.us/sandtons/money-transfer-made-simple-spain", "health": "https://scheduler.zoom.us/sandtons/healthcare-made-simple-spain", "insurance": "https://scheduler.zoom.us/sandtons/insurance-made-simple-spain-", "schools": "https://scheduler.zoom.us/sandtons/schools-and-education-made-simple-spain-", "buying": "https://scheduler.zoom.us/sandtons/buying-property-made-simple", "mortgages": "https://scheduler.zoom.us/sandtons/mortgages-made-simple-spain-", "pm": "https://scheduler.zoom.us/sandtons/property-management-made-simple", "rental": "https://scheduler.zoom.us/sandtons/renting-property-in-spain-made-simple-", "cost": "https://scheduler.zoom.us/sandtons/cost-of-living-"};
const guideUrl = k => GUIDE_URL[k] || svcUrl(k);
const bookUrl = k => BOOK_URL[k] || 'https://scheduler.zoom.us/sandtons/spain-made-simple';   /* Page Control column S, Plan: Guide link */
/* every link goes to the main service page; the /us/, /uk/ and /eu/ pages are geo-targeted copies of it */
const svcUrl = k => S + SVC[k].u;

const LIMG = {coastal:A+'MSP-L-coastal.jpg',city:A+'MSP-L-city.jpg',island:A+'MSP-L-island.jpg',interior:A+'MSP-L-interior.jpg'};
const L1 = {
  coastal:{name:'Coastal living',url:'/locations/coastal/',sub:'Sea, sun and towns by the water.'},
  city:{name:'City living',url:'/locations/city/',sub:'Culture, food and everything close. Some cities have beaches too.'},
  island:{name:'Island living',url:'/locations/island/',sub:'The Balearics and the Canaries.'},
  interior:{name:'Interior living',url:'/locations/authentic-interior/',sub:'Space, value and village life.'}
};
/* L3 areas from Page Control, with four draft tags per row (Brian to confirm):
   life: lifestyles it serves · p: price 1 value, 2 mid, 3 premium · sc: international schools in reach · air: international airport about an hour away */
const AREAS = [
 ['ali-city','Alicante City','Alicante','/locations/alicante/alicante-city/',['city','coastal'],1,1,1],
 ['costa-blanca','Costa Blanca','Alicante','/locations/alicante/costa-blanca/',['coastal'],2,1,1],
 ['ali-south','Alicante Southern Coast','Alicante','/locations/alicante/southern-coast/',['coastal'],1,0,1],
 ['costa-almeria','Costa de Almería','Almería','/locations/almeria/costa-de-almeria/',['coastal'],1,0,1],
 ['costa-verde','Costa Verde','Asturias','/locations/asturias/costa-verde/',['coastal'],1,0,0],
 ['gredos','Sierra de Gredos','Ávila','/locations/avila/sierra-de-gredos/',['interior'],1,0,0],
 ['formentera','Formentera','Balearic Islands','/locations/balearics/formentera/',['island'],3,0,0],
 ['ibiza','Ibiza','Balearic Islands','/locations/balearics/ibiza/',['island','coastal'],3,1,1],
 ['mallorca','Mallorca','Balearic Islands','/locations/balearics/mallorca/',['island','coastal'],3,1,1],
 ['menorca','Menorca','Balearic Islands','/locations/balearics/menorca/',['island','coastal'],2,0,1],
 ['bcn-city','Barcelona City','Barcelona','/locations/barcelona/barcelona-city/',['city','coastal'],3,1,1],
 ['maresme','Maresme Coast','Barcelona','/locations/barcelona/maresme-coast/',['coastal'],2,1,1],
 ['bcn-north','Barcelona Northern Belt','Barcelona','/locations/barcelona/northern-belt/',['city'],2,1,1],
 ['bcn-south','Barcelona Southern Coast','Barcelona','/locations/barcelona/southern-coast/',['coastal'],2,1,1],
 ['bilbao','Bilbao City','Biscay','/locations/biscay/bilbao-city/',['city'],2,1,1],
 ['la-vera','La Vera','Cáceres','/locations/caceres/la-vera/',['interior'],1,0,0],
 ['costa-luz','Costa de la Luz','Cádiz','/locations/cadiz/costa-de-la-luz/',['coastal'],1,0,0],
 ['grazalema','Sierra de Grazalema','Cádiz','/locations/cadiz/sierra-de-grazalema/',['interior'],1,0,0],
 ['extremadura','Extremadura Interior','Extremadura','/locations/extremadura/extremadura-interior/',['interior'],1,0,0],
 ['costa-brava','Costa Brava','Girona','/locations/girona/costa-brava/',['coastal'],3,0,0],
 ['emporda','Empordà','Girona','/locations/girona/empord/',['interior'],2,0,0],
 ['girona-city','Girona City','Girona','/locations/girona/girona-city/',['city'],2,0,1],
 ['garrotxa','La Garrotxa','Girona','/locations/girona/la-garrotxa/',['interior'],1,0,0],
 ['costa-tropical','Costa Tropical','Granada','/locations/granada/costa-tropical/',['coastal'],1,0,1],
 ['granada-city','Granada City','Granada','/locations/granada/granada-city/',['city'],1,0,1],
 ['alpujarras','Las Alpujarras','Granada','/locations/granada/las-alpujarras/',['interior'],1,0,1],
 ['aracena','Sierra de Aracena','Huelva','/locations/huelva/sierra-de-aracena/',['interior'],1,0,1],
 ['fuerteventura','Fuerteventura','Canary Islands','/locations/las-palmas/fuerteventura/',['island'],1,0,1],
 ['gran-canaria','Gran Canaria','Canary Islands','/locations/las-palmas/gran-canaria/',['island','coastal'],1,1,1],
 ['lanzarote','Lanzarote','Canary Islands','/locations/las-palmas/lanzarote/',['island'],1,0,1],
 ['ribeira','Ribeira Sacra','Lugo','/locations/lugo/ribeira-sacra/',['interior'],1,0,0],
 ['madrid-city','Madrid City','Madrid','/locations/madrid/madrid-city/',['city'],3,1,1],
 ['madrid-north','Madrid Northern Belt','Madrid','/locations/madrid/northern-belt/',['city'],3,1,1],
 ['axarquia','Axarquía','Málaga','/locations/malaga/axaquiar/',['coastal','interior'],1,0,1],
 ['costa-del-sol','Costa del Sol','Málaga','/locations/malaga/costa-del-sol/',['coastal'],3,1,1],
 ['malaga-city','Málaga City','Málaga','/locations/malaga/malaga-city/',['city','coastal'],2,1,1],
 ['ronda','Serranía de Ronda','Málaga','/locations/malaga/serrania-de-ronda/',['interior'],1,0,1],
 ['costa-calida','Costa Cálida','Murcia','/locations/murcia/costa-calida/',['coastal'],1,0,1],
 ['mar-menor','Mar Menor','Murcia','/locations/murcia/mar-menor/',['coastal'],1,0,1],
 ['murcia-city','Murcia City and Cartagena','Murcia','/locations/murcia/murcia-city-cartagena/',['city'],1,0,1],
 ['abama','Abama','Canary Islands','/locations/santa-cruz/abama/',['island'],3,0,1],
 ['la-laguna','La Laguna and Santa Cruz City','Canary Islands','/locations/santa-cruz/la-laguna-santa-cruz-city/',['city','island'],1,1,1],
 ['tenerife','Tenerife South','Canary Islands','/locations/santa-cruz/tenerife/',['island','coastal'],1,1,1],
 ['western-isles','The Western Isles','Canary Islands','/locations/santa-cruz/western-isles/',['island'],1,0,0],
 ['seville-city','Seville City','Seville','/locations/seville/seville-city/',['city'],2,1,1],
 ['matarrana','Matarraña','Teruel','/locations/teruel/matarrana/',['interior'],1,0,0],
 ['costa-valencia','Costa de Valencia','Valencia','/locations/valencia/costa-de-valencia/',['coastal'],2,1,1],
 ['valencia-city','Valencia City','Valencia','/locations/valencia/valencia-city/',['city','coastal'],2,1,1],
 ['zaragoza','Zaragoza City','Zaragoza','/locations/zaragoza/zaragoza-city/',['city'],1,0,1]
].map(a=>({id:a[0],n:a[1],r:a[2],u:a[3],life:a[4],p:({'bcn-city':2,'madrid-city':2,'madrid-north':2,'mallorca':2,'costa-brava':2,'ibiza':3,'formentera':3,'abama':3})[a[0]]||1,sc:a[6],air:a[7]}));
/* Islands are island living only, not coastal (Brian, 18 Oct) */
AREAS.forEach(a=>{ if(a.r==='Balearic Islands'||a.r==='Canary Islands') a.life=a.life.filter(l=>l!=='coastal'); });
/* p = Entry band (Page Control column O): 1 €300k to €500k, 2 €500k to €750k, 3 €750k to €1m, 4 over €1m */
const REGION_OF = {'Málaga':'and','Cádiz':'and','Granada':'and','Almería':'and','Huelva':'and','Seville':'and','Alicante':'val','Valencia':'val','Barcelona':'cat','Girona':'cat','Balearic Islands':'bal','Canary Islands':'can','Madrid':'mad','Murcia':'mur','Asturias':'ast','Teruel':'ara','Zaragoza':'ara','Ávila':'cyl','Cáceres':'ext','Extremadura':'ext','Lugo':'gal','Biscay':'pv'};
const REGIONS = {
 and:{n:'Andalucía',itp:7,note:'at any price',ajd:1.2,vat:'10% VAT'},
 mad:{n:'Madrid',itp:6,note:'at any price',ajd:0.75,vat:'10% VAT'},
 val:{n:'the Valencia region',itp:9,note:'rising to 11% above €1,000,000',ajd:1.4,vat:'10% VAT'},
 cat:{n:'Catalonia',itp:10,note:'rising in steps above €600,000, to 13% above €1,500,000',ajd:1.5,vat:'10% VAT'},
 bal:{n:'the Balearic Islands',itp:8,note:'rising in steps above €400,000, to 13% above €2,000,000',ajd:1.5,vat:'10% VAT'},
 can:{n:'the Canary Islands',itp:6.5,note:'at any price',ajd:1,vat:'7% IGIC'},
 mur:{n:'Murcia',itp:7.75,note:'at any price',ajd:1.5,vat:'10% VAT'},
 ast:{n:'Asturias',itp:8,note:'rising to 10% above €500,000',ajd:1.2,vat:'10% VAT'},
 ara:{n:'Aragón',itp:8,note:'rising in steps above €400,000, to 10% above €750,000',ajd:1.5,vat:'10% VAT'},
 cyl:{n:'Castilla y León',itp:8,note:'rising to 10% above €250,000',ajd:1.5,vat:'10% VAT'},
 ext:{n:'Extremadura',itp:8,note:'rising to 11% above €600,000',ajd:1.5,vat:'10% VAT'},
 gal:{n:'Galicia',itp:8,note:'at any price',ajd:1.5,vat:'10% VAT'},
 pv:{n:'the Basque Country',itp:4,note:'at any price',ajd:0.5,vat:'10% VAT'}
};
/* L4 towns and L5 neighbourhoods from Page Control: [id, name, parent, url, level, price override] */
const PLACES = [
 ['moraira','Moraira','costa-blanca','/locations/alicante/costa-blanca/moraira/',4,3],
 ['benimeit','Benimeit, El Portet','moraira','/locations/alicante/costa-blanca/moraira/benimeit-el-portet/',5,3],
 ['ibiza-town','Ibiza Town','ibiza','/locations/balearics/ibiza/ibiza-town/',4],
 ['santa-eularia','Santa Eulària des Riu','ibiza','/locations/balearics/ibiza/santa-eularia-des-riu/',4],
 ['sant-josep','Sant Josep de sa Talaia','ibiza','/locations/balearics/ibiza/sant-josep-de-sa-talaia/',4],
 ['calvia','Calvià','mallorca','/locations/balearics/mallorca/calvia/',4],
 ['palma','Palma','mallorca','/locations/balearics/mallorca/palma/',4],
 ['pollenca','Pollença','mallorca','/locations/balearics/mallorca/pollenca/',4],
 ['ciutadella','Ciutadella de Menorca','menorca','/locations/balearics/menorca/ciutadella/',4],
 ['es-mercadal','Es Mercadal','menorca','/locations/balearics/menorca/es-mercadal/',4],
 ['mahon','Mahón','menorca','/locations/balearics/menorca/mahon/',4],
 ['eixample','Eixample','bcn-city','/locations/barcelona/barcelona-city/eixample/',4],
 ['gracia','Gràcia','bcn-city','/locations/barcelona/barcelona-city/gracia/',4],
 ['sarria','Sarrià-Sant Gervasi','bcn-city','/locations/barcelona/barcelona-city/sarria-sant-gervasi/',4],
 ['jarandilla','Jarandilla de la Vera','la-vera','/locations/caceres/la-vera/jarandilla-de-la-vera/',4],
 ['cuacos','Cuacos de Yuste','la-vera','/locations/caceres/la-vera/cuacos-de-yuste/',4],
 ['valverde','Valverde de la Vera','la-vera','/locations/caceres/la-vera/valverde-de-la-vera/',4],
 ['grazalema-t','Grazalema','grazalema','/locations/cadiz/sierra-de-grazalema/grazalema/',4],
 ['ubrique','Ubrique','grazalema','/locations/cadiz/sierra-de-grazalema/ubrique/',4],
 ['zahara','Zahara de la Sierra','grazalema','/locations/cadiz/sierra-de-grazalema/zahara-de-la-sierra/',4],
 ['begur','Begur','costa-brava','/locations/girona/costa-brava/begur/',4],
 ['aiguablava','Aiguablava','begur','/locations/girona/costa-brava/begur/aiguablava/',5],
 ['cadaques','Cadaqués','costa-brava','/locations/girona/costa-brava/cadaques/',4],
 ['es-llaner','Es Llaner','cadaques','/locations/girona/costa-brava/cadaques/es-llaner/',5],
 ['besalu','Besalú','garrotxa','/locations/girona/la-garrotxa/besalu/',4],
 ['olot','Olot','garrotxa','/locations/girona/la-garrotxa/olot/',4],
 ['santa-pau','Santa Pau','garrotxa','/locations/girona/la-garrotxa/santa-pau/',4],
 ['lanjaron','Lanjarón','alpujarras','/locations/granada/las-alpujarras/lanjaron/',4],
 ['orgiva','Órgiva','alpujarras','/locations/granada/las-alpujarras/orgiva/',4],
 ['pampaneira','Pampaneira','alpujarras','/locations/granada/las-alpujarras/pampaneira/',4],
 ['las-palmas','Las Palmas de Gran Canaria','gran-canaria','/locations/las-palmas/gran-canaria/las-palmas-de-gran-canaria/',4],
 ['mogan','Mogán','gran-canaria','/locations/las-palmas/gran-canaria/mogan/',4],
 ['san-bartolome','San Bartolomé de Tirajana','gran-canaria','/locations/las-palmas/gran-canaria/san-bartolome-de-tirajana/',4],
 ['la-palma','La Palma','western-isles','/locations/santa-cruz/la-palma/',4],
 ['chamberi','Chamberí','madrid-city','/locations/madrid/madrid-city/chamberi/',4],
 ['chamartin','Chamartín','madrid-city','/locations/madrid/madrid-city/chamartin/',4],
 ['salamanca','Salamanca','madrid-city','/locations/madrid/madrid-city/salamanca/',4],
 ['estepona','Estepona','costa-del-sol','/locations/malaga/costa-del-sol/estepona/',4,2],
 ['seghers','Seghers','estepona','/locations/malaga/costa-del-sol/estepona/seghers/',5,3],
 ['marbella','Marbella','costa-del-sol','/locations/malaga/costa-del-sol/marbella/',4,3],
 ['casares','Casares','costa-del-sol','/locations/malaga/costa-del-sol/casares/',4,2],
 ['finca-cortesin','Finca Cortesín','casares','/locations/malaga/coast-del-sol/casares/finca-cortesin/',5,3],
 ['centro','Centro','malaga-city','/locations/malaga/malaga-city/centro/',4],
 ['malaga-este','Málaga Este','malaga-city','/locations/malaga/malaga-city/malaga-este/',4],
 ['teatinos','Teatinos-Universidad','malaga-city','/locations/malaga/malaga-city/teatinos-universidad/',4],
 ['gaucin','Gaucín','ronda','/locations/malaga/serrania-de-ronda/gaucin/',4],
 ['montejaque','Montejaque','ronda','/locations/malaga/serrania-de-ronda/montejaque/',4],
 ['ronda-town','Ronda','ronda','/locations/malaga/serrania-de-ronda/ronda/',4],
 ['la-manga','La Manga del Mar Menor','costa-calida','/locations/murcia/costa-calida/la-manga-del-mar-menor/',4],
 ['las-sirenas','Las Sirenas','la-manga','/locations/murcia/costa-calida/la-manga-del-mar-menor/las-siernas/',5],
 ['los-alcazares','Los Alcázares','costa-calida','/locations/murcia/costa-calida/los-alcazares/',4],
 ['roda','Roda Golf & Beach Resort','los-alcazares','/locations/murcia/costa-calida/los-alcazares/roda-golf-beach-resort/',5],
 ['adeje','Adeje','tenerife','/locations/santa-cruz/tenerife/adeje/',4],
 ['arona','Arona','tenerife','/locations/santa-cruz/tenerife/arona/',4],
 ['puerto-cruz','Puerto de la Cruz','tenerife','/locations/santa-cruz/tenerife/puerto-de-la-cruz/',4],
 ['casco-antiguo','Casco Antiguo','seville-city','/locations/seville/seville-city/casco-antiguo/',4],
 ['nervion','Nervión','seville-city','/locations/seville/seville-city/nervion/',4],
 ['triana','Triana','seville-city','/locations/seville/seville-city/triana/',4],
 ['javea','Jávea','costa-valencia','/locations/valencia/costa-de-valencia/javea/',4],
 ['montgo','Montgó','javea','/locations/valencia/costa-de-valencia/javea/montgo/',5],
 ['ciutat-vella','Ciutat Vella','valencia-city','/locations/valencia/valencia-city/ciutat-vella/',4],
 ['leixample','L’Eixample','valencia-city','/locations/valencia/valencia-city/leixample/',4],
 ['poblats','Poblats Marítims','valencia-city','/locations/valencia/valencia-city/poblats-maritims/',4]
].map(x=>({id:x[0],n:x[1],parent:x[2],u:x[3],lvl:x[4],p:x[5]||null}));
const placeById = id => PLACES.find(x=>x.id===id);
const areaOf = id => { let pl=placeById(id); while(pl && pl.lvl>3){ const up=placeById(pl.parent); if(!up) return AREAS.find(a=>a.id===pl.parent); pl=up; } return pl?null:AREAS.find(a=>a.id===id); };
const townsOf = areaId => PLACES.filter(p=>p.parent===areaId);
const kidsOf = placeId => PLACES.filter(p=>p.parent===placeId);

/* Homestyles: P1 pages from Page Control (New Build Homes and Land & Rebuilds have selection pages only) */
const HIMG = {'beachfront':A+'MSP-H-beachfront.jpg','beachside':A+'MSP-H-beachside.jpg','branded-residences':A+'MSP-H-branded-residences.jpg','city-suburbs':A+'MSP-H-city-suburbs.jpg','fincas-countryside':A+'MSP-H-fincas-countryside.jpg','golf-homes':A+'MSP-H-golf-homes.jpg','islands':A+'MSP-H-islands.jpg','land-rebuilds':A+'MSP-H-land-rebuilds.jpg','luxury-villas':A+'MSP-H-luxury-villas.jpg','new-build-homes':A+'MSP-H-new-build-homes.jpg','resort-style-living':A+'MSP-H-resort-style-living.jpg','sea-mountain-views':A+'MSP-H-sea-mountain-views.jpg'};
const HOMES = [
 {id:'golf-homes',n:'Golf Homes',u:'/property/golf-homes/',fit:['coastal','island']},
 {id:'resort-style-living',n:'Resort Style Living',u:'/property/resort-style-living/',fit:['coastal','island']},
 {id:'branded-residences',n:'Branded Residences',u:'/property/branded-residences/',fit:['city','coastal']},
 {id:'beachfront',n:'Beachfront',u:'/property/beachfront/',fit:['coastal','island']},
 {id:'beachside',n:'Beachside',u:'/property/beachside/',fit:['coastal','island','city']},
 {id:'sea-mountain-views',n:'Sea & Mountain Views',u:'/property/sea-mountain-views/',fit:['coastal','island']},
 {id:'luxury-villas',n:'Luxury Villas',u:'/property/luxury-villas/',fit:['coastal','island','interior']},
 {id:'city-suburbs',n:'City & Suburbs',u:'/property/city-suburbs/',fit:['city']},
 {id:'fincas-countryside',n:'Fincas & Countryside',u:'/property/fincas-countryside/',fit:['interior']},
 {id:'islands',n:'Islands',u:'/property/islands/',fit:['island']},
 {id:'new-build-homes',n:'New Build Homes',u:'/property/new-build-homes/selection/',fit:['city','coastal']},
 {id:'land-rebuilds',n:'Land & Rebuilds',u:'/property/land-rebuilds/selection/',fit:['interior']}
];
const BUDGET = {
  rent:[['r0','Up to €1,500 a month',0.5],['r1','€1,500 to €2,500 a month',1],['r2','€2,500 to €4,000 a month',2],['r3','€4,000 to €6,000 a month',3],['r4','Over €6,000 a month',4]],
  buy:[['b0','Up to €300,000',0.5],['b1','€300,000 to €500,000',1],['b2','€500,000 to €750,000',2],['b3','€750,000 to €1,000,000',3],['b4','Over €1,000,000',4]]
};
const INCOME = [['i1','Under €2,500',0,2500],['i2','€2,500 to €3,500',2500,3500],['i3','€3,500 to €5,000',3500,5000],['i4','€5,000 to €8,000',5000,8000],['i5','Over €8,000',8000,Infinity],['ix','Prefer not to say',null,null]];
const HELP = [['visa','Visa'],['nie','NIE'],['tax','Tax'],['buying','Buying property'],['mortgages','Mortgages'],['money','Money transfer'],['health','Healthcare'],['insurance','Insurance'],['schools','Schools'],['rental','Rental advisory'],['pm','Property management']];
const STEPS = ['cover','from','when','who','live','money','life','home','budget','help','details','result'];

/* ============ ENTRY: how in-page blocks start the plan (?start=<code>) ============ */
const L2 = [ /* every L2 location page in Page Control: short name, page path. Its L3 areas are the ones whose path starts with it. */
 ['Alicante','/locations/alicante/'],['Almería','/locations/almeria/'],['Asturias','/locations/asturias/'],['Ávila','/locations/avila/'],
 ['the Balearic Islands','/locations/balearics/'],['Barcelona','/locations/barcelona/'],['Biscay','/locations/biscay/'],['Cáceres','/locations/caceres/'],
 ['Cádiz','/locations/cadiz/'],['Extremadura','/locations/extremadura/'],['Girona','/locations/girona/'],['Granada','/locations/granada/'],
 ['Huelva','/locations/huelva/'],['Las Palmas','/locations/las-palmas/'],['Lugo','/locations/lugo/'],['Madrid','/locations/madrid/'],
 ['Málaga','/locations/malaga/'],['Murcia','/locations/murcia/'],['Santa Cruz de Tenerife','/locations/santa-cruz/'],['Seville','/locations/seville/'],
 ['Teruel','/locations/teruel/'],['Valencia','/locations/valencia/'],['Zaragoza','/locations/zaragoza/']
];
let entry = {type:'header', id:null};
let pageEntry = entry;
function entryInfo(){
  if(entry.type==='fms') return {code:'fms', title:'Your shortlist, in your plan', line:'We carried over your Find My Spain answers. Change any of them.', chips:((s&&s.fms&&s.fms.places)||[]).map(p=>p.n), preset:{}};
  if(entry.type==='loc' && entry.id && entry.id.startsWith('l1:')){
    const l=entry.id.slice(3), L=L1[l];
    return {code:'loc:'+l, title:`Is ${L.name.toLowerCase()} right for me?`, line:'Build your plan in two minutes. We have started it from this page.', chips:[L.name], preset:{life:[l]}, l1:l};
  }
  if(entry.type==='loc' && entry.id==='l0'){
    return {code:'loc:l0', title:'Where in Spain is right for me?', line:'Build your plan in two minutes. We match your answers to every area we cover.', chips:['All of Spain'], preset:{}, l0:1};
  }
  if(entry.type==='loc' && entry.id && entry.id.startsWith('l2:')){
    const row=L2.find(z=>z[1]===entry.id.slice(3)), inP=AREAS.filter(a=>a.u.startsWith(row[1])), lifes=[...new Set(inP.flatMap(a=>a.life))];
    return {code:'loc:'+row[1].split('/')[2], title:`Is ${row[0]} right for me?`, line:'Build your plan in two minutes. We have started it from this page.', chips:[row[0].replace(/^the /,''),...lifes.map(l=>L1[l].name)], preset:{}, l2:row[0], l2url:row[1], l2ids:inP.map(a=>a.id)};
  }
  if(entry.type==='loc'){
    const pl = placeById(entry.id) || AREAS.find(a=>a.id===entry.id); const ar = areaOf(entry.id) || pl;
    return {code:'loc:'+entry.id, title:`Is ${pl.n} right for me?`, line:'Build your plan in two minutes. We have started it from this page.',
      chips:[...ar.life.map(l=>L1[l].name), ar.n!==pl.n?ar.n:null, pl.n].filter(Boolean),
      preset:{life:[ar.life[0]]}, pin:entry.id, pinArea:ar.id};
  }
  if(entry.type==='svc'){
    const h=HELP.find(x=>x[0]===entry.id);
    return {code:'svc:'+entry.id, title:`See where ${h[1].toLowerCase()} fits in your move.`, line:'Your plan puts it in the right order with your visa, home and money.', chips:['Help with: '+h[1]], preset:{help:[entry.id]}, svc:entry.id};
  }
  if(entry.type==='home'){
    const hm=HOMES.find(x=>x.id===entry.id);
    return {code:'home:'+entry.id, title:`Is ${hm.n} right for me?`, line:'Build your plan in two minutes. We have started it from this page.', chips:['Homestyle: '+hm.n], preset:{homes:[entry.id]}, home:entry.id};
  }
  return {code:'header', preset:{}};
}

/* ============ PRODUCTION: which page is the visitor on? ============ */
function normPath(p){ p=String(p||'/').toLowerCase().split('#')[0].split('?')[0]; return p.endsWith('/')?p:p+'/'; }
function detectEntry(path){
  const p=normPath(path===undefined?location.pathname:path);
  const pl=PLACES.find(x=>normPath(x.u)===p); if(pl) return {type:'loc',id:pl.id};
  const ar=AREAS.find(x=>normPath(x.u)===p); if(ar) return {type:'loc',id:ar.id};
  const l2=L2.find(z=>normPath(z[1])===p); if(l2) return {type:'loc',id:'l2:'+l2[1]};
  for(const k in L1){ if(normPath(L1[k].url)===p) return {type:'loc',id:'l1:'+k}; }
  if(p==='/locations/') return {type:'loc',id:'l0'};
  const hm=HOMES.find(h=>p.startsWith(normPath(h.u).replace(/selection\/$/,''))); if(hm) return {type:'home',id:hm.id};
  const sp=p.replace(/^\/(us|uk|eu)\//,'/');
  if(sp.startsWith('/services/tax/beckham-law/')) return {type:'svc',id:'tax'};
  for(const h of HELP){ if(SVC[h[0]] && normPath(SVC[h[0]].u)===sp) return {type:'svc',id:h[0]}; }
  return {type:'header',id:null};
}

/* ============ STATE ============ */
pageEntry = detectEntry(); entry = pageEntry;
let s;
function fresh(){
  const e=entryInfo();
  s = {step:0, from:null, pass:null, when:null, who:null, kids:1, live:null, income:null, taxres:null,
       life:(e.preset.life||[]).slice(), homes:(e.preset.homes||[]).slice(), tenure:null, budget:null, mortgage:false,
       help:(e.preset.help||[]).slice(), first:'', email:'', updates:false, err:''};
}

/* ============ LOGIC ============ */
const esc = t => String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur = n => '€'+Math.round(n).toLocaleString('en-GB');
const pass = () => s.pass || s.from;
const nonEU = () => pass() && pass()!=='eu';
const adults = () => s.who==='solo'?1:2;
const kids = () => s.who==='family'?s.kids:0;
const persons = () => adults()+kids();
const budgetLevel = () => { const b=[...BUDGET.rent,...BUDGET.buy].find(x=>x[0]===s.budget); return b?b[2]:null; };
const lifeChosen = () => s.life.filter(l=>l!=='unsure');

function threshold(kind){
  if(kind==='dnv'){ let t=P.dnvBase; const extra=persons()-1; if(extra>0) t+=P.dnvFirstFamily+P.dnvEachMore*(extra-1); return t; }
  return P.nlvBase + P.nlvEach*(persons()-1);
}
const eurc = n => '€'+n.toLocaleString('en-GB',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2});
function incomeCheck(kind){
  const raw=threshold(kind), t=Math.round(raw*100)/100, y=Math.round(raw*12*100)/100, b=INCOME.find(x=>x[0]===s.income);
  const req = kind==='dnv'
    ? `Indicative financial requirement for ${persons()>1?'your household':'you'}: ${eurc(t)} a month gross (${eurc(y)} a year).`
    : `Indicative financial means for your household: ${eurc(t)} a month (${eurc(y)} a year). Qualifying savings can count towards this.`;
  if(!b||b[2]===null) return {cls:'na',text:req+' We go through this on your call.'};
  if(b[2]>=t) return {cls:'good',text:req+' Your income band is above it.'+(persons()>1?' Family members must also meet the relationship and dependency rules.':'')};
  if(b[3]<=t) return {cls:'bad',text:req+' Your band is below it'+(kind==='nlv'?', so savings may need to make up the difference.':', so another route may suit better.')};
  return {cls:'warn',text:req+' Your band is close to it, so we would check the detail.'};
}
function beckham(){
  if(!['remote','employed','business'].includes(s.live)) return null;
  const base=`Spanish income taxed at a flat ${P.beckhamRate}% up to ${eur(P.beckhamCap)}, for the year you arrive and the next five.`;
  if(s.taxres==='yes') return {cls:'bad',title:'Beckham Law: not available',text:'You have been tax resident in Spain in the last five years, so the regime does not apply.'};
  if(s.taxres==='no') return {cls:'good',title:'Beckham Law: a route to explore',text:base+' Your job type and start date decide it: the Beckham Law check confirms it in two minutes.'};
  return {cls:'warn',title:'Beckham Law: worth checking',text:'Eligible if you have not been tax resident in Spain in the last five years. '+base};
}
function route(){
  const r={fired:'',title:'',line:'',checks:[],links:[]};
  if(pass()==='eu'){ r.fired='passport=eu'; r.title='No visa needed'; r.line='As an EU citizen you can live in Spain. You register as a resident and get your NIE.'; r.links=['nie']; }
  else if(s.live==='remote'){ r.fired='live=remote'; r.title='Digital Nomad Visa'; r.line=`For remote work for clients or an employer outside Spain. The main applicant needs at least ${eurc(P.dnvBase)} a month.`; r.checks.push(incomeCheck('dnv')); r.links=['visa']; }
  else if(s.live==='employed'){ r.fired='live=employed'; r.title='Work visa through your employer'; r.line='Your employer in Spain sponsors your permit, often as a highly qualified professional.'; r.links=['visa']; }
  else if(s.live==='business'){ r.fired='live=business'; r.title='Self-employed visa'; r.line='To run your own business from Spain you need a business plan and the means to support it. If your clients are outside Spain, the Digital Nomad Visa may suit better.'; r.checks.push(incomeCheck('dnv')); r.links=['visa']; }
  else if(s.live==='retired'){ r.fired='live=retired'; r.title='Non-Lucrative Visa'; r.line='For living on your own income, pension, savings or investments, without working in Spain.'; r.checks.push(incomeCheck('nlv')); r.links=['visa','health']; }
  else { r.fired='live=unsure'; r.title="Let's find your route"; r.line='Your visa route depends on how you will live in Spain. A short call settles it.'; r.links=['visa']; }
  const bk=beckham(); if(bk){ r.checks.push({cls:bk.cls,text:bk.title+'. '+bk.text}); r.links.push('beckham'); }
  return r;
}
function matchAreas(){
  const e=entryInfo(), lvl=budgetLevel(), want=lifeChosen();
  const pool = want.length ? AREAS.filter(a=>a.life.some(l=>want.includes(l))||(e.l2&&e.l2ids.includes(a.id))) : (e.pinArea?AREAS.filter(a=>a.id===e.pinArea):e.l2?AREAS.filter(a=>e.l2ids.includes(a.id)):[]);
  return pool.map(a=>{
    let sc=0; const why=[];
    if(e.l2 && e.l2ids.includes(a.id)){ sc+=(want.length&&!a.life.some(l=>want.includes(l)))?4:10; why.push({t:'In '+e.l2+', where you started',pin:1}); }
    if(e.pinArea===a.id){ sc+=10; why.push({t:'You started from the '+(placeById(e.pin)||a).n+' page',pin:1}); }
    else if(e.pinArea){ const pa=AREAS.find(z=>z.id===e.pinArea); if(pa&&pa.r===a.r){ sc+=0.5; why.push({t:'Near where you started'}); } }
    const hits=a.life.filter(l=>want.includes(l)).length;
    if(want.length>1 && hits>1){ sc+=3; why.push({t:'Both: '+a.life.filter(l=>want.includes(l)).map(l=>L1[l].name.split(' ')[0].toLowerCase()).join(' and ')}); }
    else if(want.includes('city') && a.life.includes('city') && a.life.includes('coastal')){ sc+=0.5; why.push({t:'City with beaches'}); }
    if(lvl){ if(lvl>=a.p){ sc+=2; why.push({t:'Within your budget'}); } else { sc-=3; why.push({t:'Homes start above your budget'}); } }
    if(nonEU() && a.air){ sc+=1; why.push({t:'Airport within reach'}); }
    if(s.homes.some(h=>{const hm=HOMES.find(y=>y.id===h);return hm&&hm.fit.some(f=>a.life.includes(f));})){ sc+=1; }
    if(townsOf(a.id).length){ sc+=0.25; }
    return {...a,sc,why};
  }).sort((x,y)=>y.sc-x.sc);
}
/* Costs come from the Cost of Living tool's data (cost-data.json), so the plan and the tool always agree.
   Each line shows the tool's figure as a range of plus or minus 10%. The old cost matrix (P) is only a fallback. */
const costData = () => { const c=((window.SANDTONS_TOOLS_CONFIG||{}).tools||{}).cost; return c&&c.data&&c.data.areas?c.data:null; };
const r50 = v => v < 1000 ? Math.round(v/10)*10 : Math.round(v/50)*50;
const band10 = v => [r50(v*0.9), r50(v*1.1)];
function costs(top){
  const CD=costData(); if(!CD) return costsOld(top);
  const who=s.who||'couple', lines=[], ad=who==='solo'?1:2, kd=kids();
  const ar=(top&&CD.areas[top.id])||null, bandN=ar?ar.band:2;
  const hh=1+(ad-1)*CD.household.adult2+kd*CD.household.child;
  lines.push(['Living costs ('+({solo:'one person',couple:'couple',family:'family of '+persons()}[who])+'), including bills',band10(CD.spainLiving.band[String(bandN)]*hh)]);
  const big=who==='family', villa=s.homes.some(h=>['luxury-villas','fincas-countryside','land-rebuilds'].includes(h));
  const hm=CD.homes[villa?'vl':big?'a3':'a2'];
  if(s.tenure==='buy'){
    const mid={b1:400000,b2:625000,b3:875000,b4:1250000}[s.budget] || (ar?ar.sale*hm.m2*hm.sale:500000);
    const m2=ar?Math.max(60,Math.min(400,mid/(ar.sale*hm.sale))):hm.m2;
    const run=mid*CD.running.ibiPct/100/12 + m2*CD.running.community[hm.kind] + m2*CD.running.insurePerM2;
    lines.push(['Running costs for your home (IBI, community, insurance)',band10(run)]);
  }
  else if(s.tenure==='rent' && P.rentBand[s.budget]) lines.push(['Rent, your budget',P.rentBand[s.budget]]);
  else if(ar){ const r=ar.rent*hm.m2*hm.rent; lines.push(['Typical rent ('+(villa?'4 bed villa':big?'3 bed':'2 bed')+' in '+ar.n+')',[r50(r*(1-CD.range)),r50(r*(1+CD.range))]]); }
  if(nonEU()) lines.push(['Private health insurance ('+persons()+(persons()>1?' people':' person')+')',band10(CD.health.spainAdult*ad+CD.health.spainChild*kd)]);
  if(kd>0) lines.push(['International school ('+kd+(kd>1?' children':' child')+')',band10(CD.schools.spainIntl*kd)]);
  let buying=null;
  if(s.tenure==='buy' && top){ const g=REGIONS[REGION_OF[top.r]]; if(g){ const tot=Math.round((g.itp+P.fees)*10)/10;
    buying=`Buying in ${top.n}: from about ${tot}% of the price. ${g.n.charAt(0).toUpperCase()+g.n.slice(1)} charges ${g.itp}% transfer tax on resale homes, ${g.note}, plus about ${P.fees}% for notary, registry and legal fees. New builds carry ${g.vat} and ${g.ajd}% stamp duty instead. We confirm your exact figure.`; } }
  return {lines,buying,low:lines.reduce((a,l)=>a+l[1][0],0),high:lines.reduce((a,l)=>a+l[1][1],0)};
}
function costsOld(top){
  const who=s.who||'couple', lines=[];
  let liv=P.living[who].slice(); const extra=Math.max(0,kids()-1);
  liv=[liv[0]+extra*P.livingPerExtraChild[0], liv[1]+extra*P.livingPerExtraChild[1]];
  lines.push(['Living costs ('+({solo:'one person',couple:'couple',family:'family of '+persons()}[who])+')',liv]);
  const size=who==='family'?'l':'s', bands=['','€300k to €500k','€500k to €750k','€750k to €1m','over €1m'];
  if(s.tenure==='buy' && P.running[s.budget]) lines.push(['Running costs for your home (IBI, community, insurance, utilities)',P.running[s.budget]]);
  else if(s.tenure==='rent' && P.rentBand[s.budget]) lines.push(['Rent, your budget',P.rentBand[s.budget]]);
  else { const lv=Math.max(top?top.p:1, budgetLevel()||1); lines.push(['Typical rent ('+(size==='l'?'3 bed':'1 to 2 bed')+', areas from '+bands[lv]+')',P.housing[lv][size]]); }
  if(nonEU()) lines.push(['Private health insurance ('+persons()+(persons()>1?' people':' person')+')',[P.health[0]*persons(),P.health[1]*persons()]]);
  if(kids()>0) lines.push(['International school ('+kids()+(kids()>1?' children':' child')+')',[P.school[0]*kids(),P.school[1]*kids()]]);
  let buying=null;
  if(s.tenure==='buy' && top){ const g=REGIONS[REGION_OF[top.r]]; if(g){ const tot=Math.round((g.itp+P.fees)*10)/10;
    buying=`Buying in ${top.n}: from about ${tot}% of the price. ${g.n.charAt(0).toUpperCase()+g.n.slice(1)} charges ${g.itp}% transfer tax on resale homes, ${g.note}, plus about ${P.fees}% for notary, registry and legal fees. New builds carry ${g.vat} and ${g.ajd}% stamp duty instead. We confirm your exact figure.`; } }
  return {lines,buying,low:lines.reduce((a,l)=>a+l[1][0],0),high:lines.reduce((a,l)=>a+l[1][1],0)};
}
function steps(rt){
  const out=[], add=(t,k)=>out.push({t,k});
  if(pass()==='eu') add('Register as an EU resident and get your NIE','nie');
  else { add('Get your NIE','nie'); if(s.live!=='unsure'||s.help.includes('visa')) add('Apply for your '+(rt.title==="Let's find your route"?'visa':rt.title),'visa'); }
  const bk=beckham();
  if(s.help.includes('tax')||bk) add('Plan your tax',bk&&bk.cls!=='bad'?'beckham':'tax');
  if(s.help.includes('money')) add('Move your money','money');
  if(s.help.includes('health')||s.who==='family'||s.live==='retired') add('Arrange healthcare','health');
  if(s.help.includes('insurance')) add('Get insured','insurance');
  if(s.help.includes('schools')||s.who==='family') add('Find a school place','schools');
  if(s.tenure==='rent'||s.help.includes('rental')) add('Find your rental','rental');
  if(s.tenure==='buy'||s.help.includes('buying')) add('Buy your home','buying');
  if(s.mortgage||s.help.includes('mortgages')) add('Arrange your mortgage','mortgages');
  if(s.help.includes('pm')) add('Look after your property','pm');
  return out;
}
function tags(){
  const t=[], p=(k,v)=>{ if(v!==null&&v!==undefined&&v!=='') t.push(k+'='+v); };
  p('start',entryInfo().code); p('from',s.from); p('passport',pass()); if(s.fms) p('fms_shortlist',(s.fms.places||[]).map(x=>x.n).join(', ')); p('when',s.when); p('who',s.who); if(s.who==='family') p('kids',s.kids);
  p('live',s.live); p('income',s.income); p('taxres',s.taxres); s.life.forEach(l=>p('life',l));
  s.homes.forEach(h=>p('home',h)); p('tenure',s.tenure); p('budget',s.budget); if(s.mortgage) p('mortgage','yes');
  s.help.forEach(h=>p('help',h)); return t;
}
function score(){
  let pts=0; const why=[];
  const w={'6m':3,'12m':2,'24m':1,'exploring':0}[s.when]; if(w){ pts+=w; why.push('Timing +'+w); }
  if(s.tenure==='buy'){ pts+=1; why.push('Buying +1'); }
  if(s.help.filter(h=>h!=='unsure').length>=3){ pts+=1; why.push('3 or more services +1'); }
  return {pts,why,band:pts>=4?['hot','Hot']:pts>=2?['warm','Warm']:['exp','Exploring']};
}

function answerInfo(e,areas,want){
    const lvl=budgetLevel();
    if(e.pinArea){
      const a=areas.find(z=>z.id===e.pinArea)||AREAS.find(z=>z.id===e.pinArea), pl=placeById(e.pin)||a;
      const lifeHit=!want.length||a.life.some(l=>want.includes(l)), budOk=!lvl||lvl>=a.p;
      const v = !lifeHit ? `${pl.n} is ${a.life.map(l=>L1[l].name.toLowerCase()).join(' and ')}, and you chose ${want.map(l=>L1[l].name.toLowerCase()).join(' and ')}. The areas below fit you better, and ${pl.n} stays on your list.`
        : budOk ? `Yes, it is a strong fit. ${pl.n} matches the life you described${lvl?' and your budget':''}${nonEU()&&a.air?', with an airport within reach':''}.`
        : `It matches the life you described, but homes start above your budget. Renting first, or a nearby town, can bring it within reach.`;
      return {q:`Is ${pl.n} right for me?`, v, cls:lifeHit&&budOk?'good':'warn', link:`<a href="${S+pl.u}" target="_blank" rel="noopener">Explore ${pl.n}</a>`};
    }
    if(e.l2){
      const best=areas.find(z=>e.l2ids.includes(z.id)), lifeHit=best&&(!want.length||best.life.some(l=>want.includes(l))), budOk=best&&(!lvl||lvl>=best.p);
      const v = !best ? `We could not match ${e.l2} to your answers. The areas below fit you better.`
        : !lifeHit ? `${e.l2} does not offer ${want.map(l=>L1[l].name.toLowerCase()).join(' or ')}. The closest is ${best.n}, and the areas below fit you better.`
        : budOk ? `Yes. In ${e.l2}, ${best.n} fits the life you described${lvl?' and your budget':''}. It is first in your list below.`
        : `${best.n} matches the life you described, but homes start above your budget. Renting first can bring it within reach.`;
      return {q:`Is ${e.l2} right for me?`, v, cls:lifeHit&&budOk?'good':'warn', link:`<a href="${S+e.l2url}" target="_blank" rel="noopener">Explore ${e.l2}</a>`};
    }
    if(e.l0){
      const top3=areas.slice(0,3).map(z=>z.n);
      return top3.length===3?{q:'Where in Spain is right for me?', cls:'good', v:`On your answers, start with ${top3[0]}, then ${top3[1]} and ${top3[2]}.`, link:`<a href="${S}/locations/" target="_blank" rel="noopener">Explore all locations</a>`}:null;
    }
    if(e.l1){
      const top3=areas.slice(0,3).map(z=>z.n);
      return {q:`Is ${L1[e.l1].name.toLowerCase()} right for me?`, cls:'good', v:`Yes, on your answers. The best fits for you are ${top3.slice(0,-1).join(', ')} and ${top3.slice(-1)}.`, link:`<a href="${S+L1[e.l1].url}" target="_blank" rel="noopener">Explore ${L1[e.l1].name.toLowerCase()}</a>`};
    }
    if(e.home){
      const hm=HOMES.find(z=>z.id===e.home), fit=!want.length||hm.fit.some(f=>want.includes(f));
      return {q:`Is ${hm.n} right for me?`, cls:fit?'good':'warn', v: fit?`Yes, ${hm.n} suits the life you described. The areas below are where to look.`:`${hm.n} is less common for ${want.map(l=>L1[l].name.toLowerCase()).join(' and ')}. The homestyles below suit you better.`, link:`<a href="${S+hm.u}" target="_blank" rel="noopener">Explore ${hm.n}</a>`};
    }
    return null;
}
/* ============ SCREENS ============ */
/* answer icons (21 Nov), shared with the service tools */
const MIC = {'who:solo':'me','who:couple':'two','who:family':'fam','when:6m':'c6','when:12m':'c12','when:24m':'c24','when:exploring':'explore',
 'live:remote':'remote','live:employed':'job','live:business':'biz','live:retired':'retire','live:unsure':'unsure','taxres:no':'no','taxres:yes':'yes','taxres:unsure':'unsure',
 'tenure:buy':'buy','tenure:rent':'rent','tenure:unsure':'unsure','help:visa':'passport','help:nie':'idcard','help:tax':'taxdoc','help:buying':'buy','help:mortgages':'mortgage','help:money':'swap','help:health':'health','help:insurance':'shield','help:schools':'study','help:rental':'rent','help:pm':'keys','help:unsure':'unsure','pass:us':'passport','pass:uk':'passport','pass:eu':'passport','pass:other':'passport','income:ix':'unsure','budget:unsure':'unsure'};
const MFROM = {us:'NIE-Q1-us.jpg',uk:'NIE-Q1-uk.jpg',eu:'NIE-Q1-eu.jpg',other:'NIE-Q1-other.jpg'};
function micon(field,val){ const I=window.SandtonsIcons||{}; if(field==='income'&&/^i\d$/.test(val)) return I.stack?I.stack(+val[1]):''; if(field==='budget'&&/^[rb]\d$/.test(val)) return I.stack?I.stack(Math.min(5,+val[1]+1)):''; const k=MIC[field+':'+val]; return k&&I[k]&&typeof I[k]==='string'?I[k]:''; }
function opt(field,val,label,sub,multi,extra,after){
  const on = multi ? s[field].includes(val) : s[field]===val;
  if (field==='from' && !extra) { extra='photo pic'; after=''; return `<button type="button" class="opt photo pic" data-f="${field}" data-v="${val}" aria-pressed="${on}"><i class="ph" style="background-image:url(${A}${MFROM[val]})"></i><b>${label}</b>${sub?`<span>${sub}</span>`:''}</button>`; }
  const ic = !/photo/.test(extra||'') ? micon(field,val) : '';
  if (ic) return `<button type="button" class="opt g-ic ${extra||''}" data-f="${field}" data-v="${val}" ${multi?'data-m="1"':''} aria-pressed="${on}"><em class="g">${ic}</em><b>${label}</b>${sub?`<span>${sub}</span>`:''}${after||''}</button>`;
  return `<button type="button" class="opt ${extra||''}" data-f="${field}" data-v="${val}" ${multi?'data-m="1"':''} aria-pressed="${on}"><b>${label}</b>${sub?`<span>${sub}</span>`:''}${after||''}</button>`;
}
function fmsBar(){ if(!s||!s.fms) return ''; const P=s.fms.places||[]; return `<div class="fmsbar"><span class="k">CARRIED OVER FROM FIND MY SPAIN</span><p>Your answers are filled in. Change anything that is not right.</p>${P.length?`<div class="chips">${P.map(p=>`<span class="chip">${esc(p.n)}</span>`).join('')}</div>`:''}</div>`; }
function head(n,title,help){ return fmsBar()+`<div class="prog"><div class="t"><span>MY SPAIN PLAN</span><span>Question ${n} of 7</span></div><div class="bar"><i style="width:${Math.round(n/7*100)}%"></i></div></div><h2>${title}</h2>${help?`<p class="help">${help}</p>`:''}`; }
const JAS = {
  from:['Do I need a visa to live in Spain?','Can I keep my home country tax status?'],
  when:['How long does a move to Spain take?','What should I do first?'],
  who:['Are there international schools near the coast?','How does healthcare work for families?'],
  live:['What is Beckham Law?','Digital Nomad or Non-Lucrative visa: which suits me?'],
  life:['Can I live in a city and be near the beach?','What is Interior living like?'],
  home:['Should I rent before I buy?','What does a Golf Homes area look like?'],
  help:['What is money transfer?','What is an NIE and why do I need one?'],
  money:['What income do I need for a visa?','What is Beckham Law?'],
  budget:['Should I rent before I buy?','Can I get a Spanish mortgage?'],
  result:['Can I read more about Beckham Law?','What happens on a consultation call?']
};
let jasOpen=null, pIdx=0;
const PERSONAS=[
 {img:'MSP-02-persona-mike-jenni',name:'Mike & Jenni',line:'Retiring to the coast',rows:[['ROUTE','Non-Lucrative Visa'],['LIFESTYLE','Coastal living, Estepona, Costa del Sol'],['HOMESTYLE','Rent first, then buy a resale apartment'],['COSTS','Rent about €1,800 a month while they look, then a €450,000 home plus about €40,000 in taxes and fees'],['NEXT STEPS','Visa, NIE, money transfer, health insurance, buying']]},
 {img:'MSP-05-persona-dan-lisa',name:'Dan & Lisa',line:'Running their own business from Mallorca',rows:[['ROUTE','Self-employed visa, Digital Nomad Visa check'],['LIFESTYLE','Island living, Mallorca'],['HOMESTYLE','Luxury villa, buy'],['COSTS','€1.4 million villa, plus about €160,000 in taxes and fees. Mortgage about €5,100 a month'],['NEXT STEPS','NIE, visa, tax, mortgage, home']]},
 {img:'MSP-06-persona-grace',name:'Grace',line:'From Ireland to the Andalusian countryside',rows:[['ROUTE','No visa needed, EU registration'],['LIFESTYLE','Interior living, Andalucía'],['HOMESTYLE','Finca, buy'],['COSTS','€350,000 finca, plus about €30,000 in taxes and fees. Living about €2,000 a month'],['NEXT STEPS','NIE, EU registration, bank, home']]},
 {img:'MSP-04-persona-sara-axel-poppy',name:'Sara & Axel',line:'Working remotely in Madrid',rows:[['ROUTE','Digital Nomad Visa, Beckham Law check'],['LIFESTYLE','City living, Madrid'],['HOMESTYLE','City and suburbs, buy'],['COSTS','€650,000 apartment, plus about €48,000 in taxes and fees. School fees about €1,000 a month'],['NEXT STEPS','NIE, visa, school place, Beckham Law, bank, home']]},
 {img:'MSP-10-persona-rick-donna',name:'Rick & Donna',line:'Golf every week, sun all year',rows:[['ROUTE','Non-Lucrative Visa'],['LIFESTYLE','Coastal living, Benahavís, Costa del Sol'],['HOMESTYLE','Golf homes, a golf-front villa'],['COSTS','€950,000 villa, plus about €80,000 in taxes and fees. Living about €4,500 a month'],['NEXT STEPS','Visa, NIE, money transfer, health insurance, buying']]},
 {img:'MSP-03-persona-paul',name:'Paul',line:'Working remotely in Madrid',rows:[['ROUTE','Digital Nomad Visa, Beckham Law check'],['LIFESTYLE','City living, Madrid'],['HOMESTYLE','City apartment, Madrid'],['COSTS','Rent about €1,500 a month. Beckham Law: 24% tax on his salary'],['NEXT STEPS','NIE, visa, Beckham Law, bank, home']]},
 {img:'MSP-11-persona-marek-ania',name:'Marek & Ania',line:'Waking up on the beach',rows:[['ROUTE','No visa needed, EU registration'],['LIFESTYLE','Coastal living, El Campello, Costa Blanca'],['HOMESTYLE','Beachfront, a sea-front apartment'],['COSTS','€750,000 apartment, mortgage about €1,950 a month. School fees about €1,500 a month'],['NEXT STEPS','NIE, school places, mortgage, buying, tax']]},
 {img:'MSP-12-persona-tom-claire',name:'Tom & Claire',line:'Rent first, then buy by the sea',rows:[['ROUTE','Non-Lucrative Visa'],['LIFESTYLE','Coastal living, Fuengirola, Costa del Sol'],['HOMESTYLE','Beachside, rent first then buy'],['COSTS','Rent €1,800 a month for a year, then €550,000 plus about €48,000 in taxes and fees'],['NEXT STEPS','Visa, NIE, renting, health cover, buying']]},
 {img:'MSP-13-persona-lars-kari',name:'Lars & Kari',line:'Winters in the sun',rows:[['ROUTE','No visa needed, EU registration'],['LIFESTYLE','Coastal living, Altea, Costa Blanca'],['HOMESTYLE','Sea and mountain views, a villa'],['COSTS','€850,000 villa, plus about €88,000 in taxes and fees. Living about €3,500 a month'],['NEXT STEPS','NIE, transfers, buying, tax, property management']]},
 {img:'MSP-14-persona-gary-siobhan',name:'Gary & Siobhan',line:'Lock up and leave',rows:[['ROUTE','No visa needed, EU registration'],['LIFESTYLE','Island living, Lanzarote'],['HOMESTYLE','Resort-style living, an apartment'],['COSTS','€480,000 apartment, mortgage about €1,500 a month. Resort fees about €250 a month'],['NEXT STEPS','NIE, mortgage, buying, holiday letting, insurance']]},
 {img:'MSP-15-persona-pieter-sanne',name:'Pieter & Sanne',line:'Space, sea and a great school',rows:[['ROUTE','No visa needed, EU registration'],['LIFESTYLE','Island living, Santa Ponsa, Mallorca'],['HOMESTYLE','Luxury villas, a family villa'],['COSTS','€2.8 million villa, plus about €350,000 in taxes and fees. School fees about €2,500 a month'],['NEXT STEPS','NIE, school places, buying, mortgage, wealth tax']]},
 {img:'MSP-16-persona-sophie',name:'Sophie',line:'Remote work by the ocean',rows:[['ROUTE','No visa needed, EU registration'],['LIFESTYLE','Island living, Las Palmas, Gran Canaria'],['HOMESTYLE','Islands, a long-term rental'],['COSTS','Rent €1,300 a month. About €2,300 a month all in'],['NEXT STEPS','NIE, renting, self-employment, health cover']]},
 {img:'MSP-17-persona-henrik-ingrid',name:'Henrik & Ingrid',line:'Five-star service, city on the doorstep',rows:[['ROUTE','No visa needed, EU registration'],['LIFESTYLE','City living, Salamanca, Madrid'],['HOMESTYLE','Branded residences, a serviced apartment'],['COSTS','€3.2 million residence, plus about €235,000 in taxes and fees. Service about €1,500 a month'],['NEXT STEPS','NIE, money transfer, buying, wealth tax, insurance']]},
 {img:'MSP-18-persona-jason',name:'Jason',line:'Big-city life on a remote salary',rows:[['ROUTE','Digital Nomad Visa, then Beckham Law'],['LIFESTYLE','City living, Ruzafa, Valencia'],['HOMESTYLE','City and suburbs, rent then buy'],['COSTS','Rent €1,600 a month, then a €350,000 apartment, mortgage about €1,310 a month'],['NEXT STEPS','Visa, Beckham Law, NIE, renting, mortgage']]},
 {img:'MSP-19-persona-kevin-laura',name:'Kevin & Laura',line:'Brand new, room to grow',rows:[['ROUTE','Digital Nomad Visa, family of three'],['LIFESTYLE','City living, Teatinos, Málaga'],['HOMESTYLE','New build homes, an off-plan apartment'],['COSTS','€520,000 new build, plus about €67,000 in VAT and fees. Mortgage about €1,710 a month'],['NEXT STEPS','Visa, NIE, mortgage, buying off-plan, nursery']]},
 {img:'MSP-20-persona-ryan-megan',name:'Ryan & Megan',line:'Olive trees, horses, quiet',rows:[['ROUTE','Non-Lucrative Visa'],['LIFESTYLE','Interior living, Serranía de Ronda'],['HOMESTYLE','Fincas and countryside, a finca with land'],['COSTS','€700,000 finca, plus about €60,000 in taxes and fees. Living about €3,000 a month'],['NEXT STEPS','Visa, NIE, buying, land checks, insurance']]},
 {img:'MSP-21-persona-alistair-fiona',name:'Alistair & Fiona',line:'Buy a ruin, build the dream',rows:[['ROUTE','Non-Lucrative Visa'],['LIFESTYLE','Interior living, Cómpeta, Axarquía'],['HOMESTYLE','Land and rebuilds, a plot with a ruin'],['COSTS','€220,000 plot, then about €600,000 to build, plus about €24,000 building licence tax'],['NEXT STEPS','Visa, NIE, planning checks, self-build mortgage']]}
];

function jasmine(key){
  const qs=JAS[key]; if(!qs) return '';
  return `<div class="jas"><span class="jas-l">Ask Jasmine</span>${qs.map((q,i)=>`<button type="button" class="jas-q" data-jas="${key}:${i}">${q}</button>`).join('')}${jasOpen&&jasOpen.startsWith(key+':')?`<div class="jas-panel" role="status"><b>Jasmine</b><span>Jasmine will answer questions like this very soon. For now, read the guides linked in your plan or book a call with us.</span></div>`:''}</div>`;
}
function navRow(ok,label){ return `<div class="nav2"><button type="button" class="linkbtn" data-a="back">Back</button><button type="button" class="btn" data-a="next" ${ok?'':'disabled'}>${label||'Next'}</button></div>${jasmine(STEPS[s.step])}`; }
const SCR = {
 cover(){
  const e=entryInfo();
  const LOGO=`<img class="mlogo" src="${A}SAN-logo-white.png" alt="Sandtons">`;
  if(e.title){
    const first=(e.line||'').split('. ')[0].replace(/\.$/,'')+'.';
    return `<div class="screen pop2">${LOGO}<div class="eyebrow">MY SPAIN PLAN</div><h1>${esc(e.title)}</h1><p class="pl">${esc(first)}</p><p class="go">Let's get started from this page.</p><div class="pchips"><span class="lbl">Started with:</span>${e.chips.map(c=>`<span>${esc(c)}</span>`).join('')}</div><div class="row"><button type="button" class="btn" data-a="next">Continue my plan</button><span class="free">No account needed.</span></div></div>`;
  }
  const base=`<div class="screen hero">${LOGO}<div class="eyebrow">MY SPAIN PLAN</div><h1>Spain Made Simple.</h1><ul><li><span>Coastal living or island life? <b>Choose your lifestyle.</b></span></li><li><span>A city apartment or a beachside villa? <b>Find your homestyle.</b></span></li><li><span>Get the right visa route, <b>and see if you qualify for Beckham Law's low tax rate.</b></span></li></ul><div class="row"><button type="button" class="btn" data-a="next">Build My Spain Plan</button><span class="free">No account needed.</span></div></div>`;
  const pz=PERSONAS[pIdx];
  const card=`<div class="pcard" id="pcard"><div class="pc-head" style="background-image:url(${A}${pz.img}.jpg?v=84);${pz.pos?'background-position:'+pz.pos:''}"><span class="eyebrow">EXAMPLE SPAIN PLAN</span><div><div class="pc-name">${esc(pz.name)}</div><div class="pc-line">${esc(pz.line)}</div></div></div><table class="pc-rows">${pz.rows.map(r=>`<tr><td>${r[0]}</td><td>${esc(r[1])}</td></tr>`).join('')}</table><div class="pc-nav"><div class="pc-dots">${PERSONAS.map((q,k)=>`<button type="button" data-p="${k}" aria-label="Show ${esc(q.name)}" class="${k===pIdx?'on':''}"></button>`).join('')}</div><div class="pc-arrows"><button type="button" data-p="${Math.max(0,pIdx-1)}" aria-label="Previous example" ${pIdx===0?'disabled':''}>&#8249;</button><button type="button" data-p="${Math.min(PERSONAS.length-1,pIdx+1)}" aria-label="Next example" class="dk" ${pIdx===PERSONAS.length-1?'disabled':''}>&#8250;</button></div></div></div>`;
  return `<div class="cover-wrap">${base}${card}</div>`;
 },

 from(){ return `<div class="screen q">${head(1,'Where are you moving from?','Where you live now. It sets the guidance you see.')}<div class="opts short">${opt('from','us','United States')}${opt('from','uk','United Kingdom')}${opt('from','eu','EU country','Including EEA and Switzerland')}${opt('from','other','Somewhere else','Canada, Australia and others')}</div>${s.from?`<h2 class="g-h2">Which passport will you move on?</h2><p class="lead" style="margin:-6px 0 12px;color:var(--grey);font-size:14px">Your passport, not where you live, decides whether you need a visa.</p><div class="opts short">${opt('pass','us','US passport')}${opt('pass','uk','UK passport')}${opt('pass','eu','EU passport','Including EEA and Swiss')}${opt('pass','other','Another passport')}</div>`:''}${navRow(!!s.from&&!!pass())}</div>`; },
 when(){ return `<div class="screen q">${head(2,'When do you want to move?')}<div class="opts short">${opt('when','6m','Within 6 months')}${opt('when','12m','6 to 12 months')}${opt('when','24m','1 to 2 years')}${opt('when','exploring','Just exploring','That is fine, you will still get a plan')}</div>${navRow(!!s.when)}</div>`; },
 who(){
  const k = s.who==='family' ? `<div class="inline-ctl"><label for="msp-kids">How many children?</label><select id="msp-kids">${[1,2,3,4].map(n=>`<option value="${n}" ${s.kids===n?'selected':''}>${n===4?'4 or more':n}</option>`).join('')}</select></div>`:'';
  return `<div class="screen q">${head(3,'Who is moving?')}<div class="opts short">${opt('who','solo','Just me')}${opt('who','couple','A couple')}${opt('who','family','Family with children')}</div>${k}${navRow(!!s.who)}</div>`; },
 live(){
  return `<div class="screen q">${head(4,'How will you live in Spain?')}<div class="opts">${opt('live','remote','Working remotely','For clients or an employer outside Spain')}${opt('live','employed','Employed in Spain','A job with a Spanish employer')}${opt('live','business','Running my own business')}${opt('live','retired','Retired or living on my income','Pension, savings or investments')}${opt('live','unsure','Not decided yet','',false,'unsure')}</div>${navRow(!!s.live)}</div>`; },
 money(){
  const needIncome=['remote','retired','business'].includes(s.live)&&nonEU(), needTax=['remote','employed','business'].includes(s.live);
  const inc = needIncome?`<div class="sub"><h3>${s.live==='retired'?'Your household\'s monthly income, or savings equivalent':'Your household\'s gross monthly income'}</h3><p>${s.live==='retired'?'The visa looks at financial means, so pension, investment income and savings all count.':'Visas set a minimum. We use this only to show the indicative requirement.'}</p><div class="opts">${INCOME.map(i=>opt('income',i[0],i[1])).join('')}</div></div>`:'';
  const tx = needTax?`<div class="sub"><h3>Have you been tax resident in Spain in the last five years?</h3><p>This decides Beckham Law's low tax rate.</p><div class="opts short">${opt('taxres','no','No')}${opt('taxres','yes','Yes')}${opt('taxres','unsure','Not sure','',false,'unsure')}</div></div>`:'';
  return `<div class="screen q">${head(4,'A little more about your income')}${inc}${tx}${navRow((!needIncome||!!s.income)&&(!needTax||!!s.taxres))}</div>`; },
 life(){
  const e=entryInfo();
  return `<div class="screen q">${head(5,'Which lifestyle suits you?', e.pin?'We started this from the page you were on. Change it if you like.':'Pick one or two. A city can have beach life too.')}<div class="opts">${Object.entries(L1).map(([k,v])=>opt('life',k,v.name,v.sub,true,'photo pic',`<i class="ph" style="background-image:url(${LIMG[k]})"></i>`)).join('')}${opt('life','unsure','Not sure yet','Help me choose',true,'unsure')}</div>${navRow(s.life.length>0)}</div>`; },
 home(){
  const want=lifeChosen();
  const list = HOMES.map(h=>{ const sug=want.some(l=>h.fit.includes(l)); return opt('homes',h.id,h.n,'',true,'photo pic',`<i class="ph" style="${HIMG[h.id]?`background-image:url(${HIMG[h.id]})`:''}"></i>`+(sug?'<span class="tag">SUITS YOUR LIFESTYLE</span>':'')); }).join('');
  return `<div class="screen q">${head(6,'What kind of home?','Pick up to three. Each one is a homestyle page on Sandtons.')}<div class="opts homes">${list}${opt('homes','unsure','Help me choose','',true,'unsure')}</div>${navRow(s.homes.length>0)}</div>`; },
 budget(){
  const bands = s.tenure==='rent'?BUDGET.rent:s.tenure==='buy'?BUDGET.buy:null;
  const bud = bands?`<div class="sub"><h3>${s.tenure==='rent'?'Monthly rent budget':'Purchase budget'}</h3><div class="opts">${bands.map(b=>opt('budget',b[0],b[1])).join('')}${opt('budget','unsure','Not sure yet','',false,'unsure')}</div>${s.tenure==='buy'?`<label class="check" for="msp-mort"><input type="checkbox" id="msp-mort" ${s.mortgage?'checked':''}> I would like a Spanish mortgage</label>`:''}</div>`:'';
  return `<div class="screen q">${head(6,'Buy or rent first?')}<div class="opts short">${opt('tenure','buy','Buy')}${opt('tenure','rent','Rent first')}${opt('tenure','unsure','Not sure','',false,'unsure')}</div>${bud}${navRow(!!s.tenure)}</div>`; },
 help(){ return `<div class="screen q">${head(7,'What would you like help with?','Pick any. Each one becomes a step in your plan, with a call you can book.')}<div class="opts short">${HELP.map(x=>opt('help',x[0],x[1],'',true)).join('')}${opt('help','unsure','Help me work this out','',true,'unsure')}</div>${navRow(s.help.length>0)}</div>`; },
 details(){ return `<div class="screen q"><div class="eyebrow">ALL DONE</div><h2>Where shall we send your Spain Plan?</h2><p class="help" style="margin:0">You will see it on the next screen, and a copy arrives in your inbox. You can reply to it with any questions.</p><form class="form" id="msp-dform" novalidate><label class="field" for="msp-first">First name<input id="msp-first" autocomplete="given-name" value="${esc(s.first)}"></label><label class="field" for="msp-email">Email<input id="msp-email" type="email" autocomplete="email" value="${esc(s.email)}"></label><label class="check" for="msp-upd"><input type="checkbox" id="msp-upd" ${s.updates?'checked':''}> I would also like Sandtons' Spain updates and practical guidance. Optional, and I can unsubscribe at any time.</label>${s.err?`<div class="err" role="alert">${s.err}</div>`:''}<input type="text" id="msp-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0"><button type="submit" class="btn">Send My Spain Plan</button><p class="small" style="margin:0">We use your email to send your plan. See our <a href="${CFG.privacy||'/privacy-policy/'}" target="_blank" rel="noopener">Privacy Policy</a>.</p></form><div class="nav2"><button type="button" class="linkbtn" data-a="back">Back</button><span></span></div></div>`; },
 result(){
  const e=entryInfo(), rt=route(), areas=matchAreas(), top=areas.slice(0,3), c=costs(top[0]), st=steps(rt), want=lifeChosen();
  const summary=[ (s.from==='eu'?'You are moving from the EU':s.from==='other'?'You are moving to Spain':'You are moving from the '+(s.from==='us'?'US':'UK'))+(s.pass&&s.pass!==s.from?', on '+({us:'a US',uk:'a UK',eu:'an EU',other:'another'}[s.pass])+' passport':''),
    {'6m':'within six months','12m':'within a year','24m':'in the next two years','exploring':'and still exploring'}[s.when],
    {remote:'working remotely',employed:'to a job in Spain',business:'running your own business',retired:'living on your own income',unsure:'with your plans still open'}[s.live]].join(', ');
  const lifeTxt = want.length?`, drawn to ${want.map(l=>L1[l].name.toLowerCase()).join(' and ')}`:'';
  const areaCard = a => {
    const towns=townsOf(a.id).slice(0,4);
    const tl = towns.map(t=>{ const here=e.pin===t.id || kidsOf(t.id).some(k=>k.id===e.pin); const k5=kidsOf(t.id).filter(k=>k.id===e.pin);
      return `<a href="${S+t.u}" target="_blank" rel="noopener" class="${here?'here':''}">${t.n}${here?' · you started here':''}</a>${k5.map(k=>`<a class="sub5" href="${S+k.u}" target="_blank" rel="noopener">${k.n}</a>`).join('')}`; }).join('');
    return `<div class="area ${e.pinArea===a.id?'pinned':''}"><a href="${S+a.u}" target="_blank" rel="noopener">${a.n}</a><span class="small">${a.r}</span><div class="why">${a.why.map(w=>`<span class="${w.pin?'pin':''}">${w.t}</span>`).join('')}</div>${towns.length?`<div class="towns"><span class="lbl">TOWNS TO LOOK AT</span>${tl}</div>`:''}</div>`;
  };
  const fmsBlock = s.fms && (s.fms.places||[]).length ? `<div class="fmsl"><div class="k">YOUR SHORTLIST FROM FIND MY SPAIN</div><div class="areas">${s.fms.places.map(p=>`<div class="area"><a href="${esc(p.url||'#')}" target="_blank" rel="noopener">${esc(p.n)}</a><div class="why"><span class="fv ${p.cls}">${esc(p.v)}</span>${(p.check||[]).length?`<span>Still to verify: ${esc(p.check.join(', ').toLowerCase())}</span>`:''}</div></div>`).join('')}</div></div>` : '';
  const lifeBlock = fmsBlock + (top.length
   ? `${want.length?`<div class="lbanner" style="background-image:url(${LIMG[want[0]]})"></div>`:''}<h3>${want.length?want.map(l=>L1[l].name).join(' and '):'Places that fit'}</h3><p>${s.fms&&(s.fms.places||[]).length?'More areas that fit your whole plan, with towns to explore in each.':'Three areas that fit what you told us, with towns to explore in each.'}</p><div class="areas">${top.map(areaCard).join('')}</div><div class="links">${want.map(l=>`<a href="${S+L1[l].url}" target="_blank" rel="noopener">All ${L1[l].name.toLowerCase()}</a>`).join('')}</div>`
   : `<h3>Find the life you want</h3><p>Compare coast, city, island and interior, and see which feels like home.</p><div class="links">${Object.values(L1).map(v=>`<a href="${S+v.url}" target="_blank" rel="noopener">${v.name}</a>`).join('')}</div>`);
  const answer = answerInfo(e,areas,want);
  const homeSel=s.homes.filter(h=>h!=='unsure').map(h=>HOMES.find(x=>x.id===h));
  const homeBlock = homeSel.length
   ? `<div class="htiles">${homeSel.map(h=>`<div class="ht" style="${HIMG[h.id]?`background-image:url(${HIMG[h.id]})`:''}"><span>${h.n}</span></div>`).join('')}</div><h3>${homeSel.map(h=>h.n).join(', ')}</h3><p>${s.tenure==='rent'?'Rent first, then buy once you know the area.':s.tenure==='buy'?'Buying from the start'+(s.mortgage?', with a Spanish mortgage.':'.'):'Renting or buying is still open.'}</p><div class="links">${homeSel.map(h=>`<a href="${S+h.u}" target="_blank" rel="noopener">${h.n}</a>`).join('')}${s.tenure==='rent'?`<a href="${svcUrl('rental')}" target="_blank" rel="noopener">Renting Property</a>`:''}${s.tenure==='buy'?`<a href="${svcUrl('buying')}" target="_blank" rel="noopener">Buying Property</a>`:''}</div>`
   : `<h3>Find your homestyle</h3><p>From a city apartment to a beachside villa, see the ways to live in Spain.</p><div class="links"><a href="${S}/property/" target="_blank" rel="noopener">Property in Spain</a></div>`;
  return `<div class="screen">
  <div class="res-hero"><img class="mlogo" src="${A}SAN-logo-white.png" alt="Sandtons"><div class="eyebrow">MY SPAIN PLAN</div><h1>${s.first.trim()?`Your Spain Plan, ${esc(s.first.trim())}.`:"Your Spain Plan."}</h1><p>${summary}${lifeTxt}.</p><p class="go">Here is your starting plan.</p><p class="fine">A starting plan based on your answers, not confirmed eligibility or professional advice.</p></div>
  ${s.sent==='ok'?`<div class="notice">Your plan is on its way to ${esc(s.email)}. Check your inbox in a minute.</div>`:s.sent==='fail'?`<div class="notice">We could not send the email just now. Your plan is below. Reply to hello@sandtons.com and we will send you a copy.</div>`:''}
  <div class="res-body">${answer?`<div class="answer"><div class="k">YOUR QUESTION</div><h3>${esc(answer.q)}</h3><div class="status"><span class="dot ${answer.cls}"></span><span>${answer.v}</span></div><div class="links">${answer.link}</div></div>`:''}<div class="blocks">
    <div class="blk"><div class="k">YOUR ROUTE</div><h3>${rt.title}</h3><p>${rt.line}</p>${rt.checks.map(x=>`<div class="status"><span class="dot ${x.cls}"></span><span>${x.text}</span></div>`).join('')}<div class="links">${rt.links.map(k=>`<a href="${svcUrl(k)}" target="_blank" rel="noopener">${SVC[k].n}</a>`).join('')}</div></div>
    <div class="blk"><div class="k">YOUR COSTS</div><div class="cost">${eur(c.low)} to ${eur(c.high)} a month</div><table class="cl">${c.lines.map(l=>`<tr><td>${l[0]}</td><td>${eur(l[1][0])} to ${eur(l[1][1])}</td></tr>`).join('')}</table>${c.buying?`<div class="status"><span class="dot na"></span><span>${c.buying}</span></div>`:''}${s.mortgage?`<p class="small" style="margin:0">Mortgage payments are not included. See them in the mortgage calculator.</p>`:''}<div class="colp"><img class="colp-c" src="${COVERS.cost}" alt=""><div class="colp-t"><h4>Compare the Cost of Living in Spain</h4><p>Your month now against Spain, line by line: rent or buying costs, school fees, health cover and your weekly food shop, from your city to the town you choose.</p>${toolFor('cost')?`<button type="button" class="btn colp-b" data-tool="cost" data-mode="popup">Compare My Costs</button>`:`<a class="btn colp-b" href="${svcUrl('cost')}" target="_blank" rel="noopener">Compare My Costs</a>`}<a class="colp-l" href="${svcUrl('cost')}" target="_blank" rel="noopener">Visit the Cost of Living page</a></div></div></div>
    <div class="blk wide"><div class="k">YOUR LIFESTYLE</div>${lifeBlock}</div>
    <div class="blk wide"><div class="k">YOUR HOMESTYLE</div>${homeBlock}</div>
  </div>
  <div><h2 style="margin:0 0 6px;font-size:30px;color:var(--brown)">Your next steps.</h2><p class="small" style="margin:0 0 14px">Each step has its page, its guide to read now, and a call you can book. Book a call and we email you the guide too.</p>${s.help.includes('unsure')?`<p class="notice" style="margin:0 0 12px">Not sure where to start? A planning call puts these steps in the right order.</p>`:''}
  <ol class="steps">${st.map((x,i)=>`<li class="${e.svc&&(x.k===e.svc||(e.svc==='tax'&&x.k==='beckham'))?'from':''}"><span class="n">${String(i+1).padStart(2,'0')}</span><b>${x.t}</b><a href="${svcUrl(x.k)}" target="_blank" rel="noopener">${SVC[x.k].n} page</a>${toolFor(x.k)?`<div class="bookw"><button type="button" class="book" data-tool="${toolFor(x.k)}" data-mode="popup">${esc(window.SandtonsTools.services[x.k].button)}</button><a class="callk" href="${bookUrl(x.k)}" target="_blank" rel="noopener">Or book a call on this</a></div>`:`<a class="book" href="${bookUrl(x.k)}" target="_blank" rel="noopener">Book a call on this</a>`}${SVC[x.k].g?`<a class="guide" href="${guideUrl(x.k)}" target="_blank" rel="noopener">${COVERS[x.k]?`<img class="cover" src="${COVERS[x.k]}" alt="">`:`<span class="cover ph">GUIDE<br>COVER</span>`}<span>Read: <b>${SVC[x.k].g}</b></span></a>`:''}</li>`).join('')}</ol></div>
  ${jasmine('result')}
  <div class="st-hubb"><div><span class="k">MY HUB</span><b>Your whole move in one place</b><p>${window.SANDTONS_HUB_LIVE ? 'Your plan, your next actions and your Sandtons contact, together in My Hub.' : 'My Hub is opening by invitation: your plan, your next actions and your Sandtons contact in one place.'}</p></div><a class="btn" href="${window.SANDTONS_HUB_URL || 'https://sandtons.com/my-hub/'}" target="_blank" rel="noopener">${window.SANDTONS_HUB_LIVE ? 'Go to My Hub' : 'Request Early Access to My Hub'}</a></div>
  <div class="cta"><div><h3>Turn your plan into a move.</h3><p>A planning call to go through your whole plan. You leave with clear next steps and a fixed quote.</p></div><div class="row"><a class="btn" href="${CFG.callUrl||'https://scheduler.zoom.us/sandtons/spain-made-simple'}" target="_blank" rel="noopener">Book your call</a><a class="btn ghost-light" href="${S}/media" target="_blank" rel="noopener">See all guides</a></div></div>
  </div></div>`;
 }
};

function insp(){}
/* when a step's service has a tool built (Sandtons Tools), its card opens that tool; the call stays as a link */
/* tools can load after the plan: when one arrives, redraw a result on screen so its card can open it */
window.addEventListener('sandtons:tool',()=>{ if(typeof tool!=='undefined'&&STEPS[s.step]==='result') render(); });
const toolFor=k=>{ const T=window.SandtonsTools; const v=T&&T.services&&T.services[k]; return v&&v.tool&&T.tools[v.tool]?v.tool:''; };
const inline=document.getElementById('my-spain-plan-tool');
const toolHolder=inline||(()=>{ const d=document.createElement('div'); d.className='msp-scope msp-holder'; d.hidden=true; document.body.appendChild(d); return d; })();
const tool=document.createElement('main'); tool.className='tool'; tool.id='msp-tool'; tool.setAttribute('aria-live','polite'); toolHolder.appendChild(tool);
function render(){ tool.innerHTML=SCR[STEPS[s.step]](); insp(); }
const needMoney=()=>(['remote','retired','business'].includes(s.live)&&nonEU())||['remote','employed','business'].includes(s.live);
function go(d){ s.err=''; s.step=Math.max(0,Math.min(STEPS.length-1,s.step+d)); if(STEPS[s.step]==='money'&&!needMoney()) s.step+=d; render(); tool.scrollIntoView({block:'start'}); }
tool.addEventListener('click',ev=>{
  const b=ev.target.closest('button'); if(!b) return;
  if(b.dataset.a==='next'&&!b.disabled) return go(1);
  if(b.dataset.a==='back') return go(-1);
  if(b.dataset.p!==undefined){ pIdx=+b.dataset.p; return render(); }
  if(b.dataset.jas){ jasOpen = jasOpen===b.dataset.jas?null:b.dataset.jas; return render(); }
  const f=b.dataset.f, v=b.dataset.v; if(!f) return;
  if(b.dataset.m){
    let arr=s[f];
    if(v==='unsure') arr=arr.includes('unsure')?[]:['unsure'];
    else { arr=arr.filter(x=>x!=='unsure'); if(arr.includes(v)) arr=arr.filter(x=>x!==v); else { const max=f==='homes'?3:f==='life'?2:99; if(arr.length>=max) arr=arr.slice(1); arr=arr.concat(v); } }
    s[f]=arr;
  } else {
    s[f]=v;
    if(f==='tenure'){ s.budget=null; if(v!=='buy') s.mortgage=false; }
    if(f==='live'){ if(!['remote','retired','business'].includes(v)) s.income=null; if(!['remote','employed','business'].includes(v)) s.taxres=null; }
    if(f==='from'&&!s.passSet) s.pass=v;
    if(f==='pass') s.passSet=true;
    if((f==='from'||f==='pass')&&pass()==='eu') s.income=null;
  }
  render();
});
tool.addEventListener('change',ev=>{ const t=ev.target; if(t.id==='msp-kids'){ s.kids=parseInt(t.value,10); insp(); } if(t.id==='msp-mort'){ s.mortgage=t.checked; insp(); } if(t.id==='msp-upd') s.updates=t.checked; });
tool.addEventListener('input',ev=>{ if(ev.target.id==='msp-first') s.first=ev.target.value; if(ev.target.id==='msp-email') s.email=ev.target.value; });
/* ============ PRODUCTION: sending the plan ============ */
const COLOUR = {good:'#2E7D4F', warn:'#B26A00', bad:'#A3361F', na:'#B8A79B'};
function linkParts(html){ const m=/href="([^"]+)"[^>]*>([^<]+)</.exec(html||''); return m?{url:m[1],text:m[2]}:{url:'',text:''}; }
function planCode(){
  const keep={fms:s.fms,from:s.from,pass:s.pass,passSet:s.passSet,when:s.when,who:s.who,kids:s.kids,live:s.live,income:s.income,taxres:s.taxres,life:s.life,homes:s.homes,tenure:s.tenure,budget:s.budget,mortgage:s.mortgage,help:s.help};
  try{ return btoa(unescape(encodeURIComponent(JSON.stringify({e:entry,a:keep})))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }catch(err){ return ''; }
}
function readPlanCode(code){
  try{ const j=JSON.parse(decodeURIComponent(escape(atob(code.replace(/-/g,'+').replace(/_/g,'/'))))); return j&&j.a?j:null; }catch(err){ return null; }
}
function planParams(){
  const e=entryInfo(), rt=route(), areas=matchAreas(), top=areas.slice(0,3), c=costs(top[0]), st=steps(rt), want=lifeChosen();
  const summary=[ (s.from==='eu'?'You are moving from the EU':s.from==='other'?'You are moving to Spain':'You are moving from the '+(s.from==='us'?'US':'UK'))+(s.pass&&s.pass!==s.from?', on '+({us:'a US',uk:'a UK',eu:'an EU',other:'another'}[s.pass])+' passport':''),
    {'6m':'within six months','12m':'within a year','24m':'in the next two years','exploring':'and still exploring'}[s.when],
    {remote:'working remotely',employed:'to a job in Spain',business:'running your own business',retired:'living on your own income',unsure:'with your plans still open'}[s.live]].join(', ')
    + (want.length?`, drawn to ${want.map(l=>L1[l].name.toLowerCase()).join(' and ')}`:'') + '.';
  const ans=answerInfo(e,areas,want), al=ans?linkParts(ans.link):null;
  const homeSel=s.homes.filter(h=>h!=='unsure').map(h=>HOMES.find(x=>x.id===h)).filter(Boolean);
  return {
    first_name:s.first.trim(), summary, plan_url:(CFG.page||S+'/my-spain-plan/')+'?msp='+planCode(),
    answer_q:ans?ans.q:'', answer_text:ans?ans.v:'', answer_link_text:al?al.text:'', answer_link_url:al?al.url:'',
    route_title:rt.title, route_line:rt.line,
    route_checks:rt.checks.map(x=>({colour:COLOUR[x.cls]||COLOUR.na, text:x.text})),
    route_links:rt.links.map(k=>({text:SVC[k].n, url:svcUrl(k)})),
    cost_total:`${eur(c.low)} to ${eur(c.high)}`,
    cost_lines:c.lines.map(l=>({label:l[0], range:`${eur(l[1][0])} to ${eur(l[1][1])}`})),
    cost_buying:c.buying||'', cost_link:svcUrl('cost'),
    life_image:want.length?`MSP-L-${want[0]}.jpg`:'', life_title:want.length?want.map(l=>L1[l].name).join(' and '):'Places that fit',
    areas:top.map((a,i)=>({number:String(i+1), pinned:e.pinArea===a.id, name:a.n, region:a.r, url:S+a.u, why:a.why.map(w=>w.t).join(' · '),
      towns:townsOf(a.id).slice(0,4).map(t=>({name:t.n, url:S+t.u}))})),
    homes:homeSel.map(h=>({name:h.n, image:HIMG[h.id]?`MSP-H-${h.id}.jpg`:'', url:S+h.u})), home_width:'170',
    tenure_line:s.tenure==='rent'?'Rent first, then buy once you know the area.':s.tenure==='buy'?'Buying from the start'+(s.mortgage?', with a Spanish mortgage.':'.'):'Renting or buying is still open.',
    steps:st.map((x,i)=>({number:String(i+1).padStart(2,'0'), title:x.t, page_name:SVC[x.k].n, page_url:svcUrl(x.k), guide:SVC[x.k].g||'',
      guide_url:SVC[x.k].g?guideUrl(x.k):'', cover:COVERS[x.k]?`MSP-guide-${x.k}.jpg`:'', book_url:bookUrl(x.k)})),
    book_main_url:CFG.callUrl||'https://scheduler.zoom.us/sandtons/spain-made-simple'
  };
}
function contactFields(){
  const t={}; tags().forEach(x=>{ const i=x.indexOf('='), k=x.slice(0,i), v=x.slice(i+1); t[k]=t[k]?t[k]+','+v:v; });
  const sc=score();
  return {start:t.start||'', from:t.from||'', when:t.when||'', who:t.who||'', live:t.live||'', income:t.income||'', taxres:t.taxres||'',
    life:t.life||'', home:t.home||'', tenure:t.tenure||'', budget:t.budget||'', mortgage:t.mortgage||'', help:t.help||'',
    route:route().title, score:String(sc.pts), band:sc.band[1]};
}
async function sendPlan(){
  const hp=document.getElementById('msp-hp');
  const body={first:s.first.trim(), email:s.email.trim(), updates:!!s.updates, hp:hp?hp.value:'', t:Date.now()-openedAt,
    fields:contactFields(), params:planParams()};
  try{
    const r=await fetch(CFG.rest+'submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'same-origin'});
    const j=await r.json().catch(()=>({}));
    return r.ok&&j.ok;
  }catch(err){ return false; }
}
tool.addEventListener('submit',async ev=>{
  ev.preventDefault();
  s.first=document.getElementById('msp-first').value.trim(); s.email=document.getElementById('msp-email').value.trim(); s.updates=document.getElementById('msp-upd').checked;
  if(!s.first){ s.err='Please add your first name.'; return render(); }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.email)){ s.err='Please check your email address, for example name@example.com.'; return render(); }
  const btn=tool.querySelector('#msp-dform button[type="submit"]'); if(btn){ btn.disabled=true; btn.textContent='Sending your plan...'; }
  s.sent = await sendPlan() ? 'ok' : 'fail';
  go(1);
});

/* ============ PRODUCTION: placing the tool on the site ============ */
const mk=html=>{ const d=document.createElement('div'); d.innerHTML=html.trim(); return d.firstElementChild; };
const modalWrap=mk(`<div class="msp-scope msp-modal-wrap"><div class="modal" id="msp-modal" hidden><div class="modal-box" role="dialog" aria-modal="true" aria-label="My Spain Plan"><button type="button" class="modal-x" id="msp-close" aria-label="Close">&#215;</button><div id="msp-slot"></div></div></div></div>`);
const hbarWrap=mk(`<div class="msp-scope"><div class="hbar" id="msp-hbar" hidden role="region" aria-label="My Spain Plan"><p id="msp-hbar-txt"></p><button type="button" class="btn" id="msp-hbar-go">Build My Spain Plan</button><button type="button" class="hbar-x" id="msp-hbar-x" aria-label="Close">&times;</button></div></div>`);
document.body.appendChild(modalWrap); document.body.appendChild(hbarWrap);
const modal=document.getElementById('msp-modal'), slot=document.getElementById('msp-slot'), hbar=document.getElementById('msp-hbar');
const home=inline || toolHolder;
let openedAt=Date.now();
const SKEY='msp_state_v1';
function save(){ try{ sessionStorage.setItem(SKEY, JSON.stringify({s:Object.assign({},s,{err:''}), entry})); }catch(err){} }
function restore(){ try{ const j=JSON.parse(sessionStorage.getItem(SKEY)||'null'); if(j&&j.s&&typeof j.s.step==='number'){ s=j.s; entry=j.entry||entry; return true; } }catch(err){} return false; }
function popPhoto(){
  const og=document.querySelector('meta[property="og:image"]'); if(!og) return;
  const el=tool.querySelector('.pop2'); if(el) el.style.backgroundImage=`url("${og.content.replace(/"/g,'')}")`;
}
const _render=render; render=function(){ _render(); save(); popPhoto(); };
function sameEntry(a,b){ return a&&b&&a.type===b.type&&a.id===b.id; }
function fmsHandoff(){ try{ return window.SandtonsFmsHandoff || JSON.parse(sessionStorage.getItem('sandtons_fms_handoff')||'null'); }catch(err){ return window.SandtonsFmsHandoff||null; } }
/* carry a Find My Spain shortlist into the plan: the same answers, editable, and the places themselves */
function applyFms(){
  const f=fmsHandoff(); if(!f) return;
  if(f.from){ s.from=f.from; s.pass=f.from; }
  if(f.who) s.who=({solo:'solo',couple:'couple',family:'family',group:'couple'})[f.who]||null;
  s.life=(f.life||[]).filter(l=>L1[l]).slice(0,2);
  s.homes=(f.homes||[]).filter(h=>HOMES.some(x=>x.id===h)).slice(0,3);
  if(f.tenure) s.tenure=f.tenure;
  const band = s.tenure==='rent' ? f.rentBand : s.tenure==='buy' ? f.buyBand : null;
  if(band && (BUDGET.rent.concat(BUDGET.buy)).some(b=>b[0]===band)) s.budget=band;
  s.fms={places:f.places||[], keys:Object.keys(f).filter(k=>f[k]&&(!Array.isArray(f[k])||f[k].length))};
  s.step=STEPS.indexOf('from');
}
function openTool(newEntry){
  hbar.hidden=true; hbarEnd();
  const atStart=!s||s.step===0, done=STEPS[s.step]==='result';
  if(newEntry && newEntry.type==='fms'){ entry=newEntry; fresh(); applyFms(); }
  else if(newEntry && (atStart || (done && !sameEntry(newEntry,entry)))){ entry=newEntry; fresh(); }
  openedAt=Date.now();
  slot.appendChild(tool); modal.hidden=false; document.documentElement.classList.add('msp-open-lock');
  render(); document.getElementById('msp-close').focus();
}
function closeTool(){
  modal.hidden=true; document.documentElement.classList.remove('msp-open-lock');
  home.appendChild(tool);
  if(inline){ entry=pageEntry.type==='header'?entry:pageEntry; render(); }
}
document.getElementById('msp-close').addEventListener('click',closeTool);
modal.addEventListener('click',ev=>{ if(ev.target===modal) closeTool(); });
document.addEventListener('keydown',ev=>{ if(ev.key==='Escape' && !modal.hidden) closeTool(); });

/* Every "Build My Spain Plan" link on the site: class msp-open, or any link to /my-spain-plan/ */
function isPlanLink(a){
  if(a.classList.contains('msp-open')) return true;
  try{ const u=new URL(a.getAttribute('href')||'',location.href); return u.host===location.host && normPath(u.pathname)==='/my-spain-plan/' && !u.hash; }catch(err){ return false; }
}
document.addEventListener('click',ev=>{
  const a=ev.target.closest('a,button'); if(!a || a.closest('.msp-scope .tool')) return;
  if(!(a.classList.contains('msp-open') || (a.tagName==='A' && isPlanLink(a)))) return;
  ev.preventDefault();
  const t=a.dataset.mspType, id=a.dataset.mspId;
  if(a.closest('[data-tool="fms"]') && fmsHandoff()) return openTool({type:'fms',id:null});
  openTool(t?{type:t,id:id||null}:pageEntry);
});

/* In-page blocks: [msp_block] on location, service and homestyle pages */
document.querySelectorAll('.msp-block').forEach(b=>{
  const be=b.dataset.mspType?{type:b.dataset.mspType,id:b.dataset.mspId||null}:pageEntry;
  if(be.type==='header'){ b.remove(); return; }
  const keep=entry; entry=be; const e=entryInfo(); entry=keep;
  const p = be.type==='svc' ? e.line : 'Answer seven quick questions. See your visa route, your monthly costs and the areas that fit, with a copy by email.';
  b.innerHTML=`<div class="eyebrow">MY SPAIN PLAN</div><h2>${esc(e.title)}</h2><p>${esc(p)}</p><div class="chips"><span class="chips-l">Starts with:</span>${e.chips.map(c=>`<span class="chip">${esc(c)}</span>`).join('')}</div><button type="button" class="btn msp-open" data-msp-type="${be.type}" data-msp-id="${be.id||''}">Build My Spain Plan</button>`;
});

/* Halfway bar: once per visit, on location, service and homestyle pages, never on the plan page */
let hbarDone=false;
try{ hbarDone=sessionStorage.getItem('msp_hbar')==='1'; }catch(err){}
function hbarEnd(){ hbarDone=true; hbar.hidden=true; try{ sessionStorage.setItem('msp_hbar','1'); }catch(err){} }
function hbarCheck(){
  if(hbarDone || inline || !modal.hidden || !['loc','svc','home'].includes(pageEntry.type)){ hbar.hidden=true; return; }
  const max=document.documentElement.scrollHeight-window.innerHeight;
  if(max>0 && window.scrollY/max>=0.5){
    const keep=entry; entry=pageEntry; const e=entryInfo(); entry=keep;
    const t=e.pin?(placeById(e.pin)||{}).n:(e.l2||(e.l1?L1[e.l1].name.toLowerCase():'')||'');
    document.getElementById('msp-hbar-txt').innerHTML=(t?`Thinking about ${esc(t)}? `:'Thinking about moving to Spain? ')+'<b>Build your plan in two minutes.</b>';
    hbar.hidden=false;
  }
}
window.addEventListener('scroll',hbarCheck,{passive:true});
document.getElementById('msp-hbar-x').addEventListener('click',hbarEnd);
document.getElementById('msp-hbar-go').addEventListener('click',()=>{ hbarEnd(); openTool(pageEntry); });

/* Start */
const qs=new URLSearchParams(location.search), code=qs.get('msp'), shared=code?readPlanCode(code):null;
if(shared && inline){
  entry=shared.e||pageEntry; fresh(); Object.assign(s,shared.a); s.step=STEPS.indexOf('result'); s.sent='link';
}else if(!restore()){ fresh(); }
if(inline){ render(); } else { home.appendChild(tool); }
})();
