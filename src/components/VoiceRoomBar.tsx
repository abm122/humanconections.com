/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Mic, MicOff, PhoneCall, PhoneOff, Volume2, VolumeX } from 'lucide-react';
import { voiceService, VoiceRoomSnapshot } from '../services/voiceService';
import { socialSocket } from '../services/socialSocket';
import { sounds } from '../audio/soundEngine';

interface VoiceRoomBarProps {
  roomId: string | null;
  isHost?: boolean;
  hostKey?: string;
  compact?: boolean;
  theme?: 'amber' | 'cyan' | 'emerald';
  title?: string;
}

export const VoiceRoomBar: React.FC<VoiceRoomBarProps> = ({
  roomId,
  isHost = false,
  hostKey,
  compact = false,
  theme = 'amber',
  title = 'Live Stemmechat',
}) => {
  const [snap, setSnap] = useState<VoiceRoomSnapshot>(() => voiceService.getSnapshot());
  const [selfMutedInRoom, setSelfMutedInRoom] = useState<boolean>(() =>
    roomId ? socialSocket.isSelfMutedInRoom(roomId) : false
  );
  const myId = socialSocket.getProfile().id;

  useEffect(() => {
    const unsubVoice = voiceService.subscribe(setSnap);
    const unsubMute = socialSocket.on('mute:change', () => {
      if (roomId) {
        setSelfMutedInRoom(socialSocket.isSelfMutedInRoom(roomId));
      }
    });
    if (roomId) {
      setSelfMutedInRoom(socialSocket.isSelfMutedInRoom(roomId));
    }
    return () => {
      unsubVoice();
      unsubMute();
    };
  }, [roomId]);

  if (!roomId) return null;

  const isJoinedThisRoom = snap.isJoined && snap.activeRoomId === roomId;
  const mutedByHostNow = (isJoinedThisRoom && snap.isMutedByHost) || selfMutedInRoom;
  const peersInThisRoom = isJoinedThisRoom ? snap.peers : [];
  const anyRemoteMuted =
    isHost && peersInThisRoom.some((p) => p.userId !== myId && !p.mutedByHost);

  const wrapperCls =
    theme === 'cyan'
      ? 'bg-cyan-950/35 border-cyan-400/35 text-cyan-50'
      : theme === 'emerald'
      ? 'bg-emerald-950/35 border-emerald-400/35 text-emerald-50'
      : 'bg-amber-950/40 border-amber-400/40 text-amber-50';

  const handleToggleJoin = async () => {
    sounds.playClick();
    if (isJoinedThisRoom) {
      voiceService.leaveRoom();
    } else {
      await voiceService.joinRoom(roomId, false);
    }
  };

  const handleToggleMic = () => {
    sounds.playClick();
    voiceService.toggleSelfMute();
  };

  const handleHostTogglePeerMute = (userId: string, name: string, currentlyMuted: boolean) => {
    sounds.playClick();
    socialSocket.muteUser(userId, {
      muted: !currentlyMuted,
      roomId,
      hostKey,
      targetUserName: name,
    });
  };

  const handleHostMuteAll = (muteAll: boolean) => {
    sounds.playClick();
    socialSocket.muteAllInRoom(muteAll, { roomId, hostKey });
  };

  return (
    <div className={`rounded-2xl border p-3 space-y-2.5 ${wrapperCls}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              isJoinedThisRoom ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
            }`}
          />
          <div className="min-w-0">
            <div className="text-xs font-black flex items-center gap-1.5 flex-wrap">
              <span>🎙️ {title}</span>
              {isJoinedThisRoom && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px]">
                  {peersInThisRoom.length} i tale
                </span>
              )}
            </div>
            {!compact && (
              <p className="text-[11px] opacity-75">
                {isJoinedThisRoom
                  ? mutedByHostNow
                    ? 'Du lytter — mikrofonen er dempet av arrangøren'
                    : snap.isSelfMuted
                    ? 'Tilkoblet (mikrofon av)'
                    : 'Mikrofon aktiv — du kan snakke med rommet'
                  : 'Snakk live med stemme mens dere spiller'}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {isJoinedThisRoom && (
            <button
              type="button"
              onClick={handleToggleMic}
              disabled={mutedByHostNow}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-black border flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all ${
                mutedByHostNow || snap.isSelfMuted
                  ? 'bg-rose-500/25 border-rose-400/60 text-rose-100'
                  : 'bg-emerald-500 text-slate-950 border-emerald-300 shadow'
              }`}
              title={mutedByHostNow ? 'Dempet av arrangør' : snap.isSelfMuted ? 'Slå på mikrofon' : 'Demp egen mikrofon'}
            >
              {mutedByHostNow || snap.isSelfMuted ? (
                <>
                  <MicOff className="w-3.5 h-3.5" />
                  <span>{mutedByHostNow ? 'Dempet av vert' : 'Mic av'}</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5" />
                  <span>Mic på</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleToggleJoin()}
            disabled={snap.isJoining}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all shadow ${
              isJoinedThisRoom
                ? 'bg-rose-600 hover:bg-rose-500 text-white'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
            }`}
          >
            {isJoinedThisRoom ? (
              <>
                <PhoneOff className="w-3.5 h-3.5" />
                <span>Forlat tale</span>
              </>
            ) : (
              <>
                <PhoneCall className="w-3.5 h-3.5" />
                <span>{snap.isJoining ? 'Kobler til...' : 'Bli med i tale'}</span>
              </>
            )}
          </button>

          {isHost && isJoinedThisRoom && peersInThisRoom.some((p) => p.userId !== myId) && (
            <button
              type="button"
              onClick={() => handleHostMuteAll(anyRemoteMuted)}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border flex items-center gap-1 cursor-pointer ${
                anyRemoteMuted
                  ? 'bg-rose-500/20 hover:bg-rose-500/35 border-rose-400/50 text-rose-200'
                  : 'bg-emerald-500/20 hover:bg-emerald-500/35 border-emerald-400/50 text-emerald-200'
              }`}
            >
              {anyRemoteMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{anyRemoteMuted ? 'Demp alle' : 'Opphev alle'}</span>
            </button>
          )}
        </div>
      </div>

      {mutedByHostNow && (
        <div className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/50 text-[11px] font-bold text-rose-100">
          🔇 Arrangøren har dempet mikrofonen og meldinger for deg akkurat nå.
        </div>
      )}

      {snap.error && !mutedByHostNow && (
        <div className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-[11px] text-amber-200">
          ⚠️ {snap.error}
        </div>
      )}

      {isJoinedThisRoom && peersInThisRoom.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {peersInThisRoom.map((peer) => {
            const isMe = peer.userId === myId;
            const isMuted = peer.mutedByHost || peer.isSelfMuted;
            return (
              <div
                key={peer.userId}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[11px] font-semibold transition-all ${
                  peer.mutedByHost
                    ? 'bg-rose-950/60 border-rose-500/50 text-rose-200'
                    : peer.isSpeaking && !isMuted
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 shadow-sm'
                    : 'bg-black/40 border-white/15 text-slate-200'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: peer.color || '#f59e0b' }}
                />
                <span>
                  {peer.name}
                  {isMe ? ' (deg)' : ''}
                </span>
                <span>{peer.mutedByHost ? '🔇' : peer.isSelfMuted ? '🎙️✕' : peer.isSpeaking ? '🔊' : '🎙️'}</span>
                {isHost && !isMe && (
                  <button
                    type="button"
                    onClick={() => handleHostTogglePeerMute(peer.userId, peer.name, peer.mutedByHost)}
                    className={`ml-0.5 px-1.5 py-0.5 rounded text-[10px] font-black cursor-pointer border ${
                      peer.mutedByHost
                        ? 'bg-emerald-500/30 border-emerald-400 text-emerald-100 hover:bg-emerald-500/50'
                        : 'bg-rose-500/25 border-rose-400/60 text-rose-200 hover:bg-rose-500/40'
                    }`}
                  >
                    {peer.mutedByHost ? 'Unmute' : 'Mute'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
