/** The glazed court, spoon skyline and twilight over Jelly Castle. */
import { BackSide, Group, Mesh, ShaderMaterial, SphereGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look, SHADE } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createCourt } from "./court.ts";
import { createWavePads } from "./pads.ts";
import { palace } from "./palace.ts";

const KEY: V3 = [-0.57, 0.67, 0.475];

function twilight() {
  const material = new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    uniforms: { ...look },
    vertexShader: `
      varying vec3 vW;
      void main() {
        vW = position;
        gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vW;
      void main() {
        vec3 ray = normalize(vW);
        float up = max(0., ray.y);
        vec3 col = mix(uSkyLow, uSkyHigh, smoothstep(-.06, .69, ray.y));
        float dusk = exp(-6.8 * abs(up - .10));
        col += vec3(.19, .056, .018) * dusk * (.65 + .35 * ray.x);
        vec2 p = ray.xz / max(.28, 1. - ray.y);
        float ribbons = .56 * sin(6.4 * ray.y + p.x * 4.1 + p.y * 2.1)
          + .38 * sin(28.1 * ray.y + p.x * 3.5 - p.y * 7.6)
          + .12 * sin(p.x * 21.1 - p.y * 17.);
        float cloud = smoothstep(.51, .72, ribbons) * smoothstep(-.01, .045, ray.y) * (1. - smoothstep(.27, .67, ray.y));
        col += cloud * vec3(.15, .105, .11);
        float gleam = pow(max(0., dot(ray, normalize(vec3(-.61, .21, -.76)))), 41.);
        col += gleam * vec3(.19, .081, .029);
        gl_FragColor = vec4(shadeGrade(col), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new Mesh(new SphereGeometry(118, 40, 20), material);
  mesh.name = "Rose and indigo dusk";
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return mesh;
}

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), free: (() => void)[] = [];
  const clean = () => { for (const dispose of free.splice(0).reverse()) dispose(); root.clear(); };
  const fine = tier !== "low", loading = loadHome(tier);
  loading.catch(() => {});
  try {
    const sky = twilight();
    free.push(() => { sky.geometry.dispose(); sky.material.dispose(); });
    await rest(0.12);
    const ground = createCourt(spec, fine);
    free.push(ground.clear);
    await rest(0.43);
    const towers = palace(fine);
    free.push(() => { towers.geometry.dispose(); towers.material.dispose(); });
    await rest(0.65);
    const pads = createWavePads(fine);
    free.push(pads.clear);
    const homeModels = await loading, home = createHome(homeModels, spec, 0.42);
    free.push(() => home.dispose());
    const { pos, turn, w, d, h } = spec.jail;
    const prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.name = "Jelly Castle";
    root.add(sky, towers, ground.root, pads.root, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.15, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY).normalize();
        look.uKeyColor.value.setRGB(1.13, 0.94, 0.75);
        look.uFillUp.value.setRGB(0.38, 0.45, 0.61);
        look.uFillDown.value.setRGB(0.31, 0.27, 0.47);
        look.uFront.value.setRGB(0.37, 0.30, 0.34);
        look.uRimColor.value.setRGB(0.93, 0.68, 0.98);
        look.uHazeColor.value.setRGB(0.50, 0.42, 0.58);
        look.uHazeKey.value.setRGB(0.79, 0.55, 0.57);
        look.uHaze.value.set(0.0095, 30, 0.38);
        look.uSkyLow.value.set("#db8c8e");
        look.uSkyHigh.value.set("#51467e");
        look.uShadeTint.value.setRGB(1.02, 0.99, 1.08);
        look.uLightTint.value.setRGB(1.065, 0.99, 0.97);
        look.uGrade.value.set(1.06, 1.015, 0.32, 1);
        look.uShadeInk.value.set(0.05, 0.042, 0.10, 0);
      },
      frame(dt, state, events, _alpha, time, eye) {
        prison.frame(dt, eye);
        home.hideJail(prison.gone[0]);
        home.frame(dt, state, events, time);
        pads.show(state.boss ? undefined : state.idea?.parts, time);
      },
      setTier() {},
      dispose: clean,
    };
  } catch (error) {
    await loading.catch(() => {});
    clean();
    throw error;
  }
};
