/** A shadow theatre lit through paper, with an ink-painted bamboo grove beyond it. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { toys } from "./toys.ts";

const stage = /* glsl */ `
  float strip = floor(p.x * .64 + .02);
  float tone = hash2d(vec2(strip, 4.2));
  float slat = abs(fract(p.x * .64 + .02) - .5);
  float seam = smoothstep(.466,.500,slat);
  float joint = smoothstep(.482,.500,abs(fract(p.y * .135 + tone) - .5));
  float fiber = noise2d(p * vec2(15.1,.59));
  float wash = noise2d(p * vec2(1.74,.123));
  vec3 boards = mix(vec3(.118,.101,.150), vec3(.176,.137,.168),tone*.54 + .30*wash);
  boards *= .92 + .13*fiber;
  boards -= vec3(.031,.028,.037) * max(seam, joint * .61);
  float glow = exp(-(abs(abs(p.x) - 15.)*.19+abs(p.y+8.)*.12));
  boards += vec3(.071,.041,.021)*glow;
  float lip = 22.52 + .026 * sin(22.0 * atan(p.y,p.x));
  float floorEdge = 1. - smoothstep(lip - .053,lip + .071,r);
  vec3 c = mix(vec3(.033,.033,.061) * (.81 + .38*wash),boards,floorEdge);
  float vermilion = 1. - smoothstep(.14,.20,abs(r-22.19));
  float gold = 1. - smoothstep(.020,.050,min(abs(r-21.85),abs(r-22.43)));
  c = mix(c,vec3(.244,.056,.059),vermilion * .92);
  c = mix(c,vec3(.316,.194,.114),gold * .72);
`;

const grove = /* glsl */ `
  float a = uv.x, h = uv.y;
  float grain = noise2d(uv * vec2(72.,145.));
  float mottle = noise2d(uv * vec2(8.,13.));
  vec3 c = mix(vec3(.274,.144,.165),vec3(.054,.073,.153),smoothstep(-.15,.68,h));
  c += vec3(.037,.026,.051) * (mottle-.45);
  float crescent = length(vec2((a + .31)*.87,h-.347));
  float moon = 1. - smoothstep(.125,.131,crescent);
  float halo = exp(-crescent*8.5) * .66;
  c += vec3(.36,.208,.085)*halo;
  c = mix(c,vec3(.84,.535,.290) * (.86+.19*mottle),moon*.94);

  float ridge = -.045 + .092*noise2d(vec2(a*5.7,6.));
  float ridge2 = -.108 + .077*noise2d(vec2(a*7.46,3.2));
  c = mix(c,vec3(.103,.088,.156),1.-smoothstep(ridge-.006,ridge+.008,h));
  c = mix(c,vec3(.049,.052,.094),1.-smoothstep(ridge2-.007,ridge2+.008,h));

  vec2 stars = uv * vec2(16.,14.);
  vec2 lanternDot = fract(stars) - vec2(.34,.53);
  float scattered = (1.-smoothstep(.023,.058,abs(lanternDot.x)+abs(lanternDot.y)));
  scattered *= step(.66,hash2d(floor(stars))) * smoothstep(.30,.69,h) * (1.-moon);
  c += vec3(.26,.213,.162)*scattered;

  float angle = a + .15*h + .04*sin(h*4.);
  float grid = angle * 4.6;
  float cell = floor(grid);
  float salt = hash2d(vec2(cell,6.4));
  float x = fract(grid) - .22 - .55*salt;
  float s = mix(-.24,.19,salt);
  float lean = x - s*(h+.13);
  float height = .50 + salt*.48;
  float stemWidth = (.033 + .038 * salt) * (1.06 - .44*max(0.,h));
  float joints = 1.-smoothstep(.018,.054,abs(fract(h*6.1+salt)-.5));
  float stem = (1.-smoothstep(stemWidth,stemWidth+.013,abs(lean))) *
    (1.-smoothstep(height-.015,height,h)) * (.88+.12*joints);

  float branchRow = floor(h * 4.98 + salt * 2.8);
  float branchHeight = fract(h * 4.98 + salt * 2.8) - .49;
  float side = mod(branchRow + floor(salt * 9.),2.) * 2.-1.;
  float twigX = lean * side;
  float twigY = branchHeight - .85*twigX;
  float branch = (1.-smoothstep(.012,.034,abs(twigY))) * step(.0,twigX)*(1.-smoothstep(.31,.36,twigX));
  float leaves = 0.;
  for (int i=0;i<3;i++) {
    float k = float(i);
    float offset = twigX - .109 - k*.079;
    float blade = twigY + .06 - .075*k + offset*(1.50-1.27*mod(k,2.));
    float v = abs(blade)*1.26 + abs(offset+.09*blade)*5.2;
    leaves = max(leaves,1.-smoothstep(.304,.387,v));
  }
  float cut = max(stem,max(branch,leaves)*smoothstep(-.11,.14,h) * (1.-smoothstep(height-.17,height,h)));
  c = mix(c, vec3(.026,.028,.050)*(1.03+.20*salt),cut*.91);
  c *= .92 + .14 * grain;
`;

export const createWorld = arena({
  name: "Star Dojo",
  landscape: () => panorama("Star Dojo", stage, grove),
  furniture: toys,
  glow: .16,
  light() {
    look.uKey.value.set(-.55, .70, .47).normalize();
    look.uKeyColor.value.setRGB(1.30, 1.12, .92);
    look.uFillUp.value.setRGB(.35, .39, .56);
    look.uFillDown.value.setRGB(.21, .21, .30);
    look.uFront.value.setRGB(.35, .32, .385);
    look.uRimColor.value.setRGB(1.29, 1.13, .87);
    look.uHazeColor.value.setRGB(.123, .086, .139);
    look.uHazeKey.value.setRGB(.47, .33, .24);
    look.uHaze.value.set(.0038, 26, .35);
    look.uSkyLow.value.set("#6f516f");
    look.uSkyHigh.value.set("#333c62");
    look.uShadeTint.value.setRGB(.94, .96, 1.095);
    look.uLightTint.value.setRGB(1.07, 1.008, .914);
    look.uGrade.value.set(1.09, 1.12, .26, 1);
    look.uShadeInk.value.set(.035, .045, .108, .045);
  },
});
