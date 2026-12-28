/**
 * What moves on the playground, as one mesh: the ropes and tires of the giant swing, the two places to stand on, the ring around him that says "now", and the round floor that spins.
 * It only reads the state: `state.idea` in the waves (sim/bosses/swinger-tire.ts) and the boss in the fight (sim/bosses/swinger.ts). The monkey himself is in scene/bosses/swinger.ts.
 */
import { Matrix4, Mesh, Quaternion, Vector3 } from "three";
import type { Boss, GameEvent, GameState, V3 } from "../../../contract.ts";
import { BAR, HOOKS, ROPE, heightAt } from "../../../sim/bosses/swinger-swing.ts";
import { inverted, seat, yawOf } from "../../bosses/swinger/seat.ts";
import { Forge, spot } from "../racetrack/forge.ts";
import { maple, conker } from "./maple.ts";
import { CREAM, PLUM, SKY, TWINE, YELLOW, tireOf } from "./things.ts";
import { FRAY, GLOW, PAINT, ROPE as CORD, RUBBER, STEEL, yardStuff } from "./yard.ts";

/** Numbers of the parts. 1 to 3 ropes and 4 to 6 tires, one for each hook. 7 to 9 the coils around the bar. 10, 11 places. 12, 13 their shoes. 14 ring, 15 ring that closes. 16 floor that spins. */
const CORDS = 1, TIRES = 4, COILS = 7, PLACES = 10, SHOES = 12, RING = 14, CLOSES = 15, SPIN = 16, PARTS = 17;
/** Tire: its middle is so far below the seat, and the rope is tied to its top. */
export const TIRE = { r: 0.78, below: 0.66 };
const LONG = ROPE - 0.55, UP = new Vector3(0, 1, 0), clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** He sits in his tire. */
export const SITS = new Set(["enter", "hang", "swoosh", "round", "over", "knot", "hit", "look"]);

export function createMoving(low: boolean, spinner: V3): { mesh: Mesh; frame(dt: number, state: GameState, events: GameEvent[], alpha: number, time: number, eye: Vector3): void; dispose(): void } {
  const f = new Forge(0, low), n = low ? 6 : 9;
  for (let i = 0; i < 3; i++) {
    const cord = { c: TWINE, k: CORD, m: 0.09, b: CORDS + i }, b = TIRES + i; f.place().tube(Array.from({ length: 5 }, (_, k): V3 => [0, (k / 4) * LONG, 0]), 0.104, n, cord);
    // His tire is yellow on its flanks. A rope is wound around its top, and the loose end hangs down.
    f.place(new Matrix4().makeRotationY(Math.PI / 2)); tireOf(f, [0, -TIRE.below, 0], TIRE.r, 0.5, low, [YELLOW, SKY, PLUM][i], b); f.place();
    for (let k = 0; k < (low ? 2 : 4); k++) f.tube(Array.from({ length: 8 }, (_, q): V3 => { const a = (q / 8) * Math.PI * 2; return [(k - (low ? 0.5 : 1.5)) * 0.15, -TIRE.below + TIRE.r * 0.79 + Math.cos(a) * 0.25, Math.sin(a) * 0.34]; }), 0.07, 5, { ...cord, b }, true); f.egg([0, 0.24, 0], [0.17, 0.2, 0.17], { ...cord, b }, 9, 6);
    f.tube([[0.1, 0.16, 0.12], [0.24, 0.02, 0.3], [0.26, -0.3, 0.36]], (k) => 0.06 + 0.035 * k * k, 6, { c: TWINE, k: FRAY, m: 0.2, b });
    // Maple and chestnut ties on the rim follow the tire even after he jumps.
    for (const side of [-1,1]) {
      maple(f,spot(side*.61,-.29,.23,side*.2,[.48,.55,1],.09,-side*1.15),side>0?"#ea5420":"#f3b222",b);
      conker(f,spot(side*.53,-.31,.26,0,.102,.39),b,low);
    }
    for (const h of [3.84,5.68,7.19]) {
      maple(f,spot((h>5&&h<6?-.13:.13),h,0,.23,.52,0,h>5&&h<6?1.56:-1.56),"#d34b22",CORDS+i);
    }
    f.place();
    const m = low ? 8 : 12; for (let k = 0; k < 5; k++) f.tube(Array.from({ length: m }, (_, q): V3 => { const a = (q / m) * Math.PI * 2; return [(k - 2) * 0.17 + 0.09 * (q / m), Math.cos(a) * 0.42, Math.sin(a) * 0.42]; }), 0.085, 5, { ...cord, b: COILS + i }, true);
  }
  // Where to stand: a round mat with two shoes on it.
  for (const i of [0, 1]) {
    const flat = (r0: number, r1: number, c: string, b: number, y: number, k = GLOW) => f.lathe([[r1, y], [r0, y]], low ? 18 : 30, { c, k, b }); f.place(); flat(1.12, 1.36, CREAM, PLACES + i, 0.045); flat(0, 1.12, "#2a5268", PLACES + i, 0.035, RUBBER);
    // The outside of the mat is plaited. It stays dark beside the glowing shoe prints.
    f.tube(Array.from({length:low?20:32},(_,k):V3=>{
      const a=k*2*Math.PI/(low?20:32);
      return [Math.sin(a)*1.4,.054,Math.cos(a)*1.4];
    }),.062,4,{c:TWINE,k:CORD,m:.10,b:PLACES+i},true);
    // A shoe seen from above: the ball of the foot and the heel. The toes look along +z.
    for(const q of [1,-1]) {
      f.place(spot(q*.38,.063,0,0,1,-Math.PI/2));
      const outline = Array.from({length:low?14:22},(_,k):[number,number]=>{
        const a = k*Math.PI*2/(low?14:22), y=Math.sin(a);
        const w=(.277-.043*y) * (1-.33*Math.exp(-((y-.16)**2)*11));
        return [Math.cos(a)*w+q*.091*y,y*.737];
      });
      f.press(outline,.02,{c:"#fff7cc",k:GLOW,b:SHOES+i});
    }
  }
  const round = low ? 26 : 44, hoop = (r: number, w: number, b: number, c: string) => f.place().tube(Array.from({ length: round }, (_, i): V3 => { const a = (i / round) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }), w, low ? 4 : 6, { c, k: GLOW, b }, true); hoop(1.95, 0.13, RING, "#ffc53d"); hoop(1.95, 0.085, CLOSES, "#fff3cf");
  // The floor that spins, with its bars.
  const st = (c: string, k = PAINT) => ({ c, k, b: SPIN }); f.place().lathe([[1.9, 0.12], [1.94, 0.2], [1.9, 0.3]], low ? 16 : 26, st(YELLOW));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, b = a + Math.PI / 3; f.quad([0, 0.3, 0], [Math.cos(b) * 1.9, 0.3, Math.sin(b) * 1.9], [Math.cos((a + b) / 2) * 1.9, 0.3, Math.sin((a + b) / 2) * 1.9], [Math.cos(a) * 1.9, 0.3, Math.sin(a) * 1.9], st(i % 2 ? SKY : CREAM)); if (i % 2) continue; const p = (r: number, y: number): V3 => [Math.cos(a) * r, y, Math.sin(a) * r]; f.tube([p(1.7, 0.3), p(1.7, 1.15), p(1.4, 1.35), p(0.3, 1.35), p(0.1, 1.2)], 0.06, 6, st("#c9d0d2", STEEL)); } f.lathe([[0.2, 0.3], [0.16, 1.35], [0, 1.42]], 9, st(PLUM));
  for (let i=0;i<6;i++) {
    const a=i*Math.PI/3;
    maple(f,spot(1.22*Math.sin(a),.315,1.22*Math.cos(a),a,1.03,-Math.PI/2),i%2?PLUM:YELLOW,SPIN);
  }
  conker(f,spot(0,1.38,0,0,.31,.3),SPIN,low);
  const g = f.done(), m = yardStuff({ parts: PARTS }), mesh = new Mesh(g, m), part = m.uniforms.uPart.value as Matrix4[], lit = m.uniforms.uLit.value as number[]; mesh.name = "moving"; mesh.frustumCulled = false;
  const top = new Vector3(), end = new Vector3(), way = new Vector3(), q = new Quaternion(), s = new Vector3(), at = new Vector3(), basis = new Matrix4(), aside = new Vector3(), fore = new Vector3(), up = new Vector3();
  /** Swing of the three tires: how far out, seen from above, and how fast. */
  const sway = HOOKS.map(() => ({ x: 0, z: 0, vx: 0, vz: 0, there: 0 })), prev: V3 = [0, 0, 0], step: V3 = [0, 0, 0], p: V3 = [0, 0, 0]; let last = -1, ringed = 0, pop = 9, spun = 0, push = 9, tireYaw = 0;
  const none = (i: number) => part[i].makeScale(0, 0, 0);
  /** The rope from hook i to the seat at `p`, and the tire on it, which looks along `yaw`. */
  function hang(i: number, p: V3, yaw: number): void {
    top.set(HOOKS[i], BAR.high - 0.62, BAR.z); end.set(p[0], p[1] + 0.2, p[2]); way.subVectors(top, end); const long = way.length(); way.divideScalar(long || 1); q.setFromUnitVectors(UP, way); part[CORDS + i].compose(end, q, s.set(1, long / LONG, 1));
    seat(part[TIRES + i], i, p, yaw);
  }
  return {
    mesh, dispose() { g.dispose(); m.dispose(); },
    frame(dt, state, events, alpha, time, eye) {
      const b: Boss | null = state.boss?.id === "swinger" ? state.boss : null, tire = b ? undefined : state.idea?.parts.find((o) => o.id === "tire"); pop += dt; push += dt; let bounce = 0;
      for (const e of events) { if (e.type === "boss" && e.what === "push") push = 0; if (e.type === "boss" && ["early", "against", "whirl"].includes(e.what)) pop = 0; if (e.type === "bounce") bounce = 1; }
      // Where the seat is now, between the last two steps.
      const now: V3 | null = b ? b.pos : tire ? [tire.pos[0], state.idea!.x.y, tire.pos[2]] : null, own = b ? b.x.hook ?? 0 : 0, seated = b ? SITS.has(b.act) : !!tire;
      if (now) { const steps = Math.round((state.time - last) * 60); if (steps > 0) { for (let i = 0; i < 3; i++) { step[i] = (now[i] - prev[i]) / steps; prev[i] = now[i]; } if (Math.hypot(...step) > 0.9 || last < 0) step.fill(0); last = state.time; } } else last = -1;
      const back = 1 - alpha;
      for (let i = 0; i < 3; i++) {
        const o = sway[i], used = b ? (b.stage === 3 ? i > 0 : i === own) : i === 0 && !!tire; o.there += (Number(used) - o.there) * Math.min(1, dt * 3);
        if (i === own && seated && now) {
          for (let k = 0; k < 3; k++) p[k] = now[k] - step[k] * back; o.vx = step[0] * 60; o.vz = step[2] * 60; o.x = p[0] - HOOKS[i]; o.z = p[2] - BAR.z; o.there = 1; tireYaw = b ? yawOf(b) : 0.35 + Math.sin(time * 0.7) * 0.3; if (pop < 0.7) p[0] += 0.10 * Math.sin(pop * 40) * (1 - pop / 0.7); // On the final turn his ankles take the weight. Keep the tire above him.
          if(b) p[1]+=2.36*inverted(b);
          hang(i, p, tireYaw); continue;
        }
        // It swings on by itself and comes to rest. In stage 3 it comes to meet him.
        const meets = b?.stage === 3 && i !== own && (b.act === "hop" || (b.act === "swoosh" && b.t > b.dur * 0.45 && Math.sin(b.x.e) * HOOKS[own] > 0)), goalX = meets ? -Math.sign(HOOKS[i]) * b!.x.wide : 0, stiff = meets ? 30 : 4.2, drag = meets ? 7 : 0.55, h = Math.min(dt, 0.05); o.vx += ((goalX - o.x) * stiff - o.vx * drag) * h; o.vz += (-o.z * stiff - o.vz * drag) * h; o.x += o.vx * h; o.z += o.vz * h;
        if (o.there < 0.03) { none(CORDS + i); none(TIRES + i); continue; } const d = Math.hypot(o.x, o.z), big = Math.min(1, 7 / (d || 1)); p[0] = HOOKS[i] + o.x * big; p[2] = BAR.z + o.z * big; p[1] = Math.min(BAR.high - 1.2, heightAt(d * big) + (1 - soft(o.there)) * 9 + 0.03 * Math.sin(time * 1.3 + i)); hang(i, p, tireYaw + 0.3 * Math.sin(time * 0.6 + i * 2));
      }
      // The rope winds around the bar.
      for (let i = 0; i < 3; i++) { const wound = b && i === own ? (b.act === "over" ? soft((b.t / b.dur - 0.3) / 0.5) : b.act === "knot" ? 1 : b.act === "hit" ? 1 - soft(b.t / 0.6) : 0) : 0; if (wound < 0.02) none(COILS + i); else part[COILS + i].compose(at.set(HOOKS[i], BAR.high, BAR.z), q.setFromAxisAngle(aside.set(1, 0, 0), b!.act === "over" ? b!.t * 9 : 0), s.set(wound, 0.8 + 0.2 * wound, 0.8 + 0.2 * wound)); }
      // Places and shoes. They glow and beat while a push counts.
      for (const i of [0, 1]) {
        const o = b?.parts?.[i], ready = o?.act === "lit", beat = 0.5 + 0.5 * Math.sin(time * 9); if (!o || o.act === "off") { none(PLACES + i); none(SHOES + i); continue; } const yaw = Math.PI - o.heading, big = ready ? 1.04 + 0.07 * beat : 0.96;
        part[PLACES + i].copy(spot(o.pos[0], 0, o.pos[2], yaw, [big, 1, big])); part[SHOES + i].copy(spot(o.pos[0], 0.01, o.pos[2], yaw, [big, 1, big])); lit[PLACES + i] = ready ? 0.45 + 0.4 * beat : 0.02; lit[SHOES + i] = ready ? 0.5 + 0.4 * beat : 0.06;
      }
      // The ring around him. The white one closes in, and when it touches the other one, it is too late.
      const live = b ? (b.act === "hang" && b.x.lit ? clamp(b.t / b.dur) : -1) : tire && state.idea!.x.now ? clamp(tire.t / tire.dur) : -1; ringed += (Number(live >= 0 || push < 0.3) - ringed) * Math.min(1, dt * 14);
      if (ringed < 0.04 || !now) { none(RING); none(CLOSES); } else {
        const size = b ? 1 : 0.62, burst = push < 0.4 ? 1 + push * 2.4 : 1; at.set(now[0] - step[0] * back, now[1] + (b ? 0.55 : -0.5), now[2] - step[2] * back); fore.set(eye.x - at.x, eye.y - at.y, eye.z - at.z).normalize(); aside.crossVectors(UP, fore).normalize(); up.crossVectors(fore, aside); basis.makeBasis(aside, up, fore);
        part[RING].copy(basis).setPosition(at).scale(s.setScalar(size * burst * ringed * (1 + 0.03 * Math.sin(time * 12)))); lit[RING] = 0.55 + 0.35 * Math.sin(time * 12); if (live < 0) none(CLOSES); else { part[CLOSES].copy(basis).setPosition(at).scale(s.setScalar(size * (1.75 - 0.68 * live) * ringed)); lit[CLOSES] = 0.5; }
      }
      spun += dt * (0.25 + 0.2 * Math.sin(time * 0.31)) + bounce * 0.3; part[SPIN].makeRotationY(spun).setPosition(spinner[0], 0, spinner[2]);
    },
  };
}
