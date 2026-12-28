/** Boo-Boo throws a friendly blue plaster. The band wraps around the crooks it joins. */
import { CylinderGeometry, DoubleSide, Group, Matrix4, Mesh, TorusGeometry, Vector3 } from "three";
import type { GameState, PowerShot } from "../../contract.ts";
import { bearMaterial, draw, drawPlaster, face, J, JOINT, PLASTER_COLORS, TALL } from "../bosses/booboo/model.ts";
import { bend, pose, type Pose } from "../bosses/booboo/poses.ts";
import type { MoodName } from "../bricks/face.ts";
import { matte, piecesOf, type Piece } from "../bricks/pieces.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

const SIZE = 0.60;
const MOOD: Record<string, MoodName> = {
  kick: "proud", throwPlaster: "glad", spin: "shout", toss: "shout", squashed: "dizzy",
  carried: "scared", flying: "dizzy", turned: "smug", sorry: "sad",
};

function wrapGeometry(fine: boolean) {
  const n = fine ? 42 : 24;
  const p: Piece[] = [{ shape: new CylinderGeometry(1, 1, 0.33, n, 1, true), color: PLASTER_COLORS[1], glow: 0.09 }];
  for (const y of [-0.165, 0.165]) p.push({
    shape: new TorusGeometry(0.994, 0.031, 6, n), at: [0, y, 0], turn: [Math.PI / 2, 0, 0], color: "#b7ebf3", glow: 0.13,
  });
  return piecesOf(p);
}

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]);
  const turn = new Matrix4(), inverse = new Matrix4(), probe = new Vector3();
  let body: Mesh | null = null, plaster: Mesh | null = null, wrap: Mesh | null = null;
  let joints: ReturnType<typeof bearMaterial> | null = null, looks: ReturnType<typeof face> | null = null;
  let way = 0, previous = "";
  root.name = "Boo-Boo Bear hero";

  function effect(shot: PowerShot | undefined, state: GameState) {
    if (!plaster || !wrap) return;
    plaster.visible = !!shot;
    wrap.visible = false;
    if (!shot) return;
    const paper = plaster.material as ReturnType<typeof matte>;
    const k = Math.min(1, shot.t / shot.dur), fade = shot.act === "fade" ? 1 - k : 1;
    const [x, y, z] = shot.pos, yaw = Math.PI - shot.heading;
    paper.opacity = fade;
    if (shot.act === "out") {
      plaster.matrix.makeRotationY(yaw)
        .multiply(turn.makeRotationZ(0.26 + k * Math.PI * 2))
        .scale(probe.setScalar(0.95 + 0.22 * Math.sin(Math.PI * k)))
        .setPosition(x, y + 0.62, z);
      plaster.matrixWorldNeedsUpdate = true;
      return;
    }

    const catches = (shot.units ?? []).flatMap((id) => {
      const u = state.units.find((u) => u.id === id);
      return u?.act === "dizzy" ? [u] : [];
    });
    const [a, b] = catches;
    if (!a) {
      const flat = 1 - Math.exp(-16 * shot.t);
      plaster.matrix.makeRotationY(yaw).multiply(turn.makeRotationX(-Math.PI / 2 * flat))
        .scale(probe.setScalar(0.74 * Math.max(0.001, fade))).setPosition(x, 0.08 + 0.33 * (1 - flat), z);
    } else {
      const d = b ? Math.hypot(b.pos[0] - a.pos[0], b.pos[2] - a.pos[2]) : 0;
      const cx = b ? (a.pos[0] + b.pos[0]) * 0.5 : a.pos[0];
      const cz = b ? (a.pos[2] + b.pos[2]) * 0.5 : a.pos[2];
      const face = b ? Math.atan2(a.pos[2] - b.pos[2], b.pos[0] - a.pos[0]) : yaw;
      const seal = shot.act === "wrap" ? 1 - Math.exp(-25 * shot.t) : 1;
      const wide = (d * 0.5 + 0.69) * (1.21 - 0.21 * seal), depth = 0.65 * (1.2 - 0.2 * seal);
      const lift = 0.55 + 0.13 * (1 - seal);
      const tape = wrap.material as ReturnType<typeof matte>;
      tape.opacity = 0.90 * fade;
      wrap.visible = true;
      wrap.matrix.makeRotationY(face).scale(probe.set(wide, 0.76 + 0.24 * seal, depth)).setPosition(cx, lift, cz);
      wrap.matrixWorldNeedsUpdate = true;
      const off = depth + 0.031;
      plaster.matrix.makeRotationY(face).scale(probe.setScalar(0.74 + 0.14 * seal))
        .setPosition(cx + Math.sin(face) * off, lift, cz + Math.cos(face) * off);
    }
    plaster.matrixWorldNeedsUpdate = true;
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
      joints = bearMaterial();
      looks = face(fine);
      body = new Mesh(draw(fine, true), joints.material);
      const paper = matte({ rim: 0.46, gloss: 0.28 }), tape = matte({ rim: 0.48, gloss: 0.24 });
      paper.transparent = true;
      tape.transparent = true;
      tape.side = DoubleSide;
      tape.depthWrite = false;
      plaster = new Mesh(drawPlaster(1, fine), paper);
      wrap = new Mesh(wrapGeometry(fine), tape);
      body.name = "Boo-Boo Bear"; plaster.name = "Flying plaster"; wrap.name = "Plaster wrap";
      for (const mesh of [body, plaster, wrap]) {
        mesh.frustumCulled = false;
        mesh.matrixAutoUpdate = false;
        root.add(mesh);
      }
      plaster.matrix.makeScale(0.001, 0.001, 0.001);
      wrap.matrix.makeScale(0.001, 0.001, 0.001);
    },
    frame(moment, shots, state, dt, time) {
      if (!body || !joints || !looks) return;
      effect(shots[0], state);
      body.visible = moment !== null;
      if (!moment) { previous = ""; return; }
      heroAt(body.matrix, moment, SIZE);
      body.matrixWorldNeedsUpdate = true;
      way += moment.speed * dt / SIZE;
      const act = moment.act === "kick" && moment.shot ? "throwPlaster" : moment.act;
      if (moment.fresh || previous !== act) {
        const first = previous === "";
        bend(joints.bones, now, pose(act, moment.t, moment.k, way, Math.min(1, moment.speed / 6), time), first ? 1 : 0.61);
        looks.frame(joints.bones, joints.bones[J.head], moment.masked ? "smug" : MOOD[act] ?? "glad", moment.tick, [gazeAt(moment, state), 0], first ? 1 : 0.62);
        previous = act;
      }
      if (moment.masked) joints.bones[J.mask].copy(joints.bones[J.head]);
      else joints.bones[J.mask].makeScale(0.001, 0.001, 0.001);
    },
    clear() {
      for (const mesh of [body, plaster, wrap]) {
        mesh?.geometry.dispose();
        (mesh?.material as { dispose(): void } | undefined)?.dispose();
      }
      root.clear();
      body = plaster = wrap = null;
      joints = looks = null;
      way = 0;
      previous = "";
    },
  };
}

const CLAY = { main: "#bd7b4d", second: "#edc89a", third: "#492d32", trim: PLASTER_COLORS[0], cape: "#53bdad", white: "#fff2dc" };
export const hero: HeroFile = {
  id: "booboo",
  body: { tall: TALL * SIZE, top: 1.70, thick: 0.49, wide: 0.62, stride: 0.77, swing: 0, bob: 0.029, moves: PAL },
  colors: paint(CLAY),
  turned: paint(CLAY, { color: "#70617e", amount: 0.64 }),
  load: async () => ({
    model: {
      bones: [
        { name: "body", pos: [0, 0, 0], parent: -1 },
        { name: "head", pos: [0, 1.19, 0.04], parent: 0 },
        ...(["L", "R"] as const).flatMap((side, i) => {
          const x = i ? -0.43 : 0.43, arm = 2 + i * 3;
          return [
            { name: `arm${side}`, pos: [x, 1.04, 0.05], parent: 0 },
            { name: `fore${side}`, pos: [x * 1.35, 0.78, 0.07], parent: arm },
            { name: `hand${side}`, pos: [x * 1.45, 0.56, 0.13], parent: arm + 1 },
          ] as { name: string; pos: [number, number, number]; parent: number }[];
        }),
      ],
    },
    part: createPart(),
  }),
};
