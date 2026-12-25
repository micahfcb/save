/**
 * The Sock Monster as a hero: a small sock who hops on his cuff. Shape and wool: art/cast/hero_sock.py.
 * His power: his neck gets long, his head flies to a crook (`out`), and he brings him home in his mouth (`back`).
 * Two draw calls at most: himself, and the long neck while it is long.
 */
import { Vector3, type Texture } from "three";
import { fibers } from "../bosses/sock/wool.ts";
import { loadClay } from "../cast/clay.ts";
import { PAL } from "../cast/moves/index.ts";
import { loadModels, type Model } from "../cast/pack.ts";
import { clayFigures, paint, SLOTS, type Colors } from "../cast/rig.ts";
import { sample, type Clip, type ReadyClip } from "../cast/skeleton.ts";
import { loadPicture } from "../kit.ts";
import { KICK, long, reach } from "./cloth.ts";
import { Neck } from "./sock/neck.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** His colors are in a picture. White clay leaves it as it is, any other clay covers it. */
const all = (c: string): Colors => Object.fromEntries(SLOTS.map((k) => [k, c]));
/** The front of his mouth, and three places of his neck from the collar to the head, in the rest pose. */
const MOUTH = [0, 1.0, 0.8] as const, NECK = [0, 0.72, -0.06] as const, OVER = [0, 1.12, -0.04] as const, NAPE = [0, 1.04, 0.02] as const;
/** What each act needs from his face, in degrees and centimetres. jaw: 0 as modeled, half open. lid: 0 open to 1 shut. */
type Look = { jaw: number; lid: number; brow: number; worry: number; tongue?: number };
const look = (jaw: number, lid = 0.18, brow = 1, worry = 0, tongue = 0): Look => ({ jaw, lid, brow, worry, tongue });
const LOOKS: Record<string, Look> = {
  idle: look(-3), move: look(2, 0.2, 0.6, -6), kick: look(20, 0.25, -0.5, -16), grab: look(-10, 0.35, -1, -18), carry: look(6, 0.12, 1.4, 4), spin: look(18, 0, 3, 6, 14), toss: look(24, 0.1, 1, -12), swapIn: look(20, 0, 3, 0), catchAndSlam: look(-10, 0.35, -1, -20), cheer: look(20, 0.1, 3, 6, 10), squashed: look(4, 0, 3, 22, 20), turned: look(-6, 0.5, -1.5, -24),
  carried: look(16, 0, 4, 20), flying: look(22, 0, 4, 22), sorry: look(-10, 0.4, 0, 20), out: look(34, 0.05, 2, -10, -6), back: look(-6, 0.45, 0, -8),
};
const CATCH: Clip = { keys: [[0, { body: [14, 0, 0], neck: [10, 0, 0], head: [-20, 0, 0], arms: [-46, 40, 0], ...long(1.2), cape1: [26, 0, 0], size: [1.04, 0.96, 1.04] }]] };
const PULL: Clip = { keys: [[0, { body: [-24, 0, 0], neck: [-8, 0, 0], head: [-30, 0, 0], arms: [70, 30, 0], fores: [40, 0, 0], ...long(1.2), cape1: [10, 0, 0], size: [0.97, 1.05, 0.97] }]] };

/** On the way back he holds his mouth up, so that everybody sees over his head whom he has caught. Seconds since he turned back, to metres. */
const lift = (t: number) => 0.55 * Math.min(1, t / 0.08);

/** Whatever hangs on the head moves away with it. The bones of the head come last. The wool between them is left out, and the long neck covers the gap. */
const far = (first: number) => /* glsl */ `vFar = step(.5, mix(step(${first - 0.5}, aBones.x), step(${first - 0.5}, aBones.y), aBones.z / 255.)); p += uReach * vFar; vWool = abs(aPart.x - 13.) < .5 || abs(aPart.x - 7.) < .5 ? 0. : 1.;`;
const WOOL = /* glsl */ `
  if (vFar > .01 && vFar < .99 && dot(uReach, uReach) > 0.) discard;
  vec3 dye = texture2D(uDye, vUv).rgb; float cover = 1. - min(vTint.r, min(vTint.g, vTint.b)); base = mix(dye, vTint * (.30 + 1.5 * dot(dye, vec3(.3, .55, .15))), cover * .8);
  base *= mix(1., .80 + .42 * grain.b, vWool); gloss = mix(.80, .05, vWool);`;
/** Pale fuzz at the outline. */
const FUZZ = "if (vWool > .5) { float edge = (1. - ndv) * (1. - ndv); col += (base * .75 + .10) * (around + uFront * .6 + vWarm * .4) * edge * (.55 + .7 * grain.b) * (.35 + .65 * shade); }";

let files: Promise<{ model: Model; relief: Texture; dye: Texture }> | undefined;
const load = () => (files ??= Promise.all([loadModels("hero-sock"), loadPicture("models/cast/hero-sock.webp", "mid", false), loadPicture("models/cast/hero-sock-dye.webp", "mid", true), loadClay()]).then(([m, relief, dye]) => ({ model: m.get("hero-sock")!, relief, dye })).catch((e) => { files = undefined; throw e; }));

/** A point of the rest pose in the world. */
function where(out: Vector3, m: Moment, bone: string, [x, y, z]: readonly [number, number, number]): Vector3 {
  const b = m.bone(bone), w = m.place, a = b[0] * x + b[1] * y + b[2] * z + b[3], c = b[4] * x + b[5] * y + b[6] * z + b[7], d = b[8] * x + b[9] * y + b[10] * z + b[11];
  return out.set(w[0] * a + w[1] * c + w[2] * d + w[3], w[4] * a + w[5] * c + w[6] * d + w[7], w[8] * a + w[9] * c + w[10] * d + w[11]);
}

export const hero: HeroFile = {
  id: "sock",
  body: { tall: 1.6, top: 1.5, thick: 0.3, wide: 0.55, stride: 1, swing: 0, bob: 0.05, moves: { ...PAL, kick: KICK, grab: reach(PAL.grab, 1.4), carry: reach(PAL.carry, 1.75), spin: reach(PAL.spin, 1.4), toss: reach(PAL.toss, 1.5), catchAndSlam: reach(PAL.catchAndSlam, 1.7) } },
  colors: paint(all("#ffffff")), turned: paint(all("#5d4a80")),
  async load() {
    const { model, relief, dye } = await load(), uReach = { value: new Vector3() }, neck = new Neck(), mouth = new Vector3(), a = new Vector3(), b = new Vector3(), c = new Vector3(), clips: Record<string, ReadyClip> = {}, held: [number, number, number] = [0, 0, 0]; let hairs: Texture | undefined;
    const part: HeroPart = {
      root: neck.mesh,
      async prepare() { neck.mesh.visible = true; },
      frame(m, shots) {
        const s = m && shots.find((x) => x.act === "out" || x.act === "back"); uReach.value.set(0, 0, 0); if (!s) { neck.hide(); return; }
        where(mouth, m!, "snout", MOUTH); uReach.value.fromArray(s.pos).sub(mouth); if (s.act === "back") uReach.value.y += lift(s.t); const near = uReach.value.lengthSq() < 0.04; if (near) { neck.hide(); return; }
        neck.show(where(a, m!, "neck", NECK), where(c, m!, "neck", OVER), where(b, m!, "head", NAPE).add(uReach.value), m!.tick);
      },
      clear() { neck.clear(); hairs?.dispose(); },
    };
    return {
      model, part,
      materials(pose) {
        const m = clayFigures(pose, relief, { rim: 0.35, uniforms: { uReach, uDye: { value: dye } }, vertexHead: "uniform vec3 uReach; varying float vWool, vFar;", vertexMain: far(model.bones.findIndex((x) => x.name === "head")), fragmentHead: "uniform sampler2D uDye; uniform vec3 uReach; varying float vWool, vFar;", fragmentColor: WOOL, fragmentEnd: FUZZ });
        m.uniforms.uGrain = { value: (hairs = fibers()) }; m.uniforms.uGrainScale.value = 13; m.uniforms.uGrainDepth.value = 0.35; return [m];
      },
      pose(p, skeleton, m) {
        const shot = m.act === "kick" && m.shot && (m.shot.act === "out" || m.shot.act === "back") ? m.shot : null, name = m.masked ? "turned" : shot ? shot.act : m.act, f = LOOKS[name] ?? LOOKS.idle, slot = (n: string, field = 0) => skeleton.slot(n, field);
        if (shot) sample((clips[shot.act] ??= skeleton.clip(shot.act === "out" ? CATCH : PULL)), 0, p);
        m.grip = shot?.act === "back" ? () => { const s = m.shot; if (!s) return null; held[0] = s.pos[0]; held[1] = s.pos[1] + lift(s.t); held[2] = s.pos[2]; return held; } : null;
        // In the air his cuff trails behind him, and he hops when he stands.
        const fast = Math.max(-0.4, Math.min(1, m.ahead / 7)), beat = m.tick * 0.9; if (!shot && m.act !== "kick" && m.act !== "squashed") { p[slot("hem")] += 14 * fast + 6 * Math.sin(beat); p[slot("hem") + 2] -= Math.max(-20, Math.min(20, m.aside * 3)); }
        // He chews a little. Now and then he blinks.
        const chew = name === "idle" || name === "carry" ? 3 * Math.sin(m.tick * 0.7) : 0, blink = m.tick % 38 > 35 && name !== "out"; p[slot("jaw")] += f.jaw * 0.6 + chew; p[slot("snout")] -= f.jaw * 0.4; p[slot("tongue1")] += f.tongue ?? 0; p[slot("tongue2")] += (f.tongue ?? 0) * 2 + 8 * Math.sin(beat);
        for (const side of ["L", "R"]) { p[slot(`lid${side}`, 7)] = blink ? 2 : Math.max(0.12, f.lid * 2); p[slot(`brow${side}`)] += f.brow - (blink ? 1 : 0); p[slot(`brow${side}`) + 1] += f.worry; }
      },
    };
  },
};
