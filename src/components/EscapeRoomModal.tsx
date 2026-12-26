/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  Lightbulb,
  Link2,
  Lock,
  MessageSquare,
  Monitor,
  Play,
  Power,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Trophy,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import { ESCAPE_ROOM_SCENARIOS } from '../data/escapeRoomData';
import { groupGamesService } from '../services/groupGamesService';
import { socialSocket } from '../services/socialSocket';
import type { GroupGameRoomState, GroupGameType } from '../types/groupGames';
import { VoiceRoomBar } from './VoiceRoomBar';
import { VoiceRecordButton } from './VoiceRecordButton';
import { VoiceAudioBubble } from './VoiceAudioBubble';
import { voiceService } from '../services/voiceService';

interface EscapeRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRoomCode?: string;
  initialPlayerName?: string;
  canHost?: boolean;
  suggestedHostCode?: string;
  onRequireHostAccess?: () => void;
  onRedirectToGroupGame?: (gameType: GroupGameType, roomCode: string) => void;
}

function formatClock(totalSec: number): string {
  const clamped = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const EscapeRoomModal: React.FC<EscapeRoomModalProps> = ({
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
    return s?.gameType === 'escape_room' ? s : null;
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Setup state
  const [entryMode, setEntryMode] = useState<'host' | 'join'>(
    initialRoomCode || !canHost ? 'join' : 'host'
  );
  const [playerName, setPlayerName] = useState(
    () => initialPlayerName || socialSocket.getProfile().name || 'Agent'
  );
  const [joinCode, setJoinCode] = useState(initialRoomCode || '');
  const [customHostCode, setCustomHostCode] = useState(suggestedHostCode || '');
  const [selectedScenarioId, setSelectedScenarioId] = useState(ESCAPE_ROOM_SCENARIOS[0].id);

  // Gameplay state
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [answerInput, setAnswerInput] = useState('');
  const [localRoleTab, setLocalRoleTab] = useState<0 | 1 | 2 | 3>(0);
  const [chatText, setChatText] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const timeoutTriggeredRef = useRef(false);
  const userClearedHostCodeRef = useRef(false);

  const myProfile = socialSocket.getProfile();

  useEffect(() => {
    if (!isOpen) return;
    const unsubState = groupGamesService.subscribe((next) => {
      if (next && next.gameType === 'escape_room') {
        setRoomState(next);
        setErrorMsg('');
      } else if (!next) {
        setRoomState(null);
      }
    });
    const unsubErr = groupGamesService.onError((err) => {
      if (err.redirectGameType && err.redirectGameType !== 'escape_room' && err.roomCode && onRedirectToGroupGame) {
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

  useEffect(() => {
    if (!isOpen) return;
    if (!roomState) {
      setEntryMode(initialRoomCode || !canHost ? 'join' : 'host');
    }
    if (suggestedHostCode && !userClearedHostCodeRef.current) {
      setCustomHostCode((prev) => prev || suggestedHostCode);
    }
  }, [isOpen, canHost, initialRoomCode, suggestedHostCode, roomState]);

  useEffect(() => {
    if (!isOpen || !initialRoomCode) return;
    const cleanCode = initialRoomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (cleanCode.length < 3) return;
    setJoinCode(cleanCode);
    setEntryMode('join');
    if (!roomState || roomState.roomCode !== cleanCode) {
      setIsSubmitting(true);
      void groupGamesService
        .joinLiveRoom(cleanCode, playerName, 'escape_room')
        .finally(() => setIsSubmitting(false));
    }
  }, [isOpen, initialRoomCode]);

  const er = roomState?.escapeRoom;
  const isLocal = groupGamesService.isLocal();
  const me = useMemo(
    () => roomState?.participants.find((p) => p.id === myProfile.id) || roomState?.participants[0],
    [roomState?.participants, myProfile.id]
  );
  const isHost = Boolean(me?.isHost || roomState?.hostId === myProfile.id);

  // Clear stage input when moving to next stage
  useEffect(() => {
    setAnswerInput('');
  }, [er?.currentStageIndex, er?.phase]);

  useEffect(() => {
    if (er?.phase === 'playing') {
      timeoutTriggeredRef.current = false;
    }
  }, [er?.phase, er?.startedAt]);

  // Mission countdown tick
  useEffect(() => {
    if (!isOpen || er?.phase !== 'playing') return;
    const id = setInterval(() => {
      setNowMs(Date.now());
    }, 500);
    return () => clearInterval(id);
  }, [isOpen, er?.phase, er?.startedAt]);

  const remainingSec = useMemo(() => {
    if (!er || er.phase !== 'playing' || !er.startedAt) return 0;
    const elapsed = (nowMs - er.startedAt) / 1000;
    return Math.max(0, Math.ceil(er.durationSec - elapsed));
  }, [er, nowMs]);

  useEffect(() => {
    if (er?.phase === 'playing' && er.startedAt > 0 && remainingSec === 0 && isHost && !timeoutTriggeredRef.current) {
      timeoutTriggeredRef.current = true;
      groupGamesService.resetEscapeRoom(true);
    }
  }, [er?.phase, er?.startedAt, remainingSec, isHost]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [roomState?.chat?.length]);

  const scenario = useMemo(
    () =>
      ESCAPE_ROOM_SCENARIOS.find((s) => s.id === (er?.scenarioId || selectedScenarioId)) ||
      ESCAPE_ROOM_SCENARIOS[0],
    [er?.scenarioId, selectedScenarioId]
  );

  if (!isOpen) return null;

  const activeStage = er ? scenario.stages[er.currentStageIndex] : null;
  const activeRoleIndex: 0 | 1 | 2 | 3 = isLocal ? localRoleTab : (me?.roleIndex ?? 0);
  const activePanel = activeStage ? activeStage.rolePanels[activeRoleIndex] : null;
  const totalParticipants = roomState?.participants.length || 1;
  const allowRoleTabs = isLocal || totalParticipants < 4;
  const unlockedHintLevel = er ? er.hintsUnlocked?.[er.currentStageIndex] || 0 : 0;

  const handleClose = () => {
    if (roomState?.roomCode && voiceService.getSnapshot().activeRoomId === `gg-${roomState.roomCode}`) {
      voiceService.leaveRoom();
    }
    groupGamesService.leaveRoom();
    onClose();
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
    const url = `${window.location.origin}/?kode=${encodeURIComponent(roomState.roomCode)}&spill=escape_room`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSubmitStage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerInput.trim()) return;
    groupGamesService.submitEscapeStage(answerInput.trim());
  };

  const totalElapsedSec =
    er?.startedAt && er?.finishedAt ? Math.max(1, Math.round((er.finishedAt - er.startedAt) / 1000)) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-6xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border-b border-slate-700/70 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2.5 truncate">
              <span className="text-2xl">🔐</span>
              <span className="font-heading">Digitalt Escape Room</span>
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 truncate">
              Løs 5 sammenkoblede oppgaver før tiden renner ut · Hver skjerm har unike knapper og ledetråder!
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {roomState && (
              <>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-emerald-200 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="tabular-nums tracking-wider">{roomState.roomCode}</span>
                  {copiedCode ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                {!isLocal && (
                  <button
                    type="button"
                    onClick={handleCopyInviteLink}
                    className="hidden sm:flex px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-xs font-bold text-emerald-100 items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    title="Kopier direkte deltakerlenke"
                  >
                    <Link2 className="w-3.5 h-3.5 text-emerald-300" />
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

          {/* SETUP SCREEN */}
          {!roomState && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="flex gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setEntryMode('join')}
                  className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer ${
                    entryMode === 'join' ? 'bg-cyan-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Delta som spiller (Romkode)
                </button>
                <button
                  type="button"
                  onClick={() => setEntryMode('host')}
                  className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer ${
                    entryMode === 'host' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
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
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-400"
                />
              </div>

              {entryMode === 'host' ? (
                !canHost ? (
                  <div className="p-6 rounded-2xl bg-slate-950/90 border border-emerald-500/40 text-center space-y-4">
                    <Lock className="w-10 h-10 text-emerald-300 mx-auto" />
                    <div className="space-y-1">
                      <h3 className="text-base font-black text-white">
                        Arrangør-modus krever aktiv spilletid eller innlogging
                      </h3>
                      <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
                        Skal du bli med i et Escape Room som arrangøren allerede har opprettet? Velg{' '}
                        <strong>Delta som spiller (Romkode)</strong> — det krever verken innlogging eller betaling.
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => onRequireHostAccess?.()}
                        className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-sm whitespace-nowrap cursor-pointer"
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
                    <label className="block text-xs font-bold text-slate-300 mb-2">Velg mysterium (4 digitale rom)</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {ESCAPE_ROOM_SCENARIOS.map((sc) => (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => setSelectedScenarioId(sc.id)}
                          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                            selectedScenarioId === sc.id
                              ? 'bg-emerald-500/15 border-emerald-400 text-white shadow-lg'
                              : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span className="text-2xl">{sc.emoji}</span>
                              <div>
                                <div className="text-sm font-black">{sc.title}</div>
                                <div className="text-[11px] text-emerald-300 font-semibold">
                                  {sc.environmentName} · {sc.durationMinutes} min · {sc.stages.length} oppgaver
                                </div>
                              </div>
                            </div>
                          </div>
                          <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{sc.subtitle}</p>
                        </button>
                      ))}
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
                          className="text-[11px] font-bold text-emerald-300 hover:underline cursor-pointer"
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
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm font-black tracking-widest uppercase focus:outline-none focus:border-emerald-400"
                    />
                    <p className="text-[11px] text-slate-400">
                      Deltakere kan bruke denne koden (4–8 tegn, tall eller bokstaver) under «Delta som spiller (Romkode)» eller via direkte deltakerlenke.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => {
                        if (isSubmitting) return;
                        setErrorMsg('');
                        setIsSubmitting(true);
                        socialSocket.updateProfile(playerName.trim() || 'Teamleder');
                        void groupGamesService
                          .createLiveRoom('escape_room', {
                            roomCode: customHostCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || undefined,
                            hostName: playerName.trim() || 'Teamleder',
                            scenarioId: selectedScenarioId,
                          })
                          .finally(() => setIsSubmitting(false));
                      }}
                      className="py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-60 text-slate-950 font-black text-sm shadow-lg flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Users className="w-4 h-4" />
                      {isSubmitting ? 'Oppretter rom...' : 'Start Live Escape Room (flere skjermer)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg('');
                        groupGamesService.startLocalRoom('escape_room', {
                          hostName: playerName.trim() || 'Lokal gruppe',
                          scenarioId: selectedScenarioId,
                        });
                      }}
                      className="py-3.5 px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Monitor className="w-4 h-4 text-emerald-400" />
                      Spill på én skjerm (bytt stasjon)
                    </button>
                  </div>
                </div>
                )
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (isSubmitting) return;
                    setErrorMsg('');
                    const clean = joinCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
                    if (clean.length < 3) {
                      setErrorMsg('Skriv inn en gyldig romkode (3–8 tegn).');
                      return;
                    }
                    setIsSubmitting(true);
                    void groupGamesService
                      .joinLiveRoom(clean, playerName.trim() || 'Deltaker', 'escape_room')
                      .finally(() => setIsSubmitting(false));
                  }}
                  className="space-y-4 max-w-md mx-auto"
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Romkode (3–8 tegn)</label>
                    <input
                      type="text"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8))}
                      maxLength={8}
                      placeholder="F.eks. 4821 eller K7M4P"
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-lg font-black tracking-widest uppercase focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 disabled:opacity-60 text-slate-950 font-black text-sm cursor-pointer"
                  >
                    {isSubmitting ? 'Kobler til...' : 'Gå inn i Escape Room'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* ACTIVE ESCAPE ROOM */}
          {roomState && er && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8 space-y-4">
                {/* LOBBY */}
                {er.phase === 'lobby' && (
                  <div className="space-y-5">
                    <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                            {scenario.emoji} {scenario.environmentName} · Rom{' '}
                            <span className="tabular-nums">{roomState.roomCode}</span>
                          </div>
                          <h3 className="text-xl font-black text-white mt-1">{scenario.title}</h3>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {scenario.durationMinutes} minutters oppdrag · {scenario.stages.length} oppgaver · 4 unike stasjonsskjermer
                          </p>
                          {!isLocal && (
                            <div className="flex flex-wrap items-center gap-2 mt-2">
                              <button
                                type="button"
                                onClick={handleCopyCode}
                                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-emerald-200 flex items-center gap-1 whitespace-nowrap cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                <span>{copiedCode ? 'Kopiert!' : `Kopier kode (${roomState.roomCode})`}</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleCopyInviteLink}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-xs font-bold text-emerald-200 flex items-center gap-1 whitespace-nowrap cursor-pointer"
                              >
                                <Link2 className="w-3.5 h-3.5" />
                                <span>{copiedLink ? 'Lenke kopiert!' : 'Kopier deltakerlenke'}</span>
                              </button>
                            </div>
                          )}
                        </div>
                        {isHost && (
                          <button
                            type="button"
                            onClick={() => groupGamesService.startEscapeRoom()}
                            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-sm flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Play className="w-4 h-4 fill-current" />
                            Start nedtelling & lås døren
                          </button>
                        )}
                      </div>

                      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-200 leading-relaxed">
                        {scenario.introStory}
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-bold text-slate-300">Tilkoblede deltakere & stasjoner:</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {roomState.participants.map((p) => (
                            <div
                              key={p.id}
                              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs"
                            >
                              <span className="font-bold text-white">{p.name}</span>
                              <span className="text-emerald-300 font-semibold">
                                Stasjon {['A', 'B', 'C', 'D'][p.roleIndex]}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {isHost && (
                      <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-300 mr-1">Bytt rom:</span>
                        {ESCAPE_ROOM_SCENARIOS.map((sc) => (
                          <button
                            key={sc.id}
                            type="button"
                            onClick={() => groupGamesService.configureEscapeRoom(sc.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                              er.scenarioId === sc.id
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-900 text-slate-400 hover:text-white'
                            }`}
                          >
                            {sc.emoji} {sc.title}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* PLAYING */}
                {er.phase === 'playing' && activeStage && activePanel && (
                  <div className="space-y-4">
                    {/* Mission Clock + Stage Stepper */}
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{scenario.emoji}</span>
                          <div>
                            <div className="text-xs font-bold text-emerald-300">{scenario.title}</div>
                            <div className="text-sm font-black text-white">
                              Oppgave {activeStage.stageNumber} av {scenario.stages.length}: {activeStage.title}
                            </div>
                          </div>
                        </div>
                        <div
                          className={`px-3.5 py-1.5 rounded-xl border text-base font-black tabular-nums flex items-center gap-2 ${
                            remainingSec <= 120
                              ? 'bg-rose-500/20 border-rose-400 text-rose-300 animate-pulse'
                              : 'bg-slate-900 border-slate-700 text-emerald-300'
                          }`}
                        >
                          <Clock className="w-4 h-4" />
                          {formatClock(remainingSec)}
                        </div>
                      </div>

                      <div className="grid grid-cols-5 gap-1.5">
                        {scenario.stages.map((stItem, idx) => {
                          const solved = er.solvedStages.includes(idx);
                          const current = er.currentStageIndex === idx;
                          return (
                            <div
                              key={stItem.stageNumber}
                              className={`h-2 rounded-full transition-all ${
                                solved
                                  ? 'bg-emerald-400'
                                  : current
                                  ? 'bg-cyan-400'
                                  : 'bg-slate-800'
                              }`}
                              title={`Oppgave ${stItem.stageNumber}: ${stItem.title}`}
                            />
                          );
                        })}
                      </div>

                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                        {activeStage.storyPrompt}
                      </p>

                      {activeStage.controlInstruction && (
                        <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-xs text-cyan-200 font-medium">
                          {activeStage.controlInstruction}
                        </div>
                      )}
                    </div>

                    {/* Feedback Banner */}
                    {er.lastAttemptFeedback && (
                      <div
                        className={`p-3.5 rounded-2xl border text-xs sm:text-sm font-semibold flex items-start gap-2.5 ${
                          er.lastAttemptFeedback.success
                            ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100'
                            : 'bg-rose-500/15 border-rose-400/50 text-rose-100'
                        }`}
                      >
                        {er.lastAttemptFeedback.success ? (
                          <Unlock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <span>{er.lastAttemptFeedback.message}</span>
                          <span className="text-slate-400 font-normal ml-2">
                            ({er.lastAttemptFeedback.byName})
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Station Selector (available locally OR when <4 players connected) */}
                    {allowRoleTabs && (
                      <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-2 rounded-2xl border border-slate-800">
                        <span className="text-[11px] font-bold text-slate-400 px-2">
                          {isLocal ? 'Velg stasjonsskjerm:' : 'Bytt skjerm (færre enn 4 spillere):'}
                        </span>
                        {([0, 1, 2, 3] as const).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => {
                              if (isLocal) {
                                setLocalRoleTab(r);
                              } else {
                                groupGamesService.claimRole(r);
                              }
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                              activeRoleIndex === r
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-900 text-slate-400 hover:text-white'
                            }`}
                          >
                            Stasjon {['A', 'B', 'C', 'D'][r]}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Asymmetric Role Screen Panel */}
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/30 border border-emerald-500/40 shadow-lg space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                            Din spesialist-skjerm · {activePanel.roleBadge}
                          </div>
                          <h4 className="text-lg font-black text-white">{activePanel.roleTitle}</h4>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-300">{activePanel.screenBriefing}</p>

                      <div className="space-y-2">
                        {activePanel.clues.map((clue, i) => (
                          <div
                            key={i}
                            className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 text-xs sm:text-sm text-slate-100 leading-relaxed"
                          >
                            {clue}
                          </div>
                        ))}
                      </div>

                      {/* Role-Specific Interactive Switch / Cycle Control */}
                      {activePanel.interactiveControl && (
                        <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-500/40 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <div className="text-xs font-black text-cyan-300">
                                Interaktiv kontroll på din skjerm
                              </div>
                              <div className="text-xs text-slate-400 mt-0.5">
                                {activePanel.interactiveControl.description}
                              </div>
                            </div>
                          </div>

                          {activePanel.interactiveControl.type === 'toggle' ? (
                            (() => {
                              const ctrl = activePanel.interactiveControl!;
                              const isOn = Boolean(er.controlStates[ctrl.id]);
                              return (
                                <button
                                  type="button"
                                  onClick={() => groupGamesService.setEscapeControl(ctrl.id, !isOn)}
                                  className={`w-full py-3.5 px-4 rounded-xl border font-black text-sm flex items-center justify-between transition-all cursor-pointer ${
                                    isOn
                                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                                  }`}
                                >
                                  <span className="flex items-center gap-2">
                                    <Power className={`w-4 h-4 ${isOn ? 'text-emerald-400' : 'text-slate-500'}`} />
                                    {isOn ? ctrl.activeLabel : ctrl.label}
                                  </span>
                                  <span className="text-xs uppercase tracking-wider px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700">
                                    {isOn ? 'PÅ' : 'AV'}
                                  </span>
                                </button>
                              );
                            })()
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {(activePanel.interactiveControl.options || []).map((opt) => {
                                const ctrl = activePanel.interactiveControl!;
                                const selected = String(er.controlStates[ctrl.id] || '') === opt;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => groupGamesService.setEscapeControl(ctrl.id, opt)}
                                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                                      selected
                                        ? 'bg-cyan-600 border-cyan-300 text-white shadow'
                                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Live Overview of Other Stations' Control States (without spoiling their clues!) */}
                    {activeStage.rolePanels.some((rp) => Boolean(rp.interactiveControl)) && (
                      <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Synkronisert kontrollpanel (alle 4 stasjoner)
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {activeStage.rolePanels.map((rp) => {
                            const ctrl = rp.interactiveControl;
                            if (!ctrl) return null;
                            const val = er.controlStates[ctrl.id];
                            const display =
                              typeof val === 'boolean' ? (val ? 'PÅ' : 'AV') : String(val || '—');
                            const isActiveStyle =
                              typeof val === 'boolean' ? val : Boolean(val && val !== ctrl.options?.[0]);
                            return (
                              <div
                                key={ctrl.id}
                                className={`p-2.5 rounded-xl border text-xs ${
                                  isActiveStyle
                                    ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-100'
                                    : 'bg-slate-900 border-slate-800 text-slate-400'
                                }`}
                              >
                                <div className="font-bold truncate">Stasjon {['A', 'B', 'C', 'D'][rp.roleIndex]}</div>
                                <div className="text-[11px] font-black text-white mt-0.5 truncate">{display}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Shared Lock & Answer Console */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                          <Lock className="w-4 h-4 text-emerald-400" />
                          <span>Felles løsningslås · Oppgave {activeStage.stageNumber}</span>
                        </div>
                        <button
                          type="button"
                          disabled={unlockedHintLevel >= 2}
                          onClick={() => groupGamesService.unlockEscapeHint()}
                          className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-40 border border-amber-400/40 text-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Lightbulb className="w-3.5 h-3.5" />
                          {unlockedHintLevel === 0
                            ? 'Lås opp Hint 1'
                            : unlockedHintLevel === 1
                            ? 'Lås opp Hint 2'
                            : 'Alle hint vist'}
                        </button>
                      </div>

                      <p className="text-sm font-bold text-white">{activeStage.questionPrompt}</p>

                      {unlockedHintLevel >= 1 && (
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-100">
                          <strong>Hint 1:</strong> {activeStage.hint1}
                        </div>
                      )}
                      {unlockedHintLevel >= 2 && (
                        <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/50 text-xs text-amber-50">
                          <strong>Hint 2:</strong> {activeStage.hint2}
                        </div>
                      )}

                      {activeStage.answerType === 'choice' && activeStage.choices ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                          {activeStage.choices.map((choice) => (
                            <button
                              key={choice}
                              type="button"
                              onClick={() => groupGamesService.submitEscapeStage(choice)}
                              className="p-3.5 rounded-xl bg-slate-900 hover:bg-emerald-600/25 border border-slate-700 hover:border-emerald-400 text-left text-xs sm:text-sm font-bold text-white transition-all cursor-pointer"
                            >
                              {choice}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <form onSubmit={handleSubmitStage} className="flex flex-col sm:flex-row gap-2 pt-1">
                          <input
                            type="text"
                            value={answerInput}
                            onChange={(e) => setAnswerInput(e.target.value)}
                            placeholder={activeStage.inputPlaceholder}
                            className="flex-1 px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm font-semibold focus:outline-none focus:border-emerald-400"
                          />
                          <button
                            type="submit"
                            disabled={!answerInput.trim()}
                            className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-40 text-slate-950 font-black text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                          >
                            <Sparkles className="w-4 h-4" />
                            Lås opp!
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                )}

                {/* ESCAPED VICTORY */}
                {er.phase === 'escaped' && (
                  <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/20 via-slate-950 to-cyan-950 border border-emerald-400/60 text-center space-y-5">
                    <Trophy className="w-14 h-14 text-emerald-400 mx-auto" />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                        Oppdrag fullført · {scenario.title}
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-black text-white mt-1">
                        Dere slapp ut i tide!
                      </h3>
                    </div>
                    <p className="text-sm text-slate-200 max-w-xl mx-auto leading-relaxed">
                      {scenario.victoryStory}
                    </p>
                    <div className="inline-flex items-center gap-6 px-6 py-3 rounded-2xl bg-slate-900/90 border border-slate-700 text-sm">
                      <div>
                        <div className="text-[11px] text-slate-400">Brukt tid</div>
                        <div className="font-black text-emerald-300 tabular-nums">{formatClock(totalElapsedSec)}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400">Løste oppgaver</div>
                        <div className="font-black text-white tabular-nums">
                          {scenario.stages.length} / {scenario.stages.length}
                        </div>
                      </div>
                    </div>
                    {isHost && (
                      <div>
                        <button
                          type="button"
                          onClick={() => groupGamesService.resetEscapeRoom(false)}
                          className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-black inline-flex items-center gap-2 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          Velg nytt Escape Room / Spill igjen
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* FAILED / TIME UP */}
                {er.phase === 'failed' && (
                  <div className="p-6 rounded-2xl bg-gradient-to-br from-rose-500/20 via-slate-950 to-slate-900 border border-rose-400/60 text-center space-y-5">
                    <ShieldAlert className="w-14 h-14 text-rose-400 mx-auto" />
                    <div>
                      <h3 className="text-2xl font-black text-white">Tiden rant ut!</h3>
                      <p className="text-sm text-slate-300 mt-1">
                        Dere klarte {er.solvedStages.length} av {scenario.stages.length} låser i {scenario.title}.
                      </p>
                    </div>
                    {isHost && (
                      <button
                        type="button"
                        onClick={() => groupGamesService.resetEscapeRoom(false)}
                        className="px-6 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-sm font-black inline-flex items-center gap-2 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Prøv igjen med full tid
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Sidebar: Team Stations & Live Chat */}
              <div className="lg:col-span-4 flex flex-col gap-4">
                <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Stasjoner i rommet ({roomState.participants.length})
                  </div>
                  <div className="space-y-1.5">
                    {roomState.participants.map((p) => (
                      <div
                        key={p.id}
                        className="px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-xs flex items-center justify-between gap-2"
                      >
                        <span className="font-bold text-slate-100 truncate">
                          {p.name} {p.id === myProfile.id ? '(deg)' : ''} {roomState.mutedUserIds?.includes(p.id) ? '🔇' : ''}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-emerald-300 font-semibold">
                            Stasjon {['A', 'B', 'C', 'D'][p.roleIndex]}
                          </span>
                          {isHost && !isLocal && p.id !== myProfile.id && (
                            <button
                              type="button"
                              onClick={() =>
                                groupGamesService.muteParticipant(
                                  p.id,
                                  p.name,
                                  !roomState.mutedUserIds?.includes(p.id)
                                )
                              }
                              className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[10px] font-bold cursor-pointer"
                            >
                              {roomState.mutedUserIds?.includes(p.id) ? 'Unmute' : 'Mute'}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex-1 min-h-[300px] max-h-[480px] p-4 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-col gap-2">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-800 text-xs font-bold text-slate-200">
                    <MessageSquare className="w-4 h-4 text-emerald-400" />
                    <span>Lag-radio / Tale & Chat</span>
                  </div>
                  {!isLocal && roomState.roomCode && (
                    <VoiceRoomBar
                      roomId={`gg-${roomState.roomCode}`}
                      isHost={isHost}
                      compact
                      theme="emerald"
                      title="Team-radio (Live tale)"
                    />
                  )}
                  <div className="flex-1 overflow-y-auto py-2 space-y-2 text-xs">
                    {roomState.chat.length === 0 ? (
                      <p className="text-slate-500 text-center py-8">
                        Del ledetråder og koordiner bryterne med tekst eller stemme!
                      </p>
                    ) : (
                      roomState.chat.map((msg) => (
                        <div key={msg.id} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                          <div className="font-bold text-emerald-300 mb-0.5">{msg.senderName}</div>
                          <p className="text-slate-100 break-words">{msg.text}</p>
                          {msg.audioDataUrl && (
                            <VoiceAudioBubble
                              audioDataUrl={msg.audioDataUrl}
                              durationSec={msg.audioDurationSec}
                              variant="dark"
                            />
                          )}
                        </div>
                      ))
                    )}
                    <div ref={chatEndRef} />
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!chatText.trim()) return;
                      groupGamesService.sendChat(chatText, 'all');
                      setChatText('');
                    }}
                    className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800"
                  >
                    <VoiceRecordButton
                      compact
                      disabled={Boolean(roomState.mutedUserIds?.includes(myProfile.id))}
                      onRecorded={(clip) => groupGamesService.sendChat('', 'all', clip)}
                      onError={(err) => setErrorMsg(err)}
                    />
                    <input
                      type="text"
                      value={chatText}
                      disabled={Boolean(roomState.mutedUserIds?.includes(myProfile.id))}
                      onChange={(e) => setChatText(e.target.value)}
                      placeholder="Rapporter til teamet..."
                      className="flex-1 min-w-[120px] px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-400 disabled:opacity-40"
                    />
                    <button
                      type="submit"
                      disabled={Boolean(roomState.mutedUserIds?.includes(myProfile.id))}
                      className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer disabled:opacity-40"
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
