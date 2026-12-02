/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SupportedLanguage } from './i18n';

export interface MemoryTexts {
  title: string;
  subtitleCards: string;
  subtitlePairs: string;
  subtitleMode: string;
  playtimeLabel: string;
  startBtn: string;
  showingCardsBtn: string;
  hideNowBtn: string;
  peekBtn: string;
  shuffleBtn: string;
  winnerBtn: string;
  otherGamesBtn: string;
  fullscreenBtn: string;
  exitFullscreenBtn: string;
  closeBtn: string;
  soundOn: string;
  soundOff: string;

  scoreboardTitle: string;
  scoreboardHint: string;
  addTeamBtn: string;
  turnNow: string;
  giveTurnBtn: string;
  pairsUnit: string;
  nextTeamBtn: string;
  pointsUnit: string;
  teamAriaPrefix: string;
  pointsAriaPrefix: string;
  removeTeamTitle: string;

  hostSectionTitle: string;
  prizeLabel: string;
  prizePlaceholder: string;
  categoryLabel: string;
  boardSizeLabel: string;
  matchPointsLabel: string;
  mismatchPointsLabel: string;
  keepTurnLabel: string;
  peekShortBtn: string;
  resetScoresBtn: string;

  catMixed: string;
  catAnimals: string;
  catCharacters: string;
  catThings: string;

  size30: string;
  size24: string;
  size20: string;
  size16: string;

  turnPrefix: string;
  roundLabel: string;
  pairsLabel: string;
  movesLabel: string;

  waitingTitle: string;
  waitingDescStart: string;
  waitingDescSeconds: string;
  waitingBtn: string;

  previewTitle: string;
  previewCountdownPrefix: string;
  secondSingular: string;
  secondPlural: string;
  hideEarlyBtn: string;

  prizeBannerPrefix: string;
  prizeAudienceNote: string;
  cardReadyLabel: string;
  cardTapLabel: string;
  foundByPrefix: string;

  tieTitle: string;
  leadsMemorySuffix: string;
  hostPrizeHeading: string;
  newRoundKeepBtn: string;
  newGameResetBtn: string;
  backToBoardBtn: string;

  bannerInit: string;
  bannerPreviewMid: string;
  bannerPreviewStart: string;
  bannerActiveStart: string;
  bannerActiveShort: string;
  bannerReset: string;
  bannerNewRound: string;
  bannerMatch: string;
  bannerMismatch: string;

  defaultTeams: { name: string; mascot: string; colorHex: string }[];
  prizeSuggestions: string[];
}

const NB_MEMORY: MemoryTexts = {
  title: 'Memory',
  subtitleCards: 'kort',
  subtitlePairs: 'par',
  subtitleMode: 'Lagspill med pluss- & minuspoeng',
  playtimeLabel: 'Spilletid',
  startBtn: 'Start spillet (Vis kort i 10 sek)',
  showingCardsBtn: 'Viser kort',
  hideNowBtn: 'Skjul nå',
  peekBtn: 'Vis kort i 10 sek',
  shuffleBtn: 'Bland kortene / Ny runde',
  winnerBtn: 'Kår vinner & premie',
  otherGamesBtn: 'Andre spill',
  fullscreenBtn: 'Fullskjerm',
  exitFullscreenBtn: 'Lukk fullskjerm',
  closeBtn: 'Lukk',
  soundOn: 'Slå på lyd',
  soundOff: 'Slå av lyd',

  scoreboardTitle: 'Poengviser · Lagspill',
  scoreboardHint: 'Gi pluss- (+) eller minuspoeng (-), eller skriv poeng rett i feltet.',
  addTeamBtn: '+ Lag',
  turnNow: 'TUR NÅ',
  giveTurnBtn: 'Gi tur',
  pairsUnit: 'par',
  nextTeamBtn: 'Bytt til neste lag',
  pointsUnit: 'p',
  teamAriaPrefix: 'Navn for lag',
  pointsAriaPrefix: 'Poeng for',
  removeTeamTitle: 'Fjern lag',

  hostSectionTitle: 'Arrangør · Premie & Kortoppsett',
  prizeLabel: 'Premie (arrangør bestemmer selv):',
  prizePlaceholder: 'Skriv premien for laget eller barna...',
  categoryLabel: 'Bilder / tema:',
  boardSizeLabel: 'Antall kort på brettet:',
  matchPointsLabel: 'Riktig par:',
  mismatchPointsLabel: 'Minus ved feil par:',
  keepTurnLabel: 'Behold tur ved to like',
  peekShortBtn: 'Vis kort (10s)',
  resetScoresBtn: 'Nullstill poeng',

  catMixed: 'Blandet (Dyr, Figurer & Ting)',
  catAnimals: 'Dyr',
  catCharacters: 'Figurer & Eventyr',
  catThings: 'Ting & Kjøretøy',

  size30: '30 kort (15 par · Standard)',
  size24: '24 kort (12 par)',
  size20: '20 kort (10 par)',
  size16: '16 kort (8 par · Enkel)',

  turnPrefix: 'Tur nå:',
  roundLabel: 'Runde',
  pairsLabel: 'Par',
  movesLabel: 'Trekk',

  waitingTitle: 'Arrangøren bestemmer når spillet starter!',
  waitingDescStart: 'Når du trykker Start spillet, vises alle kortene åpne i 10 sekunder så barna og lagene kan huske hvor bildene ligger.',
  waitingDescSeconds: '10 sekunder',
  waitingBtn: 'Start spillet (Vis i 10 sek)',

  previewTitle: 'Husk hvor bildene ligger!',
  previewCountdownPrefix: 'Kortene snur seg automatisk om',
  secondSingular: 'sekund',
  secondPlural: 'sekunder',
  hideEarlyBtn: 'Skjul kortene nå',

  prizeBannerPrefix: 'Premie i spillet:',
  prizeAudienceNote: 'Riktige par blir stående synlige for publikum!',
  cardReadyLabel: 'Klar',
  cardTapLabel: 'Trykk',
  foundByPrefix: 'Funnet av',

  tieTitle: 'Uavgjort – Flott laginnsats!',
  leadsMemorySuffix: 'leder Memory!',
  hostPrizeHeading: 'Arrangørens premie',
  newRoundKeepBtn: 'Ny runde (behold poeng)',
  newGameResetBtn: 'Nytt spill (0 poeng)',
  backToBoardBtn: 'Tilbake til brettet',

  bannerInit: 'Arrangør trykker «Start spillet» for å vise kortene i 10 sekunder!',
  bannerPreviewMid: 'Arrangør viser alle kort i 10 sekunder!',
  bannerPreviewStart: 'Se nøye på alle kortene! Skjules om 10 sekunder...',
  bannerActiveStart: 'starter! Finn to like bilder for poeng.',
  bannerActiveShort: 'kan trykke på to like bilder!',
  bannerReset: 'Nytt spill klart! Kortene er blandet. Arrangør trykker «Start spillet».',
  bannerNewRound: 'Ny runde klar med blandede kort! Arrangør trykker «Start spillet».',
  bannerMatch: 'fant to like',
  bannerMismatch: 'Ikke helt lik',

  defaultTeams: [
    { name: 'Lag Løvene', mascot: '🦁', colorHex: '#f59e0b' },
    { name: 'Lag Stjernene', mascot: '⭐', colorHex: '#06b6d4' },
    { name: 'Lag Panda', mascot: '🐼', colorHex: '#10b981' },
    { name: 'Lag Rakett', mascot: '🚀', colorHex: '#ec4899' },
    { name: 'Lag Regnbue', mascot: '🌈', colorHex: '#8b5cf6' },
    { name: 'Lag Sol', mascot: '☀️', colorHex: '#ef4444' },
  ],
  prizeSuggestions: [
    '🥇 Gullmedalje & diplom til vinnerlaget',
    '🍦 Iskrem eller saftpinne til laget',
    '🎁 Liten premie / klistremerke til alle barna',
    '⭐ Vinnerlaget velger neste aktivitet',
  ],
};

const EN_MEMORY: MemoryTexts = {
  title: 'Memory',
  subtitleCards: 'cards',
  subtitlePairs: 'pairs',
  subtitleMode: 'Team play with plus & minus points',
  playtimeLabel: 'Playtime',
  startBtn: 'Start Game (Show cards 10s)',
  showingCardsBtn: 'Showing cards',
  hideNowBtn: 'Hide now',
  peekBtn: 'Show cards 10s',
  shuffleBtn: 'Shuffle Cards / New Round',
  winnerBtn: 'Crown Winner & Prize',
  otherGamesBtn: 'Other Games',
  fullscreenBtn: 'Fullscreen',
  exitFullscreenBtn: 'Exit Fullscreen',
  closeBtn: 'Close',
  soundOn: 'Turn sound on',
  soundOff: 'Turn sound off',

  scoreboardTitle: 'Scoreboard · Team Play',
  scoreboardHint: 'Award plus (+) or minus (-) points, or type points directly.',
  addTeamBtn: '+ Team',
  turnNow: 'YOUR TURN',
  giveTurnBtn: 'Set turn',
  pairsUnit: 'pairs',
  nextTeamBtn: 'Switch to next team',
  pointsUnit: 'pts',
  teamAriaPrefix: 'Team name',
  pointsAriaPrefix: 'Points for',
  removeTeamTitle: 'Remove team',

  hostSectionTitle: 'Organizer · Prize & Card Setup',
  prizeLabel: 'Prize (organizer decides):',
  prizePlaceholder: 'Enter the prize for the team or kids...',
  categoryLabel: 'Pictures / theme:',
  boardSizeLabel: 'Cards on board:',
  matchPointsLabel: 'Matching pair:',
  mismatchPointsLabel: 'Minus on mismatch:',
  keepTurnLabel: 'Keep turn on match',
  peekShortBtn: 'Show cards (10s)',
  resetScoresBtn: 'Reset scores',

  catMixed: 'Mixed (Animals, Characters & Things)',
  catAnimals: 'Animals',
  catCharacters: 'Characters & Fantasy',
  catThings: 'Things & Vehicles',

  size30: '30 cards (15 pairs · Standard)',
  size24: '24 cards (12 pairs)',
  size20: '20 cards (10 pairs)',
  size16: '16 cards (8 pairs · Easy)',

  turnPrefix: 'Turn:',
  roundLabel: 'Round',
  pairsLabel: 'Pairs',
  movesLabel: 'Moves',

  waitingTitle: 'The organizer decides when the game starts!',
  waitingDescStart: 'When you press Start Game, all cards appear face-up for 10 seconds so kids and teams can memorize where the pictures are.',
  waitingDescSeconds: '10 seconds',
  waitingBtn: 'Start Game (Show 10s)',

  previewTitle: 'Remember where the pictures are!',
  previewCountdownPrefix: 'Cards flip back in',
  secondSingular: 'second',
  secondPlural: 'seconds',
  hideEarlyBtn: 'Hide cards now',

  prizeBannerPrefix: 'Game prize:',
  prizeAudienceNote: 'Matched pairs stay visible for the audience!',
  cardReadyLabel: 'Ready',
  cardTapLabel: 'Tap',
  foundByPrefix: 'Found by',

  tieTitle: 'Tie Game – Great Teamwork!',
  leadsMemorySuffix: 'leads Memory!',
  hostPrizeHeading: 'Organizer Prize',
  newRoundKeepBtn: 'New Round (keep scores)',
  newGameResetBtn: 'New Game (0 pts)',
  backToBoardBtn: 'Back to Board',

  bannerInit: 'Organizer clicks «Start Game» to reveal all cards for 10 seconds!',
  bannerPreviewMid: 'Organizer is showing all cards for 10 seconds!',
  bannerPreviewStart: 'Watch closely! Cards flip back in 10 seconds...',
  bannerActiveStart: 'starts! Match two identical pictures for points.',
  bannerActiveShort: 'can tap two matching pictures!',
  bannerReset: 'New game ready! Cards shuffled. Organizer presses «Start Game».',
  bannerNewRound: 'New round ready with shuffled cards! Organizer presses «Start Game».',
  bannerMatch: 'matched',
  bannerMismatch: 'Not a match',

  defaultTeams: [
    { name: 'Team Lions', mascot: '🦁', colorHex: '#f59e0b' },
    { name: 'Team Stars', mascot: '⭐', colorHex: '#06b6d4' },
    { name: 'Team Panda', mascot: '🐼', colorHex: '#10b981' },
    { name: 'Team Rocket', mascot: '🚀', colorHex: '#ec4899' },
    { name: 'Team Rainbow', mascot: '🌈', colorHex: '#8b5cf6' },
    { name: 'Team Sun', mascot: '☀️', colorHex: '#ef4444' },
  ],
  prizeSuggestions: [
    '🥇 Gold medal & certificate for winning team',
    '🍦 Ice cream or popsicle for the team',
    '🎁 Small prize / sticker for all kids',
    '⭐ Winning team picks the next activity',
  ],
};

const SV_MEMORY: MemoryTexts = {
  title: 'Memory',
  subtitleCards: 'kort',
  subtitlePairs: 'par',
  subtitleMode: 'Lagspel med plus- & minuspoäng',
  playtimeLabel: 'Speltid',
  startBtn: 'Starta spelet (Visa kort 10 sek)',
  showingCardsBtn: 'Visar kort',
  hideNowBtn: 'Dölj nu',
  peekBtn: 'Visa kort 10 sek',
  shuffleBtn: 'Blanda korten / Ny runda',
  winnerBtn: 'Kora vinnare & pris',
  otherGamesBtn: 'Andra spel',
  fullscreenBtn: 'Helskärm',
  exitFullscreenBtn: 'Avsluta helskärm',
  closeBtn: 'Stäng',
  soundOn: 'Slå på ljud',
  soundOff: 'Stäng av ljud',

  scoreboardTitle: 'Poängvisare · Lagspel',
  scoreboardHint: 'Ge plus- (+) eller minuspoäng (-), eller skriv direkt i fältet.',
  addTeamBtn: '+ Lag',
  turnNow: 'TUR NU',
  giveTurnBtn: 'Ge tur',
  pairsUnit: 'par',
  nextTeamBtn: 'Byt till nästa lag',
  pointsUnit: 'p',
  teamAriaPrefix: 'Lagnamn',
  pointsAriaPrefix: 'Poäng för',
  removeTeamTitle: 'Ta bort lag',

  hostSectionTitle: 'Arrangör · Pris & Kortval',
  prizeLabel: 'Pris (arrangören bestämmer själv):',
  prizePlaceholder: 'Skriv priset för laget eller barnen...',
  categoryLabel: 'Bilder / tema:',
  boardSizeLabel: 'Antal kort:',
  matchPointsLabel: 'Rätt par:',
  mismatchPointsLabel: 'Minus vid fel:',
  keepTurnLabel: 'Behåll tur vid två lika',
  peekShortBtn: 'Visa kort (10s)',
  resetScoresBtn: 'Nollställ poäng',

  catMixed: 'Blandat (Djur, Figurer & Saker)',
  catAnimals: 'Djur',
  catCharacters: 'Figurer & Sagor',
  catThings: 'Saker & Fordon',

  size30: '30 kort (15 par · Standard)',
  size24: '24 kort (12 par)',
  size20: '20 kort (10 par)',
  size16: '16 kort (8 par · Enkel)',

  turnPrefix: 'Tur nu:',
  roundLabel: 'Runda',
  pairsLabel: 'Par',
  movesLabel: 'Drag',

  waitingTitle: 'Arrangören bestämmer när spelet startar!',
  waitingDescStart: 'När du trycker Starta spelet visas alla kort öppna i 10 sekunder så barnen kan komma ihåg var bilderna ligger.',
  waitingDescSeconds: '10 sekunder',
  waitingBtn: 'Starta spelet (Visa 10 sek)',

  previewTitle: 'Kom ihåg var bilderna ligger!',
  previewCountdownPrefix: 'Korten vänds tillbaka om',
  secondSingular: 'sekund',
  secondPlural: 'sekunder',
  hideEarlyBtn: 'Dölj korten nu',

  prizeBannerPrefix: 'Pris i spelet:',
  prizeAudienceNote: 'Rätt gissade par förblir synliga för publiken!',
  cardReadyLabel: 'Redo',
  cardTapLabel: 'Tryck',
  foundByPrefix: 'Hittat av',

  tieTitle: 'Oavgjort – Bra lagarbete!',
  leadsMemorySuffix: 'leder Memory!',
  hostPrizeHeading: 'Arrangörens pris',
  newRoundKeepBtn: 'Ny runda (behåll poäng)',
  newGameResetBtn: 'Nytt spel (0 poäng)',
  backToBoardBtn: 'Tillbaka till brädet',

  bannerInit: 'Arrangören trycker «Starta spelet» för att visa alla kort i 10 sekunder!',
  bannerPreviewMid: 'Arrangören visar alla kort i 10 sekunder!',
  bannerPreviewStart: 'Titta noga! Korten vänds tillbaka om 10 sekunder...',
  bannerActiveStart: 'börjar! Para ihop två lika bilder för poäng.',
  bannerActiveShort: 'kan välja två lika bilder!',
  bannerReset: 'Nytt spel redo! Korten blandade. Arrangören trycker «Starta spelet».',
  bannerNewRound: 'Ny runda redo med blandade kort! Arrangören trycker «Starta spelet».',
  bannerMatch: 'hittade',
  bannerMismatch: 'Inte lika',

  defaultTeams: [
    { name: 'Lag Lejonen', mascot: '🦁', colorHex: '#f59e0b' },
    { name: 'Lag Stjärnorna', mascot: '⭐', colorHex: '#06b6d4' },
    { name: 'Lag Panda', mascot: '🐼', colorHex: '#10b981' },
    { name: 'Lag Raket', mascot: '🚀', colorHex: '#ec4899' },
    { name: 'Lag Regnbåge', mascot: '🌈', colorHex: '#8b5cf6' },
    { name: 'Lag Sol', mascot: '☀️', colorHex: '#ef4444' },
  ],
  prizeSuggestions: [
    '🥇 Guldmedalj & diplom till vinnarlaget',
    '🍦 Glass till vinnande laget',
    '🎁 Litet pris till alla barn',
    '⭐ Vinnarlaget väljer nästa lek',
  ],
};

const DE_MEMORY: MemoryTexts = {
  title: 'Memory',
  subtitleCards: 'Karten',
  subtitlePairs: 'Paare',
  subtitleMode: 'Teamspiel mit Plus- & Minuspunkten',
  playtimeLabel: 'Spielzeit',
  startBtn: 'Spiel starten (10 Sek. zeigen)',
  showingCardsBtn: 'Karten sichtbar',
  hideNowBtn: 'Jetzt verdecken',
  peekBtn: '10 Sek. zeigen',
  shuffleBtn: 'Karten mischen / Neue Runde',
  winnerBtn: 'Sieger & Preis zeigen',
  otherGamesBtn: 'Andere Spiele',
  fullscreenBtn: 'Vollbild',
  exitFullscreenBtn: 'Vollbild beenden',
  closeBtn: 'Schließen',
  soundOn: 'Ton einschalten',
  soundOff: 'Ton ausschalten',

  scoreboardTitle: 'Punktestand · Teamspiel',
  scoreboardHint: 'Plus- (+) oder Minuspunkte (-) geben oder direkt eingeben.',
  addTeamBtn: '+ Team',
  turnNow: 'AM ZUG',
  giveTurnBtn: 'Zug geben',
  pairsUnit: 'Paare',
  nextTeamBtn: 'Nächstes Team',
  pointsUnit: 'Pkt',
  teamAriaPrefix: 'Teamname',
  pointsAriaPrefix: 'Punkte für',
  removeTeamTitle: 'Team entfernen',

  hostSectionTitle: 'Leiter · Preis & Karten-Setup',
  prizeLabel: 'Preis (Leiter legt fest):',
  prizePlaceholder: 'Preis für das Team oder die Kinder eingeben...',
  categoryLabel: 'Bilder / Thema:',
  boardSizeLabel: 'Kartenanzahl:',
  matchPointsLabel: 'Richtiges Paar:',
  mismatchPointsLabel: 'Minus bei Fehler:',
  keepTurnLabel: 'Bei Treffer weiterspielen',
  peekShortBtn: 'Zeigen (10s)',
  resetScoresBtn: 'Punkte zurücksetzen',

  catMixed: 'Gemischt (Tiere, Figuren & Dinge)',
  catAnimals: 'Tiere',
  catCharacters: 'Figuren & Fantasie',
  catThings: 'Dinge & Fahrzeuge',

  size30: '30 Karten (15 Paare · Standard)',
  size24: '24 Karten (12 Paare)',
  size20: '20 Karten (10 Paare)',
  size16: '16 Karten (8 Paare · Einfach)',

  turnPrefix: 'Am Zug:',
  roundLabel: 'Runde',
  pairsLabel: 'Paare',
  movesLabel: 'Züge',

  waitingTitle: 'Der Spielleiter startet die Runde!',
  waitingDescStart: 'Nach Start werden alle Karten 10 Sekunden lang aufgedeckt, damit sich Kinder die Bilder merken können.',
  waitingDescSeconds: '10 Sekunden',
  waitingBtn: 'Spiel starten (10s zeigen)',

  previewTitle: 'Merkt euch die Bilder!',
  previewCountdownPrefix: 'Karten werden verdeckt in',
  secondSingular: 'Sekunde',
  secondPlural: 'Sekunden',
  hideEarlyBtn: 'Jetzt verdecken',

  prizeBannerPrefix: 'Preis:',
  prizeAudienceNote: 'Gefundene Paare bleiben für alle sichtbar!',
  cardReadyLabel: 'Bereit',
  cardTapLabel: 'Tippen',
  foundByPrefix: 'Gefunden von',

  tieTitle: 'Unentschieden – Tolles Teamwork!',
  leadsMemorySuffix: 'führt bei Memory!',
  hostPrizeHeading: 'Preis des Veranstalters',
  newRoundKeepBtn: 'Neue Runde (Punkte behalten)',
  newGameResetBtn: 'Neues Spiel (0 Pkt)',
  backToBoardBtn: 'Zurück zum Brett',

  bannerInit: 'Der Leiter klickt «Spiel starten», um alle Karten 10 Sekunden lang zu zeigen!',
  bannerPreviewMid: 'Der Leiter zeigt alle Karten 10 Sekunden lang!',
  bannerPreviewStart: 'Genau hinsehen! Karten werden in 10 Sekunden umgedreht...',
  bannerActiveStart: 'beginnt! Finde zwei gleiche Bilder für Punkte.',
  bannerActiveShort: 'kann zwei gleiche Bilder aufdecken!',
  bannerReset: 'Neues Spiel bereit! Karten gemischt. Leiter klickt «Spiel starten».',
  bannerNewRound: 'Neue Runde bereit mit gemischten Karten! Leiter klickt «Spiel starten».',
  bannerMatch: 'fand',
  bannerMismatch: 'Kein Paar',

  defaultTeams: [
    { name: 'Team Löwen', mascot: '🦁', colorHex: '#f59e0b' },
    { name: 'Team Sterne', mascot: '⭐', colorHex: '#06b6d4' },
    { name: 'Team Panda', mascot: '🐼', colorHex: '#10b981' },
    { name: 'Team Rakete', mascot: '🚀', colorHex: '#ec4899' },
    { name: 'Team Regenbogen', mascot: '🌈', colorHex: '#8b5cf6' },
    { name: 'Team Sonne', mascot: '☀️', colorHex: '#ef4444' },
  ],
  prizeSuggestions: [
    '🥇 Goldmedaille & Urkunde fürs Siegerteam',
    '🍦 Eis für das Gewinnerteam',
    '🎁 Kleiner Preis für alle Kinder',
    '⭐ Siegerteam wählt das nächste Spiel',
  ],
};

const ES_MEMORY: MemoryTexts = {
  title: 'Memory',
  subtitleCards: 'cartas',
  subtitlePairs: 'parejas',
  subtitleMode: 'Juego por equipos con puntos + / -',
  playtimeLabel: 'Tiempo',
  startBtn: 'Iniciar juego (Ver 10 seg)',
  showingCardsBtn: 'Mostrando cartas',
  hideNowBtn: 'Ocultar ahora',
  peekBtn: 'Ver 10 seg',
  shuffleBtn: 'Barajar cartas / Nueva ronda',
  winnerBtn: 'Ver ganador y premio',
  otherGamesBtn: 'Otros juegos',
  fullscreenBtn: 'Pantalla completa',
  exitFullscreenBtn: 'Salir de pantalla completa',
  closeBtn: 'Cerrar',
  soundOn: 'Activar sonido',
  soundOff: 'Silenciar sonido',

  scoreboardTitle: 'Marcador · Equipos',
  scoreboardHint: 'Suma (+) o resta (-) puntos, o escríbelos directamente.',
  addTeamBtn: '+ Equipo',
  turnNow: 'TURNO',
  giveTurnBtn: 'Dar turno',
  pairsUnit: 'parejas',
  nextTeamBtn: 'Siguiente equipo',
  pointsUnit: 'pts',
  teamAriaPrefix: 'Nombre del equipo',
  pointsAriaPrefix: 'Puntos de',
  removeTeamTitle: 'Eliminar equipo',

  hostSectionTitle: 'Organizador · Premio y Cartas',
  prizeLabel: 'Premio (decide el organizador):',
  prizePlaceholder: 'Escribe el premio para el equipo o niños...',
  categoryLabel: 'Imágenes / tema:',
  boardSizeLabel: 'Cartas en el tablero:',
  matchPointsLabel: 'Pareja correcta:',
  mismatchPointsLabel: 'Menos por fallo:',
  keepTurnLabel: 'Seguir si acierta',
  peekShortBtn: 'Ver (10s)',
  resetScoresBtn: 'Reiniciar puntos',

  catMixed: 'Mixto (Animales, Figuras y Cosas)',
  catAnimals: 'Animales',
  catCharacters: 'Figuras y Fantasía',
  catThings: 'Cosas y Vehículos',

  size30: '30 cartas (15 parejas · Estándar)',
  size24: '24 cartas (12 parejas)',
  size20: '20 cartas (10 parejas)',
  size16: '16 cartas (8 parejas · Fácil)',

  turnPrefix: 'Turno:',
  roundLabel: 'Ronda',
  pairsLabel: 'Parejas',
  movesLabel: 'Jugadas',

  waitingTitle: '¡El organizador decide cuándo empezar!',
  waitingDescStart: 'Al pulsar Iniciar, todas las cartas se muestran 10 segundos para memorizar dónde están las imágenes.',
  waitingDescSeconds: '10 segundos',
  waitingBtn: 'Iniciar juego (10s)',

  previewTitle: '¡Recuerda dónde están las imágenes!',
  previewCountdownPrefix: 'Se ocultan en',
  secondSingular: 'segundo',
  secondPlural: 'segundos',
  hideEarlyBtn: 'Ocultar ahora',

  prizeBannerPrefix: 'Premio:',
  prizeAudienceNote: '¡Las parejas acertadas siguen visibles para todos!',
  cardReadyLabel: 'Listo',
  cardTapLabel: 'Tocar',
  foundByPrefix: 'Encontrado por',

  tieTitle: '¡Empate – Gran trabajo en equipo!',
  leadsMemorySuffix: '¡va ganando!',
  hostPrizeHeading: 'Premio del organizador',
  newRoundKeepBtn: 'Nueva ronda (mantener puntos)',
  newGameResetBtn: 'Nuevo juego (0 pts)',
  backToBoardBtn: 'Volver al tablero',

  bannerInit: '¡El organizador pulsa «Iniciar juego» para mostrar todas las cartas 10 segundos!',
  bannerPreviewMid: '¡El organizador muestra todas las cartas durante 10 segundos!',
  bannerPreviewStart: '¡Atención! Las cartas se voltean en 10 segundos...',
  bannerActiveStart: '¡empieza! Encuentra dos imágenes iguales para ganar puntos.',
  bannerActiveShort: '¡puede elegir dos imágenes iguales!',
  bannerReset: '¡Nuevo juego listo! Cartas mezcladas. El organizador pulsa «Iniciar juego».',
  bannerNewRound: '¡Nueva ronda lista! Cartas mezcladas. El organizador pulsa «Iniciar juego».',
  bannerMatch: 'encontró',
  bannerMismatch: 'No coinciden',

  defaultTeams: [
    { name: 'Equipo Leones', mascot: '🦁', colorHex: '#f59e0b' },
    { name: 'Equipo Estrellas', mascot: '⭐', colorHex: '#06b6d4' },
    { name: 'Equipo Panda', mascot: '🐼', colorHex: '#10b981' },
    { name: 'Equipo Cohete', mascot: '🚀', colorHex: '#ec4899' },
    { name: 'Equipo Arcoíris', mascot: '🌈', colorHex: '#8b5cf6' },
    { name: 'Equipo Sol', mascot: '☀️', colorHex: '#ef4444' },
  ],
  prizeSuggestions: [
    '🥇 Medalla de oro y diploma al ganador',
    '🍦 Helado para el equipo ganador',
    '🎁 Pequeño premio para todos los niños',
    '⭐ El ganador elige el próximo juego',
  ],
};

const FR_MEMORY: MemoryTexts = {
  title: 'Memory',
  subtitleCards: 'cartes',
  subtitlePairs: 'paires',
  subtitleMode: 'Jeu en équipe avec points + / -',
  playtimeLabel: 'Temps',
  startBtn: 'Démarrer (Voir 10 sec)',
  showingCardsBtn: 'Cartes visibles',
  hideNowBtn: 'Cacher',
  peekBtn: 'Voir 10 sec',
  shuffleBtn: 'Mélanger / Nouvelle manche',
  winnerBtn: 'Gagnant & Prix',
  otherGamesBtn: 'Autres jeux',
  fullscreenBtn: 'Plein écran',
  exitFullscreenBtn: 'Quitter le plein écran',
  closeBtn: 'Fermer',
  soundOn: 'Activer le son',
  soundOff: 'Couper le son',

  scoreboardTitle: 'Scores · Équipes',
  scoreboardHint: 'Ajoutez (+) ou retirez (-) des points directement.',
  addTeamBtn: '+ Équipe',
  turnNow: 'TOUR',
  giveTurnBtn: 'Donner tour',
  pairsUnit: 'paires',
  nextTeamBtn: 'Équipe suivante',
  pointsUnit: 'pts',
  teamAriaPrefix: "Nom de l'équipe",
  pointsAriaPrefix: 'Points pour',
  removeTeamTitle: "Retirer l'équipe",

  hostSectionTitle: 'Organisateur · Prix & Cartes',
  prizeLabel: "Prix (décidé par l'organisateur) :",
  prizePlaceholder: "Entrez le prix pour l'équipe ou les enfants...",
  categoryLabel: 'Images / thème :',
  boardSizeLabel: 'Nombre de cartes :',
  matchPointsLabel: 'Bonne paire :',
  mismatchPointsLabel: 'Moins si erreur :',
  keepTurnLabel: 'Rejouer si paire trouvée',
  peekShortBtn: 'Voir (10s)',
  resetScoresBtn: 'Réinitialiser scores',

  catMixed: 'Mixte (Animaux, Personnages & Objets)',
  catAnimals: 'Animaux',
  catCharacters: 'Personnages & Magie',
  catThings: 'Objets & Véhicules',

  size30: '30 cartes (15 paires · Standard)',
  size24: '24 cartes (12 paires)',
  size20: '20 cartes (10 paires)',
  size16: '16 cartes (8 paires · Facile)',

  turnPrefix: 'Tour :',
  roundLabel: 'Manche',
  pairsLabel: 'Paires',
  movesLabel: 'Coups',

  waitingTitle: "L'organisateur lance la partie !",
  waitingDescStart: 'Au lancement, toutes les cartes apparaissent 10 secondes pour mémoriser les images.',
  waitingDescSeconds: '10 secondes',
  waitingBtn: 'Démarrer (10s)',

  previewTitle: 'Mémorisez les emplacements !',
  previewCountdownPrefix: 'Les cartes se retournent dans',
  secondSingular: 'seconde',
  secondPlural: 'secondes',
  hideEarlyBtn: 'Cacher maintenant',

  prizeBannerPrefix: 'Prix :',
  prizeAudienceNote: 'Les paires trouvées restent visibles !',
  cardReadyLabel: 'Prêt',
  cardTapLabel: 'Toucher',
  foundByPrefix: 'Trouvé par',

  tieTitle: "Égalité – Bravo l'équipe !",
  leadsMemorySuffix: 'mène la partie !',
  hostPrizeHeading: "Prix de l'organisateur",
  newRoundKeepBtn: 'Nouvelle manche (garder points)',
  newGameResetBtn: 'Nouvelle partie (0 pts)',
  backToBoardBtn: 'Retour au plateau',

  bannerInit: "L'organisateur clique « Démarrer » pour révéler les cartes 10 secondes !",
  bannerPreviewMid: "L'organisateur montre toutes les cartes pendant 10 secondes !",
  bannerPreviewStart: 'Regardez bien ! Les cartes se retournent dans 10 secondes...',
  bannerActiveStart: 'commence ! Trouvez deux images identiques.',
  bannerActiveShort: 'peut retourner deux cartes !',
  bannerReset: "Nouvelle partie prête ! Cartes mélangées. L'organisateur clique « Démarrer ».",
  bannerNewRound: "Nouvelle manche prête ! Cartes mélangées. L'organisateur clique « Démarrer ».",
  bannerMatch: 'a trouvé',
  bannerMismatch: 'Pas identiques',

  defaultTeams: [
    { name: 'Équipe Lions', mascot: '🦁', colorHex: '#f59e0b' },
    { name: 'Équipe Étoiles', mascot: '⭐', colorHex: '#06b6d4' },
    { name: 'Équipe Panda', mascot: '🐼', colorHex: '#10b981' },
    { name: 'Équipe Fusée', mascot: '🚀', colorHex: '#ec4899' },
    { name: 'Équipe Arc-en-ciel', mascot: '🌈', colorHex: '#8b5cf6' },
    { name: 'Équipe Soleil', mascot: '☀️', colorHex: '#ef4444' },
  ],
  prizeSuggestions: [
    '🥇 Médaille d’or & diplôme',
    '🍦 Glace pour l’équipe gagnante',
    '🎁 Petit cadeau pour tous les enfants',
    '⭐ L’équipe gagnante choisit le prochain jeu',
  ],
};

const TI_MEMORY: MemoryTexts = {
  title: 'Memory (ዝኽሪ)',
  subtitleCards: 'ካርድታት',
  subtitlePairs: 'ጽምዲ',
  subtitleMode: 'ናይ ጋንታ ጸወታ (+ / - ነጥቢ)',
  playtimeLabel: 'ግዜ ጸወታ',
  startBtn: 'ጸወታ ጀምር (10 ካልኢት ርኣዩ)',
  showingCardsBtn: 'ካርድታት ይርኣዩ ኣለዉ',
  hideNowBtn: 'ሕጂ ሕባእ',
  peekBtn: '10 ካልኢት ኣርኢ',
  shuffleBtn: 'ካርድታት ሓውስ / ሓድሽ ዙር',
  winnerBtn: 'ሰዓሪ & ሽልማት ኣርኢ',
  otherGamesBtn: 'ካልኦት ጸወታታት',
  fullscreenBtn: 'ምሉእ ስክሪን',
  exitFullscreenBtn: 'ምሉእ ስክሪን ዕጾ',
  closeBtn: 'ዕጾ',
  soundOn: 'ድምጺ ክፈት',
  soundOff: 'ድምጺ ዕጾ',

  scoreboardTitle: 'ነጥቢ ጋንታታት',
  scoreboardHint: 'ነጥቢ (+) ወይ (-) ወስኹ፣ ወይ ብቐጥታ ጸሓፉ።',
  addTeamBtn: '+ ጋንታ',
  turnNow: 'ተራ ሕጂ',
  giveTurnBtn: 'ተራ ሃብ',
  pairsUnit: 'ጽምዲ',
  nextTeamBtn: 'ናብ ዝቕጽል ጋንታ',
  pointsUnit: 'ነ',
  teamAriaPrefix: 'ስም ጋንታ',
  pointsAriaPrefix: 'ነጥቢ ናይ',
  removeTeamTitle: 'ጋንታ ኣውጽእ',

  hostSectionTitle: 'ኣዳላዊ · ሽልማት & ካርድታት',
  prizeLabel: 'ሽልማት (ኣዳላዊ ይውስን):',
  prizePlaceholder: 'ሽልማት ንጋንታ ወይ ንቆልዑ ጸሓፍ...',
  categoryLabel: 'ስእልታት / ኣርእስቲ:',
  boardSizeLabel: 'ብዝሒ ካርድታት:',
  matchPointsLabel: 'ቅኑዕ ጽምዲ:',
  mismatchPointsLabel: 'ጌጋ እንተኾይኑ:',
  keepTurnLabel: 'ምስ ረኸብካ ተራ ቀጽል',
  peekShortBtn: 'ኣርኢ (10ሰ)',
  resetScoresBtn: 'ነጥቢ ኣጽርይ',

  catMixed: 'ሕውስዋስ (እንስሳታት፣ ቅርጽታት & ኣቕሑ)',
  catAnimals: 'እንስሳታት',
  catCharacters: 'ቅርጽታት & ዛንታ',
  catThings: 'ኣቕሑ & መካይን',

  size30: '30 ካርድታት (15 ጽምዲ)',
  size24: '24 ካርድታት (12 ጽምዲ)',
  size20: '20 ካርድታት (10 ጽምዲ)',
  size16: '16 ካርድታት (8 ጽምዲ · ቀሊል)',

  turnPrefix: 'ተራ:',
  roundLabel: 'ዙር',
  pairsLabel: 'ጽምዲ',
  movesLabel: 'ስጉምቲ',

  waitingTitle: 'ኣዳላዊ መዓስ ከም ዝጅምር ይውስን!',
  waitingDescStart: 'ጸወታ ምስ ተጀመረ ኩሎም ካርድታት ን10 ካልኢት ይኽፈቱ እሞ ቆልዑ ኣበይ ከም ዘለዉ ይዝክሩ።',
  waitingDescSeconds: '10 ካልኢት',
  waitingBtn: 'ጸወታ ጀምር (10 ካልኢት)',

  previewTitle: 'ስእልታት ኣበይ ከም ዘለዉ ዘክሩ!',
  previewCountdownPrefix: 'ካርድታት ድሕሪ ክንደይ ይሕብኡ:',
  secondSingular: 'ካልኢት',
  secondPlural: 'ካልኢታት',
  hideEarlyBtn: 'ሕጂ ሕባእ',

  prizeBannerPrefix: 'ሽልማት:',
  prizeAudienceNote: 'ዝተረኽቡ ጽምድታት ንኹሉ ይርኣዩ!',
  cardReadyLabel: 'ድሉው',
  cardTapLabel: 'ጠውቕ',
  foundByPrefix: 'ዝረኸቦ',

  tieTitle: 'ማዕረ – ብሉጽ ናይ ጋንታ ስራሕ!',
  leadsMemorySuffix: 'ይመርሕ ኣሎ!',
  hostPrizeHeading: 'ሽልማት ኣዳላዊ',
  newRoundKeepBtn: 'ሓድሽ ዙር (ነጥቢ ዓቅብ)',
  newGameResetBtn: 'ሓድሽ ጸወታ (0 ነጥቢ)',
  backToBoardBtn: 'ናብ ጸወታ ተመለስ',

  bannerInit: 'ኣዳላዊ «ጸወታ ጀምር» ምስ ጠወቐ ካርድታት ን10 ካልኢት ይርኣዩ!',
  bannerPreviewMid: 'ኣዳላዊ ኩሎም ካርድታት ን10 ካልኢት የርኢ ኣሎ!',
  bannerPreviewStart: 'ብጥንቃቐ ርኣዩ! ድሕሪ 10 ካልኢት ይሕብኡ...',
  bannerActiveStart: 'ይጅምር! ክልተ ተመሳሰልቲ ስእልታት ርኸቡ።',
  bannerActiveShort: 'ክልተ ተመሳሰልቲ ስእልታት ክመርጽ ይኽእል!',
  bannerReset: 'ሓድሽ ጸወታ ድሉው! ካርድታት ተሓዊሶም።',
  bannerNewRound: 'ሓድሽ ዙር ድሉው! ካርድታት ተሓዊሶም።',
  bannerMatch: 'ረኺቡ',
  bannerMismatch: 'ኣይተመሳሰለን',

  defaultTeams: [
    { name: 'ጋንታ ኣናብስ', mascot: '🦁', colorHex: '#f59e0b' },
    { name: 'ጋንታ ከዋኽብቲ', mascot: '⭐', colorHex: '#06b6d4' },
    { name: 'ጋንታ ፓንዳ', mascot: '🐼', colorHex: '#10b981' },
    { name: 'ጋንታ ሮኬት', mascot: '🚀', colorHex: '#ec4899' },
    { name: 'ጋንታ ቀስተ ደመና', mascot: '🌈', colorHex: '#8b5cf6' },
    { name: 'ጋንታ ጸሓይ', mascot: '☀️', colorHex: '#ef4444' },
  ],
  prizeSuggestions: [
    '🥇 ወርቂ መዳልያን ምስክር ወረቐትን',
    '🍦 ጀላቶ ንዝሰዓረት ጋንታ',
    '🎁 ንኹሎም ቆልዑ ንእሽቶ ህያብ',
    '⭐ ዝሰዓረት ጋንታ ዝቕጽል ጸወታ ትመርጽ',
  ],
};

const AR_MEMORY: MemoryTexts = {
  title: 'لعبة الذاكرة',
  subtitleCards: 'بطاقة',
  subtitlePairs: 'أزواج',
  subtitleMode: 'لعب جماعي مع نقاط +/-',
  playtimeLabel: 'وقت اللعب',
  startBtn: 'بدء اللعبة (عرض 10 ثوانٍ)',
  showingCardsBtn: 'عرض البطاقات',
  hideNowBtn: 'إخفاء الآن',
  peekBtn: 'عرض 10 ثوانٍ',
  shuffleBtn: 'خلط البطاقات / جولة جديدة',
  winnerBtn: 'تتويج الفائز والجائزة',
  otherGamesBtn: 'ألعاب أخرى',
  fullscreenBtn: 'ملء الشاشة',
  exitFullscreenBtn: 'إنهاء ملء الشاشة',
  closeBtn: 'إغلاق',
  soundOn: 'تشغيل الصوت',
  soundOff: 'كتم الصوت',

  scoreboardTitle: 'لوحة النقاط · الفرق',
  scoreboardHint: 'أضف (+) أو اطرح (-) نقاطًا مباشرة.',
  addTeamBtn: '+ فريق',
  turnNow: 'الدور الآن',
  giveTurnBtn: 'منح الدور',
  pairsUnit: 'أزواج',
  nextTeamBtn: 'الفريق التالي',
  pointsUnit: 'ن',
  teamAriaPrefix: 'اسم الفريق',
  pointsAriaPrefix: 'نقاط',
  removeTeamTitle: 'إزالة الفريق',

  hostSectionTitle: 'المنظم · الجائزة وإعداد البطاقات',
  prizeLabel: 'الجائزة (يحددها المنظم):',
  prizePlaceholder: 'أدخل الجائزة للفريق أو الأطفال...',
  categoryLabel: 'الصور / الموضوع:',
  boardSizeLabel: 'عدد البطاقات:',
  matchPointsLabel: 'تطابق صحيح:',
  mismatchPointsLabel: 'خصم عند الخطأ:',
  keepTurnLabel: 'الاحتفاظ بالدور عند التطابق',
  peekShortBtn: 'عرض (10ث)',
  resetScoresBtn: 'تصفير النقاط',

  catMixed: 'متنوع (حيوانات، شخصيات وأشياء)',
  catAnimals: 'حيوانات',
  catCharacters: 'شخصيات وخيال',
  catThings: 'أشياء ومركبات',

  size30: '30 بطاقة (15 زوجًا · قياسي)',
  size24: '24 بطاقة (12 زوجًا)',
  size20: '20 بطاقة (10 أزواج)',
  size16: '16 بطاقة (8 أزواج · سهل)',

  turnPrefix: 'الدور:',
  roundLabel: 'الجولة',
  pairsLabel: 'الأزواج',
  movesLabel: 'الحركات',

  waitingTitle: 'المنظم يحدد متى تبدأ اللعبة!',
  waitingDescStart: 'عند الضغط على بدء اللعبة، تظهر جميع البطاقات مكشوفة لمدة 10 ثوانٍ لحفظ أماكن الصور.',
  waitingDescSeconds: '10 ثوانٍ',
  waitingBtn: 'بدء اللعبة (عرض 10 ثوانٍ)',

  previewTitle: 'تذكر أماكن الصور!',
  previewCountdownPrefix: 'تُقلب البطاقات بعد',
  secondSingular: 'ثانية',
  secondPlural: 'ثوانٍ',
  hideEarlyBtn: 'إخفاء الآن',

  prizeBannerPrefix: 'الجائزة:',
  prizeAudienceNote: 'الأزواج المطابقة تبقى ظاهرة للجميع!',
  cardReadyLabel: 'جاهز',
  cardTapLabel: 'اضغط',
  foundByPrefix: 'وجده',

  tieTitle: 'تعادل – عمل جماعي رائع!',
  leadsMemorySuffix: 'يتصدر اللعبة!',
  hostPrizeHeading: 'جائزة المنظم',
  newRoundKeepBtn: 'جولة جديدة (مع حفظ النقاط)',
  newGameResetBtn: 'لعبة جديدة (0 نقاط)',
  backToBoardBtn: 'العودة للوحة',

  bannerInit: 'يضغط المنظم «بدء اللعبة» لكشف البطاقات 10 ثوانٍ!',
  bannerPreviewMid: 'يعرض المنظم جميع البطاقات لمدة 10 ثوانٍ!',
  bannerPreviewStart: 'راقب جيدًا! تُقلب البطاقات بعد 10 ثوانٍ...',
  bannerActiveStart: 'يبدأ! طابق صورتين متماثلتين لكسب النقاط.',
  bannerActiveShort: 'يمكنه اختيار صورتين متطابقتين!',
  bannerReset: 'لعبة جديدة جاهزة! تم خلط البطاقات.',
  bannerNewRound: 'جولة جديدة جاهزة! تم خلط البطاقات.',
  bannerMatch: 'طابق',
  bannerMismatch: 'غير متطابقين',

  defaultTeams: [
    { name: 'فريق الأسود', mascot: '🦁', colorHex: '#f59e0b' },
    { name: 'فريق النجوم', mascot: '⭐', colorHex: '#06b6d4' },
    { name: 'فريق الباندا', mascot: '🐼', colorHex: '#10b981' },
    { name: 'فريق الصاروخ', mascot: '🚀', colorHex: '#ec4899' },
    { name: 'فريق قوس قزح', mascot: '🌈', colorHex: '#8b5cf6' },
    { name: 'فريق الشمس', mascot: '☀️', colorHex: '#ef4444' },
  ],
  prizeSuggestions: [
    '🥇 ميدالية ذهبية وشهادة للفريق الفائز',
    '🍦 مثلجات للفريق الفائز',
    '🎁 هدية صغيرة لجميع الأطفال',
    '⭐ الفريق الفائز يختار النشاط التالي',
  ],
};

const MEMORY_TEXTS_MAP: Record<SupportedLanguage, MemoryTexts> = {
  nb: NB_MEMORY,
  en: EN_MEMORY,
  ti: TI_MEMORY,
  sv: SV_MEMORY,
  de: DE_MEMORY,
  es: ES_MEMORY,
  fr: FR_MEMORY,
  ar: AR_MEMORY,
};

export function getMemoryTexts(lang: SupportedLanguage): MemoryTexts {
  return MEMORY_TEXTS_MAP[lang] || NB_MEMORY;
}

const CARD_LABELS: Record<string, Partial<Record<SupportedLanguage, string>>> = {
  lion: { nb: 'Løve', en: 'Lion', sv: 'Lejon', de: 'Löwe', es: 'León', fr: 'Lion', ti: 'ኣንበሳ', ar: 'أسد' },
  elephant: { nb: 'Elefant', en: 'Elephant', sv: 'Elefant', de: 'Elefant', es: 'Elefante', fr: 'Éléphant', ti: 'ሓርማዝ', ar: 'فيل' },
  panda: { nb: 'Panda', en: 'Panda', sv: 'Panda', de: 'Panda', es: 'Panda', fr: 'Panda', ti: 'ፓንዳ', ar: 'باندا' },
  fox: { nb: 'Rev', en: 'Fox', sv: 'Räv', de: 'Fuchs', es: 'Zorro', fr: 'Renard', ti: 'ወኻርያ', ar: 'ثعلب' },
  penguin: { nb: 'Pingvin', en: 'Penguin', sv: 'Pingvin', de: 'Pinguin', es: 'Pingüino', fr: 'Pingouin', ti: 'ፒንግዊን', ar: 'بطريق' },
  rabbit: { nb: 'Kanin', en: 'Rabbit', sv: 'Kanin', de: 'Hase', es: 'Conejo', fr: 'Lapin', ti: 'ማንቲለ', ar: 'أرنب' },
  frog: { nb: 'Frosk', en: 'Frog', sv: 'Groda', de: 'Frosch', es: 'Rana', fr: 'Grenouille', ti: 'ቁርዖብ', ar: 'ضفدع' },
  owl: { nb: 'Ugle', en: 'Owl', sv: 'Uggla', de: 'Eule', es: 'Búho', fr: 'Hibou', ti: 'ጉጉ', ar: 'بومة' },
  cat: { nb: 'Katt', en: 'Cat', sv: 'Katt', de: 'Katze', es: 'Gato', fr: 'Chat', ti: 'ድሙ', ar: 'قطة' },
  dog: { nb: 'Hund', en: 'Dog', sv: 'Hund', de: 'Hund', es: 'Perro', fr: 'Chien', ti: 'ከልቢ', ar: 'كلب' },
  turtle: { nb: 'Skilpadde', en: 'Turtle', sv: 'Sköldpadda', de: 'Schildkröte', es: 'Tortuga', fr: 'Tortue', ti: 'ጎብየ', ar: 'سلحفاة' },
  butterfly: { nb: 'Sommerfugl', en: 'Butterfly', sv: 'Fjäril', de: 'Schmetterling', es: 'Mariposa', fr: 'Papillon', ti: 'ጽምብላሊዕ', ar: 'فراشة' },
  whale: { nb: 'Hval', en: 'Whale', sv: 'Val', de: 'Wal', es: 'Ballena', fr: 'Baleine', ti: 'ዓሳ ነባሪ', ar: 'حوت' },
  monkey: { nb: 'Apekatt', en: 'Monkey', sv: 'Apa', de: 'Affe', es: 'Mono', fr: 'Singe', ti: 'ህበይ', ar: 'قرد' },
  ladybug: { nb: 'Marihøne', en: 'Ladybug', sv: 'Nyckelpiga', de: 'Marienkäfer', es: 'Mariquita', fr: 'Coccinelle', ti: 'ሓሰኻ', ar: 'دعسوقة' },
  bee: { nb: 'Bie', en: 'Bee', sv: 'Bi', de: 'Biene', es: 'Abeja', fr: 'Abeille', ti: 'ንህቢ', ar: 'نحلة' },
  unicorn: { nb: 'Enhjørning', en: 'Unicorn', sv: 'Enhörning', de: 'Einhorn', es: 'Unicornio', fr: 'Licorne', ti: 'ዩኒኮርን', ar: 'وحيد القرن' },
  dino: { nb: 'Dinosaur', en: 'Dinosaur', sv: 'Dinosaurie', de: 'Dinosaurier', es: 'Dinosaurio', fr: 'Dinosaure', ti: 'ዳይኖሶር', ar: 'ديناصور' },
  robot: { nb: 'Robot', en: 'Robot', sv: 'Robot', de: 'Roboter', es: 'Robot', fr: 'Robot', ti: 'ሮቦት', ar: 'روبوت' },
  dragon: { nb: 'Drage', en: 'Dragon', sv: 'Drake', de: 'Drache', es: 'Dragón', fr: 'Dragon', ti: 'ድራጎን', ar: 'تنين' },
  crown: { nb: 'Kongekrone', en: 'Crown', sv: 'Krona', de: 'Krone', es: 'Corona', fr: 'Couronne', ti: 'ዘውዲ', ar: 'تاج' },
  rainbow: { nb: 'Regnbue', en: 'Rainbow', sv: 'Regnbåge', de: 'Regenbogen', es: 'Arcoíris', fr: 'Arc-en-ciel', ti: 'ቀስተ ደመና', ar: 'قوس قزح' },
  alien: { nb: 'Romvesen', en: 'Alien', sv: 'Utomjording', de: 'Alien', es: 'Marciano', fr: 'Alien', ti: 'ኤልየን', ar: 'فضائي' },
  snowman: { nb: 'Snømann', en: 'Snowman', sv: 'Snögubbe', de: 'Schneemann', es: 'Muñeco', fr: 'Bonhomme', ti: 'ሰብ በረድ', ar: 'رجل الثلج' },
  trophy: { nb: 'Gullpokal', en: 'Trophy', sv: 'Pokal', de: 'Pokal', es: 'Trofeo', fr: 'Trophée', ti: 'ዋንጫ', ar: 'كأس' },
  star: { nb: 'Stjerne', en: 'Star', sv: 'Stjärna', de: 'Stern', es: 'Estrella', fr: 'Étoile', ti: 'ኮኾብ', ar: 'نجمة' },
  heart: { nb: 'Hjerte', en: 'Heart', sv: 'Hjärta', de: 'Herz', es: 'Corazón', fr: 'Cœur', ti: 'ልቢ', ar: 'قلب' },
  teddy: { nb: 'Bamse', en: 'Teddy', sv: 'Nalle', de: 'Teddy', es: 'Osito', fr: 'Nounours', ti: 'ባምሰ', ar: 'دبدوب' },
  mermaid: { nb: 'Havfrue', en: 'Mermaid', sv: 'Sjöjungfru', de: 'Meerjungfrau', es: 'Sirena', fr: 'Sirène', ti: 'ጓል ባሕሪ', ar: 'حورية' },
  fairy: { nb: 'Alv', en: 'Fairy', sv: 'Älva', de: 'Fee', es: 'Hada', fr: 'Fée', ti: 'መልኣኽ', ar: 'جنية' },
  pirate: { nb: 'Sjørøver', en: 'Pirate', sv: 'Pirat', de: 'Pirat', es: 'Pirata', fr: 'Pirate', ti: 'ፓይሬት', ar: 'قرصان' },
  magic: { nb: 'Tryllehatt', en: 'Magic Hat', sv: 'Trollhatt', de: 'Zauberhut', es: 'Sombrero', fr: 'Chapeau', ti: 'ቆቢዕ', ar: 'قبعة سحرية' },
  firetruck: { nb: 'Brannbil', en: 'Fire Truck', sv: 'Brandbil', de: 'Feuerwehr', es: 'Bomberos', fr: 'Pompier', ti: 'መኪና ሓዊ', ar: 'إطفاء' },
  rocket: { nb: 'Rakett', en: 'Rocket', sv: 'Raket', de: 'Rakete', es: 'Cohete', fr: 'Fusée', ti: 'ሮኬት', ar: 'صاروخ' },
  sailboat: { nb: 'Seilbåt', en: 'Sailboat', sv: 'Segelbåt', de: 'Segelboot', es: 'Velero', fr: 'Voilier', ti: 'ጃልባ', ar: 'قارب' },
  bicycle: { nb: 'Sykkel', en: 'Bicycle', sv: 'Cykel', de: 'Fahrrad', es: 'Bicicleta', fr: 'Vélo', ti: 'ብሽክለታ', ar: 'دراجة' },
  soccer: { nb: 'Fotball', en: 'Soccer', sv: 'Fotboll', de: 'Fußball', es: 'Fútbol', fr: 'Football', ti: 'ኩዕሶ እግሪ', ar: 'كرة قدم' },
  guitar: { nb: 'Gitar', en: 'Guitar', sv: 'Gitarr', de: 'Gitarre', es: 'Guitarra', fr: 'Guitare', ti: 'ጊታር', ar: 'غيتار' },
  sun: { nb: 'Sol', en: 'Sun', sv: 'Sol', de: 'Sonne', es: 'Sol', fr: 'Soleil', ti: 'ጸሓይ', ar: 'شمس' },
  icecream: { nb: 'Iskrem', en: 'Ice Cream', sv: 'Glass', de: 'Eis', es: 'Helado', fr: 'Glace', ti: 'ጀላቶ', ar: 'آيس كريم' },
  apple: { nb: 'Eple', en: 'Apple', sv: 'Äpple', de: 'Apfel', es: 'Manzana', fr: 'Pomme', ti: 'ቱፋሕ', ar: 'تفاحة' },
  cake: { nb: 'Kake', en: 'Cake', sv: 'Tårta', de: 'Kuchen', es: 'Pastel', fr: 'Gâteau', ti: 'ኬክ', ar: 'كعكة' },
  umbrella: { nb: 'Paraply', en: 'Umbrella', sv: 'Paraply', de: 'Schirm', es: 'Paraguas', fr: 'Parapluie', ti: 'ጽላል', ar: 'مظلة' },
  balloon: { nb: 'Ballong', en: 'Balloon', sv: 'Ballong', de: 'Ballon', es: 'Globo', fr: 'Ballon', ti: 'ፍሕኛ', ar: 'بالون' },
  train: { nb: 'Tog', en: 'Train', sv: 'Tåg', de: 'Zug', es: 'Tren', fr: 'Train', ti: 'ባቡር', ar: 'قطار' },
  plane: { nb: 'Fly', en: 'Plane', sv: 'Flygplan', de: 'Flugzeug', es: 'Avión', fr: 'Avion', ti: 'ነፋሪት', ar: 'طائرة' },
  watermelon: { nb: 'Vannmelon', en: 'Watermelon', sv: 'Vattenmelon', de: 'Melone', es: 'Sandía', fr: 'Pastèque', ti: 'ብርቱኳን', ar: 'بطيخ' },
  gift: { nb: 'Gavepakke', en: 'Gift', sv: 'Present', de: 'Geschenk', es: 'Regalo', fr: 'Cadeau', ti: 'ህያብ', ar: 'هدية' },
};

export function getMemoryCardLabel(
  itemId: string,
  fallbackNb: string,
  lang: SupportedLanguage
): string {
  const entry = CARD_LABELS[itemId];
  if (!entry) return fallbackNb;
  return entry[lang] || entry.en || entry.nb || fallbackNb;
}
