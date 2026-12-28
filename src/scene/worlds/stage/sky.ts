/** An airbrushed concert backdrop with a banded sunset and soft, steady spotlights. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";

export function createSky(): { mesh: Mesh; joy: { value: number }; dispose(): void } {
  const joy = { value: 0 };
  const g = new SphereGeometry(120, 24, 12);
  const m = new ShaderMaterial({
    name: "stage sunset", side: BackSide, depthWrite: false, uniforms: { ...look, uJoy: joy },
    vertexShader: `
      varying vec3 vP;
      void main() {
        vP = position;
        vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `#define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      uniform float uJoy;
      void main() {
        vec3 d = normalize(vP);
        float azimuth = atan(d.x, -d.z), h = d.y / max(length(d.xz), .05);
        vec3 night = vec3(.025, .018, .088), plum = vec3(.22, .044, .185), rose = vec3(.43, .108, .197);
        vec3 col = mix(rose, plum, smoothstep(.04, .39, h));
        col = mix(col, night, smoothstep(.19, .77, h));
        col *= .77 + .23 * smoothstep(-.45, .9, -d.z);
        col += vec3(.11, .038, .10) * exp(-abs(h - .14) * 4.) * (1. - abs(d.x));

        // A single printed sun faces the crowd at the back of the stage.
        vec2 sun = vec2(azimuth - .105, h - .165);
        float edge = length(sun), aa = max(fwidth(edge), .0015);
        float disk = 1. - smoothstep(.192 - aa, .192 + aa, edge);
        float bands = .83 + .17 * smoothstep(.16, .33, fract((sun.y + .3) * 23.));
        vec3 ink = mix(vec3(.69, .15, .24), vec3(.94, .48, .26), smoothstep(-.17, .18, sun.y));
        ink *= mix(bands, 1., smoothstep(-.09, .04, sun.y));
        col = mix(col, ink, disk * .75);
        col += vec3(.14, .044, .11) * exp(-3.8 * edge) * (1. - disk * .65);

        // Broad colored airbrush passes are kept away from the speaker lane.
        vec2 pool = vec2(abs(d.x) - .73, h - .28);
        float side = exp(-dot(pool * vec2(3.3, 2.4), pool * vec2(3.3, 2.4)));
        col += mix(vec3(.040, .045, .19), vec3(.012, .11, .19), smoothstep(-.15, .15, d.x)) * side;
        float beam = exp(-pow((abs(d.x) - .83 + .32 * h) * 12., 2.)) * smoothstep(.02, .22, h) * (1. - smoothstep(.52, .98, h));
        col += vec3(.04, .11, .16) * beam * (.53 + .22 * uJoy);
        col = mix(vec3(.029, .021, .055), col, smoothstep(-.25, .05, h));
        gl_FragColor = vec4(shadeGrade(col), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(g, m);
  mesh.name = "sky";
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return { mesh, joy, dispose() { g.dispose(); m.dispose(); } };
}
