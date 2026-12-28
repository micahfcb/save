/** The rainforest is a broad piece of wax-resist cloth with printed vegetation around its edge. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { toys } from "./toys.ts";

const batik = /* glsl */ `
  float angle = atan(p.y, p.x);
  float rim = 22.36 + .20 * sin(angle * 10.) + .15 * noise2d(vec2(angle * 31., 5.));
  float goods = 1. - smoothstep(rim - .08, rim + .13, r);
  float dye = noise2d(p * .42 + 4.);
  float pulp = noise2d(p * 7.);
  float wax = abs(noise2d(p * 2.44 + vec2(1.7, 2.4)) - .52);
  float crackle = (1. - smoothstep(.014, .037 + .6 * fwidth(wax), wax)) * (.51 + .49 * pulp);
  vec3 cloth = mix(vec3(.043, .135, .102), vec3(.095, .267, .180), dye * .72);
  cloth = cloth * (.91 + .19 * pulp) + vec3(.061, .075, .039) * crackle * (.34 + .46 * smoothstep(8., 20., r));
  float bottom = floor(angle * 4.456 + .5);
  float row = fract(angle * 4.456 + .5) - .5;
  float salt = hash2d(vec2(bottom, 4.3));
  vec2 leaf = vec2(row * 5., (r - 18.32 - .42 * salt) * .98);
  leaf.x += leaf.y * (.26 + salt * .40);
  float contour = abs(leaf.x) * 1.3 + abs(leaf.y) * .49 + leaf.y * leaf.y * .15;
  float stamp = 1. - smoothstep(.72, .81 + fwidth(r) * .38, contour);
  float vein = (1. - smoothstep(.034, .068 + fwidth(r) * .38, abs(leaf.x + .06 * sin(leaf.y * 2.4)))) * stamp;
  float small = abs(fract(leaf.y * 2.0 + abs(leaf.x) * 1.66) - .5);
  float branches = (1. - smoothstep(.021, .066 + fwidth(r) * .52, small)) * stamp;
  vec3 ink = mix(vec3(.127, .284, .159), vec3(.276, .481, .254), salt);
  cloth = mix(cloth, ink * (.73 + .36 * dye), stamp * .77);
  cloth = mix(cloth, vec3(.50, .457, .234), max(vein * .55, branches * .29));
  float rosette = abs(fract(angle * 3.82 - .11) - .5) * 4.;
  float bloomR = 20.42 + .21 * sin(bottom * 3.);
  vec2 flower = vec2(rosette, r - bloomR);
  float petal = .38 + .12 * cos(atan(flower.y, flower.x) * 5.);
  float rose = 1. - smoothstep(petal, petal + .10 + .4 * fwidth(r), length(flower));
  cloth = mix(cloth, vec3(.52,.153,.27) * (.75 + .40 * pulp), rose * .88);
  cloth = mix(cloth, vec3(.81,.60,.33), 1. - smoothstep(.078,.132,length(flower)));
  vec3 outside = vec3(.043,.081,.078) * (.63 + .54 * noise2d(p * .66));
  vec3 c = mix(outside, cloth, goods);
  float seam = min(abs(r - rim + .36), abs(r - rim + .76));
  float binding = 1. - smoothstep(.054, .083 + fwidth(r) * .76, seam);
  float weave = abs(fract(angle * 10.82) - .5);
  float braid = (1. - smoothstep(.032, .074 + fwidth(r), abs(r - rim + .562))) * (1. - smoothstep(.24,.38,weave));
  c = mix(c, vec3(.60,.41,.19) * (.81 + .21 * pulp), max(binding * .81, braid));
`;

const canopy = /* glsl */ `
  float a = uv.x, h = uv.y;
  float haze = noise2d(vec2(a * 2.6,h * 8.9));
  vec3 c = mix(vec3(.062,.135,.111),vec3(.029,.055,.066),smoothstep(-.11,.78,h));
  c += vec3(.063,.11,.052)*exp(-abs(h)*3.5)*(.68+.34*haze);
  // Two layers of oversized wax prints suggest the trees beyond the tabletop.
  vec2 p = vec2(a * 3.4,h * 3.2 + .19);
  vec2 cell = floor(p);
  vec2 q = fract(p) - .5;
  float roll = hash2d(cell);
  float tied = q.x * (roll < .5 ? 1. : -1.);
  float qv = q.y + .7 * tied;
  float stemShape = max(0., 1. - min(1., abs(tied) * 2.25));
  float leaf = abs(qv) - .28 * pow(stemShape, .72);
  float border = (1. - smoothstep(-.01,.022,leaf)) * (1. - smoothstep(.42, .47, abs(tied)));
  float stalk = 1. - smoothstep(.012,.028,abs(q.y + .7 * tied));
  vec3 tint = mix(vec3(.084,.235,.147),vec3(.179,.361,.208),roll);
  c = mix(c,tint * (.70 + .35 * haze),border * smoothstep(-.11,.21,h) * .80);
  float branch = 1. - smoothstep(.035,.068,abs(fract(tied * 6. + abs(qv) * 2.1) - .5));
  c = mix(c,vec3(.355,.420,.213),max(stalk * .44, branch * .23) * border);
  vec2 overlayCell = vec2(a * 4.9 + .26,h * 2.4 + .52);
  vec2 f = fract(overlayCell)-.5;
  float grow = abs(f.x) * .75 + abs(f.y + .45*f.x)*1.54;
  float paper = (1. - smoothstep(.39,.43,grow)) * smoothstep(.08,.26,h);
  c = mix(c,vec3(.026,.114,.108) * (.78 + .64 * hash2d(floor(overlayCell))),paper * .73);
  vec2 flowerCell = vec2(a * 7.1, h * 3.4 + .31);
  vec2 petals = fract(flowerCell) - vec2(.55, .72);
  float roseR = length(petals);
  float roseEdge = .115 + .023 * cos(atan(petals.y, petals.x) * 5.);
  float rose = (1. - smoothstep(roseEdge, roseEdge + .012, roseR)) * step(.69, hash2d(floor(flowerCell)));
  rose *= smoothstep(.08, .29, h) * (1. - smoothstep(.72, .84, h));
  c = mix(c, mix(vec3(.25,.095,.18), vec3(.38,.175,.252), haze), rose * .83);
  c += vec3(.30,.24,.11) * rose * (1. - smoothstep(.025,.041,roseR));
  vec2 shaft = vec2(a + .33 + .8 * (h - .20), a - .43 + .54 * (h - .24));
  float light = exp(-abs(shaft.x)*26.) + .69*exp(-abs(shaft.y)*32.);
  c += vec3(.37,.42,.17) * light * smoothstep(.025,.36,h) * (1.-smoothstep(.73,.84,h)) * .77;
  float fib = noise2d(uv * vec2(40.,80.));
  c *= .94 + .14*fib;
`;

export const createWorld = arena({
  name: "Vine Jungle",
  landscape: () => panorama("Vine Jungle", batik, canopy),
  furniture: toys,
  glow: .20,
  light() {
    look.uKey.value.set(-.47, .79, .39).normalize();
    look.uKeyColor.value.setRGB(1.38, 1.22, .89);
    look.uFillUp.value.setRGB(.28, .44, .454);
    look.uFillDown.value.setRGB(.173, .24, .228);
    look.uFront.value.setRGB(.31, .37, .35);
    look.uRimColor.value.setRGB(1.28, 1.438, .94);
    look.uHazeColor.value.setRGB(.057, .109, .10);
    look.uHazeKey.value.setRGB(.40, .447, .233);
    look.uHaze.value.set(.01, 27, .36);
    look.uSkyLow.value.set("#779d73");
    look.uSkyHigh.value.set("#265063");
    look.uShadeTint.value.setRGB(.92, .98, 1.09);
    look.uLightTint.value.setRGB(1.07, 1.02, .92);
    look.uGrade.value.set(1.11, 1.11, .23, 1);
    look.uShadeInk.value.set(.030, .087, .078, .02);
  },
});
