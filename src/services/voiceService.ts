/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { socialSocket } from './socialSocket';

export interface VoicePeerInfo {
  userId: string;
  name: string;
  color: string;
  isSelfMuted: boolean;
  isSpeaking: boolean;
  mutedByHost: boolean;
  joinedAt: number;
}

export interface VoiceRoomSnapshot {
  activeRoomId: string | null;
  isJoined: boolean;
  isJoining: boolean;
  isSelfMuted: boolean;
  isMutedByHost: boolean;
  hasLocalMic: boolean;
  isSpeaking: boolean;
  peers: VoicePeerInfo[];
  mutedUserIds: string[];
  error: string | null;
}

export interface RecordedVoiceClip {
  audioDataUrl: string;
  audioDurationSec: number;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

function pickSupportedAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch {
      // continue
    }
  }
  return '';
}

class VoiceService {
  private activeRoomId: string | null = null;
  private isJoined = false;
  private isJoining = false;
  private isSelfMuted = false;
  private isMutedByHost = false;
  private hasLocalMic = false;
  private isSpeaking = false;
  private peers: VoicePeerInfo[] = [];
  private mutedUserIds: string[] = [];
  private error: string | null = null;

  private localStream: MediaStream | null = null;
  private peerConnections = new Map<string, RTCPeerConnection>();
  private pendingIceCandidates = new Map<string, RTCIceCandidateInit[]>();
  private remoteAudioEls = new Map<string, HTMLAudioElement>();
  private audioContext: AudioContext | null = null;
  private speakingMonitorTimer: ReturnType<typeof setInterval> | null = null;
  private listeners = new Set<(snap: VoiceRoomSnapshot) => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      socialSocket.on('voice:room_state', (raw) => {
        if (!raw || typeof raw !== 'object') return;
        const data = raw as {
          roomId?: string;
          peers?: VoicePeerInfo[];
          mutedUsers?: string[];
        };
        if (!data.roomId) return;
        if (this.activeRoomId && data.roomId !== this.activeRoomId) return;

        const myId = socialSocket.getProfile().id;
        const peersList = Array.isArray(data.peers) ? data.peers : [];
        const mutedList = Array.isArray(data.mutedUsers) ? data.mutedUsers.map(String) : [];

        this.peers = peersList;
        this.mutedUserIds = mutedList;

        const myPeer = peersList.find((p) => p.userId === myId);
        const nowMutedByHost = mutedList.includes(myId) || Boolean(myPeer?.mutedByHost);
        this.applyHostMuteEnforcement(nowMutedByHost);

        if (this.isJoined && this.activeRoomId === data.roomId) {
          void this.reconcilePeerConnections(peersList);
        }
        this.syncRemoteAudioMuteStates(peersList);
        this.notify();
      });

      socialSocket.on('user:mute_status', (raw) => {
        if (!raw || typeof raw !== 'object') return;
        const data = raw as { roomId?: string; muted?: boolean; message?: string };
        if (this.activeRoomId && data.roomId === this.activeRoomId) {
          this.applyHostMuteEnforcement(Boolean(data.muted));
          if (data.muted && data.message) {
            this.error = data.message;
          } else if (!data.muted) {
            this.error = null;
          }
          this.notify();
        }
      });

      socialSocket.on('moderation:muted_list', (raw) => {
        if (!raw || typeof raw !== 'object') return;
        const data = raw as { roomId?: string; mutedUsers?: string[] };
        if (this.activeRoomId && data.roomId === this.activeRoomId && Array.isArray(data.mutedUsers)) {
          this.mutedUserIds = data.mutedUsers.map(String);
          const myId = socialSocket.getProfile().id;
          this.applyHostMuteEnforcement(this.mutedUserIds.includes(myId));
          this.syncRemoteAudioMuteStates(this.peers);
          this.notify();
        }
      });

      socialSocket.on('voice:signal', (raw) => {
        if (!raw || typeof raw !== 'object') return;
        const data = raw as {
          roomId?: string;
          fromUserId?: string;
          signal?: {
            sdp?: RTCSessionDescriptionInit;
            candidate?: RTCIceCandidateInit;
          };
        };
        if (!this.isJoined || !this.activeRoomId || data.roomId !== this.activeRoomId || !data.fromUserId || !data.signal) {
          return;
        }
        void this.handleIncomingSignal(data.fromUserId, data.signal);
      });

      socialSocket.on('connection:open', () => {
        if (this.isJoined && this.activeRoomId) {
          socialSocket.send('voice:join', {
            roomId: this.activeRoomId,
            isSelfMuted: this.isSelfMuted || !this.hasLocalMic,
          });
        }
      });
    }
  }

  public getSnapshot(): VoiceRoomSnapshot {
    return {
      activeRoomId: this.activeRoomId,
      isJoined: this.isJoined,
      isJoining: this.isJoining,
      isSelfMuted: this.isSelfMuted,
      isMutedByHost: this.isMutedByHost,
      hasLocalMic: this.hasLocalMic,
      isSpeaking: this.isSpeaking,
      peers: [...this.peers],
      mutedUserIds: [...this.mutedUserIds],
      error: this.error,
    };
  }

  public subscribe(fn: (snap: VoiceRoomSnapshot) => void): () => void {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  private applyHostMuteEnforcement(mutedByHost: boolean) {
    this.isMutedByHost = mutedByHost;
    if (mutedByHost) {
      this.isSpeaking = false;
      this.isSelfMuted = true;
    }
    this.updateLocalAudioTrackEnabled();
  }

  private updateLocalAudioTrackEnabled() {
    if (!this.localStream) return;
    const shouldEnable = !this.isMutedByHost && !this.isSelfMuted;
    this.localStream.getAudioTracks().forEach((track) => {
      track.enabled = shouldEnable;
    });
  }

  private syncRemoteAudioMuteStates(peersList: VoicePeerInfo[]) {
    for (const [peerId, audioEl] of this.remoteAudioEls.entries()) {
      const peer = peersList.find((p) => p.userId === peerId);
      const shouldSilence = Boolean(peer?.mutedByHost || peer?.isSelfMuted);
      audioEl.muted = shouldSilence;
    }
  }

  public async joinRoom(roomId: string, startMuted = false): Promise<boolean> {
    if (!roomId) return false;
    if (this.isJoined && this.activeRoomId === roomId) return true;
    if (this.isJoined && this.activeRoomId && this.activeRoomId !== roomId) {
      this.leaveRoom();
    }

    this.activeRoomId = roomId;
    this.isJoining = true;
    this.error = null;
    const myId = socialSocket.getProfile().id;
    this.isMutedByHost = socialSocket.isUserMuted(myId, roomId);
    this.mutedUserIds = socialSocket.getMutedUsers(roomId);
    this.notify();

    let acquiredMic = false;
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        this.localStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
          video: false,
        });
        acquiredMic = true;
      } catch {
        acquiredMic = false;
        this.error = 'Mikrofon ikke tilgjengelig eller avslått — du er koblet til som lytter.';
      }
    } else {
      this.error = 'Nettleseren støtter ikke direkte mikrofon her — lyttermodus aktiv.';
    }

    this.hasLocalMic = acquiredMic;
    this.isSelfMuted = this.isMutedByHost || !acquiredMic || startMuted;
    this.updateLocalAudioTrackEnabled();

    if (acquiredMic && this.localStream) {
      this.startSpeakingMonitor(this.localStream);
    }

    this.isJoining = false;
    this.isJoined = true;

    socialSocket.send('voice:join', {
      roomId,
      isSelfMuted: this.isSelfMuted,
    });

    this.notify();
    return true;
  }

  public leaveRoom() {
    const prevRoom = this.activeRoomId;
    this.stopSpeakingMonitor();

    for (const pc of this.peerConnections.values()) {
      try {
        pc.close();
      } catch {
        // ignore
      }
    }
    this.peerConnections.clear();
    this.pendingIceCandidates.clear();

    for (const audioEl of this.remoteAudioEls.values()) {
      try {
        audioEl.pause();
        audioEl.srcObject = null;
      } catch {
        // ignore
      }
    }
    this.remoteAudioEls.clear();

    if (this.localStream) {
      this.localStream.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // ignore
        }
      });
      this.localStream = null;
    }

    this.activeRoomId = null;
    this.isJoined = false;
    this.isJoining = false;
    this.hasLocalMic = false;
    this.isSpeaking = false;
    this.peers = [];
    this.error = null;

    if (prevRoom) {
      socialSocket.send('voice:leave', { roomId: prevRoom });
    }
    this.notify();
  }

  public setSelfMuted(muted: boolean) {
    if (!this.isJoined || !this.activeRoomId) return;
    if (!muted && this.isMutedByHost) {
      this.error = '🔇 Arrangøren har dempet mikrofonen din.';
      this.notify();
      return;
    }
    if (!muted && !this.hasLocalMic) {
      this.error = 'Ingen aktiv mikrofon funnet på enheten.';
      this.notify();
      return;
    }
    this.error = null;
    this.isSelfMuted = muted;
    if (muted) this.isSpeaking = false;
    this.updateLocalAudioTrackEnabled();
    socialSocket.send('voice:state_update', {
      roomId: this.activeRoomId,
      isSelfMuted: this.isSelfMuted,
      isSpeaking: this.isSpeaking,
    });
    this.notify();
  }

  public toggleSelfMute() {
    this.setSelfMuted(!this.isSelfMuted);
  }

  private startSpeakingMonitor(stream: MediaStream) {
    this.stopSpeakingMonitor();
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      this.audioContext = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      let lastSent = false;
      this.speakingMonitorTimer = setInterval(() => {
        if (!this.isJoined || !this.activeRoomId) return;
        if (this.isSelfMuted || this.isMutedByHost || !this.hasLocalMic) {
          if (lastSent) {
            lastSent = false;
            this.isSpeaking = false;
            socialSocket.send('voice:state_update', {
              roomId: this.activeRoomId,
              isSelfMuted: this.isSelfMuted,
              isSpeaking: false,
            });
            this.notify();
          }
          return;
        }
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        const speakingNow = avg > 14;
        if (speakingNow !== lastSent) {
          lastSent = speakingNow;
          this.isSpeaking = speakingNow;
          socialSocket.send('voice:state_update', {
            roomId: this.activeRoomId,
            isSelfMuted: this.isSelfMuted,
            isSpeaking: speakingNow,
          });
          this.notify();
        }
      }, 280);
    } catch {
      // ignore AudioContext restriction errors
    }
  }

  private stopSpeakingMonitor() {
    if (this.speakingMonitorTimer) {
      clearInterval(this.speakingMonitorTimer);
      this.speakingMonitorTimer = null;
    }
    if (this.audioContext) {
      try {
        void this.audioContext.close();
      } catch {
        // ignore
      }
      this.audioContext = null;
    }
  }

  private async reconcilePeerConnections(peersList: VoicePeerInfo[]) {
    if (!this.activeRoomId || typeof RTCPeerConnection === 'undefined') return;
    const myId = socialSocket.getProfile().id;
    const activeIds = new Set(peersList.map((p) => p.userId).filter((id) => id !== myId));

    // Close connections for peers who left
    for (const [peerId, pc] of this.peerConnections.entries()) {
      if (!activeIds.has(peerId)) {
        try {
          pc.close();
        } catch {
          // ignore
        }
        this.peerConnections.delete(peerId);
        this.pendingIceCandidates.delete(peerId);
        const audioEl = this.remoteAudioEls.get(peerId);
        if (audioEl) {
          try {
            audioEl.pause();
            audioEl.srcObject = null;
          } catch {
            // ignore
          }
          this.remoteAudioEls.delete(peerId);
        }
      }
    }

    // Ensure connections exist for all peers in room
    for (const peerId of activeIds) {
      if (!this.peerConnections.has(peerId)) {
        const pc = this.createPeerConnection(peerId);
        // Deterministic initiator: lexicographically smaller userId sends offer
        if (myId.localeCompare(peerId) < 0) {
          try {
            const offer = await pc.createOffer({ offerToReceiveAudio: true });
            await pc.setLocalDescription(offer);
            if (this.activeRoomId && pc.localDescription) {
              socialSocket.send('voice:signal', {
                roomId: this.activeRoomId,
                targetUserId: peerId,
                signal: { sdp: pc.localDescription },
              });
            }
          } catch {
            // ignore negotiation race
          }
        }
      }
    }
  }

  private createPeerConnection(peerId: string): RTCPeerConnection {
    const pc = new RTCPeerConnection(RTC_CONFIG);
    this.peerConnections.set(peerId, pc);

    if (this.localStream) {
      for (const track of this.localStream.getAudioTracks()) {
        pc.addTrack(track, this.localStream);
      }
    } else {
      try {
        pc.addTransceiver('audio', { direction: 'recvonly' });
      } catch {
        // ignore
      }
    }

    pc.onicecandidate = (event) => {
      if (event.candidate && this.activeRoomId) {
        socialSocket.send('voice:signal', {
          roomId: this.activeRoomId,
          targetUserId: peerId,
          signal: { candidate: event.candidate.toJSON() },
        });
      }
    };

    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      if (!remoteStream) return;
      let audioEl = this.remoteAudioEls.get(peerId);
      if (!audioEl) {
        audioEl = document.createElement('audio');
        audioEl.autoplay = true;
        audioEl.setAttribute('playsinline', 'true');
        this.remoteAudioEls.set(peerId, audioEl);
      }
      audioEl.srcObject = remoteStream;
      const peer = this.peers.find((p) => p.userId === peerId);
      audioEl.muted = Boolean(peer?.mutedByHost || peer?.isSelfMuted);
      void audioEl.play().catch(() => {});
    };

    return pc;
  }

  private async handleIncomingSignal(
    fromUserId: string,
    signal: { sdp?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit }
  ) {
    if (typeof RTCPeerConnection === 'undefined') return;
    let pc = this.peerConnections.get(fromUserId);
    if (!pc) {
      pc = this.createPeerConnection(fromUserId);
    }

    try {
      if (signal.sdp) {
        await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
        const queued = this.pendingIceCandidates.get(fromUserId) || [];
        this.pendingIceCandidates.delete(fromUserId);
        for (const cand of queued) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(cand));
          } catch {
            // ignore
          }
        }
        if (signal.sdp.type === 'offer') {
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          if (this.activeRoomId && pc.localDescription) {
            socialSocket.send('voice:signal', {
              roomId: this.activeRoomId,
              targetUserId: fromUserId,
              signal: { sdp: pc.localDescription },
            });
          }
        }
      } else if (signal.candidate) {
        if (pc.remoteDescription) {
          await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
        } else {
          const list = this.pendingIceCandidates.get(fromUserId) || [];
          list.push(signal.candidate);
          this.pendingIceCandidates.set(fromUserId, list);
        }
      }
    } catch {
      // ignore malformed or stale ICE/SDP
    }
  }
}

export const voiceService = new VoiceService();

export class VoiceClipRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private chunks: BlobPart[] = [];
  private startedAt = 0;
  private cancelled = false;

  public async start(): Promise<void> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      throw new Error('Talemelding støttes ikke i denne nettleseren.');
    }
    this.cancelled = false;
    this.chunks = [];
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      video: false,
    });
    const mimeType = pickSupportedAudioMimeType();
    const options: MediaRecorderOptions = mimeType
      ? { mimeType, audioBitsPerSecond: 24000 }
      : { audioBitsPerSecond: 24000 };
    try {
      this.mediaRecorder = new MediaRecorder(this.stream, options);
    } catch {
      this.mediaRecorder = new MediaRecorder(this.stream);
    }
    this.mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        this.chunks.push(ev.data);
      }
    };
    this.startedAt = Date.now();
    this.mediaRecorder.start(250);
  }

  public cancel() {
    this.cancelled = true;
    try {
      if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
        this.mediaRecorder.stop();
      }
    } catch {
      // ignore
    }
    this.cleanupStream();
  }

  public async stop(): Promise<RecordedVoiceClip | null> {
    const mr = this.mediaRecorder;
    if (!mr) {
      this.cleanupStream();
      return null;
    }

    const durationSec = Math.max(1, Math.min(30, Math.round((Date.now() - this.startedAt) / 1000)));
    const blob = await new Promise<Blob | null>((resolve) => {
      if (mr.state === 'inactive') {
        const mime = mr.mimeType || 'audio/webm';
        resolve(this.chunks.length > 0 ? new Blob(this.chunks, { type: mime }) : null);
        return;
      }
      mr.onstop = () => {
        const mime = mr.mimeType || 'audio/webm';
        resolve(this.chunks.length > 0 ? new Blob(this.chunks, { type: mime }) : null);
      };
      try {
        mr.stop();
      } catch {
        resolve(null);
      }
    });

    this.cleanupStream();
    if (this.cancelled || !blob || blob.size === 0) return null;

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(new Error('Kunne ikke lese lydopptak.'));
      reader.readAsDataURL(blob);
    });

    if (!dataUrl || dataUrl.length > 640000) {
      throw new Error('Talemeldingen ble for stor. Prøv et litt kortere klipp.');
    }

    return {
      audioDataUrl: dataUrl,
      audioDurationSec: durationSec,
    };
  }

  private cleanupStream() {
    if (this.stream) {
      this.stream.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // ignore
        }
      });
      this.stream = null;
    }
    this.mediaRecorder = null;
    this.chunks = [];
  }
}
