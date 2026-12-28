/** Four plates on warm stock. A hard indigo shadow, one strip of cream on
 * the metal, and diagonal ink hatching that fades before it can shimmer. */
export const PRINT = /* glsl */ `
vec3 rally(vec3 c, vec3 base, vec3 n, vec3 v, vec3 point, float shine) {
  float f = max(0.,dot(n,v)), side = dot(n,vec3(-.52,.77,.35));
  float stroke = dot(point,vec3(5.,-8.,3.));
  float w = max(.012,fwidth(stroke));
  float hatch = (1.-smoothstep(.10,.10+w,abs(fract(stroke)-.5))) * (1.-smoothstep(.16,.53,w));
  float key = smoothstep(-.09,.03,side);
  vec3 block = base * mix(vec3(.41,.33,.52),vec3(1.28,1.05,.81),key);
  vec3 ink = vec3(.024,.012,.067);
  vec3 paper = mix(c,block,.47);
  paper = mix(paper,ink,.49*hatch*(1.-key));
  float strip = abs(dot(reflect(-v,n),vec3(.18,.95,.18))-.51);
  paper += shine * vec3(.76,.64,.33) * (1.-smoothstep(.075,.135,strip));
  return mix(ink,paper,smoothstep(.12,.235,f));
}
`;
