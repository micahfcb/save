/** Chuck's hero rig and the little spring train that picks up crooks in open cars. */
import { Group, InstancedMesh, Matrix4, Mesh, Vector3 } from "three";
import type { PowerShot } from "../../contract.ts";
import { BLUE, BRASS, CAPE, CREAM, draw, drawMasks, face, J, JOINT, JOINTS, RED, STACK_TOP, TEAL } from "../bosses/choo/model.ts";
import { bend, moodOf, pose, rollWheels, type Pose } from "../bosses/choo/poses.ts";
import { createSteam } from "../bosses/choo/steam.ts";
import { CAR_OFFSETS, drawWagon, drawWagonWheel, WAGON_H, WAGON_WHEEL, WHEEL_OFFSETS } from "../bosses/choo/wagon.ts";
import { jointed, matte } from "../bricks/pieces.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

const SIZE = 0.71, ENGINE = 0.43;
const clamp = (v: number) => Math.max(0, Math.min(1, v));

function createPart(): HeroPart {
  const root = new Group(), train = new Group(), put = new Matrix4(), local = new Vector3(), at = new Vector3();
  const now: Pose = JOINT.map(() => [0, 0, 0]), miniNow: Pose = JOINT.map(() => [0, 0, 0]);
  root.name = "choo hero";
  train.name = "pickup train";
  let body: Mesh | null = null, masks: Mesh | null = null, mini: Mesh | null = null;
  let cars: InstancedMesh | null = null, wheels: InstancedMesh | null = null, steam: ReturnType<typeof createSteam> | null = null;
  let joints: ReturnType<typeof jointed> | null = null, puppet: ReturnType<typeof jointed> | null = null;
  let looks: ReturnType<typeof face> | null = null, miniLooks: ReturnType<typeof face> | null = null;
  let way = 0, distance = 0, shotId = -1, lastX = 0, lastZ = 0;

  function placeShot(s: PowerShot, time: number) {
    if (!mini || !puppet || !miniLooks || !cars || !wheels || !steam) return;
    const [x, y, z] = s.pos, yaw = Math.PI - s.heading, rolling = s.act === "roll";
    if (shotId !== s.id) {
      distance = rolling ? Math.hypot(s.vel[0], s.vel[2]) * s.t : 0;
      shotId = s.id;
    } else {
      distance += Math.hypot(x - lastX, z - lastZ);
    }
    lastX = x; lastZ = z;
    const k = clamp(s.t / Math.max(0.001, s.dur)), unload = s.act === "unload", load = s.act === "load";
    const bump = load ? Math.sin(Math.PI * k) : 0;
    train.position.set(x, y, z);
    train.rotation.y = yaw;
    train.scale.setScalar(1);
    mini.position.y = bump * 0.035;
    mini.scale.setScalar(ENGINE * s.r / 0.82);
    mini.rotation.x = 0.075 * bump;
    const size = mini.scale.x, speed = rolling ? Math.hypot(s.vel[0], s.vel[2]) / size : 0;
    const act = unload ? "cheer" : load ? "brake" : "run", travel = distance / size;
    bend(puppet.bones, miniNow, pose(act, s.t, k, travel, rolling ? 1 : 0, time, { rail: travel, speed }), 0.78);
    miniLooks.frame(puppet.bones, puppet.bones[J.head], moodOf(act, k), Math.floor(time * 12));
    for (let i = 0; i < CAR_OFFSETS.length; i++) {
      const back = -CAR_OFFSETS[i], side = i % 2 ? -1 : 1;
      const tilt = unload ? side * 0.71 * Math.sin(k * Math.PI) : 0;
      const shake = bump * 0.066 * (i + 1), bob = rolling ? 0.016 * Math.sin(distance * 13.5 - i) : 0;
      put.makeRotationZ(tilt).setPosition(0, WAGON_H + bob + shake, back);
      cars.setMatrixAt(i, put);
      for (let j = 0; j < WHEEL_OFFSETS.length; j++) {
        const [wx, wz] = WHEEL_OFFSETS[j];
        put.makeRotationX(distance / WAGON_WHEEL).setPosition(wx, WAGON_WHEEL, back + wz);
        wheels.setMatrixAt(i * WHEEL_OFFSETS.length + j, put);
      }
    }
    cars.instanceMatrix.needsUpdate = wheels.instanceMatrix.needsUpdate = true;
    mini.updateMatrix();
    train.updateMatrix();
    at.set(...STACK_TOP).applyMatrix4(puppet.bones[J.stack]).applyMatrix4(mini.matrix).applyMatrix4(train.matrix);
    local.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    steam.frame(at.toArray(), local.toArray(), time, rolling ? 0.52 : 0.25 * (1 - k));
  }

  return {
    root,
    async prepare(tier) {
      if (body) { body.visible = true; return; }
      const fine = tier === "high";
      joints = jointed(JOINTS, { rim: 0.73, gloss: 0.27 });
      looks = face(fine);
      body = new Mesh(draw(fine, true), joints.material);
      body.name = "hero engine";
      body.matrixAutoUpdate = false;
      body.frustumCulled = false;
      masks = new Mesh(drawMasks(), joints.material);
      masks.frustumCulled = false;
      masks.visible = false;
      body.add(masks);
      puppet = jointed(JOINTS, { rim: 0.71, gloss: 0.25 });
      miniLooks = face(fine);
      mini = new Mesh(draw(fine), puppet.material);
      mini.name = "miniature engine";
      mini.frustumCulled = false;
      const wood = matte({ rim: 0.65, gloss: 0.27 });
      cars = new InstancedMesh(drawWagon(), wood, CAR_OFFSETS.length);
      cars.name = "pickup cars";
      cars.frustumCulled = false;
      wheels = new InstancedMesh(drawWagonWheel(fine), wood, CAR_OFFSETS.length * WHEEL_OFFSETS.length);
      wheels.frustumCulled = false;
      steam = createSteam(fine);
      train.add(mini, cars, wheels);
      train.scale.setScalar(0.001);
      root.add(body, train, steam.root);
    },
    frame(m, shots, _state, dt, time) {
      if (!body || !masks || !looks || !joints || !steam) return;
      body.visible = m !== null;
      const s = shots[0];
      train.visible = !!s;
      if (s) placeShot(s, time);
      else { steam.root.visible = false; shotId = -1; }
      if (!m) return;
      way += m.speed * dt / SIZE;
      heroAt(body.matrix, m, SIZE);
      body.matrixWorldNeedsUpdate = true;
      masks.visible = m.masked || m.act === "turned";
      if (m.fresh) {
        const act = m.act === "swapIn" ? "cheer" : m.act;
        bend(joints.bones, now, pose(act, m.t, m.k, way, Math.min(1, m.speed / 6), time), 0.69);
        looks.frame(joints.bones, joints.bones[J.head], moodOf(act, m.k), m.tick, [Math.max(-0.45, Math.min(0.45, 0.12 * m.aside)), 0]);
      } else {
        rollWheels(joints.bones, way);
      }
    },
    clear() {
      for (const m of [body, masks, mini, cars, wheels]) m?.geometry.dispose();
      joints?.material.dispose();
      puppet?.material.dispose();
      (cars?.material as { dispose(): void } | undefined)?.dispose();
      cars?.dispose();
      wheels?.dispose();
      steam?.clear();
      train.clear();
      root.clear();
      body = masks = mini = null; cars = wheels = null; joints = puppet = null; looks = miniLooks = null; steam = null;
      way = distance = 0; shotId = -1;
    },
  };
}

const CLAY = { main: TEAL, second: CREAM, third: RED, trim: BRASS, cape: CAPE, white: "#fff4e0", dark: BLUE };
export const hero: HeroFile = {
  id: "choo", body: { tall: 1.48, top: 1.53, thick: 0.57, wide: 0.56, stride: 0.75, swing: 0, bob: 0.02, moves: PAL },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#5b4773", amount: 0.61 }),
  load: async () => ({
    model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.85, 0.77], parent: 0 },
      ...(["L", "R"] as const).flatMap((s, n) => {
        const x = n ? -0.48 : 0.48, at = 2 + n * 3;
        return [{ name: `arm${s}`, pos: [x, 0.75, 0.35], parent: 0 },
          { name: `fore${s}`, pos: [x, 0.61, 0.47], parent: at },
          { name: `hand${s}`, pos: [x, 0.58, 0.56], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[];
      })] },
    part: createPart(),
  }),
};
