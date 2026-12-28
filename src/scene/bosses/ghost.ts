import { OIL, OIL_HEAD } from "../ghost-paint.ts";
/**
 * The Ghost: a swirl of moonlit oil paint, pulled thin. He reads the state of src/sim/bosses/ghost.ts and changes nothing.
 *
 * He is solid exactly while a kick counts (`boss.solid` above a half), whatever he does. This never depends on color alone. See-through: only the outline and the face show, he is thin, he waves
 * and hangs in the air. Solid: a closed heavy lump that sags to the ground and holds an arm before his eyes.
 */
import { Group, type BufferGeometry, type ShaderMaterial, type Texture } from "three";
import { STEP, type Boss, type ScenePart } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { GHOST } from "../cast/moves/ghost.ts";
import { emptyModel, loadModels, type Model } from "../cast/pack.ts";
import { clayFigures, Copies, paint, PART, PosePicture, type Mouth } from "../cast/rig.ts";
import { loadClay } from "../cast/clay.ts";
import { Early } from "../cast/early.ts";
import { centre, mix, place, sample, Skeleton, type ReadyClip } from "../cast/skeleton.ts";
import { loadPicture } from "../kit.ts";

const HELD = 1 / 12, TALL = 2.75;
const CLAY = paint({ main: "#e2d9cc", trim: "#d3c8c0", lining: "#6d6290", dark: "#3a2f52", accent: "#f0b3ac", white: "#fbf6ea", mouth: "#3c1f3f", tongue: "#d97a88", eye: "#fbf7ec", skin: "#e4d9d2" });
const PINK = paint(Object.fromEntries(["main", "trim", "lining", "dark", "accent", "white", "mouth", "tongue", "eye", "skin"].map((k) => [k, "#ff8fbb"])));
let files: Promise<{ model: Model; relief: Texture }> | undefined;
const load = () => (files ??= Promise.all([loadModels("ghost"), loadPicture("models/cast/ghost.webp", "mid", false), loadClay()]).then(([m, relief]) => ({ model: m.get("ghost")!, relief })).catch((e) => { files = undefined; throw e; }));

const soft = (k: number) => { const x = Math.max(0, Math.min(1, k)); return x * x * (3 - 2 * x); };
/** The hem waves in held steps, like the rest of him. The ripple starts where the ball went through. */
const HEAD = `uniform vec4 uRipple; uniform vec3 uGhost; uniform float uMouth; varying float vWave;`;
const SHAPE = /* glsl */ `
  vCanvas = position / 2.75;
  // The clay around the mouth is pulled open, downward from the upper lip.
  vec3 lip = position - vec3(0., 1.81, .55); q.xy += lip.xy * (uMouth - 1.) * (1. - smoothstep(.2, .7, length(lip)));
  float low = 1. - smoothstep(.0, 1.5, position.y), round_ = atan(position.x, position.z), loose = 1. - uGhost.x;
  q.xz *= 1. + low * (.05 + .07 * loose) * sin(round_ * 5. + uGhost.y * 5.) ; q.y += low * low * (.05 + .10 * loose) * sin(round_ * 4. - uGhost.y * 6.5);
  q.x += (.02 + .06 * loose) * low * sin(uGhost.y * 3.1); q.xz *= 1. + low * low * .10 * uGhost.x;
  float far_ = distance(position, uRipple.xyz), wave = uRipple.w * exp(-far_ * 1.1) * sin(far_ * 13. - uRipple.w * 26.);
  vWave = wave; q.xyz += normal * wave * .26;`;
/** See-through he has a pale line of his own around him and along his folds. It takes no color from the light of the round, so he stands out in all of them. */
const VEIL = /* glsl */ `
  float edge = pow(1. - ndv, 1.6), face = step(.5, vEye.w), dark = 1. - smoothstep(.15, .45, dot(vTint, vec3(.33))), line = smoothstep(.26, .64, 1. - ndv) * (1. - max(face, dark));
  float veil = clamp(.20 + .72 * edge + .8 * max(face, dark) + .12 * (1. - shade), 0., .96); // Rings run over the cloth from the place where the ball went through.
  float ring = smoothstep(.12, .55, vWave); alpha = mix(min(.96, max(veil, line * .94) + ring * .55), 1., uGhost.x);
  col = mix(mix(col * .82 + vec3(.10, .16, .30) * edge, vec3(.86, 1.05, 1.25), line * .9) + vec3(.55, .75, 1.) * ring, col, uGhost.x);`;

/** What each act needs from the face, before the mood of the stage. */
type Look = { mouth: Mouth; lid: number; pupil: number; brow: number; worry: number };
const look = (mouth: Mouth, lid = 0, pupil = 0.62, brow = 0, worry = 0): Look => ({ mouth, lid, pupil, brow, worry });
const LOOKS: Record<string, Look> = {
  rise: look("oh", 0, 0.42, 4), show: look("grin", 0.24, 0.5, 2, -4), startled: look("oh", -0.05, 0.24, 9, 16), drift: look("grin", 0.16), aim: look("grin", 0.26, 0.4, -2, -12), swoop: look("shout", 0.06, 0.32, 0, -14), rest: look("oh", 0.46, 0.46, 0, 12), dazzled: look("grit", 0.52, 0.28, -3, 10),
  draw: look("grit", 0.9, 0.4, -2), boo: look("shout", -0.05, 0.24, 6, -10), inhale: look("oh", 0.2, 0.4, 3, -6), blow: look("oh", 0.6, 0.4, -3, -14), hurt: look("wobble", 1, 0.4, 2, 24), stuck: look("grit", 0.1, 0.3, 3, 18), dizzy: look("wobble", 0, 0.5, 3, 14), carried: look("shout", 0, 0.24, 5, 20), flying: look("shout", -0.02, 0.2, 7, 22), jailed: look("sad", 0.36, 0.5, 0, 10), sulk: look("sad", 0.42, 0.5, -3, -16), slip: look("grin", 0.3, 0.44, 0, -16), giggle: look("shout", 0.6, 0.5, 4, 6),
};
/** How far the mouth is pulled open. */
const WIDE: Record<string, number> = { boo: 1.7, swoop: 1.4, giggle: 1.35, inhale: 1.7, blow: 1.2, carried: 1.3, flying: 1.3, startled: 1.3 };
/** Playful, cross, furious. */
const MOOD = [{ worry: 2, slant: 0.04, lid: 0 }, { worry: -20, slant: -0.3, lid: 0.08 }, { worry: -32, slant: -0.52, lid: 0.14 }];

export function createGhost(): ScenePart {
  const root = new Group(), m = new Float32Array(12), uRipple = { value: { x: 0, y: 1, z: 0, w: 0 } }, uGhost = { value: { x: 0, y: 0, z: 0 } }, uMouth = { value: 1 };
  let rig: { picture: PosePicture; copies: Copies; depth: Copies; materials: ShaderMaterial[]; skeleton: Skeleton; clips: Record<string, ReadyClip>; cur: Float32Array; from: Float32Array; goal: Float32Array; tip: number; mid: number; browL: number; browR: number; head: number } | undefined;
  /** What stands there until his files are here. */
  let wait: { picture: PosePicture; veil: ShaderMaterial; behind: ShaderMaterial; relief: Texture; low: boolean; copies: Copies; depth: Copies } | undefined;
  const early = new Early();
  function figure(shape: BufferGeometry, veil: ShaderMaterial, behind: ShaderMaterial): { copies: Copies; depth: Copies } {
    const copies = new Copies(shape, veil, 1), depth = new Copies(shape, behind, 1); depth.mesh.renderOrder = 3; copies.mesh.renderOrder = 4; root.add(depth.mesh, copies.mesh);
    m.set([0.001, 0, 0, 0, 0, 0.001, 0, -9, 0, 0, 0.001, 0]); copies.add(0, m); depth.add(0, m); copies.done(); depth.done(); return { copies, depth };
  }
  let act = "", name = "", clock = 0, tick = -1, last = 0, px = 0, py = 0, pz = 0, dx = 0, dy = 0, dz = 0, yaw = 0, sway = 0, swayV = 0, side = 0, blink = 2, solid = 0, spun = 0, behind = 0; const from: [number, number, number] = [0, 0, 0]; let fromYaw = 0, lookX = 0, lookY = 0;

  /** The acts of the rules, with three that only the picture knows: laughing after a kick, shielding his eyes, and sulking when the level is won. */
  const nameOf = (b: Boss, won: boolean) => (won && b.act === "jailed" ? "sulk" : b.x.giggle > 0.15 && (b.act === "drift" || b.act === "rest" || b.act === "show") ? "giggle" : b.solid > 0.5 && (b.act === "drift" || b.act === "rest") ? "dazzled" : GHOST[b.act] ? b.act : "drift");
  const clipT = (b: Boss, c: ReadyClip) => (name === "aim" || name === "draw" || name === "inhale" ? Math.min(1, b.t / Math.max(0.01, b.dur)) : c.loop ? clock + 0 : b.t);

  function draw(b: Boss, time: number, hero: { x: number; z: number; y: number } | null): void {
    const r = rig!, c = r.clips[name], p = r.goal; sample(c, clipT(b, c), p); mix(r.from, p, name === "boo" || name === "hurt" || name === "startled" || name === "swoop" ? 1 : soft((clock + 0.03) / 0.16), r.cur); p.set(r.cur);
    // The sheet trails behind the head.
    const s = Math.sin(yaw), k = Math.cos(yaw), ahead = (dx * s + dz * k) / STEP, aside = (dx * k - dz * s) / STEP; swayV = swayV * 0.64 + (Math.max(-1, Math.min(1, ahead / 9)) - sway) * 0.4; sway += swayV; side += (Math.max(-1, Math.min(1, aside / 6)) - side) * 0.5;
    p[0] += sway * 14; p[r.mid] += sway * 10; p[r.tip] -= sway * 40; p[2] -= side * 14; p[r.tip + 2] += side * 40;
    if (name === "draw") { const shiver = (b.t / Math.max(0.01, b.dur)) ** 2; p[2] += (Math.floor(clock * 12) % 2 ? 1 : -1) * 5 * shiver; }
    lookX = lookY = 0; if (hero && name !== "dizzy" && name !== "hurt" && name !== "flying") { const a = turn(Math.atan2(hero.x - px, hero.z - pz) - yaw) * 57.3; if (Math.abs(a) < 110) { lookX = Math.max(-1, Math.min(1, a / 55)); lookY = -0.55; p[r.head + 1] += lookX * 26; } }
    const f = LOOKS[name] ?? LOOKS.drift, mood = MOOD[Math.max(0, Math.min(2, b.stage - 1))], calm = name === "startled" || name === "dizzy" || name === "hurt" || name === "stuck" || name === "carried" || name === "flying" || name === "giggle" || name === "dazzled" || name === "sulk", worry = f.worry + (calm ? 0 : mood.worry);
    p[r.browL] += f.brow; p[r.browR] += f.brow; p[r.browL + 1] += worry; p[r.browR + 1] += worry;
    r.skeleton.solve(p, r.picture.data, r.picture.bones(0));
    r.picture.face(0, lookX * 0.3, lookY * 0.3, blink < 0 && name !== "dizzy" ? 1 : f.lid + (calm ? 0 : mood.lid), calm ? 0.1 : mood.slant, f.pupil, name === "dizzy" ? 1 : 0, 1 | (1 << PART[f.mouth]));
    r.picture.extra(0, b.x.glue > 0 || b.act === "stuck" ? 0.55 : 0, 0, 0); r.picture.texture.needsUpdate = true; uGhost.value.y = time; uMouth.value += ((WIDE[name] ?? 1) - uMouth.value) * 0.6;
  }

  return {
    root,
    async prepare(_setup, _world, tier) {
      await loadClay(); const { shape, relief } = emptyModel(), picture = new PosePicture(1), uniforms = { uRipple, uGhost, uMouth };
      picture.colors(0, CLAY); picture.colors(0, PINK, true); picture.extra(0, 0, 0, 0);
      const common = { rim: 1.1, iris: "#5a4a8c", uniforms, vertexHead: OIL_HEAD + HEAD, shape: SHAPE, fragmentHead: OIL_HEAD + "uniform vec3 uGhost; varying float vWave;" }, veil = clayFigures(picture.texture, relief, { ...common, transparent: true, fragmentEnd: OIL + VEIL }), behind = clayFigures(picture.texture, relief, { ...common, depthOnly: true, transparent: true });
      wait = { picture, veil, behind, relief, low: tier === "low", ...figure(shape, veil, behind) }; act = ""; early.learn(wait.copies.mesh);
    },
    /** His shape and relief are not needed before his entrance. They go to the card in two steps, and he is drawn once see-through, half and solid. */
    async late() {
      const w = wait; if (!w) return; const { model, relief } = await load(); if (wait !== w) return; early.picture(relief); await new Promise((r) => setTimeout(r, 40)); if (wait !== w) return;
      const skeleton = new Skeleton(model, true), clips = Object.fromEntries(Object.entries(GHOST).map(([k, c]) => [k, skeleton.clip(c)])), { picture, veil, behind } = w;
      wait = undefined; w.copies.dispose(); w.depth.dispose(); w.relief.dispose(); root.clear(); for (const x of [veil, behind]) x.uniforms.uRelief.value = relief;
      rig = { picture, ...figure(w.low ? model.far : model.near, veil, behind), materials: [veil, behind], skeleton, clips, cur: skeleton.neutral(), from: skeleton.neutral(), goal: skeleton.neutral(), tip: skeleton.slot("tip"), mid: skeleton.slot("mid"), head: skeleton.slot("head"), browL: skeleton.slot("browL"), browR: skeleton.slot("browR") };
      act = ""; early.draw(root, [0, 0.5, 1].map((k) => () => { uGhost.value.x = k; }));
    },
    frame(dt, state, events, alpha, time) {
      if (wait) wait.copies.mesh.visible = wait.depth.mesh.visible = false;
      if (!rig) return; const b = state.boss, r = rig; r.copies.clear(); r.depth.clear();
      if (!b) { r.copies.done(); r.depth.done(); act = ""; last = state.time; return; }
      const steps = Math.round((state.time - last) / STEP), back = 1 - alpha; last = state.time; clock += dt; blink -= dt; if (blink < -0.13) blink = 2 + ((time * 7.3) % 1) * 3;
      if (!act) { px = b.pos[0]; py = b.pos[1]; pz = b.pos[2]; dx = dy = dz = 0; yaw = Math.PI - b.heading; r.from.set(r.skeleton.neutral()); r.cur.set(r.from); solid = b.solid; behind = 0; }
      if (steps > 0) { dx = (b.pos[0] - px) / steps; dy = (b.pos[1] - py) / steps; dz = (b.pos[2] - pz) / steps; if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 1.4) dx = dy = dz = 0; px = b.pos[0]; py = b.pos[1]; pz = b.pos[2]; }
      const x = px - dx * back, y = py - dy * back, z = pz - dz * back, won = state.phase === "won", wanted = Math.PI - b.heading;
      // He hovers behind the bars of the left wing, above the boards of the door, where he can be seen.
      const cut = won && b.act === "jailed" && !behind; behind = won && b.act === "jailed" ? 1 : 0; if (cut) yaw = wanted;
      if (b.act === "flying") spun += 12 * dt; else spun = 0; if (b.act !== "flying") yaw += turn(wanted - yaw) * (1 - Math.exp(-14 * dt));
      const next = nameOf(b, won); if (next !== name || b.act !== act) { if (b.act === "carried" && act !== "carried") { from[0] = x; from[1] = 0; from[2] = z; fromYaw = yaw; } if (next !== name) { clock = 0; tick = -1; r.from.set(r.cur); } act = b.act; name = next; if (cut) { sample(r.clips[name], 0, r.from); r.cur.set(r.from); } }
      for (const e of events) if (e.type === "ballBlocked" && e.why === "ghost") {
        // Where the ball met him, in his own space.
        const ball = state.ball.pos, ax = ball[0] - x, az = ball[2] - z, s = Math.sin(yaw), c = Math.cos(yaw), size = Math.max(0.2, b.size); uRipple.value.x = Math.max(-0.7, Math.min(0.7, (ax * c - az * s) / size)); uRipple.value.z = Math.max(-0.7, Math.min(0.7, (ax * s + az * c) / size)); uRipple.value.y = 1.1; uRipple.value.w = 1;
      }
      uRipple.value.w = Math.max(0, uRipple.value.w - dt * 1.1); solid += ((b.solid > 0.5 ? 1 : 0) - solid) * (1 - Math.exp(-18 * dt)); uGhost.value.x = solid < 0.02 ? 0 : solid > 0.98 ? 1 : solid;
      let active: { x: number; y: number; z: number } | null = null; for (const u of state.units) if (u.id === state.active) { gaze.x = u.pos[0]; gaze.y = u.pos[1]; gaze.z = u.pos[2]; active = gaze; }
      const now = Math.floor(clock / HELD + 1e-4); if (now !== tick) { tick = now; draw(b, time, active); }

      const holder = b.act === "carried" ? holderOf(-1) : null, p = r.goal, w = r.skeleton.whole, size = Math.max(0.001, b.size + Math.max(0, 0.72 - b.size) * behind), hang = b.act === "dizzy" || b.act === "jailed" || b.act === "slip" || b.act === "rise" ? 0 : (1 - solid) * (0.32 + Math.sin(time * 1.9) * 0.1);
      if (holder) held(m, holder, state, from, fromYaw, TALL * size, 0.75 * size, size, time);
      else if (b.act === "flying") { place(m, x, y, z, yaw + spun, Math.PI / 2 - 0.3, 0, size * p[w], size * p[w + 1], size * p[w + 2]); centre(m, TALL / 2); }
      else place(m, x - (Math.cos(yaw) * 0.72 + Math.sin(yaw) * 0.38) * behind, y + (p[w + 4] + hang) * size + (1.3 + Math.sin(time * 1.4) * 0.05) * behind, z + (Math.sin(yaw) * 0.72 - Math.cos(yaw) * 0.38) * behind, yaw, 0, 0, size * p[w], size * p[w + 1], size * p[w + 2]);
      r.copies.add(0, m); if (solid < 0.98) r.depth.add(0, m); r.copies.done(); r.depth.done();
    },
    clear() { if (rig) { rig.copies.dispose(); rig.depth.dispose(); for (const x of rig.materials) x.dispose(); rig.picture.texture.dispose(); rig = undefined; } if (wait) { for (const x of [wait.copies, wait.depth, wait.veil, wait.behind, wait.relief, wait.picture.texture]) x.dispose(); wait = undefined; } root.clear(); act = name = ""; },
  };
}
const gaze = { x: 0, y: 0, z: 0 };
