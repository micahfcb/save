/** The floor of the arcade. All centers come from the live parts, including the prize slot. */
import { BoxGeometry, CylinderGeometry, Group, Mesh, PlaneGeometry, ShaderMaterial,
  SphereGeometry, TorusGeometry, Vector3 } from "three";
import type { Boss, GameState } from "../../../contract.ts";
import { createMany } from "../../bricks/many.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { drawToy, toyMaterial, TOY_GRIP } from "../../bosses/grabby/model.ts";
import { calm } from "../../kit.ts";

const navy = "#21204f", gold = "#ffc337", mint = "#50eee3", pink = "#ff587c", white = "#fff4d4";
const TAU = Math.PI * 2, clamp = (x: number) => Math.max(0, Math.min(1, x));
type Part = NonNullable<Boss["parts"]>[number];

/** The springy cushions in the waves have the same double yellow chevron as the sign. */
function cushion(fine: boolean) {
  const disc = new CylinderGeometry(1, 1, 1, fine ? 32 : 18), box = new BoxGeometry();
  const p: Piece[] = [];
  for (const [i, color] of [navy, mint, navy, white, "#0eabc7"].entries()) {
    const r = [1.35, 1.302, 1.206, 1.287, 1.197][i];
    p.push({ shape: disc, at: [0, 0.049 + 0.079 * i, 0], size: [r, 0.096, r], color });
  }
  for (const z of [-0.211, 0.339]) for (const s of [1, -1]) {
    p.push({ shape: box, at: [s * 0.286, 0.431, z], size: [0.823, 0.054, 0.355], turn: [0, -s * 0.588, 0], color: navy });
    p.push({ shape: box, at: [s * 0.286, 0.46, z], size: [0.752, 0.052, 0.224], turn: [0, -s * 0.588, 0], color: gold, glow: 0.23 });
  }
  for (let j = 0; j < 12; j++) {
    const a = j * TAU / 12;
    p.push({ shape: box, at: [1.05 * Math.sin(a), 0.429, 1.05 * Math.cos(a)],
      size: [0.18, 0.044, 0.074], turn: [0, a, 0], color: white });
  }
  return createMany(piecesOf(p), matte(), 5);
}

/** A deep funnel in front of the jail, with chase lights around the lip. */
function prizeSlot(fine: boolean) {
  const steps = fine ? 36 : 20, rim = new TorusGeometry(1, 0.109, 6, steps);
  const p: Piece[] = [
    { shape: new CylinderGeometry(1.43, 1.53, 0.24, steps), size: [1.22, 1, 0.88], color: navy },
    { shape: new CylinderGeometry(1.186, 1.18, 0.027, steps), at: [0, 0.127, 0],
      size: [1.22, 1, 0.88], color: "#0f0925" },
  ];
  for (const [i, color] of [pink, gold, mint].entries()) {
    const r = [1.309, 1.132, 0.935][i];
    p.push({ shape: rim, at: [0, 0.248 - i * 0.043, 0], turn: [Math.PI / 2, 0, 0],
      size: [r * 1.225, r * 0.9, 1], color, glow: i * 0.06 });
  }
  const lamp = new SphereGeometry(1, 7, 4);
  for (let j = 0; j < 14; j++) {
    const a = j * TAU / 14;
    p.push({ shape: lamp, at: [1.595 * Math.sin(a), 0.351, 1.18 * Math.cos(a)],
      size: [0.086, 0.066, 0.086], color: j % 2 ? white : gold, glow: 0.45 });
  }
  return new Mesh(piecesOf(p), matte({ gloss: 0.41 }));
}

/** A cool broken ring follows the player. On commitment the shared danger renderer
 * fills the actual warning. This layer adds outward arrows just beyond that boundary.
 * During the partner demonstration there is no live warning, so we show the same edge. */
function target() {
  const mat = new ShaderMaterial({
    name: "Grabby shadow", transparent: true, depthWrite: false,
    uniforms: { lock: { value: 0 }, pulse: { value: 0 }, live: { value: 0 }, closeIn: { value: 0 } },
    vertexShader: `
      varying vec2 at;
      void main() {
        at = (uv - .5) * 3.;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec2 at;
      uniform float lock, pulse, live, closeIn;
      void main() {
        float r = length(at), a = atan(at.y, at.x);
        float edge = max(.008, fwidth(r));
        vec2 q = abs(at);
        float side = min(q.x, q.y), front = max(q.x, q.y);
        float band = abs(r - .958);
        float track = 1. - smoothstep(.044, .044 + edge, band);
        float pieces = step(-.49, cos(a * 12.));
        float ring = track * mix(pieces, 1., lock);
        float shade = (1. - smoothstep(.55, 1., r)) * .62;
        vec3 tint = mix(vec3(.02,.021,.077), vec3(.94,.012,.046), lock);
        vec3 color = mix(tint, mix(vec3(.24,1.,.95), vec3(1.,.72,.2), lock), ring);
        float alpha = max(ring, shade) * (1. - live);
        // Four chevrons turn around as soon as he stops following the player.
        float tip = mix(.573 + pulse * .077, 1.192 + pulse * .12, lock);
        float chevron = abs((front - tip) * (lock * 2. - 1.) + side * .78);
        if (side < .218 && chevron < .112) {
          float ink = 1. - smoothstep(.056, .056 + edge, chevron);
          color = mix(vec3(.032,.009,.098), mix(vec3(.34,1.,1.), vec3(1.,.78,.11), lock), ink);
          alpha = 1.;
        }
        if (lock < .5 && r > 1.02 && r < 1.073 && a + 3.142 < 6.284 * closeIn) {
          color = vec3(1.,.69,.04); alpha = 1.;
        }
        if (alpha < .01) discard;
        gl_FragColor = vec4(color, alpha);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(new PlaneGeometry(3, 3).rotateX(-Math.PI / 2), mat);
  mesh.name = "shadow and escape arrows"; mesh.renderOrder = 6;
  return mesh;
}

/** The heavy bears sit on a stitched gold target. A spent bear flattens and folds
 * away, leaving room for the player to reach the fallen claw. */
function floorMarks(fine: boolean) {
  const n = fine ? 36 : 22, box = new BoxGeometry();
  const p: Piece[] = [{ shape: new CylinderGeometry(1.25, 1.25, 0.026, n), color: "#342044" }];
  for (let j = 0; j < 18; j++) {
    const a = j * TAU / 18;
    p.push({ shape: box, at: [1.151 * Math.sin(a), 0.023, 1.151 * Math.cos(a)],
      size: [0.27, 0.033, 0.117], turn: [0, a, 0], color: gold, glow: 0.26 });
  }
  return createMany(piecesOf(p), matte(), 2);
}

export function createPads(fine: boolean) {
  const root = new Group(), springs = cushion(fine), heavy = floorMarks(fine), slot = prizeSlot(fine), aim = target();
  const quiet = typeof matchMedia === "function" && calm(), material = toyMaterial(), offset = new Vector3();
  const toys = Array.from({ length: 4 }, (_, i) => {
    const toy = new Mesh(drawToy(fine, i < 2, i - 1), material);
    toy.name = i < 2 ? "heavy plush" : "light plush";
    return toy;
  });
  slot.name = "prize chute"; heavy.mesh.name = "heavy toy targets"; springs.mesh.name = "prize springs";
  root.name = "Grabby prizes"; root.add(...toys, heavy.mesh, slot, springs.mesh, aim);

  function showToy(i: number, p: Part | undefined, time: number) {
    const toy = toys[i];
    toy.visible = !!p && p.act !== "off" && (p.act !== "spent" || (i < 2 && p.t < 0.42));
    if (!p || !toy.visible) return;
    const held = p.act === "held", flying = p.act === "throw", done = p.act === "spent";
    const k = clamp(p.t / Math.max(0.01, p.dur));
    const wiggle = quiet ? 0 : Math.sin(time * 2.56 + i * 1.89);
    const squash = done ? clamp(p.t / 0.23) : 0;
    const size = done ? 1 - clamp((p.t - 0.21) / 0.21) : flying ? 1 - clamp((k - 0.84) / 0.16) : 1;
    const puff = held || flying ? 0 : 0.027 * wiggle;
    toy.position.set(...p.pos);
    toy.rotation.set(flying && !quiet ? k * TAU : 0, Math.PI - p.heading,
      held || quiet ? 0 : flying ? -1.32 * k : 0.034 * wiggle);
    toy.scale.set(size * (1 - puff + 0.33 * squash), size * (1 + puff - 0.91 * squash), size);
    // Spin the prize around the point the jaws released. Its origin is at its feet.
    if (flying) {
      const y = TOY_GRIP.light * size;
      toy.position.y += y;
      toy.position.sub(offset.set(0, y, 0).applyQuaternion(toy.quaternion));
    }
  }

  return {
    root,
    show(state: GameState, time: number) {
      const b = state.boss, parts = b?.parts;
      const wave = b ? undefined : state.idea?.parts;
      springs.mesh.visible = !!wave?.length;
      if (wave) springs.show(wave, (p, m) => {
        const spring = p.act === "used" ? Math.sin(Math.min(1, p.t / 0.38) * Math.PI) : 0;
        const h = p.act === "used" ? 0.19 + 0.81 * clamp((p.t - p.dur + 0.27) / 0.27) + spring * (quiet ? 0 : 2.23) : 1;
        return m.makeScale(1, h, 1);
      });
      for (let i = 0; i < toys.length; i++) showToy(i, parts?.[i], time);
      heavy.mesh.visible = !!parts?.length;
      if (heavy.mesh.visible) heavy.show(parts, (p, m) =>
        p.act === "ready" ? m.makeTranslation(0, 0.021, 0) : false);
      slot.visible = !!parts?.[5];
      if (parts?.[5]) {
        slot.position.set(...parts[5].pos);
        slot.scale.y = b?.act === "toss" && !quiet ? 1 + 0.36 * Math.sin(b.t * 13) : 1;
      }

      const shadow = parts?.[4];
      aim.visible = !!b && !!shadow && (b.act === "track" || b.act === "aim" || b.act === "drop")
        && shadow.act !== "off" && !b.x.demoEnd;
      if (!aim.visible || !shadow || !b) return;
      const w = state.warnings.find(w => w.id === b.x.m0 && w.shape.kind === "ring");
      const locked = shadow.act === "lock";
      const r = w?.shape.kind === "ring" ? w.shape.r : locked ? 1.8 : 1.32;
      aim.position.set(...shadow.pos); aim.scale.set(r, 1, r);
      const u = aim.material.uniforms;
      u.lock.value = Number(locked); u.live.value = Number(!!w);
      u.pulse.value = quiet ? 0 : 0.5 + 0.5 * Math.sin(time * (locked ? 13 : 6));
      u.closeIn.value = clamp(b.x.ready / 0.43);
    },
    dispose() {
      for (const mesh of toys) mesh.geometry.dispose();
      material.dispose(); springs.dispose(); heavy.dispose();
      slot.geometry.dispose(); slot.material.dispose(); aim.geometry.dispose(); aim.material.dispose(); root.clear();
    },
  };
}
