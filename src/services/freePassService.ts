/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { authService } from './authService';
import { firebasePersistence, isAuthorizedFirebaseAdmin } from './firebasePersistence';
import { ownerControl } from './ownerControl';
import { quizService } from './quizService';
import { remoteBingo } from './remoteBingo';
import { safeFetchJson, SafeFetchResult } from './safeFetch';
import { sessionTimer } from './sessionTimer';
import { socialSocket } from './socialSocket';
import { auth } from '../firebase';

export interface FreePassRedemption {
  organizerName: string;
  redeemedAt: number;
}

export interface FreePassRecord {
  code: string;
  label: string;
  eventTitle: string;
  organizerName: string;
  durationMinutes: number;
  maxUses: number;
  usedCount: number;
  isRevoked: boolean;
  createdAt: number;
  updatedAt: number;
  expiresAtMs: number;
  firstActivatedAt?: number;
  accessExpiresAtMs?: number;
  redemptions: FreePassRedemption[];
  inviteToken?: string;
}

export class FreePassRedeemError extends Error {
  public reason?: string;
  public requiresPayment: boolean;
  public code?: string;
  public passLabel?: string;

  constructor(
    message: string,
    opts?: { reason?: string; requiresPayment?: boolean; code?: string; passLabel?: string }
  ) {
    super(message);
    this.name = 'FreePassRedeemError';
    this.reason = opts?.reason;
    this.requiresPayment = Boolean(opts?.requiresPayment);
    this.code = opts?.code;
    this.passLabel = opts?.passLabel;
  }
}

export interface OrganizerFeedbackRecord {
  id: string;
  passCode: string;
  eventTitle: string;
  organizerName: string;
  rating: number;
  favoriteGame: string;
  comment: string;
  wouldRecommend: boolean;
  createdAt: number;
}

const DEVICE_ID_KEY = 'joypulse_free_pass_device_id';
const ACTIVE_PASS_SIGNED_TOKEN_KEY = 'joypulse_active_invited_pass_tp';

function getOrCreateDeviceId(): string {
  try {
    if (typeof window === 'undefined') return 'server';
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch {
    return 'browser';
  }
}

function readStoredPassSignedToken(): string {
  try {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem(ACTIVE_PASS_SIGNED_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function writeStoredPassSignedToken(token: string | null) {
  try {
    if (typeof window === 'undefined') return;
    if (!token) {
      localStorage.removeItem(ACTIVE_PASS_SIGNED_TOKEN_KEY);
    } else {
      localStorage.setItem(ACTIVE_PASS_SIGNED_TOKEN_KEY, token);
    }
  } catch {
    // Ignore
  }
}

function parsePassCodeAndToken(
  rawInput: string,
  explicitSignedToken?: string
): { code: string; signedToken: string } {
  const trimmed = (rawInput || '').trim();
  let code = trimmed;
  let signedToken = (explicitSignedToken || '').trim();

  if (trimmed.includes('provepass=') || trimmed.includes('pass=') || /^https?:\/\//i.test(trimmed)) {
    try {
      const parsedUrl = /^https?:\/\//i.test(trimmed)
        ? new URL(trimmed)
        : new URL(trimmed.startsWith('?') ? `https://local.app/${trimmed}` : `https://local.app/?${trimmed}`);
      const urlCode = (parsedUrl.searchParams.get('provepass') || parsedUrl.searchParams.get('pass') || '').trim();
      const urlToken = (parsedUrl.searchParams.get('tp') || '').trim();
      if (urlCode) code = urlCode;
      if (!signedToken && urlToken) signedToken = urlToken;
    } catch {
      // Fall back to direct code string
    }
  }

  return {
    code: code.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24),
    signedToken,
  };
}

function sanitizeInvitedOrganizerName(rawName: string | undefined): string {
  const clean = (rawName || '').trim();
  if (!clean) return '';
  if (
    /eier/i.test(clean) ||
    /admin/i.test(clean) ||
    clean.toLowerCase().includes('adhanom3@gmail.com')
  ) {
    return '';
  }
  return clean;
}

export function isPlaceholderOrganizerName(rawName: string | undefined): boolean {
  const clean = sanitizeInvitedOrganizerName(rawName).toLowerCase();
  if (!clean) return true;
  return clean === 'invitert arrangør' || clean === 'gjest' || clean === 'guest';
}

async function callOwnerFreePassApi<T extends { success?: boolean; error?: string }>(
  url: string,
  extraBody: Record<string, unknown>,
  fallbackError: string
): Promise<SafeFetchResult<T>> {
  let token = await ownerControl.ensureServerOwnerToken();
  let idToken = isAuthorizedFirebaseAdmin(auth.currentUser)
    ? await firebasePersistence.getIdToken()
    : null;
  const unlockedPin = ownerControl.isUnlocked()
    ? (ownerControl.getProfile().pin || '').trim()
    : '';

  const buildHeaders = (bearer: string | null): Record<string, string> =>
    bearer ? { Authorization: `Bearer ${bearer}` } : {};

  const buildBody = (tok: string | null) =>
    JSON.stringify({
      ...(tok ? { ownerToken: tok } : {}),
      ...(unlockedPin ? { pin: unlockedPin } : {}),
      ...extraBody,
    });

  let result = await safeFetchJson<T>(
    url,
    {
      method: 'POST',
      headers: buildHeaders(idToken),
      body: buildBody(token),
    },
    { retries: 4, fallbackError }
  );

  if (result.status === 403 && ownerControl.isUnlocked()) {
    const refreshedToken = await ownerControl.ensureServerOwnerToken(true);
    const refreshedIdToken = isAuthorizedFirebaseAdmin(auth.currentUser)
      ? await firebasePersistence.getIdToken()
      : idToken;
    if (refreshedToken || (refreshedIdToken && refreshedIdToken !== idToken)) {
      token = refreshedToken || token;
      idToken = refreshedIdToken;
      result = await safeFetchJson<T>(
        url,
        {
          method: 'POST',
          headers: buildHeaders(idToken),
          body: buildBody(token),
        },
        { retries: 3, fallbackError }
      );
    }
  }

  return result;
}

class FreePassService {
  public buildInviteUrl(code: string, inviteToken?: string): string {
    const baseQuery = `?provepass=${encodeURIComponent(code)}${
      inviteToken ? `&tp=${encodeURIComponent(inviteToken)}` : ''
    }`;
    if (typeof window === 'undefined') return baseQuery;
    return `${window.location.origin}/${baseQuery}`;
  }

  public buildInviteMessage(
    pass: Pick<FreePassRecord, 'code' | 'label' | 'eventTitle' | 'organizerName' | 'maxUses' | 'inviteToken'>
  ): string {
    const link = this.buildInviteUrl(pass.code, pass.inviteToken);
    const safeInvitee = sanitizeInvitedOrganizerName(pass.organizerName);
    const greeting = safeInvitee ? `Hei ${safeInvitee}!` : 'Hei!';
    const eventNote = pass.eventTitle ? ` til "${pass.eventTitle}"` : '';
    const singleUseHint = Number(pass.maxUses) <= 1 ? 'engangs-prøvepass' : 'prøvepass';
    return `${greeting} Her er et gratis ${singleUseHint} (${pass.label})${eventNote} slik at du kan teste alle spillene i Injoy Together som arrangør:\n\n🔗 Åpne direkte med denne lenken:\n${link}\n\n🔑 Eller skriv inn koden i appen: ${pass.code}\n\n⏱️ Når den tildelte prøvetiden er utløpt, kreves innlogging og betaling for videre bruk.`;
  }

  public async listPassesAndFeedback(): Promise<{
    passes: FreePassRecord[];
    feedback: OrganizerFeedbackRecord[];
  }> {
    let serverPasses: FreePassRecord[] = [];
    let serverFeedback: OrganizerFeedbackRecord[] = [];

    const res = await callOwnerFreePassApi<{
      success?: boolean;
      error?: string;
      passes?: FreePassRecord[];
      feedback?: OrganizerFeedbackRecord[];
    }>(
      '/api/owner/free-passes/list',
      {},
      'Kunne ikke hente prøvepass og tilbakemeldinger.'
    );
    const data = res.data;
    if (!res.ok || !data?.success) {
      throw new Error(data?.error || res.errorMessage || 'Kunne ikke hente prøvepass og tilbakemeldinger.');
    }
    serverPasses = Array.isArray(data.passes) ? data.passes : [];
    serverFeedback = Array.isArray(data.feedback) ? data.feedback : [];

    // Sync bidirectionally with Firestore if admin Google account is signed in
    if (isAuthorizedFirebaseAdmin(auth.currentUser)) {
      try {
        const [cloudPasses, cloudFeedback] = await Promise.all([
          firebasePersistence.fetchOwnerTrialPasses(),
          firebasePersistence.fetchOwnerOrganizerFeedback(),
        ]);

        if (cloudPasses.length > 0 || cloudFeedback.length > 0) {
          const syncRes = await callOwnerFreePassApi<{
            success?: boolean;
            error?: string;
            passes?: FreePassRecord[];
            feedback?: OrganizerFeedbackRecord[];
          }>(
            '/api/owner/free-passes/sync-from-firebase',
            {
              passes: cloudPasses,
              feedback: cloudFeedback,
            },
            'Kunne ikke synkronisere prøvepass.'
          );
          if (syncRes.ok && syncRes.data?.success) {
            serverPasses = Array.isArray(syncRes.data.passes) ? syncRes.data.passes : serverPasses;
            serverFeedback = Array.isArray(syncRes.data.feedback) ? syncRes.data.feedback : serverFeedback;
          }
        }

        const cloudPassMap = new Map(cloudPasses.map((cp) => [cp.code, cp]));
        const cloudFeedbackIds = new Set(cloudFeedback.map((cf) => cf.id));

        const passesToSave = serverPasses
          .map((p) => {
            const effectiveExpiresAtMs =
              typeof p.accessExpiresAtMs === 'number' && p.accessExpiresAtMs > 0
                ? Math.min(p.expiresAtMs, p.accessExpiresAtMs)
                : p.expiresAtMs;
            return { ...p, expiresAtMs: effectiveExpiresAtMs };
          })
          .filter((p) => {
            const cp = cloudPassMap.get(p.code);
            if (!cp) return true;
            return (
              cp.isRevoked !== p.isRevoked ||
              cp.usedCount !== p.usedCount ||
              cp.expiresAtMs !== p.expiresAtMs ||
              cp.label !== p.label ||
              (cp.eventTitle || '') !== (p.eventTitle || '') ||
              (cp.organizerName || '') !== (p.organizerName || '')
            );
          });

        const feedbackToSave = serverFeedback.filter((f) => !cloudFeedbackIds.has(f.id));

        if (passesToSave.length > 0 || feedbackToSave.length > 0) {
          await Promise.all([
            ...passesToSave.map((p) => firebasePersistence.saveTrialPass(p)),
            ...feedbackToSave.map((f) => firebasePersistence.saveOrganizerFeedback(f)),
          ]);
        }
      } catch {
        // Keep server results if cloud backup is offline
      }
    }

    return { passes: serverPasses, feedback: serverFeedback };
  }

  public async createPass(params: {
    durationMinutes: number;
    label: string;
    eventTitle?: string;
    organizerName?: string;
    maxUses?: number;
    customCode?: string;
    validDays?: number;
  }): Promise<{ pass: FreePassRecord; passes: FreePassRecord[] }> {
    const cleanParams = {
      ...params,
      organizerName: sanitizeInvitedOrganizerName(params.organizerName),
    };
    const res = await callOwnerFreePassApi<{
      success?: boolean;
      error?: string;
      pass?: FreePassRecord;
      passes?: FreePassRecord[];
    }>(
      '/api/owner/free-passes/create',
      cleanParams,
      'Kunne ikke opprette prøvepass.'
    );
    const data = res.data;
    if (!res.ok || !data?.success || !data.pass) {
      throw new Error(data?.error || res.errorMessage || 'Kunne ikke opprette prøvepass.');
    }

    if (isAuthorizedFirebaseAdmin(auth.currentUser) && data.pass) {
      try {
        await firebasePersistence.saveTrialPass(data.pass);
      } catch {
        // Keep server pass even if Firestore backup fails
      }
    }

    return {
      pass: data.pass,
      passes: Array.isArray(data.passes) ? data.passes : [data.pass],
    };
  }

  public async toggleRevokePass(code: string, isRevoked: boolean): Promise<FreePassRecord[]> {
    const res = await callOwnerFreePassApi<{
      success?: boolean;
      error?: string;
      pass?: FreePassRecord;
      passes?: FreePassRecord[];
    }>(
      '/api/owner/free-passes/revoke',
      { code, isRevoked },
      'Kunne ikke oppdatere status på prøvepass.'
    );
    const data = res.data;
    if (!res.ok || !data?.success) {
      throw new Error(data?.error || res.errorMessage || 'Kunne ikke oppdatere status på prøvepass.');
    }
    if (isAuthorizedFirebaseAdmin(auth.currentUser) && data.pass) {
      try {
        await firebasePersistence.saveTrialPass(data.pass);
      } catch {
        // Keep server state even if Firestore backup fails
      }
    }
    return Array.isArray(data.passes) ? data.passes : [];
  }

  public async deletePass(code: string): Promise<FreePassRecord[]> {
    const res = await callOwnerFreePassApi<{
      success?: boolean;
      error?: string;
      passes?: FreePassRecord[];
    }>(
      '/api/owner/free-passes/delete',
      { code },
      'Kunne ikke slette prøvepass.'
    );
    const data = res.data;
    if (!res.ok || !data?.success) {
      throw new Error(data?.error || res.errorMessage || 'Kunne ikke slette prøvepass.');
    }
    if (isAuthorizedFirebaseAdmin(auth.currentUser)) {
      try {
        await firebasePersistence.deleteTrialPass(code);
      } catch {
        // Keep server state even if Firestore backup fails
      }
    }
    return Array.isArray(data.passes) ? data.passes : [];
  }

  public async previewPass(
    rawCode: string,
    explicitSignedToken?: string
  ): Promise<{
    valid: boolean;
    code: string;
    signedToken?: string;
    reason?: string;
    requiresPayment?: boolean;
    passLabel?: string;
    error?: string;
    alreadyActivated?: boolean;
    pass?: {
      code: string;
      label: string;
      durationMinutes: number;
      accessExpiresAtMs?: number;
      remainingMs?: number;
      eventTitle: string;
      organizerName: string;
      latestOrganizerName: string;
    };
  }> {
    const { code: cleanCode, signedToken } = parsePassCodeAndToken(rawCode, explicitSignedToken);
    if (!cleanCode) {
      return {
        valid: false,
        code: '',
        reason: 'deleted',
        requiresPayment: false,
        error: 'Ugyldig prøvepass-kode.',
      };
    }

    ownerControl.suppressAutoUnlockForTrialPass();

    const res = await safeFetchJson<{
      success?: boolean;
      valid?: boolean;
      reason?: string;
      requiresPayment?: boolean;
      passLabel?: string;
      error?: string;
      alreadyActivated?: boolean;
      pass?: {
        code: string;
        label: string;
        durationMinutes: number;
        accessExpiresAtMs?: number;
        remainingMs?: number;
        eventTitle?: string;
        organizerName?: string;
        latestOrganizerName?: string;
      };
    }>(
      '/api/free-passes/status',
      {
        method: 'POST',
        body: JSON.stringify({
          code: cleanCode,
          deviceId: getOrCreateDeviceId(),
          ...(signedToken ? { signedToken } : {}),
        }),
      },
      {
        retries: 4,
        fallbackError:
          'Kunne ikke kontakte serveren akkurat nå. Prøv igjen om et øyeblikk.',
      }
    );

    const data = res.data;
    if (res.isHtmlOrNonJson || !data) {
      return {
        valid: false,
        code: cleanCode,
        signedToken: signedToken || undefined,
        reason: 'temporary_unavailable',
        requiresPayment: false,
        error:
          res.errorMessage ||
          'Serveren kobler til på nytt. Skriv inn navnet ditt og prøv å starte om et øyeblikk.',
      };
    }

    if (!res.ok || data.valid === false || !data.pass) {
      return {
        valid: false,
        code: cleanCode,
        signedToken: signedToken || undefined,
        reason: data.reason || 'revoked',
        requiresPayment: Boolean(data.requiresPayment),
        passLabel: data.passLabel,
        error: data.error || res.errorMessage || 'Ugyldig eller utløpt prøvepass.',
      };
    }

    if (signedToken) {
      writeStoredPassSignedToken(signedToken);
    }

    return {
      valid: true,
      code: data.pass.code,
      signedToken: signedToken || undefined,
      alreadyActivated: Boolean(data.alreadyActivated),
      pass: {
        code: data.pass.code,
        label: data.pass.label,
        durationMinutes: Number(data.pass.durationMinutes) || 60,
        accessExpiresAtMs:
          typeof data.pass.accessExpiresAtMs === 'number' ? data.pass.accessExpiresAtMs : undefined,
        remainingMs:
          typeof data.pass.remainingMs === 'number' ? data.pass.remainingMs : undefined,
        eventTitle: data.pass.eventTitle || '',
        organizerName: sanitizeInvitedOrganizerName(data.pass.organizerName),
        latestOrganizerName: sanitizeInvitedOrganizerName(data.pass.latestOrganizerName),
      },
    };
  }

  public async redeemPass(
    rawCode: string,
    organizerName?: string,
    explicitSignedToken?: string
  ): Promise<{
    code: string;
    label: string;
    durationMinutes: number;
    accessExpiresAtMs?: number;
    eventTitle: string;
    organizerName: string;
  }> {
    const { code: cleanCode, signedToken } = parsePassCodeAndToken(rawCode, explicitSignedToken);
    if (!cleanCode) {
      throw new FreePassRedeemError('Skriv inn en prøvepass-kode først.');
    }

    // Prøvepass-økter skal aldri arve eier-/admin-tilgang eller eierdetaljer fra annen fane eller Google-økt
    ownerControl.suppressAutoUnlockForTrialPass();
    const safeInputName = sanitizeInvitedOrganizerName(organizerName);

    const res = await safeFetchJson<{
      success?: boolean;
      error?: string;
      reason?: string;
      requiresPayment?: boolean;
      passLabel?: string;
      serverNowMs?: number;
      pass?: {
        code: string;
        label: string;
        durationMinutes: number;
        accessExpiresAtMs?: number;
        remainingMs?: number;
        serverNowMs?: number;
        eventTitle: string;
        organizerName: string;
      };
    }>(
      '/api/free-passes/redeem',
      {
        method: 'POST',
        body: JSON.stringify({
          code: cleanCode,
          organizerName: safeInputName,
          deviceId: getOrCreateDeviceId(),
          ...(signedToken ? { signedToken } : {}),
        }),
      },
      {
        retries: 4,
        fallbackError:
          'Kunne ikke aktivere prøvepasset akkurat nå (midlertidig serverrespons). Prøv igjen om et øyeblikk.',
      }
    );

    const data = res.data;
    if (res.isHtmlOrNonJson || !data) {
      throw new FreePassRedeemError(
        res.errorMessage ||
          'Serveren kobler til på nytt. Vent noen sekunder og prøv å aktivere lenken på nytt.',
        {
          reason: 'temporary_unavailable',
          requiresPayment: false,
          code: cleanCode,
        }
      );
    }

    if (!res.ok || !data.success || !data.pass) {
      const requiresPayment = Boolean(data.requiresPayment);
      if (requiresPayment) {
        if (authService.getCurrentUser().role === 'host') {
          authService.logout();
        }
        sessionTimer.markInvitedPassExpiredRequiringPayment(cleanCode, data.passLabel);
      } else if (
        sessionTimer.getInvitedPassCode() === cleanCode ||
        sessionTimer.getActiveInvitedPassCode() === cleanCode
      ) {
        sessionTimer.revokeInvitedPassSession();
        if (authService.getCurrentUser().role === 'host') {
          authService.logout();
        }
      }
      throw new FreePassRedeemError(
        data.error || res.errorMessage || 'Ugyldig eller utløpt prøvepass-kode.',
        {
          reason: data.reason,
          requiresPayment,
          code: cleanCode,
          passLabel: data.passLabel,
        }
      );
    }

    const pass = data.pass;
    if (signedToken) {
      writeStoredPassSignedToken(signedToken);
    }
    const resolvedRemainingMs =
      typeof pass.remainingMs === 'number' && Number.isFinite(pass.remainingMs)
        ? pass.remainingMs
        : typeof pass.accessExpiresAtMs === 'number' && typeof (pass.serverNowMs ?? data.serverNowMs) === 'number'
        ? Math.max(0, pass.accessExpiresAtMs - Number(pass.serverNowMs ?? data.serverNowMs))
        : undefined;

    sessionTimer.activateInvitedPassSession(
      Number(pass.durationMinutes) || 60,
      pass.code,
      pass.label,
      pass.eventTitle,
      typeof pass.accessExpiresAtMs === 'number' ? pass.accessExpiresAtMs : undefined,
      resolvedRemainingMs
    );

    if (remoteBingo.getIsRemotePlayer()) {
      remoteBingo.leaveRemoteSession();
    }
    if (quizService.getIsRemoteParticipant()) {
      quizService.leaveQuiz();
    }
    sessionTimer.setRemoteAccessGranted(false);

    const curUser = authService.getCurrentUser();
    const nonOwnerExistingName =
      curUser.isAuthenticated && curUser.role !== 'owner'
        ? sanitizeInvitedOrganizerName(curUser.name === 'Gjest' ? '' : curUser.name)
        : '';
    const nonOwnerExistingEmail =
      curUser.role !== 'owner' &&
      curUser.email &&
      !curUser.email.toLowerCase().includes('adhanom3@gmail.com')
        ? curUser.email
        : '';

    const resolvedName =
      safeInputName ||
      nonOwnerExistingName ||
      sanitizeInvitedOrganizerName(pass.organizerName) ||
      'Invitert arrangør';

    const activeUser = authService.activateInvitedOrganizerSession(
      resolvedName,
      nonOwnerExistingEmail
    );
    socialSocket.updateProfile(activeUser.name);
    remoteBingo.setHostName(activeUser.name);
    remoteBingo.activateHostSession(undefined, activeUser.name);

    return {
      ...pass,
      organizerName: resolvedName,
    };
  }

  public async verifyActivePassStatus(): Promise<{
    active: boolean;
    code: string | null;
    reason?: string;
    requiresPayment?: boolean;
    passLabel?: string;
    error?: string;
  }> {
    const activeCode = sessionTimer.getActiveInvitedPassCode();
    if (!activeCode || ownerControl.isUnlocked()) {
      return { active: true, code: activeCode };
    }
    try {
      const signedToken = readStoredPassSignedToken();
      const res = await safeFetchJson<{
        valid?: boolean;
        reason?: string;
        requiresPayment?: boolean;
        passLabel?: string;
        error?: string;
        serverNowMs?: number;
        pass?: { accessExpiresAtMs?: number; remainingMs?: number; serverNowMs?: number };
      }>(
        '/api/free-passes/status',
        {
          method: 'POST',
          body: JSON.stringify({
            code: activeCode,
            deviceId: getOrCreateDeviceId(),
            ...(signedToken ? { signedToken } : {}),
          }),
        },
        { retries: 2 }
      );
      const data = res.data;
      if (res.ok && data && data.valid === false) {
        return {
          active: false,
          code: activeCode,
          reason: typeof data.reason === 'string' ? data.reason : 'revoked',
          requiresPayment: Boolean(data.requiresPayment),
          passLabel: typeof data.passLabel === 'string' ? data.passLabel : undefined,
          error: typeof data.error === 'string' ? data.error : 'Prøvepasset er deaktivert av eier.',
        };
      }
      if (res.ok && data?.valid && typeof data?.pass?.accessExpiresAtMs === 'number') {
        const syncedRemaining =
          typeof data.pass.remainingMs === 'number' && Number.isFinite(data.pass.remainingMs)
            ? data.pass.remainingMs
            : typeof (data.pass.serverNowMs ?? data.serverNowMs) === 'number'
            ? Math.max(0, data.pass.accessExpiresAtMs - Number(data.pass.serverNowMs ?? data.serverNowMs))
            : undefined;
        sessionTimer.syncInvitedPassExpiry(data.pass.accessExpiresAtMs, syncedRemaining);
      }
      return { active: true, code: activeCode };
    } catch {
      return { active: true, code: activeCode };
    }
  }

  public async submitFeedback(params: {
    code: string;
    organizerName: string;
    rating: number;
    favoriteGame: string;
    comment: string;
    wouldRecommend: boolean;
    eventTitle?: string;
  }): Promise<OrganizerFeedbackRecord> {
    const res = await safeFetchJson<{
      success?: boolean;
      error?: string;
      feedback?: OrganizerFeedbackRecord;
    }>(
      '/api/free-passes/feedback',
      {
        method: 'POST',
        body: JSON.stringify(params),
      },
      {
        retries: 3,
        fallbackError: 'Kunne ikke sende tilbakemelding akkurat nå.',
      }
    );
    const data = res.data;
    if (!res.ok || !data?.success || !data?.feedback) {
      throw new Error(data?.error || res.errorMessage || 'Kunne ikke sende tilbakemelding.');
    }
    sessionTimer.markFeedbackSubmittedForPass(params.code);
    return data.feedback;
  }
}

export const freePassService = new FreePassService();
