/** Jumbo sends his carry-on wheeling down the ground. It tumbles when it comes to a stop. */
import { Group, Matrix4, Mesh, Vector3 } from "three";
import type { GameState, PowerShot } from "../../contract.ts";
import { CORAL, CREAM, draw, face, J, JOINT, JOINTS, NAVY, SKY, TALL } from "../bosses/jumbo/model.ts";
import { bend, pose, type Pose } from "../bosses/jumbo/poses.ts";
import { CASE_RADIUS, CASE_WHEELS, drawSuitcase } from "../bosses/jumbo/suitcase.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

const SIZE = 0.53, PI = Math.PI;
const MOOD: Record<string, MoodName> = {
  kick: "proud", suitcase: "glad", spin: "shout", toss: "shout", squashed: "dizzy",
  carried: "scared", flying: "dizzy", turned: "smug", sorry: "sad",
};

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]);
  const turn = new Matrix4(), pivot = new Matrix4(), inverse = new Matrix4(), probe = new Vector3();
  let body: Mesh | null = null, suitcase: Mesh | null = null, caseRig: ReturnType<typeof jointed> | null = null;
  let joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null;
  let way = 0, wheel = 0, previous = "";
  root.name = "Jumbo hero";

  function roll(s: PowerShot | undefined) {
    if (!suitcase || !caseRig) return;
    suitcase.visible = !!s;
    if (!s) return;
    const k = Math.min(1, s.t / s.dur);
    const rolling = s.act === "roll", tipping = s.act === "tip", fade = s.act === "fade" ? 1 - k : 1;
    const tip = rolling ? 0 : tipping ? k * k * (3 - 2 * k) : 1;
    const lean = -0.16 + (2 * PI + 1.64) * tip;
    const lift = tipping ? Math.sin(PI * k) * 0.70 : 0;
    const size = 0.84;
    if (rolling) wheel = s.t * (Math.hypot(s.vel[0], s.vel[2]) || 13) / CASE_RADIUS;
    caseRig.material.opacity = fade;
    suitcase.matrix.makeTranslation(s.pos[0], s.pos[1] + lift, s.pos[2])
      .multiply(turn.makeRotationY(PI - s.heading))
      .multiply(pivot.makeScale(size, size, size))
      .multiply(pivot.makeTranslation(0, 0.69, 0.035))
      .multiply(turn.makeRotationX(lean))
      .multiply(pivot.makeTranslation(0, -0.69, -0.035));
    suitcase.matrixWorldNeedsUpdate = true;
    CASE_WHEELS.forEach(([x, y, z], i) => {
      caseRig!.bones[i + 1].makeTranslation(x, y, z)
        .multiply(turn.makeRotationX(-wheel - tip * 1.3))
        .multiply(pivot.makeTranslation(-x, -y, -z));
    });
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
      joints = jointed(JOINTS, { rim: 0.63, gloss: 0.39 });
      looks = face(fine);
      body = new Mesh(draw(fine, true), joints.material);
      caseRig = jointed(3, { rim: 0.50, gloss: 0.53 });
      caseRig.material.transparent = true;
      suitcase = new Mesh(drawSuitcase(fine), caseRig.material);
      body.name = "Jumbo"; suitcase.name = "Rolling suitcase";
      for (const mesh of [body, suitcase]) {
        mesh.frustumCulled = false;
        mesh.matrixAutoUpdate = false;
        root.add(mesh);
      }
      suitcase.matrix.makeScale(0.001, 0.001, 0.001);
    },
    frame(moment, shots, state, dt, time) {
      if (!body || !joints || !looks) return;
      roll(shots[0]);
      body.visible = moment !== null;
      if (!moment) { previous = ""; return; }
      heroAt(body.matrix, moment, SIZE);
      body.matrixWorldNeedsUpdate = true;
      way += moment.speed / SIZE * dt;
      const act = moment.act === "kick" && moment.shot ? "suitcase" : moment.act;
      if (moment.fresh || previous !== act) {
        const first = previous === "";
        bend(joints.bones, now, pose(act, moment.t, moment.k, way, Math.min(1, moment.speed / 6), time, moment.aside * 0.018), first ? 1 : 0.6);
        looks.frame(joints.bones, joints.bones[J.head], moment.masked ? "smug" : MOOD[act] ?? "glad", moment.tick, [gazeAt(moment, state), 0], first ? 1 : 0.6);
        previous = act;
      }
      if (moment.masked) joints.bones[J.mask].copy(joints.bones[J.head]);
      else joints.bones[J.mask].makeScale(0.001, 0.001, 0.001);
    },
    clear() {
      for (const mesh of [body, suitcase]) {
        mesh?.geometry.dispose();
        (mesh?.material as { dispose(): void } | undefined)?.dispose();
      }
      root.clear();
      body = suitcase = null;
      joints = caseRig = looks = null;
      way = wheel = 0;
      previous = "";
    },
  };
}
const CLAY = { main: SKY, second: CREAM, third: NAVY, trim: CORAL, cape: "#7868ae", white: "#fff8e2" };
export const hero: HeroFile = {
  id: "jumbo",
  body: { tall: TALL * SIZE, top: 1.48, thick: 0.72, wide: 0.72, stride: 0.73, swing: 0, bob: 0.018, moves: PAL },
  colors: paint(CLAY),
  turned: paint(CLAY, { color: "#665378", amount: 0.68 }),
  load: async () => ({
    model: {
      bones: [
        { name: "body", pos: [0, 0, 0], parent: -1 },
        { name: "head", pos: [0, 0.82, 0.92], parent: 0 },
        ...(["L", "R"] as const).flatMap((side, i) => {
          const x = i ? -0.41 : 0.41, arm = 2 + i * 3;
          return [
            { name: `arm${side}`, pos: [x, 0.60, 0.19], parent: 0 },
            { name: `fore${side}`, pos: [x * 1.55, 0.59, 0.078], parent: arm },
            { name: `hand${side}`, pos: [x * 2.19, 0.60, -0.074], parent: arm + 1 },
          ] as { name: string; pos: [number, number, number]; parent: number }[];
        }),
      ],
    },
    part: createPart(),
  }),
};
