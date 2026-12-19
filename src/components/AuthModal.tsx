/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { authService, AuthUser } from '../services/authService';
import { sounds } from '../audio/soundEngine';
import { sessionTimer } from '../services/sessionTimer';
import { remoteBingo } from '../services/remoteBingo';
import { freePassService } from '../services/freePassService';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess?: (user: AuthUser) => void;
  onRequirePayment?: () => void;
  onOpenOwnerControl?: () => void;
  onQuickJoinQuiz?: () => void;
  onQuickJoinBingo?: () => void;
}

const AVATARS = ['🌸', '🚀', '🦁', '⭐', '🎨', '🦊', '👑', '🌻', '🐶', '🦄', '🎸', '⚽'];
const COLORS = ['#f59e0b', '#059669', '#7c3aed', '#0284c7', '#ec4899', '#14b8a6', '#f97316', '#e11d48'];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  onRequirePayment,
  onOpenOwnerControl,
  onQuickJoinQuiz,
  onQuickJoinBingo,
}) => {
  const [currentUser, setCurrentUser] = useState<AuthUser>(authService.getCurrentUser());
  const [selectedRole, setSelectedRole] = useState<'player' | 'host'>('host');

  // Form states
  const [hostName, setHostName] = useState('');
  const [hostEmail, setHostEmail] = useState('');

  const [playerName, setPlayerName] = useState('');
  const [playerAvatar, setPlayerAvatar] = useState('🌸');
  const [playerColor, setPlayerColor] = useState('#059669');

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hasPaid, setHasPaid] = useState<boolean>(() => sessionTimer.hasPaidAccess());
  const [sessionRemaining, setSessionRemaining] = useState<string>(() => sessionTimer.getFormattedRemaining());
  const [canStartTrial, setCanStartTrial] = useState<boolean>(() => sessionTimer.canStartFreeTrial());
  const [isInTrialCooldown, setIsInTrialCooldown] = useState<boolean>(() => sessionTimer.isInTrialCooldown());
  const [trialCooldownRemaining, setTrialCooldownRemaining] = useState<string>(() =>
    sessionTimer.getFormattedTrialCooldown()
  );
  const [maskPrivateProfile, setMaskPrivateProfile] = useState<boolean>(false);
  const [freePassCode, setFreePassCode] = useState<string>('');
  const [freePassLoading, setFreePassLoading] = useState<boolean>(false);
  const [freePassError, setFreePassError] = useState<string | null>(null);
  const [showFreePassBox, setShowFreePassBox] = useState<boolean>(false);

  useEffect(() => {
    const syncSessionState = () => {
      setHasPaid(sessionTimer.hasPaidAccess());
      setSessionRemaining(sessionTimer.getFormattedRemaining());
      setCanStartTrial(sessionTimer.canStartFreeTrial());
      setIsInTrialCooldown(sessionTimer.isInTrialCooldown());
      setTrialCooldownRemaining(sessionTimer.getFormattedTrialCooldown());
    };
    const unsub = authService.subscribe(() => {
      setCurrentUser(authService.getCurrentUser());
    });
    const unsubSession = sessionTimer.subscribe(syncSessionState);
    return () => {
      unsub();
      unsubSession();
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      setHasPaid(sessionTimer.hasPaidAccess());
      setSessionRemaining(sessionTimer.getFormattedRemaining());
      setCanStartTrial(sessionTimer.canStartFreeTrial());
      setIsInTrialCooldown(sessionTimer.isInTrialCooldown());
      setTrialCooldownRemaining(sessionTimer.getFormattedTrialCooldown());
      const u = authService.getCurrentUser();
      if (u.isAuthenticated && u.name && u.name !== 'Gjest') {
        if (u.role === 'host') setHostName(u.name);
        else if (u.role === 'player') setPlayerName(u.name);
      }
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sounds.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleLoginHost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hostName.trim()) return;
    sounds.playLineComplete();
    const user = authService.loginAsHost(hostName, hostEmail);
    remoteBingo.setHostName(user.name);
    if (onLoginSuccess) onLoginSuccess(user);
    if (!sessionTimer.hasPaidAccess()) {
      showToast(`Velkommen, ${user.name}! Betaling (Kort / Apple Pay) kreves for å starte spillet.`);
      setTimeout(() => {
        onClose();
        if (onRequirePayment) onRequirePayment();
      }, 600);
    } else {
      showToast(`Velkommen, ${user.name}! Din betalte spilletid er allerede aktiv.`);
      setTimeout(() => onClose(), 500);
    }
  };

  const handleLoginPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim()) return;
    sounds.playLineComplete();
    const user = authService.loginAsPlayer(playerName, playerAvatar, playerColor);
    if (onLoginSuccess) onLoginSuccess(user);
    if (!sessionTimer.hasPaidAccess()) {
      showToast(`Velkommen til Injoy Together, ${user.name}! Arrangementspass kreves for vert på egen enhet.`);
      setTimeout(() => {
        onClose();
        if (onRequirePayment) onRequirePayment();
      }, 600);
    } else {
      showToast(`Velkommen til Injoy Together, ${user.name}! Din spilletid er aktiv.`);
      setTimeout(() => onClose(), 500);
    }
  };

  const handleLogout = () => {
    sounds.playPop(0.9);
    authService.logout();
    showToast('Du er nå logget ut.');
  };

  const handleRedeemFreePass = async () => {
    if (!freePassCode.trim()) {
      setFreePassError('Skriv inn prøvepass-koden eller lim inn hele lenken.');
      return;
    }
    setFreePassLoading(true);
    setFreePassError(null);
    sounds.playClick();
    try {
      const pass = await freePassService.redeemPass(freePassCode, hostName || playerName);
      sounds.playBingoWin();
      showToast(`Gratis prøvepass aktivert: ${pass.label}!`);
      setFreePassCode('');
      setTimeout(() => {
        onClose();
        if (onLoginSuccess) onLoginSuccess(authService.getCurrentUser());
      }, 450);
    } catch (err: any) {
      setFreePassError(err?.message || 'Kunne ikke aktivere prøvepass-koden.');
    } finally {
      setFreePassLoading(false);
    }
  };

  const handleStartFreeTrial = () => {
    sounds.playLineComplete();
    const activated = sessionTimer.activateTrialSession(10);
    if (!activated) return;
    const cur = authService.getCurrentUser();
    let activeUser = cur;
    if (!cur.isAuthenticated) {
      const preferredName = (hostName || playerName || 'Prøvespiller').trim() || 'Prøvespiller';
      activeUser = authService.loginAsPlayer(preferredName, '🎮', '#f59e0b');
    }
    remoteBingo.activateHostSession(undefined, activeUser.name);
    if (onLoginSuccess) onLoginSuccess(activeUser);
    showToast('10 minutter gratis prøvespill aktivert på alle spill!');
    setTimeout(() => onClose(), 350);
  };

  return (
    <div
      onClick={() => {
        sounds.playClick();
        onClose();
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-[#140c06] border border-amber-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-amber-50 animate-fadeIn max-h-[92vh]"
      >
        {/* Header */}
        <div className="px-4 py-3 bg-[#1e1209] border-b border-white/10 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-heading font-black text-base text-amber-100 truncate">
              Arrangørinnlogging
            </h2>
            <p className="text-[11px] text-amber-200/70 truncate">
              {currentUser.isAuthenticated
                ? `${currentUser.name} · ${currentUser.role === 'owner' ? 'Eier' : currentUser.role === 'host' ? 'Vert' : 'Spiller'}`
                : 'Logg inn for å starte spill eller lage romkode'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center text-amber-200 hover:text-white transition-colors text-xs font-bold cursor-pointer shrink-0"
            title="Lukk"
          >
            ✕
          </button>
        </div>

        {/* Toast Notice */}
        {toastMessage && (
          <div className="bg-emerald-500/20 border-b border-emerald-400/30 py-1.5 px-4 text-center text-xs font-bold text-emerald-200">
            {toastMessage}
          </div>
        )}

        <div className="p-4 space-y-3 overflow-y-auto">
          {/* Compact Authenticated Status Row */}
          {currentUser.isAuthenticated ? (
            <div className="px-3 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0"
                  style={{ backgroundColor: currentUser.avatarColor }}
                >
                  {maskPrivateProfile ? '🙈' : currentUser.avatar}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-sm text-amber-100 truncate">
                    {maskPrivateProfile ? '••••••' : currentUser.name}
                  </div>
                  <div className="text-[11px] text-emerald-300 truncate">
                    {currentUser.role === 'owner'
                      ? 'Eier · Ubegrenset'
                      : hasPaid
                      ? `Aktiv · ${sessionRemaining}`
                      : currentUser.email && !maskPrivateProfile
                      ? currentUser.email
                      : 'Innlogget'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setMaskPrivateProfile((v) => !v);
                  }}
                  className="px-2 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-amber-200 cursor-pointer"
                  title="Skjul eller vis privat info"
                >
                  {maskPrivateProfile ? 'Vis' : 'Skjul'}
                </button>
                {currentUser.role === 'owner' && onOpenOwnerControl && (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      onClose();
                      onOpenOwnerControl();
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    Eierpanel
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-500/80 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer"
                >
                  Logg ut
                </button>
              </div>
            </div>
          ) : (
            (onQuickJoinQuiz || onQuickJoinBingo) && (
              <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/25 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-emerald-100 font-medium">
                  Deltaker med kode? Ingen innlogging.
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onQuickJoinQuiz && (
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        onClose();
                        onQuickJoinQuiz();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs cursor-pointer whitespace-nowrap"
                    >
                      Quiz
                    </button>
                  )}
                  {onQuickJoinBingo && (
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        onClose();
                        onQuickJoinBingo();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs cursor-pointer whitespace-nowrap"
                    >
                      Bingo
                    </button>
                  )}
                </div>
              </div>
            )
          )}

          {/* Compact Payment / Trial Strip */}
          {(!currentUser.isAuthenticated || currentUser.role !== 'owner') && !hasPaid && (
            <div className="space-y-2">
              {canStartTrial ? (
                <div className="px-3 py-2 rounded-xl bg-white/5 border border-emerald-400/25 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-200">
                    Prøv 10 min gratis først
                  </span>
                  <button
                    type="button"
                    onClick={handleStartFreeTrial}
                    className="px-3 py-1 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs cursor-pointer whitespace-nowrap"
                  >
                    Start gratis
                  </button>
                </div>
              ) : isInTrialCooldown ? (
                <div className="px-3 py-2 rounded-xl bg-white/5 flex items-center justify-between gap-2 text-xs text-amber-200">
                  <span>Pause mellom prøverunder</span>
                  <span className="font-mono font-bold text-amber-300">{trialCooldownRemaining}</span>
                </div>
              ) : null}

              {sessionTimer.wasLastExpiredInvitedPass() ? (
                <div className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-400/35 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-rose-200">
                    Prøvepasset er utløpt — velg ny spilletid.
                  </span>
                  {onRequirePayment && currentUser.isAuthenticated && (
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        onClose();
                        onRequirePayment();
                      }}
                      className="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-xs cursor-pointer whitespace-nowrap"
                    >
                      Betal
                    </button>
                  )}
                </div>
              ) : (
                onRequirePayment && currentUser.isAuthenticated && (
                  <div className="px-3 py-2 rounded-xl bg-white/5 flex items-center justify-between gap-2">
                    <span className="text-xs text-amber-100/85">Kort / Apple Pay (20m, 1t, 2t)</span>
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        onClose();
                        onRequirePayment();
                      }}
                      className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer whitespace-nowrap"
                    >
                      Velg tid
                    </button>
                  </div>
                )
              )}
            </div>
          )}

          {/* Role Chooser Segmented Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/50">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setSelectedRole('host');
              }}
              className={`py-2 px-3 rounded-lg font-bold text-xs transition-colors cursor-pointer whitespace-nowrap ${
                selectedRole === 'host'
                  ? 'bg-amber-400 text-slate-950 font-black shadow'
                  : 'text-amber-100/75 hover:text-white'
              }`}
            >
              Arrangør / Vert
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setSelectedRole('player');
              }}
              className={`py-2 px-3 rounded-lg font-bold text-xs transition-colors cursor-pointer whitespace-nowrap ${
                selectedRole === 'player'
                  ? 'bg-amber-400 text-slate-950 font-black shadow'
                  : 'text-amber-100/75 hover:text-white'
              }`}
            >
              Solo-arrangør
            </button>
          </div>

          {/* Form 1: PLAYER LOGIN */}
          {selectedRole === 'player' && (
            <form onSubmit={handleLoginPlayer} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-amber-200 mb-1">
                  Navn
                </label>
                <input
                  type="text"
                  required
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="F.eks. Nora, Filip, Lukas..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/55 border border-white/15 text-sm text-amber-100 placeholder-amber-200/35 outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {AVATARS.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setPlayerAvatar(av);
                    }}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-base transition-transform cursor-pointer ${
                      playerAvatar === av
                        ? 'bg-amber-400 scale-105 ring-2 ring-white'
                        : 'bg-white/5 hover:bg-white/15'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                {COLORS.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setPlayerColor(col);
                    }}
                    style={{ backgroundColor: col }}
                    className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                      playerColor === col ? 'ring-2 ring-white scale-110' : 'opacity-75 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-sm font-black transition-colors cursor-pointer"
              >
                Logg inn som Spiller
              </button>
            </form>
          )}

          {/* Form 2: HOST LOGIN */}
          {selectedRole === 'host' && (
            <form onSubmit={handleLoginHost} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-amber-200 mb-1">
                  Navn
                </label>
                <input
                  type="text"
                  required
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  placeholder="F.eks. Kveldsvert Ole..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/55 border border-white/15 text-sm text-amber-100 placeholder-amber-200/35 outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-200 mb-1">
                  E-post (valgfritt)
                </label>
                <input
                  type="email"
                  value={hostEmail}
                  onChange={(e) => setHostEmail(e.target.value)}
                  placeholder="vert@eksempel.no"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/55 border border-white/15 text-sm text-amber-100 placeholder-amber-200/35 outline-none focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-black transition-colors cursor-pointer"
              >
                Logg inn som Bingovert
              </button>
            </form>
          )}

          {/* Collapsible Trial Pass Code Toggle */}
          {(!currentUser.isAuthenticated || currentUser.role !== 'owner') && (
            <div className="pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setShowFreePassBox((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-semibold text-indigo-200/90 hover:text-white cursor-pointer py-0.5"
              >
                <span>Har du prøvepass-kode?</span>
                <span>{showFreePassBox ? '▴' : '▾'}</span>
              </button>
              {showFreePassBox && (
                <div className="mt-2 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={freePassCode}
                      onChange={(e) => {
                        setFreePassCode(e.target.value);
                        setFreePassError(null);
                      }}
                      placeholder="Kode eller lenke (PROVE-XXXX)"
                      className="flex-1 px-3 py-2 rounded-xl bg-black/55 border border-indigo-400/40 text-xs font-mono font-bold text-amber-100 outline-none focus:border-indigo-300"
                    />
                    <button
                      type="button"
                      disabled={freePassLoading}
                      onClick={handleRedeemFreePass}
                      className="px-3 py-2 rounded-xl bg-indigo-400 hover:bg-indigo-300 text-slate-950 font-black text-xs cursor-pointer shrink-0 disabled:opacity-50"
                    >
                      {freePassLoading ? 'Åpner...' : 'Aktiver'}
                    </button>
                  </div>
                  {freePassError && (
                    <div className="text-[11px] font-bold text-rose-300">{freePassError}</div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
