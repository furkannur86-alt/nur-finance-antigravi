/**
 * NUR FINANCE — Broadcast Theme & Sonar Audio Engine
 * Procedural Web Audio API synthesizer for 24/7 royalty-free Lo-Fi ambient music,
 * high-impact Breaking News sonar alarms, and anchor voice auto-ducking.
 */

export interface BroadcastThemeOptions {
  bpm?: number; // Default 80
  ambientGain?: number; // Default 0.12 (-18dB)
  duckedGain?: number; // Default 0.03 (-30dB)
}

export type BroadcastAudioState = "STOPPED" | "AMBIENT_PLAYING" | "SONAR_ALARM" | "ANCHOR_SPEAKING";

export class BroadcastThemeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGainNode: GainNode | null = null;
  private ambientInterval: ReturnType<typeof setInterval> | null = null;
  private currentState: BroadcastAudioState = "STOPPED";
  private isMuted: boolean = false;
  private bpm: number;
  private ambientGainLevel: number;
  private duckedGainLevel: number;

  constructor(options: BroadcastThemeOptions = {}) {
    this.bpm = options.bpm ?? 80;
    this.ambientGainLevel = options.ambientGain ?? 0.12;
    this.duckedGainLevel = options.duckedGain ?? 0.03;
  }

  private initContext() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.ambientGainNode = this.ctx.createGain();

        this.masterGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
        this.ambientGainNode.gain.setValueAtTime(this.ambientGainLevel, this.ctx.currentTime);

        this.ambientGainNode.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
      }
    }
  }

  public getState(): BroadcastAudioState {
    return this.currentState;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : 1, this.ctx.currentTime);
    }
  }

  /**
   * Starts the 24/7 Procedural Lo-Fi Ambient Finance Loop.
   * Chords cycle between Dm9, Gm7, BbMaj7, and Am7 with warm low-pass filters.
   */
  public startAmbientLoop() {
    if (this.currentState === "AMBIENT_PLAYING") return;
    this.initContext();
    if (!this.ctx || !this.ambientGainNode) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    this.currentState = "AMBIENT_PLAYING";
    this.ambientGainNode.gain.setValueAtTime(this.ambientGainLevel, this.ctx.currentTime);

    // Warm chord progression (Frequencies in Hz: Dm9, Bbmaj7, Gm7, Am7)
    const chordProgressions = [
      [146.83, 220.0, 261.63, 329.63], // D3, A3, C4, E4 (Dm9)
      [116.54, 174.61, 233.08, 293.66], // Bb2, F3, Bb3, D4 (BbMaj7)
      [98.0, 146.83, 220.0, 261.63], // G2, D3, A3, C4 (Gm7)
      [110.0, 164.81, 220.0, 261.63], // A2, E3, A3, C4 (Am7)
    ];

    let chordIndex = 0;
    const beatMs = (60 / this.bpm) * 1000 * 4; // 4 beats per bar

    const playNextChord = () => {
      if (this.currentState !== "AMBIENT_PLAYING" && this.currentState !== "ANCHOR_SPEAKING") {
        return;
      }
      if (!this.ctx || !this.ambientGainNode || this.isMuted) return;

      const now = this.ctx.currentTime;
      const notes = chordProgressions[chordIndex % chordProgressions.length];
      chordIndex++;

      notes.forEach((freq) => {
        if (!this.ctx || !this.ambientGainNode) return;
        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);

        // Low-pass warmth
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(750, now);

        // Envelope: soft attack, long release
        noteGain.gain.setValueAtTime(0.001, now);
        noteGain.gain.linearRampToValueAtTime(0.04, now + 1.2);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + (beatMs / 1000) * 0.95);

        osc.connect(filter);
        filter.connect(noteGain);
        noteGain.connect(this.ambientGainNode);

        osc.start(now);
        osc.stop(now + (beatMs / 1000) * 0.98);
      });
    };

    playNextChord();
    this.ambientInterval = setInterval(playNextChord, beatMs);
  }

  /**
   * Stops ambient audio loop cleanly.
   */
  public stopAmbientLoop() {
    if (this.ambientInterval) {
      clearInterval(this.ambientInterval);
      this.ambientInterval = null;
    }
    this.currentState = "STOPPED";
  }

  /**
   * Triggers the 3.5s Breaking News Sonar Alarm & Sub-Bass Impact.
   * Auto-mutes ambient, plays 60Hz sub-bass shock + 440/880Hz reverberating sonar pings.
   */
  public playBreakingNewsSonar(onComplete?: () => void) {
    this.initContext();
    if (!this.ctx || !this.masterGain) {
      onComplete?.();
      return;
    }
    if (this.ctx.state === "suspended") this.ctx.resume();

    this.currentState = "SONAR_ALARM";

    // Duck ambient to silence during sonar
    if (this.ambientGainNode) {
      this.ambientGainNode.gain.setValueAtTime(0.001, this.ctx.currentTime);
    }

    const now = this.ctx.currentTime;

    // 1. Heavy Sub-Bass Impact (60Hz -> 30Hz)
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = "triangle";
    subOsc.frequency.setValueAtTime(65, now);
    subOsc.frequency.exponentialRampToValueAtTime(25, now + 0.6);

    subGain.gain.setValueAtTime(0.25, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now);
    subOsc.stop(now + 0.85);

    // 2. High-Tech Sonar Ping (440Hz & 880Hz harmonic)
    [440, 880].forEach((freq) => {
      if (!this.ctx || !this.masterGain) return;
      const sonarOsc = this.ctx.createOscillator();
      const sonarGain = this.ctx.createGain();

      sonarOsc.type = "sine";
      sonarOsc.frequency.setValueAtTime(freq, now + 0.1);
      sonarOsc.frequency.exponentialRampToValueAtTime(freq * 0.95, now + 1.8);

      sonarGain.gain.setValueAtTime(0.001, now);
      sonarGain.gain.linearRampToValueAtTime(0.12, now + 0.15);
      sonarGain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);

      sonarOsc.connect(sonarGain);
      sonarGain.connect(this.masterGain);
      sonarOsc.start(now + 0.1);
      sonarOsc.stop(now + 2.6);
    });

    // Reset state after 3.0 seconds
    setTimeout(() => {
      this.currentState = "AMBIENT_PLAYING";
      if (this.ambientGainNode && this.ctx) {
        this.ambientGainNode.gain.linearRampToValueAtTime(this.ambientGainLevel, this.ctx.currentTime + 1.0);
      }
      onComplete?.();
    }, 3000);
  }

  /**
   * Applies auto-ducking to the ambient loop while an anchor is reading a report.
   * Smoothly ducks volume down to -30dB and brings it back up when finished.
   */
  public setAnchorSpeaking(isSpeaking: boolean) {
    if (!this.ctx || !this.ambientGainNode) return;
    const target = isSpeaking ? this.duckedGainLevel : this.ambientGainLevel;
    const now = this.ctx.currentTime;
    this.ambientGainNode.gain.cancelScheduledValues(now);
    this.ambientGainNode.gain.linearRampToValueAtTime(target, now + 0.4);
    this.currentState = isSpeaking ? "ANCHOR_SPEAKING" : "AMBIENT_PLAYING";
  }
}

// Global singleton instance for easy import across terminal components
export const broadcastThemeEngine = new BroadcastThemeEngine();

