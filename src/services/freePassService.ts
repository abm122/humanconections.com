/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { authService } from './authService';
import { firebasePersistence, isAuthorizedFirebaseAdmin } from './firebasePersistence';
import { ownerControl } from './ownerControl';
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

async function callOwnerFreePassApi<T extends { success?: boolean; error?: string }>(
  url: string,
  extraBody: Record<string, unknown>,
  fallbackError: string
): Promise<SafeFetchResult<T>> {
  let token = await ownerControl.ensureServerOwnerToken();
  const buildBody = (tok: string | null) =>
    JSON.stringify({
      ...(tok ? { ownerToken: tok } : {}),
      ...extraBody,
    });

  let result = await safeFetchJson<T>(
    url,
    {
      method: 'POST',
      body: buildBody(token),
    },
    { retries: 3, fallbackError }
  );

  if (result.status === 403 && ownerControl.isUnlocked()) {
    const refreshedToken = await ownerControl.ensureServerOwnerToken(true);
    if (refreshedToken && refreshedToken !== token) {
      token = refreshedToken;
      result = await safeFetchJson<T>(
        url,
        {
          method: 'POST',
          body: buildBody(token),
        },
        { retries: 2, fallbackError }
      );
    }
  }

  return result;
}

class FreePassService {
  public buildInviteUrl(code: string): string {
    if (typeof window === 'undefined') return `?provepass=${encodeURIComponent(code)}`;
    return `${window.location.origin}/?provepass=${encodeURIComponent(code)}`;
  }

  public buildInviteMessage(pass: Pick<FreePassRecord, 'code' | 'label' | 'eventTitle' | 'organizerName'>): string {
    const link = this.buildInviteUrl(pass.code);
    const greeting = pass.organizerName ? `Hei ${pass.organizerName}!` : 'Hei!';
    const eventNote = pass.eventTitle ? ` til "${pass.eventTitle}"` : '';
    return `${greeting} Her er et gratis prøvepass (${pass.label})${eventNote} slik at du kan teste alle spillene i Injoy Together som arrangør – mot at du sender en kort tilbakemelding etterpå:\n\n🔗 Åpne direkte med denne lenken:\n${link}\n\n🔑 Eller skriv inn prøvepass-koden i appen: ${pass.code}`;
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

        await Promise.all([
          ...serverPasses.map((p) => firebasePersistence.saveTrialPass(p)),
          ...serverFeedback.map((f) => firebasePersistence.saveOrganizerFeedback(f)),
        ]);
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
    const res = await callOwnerFreePassApi<{
      success?: boolean;
      error?: string;
      pass?: FreePassRecord;
      passes?: FreePassRecord[];
    }>(
      '/api/owner/free-passes/create',
      { ...params },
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
      passes: Array.isArray(data.passes) ? data.passes : [],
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

  public async redeemPass(
    rawCode: string,
    organizerName?: string
  ): Promise<{
    code: string;
    label: string;
    durationMinutes: number;
    accessExpiresAtMs?: number;
    eventTitle: string;
    organizerName: string;
  }> {
    const cleanCode = (rawCode || '').trim().toUpperCase();
    if (!cleanCode) {
      throw new FreePassRedeemError('Skriv inn en prøvepass-kode først.');
    }

    // Prøvepass-økter skal aldri arve eier-/admin-tilgang fra annen fane eller Google-økt
    ownerControl.suppressAutoUnlockForTrialPass();

    const res = await safeFetchJson<{
      success?: boolean;
      error?: string;
      reason?: string;
      requiresPayment?: boolean;
      passLabel?: string;
      pass?: {
        code: string;
        label: string;
        durationMinutes: number;
        accessExpiresAtMs?: number;
        eventTitle: string;
        organizerName: string;
      };
    }>(
      '/api/free-passes/redeem',
      {
        method: 'POST',
        body: JSON.stringify({
          code: cleanCode,
          organizerName: (organizerName || '').trim(),
          deviceId: getOrCreateDeviceId(),
        }),
      },
      {
        retries: 3,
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
    sessionTimer.activateInvitedPassSession(
      Number(pass.durationMinutes) || 60,
      pass.code,
      pass.label,
      pass.eventTitle,
      typeof pass.accessExpiresAtMs === 'number' ? pass.accessExpiresAtMs : undefined
    );

    const curUser = authService.getCurrentUser();
    const nonOwnerExistingName =
      curUser.isAuthenticated &&
      curUser.role !== 'owner' &&
      curUser.name &&
      curUser.name !== 'Gjest' &&
      !/eier/i.test(curUser.name)
        ? curUser.name
        : '';
    const nonOwnerExistingEmail = curUser.role !== 'owner' ? curUser.email : '';

    const resolvedName =
      (organizerName && organizerName.trim()) ||
      nonOwnerExistingName ||
      pass.organizerName ||
      'Invitert arrangør';

    const activeUser = authService.activateInvitedOrganizerSession(
      resolvedName,
      nonOwnerExistingEmail
    );
    socialSocket.updateProfile(activeUser.name);
    remoteBingo.setHostName(activeUser.name);
    remoteBingo.activateHostSession(undefined, activeUser.name);

    return pass;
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
      const res = await safeFetchJson<{
        valid?: boolean;
        reason?: string;
        requiresPayment?: boolean;
        passLabel?: string;
        error?: string;
        pass?: { accessExpiresAtMs?: number };
      }>(
        '/api/free-passes/status',
        {
          method: 'POST',
          body: JSON.stringify({ code: activeCode, deviceId: getOrCreateDeviceId() }),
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
        sessionTimer.syncInvitedPassExpiry(data.pass.accessExpiresAtMs);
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
