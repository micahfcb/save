/**
 * The pitch as a hero: a soccer field cut out of thick paper, printed on both sides, with the goal as his mouth and two corner flags.
 * His power: he opens the goal wide, and three balls shoot out at three crooks at once.
 */
import { PAL } from "../cast/moves/index.ts";
import { clayFigures, paint, type Colors } from "../cast/rig.ts";
import type { Clip } from "../cast/skeleton.ts";
import { createBalls } from "./pitch/balls.ts";
import { FACES, FLAT, LID, loadBody, scaleBone, upright } from "./shared/body.ts";
import type { HeroFile } from "./types.ts";

/** `skin` is the gold of the team's star, `hair` the pale crack. */
const CLAY: Colors = { main: "#4fa24a", skin: "#f6c02e", second: "#f1ead6", accent: "#1f3f8f", third: "#f8f1de", trim: "#e9e2cc", shoe: "#1f3f8f", white: "#fbf6e8", dark: "#1b1a30", mouth: "#1c2238", tongue: "#e08a9a", eye: "#f8f4ea", cape: "#24499f", lining: "#a9c6f0", hair: "#fffaf0", metal: "#c9cbd0" };
/** The whole sheet bends back like a sail and snaps forward. */
const KICK: Clip = { keys: [
  [0, { body: [-10, 0, 0], head: [-26, 0, 0], arms: [-40, 70, 0], fores: [20, 0, 0], legL: [34, 14, 0], legR: [-16, 10, 0], feet: [30], size: [1.08, 1.06, 1.08], at: [0, 0.05, 0.06] }],
  [0.1, { body: [16, 0, 0], head: [20, 0, 0], arms: [-66, 76, 0], fores: [10, 0, 0], legL: [20, 14, 0], legR: [-34, 10, 0], feet: [36], size: [1.12, 0.94, 1.1], at: [0, 0.02, 0.1] }],
  [0.25, { body: [4, 0, 0], head: [-6, 0, 0], arms: [30, 50, 0], fores: [30, 0, 0], legs: [0, 10, 0], feet: [34] }]] };
/** How wide the goal stands open, by act: width and height. */
const OPEN: Partial<Record<string, readonly [number, number]>> = { idle: [0.86, 0.72], move: [0.94, 0.88], kick: [1.12, 1.35], cheer: [1.08, 1.22], swapIn: [1.1, 1.3], toss: [1.08, 1.2], spin: [1.05, 1.1], grab: [1, 0.6], squashed: [0.8, 0.5], turned: [1.06, 0.62], carried: [0.7, 1.25], flying: [0.7, 1.25], sorry: [0.6, 0.4] };

/** Grass and lines are printed on the paper. vField: place on the sheet, 1 front or 2 back or 3 edge, and his bad days. */
const FIELD = /* glsl */ `
  if (vField.z > .5) {
    vec2 f = vec2(vField.x, vField.y - .87); vec3 grass = base, chalk = mix(vec3(.93, .91, .82), base * 1.9, vField.w * .45);
    if (vField.z > 2.5) base = mix(vec3(.80, .70, .50), base, .22 + .5 * vField.w) * (.90 + .14 * step(.5, fract(vShelf * 34.)));
    else {
      float bands = f.y / .1325 + .5, wb = fwidth(bands) + .02, band = abs(fract(bands * .5) - .5) * 2.; base = grass * mix(.80, 1.16, smoothstep(.5 - wb, .5 + wb, band));
      vec2 a = abs(f); float px = fwidth(f.x) + fwidth(f.y), line = 9., half_ = .0125;
      line = min(line, abs(max(a.x - .395, a.y - .470)));                                  // side lines
      line = min(line, max(a.x - .395, abs(f.y)));                                         // halfway line
      line = min(line, abs(length(f) - .150)); line = min(line, max(length(f) - .012, 0.)); // circle and spot
      line = min(line, max(abs(max(a.x - .235, (.470 - a.y) - .150)), a.y - .470));         // penalty box
      line = min(line, max(abs(max(a.x - .115, (.470 - a.y) - .062)), a.y - .470));         // goal box
      line = min(line, max(abs(length(vec2(f.x, a.y - .345)) - .085), a.y - .320));         // the arc in front of it
      if (vField.z < 1.5) line = mix(line, abs(max(a.x - .395, a.y - .470)), 1.);           // in front the face needs the room
      float on = 1. - smoothstep(half_ - px * .5, half_ + px * .6, line); base = mix(base, chalk, on * mix(clamp(.025 / px, .35, 1.), 1., step(px, .025)));
      base *= .95 + .10 * smoothstep(.35, .65, fract(sin(dot(floor(vField.xy * 210.), vec2(12.98, 78.2))) * 43758.5));
    }
    gloss *= .45;
  } else if (vShelf < -.5) { vec2 g = vField.xy * vec2(25., 25.), e = abs(fract(g) - .5), w = fwidth(g) + .02; float net = max(smoothstep(.42 - w.x, .42 + w.x, e.x), smoothstep(.42 - w.y, .42 + w.y, e.y)); base = mix(base, vec3(.62, .66, .74), net * .75); }`;

export const hero: HeroFile = {
  id: "pitch",
  body: { tall: 1.44, top: 1.68, thick: 0.1, wide: 0.52, stride: 0.8, swing: 34, bob: 0.03, moves: { ...PAL, kick: KICK, move: upright(PAL.move, 0.66), toss: upright(PAL.toss, 0.8), squashed: upright(PAL.squashed, 1, FLAT) } },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.62 }), faces: FACES,
  async load() {
    const { model, relief } = await loadBody("hero-pitch"); let lean = 0, tip = 0, wide = 0.9, high = 0.8;
    return {
      model, part: createBalls(),
      materials: (pose) => [clayFigures(pose, relief, {
        rim: 0.9, iris: "#2a4d8f", vertexHead: "varying vec4 vField; varying float vShelf;",
        vertexMain: LID + "bool sheet_ = abs(aPart.x - 2.) < .5; vField = vec4(position.xy, sheet_ ? (normal.z > .6 ? 1. : normal.z < -.6 ? 2. : 3.) : 0., mod(floor(look2.w / 2.), 2.)); vShelf = sheet_ ? position.z : abs(aPart.x - 9.) < .5 && aPart.y < .5 ? -1. : 0.;",
        fragmentHead: "varying vec4 vField; varying float vShelf;", fragmentColor: FIELD,
      })],
      pose(p, skeleton, m) {
        const [w, h] = OPEN[m.act] ?? [1, 1], chat = m.act === "cheer" || m.act === "turned" ? 0.12 * Math.sin(m.tick * 1.6) : 0; wide += (w - wide) * 0.75; high += (h + chat - high) * 0.75; scaleBone(p, skeleton, "goal", wide, high, 1);
        // Paper bends in the wind, and the flags come after it.
        const ahead = Math.max(-1, Math.min(1, m.ahead / 7)), side = Math.max(-1, Math.min(1, m.aside / 7)), head = skeleton.slot("head"), beat = Math.sin(m.tick * 0.9); p[head] -= 9 * ahead + 3 * beat * (0.4 + Math.abs(ahead)); p[head + 2] += 5 * side;
        lean += (ahead - lean) * 0.35; tip += (side - tip) * 0.35;
        for (const [n, s] of [["flagL", 1], ["flagR", -1]] as const) { const i = skeleton.slot(n); p[i] -= 34 * lean + 9 * Math.sin(m.tick * 1.3 + s) * (0.3 + Math.abs(lean)); p[i + 2] += 26 * tip + 7 * Math.sin(m.tick * 1.1 + s * 0.8); }
      },
    };
  },
};
