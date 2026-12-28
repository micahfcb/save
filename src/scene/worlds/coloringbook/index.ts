/** The coloring book: white paper and thick black outlines. Colour comes with the play, place by place (field.ts), and with each kick at Mister Blank it floods the book, at last also the hills and the sky. Nothing is downloaded. */
import { BackSide, Group, Mesh, ShaderMaterial, SphereGeometry, Vector4 } from "three";
import type { V3 } from "../../../contract.ts";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { look, SHADE } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createField, FIELD, ink } from "./field.ts";
import { inkMaterial } from "./ink.ts";
import { createMoving } from "./moving.ts";
import { createPage } from "./page.ts";
import { buildLand, buildThings } from "./things.ts";

/** Toward the light: over the left shoulder of whoever comes from the south. */
const KEY: V3 = [-0.48, 0.72, 0.5];
/** So far does the colour of each round reach. The last one goes over everything. */
const REACH = [12.5, 26, 150], LONG = [1.7, 1.8, 2.6];

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", loading = loadHome(tier); loading.catch(() => {});
  try {
    const field = keep(createField()), springs = spec.solids.filter((s) => s.bouncy), thing = keep(inkMaterial({ swing: springs.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) })), plain = keep(inkMaterial()), swing = createSwing(thing); await rest(0.1);
    const page = keep(createPage(low ? 1024 : 2048, tier === "high" ? 8 : low ? 2 : 4)); await rest(0.45);
    const things = new Mesh(keep(buildThings(spec, low)), thing); things.name = "things"; drawSectors(things); await rest(0.6); const land = new Mesh(keep(buildLand(low)), plain); land.name = "land"; drawSectors(land); await rest(0.75);
    const moving = keep(createMoving(!low)); await rest(0.85);
    const sky = new Mesh(keep(new SphereGeometry(125, 32, 16)), keep(new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: { ...look, ...ink }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: `#define SHADE_FRAGMENT
      ${SHADE}
      ${FIELD}
      varying vec3 vW; void main() {
        vec3 d = normalize(vW); float up = max(d.y, 0.), a = atan(d.x, -d.z), f = floodAt(vW) + (inkNoise(vec2(a * 9., d.y * 14.)) - .5) * 12., k = uWet.z > .5 ? 1. : smoothstep(-.4, .4, f);
        vec3 white = mix(vec3(.985, .985, .97), vec3(.93, .95, .985), up), blue = mix(vec3(.50, .84, 1.), vec3(.09, .43, .98), pow(up, .55)) * strokes(vec2(a * 26., d.y * 30.), .22), c = mix(white, blue, k); c = wet(c, f * .16, vW);
        gl_FragColor = vec4(shadeGrade(c), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }))); sky.name = "sky"; sky.frustumCulled = false; sky.renderOrder = -1;
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.4)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky, page.mesh, things, land, ...moving.root, home.root); let first = true, trail = 0, stage = 0;
    return {
      root, bytes: homeModels.bytes + page.bytes + field.bytes, glow: 0.12, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY).normalize(); look.uKeyColor.value.setRGB(1.24, 1.16, 1.0); look.uFillUp.value.setRGB(0.62, 0.68, 0.80); look.uFillDown.value.setRGB(0.46, 0.44, 0.42); look.uFront.value.setRGB(0.30, 0.29, 0.30); look.uRimColor.value.setRGB(0.55, 0.55, 0.6);
        look.uHazeColor.value.setRGB(0.95, 0.97, 1.0); look.uHazeKey.value.setRGB(1, 0.98, 0.94); look.uHaze.value.set(0.0022, 40, 0.18); look.uSkyLow.value.setRGB(0.9, 0.95, 1); look.uSkyHigh.value.setRGB(0.55, 0.74, 1);
        look.uShadeTint.value.setRGB(0.99, 0.99, 1.03); look.uLightTint.value.setRGB(1.01, 1, 0.985); look.uGrade.value.set(1.12, 1.04, 0.10, 1); look.uShadeInk.value.set(0.06, 0.05, 0.10, 0);
      },
      frame(dt, state, events, _alpha, time, eye) {
        const b = state.boss, x = b ? b.x : state.idea?.x;
        // A fight that begins in the middle: what the rounds before have coloured is there already.
        if (first || (b && stage === 0 && b.stage > 1)) { first = false; if (b && b.stage > 1) field.begin(REACH[b.stage - 2]); stage = b?.stage ?? 0; }
        for (const e of events) {
          if (e.type === "boss") {
            const [px, , pz] = e.pos;
            if (e.what === "flood") { const n = Math.min(3, Math.max(1, e.stage)) - 1; field.flood(px, pz, REACH[n], LONG[n], n + 2); }
            else if (e.what === "color") field.stamp(px, pz, 4.2, 0.8); else if (e.what === "dip" || e.what === "mix") field.stamp(px, pz, 3.1, 0.5); else if (e.what === "dye") field.stamp(px, pz, 2.4, 0.3); else if (e.what === "sponge") field.stamp(px, pz, 3, 0.4);
          } else if (e.type === "jailed") field.stamp(spec.jail.pos[0], spec.jail.pos[2] + 3, 5.5, 0.6); else if (e.type === "power") field.stamp(e.pos[0], e.pos[2], 2, 0.3);
        }
        // Whoever drips with paint draws a path of colour behind him.
        const u = x?.paint ? state.units.find((q) => q.id === x.by) : undefined; trail += dt; if (u && trail > 0.07) { trail = 0; field.stamp(u.pos[0], u.pos[2], 1.25, 0.2); }
        field.frame(dt); swing(dt, events); prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); moving.frame(dt, state, events, time, eye);
      },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
