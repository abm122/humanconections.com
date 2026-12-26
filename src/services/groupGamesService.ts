/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { socialSocket } from './socialSocket';
import { safeFetchJson } from './safeFetch';
import { TEAM_HINT_QUIZ_QUESTIONS, type HintQuizCategory } from '../data/teamHintQuizData';
import { STORY_TWISTER_THEMES } from '../data/storyTwisterData';
import { ESCAPE_ROOM_SCENARIOS } from '../data/escapeRoomData';
import {
  DEFAULT_GROUP_TEAMS,
  type GroupGameRoomState,
  type GroupGameType,
} from '../types/groupGames';

export interface GroupGameErrorPayload {
  message: string;
  redirectGameType?: GroupGameType;
  roomCode?: string;
}

export interface GroupGameLookupResult {
  exists: boolean;
  roomCode?: string;
  gameType?: GroupGameType;
  title?: string;
  hostName?: string;
  participantCount?: number;
}

function normalizeAnswer(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[«»"'.,!?():;]/g, '')
    .replace(/\s+/g, ' ');
}

function matchesAccepted(text: string, accepted: string[] = []): boolean {
  const norm = normalizeAnswer(text);
  if (!norm) return false;
  return accepted.some((ans) => {
    const clean = normalizeAnswer(ans);
    if (!clean) return false;
    return norm === clean || (clean.length >= 3 && norm.includes(clean));
  });
}

function getDefaultControls(scenarioId: string, stageIndex: number): Record<string, string | boolean> {
  const scenario = ESCAPE_ROOM_SCENARIOS.find((s) => s.id === scenarioId) || ESCAPE_ROOM_SCENARIOS[0];
  const stage = scenario?.stages?.[stageIndex];
  const out: Record<string, string | boolean> = {};
  if (!stage) return out;
  for (const panel of stage.rolePanels) {
    const ctrl = panel.interactiveControl;
    if (!ctrl) continue;
    out[ctrl.id] = ctrl.type === 'toggle' ? false : ctrl.options?.[0] || '';
  }
  return out;
}

function controlsMatch(
  required: Record<string, string | boolean> | undefined,
  current: Record<string, string | boolean>
): boolean {
  if (!required) return true;
  for (const [id, expected] of Object.entries(required)) {
    const actual = current[id];
    if (typeof expected === 'boolean') {
      if (Boolean(actual) !== expected) return false;
    } else if (String(actual || '').trim().toLowerCase() !== String(expected).trim().toLowerCase()) {
      return false;
    }
  }
  return true;
}

const GROUP_HOST_KEY_STORAGE = 'joypulse_group_host_key';
const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function cleanGroupRoomCode(raw: string): string {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8);
}

class GroupGamesService {
  private roomState: GroupGameRoomState | null = null;
  private isLocalMode = false;
  private stateListeners = new Set<(state: GroupGameRoomState | null) => void>();
  private errorListeners = new Set<(err: GroupGameErrorPayload) => void>();
  private syncTimer: ReturnType<typeof setInterval> | null = null;
  private hostKey: string | null = null;

  constructor() {
    socialSocket.on('groupgame:state', (payload) => {
      if (!payload || typeof payload !== 'object') return;
      const incoming = payload as GroupGameRoomState;
      this.isLocalMode = false;
      this.roomState = incoming;
      this.notifyState();
    });

    socialSocket.on('groupgame:error', (payload) => {
      if (!payload || typeof payload !== 'object') return;
      const err = payload as GroupGameErrorPayload;
      this.emitError(err);
    });

    socialSocket.on('connection:open', () => {
      this.stopFallbackPolling();
      if (!this.isLocalMode && this.roomState?.roomCode) {
        const profile = socialSocket.getProfile();
        socialSocket.send('groupgame:request_state', {
          roomCode: this.roomState.roomCode,
          clientId: profile.id,
          hostKey: this.getOrCreateHostKey(),
        });
      }
    });

    socialSocket.on('connection:change', (connected) => {
      if (connected) {
        this.stopFallbackPolling();
      } else if (!this.isLocalMode && this.roomState?.roomCode) {
        this.startFallbackPolling();
      }
    });
  }

  private emitError(err: GroupGameErrorPayload) {
    this.errorListeners.forEach((cb) => cb(err));
  }

  public getOrCreateHostKey(): string {
    if (this.hostKey) return this.hostKey;
    if (typeof window !== 'undefined') {
      try {
        const existing = window.sessionStorage.getItem(GROUP_HOST_KEY_STORAGE);
        if (existing && existing.length >= 8) {
          this.hostKey = existing;
          return existing;
        }
        const generated = `hk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
        window.sessionStorage.setItem(GROUP_HOST_KEY_STORAGE, generated);
        this.hostKey = generated;
        return generated;
      } catch {
        // ignore storage errors
      }
    }
    this.hostKey = `hk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    return this.hostKey;
  }

  public generateQuickRoomCode(): string {
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += ROOM_CODE_ALPHABET[Math.floor(Math.random() * ROOM_CODE_ALPHABET.length)];
    }
    return code;
  }

  private startFallbackPolling() {
    if (this.syncTimer || this.isLocalMode || !this.roomState?.roomCode || typeof window === 'undefined') {
      return;
    }
    this.syncTimer = setInterval(() => {
      if (this.isLocalMode || !this.roomState?.roomCode) {
        this.stopFallbackPolling();
        return;
      }
      if (socialSocket.getIsConnected()) {
        this.stopFallbackPolling();
        return;
      }
      const code = this.roomState.roomCode;
      const profile = socialSocket.getProfile();
      void safeFetchJson<{ exists: boolean; state?: GroupGameRoomState }>(
        `/api/group-games/state/${encodeURIComponent(code)}?viewerId=${encodeURIComponent(profile.id)}`,
        { cache: 'no-store' }
      )
        .then(({ ok, data }) => {
          if (!ok || !data?.exists || !data.state) return;
          if (!this.isLocalMode && this.roomState?.roomCode === code) {
            this.roomState = data.state;
            this.notifyState();
          }
        })
        .catch(() => {
          // ignore transient poll failures
        });
    }, 2500);
  }

  private stopFallbackPolling() {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
  }

  private notifyState() {
    this.stateListeners.forEach((cb) => cb(this.roomState));
  }

  public getState(): GroupGameRoomState | null {
    return this.roomState;
  }

  public isLocal(): boolean {
    return this.isLocalMode;
  }

  public subscribe(cb: (state: GroupGameRoomState | null) => void): () => void {
    this.stateListeners.add(cb);
    cb(this.roomState);
    return () => {
      this.stateListeners.delete(cb);
    };
  }

  public onError(cb: (err: GroupGameErrorPayload) => void): () => void {
    this.errorListeners.add(cb);
    return () => {
      this.errorListeners.delete(cb);
    };
  }

  public async lookupRoom(code: string): Promise<GroupGameLookupResult> {
    const clean = cleanGroupRoomCode(code);
    if (clean.length < 3) return { exists: false };
    try {
      const { ok, data } = await safeFetchJson<GroupGameLookupResult>(`/api/group-games/lookup/${encodeURIComponent(clean)}`, {
        cache: 'no-store',
      });
      if (!ok || !data?.exists) return { exists: false };
      return data;
    } catch {
      return { exists: false };
    }
  }

  public async createLiveRoom(
    gameType: GroupGameType,
    options: {
      roomCode?: string;
      hostName?: string;
      category?: HintQuizCategory;
      roundDurationSec?: number;
      totalRounds?: number;
      themeId?: string;
      turnDurationSec?: number;
      maxTurns?: number;
      scenarioId?: string;
      lengthMode?: 'full' | 'quick';
      isTimed?: boolean;
    } = {}
  ): Promise<boolean> {
    this.isLocalMode = false;
    this.stopFallbackPolling();
    const profile = socialSocket.getProfile();
    const hostKey = this.getOrCreateHostKey();
    const cleanedRequested = options.roomCode ? cleanGroupRoomCode(options.roomCode) : '';
    if (cleanedRequested && cleanedRequested.length < 3) {
      this.emitError({ message: 'Romkoden må være mellom 3 og 8 tegn (bokstaver/tall), eller stå tom for automatisk kode.' });
      return false;
    }
    const payload = {
      ...options,
      roomCode: cleanedRequested || undefined,
      gameType,
      clientId: profile.id,
      hostKey,
      hostName: options.hostName?.trim() || profile.name,
      hostColor: profile.color,
    };

    try {
      const { ok, status, data } = await safeFetchJson<{
        success?: boolean;
        roomCode?: string;
        state?: GroupGameRoomState;
        notice?: string;
        message?: string;
      }>('/api/group-games/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        cache: 'no-store',
      });

      if (ok && data?.success && data.state) {
        this.roomState = data.state;
        this.notifyState();
        socialSocket.send('groupgame:request_state', {
          roomCode: data.roomCode || data.state.roomCode,
          clientId: profile.id,
          hostKey,
        });
        if (!socialSocket.getIsConnected()) {
          this.startFallbackPolling();
        }
        if (data.notice) {
          this.emitError({ message: data.notice });
        }
        return true;
      }

      if (status > 0) {
        this.emitError({
          message: data?.message || 'Kunne ikke opprette rommet akkurat nå. Prøv igjen.',
        });
        return false;
      }
    } catch {
      // fall through to WS fallback below
    }

    socialSocket.send('groupgame:create', payload);
    return true;
  }

  public async joinLiveRoom(
    roomCode: string,
    playerName: string,
    expectedGameType?: GroupGameType,
    teamId?: string
  ): Promise<boolean> {
    this.isLocalMode = false;
    this.stopFallbackPolling();
    const clean = cleanGroupRoomCode(roomCode);
    if (clean.length < 3) {
      this.emitError({ message: 'Skriv inn en gyldig romkode (3–8 tegn, bokstaver eller tall).' });
      return false;
    }
    const profile = socialSocket.getProfile();
    const resolvedName = playerName.trim() || profile.name;
    socialSocket.updateProfile(resolvedName);
    const payload = {
      roomCode: clean,
      clientId: profile.id,
      playerName: resolvedName,
      playerColor: profile.color,
      expectedGameType,
      teamId,
    };

    try {
      const { ok, status, data } = await safeFetchJson<{
        success?: boolean;
        roomCode?: string;
        state?: GroupGameRoomState;
        message?: string;
        redirectGameType?: GroupGameType;
      }>('/api/group-games/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        cache: 'no-store',
      });

      if (ok && data?.success && data.state) {
        this.roomState = data.state;
        this.notifyState();
        socialSocket.send('groupgame:request_state', {
          roomCode: data.roomCode || clean,
          clientId: profile.id,
          hostKey: this.getOrCreateHostKey(),
        });
        if (!socialSocket.getIsConnected()) {
          this.startFallbackPolling();
        }
        return true;
      }

      if (status > 0) {
        this.emitError({
          message: data?.message || `Fant ikke noe aktivt rom med kode «${clean}». Sjekk at arrangøren har åpnet rommet.`,
          redirectGameType: data?.redirectGameType,
          roomCode: data?.roomCode || clean,
        });
        return false;
      }
    } catch {
      // fall through to WS fallback below
    }

    socialSocket.send('groupgame:join', payload);
    return true;
  }

  public startLocalRoom(
    gameType: GroupGameType,
    options: {
      hostName?: string;
      category?: HintQuizCategory;
      roundDurationSec?: number;
      totalRounds?: number;
      themeId?: string;
      turnDurationSec?: number;
      maxTurns?: number;
      scenarioId?: string;
      lengthMode?: 'full' | 'quick';
      isTimed?: boolean;
    } = {}
  ) {
    this.stopFallbackPolling();
    this.isLocalMode = true;
    const profile = socialSocket.getProfile();
    const hostName = options.hostName?.trim() || profile.name || 'Lokal gruppe';
    const base: GroupGameRoomState = {
      roomCode: 'LOKAL',
      gameType,
      hostId: profile.id,
      hostName,
      participants: [
        {
          id: profile.id,
          name: hostName,
          color: profile.color,
          teamId: DEFAULT_GROUP_TEAMS[0].id,
          roleIndex: 0,
          isHost: true,
          joinedAt: Date.now(),
        },
      ],
      chat: [],
      serverNow: Date.now(),
    };

    if (gameType === 'hint_quiz') {
      base.hintQuiz = {
        category: options.category || 'all',
        phase: 'lobby',
        roundNumber: 0,
        totalRounds: options.totalRounds || 8,
        roundDurationSec: options.roundDurationSec || 60,
        roundStartedAt: 0,
        currentQuestionId: null,
        teams: DEFAULT_GROUP_TEAMS.map((t) => ({ ...t })),
        teamScores: {
          'team-red': 0,
          'team-blue': 0,
          'team-emerald': 0,
          'team-amber': 0,
        },
        teamAnswers: {},
        usedQuestionIds: [],
      };
    } else if (gameType === 'story_twister') {
      const theme = STORY_TWISTER_THEMES.find((t) => t.id === options.themeId) || STORY_TWISTER_THEMES[0];
      base.storyTwister = {
        themeId: theme.id,
        phase: 'lobby',
        turnDurationSec: options.turnDurationSec || 60,
        turnStartedAt: 0,
        turnIndex: 0,
        maxTurns: options.maxTurns || 6,
        activePlayerId: profile.id,
        activePlayerName: hostName,
        activeFactCardId: null,
        entries: [],
      };
    } else if (gameType === 'iq_test') {
      const lengthMode: 'full' | 'quick' = options.lengthMode === 'quick' ? 'quick' : 'full';
      const isTimed = options.isTimed !== false;
      const totalQuestions = lengthMode === 'quick' ? 10 : 18;
      const durationSec = lengthMode === 'quick' ? 15 * 60 : 25 * 60;
      base.iqTest = {
        lengthMode,
        isTimed,
        phase: 'lobby',
        startedAt: 0,
        totalQuestions,
        durationSec,
        submissions: {},
      };
    } else {
      const scenario = ESCAPE_ROOM_SCENARIOS.find((s) => s.id === options.scenarioId) || ESCAPE_ROOM_SCENARIOS[0];
      base.escapeRoom = {
        scenarioId: scenario.id,
        phase: 'lobby',
        durationSec: scenario.durationMinutes * 60,
        startedAt: 0,
        finishedAt: null,
        currentStageIndex: 0,
        controlStates: getDefaultControls(scenario.id, 0),
        hintsUnlocked: {},
        solvedStages: [],
        lastAttemptFeedback: null,
      };
    }

    this.roomState = base;
    this.notifyState();
  }

  public leaveRoom() {
    this.stopFallbackPolling();
    if (!this.isLocalMode && this.roomState?.roomCode) {
      socialSocket.send('groupgame:leave', {
        roomCode: this.roomState.roomCode,
        clientId: socialSocket.getProfile().id,
      });
    }
    this.isLocalMode = false;
    this.roomState = null;
    this.notifyState();
  }

  public setTeam(teamId: string, targetUserId?: string) {
    if (!this.roomState) return;
    if (this.isLocalMode) {
      const uid = targetUserId || socialSocket.getProfile().id;
      this.roomState = {
        ...this.roomState,
        participants: this.roomState.participants.map((p) => (p.id === uid ? { ...p, teamId } : p)),
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:set_team', {
      roomCode: this.roomState.roomCode,
      teamId,
      targetUserId,
      clientId: socialSocket.getProfile().id,
      hostKey: this.getOrCreateHostKey(),
    });
  }

  public claimRole(roleIndex: 0 | 1 | 2 | 3) {
    if (!this.roomState) return;
    if (this.isLocalMode) {
      const uid = socialSocket.getProfile().id;
      this.roomState = {
        ...this.roomState,
        participants: this.roomState.participants.map((p) => (p.id === uid ? { ...p, roleIndex } : p)),
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:claim_role', {
      roomCode: this.roomState.roomCode,
      roleIndex,
    });
  }

  public sendChat(
    text: string,
    scope: 'all' | 'team' = 'all',
    audio?: { audioDataUrl: string; audioDurationSec: number }
  ) {
    if (!this.roomState || (!text.trim() && !audio)) return;
    if (this.isLocalMode) {
      const profile = socialSocket.getProfile();
      const me = this.roomState.participants.find((p) => p.id === profile.id) || this.roomState.participants[0];
      this.roomState = {
        ...this.roomState,
        chat: [
          ...this.roomState.chat,
          {
            id: `lchat-${Date.now()}`,
            senderId: me.id,
            senderName: me.name,
            senderColor: me.color,
            teamId: me.teamId,
            scope,
            text: audio ? (text.trim().slice(0, 320) || '🎙️ Talemelding') : text.trim().slice(0, 320),
            ...(audio ? { audioDataUrl: audio.audioDataUrl, audioDurationSec: audio.audioDurationSec } : {}),
            timestamp: Date.now(),
          },
        ].slice(-60),
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:chat', {
      roomCode: this.roomState.roomCode,
      text: text.trim().slice(0, 320),
      scope,
      ...(audio ? { audioDataUrl: audio.audioDataUrl, audioDurationSec: audio.audioDurationSec } : {}),
    });
  }

  public muteParticipant(targetUserId: string, targetUserName: string, muted: boolean) {
    if (!this.roomState || this.isLocalMode) return;
    socialSocket.muteUser(targetUserId, {
      muted,
      roomId: `gg-${this.roomState.roomCode}`,
      targetUserName,
    });
  }

  // ---- Hint-Quiz Methods ----
  public configureHintQuiz(config: { category?: HintQuizCategory; roundDurationSec?: number; totalRounds?: number }) {
    if (!this.roomState?.hintQuiz) return;
    if (this.isLocalMode) {
      this.roomState = {
        ...this.roomState,
        hintQuiz: {
          ...this.roomState.hintQuiz,
          ...config,
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:hq_configure', {
      roomCode: this.roomState.roomCode,
      hostKey: this.getOrCreateHostKey(),
      clientId: socialSocket.getProfile().id,
      ...config,
    });
  }

  public startHintQuizRound(questionId?: string) {
    if (!this.roomState?.hintQuiz) return;
    if (this.isLocalMode) {
      const hq = this.roomState.hintQuiz;
      const nextRound = hq.roundNumber + 1;
      if (nextRound > hq.totalRounds && !questionId) {
        this.roomState = {
          ...this.roomState,
          hintQuiz: { ...hq, phase: 'finished' },
        };
        this.notifyState();
        return;
      }
      const pool =
        hq.category === 'all'
          ? TEAM_HINT_QUIZ_QUESTIONS
          : TEAM_HINT_QUIZ_QUESTIONS.filter((q) => q.category === hq.category);
      const unused = pool.filter((q) => !hq.usedQuestionIds.includes(q.id));
      const candidates = unused.length > 0 ? unused : pool;
      const picked = questionId
        ? TEAM_HINT_QUIZ_QUESTIONS.find((q) => q.id === questionId) || candidates[0]
        : candidates[Math.floor(Math.random() * candidates.length)];
      if (!picked) return;
      this.roomState = {
        ...this.roomState,
        hintQuiz: {
          ...hq,
          phase: 'playing',
          roundNumber: nextRound,
          roundStartedAt: Date.now(),
          currentQuestionId: picked.id,
          teamAnswers: {},
          usedQuestionIds: [...hq.usedQuestionIds, picked.id],
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:hq_start_round', {
      roomCode: this.roomState.roomCode,
      hostKey: this.getOrCreateHostKey(),
      clientId: socialSocket.getProfile().id,
      questionId,
    });
  }

  public submitHintQuizAnswer(payload: { optionIndex?: number; answerText?: string; teamIdOverride?: string }) {
    if (!this.roomState?.hintQuiz) return;
    if (this.isLocalMode) {
      const hq = this.roomState.hintQuiz;
      if (hq.phase !== 'playing' || !hq.currentQuestionId) return;
      const q = TEAM_HINT_QUIZ_QUESTIONS.find((x) => x.id === hq.currentQuestionId);
      if (!q) return;
      const me = this.roomState.participants[0];
      const teamId = payload.teamIdOverride || me.teamId;
      const teamDef = hq.teams.find((t) => t.id === teamId) || hq.teams[0];
      const optionIndex = typeof payload.optionIndex === 'number' ? payload.optionIndex : null;
      const answerText = optionIndex !== null ? q.options[optionIndex] : (payload.answerText || '').trim();
      if (!answerText) return;
      const isCorrect =
        optionIndex !== null ? optionIndex === q.correctIndex : matchesAccepted(answerText, q.acceptedAnswers);
      const elapsed = Math.max(0, (Date.now() - hq.roundStartedAt) / 1000);
      const speedBonus = isCorrect ? Math.max(0, Math.round(((hq.roundDurationSec - elapsed) / hq.roundDurationSec) * 40)) : 0;
      const points = isCorrect ? 100 + speedBonus : 0;
      this.roomState = {
        ...this.roomState,
        hintQuiz: {
          ...hq,
          phase: 'reveal',
          teamScores: {
            ...hq.teamScores,
            [teamId]: (hq.teamScores[teamId] || 0) + points,
          },
          teamAnswers: {
            ...hq.teamAnswers,
            [teamId]: {
              teamId,
              teamName: teamDef.name,
              submittedBy: me.name,
              answerText,
              optionIndex,
              isCorrect,
              pointsAwarded: points,
              submittedAt: Date.now(),
            },
          },
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:hq_submit_answer', {
      roomCode: this.roomState.roomCode,
      ...payload,
    });
  }

  public revealHintQuiz() {
    if (!this.roomState?.hintQuiz) return;
    if (this.isLocalMode) {
      this.roomState = {
        ...this.roomState,
        hintQuiz: { ...this.roomState.hintQuiz, phase: 'reveal' },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:hq_reveal', {
      roomCode: this.roomState.roomCode,
      hostKey: this.getOrCreateHostKey(),
      clientId: socialSocket.getProfile().id,
    });
  }

  public resetHintQuiz(finishOnly = false) {
    if (!this.roomState?.hintQuiz) return;
    if (this.isLocalMode) {
      const hq = this.roomState.hintQuiz;
      this.roomState = {
        ...this.roomState,
        hintQuiz: finishOnly
          ? { ...hq, phase: 'finished' }
          : {
              ...hq,
              phase: 'lobby',
              roundNumber: 0,
              currentQuestionId: null,
              teamAnswers: {},
              usedQuestionIds: [],
              teamScores: { 'team-red': 0, 'team-blue': 0, 'team-emerald': 0, 'team-amber': 0 },
            },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:hq_reset', {
      roomCode: this.roomState.roomCode,
      finishOnly,
      hostKey: this.getOrCreateHostKey(),
      clientId: socialSocket.getProfile().id,
    });
  }

  // ---- Story-Twister Methods ----
  public configureStoryTwister(config: { themeId?: string; turnDurationSec?: number; maxTurns?: number }) {
    if (!this.roomState?.storyTwister) return;
    if (this.isLocalMode) {
      this.roomState = {
        ...this.roomState,
        storyTwister: { ...this.roomState.storyTwister, ...config },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:st_configure', {
      roomCode: this.roomState.roomCode,
      hostKey: this.getOrCreateHostKey(),
      clientId: socialSocket.getProfile().id,
      ...config,
    });
  }

  public startStoryTwister() {
    if (!this.roomState?.storyTwister) return;
    if (this.isLocalMode) {
      const me = this.roomState.participants[0];
      this.roomState = {
        ...this.roomState,
        storyTwister: {
          ...this.roomState.storyTwister,
          phase: 'writing',
          turnIndex: 0,
          turnStartedAt: Date.now(),
          activePlayerId: me.id,
          activePlayerName: 'Tur 1 · Gruppe / Deltaker',
          activeFactCardId: null,
          entries: [],
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:st_start', {
      roomCode: this.roomState.roomCode,
      hostKey: this.getOrCreateHostKey(),
      clientId: socialSocket.getProfile().id,
    });
  }

  public submitStoryTwisterEntry(payload: {
    text: string;
    imageDataUrl?: string;
    imageMode?: 'sketch' | 'photo';
    authorNameOverride?: string;
  }) {
    if (!this.roomState?.storyTwister) return;
    if (this.isLocalMode) {
      const st = this.roomState.storyTwister;
      if (st.phase !== 'writing') return;
      const theme = STORY_TWISTER_THEMES.find((t) => t.id === st.themeId) || STORY_TWISTER_THEMES[0];
      const activeCard = st.activeFactCardId
        ? theme.factCards.find((fc) => fc.id === st.activeFactCardId) || null
        : null;
      const cleanText = payload.text.trim().slice(0, 420);
      if (!cleanText && !payload.imageDataUrl) return;
      const matchedKeywords = activeCard
        ? activeCard.suggestedKeywords.filter((kw) => cleanText.toLowerCase().includes(kw.toLowerCase()))
        : [];
      const me = this.roomState.participants[0];
      const nextTurn = st.turnIndex + 1;
      const nextCard = nextTurn < st.maxTurns ? theme.factCards[(nextTurn - 1) % theme.factCards.length] || null : null;
      this.roomState = {
        ...this.roomState,
        storyTwister: {
          ...st,
          turnIndex: nextTurn,
          turnStartedAt: Date.now(),
          phase: nextTurn >= st.maxTurns ? 'finished' : 'writing',
          activeFactCardId: nextCard ? nextCard.id : null,
          activePlayerName: nextTurn >= st.maxTurns ? null : `Tur ${nextTurn + 1} · Neste person/gruppe`,
          entries: [
            ...st.entries,
            {
              id: `ste-${Date.now()}`,
              turnNumber: st.turnIndex + 1,
              authorId: me.id,
              authorName: payload.authorNameOverride?.trim() || `Deltaker ${st.turnIndex + 1}`,
              authorColor: ['#f59e0b', '#06b6d4', '#10b981', '#ec4899', '#8b5cf6', '#ef4444'][st.turnIndex % 6],
              text: cleanText || '(Visuelt bidrag uten tekst)',
              imageDataUrl: payload.imageDataUrl,
              imageMode: payload.imageMode,
              factCardUsed: activeCard,
              matchedKeywords,
              createdAt: Date.now(),
            },
          ],
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:st_submit_entry', {
      roomCode: this.roomState.roomCode,
      ...payload,
    });
  }

  public resetStoryTwister(finishOnly = false) {
    if (!this.roomState?.storyTwister) return;
    if (this.isLocalMode) {
      this.roomState = {
        ...this.roomState,
        storyTwister: {
          ...this.roomState.storyTwister,
          phase: finishOnly ? 'finished' : 'lobby',
          ...(finishOnly ? {} : { turnIndex: 0, turnStartedAt: 0, activeFactCardId: null, entries: [] }),
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:st_reset', {
      roomCode: this.roomState.roomCode,
      finishOnly,
      hostKey: this.getOrCreateHostKey(),
      clientId: socialSocket.getProfile().id,
    });
  }

  // ---- Escape Room Methods ----
  public configureEscapeRoom(scenarioId: string) {
    if (!this.roomState?.escapeRoom) return;
    if (this.isLocalMode) {
      const scenario = ESCAPE_ROOM_SCENARIOS.find((s) => s.id === scenarioId) || ESCAPE_ROOM_SCENARIOS[0];
      this.roomState = {
        ...this.roomState,
        escapeRoom: {
          scenarioId: scenario.id,
          phase: 'lobby',
          durationSec: scenario.durationMinutes * 60,
          startedAt: 0,
          finishedAt: null,
          currentStageIndex: 0,
          controlStates: getDefaultControls(scenario.id, 0),
          hintsUnlocked: {},
          solvedStages: [],
          lastAttemptFeedback: null,
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:er_configure', {
      roomCode: this.roomState.roomCode,
      hostKey: this.getOrCreateHostKey(),
      clientId: socialSocket.getProfile().id,
      scenarioId,
    });
  }

  public startEscapeRoom() {
    if (!this.roomState?.escapeRoom) return;
    if (this.isLocalMode) {
      const er = this.roomState.escapeRoom;
      const scenario = ESCAPE_ROOM_SCENARIOS.find((s) => s.id === er.scenarioId) || ESCAPE_ROOM_SCENARIOS[0];
      this.roomState = {
        ...this.roomState,
        escapeRoom: {
          scenarioId: scenario.id,
          phase: 'playing',
          durationSec: scenario.durationMinutes * 60,
          startedAt: Date.now(),
          finishedAt: null,
          currentStageIndex: 0,
          controlStates: getDefaultControls(scenario.id, 0),
          hintsUnlocked: {},
          solvedStages: [],
          lastAttemptFeedback: null,
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:er_start', {
      roomCode: this.roomState.roomCode,
      hostKey: this.getOrCreateHostKey(),
      clientId: socialSocket.getProfile().id,
    });
  }

  public setEscapeControl(controlId: string, value: boolean | string) {
    if (!this.roomState?.escapeRoom) return;
    if (this.isLocalMode) {
      const er = this.roomState.escapeRoom;
      if (er.phase !== 'playing') return;
      this.roomState = {
        ...this.roomState,
        escapeRoom: {
          ...er,
          controlStates: {
            ...er.controlStates,
            [controlId]: value,
          },
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:er_set_control', {
      roomCode: this.roomState.roomCode,
      controlId,
      value,
    });
  }

  public submitEscapeStage(answer: string) {
    if (!this.roomState?.escapeRoom) return;
    if (this.isLocalMode) {
      const er = this.roomState.escapeRoom;
      if (er.phase !== 'playing') return;
      const scenario = ESCAPE_ROOM_SCENARIOS.find((s) => s.id === er.scenarioId) || ESCAPE_ROOM_SCENARIOS[0];
      const stage = scenario.stages[er.currentStageIndex];
      if (!stage) return;
      const byName = this.roomState.participants[0]?.name || 'Gruppa';

      if (!controlsMatch(stage.requiredControlStates, er.controlStates)) {
        this.roomState = {
          ...this.roomState,
          escapeRoom: {
            ...er,
            lastAttemptFeedback: {
              success: false,
              message: 'Bryterne eller innstillingene på de fire skjermene stemmer ikke overens ennå!',
              byName,
              timestamp: Date.now(),
            },
          },
        };
        this.notifyState();
        return;
      }

      if (!matchesAccepted(answer, stage.acceptedAnswers)) {
        this.roomState = {
          ...this.roomState,
          escapeRoom: {
            ...er,
            lastAttemptFeedback: {
              success: false,
              message: `Koden/svaret "${answer || '—'}" stemmer ikke. Sjekk ledetrådene på alle fire stasjoner!`,
              byName,
              timestamp: Date.now(),
            },
          },
        };
        this.notifyState();
        return;
      }

      const nextStageIdx = er.currentStageIndex + 1;
      const isDone = nextStageIdx >= scenario.stages.length;
      this.roomState = {
        ...this.roomState,
        escapeRoom: {
          ...er,
          solvedStages: Array.from(new Set([...er.solvedStages, er.currentStageIndex])),
          lastAttemptFeedback: {
            success: true,
            message: stage.solvedNarration,
            byName,
            timestamp: Date.now(),
          },
          phase: isDone ? 'escaped' : 'playing',
          finishedAt: isDone ? Date.now() : null,
          currentStageIndex: isDone ? er.currentStageIndex : nextStageIdx,
          controlStates: isDone
            ? er.controlStates
            : { ...er.controlStates, ...getDefaultControls(scenario.id, nextStageIdx) },
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:er_submit_stage', {
      roomCode: this.roomState.roomCode,
      answer,
    });
  }

  public unlockEscapeHint() {
    if (!this.roomState?.escapeRoom) return;
    if (this.isLocalMode) {
      const er = this.roomState.escapeRoom;
      const cur = er.hintsUnlocked[er.currentStageIndex] || 0;
      if (cur >= 2) return;
      this.roomState = {
        ...this.roomState,
        escapeRoom: {
          ...er,
          hintsUnlocked: { ...er.hintsUnlocked, [er.currentStageIndex]: cur + 1 },
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:er_unlock_hint', { roomCode: this.roomState.roomCode });
  }

  public resetEscapeRoom(failedOnly = false) {
    if (!this.roomState?.escapeRoom) return;
    if (this.isLocalMode) {
      const er = this.roomState.escapeRoom;
      const scenario = ESCAPE_ROOM_SCENARIOS.find((s) => s.id === er.scenarioId) || ESCAPE_ROOM_SCENARIOS[0];
      this.roomState = {
        ...this.roomState,
        escapeRoom: {
          scenarioId: scenario.id,
          phase: failedOnly ? 'failed' : 'lobby',
          durationSec: scenario.durationMinutes * 60,
          startedAt: 0,
          finishedAt: failedOnly ? Date.now() : null,
          currentStageIndex: 0,
          controlStates: getDefaultControls(scenario.id, 0),
          hintsUnlocked: {},
          solvedStages: [],
          lastAttemptFeedback: null,
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:er_reset', {
      roomCode: this.roomState.roomCode,
      failedOnly,
      hostKey: this.getOrCreateHostKey(),
      clientId: socialSocket.getProfile().id,
    });
  }

  // ==================== AVANSERT IQ-TEST ====================
  public configureIqTest(options: { lengthMode?: 'full' | 'quick'; isTimed?: boolean }) {
    if (!this.roomState?.iqTest) return;
    if (this.isLocalMode) {
      const nextMode = options.lengthMode ?? this.roomState.iqTest.lengthMode;
      const nextTimed = typeof options.isTimed === 'boolean' ? options.isTimed : this.roomState.iqTest.isTimed;
      this.roomState = {
        ...this.roomState,
        iqTest: {
          ...this.roomState.iqTest,
          lengthMode: nextMode,
          isTimed: nextTimed,
          totalQuestions: nextMode === 'quick' ? 10 : 18,
          durationSec: nextMode === 'quick' ? 15 * 60 : 25 * 60,
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:iq_configure', {
      roomCode: this.roomState.roomCode,
      hostKey: this.getOrCreateHostKey(),
      clientId: socialSocket.getProfile().id,
      ...options,
    });
  }

  public startIqTest() {
    if (!this.roomState?.iqTest) return;
    if (this.isLocalMode) {
      this.roomState = {
        ...this.roomState,
        iqTest: {
          ...this.roomState.iqTest,
          phase: 'playing',
          startedAt: Date.now(),
          submissions: {},
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:iq_start', {
      roomCode: this.roomState.roomCode,
      hostKey: this.getOrCreateHostKey(),
      clientId: socialSocket.getProfile().id,
    });
  }

  public submitIqTestProgress(payload: {
    name?: string;
    answeredCount: number;
    rawCorrect: number;
    estimatedIq: number;
    percent: number;
    elapsedSeconds: number;
    finished: boolean;
  }) {
    if (!this.roomState?.iqTest) return;
    const profile = socialSocket.getProfile();
    if (this.isLocalMode) {
      const totalQuestions = this.roomState.iqTest.totalQuestions;
      this.roomState = {
        ...this.roomState,
        iqTest: {
          ...this.roomState.iqTest,
          submissions: {
            ...this.roomState.iqTest.submissions,
            [profile.id]: {
              participantId: profile.id,
              name: payload.name || profile.name,
              color: profile.color,
              answeredCount: payload.answeredCount,
              totalQuestions,
              rawCorrect: payload.rawCorrect,
              estimatedIq: payload.estimatedIq,
              percent: payload.percent,
              elapsedSeconds: payload.elapsedSeconds,
              finished: payload.finished,
              updatedAt: Date.now(),
            },
          },
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:iq_progress', {
      roomCode: this.roomState.roomCode,
      ...payload,
    });
  }

  public resetIqTest() {
    if (!this.roomState?.iqTest) return;
    if (this.isLocalMode) {
      this.roomState = {
        ...this.roomState,
        iqTest: {
          ...this.roomState.iqTest,
          phase: 'lobby',
          startedAt: 0,
          submissions: {},
        },
      };
      this.notifyState();
      return;
    }
    socialSocket.send('groupgame:iq_reset', {
      roomCode: this.roomState.roomCode,
      hostKey: this.getOrCreateHostKey(),
      clientId: socialSocket.getProfile().id,
    });
  }
}

export const groupGamesService = new GroupGamesService();
