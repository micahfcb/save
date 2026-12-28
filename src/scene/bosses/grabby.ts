/** The bottom of the open claw is the origin. The simulation moves that plane,
 * the animated crown drives the end of the cable, and the trolley follows above. */
import { BoxGeometry, Color, CylinderGeometry, DynamicDrawUsage, Group, InstancedMesh,
  Matrix4, Mesh, Quaternion, Vector3 } from "three";
import type { Boss, ScenePart } from "../../contract.ts";
import { matte, piecesOf, type Piece } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { calm } from "../kit.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/plushmountain/pads.ts";
import { clawMaterial, draw, face, J, JOINT, TALL } from "./grabby/model.ts";
import { bend, cableSocket, moodOf, pose, type Pose } from "./grabby/poses.ts";

bossSize.grabby = { shade: 0.92, high: TALL, wide: 1.18 };
const FREE = new Set(["dizzy", "carried", "flying", "jailed"]);
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const TAU = Math.PI * 2, CEILING = 10.6;

/** Run the introductory demonstration at the bear. Afterward keep the stick aligned
 * to the floor and leave enough room for both the overhead jaws and their shadow. */
export const view: BossView = {
  stage: {
    at: [-3.6, 5.33, 3.02], headings: [-0.45, 0.45, 0], keep: [[-3.6, 0.4, 2.8], [-3.6, 1.75, 2.8]],
    climb: 0.12, fit: [8.1, 17.14], go: 1.03, back: 0.81, until: 5.76,
  },
  slim: { back: 1.24, lean: 0.42 },
  sheet(b, hero, upright) {
    if (FREE.has(b.act)) return null;
    const target = b.parts?.[4]?.pos ?? b.pos;
    const x = target[0], z = target[2];
    const across = Math.abs(hero.x - x), ahead = Math.max(0, hero.z - z);
    const hoist = b.act === "strain" || b.act === "snap" || b.act === "grip";
    // See the flying prize pass above the canopy on its way into the chute.
    const throwToy = b.act === "lift" || b.act === "toss";
    // The partner can be demonstrating far away from the controlled hero.
    const lesson = !!b.x.teach;
    const room = lesson ? Math.min(10, Math.hypot(hero.x - x, hero.z - z) * (hoist ? 0.69 : 0.29)) : 0;
    const back = (hoist ? 5.6 : 15.39) + room;
    // Aim past the shadow to keep the high face below the row of stars.
    const past = upright ? 1.15 : hoist ? 2.96 : 5.45;
    const turn = lesson ? -0.235 : 0.39;
    const side = upright || hoist ? 0 : 1.08;
    return {
      turn, at: [x + Math.sin(turn) * past - Math.cos(turn) * side,
        z - Math.cos(turn) * past - Math.sin(turn) * side], lean: lesson ? 0.72 : 0.63, most: lesson ? 9 : 6.5,
      climb: hoist ? 0.18 : throwToy ? 0.49 : 0.242,
      back: back + (upright ? 1.34 + Math.min(9, Math.max(0, across - 4) * 1.39) : 0) + 0.23 * ahead,
    };
  },
};

function carriage() {
  const wheel = new CylinderGeometry(1, 1, 1, 16), block = new BoxGeometry(), bits: Piece[] = [];
  const navy = "#1d2454", berry = "#de3864", light = "#59faff";
  for (const s of [1, -1]) {
    bits.push({ shape: block, at: [0, 0.765, 0.294 * s], size: [37, 0.177, 0.157], color: navy });
    bits.push({ shape: block, at: [0, 0.703, 0.383 * s], size: [37, 0.039, 0.04], color: light, glow: 0.19 });
    bits.push({ shape: wheel, at: [s * 0.496, 0.579, 0.373], size: [0.174, 0.175, 0.174],
      turn: [Math.PI / 2, 0, 0], color: "#ffc238" });
  }
  bits.push(
    { shape: block, at: [0, 0.425, 0], size: [1.36, 0.293, 0.874], color: berry },
    { shape: wheel, at: [0, 0.182, 0], size: [0.514, 0.227, 0.514], color: navy },
    { shape: wheel, at: [0, 0.121, 0], size: [0.53, 0.071, 0.53], color: light, glow: 0.34 },
    { shape: wheel, at: [0, 0.019, 0], size: [0.227, 0.18, 0.227], color: "#ffc349" },
  );
  const mesh = new Mesh(piecesOf(bits), matte({ gloss: 0.51 }));
  mesh.name = "claw trolley";
  return mesh;
}

/** A soft cord goes taut as he strains. The upper end recoils into the motor,
 * the loose lower end peels off the socket and tumbles to the floor. */
function createHoist(fine: boolean) {
  const root = new Group(), car = carriage(), segments = fine ? 30 : 18, split = Math.round(segments * 0.27);
  const cord = new InstancedMesh(piecesOf([{ shape: new CylinderGeometry(1, 1, 1, fine ? 10 : 6), color: "#ffffff" }]),
    matte({ gloss: 0.58, rim: 0.53 }), segments + 9);
  cord.instanceMatrix.setUsage(DynamicDrawUsage);
  cord.frustumCulled = false; cord.name = "hoist cable"; root.add(car, cord);
  const A = new Vector3(), B = new Vector3(), delta = new Vector3(), up = new Vector3(0, 1, 0);
  const m = new Matrix4(), q = new Quaternion(), scale = new Vector3(), mid = new Vector3();
  const cyan = new Color("#48e8ea"), hot = new Color("#ff4160"), gold = new Color("#ffd057"),
    white = new Color("#ffffd5"), dark = new Color("#243063"), tint = new Color();
  function link(a: Vector3, b: Vector3, width: number, color: Color) {
    delta.subVectors(b, a);
    const length = delta.length();
    if (length < 0.001) return;
    mid.lerpVectors(a, b, 0.5);
    q.setFromUnitVectors(up, delta.multiplyScalar(1 / length));
    scale.set(width, length + width * 0.19, width);
    cord.setMatrixAt(cord.count, m.compose(mid, q, scale));
    cord.setColorAt(cord.count++, color);
  }
  // Keep instance colors present for the very first shader compile.
  cord.setColorAt(0, cyan);
  const socket = new Vector3(), anchor = new Vector3(), breakAt = new Vector3();
  const quiet = typeof matchMedia === "function" && calm();
  return {
    root,
    socket,
    frame(b: Boss, time: number) {
      root.visible = !!b.parts?.[4] && !FREE.has(b.act) && !b.x.demoEnd;
      if (!root.visible) return;
      anchor.set(b.pos[0], CEILING, b.pos[2]); car.position.copy(anchor);
      const broken = b.act === "snap" || !!b.x.snapped;
      const t = broken ? clamp(b.t / Math.max(0.01, b.dur)) : 0;
      const load = clamp(b.x.strain || 0);
      const slack = (1 - load) * clamp((CEILING - socket.y) / 6);
      const sway = quiet ? 0 : Math.sin(time * 7.2);
      const recoil = Math.sin(t * Math.PI);
      tint.copy(cyan).lerp(gold, clamp(load * 2)).lerp(hot, clamp(load * 2 - 1));
      cord.count = 0;
      breakAt.copy(socket).lerp(anchor, split / segments);
      function point(out: Vector3, k: number, lower: boolean) {
        const cut = split / segments;
        const u = lower ? k : 1 - (1 - k) * (1 - t) ** 2;
        out.lerpVectors(socket, anchor, u);
        if (!broken) {
          const profile = Math.sin(Math.PI * u);
          out.x += profile * (slack * (0.81 + sway * 0.16) + load * Math.sin(32 * time + u * 8) * (quiet ? 0 : 0.092));
          out.z += profile * (0.13 + slack * 0.3);
          out.y -= slack * Math.sin(2 * Math.PI * u) * 0.33;
        } else if (lower) {
          const s = u / cut;
          out.x += 2.3 * t + s * (1.3 * recoil + 0.76 * t);
          out.y = Math.max(0.11, out.y - (3.1 + 6.8 * s) * t * t);
          out.z += s * (0.4 - Math.cos(t * TAU) * 0.4);
        } else {
          out.x -= (1 - k) * recoil * 1.6;
        }
      }
      for (let i = 0; i < segments; i++) {
        const lower = i < split;
        point(A, i / segments, lower); point(B, (i + 1) / segments, lower);
        const ferrule = i % 3 === 0;
        const width = (ferrule ? 0.122 : 0.091) * (1 - 0.26 * load) * (broken ? 1 - t ** 4 : 1);
        link(A, B, width, ferrule ? dark : tint);
      }
      if (broken && t < 0.72 && !quiet) {
        const k = t / 0.72, r = 0.26 + 0.93 * k;
        for (let i = 0; i < 9; i++) {
          const angle = i * TAU / 9;
          const dir = delta.set(Math.sin(angle), Math.cos(angle), Math.sin(3 * angle) * 0.5);
          A.copy(breakAt).addScaledVector(dir, r); B.copy(A).addScaledVector(dir, (1 - k) * 0.66);
          link(A, B, 0.086 * (1 - k), i % 2 ? gold : white);
        }
      }
      cord.instanceMatrix.needsUpdate = true; cord.instanceColor!.needsUpdate = true;
    },
    dispose() {
      cord.geometry.dispose(); cord.material.dispose(); cord.dispose();
      car.geometry.dispose(); car.material.dispose(); root.clear();
    },
  };
}

export function createGrabby(): ScenePart {
  const root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } });
  const now: Pose = JOINT.map(() => [0, 0, 0]);
  root.name = "grabby";
  let body: Mesh | null = null, rig: ReturnType<typeof clawMaterial> | null = null,
    looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null,
    hoist: ReturnType<typeof createHoist> | null = null;
  let quiet = false;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      const fine = tier !== "low";
      quiet = typeof matchMedia === "function" && calm(); rig = clawMaterial(); looks = face(fine);
      body = new Mesh(draw(fine), rig.material);
      body.name = "Grabby"; body.frustumCulled = false; body.matrixAutoUpdate = false;
      pads = createPads(fine); hoist = createHoist(fine);
      root.add(body, pads.root, hoist.root);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss;
      if (!body || !rig || !pads || !looks || !hoist) return;
      pads.show(state, time);
      body.visible = stand.frame(state, "grabby", dt, alpha, time);
      if (!b || !body.visible) { hoist.root.visible = false; return; }
      body.matrix.copy(stand.matrix); body.matrixWorldNeedsUpdate = true;
      if (stand.beat) {
        const k = clamp(b.t / Math.max(0.01, b.dur));
        const motion = { grip: b.x.grip, strain: b.act === "strain" ? b.x.strain : 0, heavy: !!b.x.heavy, quiet };
        const lookingDown = b.act === "track" || b.act === "aim" || b.act === "drop";
        const quick = stand.first || b.act === "grip" || b.act === "snap" || b.act === "lift";
        bend(rig.bones, now, pose(b.act, b.t, k, stand.way, clamp(stand.speed / 5), time, motion), quick ? 1 : 0.76);
        looks.frame(rig.bones, rig.bones[J.head], moodOf(b.act, k), stand.tick,
          [lookingDown ? 0.26 * Math.sin(time * 2.1) : 0, lookingDown ? -0.65 : b.act === "strain" ? 0.57 : 0], quick ? 1 : 0.68);
      }
      cableSocket(rig.bones, hoist.socket).applyMatrix4(body.matrix);
      hoist.frame(b, time);
    },
    clear() {
      body?.geometry.dispose(); rig?.material.dispose(); pads?.dispose(); hoist?.dispose();
      root.clear(); body = null; rig = null; looks = null; pads = null; hoist = null;
    },
  };
}
