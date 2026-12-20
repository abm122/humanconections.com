/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ScreenDeviceMode = 'mobile' | 'desktop' | 'big_screen';

const SESSION_OVERRIDE_KEY = 'joypulse_screen_mode_override';

function isFullscreenActive(): boolean {
  if (typeof document === 'undefined') return false;
  return Boolean(
    document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(display-mode: fullscreen)').matches)
  );
}

/**
 * Automatisk deteksjon av skjermtype:
 * - 'mobile': Mobil eller smal stående nettbrett (< 768px)
 * - 'big_screen': Prosjektor, TV eller storskjerm:
 *     * Fullskjerm på PC/prosjektor (>= 1024px bredde)
 *     * Stor viewport (>= 1536px, f.eks. 1080p på 100–125% skalering, 1440p, 4K)
 *     * Laptop speilet/utvidet til HD/Full-HD prosjektor (screen.width >= 1920 eller screen.width >= 1600)
 * - 'desktop': Standard PC / bærbar / liggende nettbrett
 */
export function detectScreenDevice(): ScreenDeviceMode {
  if (typeof window === 'undefined') return 'desktop';
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const sw = window.screen?.width || vw;
  const sh = window.screen?.height || vh;

  if (vw < 768) {
    return 'mobile';
  }

  // Fullskjerm på PC/prosjektor gir alltid storskjerm-/prosjektormodus
  if (isFullscreenActive() && vw >= 1024) {
    return 'big_screen';
  }

  // Klassiske brede skjermer / 1080p / 1440p / 4K / 125%-skalert 1080p
  if (vw >= 1536) {
    return 'big_screen';
  }

  // Ekstern HD/Full-HD prosjektor eller TV der nettleser/OS skalerer viewport ned (f.eks. 1280px–1535px)
  if (vw >= 1200 && sw >= 1920 && sh >= 1080) {
    return 'big_screen';
  }

  // Stort bredformat (f.eks. 16:9 prosjektor i et bredt maksimert vindu >= 1360px og >= 1.7 aspect)
  if (vw >= 1360 && vh >= 720 && sw >= 1600) {
    return 'big_screen';
  }

  return 'desktop';
}

class ScreenModeService {
  private manualOverride: ScreenDeviceMode | null = null;
  private currentMode: ScreenDeviceMode = 'desktop';
  private listeners = new Set<() => void>();
  private initialized = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const raw = window.sessionStorage.getItem(SESSION_OVERRIDE_KEY);
        if (raw === 'mobile' || raw === 'desktop' || raw === 'big_screen') {
          this.manualOverride = raw;
        }
      } catch {
        // Ignore storage errors
      }
      this.currentMode = this.manualOverride || detectScreenDevice();
      this.applyToDom();
    }
  }

  public init() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    const handleEnvironmentChange = () => {
      const next = this.manualOverride || detectScreenDevice();
      if (next !== this.currentMode) {
        this.currentMode = next;
        this.applyToDom();
        this.notify();
      } else {
        this.applyToDom();
      }
    };

    window.addEventListener('resize', handleEnvironmentChange);
    window.addEventListener('orientationchange', handleEnvironmentChange);
    document.addEventListener('fullscreenchange', handleEnvironmentChange);
    document.addEventListener('webkitfullscreenchange', handleEnvironmentChange as EventListener);
    window.visualViewport?.addEventListener('resize', handleEnvironmentChange);

    handleEnvironmentChange();
  }

  private applyToDom() {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.setAttribute('data-screen-mode', this.currentMode);
    root.setAttribute('data-screen-auto', this.manualOverride ? 'false' : 'true');
  }

  private notify() {
    this.listeners.forEach((cb) => {
      try {
        cb();
      } catch {
        // Ignore listener errors
      }
    });
  }

  public getMode(): ScreenDeviceMode {
    return this.currentMode;
  }

  public getManualOverride(): ScreenDeviceMode | null {
    return this.manualOverride;
  }

  public isAuto(): boolean {
    return this.manualOverride === null;
  }

  public setMode(mode: ScreenDeviceMode | 'auto') {
    if (mode === 'auto') {
      this.manualOverride = null;
      try {
        window.sessionStorage.removeItem(SESSION_OVERRIDE_KEY);
      } catch {
        // Ignore
      }
      this.currentMode = detectScreenDevice();
    } else {
      this.manualOverride = mode;
      try {
        window.sessionStorage.setItem(SESSION_OVERRIDE_KEY, mode);
      } catch {
        // Ignore
      }
      this.currentMode = mode;
    }
    this.applyToDom();
    this.notify();
  }

  public isFullscreen(): boolean {
    return isFullscreenActive();
  }

  public async toggleFullscreen(): Promise<void> {
    if (typeof document === 'undefined') return;
    try {
      if (isFullscreenActive()) {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          (document as any).webkitExitFullscreen();
        }
      } else {
        const el = document.documentElement as any;
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullscreen();
        }
      }
    } catch {
      // Blocked by iframe/browser policy — gracefully ignore
    }
    // Re-evaluate screen mode immediately after fullscreen toggle
    if (this.manualOverride === null) {
      this.currentMode = detectScreenDevice();
      this.applyToDom();
      this.notify();
    }
  }

  public subscribe(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }
}

export const screenModeService = new ScreenModeService();
