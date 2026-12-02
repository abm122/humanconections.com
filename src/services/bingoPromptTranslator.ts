/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SupportedLanguage } from './i18n';

const memPromptCache = new Map<string, string>();
const inFlightBatches = new Map<string, Promise<Record<string, string>>>();

function getStorageKey(lang: SupportedLanguage): string {
  return `joybingo_prompts_v1_${lang}`;
}

function hydrateFromStorage(lang: SupportedLanguage): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(getStorageKey(lang));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    if (parsed && typeof parsed === 'object') {
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'string' && v.trim()) {
          memPromptCache.set(`${lang}:${k}`, v);
        }
      }
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

function saveToStorage(lang: SupportedLanguage, updates: Record<string, string>) {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(getStorageKey(lang));
    const existing = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    const merged = { ...existing, ...updates };
    window.localStorage.setItem(getStorageKey(lang), JSON.stringify(merged));
  } catch {
    // ignore storage quota
  }
}

export function getCachedBingoPromptTranslation(
  text: string | undefined | null,
  lang: SupportedLanguage
): string {
  const clean = String(text || '').trim();
  if (!clean || lang === 'en') return clean;
  const cached = memPromptCache.get(`${lang}:${clean}`);
  if (cached) return cached;
  const stored = hydrateFromStorage(lang);
  return stored[clean] || clean;
}

export async function translateBingoPromptsBatch(
  texts: string[],
  lang: SupportedLanguage
): Promise<Record<string, string>> {
  const unique = Array.from(
    new Set(texts.map((t) => String(t || '').trim()).filter(Boolean))
  );
  if (unique.length === 0 || lang === 'en') {
    return Object.fromEntries(unique.map((t) => [t, t]));
  }

  hydrateFromStorage(lang);

  const out: Record<string, string> = {};
  const missing: string[] = [];
  for (const text of unique) {
    const cached = memPromptCache.get(`${lang}:${text}`);
    if (cached) {
      out[text] = cached;
    } else {
      missing.push(text);
    }
  }

  if (missing.length === 0) return out;

  // Split into chunks of 40 lines max
  const chunks: string[][] = [];
  for (let i = 0; i < missing.length; i += 40) {
    chunks.push(missing.slice(i, i + 40));
  }

  for (const chunk of chunks) {
    const flightKey = `${lang}:${chunk.join('|').slice(0, 120)}:${chunk.length}`;
    let pending = inFlightBatches.get(flightKey);
    if (!pending) {
      pending = (async () => {
        try {
          const resp = await fetch('/api/bingo/translate-lines', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lang, lines: chunk }),
          });
          if (!resp.ok) {
            return Object.fromEntries(chunk.map((t) => [t, t]));
          }
          const data = (await resp.json()) as { ok?: boolean; translated?: string[] };
          const translatedArr = Array.isArray(data?.translated) ? data.translated : [];
          const chunkMap: Record<string, string> = {};
          chunk.forEach((orig, idx) => {
            const tr = typeof translatedArr[idx] === 'string' && translatedArr[idx].trim()
              ? translatedArr[idx].trim()
              : orig;
            chunkMap[orig] = tr;
            memPromptCache.set(`${lang}:${orig}`, tr);
          });
          saveToStorage(lang, chunkMap);
          return chunkMap;
        } catch {
          return Object.fromEntries(chunk.map((t) => [t, t]));
        }
      })();
      inFlightBatches.set(flightKey, pending);
      pending.finally(() => {
        inFlightBatches.delete(flightKey);
      });
    }
    const resolved = await pending;
    Object.assign(out, resolved);
  }

  return out;
}
