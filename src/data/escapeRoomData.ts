/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type EscapeRoomRoleIndex = 0 | 1 | 2 | 3;

export interface EscapeRolePanel {
  roleIndex: EscapeRoomRoleIndex;
  roleTitle: string;
  roleBadge: string;
  screenBriefing: string;
  clues: string[];
  interactiveControl?: {
    id: string;
    label: string;
    activeLabel: string;
    description: string;
    type: 'toggle' | 'cycle';
    options?: string[];
  };
}

export interface EscapeRoomStage {
  stageNumber: number;
  title: string;
  domainTag: string;
  storyPrompt: string;
  requiredControlStates?: Record<string, string | boolean>;
  controlInstruction?: string;
  questionPrompt: string;
  answerType: 'code' | 'choice';
  choices?: string[];
  acceptedAnswers: string[];
  inputPlaceholder: string;
  hint1: string;
  hint2: string;
  rolePanels: [EscapeRolePanel, EscapeRolePanel, EscapeRolePanel, EscapeRolePanel];
  solvedNarration: string;
}

export interface EscapeRoomScenario {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  environmentName: string;
  durationMinutes: number;
  difficultyLabel: string;
  accentGradient: string;
  borderColor: string;
  introStory: string;
  victoryStory: string;
  stages: EscapeRoomStage[];
}

export const ESCAPE_ROOM_SCENARIOS: EscapeRoomScenario[] = [
  // =========================================================================
  // ROM 1: BIOTECH-LABORATORIET "SEKTOR 7"
  // =========================================================================
  {
    id: 'lab',
    title: 'Biotech-Laboratoriet Sektor 7',
    subtitle: 'Karantene-låsen har slått inn etter et forsøk med lysende mikrober!',
    emoji: '🧪',
    environmentName: 'Fremtidslaboratorium',
    durationMinutes: 15,
    difficultyLabel: 'Logikk + Naturfag · 5 oppgaver',
    accentGradient: 'from-emerald-500 via-teal-500 to-cyan-500',
    borderColor: 'border-emerald-400/60',
    introStory:
      'Dørene til Sektor 7 smekker igjen med et metallisk klikk! Sikkerhets-AI-en annonserer at alle skjermer er splittet mellom fire spesialist-stasjoner. Dere har 15 minutter på å samarbeide gjennom alle fem sikkerhetslåsene før ventilen tettes for natten!',
    victoryStory:
      'KARANTENELÅS ÅPNET! De tykke glassdørene glir til side med et lett sus av frisk luft. Forsøket med de ufarlige havbakteriene er sikret, og laboratorieloggen hyller samarbeidet deres!',
    stages: [
      {
        stageNumber: 1,
        title: 'Nødstrøm-sikringene',
        domainTag: 'Logikk & Strøm',
        storyPrompt:
          'Skapets nødlås krever at de riktige strømbryterne aktiveres samtidig på deres ulike skjermer, og at den totale spenningen skrives inn.',
        controlInstruction:
          'Koordiner bryterne deres etter reglene på hver skjerm før dere taster inn totalspenningen (tall).',
        requiredControlStates: {
          'lab-s1-r0': true,
          'lab-s1-r1': false,
          'lab-s1-r2': true,
          'lab-s1-r3': true,
        },
        questionPrompt:
          'Når bare de riktige bryterne er PÅ, hva er summen av spenningen (Volt) som trengs for å låse opp skapet?',
        answerType: 'code',
        acceptedAnswers: ['45', '45v', '45 volt'],
        inputPlaceholder: 'Skriv total Volt (tall)...',
        hint1: 'Be hver person lese hvilke brytere som skal være PÅ/AV og tallverdiene sine.',
        hint2: 'Bryter 1 (PÅ = 15V), Bryter 2 (MÅ være AV!), Bryter 3 (PÅ = 10V), Bryter 4 (PÅ = 20V). Sum = 15 + 10 + 20.',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Stasjon A · Strømtekniker',
            roleBadge: 'Bryter 1',
            screenBriefing: 'Du har hovedbryter nr. 1 på skjermen din.',
            clues: [
              'Regel: Bryter 1 MÅ stå PÅ for at mikroskop-nettet skal våkne.',
              'Når Bryter 1 er PÅ leverer den 15 Volt.',
            ],
            interactiveControl: {
              id: 'lab-s1-r0',
              label: 'Sikring 1 (15V)',
              activeLabel: 'Sikring 1 er PÅ (+15V)',
              description: 'Trykk for å slå strømmen til/fra på din stasjon.',
              type: 'toggle',
            },
          },
          {
            roleIndex: 1,
            roleTitle: 'Stasjon B · Sikkerhetsvakt',
            roleBadge: 'Bryter 2',
            screenBriefing: 'Du overvåker den gule overbelastningssikringen.',
            clues: [
              'ADVARSEL: Bryter 2 er skadet! Den MÅ stå AV for å unngå kortslutning.',
              'Selv om lappen sier 30V, skal den IKKE telles med.',
            ],
            interactiveControl: {
              id: 'lab-s1-r1',
              label: 'Skadet sikring 2 (Hold AV)',
              activeLabel: 'FARE: Sikring 2 er PÅ (Slå av!)',
              description: 'Hold denne AV som advarselen sier!',
              type: 'toggle',
            },
          },
          {
            roleIndex: 2,
            roleTitle: 'Stasjon C · Lab-assistent',
            roleBadge: 'Bryter 3',
            screenBriefing: 'Du ser kjølepumpens strømkrets.',
            clues: [
              'Regel: Kjølepumpen MÅ være PÅ når Sikring 1 er aktivert.',
              'Bryter 3 gir nøyaktig 10 Volt til kretsen.',
            ],
            interactiveControl: {
              id: 'lab-s1-r2',
              label: 'Kjølepumpe 3 (10V)',
              activeLabel: 'Kjølepumpe 3 er PÅ (+10V)',
              description: 'Slå på kjølepumpen her.',
              type: 'toggle',
            },
          },
          {
            roleIndex: 3,
            roleTitle: 'Stasjon D · Koordinator',
            roleBadge: 'Bryter 4',
            screenBriefing: 'Du har reservebatteriet og hovedregningen.',
            clues: [
              'Regel: Reservebatteri 4 MÅ være PÅ for siste steg.',
              'Reservebatteri 4 bidrar med 20 Volt. Total Volt = summen av alle sikringer som lovlig er PÅ.',
            ],
            interactiveControl: {
              id: 'lab-s1-r3',
              label: 'Reservebatteri 4 (20V)',
              activeLabel: 'Reservebatteri 4 er PÅ (+20V)',
              description: 'Aktiver reservebatteriet her.',
              type: 'toggle',
            },
          },
        ],
        solvedNarration: 'Klikk! Sikringsskapet summes til 45V og det første grønne lyset tennes.',
      },
      {
        stageNumber: 2,
        title: 'DNA-Basepar-koden',
        domainTag: 'Biologi & Kjemi',
        storyPrompt:
          'Neste skuff er låst med en 4-bokstavs DNA-sekvens. Bare halvparten av strengen vises på hver skjerm – dere må matche komplementære basepar!',
        questionPrompt:
          'Hvilke 4 DNA-bokstaver danner den manglende partnertråden til strengen på Stasjon A (bruk regelen fra Stasjon B)?',
        answerType: 'code',
        acceptedAnswers: ['TAGC', 'T A G C', 'T-A-G-C'],
        inputPlaceholder: '4 bokstaver (f.eks. ATCG)...',
        hint1: 'Spør Stasjon A om de 4 bokstavene, og Stasjon B om hvordan A, T, C og G parer seg.',
        hint2: 'A parer med T, T parer med A, C parer med G, G parer med C. Tråden A-T-C-G blir da T-A-G-C.',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Stasjon A · Genforsker',
            roleBadge: 'Original-tråd',
            screenBriefing: 'Mikroskopet ditt viser den øverste DNA-tråden:',
            clues: [
              'Den synlige DNA-sekvensen fra venstre mot høyre er: A – T – C – G.',
              'Dørlåsen ber om DEN MOTSATTE partnertråden i riktig rekkefølge.',
            ],
          },
          {
            roleIndex: 1,
            roleTitle: 'Stasjon B · Biokjemiker',
            roleBadge: 'Paringsregel',
            screenBriefing: 'Du har læreboken med Watson-Crick-reglene oppslått:',
            clues: [
              'Basepar-regel i DNA: Adenin (A) kobler alltid til Tymin (T), og omvendt.',
              'Cytosin (C) kobler alltid til Guanin (G), og omvendt.',
            ],
          },
          {
            roleIndex: 2,
            roleTitle: 'Stasjon C · Dekoder',
            roleBadge: 'Formatkontroll',
            screenBriefing: 'Tastaturet på låsen har kun fire taster: A, T, C, G.',
            clues: [
              'Skriv inn svaret uten bindestreker (bare 4 bokstaver i strekk).',
              'Eksempel på format: Hvis tråden var AAAA, ville partnertråden vært TTTT.',
            ],
          },
          {
            roleIndex: 3,
            roleTitle: 'Stasjon D · Loggfører',
            roleBadge: 'Ekstra sjekk',
            screenBriefing: 'Du ser at første bokstav i svaret IKKE er A, og siste bokstav er C.',
            clues: [
              'Kontroll: Andre bokstav i partnertråden skal være A.',
              'Hjelp laget med å sjekke alle 4 posisjoner før dere trykker Lås opp.',
            ],
          },
        ],
        solvedNarration: 'Genetisk match! Skuffen glir opp og avslører tre kjemikalieflasker og en pH-måler.',
      },
      {
        stageNumber: 3,
        title: 'Syre-Base-balansen',
        domainTag: 'Kjemi & Logikk',
        storyPrompt:
          'Sensorsystemet krever at nøytraliseringskaret stilles på nøyaktig riktig nivå og at riktig stoff velges.',
        controlInstruction:
          'Sett pH-ventilen på Stasjon C til nøytralt vann (7), og tast inn det riktige kjemiske stoffet.',
        requiredControlStates: {
          'lab-s3-r2': '7 (Nøytral)',
        },
        questionPrompt:
          'Hvilken vanlig husholdningsbase brukes her for å nøytralisere sterk syre til vann og CO₂ (sjekk ledetrådene)?',
        answerType: 'choice',
        choices: ['Natron (Natriumbikarbonat)', 'Sitronsyre', 'Saltsyre', 'Bensin'],
        acceptedAnswers: ['natron (natriumbikarbonat)', 'natron', 'natriumbikarbonat'],
        inputPlaceholder: '',
        hint1: 'En syre (pH < 7) må nøytraliseres med en base (pH > 7). Hvilken pH må ventilen på Stasjon C stå på?',
        hint2: 'Sett ventilen på Stasjon C til «7 (Nøytral)» og velg Natron.',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Stasjon A · Kjemisk prøve',
            roleBadge: 'Prøvetank',
            screenBriefing: 'Det lilla indikatorskiltet lyser KNALLRØDT!',
            clues: [
              'Tanken inneholder nå ren sitronsyre med pH 2.',
              'For å nøytralisere en syre må vi tilsette en BASE (ikke mer syre!).',
            ],
          },
          {
            roleIndex: 1,
            roleTitle: 'Stasjon B · Lagerliste',
            roleBadge: 'Ingredienser',
            screenBriefing: 'Du har ingredienskartet foran deg:',
            clues: [
              'Sitronsyre og saltsyre er syrer – de gjør problemet verre.',
              'Natron (NaHCO₃) er en trygg base som bruser med syre og danner vann + salt + CO₂.',
            ],
          },
          {
            roleIndex: 2,
            roleTitle: 'Stasjon C · Ventilkontroll',
            roleBadge: 'pH-hjul',
            screenBriefing: 'Du styrer målverdien for sluttløsningen i karet.',
            clues: [
              'Mål: Rent vann ligger midt på pH-skalaen fra 0 til 14.',
              'Still hjulet ditt på nøytral verdi (7)!',
            ],
            interactiveControl: {
              id: 'lab-s3-r2',
              label: 'Sett mål-pH i tanken',
              activeLabel: 'Mål-pH valgt',
              description: 'Trykk for å bla mellom pH-nivåer til du finner nøytral verdi.',
              type: 'cycle',
              options: ['2 (Sur)', '7 (Nøytral)', '13 (Sterkt basisk)'],
            },
          },
          {
            roleIndex: 3,
            roleTitle: 'Stasjon D · Sikkerhetssensor',
            roleBadge: 'Verifikasjon',
            screenBriefing: 'Skjermen din viser pH-skalaens grenser.',
            clues: [
              'Under 7 = surt. Over 7 = basisk. Akkurat 7 = nøytralt.',
              'Minne: Sjekk at Stasjon C faktisk har klikket hjulet til 7 før dere svarer!',
            ],
          },
        ],
        solvedNarration: 'Brusende perfekt! Løsningen blir nøytral (pH 7), og neste terminal lyser opp.',
      },
      {
        stageNumber: 4,
        title: 'Mikroorganismens hemmelighet',
        domainTag: 'Naturfag & Ordgåte',
        storyPrompt:
          'Dere finner navnet på bakterien som fikk alt til å lyse grønt – men det mangler i loggen.',
        questionPrompt:
          'Hva heter prosessen der levende organismer (som ildfluer og dyphavsbakterier) produserer sitt eget lys?',
        answerType: 'code',
        acceptedAnswers: ['bioluminescens', 'bioluminesens', 'bioluminescence'],
        inputPlaceholder: 'Skriv fagordet (b...)...',
        hint1: 'Sett sammen prefikset fra Stasjon A («bio») med ordet fra Stasjon B og endelsen fra Stasjon C.',
        hint2: 'Bio + lumin + escens = Bioluminescens.',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Stasjon A · Orddel 1',
            roleBadge: 'Prefiks',
            screenBriefing: 'Første del av fagordet står på petri-skålen din:',
            clues: [
              'Første ledd betyr «liv» på gresk: BIO-',
              'Kombiner dette med delene som de andre spillerne ser!',
            ],
          },
          {
            roleIndex: 1,
            roleTitle: 'Stasjon B · Orddel 2',
            roleBadge: 'Midtdel',
            screenBriefing: 'Midtdelen av ordet kommer fra latin for «lys»:',
            clues: [
              'Midtdelen av ordet er: -LUMIN-',
              'Tenk på et ord som starter med BIO + LUMIN...',
            ],
          },
          {
            roleIndex: 2,
            roleTitle: 'Stasjon C · Orddel 3',
            roleBadge: 'Endelse',
            screenBriefing: 'Slutten på det vitenskapelige ordet vises på skjermen:',
            clues: [
              'Endelsen på norsk er: -ESCENS',
              'Eksempel på samme endelse: fluorescens.',
            ],
          },
          {
            roleIndex: 3,
            roleTitle: 'Stasjon D · Felthåndbok',
            roleBadge: 'Definisjon',
            screenBriefing: 'Du har definisjonen i felthåndboken:',
            clues: [
              'Kjemisk reaksjon mellom luciferin og oksygen inni et dyr eller en bakterie som avgir kaldt lys.',
              'Sjekk rettskriving sammen: 14 bokstaver totalt!',
            ],
          },
        ],
        solvedNarration: 'Bingo! «Bioluminescens» godkjent. Nå gjenstår bare hoveddørens tallkombinasjon!',
      },
      {
        stageNumber: 5,
        title: 'Nødutgangens Mesterkode',
        domainTag: 'Kreativ tenkning & Matte',
        storyPrompt:
          'Hoveddøren ut til friheten krever en 4-sifret tallkode satt sammen av hele teamets observasjoner!',
        controlInstruction: 'Aktiver nødutgangs-lås på Stasjon D og tast inn den 4-sifrede koden.',
        requiredControlStates: {
          'lab-s5-r3': true,
        },
        questionPrompt: 'Skriv inn den 4-sifrede nødutgangskoden (Siffer1 Siffer2 Siffer3 Siffer4):',
        answerType: 'code',
        acceptedAnswers: ['7429'],
        inputPlaceholder: '4 siffer...',
        hint1: 'Hver stasjon har ledetråden til ett siffer i koden, fra venstre (1) til høyre (4).',
        hint2: 'Siffer 1 = 7 (pH for vann), Siffer 2 = 4 (antall DNA-bokstaver), Siffer 3 = 2 (antall hydrogenatomer i H₂O), Siffer 4 = 9 (3 × 3). Koden er 7429.',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Stasjon A · Siffer 1',
            roleBadge: 'Posisjon 1',
            screenBriefing: 'Ditt tall står som første siffer:',
            clues: ['Siffer #1 = pH-verdien til rent, nøytralt vann.'],
          },
          {
            roleIndex: 1,
            roleTitle: 'Stasjon B · Siffer 2',
            roleBadge: 'Posisjon 2',
            screenBriefing: 'Ditt tall står som andre siffer:',
            clues: ['Siffer #2 = Antall ulike bokstaver som bygger opp DNA (A, T, C, G).'],
          },
          {
            roleIndex: 2,
            roleTitle: 'Stasjon C · Siffer 3',
            roleBadge: 'Posisjon 3',
            screenBriefing: 'Ditt tall står som tredje siffer:',
            clues: ['Siffer #3 = Antall hydrogenatomer i ett vannmolekyl (H₂O).'],
          },
          {
            roleIndex: 3,
            roleTitle: 'Stasjon D · Siffer 4 + Dørknapp',
            roleBadge: 'Posisjon 4',
            screenBriefing: 'Du har siste siffer og hovedutløseren:',
            clues: [
              'Siffer #4 = 3 opphøyd i andre potens (3²).',
              'HUSK: Trykk «Armer dørutløser» på din skjerm før dere sender koden!',
            ],
            interactiveControl: {
              id: 'lab-s5-r3',
              label: 'Armer dørutløser',
              activeLabel: 'Dørutløser ARMERING KLAR',
              description: 'Må være på før koden slås inn.',
              type: 'toggle',
            },
          },
        ],
        solvedNarration: 'GRØNT LYS! Alle fem sikkerhetssperrer er knekt, og dere er ute av Sektor 7!',
      },
    ],
  },

  // =========================================================================
  // ROM 2: NATT PÅ NASJONALMUSEET
  // =========================================================================
  {
    id: 'museum',
    title: 'Natt på Nasjonalmuseet',
    subtitle: 'Nattevaktens gitter stengte dere inne i viking- og kunstsalen!',
    emoji: '🏛️',
    environmentName: 'Historisk Museum',
    durationMinutes: 15,
    difficultyLabel: 'Historie, Kunst & Geografi · 5 oppgaver',
    accentGradient: 'from-amber-400 via-yellow-500 to-orange-500',
    borderColor: 'border-amber-400/60',
    introStory:
      'Klokken slo 22:00 mens dere beundret utstillingen, og sikkerhetsgitteret senket seg automatisk! For å åpne nattevaktens nødklaff uten å utløse sirenen må gruppa samarbeide gjennom fem historiske og logiske gåter fordelt på fire ulike nettbrett/skjermer.',
    victoryStory:
      'KLAFFEN ÅPNER SEG LYDLØST! Nattevakten smiler imponert over at dere kan både runer, verdenshistorie og kunst – dere er frie!',
    stages: [
      {
        stageNumber: 1,
        title: 'Tidslinje-lås i Kunstsalen',
        domainTag: 'Kunst & Historie',
        storyPrompt:
          'Fire berømte verker har ramlet ut av tidslinjen. Dere ser ett årstall eller bilde hver og må ordne dem fra ELDST til NYEST!',
        questionPrompt:
          'Skriv de fire bokstavene (M, E, G, A) i rekkefølge fra ELDST verk til NYEST verk:',
        answerType: 'code',
        acceptedAnswers: ['MEGA', 'M E G A', 'M-E-G-A'],
        inputPlaceholder: '4 bokstaver fra eldst til nyest...',
        hint1: 'Del årstallene på skjermene deres med hverandre i chatten.',
        hint2: 'Mona Lisa (M: 1503) → Eidsvoll grunnlov (E: 1814) → Gjermundbu/Skrik (G: 1893) → Apollo månelanding (A: 1969) = MEGA!',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Kurator A · Renessansen',
            roleBadge: 'Brikke M',
            screenBriefing: 'Du holder plaketten til Leonardo da Vincis berømte smil:',
            clues: ['Bokstav M = «Mona Lisa», påbegynt i Firenze rundt år 1503.'],
          },
          {
            roleIndex: 1,
            roleTitle: 'Kurator B · Norsk historie',
            roleBadge: 'Brikke E',
            screenBriefing: 'Du står ved det historiske maleriet fra Eidsvollsbygningen:',
            clues: ['Bokstav E = «Norges Grunnlov» underskrevet 17. mai 1814.'],
          },
          {
            roleIndex: 2,
            roleTitle: 'Kurator C · Nordisk kunst',
            roleBadge: 'Brikke G',
            screenBriefing: 'Du ser på Edvard Munchs verdensberømte maleri:',
            clues: ['Bokstav G = «Skrik», malt i år 1893 under en ildrød himmel.'],
          },
          {
            roleIndex: 3,
            roleTitle: 'Kurator D · Moderne foto',
            roleBadge: 'Brikke A',
            screenBriefing: 'Du står ved utstillingen av vår tids største reise:',
            clues: ['Bokstav A = «Månelandingen» med Apollo 11 i juli 1969.'],
          },
        ],
        solvedNarration: 'Tidslinjen «MEGA» klikker på plass og åpner døren inn til Vikinggalleriet!',
      },
      {
        stageNumber: 2,
        title: 'Runesteinens Hemmelighet',
        domainTag: 'Vikingtid & Kode',
        storyPrompt:
          'En digital kopi av en runekjevle må oversettes ved å kombinere speilene og nøkkelen mellom skjermene.',
        controlInstruction: 'Sett belysningen på Stasjon A til «UV-lys» for å lese runene tydelig, og skriv inn det norske ordet.',
        requiredControlStates: {
          'mus-s2-r0': 'UV-lys',
        },
        questionPrompt:
          'Hvilket norsk ord med 5 bokstaver danner tallene 19 – 15 – 12 – 5 – 14 når dere bruker nøkkelen A=1, B=2 ... Å=29?',
        answerType: 'code',
        acceptedAnswers: ['SOLEN', 'SOL'],
        inputPlaceholder: 'Skriv ordet (5 bokstaver)...',
        hint1: 'Slå på UV-lys på Kurator A sin skjerm. Tell i alfabetet fra A=1 til 19!',
        hint2: '19=S, 15=O, 12=L, 5=E, 14=N → SOLEN.',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Kurator A · Lysmester',
            roleBadge: 'UV-lampe',
            screenBriefing: 'Runene er nesten usynlige i vanlig lys!',
            clues: [
              'Bytt lyskilde på din skjerm til UV-lys så sikkerhetssensoren godkjenner avlesningen.',
              'Tallrekken som lyser opp er: 19 – 15 – 12.',
            ],
            interactiveControl: {
              id: 'mus-s2-r0',
              label: 'Velg galleri-lys',
              activeLabel: 'Lysmodus',
              description: 'Skift til UV-lys for å avsløre usynlig runeblekk.',
              type: 'cycle',
              options: ['Dempet', 'Flomlys', 'UV-lys'],
            },
          },
          {
            roleIndex: 1,
            roleTitle: 'Kurator B · Rune-oversetter',
            roleBadge: 'Siste del',
            screenBriefing: 'Du ser slutten på runerekken gjennom forstørrelsesglasset:',
            clues: [
              'De to siste tallene er: 5 – 14.',
              'Totalt 5 tall: 19 – 15 – 12 – 5 – 14.',
            ],
          },
          {
            roleIndex: 2,
            roleTitle: 'Kurator C · Alfabetnøkkel 1',
            roleBadge: 'A–O',
            screenBriefing: 'Nøkkel til første halvdel av alfabetet:',
            clues: ['A=1, E=5, J=10, L=12, N=14, O=15.'],
          },
          {
            roleIndex: 3,
            roleTitle: 'Kurator D · Alfabetnøkkel 2',
            roleBadge: 'P–Å',
            screenBriefing: 'Nøkkel til andre halvdel av alfabetet:',
            clues: ['P=16, R=18, S=19, T=20. Dette er stjernen vikingene brukte til å navigere etter!'],
          },
        ],
        solvedNarration: 'Montren med den glitrende solsteinen dreier sakte rundt og avslører neste nøkkel!',
      },
      {
        stageNumber: 3,
        title: 'Kompasset i Kartsalen',
        domainTag: 'Geografi & Retning',
        storyPrompt:
          'Fire geografer ser hver sin reisebeskrivelse fra Oslo. Sammen må dere finne hvilken hovedstad dere ender opp i.',
        questionPrompt:
          'Hvilken europeisk hovedstad er siste stopp etter at dere følger alle fire reiseetapper på kartet?',
        answerType: 'choice',
        choices: ['Berlin', 'Paris', 'Madrid', 'Roma'],
        acceptedAnswers: ['berlin'],
        inputPlaceholder: '',
        hint1: 'Start i Oslo (A) → kryss Skagerrak til Danmark (B) → følg retningen videre på C og D.',
        hint2: 'Oslo → København → kryss Østersjøen/grensen sørover til Tysklands hovedstad ved elven Spree = Berlin!',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Kartograf A · Etappe 1',
            roleBadge: 'Start',
            screenBriefing: 'Startpunktet er markert på det store globuskartet:',
            clues: [
              'Etappe 1: Dere starter i Oslo og reiser rett SØR over Skagerrak til Danmarks hovedstad.',
            ],
          },
          {
            roleIndex: 1,
            roleTitle: 'Kartograf B · Etappe 2',
            roleBadge: 'Neste stopp',
            screenBriefing: 'Du ser neste reiseanvisning fra København:',
            clues: [
              'Etappe 2: Fra København tar dere fergen sørover inn i nabolandet Tyskland.',
            ],
          },
          {
            roleIndex: 2,
            roleTitle: 'Kartograf C · Landemerke',
            roleBadge: 'Byhint',
            screenBriefing: 'På målbildet på skjermen din vises et kjent landemerke:',
            clues: [
              'Målbyen har Brandenburger Tor og rester av en berømt mur som falt i 1989.',
            ],
          },
          {
            roleIndex: 3,
            roleTitle: 'Kartograf D · Sjekkliste',
            roleBadge: 'Elve-bekreftelse',
            screenBriefing: 'Du leser geografifakta om målbyen:',
            clues: [
              'Målbyen ligger IKKE ved Seinen (Paris) og IKKE ved Tiberen (Roma) — den ligger ved elven Spree!',
            ],
          },
        ],
        solvedNarration: 'Kartnålen på Berlin lyser grønt, og en skjult skuff med museumslaser-koden glir ut!',
      },
      {
        stageNumber: 4,
        title: 'Skulpturspeilene',
        domainTag: 'Kreativ geometri & Lys',
        storyPrompt:
          'Tre lysstråler må vinkles riktig i Speilgalleriet for å treffe sensoren uten å treffe alarmspeilet.',
        controlInstruction: 'Still inn speilvinklene på Skjerm B og C samtidig, og skriv summen av de to vinklene.',
        requiredControlStates: {
          'mus-s4-r1': '45°',
          'mus-s4-r2': '90°',
        },
        questionPrompt:
          'Når Speil B står på 45° og Speil C står på 90°, hva er summen av gradene?',
        answerType: 'code',
        acceptedAnswers: ['135', '135°', '135 grader'],
        inputPlaceholder: 'Total grader (tall)...',
        hint1: 'Få spiller B til å sette speilet sitt til 45° og spiller C til 90°. Legg sammen 45 + 90.',
        hint2: '45 + 90 = 135.',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Speilmester A · Laser-sender',
            roleBadge: 'Regel 1',
            screenBriefing: 'Laserstrålen går rett østover mot Speil B:',
            clues: [
              'For å bøye strålen rett sørover (vinkelrett knekk) må Speil B settes til 45°.',
            ],
          },
          {
            roleIndex: 1,
            roleTitle: 'Speilmester B · Speil #1',
            roleBadge: 'Vinkelkontroll B',
            screenBriefing: 'Du styrer det første dreibare museumspeilet:',
            clues: ['Lytt til Speilmester A og sett ditt speil til 45°!'],
            interactiveControl: {
              id: 'mus-s4-r1',
              label: 'Drei Speil B',
              activeLabel: 'Speil B vinkel',
              description: 'Trykk for å rotere Speil B til riktig vinkel.',
              type: 'cycle',
              options: ['30°', '45°', '60°'],
            },
          },
          {
            roleIndex: 2,
            roleTitle: 'Speilmester C · Speil #2',
            roleBadge: 'Vinkelkontroll C',
            screenBriefing: 'Du styrer det andre speilet rett foran sensoren:',
            clues: ['Lytt til Speilmester D for å vite hvilken vinkel du må stille inn!'],
            interactiveControl: {
              id: 'mus-s4-r2',
              label: 'Drei Speil C',
              activeLabel: 'Speil C vinkel',
              description: 'Trykk for å rotere Speil C til riktig vinkel.',
              type: 'cycle',
              options: ['45°', '90°', '120°'],
            },
          },
          {
            roleIndex: 3,
            roleTitle: 'Speilmester D · Sensorvakt',
            roleBadge: 'Regel 2',
            screenBriefing: 'Du ser mottakeren på veggen:',
            clues: [
              'Speil C må settes på 90° for at lyset skal treffe midt i sensoren!',
              'Regn deretter ut summen av vinkel B + vinkel C.',
            ],
          },
        ],
        solvedNarration: 'Laserstrålen treffer krystallen! Bare det aller siste hvelvet gjenstår!',
      },
      {
        stageNumber: 5,
        title: 'Hvelvets Mestergåte',
        domainTag: 'Allmennkunnskap & Logikk',
        storyPrompt:
          'Siste dør før friheten har en klassisk museums-ordgåte delt i fire deler.',
        questionPrompt:
          'Hva er svaret på gåten: «Jeg har byer, men ingen hus; fjell, men ingen trær; og vann, men ingen fisk»?',
        answerType: 'code',
        acceptedAnswers: ['kart', 'et kart', 'verdenskart', 'atlas'],
        inputPlaceholder: 'Skriv ett ord...',
        hint1: 'Kombiner ledetrådene fra alle fire skjermer – dere bruker dette når dere skal finne frem i verden!',
        hint2: 'Et KART har tegnede byer, fjell og elver/hav, men ingen virkelige hus, trær eller fisk!',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Vokter A · Del 1',
            roleBadge: 'Byer',
            screenBriefing: 'Første linje av hvelvgåten:',
            clues: ['«Jeg har byer og gater, men ingen levende hus...»'],
          },
          {
            roleIndex: 1,
            roleTitle: 'Vokter B · Del 2',
            roleBadge: 'Fjell',
            screenBriefing: 'Andre linje av hvelvgåten:',
            clues: ['«...jeg har fjell og topper, men ingen ekte trær...»'],
          },
          {
            roleIndex: 2,
            roleTitle: 'Vokter C · Del 3',
            roleBadge: 'Vann',
            screenBriefing: 'Tredje linje av hvelvgåten:',
            clues: ['«...jeg har både hav og elver, men ikke en eneste fisk!»'],
          },
          {
            roleIndex: 3,
            roleTitle: 'Vokter D · Papirhint',
            roleBadge: 'Siste hint',
            screenBriefing: 'Du holder en sammenrullet gjenstand fra skattejakter:',
            clues: ['Ordet er på 4 bokstaver og begynner på K!'],
          },
        ],
        solvedNarration: 'KLANK! Nattevaktens gitter løfter seg og slipper dere ut i stjernekvelden!',
      },
    ],
  },

  // =========================================================================
  // ROM 3: FREMTIDSBYEN NEO-OSLO 2089
  // =========================================================================
  {
    id: 'neocity',
    title: 'Fremtidsbyen Neo-Oslo 2089',
    subtitle: 'Byens AI har låst magnettoget og kraftnettet – hack dere ut sammen!',
    emoji: '🌆',
    environmentName: 'Fremtidsby 2089',
    durationMinutes: 15,
    difficultyLabel: 'Kode, Klima & Teknologi · 5 oppgaver',
    accentGradient: 'from-violet-500 via-fuchsia-500 to-cyan-500',
    borderColor: 'border-violet-400/60',
    introStory:
      'År 2089: En overivrig trafikksentral-AI har låst hele stasjonen i Neo-Oslo fordi den tror dere ikke kan nok om grønn teknologi og koding! Løs fem cyber-oppgaver over skjermene deres for å gjenopprette magnettoget.',
    victoryStory:
      'MAGNETTOGET SUSAR INN PÅ PERRONGEN! Neo-Oslo gløder i 100 % grønn energi, og AI-en gir dere livsvarig gullbillett!',
    stages: [
      {
        stageNumber: 1,
        title: 'Binærkoden til Port 1',
        domainTag: 'Informatikk & Tall',
        storyPrompt:
          'Datalåsen leser kun 4-bits binærtall (1-ere og 0-er). Hver spiller holder én bit!',
        controlInstruction: 'Slå av/på bit-bryterne så mønsteret blir 1 – 0 – 1 – 0, og skriv hva tallet blir i vanlig titallsystem!',
        requiredControlStates: {
          'neo-s1-r0': true,
          'neo-s1-r1': false,
          'neo-s1-r2': true,
          'neo-s1-r3': false,
        },
        questionPrompt:
          'Hvilket vanlig tall (0–15) tilsvarer den binære koden 1 0 1 0 (8 + 0 + 2 + 0)?',
        answerType: 'code',
        acceptedAnswers: ['10', 'ti'],
        inputPlaceholder: 'Skriv tallet...',
        hint1: 'Plassverdiene fra venstre er 8, 4, 2 og 1. Slå PÅ plass 8 og plass 2.',
        hint2: '8 + 2 = 10! Husk å ha spiller 1 (PÅ), spiller 2 (AV), spiller 3 (PÅ), spiller 4 (AV).',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Hacker A · Bit 8',
            roleBadge: 'Verdi 8',
            screenBriefing: 'Du styrer den største biten (verdi = 8):',
            clues: ['Mål-bit for din posisjon: 1 (MÅ være PÅ).'],
            interactiveControl: {
              id: 'neo-s1-r0',
              label: 'Bit 8',
              activeLabel: 'Bit 8 = 1 (PÅ)',
              description: 'Trykk for å sette din bit til 1 eller 0.',
              type: 'toggle',
            },
          },
          {
            roleIndex: 1,
            roleTitle: 'Hacker B · Bit 4',
            roleBadge: 'Verdi 4',
            screenBriefing: 'Du styrer bit nummer to (verdi = 4):',
            clues: ['Mål-bit for din posisjon: 0 (MÅ være AV).'],
            interactiveControl: {
              id: 'neo-s1-r1',
              label: 'Bit 4 (Hold 0)',
              activeLabel: 'FEIL: Bit 4 er 1 (Slå AV!)',
              description: 'Hold denne på 0 (AV).',
              type: 'toggle',
            },
          },
          {
            roleIndex: 2,
            roleTitle: 'Hacker C · Bit 2',
            roleBadge: 'Verdi 2',
            screenBriefing: 'Du styrer bit nummer tre (verdi = 2):',
            clues: ['Mål-bit for din posisjon: 1 (MÅ være PÅ).'],
            interactiveControl: {
              id: 'neo-s1-r2',
              label: 'Bit 2',
              activeLabel: 'Bit 2 = 1 (PÅ)',
              description: 'Sett denne til 1 (PÅ).',
              type: 'toggle',
            },
          },
          {
            roleIndex: 3,
            roleTitle: 'Hacker D · Bit 1',
            roleBadge: 'Verdi 1',
            screenBriefing: 'Du styrer den siste biten (verdi = 1):',
            clues: [
              'Mål-bit for din posisjon: 0 (MÅ være AV).',
              'Regn sammen verdiene til alle som står PÅ (1)!',
            ],
            interactiveControl: {
              id: 'neo-s1-r3',
              label: 'Bit 1 (Hold 0)',
              activeLabel: 'FEIL: Bit 1 er 1 (Slå AV!)',
              description: 'Hold denne på 0 (AV).',
              type: 'toggle',
            },
          },
        ],
        solvedNarration: 'BINÆR GODKJENT (1010 = 10)! Brannmuren senkes.',
      },
      {
        stageNumber: 2,
        title: 'Grønn Energibalanse',
        domainTag: 'Bærekraft & Energi',
        storyPrompt:
          'Neo-Oslo trenger 100 MW ren energi for å drive toget uten kull eller olje.',
        questionPrompt:
          'Hvor mange MW fra Sjøbølgekraft mangler når dere allerede har Vannkraft (45 MW) + Soltak (25 MW) + Havvind (20 MW)?',
        answerType: 'code',
        acceptedAnswers: ['10', '10 mw', '10mw'],
        inputPlaceholder: 'Manglende MW (tall)...',
        hint1: 'Spør hver spiller hvor mange MW deres energikilde leverer og trekk summen fra 100.',
        hint2: '45 + 25 + 20 = 90 MW. Da mangler det 100 - 90 = 10 MW!',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Kraftvakt A · Vannkraft',
            roleBadge: '45 MW',
            screenBriefing: 'Elvekraftverket rapporterer inn:',
            clues: ['Vannkraft leverer nå 45 MW ren strøm til toget.'],
          },
          {
            roleIndex: 1,
            roleTitle: 'Kraftvakt B · Solceller',
            roleBadge: '25 MW',
            screenBriefing: 'Solcelletakene over stasjonen blinker grønt:',
            clues: ['Soltakene leverer nå 25 MW ren strøm.'],
          },
          {
            roleIndex: 2,
            roleTitle: 'Kraftvakt C · Havvind',
            roleBadge: '20 MW',
            screenBriefing: 'Turbinene ute i fjorden snurrer jevnt:',
            clues: ['Havvind leverer nå 20 MW ren strøm.'],
          },
          {
            roleIndex: 3,
            roleTitle: 'Kraftvakt D · Nettsentral',
            roleBadge: 'Mål: 100 MW',
            screenBriefing: 'Du ser hele måltavlen for bynettet:',
            clues: ['Toget trenger NØYAKTIG 100 MW totalt. Hvor mye mangler fra Sjøbølgekraft?'],
          },
        ],
        solvedNarration: '100 MW oppnådd uten fossilt utslipp! Strømskinnene begynner å gløde.',
      },
      {
        stageNumber: 3,
        title: 'AI-gåten om Fremtidens Internett',
        domainTag: 'Teknologi & Forkortelser',
        storyPrompt:
          'Sikkerhets-AI-en tester om dere kjenner til hva bokstavene i en nettleseradresse faktisk står for!',
        questionPrompt:
          'Hva står de tre berømte bokstavene «WWW» for i nettadresser?',
        answerType: 'choice',
        choices: [
          'World Wide Web',
          'Wireless Web Wave',
          'World WiFi Window',
          'Wide Web Works',
        ],
        acceptedAnswers: ['world wide web'],
        inputPlaceholder: '',
        hint1: 'Hver spiller har ett ord hver eller oppfinnerens hint.',
        hint2: 'Oppfunnet av Tim Berners-Lee i 1989: World Wide Web.',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Cyber-A · Ord 1',
            roleBadge: 'Første W',
            screenBriefing: 'Første ord i forkortelsen dekkes av stjerner:',
            clues: ['Første W betyr «Verden» på engelsk (World).'],
          },
          {
            roleIndex: 1,
            roleTitle: 'Cyber-B · Ord 2',
            roleBadge: 'Andre W',
            screenBriefing: 'Andre ord i forkortelsen:',
            clues: ['Andre W betyr «Vid / Omfattende» på engelsk (Wide).'],
          },
          {
            roleIndex: 2,
            roleTitle: 'Cyber-C · Ord 3',
            roleBadge: 'Tredje W',
            screenBriefing: 'Tredje ord i forkortelsen:',
            clues: ['Tredje W er navnet på et edderkoppnett på engelsk (Web).'],
          },
          {
            roleIndex: 3,
            roleTitle: 'Cyber-D · Historiker',
            roleBadge: 'Oppfinner',
            screenBriefing: 'Tilleggsfakta fra byens arkiv:',
            clues: ['Oppfunnet ved CERN av Tim Berners-Lee i 1989 og gjort gratis for alle!'],
          },
        ],
        solvedNarration: 'Verifisert! AI-en nikker godkjennende og åpner siste magnetlås-kontroll.',
      },
      {
        stageNumber: 4,
        title: 'Frekvens-synkronisering',
        domainTag: 'Fysikk & Samarbeid',
        storyPrompt:
          'Tre trådløse sendere må stilles til eksakt riktig frekvens før magnettoget kobler seg inn.',
        controlInstruction: 'Still inn frekvensene på Skjerm A, B og C etter reglene, og oppgi sum i kHz.',
        requiredControlStates: {
          'neo-s4-r0': '40 kHz',
          'neo-s4-r1': '60 kHz',
          'neo-s4-r2': '80 kHz',
        },
        questionPrompt:
          'Når sender A=40, B=60 og C=80 kHz er stilt inn samtidig, hva er snittfrekvensen (gjennomsnittet) i kHz?',
        answerType: 'code',
        acceptedAnswers: ['60', '60 khz', '60khz'],
        inputPlaceholder: 'Gjennomsnitt (tall)...',
        hint1: 'Få A til 40 kHz, B til 60 kHz og C til 80 kHz. Regn ut (40 + 60 + 80) delt på 3.',
        hint2: '180 / 3 = 60.',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Frekvens A · Lavbånd',
            roleBadge: 'Sender A',
            screenBriefing: 'Ditt mål er laveste sikre frekvens:',
            clues: ['Sett Sender A på 40 kHz!'],
            interactiveControl: {
              id: 'neo-s4-r0',
              label: 'Sender A frekvens',
              activeLabel: 'Frekvens A',
              description: 'Velg 40 kHz.',
              type: 'cycle',
              options: ['20 kHz', '40 kHz', '50 kHz'],
            },
          },
          {
            roleIndex: 1,
            roleTitle: 'Frekvens B · Mellombånd',
            roleBadge: 'Sender B',
            screenBriefing: 'Ditt mål er midtre frekvens:',
            clues: ['Sett Sender B på 60 kHz!'],
            interactiveControl: {
              id: 'neo-s4-r1',
              label: 'Sender B frekvens',
              activeLabel: 'Frekvens B',
              description: 'Velg 60 kHz.',
              type: 'cycle',
              options: ['40 kHz', '60 kHz', '90 kHz'],
            },
          },
          {
            roleIndex: 2,
            roleTitle: 'Frekvens C · Høybånd',
            roleBadge: 'Sender C',
            screenBriefing: 'Ditt mål er høyfrekvens-båndet:',
            clues: ['Sett Sender C på 80 kHz!'],
            interactiveControl: {
              id: 'neo-s4-r2',
              label: 'Sender C frekvens',
              activeLabel: 'Frekvens C',
              description: 'Velg 80 kHz.',
              type: 'cycle',
              options: ['70 kHz', '80 kHz', '100 kHz'],
            },
          },
          {
            roleIndex: 3,
            roleTitle: 'Koordinator D · Snittkalkulator',
            roleBadge: 'Kontroll',
            screenBriefing: 'Du beregner gjennomsnittet av de tre senderne:',
            clues: ['Sjekk at alle tre har stilt inn riktig (40, 60, 80), legg sammen og del på 3.'],
          },
        ],
        solvedNarration: 'Signalene låses i perfekt harmoni! Magnetsporene tar imot toget.',
      },
      {
        stageNumber: 5,
        title: 'Hovednøkkelen til Perrong 1',
        domainTag: 'Mønster & Logikk',
        storyPrompt:
          'Siste sifferkode før portene åpner er en stigende tallfølge delt mellom dere.',
        questionPrompt:
          'Hvilket tall er det 4. og manglende tallet i sekvensen dere ser på skjermene: 2, 6, 12, 20, __?',
        answerType: 'code',
        acceptedAnswers: ['30'],
        inputPlaceholder: 'Neste tall i rekken...',
        hint1: 'Se på forskjellen mellom hvert tall i rekken: +4, +6, +8... hvor mye øker den neste?',
        hint2: '2 (+4) = 6, 6 (+6) = 12, 12 (+8) = 20, 20 (+10) = 30!',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Terminal A · Start',
            roleBadge: 'Tall 1 & 2',
            screenBriefing: 'Begynnelsen på låsekoden:',
            clues: ['De to første tallene i rekken er: 2, 6 (øker med +4).'],
          },
          {
            roleIndex: 1,
            roleTitle: 'Terminal B · Midt',
            roleBadge: 'Tall 3',
            screenBriefing: 'Neste ledd i låsekoden:',
            clues: ['Det tredje tallet i rekken er: 12 (økte med +6).'],
          },
          {
            roleIndex: 2,
            roleTitle: 'Terminal C · Før slutt',
            roleBadge: 'Tall 4',
            screenBriefing: 'Fjerde ledd i låsekoden:',
            clues: ['Det fjerde tallet er: 20 (økte med +8).'],
          },
          {
            roleIndex: 3,
            roleTitle: 'Terminal D · Mønsterregel',
            roleBadge: 'Hint',
            screenBriefing: 'Du ser at økningen blir 2 større hver gang!',
            clues: ['Forskjellene er +4, +6, +8... Neste økning fra 20 må bli +10!'],
          },
        ],
        solvedNarration: 'PORTENE GLIR OPP! Dere går rett om bord i ekspresstoget i Neo-Oslo!',
      },
    ],
  },

  // =========================================================================
  // ROM 4: DEN SUNKNE FORSKNINGSUBÅTEN "NAUTILUS NORD"
  // =========================================================================
  {
    id: 'sub',
    title: 'Forskningsubåten Nautilus Nord',
    subtitle: '400 meter under havet – åpne nødoppstigningen før oksygenet synker!',
    emoji: '🌊',
    environmentName: 'Dyphavsubåt',
    durationMinutes: 12,
    difficultyLabel: 'Matte, Morsekode & Havfakta · 5 oppgaver',
    accentGradient: 'from-sky-500 via-blue-600 to-indigo-700',
    borderColor: 'border-sky-400/60',
    introStory:
      'Strømmen blunker rødt i Nautilus Nord på 400 meters dyp i Norskehavet! Ballasttankene må tømmes i riktig rekkefølge over fire mannskapsstasjoner for å nå havoverflaten.',
    victoryStory:
      'PLASK! Ubåten bryter gjennom bølgene i strålende solskinn! Luken åpnes og mannskapet puster inn frisk sjøluft!',
    stages: [
      {
        stageNumber: 1,
        title: 'Ballast-ventilene',
        domainTag: 'Fysikk & Rekkefølge',
        storyPrompt:
          'Alle fire ballastventiler må åpnes samtidig for å skyve vannet ut av tankene.',
        controlInstruction: 'Åpne alle 4 ballastventiler (PÅ) og skriv dybden hvis vi stiger 150 meter fra 400 meters dyp.',
        requiredControlStates: {
          'sub-s1-r0': true,
          'sub-s1-r1': true,
          'sub-s1-r2': true,
          'sub-s1-r3': true,
        },
        questionPrompt:
          'Ubåten ligger på 400 meters dyp og stiger rett opp 150 meter. Hvilken ny dybde (i meter) viser dybdemåleren?',
        answerType: 'code',
        acceptedAnswers: ['250', '250m', '250 meter'],
        inputPlaceholder: 'Ny dybde i meter...',
        hint1: 'Alle 4 spillere må sette sin ventil PÅ. Regn ut 400 minus 150.',
        hint2: '400 - 150 = 250 meter.',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Mannskap A · Baug-ventil',
            roleBadge: 'Ventil 1',
            screenBriefing: 'Startdybden vises på panelet ditt: 400 meter.',
            clues: ['Vri din ballastventil PÅ når resten av laget er klare!'],
            interactiveControl: {
              id: 'sub-s1-r0',
              label: 'Åpne Baug-ventil',
              activeLabel: 'Baug-ventil ÅPEN',
              description: 'Må stå PÅ for å stige.',
              type: 'toggle',
            },
          },
          {
            roleIndex: 1,
            roleTitle: 'Mannskap B · Styrbord-ventil',
            roleBadge: 'Ventil 2',
            screenBriefing: 'Stigerate: Vi stiger 150 meter på første trinn.',
            clues: ['Vri Styrbord-ventilen PÅ!'],
            interactiveControl: {
              id: 'sub-s1-r1',
              label: 'Åpne Styrbord-ventil',
              activeLabel: 'Styrbord-ventil ÅPEN',
              description: 'Må stå PÅ for å stige.',
              type: 'toggle',
            },
          },
          {
            roleIndex: 2,
            roleTitle: 'Mannskap C · Babord-ventil',
            roleBadge: 'Ventil 3',
            screenBriefing: 'Overvåker stabiliteten til skroget:',
            clues: ['Vri Babord-ventilen PÅ!'],
            interactiveControl: {
              id: 'sub-s1-r2',
              label: 'Åpne Babord-ventil',
              activeLabel: 'Babord-ventil ÅPEN',
              description: 'Må stå PÅ for å stige.',
              type: 'toggle',
            },
          },
          {
            roleIndex: 3,
            roleTitle: 'Mannskap D · Akter-ventil',
            roleBadge: 'Ventil 4',
            screenBriefing: 'Du sitter ved dybdekalkulatoren:',
            clues: ['Åpne Akter-ventilen PÅ, og trekk 150 fra 400!'],
            interactiveControl: {
              id: 'sub-s1-r3',
              label: 'Åpne Akter-ventil',
              activeLabel: 'Akter-ventil ÅPEN',
              description: 'Må stå PÅ for å stige.',
              type: 'toggle',
            },
          },
        ],
        solvedNarration: 'LUFTSTRØM AKTIVERT! Ubåten løfter seg til 250 meters dyp!',
      },
      {
        stageNumber: 2,
        title: 'Morsekode på sonaren',
        domainTag: 'Kommunikasjon & Kode',
        storyPrompt:
          'Redningsskipet på overflaten sender et 3-bokstavs nødanrop i morsekode – hver stasjon hører sin del!',
        questionPrompt:
          'Hvilke 3 bokstaver danner morsekodene sammen: [• • •] [— — —] [• • •]?',
        answerType: 'code',
        acceptedAnswers: ['SOS', 'S O S', 'S-O-S'],
        inputPlaceholder: '3 bokstaver...',
        hint1: 'Tre korte prikker = S, tre lange streker = O.',
        hint2: 'Verdens mest kjente nødsignal: SOS!',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Sonar A · Første signal',
            roleBadge: 'Tegn 1',
            screenBriefing: 'Du hører tre korte pip:',
            clues: ['Signal 1 er: • • • (tre korte prikker).'],
          },
          {
            roleIndex: 1,
            roleTitle: 'Sonar B · Andre signal',
            roleBadge: 'Tegn 2',
            screenBriefing: 'Du hører tre lange toner:',
            clues: ['Signal 2 er: — — — (tre lange streker).'],
          },
          {
            roleIndex: 2,
            roleTitle: 'Sonar C · Tredje signal',
            roleBadge: 'Tegn 3',
            screenBriefing: 'Du hører tre korte pip igjen:',
            clues: ['Signal 3 er: • • • (tre korte prikker).'],
          },
          {
            roleIndex: 3,
            roleTitle: 'Sonar D · Morse-tabell',
            roleBadge: 'Kodebok',
            screenBriefing: 'Du har morse-tabellen foran deg:',
            clues: [
              '• • • = S | — — — = O | • — = A | — • = N',
              'Oversett Signal 1 + Signal 2 + Signal 3!',
            ],
          },
        ],
        solvedNarration: 'SOS BEKREFTET! Overflateskipet har låst posisjonen deres!',
      },
      {
        stageNumber: 3,
        title: 'Havets Næringskjede',
        domainTag: 'Biologi & Økologi',
        storyPrompt:
          'Biologi-slusen åpner bare hvis riktig art velges som «bunnen av hele havets matfat».',
        questionPrompt:
          'Hvilke mikroskopiske organismer lager mesteparten av havets næring og over halvparten av jordas oksygen ved fotosyntese?',
        answerType: 'choice',
        choices: ['Planteplankton', 'Spekkhogger', 'Torsk', 'Manet'],
        acceptedAnswers: ['planteplankton', 'fytoplankton'],
        inputPlaceholder: '',
        hint1: 'Kombiner hintene fra alle stasjonene: Det driver med havstrømmene og trenger sollys.',
        hint2: 'Planteplankton (fytoplankton) gjør fotosyntese i de øverste vannlagene.',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Biolog A · Næringsnivå',
            roleBadge: 'Produsent',
            screenBriefing: 'Organismen vi ser etter er en primærprodusent:',
            clues: ['Den bruker sollys (fotosyntese) akkurat som planter på land!'],
          },
          {
            roleIndex: 1,
            roleTitle: 'Biolog B · Størrelse',
            roleBadge: 'Mikroskopisk',
            screenBriefing: 'Du kikker i vannprøven gjennom linsen:',
            clues: ['En enkelt dråpe sjøvann kan inneholde tusenvis av disse bittesmå algene.'],
          },
          {
            roleIndex: 2,
            roleTitle: 'Biolog C · Atmosfære',
            roleBadge: 'Oksygen',
            screenBriefing: 'Klimadatamaskinen viser et imponerende tall:',
            clues: ['Over 50 % av alt oksygen vi puster inn på jorda kommer faktisk fra havet – fra disse!'],
          },
          {
            roleIndex: 3,
            roleTitle: 'Biolog D · Navnehjelp',
            roleBadge: 'Begrep',
            screenBriefing: 'Du sjekker artsregisteret:',
            clues: ['Ordet betyr bokstavelig «drivende plante».'],
          },
        ],
        solvedNarration: 'Slusen åpnes! Ubåten glir opp til 60 meters dyp!',
      },
      {
        stageNumber: 4,
        title: 'Trykkutligning',
        domainTag: 'Logikk & Matte',
        storyPrompt:
          'Vanntrykket øker med 1 atmosfære per 10 meter dybde + 1 atmosfære fra luften over havet.',
        questionPrompt:
          'På 60 meters dyp, hvor mange atmosfærers trykk (1 + 60/10) må slusen utligne?',
        answerType: 'code',
        acceptedAnswers: ['7', '7 atm', 'syv'],
        inputPlaceholder: 'Trykk i atm (tall)...',
        hint1: 'Legg sammen overflatetrykket (1) + vanntrykket for 60 meter (60 delt på 10).',
        hint2: '1 + 6 = 7 atmosfærer!',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Trykkvakt A · Overflaten',
            roleBadge: 'Lufttrykk',
            screenBriefing: 'Ved 0 meter (overflaten) er trykket allerede:',
            clues: ['Startverdi fra luften over havet = 1 atm.'],
          },
          {
            roleIndex: 1,
            roleTitle: 'Trykkvakt B · Vanntrykk',
            roleBadge: 'Formel',
            screenBriefing: 'Du har tabellen for sjøvann:',
            clues: ['For hver 10 meter ned i sjøen øker trykket med +1 atm.'],
          },
          {
            roleIndex: 2,
            roleTitle: 'Trykkvakt C · Dybdemåler',
            roleBadge: 'Nåværende dybde',
            screenBriefing: 'Dybden akkurat nå står på skjermen din:',
            clues: ['Ubåten befinner seg nå på 60 meters dyp.'],
          },
          {
            roleIndex: 3,
            roleTitle: 'Trykkvakt D · Kontroll',
            roleBadge: 'Regnestykke',
            screenBriefing: 'Sett sammen tallene fra A, B og C:',
            clues: ['Total trykk = 1 (luft) + (dybde / 10).'],
          },
        ],
        solvedNarration: 'TRYKK UTLIGNET (7 ATM)! Nå er det bare nødutløseren igjen!',
      },
      {
        stageNumber: 5,
        title: 'Hovedluken til Overflaten',
        domainTag: 'Samarbeid & Kode',
        storyPrompt:
          'Hver av de fire må sette inn riktig fargekode/tall og trykke Nødutløser.',
        controlInstruction: 'Sett nødutløseren på Stasjon A til PÅ og tast inn den 3-sifrede overflatekoden.',
        requiredControlStates: {
          'sub-s5-r0': true,
        },
        questionPrompt:
          'Skriv inn 3-sifferkoden for nødoppstigning (Siffer B – Siffer C – Siffer D):',
        answerType: 'code',
        acceptedAnswers: ['842'],
        inputPlaceholder: '3 siffer...',
        hint1: 'Be A slå på nødutløseren. Les sifrene fra B, C og D i rekkefølge.',
        hint2: 'B = 8 (antall armer på en blekksprut), C = 4 (verdenshav/kompassretninger), D = 2 (hydrogen i vann). Kode = 842.',
        rolePanels: [
          {
            roleIndex: 0,
            roleTitle: 'Kaptein A · Nødutløser',
            roleBadge: 'Utløser',
            screenBriefing: 'Du har den røde overflateknappen på din skjerm:',
            clues: ['Aktiver knappen NÅ mens laget finner de 3 sifrene (B – C – D)!'],
            interactiveControl: {
              id: 'sub-s5-r0',
              label: 'Aktiver nødoppstigning',
              activeLabel: 'Nødoppstigning KLAR',
              description: 'Hold denne aktivert for å godkjenne koden.',
              type: 'toggle',
            },
          },
          {
            roleIndex: 1,
            roleTitle: 'Styrmann B · Siffer 1',
            roleBadge: 'Posisjon 1',
            screenBriefing: 'Første siffer i koden:',
            clues: ['Siffer #1 = Antall armer på en vanlig åttearmet blekksprut (8).'],
          },
          {
            roleIndex: 2,
            roleTitle: 'Navigatør C · Siffer 2',
            roleBadge: 'Posisjon 2',
            screenBriefing: 'Andre siffer i koden:',
            clues: ['Siffer #2 = Antall hovedhimmelretninger på et kompass (Nord, Sør, Øst, Vest = 4).'],
          },
          {
            roleIndex: 3,
            roleTitle: 'Maskinist D · Siffer 3',
            roleBadge: 'Posisjon 3',
            screenBriefing: 'Tredje siffer i koden:',
            clues: ['Siffer #3 = Antall H-er i vannets kjemiske formel H₂O (2).'],
          },
        ],
        solvedNarration: 'BOBLEN BRYTER OVERFLATEN! Dere er reddet!',
      },
    ],
  },
];
