/**
 * Groups of sounds, ducking and the master chain. Everything runs through a gentle compressor and a ceiling.
 * Danger and the slam of the jail skip the compressor: no crowd of sounds can push a warning down, and the biggest moment stays the biggest.
 */
import type { Volumes } from "../contract.ts";

export const GROUPS = ["danger", "slam", "action", "reward", "crook", "voice", "screen", "music", "world"] as const;
export type Group = (typeof GROUPS)[number];
/** Level of each group against its recipes, in decibels. Tuned with lab/checks.ts. */
const TRIM: Record<Group, number> = { danger: 0, slam: 0, action: 0, reward: 0, crook: 0, voice: 0, screen: 0, music: -3, world: 0 };
/** The whole mix, in decibels: a cheap tablet is not loud. */
const MASTER = 1;
const linear = (db: number) => 10 ** (db / 20);

export class Mixer {
  readonly out: Record<Group, GainNode>;
  private readonly switches: Record<keyof Volumes, GainNode[]>;
  private readonly rest: GainNode;
  private readonly quiet: GainNode;
  private readonly ducks = Object.fromEntries(GROUPS.map((g) => [g, []])) as unknown as Record<Group, { level: number; until: number }[]>;
  private readonly now = Object.fromEntries(GROUPS.map((g) => [g, 1])) as Record<Group, number>;
  private readonly ctx: BaseAudioContext;

  constructor(ctx: BaseAudioContext, to: AudioNode = ctx.destination) {
    this.ctx = ctx;
    const node = (next: AudioNode, value = 1) => { const g = ctx.createGain(); g.gain.value = value; g.connect(next); return g; };
    // Straight up to 0.55, then it bends to 0.82. No sample can pass that.
    const ceiling = ctx.createWaveShaper(), curve = new Float32Array(4097);
    for (let i = 0; i < curve.length; i++) { const x = (i / 2048 - 1) * 4, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.55 ? a : 0.55 + 0.27 * Math.tanh((a - 0.55) / 0.27)); }
    ceiling.curve = curve; ceiling.connect(to);
    const part = node(ceiling, 0.25); // the curve covers -4 to 4
    const press = ctx.createDynamicsCompressor();
    press.threshold.value = -12; press.knee.value = 6; press.ratio.value = 4; press.attack.value = 0.004; press.release.value = 0.18;
    press.connect(node(part, 0.61)); // takes back the hidden gain of the compressor
    const sum = node(press, linear(MASTER)), warn = node(part, linear(MASTER)), effects = node(sum), voice = node(sum), tunes = node(sum);
    this.quiet = node(tunes); this.rest = node(effects);
    this.switches = { music: [tunes], effects: [effects, warn], voice: [voice] };
    const way: Record<Group, AudioNode> = { danger: warn, slam: warn, action: this.rest, reward: this.rest, crook: this.rest, voice, screen: effects, music: this.quiet, world: this.rest };
    this.out = Object.fromEntries(GROUPS.map((g) => [g, node(way[g], linear(TRIM[g]))])) as Record<Group, GainNode>;
  }

  /** Lowers a group by `db` for `seconds`. Several at once do not add up: the deepest one counts. */
  duck(group: Group, db: number, seconds: number) { const list = this.ducks[group]; if (list.length < 8) list.push({ level: linear(-db), until: this.ctx.currentTime + seconds }); }
  /** Call it often: down in about 40 ms, back in about 400 ms. */
  update() {
    const t = this.ctx.currentTime;
    for (const g of GROUPS) {
      const list = this.ducks[g];
      let goal = 1;
      for (let i = list.length - 1; i >= 0; i--) if (list[i].until <= t) list.splice(i, 1); else goal = Math.min(goal, list[i].level);
      if (goal === this.now[g]) continue;
      this.out[g].gain.setTargetAtTime(goal * linear(TRIM[g]), t, goal < this.now[g] ? 0.014 : 0.14);
      this.now[g] = goal;
    }
  }
  /** Pause: the world stands still, the music plays on from another room, and the buttons still answer. */
  hold(on: boolean) { const t = this.ctx.currentTime; this.rest.gain.setTargetAtTime(on ? 0 : 1, t, 0.04); this.quiet.gain.setTargetAtTime(on ? 0.35 : 1, t, 0.12); }
  /** The switch for voices. The growl of the sack belongs to a danger sign, but it is still a voice. */
  voices = true;
  set(v: Volumes) { this.voices = v.voice; for (const k of ["music", "effects", "voice"] as const) for (const n of this.switches[k]) n.gain.setTargetAtTime(v[k] ? 1 : 0, this.ctx.currentTime, 0.03); }
}
