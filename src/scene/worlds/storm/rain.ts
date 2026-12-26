/** Rain: thin streaks that fall around the camera, and catch the light of the town. */
import { AdditiveBlending, BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial } from "three";
import { SHADE, look } from "../../kit.ts";
import { CITY } from "./light.ts";

export function createRain(many: number): { mesh: Mesh; dispose(): void } {
  const g = new InstancedBufferGeometry(), seed = new Float32Array(many * 4); for (let i = 0; i < seed.length; i++) seed[i] = Math.abs(Math.sin(i * 91.73 + 2) * 43758.5) % 1;
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("aSeed", new InstancedBufferAttribute(seed, 4));
  const m = new ShaderMaterial({ name: "rain", uniforms: { ...look }, transparent: true, depthWrite: false, blending: AdditiveBlending, side: 2, vertexShader: `${SHADE}\nattribute vec4 aSeed; varying float vV, vU; varying vec3 vW;
    void main() { vec3 box = vec3(34., 15., 34.), p = aSeed.xyz * box; p.y -= uTime * (13. + 5. * aSeed.w); p.x -= uTime * 1.2; vec3 mid = vec3(cameraPosition.x, 7.5, cameraPosition.z); p = mod(p - mid + box * .5, box) - box * .5 + mid; vec3 way = normalize(vec3(.075, 1., 0.)), side = normalize(cross(way, cameraPosition - p)); float d = distance(p, cameraPosition);
      p += way * position.y * (.55 + .5 * aSeed.w) + side * position.x * (.006 + d * .0006); vU = position.x; vV = position.y * step(3., d) * step(0., p.y); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\n${CITY}\nvarying float vV, vU; varying vec3 vW;
    void main() { vec3 c = (cityGlow(vW - cameraPosition) + vec3(.25, .3, .4)) * (1. - abs(vU)) * vV * (1. - vV) * .62; gl_FragColor = vec4(shadeGrade(c), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "rain"; mesh.frustumCulled = false; mesh.renderOrder = 7; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
