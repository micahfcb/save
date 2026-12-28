/** A room of reflected arcade strips, set in world space so they travel across the rolling steel. */
import { Matrix4, ShaderMaterial } from "three";
import { look, SHADE } from "../../kit.ts";

/** Marks an opaque piece as metal. Lower values are the usual amount of emissive paint. */
export const METAL = 2;

const vertex = (count: number) => /* glsl */ `
attribute vec2 aPiece;
uniform mat4 uBone[${count}];
varying vec3 vP, vW, vN, vC;
varying vec2 vPart;
void main() {
  vP = position; vC = color; vPart = aPiece;
  mat4 b = modelMatrix * uBone[int(aPiece.x + 0.5)];
  mat3 q = mat3(b);
  vN = mat3(cross(q[1],q[2]), cross(q[2],q[0]), cross(q[0],q[1])) * normal;
  vec4 world = b * vec4(position, 1.0);
  vW = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const fragment = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
varying vec3 vP, vW, vN, vC;
varying vec2 vPart;
uniform float uPulse, uSphere;

float strip(vec3 ray, vec3 axis, vec2 span, float blur) {
  vec3 center = normalize(axis), across = normalize(cross(vec3(0.,1.,0.),center)), up = cross(center,across);
  vec2 at = abs(vec2(dot(ray,across), dot(ray,up)));
  vec2 edge = 1. - smoothstep(span, span + vec2(blur), at);
  return edge.x * edge.y * smoothstep(.05,.35,dot(ray,center));
}
vec3 arcade(vec3 r, vec3 p) {
  float turn = atan(r.x, r.z);
  float booth = .09 * sin(turn * 3.5 + p.z * .12) + .045 * cos(turn * 5. + p.x * .09);
  float line = r.y + booth;
  float counter = smoothstep(-.52,-.48,line) * (1. - smoothstep(-.17,-.115,line));
  float over = smoothstep(.28,.50,line);
  vec3 col = mix(vec3(.13,.17,.24), vec3(.52,.59,.70), over);
  col = mix(col, vec3(.038,.048,.079), counter * .87);
  col += skyMirror(r,.55) * .17;
  float cake = strip(r,vec3(-.58,.73,.58),vec2(.73,.112),.048);
  col += vec3(1.47,1.53,1.60) * cake;
  float lid = strip(r,vec3(.25,.61,-.73),vec2(.62,.19),.044);
  col += vec3(.69,.71,.81) * lid;
  float floorStrip = (1. - smoothstep(.019,.065,abs(line + .625))) * (.60+.40*sin(turn * 2. - .8));
  col += vec3(.21,.62,.69) * floorStrip;
  float violet = strip(r,vec3(.85,.13,.38),vec2(.065,.49),.060);
  float side = strip(r,vec3(-.86,.11,-.40),vec2(.068,.49),.065);
  col += vec3(1.02,.12,.41) * violet + vec3(.070,.73,.96) * side;
  float lamp = strip(r,vec3(-.50,-.09,.78),vec2(.43,.040),.030);
  col += vec3(1.07,.71,.25) * lamp;
  return col;
}

void main() {
  vec3 n = normalize(vN), view = normalize(cameraPosition - vW);
  float edge = 1. - max(dot(n,view),0.);
  float point = pow(max(dot(n,normalize(uKey + view)),0.),104.);
  vec3 reflected = reflect(-view,n);
  vec3 lit = shadeLight(vW,n);
  vec3 col;
  if (vPart.y > 1.5) {
    vec3 c = arcade(reflected,vW);
    float score = pow(edge,3.) * (.7+.3*sin(uTime * 7.));
    col = c * mix(vec3(.80),vC,.27) + lit * .07 + uKeyColor * (point * 1.05) + uRimColor * score * .25;
    if (vPart.x < .5 && uSphere > .5) {
      vec3 local = normalize(vP - vec3(0.,.68,0.));
      // Enamel score marks run beneath the side caps. Gaps between
      // chevrons show speed and direction even on a small phone.
      float x = abs(local.x), tick = atan(local.y,local.z) * 10. + abs(x - .77) * 13.;
      float rail = 1. - smoothstep(.143,.16,abs(x - .77));
      vec3 paint = mix(vec3(.033,.022,.081), vec3(.96,.038,.17), smoothstep(.05,.24,cos(tick)));
      paint = mix(paint,vec3(1.15,.58,.04),smoothstep(.086,.11,abs(x - .77)));
      col = mix(col, paint * (.58 + .56 * lit) + .12 * col, rail);
    }
    col += vec3(.37,.77,1.08) * uPulse * (.23 + .84 * edge);
  } else {
    float gloss = pow(max(dot(n,normalize(view + vec3(.2,.44,.52))),0.),36.);
    col = vC * (lit * .83 + vec3(.19)) + vC * vPart.y * 2.0 + uRimColor * (gloss * .16 + pow(edge,3.) * .08);
  }
  gl_FragColor = vec4(shadeFinish(col,vW),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function chromeMaterial(bones: Matrix4[], sphere = false): ShaderMaterial {
  return new ShaderMaterial({
    name: "arcade chrome", vertexColors: true, vertexShader: vertex(bones.length), fragmentShader: fragment,
    uniforms: { ...look, uBone: { value: bones }, uPulse: { value: 0 }, uSphere: { value: Number(sphere) } },
  });
}
