/** Where everybody of the ending is. All places: [right, up, out of the wall] in meters, from the middle of the frame for the photo. */
import type { BossId, Unit, V3 } from "../../contract.ts";

export type Places = { heroes: Partial<Record<BossId, V3>>; children: V3[]; pals: V3[]; /** Half of the width, and how high the last head is. */ side: number; top: number };
/** Meters from side to side that somebody needs, with his arms down. Whoever is not here needs USUAL. */
const USUAL = 1.35, WIDE: Partial<Record<BossId, number>> = { word: 1.95, pitch: 1.6, dragon: 1.7, spider: 1.85, vacuum: 1.6, sock: 1.5, octopus: 1.6, turbo: 1.5, lacabaca: 1.6 };
/** Under the step of wood where the ceiling begins. */
const HEAD = 1.5, FOOT = 0.15, ROOF = 5.15;
/**
 * Like a class for its photo: rows, one above the other, and everybody looks out between two heads of the row before him. The wide ones stand at the ends.
 * The two children are in front of all of them, so nobody ever covers them, and they cover nobody. `rows`: so many.
 */
function crowd(heroes: BossId[], rows: number): Places {
  const need = (id: BossId) => WIDE[id] ?? USUAL, up = Math.min(1.05, (ROOF - HEAD - FOOT) / Math.max(1, rows - 1)), many = Array.from({ length: rows }, (_, r) => Math.floor((heroes.length + r) / rows));
  // A row of six and one of five or seven stand in the gaps of each other. Two rows that do not fit trade one hero.
  const wrong = () => many.flatMap((n, r) => ((n + r) % 2 === many[0] % 2 ? [] : [r])), out = wrong(); for (let i = 0; i + 1 < out.length; i += 2) { many[out[i]]++; many[out[i + 1]]--; }
  const odd = wrong(), line: BossId[][] = many.map(() => []); let r = 0;
  for (const id of heroes.map((id, i) => ({ id, i })).sort((a, b) => need(b.id) - need(a.id) || a.i - b.i).map((x) => x.id)) { while (line[r].length >= many[r]) r = (r + 1) % rows; line[r].push(id); r = (r + 1) % rows; }
  const spots: Places["heroes"] = {}; let side = 0;
  line.forEach((all, row) => {
    const long = all.reduce((sum, id) => sum + need(id), 0); let x = -long / 2 + (odd.length && odd.length < rows ? (odd.includes(row) ? USUAL : -USUAL) / 4 : 0); side = Math.max(side, long / 2 + 0.3);
    for (const id of [...all.filter((_, i) => i % 2 === 0), ...all.filter((_, i) => i % 2).reverse()]) { spots[id] = [x + need(id) / 2, FOOT + row * up, 2.9 - row * 0.4]; x += need(id); }
  });
  // The children stand before the two gaps of the first row that are nearest to the middle.
  const front = line[0].map((id) => spots[id]![0]).sort((a, b) => a - b), [a, b] = front.slice(1).map((x, i) => (x + front[i]) / 2).sort((p, q) => Math.abs(p) - Math.abs(q)).slice(0, 2).sort((p, q) => p - q);
  return { heroes: spots, children: [[a, 0.1, 3.9], [b, 0.1, 3.9]], pals: [[(a + b) / 2, 0, 3.6], [a - 0.95, 0, 3.5], [b + 0.95, 0, 3.5]], side, top: FOOT + (rows - 1) * up + HEAD };
}
/** `broad`: the photo, and every screen that is wider than high. `tall`: an upright screen has fewer in a row, and more rows. */
export const placesFor = (heroes: BossId[]): { broad: Places; tall: Places } => ({ broad: crowd(heroes, Math.max(2, Math.round(heroes.length / 6))), tall: crowd(heroes, Math.max(3, Math.round(heroes.length / 5))) });
/** For a hero who is not in the lists yet. */
export const FREE: V3 = [0, 2.6, 1.2];

/** On the way along the hall the heroes fly behind the children in the order of the photo, so nobody crosses another one when they land. The end of a long train is out of the view. Beside the middle of the view. */
export function flight(broad: Places, id: BossId, tall: boolean): V3 { const [x, y, z] = broad.heroes[id] ?? FREE, back = broad.side - 2.4; return tall ? [x * 0.7 - back * 0.7, y * 0.6, z] : [x * 0.95 - back, y * 0.6, z]; }
export const LEAD: V3[] = [[2.7, 0.75, 3.7], [1.9, 0.3, 4.4]], LEAD_TALL: V3[] = [[1.5, 0.75, 3.7], [0.8, 0.2, 4.4]];

/** When they step aside, the children and the pals go where the museum shows them beside a picture: place and heading. The heroes go out of the view. */
export const CHILD_ENDS: V3[] = [[-2.45, 0.2, 1.1], [2.45, 0.3, 1]], CHILD_TURNS = [0.75, -0.75], PAL_ENDS: V3[] = [[3.1, 0.15, 1.8], [-3.05, 0.1, 1.9], [2.6, 0.1, 2.4]], PAL_TURNS = [-0.8, 0.7, -0.5];
/** The look of each pal, so that the museum goes on with the same three. */
export const PAL_LOOKS = [2, 1, 3];
/** Seconds of the cheering in which each of them holds still for the photo, chosen by eye: the face is free and looks at us. */
export const HOLD: Partial<Record<Unit["kind"], number>> = { lamine: 0.214, sprinkle: 0.214, ghost: 0.214, pitch: 0.108, robot: 0.321, sock: 0.054, dragon: 0.001, pal: 0.054 };
/** Their arms would hide a face when they cheer. */
export const QUIET: BossId[] = ["word", "octopus", "scribble", "vacuum"];
