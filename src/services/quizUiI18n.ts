/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SupportedLanguage } from './i18n';
import { QuizCategory, QuizEdition } from '../data/quizQuestions';
import { QuizTeamColor, QuizTeamDef } from './quizService';

export interface QuizUiTexts {
  close: string;
  expand: string;
  compact: string;
  standardWin: string;
  minimize: string;
  dockLeft: string;
  dockCenter: string;
  dockRight: string;
  dragMoveHint: string;
  codeLabel: string;
  guestOrHostNote: string;
  maxSecPrefix: string;
  bingoBtn: string;
  remoteBingoBtn: string;

  tabHost: string;
  tabBigScreen: string;
  tabTeamPlay: string;
  tabJoin: string;
  tabJoinGuest: string;
  tabYourTeamPrefix: string;
  tabWatchBigScreen: string;

  edAdult: string;
  edFamily: string;
  edChristmas: string;
  edSenior: string;

  titleAdult: string;
  titleFamily: string;
  titleSenior: string;
  titleChristmas: string;
  shortAdult: string;
  shortFamily: string;
  shortSenior: string;
  shortChristmas: string;

  joinedBanner: string;
  customizeLayoutBtn: string;
  doneLayoutBtn: string;
  columnsLabel: string;
  colOneLabel: string;
  swapColsBtn: string;
  resetLayoutBtn: string;
  saveGlobalBtn: string;
  savingGlobalBtn: string;
  globalSavedOk: string;
  globalSavedErr: string;

  cardCodeBar: string;
  cardActivityBar: string;
  cardQuestion: string;
  cardMime: string;
  cardLeaderboard: string;
  cardTeams: string;
  cardTips: string;
  collapsedTag: string;
  expandBtn: string;
  compressBtn: string;

  codeHostHint: string;
  copyCodeBtn: string;
  copiedBtn: string;
  copyJoinLinkBtn: string;
  linkCopiedBtn: string;
  copyTvLinkBtn: string;
  tvLinkCopiedBtn: string;
  tvModeHereBtn: string;
  allQuestionsBtn: string;
  hideQuestionListBtn: string;
  codeOpenBtn: string;
  codeHiddenBtn: string;
  maskOnBtn: string;
  maskOffBtn: string;

  modeQuestionQuiz: string;
  modeMimeBtn: string;
  timeLabel: string;
  clipLabel: string;
  randomOnPrefix: string;
  fixedOrderBtn: string;
  shuffleUsedBtn: string;
  autoReadOnBtn: string;
  autoReadOffBtn: string;
  readAloudBtn: string;
  readAnswerBtn: string;

  questionOf: string;
  openTextTag: string;
  multipleChoiceTag: string;
  answerShownStatus: string;
  finaleStatus: string;
  readyStatusPrefix: string;
  roundSuffix: string;
  translatingHint: string;

  musicQuestionHeader: string;
  musicHintScreenPrefix: string;
  songLabel: string;
  playClipBtn: string;
  pauseClipBtn: string;
  loadingClipBtn: string;
  stopClipBtn: string;
  customAudioBtn: string;
  replaceAudioBtn: string;

  openTextHostNote: string;
  showLiveOnBtn: string;
  showLiveOffBtn: string;
  submittedAnswersCount: string;
  correctBadge: string;
  wrongBadge: string;
  pickedBadge: string;
  approvePlus100Btn: string;
  fasitBadge: string;
  hostGuideHeading: string;
  showAnswerHereBtn: string;
  hiddenMaskNote: string;

  drawMixedSeniorBtn: string;
  drawRandomBtn: string;
  startQuestionBtn: string;
  timeUpRevealBtn: string;
  revealAnswerBtn: string;
  hideAnswerBtn: string;
  nextRandomSeniorBtn: string;
  nextRandomBtn: string;
  nextQuestionBtn: string;
  finishPodiumBtn: string;
  randomMusicBtn: string;
  randomMcBtn: string;
  randomOpenBtn: string;
  resetRoundBtn: string;

  leaderboardLiveTitle: string;
  participantsWithCodeSuffix: string;
  pointsShort: string;
  pointsFull: string;

  teamsSetupTitle: string;
  teamsPerTableHint: string;
  addTableBtn: string;
  answeredTag: string;
  thinkingTag: string;
  chosePrefix: string;
  scoringLabel: string;

  tipsHeading: string;
  tipsPhysical: string;
  tipsOnline: string;

  bigScreenHostPrefix: string;
  bigScreenMimeRound: string;
  bigScreenQuestionWord: string;
  codeOpenShort: string;
  codeHiddenTvNotice: string;
  fullscreenEnter: string;
  fullscreenExit: string;
  welcomeChristmas: string;
  welcomeSenior: string;
  welcomeQuiz: string;
  joinWithCodePrefix: string;
  lobbyDesc: string;
  connectedParticipantsLabel: string;
  bigScreenMusicTag: string;
  bigScreenWriteTag: string;
  songWasPrefix: string;
  audioQuestionBanner: string;
  hintPrefix: string;
  submittedFromTeams: string;
  waitingTeamWrite: string;
  secretRoundLocked: string;
  answersReceivedSuffix: string;
  rightAnswerHeader: string;
  eveningWordplayPrefix: string;
  finishedHeadline: string;

  loggedInAsPrefix: string;
  chooseWhichTeamHint: string;
  mimeChoosingTitle: string;
  mimeActingTitle: string;
  mimeWasTitle: string;
  mimeTurnChooseDesc: string;
  mimeTurnWaitDesc: string;
  mimeActingMineDesc: string;
  mimeActingOtherDesc: string;
  mimeAfterRevealDesc: string;
  teamLobbyTitle: string;
  teamLobbyDesc: string;
  writePlaceholderFallback: string;
  updateAnswerBtn: string;
  sendAnswerBtn: string;
  yourSubmittedAnswer: string;
  noneSubmitted: string;
  sentForTeamNotice: string;
  timeExpiredWaitNotice: string;
  answerRegisteredNotice: string;
  wordplayFasitPrefix: string;
  thanksTeamTitle: string;

  joinTitle: string;
  joinSubtitle: string;
  joinCodeLabel: string;
  joinNickLabel: string;
  joinNickPlaceholder: string;
  joinTableLabel: string;
  tablePrefix: string;
  joinCustomTeamLabel: string;
  joinCustomPlaceholder: string;
  joinBtn: string;
  joiningBtn: string;
  hostPayPrompt: string;
  hostPayBtn: string;

  mimeRoundLabel: string;
  turnNowLabel: string;
  secretMimeHeading: string;
  showWordBtn: string;
  hideWordBtn: string;
  secretHiddenNote: string;
  mimeCorrect100: string;
  mimePartial50: string;
  mimeTimeout0: string;
  mimeTeamSucceeded: string;
  mimeTeamTimedOut: string;
  mimeWordWas: string;
  mimeNextTeamBtn: string;
  mimeHowItWorks: string;
  mimePick5Label: string;
  mimeDraw5Btn: string;
  mimeSeeAllBtn: string;
  mimeHideAllBtn: string;
  mimeSelectedTag: string;
  mimeUsedTag: string;
  mimePickTag: string;
  mimeLaunchBtn: string;

  listAllPrefix: string;
  listAllFilter: string;
  listOpenFilter: string;
  listMcFilter: string;
  listSearchPlaceholder: string;
  listNoMatch: string;
  listRunNowBtn: string;
  listHiddenAns: string;
}

const NB_QUIZ: QuizUiTexts = {
  close: 'Lukk',
  expand: 'Utvid',
  compact: 'Kompakt',
  standardWin: 'Standard vindu',
  minimize: 'Minimer til liten flytende linje',
  dockLeft: 'Fest til venstre side av skjermen',
  dockCenter: 'Midtstill på skjermen',
  dockRight: 'Fest til høyre side av skjermen',
  dragMoveHint: 'Dra for å flytte',
  codeLabel: 'Kode:',
  guestOrHostNote: 'Deltaker med kode eller arrangør',
  maxSecPrefix: 'Maks',
  bingoBtn: '📺 Bingo',
  remoteBingoBtn: '📡 Avstandsbingo',

  tabHost: '🎛️ Arrangør & Fasit',
  tabBigScreen: '📺 Storskjerm / TV',
  tabTeamPlay: '📱 Lagskjerm (Mobil / Brett)',
  tabJoin: '🔗 Delta med kode',
  tabJoinGuest: '🔗 Koble til Quiz (Gratis med kode)',
  tabYourTeamPrefix: '📱 Ditt Lag',
  tabWatchBigScreen: '📺 Se Storskjerm',

  edAdult: '🎭 QUIZ',
  edFamily: '🎈 Familie & Barn',
  edChristmas: '🎄 JuleQuiz',
  edSenior: '👵 Senior Grenland Quiz',

  titleAdult: 'QUIZ — Kultur-, Musikk- & Fanquiz',
  titleFamily: 'Familie- & Barnequiz — Kultur, Musikk & Ordlek',
  titleSenior: 'Senior Grenland Quiz — Musikk-gjetting, Lokalhistorie & Skriv-svar',
  titleChristmas: 'JuleQuiz — Katolsk Familiequiz & Mimelek',
  shortAdult: 'QUIZ',
  shortFamily: 'Familie- & Barnequiz',
  shortSenior: 'Senior Grenland Quiz',
  shortChristmas: 'JuleQuiz & Mimelek',

  joinedBanner: 'ble med på laget med koden!',
  customizeLayoutBtn: '🎛️ Tilpass & flytt paneler',
  doneLayoutBtn: '✅ Ferdig med visning',
  columnsLabel: 'Kolonner:',
  colOneLabel: '1 kolonne',
  swapColsBtn: '⇄ Bytt side',
  resetLayoutBtn: '↺ Tilbakestill',
  saveGlobalBtn: '💾 Lagre som global standard',
  savingGlobalBtn: '⏳ Lagrer...',
  globalSavedOk: '✓ Lagret som global standard for alle!',
  globalSavedErr: 'Kunne ikke lagre global standard.',

  cardCodeBar: '📡 Deltakerkode & TV-lenke',
  cardActivityBar: '🎙️ Aktivitet, Tid & Trekk',
  cardQuestion: '❓ Aktivt spørsmål & Fasit',
  cardMime: '🎭 Katolsk Jule-Mimelek',
  cardLeaderboard: '🏆 Stillingsliste (Live)',
  cardTeams: '👥 Lag & Bord',
  cardTips: '💡 Arrangørtips',
  collapsedTag: '(komprimert)',
  expandBtn: 'Utvid',
  compressBtn: 'Komprimer',

  codeHostHint: '📡 Deltakerkode (åpen for alle skjermer · fasiter og privat arrangør-innlogging holdes skjult):',
  copyCodeBtn: '📋 Kopier kode',
  copiedBtn: '✓ Kopiert!',
  copyJoinLinkBtn: '🔗 Deltakerlenke',
  linkCopiedBtn: '✓ Lenke kopiert!',
  copyTvLinkBtn: '📺 Kopier TV / Prosjektor-lenke',
  tvLinkCopiedBtn: '✓ TV-lenke kopiert!',
  tvModeHereBtn: '🖥️ Ren TV-visning her',
  allQuestionsBtn: '📖 Alle spørsmål & fasit',
  hideQuestionListBtn: 'Skjul fasitliste',
  codeOpenBtn: '📡 Deltakerkode ÅPEN på alle skjermer (Klikk for å skjule)',
  codeHiddenBtn: '🔒 Deltakerkode SKJULT på TV (Klikk for å åpne)',
  maskOnBtn: '🙈 Prosjektormaske PÅ (Fasit & kode skjult her)',
  maskOffBtn: '🙈 Skjul fasit & kode på min skjerm',

  modeQuestionQuiz: '🎙️ Spørsmålsquiz',
  modeMimeBtn: '🎭 Mimelek',
  timeLabel: 'Tid:',
  clipLabel: '🎵 Klipp:',
  randomOnPrefix: '🔀 Tilfeldig trekk: PÅ',
  fixedOrderBtn: '📋 Rekkefølge: Fast',
  shuffleUsedBtn: '🔄 Stokk',
  autoReadOnBtn: '🔊 Stemme: PÅ',
  autoReadOffBtn: '🔇 Stemme: AV',
  readAloudBtn: '🔊 Les opp',
  readAnswerBtn: '🔊 Les opp fasit',

  questionOf: 'Spørsmål {cur} av {total}',
  openTextTag: '✍️ Skriv svar (AhaSlides)',
  multipleChoiceTag: '☑️ Flervalg A–D',
  answerShownStatus: '✓ Fasit vist',
  finaleStatus: '🏆 Finale',
  readyStatusPrefix: 'Klar til start',
  roundSuffix: 'runde',
  translatingHint: 'Oversetter spørsmål...',

  musicQuestionHeader: '🎵 Musikk-gjettespørsmål · Lydklipp i appen',
  musicHintScreenPrefix: 'Hint som vises på skjerm:',
  songLabel: 'Låt:',
  playClipBtn: '▶️ Spill lydklipp',
  pauseClipBtn: '⏸️ Pause klipp',
  loadingClipBtn: '⏳ Laster klipp...',
  stopClipBtn: '⏹️ Stopp',
  customAudioBtn: 'Egen lydfil',
  replaceAudioBtn: 'Bytt lydfil',

  openTextHostNote: '✍️ Deltakerne skriver inn egne svar på mobilen og de vises på storskjermen!',
  showLiveOnBtn: '👁️ Vises live på Storskjerm: PÅ',
  showLiveOffBtn: '🙈 Skjult til fasit: AV',
  submittedAnswersCount: 'Innsendte svar',
  correctBadge: '✓ RIKTIG',
  wrongBadge: '✕ FEIL',
  pickedBadge: '✓ VALGT',
  approvePlus100Btn: '✓ Godkjenn (+100 p)',
  fasitBadge: '✓ FASIT',
  hostGuideHeading: '🎙️ Arrangørens Fasit & Ordlek-manus (skjult for publikum til du aktivt deler den):',
  showAnswerHereBtn: '👁️ Vis fasit her',
  hiddenMaskNote: '🙈 Skjult på din skjerm (Prosjektormaske PÅ) — publikum kan ikke smuglese fasiten.',

  drawMixedSeniorBtn: '🎲 Trekk blandet (Musikk + Quiz · {sec} sek)',
  drawRandomBtn: '🎲 Trekk neste spørsmål (Tilfeldig · {sec} sek)',
  startQuestionBtn: '▶ Start Spørsmål {n} ({sec} sek)',
  timeUpRevealBtn: '⏰ Tiden er ute! Vis fasit & Poeng',
  revealAnswerBtn: '✨ Vis fasit til publikum & Poeng',
  hideAnswerBtn: '🙈 Skjul fasit fra publikum',
  nextRandomSeniorBtn: '🎲 Neste tilfeldige (Musikk + Quiz · {done}/{total})',
  nextRandomBtn: '🎲 Neste tilfeldige spørsmål ({done}/{total})',
  nextQuestionBtn: '➔ Neste spørsmål ({next} av {total})',
  finishPodiumBtn: '🏆 Avslutt & Vis Vinnerpodium',
  randomMusicBtn: '🎵 Tilfeldig Musikk',
  randomMcBtn: '☑️ Tilfeldig A–D',
  randomOpenBtn: '✍️ Tilfeldig Skriv-svar',
  resetRoundBtn: '↺ Nullstill poeng & ny runde',

  leaderboardLiveTitle: 'Stillingsliste (Live)',
  participantsWithCodeSuffix: 'deltakere med kode',
  pointsShort: 'p',
  pointsFull: 'poeng',

  teamsSetupTitle: 'Lag & Bordoppsett',
  teamsPerTableHint: '4–5 personer per bordskjerm',
  addTableBtn: '+ Bord',
  answeredTag: '✓ Svart',
  thinkingTag: 'Tenker...',
  chosePrefix: 'Valgte',
  scoringLabel: 'Poengstilling:',

  tipsHeading: '💡 Slik kjører dere quizen sammen:',
  tipsPhysical: 'Fysisk sal / fest: Åpne TV / Prosjektor-lenken på TV-en (fasit og kode er skjult der til du deler dem aktivt), og gi hvert bord én mobil med koden.',
  tipsOnline: 'Online / Hybrid: Deltakerne logger inn gratis med koden fra mobilen sin, velger lagfarge og stemmer innen tiden går ut!',

  bigScreenHostPrefix: 'Vert:',
  bigScreenMimeRound: '🎭 Mimelek Runde',
  bigScreenQuestionWord: 'Spørsmål',
  codeOpenShort: '📡 Deltakerkode (åpen for alle):',
  codeHiddenTvNotice: '🔒 Deltakerkode midlertidig skjult av arrangør',
  fullscreenEnter: '⛶ Fullskjerm TV',
  fullscreenExit: '⛶ Lukk Fullskjerm',
  welcomeChristmas: 'Velkommen til JuleQuiz!',
  welcomeSenior: 'Velkommen til Senior Grenland Quiz!',
  welcomeQuiz: 'Velkommen til lagquiz!',
  joinWithCodePrefix: 'Koble til med kode',
  lobbyDesc: 'Samle 4–5 personer rundt én skjerm (f.eks. Bord 1, Bord 2 eller et fargelag). Dere får {sec} sekunder til å snakke sammen og svare på hvert spørsmål!',
  connectedParticipantsLabel: 'Tilkoblede deltakere:',
  bigScreenMusicTag: '🎵 Musikk-gjetting (Lydklipp & Quiz)',
  bigScreenWriteTag: '✍️ Skriv-svar (Live på Storskjerm)',
  songWasPrefix: '🎶 Låten var:',
  audioQuestionBanner: '🎵 LYDSPØRSMÅL · Lytt til melodien & les spørsmålet under!',
  hintPrefix: '💡 Hint:',
  submittedFromTeams: 'Innsendte svar fra lagene',
  waitingTeamWrite: 'Venter på at lagene skriver inn sine svar på mobilen...',
  secretRoundLocked: 'Hemmelig runde — svarene vises når fasiten åpnes!',
  answersReceivedSuffix: 'svar mottatt så langt',
  rightAnswerHeader: '✓ RIKTIG SVAR (FASIT):',
  eveningWordplayPrefix: '😄 Kveldens ordlek:',
  finishedHeadline: 'Quizkvelden er ferdig — Her er Vinnerlaget!',

  loggedInAsPrefix: 'Pålogget som',
  chooseWhichTeamHint: 'Velg hvilket lag denne skjermen styrer:',
  mimeChoosingTitle: 'velger ord hos arrangøren',
  mimeActingTitle: 'mimer nå!',
  mimeWasTitle: 'Mimeordet var:',
  mimeTurnChooseDesc: 'Én fra laget går bort til arrangøren og velger sitt hemmelige mimeord.',
  mimeTurnWaitDesc: 'Følg med når de mimer! Neste runde er snart deres tur.',
  mimeActingMineDesc: 'Gjett ordet høyt sammen med laget ditt før klokka når 0!',
  mimeActingOtherDesc: 'Følg med når de mimer! Neste runde er snart deres tur.',
  mimeAfterRevealDesc: 'Arrangøren oppdaterer poengstillingen og sender turen videre.',
  teamLobbyTitle: 'Gjør laget klart!',
  teamLobbyDesc: 'Arrangøren starter første spørsmål snart. Diskuter svaret sammen på laget før klokka går ut.',
  writePlaceholderFallback: 'Skriv lagets svar her...',
  updateAnswerBtn: '✏️ Oppdater svar på Storskjerm',
  sendAnswerBtn: '📤 Send svar til Storskjerm ➔',
  yourSubmittedAnswer: 'Deres innsendte svar:',
  noneSubmitted: '(Ingen innsendt)',
  sentForTeamNotice: '✓ Sendt inn for {team}: «{text}» (kan endres før klokka når 0).',
  timeExpiredWaitNotice: '⏰ Tiden ({sec} sekunder) er ute! Venter på at arrangøren viser fasit.',
  answerRegisteredNotice: '✓ Svar registrert for {team}! Dere kan fortsatt ombestemme dere før klokka når 0.',
  wordplayFasitPrefix: '😄 Ordlek & fasit:',
  thanksTeamTitle: 'Takk for kampen,',

  joinTitle: 'Bli med i Quiz med kode eller lenke (Gratis · Kahoot-modus)',
  joinSubtitle: 'Åpen for barn, familie og alle aldre — ingen innlogging, e-post eller betaling kreves!',
  joinCodeLabel: 'Koblingskode fra arrangør:',
  joinNickLabel: 'Kallenavn (bruk ikke e-post eller fullt navn):',
  joinNickPlaceholder: 'f.eks. Løve, Stjerne eller Kari',
  joinTableLabel: 'Velg Bord (4–5 personer per skjerm) eller Fargelag:',
  tablePrefix: 'Bord',
  joinCustomTeamLabel: 'Valgfritt eget bord-/lagnavn (4–5 stk sammen):',
  joinCustomPlaceholder: 'f.eks. Bord 7 eller Rødt lag',
  joinBtn: '🚀 Koble til Quiz nå ➔',
  joiningBtn: '⏳ Kobler til aktiv quiz...',
  hostPayPrompt: 'Er du arrangør som vil styre quiz, få koblingskode & se fasit?',
  hostPayBtn: 'Betal & Aktiver spilletid',

  mimeRoundLabel: '🎭 Jule-Mimelek · Runde',
  turnNowLabel: 'Tur nå:',
  secretMimeHeading: '🤫 Hemmelig mimeord (skjult fra Storskjerm / TV):',
  showWordBtn: '👁️ Vis ord',
  hideWordBtn: '🙈 Skjul på min skjerm',
  secretHiddenNote: '[Skjult for å hindre smugtitting — trykk «Vis ord» for å sjekke fasit]',
  mimeCorrect100: '✅ Riktig gjettet! (+100 p)',
  mimePartial50: '🌟 Delvis riktig (+50 p)',
  mimeTimeout0: '⏰ Tid ute / Avslør (0 p)',
  mimeTeamSucceeded: 'klarte det!',
  mimeTeamTimedOut: 'Tiden gikk ut for',
  mimeWordWas: 'Ordet var:',
  mimeNextTeamBtn: '➡️ Neste lag:',
  mimeHowItWorks: 'Slik fungerer det: Én spiller fra {team} kommer bort til arrangøren og velger hvilket ord han/hun vil mime. Storskjermen avslører ingenting!',
  mimePick5Label: 'Velg mellom 5 tilfeldige ord',
  mimeDraw5Btn: '🔄 Trekk 5 nye ord',
  mimeSeeAllBtn: '📖 Se alle ord',
  mimeHideAllBtn: 'Skjul liste',
  mimeSelectedTag: '✓ VALGT',
  mimeUsedTag: 'Brukt',
  mimePickTag: 'Velg',
  mimeLaunchBtn: '▶️ Start 60 sek Mimelek for',

  listAllPrefix: 'Arrangørens oversikt & fasit',
  listAllFilter: 'Alle',
  listOpenFilter: '✍️ Skriv svar',
  listMcFilter: '☑️ Flervalg A–D',
  listSearchPlaceholder: 'Søk i spørsmål eller svar...',
  listNoMatch: 'Ingen spørsmål matchet søket. Prøv et annet ord.',
  listRunNowBtn: 'Kjør nå',
  listHiddenAns: '🙈 Fasit skjult (Prosjektormaske PÅ)',
};

const EN_QUIZ: QuizUiTexts = {
  close: 'Close',
  expand: 'Expand',
  compact: 'Compact',
  standardWin: 'Standard window',
  minimize: 'Minimize to floating bar',
  dockLeft: 'Dock left',
  dockCenter: 'Center on screen',
  dockRight: 'Dock right',
  dragMoveHint: 'Drag to move',
  codeLabel: 'Code:',
  guestOrHostNote: 'Join with code or host',
  maxSecPrefix: 'Max',
  bingoBtn: '📺 Bingo',
  remoteBingoBtn: '📡 Remote Bingo',

  tabHost: '🎛️ Host & Answers',
  tabBigScreen: '📺 Big Screen / TV',
  tabTeamPlay: '📱 Team Screen (Mobile / Tablet)',
  tabJoin: '🔗 Join with Code',
  tabJoinGuest: '🔗 Join Quiz (Free with code)',
  tabYourTeamPrefix: '📱 Your Team',
  tabWatchBigScreen: '📺 Watch Big Screen',

  edAdult: '🎭 QUIZ',
  edFamily: '🎈 Family & Kids',
  edChristmas: '🎄 Christmas Quiz',
  edSenior: '👵 Senior Grenland Quiz',

  titleAdult: 'QUIZ — Culture, Music & Pop Quiz',
  titleFamily: 'Family & Kids Quiz — Culture, Music & Wordplay',
  titleSenior: 'Senior Grenland Quiz — Music Guessing, History & Write-in',
  titleChristmas: 'Christmas Quiz — Family Quiz & Charades',
  shortAdult: 'QUIZ',
  shortFamily: 'Family & Kids Quiz',
  shortSenior: 'Senior Grenland Quiz',
  shortChristmas: 'Christmas Quiz & Charades',

  joinedBanner: 'joined the team using the code!',
  customizeLayoutBtn: '🎛️ Customize & move panels',
  doneLayoutBtn: '✅ Done editing layout',
  columnsLabel: 'Columns:',
  colOneLabel: '1 column',
  swapColsBtn: '⇄ Swap sides',
  resetLayoutBtn: '↺ Reset',
  saveGlobalBtn: '💾 Save as global default',
  savingGlobalBtn: '⏳ Saving...',
  globalSavedOk: '✓ Saved as global default for everyone!',
  globalSavedErr: 'Could not save global default.',

  cardCodeBar: '📡 Join Code & TV Link',
  cardActivityBar: '🎙️ Activity, Timer & Draw',
  cardQuestion: '❓ Active Question & Answer',
  cardMime: '🎭 Holiday Charades',
  cardLeaderboard: '🏆 Live Leaderboard',
  cardTeams: '👥 Teams & Tables',
  cardTips: '💡 Host Tips',
  collapsedTag: '(collapsed)',
  expandBtn: 'Expand',
  compressBtn: 'Collapse',

  codeHostHint: '📡 Join Code (open to all screens · answers & host login always remain private):',
  copyCodeBtn: '📋 Copy Code',
  copiedBtn: '✓ Copied!',
  copyJoinLinkBtn: '🔗 Join Link',
  linkCopiedBtn: '✓ Link Copied!',
  copyTvLinkBtn: '📺 Copy TV / Projector Link',
  tvLinkCopiedBtn: '✓ TV Link Copied!',
  tvModeHereBtn: '🖥️ Clean TV View Here',
  allQuestionsBtn: '📖 All questions & answers',
  hideQuestionListBtn: 'Hide question list',
  codeOpenBtn: '📡 Participant code OPEN on all screens (Click to hide)',
  codeHiddenBtn: '🔒 Participant code HIDDEN on TV (Click to show)',
  maskOnBtn: '🙈 Projector Mask ON (Answers & code hidden here)',
  maskOffBtn: '🙈 Hide answers & code on my screen',

  modeQuestionQuiz: '🎙️ Trivia Quiz',
  modeMimeBtn: '🎭 Charades',
  timeLabel: 'Time:',
  clipLabel: '🎵 Clip:',
  randomOnPrefix: '🔀 Random draw: ON',
  fixedOrderBtn: '📋 Order: Fixed',
  shuffleUsedBtn: '🔄 Reshuffle',
  autoReadOnBtn: '🔊 Voice: ON',
  autoReadOffBtn: '🔇 Voice: OFF',
  readAloudBtn: '🔊 Read aloud',
  readAnswerBtn: '🔊 Read answer',

  questionOf: 'Question {cur} of {total}',
  openTextTag: '✍️ Write Answer',
  multipleChoiceTag: '☑️ Multiple Choice A–D',
  answerShownStatus: '✓ Answer Shown',
  finaleStatus: '🏆 Finale',
  readyStatusPrefix: 'Ready to start',
  roundSuffix: 'round',
  translatingHint: 'Translating question...',

  musicQuestionHeader: '🎵 Music Guessing Question · Audio Clip',
  musicHintScreenPrefix: 'Hint shown on screen:',
  songLabel: 'Song:',
  playClipBtn: '▶️ Play audio clip',
  pauseClipBtn: '⏸️ Pause clip',
  loadingClipBtn: '⏳ Loading clip...',
  stopClipBtn: '⏹️ Stop',
  customAudioBtn: 'Custom audio',
  replaceAudioBtn: 'Change audio',

  openTextHostNote: '✍️ Participants type their own answers on mobile and appear live on the big screen!',
  showLiveOnBtn: '👁️ Show live on Big Screen: ON',
  showLiveOffBtn: '🙈 Hidden until reveal: OFF',
  submittedAnswersCount: 'Submitted answers',
  correctBadge: '✓ CORRECT',
  wrongBadge: '✕ WRONG',
  pickedBadge: '✓ PICKED',
  approvePlus100Btn: '✓ Approve (+100 pts)',
  fasitBadge: '✓ ANSWER',
  hostGuideHeading: '🎙️ Host Answer & Wordplay Guide (hidden from audience until revealed):',
  showAnswerHereBtn: '👁️ Show answer here',
  hiddenMaskNote: '🙈 Hidden on your screen (Projector Mask ON).',

  drawMixedSeniorBtn: '🎲 Draw Mixed (Music + Quiz · {sec}s)',
  drawRandomBtn: '🎲 Draw Next Question (Random · {sec}s)',
  startQuestionBtn: '▶ Start Question {n} ({sec}s)',
  timeUpRevealBtn: '⏰ Time is up! Reveal Answer & Points',
  revealAnswerBtn: '✨ Reveal Answer & Points',
  hideAnswerBtn: '🙈 Hide Answer from Audience',
  nextRandomSeniorBtn: '🎲 Next Random (Music + Quiz · {done}/{total})',
  nextRandomBtn: '🎲 Next Random Question ({done}/{total})',
  nextQuestionBtn: '➔ Next Question ({next} of {total})',
  finishPodiumBtn: '🏆 Finish & Show Podium',
  randomMusicBtn: '🎵 Random Music',
  randomMcBtn: '☑️ Random A–D',
  randomOpenBtn: '✍️ Random Write-in',
  resetRoundBtn: '↺ Reset Scores & New Round',

  leaderboardLiveTitle: 'Leaderboard (Live)',
  participantsWithCodeSuffix: 'participants joined',
  pointsShort: 'pts',
  pointsFull: 'points',

  teamsSetupTitle: 'Teams & Tables Setup',
  teamsPerTableHint: '4–5 people per table screen',
  addTableBtn: '+ Table',
  answeredTag: '✓ Answered',
  thinkingTag: 'Thinking...',
  chosePrefix: 'Picked',
  scoringLabel: 'Points:',

  tipsHeading: '💡 How to run the quiz together:',
  tipsPhysical: 'Live room / party: Open the TV / Projector link on your TV (answers stay hidden until you reveal them), and give each table a phone with the join code.',
  tipsOnline: 'Online / Hybrid: Participants join free with the code, pick a team, and vote before the timer runs out!',

  bigScreenHostPrefix: 'Host:',
  bigScreenMimeRound: '🎭 Charades Round',
  bigScreenQuestionWord: 'Question',
  codeOpenShort: '📡 Join Code (open):',
  codeHiddenTvNotice: '🔒 Join code temporarily hidden by host',
  fullscreenEnter: '⛶ Fullscreen TV',
  fullscreenExit: '⛶ Exit Fullscreen',
  welcomeChristmas: 'Welcome to Christmas Quiz!',
  welcomeSenior: 'Welcome to Senior Grenland Quiz!',
  welcomeQuiz: 'Welcome to Team Quiz!',
  joinWithCodePrefix: 'Join with code',
  lobbyDesc: 'Gather 4–5 people around one screen (e.g. Table 1, Table 2 or a color team). You have {sec} seconds to discuss and answer each question!',
  connectedParticipantsLabel: 'Connected participants:',
  bigScreenMusicTag: '🎵 Music Guessing (Audio Clip & Quiz)',
  bigScreenWriteTag: '✍️ Write-in Answer (Live on Screen)',
  songWasPrefix: '🎶 The song was:',
  audioQuestionBanner: '🎵 AUDIO QUESTION · Listen to the melody & read below!',
  hintPrefix: '💡 Hint:',
  submittedFromTeams: 'Answers submitted by teams',
  waitingTeamWrite: 'Waiting for teams to write their answers...',
  secretRoundLocked: 'Secret round — answers appear when revealed!',
  answersReceivedSuffix: 'answers received so far',
  rightAnswerHeader: '✓ CORRECT ANSWER:',
  eveningWordplayPrefix: '😄 Wordplay:',
  finishedHeadline: 'Quiz Finished — Here is the Winning Team!',

  loggedInAsPrefix: 'Signed in as',
  chooseWhichTeamHint: 'Choose which team this screen plays for:',
  mimeChoosingTitle: 'is picking a word with the host',
  mimeActingTitle: 'is acting now!',
  mimeWasTitle: 'The mime word was:',
  mimeTurnChooseDesc: 'One player walks up to the host to choose a secret charades word.',
  mimeTurnWaitDesc: 'Watch closely as they act! Your turn is coming soon.',
  mimeActingMineDesc: 'Guess the word aloud with your team before time runs out!',
  mimeActingOtherDesc: 'Watch closely as they act! Your turn is coming soon.',
  mimeAfterRevealDesc: 'The host is updating points and passing the turn.',
  teamLobbyTitle: 'Get your team ready!',
  teamLobbyDesc: 'The host will launch the first question shortly. Discuss together before the timer reaches 0.',
  writePlaceholderFallback: 'Type your team answer here...',
  updateAnswerBtn: '✏️ Update Answer on Screen',
  sendAnswerBtn: '📤 Send Answer to Screen ➔',
  yourSubmittedAnswer: 'Your submitted answer:',
  noneSubmitted: '(None submitted)',
  sentForTeamNotice: '✓ Sent for {team}: "{text}" (can update until timer ends).',
  timeExpiredWaitNotice: '⏰ Time ({sec} seconds) is up! Waiting for host to reveal the answer.',
  answerRegisteredNotice: '✓ Answer registered for {team}! You can still change it before the timer ends.',
  wordplayFasitPrefix: '😄 Wordplay & answer:',
  thanksTeamTitle: 'Great game,',

  joinTitle: 'Join Quiz with Code or Link (Free)',
  joinSubtitle: 'Open for kids, family & all ages — no login, email or payment required!',
  joinCodeLabel: 'Join code from host:',
  joinNickLabel: 'Nickname (no email or full name):',
  joinNickPlaceholder: 'e.g. Lion, Star or Alex',
  joinTableLabel: 'Pick Table (4–5 per screen) or Color Team:',
  tablePrefix: 'Table',
  joinCustomTeamLabel: 'Optional custom table/team name:',
  joinCustomPlaceholder: 'e.g. Table 7 or Red Team',
  joinBtn: '🚀 Join Quiz Now ➔',
  joiningBtn: '⏳ Connecting to quiz...',
  hostPayPrompt: 'Are you the host wanting to run the quiz and see answers?',
  hostPayBtn: 'Activate Host Access',

  mimeRoundLabel: '🎭 Holiday Charades · Round',
  turnNowLabel: 'Turn now:',
  secretMimeHeading: '🤫 Secret mime word (hidden from Big Screen / TV):',
  showWordBtn: '👁️ Show word',
  hideWordBtn: '🙈 Hide on my screen',
  secretHiddenNote: '[Hidden to prevent peeking — tap Show word to verify]',
  mimeCorrect100: '✅ Guessed correctly! (+100 pts)',
  mimePartial50: '🌟 Partially right (+50 pts)',
  mimeTimeout0: '⏰ Time up / Reveal (0 pts)',
  mimeTeamSucceeded: 'nailed it!',
  mimeTeamTimedOut: 'Time ran out for',
  mimeWordWas: 'The word was:',
  mimeNextTeamBtn: '➡️ Next team:',
  mimeHowItWorks: 'How it works: One player from {team} chooses a secret word with the host. Nothing is revealed on the Big Screen!',
  mimePick5Label: 'Choose from 5 random words',
  mimeDraw5Btn: '🔄 Draw 5 new words',
  mimeSeeAllBtn: '📖 View all words',
  mimeHideAllBtn: 'Hide list',
  mimeSelectedTag: '✓ PICKED',
  mimeUsedTag: 'Used',
  mimePickTag: 'Pick',
  mimeLaunchBtn: '▶️ Start 60s Charades for',

  listAllPrefix: 'Host Overview & Answer Key',
  listAllFilter: 'All',
  listOpenFilter: '✍️ Write-in',
  listMcFilter: '☑️ Choice A–D',
  listSearchPlaceholder: 'Search questions or answers...',
  listNoMatch: 'No questions matched your search.',
  listRunNowBtn: 'Run now',
  listHiddenAns: '🙈 Answer hidden (Projector Mask ON)',
};

const SV_QUIZ: QuizUiTexts = {
  ...EN_QUIZ,
  close: 'Stäng',
  expand: 'Utöka',
  compact: 'Kompakt',
  standardWin: 'Standardfönster',
  minimize: 'Minimera till liten rad',
  dockLeft: 'Fäst till vänster',
  dockCenter: 'Centrera på skärmen',
  dockRight: 'Fäst till höger',
  dragMoveHint: 'Dra för att flytta',
  codeLabel: 'Kod:',
  guestOrHostNote: 'Deltagare med kod eller värd',
  maxSecPrefix: 'Max',
  remoteBingoBtn: '📡 Fjärrbingo',
  tabHost: '🎛️ Värd & Facit',
  tabBigScreen: '📺 Storskärm / TV',
  tabTeamPlay: '📱 Lagskärm (Mobil / Platta)',
  tabJoin: '🔗 Gå med med kod',
  tabJoinGuest: '🔗 Anslut till Quiz (Gratis med kod)',
  tabYourTeamPrefix: '📱 Ditt Lag',
  tabWatchBigScreen: '📺 Se Storskärm',
  edFamily: '🎈 Familj & Barn',
  edChristmas: '🎄 JulQuiz',
  titleAdult: 'QUIZ — Kultur-, Musik- & Fanquiz',
  titleFamily: 'Familje- & Barnquiz — Kultur, Musik & Ordlek',
  titleSenior: 'Senior Grenland Quiz — Musikgissning, Lokalhistoria & Skrivsvar',
  titleChristmas: 'JulQuiz — Familjequiz & Charader',
  shortFamily: 'Familje- & Barnquiz',
  shortChristmas: 'JulQuiz & Charader',
  joinedBanner: 'gick med i laget med koden!',
  customizeLayoutBtn: '🎛️ Anpassa & flytta paneler',
  doneLayoutBtn: '✅ Klar med layout',
  columnsLabel: 'Kolumner:',
  colOneLabel: '1 kolumn',
  swapColsBtn: '⇄ Byt sida',
  resetLayoutBtn: '↺ Återställ',
  saveGlobalBtn: '💾 Spara som global standard',
  savingGlobalBtn: '⏳ Sparar...',
  globalSavedOk: '✓ Sparad som global standard!',
  globalSavedErr: 'Kunde inte spara global standard.',
  cardCodeBar: '📡 Deltagarkod & TV-länk',
  cardActivityBar: '🎙️ Aktivitet, Tid & Dragning',
  cardQuestion: '❓ Aktiv fråga & Facit',
  cardMime: '🎭 Julcharader',
  cardLeaderboard: '🏆 Ställning (Live)',
  cardTeams: '👥 Lag & Bord',
  cardTips: '💡 Värdtips',
  collapsedTag: '(minimerad)',
  expandBtn: 'Utöka',
  compressBtn: 'Komprimera',
  copyCodeBtn: '📋 Kopiera kod',
  copiedBtn: '✓ Kopierad!',
  copyJoinLinkBtn: '🔗 Deltagarlänk',
  linkCopiedBtn: '✓ Länk kopierad!',
  copyTvLinkBtn: '📺 Kopiera TV-länk',
  tvLinkCopiedBtn: '✓ TV-länk kopierad!',
  tvModeHereBtn: '🖥️ Ren TV-vy här',
  allQuestionsBtn: '📖 Alla frågor & facit',
  hideQuestionListBtn: 'Dölj frågelista',
  modeQuestionQuiz: '🎙️ Frågequiz',
  modeMimeBtn: '🎭 Charader',
  timeLabel: 'Tid:',
  clipLabel: '🎵 Klipp:',
  randomOnPrefix: '🔀 Slumpat drag: PÅ',
  fixedOrderBtn: '📋 Ordning: Fast',
  shuffleUsedBtn: '🔄 Blanda om',
  autoReadOnBtn: '🔊 Röst: PÅ',
  autoReadOffBtn: '🔇 Röst: AV',
  readAloudBtn: '🔊 Läs upp',
  readAnswerBtn: '🔊 Läs upp facit',
  questionOf: 'Fråga {cur} av {total}',
  openTextTag: '✍️ Skriv svar',
  multipleChoiceTag: '☑️ Flerval A–D',
  answerShownStatus: '✓ Facit visat',
  translatingHint: 'Översätter fråga...',
  playClipBtn: '▶️ Spela ljudklipp',
  pauseClipBtn: '⏸️ Pausa klipp',
  loadingClipBtn: '⏳ Laddar...',
  stopClipBtn: '⏹️ Stopp',
  correctBadge: '✓ RÄTT',
  wrongBadge: '✕ FEL',
  pickedBadge: '✓ VALD',
  fasitBadge: '✓ FACIT',
  drawRandomBtn: '🎲 Dra nästa fråga ({sec} sek)',
  startQuestionBtn: '▶ Starta fråga {n} ({sec} sek)',
  timeUpRevealBtn: '⏰ Tiden är ute! Visa facit & Poäng',
  revealAnswerBtn: '✨ Visa facit & Poäng',
  hideAnswerBtn: '🙈 Dölj facit från publiken',
  nextQuestionBtn: '➔ Nästa fråga ({next} av {total})',
  finishPodiumBtn: '🏆 Avsluta & Visa vinnare',
  leaderboardLiveTitle: 'Resultat (Live)',
  participantsWithCodeSuffix: 'deltagare anslutna',
  pointsShort: 'p',
  pointsFull: 'poäng',
  teamsSetupTitle: 'Lag & Bordsinställning',
  addTableBtn: '+ Bord',
  answeredTag: '✓ Svarat',
  thinkingTag: 'Tänker...',
  welcomeChristmas: 'Välkommen till JulQuiz!',
  welcomeSenior: 'Välkommen till Senior Grenland Quiz!',
  welcomeQuiz: 'Välkommen till lagquiz!',
  joinTitle: 'Gå med i Quiz med kod (Gratis)',
  joinBtn: '🚀 Anslut till Quiz nu ➔',
  tablePrefix: 'Bord',
  listRunNowBtn: 'Kör nu',
};

const DE_QUIZ: QuizUiTexts = {
  ...EN_QUIZ,
  close: 'Schließen',
  expand: 'Erweitern',
  compact: 'Kompakt',
  standardWin: 'Standardfenster',
  minimize: 'Minimieren',
  dockLeft: 'Links andocken',
  dockCenter: 'Zentrieren',
  dockRight: 'Rechts andocken',
  dragMoveHint: 'Zum Verschieben ziehen',
  codeLabel: 'Code:',
  guestOrHostNote: 'Teilnehmer mit Code oder Gastgeber',
  remoteBingoBtn: '📡 Fern-Bingo',
  tabHost: '🎛️ Gastgeber & Lösungen',
  tabBigScreen: '📺 Großbildschirm / TV',
  tabTeamPlay: '📱 Team-Bildschirm',
  tabJoin: '🔗 Mit Code beitreten',
  tabJoinGuest: '🔗 Quiz beitreten (Kostenlos)',
  tabYourTeamPrefix: '📱 Dein Team',
  tabWatchBigScreen: '📺 Großbildschirm',
  edFamily: '🎈 Familie & Kinder',
  edChristmas: '🎄 Weihnachts-Quiz',
  autoReadOnBtn: '🔊 Stimme: AN',
  autoReadOffBtn: '🔇 Stimme: AUS',
  readAloudBtn: '🔊 Vorlesen',
  readAnswerBtn: '🔊 Lösung vorlesen',
  questionOf: 'Frage {cur} von {total}',
  openTextTag: '✍️ Textantwort',
  multipleChoiceTag: '☑️ Auswahl A–D',
  answerShownStatus: '✓ Lösung gezeigt',
  translatingHint: 'Frage wird übersetzt...',
  playClipBtn: '▶️ Audioclip abspielen',
  pauseClipBtn: '⏸️ Pause',
  stopClipBtn: '⏹️ Stopp',
  correctBadge: '✓ RICHTIG',
  wrongBadge: '✕ FALSCH',
  pickedBadge: '✓ GEWÄHLT',
  fasitBadge: '✓ LÖSUNG',
  drawRandomBtn: '🎲 Nächste Frage ziehen ({sec}s)',
  startQuestionBtn: '▶ Frage {n} starten ({sec}s)',
  timeUpRevealBtn: '⏰ Zeit abgelaufen! Lösung zeigen',
  revealAnswerBtn: '✨ Lösung & Punkte zeigen',
  hideAnswerBtn: '🙈 Lösung ausblenden',
  nextQuestionBtn: '➔ Nächste Frage ({next} von {total})',
  finishPodiumBtn: '🏆 Beenden & Sieger zeigen',
  leaderboardLiveTitle: 'Rangliste (Live)',
  pointsShort: 'Pkt',
  pointsFull: 'Punkte',
  welcomeChristmas: 'Willkommen zum Weihnachts-Quiz!',
  welcomeSenior: 'Willkommen zum Senior Grenland Quiz!',
  welcomeQuiz: 'Willkommen zum Team-Quiz!',
  joinTitle: 'Mit Code dem Quiz beitreten (Kostenlos)',
  joinBtn: '🚀 Jetzt beitreten ➔',
  tablePrefix: 'Tisch',
  listRunNowBtn: 'Starten',
};

const ES_QUIZ: QuizUiTexts = {
  ...EN_QUIZ,
  close: 'Cerrar',
  expand: 'Ampliar',
  compact: 'Compacto',
  standardWin: 'Ventana estándar',
  minimize: 'Minimizar',
  codeLabel: 'Código:',
  guestOrHostNote: 'Unirse con código o anfitrión',
  tabHost: '🎛️ Anfitrión y Respuestas',
  tabBigScreen: '📺 Pantalla Grande / TV',
  tabTeamPlay: '📱 Pantalla de Equipo',
  tabJoin: '🔗 Unirse con Código',
  tabJoinGuest: '🔗 Unirse al Quiz (Gratis)',
  tabYourTeamPrefix: '📱 Tu Equipo',
  tabWatchBigScreen: '📺 Ver Pantalla Grande',
  edFamily: '🎈 Familia y Niños',
  edChristmas: '🎄 Quiz de Navidad',
  autoReadOnBtn: '🔊 Voz: SÍ',
  autoReadOffBtn: '🔇 Voz: NO',
  readAloudBtn: '🔊 Leer en voz alta',
  readAnswerBtn: '🔊 Leer respuesta',
  questionOf: 'Pregunta {cur} de {total}',
  openTextTag: '✍️ Escribir respuesta',
  multipleChoiceTag: '☑️ Opción múltiple A–D',
  answerShownStatus: '✓ Respuesta mostrada',
  translatingHint: 'Traduciendo pregunta...',
  playClipBtn: '▶️ Reproducir clip',
  pauseClipBtn: '⏸️ Pausa',
  stopClipBtn: '⏹️ Detener',
  correctBadge: '✓ CORRECTO',
  wrongBadge: '✕ INCORRECTO',
  pickedBadge: '✓ ELEGIDO',
  fasitBadge: '✓ RESPUESTA',
  drawRandomBtn: '🎲 Sacar siguiente pregunta ({sec}s)',
  startQuestionBtn: '▶ Iniciar pregunta {n} ({sec}s)',
  timeUpRevealBtn: '⏰ ¡Tiempo agotado! Mostrar respuesta',
  revealAnswerBtn: '✨ Mostrar respuesta y puntos',
  hideAnswerBtn: '🙈 Ocultar respuesta',
  nextQuestionBtn: '➔ Siguiente pregunta ({next} de {total})',
  finishPodiumBtn: '🏆 Finalizar y ver podio',
  leaderboardLiveTitle: 'Clasificación (En vivo)',
  pointsShort: 'pts',
  pointsFull: 'puntos',
  welcomeChristmas: '¡Bienvenidos al Quiz de Navidad!',
  welcomeSenior: '¡Bienvenidos al Senior Grenland Quiz!',
  welcomeQuiz: '¡Bienvenidos al Quiz por equipos!',
  joinTitle: 'Únete al Quiz con código (Gratis)',
  joinBtn: '🚀 Unirse al Quiz ahora ➔',
  tablePrefix: 'Mesa',
  listRunNowBtn: 'Ejecutar',
};

const FR_QUIZ: QuizUiTexts = {
  ...EN_QUIZ,
  close: 'Fermer',
  expand: 'Agrandir',
  compact: 'Compact',
  standardWin: 'Fenêtre standard',
  minimize: 'Réduire',
  codeLabel: 'Code :',
  guestOrHostNote: 'Rejoindre avec code ou hôte',
  tabHost: '🎛️ Hôte & Réponses',
  tabBigScreen: '📺 Grand Écran / TV',
  tabTeamPlay: '📱 Écran Équipe',
  tabJoin: '🔗 Rejoindre avec code',
  tabJoinGuest: '🔗 Rejoindre le Quiz (Gratuit)',
  tabYourTeamPrefix: '📱 Votre Équipe',
  tabWatchBigScreen: '📺 Voir Grand Écran',
  edFamily: '🎈 Famille & Enfants',
  edChristmas: '🎄 Quiz de Noël',
  autoReadOnBtn: '🔊 Voix : OUI',
  autoReadOffBtn: '🔇 Voix : NON',
  readAloudBtn: '🔊 Lire à voix haute',
  readAnswerBtn: '🔊 Lire la réponse',
  questionOf: 'Question {cur} sur {total}',
  openTextTag: '✍️ Réponse libre',
  multipleChoiceTag: '☑️ Choix multiple A–D',
  answerShownStatus: '✓ Réponse affichée',
  translatingHint: 'Traduction en cours...',
  playClipBtn: '▶️ Lire l’extrait audio',
  pauseClipBtn: '⏸️ Pause',
  stopClipBtn: '⏹️ Arrêter',
  correctBadge: '✓ CORRECT',
  wrongBadge: '✕ FAUX',
  pickedBadge: '✓ CHOISI',
  fasitBadge: '✓ RÉPONSE',
  drawRandomBtn: '🎲 Tirer question suivante ({sec}s)',
  startQuestionBtn: '▶ Lancer question {n} ({sec}s)',
  timeUpRevealBtn: '⏰ Temps écoulé ! Voir la réponse',
  revealAnswerBtn: '✨ Révéler réponse & points',
  hideAnswerBtn: '🙈 Masquer la réponse',
  nextQuestionBtn: '➔ Question suivante ({next} sur {total})',
  finishPodiumBtn: '🏆 Terminer & Voir le podium',
  leaderboardLiveTitle: 'Classement (Direct)',
  pointsShort: 'pts',
  pointsFull: 'points',
  welcomeChristmas: 'Bienvenue au Quiz de Noël !',
  welcomeSenior: 'Bienvenue au Senior Grenland Quiz !',
  welcomeQuiz: 'Bienvenue au Quiz par équipe !',
  joinTitle: 'Rejoindre le Quiz avec un code (Gratuit)',
  joinBtn: '🚀 Rejoindre le Quiz ➔',
  tablePrefix: 'Table',
  listRunNowBtn: 'Lancer',
};

const AR_QUIZ: QuizUiTexts = {
  ...EN_QUIZ,
  close: 'إغلاق',
  expand: 'توسيع',
  compact: 'مدمج',
  standardWin: 'نافذة عادية',
  minimize: 'تصغير',
  codeLabel: 'الرمز:',
  guestOrHostNote: 'مشارك بالرمز أو منظم',
  maxSecPrefix: 'الحد الأقصى',
  tabHost: '🎛️ المنظم والإجابات',
  tabBigScreen: '📺 الشاشة الكبيرة / التلفاز',
  tabTeamPlay: '📱 شاشة الفريق',
  tabJoin: '🔗 الانضمام برمز',
  tabJoinGuest: '🔗 انضم للمسابقة (مجانًا بالرمز)',
  tabYourTeamPrefix: '📱 فريقك',
  tabWatchBigScreen: '📺 عرض الشاشة الكبيرة',
  edAdult: '🎭 مسابقة عامة',
  edFamily: '🎈 العائلة والأطفال',
  edChristmas: '🎄 مسابقة الأعياد',
  edSenior: '👵 مسابقة كبار غرينلاند',
  titleAdult: 'مسابقة الثقافة والموسيقى',
  titleFamily: 'مسابقة العائلة والأطفال',
  titleSenior: 'مسابقة كبار غرينلاند',
  titleChristmas: 'مسابقة العائلة والتمثيل الصامت',
  autoReadOnBtn: '🔊 الصوت: تشغيل',
  autoReadOffBtn: '🔇 الصوت: إيقاف',
  readAloudBtn: '🔊 اقرأ السؤال',
  readAnswerBtn: '🔊 اقرأ الإجابة',
  questionOf: 'السؤال {cur} من {total}',
  openTextTag: '✍️ إجابة مكتوبة',
  multipleChoiceTag: '☑️ اختيار من متعدد',
  answerShownStatus: '✓ ظهرت الإجابة',
  translatingHint: 'جاري ترجمة السؤال...',
  playClipBtn: '▶️ تشغيل المقطع الصوتي',
  pauseClipBtn: '⏸️ إيقاف مؤقت',
  stopClipBtn: '⏹️ إيقاف',
  correctBadge: '✓ صحيح',
  wrongBadge: '✕ خطأ',
  pickedBadge: '✓ تم الاختيار',
  fasitBadge: '✓ الإجابة الصحيحة',
  drawRandomBtn: '🎲 اسحب السؤال التالي ({sec} ث)',
  startQuestionBtn: '▶ ابدأ السؤال {n} ({sec} ث)',
  timeUpRevealBtn: '⏰ انتهى الوقت! اعرض الإجابة',
  revealAnswerBtn: '✨ اعرض الإجابة والنقاط',
  hideAnswerBtn: '🙈 إخفاء الإجابة',
  nextQuestionBtn: '➔ السؤال التالي ({next} من {total})',
  finishPodiumBtn: '🏆 إنهاء وعرض الفائزين',
  leaderboardLiveTitle: 'لوحة الصدارة (مباشر)',
  participantsWithCodeSuffix: 'مشاركين بالرمز',
  pointsShort: 'ن',
  pointsFull: 'نقطة',
  teamsSetupTitle: 'إعداد الفرق والطاولات',
  addTableBtn: '+ طاولة',
  answeredTag: '✓ تمت الإجابة',
  thinkingTag: 'يفكر...',
  welcomeChristmas: 'أهلاً بكم في المسابقة الاحتفالية!',
  welcomeSenior: 'أهلاً بكم في مسابقة غرينلاند!',
  welcomeQuiz: 'أهلاً بكم في مسابقة الفرق!',
  joinTitle: 'انضم للمسابقة بالرمز (مجانًا)',
  joinBtn: '🚀 انضم للمسابقة الآن ➔',
  tablePrefix: 'طاولة',
  listRunNowBtn: 'تشغيل',
};

const TI_QUIZ: QuizUiTexts = {
  ...EN_QUIZ,
  close: 'ዕጾ',
  expand: 'ኣስፍሕ',
  compact: 'ንእሽቶ',
  standardWin: 'መደበኛ መስኮት',
  minimize: 'ኣንእስ',
  codeLabel: 'ኮድ:',
  guestOrHostNote: 'ተሳታፊ ብኮድ ወይ ኣዳላዊ',
  maxSecPrefix: 'ዝለዓለ',
  tabHost: '🎛️ ኣዳላውን መልስን',
  tabBigScreen: '📺 ዓቢ ስክሪን / ቲቪ',
  tabTeamPlay: '📱 ስክሪን ጋንታ',
  tabJoin: '🔗 ብኮድ ተጸንበር',
  tabJoinGuest: '🔗 ናብ ፈተነ ፍልጠት እቶ (ብነጻ)',
  tabYourTeamPrefix: '📱 ጋንታኻ',
  tabWatchBigScreen: '📺 ዓቢ ስክሪን ርአ',
  edAdult: '🎭 ፈተነ-ፍልጠት',
  edFamily: '🎈 ስድራቤትን ቆልዑን',
  edChristmas: '🎄 ናይ በዓል ፈተነ',
  edSenior: '👵 Senior Grenland ፈተነ',
  titleAdult: 'ፈተነ ፍልጠት — ባህልን ሙዚቃን',
  titleFamily: 'ናይ ስድራቤትን ቆልዑን ፈተነ ፍልጠት',
  titleSenior: 'Senior Grenland Quiz — ሙዚቃን ታሪኽን',
  titleChristmas: 'ናይ በዓል ፈተነ ፍልጠትን ጸወታን',
  autoReadOnBtn: '🔊 ድምጺ: ክፉት',
  autoReadOffBtn: '🔇 ድምጺ: ዕጹው',
  readAloudBtn: '🔊 ብድምጺ ኣንብብ',
  readAnswerBtn: '🔊 መልሲ ኣንብብ',
  questionOf: 'ሕቶ {cur} ካብ {total}',
  openTextTag: '✍️ ብጽሑፍ መልሲ',
  multipleChoiceTag: '☑️ ምርጫ A–D',
  answerShownStatus: '✓ መልሲ ተራእዩ',
  translatingHint: 'ሕቶ ይትርጎም ኣሎ...',
  playClipBtn: '▶️ ሙዚቃ ወልዕ',
  pauseClipBtn: '⏸️ ደው ኣብል',
  stopClipBtn: '⏹️ ኣቋርጽ',
  correctBadge: '✓ ልክዕ',
  wrongBadge: '✕ ጌጋ',
  pickedBadge: '✓ ተመሪጹ',
  fasitBadge: '✓ ቅኑዕ መልሲ',
  drawRandomBtn: '🎲 ዝቅጽል ሕቶ ኣውጽእ ({sec} ሰ)',
  startQuestionBtn: '▶ ሕቶ {n} ጀምር ({sec} ሰ)',
  timeUpRevealBtn: '⏰ ግዜ ተወዲኡ! መልሲ ኣርኢ',
  revealAnswerBtn: '✨ መልስን ነጥብን ኣርኢ',
  hideAnswerBtn: '🙈 መልሲ ሕባእ',
  nextQuestionBtn: '➔ ዝቅጽል ሕቶ ({next} ካብ {total})',
  finishPodiumBtn: '🏆 ዛዝምን ተዓዋቲ ርአን',
  leaderboardLiveTitle: 'ሰሌዳ ነጥቢ (ቀጥታ)',
  participantsWithCodeSuffix: 'ተሳተፍቲ ብኮድ',
  pointsShort: 'ነ',
  pointsFull: 'ነጥቢ',
  teamsSetupTitle: 'ምድላው ጋንታታትን ሰደቓታትን',
  addTableBtn: '+ ሰደቓ',
  answeredTag: '✓ መሊሱ',
  thinkingTag: 'ይሓስብ ኣሎ...',
  welcomeChristmas: 'እንቋዕ ናብ ናይ በዓል ፈተነ ብሰላም መጻእኩም!',
  welcomeSenior: 'እንቋዕ ናብ Senior Grenland Quiz ብሰላም መጻእኩም!',
  welcomeQuiz: 'እንቋዕ ናብ ፈተነ-ፍልጠት ጋንታ ብሰላም መጻእኩም!',
  joinTitle: 'ብኮድ ናብ ፈተነ ፍልጠት እቶ (ብነጻ)',
  joinBtn: '🚀 ሕጂ ተጸንበር ➔',
  tablePrefix: 'ሰደቓ',
  listRunNowBtn: 'ሕጂ ጀምር',
};

const QUIZ_UI_MAP: Record<SupportedLanguage, QuizUiTexts> = {
  nb: NB_QUIZ,
  en: EN_QUIZ,
  ti: TI_QUIZ,
  sv: SV_QUIZ,
  de: DE_QUIZ,
  es: ES_QUIZ,
  fr: FR_QUIZ,
  ar: AR_QUIZ,
};

export function getQuizUiTexts(lang: SupportedLanguage): QuizUiTexts {
  return QUIZ_UI_MAP[lang] || NB_QUIZ;
}

const DEFAULT_TEAM_NAMES_BY_LANG: Record<SupportedLanguage, Record<QuizTeamColor, string>> = {
  nb: { red: 'Rødt lag', blue: 'Blått lag', emerald: 'Grønt lag', amber: 'Gult lag' },
  en: { red: 'Red Team', blue: 'Blue Team', emerald: 'Green Team', amber: 'Yellow Team' },
  sv: { red: 'Röda laget', blue: 'Blå laget', emerald: 'Gröna laget', amber: 'Gula laget' },
  de: { red: 'Rotes Team', blue: 'Blaues Team', emerald: 'Grünes Team', amber: 'Gelbes Team' },
  es: { red: 'Equipo Rojo', blue: 'Equipo Azul', emerald: 'Equipo Verde', amber: 'Equipo Amarillo' },
  fr: { red: 'Équipe Rouge', blue: 'Équipe Bleue', emerald: 'Équipe Verte', amber: 'Équipe Jaune' },
  ar: { red: 'الفريق الأحمر', blue: 'الفريق الأزرق', emerald: 'الفريق الأخضر', amber: 'الفريق الأصفر' },
  ti: { red: 'ቀይሕ ጋንታ', blue: 'ሰማያዊ ጋንታ', emerald: 'ቀጠልያ ጋንታ', amber: 'ብጫ ጋንታ' },
};

export function localizeQuizTeamName(team: QuizTeamDef, lang: SupportedLanguage): string {
  const defaultIds = ['team-red', 'team-blue', 'team-emerald', 'team-amber'];
  if (defaultIds.includes(team.id)) {
    const nbName = DEFAULT_TEAM_NAMES_BY_LANG.nb[team.color];
    const isStillDefault = Object.values(DEFAULT_TEAM_NAMES_BY_LANG).some(
      (dict) => dict[team.color] === team.name
    );
    if (isStillDefault || team.name === nbName) {
      return DEFAULT_TEAM_NAMES_BY_LANG[lang]?.[team.color] || team.name;
    }
  }
  const tableMatch = team.id.match(/^bord-(\d+)$/);
  if (tableMatch && /^Bord \d+$/i.test(team.name.trim())) {
    const prefix = getQuizUiTexts(lang).tablePrefix || 'Bord';
    return `${prefix} ${tableMatch[1]}`;
  }
  return team.name;
}

const CATEGORY_TRANSLATIONS: Record<SupportedLanguage, Record<string, string>> = {
  nb: {
    Alle: 'Alle',
    Musikk: 'Musikk',
    'Musikk-gjetting': '🎵 Musikk-gjetting (Lydklipp & Quiz)',
    Kultur: 'Kultur',
    'Fans & Popkultur': 'Fans & Popkultur',
    'Ordlek & Humor': 'Ordlek & Humor',
    Ungdomsminner: '📻 Ungdomsminner (50–80-tallet)',
    'Grenland & Skien': '🏔️ Grenland & Skien (Lokalhistorie)',
    Allmennkunnskap: '💡 Allmennkunnskap',
  },
  en: {
    Alle: 'All',
    Musikk: 'Music',
    'Musikk-gjetting': '🎵 Music Guessing (Audio Clip & Quiz)',
    Kultur: 'Culture',
    'Fans & Popkultur': 'Pop Culture & Fans',
    'Ordlek & Humor': 'Wordplay & Humor',
    Ungdomsminner: '📻 Nostalgia (50s–80s)',
    'Grenland & Skien': '🏔️ Grenland & Skien (Local History)',
    Allmennkunnskap: '💡 General Knowledge',
  },
  sv: {
    Alle: 'Alla',
    Musikk: 'Musik',
    'Musikk-gjetting': '🎵 Musikgissning (Ljudklipp & Quiz)',
    Kultur: 'Kultur',
    'Fans & Popkultur': 'Popkultur & Fans',
    'Ordlek & Humor': 'Ordlek & Humor',
    Ungdomsminner: '📻 Ungdomsminnen (50–80-talet)',
    'Grenland & Skien': '🏔️ Grenland & Skien (Lokalhistoria)',
    Allmennkunnskap: '💡 Allmänbildning',
  },
  de: {
    Alle: 'Alle',
    Musikk: 'Musik',
    'Musikk-gjetting': '🎵 Musikraten (Audioclip & Quiz)',
    Kultur: 'Kultur',
    'Fans & Popkultur': 'Popkultur & Fans',
    'Ordlek & Humor': 'Wortwitz & Humor',
    Ungdomsminner: '📻 Jugenderinnerungen (50er–80er)',
    'Grenland & Skien': '🏔️ Grenland & Skien (Lokalgeschichte)',
    Allmennkunnskap: '💡 Allgemeinwissen',
  },
  es: {
    Alle: 'Todas',
    Musikk: 'Música',
    'Musikk-gjetting': '🎵 Adivinar música (Clip y Quiz)',
    Kultur: 'Cultura',
    'Fans & Popkultur': 'Cultura Pop',
    'Ordlek & Humor': 'Juegos de palabras y Humor',
    Ungdomsminner: '📻 Recuerdos (años 50–80)',
    'Grenland & Skien': '🏔️ Grenland y Skien (Historia local)',
    Allmennkunnskap: '💡 Cultura general',
  },
  fr: {
    Alle: 'Toutes',
    Musikk: 'Musique',
    'Musikk-gjetting': '🎵 Blind-test musical',
    Kultur: 'Culture',
    'Fans & Popkultur': 'Pop Culture',
    'Ordlek & Humor': 'Jeux de mots & Humour',
    Ungdomsminner: '📻 Souvenirs (années 50–80)',
    'Grenland & Skien': '🏔️ Grenland & Skien (Histoire locale)',
    Allmennkunnskap: '💡 Culture générale',
  },
  ar: {
    Alle: 'الكل',
    Musikk: 'موسيقى',
    'Musikk-gjetting': '🎵 تخمين الموسيقى',
    Kultur: 'ثقافة',
    'Fans & Popkultur': 'ثقافة شعبية',
    'Ordlek & Humor': 'ألغاز ومرح',
    Ungdomsminner: '📻 ذكريات الشباب',
    'Grenland & Skien': '🏔️ غرينلاند وسكين (تاريخ محلي)',
    Allmennkunnskap: '💡 ثقافة عامة',
  },
  ti: {
    Alle: 'ኩሉ',
    Musikk: 'ሙዚቃ',
    'Musikk-gjetting': '🎵 ግምት ሙዚቃ',
    Kultur: 'ባህሊ',
    'Fans & Popkultur': 'ባህላዊ ፍልጠት',
    'Ordlek & Humor': 'ዋዛን ጸወታን',
    Ungdomsminner: '📻 ተዘክሮታት',
    'Grenland & Skien': '🏔️ ታሪኽ ግሬንላንድን ስኪየንን',
    Allmennkunnskap: '💡 ሓፈሻዊ ፍልጠት',
  },
};

export function localizeQuizCategory(
  cat: 'Alle' | QuizCategory | string,
  edition: QuizEdition,
  lang: SupportedLanguage
): string {
  if (lang === 'nb' && edition === 'christmas') {
    if (cat === 'Musikk') return '🎵 Julesanger & Kirkemusikk';
    if (cat === 'Kultur') return '⛪ Katolsk Tro & Tradisjon';
    if (cat === 'Fans & Popkultur') return '📖 Bibelen & Helgener';
    if (cat === 'Ordlek & Humor') return '✨ Familiegåter & Glede';
  }
  return CATEGORY_TRANSLATIONS[lang]?.[cat] || CATEGORY_TRANSLATIONS.nb[cat] || cat;
}
