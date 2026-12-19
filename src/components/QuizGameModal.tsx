/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { sounds } from '../audio/soundEngine';
import { authService } from '../services/authService';
import { sessionTimer } from '../services/sessionTimer';
import { remoteBingo } from '../services/remoteBingo';
import { DEFAULT_LAYOUT_PREFS, OwnerLayoutPrefs, ownerControl } from '../services/ownerControl';
import { MUSIC_BINGO_SONGS } from '../data/musicBingoSongs';
import { musicClipPlayer, MusicClipPlayerState } from '../services/musicClipPlayer';
import {
  CHRISTMAS_MIME_CARDS,
  QuizCategory,
  QuizEdition,
  QuizMimeCard,
  QuizQuestion,
  QuizQuestionType,
  getQuestionsForEdition,
  loadDrawnIdsForEdition,
  saveDrawnIdsForEdition,
  shuffleQuestionOptions,
  shuffleQuizItems,
} from '../data/quizQuestions';
import {
  DEFAULT_QUIZ_TEAMS,
  QuizAutoReadMode,
  QuizPublicQuestion,
  QuizRoomSnapshot,
  QuizTeamColor,
  QuizTeamDef,
  quizService,
} from '../services/quizService';
import { useTranslation } from '../services/i18n';
import { LanguageSelector } from './LanguageSelector';
import {
  getQuizUiTexts,
  localizeQuizCategory,
  localizeQuizTeamName,
} from '../services/quizUiI18n';
import {
  resolveTigrinyaQuizSpeechData,
  translateMimeCard,
  translateQuizQuestion,
} from '../services/quizTranslator';
import { TigrinyaQuizVisual } from './TigrinyaQuizVisual';

interface QuizGameModalProps {
  isOpen: boolean;
  initialEdition?: QuizEdition;
  initialTab?: 'host' | 'big_screen' | 'team_play' | 'join';
  initialJoinCode?: string;
  onClose: () => void;
  onOpenVippsModal?: () => void;
  onOpenAuth?: () => void;
  onSwitchToBigScreenBingo?: () => void;
  onSwitchToRemoteBingo?: () => void;
  onOpenTvMode?: (game: 'quiz' | 'bingo', code: string) => void;
}

const TEAM_STYLE: Record<
  QuizTeamColor,
  { bg: string; border: string; text: string; badge: string; icon: string }
> = {
  red: {
    bg: 'bg-rose-950/70',
    border: 'border-rose-500/60',
    text: 'text-rose-100',
    badge: 'bg-rose-500 text-white',
    icon: '🔴',
  },
  blue: {
    bg: 'bg-sky-950/70',
    border: 'border-sky-500/60',
    text: 'text-sky-100',
    badge: 'bg-sky-500 text-slate-950',
    icon: '🔵',
  },
  emerald: {
    bg: 'bg-emerald-950/70',
    border: 'border-emerald-500/60',
    text: 'text-emerald-100',
    badge: 'bg-emerald-400 text-slate-950',
    icon: '🟢',
  },
  amber: {
    bg: 'bg-amber-950/70',
    border: 'border-amber-500/60',
    text: 'text-amber-100',
    badge: 'bg-amber-400 text-slate-950',
    icon: '🟡',
  },
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function pickNextRandomQuestionIdx(
  targetEdition: QuizEdition,
  filterMode: 'all' | 'open_text' | 'multiple_choice' | 'music',
  excludeIds: string[]
): number | null {
  const editionQuestions = getQuestionsForEdition(targetEdition);
  const matchingEntries = editionQuestions
    .map((q, idx) => ({ q, idx }))
    .filter(({ q }) => {
      if (filterMode === 'open_text') return q.questionType === 'open_text';
      if (filterMode === 'multiple_choice') return (q.questionType || 'multiple_choice') === 'multiple_choice';
      if (filterMode === 'music') return Boolean(q.musicSongId);
      return true;
    });
  if (matchingEntries.length === 0) return null;
  let unused = matchingEntries.filter(({ q }) => !excludeIds.includes(q.id));
  if (unused.length === 0) unused = matchingEntries;
  return shuffleQuizItems(unused)[0]?.idx ?? null;
}

export const QuizGameModal: React.FC<QuizGameModalProps> = ({
  isOpen,
  initialEdition = 'adult',
  initialTab,
  initialJoinCode,
  onClose,
  onOpenVippsModal,
  onOpenAuth,
  onSwitchToBigScreenBingo,
  onSwitchToRemoteBingo,
  onOpenTvMode,
}) => {
  const { lang, currentInfo } = useTranslation();
  const qt = getQuizUiTexts(lang);
  const qtRef = useRef(qt);
  qtRef.current = qt;

  const [edition, setEdition] = useState<QuizEdition>(initialEdition);
  const [activeTab, setActiveTab] = useState<'host' | 'big_screen' | 'team_play' | 'join'>(
    initialTab || 'host'
  );
  const [snapshot, setSnapshot] = useState<QuizRoomSnapshot | null>(() => quizService.getSnapshot());
  const [localAutoReadMode, setLocalAutoReadMode] = useState<QuizAutoReadMode>(
    () => quizService.getSnapshot()?.autoReadMode || 'host_only'
  );
  const [isTranslatingQuiz, setIsTranslatingQuiz] = useState<boolean>(false);
  const [translatedHostQ, setTranslatedHostQ] = useState<QuizQuestion | null>(null);
  const [translatedPublicQ, setTranslatedPublicQ] = useState<QuizPublicQuestion | null>(null);
  const [translatedMimeCard, setTranslatedMimeCard] = useState<QuizMimeCard | null>(null);
  const [translatedMimeCandidates, setTranslatedMimeCandidates] = useState<Record<string, QuizMimeCard>>({});
  const lastSpokenQuizKeyRef = useRef<string>('');
  const lastSpokenMetaRef = useRef<{ baseKey: string; startedAt: number }>({
    baseKey: '',
    startedAt: 0,
  });
  const lastEnabledAutoReadModeRef = useRef<'host_only' | 'all'>('host_only');
  const effectiveAutoReadModeRef = useRef<QuizAutoReadMode>('host_only');
  const [remainingSec, setRemainingSec] = useState<number>(60);
  const [sessionRemaining, setSessionRemaining] = useState<string>(() =>
    sessionTimer.getFormattedRemaining()
  );
  const [hasFullPaid, setHasFullPaid] = useState<boolean>(() => sessionTimer.hasPaidAccess());
  const [isJoining, setIsJoining] = useState<boolean>(false);

  // Host state
  const [selectedQuestionIdx, setSelectedQuestionIdx] = useState<number>(0);
  const [activePreparedQ, setActivePreparedQ] = useState<QuizQuestion | null>(null);
  const [hostDurationSec, setHostDurationSec] = useState<number>(initialEdition === 'senior' ? 90 : 60);
  const [randomOrderEnabled, setRandomOrderEnabled] = useState<boolean>(true);
  const [drawnQuestionIds, setDrawnQuestionIds] = useState<string[]>(() =>
    loadDrawnIdsForEdition(initialEdition)
  );
  const [upcomingRandomIdx, setUpcomingRandomIdx] = useState<number | null>(() => {
    const initialDrawn = loadDrawnIdsForEdition(initialEdition);
    return pickNextRandomQuestionIdx(initialEdition, 'all', initialDrawn);
  });
  const [hostQuestionLimit, setHostQuestionLimit] = useState<number | null>(() =>
    initialEdition === 'tigrinya_kids' ? 10 : null
  );
  const [roundAskedIds, setRoundAskedIds] = useState<string[]>([]);
  const [showQuestionList, setShowQuestionList] = useState<boolean>(false);
  const [typeFilter, setTypeFilter] = useState<'all' | QuizQuestionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<'Alle' | QuizCategory>('Alle');
  const [questionSearch, setQuestionSearch] = useState<string>('');
  const [editingTeams, setEditingTeams] = useState<QuizTeamDef[]>(() =>
    quizService.getHostTeams()
  );
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedJoinLink, setCopiedJoinLink] = useState<boolean>(false);
  const [copiedTvLink, setCopiedTvLink] = useState<boolean>(false);
  const [hideSecretsOnHostDesktop, setHideSecretsOnHostDesktop] = useState<boolean>(false);
  const [isBigScreenFullscreen, setIsBigScreenFullscreen] = useState<boolean>(false);
  const [hostLocalChoice, setHostLocalChoice] = useState<number | null>(null);
  const [joinNotice, setJoinNotice] = useState<string | null>(null);

  // Mimelek state (50 katolske jule-mimeord, turbasert mellom lagene)
  const [hostActivityMode, setHostActivityMode] = useState<'quiz' | 'mime'>('quiz');
  const [activeMimeTeamIdx, setActiveMimeTeamIdx] = useState<number>(0);
  const [mimeRoundNumber, setMimeRoundNumber] = useState<number>(1);
  const [usedMimeIds, setUsedMimeIds] = useState<string[]>([]);
  const [mimeCandidateCards, setMimeCandidateCards] = useState<QuizMimeCard[]>(() =>
    CHRISTMAS_MIME_CARDS.slice(0, 5)
  );
  const [selectedMimeCard, setSelectedMimeCard] = useState<QuizMimeCard | null>(null);
  const [hideMimeWordOnHost, setHideMimeWordOnHost] = useState<boolean>(false);
  const [showAllMimeCards, setShowAllMimeCards] = useState<boolean>(false);
  const [mimeSearch, setMimeSearch] = useState<string>('');

  // Join form state (participants joining via koblingskode — inkl. Bord 1-16 for 4-5 personer per skjerm)
  const [joinCode, setJoinCode] = useState<string>(initialJoinCode || '');
  const [joinName, setJoinName] = useState<string>(() => {
    const u = authService.getCurrentUser();
    return u.isAuthenticated && u.name && u.name !== 'Gjest' ? u.name : '';
  });
  const [joinTeamId, setJoinTeamId] = useState<string>('team-red');
  const [selectedTableNumber, setSelectedTableNumber] = useState<number | null>(null);
  const [customTeamName, setCustomTeamName] = useState<string>('');
  const [joinError, setJoinError] = useState<string | null>(null);

  // Team screen selected option & AhaSlides typed-answer feedback
  const [localPickedOption, setLocalPickedOption] = useState<number | null>(null);
  const [openTextInput, setOpenTextInput] = useState<string>('');
  const [submittedOpenText, setSubmittedOpenText] = useState<string | null>(null);
  const [openTextError, setOpenTextError] = useState<string | null>(null);
  const [quizError, setQuizError] = useState<string | null>(null);

  // In-app audio clip player state for blended Music + Senior Quiz questions
  const [clipPlayer, setClipPlayer] = useState<MusicClipPlayerState>(() => musicClipPlayer.getState());
  const [quizClipDurationSec, setQuizClipDurationSec] = useState<number>(30);
  const quizAudioFileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingAudioSongIdRef = useRef<string | null>(null);

  // Dashboard window move / compress / expand / card layout customization
  const QUIZ_PREFS_STORAGE_KEY = 'joybingo_quiz_dashboard_prefs_v1';
  const DEFAULT_LEFT_CARDS = ['code_bar', 'activity_bar', 'question_card'];
  const DEFAULT_RIGHT_CARDS = ['leaderboard', 'teams', 'tips'];

  const readStoredQuizPrefs = () => {
    const ownerLayout = ownerControl.getProfile().layoutPrefs || DEFAULT_LAYOUT_PREFS;
    const fallback = {
      windowSize: ownerLayout.quizDefaultSize || 'standard',
      dockMode: ownerLayout.quizDefaultDock || 'center',
      hostSplitMode: '60_40' as '60_40' | '50_50' | 'stacked',
      swapHostColumns: Boolean(ownerLayout.quizSwapColumns),
      leftCards: [...DEFAULT_LEFT_CARDS],
      rightCards: [...DEFAULT_RIGHT_CARDS],
      collapsedCards: Array.isArray(ownerLayout.quizCollapsedPanels)
        ? [...ownerLayout.quizCollapsedPanels]
        : [],
    };
    if (typeof window === 'undefined') return fallback;
    try {
      const raw = window.localStorage.getItem(QUIZ_PREFS_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<typeof fallback>;
      const validSizes = ['compact', 'standard', 'expanded'];
      const validDocks = ['center', 'left', 'right', 'top_left', 'top_right'];
      const validSplits = ['60_40', '50_50', 'stacked'];
      const allKnown = new Set([...DEFAULT_LEFT_CARDS, ...DEFAULT_RIGHT_CARDS]);
      const lc = Array.isArray(parsed.leftCards)
        ? parsed.leftCards.filter((id) => allKnown.has(id))
        : fallback.leftCards;
      const rc = Array.isArray(parsed.rightCards)
        ? parsed.rightCards.filter((id) => allKnown.has(id) && !lc.includes(id))
        : fallback.rightCards;
      // Ensure no card got lost
      for (const id of [...DEFAULT_LEFT_CARDS, ...DEFAULT_RIGHT_CARDS]) {
        if (!lc.includes(id) && !rc.includes(id)) {
          if (DEFAULT_LEFT_CARDS.includes(id)) lc.push(id);
          else rc.push(id);
        }
      }
      return {
        windowSize: validSizes.includes(String(parsed.windowSize))
          ? (parsed.windowSize as 'compact' | 'standard' | 'expanded')
          : fallback.windowSize,
        dockMode: validDocks.includes(String(parsed.dockMode))
          ? (parsed.dockMode as 'center' | 'left' | 'right' | 'top_left' | 'top_right')
          : fallback.dockMode,
        hostSplitMode: validSplits.includes(String(parsed.hostSplitMode))
          ? (parsed.hostSplitMode as '60_40' | '50_50' | 'stacked')
          : fallback.hostSplitMode,
        swapHostColumns:
          typeof parsed.swapHostColumns === 'boolean' ? parsed.swapHostColumns : fallback.swapHostColumns,
        leftCards: lc,
        rightCards: rc,
        collapsedCards: Array.isArray(parsed.collapsedCards)
          ? parsed.collapsedCards.filter((id) => allKnown.has(id))
          : fallback.collapsedCards,
      };
    } catch {
      return fallback;
    }
  };

  const [windowSize, setWindowSize] = useState<'compact' | 'standard' | 'expanded'>(
    () => readStoredQuizPrefs().windowSize
  );
  const [dockMode, setDockMode] = useState<'center' | 'left' | 'right' | 'top_left' | 'top_right'>(
    () => readStoredQuizPrefs().dockMode
  );
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [hostSplitMode, setHostSplitMode] = useState<'60_40' | '50_50' | 'stacked'>(
    () => readStoredQuizPrefs().hostSplitMode
  );
  const [swapHostColumns, setSwapHostColumns] = useState<boolean>(
    () => readStoredQuizPrefs().swapHostColumns
  );
  const [leftCards, setLeftCards] = useState<string[]>(() => readStoredQuizPrefs().leftCards);
  const [rightCards, setRightCards] = useState<string[]>(() => readStoredQuizPrefs().rightCards);
  const [collapsedCards, setCollapsedCards] = useState<string[]>(
    () => readStoredQuizPrefs().collapsedCards
  );
  const [showLayoutToolbar, setShowLayoutToolbar] = useState<boolean>(false);
  const [isOwnerUnlocked, setIsOwnerUnlocked] = useState<boolean>(
    () => authService.getCurrentUser().role === 'owner' || ownerControl.isUnlocked()
  );
  const [isSavingGlobalLayout, setIsSavingGlobalLayout] = useState<boolean>(false);
  const [globalLayoutFeedback, setGlobalLayoutFeedback] = useState<string | null>(null);

  const modalCardRef = useRef<HTMLDivElement | null>(null);
  const dragSessionRef = useRef<{ offsetX: number; offsetY: number } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        QUIZ_PREFS_STORAGE_KEY,
        JSON.stringify({
          windowSize,
          dockMode,
          hostSplitMode,
          swapHostColumns,
          leftCards,
          rightCards,
          collapsedCards,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [windowSize, dockMode, hostSplitMode, swapHostColumns, leftCards, rightCards, collapsedCards]);

  useEffect(() => {
    const syncOwner = () => {
      setIsOwnerUnlocked(authService.getCurrentUser().role === 'owner' || ownerControl.isUnlocked());
    };
    const unsubA = authService.subscribe(syncOwner);
    const unsubO = ownerControl.subscribe(syncOwner);
    return () => {
      unsubA();
      unsubO();
    };
  }, []);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const sess = dragSessionRef.current;
      const el = modalCardRef.current;
      if (!sess || !el || typeof window === 'undefined') return;
      const rect = el.getBoundingClientRect();
      const maxX = Math.max(8, window.innerWidth - rect.width - 8);
      const maxY = Math.max(8, window.innerHeight - 64);
      const nextX = Math.max(8, Math.min(maxX, e.clientX - sess.offsetX));
      const nextY = Math.max(8, Math.min(maxY, e.clientY - sess.offsetY));
      setDragPos({ x: Math.round(nextX), y: Math.round(nextY) });
    };
    const handlePointerUp = () => {
      dragSessionRef.current = null;
    };
    const handleWindowResize = () => {
      setDragPos((prev) => {
        if (!prev || !modalCardRef.current || typeof window === 'undefined') return prev;
        const rect = modalCardRef.current.getBoundingClientRect();
        const maxX = Math.max(8, window.innerWidth - rect.width - 8);
        const maxY = Math.max(8, window.innerHeight - 64);
        return {
          x: Math.max(8, Math.min(maxX, prev.x)),
          y: Math.max(8, Math.min(maxY, prev.y)),
        };
      });
    };
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('resize', handleWindowResize);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('resize', handleWindowResize);
    };
  }, []);

  const handleHeaderDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (windowSize === 'expanded' && !isMinimized) return;
    const target = e.target as HTMLElement | null;
    if (target && target.closest('button, input, select, a, textarea')) return;
    const el = modalCardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragSessionRef.current = {
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
    };
  };

  const handleSelectDock = (nextDock: 'center' | 'left' | 'right' | 'top_left' | 'top_right') => {
    sounds.playClick();
    setDragPos(null);
    setDockMode(nextDock);
    if (nextDock !== 'center' && windowSize === 'expanded') {
      setWindowSize('compact');
    }
  };

  const handleSelectWindowSize = (nextSize: 'compact' | 'standard' | 'expanded') => {
    sounds.playClick();
    setIsMinimized(false);
    setWindowSize(nextSize);
    if (nextSize === 'expanded') {
      setDragPos(null);
      setDockMode('center');
    } else if (nextSize === 'standard' && dockMode === 'center') {
      setDragPos(null);
    }
  };

  const toggleCardCollapse = (cardId: string) => {
    sounds.playClick();
    setCollapsedCards((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]
    );
  };

  const moveHostCard = (cardId: string, direction: 'up' | 'down' | 'swap') => {
    sounds.playClick();
    const inLeft = leftCards.includes(cardId);
    if (direction === 'swap') {
      if (inLeft) {
        setLeftCards((prev) => prev.filter((id) => id !== cardId));
        setRightCards((prev) => [...prev, cardId]);
      } else {
        setRightCards((prev) => prev.filter((id) => id !== cardId));
        setLeftCards((prev) => [...prev, cardId]);
      }
      return;
    }
    const setter = inLeft ? setLeftCards : setRightCards;
    setter((prev) => {
      const idx = prev.indexOf(cardId);
      if (idx === -1) return prev;
      const next = [...prev];
      if (direction === 'up' && idx > 0) {
        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      } else if (direction === 'down' && idx < next.length - 1) {
        [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      }
      return next;
    });
  };

  const resetQuizDashboardLayout = () => {
    sounds.playClick();
    const ownerLayout = ownerControl.getProfile().layoutPrefs || DEFAULT_LAYOUT_PREFS;
    setWindowSize(ownerLayout.quizDefaultSize || 'standard');
    setDockMode(ownerLayout.quizDefaultDock || 'center');
    setIsMinimized(false);
    setDragPos(null);
    setHostSplitMode('60_40');
    setSwapHostColumns(Boolean(ownerLayout.quizSwapColumns));
    setLeftCards([...DEFAULT_LEFT_CARDS]);
    setRightCards([...DEFAULT_RIGHT_CARDS]);
    setCollapsedCards(
      Array.isArray(ownerLayout.quizCollapsedPanels) ? [...ownerLayout.quizCollapsedPanels] : []
    );
  };

  const handleSaveQuizLayoutAsGlobalDefault = async () => {
    if (!isOwnerUnlocked) return;
    sounds.playClick();
    setIsSavingGlobalLayout(true);
    setGlobalLayoutFeedback(null);
    const currentPrefs: OwnerLayoutPrefs = {
      ...(ownerControl.getProfile().layoutPrefs || DEFAULT_LAYOUT_PREFS),
      quizSwapColumns: swapHostColumns,
      quizDefaultSize: windowSize,
      quizDefaultDock: dockMode,
      quizCollapsedPanels: collapsedCards.slice(0, 12),
    };
    const res = await ownerControl.saveAllToServer({ layoutPrefs: currentPrefs });
    setIsSavingGlobalLayout(false);
    if (res.success) {
      sounds.playLineComplete();
      setGlobalLayoutFeedback(qt.globalSavedOk);
    } else {
      setGlobalLayoutFeedback(res.error || qt.globalSavedErr);
    }
    setTimeout(() => setGlobalLayoutFeedback(null), 3500);
  };

  useEffect(() => {
    if (!isOpen) return;

    setEdition(initialEdition);
    setHostDurationSec(initialEdition === 'senior' ? 90 : 60);
    setCategoryFilter('Alle');
    setRandomOrderEnabled(true);
    const initialDrawn = loadDrawnIdsForEdition(initialEdition);
    setDrawnQuestionIds(initialDrawn);
    setUpcomingRandomIdx(pickNextRandomQuestionIdx(initialEdition, 'all', initialDrawn));
    const defaultLimit = initialEdition === 'tigrinya_kids' ? 10 : null;
    setHostQuestionLimit(defaultLimit);
    setRoundAskedIds([]);
    if (initialJoinCode && initialJoinCode.trim()) {
      setJoinCode(initialJoinCode.trim().toUpperCase());
      setJoinError(null);
    }
    const user = authService.getCurrentUser();
    const isOwner = user.role === 'owner' || ownerControl.isUnlocked();
    const isAuthenticatedHost = user.isAuthenticated || isOwner;
    const paid = sessionTimer.hasPaidAccess() || isOwner;
    setHasFullPaid(paid);

    if (initialTab === 'join') {
      setActiveTab('join');
    } else if (quizService.getIsRemoteParticipant()) {
      setActiveTab('team_play');
    } else if (paid && isAuthenticatedHost) {
      const hostName =
        (user.name && user.name !== 'Gjest' ? user.name : '') ||
        remoteBingo.getHostName();
      remoteBingo.activateHostSession(undefined, hostName);
      const editionCount = getQuestionsForEdition(initialEdition).length;
      quizService.startHostSession(
        initialEdition,
        hostName,
        undefined,
        defaultLimit ? Math.min(defaultLimit, editionCount) : undefined
      );
      setActiveTab(initialTab || 'host');
    } else {
      setActiveTab('join');
    }
  }, [isOpen, initialEdition, initialTab, initialJoinCode]);

  useEffect(() => {
    const unsubQuiz = quizService.subscribe(() => {
      const next = quizService.getSnapshot();
      setSnapshot(next);
      setQuizError(quizService.getLastError());
      if (next) {
        setEdition((prevEd) => {
          if (prevEd !== next.edition) {
            setDrawnQuestionIds(loadDrawnIdsForEdition(next.edition));
          }
          return next.edition;
        });
        setEditingTeams(next.teams);
        if (
          next.autoReadMode === 'host_only' ||
          next.autoReadMode === 'all' ||
          next.autoReadMode === 'off'
        ) {
          setLocalAutoReadMode(next.autoReadMode);
        }
      }
    });

    const unsubQuizJoin = quizService.onParticipantJoined((p, total) => {
      sounds.playPop(1.2);
      remoteBingo.recordParticipantJoinedExternal(p.id, p.name, '#06b6d4', `Quiz (${p.teamName || 'Lag'})`);
      setJoinNotice(`👋 ${p.name} (${p.teamName || ''}) ${qtRef.current.joinedBanner} (${total})`);
      setTimeout(() => setJoinNotice(null), 5000);
    });

    const unsubSession = sessionTimer.subscribe(() => {
      setSessionRemaining(sessionTimer.getFormattedRemaining());
      setHasFullPaid(sessionTimer.hasPaidAccess());
    });

    const unsubClip = musicClipPlayer.subscribe(() => {
      setClipPlayer(musicClipPlayer.getState());
    });

    return () => {
      unsubQuiz();
      unsubQuizJoin();
      unsubSession();
      unsubClip();
    };
  }, []);

  // Stop audio clip playback when quiz modal closes
  useEffect(() => {
    if (!isOpen) {
      musicClipPlayer.stop();
    }
  }, [isOpen]);

  // Reset picked option & open-text input when question changes
  useEffect(() => {
    setLocalPickedOption(null);
    setHostLocalChoice(null);
    setOpenTextInput('');
    setSubmittedOpenText(null);
    setOpenTextError(null);
  }, [snapshot?.questionIndex, snapshot?.phase]);

  // 1-second synced countdown tick for 60s limit (quiz + mimelek)
  useEffect(() => {
    if (!isOpen) return;
    const updateTick = () => {
      const rem = quizService.getRemainingSeconds();
      setRemainingSec(rem);
    };
    updateTick();
    const timer = setInterval(updateTick, 250);
    return () => clearInterval(timer);
  }, [isOpen, snapshot?.phase, snapshot?.startedAt, snapshot?.mimeState?.status, snapshot?.mimeState?.startedAt]);

  // Active edition & questions (computed before conditional return so translation/TTS hooks run unconditionally)
  const hookEdition = snapshot?.edition || edition;
  const hookQuestions = getQuestionsForEdition(hookEdition);
  const hookPhase = snapshot?.phase || 'lobby';
  const hookHostQIdx = hookPhase === 'lobby' ? selectedQuestionIdx : (snapshot?.questionIndex ?? selectedQuestionIdx);
  const hookMatchedById =
    hookPhase !== 'lobby' && snapshot?.currentQuestion?.id
      ? hookQuestions.find((q) => q.id === snapshot.currentQuestion!.id)
      : undefined;
  const hookFallbackHostQ = hookMatchedById || hookQuestions[hookHostQIdx] || hookQuestions[0];
  const hookActiveHostQ: QuizQuestion | undefined =
    activePreparedQ && hookFallbackHostQ && activePreparedQ.id === hookFallbackHostQ.id
      ? activePreparedQ
      : hookFallbackHostQ;
  const hookPublicQ = snapshot?.currentQuestion || null;

  const effectiveAutoReadMode: QuizAutoReadMode = snapshot?.autoReadMode || localAutoReadMode;
  effectiveAutoReadModeRef.current = effectiveAutoReadMode;

  useEffect(() => {
    if (!isOpen || hookEdition !== 'tigrinya_kids') return;
    if (!quizService.getIsRemoteParticipant() && activeTab !== 'host') {
      const u = authService.getCurrentUser();
      const canActHost =
        u.role === 'owner' ||
        ownerControl.isUnlocked() ||
        (u.isAuthenticated && hasFullPaid);
      if (canActHost) {
        setActiveTab('host');
      }
    } else if (quizService.getIsRemoteParticipant() && activeTab === 'big_screen') {
      setActiveTab('team_play');
    }
  }, [isOpen, hookEdition, activeTab, hasFullPaid]);

  useEffect(() => {
    if (!isOpen || hookEdition !== 'tigrinya_kids') return;
    const isRemote = quizService.getIsRemoteParticipant() && !ownerControl.isUnlocked();
    if (isRemote && effectiveAutoReadMode !== 'all') return;

    let cancelled = false;
    // Pre-warm crisp Latin option letters A-D only (never flood live TTS queue during an active question!)
    sounds.warmServerTts('ti', 'quiz');
    if (hookPhase === 'question') {
      return () => {
        cancelled = true;
      };
    }

    const warmTargets: Array<QuizQuestion | QuizPublicQuestion> = [];
    if (!isRemote) {
      const nextUpcoming =
        hookPhase === 'lobby' && hookActiveHostQ
          ? hookActiveHostQ
          : randomOrderEnabled && upcomingRandomIdx !== null
            ? hookQuestions[upcomingRandomIdx]
            : hookQuestions[hookHostQIdx + 1];
      if (nextUpcoming) {
        warmTargets.push(nextUpcoming);
      }
    }

    void (async () => {
      for (const target of warmTargets) {
        if (cancelled) return;
        const tiData = await resolveTigrinyaQuizSpeechData(target);
        if (cancelled) return;
        await sounds.warmQuizQuestionAudio({
          question: tiData.question,
          audioPromptText: target.audioPromptText,
          skipQuestionText: Boolean(target.musicSongId),
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    isOpen,
    hookEdition,
    hookPhase,
    effectiveAutoReadMode,
    hookActiveHostQ?.id,
    randomOrderEnabled,
    upcomingRandomIdx,
    hookHostQIdx,
  ]);

  // Translate host active question when language !== 'nb'
  useEffect(() => {
    if (!isOpen || !hookActiveHostQ || lang === 'nb') {
      setTranslatedHostQ(null);
      setIsTranslatingQuiz(false);
      return;
    }
    let cancelled = false;
    setIsTranslatingQuiz(true);
    void translateQuizQuestion(hookActiveHostQ, lang).then((res) => {
      if (!cancelled) {
        setTranslatedHostQ(res);
        setIsTranslatingQuiz(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, lang, hookActiveHostQ?.id, hookActiveHostQ?.options.join('|')]);

  // Translate public question (Big Screen / Team Play) when language !== 'nb'
  useEffect(() => {
    if (!isOpen || !hookPublicQ || lang === 'nb') {
      setTranslatedPublicQ(null);
      return;
    }
    let cancelled = false;
    void translateQuizQuestion(hookPublicQ, lang).then((res) => {
      if (!cancelled) {
        setTranslatedPublicQ(res);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, lang, hookPublicQ?.id, hookPublicQ?.wordplayJoke, hookPublicQ?.options.join('|')]);

  // Translate mime cards when active in Christmas mime mode
  useEffect(() => {
    if (!isOpen || lang === 'nb' || hookEdition !== 'christmas' || hostActivityMode !== 'mime') {
      setTranslatedMimeCard(null);
      setTranslatedMimeCandidates({});
      return;
    }
    let cancelled = false;
    if (selectedMimeCard) {
      void translateMimeCard(selectedMimeCard, lang).then((res) => {
        if (!cancelled) setTranslatedMimeCard(res);
      });
    } else {
      setTranslatedMimeCard(null);
    }
    Promise.all(mimeCandidateCards.map((c) => translateMimeCard(c, lang))).then((list) => {
      if (cancelled) return;
      const map: Record<string, QuizMimeCard> = {};
      for (const item of list) map[item.id] = item;
      setTranslatedMimeCandidates(map);
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, lang, hookEdition, hostActivityMode, selectedMimeCard?.id, mimeCandidateCards.map((c) => c.id).join(',')]);

  effectiveAutoReadModeRef.current = effectiveAutoReadMode;

  useEffect(() => {
    if (effectiveAutoReadMode === 'host_only' || effectiveAutoReadMode === 'all') {
      lastEnabledAutoReadModeRef.current = effectiveAutoReadMode;
    }
  }, [effectiveAutoReadMode]);

  const handleSetAutoReadMode = (mode: QuizAutoReadMode) => {
    if (mode === 'off') {
      sounds.cancelSpeech();
    } else {
      lastEnabledAutoReadModeRef.current = mode;
    }
    setLocalAutoReadMode(mode);
    quizService.setAutoReadMode(mode);
  };

  const handleToggleAutoReadOnOff = () => {
    if (effectiveAutoReadMode === 'off') {
      handleSetAutoReadMode(lastEnabledAutoReadModeRef.current || 'host_only');
    } else {
      handleSetAutoReadMode('off');
    }
  };

  const speakQuizItem = async (
    q: QuizQuestion | QuizPublicQuestion,
    opts?: { optionsOnly?: boolean; speechGuardKey?: string }
  ) => {
    const isTigrinyaQ =
      hookEdition === 'tigrinya_kids' ||
      snapshot?.edition === 'tigrinya_kids' ||
      q.id.startsWith('tk-');

    if (isTigrinyaQ) {
      const tiData = await resolveTigrinyaQuizSpeechData(q);
      if (
        opts?.speechGuardKey &&
        (lastSpokenQuizKeyRef.current !== opts.speechGuardKey ||
          effectiveAutoReadModeRef.current === 'off')
      ) {
        return;
      }
      if (opts?.optionsOnly) {
        sounds.speakQuizOptionsOnly(tiData.options, 'ti', 'ti');
        return;
      }
      sounds.speakQuizQuestionAndOptions({
        question: tiData.question,
        audioPromptText: q.audioPromptText,
        audioPromptLang: q.audioPromptLang || 'ti',
        options: tiData.options,
        readOptionsAloud: q.questionType !== 'open_text' && tiData.options.length > 0,
        optionsAudioLang: 'ti',
        skipQuestionText: Boolean(q.musicSongId),
        forceLang: 'ti',
      });
      return;
    }

    if (
      opts?.speechGuardKey &&
      (lastSpokenQuizKeyRef.current !== opts.speechGuardKey ||
        effectiveAutoReadModeRef.current === 'off')
    ) {
      return;
    }
    if (opts?.optionsOnly) {
      sounds.speakQuizOptionsOnly(q.options, q.optionsAudioLang || 'match');
      return;
    }
    sounds.speakQuizQuestionAndOptions({
      question: q.question,
      audioPromptText: q.audioPromptText,
      audioPromptLang: q.audioPromptLang,
      options: q.options,
      readOptionsAloud: q.readOptionsAloud,
      optionsAudioLang: q.optionsAudioLang,
      skipQuestionText: Boolean(q.musicSongId),
    });
  };

  // Auto-read active quiz question or Tigrinya audio prompt depending on organizer's audience setting
  useEffect(() => {
    if (!isOpen) {
      lastSpokenQuizKeyRef.current = '';
      lastSpokenMetaRef.current = { baseKey: '', startedAt: 0 };
      return;
    }
    if (effectiveAutoReadMode === 'off') {
      lastSpokenQuizKeyRef.current = '';
      lastSpokenMetaRef.current = { baseKey: '', startedAt: 0 };
      sounds.cancelSpeech();
      return;
    }
    if (hostActivityMode !== 'quiz' || hookPhase !== 'question' || !hookPublicQ) {
      return;
    }
    const allowHere =
      activeTab === 'host' ||
      activeTab === 'big_screen' ||
      (activeTab === 'team_play' && effectiveAutoReadMode === 'all');
    if (!allowHere) return;
    if (hookPublicQ.musicSongId) return;

    const isTigrinyaActive =
      hookEdition === 'tigrinya_kids' ||
      snapshot?.edition === 'tigrinya_kids' ||
      hookPublicQ.id.startsWith('tk-');

    const targetQ = isTigrinyaActive
      ? lang === 'ti' && translatedPublicQ && translatedPublicQ.id === hookPublicQ.id
        ? translatedPublicQ
        : hookPublicQ
      : lang === 'nb'
        ? hookPublicQ
        : translatedPublicQ && translatedPublicQ.id === hookPublicQ.id
          ? translatedPublicQ
          : null;
    if (!targetQ || !targetQ.question) return;

    const baseKey = `${isTigrinyaActive ? 'ti' : lang}:${hookPublicQ.id}:${snapshot?.questionIndex ?? 0}:${activeTab}:${effectiveAutoReadMode}`;
    const snapStartedAt = snapshot?.startedAt ?? 0;
    if (
      lastSpokenMetaRef.current.baseKey === baseKey &&
      Math.abs(snapStartedAt - lastSpokenMetaRef.current.startedAt) < 2500
    ) {
      return;
    }
    const key = `${baseKey}:${snapStartedAt}`;
    lastSpokenQuizKeyRef.current = key;
    lastSpokenMetaRef.current = { baseKey, startedAt: snapStartedAt };
    void speakQuizItem(targetQ, { speechGuardKey: key });
  }, [
    isOpen,
    hookEdition,
    snapshot?.edition,
    effectiveAutoReadMode,
    hostActivityMode,
    hookPhase,
    activeTab,
    lang,
    hookPublicQ?.id,
    hookPublicQ?.musicSongId,
    hookPublicQ?.audioPromptText,
    hookPublicQ?.audioPromptLang,
    hookPublicQ?.readOptionsAloud,
    hookPublicQ?.optionsAudioLang,
    hookPublicQ?.options?.join('|'),
    translatedPublicQ?.id,
    translatedPublicQ?.question,
    snapshot?.questionIndex,
    snapshot?.startedAt,
  ]);

  if (!isOpen) return null;

  const currentAuthUser = authService.getCurrentUser();
  const isOwnerUser = currentAuthUser.role === 'owner' || ownerControl.isUnlocked();
  const isRemoteParticipant = quizService.getIsRemoteParticipant() && !isOwnerUser;
  const isHost = !isRemoteParticipant && (isOwnerUser || (currentAuthUser.isAuthenticated && hasFullPaid));
  const activeEdition = snapshot?.edition || edition;
  const questions = getQuestionsForEdition(activeEdition);
  const hostQuestion = questions[selectedQuestionIdx] || questions[0];
  const publicQuestion = snapshot?.currentQuestion;
  const displayPublicQuestion: QuizPublicQuestion | null | undefined =
    lang !== 'nb' && publicQuestion && translatedPublicQ && translatedPublicQ.id === publicQuestion.id
      ? translatedPublicQ
      : publicQuestion;
  const phase = snapshot?.phase || 'lobby';
  const roomCode = isHost || isRemoteParticipant ? quizService.getRoomCode() : '';
  const showCodeOnBigScreen = snapshot?.showCodeOnScreen ?? true;
  const teams = snapshot?.teams || editingTeams || DEFAULT_QUIZ_TEAMS;
  const myTeamId = quizService.getMyTeamId();
  const myTeam = teams.find((t) => t.id === myTeamId) || teams[0];
  const sortedLeaderboard = [...teams].sort(
    (a, b) => (snapshot?.teamScores?.[b.id] || 0) - (snapshot?.teamScores?.[a.id] || 0)
  );

  const handleCopyCode = () => {
    sounds.playClick();
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleCopyJoinLink = () => {
    sounds.playClick();
    const shareUrl = `${window.location.origin}/?spill=quiz&utgave=${encodeURIComponent(activeEdition)}&kode=${encodeURIComponent(roomCode)}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedJoinLink(true);
    setTimeout(() => setCopiedJoinLink(false), 2200);
  };

  const handleCopyTvLink = () => {
    sounds.playClick();
    const tvUrl = `${window.location.origin}/?tv=1&spill=quiz&kode=${encodeURIComponent(roomCode)}`;
    navigator.clipboard?.writeText(tvUrl).catch(() => {});
    setCopiedTvLink(true);
    setTimeout(() => setCopiedTvLink(false), 2400);
  };

  const toggleBigScreenFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsBigScreenFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsBigScreenFullscreen(false);
    }
  };

  const getCategoryDisplayLabel = (cat: 'Alle' | QuizCategory): string => {
    return localizeQuizCategory(cat, activeEdition, lang);
  };

  const drawMimeCandidates = (excludeIds: string[] = usedMimeIds) => {
    let pool = CHRISTMAS_MIME_CARDS.filter((c) => !excludeIds.includes(c.id));
    if (pool.length < 5) {
      pool = [...CHRISTMAS_MIME_CARDS];
      setUsedMimeIds([]);
    }
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setMimeCandidateCards(shuffled.slice(0, 5));
  };

  const handleOpenMimeMode = () => {
    sounds.playClick();
    setHostActivityMode('mime');
    drawMimeCandidates();
    setSelectedMimeCard(null);
    setHideMimeWordOnHost(false);
    quizService.startMimeChoose(activeMimeTeamIdx, mimeRoundNumber);
  };

  const handleSelectMimeCardAndAct = (card: QuizMimeCard) => {
    sounds.playPop(1.1);
    setSelectedMimeCard(card);
    setShowAllMimeCards(false);
  };

  const handleLaunchSelectedMime60s = () => {
    if (!selectedMimeCard) return;
    sounds.playPop(1.15);
    setUsedMimeIds((prev) =>
      prev.includes(selectedMimeCard.id) ? prev : [...prev, selectedMimeCard.id]
    );
    quizService.startMimeActing(
      activeMimeTeamIdx,
      selectedMimeCard.id,
      selectedMimeCard.word,
      selectedMimeCard.category,
      mimeRoundNumber
    );
  };

  const handleJudgeMime = (guessedCorrect: boolean, points: number) => {
    if (guessedCorrect) {
      sounds.playLineComplete();
    } else {
      sounds.playClick();
    }
    quizService.revealMimeResult(guessedCorrect, points, selectedMimeCard?.word);
  };

  const handleNextMimeTeamTurn = () => {
    sounds.playClick();
    const nextIdx = (activeMimeTeamIdx + 1) % teams.length;
    const nextRound = mimeRoundNumber + 1;
    setActiveMimeTeamIdx(nextIdx);
    setMimeRoundNumber(nextRound);
    setSelectedMimeCard(null);
    setHideMimeWordOnHost(false);
    drawMimeCandidates();
    quizService.startMimeChoose(nextIdx, nextRound);
  };

  const effectiveTotalQuestions =
    hostQuestionLimit !== null
      ? Math.min(hostQuestionLimit, questions.length)
      : questions.length;

  const handleEditionSwitch = (nextEd: QuizEdition) => {
    sounds.playClick();
    musicClipPlayer.stop();
    const nextLimit = nextEd === 'tigrinya_kids' ? 10 : null;
    const nextPoolCount = getQuestionsForEdition(nextEd).length;
    setEdition(nextEd);
    setSelectedQuestionIdx(0);
    setActivePreparedQ(null);
    setCategoryFilter('Alle');
    setHostDurationSec(nextEd === 'senior' ? 90 : 60);
    const nextDrawn = loadDrawnIdsForEdition(nextEd);
    setDrawnQuestionIds(nextDrawn);
    setUpcomingRandomIdx(pickNextRandomQuestionIdx(nextEd, 'all', nextDrawn));
    setHostQuestionLimit(nextLimit);
    setRoundAskedIds([]);
    setRandomOrderEnabled(true);
    setHostActivityMode('quiz');
    if (nextEd === 'tigrinya_kids' && isHost) {
      setActiveTab('host');
    }
    quizService.switchEdition(
      nextEd,
      nextLimit !== null ? Math.min(nextLimit, nextPoolCount) : nextPoolCount
    );
  };

  const handleStartQuestion = (idx: number, edOverride?: QuizEdition) => {
    sounds.playPop(1.1);
    setHostActivityMode('quiz');
    const targetEd = edOverride || activeEdition;
    const editionQuestions = getQuestionsForEdition(targetEd);
    const rawQ = editionQuestions[idx] || editionQuestions[0];
    const prepared = randomOrderEnabled ? shuffleQuestionOptions(rawQ) : rawQ;
    const nextRoundAsked = roundAskedIds.includes(rawQ.id)
      ? roundAskedIds
      : [...roundAskedIds, rawQ.id];
    const resolvedTotal =
      targetEd === activeEdition && hostQuestionLimit !== null
        ? Math.min(hostQuestionLimit, editionQuestions.length)
        : editionQuestions.length;
    const displayRoundIdx =
      randomOrderEnabled || hostQuestionLimit !== null
        ? Math.max(0, nextRoundAsked.length - 1)
        : idx;

    setSelectedQuestionIdx(idx);
    setActivePreparedQ(prepared);
    setRoundAskedIds(nextRoundAsked);
    setDrawnQuestionIds((prev) => {
      const next = prev.includes(rawQ.id) ? prev : [...prev, rawQ.id];
      saveDrawnIdsForEdition(targetEd, next);
      return next;
    });
    if (prepared.musicSongId) {
      const linkedSong = MUSIC_BINGO_SONGS.find((s) => s.id === prepared.musicSongId);
      if (linkedSong) {
        void musicClipPlayer.playSongClip(linkedSong, quizClipDurationSec);
      } else {
        musicClipPlayer.stop();
      }
    } else {
      musicClipPlayer.stop();
    }
    quizService.startQuestion(displayRoundIdx, prepared, hostDurationSec, resolvedTotal);
  };

  const handleReveal = () => {
    sounds.playLineComplete();
    const matchedById = snapshot?.currentQuestion?.id
      ? questions.find((q) => q.id === snapshot.currentQuestion!.id)
      : undefined;
    const preparedMatches =
      activePreparedQ && (!matchedById || activePreparedQ.id === matchedById.id)
        ? activePreparedQ
        : null;
    const activeQ =
      preparedMatches || matchedById || questions[selectedQuestionIdx] || hostQuestion;
    quizService.revealAnswer(activeQ);
  };

  const handleRandomQuestion = (filterMode: 'all' | 'open_text' | 'multiple_choice' | 'music' | boolean = 'all') => {
    const resolvedFilter: 'all' | 'open_text' | 'multiple_choice' | 'music' =
      filterMode === true ? 'open_text' : filterMode === false ? 'all' : filterMode;
    const currentId = snapshot?.currentQuestion?.id || questions[selectedQuestionIdx]?.id;
    // Hent strengt kun fra valgt quiz-utgave (aldri blandet mellom forskjellige quizer)
    const editionQuestions = getQuestionsForEdition(activeEdition);
    const matchingEntries = editionQuestions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => {
        if (resolvedFilter === 'open_text') return q.questionType === 'open_text';
        if (resolvedFilter === 'multiple_choice') return (q.questionType || 'multiple_choice') === 'multiple_choice';
        if (resolvedFilter === 'music') return Boolean(q.musicSongId);
        return true;
      });
    if (matchingEntries.length === 0) return;

    let unused = matchingEntries.filter(
      ({ q }) => !drawnQuestionIds.includes(q.id) && q.id !== currentId
    );
    if (unused.length === 0) {
      // Bunken for dette filteret i denne quizen er brukt opp -> stokk kun denne quizen på nytt
      const matchingIds = new Set(matchingEntries.map(({ q }) => q.id));
      const cleared = drawnQuestionIds.filter((id) => !matchingIds.has(id));
      setDrawnQuestionIds(cleared);
      saveDrawnIdsForEdition(activeEdition, cleared);
      unused = matchingEntries.filter(({ q }) => q.id !== currentId);
      if (unused.length === 0) unused = matchingEntries;
    }

    const prePicked =
      resolvedFilter === 'all' &&
      upcomingRandomIdx !== null &&
      editionQuestions[upcomingRandomIdx] &&
      editionQuestions[upcomingRandomIdx].id !== currentId &&
      !drawnQuestionIds.includes(editionQuestions[upcomingRandomIdx].id)
        ? { q: editionQuestions[upcomingRandomIdx], idx: upcomingRandomIdx }
        : null;

    const picked = prePicked || shuffleQuizItems(unused)[0];
    const nextExclude = [...drawnQuestionIds, picked.q.id];
    setUpcomingRandomIdx(pickNextRandomQuestionIdx(activeEdition, 'all', nextExclude));
    handleStartQuestion(picked.idx, activeEdition);
  };

  const handleNextQuestion = () => {
    if (hostQuestionLimit !== null && roundAskedIds.length >= effectiveTotalQuestions) {
      musicClipPlayer.stop();
      sounds.playBingoWin();
      quizService.finishGame();
      return;
    }
    if (randomOrderEnabled) {
      handleRandomQuestion('all');
      return;
    }
    const currentIdx = selectedQuestionIdx;
    if (currentIdx + 1 < questions.length) {
      handleStartQuestion(currentIdx + 1);
    } else {
      musicClipPlayer.stop();
      sounds.playBingoWin();
      quizService.finishGame();
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isJoining) return;
    setJoinError(null);
    setIsJoining(true);
    const chosenDefault = DEFAULT_QUIZ_TEAMS.find((t) => t.id === joinTeamId) || DEFAULT_QUIZ_TEAMS[0];
    const palette: QuizTeamColor[] = ['red', 'blue', 'emerald', 'amber'];
    const trimmedCustom = customTeamName.trim();
    let resolvedTeamId = chosenDefault.id;
    let resolvedTeamName = trimmedCustom || chosenDefault.name;
    let resolvedColor: QuizTeamColor = chosenDefault.color;

    if (selectedTableNumber !== null) {
      resolvedTeamId = `bord-${selectedTableNumber}`;
      resolvedTeamName = trimmedCustom || `Bord ${selectedTableNumber}`;
      resolvedColor = palette[(selectedTableNumber - 1) % palette.length];
    } else if (trimmedCustom && trimmedCustom.toLowerCase() !== chosenDefault.name.toLowerCase()) {
      const slug = trimmedCustom
        .toLowerCase()
        .replace(/[^a-z0-9æøå]+/gi, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 28);
      if (slug) {
        resolvedTeamId = `team-${slug}`;
      }
    }

    const res = await quizService.validateAndJoinQuizWithCode(
      joinCode,
      joinName,
      resolvedTeamId,
      resolvedTeamName,
      resolvedColor
    );
    setIsJoining(false);
    if (!res.success) {
      setJoinError(res.error || 'Kunne ikke koble til quizen.');
      sounds.playClick();
      return;
    }
    sounds.playBingoWin();
    setActiveTab('team_play');
  };

  const handleTeamAnswer = (optionIdx: number) => {
    if (phase !== 'question' || remainingSec <= 0) return;
    sounds.playPop(1.05);
    setLocalPickedOption(optionIdx);
    setHostLocalChoice(optionIdx);
    quizService.submitTeamAnswer(myTeam.id, optionIdx);
  };

  const handleTeamOpenTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'question' || remainingSec <= 0) return;
    setOpenTextError(null);
    const res = quizService.submitOpenTextAnswer(myTeam.id, openTextInput);
    if (!res.success) {
      setOpenTextError(res.error || 'Kunne ikke sende svaret.');
      sounds.playClick();
      return;
    }
    sounds.playPop(1.1);
    setSubmittedOpenText(res.cleanText || openTextInput.trim());
  };

  const handleHostRequirePaid = () => {
    sounds.playClick();
    const user = authService.getCurrentUser();
    if (!user.isAuthenticated && onOpenAuth) {
      onClose();
      onOpenAuth();
      return;
    }
    if (onOpenVippsModal) {
      onClose();
      onOpenVippsModal();
    }
  };

  const handleTeamRename = (teamId: string, newName: string) => {
    const updated = editingTeams.map((t) => (t.id === teamId ? { ...t, name: newName } : t));
    setEditingTeams(updated);
    quizService.updateTeams(updated);
  };

  const handlePresetTables = (count: number) => {
    sounds.playClick();
    if (count <= 4) {
      const base = DEFAULT_QUIZ_TEAMS.map((t) => ({ ...t }));
      setEditingTeams(base);
      quizService.updateTeams(base);
      return;
    }
    const palette: QuizTeamColor[] = ['red', 'blue', 'emerald', 'amber'];
    const generated: QuizTeamDef[] = Array.from({ length: count }, (_, idx) => ({
      id: `bord-${idx + 1}`,
      name: `Bord ${idx + 1}`,
      color: palette[idx % palette.length],
    }));
    setEditingTeams(generated);
    quizService.updateTeams(generated);
  };

  const handleAddSingleTable = () => {
    sounds.playClick();
    const palette: QuizTeamColor[] = ['red', 'blue', 'emerald', 'amber'];
    const nextNum = editingTeams.length + 1;
    const nextTeam: QuizTeamDef = {
      id: `bord-${nextNum}`,
      name: `Bord ${nextNum}`,
      color: palette[(nextNum - 1) % palette.length],
    };
    const updated = [...editingTeams, nextTeam];
    setEditingTeams(updated);
    quizService.updateTeams(updated);
  };

  const effectiveDurationSec = snapshot?.durationSec || hostDurationSec || 60;
  const timeProgressPct = Math.max(0, Math.min(100, (remainingSec / effectiveDurationSec) * 100));

  const editionShortTitle =
    activeEdition === 'adult'
      ? qt.shortAdult
      : activeEdition === 'family'
        ? qt.shortFamily
        : activeEdition === 'senior'
          ? qt.shortSenior
          : activeEdition === 'tigrinya_kids'
            ? qt.shortTigrinyaKids
            : qt.shortChristmas;

  const editionIcon =
    activeEdition === 'adult'
      ? '🎭'
      : activeEdition === 'family'
        ? '🎈'
        : activeEdition === 'senior'
          ? '👵'
          : activeEdition === 'tigrinya_kids'
            ? '🇪🇷'
            : '🎄';

  const isTigrinyaCompactUi = activeEdition === 'tigrinya_kids';

  if (isMinimized && !isTigrinyaCompactUi) {
    const minAnchorClass =
      dragPos !== null
        ? ''
        : dockMode === 'left' || dockMode === 'top_left'
          ? 'fixed bottom-3 left-3'
          : 'fixed bottom-3 right-3';

    return (
      <div className="fixed inset-0 z-50 pointer-events-none" dir={currentInfo.dir}>
        <div
          ref={modalCardRef}
          onPointerDown={handleHeaderDragStart}
          style={
            dragPos !== null
              ? { position: 'fixed', left: dragPos.x, top: dragPos.y, touchAction: 'none' }
              : { touchAction: 'none' }
          }
          className={`${minAnchorClass} pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#191223]/95 border-2 border-amber-400/70 shadow-2xl text-slate-100 cursor-grab active:cursor-grabbing max-w-[95vw]`}
        >
          <span className="text-amber-300/80 font-mono text-sm select-none" title={qt.dragMoveHint}>
            ⠿
          </span>
          <span className="text-lg shrink-0">{editionIcon}</span>
          <div className="min-w-0">
            <div className="font-heading font-black text-xs text-white truncate">
              {editionShortTitle}
            </div>
            <div className="text-[10px] text-amber-200/90 font-mono flex items-center gap-1.5">
              {roomCode && <span>{qt.codeLabel} {hideSecretsOnHostDesktop && isHost ? '••••' : roomCode}</span>}
              {(phase === 'question' || (snapshot?.mimeState?.active && snapshot.mimeState.status === 'acting')) && (
                <span className={remainingSec <= 10 ? 'text-rose-300 font-black' : 'text-emerald-300 font-black'}>
                  · ⏱️ {remainingSec}s
                </span>
              )}
              {hasFullPaid && !isRemoteParticipant && (
                <span className="text-emerald-300 hidden sm:inline">· {sessionRemaining}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0 ml-1">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setIsMinimized(false);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11px] cursor-pointer"
              title={qt.expand}
            >
              ⤢ {qt.expand}
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onClose();
              }}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 font-bold text-xs flex items-center justify-center cursor-pointer"
              title={qt.close}
            >
              ✕
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isFloatingMode =
    !isTigrinyaCompactUi && (windowSize === 'compact' || dockMode !== 'center' || dragPos !== null);

  const backdropPositionClass = isTigrinyaCompactUi
    ? 'flex items-center justify-center p-1.5 sm:p-3 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn'
    : dragPos !== null
      ? 'pointer-events-none'
      : isFloatingMode
        ? dockMode === 'left'
          ? 'pointer-events-none flex items-stretch justify-start p-2 sm:p-3'
          : dockMode === 'right'
            ? 'pointer-events-none flex items-stretch justify-end p-2 sm:p-3'
            : dockMode === 'top_left'
              ? 'pointer-events-none flex items-start justify-start p-2 sm:p-3'
              : dockMode === 'top_right'
                ? 'pointer-events-none flex items-start justify-end p-2 sm:p-3'
                : 'pointer-events-none flex items-center justify-center p-2 sm:p-3'
        : windowSize === 'expanded'
          ? 'flex items-center justify-center p-1 sm:p-2 bg-black/90 backdrop-blur-md overflow-hidden'
          : 'flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md overflow-y-auto animate-fadeIn';

  const cardSizeClass = isTigrinyaCompactUi
    ? 'w-full max-w-3xl xl:max-w-4xl my-auto max-h-[95dvh]'
    : windowSize === 'expanded'
      ? 'w-full h-[97dvh] max-w-[99vw]'
      : windowSize === 'compact'
        ? 'w-[calc(100vw-0.75rem)] sm:w-[440px] md:w-[500px] max-h-[94dvh]'
        : isFloatingMode
          ? 'w-[calc(100vw-0.75rem)] max-w-3xl max-h-[94dvh]'
          : 'w-[calc(100vw-0.75rem)] sm:w-full max-w-7xl my-auto max-h-[96dvh]';

  return (
    <div className={`fixed inset-0 z-50 ${backdropPositionClass}`} dir={currentInfo.dir}>
      <div
        ref={modalCardRef}
        style={
          !isTigrinyaCompactUi && dragPos !== null
            ? { position: 'fixed', left: dragPos.x, top: dragPos.y, margin: 0 }
            : undefined
        }
        className={`relative pointer-events-auto ${cardSizeClass} bg-gradient-to-b from-[#17121e] via-[#100c16] to-[#08060c] border-2 ${
          isFloatingMode ? 'border-amber-400/70' : 'border-amber-400/40'
        } rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col text-slate-100`}
      >

        {/* Clean Top Header (Draggable when not expanded or compact Tigrinya view) */}
        <div
          onPointerDown={!isTigrinyaCompactUi ? handleHeaderDragStart : undefined}
          style={{ touchAction: isTigrinyaCompactUi || windowSize === 'expanded' ? 'auto' : 'none' }}
          className={`px-3 sm:px-4 ${isTigrinyaCompactUi ? 'py-2' : 'sm:px-5 py-3'} bg-[#1b1424] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 ${
            !isTigrinyaCompactUi && windowSize !== 'expanded' ? 'cursor-grab active:cursor-grabbing' : ''
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {!isTigrinyaCompactUi && windowSize !== 'expanded' && (
              <span
                className="text-amber-300/75 hover:text-amber-200 font-mono text-base select-none shrink-0"
                title={qt.dragMoveHint}
              >
                ⠿
              </span>
            )}
            <div
              className={`${isTigrinyaCompactUi ? 'w-8 h-8 text-base' : 'w-9 h-9 sm:w-10 sm:h-10 text-lg sm:text-xl'} rounded-xl flex items-center justify-center font-black shrink-0 ${
                activeEdition === 'christmas'
                  ? 'bg-rose-500 text-white'
                  : activeEdition === 'tigrinya_kids'
                    ? 'bg-cyan-400 text-slate-950'
                    : 'bg-amber-400 text-slate-950'
              }`}
            >
              {editionIcon}
            </div>
            <div className="min-w-0">
              <h2 className="font-heading font-black text-sm sm:text-base text-white leading-tight truncate">
                {windowSize === 'compact' && !isTigrinyaCompactUi
                  ? editionShortTitle
                  : activeEdition === 'adult'
                    ? qt.titleAdult
                    : activeEdition === 'family'
                      ? qt.titleFamily
                      : activeEdition === 'senior'
                        ? qt.titleSenior
                        : activeEdition === 'tigrinya_kids'
                          ? qt.titleTigrinyaKids
                          : qt.titleChristmas}
              </h2>
              <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5 flex-wrap">
                {(isHost && hasFullPaid && roomCode) || (isRemoteParticipant && snapshot?.roomCode) ? (
                  <>
                    <span>
                      {qt.codeLabel}{' '}
                      <strong className="font-mono text-amber-300">
                        {hideSecretsOnHostDesktop && isHost ? '••••' : roomCode}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                  </>
                ) : (
                  <>
                    <span>{qt.guestOrHostNote}</span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span>{qt.maxSecPrefix} {effectiveDurationSec}s</span>
                {hasFullPaid && !isRemoteParticipant && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-300 font-mono tabular-nums">
                      {sessionRemaining}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Language menu directly in Quiz header */}
            <LanguageSelector variant="compact" />

            {/* Flytt & Størrelse kontroller — skjules i Tigrinja Quiz for ren, auto-tilpasset visning */}
            {!isTigrinyaCompactUi && (
              <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-black/50 border border-white/15">
                <button
                  type="button"
                  onClick={() => handleSelectDock('left')}
                  className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                    dockMode === 'left' && dragPos === null
                      ? 'bg-amber-400 text-slate-950 font-black'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                  title={qt.dockLeft}
                >
                  ⬅️
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectDock('center')}
                  className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                    dockMode === 'center' && dragPos === null
                      ? 'bg-amber-400 text-slate-950 font-black'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                  title={qt.dockCenter}
                >
                  ⏺️
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectDock('right')}
                  className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                    dockMode === 'right' && dragPos === null
                      ? 'bg-amber-400 text-slate-950 font-black'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                  title={qt.dockRight}
                >
                  ➡️
                </button>
                <span className="w-px h-4 bg-white/15 mx-0.5" />
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setIsMinimized(true);
                  }}
                  className="px-2 py-1 rounded text-[11px] font-bold text-slate-300 hover:bg-white/10 cursor-pointer"
                  title={qt.minimize}
                >
                  ➖
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectWindowSize('compact')}
                  className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                    windowSize === 'compact'
                      ? 'bg-emerald-400 text-slate-950 font-black'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                  title={qt.compact}
                >
                  📦 {qt.compact}
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectWindowSize('standard')}
                  className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                    windowSize === 'standard'
                      ? 'bg-emerald-400 text-slate-950 font-black'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                  title={qt.standardWin}
                >
                  🪟
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectWindowSize('expanded')}
                  className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                    windowSize === 'expanded'
                      ? 'bg-emerald-400 text-slate-950 font-black'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                  title={qt.expand}
                >
                  ⛶ {qt.expand}
                </button>
              </div>
            )}

            {/* Switch back to Bingo seamlessly using same paid session */}
            {!isTigrinyaCompactUi && isHost && onSwitchToBigScreenBingo && windowSize !== 'compact' && (
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  onClose();
                  onSwitchToBigScreenBingo();
                }}
                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-amber-200 cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                {qt.bingoBtn}
              </button>
            )}
            {!isTigrinyaCompactUi && isHost && onSwitchToRemoteBingo && windowSize !== 'compact' && (
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  onClose();
                  onSwitchToRemoteBingo();
                }}
                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-cyan-200 cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                {qt.remoteBingoBtn}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onClose();
              }}
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 text-slate-300 hover:text-white flex items-center justify-center font-bold cursor-pointer transition-colors"
              title={qt.close}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Navigation Segmented Tabs & Editions — auto-tilpasset Tigrinja-visning fjerner unødige skjermvalg */}
        {(!isTigrinyaCompactUi || isHost) && (
        <div className={`px-3 sm:px-5 ${isTigrinyaCompactUi ? 'py-1.5' : 'py-2 sm:py-2.5'} bg-black/40 border-b border-white/10 flex flex-wrap items-center justify-between gap-2`}>
          {!isTigrinyaCompactUi && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {isHost ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setActiveTab('host');
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'host'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {qt.tabHost}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setActiveTab('big_screen');
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'big_screen'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {qt.tabBigScreen}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setActiveTab('team_play');
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'team_play'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {qt.tabTeamPlay}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setActiveTab('join');
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'join'
                      ? 'bg-cyan-400 text-slate-950'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {qt.tabJoin}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setActiveTab('join');
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'join'
                      ? 'bg-cyan-400 text-slate-950'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {qt.tabJoinGuest}
                </button>
                {isRemoteParticipant && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setActiveTab('team_play');
                      }}
                      className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                        activeTab === 'team_play'
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {qt.tabYourTeamPrefix} ({localizeQuizTeamName(myTeam, lang)})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setActiveTab('big_screen');
                      }}
                      className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                        activeTab === 'big_screen'
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {qt.tabWatchBigScreen}
                    </button>
                  </>
                )}
              </>
            )}
          </div>
          )}

          {/* Edition Toggle for Host */}
          {isHost && (
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-black/50 border border-white/10">
              <button
                type="button"
                onClick={() => handleEditionSwitch('adult')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  activeEdition === 'adult'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {qt.edAdult}
              </button>
              <button
                type="button"
                onClick={() => handleEditionSwitch('family')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  activeEdition === 'family'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {qt.edFamily}
              </button>
              <button
                type="button"
                onClick={() => handleEditionSwitch('christmas')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  activeEdition === 'christmas'
                    ? 'bg-rose-500 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {qt.edChristmas}
              </button>
              <button
                type="button"
                onClick={() => handleEditionSwitch('senior')}
                className={`px-3 py-1.5 rounded-md text-xs font-black cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  activeEdition === 'senior'
                    ? 'bg-gradient-to-r from-amber-300 to-emerald-400 text-slate-950'
                    : 'text-amber-200 hover:text-white'
                }`}
              >
                {qt.edSenior}
              </button>
              <button
                type="button"
                onClick={() => handleEditionSwitch('tigrinya_kids')}
                className={`px-3 py-1.5 rounded-md text-xs font-black cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  activeEdition === 'tigrinya_kids'
                    ? 'bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950'
                    : 'text-cyan-200 hover:text-white'
                }`}
              >
                {qt.edTigrinyaKids}
              </button>
            </div>
          )}
        </div>
        )}

        {/* Modal Body */}
        <div className={`${isTigrinyaCompactUi ? 'p-2.5 sm:p-4 space-y-3' : 'p-3 sm:p-5 lg:p-6 space-y-4 sm:space-y-5'} overflow-y-auto overflow-x-hidden flex-1 text-left`}>
          {joinNotice && isHost && (
            <div className="p-3 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 text-emerald-100 text-xs sm:text-sm font-black flex items-center justify-between gap-2 shadow-lg animate-fadeIn">
              <span>{joinNotice}</span>
              <button
                type="button"
                onClick={() => setJoinNotice(null)}
                className="text-emerald-200 hover:text-white px-2 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* ===================================================== */}
          {/* VIEW 1: HOST CONTROL & ANSWER KEY (ARRANGØR & FASIT)  */}
          {/* ===================================================== */}
          {activeTab === 'host' && isHost && (() => {
            const CARD_META: Record<string, { label: string }> = {
              code_bar: { label: qt.cardCodeBar },
              activity_bar: { label: qt.cardActivityBar },
              question_card: {
                label:
                  activeEdition === 'christmas' && hostActivityMode === 'mime'
                    ? qt.cardMime
                    : qt.cardQuestion,
              },
              leaderboard: { label: qt.cardLeaderboard },
              teams: { label: `${qt.cardTeams} (${teams.length})` },
              tips: { label: qt.cardTips },
            };

            const renderWrappedCard = (cardId: string, colIdx: number, colLen: number, body: React.ReactNode) => {
              const isCollapsed = collapsedCards.includes(cardId);
              const meta = CARD_META[cardId] || { label: cardId };
              return (
                <div key={cardId} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1 rounded-xl bg-white/[0.04] border border-white/10 text-[11px]">
                    <button
                      type="button"
                      onClick={() => toggleCardCollapse(cardId)}
                      className="flex items-center gap-1.5 font-bold text-amber-200/90 hover:text-white cursor-pointer truncate"
                      title={isCollapsed ? qt.expandBtn : qt.compressBtn}
                    >
                      <span>{isCollapsed ? '▸' : '▾'}</span>
                      <span className="truncate">{meta.label}</span>
                      {isCollapsed && (
                        <span className="text-[10px] text-slate-400 font-normal">{qt.collapsedTag}</span>
                      )}
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      {showLayoutToolbar && (
                        <>
                          <button
                            type="button"
                            disabled={colIdx === 0}
                            onClick={() => moveHostCard(cardId, 'up')}
                            className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold disabled:opacity-30 cursor-pointer"
                          >
                            ▲
                          </button>
                          <button
                            type="button"
                            disabled={colIdx === colLen - 1}
                            onClick={() => moveHostCard(cardId, 'down')}
                            className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold disabled:opacity-30 cursor-pointer"
                          >
                            ▼
                          </button>
                          <button
                            type="button"
                            onClick={() => moveHostCard(cardId, 'swap')}
                            className="px-1.5 py-0.5 rounded bg-amber-400/20 hover:bg-amber-400/35 text-amber-200 text-[10px] font-bold cursor-pointer"
                            title={qt.swapColsBtn}
                          >
                            ⇄
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleCardCollapse(cardId)}
                        className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-200 text-[10px] font-bold cursor-pointer"
                      >
                        {isCollapsed ? qt.expandBtn : qt.compressBtn}
                      </button>
                    </div>
                  </div>
                  {!isCollapsed && body}
                </div>
              );
            };

            const renderCodeBarCard = () => (
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-slate-300">
                        {qt.codeHostHint}
                      </div>
                      <div className="font-mono font-black text-2xl sm:text-3xl text-amber-300 tracking-widest mt-0.5">
                        {hideSecretsOnHostDesktop ? '••••' : roomCode}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs cursor-pointer transition-colors"
                      >
                        {copiedCode ? qt.copiedBtn : qt.copyCodeBtn}
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyJoinLink}
                        className="px-3.5 py-2 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-100 font-bold text-xs cursor-pointer transition-colors"
                      >
                        {copiedJoinLink ? qt.linkCopiedBtn : qt.copyJoinLinkBtn}
                      </button>
                      {!isTigrinyaCompactUi && (
                        <>
                          <button
                            type="button"
                            onClick={handleCopyTvLink}
                            className="px-3.5 py-2 rounded-xl bg-purple-500/25 hover:bg-purple-500/35 border border-purple-400/50 text-purple-100 font-bold text-xs cursor-pointer transition-colors"
                          >
                            {copiedTvLink ? qt.tvLinkCopiedBtn : qt.copyTvLinkBtn}
                          </button>
                          {onOpenTvMode && roomCode && (
                            <button
                              type="button"
                              onClick={() => {
                                sounds.playClick();
                                onClose();
                                onOpenTvMode('quiz', roomCode);
                              }}
                              className="px-3.5 py-2 rounded-xl bg-cyan-500/25 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-100 font-bold text-xs cursor-pointer transition-colors"
                            >
                              {qt.tvModeHereBtn}
                            </button>
                          )}
                        </>
                      )}
                      {hostActivityMode === 'quiz' && (
                        <button
                          type="button"
                          onClick={() => setShowQuestionList(!showQuestionList)}
                          className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white cursor-pointer transition-colors"
                        >
                          {showQuestionList ? qt.hideQuestionListBtn : `${qt.allQuestionsBtn} (${questions.length})`}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Presenter Privacy Controls */}
                  <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        quizService.toggleCodeOnScreen(!showCodeOnBigScreen);
                      }}
                      className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer border transition-colors ${
                        showCodeOnBigScreen
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                          : 'bg-black/50 border-white/20 text-slate-200 hover:border-amber-400'
                      }`}
                    >
                      {showCodeOnBigScreen ? qt.codeOpenBtn : qt.codeHiddenBtn}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setHideSecretsOnHostDesktop((v) => !v);
                      }}
                      className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer border transition-colors ${
                        hideSecretsOnHostDesktop
                          ? 'bg-amber-400 text-slate-950 border-amber-300 font-black'
                          : 'bg-black/50 border-white/20 text-slate-200 hover:border-amber-400'
                      }`}
                    >
                      {hideSecretsOnHostDesktop ? qt.maskOnBtn : qt.maskOffBtn}
                    </button>
                  </div>
                </div>
            );

            const renderActivityBarCard = () => (
                <div className={`${isTigrinyaCompactUi ? 'p-2 rounded-xl' : 'p-3 rounded-2xl'} bg-gradient-to-r from-[#23121b] via-[#171222] to-[#111c19] border border-amber-400/30 flex flex-wrap items-center justify-between gap-2`}>
                  {!isTigrinyaCompactUi ? (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setHostActivityMode('quiz');
                        quizService.stopMimeMode();
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer transition-all ${
                        hostActivityMode === 'quiz'
                          ? 'bg-amber-400 text-slate-950 shadow'
                          : 'bg-white/10 text-slate-200 hover:bg-white/15'
                      }`}
                    >
                      {qt.modeQuestionQuiz} ({questions.length})
                    </button>
                    {activeEdition === 'christmas' && (
                      <button
                        type="button"
                        onClick={handleOpenMimeMode}
                        className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer transition-all ${
                          hostActivityMode === 'mime'
                            ? 'bg-rose-500 text-white shadow ring-2 ring-rose-300/60'
                            : 'bg-rose-500/20 border border-rose-400/50 text-rose-200 hover:bg-rose-500/30'
                        }`}
                      >
                        {qt.modeMimeBtn} ({CHRISTMAS_MIME_CARDS.length})
                      </button>
                    )}
                  </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowQuestionList(!showQuestionList)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-white cursor-pointer transition-colors"
                    >
                      {showQuestionList ? qt.hideQuestionListBtn : `${qt.allQuestionsBtn} (${questions.length})`}
                    </button>
                  )}

                  {hostActivityMode === 'quiz' && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <div className="flex items-center gap-1 bg-black/40 p-1 rounded-lg border border-white/10">
                        <span className="text-[10px] font-bold text-slate-300 px-1">{qt.timeLabel}</span>
                        {[
                          { sec: 60, label: '60s' },
                          { sec: 90, label: '90s' },
                          { sec: 120, label: '120s' },
                        ].map((opt) => (
                          <button
                            key={opt.sec}
                            type="button"
                            onClick={() => {
                              sounds.playClick();
                              setHostDurationSec(opt.sec);
                            }}
                            className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
                              hostDurationSec === opt.sec
                                ? 'bg-amber-400 text-slate-950 font-black'
                                : 'text-slate-300 hover:bg-white/10'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-1 bg-black/40 p-1 rounded-lg border border-white/10">
                        <span className="text-[10px] font-bold text-slate-300 px-1">{qt.roundCountLabel}</span>
                        {[5, 10, 15, 20, 30, null].map((limitVal) => {
                          const isSelected = hostQuestionLimit === limitVal;
                          const label =
                            limitVal === null ? `${qt.allQuestionsShort} (${questions.length})` : String(limitVal);
                          return (
                            <button
                              key={limitVal === null ? 'all' : limitVal}
                              type="button"
                              onClick={() => {
                                sounds.playClick();
                                setHostQuestionLimit(limitVal);
                                if (phase === 'lobby') {
                                  const nextTotal =
                                    limitVal !== null
                                      ? Math.min(limitVal, questions.length)
                                      : questions.length;
                                  quizService.switchEdition(activeEdition, nextTotal);
                                }
                              }}
                              className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
                                isSelected
                                  ? 'bg-cyan-400 text-slate-950 font-black'
                                  : 'text-slate-300 hover:bg-white/10'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                      {activeEdition === 'senior' && (
                        <div className="flex items-center gap-1 bg-amber-950/50 p-1 rounded-lg border border-amber-400/30">
                          <span className="text-[10px] font-bold text-amber-200 px-1">{qt.clipLabel}</span>
                          {[20, 30, 60, 90].map((sec) => (
                            <button
                              key={sec}
                              type="button"
                              onClick={() => {
                                sounds.playClick();
                                setQuizClipDurationSec(sec);
                              }}
                              className={`px-2 py-1 rounded text-[11px] font-black cursor-pointer ${
                                quizClipDurationSec === sec
                                  ? 'bg-amber-400 text-slate-950'
                                  : 'text-amber-200 hover:bg-white/10'
                              }`}
                            >
                              {sec}s
                            </button>
                          ))}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-1 bg-black/40 p-1 rounded-lg border border-white/10">
                        <span className="text-[10px] font-bold text-slate-300 px-1">{qt.autoReadAudienceLabel}</span>
                        {([
                          { mode: 'host_only' as const, label: qt.autoReadHostOnlyBtn },
                          { mode: 'all' as const, label: qt.autoReadAllBtn },
                          { mode: 'off' as const, label: qt.autoReadOffBtn },
                        ]).map((item) => {
                          const isSelected = effectiveAutoReadMode === item.mode;
                          return (
                            <button
                              key={item.mode}
                              type="button"
                              onClick={() => {
                                sounds.playClick();
                                handleSetAutoReadMode(item.mode);
                              }}
                              className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                                isSelected
                                  ? item.mode === 'off'
                                    ? 'bg-rose-500/80 text-white font-black'
                                    : 'bg-cyan-400 text-slate-950 font-black'
                                  : 'text-slate-300 hover:bg-white/10'
                              }`}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sounds.playClick();
                          setRandomOrderEnabled((v) => !v);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border transition-colors ${
                          randomOrderEnabled
                            ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                            : 'bg-white/5 border-white/15 text-slate-300'
                        }`}
                      >
                        {randomOrderEnabled
                          ? `${qt.randomOnPrefix} (${Math.max(0, questions.length - drawnQuestionIds.length)}/${questions.length})`
                          : qt.fixedOrderBtn}
                      </button>
                      {drawnQuestionIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            setDrawnQuestionIds([]);
                            saveDrawnIdsForEdition(activeEdition, []);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-bold text-amber-200 cursor-pointer"
                        >
                          {qt.shuffleUsedBtn} ({drawnQuestionIds.length})
                        </button>
                      )}
                    </div>
                  )}
                </div>
            );

            const renderQuestionCard = () => (
              <div className="space-y-4">
                {activeEdition === 'christmas' && hostActivityMode === 'mime' && (() => {
                  const mimeState = snapshot?.mimeState;
                  const currentTurnTeam = teams[activeMimeTeamIdx] || teams[0];
                  const nextTurnTeam = teams[(activeMimeTeamIdx + 1) % teams.length] || teams[0];
                  const curTeamStyle = TEAM_STYLE[currentTurnTeam.color] || TEAM_STYLE.red;
                  const mimeFiltered = CHRISTMAS_MIME_CARDS.filter((c) => {
                    if (!mimeSearch.trim()) return true;
                    const q = mimeSearch.trim().toLowerCase();
                    return c.word.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
                  });

                  const displayMimeCard =
                    selectedMimeCard && lang !== 'nb' && translatedMimeCard?.id === selectedMimeCard.id
                      ? translatedMimeCard
                      : selectedMimeCard;

                  return (
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-[#2a1118] via-[#18101c] to-black/80 border-2 border-rose-400/60 space-y-4 shadow-xl">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                        <div>
                          <div className="text-xs font-black text-rose-300 uppercase tracking-wide">
                            {qt.mimeRoundLabel} {mimeRoundNumber} ({CHRISTMAS_MIME_CARDS.length})
                          </div>
                          <div className="text-sm font-bold text-white mt-0.5 flex items-center gap-2">
                            <span>{qt.turnNowLabel}</span>
                            <span className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${curTeamStyle.badge}`}>
                              {curTeamStyle.icon} {localizeQuizTeamName(currentTurnTeam, lang)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          {teams.map((t, tIdx) => {
                            const st = TEAM_STYLE[t.color];
                            const isActiveTurn = tIdx === activeMimeTeamIdx;
                            return (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => {
                                  sounds.playClick();
                                  setActiveMimeTeamIdx(tIdx);
                                  if (mimeState?.status !== 'acting') {
                                    quizService.startMimeChoose(tIdx, mimeRoundNumber);
                                  }
                                }}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border transition-all ${
                                  isActiveTurn
                                    ? `${st.badge} border-white shadow`
                                    : 'bg-black/40 border-white/15 text-slate-300 hover:text-white'
                                }`}
                              >
                                {st.icon} {localizeQuizTeamName(t, lang)}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {mimeState?.status === 'acting' ? (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-amber-300">
                              ⏱️ {localizeQuizTeamName(currentTurnTeam, lang)} — {qt.mimeActingTitle} (60s)
                            </span>
                            <span
                              className={`font-mono tabular-nums font-black text-2xl ${
                                remainingSec <= 10 ? 'text-rose-400 animate-pulse' : 'text-emerald-300'
                              }`}
                            >
                              {remainingSec}s
                            </span>
                          </div>

                          <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className={`h-full transition-all duration-200 ${
                                remainingSec <= 10 ? 'bg-rose-500' : 'bg-emerald-400'
                              }`}
                              style={{ width: `${Math.max(0, Math.min(100, (remainingSec / 60) * 100))}%` }}
                            />
                          </div>

                          <div className="p-4 rounded-xl bg-black/60 border border-amber-400/40 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-amber-300">
                                {qt.secretMimeHeading}
                              </span>
                              <button
                                type="button"
                                onClick={() => setHideMimeWordOnHost((v) => !v)}
                                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-bold text-slate-200 cursor-pointer"
                              >
                                {hideMimeWordOnHost ? qt.showWordBtn : qt.hideWordBtn}
                              </button>
                            </div>
                            {hideMimeWordOnHost ? (
                              <div className="text-sm font-bold text-slate-400 italic py-1">
                                {qt.secretHiddenNote}
                              </div>
                            ) : (
                              <div>
                                <div className="font-heading font-black text-lg text-white">
                                  «{displayMimeCard?.word || '---'}»
                                </div>
                                {displayMimeCard?.tip && (
                                  <div className="text-xs text-slate-300 mt-0.5">
                                    💡 {displayMimeCard.tip}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleJudgeMime(true, 100)}
                              className="py-3 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs sm:text-sm cursor-pointer shadow-lg"
                            >
                              {qt.mimeCorrect100}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleJudgeMime(true, 50)}
                              className="py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm cursor-pointer shadow-lg"
                            >
                              {qt.mimePartial50}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleJudgeMime(false, 0)}
                              className="py-3 px-4 rounded-xl bg-rose-500/30 hover:bg-rose-500/40 border border-rose-400 text-rose-100 font-black text-xs sm:text-sm cursor-pointer"
                            >
                              {qt.mimeTimeout0}
                            </button>
                          </div>
                        </div>
                      ) : mimeState?.status === 'revealed' ? (
                        <div className="space-y-4">
                          <div
                            className={`p-4 rounded-2xl border-2 ${
                              mimeState.guessedCorrect
                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                                : 'bg-rose-950/50 border-rose-400/60 text-rose-100'
                            }`}
                          >
                            <div className="text-xs font-bold uppercase">
                              {mimeState.guessedCorrect
                                ? `🎉 ${localizeQuizTeamName(currentTurnTeam, lang)} ${qt.mimeTeamSucceeded}`
                                : `⏰ ${qt.mimeTeamTimedOut} ${localizeQuizTeamName(currentTurnTeam, lang)}`}
                            </div>
                            <div className="font-heading font-black text-xl text-white mt-1">
                              {qt.mimeWordWas} «{displayMimeCard?.word || mimeState.word}»
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleNextMimeTeamTurn}
                            className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 hover:brightness-110 text-slate-950 font-black text-sm cursor-pointer shadow-lg"
                          >
                            {qt.mimeNextTeamBtn} {TEAM_STYLE[nextTurnTeam.color].icon} {localizeQuizTeamName(nextTurnTeam, lang)}
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3.5">
                          <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs text-amber-100 leading-relaxed">
                            {qt.mimeHowItWorks.replace('{team}', localizeQuizTeamName(currentTurnTeam, lang))}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-300">
                              {qt.mimePick5Label} ({CHRISTMAS_MIME_CARDS.length - usedMimeIds.length}):
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  sounds.playClick();
                                  drawMimeCandidates();
                                  setSelectedMimeCard(null);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs cursor-pointer"
                              >
                                {qt.mimeDraw5Btn}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  sounds.playClick();
                                  setShowAllMimeCards((v) => !v);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
                              >
                                {showAllMimeCards ? qt.mimeHideAllBtn : `${qt.mimeSeeAllBtn} (${CHRISTMAS_MIME_CARDS.length})`}
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {mimeCandidateCards.map((rawCard) => {
                              const card = (lang !== 'nb' && translatedMimeCandidates[rawCard.id]) || rawCard;
                              const picked = selectedMimeCard?.id === rawCard.id;
                              return (
                                <button
                                  key={rawCard.id}
                                  type="button"
                                  onClick={() => handleSelectMimeCardAndAct(rawCard)}
                                  className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer space-y-1 ${
                                    picked
                                      ? 'bg-emerald-500/25 border-emerald-400 text-white shadow-lg'
                                      : 'bg-black/45 border-white/15 hover:border-amber-400 text-slate-100'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] font-bold text-amber-300 uppercase">
                                      {card.category}
                                    </span>
                                    {picked && (
                                      <span className="text-[11px] font-black text-emerald-300">{qt.mimeSelectedTag}</span>
                                    )}
                                  </div>
                                  <div className="font-bold text-xs sm:text-sm leading-snug">{card.word}</div>
                                  <div className="text-[11px] text-slate-400">💡 {card.tip}</div>
                                </button>
                              );
                            })}
                          </div>

                          {showAllMimeCards && (
                            <div className="p-3 rounded-xl bg-black/60 border border-white/15 space-y-2.5">
                              <input
                                type="text"
                                value={mimeSearch}
                                onChange={(e) => setMimeSearch(e.target.value)}
                                placeholder={qt.listSearchPlaceholder}
                                className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-xs text-white outline-none focus:border-amber-400"
                              />
                              <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                                {mimeFiltered.map((c, mIdx) => {
                                  const used = usedMimeIds.includes(c.id);
                                  const picked = selectedMimeCard?.id === c.id;
                                  return (
                                    <button
                                      key={c.id}
                                      type="button"
                                      onClick={() => handleSelectMimeCardAndAct(c)}
                                      className={`w-full p-2.5 rounded-lg border text-left text-xs flex items-center justify-between gap-2 cursor-pointer ${
                                        picked
                                          ? 'bg-emerald-500/25 border-emerald-400 text-white'
                                          : used
                                          ? 'bg-white/5 border-white/10 text-slate-400'
                                          : 'bg-white/5 border-white/15 hover:border-amber-400 text-slate-100'
                                      }`}
                                    >
                                      <span>
                                        <strong className="text-amber-300 mr-1.5">#{mIdx + 1}</strong>
                                        {c.word}{' '}
                                        <span className="text-[10px] text-slate-400">({c.category})</span>
                                      </span>
                                      {picked ? (
                                        <span className="text-emerald-300 font-black">{qt.mimeSelectedTag}</span>
                                      ) : used ? (
                                        <span className="text-[10px] text-slate-500">{qt.mimeUsedTag}</span>
                                      ) : (
                                        <span className="text-amber-300 font-bold">{qt.mimePickTag}</span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {selectedMimeCard && (
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={handleLaunchSelectedMime60s}
                                className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-slate-950 font-black text-sm cursor-pointer shadow-xl"
                              >
                                {qt.mimeLaunchBtn} {localizeQuizTeamName(currentTurnTeam, lang)}!{' '}
                                {hideSecretsOnHostDesktop ? '(•••)' : `(«${displayMimeCard?.word || selectedMimeCard.word}»)`}
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Full Question List & Answer Key Drawer */}
                {hostActivityMode === 'quiz' && showQuestionList && (() => {
                  const categories: Array<'Alle' | QuizCategory> =
                    activeEdition === 'senior'
                      ? ['Alle', 'Musikk-gjetting', 'Grenland & Skien', 'Ungdomsminner', 'Allmennkunnskap']
                      : activeEdition === 'tigrinya_kids'
                        ? ['Alle', 'Fidel & Alfabet', 'Lytt & Svar', 'Ord & Motsetninger', 'Eritrea & Byer', 'Bilder & Ord']
                        : ['Alle', 'Musikk', 'Kultur', 'Fans & Popkultur', 'Ordlek & Humor'];
                  const searchLower = questionSearch.trim().toLowerCase();
                  const filteredEntries = questions
                    .map((q, idx) => ({ q, idx }))
                    .filter(({ q }) => {
                      const qType = q.questionType || 'multiple_choice';
                      if (typeFilter !== 'all' && qType !== typeFilter) {
                        return false;
                      }
                      if (categoryFilter !== 'Alle' && q.category !== categoryFilter) {
                        return false;
                      }
                      if (!searchLower) return true;
                      return (
                        q.question.toLowerCase().includes(searchLower) ||
                        q.options.some((opt) => opt.toLowerCase().includes(searchLower)) ||
                        (q.acceptedAnswers || []).some((a) => a.toLowerCase().includes(searchLower)) ||
                        q.category.toLowerCase().includes(searchLower)
                      );
                    });

                  return (
                    <div className="p-4 rounded-2xl bg-black/50 border border-amber-400/30 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-bold text-amber-300">
                          {qt.listAllPrefix} ({filteredEntries.length} / {questions.length} · {editionShortTitle})
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {activeEdition === 'senior' && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowQuestionList(false);
                                handleRandomQuestion('music');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs cursor-pointer transition-colors"
                            >
                              {qt.randomMusicBtn}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setShowQuestionList(false);
                              handleRandomQuestion('multiple_choice');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs cursor-pointer transition-colors"
                          >
                            {qt.randomMcBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowQuestionList(false);
                              handleRandomQuestion('open_text');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-fuchsia-400 hover:bg-fuchsia-300 text-slate-950 font-bold text-xs cursor-pointer transition-colors"
                          >
                            {qt.randomOpenBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowQuestionList(false);
                              handleRandomQuestion('all');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs cursor-pointer transition-colors"
                          >
                            {qt.drawRandomBtn.replace('{sec}', String(hostDurationSec))}
                          </button>
                        </div>
                      </div>

                      {/* Format Filter: All / Open-Text / Multiple Choice */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {[
                          { id: 'all' as const, label: `${qt.listAllFilter} (${questions.length})` },
                          {
                            id: 'open_text' as const,
                            label: `${qt.listOpenFilter} (${questions.filter((q) => q.questionType === 'open_text').length})`,
                          },
                          {
                            id: 'multiple_choice' as const,
                            label: `${qt.listMcFilter} (${questions.filter((q) => (q.questionType || 'multiple_choice') === 'multiple_choice').length})`,
                          },
                        ].map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setTypeFilter(tab.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                              typeFilter === tab.id
                                ? 'bg-fuchsia-400 text-slate-950'
                                : 'bg-white/10 text-slate-200 hover:bg-white/15'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {categories.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setCategoryFilter(cat)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                              categoryFilter === cat
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-white/10 text-slate-300 hover:bg-white/15'
                            }`}
                          >
                            {getCategoryDisplayLabel(cat)}
                          </button>
                        ))}
                      </div>

                      <input
                        type="text"
                        value={questionSearch}
                        onChange={(e) => setQuestionSearch(e.target.value)}
                        placeholder={qt.listSearchPlaceholder}
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 focus:border-amber-400 text-xs text-white outline-none"
                      />

                      <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                        {filteredEntries.length === 0 ? (
                          <div className="text-xs text-slate-400 py-4 text-center">
                            {qt.listNoMatch}
                          </div>
                        ) : (
                          filteredEntries.map(({ q, idx }) => {
                            const isOpenType = q.questionType === 'open_text';
                            return (
                              <div
                                key={q.id}
                                className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-start justify-between gap-3"
                              >
                                <div className="space-y-1 text-xs">
                                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                                    <span className="text-amber-300/90">
                                      #{idx + 1} · {localizeQuizCategory(q.category, activeEdition, lang)}
                                    </span>
                                    <span className={isOpenType ? 'text-fuchsia-300' : 'text-cyan-300'}>
                                      {isOpenType ? qt.openTextTag : qt.multipleChoiceTag}
                                    </span>
                                  </div>
                                  <div className="font-bold text-white">
                                    {q.question}
                                  </div>
                                  {hideSecretsOnHostDesktop ? (
                                    <div className="text-slate-400 italic text-[11px]">
                                      {qt.listHiddenAns}
                                    </div>
                                  ) : (
                                    <>
                                      <div className="text-emerald-300 font-bold">
                                        {isOpenType
                                          ? q.hostAnswerNote
                                          : `${OPTION_LETTERS[q.correctIndex]}) ${q.options[q.correctIndex]}`}
                                      </div>
                                      <div className="text-slate-400 text-[11px]">{q.wordplayJoke}</div>
                                    </>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setShowQuestionList(false);
                                    handleStartQuestion(idx);
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs shrink-0 cursor-pointer"
                                >
                                  {qt.listRunNowBtn}
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Active Question & Host Answer Key Card */}
                {hostActivityMode === 'quiz' && (() => {
                  const matchedHostById =
                    phase !== 'lobby' && snapshot?.currentQuestion?.id
                      ? questions.find((q) => q.id === snapshot.currentQuestion!.id)
                      : undefined;
                  const displayIdx = selectedQuestionIdx;
                  const fallbackHostQ: QuizQuestion = matchedHostById || questions[displayIdx] || hostQuestion;
                  const activeHostQ: QuizQuestion =
                    activePreparedQ && activePreparedQ.id === fallbackHostQ.id
                      ? activePreparedQ
                      : fallbackHostQ;
                  const displayHostQ: QuizQuestion =
                    lang !== 'nb' && translatedHostQ && translatedHostQ.id === activeHostQ.id
                      ? translatedHostQ
                      : activeHostQ;
                  const isOpenTextQ = displayHostQ.questionType === 'open_text';
                  const liveEntries = snapshot?.liveOpenAnswers || [];
                  const showLiveWall = snapshot?.showLiveAnswersOnScreen ?? true;
                  const hostDisplayCur =
                    (randomOrderEnabled || hostQuestionLimit !== null) && phase !== 'lobby'
                      ? Math.max(1, roundAskedIds.length)
                      : displayIdx + 1;

                  return (
                    <div className={`${isTigrinyaCompactUi ? 'p-3.5 sm:p-5 space-y-3.5' : 'p-5 space-y-4'} rounded-2xl bg-white/5 border border-white/15`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                          <span className="text-amber-300">
                            {qt.questionOf.replace('{cur}', String(hostDisplayCur)).replace('{total}', String(effectiveTotalQuestions))} · {getCategoryDisplayLabel(displayHostQ.category)}
                          </span>
                          <span className={isOpenTextQ ? 'text-fuchsia-300' : 'text-cyan-300'}>
                            {isOpenTextQ ? `· ${qt.openTextTag}` : `· ${qt.multipleChoiceTag}`}
                          </span>
                        </div>
                        <div className="font-mono tabular-nums font-black text-base text-white">
                          {phase === 'question' ? (
                            <span className={remainingSec <= 10 ? 'text-rose-400' : 'text-emerald-300'}>
                              ⏱️ {remainingSec}s / {effectiveDurationSec}s
                            </span>
                          ) : phase === 'reveal' ? (
                            <span className="text-emerald-300">{qt.answerShownStatus}</span>
                          ) : phase === 'finished' ? (
                            <span className="text-amber-300">{qt.finaleStatus}</span>
                          ) : (
                            <span className="text-slate-400">{qt.readyStatusPrefix} ({effectiveDurationSec}s {qt.roundSuffix})</span>
                          )}
                        </div>
                      </div>

                      {phase === 'question' && (
                        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${
                              remainingSec <= 10 ? 'bg-rose-500' : 'bg-emerald-400'
                            }`}
                            style={{ width: `${timeProgressPct}%` }}
                          />
                        </div>
                      )}

                      {displayHostQ.musicSongId && (() => {
                        const linkedSong = MUSIC_BINGO_SONGS.find((s) => s.id === displayHostQ.musicSongId);
                        if (!linkedSong) return null;
                        const isThisPlaying = clipPlayer.currentSongId === linkedSong.id && clipPlayer.isPlaying;
                        const isThisLoading = clipPlayer.currentSongId === linkedSong.id && clipPlayer.isLoading;
                        const customClip = clipPlayer.customClips[linkedSong.id];
                        const fmtSec = (s: number) => {
                          const whole = Math.max(0, Math.floor(s));
                          return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
                        };
                        return (
                          <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-950/60 via-emerald-950/40 to-black/60 border border-amber-400/50 space-y-2.5">
                            <input
                              ref={quizAudioFileInputRef}
                              type="file"
                              accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                const targetId = pendingAudioSongIdRef.current;
                                e.target.value = '';
                                if (!file || !targetId) return;
                                await musicClipPlayer.saveSongAudioFile(targetId, file);
                                const targetSong = MUSIC_BINGO_SONGS.find((s) => s.id === targetId);
                                if (targetSong) {
                                  void musicClipPlayer.playSongClip(targetSong, quizClipDurationSec);
                                }
                              }}
                            />
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <div>
                                <div className="font-black text-amber-300 uppercase tracking-wider">
                                  {qt.musicQuestionHeader} ({quizClipDurationSec}s)
                                </div>
                                {displayHostQ.musicHint && (
                                  <div className="text-amber-100/80 text-[11px] mt-0.5">
                                    {qt.musicHintScreenPrefix} {displayHostQ.musicHint}
                                  </div>
                                )}
                                {!hideSecretsOnHostDesktop && (
                                  <div className="text-emerald-300 font-bold text-[11px] mt-0.5">
                                    {qt.songLabel} «{linkedSong.title}» — {linkedSong.artist}
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5 flex-wrap">
                                <div className="flex items-center gap-1 bg-black/45 p-1 rounded-lg border border-amber-400/30">
                                  <span className="text-[10px] font-bold text-amber-200 px-1">{qt.clipLabel}</span>
                                  {[20, 30, 60, 90].map((sec) => (
                                    <button
                                      key={sec}
                                      type="button"
                                      onClick={() => {
                                        sounds.playClick();
                                        setQuizClipDurationSec(sec);
                                      }}
                                      className={`px-2 py-0.5 rounded text-[11px] font-black cursor-pointer ${
                                        quizClipDurationSec === sec
                                          ? 'bg-amber-400 text-slate-950'
                                          : 'text-amber-200 hover:bg-white/10'
                                      }`}
                                    >
                                      {sec}s
                                    </button>
                                  ))}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isThisPlaying) {
                                      musicClipPlayer.togglePlayPause();
                                    } else {
                                      void musicClipPlayer.playSongClip(linkedSong, quizClipDurationSec);
                                    }
                                  }}
                                  disabled={isThisLoading}
                                  className={`px-3 py-1.5 rounded-lg font-black text-xs cursor-pointer transition-colors ${
                                    isThisPlaying
                                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                                      : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                                  }`}
                                >
                                  {isThisLoading
                                    ? qt.loadingClipBtn
                                    : isThisPlaying
                                      ? qt.pauseClipBtn
                                      : `${qt.playClipBtn} (${quizClipDurationSec}s)`}
                                </button>
                                {(isThisPlaying || clipPlayer.currentSongId === linkedSong.id) && clipPlayer.currentTimeSec > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => musicClipPlayer.stop()}
                                    className="px-2.5 py-1.5 rounded-lg bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/50 text-rose-100 font-bold text-xs cursor-pointer"
                                  >
                                    {qt.stopClipBtn}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    pendingAudioSongIdRef.current = linkedSong.id;
                                    quizAudioFileInputRef.current?.click();
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-amber-100 font-bold text-[11px] cursor-pointer"
                                >
                                  📁 {customClip ? qt.replaceAudioBtn : qt.customAudioBtn}
                                </button>
                              </div>
                            </div>

                            {clipPlayer.currentSongId === linkedSong.id && clipPlayer.durationSec > 0 && (
                              <div className="space-y-1">
                                <input
                                  type="range"
                                  min={0}
                                  max={Math.max(1, Math.floor(clipPlayer.durationSec))}
                                  value={Math.floor(clipPlayer.currentTimeSec)}
                                  onChange={(e) => musicClipPlayer.seekTo(Number(e.target.value))}
                                  className="w-full accent-emerald-400 cursor-pointer h-1.5"
                                  aria-label={qt.clipLabel}
                                />
                                <div className="flex items-center justify-between text-[11px] font-mono text-emerald-200/90">
                                  <span>{clipPlayer.sourceLabel || qt.songLabel}</span>
                                  <span>
                                    {fmtSec(clipPlayer.currentTimeSec)} / {fmtSec(clipPlayer.durationSec)}
                                  </span>
                                </div>
                              </div>
                            )}

                            {clipPlayer.notice && (
                              <div className="p-2 rounded-lg bg-amber-500/15 border border-amber-400/40 text-[11px] text-amber-100 flex items-center justify-between gap-2">
                                <span>{clipPlayer.notice}</span>
                                <button
                                  type="button"
                                  onClick={() => musicClipPlayer.clearNotice()}
                                  className="text-amber-300 hover:text-white font-bold cursor-pointer shrink-0"
                                >
                                  ✕
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      <div className="flex items-start justify-between gap-2.5">
                        <div className="space-y-1 min-w-0 flex-1">
                          <h3 className={`font-heading font-bold ${isTigrinyaCompactUi ? 'text-lg sm:text-xl lg:text-2xl' : 'text-base sm:text-lg'} text-white leading-snug`}>
                            {displayHostQ.question}
                          </h3>
                          {isTranslatingQuiz && lang !== 'nb' && (
                            <div className="text-[11px] text-cyan-300 font-bold animate-pulse">
                              {qt.translatingHint}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              sounds.playClick();
                              handleToggleAutoReadOnOff();
                            }}
                            className={`px-2.5 py-1.5 rounded-xl border text-xs font-black cursor-pointer transition-colors ${
                              effectiveAutoReadMode === 'off'
                                ? 'bg-rose-500/25 hover:bg-rose-500/40 border-rose-400/60 text-rose-100'
                                : 'bg-emerald-500/25 hover:bg-emerald-500/40 border-emerald-400/60 text-emerald-100'
                            }`}
                            title={qt.autoReadAudienceLabel}
                          >
                            {effectiveAutoReadMode === 'off' ? qt.autoReadOffBtn : qt.autoReadOnBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void speakQuizItem(
                                activeEdition === 'tigrinya_kids' && lang !== 'ti'
                                  ? activeHostQ
                                  : displayHostQ
                              )
                            }
                            className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-100 text-xs font-black cursor-pointer transition-colors"
                            title={qt.readAloudBtn}
                          >
                            {qt.readAloudBtn}
                          </button>
                        </div>
                      </div>

                      <TigrinyaQuizVisual
                        imageKey={displayHostQ.imageKey}
                        visualId={displayHostQ.visualId}
                        visualBadge={displayHostQ.visualBadge}
                        visualFidel={displayHostQ.visualFidel}
                        audioPromptText={displayHostQ.audioPromptText}
                        audioPromptLang={displayHostQ.audioPromptLang}
                        revealAudioText={!hideSecretsOnHostDesktop ? displayHostQ.revealAudioText : undefined}
                        revealAudioLang={displayHostQ.revealAudioLang}
                        isReveal={!hideSecretsOnHostDesktop && phase === 'reveal'}
                        listenButtonLabel={qt.listenTigrinyaBtn}
                        revealButtonLabel={qt.revealListenBtn}
                        compact={!isTigrinyaCompactUi}
                      />

                      {isOpenTextQ ? (
                        <div className="space-y-3">
                          <div className="p-3.5 rounded-xl bg-fuchsia-950/30 border border-fuchsia-400/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="text-fuchsia-200 font-semibold">
                              {qt.openTextHostNote}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                sounds.playClick();
                                quizService.toggleLiveAnswersOnScreen(!showLiveWall);
                              }}
                              className={`px-3 py-1.5 rounded-lg font-bold text-xs cursor-pointer transition-colors ${
                                showLiveWall
                                  ? 'bg-emerald-400 text-slate-950'
                                  : 'bg-white/10 text-slate-200 border border-white/20'
                              }`}
                            >
                              {showLiveWall ? qt.showLiveOnBtn : qt.showLiveOffBtn}
                            </button>
                          </div>

                          {/* Host Live Typed Answer Moderation & Approval List */}
                          {liveEntries.length > 0 && (
                            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                              <div className="text-xs font-bold text-slate-300">
                                {qt.submittedAnswersCount} ({liveEntries.length}):
                              </div>
                              {liveEntries.map((entry) => {
                                const tStyle = TEAM_STYLE[entry.teamColor] || TEAM_STYLE.red;
                                return (
                                  <div
                                    key={entry.id}
                                    className={`p-2.5 rounded-xl border ${tStyle.bg} ${tStyle.border} flex items-center justify-between gap-2 text-xs`}
                                  >
                                    <div className="min-w-0">
                                      <span className="font-bold text-white">
                                        {tStyle.icon} {entry.teamName} ({entry.submittedBy}):
                                      </span>{' '}
                                      <span className="text-amber-200 font-black">«{entry.text}»</span>
                                      {phase === 'reveal' && entry.isCorrect && (
                                        <span className="ml-2 text-emerald-300 font-black">{qt.correctBadge}</span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      {phase === 'reveal' && !entry.isCorrect && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            sounds.playLineComplete();
                                            quizService.awardTeamAnswer(entry.teamId);
                                          }}
                                          className="px-2.5 py-1 rounded-lg bg-emerald-400 text-slate-950 font-black text-[11px] cursor-pointer"
                                        >
                                          {qt.approvePlus100Btn}
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          sounds.playClick();
                                          quizService.removeOpenEntry(entry.id);
                                        }}
                                        className="px-2 py-1 rounded-lg bg-black/40 text-rose-300 hover:text-rose-100 font-bold text-[11px] cursor-pointer"
                                      >
                                        ✕
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ) : (
                        /* 4 Options with Host's Fasit Highlighted (hidden when Prosjektormaske is ON) */
                        <div className="space-y-2">
                          {(displayHostQ.readOptionsAloud || activeEdition === 'tigrinya_kids') &&
                            displayHostQ.options.length > 0 && (
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() =>
                                  void speakQuizItem(
                                    activeEdition === 'tigrinya_kids' && lang !== 'ti'
                                      ? activeHostQ
                                      : displayHostQ,
                                    { optionsOnly: true }
                                  )
                                }
                                className="min-h-[34px] px-3 py-1 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-amber-100 text-xs font-black cursor-pointer transition-colors"
                              >
                                {qt.readOptionsBtn}
                              </button>
                            </div>
                          )}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {displayHostQ.options.map((opt, oIdx) => {
                              const isAnswer = !hideSecretsOnHostDesktop && oIdx === displayHostQ.correctIndex;
                              return (
                                <div
                                  key={oIdx}
                                  className={`${isTigrinyaCompactUi ? 'p-3.5 text-sm sm:text-base' : 'p-3 text-xs sm:text-sm'} rounded-xl border font-semibold flex items-center justify-between gap-2 ${
                                    isAnswer
                                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                                      : 'bg-black/40 border-white/10 text-slate-300'
                                  }`}
                                >
                                  <span>
                                    <strong className="font-mono mr-1.5 text-amber-300">{OPTION_LETTERS[oIdx]}.</strong>
                                    {opt}
                                  </span>
                                  {isAnswer && (
                                    <span className="text-[11px] font-black text-emerald-300 shrink-0">
                                      {qt.fasitBadge}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Host Private Answer & Joke Guide */}
                      <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-400/30 space-y-1.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-bold text-amber-300">
                            {qt.hostGuideHeading}
                          </div>
                          <div className="flex items-center gap-1.5">
                            {!hideSecretsOnHostDesktop && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (displayHostQ.revealAudioText) {
                                    sounds.speakText(displayHostQ.revealAudioText, {
                                      lang: displayHostQ.revealAudioLang || 'ti',
                                      rate: 0.9,
                                    });
                                  } else {
                                    sounds.speakText(
                                      displayHostQ.hostAnswerNote ||
                                        displayHostQ.options[displayHostQ.correctIndex] ||
                                        ''
                                    );
                                  }
                                }}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-100 font-bold text-[11px] cursor-pointer"
                              >
                                {qt.readAnswerBtn}
                              </button>
                            )}
                            {hideSecretsOnHostDesktop && (
                              <button
                                type="button"
                                onClick={() => setHideSecretsOnHostDesktop(false)}
                                className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-[11px] cursor-pointer"
                              >
                                {qt.showAnswerHereBtn}
                              </button>
                            )}
                          </div>
                        </div>
                        {hideSecretsOnHostDesktop ? (
                          <p className="text-slate-400 italic">
                            {qt.hiddenMaskNote}
                          </p>
                        ) : (
                          <>
                            <p className="text-amber-100 font-semibold">{displayHostQ.hostAnswerNote}</p>
                            <p className="text-slate-300 italic">{displayHostQ.wordplayJoke}</p>
                          </>
                        )}
                      </div>

                      {/* Host Controls */}
                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        {phase === 'lobby' && (
                          <button
                            type="button"
                            onClick={() =>
                              randomOrderEnabled
                                ? handleRandomQuestion('all')
                                : handleStartQuestion(selectedQuestionIdx)
                            }
                            className="px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-sm cursor-pointer transition-colors"
                          >
                            {randomOrderEnabled
                              ? activeEdition === 'senior'
                                ? qt.drawMixedSeniorBtn.replace('{sec}', String(hostDurationSec))
                                : qt.drawRandomBtn.replace('{sec}', String(hostDurationSec))
                              : qt.startQuestionBtn
                                  .replace('{n}', String(selectedQuestionIdx + 1))
                                  .replace('{sec}', String(hostDurationSec))}
                          </button>
                        )}

                        {phase === 'question' && (
                          <button
                            type="button"
                            onClick={handleReveal}
                            className={`px-5 py-3 rounded-xl font-black text-sm cursor-pointer transition-colors ${
                              remainingSec === 0
                                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 animate-pulse'
                                : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                            }`}
                          >
                            {remainingSec === 0 ? qt.timeUpRevealBtn : qt.revealAnswerBtn}
                          </button>
                        )}

                        {phase === 'reveal' && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                sounds.playClick();
                                quizService.hideAnswer();
                              }}
                              className="px-4 py-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 font-black text-xs sm:text-sm cursor-pointer transition-colors"
                            >
                              {qt.hideAnswerBtn}
                            </button>
                            <button
                              type="button"
                              onClick={handleNextQuestion}
                              className="px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-sm cursor-pointer transition-colors"
                            >
                              {hostQuestionLimit !== null && roundAskedIds.length >= effectiveTotalQuestions
                                ? qt.finishPodiumBtn
                                : randomOrderEnabled
                                  ? activeEdition === 'senior'
                                    ? qt.nextRandomSeniorBtn
                                        .replace('{done}', String(roundAskedIds.length || drawnQuestionIds.length))
                                        .replace('{total}', String(effectiveTotalQuestions))
                                    : qt.nextRandomBtn
                                        .replace('{done}', String(roundAskedIds.length || drawnQuestionIds.length))
                                        .replace('{total}', String(effectiveTotalQuestions))
                                  : selectedQuestionIdx + 1 < questions.length
                                    ? qt.nextQuestionBtn
                                        .replace('{next}', String(selectedQuestionIdx + 2))
                                        .replace('{total}', String(effectiveTotalQuestions))
                                    : qt.finishPodiumBtn}
                            </button>
                          </>
                        )}

                        {(phase === 'lobby' || phase === 'reveal') && (
                          <>
                            {activeEdition === 'senior' && (
                              <button
                                type="button"
                                onClick={() => handleRandomQuestion('music')}
                                className="px-3.5 py-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-xs font-bold text-amber-200 cursor-pointer transition-colors"
                              >
                                {qt.randomMusicBtn}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRandomQuestion('multiple_choice')}
                              className="px-3.5 py-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-xs font-bold text-cyan-200 cursor-pointer transition-colors"
                            >
                              {qt.randomMcBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRandomQuestion('open_text')}
                              className="px-3.5 py-3 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-400/40 text-xs font-bold text-fuchsia-200 cursor-pointer transition-colors"
                            >
                              {qt.randomOpenBtn}
                            </button>
                          </>
                        )}

                        {(phase === 'finished' || phase === 'reveal' || phase === 'question') && (
                          <button
                            type="button"
                            onClick={() => {
                              sounds.playClick();
                              musicClipPlayer.stop();
                              setSelectedQuestionIdx(0);
                              setActivePreparedQ(null);
                              setRoundAskedIds([]);
                              quizService.resetGame(
                                activeEdition,
                                hostQuestionLimit !== null
                                  ? Math.min(hostQuestionLimit, questions.length)
                                  : questions.length
                              );
                            }}
                            className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-slate-200 cursor-pointer transition-colors"
                          >
                            {qt.resetRoundBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            );

            const renderLeaderboardCard = () => (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/15 via-black/50 to-emerald-950/30 border border-amber-400/40 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-heading font-black text-sm text-amber-200 flex items-center gap-1.5">
                      <span>🏆</span>
                      <span>{qt.leaderboardLiveTitle}</span>
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-black">
                      👥 {(snapshot?.participants || []).length} {qt.participantsWithCodeSuffix}
                    </span>
                  </div>
                  <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                    {sortedLeaderboard.map((team, rankIdx) => {
                      const style = TEAM_STYLE[team.color];
                      const score = snapshot?.teamScores?.[team.id] || 0;
                      const memberCount = (snapshot?.participants || []).filter((p) => p.teamId === team.id).length;
                      return (
                        <div
                          key={team.id}
                          className="px-3 py-1.5 rounded-xl bg-black/50 border border-white/10 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono font-black text-amber-300 w-5">
                              {rankIdx === 0 && score > 0 ? '🥇' : rankIdx === 1 && score > 0 ? '🥈' : rankIdx === 2 && score > 0 ? '🥉' : `${rankIdx + 1}.`}
                            </span>
                            <span>{style.icon}</span>
                            <span className="font-bold text-white truncate">{localizeQuizTeamName(team, lang)}</span>
                            {memberCount > 0 && (
                              <span className="text-[10px] text-slate-400">({memberCount})</span>
                            )}
                          </div>
                          <span className="font-mono font-black text-amber-200 shrink-0 tabular-nums">
                            {score} {qt.pointsShort}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
            );

            const renderTeamsCard = () => (
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-heading font-bold text-sm text-white">
                      {qt.teamsSetupTitle} ({teams.length})
                    </h4>
                    <span className="text-[11px] text-slate-300">{qt.teamsPerTableHint}</span>
                  </div>

                  {/* Quick Hall Presets */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { count: 4, label: '4' },
                      { count: 8, label: `8 ${qt.tablePrefix}` },
                      { count: 12, label: `12 ${qt.tablePrefix}` },
                      { count: 15, label: `15 ${qt.tablePrefix}` },
                    ].map((preset) => (
                      <button
                        key={preset.count}
                        type="button"
                        onClick={() => handlePresetTables(preset.count)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${
                          teams.length === preset.count
                            ? 'bg-amber-400 text-slate-950 border-white font-black'
                            : 'bg-black/40 border-white/15 text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleAddSingleTable}
                      disabled={teams.length >= 25}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-100 text-[11px] font-black cursor-pointer disabled:opacity-40"
                    >
                      {qt.addTableBtn}
                    </button>
                  </div>

                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {teams.map((team) => {
                      const style = TEAM_STYLE[team.color];
                      const hasAnswered = snapshot?.answeredTeamIds?.includes(team.id);
                      const revealedPick = snapshot?.revealedAnswers?.[team.id];
                      const score = snapshot?.teamScores?.[team.id] || 0;
                      const members = (snapshot?.participants || []).filter((p) => p.teamId === team.id);

                      return (
                        <div
                          key={team.id}
                          className={`p-3 rounded-xl border ${style.bg} ${style.border} space-y-1.5`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <span>{style.icon}</span>
                              <input
                                type="text"
                                value={team.name}
                                onChange={(e) => handleTeamRename(team.id, e.target.value)}
                                className="bg-black/40 border border-white/15 rounded-lg px-2.5 py-1 text-xs font-bold text-white w-full max-w-[160px] outline-none focus:border-amber-400"
                              />
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {phase === 'question' && (
                                <span className={`text-[11px] font-bold ${hasAnswered ? 'text-emerald-300' : 'text-slate-400'}`}>
                                  {hasAnswered ? qt.answeredTag : qt.thinkingTag}
                                </span>
                              )}
                              {phase === 'reveal' && revealedPick && (
                                <span className="text-[11px] font-mono font-bold text-amber-200">
                                  {qt.chosePrefix} {OPTION_LETTERS[revealedPick.optionIndex]}
                                </span>
                              )}
                              <span className="font-mono tabular-nums font-black text-sm text-white min-w-[44px] text-right">
                                {score} {qt.pointsShort}
                              </span>
                            </div>
                          </div>

                          {/* Host direct score controls */}
                          <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/10">
                            <span className="text-[10px] font-bold text-slate-300">{qt.scoringLabel}</span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  sounds.playClick();
                                  quizService.adjustTeamScore(team.id, -50);
                                }}
                                className="px-2 py-0.5 rounded bg-black/40 hover:bg-rose-500/30 border border-white/15 text-[11px] font-mono font-bold text-rose-200 cursor-pointer"
                              >
                                -50
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  sounds.playPop(1.05);
                                  quizService.adjustTeamScore(team.id, 50);
                                }}
                                className="px-2 py-0.5 rounded bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/40 text-[11px] font-mono font-bold text-amber-200 cursor-pointer"
                              >
                                +50
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  sounds.playLineComplete();
                                  quizService.adjustTeamScore(team.id, 100);
                                }}
                                className="px-2 py-0.5 rounded bg-emerald-400/25 hover:bg-emerald-400/40 border border-emerald-400/50 text-[11px] font-mono font-bold text-emerald-200 cursor-pointer"
                              >
                                +100
                              </button>
                            </div>
                          </div>

                          {members.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {members.map((m) => (
                                <span
                                  key={m.id}
                                  className="inline-flex items-center gap-1.5 text-[11px] bg-black/40 px-2 py-0.5 rounded-md text-slate-200"
                                >
                                  <span>{m.name}</span>
                                  {m.isOwner ? (
                                    <span className="text-amber-300 font-bold" title="Eier/Admin (Beskyttet)">
                                      👑
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        sounds.playClick();
                                        quizService.kickParticipant(m.id, m.name);
                                      }}
                                      className="text-rose-400 hover:text-rose-200 font-bold cursor-pointer"
                                    >
                                      ✕
                                    </button>
                                  )}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
            );

            const renderTipsCard = () => (
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 text-xs text-slate-300 space-y-1.5 leading-relaxed">
                  <div className="font-bold text-amber-300">{qt.tipsHeading}</div>
                  <p>
                    {qt.tipsPhysical} <strong className="font-mono text-amber-300">({hideSecretsOnHostDesktop ? '••••' : roomCode})</strong>
                  </p>
                  <p>{qt.tipsOnline}</p>
                </div>
            );

            const renderCardById = (cardId: string, idx: number, len: number) => {
              switch (cardId) {
                case 'code_bar':
                  return renderWrappedCard(cardId, idx, len, renderCodeBarCard());
                case 'activity_bar':
                  return renderWrappedCard(cardId, idx, len, renderActivityBarCard());
                case 'question_card':
                  return renderWrappedCard(cardId, idx, len, renderQuestionCard());
                case 'leaderboard':
                  return renderWrappedCard(cardId, idx, len, renderLeaderboardCard());
                case 'teams':
                  return renderWrappedCard(cardId, idx, len, renderTeamsCard());
                case 'tips':
                  return renderWrappedCard(cardId, idx, len, renderTipsCard());
                default:
                  return null;
              }
            };

            const isSingleColView = windowSize === 'compact' || hostSplitMode === 'stacked';
            const leftColSpan = isSingleColView
              ? ''
              : hostSplitMode === '50_50'
                ? 'lg:col-span-6'
                : 'lg:col-span-7';
            const rightColSpan = isSingleColView
              ? ''
              : hostSplitMode === '50_50'
                ? 'lg:col-span-6'
                : 'lg:col-span-5';

            const leftColumnNode = (
              <div key="host-col-left" className={`${leftColSpan} space-y-3.5`}>
                {leftCards.map((cid, idx) => renderCardById(cid, idx, leftCards.length))}
              </div>
            );
            const rightColumnNode = (
              <div key="host-col-right" className={`${rightColSpan} space-y-3.5`}>
                {rightCards.map((cid, idx) => renderCardById(cid, idx, rightCards.length))}
              </div>
            );
            const orderedHostColumns = swapHostColumns
              ? [rightColumnNode, leftColumnNode]
              : [leftColumnNode, rightColumnNode];

            if (isTigrinyaCompactUi) {
              return (
                <div className="space-y-3">
                  {/* Slim 1-bar controls above Q&A so the question & answer card owns the screen */}
                  {renderActivityBarCard()}
                  {renderQuestionCard()}
                  {renderCodeBarCard()}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {renderLeaderboardCard()}
                    {renderTeamsCard()}
                  </div>
                </div>
              );
            }

            return (
              <div className="space-y-3.5">
                {/* Quick Organizer / Admin Layout Toolbar */}
                <div className="p-2.5 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setShowLayoutToolbar((v) => !v);
                      }}
                      className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer border transition-colors ${
                        showLayoutToolbar
                          ? 'bg-amber-400 text-slate-950 border-white font-black'
                          : 'bg-black/40 border-white/15 text-amber-200 hover:bg-white/10'
                      }`}
                    >
                      {showLayoutToolbar ? qt.doneLayoutBtn : qt.customizeLayoutBtn}
                    </button>
                    {globalLayoutFeedback && (
                      <span className="text-emerald-300 font-bold text-[11px]">
                        {globalLayoutFeedback}
                      </span>
                    )}
                  </div>

                  {showLayoutToolbar && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <div className="flex items-center gap-1 bg-black/45 p-1 rounded-lg border border-white/10">
                        <span className="text-[10px] text-slate-300 font-bold px-1">{qt.columnsLabel}</span>
                        {[
                          { id: '60_40' as const, label: '60/40' },
                          { id: '50_50' as const, label: '50/50' },
                          { id: 'stacked' as const, label: qt.colOneLabel },
                        ].map((sp) => (
                          <button
                            key={sp.id}
                            type="button"
                            onClick={() => {
                              sounds.playClick();
                              setHostSplitMode(sp.id);
                            }}
                            className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                              hostSplitMode === sp.id
                                ? 'bg-amber-400 text-slate-950 font-black'
                                : 'text-slate-300 hover:bg-white/10'
                            }`}
                          >
                            {sp.label}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          sounds.playClick();
                          setSwapHostColumns((v) => !v);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${
                          swapHostColumns
                            ? 'bg-emerald-400 text-slate-950 border-white font-black'
                            : 'bg-black/40 border-white/15 text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        {qt.swapColsBtn}
                      </button>

                      <button
                        type="button"
                        onClick={resetQuizDashboardLayout}
                        className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-[11px] font-bold cursor-pointer"
                      >
                        {qt.resetLayoutBtn}
                      </button>

                      {isOwnerUnlocked && (
                        <button
                          type="button"
                          disabled={isSavingGlobalLayout}
                          onClick={() => void handleSaveQuizLayoutAsGlobalDefault()}
                          className="px-3 py-1 rounded-lg bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-slate-950 font-black text-[11px] cursor-pointer shadow disabled:opacity-60"
                        >
                          {isSavingGlobalLayout ? qt.savingGlobalBtn : qt.saveGlobalBtn}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className={isSingleColView ? 'space-y-3.5' : 'grid grid-cols-1 lg:grid-cols-12 gap-5'}>
                  {orderedHostColumns}
                </div>
              </div>
            );
          })()}

          {/* ===================================================== */}
          {/* VIEW 2: STORSKJERM / TV PROJECTION VIEW               */}
          {/* ===================================================== */}
          {activeTab === 'big_screen' && (isHost || isRemoteParticipant) && (
            <div className="space-y-5">
              {/* Big Screen Stage Banner */}
              <div className="p-3.5 sm:p-6 lg:p-7 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#231932] via-[#140e1d] to-[#0a070f] border border-amber-400/40 space-y-4 sm:space-y-5 shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <div className="text-xs font-bold text-amber-300">
                      {activeEdition === 'adult'
                        ? qt.titleAdult
                        : activeEdition === 'family'
                          ? qt.titleFamily
                          : activeEdition === 'senior'
                            ? qt.titleSenior
                            : activeEdition === 'tigrinya_kids'
                              ? qt.titleTigrinyaKids
                              : qt.titleChristmas}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {qt.bigScreenHostPrefix} {snapshot?.hostName || '---'} ·{' '}
                      {activeEdition === 'christmas' && snapshot?.mimeState?.active
                        ? `${qt.bigScreenMimeRound} ${snapshot.mimeState.roundNumber}`
                        : qt.questionOf
                            .replace(
                              '{cur}',
                              String(
                                Math.min(
                                  (snapshot?.questionIndex ?? 0) + 1,
                                  snapshot?.totalQuestions || effectiveTotalQuestions
                                )
                              )
                            )
                            .replace('{total}', String(snapshot?.totalQuestions || effectiveTotalQuestions))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="text-right">
                      {showCodeOnBigScreen ? (
                        <>
                          <div className="text-[11px] text-slate-400">{qt.codeOpenShort}</div>
                          <div className="font-mono font-black text-2xl text-amber-300 tracking-widest">
                            {roomCode}
                          </div>
                        </>
                      ) : (
                        <div className="px-3 py-1.5 rounded-xl bg-black/50 border border-white/15 text-xs font-bold text-slate-300">
                          {qt.codeHiddenTvNotice}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={toggleBigScreenFullscreen}
                      className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-slate-200 cursor-pointer"
                    >
                      {isBigScreenFullscreen ? qt.fullscreenExit : qt.fullscreenEnter}
                    </button>
                    {(phase === 'question' || (snapshot?.mimeState?.active && snapshot.mimeState.status === 'acting')) && (
                      <div
                        className={`px-4 py-2 rounded-2xl border font-mono tabular-nums font-black text-2xl ${
                          remainingSec <= 10
                            ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                            : 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                        }`}
                      >
                        {remainingSec}s
                      </div>
                    )}
                  </div>
                </div>

                {/* Big Screen MIMELEK Stage (never leaks secret word before reveal!) */}
                {activeEdition === 'christmas' && snapshot?.mimeState?.active ? (
                  <div className="py-6 text-center space-y-5">
                    {snapshot.mimeState.status === 'choosing' && (
                      <>
                        <div className="text-5xl">🤫</div>
                        <div className="inline-block px-4 py-1.5 rounded-full bg-rose-500/25 border border-rose-400 text-rose-200 text-xs font-black uppercase tracking-wider">
                          {qt.bigScreenMimeRound} {snapshot.mimeState.roundNumber}
                        </div>
                        <h3 className="font-heading font-black text-2xl sm:text-3xl text-white">
                          {qt.turnNowLabel} {TEAM_STYLE[snapshot.mimeState.activeTeamColor]?.icon} {snapshot.mimeState.activeTeamName}
                        </h3>
                        <p className="text-sm sm:text-base text-slate-200 max-w-xl mx-auto">
                          {qt.mimeTurnChooseDesc}
                        </p>
                      </>
                    )}

                    {snapshot.mimeState.status === 'acting' && (
                      <>
                        <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${
                              remainingSec <= 10 ? 'bg-rose-500' : 'bg-emerald-400'
                            }`}
                            style={{ width: `${Math.max(0, Math.min(100, (remainingSec / 60) * 100))}%` }}
                          />
                        </div>
                        <div className="text-5xl">🎭</div>
                        <div className="inline-block px-4 py-1.5 rounded-full bg-amber-400/20 border border-amber-400 text-amber-200 text-xs font-black uppercase">
                          {qt.bigScreenMimeRound} · {snapshot.mimeState.category || ''}
                        </div>
                        <h3 className="font-heading font-black text-2xl sm:text-3xl text-white">
                          {TEAM_STYLE[snapshot.mimeState.activeTeamColor]?.icon} {snapshot.mimeState.activeTeamName} — {qt.mimeActingTitle}
                        </h3>
                        <p className="text-base text-emerald-300 font-bold">
                          {qt.mimeActingMineDesc}
                        </p>
                      </>
                    )}

                    {snapshot.mimeState.status === 'revealed' && (
                      <>
                        <div className="text-5xl">{snapshot.mimeState.guessedCorrect ? '🎉' : '⏰'}</div>
                        <div className="text-xs font-black uppercase text-amber-300">
                          {snapshot.mimeState.guessedCorrect
                            ? `${snapshot.mimeState.activeTeamName} ${qt.mimeTeamSucceeded}`
                            : `${qt.mimeTeamTimedOut} ${snapshot.mimeState.activeTeamName}`}
                        </div>
                        <div className="p-5 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 max-w-xl mx-auto">
                          <div className="text-xs font-bold text-emerald-300">{qt.mimeWasTitle}</div>
                          <div className="font-heading font-black text-2xl sm:text-3xl text-white mt-1">
                            «{translatedMimeCard?.word || snapshot.mimeState.word}»
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                <>
                {/* Big Screen Main Stage Content */}
                {phase === 'lobby' && (
                  <div className="py-10 text-center space-y-4">
                    <div className="text-5xl">
                      {activeEdition === 'adult'
                        ? '🎤'
                        : activeEdition === 'family'
                        ? '🎉'
                        : activeEdition === 'senior'
                        ? '👵'
                        : activeEdition === 'tigrinya_kids'
                        ? '🇪🇷'
                        : '🎄'}
                    </div>
                    <h3 className="font-heading font-black text-2xl sm:text-3xl text-white">
                      {activeEdition === 'christmas'
                        ? qt.welcomeChristmas
                        : activeEdition === 'senior'
                        ? qt.welcomeSenior
                        : activeEdition === 'tigrinya_kids'
                        ? qt.welcomeTigrinyaKids
                        : qt.welcomeQuiz}
                      {showCodeOnBigScreen && roomCode && (
                        <>
                          {' '}{qt.joinWithCodePrefix} <span className="font-mono text-amber-300">{roomCode}</span>
                        </>
                      )}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
                      {qt.lobbyDesc.replace('{sec}', String(effectiveDurationSec))}
                    </p>
                    <div className="text-xs text-emerald-300 font-bold">
                      {qt.connectedParticipantsLabel} {(snapshot?.participants || []).length}
                    </div>
                  </div>
                )}

                {(phase === 'question' || phase === 'reveal') && displayPublicQuestion && (
                  <div className="space-y-5">
                    {phase === 'question' && (
                      <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-200 ${
                            remainingSec <= 10 ? 'bg-rose-500' : 'bg-emerald-400'
                          }`}
                          style={{ width: `${timeProgressPct}%` }}
                        />
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                      <span className="text-amber-300">{getCategoryDisplayLabel(displayPublicQuestion.category as QuizCategory)}</span>
                      <div className="flex items-center gap-2">
                        {displayPublicQuestion.questionType === 'open_text' && (
                          <span className="text-fuchsia-300">
                            {qt.bigScreenWriteTag}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            void speakQuizItem(
                              activeEdition === 'tigrinya_kids' && lang !== 'ti' && publicQuestion
                                ? publicQuestion
                                : displayPublicQuestion
                            )
                          }
                          className="px-3 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-100 text-xs font-black cursor-pointer"
                        >
                          {qt.readAloudBtn}
                        </button>
                      </div>
                    </div>

                    {displayPublicQuestion.musicSongId && (() => {
                      const revealedSong =
                        phase === 'reveal'
                          ? MUSIC_BINGO_SONGS.find((s) => s.id === displayPublicQuestion.musicSongId)
                          : null;
                      return (
                        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/20 via-emerald-500/15 to-amber-500/20 border-2 border-amber-400/60 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="text-2xl">🔊</span>
                            <div>
                              <div className="text-xs sm:text-sm font-black text-amber-200 uppercase tracking-wider">
                                {phase === 'reveal' && revealedSong
                                  ? `${qt.songWasPrefix} «${revealedSong.title}» — ${revealedSong.artist} (${revealedSong.decade})`
                                  : qt.audioQuestionBanner}
                              </div>
                              {displayPublicQuestion.musicHint && (
                                <div className="text-xs sm:text-sm text-amber-100/90 font-semibold">
                                  {qt.hintPrefix} {displayPublicQuestion.musicHint}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    <h3 className="font-heading font-black text-lg sm:text-2xl lg:text-3xl text-white leading-snug break-words">
                      {displayPublicQuestion.question}
                    </h3>

                    <TigrinyaQuizVisual
                      imageKey={displayPublicQuestion.imageKey}
                      visualId={displayPublicQuestion.visualId}
                      visualBadge={displayPublicQuestion.visualBadge}
                      visualFidel={displayPublicQuestion.visualFidel}
                      audioPromptText={displayPublicQuestion.audioPromptText}
                      audioPromptLang={displayPublicQuestion.audioPromptLang}
                      revealAudioText={displayPublicQuestion.revealAudioText}
                      revealAudioLang={displayPublicQuestion.revealAudioLang}
                      isReveal={phase === 'reveal'}
                      listenButtonLabel={qt.listenTigrinyaBtn}
                      revealButtonLabel={qt.revealListenBtn}
                    />

                    {displayPublicQuestion.questionType === 'open_text' ? (
                      <div className="space-y-4">
                        {(snapshot?.showLiveAnswersOnScreen || phase === 'reveal') ? (
                          <div className="space-y-3">
                            <div className="text-xs font-bold text-slate-300">
                              {(snapshot?.liveOpenAnswers || []).length > 0
                                ? `${qt.submittedFromTeams} (${(snapshot?.liveOpenAnswers || []).length}):`
                                : qt.waitingTeamWrite}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                              {(snapshot?.liveOpenAnswers || []).map((entry) => {
                                const style = TEAM_STYLE[entry.teamColor] || TEAM_STYLE.red;
                                const isRevealed = phase === 'reveal';
                                return (
                                  <div
                                    key={entry.id}
                                    className={`p-4 rounded-2xl border-2 transition-all space-y-1.5 ${
                                      isRevealed && entry.isCorrect
                                        ? 'bg-emerald-500/25 border-emerald-400 scale-[1.02]'
                                        : `${style.bg} ${style.border}`
                                    }`}
                                  >
                                    <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                                      <span className="truncate">
                                        {style.icon} {entry.teamName} · {entry.submittedBy}
                                      </span>
                                      {isRevealed && entry.isCorrect && (
                                        <span className="text-emerald-300 font-black shrink-0">{qt.correctBadge}</span>
                                      )}
                                    </div>
                                    <div className="font-heading font-black text-lg sm:text-xl text-white break-words">
                                      «{entry.text}»
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div className="p-6 rounded-2xl bg-black/50 border border-fuchsia-400/30 text-center space-y-2">
                            <div className="text-3xl">🔒</div>
                            <div className="font-bold text-base text-white">
                              {qt.secretRoundLocked}
                            </div>
                            <div className="text-xs text-amber-300 font-mono font-bold">
                              {snapshot?.liveOpenAnswerCount || 0} {qt.answersReceivedSuffix}
                            </div>
                          </div>
                        )}

                        {phase === 'reveal' && (
                          <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 text-white">
                            <div className="text-xs font-bold text-emerald-300">{qt.rightAnswerHeader}</div>
                            <div className="font-heading font-black text-xl sm:text-2xl mt-0.5">
                              {displayPublicQuestion.options[0] || displayPublicQuestion.acceptedAnswers?.[0]}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {(displayPublicQuestion.readOptionsAloud || activeEdition === 'tigrinya_kids') &&
                          displayPublicQuestion.options.length > 0 && (
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                void speakQuizItem(
                                  activeEdition === 'tigrinya_kids' && lang !== 'ti' && publicQuestion
                                    ? publicQuestion
                                    : displayPublicQuestion,
                                  { optionsOnly: true }
                                )
                              }
                              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-amber-100 text-xs font-black cursor-pointer transition-colors"
                            >
                              {qt.readOptionsBtn}
                            </button>
                          </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
                          {displayPublicQuestion.options.map((opt, idx) => {
                            const isRevealed = phase === 'reveal';
                            const isCorrect = isRevealed && displayPublicQuestion.correctIndex === idx;
                            return (
                              <div
                                key={idx}
                                className={`p-3 sm:p-4 lg:p-5 rounded-xl sm:rounded-2xl border-2 text-sm sm:text-base lg:text-lg font-bold flex items-center justify-between gap-2.5 transition-all break-words ${
                                  isCorrect
                                    ? 'bg-emerald-500/25 border-emerald-400 text-white scale-[1.01]'
                                    : isRevealed
                                    ? 'bg-black/40 border-white/10 text-slate-400 opacity-70'
                                    : 'bg-white/5 border-white/20 text-white'
                                }`}
                              >
                                <span>
                                  <span className="font-mono text-amber-300 mr-2.5">{OPTION_LETTERS[idx]}.</span>
                                  {opt}
                                </span>
                                {isCorrect && <span className="text-emerald-300 font-black">{qt.correctBadge}</span>}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {phase === 'reveal' && displayPublicQuestion.wordplayJoke && (
                      <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/15 border border-amber-400/50 text-amber-100 text-sm sm:text-base font-medium leading-relaxed flex flex-wrap items-center justify-between gap-2">
                        <span>
                          <strong>{qt.eveningWordplayPrefix}</strong> {displayPublicQuestion.wordplayJoke}
                        </span>
                        <button
                          type="button"
                          onClick={() => sounds.speakText(displayPublicQuestion.wordplayJoke || '')}
                          className="px-3 py-1 rounded-lg bg-amber-400/25 hover:bg-amber-400/40 text-amber-100 text-xs font-bold cursor-pointer shrink-0"
                        >
                          {qt.readAnswerBtn}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {phase === 'finished' && (
                  <div className="py-8 text-center space-y-5">
                    <div className="text-5xl">🏆</div>
                    <h3 className="font-heading font-black text-2xl sm:text-3xl text-amber-300">
                      {qt.finishedHeadline}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
                      {sortedLeaderboard.map((team, rank) => {
                        const style = TEAM_STYLE[team.color];
                        return (
                          <div
                            key={team.id}
                            className={`p-4 rounded-2xl border ${style.bg} ${style.border} flex items-center justify-between`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono font-black text-lg text-amber-300">#{rank + 1}</span>
                              <span>{style.icon}</span>
                              <span className="font-bold text-white">{localizeQuizTeamName(team, lang)}</span>
                            </div>
                            <span className="font-mono tabular-nums font-black text-xl text-white">
                              {snapshot?.teamScores?.[team.id] || 0} {qt.pointsShort}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                </>
                )}

                {/* Team Live Score & Answered Bar */}
                <div
                  className={`grid gap-3 pt-2 border-t border-white/10 ${
                    teams.length > 6
                      ? 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-6'
                      : 'grid-cols-2 sm:grid-cols-4'
                  }`}
                >
                  {teams.map((team) => {
                    const style = TEAM_STYLE[team.color];
                    const answered = snapshot?.answeredTeamIds?.includes(team.id);
                    const score = snapshot?.teamScores?.[team.id] || 0;
                    return (
                      <div
                        key={team.id}
                        className={`p-3 rounded-xl border ${style.bg} ${style.border} flex flex-col justify-between gap-1`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="truncate">{style.icon} {localizeQuizTeamName(team, lang)}</span>
                          {phase === 'question' && (
                            <span className={answered ? 'text-emerald-300' : 'text-slate-400'}>
                              {answered ? '✓' : '…'}
                            </span>
                          )}
                        </div>
                        <div className="font-mono tabular-nums font-black text-lg text-white">
                          {score} {qt.pointsFull}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ===================================================== */}
          {/* VIEW 3: LAGSKJERM / MOBIL (Én skjerm per lag / Online) */}
          {/* ===================================================== */}
          {activeTab === 'team_play' && (
            <div className="max-w-xl mx-auto space-y-4">
              {/* Team Selector (allows picking which team this screen represents) */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-bold">
                    {isRemoteParticipant
                      ? `${qt.loggedInAsPrefix} ${quizService.getMyPlayerName()}`
                      : qt.chooseWhichTeamHint}
                  </span>
                  <span className="font-mono font-bold text-amber-300">{qt.codeLabel} {roomCode}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {teams.map((t) => {
                    const style = TEAM_STYLE[t.color];
                    const isSelected = myTeam.id === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          sounds.playClick();
                          quizService.setMyTeamId(t.id);
                          if (isRemoteParticipant) {
                            quizService.joinQuizWithCode(
                              roomCode,
                              quizService.getMyPlayerName() || 'Player',
                              t.id,
                              t.name,
                              t.color
                            );
                          }
                        }}
                        className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
                          isSelected
                            ? `${style.badge} border-white shadow-lg`
                            : `${style.bg} ${style.border} ${style.text} opacity-75 hover:opacity-100`
                        }`}
                      >
                        <span>{style.icon}</span>
                        <span className="truncate">{localizeQuizTeamName(t, lang)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {quizError && (
                <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500 text-rose-200 text-xs font-bold">
                  ⚠️ {quizError}
                </div>
              )}

              {/* Active Team Question / Wait Card */}
              <div className={`p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border-2 ${TEAM_STYLE[myTeam.color].bg} ${TEAM_STYLE[myTeam.color].border} space-y-3.5 sm:space-y-4 shadow-xl`}>
                <div className="flex items-center justify-between">
                  <div className="font-bold text-sm text-white flex items-center gap-2">
                    <span>{TEAM_STYLE[myTeam.color].icon}</span>
                    <span>{localizeQuizTeamName(myTeam, lang)}</span>
                    <span className="text-slate-300 font-mono tabular-nums">
                      · {snapshot?.teamScores?.[myTeam.id] || 0} {qt.pointsShort}
                    </span>
                  </div>
                  {(phase === 'question' || (snapshot?.mimeState?.active && snapshot.mimeState.status === 'acting')) && (
                    <div
                      className={`font-mono tabular-nums font-black text-xl ${
                        remainingSec <= 10 ? 'text-rose-300' : 'text-emerald-300'
                      }`}
                    >
                      ⏱️ {remainingSec}s
                    </div>
                  )}
                </div>

                {activeEdition === 'christmas' && snapshot?.mimeState?.active ? (
                  <div className="py-6 text-center space-y-3">
                    <div className="text-4xl">
                      {snapshot.mimeState.status === 'choosing'
                        ? '🤫'
                        : snapshot.mimeState.status === 'acting'
                          ? '🎭'
                          : snapshot.mimeState.guessedCorrect
                            ? '🎉'
                            : '⏰'}
                    </div>
                    <h4 className="font-heading font-black text-lg text-white">
                      {snapshot.mimeState.status === 'choosing'
                        ? `${snapshot.mimeState.activeTeamName} ${qt.mimeChoosingTitle}`
                        : snapshot.mimeState.status === 'acting'
                          ? `${snapshot.mimeState.activeTeamName} ${qt.mimeActingTitle} (${remainingSec}s)`
                          : `${qt.mimeWasTitle} «${translatedMimeCard?.word || snapshot.mimeState.word}»`}
                    </h4>
                    <p className="text-xs text-slate-300">
                      {snapshot.mimeState.status === 'acting'
                        ? snapshot.mimeState.activeTeamId === myTeam.id
                          ? qt.mimeActingMineDesc
                          : qt.mimeActingOtherDesc
                        : snapshot.mimeState.status === 'choosing'
                          ? qt.mimeTurnChooseDesc
                          : qt.mimeAfterRevealDesc}
                    </p>
                  </div>
                ) : (
                <>
                {phase === 'lobby' && (
                  <div className="py-8 text-center space-y-2">
                    <div className="text-4xl">⏳</div>
                    <h4 className="font-heading font-bold text-lg text-white">
                      {qt.teamLobbyTitle}
                    </h4>
                    <p className="text-xs text-slate-300">
                      {qt.teamLobbyDesc}
                    </p>
                  </div>
                )}

                {(phase === 'question' || phase === 'reveal') && displayPublicQuestion && (
                  <div className="space-y-4">
                    {phase === 'question' && (
                      <div className="w-full h-2.5 rounded-full bg-black/40 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-200 ${
                            remainingSec <= 10 ? 'bg-rose-400' : 'bg-emerald-400'
                          }`}
                          style={{ width: `${timeProgressPct}%` }}
                        />
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold">
                      <span className="text-amber-300">
                        {qt.questionOf
                          .replace(
                            '{cur}',
                            String(
                              Math.min(
                                (snapshot?.questionIndex ?? 0) + 1,
                                snapshot?.totalQuestions || effectiveTotalQuestions
                              )
                            )
                          )
                          .replace('{total}', String(snapshot?.totalQuestions || effectiveTotalQuestions))} · {getCategoryDisplayLabel(displayPublicQuestion.category as QuizCategory)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {displayPublicQuestion.questionType === 'open_text' && (
                          <span className="text-fuchsia-300">{qt.openTextTag}</span>
                        )}
                        {(!isTigrinyaCompactUi || effectiveAutoReadMode === 'all') ? (
                          <button
                            type="button"
                            onClick={() =>
                              void speakQuizItem(
                                activeEdition === 'tigrinya_kids' && lang !== 'ti' && publicQuestion
                                  ? publicQuestion
                                  : displayPublicQuestion
                              )
                            }
                            className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-100 text-[11px] font-black cursor-pointer"
                          >
                            {qt.readAloudBtn}
                          </button>
                        ) : (
                          <span className="px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-slate-400 text-[10px] font-bold">
                            {effectiveAutoReadMode === 'off' ? qt.autoReadOffBtn : qt.autoReadHostOnlyBtn}
                          </span>
                        )}
                      </div>
                    </div>

                    {displayPublicQuestion.musicSongId && (() => {
                      const revealedSong =
                        phase === 'reveal'
                          ? MUSIC_BINGO_SONGS.find((s) => s.id === displayPublicQuestion.musicSongId)
                          : null;
                      return (
                        <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-400/60 flex items-start gap-2.5">
                          <span className="text-xl shrink-0">🔊</span>
                          <div className="text-xs">
                            <div className="font-black text-amber-200 uppercase tracking-wide">
                              {phase === 'reveal' && revealedSong
                                ? `${qt.songWasPrefix} «${revealedSong.title}» — ${revealedSong.artist}`
                                : qt.audioQuestionBanner}
                            </div>
                            {displayPublicQuestion.musicHint && (
                              <div className="text-amber-100/90 mt-0.5 font-medium">
                                💡 {displayPublicQuestion.musicHint}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}

                    <h4 className="font-heading font-bold text-base sm:text-xl text-white leading-snug break-words">
                      {displayPublicQuestion.question}
                    </h4>

                    <TigrinyaQuizVisual
                      imageKey={displayPublicQuestion.imageKey}
                      visualId={displayPublicQuestion.visualId}
                      visualBadge={displayPublicQuestion.visualBadge}
                      visualFidel={displayPublicQuestion.visualFidel}
                      audioPromptText={displayPublicQuestion.audioPromptText}
                      audioPromptLang={displayPublicQuestion.audioPromptLang}
                      revealAudioText={displayPublicQuestion.revealAudioText}
                      revealAudioLang={displayPublicQuestion.revealAudioLang}
                      isReveal={phase === 'reveal'}
                      listenButtonLabel={qt.listenTigrinyaBtn}
                      revealButtonLabel={qt.revealListenBtn}
                      allowAudioPlayback={!isTigrinyaCompactUi || effectiveAutoReadMode === 'all'}
                      compact={!isTigrinyaCompactUi}
                    />

                    {displayPublicQuestion.questionType === 'open_text' ? (
                      <div className="space-y-3">
                        {phase === 'question' ? (
                          <form onSubmit={handleTeamOpenTextSubmit} className="space-y-2.5">
                            <input
                              type="text"
                              value={openTextInput}
                              onChange={(e) => {
                                setOpenTextInput(e.target.value);
                                if (openTextError) setOpenTextError(null);
                              }}
                              disabled={remainingSec <= 0}
                              maxLength={120}
                              placeholder={displayPublicQuestion.samplePlaceholder || qt.writePlaceholderFallback}
                              className="w-full px-4 py-3.5 rounded-xl bg-black/60 border-2 border-white/25 focus:border-amber-400 text-sm sm:text-base font-bold text-white outline-none disabled:opacity-60"
                            />
                            {openTextError && (
                              <div className="text-xs text-rose-300 font-bold">⚠️ {openTextError}</div>
                            )}
                            <button
                              type="submit"
                              disabled={remainingSec <= 0 || !openTextInput.trim()}
                              className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm cursor-pointer transition-colors disabled:opacity-50"
                            >
                              {submittedOpenText ? qt.updateAnswerBtn : qt.sendAnswerBtn}
                            </button>
                          </form>
                        ) : (
                          <div className="space-y-2.5">
                            <div
                              className={`p-4 rounded-xl border-2 ${
                                snapshot?.revealedAnswers?.[myTeam.id]?.isCorrect
                                  ? 'bg-emerald-500/25 border-emerald-400 text-white'
                                  : 'bg-black/45 border-white/20 text-slate-200'
                              }`}
                            >
                              <div className="text-xs text-slate-300">{qt.yourSubmittedAnswer}</div>
                              <div className="font-heading font-black text-base mt-0.5">
                                {snapshot?.revealedAnswers?.[myTeam.id]?.textAnswer ||
                                  submittedOpenText ||
                                  qt.noneSubmitted}
                              </div>
                              {snapshot?.revealedAnswers?.[myTeam.id]?.isCorrect && (
                                <div className="text-xs font-black text-emerald-300 mt-1">
                                  {qt.correctBadge}
                                </div>
                              )}
                            </div>
                            <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-400 text-white">
                              <div className="text-[11px] font-bold text-emerald-300">{qt.fasitBadge}:</div>
                              <div className="font-bold text-sm mt-0.5">
                                {displayPublicQuestion.options[0] || displayPublicQuestion.acceptedAnswers?.[0]}
                              </div>
                            </div>
                          </div>
                        )}

                        {phase === 'question' && remainingSec > 0 && submittedOpenText && (
                          <div className="text-xs text-emerald-300 font-bold text-center">
                            {qt.sentForTeamNotice
                              .replace('{team}', localizeQuizTeamName(myTeam, lang))
                              .replace('{text}', submittedOpenText)}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {(displayPublicQuestion.readOptionsAloud || activeEdition === 'tigrinya_kids') &&
                          displayPublicQuestion.options.length > 0 &&
                          (!isTigrinyaCompactUi || effectiveAutoReadMode === 'all') && (
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                void speakQuizItem(
                                  activeEdition === 'tigrinya_kids' && lang !== 'ti' && publicQuestion
                                    ? publicQuestion
                                    : displayPublicQuestion,
                                  { optionsOnly: true }
                                )
                              }
                              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-amber-100 text-xs font-black cursor-pointer transition-colors"
                            >
                              {qt.readOptionsBtn}
                            </button>
                          </div>
                        )}
                        {displayPublicQuestion.options.map((opt, idx) => {
                          const chosenIdx =
                            phase === 'reveal'
                              ? snapshot?.revealedAnswers?.[myTeam.id]?.optionIndex ?? localPickedOption
                              : localPickedOption ?? hostLocalChoice;
                          const isPicked = chosenIdx === idx;
                          const isRevealed = phase === 'reveal';
                          const isCorrect = isRevealed && displayPublicQuestion.correctIndex === idx;
                          const isWrongPick = isRevealed && isPicked && !isCorrect;

                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={phase !== 'question' || remainingSec <= 0}
                              onClick={() => handleTeamAnswer(idx)}
                              className={`w-full min-h-[48px] sm:min-h-[54px] p-3 sm:p-4 rounded-xl border-2 text-left font-bold text-sm sm:text-base flex items-center justify-between gap-2 transition-all cursor-pointer disabled:cursor-default break-words ${
                                isCorrect
                                  ? 'bg-emerald-500/30 border-emerald-400 text-white'
                                  : isWrongPick
                                  ? 'bg-rose-500/30 border-rose-400 text-rose-100'
                                  : isPicked
                                  ? 'bg-amber-400 text-slate-950 border-white shadow-lg'
                                  : 'bg-black/45 hover:bg-black/65 border-white/20 text-white'
                              }`}
                            >
                              <span>
                                <strong className="font-mono mr-2">{OPTION_LETTERS[idx]}.</strong>
                                {opt}
                              </span>
                              {isCorrect && <span className="text-xs font-black text-emerald-300">{qt.correctBadge}</span>}
                              {isWrongPick && <span className="text-xs font-black text-rose-300">{qt.wrongBadge}</span>}
                              {!isRevealed && isPicked && (
                                <span className="text-xs font-black">{qt.pickedBadge}</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {phase === 'question' && remainingSec <= 0 && (
                      <div className="p-3 rounded-xl bg-black/50 text-xs text-amber-200 font-bold text-center">
                        {qt.timeExpiredWaitNotice.replace('{sec}', String(effectiveDurationSec))}
                      </div>
                    )}

                    {displayPublicQuestion.questionType !== 'open_text' && phase === 'question' && remainingSec > 0 && localPickedOption !== null && (
                      <div className="text-xs text-emerald-300 font-bold text-center">
                        {qt.answerRegisteredNotice.replace('{team}', localizeQuizTeamName(myTeam, lang))}
                      </div>
                    )}

                    {phase === 'reveal' && displayPublicQuestion.wordplayJoke && (
                      <div className="p-3.5 rounded-xl bg-black/50 border border-amber-400/40 text-xs text-amber-100 leading-relaxed">
                        <strong>{qt.wordplayFasitPrefix}</strong> {displayPublicQuestion.wordplayJoke}
                      </div>
                    )}
                  </div>
                )}

                {phase === 'finished' && (
                  <div className="py-6 text-center space-y-3">
                    <div className="text-4xl">🏆</div>
                    <h4 className="font-heading font-black text-xl text-amber-300">
                      {qt.thanksTeamTitle} {localizeQuizTeamName(myTeam, lang)}!
                    </h4>
                    <div className="space-y-2 text-left">
                      {sortedLeaderboard.map((t, r) => (
                        <div
                          key={t.id}
                          className="p-2.5 rounded-xl bg-black/40 flex items-center justify-between text-xs font-bold"
                        >
                          <span>#{r + 1} {TEAM_STYLE[t.color].icon} {localizeQuizTeamName(t, lang)}</span>
                          <span className="font-mono tabular-nums text-amber-300">
                            {snapshot?.teamScores?.[t.id] || 0} {qt.pointsShort}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                </>
                )}
              </div>
            </div>
          )}

          {/* ===================================================== */}
          {/* VIEW 4: JOIN WITH CODE (DELTAKER / LAG)               */}
          {/* ===================================================== */}
          {activeTab === 'join' && (
            <div className="max-w-md mx-auto space-y-4">
              <form
                onSubmit={handleJoinSubmit}
                className="p-5 rounded-2xl bg-white/5 border border-white/15 space-y-4"
              >
                <div>
                  <h3 className="font-heading font-black text-base text-white">
                    {qt.joinTitle}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    {qt.joinSubtitle}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-amber-300 block mb-1">
                    {qt.joinCodeLabel}
                  </label>
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => {
                      setJoinCode(e.target.value.toUpperCase());
                      if (joinError) setJoinError(null);
                    }}
                    placeholder="4821"
                    maxLength={8}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/20 focus:border-amber-400 font-mono font-black text-lg text-center tracking-widest text-amber-200 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-amber-300 block mb-1">
                    {qt.joinNickLabel}
                  </label>
                  <input
                    type="text"
                    value={joinName}
                    onChange={(e) => {
                      setJoinName(e.target.value);
                      if (joinError) setJoinError(null);
                    }}
                    placeholder={qt.joinNickPlaceholder}
                    maxLength={24}
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/20 focus:border-amber-400 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-amber-300 block mb-1.5">
                    {qt.joinTableLabel}
                  </label>
                  <div className="grid grid-cols-4 gap-1.5 mb-2.5">
                    {Array.from({ length: 16 }, (_, idx) => idx + 1).map((num) => {
                      const active = selectedTableNumber === num;
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            setSelectedTableNumber(active ? null : num);
                          }}
                          className={`min-h-[40px] px-2 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                            active
                              ? 'bg-amber-400 text-slate-950 border-white font-black shadow'
                              : 'bg-black/45 text-amber-100 border-white/15 hover:border-amber-400/60'
                          }`}
                        >
                          {qt.tablePrefix} {num}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {DEFAULT_QUIZ_TEAMS.map((t) => {
                      const style = TEAM_STYLE[t.color];
                      const active = selectedTableNumber === null && joinTeamId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            setSelectedTableNumber(null);
                            setJoinTeamId(t.id);
                          }}
                          className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 transition-all ${
                            active
                              ? `${style.badge} border-white shadow`
                              : `${style.bg} ${style.border} ${style.text}`
                          }`}
                        >
                          <span>{style.icon}</span>
                          <span>{localizeQuizTeamName(t, lang)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    {qt.joinCustomTeamLabel}
                  </label>
                  <input
                    type="text"
                    value={customTeamName}
                    onChange={(e) => setCustomTeamName(e.target.value)}
                    placeholder={selectedTableNumber ? `${qt.tablePrefix} ${selectedTableNumber}` : qt.joinCustomPlaceholder}
                    maxLength={28}
                    className="w-full px-4 py-2 rounded-xl bg-black/60 border border-white/15 focus:border-amber-400 text-xs text-white outline-none"
                  />
                </div>

                {joinError && (
                  <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500 text-rose-200 text-xs font-bold">
                    ⚠️ {joinError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isJoining}
                  className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-sm cursor-pointer transition-colors disabled:opacity-60"
                >
                  {isJoining ? qt.joiningBtn : qt.joinBtn}
                </button>
              </form>

              {!hasFullPaid && (
                <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <span>{qt.hostPayPrompt}</span>
                  <button
                    type="button"
                    onClick={handleHostRequirePaid}
                    className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-xs cursor-pointer shrink-0"
                  >
                    {qt.hostPayBtn}
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
