/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { authService } from './authService';
import { firebasePersistence, isAuthorizedFirebaseAdmin } from './firebasePersistence';
import { ownerControl } from './ownerControl';
import { remoteBingo } from './remoteBingo';
import { sessionTimer } from './sessionTimer';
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
  redemptions: FreePassRedemption[];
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

function getOwnerAuthBody(): Record<string, unknown> {
  const token = ownerControl.getOwnerToken();
  return token ? { ownerToken: token } : {};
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

    const res = await fetch('/api/owner/free-passes/list', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(getOwnerAuthBody()),
    });
    const data = await res.json();
    if (!res.ok || !data?.success) {
      throw new Error(data?.error || 'Kunne ikke hente prøvepass og tilbakemeldinger.');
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
          const syncRes = await fetch('/api/owner/free-passes/sync-from-firebase', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...getOwnerAuthBody(),
              passes: cloudPasses,
              feedback: cloudFeedback,
            }),
          });
          const syncData = await syncRes.json();
          if (syncRes.ok && syncData?.success) {
            serverPasses = Array.isArray(syncData.passes) ? syncData.passes : serverPasses;
            serverFeedback = Array.isArray(syncData.feedback) ? syncData.feedback : serverFeedback;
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
    const res = await fetch('/api/owner/free-passes/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...getOwnerAuthBody(),
        ...params,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data?.success) {
      throw new Error(data?.error || 'Kunne ikke opprette prøvepass.');
    }

    if (isAuthorizedFirebaseAdmin(auth.currentUser) && data.pass) {
      void firebasePersistence.saveTrialPass(data.pass).catch(() => {});
    }

    return {
      pass: data.pass,
      passes: Array.isArray(data.passes) ? data.passes : [],
    };
  }

  public async toggleRevokePass(code: string, isRevoked: boolean): Promise<FreePassRecord[]> {
    const res = await fetch('/api/owner/free-passes/revoke', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...getOwnerAuthBody(),
        code,
        isRevoked,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data?.success) {
      throw new Error(data?.error || 'Kunne ikke oppdatere status på prøvepass.');
    }
    if (isAuthorizedFirebaseAdmin(auth.currentUser) && data.pass) {
      void firebasePersistence.saveTrialPass(data.pass).catch(() => {});
    }
    return Array.isArray(data.passes) ? data.passes : [];
  }

  public async deletePass(code: string): Promise<FreePassRecord[]> {
    const res = await fetch('/api/owner/free-passes/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...getOwnerAuthBody(),
        code,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data?.success) {
      throw new Error(data?.error || 'Kunne ikke slette prøvepass.');
    }
    if (isAuthorizedFirebaseAdmin(auth.currentUser)) {
      void firebasePersistence.deleteTrialPass(code).catch(() => {});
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
    eventTitle: string;
    organizerName: string;
  }> {
    const cleanCode = (rawCode || '').trim().toUpperCase();
    if (!cleanCode) {
      throw new Error('Skriv inn en prøvepass-kode først.');
    }

    const res = await fetch('/api/free-passes/redeem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: cleanCode,
        organizerName: (organizerName || '').trim(),
        deviceId: getOrCreateDeviceId(),
      }),
    });
    const data = await res.json();
    if (!res.ok || !data?.success || !data?.pass) {
      throw new Error(data?.error || 'Ugyldig eller utløpt prøvepass-kode.');
    }

    const pass = data.pass;
    sessionTimer.activateInvitedPassSession(
      Number(pass.durationMinutes) || 60,
      pass.code,
      pass.label,
      pass.eventTitle
    );

    const curUser = authService.getCurrentUser();
    const resolvedName =
      (organizerName && organizerName.trim()) ||
      (curUser.isAuthenticated && curUser.name && curUser.name !== 'Gjest' ? curUser.name : '') ||
      pass.organizerName ||
      'Invitert arrangør';

    const activeUser = authService.ensureAuthenticatedFromPayment(
      resolvedName,
      curUser.email
    );
    remoteBingo.setHostName(activeUser.name);
    remoteBingo.activateHostSession(undefined, activeUser.name);

    return pass;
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
    const res = await fetch('/api/free-passes/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok || !data?.success || !data?.feedback) {
      throw new Error(data?.error || 'Kunne ikke sende tilbakemelding.');
    }
    sessionTimer.markFeedbackSubmittedForPass(params.code);
    return data.feedback;
  }
}

export const freePassService = new FreePassService();
