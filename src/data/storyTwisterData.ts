/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StoryFactCard {
  id: string;
  badge: string;
  title: string;
  funFact: string;
  mustIncludePrompt: string;
  suggestedKeywords: string[];
}

export interface StoryTwisterTheme {
  id: string;
  title: string;
  emoji: string;
  ageNote: string;
  accentGradient: string;
  borderColor: string;
  openingScene: string;
  settingGoal: string;
  factCards: StoryFactCard[];
}

export const STORY_TWISTER_THEMES: StoryTwisterTheme[] = [
  {
    id: 'viking',
    title: 'Tidsreise til Vikingtiden',
    emoji: '⛵',
    ageNote: 'Historie & Mytologi · 1 min per runde',
    accentGradient: 'from-amber-500 via-orange-500 to-rose-500',
    borderColor: 'border-amber-400/60',
    openingScene:
      'Tidsmaskinen lander med et sprut i fjæresteinene ved Kaupang år 932 e.Kr. Tåken letter, og dere ser et 22 meter langt drageskip som akkurat skal legge fra kai – og høvdingen tror dere er et nytt mannskap fra et fjernt rike!',
    settingGoal: 'Kom dere gjennom toktet uten å avsløre at dere kommer fra fremtiden!',
    factCards: [
      {
        id: 'vk-1',
        badge: 'Fakta-kort #1 · Personlig pleie',
        title: 'Vikinger var renere enn sitt rykte!',
        funFact:
          'Arkeologer har funnet flere kammer, pinsetter og øreskjeer i vikinggraver enn sverd! Lørdag heter faktisk «laugardagr» – altså vaskedagen.',
        mustIncludePrompt: 'Neste person/gruppe MÅ få inn en kam eller vaskedag i sin del av historien!',
        suggestedKeywords: ['kam', 'vask', 'lørdag', 'ren', 'skjegg'],
      },
      {
        id: 'vk-2',
        badge: 'Fakta-kort #2 · Navigasjon',
        title: 'Solstein avslørte sola bak skyene',
        funFact:
          'Når skyene dekket himmelen over Nord-Atlanteren, holdt vikingene opp gjennomsiktig kalkspat-krystall (solstein) for å se polarisert lys og finne kursen.',
        mustIncludePrompt: 'Neste person/gruppe MÅ bruke en glitrende solstein for å finne veien!',
        suggestedKeywords: ['solstein', 'krystall', 'tåke', 'kurs', 'skyer'],
      },
      {
        id: 'vk-3',
        badge: 'Fakta-kort #3 · Hjelmer uten horn!',
        title: 'Myteknuser: Ingen horn på hjelmen',
        funFact:
          'Ekte vikinghjelmer hadde ALDRI horn – horn ville vært kjempedumt i kamp og ble funnet opp til en opera på 1800-tallet. Bare én komplett vikinghjelm er funnet i Norge (Gjermundbu).',
        mustIncludePrompt: 'Neste person/gruppe MÅ ha med en misforståelse om hjelmer uten horn!',
        suggestedKeywords: ['hjelm', 'horn', 'jern', 'opera'],
      },
      {
        id: 'vk-4',
        badge: 'Fakta-kort #4 · Skriftspråk',
        title: 'Hemmelige beskjeder i Futhark-runer',
        funFact:
          'Vikingene brukte ikke penn og papir, men skar 16 rette runetegn inn i trepinner (runekjevler). Noen runer i Bergen sier ting som «Gyda ber deg komme hjem!»',
        mustIncludePrompt: 'Neste person/gruppe MÅ risse inn eller finne en morsom runebeskjed på en trepinne!',
        suggestedKeywords: ['rune', 'trepinne', 'skjære', 'beskjed'],
      },
      {
        id: 'vk-5',
        badge: 'Fakta-kort #5 · Handel & Sølv',
        title: 'Hakkelsølv og arabiske mynter',
        funFact:
          'Vikingene brukte ikke bare mynter etter bilde – de veide sølv på skålvekt og klippet armringer i biter («hakkelsølv»). Over 80 000 arabiske sølvmynter er funnet i Norden!',
        mustIncludePrompt: 'Neste person/gruppe MÅ betale eller bytte med noe veid på en liten skålvekt!',
        suggestedKeywords: ['sølv', 'vekt', 'armring', 'mynt', 'bytte'],
      },
      {
        id: 'vk-6',
        badge: 'Fakta-kort #6 · Langskipets magi',
        title: 'Bare én meter dypt!',
        funFact:
          'Viking skip var så lette og fleksible at de kunne seile over dypt hav OG gli rett opp på grunne strender eller bæres over land på ruller.',
        mustIncludePrompt: 'Neste person/gruppe MÅ la skipet gjøre en overraskende manøver på grunt vann eller land!',
        suggestedKeywords: ['skip', 'strand', 'årer', 'seil', 'grunt'],
      },
    ],
  },
  {
    id: 'mars',
    title: 'Overlevelse på Mars',
    emoji: '🪐',
    ageNote: 'Romfart & Fysikk · 1 min per runde',
    accentGradient: 'from-rose-500 via-orange-500 to-amber-400',
    borderColor: 'border-rose-400/60',
    openingScene:
      'Alarmsirenen blinker i Kuppel 4 på Marsbasen! En støvstorm har blåst over solcelleparken, og kommandøren roper over radioen: «Vi må dyrke mat, skaffe oksygen og reparere roveren før solnedgang!»',
    settingGoal: 'Hold basen i live og send nødmelding tilbake til jorda!',
    factCards: [
      {
        id: 'mr-1',
        badge: 'Fakta-kort #1 · Tyngdekraft',
        title: 'Du veier bare 38 % på Mars!',
        funFact:
          'På Mars er tyngdekraften bare 38 % av jordas. Hvis du veier 60 kg på jorda, føles du som 23 kg der – og kan hoppe nesten tre ganger så høyt!',
        mustIncludePrompt: 'Neste deltaker MÅ beskrive eller tegne et kjempestort superhopp i Mars-støvet!',
        suggestedKeywords: ['hopp', 'lett', 'tyngdekraft', 'sveve', '38'],
      },
      {
        id: 'mr-2',
        badge: 'Fakta-kort #2 · Oksygenfabrikk',
        title: 'MOXIE lager pusteluft av CO₂',
        funFact:
          'Mars-atmosfæren består av 95 % CO₂. NASAs eksperiment MOXIE på roveren Perseverance klarte faktisk å gjøre CO₂ om til rent oksygen på Mars!',
        mustIncludePrompt: 'Neste deltaker MÅ redde lufta ved å starte en CO₂-til-oksygen-maskin!',
        suggestedKeywords: ['oksygen', 'co2', 'puste', 'maskin', 'tank'],
      },
      {
        id: 'mr-3',
        badge: 'Fakta-kort #3 · Blå solnedgang',
        title: 'Solnedgangen på Mars er BLÅ!',
        funFact:
          'Mens himmelen på Mars er rustrød midt på dagen på grunn av jernstøv, blir solnedgangen kjølig blå fordi fint støv sprer rødt lys bort fra solskiven.',
        mustIncludePrompt: 'Neste deltaker MÅ nevne eller fargelegge en blå solnedgang over krateret!',
        suggestedKeywords: ['blå', 'solnedgang', 'støv', 'himmel'],
      },
      {
        id: 'mr-4',
        badge: 'Fakta-kort #4 · Iskald natt',
        title: 'Minus 63 °C i snitt (og ned mot −125 °C)',
        funFact:
          'Mars ligger lenger fra sola og har tynn luft, så varmen forsvinner superfort om natten. Vannet finnes hovedsakelig som is under støvet.',
        mustIncludePrompt: 'Neste deltaker MÅ finne en smart måte å smelte underjordisk is eller holde varmen på!',
        suggestedKeywords: ['kulde', 'is', 'varme', 'drakt', 'fryse'],
      },
      {
        id: 'mr-5',
        badge: 'Fakta-kort #5 · Et døgn = Sol',
        title: 'En Mars-dag varer 24 timer og 39 minutter',
        funFact:
          'Ett døgn på Mars kalles en «Sol», og et Mars-år tar hele 687 jorddager – nesten dobbelt så lenge mellom hver bursdag!',
        mustIncludePrompt: 'Neste deltaker MÅ ha med en spøk eller kommentar om tidsforskjellen eller bursdag!',
        suggestedKeywords: ['sol', 'tid', 'bursdag', 'minutter', 'klokke'],
      },
      {
        id: 'mr-6',
        badge: 'Fakta-kort #6 · Hydroponisk drivhus',
        title: 'Planter uten jord',
        funFact:
          'Mars-jorden inneholder salter kalt perklorater som er giftige for planter. Derfor dyrker astronauter salat og poteter i næringsrikt vann (hydroponikk) under lilla LED-lys!',
        mustIncludePrompt: 'Neste deltaker MÅ få inn drivhuset med lilla lys og rasktvoksende planter!',
        suggestedKeywords: ['drivhus', 'salat', 'potet', 'lilla', 'vann'],
      },
    ],
  },
  {
    id: 'dyphav',
    title: 'Ekspedisjon i Dyphavet',
    emoji: '🐙',
    ageNote: 'Marinbiologi & Trykk · 1 min per runde',
    accentGradient: 'from-cyan-500 via-blue-600 to-indigo-600',
    borderColor: 'border-cyan-400/60',
    openingScene:
      'Mini-ubåten «Benthos» glir gjennom stummende mørke på 3 800 meters dyp. Lyskasterne fanger et merkelig blågrønt lys i dypet – dere er inne i midnattssonen der ingen solstråle noensinne når ned!',
    settingGoal: 'Utforsk havbunnen, dokumenter ukjente arter og kom trygt tilbake til overflaten!',
    factCards: [
      {
        id: 'dh-1',
        badge: 'Fakta-kort #1 · Levende neonlys',
        title: 'Bioluminescens: 76 % lyser selv!',
        funFact:
          'Over tre fjerdedeler av dyphavsdyr lager sitt eget kalde lys via kjemiske reaksjoner i kroppen – både for å lokke bytte, skremme fiender og kommunisere.',
        mustIncludePrompt: 'Neste deltaker MÅ la et selvlysende dyr dukke opp utenfor ubåtvinduet!',
        suggestedKeywords: ['lyse', 'gløde', 'blå', 'marulk', 'manet'],
      },
      {
        id: 'dh-2',
        badge: 'Fakta-kort #2 · Knusende trykk',
        title: 'Som 50 jumbojets oppå én bil!',
        funFact:
          'I Marianegropen (11 km dypt) er trykket over 1 000 ganger høyere enn ved havoverflaten. Dyphavsfisk har geleaktige kropper uten luftblære for å ikke bli klemt flate.',
        mustIncludePrompt: 'Neste deltaker MÅ teste ubåtens trykkventil eller sende en isopor-kopp utenfor så den krymper!',
        suggestedKeywords: ['trykk', 'krympe', 'ventil', 'kopp', 'knuse'],
      },
      {
        id: 'dh-3',
        badge: 'Fakta-kort #3 · Svarte skorsteiner',
        title: 'Liv uten sollys ved 400 °C!',
        funFact:
          'Ved hydrotermiske skorsteiner på havbunnen lever rørormer og reker helt uten sollys – bakterier lager energi direkte av svovelgasser (kjemosyntese).',
        mustIncludePrompt: 'Neste deltaker MÅ navigere forbi en kokvarm «svart skorstein» på havbunnen!',
        suggestedKeywords: ['skorstein', 'bobler', 'varm', 'rørorm', 'svovel'],
      },
      {
        id: 'dh-4',
        badge: 'Fakta-kort #4 · Kjempeøyne',
        title: 'Blekksprutøyne på størrelse med fotballer!',
        funFact:
          'Kjempeblekkspruten kan bli opptil 13 meter lang og har øyne på størrelse med middagstallerkener eller fotballer for å fange opp svake lysglimt i dypet.',
        mustIncludePrompt: 'Neste deltaker MÅ møte eller fange et glimt av et gigantisk øye i mørket!',
        suggestedKeywords: ['øye', 'blekksprut', 'tentakkel', 'fotball'],
      },
      {
        id: 'dh-5',
        badge: 'Fakta-kort #5 · Hvalfall-oase',
        title: 'En død hval skaper økosystem i 50 år',
        funFact:
          'Når en stor hval synker til bunnen, blir den en festbuffet som nærer hundrevis av dyrearter på havbunnen i flere tiår!',
        mustIncludePrompt: 'Neste deltaker MÅ oppdage en overraskende livs-oase på sandbunnen!',
        suggestedKeywords: ['oase', 'bunnen', 'krabbe', 'ben', 'samfunn'],
      },
    ],
  },
  {
    id: 'renessanse',
    title: 'Oppfinnerverkstedet i Firenze 1504',
    emoji: '⚙️',
    ageNote: 'Kunst, Oppfinnelser & Matematikk · 1 min per runde',
    accentGradient: 'from-yellow-500 via-amber-500 to-emerald-500',
    borderColor: 'border-yellow-400/60',
    openingScene:
      'Dere tråkker inn i Leonardo da Vincis rotete verksted i Firenze! På arbeidsbordet ligger tannhjul i tre, halvferdige vinger, pigmentfarger av knust lapis lazuli og skissebøker fulle av speilvendt skrift.',
    settingGoal: 'Fullfør oppfinnelsen før hertugen kommer på inspeksjon om noen minutter!',
    factCards: [
      {
        id: 'rn-1',
        badge: 'Fakta-kort #1 · Speilskrift',
        title: 'Leonardo skrev baklengs!',
        funFact:
          'Da Vinci var venstrehendt og skrev nesten alle notatbøkene sine speilvendt fra høyre mot venstre – kanskje for å unngå blekkflekker på hånden eller holde ideer hemmelige!',
        mustIncludePrompt: 'Neste deltaker MÅ skrive eller tegne et ord/hint som må leses i speil!',
        suggestedKeywords: ['speil', 'baklengs', 'blekk', 'notatbok'],
      },
      {
        id: 'rn-2',
        badge: 'Fakta-kort #2 · Dyrt blått støv',
        title: 'Blåfarge dyrere enn gull!',
        funFact:
          'Ultramarin-blått ble laget ved å knuse edelsteinen lapis lazuli helt fra Afghanistan. Kun de rikeste oppdragsgiverne hadde råd til blå kapper på maleriene.',
        mustIncludePrompt: 'Neste deltaker MÅ blande eller bruke den kostbare blåfargen til noe uventet!',
        suggestedKeywords: ['blå', 'ultramarin', 'farge', 'maling', 'edelstein'],
      },
      {
        id: 'rn-3',
        badge: 'Fakta-kort #3 · Flydrømmen',
        title: 'Ornitopter-vinger og fallskjerm',
        funFact:
          'Leonardo studerte fugler og flaggermus nøye og tegnet både helikopter-skruer, flyvinger og en pyramideformet fallskjerm som faktisk fungerte da den ble testet i år 2000!',
        mustIncludePrompt: 'Neste deltaker MÅ teste en flygemaskin eller fallskjerm fra taket av verkstedet!',
        suggestedKeywords: ['vinger', 'fly', 'fallskjerm', 'vind', 'himmel'],
      },
      {
        id: 'rn-4',
        badge: 'Fakta-kort #4 · Perspektiv',
        title: 'Forsvinningspunktet ga 3D på flatt papir',
        funFact:
          'Under renessansen oppdaget arkitekter sentralperspektivet: ved å la alle linjer møtes i ett punkt på horisonten så flate vegger plutselig ut som ekte dybde.',
        mustIncludePrompt: 'Neste deltaker MÅ bruke et optisk triks eller perspektivtegning for å imponere hertugen!',
        suggestedKeywords: ['perspektiv', 'linje', 'dybde', 'illusjon', 'maleri'],
      },
      {
        id: 'rn-5',
        badge: 'Fakta-kort #5 · Tannhjul & Robot',
        title: 'Renessansens mekaniske ridder',
        funFact:
          'Rundt 1495 designet Leonardo en mekanisk ridder drevet av trinser og kabler som kunne reise seg, vinke med armene og åpne hjelmen!',
        mustIncludePrompt: 'Neste deltaker MÅ vekke til live en mekanisk oppfinnelse med tannhjul og snorer!',
        suggestedKeywords: ['robot', 'ridder', 'tannhjul', 'snor', 'mekanisk'],
      },
    ],
  },
  {
    id: 'amazonas',
    title: 'Jungeldetektiver i Amazonas',
    emoji: '🦜',
    ageNote: 'Økologi & Symbiose · 1 min per runde',
    accentGradient: 'from-emerald-500 via-green-500 to-teal-500',
    borderColor: 'border-emerald-400/60',
    openingScene:
      'Regndråpene trommer mot enorme bananblader mens flåten deres glir inn i en sideelv til Amazonas. Dere har fått i oppdrag av biologene å finne en sjelden medisinplante før kveldsmørket faller på.',
    settingGoal: 'Dokumenter 4 utrolige samspill i naturen uten å skade regnskogen!',
    factCards: [
      {
        id: 'am-1',
        badge: 'Fakta-kort #1 · Soppdyrker-maur',
        title: 'Bladskjærermaur var bønder før oss!',
        funFact:
          'Bladskjærermaurene spiser faktisk IKKE bladene de klipper opp! De drar bladbitene ned i tuen for å gjødsle en spesiell sopp som er maurenes hovedmat.',
        mustIncludePrompt: 'Neste deltaker MÅ følge eller hjelpe en lang rekke bladskjærermaur på stien!',
        suggestedKeywords: ['maur', 'blad', 'sopp', 'sti', 'bære'],
      },
      {
        id: 'am-2',
        badge: 'Fakta-kort #2 · Sahara gir næring til Amazonas!',
        title: 'Flygende sandstøv over Atlanterhavet',
        funFact:
          'Hvert år blåser vinden millioner av tonn støv rikt på fosfor fra Sahara-ørkenen i Afrika tvers over Atlanterhavet og gjødsler trærne i Amazonas!',
        mustIncludePrompt: 'Neste deltaker MÅ peke mot himmelen og fortelle om støvet fra Afrika som gir trærne mat!',
        suggestedKeywords: ['sahara', 'støv', 'vind', 'fosfor', 'trær'],
      },
      {
        id: 'am-3',
        badge: 'Fakta-kort #3 · Rosa elvedelfiner',
        title: 'Elvedelfiner med bøyelig nakke',
        funFact:
          'I Amazonas lever det rosa elvedelfiner (Boto). I motsetning til havdelfiner kan de bøye nakken til siden for å snirkle seg mellom oversvømte trestammer!',
        mustIncludePrompt: 'Neste deltaker MÅ få besøk av en nysgjerrig rosa elvedelfin ved båten!',
        suggestedKeywords: ['rosa', 'delfin', 'elv', 'båt', 'svømme'],
      },
      {
        id: 'am-4',
        badge: 'Fakta-kort #4 · Dovendyrets økosystem',
        title: 'Møll og grønne alger bor i pelsen!',
        funFact:
          'Dovendyr beveger seg så sakte at grønne alger vokser i pelsen deres og gir perfekt kamuflasje – og spesielle møll bor fast i pelsen som et eget minisamfunn!',
        mustIncludePrompt: 'Neste deltaker MÅ spotte et dovendyr med grønn algepels høyt oppe i kronetaket!',
        suggestedKeywords: ['dovendyr', 'alger', 'grønn', 'tre', 'sakte'],
      },
    ],
  },
  {
    id: 'klima2050',
    title: 'Operasjon Grønn By 2045',
    emoji: '⚡',
    ageNote: 'Klima & Fremtidsteknologi · 1 min per runde',
    accentGradient: 'from-teal-400 via-emerald-500 to-cyan-500',
    borderColor: 'border-teal-400/60',
    openingScene:
      'Velkommen til år 2045! Dere er ungdomsrådet som har fått nøkkelen til å redesigne et gammelt industriområde til verdens smarteste, grønneste og hyggeligste nabolag – men en hetebølge er på vei i morgen!',
    settingGoal: 'Gjør byen kjølig, selvforsynt og full av smart energi i tide!',
    factCards: [
      {
        id: 'kl-1',
        badge: 'Fakta-kort #1 · Albedo-effekten',
        title: 'Hvite tak senker byvarmen!',
        funFact:
          'Svart asfalt absorberer opptil 90 % av sollyset og blir kokvarm, mens lyse flater og grønne tak med planter reflekterer lyset og kan senke temperaturen i gaten med flere grader.',
        mustIncludePrompt: 'Neste deltaker MÅ endre et varmt tak eller en plass til grønt eller lyst dekke!',
        suggestedKeywords: ['tak', 'grønt', 'hvit', 'varme', 'reflektere'],
      },
      {
        id: 'kl-2',
        badge: 'Fakta-kort #2 · Svampbyer',
        title: 'Regnhager sluker styrtregn',
        funFact:
          'Når ekstremregn treffer betong blir det flom. «Svampbyer» bruker regnhager, bekkeåpninger og porøs stein som trekker opp vannet og lagrer det til tørre dager.',
        mustIncludePrompt: 'Neste deltaker MÅ bygge eller tegne en «svamp»-løsning som fanger regnvann!',
        suggestedKeywords: ['regn', 'svamp', 'bekk', 'flom', 'hage'],
      },
      {
        id: 'kl-3',
        badge: 'Fakta-kort #3 · Sirkulær økonomi',
        title: 'Fra matavfall til bybuss',
        funFact:
          'Biogass laget av skrell, matrester og kloakkslam kan drive hele bybusser med svært lave utslipp – så bananskallet fra frokosten blir faktisk drivstoff!',
        mustIncludePrompt: 'Neste deltaker MÅ koble matavfall eller gjenvinning direkte til transport eller varme!',
        suggestedKeywords: ['biogass', 'matavfall', 'buss', 'banan', 'gjenbruk'],
      },
      {
        id: 'kl-4',
        badge: 'Fakta-kort #4 · Sandbatterier & Lagring',
        title: 'Varme lagret i vanlig sand',
        funFact:
          'I Finland brukes gigantiske tanker med vanlig sand varmet opp til 500 °C av overskuddsstrøm fra vind og sol – og sanden holder på varmen i månedsvis til vinteren!',
        mustIncludePrompt: 'Neste deltaker MÅ legge inn et uventet energibatteri (som sand eller vann) for å redde nattstrømmen!',
        suggestedKeywords: ['sand', 'batteri', 'lagre', 'varme', 'sol'],
      },
    ],
  },
];
