/** Shared by the onyx shell, the paperweights and their illustrated cards.
 * A reflected pair of tall windows, a bright lower caustic and the displaced
 * second image on the back of the lens. No framebuffer copy or extra pass. */
export const OPTICS = /* glsl */ `
vec2 lensXY(vec3 n, vec3 v) {
  vec3 x = normalize(cross(vec3(.0001, 1., 0.), v));
  return vec2(dot(n, x), dot(n, cross(v, x)));
}
float glint(vec2 q) {
  q = abs(q);
  return 1. - smoothstep(.05,.12,q.x+q.y*.6+q.x*q.y*68.);
}
vec3 lensLight(vec3 n, vec3 v, vec2 q, float edge) {
  vec3 r = reflect(-v,n);
  float t = q.x*.77 + q.y*.64;
  float pane = abs(length(q) - .756) + .05*t;
  float glare = (1.-smoothstep(.044,.083,pane)) * (1.-smoothstep(.26,.43,abs(t)))
              * smoothstep(.1,.3,q.y) * smoothstep(.008,.04,abs(t-.14));
  float d = length((q-vec2(-.41,.43))*vec2(1.,1.42));
  float bead = 1.-smoothstep(.052,.104,d);
  float side = (1.-smoothstep(.02,.07,abs(q.x+.25*q.y-.871))) * (1.-smoothstep(.08,.32,abs(q.y-.18)));
  float rim = smoothstep(.42,.76,edge);
  float opposite = smoothstep(.35,.82,q.x*.44-q.y);
  float line = edge - .38 - .14*q.x;
  vec3 split = vec3(line-.065,line,line+.07);
  vec3 arc = vec3(.98,.69,1.34) / (1.+split*split*236.) * opposite;
  float sky = smoothstep(.06,.62,r.y);
  vec3 glass = vec3(.033,.20,.58)*sky*sky*(.48+.52*max(0.,q.y));
  glass += vec3(.055,.36,.72)*(1.-smoothstep(.02,.23,abs(r.y-.08)))*smoothstep(.06,.5,edge);
  glass += mix(vec3(.21,.045,.54),vec3(.14,.98,1.5),sky)*rim;
  return glass + arc + vec3(.65,1.35,1.85)*side + vec3(1.48,1.87,2.0)*(glare+bead+glint(q-vec2(-.30,.69)));
}
`;

/** A smaller polished lens on the floor of the hero's whirlpool.
 * The card uses the same cut as the power in the game. */
export const POWER_LENS = /* glsl */ `
vec3 powerLens(vec2 p) {
  float r = length(p);
  float curve = sqrt(max(0.,1.-dot(p,p)));
  vec3 glass = vec3(.009,.002,.036) + vec3(.025,.024,.14)*(1.-curve);
  float upper = 1.-smoothstep(.0,.058,abs(length(p+vec2(-.09,.05))-.82));
  glass += vec3(.55,.85,1.45)*upper*smoothstep(.30,.76,p.y-.47*p.x);
  glass += vec3(1.42,1.36,1.3)*(1.-smoothstep(.045,.125,length(p-vec2(-.43,.40))));
  glass += vec3(.21,.055,.56)*(1.-smoothstep(.0,.23,abs(r-.71)))*smoothstep(.35,.74,-p.y);
  return glass;
}
`;
