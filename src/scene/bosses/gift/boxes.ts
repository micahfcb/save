/** Many presents in one draw call: those around the boss, and those that stand in the snow during the waves. They cannot be told from him when he has pulled his legs in. */
import { BufferAttribute, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, type Texture } from "three";
import type { GameState, Tier } from "../../../contract.ts";
import { shadeUnder } from "../../kit.ts";
import { Bits } from "../word/bits.ts";
import { drawBoxes, giftMaterial, giftUniforms } from "./model.ts";

export const SCRAPS = ["#d01f3a", "#f4ecd8", "#f4bd3c", "#2450c4", "#7b35b0", "#9fdc4a", "#ffffff"];
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** How one box stands. */
export type Stand = { x: number; y: number; z: number; yaw: number; tall?: number; /** To the side and forward. */ tip?: number; lean?: number; size?: number; /** Lid: up, opens at the front, to the side. */ lid?: number; open?: number; tilt?: number; look: number };

export function createBoxes(many: number, tier: Tier, grain: Texture) {
  const own = giftUniforms(), g = new InstancedBufferGeometry(), shape = drawBoxes(tier === "high"); own.uGrain.value = grain; g.index = shape.index; for (const n in shape.attributes) g.setAttribute(n, shape.attributes[n] as BufferAttribute); g.instanceCount = many;
  const made = ["iAt", "iPose", "iLid"].map((n) => { const a = new InstancedBufferAttribute(new Float32Array(many * 4), 4); a.setUsage(DynamicDrawUsage); g.setAttribute(n, a); return a; }), [at, pose, lid] = made, material = giftMaterial(own, "boxes"), mesh = new Mesh(g, material), root = new Group(), bits = new Bits(tier === "low" ? 24 : 44, SCRAPS, true, 0.12), burst: boolean[] = Array(many).fill(false);
  mesh.name = "presents"; mesh.frustumCulled = false; bits.mesh.name = "scraps"; root.add(mesh, bits.mesh); let live = 0;
  const hide = (i: number) => { at.setXYZW(i, 0, -30, 0, 0); pose.setXYZW(i, 1, 0, 0, 1e-4); };
  for (let i = 0; i < many; i++) hide(i);
  const boxes = {
    root, bits, triangles: shape.index!.count / 3,
    hide,
    set(i: number, s: Stand): void { at.setXYZW(i, s.x, s.y, s.z, s.yaw); pose.setXYZW(i, s.tall ?? 1, s.tip ?? 0, s.lean ?? 0, s.size ?? 1); lid.setXYZW(i, s.lid ?? 0, -(s.open ?? 0), s.tilt ?? 0, s.look); live |= 1 << i; },
    /** The lid flies up, the box folds flat. */
    burst(i: number, k: number, s: Stand): void { const u = clamp(k), tall = Math.max(0.05, 1 - 1.6 * u); boxes.set(i, { ...s, tall, size: (s.size ?? 1) * Math.sqrt(Math.max(tall, 0.2)) * (u > 0.6 ? Math.max(1e-3, 1 - (u - 0.6) / 0.4) : 1 + 0.4 * u), lid: 5 * u * (1.3 - u) / Math.max(0.12, tall) * 0.6, open: u * 5, tilt: u * 2 }); },
    /** After all of them are set: whoever was not set is hidden. */
    show(): void { for (let i = 0; i < many; i++) if (!(live & (1 << i))) hide(i); mesh.visible = live !== 0; live = 0; for (const a of made) a.needsUpdate = mesh.visible; },
    waves(state: GameState, dt: number, time: number): void {
      bits.frame(dt); const parts = state.idea?.parts; if (state.phase !== "wave" && !mesh.visible) return;
      if (parts && state.phase !== "boss") parts.forEach((p, i) => {
        if (i >= many || p.id !== "box") return; const look = (i + 1) % 3, s: Stand = { x: p.pos[0], y: p.pos[1], z: p.pos[2], yaw: Math.PI - p.heading, size: 0.74, look }; if (p.act !== "burst") burst[i] = false; if (p.act === "none") return;
        if (p.act === "burst") { if (!burst[i]) { burst[i] = true; bits.burst(1, s.x, 0.8, s.z, tier === "low" ? 7 : 12, 3.4, 4, 0.15, 1.2, 3); } boxes.burst(i, p.t / p.dur, s); }
        else { const beat = Math.floor(time * 12) / 12, on = p.act === "shake" ? Math.sin(clamp(p.t / p.dur) * Math.PI) : 0, a = Math.sin(beat * 47); s.tip = 0.11 * on * a; s.tall = 1 + 0.07 * on * Math.sin(beat * 31); s.lid = 0.16 * on * Math.abs(a); s.open = 0.18 * on; s.y += 0.1 * on * Math.abs(a); boxes.set(i, s); }
        shadeUnder(p.pos, 0.85);
      });
      boxes.show();
    },
    dispose(): void { shape.dispose(); g.dispose(); material.dispose(); bits.dispose(); },
  };
  return boxes;
}
export type Boxes = ReturnType<typeof createBoxes>;
