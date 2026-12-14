/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SafeFetchResult<T = any> {
  ok: boolean;
  status: number;
  data: T | null;
  isHtmlOrNonJson: boolean;
  errorMessage?: string;
}

const TRANSIENT_STATUS_CODES = new Set([429, 500, 502, 503, 504]);
const RETRY_DELAYS_MS = [450, 900, 1600, 2500];

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function pingHealthWarmup(): Promise<void> {
  try {
    await fetch('/api/health', { method: 'GET', cache: 'no-store' });
  } catch {
    // Ignore warmup ping failures
  }
}

function looksLikeHtml(text: string, contentType: string | null): boolean {
  const trimmed = text.trimStart().toLowerCase();
  if (
    trimmed.startsWith('<!doctype') ||
    trimmed.startsWith('<html') ||
    trimmed.startsWith('<head') ||
    trimmed.startsWith('<body') ||
    trimmed.startsWith('<')
  ) {
    return true;
  }
  if (contentType && contentType.toLowerCase().includes('text/html') && !trimmed.startsWith('{') && !trimmed.startsWith('[')) {
    return true;
  }
  return false;
}

/**
 * Robust JSON fetch helper that never throws raw
 * "SyntaxError: Unexpected token '<', \"<html><hea...\" is not valid JSON".
 * Automatically retries transient proxy/container warmup HTML or 5xx responses.
 */
export async function safeFetchJson<T = any>(
  url: string,
  init: RequestInit = {},
  options?: {
    retries?: number;
    fallbackError?: string;
  }
): Promise<SafeFetchResult<T>> {
  const maxRetries = Math.max(0, options?.retries ?? 4);
  const fallbackError =
    options?.fallbackError ||
    'Serveren svarte med en midlertidig feil. Vent et øyeblikk og prøv igjen.';

  let lastResult: SafeFetchResult<T> = {
    ok: false,
    status: 0,
    data: null,
    isHtmlOrNonJson: false,
    errorMessage: 'Nettverksfeil: Fikk ikke kontakt med serveren. Prøv igjen om et øyeblikk.',
  };

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const mergedHeaders = new Headers(init.headers || {});
      if (!mergedHeaders.has('Accept')) {
        mergedHeaders.set('Accept', 'application/json');
      }
      if (init.body && !mergedHeaders.has('Content-Type')) {
        mergedHeaders.set('Content-Type', 'application/json');
      }

      const res = await fetch(url, {
        ...init,
        cache: 'no-store',
        headers: mergedHeaders,
      });

      const contentType = res.headers.get('content-type');
      const rawText = await res.text();
      const trimmed = rawText.trim();

      if (!trimmed) {
        lastResult = {
          ok: res.ok,
          status: res.status,
          data: null,
          isHtmlOrNonJson: !res.ok,
          errorMessage: res.ok ? undefined : fallbackError,
        };
        if (attempt < maxRetries && (!res.ok || TRANSIENT_STATUS_CODES.has(res.status))) {
          await wait(RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)]);
          continue;
        }
        return lastResult;
      }

      if (looksLikeHtml(trimmed, contentType)) {
        lastResult = {
          ok: false,
          status: res.status || 503,
          data: null,
          isHtmlOrNonJson: true,
          errorMessage:
            'Serveren holder på å koble til eller starter opp igjen. Prøv på nytt om noen sekunder.',
        };
        if (attempt < maxRetries) {
          await wait(RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)]);
          await pingHealthWarmup();
          continue;
        }
        return lastResult;
      }

      let parsed: any = null;
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        lastResult = {
          ok: false,
          status: res.status || 502,
          data: null,
          isHtmlOrNonJson: true,
          errorMessage: fallbackError,
        };
        if (attempt < maxRetries) {
          await wait(RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)]);
          continue;
        }
        return lastResult;
      }

      if (!res.ok && TRANSIENT_STATUS_CODES.has(res.status) && attempt < maxRetries) {
        lastResult = {
          ok: false,
          status: res.status,
          data: parsed as T,
          isHtmlOrNonJson: false,
          errorMessage: parsed?.error || parsed?.message || fallbackError,
        };
        await wait(RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)]);
        continue;
      }

      return {
        ok: res.ok,
        status: res.status,
        data: parsed as T,
        isHtmlOrNonJson: false,
        errorMessage: res.ok
          ? undefined
          : parsed?.error || parsed?.message || fallbackError,
      };
    } catch {
      lastResult = {
        ok: false,
        status: 0,
        data: null,
        isHtmlOrNonJson: false,
        errorMessage: 'Midlertidig nettverksfeil mot serveren. Sjekk tilkoblingen og prøv igjen.',
      };
      if (attempt < maxRetries) {
        await wait(RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)]);
        await pingHealthWarmup();
        continue;
      }
    }
  }

  return lastResult;
}
