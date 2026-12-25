/** Where everybody of the ending is. All places: [right, up, out of the wall] in meters, from the middle of the frame for the photo. */
import type { BossId, Unit, V3 } from "../../contract.ts";

/** The heroes stand behind the children, so nobody ever covers them. High and pointed ones are at the back, wide ones at the sides. */
type Places = { heroes: Partial<Record<BossId, V3>>; children: V3[]; pals: V3[] };
/** The photo, and every screen that is wider than high. */
export const BROAD: Places = {
  heroes: {
    pitch: [0, 1.95, 1.5], word: [-1.5, 1.75, 1.6], robot: [1.5, 1.75, 1.6], dragon: [-2.75, 1.4, 1.8], vacuum: [2.75, 1.2, 1.8],
    scribble: [0, 0.95, 2.1], ghost: [-1.75, 0.35, 2.4], octopus: [1.95, 0.15, 2.4], sock: [-2.9, 0, 2.6],
  },
  children: [[-0.66, 0.1, 3.7], [0.66, 0.1, 3.7]], pals: [[0, 0, 3.4], [-1.4, 0, 3.3], [2.75, 0, 3]],
};
/** An upright screen: three in a row, and the rows higher. */
export const TALL: Places = {
  heroes: {
    word: [0, 3.75, 1.4], dragon: [-1.55, 3.3, 1.5], robot: [1.5, 3.7, 1.5],
    pitch: [0, 2.3, 1.7], sock: [-1.65, 1.75, 1.9], vacuum: [1.6, 2.2, 1.9],
    scribble: [0, 0.95, 2.2], ghost: [-1.6, 0.35, 2.4], octopus: [1.6, 0.62, 2.4],
  },
  children: [[-0.62, 0.1, 3.7], [0.62, 0.1, 3.7]], pals: [[0, 0, 3.4], [-1.45, 0, 3.4], [1.5, 0, 3.4]],
};
/** For a hero who is not in the lists yet. */
export const FREE: V3 = [0, 2.6, 1.2];

/** On the way along the hall the heroes fly behind the children in the order of the photo, so nobody crosses another one when they land. Beside the middle of the view. */
export function flight(id: BossId, tall: boolean): V3 { const [x, y, z] = BROAD.heroes[id] ?? FREE; return tall ? [x * 0.7 - 0.9, y * 0.5, z] : [x * 0.95 - 1.3, y * 0.5, z]; }
export const LEAD: V3[] = [[2.7, 0.75, 3.7], [1.9, 0.3, 4.4]], LEAD_TALL: V3[] = [[1.5, 0.75, 3.7], [0.8, 0.2, 4.4]];

/** When they step aside, the children and the pals go where the museum shows them beside a picture: place and heading. The heroes go out of the view. */
export const CHILD_ENDS: V3[] = [[-2.45, 0.2, 1.1], [2.45, 0.3, 1]], CHILD_TURNS = [0.75, -0.75], PAL_ENDS: V3[] = [[3.1, 0.15, 1.8], [-3.05, 0.1, 1.9], [2.6, 0.1, 2.4]], PAL_TURNS = [-0.8, 0.7, -0.5];
/** The look of each pal, so that the museum goes on with the same three. */
export const PAL_LOOKS = [2, 1, 3];
/** Seconds of the cheering in which each of them holds still for the photo, chosen by eye: the face is free and looks at us. */
export const HOLD: Partial<Record<Unit["kind"], number>> = { lamine: 0.214, sprinkle: 0.214, ghost: 0.214, pitch: 0.108, robot: 0.321, sock: 0.054, dragon: 0.001, pal: 0.054 };
/** Their arms would hide a face when they cheer. */
export const QUIET: BossId[] = ["word", "octopus", "scribble", "vacuum"];
