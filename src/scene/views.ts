/**
 * What the camera has to know about each boss. The first nine are in this table. Every boss after them has it in his own file, as `export const view: BossView` in `bosses/<boss>.ts`,
 * and `parts.ts` puts it in here when he is loaded. Without one the camera keeps hero and boss in the picture as always.
 */
import type { Boss, BossId, V3 } from "../contract.ts";

/** The entrance of a boss whose trick happens beside him: the middle of it, the headings to choose from (the first with the fewest heroes in the way, and in a long show rather a near one), what of it nobody may hide, how much steeper than usual the camera looks, what must fit in (width and height in meters), the seconds of the way in and of the way back to the hero, and whether he looks at the hero, so that his face must be seen from there. A show that goes on over several acts is over after `until` seconds of the entrance, and when something comes toward the camera, the middle of the picture lies `near` meters nearer to it. Without `until` it begins with the act `rise` and ends with the act `show`. */
export type Stage = { at: V3; headings: number[]; keep: V3[]; climb: number; fit: [number, number]; go: number; back: number; face?: boolean; until?: number; near?: number };
/** While something large on the floor has to be read, the camera looks along `turn` and does not turn with the hero, so the stick keeps its direction too. It stands `back` meters farther back, looks `climb` steeper, and its middle leans from the hero to `at` (x, z): `lean` of the way, 0 to 1, and `most` meters at most. */
export type Sheet = { turn: number; back: number; climb: number; at: [number, number]; lean: number; most: number;
  /** A room-height aim above the floor for a temporarily elevated scene. */
  high?: number;
};
export type BossView = {
  stage?: Stage;
  /** What the player has to read on him before he attacks: how far before him and how high it is. The camera climbs when a raised wall hides it. */
  sign?: { out: number; high: number };
  /** A wide boss with long lines needs a wider view: so many meters farther back in his fight. */
  wide?: number;
  /** On an upright screen a boss with wings does not fit in from near by: so many meters farther back, and so far (0 to 1) from the hero toward him lies the middle of the picture. */
  slim?: { back: number; lean: number };
  /** After a switch to a friend on the other side of this boss, the camera turns to him fast, because he is there only for a moment: for so long (seconds), and how fast at most. */
  swift?: { time: number; most: number };
  /** A thrown boss who flies out of the picture: the camera turns after him so fast at most (radians in a second), and goes back so far (meters). */
  chase?: { most: number; back: number };
  /** His parts are as tall as a hero and can hide him, so the camera climbs over them. */
  tall?: true;
  /** null: nothing has to be read now. `hero`: where he is. `upright`: the screen. */
  sheet?(b: Boss, hero: { x: number; z: number }, upright: boolean): Sheet | null;
};

const soft = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
export const VIEWS: Partial<Record<BossId, BossView>> = {
  ghost: { tall: true },
  word: { tall: true },
  // He is 9 m wide, and his flags reach 17 m.
  pitch: { tall: true, wide: 2.4 },
  // The sign is the window in his belly.
  robot: { stage: { at: [-6.9, 1.7, -4.3], headings: [0.12, -0.2, 0.4, -0.5, 0.65], keep: [[-7.45, 0, -2.6], [-7.45, 0, -2.6], [-4.8, 0, -6]], climb: 0.1, fit: [10, 5.8], go: 1.5, back: 1.7 }, sign: { out: 0.75, high: 1.05 } },
  sock: { stage: { at: [4, 2.4, -6.2], headings: [1.45, 1.75, -1.45, -1.75], keep: [[4.2, 0, -4.8], [5.6, 0, -10.6]], climb: 0, fit: [7.5, 8.2], go: 1.5, back: 1.4, face: true }, swift: { time: 0.6, most: 5 } },
  octopus: { stage: { at: [-0.7, 3.4, -5], headings: [0, 0.3, -0.3, 0.55, -0.55], keep: [[2, 0, -6], [2, 0, -6], [-3.3, 0, -4]], climb: 0.08, fit: [9.2, 8], go: 1.5, back: 1.2 }, chase: { most: 3.6, back: 3 } },
  dragon: { tall: true, slim: { back: 3.6, lean: 0.45 } },
  scribble: {
    tall: true,
    // He draws a small lion on the sheet. It stands up, walks toward the camera and falls.
    stage: { at: [0, 1.3, -2], headings: [0, 0.35, -0.35, 0.7, -0.7], keep: [[0, 0, -3], [0, 0, -2], [0, 0, -1], [0, 0, 0.5]], climb: 0.24, fit: [8.4, 11.4], go: 2.2, back: 1.3, until: 11.3, near: 2 },
    // While he draws. Two pictures do not fit on an upright screen: there it leans to the one that is nearer to the hero.
    sheet(b, hero, upright) {
      const x = b.x; if (x.demo || !(b.act === "ready" || b.act === "draw" || (b.act === "admire" && b.t < 0.7))) return null;
      const way = (n: 0 | 1) => Math.hypot(x[`px${n}`] - hero.x, x[`pz${n}`] - hero.z), i = !x.pic1 ? 0 : upright ? soft((way(0) - way(1)) / 4 + 0.5) : 0.5, mix = (p: number, q: number) => (i ? p * (1 - i) + q * i : p);
      return { turn: x.turn0, back: (upright ? 8 : 3.6) + (x.pic1 ? (upright ? 2 : 0.8) : 0), climb: 0.3, at: [mix(x.px0, x.px1), mix(x.pz0, x.pz1)], lean: 0.55, most: 5 };
    },
  },
};
