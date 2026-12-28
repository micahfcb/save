/** Captain Pincer as a hero, and the three small crabs that scuttle abreast. */
import { Group, Mesh, MeshBasicMaterial, RingGeometry } from "three";
import type { PowerShot } from "../../contract.ts";
import { BELLY, CAPE, CORAL, DARK, draw, drawMask, face, GOLD, J, JOINT, JOINTS, SHELL } from "../bosses/pincer/model.ts";
import { bend, moodOf, pose, type Pose } from "../bosses/pincer/poses.ts";
import { jointed } from "../bricks/pieces.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

const SIZE = 0.54, CRAB = 0.385;
export const ROW = [-1.03, 0, 1.03] as const;
const clamp = (n: number) => Math.min(1, Math.max(0, n));

function createPart(): HeroPart {
  const root = new Group(), line = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]);
  root.name = "captain pincer hero";
  line.name = "sideways crab line";
  type Member = { mesh: Mesh; ring: Mesh<RingGeometry, MeshBasicMaterial>; rig: ReturnType<typeof jointed>; look: ReturnType<typeof face>; now: Pose };
  let body: Mesh | null = null, mask: Mesh | null = null, rig: ReturnType<typeof jointed> | null = null;
  let look: ReturnType<typeof face> | null = null, members: Member[] = [], way = 0;
  let shotId = -1, distance = 0, oldX = 0, oldZ = 0;

  function place(s: PowerShot, time: number) {
    const [x, y, z] = s.pos, travel = s.act === "scuttle";
    if (shotId !== s.id) {
      distance = travel ? Math.hypot(s.vel[0], s.vel[2]) * s.t : 0;
      shotId = s.id;
    } else {
      distance += Math.hypot(x - oldX, z - oldZ);
    }
    oldX = x; oldZ = z;
    const k = clamp(s.t / Math.max(0.001, s.dur)), fade = s.act === "fade", pinch = s.act === "pinch";
    const clip = fade ? 1 - k : 1;
    const scale = CRAB * Math.max(0.02, s.r) / 0.76;
    line.position.set(x, y, z);
    line.rotation.y = Math.PI - s.heading;
    line.scale.setScalar(1);
    for (const [i, m] of members.entries()) {
      const phase = (distance / scale) + i * 0.24, click = pinch ? Math.sin(k * Math.PI) : 0;
      m.mesh.position.set(ROW[i], 0.058 * click, 0);
      m.mesh.scale.set(scale * (1 + 0.075 * click), scale * (1 - 0.80 * (1 - clip)), scale);
      m.mesh.rotation.y = Math.PI * 0.48 + click * 0.24 * (i === 0 ? -1 : 1);
      m.rig.material.opacity = clip;
      m.rig.material.depthWrite = !fade;
      m.ring.position.set(ROW[i], 0.023, 0);
      m.ring.scale.set(s.r * (1 + 0.09 * click), 1, s.r * (1 + 0.09 * click));
      m.ring.material.opacity = (travel ? 0.43 : 0.40 + 0.52 * click) * clip;
      const act = pinch ? "pinch" : travel ? "scuttle" : "idle";
      bend(m.rig.bones, m.now, pose(act, s.t, k, phase, travel ? 1 : 0, time, { side: -1 }), 0.75);
      m.look.frame(m.rig.bones, m.rig.bones[J.head], moodOf(act, k), Math.floor(time * 12) + i * 11, [-0.36, 0.06]);
    }
  }

  return {
    root,
    async prepare(tier) {
      if (body) { body.visible = true; return; }
      const fine = tier === "high";
      rig = jointed(JOINTS, { rim: 0.74, gloss: 0.32 });
      look = face(fine);
      body = new Mesh(draw(fine, true), rig.material);
      body.name = "captain pincer hero";
      body.frustumCulled = false;
      body.matrixAutoUpdate = false;
      mask = new Mesh(drawMask(), rig.material);
      mask.frustumCulled = false;
      mask.visible = false;
      body.add(mask);
      const grooved = draw(false, false, true), track = new RingGeometry(.84, 1, fine ? 36 : 18).rotateX(-Math.PI / 2);
      members = ROW.map(() => {
        const crab = jointed(JOINTS, { rim: 0.88, gloss: 0.37 });
        crab.material.transparent = true;
        const mesh = new Mesh(grooved, crab.material), ring = new Mesh(track, new MeshBasicMaterial({
          color: "#a4f0e0", transparent: true, opacity: 0.44, depthWrite: false,
        }));
        mesh.frustumCulled = ring.frustumCulled = false;
        ring.renderOrder = 2;
        line.add(mesh, ring);
        return { mesh, ring, rig: crab, look: face(false), now: JOINT.map(() => [0, 0, 0]) };
      });
      line.scale.setScalar(0.001);
      root.add(body, line);
    },
    frame(m, shots, _state, dt, time) {
      if (!body || !mask || !look || !rig) return;
      body.visible = m !== null;
      const s = shots[0];
      line.visible = !!s;
      if (s) place(s, time);
      else shotId = -1;
      if (!m) return;
      way += m.speed * dt / SIZE;
      heroAt(body.matrix, m, SIZE);
      body.matrixWorldNeedsUpdate = true;
      mask.visible = m.masked || m.act === "turned";
      if (!m.fresh) return;
      const sideways = Math.max(-1, Math.min(1, m.aside / Math.max(1, m.speed)));
      const act = m.act === "swapIn" ? "cheer" : m.act === "kick" && s ? "pinch" : m.act;
      bend(rig.bones, now, pose(act, m.t, m.k, way, Math.min(1, m.speed / 5.6), time, { side: sideways }), 0.64);
      look.frame(rig.bones, rig.bones[J.head], moodOf(act, m.k), m.tick, [sideways * 0.41, 0]);
    },
    clear() {
      body?.geometry.dispose();
      mask?.geometry.dispose();
      rig?.material.dispose();
      members[0]?.mesh.geometry.dispose();
      members[0]?.ring.geometry.dispose();
      for (const m of members) { m.rig.material.dispose(); m.ring.material.dispose(); }
      line.clear();
      root.clear();
      body = mask = null; rig = null; look = null; members = []; way = distance = 0; shotId = -1;
    },
  };
}

const CLAY = { main: SHELL, second: BELLY, third: CORAL, trim: GOLD, cape: CAPE, white: "#fff1dc", dark: DARK };
export const hero: HeroFile = {
  id: "pincer", body: { tall: 1.43, top: 1.51, thick: 0.58, wide: 0.62, stride: 0.71, swing: 0, bob: 0.022, moves: PAL },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#6c476e", amount: 0.64 }),
  load: async () => ({
    model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.83, 0.185], parent: 0 },
      ...(["L", "R"] as const).flatMap((s, n) => {
        const x = n ? -0.52 : 0.52, at = 2 + n * 3;
        return [{ name: `arm${s}`, pos: [x, 0.73, 0.09], parent: 0 },
          { name: `fore${s}`, pos: [x * 1.17, 0.65, 0.17], parent: at },
          { name: `hand${s}`, pos: [x * 1.32, 0.63, 0.24], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[];
      })] },
    part: createPart(),
  }),
};
