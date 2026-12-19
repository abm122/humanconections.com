/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Curated Asmara / Eritrean Tigrinya pronunciation lexicon + algorithmic Ge'ez-to-IPA
 * guide builder so Gemini audio synthesis uses pure Eritrean Tigrinya phonology
 * (pharyngeal ሐ [ħ] & ዓ [ʕ], ejective ጸ [t͡sʼ], ጠ [tʼ], ጨ [t͡ʃʼ], uvular ቀ [qʼ] & ቐ [χʼ],
 * firm hard /ɡ/, and clean 6th-order sadis articulation) without Amharic or foreign accent.
 */

const TIGRINYA_WORD_PHONETICS: Record<string, string> = {
  // Single Fidel letters & minimal pairs (never read with English letter names or Amharic/Mandarin coloring)
  ስ: '[sɨ] (sə): single 6th-order letter — crisp dental /s/ + very brief central schwa /ɨ/, NOT "si", NOT "es".',
  ሽ: '[ʃɨ] (shə): single 6th-order letter — crisp postalveolar /ʃ/ ("sh") + very brief central schwa /ɨ/, NOT "shi".',
  'ስ ሽ': '[sɨ] ... [ʃɨ]: say plain /sɨ/ first, pause briefly, then /ʃɨ/ ("shə") second.',
  ቀ: '[qʼɛ]: uvular ejective stop /qʼ/ + /ɛ/.',
  ቐ: '[χʼɛ]: soft uvular ejective/fricative /χʼ/ + /ɛ/.',
  'ቀ ቐ': '[qʼɛ] ... [χʼɛ]: contrast firm uvular ejective /qʼɛ/ first, pause briefly, then fricative /χʼɛ/ second.',
  ከ: '[kɛ]: hard velar stop /k/ + /ɛ/.',
  ኸ: '[xɛ]: soft velar fricative /x/ + /ɛ/.',
  'ከ ኸ': '[kɛ] ... [xɛ]: contrast hard /kɛ/ first, pause briefly, then velar fricative /xɛ/ second.',
  ተ: '[tɛ]: plain dental /t/ + /ɛ/.',
  ጠ: '[tʼɛ]: crisp glottal ejective /tʼ/ + /ɛ/.',
  'ተ ጠ': '[tɛ] ... [tʼɛ]: contrast plain /tɛ/ first, pause briefly, then glottal ejective /tʼɛ/ second.',
  በ: '[bɛ]',
  ቨ: '[vɛ]',
  'በ ቨ': '[bɛ] ... [vɛ]: contrast /bɛ/ first, pause briefly, then /vɛ/ second.',
  ደ: '[dɛ]',
  ጀ: '[d͡ʒɛ]',
  'ደ ጀ': '[dɛ] ... [d͡ʒɛ]: contrast /dɛ/ first, pause briefly, then /d͡ʒɛ/ second.',
  ሐ: '[ħa]',
  ሓ: '[ħaː]',
  'ሐ ሓ': '[ħa] ... [ħaː]: voiceless pharyngeal /ħa/ followed by open pharyngeal /ħaː/.',
  ጸ: '[t͡sʼɛ]',
  ጽ: '[t͡sʼɨ]',
  ጨ: '[t͡ʃʼɛ]',
  ኘ: '[ɲɛ]',
  ጨው: '[t͡ʃʼɛw] (ch’ew): crisp glottal ejective /t͡ʃʼ/ + /ɛw/.',

  // Bingo letters & win calls
  ቢ: '[bi] ("bee")',
  ኣይ: '[ʔaj] ("eye")',
  ኤን: '[ʔen] ("en")',
  ጂ: '[d͡ʒi] ("jee")',
  ኦ: '[ʔo] ("o")',
  'ቢንጎ! እንቋዕ ሓጎሰኩም!': '[bin.ɡo] ... [ʔɨn.qʼʷaʕ ħa.ɡo.sɛ.kum]: warm celebratory Eritrean Tigrinya with pharyngeal /ʕ/ and /ħ/ and hard /ɡ/.',
  'መስመር መሊኡ!': '[mɛs.mɛr mɛ.li.ʔu]: clear Asmara Eritrean Tigrinya.',
  'ምሉእ ሰሌዳ ቢንጎ!': '[mɨ.luʔ sɛ.le.da bin.ɡo]: clear Asmara Eritrean Tigrinya.',

  // Numbers
  ሓደ: '[ħa.dɛ] (ħa-dɛ): voiceless pharyngeal /ħ/ + /a/ + /dɛ/.',
  ክልተ: '[kɨl.tɛ] (kɨl-tɛ).',
  ሰለስተ: '[sɛ.lɛs.tɛ] (sɛ-lɛs-tɛ).',
  ኣርባዕተ: '[ʔar.baʕ.tɛ] (ʔar-baʕ-tɛ): crisp voiced pharyngeal /ʕ/ before /tɛ/.',
  ሓሙሽተ: '[ħa.muʃ.tɛ] (ħa-mush-tɛ): pharyngeal /ħ/, crisp /ʃ/.',
  ሽዱሽተ: '[ʃɨ.duʃ.tɛ] (shɨ-dush-tɛ).',
  ሸውዓተ: '[ʃɛw.ʕa.tɛ] (shew-ʕa-tɛ): voiced pharyngeal /ʕ/.',
  ሸሞንተ: '[ʃɛ.mon.tɛ] (she-mon-tɛ).',
  ትሽዓተ: '[tɨʃ.ʕa.tɛ] (tɨsh-ʕa-tɛ).',
  ዓሰርተ: '[ʕa.sɛr.tɛ] (ʕa-ser-tɛ): voiced pharyngeal /ʕ/ on ዓ.',
  ዕስራ: '[ʕɨs.ra] (ʕɨs-ra): voiced pharyngeal /ʕ/ on ዕ + trilled /r/.',
  ሰላሳ: '[sɛ.la.sa] (sɛ-la-sa).',
  ኣርብዓ: '[ʔar.bɨ.ʕa] (ʔar-bɨ-ʕa).',
  ሓምሳ: '[ħam.sa] (ħam-sa).',
  ሱሳ: '[su.sa] (su-sa).',
  ሰብዓ: '[sɛb.ʕa] (sɛb-ʕa).',

  // Core Tigrinya Kids Quiz vocabulary & notoriously tricky words
  ንግሆ: '[nɨɡ.ho] (nəg-ho): read straight forward in native Eritrean Tigrinya — brief /n/ + light schwa /ɨ/, a FIRM crisp hard voiced stop /ɡ/ (like g in "go", NEVER nasal ng, NEVER soft gh, NEVER dropped), followed directly by clear /ho/.',
  ምሸት: '[mɨ.ʃɛt] (mɨ-shet): light 6th-order /mɨ/, crisp /ʃɛ/, clear final /t/.',
  ጽቡቕ: '[t͡sʼɨb.buqʼ] (tsə-buq): sharp ejective /t͡sʼ/ + light schwa /ɨ/, firm geminate /bbu/, crisp uvular ejective /qʼ/ at the end (NOT "chup", NOT "tsobo").',
  የቐንየለይ: '[jɛ.χʼɛn.jɛ.lɛj] (yɛ-khen-yɛ-lɛy): 4 clear syllables — /jɛ/ + soft uvular fricative /χʼɛ/ + /njɛ/ + /lɛj/.',
  ሓጎስ: '[ħa.ɡos] (ħa-gos): strong voiceless pharyngeal /ħ/ + /a/ + hard voiced stop /ɡ/ + /os/.',
  ሓዘን: '[ħa.zɛn] (ħa-zen): strong pharyngeal /ħ/.',
  ጸሓይ: '[t͡sʼɛ.ħaj] (ts’ɛ-ħay): crisp ejective /t͡sʼ/ + /ɛ/ + strong pharyngeal /ħ/ + /aj/.',
  ወርሒ: '[wɛr.ħi] (wer-ħi): /wɛr/ + strong voiceless pharyngeal /ħi/.',
  ምጽዋዕ: '[mɨt͡sʼ.waʕ] (mɨts’-waʕ): crisp ejective /t͡sʼ/ + /wa/ + ending on voiced pharyngeal /ʕ/.',
  ናቕፋ: '[naqʼ.fa] (naq’-fa): clear /na/ + uvular ejective /qʼ/ + /fa/.',
  ተዅላ: '[tɛxʷ.la] (tɛ-khwla): /tɛ/ + labialized velar fricative /xʷ/ + /la/.',
  ከልቢ: '[kɛl.bi] (kel-bi).',
  ኣንበሳ: '[ʔan.bɛ.sa] (ʔan-bɛ-sa).',
  ኮኾብ: '[ko.xob] (ko-khob): /ko/ + velar fricative /xob/.',
  ጀበና: '[d͡ʒɛ.bɛ.na] (jɛ-bɛ-na).',
  ገመል: '[ɡɛ.mɛl] (gɛ-mɛl): hard voiced /ɡ/.',
  ጣይታ: '[tʼaj.ta] (t’ay-ta): glottal ejective /tʼ/.',
  ክራር: '[kɨ.rar] (kɨ-rar): rolled /r/.',
  እምባ: '[ʔɨm.ba] (ʔɨm-ba).',
  ዓሳ: '[ʕa.sa] (ʕa-sa): voiced pharyngeal /ʕ/ on ዓ.',
  ገዛ: '[ɡɛ.za] (gɛ-za): hard voiced /ɡ/.',
  መጽሓፍ: '[mɛt͡sʼ.ħaf] (mɛts’-ħaf): ejective /t͡sʼ/ + pharyngeal /ħ/.',
  ኦም: '[ʔom] (ʔom).',
  ማይ: '[maj] (may).',
  ፍቕሪ: '[fɨqʼ.ri] (fɨq’-ri): uvular ejective /qʼ/.',
  ጽልኢ: '[t͡sʼɨl.ʔi] (ts’ɨl-ʔi): ejective /t͡sʼ/ + clear glottal stop /ʔi/.',
  ንእሽቶ: '[nɨ.ʔɨʃ.to] (nɨ-ʔɨsh-to).',
  ዓቢ: '[ʕa.bi] (ʕa-bi): voiced pharyngeal /ʕ/.',
  ብርሃን: '[bɨr.han] (bɨr-han).',
  ጸልማት: '[t͡sʼɛl.mat] (ts’ɛl-mat): ejective /t͡sʼ/.',
  ቀልጢፉ: '[qʼɛl.tʼi.fu] (q’ɛl-t’i-fu): uvular ejective /qʼ/ + alveolar ejective /tʼ/.',
  ቀስ: '[qʼɛs] (q’ɛs): uvular ejective /qʼ/.',
  ሙቐት: '[mu.χʼɛt] (mu-khɛt).',
  ዝሑል: '[zɨ.ħul] (zɨ-ħul): pharyngeal /ħ/.',
  ብዙሕ: '[bɨ.zuħ] (bɨ-zuħ): final voiceless pharyngeal /ħ/.',
  ውሑድ: '[wɨ.ħud] (wɨ-ħud): pharyngeal /ħ/.',
  ሓድሽ: '[ħa.dɨʃ] (ħa-dɨsh): pharyngeal /ħ/ + /dɨʃ/.',
  ኣረጊት: '[ʔa.rɛ.ɡit] (ʔa-rɛ-git): hard /ɡ/.',
  ላዕሊ: '[laʕ.li] (laʕ-li): voiced pharyngeal /ʕ/.',
  ታሕቲ: '[taħ.ti] (taħ-ti): voiceless pharyngeal /ħ/.',
  ዓርኪ: '[ʕar.ki] (ʕar-ki): voiced pharyngeal /ʕ/.',
  መሓዛ: '[mɛ.ħa.za] (mɛ-ħa-za): voiceless pharyngeal /ħ/.',
  ሓቂ: '[ħa.qʼi] (ħa-q’i): pharyngeal /ħ/ + uvular ejective /qʼ/.',
  ቅኑዕ: '[qʼɨ.nuʕ] (q’ɨ-nuʕ): uvular ejective /qʼ/ + final voiced pharyngeal /ʕ/.',
  መንገዲ: '[mɛn.ɡɛ.di] (mɛn-gɛ-di): firm hard /ɡ/.',
  ጎደና: '[ɡo.dɛ.na] (go-dɛ-na): firm hard /ɡ/.',
  ስድራቤት: '[sɨd.ra.bet] (sɨd-ra-bet).',
  ቤተሰብ: '[be.tɛ.sɛb] (be-tɛ-sɛb).',
  ምልኩዕ: '[mɨl.kuʕ] (mɨl-kuʕ): final voiced pharyngeal /ʕ/.',
  ኤርትራ: '[ʔe.rɨt.ra] (ʔe-rɨt-ra).',
  ኣስመራ: '[ʔas.mɛ.ra] (ʔas-mɛ-ra).',
  ከረን: '[kɛ.rɛn] (kɛ-rɛn).',
  ዓሰብ: '[ʕa.sɛb] (ʕa-sɛb): voiced pharyngeal /ʕ/.',
  ደቀምሓረ: '[dɛ.qʼɛm.ħa.rɛ] (dɛ-q’ɛm-ħa-rɛ).',
  'ቀይሕ ባሕሪ': '[qʼɛ.jɨħ baħ.ri] (q’ɛ-yɨħ baħ-ri): clear pharyngeals /ħ/.',
  ሰማያዊ: '[sɛ.ma.ja.wi] (sɛ-ma-ya-wi).',
  ሰላም: '[sɛ.lam] (sɛ-lam).',
  ቀትሪ: '[qʼɛt.ri] (q’ɛt-ri).',
  ሓሶት: '[ħa.sot] (ħa-sot): pharyngeal /ħ/.',
  ነብሪ: '[nɛb.ri] (nɛb-ri).',
  ጎቦ: '[ɡo.bo] (go-bo): firm /ɡ/.',
  ከበሮ: '[kɛ.bɛ.ro] (kɛ-bɛ-ro).',
  ቡን: '[bun] (bun).',
  ግዕዝ: '[ɡɨʕz] (gɨʕz): hard /ɡ/ + voiced pharyngeal /ʕ/.',
  ፊደል: '[fi.dɛl] (fi-dɛl).',
  'ፊደል ግዕዝ': '[fi.dɛl ɡɨʕz] (fi-dɛl gɨʕz).',
  ትግርኛ: '[tɨɡ.rɨɲ.ɲa] (tɨg-rɨn-nya): firm hard /ɡ/ + palatal /ɲ/.',
};

const ETHIOPIC_BASE_IPA: Record<number, { ipa: string; guttural?: boolean }> = {
  0x1200: { ipa: 'h', guttural: true }, // ሀ
  0x1208: { ipa: 'l' }, // ለ
  0x1210: { ipa: 'ħ', guttural: true }, // ሐ
  0x1218: { ipa: 'm' }, // መ
  0x1220: { ipa: 's' }, // ሠ
  0x1228: { ipa: 'r' }, // ረ
  0x1230: { ipa: 's' }, // ሰ
  0x1238: { ipa: 'ʃ' }, // ሸ
  0x1240: { ipa: 'qʼ' }, // ቀ
  0x1248: { ipa: 'qʼʷ' }, // ቈ
  0x1250: { ipa: 'χʼ' }, // ቐ
  0x1258: { ipa: 'χʼʷ' }, // ቘ
  0x1260: { ipa: 'b' }, // በ
  0x1268: { ipa: 'v' }, // ቨ
  0x1270: { ipa: 't' }, // ተ
  0x1278: { ipa: 't͡ʃ' }, // ቸ
  0x1280: { ipa: 'h', guttural: true }, // ኀ
  0x1288: { ipa: 'hʷ' }, // ኈ
  0x1290: { ipa: 'n' }, // ነ
  0x1298: { ipa: 'ɲ' }, // ኘ
  0x12a0: { ipa: 'ʔ', guttural: true }, // አ
  0x12a8: { ipa: 'k' }, // ከ
  0x12b0: { ipa: 'kʷ' }, // ኰ
  0x12b8: { ipa: 'x' }, // ኸ
  0x12c0: { ipa: 'xʷ' }, // ዀ
  0x12c8: { ipa: 'w' }, // ወ
  0x12d0: { ipa: 'ʕ', guttural: true }, // ዐ
  0x12d8: { ipa: 'z' }, // ዘ
  0x12e0: { ipa: 'ʒ' }, // ዠ
  0x12e8: { ipa: 'j' }, // የ
  0x12f0: { ipa: 'd' }, // ደ
  0x12f8: { ipa: 'd͡ʒ' }, // ጀ
  0x1300: { ipa: 'ɡ' }, // ገ
  0x1310: { ipa: 'ɡʷ' }, // ጐ
  0x1320: { ipa: 'tʼ' }, // ጠ
  0x1328: { ipa: 't͡ʃʼ' }, // ጨ
  0x1330: { ipa: 'pʼ' }, // ጰ
  0x1338: { ipa: 't͡sʼ' }, // ጸ
  0x1340: { ipa: 't͡sʼ' }, // ፀ
  0x1348: { ipa: 'f' }, // ፈ
  0x1350: { ipa: 'p' }, // ፐ
};

const ORDER_VOWEL_DEFAULT = ['ɛ', 'u', 'i', 'a', 'e', 'ɨ', 'o'] as const;
const ORDER_VOWEL_GUTTURAL = ['a', 'u', 'i', 'aː', 'e', 'ɨ', 'o'] as const;

const LABIAL_BASES = new Set([0x1248, 0x1258, 0x1288, 0x12b0, 0x12c0, 0x1310]);

export function geezWordToEritreanIpa(word: string): string {
  let out = '';
  for (const ch of word) {
    const code = ch.codePointAt(0);
    if (!code || code < 0x1200 || code > 0x1357) {
      continue;
    }
    const base = code & ~0x7;
    const order = code & 0x7;
    const entry = ETHIOPIC_BASE_IPA[base];
    if (!entry) continue;

    if (LABIAL_BASES.has(base)) {
      const labVowels: Record<number, string> = { 0: 'ɛ', 2: 'i', 3: 'a', 4: 'e', 5: 'ɨ' };
      out += entry.ipa + (labVowels[order] ?? 'a');
      continue;
    }

    if (order === 7) {
      out += `${entry.ipa}ʷa`;
      continue;
    }

    const vowel = entry.guttural ? ORDER_VOWEL_GUTTURAL[order] : ORDER_VOWEL_DEFAULT[order];
    out += entry.ipa + (vowel ?? '');
  }
  return out;
}

function normalizeGeezForLookup(text: string): string {
  return text
    .replace(/[·•]/g, '፣ ')
    .replace(/[!?.,;:«»"'()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildTigrinyaPronunciationGuide(text: string): string {
  const clean = text.trim();
  const normalized = normalizeGeezForLookup(clean);

  const exactDirect = TIGRINYA_WORD_PHONETICS[clean] || TIGRINYA_WORD_PHONETICS[normalized];
  if (exactDirect) {
    return exactDirect;
  }

  const rawTokens = normalized.split(/[፣\s]+/).filter(Boolean);
  if (rawTokens.length === 0) {
    return 'Native Eritrean Asmara Tigrinya phonology; no Amharic or English accent.';
  }

  const tokenGuides: string[] = [];
  for (const tok of rawTokens.slice(0, 28)) {
    const dictHit = TIGRINYA_WORD_PHONETICS[tok];
    if (dictHit) {
      tokenGuides.push(`${tok}: ${dictHit}`);
      continue;
    }

    // Handle number conjunction suffix '-ን' (e.g., ዕስራን -> ዕስራ + n)
    if (tok.endsWith('ን') && tok.length >= 3) {
      const stem = tok.slice(0, -1);
      const stemHit = TIGRINYA_WORD_PHONETICS[stem];
      if (stemHit) {
        const ipa = geezWordToEritreanIpa(tok);
        tokenGuides.push(`${tok} ([${ipa}]): based on ${stem} (${stemHit}) + crisp final /n/`);
        continue;
      }
    }

    if (/[\u1200-\u1357]/.test(tok)) {
      const ipa = geezWordToEritreanIpa(tok);
      if (ipa) {
        tokenGuides.push(`${tok} -> [${ipa}]`);
      }
    }
  }

  if (tokenGuides.length > 0) {
    return `Native Asmara Eritrean Tigrinya articulation: ${tokenGuides.join('; ')}. Keep voiced /ɡ/ firm (never nasal/dropped), preserve pharyngeals /ħ/ & /ʕ/ and ejectives /t͡sʼ, qʼ, tʼ, t͡ʃʼ/, and use zero Amharic or foreign accent.`;
  }

  return 'Native Asmara Eritrean Tigrinya pronunciation without Amharic or foreign accent.';
}
