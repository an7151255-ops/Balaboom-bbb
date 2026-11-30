import { AUDIO_MANIFEST_MAP, getCueKey } from '../data/audioManifest';
import type { WorldId } from '../types';

const DB_NAME = 'balaboom_audio_db';
const DB_VERSION = 2;
const STORE_TEACHER = 'audio_files';
const STORE_TTS_CACHE = 'tts_cache';
const UNLOCK_STORAGE_KEY = 'balaboom_audio_unlocked';

export interface StoredAudioRecord {
  key: string;
  fileName: string;
  mimeType: string;
  blob: Blob;
  updatedAt: number;
}

export interface AudioServerStatus {
  geminiTtsAvailable: boolean;
  totalManifestEntries: number;
  publicAudioKeys: string[];
  cachedKeys: string[];
}

type VoiceListener = (isRealVoicePlaying: boolean, currentKey: string | null) => void;
type UnlockListener = (unlocked: boolean) => void;

const RAINBOW_FREQUENCIES = [
  523.25, // C5 - Red
  587.33, // D5 - Orange
  659.25, // E5 - Yellow
  698.46, // F5 - Green
  783.99, // G5 - Cyan
  880.0,  // A5 - Blue
  987.77, // B5 - Violet
];

const COLOR_PITCH_MAP: Record<string, number> = {
  '#ef4444': 523.25, // Red C5
  '#e53935': 523.25,
  '#f97316': 587.33, // Orange D5
  '#fb8c00': 587.33,
  '#facc15': 659.25, // Yellow E5
  '#fdd835': 659.25,
  '#22c55e': 698.46, // Green F5
  '#43a047': 698.46,
  '#38bdf8': 783.99, // Cyan G5
  '#0ea5e9': 783.99,
  '#2563eb': 880.0,  // Blue A5
  '#1976d2': 880.0,
  '#9333ea': 987.77, // Violet B5
  '#8e44ad': 987.77,
};

class BalaboomAudioManager {
  private ctx: AudioContext | null = null;
  private activeAudio: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private currentKey: string | null = null;
  private playSeq = 0;

  private listeners = new Set<VoiceListener>();
  private unlockListeners = new Set<UnlockListener>();

  private activeObjectStops: (() => void)[] = [];
  private ambientStops: (() => void)[] = [];
  private ambientWorldId: WorldId | null = null;
  private ambientMasterGain: GainNode | null = null;
  private ambientBaseGain = 0;

  private voiceBusy = false;
  private voiceIdleResolvers = new Set<() => void>();

  private volume = 0.75;
  private muted = false;
  private unlocked = false;

  private activeWorldId: WorldId | 'platform' = 'platform';
  private activeActivityId: string | null = null;
  private activeCalmMode = false;

  private serverStatus: AudioServerStatus | null = null;
  private statusPromise: Promise<AudioServerStatus | null> | null = null;
  private unavailableServerKeys = new Set<string>();

  private cacheCleanupPromise: Promise<void> | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.unlocked = window.localStorage.getItem(UNLOCK_STORAGE_KEY) === '1';
      } catch {
        this.unlocked = false;
      }
      this.cacheCleanupPromise = this.invalidateLegacyLabTtsCache();
      // Pre-fetch server TTS & public MP3 availability silently once
      void this.refreshServerStatus();

      // Passive first-gesture audio context unlock for mobile/tablet/desktop browsers
      const onFirstGesture = () => {
        void this.unlockAudio();
      };
      window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });
      window.addEventListener('keydown', onFirstGesture, { once: true, passive: true });
    }
  }

  private async invalidateLegacyLabTtsCache(): Promise<void> {
    const LAB_AUDIO_CACHE_VERSION_KEY = 'balaboom_lab_audio_cache_v10';
    try {
      if (window.localStorage.getItem(LAB_AUDIO_CACHE_VERSION_KEY) === '1') return;
      const db = await this.openDb();
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_TTS_CACHE, 'readwrite');
        const store = tx.objectStore(STORE_TTS_CACHE);
        const keysReq = store.getAllKeys();
        keysReq.onsuccess = () => {
          const allKeys = (keysReq.result as string[]) || [];
          allKeys.forEach((k) => {
            if (typeof k !== 'string') return;
            if (
              k.startsWith('robotics_2_02') ||
              k.startsWith('robotics_3_02') ||
              k.startsWith('robotics_4_02') ||
              k === 'robotics_coding_obstacle'
            ) {
              store.delete(k);
              return;
            }
            if (!k.startsWith('lab_')) return;
            const manifestEntry = AUDIO_MANIFEST_MAP[k];
            if (
              !manifestEntry ||
              manifestEntry.cueType === 'intro' ||
              manifestEntry.cueType === 'stage' ||
              manifestEntry.cueType === 'correct' ||
              manifestEntry.cueType === 'victory'
            ) {
              store.delete(k);
            }
          });
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
      window.localStorage.setItem(LAB_AUDIO_CACHE_VERSION_KEY, '1');
    } catch {
      // ignore IndexedDB / storage errors
    }
  }

  private openDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_TEACHER)) {
          db.createObjectStore(STORE_TEACHER, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(STORE_TTS_CACHE)) {
          db.createObjectStore(STORE_TTS_CACHE, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  public isAudioUnlocked(): boolean {
    return this.unlocked;
  }

  public subscribeUnlockState(fn: UnlockListener): () => void {
    this.unlockListeners.add(fn);
    return () => {
      this.unlockListeners.delete(fn);
    };
  }

  public async unlockAudio(): Promise<void> {
    const ctx = this.getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore resume rejection if triggered outside user gesture
      }
    }
    this.unlocked = true;
    try {
      window.localStorage.setItem(UNLOCK_STORAGE_KEY, '1');
    } catch {
      // ignore storage errors
    }
    this.unlockListeners.forEach((fn) => fn(true));
  }

  public setSettings(volume: number, muted: boolean): void {
    this.volume = Math.max(0, Math.min(1, volume));
    this.muted = muted;

    if (this.muted || this.volume <= 0.01) {
      this.stopAll();
      return;
    }

    if (this.activeAudio) {
      this.activeAudio.volume = this.getEffectiveVoiceVolume();
    }
    if (this.ambientMasterGain && this.ctx) {
      if (this.ambientWorldId === 'lab') {
        this.ambientBaseGain = Math.min(0.018, 0.016 * this.volume * (this.activeCalmMode ? 0.85 : 1));
      } else if (this.ambientWorldId === 'inclusive') {
        this.ambientBaseGain = Math.min(0.032, 0.03 * this.volume * (this.activeCalmMode ? 0.85 : 1));
      }
      const target = this.activeAudio ? this.ambientBaseGain * 0.35 : this.ambientBaseGain;
      this.ambientMasterGain.gain.setTargetAtTime(Math.max(0.0001, target), this.ctx.currentTime, 0.08);
    }
  }

  public setActiveContext(
    worldId: WorldId | 'platform',
    activityId: string | null = null,
    calmMode = false
  ): void {
    this.activeWorldId = worldId;
    this.activeActivityId = activityId;
    this.activeCalmMode = calmMode || worldId === 'inclusive';
  }

  private getEffectiveVoiceVolume(): number {
    if (this.muted) return 0;
    const isInclusive = this.activeWorldId === 'inclusive' || this.activeCalmMode;
    const scale = isInclusive ? 0.65 : 1;
    return Math.max(0, Math.min(1, this.volume * scale));
  }

  private getEffectiveSfxScale(): number {
    if (this.muted || this.volume <= 0.01) return 0;
    const isInclusive = this.activeWorldId === 'inclusive' || this.activeCalmMode;
    return this.volume * (isInclusive ? 0.45 : 1);
  }

  public subscribeVoiceState(fn: VoiceListener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  public isVoicePlaying(): boolean {
    return this.voiceBusy || Boolean(this.activeAudio && !this.activeAudio.paused);
  }

  public waitUntilVoiceIdle(timeoutMs = 15000): Promise<void> {
    if (!this.voiceBusy && !this.activeAudio) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        this.voiceIdleResolvers.delete(done);
        window.clearTimeout(timer);
        resolve();
      };
      const timer = window.setTimeout(done, timeoutMs);
      this.voiceIdleResolvers.add(done);
    });
  }

  private setVoiceBusy(busy: boolean): void {
    this.voiceBusy = busy;
    if (!busy && !this.activeAudio) {
      const pending = Array.from(this.voiceIdleResolvers);
      this.voiceIdleResolvers.clear();
      pending.forEach((fn) => fn());
    }
  }

  private emitVoiceState(playing: boolean, key: string | null): void {
    if (this.ambientMasterGain && this.ctx && this.ambientBaseGain > 0) {
      try {
        const ducked = playing ? this.ambientBaseGain * 0.32 : this.ambientBaseGain;
        this.ambientMasterGain.gain.setTargetAtTime(Math.max(0.0001, ducked), this.ctx.currentTime, 0.12);
      } catch {
        // ignore audio context transition errors
      }
    }
    this.listeners.forEach((fn) => fn(playing, key));
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctor) {
        this.ctx = new Ctor();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public async refreshServerStatus(): Promise<AudioServerStatus | null> {
    if (typeof fetch === 'undefined') return null;
    if (this.statusPromise) return this.statusPromise;

    this.statusPromise = fetch('/api/audio/status')
      .then(async (res) => {
        if (!res.ok) return null;
        const data = (await res.json()) as AudioServerStatus;
        this.serverStatus = data;
        return data;
      })
      .catch(() => null)
      .finally(() => {
        this.statusPromise = null;
      });

    return this.statusPromise;
  }

  public getCachedServerStatus(): AudioServerStatus | null {
    return this.serverStatus;
  }

  // Teacher manual MP3/WAV upload storage
  public async saveAudioFile(key: string, file: File): Promise<StoredAudioRecord> {
    const db = await this.openDb();
    const record: StoredAudioRecord = {
      key,
      fileName: file.name,
      mimeType: file.type || 'audio/mpeg',
      blob: file,
      updatedAt: Date.now(),
    };
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_TEACHER, 'readwrite');
      tx.objectStore(STORE_TEACHER).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error);
    });
  }

  private async getStoreRecord(storeName: string, key: string): Promise<StoredAudioRecord | null> {
    try {
      const db = await this.openDb();
      return new Promise((resolve) => {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).get(key);
        req.onsuccess = () => resolve((req.result as StoredAudioRecord) || null);
        req.onerror = () => resolve(null);
      });
    } catch {
      return null;
    }
  }

  private async putTtsCacheRecord(record: StoredAudioRecord): Promise<void> {
    try {
      const db = await this.openDb();
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_TTS_CACHE, 'readwrite');
        tx.objectStore(STORE_TTS_CACHE).put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
      // ignore IndexedDB cache write errors
    }
  }

  public async getAudioRecord(key: string): Promise<StoredAudioRecord | null> {
    return this.getStoreRecord(STORE_TEACHER, key);
  }

  public async listAudioKeys(): Promise<Record<string, string>> {
    try {
      const db = await this.openDb();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_TEACHER, 'readonly');
        const req = tx.objectStore(STORE_TEACHER).getAll();
        req.onsuccess = () => {
          const map: Record<string, string> = {};
          const items = (req.result as StoredAudioRecord[]) || [];
          items.forEach((item) => {
            map[item.key] = item.fileName;
          });
          resolve(map);
        };
        req.onerror = () => resolve({});
      });
    } catch {
      return {};
    }
  }

  public async listTtsCachedKeys(): Promise<string[]> {
    try {
      const db = await this.openDb();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_TTS_CACHE, 'readonly');
        const req = tx.objectStore(STORE_TTS_CACHE).getAllKeys();
        req.onsuccess = () => resolve((req.result as string[]) || []);
        req.onerror = () => resolve([]);
      });
    } catch {
      return [];
    }
  }

  public async deleteAudioFile(key: string): Promise<void> {
    try {
      const db = await this.openDb();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_TEACHER, 'readwrite');
        tx.objectStore(STORE_TEACHER).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
      // ignore
    }
  }

  public stopInstruction(): void {
    this.playSeq += 1;
    if (this.activeAudio) {
      this.activeAudio.pause();
      this.activeAudio.currentTime = 0;
      this.activeAudio = null;
    }
    if (this.activeObjectUrl) {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }
    this.currentKey = null;
    this.setVoiceBusy(false);
    this.emitVoiceState(false, null);
  }

  public stopObjectSound(): void {
    this.activeObjectStops.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore stopped nodes
      }
    });
    this.activeObjectStops = [];
  }

  public stopAmbient(): void {
    this.ambientStops.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore stopped nodes
      }
    });
    this.ambientStops = [];
    this.ambientWorldId = null;
    this.ambientMasterGain = null;
    this.ambientBaseGain = 0;
  }

  public stopAll(): void {
    this.stopInstruction();
    this.stopObjectSound();
    this.stopAmbient();
  }

  // Soft background ambient tone for Ерекше әлем & Зерттеушілер әлемі (ducks under speech)
  public startAmbient(worldId: WorldId, calm = false): void {
    if (this.muted || this.volume <= 0.01) {
      this.stopAmbient();
      return;
    }
    if (worldId !== 'inclusive' && worldId !== 'lab') {
      this.stopAmbient();
      return;
    }
    if (this.ambientWorldId === worldId && this.ambientStops.length > 0) {
      return;
    }

    this.stopAmbient();
    const ctx = this.getAudioContext();
    if (!ctx) return;

    this.ambientWorldId = worldId;
    const baseVol =
      worldId === 'lab'
        ? Math.min(0.018, 0.016 * this.volume * (calm ? 0.85 : 1))
        : Math.min(0.032, 0.03 * this.volume * (calm ? 0.85 : 1));
    this.ambientBaseGain = baseVol;

    const masterGain = ctx.createGain();
    this.ambientMasterGain = masterGain;
    const initialVol = this.activeAudio ? baseVol * 0.32 : baseVol;
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(Math.max(0.0002, initialVol), ctx.currentTime + 1.8);
    masterGain.connect(ctx.destination);

    if (worldId === 'lab') {
      // Soft magical crystalline laboratory ambiance (quiet warm pad + gentle shimmer)
      const freqs = [261.63, 392.0, 523.25, 659.25];
      const oscs: OscillatorNode[] = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        const chGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        chGain.gain.setValueAtTime(idx < 2 ? 0.36 : 0.14, ctx.currentTime);
        osc.connect(chGain);
        chGain.connect(masterGain);
        osc.start();
        return osc;
      });

      const shimmerNotes = [783.99, 1046.5, 987.77, 1318.5, 1046.5, 783.99];
      let noteIdx = 0;
      const timer = window.setInterval(() => {
        if (!this.ctx || this.ambientWorldId !== 'lab' || this.muted || this.volume <= 0.01) {
          return;
        }
        const c = this.ctx;
        const t = c.currentTime;
        const osc = c.createOscillator();
        const g = c.createGain();
        const note = shimmerNotes[noteIdx % shimmerNotes.length];
        noteIdx += 1;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.22, t + 0.18);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(t);
        osc.stop(t + 1.65);
      }, 2400);

      this.ambientStops.push(() => {
        window.clearInterval(timer);
        try {
          masterGain.gain.cancelScheduledValues(ctx.currentTime);
          masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
        } catch {
          // ignore
        }
        oscs.forEach((osc) => {
          try {
            osc.stop(ctx.currentTime + 0.25);
          } catch {
            // ignore
          }
        });
      });
      return;
    }

    const freqs = [220, 277.18, 329.63]; // Soft warm A major calming triad for inclusive world
    const oscs: OscillatorNode[] = freqs.map((f, idx) => {
      const osc = ctx.createOscillator();
      const chGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      chGain.gain.setValueAtTime(idx === 0 ? 0.45 : 0.28, ctx.currentTime);
      osc.connect(chGain);
      chGain.connect(masterGain);
      osc.start();
      return osc;
    });

    this.ambientStops.push(() => {
      try {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
      } catch {
        // ignore
      }
      oscs.forEach((osc) => {
        try {
          osc.stop(ctx.currentTime + 0.25);
        } catch {
          // ignore
        }
      });
    });
  }

  private async resolveAudioBlob(key: string): Promise<Blob | null> {
    if (this.cacheCleanupPromise) {
      await this.cacheCleanupPromise;
    }

    // 1. Teacher-uploaded file in IndexedDB
    const teacherRecord = await this.getStoreRecord(STORE_TEACHER, key);
    if (teacherRecord?.blob) return teacherRecord.blob;

    // 2. Client TTS cache in IndexedDB
    const cachedTts = await this.getStoreRecord(STORE_TTS_CACHE, key);
    if (cachedTts?.blob) return cachedTts.blob;

    const entry = AUDIO_MANIFEST_MAP[key];
    if (!entry || this.unavailableServerKeys.has(key)) {
      return null;
    }

    const status = this.serverStatus || (await this.refreshServerStatus());
    const hasPublic = status?.publicAudioKeys.includes(key) ?? false;
    const hasDiskCache = status?.cachedKeys.includes(key) ?? false;

    const isManualOnlyLabCue =
      entry.worldId === 'lab' &&
      (entry.cueType === 'intro' ||
        entry.cueType === 'stage' ||
        entry.cueType === 'correct' ||
        entry.cueType === 'victory');

    // 3. Real MP3 in /public/audio or server disk cache
    if (hasPublic || hasDiskCache) {
      try {
        const res = await fetch(`/api/audio/file/${encodeURIComponent(key)}?v=10`, {
          cache: 'no-store',
        });
        if (res.ok) {
          const blob = await res.blob();
          await this.putTtsCacheRecord({
            key,
            fileName: entry.fileName,
            mimeType: blob.type || 'audio/mpeg',
            blob,
            updatedAt: Date.now(),
          });
          return blob;
        }
      } catch {
        // fall through to TTS synthesis
      }
    }

    // 4. Live Gemini TTS synthesis on backend if GEMINI_API_KEY is configured
    // Skip auto-synthesis for lab task/reward cues so user-uploaded audio is used instead
    if (status?.geminiTtsAvailable && !isManualOnlyLabCue) {
      try {
        const res = await fetch('/api/audio/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key }),
        });
        if (res.ok) {
          const blob = await res.blob();
          await this.putTtsCacheRecord({
            key,
            fileName: entry.fileName,
            mimeType: blob.type || 'audio/mpeg',
            blob,
            updatedAt: Date.now(),
          });
          return blob;
        }
      } catch {
        // ignore network issues gracefully
      }
    }

    this.unavailableServerKeys.add(key);
    return null;
  }

  public async prewarmAudioKey(key: string): Promise<boolean> {
    if (!AUDIO_MANIFEST_MAP[key]) return false;
    this.unavailableServerKeys.delete(key);
    const blob = await this.resolveAudioBlob(key);
    return Boolean(blob);
  }

  private async playBlobInternal(
    key: string,
    blob: Blob,
    seq: number
  ): Promise<{ hasRealAudio: boolean }> {
    if (seq !== this.playSeq || this.muted) {
      return { hasRealAudio: false };
    }
    try {
      const url = URL.createObjectURL(blob);
      this.activeObjectUrl = url;
      const audio = new Audio(url);
      audio.volume = this.getEffectiveVoiceVolume();
      this.activeAudio = audio;
      this.currentKey = key;

      audio.addEventListener('play', () => {
        if (seq === this.playSeq) {
          this.emitVoiceState(true, key);
        }
      });
      audio.addEventListener('ended', () => {
        if (seq === this.playSeq) {
          this.stopInstruction();
        }
      });
      audio.addEventListener('pause', () => {
        if (this.currentKey === key) {
          this.emitVoiceState(false, null);
        }
      });
      audio.addEventListener('error', () => {
        if (seq === this.playSeq) {
          this.stopInstruction();
        }
      });

      await audio.play();
      return { hasRealAudio: true };
    } catch {
      if (seq === this.playSeq) {
        this.stopInstruction();
      }
      return { hasRealAudio: false };
    }
  }

  public async playInstruction(key: string): Promise<{ hasRealAudio: boolean }> {
    this.stopInstruction();
    this.stopObjectSound();
    const seq = this.playSeq;

    if (this.muted || this.volume <= 0.01) {
      return { hasRealAudio: false };
    }

    this.setVoiceBusy(true);
    const blob = await this.resolveAudioBlob(key);
    if (seq !== this.playSeq) {
      return { hasRealAudio: false };
    }

    if (blob) {
      return this.playBlobInternal(key, blob, seq);
    }

    const entry = AUDIO_MANIFEST_MAP[key];
    const calm = entry?.calm ?? this.activeCalmMode;
    this.playChime('prompt', calm);
    this.setVoiceBusy(false);
    this.emitVoiceState(false, null);
    return { hasRealAudio: false };
  }

  public async playGameCue(
    activityId: string,
    cueType: 'intro' | 'correct' | 'retry' | 'victory'
  ): Promise<{ hasRealAudio: boolean }> {
    const key = getCueKey(activityId, cueType);
    const entry = AUDIO_MANIFEST_MAP[key];
    const calm = entry?.calm ?? this.activeCalmMode;

    if (cueType === 'victory') {
      this.playVictoryFanfare(
        (entry?.worldId && entry.worldId !== 'platform'
          ? entry.worldId
          : this.activeWorldId !== 'platform'
          ? this.activeWorldId
          : 'lab'),
        activityId,
        calm
      );
      // Delay celebration voice slightly so fanfare sparkles cleanly first without clashing
      this.stopInstruction();
      const seq = this.playSeq;
      if (this.muted || this.volume <= 0.01) return { hasRealAudio: false };

      this.setVoiceBusy(true);
      const blob = await this.resolveAudioBlob(key);
      if (!blob || seq !== this.playSeq) {
        if (seq === this.playSeq) this.setVoiceBusy(false);
        return { hasRealAudio: false };
      }

      const waitMs = calm ? 520 : 620;
      await new Promise((r) => window.setTimeout(r, waitMs));
      if (seq !== this.playSeq) return { hasRealAudio: false };
      return this.playBlobInternal(key, blob, seq);
    }

    if (cueType === 'correct') {
      this.playChime('success', calm);
      this.stopInstruction();
      const seq = this.playSeq;
      if (this.muted || this.volume <= 0.01) return { hasRealAudio: false };
      this.setVoiceBusy(true);
      const blob = await this.resolveAudioBlob(key);
      if (!blob || seq !== this.playSeq) {
        if (seq === this.playSeq) this.setVoiceBusy(false);
        return { hasRealAudio: false };
      }
      await new Promise((r) => window.setTimeout(r, 240));
      if (seq !== this.playSeq) return { hasRealAudio: false };
      return this.playBlobInternal(key, blob, seq);
    }

    if (cueType === 'retry') {
      this.playChime('retry', calm);
      // Play gentle spoken Kazakh encouragement in lab and in «Роботқа жол көрсет»
      const speakRetry =
        entry?.worldId === 'lab' ||
        activityId === 'robotics_2_02' ||
        activityId === 'robotics_3_02' ||
        activityId === 'robotics_4_02';
      if (speakRetry) {
        this.stopInstruction();
        const seq = this.playSeq;
        if (this.muted || this.volume <= 0.01) return { hasRealAudio: false };
        this.setVoiceBusy(true);
        const blob = await this.resolveAudioBlob(key);
        if (!blob || seq !== this.playSeq) {
          if (seq === this.playSeq) this.setVoiceBusy(false);
          return { hasRealAudio: false };
        }
        await new Promise((r) => window.setTimeout(r, 220));
        if (seq !== this.playSeq) return { hasRealAudio: false };
        return this.playBlobInternal(key, blob, seq);
      }
      return { hasRealAudio: false };
    }

    return this.playInstruction(key);
  }

  // Play distinct pleasant tone per chosen color in Жоғалған түсті тап & color games
  public playColorNote(hexOrIndex: string | number, calm = false): void {
    const sfxScale = this.getEffectiveSfxScale();
    if (sfxScale <= 0) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    let freq = 587.33;
    if (typeof hexOrIndex === 'number') {
      freq = RAINBOW_FREQUENCIES[Math.abs(hexOrIndex) % RAINBOW_FREQUENCIES.length];
    } else {
      freq = COLOR_PITCH_MAP[hexOrIndex.toLowerCase()] ?? 622.25;
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const oscOver = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseGain = (calm ? 0.075 : 0.14) * sfxScale;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    oscOver.type = 'triangle';
    oscOver.frequency.setValueAtTime(freq * 2, now);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.22, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, baseGain), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    osc.connect(gain);
    oscOver.connect(overGain);
    overGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    oscOver.start(now);
    osc.stop(now + 0.36);
    oscOver.stop(now + 0.36);
  }

  // Ascending 7-note musical chime for Кемпірқосақты құрастыр
  public playRainbowNote(bandOrder: number, calm = false): void {
    const idx = Math.max(0, Math.min(RAINBOW_FREQUENCIES.length - 1, bandOrder - 1));
    const sfxScale = this.getEffectiveSfxScale();
    if (sfxScale <= 0) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const f = RAINBOW_FREQUENCIES[idx];
    const baseGain = (calm ? 0.08 : 0.15) * sfxScale;

    [f, f * 1.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.045);
      gain.gain.setValueAtTime(0.0001, now + i * 0.045);
      gain.gain.exponentialRampToValueAtTime(
        Math.max(0.001, baseGain * (i === 0 ? 1 : 0.55)),
        now + i * 0.045 + 0.02
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.4);
    });
  }

  public playRainbowCompleteFanfare(calm = false): void {
    const sfxScale = this.getEffectiveSfxScale();
    if (sfxScale <= 0) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const baseGain = (calm ? 0.075 : 0.14) * sfxScale;

    RAINBOW_FREQUENCIES.forEach((f, idx) => {
      const t = idx * 0.095;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + t);
      gain.gain.setValueAtTime(0.0001, now + t);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, baseGain), now + t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + 0.45);
    });
  }

  // Distinct per-world celebratory victory fanfares
  public playVictoryFanfare(
    worldId: WorldId = this.activeWorldId === 'platform' ? 'lab' : this.activeWorldId,
    activityId?: string,
    calm = false
  ): void {
    const sfxScale = this.getEffectiveSfxScale();
    if (sfxScale <= 0) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    if (activityId === 'colors_4_03') {
      this.playRainbowCompleteFanfare(calm);
      return;
    }

    const now = ctx.currentTime;
    const isInclusive = worldId === 'inclusive' || calm;
    const baseGain = (isInclusive ? 0.065 : 0.14) * sfxScale;

    const schedule = (
      notes: { freq: number; offset: number; dur: number; wave?: OscillatorType; vol?: number }[]
    ) => {
      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = n.wave || 'triangle';
        osc.frequency.setValueAtTime(n.freq, now + n.offset);
        gain.gain.setValueAtTime(0.0001, now + n.offset);
        gain.gain.exponentialRampToValueAtTime(
          Math.max(0.001, baseGain * (n.vol ?? 1)),
          now + n.offset + (isInclusive ? 0.05 : 0.02)
        );
        gain.gain.exponentialRampToValueAtTime(0.0001, now + n.offset + n.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + n.offset);
        osc.stop(now + n.offset + n.dur + 0.04);
      });
    };

    switch (worldId) {
      case 'lab': // Magical sparkling laboratory discovery chime
        schedule([
          { freq: 523.25, offset: 0, dur: 0.16, wave: 'sine' },
          { freq: 659.25, offset: 0.09, dur: 0.18, wave: 'triangle' },
          { freq: 783.99, offset: 0.18, dur: 0.2, wave: 'triangle' },
          { freq: 1046.5, offset: 0.27, dur: 0.26, wave: 'sine' },
          { freq: 1318.5, offset: 0.36, dur: 0.45, wave: 'sine', vol: 0.9 },
        ]);
        break;

      case 'colors': // Cheerful creative marimba melody
        schedule([
          { freq: 587.33, offset: 0, dur: 0.14, wave: 'triangle' },
          { freq: 739.99, offset: 0.1, dur: 0.14, wave: 'triangle' },
          { freq: 880.0, offset: 0.2, dur: 0.18, wave: 'triangle' },
          { freq: 1174.66, offset: 0.31, dur: 0.45, wave: 'sine' },
        ]);
        break;

      case 'nature': // Warm pastoral nature chime + high trill
        schedule([
          { freq: 392.0, offset: 0, dur: 0.18, wave: 'sine' },
          { freq: 493.88, offset: 0.11, dur: 0.18, wave: 'sine' },
          { freq: 587.33, offset: 0.22, dur: 0.22, wave: 'triangle' },
          { freq: 783.99, offset: 0.34, dur: 0.45, wave: 'sine' },
        ]);
        break;

      case 'robotics': // Clean sci-fi power-up arpeggio
        schedule([
          { freq: 440.0, offset: 0, dur: 0.12, wave: 'triangle' },
          { freq: 554.37, offset: 0.08, dur: 0.12, wave: 'triangle' },
          { freq: 659.25, offset: 0.16, dur: 0.14, wave: 'triangle' },
          { freq: 880.0, offset: 0.25, dur: 0.42, wave: 'sine' },
        ]);
        break;

      case 'smart': // Crisp puzzle-solved chime chord
        schedule([
          { freq: 523.25, offset: 0, dur: 0.15, wave: 'triangle' },
          { freq: 659.25, offset: 0.09, dur: 0.15, wave: 'triangle' },
          { freq: 783.99, offset: 0.18, dur: 0.16, wave: 'triangle' },
          { freq: 987.77, offset: 0.27, dur: 0.22, wave: 'sine' },
          { freq: 1046.5, offset: 0.37, dur: 0.44, wave: 'sine' },
        ]);
        break;

      case 'inclusive': // Extra-gentle, low, unhurried soft glow
        schedule([
          { freq: 329.63, offset: 0, dur: 0.35, wave: 'sine', vol: 0.8 },
          { freq: 440.0, offset: 0.22, dur: 0.4, wave: 'sine', vol: 0.85 },
          { freq: 523.25, offset: 0.45, dur: 0.55, wave: 'sine', vol: 0.9 },
        ]);
        break;
    }
  }

  public playChime(
    type: 'tap' | 'prompt' | 'success' | 'retry' | 'celebrate',
    calm = false
  ): void {
    const sfxScale = this.getEffectiveSfxScale();
    if (sfxScale <= 0) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const world = this.activeWorldId === 'platform' ? 'lab' : this.activeWorldId;
    const isInclusive = calm || world === 'inclusive';
    const now = ctx.currentTime;
    const baseGain = (isInclusive ? 0.07 : 0.14) * sfxScale;

    const playNote = (
      freq: number,
      startOffset: number,
      duration: number,
      wave: OscillatorType = 'sine',
      volScale = 1
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isInclusive ? 'sine' : wave;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(
        Math.max(0.001, baseGain * volScale),
        now + startOffset + (isInclusive ? 0.04 : 0.018)
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (type === 'tap') {
      if (world === 'robotics') {
        playNote(620, 0, 0.06, 'triangle', 0.55);
        playNote(820, 0.03, 0.06, 'sine', 0.45);
      } else if (world === 'nature') {
        playNote(587.33, 0, 0.11, 'sine', 0.6);
      } else if (world === 'colors') {
        playNote(659.25, 0, 0.12, 'triangle', 0.65);
      } else if (world === 'smart') {
        playNote(493.88, 0, 0.09, 'triangle', 0.6);
      } else if (world === 'inclusive') {
        playNote(392.0, 0, 0.16, 'sine', 0.5);
      } else {
        playNote(523.25, 0, 0.1, 'sine', 0.65);
      }
    } else if (type === 'prompt') {
      if (isInclusive) {
        playNote(349.23, 0, 0.22, 'sine', 0.55);
        playNote(440.0, 0.18, 0.26, 'sine', 0.6);
      } else {
        playNote(440, 0, 0.14, 'triangle', 0.6);
        playNote(554.37, 0.11, 0.18, 'triangle', 0.65);
      }
    } else if (type === 'success') {
      if (world === 'lab') {
        playNote(587.33, 0, 0.14, 'sine', 0.85);
        playNote(783.99, 0.08, 0.16, 'triangle', 0.9);
        playNote(1046.5, 0.17, 0.3, 'sine', 0.95);
      } else if (world === 'robotics') {
        playNote(440.0, 0, 0.1, 'triangle', 0.85);
        playNote(659.25, 0.07, 0.14, 'triangle', 0.9);
        playNote(880.0, 0.16, 0.24, 'sine', 0.95);
      } else if (isInclusive) {
        playNote(392.0, 0, 0.24, 'sine', 0.7);
        playNote(493.88, 0.15, 0.28, 'sine', 0.75);
      } else {
        playNote(523.25, 0, 0.18, 'triangle', 0.85);
        playNote(659.25, 0.1, 0.18, 'triangle', 0.9);
        playNote(783.99, 0.2, 0.32, 'sine', 1.0);
      }
    } else if (type === 'celebrate') {
      this.playVictoryFanfare(world, this.activeActivityId || undefined, isInclusive);
    } else if (type === 'retry') {
      // Soft non-punishing marimba/sine nudge — never a harsh buzzer
      playNote(392.0, 0, 0.18, 'sine', 0.45);
      playNote(440.0, 0.14, 0.22, 'sine', 0.5);
    }
  }

  // Distinct gentle acoustic synthesis for animals, nature & world SFX
  public playObjectSound(soundType: string, calm = false): number {
    this.stopObjectSound();
    const sfxScale = this.getEffectiveSfxScale();
    if (sfxScale <= 0) return 0;
    const ctx = this.getAudioContext();
    if (!ctx) return 0;

    const now = ctx.currentTime;
    const baseGain = (calm ? 0.11 : 0.19) * sfxScale;

    const tone = (
      startFreq: number,
      endFreq: number,
      startOffset: number,
      dur: number,
      type: OscillatorType = 'triangle',
      volMul = 1
    ) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, now + startOffset);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + startOffset + dur);
      g.gain.setValueAtTime(0.001, now + startOffset);
      g.gain.linearRampToValueAtTime(Math.max(0.002, baseGain * volMul), now + startOffset + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur + 0.03);
      this.activeObjectStops.push(() => {
        osc.stop();
        osc.disconnect();
      });
    };

    const createNoiseBuffer = (durationSec: number) => {
      const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.18 * white) / 1.18;
        lastOut = data[i];
      }
      return buffer;
    };

    switch (soundType) {
      case 'cat': // Мысық – мияулау
        tone(520, 760, 0, 0.2, 'sine');
        tone(760, 410, 0.2, 0.34, 'sine');
        tone(540, 740, 0.72, 0.18, 'sine', 0.85);
        tone(740, 420, 0.9, 0.3, 'sine', 0.85);
        return 1250;

      case 'dog': // Ит – үру
        tone(310, 165, 0, 0.15, 'triangle');
        tone(335, 175, 0.24, 0.16, 'triangle');
        tone(315, 170, 0.62, 0.15, 'triangle', 0.9);
        return 850;

      case 'cow': // Сиыр – мөңіреу
        tone(145, 168, 0, 0.42, 'sawtooth', 0.65);
        tone(168, 128, 0.42, 0.48, 'triangle', 0.85);
        return 950;

      case 'sheep': // Қой – маңырау
        tone(285, 340, 0, 0.12, 'sawtooth', 0.55);
        tone(340, 260, 0.12, 0.14, 'sawtooth', 0.55);
        tone(320, 250, 0.27, 0.14, 'triangle', 0.65);
        tone(290, 240, 0.55, 0.24, 'triangle', 0.6);
        return 850;

      case 'horse': // Жылқы – кісінеу
        tone(680, 920, 0, 0.14, 'sawtooth', 0.55);
        tone(880, 560, 0.15, 0.18, 'triangle', 0.65);
        tone(740, 420, 0.34, 0.26, 'triangle', 0.6);
        tone(560, 310, 0.62, 0.28, 'sine', 0.55);
        return 950;

      case 'duck': // Үйрек – бақ-бақ
        tone(430, 290, 0, 0.13, 'sawtooth', 0.7);
        tone(440, 295, 0.2, 0.13, 'sawtooth', 0.7);
        tone(425, 285, 0.5, 0.14, 'sawtooth', 0.65);
        return 700;

      case 'frog': // Бақа – қурр-қурр
        tone(190, 340, 0, 0.14, 'sawtooth', 0.6);
        tone(210, 370, 0.16, 0.15, 'sawtooth', 0.6);
        tone(195, 360, 0.52, 0.14, 'sawtooth', 0.6);
        tone(215, 385, 0.68, 0.15, 'sawtooth', 0.6);
        return 900;

      case 'bird': // Құс – сайрау
        tone(1350, 2050, 0, 0.09, 'sine', 0.9);
        tone(1750, 2350, 0.11, 0.09, 'sine', 0.9);
        tone(1500, 2200, 0.28, 0.11, 'sine', 0.95);
        tone(1850, 1450, 0.42, 0.12, 'sine', 0.85);
        tone(1400, 2150, 0.7, 0.1, 'sine', 0.9);
        tone(1800, 2450, 0.84, 0.12, 'sine', 0.9);
        return 1050;

      case 'butterfly': // Көбелек – жеңіл қанат қағуы
        tone(784, 1046.5, 0, 0.11, 'sine', 0.45);
        tone(1046.5, 1318.5, 0.11, 0.13, 'sine', 0.45);
        tone(880, 1174.6, 0.24, 0.14, 'sine', 0.4);
        return 420;

      case 'water': // Судың сылдыры
        [0, 0.12, 0.24, 0.36].forEach((offset, i) => {
          const base = 760 + i * 165;
          tone(base, base * 1.35, offset, 0.09, 'sine', 0.65);
        });
        return 500;

      case 'leaf': {
        // Жапырақ сыбдыры
        const dur = 0.6;
        const src = ctx.createBufferSource();
        src.buffer = createNoiseBuffer(dur);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2200, now);
        bp.Q.setValueAtTime(1.5, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(baseGain * 0.9, now + 0.1);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(now);
        src.stop(now + dur + 0.04);
        this.activeObjectStops.push(() => {
          src.stop();
          src.disconnect();
        });
        return 620;
      }

      case 'rain': {
        const dur = 2.15;
        const src = ctx.createBufferSource();
        src.buffer = createNoiseBuffer(dur);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1600, now);
        bp.Q.setValueAtTime(0.7, now);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(baseGain * 1.45, now + 0.25);
        g.gain.setValueAtTime(baseGain * 1.45, now + dur - 0.35);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(now);
        src.stop(now + dur + 0.05);
        this.activeObjectStops.push(() => {
          src.stop();
          src.disconnect();
        });

        const dropTimes = [0.08, 0.22, 0.37, 0.51, 0.68, 0.84, 1.02, 1.18, 1.33, 1.5, 1.66, 1.82];
        dropTimes.forEach((t, idx) => {
          const f = 980 + ((idx * 173) % 620);
          tone(f, f * 0.68, t, 0.075, 'sine', 0.48);
        });
        return 2150;
      }

      case 'wind': {
        const dur = 2.35;
        const src = ctx.createBufferSource();
        src.buffer = createNoiseBuffer(dur);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.setValueAtTime(4.2, now);
        bp.frequency.setValueAtTime(240, now);
        bp.frequency.exponentialRampToValueAtTime(640, now + 0.72);
        bp.frequency.exponentialRampToValueAtTime(290, now + 1.35);
        bp.frequency.exponentialRampToValueAtTime(560, now + 1.85);
        bp.frequency.exponentialRampToValueAtTime(210, now + dur);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(baseGain * 1.85, now + 0.45);
        g.gain.linearRampToValueAtTime(baseGain * 1.15, now + 1.25);
        g.gain.linearRampToValueAtTime(baseGain * 1.7, now + 1.75);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(now);
        src.stop(now + dur + 0.05);
        this.activeObjectStops.push(() => {
          src.stop();
          src.disconnect();
        });
        return 2350;
      }

      case 'labHide':
        tone(659.25, 440.0, 0, 0.14, 'sine', 0.65);
        tone(440.0, 329.63, 0.1, 0.16, 'triangle', 0.55);
        return 280;

      case 'labReveal':
        tone(440.0, 659.25, 0, 0.12, 'sine', 0.65);
        tone(659.25, 880.0, 0.09, 0.18, 'triangle', 0.65);
        return 300;

      case 'labSparkle':
        tone(783.99, 1046.5, 0, 0.12, 'sine', 0.65);
        tone(1046.5, 1318.5, 0.08, 0.16, 'sine', 0.65);
        tone(1318.5, 1567.98, 0.16, 0.24, 'sine', 0.55);
        return 420;

      case 'bell':
        tone(880, 880, 0, 0.4, 'sine');
        tone(1320, 1320, 0.05, 0.35, 'sine');
        return 480;

      case 'robotStep':
        tone(340, 460, 0, 0.08, 'triangle', 0.7);
        tone(680, 740, 0.03, 0.06, 'sine', 0.45);
        return 110;

      case 'robotStart':
        tone(440, 660, 0, 0.1, 'triangle', 0.75);
        tone(660, 880, 0.07, 0.14, 'sine', 0.75);
        return 220;

      case 'robotBlocked':
        tone(320, 175, 0, 0.16, 'triangle', 0.75);
        tone(220, 145, 0.12, 0.18, 'sine', 0.65);
        return 320;

      case 'robotGoal':
        tone(587.33, 783.99, 0, 0.12, 'triangle', 0.8);
        tone(783.99, 1046.5, 0.08, 0.16, 'sine', 0.85);
        tone(1046.5, 1318.5, 0.16, 0.24, 'sine', 0.8);
        return 400;

      default:
        this.playChime('prompt', calm);
        return 400;
    }
  }

  public playRobotDirectionTone(
    dir: 'up' | 'down' | 'left' | 'right' | 'undo' | 'reset',
    calm = false
  ): void {
    const sfxScale = this.getEffectiveSfxScale();
    if (sfxScale <= 0) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const baseGain = (calm ? 0.07 : 0.13) * sfxScale;

    const blip = (f1: number, f2: number, dur = 0.09, wave: OscillatorType = 'triangle') => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(f1, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(80, f2), now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, baseGain), now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    };

    switch (dir) {
      case 'up':
        blip(587.33, 783.99, 0.09);
        break;
      case 'down':
        blip(523.25, 392.0, 0.09);
        break;
      case 'left':
        blip(493.88, 440.0, 0.085);
        break;
      case 'right':
        blip(523.25, 659.25, 0.085);
        break;
      case 'undo':
        blip(440.0, 329.63, 0.08, 'sine');
        break;
      case 'reset':
        blip(493.88, 293.66, 0.11, 'sine');
        break;
    }
  }

  public playRobotStep(stepNumber: number, calm = false): void {
    const sfxScale = this.getEffectiveSfxScale();
    if (sfxScale <= 0) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const scale = [440, 493.88, 554.37, 659.25, 739.99, 880, 987.77, 1046.5];
    const freq = scale[Math.max(0, (stepNumber - 1) % scale.length)];
    const now = ctx.currentTime;
    const baseGain = (calm ? 0.07 : 0.13) * sfxScale;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 0.85, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.05);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, baseGain), now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playRobotPathReady(calm = false): void {
    const sfxScale = this.getEffectiveSfxScale();
    if (sfxScale <= 0) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const baseGain = (calm ? 0.06 : 0.11) * sfxScale;
    [659.25, 880.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.065);
      gain.gain.setValueAtTime(0.0001, now + i * 0.065);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, baseGain), now + i * 0.065 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.065 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.2);
    });
  }
}

export const audioManager = new BalaboomAudioManager();
