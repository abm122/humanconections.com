/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuizMimeCard, QuizQuestion } from '../data/quizQuestions';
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

const memCache = new Map<string, TranslatedQuizPayload>();
const inFlight = new Map<string, Promise<TranslatedQuizPayload | null>>();

function getStorageKey(lang: SupportedLanguage, id: string): string {
  return `joyquiz_tr_v1_${lang}_${id}`;
}

function readLocal(lang: SupportedLanguage, id: string): TranslatedQuizPayload | null {
  const key = `${lang}:${id}`;
  const m = memCache.get(key);
  if (m) return m;
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(getStorageKey(lang, id));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TranslatedQuizPayload;
    if (parsed && typeof parsed === 'object') {
      memCache.set(key, parsed);
      return parsed;
    }
  } catch {
    // ignore
  }
  return null;
}

function writeLocal(lang: SupportedLanguage, id: string, payload: TranslatedQuizPayload) {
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
        const json = (await resp.json()) as { ok?: boolean; translated?: TranslatedQuizPayload };
        if (json?.ok && json.translated) {
          writeLocal(lang, cacheId, json.translated);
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
  // Include wordplayJoke presence in cache key since publicQuestion gets wordplayJoke after reveal
  const phaseTag = q.wordplayJoke ? 'rev' : 'ask';
  const cacheId = `${q.id}_${phaseTag}_${q.options.join('|').slice(0, 24)}`;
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
