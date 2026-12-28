/** Jelly Nelly appears behind the lenses and leaves a ripple while she swims out of view. */
import { Group, Mesh } from "three";
import type { Boss, ScenePart, V3 } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { calm } from "../kit.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { fading, lesson } from "../worlds/gogglebay/lesson.ts";
import { draw, face, glass, J, JOINT, JOINTS, TALL } from "./nelly/model.ts";
import { bend, pose, type Pose } from "./nelly/poses.ts";

bossSize.nelly = { shade: 1.12, high: TALL, wide: 1.39 };
const MOOD: Record<string, MoodName> = {
  enter: "proud", search: "smug", fog: "smug", reveal: "glad", chase: "proud",
  warn: "angry", splash: "shout", whirl: "glad", touch: "scared",
  dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad",
};
const WHOLE = new Set(["dizzy", "carried", "flying", "jailed", "touch"]);
const HIDE = new Set(["carried", "flying", "jailed"]);
const ACT_POSE: Record<string, string> = { enter: "cheer", splash: "strike", whirl: "swim", touch: "stuck" };

export function createNelly(): ScenePart {
  const root = new Group(), figure = new Group(), stand = createStand({ tall: TALL, thick: 1.44, jail: { side: -1.2, size: 0.78 } });
  const angles: Pose = JOINT.map(() => [0, 0, 0]);
  root.name = "Nelly and the bubble trail";
  figure.name = "Jelly Nelly";
  figure.matrixAutoUpdate = false;
  let bell: ReturnType<typeof glass> | null = null, bellAlpha: ReturnType<typeof fading> | null = null;
  let body: Mesh | null = null, bones: ReturnType<typeof jointed> | null = null;
  let eyes: ReturnType<typeof face> | null = null, field: ReturnType<typeof lesson> | null = null;
  let visibility = 0, lastSight = -1;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world);
      if (body) return;
      const fine = tier !== "low";
      bones = jointed(JOINTS, { rim: 0.74, gloss: 0.41, tight: 24 });
      eyes = face(fine);
      body = new Mesh(draw(fine), bones.material);
      body.name = "Nelly's pearl and ribbons";
      body.frustumCulled = false;
      body.renderOrder = 2;
      bones.material.transparent = true;
      bones.material.depthWrite = true;
      bell = glass(fine);
      bell.name = "Nelly's iridescent bell";
      bell.renderOrder = 3;
      bell.frustumCulled = false;
      bellAlpha = fading(bell.material);
      field = lesson(fine);
      figure.add(body, bell);
      root.add(figure, field.root);
    },
    frame(dt, state, events, alpha, time) {
      if (!body || !bell || !bellAlpha || !bones || !eyes || !field) return;
      const b = state.boss?.id === "nelly" ? state.boss : null;
      for (const e of events) if (b && e.type === "boss" && (e.what === "splash" || e.what === "touch" || e.what === "calm")) field.splash(e.pos);
      const seen = !!b && (WHOLE.has(b.act) || !!b.x.clear || b.act === "enter" || !b.parts?.length);
      const end = b?.parts?.filter((p) => p.id.startsWith("bubble-") && p.act !== "off").length ?? 0;
      const near = !!b?.x.hunt && (b.x.next ?? 0) >= end;
      const target = seen ? 1 : near ? 0.43 : 0;
      if (lastSight < 0 || !b) visibility = target;
      else visibility += (target - visibility) * (1 - Math.exp(-dt * (seen ? 9.5 : 7.2)));
      lastSight = b ? visibility : -1;
      field.show(b, state, dt, time, 1 - visibility);
      figure.visible = stand.frame(state, "nelly", dt, alpha, time);
      if (!b || !figure.visible) return;
      figure.matrix.copy(stand.matrix);
      figure.matrixWorldNeedsUpdate = true;
      body.visible = visibility > 0.095;
      bones.material.opacity = visibility;
      bellAlpha.value = 0.065 + 0.935 * visibility;
      if (!stand.beat) return;
      const k = b.dur ? Math.min(1, b.t / b.dur) : 0, reduced = calm();
      const pace = Math.min(1, stand.speed / 2.8 + (b.x.hunt ? 0.24 : 0));
      const soft = stand.first || stand.fresh ? 1 : 0.58;
      bend(bones.bones, angles, pose(ACT_POSE[b.act] ?? b.act, b.t, k, stand.way, pace, reduced ? time * 0.42 : time), soft);
      const player = state.units.find((u) => u.id === (b.x.wear || state.active));
      const far = player ? Math.hypot(player.pos[0] - b.pos[0], player.pos[2] - b.pos[2]) : 3;
      const y = player ? Math.max(-0.63, Math.min(0.57, (player.pos[1] - 1.92) / Math.max(2, far) * 1.7)) : -0.16;
      const x = player ? Math.max(-0.63, Math.min(0.63, (player.pos[0] - b.pos[0]) / Math.max(2, far))) : Math.sin(time) * 0.14;
      eyes.frame(bones.bones, bones.bones[J.head], MOOD[b.act] ?? "glad", stand.tick, [x, y], soft);
      bell.rotation.z = (reduced ? 0.026 : 0.079) * Math.sin(time * 3.2) + angles[J.head][2] * 0.55;
      bell.scale.set(1.34 + (reduced ? 0 : 0.055) * Math.sin(time * 3.4), 1.43 - (reduced ? 0 : 0.061) * Math.sin(time * 3.4), 1.24);
    },
    clear() {
      body?.geometry.dispose();
      bones?.material.dispose();
      bell?.geometry.dispose();
      bell?.material.dispose();
      field?.clear();
      figure.clear();
      root.clear();
      body = bones = eyes = bell = bellAlpha = field = null;
      lastSight = -1;
    },
  };
}

const FIRST: V3 = [0, 0.55, 7.4];
export const view: BossView = {
  tall: true,
  wide: 1.45,
  slim: { back: 2.35, lean: 0.43 },
  sign: { out: 0.72, high: 1.95 },
  stage: {
    at: [-2.4, 1.55, 2.55], headings: [-0.27, -0.12, 0.12, 0.28],
    keep: [[0, 0.28, 10.3], FIRST, [-6.2, 2.7, -2.2]],
    climb: 0.15, fit: [13.7, 10.1], go: 0.94, back: 1.2, until: 8.6,
  },
  sheet(b, hero, upright) {
    if (HIDE.has(b.act) || b.act === "dizzy" || b.act === "touch") return null;
    const next = b.x.next || 0, marked = b.parts?.[1 + next];
    const track = !!b.x.hunt || !!b.x.wear;
    const point = track ? (marked?.id.startsWith("bubble-") && marked.act !== "off" ? marked.pos : b.pos) : b.parts?.[0]?.pos ?? FIRST;
    const gap = Math.hypot(point[0] - hero.x, point[2] - hero.z);
    const yaw = Math.atan2(point[0] - hero.x, Math.max(2.8, hero.z - point[2]));
    const turn = gap > 1.1 ? Math.max(-0.60, Math.min(0.60, yaw * 0.64)) : lastDirection(b);
    return {
      turn, back: upright ? 3.7 : 3.45, climb: b.act === "whirl" ? 0.23 : 0.14,
      at: [point[0] + (upright ? 0.32 : 1.92), point[2] + 1.5],
      lean: track ? 0.39 : 0.48, most: 3.3,
    };
  },
};

function lastDirection(b: Boss): number {
  const end = b.parts?.[5]?.pos ?? FIRST, start = b.parts?.[1]?.pos ?? FIRST;
  return Math.max(-0.34, Math.min(0.34, (end[0] - start[0]) * 0.065));
}
