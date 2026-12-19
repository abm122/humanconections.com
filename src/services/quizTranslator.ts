/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuizMimeCard, QuizQuestion } from '../data/quizQuestions';
import { TIGRINYA_KIDS_TI_MAP } from '../data/quizTigrinyaTiMap';
import { QuizPublicQuestion } from './quizService';
import { SupportedLanguage } from './i18n';

interface TranslatedQuizPayload {
  question?: string;
  options?: string[];
  musicHint?: string;
  wordplayJoke?: string;
  hostAnswerNote?: string;
  samplePlaceholder?: string;
  mimeWord?: string;
  mimeTip?: string;
  mimeCategory?: string;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const FOREIGN_SCRIPT_RE =
  /[\u0590-\u06FF\u0750-\u077F\u08A0-\u08FF\u0900-\u11FF\u1380-\u1FFF\u2E00-\u9FFF\uA000-\uFFFF]/;

const memCache = new Map<string, TranslatedQuizPayload>();
const inFlight = new Map<string, Promise<TranslatedQuizPayload | null>>();

function hashString(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}`;
}

function sanitizeTigrinyaText(value: string): string {
  return String(value || '')
    .replace(/[·•]/g, '፣ ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasForeignScriptInPayload(payload: TranslatedQuizPayload): boolean {
  const parts = [
    payload.question,
    payload.musicHint,
    payload.wordplayJoke,
    payload.hostAnswerNote,
    payload.samplePlaceholder,
    payload.mimeWord,
    payload.mimeTip,
    payload.mimeCategory,
    ...(payload.options || []),
  ];
  return parts.some((p) => typeof p === 'string' && FOREIGN_SCRIPT_RE.test(p));
}

function mapStaticTigrinyaQuestion<T extends QuizQuestion | QuizPublicQuestion>(q: T): T | null {
  const entry = TIGRINYA_KIDS_TI_MAP[q.id];
  if (!entry) return null;

  const mappedOptions = (q.options || []).map((origOpt) => {
    const raw = String(origOpt || '').trim();
    const mapped = entry.optionsByNb[origOpt] ?? entry.optionsByNb[raw];
    return sanitizeTigrinyaText(mapped || raw);
  }) as [string, string, string, string];

  const correctIdx =
    typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex <= 3
      ? q.correctIndex
      : null;
  const answerPrefix =
    correctIdx !== null ? `ቅኑዕ መልሲ (${OPTION_LETTERS[correctIdx]}): ` : 'ቅኑዕ መልሲ፡ ';

  return {
    ...q,
    question: entry.question || q.question,
    options: mappedOptions,
    wordplayJoke: q.wordplayJoke ? entry.wordplayJoke || q.wordplayJoke : q.wordplayJoke,
    ...('hostAnswerNote' in q
      ? {
          hostAnswerNote: entry.hostAnswerNote
            ? `${answerPrefix}${entry.hostAnswerNote}`
            : q.hostAnswerNote,
        }
      : {}),
  };
}

function getStorageKey(lang: SupportedLanguage, id: string): string {
  return `joyquiz_tr_v3_${lang}_${id}`;
}

function readLocal(lang: SupportedLanguage, id: string): TranslatedQuizPayload | null {
  const key = `${lang}:${id}`;
  const m = memCache.get(key);
  if (m) {
    if (lang === 'ti' && hasForeignScriptInPayload(m)) {
      memCache.delete(key);
    } else {
      return m;
    }
  }
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(getStorageKey(lang, id));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TranslatedQuizPayload;
    if (parsed && typeof parsed === 'object') {
      if (lang === 'ti' && hasForeignScriptInPayload(parsed)) {
        window.localStorage.removeItem(getStorageKey(lang, id));
        return null;
      }
      memCache.set(key, parsed);
      return parsed;
    }
  } catch {
    // ignore
  }
  return null;
}

function writeLocal(lang: SupportedLanguage, id: string, payload: TranslatedQuizPayload) {
  if (lang === 'ti' && hasForeignScriptInPayload(payload)) {
    return;
  }
  const key = `${lang}:${id}`;
  memCache.set(key, payload);
  if (memCache.size > 400) {
    const first = memCache.keys().next().value;
    if (first) memCache.delete(first);
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(getStorageKey(lang, id), JSON.stringify(payload));
    } catch {
      // ignore storage quota
    }
  }
}

async function fetchQuizTranslation(
  cacheId: string,
  lang: SupportedLanguage,
  fields: TranslatedQuizPayload
): Promise<TranslatedQuizPayload | null> {
  if (lang === 'nb') return fields;
  const cached = readLocal(lang, cacheId);
  if (cached) return cached;

  const flightKey = `${lang}:${cacheId}`;
  let pending = inFlight.get(flightKey);
  if (!pending) {
    pending = (async () => {
      try {
        const resp = await fetch('/api/quiz/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lang, fields }),
        });
        if (!resp.ok) return null;
        const json = (await resp.json()) as {
          ok?: boolean;
          translated?: TranslatedQuizPayload;
          fallback?: boolean;
        };
        if (json?.ok && json.translated) {
          if (lang === 'ti' && (json.fallback || hasForeignScriptInPayload(json.translated))) {
            return null;
          }
          if (!json.fallback) {
            writeLocal(lang, cacheId, json.translated);
          }
          return json.translated;
        }
        return null;
      } catch {
        return null;
      }
    })();
    inFlight.set(flightKey, pending);
    pending.finally(() => {
      inFlight.delete(flightKey);
    });
  }
  return pending;
}

export async function translateQuizQuestion<T extends QuizQuestion | QuizPublicQuestion>(
  q: T,
  lang: SupportedLanguage
): Promise<T> {
  if (!q || lang === 'nb') return q;

  // For Tigrinya Kids edition, always resolve deterministically from our curated pure-Ge'ez dictionary
  // so shuffled options preserve 100% correct alignment and zero foreign-script corruption can occur.
  if (lang === 'ti') {
    const staticMapped = mapStaticTigrinyaQuestion(q);
    if (staticMapped) return staticMapped;
  }

  // Hash full serialized options + phase so random option shuffles never collide on prefix matches
  const phaseTag = q.wordplayJoke ? 'rev' : 'ask';
  const optSig = hashString(q.options.join('||'));
  const cacheId = `${q.id}_${phaseTag}_${optSig}`;
  const tr = await fetchQuizTranslation(cacheId, lang, {
    question: q.question,
    options: [...q.options],
    musicHint: q.musicHint || '',
    wordplayJoke: q.wordplayJoke || '',
    hostAnswerNote: 'hostAnswerNote' in q ? q.hostAnswerNote : '',
    samplePlaceholder: q.samplePlaceholder || '',
  });
  if (!tr) return q;

  const translatedOptions: [string, string, string, string] = [
    tr.options?.[0] || q.options[0],
    tr.options?.[1] || q.options[1],
    tr.options?.[2] || q.options[2],
    tr.options?.[3] || q.options[3],
  ];

  return {
    ...q,
    question: tr.question || q.question,
    options: translatedOptions,
    musicHint: q.musicHint ? tr.musicHint || q.musicHint : q.musicHint,
    wordplayJoke: q.wordplayJoke ? tr.wordplayJoke || q.wordplayJoke : q.wordplayJoke,
    samplePlaceholder: q.samplePlaceholder
      ? tr.samplePlaceholder || q.samplePlaceholder
      : q.samplePlaceholder,
    ...('hostAnswerNote' in q
      ? { hostAnswerNote: tr.hostAnswerNote || q.hostAnswerNote }
      : {}),
  };
}

function hasLatinWords(text: string): boolean {
  return /[a-zA-ZæøåÆØÅäöÄÖ]{2,}/.test(text);
}

/**
 * Resolves full Tigrinya ('ti') text for both the question and all options so
 * Tigrinya Quiz ALWAYS speaks both question & options in clear Tigrinya even if UI is Norwegian/English.
 */
export async function resolveTigrinyaQuizSpeechData<T extends QuizQuestion | QuizPublicQuestion>(
  q: T
): Promise<{ question: string; options: string[] }> {
  const staticMapped = mapStaticTigrinyaQuestion(q);
  if (staticMapped) {
    return {
      question: staticMapped.question,
      options: [...staticMapped.options],
    };
  }
  const needsQ = hasLatinWords(q.question || '');
  const needsOpts = (q.options || []).some((opt) => hasLatinWords(opt || ''));
  if (!needsQ && !needsOpts) {
    return {
      question: q.question,
      options: [...q.options],
    };
  }
  const translated = await translateQuizQuestion(q, 'ti');
  return {
    question: translated.question || q.question,
    options: [...(translated.options || q.options)],
  };
}

export async function translateMimeCard(
  card: QuizMimeCard,
  lang: SupportedLanguage
): Promise<QuizMimeCard> {
  if (!card || lang === 'nb') return card;
  const tr = await fetchQuizTranslation(`mime_${card.id}`, lang, {
    mimeWord: card.word,
    mimeTip: card.tip,
    mimeCategory: card.category,
  });
  if (!tr) return card;
  return {
    ...card,
    word: tr.mimeWord || card.word,
    tip: tr.mimeTip || card.tip,
    category: tr.mimeCategory || card.category,
  };
}
