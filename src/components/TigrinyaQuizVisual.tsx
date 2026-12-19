/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import eritreaEmblemImg from '../assets/images/eritrea_emblem_1797395420150.jpg';
import asmaraCityImg from '../assets/images/asmara_city_1797395419980.jpg';
import massawaPortImg from '../assets/images/massawa_port_1797395419117.jpg';
import eritreanJebenaImg from '../assets/images/eritrean_jebena_1797395420105.jpg';
import eritreanCamelImg from '../assets/images/eritrean_camel_1797395419628.jpg';
import kerenHillsImg from '../assets/images/keren_hills_1797395420058.jpg';
import type { TigrinyaImageKey, TigrinyaVisualId } from '../data/quizQuestionsTigrinyaKids';
import { sounds } from '../audio/soundEngine';

const IMAGE_MAP: Record<TigrinyaImageKey, { src: string; alt: string }> = {
  eritrea_emblem: { src: eritreaEmblemImg, alt: 'Eritreas samfunnsvåpen med kamel og olivengrener' },
  asmara_city: { src: asmaraCityImg, alt: 'Asmara hovedstad i Eritrea' },
  massawa_port: { src: massawaPortImg, alt: 'Massawa kystby ved Rødehavet' },
  eritrean_jebena: { src: eritreanJebenaImg, alt: 'Tradisjonell eritreisk jebena kaffekanne' },
  eritrean_camel: { src: eritreanCamelImg, alt: 'Vennlig kamel i Eritrea' },
  keren_hills: { src: kerenHillsImg, alt: 'Grønne åser og baobab-trær i Keren' },
};

interface TigrinyaQuizVisualProps {
  imageKey?: TigrinyaImageKey;
  visualId?: TigrinyaVisualId;
  visualBadge?: string;
  visualFidel?: string[];
  audioPromptText?: string;
  audioPromptLang?: 'ti';
  revealAudioText?: string;
  revealAudioLang?: 'ti';
  isReveal?: boolean;
  compact?: boolean;
  allowAudioPlayback?: boolean;
  listenButtonLabel?: string;
  revealButtonLabel?: string;
}

const renderSvgIllustration = (visualId: TigrinyaVisualId, visualFidel?: string[], visualBadge?: string) => {
  switch (visualId) {
    case 'eritrea_flag':
      return (
        <svg viewBox="0 0 320 180" className="w-full max-w-[200px] sm:max-w-[260px] lg:max-w-[300px] h-auto rounded-xl shadow-lg border-2 border-white/30" aria-label="Eritreas flagg">
          <rect x="0" y="0" width="320" height="90" fill="#12ad2b" />
          <rect x="0" y="90" width="320" height="90" fill="#4189dd" />
          <polygon points="0,0 320,90 0,180" fill="#ea0437" />
          <circle cx="88" cy="90" r="34" fill="none" stroke="#ffc726" strokeWidth="4.5" strokeDasharray="8 3" />
          <line x1="88" y1="60" x2="88" y2="122" stroke="#ffc726" strokeWidth="4" strokeLinecap="round" />
          <path d="M88 106 Q72 95 70 82 M88 106 Q104 95 106 82 M88 90 Q74 82 74 70 M88 90 Q102 82 102 70" fill="none" stroke="#ffc726" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'fidel_compare':
    case 'fidel_row':
      return (
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5 lg:gap-3 py-1 sm:py-2 max-w-full">
          {(visualFidel || ['ስ', 'ሽ']).map((ch, idx) => (
            <div
              key={`${ch}-${idx}`}
              className="min-w-[42px] sm:min-w-[58px] lg:min-w-[68px] px-2.5 sm:px-3.5 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl bg-gradient-to-br from-amber-300 via-amber-200 to-yellow-100 text-slate-950 font-black text-2xl sm:text-3xl lg:text-4xl shadow-lg border-2 border-white flex items-center justify-center select-none"
            >
              {ch}
            </div>
          ))}
        </div>
      );

    case 'synonym_pair':
    case 'antonym_pair': {
      const isSyn = visualId === 'synonym_pair';
      const tokens = visualFidel && visualFidel.length >= 2 ? visualFidel : ['ዓቢ', isSyn ? '≈' : '↔', '?'];
      return (
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 py-1 sm:py-2 max-w-full">
          <div className="px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl bg-amber-300 text-slate-950 font-black text-xl sm:text-2xl lg:text-3xl shadow border-2 border-white">
            {tokens[0]}
          </div>
          <div
            className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl font-black text-lg sm:text-2xl border-2 ${
              isSyn
                ? 'bg-emerald-500/30 border-emerald-300 text-emerald-100'
                : 'bg-rose-500/30 border-rose-300 text-rose-100'
            }`}
          >
            {tokens[1] || (isSyn ? '≈' : '↔')}
          </div>
          <div className="px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl bg-white/15 text-amber-200 font-black text-xl sm:text-2xl lg:text-3xl border-2 border-dashed border-amber-300">
            {tokens[2] || '?'}
          </div>
        </div>
      );
    }

    case 'listen_speaker':
      return (
        <div className="flex flex-col items-center gap-1.5 sm:gap-2 py-1 sm:py-2">
          <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950 flex items-center justify-center text-2xl sm:text-4xl shadow-xl ring-4 ring-cyan-300/40">
            🔊
          </div>
          {visualBadge && (
            <div className="text-[11px] sm:text-xs font-bold text-cyan-200">{visualBadge}</div>
          )}
        </div>
      );

    case 'sun':
      return (
        <svg viewBox="0 0 180 140" className="w-28 h-22 sm:w-36 sm:h-28" aria-label="Sol">
          <rect width="180" height="140" rx="18" fill="#0ea5e9" opacity="0.25" />
          <g stroke="#fbbf24" strokeWidth="5" strokeLinecap="round">
            <line x1="90" y1="12" x2="90" y2="28" />
            <line x1="90" y1="112" x2="90" y2="128" />
            <line x1="32" y1="70" x2="48" y2="70" />
            <line x1="132" y1="70" x2="148" y2="70" />
            <line x1="49" y1="29" x2="60" y2="40" />
            <line x1="120" y1="100" x2="131" y2="111" />
            <line x1="131" y1="29" x2="120" y2="40" />
            <line x1="60" y1="100" x2="49" y2="111" />
          </g>
          <circle cx="90" cy="70" r="32" fill="#facc15" stroke="#fef08a" strokeWidth="4" />
          <circle cx="80" cy="64" r="3" fill="#78350f" />
          <circle cx="100" cy="64" r="3" fill="#78350f" />
          <path d="M78 76 Q90 86 102 76" fill="none" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'moon':
      return (
        <svg viewBox="0 0 180 140" className="w-28 h-22 sm:w-36 sm:h-28" aria-label="Måne">
          <rect width="180" height="140" rx="18" fill="#0f172a" />
          <circle cx="38" cy="34" r="2.5" fill="#fde68a" />
          <circle cx="142" cy="38" r="3" fill="#fde68a" />
          <circle cx="130" cy="105" r="2" fill="#fde68a" />
          <circle cx="46" cy="100" r="2" fill="#fde68a" />
          <path d="M104 30 A40 40 0 1 0 128 96 A30 30 0 1 1 104 30 Z" fill="#fef08a" stroke="#facc15" strokeWidth="2" />
        </svg>
      );

    case 'house':
      return (
        <svg viewBox="0 0 180 140" className="w-28 h-22 sm:w-36 sm:h-28" aria-label="Hus">
          <rect width="180" height="140" rx="18" fill="#0284c7" opacity="0.22" />
          <rect x="46" y="64" width="88" height="58" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeWidth="3" />
          <polygon points="34,68 90,22 146,68" fill="#e11d48" stroke="#fda4af" strokeWidth="3" />
          <rect x="78" y="84" width="24" height="38" rx="3" fill="#92400e" />
          <rect x="54" y="76" width="16" height="16" rx="2" fill="#38bdf8" />
          <rect x="110" y="76" width="16" height="16" rx="2" fill="#38bdf8" />
        </svg>
      );

    case 'book':
      return (
        <svg viewBox="0 0 180 140" className="w-28 h-22 sm:w-36 sm:h-28" aria-label="Bok">
          <rect width="180" height="140" rx="18" fill="#4f46e5" opacity="0.22" />
          <path d="M30 34 Q60 24 90 36 L90 112 Q60 100 30 110 Z" fill="#fef9c3" stroke="#f59e0b" strokeWidth="3" />
          <path d="M150 34 Q120 24 90 36 L90 112 Q120 100 150 110 Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="3" />
          <line x1="42" y1="52" x2="78" y2="52" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
          <line x1="42" y1="68" x2="78" y2="68" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
          <line x1="102" y1="52" x2="138" y2="52" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
          <line x1="102" y1="68" x2="138" y2="68" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'tree':
      return (
        <svg viewBox="0 0 180 140" className="w-28 h-22 sm:w-36 sm:h-28" aria-label="Tre">
          <rect width="180" height="140" rx="18" fill="#10b981" opacity="0.2" />
          <rect x="78" y="78" width="24" height="48" rx="4" fill="#92400e" />
          <circle cx="90" cy="52" r="32" fill="#16a34a" />
          <circle cx="64" cy="64" r="24" fill="#22c55e" />
          <circle cx="116" cy="64" r="24" fill="#22c55e" />
        </svg>
      );

    case 'water':
      return (
        <svg viewBox="0 0 180 140" className="w-28 h-22 sm:w-36 sm:h-28" aria-label="Vann">
          <rect width="180" height="140" rx="18" fill="#06b6d4" opacity="0.2" />
          <path d="M90 22 C118 58 128 84 128 96 A38 38 0 1 1 52 96 C52 84 62 58 90 22 Z" fill="#38bdf8" stroke="#bae6fd" strokeWidth="3" />
          <path d="M74 92 A16 16 0 0 0 90 110" fill="none" stroke="#e0f2fe" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'lion':
      return (
        <svg viewBox="0 0 180 140" className="w-28 h-22 sm:w-36 sm:h-28" aria-label="Løve">
          <rect width="180" height="140" rx="18" fill="#d97706" opacity="0.2" />
          <circle cx="90" cy="70" r="44" fill="#b45309" stroke="#f59e0b" strokeWidth="4" strokeDasharray="10 5" />
          <circle cx="90" cy="72" r="30" fill="#fbbf24" />
          <circle cx="78" cy="66" r="4" fill="#1e293b" />
          <circle cx="102" cy="66" r="4" fill="#1e293b" />
          <polygon points="84,76 96,76 90,83" fill="#78350f" />
          <path d="M80 88 Q90 94 100 88" fill="none" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'fish':
      return (
        <svg viewBox="0 0 180 140" className="w-28 h-22 sm:w-36 sm:h-28" aria-label="Fisk">
          <rect width="180" height="140" rx="18" fill="#0284c7" opacity="0.28" />
          <polygon points="124,70 156,44 156,96" fill="#fb923c" />
          <ellipse cx="84" cy="70" rx="46" ry="26" fill="#38bdf8" stroke="#bae6fd" strokeWidth="3" />
          <circle cx="56" cy="64" r="4.5" fill="#0f172a" />
          <path d="M78 52 Q92 70 78 88" fill="none" stroke="#bae6fd" strokeWidth="3" />
        </svg>
      );

    case 'krar':
      return (
        <svg viewBox="0 0 180 140" className="w-28 h-22 sm:w-36 sm:h-28" aria-label="Krar strengeinstrument">
          <rect width="180" height="140" rx="18" fill="#f59e0b" opacity="0.2" />
          <line x1="48" y1="26" x2="132" y2="26" stroke="#fde68a" strokeWidth="6" strokeLinecap="round" />
          <line x1="56" y1="26" x2="78" y2="92" stroke="#d97706" strokeWidth="5" strokeLinecap="round" />
          <line x1="124" y1="26" x2="102" y2="92" stroke="#d97706" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="90" cy="100" rx="34" ry="24" fill="#92400e" stroke="#fbbf24" strokeWidth="3" />
          <line x1="76" y1="26" x2="80" y2="98" stroke="#fef9c3" strokeWidth="1.5" />
          <line x1="85" y1="26" x2="86" y2="98" stroke="#fef9c3" strokeWidth="1.5" />
          <line x1="95" y1="26" x2="94" y2="98" stroke="#fef9c3" strokeWidth="1.5" />
          <line x1="104" y1="26" x2="100" y2="98" stroke="#fef9c3" strokeWidth="1.5" />
        </svg>
      );

    case 'injera':
      return (
        <svg viewBox="0 0 180 140" className="w-28 h-22 sm:w-36 sm:h-28" aria-label="Tayta / Injera">
          <rect width="180" height="140" rx="18" fill="#e11d48" opacity="0.18" />
          <circle cx="90" cy="70" r="52" fill="#e5d3b3" stroke="#d6b88c" strokeWidth="5" />
          <circle cx="90" cy="70" r="14" fill="#dc2626" />
          <circle cx="62" cy="60" r="11" fill="#eab308" />
          <circle cx="118" cy="62" r="11" fill="#16a34a" />
          <circle cx="74" cy="94" r="10" fill="#ea580c" />
          <circle cx="108" cy="92" r="10" fill="#ca8a04" />
        </svg>
      );

    case 'star':
      return (
        <svg viewBox="0 0 180 140" className="w-28 h-22 sm:w-36 sm:h-28" aria-label="Stjerne">
          <rect width="180" height="140" rx="18" fill="#312e81" opacity="0.4" />
          <polygon
            points="90,18 106,54 146,58 116,84 125,122 90,102 55,122 64,84 34,58 74,54"
            fill="#facc15"
            stroke="#fef08a"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'mountain':
      return (
        <svg viewBox="0 0 180 140" className="w-28 h-22 sm:w-36 sm:h-28" aria-label="Fjell">
          <rect width="180" height="140" rx="18" fill="#0ea5e9" opacity="0.22" />
          <polygon points="18,124 72,36 126,124" fill="#475569" stroke="#cbd5e1" strokeWidth="2" />
          <polygon points="74,124 120,48 164,124" fill="#64748b" stroke="#e2e8f0" strokeWidth="2" />
          <polygon points="56,62 72,36 88,62 78,56 72,64 64,56" fill="#f8fafc" />
        </svg>
      );

    case 'red_sea':
    case 'assab_port':
      return (
        <svg viewBox="0 0 180 140" className="w-28 h-22 sm:w-36 sm:h-28" aria-label="Rødehavet og kyst">
          <rect width="180" height="140" rx="18" fill="#0369a1" opacity="0.4" />
          <path d="M10 88 Q40 72 70 88 T130 88 T170 88" fill="none" stroke="#7dd3fc" strokeWidth="5" strokeLinecap="round" />
          <path d="M10 108 Q40 92 70 108 T130 108 T170 108" fill="none" stroke="#bae6fd" strokeWidth="4" strokeLinecap="round" />
          <polygon points="54,76 126,76 112,92 68,92" fill="#f59e0b" />
          <polygon points="88,24 88,74 118,64" fill="#fef08a" />
        </svg>
      );

    case 'nakfa_badge':
      return (
        <svg viewBox="0 0 180 140" className="w-28 h-22 sm:w-36 sm:h-28" aria-label="Nakfa emblem">
          <rect width="180" height="140" rx="18" fill="#f59e0b" opacity="0.22" />
          <circle cx="90" cy="70" r="46" fill="#fbbf24" stroke="#fef08a" strokeWidth="5" />
          <circle cx="90" cy="70" r="36" fill="none" stroke="#92400e" strokeWidth="2.5" strokeDasharray="5 4" />
          <text x="90" y="79" textAnchor="middle" fill="#78350f" fontSize="22" fontWeight="bold">
            ERN
          </text>
        </svg>
      );

    case 'dekemhare':
    case 'family':
      return (
        <div className="flex flex-wrap items-center justify-center gap-2 py-2 text-3xl sm:text-4xl">
          <span>🏞️</span>
          <span>🍊</span>
          <span>☀️</span>
        </div>
      );

    case 'heart':
      return (
        <div className="flex items-center justify-center gap-3 py-2">
          <span className="text-4xl">❤️</span>
          {(visualFidel || []).map((ch, idx) => (
            <span
              key={idx}
              className="px-3 py-1.5 rounded-xl bg-rose-400/20 border border-rose-300/60 text-white font-black text-2xl"
            >
              {ch}
            </span>
          ))}
        </div>
      );

    default:
      return null;
  }
};

export const TigrinyaQuizVisual: React.FC<TigrinyaQuizVisualProps> = ({
  imageKey,
  visualId,
  visualBadge,
  visualFidel,
  audioPromptText,
  audioPromptLang = 'ti',
  revealAudioText,
  revealAudioLang = 'ti',
  isReveal = false,
  compact = false,
  allowAudioPlayback = true,
  listenButtonLabel = '🔊 Lytt på tigrinja-uttale',
  revealButtonLabel = '🔊 Hør riktig uttale på tigrinja',
}) => {
  const imageData = imageKey ? IMAGE_MAP[imageKey] : undefined;
  const hasVisual = Boolean(imageData || visualId || (visualFidel && visualFidel.length > 0));
  const showListenBtn = Boolean(allowAudioPlayback && audioPromptText);
  const showRevealBtn = Boolean(allowAudioPlayback && isReveal && revealAudioText);
  if (!hasVisual && !showListenBtn && !showRevealBtn) return null;

  return (
    <div
      className={`w-full rounded-2xl bg-gradient-to-br from-amber-500/15 via-cyan-500/10 to-emerald-500/15 border-2 border-amber-400/45 flex flex-col items-center justify-center gap-2.5 sm:gap-3 text-center ${
        compact ? 'p-2.5 sm:p-3.5' : 'p-3 sm:p-5'
      }`}
    >
      {visualBadge && (
        <div className="px-2.5 sm:px-3 py-1 rounded-lg bg-black/55 border border-amber-400/40 text-amber-200 text-[11px] sm:text-xs font-black tracking-wide max-w-full break-words">
          {visualBadge}
        </div>
      )}

      {imageData && (
        <div className="overflow-hidden rounded-2xl border-2 border-white/25 shadow-xl bg-black/40 max-w-full">
          <img
            src={imageData.src}
            alt={isReveal ? imageData.alt : 'Quizbilde'}
            referrerPolicy="no-referrer"
            className={`${
              compact
                ? 'max-h-[20dvh] sm:max-h-[25dvh]'
                : 'max-h-[22dvh] sm:max-h-[28dvh] lg:max-h-[34dvh]'
            } w-auto max-w-full object-contain mx-auto`}
          />
        </div>
      )}

      {!imageData && visualId && renderSvgIllustration(visualId, visualFidel, visualBadge)}

      {(showListenBtn || showRevealBtn) && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {showListenBtn && audioPromptText && (
            <button
              type="button"
              onClick={() => {
                sounds.speakText(audioPromptText, { lang: audioPromptLang, rate: 0.92 });
              }}
              className="min-h-[40px] px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm cursor-pointer shadow-lg flex items-center gap-2 transition-transform active:scale-95"
            >
              <span>{listenButtonLabel}</span>
            </button>
          )}

          {showRevealBtn && revealAudioText && (
            <button
              type="button"
              onClick={() => {
                sounds.speakText(revealAudioText, { lang: revealAudioLang, rate: 0.92 });
              }}
              className="min-h-[40px] px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-amber-300 to-emerald-400 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm cursor-pointer shadow-lg flex items-center gap-2 transition-transform active:scale-95"
            >
              <span>{revealButtonLabel}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
