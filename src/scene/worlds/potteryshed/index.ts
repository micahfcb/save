/** An artisan's clay shed, with kiln glow, drying racks and throwing wheels. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { workshop } from "./workshop.ts";

const floor = /* glsl */ `
  vec2 q = p - vec2(0., -1.5);
  float d = length(q), dx = max(.021, .62 * length(fwidth(p)));
  float clay = noise2d(p * 1.65), fine = mix(noise2d(p * 15.5), .52, smoothstep(.04, .18, dx));
  float large = noise2d(p * .33);
  vec3 brick = mix(vec3(.306, .169, .113), vec3(.485, .305, .200), large);
  vec2 tile = vec2((p.x + mod(floor(p.y / 2.6), 2.) * 1.45) / 2.9, p.y / 2.6);
  vec2 seams = (.5 - abs(fract(tile) - .5)) * vec2(2.9, 2.6);
  float grout = 1. - smoothstep(.026, .026 + dx, min(seams.x, seams.y));
  vec3 tiles = mix(brick, vec3(.141, .089, .073), .56 * grout) * (.84 + .24 * clay + .14 * fine);
  float scuff = noise2d(p * vec2(.37, 1.8) + .22 * sin(p.y));
  vec3 slab = mix(vec3(.295, .221, .168), vec3(.432, .337, .251), large) * (.83 + .19 * fine + .15 * clay);
  slab += vec3(.095, .073, .050) * smoothstep(.51, .75, scuff) * (1. - smoothstep(12., 17., d));
  float lip = 1. - smoothstep(.055, .055 + dx, abs(d - 14.45));
  // The wheel has worn a soft circle into the floor. Keep the centre plain for the shaping guide.
  float wheel = length(p - vec2(0., -2.4));
  float wear = 1. - smoothstep(2.30, 3.10, wheel);
  float scrape = exp(-pow((wheel - 3.40) * 6.2, 2.)) * (.50 + .50 * clay);
  slab = mix(slab, vec3(.365, .263, .185) * (.81 + .19 * fine), wear * .67);
  slab *= 1. - scrape * .13;
  vec3 c = mix(slab, tiles, smoothstep(14.45, 14.56, d));
  c = mix(c, vec3(.394, .216, .139), lip * .76);
  float fire = exp(-.018 * dot(p - vec2(-9., -16.), p - vec2(-9., -16.)));
  c += vec3(.158, .063, .026) * fire;
  c *= 1. - .39 * smoothstep(20., 36., r);
`;

const walls = /* glsl */ `
  float a = uv.x, h = uv.y, grain = noise2d(vec2(a * 31., h * 24.));
  vec3 c = mix(vec3(.223, .117, .081), vec3(.039, .027, .044), smoothstep(.02, .71, h));
  c *= .80 + .28 * grain;
  vec2 brick = vec2(a * 17.2, h * 15.3);
  brick.x += mod(floor(brick.y), 2.) * .5;
  vec2 mortar = .5 - abs(fract(brick) - .5);
  float joints = smoothstep(.012, .057, min(mortar.x, mortar.y));
  c *= .73 + .30 * joints + .18 * hash2d(floor(brick));
  float roof = smoothstep(.39, .64, h);
  float post = 1. - smoothstep(.027, .053, abs(fract(a * 1.91 + .46) - .5));
  float shelf = 1. - smoothstep(.009, .016, abs(h - .309));
  c = mix(c, vec3(.046, .029, .037), max(post * (1. - roof * .5), shelf * .90));

  // Shelves and vessel silhouettes continue into the darker bays.
  vec2 rack = vec2(a * 4.77, (h + .05) * 8.4);
  vec2 cell = floor(rack), shelfAt = fract(rack);
  float bay = smoothstep(.09, .13, shelfAt.x) * (1. - smoothstep(.81, .91, shelfAt.x));
  float shelves = bay * smoothstep(.035, .047, shelfAt.y) * (1. - smoothstep(.105, .127, shelfAt.y)) * (1. - roof);
  c = mix(c, vec3(.093, .048, .034), shelves);
  float sequence = floor(shelfAt.x * 5.), seed = hash2d(cell + vec2(sequence + 2., .37));
  float y = (shelfAt.y - .104) / (.46 + seed * .33);
  float x = abs(fract(shelfAt.x * 5.) - .5);
  float belly = mix(.35, .48, seed) * sqrt(max(0., 1. - pow(2.58 * (y - .32), 2.)));
  float neck = mix(.11, .23, seed) * step(.55, y) * (1. - step(.88, y));
  float lip = mix(.114, .28, seed) * step(.83, y) * (1. - step(.90, y));
  float jar = (1. - smoothstep(max(belly, max(neck, lip)), max(belly, max(neck, lip)) + .050, x)) * step(0., y) * (1. - step(.92, y));
  vec3 slip = mix(vec3(.066, .043, .040), vec3(.181, .085, .058), seed);
  slip = mix(slip, vec3(.071, .132, .137), step(.62, seed) * smoothstep(.28, .64, y));
  c = mix(c, slip, jar * bay * (1. - roof));

  // The large arch on the left is the working kiln. The glow stays steady.
  vec2 k = vec2(a + .271, h - .077);
  float arch = length(vec2(k.x, max(0., k.y - .10) * 1.12));
  float kiln = (1. - smoothstep(.183, .196, arch)) * smoothstep(-.087, -.071, k.y);
  float inset = (1. - smoothstep(.129, .142, arch)) * smoothstep(-.063, -.051, k.y);
  float heat = exp(-70. * dot(k * vec2(.77, 1.), k * vec2(.77, 1.)));
  c += vec3(.12, .042, .013) * exp(-8.2 * length(k * vec2(.75, 1.)));
  c = mix(c, vec3(.21, .079, .054) * (.70 + .34 * joints), kiln);
  c = mix(c, mix(vec3(.143, .031, .017), vec3(1.29, .410, .071), heat), inset);
  float embers = step(.72, noise2d(k * 95.)) * smoothstep(-.052, -.026, k.y) * (1. - smoothstep(.003, .030, k.y));
  c += vec3(.69, .227, .034) * embers * inset;

  float windowX = abs(fract((a + .15) * 1.27) - .5);
  float linen = (1. - smoothstep(.25, .277, windowX)) * smoothstep(.30, .34, h) * (1. - smoothstep(.51, .56, h));
  float mullion = (1. - smoothstep(.008, .018, windowX)) + (1. - smoothstep(.009, .019, abs(h - .438)));
  c = mix(c, vec3(.34, .39, .37) * (.80 + .38 * grain), linen * (1. - min(1., mullion)) * .83);
  c += vec3(.035, .023, .019) * exp(-abs(h) * 9.);
`;

export const createWorld = arena({
  name: "Pottery Shed",
  landscape: () => panorama("Pottery Shed", floor, walls),
  furniture: workshop,
  glow: .19,
  light() {
    look.uKey.value.set(-.55, .77, .33).normalize();
    look.uKeyColor.value.setRGB(1.31, .98, .69);
    look.uFillUp.value.setRGB(.41, .46, .47);
    look.uFillDown.value.setRGB(.26, .18, .15);
    look.uFront.value.setRGB(.42, .36, .32);
    look.uRimColor.value.setRGB(1.49, .99, .58);
    look.uHazeColor.value.setRGB(.153, .088, .072);
    look.uHazeKey.value.setRGB(.39, .218, .132);
    look.uHaze.value.set(.011, 25, .46);
    look.uSkyLow.value.setRGB(.56, .34, .18);
    look.uSkyHigh.value.setRGB(.10, .20, .24);
    look.uShadeTint.value.setRGB(.93, .93, 1.04);
    look.uLightTint.value.setRGB(1.04, 1, .94);
    look.uGrade.value.set(1.02, 1.05, .17, 1);
    look.uShadeInk.value.set(.059, .031, .039, .06);
  },
});
