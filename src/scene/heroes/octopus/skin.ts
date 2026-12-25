/** The glass of the boss, with what only the hero has: a cape that flows, a crack, and the dark mask with violet clay when he plays for the bad guys. */
import type { IUniform, ShaderMaterial } from "three";
import { glass, type GlassUniforms } from "../../bosses/octopus/glass.ts";

export type HeroUniforms = GlassUniforms & Record</** How hard the cape beats. */ "uFlow" | /** 0 to 1: how far down the violet has run. */ "uBad" | "uCrack", IUniform>;

/** A change in glass.ts that breaks this must be noticed at once. */
function swap(text: string, from: string, to: string): string { if (!text.includes(from)) throw new Error(`octopus/skin.ts: glass.ts has no "${from}" any more`); return text.replace(from, to); }

export function skin(arms: boolean, own: HeroUniforms, more: Record<string, IUniform> = {}): ShaderMaterial {
  const m = glass(arms, own, more); m.name = arms ? "octopus hero arms" : "octopus hero"; Object.assign(m.uniforms, own);
  if (!arms) {
    m.vertexShader = swap(m.vertexShader, "void main() {", `uniform float uFlow;
vec3 flow(vec3 p) { if (aPart.x > 5.5 && aPart.x < 6.5) { float down = max(0., .42 - p.y); p.z += down * uFlow * .16 * sin(uTime * 9. - down * 3.2 + p.x * 1.3); } return p; }
void main() {`);
    m.vertexShader = swap(m.vertexShader, "b * vec4(position, 1.)", "b * vec4(flow(position), 1.)");
  }
  m.fragmentShader = swap(m.fragmentShader, "void main() {", `uniform float uBad, uCrack;
/** A crooked line from the top of the head down past the eye, and the same on the back, where the player sees him. */
float crack(vec3 p) { float y = p.y, x = p.x - .55 + .16 * sin(y * 7.) + .09 * sin(y * 17. + 1.); return (1. - smoothstep(.055, .09, abs(x))) * step(.2, y); }
void main() {`);
  m.fragmentShader = swap(m.fragmentShader, "else if (kind == 5) { lead = 1.; }", `else if (kind == 5) { lead = 1.; }
  else if (kind >= 12) {
    soft_ = .5; shine = .10; if (kind == 13) { float side = min(vUv.x, 1. - vUv.x) * 2.6, hem = min(side, 1. - vUv.y), w = fwidth(hem) + .002; base = mix(base * (.80 + .28 * cos(vUv.x * 18.85)), vec3(1., .88, .62), (1. - smoothstep(.075, .075 + w, hem))); inside = .12; }
  }`);
  m.fragmentShader = swap(m.fragmentShader, "gl_FragColor = vec4(shadeFinish(col, vW), 1.);", `if (kind == 0) col = mix(col, vec3(1.6, 1.7, 2.), crack(vL) * uCrack);
  if (uBad > 0.) { float grey = dot(col, vec3(.3, .55, .15)); vec3 bad = vec3(.42, .30, .66) * (.12 + grey * 1.15); float band = kind == 1 ? 0. : (1. - smoothstep(0., .06, abs(vL.y - 1.42) - mix(.30, .74, smoothstep(.2, .7, vL.z)))) * float(kind == 0 || kind == 5); if (kind == 5 || (kind == 0 && vC.r < .9)) band = 1.; bad = mix(bad, vec3(.045, .03, .10), band); col = mix(col, bad, kind == 1 ? uBad * .25 : band > .5 ? min(1., uBad * 5.) : uBad * .92); }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);`);
  return m;
}
