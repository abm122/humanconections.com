/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BingoMilestone } from '../types/bingo';
import { useTranslation } from '../services/i18n';
import {
  formatMilestoneLabel,
  getBingoUiTexts,
  localizeDefaultPlayerName,
} from '../services/bingoUiI18n';

interface BingoLastClaimSummary {
  playerName: string;
  milestone?: BingoMilestone;
  pattern?: string;
  isFullHouse?: boolean;
  timestamp?: number;
}

interface BingoProgressionStripProps {
  claimedMilestones: BingoMilestone[];
  milestoneWinners?: Partial<Record<BingoMilestone, string>>;
  milestoneClaimants?: Partial<Record<BingoMilestone, string[]>>;
  lastClaim?: BingoLastClaimSummary | null;
  compact?: boolean;
}

export const BingoProgressionStrip: React.FC<BingoProgressionStripProps> = ({
  claimedMilestones,
  milestoneWinners = {},
  milestoneClaimants = {},
  lastClaim = null,
  compact = false,
}) => {
  const { lang } = useTranslation();
  const ui = getBingoUiTexts(lang);

  const hasLine1 =
    claimedMilestones.includes('line1') ||
    Boolean(milestoneWinners.line1) ||
    (milestoneClaimants.line1?.length || 0) > 0;
  const hasLine3 =
    claimedMilestones.includes('line3') ||
    Boolean(milestoneWinners.line3) ||
    (milestoneClaimants.line3?.length || 0) > 0;
  const hasFull =
    claimedMilestones.includes('fullbrett') ||
    Boolean(milestoneWinners.fullbrett) ||
    (milestoneClaimants.fullbrett?.length || 0) > 0;

  const activeTier: BingoMilestone | null = hasFull
    ? null
    : hasLine3
    ? 'fullbrett'
    : hasLine1
    ? 'line3'
    : 'line1';

  const nextTier: BingoMilestone | null =
    activeTier === 'line1'
      ? 'line3'
      : activeTier === 'line3'
      ? 'fullbrett'
      : null;

  // Derive fallback latest claim from milestoneWinners if lastClaim wasn't hydrated yet
  const effectiveLastClaim: { name: string; tier: BingoMilestone } | null = (() => {
    if (lastClaim?.playerName) {
      const tier: BingoMilestone =
        lastClaim.milestone === 'fullbrett' || lastClaim.isFullHouse
          ? 'fullbrett'
          : lastClaim.milestone === 'line3'
          ? 'line3'
          : 'line1';
      return { name: lastClaim.playerName, tier };
    }
    if (hasFull) {
      const n = milestoneWinners.fullbrett || milestoneClaimants.fullbrett?.[0];
      if (n) return { name: n, tier: 'fullbrett' };
    }
    if (hasLine3) {
      const n = milestoneWinners.line3 || milestoneClaimants.line3?.[0];
      if (n) return { name: n, tier: 'line3' };
    }
    if (hasLine1) {
      const n = milestoneWinners.line1 || milestoneClaimants.line1?.[0];
      if (n) return { name: n, tier: 'line1' };
    }
    return null;
  })();

  const cardPad = compact ? 'px-2.5 py-2' : 'px-3 py-2.5';

  return (
    <div dir="auto" className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full">
      {/* 1. Active tier being played now */}
      <div
        className={`${cardPad} rounded-xl border flex flex-col gap-0.5 min-w-0 ${
          activeTier
            ? 'bg-emerald-950/60 border-emerald-400/70 text-emerald-50 shadow-md'
            : 'bg-amber-950/60 border-amber-400/60 text-amber-100'
        }`}
      >
        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1">
          <span>🎯</span>
          <span className="truncate">{ui.playingNowForLabel}</span>
        </span>
        <span className="font-heading font-black text-xs sm:text-sm text-white break-words">
          {activeTier ? formatMilestoneLabel(activeTier, lang) : ui.roundCompletedLabel}
        </span>
      </div>

      {/* 2. Latest BINGO called & winner */}
      <div
        className={`${cardPad} rounded-xl border flex flex-col gap-0.5 min-w-0 ${
          effectiveLastClaim
            ? 'bg-amber-500/20 border-amber-400/70 text-amber-50 shadow-md'
            : 'bg-black/45 border-white/15 text-slate-300'
        }`}
      >
        <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
          <span>📣</span>
          <span className="truncate">{ui.lastBingoCalledLabel}</span>
        </span>
        <span className="font-heading font-black text-xs sm:text-sm text-white break-words">
          {effectiveLastClaim
            ? `${localizeDefaultPlayerName(effectiveLastClaim.name, lang)} (${formatMilestoneLabel(
                effectiveLastClaim.tier,
                lang
              )})`
            : ui.noneYetLabel}
        </span>
      </div>

      {/* 3. Next tier up */}
      <div
        className={`${cardPad} rounded-xl border flex flex-col gap-0.5 min-w-0 bg-black/50 border-cyan-400/35 text-cyan-50`}
      >
        <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1">
          <span>➡️</span>
          <span className="truncate">{ui.nextMilestoneLabel}</span>
        </span>
        <span className="font-heading font-black text-xs sm:text-sm text-cyan-100 break-words">
          {nextTier ? formatMilestoneLabel(nextTier, lang) : ui.roundCompletedLabel}
        </span>
      </div>
    </div>
  );
};
