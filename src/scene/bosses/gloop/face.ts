/** Three different blinks and an iris that moves with each gel pocket. */
import { CapsuleGeometry, Matrix4, SphereGeometry, TorusGeometry } from "three";
import type { MoodName } from "../../bricks/face.ts";
import { blink } from "../../bricks/motion.ts";
import type { Piece } from "../../bricks/pieces.ts";

export const GLOOP_EYES = [[-.472, 1.602, .609], [.528, 1.427, .560], [.119, 2.002, .532]] as const;
const RADII = [.229, .184, .211], TILTS = [-.135, .231, -.076], LENGTH = [1.045, 1.154, .976];
const LIDS = ["#83cba7", "#59afab", "#a3d6a6"];
export const GLOOP_FACE = GLOOP_EYES.length * 4 + 3;

type Mood = { lid: number; brow: number; tilt: number; smile: number; open: number; pupil: number };
const MOODS: Record<MoodName, Mood> = {
  glad: { lid: .14, brow: .180, tilt: -.064, smile: .82, open: .10, pupil: 1.12 },
  smug: { lid: .66, brow: -.045, tilt: .72, smile: -.67, open: .14, pupil: .68 },
  angry: { lid: .24, brow: -.02, tilt: .61, smile: -.75, open: .20, pupil: .83 },
  scared: { lid: 0, brow: .34, tilt: -.513, smile: 0, open: .66, pupil: .59 },
  shout: { lid: .04, brow: .22, tilt: .19, smile: 0, open: 1, pupil: .81 },
  sad: { lid: .37, brow: .27, tilt: -.42, smile: -.71, open: .08, pupil: 1.12 },
  dizzy: { lid: .25, brow: .21, tilt: -.36, smile: 0, open: .57, pupil: .63 },
  asleep: { lid: 1, brow: .11, tilt: 0, smile: .34, open: .16, pupil: .84 },
  proud: { lid: .30, brow: .29, tilt: -.125, smile: .76, open: 0, pupil: .96 },
};

export function threeEyes(first: number, fine = true) {
  const pieces: Piece[] = [], n = fine ? 16 : 9, rows = fine ? 10 : 6;
  const orb = new SphereGeometry(1, n, rows), lid = new SphereGeometry(1, n, fine ? 6 : 4, 0, Math.PI * 2, 0, Math.PI / 2);
  const brow = new CapsuleGeometry(.025, .133, fine ? 3 : 2, fine ? 8 : 6);
  const mouth = first + GLOOP_EYES.length * 4;
  for (let i = 0; i < GLOOP_EYES.length; i++) {
    const j = first + i * 4, radius = RADII[i];
    pieces.push({ shape: orb, size: [radius, radius * LENGTH[i], radius * .62], color: "#ffefca", glow: .05, bone: j });
    pieces.push({ shape: orb, size: [radius * .477, radius * .477, radius * .149], color: i === 1 ? "#457288" : "#39675f", bone: j + 1 });
    pieces.push({ shape: orb, at: [0, 0, .028], size: [radius * .319, radius * .340, radius * .143], color: "#273649", bone: j + 1 });
    pieces.push({ shape: orb, at: [radius * -.140, radius * .161, .055], size: [radius * .131, radius * .124, radius * .066],
      color: "#fcf7df", glow: .39, bone: j + 1 });
    pieces.push({ shape: lid, color: LIDS[i], glow: .009, bone: j + 2 });
    pieces.push({ shape: brow, turn: [0, 0, Math.PI / 2], color: i === 1 ? "#3f8183" : "#569281", bone: j + 3 });
  }
  pieces.push({ shape: orb, size: [.210, .200, .051], color: "#315964", bone: mouth });
  pieces.push({ shape: orb, size: [.106, .055, .029], color: "#e5a7a3", bone: mouth + 1 });
  pieces.push({ shape: new TorusGeometry(1, .105, fine ? 6 : 4, fine ? 20 : 12, Math.PI * .73),
    turn: [0, 0, Math.PI * 1.135], size: [.190, .130, .162], color: "#396a71", bone: mouth + 2 });

  const current: Mood = { ...MOODS.glad }, awake = [1, 1, 1];
  const base = new Matrix4(), turn = new Matrix4(), temp = new Matrix4();
  function frame(bones: Matrix4[], head: Matrix4, mood: MoodName, tick: number,
    look: readonly [number, number] = [0, 0], quick = .6, visibilityMask = 7): void {
    const next = MOODS[mood];
    for (const key of Object.keys(next) as (keyof Mood)[]) current[key] += (next[key] - current[key]) * quick;
    for (const [i, [x, y, z]] of GLOOP_EYES.entries()) {
      const j = first + i * 4, r = RADII[i], long = LENGTH[i], tilt = TILTS[i];
      awake[i] += (((visibilityMask >> i) & 1) - awake[i]) * quick;
      const size = Math.max(.001, awake[i]);
      const when = tick + (i === 2 ? .11 : i * .021);
      const closed = current.lid + (i === 1 ? .097 : 0);
      const lid = Math.min(1, Math.max(closed, mood === "asleep" ? 1 : blink(when)));
      const gazeX = mood === "dizzy" ? .42 * Math.cos(tick * 9.3 + i * 1.18) : look[0] * .44 + (i - 1) * .05;
      const gazeY = mood === "dizzy" ? .32 * Math.sin(tick * 9.1 + i * .85) : look[1] * .36;
      base.copy(head).multiply(temp.makeTranslation(x, y, z)).multiply(turn.makeRotationY(tilt));
      bones[j].copy(base).multiply(temp.makeScale(size, size, size));
      bones[j + 1].copy(base).multiply(temp.makeTranslation(gazeX * r * size, gazeY * r * long * size, r * .45 * size))
        .multiply(temp.makeScale(current.pupil * size, current.pupil * size, size));
      bones[j + 2].copy(base).multiply(temp.makeScale(r * 1.026 * size, r * long * 1.035 * size, r * .654 * size))
        .multiply(turn.makeRotationZ(tilt - current.tilt * (i === 0 ? -1 : 1)))
        .multiply(turn.makeRotationX(-.98 + 1.55 * lid));
      bones[j + 3].copy(base).multiply(temp.makeTranslation(0, r * (1.32 + .59 * current.brow) * size, r * .23 * size))
        .multiply(turn.makeRotationZ(-current.tilt * (i === 0 ? -1 : 1) + tilt * .53))
        .multiply(temp.makeScale(size, size, size));
    }

    const amount = current.open, line = Math.abs(current.smile) * Math.max(0, 1 - amount * 1.6);
    const smileZ = .628, smileY = 1.153, sign = current.smile < 0 ? -1 : 1;
    bones[mouth].copy(head).multiply(temp.makeTranslation(.057, smileY, smileZ))
      .multiply(temp.makeScale(.58 + .39 * amount, Math.max(.001, amount * .81), amount > .04 ? 1 : .001));
    bones[mouth + 1].copy(head).multiply(temp.makeTranslation(.058, smileY - .111 * amount, smileZ + .042))
      .multiply(temp.makeScale(Math.max(.001, amount), Math.max(.001, amount), amount > .31 ? 1 : .001));
    bones[mouth + 2].copy(head).multiply(temp.makeTranslation(.060, smileY + sign * .078, smileZ + .018))
      .multiply(turn.makeRotationZ(sign > 0 ? -.060 : Math.PI))
      .multiply(temp.makeScale(1.0, Math.max(.001, line), line > .05 ? 1 : .001));
  }

  return { pieces, frame };
}
