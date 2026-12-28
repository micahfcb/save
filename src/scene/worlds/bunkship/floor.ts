/**
 * The sheet of the lower bunk: quilted squares of dark cotton with stars and planets in print, a line of thread around each. In it lie, all drawn here: the round rug of the waves, the pools of light below the lamps, and the cables from each lamp to its lever.
 * `uRug`: x, z, how much of it is there, how much floats. `uLamp`: x, z of the pool, how bright, 1 while he stands in it. `uPull`: x, z of the lever, how much of the cable is there. Around the sheet stand planks.
 */
import { CircleGeometry, Color, Mesh, ShaderMaterial, Vector4 } from "three";
import { LAMPS, LEVERS, RUG } from "../../../sim/bosses/zorp-places.ts";
import { SHADE, look } from "../../kit.ts";
import { NOISE } from "./stuff.ts";

/** Colors of the three lamps, their cables and their levers. */
export const HUES = ["#ffd66b", "#4fd8c6", "#f08ad8"] as const;
export type Floor = { mesh: Mesh; rugs: Vector4[]; lamps: Vector4[]; pulls: Vector4[]; dispose(): void };
export function createFloor(): Floor {
  const rugs = [0, 1].map(() => new Vector4()), lamps = LAMPS.map(([x, , z]) => new Vector4(x, z, 0, 0)), pulls = LEVERS.map(([x, , z]) => new Vector4(x, z, 0, 0)), g = new CircleGeometry(27, 72).rotateX(-Math.PI / 2);
  const m = new ShaderMaterial({ name: "bunkship floor", uniforms: { ...look, uRug: { value: rugs }, uLamp: { value: lamps }, uPull: { value: pulls }, uHue: { value: HUES.map((c) => new Color(c)) } }, vertexShader: "varying vec3 vW; void main() { vec4 q = modelMatrix * vec4(position, 1.); vW = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${NOISE}
    uniform vec4 uRug[2], uLamp[3], uPull[3]; uniform vec3 uHue[3]; varying vec3 vW;
    float line(float d, float w, float a) { return 1. - smoothstep(w - a, w + a, d); }
    void main() {
      vec2 p = vW.xz; float far = length(p), a = length(fwidth(p)) + .004, close = 1. - smoothstep(.02, .10, a); vec3 n = vec3(0., 1., 0.), col;
      // Quilt: squares that stand on a corner, 3.4 m, puffed up between the seams.
      vec2 q = mat2(.7071, .7071, -.7071, .7071) * p / 3.4, cell = floor(q), f = fract(q) - .5; float h = hash12(cell + 7.), seam = .5 - max(abs(f.x), abs(f.y)), puff = smoothstep(0., .34, seam); vec2 slope = f * (1. - puff) * 1.5; slope = mat2(.7071, -.7071, .7071, .7071) * slope; float wrinkle = cloudy(vec3(p * 1.3, 2.)) - .5; n = normalize(vec3(slope.x + wrinkle * .20, 1., slope.y + wrinkle * .14));
      vec3 c = h < .30 ? vec3(.085, .120, .335) : h < .58 ? vec3(.110, .165, .420) : h < .80 ? vec3(.150, .130, .390) : vec3(.090, .205, .390); c *= .94 + .12 * (sin(p.x * 60.) * sin(p.y * 60.)) * close;
      // Print: every square has one picture, with small dots around it.
      float kind = fract(h * 13.7), tilt = h * 40.; vec2 s = mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt)) * f * 3.4; float w = a, ink = 0.; vec3 inkCol = vec3(.80, .72, .52);
      if (kind < .36) ink = line(star5(s, .62), 0., w); else if (kind < .60) { float ball = line(length(s), .40, w), e = length(s * vec2(1., 3.1)), ring = line(abs(e - .72), .075, w * 2.); ink = max(ball * (.65 + .35 * step(.0, sin(s.y * 16.))), ring * step(0., s.y + ball * 9. - 9. * ball * step(0., -s.y))); inkCol = vec3(.42, .60, .66); } else if (kind < .78) { ink = line(length(s), .50, w) * (1. - line(length(s - vec2(.24, .12)), .42, w)); inkCol = vec3(.84, .70, .40); } else { vec2 g = fract(s * 1.25) - .5; ink = line(length(g), .055, w) * step(max(abs(s.x), abs(s.y)), 1.2); }
      c = mix(c, inkCol, ink * .55);
      // Seams with cream thread.
      float along = abs(f.x) > abs(f.y) ? q.y : q.x, dash = smoothstep(.30, .36, abs(fract(along * 11.) - .5)); c = mix(c, vec3(.72, .64, .48), line(abs(seam - .045), .011, a / 3.4) * dash * close * .8); float open = .62 + .38 * smoothstep(0., .07, seam);
      // The edge of the mattress: a pale border, then the planks of the deck.
      float deck = smoothstep(21.35 - a, 21.35 + a, far); if (deck > 0.) { float turn = atan(p.x, p.y) * 26., id = floor(turn), gap = abs(fract(turn) - .5) * 2.; float ring = abs(fract(far * 1.1 + cloudy(vec3(far * .4, turn * 1.3, 4.)) * 3.) - .5) * 2.; vec3 wood = vec3(.52, .27, .115) * (.74 + .30 * ring) * (.85 + .3 * hash12(vec2(id, 3.))) * (1. - .6 * smoothstep(.955, .985, gap)); c = mix(c, wood, deck); open = mix(open, 1., deck); n = normalize(mix(n, vec3(0., 1., 0.), deck)); }
      c = mix(c, vec3(.78, .70, .56) * (.82 + .18 * smoothstep(.2, .3, abs(fract(atan(p.x, p.y) * 40.) - .5))), line(abs(far - 21.0), .36, a)); open *= mix(1., .62, line(abs(far - 21.45), .16, .12));
      // Rugs: braided rings of wool, with a star in the middle.
      float lift = 0.; for (int i = 0; i < 2; i++) { if (uRug[i].z <= 0.) continue; vec2 d = p - uRug[i].xy; float r = length(d), R = ${RUG.toFixed(2)} * uRug[i].z, on = line(r, R, a); if (on <= 0.) { open *= 1. - .35 * (1. - smoothstep(R, R + .55, r)); continue; }
        float g = uRug[i].w, k = r / R * 7., no = floor(k), braid = .5 + .5 * sin(atan(d.y, d.x) * (6. + no * 6.) + fract(k) * 3.14); vec3 wool = no < 1. ? vec3(.92, .74, .34) : no < 2. ? vec3(.10, .15, .40) : no < 3. ? vec3(.86, .80, .68) : no < 4. ? vec3(.20, .56, .56) : no < 5. ? vec3(.88, .56, .30) : no < 6. ? vec3(.86, .80, .68) : vec3(.13, .18, .46); wool *= (.66 + .42 * mix(.6, braid, close)) * (.72 + .28 * smoothstep(0., .16, min(fract(k), 1. - fract(k)))); float wave = .5 + .5 * sin(r * 3. - uTime * 7.); wool += vec3(.25, .55, .62) * g * (.35 + .65 * wave * wave);
        c = mix(c, wool, on); open = mix(open, 1., on); n = normalize(mix(n, vec3(0., 1., 0.), on)); lift += on * g; }
      vec3 glow = vec3(0.);
      for (int i = 0; i < 3; i++) {
        // The cable: it lies in soft bows, and light runs along it to the lever while he stands below the lamp.
        vec4 L = uLamp[i], P = uPull[i]; if (P.z > 0. && p.y > L.y && p.y < P.y) { float k = (p.y - L.y) / (P.y - L.y), x = mix(L.x, P.x, k) + .42 * sin(k * 9.42) * sin(k * 3.1416), d = abs(p.x - x) / 1.1, on = line(d, .115, a) * smoothstep(1.9, 2.1, length(p - L.xy)) * P.z; open *= 1. - .45 * (1. - smoothstep(.1, .3, d)) * P.z * smoothstep(1.9, 2.1, length(p - L.xy)); c = mix(c, uHue[i] * (.55 + .45 * smoothstep(.13, .0, d)), on); float run = smoothstep(.55, 1., sin(k * 14. - uTime * 6.) * .5 + .5); glow += uHue[i] * on * (.16 + .85 * run * L.w); }
        if (L.z > 0.) { vec2 d = p - L.xy; float r = length(d), ring = line(abs(r - 2.0), .10, a), ray = smoothstep(.2, .8, sin(atan(d.y, d.x) * 14. + uTime * .5) * .5 + .5) * line(abs(r - 2.42), .12, a); glow += uHue[i] * L.z * ((1. - smoothstep(0., 2.0, r)) * (.10 + .16 * L.w) + ring * (.50 + .3 * L.w) + ray * (.28 + .4 * L.w)); }
      }
      col = c * shadeLight(vW, n) * open * 1.12 + glow; gl_FragColor = vec4(shadeFinish(col, vW), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const mesh = new Mesh(g, m); mesh.name = "floor"; return { mesh, rugs, lamps, pulls, dispose() { g.dispose(); m.dispose(); } };
}
