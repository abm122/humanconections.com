/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { sounds } from '../audio/soundEngine';
import { sessionTimer } from '../services/sessionTimer';
import { authService } from '../services/authService';
import { useTranslation } from '../services/i18n';
import { getBingoUiTexts } from '../services/bingoUiI18n';
import { getTitleScreenTexts } from '../services/titleScreenI18n';
import { screenModeService, ScreenDeviceMode } from '../services/screenMode';

interface GameModeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenOwnerControl?: () => void;
  onSelectBigScreen: () => void;
  onSelectRemoteBingo: () => void;
  onSelectAdultQuiz?: () => void;
  onSelectFamilyQuiz?: () => void;
  onSelectChristmasQuiz?: () => void;
  onSelectSeniorQuiz?: () => void;
  onSelectTigrinyaKidsQuiz?: () => void;
  onSelectMemory?: () => void;
  onSelectHintQuiz?: () => void;
  onSelectStoryTwister?: () => void;
  onSelectEscapeRoom?: () => void;
  onSelectIqTest?: () => void;
  onSelectClassicBoard: () => void;
}

export const GameModeSelectorModal: React.FC<GameModeSelectorModalProps> = ({
  isOpen,
  onClose,
  onOpenOwnerControl,
  onSelectBigScreen,
  onSelectRemoteBingo,
  onSelectAdultQuiz,
  onSelectFamilyQuiz,
  onSelectChristmasQuiz,
  onSelectSeniorQuiz,
  onSelectTigrinyaKidsQuiz,
  onSelectMemory,
  onSelectHintQuiz,
  onSelectStoryTwister,
  onSelectEscapeRoom,
  onSelectIqTest,
  onSelectClassicBoard,
}) => {
  const { lang } = useTranslation();
  const ui = getBingoUiTexts(lang);
  const ts = getTitleScreenTexts(lang);
  const [sessionRemaining, setSessionRemaining] = useState<string>(() => sessionTimer.getFormattedRemaining());
  const [screenDevice, setScreenDevice] = useState<ScreenDeviceMode>(() => screenModeService.getMode());
  const currentUser = authService.getCurrentUser();
  const isOwner = authService.isOwnerAuthenticated();

  useEffect(() => {
    const unsub = sessionTimer.subscribe(() => {
      setSessionRemaining(sessionTimer.getFormattedRemaining());
    });
    const unsubScreen = screenModeService.subscribe(() => {
      setScreenDevice(screenModeService.getMode());
    });
    return () => {
      unsub();
      unsubScreen();
    };
  }, []);

  if (!isOpen) return null;

  const isBigScreen = screenDevice === 'big_screen';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className={`relative w-full ${isBigScreen ? 'max-w-[94vw]' : 'max-w-5xl'} bg-gradient-to-b from-[#1b1109] via-[#120a05] to-[#0a0502] border-2 border-amber-400 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-amber-50 my-auto max-h-[94vh]`}>
        
        {/* Header */}
        <div className="bg-gradient-to-r from-[#2a170b] via-[#1c0f06] to-[#2a170b] p-4 sm:p-5 border-b border-amber-500/30 flex items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center font-black text-2xl shadow-lg ring-2 ring-white/20 shrink-0">
              🎉
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-black text-base sm:text-xl text-white tracking-wide">
                  {ui.selectorTitle}
                </h3>
              </div>
              <p className="text-2xs sm:text-xs text-amber-200/80 mt-0.5">
                <strong>{currentUser.name || ui.host}</strong> · {ui.selectorSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isOwner && onOpenOwnerControl && (
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  onClose();
                  onOpenOwnerControl();
                }}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 text-slate-950 font-black text-xs cursor-pointer shadow-md hover:brightness-110 transition-all flex items-center gap-1"
              >
                <span>👑</span>
                <span>{ts.ownerPanel}</span>
              </button>
            )}
            <button
              onClick={() => {
                sounds.playClick();
                onClose();
              }}
              className="w-9 h-9 rounded-xl bg-black/40 hover:bg-black/60 text-amber-300 hover:text-white flex items-center justify-center font-bold cursor-pointer transition-all border border-amber-500/30"
              title={ui.close}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1 text-left">
          
          {/* Active Time Status Strip */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-black/60 to-emerald-950/80 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs sm:text-sm font-bold text-emerald-200">
              {sessionTimer.isTrialSession() ? ui.selectorTrialNote : ui.selectorOpenAllNote}
            </div>
            <div className="font-mono tabular-nums font-black text-base sm:text-lg text-emerald-300">
              {sessionRemaining}
            </div>
          </div>

          <div className={`grid grid-cols-1 lg:grid-cols-2 ${isBigScreen ? 'xl:grid-cols-3' : ''} gap-3`}>
            
            {/* 1. STORSKJERM BINGO */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[#241508] to-black/80 border-2 border-amber-500/50 hover:border-amber-400 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg group">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-400/50 text-amber-300 flex items-center justify-center text-2xl shrink-0">
                  📺
                </div>
                <div>
                  <h4 className="font-heading font-black text-sm sm:text-base text-amber-100">
                    1. {ui.selectorGames.bingoTitle} &amp; {ui.selectorGames.musicTitle}
                  </h4>
                  <p className="text-xs text-amber-200/80 mt-0.5 leading-relaxed">
                    {ui.selectorGames.bingoDesc} · {ui.selectorGames.musicDesc}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  onClose();
                  onSelectBigScreen();
                }}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs sm:text-sm shrink-0 cursor-pointer shadow-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <span>{ui.selectorSelectBtn}</span>
                <span>➔</span>
              </button>
            </div>

            {/* 2. REMOTE BINGO */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[#0c1f1b] to-black/80 border-2 border-cyan-500/50 hover:border-cyan-400 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg group">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 flex items-center justify-center text-2xl shrink-0">
                  📡
                </div>
                <div>
                  <h4 className="font-heading font-black text-sm sm:text-base text-cyan-100">
                    2. {ui.selectorGames.remoteTitle}
                  </h4>
                  <p className="text-xs text-cyan-100/80 mt-0.5 leading-relaxed">
                    {ui.selectorGames.remoteDesc}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  onClose();
                  onSelectRemoteBingo();
                }}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs sm:text-sm shrink-0 cursor-pointer shadow-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <span>{ui.selectorSelectBtn}</span>
                <span>➔</span>
              </button>
            </div>

            {/* 3. ADULT QUIZ */}
            {onSelectAdultQuiz && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#24132b] to-black/80 border-2 border-purple-500/50 hover:border-purple-400 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg group">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-purple-500/20 border border-purple-400/50 text-purple-200 flex items-center justify-center text-2xl shrink-0">
                    🎭
                  </div>
                  <div>
                    <h4 className="font-heading font-black text-sm sm:text-base text-purple-100">
                      3. {ui.selectorGames.quizAdultTitle}
                    </h4>
                    <p className="text-xs text-purple-100/80 mt-0.5 leading-relaxed">
                      {ui.selectorGames.quizAdultDesc}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    onClose();
                    onSelectAdultQuiz();
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-400 to-fuchsia-400 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs sm:text-sm shrink-0 cursor-pointer shadow-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <span>{ui.selectorSelectBtn}</span>
                  <span>➔</span>
                </button>
              </div>
            )}

            {/* 4. FAMILY QUIZ */}
            {onSelectFamilyQuiz && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#102618] to-black/80 border-2 border-emerald-500/50 hover:border-emerald-400 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg group">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 flex items-center justify-center text-2xl shrink-0">
                    🎈
                  </div>
                  <div>
                    <h4 className="font-heading font-black text-sm sm:text-base text-emerald-100">
                      4. {ui.selectorGames.quizFamilyTitle}
                    </h4>
                    <p className="text-xs text-emerald-100/80 mt-0.5 leading-relaxed">
                      {ui.selectorGames.quizFamilyDesc}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    onClose();
                    onSelectFamilyQuiz();
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs sm:text-sm shrink-0 cursor-pointer shadow-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <span>{ui.selectorSelectBtn}</span>
                  <span>➔</span>
                </button>
              </div>
            )}

            {/* 5. CHRISTMAS QUIZ */}
            {onSelectChristmasQuiz && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#2c0d14] via-[#1a0a0d] to-black/80 border-2 border-rose-500/60 hover:border-rose-400 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg group">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-rose-500/20 border border-rose-400/50 text-rose-200 flex items-center justify-center text-2xl shrink-0">
                    🎄
                  </div>
                  <div>
                    <h4 className="font-heading font-black text-sm sm:text-base text-rose-100">
                      5. {ui.selectorGames.quizChristmasTitle}
                    </h4>
                    <p className="text-xs text-rose-100/80 mt-0.5 leading-relaxed">
                      {ui.selectorGames.quizChristmasDesc}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    onClose();
                    onSelectChristmasQuiz();
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-500 hover:brightness-110 active:scale-95 text-white font-black text-xs sm:text-sm shrink-0 cursor-pointer shadow-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <span>{ui.selectorSelectBtn}</span>
                  <span>➔</span>
                </button>
              </div>
            )}

            {/* 6. MEMORY */}
            {onSelectMemory && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#0e2038] via-[#0c182c] to-black/80 border-2 border-sky-400/60 hover:border-sky-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg group">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-sky-500/20 border border-sky-400/50 text-sky-200 flex items-center justify-center text-2xl shrink-0">
                    🧩
                  </div>
                  <div>
                    <h4 className="font-heading font-black text-sm sm:text-base text-sky-100">
                      6. {ui.selectorGames.memoryTitle}
                    </h4>
                    <p className="text-xs text-sky-100/80 mt-0.5 leading-relaxed">
                      {ui.selectorGames.memoryDesc}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    onClose();
                    onSelectMemory();
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-400 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs sm:text-sm shrink-0 cursor-pointer shadow-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <span>{ui.selectorSelectBtn}</span>
                  <span>➔</span>
                </button>
              </div>
            )}

            {/* 7. SENIOR GRENLAND QUIZ */}
            {onSelectSeniorQuiz && (
              <div className="lg:col-span-2 p-4 rounded-2xl bg-gradient-to-r from-[#261a08] via-[#1a130b] to-[#0c1d1a] border-2 border-amber-400/70 hover:border-amber-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg group">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-400/60 text-amber-200 flex items-center justify-center text-2xl shrink-0">
                    👵
                  </div>
                  <div>
                    <h4 className="font-heading font-black text-sm sm:text-base text-amber-100">
                      7. {ui.selectorGames.quizSeniorTitle}
                    </h4>
                    <p className="text-xs text-amber-100/85 mt-0.5 leading-relaxed">
                      {ui.selectorGames.quizSeniorDesc}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    onClose();
                    onSelectSeniorQuiz();
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs sm:text-sm shrink-0 cursor-pointer shadow-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <span>{ui.selectorSelectBtn}</span>
                  <span>➔</span>
                </button>
              </div>
            )}

            {/* TIGRINJA BARNEQUIZ (< 14 ÅR) */}
            {onSelectTigrinyaKidsQuiz && (
              <div className="lg:col-span-2 p-4 rounded-2xl bg-gradient-to-r from-[#092128] via-[#101c1a] to-[#0a1d26] border-2 border-cyan-400/70 hover:border-cyan-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg group">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-cyan-400/20 border border-cyan-400/60 text-cyan-200 flex items-center justify-center text-2xl shrink-0">
                    🇪🇷
                  </div>
                  <div>
                    <h4 className="font-heading font-black text-sm sm:text-base text-cyan-100">
                      {ui.selectorGames.quizTigrinyaKidsTitle}
                    </h4>
                    <p className="text-xs text-cyan-100/85 mt-0.5 leading-relaxed">
                      {ui.selectorGames.quizTigrinyaKidsDesc}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    onClose();
                    onSelectTigrinyaKidsQuiz();
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs sm:text-sm shrink-0 cursor-pointer shadow-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <span>{ui.selectorSelectBtn}</span>
                  <span>➔</span>
                </button>
              </div>
            )}

            {/* 8. LAG-QUIZ MED HEMMELIGE HINT */}
            {onSelectHintQuiz && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#0e1a36] via-[#0c1428] to-black/80 border-2 border-cyan-400/60 hover:border-cyan-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg group">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 flex items-center justify-center text-2xl shrink-0">
                    🕵️
                  </div>
                  <div>
                    <h4 className="font-heading font-black text-sm sm:text-base text-cyan-100">
                      8. Lag-Quiz: Hemmelige Hint (13–18 år)
                    </h4>
                    <p className="text-xs text-cyan-100/80 mt-0.5 leading-relaxed">
                      Bilde, årstall og gåte fordelt på deltakerne · Snakk eller chat sammen innen 1 min!
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    onClose();
                    onSelectHintQuiz();
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-400 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs sm:text-sm shrink-0 cursor-pointer shadow-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <span>{ui.selectorSelectBtn}</span>
                  <span>➔</span>
                </button>
              </div>
            )}

            {/* 9. LÆRERIK HISTORIE-TVISTER */}
            {onSelectStoryTwister && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#2c1608] via-[#1c0f06] to-black/80 border-2 border-orange-400/60 hover:border-orange-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg group">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-orange-500/20 border border-orange-400/50 text-orange-200 flex items-center justify-center text-2xl shrink-0">
                    📖
                  </div>
                  <div>
                    <h4 className="font-heading font-black text-sm sm:text-base text-orange-100">
                      9. Lærerik Historie-Tvister
                    </h4>
                    <p className="text-xs text-orange-100/80 mt-0.5 leading-relaxed">
                      1 min til å skrive, skissere eller ta bilde · Appen skyter inn Fakta-kort underveis!
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    onClose();
                    onSelectStoryTwister();
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-rose-400 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs sm:text-sm shrink-0 cursor-pointer shadow-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <span>{ui.selectorSelectBtn}</span>
                  <span>➔</span>
                </button>
              </div>
            )}

            {/* 10. DIGITALT ESCAPE ROOM */}
            {onSelectEscapeRoom && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#08241d] via-[#091a16] to-black/80 border-2 border-emerald-400/65 hover:border-emerald-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg group">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 flex items-center justify-center text-2xl shrink-0">
                    🔐
                  </div>
                  <div>
                    <h4 className="font-heading font-black text-sm sm:text-base text-emerald-100">
                      10. Digitalt Escape Room (Lab · Museum · Neo-Oslo · Ubåt)
                    </h4>
                    <p className="text-xs text-emerald-100/80 mt-0.5 leading-relaxed">
                      4 ulike skjermer med unike brytere og ledetråder · Knekk 5 oppgaver før tiden renner ut!
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    onClose();
                    onSelectEscapeRoom();
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs sm:text-sm shrink-0 cursor-pointer shadow-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <span>{ui.selectorSelectBtn}</span>
                  <span>➔</span>
                </button>
              </div>
            )}

            {/* 11. AVANSERT IQ-TEST */}
            {onSelectIqTest && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#0b1933] via-[#0b1326] to-black/80 border-2 border-sky-400/65 hover:border-sky-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg group">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-sky-500/20 border border-sky-400/50 text-sky-200 flex items-center justify-center text-2xl shrink-0">
                    🧠
                  </div>
                  <div>
                    <h4 className="font-heading font-black text-sm sm:text-base text-sky-100">
                      11. Avansert IQ-Test (18 dype oppgaver · Kladd)
                    </h4>
                    <p className="text-xs text-sky-100/80 mt-0.5 leading-relaxed">
                      Raven-matriser, XOR, 3D-terninger, chiffer og logikk · Velg med eller uten tid!
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    onClose();
                    onSelectIqTest();
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-400 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs sm:text-sm shrink-0 cursor-pointer shadow-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <span>{ui.selectorSelectBtn}</span>
                  <span>➔</span>
                </button>
              </div>
            )}

            {/* CLASSIC BOARD OPTION */}
            <div className="lg:col-span-2 p-3.5 rounded-2xl bg-black/50 border border-amber-500/30 hover:border-amber-400/60 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 flex items-center justify-center text-xl shrink-0">
                  🎲
                </div>
                <div>
                  <h4 className="font-heading font-bold text-xs sm:text-sm text-amber-100">
                    {ui.selectorGames.bingoTitle} ({ui.modeAllInOne})
                  </h4>
                  <p className="text-[11px] text-amber-200/75 mt-0.5">
                    {ui.selectorGames.bingoDesc}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  onClose();
                  onSelectClassicBoard();
                }}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-100 font-bold text-xs shrink-0 cursor-pointer transition-all whitespace-nowrap"
              >
                {ui.selectorSelectBtn} ➔
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/60 border border-amber-500/30 text-2xs text-amber-200/90 leading-relaxed space-y-1">
            <div className="font-bold text-amber-300">
              {sessionTimer.isTrialSession() ? ui.selectorTrialNote : ui.selectorOpenAllNote}
            </div>
            <p className="font-mono text-emerald-300">⏱️ {sessionRemaining}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-black/60 border-t border-amber-500/20 text-center text-2xs text-amber-300/60 flex items-center justify-between px-5">
          <span>Human-connection · Enjoy Bingo</span>
          <span className="text-emerald-400 font-mono">
            {ts.all4Games} · {sessionRemaining}
          </span>
        </div>
      </div>
    </div>
  );
};
