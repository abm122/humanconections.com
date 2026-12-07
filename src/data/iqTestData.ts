/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type IqDomain =
  | 'matrices'
  | 'quantitative'
  | 'logic'
  | 'spatial'
  | 'analysis';

export type IqDifficulty = 'middels' | 'krevende' | 'meget_krevende' | 'ekspert';

export interface IqGlyphCell {
  kind: 'composite' | 'xor_segments' | 'clock_rings' | 'quad_grid';
  // For 'composite'
  outerShape?: 'circle' | 'triangle' | 'square' | 'diamond' | 'hexagon';
  outerStyle?: 'solid' | 'dashed' | 'filled_soft';
  innerShape?: 'none' | 'dot' | 'cross' | 'triangle' | 'square' | 'ring';
  arrowDeg?: number;
  dotsCount?: number; // 0..6
  // For 'xor_segments' (indices 0..7: 0=top, 1=right, 2=bottom, 3=left, 4=vertMid, 5=horizMid, 6=diagNWSE, 7=diagNESW)
  segments?: number[];
  // For 'clock_rings'
  handDeg?: number;
  ringsCount?: number; // 1..3
  // For 'quad_grid' (TL=0, TR=1, BR=2, BL=3 in clockwise mapping, stored as [TL, TR, BR, BL], values: 0=empty, 1=cyan, 2=amber, 3=violet overlap)
  quads?: [number, number, number, number];
}

export interface IqSpatialCubeOption {
  label: string;
  top: 'circle' | 'cross' | 'filled' | 'triangle' | 'diag' | 'diamond';
  front: 'circle' | 'cross' | 'filled' | 'triangle' | 'diag' | 'diamond';
  right: 'circle' | 'cross' | 'filled' | 'triangle' | 'diag' | 'diamond';
}

export interface IqSpatialShapeOption {
  label: string;
  rotationDeg: number;
  mirrored?: boolean;
  dotCorner?: 'default' | 'swapped';
}

export interface IqQuestion {
  id: string;
  order: number;
  domain: IqDomain;
  domainLabel: string;
  difficulty: IqDifficulty;
  difficultyLabel: string;
  weight: number;
  title: string;
  prompt: string;
  hintNote: string;
  type: 'matrix_visual' | 'spatial_cube' | 'spatial_rotation' | 'text_choice';
  // Visual Matrix 3x3 (8 cells + missing [2][2]) + 6 visual options A-F
  matrixCells?: IqGlyphCell[]; // length 8 (row-major: 0..7)
  matrixOptions?: IqGlyphCell[]; // length 6 (A..F)
  // Spatial Cube Net
  cubeOptions?: IqSpatialCubeOption[]; // length 4
  // Spatial Rotation
  rotationOptions?: IqSpatialShapeOption[]; // length 4
  // Text choices
  textOptions?: string[];
  correctIndex: number;
  explanation: string;
}

export const IQ_DOMAIN_META: Record<IqDomain, { label: string; shortLabel: string; accent: string }> = {
  matrices: { label: 'Visuelle Matriser', shortLabel: 'Matriser', accent: 'text-sky-300' },
  quantitative: { label: 'Tallrekker & Matriser', shortLabel: 'Tall & Algebra', accent: 'text-amber-300' },
  logic: { label: 'Deduktiv Logikk', shortLabel: 'Logikk', accent: 'text-emerald-300' },
  spatial: { label: 'Romlig Forståelse', shortLabel: 'Romlig 3D', accent: 'text-violet-300' },
  analysis: { label: 'Krypto & Analyse', shortLabel: 'Analyse', accent: 'text-rose-300' },
};

export const IQ_QUESTIONS: IqQuestion[] = [
  // 1. MATRIX 1 (Middels) - 3 simultaneous rules
  {
    id: 'iq-m1',
    order: 1,
    domain: 'matrices',
    domainLabel: 'Visuelle Matriser',
    difficulty: 'middels',
    difficultyLabel: 'Middels',
    weight: 1.0,
    title: 'Trelags mønstersyklus',
    prompt:
      'Finn figuren (A–F) som passer i den niende ruten. Følg både ytre form, pilens rotasjon og antall prikker langs rader og kolonner.',
    hintNote:
      'Bryt ned én egenskap om gangen: (1) Se på hvilke tre ytre former som går igjen i hver rad og kolonne, (2) følg hvor mange grader pilen dreier med klokka fra rute til rute, og (3) se hvilket prikktall som alltid hører sammen med hver form.',
    type: 'matrix_visual',
    matrixCells: [
      { kind: 'composite', outerShape: 'circle', outerStyle: 'solid', arrowDeg: 0, dotsCount: 1 },
      { kind: 'composite', outerShape: 'triangle', outerStyle: 'solid', arrowDeg: 90, dotsCount: 2 },
      { kind: 'composite', outerShape: 'square', outerStyle: 'solid', arrowDeg: 180, dotsCount: 3 },
      { kind: 'composite', outerShape: 'triangle', outerStyle: 'solid', arrowDeg: 90, dotsCount: 2 },
      { kind: 'composite', outerShape: 'square', outerStyle: 'solid', arrowDeg: 180, dotsCount: 3 },
      { kind: 'composite', outerShape: 'circle', outerStyle: 'solid', arrowDeg: 270, dotsCount: 1 },
      { kind: 'composite', outerShape: 'square', outerStyle: 'solid', arrowDeg: 180, dotsCount: 3 },
      { kind: 'composite', outerShape: 'circle', outerStyle: 'solid', arrowDeg: 270, dotsCount: 1 },
    ],
    matrixOptions: [
      { kind: 'composite', outerShape: 'triangle', outerStyle: 'solid', arrowDeg: 0, dotsCount: 1 },
      { kind: 'composite', outerShape: 'triangle', outerStyle: 'solid', arrowDeg: 0, dotsCount: 2 },
      { kind: 'composite', outerShape: 'triangle', outerStyle: 'solid', arrowDeg: 90, dotsCount: 2 },
      { kind: 'composite', outerShape: 'square', outerStyle: 'solid', arrowDeg: 0, dotsCount: 2 },
      { kind: 'composite', outerShape: 'circle', outerStyle: 'solid', arrowDeg: 0, dotsCount: 2 },
      { kind: 'composite', outerShape: 'triangle', outerStyle: 'solid', arrowDeg: 180, dotsCount: 2 },
    ],
    correctIndex: 1,
    explanation:
      'Tre regler virker samtidig: (1) Ytre form danner et latinsk kvadrat (sirkel, trekant, kvadrat i hver rad og kolonne) -> mangler trekant. (2) Pilen roterer +90° med klokka per steg (180° -> 270° -> 0° opp). (3) Prikktallet sykler 1 -> 2 -> 3 -> 1 -> 2 -> mangler 2 prikker. Riktig figur er B.',
  },

  // 2. QUANTITATIVE 1 - Differanser x3 / 3a-4
  {
    id: 'iq-q1',
    order: 2,
    domain: 'quantitative',
    domainLabel: 'Tallrekker & Matriser',
    difficulty: 'krevende',
    difficultyLabel: 'Krevende',
    weight: 1.5,
    title: 'Eksponentiell differanserekke',
    prompt: 'Hvilket tall skal stå i stedet for spørsmålstegnet?\n\n3,  5,  11,  29,  83,  ?',
    hintNote:
      'Regn ut forskjellen (differansen) mellom hvert nabopar: 5−3, 11−5, 29−11 og 83−29. Ser du det faste multiplikasjonsmønsteret mellom disse differansene?',
    type: 'text_choice',
    textOptions: ['167', '219', '245', '249'],
    correctIndex: 2,
    explanation:
      'Se på forskjellen mellom nabotallene: +2, +6, +18, +54. Hver differanse blir tredoblet (×3). Neste differanse er 54 × 3 = 162. Dermed blir svaret 83 + 162 = 245. (Eller formelen a(n) = 3·a(n−1) − 4: 3×83 − 4 = 245.)',
  },

  // 3. LOGIC 1 - 4 Scientists Logic Grid
  {
    id: 'iq-l1',
    order: 3,
    domain: 'logic',
    domainLabel: 'Deduktiv Logikk',
    difficulty: 'krevende',
    difficultyLabel: 'Krevende',
    weight: 1.5,
    title: 'Forskerne på gangen',
    prompt:
      'Fire forskere — Astrid, Brage, Celine og Daniel — har hvert sitt rom nummerert 1, 2, 3 og 4 fra venstre mot høyre, og jobber med hvert sitt fag (Biologi, Kjemi, Matematikk, Kvantefysikk).\n\n1. Celine sitter i rom 1.\n2. Daniel sitter ikke i rom 4, og han jobber med Biologi.\n3. Den som jobber med Kjemi sitter rett til høyre for Daniel.\n4. Brage sitter i rom 4, og jobber ikke med Kjemi.\n5. Den som jobber med Kvantefysikk sitter i et partallsrom.\n\nHvem sitter i rom 3, og hvilket fag jobber personen med?',
    hintNote:
      'Start med de låste rommene (rom 1 = Celine, rom 4 = Brage), slik at bare rom 2 og 3 står igjen til Daniel og Astrid. Test deretter hva hint 3 og 4 betyr hvis Daniel prøver å sitte i rom 3.',
    type: 'text_choice',
    textOptions: [
      'Daniel · Biologi',
      'Astrid · Kjemi',
      'Astrid · Matematikk',
      'Brage · Kvantefysikk',
    ],
    correctIndex: 1,
    explanation:
      'Celine har rom 1 og Brage har rom 4. Dermed må Daniel og Astrid dele rom 2 og 3. Hvis Daniel satt i rom 3, måtte Brage i rom 4 hatt Kjemi (hint 3), som bryter med hint 4! Altså må Daniel sitte i rom 2 (Biologi) og Astrid i rom 3 (Kjemi). Til slutt må Kvantefysikk være i et partallsrom (2 er opptatt av Biologi -> rom 4 Brage), og Celine får Matematikk. Svar: Astrid · Kjemi.',
  },

  // 4. MATRIX 2 (Krevende) - Visual XOR
  {
    id: 'iq-m2',
    order: 4,
    domain: 'matrices',
    domainLabel: 'Visuelle Matriser',
    difficulty: 'krevende',
    difficultyLabel: 'Krevende',
    weight: 1.5,
    title: 'Visuell XOR-kombinasjon',
    prompt:
      'I hver rad og kolonne kombineres de to første rutene til den tredje etter en streng overleggsregel. Hvilken rute (A–F) fullfører rutenettet?',
    hintNote:
      'Legg rute 1 og rute 2 i samme rad oppå hverandre: streker som finnes i BEGGE rutene forsvinner, mens streker som bare finnes i ÉN av dem blir stående.',
    type: 'matrix_visual',
    matrixCells: [
      { kind: 'xor_segments', segments: [0, 4, 6] },
      { kind: 'xor_segments', segments: [1, 4, 7] },
      { kind: 'xor_segments', segments: [0, 1, 6, 7] },
      { kind: 'xor_segments', segments: [2, 5, 6] },
      { kind: 'xor_segments', segments: [1, 5, 7] },
      { kind: 'xor_segments', segments: [1, 2, 6, 7] },
      { kind: 'xor_segments', segments: [0, 2, 4, 5] },
      { kind: 'xor_segments', segments: [4, 5] },
    ],
    matrixOptions: [
      { kind: 'xor_segments', segments: [0, 2, 4, 5] },
      { kind: 'xor_segments', segments: [4, 5] },
      { kind: 'xor_segments', segments: [0, 1, 2] },
      { kind: 'xor_segments', segments: [0, 2] },
      { kind: 'xor_segments', segments: [1, 3] },
      { kind: 'xor_segments', segments: [0, 2, 6, 7] },
    ],
    correctIndex: 3,
    explanation:
      'Regelen er XOR (eksklusiv-ELLER): Streker som finnes i BEGGE rutene kansellerer hverandre og forsvinner; streker som bare finnes i ÉN rute beholdes. I nederste rad har begge rutene midtkorset (loddrett og vannrett midtstrek), så midtkorset forsvinner og bare topp- og bunnlinjen blir stående! Kolonne 3 bekrefter nøyaktig det samme. Riktig figur er D.',
  },

  // 5. SPATIAL 1 - Cube Net Folding
  {
    id: 'iq-s1',
    order: 5,
    domain: 'spatial',
    domainLabel: 'Romlig Forståelse',
    difficulty: 'krevende',
    difficultyLabel: 'Krevende',
    weight: 1.5,
    title: '3D-terning fra utbrett',
    prompt:
      'Figuren øverst viser utsiden av en brettet terning før den brettes sammen bort fra deg. Hvilken av de fire 3D-terningene (A–D) er geometrisk mulig å brette av dette nettet?',
    hintNote:
      'Finn først flateparene som havner rett overfor hverandre når terningen brettes (f.eks. korset og trekanten, eller den fylte ruten og romben). Motsatte sider kan aldri sees samtidig på en 3D-terning.',
    type: 'spatial_cube',
    cubeOptions: [
      { label: 'A', top: 'circle', front: 'filled', right: 'diamond' },
      { label: 'B', top: 'circle', front: 'cross', right: 'triangle' },
      { label: 'C', top: 'circle', front: 'filled', right: 'triangle' },
      { label: 'D', top: 'diag', front: 'filled', right: 'triangle' },
    ],
    correctIndex: 2,
    explanation:
      'Når nettet brettes bakover med den fylte ruten som front: Sirkelen over fronten brettes til TOPP, trekanten til høyre blir HØYRE side, korset til venstre blir VENSTRE side, og diagonalen blir BUNN. Rombeflaten nederst havner på BAKSIDEN. A er umulig (fylt rute og rombe er motsatte), B er umulig (kors og trekant er motsatte), og D har diagonalen på topp med trekanten feil vei. Kun C stemmer.',
  },

  // 6. QUANTITATIVE 2 - 3x3 Number Matrix a^2 - b^2
  {
    id: 'iq-q2',
    order: 6,
    domain: 'quantitative',
    domainLabel: 'Tallrekker & Matriser',
    difficulty: 'meget_krevende',
    difficultyLabel: 'Meget krevende',
    weight: 1.75,
    title: 'Kvadratisk tallmatrise',
    prompt:
      'Hver rad følger samme matematiske sammenheng fra venstre mot høyre. Hvilket tall skal inn for spørsmålstegnet?\n\n[  5  |  2  |  21  ]\n[  8  |  3  |  55  ]\n[ 10  |  4  |   ?  ]',
    hintNote:
      'Prøv å opphøye de to første tallene i hver rad i andre potens (a² og b²), og se hva som skjer når du trekker dem fra hverandre.',
    type: 'text_choice',
    textOptions: ['64', '76', '84', '92'],
    correctIndex: 2,
    explanation:
      'Sammenhengen er første tall opphøyd i andre minus andre tall opphøyd i andre (a² − b²): 5² − 2² = 25 − 4 = 21, og 8² − 3² = 64 − 9 = 55. Dermed blir siste rad 10² − 4² = 100 − 16 = 84.',
  },

  // 7. MATRIX 3 - 3-attribute Latin Square
  {
    id: 'iq-m3',
    order: 7,
    domain: 'matrices',
    domainLabel: 'Visuelle Matriser',
    difficulty: 'krevende',
    difficultyLabel: 'Krevende',
    weight: 1.5,
    title: 'Tre uavhengige egenskaper',
    prompt:
      'Både ytre form, kantlinjetype (hel, stiplet, tonet) og indre symbol følger hvert sitt strenge system. Hvilken rute (A–F) passer nederst til høyre?',
    hintNote:
      'Hver av de tre egenskapene opptrer nøyaktig én gang hver per rad og kolonne. Sjekk hva som mangler i nederste rad for: (1) ytre form, (2) kantlinje og (3) indre symbol.',
    type: 'matrix_visual',
    matrixCells: [
      { kind: 'composite', outerShape: 'hexagon', outerStyle: 'solid', innerShape: 'dot' },
      { kind: 'composite', outerShape: 'diamond', outerStyle: 'dashed', innerShape: 'cross' },
      { kind: 'composite', outerShape: 'circle', outerStyle: 'filled_soft', innerShape: 'triangle' },
      { kind: 'composite', outerShape: 'diamond', outerStyle: 'filled_soft', innerShape: 'triangle' },
      { kind: 'composite', outerShape: 'circle', outerStyle: 'solid', innerShape: 'dot' },
      { kind: 'composite', outerShape: 'hexagon', outerStyle: 'dashed', innerShape: 'cross' },
      { kind: 'composite', outerShape: 'circle', outerStyle: 'dashed', innerShape: 'cross' },
      { kind: 'composite', outerShape: 'hexagon', outerStyle: 'filled_soft', innerShape: 'triangle' },
    ],
    matrixOptions: [
      { kind: 'composite', outerShape: 'diamond', outerStyle: 'dashed', innerShape: 'dot' },
      { kind: 'composite', outerShape: 'diamond', outerStyle: 'solid', innerShape: 'cross' },
      { kind: 'composite', outerShape: 'diamond', outerStyle: 'solid', innerShape: 'dot' },
      { kind: 'composite', outerShape: 'circle', outerStyle: 'solid', innerShape: 'dot' },
      { kind: 'composite', outerShape: 'hexagon', outerStyle: 'solid', innerShape: 'dot' },
      { kind: 'composite', outerShape: 'diamond', outerStyle: 'filled_soft', innerShape: 'dot' },
    ],
    correctIndex: 2,
    explanation:
      'Hver rad og kolonne inneholder alle tre varianter av hver egenskap uten gjentakelse: Nederste rad har sirkel og heksagon -> mangler diamant; har stiplet og tonet kant -> mangler heltrukken kant; har kors og trekant inni -> mangler prikk. Figur C oppfyller alle tre.',
  },

  // 8. LOGIC 2 - Knights and Knaves
  {
    id: 'iq-l2',
    order: 8,
    domain: 'logic',
    domainLabel: 'Deduktiv Logikk',
    difficulty: 'krevende',
    difficultyLabel: 'Krevende',
    weight: 1.5,
    title: 'De tre skapene og den ene sannheten',
    prompt:
      'En hovednøkkel er gjemt i ett av tre skap: Gull, Sølv eller Bronse. Tre vakter — Erik, Frida og Gaute — kommer med hvert sitt utsagn. Du vet med sikkerhet at NØYAKTIG ÉN av vaktene snakker sant, mens de to andre lyver:\n\n• Erik: «Nøkkelen er IKKE i Gull-skapet.»\n• Frida: «Nøkkelen er i Gull-skapet.»\n• Gaute: «Nøkkelen er IKKE i Bronse-skapet.»\n\nHvor ligger nøkkelen, og hvem snakker sant?',
    hintNote:
      'Sammenlign utsagnene til Erik og Frida — de motsier hverandre direkte, så nøyaktig én av dem MÅ snakke sant. Hva forteller det deg om Gautes utsagn når det totalt bare finnes én sannhetssiger?',
    type: 'text_choice',
    textOptions: [
      'I Gull-skapet · Frida snakker sant',
      'I Sølv-skapet · Erik snakker sant',
      'I Bronse-skapet · Erik snakker sant',
      'I Bronse-skapet · Gaute snakker sant',
    ],
    correctIndex: 2,
    explanation:
      'Erik og Frida kommer med to direkte motstridende påstander (nøkkelen er enten i Gull eller ikke i Gull). Dermed MÅ nøyaktig én av dem snakke sant. Siden det totalt bare finnes én sannhetssiger blant alle tre, må Gaute med sikkerhet lyve! At «nøkkelen IKKE er i Bronse» er løgn betyr at nøkkelen ER i Bronse-skapet — som gjør at Erik snakker sant.',
  },

  // 9. ANALYSIS 1 - Dynamic Shift Cipher
  {
    id: 'iq-a1',
    order: 9,
    domain: 'analysis',
    domainLabel: 'Krypto & Analyse',
    difficulty: 'meget_krevende',
    difficultyLabel: 'Meget krevende',
    weight: 1.75,
    title: 'Posisjonsavhengig chiffernøkkel',
    prompt:
      'Bruk det internasjonale alfabetet (A=1, B=2, C=3, D=4, E=5, F=6, G=7, H=8, I=9, J=10, K=11, L=12, M=13, N=14, O=15, P=16, Q=17, R=18, S=19, T=20, U=21, V=22, W=23, X=24, Y=25, Z=26).\n\nEt chiffer koder:\n• BOK  ->  C R P\n• KATT  ->  L D Y A\n\nHvordan blir ordet START kodet med nøyaktig den samme regelen?',
    hintNote:
      'Slå opp «Vis A=1..Z=26» i notatblokken og tell hvor mange plasser frem hver enkelt bokstav flyttes for plass nr. 1, 2, 3 og 4 i BOK og KATT. Husk at det går rundt fra Z=26 til A=1.',
    type: 'text_choice',
    textOptions: ['T V E X B', 'T W F Y C', 'U W F Y D', 'T W G Y C'],
    correctIndex: 1,
    explanation:
      'Finn forskyvningen for hver bokstavplass: I BOK->CRP er skiftet +1, +3, +5. I KATT->LDYA: K(11)+1=L(12), A(1)+3=D(4), T(20)+5=Y(25), T(20)+7=27≡1=A (etter Z=26 starter man på A=1). Nøkkelen er altså +1, +3, +5, +7, +9 (oddetallene)! For START: S(19)+1=T, T(20)+3=W, A(1)+5=F, R(18)+7=Y, T(20)+9=29≡3=C -> TWFYC.',
  },

  // 10. MATRIX 4 - Clock Angle Addition + Ring Latin Square
  {
    id: 'iq-m4',
    order: 10,
    domain: 'matrices',
    domainLabel: 'Visuelle Matriser',
    difficulty: 'meget_krevende',
    difficultyLabel: 'Meget krevende',
    weight: 1.75,
    title: 'Vinkeladdisjon og konsentriske ringer',
    prompt:
      'Hver celle har én klokkeviser (med 45° trinn) og 1–3 konsentriske ringer. Utled hvordan verdiene i kolonne 1 og 2 gir kolonne 3 (og nedover i hver kolonne). Hvilken figur (A–F) mangler?',
    hintNote:
      'Oversett hver viser til grader med klokka fra topp (opp=0°, opp-høyre=45°, høyre=90°, ned=180°, venstre=270°) og legg sammen vinkelen i rute 1 og rute 2. For ringene finnes det 1, 2 og 3 i hver rad uten gjentakelse.',
    type: 'matrix_visual',
    matrixCells: [
      { kind: 'clock_rings', handDeg: 45, ringsCount: 1 },
      { kind: 'clock_rings', handDeg: 90, ringsCount: 2 },
      { kind: 'clock_rings', handDeg: 135, ringsCount: 3 },
      { kind: 'clock_rings', handDeg: 90, ringsCount: 2 },
      { kind: 'clock_rings', handDeg: 180, ringsCount: 3 },
      { kind: 'clock_rings', handDeg: 270, ringsCount: 1 },
      { kind: 'clock_rings', handDeg: 135, ringsCount: 3 },
      { kind: 'clock_rings', handDeg: 270, ringsCount: 1 },
    ],
    matrixOptions: [
      { kind: 'clock_rings', handDeg: 45, ringsCount: 2 },
      { kind: 'clock_rings', handDeg: 45, ringsCount: 3 },
      { kind: 'clock_rings', handDeg: 315, ringsCount: 2 },
      { kind: 'clock_rings', handDeg: 0, ringsCount: 2 },
      { kind: 'clock_rings', handDeg: 135, ringsCount: 2 },
      { kind: 'clock_rings', handDeg: 45, ringsCount: 1 },
    ],
    correctIndex: 0,
    explanation:
      'Viserens vinkel i 3. rute = sum av de to første vinklene (modulo 360°): Rad 1: 45° + 90° = 135°. Rad 2: 90° + 180° = 270°. Rad 3: 135° + 270° = 405° = 45° (peker opp-høyre). Det samme gjelder loddrett ned kolonne 3! Antall ringer danner et latinsk kvadrat med 1, 2 og 3 i hver rad og kolonne -> mangler 2 ringer. Riktig figur er A.',
  },

  // 11. QUANTITATIVE 3 - Index-offset Fibonacci
  {
    id: 'iq-q3',
    order: 11,
    domain: 'quantitative',
    domainLabel: 'Tallrekker & Matriser',
    difficulty: 'meget_krevende',
    difficultyLabel: 'Meget krevende',
    weight: 1.75,
    title: 'Rekursiv følge med leddnummer',
    prompt:
      'Finn det sjuende tallet i denne rekursive følgen:\n\n1,  2,  6,  12,  23,  41,  ?',
    hintNote:
      'Sammenlign hvert nytt tall fra og med ledd nr. 3 med summen av de to foregående tallene (1+2=3 mot 6, 2+6=8 mot 12, 6+12=18 mot 23...). Hvor mye legges til hver gang?',
    type: 'text_choice',
    textOptions: ['64', '68', '71', '75'],
    correctIndex: 2,
    explanation:
      'Hvert tall fra og med ledd nr. 3 er summen av de to foregående pluss leddnummeret n: a(3) = 1 + 2 + 3 = 6; a(4) = 2 + 6 + 4 = 12; a(5) = 6 + 12 + 5 = 23; a(6) = 12 + 23 + 6 = 41. Dermed blir ledd nr. 7: a(7) = 23 + 41 + 7 = 71.',
  },

  // 12. LOGIC 3 - Syllogism Contrapositive
  {
    id: 'iq-l3',
    order: 12,
    domain: 'logic',
    domainLabel: 'Deduktiv Logikk',
    difficulty: 'meget_krevende',
    difficultyLabel: 'Meget krevende',
    weight: 1.75,
    title: 'Logisk implikasjonskjede',
    prompt:
      'Anta at alle disse fire premissene er 100 % sanne:\n\n1. Alle medlemmer av Klubb Alfa har bestått logikkprøven.\n2. Ingen som liker jazz, har strøket på musikkteori.\n3. Alle som har bestått logikkprøven, har strøket på musikkteori.\n4. Mina liker jazz.\n\nHvilken påstand MÅ nødvendigvis være sann?',
    hintNote:
      'Start hos Mina (premiss 4) og følg konsekvensene baklengs gjennom premiss 2, deretter premiss 3 og til slutt premiss 1 med utelukkelsesmetoden.',
    type: 'text_choice',
    textOptions: [
      'Mina har bestått logikkprøven, men liker ikke musikkteori.',
      'Mina er ikke medlem av Klubb Alfa.',
      'Ingen som liker musikkteori er medlem av Klubb Alfa.',
      'Alle som har bestått logikkprøven er medlem av Klubb Alfa.',
    ],
    correctIndex: 1,
    explanation:
      'Følg kjeden baklengs fra Mina: Mina liker jazz (4) -> Mina har IKKE strøket på musikkteori (2). Siden alle med bestått logikkprøve har strøket på musikkteori (3), kan Mina IKKE ha bestått logikkprøven. Og siden alle medlemmer av Klubb Alfa har bestått prøven (1), kan Mina IKKE være medlem av Klubb Alfa.',
  },

  // 13. SPATIAL 2 - 2D Asymmetric Rotation vs Mirror
  {
    id: 'iq-s2',
    order: 13,
    domain: 'spatial',
    domainLabel: 'Romlig Forståelse',
    difficulty: 'meget_krevende',
    difficultyLabel: 'Meget krevende',
    weight: 1.75,
    title: 'Mental rotasjon uten speiling',
    prompt:
      'Se nøye på referansefiguren øverst med grønn prikk og gult kvadrat. Hvilken av figurene A–D viser nøyaktig DEN SAMME figuren kun rotert på skjermen (ikke speilvendt eller endret)?',
    hintNote:
      'Tenk at du går langs den lengste armen mot spissen: peker den korte tverr-armen til venstre eller høyre for deg, og på hvilken side ligger den grønne prikken kontra det gule kvadratet? Speiling snur denne retningen.',
    type: 'spatial_rotation',
    rotationOptions: [
      { label: 'A', rotationDeg: 90, mirrored: true, dotCorner: 'default' },
      { label: 'B', rotationDeg: 180, mirrored: false, dotCorner: 'swapped' },
      { label: 'C', rotationDeg: 90, mirrored: false, dotCorner: 'default' },
      { label: 'D', rotationDeg: 270, mirrored: true, dotCorner: 'default' },
    ],
    correctIndex: 2,
    explanation:
      'Når referansefiguren roteres 90° med klokka i planet uten speiling, beholder den høyre-venstre-håndtheten mellom den lange armen, den korte utstikkeren og posisjonen til grønn prikk og gult kvadrat. A og D er speilvendte (speiling snur siden den korte utstikkeren peker til), mens B har byttet plass på markørene. Kun C er en ren rotasjon.',
  },

  // 14. MATRIX 5 - Dual-moving 2x2 Quadrant Grid with Overlap
  {
    id: 'iq-m5',
    order: 14,
    domain: 'matrices',
    domainLabel: 'Visuelle Matriser',
    difficulty: 'ekspert',
    difficultyLabel: 'Ekspert',
    weight: 2.0,
    title: 'Dobbelt forskyvning med overlapp',
    prompt:
      'Hver rute er et 2×2-rutenett der en CYAN rute og en GULL rute beveger seg etter ulike regler. Når begge lander på samme felt blir feltet FIOLETT. Hvilken figur (A–F) hører hjemme nederst til høyre?',
    hintNote:
      'Følg CYAN og GULL helt uavhengig i nederste rad fra rute 1 til rute 2: den ene flytter seg ett hjørne med klokka per steg, mens den andre flytter seg ett hjørne mot klokka per steg.',
    type: 'matrix_visual',
    matrixCells: [
      { kind: 'quad_grid', quads: [1, 0, 0, 2] }, // r=0,c=0: p1=0(TL), p2=3(BL)
      { kind: 'quad_grid', quads: [0, 1, 2, 0] }, // r=0,c=1: p1=1(TR), p2=2(BR)
      { kind: 'quad_grid', quads: [0, 2, 1, 0] }, // r=0,c=2: p1=2(BR), p2=1(TR)
      { kind: 'quad_grid', quads: [0, 3, 0, 0] }, // r=1,c=0: p1=1(TR), p2=1(TR) -> violet at TR!
      { kind: 'quad_grid', quads: [2, 0, 1, 0] }, // r=1,c=1: p1=2(BR), p2=0(TL)
      { kind: 'quad_grid', quads: [0, 0, 0, 3] }, // r=1,c=2: p1=3(BL), p2=3(BL) -> violet at BL!
      { kind: 'quad_grid', quads: [0, 0, 1, 2] }, // r=2,c=0: p1=2(BR), p2=3(BL)
      { kind: 'quad_grid', quads: [0, 0, 2, 1] }, // r=2,c=1: p1=3(BL), p2=2(BR)
    ],
    matrixOptions: [
      { kind: 'quad_grid', quads: [1, 2, 0, 0] }, // p1=0(TL), p2=1(TR) -> CORRECT
      { kind: 'quad_grid', quads: [2, 1, 0, 0] },
      { kind: 'quad_grid', quads: [3, 0, 0, 0] },
      { kind: 'quad_grid', quads: [1, 0, 2, 0] },
      { kind: 'quad_grid', quads: [0, 1, 0, 2] },
      { kind: 'quad_grid', quads: [1, 0, 0, 2] },
    ],
    correctIndex: 0,
    explanation:
      'Spor de to fargene hver for seg: CYAN beveger seg alltid +1 steg med klokka per kolonne mot høyre (og +1 steg med klokka per rad ned). I nederste rad er CYAN på nederst-høyre -> nederst-venstre -> øverst-venstre (TL). GULL beveger seg alltid −1 steg mot klokka per kolonne mot høyre. I nederste rad er GULL på nederst-venstre -> nederst-høyre -> øverst-høyre (TR). Figur A er riktig.',
  },

  // 15. QUANTITATIVE 4 - Cryptarithmetic System
  {
    id: 'iq-q4',
    order: 15,
    domain: 'quantitative',
    domainLabel: 'Tallrekker & Matriser',
    difficulty: 'ekspert',
    difficultyLabel: 'Ekspert',
    weight: 2.0,
    title: 'Symbolsystem med heltallskrav',
    prompt:
      'De tre symbolene ▲, ● og ■ står for hvert sitt POSITIVE HELTALL (1, 2, 3, ...):\n\n1)  ▲ × ▲ + ● = 29\n2)  ● × ■ − ▲ = 19\n\nHva er verdien av uttrykket  ■ × (▲ + ●) ?',
    hintNote:
      'Se på likning (1): Siden ▲ og ● er positive heltall, må ▲×▲ være mindre enn 29 — det finnes altså bare fem mulige verdier for ▲ (1, 2, 3, 4 eller 5). Test hver av dem i likning (2) for å se når ■ blir et heltall.',
    type: 'text_choice',
    textOptions: ['42', '48', '54', '63'],
    correctIndex: 2,
    explanation:
      'Test mulige positive heltall for ▲ i likning (1): ▲² < 29 gir kun ▲ ∈ {1, 2, 3, 4, 5}. Dette gir respektive ● ∈ {28, 25, 20, 13, 4}. Sett inn i (2): ●×■ = 19 + ▲. Sjekk delbarhet: (1,28)->20; (2,25)->21; (3,20)->22; (4,13)->23; (5,4)-> 19+5 = 24, som er delelig med ●=4 -> ■ = 6! Eneste løsning er ▲=5, ●=4, ■=6. Dermed blir ■ × (▲ + ●) = 6 × (5 + 4) = 54.',
  },

  // 16. LOGIC 4 - Bridge Crossing Optimization
  {
    id: 'iq-l4',
    order: 16,
    domain: 'logic',
    domainLabel: 'Deduktiv Logikk',
    difficulty: 'ekspert',
    difficultyLabel: 'Ekspert',
    weight: 2.0,
    title: 'Mørk bro og én lommelykt',
    prompt:
      'Fire personer — på 1 min, 2 min, 5 min og 10 min gangtid — skal krysse en smal hengebro i stummende mørke. Maks to kan gå over samtidig, enhver kryssing krever at den eneste lommelykten bæres med, og paret må gå i tempoet til den tregeste.\n\nHva er den absolutt KORTESTE mulige totaltiden for at alle fire skal stå på den andre siden?',
    hintNote:
      'Hvis den raskeste (1 min) følger alle én etter én tar det 19 minutter. For å spare tid må de to tregeste (5 og 10 min) krysse broen SAMMEN — og da bør en av de raske allerede vente på andre siden for å bære lykten tilbake!',
    type: 'text_choice',
    textOptions: ['15 minutter', '17 minutter', '18 minutter', '19 minutter'],
    correctIndex: 1,
    explanation:
      'Hvis den raskeste (1) eskorterer alle enkeltvis tar det 10+1+5+1+2 = 19 min (en vanlig felle!). Hemmeligheten er å la de to tregeste gå SAMMEN: (1) 1 & 2 går over [2 min]. (2) 1 går tilbake [1 min]. (3) 5 & 10 går sammen over [10 min]. (4) 2 går tilbake [2 min]. (5) 1 & 2 går over igjen [2 min]. Total tid = 2 + 1 + 10 + 2 + 2 = 17 minutter!',
  },

  // 17. ANALYSIS 2 - Bayesian False Positive Thinking
  {
    id: 'iq-a2',
    order: 17,
    domain: 'analysis',
    domainLabel: 'Krypto & Analyse',
    difficulty: 'ekspert',
    difficultyLabel: 'Ekspert',
    weight: 2.0,
    title: 'Sjelden feil og test-paradokset',
    prompt:
      'En fabrikk lager databrikker der nøyaktig 1 av 100 brikker (1 %) har en mikroskopisk feil. En automatisk skanner oppdager feilen med 90 % sannsynlighet hvis den finnes, men gir også 9 % falske alarmer på helt feilfrie brikker.\n\nSkanneren gir alarm på én tilfeldig valgt brikke. Hva er den nærmeste sannsynligheten for at brikken FAKTISK har feil?',
    hintNote:
      'Tenk deg 1000 brikker: 10 har faktisk feil (og gir 9 alarmer), mens 990 er feilfrie. Hvor mange falske alarmer kommer fra de 990 feilfrie brikkene — og hvor stor andel av ALLE alarmer er da ekte feil?',
    type: 'text_choice',
    textOptions: ['Omtrent 1 %', 'Omtrent 9 %', 'Omtrent 50 %', 'Omtrent 91 %'],
    correctIndex: 1,
    explanation:
      'Tenk på 1000 brikker: 10 brikker har feil -> skanneren fanger 90 % = 9 sanne alarmer. De resterende 990 brikkene er friske -> skanneren gir 9 % falske alarmer = 89,1 falske alarmer. Totalt antall alarmer er 9 + 89,1 = 98,1. Av disse er kun 9 / 98,1 ≈ 9,2 % (omtrent 9 %) ekte feil!',
  },

  // 18. MATRIX 6 (Ekspert) - 3-rule finale
  {
    id: 'iq-m6',
    order: 18,
    domain: 'matrices',
    domainLabel: 'Visuelle Matriser',
    difficulty: 'ekspert',
    difficultyLabel: 'Ekspert',
    weight: 2.0,
    title: 'Finale-matrise: Multiplikasjon, form & vinkel',
    prompt:
      'Tre regler samtidig på ekspertnivå: (1) Ytre form, (2) sammenheng mellom antall prikker i kolonne 1, 2 og 3, og (3) pilens rotasjon i både rader og kolonner. Hvilken rute (A–F) avslutter matrisen?',
    hintNote:
      'Sjekk de tre reglene hver for seg: (1) Hvilken ytre form mangler i rad 3? (2) Se på prikketallet i kolonne 1, 2 og 3 i rad 1 (1, 4 -> 4) og rad 2 (2, 3 -> 6) — hvilken regneoperasjon gir kolonne 3? (3) Hvor mange grader roterer pilen mot høyre per rute?',
    type: 'matrix_visual',
    matrixCells: [
      { kind: 'composite', outerShape: 'triangle', outerStyle: 'solid', dotsCount: 1, arrowDeg: 0 },
      { kind: 'composite', outerShape: 'square', outerStyle: 'solid', dotsCount: 4, arrowDeg: 45 },
      { kind: 'composite', outerShape: 'hexagon', outerStyle: 'solid', dotsCount: 4, arrowDeg: 90 },
      { kind: 'composite', outerShape: 'square', outerStyle: 'solid', dotsCount: 2, arrowDeg: 90 },
      { kind: 'composite', outerShape: 'hexagon', outerStyle: 'solid', dotsCount: 3, arrowDeg: 135 },
      { kind: 'composite', outerShape: 'triangle', outerStyle: 'solid', dotsCount: 6, arrowDeg: 180 },
      { kind: 'composite', outerShape: 'hexagon', outerStyle: 'solid', dotsCount: 5, arrowDeg: 180 },
      { kind: 'composite', outerShape: 'triangle', outerStyle: 'solid', dotsCount: 1, arrowDeg: 225 },
    ],
    matrixOptions: [
      { kind: 'composite', outerShape: 'square', outerStyle: 'solid', dotsCount: 6, arrowDeg: 270 },
      { kind: 'composite', outerShape: 'square', outerStyle: 'solid', dotsCount: 5, arrowDeg: 270 },
      { kind: 'composite', outerShape: 'square', outerStyle: 'solid', dotsCount: 5, arrowDeg: 315 },
      { kind: 'composite', outerShape: 'hexagon', outerStyle: 'solid', dotsCount: 5, arrowDeg: 270 },
      { kind: 'composite', outerShape: 'square', outerStyle: 'solid', dotsCount: 4, arrowDeg: 270 },
      { kind: 'composite', outerShape: 'square', outerStyle: 'solid', dotsCount: 5, arrowDeg: 225 },
    ],
    correctIndex: 1,
    explanation:
      'Regel 1 (Ytre form): Latinsk kvadrat av trekant, kvadrat, heksagon -> rad 3 mangler kvadrat. Regel 2 (Prikker): Antall prikker i kolonne 3 = prikker(kol 1) × prikker(kol 2): 1×4=4, 2×3=6, 5×1 = 5 prikker! Regel 3 (Pilvinkel): Øker +45° mot høyre og +90° nedover: 180° -> 225° -> 270° (peker rett mot venstre). Riktig figur er B.',
  },
];

export const QUICK_IQ_QUESTION_IDS = [
  'iq-q1',
  'iq-l1',
  'iq-m2',
  'iq-s1',
  'iq-q2',
  'iq-a1',
  'iq-m4',
  'iq-l3',
  'iq-m5',
  'iq-l4',
];

export interface IqTierSummary {
  estimatedIq: number;
  percentileLabel: string;
  tierTitle: string;
  tierDescription: string;
}

export function computeIqScoreReport(
  questions: IqQuestion[],
  answers: Record<string, number>
): {
  rawCorrect: number;
  weightedEarned: number;
  weightedMax: number;
  percent: number;
  tier: IqTierSummary;
  domainStats: {
    domain: IqDomain;
    label: string;
    correct: number;
    total: number;
    percent: number;
  }[];
} {
  let rawCorrect = 0;
  let weightedEarned = 0;
  let weightedMax = 0;

  const domainMap = new Map<IqDomain, { correct: number; total: number }>();

  for (const q of questions) {
    weightedMax += q.weight;
    const prev = domainMap.get(q.domain) || { correct: 0, total: 0 };
    prev.total += 1;
    if (answers[q.id] === q.correctIndex) {
      rawCorrect += 1;
      weightedEarned += q.weight;
      prev.correct += 1;
    }
    domainMap.set(q.domain, prev);
  }

  const ratio = weightedMax > 0 ? weightedEarned / weightedMax : 0;
  const percent = Math.round(ratio * 100);
  // Maps weighted difficulty achievement onto an educational 85–145 index
  const estimatedIq = Math.round(85 + Math.pow(ratio, 0.92) * 60);

  let tier: IqTierSummary;
  if (estimatedIq >= 135) {
    tier = {
      estimatedIq,
      percentileLabel: 'Topp ~2 % i testen',
      tierTitle: 'Eksepsjonell analytisk presisjon',
      tierDescription:
        'Du løste selv de tyngste flerdimensjonale matrisene, kryptografien og de deduktive fellene med høy treffsikkerhet.',
    };
  } else if (estimatedIq >= 122) {
    tier = {
      estimatedIq,
      percentileLabel: 'Svært høyt nivå (Topp ~8 %)',
      tierTitle: 'Skarp abstrakt og logisk tenker',
      tierDescription:
        'Sterk evne til å holde flere uavhengige regler i arbeidsminnet samtidig og gjennomskue kognitive feller.',
    };
  } else if (estimatedIq >= 108) {
    tier = {
      estimatedIq,
      percentileLabel: 'Over gjennomsnittet',
      tierTitle: 'Solid problemløser',
      tierDescription:
        'God strukturert tenkning på mange oppgaver. Se gjerne gjennom fasiten på ekspert-matrisene for nye strategier.',
    };
  } else if (estimatedIq >= 96) {
    tier = {
      estimatedIq,
      percentileLabel: 'Normalområdet',
      tierTitle: 'Jevn og metodisk innsats',
      tierDescription:
        'Flere av oppgavene er bygget for å lure rask intuisjon — gå gjennom steg-for-steg-forklaringene for å mestre teknikkene.',
    };
  } else {
    tier = {
      estimatedIq,
      percentileLabel: 'Oppvarmingsnivå',
      tierTitle: 'God trening for hjernecellene',
      tierDescription:
        'Disse oppgavene krever ofte kladd og eliminasjonsmetode. Bruk notatblokken flittig og prøv gjerne på nytt uten tidsgrense.',
    };
  }

  const domainStats = (Object.keys(IQ_DOMAIN_META) as IqDomain[])
    .filter((d) => domainMap.has(d))
    .map((d) => {
      const stat = domainMap.get(d)!;
      return {
        domain: d,
        label: IQ_DOMAIN_META[d].label,
        correct: stat.correct,
        total: stat.total,
        percent: stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0,
      };
    });

  return {
    rawCorrect,
    weightedEarned,
    weightedMax,
    percent,
    tier,
    domainStats,
  };
}
