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
  bingoBtn: '📺 Bingo',
  remoteBingoBtn: '📡 Fjärrbingo',

  tabHost: '🎛️ Värd & Facit',
  tabBigScreen: '📺 Storskärm / TV',
  tabTeamPlay: '📱 Lagskärm (Mobil / Platta)',
  tabJoin: '🔗 Gå med med kod',
  tabJoinGuest: '🔗 Anslut till Quiz (Gratis med kod)',
  tabYourTeamPrefix: '📱 Ditt Lag',
  tabWatchBigScreen: '📺 Se Storskärm',

  edAdult: '🎭 QUIZ',
  edFamily: '🎈 Familj & Barn',
  edChristmas: '🎄 JulQuiz',
  edSenior: '👵 Senior Grenland Quiz',

  titleAdult: 'QUIZ — Kultur-, Musik- & Fanquiz',
  titleFamily: 'Familje- & Barnquiz — Kultur, Musik & Ordlek',
  titleSenior: 'Senior Grenland Quiz — Musikgissning, Lokalhistoria & Skrivsvar',
  titleChristmas: 'JulQuiz — Familjequiz & Charader',
  shortAdult: 'QUIZ',
  shortFamily: 'Familje- & Barnquiz',
  shortSenior: 'Senior Grenland Quiz',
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

  codeHostHint: '📡 Deltagarkod (öppen för alla skärmar · facit & värdinloggning förblir privata):',
  copyCodeBtn: '📋 Kopiera kod',
  copiedBtn: '✓ Kopierad!',
  copyJoinLinkBtn: '🔗 Deltagarlänk',
  linkCopiedBtn: '✓ Länk kopierad!',
  copyTvLinkBtn: '📺 Kopiera TV-länk',
  tvLinkCopiedBtn: '✓ TV-länk kopierad!',
  tvModeHereBtn: '🖥️ Ren TV-vy här',
  allQuestionsBtn: '📖 Alla frågor & facit',
  hideQuestionListBtn: 'Dölj frågelista',
  codeOpenBtn: '📡 Deltagarkod ÖPPEN på alla skärmar (Klicka för att dölja)',
  codeHiddenBtn: '🔒 Deltagarkod DOLD på TV (Klicka för att visa)',
  maskOnBtn: '🙈 Projektormask PÅ (Facit & kod dolda här)',
  maskOffBtn: '🙈 Dölj facit & kod på min skärm',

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
  finaleStatus: '🏆 Final',
  readyStatusPrefix: 'Redo att starta',
  roundSuffix: 'runda',
  translatingHint: 'Översätter fråga...',

  musicQuestionHeader: '🎵 Musikgissning · Ljudklipp',
  musicHintScreenPrefix: 'Ledtråd på skärmen:',
  songLabel: 'Låt:',
  playClipBtn: '▶️ Spela ljudklipp',
  pauseClipBtn: '⏸️ Pausa klipp',
  loadingClipBtn: '⏳ Laddar...',
  stopClipBtn: '⏹️ Stopp',
  customAudioBtn: 'Eget ljud',
  replaceAudioBtn: 'Byt ljud',

  openTextHostNote: '✍️ Deltagarna skriver sina egna svar på mobilen och syns live på storskärmen!',
  showLiveOnBtn: '👁️ Visa live på storskärm: PÅ',
  showLiveOffBtn: '🙈 Dold tills facit visas: AV',
  submittedAnswersCount: 'Inskickade svar',
  correctBadge: '✓ RÄTT',
  wrongBadge: '✕ FEL',
  pickedBadge: '✓ VALD',
  approvePlus100Btn: '✓ Godkänn (+100 p)',
  fasitBadge: '✓ FACIT',
  hostGuideHeading: '🎙️ Värdens facit & ordlek (dold för publiken tills det visas):',
  showAnswerHereBtn: '👁️ Visa facit här',
  hiddenMaskNote: '🙈 Dold på din skärm (Projektormask PÅ).',

  drawMixedSeniorBtn: '🎲 Dra blandat (Musik + Quiz · {sec}s)',
  drawRandomBtn: '🎲 Dra nästa fråga ({sec} sek)',
  startQuestionBtn: '▶ Starta fråga {n} ({sec} sek)',
  timeUpRevealBtn: '⏰ Tiden är ute! Visa facit & Poäng',
  revealAnswerBtn: '✨ Visa facit & Poäng',
  hideAnswerBtn: '🙈 Dölj facit från publiken',
  nextRandomSeniorBtn: '🎲 Nästa slumpade ({done}/{total})',
  nextRandomBtn: '🎲 Nästa slumpade fråga ({done}/{total})',
  nextQuestionBtn: '➔ Nästa fråga ({next} av {total})',
  finishPodiumBtn: '🏆 Avsluta & Visa vinnare',
  randomMusicBtn: '🎵 Slumpad musik',
  randomMcBtn: '☑️ Slumpad A–D',
  randomOpenBtn: '✍️ Slumpad skrivfråga',
  resetRoundBtn: '↺ Nollställ poäng & Ny runda',

  leaderboardLiveTitle: 'Resultat (Live)',
  participantsWithCodeSuffix: 'deltagare anslutna',
  pointsShort: 'p',
  pointsFull: 'poäng',

  teamsSetupTitle: 'Lag & Bordsinställning',
  teamsPerTableHint: '4–5 personer per bordsskärm',
  addTableBtn: '+ Bord',
  answeredTag: '✓ Svarat',
  thinkingTag: 'Tänker...',
  chosePrefix: 'Valde',
  scoringLabel: 'Poäng:',

  tipsHeading: '💡 Så kör ni quizet tillsammans:',
  tipsPhysical: 'I lokalen / festen: Öppna TV-länken på stor skärm (facit är dolt tills du visar det) och ge varje bord en mobil med deltagarkoden.',
  tipsOnline: 'Online / Hybrid: Deltagarna ansluter gratis med koden, väljer lag och röstar innan tiden tar slut!',

  bigScreenHostPrefix: 'Värd:',
  bigScreenMimeRound: '🎭 Charadrunda',
  bigScreenQuestionWord: 'Fråga',
  codeOpenShort: '📡 Deltagarkod (öppen):',
  codeHiddenTvNotice: '🔒 Deltagarkod tillfälligt dold av värden',
  fullscreenEnter: '⛶ Helskärm TV',
  fullscreenExit: '⛶ Avsluta helskärm',
  welcomeChristmas: 'Välkommen till JulQuiz!',
  welcomeSenior: 'Välkommen till Senior Grenland Quiz!',
  welcomeQuiz: 'Välkommen till lagquiz!',
  joinWithCodePrefix: 'Delta med kod',
  lobbyDesc: 'Samla 4–5 personer kring en skärm (t.ex. Bord 1, Bord 2 eller ett färglag). Ni har {sec} sekunder på er att diskutera och svara!',
  connectedParticipantsLabel: 'Anslutna deltagare:',
  bigScreenMusicTag: '🎵 Musikgissning (Ljudklipp & Quiz)',
  bigScreenWriteTag: '✍️ Skrivsvar (Live på skärmen)',
  songWasPrefix: '🎶 Låten var:',
  audioQuestionBanner: '🎵 LJUDFRÅGA · Lyssna på melodin & läs nedan!',
  hintPrefix: '💡 Ledtråd:',
  submittedFromTeams: 'Inskickade svar från lagen',
  waitingTeamWrite: 'Väntar på att lagen skriver sina svar...',
  secretRoundLocked: 'Hemlig runda — svaren visas vid facit!',
  answersReceivedSuffix: 'svar mottagna hittills',
  rightAnswerHeader: '✓ RÄTT SVAR:',
  eveningWordplayPrefix: '😄 Ordlek:',
  finishedHeadline: 'Quizet är slut — Här är vinnarlaget!',

  loggedInAsPrefix: 'Inloggad som',
  chooseWhichTeamHint: 'Välj vilket lag denna skärm spelar för:',
  mimeChoosingTitle: 'väljer ett ord hos värden',
  mimeActingTitle: 'agerar nu!',
  mimeWasTitle: 'Ordet som mimades var:',
  mimeTurnChooseDesc: 'En spelare går fram till värden för att välja ett hemligt ord.',
  mimeTurnWaitDesc: 'Titta noga när de mimar! Snart är det er tur.',
  mimeActingMineDesc: 'Gissa ordet högt med laget innan tiden tar slut!',
  mimeActingOtherDesc: 'Titta noga när de mimar! Snart är det er tur.',
  mimeAfterRevealDesc: 'Värden uppdaterar poängen och ger turen vidare.',
  teamLobbyTitle: 'Gör laget redo!',
  teamLobbyDesc: 'Värden startar första frågan strax. Diskutera tillsammans innan klockan når 0.',
  writePlaceholderFallback: 'Skriv lagets svar här...',
  updateAnswerBtn: '✏️ Uppdatera svar på skärmen',
  sendAnswerBtn: '📤 Skicka svar till skärmen ➔',
  yourSubmittedAnswer: 'Ert inskickade svar:',
  noneSubmitted: '(Inget skickat)',
  sentForTeamNotice: '✓ Skickat för {team}: "{text}" (kan ändras tills tiden är slut).',
  timeExpiredWaitNotice: '⏰ Tiden ({sec} sekunder) är ute! Väntar på att värden visar facit.',
  answerRegisteredNotice: '✓ Svar registrerat för {team}! Ni kan fortfarande ändra innan tiden tar slut.',
  wordplayFasitPrefix: '😄 Ordlek & facit:',
  thanksTeamTitle: 'Bra jobbat,',

  joinTitle: 'Gå med i Quiz med kod (Gratis)',
  joinSubtitle: 'Öppet för barn, familj & alla åldrar — ingen inloggning, e-post eller betalning krävs!',
  joinCodeLabel: 'Deltagarkod från värden:',
  joinNickLabel: 'Smeknamn (ingen e-post eller fullständigt namn):',
  joinNickPlaceholder: 'T.ex. Lejon, Stjärna eller Alex',
  joinTableLabel: 'Välj Bord (4–5 per skärm) eller Färglag:',
  tablePrefix: 'Bord',
  joinCustomTeamLabel: 'Valfritt eget bords-/lagnamn:',
  joinCustomPlaceholder: 'T.ex. Bord 7 eller Röda laget',
  joinBtn: '🚀 Anslut till Quiz nu ➔',
  joiningBtn: '⏳ Ansluter till quiz...',
  hostPayPrompt: 'Är du värd och vill leda quizet och se facit?',
  hostPayBtn: 'Aktivera värdåtkomst',

  mimeRoundLabel: '🎭 Julcharader · Runda',
  turnNowLabel: 'Tur nu:',
  secretMimeHeading: '🤫 Hemligt ord (dold från Storskärm / TV):',
  showWordBtn: '👁️ Visa ord',
  hideWordBtn: '🙈 Dölj på min skärm',
  secretHiddenNote: '[Dold för att undvika tjuvtitt — tryck Visa ord]',
  mimeCorrect100: '✅ Rätt gissat! (+100 p)',
  mimePartial50: '🌟 Nära / delvis rätt (+50 p)',
  mimeTimeout0: '⏰ Tiden ute / Visa ord (0 p)',
  mimeTeamSucceeded: 'klarade det!',
  mimeTeamTimedOut: 'Tiden tog slut för',
  mimeWordWas: 'Ordet var:',
  mimeNextTeamBtn: '➡️ Nästa lag:',
  mimeHowItWorks: 'Så fungerar det: En spelare från {team} väljer ett hemligt ord hos värden. Inget avslöjas på storskärmen!',
  mimePick5Label: 'Välj bland 5 slumpade ord',
  mimeDraw5Btn: '🔄 Dra 5 nya ord',
  mimeSeeAllBtn: '📖 Visa alla ord',
  mimeHideAllBtn: 'Dölj lista',
  mimeSelectedTag: '✓ VALD',
  mimeUsedTag: 'Använd',
  mimePickTag: 'Välj',
  mimeLaunchBtn: '▶️ Starta 60s Charader för',

  listAllPrefix: 'Värdöversikt & Facit',
  listAllFilter: 'Alla',
  listOpenFilter: '✍️ Skrivsvar',
  listMcFilter: '☑️ Flerval A–D',
  listSearchPlaceholder: 'Sök frågor eller svar...',
  listNoMatch: 'Inga frågor matchade din sökning.',
  listRunNowBtn: 'Kör nu',
  listHiddenAns: '🙈 Facit dolt (Projektormask PÅ)',
};

const DE_QUIZ: QuizUiTexts = {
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
  maxSecPrefix: 'Max',
  bingoBtn: '📺 Bingo',
  remoteBingoBtn: '📡 Fern-Bingo',

  tabHost: '🎛️ Gastgeber & Lösungen',
  tabBigScreen: '📺 Großbildschirm / TV',
  tabTeamPlay: '📱 Team-Bildschirm',
  tabJoin: '🔗 Mit Code beitreten',
  tabJoinGuest: '🔗 Quiz beitreten (Kostenlos)',
  tabYourTeamPrefix: '📱 Dein Team',
  tabWatchBigScreen: '📺 Großbildschirm',

  edAdult: '🎭 QUIZ',
  edFamily: '🎈 Familie & Kinder',
  edChristmas: '🎄 Weihnachts-Quiz',
  edSenior: '👵 Senior Grenland Quiz',

  titleAdult: 'QUIZ — Kultur-, Musik- & Popquiz',
  titleFamily: 'Familien- & Kinderquiz — Kultur, Musik & Wortspiele',
  titleSenior: 'Senior Grenland Quiz — Musikraten, Geschichte & Textantwort',
  titleChristmas: 'Weihnachtsquiz — Familienquiz & Pantomime',
  shortAdult: 'QUIZ',
  shortFamily: 'Familien- & Kinderquiz',
  shortSenior: 'Senior Grenland Quiz',
  shortChristmas: 'Weihnachtsquiz & Pantomime',

  joinedBanner: 'ist dem Team mit dem Code beigetreten!',
  customizeLayoutBtn: '🎛️ Ansicht & Felder anpassen',
  doneLayoutBtn: '✅ Anpassung fertig',
  columnsLabel: 'Spalten:',
  colOneLabel: '1 Spalte',
  swapColsBtn: '⇄ Seiten tauschen',
  resetLayoutBtn: '↺ Zurücksetzen',
  saveGlobalBtn: '💾 Als Standard speichern',
  savingGlobalBtn: '⏳ Speichert...',
  globalSavedOk: '✓ Als globaler Standard gespeichert!',
  globalSavedErr: 'Konnte Standard nicht speichern.',

  cardCodeBar: '📡 Zugangscode & TV-Link',
  cardActivityBar: '🎙️ Aktivität, Timer & Ziehung',
  cardQuestion: '❓ Aktive Frage & Lösung',
  cardMime: '🎭 Festtags-Pantomime',
  cardLeaderboard: '🏆 Live-Rangliste',
  cardTeams: '👥 Teams & Tische',
  cardTips: '💡 Tipps für Leiter',
  collapsedTag: '(eingeklappt)',
  expandBtn: 'Ausklappen',
  compressBtn: 'Einklappen',

  codeHostHint: '📡 Zugangscode (für alle sichtbar · Lösungen & Login bleiben privat):',
  copyCodeBtn: '📋 Code kopieren',
  copiedBtn: '✓ Kopiert!',
  copyJoinLinkBtn: '🔗 Beitrittslink',
  linkCopiedBtn: '✓ Link kopiert!',
  copyTvLinkBtn: '📺 TV-Link kopieren',
  tvLinkCopiedBtn: '✓ TV-Link kopiert!',
  tvModeHereBtn: '🖥️ Reine TV-Ansicht hier',
  allQuestionsBtn: '📖 Alle Fragen & Lösungen',
  hideQuestionListBtn: 'Frageliste verbergen',
  codeOpenBtn: '📡 Teilnehmercode OFFEN auf allen Geräten (Klicken zum Verbergen)',
  codeHiddenBtn: '🔒 Teilnehmercode auf TV VERBORGEN (Klicken zum Zeigen)',
  maskOnBtn: '🙈 Projektormaske AN (Lösungen & Code hier verborgen)',
  maskOffBtn: '🙈 Lösungen & Code auf meinem Bildschirm verbergen',

  modeQuestionQuiz: '🎙️ Fragequiz',
  modeMimeBtn: '🎭 Pantomime',
  timeLabel: 'Zeit:',
  clipLabel: '🎵 Clip:',
  randomOnPrefix: '🔀 Zufallswahl: AN',
  fixedOrderBtn: '📋 Reihenfolge: Fest',
  shuffleUsedBtn: '🔄 Neu mischen',
  autoReadOnBtn: '🔊 Stimme: AN',
  autoReadOffBtn: '🔇 Stimme: AUS',
  readAloudBtn: '🔊 Vorlesen',
  readAnswerBtn: '🔊 Lösung vorlesen',

  questionOf: 'Frage {cur} von {total}',
  openTextTag: '✍️ Textantwort',
  multipleChoiceTag: '☑️ Auswahl A–D',
  answerShownStatus: '✓ Lösung gezeigt',
  finaleStatus: '🏆 Finale',
  readyStatusPrefix: 'Bereit für',
  roundSuffix: 'Runde',
  translatingHint: 'Frage wird übersetzt...',

  musicQuestionHeader: '🎵 Musikraten · Audioclip',
  musicHintScreenPrefix: 'Hinweis auf dem Bildschirm:',
  songLabel: 'Lied:',
  playClipBtn: '▶️ Audioclip abspielen',
  pauseClipBtn: '⏸️ Pause',
  loadingClipBtn: '⏳ Lädt Clip...',
  stopClipBtn: '⏹️ Stopp',
  customAudioBtn: 'Eigenes Audio',
  replaceAudioBtn: 'Audio ändern',

  openTextHostNote: '✍️ Teilnehmer tippen eigene Antworten am Handy ein und erscheinen live auf dem TV!',
  showLiveOnBtn: '👁️ Live auf Großbildschirm zeigen: AN',
  showLiveOffBtn: '🙈 Verborgen bis zur Auflösung: AUS',
  submittedAnswersCount: 'Eingegangene Antworten',
  correctBadge: '✓ RICHTIG',
  wrongBadge: '✕ FALSCH',
  pickedBadge: '✓ GEWÄHLT',
  approvePlus100Btn: '✓ Bestätigen (+100 Pkt)',
  fasitBadge: '✓ LÖSUNG',
  hostGuideHeading: '🎙️ Lösung & Wortspiel für Leiter (verborgen bis zur Auflösung):',
  showAnswerHereBtn: '👁️ Lösung hier zeigen',
  hiddenMaskNote: '🙈 Auf deinem Bildschirm verborgen (Projektormaske AN).',

  drawMixedSeniorBtn: '🎲 Gemischt ziehen ({sec}s)',
  drawRandomBtn: '🎲 Nächste Frage ziehen ({sec}s)',
  startQuestionBtn: '▶ Frage {n} starten ({sec}s)',
  timeUpRevealBtn: '⏰ Zeit abgelaufen! Lösung zeigen',
  revealAnswerBtn: '✨ Lösung & Punkte zeigen',
  hideAnswerBtn: '🙈 Lösung ausblenden',
  nextRandomSeniorBtn: '🎲 Nächste Zufallsfrage ({done}/{total})',
  nextRandomBtn: '🎲 Nächste Zufallsfrage ({done}/{total})',
  nextQuestionBtn: '➔ Nächste Frage ({next} von {total})',
  finishPodiumBtn: '🏆 Beenden & Sieger zeigen',
  randomMusicBtn: '🎵 Zufällige Musik',
  randomMcBtn: '☑️ Zufällige A–D',
  randomOpenBtn: '✍️ Zufällige Textfrage',
  resetRoundBtn: '↺ Punkte zurücksetzen & Neue Runde',

  leaderboardLiveTitle: 'Rangliste (Live)',
  participantsWithCodeSuffix: 'Teilnehmer dabei',
  pointsShort: 'Pkt',
  pointsFull: 'Punkte',

  teamsSetupTitle: 'Teams & Tische einrichten',
  teamsPerTableHint: '4–5 Personen pro Tischgerät',
  addTableBtn: '+ Tisch',
  answeredTag: '✓ Geantwortet',
  thinkingTag: 'Überlegt...',
  chosePrefix: 'Gewählt',
  scoringLabel: 'Punkte:',

  tipsHeading: '💡 So spielt ihr gemeinsam:',
  tipsPhysical: 'Vor Ort: TV-Link auf großem Bildschirm öffnen (Lösungen bleiben verborgen) und jedem Tisch ein Handy mit Code geben.',
  tipsOnline: 'Online / Hybrid: Teilnehmer treten kostenlos per Code bei, wählen ein Team und stimmen ab!',

  bigScreenHostPrefix: 'Leiter:',
  bigScreenMimeRound: '🎭 Pantomime-Runde',
  bigScreenQuestionWord: 'Frage',
  codeOpenShort: '📡 Zugangscode (offen):',
  codeHiddenTvNotice: '🔒 Zugangscode vorübergehend vom Leiter verborgen',
  fullscreenEnter: '⛶ Vollbild TV',
  fullscreenExit: '⛶ Vollbild beenden',
  welcomeChristmas: 'Willkommen zum Weihnachts-Quiz!',
  welcomeSenior: 'Willkommen zum Senior Grenland Quiz!',
  welcomeQuiz: 'Willkommen zum Team-Quiz!',
  joinWithCodePrefix: 'Mit Code beitreten',
  lobbyDesc: 'Versammelt 4–5 Personen um einen Bildschirm (z. B. Tisch 1, Tisch 2 oder ein Farbteam). Ihr habt {sec} Sekunden pro Frage!',
  connectedParticipantsLabel: 'Verbundene Teilnehmer:',
  bigScreenMusicTag: '🎵 Musikraten (Audioclip & Quiz)',
  bigScreenWriteTag: '✍️ Textantwort (Live auf Bildschirm)',
  songWasPrefix: '🎶 Das Lied war:',
  audioQuestionBanner: '🎵 AUDIOFRAGE · Melodie anhören & unten lesen!',
  hintPrefix: '💡 Hinweis:',
  submittedFromTeams: 'Antworten der Teams',
  waitingTeamWrite: 'Warte darauf, dass Teams ihre Antworten eingeben...',
  secretRoundLocked: 'Geheime Runde — Antworten erscheinen bei Auflösung!',
  answersReceivedSuffix: 'Antworten bisher erhalten',
  rightAnswerHeader: '✓ RICHTIGE ANTWORT:',
  eveningWordplayPrefix: '😄 Wortspiel:',
  finishedHeadline: 'Quiz beendet — Hier ist das Siegerteam!',

  loggedInAsPrefix: 'Angemeldet als',
  chooseWhichTeamHint: 'Wähle das Team für diesen Bildschirm:',
  mimeChoosingTitle: 'wählt ein Wort beim Leiter',
  mimeActingTitle: 'spielt jetzt vor!',
  mimeWasTitle: 'Das Pantomime-Wort war:',
  mimeTurnChooseDesc: 'Ein Spieler geht zum Leiter, um ein geheimes Wort zu wählen.',
  mimeTurnWaitDesc: 'Schaut genau zu! Bald seid ihr dran.',
  mimeActingMineDesc: 'Ratet das Wort laut im Team bevor die Zeit abläuft!',
  mimeActingOtherDesc: 'Schaut genau zu! Bald seid ihr dran.',
  mimeAfterRevealDesc: 'Der Leiter vergibt die Punkte und gibt weiter.',
  teamLobbyTitle: 'Macht euer Team bereit!',
  teamLobbyDesc: 'Der Leiter startet gleich die erste Frage. Beratet euch gemeinsam.',
  writePlaceholderFallback: 'Teamantwort hier eingeben...',
  updateAnswerBtn: '✏️ Antwort aktualisieren',
  sendAnswerBtn: '📤 Antwort absenden ➔',
  yourSubmittedAnswer: 'Eure gesendete Antwort:',
  noneSubmitted: '(Keine gesendet)',
  sentForTeamNotice: '✓ Gesendet für {team}: "{text}" (bis Zeitablauf änderbar).',
  timeExpiredWaitNotice: '⏰ Zeit ({sec} Sekunden) abgelaufen! Warte auf die Auflösung.',
  answerRegisteredNotice: '✓ Antwort für {team} registriert! Bis Zeitablauf noch änderbar.',
  wordplayFasitPrefix: '😄 Wortspiel & Lösung:',
  thanksTeamTitle: 'Stark gespielt,',

  joinTitle: 'Mit Code dem Quiz beitreten (Kostenlos)',
  joinSubtitle: 'Offen für Kinder, Familien & jedes Alter — ohne Anmeldung oder Zahlung!',
  joinCodeLabel: 'Code vom Gastgeber:',
  joinNickLabel: 'Spitzname (keine E-Mail nötig):',
  joinNickPlaceholder: 'z. B. Löwe, Stern oder Alex',
  joinTableLabel: 'Tisch (4–5 pro Gerät) oder Farbteam wählen:',
  tablePrefix: 'Tisch',
  joinCustomTeamLabel: 'Optionaler eigener Tisch-/Teamname:',
  joinCustomPlaceholder: 'z. B. Tisch 7 oder Rotes Team',
  joinBtn: '🚀 Jetzt beitreten ➔',
  joiningBtn: '⏳ Verbindet mit Quiz...',
  hostPayPrompt: 'Möchtest du als Leiter das Quiz steuern und Lösungen sehen?',
  hostPayBtn: 'Leiterzugang aktivieren',

  mimeRoundLabel: '🎭 Festtags-Pantomime · Runde',
  turnNowLabel: 'Jetzt dran:',
  secretMimeHeading: '🤫 Geheimes Wort (auf TV verborgen):',
  showWordBtn: '👁️ Wort zeigen',
  hideWordBtn: '🙈 Auf meinem Gerät verbergen',
  secretHiddenNote: '[Verborgen — zum Prüfen Wort zeigen antippen]',
  mimeCorrect100: '✅ Richtig erraten! (+100 Pkt)',
  mimePartial50: '🌟 Teilweise richtig (+50 Pkt)',
  mimeTimeout0: '⏰ Zeit um / Zeigen (0 Pkt)',
  mimeTeamSucceeded: 'hat es geschafft!',
  mimeTeamTimedOut: 'Zeit abgelaufen für',
  mimeWordWas: 'Das Wort war:',
  mimeNextTeamBtn: '➡️ Nächstes Team:',
  mimeHowItWorks: 'So geht’s: Ein Spieler von {team} wählt beim Leiter ein geheimes Wort. Auf dem TV erscheint nichts!',
  mimePick5Label: 'Aus 5 zufälligen Wörtern wählen',
  mimeDraw5Btn: '🔄 5 neue Wörter ziehen',
  mimeSeeAllBtn: '📖 Alle Wörter zeigen',
  mimeHideAllBtn: 'Liste ausblenden',
  mimeSelectedTag: '✓ GEWÄHLT',
  mimeUsedTag: 'Benutzt',
  mimePickTag: 'Wählen',
  mimeLaunchBtn: '▶️ 60s Pantomime starten für',

  listAllPrefix: 'Leiter-Übersicht & Lösungen',
  listAllFilter: 'Alle',
  listOpenFilter: '✍️ Textantwort',
  listMcFilter: '☑️ Auswahl A–D',
  listSearchPlaceholder: 'Fragen oder Antworten suchen...',
  listNoMatch: 'Keine passenden Fragen gefunden.',
  listRunNowBtn: 'Starten',
  listHiddenAns: '🙈 Lösung verborgen (Projektormaske AN)',
};

const ES_QUIZ: QuizUiTexts = {
  close: 'Cerrar',
  expand: 'Ampliar',
  compact: 'Compacto',
  standardWin: 'Ventana estándar',
  minimize: 'Minimizar',
  dockLeft: 'Acoplar a la izquierda',
  dockCenter: 'Centrar en pantalla',
  dockRight: 'Acoplar a la derecha',
  dragMoveHint: 'Arrastra para mover',
  codeLabel: 'Código:',
  guestOrHostNote: 'Unirse con código o anfitrión',
  maxSecPrefix: 'Máx',
  bingoBtn: '📺 Bingo',
  remoteBingoBtn: '📡 Bingo Remoto',

  tabHost: '🎛️ Anfitrión y Respuestas',
  tabBigScreen: '📺 Pantalla Grande / TV',
  tabTeamPlay: '📱 Pantalla de Equipo',
  tabJoin: '🔗 Unirse con Código',
  tabJoinGuest: '🔗 Unirse al Quiz (Gratis)',
  tabYourTeamPrefix: '📱 Tu Equipo',
  tabWatchBigScreen: '📺 Ver Pantalla Grande',

  edAdult: '🎭 QUIZ',
  edFamily: '🎈 Familia y Niños',
  edChristmas: '🎄 Quiz de Navidad',
  edSenior: '👵 Senior Grenland Quiz',

  titleAdult: 'QUIZ — Cultura, Música y Pop',
  titleFamily: 'Quiz Familiar e Infantil — Cultura, Música y Juegos',
  titleSenior: 'Senior Grenland Quiz — Música, Historia y Respuesta Libre',
  titleChristmas: 'Quiz de Navidad — Familia y Mímica',
  shortAdult: 'QUIZ',
  shortFamily: 'Quiz Familiar',
  shortSenior: 'Senior Grenland Quiz',
  shortChristmas: 'Quiz y Mímica',

  joinedBanner: 'se unió al equipo con el código!',
  customizeLayoutBtn: '🎛️ Personalizar paneles',
  doneLayoutBtn: '✅ Listo',
  columnsLabel: 'Columnas:',
  colOneLabel: '1 columna',
  swapColsBtn: '⇄ Cambiar lados',
  resetLayoutBtn: '↺ Restablecer',
  saveGlobalBtn: '💾 Guardar como predeterminado',
  savingGlobalBtn: '⏳ Guardando...',
  globalSavedOk: '✓ ¡Guardado como predeterminado global!',
  globalSavedErr: 'No se pudo guardar.',

  cardCodeBar: '📡 Código y enlace de TV',
  cardActivityBar: '🎙️ Actividad, Temporizador y Sorteo',
  cardQuestion: '❓ Pregunta Activa y Respuesta',
  cardMime: '🎭 Mímica Festiva',
  cardLeaderboard: '🏆 Clasificación en Vivo',
  cardTeams: '👥 Equipos y Mesas',
  cardTips: '💡 Consejos del Anfitrión',
  collapsedTag: '(minimizado)',
  expandBtn: 'Ampliar',
  compressBtn: 'Contraer',

  codeHostHint: '📡 Código (abierto para todos · respuestas y acceso de anfitrión privados):',
  copyCodeBtn: '📋 Copiar código',
  copiedBtn: '✓ ¡Copiado!',
  copyJoinLinkBtn: '🔗 Enlace para unirse',
  linkCopiedBtn: '✓ ¡Enlace copiado!',
  copyTvLinkBtn: '📺 Copiar enlace TV',
  tvLinkCopiedBtn: '✓ ¡Enlace TV copiado!',
  tvModeHereBtn: '🖥️ Vista TV limpia aquí',
  allQuestionsBtn: '📖 Todas las preguntas',
  hideQuestionListBtn: 'Ocultar lista',
  codeOpenBtn: '📡 Código ABIERTO en pantallas (Clic para ocultar)',
  codeHiddenBtn: '🔒 Código OCULTO en TV (Clic para mostrar)',
  maskOnBtn: '🙈 Máscara proyector ACTIVADA (Respuestas ocultas aquí)',
  maskOffBtn: '🙈 Ocultar respuestas y código en mi pantalla',

  modeQuestionQuiz: '🎙️ Preguntas',
  modeMimeBtn: '🎭 Mímica',
  timeLabel: 'Tiempo:',
  clipLabel: '🎵 Audio:',
  randomOnPrefix: '🔀 Aleatorio: SÍ',
  fixedOrderBtn: '📋 Orden: Fijo',
  shuffleUsedBtn: '🔄 Mezclar de nuevo',
  autoReadOnBtn: '🔊 Voz: SÍ',
  autoReadOffBtn: '🔇 Voz: NO',
  readAloudBtn: '🔊 Leer en voz alta',
  readAnswerBtn: '🔊 Leer respuesta',

  questionOf: 'Pregunta {cur} de {total}',
  openTextTag: '✍️ Escribir respuesta',
  multipleChoiceTag: '☑️ Opción múltiple A–D',
  answerShownStatus: '✓ Respuesta mostrada',
  finaleStatus: '🏆 Final',
  readyStatusPrefix: 'Listo para iniciar',
  roundSuffix: 'ronda',
  translatingHint: 'Traduciendo pregunta...',

  musicQuestionHeader: '🎵 Pregunta Musical · Clip de Audio',
  musicHintScreenPrefix: 'Pista en pantalla:',
  songLabel: 'Canción:',
  playClipBtn: '▶️ Reproducir clip',
  pauseClipBtn: '⏸️ Pausa',
  loadingClipBtn: '⏳ Cargando...',
  stopClipBtn: '⏹️ Detener',
  customAudioBtn: 'Audio propio',
  replaceAudioBtn: 'Cambiar audio',

  openTextHostNote: '✍️ ¡Los equipos escriben sus respuestas en el móvil y aparecen en vivo!',
  showLiveOnBtn: '👁️ Mostrar en vivo en pantalla: SÍ',
  showLiveOffBtn: '🙈 Oculto hasta revelar: NO',
  submittedAnswersCount: 'Respuestas enviadas',
  correctBadge: '✓ CORRECTO',
  wrongBadge: '✕ INCORRECTO',
  pickedBadge: '✓ ELEGIDO',
  approvePlus100Btn: '✓ Aprobar (+100 pts)',
  fasitBadge: '✓ RESPUESTA',
  hostGuideHeading: '🎙️ Guía del anfitrión (oculta hasta revelar):',
  showAnswerHereBtn: '👁️ Mostrar aquí',
  hiddenMaskNote: '🙈 Oculto en tu pantalla (Máscara activada).',

  drawMixedSeniorBtn: '🎲 Sacar mixta ({sec}s)',
  drawRandomBtn: '🎲 Sacar siguiente pregunta ({sec}s)',
  startQuestionBtn: '▶ Iniciar pregunta {n} ({sec}s)',
  timeUpRevealBtn: '⏰ ¡Tiempo agotado! Mostrar respuesta',
  revealAnswerBtn: '✨ Mostrar respuesta y puntos',
  hideAnswerBtn: '🙈 Ocultar respuesta',
  nextRandomSeniorBtn: '🎲 Siguiente aleatoria ({done}/{total})',
  nextRandomBtn: '🎲 Siguiente aleatoria ({done}/{total})',
  nextQuestionBtn: '➔ Siguiente pregunta ({next} de {total})',
  finishPodiumBtn: '🏆 Finalizar y ver podio',
  randomMusicBtn: '🎵 Música aleatoria',
  randomMcBtn: '☑️ A–D aleatoria',
  randomOpenBtn: '✍️ Respuesta libre aleatoria',
  resetRoundBtn: '↺ Reiniciar puntos y Nueva ronda',

  leaderboardLiveTitle: 'Clasificación (En vivo)',
  participantsWithCodeSuffix: 'participantes conectados',
  pointsShort: 'pts',
  pointsFull: 'puntos',

  teamsSetupTitle: 'Equipos y Mesas',
  teamsPerTableHint: '4–5 personas por pantalla',
  addTableBtn: '+ Mesa',
  answeredTag: '✓ Respondido',
  thinkingTag: 'Pensando...',
  chosePrefix: 'Eligió',
  scoringLabel: 'Puntos:',

  tipsHeading: '💡 Cómo jugar juntos:',
  tipsPhysical: 'En sala / fiesta: Abre el enlace de TV en pantalla grande y da un móvil con el código a cada mesa.',
  tipsOnline: 'Online / Híbrido: Los participantes se unen gratis con el código y responden antes de que acabe el tiempo.',

  bigScreenHostPrefix: 'Anfitrión:',
  bigScreenMimeRound: '🎭 Ronda de Mímica',
  bigScreenQuestionWord: 'Pregunta',
  codeOpenShort: '📡 Código (abierto):',
  codeHiddenTvNotice: '🔒 Código oculto temporalmente por el anfitrión',
  fullscreenEnter: '⛶ Pantalla completa TV',
  fullscreenExit: '⛶ Salir de pantalla completa',
  welcomeChristmas: '¡Bienvenidos al Quiz de Navidad!',
  welcomeSenior: '¡Bienvenidos al Senior Grenland Quiz!',
  welcomeQuiz: '¡Bienvenidos al Quiz por equipos!',
  joinWithCodePrefix: 'Únete con el código',
  lobbyDesc: 'Reúne 4–5 personas por pantalla (p. ej. Mesa 1, Mesa 2 o un equipo). ¡Tenéis {sec} segundos por pregunta!',
  connectedParticipantsLabel: 'Participantes conectados:',
  bigScreenMusicTag: '🎵 Adivina la Canción',
  bigScreenWriteTag: '✍️ Respuesta escrita (En vivo)',
  songWasPrefix: '🎶 La canción era:',
  audioQuestionBanner: '🎵 PREGUNTA MUSICAL · ¡Escucha la melodía y lee abajo!',
  hintPrefix: '💡 Pista:',
  submittedFromTeams: 'Respuestas enviadas por equipos',
  waitingTeamWrite: 'Esperando a que los equipos escriban...',
  secretRoundLocked: 'Ronda secreta — ¡las respuestas aparecen al revelar!',
  answersReceivedSuffix: 'respuestas recibidas',
  rightAnswerHeader: '✓ RESPUESTA CORRECTA:',
  eveningWordplayPrefix: '😄 Juego de palabras:',
  finishedHeadline: 'Quiz terminado — ¡Aquí está el equipo ganador!',

  loggedInAsPrefix: 'Conectado como',
  chooseWhichTeamHint: 'Elige el equipo de esta pantalla:',
  mimeChoosingTitle: 'está eligiendo palabra con el anfitrión',
  mimeActingTitle: '¡está actuando ahora!',
  mimeWasTitle: 'La palabra de mímica era:',
  mimeTurnChooseDesc: 'Un jugador se acerca al anfitrión para elegir palabra secreta.',
  mimeTurnWaitDesc: '¡Observa bien mientras actúan! Pronto os toca.',
  mimeActingMineDesc: '¡Adivina la palabra en voz alta con tu equipo!',
  mimeActingOtherDesc: '¡Observa bien! Pronto es vuestro turno.',
  mimeAfterRevealDesc: 'El anfitrión actualiza puntos y pasa el turno.',
  teamLobbyTitle: '¡Prepara a tu equipo!',
  teamLobbyDesc: 'El anfitrión lanzará la primera pregunta en breve.',
  writePlaceholderFallback: 'Escribe la respuesta del equipo aquí...',
  updateAnswerBtn: '✏️ Actualizar respuesta',
  sendAnswerBtn: '📤 Enviar respuesta ➔',
  yourSubmittedAnswer: 'Tu respuesta enviada:',
  noneSubmitted: '(Ninguna enviada)',
  sentForTeamNotice: '✓ Enviado para {team}: "{text}" (modificable hasta fin de tiempo).',
  timeExpiredWaitNotice: '⏰ ¡Tiempo ({sec} seg) agotado! Esperando respuesta.',
  answerRegisteredNotice: '✓ Respuesta registrada para {team}.',
  wordplayFasitPrefix: '😄 Respuesta y nota:',
  thanksTeamTitle: '¡Gran partida,',

  joinTitle: 'Únete al Quiz con código (Gratis)',
  joinSubtitle: 'Abierto para niños, familia y todas las edades — ¡sin registro ni pago!',
  joinCodeLabel: 'Código del anfitrión:',
  joinNickLabel: 'Apodo:',
  joinNickPlaceholder: 'Ej. León, Estrella o Alex',
  joinTableLabel: 'Elige Mesa o Equipo de color:',
  tablePrefix: 'Mesa',
  joinCustomTeamLabel: 'Nombre personalizado opcional:',
  joinCustomPlaceholder: 'Ej. Mesa 7 o Equipo Rojo',
  joinBtn: '🚀 Unirse al Quiz ahora ➔',
  joiningBtn: '⏳ Conectando al quiz...',
  hostPayPrompt: '¿Eres el anfitrión y quieres dirigir el quiz?',
  hostPayBtn: 'Activar acceso de anfitrión',

  mimeRoundLabel: '🎭 Mímica Festiva · Ronda',
  turnNowLabel: 'Turno actual:',
  secretMimeHeading: '🤫 Palabra secreta (oculta en TV):',
  showWordBtn: '👁️ Ver palabra',
  hideWordBtn: '🙈 Ocultar aquí',
  secretHiddenNote: '[Oculto — pulsa Ver palabra]',
  mimeCorrect100: '✅ ¡Adivinada! (+100 pts)',
  mimePartial50: '🌟 Casi / parcial (+50 pts)',
  mimeTimeout0: '⏰ Tiempo agotado (0 pts)',
  mimeTeamSucceeded: '¡lo logró!',
  mimeTeamTimedOut: 'Se acabó el tiempo para',
  mimeWordWas: 'La palabra era:',
  mimeNextTeamBtn: '➡️ Siguiente equipo:',
  mimeHowItWorks: 'Un jugador de {team} elige palabra secreta con el anfitrión. ¡Nada se muestra en la TV!',
  mimePick5Label: 'Elige entre 5 palabras al azar',
  mimeDraw5Btn: '🔄 Sacar 5 nuevas',
  mimeSeeAllBtn: '📖 Ver todas',
  mimeHideAllBtn: 'Ocultar lista',
  mimeSelectedTag: '✓ ELEGIDA',
  mimeUsedTag: 'Usada',
  mimePickTag: 'Elegir',
  mimeLaunchBtn: '▶️ Iniciar 60s de Mímica para',

  listAllPrefix: 'Resumen del Anfitrión',
  listAllFilter: 'Todas',
  listOpenFilter: '✍️ Respuesta libre',
  listMcFilter: '☑️ Opción A–D',
  listSearchPlaceholder: 'Buscar preguntas o respuestas...',
  listNoMatch: 'No hay preguntas que coincidan.',
  listRunNowBtn: 'Ejecutar',
  listHiddenAns: '🙈 Respuesta oculta (Máscara activada)',
};

const FR_QUIZ: QuizUiTexts = {
  close: 'Fermer',
  expand: 'Agrandir',
  compact: 'Compact',
  standardWin: 'Fenêtre standard',
  minimize: 'Réduire',
  dockLeft: 'Ancrer à gauche',
  dockCenter: 'Centrer à l’écran',
  dockRight: 'Ancrer à droite',
  dragMoveHint: 'Glisser pour déplacer',
  codeLabel: 'Code :',
  guestOrHostNote: 'Rejoindre avec code ou hôte',
  maxSecPrefix: 'Max',
  bingoBtn: '📺 Bingo',
  remoteBingoBtn: '📡 Bingo à distance',

  tabHost: '🎛️ Hôte & Réponses',
  tabBigScreen: '📺 Grand Écran / TV',
  tabTeamPlay: '📱 Écran Équipe',
  tabJoin: '🔗 Rejoindre avec code',
  tabJoinGuest: '🔗 Rejoindre le Quiz (Gratuit)',
  tabYourTeamPrefix: '📱 Votre Équipe',
  tabWatchBigScreen: '📺 Voir Grand Écran',

  edAdult: '🎭 QUIZ',
  edFamily: '🎈 Famille & Enfants',
  edChristmas: '🎄 Quiz de Noël',
  edSenior: '👵 Senior Grenland Quiz',

  titleAdult: 'QUIZ — Culture, Musique & Pop',
  titleFamily: 'Quiz Famille & Enfants — Culture, Musique & Jeux',
  titleSenior: 'Senior Grenland Quiz — Musique, Histoire & Réponse libre',
  titleChristmas: 'Quiz de Noël — Famille & Mimes',
  shortAdult: 'QUIZ',
  shortFamily: 'Quiz Famille',
  shortSenior: 'Senior Grenland Quiz',
  shortChristmas: 'Quiz & Mimes',

  joinedBanner: 'a rejoint l’équipe avec le code !',
  customizeLayoutBtn: '🎛️ Personnaliser panneaux',
  doneLayoutBtn: '✅ Terminé',
  columnsLabel: 'Colonnes :',
  colOneLabel: '1 colonne',
  swapColsBtn: '⇄ Inverser côtés',
  resetLayoutBtn: '↺ Réinitialiser',
  saveGlobalBtn: '💾 Enregistrer par défaut',
  savingGlobalBtn: '⏳ Enregistrement...',
  globalSavedOk: '✓ Enregistré par défaut !',
  globalSavedErr: 'Échec de l’enregistrement.',

  cardCodeBar: '📡 Code & Lien TV',
  cardActivityBar: '🎙️ Activité, Chrono & Tirage',
  cardQuestion: '❓ Question active & Réponse',
  cardMime: '🎭 Mimes festifs',
  cardLeaderboard: '🏆 Classement en direct',
  cardTeams: '👥 Équipes & Tables',
  cardTips: '💡 Conseils Hôte',
  collapsedTag: '(réduit)',
  expandBtn: 'Agrandir',
  compressBtn: 'Réduire',

  codeHostHint: '📡 Code d’accès (ouvert à tous · réponses et accès hôte privés) :',
  copyCodeBtn: '📋 Copier code',
  copiedBtn: '✓ Copié !',
  copyJoinLinkBtn: '🔗 Lien d’accès',
  linkCopiedBtn: '✓ Lien copié !',
  copyTvLinkBtn: '📺 Copier lien TV',
  tvLinkCopiedBtn: '✓ Lien TV copié !',
  tvModeHereBtn: '🖥️ Vue TV propre ici',
  allQuestionsBtn: '📖 Toutes les questions',
  hideQuestionListBtn: 'Masquer la liste',
  codeOpenBtn: '📡 Code OUVERT sur tous les écrans (Cliquer pour masquer)',
  codeHiddenBtn: '🔒 Code MASQUÉ sur TV (Cliquer pour afficher)',
  maskOnBtn: '🙈 Masque projecteur ACTIVÉ (Réponses cachées ici)',
  maskOffBtn: '🙈 Masquer réponses & code ici',

  modeQuestionQuiz: '🎙️ Quiz questions',
  modeMimeBtn: '🎭 Mimes',
  timeLabel: 'Temps :',
  clipLabel: '🎵 Extrait :',
  randomOnPrefix: '🔀 Aléatoire : OUI',
  fixedOrderBtn: '📋 Ordre : Fixe',
  shuffleUsedBtn: '🔄 Remélanger',
  autoReadOnBtn: '🔊 Voix : OUI',
  autoReadOffBtn: '🔇 Voix : NON',
  readAloudBtn: '🔊 Lire à voix haute',
  readAnswerBtn: '🔊 Lire la réponse',

  questionOf: 'Question {cur} sur {total}',
  openTextTag: '✍️ Réponse libre',
  multipleChoiceTag: '☑️ Choix multiple A–D',
  answerShownStatus: '✓ Réponse affichée',
  finaleStatus: '🏆 Finale',
  readyStatusPrefix: 'Prêt à démarrer',
  roundSuffix: 'manche',
  translatingHint: 'Traduction en cours...',

  musicQuestionHeader: '🎵 Quiz Musical · Extrait Audio',
  musicHintScreenPrefix: 'Indice affiché :',
  songLabel: 'Chanson :',
  playClipBtn: '▶️ Lire l’extrait audio',
  pauseClipBtn: '⏸️ Pause',
  loadingClipBtn: '⏳ Chargement...',
  stopClipBtn: '⏹️ Arrêter',
  customAudioBtn: 'Audio perso',
  replaceAudioBtn: 'Changer audio',

  openTextHostNote: '✍️ Les participants saisissent leurs réponses sur mobile et s’affichent en direct !',
  showLiveOnBtn: '👁️ Afficher en direct sur TV : OUI',
  showLiveOffBtn: '🙈 Masqué jusqu’à révélation : NON',
  submittedAnswersCount: 'Réponses reçues',
  correctBadge: '✓ CORRECT',
  wrongBadge: '✕ FAUX',
  pickedBadge: '✓ CHOISI',
  approvePlus100Btn: '✓ Valider (+100 pts)',
  fasitBadge: '✓ RÉPONSE',
  hostGuideHeading: '🎙️ Guide de l’hôte (caché jusqu’à révélation) :',
  showAnswerHereBtn: '👁️ Voir réponse ici',
  hiddenMaskNote: '🙈 Masqué sur votre écran (Masque activé).',

  drawMixedSeniorBtn: '🎲 Tirer mixte ({sec}s)',
  drawRandomBtn: '🎲 Tirer question suivante ({sec}s)',
  startQuestionBtn: '▶ Lancer question {n} ({sec}s)',
  timeUpRevealBtn: '⏰ Temps écoulé ! Voir la réponse',
  revealAnswerBtn: '✨ Révéler réponse & points',
  hideAnswerBtn: '🙈 Masquer la réponse',
  nextRandomSeniorBtn: '🎲 Suivante aléatoire ({done}/{total})',
  nextRandomBtn: '🎲 Suivante aléatoire ({done}/{total})',
  nextQuestionBtn: '➔ Question suivante ({next} sur {total})',
  finishPodiumBtn: '🏆 Terminer & Voir le podium',
  randomMusicBtn: '🎵 Musique aléatoire',
  randomMcBtn: '☑️ A–D aléatoire',
  randomOpenBtn: '✍️ Réponse libre aléatoire',
  resetRoundBtn: '↺ Réinitialiser points & Manche',

  leaderboardLiveTitle: 'Classement (Direct)',
  participantsWithCodeSuffix: 'participants connectés',
  pointsShort: 'pts',
  pointsFull: 'points',

  teamsSetupTitle: 'Configuration Équipes & Tables',
  teamsPerTableHint: '4–5 personnes par écran',
  addTableBtn: '+ Table',
  answeredTag: '✓ Répondu',
  thinkingTag: 'Réfléchit...',
  chosePrefix: 'A choisi',
  scoringLabel: 'Points :',

  tipsHeading: '💡 Comment animer ensemble :',
  tipsPhysical: 'En salle : Ouvrez le lien TV sur grand écran et donnez un téléphone avec le code à chaque table.',
  tipsOnline: 'En ligne : Rejoignez gratuitement avec le code et votez avant la fin du chrono !',

  bigScreenHostPrefix: 'Hôte :',
  bigScreenMimeRound: '🎭 Manche de Mimes',
  bigScreenQuestionWord: 'Question',
  codeOpenShort: '📡 Code (ouvert) :',
  codeHiddenTvNotice: '🔒 Code temporairement masqué par l’hôte',
  fullscreenEnter: '⛶ Plein écran TV',
  fullscreenExit: '⛶ Quitter plein écran',
  welcomeChristmas: 'Bienvenue au Quiz de Noël !',
  welcomeSenior: 'Bienvenue au Senior Grenland Quiz !',
  welcomeQuiz: 'Bienvenue au Quiz par équipe !',
  joinWithCodePrefix: 'Rejoindre avec le code',
  lobbyDesc: 'Rassemblez 4–5 personnes autour d’un écran (ex. Table 1, Table 2 ou une équipe). Vous avez {sec} secondes par question !',
  connectedParticipantsLabel: 'Participants connectés :',
  bigScreenMusicTag: '🎵 Blind Test Musical',
  bigScreenWriteTag: '✍️ Réponse écrite (Direct)',
  songWasPrefix: '🎶 La chanson était :',
  audioQuestionBanner: '🎵 QUESTION MUSICALE · Écoutez & lisez ci-dessous !',
  hintPrefix: '💡 Indice :',
  submittedFromTeams: 'Réponses des équipes',
  waitingTeamWrite: 'En attente des réponses des équipes...',
  secretRoundLocked: 'Manche secrète — réponses visibles à la révélation !',
  answersReceivedSuffix: 'réponses reçues',
  rightAnswerHeader: '✓ BONNE RÉPONSE :',
  eveningWordplayPrefix: '😄 Jeu de mots :',
  finishedHeadline: 'Quiz terminé — Voici l’équipe gagnante !',

  loggedInAsPrefix: 'Connecté en tant que',
  chooseWhichTeamHint: 'Choisissez votre équipe :',
  mimeChoosingTitle: 'choisit un mot avec l’hôte',
  mimeActingTitle: 'mime maintenant !',
  mimeWasTitle: 'Le mot à mimer était :',
  mimeTurnChooseDesc: 'Un joueur choisit un mot secret auprès de l’hôte.',
  mimeTurnWaitDesc: 'Regardez bien le mime ! Votre tour arrive.',
  mimeActingMineDesc: 'Devinez le mot à voix haute avec votre équipe !',
  mimeActingOtherDesc: 'Regardez bien ! Votre tour arrive.',
  mimeAfterRevealDesc: 'L’hôte met à jour les points.',
  teamLobbyTitle: 'Préparez votre équipe !',
  teamLobbyDesc: 'L’hôte lance bientôt la première question.',
  writePlaceholderFallback: 'Écrivez la réponse ici...',
  updateAnswerBtn: '✏️ Mettre à jour',
  sendAnswerBtn: '📤 Envoyer la réponse ➔',
  yourSubmittedAnswer: 'Votre réponse envoyée :',
  noneSubmitted: '(Aucune envoyée)',
  sentForTeamNotice: '✓ Envoyé pour {team} : "{text}".',
  timeExpiredWaitNotice: '⏰ Temps ({sec} s) écoulé !',
  answerRegisteredNotice: '✓ Réponse enregistrée pour {team} !',
  wordplayFasitPrefix: '😄 Réponse & note :',
  thanksTeamTitle: 'Bravo,',

  joinTitle: 'Rejoindre le Quiz avec un code (Gratuit)',
  joinSubtitle: 'Ouvert aux enfants, familles & tous âges — sans compte ni paiement !',
  joinCodeLabel: 'Code de l’hôte :',
  joinNickLabel: 'Pseudo :',
  joinNickPlaceholder: 'ex. Lion, Étoile ou Alex',
  joinTableLabel: 'Choisir une Table ou Équipe :',
  tablePrefix: 'Table',
  joinCustomTeamLabel: 'Nom personnalisé (optionnel) :',
  joinCustomPlaceholder: 'ex. Table 7 ou Équipe Rouge',
  joinBtn: '🚀 Rejoindre le Quiz ➔',
  joiningBtn: '⏳ Connexion au quiz...',
  hostPayPrompt: 'Vous êtes l’hôte et voulez animer le quiz ?',
  hostPayBtn: 'Activer l’accès hôte',

  mimeRoundLabel: '🎭 Mimes festifs · Manche',
  turnNowLabel: 'Tour actuel :',
  secretMimeHeading: '🤫 Mot secret (caché sur la TV) :',
  showWordBtn: '👁️ Voir le mot',
  hideWordBtn: '🙈 Masquer',
  secretHiddenNote: '[Masqué — touchez Voir le mot]',
  mimeCorrect100: '✅ Trouvé ! (+100 pts)',
  mimePartial50: '🌟 Presque (+50 pts)',
  mimeTimeout0: '⏰ Temps écoulé (0 pts)',
  mimeTeamSucceeded: 'a réussi !',
  mimeTeamTimedOut: 'Temps écoulé pour',
  mimeWordWas: 'Le mot était :',
  mimeNextTeamBtn: '➡️ Équipe suivante :',
  mimeHowItWorks: 'Un joueur de {team} choisit un mot secret avec l’hôte. Rien n’apparaît sur la TV !',
  mimePick5Label: 'Choisir parmi 5 mots',
  mimeDraw5Btn: '🔄 Tirer 5 nouveaux mots',
  mimeSeeAllBtn: '📖 Voir tous les mots',
  mimeHideAllBtn: 'Masquer la liste',
  mimeSelectedTag: '✓ CHOISI',
  mimeUsedTag: 'Utilisé',
  mimePickTag: 'Choisir',
  mimeLaunchBtn: '▶️ Démarrer 60s de Mime pour',

  listAllPrefix: 'Vue Hôte & Réponses',
  listAllFilter: 'Toutes',
  listOpenFilter: '✍️ Réponse libre',
  listMcFilter: '☑️ Choix A–D',
  listSearchPlaceholder: 'Rechercher questions ou réponses...',
  listNoMatch: 'Aucune question trouvée.',
  listRunNowBtn: 'Lancer',
  listHiddenAns: '🙈 Réponse masquée (Masque activé)',
};

const AR_QUIZ: QuizUiTexts = {
  close: 'إغلاق',
  expand: 'توسيع',
  compact: 'مدمج',
  standardWin: 'نافذة عادية',
  minimize: 'تصغير إلى شريط',
  dockLeft: 'تثبيت يسارًا',
  dockCenter: 'توسيط في الشاشة',
  dockRight: 'تثبيت يمينًا',
  dragMoveHint: 'اسحب للتحريك',
  codeLabel: 'الرمز:',
  guestOrHostNote: 'مشارك بالرمز أو منظم',
  maxSecPrefix: 'الحد الأقصى',
  bingoBtn: '📺 بينجو',
  remoteBingoBtn: '📡 بينجو عن بُعد',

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
  shortAdult: 'مسابقة عامة',
  shortFamily: 'العائلة والأطفال',
  shortSenior: 'كبار غرينلاند',
  shortChristmas: 'الأعياد والتمثيل',

  joinedBanner: 'انضم إلى الفريق باستخدام الرمز!',
  customizeLayoutBtn: '🎛️ تخصيص وتحريك اللوحات',
  doneLayoutBtn: '✅ إنهاء التعديل',
  columnsLabel: 'الأعمدة:',
  colOneLabel: 'عمود واحد',
  swapColsBtn: '⇄ تبديل الجانبين',
  resetLayoutBtn: '↺ إعادة تعيين',
  saveGlobalBtn: '💾 حفظ كافتراضي للجميع',
  savingGlobalBtn: '⏳ جاري الحفظ...',
  globalSavedOk: '✓ تم الحفظ كافتراضي للجميع!',
  globalSavedErr: 'تعذر الحفظ كافتراضي.',

  cardCodeBar: '📡 رمز الدخول ورابط التلفاز',
  cardActivityBar: '🎙️ النشاط والمؤقت والسحب',
  cardQuestion: '❓ السؤال النشط والإجابة',
  cardMime: '🎭 التمثيل الصامت',
  cardLeaderboard: '🏆 لوحة الصدارة',
  cardTeams: '👥 الفرق والطاولات',
  cardTips: '💡 نصائح المنظم',
  collapsedTag: '(مصغر)',
  expandBtn: 'توسيع',
  compressBtn: 'طي',

  codeHostHint: '📡 رمز الانضمام (مفتوح للجميع · الإجابات وحساب المنظم يبقيان خاصين):',
  copyCodeBtn: '📋 نسخ الرمز',
  copiedBtn: '✓ تم النسخ!',
  copyJoinLinkBtn: '🔗 رابط الانضمام',
  linkCopiedBtn: '✓ تم نسخ الرابط!',
  copyTvLinkBtn: '📺 نسخ رابط التلفاز',
  tvLinkCopiedBtn: '✓ تم نسخ رابط التلفاز!',
  tvModeHereBtn: '🖥️ عرض تلفاز نظيف هنا',
  allQuestionsBtn: '📖 جميع الأسئلة والإجابات',
  hideQuestionListBtn: 'إخفاء القائمة',
  codeOpenBtn: '📡 رمز المشاركة مفتوح للجميع (اضغط للإخفاء)',
  codeHiddenBtn: '🔒 رمز المشاركة مخفي على التلفاز (اضغط للإظهار)',
  maskOnBtn: '🙈 قناع العرض مفعّل (الإجابات مخفية هنا)',
  maskOffBtn: '🙈 إخفاء الإجابات والرمز على شاشتي',

  modeQuestionQuiz: '🎙️ مسابقة أسئلة',
  modeMimeBtn: '🎭 تمثيل صامت',
  timeLabel: 'الوقت:',
  clipLabel: '🎵 المقطع:',
  randomOnPrefix: '🔀 سحب عشوائي: تشغيل',
  fixedOrderBtn: '📋 الترتيب: ثابت',
  shuffleUsedBtn: '🔄 إعادة الخلط',
  autoReadOnBtn: '🔊 الصوت: تشغيل',
  autoReadOffBtn: '🔇 الصوت: إيقاف',
  readAloudBtn: '🔊 اقرأ السؤال',
  readAnswerBtn: '🔊 اقرأ الإجابة',

  questionOf: 'السؤال {cur} من {total}',
  openTextTag: '✍️ إجابة مكتوبة',
  multipleChoiceTag: '☑️ اختيار من متعدد',
  answerShownStatus: '✓ ظهرت الإجابة',
  finaleStatus: '🏆 النهائي',
  readyStatusPrefix: 'جاهز لبدء',
  roundSuffix: 'جولة',
  translatingHint: 'جاري ترجمة السؤال...',

  musicQuestionHeader: '🎵 تخمين الموسيقى · مقطع صوتي',
  musicHintScreenPrefix: 'تلميح على الشاشة:',
  songLabel: 'الأغنية:',
  playClipBtn: '▶️ تشغيل المقطع الصوتي',
  pauseClipBtn: '⏸️ إيقاف مؤقت',
  loadingClipBtn: '⏳ جاري التحميل...',
  stopClipBtn: '⏹️ إيقاف',
  customAudioBtn: 'صوت مخصص',
  replaceAudioBtn: 'تغيير الصوت',

  openTextHostNote: '✍️ يكتب المشاركون إجاباتهم من الهاتف وتظهر مباشرة على الشاشة الكبيرة!',
  showLiveOnBtn: '👁️ إظهار مباشر على الشاشة: تشغيل',
  showLiveOffBtn: '🙈 مخفي حتى الكشف: إيقاف',
  submittedAnswersCount: 'الإجابات المرسلة',
  correctBadge: '✓ صحيح',
  wrongBadge: '✕ خطأ',
  pickedBadge: '✓ تم الاختيار',
  approvePlus100Btn: '✓ اعتماد (+100 نقطة)',
  fasitBadge: '✓ الإجابة الصحيحة',
  hostGuideHeading: '🎙️ دليل المنظم (مخفي حتى كشف الإجابة):',
  showAnswerHereBtn: '👁️ إظهار الإجابة هنا',
  hiddenMaskNote: '🙈 مخفي على شاشتك (قناع العرض مفعّل).',

  drawMixedSeniorBtn: '🎲 سحب متنوع ({sec} ث)',
  drawRandomBtn: '🎲 اسحب السؤال التالي ({sec} ث)',
  startQuestionBtn: '▶ ابدأ السؤال {n} ({sec} ث)',
  timeUpRevealBtn: '⏰ انتهى الوقت! اعرض الإجابة',
  revealAnswerBtn: '✨ اعرض الإجابة والنقاط',
  hideAnswerBtn: '🙈 إخفاء الإجابة',
  nextRandomSeniorBtn: '🎲 سؤال عشوائي تالٍ ({done}/{total})',
  nextRandomBtn: '🎲 سؤال عشوائي تالٍ ({done}/{total})',
  nextQuestionBtn: '➔ السؤال التالي ({next} من {total})',
  finishPodiumBtn: '🏆 إنهاء وعرض الفائزين',
  randomMusicBtn: '🎵 موسيقى عشوائية',
  randomMcBtn: '☑️ اختيار عشوائي A–D',
  randomOpenBtn: '✍️ سؤال كتابي عشوائي',
  resetRoundBtn: '↺ تصفير النقاط وجولة جديدة',

  leaderboardLiveTitle: 'لوحة الصدارة (مباشر)',
  participantsWithCodeSuffix: 'مشاركين بالرمز',
  pointsShort: 'ن',
  pointsFull: 'نقطة',

  teamsSetupTitle: 'إعداد الفرق والطاولات',
  teamsPerTableHint: '4–5 أشخاص لكل طاولة',
  addTableBtn: '+ طاولة',
  answeredTag: '✓ تمت الإجابة',
  thinkingTag: 'يفكر...',
  chosePrefix: 'اختار',
  scoringLabel: 'النقاط:',

  tipsHeading: '💡 طريقة اللعب معًا:',
  tipsPhysical: 'في القاعة: افتح رابط التلفاز على الشاشة الكبيرة، وأعطِ كل طاولة هاتفًا برمز الانضمام.',
  tipsOnline: 'عن بُعد: ينضم المشاركون مجانًا بالرمز ويختارون فريقًا ويصوتون قبل انتهاء الوقت!',

  bigScreenHostPrefix: 'المنظم:',
  bigScreenMimeRound: '🎭 جولة تمثيل صامت',
  bigScreenQuestionWord: 'السؤال',
  codeOpenShort: '📡 رمز الدخول (مفتوح):',
  codeHiddenTvNotice: '🔒 أخفى المنظم الرمز مؤقتًا',
  fullscreenEnter: '⛶ ملء شاشة التلفاز',
  fullscreenExit: '⛶ إنهاء ملء الشاشة',
  welcomeChristmas: 'أهلاً بكم في المسابقة الاحتفالية!',
  welcomeSenior: 'أهلاً بكم في مسابقة غرينلاند!',
  welcomeQuiz: 'أهلاً بكم في مسابقة الفرق!',
  joinWithCodePrefix: 'انضم بالرمز',
  lobbyDesc: 'اجتمع 4–5 أشخاص حول شاشة واحدة (مثل طاولة 1 أو فريق). لديكم {sec} ثانية للإجابة عن كل سؤال!',
  connectedParticipantsLabel: 'المشاركون المتصلون:',
  bigScreenMusicTag: '🎵 تخمين الأغنية',
  bigScreenWriteTag: '✍️ إجابة مكتوبة (مباشر)',
  songWasPrefix: '🎶 الأغنية كانت:',
  audioQuestionBanner: '🎵 سؤال صوتي · استمع للحن واقرأ بالأسفل!',
  hintPrefix: '💡 تلميح:',
  submittedFromTeams: 'إجابات الفرق المرسلة',
  waitingTeamWrite: 'بانتظار كتابة الفرق لإجاباتها...',
  secretRoundLocked: 'جولة سرية — تظهر الإجابات عند الكشف!',
  answersReceivedSuffix: 'إجابات مستلمة',
  rightAnswerHeader: '✓ الإجابة الصحيحة:',
  eveningWordplayPrefix: '😄 تلاعب بالكلمات:',
  finishedHeadline: 'انتهت المسابقة — هذا هو الفريق الفائز!',

  loggedInAsPrefix: 'مسجل باسم',
  chooseWhichTeamHint: 'اختر الفريق الذي تلعب له هذه الشاشة:',
  mimeChoosingTitle: 'يختار كلمة سرية مع المنظم',
  mimeActingTitle: 'يمثل الآن!',
  mimeWasTitle: 'كلمة التمثيل كانت:',
  mimeTurnChooseDesc: 'يتقدم أحد اللاعبين للمنظم لاختيار كلمة سرية.',
  mimeTurnWaitDesc: 'راقب جيدًا أثناء التمثيل! دوركم قادم.',
  mimeActingMineDesc: 'خمّن الكلمة بصوت عالٍ مع فريقك قبل انتهاء الوقت!',
  mimeActingOtherDesc: 'راقب جيدًا! دوركم قادم.',
  mimeAfterRevealDesc: 'يقوم المنظم بتحديث النقاط وتمرير الدور.',
  teamLobbyTitle: 'جهّز فريقك!',
  teamLobbyDesc: 'سيطلق المنظم السؤال الأول قريبًا.',
  writePlaceholderFallback: 'اكتب إجابة فريقك هنا...',
  updateAnswerBtn: '✏️ تحديث الإجابة',
  sendAnswerBtn: '📤 إرسال الإجابة للشاشة ➔',
  yourSubmittedAnswer: 'إجابتك المرسلة:',
  noneSubmitted: '(لم يتم الإرسال)',
  sentForTeamNotice: '✓ تم الإرسال لـ {team}: "{text}".',
  timeExpiredWaitNotice: '⏰ انتهى الوقت ({sec} ثانية)! بانتظار كشف الإجابة.',
  answerRegisteredNotice: '✓ تم تسجيل إجابة {team}!',
  wordplayFasitPrefix: '😄 الإجابة والتوضيح:',
  thanksTeamTitle: 'لعب رائع،',

  joinTitle: 'انضم للمسابقة بالرمز (مجانًا)',
  joinSubtitle: 'مفتوح للأطفال والعائلة وجميع الأعمار — بدون تسجيل أو دفع!',
  joinCodeLabel: 'رمز الدخول من المنظم:',
  joinNickLabel: 'الاسم المستعار:',
  joinNickPlaceholder: 'مثال: أسد أو نجم أو سامي',
  joinTableLabel: 'اختر طاولة أو فريقًا:',
  tablePrefix: 'طاولة',
  joinCustomTeamLabel: 'اسم مخصص اختياري:',
  joinCustomPlaceholder: 'مثال: طاولة 7 أو الفريق الأحمر',
  joinBtn: '🚀 انضم للمسابقة الآن ➔',
  joiningBtn: '⏳ جاري الاتصال...',
  hostPayPrompt: 'هل أنت المنظم وتريد إدارة المسابقة ورؤية الإجابات؟',
  hostPayBtn: 'تفعيل وصول المنظم',

  mimeRoundLabel: '🎭 التمثيل الصامت · الجولة',
  turnNowLabel: 'الدور الآن:',
  secretMimeHeading: '🤫 الكلمة السرية (مخفية عن التلفاز):',
  showWordBtn: '👁️ إظهار الكلمة',
  hideWordBtn: '🙈 إخفاء هنا',
  secretHiddenNote: '[مخفي — اضغط إظهار الكلمة للتحقق]',
  mimeCorrect100: '✅ تم التخمين بنجاح! (+100 نقطة)',
  mimePartial50: '🌟 صحيح جزئيًا (+50 نقطة)',
  mimeTimeout0: '⏰ انتهى الوقت (0 نقطة)',
  mimeTeamSucceeded: 'نجح في التخمين!',
  mimeTeamTimedOut: 'انتهى الوقت لـ',
  mimeWordWas: 'الكلمة كانت:',
  mimeNextTeamBtn: '➡️ الفريق التالي:',
  mimeHowItWorks: 'يختار لاعب من {team} كلمة سرية مع المنظم. لا يظهر شيء على الشاشة الكبيرة!',
  mimePick5Label: 'اختر من 5 كلمات عشوائية',
  mimeDraw5Btn: '🔄 سحب 5 كلمات جديدة',
  mimeSeeAllBtn: '📖 عرض جميع الكلمات',
  mimeHideAllBtn: 'إخفاء القائمة',
  mimeSelectedTag: '✓ تم الاختيار',
  mimeUsedTag: 'مستخدمة',
  mimePickTag: 'اختر',
  mimeLaunchBtn: '▶️ ابدأ 60 ثانية تمثيل لـ',

  listAllPrefix: 'نظرة عامة للمنظم والإجابات',
  listAllFilter: 'الكل',
  listOpenFilter: '✍️ إجابة مكتوبة',
  listMcFilter: '☑️ اختيار A–D',
  listSearchPlaceholder: 'ابحث في الأسئلة أو الإجابات...',
  listNoMatch: 'لا توجد أسئلة مطابقة.',
  listRunNowBtn: 'تشغيل',
  listHiddenAns: '🙈 الإجابة مخفية (قناع العرض مفعّل)',
};

const TI_QUIZ: QuizUiTexts = {
  close: 'ዕጾ',
  expand: 'ኣስፍሕ',
  compact: 'ንእሽቶ',
  standardWin: 'መደበኛ መስኮት',
  minimize: 'ኣንእስ',
  dockLeft: 'ናብ ጸጋም ጸግዕ',
  dockCenter: 'ኣብ ማእከል ስክሪን',
  dockRight: 'ናብ የማን ጸግዕ',
  dragMoveHint: 'ንምንቅስቓስ ስሓብ',
  codeLabel: 'ኮድ:',
  guestOrHostNote: 'ተሳታፊ ብኮድ ወይ ኣዳላዊ',
  maxSecPrefix: 'ዝለዓለ',
  bingoBtn: '📺 ቢንጎ',
  remoteBingoBtn: '📡 ናይ ርሑቕ ቢንጎ',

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
  shortAdult: 'ፈተነ-ፍልጠት',
  shortFamily: 'ስድራቤትን ቆልዑን',
  shortSenior: 'Senior Grenland ፈተነ',
  shortChristmas: 'ናይ በዓል ፈተነ',

  joinedBanner: 'ብኮድ ናብ ጋንታ ተጸንቢሩ!',
  customizeLayoutBtn: '🎛️ ትርኢት ኣመዓራሪ',
  doneLayoutBtn: '✅ ምምዕርራይ ተወዲኡ',
  columnsLabel: 'ዓምድታት:',
  colOneLabel: '1 ዓምዲ',
  swapColsBtn: '⇄ ገጽ ቀይር',
  resetLayoutBtn: '↺ መልስ',
  saveGlobalBtn: '💾 ከም ቀዋሚ ኣቐምጥ',
  savingGlobalBtn: '⏳ ይዕቅብ ኣሎ...',
  globalSavedOk: '✓ ከም ቀዋሚ ተዓቂቡ!',
  globalSavedErr: 'ምዕቃብ ኣይተኻእለን።',

  cardCodeBar: '📡 ኮድ መእተውን ሊንክ ቲቪን',
  cardActivityBar: '🎙️ ንጥፈት፣ ሰዓት & ምውጻእ',
  cardQuestion: '❓ ሕጂ ዘላ ሕቶ & መልሲ',
  cardMime: '🎭 ናይ በዓል ጸወታ ምልክት',
  cardLeaderboard: '🏆 ቀጥታዊ ሰሌዳ ነጥቢ',
  cardTeams: '👥 ጋንታታትን ሰደቓታትን',
  cardTips: '💡 ምኽሪ ንኣዳላዊ',
  collapsedTag: '(ዝተዓጽወ)',
  expandBtn: 'ኣስፍሕ',
  compressBtn: 'ኣንእስ',

  codeHostHint: '📡 ኮድ ተሳተፍቲ (ንኹሉ ስክሪን ክፉት · መልስታት ብምስጢር ይተርፍ):',
  copyCodeBtn: '📋 ኮድ ቅዳሕ',
  copiedBtn: '✓ ተቐዲሑ!',
  copyJoinLinkBtn: '🔗 ሊንክ መእተዊ',
  linkCopiedBtn: '✓ ሊንክ ተቐዲሑ!',
  copyTvLinkBtn: '📺 ሊንክ ቲቪ ቅዳሕ',
  tvLinkCopiedBtn: '✓ ሊንክ ቲቪ ተቐዲሑ!',
  tvModeHereBtn: '🖥️ ጽሩይ ትርኢት ቲቪ',
  allQuestionsBtn: '📖 ኩለን ሕቶታትን መልስታትን',
  hideQuestionListBtn: 'ዝርዝር ሕባእ',
  codeOpenBtn: '📡 ኮድ ኣብ ኩሉ ስክሪን ክፉት ኣሎ (ንምሕባእ ጠውቕ)',
  codeHiddenBtn: '🔒 ኮድ ኣብ ቲቪ ተሓቢኡ ኣሎ (ንምርኣይ ጠውቕ)',
  maskOnBtn: '🙈 መሕብኢ መልሲ ክፉት (መልስታት ኣብዚ ኣይርኣዩን)',
  maskOffBtn: '🙈 መልስን ኮድን ኣብ ስክሪነይ ሕባእ',

  modeQuestionQuiz: '🎙️ ሕቶ ፍልጠት',
  modeMimeBtn: '🎭 ጸወታ ምልክት',
  timeLabel: 'ግዜ:',
  clipLabel: '🎵 ሙዚቃ:',
  randomOnPrefix: '🔀 ብዕጫ: ክፉት',
  fixedOrderBtn: '📋 ተርታ: ስሩዕ',
  shuffleUsedBtn: '🔄 ዳግማይ ሓውስ',
  autoReadOnBtn: '🔊 ድምጺ: ክፉት',
  autoReadOffBtn: '🔇 ድምጺ: ዕጹው',
  readAloudBtn: '🔊 ብድምጺ ኣንብብ',
  readAnswerBtn: '🔊 መልሲ ኣንብብ',

  questionOf: 'ሕቶ {cur} ካብ {total}',
  openTextTag: '✍️ ብጽሑፍ መልሲ',
  multipleChoiceTag: '☑️ ምርጫ A–D',
  answerShownStatus: '✓ መልሲ ተራእዩ',
  finaleStatus: '🏆 መዛዘሚ',
  readyStatusPrefix: 'ንምጅማር ድሉው',
  roundSuffix: 'ዙር',
  translatingHint: 'ሕቶ ይትርጎም ኣሎ...',

  musicQuestionHeader: '🎵 ሕቶ ሙዚቃ · ድምጺ ደርፊ',
  musicHintScreenPrefix: 'ኣብ ስክሪን ዝርአ ምልክት:',
  songLabel: 'ደርፊ:',
  playClipBtn: '▶️ ሙዚቃ ወልዕ',
  pauseClipBtn: '⏸️ ደው ኣብል',
  loadingClipBtn: '⏳ ይጽዕን ኣሎ...',
  stopClipBtn: '⏹️ ኣቋርጽ',
  customAudioBtn: 'ናይ ባዕልኻ ድምጺ',
  replaceAudioBtn: 'ድምጺ ቀይር',

  openTextHostNote: '✍️ ተሳተፍቲ ኣብ ሞባይሎም መልሶም ይጽሕፉ እሞ ኣብ ዓቢ ስክሪን ይርአ!',
  showLiveOnBtn: '👁️ ብቀጥታ ኣብ ዓቢ ስክሪን ኣርኢ: ክፉት',
  showLiveOffBtn: '🙈 ክሳብ መልሲ ዝርአ ተሓቢኡ: ዕጹው',
  submittedAnswersCount: 'ዝተላእኩ መልስታት',
  correctBadge: '✓ ልክዕ',
  wrongBadge: '✕ ጌጋ',
  pickedBadge: '✓ ተመሪጹ',
  approvePlus100Btn: '✓ ኣጽድቕ (+100 ነ)',
  fasitBadge: '✓ ቅኑዕ መልሲ',
  hostGuideHeading: '🎙️ መምርሒ ኣዳላዊ (ክሳብ ዝግለጽ ዝተሓብአ):',
  showAnswerHereBtn: '👁️ መልሲ ኣብዚ ኣርኢ',
  hiddenMaskNote: '🙈 ኣብ ስክሪንካ ተሓቢኡ ኣሎ።',

  drawMixedSeniorBtn: '🎲 ሕውስዋስ ኣውጽእ ({sec} ሰ)',
  drawRandomBtn: '🎲 ዝቅጽል ሕቶ ኣውጽእ ({sec} ሰ)',
  startQuestionBtn: '▶ ሕቶ {n} ጀምር ({sec} ሰ)',
  timeUpRevealBtn: '⏰ ግዜ ተወዲኡ! መልሲ ኣርኢ',
  revealAnswerBtn: '✨ መልስን ነጥብን ኣርኢ',
  hideAnswerBtn: '🙈 መልሲ ሕባእ',
  nextRandomSeniorBtn: '🎲 ዝቅጽል ሕቶ ({done}/{total})',
  nextRandomBtn: '🎲 ዝቅጽል ሕቶ ({done}/{total})',
  nextQuestionBtn: '➔ ዝቅጽል ሕቶ ({next} ካብ {total})',
  finishPodiumBtn: '🏆 ዛዝምን ተዓዋቲ ርአን',
  randomMusicBtn: '🎵 ሙዚቃ ብዕጫ',
  randomMcBtn: '☑️ ምርጫ A–D ብዕጫ',
  randomOpenBtn: '✍️ ጽሑፍ ብዕጫ',
  resetRoundBtn: '↺ ነጥቢ ኣጽርይ & ሓድሽ ዙር',

  leaderboardLiveTitle: 'ሰሌዳ ነጥቢ (ቀጥታ)',
  participantsWithCodeSuffix: 'ተሳተፍቲ ብኮድ',
  pointsShort: 'ነ',
  pointsFull: 'ነጥቢ',

  teamsSetupTitle: 'ምድላው ጋንታታትን ሰደቓታትን',
  teamsPerTableHint: '4–5 ሰባት ኣብ ሓንቲ ሰደቓ',
  addTableBtn: '+ ሰደቓ',
  answeredTag: '✓ መሊሱ',
  thinkingTag: 'ይሓስብ ኣሎ...',
  chosePrefix: 'ዝመረጾ',
  scoringLabel: 'ነጥቢ:',

  tipsHeading: '💡 ብሓባር ከመይ ትጻወቱ:',
  tipsPhysical: 'ኣብ ኣዳራሽ: ሊንክ ቲቪ ኣብ ዓቢ ስክሪን ክፈት፣ ነፍሲ ወከፍ ሰደቓ ድማ ብሞባይል ብኮድ ትጽንበር።',
  tipsOnline: 'ብኦንላይን: ተሳተፍቲ ብነጻ ብኮድ ይኣትዉ እሞ ግዜ ከይተወድአ ይመልሱ!',

  bigScreenHostPrefix: 'ኣዳላዊ:',
  bigScreenMimeRound: '🎭 ዙር ጸወታ ምልክት',
  bigScreenQuestionWord: 'ሕቶ',
  codeOpenShort: '📡 ኮድ መእተዊ (ክፉት):',
  codeHiddenTvNotice: '🔒 ኮድ ብኣዳላዊ ተሓቢኡ ኣሎ',
  fullscreenEnter: '⛶ ምሉእ ስክሪን ቲቪ',
  fullscreenExit: '⛶ ምሉእ ስክሪን ዕጾ',
  welcomeChristmas: 'እንቋዕ ናብ ናይ በዓል ፈተነ ብሰላም መጻእኩም!',
  welcomeSenior: 'እንቋዕ ናብ Senior Grenland Quiz ብሰላም መጻእኩም!',
  welcomeQuiz: 'እንቋዕ ናብ ፈተነ-ፍልጠት ጋንታ ብሰላም መጻእኩም!',
  joinWithCodePrefix: 'ብኮድ ተጸንበር',
  lobbyDesc: '4–5 ሰባት ኣብ ሓደ ስክሪን ተኣከቡ (ንኣብነት ሰደቓ 1 ወይ ጋንታ)። ንነፍሲ ወከፍ ሕቶ {sec} ካልኢት ኣለኩም!',
  connectedParticipantsLabel: 'ዝተጸንበሩ ተሳተፍቲ:',
  bigScreenMusicTag: '🎵 ፈልጥ ደርፊ (ሙዚቃ & ሕቶ)',
  bigScreenWriteTag: '✍️ ብጽሑፍ መልሲ (ቀጥታ)',
  songWasPrefix: '🎶 እታ ደርፊ:',
  audioQuestionBanner: '🎵 ሕቶ ድምጺ · ሙዚቃ ስምዑ እሞ ኣንብቡ!',
  hintPrefix: '💡 ሓበሬታ:',
  submittedFromTeams: 'ዝተላእኩ መልስታት ጋንታታት',
  waitingTeamWrite: 'ጋንታታት መልሰን ክጽሕፋ ይጽበ ኣሎ...',
  secretRoundLocked: 'ምስጢራዊ ዙር — መልስታት ምስ ተገልጸ ይርኣዩ!',
  answersReceivedSuffix: 'መልስታት በጺሖም',
  rightAnswerHeader: '✓ ቅኑዕ መልሲ:',
  eveningWordplayPrefix: '😄 መግለጺ:',
  finishedHeadline: 'ፈተነ ተዛዚሙ — ተዓዋቲት ጋንታ እነሃ!',

  loggedInAsPrefix: 'ዝኣተወ ከም',
  chooseWhichTeamHint: 'እዛ ስክሪን ትጻወተላ ጋንታ ምረጽ:',
  mimeChoosingTitle: 'ምስ ኣዳላዊ ቃል ይመርጽ ኣሎ',
  mimeActingTitle: 'ሕጂ ብምልክት የርኢ ኣሎ!',
  mimeWasTitle: 'እቲ ዝተመሰለ ቃል:',
  mimeTurnChooseDesc: 'ሓደ ተጻዋታይ ምስ ኣዳላዊ ምስጢራዊ ቃል ይመርጽ።',
  mimeTurnWaitDesc: 'ብጥንቃቐ ርኣዩ! ድሕሪኡ ተራኹም እዩ።',
  mimeActingMineDesc: 'ግዜ ከይተወድአ ምስ ጋንታኻ ዓው ኢልካ ግመት!',
  mimeActingOtherDesc: 'ብጥንቃቐ ርኣዩ! ተራኹም ይመጽእ ኣሎ።',
  mimeAfterRevealDesc: 'ኣዳላዊ ነጥቢ የመዝግብ ኣሎ።',
  teamLobbyTitle: 'ጋንታኹም ኣዳልዉ!',
  teamLobbyDesc: 'ኣዳላዊ ድሕሪ ቁሩብ ቀዳመይቲ ሕቶ ክጅምር እዩ።',
  writePlaceholderFallback: 'መልሲ ጋንታኹም ኣብዚ ጸሓፉ...',
  updateAnswerBtn: '✏️ መልሲ ኣሐድስ',
  sendAnswerBtn: '📤 መልሲ ናብ ስክሪን ልኣኽ ➔',
  yourSubmittedAnswer: 'ዝለኣኽኩሞ መልሲ:',
  noneSubmitted: '(ገና ኣይተላእከን)',
  sentForTeamNotice: '✓ ን {team} ተላኢኹ: "{text}"።',
  timeExpiredWaitNotice: '⏰ ግዜ ({sec} ካልኢት) ተወዲኡ! መልሲ ይጽበ ኣሎ።',
  answerRegisteredNotice: '✓ መልሲ ን {team} ተመዝጊቡ!',
  wordplayFasitPrefix: '😄 መልስን መግለጽን:',
  thanksTeamTitle: 'ብሉጽ ጸወታ፣',

  joinTitle: 'ብኮድ ናብ ፈተነ ፍልጠት እቶ (ብነጻ)',
  joinSubtitle: 'ንቆልዑ፣ ስድራቤትን ኩሉ ዕድመን ክፉት — ብዘይ ምዝገባ ወይ ክፍሊት!',
  joinCodeLabel: 'ኮድ ካብ ኣዳላዊ:',
  joinNickLabel: 'ሳጓ ስም:',
  joinNickPlaceholder: 'ንኣብነት ኣንበሳ ወይ ኮኾብ',
  joinTableLabel: 'ሰደቓ ወይ ጋንታ ምረጽ:',
  tablePrefix: 'ሰደቓ',
  joinCustomTeamLabel: 'ናይ ባዕልኻ ስም ጋንታ (ኣማራጺ):',
  joinCustomPlaceholder: 'ንኣብነት ሰደቓ 7 ወይ ቀይሕ ጋንታ',
  joinBtn: '🚀 ሕጂ ተጸንበር ➔',
  joiningBtn: '⏳ ይራኸብ ኣሎ...',
  hostPayPrompt: 'ኣዳላዊ ዲኻ? ፈተነ ከተመሓድር ትደሊ?',
  hostPayBtn: 'ፍቓድ ኣዳላዊ ክፈት',

  mimeRoundLabel: '🎭 ጸወታ ምልክት · ዙር',
  turnNowLabel: 'ተራ ሕጂ:',
  secretMimeHeading: '🤫 ምስጢራዊ ቃል (ኣብ ቲቪ ዝተሓብአ):',
  showWordBtn: '👁️ ቃል ኣርኢ',
  hideWordBtn: '🙈 ኣብዚ ሕባእ',
  secretHiddenNote: '[ተሓቢኡ — ቃል ንምርኣይ ጠውቕ]',
  mimeCorrect100: '✅ ተገሚቱ! (+100 ነ)',
  mimePartial50: '🌟 ብኽፋል ልክዕ (+50 ነ)',
  mimeTimeout0: '⏰ ግዜ ተወዲኡ (0 ነ)',
  mimeTeamSucceeded: 'ዕዉት ኮይኑ!',
  mimeTeamTimedOut: 'ግዜ ተወዲኡ ን',
  mimeWordWas: 'እቲ ቃል:',
  mimeNextTeamBtn: '➡️ ዝቅጽል ጋንታ:',
  mimeHowItWorks: 'ሓደ ተጻዋታይ ካብ {team} ምስ ኣዳላዊ ምስጢራዊ ቃል ይመርጽ። ኣብ ዓቢ ስክሪን ኣይርአን!',
  mimePick5Label: 'ካብ 5 ቃላት ምረጽ',
  mimeDraw5Btn: '🔄 5 ሓደሽቲ ኣውጽእ',
  mimeSeeAllBtn: '📖 ኩሎም ቃላት ርአ',
  mimeHideAllBtn: 'ዝርዝር ሕባእ',
  mimeSelectedTag: '✓ ተመሪጹ',
  mimeUsedTag: 'ዝተጠቕመ',
  mimePickTag: 'ምረጽ',
  mimeLaunchBtn: '▶️ 60 ካልኢት ጸወታ ጀምር ን',

  listAllPrefix: 'ሓፈሻዊ ትርኢት ኣዳላዊን መልስን',
  listAllFilter: 'ኩሉ',
  listOpenFilter: '✍️ ብጽሑፍ',
  listMcFilter: '☑️ ምርጫ A–D',
  listSearchPlaceholder: 'ሕቶታት ወይ መልስታት ድለ...',
  listNoMatch: 'ዝሰማማዕ ሕቶ ኣይተረኽበን።',
  listRunNowBtn: 'ሕጂ ጀምር',
  listHiddenAns: '🙈 መልሲ ተሓቢኡ ኣሎ',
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
