/** Rattle throws a toy. Its sound spreads along the sand as crooks slide toward it. */
import { Group, InstancedMesh, Matrix4, Mesh, SphereGeometry, TorusGeometry, Vector3 } from "three";
import type { GameState, PowerShot } from "../../contract.ts";
import { draw, drawToy, face, J, JOINT, sharkMaterial, TALL, TOY_CORAL, TOY_GOLD } from "../bosses/rattle/model.ts";
import { bend, pose, type Pose } from "../bosses/rattle/poses.ts";
import type { MoodName } from "../bricks/face.ts";
import { matte, piecesOf, type Piece } from "../bricks/pieces.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

const SIZE = 0.61, TAU = Math.PI * 2, PULSES = 3;
const MOOD: Record<string, MoodName> = {
  kick: "proud", throwRattle: "glad", spin: "shout", toss: "shout", swapIn: "glad", squashed: "dizzy",
  carried: "scared", flying: "dizzy", turned: "smug", sorry: "sad",
};

function soundGeometry(fine: boolean) {
  const n = fine ? 44 : 24, ball = new SphereGeometry(1, 9, 6);
  const p: Piece[] = [
    { shape: new TorusGeometry(0.987, 0.024, 6, n), turn: [Math.PI / 2, 0, 0], color: "#50f0e2", glow: 0.7 },
    { shape: new TorusGeometry(0.944, 0.012, 6, n), at: [0, 0.04, 0], turn: [Math.PI / 2, 0, 0], color: "#b3fff6", glow: 0.58 },
  ];
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12;
    p.push({
      shape: ball, at: [Math.sin(a) * 0.966, 0.049, Math.cos(a) * 0.966],
      size: [0.024, 0.046, 0.024], color: i % 3 ? "#c7fff8" : TOY_GOLD, glow: 0.58,
    });
  }
  return piecesOf(p);
}

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]);
  const place = new Matrix4(), turn = new Matrix4(), inverse = new Matrix4(), probe = new Vector3();
  let body: Mesh | null = null, toy: Mesh | null = null, sound: InstancedMesh | null = null;
  let joints: ReturnType<typeof sharkMaterial> | null = null, looks: ReturnType<typeof face> | null = null;
  let way = 0, previous = "";
  root.name = "Rattle Shark hero";

  function lure(shot: PowerShot | undefined): void {
    if (!toy || !sound) return;
    toy.visible = !!shot;
    sound.visible = !!shot && shot.act !== "out";
    if (!shot) return;
    const [x, y, z] = shot.pos, k = Math.min(1, shot.t / shot.dur);
    const out = shot.act === "out", call = shot.act === "call", fade = shot.act === "fade" ? 1 - k : 1;
    const turnToy = out ? -1.31 - TAU * k : -1.31 + (call ? Math.sin(shot.t * 64) * 0.22 * (1 - k) : 0);
    const size = 0.62 * fade;
    toy.matrix.makeRotationY(Math.PI - shot.heading)
      .multiply(turn.makeRotationZ(turnToy))
      .scale(probe.setScalar(Math.max(0.001, size)))
      .setPosition(x, y + 0.32 * fade, z);
    toy.matrixWorldNeedsUpdate = true;
    if (out) return;

    const material = sound.material as ReturnType<typeof matte>;
    material.opacity = fade * 0.80;
    for (let i = 0; i < PULSES; i++) {
      const phase = (0.13 + (call ? k : 1) * 1.35 + i / PULSES) % 1;
      const radius = shot.r * Math.min(1, Math.max(0.025, phase));
      place.makeRotationY(shot.heading + phase * 0.72)
        .scale(probe.set(radius, (0.6 + 0.4 * phase) * fade, radius))
        .setPosition(x, 0.043 + i * 0.026, z);
      sound.setMatrixAt(i, place);
    }
    sound.instanceMatrix.needsUpdate = true;
  }

  function gazeAt(moment: Moment, state: GameState): number {
    if (!body || moment.masked || moment.unit.id !== state.active) return 0;
    const target = state.units.find((u) => u.id === state.target);
    if (!target) return 0;
    inverse.copy(body.matrix).invert();
    probe.fromArray(target.pos).applyMatrix4(inverse);
    return probe.z > 0 ? Math.max(-0.8, Math.min(0.8, probe.x / probe.z)) : 0;
  }

  return {
    root,
    async prepare(tier) {
      if (body) return;
      const fine = tier === "high";
      joints = sharkMaterial();
      looks = face(fine);
      body = new Mesh(draw(fine, true), joints.material);
      toy = new Mesh(drawToy(fine), matte({ rim: 0.50, gloss: 0.44 }));
      const soundMaterial = matte({ rim: 0.35, gloss: 0.3 });
      soundMaterial.transparent = true;
      soundMaterial.depthWrite = false;
      sound = new InstancedMesh(soundGeometry(fine), soundMaterial, PULSES);
      body.name = "Rattle Shark"; toy.name = "Rattle lure"; sound.name = "Rattle sound";
      for (const mesh of [body, toy, sound]) {
        mesh.frustumCulled = false;
        mesh.matrixAutoUpdate = false;
        root.add(mesh);
      }
      toy.matrix.makeScale(0.001, 0.001, 0.001);
      for (let i = 0; i < PULSES; i++) sound.setMatrixAt(i, toy.matrix);
      sound.instanceMatrix.needsUpdate = true;
    },
    frame(moment, shots, state, dt, time) {
      if (!body || !joints || !looks) return;
      lure(shots[0]);
      body.visible = moment !== null;
      if (!moment) { previous = ""; return; }
      heroAt(body.matrix, moment, SIZE);
      body.matrixWorldNeedsUpdate = true;
      way += moment.speed * dt / SIZE;
      const act = moment.act === "kick" && moment.shot ? "throwRattle" : moment.act;
      if (moment.fresh || previous !== act) {
        const first = previous === "";
        bend(joints.bones, now, pose(act, moment.t, moment.k, way, Math.min(1, moment.speed / 6), time), first ? 1 : 0.58);
        looks.frame(joints.bones, joints.bones[J.head], moment.masked ? "smug" : MOOD[act] ?? "glad", moment.tick, [gazeAt(moment, state), 0], first ? 1 : 0.6);
        previous = act;
      }
      if (moment.masked) joints.bones[J.mask].copy(joints.bones[J.head]);
      else joints.bones[J.mask].makeScale(0.001, 0.001, 0.001);
    },
    clear() {
      for (const mesh of [body, toy, sound]) {
        mesh?.geometry.dispose();
        (mesh?.material as { dispose(): void } | undefined)?.dispose();
      }
      sound?.dispose();
      root.clear();
      body = toy = sound = null;
      joints = looks = null;
      way = 0;
      previous = "";
    },
  };
}

const CLAY = { main: "#8198aa", second: "#e1dcd0", third: "#628195", trim: TOY_CORAL, cape: "#1faabb", white: "#fcf1dd" };
export const hero: HeroFile = {
  id: "rattle",
  body: { tall: TALL * SIZE, top: 1.43, thick: 0.75, wide: 0.73, stride: 0.75, swing: 0, bob: 0.035, moves: PAL },
  colors: paint(CLAY),
  turned: paint(CLAY, { color: "#496580", amount: 0.65 }),
  load: async () => ({
    model: {
      bones: [
        { name: "body", pos: [0, 0, 0], parent: -1 },
        { name: "head", pos: [0, 0.8, 0.68], parent: 0 },
        ...(["L", "R"] as const).flatMap((side, i) => {
          const x = i ? -0.46 : 0.46, arm = 2 + i * 3;
          return [
            { name: `arm${side}`, pos: [x, 0.57, 0.22], parent: 0 },
            { name: `fore${side}`, pos: [x * 1.50, 0.56, 0.13], parent: arm },
            { name: `hand${side}`, pos: [x * 2.06, 0.56, 0.06], parent: arm + 1 },
          ] as { name: string; pos: [number, number, number]; parent: number }[];
        }),
      ],
    },
    part: createPart(),
  }),
};
