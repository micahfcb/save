/** King Wobble and his physical crown landing. */
import { Group, Matrix4, Vector3 } from "three";
import type { ScenePart, V3 } from "../../contract.ts";
import { WOBBLE_CROWN, WOBBLE_JELLY } from "../../worlds/jellycastle.ts";
import { createStand } from "../bricks/stand.ts";
import { calm } from "../kit.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createBounceField } from "../worlds/jellycastle/pads.ts";
import { createWobbleRig, J, JOINT, TALL } from "./wobble/model.ts";
import { bend, moodOf, pose, pulseOf, type Pose } from "./wobble/poses.ts";

bossSize.wobble = { shade: 1.8, high: TALL, wide: 2.12 };
const LOOSE = new Set(["dizzy", "carried", "flying", "jailed"]);

export function createWobble(): ScenePart {
  const root = new Group(), stand = createStand({ tall: TALL, thick: 2.5, jail: { side: -1.35, size: 0.71 } });
  const now: Pose = JOINT.map(() => [0, 0, 0]);
  const inverse = new Matrix4(), point = new Vector3(), crown: V3 = [0, WOBBLE_CROWN.y, 0];
  let fig: ReturnType<typeof createWobbleRig> | null = null, field: ReturnType<typeof createBounceField> | null = null;
  root.name = "King Wobble and his jelly court";
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world);
      if (fig) return;
      const fine = tier !== "low";
      fig = createWobbleRig(fine);
      field = createBounceField(fine);
      root.add(fig.root, field.root);
    },
    frame(dt, state, _events, alpha, time) {
      if (!fig || !field) return;
      const b = state.boss?.id === "wobble" ? state.boss : null;
      field.show(b, time);
      fig.root.visible = stand.frame(state, "wobble", dt, alpha, time);
      if (!b || !fig.root.visible) return;
      fig.root.matrix.copy(stand.matrix);
      fig.root.matrixWorldNeedsUpdate = true;
      if (!stand.beat) return;
      const deck = LOOSE.has(b.act) ? undefined : b.parts?.[2]?.pos;
      if (deck) point.fromArray(deck).applyMatrix4(inverse.copy(stand.matrix).invert()).toArray(crown);
      const age = b.dur ? Math.min(1, b.t / b.dur) : 0;
      const echo = b.x.copy || 0, reduced = calm();
      const target = pose(b.act, b.t, age, stand.way, Math.min(1, stand.speed / 3), time, {
        crown: deck && crown,
        squash: echo > 0.012 && !reduced ? 1 - 0.205 * echo : undefined,
        wave: reduced ? 0 : 0.075 + 0.26 * echo,
      });
      if (reduced && target.gel) target.gel.wave = 0.039;
      const soft = stand.first || stand.fresh ? 1 : 0.62;
      const gel = bend(fig.bones, now, target, soft);
      fig.wobble(gel, pulseOf(b.act, b.t, age) + (b.x.launch ? 0.14 : 0));
      const player = state.units.find((u) => u.id === (b.x.who || state.active));
      const gaze = player ? Math.max(-0.85, Math.min(0.85, (player.pos[0] - b.pos[0]) * 0.16)) : Math.sin(time * 0.6) * 0.21;
      const up = player ? Math.max(-0.45, Math.min(0.84, (player.pos[1] - 2.65) * 0.27)) : 0;
      fig.face.frame(fig.bones, fig.bones[J.head], moodOf(b.act, age), stand.tick, [gaze, up], soft);
    },
    clear() {
      fig?.clear();
      field?.clear();
      root.clear();
      fig = field = null;
    },
  };
}

export const view: BossView = {
  tall: true,
  wide: 1.35,
  slim: { back: 2.35, lean: 0.43 },
  sign: { out: 0.3, high: 4.45 },
  stage: {
    at: [0.45, 2.75, -0.61], headings: [0.23, -0.25, 0.07, -0.12],
    keep: [[0, 4.45, -4.8], [0, 0.85, 3.8], [0, 6.5, -1]],
    climb: 0.05, fit: [8.4, 8.4], go: 0.9, back: 1.2, until: 12,
  },
  sheet(b, hero, upright) {
    if (LOOSE.has(b.act)) return null;
    const p = b.parts?.[0]?.pos ?? WOBBLE_JELLY;
    const landing = b.act === "crown-hit", flight = !!b.x.launch || landing;
    const nearPad = Math.hypot(hero.x - p[0], hero.z - p[2]) < 4.8;
    if (!nearPad && !flight && !b.x.who && !b.x.demo) return null;
    const duo = b.stage === 3 && !upright;
    const roomForControls = upright ? 0.92 : duo ? 6.2 : 3.22;
    const floorAhead = flight ? (upright ? 2.1 : 3.35) : duo ? 3.35 : (upright ? -1.7 : 0.5);
    const middle: [number, number] = [(b.pos[0] + p[0]) / 2 + roomForControls, p[2] + floorAhead];
    const thirdBounce = b.x.chain >= 2 && !!b.x.who;
    const reserve = flight ? (upright ? 11.3 : 9.4) : thirdBounce ? (upright ? 3.8 : 2.35) : 0;
    return {
      turn: flight || thirdBounce ? (upright ? 0.43 : 0.56) : (upright ? 0.095 : 0.30),
      back: (upright ? 4.25 : 4.92) + reserve,
      climb: flight ? 0.055 : 0.15,
      at: middle, lean: duo ? 0.63 : (flight ? 0.59 : 0.54),
      most: flight ? (upright ? 5.9 : 7.15) : duo ? 4.85 : 3.75,
    };
  },
};
