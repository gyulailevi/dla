export const thesisGuide = {
  t1: {
    example: 'A révtervben a fedés szerkesztését a forgalmi irányok is alakították. A vitorlamotívum a hajózásra utaló döntés volt. A 2017-es Tabán-kísérletben eleve parametricista formai szándék vezette a modellezést.',
    finding: 'A saját hozzájárulás az összehasonlítható stílusteszt. A négy saját esettanulmányban és a Tabán-kísérletben ugyanazt a kérdést lehet feltenni a formai jegyek eredetéről.',
    projects: ['rev', 'taban'],
    source: '7.3.5. alfejezet és 13. fejezet, a formai jegyek eredetét vizsgáló F blokk'
  },
  t2: {
    example: 'A kórház tervében a működés és a terep vezette a tömegalakítást. A révnél a nádas léptéke és Dianóczky meglévő héjszerkezetei is elsőrendű szempontok voltak.',
    finding: 'A négy paraméter-térkép első szintű tételei közül a javított értekezés 18-ból 15-öt sorol a mérhető kategóriába. Ez a szám a szempontok darabszámát jelöli. Azt, hogy melyik mennyire alakította a végeredményt, ebből az arányból nem lehet megállapítani.',
    projects: ['dbc', 'rev'],
    source: '7.3.5. alfejezet és 13. fejezet, paramétertáblák'
  },
  t3: {
    example: 'A révnél a terepszintkülönbséghez igazodott a peron magassága és a fedés alapvonala. Tihanyban a kőépület karaktere az anyagválasztást vezette. Szántódon az új beépítés eltartása a meglévő vasbeton héjszerkezetű várótól tervezői döntés volt.',
    finding: 'A révpályázat bemutatja, hogyan van jelen ugyanabban a tervben egy közvetlen modellkapcsolat és egy történeti vagy kulturális adottság építészeti értelmezése.',
    projects: ['rev'],
    source: '6.3. és 7.3.3. alfejezet, 13.4. melléklet'
  },
  t4: {
    example: 'A CMF terve benapozási szempontok szerint változó lamellakiosztást használ. A révtervben a vitorla és a kapu tudatosan jelentést hordozó motívum. A Bee’ah-székház külső példa arra, hogy a környezeti válasz és a parametricista formanyelv együtt is megjelenhet.',
    finding: 'A négy projektben a rendszerek összehangolása modellkapcsolatokra támaszkodott. Ahol ikonikus motívum jelent meg, annak jelentését tervezői döntés adta. Az 1. tézis a vizsgálat eszközét, a 4. tézis a projektek összevetésének eredményét fogalmazza meg.',
    projects: ['cmf', 'rev'],
    source: '3.3.3., 4.1.2. és 7.3.5. alfejezet'
  },
  t5: {
    example: 'A Jedlik aulájában a sprinkler-rendszer költségvonzata miatt elmaradt a tervezett rétegragasztott fa tartóváz. A megvalósult épületben a függesztett fehér bordázat adja a látható ritmust, a teherhordást a megvalósult tartószerkezet biztosítja.',
    finding: 'A megvalósult aula megőrizte a bordázat rendjét, a felülvilágítót és az egybefüggő közösségi teret. A koncepcióterv és a megvalósulás összevetése mutatja meg az eljárás építészeti tanulságát. Gyulai Levente saját munkája az aula koncepciójához, geometriai modelljéhez és látványterveihez kapcsolódik.',
    projects: ['jedlik'],
    source: '7.3.4. alfejezet és 13.5. melléklet'
  }
};

export const projectGuide = {
  dbc: ['Hogyan szervezhető össze egy nagy kórház működése a dombos tereppel?', 'A traktusmélység, a raszter és a működési kapcsolatok adták a terv kiindulását. Az átriumok alakja és a kígyómotívum építészeti döntésből született.', 'A harmadik díjas pályázat a tervezési összefüggéseket mutatja be. A tényleges működés megvalósulás esetén vizsgálható.'],
  cmf: ['Hogyan kapcsolódik össze a laborok rendje és a homlokzat kialakítása?', 'A laborraszter a belső rendet, a napfény vizsgálata az árnyékolók kiosztását alakította. A lamellák szögét és sűrűségét tervezői mérlegelés pontosította.', 'A pályázati anyag bemutatja a kialakítás logikáját. A benapozás vizsgálatához számszerű eredményt a pályázati dokumentáció nem közöl.'],
  rev: ['Hogyan szervezhető együtt az áthaladás, a várakozás és a két part eltérő karaktere?', 'A forgalmi irányok a raszter és a fedés szerkesztését, a terepszint a peronok magasságát alakította. A meglévő épületek és a nádas léptéke a változatok építészeti értékelését vezették.', 'A paraméter-térkép rögzíti ezeket a kapcsolatokat. A korabeli előtte–utána modellállapotok és pontos módosítási értékek nem szerepelnek a mellékletben.'],
  jedlik: ['Hogyan alakítható ki világos, egységes közösségi tér egy meglévő épületben?', 'A meglévő épület tengelye, a kiinduló felület, a fesztáv és a támaszok helye kötött volt. Az átlós háló pontsűrűségének módosításával változott a bordakiosztás. A profilméretet szakági statikai méretezés pontosította.', 'A megvalósult aula a téralkotó szándék fennmaradását mutatja. A pedagógusok és az intézményvezetés visszajelzése informális. A LEED Gold előzetes belső pontbecslésre utalt, hivatalos minősítés nem készült.'],
  taban: ['Mi történik, ha a tervezés tudatosan egy stílus formai elveiből indul ki?', 'A 2017-es kísérletben a parametricista formanyelv előzetes tervezői célként jelent meg. A kísérlet összehasonlítási alapot ad a stílusteszthez.']
};

export const reviews = [
  {
    id: 'andor',
    name: 'Wesselényi-Garay Andor',
    summary: 'A bírálat a saját kutatási eredmény pontosabb megfogalmazását és a hozzá vezető tervezői döntések részletesebb dokumentálását kérte. A bíráló tíz kérdést adott, a szerző mindegyikre válaszolt.',
    reviewUrl: 'https://drive.google.com/file/d/1F6VYHvjtyu6QM7PjvpsrLXXsAM8v4rQ0/view',
    responseUrl: 'https://drive.google.com/file/d/1X6TtPg5KrqRGE7FSPEB7fB9wwNDmQt1V/view',
    topics: [
      ['Mit jelent a parametrikus, az algoritmikus és a generatív tervezés?', 'Egy arányosan változó ablak példája megmutatja a parametrikus függőséget. A Jedliknél a pontsűrűség és a bordakiosztás kapcsolata parametrikus. A felület szeletelése, a metszésvonalak görbévé alakítása és a bordaprofil kihúzása követhető algoritmikus műveletsor, amely különböző bordázatokat állít elő.', '3. fejezet, 13.5. melléklet'],
      ['Mi a topológia, és mit jelent a mező a saját munkákban?', 'A topológia azt írja le, mely pontok, élek és felületek kapcsolódnak a modellben. Egy mező helyről helyre változó értékeket ír le. A CMF-nél az eltérő benapozás az árnyékolók kiosztásához adott támpontot. A válasz ettől elkülöníti a kifejezések építészeti értelmezését, például Stan Allen mezőszemléletét.', '4. fejezet, 13.3. melléklet'],
      ['Melyik Deleuze-i gondolat kapcsolódik a kutatáshoz?', 'A redő a folytonos formai változás, az objectile a közös szabályból létrejövő változatok családjának értelmezéséhez ad elméleti támpontot. A dolgozat Greg Lynn építészeti olvasatán keresztül kapcsolódik Deleuze-höz.', 'Fogalmi és elméleti háttér'],
      ['Mit változtatott a Jedlik kísérletében, és mi indokolta a választást?', 'A felület, a tengely, a támaszok és a fesztáv adottak voltak. A hálópontok sűrűsége módosította a bordakiosztást. A változatokat anyagigény, szerkezeti szempontok és bevilágítás alapján mérlegelték. A kézirat a választott kiosztást és a szempontokat rögzíti. A két elvetett változathoz külön összehasonlító értékek és részletes indoklás hiányoznak.', '13.5. melléklet', 'jedlik'],
      ['Mely kapcsolatok követhetők a révterv modelljében?', 'A forgalmi irányok a rasztert és a fedés ívét, a gyalogos- és járműforgalom szétválasztása a peronokat és várókat alakította. A terepszintkülönbség a peronmagasság és a fedési alapvonal bemenete volt. A melléklet a kapcsolatokat közli. Az egykori változtatások pontos értékei és előtte–utána állapotai hiányoznak.', '13.4. melléklet', 'rev'],
      ['Mi lett modellváltozó a helyi adottságokból?', 'A révnél a terepszint és a forgalmi irányok közvetlenül hatottak a geometriára. A nádas léptéke és a meglévő épületek karaktere a változatok értékelését vezette. Tihanyban ez az anyagválasztásban, Szántódon a fa felületekben és a várótól való eltartásban is megjelent.', '6.3. és 7.3.3. alfejezet, 13.4. melléklet', 'rev'],
      ['Mi maradt meg a Jedlik eredeti téralkotó szándékából?', 'A sprinkler-rendszer költségvonzata miatt elmaradt a tervezett fa tartóváz. A fehér függesztett bordázat megőrizte a tér ritmusát, a nagy felülvilágító és az egységes aula tere fennmaradt. Az eredetileg a fa bordákra szánt teherhordó szerepet a megvalósult tartószerkezet látja el.', '7.3.4. alfejezet és 13.5. melléklet', 'jedlik'],
      ['Hol jelenik meg a szerző saját formai preferenciája?', 'A feladat kötöttsége, a Cinema 4D műveletei és a szerző korábbi kísérletei együtt alakították a tervváltozatokat. Az összefüggő felületek és folyamatos átmenetek preferenciát jeleznek. A révnél a vitorla és a kapu tudatosan választott motívum.', '7.3. alfejezet', 'taban'],
      ['Milyen bizonyíték áll a teljesítményállítások mögött?', 'A válasz külön kezeli a tervezési adatokat, a vizsgálatokat és a tervezői mérlegelést. A Jedliknél a profilméret statikai méretezése szakági ellenőrzés volt. A LEED Gold előzetes belső pontbecslésre utalt, hivatalos minősítés nem készült. A három pályázat várt működése megvalósulás esetén ellenőrizhető.', 'Szerzői válasz, 9. pont', 'jedlik'],
      ['Miben áll az öt új tézis saját eredménye?', 'Az első tézis a stílustesztet, a második a tervezési prioritások vizsgálatát emeli ki. Az ötödik a mestermunka fő művén, a Jedlik auláján követi, hogyan alakult át a szerkezet, miközben a bordázat rendje és a fényre épülő téralkotó szándék tovább élt.', '9.2. alfejezet és 13. fejezet']
    ]
  },
  {
    id: 'deodath',
    name: 'Zuh Deodáth',
    summary: 'A bírálat a stílus fogalmát, a két alapfogalom kapcsolatát, a helyi előzményeket és a meglévő épületek használói tapasztalatát vizsgálta. Az eredeti négy tézisnél pontosabban kérte megnevezni a szerző saját hozzájárulását.',
    reviewUrl: 'https://drive.google.com/file/d/1JiHeajG3Nwhoh6t3ZvtX8dI7kvGRjKYb/view',
    responseUrl: 'https://drive.google.com/file/d/1wTT3SRJAfoUpi-zLefOvqX52kJ3NA9zi/view',
    topics: [
      ['Milyen értelemben stílus a parametricizmus?', 'A dolgozat a stílust felismerhető és továbbvihető formai megoldások körének nevezi. Schumacher programjában irányelvek jelölik ki az ajánlott és a kerülendő megoldásokat. A „normatív” jelző itt a programon belüli irányelvekre vonatkozik.', '3. fejezet'],
      ['Hogyan függ össze a parametrikus tervezés és a parametricizmus?', 'A bírálat feltételesen felveti a fogalmi bennfoglalást. A válasz a módszer és a stílusprogram kapcsolatát rögzíti. Schumacher programja parametrikus eszközökre épít, és saját formai és szervezési elveket ad az alkalmazásukhoz. Ugyanezek az eszközök más építészeti szándékokat is szolgálhatnak. A szerző pontosított megnevezése „stílusként megfogalmazott kutatási program”.', '2. fejezet'],
      ['Miért fontos Csete György és a Pécs Csoport?', 'A Fullerrel foglalkozó rész hazai kitekintéssel bővült. Csete György és a Pécs Csoport példája a szerkezeti gondolkodás és a helyhez való kapcsolódás együttesét mutatja. A válasz a Hajlék-kiállítás 1987-es katalógusára hivatkozik.', 'Történeti előzmények, a Fullerrel foglalkozó rész'],
      ['Mit tudunk a Bálna és a Jedlik használatáról?', 'A Bálna elemzése a Közraktárak és az új üveghéj illesztését tárgyalja, használói felmérést a dolgozat nem közöl. A Jedliknél a meglévő tengely geometriai kötöttség lett. A fényről, komfortról és térkapcsolatokról kapott visszajelzések informálisak. Egy későbbi vizsgálat felújításnál a korábbi és a jelenlegi használatot, új épületnél a tervezési célokat és a használatot vethetné össze.', '3.3.3. és 7.3.4. alfejezet, 8. fejezet', 'jedlik'],
      ['Hogyan vált követhetőbbé a dolgozat szerkezete?', 'A dolgozat elején a „Mestermunka és szerzőség” rész megnevezi a négy művet és a saját hozzájárulást. A MAXXI és a Heydar Aliyev Központ példája a korabeli újdonság magyarázatával bővült. A bevezetés folyó szöveggé alakult, a teljes nyelvi átfésülést a válasz a végleges beadásig vállalja.', 'Mestermunka és szerzőség, 4.1. alfejezet'],
      ['Mit visz tovább az új tézisrendszer a korábbi négy állításból?', 'Az új 1. tézis a szakirodalmi előzményekre építve a saját stílustesztet mutatja be. Az új 1. és 4. tézis a formai döntések és a stílusprogram kapcsolatát fejti ki. A követhető modellkapcsolatok gondolatát az új 5. tézis a Jedlik megvalósult példáján bontja ki. A kritikai regionalizmus a hely értelmezéséhez, a modell a kiválasztott relációk követéséhez ad eszközt.', '6.3. és 9.2. alfejezet', 'jedlik']
    ]
  }
];
