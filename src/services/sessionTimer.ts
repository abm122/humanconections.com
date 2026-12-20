/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ownerControl } from './ownerControl';

export interface SessionInfo {
  startTime: number;
  maxDurationMinutes: number; // Dynamisk: 20 minutter, 1 time, 2 timer, etc.
  isExpired: boolean;
  isExtended: boolean;
  extendedByMinutes: number;
  hasPaidAccess: boolean; // Krever betaling for at spillere/vert kan starte
  isTrial?: boolean; // 10 minutters gratis prøvespill på alle spill for nye brukere
  invitedPassCode?: string; // Invitert arrangør-prøvepass fra eier (1t, 2t, en kveld)
  invitedPassEventTitle?: string;
  accessExpiresAtMs?: number; // Eksakt server-utløpstidspunkt for invitert prøvepass
  packageLabel?: string; // F.eks. "10 min prøvespill", "20 min prøvetid", "1 time", "2 timer"
  lastRenewalTime?: number;
  isPaused?: boolean;
  pausedAt?: number;
  totalPausedMs?: number;
  version?: string;
}

const CURRENT_VERSION = '2026.3.3_DYNAMIC_EXACT_DURATION';
const VERSION_LOCK_KEY = 'joypulse_version_lock';
const SESSION_STORAGE_KEY = 'joypulse_event_session';
const TRIAL_USED_KEY = 'joypulse_trial_used';
const TRIAL_ACTIVE_UNTIL_KEY = 'joypulse_trial_active_until';
const TRIAL_COOLDOWN_UNTIL_KEY = 'joypulse_trial_cooldown_until';
const TRIAL_COOLDOWN_MINUTES = 30;
const TRIAL_COOLDOWN_MS = TRIAL_COOLDOWN_MINUTES * 60 * 1000;
const FEEDBACK_SUBMITTED_PASSES_KEY = 'joypulse_feedback_submitted_passes';
const EXPIRED_INVITED_PASS_LOCK_KEY = 'joypulse_expired_invited_pass_lock';
const DEFAULT_MAX_MINUTES = 60; // Standard 1 time hvis uspesifisert

class SessionTimerService {
  private session: SessionInfo;
  private timerInterval: number | null = null;
  private listeners: Set<() => void> = new Set();
  private remoteAccessGranted: boolean = false;
  private lastExpiredWasTrial: boolean = false;
  private lastExpiredInvitedPassCode: string | null = null;

  constructor() {
    this.session = this.loadSession();
    this.startTicker();
    ownerControl.subscribe(() => {
      this.notify();
    });
  }

  public isOwnerUnlimited(): boolean {
    return ownerControl.isUnlocked();
  }

  private readStorageNumber(key: string): number {
    try {
      if (typeof window === 'undefined') return 0;
      const raw = localStorage.getItem(key);
      if (!raw) return 0;
      const num = Number(raw);
      return Number.isFinite(num) && num > 0 ? num : 0;
    } catch {
      return 0;
    }
  }

  private writeStorageNumber(key: string, value: number | null) {
    try {
      if (typeof window === 'undefined') return;
      if (value === null || !Number.isFinite(value) || value <= 0) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, String(Math.floor(value)));
      }
    } catch {
      // Ignore
    }
  }

  private readExpiredInvitedPassLock(): { code: string; label?: string; expiredAt: number } | null {
    try {
      if (typeof window === 'undefined') return null;
      const raw = localStorage.getItem(EXPIRED_INVITED_PASS_LOCK_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.code === 'string' && parsed.code.trim()) {
        return {
          code: parsed.code.trim().toUpperCase(),
          label: typeof parsed.label === 'string' ? parsed.label : undefined,
          expiredAt: Number(parsed.expiredAt) || Date.now(),
        };
      }
    } catch {
      // Ignore
    }
    return null;
  }

  private writeExpiredInvitedPassLock(code: string | null, label?: string) {
    try {
      if (typeof window === 'undefined') return;
      if (!code || !code.trim()) {
        localStorage.removeItem(EXPIRED_INVITED_PASS_LOCK_KEY);
      } else {
        localStorage.setItem(
          EXPIRED_INVITED_PASS_LOCK_KEY,
          JSON.stringify({
            code: code.trim().toUpperCase(),
            label: label || undefined,
            expiredAt: Date.now(),
          })
        );
      }
    } catch {
      // Ignore
    }
  }

  private recordTrialCooldown(expiredAtMs: number) {
    this.writeStorageNumber(TRIAL_ACTIVE_UNTIL_KEY, null);
    const cooldownUntil = expiredAtMs + TRIAL_COOLDOWN_MS;
    if (cooldownUntil > Date.now()) {
      this.writeStorageNumber(TRIAL_COOLDOWN_UNTIL_KEY, cooldownUntil);
    } else {
      this.writeStorageNumber(TRIAL_COOLDOWN_UNTIL_KEY, null);
    }
  }

  private syncTrialLifecycle() {
    const now = Date.now();
    const activeUntil = this.readStorageNumber(TRIAL_ACTIVE_UNTIL_KEY);
    if (activeUntil > 0 && now >= activeUntil) {
      const isActivelyPausedTrial =
        Boolean(this.session?.hasPaidAccess) &&
        Boolean(this.session?.isTrial) &&
        Boolean(this.session?.isPaused);
      if (!isActivelyPausedTrial) {
        this.recordTrialCooldown(activeUntil);
      }
    }

    const cooldownUntil = this.readStorageNumber(TRIAL_COOLDOWN_UNTIL_KEY);
    if (cooldownUntil > 0 && now >= cooldownUntil) {
      this.writeStorageNumber(TRIAL_COOLDOWN_UNTIL_KEY, null);
      if (this.lastExpiredWasTrial) {
        this.lastExpiredWasTrial = false;
      }
    }
  }

  private loadSession(): SessionInfo {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(TRIAL_USED_KEY);
        const storedVer = localStorage.getItem(VERSION_LOCK_KEY);
        // Fryser ned alle gamle versjoner og nullstiller uautorisert/utdatert sesjon
        if (storedVer !== CURRENT_VERSION) {
          localStorage.removeItem(SESSION_STORAGE_KEY);
          localStorage.setItem(VERSION_LOCK_KEY, CURRENT_VERSION);
        }

        const stored = localStorage.getItem(SESSION_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          const totalMinutes = (parsed.maxDurationMinutes || DEFAULT_MAX_MINUTES) + (parsed.extendedByMinutes || 0);
          const totalAllowedMs = totalMinutes * 60 * 1000;
          const elapsed = Date.now() - (parsed.startTime || 0) - (parsed.totalPausedMs || 0);
          const hasServerDeadlineExpired =
            typeof parsed.accessExpiresAtMs === 'number' &&
            parsed.accessExpiresAtMs > 0 &&
            Date.now() >= parsed.accessExpiresAtMs;

          // Kun gyldig dersom det er registrert betaling eller aktiv prøveperiode (ikke gammel eier-økt når låst)
          const isStaleOwnerSession = parsed.packageLabel === 'Ubegrenset (Eier)' || parsed.maxDurationMinutes === 0;
          if (
            parsed.version === CURRENT_VERSION &&
            parsed.hasPaidAccess &&
            (!isStaleOwnerSession || ownerControl.isUnlocked()) &&
            !hasServerDeadlineExpired &&
            elapsed < totalAllowedMs
          ) {
            return {
              ...parsed,
              version: CURRENT_VERSION,
              maxDurationMinutes: parsed.maxDurationMinutes || DEFAULT_MAX_MINUTES,
              extendedByMinutes: parsed.extendedByMinutes || 0,
              hasPaidAccess: true,
              isTrial: Boolean(parsed.isTrial),
              packageLabel: parsed.packageLabel,
              isExpired: false,
              isPaused: parsed.isPaused ?? false,
              pausedAt: parsed.pausedAt,
              totalPausedMs: parsed.totalPausedMs ?? 0,
            };
          }

          // Hvis en betalt sesjon eller prøvespill har utløpt mens fanen var lukket eller allerede merket utløpt
          if (
            parsed.version === CURRENT_VERSION &&
            (parsed.isExpired === true || (parsed.hasPaidAccess && (hasServerDeadlineExpired || elapsed >= totalAllowedMs)))
          ) {
            const wasTrial = Boolean(parsed.isTrial);
            if (wasTrial) {
              const computedExpiredAt =
                typeof parsed.startTime === 'number' && parsed.startTime > 0
                  ? Math.min(Date.now(), parsed.startTime + totalAllowedMs + (parsed.totalPausedMs || 0))
                  : Date.now();

              if (parsed.isExpired !== true) {
                this.recordTrialCooldown(computedExpiredAt);
                this.lastExpiredWasTrial = true;
              } else {
                const existingCooldownUntil = this.readStorageNumber(TRIAL_COOLDOWN_UNTIL_KEY);
                const cooldownFinished =
                  existingCooldownUntil > 0
                    ? Date.now() >= existingCooldownUntil
                    : Date.now() >= computedExpiredAt + TRIAL_COOLDOWN_MS;
                if (cooldownFinished) {
                  this.writeStorageNumber(TRIAL_COOLDOWN_UNTIL_KEY, null);
                  this.writeStorageNumber(TRIAL_ACTIVE_UNTIL_KEY, null);
                  this.lastExpiredWasTrial = false;
                  const cleanSession: SessionInfo = {
                    startTime: Date.now(),
                    maxDurationMinutes: DEFAULT_MAX_MINUTES,
                    isExpired: false,
                    isExtended: false,
                    extendedByMinutes: 0,
                    hasPaidAccess: false,
                    isPaused: false,
                    totalPausedMs: 0,
                    version: CURRENT_VERSION,
                  };
                  this.saveSession(cleanSession);
                  return cleanSession;
                }
                this.lastExpiredWasTrial = true;
              }
            } else {
              this.lastExpiredWasTrial = false;
            }
            this.lastExpiredInvitedPassCode = parsed.invitedPassCode || null;
            if (parsed.invitedPassCode) {
              this.writeExpiredInvitedPassLock(parsed.invitedPassCode, parsed.packageLabel);
            }
            const expiredSession: SessionInfo = {
              ...parsed,
              version: CURRENT_VERSION,
              maxDurationMinutes: parsed.maxDurationMinutes || DEFAULT_MAX_MINUTES,
              extendedByMinutes: parsed.extendedByMinutes || 0,
              hasPaidAccess: false,
              isExpired: true,
              isTrial: wasTrial,
              invitedPassCode: parsed.invitedPassCode,
              invitedPassEventTitle: parsed.invitedPassEventTitle,
              isPaused: false,
              pausedAt: undefined,
            };
            this.saveSession(expiredSession);
            return expiredSession;
          }
        }
      }
    } catch {
      // Ignore
    }

    const lockedPass = this.readExpiredInvitedPassLock();
    if (lockedPass?.code) {
      this.lastExpiredInvitedPassCode = lockedPass.code;
    }

    // Standard tilstand: Spilletid er låst inntil Vipps-betaling er utført
    const newSession: SessionInfo = {
      startTime: Date.now(),
      maxDurationMinutes: DEFAULT_MAX_MINUTES,
      isExpired: false,
      isExtended: false,
      extendedByMinutes: 0,
      hasPaidAccess: false, // Krever alltid Vipps-betaling
      isPaused: false,
      totalPausedMs: 0,
      version: CURRENT_VERSION,
    };
    this.saveSession(newSession);
    return newSession;
  }

  private saveSession(session: SessionInfo) {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      }
    } catch {
      // Ignore
    }
  }

  private checkAndExpireNow(): boolean {
    if (this.isOwnerUnlimited() || this.remoteAccessGranted) return false;
    if (!this.session.hasPaidAccess || this.session.isExpired) return false;

    const now = Date.now();
    const isWallClockSession =
      Boolean(this.session.invitedPassCode) ||
      Boolean(this.session.isTrial) ||
      (typeof this.session.accessExpiresAtMs === 'number' && this.session.accessExpiresAtMs > 0);

    // Non-trial paid packages may be paused; trial passes & 10-min free trials NEVER pause their wall-clock expiry
    if (this.session.isPaused && !isWallClockSession) {
      return false;
    }

    const remaining = this.getRawRemainingMs(now);
    if (remaining <= 0) {
      const wasTrial = Boolean(this.session.isTrial);
      this.lastExpiredWasTrial = wasTrial;
      this.lastExpiredInvitedPassCode = this.session.invitedPassCode || null;
      if (this.session.invitedPassCode) {
        this.writeExpiredInvitedPassLock(this.session.invitedPassCode, this.session.packageLabel);
      }
      if (wasTrial) {
        this.recordTrialCooldown(now);
      }
      this.session.isExpired = true;
      this.session.hasPaidAccess = false;
      this.session.isPaused = false;
      this.session.pausedAt = undefined;
      this.saveSession(this.session);
      return true;
    }
    return false;
  }

  private startTicker() {
    if (typeof window === 'undefined') return;
    if (this.timerInterval) clearInterval(this.timerInterval);

    this.timerInterval = window.setInterval(() => {
      if (this.isOwnerUnlimited()) {
        this.notify();
        return;
      }
      if (this.checkAndExpireNow()) {
        this.notify();
        return;
      }
      this.syncTrialLifecycle();
      this.notify();
    }, 1000);
  }

  public getSession(): SessionInfo {
    return { ...this.session };
  }

  public getTotalAllowedMinutes(): number {
    if (this.isOwnerUnlimited()) return 0;
    return (this.session.maxDurationMinutes || 60) + (this.session.extendedByMinutes || 0);
  }

  public getPackageLabel(): string {
    if (this.isOwnerUnlimited()) return 'Ubegrenset (Eier)';
    if (this.session.packageLabel) return this.session.packageLabel;
    const mins = this.getTotalAllowedMinutes();
    if (mins >= 1440) return 'Hele dagen';
    if (mins < 60) return `${mins} min`;
    const hours = mins / 60;
    return Number.isInteger(hours) ? `${hours}t` : `${mins} min`;
  }

  public setRemoteAccessGranted(granted: boolean) {
    this.remoteAccessGranted = granted;
    this.notify();
  }

  public isRemoteAccessGranted(): boolean {
    return this.remoteAccessGranted;
  }

  public expireSession() {
    if (this.session.isExpired && !this.session.hasPaidAccess) {
      return;
    }
    const wasTrial = Boolean(this.session.isTrial);
    this.lastExpiredWasTrial = wasTrial;
    this.lastExpiredInvitedPassCode = this.session.invitedPassCode || null;
    if (this.session.invitedPassCode) {
      this.writeExpiredInvitedPassLock(this.session.invitedPassCode, this.session.packageLabel);
    }
    if (wasTrial) {
      this.recordTrialCooldown(Date.now());
    }
    this.session.isExpired = true;
    this.session.hasPaidAccess = false;
    this.saveSession(this.session);
    this.notify();
  }

  private getRawRemainingMs(now: number = Date.now()): number {
    if (typeof this.session.accessExpiresAtMs === 'number' && this.session.accessExpiresAtMs > 0) {
      return Math.max(0, this.session.accessExpiresAtMs - now);
    }
    if (this.session.isTrial) {
      const trialDeadline = this.readStorageNumber(TRIAL_ACTIVE_UNTIL_KEY);
      if (trialDeadline > 0) {
        return Math.max(0, trialDeadline - now);
      }
    }
    const currentPauseMs =
      this.session.isPaused && this.session.pausedAt
        ? now - this.session.pausedAt
        : 0;
    const totalPaused = (this.session.totalPausedMs || 0) + currentPauseMs;
    const elapsed = now - this.session.startTime - totalPaused;
    const totalMinutes = (this.session.maxDurationMinutes || 60) + (this.session.extendedByMinutes || 0);
    const totalAllowedMs = totalMinutes * 60 * 1000;
    return Math.max(0, Math.min(totalAllowedMs, totalAllowedMs - elapsed));
  }

  public getRemainingMs(): number {
    if (this.isOwnerUnlimited()) {
      return Number.MAX_SAFE_INTEGER;
    }
    if (this.remoteAccessGranted) {
      return 3600 * 1000; // Avstandsspillere følger vertens sesjon
    }
    if (!this.session.hasPaidAccess) {
      return 0; // 0 ms dersom ubetalt
    }
    return this.getRawRemainingMs();
  }

  /**
   * Returnerer true KUN når en aktiv betalt sesjon eller prøvespill faktisk har løpt ut til 00:00:00.
   * Returnerer false før brukeren har betalt/startet, slik at nyinnloggede brukere ikke logges ut før betaling.
   */
  public hasTimedOut(): boolean {
    if (this.isOwnerUnlimited()) {
      return false; // Eier er aldri tidsbegrenset
    }
    if (this.remoteAccessGranted) {
      return false; // Dekket av vertens rombetaling
    }
    if (this.session.isExpired === true) {
      return true;
    }
    if (this.checkAndExpireNow()) {
      return true;
    }
    if (this.session.hasPaidAccess && this.getRemainingMs() <= 0) {
      return true;
    }
    return false;
  }

  public isExpired(): boolean {
    return this.hasTimedOut();
  }

  public getFormattedRemaining(): string {
    if (this.isOwnerUnlimited()) {
      return '∞ Ubegrenset (Eier)';
    }
    if (this.remoteAccessGranted) {
      return 'Inkludert (Vertens rom)';
    }
    if (!this.session.hasPaidAccess) {
      return '00:00:00 (Krever betaling)';
    }
    const remainingMs = this.getRemainingMs();
    if (remainingMs <= 0) return '00:00:00 (Utløpt)';

    const totalSeconds = Math.floor(remainingMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (n: number) => n.toString().padStart(2, '0');
    const base = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    if (this.session.isTrial) {
      return `${pad(minutes)}:${pad(seconds)} (Prøvespill)`;
    }
    return this.session.isPaused ? `${base} (⏸️ Pauset)` : base;
  }

  /**
   * True når bruker har aktiv betaling ELLER aktiv 10-min prøvetid (ikke for fjern-deltakere med kode).
   */
  public hasPaidAccess(): boolean {
    if (ownerControl.isUnlocked()) {
      return true; // Eier har alltid full tilgang med sin PIN
    }
    return (
      this.session.version === CURRENT_VERSION &&
      this.session.hasPaidAccess === true &&
      !this.isExpired()
    );
  }

  /**
   * True KUN når bruker har kjøpt en betalt pakke (eller er Eier) — IKKE for 10-min prøvespill og IKKE for deltakere med kode.
   */
  public hasFullPaidAccess(): boolean {
    if (ownerControl.isUnlocked()) {
      return true;
    }
    return (
      this.session.version === CURRENT_VERSION &&
      this.session.hasPaidAccess === true &&
      !this.session.isTrial &&
      !this.isExpired()
    );
  }

  public pauseSession() {
    if (this.session.isPaused) return;
    // Trial passes and 10-min free trials always expire on wall-clock time and cannot be paused
    if (
      this.session.isTrial ||
      this.session.invitedPassCode ||
      (typeof this.session.accessExpiresAtMs === 'number' && this.session.accessExpiresAtMs > 0)
    ) {
      return;
    }
    this.session.isPaused = true;
    this.session.pausedAt = Date.now();
    this.saveSession(this.session);
    this.notify();
  }

  public resumeSession() {
    if (!this.session.isPaused) return;
    if (this.session.pausedAt) {
      const pauseDuration = Date.now() - this.session.pausedAt;
      this.session.totalPausedMs = (this.session.totalPausedMs || 0) + pauseDuration;
      if (this.session.isTrial) {
        const prevActiveUntil = this.readStorageNumber(TRIAL_ACTIVE_UNTIL_KEY);
        if (prevActiveUntil > 0) {
          this.writeStorageNumber(TRIAL_ACTIVE_UNTIL_KEY, prevActiveUntil + pauseDuration);
        }
      }
    }
    this.session.isPaused = false;
    this.session.pausedAt = undefined;
    this.saveSession(this.session);
    this.notify();
  }

  public isPaused(): boolean {
    if (this.isOwnerUnlimited()) return false;
    return !!this.session.isPaused;
  }

  /**
   * Gi eier ubegrenset tilgang (uten å forvrenge arrangementsuret)
   */
  public grantOwnerAccess() {
    this.lastExpiredWasTrial = false;
    this.lastExpiredInvitedPassCode = null;
    this.writeExpiredInvitedPassLock(null);
    this.writeStorageNumber(TRIAL_ACTIVE_UNTIL_KEY, null);
    this.session = {
      startTime: Date.now(),
      maxDurationMinutes: 0,
      isExpired: false,
      isExtended: false,
      extendedByMinutes: 0,
      hasPaidAccess: true,
      isTrial: false,
      packageLabel: 'Ubegrenset (Eier)',
      lastRenewalTime: Date.now(),
      isPaused: false,
      totalPausedMs: 0,
      version: CURRENT_VERSION,
    };
    this.saveSession(this.session);
    this.notify();
  }

  /**
   * Nullstill sesjonen til ubetalt tilstand (f.eks. ved innlogging som vert/spiller eller utlogging)
   * Bevarer enhetskarantenen (30 min ventetid etter endt 10 min prøvetid) og utløpt prøvepass-lås.
   */
  public resetToUnpaid() {
    this.syncTrialLifecycle();
    this.lastExpiredWasTrial = this.isInTrialCooldown();
    const expiredPass =
      this.session.invitedPassCode ||
      this.lastExpiredInvitedPassCode ||
      this.readExpiredInvitedPassLock()?.code ||
      null;
    if (expiredPass && (this.session.isExpired || this.readExpiredInvitedPassLock())) {
      this.lastExpiredInvitedPassCode = expiredPass;
    } else {
      this.lastExpiredInvitedPassCode = null;
    }
    this.session = {
      startTime: Date.now(),
      maxDurationMinutes: DEFAULT_MAX_MINUTES,
      isExpired: false,
      isExtended: false,
      extendedByMinutes: 0,
      hasPaidAccess: false,
      isPaused: false,
      totalPausedMs: 0,
      version: CURRENT_VERSION,
    };
    this.saveSession(this.session);
    this.notify();
  }

  /**
   * Reset session timer to fresh hours (e.g. by owner override)
   */
  public resetSession(minutes: number = DEFAULT_MAX_MINUTES) {
    this.session = {
      startTime: Date.now(),
      maxDurationMinutes: minutes,
      isExpired: false,
      isExtended: false,
      extendedByMinutes: 0,
      hasPaidAccess: true,
      version: CURRENT_VERSION,
    };
    this.saveSession(this.session);
    this.notify();
  }

  /**
   * Activate paid session via Vipps with exact purchased minutes and label
   */
  public activatePaidSession(minutes: number, packageLabel?: string) {
    const label = packageLabel || (minutes < 60 ? `${minutes} min` : `${minutes / 60}t`);
    this.lastExpiredWasTrial = false;
    this.lastExpiredInvitedPassCode = null;
    this.writeExpiredInvitedPassLock(null);
    this.writeStorageNumber(TRIAL_ACTIVE_UNTIL_KEY, null);
    this.session = {
      startTime: Date.now(),
      maxDurationMinutes: minutes,
      isExpired: false,
      isExtended: false,
      extendedByMinutes: 0,
      hasPaidAccess: true,
      isTrial: false,
      packageLabel: label,
      lastRenewalTime: Date.now(),
      isPaused: false,
      totalPausedMs: 0,
      version: CURRENT_VERSION,
    };
    this.saveSession(this.session);
    this.notify();
  }

  public getTrialCooldownMinutes(): number {
    return TRIAL_COOLDOWN_MINUTES;
  }

  public getTrialCooldownRemainingMs(): number {
    this.syncTrialLifecycle();
    const cooldownUntil = this.readStorageNumber(TRIAL_COOLDOWN_UNTIL_KEY);
    if (cooldownUntil <= 0) return 0;
    return Math.max(0, cooldownUntil - Date.now());
  }

  public isInTrialCooldown(): boolean {
    if (ownerControl.isUnlocked()) return false;
    return this.getTrialCooldownRemainingMs() > 0;
  }

  public getFormattedTrialCooldown(): string {
    const ms = this.getTrialCooldownRemainingMs();
    if (ms <= 0) return '00:00';
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  public hasUsedTrial(): boolean {
    return (Boolean(this.session.isTrial) && !this.isExpired()) || this.lastExpiredWasTrial || this.isInTrialCooldown();
  }

  public canStartFreeTrial(): boolean {
    if (ownerControl.isUnlocked()) return false;
    if (this.wasLastExpiredInvitedPass()) return false;
    if (this.hasPaidAccess()) return false;
    if (this.isInTrialCooldown()) return false;
    return true;
  }

  public activateTrialSession(minutes: number = 10): boolean {
    if (!this.canStartFreeTrial()) {
      return false;
    }
    const now = Date.now();
    const durationMs = minutes * 60 * 1000;
    const existingActiveUntil = this.readStorageNumber(TRIAL_ACTIVE_UNTIL_KEY);
    const startTime =
      existingActiveUntil > now
        ? existingActiveUntil - durationMs
        : now;

    if (existingActiveUntil <= now) {
      this.writeStorageNumber(TRIAL_ACTIVE_UNTIL_KEY, now + durationMs);
    }
    this.writeStorageNumber(TRIAL_COOLDOWN_UNTIL_KEY, null);
    this.lastExpiredWasTrial = false;
    this.lastExpiredInvitedPassCode = null;
    this.session = {
      startTime,
      maxDurationMinutes: minutes,
      isExpired: false,
      isExtended: false,
      extendedByMinutes: 0,
      hasPaidAccess: true,
      isTrial: true,
      packageLabel: `${minutes} min prøvespill`,
      lastRenewalTime: now,
      isPaused: false,
      totalPausedMs: 0,
      version: CURRENT_VERSION,
    };
    this.saveSession(this.session);
    this.notify();
    return true;
  }

  /**
   * Aktiver et invitert arrangør-prøvepass utstedt av eier (full tilgang i 1t, 2t eller en kveld mot tilbakemelding)
   */
  public activateInvitedPassSession(
    minutes: number,
    passCode: string,
    packageLabel?: string,
    eventTitle?: string,
    accessExpiresAtMs?: number,
    remainingMs?: number
  ) {
    const cleanCode = passCode.trim().toUpperCase();
    const label = packageLabel || (minutes >= 240 ? `En kveld (${Math.round(minutes / 60)}t gratis)` : `${Math.round(minutes / 60)}t gratis prøvepass`);
    const now = Date.now();
    const resolvedExpiryMs =
      typeof remainingMs === 'number' && Number.isFinite(remainingMs)
        ? now + Math.max(0, remainingMs)
        : typeof accessExpiresAtMs === 'number' && accessExpiresAtMs > 0
        ? accessExpiresAtMs
        : now + minutes * 60 * 1000;
    this.lastExpiredWasTrial = false;
    this.lastExpiredInvitedPassCode = null;
    if (resolvedExpiryMs > now) {
      this.writeExpiredInvitedPassLock(null);
    } else {
      this.writeExpiredInvitedPassLock(cleanCode, label);
    }
    this.writeStorageNumber(TRIAL_ACTIVE_UNTIL_KEY, null);
    this.session = {
      startTime: now,
      maxDurationMinutes: minutes,
      isExpired: resolvedExpiryMs <= now,
      isExtended: false,
      extendedByMinutes: 0,
      hasPaidAccess: resolvedExpiryMs > now,
      isTrial: false,
      invitedPassCode: cleanCode,
      invitedPassEventTitle: eventTitle || undefined,
      accessExpiresAtMs: resolvedExpiryMs,
      packageLabel: label,
      lastRenewalTime: now,
      isPaused: false,
      totalPausedMs: 0,
      version: CURRENT_VERSION,
    };
    this.saveSession(this.session);
    this.notify();
  }

  public syncInvitedPassExpiry(accessExpiresAtMs: number, remainingMs?: number) {
    if (!this.session.invitedPassCode) {
      return;
    }
    const now = Date.now();
    const resolvedDeadline =
      typeof remainingMs === 'number' && Number.isFinite(remainingMs)
        ? now + Math.max(0, remainingMs)
        : Number.isFinite(accessExpiresAtMs) && accessExpiresAtMs > 0
        ? accessExpiresAtMs
        : 0;
    if (resolvedDeadline <= 0) return;

    const prevDeadline = this.session.accessExpiresAtMs || 0;
    const isNowExpired = now >= resolvedDeadline;
    const significantDiff = Math.abs(prevDeadline - resolvedDeadline) > 1500;
    if (significantDiff || isNowExpired) {
      this.session.accessExpiresAtMs = resolvedDeadline;
    }
    if (isNowExpired) {
      this.lastExpiredInvitedPassCode = this.session.invitedPassCode;
      this.writeExpiredInvitedPassLock(this.session.invitedPassCode, this.session.packageLabel);
      this.session.isExpired = true;
      this.session.hasPaidAccess = false;
      this.session.isPaused = false;
      this.session.pausedAt = undefined;
    }
    if (significantDiff || isNowExpired || this.session.isExpired) {
      this.saveSession(this.session);
      this.notify();
    }
  }

  public markInvitedPassExpiredRequiringPayment(passCode: string, packageLabel?: string) {
    const cleanCode = (passCode || '').trim().toUpperCase() || this.session.invitedPassCode || this.lastExpiredInvitedPassCode || '';
    this.lastExpiredWasTrial = false;
    this.lastExpiredInvitedPassCode = cleanCode || null;
    if (cleanCode) {
      this.writeExpiredInvitedPassLock(cleanCode, packageLabel || this.session.packageLabel);
    }
    this.session = {
      startTime: Date.now(),
      maxDurationMinutes: 0,
      isExpired: true,
      isExtended: false,
      extendedByMinutes: 0,
      hasPaidAccess: false,
      isTrial: false,
      invitedPassCode: cleanCode || undefined,
      accessExpiresAtMs: Date.now(),
      packageLabel: packageLabel || this.session.packageLabel || 'Utløpt prøvepass',
      isPaused: false,
      totalPausedMs: 0,
      version: CURRENT_VERSION,
    };
    this.saveSession(this.session);
    this.notify();
  }

  public getInvitedPassCode(): string | null {
    if (this.session.invitedPassCode) return this.session.invitedPassCode;
    if (this.lastExpiredInvitedPassCode) return this.lastExpiredInvitedPassCode;
    return this.readExpiredInvitedPassLock()?.code || null;
  }

  public getActiveInvitedPassCode(): string | null {
    if (this.session.invitedPassCode && this.session.hasPaidAccess && !this.isExpired()) {
      return this.session.invitedPassCode;
    }
    return null;
  }

  public revokeInvitedPassSession() {
    this.lastExpiredInvitedPassCode = null;
    this.lastExpiredWasTrial = false;
    this.writeExpiredInvitedPassLock(null);
    this.writeStorageNumber(TRIAL_ACTIVE_UNTIL_KEY, null);
    this.session = {
      startTime: Date.now(),
      maxDurationMinutes: DEFAULT_MAX_MINUTES,
      isExpired: false,
      isExtended: false,
      extendedByMinutes: 0,
      hasPaidAccess: false,
      isTrial: false,
      invitedPassCode: undefined,
      invitedPassEventTitle: undefined,
      accessExpiresAtMs: undefined,
      packageLabel: undefined,
      isPaused: false,
      totalPausedMs: 0,
      version: CURRENT_VERSION,
    };
    this.saveSession(this.session);
    this.notify();
  }

  public getInvitedPassEventTitle(): string | undefined {
    return this.session.invitedPassEventTitle;
  }

  public wasLastExpiredInvitedPass(): boolean {
    if (ownerControl.isUnlocked()) return false;
    if (this.session.invitedPassCode && this.session.hasPaidAccess && !this.isExpired()) {
      return false;
    }
    return Boolean(
      (this.session.invitedPassCode && this.isExpired()) ||
        this.lastExpiredInvitedPassCode ||
        this.readExpiredInvitedPassLock()?.code
    );
  }

  public markFeedbackSubmittedForPass(passCode: string) {
    try {
      if (typeof window === 'undefined' || !passCode) return;
      const clean = passCode.trim().toUpperCase();
      const raw = localStorage.getItem(FEEDBACK_SUBMITTED_PASSES_KEY);
      const list: string[] = raw ? JSON.parse(raw) : [];
      if (!list.includes(clean)) {
        list.push(clean);
        localStorage.setItem(FEEDBACK_SUBMITTED_PASSES_KEY, JSON.stringify(list));
      }
      this.notify();
    } catch {
      // Ignore
    }
  }

  public hasSubmittedFeedbackForPass(passCode: string | null | undefined): boolean {
    try {
      if (typeof window === 'undefined' || !passCode) return false;
      const clean = passCode.trim().toUpperCase();
      const raw = localStorage.getItem(FEEDBACK_SUBMITTED_PASSES_KEY);
      const list: string[] = raw ? JSON.parse(raw) : [];
      return list.includes(clean);
    } catch {
      return false;
    }
  }

  public isTrialSession(): boolean {
    return Boolean(this.session.isTrial);
  }

  public wasLastExpiredTrial(): boolean {
    return Boolean(this.session.isTrial) || this.lastExpiredWasTrial;
  }

  /**
   * Extend the current session with extra minutes (e.g. after payment or owner override)
   */
  public extendSession(additionalMinutes: number = 60, packageLabel?: string) {
    this.session.extendedByMinutes = (this.session.extendedByMinutes || 0) + additionalMinutes;
    this.session.isExtended = true;
    this.session.hasPaidAccess = true;
    this.session.isExpired = false;
    this.lastExpiredInvitedPassCode = null;
    this.writeExpiredInvitedPassLock(null);
    if (packageLabel) this.session.packageLabel = packageLabel;
    this.session.lastRenewalTime = Date.now();
    this.session.version = CURRENT_VERSION;
    this.saveSession(this.session);
    this.notify();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private isNotifying = false;

  private notify() {
    if (this.isNotifying) return;
    this.isNotifying = true;
    try {
      this.listeners.forEach((l) => l());
    } finally {
      this.isNotifying = false;
    }
  }
}

export const sessionTimer = new SessionTimerService();
