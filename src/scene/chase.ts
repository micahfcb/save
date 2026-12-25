/**
 * The camera of the vacuum fight. The hero leads him around a peg on a line of chalk, so the player must see three things at once: the played
 * hero, the vacuum with his face, and the nearest peg with the line. This camera goes back until they fit in. If the peg and the line do not fit in, it
 * lets them go, but never the other two. He is big and runs close behind the hero, so in every circle he comes between the hero and the eye. Then the
 * camera climbs and looks down over him. It turns little, because the stick follows the view: whoever runs in a circle must not lose his direction.
 */
import { Vector3 } from "three";
import type { Boss, GameState, Unit, V3, WorldSpec } from "../contract.ts";

/** What he does while nobody can grab him. Dizzy, he stands still before the hero, and the usual camera shows him. */
const CHASES = new Set(["still", "follow", "swell", "suck", "gulp", "spit", "tight", "pop", "wipe"]);
/** What must fit in: half the width and the height in meters. The hero has more room, because on a touch screen the buttons are in the corner. */
const HERO = [[1.9, 2.6], [1.1, 2.6]], HIM = [2.1, 4.5], PEG = [0.7, 2.6], LINE = [0.3, 0];
/** The nearest and the farthest that the camera stands, on a wide and on an upright screen, and how far from the rim it stays. */
const LEAST = 8, MOST = [14.5, 17], RIM = 1.5;
/** His entrance shows the trick, and right after it he sets off close behind the hero. So this camera is there before him, and for the first seconds of the fight (`time`) it stays so far back and so steep at least. */
const START = { least: [12, 14.5], climb: 0.3, time: 3.5 };
/** So far he may be to the side of the hero, in radians, before the camera turns. An upright screen has room in its depth, not at its sides. */
const SLACK = [1.3, 0.3], /** How fast it turns for each radian more. */ PULL = [1, 2.4], /** And at most, in radians in a second. */ FASTEST = [0.6, 1.2];
/** Hero and vacuum so near to each other, in meters, and he so far around, in radians: then it turns this fast. */
const TIGHT = { gap: 3.6, off: 1.7, fast: 1.8 };
/** The camera climbs by so much, in radians, when he is this near to the line from the eye to the hero, in meters. Up at once, and down so slowly that it does not bob in every circle. */
const CLIMB = 0.6, CLOSE = [4, 2.4], UP = 4, SINK = 0.35;
/** The slope of the view is a little less than that of the way to the camera. The height that it looks at. */
const LESS = 0.085, HIGH = 1.75;
/** The edge of the picture stays free. */
const INSIDE = 0.9, /** The hero from here up is always above its lower edge. */ FEET = 0.3;
/** As in camera.ts: the slope of the way to the camera, and the heights where it begins and that the camera looks at. */
const SLOPE = Math.PI / 10, FROM = 1.65, LOOK = 2.65;
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
type Thing = { at: V3 | Vector3; size: number[] };
const xz = (p: V3 | Vector3): [number, number] => (p instanceof Vector3 ? [p.x, p.z] : [p[0], p[2]]);

/** The show happens at the same peg every time. The heading to it from the middle, and how fast the camera turns there (radians in a second): slower on an upright screen, so that he does not slip out at the side. */
const SHOW = { heading: 1.45, turn: [1.3, 0.85] };
const starts = (s: GameState) => s.phase === "bossIntro" || s.phaseT < START.time;

/** In his entrance he runs into the trick by himself. Then he and the peg matter, not the hero. */
const shows = (s: GameState) => s.phase === "bossIntro" && !!s.boss && CHASES.has(s.boss.act);

export function chased(s: GameState, hero: Unit): Boss | null {
  return s.boss?.id === "vacuum" && (s.phase === "bossIntro" || (s.phase === "boss" && CHASES.has(s.boss.act))) && hero.act !== "carry" && hero.act !== "spin" ? s.boss : null;
}

export function createChase() {
  let /** How far it has climbed. */ high = 0, /** 0 the usual camera, 1 this one. */ on = 0, x = 0, z = 0, away = 0, /** How much peg and line count, 0 to 1. */ peg = 0, last = -1;
  /** The middle of these things in the picture, and how far from it the camera has to be. */
  const fit = (things: Thing[], heading: number, tall: number, wide: number, down: number): [number, number, number] => {
    const c = Math.cos(heading), n = Math.sin(heading), side = (t: Thing) => { const [a, b] = xz(t.at); return a * c + b * n; }, ahead = (t: Thing) => { const [a, b] = xz(t.at); return a * n - b * c; };
    const s = (Math.min(...things.map((t) => side(t) - t.size[0])) + Math.max(...things.map((t) => side(t) + t.size[0]))) / 2, a = (Math.min(...things.map(ahead)) + Math.max(...things.map(ahead))) / 2; let need = 0;
    for (const t of things) for (const y of [0, t.size[1]]) {
      const da = ahead(t) - a, dy = y - HIGH, deep = da * Math.cos(down) - dy * Math.sin(down), up = da * Math.sin(down) + dy * Math.cos(down);
      need = Math.max(need, (Math.abs(side(t) - s) + t.size[0]) / wide - deep, Math.abs(up) / tall - deep);
    }
    return [s * c + a * n, s * n - a * c, need];
  };
  return {
    /** How fast the camera turns, in radians in a second. `off`: from its heading to the way from the hero to him. */
    turn(s: GameState, heading: number, off: number, gap: number, aspect: number): number {
      // For the show the camera stands in the middle of the board and looks outward over the peg: there is room behind it, and no jail before it.
      if (shows(s)) { const to = SHOW.heading - heading, left = Math.atan2(Math.sin(to), Math.cos(to)); const most = SHOW.turn[aspect < 1 ? 1 : 0]; return Math.max(-most, Math.min(most, left * 1.8)); }
      // Right behind him the hero is hidden from above too, so the camera goes round quickly.
      const k = aspect < 1 ? 1 : 0, tight = gap < TIGHT.gap && Math.abs(off) > TIGHT.off;
      // From above an upright screen shows him before the hero and behind him. The camera takes the nearer way.
      const to = k && !tight && Math.abs(off) > Math.PI / 2 ? off - Math.sign(off) * Math.PI : off, more = Math.abs(to) - SLACK[k];
      return more > 0 ? Math.sign(to) * Math.min(tight ? TIGHT.fast : FASTEST[k], more * (tight ? 3 : PULL[k])) : 0;
    },
    /** How much steeper than usual the camera looks. */
    climb(dt: number, s: GameState, him: Boss | null, hero: Vector3, heading: number, eye: Vector3, w: WorldSpec | null): number {
      let goal = him && starts(s) ? START.climb : 0;
      if (him && w) {
        const x = him.pos[0] - hero.x, z = him.pos[2] - hero.z, before = z * Math.cos(heading) - x * Math.sin(heading), aside = Math.abs(x * Math.cos(heading) + z * Math.sin(heading));
        if (before > 0) goal = Math.max(goal, CLIMB * Math.max(0, Math.min(1, (CLOSE[0] - aside) / (CLOSE[0] - CLOSE[1]))));
        // Over the rim it looks down over the things that stand there.
        goal = Math.max(goal, CLIMB * Math.max(0, Math.min(1, (Math.hypot(eye.x, eye.z) - w.radius + RIM + 1) / RIM)));
      }
      high += (goal - high) * ease(!him ? 2 : goal > high ? UP : SINK, dt);
      return high;
    },
    /** Moves `mid`, the middle of the picture, and returns how far from it the camera stands. `tall`: half the height of the picture one meter away. */
    frame(dt: number, s: GameState, w: WorldSpec | null, him: Boss | null, hero: Vector3, heading: number, mid: Vector3, far: number, tall: number, aspect: number, steep: number): number {
      on += ((him ? 1 : 0) - on) * ease(him ? 3 : 4, dt); if (!him || !w) { if (on < 0.02) { last = -1; return far; } mid.x += (x - mid.x) * on; mid.z += (z - mid.z) * on; return far + (away - far) * on; }
      const pegs = w.solids.filter((o) => o.look === "peg"), upright = aspect < 1 ? 1 : 0, most = MOST[upright], top = tall * INSIDE, wide = top * aspect, slope = SLOPE + steep, down = slope - LESS, /** As in camera.ts: a steep camera comes nearer. */ near = 1 - steep * 0.35;
      // The peg with the cord around it counts. Without a cord it is the one nearest to both.
      const way = (i: number) => { const [a, , b] = pegs[i].pos; return Math.hypot(a - hero.x, b - hero.z) + Math.hypot(a - him.pos[0], b - him.pos[2]) - (i === last ? 2 : 0); };
      const n = him.x.n ?? 0, next = n > 0 ? him.x[`p${n - 1}`] : pegs.reduce((best, _, i) => ((him.x[`gone${i}`] ?? 0) < 0.5 && (best < 0 || way(i) < way(best)) ? i : best), -1); if (next !== last) { if (last >= 0) peg = 0; last = next; }
      const show = shows(s), first: Thing = { at: hero, size: HERO[upright] }, one: Thing = { at: him.pos, size: HIM }, two = show && next >= 0 ? [one, { at: pegs[next].pos, size: PEG }] : [first, one], [ax, az, a] = fit(two, heading, top, wide, down), [bx, bz, b] = next >= 0 ? fit([first, one, { at: pegs[next].pos, size: PEG }, ...(him.parts ?? []).filter((p) => p.id === "line").map((p) => ({ at: p.pos, size: LINE }))], heading, top, wide, down) : [ax, az, a];
      peg += ((next >= 0 && b < most ? 1 : 0) - peg) * ease(2, dt); let tx = ax + (bx - ax) * peg, tz = az + (bz - az) * peg; const c = Math.cos(heading), e = Math.sin(heading);
      // Not over the rim: the things on the board would stand in the picture.
      const r = w.radius - RIM, along = tz * c - tx * e, k = along * along + r * r - tx * tx - tz * tz, edge = k > 0 ? (Math.sqrt(k) - along) / Math.cos(slope) : far, back = Math.max(starts(s) ? Math.min(edge, START.least[upright]) : 0, LEAST, Math.min(most, edge, a + (b - a) * peg));
      // Too far apart for one picture: the hero stays in it.
      const aside = (hero.x - tx) * c + (hero.z - tz) * e, room = Math.max(0, back * wide - HERO[upright][0]), over = show ? 0 : aside - Math.max(-room, Math.min(room, aside)); tx += c * over; tz += e * over;
      if (on < 0.05) { x = mid.x; z = mid.z; away = far; } const q = ease(4, dt); x += (tx - x) * q; z += (tz - z) * q; away += (back / near - away) * ease(back / near > away ? 4 : 1.6, dt);
      // The same in depth, and at once: a hero who flees toward the camera must not slip out under the picture. This may bring the camera over the rim.
      const eye = FROM + away * near * Math.sin(slope), flat = away * near * Math.cos(slope), least = (eye - FEET) / Math.tan(Math.atan((eye - LOOK) / flat) + Math.atan(top)) - flat, short = show ? 0 : Math.min(0, (hero.x - x) * e - (hero.z - z) * c - least); x += e * short; z -= c * short;
      mid.x += (x - mid.x) * on; mid.z += (z - mid.z) * on; return far + (away - far) * on;
    },
  };
}
