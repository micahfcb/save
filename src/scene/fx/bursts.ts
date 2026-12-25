/** What bursts, dusts and jumps when something happens. Each event has one function. Sizes follow how much it matters: the jail is the biggest. */
import type { GameEvent, GameState, Tier, V3, WorldSpec } from "../../contract.ts";
import { bodyOf } from "../cast/looks.ts";
import { SPRINKLES, type Bits, type Clay, type Throw } from "./bits.ts";
import { MARK, TINT, type Marks } from "./marks.ts";

const TURNS = Math.PI * 2, any = (a: number, b: number) => a + Math.random() * (b - a);
type Ring = { on: boolean; x: number; z: number; r: number; t: number; life: number; tint: number };

const DUST: Throw = { shape: "puff", clay: "dust", size: 0.36, life: 0.5, drag: 5, spin: 3 };
const kinds = {
  dust: DUST, bigDust: { ...DUST, size: 0.8, life: 0.8, drag: 3.5 }, plumDust: { ...DUST, clay: "plum", size: 0.42 } as Throw, creamDust: { ...DUST, clay: "cream", size: 0.3 } as Throw,
  crumb: { shape: "chunk", clay: "gold", size: 0.17, life: 0.55, gravity: 14, spin: 14 } as Throw, creamCrumb: { shape: "chunk", clay: "cream", size: 0.15, life: 0.5, gravity: 14, spin: 14 } as Throw, redCrumb: { shape: "chunk", clay: "orange", size: 0.19, life: 0.6, gravity: 14, spin: 14 } as Throw, plumCrumb: { shape: "chunk", clay: "plum", size: 0.17, life: 0.6, gravity: 14, spin: 14 } as Throw,
  pepperBit: { shape: "chunk", clay: "red", size: 0.11, life: 0.5, gravity: 14, spin: 14 } as Throw, leafBit: { shape: "chunk", clay: "mint", size: 0.11, life: 0.5, gravity: 14, spin: 14 } as Throw,
  brick: { shape: "chunk", clay: "brick", size: 0.3, life: 0.9, gravity: 16, spin: 12 } as Throw, mint: { shape: "chunk", clay: "mint", size: 0.15, life: 0.5, gravity: 10, spin: 10 } as Throw,
  bang: { shape: "star", clay: "cream", size: 1.9, life: 0.16, spin: 0, faces: true } as Throw, goldBang: { shape: "star", clay: "gold", size: 1.7, life: 0.2, spin: 0, faces: true } as Throw, hugeBang: { shape: "star", clay: "gold", size: 3, life: 0.2, spin: 0, faces: true } as Throw,
} satisfies Record<string, Throw>;
const RODS: Throw[] = SPRINKLES.map((clay) => ({ shape: "rod", clay, size: 0.2, long: 1.7, life: 0.95, gravity: 13, spin: 16, lands: true }));
const STARS: Throw[] = [0, 0.09, 0.18, 0.27, 0.36].map((delay) => ({ shape: "star", clay: "gold", size: 1.25, life: 1.05, gravity: 5.5, drag: 0.6, spin: 5, faces: true, delay }));
const LINE = (clay: Clay, size: number, life = 0.2): Throw => ({ shape: "dash", clay, size, life, spin: 0, drag: 5 });

export class Bursts {
  private rings: Ring[] = Array.from({ length: 10 }, () => ({ on: false, x: 0, z: 0, r: 0, t: 0, life: 1, tint: 0 })); private marks!: Marks; private spec!: WorldSpec; private share = 1; private lines = { cream: LINE("cream", 1), gold: LINE("gold", 1), orange: LINE("orange", 1) }; private smoke = 0; private bits: Bits;
  constructor(bits: Bits) { this.bits = bits; }
  begin(marks: Marks, spec: WorldSpec, tier: Tier): void {
    this.marks = marks; this.spec = spec; this.share = tier === "low" ? 0.5 : tier === "mid" ? 0.8 : 1; for (const r of this.rings) r.on = false;
  }
  private count(n: number): number { return Math.max(1, Math.round(n * this.share)); }
  private ring(x: number, z: number, r: number, life: number, tint: number): void { const free = this.rings.find((q) => !q.on) ?? this.rings[0]; Object.assign(free, { on: true, x, z, r, life, tint, t: 0 }); }
  /** n bits in all directions. up: how steep they start. */
  private spray(kind: Throw, n: number, p: readonly number[], high: number, speed: number, up: number, wide = 0.1): void { const m = this.count(n), turn = Math.random() * TURNS; for (let i = 0; i < m; i++) { const a = turn + (i / m) * TURNS + any(-0.3, 0.3), v = speed * any(0.7, 1.2); this.bits.toss(kind, p[0] + Math.sin(a) * wide, high, p[2] + Math.cos(a) * wide, Math.sin(a) * v, up * any(0.6, 1.2), Math.cos(a) * v); } }
  private rods(n: number, p: readonly number[], high: number, speed: number, up: number): void { const m = this.count(n); for (let i = 0; i < m; i++) { const a = (i / m) * TURNS + any(-0.4, 0.4), v = speed * any(0.4, 1.2); this.bits.toss(RODS[i % 6], p[0], high, p[2], Math.sin(a) * v, up * any(0.6, 1.3), Math.cos(a) * v); } }
  /** Rays around a hit, seen flat by the eye. */
  private rays(clay: keyof Bursts["lines"], p: readonly number[], high: number, n: number, speed: number): void {
    const k = this.lines[clay]; k.size = 0.35 + speed * 0.05; for (let i = 0; i < n; i++) this.bits.ray({ ...k, life: any(0.14, 0.24) }, p[0], high, p[2], ((i + any(0.3, 0.7)) / n) * TURNS, 0.7, speed);
  }

  /** A star that pops up behind somebody, as the eye sees it, so that it frames him and never hides his face. */
  private star(kind: Throw, p: readonly number[], high: number): void { const b = this.bits, flat = Math.cos(b.lift), back = 0.9; b.toss(kind, p[0] - Math.sin(b.eye) * flat * back, high - Math.sin(b.lift) * back, p[2] - Math.cos(b.eye) * flat * back, 0, 0, 0); }

  /** Answers an event. Returns how long the picture holds its breath. */
  on(e: GameEvent, s: GameState): number {
    const who = "unit" in e ? s.units.find((u) => u.id === e.unit) : undefined;
    switch (e.type) {
      case "kick": if (who) { this.spray(kinds.dust, 5, who.pos, 0.25, 2.2, 0.6); this.spray(kinds.crumb, 4, who.pos, 0.6, 2.5, 2); } return 0;
      case "ballHit": { const high = e.unit < 0 ? 1.5 * (s.boss?.size ?? 1) : 0.7, big = 1 + 0.25 * Math.min(4, e.row); this.star(e.row > 1 || e.unit < 0 ? kinds.goldBang : kinds.bang, e.pos, high + 0.2); this.rays("gold", e.pos, high, 8, 7 * big); this.spray(kinds.crumb, 8 * big, e.pos, high, 4 * big, 4); this.spray(kinds.creamDust, 5, e.pos, 0.3, 2.6, 0.8); this.ring(e.pos[0], e.pos[2], 1.6 * big, 0.3, TINT.cream); return e.unit < 0 ? 0.09 : 0.055; }
      case "ballBlocked": if (e.why !== "ghost") { this.rays("cream", e.pos, 0.8, 6, 4); this.spray(kinds.creamCrumb, 5, e.pos, 0.8, 3, 3); } else this.spray(kinds.creamDust, 6, e.pos, 1.2, 1.6, 1); return 0;
      case "ballBounce": this.spray(kinds.creamCrumb, 4, e.pos, 0.6, 2.4, 2); return 0;
      case "bombThrown": if (who) this.rods(5, who.pos, 1.8, 1.4, 3); return 0;
      case "bombBurst": this.rods(34, e.pos, 0.3, 4.4, 7); this.spray({ ...kinds.dust, clay: "pink", size: 0.55 }, 8, e.pos, 0.4, 3.6, 1.6); this.ring(e.pos[0], e.pos[2], 3, 0.4, TINT.pink); return e.caught ? 0.05 : 0;
      case "grab": if (who) { this.spray(kinds.dust, 5, who.pos, 0.2, 2, 1); } return 0;
      case "toss": if (who) { const h = who.heading, x = Math.sin(h), z = -Math.cos(h); for (let i = 0; i < 5; i++) this.bits.toss({ ...LINE("cream", 0.9, 0.24), yaw: Math.atan2(-x, -z), lean: 0 }, who.pos[0] + any(-0.5, 0.5) + x, who.pos[1] + 1 + any(-0.4, 0.5), who.pos[2] + any(-0.5, 0.5) + z, x * 15, 0, z * 15); this.ring(who.pos[0], who.pos[2], 1.8, 0.3, TINT.cream); } return e.route === "miss" || e.route === "weak" ? 0 : 0.03;
      case "bounce": this.star(kinds.goldBang, e.pos, 1.6); this.rays("orange", e.pos, 1.6, 10, 9); this.spray(kinds.redCrumb, 9, e.pos, 1.6, 4.5, 3); return 0.045;
      case "partnerCatch": this.star(kinds.goldBang, e.pos, e.pos[1] + 1.7); this.rays("gold", e.pos, e.pos[1] + 1.7, 8, 7); this.spray(kinds.mint, 8, e.pos, e.pos[1] + 1.6, 3.5, 3); return 0.05;
      case "jailed": return this.slam(e.pos, e.boss ? 5 : (e.stars ?? 1));
      case "plop": this.spray(kinds.dust, 9, e.pos, 0.2, 3, 0.8); this.spray(kinds.creamCrumb, 4, e.pos, 0.2, 2, 3); this.ring(e.pos[0], e.pos[2], 1.3, 0.3, TINT.cream); return 0;
      case "dizzy": if (e.unit > 0) this.spray(kinds.crumb, 4, e.pos, 1.1, 1.8, 3); return 0;
      case "swap": { const to = s.units.find((u) => u.id === e.to), from = s.units.find((u) => u.id === e.from); if (from) this.spray(kinds.creamDust, 6, from.pos, from.pos[1] + 0.6, 2, 0.8); if (to) { this.ring(to.pos[0], to.pos[2], 1.9, 0.36, TINT.gold); this.rays("gold", to.pos, to.pos[1] + 0.8, 10, 6); this.spray(kinds.crumb, 7, to.pos, to.pos[1] + 0.6, 2.4, 4); } return 0; }
      // The heroes draw their powers themselves (heroes/). Here is only the bang, larger for each one who was hit.
      case "power": if (e.what === "hit") { const big = 1 + 0.2 * Math.min(4, e.hits ?? 1), high = 1.1; this.star(kinds.goldBang, e.pos, high); this.rays("gold", e.pos, high, 8, 7 * big); this.rods(6 * big, e.pos, high, 3, 5); return 0.03 * big; } return 0;
      case "lunge": if (who) this.spray(kinds.dust, 8, who.pos, 0.2, 3, 0.8); return 0;
      case "lungeMissed": if (who) { this.spray(kinds.dust, 10, who.pos, 0.2, 3.4, 1); this.ring(who.pos[0], who.pos[2], 1.5, 0.3, TINT.cream); } return 0;
      case "squashed": this.spray(kinds.plumDust, 7, e.pos, 0.2, 3.4, 0.6); /* Cream: a red ring on the floor would look like the next attack. */ this.ring(e.pos[0], e.pos[2], 1.6, 0.3, TINT.cream); return 0.04;
      case "turned": this.spray(kinds.plumDust, 10, e.pos, 0.8, 2, 2, 0.4); this.spray(kinds.plumCrumb, 8, e.pos, 1, 2.6, 4); return 0;
      case "rescued": this.star(kinds.goldBang, e.pos, 1); this.rods(18, e.pos, 0.8, 3, 6); this.spray(kinds.plumCrumb, 6, e.pos, 0.9, 3.4, 3); this.ring(e.pos[0], e.pos[2], 2.4, 0.4, TINT.gold); return 0.05;
      case "joined": if (who) { this.rods(8, who.pos, 1, 2, 5); this.bits.toss(STARS[0], who.pos[0], 1.4, who.pos[2], any(-0.6, 0.6), 3.4, 0); } return 0;
      case "propOn": this.spray(kinds.crumb, 9, e.pos, 2.4, 2.2, 3); this.ring(e.pos[0], e.pos[2], 4.2, 0.5, TINT.gold); return 0;
      case "propOff": this.off(this.spec.props.find((p) => p.id === e.id)?.kind, e.pos); return 0;
      case "won": for (const u of s.units) if (u.side === "hero") this.rods(6, u.pos, 1.8, 2.4, 6); return 0;
      case "boss": return this.boss(e.what, e.pos, s);
      default: return 0;
    }
  }
  /** The biggest moment: the door falls shut behind somebody. stars: 1 for a straight throw, up to 4 for tricks in a row, 5 for the boss. */
  private slam(p: V3, stars: number): number {
    const t = this.spec.jail.turn, nx = Math.sin(t), nz = -Math.cos(t), sx = -nz, sz = nx, half = this.spec.jail.doorW / 2, k = 0.8 + stars * 0.2, front: V3 = [p[0] + nx * 1.1, 1.8, p[2] + nz * 1.1];
    this.bits.toss({ ...kinds.hugeBang, size: 2.4 + stars * 0.35 }, front[0] - nx * 0.7, 2, front[2] - nz * 0.7, 0, 0, 0); this.rays(stars > 1 ? "gold" : "cream", front, 2, 12, 13 * k); this.ring(front[0], front[2], 4 + stars, 0.5, stars > 1 ? TINT.gold : TINT.cream);
    const m = this.count(16 * k); for (let i = 0; i < m; i++) { const side = (i / (m - 1)) * 2 - 1, out = any(2, 5) * k; this.bits.toss(kinds.bigDust, p[0] + sx * side * half + nx * 0.4, any(0.2, 0.5), p[2] + sz * side * half + nz * 0.4, nx * out + sx * side * 5, any(0.4, 1.8), nz * out + sz * side * 5); }
    const b = this.count(10 * k); for (let i = 0; i < b; i++) { const side = i % 2 ? 1 : -1; this.bits.toss(kinds.brick, p[0] + sx * side * half + nx * 0.4, any(1, 4), p[2] + sz * side * half + nz * 0.4, nx * any(1.5, 5) + sx * side * any(0, 3), any(2, 6), nz * any(1.5, 5) + sz * side * any(0, 3)); }
    for (let i = 0; i < Math.min(5, stars); i++) { const side = stars > 1 ? (i / (stars - 1)) * 2 - 1 : 0; this.bits.toss(STARS[i], front[0], 2.4, front[2], sx * side * 3.4 + nx * 1.6, 6.4 - Math.abs(side), sz * side * 3.4 + nz * 1.6); }
    if (stars > 2) this.rods(8 * stars, front, 2, 5, 8); return 0.07 + stars * 0.012;
  }
  /** A lamp goes out in purple smoke. A picked pepper leaves small bits below it, so that nothing covers its flight. A door, a tab or a wall stirs up a little pale dust at its foot. */
  private off(kind: string | undefined, p: V3): void {
    if (kind === "lantern") this.spray(kinds.plumDust, 6, p, 2.4, 1.4, 1.4);
    else if (kind === "pepper") { this.spray(kinds.pepperBit, 6, p, 0.9, 2.6, 1.6); this.spray(kinds.leafBit, 6, p, 0.8, 2.2, 1.4); }
    else this.spray(kinds.creamDust, 7, p, 0.2, 2.2, 0.6);
  }
  private boss(what: string, p: V3, s: GameState): number {
    if (what === "boo") { this.ring(p[0], p[2], 5.2, 0.45, TINT.cream); this.ring(p[0], p[2], 3.4, 0.35, TINT.danger); this.rays("cream", p, 1.8, 12, 13); this.spray(kinds.creamDust, 14, p, 0.4, 7, 0.8, 1); return 0.05; }
    if (what === "swoop") this.spray(kinds.creamDust, 9, p, 0.4, 3, 1, 0.6); else if (what === "startled" || what === "hurt" || what === "stuck") { this.spray(kinds.creamCrumb, 9, p, 1.6, 3.4, 4); } else if (what === "dizzy") { this.ring(p[0], p[2], 2.6, 0.4, TINT.gold); this.spray(kinds.creamDust, 12, p, 0.8, 4, 2, 0.5); return 0.08; }
    else if (what === "blow") { const h = s.boss?.heading ?? 0; for (let i = 0; i < this.count(12); i++) this.bits.toss(kinds.creamDust, p[0], 1.8 * (s.boss?.size ?? 1), p[2], Math.sin(h) * any(6, 12) + any(-1.5, 1.5), any(-1, 1), -Math.cos(h) * any(6, 12) + any(-1.5, 1.5)); } else if (what === "slip") this.spray(kinds.creamDust, 12, p, 0.6, 4, 2); return 0;
  }
  /** Rings that run, and dust behind those who run or swoop. */
  frame(dt: number, s: GameState): void {
    for (const r of this.rings) { if (!r.on) continue; r.t += dt; const k = r.t / r.life; if (k >= 1) { r.on = false; continue; } this.marks.add(MARK.shock, r.tint, r.x, r.z, r.x, r.z, r.r, 1 - (1 - k) ** 2.4, Math.min(1, (1 - k) * 4), r.x + r.z); }
    this.smoke += dt; if (this.smoke < 0.09) return; this.smoke = 0;
    for (const u of s.units) { if (u.side === "crook" && u.act === "flee" && bodyOf(u) === "dasher") this.bits.toss(kinds.dust, u.pos[0], 0.15, u.pos[2], any(-0.6, 0.6), 0.8, any(-0.6, 0.6)); if (u.act === "flying") this.bits.toss(kinds.creamCrumb, u.pos[0], u.pos[1], u.pos[2], any(-1, 1), 0, any(-1, 1)); }
    if (s.boss?.act === "swoop") this.spray(kinds.creamDust, 3, s.boss.pos, 0.3, 1.6, 0.8, 0.7);
    // The lantern's light is sucked into the open mouth.
    if (s.boss?.act === "inhale") { const lamp = s.warnings.find((w) => w.shape.kind === "ring" && w.shape.r < 0.8), b = s.boss; if (lamp) for (let i = 0; i < 2; i++) { const x = lamp.pos[0] + any(-0.3, 0.3), z = lamp.pos[2] + any(-0.3, 0.3), h = any(2, 2.7); this.bits.toss(kinds.crumb, x, h, z, (b.pos[0] - x) * 1.9, (1.8 * b.size - h) * 1.9 + 3.6, (b.pos[2] - z) * 1.9); } }
  }
}
