import { CircleGeometry, Mesh, ShaderMaterial } from "three";

const fragment = `
  varying vec2 vPage;
  float grid(vec2 p, float width) {
    vec2 cell = abs(fract(p - .5) - .5);
    vec2 edge = 1. - smoothstep(vec2(width), vec2(width) + max(fwidth(p), vec2(.002)), cell);
    return max(edge.x, edge.y);
  }
  void main() {
    vec2 p = vPage;
    float r = length(p);
    float sheet = 1. - smoothstep(21.6, 22.3, r);
    float fine = grid(p * .55, .011) * (1. - smoothstep(.03, .22, max(fwidth(p.x), fwidth(p.y))));
    float coarse = grid(p * .1375, .007);
    float rim = 1. - smoothstep(.045, .14, abs(r - 21.76));
    float rail = (1. - smoothstep(.025, .12, abs(r - 22.55))) * (.5 + .5 * step(.31, fract(atan(p.y, p.x) * 20.)));
    float drift = .56 + .44 * sin(p.x * .29 + p.y * .47) * sin(p.y * .24 - p.x * .26);
    float light = exp(-dot(p * vec2(.91, 1.1), p * vec2(.91, 1.1)) * .0042);
    float grain = fract(sin(dot(p, vec2(33.71, 87.13))) * 44158.5453);
    vec3 col = vec3(.006, .009, .018) + drift * vec3(.006, .004, .010);
    col += sheet * (vec3(.011, .014, .03) + light * vec3(.012, .017, .036));
    col += vec3(.019, .032, .085) * (fine * .35 + coarse * .58) * sheet;
    col += vec3(.025, .17, .235) * rim * .72 + vec3(.14, .036, .20) * rail * .56;
    col += (grain - .5) * .002;
    gl_FragColor = vec4(col, 1.);
    #include <colorspace_fragment>
  }
`;

export function createFloor() {
  const geometry = new CircleGeometry(82, 90).rotateX(-Math.PI / 2);
  const material = new ShaderMaterial({ fragmentShader: fragment, vertexShader: "varying vec2 vPage; void main() { vPage = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }" });
  const mesh = new Mesh(geometry, material);
  mesh.name = "penland drafting glass";
  return { mesh, dispose() { geometry.dispose(); material.dispose(); } };
}
