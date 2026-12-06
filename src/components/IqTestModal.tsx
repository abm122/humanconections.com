/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  Flag,
  HelpCircle,
  MinusCircle,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  computeIqScoreReport,
  IQ_DOMAIN_META,
  IQ_QUESTIONS,
  IqQuestion,
  QUICK_IQ_QUESTION_IDS,
} from '../data/iqTestData';
import {
  IqGlyphCellSvg,
  IqSpatialCube3DSvg,
  IqSpatialCubeNetSvg,
  IqSpatialShapeSvg,
} from './IqMatrixSvg';
import { sounds } from '../audio/soundEngine';

interface IqTestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TestPhase = 'setup' | 'active' | 'results';
type TestLengthMode = 'full' | 'quick';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const ALPHABET_MAP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch, idx) => ({
  ch,
  num: idx + 1,
}));

const formatMmSs = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const IqTestModal: React.FC<IqTestModalProps> = ({ isOpen, onClose }) => {
  const [phase, setPhase] = useState<TestPhase>('setup');
  const [lengthMode, setLengthMode] = useState<TestLengthMode>('full');
  const [isTimed, setIsTimed] = useState<boolean>(true);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [scratchpad, setScratchpad] = useState<string>('');
  const [showAlphabetRef, setShowAlphabetRef] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState<boolean>(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'missed'>('all');

  const activeQuestions: IqQuestion[] = useMemo(() => {
    if (lengthMode === 'quick') {
      const set = new Set(QUICK_IQ_QUESTION_IDS);
      return IQ_QUESTIONS.filter((q) => set.has(q.id));
    }
    return IQ_QUESTIONS;
  }, [lengthMode]);

  const timeLimitSeconds = lengthMode === 'full' ? 25 * 60 : 15 * 60;

  useEffect(() => {
    if (!isOpen || phase !== 'active') return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, phase]);

  useEffect(() => {
    if (isOpen && phase === 'active' && isTimed && elapsedSeconds >= timeLimitSeconds) {
      sounds.playLineComplete();
      setConfirmSubmitOpen(false);
      setPhase('results');
    }
  }, [isOpen, phase, isTimed, elapsedSeconds, timeLimitSeconds]);

  const resetForNewTest = () => {
    setPhase('setup');
    setCurrentIndex(0);
    setAnswers({});
    setFlaggedIds({});
    setScratchpad('');
    setElapsedSeconds(0);
    setConfirmSubmitOpen(false);
    setReviewFilter('all');
    setShowAlphabetRef(false);
  };

  const handleClose = () => {
    sounds.playClick();
    onClose();
  };

  const handleStartTest = () => {
    sounds.playClick();
    setCurrentIndex(0);
    setAnswers({});
    setFlaggedIds({});
    setElapsedSeconds(0);
    setConfirmSubmitOpen(false);
    setReviewFilter('all');
    setPhase('active');
  };

  const handleSubmitTest = (force = false) => {
    const answeredCount = activeQuestions.filter(
      (q) => typeof answers[q.id] === 'number'
    ).length;
    if (!force && answeredCount < activeQuestions.length) {
      sounds.playClick();
      setConfirmSubmitOpen(true);
      return;
    }
    sounds.playLineComplete();
    setConfirmSubmitOpen(false);
    setPhase('results');
  };

  const currentQuestion = activeQuestions[currentIndex] || activeQuestions[0];
  const answeredCount = activeQuestions.filter(
    (q) => typeof answers[q.id] === 'number'
  ).length;
  const remainingSeconds = Math.max(0, timeLimitSeconds - elapsedSeconds);
  const isLowTime = isTimed && remainingSeconds <= 120;

  const scoreReport = useMemo(() => {
    if (phase !== 'results') return null;
    return computeIqScoreReport(activeQuestions, answers);
  }, [phase, activeQuestions, answers]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-6xl bg-gradient-to-b from-slate-900 via-[#0d1526] to-slate-950 border border-sky-500/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-slate-100 my-auto max-h-[95vh]">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 text-slate-950 flex items-center justify-center shrink-0 shadow-lg">
              <Brain className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-heading font-black text-base sm:text-xl text-white tracking-tight truncate">
                Avansert IQ-Test
              </h2>
              {phase === 'active' && currentQuestion ? (
                <p className="text-xs text-slate-300 mt-0.5 truncate">
                  Oppgave {currentIndex + 1} av {activeQuestions.length} ·{' '}
                  <span className={IQ_DOMAIN_META[currentQuestion.domain].accent}>
                    {currentQuestion.domainLabel}
                  </span>{' '}
                  · {currentQuestion.difficultyLabel}
                </p>
              ) : (
                <p className="text-xs text-slate-400 mt-0.5 truncate">
                  Visuelle matriser · Deduktiv logikk · Tall &amp; krypto · Romlig 3D
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {phase === 'active' && (
              <>
                <div
                  className={`px-3 py-1.5 rounded-xl border font-mono tabular-nums font-bold text-xs sm:text-sm flex items-center gap-1.5 ${
                    isLowTime
                      ? 'bg-rose-950/70 border-rose-500/60 text-rose-200'
                      : 'bg-slate-800/90 border-slate-700 text-sky-200'
                  }`}
                >
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>
                    {isTimed
                      ? formatMmSs(remainingSeconds)
                      : `Tid: ${formatMmSs(elapsedSeconds)}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSubmitTest(false)}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-400 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs sm:text-sm cursor-pointer transition-all whitespace-nowrap shrink-0 shadow-md"
                >
                  Lever test ({answeredCount}/{activeQuestions.length})
                </button>
              </>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors border border-slate-700 shrink-0"
              aria-label="Lukk"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* SETUP PHASE */}
        {phase === 'setup' && (
          <div className="p-5 sm:p-8 overflow-y-auto flex-1 space-y-6">
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="space-y-2">
                <h3 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">
                  Utfordre hjernecellene med ekte dybdeoppgaver
                </h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Denne testen inneholder ingen enkle oppvarmingsspørsmål. Her møter du
                  flerdimensjonale Raven-matriser, visuell XOR-logikk, 3D-terningbretting,
                  rekursive tallfølger, sannhetsgåter, chiffer og Bayesiansk tenkning.
                </p>
              </div>

              {/* Format picker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setLengthMode('full');
                  }}
                  className={`p-5 rounded-2xl border-2 text-left transition-all cursor-pointer space-y-2 ${
                    lengthMode === 'full'
                      ? 'bg-sky-950/50 border-sky-400 shadow-lg ring-2 ring-sky-400/30'
                      : 'bg-slate-900/70 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-heading font-black text-base sm:text-lg text-white">
                      Komplett IQ-Test
                    </span>
                    <span className="font-mono text-xs font-bold text-sky-300">
                      {lengthMode === 'full' ? '✓ Valgt' : '18 oppgaver'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    18 håndlagde oppgaver på middels til ekspertnivå · Anbefalt tid: 25 minutter.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setLengthMode('quick');
                  }}
                  className={`p-5 rounded-2xl border-2 text-left transition-all cursor-pointer space-y-2 ${
                    lengthMode === 'quick'
                      ? 'bg-sky-950/50 border-sky-400 shadow-lg ring-2 ring-sky-400/30'
                      : 'bg-slate-900/70 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-heading font-black text-base sm:text-lg text-white">
                      Kort Dybdetest
                    </span>
                    <span className="font-mono text-xs font-bold text-sky-300">
                      {lengthMode === 'quick' ? '✓ Valgt' : '10 oppgaver'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    10 utvalgte nøtter på tvers av alle 5 områder · Anbefalt tid: 15 minutter.
                  </p>
                </button>
              </div>

              {/* Timer mode toggle */}
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <div className="font-heading font-bold text-sm text-white">
                    Nedtelling og tidsramme
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {isTimed
                      ? `Klokken teller ned fra ${lengthMode === 'full' ? '25:00' : '15:00'} og leverer automatisk når tiden er ute.`
                      : 'Uten tidsgrense — tiden telles oppover så du kan tenke så lenge du vil.'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setIsTimed(true);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all whitespace-nowrap shrink-0 border ${
                      isTimed
                        ? 'bg-sky-500 text-slate-950 border-sky-400'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    Med tidsgrense
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setIsTimed(false);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all whitespace-nowrap shrink-0 border ${
                      !isTimed
                        ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    Uten tidsgrense
                  </button>
                </div>
              </div>

              {/* Domains overview */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {(Object.keys(IQ_DOMAIN_META) as (keyof typeof IQ_DOMAIN_META)[]).map((dom) => (
                  <div
                    key={dom}
                    className="p-3 rounded-xl bg-slate-900/60 border border-slate-800"
                  >
                    <div className={`text-xs font-bold ${IQ_DOMAIN_META[dom].accent}`}>
                      {IQ_DOMAIN_META[dom].shortLabel}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      {IQ_DOMAIN_META[dom].label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start gap-2.5">
                <HelpCircle className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>
                  Du får innebygd <strong>Kladd &amp; Notatblokk</strong>, alfabettabell (A=1..Z=26)
                  og mulighet til å flagge vanskelige oppgaver og hoppe fritt frem og tilbake.
                  Resultatet gir en estimert kognitiv indeks med full steg-for-steg fasit, ment for
                  trening og underholdning (ikke klinisk diagnostikk).
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm cursor-pointer transition-colors whitespace-nowrap shrink-0"
                >
                  Avbryt
                </button>
                <button
                  type="button"
                  onClick={handleStartTest}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-400 to-indigo-400 hover:brightness-110 active:scale-95 text-slate-950 font-black text-sm sm:text-base cursor-pointer shadow-lg transition-all whitespace-nowrap shrink-0"
                >
                  Start IQ-test ({activeQuestions.length} oppgaver)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ACTIVE TEST PHASE */}
        {phase === 'active' && currentQuestion && (
          <div className="p-3 sm:p-5 overflow-y-auto flex-1 space-y-4">
            {confirmSubmitOpen && (
              <div className="p-3.5 rounded-2xl bg-amber-950/70 border border-amber-400/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="text-xs sm:text-sm text-amber-100">
                  Du har svart på <strong>{answeredCount}</strong> av{' '}
                  <strong>{activeQuestions.length}</strong> oppgaver. Vil du levere testen og se
                  fasiten nå?
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmSubmitOpen(false)}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Fortsett testen
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmitTest(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:brightness-110 text-slate-950 font-black text-xs cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Ja, lever nå
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* LEFT / MAIN STAGE (~65%) */}
              <div className="lg:col-span-8 bg-slate-900/75 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-slate-400">
                      Oppgave {currentIndex + 1} · {currentQuestion.domainLabel} ·{' '}
                      {currentQuestion.difficultyLabel}
                    </div>
                    <h3 className="font-heading font-black text-lg sm:text-xl text-white mt-0.5">
                      {currentQuestion.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setFlaggedIds((prev) => ({
                        ...prev,
                        [currentQuestion.id]: !prev[currentQuestion.id],
                      }));
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                      flaggedIds[currentQuestion.id]
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>
                      {flaggedIds[currentQuestion.id] ? 'Flagget' : 'Flagg oppgave'}
                    </span>
                  </button>
                </div>

                <div className="text-sm sm:text-[15px] text-slate-200 leading-relaxed whitespace-pre-line font-medium bg-slate-950/60 border border-slate-800/90 rounded-xl p-4">
                  {currentQuestion.prompt}
                </div>

                {/* VISUAL MATRIX 3x3 + OPTIONS A-F */}
                {currentQuestion.type === 'matrix_visual' &&
                  currentQuestion.matrixCells &&
                  currentQuestion.matrixOptions && (
                    <div className="space-y-5">
                      <div className="flex justify-center">
                        <div className="grid grid-cols-3 gap-2 sm:gap-2.5 p-2.5 sm:p-3 rounded-2xl bg-slate-950 border border-slate-700/80 shadow-inner w-full max-w-[330px]">
                          {currentQuestion.matrixCells.map((cell, idx) => (
                            <div
                              key={idx}
                              className="aspect-square rounded-xl bg-slate-900 border border-slate-700/90 p-1.5 flex items-center justify-center"
                            >
                              <IqGlyphCellSvg cell={cell} />
                            </div>
                          ))}
                          {/* Cell 9 */}
                          {(() => {
                            const selectedIdx = answers[currentQuestion.id];
                            const selectedOpt =
                              typeof selectedIdx === 'number'
                                ? currentQuestion.matrixOptions![selectedIdx]
                                : null;
                            return (
                              <div
                                className={`aspect-square rounded-xl border-2 p-1.5 flex items-center justify-center relative ${
                                  selectedOpt
                                    ? 'bg-sky-950/40 border-sky-400 border-dashed'
                                    : 'bg-slate-900/50 border-amber-400/60 border-dashed'
                                }`}
                              >
                                {selectedOpt ? (
                                  <>
                                    <IqGlyphCellSvg cell={selectedOpt} />
                                    <span className="absolute bottom-1 right-1.5 text-[10px] font-mono font-black text-sky-300">
                                      {LETTERS[selectedIdx]}
                                    </span>
                                  </>
                                ) : (
                                  <span className="font-heading font-black text-2xl text-amber-300">
                                    ?
                                  </span>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-bold text-slate-400">
                          Velg figur som passer i det 9. feltet:
                        </div>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                          {currentQuestion.matrixOptions.map((opt, idx) => {
                            const isSelected = answers[currentQuestion.id] === idx;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  sounds.playClick();
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [currentQuestion.id]: idx,
                                  }));
                                }}
                                className={`p-2 rounded-xl border-2 flex flex-col items-center gap-1.5 cursor-pointer transition-all ${
                                  isSelected
                                    ? 'bg-sky-500/20 border-sky-400 ring-2 ring-sky-400/40'
                                    : 'bg-slate-950/80 border-slate-700 hover:border-slate-500'
                                }`}
                              >
                                <div className="w-16 h-16 sm:w-[70px] sm:h-[70px]">
                                  <IqGlyphCellSvg cell={opt} />
                                </div>
                                <div className="text-xs font-mono font-black text-slate-200 flex items-center gap-1">
                                  <span>{LETTERS[idx]}</span>
                                  {isSelected && (
                                    <span className="text-sky-300 font-sans">· Valgt</span>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                {/* SPATIAL CUBE NET */}
                {currentQuestion.type === 'spatial_cube' && currentQuestion.cubeOptions && (
                  <div className="space-y-5">
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col items-center gap-2">
                      <IqSpatialCubeNetSvg />
                      <p className="text-xs text-slate-400 text-center">
                        Utsiden vender mot deg · Brettes bakover med fylt rute som front
                      </p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {currentQuestion.cubeOptions.map((opt, idx) => {
                        const isSelected = answers[currentQuestion.id] === idx;
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => {
                              sounds.playClick();
                              setAnswers((prev) => ({
                                ...prev,
                                [currentQuestion.id]: idx,
                              }));
                            }}
                            className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-2 cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-sky-500/20 border-sky-400 ring-2 ring-sky-400/40'
                                : 'bg-slate-950/80 border-slate-700 hover:border-slate-500'
                            }`}
                          >
                            <IqSpatialCube3DSvg option={opt} />
                            <span className="text-xs font-mono font-black text-slate-100">
                              {opt.label} {isSelected ? '· Valgt' : ''}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* SPATIAL ROTATION */}
                {currentQuestion.type === 'spatial_rotation' &&
                  currentQuestion.rotationOptions && (
                    <div className="space-y-5">
                      <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col items-center gap-2">
                        <span className="text-xs font-bold text-slate-400">
                          Referansefigur
                        </span>
                        <IqSpatialShapeSvg
                          option={{ rotationDeg: 0, mirrored: false, dotCorner: 'default' }}
                          className="w-28 h-28"
                        />
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {currentQuestion.rotationOptions.map((opt, idx) => {
                          const isSelected = answers[currentQuestion.id] === idx;
                          return (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() => {
                                sounds.playClick();
                                setAnswers((prev) => ({
                                  ...prev,
                                  [currentQuestion.id]: idx,
                                }));
                              }}
                              className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-2 cursor-pointer transition-all ${
                                isSelected
                                  ? 'bg-sky-500/20 border-sky-400 ring-2 ring-sky-400/40'
                                  : 'bg-slate-950/80 border-slate-700 hover:border-slate-500'
                              }`}
                            >
                              <IqSpatialShapeSvg option={opt} />
                              <span className="text-xs font-mono font-black text-slate-100">
                                {opt.label} {isSelected ? '· Valgt' : ''}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                {/* TEXT OPTIONS */}
                {currentQuestion.type === 'text_choice' && currentQuestion.textOptions && (
                  <div className="grid grid-cols-1 gap-2.5">
                    {currentQuestion.textOptions.map((opt, idx) => {
                      const isSelected = answers[currentQuestion.id] === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            setAnswers((prev) => ({
                              ...prev,
                              [currentQuestion.id]: idx,
                            }));
                          }}
                          className={`w-full p-3.5 rounded-xl border-2 text-left flex items-center justify-between gap-3 cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-sky-500/20 border-sky-400 text-white ring-2 ring-sky-400/30'
                              : 'bg-slate-950/75 border-slate-700 text-slate-200 hover:border-slate-500'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-7 h-7 rounded-lg font-mono font-black text-xs flex items-center justify-center shrink-0 ${
                                isSelected
                                  ? 'bg-sky-400 text-slate-950'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              {LETTERS[idx]}
                            </span>
                            <span className="text-sm sm:text-[15px] font-semibold leading-snug">
                              {opt}
                            </span>
                          </div>
                          {isSelected && (
                            <span className="text-xs font-bold text-sky-300 shrink-0 whitespace-nowrap">
                              Valgt
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Navigation footer */}
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={() => {
                      sounds.playClick();
                      setCurrentIndex((i) => Math.max(0, i - 1));
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Forrige</span>
                  </button>

                  {currentIndex < activeQuestions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setCurrentIndex((i) =>
                          Math.min(activeQuestions.length - 1, i + 1)
                        );
                      }}
                      className="px-5 py-2 rounded-xl bg-sky-400 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Neste oppgave</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSubmitTest(false)}
                      className="px-5 py-2 rounded-xl bg-emerald-400 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Fullfør &amp; se resultat</span>
                      <Sparkles className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* RIGHT DECK (~35%): NAVIGATOR + SCRATCHPAD */}
              <div className="lg:col-span-4 space-y-4">
                {/* Question Navigator */}
                <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-heading font-bold text-sm text-white">
                      Oppgaveoversikt
                    </h4>
                    <span className="text-xs font-mono tabular-nums text-slate-400">
                      {answeredCount}/{activeQuestions.length} besvart
                    </span>
                  </div>

                  <div className="grid grid-cols-6 gap-1.5">
                    {activeQuestions.map((q, idx) => {
                      const isCurrent = idx === currentIndex;
                      const isAnswered = typeof answers[q.id] === 'number';
                      const isFlagged = Boolean(flaggedIds[q.id]);
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            setCurrentIndex(idx);
                          }}
                          title={`Oppgave ${idx + 1}: ${q.title}${
                            isFlagged ? ' (Flagget)' : ''
                          }`}
                          className={`relative h-9 rounded-lg font-mono tabular-nums text-xs font-bold cursor-pointer transition-all border ${
                            isCurrent
                              ? 'ring-2 ring-white border-white bg-sky-500 text-slate-950'
                              : isFlagged
                              ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                              : isAnswered
                              ? 'bg-sky-500/25 border-sky-400/60 text-sky-100'
                              : 'bg-slate-950 border-slate-700 text-slate-400 hover:border-slate-500'
                          }`}
                        >
                          {idx + 1}
                          {isFlagged && (
                            <span
                              className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-slate-950"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400 pt-1">
                    <span>Blå = besvart</span>
                    <span>·</span>
                    <span className="text-amber-300">Gul prikk = flagget</span>
                    <span>·</span>
                    <span>Mørk = ubesvart</span>
                  </div>
                </div>

                {/* Built-in Scratchpad & Alphabet Helper */}
                <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-heading font-bold text-sm text-white">
                      Kladd &amp; Notatblokk
                    </h4>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShowAlphabetRef((v) => !v)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-sky-300 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {showAlphabetRef ? 'Skjul A–Z' : 'Vis A=1..Z=26'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setScratchpad('')}
                        disabled={!scratchpad}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 cursor-pointer"
                        title="Tøm kladd"
                      >
                        <Eraser className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {showAlphabetRef && (
                    <div className="grid grid-cols-7 gap-1 p-2 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[10px] text-slate-300">
                      {ALPHABET_MAP.map(({ ch, num }) => (
                        <div
                          key={ch}
                          className="text-center py-0.5 rounded bg-slate-900 border border-slate-800/80"
                        >
                          <span className="text-sky-300 font-bold">{ch}</span>={num}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1">
                    {['▲', '●', '■', '→', '≠', '∈', '²', '°'].map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => setScratchpad((prev) => `${prev}${sym}`)}
                        className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
                      >
                        {sym}
                      </button>
                    ))}
                  </div>

                  <textarea
                    value={scratchpad}
                    onChange={(e) => setScratchpad(e.target.value)}
                    rows={7}
                    placeholder="Bruk denne kladden til å regne differanser, sette opp logikk-rutenett (1–4) eller skrive ned bokstavverdier..."
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-sky-400 focus:outline-none p-3 text-xs sm:text-sm font-mono text-slate-100 placeholder:text-slate-500 resize-y"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* RESULTS PHASE */}
        {phase === 'results' && scoreReport && (
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
            {/* Hero Result Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-5 p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-sky-950/80 via-slate-900 to-indigo-950/70 border border-sky-400/50 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-sky-300 uppercase tracking-wider">
                    Estimert Kognitiv Indeks
                  </div>
                  <div className="flex items-baseline gap-3 mt-1">
                    <span className="font-heading font-black text-5xl sm:text-6xl text-white tabular-nums">
                      {scoreReport.tier.estimatedIq}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-emerald-300">
                      {scoreReport.tier.percentileLabel}
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-lg text-white mt-2">
                    {scoreReport.tier.tierTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                    {scoreReport.tier.tierDescription}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-700/70 flex items-center justify-between text-xs font-mono tabular-nums text-slate-200">
                  <span>
                    Riktige: {scoreReport.rawCorrect} / {activeQuestions.length} (
                    {scoreReport.percent}%)
                  </span>
                  <span>Tid brukt: {formatMmSs(elapsedSeconds)}</span>
                </div>
              </div>

              {/* Domain Breakdown */}
              <div className="lg:col-span-7 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-heading font-bold text-sm sm:text-base text-white">
                    Profil per tankeområde
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    Vektet etter vanskelighetsgrad
                  </span>
                </div>

                <div className="space-y-3">
                  {scoreReport.domainStats.map((stat) => (
                    <div key={stat.domain} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span
                          className={`font-bold ${IQ_DOMAIN_META[stat.domain].accent}`}
                        >
                          {stat.label}
                        </span>
                        <span className="font-mono tabular-nums text-slate-300">
                          {stat.correct} / {stat.total} · {stat.percent} %
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 transition-all duration-500"
                          style={{ width: `${stat.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-slate-400 pt-1 leading-relaxed">
                  Merk: Indeksen er kalibrert for denne oppgavebanken som mental trening og
                  underholdning — den erstatter ikke en autorisert klinisk IQ-test.
                </p>
              </div>
            </div>

            {/* Detailed Step-by-Step Review */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h4 className="font-heading font-black text-base sm:text-lg text-white">
                  Fasit og steg-for-steg forklaringer
                </h4>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewFilter('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border whitespace-nowrap shrink-0 ${
                      reviewFilter === 'all'
                        ? 'bg-sky-400 text-slate-950 border-sky-300'
                        : 'bg-slate-900 text-slate-300 border-slate-700'
                    }`}
                  >
                    Alle ({activeQuestions.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewFilter('missed')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border whitespace-nowrap shrink-0 ${
                      reviewFilter === 'missed'
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-slate-900 text-slate-300 border-slate-700'
                    }`}
                  >
                    Kun feil / ubesvart (
                    {activeQuestions.length - scoreReport.rawCorrect})
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {activeQuestions
                  .map((q, idx) => ({ q, idx }))
                  .filter(({ q }) =>
                    reviewFilter === 'all' ? true : answers[q.id] !== q.correctIndex
                  )
                  .map(({ q, idx }) => {
                    const userChoice = answers[q.id];
                    const isUnanswered = typeof userChoice !== 'number';
                    const isCorrect = userChoice === q.correctIndex;

                    const getChoiceLabel = (choiceIdx: number) => {
                      if (q.type === 'text_choice' && q.textOptions) {
                        return `${LETTERS[choiceIdx]} · ${q.textOptions[choiceIdx]}`;
                      }
                      return `Alternativ ${LETTERS[choiceIdx]}`;
                    };

                    return (
                      <div
                        key={q.id}
                        className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-sm font-heading font-bold text-white">
                            {idx + 1}. {q.title}{' '}
                            <span className="text-xs font-normal text-slate-400">
                              · {q.domainLabel} · {q.difficultyLabel}
                            </span>
                          </div>
                          <div
                            className={`flex items-center gap-1.5 text-xs font-bold ${
                              isCorrect
                                ? 'text-emerald-300'
                                : isUnanswered
                                ? 'text-slate-400'
                                : 'text-rose-300'
                            }`}
                          >
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Riktig</span>
                              </>
                            ) : isUnanswered ? (
                              <>
                                <MinusCircle className="w-4 h-4" />
                                <span>Ikke besvart</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-4 h-4" />
                                <span>Feil svar</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                          <div>
                            Ditt svar:{' '}
                            <strong
                              className={
                                isCorrect
                                  ? 'text-emerald-300'
                                  : isUnanswered
                                  ? 'text-slate-400'
                                  : 'text-rose-300'
                              }
                            >
                              {isUnanswered ? 'Ingen' : getChoiceLabel(userChoice)}
                            </strong>
                          </div>
                          <div>
                            Riktig fasit:{' '}
                            <strong className="text-emerald-300">
                              {getChoiceLabel(q.correctIndex)}
                            </strong>
                          </div>
                        </div>

                        {q.type === 'matrix_visual' && q.matrixOptions && (
                          <div className="flex flex-wrap items-center gap-4 pt-1">
                            {!isUnanswered && !isCorrect && (
                              <div className="flex items-center gap-2 p-2 rounded-xl bg-rose-950/30 border border-rose-500/30">
                                <span className="text-[11px] font-bold text-rose-200">
                                  Ditt ({LETTERS[userChoice]}):
                                </span>
                                <div className="w-11 h-11">
                                  <IqGlyphCellSvg cell={q.matrixOptions[userChoice]} />
                                </div>
                              </div>
                            )}
                            <div className="flex items-center gap-2 p-2 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
                              <span className="text-[11px] font-bold text-emerald-200">
                                Fasit ({LETTERS[q.correctIndex]}):
                              </span>
                              <div className="w-11 h-11">
                                <IqGlyphCellSvg cell={q.matrixOptions[q.correctIndex]} />
                              </div>
                            </div>
                          </div>
                        )}

                        {q.type === 'spatial_cube' && q.cubeOptions && (
                          <div className="flex flex-wrap items-center gap-4 pt-1">
                            <div className="flex items-center gap-2 p-2 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
                              <span className="text-[11px] font-bold text-emerald-200">
                                Fasit ({LETTERS[q.correctIndex]}):
                              </span>
                              <IqSpatialCube3DSvg
                                option={q.cubeOptions[q.correctIndex]}
                                className="w-14 h-14"
                              />
                            </div>
                          </div>
                        )}

                        {q.type === 'spatial_rotation' && q.rotationOptions && (
                          <div className="flex flex-wrap items-center gap-4 pt-1">
                            <div className="flex items-center gap-2 p-2 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
                              <span className="text-[11px] font-bold text-emerald-200">
                                Fasit ({LETTERS[q.correctIndex]}):
                              </span>
                              <IqSpatialShapeSvg
                                option={q.rotationOptions[q.correctIndex]}
                                className="w-14 h-14"
                              />
                            </div>
                          </div>
                        )}

                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-950/60 border border-slate-800/80 rounded-xl p-3">
                          <strong className="text-sky-300">Forklaring:</strong>{' '}
                          {q.explanation}
                        </p>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Results Footer */}
            <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  resetForNewTest();
                }}
                className="px-5 py-2.5 rounded-xl bg-sky-400 hover:brightness-110 text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Ta testen på nytt</span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm cursor-pointer whitespace-nowrap shrink-0"
              >
                Lukk
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
