/** Enamel bath tiles stretch to a foam horizon. The loose fleet has clear water in the center. */
import { LatheGeometry, Mesh, Vector2 } from "three";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { bathToys } from "./toys.ts";

const floor = /* glsl */ `
  float width = max(length(fwidth(p)) * .27, .018);
  vec2 grid = abs(fract(p / 2.22 + .5) - .5);
  float grout = smoothstep(.465, .488 + width * .22, max(grid.x, grid.y));
  float tint = hash2d(floor(p / 2.22 + .5));
  vec3 c = mix(vec3(.374, .539, .504), vec3(.627, .745, .661), tint * .46 + .35);
  c = mix(c, vec3(.336, .548, .510), grout * .71);
  float angle = atan(p.x,-p.y);
  float r0 = length(p);
  float band = smoothstep(18.3,19.8,r0) * (1. - smoothstep(22.6,23.,r0));
  vec3 enamel = mix(vec3(.200, .438, .490), vec3(.292, .547, .564), tint);
  c = mix(c, enamel * (1. - .14 * grout), band);
  float fine = noise2d(p * 7.6);
  float reflection = pow(max(0., sin(p.x * .15 + p.y * .19 + noise2d(p * .25) * 1.31)), 7.0);
  c *= .94 + .08 * fine + .045 * reflection;
  float mark = smoothstep(.032,.053+width*.42,abs(fract(angle * 18.) - .5));
  float ring = 1. - smoothstep(.024,.061+width,abs(r0-21.28));
  float dashes = (1. - mark) * (1. - smoothstep(.026,.075+width,abs(r0-21.44)));
  c = mix(c, vec3(.92,.91,.753), .62 * min(1.,ring+dashes));

  // Four small porcelain deck marks around the rim, clear of the swimming channel.
  vec2 d = vec2((fract(angle / 1.5708 + .5) - .5) * min(r0,20.),r0 - 16.1);
  float stamp = abs(d.x) + abs(d.y);
  float tile = 1. - smoothstep(.392,.457 + width,stamp);
  float inner = 1. - smoothstep(.20,.29 + width,stamp);
  float trim = (1. - smoothstep(.02,.048+width,abs(stamp-.330))) * tile;
  c = mix(c,vec3(.187,.363,.437),.67*tile);
  c = mix(c,vec3(.807,.833,.699),.87*max(inner,trim));
`;

const horizon = /* glsl */ `
  float a = uv.x, h = uv.y;
  float cloudy = noise2d(vec2(a * 9.2, h * 17.));
  float bath = smoothstep(.06,.56,h);
  vec3 c = mix(vec3(.608,.796,.783),vec3(.373,.673,.761),bath);
  vec2 wall = vec2(a*15.1, h*15.1);
  vec2 tiles = abs(fract(wall + .5) - .5);
  float grout = smoothstep(.470,.492 + max(fwidth(wall.x), fwidth(wall.y))*.21,max(tiles.x,tiles.y));
  c = mix(c,vec3(.822,.914,.876),grout * (1. - smoothstep(.21,.59,h)) * .41);
  c += vec3(.034,.028,.012) * hash2d(floor(wall + .5));
  float windowLight = exp(-pow(sin((a + .82) * .50) * 3.2,2.) - pow((h - .33) * 3.9,2.));
  c = mix(c,vec3(.965,.913,.720),.54 * windowLight);

  // A little distant theater of scalloped, paper-white suds and blue water.
  float crest = .034 + .019 * sin(a * 4.4 + .6) + .040 * pow(abs(sin(a * 3.8 - .33)), 1.35);
  float puff = fract(a * 18.5 + .5 + .18 * sin(a*11.));
  crest += (.016 + .006 * sin(a*16.2)) * sqrt(max(0., 1. - pow(puff * 2. - 1., 2.)));
  float apron = 1. - smoothstep(crest - .007, crest + .006, h);
  vec3 wash = mix(vec3(.218,.532,.621),vec3(.453,.685,.726),cloudy);
  c = mix(c,wash,apron);
  float curl = (1. - smoothstep(.002,.008,abs(h-crest+.004))) * .81;
  c = mix(c,vec3(.925,.965,.888),curl);
  float lane = (1. - smoothstep(.001,.005,abs(h - crest + .030))) * .46;
  c = mix(c,vec3(.854,.947,.908),lane);

  float soap = length(vec2((a + .75), h - .235));
  float halo = 1. - smoothstep(.046,.063,soap);
  float rim = 1. - smoothstep(.0015,.0055,abs(soap-.031));
  c = mix(c,vec3(.912,.956,.891),.36*halo + .42*rim);
  c *= .982 + .045 * cloudy;
`;

function landscape(low: boolean) {
  const land = panorama("Duck Tub", floor, horizon);
  const make = (points: number[][]) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), low ? 40 : 104);
  const parts: Piece[] = [
    { shape: make([[22.12,-.03],[22.17,.16],[22.26,.26],[22.54,.31],[23.04,.32],[23.19,.24],[23.24,.04],[23.22,-.07]]), color: "#edf1d7" },
    { shape: make([[22.33,.259],[22.44,.295],[22.51,.307]]), color: "#4a839e" },
    { shape: make([[22.9,.316],[22.95,.318],[23.00,.315]]), color: "#c99a5d" },
  ];
  const lip = new Mesh(piecesOf(parts), matte({ rim: .49, gloss: .68 }));
  lip.name = "rolled enamel lip";
  land.floor.add(lip);
  return {
    ...land,
    dispose() {
      lip.geometry.dispose();
      lip.material.dispose();
      land.dispose();
    },
  };
}

export const createWorld = arena({
  name: "Duck Tub",
  landscape,
  furniture: bathToys,
  glow: .14,
  light() {
    look.uKey.value.set(-.47,.78,.45).normalize();
    look.uKeyColor.value.setRGB(1.15,1.07,.94);
    look.uFillUp.value.setRGB(.40,.54,.65);
    look.uFillDown.value.setRGB(.26,.32,.37);
    look.uFront.value.setRGB(.34,.40,.45);
    look.uRimColor.value.setRGB(1.04,1.21,1.26);
    look.uHazeColor.value.setRGB(.58,.77,.80);
    look.uHazeKey.value.setRGB(.82,.83,.69);
    look.uHaze.value.set(.0055,29,.35);
    look.uSkyLow.value.setRGB(.71,.85,.78);
    look.uSkyHigh.value.setRGB(.43,.68,.77);
    look.uShadeTint.value.setRGB(.88,.98,1.08);
    look.uLightTint.value.setRGB(1.05,1.02,.96);
    look.uGrade.value.set(1.015,1.025,.13,1);
    look.uShadeInk.value.set(.02,.06,.08,.03);
  },
});
