/**
 * The museum: one long clay wall with artworks. The title stands before the picture that shakes, the gallery glides from artwork to
 * artwork, and `jump` sends the heroes through a canvas. Shapes come from art/world/museum.py. The room is as long as LEVELS and
 * COMING need, but only the pieces near the camera exist: they move along with it.
 */
import { BufferAttribute, BufferGeometry, Color, DataTexture, InstancedMesh, Matrix4, PerspectiveCamera, Scene, Vector3, type Material, type Object3D, type Texture } from "three";
import { HERO_H, type GameState, type LevelSetup, type MuseumView, type ScenePart, type Tier, type Unit, type V3, type WorldId } from "../../contract.ts";
import { COMING, LEVELS, WORLDS } from "../../worlds/index.ts";
import { createContact } from "../contact.ts";
import { gilded, loadClayModels, matte } from "../home/models.ts";
import { calm, look, shadeUnder } from "../kit.ts";
import { makeCast } from "../parts.ts";
import { artworkOf, emptyFrame, hasFrame, lacquer, loadFrame } from "./artworks.ts";
import { createPhotos } from "./photos.ts";
import { createCanvas, DEEP, HIGH, MIDDLE, WIDE, type Canvas } from "./canvas.ts";

/** Metres between two artworks, and the width of one piece of wall. */
const SPACE = 6.6, BAY = 4.4, PIECES = 9;
/** Below this shape of the screen the camera stands so far back that it sees the ceiling, and three more pieces of floor. */
const UPRIGHT = 1.3, NEAR = 3;
const FOV = 38, FLAT = 2 * Math.tan(FOV * Math.PI / 360);
/** The frames hang a little in front of the rolled moulding. */
const HANG = DEEP - 0.09;
/** Seconds of the jump inside the room. After that the level is drawn. */
export const THROUGH = 0.98;

const step = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Per pixel, because a piece of wall has no points in its middle. */
const LAMPS = "col += base * (spotLight(vWorld, nn) - vWarm) * mix(1., shade, .6);";
/** Shade that the frames throw on the wall, and shade in the corner between wall and floor. */
const wallShade = (count: number) => `float at = vWorld.x - clamp(floor(vWorld.x / ${SPACE.toFixed(1)} + .5), 0., ${(count - 1).toFixed(1)}) * ${SPACE.toFixed(1)}; vec2 q = abs(vec2(at, vWorld.y - ${(MIDDLE - 0.16).toFixed(2)})) - vec2(1.95, 1.35);
  col *= 1. - .62 * (1. - smoothstep(0., .34, length(max(q, 0.)))) * smoothstep(-.1, .05, .12 - vWorld.z); col *= .45 + .55 * smoothstep(0., .5, vWorld.y); col *= 1. - .8 * smoothstep(3.9, 5.2, vWorld.y);`;
/** The ceiling shares the lacquer of the frames, but it does not shine: glints there would lie under the title and the buttons. */
const DULL = "col = mix(col, base * vec3(.62, .52, .50), smoothstep(5., 5.12, vWorld.y));";
const FLOOR = "col *= .30 + .70 * smoothstep(.05, .9, vWorld.z);";

/**
 * What only an upright screen shows, because the camera stands far back there: the edge of the wall, and a ceiling of dark wood with beams.
 * It is dim and calm, because titles and buttons lie on top of it. Its height, how far it reaches into the room, half its length, and from beam to beam, in metres.
 */
const TOP = 5.75, REACH = 20, HALF = 13.2, BEAM = 2.2;
const BOARD = new Color("#54382f"), WOOD = new Color("#80523a"), TRIM = new Color("#cfae80");

/** The room repeats every 4.4 m, so it can go along with the camera like the wall does. */
function ceiling(): BufferGeometry {
  const p: number[] = [], n: number[] = [], c: number[] = [], index: number[] = [];
  const quad = (at: number[][], normal: number[], color: Color, tones = [1, 1, 1, 1]) => { const i = p.length / 3; at.forEach((q, k) => { p.push(...q); n.push(...normal); c.push(color.r * tones[k], color.g * tones[k], color.b * tones[k]); }); index.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  /** Front, bottom and back of a bar along the wall. The sides show only on short ones. */
  const bar = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: Color, tone: number, ends = false) => {
    quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], color, [tone, tone, tone * 0.6, tone * 0.6]); quad([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], color, Array(4).fill(tone * 0.9)); quad([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], color, Array(4).fill(tone * 0.6));
    if (ends) for (const s of [-1, 1]) { const x = s < 0 ? x0 : x1, a = s < 0 ? z0 : z1, b = s < 0 ? z1 : z0; quad([[x, y0, a], [x, y0, b], [x, y1, b], [x, y1, a]], [s, 0, 0], color, Array(4).fill(tone * 0.7)); }
  };
  // The lamps light the wall side. Toward the eye it gets darker.
  const light = (z: number) => 0.30 + 0.85 * Math.exp(-z / 5);
  for (let z = 0; z < REACH; z += BEAM) { const a = light(z), b = light(z + BEAM); quad([[-HALF, TOP, z], [HALF, TOP, z], [HALF, TOP, z + BEAM], [-HALF, TOP, z + BEAM]], [0, -1, 0], BOARD, [a, a, b, b]); if (z > 0) bar(-HALF, HALF, TOP - 0.34, TOP, z - 0.17, z + 0.17, WOOD, light(z)); }
  // A step of light wood where the wall ends, on small brackets.
  bar(-HALF, HALF, 5.45, 5.60, -0.1, 0.20, TRIM, 0.62); bar(-HALF, HALF, 5.60, TOP, -0.1, 0.34, TRIM, 0.8); for (let x = -HALF + 1.1; x < HALF; x += 2.2) bar(x - 0.13, x + 0.13, 5.12, 5.45, -0.1, 0.18, WOOD, 1.1, true);
  const g = new BufferGeometry(), set = (name: string, data: number[], size: number) => g.setAttribute(name, new BufferAttribute(new Float32Array(data), size)), count = p.length / 3;
  set("position", p, 3); set("normal", n, 3); set("color", c, 3); set("uv", Array(count * 2).fill(0), 2); set("aGlow", Array(count).fill(0), 1); g.setIndex(index); return g;
}

export type Museum = {
  space: Scene; camera: PerspectiveCamera; bytes: number;
  /** Brings the artworks beside the first one: their photos and frames. The title of a first play does without. */
  later(): Promise<void>;
  light(): void; resize(w: number, h: number): void;
  show(view: MuseumView, mode: "title" | "gallery"): void;
  frame(dt: number, time: number): void;
  /** Gives the canvas the first view of the level. The next frames with `jump` go through it. */
  open(still: Texture): void;
  /** Second t of the jump, up to THROUGH. */
  jump(t: number): void;
  /** Closes the canvas again. */
  close(): void;
  dispose(): void;
};

/** `upload` brings a picture to the graphics card now, not when it is first seen. */
export async function createMuseum(tier: Tier, upload: (t: Texture) => void, rest: (done: number) => Promise<void>): Promise<Museum> {
  const worlds: WorldId[] = [...LEVELS.map((l) => l.world), ...COMING], count = worlds.length, open = LEVELS.length;
  const setup: LevelSetup = { world: LEVELS[0].world, round: 1, seed: 1, pals: 3, losses: 0, help: 0, /** No hero joins here, so none is loaded. */ joined: [WORLDS[LEVELS[0].world]!.boss] }, spec = WORLDS[setup.world]!;
  const seen = [...new Set(LEVELS.map((l) => l.world))];
  const blank = new DataTexture(new Uint8Array(4), 1, 1); blank.needsUpdate = true;
  const canvases: Canvas[] = LEVELS.map((l) => createCanvas(blank, artworkOf(l.world).book)), hang = (name: string, t: Texture) => LEVELS.forEach((l, i) => { if (l.world === name) canvases[i].photo(t); }), photos = createPhotos(tier, seen.length, hang, upload);
  canvases.forEach((c, i) => { c.mesh.visible = false; c.mesh.position.set(i * SPACE, MIDDLE, DEEP); });
  const [{ pack, relief, bytes }, cast] = await Promise.all([loadClayModels("museum", tier), makeCast(), photos.load(seen[0], true)]); await rest(0.5);
  await cast.prepare(setup, spec, tier); await rest(0.7);
  const space = new Scene(), camera = new PerspectiveCamera(FOV, 1.6, 0.08, 60), contact = createContact(), materials: Material[] = [], meshes: InstancedMesh[] = [];
  const own = <T extends Material>(m: T) => { materials.push(m); return m; };
  const smooth = { fragmentColor: "", grain: "box", grainScale: 0.8, grainDepth: 0.55, gloss: 0.26 } as const;
  const body = own(matte(relief, { ...smooth, fragmentEnd: LAMPS })), wall = own(matte(relief, { ...smooth, fragmentSurface: "shade = mix(1., shade, .5); tilt *= .55;", fragmentEnd: LAMPS + wallShade(count) })), planks = own(matte(relief, { ...smooth, gloss: 0.5, fragmentEnd: LAMPS + FLOOR })), gold = own(gilded(relief, "leaf *= .55 + spotLight(vWorld, nn) * .26;"));
  // The cloth breathes, and sometimes something pushes it from behind.
  const linen = own(matte(relief, { ...smooth, grainDepth: 0.12, gloss: 0.05, side: 2, fragmentEnd: `${LAMPS} col *= .42 + .75 * smoothstep(-.55, .45, nn.x) * (.6 + .4 * smoothstep(.6, 3.4, vWorld.y));`, vertexMain: `{ float free = 1. - smoothstep(1., 3.6, p.y), mine = floor(p.x / ${SPACE.toFixed(1)} + .5), beat = fract(uTime * .13 + mine * .37), push = smoothstep(.0, .04, beat) * (1. - smoothstep(.10, .20, beat)); vec2 to = vec2(p.x - mine * ${SPACE.toFixed(1)} - .5 * sin(floor(uTime * .13 + mine * .37) * 2.4), p.y - 2.1); p.z += .025 * free * sin(uTime * 1.1 + p.x * 2.2 + p.y) + .30 * push * exp(-dot(to, to) * 2.6); }` }));
  const add = (name: string, material: Material, n: number, g: BufferGeometry = pack.geometry(name)): InstancedMesh => { const m = new InstancedMesh(g, material, Math.max(1, n)); m.count = n; m.name = name; m.frustumCulled = false; space.add(m); meshes.push(m); return m; };
  const walls = add("bay", wall, PIECES), floors = add("floor", planks, PIECES * 2 + NEAR), goldFrames = add("frame", gold, count), lamps = add("lamp", body, count), cloths = add("cloth", linen, COMING.length), posts = add("post", body, COMING.length * 2), ropes = add("rope", body, COMING.length), benches = add("bench", body, count);
  /** The frame of each artwork: its mesh and its place in it. Open worlds with a frame of their own have one mesh each. Below a cloth hangs the gilded one, which is flat enough for it. */
  const black = own(lacquer(`${LAMPS} ${DULL}`)), special = new Map(seen.filter(hasFrame).map((w) => [w, add(`frame-${w}`, black, worlds.filter((x) => x === w).length, emptyFrame())])), used = new Map<InstancedMesh, number>(), frames = worlds.map((w) => { const mesh = special.get(w) ?? goldFrames, i = used.get(mesh) ?? 0; used.set(mesh, i + 1); return { mesh, i }; }); goldFrames.count = used.get(goldFrames) ?? 0;
  const roof = add("ceiling", black, 1, ceiling());
  const m = new Matrix4(), v = new Vector3(), put = (mesh: InstancedMesh, i: number, x: number, y: number, z: number, turn = 0) => { mesh.setMatrixAt(i, m.makeRotationY(turn).setPosition(x, y, z)); mesh.instanceMatrix.needsUpdate = true; };
  worlds.forEach((_, i) => { put(lamps, i, i * SPACE, 0, 0); put(benches, i, (i + 0.5) * SPACE, 0, 1.0); });
  COMING.forEach((_, i) => { const x = (open + i) * SPACE; put(cloths, i, x, 0, 0); put(ropes, i, x, 0, 1.75); put(posts, i * 2, x - 1.1, 0, 1.75); put(posts, i * 2 + 1, x + 1.1, 0, 1.75); });
  space.add(...canvases.map((c) => c.mesh), cast.root as Object3D, contact.root); await rest(0.8);

  // The heroes and a few pals. The cast draws them from a small state of the game.
  const unit = (id: number, kind: Unit["kind"], look_: number): Unit => ({ id, side: "hero", kind, pos: [0, 0, 0], vel: [0, 0, 0], heading: 0, act: "idle", t: 0, dur: 0, look: look_ });
  const crew = [unit(1, "lamine", 0), unit(2, "sprinkle", 0), unit(3, "pal", 1), unit(4, "pal", 2), unit(5, "pal", 3)];
  const state: GameState = { setup, phase: "intro", time: 0, phaseT: 0, wave: 1, waves: 1, units: crew.slice(0, 2), active: 1, partner: 2, ball: { pos: [0, 0, 0], vel: [0, 0, 0], state: "ready", back: 1 }, bombs: [], patches: [], bombBack: 1, aim: null, button: "none", target: null, warnings: [], props: [], boss: null, jail: { inside: 0, door: 0 }, left: 0, score: { stars: 0, tricks: 0, turned: 0, caught: 0 }, hint: null, events: [] };
  let gone = false, rest_: Promise<void> | undefined;
  let mode: "title" | "gallery" = "title", at = 0, fresh = true, /** The first view stands at its artwork at once. */ met = false, beat = 0, shake = 0, jumping = -1, fitW = WIDE, fitH = HIGH;
  const eye = new Vector3(), aim = new Vector3(), eye2 = new Vector3(), aim2 = new Vector3(), from = new Vector3(), fromAim = new Vector3(), starts: V3[] = [[0, 0, 0], [0, 0, 0]];
  const frameMove = (i: number, x: number, y: number, turn: number) => { const own_ = frames[i]; own_.mesh.setMatrixAt(own_.i, m.makeRotationZ(turn).setPosition(i * SPACE + x + turn * MIDDLE, y, HANG)); own_.mesh.instanceMatrix.needsUpdate = true; const c = canvases[i]?.mesh; if (c) { c.position.set(i * SPACE + x, MIDDLE + y, DEEP); c.rotation.z = turn; } };

  /** Where the camera wants to be. The title lettering of the interface stands on the upper edge of the frame, 31% below the top: keep the numbers of the title, or tell the interface. */
  function goals(): void {
    const x = at * SPACE, title = mode === "title", tall = title ? 5.4 : 4.7, broad = title ? 7.2 : 6.6, d = Math.max(tall / FLAT, broad / FLAT / camera.aspect);
    eye2.set(x + (title ? 0.35 : 0), title ? 1.9 : 2.0, d + 0.2); aim2.set(x, title ? 2.55 : 1.95, 0);
  }
  function moveCrew(dt: number, time: number): void {
    const x = at * SPACE, title = mode === "title", scared = step(0.1, 0.5, shake);
    const spots: [number, number, number, number][] = title ? [[-1.9, 0.2, 1.5, 2.5 - scared * 2.1], [1.9, 0.28, 1.35, -2.45 + scared * 2]] : [[-2.45, 0.2, 1.1, 0.75], [2.45, 0.3, 1.0, -0.75], [-3.05, 0.1, 1.9, 0.7], [3.1, 0.15, 1.8, -0.8], [2.6, 0.1, 2.4, -0.5]];
    state.units.forEach((u, i) => {
      const [sx, sy, sz, face] = spots[i] ?? spots[0]; v.set(x + sx, sy + 0.05 * Math.sin(time * 1.7 + i * 2), sz); const k = fresh ? 1 : 1 - Math.exp(-(3.4 - i * 0.35) * dt), px = u.pos[0];
      u.pos[0] += (v.x - u.pos[0]) * k; u.pos[1] += (v.y - u.pos[1]) * k; u.pos[2] += (v.z - u.pos[2]) * k; u.vel[0] = fresh || !dt ? 0 : (u.pos[0] - px) / dt; const moves = Math.abs(u.vel[0]) > 0.7, act = moves ? "move" : "idle", goal = moves ? Math.sign(u.vel[0]) * 1.4 : face;
      if (u.act !== act) { u.act = act; u.t = 0; } u.t += dt; let turn = (goal - u.heading) % (Math.PI * 2); if (turn > Math.PI) turn -= Math.PI * 2; if (turn < -Math.PI) turn += Math.PI * 2; u.heading += turn * (fresh ? 1 : 1 - Math.exp(-7 * dt));
    });
  }
  const self: Museum = {
    space, camera, bytes: bytes + photos.bytes,
    light() {
      look.uKey.value.set(-0.45, 0.62, 0.64).normalize(); look.uKeyColor.value.setRGB(0.40, 0.34, 0.32); look.uFillUp.value.setRGB(0.17, 0.15, 0.22); look.uFillDown.value.setRGB(0.18, 0.10, 0.07); look.uFront.value.setRGB(0.2, 0.17, 0.18); look.uRimColor.value.setRGB(0.55, 0.7, 1.1);
      look.uHazeColor.value.setRGB(0.03, 0.028, 0.05); look.uHazeKey.value.setRGB(0.03, 0.028, 0.05); look.uHaze.value.set(0.05, 9, 0.8); look.uSkyLow.value.setRGB(0.5, 0.34, 0.2); look.uSkyHigh.value.setRGB(0.16, 0.12, 0.16); look.uGrade.value.set(1.04, 1.06, 0.42, 1); look.uShadeInk.value.set(0.012, 0.018, 0.075, 0); look.uSee.value.w = 0;
    },
    resize(w, h) { camera.aspect = w / h; camera.updateProjectionMatrix(); const upright = camera.aspect < UPRIGHT; roof.count = upright ? 1 : 0; floors.count = PIECES * 2 + (upright ? NEAR : 0); },
    show(view, next) {
      if (!met) met = fresh = true; mode = next; at = Math.max(0, Math.min(count - 1, view.selected)); state.units = next === "title" ? crew.slice(0, 2) : crew.slice(0, 2 + Math.min(3, view.pals));
      canvases.forEach((c, i) => c.lit(view.open?.[i] ?? i < view.unlocked ? 1 : 0));
    },
    frame(dt, time) {
      goals(); if (jumping < 0) moveCrew(dt, time); state.time += dt;
      // In the jump only the photo that the heroes fly into matters.
      photos.near((jumping < 0 ? [at, at + 1, at - 1] : [at]).filter((i) => i >= 0 && i < open).map((i) => LEVELS[i].world));
      const k = fresh ? 1 : 1 - Math.exp(-3.6 * dt); if (jumping < 0) { eye.lerp(eye2, k); aim.lerp(aim2, k); camera.position.copy(eye); camera.position.x += 0.10 * Math.sin(time * 0.31); camera.position.y += 0.05 * Math.sin(time * 0.43); camera.lookAt(aim); } camera.updateMatrixWorld(); fresh = false;
      // Every few seconds something inside the picture wants out: it rattles on its nail.
      beat += dt; const p = beat % 4.6, wild = at < open ? step(0.6, 0.9, p) * (1 - step(1.5, 2.3, p)) * (calm() ? 0.15 : mode === "title" ? 1 : 0.35) : 0; shake = jumping < 0 ? wild : 0;
      for (let i = 0; i < count; i++) { const s = i === at ? shake : 0; canvases[i]?.stir(i === at ? 0.10 + shake : 0); frameMove(i, Math.sin(time * 47) * 0.012 * s, Math.abs(Math.sin(time * 39)) * 0.018 * s, Math.sin(time * 31) * 0.016 * s); }
      // Walls and floors go along with the camera, always on their own grid. So do the six lights.
      const middle = Math.round(camera.position.x / BAY); for (let i = 0; i < PIECES; i++) { const x = (middle + i - (PIECES >> 1)) * BAY; put(walls, i, x, 0, 0); put(floors, i, x, 0, 0); put(floors, i + PIECES, x, 0, 6.58); } for (let i = 0; i < NEAR; i++) put(floors, PIECES * 2 + i, (middle + i - 1) * BAY, 0, 13.16); put(roof, 0, middle * BAY, 0, 0);
      const first = Math.max(0, Math.min(count - 6, Math.round(camera.position.x / SPACE) - 2)); for (let i = 0; i < 6; i++) { const n = first + i, on = n < count ? (n < open ? 1 : 0.5) : 0; look.uSpot.value[i].set(n * SPACE, 3.6, 1.35, on * (n === at ? 0.85 - 0.10 * shake * Math.sin(time * 40) : 0.6)); look.uSpotLook.value[i].set(2.9, 1.95, 1.05, 2.7); }
      for (let i = 0; i < COMING.length; i++) for (const s of [-1, 1]) shadeUnder([(open + i) * SPACE + s * 1.1, 0, 1.75], 0.24, 0.8); for (let i = 0; i < count; i++) shadeUnder([(i + 0.5) * SPACE, 0, 1], 0.75, 0.7);
      cast.frame(dt, state, [], 1, time); contact.frame(state, 1);
    },
    open(still) {
      at = Math.min(at, open - 1); jumping = 0; fitH = Math.min(HIGH, WIDE / camera.aspect) * 0.96; fitW = fitH * camera.aspect; canvases[at].still(still, fitW, fitH);
      from.copy(camera.position); fromAim.copy(aim); state.units.slice(0, 2).forEach((u, i) => { starts[i] = [...u.pos]; });
    },
    jump(t) {
      jumping = t; const c = canvases[at], x = at * SPACE, p = Math.max(0, Math.min(1, (t - 0.12) / (THROUGH - 0.12))), k = p ** 1.9 * (1.35 - 0.35 * p);
      c.wake(step(0.02, 0.6, t)); eye.lerpVectors(from, v.set(x, MIDDLE, DEEP + fitH / FLAT), k); camera.position.copy(eye); aim.lerpVectors(fromAim, v.set(x, MIDDLE, 0), Math.min(1, k * 1.6)); camera.lookAt(aim);
      const quiet = 1 - step(0.72, THROUGH, t);
      state.units.forEach((u, i) => {
        if (i > 1) return; const s = i ? 1 : -1, begin = 0.14 + i * 0.09, q = Math.max(0, Math.min(1, (t - begin) / 0.42)), [ax, ay, az] = starts[i], hx = x + s * 0.55, hy = MIDDLE - HERO_H * 0.55, go = q * q * (2 - q);
        u.act = q > 0 ? "move" : "idle"; u.heading += (0 - u.heading) * 0.3; u.pos[0] = ax + (hx - ax) * go; u.pos[1] = ay + (hy - ay) * go + Math.sin(q * Math.PI) * 0.55 - (q === 0 ? step(0, begin, t) * 0.12 : 0); u.pos[2] = az + (-1.1 - az) * go; u.vel = q > 0 && q < 1 ? [0, 0, -8] : [0, 0, 0];
        c.hit(i as 0 | 1, s * 0.55, -0.1, t - begin - 0.34, quiet);
      });
    },
    close() { jumping = -1; fresh = true; for (const c of canvases) { c.wake(0); c.still(null, WIDE, HIGH); c.hit(0, 0, 0, -1, 0); c.hit(1, 0, 0, -1, 0); } },
    later: () => rest_ ??= Promise.all([
      ...seen.slice(1).map((name) => photos.load(name)),
      ...[...special].map(async ([w, mesh]) => { const g = await loadFrame(w); if (gone) { g.dispose(); return; } mesh.geometry.dispose(); mesh.geometry = g; }),
    ]).then(() => {}).catch((e) => { rest_ = undefined; throw e; }),
    dispose() { gone = true; cast.clear(); contact.dispose(); for (const mesh of [...special.values(), roof]) mesh.geometry.dispose(); for (const x of [...materials, ...meshes, ...canvases, photos, blank]) x.dispose(); relief.dispose(); pack.dispose(); },
  };
  goals(); return self;
}
