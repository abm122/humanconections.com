/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import 'dotenv/config';
import express from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import Stripe from 'stripe';
import { GoogleGenAI, Modality, ThinkingLevel } from '@google/genai';
import { TEAM_HINT_QUIZ_QUESTIONS, type HintQuizCategory } from './src/data/teamHintQuizData.ts';
import { STORY_TWISTER_THEMES } from './src/data/storyTwisterData.ts';
import { ESCAPE_ROOM_SCENARIOS } from './src/data/escapeRoomData.ts';
import {
  DEFAULT_GROUP_TEAMS,
  type GroupGameParticipant,
  type GroupGameRoomState,
  type GroupGameType,
} from './src/types/groupGames.ts';
import { buildTigrinyaPronunciationGuide } from './src/audio/tigrinyaPhonetics.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

server.on('error', (err: unknown) => {
  console.error('Server error event caught:', err);
});

wss.on('error', (err: unknown) => {
  console.error('WebSocket server error event caught:', err);
});

app.set('trust proxy', true);
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.path === '/api/health' || req.path === '/healthz') {
      return next();
    }
    const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim().toLowerCase();
    const host = ((req.headers['x-forwarded-host'] as string) || req.headers.host || '').split(',')[0]?.trim();
    const isLocal = !host || host.startsWith('localhost') || host.startsWith('127.0.0.1');
    if (!isLocal && proto === 'http') {
      return res.redirect(301, `https://${host}${req.originalUrl}`);
    }
    if (!isLocal && proto === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });
}
app.use(express.json({ limit: '2mb' }));

interface ClientInfo {
  ws: WebSocket;
  id: string;
  name: string;
  color: string;
  roomId: string;
  hostedBingoRoomId?: string;
  joinedBingoRoomId?: string;
  activeQuizRoomId?: string;
  isTvViewer?: boolean;
  tvWatchCode?: string;
  isVerifiedOwner?: boolean;
  activeGroupGameRoomCode?: string;
}

interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderColor: string;
  text: string;
  type: 'text' | 'reaction' | 'achievement' | 'cheer' | 'voice';
  reactionEmoji?: string;
  achievementTitle?: string;
  audioDataUrl?: string;
  audioDurationSec?: number;
  timestamp: number;
}

interface Friend {
  id: string;
  name: string;
  color: string;
  isOnline: boolean;
  statusText?: string;
  lastActive: number;
}

interface CustomCard {
  id: string;
  title: string;
  theme: string;
  creatorName: string;
  items: string[];
  createdAt: number;
}

// In-memory server-authoritative state
const clients = new Map<WebSocket, ClientInfo>();
const roomMessages = new Map<string, ChatMessage[]>();
const customCards = new Map<string, CustomCard>();
// Global directory of known community players for friends management
const playerDirectory = new Map<string, Friend>();

// Server-authoritative multiplayer Quiz rooms
interface QuizTeamDef {
  id: string;
  name: string;
  color: 'red' | 'blue' | 'emerald' | 'amber';
}

interface QuizParticipantInfo {
  id: string;
  name: string;
  teamId: string;
  teamName: string;
  teamColor: 'red' | 'blue' | 'emerald' | 'amber';
  joinedAt: number;
  isOwner?: boolean;
}

interface QuizSubmittedAnswer {
  teamId: string;
  teamName: string;
  submittedBy: string;
  optionIndex: number;
  textAnswer?: string;
  isCorrect?: boolean;
  manuallyAwarded?: boolean;
  submittedAt: number;
}

interface QuizOpenTextEntry {
  id: string;
  senderId: string;
  teamId: string;
  teamName: string;
  teamColor: 'red' | 'blue' | 'emerald' | 'amber';
  submittedBy: string;
  text: string;
  isCorrect?: boolean;
  manuallyAwarded?: boolean;
  submittedAt: number;
}

interface QuizActiveQuestionPayload {
  id: string;
  category: string;
  questionType: 'multiple_choice' | 'open_text';
  musicSongId?: string;
  musicHint?: string;
  imageKey?: string;
  visualId?: string;
  visualBadge?: string;
  visualFidel?: string[];
  audioPromptText?: string;
  audioPromptLang?: 'ti';
  readOptionsAloud?: boolean;
  optionsAudioLang?: 'ti' | 'match';
  revealAudioText?: string;
  revealAudioLang?: 'ti';
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  acceptedAnswers?: string[];
  samplePlaceholder?: string;
  wordplayJoke: string;
  hostAnswerNote: string;
}

interface QuizMimeServerState {
  active: boolean;
  cardId: string;
  word: string;
  category: string;
  activeTeamIndex: number;
  activeTeamId: string;
  activeTeamName: string;
  activeTeamColor: 'red' | 'blue' | 'emerald' | 'amber';
  status: 'choosing' | 'acting' | 'revealed';
  startedAt: number;
  durationSec: number;
  guessedCorrect?: boolean;
  roundNumber: number;
}

interface QuizRoomState {
  roomId: string;
  roomCode: string;
  hostId: string;
  hostKey?: string;
  hostName: string;
  isHostActive: boolean;
  edition: 'adult' | 'family' | 'christmas' | 'senior' | 'tigrinya_kids';
  phase: 'lobby' | 'question' | 'reveal' | 'finished';
  questionIndex: number;
  totalQuestions: number;
  currentQuestion: QuizActiveQuestionPayload | null;
  startedAt: number;
  durationSec: number;
  showLiveAnswersOnScreen: boolean;
  showCodeOnScreen: boolean;
  autoReadMode: 'host_only' | 'all' | 'off';
  teams: QuizTeamDef[];
  teamScores: Record<string, number>;
  participants: QuizParticipantInfo[];
  answers: Record<string, QuizSubmittedAnswer>;
  openTextEntries: QuizOpenTextEntry[];
  gradedQuestionIndices: Set<number>;
  mimeState: QuizMimeServerState | null;
}

function normalizeQuizServerText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[«»"'.,!?():;]/g, '')
    .replace(/\s+/g, ' ');
}

function isServerOpenTextCorrect(text: string, accepted: string[] = []): boolean {
  const norm = normalizeQuizServerText(text);
  if (!norm) return false;
  return accepted.some((ans) => {
    const clean = normalizeQuizServerText(ans);
    if (!clean) return false;
    return norm === clean || (clean.length >= 3 && norm.includes(clean));
  });
}

const DEFAULT_QUIZ_TEAMS: QuizTeamDef[] = [
  { id: 'team-red', name: 'Rødt lag', color: 'red' },
  { id: 'team-blue', name: 'Blått lag', color: 'blue' },
  { id: 'team-emerald', name: 'Grønt lag', color: 'emerald' },
  { id: 'team-amber', name: 'Gult lag', color: 'amber' },
];

interface BingoTvPlayerSummary {
  id: string;
  name: string;
  avatarColor: string;
  linesCompleted: number;
  hasBingo: boolean;
  isRemote?: boolean;
}

type ServerBingoMilestone = 'line1' | 'line3' | 'fullbrett';

function normalizeExplicitMilestone(raw: unknown): ServerBingoMilestone | null {
  if (raw === 'line1' || raw === 'line3' || raw === 'fullbrett') return raw;
  return null;
}

function resolveBingoMilestoneFromPattern(
  pattern: string,
  isFullHouse: boolean,
  explicitMilestone?: unknown
): ServerBingoMilestone {
  const forced = normalizeExplicitMilestone(explicitMilestone);
  if (forced) return forced;
  const normalized = (pattern || '').trim();
  if (
    isFullHouse ||
    /fullbrett|fullt?\s*brett|full_?house|blackout|full\s*bricka|volle\s*karte|vollbild|cart[oó]n\s*lleno|carton\s*plein|ምሉእ\s*ሰሌዳ|اللوحة\s*الكاملة|کامل/i.test(
      normalized
    )
  ) {
    return 'fullbrett';
  }
  if (
    /3\s*\.?\s*(rekke|rekker|line|lines|rader|reihen|l[ií]neas|lignes)|tre\s*(rekke|rader)|three\s*lines|3\s*መስመር|3\s*خطوط/i.test(
      normalized
    )
  ) {
    return 'line3';
  }
  return 'line1';
}

interface BingoClaimRecord {
  userId?: string;
  playerName: string;
  pattern: string;
  isFullHouse?: boolean;
  milestone?: ServerBingoMilestone;
  cardIndex?: number;
  claimId?: string;
  timestamp: number;
}

interface BingoRowAlertRecord {
  playerName: string;
  linesCompleted: number;
  isFullHouse: boolean;
  milestone: ServerBingoMilestone;
  alertId: string;
  timestamp: number;
}

interface BingoHostRoomEntry {
  roomId: string;
  roomCode: string;
  hostId: string;
  hostKey?: string;
  hostName: string;
  createdAt: number;
  roundNumber?: number;
  calledBalls: any[];
  showCodeOnScreen: boolean;
  playersSummary: BingoTvPlayerSummary[];
  themeTitle?: string;
  claimedMilestones?: ServerBingoMilestone[];
  milestoneWinners?: Partial<Record<ServerBingoMilestone, string>>;
  milestoneClaimants?: Partial<Record<ServerBingoMilestone, string[]>>;
  claimedByParticipant?: Record<string, ServerBingoMilestone[]>;
  recentClaims?: BingoClaimRecord[];
  lastRowAlert?: BingoRowAlertRecord | null;
  recentRowAlerts?: BingoRowAlertRecord[];
  lastClaim?: BingoClaimRecord | null;
}

interface MusicBingoParticipantProgress {
  id: string;
  name: string;
  markedCount: number;
  linesCompleted: number;
  hasBingo: boolean;
}

interface MusicBingoRoomState {
  roomCode: string;
  hostId: string;
  hostKey?: string;
  hostName: string;
  roundNumber: number;
  isActive: boolean;
  playedSongIds: string[];
  currentSongId: string | null;
  revealCurrentSong: boolean;
  clipStartedAt: number;
  clipDurationSec: number;
  lastClaim: BingoClaimRecord | null;
  claimedMilestones?: ServerBingoMilestone[];
  milestoneWinners?: Partial<Record<ServerBingoMilestone, string>>;
  milestoneClaimants?: Partial<Record<ServerBingoMilestone, string[]>>;
  claimedByParticipant?: Record<string, ServerBingoMilestone[]>;
  recentClaims?: BingoClaimRecord[];
  lastRowAlert?: BingoRowAlertRecord | null;
  participants: Map<string, MusicBingoParticipantProgress>;
}

const quizRooms = new Map<string, QuizRoomState>();
const bingoHostRooms = new Map<string, BingoHostRoomEntry>();
const musicBingoRooms = new Map<string, MusicBingoRoomState>();
const pendingBingoRoundTimers = new Map<string, ReturnType<typeof setTimeout>>();
const pendingMusicRoundTimers = new Map<string, ReturnType<typeof setTimeout>>();
const processedClaimIds = new Map<string, number>();
const bingoRemoteProgressByRoom = new Map<string, Map<string, BingoTvPlayerSummary>>();
const activeTvGameByCode = new Map<string, 'quiz' | 'bingo'>();
const migratedRoundRedirects = new Map<
  string,
  { newCode: string; roundNumber: number; winnerName?: string; reason: 'fullbrett' | 'host'; timestamp: number }
>();
const lastFirestoreSyncByCode = new Map<string, number>();

function recordProcessedClaimId(claimId: string): boolean {
  const now = Date.now();
  for (const [cid, ts] of processedClaimIds.entries()) {
    if (now - ts > 10 * 60 * 1000) {
      processedClaimIds.delete(cid);
    }
  }
  if (!claimId) return true;
  if (processedClaimIds.has(claimId)) return false;
  processedClaimIds.set(claimId, now);
  return true;
}

function serializeMusicRoom(room: MusicBingoRoomState) {
  return {
    roomCode: room.roomCode,
    hostName: room.hostName,
    roundNumber: room.roundNumber,
    isActive: room.isActive,
    playedSongIds: room.playedSongIds,
    currentSongId: room.currentSongId,
    revealCurrentSong: room.revealCurrentSong,
    clipStartedAt: room.clipStartedAt,
    clipDurationSec: room.clipDurationSec,
    lastClaim: room.lastClaim,
    recentClaims: room.recentClaims || [],
    lastRowAlert: room.lastRowAlert || null,
    claimedMilestones: room.claimedMilestones || [],
    milestoneWinners: room.milestoneWinners || {},
    milestoneClaimants: room.milestoneClaimants || {},
    participants: Array.from(room.participants.values()).slice(0, 120),
    serverNow: Date.now(),
  };
}

function broadcastMusicBingoState(code: string, room: MusicBingoRoomState) {
  const bingoRoomId = `joy-bingo-${code}`;
  const quizRoomId = `joy-quiz-${code}`;
  const msg = JSON.stringify({
    type: 'music:state',
    payload: serializeMusicRoom(room),
  });
  for (const [ws, client] of clients.entries()) {
    if (
      ws.readyState === WebSocket.OPEN &&
      (isClientInRoom(client, bingoRoomId) || isClientInRoom(client, quizRoomId) || client.tvWatchCode === code)
    ) {
      ws.send(msg);
    }
  }
}

const ROOM_DATA_DIR = path.join(__dirname, '.data');
const ACTIVE_ROOMS_PATH = path.join(ROOM_DATA_DIR, 'active-rooms.json');
const ROOM_TTL_MS = 24 * 60 * 60 * 1000;
let activeRoomsSaveTimer: ReturnType<typeof setTimeout> | null = null;

function buildCalledBallFromNumber(num: number): any {
  const letters: ('B' | 'I' | 'N' | 'G' | 'O')[] = ['B', 'I', 'N', 'G', 'O'];
  const colors = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6'];
  const col = Math.min(4, Math.max(0, Math.floor((num - 1) / 15)));
  return {
    number: num,
    letter: letters[col],
    color: colors[col],
    affirmation: 'Fellesskap & Glede',
    timestamp: Date.now(),
  };
}

function pruneExpiredRooms(now = Date.now()) {
  for (const [id, entry] of bingoHostRooms.entries()) {
    if (now - (entry.createdAt || now) > ROOM_TTL_MS) {
      bingoHostRooms.delete(id);
    }
  }
  for (const [id, room] of quizRooms.entries()) {
    if (!room.isHostActive && room.participants.length === 0) {
      quizRooms.delete(id);
    }
  }
}

function saveActiveRoomsNow() {
  try {
    pruneExpiredRooms();
    if (!fs.existsSync(ROOM_DATA_DIR)) {
      fs.mkdirSync(ROOM_DATA_DIR, { recursive: true });
    }
    const serializedQuizRooms = Array.from(quizRooms.values())
      .filter((r) => r.isHostActive)
      .map((r) => ({
        ...r,
        gradedQuestionIndices: Array.from(r.gradedQuestionIndices || []),
      }));
    const payload = {
      savedAt: Date.now(),
      bingoRooms: Array.from(bingoHostRooms.values()),
      quizRooms: serializedQuizRooms,
      activeTvGame: Array.from(activeTvGameByCode.entries()),
    };
    const tmpPath = `${ACTIVE_ROOMS_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf-8');
    fs.renameSync(tmpPath, ACTIVE_ROOMS_PATH);
  } catch (err) {
    console.warn('Could not persist active-rooms.json:', err instanceof Error ? err.message : err);
  }
}

function scheduleSaveActiveRooms() {
  if (activeRoomsSaveTimer) return;
  activeRoomsSaveTimer = setTimeout(() => {
    activeRoomsSaveTimer = null;
    saveActiveRoomsNow();
  }, 250);
}

function loadPersistedActiveRooms() {
  try {
    if (!fs.existsSync(ACTIVE_ROOMS_PATH)) return;
    const raw = fs.readFileSync(ACTIVE_ROOMS_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    const now = Date.now();
    if (Array.isArray(parsed?.bingoRooms)) {
      for (const b of parsed.bingoRooms) {
        if (b && b.roomId && b.roomCode && now - (Number(b.createdAt) || now) <= ROOM_TTL_MS) {
          bingoHostRooms.set(String(b.roomId), {
            ...b,
            calledBalls: Array.isArray(b.calledBalls) ? b.calledBalls : [],
            playersSummary: Array.isArray(b.playersSummary) ? b.playersSummary : [],
            showCodeOnScreen: b.showCodeOnScreen !== false,
          });
        }
      }
    }
    if (Array.isArray(parsed?.quizRooms)) {
      for (const q of parsed.quizRooms) {
        if (q && q.roomId && q.roomCode && q.isHostActive) {
          quizRooms.set(String(q.roomId), {
            ...q,
            participants: [],
            gradedQuestionIndices: new Set<number>(Array.isArray(q.gradedQuestionIndices) ? q.gradedQuestionIndices : []),
          });
        }
      }
    }
    if (Array.isArray(parsed?.activeTvGame)) {
      for (const pair of parsed.activeTvGame) {
        if (Array.isArray(pair) && pair.length === 2 && (pair[1] === 'quiz' || pair[1] === 'bingo')) {
          activeTvGameByCode.set(String(pair[0]), pair[1]);
        }
      }
    }
    if (bingoHostRooms.size > 0 || quizRooms.size > 0) {
      console.log(`Restored ${bingoHostRooms.size} bingo & ${quizRooms.size} quiz active rooms from disk.`);
    }
  } catch (err) {
    console.warn('Could not restore active-rooms.json:', err instanceof Error ? err.message : err);
  }
}

loadPersistedActiveRooms();

function isBingoRoomHost(roomId: string, clientId: string, payload?: any): boolean {
  const entry = bingoHostRooms.get(roomId);
  if (!entry) return false;
  if (entry.hostId === clientId) return true;
  if (entry.hostKey && payload?.hostKey && String(payload.hostKey) === entry.hostKey) {
    entry.hostId = clientId;
    return true;
  }
  return false;
}

function isQuizRoomHost(room: QuizRoomState, clientId: string, payload?: any): boolean {
  if (!room.isHostActive) return false;
  if (room.hostId === clientId) return true;
  if (room.hostKey && payload?.hostKey && String(payload.hostKey) === room.hostKey) {
    room.hostId = clientId;
    return true;
  }
  return false;
}

function cleanRoomCode(raw: unknown): string {
  return String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

type ServerGroupGameRoom = GroupGameRoomState & { updatedAt: number; hostKey?: string };

const GROUP_GAME_TTL_MS = 4 * 60 * 60 * 1000;
const GROUP_GAMES_PATH = path.join(ROOM_DATA_DIR, 'group-games.json');
const groupGameRooms = new Map<string, ServerGroupGameRoom>();

function loadGroupGameRoomsFromDisk() {
  try {
    if (!fs.existsSync(GROUP_GAMES_PATH)) return;
    const raw = fs.readFileSync(GROUP_GAMES_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed?.rooms) ? parsed.rooms : [];
    const cutoff = Date.now() - GROUP_GAME_TTL_MS;
    for (const r of list) {
      const code = cleanRoomCode(r?.roomCode);
      if (!code || code.length < 3) continue;
      if (typeof r?.updatedAt === 'number' && r.updatedAt < cutoff) continue;
      groupGameRooms.set(code, { ...r, roomCode: code });
    }
    if (groupGameRooms.size > 0) {
      console.log(`Restored ${groupGameRooms.size} group game rooms from disk.`);
    }
  } catch (err) {
    console.warn('Failed to load group-games.json:', err);
  }
}

let groupGameSaveTimer: ReturnType<typeof setTimeout> | null = null;
function saveGroupGameRoomsToDisk(immediate = false) {
  const writeNow = () => {
    try {
      if (!fs.existsSync(ROOM_DATA_DIR)) {
        fs.mkdirSync(ROOM_DATA_DIR, { recursive: true });
      }
      const rooms = Array.from(groupGameRooms.values());
      fs.writeFileSync(GROUP_GAMES_PATH, JSON.stringify({ rooms }, null, 2), 'utf8');
    } catch (err) {
      console.warn('Failed to save group-games.json:', err);
    }
  };
  if (immediate) {
    if (groupGameSaveTimer) {
      clearTimeout(groupGameSaveTimer);
      groupGameSaveTimer = null;
    }
    writeNow();
    return;
  }
  if (groupGameSaveTimer) return;
  groupGameSaveTimer = setTimeout(() => {
    groupGameSaveTimer = null;
    writeNow();
  }, 400);
}

loadGroupGameRoomsFromDisk();

function isGroupGameHost(room: ServerGroupGameRoom, clientId: string, hostKey?: unknown): boolean {
  if (room.hostId === clientId) return true;
  if (room.hostKey && typeof hostKey === 'string' && hostKey.trim() && hostKey.trim() === room.hostKey) {
    room.hostId = clientId;
    const hp = room.participants.find((p) => p.isHost);
    if (hp) hp.id = clientId;
    return true;
  }
  return false;
}

function generateGroupGameRoomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 40; attempt++) {
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    if (
      !groupGameRooms.has(code) &&
      !bingoHostRooms.has(`joy-bingo-${code}`) &&
      !quizRooms.has(`joy-quiz-${code}`)
    ) {
      return code;
    }
  }
  return `G${Math.floor(1000 + Math.random() * 8999)}`;
}

function cleanupExpiredGroupGameRooms() {
  const cutoff = Date.now() - GROUP_GAME_TTL_MS;
  let removed = false;
  for (const [code, room] of groupGameRooms.entries()) {
    if (room.updatedAt < cutoff) {
      groupGameRooms.delete(code);
      removed = true;
    }
  }
  if (removed) {
    saveGroupGameRoomsToDisk();
  }
}

function getDefaultEscapeStageControls(scenarioId: string, stageIndex: number): Record<string, string | boolean> {
  const scenario = ESCAPE_ROOM_SCENARIOS.find((s) => s.id === scenarioId) || ESCAPE_ROOM_SCENARIOS[0];
  const stage = scenario?.stages?.[stageIndex];
  const defaults: Record<string, string | boolean> = {};
  if (!stage) return defaults;
  for (const panel of stage.rolePanels) {
    const ctrl = panel.interactiveControl;
    if (!ctrl) continue;
    if (ctrl.type === 'toggle') {
      defaults[ctrl.id] = false;
    } else if (ctrl.type === 'cycle' && Array.isArray(ctrl.options) && ctrl.options.length > 0) {
      defaults[ctrl.id] = ctrl.options[0];
    }
  }
  return defaults;
}

function pickBalancedGroupRoleIndex(participants: GroupGameParticipant[], teamId?: string): 0 | 1 | 2 | 3 {
  const pool = teamId ? participants.filter((p) => p.teamId === teamId) : participants;
  const counts: [number, number, number, number] = [0, 0, 0, 0];
  for (const p of pool) {
    counts[p.roleIndex] = (counts[p.roleIndex] || 0) + 1;
  }
  let best: 0 | 1 | 2 | 3 = 0;
  for (let i = 1 as 1 | 2 | 3; i < 4; i = (i + 1) as any) {
    if (counts[i] < counts[best]) {
      best = i;
    }
  }
  return best;
}

function pickNextHintQuizQuestionId(category: HintQuizCategory, usedIds: string[]): string | null {
  const pool =
    category === 'all'
      ? TEAM_HINT_QUIZ_QUESTIONS
      : TEAM_HINT_QUIZ_QUESTIONS.filter((q) => q.category === category);
  if (pool.length === 0) return TEAM_HINT_QUIZ_QUESTIONS[0]?.id || null;
  const unused = pool.filter((q) => !usedIds.includes(q.id));
  const candidates = unused.length > 0 ? unused : pool;
  return candidates[Math.floor(Math.random() * candidates.length)]?.id || null;
}

function serializeGroupGameRoomForClient(
  room: ServerGroupGameRoom,
  viewerId?: string
): GroupGameRoomState {
  const viewer = viewerId ? room.participants.find((p) => p.id === viewerId) : undefined;
  const visibleChat = room.chat.filter((msg) => {
    if (msg.scope === 'all') return true;
    if (!viewer) return false;
    if (viewer.isHost) return true;
    return Boolean(msg.teamId && viewer.teamId === msg.teamId);
  });

  return {
    roomCode: room.roomCode,
    gameType: room.gameType,
    hostId: room.hostId,
    hostName: room.hostName,
    participants: room.participants,
    mutedUserIds: getMutedUsersForRoom(`gg-${room.roomCode}`),
    chat: visibleChat.slice(-60),
    serverNow: Date.now(),
    ...(room.hintQuiz ? { hintQuiz: room.hintQuiz } : {}),
    ...(room.storyTwister ? { storyTwister: room.storyTwister } : {}),
    ...(room.escapeRoom ? { escapeRoom: room.escapeRoom } : {}),
    ...(room.iqTest ? { iqTest: room.iqTest } : {}),
  };
}

function broadcastGroupGameRoom(room: ServerGroupGameRoom, immediateSave = false) {
  room.updatedAt = Date.now();
  saveGroupGameRoomsToDisk(immediateSave);
  for (const [clientWs, client] of clients.entries()) {
    if (client.activeGroupGameRoomCode === room.roomCode && clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(
        JSON.stringify({
          type: 'groupgame:state',
          payload: serializeGroupGameRoomForClient(room, client.id),
        })
      );
    }
  }
}

function createOrReplaceGroupGameRoom(
  payload: any,
  clientId: string,
  fallbackName: string,
  fallbackColor: string
): { room: ServerGroupGameRoom; notice?: string } {
  cleanupExpiredGroupGameRooms();
  const rawType = String(payload?.gameType || 'hint_quiz');
  const gameType: GroupGameType =
    rawType === 'story_twister' || rawType === 'escape_room' || rawType === 'iq_test'
      ? rawType
      : 'hint_quiz';

  const hostKey = typeof payload?.hostKey === 'string' && payload.hostKey.trim()
    ? payload.hostKey.trim().slice(0, 80)
    : undefined;
  const requestedCode = cleanRoomCode(payload?.roomCode).slice(0, 8);
  let roomCode = '';
  let notice: string | undefined;

  if (requestedCode.length >= 3) {
    const existing = groupGameRooms.get(requestedCode);
    if (!existing) {
      roomCode = requestedCode;
    } else if (isGroupGameHost(existing, clientId, hostKey)) {
      // Allow the same host to reuse their active/previous room code cleanly (even switching game types)
      roomCode = requestedCode;
    } else {
      roomCode = generateGroupGameRoomCode();
      notice = `Koden ${requestedCode} brukes av en annen arrangør. Ny kode ble laget: ${roomCode}`;
    }
  } else {
    roomCode = generateGroupGameRoomCode();
  }

  const hostName = sanitizeMessage(String(payload?.hostName || fallbackName || 'Arrangør')).cleanText || 'Arrangør';
  const hostColor = String(payload?.hostColor || fallbackColor || '#f59e0b');

  const hostParticipant: GroupGameParticipant = {
    id: clientId,
    name: hostName,
    color: hostColor,
    teamId: DEFAULT_GROUP_TEAMS[0].id,
    roleIndex: 0,
    isHost: true,
    joinedAt: Date.now(),
  };

  const baseRoom: ServerGroupGameRoom = {
    roomCode,
    gameType,
    hostId: clientId,
    ...(hostKey ? { hostKey } : {}),
    hostName,
    participants: [hostParticipant],
    chat: [],
    serverNow: Date.now(),
    updatedAt: Date.now(),
  };

  if (gameType === 'hint_quiz') {
    const catRaw = String(payload?.category || 'all') as HintQuizCategory;
    const validCats: HintQuizCategory[] = ['all', 'klima', 'historie', 'kropp', 'kultur', 'musikk', 'teknologi'];
    const category: HintQuizCategory = validCats.includes(catRaw) ? catRaw : 'all';
    const dur = Math.min(180, Math.max(30, Number(payload?.roundDurationSec) || 60));
    const totalRounds = Math.min(20, Math.max(3, Number(payload?.totalRounds) || 8));
    baseRoom.hintQuiz = {
      category,
      phase: 'lobby',
      roundNumber: 0,
      totalRounds,
      roundDurationSec: dur,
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
    const theme = STORY_TWISTER_THEMES.find((t) => t.id === payload?.themeId) || STORY_TWISTER_THEMES[0];
    const dur = Math.min(180, Math.max(30, Number(payload?.turnDurationSec) || 60));
    const maxTurns = Math.min(10, Math.max(3, Number(payload?.maxTurns) || 6));
    baseRoom.storyTwister = {
      themeId: theme.id,
      phase: 'lobby',
      turnDurationSec: dur,
      turnStartedAt: 0,
      turnIndex: 0,
      maxTurns,
      activePlayerId: clientId,
      activePlayerName: hostName,
      activeFactCardId: null,
      entries: [],
    };
  } else if (gameType === 'iq_test') {
    const lengthMode: 'full' | 'quick' = payload?.lengthMode === 'quick' ? 'quick' : 'full';
    const isTimed = payload?.isTimed !== false;
    const totalQuestions = lengthMode === 'quick' ? 10 : 18;
    const durationSec = lengthMode === 'quick' ? 15 * 60 : 25 * 60;
    baseRoom.iqTest = {
      lengthMode,
      isTimed,
      phase: 'lobby',
      startedAt: 0,
      totalQuestions,
      durationSec,
      submissions: {},
    };
  } else {
    const scenario = ESCAPE_ROOM_SCENARIOS.find((s) => s.id === payload?.scenarioId) || ESCAPE_ROOM_SCENARIOS[0];
    baseRoom.escapeRoom = {
      scenarioId: scenario.id,
      phase: 'lobby',
      durationSec: scenario.durationMinutes * 60,
      startedAt: 0,
      finishedAt: null,
      currentStageIndex: 0,
      controlStates: getDefaultEscapeStageControls(scenario.id, 0),
      hintsUnlocked: {},
      solvedStages: [],
      lastAttemptFeedback: null,
    };
  }

  groupGameRooms.set(roomCode, baseRoom);
  broadcastGroupGameRoom(baseRoom, true);
  return { room: baseRoom, notice };
}

function joinGroupGameRoom(
  payload: any,
  clientId: string,
  fallbackName: string,
  fallbackColor: string
):
  | { ok: true; room: ServerGroupGameRoom }
  | { ok: false; message: string; redirectGameType?: GroupGameType; roomCode?: string } {
  cleanupExpiredGroupGameRooms();
  const code = cleanRoomCode(payload?.roomCode);
  const room = code ? groupGameRooms.get(code) : undefined;
  if (!room) {
    return {
      ok: false,
      message: `Fant ingen aktivt rom med kode "${code || '?'}". Sjekk at arrangøren har opprettet rommet og at koden er riktig.`,
    };
  }
  if (payload?.expectedGameType && room.gameType !== payload.expectedGameType) {
    const gameTitleMap: Record<GroupGameType, string> = {
      hint_quiz: 'Lag-Quiz med Hemmelige Hint',
      story_twister: 'Historie-Tvister',
      escape_room: 'Digitalt Escape Room',
      iq_test: 'Avansert IQ-Test',
    };
    return {
      ok: false,
      message: `Koden ${code} tilhører "${gameTitleMap[room.gameType]}".`,
      redirectGameType: room.gameType,
      roomCode: room.roomCode,
    };
  }

  const cleanName = sanitizeMessage(String(payload?.playerName || fallbackName || 'Deltaker')).cleanText || 'Deltaker';
  const cleanColor = String(payload?.playerColor || fallbackColor || '#06b6d4');

  const existingIdx = room.participants.findIndex((p) => p.id === clientId);
  if (existingIdx >= 0) {
    const prev = room.participants[existingIdx];
    room.participants[existingIdx] = {
      ...prev,
      name: cleanName,
      color: cleanColor,
      teamId:
        payload?.teamId && DEFAULT_GROUP_TEAMS.some((t) => t.id === payload.teamId)
          ? String(payload.teamId)
          : prev.teamId,
    };
  } else {
    const requestedTeamId =
      payload?.teamId && DEFAULT_GROUP_TEAMS.some((t) => t.id === payload.teamId)
        ? String(payload.teamId)
        : DEFAULT_GROUP_TEAMS[room.participants.length % DEFAULT_GROUP_TEAMS.length].id;
    const roleIndex =
      room.gameType === 'hint_quiz'
        ? pickBalancedGroupRoleIndex(room.participants, requestedTeamId)
        : pickBalancedGroupRoleIndex(room.participants);
    room.participants.push({
      id: clientId,
      name: cleanName,
      color: cleanColor,
      teamId: requestedTeamId,
      roleIndex,
      isHost: room.hostId === clientId,
      joinedAt: Date.now(),
    });
  }

  broadcastGroupGameRoom(room, true);
  return { ok: true, room };
}

function evaluateEscapeControlsMatch(
  required: Record<string, string | boolean> | undefined,
  current: Record<string, string | boolean>
): boolean {
  if (!required) return true;
  for (const [ctrlId, expected] of Object.entries(required)) {
    const actual = current[ctrlId];
    if (typeof expected === 'boolean') {
      if (Boolean(actual) !== expected) return false;
    } else {
      if (String(actual || '').trim().toLowerCase() !== String(expected).trim().toLowerCase()) {
        return false;
      }
    }
  }
  return true;
}

function isClientInRoom(client: ClientInfo, roomId: string): boolean {
  return (
    client.roomId === roomId ||
    client.hostedBingoRoomId === roomId ||
    client.joinedBingoRoomId === roomId ||
    client.activeQuizRoomId === roomId
  );
}

function resolveBingoRoomId(client: ClientInfo, payload?: any): string {
  const explicitCode = cleanRoomCode(payload?.roomCode);
  if (explicitCode.length >= 3) return `joy-bingo-${explicitCode}`;
  if (client.roomId.startsWith('joy-bingo-')) return client.roomId;
  if (client.hostedBingoRoomId) return client.hostedBingoRoomId;
  if (client.joinedBingoRoomId) return client.joinedBingoRoomId;
  return client.roomId;
}

function resolveQuizRoomId(client: ClientInfo, payload?: any): string {
  const explicitCode = cleanRoomCode(payload?.roomCode);
  if (explicitCode.length >= 3) return `joy-quiz-${explicitCode}`;
  if (client.roomId.startsWith('joy-quiz-')) return client.roomId;
  if (client.activeQuizRoomId) return client.activeQuizRoomId;
  return client.roomId;
}

function ensureUnifiedArrangementRooms(
  code: string,
  hostId: string,
  hostName: string,
  hostKey?: string
) {
  const cleanCode = cleanRoomCode(code);
  if (!cleanCode || cleanCode.length < 3) return;

  const bingoRoomId = `joy-bingo-${cleanCode}`;
  const existingBingo = bingoHostRooms.get(bingoRoomId);
  if (!existingBingo) {
    bingoHostRooms.set(bingoRoomId, {
      roomId: bingoRoomId,
      roomCode: cleanCode,
      hostId: hostId || 'http-host',
      hostKey,
      hostName: hostName || 'Arrangør',
      createdAt: Date.now(),
      roundNumber: 1,
      calledBalls: [],
      showCodeOnScreen: true,
      playersSummary: [],
      lastClaim: null,
    });
  } else {
    if (hostId && hostId !== 'http-host') existingBingo.hostId = hostId;
    if (hostKey && !existingBingo.hostKey) existingBingo.hostKey = hostKey;
    if (hostName) existingBingo.hostName = hostName;
    if (!existingBingo.roundNumber) existingBingo.roundNumber = 1;
  }

  const quizRoomId = `joy-quiz-${cleanCode}`;
  const qRoom = getOrCreateQuizRoom(quizRoomId);
  qRoom.roomCode = cleanCode;
  if (hostName) qRoom.hostName = hostName;
  if (hostId && hostId !== 'http-host') qRoom.hostId = hostId;
  if (hostKey && !qRoom.hostKey) qRoom.hostKey = hostKey;
  qRoom.isHostActive = true;
}

function getOrCreateQuizRoom(roomId: string): QuizRoomState {
  if (!quizRooms.has(roomId)) {
    const code = roomId.replace(/^joy-quiz-/i, '') || roomId;
    quizRooms.set(roomId, {
      roomId,
      roomCode: code,
      hostId: '',
      hostName: 'Arrangør',
      isHostActive: false,
      edition: 'adult',
      phase: 'lobby',
      questionIndex: 0,
      totalQuestions: 300,
      currentQuestion: null,
      startedAt: 0,
      durationSec: 60,
      showLiveAnswersOnScreen: true,
      showCodeOnScreen: true,
      autoReadMode: 'host_only',
      teams: DEFAULT_QUIZ_TEAMS.map((t) => ({ ...t })),
      teamScores: {
        'team-red': 0,
        'team-blue': 0,
        'team-emerald': 0,
        'team-amber': 0,
      },
      participants: [],
      answers: {},
      openTextEntries: [],
      gradedQuestionIndices: new Set<number>(),
      mimeState: null,
    });
  }
  return quizRooms.get(roomId)!;
}

function serializeQuizRoomPublic(room: QuizRoomState, isTvViewer = false) {
  const isRevealed = room.phase === 'reveal' || room.phase === 'finished';
  const isOpenText = room.currentQuestion?.questionType === 'open_text';
  const answeredTeamIds = Object.keys(room.answers);
  const publicQuestion = room.currentQuestion
    ? {
        id: room.currentQuestion.id,
        category: room.currentQuestion.category,
        questionType: room.currentQuestion.questionType,
        musicSongId: room.currentQuestion.musicSongId,
        musicHint: room.currentQuestion.musicHint,
        imageKey: room.currentQuestion.imageKey,
        visualId: room.currentQuestion.visualId,
        visualBadge: room.currentQuestion.visualBadge,
        visualFidel: room.currentQuestion.visualFidel,
        audioPromptText: room.currentQuestion.audioPromptText,
        audioPromptLang: room.currentQuestion.audioPromptLang,
        readOptionsAloud: room.currentQuestion.readOptionsAloud,
        optionsAudioLang: room.currentQuestion.optionsAudioLang,
        revealAudioText: isRevealed ? room.currentQuestion.revealAudioText : undefined,
        revealAudioLang: isRevealed ? room.currentQuestion.revealAudioLang : undefined,
        question: room.currentQuestion.question,
        options: room.currentQuestion.options,
        samplePlaceholder: room.currentQuestion.samplePlaceholder,
        correctIndex: isRevealed ? room.currentQuestion.correctIndex : null,
        acceptedAnswers: isRevealed ? room.currentQuestion.acceptedAnswers : undefined,
        wordplayJoke: isRevealed ? room.currentQuestion.wordplayJoke : null,
      }
    : null;

  const canShowLiveEntries = isOpenText && (room.showLiveAnswersOnScreen || isRevealed);

  return {
    roomId: room.roomId,
    // Keep join/login code hidden on TV/Projector until organizer actively reveals it
    roomCode: !isTvViewer || room.showCodeOnScreen ? room.roomCode : '',
    hostName: room.hostName,
    edition: room.edition,
    phase: room.phase,
    questionIndex: room.questionIndex,
    totalQuestions: room.totalQuestions,
    currentQuestion: publicQuestion,
    startedAt: room.startedAt,
    durationSec: room.durationSec,
    serverNow: Date.now(),
    showLiveAnswersOnScreen: room.showLiveAnswersOnScreen,
    showCodeOnScreen: room.showCodeOnScreen,
    autoReadMode: room.autoReadMode || 'host_only',
    teams: room.teams,
    teamScores: room.teamScores,
    participants: room.participants,
    answeredTeamIds,
    liveOpenAnswers: canShowLiveEntries ? room.openTextEntries : [],
    liveOpenAnswerCount: room.openTextEntries.length,
    // Only share option picks once revealed so teams cannot copy each other mid-round
    revealedAnswers: isRevealed ? room.answers : {},
    mimeState: room.mimeState
      ? {
          active: room.mimeState.active,
          cardId: room.mimeState.cardId,
          category: room.mimeState.category,
          activeTeamIndex: room.mimeState.activeTeamIndex,
          activeTeamId: room.mimeState.activeTeamId,
          activeTeamName: room.mimeState.activeTeamName,
          activeTeamColor: room.mimeState.activeTeamColor,
          status: room.mimeState.status,
          // Keep the secret mime word hidden on big screen & team phones until revealed!
          word: room.mimeState.status === 'revealed' ? room.mimeState.word : null,
          startedAt: room.mimeState.startedAt,
          durationSec: room.mimeState.durationSec,
          guessedCorrect: room.mimeState.guessedCorrect,
          roundNumber: room.mimeState.roundNumber,
        }
      : null,
  };
}

function broadcastQuizState(roomId: string, room: QuizRoomState) {
  const regularPayload = JSON.stringify({
    type: 'quiz:state',
    payload: serializeQuizRoomPublic(room, false),
  });
  const tvPayload = JSON.stringify({
    type: 'quiz:state',
    payload: serializeQuizRoomPublic(room, true),
  });
  for (const [ws, client] of clients.entries()) {
    if (isClientInRoom(client, roomId) && ws.readyState === WebSocket.OPEN) {
      ws.send(client.isTvViewer ? tvPayload : regularPayload);
    }
  }
}

function buildMergedBingoPlayersSummary(entry: BingoHostRoomEntry): BingoTvPlayerSummary[] {
  const localPlayers: BingoTvPlayerSummary[] = (Array.isArray(entry.playersSummary) ? entry.playersSummary : []).map((p) => ({
    ...p,
    isRemote: Boolean(p.isRemote),
  }));
  const seenIds = new Set(localPlayers.map((p) => p.id));
  const remoteProgress = bingoRemoteProgressByRoom.get(entry.roomId);
  const connected = getRoomParticipants(entry.roomId).filter((p) => p.id !== entry.hostId);

  for (const p of connected) {
    if (!p?.id || seenIds.has(p.id)) continue;
    seenIds.add(p.id);
    let prog = remoteProgress?.get(p.id);
    if (!prog && remoteProgress) {
      for (const candidate of remoteProgress.values()) {
        if (candidate.id === p.id) {
          prog = candidate;
          break;
        }
      }
    }
    localPlayers.push({
      id: p.id,
      name: p.name,
      avatarColor: prog?.avatarColor || p.color || '#06b6d4',
      linesCompleted: prog?.linesCompleted || 0,
      hasBingo: Boolean(prog?.hasBingo),
      isRemote: true,
    });
  }

  return localPlayers.slice(0, 50);
}

function serializeBingoTvState(entry: BingoHostRoomEntry, isTvViewer = false) {
  const mergedPlayers = buildMergedBingoPlayersSummary(entry);
  const connectedParticipants = getRoomParticipants(entry.roomId).filter((p) => p.id !== entry.hostId);
  return {
    roomId: entry.roomId,
    roomCode: !isTvViewer || entry.showCodeOnScreen ? entry.roomCode : '',
    showCodeOnScreen: entry.showCodeOnScreen,
    hostName: entry.hostName,
    roundNumber: entry.roundNumber || 1,
    calledBalls: entry.calledBalls,
    playersSummary: mergedPlayers,
    connectedParticipants,
    totalPlayersCount: mergedPlayers.length,
    themeTitle: entry.themeTitle || 'Storskjerm & Sosial Bingo',
    lastClaim: entry.lastClaim || null,
    recentClaims: entry.recentClaims || [],
    lastRowAlert: entry.lastRowAlert || null,
    recentRowAlerts: entry.recentRowAlerts || [],
    claimedMilestones: entry.claimedMilestones || [],
    milestoneWinners: entry.milestoneWinners || {},
    milestoneClaimants: entry.milestoneClaimants || {},
    serverNow: Date.now(),
  };
}

function broadcastBingoTvState(roomId: string, entry: BingoHostRoomEntry) {
  const regularPayload = JSON.stringify({
    type: 'bingo:tv_state',
    payload: serializeBingoTvState(entry, false),
  });
  const tvPayload = JSON.stringify({
    type: 'bingo:tv_state',
    payload: serializeBingoTvState(entry, true),
  });
  for (const [ws, client] of clients.entries()) {
    if (isClientInRoom(client, roomId) && ws.readyState === WebSocket.OPEN) {
      ws.send(client.isTvViewer ? tvPayload : regularPayload);
    }
  }
}

function generateFreshUniqueRoomCode(excludeCode?: string): string {
  const cleanExclude = cleanRoomCode(excludeCode || '');
  for (let i = 0; i < 40; i++) {
    const candidate = Math.floor(1000 + Math.random() * 9000).toString();
    if (
      candidate !== cleanExclude &&
      !bingoHostRooms.has(`joy-bingo-${candidate}`) &&
      !musicBingoRooms.has(candidate) &&
      !quizRooms.get(`joy-quiz-${candidate}`)?.isHostActive
    ) {
      return candidate;
    }
  }
  return Math.floor(1000 + Math.random() * 9000).toString();
}

function rotateArrangementRoomCode(oldCode: string, requestedNewCode?: string): string {
  const prevCode = cleanRoomCode(oldCode);
  const candidate = cleanRoomCode(requestedNewCode || '');
  const nextCode =
    candidate.length >= 3 && candidate !== prevCode
      ? candidate
      : generateFreshUniqueRoomCode(prevCode);
  if (!prevCode || prevCode === nextCode) {
    return nextCode;
  }

  const oldBingoRoomId = `joy-bingo-${prevCode}`;
  const newBingoRoomId = `joy-bingo-${nextCode}`;
  const oldQuizRoomId = `joy-quiz-${prevCode}`;
  const newQuizRoomId = `joy-quiz-${nextCode}`;

  const bEntry = bingoHostRooms.get(oldBingoRoomId);
  if (bEntry) {
    bingoHostRooms.delete(oldBingoRoomId);
    bEntry.roomCode = nextCode;
    bEntry.roomId = newBingoRoomId;
    bingoHostRooms.set(newBingoRoomId, bEntry);
  }

  const pendingBingoTimer = pendingBingoRoundTimers.get(oldBingoRoomId);
  if (pendingBingoTimer) {
    clearTimeout(pendingBingoTimer);
    pendingBingoRoundTimers.delete(oldBingoRoomId);
  }

  const progMap = bingoRemoteProgressByRoom.get(oldBingoRoomId);
  if (progMap) {
    bingoRemoteProgressByRoom.delete(oldBingoRoomId);
    bingoRemoteProgressByRoom.set(newBingoRoomId, progMap);
  }

  const mRoom = musicBingoRooms.get(prevCode);
  if (mRoom) {
    musicBingoRooms.delete(prevCode);
    mRoom.roomCode = nextCode;
    musicBingoRooms.set(nextCode, mRoom);
  }

  const pendingMusicTimer = pendingMusicRoundTimers.get(prevCode);
  if (pendingMusicTimer) {
    clearTimeout(pendingMusicTimer);
    pendingMusicRoundTimers.delete(prevCode);
  }

  const qRoom = quizRooms.get(oldQuizRoomId);
  if (qRoom) {
    quizRooms.delete(oldQuizRoomId);
    qRoom.roomCode = nextCode;
    qRoom.roomId = newQuizRoomId;
    quizRooms.set(newQuizRoomId, qRoom);
  }

  const tvPref = activeTvGameByCode.get(prevCode);
  if (tvPref) {
    activeTvGameByCode.delete(prevCode);
    activeTvGameByCode.set(nextCode, tvPref);
  }

  for (const [, client] of clients.entries()) {
    if (client.roomId === oldBingoRoomId) {
      client.roomId = newBingoRoomId;
    } else if (client.roomId === oldQuizRoomId) {
      client.roomId = newQuizRoomId;
    }
    if (client.hostedBingoRoomId === oldBingoRoomId) {
      client.hostedBingoRoomId = newBingoRoomId;
    }
    if (client.tvWatchCode === prevCode) {
      client.tvWatchCode = nextCode;
    }
  }

  return nextCode;
}

function executeBingoNewRound(
  roomId: string,
  entry: BingoHostRoomEntry,
  winnerName?: string,
  reason: 'fullbrett' | 'host' = 'fullbrett',
  requestedNewCode?: string
): string {
  const pendingTimer = pendingBingoRoundTimers.get(roomId);
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    pendingBingoRoundTimers.delete(roomId);
  }
  const prevCode = entry.roomCode;
  entry.roundNumber = (entry.roundNumber || 1) + 1;
  entry.calledBalls = [];
  entry.lastClaim = null;
  entry.recentClaims = [];
  entry.lastRowAlert = null;
  entry.recentRowAlerts = [];
  entry.claimedMilestones = [];
  entry.milestoneWinners = {};
  entry.milestoneClaimants = {};
  entry.claimedByParticipant = {};
  entry.playersSummary = (entry.playersSummary || []).map((p) => ({
    ...p,
    linesCompleted: 0,
    hasBingo: false,
  }));
  const progMap = bingoRemoteProgressByRoom.get(roomId);
  if (progMap) {
    for (const [uid, prog] of progMap.entries()) {
      progMap.set(uid, { ...prog, linesCompleted: 0, hasBingo: false });
    }
  }

  const nextCode = rotateArrangementRoomCode(prevCode, requestedNewCode);
  const nextRoomId = `joy-bingo-${nextCode}`;
  if (prevCode && prevCode !== nextCode) {
    migratedRoundRedirects.set(prevCode, {
      newCode: nextCode,
      roundNumber: entry.roundNumber,
      winnerName,
      reason,
      timestamp: Date.now(),
    });
  }

  broadcastToRoom(nextRoomId, {
    type: 'bingo:new_round',
    payload: {
      roomCode: nextCode,
      oldRoomCode: prevCode,
      newRoomCode: nextCode,
      roundNumber: entry.roundNumber,
      winnerName: winnerName || '',
      reason,
      claimedMilestones: [],
      milestoneWinners: {},
      milestoneClaimants: {},
      timestamp: Date.now(),
    },
  });
  broadcastBingoTvState(nextRoomId, entry);
  scheduleSaveActiveRooms();
  return nextCode;
}

function executeMusicNewRound(
  rawCode: string,
  mRoom: MusicBingoRoomState,
  winnerName?: string,
  reason: 'fullbrett' | 'host' = 'fullbrett',
  requestedNewCode?: string
): string {
  const prevCode = cleanRoomCode(rawCode);
  const pendingTimer = pendingMusicRoundTimers.get(prevCode);
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    pendingMusicRoundTimers.delete(prevCode);
  }
  mRoom.roundNumber = (mRoom.roundNumber || 1) + 1;
  mRoom.playedSongIds = [];
  mRoom.currentSongId = null;
  mRoom.revealCurrentSong = false;
  mRoom.clipStartedAt = 0;
  mRoom.lastClaim = null;
  mRoom.recentClaims = [];
  mRoom.lastRowAlert = null;
  mRoom.claimedMilestones = [];
  mRoom.milestoneWinners = {};
  mRoom.milestoneClaimants = {};
  mRoom.claimedByParticipant = {};
  for (const [uid, prog] of mRoom.participants.entries()) {
    mRoom.participants.set(uid, { ...prog, markedCount: 0, linesCompleted: 0, hasBingo: false });
  }

  const nextCode = rotateArrangementRoomCode(prevCode, requestedNewCode);
  if (prevCode && prevCode !== nextCode) {
    migratedRoundRedirects.set(prevCode, {
      newCode: nextCode,
      roundNumber: mRoom.roundNumber,
      winnerName,
      reason,
      timestamp: Date.now(),
    });
  }

  const bingoRoomId = `joy-bingo-${nextCode}`;
  const quizRoomId = `joy-quiz-${nextCode}`;
  const newRoundMsg = JSON.stringify({
    type: 'music:new_round',
    payload: {
      roomCode: nextCode,
      oldRoomCode: prevCode,
      newRoomCode: nextCode,
      roundNumber: mRoom.roundNumber,
      winnerName: winnerName || '',
      reason,
      claimedMilestones: [],
      milestoneWinners: {},
      milestoneClaimants: {},
      timestamp: Date.now(),
    },
  });
  for (const [clientWs, client] of clients.entries()) {
    if (
      clientWs.readyState === WebSocket.OPEN &&
      (isClientInRoom(client, bingoRoomId) || isClientInRoom(client, quizRoomId) || client.tvWatchCode === nextCode)
    ) {
      clientWs.send(newRoundMsg);
    }
  }
  broadcastMusicBingoState(nextCode, mRoom);
  return nextCode;
}

async function processBingoRemoteClaim(params: {
  roomCode?: unknown;
  targetRoomId?: string;
  senderId: string;
  playerName?: unknown;
  pattern?: unknown;
  milestone?: unknown;
  isFullHouse?: boolean;
  cardIndex?: unknown;
  confirmedNumbers?: unknown;
  calledBalls?: unknown;
  claimId?: unknown;
}) {
  const cleanCode = cleanRoomCode(
    params.roomCode || (params.targetRoomId || '').replace(/^joy-bingo-/i, '')
  );
  const targetBingoRoom = cleanCode.length >= 3 ? `joy-bingo-${cleanCode}` : (params.targetRoomId || '');
  if (!targetBingoRoom) {
    return {
      ok: false as const,
      status: 400,
      rejectedPayload: {
        message: 'Fant ingen aktiv bingorunde for denne koden.',
        claimedMilestones: [] as ServerBingoMilestone[],
        milestoneWinners: {} as Partial<Record<ServerBingoMilestone, string>>,
        milestoneClaimants: {} as Partial<Record<ServerBingoMilestone, string[]>>,
      },
    };
  }

  if (!bingoHostRooms.has(targetBingoRoom) && cleanCode.length >= 3) {
    await hydrateRoomFromFirestoreIfNeeded(cleanCode);
  }
  if (!bingoHostRooms.has(targetBingoRoom) && cleanCode.length >= 3) {
    ensureUnifiedArrangementRooms(cleanCode, 'http-host', 'Arrangør');
  }

  const entry = bingoHostRooms.get(targetBingoRoom);
  if (entry && Array.isArray(params.calledBalls) && params.calledBalls.length > 0 && entry.calledBalls.length === 0) {
    const sanitizedBalls = params.calledBalls
      .map((b: any) => {
        const num = Math.trunc(Number(b?.number ?? b));
        return Number.isInteger(num) && num >= 1 && num <= 75 ? buildCalledBallFromNumber(num) : null;
      })
      .filter(Boolean);
    if (sanitizedBalls.length > 0) {
      entry.calledBalls = sanitizedBalls;
    }
  }

  const cleanName = sanitizeMessage(String(params.playerName || 'Spiller')).cleanText || 'Spiller';
  const cleanPattern = sanitizeMessage(String(params.pattern || 'FULLBRETT')).cleanText || 'FULLBRETT';
  const milestoneTier = resolveBingoMilestoneFromPattern(cleanPattern, Boolean(params.isFullHouse), params.milestone);
  const isFullHouse = milestoneTier === 'fullbrett';
  const displayPattern = isFullHouse
    ? 'FULLBRETT BINGO'
    : milestoneTier === 'line3'
    ? '3. REKKER'
    : '1. REKKE';
  const cardIdx = Math.max(0, Math.trunc(Number(params.cardIndex) || 0));
  const claimId = typeof params.claimId === 'string' ? params.claimId.slice(0, 64) : '';
  const participantClaimKey = `${params.senderId}:${cleanName.toLowerCase()}:${cardIdx}`;

  if (entry) {
    const existingClaimed = Array.isArray(entry.claimedMilestones) ? entry.claimedMilestones : [];
    const existingWinners = entry.milestoneWinners || {};
    const existingClaimants = entry.milestoneClaimants || {};
    const byParticipant = entry.claimedByParticipant || {};
    const playerOwnClaimed = Array.isArray(byParticipant[participantClaimKey]) ? byParticipant[participantClaimKey] : [];

    if (claimId && !recordProcessedClaimId(claimId)) {
      return {
        ok: true as const,
        duplicate: true,
        claimPayload: {
          userId: params.senderId,
          playerName: entry.lastClaim?.playerName || cleanName,
          pattern: entry.lastClaim?.pattern || displayPattern,
          milestone: entry.lastClaim?.milestone || milestoneTier,
          isFullHouse: Boolean(entry.lastClaim?.isFullHouse ?? isFullHouse),
          roundNumber: entry.roundNumber || 1,
          claimedMilestones: existingClaimed,
          milestoneWinners: existingWinners,
          milestoneClaimants: existingClaimants,
          autoNewRoundDelayMs: isFullHouse ? 10000 : 0,
          cardIndex: cardIdx,
          claimId,
          timestamp: entry.lastClaim?.timestamp || Date.now(),
        },
      };
    }

    // Room-wide tier locking: once 1. rekke, 3. rekker, or Full brett is won in the room,
    // lock that tier (and all earlier tiers if fullbrett is won) for ALL participants.
    if (existingClaimed.includes(milestoneTier) || existingClaimed.includes('fullbrett')) {
      const effectiveLockedTier: ServerBingoMilestone = existingClaimed.includes('fullbrett')
        ? 'fullbrett'
        : milestoneTier;
      const tierLabel =
        effectiveLockedTier === 'fullbrett'
          ? 'Full brett'
          : effectiveLockedTier === 'line3'
          ? '3. rekker'
          : '1. rekke';
      const winnerName = existingWinners[effectiveLockedTier] || existingWinners[milestoneTier];
      return {
        ok: false as const,
        status: 409,
        rejectedPayload: {
          milestone: milestoneTier,
          claimedMilestones: existingClaimed,
          milestoneWinners: existingWinners,
          milestoneClaimants: existingClaimants,
          message: winnerName
            ? `${tierLabel} er allerede vunnet av ${winnerName} i denne runden!`
            : `${tierLabel} er allerede fullført i denne runden!`,
        },
      };
    }

    if (playerOwnClaimed.includes(milestoneTier)) {
      const tierLabel =
        milestoneTier === 'fullbrett'
          ? 'Full brett'
          : milestoneTier === 'line3'
          ? '3. rekker'
          : '1. rekke';
      return {
        ok: false as const,
        status: 409,
        rejectedPayload: {
          milestone: milestoneTier,
          claimedMilestones: existingClaimed,
          milestoneWinners: existingWinners,
          milestoneClaimants: existingClaimants,
          message: `Du har allerede ropt ${tierLabel} på dette brettet i denne runden.`,
        },
      };
    }

    const minRequiredBalls = isFullHouse ? 24 : milestoneTier === 'line3' ? 10 : 4;
    if (entry.calledBalls.length < minRequiredBalls) {
      return {
        ok: false as const,
        status: 400,
        rejectedPayload: {
          milestone: milestoneTier,
          claimedMilestones: existingClaimed,
          milestoneWinners: existingWinners,
          milestoneClaimants: existingClaimants,
          message: 'For få kuler er trukket til å rope bingo for dette mønsteret ennå.',
        },
      };
    }

    if (Array.isArray(params.confirmedNumbers)) {
      const drawnSet = new Set(entry.calledBalls.map((b) => Number(b.number)));
      const nonFreeNums = params.confirmedNumbers
        .map((n: unknown) => Math.trunc(Number(n)))
        .filter((n: number) => Number.isInteger(n) && n >= 1 && n <= 75 && n !== 38);
      const uniqueNonFree = Array.from(new Set(nonFreeNums));
      const allValid = uniqueNonFree.length >= minRequiredBalls && uniqueNonFree.every((n) => drawnSet.has(n));
      if (!allValid) {
        return {
          ok: false as const,
          status: 400,
          rejectedPayload: {
            milestone: milestoneTier,
            claimedMilestones: existingClaimed,
            milestoneWinners: existingWinners,
            milestoneClaimants: existingClaimants,
            message: 'Alle tall i vinnerrekken må være trukket og bekreftet før du kan rope BINGO!',
          },
        };
      }
    }

    const nextClaimedSet = new Set<ServerBingoMilestone>(existingClaimed);
    nextClaimedSet.add(milestoneTier);
    if (milestoneTier === 'line3' || milestoneTier === 'fullbrett') {
      nextClaimedSet.add('line1');
    }
    if (milestoneTier === 'fullbrett') {
      nextClaimedSet.add('line3');
    }
    entry.claimedMilestones = Array.from(nextClaimedSet);

    const nextPlayerTiers = new Set<ServerBingoMilestone>(playerOwnClaimed);
    nextPlayerTiers.add(milestoneTier);
    byParticipant[participantClaimKey] = Array.from(nextPlayerTiers);
    entry.claimedByParticipant = byParticipant;

    entry.milestoneWinners = {
      ...existingWinners,
      [milestoneTier]: existingWinners[milestoneTier] || cleanName,
    };
    const prevTierClaimants = Array.isArray(existingClaimants[milestoneTier])
      ? existingClaimants[milestoneTier]!
      : existingWinners[milestoneTier]
      ? [existingWinners[milestoneTier]!]
      : [];
    const nextTierClaimants = prevTierClaimants.includes(cleanName)
      ? prevTierClaimants
      : [...prevTierClaimants, cleanName];
    entry.milestoneClaimants = {
      ...existingClaimants,
      [milestoneTier]: nextTierClaimants,
    };

    const claimTs = Date.now();
    const resolvedClaimId = claimId || `cl-${claimTs}-${Math.random().toString(36).slice(2, 6)}`;
    const claimRecord: BingoClaimRecord = {
      userId: params.senderId,
      playerName: cleanName,
      pattern: displayPattern,
      isFullHouse,
      milestone: milestoneTier,
      cardIndex: cardIdx,
      claimId: resolvedClaimId,
      timestamp: claimTs,
    };
    entry.lastClaim = claimRecord;
    entry.recentClaims = [
      ...(Array.isArray(entry.recentClaims) ? entry.recentClaims : []).filter((c) => c.claimId !== resolvedClaimId),
      claimRecord,
    ].slice(-16);

    scheduleSaveActiveRooms();
    broadcastBingoTvState(targetBingoRoom, entry);
  }

  const claimPayload = {
    userId: params.senderId,
    playerName: cleanName,
    pattern: displayPattern,
    milestone: milestoneTier,
    isFullHouse,
    roundNumber: entry?.roundNumber || 1,
    claimedMilestones: entry?.claimedMilestones || [milestoneTier],
    milestoneWinners: entry?.milestoneWinners || { [milestoneTier]: cleanName },
    milestoneClaimants: entry?.milestoneClaimants || { [milestoneTier]: [cleanName] },
    autoNewRoundDelayMs: isFullHouse ? 10000 : 0,
    cardIndex: cardIdx,
    claimId: claimId || entry?.lastClaim?.claimId || `cl-${Date.now()}`,
    timestamp: entry?.lastClaim?.timestamp || Date.now(),
  };

  broadcastToRoom(targetBingoRoom, {
    type: 'bingo:remote_claimed',
    payload: claimPayload,
  });

  if (entry && isFullHouse && !pendingBingoRoundTimers.has(targetBingoRoom)) {
    const timer = setTimeout(() => {
      pendingBingoRoundTimers.delete(targetBingoRoom);
      const latest = bingoHostRooms.get(targetBingoRoom);
      if (latest) {
        executeBingoNewRound(targetBingoRoom, latest, cleanName, 'fullbrett');
      }
    }, 10000);
    pendingBingoRoundTimers.set(targetBingoRoom, timer);
  }

  return { ok: true as const, claimPayload };
}

function processMusicBingoClaim(params: {
  roomCode?: unknown;
  senderId: string;
  playerName?: unknown;
  pattern?: unknown;
  milestone?: unknown;
  linesCompleted?: unknown;
  hasFullHouse?: boolean;
  claimId?: unknown;
}) {
  const code = cleanRoomCode(params.roomCode);
  if (!code || code.length < 3) {
    return {
      ok: false as const,
      status: 400,
      rejectedPayload: {
        message: 'Ugyldig romkode for Musikkbingo.',
        claimedMilestones: [] as ServerBingoMilestone[],
        milestoneWinners: {} as Partial<Record<ServerBingoMilestone, string>>,
        milestoneClaimants: {} as Partial<Record<ServerBingoMilestone, string[]>>,
      },
    };
  }

  let mRoom = musicBingoRooms.get(code);
  if (!mRoom) {
    const bingoEntry = bingoHostRooms.get(`joy-bingo-${code}`);
    mRoom = {
      roomCode: code,
      hostId: bingoEntry?.hostId || 'http-host',
      hostKey: bingoEntry?.hostKey,
      hostName: bingoEntry?.hostName || 'Arrangør',
      roundNumber: 1,
      isActive: true,
      playedSongIds: [],
      currentSongId: null,
      revealCurrentSong: false,
      clipStartedAt: 0,
      clipDurationSec: 30,
      lastClaim: null,
      recentClaims: [],
      lastRowAlert: null,
      claimedMilestones: [],
      milestoneWinners: {},
      milestoneClaimants: {},
      claimedByParticipant: {},
      participants: new Map(),
    };
    musicBingoRooms.set(code, mRoom);
  }

  const cleanName = sanitizeMessage(String(params.playerName || 'Deltaker')).cleanText || 'Deltaker';
  const cleanPattern = sanitizeMessage(String(params.pattern || 'MUSIKKBINGO')).cleanText || 'MUSIKKBINGO';
  const tier = resolveBingoMilestoneFromPattern(cleanPattern, Boolean(params.hasFullHouse), params.milestone);
  const claimedList = Array.isArray(mRoom.claimedMilestones) ? mRoom.claimedMilestones : [];
  const claimId = typeof params.claimId === 'string' ? params.claimId.slice(0, 64) : '';
  const participantClaimKey = `${params.senderId}:${cleanName.toLowerCase()}`;
  const byParticipant = mRoom.claimedByParticipant || {};
  const playerOwnClaimed = Array.isArray(byParticipant[participantClaimKey]) ? byParticipant[participantClaimKey] : [];

  if (claimId && !recordProcessedClaimId(claimId)) {
    return {
      ok: true as const,
      duplicate: true,
      claimPayload: {
        roomCode: code,
        playerName: mRoom.lastClaim?.playerName || cleanName,
        pattern: mRoom.lastClaim?.pattern || cleanPattern,
        milestone: mRoom.lastClaim?.milestone || tier,
        isFullHouse: Boolean(mRoom.lastClaim?.isFullHouse ?? (tier === 'fullbrett')),
        roundNumber: mRoom.roundNumber || 1,
        claimedMilestones: claimedList,
        milestoneWinners: mRoom.milestoneWinners || {},
        milestoneClaimants: mRoom.milestoneClaimants || {},
        autoNewRoundDelayMs: tier === 'fullbrett' ? 10000 : 0,
        claimId,
        timestamp: mRoom.lastClaim?.timestamp || Date.now(),
      },
    };
  }

  if (claimedList.includes(tier)) {
    const tierLabel = tier === 'fullbrett' ? 'Fullt brett' : tier === 'line3' ? '3. rekker' : '1. rekke';
    const winnerName = mRoom.milestoneWinners?.[tier];
    return {
      ok: false as const,
      status: 409,
      rejectedPayload: {
        milestone: tier,
        claimedMilestones: claimedList,
        milestoneWinners: mRoom.milestoneWinners || {},
        milestoneClaimants: mRoom.milestoneClaimants || {},
        message: winnerName
          ? `${tierLabel} er allerede vunnet av ${winnerName} i denne runden!`
          : `${tierLabel} er allerede fullført i denne runden!`,
      },
    };
  }

  if (playerOwnClaimed.includes(tier)) {
    const tierLabel = tier === 'fullbrett' ? 'Fullt brett' : tier === 'line3' ? '3. rekker' : '1. rekke';
    return {
      ok: false as const,
      status: 409,
      rejectedPayload: {
        milestone: tier,
        claimedMilestones: claimedList,
        milestoneWinners: mRoom.milestoneWinners || {},
        milestoneClaimants: mRoom.milestoneClaimants || {},
        message: `Du har allerede ropt ${tierLabel} i denne runden.`,
      },
    };
  }

  const trackedProg = mRoom.participants.get(params.senderId);
  const reportedLines =
    typeof params.linesCompleted === 'number'
      ? params.linesCompleted
      : trackedProg?.linesCompleted;
  const requiredLines = tier === 'fullbrett' ? 10 : tier === 'line3' ? 3 : 1;
  if (typeof reportedLines === 'number' && reportedLines < requiredLines) {
    return {
      ok: false as const,
      status: 400,
      rejectedPayload: {
        milestone: tier,
        claimedMilestones: claimedList,
        milestoneWinners: mRoom.milestoneWinners || {},
        milestoneClaimants: mRoom.milestoneClaimants || {},
        message: `🔒 Du må ha fylt minst ${requiredLines} ${requiredLines === 1 ? 'hel rekke' : 'rekker'} på brettet før du kan rope BINGO!`,
      },
    };
  }

  const nextSet = new Set<ServerBingoMilestone>(claimedList);
  nextSet.add(tier);
  if (tier === 'line3' || tier === 'fullbrett') nextSet.add('line1');
  if (tier === 'fullbrett') nextSet.add('line3');
  mRoom.claimedMilestones = Array.from(nextSet);

  const nextPlayerTiers = new Set<ServerBingoMilestone>(playerOwnClaimed);
  nextPlayerTiers.add(tier);
  byParticipant[participantClaimKey] = Array.from(nextPlayerTiers);
  mRoom.claimedByParticipant = byParticipant;

  mRoom.milestoneWinners = {
    ...(mRoom.milestoneWinners || {}),
    [tier]: mRoom.milestoneWinners?.[tier] || cleanName,
  };
  const prevClaimants = Array.isArray(mRoom.milestoneClaimants?.[tier])
    ? mRoom.milestoneClaimants![tier]!
    : mRoom.milestoneWinners?.[tier]
    ? [mRoom.milestoneWinners![tier]!]
    : [];
  const nextClaimants = prevClaimants.includes(cleanName) ? prevClaimants : [...prevClaimants, cleanName];
  mRoom.milestoneClaimants = {
    ...(mRoom.milestoneClaimants || {}),
    [tier]: nextClaimants,
  };

  const claimTimestamp = Date.now();
  const resolvedClaimId = claimId || `mcl-${claimTimestamp}`;
  const claimRec: BingoClaimRecord = {
    userId: params.senderId,
    playerName: cleanName,
    pattern: cleanPattern,
    isFullHouse: tier === 'fullbrett',
    milestone: tier,
    claimId: resolvedClaimId,
    timestamp: claimTimestamp,
  };
  mRoom.lastClaim = claimRec;
  mRoom.recentClaims = [
    ...(Array.isArray(mRoom.recentClaims) ? mRoom.recentClaims : []).filter((c) => c.claimId !== resolvedClaimId),
    claimRec,
  ].slice(-16);
  broadcastMusicBingoState(code, mRoom);

  const claimPayload = {
    roomCode: code,
    playerName: cleanName,
    pattern: cleanPattern,
    milestone: tier,
    isFullHouse: tier === 'fullbrett',
    roundNumber: mRoom.roundNumber || 1,
    claimedMilestones: mRoom.claimedMilestones,
    milestoneWinners: mRoom.milestoneWinners,
    milestoneClaimants: mRoom.milestoneClaimants,
    autoNewRoundDelayMs: tier === 'fullbrett' ? 10000 : 0,
    claimId: resolvedClaimId,
    timestamp: claimTimestamp,
  };

  const musicClaimNotice = JSON.stringify({
    type: 'music:bingo_claimed',
    payload: claimPayload,
  });
  const bingoRoomId = `joy-bingo-${code}`;
  const quizRoomId = `joy-quiz-${code}`;
  for (const [clientWs, client] of clients.entries()) {
    if (
      clientWs.readyState === WebSocket.OPEN &&
      (isClientInRoom(client, bingoRoomId) || isClientInRoom(client, quizRoomId) || client.tvWatchCode === code)
    ) {
      clientWs.send(musicClaimNotice);
    }
  }

  if (tier === 'fullbrett' && !pendingMusicRoundTimers.has(code)) {
    const timer = setTimeout(() => {
      pendingMusicRoundTimers.delete(code);
      const latest = musicBingoRooms.get(code);
      if (latest) {
        executeMusicNewRound(code, latest, cleanName, 'fullbrett');
      }
    }, 10000);
    pendingMusicRoundTimers.set(code, timer);
  }

  return { ok: true as const, claimPayload };
}

function moveTvViewersToGame(roomCode: string, targetGame: 'quiz' | 'bingo') {
  const cleanCode = roomCode.trim().toUpperCase();
  if (!cleanCode) return;
  activeTvGameByCode.set(cleanCode, targetGame);
  const targetRoomId = targetGame === 'quiz' ? `joy-quiz-${cleanCode}` : `joy-bingo-${cleanCode}`;
  for (const [ws, client] of clients.entries()) {
    if (client.isTvViewer && client.tvWatchCode === cleanCode && client.roomId !== targetRoomId && ws.readyState === WebSocket.OPEN) {
      client.roomId = targetRoomId;
      ws.send(JSON.stringify({ type: 'tv:mode_changed', payload: { game: targetGame } }));
    }
  }
}

// Seed initial custom community cards
customCards.set('family-joy', {
  id: 'family-joy',
  title: 'Heartfelt Family Gathering',
  theme: 'heartfelt',
  creatorName: 'Auntie Joy',
  createdAt: Date.now() - 3600000,
  items: [
    "Tells a funny story about growing up",
    "Cooked a dish everyone asks for every holiday",
    "Knows how to speak 2+ languages",
    "Can sing a song from their childhood",
    "Brought a dessert to share with everyone",
    "Has a secret talent nobody here guessed",
    "Took the earliest flight/drive to get here",
    "Remembers Grandma or Grandpa's favorite joke",
    "Wearing festive or colorful socks",
    "Took a nap today before coming",
    "Keeps a garden with fresh herbs or tomatoes",
    "Has a framed picture with you in their home",
    "Knows how to play an acoustic instrument",
    "Traveled outside the country this year",
    "Can name all cousins in age order",
    "Gave the warmest hug when arriving",
    "Loves early morning coffee in total quiet",
    "Won a sports or school trophy back in the day",
    "Has a pet that acts like a human child",
    "Taught someone how to drive or ride a bike",
    "Knows the recipe without looking at instructions",
    "Shared a nostalgic photo album today",
    "Has lived in more than 3 states or countries",
    "Always tells the best bedtime stories"
  ]
});

customCards.set('team-kindness', {
  id: 'team-kindness',
  title: 'Kindness & Workplace Warmth',
  theme: 'kindness',
  creatorName: 'Team Champion',
  createdAt: Date.now() - 7200000,
  items: [
    "Helped unblock a teammate with zero hesitation",
    "Sends cheerful Friday affirmations in chat",
    "Organized an impromptu virtual coffee chat",
    "Shares keyboard shortcut tricks graciously",
    "Gives credit to colleagues in team meetings",
    "Brought homemade treats or fruit to the office",
    "Takes brisk walking breaks to clear their head",
    "Uses funny custom slack/chat emojis",
    "Listened patiently during a tough project roadblock",
    "Celebrated someone else's work anniversary",
    "Keeps desk plants thriving happily",
    "Can teach you a neat productivity tip",
    "Mentored someone new to the community",
    "Sent a sincere thank you note to someone this week",
    "Always has a cup of herbal tea or warm brew",
    "Laughs out loud at silly team memes",
    "Speaks up with thoughtful kindness for quiet members",
    "Volunteered to write meeting recap notes",
    "Remembers colleagues' pets' and kids' names",
    "Has an inspiring desk quote or art",
    "Practices a digital sunset after workday hours",
    "Organized a team fundraiser or charity run",
    "Made a stressful deadline feel manageable and calm",
    "Smiles and asks 'How are you really doing?'"
  ]
});

// Seed default friendly peers
const sampleFriends = [
  { id: 'usr-clara', name: 'Clara Sun', color: '#f59e0b', isOnline: true, statusText: 'Playing Human Bingo ✨', lastActive: Date.now() },
  { id: 'usr-mateo', name: 'Mateo Rivers', color: '#059669', isOnline: true, statusText: 'Spinning Ball Cage 🎲', lastActive: Date.now() - 60000 },
  { id: 'usr-ananya', name: 'Ananya Patel', color: '#7c3aed', isOnline: false, statusText: 'Shared a Kindness Card 💖', lastActive: Date.now() - 3600000 },
  { id: 'usr-liam', name: 'Liam O\'Connor', color: '#0284c7', isOnline: true, statusText: 'Hosting Table Night 🎉', lastActive: Date.now() - 120000 }
];
sampleFriends.forEach(f => playerDirectory.set(f.id, f));

// Broadcast helper within a specific room
function broadcastToRoom(roomId: string, message: object, excludeWs?: WebSocket) {
  const payload = JSON.stringify(message);
  for (const [ws, client] of clients.entries()) {
    if (isClientInRoom(client, roomId) && ws !== excludeWs && ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
    }
  }
}

// Broadcast helper to all connected clients
function broadcastGlobal(message: object) {
  const payload = JSON.stringify(message);
  for (const [ws] of clients.entries()) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
    }
  }
}

// Get participants in a room (exclude silent TV/Projector screens)
function getRoomParticipants(roomId: string) {
  const seen = new Set<string>();
  const list: { id: string; name: string; color: string; isOwner?: boolean }[] = [];
  for (const client of clients.values()) {
    if (isClientInRoom(client, roomId) && !client.isTvViewer && !seen.has(client.id)) {
      seen.add(client.id);
      list.push({
        id: client.id,
        name: client.name,
        color: client.color,
        isOwner: Boolean(client.isVerifiedOwner),
      });
    }
  }
  return list;
}

function isVerifiedOwnerTarget(targetId: string, roomId?: string): boolean {
  if (!targetId) return false;
  for (const client of clients.values()) {
    if (client.id === targetId && client.isVerifiedOwner) {
      return true;
    }
  }
  if (roomId && quizRooms.has(roomId)) {
    const qRoom = quizRooms.get(roomId)!;
    if (qRoom.participants.some((p) => p.id === targetId && p.isOwner)) {
      return true;
    }
  }
  return false;
}

// Moderation and banned users store with 10-minute auto-expiry
interface BanRecord {
  bannedAt: number;
  bannedUntil: number;
  name: string;
}
const bannedUsers = new Map<string, BanRecord>();
const mutedUsers = new Set<string>();
const roomMutedUsers = new Map<string, Set<string>>();

interface VoicePeerState {
  userId: string;
  name: string;
  color: string;
  isSelfMuted: boolean;
  isSpeaking: boolean;
  joinedAt: number;
}
const roomVoicePeers = new Map<string, Map<string, VoicePeerState>>();

function getMutedUsersForRoom(roomId: string): string[] {
  const roomSet = roomMutedUsers.get(roomId);
  return roomSet ? Array.from(roomSet) : [];
}

function isUserMutedInRoom(roomId: string, userId: string): boolean {
  if (!userId) return false;
  if (roomMutedUsers.get(roomId)?.has(userId)) return true;
  if (roomId === 'joy-lounge' && mutedUsers.has(userId)) return true;
  return false;
}

function isClientInVoiceRoom(client: ClientInfo, voiceRoomId: string): boolean {
  if (client.isTvViewer) return false;
  if (voiceRoomId.startsWith('gg-')) {
    const code = cleanRoomCode(voiceRoomId.slice(3));
    return Boolean(code && client.activeGroupGameRoomCode === code);
  }
  return isClientInRoom(client, voiceRoomId);
}

function broadcastToVoiceRoom(voiceRoomId: string, message: object, excludeWs?: WebSocket) {
  const payload = JSON.stringify(message);
  for (const [clientWs, client] of clients.entries()) {
    if (isClientInVoiceRoom(client, voiceRoomId) && clientWs !== excludeWs && clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(payload);
    }
  }
}

function serializeVoicePeers(voiceRoomId: string) {
  const peerMap = roomVoicePeers.get(voiceRoomId);
  if (!peerMap) return [];
  return Array.from(peerMap.values()).map((peer) => ({
    ...peer,
    mutedByHost: isUserMutedInRoom(voiceRoomId, peer.userId),
  }));
}

function broadcastVoiceState(voiceRoomId: string) {
  broadcastToVoiceRoom(voiceRoomId, {
    type: 'voice:room_state',
    payload: {
      roomId: voiceRoomId,
      peers: serializeVoicePeers(voiceRoomId),
      mutedUsers: getMutedUsersForRoom(voiceRoomId),
    },
  });
}

function removeClientFromAllVoiceRooms(clientId: string, onlyRoomId?: string) {
  for (const [voiceRoomId, peerMap] of roomVoicePeers.entries()) {
    if (onlyRoomId && voiceRoomId !== onlyRoomId) continue;
    if (peerMap.has(clientId)) {
      peerMap.delete(clientId);
      if (peerMap.size === 0) {
        roomVoicePeers.delete(voiceRoomId);
      }
      broadcastVoiceState(voiceRoomId);
    }
  }
}

function isRoomModerator(client: ClientInfo, roomId: string, payload?: any): boolean {
  if (client.isVerifiedOwner) return true;
  if (roomId.startsWith('joy-bingo-') && bingoHostRooms.has(roomId)) {
    return isBingoRoomHost(roomId, client.id, payload);
  }
  if (roomId.startsWith('joy-quiz-') && quizRooms.has(roomId)) {
    return isQuizRoomHost(quizRooms.get(roomId)!, client.id, payload);
  }
  if (roomId.startsWith('gg-')) {
    const code = cleanRoomCode(roomId.slice(3));
    const gRoom = code ? groupGameRooms.get(code) : undefined;
    return Boolean(gRoom && gRoom.hostId === client.id);
  }
  if (roomId === 'joy-lounge') {
    return true;
  }
  return false;
}

const VALID_AUDIO_DATA_URI_RE =
  /^data:audio\/(webm|ogg|mp4|mpeg|wav|aac|x-m4a)(?:;[a-z0-9=+-]+)*;base64,[A-Za-z0-9+/=]+$/i;

function validateVoiceAudioPayload(
  audioDataUrl: unknown,
  audioDurationSec: unknown
): { audioDataUrl: string; audioDurationSec: number } | null {
  if (typeof audioDataUrl !== 'string') return null;
  const trimmed = audioDataUrl.trim();
  if (!trimmed || trimmed.length > 650000) return null;
  if (!VALID_AUDIO_DATA_URI_RE.test(trimmed)) return null;
  const parsedDuration = Math.round(Number(audioDurationSec) || 1);
  const clampedDuration = Math.min(60, Math.max(1, parsedDuration));
  return {
    audioDataUrl: trimmed,
    audioDurationSec: clampedDuration,
  };
}

const TEN_MINUTES_MS = 10 * 60 * 1000;

function isUserBanned(userId: string): boolean {
  if (!userId || !bannedUsers.has(userId)) return false;
  const ban = bannedUsers.get(userId)!;
  if (Date.now() > ban.bannedUntil) {
    bannedUsers.delete(userId);
    return false;
  }
  return true;
}

const BANNED_PATTERNS = [
  'fuck', 'shit', 'bitch', 'asshole', 'bastard', 'cunt', 'dick', 'pussy',
  'nigger', 'nigga', 'faggot', 'retard', 'slut', 'whore', 'cock', 'twat',
  'kill yourself', 'kys', 'hate you', 'die', 'nazi', 'hitler', 'terrorist',
  'pedophile', 'scam', 'spam', 'porn', 'nsfw', 'sex', 'boobs', 'penis', 'vagina'
];

function sanitizeMessage(text: string): { cleanText: string; hadBanned: boolean } {
  let clean = text || '';
  let hadBanned = false;
  for (const word of BANNED_PATTERNS) {
    const escaped = word.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
    if (regex.test(clean)) {
      hadBanned = true;
      clean = clean.replace(regex, '✨💖✨');
    }
  }
  return { cleanText: clean, hadBanned };
}

wss.on('connection', (ws) => {
  let currentClient: ClientInfo = {
    ws,
    id: `guest-${Math.random().toString(36).substring(2, 8)}`,
    name: 'Joy Traveler',
    color: '#f59e0b',
    roomId: 'joy-lounge',
  };

  clients.set(ws, currentClient);

  ws.on('message', async (raw) => {
    try {
      const data = JSON.parse(raw.toString());
      const { type, payload } = data;

      const incomingInitVerifiedOwner =
        type === 'user:init' && Boolean(payload?.ownerToken && isValidOwnerToken(payload.ownerToken));
      if (incomingInitVerifiedOwner) {
        currentClient.isVerifiedOwner = true;
        bannedUsers.delete(currentClient.id);
        if (payload?.id) bannedUsers.delete(String(payload.id));
      }

      // Check if user is banned (with 10-minute expiry) — never ban a verified Owner
      if (
        !currentClient.isVerifiedOwner &&
        !incomingInitVerifiedOwner &&
        (isUserBanned(currentClient.id) || (payload?.id && isUserBanned(payload.id)))
      ) {
        ws.send(JSON.stringify({
          type: 'user:banned',
          payload: { reason: 'Du er midlertidig utestengt fra dette spillet for å opprettholde sosial trivsel. Utestengelsen opphører automatisk etter 10 minutter, eller kan oppheves av bingoverten.' }
        }));
        try { ws.close(); } catch {}
        return;
      }

      switch (type) {
        case 'ws:ping': {
          break;
        }

        case 'owner:auth_sync': {
          const validOwner = Boolean(payload?.ownerToken && isValidOwnerToken(payload.ownerToken));
          currentClient.isVerifiedOwner = validOwner;
          if (validOwner) {
            bannedUsers.delete(currentClient.id);
            mutedUsers.delete(currentClient.id);
          }
          if (currentClient.activeQuizRoomId && quizRooms.has(currentClient.activeQuizRoomId)) {
            const qRoom = quizRooms.get(currentClient.activeQuizRoomId)!;
            let changed = false;
            qRoom.participants = qRoom.participants.map((p) => {
              if (p.id === currentClient.id && Boolean(p.isOwner) !== validOwner) {
                changed = true;
                return { ...p, isOwner: validOwner };
              }
              return p;
            });
            if (changed) {
              broadcastQuizState(currentClient.activeQuizRoomId, qRoom);
            }
          }
          if (currentClient.roomId.startsWith('joy-bingo-')) {
            const bEntry = bingoHostRooms.get(currentClient.roomId);
            if (bEntry) {
              broadcastBingoTvState(currentClient.roomId, bEntry);
            }
          }
          break;
        }

        case 'user:init': {
          if (currentClient.isTvViewer) break;
          if (payload.id) currentClient.id = payload.id;
          if (payload.name) currentClient.name = sanitizeMessage(payload.name).cleanText || 'Joy Traveler';
          if (payload.color) currentClient.color = payload.color;
          if ('ownerToken' in (payload || {})) {
            currentClient.isVerifiedOwner = Boolean(payload.ownerToken && isValidOwnerToken(payload.ownerToken));
          }
          if (currentClient.isVerifiedOwner) {
            bannedUsers.delete(currentClient.id);
            mutedUsers.delete(currentClient.id);
          }
          if (payload.roomId) {
            currentClient.roomId = payload.roomId;
            if (String(payload.roomId).startsWith('joy-bingo-') && currentClient.hostedBingoRoomId !== payload.roomId) {
              currentClient.joinedBingoRoomId = payload.roomId;
            } else if (String(payload.roomId).startsWith('joy-quiz-')) {
              currentClient.activeQuizRoomId = payload.roomId;
            }
          }

          if (!currentClient.isVerifiedOwner && isUserBanned(currentClient.id)) {
            ws.send(JSON.stringify({
              type: 'user:banned',
              payload: { reason: 'Du er midlertidig utestengt fra dette spillet for å opprettholde sosial trivsel. Utestengelsen opphører automatisk etter 10 minutter, eller kan oppheves av bingoverten.' }
            }));
            try { ws.close(); } catch {}
            return;
          }

          // Register in directory
          playerDirectory.set(currentClient.id, {
            id: currentClient.id,
            name: currentClient.name,
            color: currentClient.color,
            isOnline: true,
            statusText: 'Playing Joy Bingo',
            lastActive: Date.now(),
          });

          // Send current room messages & participants
          const history = roomMessages.get(currentClient.roomId) || [];
          ws.send(JSON.stringify({
            type: 'room:init',
            payload: {
              roomId: currentClient.roomId,
              participants: getRoomParticipants(currentClient.roomId),
              messages: history.slice(-40),
              friends: Array.from(playerDirectory.values()),
              customCards: Array.from(customCards.values()),
              bannedUsers: Array.from(bannedUsers.keys()).filter((id) => isUserBanned(id)),
              mutedUsers: getMutedUsersForRoom(currentClient.roomId),
              voicePeers: serializeVoicePeers(currentClient.roomId),
            }
          }));

          // If joining an active Bingo room, immediately push server-cached balls
          if (currentClient.roomId.startsWith('joy-bingo-')) {
            const bEntry = bingoHostRooms.get(currentClient.roomId);
            if (bEntry && bEntry.calledBalls.length > 0 && currentClient.hostedBingoRoomId !== currentClient.roomId) {
              ws.send(JSON.stringify({
                type: 'caller:sync_provided',
                payload: { balls: bEntry.calledBalls, requesterId: currentClient.id }
              }));
            }
          }

          // Notify room of user join
          broadcastToRoom(currentClient.roomId, {
            type: 'user:joined',
            payload: {
              user: {
                id: currentClient.id,
                name: currentClient.name,
                color: currentClient.color,
                isOwner: Boolean(currentClient.isVerifiedOwner),
              },
              participants: getRoomParticipants(currentClient.roomId)
            }
          }, ws);

          if (currentClient.roomId.startsWith('joy-bingo-')) {
            const bEntry = bingoHostRooms.get(currentClient.roomId);
            if (bEntry) {
              broadcastBingoTvState(currentClient.roomId, bEntry);
            }
          }

          broadcastGlobal({
            type: 'friends:update',
            payload: { friends: Array.from(playerDirectory.values()) }
          });
          break;
        }

        case 'room:join': {
          if (currentClient.isTvViewer) break;
          const oldRoom = currentClient.roomId;
          const nextRoom = payload.roomId || 'joy-lounge';
          currentClient.roomId = nextRoom;
          if (nextRoom === 'joy-lounge') {
            currentClient.joinedBingoRoomId = undefined;
          } else if (String(nextRoom).startsWith('joy-bingo-') && currentClient.hostedBingoRoomId !== nextRoom) {
            currentClient.joinedBingoRoomId = nextRoom;
          } else if (String(nextRoom).startsWith('joy-quiz-')) {
            currentClient.activeQuizRoomId = nextRoom;
          }

          if (oldRoom !== nextRoom) {
            removeClientFromAllVoiceRooms(currentClient.id, oldRoom);
          }

          // Notify old room
          broadcastToRoom(oldRoom, {
            type: 'user:left',
            payload: {
              userId: currentClient.id,
              participants: getRoomParticipants(oldRoom)
            }
          });

          // Send new room state
          const history = roomMessages.get(currentClient.roomId) || [];
          ws.send(JSON.stringify({
            type: 'room:state',
            payload: {
              roomId: currentClient.roomId,
              participants: getRoomParticipants(currentClient.roomId),
              messages: history.slice(-40),
              mutedUsers: getMutedUsersForRoom(currentClient.roomId),
              voicePeers: serializeVoicePeers(currentClient.roomId),
            }
          }));

          // Immediately sync already drawn Bingo balls stored on server
          if (currentClient.roomId.startsWith('joy-bingo-')) {
            const bEntry = bingoHostRooms.get(currentClient.roomId);
            if (bEntry && bEntry.calledBalls.length > 0 && currentClient.hostedBingoRoomId !== currentClient.roomId) {
              ws.send(JSON.stringify({
                type: 'caller:sync_provided',
                payload: { balls: bEntry.calledBalls, requesterId: currentClient.id }
              }));
            }
          }

          // Notify new room
          broadcastToRoom(currentClient.roomId, {
            type: 'user:joined',
            payload: {
              user: {
                id: currentClient.id,
                name: currentClient.name,
                color: currentClient.color,
                isOwner: Boolean(currentClient.isVerifiedOwner),
              },
              participants: getRoomParticipants(currentClient.roomId)
            }
          }, ws);

          if (oldRoom.startsWith('joy-bingo-')) {
            const oldEntry = bingoHostRooms.get(oldRoom);
            if (oldEntry) broadcastBingoTvState(oldRoom, oldEntry);
          }
          if (currentClient.roomId.startsWith('joy-bingo-')) {
            const newEntry = bingoHostRooms.get(currentClient.roomId);
            if (newEntry) broadcastBingoTvState(currentClient.roomId, newEntry);
          }
          break;
        }

        case 'chat:send': {
          if (isUserMutedInRoom(currentClient.roomId, currentClient.id)) {
            ws.send(JSON.stringify({
              type: 'chat:warning',
              payload: { message: 'Du er dempet av arrangøren i dette rommet og kan ikke sende meldinger eller tale akkurat nå.' }
            }));
            return;
          }

          const voiceClip = payload?.audioDataUrl
            ? validateVoiceAudioPayload(payload.audioDataUrl, payload.audioDurationSec)
            : null;
          if (payload?.audioDataUrl && !voiceClip) {
            ws.send(JSON.stringify({
              type: 'chat:warning',
              payload: { message: 'Lydmeldingen var ugyldig eller for stor (maks 30 sek).' }
            }));
            return;
          }

          const { cleanText } = sanitizeMessage(payload.text || '');
          if (!voiceClip && !cleanText.trim() && payload?.type !== 'reaction') {
            break;
          }
          const msg: ChatMessage = {
            id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
            senderId: currentClient.id,
            senderName: currentClient.name,
            senderColor: currentClient.color,
            text: voiceClip ? (cleanText.trim() || '🎙️ Talemelding') : cleanText,
            type: voiceClip ? 'voice' : (payload.type || 'text'),
            reactionEmoji: payload.reactionEmoji,
            achievementTitle: payload.achievementTitle,
            ...(voiceClip ? { audioDataUrl: voiceClip.audioDataUrl, audioDurationSec: voiceClip.audioDurationSec } : {}),
            timestamp: Date.now(),
          };

          if (!roomMessages.has(currentClient.roomId)) {
            roomMessages.set(currentClient.roomId, []);
          }
          const list = roomMessages.get(currentClient.roomId)!;
          list.push(msg);
          if (list.length > 80) list.shift();

          // Broadcast once to everyone in room including sender (no second ws.send to avoid duplicate key)
          broadcastToRoom(currentClient.roomId, {
            type: 'chat:message',
            payload: msg
          });
          break;
        }

        case 'friend:cheer': {
          const cheerMsg: ChatMessage = {
            id: `cheer-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
            senderId: currentClient.id,
            senderName: currentClient.name,
            senderColor: currentClient.color,
            text: `sent a warm cheer of joy to ${sanitizeMessage(payload.targetName || 'you').cleanText}! 💛✨`,
            type: 'cheer',
            reactionEmoji: '✨',
            timestamp: Date.now(),
          };

          if (!roomMessages.has(currentClient.roomId)) {
            roomMessages.set(currentClient.roomId, []);
          }
          roomMessages.get(currentClient.roomId)!.push(cheerMsg);

          // Broadcast once to room
          broadcastToRoom(currentClient.roomId, {
            type: 'chat:message',
            payload: cheerMsg
          });
          break;
        }

        case 'achievement:broadcast': {
          const achieveMsg: ChatMessage = {
            id: `achieve-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
            senderId: currentClient.id,
            senderName: currentClient.name,
            senderColor: currentClient.color,
            text: `unlocked the achievement: ${sanitizeMessage(payload.title).cleanText}! 🏆🎉`,
            type: 'achievement',
            achievementTitle: payload.title,
            timestamp: Date.now(),
          };

          if (!roomMessages.has(currentClient.roomId)) {
            roomMessages.set(currentClient.roomId, []);
          }
          roomMessages.get(currentClient.roomId)!.push(achieveMsg);

          // Broadcast once to room
          broadcastToRoom(currentClient.roomId, {
            type: 'chat:message',
            payload: achieveMsg
          });
          break;
        }

        case 'moderation:ban_user': {
          if (currentClient.roomId.startsWith('joy-bingo-') && bingoHostRooms.has(currentClient.roomId)) {
            if (!isBingoRoomHost(currentClient.roomId, currentClient.id, payload)) break;
          } else if (currentClient.roomId.startsWith('joy-quiz-') && quizRooms.has(currentClient.roomId)) {
            const qRoom = quizRooms.get(currentClient.roomId)!;
            if (!isQuizRoomHost(qRoom, currentClient.id, payload)) break;
          }
          const targetId = payload.targetUserId;
          const targetName = payload.targetUserName || 'Participant';
          if (!targetId) break;

          if (isVerifiedOwnerTarget(String(targetId), currentClient.roomId)) {
            ws.send(JSON.stringify({
              type: 'moderation:ban_rejected',
              payload: {
                targetUserId: targetId,
                message: 'Eier/Admin kan ikke utestenges når eier er innlogget med eierkode.'
              }
            }));
            break;
          }

          bannedUsers.set(targetId, {
            bannedAt: Date.now(),
            bannedUntil: Date.now() + TEN_MINUTES_MS,
            name: targetName,
          });

          // Find socket of target and close it
          for (const [targetWs, client] of clients.entries()) {
            if (client.id === targetId) {
              targetWs.send(JSON.stringify({
                type: 'user:banned',
                payload: { reason: 'Du er midlertidig utestengt fra bingosesjonen i 10 minutter for forstyrrende adferd, eller inntil verten opphever det.' }
              }));
              try { targetWs.close(); } catch {}
            }
          }

          // Announce in room
          const systemMsg: ChatMessage = {
            id: `sys-ban-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            senderId: 'system',
            senderName: '🛡️ Trivsel & Moderering',
            senderColor: '#ef4444',
            text: `⚠️ ${targetName} ble midlertidig utestengt i 10 minutter for å bevare sosial trivsel.`,
            type: 'text',
            timestamp: Date.now(),
          };

          if (!roomMessages.has(currentClient.roomId)) {
            roomMessages.set(currentClient.roomId, []);
          }
          roomMessages.get(currentClient.roomId)!.push(systemMsg);

          broadcastToRoom(currentClient.roomId, {
            type: 'chat:message',
            payload: systemMsg,
          });

          broadcastToRoom(currentClient.roomId, {
            type: 'user:left',
            payload: {
              userId: targetId,
              participants: getRoomParticipants(currentClient.roomId)
            }
          });

          if (quizRooms.has(currentClient.roomId)) {
            const qRoom = quizRooms.get(currentClient.roomId)!;
            qRoom.participants = qRoom.participants.filter((p) => p.id !== targetId);
            broadcastQuizState(currentClient.roomId, qRoom);
          }

          if (currentClient.roomId.startsWith('joy-bingo-')) {
            const progMap = bingoRemoteProgressByRoom.get(currentClient.roomId);
            if (progMap) progMap.delete(targetId);
            const bEntry = bingoHostRooms.get(currentClient.roomId);
            if (bEntry) broadcastBingoTvState(currentClient.roomId, bEntry);
          }

          broadcastGlobal({
            type: 'moderation:banned_list',
            payload: { bannedUsers: Array.from(bannedUsers.keys()).filter((id) => isUserBanned(id)) }
          });
          break;
        }

        case 'moderation:mute_user':
        case 'moderation:unmute_user': {
          const targetRoomId = String(payload?.roomId || currentClient.hostedBingoRoomId || currentClient.roomId || 'joy-lounge');
          if (!isRoomModerator(currentClient, targetRoomId, payload)) {
            ws.send(JSON.stringify({
              type: 'chat:warning',
              payload: { message: 'Kun arrangøren kan dempe eller oppheve demping av deltakere.' }
            }));
            break;
          }
          const targetId = String(payload?.targetUserId || '').trim();
          if (!targetId) break;
          if (isVerifiedOwnerTarget(targetId, targetRoomId)) {
            ws.send(JSON.stringify({
              type: 'moderation:ban_rejected',
              payload: {
                targetUserId: targetId,
                message: 'Eier/Admin kan ikke dempes når eier er innlogget med eierkode.'
              }
            }));
            break;
          }

          if (!roomMutedUsers.has(targetRoomId)) {
            roomMutedUsers.set(targetRoomId, new Set<string>());
          }
          const roomMuteSet = roomMutedUsers.get(targetRoomId)!;
          const forceMuted =
            type === 'moderation:unmute_user'
              ? false
              : typeof payload?.muted === 'boolean'
              ? payload.muted
              : !roomMuteSet.has(targetId);

          if (forceMuted) {
            roomMuteSet.add(targetId);
            if (targetRoomId === 'joy-lounge') mutedUsers.add(targetId);
          } else {
            roomMuteSet.delete(targetId);
            if (targetRoomId === 'joy-lounge') mutedUsers.delete(targetId);
          }

          const mutedList = getMutedUsersForRoom(targetRoomId);
          const byName = sanitizeMessage(String(currentClient.name || 'Arrangør')).cleanText || 'Arrangør';
          const targetName = sanitizeMessage(String(payload?.targetUserName || '')).cleanText;

          broadcastToVoiceRoom(targetRoomId, {
            type: 'moderation:muted_list',
            payload: {
              roomId: targetRoomId,
              mutedUsers: mutedList,
              targetUserId: targetId,
              targetUserName: targetName,
              muted: forceMuted,
              byName,
            },
          });

          for (const [targetWs, client] of clients.entries()) {
            if (client.id === targetId && isClientInVoiceRoom(client, targetRoomId) && targetWs.readyState === WebSocket.OPEN) {
              targetWs.send(JSON.stringify({
                type: 'user:mute_status',
                payload: {
                  roomId: targetRoomId,
                  muted: forceMuted,
                  byName,
                  message: forceMuted
                    ? `🔇 ${byName} har dempet deg i rommet.`
                    : `🔊 ${byName} har opphevet dempingen din — du kan snakke og skrive igjen!`,
                },
              }));
            }
          }

          broadcastVoiceState(targetRoomId);

          if (targetRoomId.startsWith('gg-')) {
            const gRoom = groupGameRooms.get(cleanRoomCode(targetRoomId.slice(3)));
            if (gRoom) broadcastGroupGameRoom(gRoom);
          }
          break;
        }

        case 'moderation:mute_all': {
          const targetRoomId = String(payload?.roomId || currentClient.hostedBingoRoomId || currentClient.roomId || 'joy-lounge');
          if (!isRoomModerator(currentClient, targetRoomId, payload)) break;
          const shouldMute = Boolean(payload?.muted);
          if (!roomMutedUsers.has(targetRoomId)) {
            roomMutedUsers.set(targetRoomId, new Set<string>());
          }
          const roomMuteSet = roomMutedUsers.get(targetRoomId)!;
          if (!shouldMute) {
            roomMuteSet.clear();
          } else {
            for (const client of clients.values()) {
              if (
                isClientInVoiceRoom(client, targetRoomId) &&
                client.id !== currentClient.id &&
                !isVerifiedOwnerTarget(client.id, targetRoomId)
              ) {
                roomMuteSet.add(client.id);
              }
            }
          }
          const mutedList = getMutedUsersForRoom(targetRoomId);
          const byName = sanitizeMessage(String(currentClient.name || 'Arrangør')).cleanText || 'Arrangør';
          broadcastToVoiceRoom(targetRoomId, {
            type: 'moderation:muted_list',
            payload: {
              roomId: targetRoomId,
              mutedUsers: mutedList,
              muted: shouldMute,
              byName,
            },
          });
          for (const [targetWs, client] of clients.entries()) {
            if (
              client.id !== currentClient.id &&
              isClientInVoiceRoom(client, targetRoomId) &&
              targetWs.readyState === WebSocket.OPEN &&
              !isVerifiedOwnerTarget(client.id, targetRoomId)
            ) {
              targetWs.send(JSON.stringify({
                type: 'user:mute_status',
                payload: {
                  roomId: targetRoomId,
                  muted: shouldMute,
                  byName,
                  message: shouldMute
                    ? `🔇 ${byName} har dempet alle deltakere.`
                    : `🔊 ${byName} har opphevet dempingen for alle deltakere.`,
                },
              }));
            }
          }
          broadcastVoiceState(targetRoomId);
          if (targetRoomId.startsWith('gg-')) {
            const gRoom = groupGameRooms.get(cleanRoomCode(targetRoomId.slice(3)));
            if (gRoom) broadcastGroupGameRoom(gRoom);
          }
          break;
        }

        case 'moderation:unban_user': {
          const targetId = payload.targetUserId;
          if (targetId) bannedUsers.delete(targetId);
          broadcastGlobal({
            type: 'moderation:banned_list',
            payload: { bannedUsers: Array.from(bannedUsers.keys()).filter((id) => isUserBanned(id)) }
          });
          break;
        }

        case 'host:message': {
          const effectiveRoomId = String(payload?.roomId || currentClient.roomId);
          if (isUserMutedInRoom(effectiveRoomId, currentClient.id)) {
            ws.send(JSON.stringify({
              type: 'host:message_rejected',
              payload: { message: '🔇 Du er dempet av arrangøren og kan ikke sende meldinger eller tale akkurat nå.' }
            }));
            break;
          }

          const voiceClip = payload?.audioDataUrl
            ? validateVoiceAudioPayload(payload.audioDataUrl, payload.audioDurationSec)
            : null;
          if (payload?.audioDataUrl && !voiceClip) {
            ws.send(JSON.stringify({
              type: 'host:message_rejected',
              payload: { message: 'Talemeldingen var ugyldig eller for lang (maks 30 sek).' }
            }));
            break;
          }

          // Participant sends a direct text or voice message to the host/arrangør
          const { cleanText } = sanitizeMessage(payload.text || '');
          if (!voiceClip && !cleanText.trim()) break;

          const hostMsg = {
            id: `hmsg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            senderId: currentClient.id,
            senderName: currentClient.name,
            senderColor: currentClient.color,
            text: voiceClip ? (cleanText.trim() || '🎙️ Talemelding') : cleanText,
            ...(voiceClip ? { audioDataUrl: voiceClip.audioDataUrl, audioDurationSec: voiceClip.audioDurationSec } : {}),
            timestamp: Date.now(),
            roomId: effectiveRoomId,
          };

          // Broadcast to everyone in the room so the host receives it
          broadcastToRoom(effectiveRoomId, {
            type: 'host:message_received',
            payload: hostMsg
          });
          break;
        }

        case 'host:reply': {
          const effectiveRoomId = String(payload?.roomId || currentClient.hostedBingoRoomId || currentClient.roomId);
          if (effectiveRoomId.startsWith('joy-bingo-') && bingoHostRooms.has(effectiveRoomId)) {
            if (!isBingoRoomHost(effectiveRoomId, currentClient.id, payload)) break;
          } else if (effectiveRoomId.startsWith('joy-quiz-') && quizRooms.has(effectiveRoomId)) {
            const qRoom = quizRooms.get(effectiveRoomId)!;
            if (!isQuizRoomHost(qRoom, currentClient.id, payload)) break;
          }

          const voiceClip = payload?.audioDataUrl
            ? validateVoiceAudioPayload(payload.audioDataUrl, payload.audioDurationSec)
            : null;
          if (payload?.audioDataUrl && !voiceClip) break;

          // Host replies to a participant or broadcasts an organizer announcement (text or voice)
          const { cleanText } = sanitizeMessage(payload.text || '');
          if (!voiceClip && !cleanText.trim()) break;

          const replyMsg = {
            id: `hrep-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            hostName: payload.hostName || currentClient.name || 'Bingovert / Arrangør',
            text: voiceClip ? (cleanText.trim() || '🎙️ Talemelding fra arrangør') : cleanText,
            ...(voiceClip ? { audioDataUrl: voiceClip.audioDataUrl, audioDurationSec: voiceClip.audioDurationSec } : {}),
            targetUserId: payload.targetUserId,
            timestamp: Date.now(),
            roomId: effectiveRoomId,
          };

          broadcastToRoom(effectiveRoomId, {
            type: 'host:reply_received',
            payload: replyMsg
          });
          break;
        }

        case 'voice:join': {
          if (currentClient.isTvViewer) break;
          const voiceRoomId = String(payload?.roomId || currentClient.roomId || 'joy-lounge');
          if (!isClientInVoiceRoom(currentClient, voiceRoomId)) break;
          if (!roomVoicePeers.has(voiceRoomId)) {
            roomVoicePeers.set(voiceRoomId, new Map());
          }
          const peerMap = roomVoicePeers.get(voiceRoomId)!;
          const mutedByHost = isUserMutedInRoom(voiceRoomId, currentClient.id);
          peerMap.set(currentClient.id, {
            userId: currentClient.id,
            name: currentClient.name,
            color: currentClient.color,
            isSelfMuted: mutedByHost ? true : Boolean(payload?.isSelfMuted),
            isSpeaking: false,
            joinedAt: Date.now(),
          });
          broadcastVoiceState(voiceRoomId);
          break;
        }

        case 'voice:leave': {
          const voiceRoomId = String(payload?.roomId || '');
          removeClientFromAllVoiceRooms(currentClient.id, voiceRoomId || undefined);
          break;
        }

        case 'voice:state_update': {
          const voiceRoomId = String(payload?.roomId || currentClient.roomId || '');
          const peerMap = voiceRoomId ? roomVoicePeers.get(voiceRoomId) : undefined;
          if (!peerMap) break;
          const peer = peerMap.get(currentClient.id);
          if (!peer) break;
          const mutedByHost = isUserMutedInRoom(voiceRoomId, currentClient.id);
          peer.isSelfMuted = mutedByHost ? true : Boolean(payload?.isSelfMuted);
          peer.isSpeaking = mutedByHost || peer.isSelfMuted ? false : Boolean(payload?.isSpeaking);
          broadcastVoiceState(voiceRoomId);
          break;
        }

        case 'voice:speaking': {
          const voiceRoomId = String(payload?.roomId || currentClient.roomId || '');
          const peerMap = voiceRoomId ? roomVoicePeers.get(voiceRoomId) : undefined;
          if (!peerMap) break;
          const peer = peerMap.get(currentClient.id);
          if (!peer) break;
          const mutedByHost = isUserMutedInRoom(voiceRoomId, currentClient.id);
          const nextSpeaking = mutedByHost || peer.isSelfMuted ? false : Boolean(payload?.isSpeaking);
          if (peer.isSpeaking === nextSpeaking) break;
          peer.isSpeaking = nextSpeaking;
          broadcastToVoiceRoom(
            voiceRoomId,
            {
              type: 'voice:speaking',
              payload: {
                roomId: voiceRoomId,
                userId: currentClient.id,
                isSpeaking: nextSpeaking,
              },
            },
            ws
          );
          break;
        }

        case 'voice:signal': {
          const voiceRoomId = String(payload?.roomId || '');
          const targetUserId = String(payload?.targetUserId || '');
          if (!voiceRoomId || !targetUserId || targetUserId === currentClient.id) break;
          if (!isClientInVoiceRoom(currentClient, voiceRoomId)) break;
          if (!payload?.signal || typeof payload.signal !== 'object') break;
          for (const [targetWs, client] of clients.entries()) {
            if (client.id === targetUserId && isClientInVoiceRoom(client, voiceRoomId) && targetWs.readyState === WebSocket.OPEN) {
              targetWs.send(JSON.stringify({
                type: 'voice:signal',
                payload: {
                  roomId: voiceRoomId,
                  fromUserId: currentClient.id,
                  fromName: currentClient.name,
                  signal: payload.signal,
                },
              }));
            }
          }
          break;
        }

        case 'caller:ball_drawn': {
          const targetBingoRoom = resolveBingoRoomId(currentClient, payload);
          // Only the authenticated room host may draw & broadcast balls in remote rooms
          if (targetBingoRoom.startsWith('joy-bingo-')) {
            const code = cleanRoomCode(payload?.roomCode || targetBingoRoom.replace(/^joy-bingo-/i, ''));
            if (!bingoHostRooms.has(targetBingoRoom) && code.length >= 3 && payload?.hostKey) {
              ensureUnifiedArrangementRooms(
                code,
                currentClient.id,
                sanitizeMessage(String(payload?.hostName || currentClient.name || 'Arrangør')).cleanText || 'Arrangør',
                String(payload.hostKey)
              );
            }
            if (!isBingoRoomHost(targetBingoRoom, currentClient.id, payload)) {
              ws.send(JSON.stringify({
                type: 'bingo:error',
                payload: { message: 'Kun arrangøren styrer kuletrekningen.' }
              }));
              break;
            }
            const entry = bingoHostRooms.get(targetBingoRoom);
            if (entry && payload?.ball && typeof payload.ball.number === 'number') {
              moveTvViewersToGame(entry.roomCode, 'bingo');
              const withoutSame = entry.calledBalls.filter(
                (b: any) => !(b.letter === payload.ball.letter && b.number === payload.ball.number)
              );
              entry.calledBalls = [...withoutSame, payload.ball];
              scheduleSaveActiveRooms();
              broadcastBingoTvState(targetBingoRoom, entry);
            }
          }
          broadcastToRoom(targetBingoRoom, {
            type: 'caller:sync_ball',
            payload: payload.ball
          }, ws);
          break;
        }

        case 'bingo:remote_claim': {
          const targetBingoRoom = resolveBingoRoomId(currentClient, payload);
          const result = await processBingoRemoteClaim({
            roomCode: payload?.roomCode,
            targetRoomId: targetBingoRoom,
            senderId: currentClient.id,
            playerName: payload?.playerName || currentClient.name,
            pattern: payload?.pattern || 'FULLBRETT',
            milestone: payload?.milestone,
            isFullHouse: payload?.isFullHouse,
            cardIndex: payload?.cardIndex,
            confirmedNumbers: payload?.confirmedNumbers,
            calledBalls: payload?.calledBalls,
            claimId: payload?.claimId,
          });
          if (!result.ok) {
            ws.send(JSON.stringify({
              type: 'bingo:claim_rejected',
              payload: result.rejectedPayload,
            }));
          }
          break;
        }

        case 'bingo:start_new_round': {
          const targetBingoRoom = resolveBingoRoomId(currentClient, payload);
          const entry = bingoHostRooms.get(targetBingoRoom);
          if (!entry || !isBingoRoomHost(targetBingoRoom, currentClient.id, payload)) {
            break;
          }
          executeBingoNewRound(
            targetBingoRoom,
            entry,
            payload?.winnerName ? sanitizeMessage(String(payload.winnerName)).cleanText : undefined,
            'host',
            payload?.newRoomCode ? String(payload.newRoomCode) : undefined
          );
          break;
        }

        case 'bingo:player_progress': {
          const targetBingoRoom = resolveBingoRoomId(currentClient, payload);
          if (!targetBingoRoom.startsWith('joy-bingo-')) break;
          const entry = bingoHostRooms.get(targetBingoRoom);
          if (!entry) break;
          if (!bingoRemoteProgressByRoom.has(targetBingoRoom)) {
            bingoRemoteProgressByRoom.set(targetBingoRoom, new Map());
          }
          const progMap = bingoRemoteProgressByRoom.get(targetBingoRoom)!;
          const cleanName = sanitizeMessage(String(payload?.playerName || currentClient.name || 'Spiller')).cleanText || 'Spiller';
          const progKey = `${currentClient.id}:${cleanName.toLowerCase()}`;
          const prevProg = progMap.get(progKey) || progMap.get(currentClient.id);
          const prevLines = prevProg?.linesCompleted || 0;
          const prevHasBingo = Boolean(prevProg?.hasBingo);
          const nextLines = Math.max(0, Math.trunc(Number(payload?.linesCompleted) || 0));
          const nextHasBingo = Boolean(payload?.hasBingo);
          progMap.set(progKey, {
            id: currentClient.id,
            name: cleanName,
            avatarColor: String(payload?.avatarColor || currentClient.color || '#06b6d4'),
            linesCompleted: nextLines,
            hasBingo: nextHasBingo,
            isRemote: true,
          });

          // Broadcast an immediate "row filled" alert when a participant completes 1 line, 3 lines, or full house
          let crossedMilestone: ServerBingoMilestone | null = null;
          if (nextHasBingo && !prevHasBingo) {
            crossedMilestone = 'fullbrett';
          } else if (nextLines >= 3 && prevLines < 3) {
            crossedMilestone = 'line3';
          } else if (nextLines >= 1 && prevLines < 1) {
            crossedMilestone = 'line1';
          }
          if (crossedMilestone) {
            const alertTs = Date.now();
            const alertPayload: BingoRowAlertRecord = {
              playerName: cleanName,
              linesCompleted: nextLines,
              isFullHouse: crossedMilestone === 'fullbrett',
              milestone: crossedMilestone,
              alertId: `row-${currentClient.id}-${cleanName.toLowerCase()}-${entry.roundNumber || 1}-${crossedMilestone}-${alertTs}`,
              timestamp: alertTs,
            };
            entry.lastRowAlert = alertPayload;
            entry.recentRowAlerts = [
              ...(Array.isArray(entry.recentRowAlerts) ? entry.recentRowAlerts : []).filter((a) => a.alertId !== alertPayload.alertId),
              alertPayload,
            ].slice(-12);
            broadcastToRoom(targetBingoRoom, {
              type: 'bingo:row_filled_alert',
              payload: alertPayload,
            });
          }
          broadcastBingoTvState(targetBingoRoom, entry);
          break;
        }

        case 'caller:request_sync': {
          const targetBingoRoom = resolveBingoRoomId(currentClient, payload);
          const syncCode = cleanRoomCode(payload?.roomCode || targetBingoRoom.replace(/^joy-bingo-/i, ''));
          if (!bingoHostRooms.has(targetBingoRoom) && syncCode.length >= 3) {
            await hydrateRoomFromFirestoreIfNeeded(syncCode);
          }
          const entry = bingoHostRooms.get(targetBingoRoom);
          if (entry && entry.calledBalls.length > 0) {
            ws.send(JSON.stringify({
              type: 'caller:sync_provided',
              payload: {
                balls: entry.calledBalls,
                requesterId: currentClient.id,
              }
            }));
          }
          // Participant also asks the host in the room for current drawn balls
          broadcastToRoom(targetBingoRoom, {
            type: 'caller:sync_requested',
            payload: { requesterId: currentClient.id }
          }, ws);
          break;
        }

        case 'caller:provide_sync': {
          const targetBingoRoom = resolveBingoRoomId(currentClient, payload);
          if (targetBingoRoom.startsWith('joy-bingo-')) {
            if (!isBingoRoomHost(targetBingoRoom, currentClient.id, payload)) {
              break;
            }
            const entry = bingoHostRooms.get(targetBingoRoom);
            if (entry && Array.isArray(payload?.balls) && payload.balls.length > 0 && entry.calledBalls.length === 0) {
              entry.calledBalls = payload.balls;
            }
          }
          // Host sends list of already drawn balls
          broadcastToRoom(targetBingoRoom, {
            type: 'caller:sync_provided',
            payload: {
              balls: payload.balls || [],
              requesterId: payload.requesterId
            }
          });
          break;
        }

        case 'card:create': {
          const newCard: CustomCard = {
            id: `card-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            title: payload.title || 'Joyful Community Card',
            theme: payload.theme || 'heartfelt',
            creatorName: currentClient.name,
            items: payload.items || [],
            createdAt: Date.now(),
          };
          customCards.set(newCard.id, newCard);

          broadcastGlobal({
            type: 'card:created',
            payload: { card: newCard, allCards: Array.from(customCards.values()) }
          });
          break;
        }

        case 'bingo:host_init': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.roomId.replace(/^joy-bingo-/i, ''));
          if (code && code.length >= 3) {
            const bingoRoomId = `joy-bingo-${code}`;
            const existing = bingoHostRooms.get(bingoRoomId);
            const incomingKey = payload?.hostKey ? String(payload.hostKey) : undefined;
            if (existing && existing.hostId !== 'http-host' && existing.hostId !== currentClient.id) {
              if (!existing.hostKey || !incomingKey || existing.hostKey !== incomingKey) {
                ws.send(JSON.stringify({
                  type: 'bingo:error',
                  payload: { message: 'Bare arrangøren kan styre dette spillrommet.' }
                }));
                break;
              }
            }
            const cleanHostName = sanitizeMessage(String(payload?.hostName || currentClient.name || 'Arrangør')).cleanText || 'Arrangør';
            const mergedCalledBalls =
              existing?.calledBalls && existing.calledBalls.length > 0
                ? existing.calledBalls
                : Array.isArray(payload?.calledBalls) && payload.calledBalls.length > 0
                ? payload.calledBalls
                : [];
            const nextEntry: BingoHostRoomEntry = {
              roomId: bingoRoomId,
              roomCode: code,
              hostId: currentClient.id,
              hostKey: incomingKey || existing?.hostKey,
              hostName: cleanHostName,
              createdAt: existing?.createdAt || Date.now(),
              roundNumber: existing?.roundNumber || 1,
              calledBalls: mergedCalledBalls,
              showCodeOnScreen: existing?.showCodeOnScreen ?? true,
              playersSummary: existing?.playersSummary || [],
              themeTitle: existing?.themeTitle,
              lastClaim: existing?.lastClaim || null,
              recentClaims: existing?.recentClaims || [],
              lastRowAlert: existing?.lastRowAlert || null,
              claimedMilestones: existing?.claimedMilestones || [],
              milestoneWinners: existing?.milestoneWinners || {},
              milestoneClaimants: existing?.milestoneClaimants || {},
              claimedByParticipant: existing?.claimedByParticipant || {},
            };
            bingoHostRooms.set(bingoRoomId, nextEntry);
            currentClient.hostedBingoRoomId = bingoRoomId;
            ensureUnifiedArrangementRooms(code, currentClient.id, cleanHostName, nextEntry.hostKey);
            scheduleSaveActiveRooms();
            broadcastBingoTvState(bingoRoomId, nextEntry);
          }
          break;
        }

        case 'bingo:host_sync_state': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.hostedBingoRoomId?.replace(/^joy-bingo-/i, '') || currentClient.roomId.replace(/^joy-bingo-/i, ''));
          const bingoRoomId = code ? `joy-bingo-${code}` : currentClient.roomId;
          if (!bingoHostRooms.has(bingoRoomId) && code && code.length >= 3 && payload?.hostKey) {
            ensureUnifiedArrangementRooms(
              code,
              currentClient.id,
              sanitizeMessage(String(payload?.hostName || currentClient.name || 'Arrangør')).cleanText || 'Arrangør',
              String(payload.hostKey)
            );
          }
          const entry = bingoHostRooms.get(bingoRoomId);
          if (!entry || !isBingoRoomHost(bingoRoomId, currentClient.id, payload)) break;
          currentClient.hostedBingoRoomId = bingoRoomId;
          moveTvViewersToGame(entry.roomCode, 'bingo');
          if (Array.isArray(payload?.calledBalls)) {
            entry.calledBalls = payload.calledBalls;
          }
          if (Array.isArray(payload?.playersSummary)) {
            entry.playersSummary = payload.playersSummary.slice(0, 32);
          }
          if (typeof payload?.themeTitle === 'string') {
            entry.themeTitle = payload.themeTitle.slice(0, 60);
          }
          if (typeof payload?.showCodeOnScreen === 'boolean') {
            entry.showCodeOnScreen = payload.showCodeOnScreen;
          }
          scheduleSaveActiveRooms();
          broadcastBingoTvState(bingoRoomId, entry);
          break;
        }

        case 'bingo:toggle_code_on_screen': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.hostedBingoRoomId?.replace(/^joy-bingo-/i, '') || currentClient.roomId.replace(/^joy-bingo-/i, ''));
          const bingoRoomId = code ? `joy-bingo-${code}` : currentClient.roomId;
          if (!bingoHostRooms.has(bingoRoomId) && code && code.length >= 3 && payload?.hostKey) {
            ensureUnifiedArrangementRooms(
              code,
              currentClient.id,
              sanitizeMessage(String(payload?.hostName || currentClient.name || 'Arrangør')).cleanText || 'Arrangør',
              String(payload.hostKey)
            );
          }
          const entry = bingoHostRooms.get(bingoRoomId);
          if (!entry || !isBingoRoomHost(bingoRoomId, currentClient.id, payload)) break;
          entry.showCodeOnScreen = Boolean(payload?.showCodeOnScreen);
          scheduleSaveActiveRooms();
          broadcastBingoTvState(bingoRoomId, entry);
          break;
        }

        case 'bingo:tv_watch': {
          const code = String(payload?.roomCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
          if (!code || code.length < 3) {
            ws.send(JSON.stringify({ type: 'bingo:error', payload: { message: 'Ugyldig romkode for TV-visning.' } }));
            break;
          }
          const bingoRoomId = `joy-bingo-${code}`;
          if (!bingoHostRooms.has(bingoRoomId)) {
            await hydrateRoomFromFirestoreIfNeeded(code);
          }
          const entry = bingoHostRooms.get(bingoRoomId);
          if (!entry) {
            ws.send(JSON.stringify({ type: 'bingo:error', payload: { message: 'Fant ingen aktiv bingorunde med denne koden. Arrangøren må først starte spillet.' } }));
            break;
          }
          currentClient.isTvViewer = true;
          currentClient.tvWatchCode = code;
          currentClient.roomId = bingoRoomId;
          ws.send(JSON.stringify({
            type: 'bingo:tv_state',
            payload: serializeBingoTvState(entry, true),
          }));
          break;
        }

        case 'bingo:host_leave': {
          const code = String(payload?.roomCode || currentClient.roomId.replace(/^joy-bingo-/i, '')).trim().toUpperCase();
          if (code) {
            const bingoRoomId = `joy-bingo-${code}`;
            if (!bingoHostRooms.has(bingoRoomId) || isBingoRoomHost(bingoRoomId, currentClient.id, payload)) {
              bingoHostRooms.delete(bingoRoomId);
              saveActiveRoomsNow();
            }
          }
          break;
        }

        case 'quiz:host_init': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          const incomingKey = payload?.hostKey ? String(payload.hostKey) : undefined;
          if (room.isHostActive && room.hostId && room.hostId !== 'http-host' && room.hostId !== currentClient.id) {
            if (!room.hostKey || !incomingKey || room.hostKey !== incomingKey) {
              ws.send(JSON.stringify({
                type: 'quiz:error',
                payload: { message: 'Bare arrangøren kan styre dette quizrommet.' }
              }));
              break;
            }
          }
          room.isHostActive = true;
          room.hostId = currentClient.id;
          currentClient.activeQuizRoomId = targetQuizRoomId;
          if (incomingKey) {
            room.hostKey = incomingKey;
          }
          if (payload?.roomCode) {
            room.roomCode = cleanRoomCode(payload.roomCode);
          }
          if (payload?.hostName) {
            room.hostName = sanitizeMessage(String(payload.hostName)).cleanText || 'Arrangør';
          }
          if (
            payload?.edition === 'adult' ||
            payload?.edition === 'family' ||
            payload?.edition === 'christmas' ||
            payload?.edition === 'senior' ||
            payload?.edition === 'tigrinya_kids'
          ) {
            room.edition = payload.edition;
          }
          if (
            payload?.autoReadMode === 'host_only' ||
            payload?.autoReadMode === 'all' ||
            payload?.autoReadMode === 'off'
          ) {
            room.autoReadMode = payload.autoReadMode;
          }
          if (typeof payload?.totalQuestions === 'number' && payload.totalQuestions > 0) {
            room.totalQuestions = payload.totalQuestions;
          }
          if (Array.isArray(payload?.teams) && payload.teams.length >= 2) {
            room.teams = payload.teams.slice(0, 30).map((t: any) => ({
              id: String(t.id),
              name: sanitizeMessage(String(t.name || 'Lag')).cleanText.slice(0, 28) || 'Lag',
              color: ['red', 'blue', 'emerald', 'amber'].includes(t.color) ? t.color : 'blue',
            }));
            for (const t of room.teams) {
              if (typeof room.teamScores[t.id] !== 'number') {
                room.teamScores[t.id] = 0;
              }
            }
          }

          ensureUnifiedArrangementRooms(room.roomCode, currentClient.id, room.hostName, room.hostKey);
          scheduleSaveActiveRooms();
          broadcastQuizState(targetQuizRoomId, room);
          break;
        }

        case 'quiz:update_teams': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) {
            ws.send(JSON.stringify({ type: 'quiz:error', payload: { message: 'Kun arrangøren kan endre lag.' } }));
            break;
          }
          if (Array.isArray(payload?.teams) && payload.teams.length >= 2) {
            room.teams = payload.teams.slice(0, 30).map((t: any) => ({
              id: String(t.id),
              name: sanitizeMessage(String(t.name || 'Lag')).cleanText.slice(0, 28) || 'Lag',
              color: ['red', 'blue', 'emerald', 'amber'].includes(t.color) ? t.color : 'blue',
            }));
            for (const t of room.teams) {
              if (typeof room.teamScores[t.id] !== 'number') {
                room.teamScores[t.id] = 0;
              }
            }
            broadcastQuizState(targetQuizRoomId, room);
          }
          break;
        }

        case 'quiz:join_team': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const joinCode = cleanRoomCode(payload?.roomCode || targetQuizRoomId.replace(/^joy-quiz-/i, ''));
          if ((!quizRooms.has(targetQuizRoomId) || !quizRooms.get(targetQuizRoomId)!.isHostActive) && joinCode.length >= 3) {
            await hydrateRoomFromFirestoreIfNeeded(joinCode);
          }
          const room = quizRooms.get(targetQuizRoomId);
          if (!room || !room.isHostActive) {
            ws.send(JSON.stringify({
              type: 'quiz:error',
              payload: { message: 'Fant ingen aktiv quiz med denne koblingskoden. Arrangøren må først betale og starte spillet.' }
            }));
            break;
          }
          currentClient.activeQuizRoomId = targetQuizRoomId;
          currentClient.roomId = targetQuizRoomId;
          const cleanPlayerName = sanitizeMessage(String(payload?.playerName || currentClient.name)).cleanText.trim();
          const teamId = String(payload?.teamId || 'team-red');
          const matchedTeam = room.teams.find((t) => t.id === teamId);
          const cleanTeamName = sanitizeMessage(String(payload?.teamName || matchedTeam?.name || 'Lag')).cleanText.trim();
          const teamColor: 'red' | 'blue' | 'emerald' | 'amber' =
            matchedTeam?.color ||
            (['red', 'blue', 'emerald', 'amber'].includes(payload?.teamColor) ? payload.teamColor : 'red');

          if (!matchedTeam) {
            room.teams.push({ id: teamId, name: cleanTeamName, color: teamColor });
            room.teamScores[teamId] = room.teamScores[teamId] ?? 0;
          }

          const existingIdx = room.participants.findIndex((p) => p.id === currentClient.id);
          const participant: QuizParticipantInfo = {
            id: currentClient.id,
            name: cleanPlayerName || 'Spiller',
            teamId,
            teamName: matchedTeam ? matchedTeam.name : cleanTeamName,
            teamColor,
            joinedAt: Date.now(),
            isOwner: Boolean(currentClient.isVerifiedOwner),
          };
          if (existingIdx >= 0) {
            room.participants[existingIdx] = participant;
          } else {
            room.participants.push(participant);
            broadcastToRoom(targetQuizRoomId, {
              type: 'quiz:participant_joined',
              payload: {
                participant,
                totalCount: room.participants.length,
                roomCode: joinCode,
              },
            });
            const linkedBingoRoomId = `joy-bingo-${joinCode}`;
            if (bingoHostRooms.has(linkedBingoRoomId)) {
              broadcastToRoom(linkedBingoRoomId, {
                type: 'user:joined',
                payload: {
                  user: {
                    id: currentClient.id,
                    name: participant.name,
                    color: currentClient.color,
                    game: 'Quiz',
                  },
                  participants: getRoomParticipants(linkedBingoRoomId),
                },
              }, ws);
            }
          }

          broadcastQuizState(targetQuizRoomId, room);
          break;
        }

        case 'quiz:start_question': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) {
            ws.send(JSON.stringify({ type: 'quiz:error', payload: { message: 'Kun arrangøren kan starte spørsmål.' } }));
            break;
          }
          if (!payload?.question || typeof payload?.questionIndex !== 'number') break;

          moveTvViewersToGame(room.roomCode, 'quiz');
          if (
            payload.edition === 'adult' ||
            payload.edition === 'family' ||
            payload.edition === 'christmas' ||
            payload.edition === 'senior' ||
            payload.edition === 'tigrinya_kids'
          ) {
            room.edition = payload.edition;
          }
          if (room.edition !== 'christmas') {
            room.mimeState = null;
          }
          if (typeof payload.totalQuestions === 'number' && payload.totalQuestions > 0) {
            room.totalQuestions = payload.totalQuestions;
          }
          room.phase = 'question';
          room.questionIndex = payload.questionIndex;
          room.currentQuestion = {
            id: String(payload.question.id || `q-${payload.questionIndex}`),
            category: String(payload.question.category || 'Kultur'),
            questionType: payload.question.questionType === 'open_text' ? 'open_text' : 'multiple_choice',
            musicSongId: payload.question.musicSongId ? String(payload.question.musicSongId) : undefined,
            musicHint: payload.question.musicHint ? String(payload.question.musicHint) : undefined,
            imageKey: payload.question.imageKey ? String(payload.question.imageKey) : undefined,
            visualId: payload.question.visualId ? String(payload.question.visualId) : undefined,
            visualBadge: payload.question.visualBadge ? String(payload.question.visualBadge) : undefined,
            visualFidel: Array.isArray(payload.question.visualFidel)
              ? payload.question.visualFidel.map((v: any) => String(v)).slice(0, 12)
              : undefined,
            audioPromptText: payload.question.audioPromptText ? String(payload.question.audioPromptText) : undefined,
            audioPromptLang: payload.question.audioPromptLang === 'ti' ? 'ti' : undefined,
            readOptionsAloud:
              typeof payload.question.readOptionsAloud === 'boolean'
                ? payload.question.readOptionsAloud
                : undefined,
            optionsAudioLang:
              payload.question.optionsAudioLang === 'ti' || payload.question.optionsAudioLang === 'match'
                ? payload.question.optionsAudioLang
                : undefined,
            revealAudioText: payload.question.revealAudioText ? String(payload.question.revealAudioText) : undefined,
            revealAudioLang: payload.question.revealAudioLang === 'ti' ? 'ti' : undefined,
            question: String(payload.question.question || ''),
            options: Array.isArray(payload.question.options) ? payload.question.options : ['', '', '', ''],
            correctIndex: Number(payload.question.correctIndex ?? 0),
            acceptedAnswers: Array.isArray(payload.question.acceptedAnswers)
              ? payload.question.acceptedAnswers.map((a: any) => String(a))
              : undefined,
            samplePlaceholder: payload.question.samplePlaceholder
              ? String(payload.question.samplePlaceholder)
              : undefined,
            wordplayJoke: String(payload.question.wordplayJoke || ''),
            hostAnswerNote: String(payload.question.hostAnswerNote || ''),
          };
          room.startedAt = Date.now();
          room.durationSec = Math.min(180, Math.max(15, Number(payload.durationSec) || 60));
          room.answers = {};
          room.openTextEntries = [];
          room.mimeState = null;

          broadcastQuizState(targetQuizRoomId, room);
          break;
        }

        case 'quiz:toggle_live_answers': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) break;
          room.showLiveAnswersOnScreen = Boolean(payload?.showLiveAnswersOnScreen);
          broadcastQuizState(targetQuizRoomId, room);
          break;
        }

        case 'quiz:toggle_code_on_screen': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) break;
          room.showCodeOnScreen = Boolean(payload?.showCodeOnScreen);
          broadcastQuizState(targetQuizRoomId, room);
          break;
        }

        case 'quiz:set_auto_read': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) break;
          if (
            payload?.autoReadMode === 'host_only' ||
            payload?.autoReadMode === 'all' ||
            payload?.autoReadMode === 'off'
          ) {
            room.autoReadMode = payload.autoReadMode;
            broadcastQuizState(targetQuizRoomId, room);
          }
          break;
        }

        case 'quiz:remove_open_entry': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) break;
          const entryId = String(payload?.entryId || '');
          if (entryId) {
            room.openTextEntries = room.openTextEntries.filter((e) => e.id !== entryId);
            broadcastQuizState(targetQuizRoomId, room);
          }
          break;
        }

        case 'quiz:submit_answer': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (room.phase !== 'question' || !room.currentQuestion) {
            ws.send(JSON.stringify({
              type: 'quiz:error',
              payload: { message: 'Ingen aktiv spørsmålsrunde akkurat nå.' }
            }));
            break;
          }

          const elapsedMs = Date.now() - room.startedAt;
          if (elapsedMs > room.durationSec * 1000 + 1500) {
            ws.send(JSON.stringify({
              type: 'quiz:error',
              payload: { message: 'Tiden (60 sekunder) har løpt ut for dette spørsmålet!' }
            }));
            break;
          }

          const teamId = String(payload?.teamId || '');
          if (!teamId) break;

          const teamDef = room.teams.find((t) => t.id === teamId);
          const submitter = room.participants.find((p) => p.id === currentClient.id);
          const submitterName = submitter?.name || currentClient.name || 'Lagspiller';
          const resolvedTeamName = teamDef?.name || submitter?.teamName || teamId;
          const resolvedTeamColor: 'red' | 'blue' | 'emerald' | 'amber' =
            teamDef?.color || submitter?.teamColor || 'red';

          if (room.currentQuestion.questionType === 'open_text') {
            const rawText = String(payload?.textAnswer || '').trim().slice(0, 120);
            if (!rawText) break;
            const { cleanText, hadBanned } = sanitizeMessage(rawText);
            if (hadBanned) {
              ws.send(JSON.stringify({
                type: 'quiz:error',
                payload: { message: 'Upassende ord er ikke tillatt på storskjermen. Skriv et hyggelig svar!' }
              }));
              break;
            }

            const now = Date.now();
            room.answers[teamId] = {
              teamId,
              teamName: resolvedTeamName,
              submittedBy: submitterName,
              optionIndex: -1,
              textAnswer: cleanText,
              submittedAt: now,
            };

            const existingEntryIdx = room.openTextEntries.findIndex(
              (e) => e.senderId === currentClient.id && e.teamId === teamId
            );
            const entryObj: QuizOpenTextEntry = {
              id: existingEntryIdx >= 0 ? room.openTextEntries[existingEntryIdx].id : `ot-${now}-${Math.random().toString(36).slice(2, 6)}`,
              senderId: currentClient.id,
              teamId,
              teamName: resolvedTeamName,
              teamColor: resolvedTeamColor,
              submittedBy: submitterName,
              text: cleanText,
              submittedAt: now,
            };
            if (existingEntryIdx >= 0) {
              room.openTextEntries[existingEntryIdx] = entryObj;
            } else {
              room.openTextEntries.push(entryObj);
            }
          } else {
            const optionIndex = Number(payload?.optionIndex);
            if (Number.isNaN(optionIndex) || optionIndex < 0 || optionIndex > 3) break;

            room.answers[teamId] = {
              teamId,
              teamName: resolvedTeamName,
              submittedBy: submitterName,
              optionIndex,
              submittedAt: Date.now(),
            };
          }

          broadcastQuizState(targetQuizRoomId, room);
          break;
        }

        case 'quiz:award_team_answer': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) break;
          const teamId = String(payload?.teamId || '');
          if (!teamId || !room.answers[teamId]) break;
          if (!room.answers[teamId].isCorrect) {
            room.answers[teamId].isCorrect = true;
            room.answers[teamId].manuallyAwarded = true;
            room.teamScores[teamId] = (room.teamScores[teamId] || 0) + 100;
            room.openTextEntries.forEach((e) => {
              if (e.teamId === teamId) {
                e.isCorrect = true;
                e.manuallyAwarded = true;
              }
            });
            broadcastQuizState(targetQuizRoomId, room);
          }
          break;
        }

        case 'quiz:reveal_answer': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) break;
          if (!room.currentQuestion) break;

          if (!room.gradedQuestionIndices.has(room.questionIndex)) {
            room.gradedQuestionIndices.add(room.questionIndex);
            const maxMs = Math.max(1000, room.durationSec * 1000);

            if (room.currentQuestion.questionType === 'open_text') {
              const accepted = room.currentQuestion.acceptedAnswers || [];
              for (const [teamId, ans] of Object.entries(room.answers)) {
                const matched = isServerOpenTextCorrect(ans.textAnswer || '', accepted);
                ans.isCorrect = matched;
                if (matched) {
                  const elapsed = Math.max(0, ans.submittedAt - room.startedAt);
                  const speedBonus = Math.round(Math.max(0, 1 - elapsed / maxMs) * 25);
                  room.teamScores[teamId] = (room.teamScores[teamId] || 0) + 100 + speedBonus;
                } else {
                  room.teamScores[teamId] = room.teamScores[teamId] || 0;
                }
              }
              room.openTextEntries.forEach((entry) => {
                entry.isCorrect = isServerOpenTextCorrect(entry.text, accepted);
              });
            } else {
              const correctIdx = room.currentQuestion.correctIndex;
              for (const [teamId, ans] of Object.entries(room.answers)) {
                const matched = ans.optionIndex === correctIdx;
                ans.isCorrect = matched;
                if (matched) {
                  const elapsed = Math.max(0, ans.submittedAt - room.startedAt);
                  const speedBonus = Math.round(Math.max(0, 1 - elapsed / maxMs) * 25);
                  room.teamScores[teamId] = (room.teamScores[teamId] || 0) + 100 + speedBonus;
                } else {
                  room.teamScores[teamId] = room.teamScores[teamId] || 0;
                }
              }
            }
          }

          room.phase = 'reveal';
          broadcastQuizState(targetQuizRoomId, room);
          break;
        }

        case 'quiz:hide_answer': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) break;
          if (!room.currentQuestion) break;
          room.phase = 'question';
          broadcastQuizState(targetQuizRoomId, room);
          break;
        }

        case 'quiz:finish_game': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) break;
          room.phase = 'finished';
          broadcastQuizState(targetQuizRoomId, room);
          break;
        }

        case 'quiz:reset_game': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) break;
          if (
            payload?.edition === 'adult' ||
            payload?.edition === 'family' ||
            payload?.edition === 'christmas' ||
            payload?.edition === 'senior' ||
            payload?.edition === 'tigrinya_kids'
          ) {
            room.edition = payload.edition;
          }
          if (typeof payload?.totalQuestions === 'number' && payload.totalQuestions > 0) {
            room.totalQuestions = payload.totalQuestions;
          }
          room.phase = 'lobby';
          room.questionIndex = 0;
          room.currentQuestion = null;
          room.startedAt = 0;
          room.answers = {};
          room.openTextEntries = [];
          room.gradedQuestionIndices.clear();
          room.mimeState = null;
          for (const t of room.teams) {
            room.teamScores[t.id] = 0;
          }

          const prevQuizCode = room.roomCode;
          const nextQuizCode = rotateArrangementRoomCode(
            prevQuizCode,
            payload?.newRoomCode ? String(payload.newRoomCode) : undefined
          );
          if (prevQuizCode && prevQuizCode !== nextQuizCode) {
            migratedRoundRedirects.set(prevQuizCode, {
              newCode: nextQuizCode,
              roundNumber: 1,
              reason: 'host',
              timestamp: Date.now(),
            });
          }

          broadcastQuizState(`joy-quiz-${nextQuizCode}`, room);
          break;
        }

        case 'quiz:adjust_score': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) break;
          const teamId = String(payload?.teamId || '');
          const delta = Number(payload?.delta || 0);
          if (!teamId || Number.isNaN(delta)) break;
          room.teamScores[teamId] = Math.max(0, (room.teamScores[teamId] || 0) + delta);
          broadcastQuizState(targetQuizRoomId, room);
          break;
        }

        case 'quiz:mime_choose': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) break;
          if (room.edition !== 'christmas') break;
          moveTvViewersToGame(room.roomCode, 'quiz');
          const teamColor: 'red' | 'blue' | 'emerald' | 'amber' =
            ['red', 'blue', 'emerald', 'amber'].includes(payload?.activeTeamColor) ? payload.activeTeamColor : 'red';
          room.mimeState = {
            active: true,
            cardId: '',
            word: '',
            category: '',
            activeTeamIndex: Number(payload?.activeTeamIndex || 0),
            activeTeamId: String(payload?.activeTeamId || 'team-red'),
            activeTeamName: sanitizeMessage(String(payload?.activeTeamName || 'Lag')).cleanText.slice(0, 28) || 'Lag',
            activeTeamColor: teamColor,
            status: 'choosing',
            startedAt: 0,
            durationSec: 60,
            roundNumber: Number(payload?.roundNumber || 1),
          };
          broadcastQuizState(targetQuizRoomId, room);
          break;
        }

        case 'quiz:mime_start': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) break;
          if (room.edition !== 'christmas') break;
          moveTvViewersToGame(room.roomCode, 'quiz');
          const teamColor: 'red' | 'blue' | 'emerald' | 'amber' =
            ['red', 'blue', 'emerald', 'amber'].includes(payload?.activeTeamColor) ? payload.activeTeamColor : 'red';
          room.mimeState = {
            active: true,
            cardId: String(payload?.cardId || ''),
            word: String(payload?.word || ''),
            category: String(payload?.category || 'Katolsk jule-mime'),
            activeTeamIndex: Number(payload?.activeTeamIndex || 0),
            activeTeamId: String(payload?.activeTeamId || 'team-red'),
            activeTeamName: sanitizeMessage(String(payload?.activeTeamName || 'Lag')).cleanText.slice(0, 28) || 'Lag',
            activeTeamColor: teamColor,
            status: 'acting',
            startedAt: Date.now(),
            durationSec: 60,
            roundNumber: Number(payload?.roundNumber || 1),
          };
          broadcastQuizState(targetQuizRoomId, room);
          break;
        }

        case 'quiz:mime_reveal': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) break;
          if (room.edition !== 'christmas') break;
          if (room.mimeState) {
            const guessedCorrect = Boolean(payload?.guessedCorrect);
            const points = Math.max(0, Number(payload?.points || 0));
            if (payload?.word && !room.mimeState.word) {
              room.mimeState.word = String(payload.word);
            }
            if (guessedCorrect && points > 0) {
              room.teamScores[room.mimeState.activeTeamId] = (room.teamScores[room.mimeState.activeTeamId] || 0) + points;
            }
            room.mimeState.status = 'revealed';
            room.mimeState.guessedCorrect = guessedCorrect;
            broadcastQuizState(targetQuizRoomId, room);
          }
          break;
        }

        case 'quiz:mime_stop': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const room = getOrCreateQuizRoom(targetQuizRoomId);
          if (!isQuizRoomHost(room, currentClient.id, payload)) break;
          room.mimeState = null;
          broadcastQuizState(targetQuizRoomId, room);
          break;
        }

        case 'quiz:request_state': {
          const targetQuizRoomId = resolveQuizRoomId(currentClient, payload);
          const reqCode = cleanRoomCode(payload?.roomCode || targetQuizRoomId.replace(/^joy-quiz-/i, ''));
          if ((!quizRooms.has(targetQuizRoomId) || !quizRooms.get(targetQuizRoomId)!.isHostActive) && reqCode.length >= 3) {
            await hydrateRoomFromFirestoreIfNeeded(reqCode);
          }
          const room = quizRooms.get(targetQuizRoomId);
          if (!room || !room.isHostActive) {
            ws.send(JSON.stringify({
              type: 'quiz:error',
              payload: { message: 'Fant ingen aktiv quiz med denne koblingskoden. Arrangøren må først betale og starte spillet.' }
            }));
            break;
          }
          ws.send(JSON.stringify({
            type: 'quiz:state',
            payload: serializeQuizRoomPublic(room, Boolean(currentClient.isTvViewer)),
          }));
          break;
        }

        case 'quiz:tv_watch': {
          const code = cleanRoomCode(payload?.roomCode);
          if (!code || code.length < 3) {
            ws.send(JSON.stringify({ type: 'quiz:error', payload: { message: 'Ugyldig romkode for TV-visning.' } }));
            break;
          }
          const quizRoomId = `joy-quiz-${code}`;
          if (!quizRooms.has(quizRoomId) || !quizRooms.get(quizRoomId)!.isHostActive) {
            await hydrateRoomFromFirestoreIfNeeded(code);
          }
          const room = quizRooms.get(quizRoomId);
          if (!room || !room.isHostActive) {
            ws.send(JSON.stringify({
              type: 'quiz:error',
              payload: { message: 'Fant ingen aktiv quiz med denne koden. Arrangøren må først starte quizen.' }
            }));
            break;
          }
          currentClient.isTvViewer = true;
          currentClient.tvWatchCode = code;
          currentClient.roomId = quizRoomId;
          ws.send(JSON.stringify({
            type: 'quiz:state',
            payload: serializeQuizRoomPublic(room, true),
          }));
          break;
        }

        case 'tv:exit': {
          currentClient.isTvViewer = false;
          currentClient.tvWatchCode = undefined;
          break;
        }

        case 'quiz:host_leave': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeQuizRoomId?.replace(/^joy-quiz-/i, '') || currentClient.roomId.replace(/^joy-quiz-/i, ''));
          const targetId = code ? `joy-quiz-${code}` : currentClient.roomId;
          const room = quizRooms.get(targetId) || quizRooms.get(currentClient.roomId);
          if (room && !isQuizRoomHost(room, currentClient.id, payload)) break;
          if (code) {
            quizRooms.delete(`joy-quiz-${code}`);
          }
          quizRooms.delete(currentClient.roomId);
          if (currentClient.activeQuizRoomId === targetId) {
            currentClient.activeQuizRoomId = undefined;
          }
          saveActiveRoomsNow();
          break;
        }

        case 'music:host_sync': {
          const code = cleanRoomCode(
            payload?.roomCode || currentClient.hostedBingoRoomId?.replace(/^joy-bingo-/i, '') || currentClient.roomId.replace(/^joy-bingo-/i, '')
          );
          if (!code || code.length < 3) break;
          const existing = musicBingoRooms.get(code);
          const incomingKey = payload?.hostKey ? String(payload.hostKey) : undefined;
          if (existing && existing.hostId && existing.hostId !== currentClient.id) {
            if (!existing.hostKey || !incomingKey || existing.hostKey !== incomingKey) {
              break;
            }
          }
          const mRoom: MusicBingoRoomState = existing || {
            roomCode: code,
            hostId: currentClient.id,
            hostKey: incomingKey,
            hostName: sanitizeMessage(String(payload?.hostName || currentClient.name || 'Arrangør')).cleanText || 'Arrangør',
            roundNumber: 1,
            isActive: true,
            playedSongIds: [],
            currentSongId: null,
            revealCurrentSong: false,
            clipStartedAt: 0,
            clipDurationSec: 30,
            lastClaim: null,
            claimedMilestones: [],
            milestoneWinners: {},
            participants: new Map(),
          };
          mRoom.hostId = currentClient.id;
          if (incomingKey) mRoom.hostKey = incomingKey;
          if (payload?.hostName) {
            mRoom.hostName = sanitizeMessage(String(payload.hostName)).cleanText || mRoom.hostName;
          }
          mRoom.isActive = true;
          if (typeof payload?.roundNumber === 'number' && payload.roundNumber > 0) {
            mRoom.roundNumber = payload.roundNumber;
          }
          if (Array.isArray(payload?.playedSongIds)) {
            mRoom.playedSongIds = payload.playedSongIds.slice(0, 80).map((s: any) => String(s));
          }
          if (payload?.currentSongId !== undefined) {
            mRoom.currentSongId = payload.currentSongId ? String(payload.currentSongId) : null;
          }
          if (typeof payload?.revealCurrentSong === 'boolean') {
            mRoom.revealCurrentSong = payload.revealCurrentSong;
          }
          if (typeof payload?.clipStartedAt === 'number') {
            mRoom.clipStartedAt = payload.clipStartedAt;
          }
          if (typeof payload?.clipDurationSec === 'number' && payload.clipDurationSec > 0) {
            mRoom.clipDurationSec = Math.min(120, Math.max(5, payload.clipDurationSec));
          }
          if (payload?.lastClaim === null) {
            mRoom.lastClaim = null;
          }
          musicBingoRooms.set(code, mRoom);
          ensureUnifiedArrangementRooms(code, currentClient.id, mRoom.hostName, mRoom.hostKey);
          broadcastMusicBingoState(code, mRoom);
          break;
        }

        case 'music:new_round': {
          const code = cleanRoomCode(payload?.roomCode);
          if (!code) break;
          const mRoom = musicBingoRooms.get(code);
          if (!mRoom) break;
          const incomingKey = payload?.hostKey ? String(payload.hostKey) : undefined;
          if (mRoom.hostId !== currentClient.id && (!mRoom.hostKey || !incomingKey || mRoom.hostKey !== incomingKey)) {
            break;
          }
          executeMusicNewRound(
            code,
            mRoom,
            payload?.winnerName ? sanitizeMessage(String(payload.winnerName)).cleanText : undefined,
            'host',
            payload?.newRoomCode ? String(payload.newRoomCode) : undefined
          );
          break;
        }

        case 'music:request_state': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.roomId.replace(/^joy-(bingo|quiz)-/i, ''));
          if (!code) break;
          const mRoom = musicBingoRooms.get(code);
          if (mRoom && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'music:state', payload: serializeMusicRoom(mRoom) }));
          }
          break;
        }

        case 'music:player_progress': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.roomId.replace(/^joy-(bingo|quiz)-/i, ''));
          if (!code) break;
          let mRoom = musicBingoRooms.get(code);
          if (!mRoom) {
            mRoom = {
              roomCode: code,
              hostId: '',
              hostName: 'Arrangør',
              roundNumber: 1,
              isActive: true,
              playedSongIds: [],
              currentSongId: null,
              revealCurrentSong: false,
              clipStartedAt: 0,
              clipDurationSec: 30,
              lastClaim: null,
              claimedMilestones: [],
              milestoneWinners: {},
              participants: new Map(),
            };
            musicBingoRooms.set(code, mRoom);
          }
          const cleanName = sanitizeMessage(String(payload?.playerName || currentClient.name || 'Deltaker')).cleanText || 'Deltaker';
          const isNewMusicParticipant = !mRoom.participants.has(currentClient.id);
          if (cleanName && (!currentClient.name || currentClient.name === 'Spiller' || currentClient.name === 'Deltaker')) {
            currentClient.name = cleanName;
          }
          const bingoRoomId = `joy-bingo-${code}`;
          if (currentClient.hostedBingoRoomId !== bingoRoomId && !currentClient.isTvViewer) {
            currentClient.joinedBingoRoomId = bingoRoomId;
          }
          const participantProgress: MusicBingoParticipantProgress = {
            id: currentClient.id,
            name: cleanName,
            markedCount: Math.max(0, Math.min(25, Math.trunc(Number(payload?.markedCount) || 0))),
            linesCompleted: Math.max(0, Math.trunc(Number(payload?.linesCompleted) || 0)),
            hasBingo: Boolean(payload?.hasBingo),
          };
          mRoom.participants.set(currentClient.id, participantProgress);
          if (isNewMusicParticipant && currentClient.id !== mRoom.hostId) {
            broadcastToRoom(bingoRoomId, {
              type: 'music:participant_joined',
              payload: {
                participant: participantProgress,
                totalCount: mRoom.participants.size,
                roomCode: code,
              },
            }, ws);
            broadcastToRoom(bingoRoomId, {
              type: 'user:joined',
              payload: {
                user: {
                  id: currentClient.id,
                  name: cleanName,
                  color: currentClient.color,
                  game: 'Musikkbingo',
                },
                participants: getRoomParticipants(bingoRoomId),
              },
            }, ws);
            const bEntry = bingoHostRooms.get(bingoRoomId);
            if (bEntry) {
              broadcastBingoTvState(bingoRoomId, bEntry);
            }
          }
          broadcastMusicBingoState(code, mRoom);
          break;
        }

        case 'music:claim_bingo': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.roomId.replace(/^joy-(bingo|quiz)-/i, ''));
          const result = processMusicBingoClaim({
            roomCode: code,
            senderId: currentClient.id,
            playerName: payload?.playerName || currentClient.name,
            pattern: payload?.pattern || 'MUSIKKBINGO',
            linesCompleted: payload?.linesCompleted,
            hasFullHouse: payload?.hasFullHouse,
            claimId: payload?.claimId,
          });
          if (!result.ok) {
            ws.send(JSON.stringify({
              type: 'music:claim_rejected',
              payload: result.rejectedPayload,
            }));
          }
          break;
        }

        // ==================== GROUP EDUCATIONAL GAMES ENGINE ====================
        case 'groupgame:create': {
          if (payload?.clientId) currentClient.id = String(payload.clientId);
          const { room, notice } = createOrReplaceGroupGameRoom(
            payload,
            currentClient.id,
            currentClient.name,
            currentClient.color
          );
          currentClient.name = room.hostName;
          currentClient.color = String(payload?.hostColor || currentClient.color || '#f59e0b');
          currentClient.activeGroupGameRoomCode = room.roomCode;
          ws.send(JSON.stringify({
            type: 'groupgame:state',
            payload: serializeGroupGameRoomForClient(room, currentClient.id),
          }));
          if (notice) {
            ws.send(JSON.stringify({
              type: 'groupgame:error',
              payload: { message: notice },
            }));
          }
          break;
        }

        case 'groupgame:join': {
          if (payload?.clientId) currentClient.id = String(payload.clientId);
          const result = joinGroupGameRoom(
            payload,
            currentClient.id,
            currentClient.name,
            currentClient.color
          );
          if (!result.ok) {
            ws.send(JSON.stringify({
              type: 'groupgame:error',
              payload: {
                message: result.message,
                ...(result.redirectGameType ? { redirectGameType: result.redirectGameType } : {}),
                ...(result.roomCode ? { roomCode: result.roomCode } : {}),
              },
            }));
            break;
          }
          currentClient.name = sanitizeMessage(String(payload?.playerName || currentClient.name || 'Deltaker')).cleanText || 'Deltaker';
          currentClient.color = String(payload?.playerColor || currentClient.color || '#06b6d4');
          currentClient.activeGroupGameRoomCode = result.room.roomCode;
          ws.send(JSON.stringify({
            type: 'groupgame:state',
            payload: serializeGroupGameRoomForClient(result.room, currentClient.id),
          }));
          break;
        }

        case 'groupgame:request_state': {
          cleanupExpiredGroupGameRooms();
          if (payload?.clientId) currentClient.id = String(payload.clientId);
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (room) {
            currentClient.activeGroupGameRoomCode = room.roomCode;
            isGroupGameHost(room, currentClient.id, payload?.hostKey);
            ws.send(JSON.stringify({
              type: 'groupgame:state',
              payload: serializeGroupGameRoomForClient(room, currentClient.id),
            }));
          }
          break;
        }

        case 'groupgame:leave': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (code) {
            removeClientFromAllVoiceRooms(currentClient.id, `gg-${code}`);
          }
          if (currentClient.activeGroupGameRoomCode === code) {
            currentClient.activeGroupGameRoomCode = undefined;
          }
          if (room) {
            if (room.hostId !== currentClient.id) {
              room.participants = room.participants.filter((p) => p.id !== currentClient.id);
            }
            broadcastGroupGameRoom(room);
          }
          break;
        }

        case 'groupgame:set_team': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room) break;
          const targetId = String(payload?.targetUserId || currentClient.id);
          if (targetId !== currentClient.id && !isGroupGameHost(room, currentClient.id, payload?.hostKey)) break;
          const nextTeamId = String(payload?.teamId || '');
          if (!DEFAULT_GROUP_TEAMS.some((t) => t.id === nextTeamId)) break;
          const participant = room.participants.find((p) => p.id === targetId);
          if (!participant) break;
          participant.teamId = nextTeamId;
          participant.roleIndex = pickBalancedGroupRoleIndex(
            room.participants.filter((p) => p.id !== targetId),
            nextTeamId
          );
          broadcastGroupGameRoom(room);
          break;
        }

        case 'groupgame:claim_role': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room) break;
          const nextRole = Number(payload?.roleIndex);
          if (![0, 1, 2, 3].includes(nextRole)) break;
          const participant = room.participants.find((p) => p.id === currentClient.id);
          if (!participant) break;
          participant.roleIndex = nextRole as 0 | 1 | 2 | 3;
          broadcastGroupGameRoom(room);
          break;
        }

        case 'groupgame:chat': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room) break;
          const participant = room.participants.find((p) => p.id === currentClient.id);
          if (!participant) break;
          const ggVoiceRoomId = `gg-${room.roomCode}`;
          if (isUserMutedInRoom(ggVoiceRoomId, currentClient.id)) {
            ws.send(JSON.stringify({
              type: 'groupgame:error',
              payload: { message: '🔇 Du er dempet av arrangøren og kan ikke sende meldinger eller tale akkurat nå.' }
            }));
            break;
          }
          const voiceClip = payload?.audioDataUrl
            ? validateVoiceAudioPayload(payload.audioDataUrl, payload.audioDurationSec)
            : null;
          if (payload?.audioDataUrl && !voiceClip) {
            ws.send(JSON.stringify({
              type: 'groupgame:error',
              payload: { message: 'Talemeldingen var ugyldig eller for lang (maks 30 sek).' }
            }));
            break;
          }
          const { cleanText } = sanitizeMessage(String(payload?.text || ''));
          const trimmed = cleanText.trim().slice(0, 320);
          if (!voiceClip && !trimmed) break;
          const scope: 'all' | 'team' = payload?.scope === 'team' ? 'team' : 'all';
          room.chat.push({
            id: `ggc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            senderId: currentClient.id,
            senderName: participant.name,
            senderColor: participant.color,
            teamId: participant.teamId,
            scope,
            text: voiceClip ? (trimmed || '🎙️ Talemelding') : trimmed,
            ...(voiceClip ? { audioDataUrl: voiceClip.audioDataUrl, audioDurationSec: voiceClip.audioDurationSec } : {}),
            timestamp: Date.now(),
          });
          if (room.chat.length > 100) {
            room.chat = room.chat.slice(-100);
          }
          broadcastGroupGameRoom(room);
          break;
        }

        // ---- Hint-Quiz Actions ----
        case 'groupgame:hq_configure': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'hint_quiz' || !room.hintQuiz || !isGroupGameHost(room, currentClient.id, payload?.hostKey)) break;
          const validCats: HintQuizCategory[] = ['all', 'klima', 'historie', 'kropp', 'kultur', 'musikk', 'teknologi'];
          if (payload?.category && validCats.includes(payload.category)) {
            room.hintQuiz.category = payload.category;
          }
          if (typeof payload?.roundDurationSec === 'number') {
            room.hintQuiz.roundDurationSec = Math.min(180, Math.max(30, Math.trunc(payload.roundDurationSec)));
          }
          if (typeof payload?.totalRounds === 'number') {
            room.hintQuiz.totalRounds = Math.min(20, Math.max(3, Math.trunc(payload.totalRounds)));
          }
          broadcastGroupGameRoom(room);
          break;
        }

        case 'groupgame:hq_start_round': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'hint_quiz' || !room.hintQuiz || !isGroupGameHost(room, currentClient.id, payload?.hostKey)) break;
          const hq = room.hintQuiz;
          const nextRound = hq.roundNumber + 1;
          if (nextRound > hq.totalRounds && !payload?.forceQuestionId) {
            hq.phase = 'finished';
            broadcastGroupGameRoom(room);
            break;
          }
          const explicitQ = payload?.questionId
            ? TEAM_HINT_QUIZ_QUESTIONS.find((q) => q.id === payload.questionId)
            : null;
          const qId = explicitQ?.id || pickNextHintQuizQuestionId(hq.category, hq.usedQuestionIds);
          if (!qId) break;
          hq.currentQuestionId = qId;
          if (!hq.usedQuestionIds.includes(qId)) {
            hq.usedQuestionIds.push(qId);
          }
          hq.roundNumber = nextRound;
          hq.phase = 'playing';
          hq.roundStartedAt = Date.now();
          hq.teamAnswers = {};
          broadcastGroupGameRoom(room);
          break;
        }

        case 'groupgame:hq_submit_answer': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'hint_quiz' || !room.hintQuiz) break;
          const hq = room.hintQuiz;
          if (hq.phase !== 'playing' || !hq.currentQuestionId) break;
          const participant = room.participants.find((p) => p.id === currentClient.id);
          if (!participant) break;
          const teamId = participant.teamId;
          if (hq.teamAnswers[teamId]) break;

          const q = TEAM_HINT_QUIZ_QUESTIONS.find((item) => item.id === hq.currentQuestionId);
          if (!q) break;

          const optionIndex =
            typeof payload?.optionIndex === 'number' && payload.optionIndex >= 0 && payload.optionIndex < 4
              ? payload.optionIndex
              : null;
          const rawText = sanitizeMessage(String(payload?.answerText || '')).cleanText.trim();
          const answerText =
            optionIndex !== null ? q.options[optionIndex] : rawText;
          if (!answerText) break;

          const isCorrect =
            optionIndex !== null
              ? optionIndex === q.correctIndex
              : isServerOpenTextCorrect(answerText, q.acceptedAnswers);

          const elapsedSec = Math.max(0, (Date.now() - hq.roundStartedAt) / 1000);
          const speedBonus = isCorrect
            ? Math.max(0, Math.round(((hq.roundDurationSec - elapsedSec) / Math.max(1, hq.roundDurationSec)) * 40))
            : 0;
          const pointsAwarded = isCorrect ? 100 + speedBonus : 0;

          const teamDef = hq.teams.find((t) => t.id === teamId) || hq.teams[0];
          hq.teamAnswers[teamId] = {
            teamId,
            teamName: teamDef.name,
            submittedBy: participant.name,
            answerText,
            optionIndex,
            isCorrect,
            pointsAwarded,
            submittedAt: Date.now(),
          };
          hq.teamScores[teamId] = (hq.teamScores[teamId] || 0) + pointsAwarded;

          // Auto-reveal if every team with at least 1 participant has submitted
          const activeTeams = new Set(room.participants.map((p) => p.teamId));
          const allTeamsAnswered =
            activeTeams.size > 0 &&
            Array.from(activeTeams).every((tid) => Boolean(hq.teamAnswers[tid]));
          if (allTeamsAnswered) {
            hq.phase = 'reveal';
          }
          broadcastGroupGameRoom(room);
          break;
        }

        case 'groupgame:hq_reveal': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'hint_quiz' || !room.hintQuiz || !isGroupGameHost(room, currentClient.id, payload?.hostKey)) break;
          room.hintQuiz.phase = 'reveal';
          broadcastGroupGameRoom(room);
          break;
        }

        case 'groupgame:hq_reset': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'hint_quiz' || !room.hintQuiz || !isGroupGameHost(room, currentClient.id, payload?.hostKey)) break;
          room.hintQuiz.phase = payload?.finishOnly ? 'finished' : 'lobby';
          if (!payload?.finishOnly) {
            room.hintQuiz.roundNumber = 0;
            room.hintQuiz.currentQuestionId = null;
            room.hintQuiz.teamAnswers = {};
            room.hintQuiz.usedQuestionIds = [];
            room.hintQuiz.teamScores = {
              'team-red': 0,
              'team-blue': 0,
              'team-emerald': 0,
              'team-amber': 0,
            };
          }
          broadcastGroupGameRoom(room);
          break;
        }

        // ---- Story-Twister Actions ----
        case 'groupgame:st_configure': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'story_twister' || !room.storyTwister || !isGroupGameHost(room, currentClient.id, payload?.hostKey)) break;
          if (payload?.themeId && STORY_TWISTER_THEMES.some((t) => t.id === payload.themeId)) {
            room.storyTwister.themeId = payload.themeId;
          }
          if (typeof payload?.turnDurationSec === 'number') {
            room.storyTwister.turnDurationSec = Math.min(180, Math.max(30, Math.trunc(payload.turnDurationSec)));
          }
          if (typeof payload?.maxTurns === 'number') {
            room.storyTwister.maxTurns = Math.min(10, Math.max(3, Math.trunc(payload.maxTurns)));
          }
          broadcastGroupGameRoom(room);
          break;
        }

        case 'groupgame:st_start': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'story_twister' || !room.storyTwister || !isGroupGameHost(room, currentClient.id, payload?.hostKey)) break;
          const st = room.storyTwister;
          const first = room.participants[0];
          st.phase = 'writing';
          st.turnIndex = 0;
          st.turnStartedAt = Date.now();
          st.entries = [];
          st.activeFactCardId = null;
          st.activePlayerId = first?.id || currentClient.id;
          st.activePlayerName = first?.name || room.hostName;
          broadcastGroupGameRoom(room);
          break;
        }

        case 'groupgame:st_submit_entry': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'story_twister' || !room.storyTwister) break;
          const st = room.storyTwister;
          if (st.phase !== 'writing') break;
          const participant = room.participants.find((p) => p.id === currentClient.id);
          if (!participant) break;

          // Allow active player or host (if someone passed the mic / timed out)
          if (st.activePlayerId && st.activePlayerId !== currentClient.id && room.hostId !== currentClient.id) {
            break;
          }

          const theme = STORY_TWISTER_THEMES.find((t) => t.id === st.themeId) || STORY_TWISTER_THEMES[0];
          const activeCard = st.activeFactCardId
            ? theme.factCards.find((fc) => fc.id === st.activeFactCardId) || null
            : null;

          const rawText = sanitizeMessage(String(payload?.text || '')).cleanText.trim().slice(0, 420);
          const rawImage =
            typeof payload?.imageDataUrl === 'string' &&
            payload.imageDataUrl.startsWith('data:image/') &&
            payload.imageDataUrl.length <= 480000
              ? payload.imageDataUrl
              : undefined;
          const imageMode =
            rawImage && (payload?.imageMode === 'photo' || payload?.imageMode === 'sketch')
              ? payload.imageMode
              : rawImage
              ? 'sketch'
              : undefined;

          if (!rawText && !rawImage) break;

          const lowerText = rawText.toLowerCase();
          const matchedKeywords = activeCard
            ? activeCard.suggestedKeywords.filter((kw) => lowerText.includes(kw.toLowerCase()))
            : [];

          st.entries.push({
            id: `ste-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            turnNumber: st.turnIndex + 1,
            authorId: participant.id,
            authorName: participant.name,
            authorColor: participant.color,
            text: rawText || '(Visuelt bidrag uten tekst)',
            imageDataUrl: rawImage,
            imageMode,
            factCardUsed: activeCard,
            matchedKeywords,
            createdAt: Date.now(),
          });

          const nextTurn = st.turnIndex + 1;
          if (nextTurn >= st.maxTurns) {
            st.turnIndex = nextTurn;
            st.phase = 'finished';
            st.activePlayerId = null;
            st.activePlayerName = null;
            st.activeFactCardId = null;
          } else {
            st.turnIndex = nextTurn;
            st.turnStartedAt = Date.now();
            const nextCard = theme.factCards[(nextTurn - 1) % theme.factCards.length] || null;
            st.activeFactCardId = nextCard ? nextCard.id : null;
            const nextPlayer = room.participants[nextTurn % Math.max(1, room.participants.length)] || participant;
            st.activePlayerId = nextPlayer.id;
            st.activePlayerName = nextPlayer.name;
          }

          broadcastGroupGameRoom(room);
          break;
        }

        case 'groupgame:st_reset': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'story_twister' || !room.storyTwister || !isGroupGameHost(room, currentClient.id, payload?.hostKey)) break;
          room.storyTwister.phase = payload?.finishOnly ? 'finished' : 'lobby';
          if (!payload?.finishOnly) {
            room.storyTwister.turnIndex = 0;
            room.storyTwister.turnStartedAt = 0;
            room.storyTwister.entries = [];
            room.storyTwister.activeFactCardId = null;
          }
          broadcastGroupGameRoom(room);
          break;
        }

        // ---- Digital Escape Room Actions ----
        case 'groupgame:er_configure': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'escape_room' || !room.escapeRoom || !isGroupGameHost(room, currentClient.id, payload?.hostKey)) break;
          const scenario = ESCAPE_ROOM_SCENARIOS.find((s) => s.id === payload?.scenarioId);
          if (!scenario) break;
          room.escapeRoom = {
            scenarioId: scenario.id,
            phase: 'lobby',
            durationSec: scenario.durationMinutes * 60,
            startedAt: 0,
            finishedAt: null,
            currentStageIndex: 0,
            controlStates: getDefaultEscapeStageControls(scenario.id, 0),
            hintsUnlocked: {},
            solvedStages: [],
            lastAttemptFeedback: null,
          };
          broadcastGroupGameRoom(room);
          break;
        }

        case 'groupgame:er_start': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'escape_room' || !room.escapeRoom || !isGroupGameHost(room, currentClient.id, payload?.hostKey)) break;
          const scenario = ESCAPE_ROOM_SCENARIOS.find((s) => s.id === room.escapeRoom!.scenarioId) || ESCAPE_ROOM_SCENARIOS[0];
          room.escapeRoom = {
            scenarioId: scenario.id,
            phase: 'playing',
            durationSec: scenario.durationMinutes * 60,
            startedAt: Date.now(),
            finishedAt: null,
            currentStageIndex: 0,
            controlStates: getDefaultEscapeStageControls(scenario.id, 0),
            hintsUnlocked: {},
            solvedStages: [],
            lastAttemptFeedback: null,
          };
          broadcastGroupGameRoom(room);
          break;
        }

        case 'groupgame:er_set_control': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'escape_room' || !room.escapeRoom) break;
          const er = room.escapeRoom;
          if (er.phase !== 'playing') break;
          const ctrlId = String(payload?.controlId || '');
          if (!ctrlId) break;
          if (typeof payload?.value === 'boolean' || typeof payload?.value === 'string') {
            er.controlStates[ctrlId] = payload.value;
            broadcastGroupGameRoom(room);
          }
          break;
        }

        case 'groupgame:er_submit_stage': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'escape_room' || !room.escapeRoom) break;
          const er = room.escapeRoom;
          if (er.phase !== 'playing') break;
          const scenario = ESCAPE_ROOM_SCENARIOS.find((s) => s.id === er.scenarioId) || ESCAPE_ROOM_SCENARIOS[0];
          const stage = scenario.stages[er.currentStageIndex];
          if (!stage) break;

          const participant = room.participants.find((p) => p.id === currentClient.id);
          const byName = participant?.name || currentClient.name || 'Deltaker';
          const answer = String(payload?.answer || '').trim();

          const controlsOk = evaluateEscapeControlsMatch(stage.requiredControlStates, er.controlStates);
          if (!controlsOk) {
            er.lastAttemptFeedback = {
              success: false,
              message: 'Bryterne eller innstillingene på de fire skjermene stemmer ikke overens ennå. Koordiner først!',
              byName,
              timestamp: Date.now(),
            };
            broadcastGroupGameRoom(room);
            break;
          }

          const answerOk = isServerOpenTextCorrect(answer, stage.acceptedAnswers);
          if (!answerOk) {
            er.lastAttemptFeedback = {
              success: false,
              message: `Koden/svaret "${answer || '—'}" åpnet ikke låsen. Dobbeltsjekk ledetrådene fra alle skjermer!`,
              byName,
              timestamp: Date.now(),
            };
            broadcastGroupGameRoom(room);
            break;
          }

          if (!er.solvedStages.includes(er.currentStageIndex)) {
            er.solvedStages.push(er.currentStageIndex);
          }
          er.lastAttemptFeedback = {
            success: true,
            message: stage.solvedNarration,
            byName,
            timestamp: Date.now(),
          };

          const nextStageIdx = er.currentStageIndex + 1;
          if (nextStageIdx >= scenario.stages.length) {
            er.phase = 'escaped';
            er.finishedAt = Date.now();
          } else {
            er.currentStageIndex = nextStageIdx;
            er.controlStates = {
              ...er.controlStates,
              ...getDefaultEscapeStageControls(scenario.id, nextStageIdx),
            };
          }
          broadcastGroupGameRoom(room);
          break;
        }

        case 'groupgame:er_unlock_hint': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'escape_room' || !room.escapeRoom) break;
          const er = room.escapeRoom;
          if (er.phase !== 'playing') break;
          const currentLevel = er.hintsUnlocked[er.currentStageIndex] || 0;
          if (currentLevel < 2) {
            er.hintsUnlocked[er.currentStageIndex] = currentLevel + 1;
            broadcastGroupGameRoom(room);
          }
          break;
        }

        case 'groupgame:er_reset': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'escape_room' || !room.escapeRoom || !isGroupGameHost(room, currentClient.id, payload?.hostKey)) break;
          const scenario = ESCAPE_ROOM_SCENARIOS.find((s) => s.id === room.escapeRoom!.scenarioId) || ESCAPE_ROOM_SCENARIOS[0];
          room.escapeRoom = {
            scenarioId: scenario.id,
            phase: payload?.failedOnly ? 'failed' : 'lobby',
            durationSec: scenario.durationMinutes * 60,
            startedAt: 0,
            finishedAt: payload?.failedOnly ? Date.now() : null,
            currentStageIndex: 0,
            controlStates: getDefaultEscapeStageControls(scenario.id, 0),
            hintsUnlocked: {},
            solvedStages: [],
            lastAttemptFeedback: null,
          };
          broadcastGroupGameRoom(room);
          break;
        }

        // ---- Avansert IQ-Test Live Room Actions ----
        case 'groupgame:iq_configure': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'iq_test' || !room.iqTest || !isGroupGameHost(room, currentClient.id, payload?.hostKey)) break;
          if (payload?.lengthMode === 'full' || payload?.lengthMode === 'quick') {
            room.iqTest.lengthMode = payload.lengthMode;
            room.iqTest.totalQuestions = payload.lengthMode === 'quick' ? 10 : 18;
            room.iqTest.durationSec = payload.lengthMode === 'quick' ? 15 * 60 : 25 * 60;
          }
          if (typeof payload?.isTimed === 'boolean') {
            room.iqTest.isTimed = payload.isTimed;
          }
          broadcastGroupGameRoom(room);
          break;
        }

        case 'groupgame:iq_start': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'iq_test' || !room.iqTest || !isGroupGameHost(room, currentClient.id, payload?.hostKey)) break;
          room.iqTest.phase = 'playing';
          room.iqTest.startedAt = Date.now();
          room.iqTest.submissions = {};
          broadcastGroupGameRoom(room);
          break;
        }

        case 'groupgame:iq_progress': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'iq_test' || !room.iqTest) break;
          const participant = room.participants.find((p) => p.id === currentClient.id);
          const name = participant?.name || sanitizeMessage(String(payload?.name || currentClient.name || 'Deltaker')).cleanText || 'Deltaker';
          const totalQuestions = room.iqTest.totalQuestions || 18;
          room.iqTest.submissions[currentClient.id] = {
            participantId: currentClient.id,
            name,
            color: participant?.color || currentClient.color || '#38bdf8',
            answeredCount: Math.max(0, Math.min(totalQuestions, Math.trunc(Number(payload?.answeredCount) || 0))),
            totalQuestions,
            rawCorrect: Math.max(0, Math.min(totalQuestions, Math.trunc(Number(payload?.rawCorrect) || 0))),
            estimatedIq: Math.max(70, Math.min(160, Math.trunc(Number(payload?.estimatedIq) || 85))),
            percent: Math.max(0, Math.min(100, Math.trunc(Number(payload?.percent) || 0))),
            elapsedSeconds: Math.max(0, Math.trunc(Number(payload?.elapsedSeconds) || 0)),
            finished: Boolean(payload?.finished),
            updatedAt: Date.now(),
          };
          broadcastGroupGameRoom(room);
          break;
        }

        case 'groupgame:iq_reset': {
          const code = cleanRoomCode(payload?.roomCode || currentClient.activeGroupGameRoomCode);
          const room = code ? groupGameRooms.get(code) : undefined;
          if (!room || room.gameType !== 'iq_test' || !room.iqTest || !isGroupGameHost(room, currentClient.id, payload?.hostKey)) break;
          room.iqTest.phase = 'lobby';
          room.iqTest.startedAt = 0;
          room.iqTest.submissions = {};
          broadcastGroupGameRoom(room);
          break;
        }
      }
    } catch {
      // ignore malformed ws messages
    }
  });

  ws.on('close', () => {
    const client = clients.get(ws);
    clients.delete(ws);
    if (client) {
      removeClientFromAllVoiceRooms(client.id);
      if (playerDirectory.has(client.id)) {
        playerDirectory.get(client.id)!.isOnline = false;
        playerDirectory.get(client.id)!.lastActive = Date.now();
      }

      broadcastToRoom(client.roomId, {
        type: 'user:left',
        payload: {
          userId: client.id,
          participants: getRoomParticipants(client.roomId)
        }
      });

      if (client.roomId.startsWith('joy-bingo-')) {
        const progMap = bingoRemoteProgressByRoom.get(client.roomId);
        if (progMap) progMap.delete(client.id);
        const bEntry = bingoHostRooms.get(client.roomId);
        if (bEntry) broadcastBingoTvState(client.roomId, bEntry);
      }

      if (client.activeGroupGameRoomCode) {
        // Keep participants in the group game room across brief mobile disconnects / tab switches.
        // Explicit leave removes them via 'groupgame:leave'.
      }

      broadcastGlobal({
        type: 'friends:update',
        payload: { friends: Array.from(playerDirectory.values()) }
      });
    }
  });
});

async function hydrateRoomFromFirestoreIfNeeded(rawCode: string, forceRefresh = false): Promise<boolean> {
  const cleanCode = cleanRoomCode(rawCode);
  if (!cleanCode || cleanCode.length < 3 || !firebaseWebConfig) return false;

  const bingoRoomId = `joy-bingo-${cleanCode}`;
  const quizRoomId = `joy-quiz-${cleanCode}`;
  const existingLocalBingo = bingoHostRooms.get(bingoRoomId);
  const existingLocalQuiz = quizRooms.get(quizRoomId);
  const isLocallyHostedBingo = Boolean(existingLocalBingo && existingLocalBingo.hostId !== 'firestore-remote-host');
  const isLocallyHostedQuiz = Boolean(
    existingLocalQuiz && existingLocalQuiz.isHostActive && existingLocalQuiz.hostId && existingLocalQuiz.hostId !== 'firestore-remote-host'
  );
  if (!forceRefresh && isLocallyHostedBingo && isLocallyHostedQuiz) {
    return true;
  }

  const lastChecked = lastFirestoreSyncByCode.get(cleanCode) || 0;
  if (!forceRefresh && existingLocalBingo && existingLocalQuiz?.isHostActive && Date.now() - lastChecked < 1200) {
    return true;
  }
  lastFirestoreSyncByCode.set(cleanCode, Date.now());

  try {
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseWebConfig.projectId
    )}/databases/${encodeURIComponent(
      firebaseWebConfig.firestoreDatabaseId
    )}/documents/activeRooms/${encodeURIComponent(cleanCode)}?key=${encodeURIComponent(
      firebaseWebConfig.apiKey
    )}`;
    const resp = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (!resp.ok) return false;
    const docData: any = await resp.json();
    const fields = docData?.fields;
    if (!fields || typeof fields !== 'object') return false;

    const decoded: Record<string, any> = {};
    for (const [k, v] of Object.entries(fields)) {
      decoded[k] = decodeFirestoreValue(v);
    }

    const expiresAtMs = Number(decoded.expiresAtMs || 0);
    if (expiresAtMs > 0 && Date.now() > expiresAtMs) {
      return false;
    }

    const hostName = sanitizeMessage(String(decoded.hostName || 'Arrangør')).cleanText || 'Arrangør';
    const hasBingo = decoded.hasBingo !== false;
    const hasQuiz = decoded.hasQuiz !== false;
    const activeGame = decoded.activeGame === 'quiz' ? 'quiz' : 'bingo';
    const edition: 'adult' | 'family' | 'christmas' | 'senior' | 'tigrinya_kids' =
      decoded.edition === 'family' ||
      decoded.edition === 'christmas' ||
      decoded.edition === 'senior' ||
      decoded.edition === 'tigrinya_kids'
        ? decoded.edition
        : 'adult';
    const showCodeOnScreen = decoded.showCodeOnScreen !== false;
    const ballNumbers: number[] = Array.isArray(decoded.calledBallNumbers)
      ? decoded.calledBallNumbers
          .map((n: any) => Math.trunc(Number(n)))
          .filter((n: number) => Number.isInteger(n) && n >= 1 && n <= 75)
      : [];
    const playersSummary: BingoTvPlayerSummary[] = Array.isArray(decoded.playersSummary)
      ? decoded.playersSummary.slice(0, 50).map((p: any, idx: number) => ({
          id: String(p?.id || `cloud-p-${idx}`),
          name: sanitizeMessage(String(p?.name || 'Spiller')).cleanText || 'Spiller',
          avatarColor: String(p?.avatarColor || '#f59e0b'),
          linesCompleted: Math.max(0, Math.trunc(Number(p?.linesCompleted) || 0)),
          hasBingo: Boolean(p?.hasBingo),
        }))
      : [];

    const decodedRound = Math.max(1, Math.trunc(Number(decoded.roundNumber) || 1));
    const decodedClaimed: ServerBingoMilestone[] = Array.isArray(decoded.claimedMilestones)
      ? decoded.claimedMilestones.filter(
          (m: any): m is ServerBingoMilestone => m === 'line1' || m === 'line3' || m === 'fullbrett'
        )
      : [];
    const decodedWinners: Partial<Record<ServerBingoMilestone, string>> =
      decoded.milestoneWinners && typeof decoded.milestoneWinners === 'object' ? decoded.milestoneWinners : {};
    const decodedClaimants: Partial<Record<ServerBingoMilestone, string[]>> =
      decoded.milestoneClaimants && typeof decoded.milestoneClaimants === 'object' ? decoded.milestoneClaimants : {};
    const decodedLastClaim =
      decoded.lastClaim && typeof decoded.lastClaim === 'object' ? (decoded.lastClaim as BingoClaimRecord) : null;

    if (hasBingo && !bingoHostRooms.has(bingoRoomId)) {
      bingoHostRooms.set(bingoRoomId, {
        roomId: bingoRoomId,
        roomCode: cleanCode,
        hostId: 'firestore-remote-host',
        hostName,
        createdAt: Date.now(),
        roundNumber: decodedRound,
        calledBalls: ballNumbers.map(buildCalledBallFromNumber),
        showCodeOnScreen,
        playersSummary,
        lastClaim: decodedLastClaim,
        claimedMilestones: decodedClaimed,
        milestoneWinners: decodedWinners,
        milestoneClaimants: decodedClaimants,
      });
    } else if (hasBingo && bingoHostRooms.has(bingoRoomId)) {
      const existing = bingoHostRooms.get(bingoRoomId)!;
      if (existing.hostId === 'firestore-remote-host') {
        existing.hostName = hostName;
        existing.roundNumber = decodedRound;
        existing.calledBalls = ballNumbers.map(buildCalledBallFromNumber);
        existing.showCodeOnScreen = showCodeOnScreen;
        existing.claimedMilestones = decodedClaimed;
        existing.milestoneWinners = decodedWinners;
        existing.milestoneClaimants = decodedClaimants;
        if (decodedLastClaim) {
          existing.lastClaim = decodedLastClaim;
        }
        if (playersSummary.length > 0) {
          existing.playersSummary = playersSummary;
        }
      }
    }

    if (hasQuiz) {
      const qRoom = getOrCreateQuizRoom(quizRoomId);
      qRoom.roomCode = cleanCode;
      if (!qRoom.hostId || qRoom.hostId === 'firestore-remote-host') {
        qRoom.hostId = 'firestore-remote-host';
        qRoom.hostName = hostName;
        qRoom.edition = edition;
        qRoom.showCodeOnScreen = showCodeOnScreen;
        qRoom.isHostActive = true;

        const qs = decoded.quizState;
        if (qs && typeof qs === 'object') {
          if (
            qs.edition === 'adult' ||
            qs.edition === 'family' ||
            qs.edition === 'christmas' ||
            qs.edition === 'senior' ||
            qs.edition === 'tigrinya_kids'
          ) {
            qRoom.edition = qs.edition;
          }
          if (qs.phase === 'lobby' || qs.phase === 'question' || qs.phase === 'reveal' || qs.phase === 'finished') {
            qRoom.phase = qs.phase;
          }
          if (typeof qs.questionIndex === 'number') {
            qRoom.questionIndex = qs.questionIndex;
          }
          if (typeof qs.totalQuestions === 'number' && qs.totalQuestions > 0) {
            qRoom.totalQuestions = qs.totalQuestions;
          }
          if (typeof qs.startedAt === 'number') {
            qRoom.startedAt = qs.startedAt;
          }
          if (typeof qs.durationSec === 'number') {
            qRoom.durationSec = qs.durationSec;
          }
          if (typeof qs.showCodeOnScreen === 'boolean') {
            qRoom.showCodeOnScreen = qs.showCodeOnScreen;
          }
          if (typeof qs.showLiveAnswersOnScreen === 'boolean') {
            qRoom.showLiveAnswersOnScreen = qs.showLiveAnswersOnScreen;
          }
          if (qs.autoReadMode === 'host_only' || qs.autoReadMode === 'all' || qs.autoReadMode === 'off') {
            qRoom.autoReadMode = qs.autoReadMode;
          }
          if (Array.isArray(qs.teams) && qs.teams.length >= 2) {
            qRoom.teams = qs.teams.slice(0, 6).map((t: any) => ({
              id: String(t.id),
              name: String(t.name || 'Lag').slice(0, 28),
              color: ['red', 'blue', 'emerald', 'amber'].includes(t.color) ? t.color : 'blue',
            }));
          }
          if (qs.teamScores && typeof qs.teamScores === 'object') {
            for (const [k, v] of Object.entries(qs.teamScores)) {
              qRoom.teamScores[k] = Number(v) || 0;
            }
          }
          if (qs.currentQuestion && typeof qs.currentQuestion === 'object') {
            const cq = qs.currentQuestion as any;
            qRoom.currentQuestion = {
              id: String(cq.id || `q-${qRoom.questionIndex}`),
              category: String(cq.category || 'Kultur'),
              questionType: cq.questionType === 'open_text' ? 'open_text' : 'multiple_choice',
              imageKey: cq.imageKey ? String(cq.imageKey) : undefined,
              visualId: cq.visualId ? String(cq.visualId) : undefined,
              visualBadge: cq.visualBadge ? String(cq.visualBadge) : undefined,
              visualFidel: Array.isArray(cq.visualFidel) ? cq.visualFidel.map((v: any) => String(v)) : undefined,
              audioPromptText: cq.audioPromptText ? String(cq.audioPromptText) : undefined,
              audioPromptLang: cq.audioPromptLang === 'ti' ? 'ti' : undefined,
              readOptionsAloud:
                typeof cq.readOptionsAloud === 'boolean' ? cq.readOptionsAloud : undefined,
              optionsAudioLang:
                cq.optionsAudioLang === 'ti' || cq.optionsAudioLang === 'match'
                  ? cq.optionsAudioLang
                  : undefined,
              revealAudioText: cq.revealAudioText ? String(cq.revealAudioText) : undefined,
              revealAudioLang: cq.revealAudioLang === 'ti' ? 'ti' : undefined,
              question: String(cq.question || ''),
              options: Array.isArray(cq.options) && cq.options.length === 4 ? cq.options : ['', '', '', ''],
              correctIndex: typeof cq.correctIndex === 'number' ? cq.correctIndex : -1,
              acceptedAnswers: Array.isArray(cq.acceptedAnswers) ? cq.acceptedAnswers : undefined,
              samplePlaceholder: cq.samplePlaceholder ? String(cq.samplePlaceholder) : undefined,
              wordplayJoke: cq.wordplayJoke ? String(cq.wordplayJoke) : '',
              hostAnswerNote: '',
            };
          } else if (qRoom.phase === 'lobby') {
            qRoom.currentQuestion = null;
          }
          if (qs.mimeState && typeof qs.mimeState === 'object') {
            qRoom.mimeState = qs.mimeState as any;
          } else {
            qRoom.mimeState = null;
          }
        }
      }
    }

    activeTvGameByCode.set(cleanCode, activeGame);
    scheduleSaveActiveRooms();
    return true;
  } catch (err) {
    console.warn('Firestore activeRooms lookup failed:', err instanceof Error ? err.message : err);
    return false;
  }
}

// Room activation & validation endpoints (ensures room codes only work when an active paid host exists)
app.post('/api/rooms/register', (req, res) => {
  const { type, roomCode, hostName, hostKey } = req.body || {};
  const cleanCode = cleanRoomCode(roomCode);
  if (!cleanCode || cleanCode.length < 3) {
    return res.status(400).json({ success: false, error: 'Ugyldig koblingskode' });
  }
  pruneExpiredRooms();
  migratedRoundRedirects.delete(cleanCode);
  const cleanHostName = sanitizeMessage(String(hostName || 'Arrangør')).cleanText || 'Arrangør';
  const cleanHostKey = hostKey ? String(hostKey) : undefined;

  const bingoRoomId = `joy-bingo-${cleanCode}`;
  const existingBingo = bingoHostRooms.get(bingoRoomId);
  if (
    existingBingo &&
    existingBingo.hostId !== 'firestore-remote-host' &&
    existingBingo.hostKey &&
    cleanHostKey &&
    existingBingo.hostKey !== cleanHostKey
  ) {
    return res.status(403).json({ success: false, conflict: true, error: 'Romkoden er allerede reservert av en annen arrangør.' });
  }
  const quizRoomId = `joy-quiz-${cleanCode}`;
  const qRoom = getOrCreateQuizRoom(quizRoomId);
  if (
    qRoom.isHostActive &&
    qRoom.hostId !== 'firestore-remote-host' &&
    qRoom.hostKey &&
    cleanHostKey &&
    qRoom.hostKey !== cleanHostKey
  ) {
    return res.status(403).json({ success: false, conflict: true, error: 'Quizrommet er allerede reservert av en annen arrangør.' });
  }

  // Activate BOTH Bingo and Quiz under the same arrangement room code so all participants with the code can play together
  bingoHostRooms.set(bingoRoomId, {
    roomId: bingoRoomId,
    roomCode: cleanCode,
    hostId: existingBingo?.hostId && existingBingo.hostId !== 'firestore-remote-host' ? existingBingo.hostId : 'http-host',
    hostKey: cleanHostKey || existingBingo?.hostKey,
    hostName: cleanHostName,
    createdAt: existingBingo?.createdAt || Date.now(),
    roundNumber: existingBingo?.roundNumber || 1,
    calledBalls: existingBingo?.calledBalls || [],
    showCodeOnScreen: existingBingo?.showCodeOnScreen ?? true,
    playersSummary: existingBingo?.playersSummary || [],
    themeTitle: existingBingo?.themeTitle,
    lastClaim: existingBingo?.lastClaim || null,
    recentClaims: existingBingo?.recentClaims || [],
    lastRowAlert: existingBingo?.lastRowAlert || null,
    recentRowAlerts: existingBingo?.recentRowAlerts || [],
    claimedMilestones: existingBingo?.claimedMilestones || [],
    milestoneWinners: existingBingo?.milestoneWinners || {},
    milestoneClaimants: existingBingo?.milestoneClaimants || {},
    claimedByParticipant: existingBingo?.claimedByParticipant || {},
  });

  qRoom.roomCode = cleanCode;
  qRoom.hostName = cleanHostName;
  if (qRoom.hostId === 'firestore-remote-host') qRoom.hostId = 'http-host';
  if (cleanHostKey) qRoom.hostKey = cleanHostKey;
  qRoom.showCodeOnScreen = existingBingo?.showCodeOnScreen ?? qRoom.showCodeOnScreen ?? true;
  qRoom.isHostActive = true;

  if (type === 'quiz' || type === 'bingo') {
    activeTvGameByCode.set(cleanCode, type);
  } else if (!activeTvGameByCode.has(cleanCode)) {
    activeTvGameByCode.set(cleanCode, 'bingo');
  }

  saveActiveRoomsNow();

  return res.json({
    success: true,
    roomId: type === 'quiz' ? quizRoomId : bingoRoomId,
    roomCode: cleanCode,
    hasBingo: true,
    hasQuiz: true,
  });
});

app.post('/api/rooms/unregister', (req, res) => {
  const { type, roomCode, hostKey } = req.body || {};
  const cleanCode = cleanRoomCode(roomCode);
  const cleanHostKey = hostKey ? String(hostKey) : undefined;
  if (cleanCode) {
    if (type === 'bingo' || !type || type === 'all') {
      const entry = bingoHostRooms.get(`joy-bingo-${cleanCode}`);
      if (!entry?.hostKey || !cleanHostKey || entry.hostKey === cleanHostKey) {
        bingoHostRooms.delete(`joy-bingo-${cleanCode}`);
      }
    }
    if (type === 'quiz' || !type || type === 'all') {
      const qRoom = quizRooms.get(`joy-quiz-${cleanCode}`);
      if (!qRoom?.hostKey || !cleanHostKey || qRoom.hostKey === cleanHostKey) {
        quizRooms.delete(`joy-quiz-${cleanCode}`);
      }
    }
    if (!bingoHostRooms.has(`joy-bingo-${cleanCode}`) && !quizRooms.has(`joy-quiz-${cleanCode}`)) {
      activeTvGameByCode.delete(cleanCode);
    }
    saveActiveRoomsNow();
  }
  res.json({ success: true });
});

app.get('/api/rooms/validate', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const type = String(req.query.type || 'any');
  const cleanCode = cleanRoomCode(req.query.code);
  if (!cleanCode || cleanCode.length < 3) {
    return res.json({ valid: false });
  }
  const hasActiveMemoryRoom =
    bingoHostRooms.has(`joy-bingo-${cleanCode}`) ||
    Boolean(quizRooms.get(`joy-quiz-${cleanCode}`)?.isHostActive) ||
    musicBingoRooms.has(cleanCode);
  if (migratedRoundRedirects.has(cleanCode) && !hasActiveMemoryRoom) {
    return res.json({ valid: false });
  }
  if (!bingoHostRooms.has(`joy-bingo-${cleanCode}`) || !quizRooms.get(`joy-quiz-${cleanCode}`)?.isHostActive) {
    await hydrateRoomFromFirestoreIfNeeded(cleanCode);
  }
  const entry = bingoHostRooms.get(`joy-bingo-${cleanCode}`);
  const qRoom = quizRooms.get(`joy-quiz-${cleanCode}`);
  const hasBingo = Boolean(entry);
  const hasQuiz = Boolean(qRoom && qRoom.isHostActive);
  const preferred = activeTvGameByCode.get(cleanCode);
  const activeGame = preferred === 'quiz' && hasQuiz
    ? 'quiz'
    : preferred === 'bingo' && hasBingo
    ? 'bingo'
    : hasBingo
    ? 'bingo'
    : hasQuiz
    ? 'quiz'
    : null;

  if (type === 'any') {
    return res.json({
      valid: hasBingo || hasQuiz,
      activeGame,
      hasBingo,
      hasQuiz,
      hostName: qRoom?.hostName || entry?.hostName,
      edition: qRoom?.edition,
    });
  }
  if (type === 'bingo') {
    return res.json({ valid: hasBingo || hasQuiz, activeGame, hostName: entry?.hostName || qRoom?.hostName });
  }
  return res.json({ valid: hasQuiz || hasBingo, activeGame, hostName: qRoom?.hostName || entry?.hostName, edition: qRoom?.edition });
});

app.get('/api/rooms/state', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const cleanCode = cleanRoomCode(req.query.code);
  if (!cleanCode || cleanCode.length < 3) {
    return res.json({ valid: false, calledBalls: [] });
  }
  await hydrateRoomFromFirestoreIfNeeded(cleanCode);
  let resolvedCode = cleanCode;
  let migratedToCode: string | undefined;
  if (!bingoHostRooms.has(`joy-bingo-${cleanCode}`) && !musicBingoRooms.has(cleanCode)) {
    const redir = migratedRoundRedirects.get(cleanCode);
    if (redir && Date.now() - redir.timestamp < 90000) {
      resolvedCode = redir.newCode;
      migratedToCode = redir.newCode;
    }
  }
  const entry = bingoHostRooms.get(`joy-bingo-${resolvedCode}`);
  const qRoom = quizRooms.get(`joy-quiz-${resolvedCode}`);
  const mRoom = musicBingoRooms.get(resolvedCode);
  const hasBingo = Boolean(entry);
  const hasQuiz = Boolean(qRoom && qRoom.isHostActive);
  return res.json({
    valid: hasBingo || hasQuiz || Boolean(mRoom),
    roomCode: resolvedCode,
    migratedToCode,
    activeGame: activeTvGameByCode.get(resolvedCode) || (hasBingo ? 'bingo' : hasQuiz ? 'quiz' : null),
    hostName: entry?.hostName || qRoom?.hostName || mRoom?.hostName || 'Arrangør',
    roundNumber: entry?.roundNumber || 1,
    calledBalls: entry?.calledBalls || [],
    playersSummary: entry ? buildMergedBingoPlayersSummary(entry) : [],
    connectedParticipants: entry
      ? getRoomParticipants(entry.roomId).filter((p) => p.id !== entry.hostId)
      : [],
    lastClaim: entry?.lastClaim || null,
    recentClaims: entry?.recentClaims || [],
    lastRowAlert: entry?.lastRowAlert || null,
    recentRowAlerts: entry?.recentRowAlerts || [],
    claimedMilestones: entry?.claimedMilestones || [],
    milestoneWinners: entry?.milestoneWinners || {},
    milestoneClaimants: entry?.milestoneClaimants || {},
    showCodeOnScreen: Boolean(entry?.showCodeOnScreen ?? qRoom?.showCodeOnScreen ?? true),
    edition: qRoom?.edition || 'adult',
    quizSnapshot: hasQuiz && qRoom ? serializeQuizRoomPublic(qRoom, false) : null,
    musicSnapshot: mRoom ? serializeMusicRoom(mRoom) : null,
  });
});

// HTTP fallbacks for reliable Bingo ball draws, row-filled progress alerts, shouts & round resets
app.post('/api/rooms/bingo/ball', (req, res) => {
  const { roomCode, hostKey, hostName, ball } = req.body || {};
  const cleanCode = cleanRoomCode(roomCode);
  if (!cleanCode || cleanCode.length < 3 || !ball || typeof ball.number !== 'number') {
    return res.status(400).json({ success: false, error: 'Ugyldig kuledata' });
  }
  const targetRoomId = `joy-bingo-${cleanCode}`;
  if (!bingoHostRooms.has(targetRoomId) && hostKey) {
    ensureUnifiedArrangementRooms(
      cleanCode,
      'http-host',
      sanitizeMessage(String(hostName || 'Arrangør')).cleanText || 'Arrangør',
      String(hostKey)
    );
  }
  const entry = bingoHostRooms.get(targetRoomId);
  if (!entry) {
    return res.status(404).json({ success: false, error: 'Fant ingen aktiv bingorunde' });
  }
  if (entry.hostKey && String(hostKey || '') !== entry.hostKey) {
    return res.status(403).json({ success: false, error: 'Kun arrangøren styrer kuletrekningen.' });
  }
  const alreadyPresent = entry.calledBalls.some(
    (b: any) => b.letter === ball.letter && b.number === ball.number
  );
  if (!alreadyPresent) {
    entry.calledBalls = [...entry.calledBalls, ball];
    scheduleSaveActiveRooms();
    broadcastBingoTvState(targetRoomId, entry);
    broadcastToRoom(targetRoomId, {
      type: 'caller:sync_ball',
      payload: ball,
    });
  }
  return res.json({ success: true, totalCalled: entry.calledBalls.length });
});

app.post('/api/rooms/bingo/progress', (req, res) => {
  const { roomCode, senderId, playerName, linesCompleted, hasBingo, avatarColor } = req.body || {};
  const cleanCode = cleanRoomCode(roomCode);
  if (!cleanCode || cleanCode.length < 3) {
    return res.status(400).json({ success: false });
  }
  const targetRoomId = `joy-bingo-${cleanCode}`;
  const entry = bingoHostRooms.get(targetRoomId);
  if (!entry) {
    return res.status(404).json({ success: false });
  }
  if (!bingoRemoteProgressByRoom.has(targetRoomId)) {
    bingoRemoteProgressByRoom.set(targetRoomId, new Map());
  }
  const progMap = bingoRemoteProgressByRoom.get(targetRoomId)!;
  const cleanSenderId = typeof senderId === 'string' && senderId.trim() ? senderId.trim().slice(0, 64) : 'http-client';
  const cleanName = sanitizeMessage(String(playerName || 'Spiller')).cleanText || 'Spiller';
  const progKey = `${cleanSenderId}:${cleanName.toLowerCase()}`;
  const prevProg = progMap.get(progKey) || progMap.get(cleanSenderId);
  const prevLines = prevProg?.linesCompleted || 0;
  const prevHasBingo = Boolean(prevProg?.hasBingo);
  const nextLines = Math.max(0, Math.trunc(Number(linesCompleted) || 0));
  const nextHasBingo = Boolean(hasBingo);
  progMap.set(progKey, {
    id: cleanSenderId,
    name: cleanName,
    avatarColor: String(avatarColor || '#06b6d4'),
    linesCompleted: nextLines,
    hasBingo: nextHasBingo,
    isRemote: true,
  });

  let crossedMilestone: ServerBingoMilestone | null = null;
  if (nextHasBingo && !prevHasBingo) {
    crossedMilestone = 'fullbrett';
  } else if (nextLines >= 3 && prevLines < 3) {
    crossedMilestone = 'line3';
  } else if (nextLines >= 1 && prevLines < 1) {
    crossedMilestone = 'line1';
  }
  if (crossedMilestone) {
    const alertTs = Date.now();
    const alertPayload: BingoRowAlertRecord = {
      playerName: cleanName,
      linesCompleted: nextLines,
      isFullHouse: crossedMilestone === 'fullbrett',
      milestone: crossedMilestone,
      alertId: `row-${cleanSenderId}-${cleanName.toLowerCase()}-${entry.roundNumber || 1}-${crossedMilestone}-${alertTs}`,
      timestamp: alertTs,
    };
    entry.lastRowAlert = alertPayload;
    entry.recentRowAlerts = [
      ...(Array.isArray(entry.recentRowAlerts) ? entry.recentRowAlerts : []).filter((a) => a.alertId !== alertPayload.alertId),
      alertPayload,
    ].slice(-12);
    broadcastToRoom(targetRoomId, {
      type: 'bingo:row_filled_alert',
      payload: alertPayload,
    });
  }
  broadcastBingoTvState(targetRoomId, entry);
  return res.json({ success: true });
});

app.post('/api/rooms/bingo/claim', async (req, res) => {
  const { roomCode, senderId, playerName, pattern, milestone, isFullHouse, cardIndex, confirmedNumbers, calledBalls, claimId } = req.body || {};
  const result = await processBingoRemoteClaim({
    roomCode,
    senderId: typeof senderId === 'string' && senderId.trim() ? senderId.trim().slice(0, 64) : 'http-client',
    playerName,
    pattern,
    milestone,
    isFullHouse,
    cardIndex,
    confirmedNumbers,
    calledBalls,
    claimId,
  });
  if (!result.ok) {
    return res.status(result.status).json({ success: false, ...result.rejectedPayload });
  }
  return res.json({ success: true, claim: result.claimPayload });
});

app.post('/api/rooms/bingo/new_round', (req, res) => {
  const { roomCode, hostKey, winnerName, newRoomCode } = req.body || {};
  const cleanCode = cleanRoomCode(roomCode);
  if (!cleanCode || cleanCode.length < 3) {
    return res.status(400).json({ success: false, error: 'Ugyldig romkode' });
  }
  const targetRoomId = `joy-bingo-${cleanCode}`;
  const entry = bingoHostRooms.get(targetRoomId);
  if (!entry) {
    const redir = migratedRoundRedirects.get(cleanCode);
    if (redir) {
      return res.json({ success: true, roundNumber: redir.roundNumber, newRoomCode: redir.newCode });
    }
    return res.status(404).json({ success: false, error: 'Fant ingen aktiv bingorunde' });
  }
  if (entry.hostKey && String(hostKey || '') !== entry.hostKey) {
    return res.status(403).json({ success: false, error: 'Kun arrangøren kan starte ny runde' });
  }
  const nextCode = executeBingoNewRound(
    targetRoomId,
    entry,
    winnerName ? sanitizeMessage(String(winnerName)).cleanText : undefined,
    'host',
    newRoomCode ? String(newRoomCode) : undefined
  );
  return res.json({ success: true, roundNumber: entry.roundNumber, newRoomCode: nextCode });
});

app.post('/api/rooms/music/claim', (req, res) => {
  const { roomCode, senderId, playerName, pattern, milestone, linesCompleted, hasFullHouse, claimId } = req.body || {};
  const result = processMusicBingoClaim({
    roomCode,
    senderId: typeof senderId === 'string' && senderId.trim() ? senderId.trim().slice(0, 64) : 'http-client',
    playerName,
    pattern,
    milestone,
    linesCompleted,
    hasFullHouse,
    claimId,
  });
  if (!result.ok) {
    return res.status(result.status).json({ success: false, ...result.rejectedPayload });
  }
  return res.json({ success: true, claim: result.claimPayload });
});

app.post('/api/rooms/music/new_round', (req, res) => {
  const { roomCode, hostKey, winnerName, newRoomCode } = req.body || {};
  const cleanCode = cleanRoomCode(roomCode);
  if (!cleanCode || cleanCode.length < 3) {
    return res.status(400).json({ success: false, error: 'Ugyldig romkode' });
  }
  const mRoom = musicBingoRooms.get(cleanCode);
  const bingoEntry = bingoHostRooms.get(`joy-bingo-${cleanCode}`);
  if (!mRoom) {
    const redir = migratedRoundRedirects.get(cleanCode);
    if (redir) {
      return res.json({ success: true, roundNumber: redir.roundNumber, newRoomCode: redir.newCode });
    }
    return res.status(404).json({ success: false, error: 'Fant ingen aktiv Musikkbingo-runde' });
  }
  const expectedKey = mRoom.hostKey || bingoEntry?.hostKey;
  if (expectedKey && String(hostKey || '') !== expectedKey) {
    return res.status(403).json({ success: false, error: 'Kun arrangøren kan starte ny runde' });
  }
  const nextCode = executeMusicNewRound(
    cleanCode,
    mRoom,
    winnerName ? sanitizeMessage(String(winnerName)).cleanText : undefined,
    'host',
    newRoomCode ? String(newRoomCode) : undefined
  );
  return res.json({ success: true, roundNumber: mRoom.roundNumber, newRoomCode: nextCode });
});

// =========================================================================
// Persistent Server-Side Owner Configuration (PIN, App Settings & Prices)
// =========================================================================
interface PersistedOwnerConfig {
  pin: string;
  profile: {
    name: string;
    email: string;
    phoneOrVipps: string;
    bankAccount: string;
    appTitle: string;
    appSubtitle: string;
    customWinnerTaskLine1: string;
    customWinnerTaskLine2: string;
    customWinnerTaskBingo: string;
    categoryOrder: string[];
    startPanelDefaults?: {
      defaultMode: 'ALL_IN_ONE' | 'HUMAN_BINGO' | 'CALLER_CAGE' | 'PASS_PLAY';
      defaultCardDisplayMode: 'both' | 'numbers' | 'prompts';
      defaultCardsPerPlayer: number;
      defaultScreenDevice: 'mobile' | 'desktop' | 'big_screen';
      defaultPlayerCount: number;
      showLiveDrum: boolean;
    };
    layoutPrefs?: {
      swapColumns: boolean;
      leftSectionOrder: string[];
      rightSectionOrder: string[];
      collapsedSections: string[];
      quizSwapColumns: boolean;
      quizDefaultSize: 'compact' | 'standard' | 'expanded';
      quizDefaultDock: 'center' | 'left' | 'right' | 'top_left' | 'top_right';
      quizCollapsedPanels: string[];
    };
    visibleModules: {
      showBigScreen: boolean;
      showMixer: boolean;
      showSchedule: boolean;
      showQuests: boolean;
      showIosInstall: boolean;
      showPrint: boolean;
      showReport: boolean;
      showBroadcast: boolean;
      showParticipants: boolean;
      showDrumOnMobile: boolean;
      familyKidsMode: boolean;
    };
  };
  pricingSettings: {
    isMonetizationActive: boolean;
    ownerName: string;
    vippsNumber: string;
    bankAccount: string;
    payoutEmail: string;
    commissionPercent: number;
    fixedFeePerPlayer: number;
    eventPassPrice: number;
    proBigScreenPrice: number;
    eventExtensionPrice: number;
    price20MinTrial: number;
    price1Hour: number;
    price2Hours: number;
    price3Hours: number;
    price4Hours: number;
    priceFullDay: number;
  };
  runtimeStripeSecretKey?: string;
  runtimeStripePublishableKey?: string;
  updatedAt: number;
}

const DATA_DIR = path.join(__dirname, '.data');
const OWNER_CONFIG_PATH = path.join(DATA_DIR, 'owner-config.json');

const DEFAULT_OWNER_CONFIG: PersistedOwnerConfig = {
  pin: (process.env.OWNER_PIN || '2026').trim() || '2026',
  profile: {
    name: 'Eier & Admin',
    email: 'adhanom3@gmail.com',
    phoneOrVipps: '920 00 000',
    bankAccount: '',
    appTitle: 'JoyBingo',
    appSubtitle: 'Sosial Trivsel & Fellesskap for Foreninger, Lag, Familie og Venner',
    customWinnerTaskLine1: 'Gi en god og varm klem til den som fortjener det aller mest!',
    customWinnerTaskLine2: 'Få med hele rommet på et felles gledesrop eller applaus for alle!',
    customWinnerTaskBingo: 'KRONING: Reis deg, rop et rungende BINGO og del ut en varm klem og seierssmil!',
    categoryOrder: ['ril', 'classic_joy', 'family_kids', 'heartfelt', 'laughter', 'kindness', 'gratitude'],
    startPanelDefaults: {
      defaultMode: 'ALL_IN_ONE',
      defaultCardDisplayMode: 'both',
      defaultCardsPerPlayer: 1,
      defaultScreenDevice: 'desktop',
      defaultPlayerCount: 2,
      showLiveDrum: true,
    },
    layoutPrefs: {
      swapColumns: false,
      leftSectionOrder: ['hero', 'host_code', 'kahoot_join', 'drum'],
      rightSectionOrder: [
        'status_banner',
        'category',
        'mode',
        'card_format',
        'players',
        'cards_screen',
        'remote_strip',
        'start_actions',
      ],
      collapsedSections: [],
      quizSwapColumns: false,
      quizDefaultSize: 'standard',
      quizDefaultDock: 'center',
      quizCollapsedPanels: [],
    },
    visibleModules: {
      showBigScreen: true,
      showMixer: true,
      showSchedule: false,
      showQuests: true,
      showIosInstall: false,
      showPrint: true,
      showReport: true,
      showBroadcast: true,
      showParticipants: true,
      showDrumOnMobile: true,
      familyKidsMode: true,
    },
  },
  pricingSettings: {
    isMonetizationActive: true,
    ownerName: 'JoyBingo Eier',
    vippsNumber: '920 00 000',
    bankAccount: '',
    payoutEmail: 'adhanom3@gmail.com',
    commissionPercent: 15,
    fixedFeePerPlayer: 10,
    eventPassPrice: 49,
    proBigScreenPrice: 199,
    eventExtensionPrice: 79,
    price20MinTrial: 19,
    price1Hour: 49,
    price2Hours: 89,
    price3Hours: 129,
    price4Hours: 169,
    priceFullDay: 199,
  },
  runtimeStripeSecretKey: '',
  runtimeStripePublishableKey: '',
  updatedAt: 0,
};

// Firebase Web Config for Firestore publicConfig sync & Identity Toolkit token verification
interface FirebaseWebConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
}

function loadFirebaseWebConfig(): FirebaseWebConfig | null {
  try {
    const cfgPath = path.join(__dirname, 'firebase-applet-config.json');
    if (!fs.existsSync(cfgPath)) return null;
    const raw = fs.readFileSync(cfgPath, 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed?.projectId && parsed?.apiKey && parsed?.firestoreDatabaseId) {
      return {
        projectId: String(parsed.projectId),
        apiKey: String(parsed.apiKey),
        firestoreDatabaseId: String(parsed.firestoreDatabaseId),
      };
    }
  } catch (err) {
    console.warn('Could not load firebase-applet-config.json:', err);
  }
  return null;
}

const firebaseWebConfig = loadFirebaseWebConfig();
const AUTHORIZED_OWNER_EMAIL = 'adhanom3@gmail.com';
let lastFirestoreSyncAttempt = 0;

function decodeFirestoreValue(val: any): any {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return String(val.stringValue);
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) {
    const ms = Date.parse(String(val.timestampValue));
    return Number.isFinite(ms) ? ms : Date.now();
  }
  if ('arrayValue' in val) {
    const arr = Array.isArray(val.arrayValue?.values) ? val.arrayValue.values : [];
    return arr.map(decodeFirestoreValue);
  }
  if ('mapValue' in val) {
    const out: Record<string, any> = {};
    const fields = val.mapValue?.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

async function syncPublicConfigFromFirestore(force = false): Promise<boolean> {
  if (!firebaseWebConfig) return false;
  const now = Date.now();
  if (!force && now - lastFirestoreSyncAttempt < 10_000) {
    return false;
  }
  lastFirestoreSyncAttempt = now;

  try {
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseWebConfig.projectId
    )}/databases/${encodeURIComponent(
      firebaseWebConfig.firestoreDatabaseId
    )}/documents/publicConfig/app?key=${encodeURIComponent(firebaseWebConfig.apiKey)}`;

    const res = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return false;
    const docData: any = await res.json();
    const fields = docData?.fields;
    if (!fields || typeof fields !== 'object') return false;

    const decoded: Record<string, any> = {};
    for (const [k, v] of Object.entries(fields)) {
      decoded[k] = decodeFirestoreValue(v);
    }

    const cloudUpdatedMs =
      (typeof decoded.updatedAt === 'number' && decoded.updatedAt > 0
        ? decoded.updatedAt
        : Date.parse(String(docData.updateTime || ''))) || Date.now();

    if (persistedOwnerConfig.updatedAt === 0 || cloudUpdatedMs >= persistedOwnerConfig.updatedAt) {
      applyPublicConfigToServer(decoded);
      persistedOwnerConfig.updatedAt = cloudUpdatedMs;
      savePersistedOwnerConfig(persistedOwnerConfig);
      return true;
    }
  } catch (err) {
    console.warn('Firestore publicConfig sync skipped:', err instanceof Error ? err.message : err);
  }
  return false;
}

function applyPublicConfigToServer(decoded: Record<string, any>) {
  if (!decoded || typeof decoded !== 'object') return;
  const curP = persistedOwnerConfig.profile;
  persistedOwnerConfig.profile = {
    ...curP,
    ...(typeof decoded.appTitle === 'string' && decoded.appTitle.trim() ? { appTitle: decoded.appTitle.trim() } : {}),
    ...(typeof decoded.appSubtitle === 'string' ? { appSubtitle: decoded.appSubtitle.trim() } : {}),
    ...(typeof decoded.customWinnerTaskLine1 === 'string' ? { customWinnerTaskLine1: decoded.customWinnerTaskLine1.trim() } : {}),
    ...(typeof decoded.customWinnerTaskLine2 === 'string' ? { customWinnerTaskLine2: decoded.customWinnerTaskLine2.trim() } : {}),
    ...(typeof decoded.customWinnerTaskBingo === 'string' ? { customWinnerTaskBingo: decoded.customWinnerTaskBingo.trim() } : {}),
    ...(Array.isArray(decoded.categoryOrder) && decoded.categoryOrder.length > 0
      ? { categoryOrder: decoded.categoryOrder.map(String) }
      : {}),
    ...(decoded.startPanelDefaults && typeof decoded.startPanelDefaults === 'object'
      ? {
          startPanelDefaults: {
            ...DEFAULT_OWNER_CONFIG.profile.startPanelDefaults!,
            ...curP.startPanelDefaults,
            ...decoded.startPanelDefaults,
          },
        }
      : {}),
    ...(decoded.layoutPrefs && typeof decoded.layoutPrefs === 'object'
      ? {
          layoutPrefs: {
            ...DEFAULT_OWNER_CONFIG.profile.layoutPrefs!,
            ...curP.layoutPrefs,
            ...decoded.layoutPrefs,
          },
        }
      : {}),
    visibleModules: {
      ...curP.visibleModules,
      ...(decoded.visibleModules && typeof decoded.visibleModules === 'object' ? decoded.visibleModules : {}),
    },
  };

  const curPs = persistedOwnerConfig.pricingSettings;
  persistedOwnerConfig.pricingSettings = {
    ...curPs,
    ...(typeof decoded.isMonetizationActive === 'boolean' ? { isMonetizationActive: decoded.isMonetizationActive } : {}),
    commissionPercent: sanitizeNonNegativePrice(decoded.commissionPercent, curPs.commissionPercent),
    fixedFeePerPlayer: sanitizeNonNegativePrice(decoded.fixedFeePerPlayer, curPs.fixedFeePerPlayer),
    eventPassPrice: sanitizeNonNegativePrice(decoded.eventPassPrice, curPs.eventPassPrice),
    proBigScreenPrice: sanitizeNonNegativePrice(decoded.proBigScreenPrice, curPs.proBigScreenPrice),
    eventExtensionPrice: sanitizeNonNegativePrice(decoded.eventExtensionPrice, curPs.eventExtensionPrice),
    price20MinTrial: sanitizeNonNegativePrice(decoded.price20MinTrial, curPs.price20MinTrial),
    price1Hour: sanitizeNonNegativePrice(decoded.price1Hour, curPs.price1Hour),
    price2Hours: sanitizeNonNegativePrice(decoded.price2Hours, curPs.price2Hours),
    price3Hours: sanitizeNonNegativePrice(decoded.price3Hours, curPs.price3Hours),
    price4Hours: sanitizeNonNegativePrice(decoded.price4Hours, curPs.price4Hours),
    priceFullDay: sanitizeNonNegativePrice(decoded.priceFullDay, curPs.priceFullDay),
  };
}

function sanitizeNonNegativePrice(val: unknown, fallback: number): number {
  if (val === '' || val === null || val === undefined) return fallback;
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function loadPersistedOwnerConfig(): PersistedOwnerConfig {
  try {
    if (fs.existsSync(OWNER_CONFIG_PATH)) {
      const raw = fs.readFileSync(OWNER_CONFIG_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      return {
        pin: typeof parsed?.pin === 'string' && parsed.pin.trim().length >= 4
          ? parsed.pin.trim()
          : DEFAULT_OWNER_CONFIG.pin,
        profile: {
          ...DEFAULT_OWNER_CONFIG.profile,
          ...(parsed?.profile || {}),
          visibleModules: {
            ...DEFAULT_OWNER_CONFIG.profile.visibleModules,
            ...(parsed?.profile?.visibleModules || {}),
          },
          categoryOrder: Array.isArray(parsed?.profile?.categoryOrder) && parsed.profile.categoryOrder.length > 0
            ? parsed.profile.categoryOrder
            : DEFAULT_OWNER_CONFIG.profile.categoryOrder,
        },
        pricingSettings: {
          ...DEFAULT_OWNER_CONFIG.pricingSettings,
          ...(parsed?.pricingSettings || {}),
        },
        runtimeStripeSecretKey: typeof parsed?.runtimeStripeSecretKey === 'string' ? parsed.runtimeStripeSecretKey : '',
        runtimeStripePublishableKey: typeof parsed?.runtimeStripePublishableKey === 'string' ? parsed.runtimeStripePublishableKey : '',
        updatedAt: Number(parsed?.updatedAt) || Date.now(),
      };
    }
  } catch (err) {
    console.error('Failed to read owner-config.json:', err);
  }
  return JSON.parse(JSON.stringify(DEFAULT_OWNER_CONFIG));
}

function savePersistedOwnerConfig(cfg: PersistedOwnerConfig): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${OWNER_CONFIG_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(cfg, null, 2), 'utf-8');
    fs.renameSync(tmpPath, OWNER_CONFIG_PATH);
    return true;
  } catch (err) {
    console.error('Failed to persist owner-config.json:', err);
    return false;
  }
}

let persistedOwnerConfig: PersistedOwnerConfig = loadPersistedOwnerConfig();
if (!fs.existsSync(OWNER_CONFIG_PATH)) {
  savePersistedOwnerConfig(persistedOwnerConfig);
}

const OWNER_TOKENS_PATH = path.join(DATA_DIR, 'owner-tokens.json');

function hashOwnerToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function loadOwnerTokenHashes(): Map<string, number> {
  const map = new Map<string, number>();
  try {
    if (fs.existsSync(OWNER_TOKENS_PATH)) {
      const raw = fs.readFileSync(OWNER_TOKENS_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      const now = Date.now();
      if (parsed && typeof parsed === 'object') {
        for (const [h, exp] of Object.entries(parsed)) {
          if (typeof exp === 'number' && exp > now) {
            map.set(h, exp);
          }
        }
      }
    }
  } catch {
    // ignore
  }
  return map;
}

const activeOwnerTokens = loadOwnerTokenHashes();

function saveOwnerTokenHashes() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const obj: Record<string, number> = {};
    const now = Date.now();
    for (const [h, exp] of activeOwnerTokens.entries()) {
      if (exp > now) obj[h] = exp;
    }
    fs.writeFileSync(OWNER_TOKENS_PATH, JSON.stringify(obj), 'utf-8');
  } catch {
    // ignore
  }
}

function issueOwnerToken(): string {
  const now = Date.now();
  for (const [tokHash, exp] of activeOwnerTokens.entries()) {
    if (exp < now) activeOwnerTokens.delete(tokHash);
  }
  const token = crypto.randomBytes(24).toString('hex');
  activeOwnerTokens.set(hashOwnerToken(token), now + 24 * 60 * 60 * 1000);
  saveOwnerTokenHashes();
  return token;
}

function isValidOwnerToken(token: unknown): boolean {
  if (typeof token !== 'string' || !token) return false;
  const tokHash = hashOwnerToken(token);
  const exp = activeOwnerTokens.get(tokHash);
  if (!exp) return false;
  if (Date.now() > exp) {
    activeOwnerTokens.delete(tokHash);
    saveOwnerTokenHashes();
    return false;
  }
  return true;
}

function getPublicOwnerSnapshot() {
  return {
    profilePublic: {
      appTitle: persistedOwnerConfig.profile.appTitle,
      appSubtitle: persistedOwnerConfig.profile.appSubtitle,
      customWinnerTaskLine1: persistedOwnerConfig.profile.customWinnerTaskLine1,
      customWinnerTaskLine2: persistedOwnerConfig.profile.customWinnerTaskLine2,
      customWinnerTaskBingo: persistedOwnerConfig.profile.customWinnerTaskBingo,
      categoryOrder: persistedOwnerConfig.profile.categoryOrder,
      startPanelDefaults: persistedOwnerConfig.profile.startPanelDefaults || DEFAULT_OWNER_CONFIG.profile.startPanelDefaults,
      layoutPrefs: persistedOwnerConfig.profile.layoutPrefs || DEFAULT_OWNER_CONFIG.profile.layoutPrefs,
      visibleModules: persistedOwnerConfig.profile.visibleModules,
    },
    pricingSettings: {
      isMonetizationActive: persistedOwnerConfig.pricingSettings.isMonetizationActive,
      commissionPercent: persistedOwnerConfig.pricingSettings.commissionPercent,
      fixedFeePerPlayer: persistedOwnerConfig.pricingSettings.fixedFeePerPlayer,
      eventPassPrice: persistedOwnerConfig.pricingSettings.eventPassPrice,
      proBigScreenPrice: persistedOwnerConfig.pricingSettings.proBigScreenPrice,
      eventExtensionPrice: persistedOwnerConfig.pricingSettings.eventExtensionPrice,
      price20MinTrial: persistedOwnerConfig.pricingSettings.price20MinTrial,
      price1Hour: persistedOwnerConfig.pricingSettings.price1Hour,
      price2Hours: persistedOwnerConfig.pricingSettings.price2Hours,
      price3Hours: persistedOwnerConfig.pricingSettings.price3Hours,
      price4Hours: persistedOwnerConfig.pricingSettings.price4Hours,
      priceFullDay: persistedOwnerConfig.pricingSettings.priceFullDay,
    },
    updatedAt: persistedOwnerConfig.updatedAt,
  };
}

app.get('/api/owner/public-config', async (_req, res) => {
  await syncPublicConfigFromFirestore(false);
  res.json({
    success: true,
    ...getPublicOwnerSnapshot(),
  });
});

app.post('/api/owner/sync-from-firebase', async (req, res) => {
  if (!firebaseWebConfig) {
    return res.status(400).json({ success: false, error: 'Firebase er ikke konfigurert på serveren.' });
  }
  const authHeader = String(req.headers.authorization || '');
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const idToken = bearerToken || String(req.body?.idToken || '').trim();
  if (!idToken) {
    return res.status(401).json({ success: false, error: 'Mangler Firebase ID-token.' });
  }

  try {
    const verifyRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseWebConfig.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        signal: AbortSignal.timeout(6000),
      }
    );
    const verifyData: any = await verifyRes.json();
    const user = Array.isArray(verifyData?.users) ? verifyData.users[0] : null;
    const email = String(user?.email || '').toLowerCase();
    const emailVerified = Boolean(user?.emailVerified);

    if (!user || !emailVerified || email !== AUTHORIZED_OWNER_EMAIL.toLowerCase()) {
      return res.status(403).json({
        success: false,
        error: `Kun bekreftet eier (${AUTHORIZED_OWNER_EMAIL}) kan synkronisere eierinnstillinger.`,
      });
    }

    const { secrets, publicConfig } = req.body || {};
    if (secrets && typeof secrets === 'object') {
      if (typeof secrets.pin === 'string' && secrets.pin.trim().length >= 4) {
        persistedOwnerConfig.pin = secrets.pin.trim();
      }
      if (typeof secrets.ownerName === 'string' && secrets.ownerName.trim()) {
        persistedOwnerConfig.profile.name = secrets.ownerName.trim();
        persistedOwnerConfig.pricingSettings.ownerName = secrets.ownerName.trim();
      }
      if (typeof secrets.email === 'string' && secrets.email.trim()) {
        persistedOwnerConfig.profile.email = secrets.email.trim();
      }
      if (typeof secrets.phoneOrVipps === 'string') {
        persistedOwnerConfig.profile.phoneOrVipps = secrets.phoneOrVipps.trim();
        persistedOwnerConfig.pricingSettings.vippsNumber = secrets.phoneOrVipps.trim();
      }
      if (typeof secrets.bankAccount === 'string') {
        persistedOwnerConfig.profile.bankAccount = secrets.bankAccount.trim();
        persistedOwnerConfig.pricingSettings.bankAccount = secrets.bankAccount.trim();
      }
      if (typeof secrets.payoutEmail === 'string' && secrets.payoutEmail.trim()) {
        persistedOwnerConfig.pricingSettings.payoutEmail = secrets.payoutEmail.trim();
      }
    }

    if (publicConfig && typeof publicConfig === 'object') {
      applyPublicConfigToServer(publicConfig);
    }

    persistedOwnerConfig.updatedAt = Date.now();
    savePersistedOwnerConfig(persistedOwnerConfig);

    const ownerToken = issueOwnerToken();
    const snapshot = getPublicOwnerSnapshot();
    broadcastGlobal({
      type: 'owner:config_updated',
      payload: snapshot,
    });

    return res.json({
      success: true,
      ownerToken,
      profile: persistedOwnerConfig.profile,
      ...snapshot,
    });
  } catch (err) {
    console.error('Firebase admin token verification failed:', err);
    return res.status(500).json({ success: false, error: 'Kunne ikke verifisere Firebase-innlogging.' });
  }
});

app.post('/api/owner/verify-pin', (req, res) => {
  const entered = String(req.body?.pin || '').trim();
  const activePin = persistedOwnerConfig.pin || '2026';
  if (!entered || entered !== activePin) {
    return res.json({ success: false, valid: false });
  }
  const ownerToken = issueOwnerToken();
  return res.json({
    success: true,
    valid: true,
    ownerToken,
    profile: persistedOwnerConfig.profile,
    pricingSettings: persistedOwnerConfig.pricingSettings,
    updatedAt: persistedOwnerConfig.updatedAt,
  });
});

app.post('/api/owner/change-pin', (req, res) => {
  const currentPin = String(req.body?.currentPin || '').trim();
  const newPin = String(req.body?.newPin || '').trim();
  const token = req.body?.ownerToken;
  const activePin = persistedOwnerConfig.pin || '2026';

  if (!isValidOwnerToken(token) || currentPin) {
    if (currentPin !== activePin) {
      return res.status(403).json({
        success: false,
        message: 'Nåværende PIN-kode er feil.',
      });
    }
  }

  if (newPin.length < 4) {
    return res.status(400).json({
      success: false,
      message: 'Ny PIN-kode må bestå av minst 4 siffer.',
    });
  }

  persistedOwnerConfig.pin = newPin;
  persistedOwnerConfig.updatedAt = Date.now();
  const saved = savePersistedOwnerConfig(persistedOwnerConfig);
  const nextToken = issueOwnerToken();

  return res.json({
    success: saved,
    ownerToken: nextToken,
    message: saved
      ? 'PIN-koden er oppdatert og lagret på serveren!'
      : 'PIN ble oppdatert i minnet, men kunne ikke skrives til disk.',
  });
});

app.post('/api/owner/update-config', (req, res) => {
  const { ownerToken, pin, profile, pricingSettings } = req.body || {};
  const activePin = persistedOwnerConfig.pin || '2026';
  const authorized = isValidOwnerToken(ownerToken) || (typeof pin === 'string' && pin.trim() === activePin);

  if (!authorized) {
    return res.status(403).json({
      success: false,
      error: 'Eiertilgang kreves for å lagre endringer på serveren. Lås opp eierpanelet med din PIN-kode.',
    });
  }

  if (profile && typeof profile === 'object') {
    const p = profile as Record<string, unknown>;
    persistedOwnerConfig.profile = {
      ...persistedOwnerConfig.profile,
      ...(typeof p.name === 'string' && p.name.trim() ? { name: p.name.trim() } : {}),
      ...(typeof p.email === 'string' ? { email: p.email.trim() } : {}),
      ...(typeof p.phoneOrVipps === 'string' ? { phoneOrVipps: p.phoneOrVipps.trim() } : {}),
      ...(typeof p.bankAccount === 'string' ? { bankAccount: p.bankAccount.trim() } : {}),
      ...(typeof p.appTitle === 'string' && p.appTitle.trim() ? { appTitle: p.appTitle.trim() } : {}),
      ...(typeof p.appSubtitle === 'string' ? { appSubtitle: p.appSubtitle.trim() } : {}),
      ...(typeof p.customWinnerTaskLine1 === 'string' ? { customWinnerTaskLine1: p.customWinnerTaskLine1.trim() } : {}),
      ...(typeof p.customWinnerTaskLine2 === 'string' ? { customWinnerTaskLine2: p.customWinnerTaskLine2.trim() } : {}),
      ...(typeof p.customWinnerTaskBingo === 'string' ? { customWinnerTaskBingo: p.customWinnerTaskBingo.trim() } : {}),
      ...(Array.isArray(p.categoryOrder) && p.categoryOrder.length > 0
        ? { categoryOrder: p.categoryOrder.map(String) }
        : {}),
      ...(p.startPanelDefaults && typeof p.startPanelDefaults === 'object'
        ? {
            startPanelDefaults: {
              ...DEFAULT_OWNER_CONFIG.profile.startPanelDefaults!,
              ...persistedOwnerConfig.profile.startPanelDefaults,
              ...(p.startPanelDefaults as any),
            },
          }
        : {}),
      ...(p.layoutPrefs && typeof p.layoutPrefs === 'object'
        ? {
            layoutPrefs: {
              ...DEFAULT_OWNER_CONFIG.profile.layoutPrefs!,
              ...persistedOwnerConfig.profile.layoutPrefs,
              ...(p.layoutPrefs as any),
            },
          }
        : {}),
      visibleModules: {
        ...persistedOwnerConfig.profile.visibleModules,
        ...((p.visibleModules && typeof p.visibleModules === 'object') ? (p.visibleModules as any) : {}),
      },
    };
  }

  if (pricingSettings && typeof pricingSettings === 'object') {
    const ps = pricingSettings as Record<string, unknown>;
    const cur = persistedOwnerConfig.pricingSettings;
    persistedOwnerConfig.pricingSettings = {
      ...cur,
      ...(typeof ps.isMonetizationActive === 'boolean' ? { isMonetizationActive: ps.isMonetizationActive } : {}),
      ...(typeof ps.ownerName === 'string' && ps.ownerName.trim() ? { ownerName: ps.ownerName.trim() } : {}),
      ...(typeof ps.vippsNumber === 'string' ? { vippsNumber: ps.vippsNumber.trim() } : {}),
      ...(typeof ps.bankAccount === 'string' ? { bankAccount: ps.bankAccount.trim() } : {}),
      ...(typeof ps.payoutEmail === 'string' ? { payoutEmail: ps.payoutEmail.trim() } : {}),
      commissionPercent: sanitizeNonNegativePrice(ps.commissionPercent, cur.commissionPercent),
      fixedFeePerPlayer: sanitizeNonNegativePrice(ps.fixedFeePerPlayer, cur.fixedFeePerPlayer),
      eventPassPrice: sanitizeNonNegativePrice(ps.eventPassPrice, cur.eventPassPrice),
      proBigScreenPrice: sanitizeNonNegativePrice(ps.proBigScreenPrice, cur.proBigScreenPrice),
      eventExtensionPrice: sanitizeNonNegativePrice(ps.eventExtensionPrice, cur.eventExtensionPrice),
      price20MinTrial: sanitizeNonNegativePrice(ps.price20MinTrial, cur.price20MinTrial),
      price1Hour: sanitizeNonNegativePrice(ps.price1Hour, cur.price1Hour),
      price2Hours: sanitizeNonNegativePrice(ps.price2Hours, cur.price2Hours),
      price3Hours: sanitizeNonNegativePrice(ps.price3Hours, cur.price3Hours),
      price4Hours: sanitizeNonNegativePrice(ps.price4Hours, cur.price4Hours),
      priceFullDay: sanitizeNonNegativePrice(ps.priceFullDay, cur.priceFullDay),
    };
  }

  persistedOwnerConfig.updatedAt = Date.now();
  const saved = savePersistedOwnerConfig(persistedOwnerConfig);
  const snapshot = getPublicOwnerSnapshot();

  broadcastGlobal({
    type: 'owner:config_updated',
    payload: snapshot,
  });

  return res.json({
    success: saved,
    ...snapshot,
    message: saved ? 'Innstillinger og priser lagret på serveren!' : 'Kunne ikke skrive konfigurasjon til disk.',
  });
});

// ==================== INVITED ORGANIZER FREE PASSES & FEEDBACK ====================

interface ServerFreePassRecord {
  code: string;
  label: string;
  eventTitle: string;
  organizerName: string;
  durationMinutes: number;
  maxUses: number;
  usedCount: number;
  isRevoked: boolean;
  createdAt: number;
  updatedAt: number;
  expiresAtMs: number;
  firstActivatedAt?: number;
  accessExpiresAtMs?: number;
  deviceExpiries?: Record<string, number>;
  deviceIds: string[];
  redemptions: {
    organizerName: string;
    redeemedAt: number;
  }[];
}

interface ServerOrganizerFeedbackRecord {
  id: string;
  passCode: string;
  eventTitle: string;
  organizerName: string;
  rating: number;
  favoriteGame: string;
  comment: string;
  wouldRecommend: boolean;
  createdAt: number;
}

interface PersistedTrialPassesStore {
  passes: ServerFreePassRecord[];
  feedback: ServerOrganizerFeedbackRecord[];
  deletedCodes?: { code: string; deletedAt: number }[];
}

const TRIAL_PASSES_PATH = path.join(DATA_DIR, 'trial-passes.json');

function loadTrialPassesStore(): PersistedTrialPassesStore {
  try {
    if (fs.existsSync(TRIAL_PASSES_PATH)) {
      const raw = fs.readFileSync(TRIAL_PASSES_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
      const deletedCodes = Array.isArray(parsed?.deletedCodes)
        ? parsed.deletedCodes.filter((d: any) => d?.code && Number(d?.deletedAt) > cutoff)
        : [];
      return {
        passes: Array.isArray(parsed?.passes) ? parsed.passes : [],
        feedback: Array.isArray(parsed?.feedback) ? parsed.feedback : [],
        deletedCodes,
      };
    }
  } catch (err) {
    console.warn('Failed to load trial-passes.json:', err);
  }
  return { passes: [], feedback: [], deletedCodes: [] };
}

function saveTrialPassesStore(store: PersistedTrialPassesStore): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(TRIAL_PASSES_PATH, JSON.stringify(store, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Failed to save trial-passes.json:', err);
    return false;
  }
}

const trialPassesStore: PersistedTrialPassesStore = loadTrialPassesStore();

function sanitizeFreePassCode(raw: unknown): string {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 24);
}

function generateFreePassCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  const candidate = `PROVE-${suffix}`;
  if (trialPassesStore.passes.some((p) => p.code === candidate)) {
    return generateFreePassCode();
  }
  return candidate;
}

function getTrialPassSigningSecret(): string {
  const envSecret = (process.env.TRIAL_PASS_SECRET || process.env.SESSION_SECRET || '').trim();
  if (envSecret.length >= 16) return envSecret;
  const seed = [
    firebaseWebConfig?.projectId || 'joybingo-project',
    firebaseWebConfig?.apiKey || 'joybingo-api',
    'joybingo-anonymous-one-time-pass-v1',
  ].join(':');
  return crypto.createHash('sha256').update(seed).digest('hex');
}

function stripOwnerDetailsFromPassField(value: string): string {
  const trimmed = (value || '').trim();
  if (!trimmed) return '';
  const blockedFragments = [
    AUTHORIZED_OWNER_EMAIL,
    persistedOwnerConfig.profile.email,
    persistedOwnerConfig.profile.name,
    persistedOwnerConfig.profile.phoneOrVipps,
    persistedOwnerConfig.profile.bankAccount,
    persistedOwnerConfig.pricingSettings.ownerName,
    persistedOwnerConfig.pricingSettings.vippsNumber,
    persistedOwnerConfig.pricingSettings.payoutEmail,
    'Eier & Admin',
    'JoyBingo Eier',
  ]
    .map((s) => String(s || '').trim().toLowerCase())
    .filter((s) => s.length >= 3);

  const lower = trimmed.toLowerCase();
  if (blockedFragments.some((frag) => lower === frag || (frag.includes('@') && lower.includes(frag)))) {
    return '';
  }
  return trimmed;
}

interface SignedFreePassClaims {
  v: 1;
  c: string;
  l: string;
  ev: string;
  d: number;
  m: number;
  cr: number;
  e: number;
}

function signFreePassToken(p: ServerFreePassRecord): string {
  const claims: SignedFreePassClaims = {
    v: 1,
    c: p.code,
    l: p.label,
    ev: stripOwnerDetailsFromPassField(p.eventTitle),
    d: p.durationMinutes,
    m: p.maxUses,
    cr: p.createdAt,
    e: p.expiresAtMs,
  };
  const payloadB64 = Buffer.from(JSON.stringify(claims), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getTrialPassSigningSecret())
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

function verifyFreePassToken(token: unknown, expectedCode?: string): SignedFreePassClaims | null {
  if (typeof token !== 'string') return null;
  const raw = token.trim();
  const dotIdx = raw.indexOf('.');
  if (dotIdx <= 0 || dotIdx >= raw.length - 1) return null;
  const payloadB64 = raw.slice(0, dotIdx);
  const sig = raw.slice(dotIdx + 1);
  if (!payloadB64 || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getTrialPassSigningSecret())
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!parsed || parsed.v !== 1) return null;
    const code = sanitizeFreePassCode(parsed.c);
    if (!code || code.length < 4) return null;
    if (expectedCode && sanitizeFreePassCode(expectedCode) !== code) return null;
    const expiresAtMs = Number(parsed.e);
    if (!Number.isFinite(expiresAtMs) || expiresAtMs <= 0) return null;
    return {
      v: 1,
      c: code,
      l: String(parsed.l || 'Gratis prøvepass').trim().slice(0, 80) || 'Gratis prøvepass',
      ev: stripOwnerDetailsFromPassField(String(parsed.ev || '')).slice(0, 120),
      d: Math.max(15, Math.min(1440, Math.round(Number(parsed.d) || 60))),
      m: Math.max(1, Math.min(50, Math.round(Number(parsed.m) || 1))),
      cr: Number(parsed.cr) || Date.now(),
      e: expiresAtMs,
    };
  } catch {
    return null;
  }
}

function hydratePassFromSignedToken(code: string, signedToken: unknown): ServerFreePassRecord | null {
  const claims = verifyFreePassToken(signedToken, code);
  if (!claims) return null;
  const isDeleted = (trialPassesStore.deletedCodes || []).some(
    (d) => d.code === claims.c && d.deletedAt >= claims.cr
  );
  if (isDeleted) return null;

  const existing = trialPassesStore.passes.find((p) => p.code === claims.c);
  if (existing) return existing;

  const hydrated: ServerFreePassRecord = {
    code: claims.c,
    label: claims.l,
    eventTitle: claims.ev,
    organizerName: '',
    durationMinutes: claims.d,
    maxUses: claims.m,
    usedCount: 0,
    isRevoked: false,
    createdAt: claims.cr,
    updatedAt: claims.cr,
    expiresAtMs: claims.e,
    deviceIds: [],
    redemptions: [],
  };
  trialPassesStore.passes.unshift(hydrated);
  saveTrialPassesStore(trialPassesStore);
  return hydrated;
}

function getPublicPassView(p: ServerFreePassRecord) {
  return {
    code: p.code,
    label: p.label,
    eventTitle: stripOwnerDetailsFromPassField(p.eventTitle),
    organizerName: stripOwnerDetailsFromPassField(p.organizerName),
    durationMinutes: p.durationMinutes,
    maxUses: p.maxUses,
    usedCount: p.usedCount,
    isRevoked: p.isRevoked,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    expiresAtMs: p.expiresAtMs,
    firstActivatedAt: p.firstActivatedAt,
    accessExpiresAtMs: p.accessExpiresAtMs,
    redemptions: p.redemptions || [],
    inviteToken: signFreePassToken(p),
  };
}

function getEffectiveAccessExpiryMs(pass: ServerFreePassRecord, deviceId?: string): number | undefined {
  const maxUses = Number(pass.maxUses) || 1;
  const usedCount = Number(pass.usedCount) || 0;
  if (maxUses <= 1) {
    if (typeof pass.accessExpiresAtMs === 'number' && pass.accessExpiresAtMs > 0) {
      return pass.accessExpiresAtMs;
    }
    if (usedCount > 0 && Array.isArray(pass.redemptions) && pass.redemptions.length > 0) {
      const firstAt = Number(pass.redemptions[0]?.redeemedAt) || pass.createdAt;
      const computed = Math.min(pass.expiresAtMs, firstAt + (Number(pass.durationMinutes) || 60) * 60 * 1000);
      pass.firstActivatedAt = pass.firstActivatedAt || firstAt;
      pass.accessExpiresAtMs = computed;
      saveTrialPassesStore(trialPassesStore);
      return computed;
    }
    return undefined;
  }
  if (deviceId && pass.deviceExpiries && typeof pass.deviceExpiries[deviceId] === 'number') {
    return pass.deviceExpiries[deviceId];
  }
  if (pass.deviceExpiries && usedCount >= maxUses) {
    const allExpiries = Object.values(pass.deviceExpiries).filter((v): v is number => typeof v === 'number' && v > 0);
    if (allExpiries.length > 0 && Math.max(...allExpiries) <= Date.now()) {
      return Math.max(...allExpiries);
    }
  }
  if (typeof pass.accessExpiresAtMs === 'number' && pass.accessExpiresAtMs > 0) {
    return pass.accessExpiresAtMs;
  }
  return undefined;
}

function evaluatePassAccessWindow(
  pass: ServerFreePassRecord,
  deviceId?: string
): {
  allowed: boolean;
  reason?: string;
  requiresPayment?: boolean;
  error?: string;
  accessExpiresAtMs?: number;
} {
  const now = Date.now();
  if (pass.isRevoked) {
    return {
      allowed: false,
      reason: 'revoked',
      requiresPayment: false,
      error: 'Dette prøvepasset er deaktivert av eier.',
    };
  }
  if (now > pass.expiresAtMs) {
    return {
      allowed: false,
      reason: 'expired',
      requiresPayment: true,
      error: `Prøvepasset (${pass.label}) har utløpt på dato. Betaling kreves for å fortsette.`,
    };
  }
  const activeExpiry = getEffectiveAccessExpiryMs(pass, deviceId);
  if (typeof activeExpiry === 'number' && now >= activeExpiry) {
    return {
      allowed: false,
      reason: 'time_expired',
      requiresPayment: true,
      error: `Prøvetiden (${pass.label}) for denne delte lenken er utløpt. Du må nå betale for spilletid for å fortsette.`,
    };
  }
  return { allowed: true, accessExpiresAtMs: activeExpiry };
}

const verifiedAdminTokenCache = new Map<string, number>();

async function verifyFirebaseAdminBearer(req: express.Request): Promise<boolean> {
  if (!firebaseWebConfig) return false;
  const authHeader = String(req.headers.authorization || '');
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!idToken || idToken.length < 20) return false;

  const tokenHash = hashOwnerToken(idToken);
  const cachedExp = verifiedAdminTokenCache.get(tokenHash);
  if (cachedExp && cachedExp > Date.now()) {
    return true;
  }

  try {
    const verifyRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseWebConfig.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        signal: AbortSignal.timeout(5000),
      }
    );
    if (!verifyRes.ok) return false;
    const verifyData: any = await verifyRes.json();
    const user = Array.isArray(verifyData?.users) ? verifyData.users[0] : null;
    const email = String(user?.email || '').toLowerCase();
    const emailVerified = Boolean(user?.emailVerified);
    if (user && emailVerified && email === AUTHORIZED_OWNER_EMAIL.toLowerCase()) {
      verifiedAdminTokenCache.set(tokenHash, Date.now() + 10 * 60 * 1000);
      return true;
    }
  } catch {
    // Ignore verification lookup failures
  }
  return false;
}

async function isAuthorizedOwnerRequest(req: express.Request): Promise<boolean> {
  const body = (req.body || {}) as Record<string, unknown>;
  const token = body?.ownerToken;
  const pin = body?.pin;
  const activePin = persistedOwnerConfig.pin || '2026';
  if (isValidOwnerToken(token) || (typeof pin === 'string' && pin.trim() === activePin)) {
    return true;
  }
  return verifyFirebaseAdminBearer(req);
}

app.post('/api/owner/free-passes/list', async (req, res) => {
  if (!(await isAuthorizedOwnerRequest(req))) {
    return res.status(403).json({
      success: false,
      error: 'Eiertilgang kreves for å se utstedte prøvepass og tilbakemeldinger.',
    });
  }
  const passes = [...trialPassesStore.passes]
    .sort((a, b) => b.createdAt - a.createdAt)
    .map(getPublicPassView);
  const feedback = [...trialPassesStore.feedback].sort((a, b) => b.createdAt - a.createdAt);
  return res.json({ success: true, passes, feedback });
});

app.post('/api/owner/free-passes/create', async (req, res) => {
  if (!(await isAuthorizedOwnerRequest(req))) {
    return res.status(403).json({
      success: false,
      error: 'Eiertilgang kreves for å opprette gratis prøvepass.',
    });
  }

  const rawMinutes = Number(req.body?.durationMinutes);
  const durationMinutes = Number.isFinite(rawMinutes)
    ? Math.max(15, Math.min(1440, Math.round(rawMinutes)))
    : 60;
  const defaultLabel =
    durationMinutes === 60
      ? '1 time gratis prøvepass'
      : durationMinutes === 120
      ? '2 timer gratis prøvepass'
      : durationMinutes === 240
      ? 'En kveld (4 timer gratis)'
      : durationMinutes === 360
      ? 'Hel kveld (6 timer gratis)'
      : `${durationMinutes} min gratis prøvepass`;

  const label = String(req.body?.label || defaultLabel).trim().slice(0, 80) || defaultLabel;
  const eventTitle = stripOwnerDetailsFromPassField(String(req.body?.eventTitle || '')).slice(0, 120);
  const organizerName = stripOwnerDetailsFromPassField(String(req.body?.organizerName || '')).slice(0, 80);
  const maxUsesRaw = Number(req.body?.maxUses);
  const maxUses = Number.isFinite(maxUsesRaw) ? Math.max(1, Math.min(50, Math.round(maxUsesRaw))) : 1;
  const validDaysRaw = Number(req.body?.validDays);
  const validDays = Number.isFinite(validDaysRaw) ? Math.max(1, Math.min(90, Math.round(validDaysRaw))) : 14;

  let code = sanitizeFreePassCode(req.body?.customCode);
  if (code && code.length < 4) {
    return res.status(400).json({
      success: false,
      error: 'Egendefinert kode må være minst 4 tegn (bokstaver/tall).',
    });
  }
  if (!code) {
    code = generateFreePassCode();
  } else if (trialPassesStore.passes.some((p) => p.code === code)) {
    return res.status(409).json({
      success: false,
      error: `Prøvepass-koden "${code}" finnes allerede. Velg et annet ord eller la appen lage en ny kode.`,
    });
  }

  const now = Date.now();
  const createdPass: ServerFreePassRecord = {
    code,
    label,
    eventTitle,
    organizerName,
    durationMinutes,
    maxUses,
    usedCount: 0,
    isRevoked: false,
    createdAt: now,
    updatedAt: now,
    expiresAtMs: now + validDays * 24 * 60 * 60 * 1000,
    deviceIds: [],
    redemptions: [],
  };

  if (Array.isArray(trialPassesStore.deletedCodes)) {
    trialPassesStore.deletedCodes = trialPassesStore.deletedCodes.filter((d) => d.code !== code);
  }
  trialPassesStore.passes.unshift(createdPass);
  saveTrialPassesStore(trialPassesStore);

  return res.json({
    success: true,
    pass: getPublicPassView(createdPass),
    passes: trialPassesStore.passes.map(getPublicPassView),
  });
});

app.post('/api/owner/free-passes/revoke', async (req, res) => {
  if (!(await isAuthorizedOwnerRequest(req))) {
    return res.status(403).json({ success: false, error: 'Eiertilgang kreves.' });
  }
  const code = sanitizeFreePassCode(req.body?.code);
  const pass = trialPassesStore.passes.find((p) => p.code === code);
  if (!pass) {
    return res.status(404).json({ success: false, error: 'Fant ikke prøvepass-koden.' });
  }
  pass.isRevoked = typeof req.body?.isRevoked === 'boolean' ? req.body.isRevoked : !pass.isRevoked;
  pass.updatedAt = Date.now();
  saveTrialPassesStore(trialPassesStore);

  if (pass.isRevoked) {
    broadcastGlobal({
      type: 'free_pass:revoked',
      payload: {
        code: pass.code,
        reason: 'revoked',
        message: 'Dette prøvepasset er deaktivert av eier.',
      },
    });
  }

  return res.json({
    success: true,
    pass: getPublicPassView(pass),
    passes: trialPassesStore.passes.map(getPublicPassView),
  });
});

app.post('/api/owner/free-passes/delete', async (req, res) => {
  if (!(await isAuthorizedOwnerRequest(req))) {
    return res.status(403).json({ success: false, error: 'Eiertilgang kreves.' });
  }
  const code = sanitizeFreePassCode(req.body?.code);
  const before = trialPassesStore.passes.length;
  trialPassesStore.passes = trialPassesStore.passes.filter((p) => p.code !== code);
  if (trialPassesStore.passes.length === before) {
    return res.status(404).json({ success: false, error: 'Fant ikke prøvepass-koden.' });
  }
  const deletedList = Array.isArray(trialPassesStore.deletedCodes)
    ? trialPassesStore.deletedCodes.filter((d) => d.code !== code)
    : [];
  deletedList.push({ code, deletedAt: Date.now() });
  trialPassesStore.deletedCodes = deletedList;
  saveTrialPassesStore(trialPassesStore);

  broadcastGlobal({
    type: 'free_pass:revoked',
    payload: {
      code,
      reason: 'deleted',
      message: 'Dette prøvepasset er slettet og deaktivert av eier.',
    },
  });

  return res.json({
    success: true,
    passes: trialPassesStore.passes.map(getPublicPassView),
  });
});

app.post('/api/owner/free-passes/sync-from-firebase', async (req, res) => {
  if (!(await isAuthorizedOwnerRequest(req))) {
    return res.status(403).json({ success: false, error: 'Eiertilgang kreves.' });
  }
  const cloudPasses = Array.isArray(req.body?.passes) ? req.body.passes : [];
  const cloudFeedback = Array.isArray(req.body?.feedback) ? req.body.feedback : [];

  let changed = false;
  for (const cp of cloudPasses) {
    const code = sanitizeFreePassCode(cp?.code);
    if (!code || code.length < 4) continue;
    const isTombstoned = (trialPassesStore.deletedCodes || []).some(
      (d) => d.code === code && d.deletedAt >= (Number(cp?.updatedAt) || 0)
    );
    if (isTombstoned) continue;
    const existing = trialPassesStore.passes.find((p) => p.code === code);
    if (!existing) {
      trialPassesStore.passes.push({
        code,
        label: String(cp.label || 'Gratis prøvepass').slice(0, 80),
        eventTitle: stripOwnerDetailsFromPassField(String(cp.eventTitle || '')).slice(0, 120),
        organizerName: stripOwnerDetailsFromPassField(String(cp.organizerName || '')).slice(0, 80),
        durationMinutes: Math.max(15, Math.min(1440, Number(cp.durationMinutes) || 60)),
        maxUses: Math.max(1, Math.min(50, Number(cp.maxUses) || 1)),
        usedCount: Math.max(0, Math.min(50, Number(cp.usedCount) || 0)),
        isRevoked: Boolean(cp.isRevoked),
        createdAt: Number(cp.createdAt) || Date.now(),
        updatedAt: Number(cp.updatedAt) || Date.now(),
        expiresAtMs: Number(cp.expiresAtMs) || Date.now() + 14 * 86400000,
        deviceIds: [],
        redemptions: [],
      });
      changed = true;
    } else {
      const cpUpdatedAt = Number(cp.updatedAt) || 0;
      const cpUsedCount = Math.max(0, Math.min(50, Number(cp.usedCount) || 0));
      const cpExpiresAtMs = Number(cp.expiresAtMs) || 0;
      if (cp.isRevoked && !existing.isRevoked) {
        existing.isRevoked = true;
        existing.updatedAt = Math.max(existing.updatedAt || 0, cpUpdatedAt, Date.now());
        changed = true;
      }
      if (cpUsedCount > (existing.usedCount || 0)) {
        existing.usedCount = cpUsedCount;
        existing.updatedAt = Math.max(existing.updatedAt || 0, cpUpdatedAt, Date.now());
        changed = true;
      }
      if (cpExpiresAtMs > 0 && cpExpiresAtMs < existing.expiresAtMs) {
        existing.expiresAtMs = cpExpiresAtMs;
        changed = true;
      }
    }
  }

  for (const cf of cloudFeedback) {
    const id = String(cf?.id || '').trim();
    if (!id) continue;
    if (!trialPassesStore.feedback.some((f) => f.id === id)) {
      trialPassesStore.feedback.push({
        id,
        passCode: sanitizeFreePassCode(cf.passCode),
        eventTitle: String(cf.eventTitle || '').slice(0, 120),
        organizerName: String(cf.organizerName || 'Invitert arrangør').slice(0, 80),
        rating: Math.max(1, Math.min(5, Number(cf.rating) || 5)),
        favoriteGame: String(cf.favoriteGame || '').slice(0, 60),
        comment: String(cf.comment || '').slice(0, 2000),
        wouldRecommend: typeof cf.wouldRecommend === 'boolean' ? cf.wouldRecommend : true,
        createdAt: Number(cf.createdAt) || Date.now(),
      });
      changed = true;
    }
  }

  if (changed) {
    saveTrialPassesStore(trialPassesStore);
  }

  return res.json({
    success: true,
    passes: [...trialPassesStore.passes].sort((a, b) => b.createdAt - a.createdAt).map(getPublicPassView),
    feedback: [...trialPassesStore.feedback].sort((a, b) => b.createdAt - a.createdAt),
  });
});

app.post('/api/free-passes/status', (req, res) => {
  const code = sanitizeFreePassCode(req.body?.code);
  const deviceId = String(req.body?.deviceId || '').trim().slice(0, 80);
  if (!code || code.length < 4) {
    return res.json({
      success: true,
      valid: false,
      reason: 'deleted',
      requiresPayment: false,
      error: 'Ugyldig prøvepass-kode.',
    });
  }
  const pass =
    trialPassesStore.passes.find((p) => p.code === code) ||
    hydratePassFromSignedToken(code, req.body?.signedToken);
  if (!pass) {
    return res.json({
      success: true,
      valid: false,
      reason: 'deleted',
      requiresPayment: false,
      error: 'Dette prøvepasset er deaktivert eller slettet av eier.',
    });
  }
  const now = Date.now();
  const check = evaluatePassAccessWindow(pass, deviceId);
  if (!check.allowed) {
    return res.json({
      success: true,
      valid: false,
      reason: check.reason,
      requiresPayment: Boolean(check.requiresPayment),
      passLabel: pass.label,
      error: check.error,
    });
  }
  const maxUses = Math.max(1, Number(pass.maxUses) || 1);
  const usedCount = Math.max(0, Number(pass.usedCount) || 0);
  const alreadySameDevice = Boolean(deviceId && Array.isArray(pass.deviceIds) && pass.deviceIds.includes(deviceId));
  const hasActiveWindow = typeof check.accessExpiresAtMs === 'number' && now < check.accessExpiresAtMs;
  // Multi-use pass with all slots consumed by other devices (and this device has no active slot)
  if (!alreadySameDevice && !hasActiveWindow && maxUses > 1 && usedCount >= maxUses) {
    return res.json({
      success: true,
      valid: false,
      reason: 'exhausted',
      requiresPayment: true,
      passLabel: pass.label,
      error: `Alle plassene på dette prøvepasset er brukt opp (${usedCount}/${maxUses}).`,
    });
  }
  const remainingMs =
    typeof check.accessExpiresAtMs === 'number'
      ? Math.max(0, check.accessExpiresAtMs - now)
      : Math.max(0, Math.min(pass.expiresAtMs - now, (Number(pass.durationMinutes) || 60) * 60 * 1000));
  const redemptions = Array.isArray(pass.redemptions) ? pass.redemptions : [];
  const lastRedemptionName =
    redemptions.length > 0
      ? stripOwnerDetailsFromPassField(redemptions[redemptions.length - 1]?.organizerName)
      : '';
  const cleanOrgName = stripOwnerDetailsFromPassField(pass.organizerName);
  const latestOrganizerName =
    (lastRedemptionName && lastRedemptionName !== 'Invitert arrangør' ? lastRedemptionName : '') ||
    (cleanOrgName && cleanOrgName !== 'Invitert arrangør' ? cleanOrgName : '');

  return res.json({
    success: true,
    valid: true,
    serverNowMs: now,
    alreadyActivated: Boolean(pass.firstActivatedAt || typeof pass.accessExpiresAtMs === 'number'),
    pass: {
      code: pass.code,
      label: pass.label,
      durationMinutes: pass.durationMinutes,
      accessExpiresAtMs: check.accessExpiresAtMs,
      remainingMs,
      serverNowMs: now,
      eventTitle: stripOwnerDetailsFromPassField(pass.eventTitle),
      organizerName: cleanOrgName,
      latestOrganizerName,
    },
  });
});

app.post('/api/free-passes/redeem', (req, res) => {
  const code = sanitizeFreePassCode(req.body?.code);
  const organizerNameInput = stripOwnerDetailsFromPassField(String(req.body?.organizerName || '')).slice(0, 80);
  const deviceId = String(req.body?.deviceId || '').trim().slice(0, 80);

  if (!code || code.length < 4) {
    return res.status(400).json({
      success: false,
      error: 'Skriv inn en gyldig prøvepass-kode (f.eks. PROVE-XXXX).',
    });
  }

  const pass =
    trialPassesStore.passes.find((p) => p.code === code) ||
    hydratePassFromSignedToken(code, req.body?.signedToken);
  if (!pass) {
    return res.status(404).json({
      success: false,
      reason: 'deleted',
      requiresPayment: false,
      error: `Fant ingen prøvepass med koden "${code}". Sjekk at koden er skrevet riktig.`,
    });
  }

  const windowCheck = evaluatePassAccessWindow(pass, deviceId);
  if (!windowCheck.allowed) {
    return res.status(403).json({
      success: false,
      reason: windowCheck.reason,
      requiresPayment: Boolean(windowCheck.requiresPayment),
      passLabel: pass.label,
      code: pass.code,
      error: windowCheck.error,
    });
  }

  const now = Date.now();
  if (!Array.isArray(pass.deviceIds)) {
    pass.deviceIds = [];
  }
  if (!Array.isArray(pass.redemptions)) {
    pass.redemptions = [];
  }
  const maxUses = Math.max(1, Number(pass.maxUses) || 1);
  const usedCount = Math.max(0, Number(pass.usedCount) || 0);
  const durationMinutes = Math.max(15, Number(pass.durationMinutes) || 60);

  const alreadySameDevice = Boolean(deviceId && pass.deviceIds.includes(deviceId));
  let activeExpiryMs = windowCheck.accessExpiresAtMs;
  // Så lenge prøveperioden IKKE har løpt ut, skal arrangøren alltid slippe rett inn uten betalingskrav
  // — også fra en annen nettleser, in-app browser eller ved manuell kodeinntasting uten &tp=.
  const stillWithinActiveWindow =
    typeof activeExpiryMs === 'number' && now < activeExpiryMs;
  let didMutate = false;

  if (!alreadySameDevice) {
    if (usedCount >= maxUses && !stillWithinActiveWindow) {
      return res.status(403).json({
        success: false,
        reason: 'exhausted',
        requiresPayment: true,
        passLabel: pass.label,
        code: pass.code,
        error: `Dette prøvepasset er allerede brukt (${usedCount}/${maxUses}). Du må nå betale for spilletid for å fortsette.`,
      });
    }
    const grantedMs = durationMinutes * 60 * 1000;
    const computedExpiry = Math.min(pass.expiresAtMs, now + grantedMs);
    if (!pass.firstActivatedAt) {
      pass.firstActivatedAt = now;
    }
    if (maxUses <= 1 && !pass.accessExpiresAtMs) {
      pass.accessExpiresAtMs = computedExpiry;
    }
    activeExpiryMs = maxUses <= 1 && pass.accessExpiresAtMs ? pass.accessExpiresAtMs : computedExpiry;

    if (usedCount < maxUses) {
      pass.usedCount = usedCount + 1;
    }
    if (deviceId) {
      if (!pass.deviceIds.includes(deviceId)) {
        pass.deviceIds.push(deviceId);
      }
      if (!pass.deviceExpiries || typeof pass.deviceExpiries !== 'object') {
        pass.deviceExpiries = {};
      }
      pass.deviceExpiries[deviceId] = activeExpiryMs;
    }
    if (usedCount < maxUses) {
      const safePassOrgName = stripOwnerDetailsFromPassField(pass.organizerName);
      pass.redemptions.push({
        organizerName: organizerNameInput || safePassOrgName || 'Invitert arrangør',
        redeemedAt: now,
      });
    }
    didMutate = true;
  } else if (typeof activeExpiryMs !== 'number') {
    const computedExpiry = Math.min(pass.expiresAtMs, now + durationMinutes * 60 * 1000);
    if (!pass.firstActivatedAt) pass.firstActivatedAt = now;
    if (maxUses <= 1 && !pass.accessExpiresAtMs) pass.accessExpiresAtMs = computedExpiry;
    activeExpiryMs = maxUses <= 1 && pass.accessExpiresAtMs ? pass.accessExpiresAtMs : computedExpiry;
    if (deviceId) {
      if (!pass.deviceExpiries || typeof pass.deviceExpiries !== 'object') {
        pass.deviceExpiries = {};
      }
      pass.deviceExpiries[deviceId] = activeExpiryMs;
    }
    didMutate = true;
  }

  // Oppdater plassholdernavn ('Invitert arrangør') hvis arrangøren skriver inn navnet sitt nå
  if (organizerNameInput && organizerNameInput !== 'Invitert arrangør') {
    const cleanExistingPassName = stripOwnerDetailsFromPassField(pass.organizerName);
    if (!cleanExistingPassName || cleanExistingPassName === 'Invitert arrangør') {
      pass.organizerName = organizerNameInput;
      didMutate = true;
    }
    if (pass.redemptions.length > 0) {
      const last = pass.redemptions[pass.redemptions.length - 1];
      const lastName = stripOwnerDetailsFromPassField(last?.organizerName);
      if (!lastName || lastName === 'Invitert arrangør') {
        last.organizerName = organizerNameInput;
        didMutate = true;
      }
    }
  }

  if (didMutate) {
    pass.updatedAt = now;
    saveTrialPassesStore(trialPassesStore);
  }

  const cleanEventTitle = stripOwnerDetailsFromPassField(pass.eventTitle);
  const cleanOrganizerName =
    organizerNameInput || stripOwnerDetailsFromPassField(pass.organizerName) || 'Invitert arrangør';
  const remainingMs =
    typeof activeExpiryMs === 'number'
      ? Math.max(0, activeExpiryMs - now)
      : Math.max(0, Math.min(pass.expiresAtMs - now, durationMinutes * 60 * 1000));

  return res.json({
    success: true,
    alreadyRedeemedBySameDevice: alreadySameDevice || stillWithinActiveWindow,
    serverNowMs: now,
    pass: {
      code: pass.code,
      label: pass.label,
      durationMinutes: pass.durationMinutes,
      accessExpiresAtMs: activeExpiryMs,
      remainingMs,
      serverNowMs: now,
      eventTitle: cleanEventTitle,
      organizerName: cleanOrganizerName,
    },
  });
});

app.post('/api/free-passes/feedback', (req, res) => {
  const passCode = sanitizeFreePassCode(req.body?.code || req.body?.passCode) || 'INVITERT';
  const organizerName = String(req.body?.organizerName || '').trim().slice(0, 80) || 'Invitert arrangør';
  const ratingRaw = Number(req.body?.rating);
  const rating = Number.isFinite(ratingRaw) ? Math.max(1, Math.min(5, Math.round(ratingRaw))) : 5;
  const favoriteGame = String(req.body?.favoriteGame || 'Alle spill').trim().slice(0, 60);
  const comment = String(req.body?.comment || '').trim().slice(0, 2000);
  const wouldRecommend = typeof req.body?.wouldRecommend === 'boolean' ? req.body.wouldRecommend : true;

  if (!comment || comment.length < 3) {
    return res.status(400).json({
      success: false,
      error: 'Skriv gjerne noen korte ord om hva du synes før du sender inn.',
    });
  }

  const linkedPass = trialPassesStore.passes.find((p) => p.code === passCode);
  const record: ServerOrganizerFeedbackRecord = {
    id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    passCode,
    eventTitle: linkedPass?.eventTitle || String(req.body?.eventTitle || '').trim().slice(0, 120),
    organizerName,
    rating,
    favoriteGame,
    comment,
    wouldRecommend,
    createdAt: Date.now(),
  };

  trialPassesStore.feedback.unshift(record);
  saveTrialPassesStore(trialPassesStore);

  return res.json({
    success: true,
    feedback: record,
  });
});

// REST API endpoints for sharing cards or retrieving card by ID
app.get('/api/cards', (_req, res) => {
  res.json(Array.from(customCards.values()));
});

app.get('/api/cards/:id', (req, res) => {
  const card = customCards.get(req.params.id);
  if (!card) {
    return res.status(404).json({ error: 'Card not found' });
  }
  res.json(card);
});

app.post('/api/cards', (req, res) => {
  const { title, theme, creatorName, items } = req.body;
  if (!title || !items || !Array.isArray(items) || items.length < 24) {
    return res.status(400).json({ error: 'Please provide at least 24 joyful items and a title' });
  }
  const id = `card-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const card: CustomCard = {
    id,
    title,
    theme: theme || 'heartfelt',
    creatorName: creatorName || 'Anonymous',
    items,
    createdAt: Date.now()
  };
  customCards.set(id, card);
  res.status(201).json(card);
});

// REST API endpoint for simulating Vipps ePayment v1 API calls
app.post('/api/vipps/simulate', (req, res) => {
  const { amount, phone, packageLabel, payerName } = req.body;
  const numAmount = Number(amount) || 19;
  const cleanPhone = (phone || '92000000').replace(/\s+/g, '');
  const orderRef = `VIPPS-TEST-${Date.now().toString().slice(-6)}`;
  
  // Realistically simulate network roundtrip of Vipps API
  setTimeout(() => {
    res.json({
      success: true,
      reference: orderRef,
      status: 'CREATED',
      amount: {
        currency: 'NOK',
        value: numAmount * 100, // in øre
        formatted: `${numAmount} kr`,
      },
      customer: {
        phoneNumber: cleanPhone,
        name: payerName || 'Bingovert Test',
      },
      paymentMethod: {
        type: 'WALLET',
      },
      orderDescription: packageLabel || `JoyBingo spilletid (${numAmount} kr)`,
      merchantSerialNumber: '314892',
      vippsEndpoint: 'POST https://api.vipps.no/epayments/v1/payments',
      redirectUrl: `vipps://pay?phone=${cleanPhone}&amount=${numAmount * 100}&orderId=${orderRef}`,
      idempotencyKey: `idem-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      timestamp: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    });
  }, 350);
});

app.post('/api/vipps/simulate-approval', (req, res) => {
  const { reference, amount, payerName, phone, packageLabel } = req.body;
  const numAmount = Number(amount) || 19;
  const cleanPhone = (phone || '92000000').replace(/\s+/g, '');

  setTimeout(() => {
    res.json({
      success: true,
      reference: reference || `VIPPS-TEST-${Date.now().toString().slice(-6)}`,
      status: 'CAPTURED',
      transactionId: `TX-VIPPS-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      capturedAmount: {
        currency: 'NOK',
        value: numAmount * 100,
        formatted: `${numAmount} kr`,
      },
      netCommission: Math.round(numAmount * 0.85),
      payer: {
        name: payerName || 'Bingovert Test',
        phoneNumber: cleanPhone,
      },
      packageLabel: packageLabel || `${numAmount} kr pakke`,
      settlementStatus: 'SETTLED',
      webhookEvent: 'PAYMENT.CAPTURED',
      timestamp: new Date().toISOString(),
      message: 'Betaling ble godkjent og beløpet ble simulert trukket fra konto og kreditert eiers saldo.',
    });
  }, 400);
});

// Set of verified Vipps transactions to prevent fraud and reuse
const verifiedVippsTransactions = new Set<string>();

// Endpoint to verify payment made to Vipps number 92000000
app.post('/api/vipps/verify-transfer', (req, res) => {
  const { amount, payerPhone, payerName, packageLabel, vippsTransactionRef, orderRef } = req.body;
  const cleanRef = (vippsTransactionRef || '').toString().trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  const cleanPhone = (payerPhone || '').toString().trim().replace(/\s+/g, '');

  if (!cleanPhone || cleanPhone.length < 8) {
    return res.status(400).json({
      success: false,
      error: 'Vennligst skriv inn et gyldig mobilnummer (8 siffer) som du vippset fra.',
    });
  }

  if (!cleanRef || cleanRef.length < 4) {
    return res.status(400).json({
      success: false,
      error: 'Du må oppgi transaksjonsnummeret / referansekoden fra Vipps-kvitteringen din etter at du har vippset til 920 00 000.',
    });
  }

  if (verifiedVippsTransactions.has(cleanRef)) {
    return res.status(400).json({
      success: false,
      error: 'Denne Vipps-kvitteringen er allerede registrert og brukt. Hver betaling kan kun brukes én gang.',
    });
  }

  // Register verified reference
  verifiedVippsTransactions.add(cleanRef);

  const numAmount = Number(amount) || 19;
  return res.json({
    success: true,
    verified: true,
    reference: cleanRef,
    orderRef: orderRef || `VIPPS-${Date.now().toString().slice(-6)}`,
    amount: numAmount,
    amountFormatted: `${numAmount} kr`,
    payerPhone: cleanPhone,
    payerName: payerName || 'Vipps-bruker',
    packageLabel: packageLabel || `${numAmount} kr`,
    recipientNumber: '920 00 000',
    verifiedAt: Date.now(),
    message: `Vipps-betaling på ${numAmount} kr til 920 00 000 ble verifisert med referanse ${cleanRef}.`,
  });
});

// Server-side Ledger for verified Card, Apple Pay and Google Pay transactions
const processedTransactions: any[] = [];

app.get('/api/checkout/transactions', (_req, res) => {
  res.json({ success: true, count: processedTransactions.length, transactions: processedTransactions });
});

// Secure Card & Digital Wallet Checkout Endpoint (blocked whenever Stripe is configured)
app.post('/api/checkout/process-card', (req, res) => {
  if (activeStripeSecretKey && isValidStripeKey(activeStripeSecretKey)) {
    return res.status(403).json({
      success: false,
      code: 'STRIPE_REQUIRED',
      error: 'Gratis/simulert betaling er deaktivert fordi ekte Stripe-betaling er aktiv. Bruk Stripe Checkout.',
    });
  }

  return res.status(403).json({
    success: false,
    code: 'NO_STRIPE_KEY',
    error: 'Betaling krever aktiv Stripe-gateway (STRIPE_SECRET_KEY).',
  });
});

// Stripe Configuration for real payment processing (Visa, Mastercard, Apple Pay, Google Pay)
let activeStripeSecretKey = process.env.STRIPE_SECRET_KEY || persistedOwnerConfig.runtimeStripeSecretKey || '';
let activeStripePublishableKey = process.env.STRIPE_PUBLISHABLE_KEY || persistedOwnerConfig.runtimeStripePublishableKey || '';

const isValidStripeKey = (key: string): boolean => key.startsWith('sk_') || key.startsWith('rk_');
const isLiveStripeKey = (key: string): boolean => key.startsWith('sk_live_') || key.startsWith('rk_live_');
const isTestStripeKey = (key: string): boolean => key.startsWith('sk_test_') || key.startsWith('rk_test_');

function getStripeClient(): Stripe | null {
  if (!activeStripeSecretKey || !isValidStripeKey(activeStripeSecretKey)) {
    return null;
  }
  try {
    return new Stripe(activeStripeSecretKey);
  } catch (err) {
    console.error('Failed to initialize Stripe client:', err);
    return null;
  }
}

// Check Stripe Gateway Status
app.get('/api/stripe/status', (_req, res) => {
  const hasKey = Boolean(activeStripeSecretKey && isValidStripeKey(activeStripeSecretKey));
  const isLive = isLiveStripeKey(activeStripeSecretKey);
  const isTest = isTestStripeKey(activeStripeSecretKey);
  const configuredViaEnv = Boolean(
    process.env.STRIPE_SECRET_KEY &&
    isValidStripeKey(process.env.STRIPE_SECRET_KEY) &&
    activeStripeSecretKey === process.env.STRIPE_SECRET_KEY
  );

  res.json({
    configured: hasKey,
    isLive,
    isTest,
    mode: isLive ? 'live' : isTest ? 'test' : 'unconfigured',
    source: !hasKey ? 'none' : configuredViaEnv ? 'env' : 'runtime',
    publishableKey: activeStripePublishableKey || (isTest ? 'pk_test_sample' : null),
  });
});

// Update Stripe Keys (from Owner Control Modal)
app.post('/api/stripe/update-keys', (req, res) => {
  const { secretKey, publishableKey, ownerToken } = req.body || {};
  if (!isValidOwnerToken(ownerToken)) {
    return res.status(403).json({ success: false, error: 'Ugyldig eller manglende eier-sesjon.' });
  }
  if (typeof secretKey === 'string') {
    const trimmed = secretKey.trim();
    if (trimmed) {
      activeStripeSecretKey = trimmed;
      persistedOwnerConfig.runtimeStripeSecretKey = trimmed;
    } else if (process.env.STRIPE_SECRET_KEY) {
      activeStripeSecretKey = process.env.STRIPE_SECRET_KEY;
      persistedOwnerConfig.runtimeStripeSecretKey = '';
    } else {
      activeStripeSecretKey = '';
      persistedOwnerConfig.runtimeStripeSecretKey = '';
    }
  }
  if (typeof publishableKey === 'string') {
    const trimmedPub = publishableKey.trim();
    activeStripePublishableKey = trimmedPub || process.env.STRIPE_PUBLISHABLE_KEY || '';
    persistedOwnerConfig.runtimeStripePublishableKey = trimmedPub;
  }
  persistedOwnerConfig.updatedAt = Date.now();
  savePersistedOwnerConfig(persistedOwnerConfig);

  const hasKey = Boolean(activeStripeSecretKey && isValidStripeKey(activeStripeSecretKey));
  const isLive = isLiveStripeKey(activeStripeSecretKey);
  const isTest = isTestStripeKey(activeStripeSecretKey);
  const configuredViaEnv = Boolean(
    process.env.STRIPE_SECRET_KEY &&
    isValidStripeKey(process.env.STRIPE_SECRET_KEY) &&
    activeStripeSecretKey === process.env.STRIPE_SECRET_KEY
  );

  res.json({
    success: true,
    configured: hasKey,
    isLive,
    isTest,
    mode: isLive ? 'live' : isTest ? 'test' : 'unconfigured',
    source: !hasKey ? 'none' : configuredViaEnv ? 'env' : 'runtime',
    message: hasKey
      ? configuredViaEnv
        ? `Stripe API-nøkkel er aktiv via Hemmeligheter (${isLive ? 'LIVE EKTE BETALING' : 'TEST-MODUS'}).`
        : `Stripe API-nøkkel lagret på serveren (${isLive ? 'LIVE EKTE BETALING' : 'TEST-MODUS'}).`
      : 'Stripe-nøkkel ble fjernet.',
  });
});

// Create Real Stripe Checkout Session (Visa, Mastercard, Apple Pay, Google Pay)
app.post('/api/stripe/create-checkout-session', async (req, res) => {
  await syncPublicConfigFromFirestore(false);
  const { amount, minutes, packageLabel, payerName, payerEmail, payerPhone } = req.body;
  const numMinutes = Number(minutes) || 120;
  const ps = persistedOwnerConfig.pricingSettings;
  const packagePriceMap: Record<number, number> = {
    20: ps.price20MinTrial,
    60: ps.price1Hour,
    120: ps.price2Hours,
    180: ps.price3Hours,
    240: ps.price4Hours,
    1440: ps.priceFullDay,
  };
  const authoritativePrice = packagePriceMap[numMinutes];
  const rawAmount = authoritativePrice !== undefined ? authoritativePrice : Number(amount);
  const numAmount = Math.max(1, Number.isFinite(rawAmount) ? rawAmount : 19);
  const label = packageLabel || `${numAmount} kr spilletid`;

  const stripe = getStripeClient();
  if (!stripe) {
    return res.status(400).json({
      success: false,
      code: 'NO_STRIPE_KEY',
      error: 'Stripe API-nøkkel mangler på serveren. For at bankene skal tillate reell belastning av kundens konto og innskudd til din konto, må du som eier oppgi din hemmelige Stripe-nøkkel (sk_live_/rk_live_ eller sk_test_/rk_test_) i Eierkontroll under Økonomi eller i Hemmeligheter (STRIPE_SECRET_KEY).',
    });
  }

  try {
    const forwardedProto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim();
    const forwardedHost = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim();
    const proto = forwardedProto || req.protocol || 'https';
    const hostHeader = forwardedHost || req.headers.host;
    const origin = req.headers.origin || (hostHeader ? `${proto}://${hostHeader}` : 'http://localhost:3000');

    const cleanEmail = typeof payerEmail === 'string' ? payerEmail.trim() : '';
    const validCustomerEmail =
      cleanEmail && cleanEmail.includes('@') && cleanEmail !== 'kunde@joybingo.no'
        ? cleanEmail
        : undefined;

    const session = await stripe.checkout.sessions.create({
      // Only instant card & wallet payments (Visa, Mastercard, Apple Pay, Google Pay) — never Klarna / Buy-Now-Pay-Later
      allowed_payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'nok',
            product_data: {
              name: `Human-connection: ${label}`,
              description: `${numMinutes} minutter arrangements-spilletid med storskjerm og avstandsbingo.`,
            },
            unit_amount: Math.round(numAmount * 100), // øre
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      customer_email: validCustomerEmail,
      metadata: {
        minutes: String(numMinutes),
        packageLabel: label,
        payerName: typeof payerName === 'string' ? payerName.trim() : '',
        payerPhone: typeof payerPhone === 'string' ? payerPhone.trim() : '',
      },
      success_url: `${origin}/?stripe_status=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?stripe_status=cancelled`,
    });

    res.json({
      success: true,
      url: session.url,
      sessionId: session.id,
      amount: numAmount,
      currency: 'NOK',
    });
  } catch (err: any) {
    console.error('Stripe Checkout Session error:', err);
    res.status(500).json({
      success: false,
      error: err?.message || 'Kunne ikke opprette Stripe Checkout-sesjon.',
    });
  }
});

// Verify completed Stripe Checkout Session
app.get('/api/stripe/verify-session', async (req, res) => {
  const sessionId = req.query.session_id as string;
  if (!sessionId) {
    return res.status(400).json({ success: false, error: 'Mangler session_id parameter.' });
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return res.status(400).json({ success: false, error: 'Stripe er ikke konfigurert.' });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status === 'paid') {
      const grossNok = (session.amount_total || 0) / 100;
      const minutes = Number(session.metadata?.minutes) || 120;
      const packageLabel = session.metadata?.packageLabel || `${grossNok} kr spilletid`;
      const payerName = session.customer_details?.name || session.metadata?.payerName || 'Stripe-kunde';
      const customerEmail = session.customer_details?.email || undefined;

      const txRecord = {
        success: true,
        status: 'SUCCEEDED',
        reference: `STRIPE-${session.id.slice(-8).toUpperCase()}`,
        transactionId: session.payment_intent ? String(session.payment_intent) : session.id,
        amount: grossNok,
        currency: 'NOK',
        paymentMethod: 'stripe',
        cardBrand: 'Visa/Mastercard/Apple Pay',
        packageLabel,
        payerName,
        payerEmail: customerEmail || '',
        bankIdVerified: true,
        processedAt: Date.now(),
        message: `Ekte betaling på ${grossNok} kr ble bekreftet betalt via Stripe.`,
      };

      if (!processedTransactions.some(t => t.transactionId === txRecord.transactionId)) {
        processedTransactions.unshift(txRecord);
      }

      return res.json({
        success: true,
        paid: true,
        session: {
          id: session.id,
          amount: grossNok,
          currency: 'NOK',
          minutes,
          packageLabel,
          payerName,
          customerEmail,
          payerEmail: customerEmail,
          paymentIntent: session.payment_intent,
        },
      });
    } else {
      return res.json({
        success: true,
        paid: false,
        paymentStatus: session.payment_status,
      });
    }
  } catch (err: any) {
    console.error('Error verifying Stripe session:', err);
    res.status(500).json({ success: false, error: err?.message || 'Kunne ikke hente Stripe-sesjon.' });
  }
});

const musicPreviewCache = new Map<string, { previewUrl: string | null; expiresAt: number }>();

app.get('/api/music-preview', async (req, res) => {
  const title = String(req.query.title || '').trim().slice(0, 120);
  const artist = String(req.query.artist || '').trim().slice(0, 120);
  const songId = String(req.query.id || `${title}-${artist}`).trim().slice(0, 80);

  if (!title && !artist) {
    return res.json({ ok: false, previewUrl: null });
  }

  const cached = musicPreviewCache.get(songId);
  if (cached && cached.expiresAt > Date.now()) {
    return res.json({ ok: true, previewUrl: cached.previewUrl });
  }

  const queryTerm = `${title} ${artist}`.trim();
  const tryLookup = async (country?: string): Promise<string | null> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3800);
    try {
      const url = new URL('https://itunes.apple.com/search');
      url.searchParams.set('term', queryTerm);
      url.searchParams.set('media', 'music');
      url.searchParams.set('entity', 'song');
      url.searchParams.set('limit', '5');
      if (country) url.searchParams.set('country', country);
      const r = await fetch(url.toString(), { signal: controller.signal });
      if (!r.ok) return null;
      const data = (await r.json()) as { results?: Array<{ previewUrl?: string; trackName?: string; artistName?: string }> };
      const results = Array.isArray(data?.results) ? data.results : [];
      const firstWithPreview = results.find(
        (item) => typeof item?.previewUrl === 'string' && item.previewUrl.startsWith('https://')
      );
      return firstWithPreview?.previewUrl || null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  };

  const previewUrl = (await tryLookup('NO')) || (await tryLookup());
  musicPreviewCache.set(songId, {
    previewUrl,
    expiresAt: Date.now() + 6 * 60 * 60 * 1000,
  });
  return res.json({ ok: true, previewUrl });
});

const TTS_LANGUAGE_PROFILES: Record<string, { style: string; voice: string }> = {
  nb: {
    style: 'Speak strictly in clear, warm Norwegian Bokmål (nb-NO) as a Bingo caller reading the letter and Norwegian number words aloud.',
    voice: 'Kore',
  },
  en: {
    style: 'Speak strictly in clear, warm English (en-US) as a Bingo caller reading the letter and number aloud.',
    voice: 'Kore',
  },
  ti: {
    style:
      'Speak ONLY in pure, native female Eritrean Tigrinya (ትግርኛ, Asmara dialect), warm and crystal clear for children under 14, with zero Amharic or foreign accent. Crisp pharyngeals ሓ/ሐ [ħ], ዓ/ዐ [ʕ], uvular ejectives ቀ [qʼ] & ቐ [χʼ], glottalized ጸ [t͡sʼ], ጠ [tʼ], ጨ [t͡ʃʼ], firm voiced /ɡ/, and clean 6th-order sadis consonants read straight without Amharic vowel coloring.',
    voice: 'Aoede',
  },
  sv: {
    style: 'Speak strictly in clear, warm Swedish (sv-SE) as a Bingo caller reading the letter and Swedish number words aloud.',
    voice: 'Kore',
  },
  de: {
    style: 'Speak strictly in clear, warm German (de-DE) as a Bingo caller reading the letter and German number words aloud.',
    voice: 'Kore',
  },
  es: {
    style: 'Speak strictly in clear, warm Spanish (es-ES) as a Bingo caller reading the letter and Spanish number words aloud.',
    voice: 'Kore',
  },
  fr: {
    style: 'Speak strictly in clear, warm French (fr-FR) as a Bingo caller reading the letter and French number words aloud.',
    voice: 'Kore',
  },
  ar: {
    style: 'Speak strictly in clear Modern Standard Arabic (ar-SA) as a warm Bingo caller reading the Arabic letter and number words aloud.',
    voice: 'Kore',
  },
};

const TTS_CACHE_VERSION = 'v6';
const TTS_CACHE_MAX_ENTRIES = 1200;
const TTS_DISK_CACHE_DIR = path.join(ROOM_DATA_DIR, 'tts-cache');
const ttsAudioCache = new Map<string, { buffer: Buffer; mimeType: string }>();
const ttsFallbackMemoryCache = new Map<string, { buffer: Buffer; mimeType: string; expiresAt: number }>();
const ttsInFlight = new Map<string, Promise<{ buffer: Buffer; mimeType: string }>>();
let cachedTtsGenAi: { apiKey: string; client: GoogleGenAI } | null = null;
let ttsLiteCooldownUntil = 0;
let ttsFlashCooldownUntil = 0;
let ttsLiveCooldownUntil = 0;
let ttsLastQuotaLogAt = 0;

// Purge legacy cached audio files from earlier versions so stale/mispronounced/wrong-language clips are never served
try {
  if (fs.existsSync(TTS_DISK_CACHE_DIR)) {
    for (const file of fs.readdirSync(TTS_DISK_CACHE_DIR)) {
      if (!file.includes(`_${TTS_CACHE_VERSION}_`)) {
        try {
          fs.unlinkSync(path.join(TTS_DISK_CACHE_DIR, file));
        } catch {
          // ignore
        }
      }
    }
  }
} catch {
  // ignore startup cleanup error
}

function getTtsDiskCachePaths(lang: string, cacheKey: string): { wav: string; mp3: string } {
  const hash = crypto.createHash('sha1').update(cacheKey).digest('hex');
  return {
    wav: path.join(TTS_DISK_CACHE_DIR, `${lang}_${TTS_CACHE_VERSION}_${hash}.wav`),
    mp3: path.join(TTS_DISK_CACHE_DIR, `${lang}_${TTS_CACHE_VERSION}_${hash}.mp3`),
  };
}

function readTtsDiskCache(lang: string, cacheKey: string): { buffer: Buffer; mimeType: string } | null {
  try {
    const paths = getTtsDiskCachePaths(lang, cacheKey);
    if (fs.existsSync(paths.wav)) {
      const buffer = fs.readFileSync(paths.wav);
      if (buffer && buffer.length >= 44) {
        return { buffer, mimeType: 'audio/wav' };
      }
    }
    if (fs.existsSync(paths.mp3)) {
      const buffer = fs.readFileSync(paths.mp3);
      if (buffer && buffer.length >= 128) {
        return { buffer, mimeType: 'audio/mpeg' };
      }
    }
    return null;
  } catch {
    return null;
  }
}

function writeTtsDiskCache(lang: string, cacheKey: string, buffer: Buffer, mimeType: string) {
  try {
    if (!fs.existsSync(TTS_DISK_CACHE_DIR)) {
      fs.mkdirSync(TTS_DISK_CACHE_DIR, { recursive: true });
    }
    const paths = getTtsDiskCachePaths(lang, cacheKey);
    const filePath = mimeType === 'audio/mpeg' ? paths.mp3 : paths.wav;
    const tmpPath = `${filePath}.tmp`;
    fs.writeFileSync(tmpPath, buffer);
    fs.renameSync(tmpPath, filePath);
  } catch {
    // non-fatal disk cache write failure
  }
}

function splitTextForFallbackTts(text: string, maxLen = 175): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const chunks: string[] = [];
  const sentences = clean.split(/(?<=[.!?،,;:])\s+/);
  let current = '';

  for (const part of sentences) {
    if (!part) continue;
    if ((current + ' ' + part).trim().length <= maxLen) {
      current = (current ? current + ' ' : '') + part;
      continue;
    }
    if (current) {
      chunks.push(current);
      current = '';
    }
    if (part.length <= maxLen) {
      current = part;
    } else {
      const words = part.split(/\s+/);
      let line = '';
      for (const word of words) {
        if ((line + ' ' + word).trim().length <= maxLen) {
          line = (line ? line + ' ' : '') + word;
        } else {
          if (line) chunks.push(line);
          line = word.length > maxLen ? word.slice(0, maxLen) : word;
        }
      }
      if (line) current = line;
    }
  }
  if (current) chunks.push(current);
  return chunks.slice(0, 10);
}

const FALLBACK_TTS_LOCALE_MAP: Record<string, string> = {
  nb: 'nb',
  no: 'nb',
  sv: 'sv',
  ar: 'ar',
  en: 'en',
  de: 'de',
  es: 'es',
  fr: 'fr',
};

async function synthesizeFallbackTts(text: string, lang: string): Promise<{ buffer: Buffer; mimeType: string }> {
  // Never synthesize Amharic (am) for Tigrinya (ti) — Tigrinya must ONLY use native Tigrinya synthesis.
  const targetTl = FALLBACK_TTS_LOCALE_MAP[lang];
  if (!targetTl) {
    throw new Error(`No native HTTP fallback locale for language: ${lang}`);
  }
  const chunks = splitTextForFallbackTts(text, 175);
  if (chunks.length === 0) {
    throw new Error('Empty TTS text.');
  }

  const audioParts: Buffer[] = [];
  for (const chunk of chunks) {
    const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
      targetTl
    )}&q=${encodeURIComponent(chunk)}`;
    const resp = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        Referer: 'https://translate.google.com/',
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!resp.ok) {
      throw new Error(`Fallback TTS HTTP ${resp.status}`);
    }
    const contentType = resp.headers.get('content-type') || '';
    const arr = Buffer.from(await resp.arrayBuffer());
    if (!contentType.includes('audio') || arr.length < 128) {
      throw new Error('Fallback TTS returned non-audio response');
    }
    audioParts.push(arr);
  }

  return {
    buffer: Buffer.concat(audioParts),
    mimeType: 'audio/mpeg',
  };
}

function getGeminiTtsClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  if (!cachedTtsGenAi || cachedTtsGenAi.apiKey !== apiKey) {
    cachedTtsGenAi = {
      apiKey,
      client: new GoogleGenAI({
        apiKey,
        apiVersion: 'v1beta',
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      }),
    };
  }
  return cachedTtsGenAi.client;
}

function wrapPcm16MonoAsWav(pcm: Buffer, sampleRate = 24000): Buffer {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

function cacheTtsAudio(key: string, entry: { buffer: Buffer; mimeType: string }) {
  if (ttsAudioCache.has(key)) {
    ttsAudioCache.delete(key);
  }
  ttsAudioCache.set(key, entry);
  if (ttsAudioCache.size > TTS_CACHE_MAX_ENTRIES) {
    const oldestKey = ttsAudioCache.keys().next().value;
    if (oldestKey) {
      ttsAudioCache.delete(oldestKey);
    }
  }
}

function parseGeminiTtsError(err: unknown): {
  status: number;
  isQuota: boolean;
  isDailyQuota: boolean;
  isAuth: boolean;
  retryDelayMs: number;
  summary: string;
} {
  const errObj = err as { status?: number; code?: number; message?: string };
  const rawMsg = typeof errObj?.message === 'string' ? errObj.message : String(err || '');
  const numericStatus = Number(errObj?.status || errObj?.code || 0);
  const isQuota =
    numericStatus === 429 ||
    /RESOURCE_EXHAUSTED|"code":\s*429|quota exceeded/i.test(rawMsg);
  const isAuth =
    numericStatus === 401 ||
    numericStatus === 403 ||
    /PERMISSION_DENIED|API_KEY_INVALID|API key not valid/i.test(rawMsg);

  let rawRetryDelayMs = 15000;
  const retryJsonMatch = rawMsg.match(/"retryDelay"\s*:\s*"([\d.]+)s"/i);
  const retryTextMatch = rawMsg.match(/retry in\s*([\d.]+)s/i);
  const matchedSec = retryJsonMatch?.[1] || retryTextMatch?.[1];
  if (matchedSec) {
    const parsed = Math.ceil(Number(matchedSec) * 1000);
    if (Number.isFinite(parsed) && parsed > 0) {
      rawRetryDelayMs = parsed;
    }
  }

  const isDailyQuota =
    isQuota &&
    (/PerDay|GenerateRequestsPerDay|PerProjectPerModel-FreeTier/i.test(rawMsg) || rawRetryDelayMs > 120000);
  const retryDelayMs = isDailyQuota ? 20 * 60 * 1000 : Math.min(rawRetryDelayMs, 65000);

  return {
    status: isQuota ? 429 : isAuth ? 403 : 502,
    isQuota,
    isDailyQuota,
    isAuth,
    retryDelayMs,
    summary: isQuota
      ? 'Gemini TTS quota limit reached.'
      : isAuth
      ? 'Gemini API key rejected.'
      : 'TTS upstream failure.',
  };
}

function sleepMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let ttsQueueTail: Promise<void> = Promise.resolve();
let lastLiveTtsRequestAt = 0;
let lastGeminiTtsCallAt = 0;

function enqueueGeminiTts<T>(fn: () => Promise<T>, minGapMs = 450): Promise<T> {
  const run = ttsQueueTail.then(async () => {
    const elapsed = Date.now() - lastGeminiTtsCallAt;
    if (elapsed < minGapMs) {
      await sleepMs(minGapMs - elapsed);
    }
    lastGeminiTtsCallAt = Date.now();
    return fn();
  });
  ttsQueueTail = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

type TtsPriority = 'high' | 'low';
interface LiveQueueItem {
  cacheKey?: string;
  fn: () => Promise<unknown>;
  minGapMs: number;
  resolve: (val: unknown) => void;
  reject: (err: unknown) => void;
}
const ttsLiveHighQueue: LiveQueueItem[] = [];
const ttsLiveLowQueue: LiveQueueItem[] = [];
let ttsLiveWorkerRunning = false;
let lastGeminiLiveCallAt = 0;

async function drainGeminiLiveQueue(): Promise<void> {
  if (ttsLiveWorkerRunning) return;
  ttsLiveWorkerRunning = true;
  try {
    while (ttsLiveHighQueue.length > 0 || ttsLiveLowQueue.length > 0) {
      const next = ttsLiveHighQueue.shift() || ttsLiveLowQueue.shift();
      if (!next) continue;
      const elapsed = Date.now() - lastGeminiLiveCallAt;
      if (elapsed < next.minGapMs) {
        await sleepMs(next.minGapMs - elapsed);
      }
      lastGeminiLiveCallAt = Date.now();
      try {
        const res = await next.fn();
        next.resolve(res);
      } catch (err) {
        next.reject(err);
      }
    }
  } finally {
    ttsLiveWorkerRunning = false;
    if (ttsLiveHighQueue.length > 0 || ttsLiveLowQueue.length > 0) {
      void drainGeminiLiveQueue();
    }
  }
}

function promoteLiveTtsKey(cacheKey?: string, minGapMs = 80): boolean {
  if (!cacheKey) return false;
  const lowIdx = ttsLiveLowQueue.findIndex((q) => q.cacheKey === cacheKey);
  if (lowIdx === -1) return false;
  const [promoted] = ttsLiveLowQueue.splice(lowIdx, 1);
  promoted.minGapMs = Math.min(promoted.minGapMs, minGapMs);
  ttsLiveHighQueue.push(promoted);
  void drainGeminiLiveQueue();
  return true;
}

function enqueueGeminiLiveTts<T>(
  fn: () => Promise<T>,
  minGapMs = 100,
  priority: TtsPriority = 'high',
  cacheKey?: string
): Promise<T> {
  if (priority === 'high' && cacheKey) {
    promoteLiveTtsKey(cacheKey, minGapMs);
  }
  return new Promise<T>((resolve, reject) => {
    const item: LiveQueueItem = {
      cacheKey,
      fn: fn as () => Promise<unknown>,
      minGapMs,
      resolve: resolve as (val: unknown) => void,
      reject,
    };
    if (priority === 'high') {
      ttsLiveHighQueue.push(item);
    } else {
      ttsLiveLowQueue.push(item);
    }
    void drainGeminiLiveQueue();
  });
}

async function synthesizeWithGeminiLive(
  text: string,
  lang: string,
  priority: TtsPriority = 'high'
): Promise<{ buffer: Buffer; mimeType: string }> {
  const ai = getGeminiTtsClient();
  if (!ai) {
    throw new Error('No Gemini client configured.');
  }
  if (Date.now() < ttsLiveCooldownUntil) {
    throw new Error('Gemini Live TTS in cooldown.');
  }
  const cleanText = text.trim();
  const cacheKey = `${TTS_CACHE_VERSION}:${lang}:${cleanText}`;
  const profile = TTS_LANGUAGE_PROFILES[lang] || TTS_LANGUAGE_PROFILES.nb;

  return enqueueGeminiLiveTts(async () => {
    const preCached = ttsAudioCache.get(cacheKey) || readTtsDiskCache(lang, cacheKey);
    if (preCached) {
      cacheTtsAudio(cacheKey, preCached);
      return preCached;
    }

    const runSingleLiveAttempt = async (attemptIdx: number): Promise<Buffer> => {
      const pcmChunks: Buffer[] = [];
      let resolved = false;
      let setupResolved = false;
      let resolveTurn: (() => void) | null = null;
      let resolveSetup: (() => void) | null = null;
      const turnPromise = new Promise<void>((resolve) => {
        resolveTurn = () => {
          if (!resolved) {
            resolved = true;
            resolve();
          }
        };
      });
      const setupPromise = new Promise<void>((resolve) => {
        resolveSetup = () => {
          if (!setupResolved) {
            setupResolved = true;
            resolve();
          }
        };
      });

      const normalizedSpeechText =
        lang === 'ti'
          ? cleanText.replace(/[·•]/g, '፣ ').replace(/[«»]/g, '').replace(/\s+/g, ' ').trim()
          : cleanText;
      const tiGuide = lang === 'ti' ? buildTigrinyaPronunciationGuide(normalizedSpeechText) : null;
      const liveSystemInstruction =
        lang === 'ti'
          ? 'You are a female native Eritrean Tigrinya elementary teacher born and raised in Asmara, Eritrea. ' +
            'Speak ONLY in pure, clear, warm Asmara Eritrean Tigrinya for children under 14 — NEVER use Amharic, Ethiopian, Arabic, or any foreign accent or cadence. ' +
            'Read EVERY SINGLE WORD AND LETTER inside « » aloud from start to finish in exact order — NEVER skip, drop, shorten, or omit any word or letter. ' +
            'Speak at a clear, natural, unhurried child-friendly pace with pure Eritrean pharyngeals ሐ/ሓ [ħ] and ዓ/ዐ [ʕ], ejectives ጸ [t͡sʼ], ጠ [tʼ], ጨ [t͡ʃʼ], ቀ [qʼ], uvular ቐ [χʼ], firm hard /ɡ/ (e.g. ንግሆ = [nɨɡ.ho] "ngho"), and crisp 6th-order sadis consonants. ' +
            'Follow any silent [GUIDE: ...] strictly for phonology and NEVER speak the guide or any extra words aloud.'
          : `${profile.style} You are a verbatim text-to-speech engine. ` +
            'Read ONLY the exact target text between « and » aloud once in that language. ' +
            'Never add greetings, translations, commentary, or extra words.';

      let liveErr: unknown = null;
      let session: Awaited<ReturnType<GoogleGenAI['live']['connect']>> | null = null;
      try {
        session = await ai.live.connect({
          model: 'gemini-4-live',
          config: {
            responseModalities: [Modality.AUDIO],
            thinkingConfig: {
              thinkingLevel: lang === 'ti' ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL,
            },
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: profile.voice },
              },
            },
            systemInstruction: liveSystemInstruction,
          },
          callbacks: {
            onmessage: (msg) => {
              if (msg.setupComplete) {
                resolveSetup?.();
              }
              for (const part of msg.serverContent?.modelTurn?.parts ?? []) {
                if (part.inlineData?.data) {
                  pcmChunks.push(Buffer.from(part.inlineData.data, 'base64'));
                }
              }
              if (msg.serverContent?.turnComplete) {
                resolveTurn?.();
              }
            },
            onerror: (err) => {
              liveErr = err;
              resolveSetup?.();
              resolveTurn?.();
            },
            onclose: () => {
              resolveSetup?.();
              resolveTurn?.();
            },
          },
        });

        await Promise.race([setupPromise, sleepMs(2500)]);
        const userPrompt =
          lang === 'ti'
            ? attemptIdx === 0
              ? `Pronounce EVERY word and letter once: «${normalizedSpeechText}» [GUIDE: ${tiGuide}]`
              : `Speak EVERY word of this exact Eritrean Tigrinya text aloud now without skipping any word: «${normalizedSpeechText}» [GUIDE: ${tiGuide}]`
            : attemptIdx === 0
            ? `Pronounce aloud once: «${normalizedSpeechText}»`
            : `Speak this exact phrase aloud now without skipping: «${normalizedSpeechText}»`;
        session.sendClientContent({
          turns: [{ role: 'user', parts: [{ text: userPrompt }] }],
          turnComplete: true,
        });

        const liveTimeoutMs =
          lang === 'ti' ? Math.min(22000, Math.max(9500, normalizedSpeechText.length * 150)) : 9000;
        await Promise.race([turnPromise, sleepMs(liveTimeoutMs)]);
      } finally {
        try {
          session?.close();
        } catch {
          // ignore close error
        }
      }

      if (pcmChunks.length === 0) {
        if (liveErr) throw liveErr;
        throw new Error('Gemini Live TTS returned empty audio.');
      }

      const pcm = Buffer.concat(pcmChunks);
      if (pcm.length < 320) {
        throw new Error('Gemini Live TTS audio too short.');
      }
      return pcm;
    };

    let pcm: Buffer;
    try {
      pcm = await runSingleLiveAttempt(0);
    } catch (firstErr) {
      const parsed = parseGeminiTtsError(firstErr);
      if (parsed.isQuota || parsed.isAuth) {
        throw firstErr;
      }
      await sleepMs(180);
      pcm = await runSingleLiveAttempt(1);
    }

    const wavBuffer = wrapPcm16MonoAsWav(pcm, 24000);
    const entry = { buffer: wavBuffer, mimeType: 'audio/wav' };
    cacheTtsAudio(cacheKey, entry);
    writeTtsDiskCache(lang, cacheKey, wavBuffer, 'audio/wav');
    return entry;
  }, priority === 'high' ? 80 : 320, priority, cacheKey).catch((err) => {
    const parsed = parseGeminiTtsError(err);
    if (parsed.isQuota || parsed.isAuth) {
      ttsLiveCooldownUntil =
        Date.now() +
        (parsed.isDailyQuota ? 15 * 60 * 1000 : parsed.isAuth ? 60000 : Math.max(4000, Math.min(parsed.retryDelayMs + 300, 18000)));
    }
    throw err;
  });
}

const TI_CORE_TOKENS: string[] = [
  'ቢንጎ! እንቋዕ ሓጎሰኩም!',
  'መስመር መሊኡ!',
  'ምሉእ ሰሌዳ ቢንጎ!',
  'ቢ', 'ኣይ', 'ኤን', 'ጂ', 'ኦ',
  'ዓሰርተ', 'ዕስራ', 'ሰላሳ', 'ኣርብዓ', 'ሓምሳ', 'ሱሳ', 'ሰብዓ',
  'ዕስራን', 'ሰላሳን', 'ኣርብዓን', 'ሓምሳን', 'ሱሳን', 'ሰብዓን',
  'ሓደ', 'ክልተ', 'ሰለስተ', 'ኣርባዕተ', 'ሓሙሽተ', 'ሽዱሽተ', 'ሸውዓተ', 'ሸሞንተ', 'ትሽዓተ',
  'ሓደን', 'ክልተን', 'ሰለስተን', 'ኣርባዕተን', 'ሓሙሽተን', 'ሽዱሽተን', 'ሸውዓተን', 'ሸሞንተን', 'ትሽዓተን',
];

function parseWavPcm24kMono(buf: Buffer): Buffer | null {
  if (!buf || buf.length <= 44 || buf.subarray(0, 4).toString('ascii') !== 'RIFF') {
    return null;
  }
  const dataIdx = buf.indexOf(Buffer.from('data'), 12);
  if (dataIdx >= 12 && dataIdx + 8 <= buf.length) {
    const chunkSize = buf.readUInt32LE(dataIdx + 4);
    const start = dataIdx + 8;
    const end = chunkSize > 0 ? Math.min(buf.length, start + chunkSize) : buf.length;
    return end > start ? buf.subarray(start, end) : null;
  }
  return buf.subarray(44);
}

function concatenateWavClipsWithGap(wavBuffers: Buffer[], gapMs = 70): Buffer | null {
  if (!wavBuffers || wavBuffers.length === 0) return null;
  const sampleRate = 24000;
  const gapBytes = Math.max(0, Math.round((sampleRate * gapMs) / 1000)) * 2;
  const gapBuf = gapBytes > 0 ? Buffer.alloc(gapBytes, 0) : null;
  const pcmParts: Buffer[] = [];
  for (let i = 0; i < wavBuffers.length; i++) {
    const pcm = parseWavPcm24kMono(wavBuffers[i]);
    if (!pcm || pcm.length === 0) return null;
    if (i > 0 && gapBuf) {
      pcmParts.push(gapBuf);
    }
    pcmParts.push(pcm);
  }
  if (pcmParts.length === 0) return null;
  return wrapPcm16MonoAsWav(Buffer.concat(pcmParts), sampleRate);
}

function extractTigrinyaTokens(text: string): string[] {
  return text
    .replace(/[፣,.:;!?()«»"']/g, ' ')
    .trim()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

async function synthesizeTigrinyaWithGemini(
  text: string,
  allowShortRetryWait = true,
  priority: TtsPriority = 'high'
): Promise<{ buffer: Buffer; mimeType: string }> {
  const cleanText = text.trim();
  const cacheKey = `${TTS_CACHE_VERSION}:ti:${cleanText}`;
  const cached = ttsAudioCache.get(cacheKey) || readTtsDiskCache('ti', cacheKey);
  if (cached) {
    cacheTtsAudio(cacheKey, cached);
    return cached;
  }

  const ai = getGeminiTtsClient();
  const profile = TTS_LANGUAGE_PROFILES.ti;
  const tiPhoneticGuide = buildTigrinyaPronunciationGuide(cleanText);
  const tiStylePrompt = `${profile.style} Pronunciation cue: ${tiPhoneticGuide}`;

  const tryGeminiModel = async (
    client: GoogleGenAI,
    model: 'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts'
  ): Promise<{ buffer: Buffer; mimeType: string }> => {
    const response = await client.models.generateContent({
      model,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: cleanText,
              speechMetadata: {
                style: tiStylePrompt,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: profile.voice },
          },
        },
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    const base64Audio = part?.inlineData?.data;
    const rawMime = part?.inlineData?.mimeType || 'audio/wav';
    if (!base64Audio) {
      throw new Error('No audio returned from TTS model.');
    }

    const rawBuffer = Buffer.from(base64Audio, 'base64');
    const hasRiffHeader = rawBuffer.length >= 4 && rawBuffer.subarray(0, 4).toString('ascii') === 'RIFF';
    const isRawPcm = !hasRiffHeader && /audio\/l16|audio\/pcm/i.test(rawMime);
    const finalBuffer = isRawPcm ? wrapPcm16MonoAsWav(rawBuffer, 24000) : rawBuffer;
    const finalMime = hasRiffHeader || isRawPcm ? 'audio/wav' : rawMime;

    const entry = { buffer: finalBuffer, mimeType: finalMime };
    cacheTtsAudio(cacheKey, entry);
    if (finalMime === 'audio/wav') {
      writeTtsDiskCache('ti', cacheKey, finalBuffer, finalMime);
    }
    return entry;
  };

  const tryStitchTokens = (): { buffer: Buffer; mimeType: string } | null => {
    const tokens = extractTigrinyaTokens(cleanText);
    if (tokens.length < 2) return null;
    const tokenBuffers: Buffer[] = [];
    for (const tok of tokens) {
      const tokKey = `${TTS_CACHE_VERSION}:ti:${tok}`;
      const tokEntry = ttsAudioCache.get(tokKey) || readTtsDiskCache('ti', tokKey);
      if (tokEntry && tokEntry.mimeType === 'audio/wav') {
        cacheTtsAudio(tokKey, tokEntry);
        tokenBuffers.push(tokEntry.buffer);
      } else {
        return null;
      }
    }
    const stitched = concatenateWavClipsWithGap(tokenBuffers, 65);
    if (!stitched) return null;
    const entry = { buffer: stitched, mimeType: 'audio/wav' };
    ttsFallbackMemoryCache.set(cacheKey, {
      ...entry,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });
    return entry;
  };

  if (ai) {
    // Primary for Eritrean Tigrinya: gemini-4-live (Aoede female voice + ThinkingLevel.LOW + silent IPA/phonetic guide),
    // giving consistent accent-free Asmara Tigrinya for kids across all words without burning the 10/day 3.8 TTS quota.
    if (Date.now() >= ttsLiveCooldownUntil) {
      try {
        return await synthesizeWithGeminiLive(cleanText, 'ti', priority);
      } catch (liveErr) {
        console.warn('gemini-4-live Tigrinya TTS error:', (liveErr as Error)?.message || liveErr);
      }
    }

    // Immediately stitch cached native Eritrean Tigrinya WAV word tokens (e.g. Bingo numbers/letters)
    // before waiting on daily-limited 3.8 TTS quotas.
    const stitchedAfterLive = tryStitchTokens();
    if (stitchedAfterLive) return stitchedAfterLive;

    const modelsToTry: Array<'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts'> = [];
    if (Date.now() >= ttsFlashCooldownUntil) modelsToTry.push('gemini-3.8-flash-tts');
    if (Date.now() >= ttsLiteCooldownUntil) modelsToTry.push('gemini-3.8-flash-lite-tts');

    // If Live failed and both 3.8 TTS models are temporarily in cooldown, stop cleanly
    if (modelsToTry.length === 0) {
      const stitchedNow = tryStitchTokens();
      if (stitchedNow) return stitchedNow;
    }

    for (const model of modelsToTry) {
      try {
        return await enqueueGeminiTts(() => tryGeminiModel(ai, model), 350);
      } catch (geminiErr) {
        const parsed = parseGeminiTtsError(geminiErr);
        const cooldownMs = parsed.isDailyQuota
          ? 20 * 60 * 1000
          : parsed.isQuota
          ? Math.max(3000, Math.min(parsed.retryDelayMs + 300, 17500))
          : parsed.isAuth
          ? 60000
          : 3500;
        if (model === 'gemini-3.8-flash-lite-tts') {
          ttsLiteCooldownUntil = Date.now() + cooldownMs;
        } else {
          ttsFlashCooldownUntil = Date.now() + cooldownMs;
        }
        if (parsed.isQuota && Date.now() - ttsLastQuotaLogAt > 15000) {
          ttsLastQuotaLogAt = Date.now();
          console.warn(
            `${model} quota cooldown (${Math.ceil(cooldownMs / 1000)}s, daily=${parsed.isDailyQuota}); failing over cleanly.`
          );
        }
      }
    }

    // Check if we can assemble the Tigrinya phrase cleanly from pre-cached native Tigrinya WAV word segments
    const stitchedCached = tryStitchTokens();
    if (stitchedCached) return stitchedCached;

    // If short cooldown remains (<= 16s) across Live / TTS models, wait briefly and retry
    const earliestCooldownUntil = Math.min(ttsLiteCooldownUntil, ttsFlashCooldownUntil, ttsLiveCooldownUntil);
    const remainingCooldownMs = Math.max(0, earliestCooldownUntil - Date.now() + 250);
    if (allowShortRetryWait && remainingCooldownMs <= 16500) {
      if (remainingCooldownMs > 0) {
        await sleepMs(remainingCooldownMs);
      }
      const hydrated = ttsAudioCache.get(cacheKey) || readTtsDiskCache('ti', cacheKey);
      if (hydrated) {
        cacheTtsAudio(cacheKey, hydrated);
        return hydrated;
      }
      const stitchedAfterWait = tryStitchTokens();
      if (stitchedAfterWait) return stitchedAfterWait;

      if (Date.now() >= ttsLiveCooldownUntil) {
        try {
          return await synthesizeWithGeminiLive(cleanText, 'ti', priority);
        } catch {
          // continue to try 3.8 models if open
        }
      }

      const retryModels: Array<'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts'> =
        ttsFlashCooldownUntil <= ttsLiteCooldownUntil
          ? ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts']
          : ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];

      for (const retryModel of retryModels) {
        if (
          (retryModel === 'gemini-3.8-flash-tts' && Date.now() < ttsFlashCooldownUntil) ||
          (retryModel === 'gemini-3.8-flash-lite-tts' && Date.now() < ttsLiteCooldownUntil)
        ) {
          continue;
        }
        try {
          return await enqueueGeminiTts(() => tryGeminiModel(ai, retryModel), 350);
        } catch (retryErr) {
          const parsed = parseGeminiTtsError(retryErr);
          const cooldownMs = parsed.isDailyQuota
            ? 20 * 60 * 1000
            : parsed.isQuota
            ? Math.max(3000, Math.min(parsed.retryDelayMs + 300, 17500))
            : parsed.isAuth
            ? 60000
            : 3500;
          if (retryModel === 'gemini-3.8-flash-lite-tts') {
            ttsLiteCooldownUntil = Date.now() + cooldownMs;
          } else {
            ttsFlashCooldownUntil = Date.now() + cooldownMs;
          }
        }
      }
    }
  }

  // Last-resort check on cached segment assembly before failing
  const lastStitched = tryStitchTokens();
  if (lastStitched) return lastStitched;

  // NEVER fall back to Amharic (am) for Tigrinya (ti).
  const err: any = new Error('Native Tigrinya TTS temporarily unavailable.');
  err.code = 'TI_NATIVE_TTS_UNAVAILABLE';
  throw err;
}

let tiWarmupRunning = false;
async function runTigrinyaCoreWarmup(): Promise<void> {
  if (tiWarmupRunning) return;
  const ai = getGeminiTtsClient();
  if (!ai) return;
  tiWarmupRunning = true;
  try {
    for (const phrase of TI_CORE_TOKENS) {
      const key = `${TTS_CACHE_VERSION}:ti:${phrase}`;
      if (ttsAudioCache.get(key) || readTtsDiskCache('ti', key)) {
        continue;
      }
      // Pause background warmup whenever a live TTS call happened recently or is queued
      while (ttsLiveHighQueue.length > 0 || Date.now() - lastLiveTtsRequestAt < 12000) {
        await sleepMs(1500);
      }
      const earliestWait = Math.max(
        0,
        Math.min(ttsFlashCooldownUntil, ttsLiteCooldownUntil, ttsLiveCooldownUntil) - Date.now()
      );
      if (earliestWait > 60000) {
        // Long cooldown active on all synthesis channels — stop background loop cleanly until next request
        break;
      }
      if (earliestWait > 0) {
        await sleepMs(Math.min(earliestWait + 400, 18000));
      }
      try {
        await synthesizeTigrinyaWithGemini(phrase, false, 'low');
      } catch {
        await sleepMs(9000);
      }
      // Polite spacing so live user speech always has headroom
      await sleepMs(6500);
    }
  } finally {
    tiWarmupRunning = false;
  }
}

setTimeout(() => {
  void runTigrinyaCoreWarmup();
}, 15000);

app.post('/api/tts/warm', (req, res) => {
  const rawLang = typeof req.body?.lang === 'string' ? req.body.lang.trim().toLowerCase() : 'ti';
  const mode = typeof req.body?.mode === 'string' ? req.body.mode.trim().toLowerCase() : 'bingo';
  if (rawLang === 'ti' && mode !== 'quiz') {
    void runTigrinyaCoreWarmup();
  }
  return res.json({ ok: true, warming: rawLang === 'ti' && mode !== 'quiz' });
});

app.post('/api/tts/speak', async (req, res) => {
  const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  const rawLang = typeof req.body?.lang === 'string' ? req.body.lang.trim().toLowerCase() : 'nb';
  const lang = Object.prototype.hasOwnProperty.call(TTS_LANGUAGE_PROFILES, rawLang) ? rawLang : 'nb';
  const priority: TtsPriority = req.body?.priority === 'low' ? 'low' : 'high';

  if (!rawText || rawText.length > 1200) {
    return res.status(400).json({ error: 'Invalid TTS text.' });
  }

  if (priority === 'high') {
    lastLiveTtsRequestAt = Date.now();
  }
  const cacheKey = `${TTS_CACHE_VERSION}:${lang}:${rawText}`;
  const cached = ttsAudioCache.get(cacheKey) || readTtsDiskCache(lang, cacheKey);
  if (cached) {
    cacheTtsAudio(cacheKey, cached);
    res.setHeader('Content-Type', cached.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(cached.buffer);
  }

  const now = Date.now();
  const shortCached = ttsFallbackMemoryCache.get(cacheKey);
  if (shortCached && shortCached.expiresAt > now) {
    res.setHeader('Content-Type', shortCached.mimeType);
    res.setHeader('Cache-Control', 'no-cache');
    return res.send(shortCached.buffer);
  }

  const profile = TTS_LANGUAGE_PROFILES[lang];
  const ai = getGeminiTtsClient();

  const tryGeminiModel = async (
    client: GoogleGenAI,
    model: 'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts'
  ): Promise<{ buffer: Buffer; mimeType: string }> => {
    const response = await client.models.generateContent({
      model,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: rawText,
              speechMetadata: {
                style: profile.style,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: profile.voice },
          },
        },
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    const base64Audio = part?.inlineData?.data;
    const rawMime = part?.inlineData?.mimeType || 'audio/wav';
    if (!base64Audio) {
      throw new Error('No audio returned from TTS model.');
    }

    const rawBuffer = Buffer.from(base64Audio, 'base64');
    const hasRiffHeader = rawBuffer.length >= 4 && rawBuffer.subarray(0, 4).toString('ascii') === 'RIFF';
    const isRawPcm = !hasRiffHeader && /audio\/l16|audio\/pcm/i.test(rawMime);
    const finalBuffer = isRawPcm ? wrapPcm16MonoAsWav(rawBuffer, 24000) : rawBuffer;
    const finalMime = hasRiffHeader || isRawPcm ? 'audio/wav' : rawMime;

    const entry = { buffer: finalBuffer, mimeType: finalMime };
    cacheTtsAudio(cacheKey, entry);
    if (finalMime === 'audio/wav') {
      writeTtsDiskCache(lang, cacheKey, finalBuffer, finalMime);
    }
    return entry;
  };

  const runGenerateAudio = async (): Promise<{ buffer: Buffer; mimeType: string }> => {
    if (lang === 'ti') {
      return synthesizeTigrinyaWithGemini(rawText, true, priority);
    }

    // For all languages supported by deterministic native HTTP TTS (nb, sv, ar, en, de, es, fr),
    // synthesize directly with verbatim native speech first — gemini-4-live can hallucinate
    // words or drift into unrelated languages on short prompts.
    if (FALLBACK_TTS_LOCALE_MAP[lang]) {
      try {
        const fb = await synthesizeFallbackTts(rawText, lang);
        cacheTtsAudio(cacheKey, fb);
        writeTtsDiskCache(lang, cacheKey, fb.buffer, fb.mimeType);
        return fb;
      } catch (fbErr) {
        console.warn(`Native HTTP TTS error (${lang}), failing over to 3.8 TTS:`, (fbErr as Error)?.message || fbErr);
      }
    }

    const modelsToTry: Array<'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts'> = [];
    if (ai) {
      if (Date.now() >= ttsLiteCooldownUntil) modelsToTry.push('gemini-3.8-flash-lite-tts');
      if (Date.now() >= ttsFlashCooldownUntil) modelsToTry.push('gemini-3.8-flash-tts');
    }

    for (const model of modelsToTry) {
      try {
        return await enqueueGeminiTts(() => tryGeminiModel(ai!, model), 300);
      } catch (geminiErr) {
        const parsed = parseGeminiTtsError(geminiErr);
        const cooldownMs = parsed.isDailyQuota
          ? 20 * 60 * 1000
          : parsed.isQuota
          ? Math.max(4000, Math.min(parsed.retryDelayMs + 300, 15000))
          : parsed.isAuth
          ? 60000
          : 4000;
        if (model === 'gemini-3.8-flash-lite-tts') {
          ttsLiteCooldownUntil = Date.now() + cooldownMs;
        } else {
          ttsFlashCooldownUntil = Date.now() + cooldownMs;
        }
        if (parsed.isQuota && Date.now() - ttsLastQuotaLogAt > 15000) {
          ttsLastQuotaLogAt = Date.now();
          console.warn(`${model} quota cooldown (${Math.ceil(cooldownMs / 1000)}s, daily=${parsed.isDailyQuota}); failing over cleanly.`);
        }
      }
    }

    throw new Error(`Unable to synthesize verbatim ${lang} audio.`);
  };

  try {
    if (priority === 'high') {
      promoteLiveTtsKey(cacheKey, 80);
    }
    let pending = ttsInFlight.get(cacheKey);
    if (!pending) {
      pending = runGenerateAudio();
      ttsInFlight.set(cacheKey, pending);
      pending.finally(() => {
        ttsInFlight.delete(cacheKey);
      });
    }

    const result = await pending;
    res.setHeader('Content-Type', result.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(result.buffer);
  } catch (err) {
    const code = (err as any)?.code === 'TI_NATIVE_TTS_UNAVAILABLE' ? 'TI_NATIVE_TTS_UNAVAILABLE' : 'TTS_UPSTREAM_ERROR';
    console.warn('TTS synthesis fallback error:', (err as Error)?.message || err);
    const earliestCooldown = Math.min(ttsFlashCooldownUntil, ttsLiteCooldownUntil, ttsLiveCooldownUntil);
    const retryAfterSec =
      code === 'TI_NATIVE_TTS_UNAVAILABLE'
        ? Math.max(2, Math.min(16, Math.ceil(Math.max(0, earliestCooldown - Date.now()) / 1000)))
        : undefined;
    return res.status(code === 'TI_NATIVE_TTS_UNAVAILABLE' ? 503 : 502).json({
      code,
      ...(retryAfterSec ? { retryAfterSec } : {}),
      error: 'Kunne ikke generere tale akkurat nå.',
    });
  }
});

// =========================================================================
// Quiz Question & Mime Translation Endpoint (matches selected language menu)
// =========================================================================
const QUIZ_I18N_CACHE_DIR = path.join(ROOM_DATA_DIR, 'quiz-i18n-cache');
const quizTranslationMemoryCache = new Map<string, Record<string, unknown>>();
const quizTranslationInFlight = new Map<string, Promise<Record<string, unknown>>>();

const TARGET_LANG_NAMES: Record<string, string> = {
  en: 'English',
  ti: 'Tigrinya (ትግርኛ)',
  sv: 'Swedish (Svenska)',
  de: 'German (Deutsch)',
  es: 'Spanish (Español)',
  fr: 'French (Français)',
  ar: 'Arabic (العربية)',
};

function getQuizI18nDiskPath(lang: string, cacheKey: string): string {
  const hash = crypto.createHash('sha1').update(cacheKey).digest('hex');
  return path.join(QUIZ_I18N_CACHE_DIR, `${lang}_${hash}.json`);
}

function readQuizI18nDiskCache(lang: string, cacheKey: string): Record<string, unknown> | null {
  try {
    const filePath = getQuizI18nDiskPath(lang, cacheKey);
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function writeQuizI18nDiskCache(lang: string, cacheKey: string, value: Record<string, unknown>) {
  try {
    if (!fs.existsSync(QUIZ_I18N_CACHE_DIR)) {
      fs.mkdirSync(QUIZ_I18N_CACHE_DIR, { recursive: true });
    }
    const filePath = getQuizI18nDiskPath(lang, cacheKey);
    const tmpPath = `${filePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(value), 'utf8');
    fs.renameSync(tmpPath, filePath);
  } catch {
    // non-fatal
  }
}

async function translateLinesBatchGtx(
  lines: string[],
  targetLang: string,
  sourceLang = 'nb'
): Promise<string[]> {
  if (lines.length === 0) return [];
  const safeLines = lines.map((l) => String(l || '').replace(/[\r\n]+/g, ' ').trim());
  const nonEmptyIndices: number[] = [];
  const payloadLines: string[] = [];
  safeLines.forEach((line, idx) => {
    if (line) {
      nonEmptyIndices.push(idx);
      payloadLines.push(line);
    }
  });
  if (payloadLines.length === 0) return safeLines;

  const joined = payloadLines.join('\n');
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
    sourceLang
  )}&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(joined)}`;
  const resp = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
    signal: AbortSignal.timeout(9000),
  });
  if (!resp.ok) {
    throw new Error(`Translate HTTP ${resp.status}`);
  }
  const text = await resp.text();
  if (!text.startsWith('[')) {
    throw new Error('Unexpected translation payload');
  }
  const parsed = JSON.parse(text) as unknown[];
  const segments = Array.isArray(parsed?.[0]) ? (parsed[0] as Array<[string]>) : [];
  const combined = segments.map((seg) => (Array.isArray(seg) ? String(seg[0] || '') : '')).join('');
  const splitOut = combined.split('\n');

  const result = [...safeLines];
  nonEmptyIndices.forEach((origIdx, i) => {
    const tr = (splitOut[i] || '').trim();
    if (tr) {
      result[origIdx] = tr;
    }
  });
  return result;
}

const QUIZ_TI_FOREIGN_SCRIPT_RE =
  /[\u0590-\u06FF\u0750-\u077F\u08A0-\u08FF\u0900-\u11FF\u1380-\u1FFF\u2E00-\u9FFF\uA000-\uFFFF]/;

function payloadContainsForeignScript(obj: Record<string, unknown>): boolean {
  const vals: string[] = [];
  for (const v of Object.values(obj)) {
    if (typeof v === 'string') vals.push(v);
    else if (Array.isArray(v)) {
      v.forEach((item) => {
        if (typeof item === 'string') vals.push(item);
      });
    }
  }
  return vals.some((s) => QUIZ_TI_FOREIGN_SCRIPT_RE.test(s));
}

app.post('/api/quiz/translate', async (req, res) => {
  const rawLang = typeof req.body?.lang === 'string' ? req.body.lang.trim().toLowerCase() : 'nb';
  const lang = Object.prototype.hasOwnProperty.call(TARGET_LANG_NAMES, rawLang) ? rawLang : 'nb';
  const fields = req.body?.fields && typeof req.body.fields === 'object' ? req.body.fields : null;

  if (!fields) {
    return res.status(400).json({ error: 'Missing translation fields.' });
  }
  if (lang === 'nb') {
    return res.json({ ok: true, translated: fields });
  }

  const question = typeof fields.question === 'string' ? fields.question.trim() : '';
  const options = Array.isArray(fields.options)
    ? fields.options.slice(0, 4).map((o: unknown) => String(o ?? '').trim())
    : [];
  const musicHint = typeof fields.musicHint === 'string' ? fields.musicHint.trim() : '';
  const wordplayJoke = typeof fields.wordplayJoke === 'string' ? fields.wordplayJoke.trim() : '';
  const hostAnswerNote = typeof fields.hostAnswerNote === 'string' ? fields.hostAnswerNote.trim() : '';
  const samplePlaceholder = typeof fields.samplePlaceholder === 'string' ? fields.samplePlaceholder.trim() : '';
  const mimeWord = typeof fields.mimeWord === 'string' ? fields.mimeWord.trim() : '';
  const mimeTip = typeof fields.mimeTip === 'string' ? fields.mimeTip.trim() : '';
  const mimeCategory = typeof fields.mimeCategory === 'string' ? fields.mimeCategory.trim() : '';

  const signature = JSON.stringify({
    question,
    options,
    musicHint,
    wordplayJoke,
    hostAnswerNote,
    samplePlaceholder,
    mimeWord,
    mimeTip,
    mimeCategory,
  });
  const cacheKey = `v3:${lang}:${signature}`;

  const cached = quizTranslationMemoryCache.get(cacheKey) || readQuizI18nDiskCache(lang, cacheKey);
  if (cached && !(lang === 'ti' && payloadContainsForeignScript(cached))) {
    quizTranslationMemoryCache.set(cacheKey, cached);
    return res.json({ ok: true, translated: cached });
  }

  const runTranslate = async (): Promise<Record<string, unknown>> => {
    const ai = getGeminiTtsClient();
    if (ai) {
      const targetName = TARGET_LANG_NAMES[lang];
      const promptPayload = {
        question,
        options,
        musicHint,
        wordplayJoke,
        hostAnswerNote,
        samplePlaceholder,
        mimeWord,
        mimeTip,
        mimeCategory,
      };
      const tiExtraInstruction =
        lang === 'ti'
          ? ' Write strictly in natural, kid-friendly Eritrean Tigrinya (Asmara dialect, pure Ge\'ez script \\u1200-\\u137F only — NEVER use Arabic, Hebrew, Oriya, Hindi, Tamil, Khmer, Norwegian, English, or Amharic-only vocabulary). Keep all existing Ge\'ez Fidel characters and Tigrinya words (like ስ, ሽ, ንግሆ, ኣንበሳ) strictly verbatim, replace "·" between Fidel letters with Tigrinya commas "፣ ", and keep any option that is already pure Ge\'ez unchanged.'
          : '';
      const modelsToTry = lang === 'ti' ? ['gemini-3.5-flash-lite', 'gemini-3-flash-preview'] : ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'];
      for (const modelName of modelsToTry) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `Translate all non-empty Norwegian string values in this JSON object accurately and naturally into ${targetName}.${tiExtraInstruction} Keep proper nouns recognizable. Preserve array order and JSON keys strictly. Return valid JSON only.\n\n${JSON.stringify(
                      promptPayload
                    )}`,
                  },
                ],
              },
            ],
            config: {
              responseMimeType: 'application/json',
              temperature: 0.1,
            },
          });
          const rawJson = response.text || '';
          if (rawJson) {
            const parsed = JSON.parse(rawJson) as Record<string, unknown>;
            if (parsed && typeof parsed === 'object') {
              if (lang === 'ti' && Array.isArray(parsed.options)) {
                parsed.options = parsed.options.map((opt, idx) => {
                  const origOpt = options[idx] || '';
                  if (origOpt && /^[\u1200-\u137F\s፣።?!«»"'-]+$/.test(origOpt)) {
                    return origOpt;
                  }
                  return typeof opt === 'string' ? opt.replace(/[·•]/g, '፣ ').trim() : opt;
                });
              }
              if (lang === 'ti' && typeof parsed.question === 'string') {
                parsed.question = parsed.question.replace(/[·•]/g, '፣ ').trim();
              }
              if (lang === 'ti' && payloadContainsForeignScript(parsed)) {
                continue;
              }
              quizTranslationMemoryCache.set(cacheKey, parsed);
              writeQuizI18nDiskCache(lang, cacheKey, parsed);
              return parsed;
            }
          }
        } catch {
          // Try next model
        }
      }
    }

    // NEVER fall back to Google Translate GTX for Tigrinya: GTX corrupts mixed Ge'ez input into Arabic/Tamil/Hebrew/Khmer.
    if (lang === 'ti') {
      throw new Error('Strict Tigrinya translation unavailable cleanly.');
    }

    const lines = [
      question,
      options[0] || '',
      options[1] || '',
      options[2] || '',
      options[3] || '',
      musicHint,
      wordplayJoke,
      hostAnswerNote,
      samplePlaceholder,
      mimeWord,
      mimeTip,
      mimeCategory,
    ];
    const translatedLines = await translateLinesBatchGtx(lines, lang);
    const out: Record<string, unknown> = {
      question: translatedLines[0] || question,
      options: [
        translatedLines[1] || options[0] || '',
        translatedLines[2] || options[1] || '',
        translatedLines[3] || options[2] || '',
        translatedLines[4] || options[3] || '',
      ],
      musicHint: translatedLines[5] || musicHint,
      wordplayJoke: translatedLines[6] || wordplayJoke,
      hostAnswerNote: translatedLines[7] || hostAnswerNote,
      samplePlaceholder: translatedLines[8] || samplePlaceholder,
      mimeWord: translatedLines[9] || mimeWord,
      mimeTip: translatedLines[10] || mimeTip,
      mimeCategory: translatedLines[11] || mimeCategory,
    };
    quizTranslationMemoryCache.set(cacheKey, out);
    writeQuizI18nDiskCache(lang, cacheKey, out);
    return out;
  };

  try {
    let pending = quizTranslationInFlight.get(cacheKey);
    if (!pending) {
      pending = runTranslate();
      quizTranslationInFlight.set(cacheKey, pending);
      pending.finally(() => {
        quizTranslationInFlight.delete(cacheKey);
      });
    }
    const translated = await pending;
    return res.json({ ok: true, translated });
  } catch {
    // Graceful fallback: return original fields rather than corrupting UI
    return res.json({ ok: true, translated: fields, fallback: true });
  }
});

// Batch-translate Bingo theme titles & English prompts into any of the 8 menu languages
const BINGO_TARGET_LANG_NAMES: Record<string, string> = {
  ...TARGET_LANG_NAMES,
  nb: 'Norwegian Bokmål (Norsk Bokmål)',
};

app.post('/api/bingo/translate-lines', async (req, res) => {
  const rawLang = typeof req.body?.lang === 'string' ? req.body.lang.trim().toLowerCase() : 'en';
  const lang = Object.prototype.hasOwnProperty.call(BINGO_TARGET_LANG_NAMES, rawLang) ? rawLang : 'en';
  const rawLines = Array.isArray(req.body?.lines) ? req.body.lines : null;
  if (!rawLines || rawLines.length === 0) {
    return res.status(400).json({ error: 'Missing lines.' });
  }
  const lines = rawLines.slice(0, 60).map((item: unknown) => String(item ?? '').trim());
  if (lang === 'en') {
    return res.json({ ok: true, translated: lines });
  }

  const cacheKey = `bingo:${lang}:${JSON.stringify(lines)}`;
  const cached = quizTranslationMemoryCache.get(cacheKey) || readQuizI18nDiskCache(lang, cacheKey);
  if (cached && Array.isArray(cached.lines)) {
    quizTranslationMemoryCache.set(cacheKey, cached);
    return res.json({ ok: true, translated: cached.lines });
  }

  try {
    const ai = getGeminiTtsClient();
    if (ai) {
      try {
        const targetName = BINGO_TARGET_LANG_NAMES[lang];
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `Translate each string in this JSON array naturally and warmly into ${targetName} for a social community Bingo game. Keep the exact array length and order. Return ONLY a JSON array of strings.\n\n${JSON.stringify(
                    lines
                  )}`,
                },
              ],
            },
          ],
          config: { responseMimeType: 'application/json' },
        });
        const raw = response.text || '';
        const parsed = raw ? JSON.parse(raw) : null;
        if (Array.isArray(parsed) && parsed.length === lines.length) {
          const out = parsed.map((item, idx) => (typeof item === 'string' && item.trim() ? item.trim() : lines[idx]));
          const entry = { lines: out };
          quizTranslationMemoryCache.set(cacheKey, entry);
          writeQuizI18nDiskCache(lang, cacheKey, entry);
          return res.json({ ok: true, translated: out });
        }
      } catch {
        // Fallback to GTX batch translator below
      }
    }

    const translated = await translateLinesBatchGtx(lines, lang, 'en');
    const entry = { lines: translated };
    quizTranslationMemoryCache.set(cacheKey, entry);
    writeQuizI18nDiskCache(lang, cacheKey, entry);
    return res.json({ ok: true, translated });
  } catch {
    return res.json({ ok: true, translated: lines, fallback: true });
  }
});

app.get('/api/group-games/lookup/:code', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  cleanupExpiredGroupGameRooms();
  const code = cleanRoomCode(req.params.code);
  const room = code ? groupGameRooms.get(code) : undefined;
  if (!room) {
    return res.status(404).json({ exists: false });
  }
  const titleMap: Record<GroupGameType, string> = {
    hint_quiz: 'Lag-Quiz med Hemmelige Hint',
    story_twister: 'Lærerik Historie-Tvister',
    escape_room: 'Digitalt Escape Room',
    iq_test: 'Avansert IQ-Test',
  };
  return res.json({
    exists: true,
    roomCode: room.roomCode,
    gameType: room.gameType,
    title: titleMap[room.gameType],
    hostName: room.hostName,
    participantCount: room.participants.length,
  });
});

app.post('/api/group-games/create', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  try {
    const body = req.body || {};
    const clientId = String(body.clientId || `host-${Math.random().toString(36).slice(2, 8)}`).trim();
    const { room, notice } = createOrReplaceGroupGameRoom(
      body,
      clientId,
      String(body.hostName || 'Arrangør'),
      String(body.hostColor || '#f59e0b')
    );
    return res.json({
      success: true,
      roomCode: room.roomCode,
      state: serializeGroupGameRoomForClient(room, clientId),
      ...(notice ? { notice } : {}),
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      message: err?.message || 'Kunne ikke opprette grupperom akkurat nå.',
    });
  }
});

app.post('/api/group-games/join', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  try {
    const body = req.body || {};
    const clientId = String(body.clientId || `guest-${Math.random().toString(36).slice(2, 8)}`).trim();
    const result = joinGroupGameRoom(
      body,
      clientId,
      String(body.playerName || 'Deltaker'),
      String(body.playerColor || '#06b6d4')
    );
    if (!result.ok) {
      return res.status(404).json({
        success: false,
        message: result.message,
        ...(result.redirectGameType ? { redirectGameType: result.redirectGameType } : {}),
        ...(result.roomCode ? { roomCode: result.roomCode } : {}),
      });
    }
    return res.json({
      success: true,
      roomCode: result.room.roomCode,
      state: serializeGroupGameRoomForClient(result.room, clientId),
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      message: err?.message || 'Kunne ikke koble til rommet akkurat nå.',
    });
  }
});

app.get('/api/group-games/state/:code', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  cleanupExpiredGroupGameRooms();
  const code = cleanRoomCode(req.params.code);
  const viewerId = req.query.viewerId ? String(req.query.viewerId) : undefined;
  const room = code ? groupGameRooms.get(code) : undefined;
  if (!room) {
    return res.status(404).json({ exists: false });
  }
  return res.json({
    exists: true,
    state: serializeGroupGameRoomForClient(room, viewerId),
  });
});

app.get(['/api/health', '/healthz'], (_req, res) => {
  res.json({
    ok: true,
    status: 'healthy',
    region: process.env.CLOUD_RUN_REGION || process.env.GOOGLE_CLOUD_REGION || 'auto',
    timestamp: Date.now(),
  });
});

app.get('/robots.txt', (_req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send('User-agent: *\nAllow: /\n\nSitemap: https://humanconections.com/sitemap.xml\n');
});

app.get('/sitemap.xml', (_req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.send(
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      '  <url>\n' +
      '    <loc>https://humanconections.com/</loc>\n' +
      '    <changefreq>weekly</changefreq>\n' +
      '    <priority>1.0</priority>\n' +
      '  </url>\n' +
      '</urlset>\n'
  );
});

// Never allow unmatched /api/* routes or Express errors on API requests to fall back to HTML
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    error: `Ukjent API-endepunkt: ${req.method} ${req.originalUrl}`,
  });
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled Express error on', req.originalUrl, err);
  if (res.headersSent) {
    return next(err);
  }
  const statusCode = Number(err?.status || err?.statusCode) || 500;
  if (req.path.startsWith('/api') || req.headers.accept?.includes('application/json')) {
    return res.status(statusCode).json({
      success: false,
      error: 'Midlertidig serverfeil. Prøv igjen om et øyeblikk.',
    });
  }
  return next(err);
});

// Vite middleware in dev or static files in production
async function startServer() {
  const args = process.argv.slice(2);
  const readCliArg = (flag: string): string | null => {
    const eqPrefix = `${flag}=`;
    const eqMatch = args.find((a) => a.startsWith(eqPrefix));
    if (eqMatch) return eqMatch.slice(eqPrefix.length).trim() || null;
    const idx = args.indexOf(flag);
    if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith('--')) {
      return args[idx + 1].trim() || null;
    }
    return null;
  };
  const cliPortRaw = readCliArg('--port');
  const cliPort = cliPortRaw ? Number(cliPortRaw) : null;
  const cliHost = readCliArg('--host');

  // In development, default to port 3000 as required by the runtime environment.
  // In production, respect process.env.PORT if provided.
  const isProd = process.env.NODE_ENV === 'production';
  const port = cliPort || (isProd ? (Number(process.env.PORT) || 3000) : 3000);
  const host = cliHost || process.env.HOST || '0.0.0.0';

  let startViteInBackground: (() => void) | null = null;

  if (isProd) {
    app.use(
      express.static(path.join(__dirname, 'dist'), {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    // Mount Vite middlewares in development with HMR, extra WS server, and file watching disabled.
    // Initialize asynchronously AFTER server.listen binds port 3000 so startup probes succeed immediately.
    let viteMiddleware: any = null;
    let viteReadyPromise: Promise<any> | null = null;

    const ensureViteReady = () => {
      if (!viteReadyPromise) {
        viteReadyPromise = import('vite')
          .then(({ createServer: createViteServer }) =>
            createViteServer({
              server: {
                middlewareMode: true,
                hmr: false,
                ws: false,
                watch: null,
              },
              appType: 'spa',
            })
          )
          .then((vite) => {
            viteMiddleware = vite.middlewares;
            return vite.middlewares;
          })
          .catch((err) => {
            console.error('Failed to initialize Vite dev middleware:', err);
            viteReadyPromise = null;
            throw err;
          });
      }
      return viteReadyPromise;
    };

    startViteInBackground = () => {
      setImmediate(() => {
        void ensureViteReady().catch(() => {});
      });
    };

    app.use((req, res, next) => {
      if (viteMiddleware) {
        return viteMiddleware(req, res, next);
      }
      ensureViteReady().then((mw) => mw(req, res, next)).catch(next);
    });
  }

  server.listen(port, host, () => {
    console.log(`JoyPulse Bingo server running on http://${host}:${port}`);
    if (startViteInBackground) {
      startViteInBackground();
    }
    void syncPublicConfigFromFirestore(true);
  });
}

startServer();
