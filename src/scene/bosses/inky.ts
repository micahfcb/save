/** Inky's figure follows the fight. Pen Land paints the ground dots and the pictures they summon. */
import { Group, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./inky/model.ts";
import { bend, pose, type Pose } from "./inky/poses.ts";

bossSize.inky = { shade: .83, high: TALL, wide: .9 };
const MOOD: Record<string, MoodName> = { enter: "proud", draw: "smug", strike: "angry", cast: "shout", stuck: "scared", free: "angry", hurt: "shout", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createInky(): ScenePart {
  const root = new Group(), stand = createStand({ tall: TALL, jail: { side: -.94 } }), now: Pose = JOINT.map(() => [0, 0, 0]);
  root.name = "inky";
  let figure: { body: Mesh; joints: ReturnType<typeof jointed>; eyes: ReturnType<typeof face> } | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world);
      if (figure) return;
      const fine = tier !== "low", joints = jointed(JOINTS, { rim: .62, gloss: .42 }), eyes = face(fine);
      const body = new Mesh(draw(fine), joints.material);
      body.name = "inky loop";
      body.frustumCulled = false;
      body.matrixAutoUpdate = false;
      root.add(body);
      figure = { body, joints, eyes };
    },
    frame(dt, state, _events, alpha, time) {
      if (!figure) return;
      const b = state.boss, { body, joints, eyes } = figure;
      body.visible = stand.frame(state, "inky", dt, alpha, time);
      if (!b || !body.visible) return;
      body.matrix.copy(stand.matrix);
      body.matrixWorldNeedsUpdate = true;
      if (!stand.beat) return;
      const k = Math.min(1, b.t / Math.max(.01, b.dur)), speed = Math.min(1, stand.speed / 3), soft = stand.first ? 1 : .59;
      bend(joints.bones, now, pose(b.act, b.t, k, stand.way, speed, time), soft);
      const mark = b.parts?.[b.x.draw], look = mark && b.act === "draw" ? Math.atan2(mark.pos[0] - b.pos[0], b.pos[2] - mark.pos[2]) : b.heading;
      eyes.frame(joints.bones, joints.bones[J.head], MOOD[b.act] ?? "smug", stand.tick, [.65 * Math.sin(look - b.heading), b.act === "draw" ? -.22 : 0], soft);
    },
    clear() {
      figure?.body.geometry.dispose();
      figure?.joints.material.dispose();
      root.clear();
      figure = null;
    },
  };
}

export const view: BossView = {
  stage: { at: [0, 1.2, .2], headings: [.1, -.1, .3, -.3], keep: [[0, 0, 5.8], [-5.2, 0, 0], [5.2, 0, 0], [0, 1.3, -5]], climb: .16, fit: [13, 9.2], go: .85, back: .8, until: 4.82 },
  wide: 1.75,
  slim: { back: 2, lean: .4 },
};
