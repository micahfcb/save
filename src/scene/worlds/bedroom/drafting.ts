/** A cyanotype engineering drawing. Mark every fifth line, then let small
 * divisions disappear before the paper moves by a pixel per line. */
export const DRAFT = /* glsl */ `
float ruleLine(float x) {
  float fw=max(.001,fwidth(x));
  return (1.-smoothstep(.008,.027+fw*.65,abs(fract(x+.5)-.5)))*(1.-smoothstep(.19,.55,fw));
}
float crossPaper(vec2 p) { return max(ruleLine(p.x),ruleLine(p.y)); }
vec3 blueprint(vec3 base,vec2 p,float facing) {
  float level=dot(base,vec3(.26,.60,.14));
  vec3 ink=mix(vec3(.008,.025,.135),vec3(.04,.24,.55),min(1.,.08+level*1.26));
  float construction=max(.25*crossPaper(p),.046*crossPaper(p*5.));
  float edge=1.-smoothstep(.07,.28,facing);
  return mix(ink,vec3(.66,.94,1.07),max(construction,edge));
}
`;
