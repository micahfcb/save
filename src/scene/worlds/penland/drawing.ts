import { Color } from "three";
import type { Boss, GameState, V3 } from "../../../contract.ts";
import { ellipse, loop, star, TAU, Wires } from "./wires.ts";

type Figure = { center: V3; radius: number; angle: number; time: number; fill: number; alpha: number };
const WHITE = new Color("#fff4cd"), GOLD = new Color("#ffc87c"), MINT = new Color("#59efba");
const QUIET = new Color("#7588d8"), ERASED = new Color("#bb8bfc");
const SHAPES = ["#f8b8d3", "#b399ff", "#63f6d1", "#91dcff"].map((c) => new Color(c));
const DIGITS = [[1, 2], [0, 1, 6, 4, 3], [0, 1, 2, 3, 6], [5, 6, 1, 2], [0, 5, 6, 2, 3], [0, 5, 4, 3, 2, 6]];
const ANGLES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [5, 2]];
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const onFloor = ([x, , z]: V3): V3 => [x, .074, z];
const fraction = (n: number, at: (k: number) => V3) => Array.from({ length: n + 1 }, (_, i) => at(i / n));

function number(w: Wires, i: number, x: number, y: number, z: number, color: Color, scale: number, power: number): void {
  const place = (u: number, v: number): V3 => [x + u * scale, y, z + v * scale];
  const points = [place(-.6, -1), place(.6, -1), place(.6, 0), place(.6, 1), place(-.6, 1), place(-.6, 0)];
  for (const s of DIGITS[i] ?? []) {
    const [a, b] = ANGLES[s];
    w.line(points[a], points[b], color, .11, power);
  }
}

/** The parts that stand up when the complete ground outline becomes a drawing. */
function drawShape(w: Wires, shape: number, { center, radius, angle, time, fill, alpha }: Figure, low: boolean): void {
  const [x, y, z] = center, c = Math.cos(angle), s = Math.sin(angle), ink = SHAPES[shape];
  const at = (a: number, b: number, d: number): V3 => [x + radius * (a * c + d * s), y + b * radius, z + radius * (d * c - a * s)];
  const n = low ? 14 : 25;
  const path = (line: readonly V3[], width = .14, strength = 1, closed = false) => {
    const count = line.length - 1 + Number(closed), far = count * clamp(fill);
    for (let i = 0; i < far; i++) {
      const a = line[i], b = line[(i + 1) % line.length];
      w.line(a, mix(a, b, Math.min(1, far - i)), ink, width, alpha * strength);
    }
  };
  if (shape === 0) {
    const ribs = low ? 6 : 8, r = 1.25, height = 1.45 + Math.sin(time * 4) * .04;
    path(loop(n * 2, (a) => at(Math.cos(a) * r, .63 + Math.cos(a * ribs) * .09, Math.sin(a) * r)), .22, 1, true);
    for (let i = 0; i < ribs; i++) {
      const a = i * TAU / ribs;
      path(fraction(8, (k) => at(Math.cos(a) * k * r, .75 + Math.cos(k * Math.PI / 2) * (height - .75) - k * .035, Math.sin(a) * k * r)), .17);
    }
    path([at(0, height + .13, 0), at(0, .19, 0), at(.06, -.07, 0), at(.23, -.17, 0), at(.43, -.09, 0), at(.49, .13, 0)], .18);
  } else if (shape === 1) {
    const silhouette = [[-1.44, .43], [-.84, .27], [-.39, .30], [-.27, .09], [-.62, -.11], [-.62, -.28], [.77, -.28], [.77, -.10], [.39, .08], [.43, .32], [1.32, .38], [1.46, .66], [-1.38, .60]] as const;
    const front = silhouette.map(([u, v]) => at(u, v, .37)), back = silhouette.map(([u, v]) => at(u, v + .015, -.37));
    path(front, .21, 1, true);
    path(back, .18, .72, true);
    for (let i = 0; i < front.length; i += 2) path([front[i], back[i]], .15, .8);
    path([at(-.6, .67, -.24), at(.91, .68, -.24), at(1.03, .68, .23), at(-.57, .67, .23)], .13, .72, true);
  } else if (shape === 2) {
    const tension = .13 * Math.sin(time * 13) + .53;
    path(loop(n * 2, (a) => at(Math.cos(a) * 1.4, tension + .035 * Math.cos(a * 5), Math.sin(a) * .98)), .21, 1, true);
    path(loop(n * 2, (a) => at(Math.cos(a) * 1.26, tension - .1, Math.sin(a) * .87)), .15, .85, true);
    for (const side of [-1, 1]) {
      path([at(side * 1.06, tension, -.52), at(side * 1.12, -.15, -.57), at(side * 1.16, -.15, .57), at(side * 1.06, tension, .52)], .17, .92);
    }
    for (let i = -3; i <= 3; i++) {
      const z = i / 4, r = Math.sqrt(1 - z * z);
      path([at(-r * 1.25, tension - .08, z * .85), at(0, tension - .13, z * .85), at(r * 1.25, tension - .08, z * .85)], .11, .56);
      path([at(z * 1.25, tension - .08, -r * .85), at(z * 1.25, tension - .13, 0), at(z * 1.25, tension - .08, r * .85)], .11, .56);
    }
  } else {
    path(star(5, (a, b) => at(a, b, 0), 1.2), .22, 1, true);
    path(star(5, (a, b) => at(a, b, .14), .75), .14, .8, true);
  }
}

function freckles(w: Wires, at: V3, size: number, time: number, alpha: number, color: Color, n = 9): void {
  if (alpha <= .01) return;
  const [x, y, z] = at;
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + time * .5, k = ((i * .17 + time * .63) % 1 + 1) % 1;
    const r = size * (.32 + k * .68), drop = (1 - k) * size * .5, h = .18 + size * k * .24;
    const cx = x + Math.cos(a) * r, cz = z + Math.sin(a) * r;
    w.line([cx, y + drop - h, cz], [cx, y + drop + h, cz], color, .073, alpha * (1 - k));
    if (i % 2 === 0) w.line([cx - h, y + drop, cz], [cx + h, y + drop, cz], color, .073, alpha * (1 - k));
  }
}

export function createDrawing(low: boolean) {
  const batch = new Wires(1100, true), beacon = new Wires(12, true);
  batch.mesh.name = "penland live drawing";
  beacon.mesh.name = "penland next dot";
  beacon.mesh.renderOrder = 6;
  beacon.mesh.material.depthTest = false;
  const done = () => { batch.done(); beacon.done(); };
  return {
    mesh: batch.mesh,
    beacon: beacon.mesh,
    frame(state: GameState, time: number) {
      batch.clear();
      beacon.clear();
      const b = state.boss?.id === "inky" ? state.boss : null, drawing = b ?? state.idea;
      if (!drawing?.parts?.length || !Number.isFinite(drawing.x.draw)) { done(); return; }
      const { parts, x } = drawing, count = x.draw, shape = x.shape ?? 0;
      const ink = SHAPES[shape], end = parts.length - 1, age = b?.act === "cast" ? b.t / b.dur : 1;
      const phase = b?.act ?? "", maturity = b ? Number(count > end) : clamp((1.35 - (x.flash ?? 0)) / .52);
      const faded = phase === "free" || phase === "hurt" ? 1 - ease(b!.t / .72) : 1;
      const quiet = phase === "dizzy" || phase === "carried" || phase === "flying" || phase === "jailed";
      if (quiet || faded <= .02) { done(); return; }
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i], next = part.act === "next", lit = part.act === "lit", [px, , pz] = part.pos;
        const color = next ? GOLD : lit ? MINT : QUIET;
        const wave = .5 + Math.sin(time * 3.4) * .5, r = next ? 1.09 + .16 * wave : .56;
        batch.path(ellipse(px, .068, pz, r, r, low ? 15 : 25), color, next ? .14 : .105, faded * (next ? .76 + wave * .12 : lit ? .69 : .45), true);
        if (next) {
          const y = .46 + wave * .16;
          beacon.path([[px, y + .73, pz], [px - .32, y + .34, pz], [px, y, pz], [px + .32, y + .34, pz]], WHITE, .185, .94, true);
          batch.line([px, .11, pz], [px, y, pz], GOLD, .11, .56);
          batch.path(ellipse(px, .10, pz, .72, .72, 17), GOLD, .08, .52, true);
        }
        number(batch, i, px, .102, pz, next ? WHITE : color, next ? .35 : .26, faded * (lit ? .67 : .88));
        if (lit && i > 0) {
          const to = onFloor(part.pos), start = onFloor(parts[i - 1].pos);
          batch.line(start, mix(start, to, ease(part.t / .24)), MINT, .155, .86 * faded);
        }
        if (lit && part.t < .65) freckles(batch, [px, .19, pz], .9, time, 1 - part.t / .65, MINT, 5);
      }
      if (count > end) {
        const from = onFloor(parts[end].pos), to = onFloor(parts[0].pos);
        batch.line(from, mix(from, to, ease((b ? age : maturity) * 2)), MINT, .17, .95 * faded);
      }
      const next = parts[count];
      if (next && x.wipe === count && next.t < .9) {
        const from = onFloor(parts[count - 1].pos), to = onFloor(next.pos);
        for (let i = 0; i < 7; i++) batch.line(mix(from, to, i / 7), mix(from, to, (i + .4) / 7), ERASED, .11, (1 - next.t / .9) * .9);
      }
      if (next && x.shift === count && next.t < .68) freckles(batch, [next.pos[0], .28, next.pos[2]], 1.7, time, 1 - next.t / .68, GOLD);
      if (b && next && phase === "draw") trace(batch, b, next.pos, time);
      if (b && phase === "cast") {
        const floating = shape === 1 ? 2.9 * (1 - age ** 2) : shape === 2 ? -.17 : .7 + age * .26;
        const center: V3 = [b.pos[0], Math.max(.05, floating), b.pos[2] - .67];
        drawShape(batch, shape, { center, radius: .64 + 1.23 * ease(age * 1.6), angle: shape === 2 ? time * .22 : (1 - age) * -.71, time, fill: age * 2.3, alpha: .86 }, low);
        freckles(batch, [b.pos[0], 1.04, b.pos[2]], 2.3, time, ease(age * 1.3), ink);
      } else if (b && phase === "stuck") {
        const alpha = .55 * (1 - ease(b.t / .92));
        const center: V3 = [b.pos[0], shape === 1 ? .37 : shape === 2 ? .09 : 1, b.pos[2] - .67];
        drawShape(batch, shape, { center, radius: 1.86, angle: 0, time, fill: 1, alpha }, low);
        freckles(batch, [b.pos[0], 1.54, b.pos[2]], 2.16, time, alpha, ink);
      } else if (!b && x.flash > 0) {
        const last = parts[end].pos, center: V3 = [last[0], .54 + maturity * 1.55, last[2]];
        drawShape(batch, 3, { center, radius: .7 + maturity * 1.42, angle: maturity * .82, time, fill: maturity * 1.9, alpha: clamp(x.flash * 1.5) }, low);
        freckles(batch, center, 2.8, time, clamp(x.flash), ink);
      }
      done();
    },
    dispose() { batch.dispose(); beacon.dispose(); },
  };
}

function trace(w: Wires, b: Boss, to: V3, time: number): void {
  const phase = (time * .73) % 1, glow = Math.sin(Math.PI * phase) * .49;
  const from: V3 = [b.pos[0] + Math.sin(b.heading) * .25, b.pos[1] + .3, b.pos[2] - Math.cos(b.heading) * .25];
  const n = 12;
  const point = (k: number): V3 => { const p = mix(from, onFloor(to), k); p[1] += Math.sin(Math.PI * k) * .95; return p; };
  for (let i = 0; i < n; i++) {
    const k = clamp(phase + (i - n) * .024);
    w.line(point(k), point(clamp(k + .016)), ERASED, .075, glow);
  }
}
