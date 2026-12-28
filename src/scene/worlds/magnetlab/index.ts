/** A demonstration bench with iron sand, copper rings, and a wall of frosted laboratory windows. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { bench } from "./bench.ts";

const sand = /* glsl */ `
  float a = atan(p.y, p.x);
  float fine = noise2d(p * 20.);
  float broad = noise2d(p * .71);
  float cut = 22.22 + (noise2d(vec2(a * 15., 1.)) - .5) * .13;
  float metal = 1. - smoothstep(cut - .12, cut + .08, r);
  vec3 c = vec3(.043, .052, .066) * (.65 + .46 * fine + .22 * broad);
  float damp = 1. - smoothstep(0., 24., r);
  c += vec3(.018, .022, .031) * damp;

  // Opposite pole centres give a family of lines that bends around their gap.
  vec2 left = p - vec2(-11.7, -.18);
  vec2 right = p - vec2(11.7, .18);
  float angle = atan(left.y, left.x) - atan(right.y, right.x);
  float field = abs(fract(angle * 3.501) - .5);
  float aa = clamp(fwidth(angle) * 2.0, .013, .15);
  float line = 1. - smoothstep(.034, .042 + aa, field);
  float away = min(length(left), length(right));
  float soften = smoothstep(.52, 2.4, away) * (1. - smoothstep(18., 21.1, r));
  float drift = .55 + .45 * smoothstep(.24, .8, noise2d(vec2(p.x * 1.82, p.y * 1.19)));
  float middle = mix(.40, 1., smoothstep(3., 12.5, abs(p.x)));
  c += vec3(.09, .19, .26) * line * soften * middle * drift;
  vec2 filings = p * 29.;
  float fleck = step(.844, hash2d(floor(filings))) * (1. - smoothstep(.06, .31, length((fract(filings) - .5) * vec2(2.3, .67))));
  c += vec3(.21, .23, .22) * fleck * (1. - smoothstep(.28, .85, length(fwidth(filings)))) * (.12 + .42 * line);

  float woodGrain = noise2d(p * vec2(.46, 13.7)) * .66 + noise2d(p * vec2(.19, 4.2)) * .34;
  float timberEdge = smoothstep(.468, .492, abs(fract((p.y + .26 * noise2d(p * .42)) * .23) - .5));
  vec3 timber = vec3(.172, .078, .037) * (.69 + .49 * woodGrain - .40 * timberEdge);
  c = mix(timber, c, metal);
  float rail = min(abs(r - 22.09), abs(r - 22.44));
  float lip = 1. - smoothstep(.052, .077 + .65 * fwidth(r), rail);
  float aged = .66 + .37 * noise2d(p * 6.);
  c = mix(c, vec3(.57, .272, .111) * aged, lip);
  float head = length(vec2((fract(a * 5.093) - .5) * 4.34, (r - 22.26) * 1.38));
  float brass = 1. - smoothstep(.056, .085 + fwidth(r), head);
  c = mix(c, vec3(.65, .41, .201) * aged, brass);
`;

const laboratory = /* glsl */ `
  float panel = uv.x * 2.8 + .5;
  float side = fract(panel);
  float bay = floor(panel);
  float h = uv.y;
  vec3 c = mix(vec3(.075, .091, .111), vec3(.015, .030, .048), smoothstep(.01, .63, h));
  float jamb = smoothstep(.45, .48, abs(side - .5));
  float beam = (1. - smoothstep(.010, .023, abs(h - .088))) + (1. - smoothstep(.011, .026, abs(h - .37)));
  c = mix(c, vec3(.098, .064, .047), clamp(jamb * .7 + beam * .79, 0., 1.));
  vec2 glass = vec2((side - .5) * 1.16, (h - .20) * 2.7);
  float top = length(vec2(glass.x * .89, (h - .26) * 2.7));
  float arch = (1. - smoothstep(.39, .42, top)) * smoothstep(.074, .090, h);
  float base = (1. - smoothstep(.399, .428, abs(glass.x))) * smoothstep(.074, .092, h) * (1. - smoothstep(.252, .263, h));
  float pane = max(arch * smoothstep(.246, .265, h), base);
  float leading = max(1. - smoothstep(.012, .027, abs(fract(side * 3.) - .5)), 1. - smoothstep(.004, .010, abs(h - .224)));
  float bloom = .7 + .3 * noise2d(vec2(side * 2., h * 7. + bay * 2.));
  vec3 glassColor = mix(vec3(.120, .253, .360), vec3(.353, .532, .616), smoothstep(.06, .43, h));
  c = mix(c, glassColor * bloom, pane * .84 * (1. - leading * .82));
  float warm = (1. - smoothstep(.075, .14, abs(side - .5))) * (1. - smoothstep(.005, .020, abs(h - .053)));
  c += vec3(.37, .16, .055) * warm * (.45 + .55 * hash2d(vec2(bay, .95)));
  c *= .93 + .13 * noise2d(uv * vec2(80., 40.));
`;

export const createWorld = arena({
  name: "Magnet Lab",
  landscape: () => panorama("Magnet Lab", sand, laboratory),
  furniture: bench,
  glow: .17,
  light() {
    look.uKey.value.set(-.44, .79, .44).normalize();
    look.uKeyColor.value.setRGB(1.29, 1.15, .94);
    look.uFillUp.value.setRGB(.33, .44, .58);
    look.uFillDown.value.setRGB(.225, .172, .143);
    look.uFront.value.setRGB(.37, .35, .36);
    look.uRimColor.value.setRGB(.82, 1.08, 1.34);
    look.uHazeColor.value.setRGB(.073, .108, .142);
    look.uHazeKey.value.setRGB(.28, .185, .131);
    look.uHaze.value.set(.012, 28, .32);
    look.uSkyLow.value.set("#a48369");
    look.uSkyHigh.value.set("#27445e");
    look.uShadeTint.value.setRGB(.88, .95, 1.08);
    look.uLightTint.value.setRGB(1.05, 1.0, .91);
    look.uGrade.value.set(1.10, 1.07, .22, 1);
    look.uShadeInk.value.set(.047, .044, .055, .04);
  },
});
