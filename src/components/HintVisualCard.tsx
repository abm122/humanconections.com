/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import type { HintVisualArtworkId } from '../data/teamHintQuizData';

interface HintVisualCardProps {
  artworkId: HintVisualArtworkId;
  title: string;
  caption: string;
}

function renderArtworkSvg(artworkId: HintVisualArtworkId) {
  switch (artworkId) {
    case 'greenhouse_earth':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <defs>
            <radialGradient id="gh-earth" cx="45%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="65%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
          </defs>
          <circle cx="115" cy="78" r="56" fill="none" stroke="#fbbf24" strokeOpacity="0.45" strokeWidth="5" strokeDasharray="6 4" />
          <circle cx="115" cy="78" r="44" fill="url(#gh-earth)" />
          <path d="M90 62c12-10 24-4 28 6s-8 18-18 14-14-10-10-20z" fill="#22c55e" opacity="0.85" />
          <path d="M126 84c10-6 18 4 14 14s-16 12-20 4 0-14 6-18z" fill="#16a34a" opacity="0.85" />
          {/* Incoming sun rays */}
          <path d="M22 24L72 52" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
          <polygon points="75,54 66,44 62,53" fill="#fde047" />
          <path d="M28 50L66 66" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
          {/* Trapped IR heat bounce */}
          <path d="M148 56c18-10 26 8 10 22" fill="none" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
          <polygon points="154,82 165,78 158,71" fill="#f97316" />
          <path d="M158 94c16 6 20-10 10-20" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'aurora_magnetosphere':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <defs>
            <linearGradient id="aur-curtain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#2dd4bf" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <circle cx="120" cy="112" r="30" fill="#1e3a8a" stroke="#38bdf8" strokeWidth="2" />
          <path d="M52 20c28 18 42 54 18 88" fill="none" stroke="#38bdf8" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M188 20c-28 18-42 54-18 88" fill="none" stroke="#38bdf8" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M40 35C75 18 110 42 145 24s45 20 55 12v56c-18 8-35-10-60 4s-55-12-100 8z" fill="url(#aur-curtain)" />
          <circle cx="30" cy="24" r="14" fill="#fbbf24" />
          <path d="M48 26l16 4m-18 6l14 6" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'ocean_plastic_gyre':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <circle cx="120" cy="75" r="56" fill="none" stroke="#0ea5e9" strokeWidth="2.5" strokeOpacity="0.4" strokeDasharray="10 6" />
          <circle cx="120" cy="75" r="40" fill="none" stroke="#38bdf8" strokeWidth="3" strokeOpacity="0.65" strokeDasharray="14 6" />
          <circle cx="120" cy="75" r="24" fill="none" stroke="#7dd3fc" strokeWidth="3.5" strokeDasharray="10 5" />
          <polygon points="172,56 180,66 168,68" fill="#38bdf8" />
          <polygon points="68,94 60,84 72,82" fill="#38bdf8" />
          <rect x="108" y="64" width="12" height="18" rx="3" fill="#f97316" transform="rotate(-18 114 73)" />
          <circle cx="132" cy="82" r="5" fill="#eab308" />
          <path d="M98 84l10-6 4 8z" fill="#e2e8f0" />
          <circle cx="124" cy="60" r="3" fill="#ec4899" />
        </svg>
      );

    case 'amazon_canopy':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <path d="M25 128c45-18 75 10 115-6s55 8 75-6v24H25z" fill="#0284c7" opacity="0.6" />
          <rect x="65" y="72" width="10" height="54" fill="#78350f" />
          <rect x="116" y="56" width="14" height="72" fill="#92400e" />
          <rect x="172" y="76" width="10" height="50" fill="#78350f" />
          <circle cx="70" cy="62" r="24" fill="#16a34a" />
          <circle cx="123" cy="48" r="34" fill="#22c55e" />
          <circle cx="177" cy="68" r="22" fill="#15803d" />
          <path d="M55 24c12-10 30-8 38 4M150 20c14-10 34-6 40 8" fill="none" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'coral_bleaching':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          {/* Colorful left side */}
          <path d="M62 128V84m0 14l-16-18m16 10l14-20m-14 0l-4-24" fill="none" stroke="#fb7185" strokeWidth="8" strokeLinecap="round" />
          <path d="M94 128V92m0 10l12-18m-12 6l-10-16" fill="none" stroke="#f97316" strokeWidth="7" strokeLinecap="round" />
          {/* Bleached white right side */}
          <path d="M150 128V82m0 14l-14-18m14 10l14-22m-14 4l2-24" fill="none" stroke="#e2e8f0" strokeWidth="8" strokeLinecap="round" />
          <path d="M184 128V94m0 8l12-16" fill="none" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round" />
          {/* Thermometer */}
          <rect x="206" y="24" width="12" height="58" rx="6" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
          <circle cx="212" cy="86" r="9" fill="#ef4444" />
          <rect x="210" y="34" width="4" height="48" fill="#ef4444" />
        </svg>
      );

    case 'viking_compass':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <circle cx="120" cy="75" r="52" fill="#1e293b" stroke="#f59e0b" strokeWidth="4" />
          <circle cx="120" cy="75" r="40" fill="none" stroke="#fbbf24" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="3 4" />
          <polygon points="120,26 130,66 120,58 110,66" fill="#ef4444" />
          <polygon points="120,124 130,84 120,92 110,84" fill="#cbd5e1" />
          <polygon points="71,75 111,65 103,75 111,85" fill="#94a3b8" />
          <polygon points="169,75 129,65 137,75 129,85" fill="#94a3b8" />
          <polygon points="120,62 132,75 120,88 108,75" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
        </svg>
      );

    case 'berlin_wall':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <rect x="20" y="54" width="76" height="72" fill="#475569" stroke="#334155" strokeWidth="2" />
          <rect x="144" y="54" width="76" height="72" fill="#475569" stroke="#334155" strokeWidth="2" />
          <path d="M20 54c0-6 12-6 12 0h64v10H20z" fill="#64748b" />
          <path d="M144 54h64c0-6 12-6 12 0v10h-76z" fill="#64748b" />
          {/* Broken gap & flying bricks */}
          <polygon points="96,126 106,82 116,96 128,74 144,126" fill="#0f172a" />
          <rect x="106" y="42" width="16" height="9" fill="#94a3b8" transform="rotate(-24 114 46)" />
          <rect x="128" y="34" width="14" height="8" fill="#cbd5e1" transform="rotate(18 135 38)" />
          <path d="M35 88c14-12 24 8 38-6" fill="none" stroke="#ec4899" strokeWidth="5" strokeLinecap="round" />
          <circle cx="182" cy="92" r="14" fill="none" stroke="#22d3ee" strokeWidth="4" />
        </svg>
      );

    case 'moon_bootprint':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <rect x="20" y="96" width="200" height="44" rx="12" fill="#475569" />
          <ellipse cx="120" cy="86" rx="46" ry="26" fill="#64748b" stroke="#94a3b8" strokeWidth="2" />
          {[68, 76, 84, 92, 100].map((y) => (
            <line key={y} x1="86" y1={y} x2="154" y2={y} stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
          ))}
          <circle cx="184" cy="34" r="18" fill="#38bdf8" />
          <path d="M178 28c6-4 14 2 10 10-4 6-12 4-10-10z" fill="#22c55e" />
          <circle cx="48" cy="30" r="2" fill="#f8fafc" />
          <circle cx="78" cy="22" r="1.5" fill="#f8fafc" />
          <circle cx="144" cy="26" r="2" fill="#f8fafc" />
        </svg>
      );

    case 'printing_press':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <rect x="46" y="24" width="148" height="16" rx="3" fill="#78350f" />
          <rect x="56" y="40" width="14" height="86" fill="#92400e" />
          <rect x="170" y="40" width="14" height="86" fill="#92400e" />
          <rect x="114" y="40" width="12" height="42" fill="#94a3b8" />
          <line x1="120" y1="54" x2="164" y2="46" stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
          <circle cx="166" cy="46" r="6" fill="#f59e0b" />
          <rect x="78" y="82" width="84" height="14" rx="2" fill="#475569" />
          <rect x="86" y="100" width="68" height="22" rx="2" fill="#f8fafc" />
          <line x1="94" y1="107" x2="146" y2="107" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="94" y1="114" x2="136" y2="114" stroke="#334155" strokeWidth="2.5" />
        </svg>
      );

    case 'suffrage_ballot':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <rect x="64" y="64" width="112" height="66" rx="8" fill="#1e293b" stroke="#f59e0b" strokeWidth="3" />
          <rect x="90" y="72" width="60" height="7" rx="3" fill="#020617" />
          <polygon points="104,22 140,22 132,74 96,74" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M108 46l8 8 14-16" fill="none" stroke="#10b981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50" cy="42" r="14" fill="#ec4899" opacity="0.25" />
          <circle cx="192" cy="42" r="14" fill="#a855f7" opacity="0.25" />
        </svg>
      );

    case 'dna_helix':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <path d="M40 38c30 0 40 74 80 74s50-74 80-74" fill="none" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
          <path d="M40 112c30 0 40-74 80-74s50 74 80 74" fill="none" stroke="#ec4899" strokeWidth="6" strokeLinecap="round" />
          {[56, 76, 98, 120, 142, 164, 184].map((x, idx) => (
            <line
              key={x}
              x1={x}
              y1={idx % 2 === 0 ? 48 : 56}
              x2={x}
              y2={idx % 2 === 0 ? 102 : 94}
              stroke={idx % 2 === 0 ? '#fbbf24' : '#34d399'}
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}
        </svg>
      );

    case 'heart_chambers':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <path d="M120 128s-52-30-52-70c0-18 14-32 30-32 10 0 18 5 22 13 4-8 12-13 22-13 16 0 30 14 30 32 0 40-52 70-52 70z" fill="#dc2626" stroke="#fca5a5" strokeWidth="2.5" />
          <line x1="120" y1="42" x2="120" y2="124" stroke="#7f1d1d" strokeWidth="3.5" />
          <line x1="76" y1="74" x2="164" y2="74" stroke="#7f1d1d" strokeWidth="3" />
          <path d="M126 32c0-14 14-18 20-8" fill="none" stroke="#ef4444" strokeWidth="8" strokeLinecap="round" />
          <path d="M104 30v-14" fill="none" stroke="#3b82f6" strokeWidth="8" strokeLinecap="round" />
        </svg>
      );

    case 'neuron_synapse':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <circle cx="62" cy="75" r="22" fill="#7c3aed" stroke="#c4b5fd" strokeWidth="3" />
          <circle cx="62" cy="75" r="8" fill="#fde047" />
          <path d="M46 58l-18-14m14 32l-22 4m26 14l-16 18" stroke="#a78bfa" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M84 75h74" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
          <circle cx="164" cy="75" r="10" fill="#22d3ee" />
          <circle cx="182" cy="64" r="4" fill="#fde047" />
          <circle cx="186" cy="78" r="4" fill="#fb7185" />
          <circle cx="180" cy="90" r="4" fill="#34d399" />
          <path d="M198 54c-10 14-10 28 0 42" fill="none" stroke="#34d399" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'immune_tcell':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <circle cx="84" cy="75" r="34" fill="#0ea5e9" stroke="#bae6fd" strokeWidth="3" />
          <circle cx="80" cy="72" r="14" fill="#0369a1" />
          <path d="M116 64l18-6m-16 20l18 6" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
          <circle cx="172" cy="75" r="24" fill="#ef4444" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 172 + Math.cos(rad) * 24;
            const y1 = 75 + Math.sin(rad) * 24;
            const x2 = 172 + Math.cos(rad) * 33;
            const y2 = 75 + Math.sin(rad) * 33;
            return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fca5a5" strokeWidth="3" strokeLinecap="round" />;
          })}
        </svg>
      );

    case 'sleep_rem_wave':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <path d="M58 34c-14 6-22 20-20 36 3 18 19 30 37 27 8-1 15-5 20-11-12 2-24-5-27-17-3-13 4-27 16-33-9-3-18-3-26-2z" fill="#fde047" />
          <path d="M40 116q15-26 30 0t30 0 30-28 30 28 30-18 30 18" fill="none" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="152" cy="54" rx="28" ry="14" fill="#e2e8f0" />
          <circle cx="152" cy="54" r="9" fill="#6366f1" />
          <circle cx="152" cy="54" r="4" fill="#0f172a" />
        </svg>
      );

    case 'anime_torii':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <circle cx="120" cy="64" r="38" fill="#fb7185" opacity="0.28" />
          <path d="M48 36c48 10 96 10 144 0l-6 12c-44 6-88 6-132 0z" fill="#ef4444" />
          <rect x="64" y="60" width="112" height="10" rx="2" fill="#dc2626" />
          <rect x="78" y="48" width="12" height="82" fill="#ef4444" />
          <rect x="150" y="48" width="12" height="82" fill="#ef4444" />
          <circle cx="176" cy="40" r="6" fill="#fbcfe8" />
          <circle cx="58" cy="78" r="4" fill="#fbcfe8" />
        </svg>
      );

    case 'greek_amphitheater':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          {[58, 46, 34, 22].map((r, i) => (
            <path
              key={r}
              d={`M ${120 - r * 1.4} ${116 - i * 8} A ${r * 1.4} ${r * 0.9} 0 0 1 ${120 + r * 1.4} ${116 - i * 8}`}
              fill="none"
              stroke={i % 2 === 0 ? '#e2e8f0' : '#cbd5e1'}
              strokeWidth="6"
            />
          ))}
          <ellipse cx="120" cy="118" rx="34" ry="14" fill="#f59e0b" opacity="0.7" />
          <rect x="68" y="34" width="10" height="36" fill="#cbd5e1" />
          <rect x="162" y="34" width="10" height="36" fill="#cbd5e1" />
        </svg>
      );

    case 'graffiti_spray':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <rect x="24" y="24" width="192" height="102" rx="10" fill="#1e293b" stroke="#475569" strokeWidth="3" />
          <path d="M52 104c18-32 42-48 72-24s42-22 64-32" fill="none" stroke="#ec4899" strokeWidth="10" strokeLinecap="round" />
          <path d="M56 108c18-24 44-34 70-12s38-18 58-24" fill="none" stroke="#22d3ee" strokeWidth="5" strokeLinecap="round" />
          <rect x="158" y="64" width="24" height="44" rx="4" fill="#f59e0b" />
          <rect x="164" y="54" width="12" height="10" rx="2" fill="#e2e8f0" />
          <circle cx="152" cy="52" r="10" fill="#ec4899" opacity="0.45" />
        </svg>
      );

    case 'nordic_aurora_art':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <circle cx="176" cy="40" r="18" fill="#fb923c" />
          <polygon points="24,124 72,72 118,124" fill="#334155" />
          <polygon points="84,124 142,58 212,124" fill="#1e293b" />
          <path d="M24 124h192" stroke="#38bdf8" strokeWidth="4" />
          <circle cx="94" cy="96" r="12" fill="none" stroke="#f8fafc" strokeWidth="3" />
          <path d="M40 34c30 16 60-12 96 6" fill="none" stroke="#34d399" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'cinema_film_reel':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <rect x="40" y="34" width="160" height="82" rx="8" fill="#0f172a" stroke="#64748b" strokeWidth="3" />
          {[50, 74, 98, 122, 146, 170].map((x) => (
            <React.Fragment key={x}>
              <rect x={x} y="40" width="14" height="8" rx="1.5" fill="#e2e8f0" />
              <rect x={x} y="102" width="14" height="8" rx="1.5" fill="#e2e8f0" />
            </React.Fragment>
          ))}
          <rect x="52" y="54" width="60" height="42" rx="4" fill="#38bdf8" opacity="0.35" />
          <rect x="128" y="54" width="60" height="42" rx="4" fill="#f59e0b" opacity="0.35" />
          <polygon points="108,62 134,75 108,88" fill="#fbbf24" />
        </svg>
      );

    case 'vinyl_turntable':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <rect x="38" y="22" width="164" height="106" rx="12" fill="#1e293b" stroke="#475569" strokeWidth="3" />
          <circle cx="106" cy="75" r="42" fill="#020617" stroke="#334155" strokeWidth="2" />
          <circle cx="106" cy="75" r="30" fill="none" stroke="#1e293b" strokeWidth="2" />
          <circle cx="106" cy="75" r="15" fill="#ef4444" />
          <circle cx="106" cy="75" r="4" fill="#f8fafc" />
          <circle cx="174" cy="44" r="9" fill="#94a3b8" />
          <path d="M174 44l-26 42-10 8" fill="none" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'synthesizer_keys':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <rect x="28" y="34" width="184" height="82" rx="8" fill="#1e293b" stroke="#6366f1" strokeWidth="3" />
          {[38, 60, 82, 104, 126, 148, 170].map((x) => (
            <rect key={x} x={x} y="60" width="20" height="48" rx="2" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
          ))}
          {[52, 74, 118, 140, 162].map((x) => (
            <rect key={x} x={x} y="60" width="13" height="29" rx="2" fill="#0f172a" />
          ))}
          <circle cx="52" cy="46" r="5" fill="#22d3ee" />
          <circle cx="72" cy="46" r="5" fill="#ec4899" />
          <rect x="148" y="41" width="46" height="10" rx="2" fill="#10b981" opacity="0.8" />
        </svg>
      );

    case 'cassette_tape':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <rect x="34" y="32" width="172" height="88" rx="10" fill="#334155" stroke="#94a3b8" strokeWidth="3" />
          <rect x="48" y="44" width="144" height="46" rx="4" fill="#f59e0b" />
          <rect x="64" y="54" width="112" height="24" rx="10" fill="#0f172a" />
          <circle cx="86" cy="66" r="9" fill="#e2e8f0" />
          <circle cx="154" cy="66" r="9" fill="#e2e8f0" />
          <polygon points="72,120 84,96 156,96 168,120" fill="#1e293b" />
        </svg>
      );

    case 'soundwave_eq':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          {[32, 48, 64, 80, 96, 112, 128, 144, 160, 176, 192].map((x, idx) => {
            const heights = [26, 48, 72, 38, 86, 60, 94, 42, 68, 44, 24];
            const h = heights[idx];
            return (
              <rect
                key={x}
                x={x}
                y={75 - h / 2}
                width="10"
                height={h}
                rx="5"
                fill={idx % 2 === 0 ? '#22d3ee' : '#a855f7'}
              />
            );
          })}
        </svg>
      );

    case 'hiphop_mic':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <rect x="102" y="28" width="36" height="52" rx="18" fill="#cbd5e1" stroke="#64748b" strokeWidth="3" />
          <line x1="102" y1="54" x2="138" y2="54" stroke="#334155" strokeWidth="4" />
          <path d="M90 56c0 22 14 36 30 36s30-14 30-36" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
          <line x1="120" y1="92" x2="120" y2="122" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
          <rect x="92" y="122" width="56" height="8" rx="4" fill="#64748b" />
          <path d="M62 42c-8 10-8 22 0 32M178 42c8 10 8 22 0 32" fill="none" stroke="#ec4899" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'silicon_chip':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <rect x="76" y="34" width="88" height="82" rx="10" fill="#1e293b" stroke="#38bdf8" strokeWidth="3" />
          <rect x="96" y="54" width="48" height="42" rx="4" fill="#0ea5e9" opacity="0.45" stroke="#7dd3fc" strokeWidth="2" />
          {[48, 66, 84, 102].map((y) => (
            <React.Fragment key={y}>
              <line x1="56" y1={y} x2="76" y2={y} stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
              <line x1="164" y1={y} x2="184" y2={y} stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
            </React.Fragment>
          ))}
        </svg>
      );

    case 'quantum_qubit':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <circle cx="120" cy="75" r="46" fill="none" stroke="#a855f7" strokeWidth="3" />
          <ellipse cx="120" cy="75" rx="46" ry="18" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
          <ellipse cx="120" cy="75" rx="18" ry="46" fill="none" stroke="#22d3ee" strokeWidth="2.5" strokeDasharray="5 4" />
          <line x1="120" y1="75" x2="146" y2="42" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
          <circle cx="146" cy="42" r="6" fill="#fde047" />
          <circle cx="120" cy="75" r="6" fill="#f8fafc" />
        </svg>
      );

    case 'web_hypertext':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <circle cx="120" cy="75" r="18" fill="#0ea5e9" />
          <circle cx="58" cy="42" r="13" fill="#22c55e" />
          <circle cx="182" cy="42" r="13" fill="#f59e0b" />
          <circle cx="58" cy="110" r="13" fill="#ec4899" />
          <circle cx="182" cy="110" r="13" fill="#8b5cf6" />
          <line x1="104" y1="65" x2="70" y2="48" stroke="#94a3b8" strokeWidth="3" />
          <line x1="136" y1="65" x2="170" y2="48" stroke="#94a3b8" strokeWidth="3" />
          <line x1="104" y1="85" x2="70" y2="104" stroke="#94a3b8" strokeWidth="3" />
          <line x1="136" y1="85" x2="170" y2="104" stroke="#94a3b8" strokeWidth="3" />
        </svg>
      );

    case 'satellite_orbit':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <circle cx="96" cy="88" r="36" fill="#1d4ed8" stroke="#38bdf8" strokeWidth="2" />
          <ellipse cx="116" cy="74" rx="78" ry="26" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" transform="rotate(-18 116 74)" />
          {/* Satellite */}
          <rect x="150" y="34" width="18" height="14" rx="2" fill="#f59e0b" transform="rotate(-18 159 41)" />
          <rect x="128" y="30" width="18" height="8" fill="#38bdf8" transform="rotate(-18 137 34)" />
          <rect x="172" y="44" width="18" height="8" fill="#38bdf8" transform="rotate(-18 181 48)" />
        </svg>
      );

    case 'crispr_scissors':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <path d="M36 52c32 0 42 46 84 46s52-46 84-46" fill="none" stroke="#38bdf8" strokeWidth="5" />
          <path d="M36 98c32 0 42-46 84-46s52 46 84 46" fill="none" stroke="#22c55e" strokeWidth="5" />
          {/* Scissors */}
          <circle cx="102" cy="30" r="10" fill="none" stroke="#fbbf24" strokeWidth="3.5" />
          <circle cx="138" cy="30" r="10" fill="none" stroke="#fbbf24" strokeWidth="3.5" />
          <line x1="108" y1="38" x2="128" y2="78" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
          <line x1="132" y1="38" x2="112" y2="78" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'volcano_tectonics':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <polygon points="44,126 100,56 140,56 196,126" fill="#475569" />
          <polygon points="100,56 120,66 140,56" fill="#f97316" />
          <path d="M120 52c-6-16 14-24 6-34" fill="none" stroke="#ef4444" strokeWidth="6" strokeLinecap="round" />
          <path d="M40 132h74m12 0h74" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          <polygon points="108,132 100,126 100,138" fill="#38bdf8" />
          <polygon points="132,132 140,126 140,138" fill="#38bdf8" />
        </svg>
      );

    case 'solar_photon':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <circle cx="54" cy="36" r="18" fill="#fde047" />
          <path d="M74 44l46 28" stroke="#fbbf24" strokeWidth="4" strokeDasharray="6 4" strokeLinecap="round" />
          <polygon points="62,118 96,74 188,74 156,118" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="3" />
          <line x1="126" y1="74" x2="108" y2="118" stroke="#60a5fa" strokeWidth="2" />
          <line x1="158" y1="74" x2="138" y2="118" stroke="#60a5fa" strokeWidth="2" />
          <line x1="78" y1="96" x2="172" y2="96" stroke="#60a5fa" strokeWidth="2" />
        </svg>
      );

    case 'sami_lavvu_sun':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <circle cx="120" cy="70" r="36" fill="none" stroke="#ef4444" strokeWidth="7" strokeDasharray="113 113" />
          <circle cx="120" cy="70" r="36" fill="none" stroke="#3b82f6" strokeWidth="7" strokeDasharray="113 113" strokeDashoffset="-113" />
          <polygon points="120,40 84,120 156,120" fill="#0f172a" stroke="#fbbf24" strokeWidth="3" />
          <line x1="112" y1="30" x2="120" y2="42" stroke="#f59e0b" strokeWidth="3" />
          <line x1="128" y1="30" x2="120" y2="42" stroke="#f59e0b" strokeWidth="3" />
        </svg>
      );

    case 'norway_hydropower':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <polygon points="24,126 78,42 132,126" fill="#334155" />
          <path d="M78 46c18 14 26 42 54 68" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" />
          <circle cx="152" cy="108" r="20" fill="#1e293b" stroke="#fbbf24" strokeWidth="4" />
          <path d="M152 92v32M136 108h32" stroke="#fbbf24" strokeWidth="4" />
          <polygon points="196,42 182,70 194,70 186,96 208,62 195,62" fill="#fde047" />
        </svg>
      );

    case 'muscle_sarcomere':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <rect x="44" y="34" width="8" height="82" rx="4" fill="#fbbf24" />
          <rect x="188" y="34" width="8" height="82" rx="4" fill="#fbbf24" />
          {[48, 74, 100].map((y) => (
            <React.Fragment key={y}>
              <line x1="52" y1={y} x2="108" y2={y} stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
              <line x1="132" y1={y} x2="188" y2={y} stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
            </React.Fragment>
          ))}
          {[61, 87].map((y) => (
            <line key={y} x1="86" y1={y} x2="154" y2={y} stroke="#ef4444" strokeWidth="8" strokeLinecap="round" />
          ))}
        </svg>
      );

    case 'streaming_vinyl_cloud':
    default:
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full">
          <path d="M72 96h98a22 22 0 0 0 4-43 32 32 0 0 0-62-8 24 24 0 0 0-40 51z" fill="#0284c7" opacity="0.75" stroke="#7dd3fc" strokeWidth="3" />
          <circle cx="122" cy="70" r="18" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
          <polygon points="118,62 132,70 118,78" fill="#fde047" />
          <path d="M88 118c20-10 44-10 68 0" fill="none" stroke="#34d399" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
  }
}

export const HintVisualCard: React.FC<HintVisualCardProps> = ({ artworkId, title, caption }) => {
  return (
    <div className="rounded-2xl bg-slate-950/90 border border-cyan-500/40 overflow-hidden shadow-lg">
      <div className="h-44 sm:h-48 w-full bg-[radial-gradient(circle_at_top,#1e293b_0%,#020617_100%)] p-3 flex items-center justify-center border-b border-slate-800">
        {renderArtworkSvg(artworkId)}
      </div>
      <div className="p-3.5 bg-slate-900/90">
        <div className="text-sm font-bold text-cyan-200">{title}</div>
        <p className="text-xs text-slate-300 mt-1 leading-relaxed">{caption}</p>
      </div>
    </div>
  );
};
