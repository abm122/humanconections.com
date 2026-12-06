/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type HintQuizCategory =
  | 'all'
  | 'klima'
  | 'historie'
  | 'kropp'
  | 'kultur'
  | 'musikk'
  | 'teknologi';

export type HintVisualArtworkId =
  | 'greenhouse_earth'
  | 'aurora_magnetosphere'
  | 'ocean_plastic_gyre'
  | 'amazon_canopy'
  | 'coral_bleaching'
  | 'viking_compass'
  | 'berlin_wall'
  | 'moon_bootprint'
  | 'printing_press'
  | 'suffrage_ballot'
  | 'dna_helix'
  | 'heart_chambers'
  | 'neuron_synapse'
  | 'immune_tcell'
  | 'sleep_rem_wave'
  | 'anime_torii'
  | 'greek_amphitheater'
  | 'graffiti_spray'
  | 'nordic_aurora_art'
  | 'cinema_film_reel'
  | 'vinyl_turntable'
  | 'synthesizer_keys'
  | 'cassette_tape'
  | 'soundwave_eq'
  | 'hiphop_mic'
  | 'silicon_chip'
  | 'quantum_qubit'
  | 'web_hypertext'
  | 'satellite_orbit'
  | 'crispr_scissors'
  | 'volcano_tectonics'
  | 'solar_photon'
  | 'sami_lavvu_sun'
  | 'norway_hydropower'
  | 'muscle_sarcomere'
  | 'streaming_vinyl_cloud';

export interface HintQuizQuestion {
  id: string;
  category: Exclude<HintQuizCategory, 'all'>;
  categoryLabel: string;
  targetAgeNote: string;
  promptQuestion: string;
  visualHint: {
    roleLabel: string;
    artworkId: HintVisualArtworkId;
    title: string;
    caption: string;
  };
  dataHint: {
    roleLabel: string;
    primaryStat: string;
    context: string;
  };
  riddleHint: {
    roleLabel: string;
    riddle: string;
  };
  bonusHint: {
    roleLabel: string;
    clue: string;
  };
  options: [string, string, string, string];
  correctIndex: number;
  acceptedAnswers: string[];
  explanation: string;
}

export const HINT_QUIZ_CATEGORIES: {
  id: HintQuizCategory;
  label: string;
  emoji: string;
  description: string;
}[] = [
  { id: 'all', label: 'Alle temaer', emoji: '🌍', description: 'Blandet utfordring for hele gruppa (36 oppdrag)' },
  { id: 'klima', label: 'Klima & Natur', emoji: '🌱', description: 'Drivhuseffekt, havstrømmer, økosystem og fornybar kraft' },
  { id: 'historie', label: 'Historie', emoji: '⏳', description: 'Vendepunkter, oppfinnelser, rettigheter og romkappløp' },
  { id: 'kropp', label: 'Kropp & Hjerne', emoji: '🧬', description: 'DNA, immunforsvar, søvn, nerveceller og anatomi' },
  { id: 'kultur', label: 'Kultur & Samfunn', emoji: '🎨', description: 'Kunst, film, anime, gatekunst, tradisjoner og arkitektur' },
  { id: 'musikk', label: 'Musikk & Lyd', emoji: '🎧', description: 'Sjangere, instrumenter, studiohistorie og lydbølger' },
  { id: 'teknologi', label: 'Teknologi & Romfart', emoji: '🚀', description: 'Internett, kvantedata, genredigering og satellitter' },
];

export const TEAM_HINT_QUIZ_QUESTIONS: HintQuizQuestion[] = [
  // ================= KLIMA & NATUR (6) =================
  {
    id: 'hq-klima-1',
    category: 'klima',
    categoryLabel: 'Klima & Natur',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilken internasjonal klimaavtale forpliktet nesten alle verdens land til å begrense global oppvarming godt under 2 °C?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'greenhouse_earth',
      title: 'Termometer rundt kloden + Eiffeltårn-silhuett',
      caption: 'Viser jorda under et varmebeskyttende lag ved et berømt fransk landemerke.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '12. desember 2015',
      context: 'Signert av 195 land samme dag for å holde målet helst på 1,5 °C.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg er oppkalt etter lysenes by ved elven Seinen, men handler ikke om croissanter — jeg handler om å bremse klodens feber.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Avtalen erstattet i praksis Kyoto-protokollen og har navn etter Frankrikes hovedstad.',
    },
    options: ['Parisavtalen', 'Kyotoavtalen', 'Osloprotokollen', 'Glasgowpakten'],
    correctIndex: 0,
    acceptedAnswers: ['parisavtalen', 'paris avtalen', 'paris agreement'],
    explanation:
      'Parisavtalen ble vedtatt 12. desember 2015 i Paris. Målet er å begrense oppvarmingen til godt under 2 °C, helst 1,5 °C.',
  },
  {
    id: 'hq-klima-2',
    category: 'klima',
    categoryLabel: 'Klima & Natur',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilket gassmolekyl oppe i stratosfæren beskytter alt liv mot farlig UV-stråling, og hadde et stort «hull» over Antarktis på 1980-tallet?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'solar_photon',
      title: 'Tre sammenkoblede blå oksygenatomer (O₃)',
      caption: 'Et skjold over atmosfæren som blokkerer ultrafiolette solstråler.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '1987 · 15–35 km høyde',
      context: 'Montrealprotokollen forbød KFK-gasser som brøt ned dette laget.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg består av tre søsken av samme gass vi puster inn, men nede ved bakken er jeg skadelig – mens høyt der oppe redder jeg huden din.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Den kjemiske formelen er O₃ og laget kalles «...laget».',
    },
    options: ['Ozon (Ozonlaget)', 'Metan', 'Karbondioksid', 'Nitrogenoksid'],
    correctIndex: 0,
    acceptedAnswers: ['ozon', 'ozonlaget', 'o3'],
    explanation:
      'Ozonlaget (O₃) i stratosfæren fanger opp mesteparten av solas skadelige UV-B-stråling. Takket være Montrealprotokollen fra 1987 er laget nå i ferd med å leges!',
  },
  {
    id: 'hq-klima-3',
    category: 'klima',
    categoryLabel: 'Klima & Natur',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hva kalles det gigantiske området i Stillehavet der havstrømmer samler millioner av plastbiter og mikroplast?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'ocean_plastic_gyre',
      title: 'Virvlende havstrømmer med flytende plastpartikler',
      caption: 'En roterende strømvirvel mellom California og Hawaii.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: 'ca. 1,6 millioner km² (1997)',
      context: 'Oppdaget av Charles Moore; dekker et område nesten fem ganger større enn Norge.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg er ikke en fast øy du kan gå i land på, men en roterende suppe laget av glemte flasker, garn og emballasje.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'På engelsk kalles den «Great Pacific Garbage Patch».',
    },
    options: [
      'Den store stillehavssøppelflekken',
      'Atlanterhavsdypet',
      'Golfstrøm-ringen',
      'Sargassobeltet',
    ],
    correctIndex: 0,
    acceptedAnswers: [
      'stillehavssøppelflekken',
      'den store stillehavssøppelflekken',
      'great pacific garbage patch',
      'søppeløya i stillehavet',
    ],
    explanation:
      'Den store stillehavssøppelflekken ligger i den nordlige stillehavsvirvelen og består hovedsakelig av mikroplast og tapte fiskeredskaper.',
  },
  {
    id: 'hq-klima-4',
    category: 'klima',
    categoryLabel: 'Klima & Natur',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hva heter prosessen der korallrev mister fargen sin og blir helt hvite fordi havet blir for varmt?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'coral_bleaching',
      title: 'Fargerik korall som går over til krittvit skjelettform',
      caption: 'Små alger kalt zooxantheller forlater korallen ved varmestress.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '+1 til +2 °C over normalen',
      context: 'I 2016 og 2024 rammet dette over halvparten av verdens korallrev.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Når vannet koker av varme, kaster undervannsbyene av seg sin fargerike kappe av alger og står igjen like bleke som et spøkelse.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Ordet minner om det man gjør med klær i klor for å få dem kritthvite.',
    },
    options: ['Korallbleking', 'Korallforsteining', 'Havforsuring', 'Algeblomstring'],
    correctIndex: 0,
    acceptedAnswers: ['korallbleking', 'bleking', 'coral bleaching'],
    explanation:
      'Ved korallbleking støter korallene ut de symbiotiske algene som gir dem både næring og sterke farger. Hvis varmen varer for lenge, dør revet.',
  },
  {
    id: 'hq-klima-5',
    category: 'klima',
    categoryLabel: 'Klima & Natur',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilken fornybar energikilde står for rundt 88–90 % av all strømproduksjon i Norge?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'norway_hydropower',
      title: 'Fjellmagasin, rørgate og turbin som lyser opp lyspære',
      caption: 'Fallhøyde fra fjellene driver en generator dypt inne i fjellet.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: 'ca. 135 TWh/år · over 1 700 kraftverk',
      context: 'Byggingen skjøt fart allerede fra 1890-tallet og gjorde Norge til strømpioner.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Solen løfter meg opp som skyer, fjellene fanger meg i snø, og når jeg faller gjennom fjellet gir jeg deg lys på rommet.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Kombinerer H₂O og tyngdekraft i turbiner.',
    },
    options: ['Vannkraft', 'Vindkraft', 'Bølgekraft', 'Jordvarme'],
    correctIndex: 0,
    acceptedAnswers: ['vannkraft', 'hydro', 'vannkraftverk'],
    explanation:
      'Vannkraft gir Norge rundt 88–90 % av strømmen fordi bratte fjell, høy nedbør og innsjøer fungerer som naturlige energibatterier.',
  },
  {
    id: 'hq-klima-6',
    category: 'klima',
    categoryLabel: 'Klima & Natur',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilken enorm skog i Sør-Amerika blir ofte kalt «jordens lunger» og rommer omtrent 10 % av alle kjente arter på land?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'amazon_canopy',
      title: 'Slyngende elv omkranset av tett regnskogstak',
      caption: 'Skaper sine egne «flygende elver» av regnskyer over kontinentet.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '5,5 millioner km² · 9 land',
      context: 'Står for rundt 20 % av alt ferskvann som renner ut i verdenshavene.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg deler navn med verdens største nettbutikk, men hos meg handler valutaen om oksygen, jaguarer og medisinske planter.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Størstedelen ligger i Brasil og Peru.',
    },
    options: ['Amazonas', 'Kongo-regnskogen', 'Taigaen', 'Borneo-skogen'],
    correctIndex: 0,
    acceptedAnswers: ['amazonas', 'amazonasregnskogen', 'amazon'],
    explanation:
      'Amazonas er verdens største tropiske regnskog og regulerer både globalt klima og nedbørsmønstre over store deler av Sør-Amerika.',
  },

  // ================= HISTORIE (6) =================
  {
    id: 'hq-hist-1',
    category: 'historie',
    categoryLabel: 'Historie',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilken berømt mur delte en europeisk hovedstad i øst og vest under den kalde krigen før den ble revet av folkemasser?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'berlin_wall',
      title: 'Betongmur med graffitikunst og glade mennesker med hammer',
      caption: 'Et symbol på den kalde krigen som gikk tvers gjennom gater og T-bane.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '1961 – 9. november 1989',
      context: 'Stod i 28 år og var 155 kilometer lang rundt den vestlige delen av byen.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg skilte naboer og familier med piggtråd i nesten tre tiår, men da en pressekonferanse ble misforstått i 1989, danset folk oppå ryggen min.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Byen er i dag Tysklands hovedstad.',
    },
    options: ['Berlinmuren', 'Jernteppet', 'Hadrians mur', 'Den kinesiske mur'],
    correctIndex: 0,
    acceptedAnswers: ['berlinmuren', 'berlin wall'],
    explanation:
      'Berlinmuren ble bygget av Øst-Tyskland i august 1961 og falt 9. november 1989, noe som ble vendepunktet for Tysklands gjenforening.',
  },
  {
    id: 'hq-hist-2',
    category: 'historie',
    categoryLabel: 'Historie',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilken oppfinnelse fra 1400-tallet gjorde bøker billige og spredte vitenskap, nyheter og ideer i rekordfart over Europa?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'printing_press',
      title: 'Skrupresse i tre med løse metalltyper og trykket ark',
      caption: 'Små speilvendte bokstaver av metall ble satt sammen til hele sider.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: 'ca. 1450 · Mainz',
      context: 'Johann Gutenberg brukte flyttbare blytyper og oljebasert trykksverte.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Før meg tok det munker flere måneder å kopiere én bok for hånd. Med skruen og blekket mitt ble jeg middelalderens eget internett.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Apparatet kalles bok...-kunsten.',
    },
    options: ['Boktrykkerkunsten (Trykkpressen)', 'Papyrus-rullen', 'Telegrafen', 'Skrivemaskinen'],
    correctIndex: 0,
    acceptedAnswers: ['boktrykkerkunsten', 'trykkpressen', 'gutenbergs trykkpresse'],
    explanation:
      'Gutenbergs trykkpresse med flyttbare typer rundt 1450 revolusjonerte kunnskapsdeling og la grunnlaget for renessansen og moderne vitenskap.',
  },
  {
    id: 'hq-hist-3',
    category: 'historie',
    categoryLabel: 'Historie',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hva het romferden som første gang satte mennesker på Månen med Neil Armstrong og Buzz Aldrin?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'moon_bootprint',
      title: 'Støvelavtrykk i grått månestøv med jorda på himmelen',
      caption: '«Ett lite skritt for et menneske, et stort sprang for menneskeheten.»',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '20. juli 1969 · 384 400 km',
      context: 'Landingsmodulen «Eagle» hadde bare rundt 25 sekunder drivstoff igjen ved landing!',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg er oppkalt etter den greske sol- og musikkguden, og hadde tallet elleve på skroget da mennesket landet i Stillhetens hav.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Programmet het Apollo — og dette var nummer ...',
    },
    options: ['Apollo 11', 'Voyager 1', 'Sputnik 1', 'Artemis 2'],
    correctIndex: 0,
    acceptedAnswers: ['apollo 11', 'apollo11'],
    explanation:
      'Apollo 11 landet i Mare Tranquillitatis (Stillhetens hav) 20. juli 1969. Over 600 millioner mennesker så sendingen direkte på TV.',
  },
  {
    id: 'hq-hist-4',
    category: 'historie',
    categoryLabel: 'Historie',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilken norsk demokratisk milepæl ble innført for alle kvinner i 1913, som ett av de aller første landene i verden?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'suffrage_ballot',
      title: 'Valgurne med stemmeseddel og stjerne på',
      caption: 'Etter tiår med kamp fikk hele befolkningen rett til å delta i stortingsvalg.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '11. juni 1913 · 100 % enstemmig',
      context: 'Gina Krog og Landskvindestemmeretsforeningen ledet kampen; New Zealand (1893) og Finland (1906) var rett før.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg er ikke noe du kjøper i butikken, men papiret du legger i en låst kasse hvert fjerde år for å bestemme hvem som styrer landet.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Alminnelig ... for kvinner.',
    },
    options: [
      'Allmenn stemmerett for kvinner',
      'Åttetimers arbeidsdag',
      'Grunnlovens § 1',
      'Folketrygden',
    ],
    correctIndex: 0,
    acceptedAnswers: ['stemmerett', 'stemmerett for kvinner', 'allmenn stemmerett for kvinner', 'kvinnelig stemmerett'],
    explanation:
      'Stortinget vedtok enstemmig allmenn stemmerett for kvinner i 1913, noe som gjorde Norge til en foregangsnasjon i demokratisk historie.',
  },
  {
    id: 'hq-hist-5',
    category: 'historie',
    categoryLabel: 'Historie',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilket gjennomskinnelig krystall brukte vikingene trolig til å finne solens posisjon på overskyede dager på åpent hav?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'viking_compass',
      title: 'Langskip og et dobbeltbrytende gjennomsiktig krystall mot skyer',
      caption: 'Lysbølger deles i to stråler slik at himmelens polarisering avslører sola.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '800–1050 e.Kr. · Island / Grønland',
      context: 'Arkeologer har funnet islandsk kalkspat i skipsvrak fra 1500-tallet også!',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg ligner en vanlig hvit stein, men holdt opp mot en grå himmel avslører jeg hvor den usynlige stjernen gjemmer seg.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Kalles ofte «...stein» etter stjernen vår på dagtid.',
    },
    options: ['Solstein (Kalkspat)', 'Magnetitt-stav', 'Rav-amulett', 'Runekompass'],
    correctIndex: 0,
    acceptedAnswers: ['solstein', 'solsteinen', 'kalkspat', 'islandsk kalkspat'],
    explanation:
      'Solstein (islandsk kalkspat) polariserer sollys gjennom skydekke slik at vikingene kunne navigere sikkert over Nord-Atlanteren.',
  },
  {
    id: 'hq-hist-6',
    category: 'historie',
    categoryLabel: 'Historie',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilken oldtidsby i Italia ble begravet under flere meter med vulkansk aske i år 79 e.Kr., og er i dag frosset i tid?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'volcano_tectonics',
      title: 'Vulkanutbrudd med askesky over romerske søyler',
      caption: 'Vulkanen Vesuv sendte ut en pyroklastisk sky som dekket gater, bakerier og fresker.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '79 e.Kr. · 4–6 meter aske',
      context: 'Plinius den yngre beskrev utbruddet i brev som fremdeles finnes.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Brød sto fortsatt i ovnene mine og hunder lå i bånd da fjellet bak meg våknet med et brak – asken ble både min undergang og mitt tidskapsel-museum.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Byen ligger nær Napoli og begynner på P.',
    },
    options: ['Pompeii', 'Athen', 'Kartago', 'Alexandria'],
    correctIndex: 0,
    acceptedAnswers: ['pompeii', 'pompeji'],
    explanation:
      'Da Vesuv hadde utbrudd i år 79 e.Kr., ble Pompeii dekket av pimpstein og aske som bevarte bygninger, kunst og hverdagsliv utrolig detaljert.',
  },

  // ================= KROPP & HJERNE (6) =================
  {
    id: 'hq-kropp-1',
    category: 'kropp',
    categoryLabel: 'Kropp & Hjerne',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hva kalles det vridde «vindeltrapp»-molekylet inni nesten alle cellene dine som bærer hele den genetiske oppskriften din?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'dna_helix',
      title: 'Dobbel heliks med fargede trinn (A–T og C–G)',
      caption: 'To spiralformede tråder holdt sammen av fire ulike byggesteiner.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '1953 · ca. 3 milliarder basepar',
      context: 'Rosalind Franklins røntgenbilde «Photo 51» viste dobbeltheliks-strukturen.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg er en to meter lang oppskriftsbok som krøller seg sammen inni en mikroskopisk cellekjerne, og jeg bruker bare fire bokstaver: A, T, C og G.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Tre bokstaver på norsk og engelsk: D-N-...',
    },
    options: ['DNA', 'RNA-polymer', 'Hemoglobin', 'Kollagen'],
    correctIndex: 0,
    acceptedAnswers: ['dna', 'deoksyribonukleinsyre'],
    explanation:
      'DNA (deoksyribonukleinsyre) ligger pakket i kromosomer i cellekjernen. Over 99,9 % av DNA-et er likt mellom alle mennesker!',
  },
  {
    id: 'hq-kropp-2',
    category: 'kropp',
    categoryLabel: 'Kropp & Hjerne',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilken del av søvnsyklusen drømmer vi mest levende i, mens øynene beveger seg raskt bak lukkede øyelokk?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'sleep_rem_wave',
      title: 'Hjernebølger med raske øyebevegelser og drømmesky',
      caption: 'Hjernen er nesten like aktiv som når du er våken, men musklene er avslappet.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: 'ca. 90 min syklus · 20–25 % av natten',
      context: 'Oppdaget i 1953 av Eugene Aserinsky og Nathaniel Kleitman; viktig for hukommelse.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Navnet mitt er tre bokstaver som også tilhører et berømt amerikansk rockeband, og i min fase skrur hjernen på sin egen nattkino.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Står for «Rapid Eye Movement».',
    },
    options: ['REM-søvn', 'Dyp søvn (N3)', 'Mikrosøvn', 'Innsovningsfase'],
    correctIndex: 0,
    acceptedAnswers: ['rem', 'rem-søvn', 'rem søvn', 'rapid eye movement'],
    explanation:
      'Under REM-søvn bearbeider hjernen følelser, minner og læring fra dagen. Mangler ungdommer søvn, går det spesielt utover konsentrasjon og humør.',
  },
  {
    id: 'hq-kropp-3',
    category: 'kropp',
    categoryLabel: 'Kropp & Hjerne',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hva kalles mellomrommet mellom to nerveceller der kjemiske signalstoffer (nevrotransmittere) hopper over for å sende beskjeder i hjernen?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'neuron_synapse',
      title: 'To nerveceller med lysende signalprikker som krysser en smal spalte',
      caption: 'Elektrisk impuls blir til kjemiske budbringere over en mikroskopisk kløft.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: 'ca. 100 billioner i hjernen · 20 nm bredde',
      context: 'Når du øver på noe nytt (f.eks. gitar eller matte), styrkes akkurat disse koblingene!',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg er den bittelille broen eller kløften der tanker, dopamin og reflekser hopper fra én hjernecelle til neste på et tusendels sekund.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Starter på «Syn...».',
    },
    options: ['Synapse', 'Akson', 'Kromosom', 'Kapillær'],
    correctIndex: 0,
    acceptedAnswers: ['synapse', 'synapsen', 'synapser'],
    explanation:
      'En synapse er kontaktpunktet mellom to nerveceller. Når du lærer nye ferdigheter, bygges og forsterkes synapser – det kalles nevroplastisitet!',
  },
  {
    id: 'hq-kropp-4',
    category: 'kropp',
    categoryLabel: 'Kropp & Hjerne',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvor mange kamre har menneskehjertet, og hvilken side pumper oksygenrikt blod ut til hele kroppen?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'heart_chambers',
      title: 'Tverrsnitt av hjerte med blå (høyre) og rød (venstre) halvdel',
      caption: 'To forkamre øverst og to tykkveggede hjertekamre nederst.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '4 kamre · ~100 000 slag per døgn',
      context: 'Hovedpulsåren (aorta) går ut fra det tykkeste kammeret på én bestemt side.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg er delt i fire rom som en liten leilighet: den ene siden sender blodet en kort tur til lungene, mens den sterkeste siden sender blodet helt ned til tærne dine.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Den sterkeste hjertehalvdelen er på pasientens venstre side.',
    },
    options: [
      '4 kamre · Venstre side pumper til kroppen',
      '2 kamre · Høyre side pumper til kroppen',
      '4 kamre · Høyre side pumper til kroppen',
      '6 kamre · Begge pumper til lungene',
    ],
    correctIndex: 0,
    acceptedAnswers: ['4 kamre venstre', '4 og venstre', 'fire kamre venstre'],
    explanation:
      'Menneskehjertet har 4 kamre (2 forkamre og 2 hjertekamre). Venstre hjertekammer har tykkest muskelvegg fordi det pumper blod gjennom aorta ut i hele kroppen.',
  },
  {
    id: 'hq-kropp-5',
    category: 'kropp',
    categoryLabel: 'Kropp & Hjerne',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilke spesialiserte «jegerceller» i immunforsvaret gjenkjenner og ødelegger virusinfiserte celler (og blir ekstra sterke etter en vaksine)?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'immune_tcell',
      title: 'Blå forsvarscelle med reseptorer som låser seg på et virus',
      caption: 'Patruljerer i blodet og lymfen for å finne fremmede inntrengere.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: 'Modnes i brisselen (Thymus)',
      context: 'Sammen med B-celler (som lager antistoffer) utgjør de kroppens hukommelsesforsvar.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg er hvit i blodet, bærer forbokstaven til organet der jeg går på militærskole (Thymus), og glemmer aldri et virus jeg har møtt før.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'En type hvite blodceller kalt «...celler / lymfocytter».',
    },
    options: ['T-celler (T-lymfocytter)', 'Røde blodceller', 'Blodplater', 'Insulinceller'],
    correctIndex: 0,
    acceptedAnswers: ['t-celler', 't celler', 't-lymfocytter', 'hvite blodceller'],
    explanation:
      'T-celler modnes i thymus (brisselen) bak brystbenet. Dreper-T-celler fjerner infiserte celler, mens hjelper-T-celler varsler resten av immunforsvaret.',
  },
  {
    id: 'hq-kropp-6',
    category: 'kropp',
    categoryLabel: 'Kropp & Hjerne',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilket hormon skiller hjernen ut om kvelden når det blir mørkt for å gjøre oss søvnige – og som bremses av sterkt blått skjermlys?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'sleep_rem_wave',
      title: 'Halvmåne, søvnkurve og mobilskjerm som sender blått lys',
      caption: 'Produseres i konglekjertelen (epifysen) når mørket senker seg.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: 'Stiger ca. kl. 21–22 (forskjøvet hos tenåringer!)',
      context: 'Hos 13–18-åringer starter produksjonen ofte 1–2 timer senere enn hos voksne.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg er kroppens naturlige «god natt»-signal. Når du scroller på mobilen midt på natten tror hjernen det er midt på dagen og stopper å sende meg ut.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Hormonet begynner på «Mel...».',
    },
    options: ['Melatonin', 'Adrenalin', 'Kortisol', 'Endorfin'],
    correctIndex: 0,
    acceptedAnswers: ['melatonin'],
    explanation:
      'Melatonin styrer døgnrytmen vår. Hos ungdom forskyves melatoninutskillelsen naturlig senere på kvelden – og sterkt blått lys rett før leggetid demper den ytterligere.',
  },

  // ================= KULTUR & SAMFUNN (6) =================
  {
    id: 'hq-kult-1',
    category: 'kultur',
    categoryLabel: 'Kultur & Samfunn',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilken verdensberømt japansk animasjonsfilm av Hayao Miyazaki handler om en tiåring som må jobbe i et magisk badehus for å redde foreldrene sine?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'anime_torii',
      title: 'Rød japansk torii-port, badehuslykt og magisk elvedrage',
      caption: 'Håndtegnet Studio Ghibli-stil med ånder og gylne lykter.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '2001 · Oscar-vinner (2003)',
      context: 'Var i nesten 20 år den mest innbringende filmen i Japans historie.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Foreldrene mine ble til griser fordi de spiste mat som ikke var deres, navnet mitt ble stjålet av heksen Yubaba, og bare ved å huske hvem jeg er kan jeg slippe fri.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Norsk tittel handler om Chihiro og heksene («... bort»).',
    },
    options: ['Chihiro og heksene (Spirited Away)', 'Min nabo Totoro', 'Det levende slottet', 'Your Name'],
    correctIndex: 0,
    acceptedAnswers: ['chihiro og heksene', 'spirited away'],
    explanation:
      '«Chihiro og heksene» (Spirited Away, 2001) av Studio Ghibli er regnet som en av verdens fremste animasjonsfilmer og vant Oscar for beste animasjonsfilm.',
  },
  {
    id: 'hq-kult-2',
    category: 'kultur',
    categoryLabel: 'Kultur & Samfunn',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvem er den anonyme britiske gatekunstneren bak verket «Girl with Balloon» som makulerte seg selv på auksjon i London?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'graffiti_spray',
      title: 'Sjablong-kunst av jente som strekker seg etter rød hjerteballong',
      caption: 'En sprayboks og en gullramme som strimler halvparten av bildet.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: 'Oktober 2018 · ~11 millioner kr',
      context: 'Rett etter hammerslaget hos Sotheby’s gikk makuleringsmaskinen gjemt i rammen i gang.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Ingen vet hvem jeg egentlig er, men mine svarte sjablonger dukker opp på murvegger over natten – og jeg ødela mitt eget bilde så det ble dobbelt så verdifullt.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Kunstnernavnet begynner på B og kommer fra Bristol.',
    },
    options: ['Banksy', 'Keith Haring', 'Pøbel', 'Jean-Michel Basquiat'],
    correctIndex: 0,
    acceptedAnswers: ['banksy'],
    explanation:
      'Banksy skjulte en makulator i rammen på «Girl with Balloon» i 2018. Det halv-strimlede verket fikk ny tittel: «Love is in the Bin».',
  },
  {
    id: 'hq-kult-3',
    category: 'kultur',
    categoryLabel: 'Kultur & Samfunn',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilket berømt norsk maleri fra 1893 viser en skikkelse som holder seg for ørene under en blodrød himmel over Oslofjorden?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'nordic_aurora_art',
      title: 'Bølgende oransje-rød himmel over blå fjord og bro',
      caption: 'Ekspresjonistisk mesterverk som inspirerte en velkjent skrekk-emoji (😱).',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '1893 · 4 originalversjoner',
      context: 'Malt av Edvard Munch og henger i dag i både Nasjonalmuseet og MUNCH i Oslo.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Det er egentlig ikke mannen på broen som roper høyest – maleren skrev at han hørte et uendelig rop gjennom selve naturen.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Ett enkelt ord som beskriver en høy lyd fra halsen.',
    },
    options: ['Skrik', 'Madonna', 'Vampyr', 'Solen'],
    correctIndex: 0,
    acceptedAnswers: ['skrik', 'the scream'],
    explanation:
      'Edvard Munchs «Skrik» (1893) er et av verdens mest ikoniske kunstverk. Den dramatiske røde himmelen kan faktisk ha vært inspirert av vulkanstøv fra Krakatau!',
  },
  {
    id: 'hq-kult-4',
    category: 'kultur',
    categoryLabel: 'Kultur & Samfunn',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hva heter den samiske trommen som historisk ble brukt i seremonier og fortellinger, dekorert med symboler for sola, dyr og naturen?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'sami_lavvu_sun',
      title: 'Oval tromme med solkors-symbol i midten og figurer rundt',
      caption: 'Dekorert med rød barkekstrakt og reinhorn-hammer.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: 'Over 70 bevarte historiske trommer · 2022',
      context: 'I 2022 ble den berømte Poala-Ánde-trommen (Anders Paulsens tromme) ført hjem til Karasjok.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Midt på skinnet mitt lyser Beaivi (sola) med fire stråler ut til hvert verdenshjørne. En liten messingring danser over meg når jeg slås på.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Kalles «runebomme» på norsk eller «goavddis / gievrie» på samisk.',
    },
    options: [
      'Runebomme (Goavddis / Samisk tromme)',
      'Hardingfele',
      'Kantele',
      'Lur',
    ],
    correctIndex: 0,
    acceptedAnswers: ['runebomme', 'goavddis', 'gievrie', 'samisk tromme'],
    explanation:
      'Runebommen (nordsamisk: goavddis, sørsamisk: gievrie) er et sentralt samisk kulturobjekt som forteller om samisk kosmologi, natur og historie.',
  },
  {
    id: 'hq-kult-5',
    category: 'kultur',
    categoryLabel: 'Kultur & Samfunn',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilken teater- og demokratitradisjon oppstod i Antikkens Athen for over 2 500 år siden med tragedier og komedier i halvsirkelformede bygg?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'greek_amphitheater',
      title: 'Steintrapper i halvsirkel og to teatermasker (smil & gråt)',
      caption: 'Akustikken er så god at man hører en mynt falle fra øverste rad.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: 'ca. 500 f.Kr. · opptil 15 000 tilskuere',
      context: 'Skuespillerne bar store masker med innebygde megafon-munner!',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'To masker er mitt kjennemerke – den ene ler så tårene triller, den andre sørger over skjebnen i gudenes by.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Gresk teater / drama i det gamle ...',
    },
    options: [
      'Det antikke greske teateret (Athen)',
      'Gladiatorkampene i Colosseum',
      'Shakespeares Globe',
      'Vikingenes tingplass',
    ],
    correctIndex: 0,
    acceptedAnswers: ['gresk teater', 'antikke greske teater', 'athen', 'greske drama'],
    explanation:
      'I antikkens Athen rundt 500 f.Kr. ble både tragedie, komedie og demokrati utviklet. Ord som «teater», «drama» og «komedie» stammer direkte fra gresk.',
  },
  {
    id: 'hq-kult-6',
    category: 'kultur',
    categoryLabel: 'Kultur & Samfunn',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilken sørkoreansk film fra 2019 ble den aller første ikke-engelskspråklige filmen som vant Oscar for Beste Film?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'cinema_film_reel',
      title: 'Filmspole med kjellervindu og en luksusvilla på toppen',
      caption: 'Handler om to familier fra helt ulike samfunnsklasser som flettes sammen.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '2019 · 4 Oscar-priser',
      context: 'Regissert av Bong Joon-ho; vant også Gullpalmen i Cannes.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'En fattig familie sniker seg én etter én inn som lærere, sjåfør og hushjelp hos en styrtrik familie – akkurat som en organisme som lever på en vert.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Ordet betyr en organisme som snylter på en annen (engelsk tittel: P...).',
    },
    options: ['Parasite (Parasitt)', 'Squid Game', 'Train to Busan', 'Oldboy'],
    correctIndex: 0,
    acceptedAnswers: ['parasite', 'parasitt'],
    explanation:
      'Bong Joon-hos «Parasite» skrev filmhistorie på Oscar-utdelingen i 2020 som første ikke-engelskspråklige vinner av Beste Film.',
  },

  // ================= MUSIKK & LYD (6) =================
  {
    id: 'hq-mus-1',
    category: 'musikk',
    categoryLabel: 'Musikk & Lyd',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'I hvilket nabolag i New York oppstod hiphop-kulturen (DJ-ing, rapping, breakdance og graffiti) på en blokkfest i 1973?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'vinyl_turntable',
      title: 'To platespillere, mikser og mikrofon i New York-gate',
      caption: 'DJ Kool Herc brukte to like plater til å forlenge trommepartiet («breaket»).',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '11. august 1973 · 1520 Sedgwick Avenue',
      context: 'Bydelen feiret nylig hiphopens 50-årsjubileum med konserter verden over.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Det startet ikke i et dyrt studio, men i fellesrommet i en boligblokk nord på Manhattan – der to vinylplater skapte verdens største musikksjanger.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Bydelen heter «The ...» og rimer litt på «fons».',
    },
    options: ['The Bronx', 'Brooklyn', 'Queens', 'Harlem'],
    correctIndex: 0,
    acceptedAnswers: ['bronx', 'the bronx'],
    explanation:
      '11. august 1973 arrangerte DJ Kool Herc og søsteren Cindy en «Back to School Jam» i The Bronx, som regnes som hiphopens fødselsdag.',
  },
  {
    id: 'hq-mus-2',
    category: 'musikk',
    categoryLabel: 'Musikk & Lyd',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilket klassisk norsk musikkalbum/låt fra 1985 har en ikonisk musikkvideo som blander levende film og blyanttegnet rotoskop-animasjon?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'synthesizer_keys',
      title: 'Hvit synthesizer og blyantskissene av en motorsykkelfører i en tegneserie',
      caption: 'En berømt synth-riff og et høyt toneleie som fortsatt går viralt på TikTok.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '1985 · Over 2 milliarder visninger',
      context: 'Første norske låt som nådde 1.-plass på Billboard Hot 100 i USA.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'En jente på kafé strekker hånden inn i et tegneserieblad – plutselig synger tre gutter fra Oslo så høyt at selv glass nesten sprekker.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'a-ha sin største hit!',
    },
    options: ['Take On Me (a-ha)', 'The Sun Always Shines on T.V.', 'What Does the Fox Say', 'Firestone'],
    correctIndex: 0,
    acceptedAnswers: ['take on me', 'take on me a-ha', 'aha take on me'],
    explanation:
      'a-ha sin «Take On Me» (1985) fikk over 3 000 håndtegnede blyantskisser for videoen og er en av musikkhistoriens mest kjente synthpop-låter.',
  },
  {
    id: 'hq-mus-3',
    category: 'musikk',
    categoryLabel: 'Musikk & Lyd',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hva kalles tallet (for eksempel 120 eller 140) som måler hvor fort en sang går i antall pulsslag per minutt?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'soundwave_eq',
      title: 'Metronom-pendel og pulserende taktlinje over lydbølger',
      caption: 'House ligger ofte rundt 124, mens drum & bass kan være 174!',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '60 – 180 slag/minutt · 120 = marsjtakt',
      context: 'Produsenter og DJ-er matcher dette tallet for å mikse to låter sømløst sammen.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg er ikke lydstyrke i desibel og ikke tonehøyde i hertz — jeg er musikkens egen puls, akkurat som hjerteslagene dine.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Forkortes til tre bokstaver fra engelsk: «Beats Per Minute».',
    },
    options: ['BPM (Tempo)', 'Decibel (dB)', 'Oktav', 'Reverb'],
    correctIndex: 0,
    acceptedAnswers: ['bpm', 'beats per minute', 'tempo'],
    explanation:
      'BPM står for Beats Per Minute og angir tempoet i musikken. Pop og house ligger typisk på 100–130 BPM, mens hiphop ofte er 75–95 BPM.',
  },
  {
    id: 'hq-mus-4',
    category: 'musikk',
    categoryLabel: 'Musikk & Lyd',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilken berømt stemmekorrigeringsteknologi fra 1997 ble utviklet for å rette sure toner, men ble i stedet et stilgrep brukt av Cher, T-Pain og Travis Scott?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'hiphop_mic',
      title: 'Mikrofon med trinnvis digital pitch-kurve som låser tonen',
      caption: 'Utviklet av en ingeniør som egentlig forsket på seismiske oljebølger!',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '1997 · Cher «Believe» (1998)',
      context: 'Andy Hildebrand brukte matematikk fra lydbølger i jordskorpen til å lage programvaren.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Når du skrur meg på maks, hopper stemmen rett mellom tonene uten glidning, som en syngende robot i moderne pop og rap.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Engelsk sammensatt ord: «Auto-...».',
    },
    options: ['Auto-Tune', 'Vocoder-tape', 'Dolby Atmos', 'MIDI-looper'],
    correctIndex: 0,
    acceptedAnswers: ['auto-tune', 'autotune', 'auto tune'],
    explanation:
      'Auto-Tune ble lansert i 1997 av Antares Audio Technologies og gikk fra å være en hemmelig studiofiks til å definere lyden av moderne pop og hiphop.',
  },
  {
    id: 'hq-mus-5',
    category: 'musikk',
    categoryLabel: 'Musikk & Lyd',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvilken svensk strømmetjeneste for musikk og podkast ble startet i 2006 og endret måten hele verden lytter til musikk på?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'streaming_vinyl_cloud',
      title: 'Grønn lydbølge-sirkel som erstatter stabler av CD-plater',
      caption: 'Samler over 100 millioner låter i én app og lager personlig årskavalkade hver desember.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: 'Grunnlagt 2006 · > 600 mill. brukere',
      context: 'Startet i Stockholm av Daniel Ek og Martin Lorentzon; lansert i 2008.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Hver desember deler ungdom skjermbilder av min «Wrapped»-liste på sosiale medier for å vise hvem som hørte mest på favorittartisten sin.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Grønt ikon med tre svarte lydbuer.',
    },
    options: ['Spotify', 'SoundCloud', 'Tidal', 'Bandcamp'],
    correctIndex: 0,
    acceptedAnswers: ['spotify'],
    explanation:
      'Spotify ble startet i Sverige i 2006 som et lovlig og lynraskt alternativ til ulovlig fildeling, og er i dag verdens største musikkstrømmetjeneste.',
  },
  {
    id: 'hq-mus-6',
    category: 'musikk',
    categoryLabel: 'Musikk & Lyd',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hva het den bærbare kassettspilleren fra 1979 som for første gang lot ungdom ta med favorittmusikken ut på joggetur og på bussen med hodetelefoner?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'cassette_tape',
      title: 'Blå-sølv lommespiller med kassett og lette oransje skum-hodetelefoner',
      caption: 'Magnetbånd inni en liten plastboks som kunne spoles tilbake med en blyant!',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '1. juli 1979 · Over 400 mill. solgt',
      context: 'Lansert av Sony; kjent i nyere tid gjennom Star-Lord i «Guardians of the Galaxy».',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Navnet mitt setter sammen «å gå» og «mann» på engelsk — lenge før iPhone og AirPods gjorde jeg gaten til et privat lydrom.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Sony ...',
    },
    options: ['Walkman (Sony Walkman)', 'Discman', 'iPod Shuffle', 'Boomblaster'],
    correctIndex: 0,
    acceptedAnswers: ['walkman', 'sony walkman'],
    explanation:
      'Sony Walkman (1979) gjorde musikklytting personlig og mobil for aller første gang, og banet vei for senere MP3-spillere og smarttelefoner.',
  },

  // ================= TEKNOLOGI & ROMFART (6) =================
  {
    id: 'hq-tek-1',
    category: 'teknologi',
    categoryLabel: 'Teknologi & Romfart',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hvem fant opp World Wide Web (HTML, URL og HTTP) i 1989 ved forskningssenteret CERN — og ga det bort helt gratis til hele verden?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'web_hypertext',
      title: 'Sammenkoblede nettsidenoder med <HTML> og https://',
      caption: 'Et spindelvev av klikkbare lenker mellom dokumenter på tvers av datamaskiner.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: 'Mars 1989 · Første nettside 1991',
      context: 'Den aller første nettsiden forklarte hvordan hypertekst fungerte — uten bilder!',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg kunne blitt verdens rikeste mann hvis jeg tok patent på oppfinnelsen min, men i stedet ga jeg menneskeheten «www» gratis så alle kunne dele kunnskap.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Britisk informatiker som heter Tim ...-Lee.',
    },
    options: ['Tim Berners-Lee', 'Alan Turing', 'Ada Lovelace', 'Linus Torvalds'],
    correctIndex: 0,
    acceptedAnswers: ['tim berners-lee', 'tim berners lee', 'berners-lee'],
    explanation:
      'Sir Tim Berners-Lee skapte World Wide Web ved CERN i 1989–1991 og insisterte på åpne, gratis standarder slik at nettet skulle tilhøre alle.',
  },
  {
    id: 'hq-tek-2',
    category: 'teknologi',
    categoryLabel: 'Teknologi & Romfart',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hva heter «gen-saksen» inspirert av bakteriers immunforsvar som lar forskere klippe og redigere DNA med ekstrem presisjon?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'crispr_scissors',
      title: 'Molekylær saks som klipper presist i en DNA-tråd med guide-RNA',
      caption: 'Kan rette sykdomsfremkallende genfeil eller lage mer hardføre planter.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '2012 · Nobelprisen i kjemi 2020',
      context: 'Utviklet av Jennifer Doudna og Emmanuelle Charpentier.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg høres ut som noe sprøtt og knasende på engelsk («crisper»), men inni biologilaboratoriet fungerer jeg som «Søk og Erstatt» for livets kode.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Forkortelsen skrives C-R-I-S-P-R (ofte med Cas9).',
    },
    options: ['CRISPR (CRISPR-Cas9)', 'PCR-test', 'MRI-skanning', 'mRNA-kapsel'],
    correctIndex: 0,
    acceptedAnswers: ['crispr', 'crispr-cas9', 'crispr cas9'],
    explanation:
      'CRISPR-Cas9 ble oppdaget gjennom studier av hvordan bakterier forsvarer seg mot virus, og ga Doudna og Charpentier Nobelprisen i kjemi i 2020.',
  },
  {
    id: 'hq-tek-3',
    category: 'teknologi',
    categoryLabel: 'Teknologi & Romfart',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hva heter verdens kraftigste infrarøde romteleskop som ble skutt opp på 1. juledag og ser lys fra de aller første galaksene etter Big Bang?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'satellite_orbit',
      title: '18 sekskantede gullbelagte speil i bikubemønster over solskjold',
      caption: 'Går i bane 1,5 millioner km fra jorda og ser gjennom støvskyer med infrarødt syn.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '25. desember 2021 · 6,5 meter speil',
      context: 'Samarbeid mellom NASA, ESA og CSA; følger opp Hubble-teleskopet.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg brettet meg ut som en gigantisk gull-origami i verdensrommet, og mine fem tynne sølvskjold holder instrumentene iskalde så jeg kan se 13,5 milliarder år tilbake i tid.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Forkortes JWST.',
    },
    options: [
      'James Webb-teleskopet',
      'Hubble-teleskopet',
      'Kepler-observatoriet',
      'Voyager-sonden',
    ],
    correctIndex: 0,
    acceptedAnswers: ['james webb', 'james webb-teleskopet', 'jwst', 'james webb space telescope'],
    explanation:
      'James Webb Space Telescope (JWST) har 18 gullbelagte berylliumspeil og studerer både tidlige galakser og atmosfæren til fjerne eksoplaneter.',
  },
  {
    id: 'hq-tek-4',
    category: 'teknologi',
    categoryLabel: 'Teknologi & Romfart',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hva kalles en databit i en kvantedatamaskin som kan være både 0 og 1 samtidig (superposisjon) før den måles?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'quantum_qubit',
      title: 'Bloch-sfære som svever mellom 0 (nordpol) og 1 (sørpol)',
      caption: 'I stedet for bare av/på utnytter denne bølge-egenskaper fra kvantefysikken.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '−273,14 °C (nær absolutt nullpunkt)',
      context: '500 av disse i superposisjon kan representere flere tilstander enn atomer i universet!',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'En vanlig databit er som en mynt som ligger med enten kron eller mynt opp. Jeg er mynten mens den fortsatt snurrer raskt i luften.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Sammensatt av «kvante» og «bit» — på engelsk q...',
    },
    options: ['Qubit (Kvantebit)', 'Gigabyte', 'Transistor', 'Pixel'],
    correctIndex: 0,
    acceptedAnswers: ['qubit', 'kvantebit'],
    explanation:
      'En qubit (kvantebit) bruker superposisjon og sammenfiltring, noe som gjør kvantedatamaskiner ekstremt raske til kjemi-, material- og krypteringsberegninger.',
  },
  {
    id: 'hq-tek-5',
    category: 'teknologi',
    categoryLabel: 'Teknologi & Romfart',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hva heter navnet på den bitte lille elektroniske komponenten (oppfunnet i 1947) som fungerer som lynrask bryter, og som det finnes milliarder av inne i mobilen din?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'silicon_chip',
      title: 'Silisiumbrikke i nærbilde med mikroskopiske gullkretser',
      caption: 'Erstattet store glødende radiorør som brant opp og tok opp hele rom.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '1947 · over 15 milliarder i én mobilbrikke',
      context: 'De minste i dag er bare noen få nanometer brede – mindre enn et virus!',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg er så liten at millioner får plass på et knappenålshode, men uten mine raske ja- og nei-signaler ville verken gaming-PC-er eller mobiler eksistert.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Begynner på «Tran...» og ga oppfinnerne Nobelprisen i fysikk.',
    },
    options: ['Transistor', 'Kondensator', 'Battericelle', 'Optisk fiber'],
    correctIndex: 0,
    acceptedAnswers: ['transistor', 'transistoren'],
    explanation:
      'Transistoren fra 1947 startet hele den digitale tidsalderen. Moderne prosessorer pakker titalls milliarder transistorer på en brikke på størrelse med en fingernegl.',
  },
  {
    id: 'hq-tek-6',
    category: 'teknologi',
    categoryLabel: 'Teknologi & Romfart',
    targetAgeNote: '13–18 år',
    promptQuestion:
      'Hva heter naturfenomenet som oppstår når elektrisk ladede partikler fra solvinden kolliderer med atmosfæren langs jordas magnetfelt rundt polene?',
    visualHint: {
      roleLabel: 'Deltaker A · Bildehint',
      artworkId: 'aurora_magnetosphere',
      title: 'Solvindpartikler som styres ned mot polene og danner grønne lysbånd',
      caption: 'Oksygen i ~100 km høyde gløder grønt, og i ~250 km høyde gløder det rødt.',
    },
    dataHint: {
      roleLabel: 'Deltaker B · Årstall & Tall',
      primaryStat: '100–300 km høyde · ~400 km/s solvind',
      context: 'Kristian Birkeland forklarte mekanismen i Norge allerede rundt år 1900.',
    },
    riddleHint: {
      roleLabel: 'Deltaker C · Gåte',
      riddle:
        'Jeg danser som et lydløst grønt og lilla forheng over vinternatten når solen har sendt en usynlig storm mot nord.',
    },
    bonusHint: {
      roleLabel: 'Deltaker D · Ekstra spor',
      clue: 'Kalles «Aurora borealis» på latin.',
    },
    options: ['Nordlys (Aurora borealis)', 'Kometstøv', 'Perlemorskyer', 'Lynnedslag'],
    correctIndex: 0,
    acceptedAnswers: ['nordlys', 'aurora borealis', 'aurora'],
    explanation:
      'Nordlys oppstår når partikler fra sola treffer oksygen- og nitrogenatomer i øvre atmosfære. Den norske forskeren Kristian Birkeland løste gåten med sitt Terrella-eksperiment.',
  },
];
