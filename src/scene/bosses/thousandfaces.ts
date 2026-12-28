/** Mister Mask welcomes the actor once the costume matches the framed print. */
import { Group, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import { CAPE_LANDS } from "../../worlds/dressup.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/dressup/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./thousandfaces/model.ts";
import { bend, pose, type Pose } from "./thousandfaces/poses.ts";

bossSize.thousandfaces = { shade: 0.9, high: TALL, wide: 1.16 };
const MOOD: Record<string, MoodName> = {
  enter: "sad", show: "sad", wait: "smug", gust: "scared", hug: "glad", laugh: "shout",
  dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad",
};

export function createThousandfaces(): ScenePart {
  const root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } });
  const now: Pose = JOINT.map(() => [0, 0, 0]);
  root.name = "thousandfaces";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null,
    looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world);
      if (body) return;
      const fine = tier !== "low";
      joints = jointed(JOINTS, { rim: .6, gloss: .3 });
      looks = face(fine);
      body = new Mesh(draw(fine), joints.material);
      body.name = "Mister Mask";
      body.frustumCulled = false;
      body.matrixAutoUpdate = false;
      pads = createPads(fine);
      root.add(body, pads.root);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss;
      if (!body || !joints || !pads || !looks) return;
      pads.show(state, dt, alpha, time);
      body.visible = stand.frame(state, "thousandfaces", dt, alpha, time);
      if (!b || !body.visible) return;
      body.matrix.copy(stand.matrix);
      body.matrixWorldNeedsUpdate = true;
      if (!stand.beat) return;
      const k = Math.min(1, b.t / Math.max(.01, b.dur));
      const wrong = b.act === "wait" && b.parts?.some(p => p.act === "wrong");
      const mood = wrong ? "sad" : MOOD[b.act] ?? "smug";
      const goal = pose(b.act, b.t, k, stand.way, Math.min(1, stand.speed / 3), time);
      bend(joints.bones, now, goal, stand.first ? 1 : .55);
      looks.frame(joints.bones, joints.bones[J.head], mood, stand.tick,
        [.5 * Math.sin(time * .7), 0], stand.first ? 1 : .6);
    },
    clear() {
      body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose();
      root.clear(); body = null; joints = null; looks = null; pads = null;
    },
  };
}

const FREE = new Set(["dizzy", "carried", "flying", "jailed"]);
export const view: BossView = {
  stage: {
    at: [0, 1.88, 5.84], headings: [0, -.14, .14], keep: [[-3.6, 1.15, 5], [3.6, 1.15, 5]],
    climb: .17, fit: [12.57, 12.38], go: .68, back: .93, until: 5.7,
  },
  sheet(b, hero, upright) {
    if (FREE.has(b.act)) return null;
    if (b.act === "hug" || b.act === "laugh") {
      // Move to the open side of the embrace, keeping both faces in view.
      const side = b.x.slot === 1 ? 1 : -1;
      const bearing = Math.atan2(b.pos[0] - hero.x, hero.z - b.pos[2]);
      const angle = bearing + side * 1.206;
      return { at: [b.pos[0], b.pos[2]], turn: Math.max(-.962, Math.min(.962, angle)),
        back: (upright ? 4.9 : .89) + .89 * Math.hypot(hero.x - b.pos[0], hero.z - b.pos[2]),
        lean: .58, most: 5.6, climb: .131 };
    }
    const i = 2 * (b.x.slot || 0);
    const a = b.parts?.[i], c = b.parts?.[i + 1];
    if (!a || !c) return null;
    // Make space for the far cape before it starts moving in the gust.
    const blown = i === 2 && !b.x.wind ? CAPE_LANDS[0] : b.act === "gust" ? b.x.toX : c.pos[0];
    const span = Math.abs(a.pos[0] - blown), depth = Math.max(0, hero.z - a.pos[2]);
    const midX = (a.pos[0] + blown) / 2, midZ = (a.pos[2] + c.pos[2]) / 2;
    // The gust pushes the cape into the foreground. On a wide phone, keep
    // that card above the action buttons as the player crosses the stage.
    if (i === 2 && !upright) {
      const pull = Math.max(-2.3, Math.min(5, (midZ - hero.z) * .64 + 2.76));
      return { turn: 0, at: [midX + 1.28, hero.z + pull], lean: .754, most: 6.75,
        back: 9.9 + Math.max(0, span - 8) * .65 + depth * .28, climb: .217 };
    }
    const towards = Math.max(-2.3, Math.min(2.3, (midZ - hero.z) * .31));
    return {
      turn: 0, at: [midX, hero.z + towards], lean: upright ? .919 : .566, most: 6.75,
      back: (upright ? 8.45 + span * 2.094 : 5.99 + Math.max(0, span - 7) * .66) + depth * .34,
      climb: .246,
    };
  },
};
