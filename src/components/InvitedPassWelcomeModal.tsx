/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Clock, Sparkles, UserCheck } from 'lucide-react';
import { sounds } from '../audio/soundEngine';

export interface InvitedPassPromptData {
  code: string;
  token?: string;
  label: string;
  eventTitle?: string;
  remainingMs?: number;
  suggestedName?: string;
  initialError?: string;
}

interface InvitedPassWelcomeModalProps {
  prompt: InvitedPassPromptData | null;
  onSubmitName: (name: string) => Promise<void>;
  onClose?: () => void;
}

function formatRemainingDuration(remainingMs?: number): string | null {
  if (typeof remainingMs !== 'number' || !Number.isFinite(remainingMs) || remainingMs <= 0) {
    return null;
  }
  const totalMinutes = Math.max(1, Math.ceil(remainingMs / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0 && minutes > 0) return `${hours} t ${minutes} min igjen`;
  if (hours > 0) return `${hours} ${hours === 1 ? 'time' : 'timer'} igjen`;
  return `${minutes} min igjen`;
}

export const InvitedPassWelcomeModal: React.FC<InvitedPassWelcomeModalProps> = ({
  prompt,
  onSubmitName,
}) => {
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!prompt) return;
    setName(prompt.suggestedName || '');
    setError(prompt.initialError || null);
    setSubmitting(false);
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 80);
    return () => window.clearTimeout(id);
  }, [prompt?.code, prompt?.suggestedName, prompt?.initialError]);

  if (!prompt) return null;

  const remainingLabel = formatRemainingDuration(prompt.remainingMs);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) {
      setError('Skriv inn navnet ditt for å gå inn i appen.');
      inputRef.current?.focus();
      return;
    }
    setError(null);
    setSubmitting(true);
    sounds.playClick();
    try {
      await onSubmitName(clean);
    } catch (err: any) {
      setError(err?.message || 'Kunne ikke aktivere prøvepasset akkurat nå. Prøv igjen.');
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl border-2 border-emerald-400/50 bg-gradient-to-b from-[#0b2a22] via-[#071b16] to-[#05110e] p-6 sm:p-7 shadow-[0_24px_80px_rgba(0,0,0,0.8)] text-white">
        <div className="flex flex-col items-center text-center gap-2 mb-5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-amber-300 text-slate-950 flex items-center justify-center shadow-lg">
            <Sparkles className="w-7 h-7" />
          </div>
          <h2 className="font-heading font-black text-2xl sm:text-3xl tracking-tight text-amber-100">
            Velkommen som arrangør!
          </h2>
          <p className="text-sm font-semibold text-emerald-100/90 leading-snug">
            {prompt.label || 'Gratis prøvepass'}
          </p>
          {prompt.eventTitle && (
            <p className="text-xs text-amber-200/80 font-medium">{prompt.eventTitle}</p>
          )}
          {remainingLabel && (
            <div className="mt-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold">
              <Clock className="w-3.5 h-3.5" />
              <span>{remainingLabel} · ingen betaling kreves</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="invited-pass-organizer-name"
              className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-200/90"
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-300" />
              Ditt navn
            </label>
            <input
              ref={inputRef}
              id="invited-pass-organizer-name"
              type="text"
              autoComplete="name"
              maxLength={60}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Skriv inn navnet ditt..."
              className="w-full px-4 py-3.5 rounded-2xl bg-black/55 border-2 border-emerald-400/40 focus:border-amber-300 outline-none text-base font-bold text-white placeholder:text-slate-400 transition-colors"
              disabled={submitting}
            />
          </div>

          {error && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 px-3.5 py-2.5 text-xs font-bold text-rose-200 leading-snug">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 hover:brightness-110 active:scale-[0.99] text-slate-950 font-heading font-black text-base shadow-[0_8px_28px_rgba(16,185,129,0.4)] transition cursor-pointer disabled:opacity-60"
          >
            <span>{submitting ? 'Åpner appen...' : 'Gå inn i appen'}</span>
            {!submitting && <ArrowRight className="w-5 h-5" />}
          </button>

          <p className="text-[11px] text-center text-emerald-100/60 font-medium">
            Du trenger verken innlogging eller betaling så lenge prøvetiden er aktiv.
          </p>
        </form>
      </div>
    </div>
  );
};
