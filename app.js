import { exampleGroups } from "./architecture-examples.js?v=6e71ae8";
import { bibliography } from "./literature.js";
import { projectGuide, reviews, thesisGuide } from './editorial.js';

const main = document.querySelector('main');
const nav = document.querySelector('#nav');
const toast = document.querySelector('#toast');
const phases = ['Tervezett vizsgálat','Feldolgozás alatt','Dokumentált esettanulmány','Ellenőrzött és lezárt'];
const evidenceStates = ['Dokumentált','Részben alátámasztott','Hiányzik','Ellenőrzés alatt'];
const groups = ['Hely és topográfia','Program és áramlások','Geometria és szerkezet','Környezeti teljesítmény','Percepció és identitás','Megvalósítási korlátok'];
const researchTitle = 'Parametrikus Struktúrák';
const researchSubtitle = 'a parametrikus tervezés és a parametricizmus kettőssége a kortárs építészetben';
const routes = [
  ['', 'Áttekintés'], ['bevezeto','Bevezető'], ['tezisek','Tézisek'],
  ['opponenciak','Opponenciák és válaszok'], ['projektek','Projektek'],
  ['osszevetes','Összehasonlítás'], ['kutatas','Kutatási feladatok'],
  ['anyagok','Források és anyagok'], ['prezentacio','Prezentáció']
];
let data;
let route = '';
let detail = '';
let toastTimer;
let filter = {};
let presentation = { mode:'thesis', project:'', thesis:'', scope:'all', index:0, playing:false };
const chosen = new Set();

const tag = (value) => String(value ?? '').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const thesisPath = id => '#/tezisek/' + id;
const projectPath = id => '#/projektek/' + id;
const thesis = id => data.theses.find(t=>t.id===id);
const project = id => data.projects.find(p=>p.id===id);
const label = t => t.number + '. tézis · ' + t.title;
const getPoint = (p,id) => p.points.find(pt=>pt.id===id);
const getProof = (p,id) => p.evidence.find(e=>e.id===id);
const tone = status => status==='Hiányzik' ? 'missing' : status==='Részben alátámasztott' ? 'warn' : status==='Ellenőrzés alatt' ? 'gray' : '';
const badge = (text,style='') => '<span class="badge '+style+'">'+tag(text)+'</span>';
const tLink = t => '<a class="badge" href="'+thesisPath(t.id)+'">'+tag(label(t))+'</a>';
const empty = text => '<p class="empty">'+tag(text)+'</p>';
const act = (text, action, id='', style='secondary') => '<button class="button '+style+'" type="button" data-action="'+action+'" data-id="'+tag(id)+'">'+tag(text)+'</button>';
const link = (text,href,style='secondary') => '<a class="button '+style+'" href="'+tag(href)+'">'+tag(text)+'</a>';
const external = (text,href,style='secondary') => '<a class="button '+style+'" target="_blank" rel="noopener noreferrer" href="'+tag(href)+'">'+tag(text)+'</a>';
const option = (value,title,selected) => '<option value="'+tag(value)+'"'+(selected===value?' selected':'')+'>'+tag(title)+'</option>';
const menu = (title,name,items,value,placeholder=null) => '<label>'+tag(title)+'<select name="'+name+'">'+
  (placeholder===null?'':option('',placeholder,value))+items.map(item=>Array.isArray(item)?option(item[0],item[1],value):option(item,item,value)).join('')+'</select></label>';
const heading = (trail,title,description,actions='') => '<header class="main-header"><div><h1>'+tag(title)+'</h1>'+(trail && !/^0[1-5] \/ 05$/.test(trail)?'<p class="header-context">'+tag(trail)+'</p>':'')+(description?'<p>'+tag(description)+'</p>':'')+'</div>'+(actions?'<div class="actions">'+actions+'</div>':'')+'</header>';
const section = (title,description,actions='') => '<header class="section-head"><div><h2>'+tag(title)+'</h2>'+(description?'<p>'+tag(description)+'</p>':'')+'</div><div class="actions">'+actions+'</div></header>';
const assetHref = a => a.url;
const isImage = a => /^(image\/(jpeg|png|webp|gif|avif))$/.test(a.mime) && !a.url?.startsWith('http');
const activeProjects = t => data.projects.filter(p=>p.thesisIds.includes(t.id));
const textOf = (p,e) => e.pointIds.map(id=>getPoint(p,id)?.name).filter(Boolean).join(' · ');
const sourceText = s => s ? '<p class="source">'+tag(s)+'</p>' : '';

async function api(url, opts) {
  const res = await fetch(url,opts);
  let body;
  try { body = await res.json(); } catch { throw new Error('Az adatkapcsolat megszakadt. Frissítsd az oldalt.'); }
  if (!res.ok) throw new Error(body.error || 'A művelet nem sikerült.');
  return body;
}

function notify(text) {
  toast.textContent=text; toast.hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.hidden=true,3400);
}

const literatureRoute = ['szakirodalom', 'Szakirodalmi hivatkozások'];

function literatureView() {
  const format = value => tag(value)
    .replaceAll('**', '')
    .replace(/\*([^*]+)\*/g, '<cite>$1</cite>');
  const groups = bibliography.map(([title, entries]) => `<section class="literature-group">
    <h2>${tag(title)}</h2>
    ${entries.map(([reference, description, links]) => `<article class="topic">
      <h3>${format(reference)}</h3>
      <div><p>${format(description)}</p>
      ${links.length ? '<ul class="literature-links">' + links.map(([label, url]) =>
        '<li><a href="' + tag(url) + '" target="_blank" rel="noopener">' + tag(label) + ' ↗</a></li>'
      ).join('') + '</ul>' : ''}</div>
    </article>`).join('')}
  </section>`).join('');
  return heading('Források', 'Szakirodalmi hivatkozások',
    'Az értekezés válogatott forrásai és szerepük a kutatásban.') + groups;
}

function compareLink() { return '<a class="compare-link" href="#/osszevetes"'+(route==='osszevetes'?' aria-current="page"':'')+'>Összevetés ('+chosen.size+')</a>'; }
function drawNav() {
  const navLink = (path,title,current) => '<a class="nav-link" href="'+path+'"'+(current?' aria-current="page"':'')+'>'+tag(title)+'</a>';
  const primary=[['','Áttekintés'],...chapters,['projektek','Projektek']];
  const extras=[['eloadas/1','Fejezetenkénti előadás'],routes[3],literatureRoute,...routes.slice(5).map(([p,t])=>[p,p==='prezentacio'?'Tézis- és projektprezentáció':t])];
  const render=([path,title])=>navLink('#/'+path,title,(route==='eloadas' && path==='eloadas/1') || route===path);
  nav.innerHTML='<div class="nav-primary">'+primary.map(render).join('')+'</div><div class="nav-utilities">'+compareLink()+'<details><summary>Kiegészítők</summary><div>'+extras.filter(([p])=>p!=='osszevetes').map(render).join('')+'</div></details></div>';
}

function thesisRows() {
  return '<div class="thesis-stack">'+data.theses.map(t=>'<a class="thesis-card" href="'+thesisPath(t.id)+'"><span class="index">'+t.number+'.</span><h3>'+tag(t.title)+'</h3><p>'+
    tag(t.summary)+'</p></a>').join('')+'</div>';
}

function projectDocuments(projectId) {
  return data.assets.filter(asset => asset.project_id === projectId && asset.primary_document);
}

function projectDocumentLinks(projectId) {
  const documents = projectDocuments(projectId);
  return documents.length ? '<div class="actions project-document-links">'+
    documents.map(document => external(document.name+' ↗', document.url, 'secondary compact')).join('')+'</div>' : '';
}

function projectRow(p, select=false) {
  const metadata=[p.status,p.year].filter(Boolean).join(' · ');
  return '<article class="project-row">'+(p.image?'<a class="project-image" href="'+projectPath(p.id)+'"><img src="'+tag(p.image)+'" alt="'+tag(p.title)+'" loading="lazy"></a>':'')+
    '<div class="project-copy">'+sourceText(metadata)+'<h3><a href="'+projectPath(p.id)+'">'+tag(p.title)+'</a></h3>'+
    '<p>'+tag(p.summary)+'</p>'+
    projectDocumentLinks(p.id)+
    (select?'<label class="compare-control"><input type="checkbox" data-compare="'+p.id+'"'+(chosen.has(p.id)?' checked':'')+'> Összevetés</label>':'')+
    '</div></article>';
}

const shots = {
 dbc:['night','A kórház tömege felülnézetben','DAW Építész Stúdió · Gyulai Levente látványterve'],
 cmf:['garden','A kutatóközpont kerti homlokzata','RMG Atelier · Gyulai Levente látványterve'],
 rev:['port','A rév épületei a víz felől','RMG Atelier · Gyulai Levente látványterve'],
 jedlik:['front','A gimnázium bejárata','Palkó György fotója']
};
function plate(file,alt,caption){
 return '<figure class="plate"><a href="/'+file+'.webp" target="_blank" rel="noopener"><img loading="lazy" src="/'+file+'.webp" alt="'+tag(alt)+'"></a><figcaption>'+tag(caption)+' ↗</figcaption></figure>';
}
function pair(){
 return '<div class="duo">'+plate('jedlik-concept','Az aula tervezett fa tartóváza','2018 · Látványterv · RMG Atelier, Gyulai Levente')+
 plate('jedlik','A megépült aula függesztett bordázata','2023 · Megvalósult aula · Palkó György')+'</div>';
}
function overview(){
 return `<section class="cover">
 <div class="cover-copy">
   <h1>Parametrikus <br>struktúrák</h1>
   <p>A parametrikus tervezés és a parametricizmus kettőssége a kortárs építészetben</p>
   <p class="cover-argument">A kutatási probléma a parametrikus módszertan és a stiláris program összemosódása.</p>
   <p class="cover-argument">A saját eredményem nem a fogalmi különbség felismerése, hanem az ennek gyakorlati vizsgálatára kidolgozott módszer.</p>
   <div class="actions">
     <a class="button" href="#/bevezeto">Bevezető</a>
     <a class="text-link" href="#/eloadas/1">Fejezetenkénti előadás</a>
   </div>
 </div>
 <figure class="cover-figure">
   <a target="_blank" rel="noopener" href="/cover.webp?v=jag2"><img src="/cover.webp?v=jag2" width="2048" height="1364" fetchpriority="high" alt="A Jedlik Ányos Gimnázium aulája a galéria felől"></a>
   <figcaption class="credit">Jedlik Ányos Gimnázium · Palkó György</figcaption>
 </figure>
 </section>
 <section class="spread paper research-intro">
   <h2>A kutatás tárgya</h2>
   <div>
     <p class="problem">A kutatási probléma a parametrikus módszertan és a stiláris program összemosódása.</p>
     <p>A kutatás tárgya a parametrikus tervezés és a parametricizmus fogalmi különbségének, kapcsolatának és a módszer stiláris nyitottságának feltárása.</p>
     <p>A kutatás azt is vizsgálja, milyen szerepet játszik a parametrikus tervezés az épületek formai karakterének kialakulásában.</p>
     <p>Négy építészeti munka összevetése alapján öt tézis foglalja össze a tervezési módszer, a helyi adottságok és a stiláris szándék kapcsolatát.</p>
   </div>
 </section>
 <section class="synopsis">
   <h2>A kutatás összefoglalása</h2>
   <section>
     <h3>Fogalmi kiindulópont</h3>
     <blockquote>A parametrikus tervezés és a parametricizmus nem egymást kizáró kategóriák, hanem eltérő fogalmi szintek.</blockquote>
   </section>
   <section>
     <h3>Önálló tudományos hozzájárulás</h3>
     <blockquote>A saját eredményem nem a fogalmi különbség felismerése, hanem az ennek gyakorlati vizsgálatára kidolgozott módszer.</blockquote>
   </section>
   <section>
     <h3>Végső következtetés</h3>
     <div>
       <p>Az öt tézisem együttesen azt támasztja alá, hogy a parametrikus tervezés nem azonosítható egyetlen építészeti stílussal vagy stiláris programmal.</p>
       <p>A kutatásom célja nem a parametricizmus létjogosultságának megkérdőjelezése, hanem annak bemutatása, hogy a parametrikus módszertan építészeti alkalmazási lehetőségei túlmutatnak Schumacher stiláris programján.</p>
       <p>A parametrikus gondolkodás olyan relációs és döntéstámogató rendszer, amely képes integrálni a funkcionális, szerkezeti, környezeti és kulturális szempontokat, miközben megőrzi a tervező értelmező és alkotói szerepét.</p>
     </div>
   </section>
 </section>
  <nav class="chapter contents" aria-label="A kutatás fejezetei"><h2 class="contents-title">A kutatás fejezetei</h2>${chapters.map(([path,title,desc])=>`<a href="#/${path}"><h3>${title}</h3><p>${desc}</p></a>`).join('')}</nav>
 <section class="spread paper"><h2>Műhelyvita</h2><div><p>A két opponensi vélemény, a szerző válaszai és az értekezés kapcsolódó módosításai.</p><a class="jump" href="#/opponenciak">Opponenciák és válaszok →</a></div></section>`;
}
const chapters=[
 ['bevezeto','Bevezető','A kutatási probléma, a három hipotézis és a módszer stiláris szerepe hazai és nemzetközi példákon.'],
 ['fogalmak','Alapfogalmak','A parametrikus, algoritmikus és generatív tervezés kapcsolata. Formakísérletek és oktatási gyakorlat.'],
 ['modszer','Vizsgálati módszer','Négy saját építészeti munka összehasonlítása a paraméter-térkép hét szempontja alapján.'],
 ['tezisek','Tézisek','Az öt állítás építészeti alátámasztása és a Jedlik-aula tervezési folyamata.'],
 ['kovetkeztetesek','Következtetések','Az eredmények összevetése, a kutatás korlátai és a további vizsgálatok irányai.']
];
function topic(title,...paras){
 return '<section class="topic"><h2>'+title+'</h2><div>'+paras.map(p=>'<p>'+p+'</p>').join('')+'</div></section>';
}
function chapterHead(i,text,actions=''){return heading('0'+(i+1)+' / 05',chapters[i][1],text,actions)}
const slideStarts = [1, 9, 14, 17, 23];
const chapterViews = [guideView, concepts, method, argumentsView, results];

function photoGroup(...photos) {
  return '<div class="deck-images">'+photos.map(([file, caption]) =>
    plate('deck-'+file, caption, caption)).join('')+'</div>';
}

function lectureChapter() {
  const number = Number(detail) || 1;
  return Math.max(0, slideStarts.findLastIndex(start => start <= number));
}

function lectureView() {
  const index = lectureChapter();
  const chapter = chapters[index];
  const jump = (offset, label) => link(label, '#/eloadas/' + slideStarts[index+offset]);
  return `<nav class="lecture-controls" aria-label="Előadás fejezetei">
    <a href="#/${chapter[0]}">Vissza a fejezethez</a>
    <span aria-live="polite">${tag(chapter[1])} · ${index+1} / ${chapters.length}</span>
    <div>${index>0 ? jump(-1,'← Előző') : ''}
      ${index<chapters.length-1 ? jump(1,'Következő →') : link('Befejezés','#/'+chapter[0])}</div>
  </nav>`+chapterViews[index]();
}

function modellingExamples() {
  const steps = [
    ['alap','Kiinduló geometria'], ['sokszorozas','Sokszorosítás (Cloner)'],
    ['transzformacio','Transzformáció (Effector)'], ['deformacio','Geometriai deformáció']
  ];
  return `<div class="deck-comparison">
    <section><h3>Procedurális modellezés</h3><ol class="model-steps">
      ${steps.map(([file,label]) => '<li><img src="/deck-'+file+'.webp" loading="lazy" alt="'+tag(label==='Kiinduló geometria'?'A kiinduló geometriai elem':label==='Sokszorosítás (Cloner)'?'A geometriai elem ismétlődése':label==='Transzformáció (Effector)'?'Az ismételt elemek transzformációja':'A létrehozott geometria deformálása')+'">'+label+'</li>').join('')}
    </ol></section>
    <section><h3>Építészeti relációs modellalkotás</h3>
      <dl class="reading-list">
        <dt>Építészeti bemenetek</dt><dd>Tájolás, napsugárzás, fényigény és kilátás.</dd>
        <dt>Geometriai változók</dt><dd>Lamellaszög, mélység, távolság és sűrűség.</dd>
      </dl>${plate('deck-lamellak','Fokozatosan változó árnyékoló lamellák','Differenciált homlokzati árnyékolás')}
    </section>
  </div>`;
}

function architectureExamples() {
  const reference = ([label, url]) => `<a href="${tag(url)}" target="_blank" rel="noopener noreferrer">${tag(label)} ↗</a>`;
  const example = ({name, place, image, alt, text, sources, credit}, label) => `<article class="intro-case">
    <p class="example-kind">${tag(label)}</p>
    <figure class="plate"><a href="/${image}.webp" target="_blank" rel="noopener">
      <img src="/${image}.webp" alt="${tag(alt)}" loading="lazy"></a>
      ${credit ? `<figcaption>${reference(credit)}${credit[2] ? ' · '+reference(['Licenc',credit[2]]) : ''}</figcaption>` : ''}
    </figure>
    <div><h5>${tag(name)}</h5><p class="source">${tag(place)}</p><p>${tag(text)}</p>
      <ul class="example-sources">${sources.map(source => '<li>'+reference(source)+'</li>').join('')}</ul></div>
  </article>`;

  return `<section class="intro-comparisons" id="epiteszeti-peldak"><h2>Építészeti példák</h2><p class="example-note">A módszer és a stiláris program egy projekten belül is érvényesülhet. Szerepük a tervezési folyamat elemzésével különíthető el.</p>
    ${exampleGroups.map(({category, pairs}) => `<section class="intro-comparison">
      <h3>${tag(category)}</h3>
      ${pairs.map(({title, method, style}) => `<section class="example-category">
        <h4>${tag(title)}</h4><div class="intro-cases">
          ${example(method, 'Parametrikus tervezési módszer')}
          ${example(style, 'Parametricizmus · stiláris olvasat')}
        </div></section>`).join('')}
    </section>`).join('')}
  </section>`;
}

function guideView(){
 return chapterHead(0,'A kutatás kiindulópontja az építészeti forma és az azt létrehozó tervezési folyamat kapcsolata. A négy esettanulmány elemzését három hipotézis vezeti.',act('Építészeti példák ↓','jump-section','epiteszeti-peldak'))+
 topic('Kiinduló hipotézisek','1. A parametrikus tervezés és a parametricizmus szerepe a tervezési döntések alapján elkülöníthető.','2. A parametrikus módszer eltérő stiláris célok megvalósítására is alkalmas.','3. A módszer lehetőséget ad a hely fizikai, történeti és kulturális adottságainak építészeti értelmezésére.')+
 topic('Módszer és stílus','A <strong>parametrikus tervezés</strong> a geometriai elemeket változókkal és a közöttük meghatározott kapcsolatokkal írja le.','A <strong>parametricizmus</strong> Patrik Schumacher építészeti programja. Formai és térszervezési elvei közé tartozik a folytonosság és a fokozatos átmenet.','A módszer és a stiláris program egy projekten belül is érvényesülhet. Szerepük a tervezési folyamat elemzésével különíthető el.')+
 architectureExamples()+
 topic('A kutatás önálló hozzájárulása','A szakirodalomban ismert fogalmi különbséget a kutatás konkrét terveken vizsgálja. Az erre kidolgozott stílusteszt öt jegyet elemez. Ezek a felületek folytonossága, a fokozatos változás, a mezőszerű térszervezés, a rendszerek összehangolása és a jelentéshordozó forma.','Az elemzés minden jegynél elkülöníti a modellben rögzített összefüggések és az előzetes formai döntések szerepét. A kettő együttesen is alakíthatja az eredményt. A modell szabályait is a tervező határozza meg.');
}
function interactiveModels(){
 return '<section class="section">'+section('Interaktív modellek','')+modelCards([
  {image:'deck-hejmodell.webp',category:'Módszer',title:'Parametrikus tervezés ↗',url:'./parametrikus-modszer.html?v=4',detail:'A modell egy szabadformájú héjszerkezet és egy nyeregtetős épület példáján mutatja be, hogyan hat a fesztáv és a szerkezeti kiosztás változása a geometriára.'},
  {image:'deck-galaxy-telepites.webp',category:'Stílus',title:'Parametricizmus ↗',url:'./parametricizmus.html?v=4',detail:'Az attraktor helyzetével együtt változik az épületek alaprajzi kontúrja, magassága és a homlokzati lamellák ritmusa.'},
  {image:'deck-beeah.webp',category:'Formaalakulás',title:'Parametricista esettanulmány ↗',url:'./kettos-iv.html?v=4',detail:'A modell hat lépésben mutatja be a telekraszter torzulását, a kettős ívű héj kialakulását és az üveghomlokzat illeszkedését a tetőhöz.'}
 ])+'</section>';
}
function modelCards(resources) {
 return '<div class="model-links">'+resources.map(a=>'<article><figure class="model-illustration"><img src="./'+tag(a.image)+'" alt="" loading="lazy"><figcaption>Kapcsolódó kutatási ábra</figcaption></figure><p class="source">'+tag(a.category)+'</p><h3><a class="text-link" href="'+tag(a.url)+'" target="_blank" rel="noopener">'+tag(a.title)+'</a></h3><p>'+tag(a.detail)+'</p></article>').join('')+'</div>';
}
function concepts(){
 return chapterHead(1,'A tervezési módszerek eltérő feladatokat látnak el. Egyetlen modellen belül is összekapcsolódhat a függőségek rögzítése, a geometria előállítása és a változatok értékelése.')+
 interactiveModels()+
 topic('A modell felépítése','A parametrikus gondolkodás digitális tervezést megelőző példái közé tartoznak Luigi Moretti munkái.','A <strong>parametrikus modell</strong> függőségeket rögzít. A Jedlik-aula átlós hálójának sűrűsége meghatározza a bordák számát és távolságát.','Az <strong>algoritmus</strong> a műveletek sorrendjét írja elő. Az aula esetében ide tartozik a felület metszése, a metszésgörbék előállítása és a bordaprofilok kialakítása.')+
 photoGroup(['raszter','Parametrikus függőség · A raszter sűrűsége adja a bordák kiosztását'],['hejmodell','Algoritmikus műveletsor · Szeletelés, metszésgörbék és bordaprofilok'])+
 topic('Változatok és értékelés','A <strong>generatív tervezés</strong> szabályok alapján több változatot állít elő. Ez önmagában még nem jelent teljesítmény szerinti keresést. Az <strong>iteráció</strong> a módosítás és értékelés ismétlődő folyamata.','A <strong>szimuláció</strong> egy változat várható viselkedését modellezi. Az <strong>optimalizálás</strong> előre megadott cél és korlátok alapján keresi a kedvezőbb megoldást.')+
 photoGroup(['kiserlet-porus','Kísérleti modell · Gyulai Levente, 2016'],['kiserlet-redo','Kísérleti modell · Gyulai Levente, 2016'])+
 plate('folyamat','A héjszerkezet tervezésének lépései','A szoftveres parametrikus tervezés folyamata · Elvi ábra')+
 topic('Geometria és építészeti feltételek','A procedurális modellben az elemek sokszorosítása, elforgatása és alakváltoztatása hozza létre a geometriát. Az építészeti összefüggésekre épülő modellben a homlokzati lamellák szöge például a tájolástól és a belső tér fényigényétől függhet. A két eljárás együtt is alkalmazható.')+
 modellingExamples()+studyImages(false)+formStudiesGallery()+studyImages(true);
}
function formStudiesGallery() {
  const groups = [
    ['Építészeti formák és terek', [
      ['hej','Áttetsző héj és háromszögelt tartószerkezet'],
      ['racsos-csarnok','Rácsos héjjal fedett közösségi tér'],
      ['belso','Ívelt térelválasztók és áttört felületek'],
      ['nezoter','Szerkezeti ívekkel tagolt nézőtér'],
      ['eloado','Fa felületekkel kialakított előadótér'],
      ['tort-sikok','Tört síkokból szerkesztett belső tér'],
      ['torony','Egymásra forduló épületszintek'],
      ['telepites','Rétegzett tömegek a helyszínrajzon'],
      ['bordak','Ismétlődő bordák és háromszögelt tetőrács']
    ]],
    ['Felület- és tárgykísérletek', [
      ['poro','Áttört felületű tárgyformák'],
      ['uveg','Domborított üvegfelület'],
      ['felulet','Ívelt és perforált felületek találkozása'],
      ['oltozek','Geometrikus, tört síkokból álló öltözékkísérlet'],
      ['vaz','Nyitott, szögletes vázszerkezet']
    ]]
  ];
  return `<section class="section" id="formakiserletek"><h2>További formakísérletek</h2>
    ${groups.map(([title, images]) => `<section class="form-study-group"><h3>${tag(title)}</h3>
      ${photoGroup(...images.map(([file, caption]) => ['forma-'+file, caption]))}</section>`).join('')}
  </section>`;
}
function studyImages(student){
 const photos=student?[
 ['szenner','Térbeli rácsba illesztett építészeti tömegek','Szenner Hanna, Kortárs design I., 2024',681,504],
 ['fogd','Folytonosan ívelő felületek','Fogd Marcell, 2020',593,422],
 ['takacs','Összekapcsolódó gömbölyű formák','Takács Zoltán, 2020',436,297],
 ['deck-telepoczki-balint','Ívelt tetővel fedett kilátó a hegyoldalban','Telepóczki Bálint',2048,1264,'webp'],
 ['deck-tuli-balint','Hullámzó tetősíkú pavilon egy erdei tisztáson','Tuli Bálint',2047,1161,'webp']
 ]:[
 ['kiserlet1','Változó ritmusú, sorolt elemek','',640,480],
 ['kiserlet2','Vonalas mintázat hajtogatott felületen','',1280,730],
 ['kiserlet3','Örvényszerűen elforduló elemekből képzett felület','',1335,843]
 ];
 const images=photos.map(([id,alt,caption,w,h,format='jpg'])=>`<figure><a href="/${id}.${format}" target="_blank" rel="noopener"><img src="/${id}.${format}" width="${w}" height="${h}" loading="lazy" alt="${alt}"></a>${caption?'<figcaption>'+caption+'</figcaption>':''}</figure>`).join('');
 return `<section class="study-images"><div class="examples ${student?'students':'research'}">${images}${student?'':'<p>2015 – modellek és renderek: Gyulai Levente</p>'}</div>
 <div><h2>${student?'Oktatási gyakorlat':'Formakísérletek'}</h2><p>${student?'Az oktatási feladatokban a hallgatók a geometriával együtt az azt létrehozó szabályokat is megtervezik. A cél a módszer önálló alkalmazása új tervezési helyzetekben. Az oktatási példák a megközelítést szemléltetik, pedagógiai hatásvizsgálat nem készült.':'A 2014 és 2016 közötti saját formakísérletek helyszíntől és építészeti programtól függetlenül vizsgálták az azonos szabályrendszerrel létrehozható geometriai változatokat.'}</p></div></section>`;
}
function method(){
 return chapterHead(2,'A tervezésen keresztül végzett kutatás (research by design) négy közös építészeti munkára épül. Gyulai Levente saját alkotói részesedése mindegyikben 50%.')+
 '<div class="works">'+['dbc','cmf','rev','jedlik'].map((id,i)=>`<a href="${projectPath(id)}"><img loading="lazy" src="/${id==='jedlik'?'front':id}.webp" alt=""><span>${tag(project(id).title)} ↗</span><p>${['Építészeti program és domborzat','Működés és telepítés','Parti táj és kompforgalom','Tartószerkezet és közösségi tér'][i]}</p><small>${project(id).year} · ${shots[id][2]}</small></a>`).join('')+'</div>'+
 topic('A paraméter-térkép','A paraméter-térkép azonos szerkezetben rögzíti a négy terv feltételeit és a döntések indokait. A mérhető tényezőket M, a minőségi szempontokat K jelöli.',
 '<strong>A · Alapadatok</strong><br>Feladat, helyszín és szerzői szerep.',
 '<strong>B · Paraméterek és hierarchia</strong><br>A tervet alakító tényezők és a szerző által meghatározott fontossági sorrend.',
 '<strong>C · Kapcsolatok</strong><br>Az egyes paraméterek és az általuk befolyásolt építészeti elemek összefüggései.',
 '<strong>D · Változatok és döntések</strong><br>Az alternatívák és a választás indokai.',
 '<strong>E · Identitás</strong><br>A tér érzékelése, a történeti előképek és a modell szabályaiban rögzített helyi sajátosságok.',
 '<strong>F · Stílusteszt</strong><br>A formai jegyek eredete a modell kapcsolatai, az előzetes formai szándék vagy ezek együttese alapján.',
 '<strong>G · Összegzés</strong><br>Az adott tervből levonható következtetések.')+
 topic('A Jedlik-aula paraméterei','Az átlós háló pontsűrűsége mérhető adat. Módosításával változik a bordák száma és távolsága. Az egyes kiosztások anyagigénye és szerkezeti teljesítménye így összevethető.','Az ívelt héj vegyes eredetű. A fesztáv mellett a téridő görbületének analógiája is alakította a felületet.')+photoGroup(['jedlik-ter','Jedlik Ányos Gimnázium · Aula, közösségi tér · Palkó György fotója']);
}
function thesisIndex(){
 return '<nav class="thesis-index" aria-label="Az öt tézis">'+data.theses.map(t=>'<button type="button" data-action="jump-section" data-id="thesis-'+tag(t.id)+'"><span>'+t.number+'.</span> '+tag(t.title)+'</button>').join('')+'</nav>';
}
function argumentsView(){
 return chapterHead(3,'Az első négy tézis a tervezési döntések és a formai jegyek kapcsolatát vizsgálja. Az ötödik a megvalósítás során módosuló feltételekre terjeszti ki az elemzést.')+thesisIndex()+
 data.theses.map(t=>(t.id==='t5'?topic('A Jedlik-aula tervezési folyamata','A kiinduló héjfelületre átlós háló került. A háló sűrűsége meghatározta a metszetek helyét. A metszésgörbék mentén alakultak ki a bordaprofilok.','A különböző sűrűségű kiosztások összevetése segítette a választást. Matematikai optimumot a vizsgálat nem igazolt.')+photoGroup(['jedlik-felulet-eredeti','Kiinduló héjfelület'],['jedlik-metszet-eredeti','A héj szeletelése'],['jedlik-bordazat-szines','A szerkesztett bordázat'])+pair():'')+
 '<div class="thesis-target" id="thesis-'+tag(t.id)+'"></div>'+topic(t.number+'. tézis<br>'+tag(t.title),tag(t.summary),[
 'A kórház és a kutatóközpont több formai jegye a tervezési feltételekből vezethető le. A 2017-es Tabán-kísérlet kiindulópontja ezzel szemben tudatos parametricista szándék volt.',
 'A négy terv 18 elsődleges paraméteréből 15 mérhető. Ez az arány a szempontok számát mutatja. A formaalakító hatásuk nagyságára ebből nem lehet következtetni.',
 'A kutatóközpont raszterét az utcahálózat geometriája alakította. A révnél Dianóczky János héjszerkezeteinek újraértelmezése a héjtípus és az anyagok kiválasztását befolyásolta.',
 'A kórház sávos tömegét a domborzat alakította. A kígyó mint az orvostudomány jelképe tudatos alkotói döntés volt. A szimbolikus motívum önmagában nem bizonyít parametricista szándékot.',
 'A rétegragasztott fa tartóváz tűzvédelmi és gazdasági okokból elmaradt. A továbbtervezést a bim.GROUP végezte a koncepció szerzőinek részvételével. A bordázat rendje, a természetes bevilágítás és a közösségi tér megmaradt. Az eredeti digitális modell tényleges újrahasználatát külön kell vizsgálni.'
 ][t.number-1],'<a class="jump" href="'+thesisPath(t.id)+'">A tézis teljes szövege és alátámasztása →</a>')+thesisPhotos(t.number)).join('');
}
const revThesisPhoto = ['rev-nadas-szines','Tihany–Szántód rév · A nádas léptéke és a héjszerkezet'];

function thesisPhotos(number) {
  const examples = [
    [['taban-szines','Tabán · Formakísérlet, 2017']],
    [revThesisPhoto],
    [],
    [['cmf-lamellak-szines','CMF · Homlokzati lamellák']],
    []
  ];
  if (number===3) return plate('cmf','A kutatóközpont és a környező utcahálózat','CMF · Az épület és az utcaszerkezet kapcsolata');
  const photos = examples[number-1];
  if (number===4) return '<div class="deck-images">'+
    plate('night','A Centrumkórház tagolt tömege','Dél-budai Centrumkórház · A tömeg tagolása')+
    plate('deck-'+photos[0][0],photos[0][1],photos[0][1])+'</div>';
  return photos?.length ? photoGroup(...photos) : '';
}
function comparisonTable() {
  const projects = ['Dél-budai Centrumkórház', 'CMF', 'Tihany–Szántód rév', 'Jedlik Ányos Gimnázium'];
  const rows = [
    ['Modellkapcsolatból eredő jegyek','Fokozatos változás, mezőszerű szervezés, integráció','Tömegív, fokozatos változás, mezőszerű szervezés, integráció','Mezőszerű szervezés, integráció','Fokozatos változás, integráció'],
    ['Tervezői motívum','Kígyó-archetípus','Ikonikus motívumot a vizsgálat nem azonosított','Kapu és vitorla','Héj mint jel'],
    ['Vegyes eredet','Ívelt felület, ikonikus forma','A stílusteszt nem azonosított ilyen jegyet','Ívelt felület','Ívelt héjfelület'],
    ['Helyi és intézményi identitás','Szimbolikus motívum','Részben az épület rasztere','A Dianóczky-héjak öröksége','Részben a meglévő tengelyrend'],
    ['Megvalósítás','Pályázati terv','Pályázati terv','Pályázati terv','Tűzvédelmi és költségfeltételek']
  ];
  return `<section class="section"><h2>A négy paraméter-térkép összevetése</h2>
    <div class="table-wrap" tabindex="0" role="region" aria-label="Esettanulmányok összehasonlító táblázata">
      <table class="deck-table"><thead><tr><th scope="col">Vizsgálati szempont</th>
        ${projects.map(name => '<th scope="col">'+name+'</th>').join('')}</tr></thead>
        <tbody>${rows.map(([label,...cells]) => '<tr><th scope="row">'+label+'</th>'+
          cells.map(cell => '<td>'+cell+'</td>').join('')+'</tr>').join('')}</tbody>
      </table>
    </div><p class="muted">Vegyes eredetű jegynél a modellben rögzített összefüggés és az előzetes formai döntés egyaránt szerepet játszik (13.2–13.5. melléklet).</p>
    <a class="jump" href="#/osszevetes">Részletes összehasonlítás →</a></section>`;
}
function results(){
 return chapterHead(4,'Mind a négy tervben kimutatható a különböző építészeti rendszerek összehangolása. A hasonló formai jegyek mögött ugyanakkor eltérő döntések állnak.')+
 comparisonTable()+
 topic('Az öt tézis kapcsolata','Az első tézis a vizsgálati módszert határozza meg. A második a tervezői értékrend rögzítését, a harmadik a helyhez kötődő értékek beépülését tárgyalja. A negyedik a stílusteszt eredményeit összegzi. Az ötödik a koncepció alkalmazkodását vizsgálja a megvalósítás során.')+
 topic('Korlátok és kutatási irányok','A paraméterek rangsora utólagos szerzői értékelés. A négy középület közül három pályázati terv maradt. A megvalósítás csak a Jedlik esetében vizsgálható. A kutatás lakóépületekre és városléptékű rendszerekre nem terjedt ki.','A használói tapasztalatok feltárásához rendszeres használat utáni értékelés szükséges. További kutatási irány a helyi identitás modellezhetősége és a mesterséges intelligencia szerepe a parametrikus tervezésben.')+
 topic('Összegzés','A vizsgált projektekben a tervezési döntések alapján elkülöníthető a parametrikus módszer és a stiláris program szerepe. A módszer különböző formanyelvekhez, helyi adottságokhoz és kulturális értékekhez egyaránt igazítható. Építészeti értéke a döntések követhetőségében és a változó feltételek kezelésében is megmutatkozik.')+photoGroup(['jedlik-kapolna','Jedlik Ányos Gimnázium · Kápolna · Palkó György fotója']);
}
function reviewsView() {
  const review = reviews.find(item=>item.id===detail);
  if (!review) {
    return heading('Műhelyvita','Opponenciák és válaszok',
      'A két bírálat a kézirat négytézises változatára készült. A decemberi válaszok már az átdolgozott, öt tézist tartalmazó értekezésre hivatkoznak.')+
      '<div class="reading-grid">'+reviews.map(item=>'<article class="panel reading-panel"><h2>'+tag(item.name)+'</h2><p>'+tag(item.summary)+'</p>'+
        '<div class="actions reading-links">'+link('Kérdések és válaszok','#/opponenciak/'+item.id,'dark')+
        external('Opponencia (PDF)',item.reviewUrl)+external('Szerzői válasz (DOCX)',item.responseUrl)+'</div></article>').join('')+'</div>'+
      '<section class="section panel reading-panel">'+section('Az értekezés módosításai','')+
      '<dl class="reading-list"><dt>Öt tézis a saját munkákból</dt><dd>A tézisek a stílusteszttől a Jedlik megvalósulásáig konkrét módszertani és építészeti eredményekhez kapcsolódnak.</dd>'+
      '<dt>Közös vizsgálati szempontok</dt><dd>A négy munkához paraméter-térkép és összevető mátrix készült. Követhető, mi volt kiinduló feltétel, mit módosított a modell, és hol döntött a tervező.</dd>'+
      '<dt>Szerzőség és teljesítmény</dt><dd>A dolgozat megnevezi a négy mestermunkát és a saját hozzájárulást. A vizsgálatokat és a tervezési szándékokat a projektek státuszával együtt tárgyalja.</dd></dl>'+
      '<div class="actions reading-links">'+link('A javított tézisek','#/tezisek','dark')+link('A források megnyitása','#/anyagok')+'</div></section>';
  }
  return heading('Opponenciák és válaszok',review.name,review.summary,link('Mindkét opponencia','#/opponenciak'))+
    '<div class="actions review-documents">'+external('Eredeti opponencia (PDF)',review.reviewUrl)+external('Teljes szerzői válasz (DOCX)',review.responseUrl)+'</div>'+
    '<section class="section">'+section('Felvetések és válaszok','A bírálat és a decemberi szerzői válasz pontonkénti összefoglalója.')+
      '<div class="review-stack">'+review.topics.map(([question,answer,source,projectId],index)=>
        '<details class="review-item"><summary><span class="index">'+(index+1)+'.</span><span>'+tag(question)+'</span></summary>'+
        '<div class="review-body"><h3>A szerző válasza röviden</h3><p>'+tag(answer)+'</p>'+sourceText(source)+
        (projectId?'<div class="actions reading-links">'+link('Kapcsolódó esettanulmány',projectPath(projectId),'secondary compact')+'</div>':'')+
        '</div></details>').join('')+'</div></section>'+
    (review.id==='andor'?'<p class="source">A teljes szerzői válasz rövid tézistáblája a 2. tézisnél 17-ből 14 mérhető tételt közöl. A honlap a javított értekezés 9.2. alfejezetében és a prezentációban szereplő 18-ból 15 értéket követi.</p>':'')+
    '<div class="actions reading-links">'+link('A javított tézisek','#/tezisek')+'</div>';
}

function proofBlock(p,e,withProject=false) {
  const t=thesis(e.thesisId);
  const pts=e.pointIds.map(id=>getPoint(p,id)).filter(Boolean);
  return '<article class="evidence" id="proof-'+tag(e.id)+'"><div class="badges">'+badge(e.status,tone(e.status))+(t?tLink(t):'')+'</div>'+
    '<h4>'+tag(e.title)+'</h4><p>'+tag(e.interpretation)+'</p>'+
    (pts.length?'<p class="source">Vizsgálati pontok · '+pts.map(pt=>'<a class="text-link" href="'+projectPath(p.id)+'?pont='+pt.id+'">'+tag(pt.name)+'</a>').join(' · ')+'</p>':'')+
    sourceText(e.source)+(withProject?'<p><a class="text-link" href="'+projectPath(p.id)+'">'+tag(p.title)+'</a></p>':'')+'</article>';
}

function thesisView(t) {
  if (!t) return heading('Kutatás','Az öt tézis','Az öt tézis a formai jegyek vizsgálati módszerétől a tervezői értékrend és a helyi identitás szerepén át a megvalósítás során hozott döntésekig követi a tervezés folyamatát.',link('Bevezető','#/bevezeto'))+thesisRows();
  const guide=thesisGuide[t.id];
  const projects=activeProjects(t);
  const records=projects.flatMap(p=>p.evidence.filter(e=>e.thesisId===t.id).map(e=>({p,e})));
  return heading(t.number+'. tézis',t.title,t.summary,link('Tézisprezentáció','#/prezentacio?tezis='+t.id,'dark'))+
    (t.id==='t5'?pair():thesisPhotos(t.number))+
    '<section class="panel reading-panel">'+section('Építészeti példa','')+
      '<p>'+tag(guide.example)+'</p><h3>A vizsgálat eredménye</h3><p>'+tag(guide.finding)+'</p>'+sourceText(guide.source)+
      '<div class="actions reading-links">'+guide.projects.map(id=>link(project(id).title,projectPath(id),'secondary compact')).join('')+'</div></section>'+
    '<section class="section panel reading-panel"><h2>Teljes tézisszöveg</h2><blockquote class="quote">'+tag(t.text)+'</blockquote>'+sourceText(t.source)+'</section>'+
    '<section class="section">'+section('Kapcsolódó projektek',projects.length+' projekt')+
    (projects.length?'<div class="project-list">'+projects.map(p=>projectRow(p,true)).join('')+'</div>':empty('Ehhez a tézishez még nincs projekt kapcsolva.'))+'</section>'+
    '<section class="section panel">'+section('Alátámasztás és nyitott kérdések','')+
    (records.length?records.map(({p,e})=>proofBlock(p,e,true)).join(''):empty('Ehhez a tézishez még nincs bizonyítás rögzítve.'))+'</section>'+
    '<section class="section">'+section('Kapcsolódó források','')+resourceCards(data.resources.filter(a=>a.thesisIds.includes(t.id)))+'</section>';
}

function pointsTable(points) {
  return points.length?'<div class="table-wrap"><table><thead><tr><th>Vizsgálati pont és paramétercsoport</th><th>Típus és hierarchia</th><th>Hatás a tervre</th></tr></thead><tbody>'+
    points.map(pt=>'<tr id="point-'+tag(pt.id)+'"><td><strong>'+tag(pt.name)+'</strong><br><span class="muted">'+tag(pt.group)+'</span></td>'+
      '<td>'+tag(pt.type)+'<br>'+tag(pt.level)+'. hierarchiaszint</td><td>'+tag(pt.detail)+sourceText(pt.source)+'</td></tr>').join('')+
    '</tbody></table></div>':empty('Még nincs paramétertérképes vizsgálati pont.');
}

function assetCard(a,p) {
  const pts=(a.point_ids||[]).map(id=>getPoint(p,id)).filter(Boolean);
  const evs=(a.evidence_ids||[]).map(id=>getProof(p,id)).filter(Boolean);
  const href=assetHref(a);
  return '<article class="asset-card">'+(isImage(a)?'<a href="'+tag(href)+'" target="_blank" rel="noopener noreferrer" class="asset-image" style="display:block"><img src="'+tag(href)+'" alt="'+tag(a.name)+'" loading="lazy"></a>':'')+
    '<div class="asset-meta">'+badge(a.category,'gray')+'<h4>'+tag(a.name)+'</h4>'+
    (pts.length||evs.length?'<p class="source">'+tag([...pts.map(pt=>pt.name),...evs.map(e=>e.title)].join(' · '))+'</p>':'')+
    '<div class="badges">'+external('Megnyitás',href,'secondary compact')+'</div></div></article>';
}

function projectView(p) {
  const related=p.thesisIds.map(thesis).filter(Boolean);
  const materials=data.assets.filter(a=>a.project_id===p.id && !a.primary_document);
  const guide=projectGuide[p.id];
  return heading('Építészeti esettanulmány',p.title,p.summary,link('Projektprezentáció','#/prezentacio?projekt='+p.id,'dark'))+
    (projectDocuments(p.id).length?'<section class="project-documents"><h2>Projektanyagok</h2>'+projectDocumentLinks(p.id)+'</section>':'')+
    '<div class="grid-detail"><div>'+
    (p.image?'<figure class="detail-photo"><img src="'+tag(p.image)+'" alt="'+tag(p.title)+'"></figure>':'')+
    (shots[p.id]?plate(...shots[p.id]):'')+
    (guide?'<section class="panel reading-panel">'+section('Tervezési koncepció',guide[0])+
      '<dl class="reading-list"><dt>Meghatározó tervezési szempontok</dt><dd>'+tag(guide[1])+'</dd>'+
      (guide[2]?'<dt>A dokumentáció értékelése</dt><dd>'+tag(guide[2])+'</dd>':'')+'</dl></section>':'')+
    '<section class="panel">'+section('Kapcsolódó tézisek','Teljes szöveg és projekthez tartozó alátámasztás.')+
    related.map(t=>'<article class="evidence"><h3><a class="text-link" href="'+thesisPath(t.id)+'">'+tag(label(t))+'</a></h3>'+
      '<details class="thesis-full"><summary>Teljes tézisszöveg</summary><blockquote class="quote">'+tag(t.text)+'</blockquote>'+sourceText(t.source)+'</details>'+
      (p.evidence.some(e=>e.thesisId===t.id)?p.evidence.filter(e=>e.thesisId===t.id).map(e=>proofBlock(p,e)).join(''):empty('A tézishez ebben a projektben még nincs bizonyítás rögzítve.'))+'</article>').join('')+'</section>'+
    '<section class="section">'+section('Paramétertérkép','A vizsgálati pontok hierarchiája és szerepe a tervezésben.')+pointsTable(p.points)+'</section>'+
    '<section class="section">'+section('Tervanyag és források','')+
    (materials.length?'<div class="assets-grid">'+materials.map(a=>assetCard(a,p)).join('')+'</div>':empty('Ehhez a projekthez még nincs feltöltött anyag.'))+'</section>'+
    '</div><aside><section class="panel"><h3>Projektadatok</h3><dl class="info"><dt>Projektstátusz</dt><dd>'+tag(p.status||'Nincs megadva')+'</dd>'+
    '<dt>Kutatási előrehaladás</dt><dd>'+tag(p.progress)+'</dd><dt>Hely és év</dt><dd>'+tag([p.place,p.year].filter(Boolean).join(' · ')||'Nincs megadva')+
    '</dd><dt>Kézirati hely</dt><dd>'+tag(p.source||'Nincs rögzítve')+'</dd></dl>'+
    '<div class="actions">'+act(chosen.has(p.id)?'Kivétel az összevetésből':'Hozzáadás az összevetéshez','toggle-compare',p.id,'secondary compact')+compareLink()+'</div></section>'+
    '<section class="panel"><h3>Megjegyzések</h3><p class="summary-text">'+tag(p.notes||'Nincs rögzített megjegyzés.')+'</p></section>'+
    '<section class="panel"><a class="text-link" href="#/kutatas">Kutatási feladatok →</a></section></aside></div>';
}

function filterControls() {
  const groupOptions=groups.map(g=>['group:'+g,g+' (paramétercsoport)']);
  const pointOptions=data.projects.flatMap(p=>p.points.map(pt=>['point:'+pt.id,pt.name+' — '+p.title]));
  return '<form class="filter-bar panel" id="filters">'+
    menu('Tézis','thesis',data.theses.map(t=>[t.id,label(t)]),filter.thesis,'Minden tézis')+
    menu('Projekt','project',data.projects.map(p=>[p.id,p.title]),filter.project,'Minden projekt')+
    menu('Paraméter / vizsgálati pont','param',[...groupOptions,...pointOptions],filter.param,'Minden paraméter')+
    menu('Bizonyítási állapot','evidence',evidenceStates,filter.evidence,'Minden állapot')+
    menu('Kutatási előrehaladás','progress',phases,filter.progress,'Minden szakasz')+
    '</form>';
}

function matchingPoints(p) {
  if (filter.param?.startsWith('group:')) return p.points.filter(pt=>pt.group===filter.param.slice(6));
  if (filter.param?.startsWith('point:')) return p.points.filter(pt=>pt.id===filter.param.slice(6));
  return p.points;
}
function matchingProofs(p) {
  const points=matchingPoints(p);
  return p.evidence.filter(e=>(!filter.thesis||e.thesisId===filter.thesis)&&
    (!filter.evidence||e.status===filter.evidence)&&(!filter.param||e.pointIds.some(id=>points.some(pt=>pt.id===id))));
}
function filteredProjects() {
  return data.projects.filter(p=>(!filter.project||p.id===filter.project)&&(!filter.progress||p.progress===filter.progress)&&
    (!filter.thesis||p.thesisIds.includes(filter.thesis))&&(!filter.param||matchingPoints(p).length)&&
    (!filter.evidence||matchingProofs(p).length));
}

function projectList() {
  const projects=filteredProjects();
  return heading('Esettanulmányok','Projektek','A négy saját esettanulmány és a stílusból induló Tabán-kísérlet.',link('Összehasonlítás','#/osszevetes'))+
    filterControls()+'<section>'+section(projects.length+' projekt','',act('Szűrők törlése','clear-filters','','secondary compact'))+
    (projects.length?'<div class="project-list">'+projects.map(p=>projectRow(p,true)).join('')+'</div>':empty('A szűréshez nincs találat.'))+'</section>';
}

function matrix() {
  const projects=filteredProjects().filter(p=>!chosen.size||chosen.has(p.id));
  const compareControls='<div class="checks">'+data.projects.map(p=>'<label class="badge gray"><input type="checkbox" data-compare="'+p.id+'"'+(chosen.has(p.id)?' checked':'')+'>'+tag(p.title)+'</label>').join('')+'</div>';
  const list=(items,render)=>items.length?items.map(render).join(''):'<p class="muted">Nincs rögzített adat a szűréshez.</p>';
  const rows=[
    ['Tézisek',p=>'<div class="badges">'+p.thesisIds.filter(id=>!filter.thesis||id===filter.thesis).map(thesis).filter(Boolean).map(tLink).join('')+'</div>'],
    ['Projektstátusz',p=>tag(p.status)||'Nincs megadva'],['Kutatási előrehaladás',p=>tag(p.progress)],
    ...groups.filter(g=>projects.some(p=>matchingPoints(p).some(pt=>pt.group===g))).map(g=>[g,p=>list(matchingPoints(p).filter(pt=>pt.group===g),pt=>'<p><strong>'+tag(pt.name)+'</strong><br><span class="muted">'+tag(pt.level)+'. szint · '+tag(pt.type)+'</span><br>'+tag(pt.detail)+'</p>')]),
    ['Bizonyítás és értelmezés',p=>list(matchingProofs(p),e=>'<p>'+badge(e.status,tone(e.status))+'<br><strong>'+tag(e.title)+'</strong><br>'+tag(e.interpretation)+'</p>')],
    ['Következő lépés',p=>tag(p.nextStep)||'Nincs kijelölve']
  ];
  return heading('Esettanulmányok','Összehasonlítás','A kijelölt projektek tézis, paraméter, bizonyítási állapot és előrehaladás szerint vethetők össze.',link('Prezentáció az összevetésből','#/prezentacio?forras=osszevetes','dark'))+
    filterControls()+'<section class="panel">'+section('Összevetett projektek',chosen.size?'A bejelölt projektek jelennek meg, a szűréssel együtt.':'Kijelölés nélkül minden találat megjelenik.',act('Szűrés és kijelölés törlése','clear-all','','secondary compact'))+compareControls+'</section>'+
    '<section class="section">'+(projects.length?'<div class="table-wrap"><table class="matrix"><thead><tr><th>Szempont</th>'+
    projects.map(p=>'<th scope="col"><a class="text-link" href="'+projectPath(p.id)+'">'+tag(p.title)+'</a></th>').join('')+
    '</tr></thead><tbody>'+rows.map(([name,render])=>'<tr><th scope="row">'+tag(name)+'</th>'+
    projects.map(p=>'<td>'+render(p)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':empty('Jelenleg nincs projekt, amely megfelel a kijelölésnek és a szűrésnek.'))+'</section>';
}

function tasks() {
  const projects=filteredProjects();
  const items=projects.flatMap(p=>matchingProofs(p).filter(e=>e.status!=='Dokumentált'||filter.evidence==='Dokumentált').map(e=>({p,e})));
  const unlinked=projects.flatMap(p=>p.thesisIds.filter(id=>(!filter.thesis||id===filter.thesis)&&!p.evidence.some(e=>e.thesisId===id)).map(id=>({p,t:thesis(id)})));
  return heading('Dolgozatszerkesztés','Kutatási feladatok','Itt követhetők a hiányzó vagy részben alátámasztott állítások és a projektenként kijelölt következő lépések.')+
    filterControls()+'<section class="panel">'+section('Bizonyítási feladatok',items.length+' rögzített tétel'+(!filter.evidence&&unlinked.length?' · '+unlinked.length+' üres téziskapcsolat':''),act('Szűrők törlése','clear-filters','','secondary compact'))+
    ((items.length||(!filter.evidence&&unlinked.length))?items.map(({p,e})=>proofBlock(p,e,true)+
    '<p class="source"><a class="text-link" href="'+projectPath(p.id)+'?bizonyitas='+e.id+'">Ugrás a projekt bizonyításához</a></p>').join('')+
    (filter.evidence?'':unlinked.map(({p,t})=>'<article class="evidence">'+badge('Hiányzik','missing')+' '+tLink(t)+'<h4><a href="'+projectPath(p.id)+'">'+tag(p.title)+'</a></h4><p>A kapcsolt tézishez még nincs bizonyítás rögzítve.</p></article>').join('')):empty('A kiválasztott szűréshez nincs nyitott tétel.'))+'</section>'+
    '<section class="section">'+section('Következő kutatási és tervezési lépések','')+'<div class="document-list">'+projects.map(p=>'<article class="panel"><h3><a class="text-link" href="'+projectPath(p.id)+'">'+tag(p.title)+'</a></h3><p>'+tag(p.nextStep||'Nincs kijelölt következő lépés.')+'</p></article>').join('')+'</div></section>';
}

function resourceCards(resources) {
  return '<div class="document-list">'+resources.map(a=>'<article class="document-row">'+
    '<p class="source">'+tag(a.category)+'</p><div><h3><a class="text-link" href="'+tag(a.url)+'" target="_blank" rel="noopener noreferrer">'+tag(a.title)+'</a></h3>'+
    '<p>'+tag(a.detail)+'</p></div></article>').join('')+'</div>';
}

function materialsView() {
  const projects=data.projects.filter(p=>data.assets.some(a=>a.project_id===p.id));
  return heading('Dokumentáció','Források és anyagok','Kézirat, prezentáció, A3-as diagramok és a projektekhez kapcsolt anyagok.')+
    interactiveModels()+
    '<section>'+section('Kutatási dokumentumok','')+resourceCards(data.resources)+'</section>'+
    projects.map(p=>'<section class="section">'+section(p.title,'',link('Projekt megnyitása',projectPath(p.id)))+
      projectDocumentLinks(p.id)+
      '<div class="assets-grid">'+data.assets.filter(a=>a.project_id===p.id && !a.primary_document).map(a=>assetCard(a,p)).join('')+'</div></section>').join('');
}

function presentationSlides() {
  const { mode, project: pid, thesis: tid, scope }=presentation;
  const projects=(scope==='matrix'?filteredProjects().filter(p=>!chosen.size||chosen.has(p.id)):data.projects)
    .filter(p=>(!pid||p.id===pid)&&(!tid||p.thesisIds.includes(tid)));
  return projects.flatMap(p=>{
    const ids=p.thesisIds.filter(id=>!tid||id===tid);
    if (mode==='project') return [{p, rows:ids.map(id=>({t:thesis(id),ev:p.evidence.filter(e=>e.thesisId===id)}))}];
    return ids.flatMap(id=>{
      const ev=p.evidence.filter(e=>e.thesisId===id&&(scope!=='matrix'||matchingProofs(p).includes(e)));
      if (scope==='matrix' && (filter.evidence||filter.param) && !ev.length) return [];
      if (ev.length<2) return [{p, rows:[{t:thesis(id),ev}]}];
      return ev.map(e=>({p,rows:[{t:thesis(id),ev:[e]}]}));
    });
  });
}
function slideMarkup(slide,images=false) {
  const {p,rows}=slide;
  return '<article class="slide"><p class="eyebrow">'+tag([p.place,p.year,p.status].filter(Boolean).join(' · '))+'</p>'+
    '<h2>'+tag(p.title)+'</h2><p>'+tag(p.summary)+'</p>'+
    (images&&p.image?'<figure class="slide-image" style="margin-top:11px"><img src="'+tag(p.image)+'" alt="'+tag(p.title)+'"></figure>':'')+
    rows.map(({t,ev})=>{
      const ids=new Set(ev.flatMap(e=>e.pointIds));
      const points=p.points.filter(pt=>ids.has(pt.id));
      return '<section><h3>'+tag(label(t))+'</h3><blockquote class="quote">'+tag(t.text)+'</blockquote>'+
        '<div class="slide-grid"><div><h3>Vizsgálati pontok</h3>'+
        (points.length?'<ul class="slide-list">'+points.map(pt=>'<li><strong>'+tag(pt.name)+'</strong> · '+tag(pt.type.toLowerCase())+', '+tag(pt.level)+'. hierarchiaszint. '+tag(pt.detail)+'</li>').join('')+'</ul>':empty('Még nincs vizsgálati pont kapcsolva.'))+
        '</div><div><h3>Bizonyítás és értelmezés</h3>'+
        (ev.length?ev.map(e=>'<div class="evidence">'+badge(e.status,tone(e.status))+'<h4>'+tag(e.title)+'</h4><p>'+tag(e.interpretation)+'</p>'+sourceText(e.source)+'</div>').join(''):empty('Ehhez a tézishez még nincs bizonyítás rögzítve.'))+
        '</div></div></section>';
    }).join('')+sourceText('Kézirati hivatkozás · '+(p.source||'nincs megadva'))+'</article>';
}

function present() {
  const slides=presentationSlides();
  const current=Math.min(presentation.index,Math.max(0,slides.length-1));
  if (presentation.playing) {
    return '<div class="actions" style="justify-content:space-between"><div class="actions">'+act('Vissza a szerkesztéshez','exit-presentation')+
      '<span class="muted" aria-live="polite">'+(slides.length?current+1:0)+' / '+slides.length+'</span></div><div class="actions">'+
      '<button class="button secondary" type="button" data-action="prev-slide"'+(current===0?' disabled':'')+'>Előző</button>'+
      '<button class="button dark" type="button" data-action="next-slide"'+(current+1>=slides.length?' disabled':'')+'>Következő</button></div></div>'+
      (slides[current]?slideMarkup(slides[current]):empty('Nincs vetíthető dia.'));
  }
  return '<div class="present-controls">'+heading('Műhelyvita és bemutató','Prezentáció','Az összeállítás együtt mutatja a teljes tézist, az adott projekt vizsgálati pontjait és a bizonyítás értelmezését.',slides.length?act('Vetítés indítása','play-presentation','','dark'):'')+
    '<form class="filter-bar panel" id="present-options">'+
    menu('Elrendezés','mode',[['thesis','Tézis és bizonyítás szerint'],['project','Projektenként']],presentation.mode)+
    menu('Projekt','project',data.projects.map(p=>[p.id,p.title]),presentation.project,'Minden projekt')+
    menu('Tézis','thesis',data.theses.map(t=>[t.id,label(t)]),presentation.thesis,'Minden tézis')+
    menu('Kiválasztás','scope',[['all','Kutatási anyag'],['matrix','Az összevetés szűrése']],presentation.scope)+
    '</form><div class="actions">'+(slides.length?act('PDF mentése / nyomtatás','print')+act('Önálló HTML letöltése','download'):'')+
    '<span class="muted">'+slides.length+' '+(presentation.mode==='project'?'projektösszefoglaló':'dia')+'</span></div></div>'+
    (slides.length?'<p class="print-title">'+tag(researchTitle+' - '+researchSubtitle)+'</p>'+slides.map(s=>slideMarkup(s)).join(''):empty('A kiválasztott összeállítás üres.'));
}

function draw() {
  drawNav();
  document.body.classList.toggle('lecture-mode', route === 'eloadas');
  document.body.classList.toggle('present-mode',route==='prezentacio'&&presentation.playing);
  const views={
    '':overview, bevezeto:guideView, fogalmak:concepts, modszer:method, kovetkeztetesek:results, tezisek:()=>thesis(detail)?thesisView(thesis(detail)):argumentsView(),
    opponenciak:reviewsView, szakirodalom:literatureView,
    projektek:()=>project(detail)?projectView(project(detail)):projectList(),
    osszevetes:matrix, kutatas:tasks, anyagok:materialsView, prezentacio:present, eloadas:lectureView
  };
  main.classList.toggle('home',!route);
  const n=chapters.findIndex(c=>c[0]===route);
  const items=[['','Áttekintés'],...chapters,routes[3]];
  const step=(i,prev)=>'<a href="#/'+items[i][0]+'">'+(prev?'← ':'')+items[i][1]+(prev?'':' →')+'</a>';
  const pager=n<0?'':detail?'<nav class="pager">'+step(n+1,true)+step(n+2,false)+'</nav>':'<nav class="pager">'+step(n,true)+step(n+2,false)+'</nav>';
  main.innerHTML=(views[route]||overview)().replace(/(src|href)="\/(cover|jedlik|jedlik-concept|cmf|rev|dbc)\.webp"/g,'$1="/$2.webp?v=8"').replace(/(src|href)="\/(?!\/)/g,'$1="./')+pager+(!presentation.playing && route !== 'eloadas'?'<footer><a href="#/">Parametrikus struktúrák ↑</a><a href="#/anyagok">Források és anyagok →</a></footer>':'');
  const pageTitle=main.querySelector('h1')?.textContent?.trim().replace(/\s+/g,' ');
  document.title=route && pageTitle ? pageTitle+' · Gyulai Levente DLA' : researchTitle+' – '+researchSubtitle;
}
function navigate() {
  const [path,query]=location.hash.slice(1).split('?');
  const [, nextRoute='', nextDetail='']=(path||'/').split('/');
  route=nextRoute;
  detail=nextDetail;
  presentation.playing=false;
  const qs=new URLSearchParams(query);
  if (route==='prezentacio') {
    presentation.project=qs.get('projekt')||'';
    presentation.thesis=qs.get('tezis')||'';
    presentation.scope=qs.get('forras')==='osszevetes'?'matrix':'all';
    presentation.index=0;
  }
  draw();
  const point=qs.get('pont');
  const proof=qs.get('bizonyitas');
  if (route==='bevezeto' && qs.has('peldak')) document.getElementById('epiteszeti-peldak')?.scrollIntoView();
  else if (route==='fogalmak' && qs.has('formakiserletek')) document.getElementById('formakiserletek')?.scrollIntoView();
  else if (point||proof) document.getElementById((point?'point-':'proof-')+(point||proof))?.scrollIntoView();
  else window.scrollTo(0,0);
  main.focus({preventScroll:true});
}

async function downloadHtml() {
  const css=await fetch('./style.css').then(r=>r.text());
  const slides=presentationSlides();
  const cover='<header class="present-controls" style="padding:18px 0"><p class="eyebrow">Gyulai Levente · DLA-kutatás</p><h1>'+tag(researchTitle)+'</h1><p>'+tag(researchSubtitle)+'</p><p>Prezentációs összefoglaló · '+slides.length+' egység</p></header>';
  const content='<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+tag(researchTitle+' - '+researchSubtitle)+'</title><style>'+
    css+'</style></head><body><main>'+cover+'<p class="print-title">'+tag(researchTitle+' - '+researchSubtitle)+'</p>'+slides.map(s=>slideMarkup(s)).join('')+'</main></body></html>';
  const url=URL.createObjectURL(new Blob([content],{type:'text/html;charset=utf-8'}));
  const anchor=document.createElement('a');
  anchor.href=url;
  anchor.download='Gyulai_Levente_DLA_prezentacios_osszefoglalo.html';
  anchor.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
  notify('A prezentációs összefoglaló letöltése elindult.');
}

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});

main.addEventListener('change',event=>{
  const target=event.target;
  const surface=target.closest('form')?.id;
  if (target.dataset.compare) {
    if (target.checked) chosen.add(target.dataset.compare);
    else chosen.delete(target.dataset.compare);
    if (route==='osszevetes') draw();
    else { drawNav(); notify(chosen.size+' projekt az összevetésben.'); }
    return;
  }
  if (surface==='filters') filter[target.name]=target.value;
  else if (surface==='present-options') presentation[target.name]=target.value;
  else return;
  draw();
  main.querySelector('#'+surface)?.elements[target.name]?.focus({preventScroll:true});
});

document.addEventListener('click',async event=>{
  const button=event.target.closest('button[data-action]');
  if (!button||!data) return;
  const action=button.dataset.action, id=button.dataset.id;
  if (action==='jump-section') { const section=document.getElementById(id); if(section){ section.scrollIntoView({block:'start'}); const target=section.querySelector('h2')||section.nextElementSibling?.querySelector('h2')||section; target.tabIndex=-1; target.focus({preventScroll:true}); } return; }
  if (action==='clear-filters'||action==='clear-all') {
    filter={};
    if (action==='clear-all') chosen.clear();
    draw();
  } else if (action==='toggle-compare') {
    if (chosen.has(id)) { chosen.delete(id); notify('A projekt kivéve az összevetésből.'); }
    else { chosen.add(id); notify('A projekt hozzáadva az összevetéshez.'); }
    draw();
  } else if (['play-presentation','exit-presentation','prev-slide','next-slide'].includes(action)) {
    if (action==='play-presentation') { presentation.playing=true; presentation.index=0; }
    if (action==='exit-presentation') presentation.playing=false;
    if (action==='prev-slide') presentation.index=Math.max(0,presentation.index-1);
    if (action==='next-slide') presentation.index=Math.min(presentationSlides().length-1,presentation.index+1);
    draw();
    window.scrollTo(0,0);
    main.focus({preventScroll:true});
  } else if (action==='print') window.print();
  else if (action==='download') {
    try { await downloadHtml(); } catch { notify('Az export sikertelen. A művelet újraindítható.'); }
  }
});

document.addEventListener('keydown',event=>{
  if (route === 'eloadas' && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
    const index = lectureChapter();
    if (event.key === 'Escape') {
      event.preventDefault();
      location.hash = main.querySelector('.lecture-controls a').hash;
    }
    const offset = { ArrowLeft:-1, ArrowRight:1 }[event.key];
    if (offset) {
      event.preventDefault();
      const next = slideStarts[index + offset];
      if (next) location.hash = '#/eloadas/' + next;
    }
    return;
  }
  if (!presentation.playing||route!=='prezentacio'||event.target.matches('input,textarea,select')) return;
  const actions={Escape:'exit-presentation',ArrowLeft:'prev-slide',ArrowRight:'next-slide'};
  const action=actions[event.key];
  if (action) { event.preventDefault(); main.querySelector('[data-action='+action+']')?.click(); }
});

try {
  data=await api('./data.json');
  window.addEventListener('hashchange',navigate);
  navigate();
} catch (error) {
  main.innerHTML=heading('DLA kutatótér','Nem sikerült betölteni az anyagot',error.message)+link('Újrapróbálás','./');
}

