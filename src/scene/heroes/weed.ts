/** Wally sends a seed umbrella. Sprouts come up below the crooks and then sink into the garden. */
import { Group, InstancedMesh, Matrix4, Mesh, Vector3 } from "three";
import type { GameState, PowerShot } from "../../contract.ts";
import { draw, drawSeed, drawSprout, face, GOLD, GRASS, J, JOINT, JOINTS, MOSS, PAPPUS, TALL } from "../bosses/weed/model.ts";
import { bend, pose, type Pose } from "../bosses/weed/poses.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed, matte } from "../bricks/pieces.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

const SIZE = 0.57, TAU = Math.PI * 2, PATCH = 7, LIFTS = 3;
const MOOD: Record<string, MoodName> = {
  kick: "proud", blowSeed: "shout", spin: "shout", toss: "shout", squashed: "dizzy",
  carried: "scared", flying: "dizzy", turned: "smug", sorry: "sad",
};
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const open = (k: number) => 1 - (1 - k) ** 3;

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]);
  const place = new Matrix4(), turn = new Matrix4(), inverse = new Matrix4(), probe = new Vector3();
  let body: Mesh | null = null, seed: Mesh | null = null, sprouts: InstancedMesh | null = null;
  let joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null;
  let way = 0, previous = "";
  root.name = "Wally Weed hero";

  function showSeed(s: PowerShot | undefined): void {
    if (!seed) return;
    seed.visible = s?.act === "seed";
    if (!s || s.act !== "seed") return;
    const k = clamp(s.t / s.dur), drift = Math.sin(k * TAU);
    seed.matrix.makeRotationY(Math.PI - s.heading)
      .multiply(turn.makeRotationZ(-0.41 + 0.65 * drift))
      .multiply(turn.makeRotationX(0.14 + 0.34 * Math.cos(k * TAU)))
      .scale(probe.setScalar(0.72 + 0.16 * Math.sin(k * Math.PI)))
      .setPosition(s.pos[0], s.pos[1] + 0.24, s.pos[2]);
    seed.matrixWorldNeedsUpdate = true;
  }

  function showSprouts(s: PowerShot | undefined, state: GameState, time: number): void {
    if (!sprouts) return;
    sprouts.visible = s?.act === "grow" || s?.act === "fade";
    if (!s || !sprouts.visible) return;
    const next = s.act === "grow", k = clamp(s.t / s.dur), fade = next ? 1 : 1 - k;
    const mat = sprouts.material as ReturnType<typeof matte>;
    mat.opacity = fade;
    let count = 0;

    const plant = (x: number, z: number, yaw: number, amount: number, base: number) => {
      const slip = Math.sin(time * 8.5 + yaw * 3) * (0.085 + 0.11 * k);
      const rise = open(clamp(amount)) * (0.78 + 0.22 * fade);
      if (rise < 0.014) return;
      place.makeRotationY(yaw).multiply(turn.makeRotationZ(slip))
        .scale(probe.set(base * (0.52 + 0.48 * rise), base * rise, base * (0.52 + 0.48 * rise)))
        .setPosition(x, 0.018, z);
      sprouts!.setMatrixAt(count++, place);
    };

    for (let i = 0; i < PATCH; i++) {
      const a = s.heading + TAU * i / PATCH, d = s.r * (0.31 + 0.51 * ((i * 5) % PATCH) / PATCH);
      const grow = next ? (k - 0.055 * (i % 4)) * 4.5 : fade;
      plant(s.pos[0] + Math.sin(a) * d, s.pos[2] + Math.cos(a) * d, a, grow, 0.46 + 0.24 * Math.sin(i * 3.2) ** 2);
    }
    for (const id of s.units?.slice(0, LIFTS) ?? []) {
      const u = state.units.find((u) => u.id === id && u.act === "dizzy");
      if (!u) continue;
      plant(u.pos[0], u.pos[2], id * 1.2, next ? k * 6 : fade, 0.92 + Math.min(0.38, u.pos[1] * 0.18));
    }
    sprouts.count = count;
    sprouts.instanceMatrix.needsUpdate = true;
  }

  function gazeAt(moment: Moment, state: GameState): number {
    if (!body || moment.masked || moment.unit.id !== state.active) return 0;
    const target = state.units.find((u) => u.id === state.target);
    if (!target) return 0;
    inverse.copy(body.matrix).invert();
    probe.fromArray(target.pos).applyMatrix4(inverse);
    return probe.z > 0 ? Math.max(-0.80, Math.min(0.80, probe.x / probe.z)) : 0;
  }

  return {
    root,
    async prepare(tier) {
      if (body) return;
      const fine = tier === "high";
      joints = jointed(JOINTS, { rim: 0.67, gloss: 0.28 });
      looks = face(fine);
      body = new Mesh(draw(fine, true), joints.material);
      seed = new Mesh(drawSeed(fine), matte({ rim: 0.52, gloss: 0.30 }));
      const green = matte({ rim: 0.48, gloss: 0.37 });
      green.transparent = true;
      sprouts = new InstancedMesh(drawSprout(false), green, PATCH + LIFTS);
      body.name = "Wally"; seed.name = "Flying seed"; sprouts.name = "Seed sprouts";
      for (const mesh of [body, seed, sprouts]) {
        mesh.frustumCulled = false;
        mesh.matrixAutoUpdate = false;
        root.add(mesh);
      }
      seed.matrix.makeScale(0.001, 0.001, 0.001);
      for (let i = 0; i < PATCH + LIFTS; i++) sprouts.setMatrixAt(i, seed.matrix);
      sprouts.instanceMatrix.needsUpdate = true;
    },
    frame(moment, shots, state, dt, time) {
      if (!body || !joints || !looks) return;
      showSeed(shots[0]);
      showSprouts(shots[0], state, time);
      body.visible = moment !== null;
      if (!moment) { previous = ""; return; }
      heroAt(body.matrix, moment, SIZE);
      body.matrixWorldNeedsUpdate = true;
      way += moment.speed * dt / SIZE;
      const act = moment.act === "kick" && moment.shot ? "blowSeed" : moment.act;
      if (moment.fresh || previous !== act) {
        const first = previous === "";
        bend(joints.bones, now, pose(act, moment.t, moment.k, way, Math.min(1, moment.speed / 6), time), first ? 1 : 0.6);
        looks.frame(joints.bones, joints.bones[J.head], moment.masked ? "smug" : MOOD[act] ?? "glad", moment.tick, [gazeAt(moment, state), 0], first ? 1 : 0.60);
        previous = act;
      }
      if (moment.masked) joints.bones[J.mask].copy(joints.bones[J.head]);
      else joints.bones[J.mask].makeScale(0.001, 0.001, 0.001);
    },
    clear() {
      for (const mesh of [body, seed, sprouts]) {
        mesh?.geometry.dispose();
        (mesh?.material as { dispose(): void } | undefined)?.dispose();
      }
      sprouts?.dispose();
      root.clear();
      body = seed = sprouts = null;
      joints = looks = null;
      way = 0;
      previous = "";
    },
  };
}
const CLAY = { main: MOSS, second: GOLD, third: "#835734", trim: GRASS, cape: "#6556b8", white: PAPPUS };
export const hero: HeroFile = {
  id: "weed",
  body: { tall: TALL * SIZE, top: 1.86, thick: 0.42, wide: 0.55, stride: 0.75, swing: 0, bob: 0.035, moves: PAL },
  colors: paint(CLAY),
  turned: paint(CLAY, { color: "#68527e", amount: 0.66 }),
  load: async () => ({
    model: {
      bones: [
        { name: "body", pos: [0, 0, 0], parent: -1 },
        { name: "head", pos: [0, 1.02, 0.02], parent: 0 },
        ...(["L", "R"] as const).flatMap((side, i) => {
          const x = i ? -0.22 : 0.22, arm = 2 + i * 3;
          return [
            { name: `arm${side}`, pos: [x, 0.78, 0.02], parent: 0 },
            { name: `fore${side}`, pos: [x * 1.58, 0.68, 0.048], parent: arm },
            { name: `hand${side}`, pos: [x * 2.27, 0.61, 0.077], parent: arm + 1 },
          ] as { name: string; pos: [number, number, number]; parent: number }[];
        }),
      ],
    },
    part: createPart(),
  }),
};
