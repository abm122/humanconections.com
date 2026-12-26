/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  HelpCircle,
  KeyRound,
  Link2,
  Lock,
  MessageSquare,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  HINT_QUIZ_CATEGORIES,
  TEAM_HINT_QUIZ_QUESTIONS,
  type HintQuizCategory,
} from '../data/teamHintQuizData';
import { groupGamesService } from '../services/groupGamesService';
import { socialSocket } from '../services/socialSocket';
import { DEFAULT_GROUP_TEAMS, type GroupGameRoomState, type GroupGameType } from '../types/groupGames';
import { HintVisualCard } from './HintVisualCard';
import { VoiceRoomBar } from './VoiceRoomBar';
import { VoiceRecordButton } from './VoiceRecordButton';
import { VoiceAudioBubble } from './VoiceAudioBubble';
import { voiceService } from '../services/voiceService';

interface TeamHintQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRoomCode?: string;
  initialPlayerName?: string;
  canHost?: boolean;
  suggestedHostCode?: string;
  onRequireHostAccess?: () => void;
  onRedirectToGroupGame?: (gameType: GroupGameType, roomCode: string) => void;
}

const ROLE_LABELS = ['Rolle A · Bilde-hint', 'Rolle B · Årstall & Tall', 'Rolle C · Gåte-hint', 'Rolle D · Bonus-spor'] as const;

const TEAM_STYLE: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  'team-red': { bg: 'bg-rose-500/15', border: 'border-rose-400/50', text: 'text-rose-200', dot: 'bg-rose-400' },
  'team-blue': { bg: 'bg-sky-500/15', border: 'border-sky-400/50', text: 'text-sky-200', dot: 'bg-sky-400' },
  'team-emerald': { bg: 'bg-emerald-500/15', border: 'border-emerald-400/50', text: 'text-emerald-200', dot: 'bg-emerald-400' },
  'team-amber': { bg: 'bg-amber-500/15', border: 'border-amber-400/50', text: 'text-amber-200', dot: 'bg-amber-400' },
};

export const TeamHintQuizModal: React.FC<TeamHintQuizModalProps> = ({
  isOpen,
  onClose,
  initialRoomCode,
  initialPlayerName,
  canHost = true,
  suggestedHostCode = '',
  onRequireHostAccess,
  onRedirectToGroupGame,
}) => {
  const [roomState, setRoomState] = useState<GroupGameRoomState | null>(() => {
    const s = groupGamesService.getState();
    return s?.gameType === 'hint_quiz' ? s : null;
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Entry setup state
  const [entryMode, setEntryMode] = useState<'host' | 'join'>(
    initialRoomCode || !canHost ? 'join' : 'host'
  );
  const [playerName, setPlayerName] = useState(
    () => initialPlayerName || socialSocket.getProfile().name || 'Spiller'
  );
  const [joinCode, setJoinCode] = useState(initialRoomCode || '');
  const [customHostCode, setCustomHostCode] = useState(suggestedHostCode || '');
  const [joinTeamId, setJoinTeamId] = useState(DEFAULT_GROUP_TEAMS[0].id);
  const [selectedCategory, setSelectedCategory] = useState<HintQuizCategory>('all');
  const [roundDurationSec, setRoundDurationSec] = useState<number>(60);
  const [totalRounds, setTotalRounds] = useState<number>(8);

  // Gameplay state
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [textAnswer, setTextAnswer] = useState('');
  const [chatText, setChatText] = useState('');
  const [chatScope, setChatScope] = useState<'team' | 'all'>('team');
  const [localRolePreview, setLocalRolePreview] = useState<0 | 1 | 2 | 3>(0);
  const [showOtherHintsPreview, setShowOtherHintsPreview] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const userClearedHostCodeRef = useRef(false);
  const myProfile = socialSocket.getProfile();

  useEffect(() => {
    if (!isOpen) return;
    const unsubState = groupGamesService.subscribe((next) => {
      if (next && next.gameType === 'hint_quiz') {
        setRoomState(next);
        setErrorMsg('');
      } else if (!next) {
        setRoomState(null);
      }
    });
    const unsubErr = groupGamesService.onError((err) => {
      if (err.redirectGameType && err.redirectGameType !== 'hint_quiz' && err.roomCode && onRedirectToGroupGame) {
        onRedirectToGroupGame(err.redirectGameType, err.roomCode);
        return;
      }
      setErrorMsg(err.message);
    });
    return () => {
      unsubState();
      unsubErr();
    };
  }, [isOpen, onRedirectToGroupGame]);

  // Sync entry mode & suggested host code when opening without an active room
  useEffect(() => {
    if (!isOpen) return;
    if (!roomState) {
      setEntryMode(initialRoomCode || !canHost ? 'join' : 'host');
    }
    if (suggestedHostCode && !userClearedHostCodeRef.current) {
      setCustomHostCode((prev) => prev || suggestedHostCode);
    }
  }, [isOpen, canHost, initialRoomCode, suggestedHostCode, roomState]);

  // Auto-join if opened with an initialRoomCode
  useEffect(() => {
    if (!isOpen || !initialRoomCode) return;
    const cleanCode = initialRoomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (cleanCode.length < 3) return;
    setJoinCode(cleanCode);
    setEntryMode('join');
    if (!roomState || roomState.roomCode !== cleanCode) {
      setIsSubmitting(true);
      void groupGamesService
        .joinLiveRoom(cleanCode, playerName, 'hint_quiz', joinTeamId)
        .finally(() => setIsSubmitting(false));
    }
  }, [isOpen, initialRoomCode]);

  // Live countdown ticker
  useEffect(() => {
    if (!isOpen || roomState?.hintQuiz?.phase !== 'playing') return;
    const id = setInterval(() => {
      setNowMs(Date.now());
    }, 250);
    return () => clearInterval(id);
  }, [isOpen, roomState?.hintQuiz?.phase, roomState?.hintQuiz?.roundStartedAt]);

  // Clear text input on new round
  useEffect(() => {
    setTextAnswer('');
  }, [roomState?.hintQuiz?.roundNumber, roomState?.hintQuiz?.currentQuestionId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [roomState?.chat?.length]);

  const hq = roomState?.hintQuiz;
  const isLocal = groupGamesService.isLocal();
  const me = useMemo(
    () => roomState?.participants.find((p) => p.id === myProfile.id) || roomState?.participants[0],
    [roomState?.participants, myProfile.id]
  );
  const isHost = Boolean(me?.isHost || roomState?.hostId === myProfile.id);

  const currentQuestion = useMemo(() => {
    if (!hq?.currentQuestionId) return null;
    return TEAM_HINT_QUIZ_QUESTIONS.find((q) => q.id === hq.currentQuestionId) || null;
  }, [hq?.currentQuestionId]);

  const remainingSec = useMemo(() => {
    if (!hq || hq.phase !== 'playing' || !hq.roundStartedAt) return 0;
    const elapsed = (nowMs - hq.roundStartedAt) / 1000;
    return Math.max(0, Math.ceil(hq.roundDurationSec - elapsed));
  }, [hq, nowMs]);

  if (!isOpen) return null;

  const activeRoleIndex: 0 | 1 | 2 | 3 = isLocal ? localRolePreview : (me?.roleIndex ?? 0);
  const myTeamId = me?.teamId || DEFAULT_GROUP_TEAMS[0].id;
  const myTeamDef = DEFAULT_GROUP_TEAMS.find((t) => t.id === myTeamId) || DEFAULT_GROUP_TEAMS[0];
  const myTeamAnswer = hq?.teamAnswers?.[myTeamId];
  const sameTeamCount = (roomState?.participants || []).filter((p) => p.teamId === myTeamId).length;

  const handleClose = () => {
    if (roomState?.roomCode && voiceService.getSnapshot().activeRoomId === `gg-${roomState.roomCode}`) {
      voiceService.leaveRoom();
    }
    groupGamesService.leaveRoom();
    onClose();
  };

  const handleCreateLive = async () => {
    if (!canHost) {
      onRequireHostAccess?.();
      return;
    }
    if (isSubmitting) return;
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      socialSocket.updateProfile(playerName.trim() || 'Arrangør');
      await groupGamesService.createLiveRoom('hint_quiz', {
        roomCode: customHostCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || undefined,
        hostName: playerName.trim() || 'Arrangør',
        category: selectedCategory,
        roundDurationSec,
        totalRounds,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartLocal = () => {
    if (!canHost) {
      onRequireHostAccess?.();
      return;
    }
    setErrorMsg('');
    groupGamesService.startLocalRoom('hint_quiz', {
      hostName: playerName.trim() || 'Lagleder',
      category: selectedCategory,
      roundDurationSec,
      totalRounds,
    });
  };

  const handleJoinLive = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');
    const clean = joinCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (clean.length < 3) {
      setErrorMsg('Skriv inn en gyldig romkode (3–8 tegn).');
      return;
    }
    setIsSubmitting(true);
    try {
      await groupGamesService.joinLiveRoom(clean, playerName.trim() || 'Deltaker', 'hint_quiz', joinTeamId);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCode = async () => {
    if (!roomState?.roomCode) return;
    try {
      await navigator.clipboard.writeText(roomState.roomCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleCopyInviteLink = async () => {
    if (!roomState?.roomCode || isLocal) return;
    const url = `${window.location.origin}/?kode=${encodeURIComponent(roomState.roomCode)}&spill=hint_quiz`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    groupGamesService.sendChat(chatText, chatScope);
    setChatText('');
  };

  const handleSubmitTextAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textAnswer.trim() || myTeamAnswer) return;
    groupGamesService.submitHintQuizAnswer({ answerText: textAnswer.trim() });
  };

  const sortedTeams = [...DEFAULT_GROUP_TEAMS].sort(
    (a, b) => (hq?.teamScores?.[b.id] || 0) - (hq?.teamScores?.[a.id] || 0)
  );

  const renderRoleHintCard = (roleIdx: 0 | 1 | 2 | 3) => {
    if (!currentQuestion) return null;
    if (roleIdx === 0) {
      return (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-cyan-300">
            <span>{currentQuestion.visualHint.roleLabel} · Bilde-spor</span>
            <span className="text-slate-400">Beskriv det du ser</span>
          </div>
          <HintVisualCard
            artworkId={currentQuestion.visualHint.artworkId}
            title={currentQuestion.visualHint.title}
            caption={currentQuestion.visualHint.caption}
          />
        </div>
      );
    }
    if (roleIdx === 1) {
      return (
        <div className="rounded-2xl bg-slate-900/95 border border-amber-400/40 p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-300">
            <span>{currentQuestion.dataHint.roleLabel} · Tall & Årstall</span>
            <span className="text-slate-400">Del tallet med laget</span>
          </div>
          <div className="py-4 px-4 rounded-xl bg-amber-500/10 border border-amber-400/30 text-center">
            <div className="text-3xl sm:text-4xl font-black text-amber-300 tracking-tight tabular-nums">
              {currentQuestion.dataHint.primaryStat}
            </div>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">{currentQuestion.dataHint.context}</p>
        </div>
      );
    }
    if (roleIdx === 2) {
      return (
        <div className="rounded-2xl bg-slate-900/95 border border-fuchsia-400/40 p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-fuchsia-300">
            <span>{currentQuestion.riddleHint.roleLabel} · Hemmelig gåte</span>
            <span className="text-slate-400">Les gåten for laget</span>
          </div>
          <blockquote className="p-4 rounded-xl bg-fuchsia-500/10 border border-fuchsia-400/30 text-base font-medium text-fuchsia-100 leading-relaxed italic">
            «{currentQuestion.riddleHint.riddle}»
          </blockquote>
        </div>
      );
    }
    return (
      <div className="rounded-2xl bg-slate-900/95 border border-emerald-400/40 p-5 shadow-lg space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-emerald-300">
          <span>{currentQuestion.bonusHint.roleLabel} · Nøkkelspor</span>
          <span className="text-slate-400">Koble dette med de andre</span>
        </div>
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-sm sm:text-base font-medium text-emerald-100 leading-relaxed">
          {currentQuestion.bonusHint.clue}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-6xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        {/* Top Bar */}
        <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-indigo-950 via-slate-900 to-cyan-950 border-b border-slate-700/70 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2.5 truncate">
              <span className="text-2xl">🧩</span>
              <span className="font-heading">Lag-Quiz med Hemmelige Hint</span>
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 truncate">
              13–18 år · Bilde, årstall, gåte & bonus fordelt på deltakerne · Snakk sammen innen 1 minutt
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {roomState && (
              <>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-cyan-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  title="Kopier romkode"
                >
                  <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="tabular-nums tracking-wider">{roomState.roomCode}</span>
                  {copiedCode ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                {!isLocal && (
                  <button
                    type="button"
                    onClick={handleCopyInviteLink}
                    className="hidden sm:flex px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-xs font-bold text-cyan-100 items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    title="Kopier direkte deltakerlenke"
                  >
                    <Link2 className="w-3.5 h-3.5 text-cyan-300" />
                    <span>{copiedLink ? 'Lenke kopiert!' : 'Kopier deltakerlenke'}</span>
                  </button>
                )}
              </>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="p-2 rounded-xl bg-slate-800/90 hover:bg-rose-600/80 text-slate-200 hover:text-white transition-colors cursor-pointer"
              aria-label="Lukk"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-400/50 text-rose-200 text-sm font-medium">
              {errorMsg}
            </div>
          )}

          {/* SETUP / ENTRY SCREEN */}
          {!roomState && (
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-950/70 p-4 rounded-2xl border border-slate-800">
                <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
                  <div className="text-xs font-bold text-cyan-300">Deltaker A</div>
                  <div className="text-sm font-semibold text-white mt-0.5">Får Bilde-hint</div>
                </div>
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
                  <div className="text-xs font-bold text-amber-300">Deltaker B</div>
                  <div className="text-sm font-semibold text-white mt-0.5">Får Årstall / Tall</div>
                </div>
                <div className="p-3 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/30">
                  <div className="text-xs font-bold text-fuchsia-300">Deltaker C</div>
                  <div className="text-sm font-semibold text-white mt-0.5">Får Hemmelig Gåte</div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                  <div className="text-xs font-bold text-emerald-300">Deltaker D</div>
                  <div className="text-sm font-semibold text-white mt-0.5">Får Bonus-spor</div>
                </div>
              </div>

              <div className="flex gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setEntryMode('join')}
                  className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                    entryMode === 'join'
                      ? 'bg-cyan-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Delta som spiller (Romkode)
                </button>
                <button
                  type="button"
                  onClick={() => setEntryMode('host')}
                  className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                    entryMode === 'host'
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Start som arrangør
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Ditt navn</label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  maxLength={32}
                  placeholder="Skriv navnet ditt..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>

              {entryMode === 'host' ? (
                !canHost ? (
                  <div className="p-6 rounded-2xl bg-slate-950/90 border border-indigo-500/40 text-center space-y-4">
                    <Lock className="w-10 h-10 text-indigo-300 mx-auto" />
                    <div className="space-y-1">
                      <h3 className="text-base font-black text-white">
                        Arrangør-modus krever aktiv spilletid eller innlogging
                      </h3>
                      <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
                        Skal du delta i en quiz som en arrangør allerede har startet? Velg{' '}
                        <strong>Delta som spiller (Romkode)</strong> — det krever verken innlogging eller betaling.
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => onRequireHostAccess?.()}
                        className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-black text-sm whitespace-nowrap cursor-pointer"
                      >
                        Logg inn / aktiver arrangørtid
                      </button>
                      <button
                        type="button"
                        onClick={() => setEntryMode('join')}
                        className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-cyan-200 font-bold text-sm whitespace-nowrap cursor-pointer"
                      >
                        Delta som spiller med romkode
                      </button>
                    </div>
                  </div>
                ) : (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">Velg tema (36 ungdomsspørsmål)</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {HINT_QUIZ_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setSelectedCategory(cat.id)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            selectedCategory === cat.id
                              ? 'bg-indigo-600/25 border-indigo-400 text-white'
                              : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <div className="text-lg">{cat.emoji}</div>
                          <div className="text-xs font-bold mt-1">{cat.label}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Diskusjonstid per spørsmål</label>
                      <div className="grid grid-cols-3 gap-2">
                        {[45, 60, 90].map((sec) => (
                          <button
                            key={sec}
                            type="button"
                            onClick={() => setRoundDurationSec(sec)}
                            className={`py-2.5 rounded-xl border text-sm font-bold tabular-nums cursor-pointer ${
                              roundDurationSec === sec
                                ? 'bg-cyan-600 border-cyan-400 text-white'
                                : 'bg-slate-950 border-slate-800 text-slate-300'
                            }`}
                          >
                            {sec} sek
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Antall runder</label>
                      <div className="grid grid-cols-3 gap-2">
                        {[5, 8, 12].map((count) => (
                          <button
                            key={count}
                            type="button"
                            onClick={() => setTotalRounds(count)}
                            className={`py-2.5 rounded-xl border text-sm font-bold tabular-nums cursor-pointer ${
                              totalRounds === count
                                ? 'bg-cyan-600 border-cyan-400 text-white'
                                : 'bg-slate-950 border-slate-800 text-slate-300'
                            }`}
                          >
                            {count} runder
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-xs font-bold text-slate-300">
                        Romkode / Deltakerkode (3–8 tegn, valgfri)
                      </label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            userClearedHostCodeRef.current = false;
                            setCustomHostCode(groupGamesService.generateQuickRoomCode());
                          }}
                          className="text-[11px] font-bold text-cyan-300 hover:underline cursor-pointer"
                        >
                          ↻ Generer kode
                        </button>
                        {customHostCode && (
                          <button
                            type="button"
                            onClick={() => {
                              userClearedHostCodeRef.current = true;
                              setCustomHostCode('');
                            }}
                            className="text-[11px] font-bold text-slate-400 hover:text-slate-200 hover:underline cursor-pointer"
                          >
                            Tøm (auto)
                          </button>
                        )}
                      </div>
                    </div>
                    <input
                      type="text"
                      value={customHostCode}
                      onChange={(e) => {
                        const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
                        userClearedHostCodeRef.current = !val;
                        setCustomHostCode(val);
                      }}
                      maxLength={8}
                      placeholder="Tom = auto, eller f.eks. 4821 / K7M4P"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm font-black tracking-widest uppercase focus:outline-none focus:border-cyan-400"
                    />
                    <p className="text-[11px] text-slate-400">
                      Deltakere kan bruke denne koden (4–8 tegn, tall eller bokstaver) under «Delta som spiller (Romkode)» eller via direkte deltakerlenke.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void handleCreateLive()}
                      className="py-3.5 px-5 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-60 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Users className="w-4 h-4" />
                      {isSubmitting ? 'Oppretter rom...' : 'Opprett Live Lag-rom (med kode)'}
                    </button>
                    <button
                      type="button"
                      onClick={handleStartLocal}
                      className="py-3.5 px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-4 h-4 text-emerald-400" />
                      Spill lokalt på én skjerm
                    </button>
                  </div>
                </div>
                )
              ) : (
                <form onSubmit={(e) => void handleJoinLive(e)} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Romkode (3–8 tegn)</label>
                    <input
                      type="text"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8))}
                      maxLength={8}
                      placeholder="F.eks. 4821 eller K7M4P"
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-lg font-black tracking-widest uppercase focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">Velg lag</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {DEFAULT_GROUP_TEAMS.map((team) => {
                        const style = TEAM_STYLE[team.id];
                        return (
                          <button
                            key={team.id}
                            type="button"
                            onClick={() => setJoinTeamId(team.id)}
                            className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
                              joinTeamId === team.id
                                ? `${style.bg} ${style.border} ${style.text}`
                                : 'bg-slate-950 border-slate-800 text-slate-400'
                            }`}
                          >
                            <span className={`w-2.5 h-2.5 rounded-full ${style.dot}`} />
                            {team.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 disabled:opacity-60 text-white font-black text-sm shadow-lg cursor-pointer"
                  >
                    {isSubmitting ? 'Kobler til...' : 'Bli med i Lag-Quiz'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* ACTIVE GAME ROOM */}
          {roomState && hq && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Main Game Area */}
              <div className="lg:col-span-8 space-y-5">
                {/* Lobby Phase */}
                {hq.phase === 'lobby' && (
                  <div className="space-y-5">
                    <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                          {isLocal ? 'Lokal gruppe-modus' : 'Del romkoden med deltakerne'}
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5 mt-1">
                          <span className="text-3xl font-black text-white tracking-widest tabular-nums">
                            {roomState.roomCode}
                          </span>
                          {!isLocal && (
                            <>
                              <button
                                type="button"
                                onClick={handleCopyCode}
                                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-cyan-200 flex items-center gap-1 whitespace-nowrap cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                <span>{copiedCode ? 'Kopiert!' : 'Kopier kode'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleCopyInviteLink}
                                className="px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-xs font-bold text-cyan-200 flex items-center gap-1 whitespace-nowrap cursor-pointer"
                              >
                                <Link2 className="w-3.5 h-3.5" />
                                <span>{copiedLink ? 'Lenke kopiert!' : 'Kopier deltakerlenke'}</span>
                              </button>
                            </>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          Tema: {HINT_QUIZ_CATEGORIES.find((c) => c.id === hq.category)?.label} · {hq.totalRounds} runder · {hq.roundDurationSec}s
                        </div>
                      </div>
                      {isHost && (
                        <button
                          type="button"
                          onClick={() => groupGamesService.startHintQuizRound()}
                          className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-sm shadow-lg flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          Start runde 1
                        </button>
                      )}
                    </div>

                    {/* Team Selection Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {DEFAULT_GROUP_TEAMS.map((team) => {
                        const style = TEAM_STYLE[team.id];
                        const members = roomState.participants.filter((p) => p.teamId === team.id);
                        const isMyTeam = myTeamId === team.id;
                        return (
                          <div
                            key={team.id}
                            className={`p-4 rounded-2xl border ${style.bg} ${isMyTeam ? style.border : 'border-slate-800'}`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <div className="flex items-center gap-2 font-bold text-sm text-white">
                                <span className={`w-3 h-3 rounded-full ${style.dot}`} />
                                {team.name}
                              </div>
                              {!isMyTeam && (
                                <button
                                  type="button"
                                  onClick={() => groupGamesService.setTeam(team.id)}
                                  className="px-2.5 py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-xs font-semibold text-slate-200 border border-slate-700 whitespace-nowrap cursor-pointer"
                                >
                                  Velg lag
                                </button>
                              )}
                            </div>
                            <div className="space-y-1.5 min-h-[48px]">
                              {members.length === 0 ? (
                                <p className="text-xs text-slate-400 italic">Ingen spillere på dette laget ennå</p>
                              ) : (
                                members.map((m) => (
                                  <div
                                    key={m.id}
                                    className="flex items-center justify-between text-xs bg-slate-950/70 px-2.5 py-1.5 rounded-lg"
                                  >
                                    <span className="font-semibold text-slate-100 truncate">
                                      {m.name} {m.id === myProfile.id ? '(deg)' : ''}
                                    </span>
                                    <span className="text-slate-400 shrink-0">{ROLE_LABELS[m.roleIndex].split(' · ')[1]}</span>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {isHost && (
                      <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-wrap items-center gap-3">
                        <span className="text-xs font-bold text-slate-300">Bytt tema:</span>
                        {HINT_QUIZ_CATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => groupGamesService.configureHintQuiz({ category: cat.id })}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                              hq.category === cat.id
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-900 text-slate-400 hover:text-white'
                            }`}
                          >
                            {cat.emoji} {cat.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Playing Phase */}
                {hq.phase === 'playing' && currentQuestion && (
                  <div className="space-y-4">
                    {/* Round Header & 1-min Timer */}
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span className="text-cyan-300">
                          Runde {hq.roundNumber} / {hq.totalRounds} · {currentQuestion.categoryLabel}
                        </span>
                        <span
                          className={`flex items-center gap-1.5 text-sm font-black tabular-nums ${
                            remainingSec <= 12 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
                          }`}
                        >
                          <Clock className="w-4 h-4" />
                          {remainingSec}s igjen
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            remainingSec <= 12 ? 'bg-rose-500' : 'bg-gradient-to-r from-cyan-400 to-emerald-400'
                          }`}
                          style={{ width: `${Math.min(100, (remainingSec / hq.roundDurationSec) * 100)}%` }}
                        />
                      </div>
                      <h3 className="text-lg sm:text-xl font-black text-white leading-snug">
                        {currentQuestion.promptQuestion}
                      </h3>
                    </div>

                    {/* Secret Role Hint Section */}
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                          <ShieldCheck className="w-4 h-4 text-cyan-400" />
                          <span>Ditt hemmelige lag-hint ({ROLE_LABELS[activeRoleIndex]})</span>
                        </div>

                        {(isLocal || sameTeamCount === 1) && (
                          <div className="flex items-center gap-1.5">
                            {([0, 1, 2, 3] as const).map((r) => (
                              <button
                                key={r}
                                type="button"
                                onClick={() => {
                                  if (isLocal) {
                                    setLocalRolePreview(r);
                                  } else {
                                    groupGamesService.claimRole(r);
                                  }
                                }}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                                  activeRoleIndex === r
                                    ? 'bg-cyan-600 text-white'
                                    : 'bg-slate-800 text-slate-400 hover:text-white'
                                }`}
                              >
                                {['A · Bilde', 'B · Tall', 'C · Gåte', 'D · Bonus'][r]}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {renderRoleHintCard(activeRoleIndex)}

                      {!isLocal && sameTeamCount > 1 && (
                        <p className="text-xs text-slate-400 flex items-center gap-1.5">
                          <HelpCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                          Lagkameratene dine har de andre hintene (bilde / årstall / gåte). Snakk sammen eller bruk lag-chatten!
                        </p>
                      )}

                      {isHost && !isLocal && (
                        <button
                          type="button"
                          onClick={() => setShowOtherHintsPreview((v) => !v)}
                          className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {showOtherHintsPreview ? 'Skjul arrangør-oversikt over alle hint' : 'Arrangør: forhåndsvis alle 4 hint'}
                        </button>
                      )}

                      {isHost && showOtherHintsPreview && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                          {([0, 1, 2, 3] as const)
                            .filter((r) => r !== activeRoleIndex)
                            .map((r) => (
                              <div key={r}>{renderRoleHintCard(r)}</div>
                            ))}
                        </div>
                      )}
                    </div>

                    {/* Answer Submission Console */}
                    <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                        <span>Svar for {myTeamDef.name}</span>
                        {myTeamAnswer && (
                          <span className="text-emerald-400">
                            Avgitt av {myTeamAnswer.submittedBy}: «{myTeamAnswer.answerText}»
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {currentQuestion.options.map((opt, idx) => {
                          const picked = myTeamAnswer?.optionIndex === idx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={Boolean(myTeamAnswer)}
                              onClick={() => groupGamesService.submitHintQuizAnswer({ optionIndex: idx })}
                              className={`p-3.5 rounded-xl border text-left text-sm font-bold transition-all flex items-center gap-3 ${
                                picked
                                  ? 'bg-cyan-600/30 border-cyan-400 text-white'
                                  : myTeamAnswer
                                  ? 'bg-slate-900/50 border-slate-800 text-slate-500 cursor-not-allowed'
                                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-100 cursor-pointer'
                              }`}
                            >
                              <span className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-black text-cyan-300 shrink-0">
                                {['A', 'B', 'C', 'D'][idx]}
                              </span>
                              <span className="leading-snug">{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      <form onSubmit={handleSubmitTextAnswer} className="flex gap-2 pt-1">
                        <input
                          type="text"
                          value={textAnswer}
                          onChange={(e) => setTextAnswer(e.target.value)}
                          disabled={Boolean(myTeamAnswer)}
                          placeholder="Eller skriv inn felles lag-svar..."
                          className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400 disabled:opacity-50"
                        />
                        <button
                          type="submit"
                          disabled={Boolean(myTeamAnswer) || !textAnswer.trim()}
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-black whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Send svar
                        </button>
                      </form>

                      {isHost && (
                        <div className="pt-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() => groupGamesService.revealHintQuiz()}
                            className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold whitespace-nowrap cursor-pointer"
                          >
                            Lås & Vis fasit nå
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Reveal Phase */}
                {hq.phase === 'reveal' && currentQuestion && (
                  <div className="space-y-4">
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/70 via-slate-950 to-indigo-950/70 border border-emerald-500/40 space-y-3">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                        Fasit · Runde {hq.roundNumber} / {hq.totalRounds}
                      </div>
                      <h3 className="text-xl font-black text-white">{currentQuestion.options[currentQuestion.correctIndex]}</h3>
                      <p className="text-sm text-slate-200 leading-relaxed">{currentQuestion.explanation}</p>
                    </div>

                    {/* All 4 Hints Revealed */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {([0, 1, 2, 3] as const).map((r) => (
                        <div key={r}>{renderRoleHintCard(r)}</div>
                      ))}
                    </div>

                    {/* Team Round Results */}
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
                      <div className="text-xs font-bold text-slate-300">Lagenes svar i denne runden</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {DEFAULT_GROUP_TEAMS.map((team) => {
                          const ans = hq.teamAnswers?.[team.id];
                          if (!ans) return null;
                          return (
                            <div
                              key={team.id}
                              className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                                ans.isCorrect
                                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100'
                                  : 'bg-rose-500/15 border-rose-400/50 text-rose-100'
                              }`}
                            >
                              <div>
                                <div className="font-bold">{team.name} · «{ans.answerText}»</div>
                                <div className="text-slate-300">Sendt av {ans.submittedBy}</div>
                              </div>
                              <div className="font-black text-sm tabular-nums">
                                {ans.isCorrect ? `+${ans.pointsAwarded}` : '0'} p
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {isHost && (
                      <div className="flex flex-wrap items-center justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => groupGamesService.resetHintQuiz(true)}
                          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                        >
                          Avslutt & Vis vinner
                        </button>
                        <button
                          type="button"
                          onClick={() => groupGamesService.startHintQuizRound()}
                          className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-sm font-black flex items-center gap-2 cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4" />
                          {hq.roundNumber >= hq.totalRounds ? 'Se sluttresultat' : 'Neste spørsmål'}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Finished Phase */}
                {hq.phase === 'finished' && (
                  <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-500/15 via-slate-950 to-indigo-950 border border-amber-400/40 text-center space-y-5">
                    <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
                    <div>
                      <h3 className="text-2xl font-black text-white">Lag-Quizen er fullført!</h3>
                      <p className="text-sm text-slate-300 mt-1">
                        Vinner: <span className="font-bold text-amber-300">{sortedTeams[0]?.name}</span> med{' '}
                        <span className="font-bold tabular-nums">{hq.teamScores[sortedTeams[0]?.id] || 0}</span> poeng
                      </p>
                    </div>
                    <div className="max-w-md mx-auto space-y-2">
                      {sortedTeams.map((team, idx) => (
                        <div
                          key={team.id}
                          className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between text-sm"
                        >
                          <span className="font-bold text-white">
                            #{idx + 1} · {team.name}
                          </span>
                          <span className="font-black text-amber-300 tabular-nums">{hq.teamScores[team.id] || 0} poeng</span>
                        </div>
                      ))}
                    </div>
                    {isHost && (
                      <button
                        type="button"
                        onClick={() => groupGamesService.resetHintQuiz(false)}
                        className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-black inline-flex items-center gap-2 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Spill en ny runde
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Sidebar: Scoreboard + Team Chat */}
              <div className="lg:col-span-4 flex flex-col gap-4">
                {/* Scoreboard */}
                <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                    <span>Poengtavle</span>
                    <span>{roomState.participants.length} deltakere</span>
                  </div>
                  <div className="space-y-1.5">
                    {sortedTeams.map((team) => {
                      const style = TEAM_STYLE[team.id];
                      const count = roomState.participants.filter((p) => p.teamId === team.id).length;
                      return (
                        <div
                          key={team.id}
                          className={`px-3 py-2 rounded-xl border flex items-center justify-between text-xs ${
                            team.id === myTeamId ? `${style.bg} ${style.border}` : 'bg-slate-900/70 border-slate-800/80'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${style.dot}`} />
                            <span className="font-bold text-slate-100">{team.name}</span>
                            <span className="text-slate-400">({count})</span>
                          </div>
                          <span className="font-black text-white tabular-nums">{hq.teamScores[team.id] || 0} p</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Team & Group Chat + Voice */}
                <div className="flex-1 min-h-[300px] max-h-[480px] p-4 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                      <MessageSquare className="w-4 h-4 text-cyan-400" />
                      <span>Diskuter hint i appen</span>
                    </div>
                    <div className="flex gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                      <button
                        type="button"
                        onClick={() => setChatScope('team')}
                        className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                          chatScope === 'team' ? 'bg-cyan-600 text-white' : 'text-slate-400'
                        }`}
                      >
                        Kun mitt lag
                      </button>
                      <button
                        type="button"
                        onClick={() => setChatScope('all')}
                        className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                          chatScope === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                        }`}
                      >
                        Alle
                      </button>
                    </div>
                  </div>

                  {!isLocal && roomState.roomCode && (
                    <VoiceRoomBar
                      roomId={`gg-${roomState.roomCode}`}
                      isHost={isHost}
                      compact
                      theme="cyan"
                      title="Lag-stemmechat"
                    />
                  )}

                  <div className="flex-1 overflow-y-auto py-2 space-y-2 text-xs">
                    {roomState.chat.length === 0 ? (
                      <p className="text-slate-500 text-center py-8">
                        Skriv eller send talemelding om hva du ser på ditt kort — husk at de andre ikke kan se ditt hint!
                      </p>
                    ) : (
                      roomState.chat.map((msg) => (
                        <div key={msg.id} className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800/80">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="font-bold text-cyan-300">{msg.senderName}</span>
                            <span className="text-[10px] text-slate-500">
                              {msg.scope === 'team' ? 'Lag-chat' : 'Alle'}
                            </span>
                          </div>
                          <p className="text-slate-100 leading-relaxed break-words">{msg.text}</p>
                          {msg.audioDataUrl && (
                            <VoiceAudioBubble
                              audioDataUrl={msg.audioDataUrl}
                              durationSec={msg.audioDurationSec}
                              variant="cyan"
                            />
                          )}
                        </div>
                      ))
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  <form onSubmit={handleSendChat} className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                    <VoiceRecordButton
                      compact
                      disabled={Boolean(roomState.mutedUserIds?.includes(myProfile.id))}
                      onRecorded={(clip) => {
                        groupGamesService.sendChat('', chatScope, clip);
                      }}
                      onError={(err) => setErrorMsg(err)}
                    />
                    <input
                      type="text"
                      value={chatText}
                      disabled={Boolean(roomState.mutedUserIds?.includes(myProfile.id))}
                      onChange={(e) => setChatText(e.target.value)}
                      placeholder={chatScope === 'team' ? 'Skriv til laget ditt...' : 'Skriv til alle...'}
                      className="flex-1 min-w-[120px] px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400 disabled:opacity-40"
                    />
                    <button
                      type="submit"
                      disabled={Boolean(roomState.mutedUserIds?.includes(myProfile.id))}
                      className="p-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white cursor-pointer disabled:opacity-40"
                      aria-label="Send melding"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
