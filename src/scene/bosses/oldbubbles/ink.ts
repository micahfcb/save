/** All marks are in rest space. Painting in screen space makes the paper
 * crawl across the skin as the fish moves and the camera follows it. */
import { matte } from "../../bricks/pieces.ts";

export const paper = `
  varying vec3 vPaper;
  varying float vJoint;
  float daub(vec2 p) {
    return .54*sin(p.x*6.2+p.y*4.9)+.29*sin(p.x*15.2-p.y*9.9)+.17*sin(p.x*22.3+p.y*25.7);
  }
`;
export const vertex = "varying vec3 vPaper; varying float vJoint; void main() { vPaper=position; vJoint=aPiece.x;";

export const pigments = `
  vec3 q = vPaper;
  vec2 p = vec2(q.x+.65*q.z,q.y+.41*q.z);
  float bloom = daub(p);
  float water = daub(p*vec2(1.45,2.14) + .12*bloom);
  float dry = sin(53.*p.y+16.*p.x+4.*water);
`;
export const outline = `
  // A deep pool of indigo near the edge follows the brush pressure.
  float width = .37 + .083*bloom + .114*water + .029*dry;
  float angle = abs(dot(wN,view));
  float fade = clamp(fwidth(angle), .044, .22);
  float sumi = 1.-smoothstep(width-fade,width+fade,angle);
  vec3 ink = vec3(.009,.014,.046) + vec3(.005,.016,.019)*(1.+water);
  // Transparent patches in the pigment expose a warmer layer underneath.
  float fibre = .5+.5*sin(87.*p.x+173.*p.y+18.*dry);
  float stain = .81+.21*bloom+.14*water+.066*dry+.081*fibre;
  outgoingLight *= stain;
  outgoingLight += vec3(.18,.153,.107)*smoothstep(.2,.73,water+.09*dry)*smoothstep(.08,.51,albedo.r+albedo.g);
  float pool = 1.-smoothstep(.012,.075,abs(water+.19*bloom+.23));
  outgoingLight *= 1.-.24*pool;
  outgoingLight = mix(outgoingLight,ink,sumi*.963);
  float edge = pow`;

export function inkMaterial() {
  const material = matte({ rim:.055, gloss:.085 });
  const compile = material.onBeforeCompile;
  material.onBeforeCompile = function (s, renderer) {
    compile.call(this, s, renderer);
    s.vertexShader = s.vertexShader.replace("void main() {", vertex);
    s.fragmentShader = s.fragmentShader.replace("void main() {", paper + "void main() {")
      .replace("float edge = pow", pigments + outline);
  };
  material.customProgramCacheKey = () => "Old Bubbles painted line";
  return material;
}
