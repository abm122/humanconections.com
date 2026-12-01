/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { sounds } from '../audio/soundEngine';
import { authService } from '../services/authService';
import { freePassService } from '../services/freePassService';
import { sessionTimer } from '../services/sessionTimer';

interface OrganizerFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  passCode?: string | null;
  eventTitle?: string;
}

const GAME_OPTIONS = [
  'Tall-bingo',
  'Tema / Oppgave-bingo',
  'Musikkbingo',
  'Quiz / Senior Grenland Quiz',
  'Storskjerm / TV-modus',
  'Alle spillene samlet',
];

export const OrganizerFeedbackModal: React.FC<OrganizerFeedbackModalProps> = ({
  isOpen,
  onClose,
  passCode,
  eventTitle,
}) => {
  const curUser = authService.getCurrentUser();
  const activePassCode = passCode || sessionTimer.getInvitedPassCode() || 'INVITERT';
  const activeEventTitle = eventTitle || sessionTimer.getInvitedPassEventTitle() || '';

  const [organizerName, setOrganizerName] = useState<string>(
    curUser.isAuthenticated && curUser.name && curUser.name !== 'Gjest' ? curUser.name : ''
  );
  const [rating, setRating] = useState<number>(5);
  const [favoriteGame, setFavoriteGame] = useState<string>('Alle spillene samlet');
  const [wouldRecommend, setWouldRecommend] = useState<boolean>(true);
  const [comment, setComment] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      const u = authService.getCurrentUser();
      if (u.isAuthenticated && u.name && u.name !== 'Gjest') {
        setOrganizerName((prev) => prev || u.name);
      }
      setErrorMsg(null);
      setSubmitted(sessionTimer.hasSubmittedFeedbackForPass(activePassCode));
    }
  }, [isOpen, activePassCode]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || comment.trim().length < 3) {
      setErrorMsg('Skriv gjerne noen korte ord om opplevelsen før du sender.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    sounds.playLineComplete();
    try {
      await freePassService.submitFeedback({
        code: activePassCode,
        organizerName: organizerName.trim() || 'Invitert arrangør',
        rating,
        favoriteGame,
        comment: comment.trim(),
        wouldRecommend,
        eventTitle: activeEventTitle,
      });
      setSubmitted(true);
      sounds.playBingoWin();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Kunne ikke sende tilbakemelding. Prøv igjen.');
    } finally {
      setSubmitting(false);
    }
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
        className="relative w-full max-w-lg bg-gradient-to-b from-[#1e1209] via-[#140b06] to-[#0a0603] border-2 border-emerald-400/60 rounded-3xl shadow-2xl overflow-hidden text-amber-50 animate-fadeIn my-auto"
      >
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-950 via-[#12261c] to-amber-950 border-b border-emerald-500/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 flex items-center justify-center text-xl font-black shadow-lg">
              💬
            </div>
            <div>
              <h2 className="font-heading font-black text-base sm:text-lg text-emerald-200">
                Tilbakemelding på Prøveøkten
              </h2>
              <p className="text-xs text-emerald-100/75">
                Kode: <span className="font-mono font-bold text-amber-300">{activePassCode}</span>
                {activeEventTitle ? ` · ${activeEventTitle}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="px-3 py-1.5 rounded-xl bg-black/40 hover:bg-black/60 border border-amber-500/30 text-amber-200 hover:text-white text-xs font-bold cursor-pointer"
          >
            ✕ Lukk
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-3xl">
              🎉
            </div>
            <h3 className="font-heading font-black text-xl text-emerald-300">
              Tusen takk for din tilbakemelding!
            </h3>
            <p className="text-xs sm:text-sm text-amber-100/85 leading-relaxed max-w-md mx-auto">
              Din vurdering er lagret og sendt direkte til eieren av appen. Det hjelper oss enormt med å gjøre appen enda bedre for arrangører og deltakere!
            </p>
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onClose();
              }}
              className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer shadow-lg"
            >
              Ferdig
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[78vh] overflow-y-auto">
            <p className="text-xs text-amber-100/85 leading-relaxed">
              Du har fått gratis arrangørtilgang for å teste appen. Fortell gjerne kort hva som fungerte bra og hva som kan bli enda bedre!
            </p>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
                Ditt navn / forening (valgfritt)
              </label>
              <input
                type="text"
                value={organizerName}
                onChange={(e) => setOrganizerName(e.target.value)}
                placeholder="F.eks. Kari – Grenland Pensjonistforening"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-amber-500/30 text-xs text-amber-100 outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1.5">
                Hvor fornøyd er du med helhetsopplevelsen?
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setRating(star);
                    }}
                    className={`flex-1 py-2.5 rounded-xl border text-base sm:text-lg transition-all cursor-pointer flex flex-col items-center ${
                      star <= rating
                        ? 'bg-amber-500/25 border-amber-400 text-amber-300 shadow-md'
                        : 'bg-black/40 border-amber-500/20 text-amber-200/40 hover:border-amber-400/40'
                    }`}
                  >
                    <span>{star <= rating ? '⭐' : '☆'}</span>
                    <span className="text-[10px] font-mono font-bold mt-0.5">{star}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
                  Hva likte deltakerne best?
                </label>
                <select
                  value={favoriteGame}
                  onChange={(e) => setFavoriteGame(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-black/70 border border-amber-500/30 text-xs text-amber-100 outline-none focus:border-emerald-400"
                >
                  {GAME_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
                  Ville du brukt appen igjen?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setWouldRecommend(true);
                    }}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                      wouldRecommend
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-black'
                        : 'bg-black/50 border-amber-500/20 text-amber-200'
                    }`}
                  >
                    👍 Ja, absolutt
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setWouldRecommend(false);
                    }}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                      !wouldRecommend
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-black'
                        : 'bg-black/50 border-amber-500/20 text-amber-200'
                    }`}
                  >
                    🤔 Usikker
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
                Din ærlige tilbakemelding (ris, ros og forslag)
              </label>
              <textarea
                rows={4}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="F.eks: Veldig gøy med Quiz og Bingo på storskjerm! Ønsker oss gjerne..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-amber-500/30 text-xs text-amber-100 outline-none focus:border-emerald-400 resize-y"
              />
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-500/60 text-xs text-rose-200 font-bold">
                ⚠️ {errorMsg}
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  onClose();
                }}
                className="px-4 py-2.5 rounded-xl bg-black/60 hover:bg-black/80 border border-amber-500/30 text-amber-200 text-xs font-bold cursor-pointer"
              >
                Avbryt
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm cursor-pointer shadow-lg disabled:opacity-50"
              >
                {submitting ? 'Sender til eier...' : '📨 Send tilbakemelding til eier'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
