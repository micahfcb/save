import type { Pose, WorldSpec } from "../contract.ts";
import { clamp, dirX, dirZ, hyp } from "./math.ts";

/** The layout as flat shapes that bodies, balls and thrown crooks touch. Built once for a level. */
export type Block = {
  id: string;
  round: boolean;
  x: number;
  z: number;
  /** Radius of a round one. */
  r: number;
  /** Half width along the right side, half depth along the facing. */
  hw: number;
  hd: number;
  /** Facing. The right side is (-fz, fx). */
  fx: number;
  fz: number;
  /** A circle around the whole block, for a quick "too far away". */
  reach: number;
  bouncy: boolean;
  /** Stops a thrown crook. Low things are flown over, springy ones always count. */
  tall: boolean;
  /** The post of a lantern: people walk round it, balls and crooks have their own rule. */
  post: boolean;
  jail: boolean;
  /** Place in `props` of the door or stand that this is, or -1. */
  prop: number;
  /** Height. A throw may pass over a door or a stand where it flies higher (aim.ts). */
  h: number;
  /** Folded away: nobody touches it. */
  off: boolean;
};
export type Door = { x: number; z: number; /** Out of the jail, into the square. */ nx: number; nz: number; half: number };
export type Ground = { radius: number; blocks: Block[]; walls: Block[]; door: Door };

/** Thrown crooks fly over anything up to this height. */
export const FLY_OVER = 2.5;
const POST = 0.35;

function block(id: string, x: number, z: number, turn: number, r: number, w: number, d: number, extra: Partial<Block>): Block {
  return {
    id, round: r > 0, x, z, r, hw: w / 2, hd: d / 2, fx: dirX(turn), fz: dirZ(turn), reach: r > 0 ? r : hyp(w, d) / 2,
    bouncy: false, tall: true, post: false, jail: false, prop: -1, h: 9, off: false, ...extra,
  };
}

export function createGround(spec: WorldSpec): Ground {
  const blocks = spec.solids.map((s) => {
    const round = s.shape.kind === "round";
    const r = s.shape.kind === "round" ? s.shape.r : 0;
    const w = s.shape.kind === "box" ? s.shape.w : 0;
    const d = s.shape.kind === "box" ? s.shape.d : 0;
    return block(s.id, s.pos[0], s.pos[2], s.turn, round ? r : 0, w, d, { bouncy: !!s.bouncy, tall: !!s.bouncy || s.h > FLY_OVER });
  });
  const j = spec.jail;
  // The jail reaches to the edge of the square, so nobody can get lost behind it.
  const jx = dirX(j.turn);
  const jz = dirZ(j.turn);
  const more = Math.max(0, spec.radius - hyp(j.pos[0], j.pos[2]) - j.d / 2);
  blocks.push(block("jail", j.pos[0] - (jx * more) / 2, j.pos[2] - (jz * more) / 2, j.turn, 0, j.w, j.d + more, { jail: true }));
  spec.props.forEach((p, prop) => {
    if (p.kind === "lantern") blocks.push(block(p.id, p.pos[0], p.pos[2], 0, POST, 0, 0, { post: true, tall: false, prop }));
    const s = p.solid;
    if (!s) return;
    const b = block(p.id, 0, 0, 0, 0, s.w, s.d, { bouncy: !!s.bouncy, tall: !!s.bouncy || s.h > FLY_OVER, h: s.h, prop });
    pose(b, p.start ? s.on : s.off);
    blocks.push(b);
  });
  return {
    radius: spec.radius,
    blocks,
    walls: blocks.filter((b) => b.bouncy),
    door: { x: j.pos[0] + (jx * j.d) / 2, z: j.pos[2] + (jz * j.d) / 2, nx: jx, nz: jz, half: j.doorW / 2 },
  };
}

/** Puts a door or a stand to one of its two places. */
export function pose(b: Block, at: Pose | null): void {
  b.off = at === null;
  if (!at) return;
  b.x = at.pos[0];
  b.z = at.pos[2];
  b.fx = dirX(at.turn);
  b.fz = dirZ(at.turn);
}

/** Moves a circle out of everything it overlaps, so that bodies slide along. True when something was touched. */
export function pushOut(g: Ground, pos: [number, number, number], r: number): boolean {
  let hit = false;
  for (const b of g.blocks) {
    if (b.off) continue;
    const dx = pos[0] - b.x;
    const dz = pos[2] - b.z;
    const far = b.reach + r;
    const d2 = dx * dx + dz * dz;
    if (d2 >= far * far) continue;
    if (b.round) {
      const d = Math.sqrt(d2) || 1e-6;
      pos[0] = b.x + (dx / d) * far;
      pos[2] = b.z + (dz / d) * far;
      hit = true;
      continue;
    }
    // Local: a along the right side, f along the facing.
    const a = -dx * b.fz + dz * b.fx;
    const f = dx * b.fx + dz * b.fz;
    const ca = clamp(a, -b.hw, b.hw);
    const cf = clamp(f, -b.hd, b.hd);
    let na = a - ca;
    let nf = f - cf;
    const d = hyp(na, nf);
    if (d >= r) continue;
    let oa: number;
    let of: number;
    if (d > 1e-6) {
      na /= d;
      nf /= d;
      oa = ca + na * r;
      of = cf + nf * r;
    } else if (b.hw - Math.abs(a) < b.hd - Math.abs(f)) {
      oa = (a < 0 ? -1 : 1) * (b.hw + r);
      of = f;
    } else {
      oa = a;
      of = (f < 0 ? -1 : 1) * (b.hd + r);
    }
    pos[0] = b.x - oa * b.fz + of * b.fx;
    pos[2] = b.z + oa * b.fx + of * b.fz;
    hit = true;
  }
  const d = hyp(pos[0], pos[2]);
  const edge = g.radius - r;
  if (d > edge) {
    pos[0] *= edge / d;
    pos[2] *= edge / d;
    hit = true;
  }
  return hit;
}

export const isFree = (g: Ground, x: number, z: number, r: number) => {
  if (hyp(x, z) > g.radius - r) return false;
  for (const b of g.blocks) {
    if (b.off) continue;
    const dx = x - b.x;
    const dz = z - b.z;
    if (dx * dx + dz * dz >= (b.reach + r) ** 2) continue;
    if (b.round) return false;
    const a = Math.max(0, Math.abs(-dx * b.fz + dz * b.fx) - b.hw);
    const f = Math.max(0, Math.abs(dx * b.fx + dz * b.fz) - b.hd);
    if (a * a + f * f < r * r) return false;
  }
  return true;
};

/** What a cast met last. One shared object, so that nothing is allocated: read it before the next cast. */
export const met = { nx: 0, nz: 0, block: null as Block | null, edge: false };
/** Who is asking: people walk round posts, a ball stops at every solid, a thrown crook flies over low ones. */
export type Mover = "walk" | "ball" | "toss";

/** How far a circle can go from (x, z) along a unit direction, at most `max`. */
export function cast(g: Ground, x: number, z: number, dx: number, dz: number, max: number, r: number, mover: Mover): number {
  let best = max;
  met.block = null;
  met.edge = false;
  for (const b of g.blocks) {
    if (b.off) continue;
    if (b.post ? mover !== "walk" : mover === "toss" && !b.tall) continue;
    const ox = x - b.x;
    const oz = z - b.z;
    const far = b.reach + r;
    const along = -(ox * dx + oz * dz);
    if (along < -far || along - far > best) continue;
    const side = ox * dz - oz * dx;
    if (side > far || side < -far) continue;
    if (b.round) {
      const c = ox * ox + oz * oz - far * far;
      if (c <= 0) {
        // Already touching: only the way in is blocked.
        if (along > 0) {
          best = 0;
          const d = hyp(ox, oz) || 1;
          met.block = b;
          met.nx = ox / d;
          met.nz = oz / d;
        }
        continue;
      }
      const h = far * far - side * side;
      if (h <= 0 || along <= 0) continue;
      const t = along - Math.sqrt(h);
      if (t < best) {
        best = Math.max(0, t);
        met.block = b;
        met.nx = (ox + dx * t) / far;
        met.nz = (oz + dz * t) / far;
      }
      continue;
    }
    // A box grown by r on all sides, in its own directions.
    const oa = -ox * b.fz + oz * b.fx;
    const of = ox * b.fx + oz * b.fz;
    const da = -dx * b.fz + dz * b.fx;
    const df = dx * b.fx + dz * b.fz;
    let near = -Infinity;
    let away = Infinity;
    let axis = 0;
    if (Math.abs(da) < 1e-9) {
      if (Math.abs(oa) >= b.hw + r) continue;
    } else {
      const t1 = (-Math.sign(da) * (b.hw + r) - oa) / da;
      const t2 = (Math.sign(da) * (b.hw + r) - oa) / da;
      near = t1;
      away = t2;
    }
    if (Math.abs(df) < 1e-9) {
      if (Math.abs(of) >= b.hd + r) continue;
    } else {
      const t1 = (-Math.sign(df) * (b.hd + r) - of) / df;
      const t2 = (Math.sign(df) * (b.hd + r) - of) / df;
      if (t1 > near) {
        near = t1;
        axis = 1;
      }
      away = Math.min(away, t2);
    }
    if (near >= away || away <= 0 || near >= best) continue;
    // A start inside the skin counts as contact only when it goes deeper, not when it leaves.
    if (near < 0 && (away < r + 0.1 || near < -(r + 0.05))) continue;
    best = Math.max(0, near);
    met.block = b;
    const s = axis === 0 ? -Math.sign(da) : -Math.sign(df);
    met.nx = axis === 0 ? -b.fz * s : b.fx * s;
    met.nz = axis === 0 ? b.fx * s : b.fz * s;
  }
  const edge = g.radius - r;
  const p = x * dx + z * dz;
  const c = x * x + z * z - edge * edge;
  const t = c >= 0 ? (p > 0 ? 0 : best) : -p + Math.sqrt(p * p - c);
  if (t < best) {
    best = t;
    met.block = null;
    met.edge = true;
    const d = hyp(x + dx * t, z + dz * t) || 1;
    met.nx = -(x + dx * t) / d;
    met.nz = -(z + dz * t) / d;
  }
  return best;
}
