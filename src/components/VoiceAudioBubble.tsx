/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2 } from 'lucide-react';

interface VoiceAudioBubbleProps {
  audioDataUrl: string;
  durationSec?: number;
  variant?: 'amber' | 'cyan' | 'dark';
}

const SAFE_AUDIO_DATA_RE = /^data:audio\/(webm|ogg|mp4|mpeg|wav|aac|x-m4a)(?:;[a-z0-9=+-]+)*;base64,[A-Za-z0-9+/=]+$/i;

export const VoiceAudioBubble: React.FC<VoiceAudioBubbleProps> = ({
  audioDataUrl,
  durationSec,
  variant = 'dark',
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [currentSec, setCurrentSec] = useState(0);

  const isSafeAudio = Boolean(audioDataUrl && SAFE_AUDIO_DATA_RE.test(audioDataUrl.trim()));

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onTime = () => {
      setCurrentSec(Math.floor(el.currentTime || 0));
      const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : durationSec || 1;
      setProgressPct(Math.min(100, Math.round((el.currentTime / dur) * 100)));
    };
    const onEnded = () => {
      setIsPlaying(false);
      setProgressPct(0);
      setCurrentSec(0);
    };
    const onPause = () => setIsPlaying(false);
    const onPlay = () => setIsPlaying(true);

    el.addEventListener('timeupdate', onTime);
    el.addEventListener('ended', onEnded);
    el.addEventListener('pause', onPause);
    el.addEventListener('play', onPlay);
    return () => {
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('play', onPlay);
    };
  }, [durationSec]);

  if (!isSafeAudio) return null;

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play().catch(() => {});
    } else {
      el.pause();
    }
  };

  const totalSec = Math.max(1, Math.round(durationSec || 1));
  const shownSec = isPlaying ? currentSec : totalSec;
  const formattedTime = `0:${String(shownSec).padStart(2, '0')}`;

  const containerCls =
    variant === 'amber'
      ? 'bg-amber-950/70 border-amber-400/50 text-amber-100'
      : variant === 'cyan'
      ? 'bg-cyan-950/60 border-cyan-400/40 text-cyan-50'
      : 'bg-slate-900/90 border-slate-700 text-slate-100';

  const btnCls =
    variant === 'amber'
      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
      : variant === 'cyan'
      ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
      : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950';

  return (
    <div className={`mt-1.5 px-2.5 py-2 rounded-xl border flex items-center gap-2.5 ${containerCls}`}>
      <audio ref={audioRef} src={audioDataUrl} preload="metadata" className="hidden" />
      <button
        type="button"
        onClick={togglePlay}
        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer shadow transition-transform active:scale-95 ${btnCls}`}
        aria-label={isPlaying ? 'Pause talemelding' : 'Spill av talemelding'}
      >
        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
      </button>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-current transition-all duration-150"
            style={{ width: `${Math.max(isPlaying ? 4 : 0, progressPct)}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[10px] opacity-80 font-mono">
          <span className="flex items-center gap-1 font-sans font-semibold">
            <Volume2 className="w-3 h-3" />
            Talemelding
          </span>
          <span>{formattedTime}</span>
        </div>
      </div>
    </div>
  );
};
