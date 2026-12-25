import type { Group, Mixer } from "./mixer.ts";
import type { Store } from "./store.ts";

/** Never more than this at once, voices that are fading out included. A new sound pushes a weaker one aside from SOFT on. */
const HARD = 24, SOFT = 21;
const COPIES = 3;
/** Who gives way first when all voices are busy. */
const RANK: Record<Group, number> = { danger: 7, slam: 6, reward: 5, action: 4, voice: 3, crook: 2, screen: 3, music: 1, world: 1 };

export type Play = {
  group: Group;
  /** Time on the sound clock. Default: now. */
  at?: number;
  gain?: number;
  rate?: number;
  /** MIDI note, for sounds that know their own. */
  note?: number;
  /** Left -1 to right 1. Small, because a hand can cover one speaker. */
  pan?: number;
  /** Farther away or darker: cuts everything above this frequency. */
  cut?: number;
  /** Stops after this many seconds. Endless sounds need it, unless they are kept with `loop`. */
  length?: number;
  fadeIn?: number;
  fadeOut?: number;
  rank?: number;
  take?: number;
  /** Begins this many seconds later in the recording. */
  skip?: number;
  /** Another way out than the group, used by the music. */
  to?: AudioNode;
};
export type Voice = { name: string; rank: number; start: number; end: number; gain: GainNode; source: AudioBufferSourceNode; group: Group };
type Bed = { sound: string; voice: Voice; filter: BiquadFilterNode; gain: number; rate: number; cut: number; idle: number; panner: StereoPannerNode | null; pan: number };
/** A panner sends a sound in the middle to each side at 0.71, and without one it goes to both at 1. SQRT2 makes the two equally loud.
 * Never quite to one side: a tablet may lie with one loudspeaker on a blanket. */
const side = (pan: number) => Math.max(-0.6, Math.min(0.6, pan));
const pannerAt = (ctx: BaseAudioContext, pan: number) => { const s = ctx.createStereoPanner(); s.pan.value = side(pan); return s; };

export class Voices {
  readonly list: Voice[] = [];
  /** The most voices that ever sounded together. For the tests. */
  most = 0;
  readonly store: Store;
  private readonly turn = new Map<string, number>();
  private readonly beds = new Map<string, Bed>();
  private readonly ctx: BaseAudioContext;
  private readonly mixer: Mixer;

  constructor(ctx: BaseAudioContext, mixer: Mixer, store: Store) { this.ctx = ctx; this.mixer = mixer; this.store = store; }

  get now() { return this.ctx.currentTime; }

  private clean(t: number) {
    for (let i = this.list.length - 1; i >= 0; i--) if (this.list[i].end <= t) { this.list[i] = this.list[this.list.length - 1]; this.list.pop(); }
  }
  private forget(v: Voice) { const i = this.list.indexOf(v); if (i >= 0) { this.list[i] = this.list[this.list.length - 1]; this.list.pop(); } }
  private cutOff(v: Voice, t: number, seconds = 0.02) {
    const at = Math.max(t, v.start);
    v.gain.gain.cancelScheduledValues(at);
    v.gain.gain.setTargetAtTime(0, at, seconds / 4);
    v.source.stop(at + seconds);
    v.end = Math.min(v.end, at + seconds);
  }
  /** Many voices that are almost over still count: the first one to end does so at once. */
  private brim(t: number) {
    if (this.list.length < HARD) return;
    const v = this.list.reduce((a, b) => (b.end < a.end ? b : a));
    this.cutOff(v, t, 0.004); this.forget(v);
  }
  /** Makes room for a sound that begins at `at`. False when everything that sounds is more important. */
  private room(rank: number, name: string, t: number, copiesLimit = COPIES, at = t): boolean {
    this.clean(t);
    let same: Voice | null = null, copies = 0, weak: Voice | null = null, busy = 0;
    for (const v of this.list) {
      if (v.end - t < 0.03) continue; // almost over, or already pushed aside
      busy++;
      if (v.name === name && v.end > at) { copies++; if (!same || v.start < same.start) same = v; }
      if (v.rank <= rank && (!weak || v.rank < weak.rank || (v.rank === weak.rank && v.end < weak.end))) weak = v;
    }
    if (copies >= copiesLimit && same) { this.cutOff(same, t); this.brim(t); return true; }
    if (busy < SOFT) { this.brim(t); return true; }
    // At the hard limit a weaker sound must end at once. Without one, the new sound stays out.
    const full = this.list.length >= HARD;
    if (!weak || (full && weak.rank === rank)) return false;
    this.cutOff(weak, t, full ? 0.004 : 0.02);
    if (full) this.forget(weak);
    return true;
  }

  /** Starts a sound. Null when it is not loaded, or when everything that sounds is more important. */
  play(name: string, p: Play): Voice | null {
    const sound = this.store.get(name);
    if (!sound) return null;
    const ctx = this.ctx, t = Math.max(ctx.currentTime, p.at ?? 0), rank = p.rank ?? RANK[p.group];
    if (!this.room(rank, name, ctx.currentTime, p.to ? Infinity : COPIES, t)) return null; // a chord may use one instrument many times
    const n = p.take ?? ((this.turn.get(name) ?? Math.floor(Math.random() * sound.takes.length)) + 1) % sound.takes.length;
    this.turn.set(name, n);
    const buffer = sound.takes[n], skip = p.skip ?? 0, seconds = buffer.duration - skip;
    const rate = (p.rate ?? 1) * (p.note !== undefined && sound.note !== undefined ? 2 ** ((p.note - sound.note) / 12) : 1);
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffer; source.playbackRate.value = rate;
    let tail: AudioNode = source;
    if (p.cut) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = p.cut; f.Q.value = 0.5; tail = tail.connect(f); }
    tail = tail.connect(gain);
    if (p.pan) { const s = pannerAt(ctx, p.pan); tail = tail.connect(s); }
    tail.connect(p.to ?? this.mixer.out[p.group]);
    const level = sound.gains[n] * (p.gain ?? 1) * (p.pan ? Math.SQRT2 : 1), natural = seconds / rate;
    const length = sound.loop ? p.length ?? 1 : Math.min(p.length ?? natural, natural);
    const fadeIn = p.fadeIn ?? (skip ? 0.04 : 0), fadeOut = p.fadeOut ?? 0;
    if (fadeIn) { gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(level, t + fadeIn); } else gain.gain.setValueAtTime(level, t);
    let end = t + length;
    if (sound.loop) { source.loop = true; source.start(t, Math.random() * seconds); }
    else source.start(t, skip);
    if (sound.loop || length < natural) {
      const out = Math.max(0.02, fadeOut);
      gain.gain.setValueAtTime(level, t + Math.max(fadeIn, length)); gain.gain.linearRampToValueAtTime(0, t + Math.max(fadeIn, length) + out);
      end = t + Math.max(fadeIn, length) + out;
      source.stop(end);
    }
    const voice: Voice = { name, rank, start: t, end, gain, source, group: p.group };
    this.list.push(voice);
    return voice;
  }
  /** One mouth, one line: the earlier one of two ends where the later one begins. Returns the later one. */
  oneByOne(a: Voice, b: Voice): Voice { const [x, y] = a.start <= b.start ? [a, b] : [b, a]; if (x.end > y.start) this.drop(x, y.start); return y; }
  /** Ends it at `t`. What has not begun by then never does. */
  private drop(v: Voice, t: number) { if (v.start < t - 0.03) { this.cutOff(v, t, 0.06); return; } v.source.stop(v.start); v.end = v.start; this.forget(v); }
  /** A view was skipped, or the game stands still: every line ends, and with `all` everything that was still to come, except a danger. */
  cut(all: boolean) { const t = this.ctx.currentTime; for (const v of [...this.list]) if (v.end < Infinity && (v.group === "voice" || (all && v.start > t + 0.02 && v.group !== "danger"))) this.drop(v, t); }
  /** Ends one sound early, softly. */
  stop(v: Voice | null, seconds = 0.08) { if (v && v.end > this.ctx.currentTime) this.cutOff(v, this.ctx.currentTime, seconds); }

  /**
   * An endless sound that follows the game. Call it in every frame with the level that it should have now.
   * It starts when it is needed, and gives its voice back after a moment at zero.
   * With `pan` from its first call on it can move from side to side.
   */
  bed(name: string, group: Group, gain: number, rate = 1, cut = 16000, key = name, pan?: number, inStep = false) {
    const t = this.ctx.currentTime;
    let b = this.beds.get(key);
    if (b && b.voice.end < Infinity) { this.beds.delete(key); b = undefined; } // a danger sign took its voice
    if (!b) {
      if (gain < 0.01) return;
      const sound = this.store.get(name);
      // Half a step above the notes of the music: when all voices are taken, a note gives way, and he is not silent for a frame or two.
      if (!sound || !this.room(5.5, name, t)) return;
      const source = this.ctx.createBufferSource(), filter = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
      source.buffer = sound.takes[0]; source.loop = true; source.playbackRate.value = rate;
      filter.type = "lowpass"; filter.Q.value = 0.5; filter.frequency.value = cut;
      g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(gain * sound.gains[0] * (pan === undefined ? 1 : Math.SQRT2), t, 0.025);
      source.connect(filter).connect(g);
      const panner = pan === undefined ? null : pannerAt(this.ctx, pan);
      (panner ? g.connect(panner) : g).connect(this.mixer.out[group]);
      source.start(t, inStep ? 0 : Math.random() * sound.takes[0].duration);
      const voice: Voice = { name: key, rank: 5, start: t, end: Infinity, gain: g, source, group };
      this.list.push(voice);
      this.beds.set(key, { sound: name, voice, filter, gain, rate, cut, idle: 0, panner, pan: pan ?? 0 });
      return;
    }
    // Only real changes reach the sound engine: a new order in every frame would cost more than the sound.
    if (Math.abs(gain - b.gain) > 0.015 * Math.max(0.2, b.gain) || (gain === 0 && b.gain !== 0)) {
      b.voice.gain.gain.setTargetAtTime(gain * (this.store.get(name)?.gains[0] ?? 0) * (b.panner ? Math.SQRT2 : 1), t, gain > b.gain ? 0.03 : 0.06); b.gain = gain;
    }
    if (Math.abs(rate - b.rate) > 0.004) { b.voice.source.playbackRate.setTargetAtTime(rate, t, 0.05); b.rate = rate; }
    if (Math.abs(cut - b.cut) > 0.02 * b.cut) { b.filter.frequency.setTargetAtTime(cut, t, 0.05); b.cut = cut; }
    if (b.panner && pan !== undefined && Math.abs(pan - b.pan) > 0.02) { b.panner.pan.setTargetAtTime(side(pan), t, 0.06); b.pan = pan; }
    if (gain > 0.005) b.idle = 0;
    else if (!b.idle) b.idle = t + 0.4;
  }
  /** Fades every bed that nobody asks for any more: after a pause, or between two phases. */
  hush() { for (const [key, b] of this.beds) this.bed(b.sound, b.voice.group, 0, b.rate, b.cut, key); }

  /** Gives back the voices of beds that have been silent for a moment. Call it often. */
  sweep() { const t = this.ctx.currentTime; for (const [key, b] of this.beds) if (b.idle && t > b.idle) { this.cutOff(b.voice, t); this.beds.delete(key); } }

  count(): number {
    const t = this.ctx.currentTime;
    this.clean(t);
    let n = 0;
    for (const v of this.list) if (v.start <= t) n++;
    this.most = Math.max(this.most, n);
    return n;
  }
}
