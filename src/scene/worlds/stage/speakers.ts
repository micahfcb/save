/**
 * What moves on the stage. It only reads the state (sim/bosses/rocker.ts, rocker-box.ts, rocker-chain.ts).
 * First mesh: three speakers that turn, Larry's microphone, and his cable with the bulge that runs through it.
 * Second mesh: the way of the sound. Arrows of light on the floor show where it comes out, cold while a speaker is turned wrong, gold when it helps. When he roars, fat rings fly along them.
 * Third mesh: the piano in the floor.
 */
import { CatmullRomCurve3, Group, Matrix4, Mesh, Vector3, type ShaderMaterial } from "three";
import type { GameEvent, GameState, V3 } from "../../../contract.ts";
import { CHAINS, KEYS, LARRY, SPEAKER, keyUnder, keyX, quarter, type Speaker } from "../../../sim/bosses/rocker-chain.ts";
import { Forge, spot, type Style } from "./forge.ts";
import { AMBER, CHROME_INK, IVORY, NIGHT } from "./light.ts";
import { CHROME, GRILLE, IVORY_, LACQUER, LAMP, LEATHER, stuff } from "./stuff.ts";

const TAU = Math.PI * 2, GONE = new Matrix4().makeScale(0, 0, 0).setPosition(0, -50, 0), chrome: Style = { c: CHROME_INK, k: CHROME };
/** Numbers of the parts. Speakers: box, cone, lamps with the arrow. */
const BOX = 0, CONE = 3, LAMPS = 6, CABLE = 9, BULGE = 12, MIC = 13, PARTS = 14;
const ROW = 0, EACH = 6, RINGS = 18, MANY = 9, WAY = 27;
type P2 = [number, number];
const ARROW: P2[] = [[0, 0.62], [0.56, 0.02], [0.23, 0.02], [0.23, -0.5], [-0.23, -0.5], [-0.23, 0.02], [-0.56, 0.02]];
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/** The box, its front along +z. Its colors are the strongest on the stage, because it is the thing to kick. `b`: -1 puts all of it on part 0, for the pictures. */
export function buildSpeaker(f: Forge, box: number, cone: number, lamps: number, low: boolean): void {
  const h = SPEAKER.h, body: Style = { c: "#24a9ad", k: LEATHER, b: box }, metal: Style = { ...chrome, b: box }, n = low ? 14 : 24;
  f.place().lathe([[1.16, 0.03], [1.16, 0.14], [1.0, 0.2]], n, metal).brick([0, 0.2 + (h - 0.2) / 2, 0], [1.9, h - 0.2, 1.5], 0.16, body).brick([0, 1.24, 0.72], [1.66, 1.82, 0.12], 0.07, { c: "#f3e2bb", k: GRILLE, b: box });
  for (const x of [1, -1]) for (const y of [0.32, h - 0.12]) for (const z of [1, -1]) f.brick([x * 0.85, y, z * 0.65], [0.3, 0.3, 0.3], 0.09, metal);
  // The trumpet of the high tones above, and below it the big cone in its ring of bulbs.
  const face = (y: number, z: number) => spot(0, y, z, 0, 1, Math.PI / 2); f.place(face(1.92, 0.78)).lathe([[0.30, 0], [0.30, 0.08], [0.24, 0.09], [0.14, 0.01], [0, 0.01]], low ? 9 : 14, (k) => (k < 2 ? metal : { c: NIGHT, b: box })); for (const q of [1, -1]) f.place(face(1.92, 0.78).premultiply(spot(q * 0.55, 0, 0))).lathe([[0.13, 0], [0.13, 0.05], [0, 0.07]], 8, { c: "#ffffff", k: LAMP, b: lamps });
  f.place(face(1.06, 0.78)).lathe([[0.72, -0.02], [0.72, 0.08], [0.6, 0.1], [0.56, 0.02]], n, metal); f.lathe([[0.58, 0.10], [0.44, 0.045], [0.26, 0.02], [0.25, 0.05], [0.15, 0.15], [0, 0.19]], n, (k) => ({ c: k < 2 ? "#2b2746" : AMBER, k: k < 2 ? LACQUER : CHROME, b: cone }));
  for (let i = 0; i < (low ? 8 : 12); i++) { const a = (i / (low ? 8 : 12)) * TAU; f.place(spot(Math.sin(a) * 0.80, 1.06 + Math.cos(a) * 0.80, 0.80)).egg([0, 0, 0], [0.085, 0.085, 0.07], { c: "#ffcf5c", k: LAMP, b: lamps }, 7, 4); }
  // The arrow on top says where the front is, also when he shows his back. On the back: a handle and the plug.
  f.place(spot(0, h + 0.02, -0.02, 0, [1.12, 1, 1.12]).multiply(new Matrix4().makeRotationX(Math.PI / 2)).multiply(spot(0, 0, -0.14))).press(ARROW.map(([x, y]): P2 => [x * 1.24, y > 0.5 ? y + 0.12 : y < 0 ? y - 0.1 : y - 0.09]), 0.13, { c: NIGHT, b: box }, { c: NIGHT, b: box }, true);
  f.place(new Matrix4().makeRotationX(-Math.PI / 2).premultiply(new Matrix4().makeTranslation(0, h + 0.12, -0.02))).press(ARROW.map(([x, y]): P2 => [x * 1.12, -y * 1.12]), 0.1, { c: "#ffcf5c", k: LAMP, b: lamps });
  f.place(spot(0, 0, 0, Math.PI)).brick([0, 1.15, 0.74], [1.4, 1.5, 0.06], 0.05, { c: "#17777f", k: LEATHER, b: box }); f.tube([[-0.34, 1.62, 0.76], [-0.3, 1.62, 0.94], [0.3, 1.62, 0.94], [0.34, 1.62, 0.76]], 0.06, low ? 5 : 7, metal); f.place(spot(0, 0.72, -0.78, 0, 1, -Math.PI / 2)).lathe([[0.26, 0], [0.24, 0.06], [0.1, 0.06], [0.09, -0.02], [0, -0.02]], 10, metal); f.place();
}
/** From the microphone to the back of the first speaker of each stage. */
const WAYS = CHAINS.map(([{ x, z }], i) => new CatmullRomCurve3((i === 0 ? [[0.1, 0.1, -3.4], [1.6, 0.1, -3.1], [2.5, 0.1, -1.4], [1.3, 0.1, 0.1], [0, 0.1, 0.9]] : i === 1 ? [[0.1, 0.1, -3.4], [2.6, 0.1, -3.4], [5.2, 0.1, -2.6], [7.6, 0.1, -1.2], [x, 0.1, z - 1.3]] : [[0.1, 0.1, -3.4], [-3, 0.1, -3.4], [-7.4, 0.1, -2.8], [-10.4, 0.1, 1.6], [-10, 0.1, 6.2], [x - 0.2, 0.1, z - 1.2]]).map((p) => new Vector3(...p))));

export function createSpeakers(low: boolean): { root: Group; frame(dt: number, state: GameState, events: GameEvent[], time: number): void; dispose(): void } {
  const root = new Group(), f = new Forge(0, low); for (let i = 0; i < 3; i++) buildSpeaker(f, BOX + i, CONE + i, LAMPS + i, low);
  WAYS.forEach((c, i) => f.place().tube(c.getPoints(low ? 16 : 28).map((p): V3 => [p.x, p.y, p.z]), 0.085, low ? 4 : 6, { c: "#f08bbd", k: LEATHER, b: CABLE + i })); f.egg([0, 0, 0], [0.26, 0.24, 0.26], { c: "#ffb5d8", b: BULGE }, 10, 7);
  // An old microphone on a stand. Its foot is on y 0.
  const mic = { ...chrome, b: MIC }; f.lathe([[0.46, 0], [0.46, 0.06], [0.3, 0.14], [0.05, 0.18], [0.05, 1.02]], low ? 10 : 16, mic).egg([0, 1.2, 0], [0.2, 0.27, 0.17], mic, low ? 10 : 14, 8, 0.8); for (let i = 0; i < 3; i++) f.brick([(i - 1) * 0.11, 1.2, -0.13], [0.05, 0.4, 0.1], 0.02, { c: NIGHT, b: MIC }); f.brick([0, 1.2, 0], [0.43, 0.06, 0.37], 0.02, { c: AMBER, k: CHROME, b: MIC });
  const g = f.done(), m = stuff({ parts: PARTS }), boxes = new Mesh(g, m); boxes.name = "speakers";
  const w = new Forge(0, low), up = new Matrix4().makeRotationX(-Math.PI / 2); for (let i = 0; i < RINGS; i++) w.place(new Matrix4().makeTranslation(0, 0.05, 0).multiply(up)).press(([[0, 0.5], [0.86, -0.2], [0.86, -0.56], [0, 0.12], [-0.86, -0.56], [-0.86, -0.2]] as P2[]).map(([x, y]): P2 => [x, -y]), 0.03, { c: "#ffcf5c", k: LAMP, b: ROW + i });
  for (let i = 0; i < MANY; i++) w.place().tube(Array.from({ length: low ? 14 : 22 }, (_, k): V3 => { const a = (k / (low ? 14 : 22)) * TAU; return [Math.cos(a), Math.sin(a), 0]; }), 0.115, low ? 5 : 7, { c: "#ffcf5c", k: LAMP, b: RINGS + i }, true);
  const wg = w.done(), wm = stuff({ parts: WAY }), way = new Mesh(wg, wm); way.name = "sound";
  const k = new Forge(0, low), C = ["#f7b23b", "#f08bbd", "#5fd3d0", "#b58cf0", "#f7b23b", "#f08bbd", "#5fd3d0", "#b58cf0"]; for (let i = 0; i < KEYS.n; i++) { k.place(spot(0, 0, 0)).brick([0, 0.07, 0], [KEYS.wide - 0.06, 0.3, KEYS.deep], 0.06, { c: IVORY, k: IVORY_, b: i }); k.lathe([[0.26, 0.2], [0.26, 0.235], [0, 0.24]].map(([r, y]): P2 => [r, y]), 12, { c: C[i], k: LAMP, b: i }); }
  k.place(spot(0, 0, KEYS.z)); for (const q of [1, -1]) k.brick([0, 0.08, q * (KEYS.deep / 2 + 0.11)], [KEYS.n * KEYS.wide + 0.5, 0.22, 0.2], 0.05, { c: NIGHT, b: KEYS.n }).brick([q * (KEYS.n * KEYS.wide / 2 + 0.12), 0.08, 0], [0.22, 0.22, KEYS.deep + 0.3], 0.05, { c: NIGHT, b: KEYS.n }); for (const i of [0, 1, 3, 4, 5]) k.brick([keyX(i) + KEYS.wide / 2, 0.26, -KEYS.deep * 0.2], [0.56, 0.24, KEYS.deep * 0.56], 0.07, { c: "#161422", b: KEYS.n });
  const kg = k.done(), km = stuff({ parts: KEYS.n + 1 }), keys = new Mesh(kg, km); keys.name = "keys"; for (const o of [boxes, way, keys]) { o.frustumCulled = false; root.add(o); }
  const uni = (x: ShaderMaterial) => [x.uniforms.uPart.value as Matrix4[], x.uniforms.uLit.value as number[]] as const, [part, lit] = uni(m), [arrow, glow] = uni(wm), [key, shine] = uni(km), pop = [9, 9, 9], down = Array(KEYS.n).fill(0) as number[], v = new Vector3(); let tip = 0, wind = 9;
  for (const x of arrow) x.copy(GONE); key[KEYS.n].identity(); shine.fill(0);
  return {
    root, dispose() { for (const x of [g, m, wg, wm, kg, km]) x.dispose(); },
    frame(dt, state, events, time) {
      // In the last picture of a level the parts of a boss are moved into the jail. The speakers stay where they are.
      const b = state.boss?.id === "rocker" ? state.boss : null, idea = b ? null : state.idea, all: readonly { pos: V3; heading: number; act: string; t: number; dur: number }[] = b ? (b.parts as Speaker[]).slice(0, b.x.n).map((p) => ({ ...p, pos: [p.place.x, 0, p.place.z] as V3, heading: b.act === "jailed" ? quarter(p.q) : p.heading })) : idea?.parts ?? [], q = b ? 0 : idea?.x.q ?? 2; wind += dt;
      for (const e of events) if (e.type === "boss" && e.pos) { const i = all.findIndex((s) => Math.hypot(s.pos[0] - e.pos[0], s.pos[2] - e.pos[2]) < 0.6); if (i >= 0 && ["turn", "whirl", "locked", "teach", "pushed", "right", "wind"].includes(e.what)) pop[i] = 0; if (e.what === "wind") wind = 0; }
      const roar = b?.act === "roar" ? b.t : -1, chain = !!b && b.x.open === b.x.n, boom = idea?.parts[0]?.act === "boom" ? idea.parts[0].t : -1, breath = b?.act === "breath" ? clamp(b.t / b.dur) : 0;
      // Before and between the waves the speaker of the first stage stands there too.
      for (let i = 0; i < 3; i++) {
        const s = all[i] ?? (i === 0 && !b ? { pos: [CHAINS[0][0].x, 0, CHAINS[0][0].z] as V3, heading: quarter(2), act: "ready", t: 9, dur: 0 } : null); pop[i] += dt;
        if (!s || s.act === "off" || (s.act === "sink" && s.t >= s.dur)) { for (const k2 of [BOX, CONE, LAMPS]) part[k2 + i].copy(GONE); for (let j = 0; j < EACH; j++) arrow[ROW + i * EACH + j].copy(GONE); continue; }
        const rise = s.act === "rise" ? clamp((s.t - (s.dur - 0.6)) / 0.6) : s.act === "sink" ? 1 - clamp(s.t / s.dur) : 1, back = rise < 1 ? 1 - (1 - rise) ** 2 * Math.cos(rise * 5) : 1, y = (back - 1) * 2.7, right = s.act === "right", loud = (roar >= 0 && b!.x.open >= i && roar > 0.16 * (i + 1) && roar < 0.16 * (i + 1) + 0.75) || boom >= 0, turned = s.act === "turn";
        // It swells with every sound, and it hops when it is kicked.
        const beat = Math.pow(0.5 + 0.5 * Math.sin(time * 7.2 + i), 6), hop = Math.exp(-pop[i] * 7) * Math.sin(Math.min(pop[i], 1) * 24), puff = (loud ? 0.09 * Math.sin(time * 46) + 0.05 : 0.012 * beat) + (b && b.x.open >= i ? breath * 0.03 : 0), yaw = Math.PI - s.heading, push = b && b.x.pushAt === i ? 0.06 * Math.sin(time * 24) : 0;
        part[BOX + i].copy(spot(s.pos[0], y + (turned ? 0.22 * Math.sin(clamp(s.t / s.dur) * Math.PI) : 0), s.pos[2], yaw + push, [1 + puff + hop * 0.10, 1 - hop * 0.14 + puff, 1 + puff + hop * 0.10], 0, push * 0.8)); part[LAMPS + i].copy(part[BOX + i]);
        const cone = 1 + (loud ? 0.22 * Math.sin(time * 52) : 0.05 * beat); part[CONE + i].multiplyMatrices(part[BOX + i], spot(0, 1.06 * (1 - cone), 0.10 * (cone - 1) * 4, 0, [cone, cone, 1]));
        const ready = b ? 0 : s.act === "ready" ? 1 : s.act === "fill" ? clamp(s.t / s.dur) * 0.4 : 0.8; lit[LAMPS + i] = right ? 0.62 + 0.30 * Math.sin(time * 6 - i) ** 2 : b ? -(0.30 + 0.30 * breath) : ready * (0.42 + 0.2 * beat); lit[BOX + i] = right ? 0.10 : 0; lit[CONE + i] = loud ? 0.5 : 0;
        // The arrows on the floor before it.
        const next = b ? all[i + 1] : null, to = right ? (i + 1 < (b?.x.n ?? 0) ? next!.pos : LARRY) : null, long = to ? Math.hypot(to[0] - s.pos[0], to[2] - s.pos[2]) - (to === LARRY ? 2.1 : SPEAKER.r + 0.3) : 6.6, dx = Math.sin(s.heading), dz = -Math.cos(s.heading), from = 1.75, show = (b && ["dazed", "hurt", "dizzy", "carried", "flying", "jailed", "blown"].includes(b.act)) || rise < 0.95 ? 0 : 1;
        for (let j = 0; j < EACH; j++) { const u = (j + 0.4) / EACH, r = from + (long - from) * u, a = arrow[ROW + i * EACH + j], run = Math.max(0, Math.sin(time * (right ? 7.5 : 4) - j * 1.05)) ** 2; if (!show) { a.copy(GONE); continue; } const size = (right ? 1 : 0.72) * (0.8 + 0.2 * run) * (turned ? 0.5 : 1); a.copy(spot(s.pos[0] + dx * r, 0.02, s.pos[2] + dz * r, yaw, [size, 1, size])); glow[ROW + i * EACH + j] = right ? 0.24 + 0.62 * run : b ? -(0.10 + 0.34 * run) : 0.10 + 0.4 * run * ready; }
      }
      void q;
      // Rings of sound: through each leg, and out of the last speaker.
      const legs: { p: V3; h: number; long: number }[] = []; let t = -1; if (b && roar >= 0) { t = roar - 0.16; for (let i = 0; i <= Math.min(b.x.open, b.x.n - 1); i++) { const s = all[i], e = i < b.x.open ? (i + 1 < b.x.n ? all[i + 1].pos : LARRY) : null; legs.push({ p: s.pos, h: s.heading, long: e ? Math.hypot(e[0] - s.pos[0], e[2] - s.pos[2]) : b.x.far || 9 }); } } else if (b?.act === "blown" && b.t < 0.5) { t = b.t + 0.16 * b.x.n; for (let i = 0; i < b.x.n; i++) { const s = all[i], e = i + 1 < b.x.n ? all[i + 1].pos : LARRY; legs.push({ p: s.pos, h: s.heading, long: Math.hypot(e[0] - s.pos[0], e[2] - s.pos[2]) }); } } else if (boom >= 0) { t = boom; legs.push({ p: all[0].pos, h: all[0].heading, long: idea!.x.far }); }
      for (let i = 0; i < MANY; i++) { const a = arrow[RINGS + i], u = t - i * 0.075, last = legs.length - 1, leg = Math.floor(u / 0.16); if (t < 0 || u < 0 || !legs.length) { a.copy(GONE); continue; } const wide = leg >= last, n = Math.min(leg, last), l = legs[n], k2 = wide ? (u - last * 0.16) / 0.42 : (u - n * 0.16) / 0.16; if (k2 > 1) { a.copy(GONE); continue; } const r = 1 + (l.long - 1) * k2, s = wide ? 0.55 + 0.85 * Math.sqrt(k2) : 0.7; a.copy(spot(l.p[0] + Math.sin(l.h) * r, 1.15, l.p[2] - Math.cos(l.h) * r, Math.PI - l.h, [s, s * 0.86, s * (1 - k2 * 0.4)])); glow[RINGS + i] = (chain || b?.act === "blown" ? 0.8 : b ? -0.7 : 0.6) * (1 - 0.6 * k2); }
      // The cable, and the bulge in it: small ones while he breathes in, a big one when he roars.
      for (let i = 0; i < 3; i++) part[CABLE + i].copy(b && b.stage === i + 1 && !["carried", "flying", "jailed"].includes(b.act) ? new Matrix4() : GONE);
      if (b && roar >= 0 && roar < 0.22) { WAYS[b.stage - 1].getPoint(clamp(roar / 0.2), v); part[BULGE].makeScale(1.25, 1.25, 1.25).setPosition(v); } else part[BULGE].copy(GONE);
      const home = !!b && !["aim", "slide", "back", "dazed", "hurt", "dizzy", "carried", "flying", "jailed", "blown", "enter"].includes(b.act); tip += ((home ? 0 : 1) - tip) * (1 - Math.exp(-9 * dt)); part[MIC].copy(b ? spot(LARRY[0], 0.02, LARRY[2] + 1.75, 0.4, 1.12, 0, -1.5 * tip) : GONE); if (roar >= 0) part[MIC].multiply(spot(0, 0, 0, 0, 1, 0, 0.12 * Math.sin(time * 40)));
      const me = state.units.find((u) => u.id === state.active), on = me ? keyUnder(me.pos) : -1; for (let i = 0; i < KEYS.n; i++) { down[i] += ((i === on ? 1 : 0) - down[i]) * (1 - Math.exp(-(i === on ? 30 : 5) * dt)); key[i].makeTranslation(keyX(i), -0.13 * down[i], KEYS.z); shine[i] = down[i] * 0.5 + 0.05; }
    },
  };
}
