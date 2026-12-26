/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  CheckCircle2,
  Clock,
  Copy,
  Eraser,
  KeyRound,
  Lightbulb,
  Link2,
  Lock,
  MessageSquare,
  Paintbrush,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { STORY_TWISTER_THEMES } from '../data/storyTwisterData';
import { groupGamesService } from '../services/groupGamesService';
import { socialSocket } from '../services/socialSocket';
import type { GroupGameRoomState, GroupGameType } from '../types/groupGames';
import { VoiceRoomBar } from './VoiceRoomBar';
import { VoiceRecordButton } from './VoiceRecordButton';
import { VoiceAudioBubble } from './VoiceAudioBubble';

interface StoryTwisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRoomCode?: string;
  initialPlayerName?: string;
  canHost?: boolean;
  suggestedHostCode?: string;
  onRequireHostAccess?: () => void;
  onRedirectToGroupGame?: (gameType: GroupGameType, roomCode: string) => void;
}

const BRUSH_COLORS = ['#f8fafc', '#fbbf24', '#38bdf8', '#34d399', '#fb7185', '#a855f7'];

function resizeImageFileToDataUrl(file: File, maxDim = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Kunne ikke lese bildefilen.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Ugyldig bildeformat.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas utilgjengelig'));
          return;
        }
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const StoryTwisterModal: React.FC<StoryTwisterModalProps> = ({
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
    return s?.gameType === 'story_twister' ? s : null;
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Entry setup
  const [entryMode, setEntryMode] = useState<'host' | 'join'>(
    initialRoomCode || !canHost ? 'join' : 'host'
  );
  const [playerName, setPlayerName] = useState(
    () => initialPlayerName || socialSocket.getProfile().name || 'Forfatter'
  );
  const [joinCode, setJoinCode] = useState(initialRoomCode || '');
  const [customHostCode, setCustomHostCode] = useState(suggestedHostCode || '');
  const [selectedThemeId, setSelectedThemeId] = useState(STORY_TWISTER_THEMES[0].id);
  const [turnDurationSec, setTurnDurationSec] = useState(60);
  const [maxTurns, setMaxTurns] = useState(6);

  // Turn composer state
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [sentenceText, setSentenceText] = useState('');
  const [localAuthorName, setLocalAuthorName] = useState('');
  const [mediaTab, setMediaTab] = useState<'sketch' | 'photo'>('sketch');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [chatText, setChatText] = useState('');

  // Sketchpad state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [brushColor, setBrushColor] = useState(BRUSH_COLORS[1]);
  const [brushSize, setBrushSize] = useState(4);
  const [hasSketch, setHasSketch] = useState(false);
  const undoStackRef = useRef<ImageData[]>([]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const userClearedHostCodeRef = useRef(false);

  const myProfile = socialSocket.getProfile();

  useEffect(() => {
    if (!isOpen) return;
    const unsubState = groupGamesService.subscribe((next) => {
      if (next && next.gameType === 'story_twister') {
        setRoomState(next);
        setErrorMsg('');
      } else if (!next) {
        setRoomState(null);
      }
    });
    const unsubErr = groupGamesService.onError((err) => {
      if (err.redirectGameType && err.redirectGameType !== 'story_twister' && err.roomCode && onRedirectToGroupGame) {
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
        .joinLiveRoom(cleanCode, playerName, 'story_twister')
        .finally(() => setIsSubmitting(false));
    }
  }, [isOpen, initialRoomCode]);

  useEffect(() => {
    if (!isOpen || roomState?.storyTwister?.phase !== 'writing') return;
    const id = setInterval(() => setNowMs(Date.now()), 250);
    return () => clearInterval(id);
  }, [isOpen, roomState?.storyTwister?.phase, roomState?.storyTwister?.turnStartedAt]);

  // Reset composer and canvas on each turn change
  useEffect(() => {
    setSentenceText('');
    setPhotoPreviewUrl(null);
    setLocalAuthorName('');
    clearCanvas();
  }, [roomState?.storyTwister?.turnIndex, roomState?.storyTwister?.phase]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [roomState?.chat?.length]);

  const st = roomState?.storyTwister;
  const isLocal = groupGamesService.isLocal();
  const me = useMemo(
    () => roomState?.participants.find((p) => p.id === myProfile.id) || roomState?.participants[0],
    [roomState?.participants, myProfile.id]
  );
  const isHost = Boolean(me?.isHost || roomState?.hostId === myProfile.id);

  const currentTheme = useMemo(
    () => STORY_TWISTER_THEMES.find((t) => t.id === (st?.themeId || selectedThemeId)) || STORY_TWISTER_THEMES[0],
    [st?.themeId, selectedThemeId]
  );

  const activeFactCard = useMemo(() => {
    if (!st?.activeFactCardId) return null;
    return currentTheme.factCards.find((fc) => fc.id === st.activeFactCardId) || null;
  }, [currentTheme, st?.activeFactCardId]);

  const remainingSec = useMemo(() => {
    if (!st || st.phase !== 'writing' || !st.turnStartedAt) return 0;
    const elapsed = (nowMs - st.turnStartedAt) / 1000;
    return Math.max(0, Math.ceil(st.turnDurationSec - elapsed));
  }, [st, nowMs]);

  function clearCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    undoStackRef.current = [];
    setHasSketch(false);
  }

  // Initialize blank dark canvas when mediaTab switches to sketch
  useEffect(() => {
    if (st?.phase === 'writing' && mediaTab === 'sketch') {
      const canvas = canvasRef.current;
      if (canvas && !hasSketch) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#090d16';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      }
    }
  }, [st?.phase, mediaTab]);

  if (!isOpen) return null;

  const isMyTurn = Boolean(
    st?.phase === 'writing' &&
      (isLocal || !st.activePlayerId || st.activePlayerId === myProfile.id || isHost)
  );
  const isStrictlyMyTurn = Boolean(
    st?.phase === 'writing' && (isLocal || st.activePlayerId === myProfile.id)
  );

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    undoStackRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (undoStackRef.current.length > 20) undoStackRef.current.shift();
    isDrawingRef.current = true;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPointerPos(e);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.01, y + 0.01);
    ctx.stroke();
    setHasSketch(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || undoStackRef.current.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const prev = undoStackRef.current.pop()!;
    ctx.putImageData(prev, 0, 0);
    if (undoStackRef.current.length === 0) setHasSketch(false);
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      setPhotoPreviewUrl(dataUrl);
      setMediaTab('photo');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Kunne ikke behandle bildet.');
    }
  };

  const handleSubmitEntry = (e: React.FormEvent) => {
    e.preventDefault();
    let imageDataUrl: string | undefined;
    let imageMode: 'sketch' | 'photo' | undefined;
    if (mediaTab === 'photo' && photoPreviewUrl) {
      imageDataUrl = photoPreviewUrl;
      imageMode = 'photo';
    } else if (hasSketch && canvasRef.current) {
      imageDataUrl = canvasRef.current.toDataURL('image/jpeg', 0.72);
      imageMode = 'sketch';
    }
    if (!sentenceText.trim() && !imageDataUrl) {
      setErrorMsg('Skriv en setning, tegn en skisse eller legg ved et bilde før du sender inn!');
      return;
    }
    setErrorMsg('');
    groupGamesService.submitStoryTwisterEntry({
      text: sentenceText.trim(),
      imageDataUrl,
      imageMode,
      authorNameOverride: isLocal && localAuthorName.trim() ? localAuthorName.trim() : undefined,
    });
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
    const url = `${window.location.origin}/?kode=${encodeURIComponent(roomState.roomCode)}&spill=story_twister`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleClose = () => {
    groupGamesService.leaveRoom();
    onClose();
  };

  const matchedKeywordsLive = activeFactCard
    ? activeFactCard.suggestedKeywords.filter((kw) =>
        sentenceText.toLowerCase().includes(kw.toLowerCase())
      )
    : [];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-6xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-amber-950/90 via-slate-900 to-rose-950/80 border-b border-slate-700/70 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2.5 truncate">
              <span className="text-2xl">📖</span>
              <span className="font-heading">Lærerik Historie-Tvister</span>
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 truncate">
              1 minutt per tur til å skrive, skissere eller ta bilde · Nye Fakta-kort tvinger historien i ville retninger!
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {roomState && (
              <>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-amber-200 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                  <span className="tabular-nums tracking-wider">{roomState.roomCode}</span>
                  {copiedCode ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                {!isLocal && (
                  <button
                    type="button"
                    onClick={handleCopyInviteLink}
                    className="hidden sm:flex px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-xs font-bold text-amber-100 items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    title="Kopier direkte deltakerlenke"
                  >
                    <Link2 className="w-3.5 h-3.5 text-amber-300" />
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
                    entryMode === 'host' ? 'bg-amber-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Start som arrangør
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Ditt navn / Gruppenavn</label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  maxLength={32}
                  placeholder="F.eks. Gruppe Nord eller ditt navn..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-400"
                />
              </div>

              {entryMode === 'host' ? (
                !canHost ? (
                  <div className="p-6 rounded-2xl bg-slate-950/90 border border-amber-500/40 text-center space-y-4">
                    <Lock className="w-10 h-10 text-amber-300 mx-auto" />
                    <div className="space-y-1">
                      <h3 className="text-base font-black text-white">
                        Arrangør-modus krever aktiv spilletid eller innlogging
                      </h3>
                      <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
                        Skal du bli med i en historie som en arrangør allerede har startet? Velg{' '}
                        <strong>Delta som spiller (Romkode)</strong> — det krever verken innlogging eller betaling.
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => onRequireHostAccess?.()}
                        className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 font-black text-sm whitespace-nowrap cursor-pointer"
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
                    <label className="block text-xs font-bold text-slate-300 mb-2">Velg fakta-historie (6 verdener)</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {STORY_TWISTER_THEMES.map((theme) => (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => setSelectedThemeId(theme.id)}
                          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                            selectedThemeId === theme.id
                              ? 'bg-amber-500/15 border-amber-400 text-white shadow-lg'
                              : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="text-2xl">{theme.emoji}</span>
                            <div>
                              <div className="text-sm font-black">{theme.title}</div>
                              <div className="text-[11px] text-slate-400">{theme.ageNote}</div>
                            </div>
                          </div>
                          <p className="text-xs text-slate-300 mt-2.5 line-clamp-2 leading-relaxed">
                            {theme.settingGoal}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Tid per tur</label>
                      <div className="grid grid-cols-3 gap-2">
                        {[45, 60, 90].map((sec) => (
                          <button
                            key={sec}
                            type="button"
                            onClick={() => setTurnDurationSec(sec)}
                            className={`py-2.5 rounded-xl border text-sm font-bold tabular-nums cursor-pointer ${
                              turnDurationSec === sec
                                ? 'bg-amber-600 border-amber-400 text-white'
                                : 'bg-slate-950 border-slate-800 text-slate-300'
                            }`}
                          >
                            {sec} sek
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Antall kapitler i historien</label>
                      <div className="grid grid-cols-3 gap-2">
                        {[4, 6, 8].map((turns) => (
                          <button
                            key={turns}
                            type="button"
                            onClick={() => setMaxTurns(turns)}
                            className={`py-2.5 rounded-xl border text-sm font-bold tabular-nums cursor-pointer ${
                              maxTurns === turns
                                ? 'bg-amber-600 border-amber-400 text-white'
                                : 'bg-slate-950 border-slate-800 text-slate-300'
                            }`}
                          >
                            {turns} deler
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
                          className="text-[11px] font-bold text-amber-300 hover:underline cursor-pointer"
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
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm font-black tracking-widest uppercase focus:outline-none focus:border-amber-400"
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
                        socialSocket.updateProfile(playerName.trim() || 'Arrangør');
                        void groupGamesService
                          .createLiveRoom('story_twister', {
                            roomCode: customHostCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || undefined,
                            hostName: playerName.trim() || 'Arrangør',
                            themeId: selectedThemeId,
                            turnDurationSec,
                            maxTurns,
                          })
                          .finally(() => setIsSubmitting(false));
                      }}
                      className="py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 disabled:opacity-60 text-slate-950 font-black text-sm shadow-lg flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Users className="w-4 h-4" />
                      {isSubmitting ? 'Oppretter rom...' : 'Start Live Gruppe-historie (med kode)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg('');
                        groupGamesService.startLocalRoom('story_twister', {
                          hostName: playerName.trim() || 'Gruppe',
                          themeId: selectedThemeId,
                          turnDurationSec,
                          maxTurns,
                        });
                      }}
                      className="py-3.5 px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-4 h-4 text-amber-400" />
                      Spill rundt én skjerm (send videre)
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
                      .joinLiveRoom(clean, playerName.trim() || 'Forfatter', 'story_twister')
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
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-lg font-black tracking-widest uppercase focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 disabled:opacity-60 text-slate-950 font-black text-sm cursor-pointer"
                  >
                    {isSubmitting ? 'Kobler til...' : 'Bli med i Historie-Tvister'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* ACTIVE GAME */}
          {roomState && st && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8 space-y-5">
                {/* LOBBY */}
                {st.phase === 'lobby' && (
                  <div className="space-y-5">
                    <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                            {currentTheme.emoji} {currentTheme.title} · Rom{' '}
                            <span className="tabular-nums">{roomState.roomCode}</span>
                          </div>
                          <h3 className="text-xl font-black text-white mt-1">Klar til å dikte med ekte fakta!</h3>
                          {!isLocal && (
                            <div className="flex flex-wrap items-center gap-2 mt-2">
                              <button
                                type="button"
                                onClick={handleCopyCode}
                                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-amber-200 flex items-center gap-1 whitespace-nowrap cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                <span>{copiedCode ? 'Kopiert!' : `Kopier kode (${roomState.roomCode})`}</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleCopyInviteLink}
                                className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-xs font-bold text-amber-200 flex items-center gap-1 whitespace-nowrap cursor-pointer"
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
                            onClick={() => groupGamesService.startStoryTwister()}
                            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 font-black text-sm flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Play className="w-4 h-4 fill-current" />
                            Start kapittel 1
                          </button>
                        )}
                      </div>
                      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-200 leading-relaxed">
                        <div className="text-xs font-bold text-amber-300 mb-1">Åpningsscene:</div>
                        {currentTheme.openingScene}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {roomState.participants.map((p) => (
                          <span
                            key={p.id}
                            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-100"
                          >
                            {p.name} {p.isHost ? '· Arrangør' : ''}
                          </span>
                        ))}
                      </div>
                    </div>

                    {isHost && (
                      <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-300 mr-1">Bytt fakta-tema:</span>
                        {STORY_TWISTER_THEMES.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => groupGamesService.configureStoryTwister({ themeId: t.id })}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                              st.themeId === t.id
                                ? 'bg-amber-600 text-white'
                                : 'bg-slate-900 text-slate-400 hover:text-white'
                            }`}
                          >
                            {t.emoji} {t.title}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* WRITING PHASE */}
                {st.phase === 'writing' && (
                  <div className="space-y-4">
                    {/* Timer & Turn Banner */}
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                        <span className="text-amber-300">
                          {currentTheme.emoji} Del {st.turnIndex + 1} av {st.maxTurns} · Aktiv nå:{' '}
                          <span className="text-white">{st.activePlayerName}</span>
                        </span>
                        <span
                          className={`flex items-center gap-1.5 text-sm font-black tabular-nums ${
                            remainingSec <= 12 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
                          }`}
                        >
                          <Clock className="w-4 h-4" />
                          {remainingSec}s
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            remainingSec <= 12 ? 'bg-rose-500' : 'bg-gradient-to-r from-amber-400 to-rose-500'
                          }`}
                          style={{ width: `${Math.min(100, (remainingSec / st.turnDurationSec) * 100)}%` }}
                        />
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        <strong className="text-amber-200">Start:</strong> {currentTheme.openingScene}
                      </p>
                    </div>

                    {/* Active Educational Fact Card Injection */}
                    {activeFactCard ? (
                      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-slate-950 to-orange-950/60 border border-amber-400/60 shadow-lg space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs font-bold text-amber-300">
                          <span className="flex items-center gap-1.5">
                            <Lightbulb className="w-4 h-4" />
                            {activeFactCard.badge}
                          </span>
                          {matchedKeywordsLive.length > 0 && (
                            <span className="text-emerald-300">
                              ✓ Fakta-ord brukt: {matchedKeywordsLive.join(', ')}
                            </span>
                          )}
                        </div>
                        <h4 className="text-base font-black text-white">{activeFactCard.title}</h4>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{activeFactCard.funFact}</p>
                        <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-400/40 text-xs sm:text-sm font-bold text-amber-100">
                          Oppdrag: {activeFactCard.mustIncludePrompt}
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 rounded-2xl bg-slate-950/90 border border-cyan-500/30 text-xs text-cyan-200">
                        <strong>Første runde:</strong> Sett stemningen! Skriv første fortsettelse, tegn en kjapp skisse eller ta et bilde. Etter denne runden dukker det opp et nytt Fakta-kort neste deltaker må bruke!
                      </div>
                    )}

                    {/* Previous chapter snippet */}
                    {st.entries.length > 0 && (
                      <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2 max-h-44 overflow-y-auto">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Det som har skjedd hittil ({st.entries.length})
                        </div>
                        {st.entries.map((entry) => (
                          <div key={entry.id} className="text-xs text-slate-200 flex items-start gap-2.5">
                            <span className="font-bold text-amber-300 shrink-0">#{entry.turnNumber} {entry.authorName}:</span>
                            <span>{entry.text}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Creative Studio: Sentence + Sketchpad / Camera */}
                    {isMyTurn ? (
                      <form onSubmit={handleSubmitEntry} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                        {isLocal && (
                          <div>
                            <label className="block text-xs font-bold text-slate-300 mb-1">Hvem sin tur er det nå? (valgfritt)</label>
                            <input
                              type="text"
                              value={localAuthorName}
                              onChange={(e) => setLocalAuthorName(e.target.value)}
                              placeholder={`Deltaker ${st.turnIndex + 1} / Gruppe...`}
                              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                            />
                          </div>
                        )}

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1.5">
                            Skriv én setning (eller to) som passer inn i historien
                          </label>
                          <textarea
                            rows={2}
                            maxLength={420}
                            value={sentenceText}
                            onChange={(e) => setSentenceText(e.target.value)}
                            placeholder="F.eks. Plutselig dro kapteinen fram en glitrende solstein og..."
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-400 resize-none"
                          />
                        </div>

                        {/* Media Mode Toggle: Tegnebrett vs Kamera/Bilde */}
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
                              <button
                                type="button"
                                onClick={() => setMediaTab('sketch')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                                  mediaTab === 'sketch' ? 'bg-amber-600 text-white' : 'text-slate-400'
                                }`}
                              >
                                <Paintbrush className="w-3.5 h-3.5" />
                                Tegne skisse
                              </button>
                              <button
                                type="button"
                                onClick={() => setMediaTab('photo')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                                  mediaTab === 'photo' ? 'bg-cyan-600 text-white' : 'text-slate-400'
                                }`}
                              >
                                <Camera className="w-3.5 h-3.5" />
                                Ta bilde / Last opp
                              </button>
                            </div>
                          </div>

                          {mediaTab === 'sketch' ? (
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 px-3 py-2 rounded-xl border border-slate-800">
                                <div className="flex items-center gap-1.5">
                                  {BRUSH_COLORS.map((c) => (
                                    <button
                                      key={c}
                                      type="button"
                                      onClick={() => setBrushColor(c)}
                                      className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                                        brushColor === c ? 'border-white scale-110' : 'border-transparent'
                                      }`}
                                      style={{ backgroundColor: c }}
                                      aria-label={`Farge ${c}`}
                                    />
                                  ))}
                                </div>
                                <div className="flex items-center gap-2">
                                  {[3, 6, 11].map((sz) => (
                                    <button
                                      key={sz}
                                      type="button"
                                      onClick={() => setBrushSize(sz)}
                                      className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                                        brushSize === sz ? 'bg-slate-700 text-white' : 'text-slate-400'
                                      }`}
                                    >
                                      {sz === 3 ? 'Tynn' : sz === 6 ? 'Medium' : 'Tykk'}
                                    </button>
                                  ))}
                                  <button
                                    type="button"
                                    onClick={handleUndo}
                                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                                    title="Angre"
                                  >
                                    <Undo2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={clearCanvas}
                                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/80 text-slate-200 cursor-pointer"
                                    title="Tøm tegnebrett"
                                  >
                                    <Eraser className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                              <canvas
                                ref={canvasRef}
                                width={560}
                                height={260}
                                onPointerDown={handlePointerDown}
                                onPointerMove={handlePointerMove}
                                onPointerUp={handlePointerUp}
                                onPointerCancel={handlePointerUp}
                                className="w-full h-52 sm:h-60 rounded-xl border border-slate-700 bg-[#090d16] touch-none cursor-crosshair"
                              />
                            </div>
                          ) : (
                            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                              <input
                                ref={cameraInputRef}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                onChange={handlePhotoSelect}
                                className="hidden"
                              />
                              <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoSelect}
                                className="hidden"
                              />
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => cameraInputRef.current?.click()}
                                  className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
                                >
                                  <Camera className="w-4 h-4" />
                                  Åpne kamera
                                </button>
                                <button
                                  type="button"
                                  onClick={() => fileInputRef.current?.click()}
                                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-bold flex items-center gap-2 cursor-pointer"
                                >
                                  <Upload className="w-4 h-4" />
                                  Velg bilde fra enhet
                                </button>
                                {photoPreviewUrl && (
                                  <button
                                    type="button"
                                    onClick={() => setPhotoPreviewUrl(null)}
                                    className="px-3 py-2 rounded-xl bg-rose-600/20 text-rose-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    Fjern bilde
                                  </button>
                                )}
                              </div>
                              {photoPreviewUrl ? (
                                <img
                                  src={photoPreviewUrl}
                                  alt="Valgt bildebidrag"
                                  className="max-h-52 rounded-xl border border-slate-700 mx-auto object-contain"
                                />
                              ) : (
                                <p className="text-xs text-slate-400">
                                  Ta bilde av noe rundt dere som passer til scenen eller fakta-kortet!
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          {!isStrictlyMyTurn && isHost && (
                            <span className="text-[11px] text-amber-300">
                              Arrangør-tilgang: Du kan sende inn på vegne av gruppa hvis tiden løper ut.
                            </span>
                          )}
                          <button
                            type="submit"
                            className="ml-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 font-black text-sm flex items-center gap-2 whitespace-nowrap cursor-pointer"
                          >
                            <Sparkles className="w-4 h-4" />
                            Send inn & trekk neste Fakta-kort
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2">
                        <div className="text-sm font-bold text-amber-300">
                          Nå er det {st.activePlayerName} sin tur til å dikte og illustrere!
                        </div>
                        <p className="text-xs text-slate-400">
                          Diskuter gjerne ideer i chatten ved siden av mens kapitlet lages.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* FINISHED STORYBOOK */}
                {st.phase === 'finished' && (
                  <div className="space-y-5">
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-slate-950 to-rose-950/60 border border-amber-400/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4" />
                          Ferdig Fakta-Historiebok
                        </div>
                        <h3 className="text-xl font-black text-white mt-1">
                          {currentTheme.emoji} {currentTheme.title}
                        </h3>
                      </div>
                      {isHost && (
                        <button
                          type="button"
                          onClick={() => groupGamesService.resetStoryTwister(false)}
                          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          Lag en ny historie
                        </button>
                      )}
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-slate-200 leading-relaxed">
                      <span className="text-xs font-bold text-amber-400 block mb-1">Prolog:</span>
                      {currentTheme.openingScene}
                    </div>

                    <div className="space-y-4">
                      {st.entries.map((entry) => (
                        <div
                          key={entry.id}
                          className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-black text-amber-300">
                              Del {entry.turnNumber} · {entry.authorName}
                            </span>
                            {entry.factCardUsed && (
                              <span className="text-emerald-300 font-semibold">
                                Fakta brukt: {entry.factCardUsed.title}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-white leading-relaxed">{entry.text}</p>
                          {entry.imageDataUrl && (
                            <img
                              src={entry.imageDataUrl}
                              alt={`Illustrasjon del ${entry.turnNumber}`}
                              className="max-h-60 rounded-xl border border-slate-700 object-contain"
                            />
                          )}
                          {entry.factCardUsed && (
                            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
                              <strong className="text-amber-300">Læringsfakta:</strong> {entry.factCardUsed.funFact}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar: Turn List & Group Chat */}
              <div className="lg:col-span-4 flex flex-col gap-4">
                <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Deltakere ({roomState.participants.length})
                  </div>
                  <div className="space-y-1.5">
                    {roomState.participants.map((p) => {
                      const active = st.phase === 'writing' && st.activePlayerId === p.id;
                      const isMuted = Boolean(roomState.mutedUserIds?.includes(p.id));
                      return (
                        <div
                          key={p.id}
                          className={`px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                            active
                              ? 'bg-amber-500/15 border-amber-400/50 text-amber-100 font-bold'
                              : 'bg-slate-900/70 border-slate-800 text-slate-300'
                          }`}
                        >
                          <span className="truncate">
                            {p.name} {isMuted ? '🔇' : ''}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {active && <span className="text-[11px] text-amber-300">Skriver nå</span>}
                            {isHost && !isLocal && p.id !== myProfile.id && (
                              <button
                                type="button"
                                onClick={() => groupGamesService.muteParticipant(p.id, p.name, !isMuted)}
                                className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[10px] font-bold cursor-pointer"
                              >
                                {isMuted ? 'Unmute' : 'Mute'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex-1 min-h-[300px] max-h-[480px] p-4 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-col gap-2">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-800 text-xs font-bold text-slate-200">
                    <MessageSquare className="w-4 h-4 text-amber-400" />
                    <span>Idé-chat & Stemme</span>
                  </div>
                  {!isLocal && roomState.roomCode && (
                    <VoiceRoomBar
                      roomId={`gg-${roomState.roomCode}`}
                      isHost={isHost}
                      compact
                      theme="amber"
                      title="Gruppetale"
                    />
                  )}
                  <div className="flex-1 overflow-y-auto py-2 space-y-2 text-xs">
                    {roomState.chat.length === 0 ? (
                      <p className="text-slate-500 text-center py-8">
                        Sleng ut sprø ideer eller fakta-tips med tekst eller talemelding!
                      </p>
                    ) : (
                      roomState.chat.map((msg) => (
                        <div key={msg.id} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                          <div className="font-bold text-amber-300 mb-0.5">{msg.senderName}</div>
                          <p className="text-slate-100 break-words">{msg.text}</p>
                          {msg.audioDataUrl && (
                            <VoiceAudioBubble
                              audioDataUrl={msg.audioDataUrl}
                              durationSec={msg.audioDurationSec}
                              variant="amber"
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
                      placeholder="Del en idé med gruppa..."
                      className="flex-1 min-w-[120px] px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400 disabled:opacity-40"
                    />
                    <button
                      type="submit"
                      disabled={Boolean(roomState.mutedUserIds?.includes(myProfile.id))}
                      className="p-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white cursor-pointer disabled:opacity-40"
                      aria-label="Send idé"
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
