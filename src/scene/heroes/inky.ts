/** Inky carries his ink ring into the team. The stroke flies out, then closes around the crooks. */
import { CatmullRomCurve3, Group, InstancedMesh, Matrix4, Mesh, SphereGeometry, TubeGeometry, Vector3 } from "three";
import type { GameState, PowerShot } from "../../contract.ts";
import { draw, face, INK_MINT, INK_PINK, INK_VIOLET, J, JOINT, JOINTS, TALL } from "../bosses/inky/model.ts";
import { bend, pose, type Pose } from "../bosses/inky/poses.ts";
import { type MoodName } from "../bricks/face.ts";
import { jointed, matte, piecesOf, type Piece } from "../bricks/pieces.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

const SIZE = 0.66;
const TAU = Math.PI * 2, CAPTIVES = 3;
const MOOD: Record<string, MoodName> = {
  kick: "proud", inkShot: "smug", spin: "shout", toss: "shout", swapIn: "glad", squashed: "dizzy",
  carried: "scared", flying: "dizzy", turned: "smug", sorry: "sad",
};

function strokeGeometry(fine: boolean) {
  const strokes = [
    [[0.05, 0.05, 0.07], [-0.08, 0.02, -0.27], [0.04, -0.04, -0.74], [0.34, 0.01, -1.12], [0.16, 0.11, -1.55], [-0.18, 0.1, -1.61]],
    [[0.12, 0.04, -0.10], [0.29, 0.26, -0.39], [0.52, 0.16, -0.87], [0.2, 0.15, -1.24]],
  ];
  const p: Piece[] = strokes.map((points, i) => ({
    shape: new TubeGeometry(new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z))), fine ? 30 : 16, i ? 0.04 : 0.088, 6, false),
    color: i ? INK_PINK : INK_MINT, glow: i ? 0.66 : 0.83,
  }));
  p.push({ shape: new SphereGeometry(1, 10, 6), at: [0.06, 0.05, 0], size: [0.13, 0.09, 0.22], color: "#defff3", glow: 0.48 });
  return piecesOf(p);
}

function ringGeometry(fine: boolean) {
  const n = fine ? 48 : 24;
  const orbit = (size: number, lift: number, twist: number) => new CatmullRomCurve3(Array.from({ length: n }, (_, i) => {
    const a = TAU * i / n, r = size + 0.026 * Math.sin(6 * a + twist);
    return new Vector3(Math.sin(a) * r, lift + 0.038 * Math.sin(6 * a + twist), Math.cos(a) * r);
  }), true);
  const beads = new SphereGeometry(1, 8, 5), p: Piece[] = [
    { shape: new TubeGeometry(orbit(0.965, 0.062, 0), n, 0.032, 6, true), color: INK_MINT, glow: 0.68 },
    { shape: new TubeGeometry(orbit(0.91, 0.086, Math.PI), n, 0.022, 6, true), color: INK_PINK, glow: 0.67 },
  ];
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6 + 0.175;
    p.push({ shape: beads, at: [Math.sin(a) * 0.955, 0.115, Math.cos(a) * 0.955], size: [0.036, 0.045, 0.036], color: "#f5ffff", glow: 0.73 });
  }
  return piecesOf(p);
}

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]);
  const place = new Matrix4(), inverse = new Matrix4(), probe = new Vector3();
  const shine = () => matte({ rim: 0.65, gloss: 0.55 });
  let body: Mesh | null = null, stroke: Mesh | null = null, rings: InstancedMesh | null = null;
  let joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null;
  let way = 0, previous = "";
  root.name = "inky hero";

  function paintPower(s: PowerShot | undefined, state: GameState): void {
    if (!stroke || !rings) return;
    stroke.visible = s?.act === "throw";
    rings.visible = s?.act === "ring";
    if (s?.act === "throw") {
      probe.set(1, 1, Math.min(1, 0.25 + s.t * 12));
      stroke.matrix.makeRotationY(Math.PI - s.heading).scale(probe).setPosition(s.pos[0], 0.28, s.pos[2]);
      stroke.matrixWorldNeedsUpdate = true;
    }
    if (s?.act === "ring") {
      const k = Math.min(1, s.t / s.dur), open = 1 - Math.exp(-31 * s.t);
      const r = s.r * (0.42 + open * 0.58);
      const m = rings.material as ReturnType<typeof matte>;
      m.opacity = 1 - Math.max(0, (k - 0.63) / 0.37);
      probe.set(r, 1, r);
      rings.setMatrixAt(0, place.makeRotationY(s.heading + 0.45 * k).scale(probe).setPosition(s.pos[0], 0.065, s.pos[2]));
      let count = 1;
      for (const id of s.units?.slice(0, CAPTIVES) ?? []) {
        const u = state.units.find((u) => u.id === id && u.act === "dizzy");
        if (!u) continue;
        const cinch = 0.9 - 0.27 * open;
        probe.set(cinch, 1.35, cinch);
        rings.setMatrixAt(count++, place.makeRotationY(-s.heading - 1.6 * k).scale(probe).setPosition(u.pos[0], 0.51 - 0.17 * open, u.pos[2]));
      }
      rings.count = count;
      rings.instanceMatrix.needsUpdate = true;
    }
  }

  return {
    root,
    async prepare(tier) {
      if (body) return;
      const fine = tier === "high";
      joints = jointed(JOINTS, { rim: 0.80, gloss: 0.5 });
      looks = face(fine);
      body = new Mesh(draw(fine, true), joints.material);
      stroke = new Mesh(strokeGeometry(fine), shine());
      const ringMaterial = shine();
      ringMaterial.transparent = true;
      ringMaterial.depthWrite = false;
      rings = new InstancedMesh(ringGeometry(fine), ringMaterial, 1 + CAPTIVES);
      body.name = "Inky"; stroke.name = "ink stroke"; rings.name = "ink rings";
      for (const mesh of [body, stroke, rings]) {
        mesh.frustumCulled = false;
        mesh.matrixAutoUpdate = false;
        root.add(mesh);
      }
      stroke.matrix.makeScale(0.001, 0.001, 0.001);
      rings.count = 1;
      rings.setMatrixAt(0, place.makeScale(0.001, 0.001, 0.001));
      rings.instanceMatrix.needsUpdate = true;
    },
    frame(moment, shots, state, dt, time) {
      if (!body || !joints || !looks) return;
      paintPower(shots[0], state);
      body.visible = moment !== null;
      if (!moment) { previous = ""; return; }

      way += moment.speed * dt / SIZE;
      heroAt(body.matrix, moment, SIZE);
      body.matrixWorldNeedsUpdate = true;
      const act = moment.act === "kick" && moment.shot ? "inkShot" : moment.act === "swapIn" ? "cheer" : moment.act;
      if (moment.fresh || previous !== act) {
        const first = previous === "";
        const poseTo = pose(act, moment.t, moment.k, way, Math.min(1, moment.speed / 6), time);
        bend(joints.bones, now, poseTo, first ? 1 : 0.58);
        let gaze = 0;
        const target = state.units.find((u) => u.id === state.target);
        if (target && moment.unit.id === state.active && !moment.masked) {
          inverse.copy(body.matrix).invert();
          probe.fromArray(target.pos).applyMatrix4(inverse);
          if (probe.z > 0) gaze = Math.max(-0.8, Math.min(0.8, probe.x / probe.z));
        }
        looks.frame(joints.bones, joints.bones[J.head], moment.masked ? "smug" : MOOD[act] ?? "glad", moment.tick, [gaze, 0], first ? 1 : 0.6);
        previous = act;
      }
      const mask = joints.bones[J.mask];
      if (moment.masked) mask.copy(joints.bones[J.head]);
      else mask.makeScale(0.001, 0.001, 0.001);
    },
    clear() {
      for (const mesh of [body, stroke, rings]) {
        mesh?.geometry.dispose();
        (mesh?.material as { dispose(): void } | undefined)?.dispose();
      }
      rings?.dispose();
      root.clear();
      body = stroke = rings = null;
      joints = looks = null;
      way = 0;
      previous = "";
    },
  };
}

const CLAY = { main: "#6847bc", second: INK_MINT, third: "#251836", trim: INK_VIOLET, cape: INK_PINK, white: "#f5e4ff" };
export const hero: HeroFile = {
  id: "inky",
  body: { tall: TALL * SIZE, top: TALL * SIZE, thick: 0.42, wide: 0.57, stride: 0.8, swing: 0, bob: 0.02, moves: PAL },
  colors: paint(CLAY),
  turned: paint(CLAY, { color: "#593e76", amount: 0.66 }),
  load: async () => ({
    model: {
      bones: [
        { name: "body", pos: [0, 0, 0], parent: -1 },
        { name: "head", pos: [0, 1.07, 0], parent: 0 },
        ...(["L", "R"] as const).flatMap((side, i) => {
          const x = i ? -0.32 : 0.32, arm = 2 + i * 3;
          return [
            { name: `arm${side}`, pos: [x, 0.92, 0], parent: 0 },
            { name: `fore${side}`, pos: [x * 1.36, 0.71, 0.02], parent: arm },
            { name: `hand${side}`, pos: [x * 1.68, 0.51, 0.06], parent: arm + 1 },
          ] as { name: string; pos: [number, number, number]; parent: number }[];
        }),
      ],
    },
    part: createPart(),
  }),
};
