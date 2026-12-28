/** A painted plywood pasture at sunrise with toy barns and turned-wood hay rolls. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { toys } from "./toys.ts";

const pasture = /* glsl */ `
  float board = 22.31 + (noise2d(vec2(atan(p.y, p.x) * 19., 1.3)) - .5) * .22;
  float field = 1. - smoothstep(board - .09, board + .07, r);
  float knots = noise2d(p * vec2(.29, 1.5));
  float drag = noise2d(vec2(p.x * .74 + p.y * .31, p.y * 3.13));
  float splinter = noise2d(p * vec2(.35, 21.3));
  float strip = smoothstep(.44, .63, sin(p.y * .83 + .28 * noise2d(p * .8)) * .5 + .5);
  vec3 brush = mix(vec3(.178, .269, .104), vec3(.232, .339, .139), strip * .62);
  brush += smoothstep(7., 21., r) * vec3(.035, .026, .01);
  brush *= .76 + knots * .27 + drag * .15;
  float grooves = abs(fract(p.y * .248 + noise2d(p * .22) * .048) - .5);
  float seam = smoothstep(.471, .486 + fwidth(grooves), grooves);
  float fade = 1. - smoothstep(.38, .83, length(fwidth(p * vec2(.35, 21.3))));
  brush *= .95 + .10 * splinter * fade - seam * .13;
  float lacquer = (drag - .5) * (splinter - .42) * fade;
  brush += vec3(.081, .069, .036) * lacquer;
  float a = atan(p.y, p.x);
  float braid = sin(a * 36.) * .18 + 21.89;
  float band = 1. - smoothstep(.039, .077 + fwidth(r), abs(r - braid));
  brush = mix(brush, vec3(.72, .482, .178), band * .68);
  // Dry-brushed grain and a ring of little folk flowers at the edge leave
  // the space around the sheep pen clear.
  float fibres = abs(fract(p.y * 2.71 + .48 * knots + .16 * drag) - .5);
  float groove = 1. - smoothstep(.016, .053 + fwidth(fibres), fibres);
  brush *= 1. - .12 * groove * smoothstep(.38, .72, splinter) * fade;
  float idx = a * 5.411 + .5;
  float stamp = floor(idx);
  float flowerR = 19.08 + .69 * hash2d(vec2(stamp, .2));
  vec2 flower = vec2((fract(idx) - .5) * 3.45, r - flowerR);
  float petalAngle = atan(flower.y, flower.x);
  float petalLimit = .210 + .046 * cos(5. * petalAngle);
  float petal = 1. - smoothstep(petalLimit, petalLimit + .055 + .5 * fwidth(r), length(flower));
  float centre = 1. - smoothstep(.057, .097, length(flower));
  float leafy = 1. - smoothstep(.205, .283, length((flower + vec2(.26, .19)) * vec2(.80, 1.53)));
  vec3 dye = mix(vec3(.68, .24, .128), vec3(.88, .62, .295), step(.55, hash2d(vec2(stamp, 1.))));
  brush = mix(brush, vec3(.17, .30, .18), leafy * .54);
  brush = mix(brush, dye, petal * .71);
  brush = mix(brush, vec3(.91, .72, .36), centre * .79);
  vec3 wood = vec3(.274, .130, .062) * (.70 + .31 * knots + .27 * splinter - .18 * seam);
  vec3 c = mix(wood, brush, field);
  float edge = 1. - smoothstep(.034, .083 + fwidth(r), abs(r - 22.35));
  c = mix(c, vec3(.57, .31, .109), edge * .81);
  c += vec3(.08, .037, .007) * (1. - smoothstep(15., 28., length(p - vec2(-12., -10.))));
`;

const sunrise = /* glsl */ `
  float angle = uv.x, y = uv.y;
  vec3 c = mix(vec3(.99, .47, .23), vec3(.31, .322, .51), smoothstep(.02, .69, y));
  c += vec3(.17, .065, .013) * (1. - smoothstep(0., .23, abs(y - .09)));
  vec2 sun = vec2((angle + .29) * .80, y - .169);
  float disc = length(sun);
  c += vec3(.45, .16, .021) * exp(-disc * 8.);
  c = mix(c, vec3(1.68, 1.03, .43), 1. - smoothstep(.075, .078, disc));
  float cloud = noise2d(vec2(angle * 3.44, y * 26.));
  float stripe = smoothstep(.66, .80, cloud) * smoothstep(.14, .24, y) * (1. - smoothstep(.38, .47, y));
  c = mix(c, vec3(.84, .56, .48), stripe * .58);
  float hill = .066 + .036 * sin(angle * 3.8 + 2.3) + .019 * cos(angle * 6.8);
  float next = .019 + .028 * sin(angle * 3.2 - .54) + .014 * cos(angle * 9.);
  float scumble = noise2d(vec2(angle * 18., y * 110.));
  c = mix(c, vec3(.536, .304, .315) * (.89 + .18 * scumble), 1. - smoothstep(hill, hill + .005, y));
  c = mix(c, vec3(.305, .311, .184) * (.85 + .19 * scumble), 1. - smoothstep(next, next + .005, y));
  float grove = angle * 7.0 + .38, tree = floor(grove);
  float seed = hash2d(vec2(tree, 3.));
  float x = fract(grove) - .5;
  float crownY = .018 + .035 * seed;
  float canopy = min(length(vec2((x + .13) * 1.3, (y - crownY) * 5.0)),
                     length(vec2((x - .09) * 1.37, (y - crownY - .014) * 4.5)));
  float cutout = 1. - smoothstep(.128, .151, canopy);
  float trunk = (1. - smoothstep(.023, .038, abs(x))) * step(y, crownY) * smoothstep(-.06, -.047, y);
  vec3 leaf = mix(vec3(.285, .319, .171), vec3(.386, .435, .232), smoothstep(-.020, .080, y));
  c = mix(c, leaf, max(cutout, trunk) * step(.60, seed) * .91);
  float row = abs(fract(angle * 10.4) - .5);
  float posts = (1. - smoothstep(.055, .08, row)) * smoothstep(-.086, -.078, y) * (1. - smoothstep(-.021, -.017, y));
  float rails = (1. - smoothstep(.003, .007, abs(y + .047))) * (.7 + .3 * noise2d(vec2(angle * 6., 5.)));
  float bend = max(posts, rails);
  c = mix(c, vec3(.328, .228, .126), bend * .63);
  c *= .95 + .084 * noise2d(vec2(angle * 22., y * 60.));
`;

export const createWorld = arena({
  name: "Sleepy Farm",
  landscape: () => panorama("Sleepy Farm", pasture, sunrise),
  furniture: toys,
  glow: .16,
  light() {
    look.uKey.value.set(-.54, .775, -.305).normalize();
    look.uKeyColor.value.setRGB(1.46, 1.16, .83);
    look.uFillUp.value.setRGB(.47, .41, .47);
    look.uFillDown.value.setRGB(.31, .22, .18);
    look.uFront.value.setRGB(.39, .34, .33);
    look.uRimColor.value.setRGB(1.41, 1.01, .58);
    look.uHazeColor.value.setRGB(.397, .26, .27);
    look.uHazeKey.value.setRGB(.79, .441, .247);
    look.uHaze.value.set(.011, 24, .38);
    look.uSkyLow.value.set("#eea580");
    look.uSkyHigh.value.set("#766a9c");
    look.uShadeTint.value.setRGB(.94, .94, 1.03);
    look.uLightTint.value.setRGB(1.07, 1.01, .89);
    look.uGrade.value.set(1.10, 1.04, .25, 1);
    look.uShadeInk.value.set(.062, .059, .055, .03);
  },
});
