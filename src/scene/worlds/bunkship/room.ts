/** The room around the bed: boards below, dark blue paper above with stickers that shine in the dark, a warm crack of light at the door behind the player, and the ceiling with a painted milky way. One ball around everything. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";
import { NOISE } from "./stuff.ts";

export function createRoom(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(70, 32, 16), m = new ShaderMaterial({ name: "bunkship room", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${NOISE}
    varying vec3 vW;
    void main() {
      // The wall is a drum of 36 m around the bed, seen from a fixed eye, so nothing swims.
      vec3 d = normalize(vW - vec3(0., 7., 0.)); float t = 36. / max(length(d.xz), .05), a = atan(d.x, -d.z), y = 7. + d.y * t, px = fwidth(y) + .01; vec2 p = vec2(a * 36., min(y, 60.)); vec3 c;
      float board = floor(p.x / 2.6), f = fract(p.x / 2.6), low = 1. - smoothstep(4.6 - px, 4.6 + px, y); vec3 wood = vec3(.205, .095, .055) * (.80 + .36 * hash12(vec2(board, 2.))) * (.82 + .3 * cloudy(vec3(p.x * 1.6, p.y * .22, 3.))) * (1. - .55 * (smoothstep(.47, .49, abs(f - .5))));
      vec3 paper = mix(vec3(.052, .060, .205), vec3(.030, .032, .135), smoothstep(5., 26., y)) * (.94 + .12 * smoothstep(-.1, .1, sin(p.x * 1.2))); c = mix(paper, wood, low); c = mix(c, vec3(.32, .16, .085), 1. - smoothstep(.30, .30 + px, abs(y - 4.75)));
      // Stickers: stars, moons and planets, each a little crooked.
      if (y > 5.4) { vec2 q = p / 4.6, i = floor(q); float h = hash12(i + 3.); vec2 s = (fract(q) - .5 - (vec2(fract(h * 31.), fract(h * 87.)) - .5) * .5) * 4.6; float r = h * 50., k = fract(h * 7.7), w = px * 1.3, ink = 0.; s = mat2(cos(r), sin(r), -sin(r), cos(r)) * s; float big = .42 + .5 * fract(h * 19.);
        if (h > .34) { if (k < .55) ink = 1. - smoothstep(-w, w, star5(s, big)); else if (k < .75) ink = (1. - smoothstep(-w, w, length(s) - big)) * smoothstep(-w, w, length(s - vec2(big * .5, big * .2)) - big * .8); else { float e = abs(length(s * vec2(1., 3.2)) - big * 1.5); ink = max(1. - smoothstep(-w, w, length(s) - big * .8), 1. - smoothstep(.08, .08 + w * 2., e)); } }
        vec3 green = mix(vec3(.42, .74, .34), vec3(.70, .74, .40), fract(h * 5.)); c = mix(c, green * (.60 + .10 * sin(uTime * .7 + h * 20.)), ink * smoothstep(48., 22., y)); }
      // The door behind the player is open a crack.
      float door = abs(abs(a) - 3.1416 + .35); c += vec3(.75, .42, .18) * (exp(-door * 26.) * .9 + exp(-door * 5.) * .16) * (1. - smoothstep(18., 24., y)) * step(0., -a);
      // Warm light from the lamps on the sheet reaches the wall.
      c += vec3(.30, .16, .085) * exp(-max(y, 0.) * .10) * .55; gl_FragColor = vec4(shadeGrade(c), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
