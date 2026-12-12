/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { HintQuizCategory } from '../data/teamHintQuizData.ts';
import type { StoryFactCard } from '../data/storyTwisterData.ts';

export type GroupGameType = 'hint_quiz' | 'story_twister' | 'escape_room' | 'iq_test';

export type GroupTeamColor = 'red' | 'blue' | 'emerald' | 'amber';

export interface GroupGameTeamDef {
  id: string;
  name: string;
  color: GroupTeamColor;
}

export const DEFAULT_GROUP_TEAMS: GroupGameTeamDef[] = [
  { id: 'team-red', name: 'Rødt lag', color: 'red' },
  { id: 'team-blue', name: 'Blått lag', color: 'blue' },
  { id: 'team-emerald', name: 'Grønt lag', color: 'emerald' },
  { id: 'team-amber', name: 'Gult lag', color: 'amber' },
];

export interface GroupGameParticipant {
  id: string;
  name: string;
  color: string;
  teamId: string;
  roleIndex: 0 | 1 | 2 | 3;
  isHost: boolean;
  joinedAt: number;
}

export interface GroupGameChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderColor: string;
  teamId?: string;
  scope: 'all' | 'team';
  text: string;
  audioDataUrl?: string;
  audioDurationSec?: number;
  timestamp: number;
}

export interface HintQuizSubmittedAnswer {
  teamId: string;
  teamName: string;
  submittedBy: string;
  answerText: string;
  optionIndex: number | null;
  isCorrect: boolean;
  pointsAwarded: number;
  submittedAt: number;
}

export interface HintQuizRoomData {
  category: HintQuizCategory;
  phase: 'lobby' | 'playing' | 'reveal' | 'finished';
  roundNumber: number;
  totalRounds: number;
  roundDurationSec: number;
  roundStartedAt: number;
  currentQuestionId: string | null;
  teams: GroupGameTeamDef[];
  teamScores: Record<string, number>;
  teamAnswers: Record<string, HintQuizSubmittedAnswer>;
  usedQuestionIds: string[];
}

export interface StoryTwisterEntry {
  id: string;
  turnNumber: number;
  authorId: string;
  authorName: string;
  authorColor: string;
  text: string;
  imageDataUrl?: string;
  imageMode?: 'sketch' | 'photo';
  factCardUsed?: StoryFactCard | null;
  matchedKeywords: string[];
  createdAt: number;
}

export interface StoryTwisterRoomData {
  themeId: string;
  phase: 'lobby' | 'writing' | 'finished';
  turnDurationSec: number;
  turnStartedAt: number;
  turnIndex: number;
  maxTurns: number;
  activePlayerId: string | null;
  activePlayerName: string | null;
  activeFactCardId: string | null;
  entries: StoryTwisterEntry[];
}

export interface EscapeRoomAttemptFeedback {
  success: boolean;
  message: string;
  byName: string;
  timestamp: number;
}

export interface EscapeRoomData {
  scenarioId: string;
  phase: 'lobby' | 'playing' | 'escaped' | 'failed';
  durationSec: number;
  startedAt: number;
  finishedAt: number | null;
  currentStageIndex: number;
  controlStates: Record<string, string | boolean>;
  hintsUnlocked: Record<number, number>;
  solvedStages: number[];
  lastAttemptFeedback: EscapeRoomAttemptFeedback | null;
}

export interface IqTestParticipantSubmission {
  participantId: string;
  name: string;
  color: string;
  answeredCount: number;
  totalQuestions: number;
  rawCorrect: number;
  estimatedIq: number;
  percent: number;
  elapsedSeconds: number;
  finished: boolean;
  updatedAt: number;
}

export interface IqTestRoomData {
  lengthMode: 'full' | 'quick';
  isTimed: boolean;
  phase: 'lobby' | 'playing' | 'finished';
  startedAt: number;
  totalQuestions: number;
  durationSec: number;
  submissions: Record<string, IqTestParticipantSubmission>;
}

export interface GroupGameRoomState {
  roomCode: string;
  gameType: GroupGameType;
  hostId: string;
  hostName: string;
  participants: GroupGameParticipant[];
  mutedUserIds?: string[];
  chat: GroupGameChatMessage[];
  serverNow: number;
  hintQuiz?: HintQuizRoomData;
  storyTwister?: StoryTwisterRoomData;
  escapeRoom?: EscapeRoomData;
  iqTest?: IqTestRoomData;
}
