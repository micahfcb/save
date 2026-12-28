/** Floor jellies and the three steps that light up towards King Wobble's crown. */
import {
  CircleGeometry, Group, Mesh, RingGeometry, SphereGeometry, TorusGeometry,
} from "three";
import { HOVER, type Boss, type V3 } from "../../../contract.ts";
import { WOBBLE_CROWN, WOBBLE_ECHO_R, WOBBLE_JELLY_R } from "../../../worlds/jellycastle.ts";
import { createJellyPad, PAD_HEIGHT } from "../../bosses/wobble/pad.ts";
import { createMany } from "../../bricks/many.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import { calm } from "../../kit.ts";

type Part = NonNullable<Boss["parts"]>[number];
const flat = [-Math.PI / 2, 0, 0] as const;
const clamp = (k: number) => Math.max(0, Math.min(1, k));
const FALL = (1 + Math.sqrt(1 - (WOBBLE_CROWN.y - HOVER) / 5.6)) / 2;
const WAVE_RADIUS = 1.45;

function floorLight(fine: boolean, color: string) {
  const n = fine ? 63 : 32;
  const geo = piecesOf([
    { shape: new RingGeometry(0.958, 1, n), at: [0, 0.016, 0], turn: flat, color, glow: 0.62 },
    { shape: new RingGeometry(0.926, 0.935, n), at: [0, 0.017, 0], turn: flat, color: "#fff1c8", glow: 0.5 },
  ]);
  const mat = matte({ rim: 0.5, gloss: 0.2 }), mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  return { mesh, clear() { geo.dispose(); mat.dispose(); } };
}

export function createWavePads(fine: boolean) {
  const root = new Group(), pads = Array.from({ length: 5 }, (_, i) => createJellyPad(fine, i % 2 ? "#54bbb2" : "#a579d0"));
  root.name = "Crook spring jellies";
  for (const pad of pads) root.add(pad.root);
  return {
    root,
    show(parts: Part[] | undefined, time: number) {
      for (const [i, pad] of pads.entries()) {
        const p = parts?.[i];
        pad.root.visible = p?.id === "jelly";
        if (!p || !pad.root.visible) continue;
        const spring = p.act === "spring", age = p.t, recoil = spring && age < 0.75 ? Math.exp(-4.5 * age) : 0;
        const ready = spring ? clamp((age / Math.max(1, p.dur) - 0.68) * 3.1) : 1;
        pad.root.position.set(p.pos[0], 0.012, p.pos[2]);
        pad.root.scale.set(WAVE_RADIUS, 0.47, WAVE_RADIUS);
        pad.root.rotation.y = 0.85 * (i - 2);
        pad.shape({ squash: 0.72 + 0.28 * ready + 0.38 * Math.sin(age * 18) * recoil, wave: 0.044 + 0.3 * recoil, phase: time * 5 + i }, 0.18 + 0.48 * ready + recoil, 1);
      }
    },
    clear() { for (const p of pads) p.clear(); root.clear(); },
  };
}

export function createBounceField(fine: boolean) {
  const root = new Group();
  const pads = [createJellyPad(fine, "#72c867"), createJellyPad(fine, "#a66ee8")];
  const rings = [floorLight(fine, "#f5ff8f"), floorLight(fine, "#edd7ff")];
  const steps = [
    createJellyPad(fine, "#449acc"), createJellyPad(fine, "#aa70d8"), createJellyPad(fine, "#f7a952"),
  ];
  const bead = new SphereGeometry(1, fine ? 11 : 7, fine ? 8 : 5);
  const arc = createMany(piecesOf([{ shape: bead, color: "#fff194", glow: 0.43 }]), matte({ rim: 0.74, gloss: 0.36 }), 20);
  const bits = createMany(piecesOf([{ shape: new SphereGeometry(1, fine ? 11 : 7, 6), color: "#f9da78", glow: 0.29 }]), matte({ rim: 0.75, gloss: 0.62 }), 16);
  const landing = floorLight(fine, "#fffcae");
  const target = new Mesh(piecesOf([
    { shape: new TorusGeometry(1.09, 0.022, 7, fine ? 56 : 32), turn: flat, color: "#ffe997", glow: 0.34 },
    { shape: new RingGeometry(1.105, 1.195, fine ? 56 : 32), turn: flat, color: "#ffc868", glow: 0.29 },
    { shape: new CircleGeometry(0.23, 28), turn: flat, at: [0, -0.012, 0], color: "#ffe3ad", glow: 0.39 },
  ]), matte({ rim: 0.52, gloss: 0.3 }));
  root.name = "Wobble rhythm and crown flight";
  arc.mesh.name = "golden bounce arc";
  bits.mesh.name = "crown jelly droplets";
  target.name = "crown landing target";
  target.renderOrder = 2;
  target.frustumCulled = false;
  root.add(...pads.map((p) => p.root), ...steps.map((p) => p.root), ...rings.map((p) => p.mesh), arc.mesh, landing.mesh, bits.mesh, target);
  const dots = Array.from({ length: 20 }, (_, i) => ({ n: i, pos: [0, 0, 0] as V3 }));
  const sparks = Array.from({ length: 16 }, (_, i) => ({ n: i, pos: [0, 0, 0] as V3 }));
  return {
    root,
    show(b: Boss | null, time: number) {
      const parts = b?.parts, x = b?.x, inPlay = !!b && !["dizzy", "flying", "carried", "jailed"].includes(b.act);
      const reduced = calm();
      for (const [i, pad] of pads.entries()) {
        const p = parts?.[i], ring = rings[i].mesh;
        pad.root.visible = !!p && p.act !== "off" && inPlay;
        ring.visible = false;
        if (!p || !pad.root.visible) continue;
        const pulse = i ? (p.act === "spring" ? Math.exp(-6 * p.t) : 0) : (x?.pulse ?? 0);
        const lit = i ? p.act === "lit" || p.act === "spring" : !!x?.glow;
        const queued = !i && x?.grade === 1;
        const radius = i ? WOBBLE_ECHO_R : WOBBLE_JELLY_R;
        const stretch = 0.035 * (x?.chain ?? 0) * (1 - pulse);
        const k = reduced ? 1 : 1 - 0.36 * pulse + stretch + 0.032 * Math.sin(time * 6.2 + i);
        pad.root.scale.set(radius * (1 + 0.018 * pulse), (i ? HOVER * 0.9 : HOVER) / PAD_HEIGHT, radius * (1 + 0.018 * pulse));
        pad.root.position.set(p.pos[0], 0.012, p.pos[2]);
        const c = parts?.[2]?.pos;
        pad.root.rotation.y = c ? Math.atan2(p.pos[0] - c[0], p.pos[2] - c[2]) : 0;
        pad.shape({ squash: k, wave: reduced ? 0.015 : 0.055 + 0.34 * pulse, phase: time * 11 + i }, lit ? 0.86 : queued ? 0.47 : 0.14 + 0.28 * pulse);
        ring.visible = lit || queued;
        ring.scale.setScalar(radius * (queued ? 0.92 : 1.02 + (reduced ? 0 : 0.04 * Math.sin(p.t * 9))));
        ring.position.set(p.pos[0], 0.011, p.pos[2]);
      }

      for (const [i, step] of steps.entries()) {
        const p = parts?.[3 + i];
        step.root.visible = !!p && p.act === "lit" && inPlay;
        if (!p || !step.root.visible) continue;
        const pop = reduced ? 1 : 0.91 + 0.16 * Math.exp(-5 * p.t) * Math.sin(p.t * 22) - 0.19 * Math.exp(-8 * p.t);
        step.root.position.set(p.pos[0], p.pos[1] - 0.16 + (reduced ? 0 : 0.043 * Math.sin(time * 3 - i)), p.pos[2]);
        step.root.scale.set(0.75 * pop, 0.32 * pop, 0.57 * pop);
        step.shape({ squash: 1, wave: 0.18 * Math.exp(-5 * p.t), phase: time * 5 }, 0.42 + 0.35 * Math.exp(-3 * p.t));
      }

      const p = parts?.[2], flying = !!x?.launch && !!p, hit = p?.act === "hit" && p.t < 0.78;
      target.visible = !!p && inPlay && (p.act === "open" || flying);
      landing.mesh.visible = !!p && (flying || hit);
      if (p && target.visible) {
        target.position.set(p.pos[0], p.pos[1] + 0.037, p.pos[2]);
        const scale = reduced ? 1 : 1 + Math.sin(time * 8) * 0.026;
        target.scale.set(scale, 1, scale);
      }
      if (p && landing.mesh.visible) {
        const a = hit ? p.t * 6 : 0;
        landing.mesh.position.set(p.pos[0], 0.028, p.pos[2]);
        landing.mesh.scale.setScalar(WOBBLE_CROWN.r * (1.08 + a * 0.35));
      }
      arc.mesh.visible = flying && !reduced;
      if (arc.mesh.visible && p && x) {
        for (const d of dots) {
          const k = FALL * (d.n + 1.35) / (dots.length + 1.35), f = k / FALL;
          d.pos[0] = x.fx + (p.pos[0] - x.fx) * f;
          d.pos[1] = HOVER + 5.6 * 4 * k * (1 - k) + 0.06;
          d.pos[2] = x.fz + (p.pos[2] - x.fz) * f;
        }
        arc.show(dots, (d, m) => { const size = 0.048 + 0.016 * Math.sin(time * 10 - d.n * 0.63); m.makeScale(size, size, size); });
      }
      bits.mesh.visible = !!hit && !reduced;
      if (bits.mesh.visible && p) {
        for (const d of sparks) {
          const theta = d.n * Math.PI * (3 - Math.sqrt(5)), speed = 1.45 + (d.n % 5) * 0.35;
          d.pos[0] = p.pos[0] + Math.cos(theta) * (0.63 + speed * p.t);
          d.pos[1] = p.pos[1] + (2.05 + (d.n % 3) * 0.53) * p.t - 4.2 * p.t * p.t;
          d.pos[2] = p.pos[2] + Math.sin(theta) * (0.63 + speed * p.t);
        }
        const size = 0.125 * (1 - clamp(p.t / 0.78));
        bits.show(sparks, (d, m) => m.makeScale(size + (d.n % 3) * 0.018, size * 1.38, size));
      }
    },
    clear() {
      for (const p of [...pads, ...steps]) p.clear();
      for (const r of [...rings, landing]) r.clear();
      arc.dispose();
      bits.dispose();
      target.geometry.dispose();
      target.material.dispose();
      root.clear();
    },
  };
}
