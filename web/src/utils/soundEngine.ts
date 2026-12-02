import type { RoomId } from "../types";

const CENAZE_NOTES = [
  [293.66, 3], [311.13, 2], [369.99, 3], [392.0, 3], [369.99, 2], [311.13, 3], [293.66, 4],
];

class ChaosSoundEngine {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private noteIdx = 0;
  private muted = false;
  private currentRoom: RoomId = "dugun";

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public updateConfig(room: RoomId, _mode: "default" | "alt", _speed = 1) {
    this.currentRoom = room;
  }

  public startLoop() {
    this.stopLoop();
    this.ensureContext();
    const stepNote = () => {
      const [freq, beats] = CENAZE_NOTES[this.noteIdx % CENAZE_NOTES.length];
      this.noteIdx += 1;
      if (!this.muted && this.currentRoom === "cenaze" && freq > 0) {
        this.playInstrument(freq, (280 * beats) / 1000, "sine", 0.08);
      }
      this.timer = window.setTimeout(stepNote, 280 * beats);
    };
    stepNote();
  }

  public stopLoop() {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private playInstrument(freq: number, duration: number, type: OscillatorType, gainVal: number) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + Math.max(0.08, duration));
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + Math.max(0.08, duration));
  }

  public playTapSfx() {
    this.ensureContext();
    this.playInstrument(660 + Math.random() * 160, 0.07, "sine", 0.05);
  }

  public playSabotageSfx() {
    this.ensureContext();
    this.playInstrument(180, 0.25, "sawtooth", 0.1);
    setTimeout(() => this.playInstrument(120, 0.3, "sawtooth", 0.1), 90);
  }

  public playChestSfx(win: boolean) {
    this.ensureContext();
    if (win) {
      this.playInstrument(523.25, 0.12, "triangle", 0.1);
      setTimeout(() => this.playInstrument(659.25, 0.12, "triangle", 0.1), 90);
      setTimeout(() => this.playInstrument(783.99, 0.22, "triangle", 0.12), 180);
    } else {
      this.playInstrument(210, 0.2, "sawtooth", 0.11);
      setTimeout(() => this.playInstrument(155, 0.32, "sawtooth", 0.11), 140);
    }
  }
}

export const soundEngine = new ChaosSoundEngine();
