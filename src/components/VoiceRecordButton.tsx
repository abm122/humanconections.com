/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, X } from 'lucide-react';
import { RecordedVoiceClip, VoiceClipRecorder } from '../services/voiceService';
import { sounds } from '../audio/soundEngine';

interface VoiceRecordButtonProps {
  disabled?: boolean;
  disabledReason?: string;
  onRecorded: (clip: RecordedVoiceClip) => void;
  onError?: (msg: string) => void;
  compact?: boolean;
  labelRecord?: string;
  labelSend?: string;
  labelCancel?: string;
}

export const VoiceRecordButton: React.FC<VoiceRecordButtonProps> = ({
  disabled = false,
  disabledReason,
  onRecorded,
  onError,
  compact = false,
  labelRecord = 'Talemelding',
  labelSend = 'Send tale',
  labelCancel = 'Avbryt',
}) => {
  const recorderRef = useRef<VoiceClipRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopTimer();
      recorderRef.current?.cancel();
    };
  }, []);

  const handleStopAndSend = async () => {
    if (!recorderRef.current || isProcessing) return;
    stopTimer();
    setIsProcessing(true);
    try {
      const clip = await recorderRef.current.stop();
      setIsRecording(false);
      setElapsedSec(0);
      recorderRef.current = null;
      if (clip) {
        sounds.playPop(1.2);
        onRecorded(clip);
      }
    } catch (err) {
      setIsRecording(false);
      setElapsedSec(0);
      recorderRef.current = null;
      onError?.(err instanceof Error ? err.message : 'Kunne ikke lagre talemelding.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = () => {
    stopTimer();
    recorderRef.current?.cancel();
    recorderRef.current = null;
    setIsRecording(false);
    setElapsedSec(0);
    sounds.playClick();
  };

  const handleStart = async () => {
    if (disabled || isRecording || isProcessing) return;
    sounds.playClick();
    const rec = new VoiceClipRecorder();
    recorderRef.current = rec;
    try {
      await rec.start();
      setIsRecording(true);
      setElapsedSec(0);
      stopTimer();
      let sec = 0;
      timerRef.current = setInterval(() => {
        sec += 1;
        setElapsedSec(sec);
        if (sec >= 30) {
          void handleStopAndSend();
        }
      }, 1000);
    } catch (err) {
      recorderRef.current = null;
      setIsRecording(false);
      onError?.(
        err instanceof Error
          ? err.message
          : 'Mikrofontilgang ble avslått. Tillat mikrofon i nettleseren for å sende talemelding.'
      );
    }
  };

  if (isRecording) {
    return (
      <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-950/90 border border-rose-400/70 text-rose-100 text-xs shrink-0 animate-fadeIn">
        <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
        <span className="font-mono font-bold text-[11px]">
          0:{String(elapsedSec).padStart(2, '0')} / 0:30
        </span>
        <button
          type="button"
          onClick={() => void handleStopAndSend()}
          disabled={isProcessing}
          className="px-2 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px] flex items-center gap-1 cursor-pointer disabled:opacity-50"
          title={labelSend}
        >
          <Square className="w-3 h-3 fill-current" />
          <span>{labelSend}</span>
        </button>
        <button
          type="button"
          onClick={handleCancel}
          className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-rose-200 cursor-pointer"
          title={labelCancel}
          aria-label={labelCancel}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void handleStart()}
      disabled={disabled || isProcessing}
      title={disabled ? disabledReason || 'Dempet av arrangør' : labelRecord}
      aria-label={labelRecord}
      className={`px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
        compact
          ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-amber-200'
          : 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/50 text-amber-200'
      }`}
    >
      <Mic className="w-4 h-4" />
      {!compact && <span className="hidden sm:inline">{labelRecord}</span>}
    </button>
  );
};
