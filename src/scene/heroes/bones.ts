/** T-Bone's curved fossil spins out and returns along the simulation's arc. */
import { Group, InstancedMesh, Matrix4, Mesh, SphereGeometry, Vector3 } from "three";
import type { GameState, PowerShot } from "../../contract.ts";
import { CHALK, draw, drawBoomerang, face, IVORY, J, JOINT, JOINTS, SHALE, TALL, TEAL } from "../bosses/bones/model.ts";
import { bend, pose, type Pose } from "../bosses/bones/poses.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed, matte, piecesOf } from "../bricks/pieces.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

const SIZE = 0.59, MOTES = 6, PI = Math.PI;
const MOOD: Record<string, MoodName> = {
  kick: "proud", throwBone: "glad", spin: "shout", toss: "shout", squashed: "dizzy",
  carried: "scared", flying: "dizzy", sorry: "sad", turned: "smug",
};

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]);
  const turn = new Matrix4(), inverse = new Matrix4(), place = new Matrix4(), probe = new Vector3();
  let body: Mesh | null = null, thrower: Mesh | null = null, trail: InstancedMesh | null = null;
  let joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null;
  let way = 0, previous = "";
  root.name = "T-Bone hero";

  function effect(s: PowerShot | undefined, time: number) {
    if (!thrower || !trail) return;
    thrower.visible = trail.visible = !!s;
    if (!s) return;
    const k = Math.min(1, s.t / s.dur), fade = s.act === "fade" ? 1 - k : 1;
    const spin = 15 * time;
    const size = (0.63 + 0.088 * Math.min(1.2, s.r)) * (0.80 + 0.20 * fade);
    (thrower.material as ReturnType<typeof matte>).opacity = fade;
    thrower.matrix.makeRotationY(PI - s.heading)
      .multiply(turn.makeRotationX(0.97 + 0.28 * Math.sin(time * 10.1)))
      .multiply(turn.makeRotationZ(spin))
      .scale(probe.setScalar(size))
      .setPosition(s.pos[0], s.pos[1], s.pos[2]);
    thrower.matrixWorldNeedsUpdate = true;
    const dx = Math.sin(s.heading), dz = -Math.cos(s.heading);
    (trail.material as ReturnType<typeof matte>).opacity = 0.68 * fade;
    for (let i = 0; i < MOTES; i++) {
      const u = i / (MOTES - 1), back = 0.28 + 1.14 * u;
      const wave = Math.sin(time * 21.1 - i * 1.23) * (0.10 + 0.17 * u);
      const p = (0.31 - 0.18 * u) * fade;
      const x = s.pos[0] - dx * back - dz * wave, z = s.pos[2] - dz * back + dx * wave;
      place.makeRotationY(PI - s.heading).scale(probe.set(p, p, p * 1.43))
        .setPosition(x, Math.max(0.042, s.pos[1] - 0.18 * back + 0.075 * Math.sin(i * 1.18)), z);
      trail.setMatrixAt(i, place);
    }
    trail.instanceMatrix.needsUpdate = true;
  }

  function gazeAt(moment: Moment, state: GameState): number {
    if (!body || moment.masked || moment.unit.id !== state.active) return 0;
    const target = state.units.find((u) => u.id === state.target);
    if (!target) return 0;
    inverse.copy(body.matrix).invert();
    probe.fromArray(target.pos).applyMatrix4(inverse);
    return probe.z > 0 ? Math.max(-0.75, Math.min(0.75, probe.x / probe.z)) : 0;
  }

  return {
    root,
    async prepare(tier) {
      if (body) return;
      const fine = tier === "high";
      joints = jointed(JOINTS, { rim: 0.61, gloss: 0.28 });
      looks = face(fine);
      body = new Mesh(draw(fine, true), joints.material);
      const fossil = matte({ rim: 0.49, gloss: 0.40 }), dust = matte({ rim: 0.33, gloss: 0.26 });
      fossil.transparent = true;
      dust.transparent = true;
      dust.depthWrite = false;
      thrower = new Mesh(drawBoomerang(fine), fossil);
      trail = new InstancedMesh(piecesOf([
        { shape: new SphereGeometry(1, 10, 6), size: [0.15, 0.15, 0.34], color: "#82d3c4", glow: 0.25 },
        { shape: new SphereGeometry(1, 8, 5), at: [0.13, 0.07, 0.16], size: [0.061, 0.066, 0.12], color: CHALK, glow: 0.15 },
      ]), dust, MOTES);
      body.name = "T-Bone"; thrower.name = "Fossil boomerang"; trail.name = "Fossil trail";
      for (const mesh of [body, thrower, trail]) {
        mesh.frustumCulled = false;
        mesh.matrixAutoUpdate = false;
        root.add(mesh);
      }
      thrower.matrix.makeScale(0.001, 0.001, 0.001);
      for (let i = 0; i < MOTES; i++) trail.setMatrixAt(i, thrower.matrix);
      trail.instanceMatrix.needsUpdate = true;
    },
    frame(moment, shots, state, dt, time) {
      if (!body || !joints || !looks) return;
      effect(shots[0], time);
      body.visible = moment !== null;
      if (!moment) { previous = ""; return; }
      heroAt(body.matrix, moment, SIZE);
      body.matrixWorldNeedsUpdate = true;
      way += moment.speed * dt / SIZE;
      const act = moment.act === "kick" && moment.shot ? "throwBone" : moment.act;
      if (moment.fresh || previous !== act) {
        const first = previous === "";
        bend(joints.bones, now, pose(act, moment.t, moment.k, way, Math.min(1, moment.speed / 6), time), first ? 1 : 0.58);
        looks.frame(joints.bones, joints.bones[J.head], moment.masked ? "smug" : MOOD[act] ?? "glad", moment.tick, [gazeAt(moment, state), 0], first ? 1 : 0.62);
        previous = act;
      }
      if (moment.masked) joints.bones[J.mask].copy(joints.bones[J.head]);
      else joints.bones[J.mask].makeScale(0.001, 0.001, 0.001);
    },
    clear() {
      for (const mesh of [body, thrower, trail]) {
        mesh?.geometry.dispose();
        (mesh?.material as { dispose(): void } | undefined)?.dispose();
      }
      trail?.dispose();
      root.clear();
      body = thrower = trail = null;
      joints = looks = null;
      way = 0;
      previous = "";
    },
  };
}
const CLAY = { main: IVORY, second: CHALK, third: SHALE, trim: TEAL, cape: "#517f9d", white: "#fff6df" };
export const hero: HeroFile = {
  id: "bones",
  body: { tall: TALL * SIZE, top: 1.76, thick: 0.56, wide: 0.68, stride: 0.77, swing: 0, bob: 0.031, moves: PAL },
  colors: paint(CLAY),
  turned: paint(CLAY, { color: "#69597a", amount: 0.64 }),
  load: async () => ({
    model: {
      bones: [
        { name: "body", pos: [0, 0, 0], parent: -1 },
        { name: "head", pos: [0, 1.22, 0.28], parent: 0 },
        ...(["L", "R"] as const).flatMap((side, i) => {
          const x = i ? -0.29 : 0.29, arm = 2 + i * 3;
          return [
            { name: `arm${side}`, pos: [x, 1.06, 0.31], parent: 0 },
            { name: `fore${side}`, pos: [x * 1.27, 0.93, 0.36], parent: arm },
            { name: `hand${side}`, pos: [x * 1.47, 0.87, 0.47], parent: arm + 1 },
          ] as { name: string; pos: [number, number, number]; parent: number }[];
        }),
      ],
    },
    part: createPart(),
  }),
};
