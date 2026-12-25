import { STEP, type V3, type WorldSpec } from "../contract.ts";
import { isFree, type Ground } from "./ground.ts";
import { DEG, headingOf, hyp, turnTo } from "./math.ts";
import { goTo } from "./steer.ts";
import { active, setAct, units, type Body, type World } from "./world.ts";

/**
 * Who of the pals fights and who cheers. At most six follow the hero, the three of the team among them, so the lanes stay free
 * and every danger can be seen. All others stand in rows at the edge on both sides of the jail, face the hero, and clap.
 */
export const HELPERS = 6;
/** Every hero with a name, beyond the two, takes the place of a pal. With five of them all pals cheer. */
const helpersIn = (w: World) => {
  const named = units(w).filter((u) => u.mind.team && u.kind !== "pal").length;
  return named >= 5 ? 0 : HELPERS - (named - 2);
};
const SEAT = { from: 24, to: 100, wide: 1.4, rows: [20.7, 19.3, 17.9] };

/** The places, from the jail outwards, left and right in turn. */
export function seats(spec: WorldSpec, g: Ground): V3[] {
  const list: V3[] = [];
  const jail = headingOf(spec.jail.pos[0], spec.jail.pos[2]);
  for (const r of SEAT.rows) {
    for (let k = 0; ; k++) {
      const a = SEAT.from * DEG + ((k + (r === SEAT.rows[1] ? 0.5 : 0)) * SEAT.wide) / r;
      if (a > SEAT.to * DEG) break;
      for (const side of [-1, 1]) {
        const h = jail + side * a;
        const x = Math.sin(h) * r;
        const z = -Math.cos(h) * r;
        const prop = spec.props.some((p) => hyp(p.pos[0] - x, p.pos[2] - z) < 2.5 || [p.solid?.on, p.solid?.off].some((o) => o && hyp(o.pos[0] - x, o.pos[2] - z) < p.solid!.w / 2 + 0.8));
        if (!prop && isFree(g, x, z, 0.6)) list.push([x, 0, z]);
      }
    }
  }
  return list;
}

/** New pals help while there is room, and cheer otherwise. `now`: they are at their places already. */
export function giveRoles(w: World, now = false): void {
  const pals = units(w).filter((u) => u.kind === "pal");
  let helpers = pals.filter((u) => u.mind.team || u.role === "helper").length;
  const most = helpersIn(w);
  const taken = new Set(pals.map((u) => u.mind.seat));
  for (const u of pals) {
    if (u.role) continue;
    if (u.mind.team || helpers < most) {
      if (!u.mind.team) helpers++;
      u.role = "helper";
      continue;
    }
    u.role = "cheerer";
    const seat = w.seats.findIndex((_, i) => !taken.has(i));
    taken.add(seat);
    u.mind.seat = seat;
    if (!now || seat < 0) continue;
    u.pos[0] = w.seats[seat][0];
    u.pos[2] = w.seats[seat][2];
    u.heading = headingOf(-u.pos[0], -u.pos[2]);
  }
}

/** Nobody stands between the ones who say sorry and the camera: heroes go to the side, and all others stay where they are. */
const LANE = { side: 1, ahead: 8, behind: 2.5, speed: 9 };
export function makeWay(w: World, u: Body): void {
  const s = w.state.sorry;
  const m = u.mind;
  m.wx = 0;
  m.wz = 0;
  if (!s) return;
  const fx = Math.sin(s.heading);
  const fz = -Math.cos(s.heading);
  const x = u.pos[0] - s.at[0];
  const z = u.pos[2] - s.at[2];
  const f = x * fx + z * fz;
  const a = x * -fz + z * fx;
  if (Math.abs(a) > s.w / 2 + LANE.side || f > LANE.ahead || f < -LANE.behind) return;
  const side = a >= 0 ? 1 : -1;
  m.wx = -fz * side;
  m.wz = fx * side;
  m.speed = LANE.speed;
}

const HURRY = 7;
export function stepCheerers(w: World): void {
  if (w.clap > 0) w.clap -= STEP;
  const a = active(w);
  for (const u of units(w)) {
    if (u.role !== "cheerer" || u.act === "squashed") continue;
    const m = u.mind;
    if (u.act === "cheer" && u.t < u.dur) continue;
    m.think -= STEP;
    if (m.think > 0) continue;
    m.think = 0.15;
    const seat = w.seats[m.seat];
    if (seat && !goTo(w, u, seat[0], seat[2], HURRY, 0.4)) {
      u.act = "move";
      continue;
    }
    u.act = "idle";
    u.heading = turnTo(u.heading, headingOf(a.pos[0] - u.pos[0], a.pos[2] - u.pos[2]), 0.6);
    if (w.clap > 0) setAct(u, "cheer", 0.8 + (u.id % 5) * 0.12);
  }
}
