/** A small Cookie Twins with a cape and a power that claps two full-sized wafers together. */
import {
  CircleGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, RingGeometry, SphereGeometry, Vector3,
} from "three";
import { clapWafer } from "../bosses/crumble/clap.ts";
import { CAPE, COCOA, CREAM, draw, drawMasks, face, J, JOINT, JOINTS, TOAST } from "../bosses/crumble/model.ts";
import { bend, moodOf, pose, type Pose } from "../bosses/crumble/poses.ts";
import { jointed, matte } from "../bricks/pieces.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

const SIZE = 0.50, COUNT = 16;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { const k = clamp(v); return k * k * (3 - 2 * k); };

function createPart(): HeroPart {
  const root = new Group(), clap = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]), shift = new Vector3(), crumb = new Matrix4();
  root.name = "crumble hero";
  clap.name = "two wafers clap";
  let body: Mesh | null = null, masks: Mesh | null = null, wafers: Mesh[] = [], halo: Mesh<RingGeometry, MeshBasicMaterial> | null = null;
  let glow: Mesh<CircleGeometry, MeshBasicMaterial> | null = null, crumbs: InstancedMesh | null = null;
  let joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, way = 0;
  return {
    root,
    async prepare(tier) {
      if (body) { body.visible = true; return; }
      const fine = tier === "high";
      joints = jointed(JOINTS, { rim: 0.76, gloss: 0.25 });
      looks = face(fine);
      body = new Mesh(draw(fine, true), joints.material);
      body.name = "cookie twins hero";
      body.frustumCulled = false;
      body.matrixAutoUpdate = false;
      masks = new Mesh(drawMasks(), joints.material);
      masks.name = "twins' masks";
      masks.frustumCulled = false;
      masks.visible = false;
      body.add(masks);
      const batter = matte({ rim: 0.76, gloss: 0.28 });
      wafers = ([-1, 1] as const).map(side => new Mesh(clapWafer(fine, side), batter));
      glow = new Mesh(new CircleGeometry(1, fine ? 40 : 22).rotateX(-Math.PI / 2),
        new MeshBasicMaterial({ color: "#ffbf73", transparent: true, depthWrite: false, opacity: 0.13 }));
      halo = new Mesh(new RingGeometry(0.91, 1, fine ? 40 : 22).rotateX(-Math.PI / 2),
        new MeshBasicMaterial({ color: "#ffe2a0", transparent: true, depthWrite: false, opacity: 0.58 }));
      glow.position.y = 0.026;
      halo.position.y = 0.028;
      crumbs = new InstancedMesh(new SphereGeometry(1, fine ? 8 : 6, 5), new MeshBasicMaterial({ color: "#efac65" }), COUNT);
      crumbs.frustumCulled = false;
      halo.renderOrder = glow.renderOrder = 2;
      clap.add(glow, halo, ...wafers, crumbs);
      root.add(body, clap);
      clap.scale.setScalar(0.001);
    },
    frame(m, shots, _state, dt, time) {
      if (!body || !masks || !halo || !glow || !crumbs || !joints || !looks) return;
      body.visible = m !== null;
      const s = shots[0];
      clap.visible = !!s;
      if (s) {
        const k = clamp(s.t / Math.max(0.001, s.dur));
        const closing = s.act === "clap", spent = s.act === "crumbs";
        const impact = smooth((s.t - 0.205) / 0.255), contact = closing ? smooth(s.t / 0.22) : 0;
        const reach = closing ? 1 - contact : spent ? 0 : smooth(k * 1.12);
        const scale = s.r / 2.55, cookieSize = scale * (closing ? 1 + 0.06 * contact - 0.48 * impact : 0.51 + 0.49 * reach);
        const spread = scale * (0.32 + 1.91 * reach + (closing ? 0.38 * impact : 0));
        clap.scale.setScalar(1);
        clap.position.set(...s.pos);
        clap.rotation.y = Math.PI - s.heading;
        halo.scale.set(s.r, 1, s.r);
        glow.scale.copy(halo.scale);
        halo.material.opacity = spent ? 0.56 * (1 - k) : closing ? 0.72 : 0.28 + reach * 0.20;
        glow.material.opacity = halo.material.opacity * 0.30;
        for (let i = 0; i < wafers.length; i++) {
          const w = wafers[i], side = i ? 1 : -1;
          w.visible = !spent;
          w.position.set(side * spread, (1.48 + 0.18 * reach) * cookieSize, 0);
          w.rotation.set(side * (0.23 * reach - 0.18 * impact), side * (0.47 * reach + 0.52 * impact), -side * (0.30 * reach + 0.34 * impact));
          w.scale.setScalar(cookieSize);
        }
        const scatter = spent ? 0.58 + 0.42 * k : impact * 0.58;
        crumbs.visible = (spent || closing) && scatter > 0;
        if (crumbs.visible) {
          for (let i = 0; i < COUNT; i++) {
            const angle = i * 2.39996, distance = scale * scatter * (1.34 + (i % 5) * 0.22);
            const height = (0.72 + 1.35 * Math.sin(Math.PI * scatter)) * (0.80 + (i % 4) * 0.11) * scale;
            const size = (0.10 + (i % 3) * 0.016) * (1 - 0.96 * scatter);
            crumb.makeRotationY(angle + scatter * 9.5).scale(shift.set(size, size * 0.71, size * 1.14))
              .setPosition(Math.cos(angle) * distance, height, Math.sin(angle) * distance);
            crumbs.setMatrixAt(i, crumb);
          }
          crumbs.instanceMatrix.needsUpdate = true;
        }
      }
      if (!m) return;
      way += m.speed * dt / SIZE;
      heroAt(body.matrix, m, SIZE);
      body.matrixWorldNeedsUpdate = true;
      if (!m.fresh) return;
      const act = m.act === "kick" && (s || m.shot) ? "clap" : m.act === "swapIn" ? "cheer" : m.masked ? "turned" : m.act;
      masks.visible = m.masked || act === "turned";
      bend(joints.bones, now, pose(act, m.t, m.k, way, Math.min(1, m.speed / 6), time), 0.64);
      looks.frame(joints.bones, joints.bones[J.head], moodOf(act, m.k), m.tick, [0.2 * m.aside, 0], 0.68);
    },
    clear() {
      body?.geometry.dispose();
      masks?.geometry.dispose();
      joints?.material.dispose();
      wafers.forEach(w => w.geometry.dispose());
      (wafers[0]?.material as { dispose(): void } | undefined)?.dispose();
      for (const m of [halo, glow]) { m?.geometry.dispose(); m?.material.dispose(); }
      crumbs?.geometry.dispose();
      (crumbs?.material as MeshBasicMaterial | undefined)?.dispose();
      crumbs?.dispose();
      root.clear();
      clap.clear();
      body = masks = null; halo = null; glow = null; crumbs = null; joints = null; looks = null; wafers = []; way = 0;
    },
  };
}

const CLAY = { main: COCOA, second: CREAM, third: TOAST, trim: "#ffd675", cape: CAPE, white: "#fff8e9" };
export const hero: HeroFile = {
  id: "crumble", body: { tall: 1.52, top: 1.57, thick: 0.45, wide: 0.57, stride: 0.78, swing: 0, bob: 0.022, moves: PAL },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#69466c", amount: 0.66 }),
  load: async () => ({
    model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.83, 0], parent: 0 },
      ...(["L", "R"] as const).flatMap((s, n) => {
        const x = n ? -0.5 : 0.5, at = 2 + n * 3;
        return [{ name: `arm${s}`, pos: [x, 0.81, 0.06], parent: 0 },
          { name: `fore${s}`, pos: [x, 0.60, 0.06], parent: at },
          { name: `hand${s}`, pos: [x, 0.51, 0.12], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[];
      })] },
    part: createPart(),
  }),
};
