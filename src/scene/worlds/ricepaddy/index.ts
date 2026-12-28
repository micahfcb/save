/** Rice Hills at daybreak, printed in indigo, sage and cream. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { terraces } from "./terraces.ts";

const ground = /* glsl */ `
  float px = max(.022, .55 * length(fwidth(p)));
  float paper = mix(noise2d(p * 12.5), .52, smoothstep(.055, .16, px));
  float wash = noise2d(p * .42) * .56 + noise2d(p * 1.82) * .44;
  vec3 c = mix(vec3(.323, .351, .245), vec3(.462, .462, .324), wash);
  c *= .90 + .19 * paper;

  // The inner clearing stays quiet. The irrigated terraces begin outside the mat.
  vec2 side = p * vec2(1.0, .88) + vec2(.15, 2.25);
  float rise = length(side) + 1.17 * sin(p.x * .17) + .55 * sin(p.y * .38 + p.x * .18);
  float cut = fract((rise - 12.2) * .47);
  float pool = smoothstep(.076, .120, cut) * (1. - smoothstep(.37, .422, cut));
  float ink = 1. - smoothstep(.027, .059 + px * .11, abs(cut - .071));
  vec3 bank = mix(vec3(.137, .292, .217), vec3(.265, .386, .237), wash);
  vec3 water = mix(vec3(.115, .252, .330), vec3(.338, .490, .492), smoothstep(.08, .39, cut));
  float reflection = .87 + .13 * cos(p.x * 1.49 + .85 * sin(p.y * 3.9));
  vec3 outside = mix(bank, water * reflection, pool);
  outside = mix(outside, vec3(.069, .149, .173), ink * .70);
  float hatch = 1. - smoothstep(.026, .045 + min(.1, px * .4), abs(fract(p.x * 6.1 - p.y * .91 + .48) - .5));
  hatch *= smoothstep(.49, .62, cut) * (1. - smoothstep(.83, .90, cut));
  outside = mix(outside, vec3(.082, .183, .162), hatch * .34);
  float rim = smoothstep(13.3, 14.1, rise);
  if (abs(p.x) < 2.12 && p.y > 10.1) rim *= smoothstep(1.68, 2.12, abs(p.x));
  c = mix(c, outside, rim);
  c *= .96 + .079 * sin(p.y * .40 + noise2d(p * .15));
`;

const hills = /* glsl */ `
  float a = uv.x, h = uv.y;
  float fiber = noise2d(vec2(a * 116., h * 175.)), wash = noise2d(vec2(a * 10.3, h * 13.7));
  vec3 c = mix(vec3(.70, .66, .48), vec3(.30, .47, .54), smoothstep(-.04, .63, h));
  c += vec3(.110, .060, .012) * exp(-7.3 * abs(h - .107));
  float sun = length(vec2((a + .73) * 1.065, h - .213));
  c = mix(c, vec3(.86, .52, .31), (1. - smoothstep(.059, .066, sun)) * .84);

  float ridge = .112 + .023 * cos(a * 3. - .43) + .021 * sin(a * 5. + .17);
  ridge += .155 * exp(-pow(sin((a - .54) * .5) * 4.85, 2.));
  ridge += .085 * exp(-pow(sin((a + 1.02) * .5) * 13., 2.));
  float far = 1. - smoothstep(ridge - .004, ridge + .004, h);
  vec3 blue = mix(vec3(.129, .243, .336), vec3(.233, .361, .427), wash);
  float farCut = 1. - smoothstep(.017, .045, abs(fract((h - ridge) * 21.9) - .5));
  c = mix(c, blue * (1. - farCut * .14), far);

  float middle = .068 + .036 * sin(a * 4. - .43) + .042 * cos(a * 6. + .31);
  middle += .110 * exp(-pow(sin((a + .47) * .5) * 5.4, 2.));
  float hill = 1. - smoothstep(middle - .006, middle, h);
  float level = fract((h - middle + .004 * sin(a * 22.)) * 32.);
  float cliff = 1. - smoothstep(.10, .17, level), verge = smoothstep(.37, .53, level) * (1. - smoothstep(.76, .85, level));
  vec3 indigo = mix(vec3(.072, .190, .220), vec3(.156, .293, .301), wash * .73 + verge * .27);
  indigo = mix(indigo, vec3(.059, .133, .176), cliff * .75);
  float hatch = 1. - smoothstep(.027, .091 + fwidth(a) * 47., abs(fract(a * 47. - h * 19.) - .5));
  indigo *= 1. - hatch * verge * .17;
  c = mix(c, indigo, hill);

  float close = -.025 + .023 * sin(a * 7. + .29) + .021 * sin(a * 11.);
  float edge = 1. - smoothstep(close - .004, close + .006, h);
  float cut = fract((h - close + .004 * cos(a * 8.)) * 46.);
  vec3 reeds = mix(vec3(.153, .288, .212), vec3(.257, .416, .287), smoothstep(.16, .41, cut));
  reeds *= .84 + .19 * wash - .14 * hatch * smoothstep(.65, .82, cut);
  c = mix(c, reeds, edge);

  float w1 = .076 + .019 * sin(a * 2. - .72) + .009 * cos(a * 6. + .3);
  float w2 = .155 + .032 * sin(a * 3. + .77) + .007 * cos(a * 9. - 2.);
  float band1 = exp(-pow((h - w1) * 56., 2.)) * (.23 + .19 * sin(a * 2.1 + .89));
  float band2 = exp(-pow((h - w2) * 83., 2.)) * (.18 + .14 * sin(a * 3.4 + .61));
  c = mix(c, vec3(.677, .717, .643), clamp(band1 + band2, 0., .64));
  c *= .943 + .109 * fiber;
`;

export const createWorld = arena({
  name: "Rice Hills",
  landscape: () => panorama("Rice Hills", ground, hills),
  furniture: terraces,
  glow: .13,
  light() {
    look.uKey.value.set(-.46, .83, .35).normalize();
    look.uKeyColor.value.setRGB(1.20, 1.08, .89);
    look.uFillUp.value.setRGB(.42, .51, .55);
    look.uFillDown.value.setRGB(.23, .26, .20);
    look.uFront.value.setRGB(.36, .33, .32);
    look.uRimColor.value.setRGB(1.11, 1.22, 1.17);
    look.uHazeColor.value.setRGB(.38, .54, .52);
    look.uHazeKey.value.setRGB(.61, .61, .42);
    look.uHaze.value.set(.012, 26, .41);
    look.uSkyLow.value.setRGB(.75, .73, .61);
    look.uSkyHigh.value.setRGB(.24, .46, .58);
    look.uShadeTint.value.setRGB(.91, 1.01, 1.06);
    look.uLightTint.value.setRGB(1.04, 1, .94);
    look.uGrade.value.set(1.025, 1.052, .15, 1);
    look.uShadeInk.value.set(.035, .067, .080, .08);
  },
});
