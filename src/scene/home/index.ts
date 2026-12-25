/**
 * The parts that worlds share: the jail with a door that slams and the lanterns (`createHome`), and the gilded frame (`createFrame`),
 * which only a world with a frame asks for. Where they stand is written in the WorldSpec. Doors and pull tabs: see moving.ts.
 */
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, Matrix4, Mesh, ShaderMaterial, Vector3 } from "three";
import type { GameEvent, GameState, V3, WorldSpec } from "../../contract.ts";
import { BURN } from "../../sim/lamps.ts";
import { SHADE, look } from "../kit.ts";
import { drawFronts } from "./fronts.ts";
import { merged, put, type Home } from "./models.ts";
import { around, drawArc } from "./ring.ts";

/** Inner half of the frame in metres. The camera stays inside it. */
export const FRAME = 33;
const GOLD = new Color(2.7, 1.45, 0.42), EMBER = new Color(0.16, 0.2, 0.42), LIT = new Color(3.4, 2.1, 0.8);

export type Homely = { root: Group; frame(dt: number, state: GameState, events: GameEvent[], time: number, eye?: Vector3): void; /** How much of the jail is gone, 0 to 1, for a world where the camera may stand in it. */ hideJail(k: number): void; dispose(): void };

/** So many seconds before its end a lantern begins to flicker. */
const FLICKER = 3;
/** `gloss`: how much the clay shines. Less under a strong lamp from the front. */
export function createHome(home: Home, spec: WorldSpec, gloss = 0.42): Homely {
  home.clay.uniforms.uGloss.value = home.lantern.uniforms.uGloss.value = gloss; home.clay.uniforms.uAway.value = 0;
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; };

  // The jail and the two halves of its door.
  const { pos, turn } = spec.jail, at = put(pos[0], pos[1], pos[2], turn), out3 = new Vector3(0, 0, 1).applyAxisAngle(new Vector3(0, 1, 0), Math.PI - turn);
  const jail = new Mesh(keep(merged([{ geometry: home.geometry("jail"), at }])), home.clay), door = new InstancedMesh(home.geometry("leaf"), home.clay, 2); jail.name = "jail"; drawFronts(jail, Math.atan2(out3.x, out3.z)); door.name = "door"; door.frustumCulled = false; root.add(jail, door); made.push(door);
  const doorX = pos[0] + out3.x * 2.35, doorZ = pos[2] + out3.z * 2.35, /** Half the doorway. */ HALF = 1.78, WIDE = 2.0;
  let angle = 0, speed = 0, rattle = 9, away = 0;
  /** Both halves hang on posts beside the doorway and open toward the square. */
  const hang = (a: number, shiver: number) => { for (const s of [-1, 1]) door.setMatrixAt((s + 1) / 2, new Matrix4().makeRotationY(Math.PI - turn + (s > 0 ? Math.PI + a : -a) + shiver).setPosition(doorX + out3.z * s * HALF, 0.02, doorZ - out3.x * s * HALF)); door.instanceMatrix.needsUpdate = true; };
  hang(0, 0);

  // Lanterns: one draw call for the posts and one for the glass.
  const lamps = spec.props.filter((p) => p.kind === "lantern"), posts = new InstancedMesh(home.geometry("lantern"), home.lantern, lamps.length), m = new Matrix4();
  /** A lantern between the camera and the hero vanishes as a whole. Its pool of light stays. */
  const hide = lamps.map(() => 0), post = home.geometry("lantern"), pane = home.geometry("glass"), hidden = (post.getAttribute("aHide") ?? new InstancedBufferAttribute(new Float32Array(8), 1)) as InstancedBufferAttribute;
  const glassMaterial = keep(new ShaderMaterial({ uniforms: { ...look }, vertexShader: `${SHADE}
    attribute float aHide; varying float vHide; varying vec3 vW, vN, vC; void main() { vHide = aHide; mat4 at = modelMatrix * instanceMatrix; vec4 p = at * vec4(position, 1.); vW = p.xyz; vN = normalize(mat3(at) * normal); vC = instanceColor; gl_Position = projectionMatrix * viewMatrix * p; }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying float vHide; varying vec3 vW, vN, vC; void main() { if (vHide > shadeGrain(gl_FragCoord.xy) * .98 + .01) discard; vec3 v = normalize(cameraPosition - vW), n = normalize(vN); float f = max(dot(n, v), 0.); vec3 c = vC * (.45 + .9 * f * f) + skyMirror(reflect(-v, n), .2) * .10 * (1.3 - f); gl_FragColor = vec4(shadeFinish(c, vW), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })), glass = new InstancedMesh(home.geometry("glass"), glassMaterial, lamps.length), color = new Color();
  post.setAttribute("aHide", hidden); pane.setAttribute("aHide", hidden);
  const bright = lamps.map(() => 0), swing = lamps.map(() => 9); glass.name = "glass"; posts.name = "lanterns"; posts.frustumCulled = glass.frustumCulled = false; if (lamps.length) root.add(posts, glass); made.push(posts, glass);
  lamps.forEach((_, i) => glass.setColorAt(i, EMBER));

  const glows = createGlows(lamps.length + 1); root.add(glows.mesh); made.push(glows);
  const dust = createDust(); root.add(dust.mesh); made.push(dust);

  return {
    root,
    hideJail(k) { away = k; home.clay.uniforms.uAway.value = k; jail.visible = door.visible = k < 0.99; },
    frame(dt, state, events, time, eye) {
      // The door swings open softly. It shuts with its whole weight, jumps back a little, and rattles.
      // A letter of the Word who comes out again: the door lets him through. After a right one it slams first (`x.jailed`).
      const b = state.boss, out = b?.parts?.some((l) => l.act === "back" && l.t < 1.25 && (l.t > 0.35 || !b.x.jailed)) ? 1 : 0;
      const goal = Math.max(state.jail.door, out) * WIDE; rattle += dt; if (events.some((e) => e.type === "jailed")) angle = Math.max(angle, 1.2);
      if (goal < angle - 0.01 && goal < WIDE * 0.98) { speed -= 90 * dt; angle += speed * dt; if (angle <= goal) { angle = goal; if (speed < -4) { speed *= -0.24; angle += 0.012; rattle = 0; dust.burst(doorX, 0.15, doorZ, out3, spec.jail.doorW); } else speed = 0; } }
      else { speed = 0; angle += (goal - angle) * (1 - Math.exp(-9 * dt)); }
      // In the poster of a win, letters look through the bars. The padlock would hide one of them, so it hangs before the plate below.
      home.clay.uniforms.uLock.value = state.phase === "won" && state.boss?.parts ? 1.05 : 0;
      hang(angle, Math.exp(-rattle * 9) * Math.sin(rattle * 70) * 0.03);
      // A warm lamp hangs in the jail, and it flickers a little.
      const inside = 0.8 + 0.06 * Math.sin(time * 7.3) * Math.sin(time * 3.1); look.uSpot.value[5].set(pos[0], 3.5, pos[2], inside); look.uSpotLook.value[5].set(2.9, 1.5, 0.5, 4.6); glows.set(lamps.length, pos[0], 3.8, pos[2], 1.5, inside * 0.55 * (1 - away));
      lamps.forEach((p, i) => {
        const s = state.props.find((x) => x.id === p.id), on = s?.on ?? 0, left = s?.left ?? 1; swing[i] += dt;
        for (const e of events) if ((e.type === "propOn" || e.type === "propOff") && e.id === p.id) swing[i] = 0;
        // In its last three seconds the light flickers, deeper and a little faster towards the end, so nobody is surprised by the dark. Never more than three times a second.
        const gone = on > 0 ? Math.max(0, FLICKER - left * BURN) : 0, flutter = 1 - (0.25 + 0.06 * gone) * (1 - Math.cos(gone * (10 + 1.2 * gone))); bright[i] += (on * flutter - bright[i]) * (1 - Math.exp(-(on ? 14 : 7) * dt));
        const lean = Math.exp(-swing[i] * 4) * Math.sin(swing[i] * 17) * 0.16, b = bright[i] * (1 + 0.03 * Math.sin(time * 9 + i * 2)); m.makeRotationZ(lean).multiply(new Matrix4().makeRotationY(i * 1.7)).setPosition(p.pos[0], 0, p.pos[2]); posts.setMatrixAt(i, m); glass.setMatrixAt(i, m);
        glass.setColorAt(i, color.copy(EMBER).lerp(LIT, bright[i])); look.uSpot.value[i].set(p.pos[0], 2.45, p.pos[2], b); look.uSpotLook.value[i].set(GOLD.r, GOLD.g, GOLD.b, p.r); glows.set(i, p.pos[0], 2.42, p.pos[2], 1.35, b * 0.75 * (1 - hide[i]));
        hide[i] = Math.max(0, Math.min(1, hide[i] + (eye && inWay(p.pos, eye, hide[i] > 0.5 ? 1.45 : 1.15) ? dt : -dt) / 0.16)); hidden.setX(i, hide[i]);
      });
      hidden.needsUpdate = posts.instanceMatrix.needsUpdate = glass.instanceMatrix.needsUpdate = true; if (glass.instanceColor) glass.instanceColor.needsUpdate = true; glows.done(); dust.frame(dt);
    },
    dispose() { for (const s of look.uSpot.value) s.w = 0; for (const x of made) x.dispose(); },
  };
}

/** Does a thin upright thing stand between the eye and the hero? `wide`: how far beside the line still counts, at the place of the hero. */
function inWay(at: V3, eye: Vector3, wide: number): boolean {
  const hero = look.uSee.value, x = hero.x - eye.x, z = hero.z - eye.z, far = Math.hypot(x, z), dx = at[0] - eye.x, dz = at[2] - eye.z, along = (dx * x + dz * z) / far;
  return hero.w > 0 && along > 0 && along < far - 0.2 && Math.abs(dx * z - dz * x) / along < wide;
}

/** A gilded picture frame around the whole world: straight pieces on each side, a crest in the middle, and a shell on every corner. */
export function createFrame(home: Home): { root: Group; dispose(): void } {
  const root = new Group(), all: { geometry: BufferGeometry; at: Matrix4 }[] = [];
  /** The frame stands turned, so that the hero sees two sides meet in a corner beside the jail. */
  const TURN = -0.37, long = 8.25, out = FRAME;
  for (let side = 0; side < 4; side++) {
    const turn = new Matrix4().makeRotationY(TURN + side * Math.PI / 2), piece = (name: string, at: Matrix4) => ({ geometry: home.geometry(name), at: turn.clone().multiply(at) });
    for (let i = -4; i <= 4; i++) all.push(piece("framepiece", put(i * long, 0, -out - 2.9, Math.PI)));
    all.push(piece("crest", put(0, 6.5, -out - 2.6, Math.PI, 1.25)), piece("crest", put(-out - 2.0, 6.4, -out - 2.0, Math.PI * 0.75, 1.9)));
  }
  const list = around(all), g = merged(list), frame = new Mesh(g, home.gold); frame.name = "frame"; drawArc(frame, list); root.add(frame);
  return { root, dispose() { g.dispose(); } };
}

/** Painted light around lamps: short strokes of gold in a ring, so that the low tier needs no bloom. One draw call. */
function createGlows(count: number) {
  const g = new InstancedBufferGeometry(), at = new InstancedBufferAttribute(new Float32Array(count * 4), 4), on = new InstancedBufferAttribute(new Float32Array(count), 1);
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("aAt", at); g.setAttribute("aOn", on);
  const m = new ShaderMaterial({ uniforms: { ...look }, transparent: true, depthWrite: false, blending: AdditiveBlending, vertexShader: `${SHADE}
    attribute vec4 aAt; attribute float aOn; varying vec2 vP; varying float vOn; varying vec3 vW, vAt;
    void main() { vP = position.xy; vOn = aOn; vec4 p = viewMatrix * vec4(aAt.xyz, 1.); vW = aAt.xyz; p.z += .5; p.xy += position.xy * aAt.w; vAt = transpose(mat3(viewMatrix)) * p.xyz; gl_Position = projectionMatrix * p; }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec2 vP; varying float vOn; varying vec3 vW, vAt;
    /** The light in the air never lies over the hero: 0 on him, 1 beside him. A halo far behind him keeps its shape. */
    float besideHero() {
      if (uSee.w <= 0.) return 1.;
      vec3 to = uSee.xyz - cameraPosition; float far = length(to), along = dot(vAt, to) / far, off = length(vAt - to / far * along) / max(along / far, .08);
      return max(smoothstep(.75, 1.9, off), smoothstep(far + .8, far + 2.2, along));
    }
    void main() { float d = length(vP); if (d > 1. || vOn < .01) discard; float a = atan(vP.y, vP.x) + uTime * .12, soft = exp(-d * d * 14.) * .55 + exp(-d * 5.5) * .30;
      float ring = floor(d * 6. - uTime * .25), cell = fract(sin(ring * 12.7 + floor((a / 6.2832 + ring * .37) * (5. + ring * 2.)) * 78.2) * 437.5), dab = smoothstep(.45, .9, cell) * smoothstep(0., .3, fract(d * 6. - uTime * .25)) * (1. - smoothstep(.55, .95, fract(d * 6. - uTime * .25)));
      vec3 c = vec3(1.9, 1.02, .30) * (soft + dab * .06 * exp(-d * 1.5)) * (1. - smoothstep(.6, 1., d)) * vOn * besideHero();
      // Without the glow pass this light is added after the tone curve, where it counts for more.
      #ifdef TONE_MAPPING
      c *= vec3(.34, .20, .07);
      #endif
      gl_FragColor = vec4(shadeGrade(c * (1. - hazeAt(vW))), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const mesh = new Mesh(g, m); mesh.name = "glows"; mesh.frustumCulled = false; mesh.renderOrder = 4;
  return { mesh, set(i: number, x: number, y: number, z: number, r: number, power: number) { at.setXYZW(i, x, y, z, r); on.setX(i, power); }, done() { at.needsUpdate = on.needsUpdate = true; }, dispose() { g.dispose(); m.dispose(); } };
}

/** Dust that the slamming door blows out to both sides. The puffs live in the shader: only the time of the burst changes. */
function createDust() {
  const n = 22, g = new InstancedBufferGeometry(), seed = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) seed[i] = (Math.sin(i * 91.7 + 3) * 4375.5) % 1; for (let i = 0; i < n * 4; i++) seed[i] = Math.abs(seed[i]);
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("aSeed", new InstancedBufferAttribute(seed, 4));
  const uniforms = { ...look, uAge: { value: 9 }, uFrom: { value: new Vector3() }, uOut: { value: new Vector3() }, uWide: { value: 4 } };
  const m = new ShaderMaterial({ uniforms, transparent: true, premultipliedAlpha: true, depthWrite: false, vertexShader: `${SHADE}
    attribute vec4 aSeed; uniform float uAge, uWide; uniform vec3 uFrom, uOut; varying vec2 vP; varying float vA, vS; varying vec3 vW;
    void main() { float t = clamp(uAge / (.40 + aSeed.w * .4), 0., 1.), go = 1. - (1. - t) * (1. - t); vP = position.xy; vA = 1. - t; vS = aSeed.w; vec3 across = vec3(uOut.z, 0., -uOut.x);
      vec3 p = uFrom + across * (aSeed.x - .5) * uWide * (1. + go * .5) + uOut * go * (.4 + 1.9 * aSeed.y) + vec3(0., go * (.25 + aSeed.z * .8), 0.); vW = p; vec4 q = viewMatrix * vec4(p, 1.); float turn = aSeed.x * 6. + go * 2.; q.xy += mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * position.xy * (.30 + .34 * go) * (.7 + .6 * aSeed.z); gl_Position = projectionMatrix * q; }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec2 vP; varying float vA, vS; varying vec3 vW;
    void main() { float d = length(vP), curl = d + .16 * sin(atan(vP.y, vP.x) * 5. + vS * 9.); float a = (1. - smoothstep(.72, .86, curl)) * smoothstep(0., .35, vA); if (a < .02) discard; float line = .8 + .2 * sin(curl * 16.);
      vec3 n = normalize(vec3(vP, .6) * mat3(viewMatrix)), c = vec3(.80, .66, .60) * line * (uKeyColor * max(dot(n, uKey) * .6 + .4, 0.) * .6 + uFillUp * .6 + spotLight(vW, n) * .5); gl_FragColor = shadeBlend(vec4(c * a, a), vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const mesh = new Mesh(g, m); mesh.name = "dust"; mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.visible = false;
  return { mesh, burst(x: number, y: number, z: number, out: Vector3, wide: number) { uniforms.uAge.value = 0; uniforms.uFrom.value.set(x, y, z).addScaledVector(out, 0.4); uniforms.uOut.value.copy(out); uniforms.uWide.value = wide; mesh.visible = true; }, frame(dt: number) { uniforms.uAge.value += dt; if (uniforms.uAge.value > 1.1) mesh.visible = false; }, dispose() { g.dispose(); m.dispose(); } };
}
