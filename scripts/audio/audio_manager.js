// AudioManager — Real offline WAV ambience/BGM/SFX playback with WebAudio fallback, ducking & 5 volume channels
const BIOME_AUDIO = {
  KaalvanVillage: 'assets/audio/amb_kaalvan.wav',
  WhisperingForest: 'assets/audio/amb_forest.wav',
  ForgottenMansion: 'assets/audio/amb_mansion.wav',
  AncientTemple: 'assets/audio/amb_temple.wav',
  EchoChamber: 'assets/audio/amb_echo.wav',
};

export class AudioManager {
  constructor() {
    this.volumes = { master: 1, music: 0.55, sfx: 0.9, ambient: 0.72, dialogue: 1 };
    this.muted = false;
    this.ambientDuck = 1;
    this.activeBiome = 'KaalvanVillage';
    this._ctx = null;
    this._ambEl = null;
    this._bgmEl = null;
    this._stepTimer = 0;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this._ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this._ctx = new AC();
    }
    if (this._ctx?.state === 'suspended') {
      this._ctx.resume().catch(() => {});
    }
    return this._ctx;
  }

  setVolumes(partial = {}) {
    for (const k of ['master', 'music', 'sfx', 'ambient', 'dialogue']) {
      if (typeof partial[k] === 'number') {
        this.volumes[k] = Math.max(0, Math.min(1, partial[k]));
      }
    }
    this._syncMediaVolumes();
  }

  setMuted(muted) {
    this.muted = !!muted;
    this._syncMediaVolumes();
  }

  setAmbientDuck(mult) {
    this.ambientDuck = Math.max(0, Math.min(1, mult));
    this._syncMediaVolumes();
  }

  getEffectiveVolume(category) {
    if (this.muted) return 0;
    const cat = this.volumes[category] ?? this.volumes.sfx;
    const duck = (category === 'ambient' || category === 'music') ? this.ambientDuck : 1;
    return Math.max(0, Math.min(1, this.volumes.master * cat * duck));
  }

  _syncMediaVolumes() {
    if (this._ambEl) this._ambEl.volume = this.getEffectiveVolume('ambient');
    if (this._bgmEl) this._bgmEl.volume = this.getEffectiveVolume('music');
  }

  setBiome(biomeName) {
    this.activeBiome = biomeName;
    if (typeof Audio === 'undefined') return;
    const src = BIOME_AUDIO[biomeName] || BIOME_AUDIO.KaalvanVillage;
    try {
      if (!this._ambEl) {
        this._ambEl = new Audio(src);
        this._ambEl.loop = true;
      } else if (!this._ambEl.src.endsWith(src)) {
        this._ambEl.pause();
        this._ambEl.src = src;
      }
      this._ambEl.volume = this.getEffectiveVolume('ambient');
      this._ambEl.play().catch(() => {});

      if (!this._bgmEl) {
        this._bgmEl = new Audio('assets/audio/bgm_mystery.wav');
        this._bgmEl.loop = true;
      }
      this._bgmEl.volume = this.getEffectiveVolume('music');
      this._bgmEl.play().catch(() => {});
    } catch {
      this.ensureContext();
    }
  }

  _playWav(path, category = 'sfx', fallbackHz = 440, fallbackDur = 0.12) {
    const vol = this.getEffectiveVolume(category);
    if (vol <= 0.001) return;
    if (typeof Audio !== 'undefined') {
      try {
        const a = new Audio(path);
        a.volume = vol;
        a.play().catch(() => this._toneFallback(fallbackHz, fallbackDur, vol));
        return;
      } catch {}
    }
    this._toneFallback(fallbackHz, fallbackDur, vol);
  }

  _toneFallback(hz, dur, vol) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.value = hz;
    g.gain.setValueAtTime(vol * 0.15, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur + 0.02);
  }

  updateFootsteps(dt, speed, surface = 'dirt') {
    if (speed < 0.6) {
      this._stepTimer = 0.18;
      return;
    }
    this._stepTimer -= dt;
    if (this._stepTimer <= 0) {
      const interval = speed > 4.6 ? 0.30 : 0.48;
      this._stepTimer = interval;
      const safe = ['dirt', 'wood', 'stone'].includes(surface) ? surface : 'dirt';
      this._playWav(`assets/audio/sfx_footstep_${safe}.wav`, 'sfx', 140, 0.08);
    }
  }

  playBellChime() { this._playWav('assets/audio/sfx_bell.wav', 'sfx', 220, 1.4); }
  playDoorSound() { this._playWav('assets/audio/sfx_door.wav', 'sfx', 180, 0.5); }
  playPickupChime() { this._playWav('assets/audio/sfx_pickup.wav', 'sfx', 523, 0.45); }
  playPuzzleSolved() { this._playWav('assets/audio/sfx_puzzle_solve.wav', 'sfx', 440, 0.8); }
  playRecordingStatic() { this._playWav('assets/audio/sfx_recording_static.wav', 'dialogue', 190, 0.9); }
  playUiTick() { this._playWav('assets/audio/sfx_ui_click.wav', 'sfx', 600, 0.06); }
}
