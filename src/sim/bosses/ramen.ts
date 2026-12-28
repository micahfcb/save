/**
 * Slurp. A bowl of noodle soup as big as a car, on two chopsticks, and always hungry. He thinks of what he wants: a picture over his head shows it. Whoever kicks that thing
 * gets it into his bowl. Is everything in that he has ordered, he is happy, and after a few orders so full that he hiccups and tips. Three times, then he can be lifted.
 *
 * SIZE. The bowl is 2.9 m wide, its rim 3 m above the ground, `pos` is the middle on the ground between the chopsticks. Size 0.5 while he is carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   enter 1.3    he stalks in (intro).
 *   THE SHOW, in the intro, with `x.demo` 1: order (an egg, and a boot), ask, she kicks the egg: gulp, happy 1, still
 *   still        he looks at the hero
 *   slosh        a red line toward somebody of the five (warning), he leans back and slops soup along it. In stage 3 he does it twice. `x.sour` 1: it is because of a wrong thing
 *   walk         to his place near the middle
 *   order 1.1    the picture opens, and the things drop down around him
 *   ask          KICK WHAT HE HAS ORDERED. In stage 3 the things go round him. After 26 s in vain: slosh, and he asks again for what is still missing
 *   gulp 0.75    the right one is on its way into the bowl. If he wants more: ask again, and in stage 2 the others hop to other places before
 *   yuck 1.1     a wrong one is in, he burps it out, and this order begins anew. From the second mistake in a row on: slosh with `x.sour`, and it flies out with the soup
 *   mix 0.9      somebody only hammers the button: he laughs, and the things change their places
 *   happy 1      this order is complete
 *   hic 1.8      it was the last one of the stage: he hiccups and slops over. `x.left` counts without it already
 *   tip 1.1      and at the very end he tips over
 *   dizzy        he can be lifted. Then carried, flying, jailed. Whoever leaves him there too long: he is hungry again
 *
 * STAGES. 1: one thing at a time, twice. 2: two at once. 3: three at once, twice, and an old boot is among them.
 * HELP. After some seconds, and at once after a mistake, a sign says which one. After about 40 s in vain a lesson (aid.ts): the partner stays beside a right one, and only right ones are marked.
 *
 * PARTS (boss.parts). The five of `FOODS` in this order, see ramen/food.ts.
 *
 * X
 *   left     stages to go, 3 to 0
 *   want     what he has ordered: 1 egg, 2 corn, 4 onion, 8 fish, added up. got: what of it is in
 *   done     so many orders of this stage are complete
 *   turn     the things lie before him in this direction (stage 1, 2), or round him, and `spin` is how far they have gone round (stage 3)
 *   last     number of the thing that was kicked last
 *   tx, tz   where he looks
 *   m0       id of the warning, or 0. aimh: where he slops to, far: how far. jet: 0 to 1 how far the soup is on its way, 0: there is none. slops: so often still
 *   miss     mistakes since the last right one. wait: so long he has waited for a right one
 *   demo     1 in the show
 *   and those of aid.ts: vain, mash, shows, due, teach
 *
 * EVENTS { type: "boss", what }
 *   rise, order, drop (a thing lands, `pos`), pick (a thing flies up, `pos`), yum (the right one is in), yuck, haha, mix, lean, slosh, splash (`pos`), happy, hic, tip, wake, pat (a ball in vain), full (he can be lifted), end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, setAct, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { drop, FOOD_R, FOODS, lies, makeFood, send, setFood, stepFood, type Food } from "./ramen/food.ts";

/** Between his legs, and as a wall. */
const R = 1.15;
const RIM = 3;
const SMALL = 0.5;
const TIME = { enter: 1.3, order: 1.1, gulp: 0.75, yuck: 1.1, mix: 0.9, happy: 1, hic: 1.8, tip: 1.1, between: 0.5, patient: 26, sip: 0.35, after: 0.45 };
/** The show, all in all 5.3 s. tell: he looks at the egg, and then she kicks. */
const SHOW = { order: 1, tell: 0.7, happy: 1, hello: 0.5 };
/** By stage. gap: from thing to thing, as seen from him, radians. out: so far from him. spin: radians per second. */
const ROUNDS = [
  { orders: 2, things: 1, kinds: 4, gap: 1.02, out: 5.3, hop: false, spin: 0 },
  { orders: 1, things: 2, kinds: 4, gap: 1.02, out: 5.3, hop: true, spin: 0 },
  { orders: 2, things: 3, kinds: 5, gap: (Math.PI * 2) / 5, out: 5.3, hop: false, spin: 0.26 },
];
/** He stands so far before the hero, and so near to the middle of the square. */
const PLACE = { ahead: 9, off: 2.2 };
const JET = { w: 1.9, far: 14, turn: 1.1 };
const WALK = 7;
const STAGGER = 1.8;
/** So long he waits before a sign names the thing, by stage. */
const SIGN = [5, 6, 6];

const boss = (w: World) => w.state.boss!;
const parts = (b: Boss) => b.parts as Food[];
const round = (b: Boss) => ROUNDS[clamp(3 - b.x.left, 0, 2)];
const count = (mask: number) => FOODS.reduce((n, _, i) => n + ((mask >> i) & 1), 0);
/** What he still waits for. */
const open = (b: Boss) => b.x.want & ~b.x.got;
const isRight = (b: Boss, i: number) => ((open(b) >> i) & 1) === 1;
/** He stands on his legs, and a ball bounces off the bowl. */
const STANDS = new Set(["still", "slosh", "walk", "order", "gulp", "yuck", "mix", "happy", "hic"]);
/** The things lie there. */
const LAID = new Set(["order", "ask", "gulp", "yuck", "mix"]);

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const now = (b: { t: number }, t: number) => b.t >= t && b.t - STEP < t;
function look(b: Boss, x: number, z: number, rate: number): void {
  b.x.tx = x;
  b.x.tz = z;
  if (hyp(x - b.pos[0], z - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(x - b.pos[0], z - b.pos[2]), rate * STEP);
}
function lookAtHero(w: World, b: Boss, rate = 6): void {
  const p = active(w).pos;
  look(b, p[0], p[2], rate);
}

// --- The things

/** The place of thing number `slot`: before him in a bow, or all round. */
const place = { x: 0, z: 0 };
function slotAt(b: Boss, slot: number): typeof place {
  const r = round(b);
  const n = b.x.demo ? 2 : r.kinds;
  const h = b.x.turn + (slot - (n - 1) / 2) * r.gap + b.x.spin;
  place.x = b.pos[0] + dirX(h) * r.out;
  place.z = b.pos[2] + dirZ(h) * r.out;
  return place;
}
const slotOf = (b: Boss, i: number) => b.x[`slot${i}`];
function shuffle(w: World, b: Boss): void {
  const n = round(b).kinds;
  const places = Array.from({ length: n }, (_, i) => i);
  for (let i = 0; i < n; i++) b.x[`slot${i}`] = places.splice(Math.floor(w.rnd() * places.length), 1)[0];
}
function clear(b: Boss): void {
  for (const p of parts(b)) setFood(p, "none");
}
/** A new order: never the same single thing as before, and never the boot. */
function choose(w: World, b: Boss): void {
  const before = b.x.want;
  const all = [0, 1, 2, 3].filter((i) => round(b).things > 1 || before !== 1 << i);
  b.x.want = b.x.got = 0;
  for (let k = 0; k < round(b).things; k++) b.x.want |= 1 << all.splice(Math.floor(w.rnd() * all.length), 1)[0];
}
/** The thing that a sign or the partner names: the nearest right one. */
function next(w: World, b: Boss): Food | null {
  const a = active(w).pos;
  let best: Food | null = null;
  parts(b).forEach((p, i) => {
    if (isRight(b, i) && lies(p) && (!best || flatDist(a, p.pos) < flatDist(a, best.pos))) best = p;
  });
  return best;
}
/** They all hop to other places. */
function mix(w: World, b: Boss): void {
  shuffle(w, b);
  parts(b).forEach((p, i) => {
    if (p.act !== "rest") return;
    const s = slotAt(b, slotOf(b, i));
    send(p, "hop", s.x, 0, s.z);
  });
  tell(w, "mix");
}

// --- What he does

function calm(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = b.x.jet = 0;
}
/** What he has got already stays in him, also when he has waited too long. */
function order(w: World, b: Boss): void {
  b.x.spin = 0;
  if (!b.x.demo) shuffle(w, b);
  parts(b).forEach((p, i) => {
    if (i >= round(b).kinds || (b.x.got >> i) & 1 || (b.x.demo && i !== 0 && i !== 4)) return setFood(p, "none");
    const s = slotAt(b, slotOf(b, i));
    drop(p, s.x, s.z);
  });
  go(b, "order", b.x.demo ? SHOW.order : TIME.order);
  tell(w, "order");
}
function slosh(w: World, b: Boss, slops: number): void {
  b.x.slops = slops;
  lean(w, b);
}
/** He leans back, and the line shows where the soup will go. */
function lean(w: World, b: Boss): void {
  const p = bossPrey(w);
  b.x.prey = p.id;
  b.x.jet = 0;
  b.x.aimh = headingOf(p.pos[0] - b.pos[0], p.pos[2] - b.pos[2]);
  b.x.m0 = warnLine(w, b.pos, p.pos[0], p.pos[2], JET.w, w.tune.bossWarn).id;
  aim(w, b, 9);
  go(b, "slosh", w.tune.bossWarn + TIME.sip + TIME.after);
  tell(w, "lean");
}
function aim(w: World, b: Boss, turn: number): void {
  const d = findWarning(w, b.x.m0);
  const p = w.byId.get(b.x.prey);
  if (d?.shape.kind !== "line" || !p) return;
  b.x.aimh = turnTo(b.x.aimh, headingOf(p.pos[0] - b.pos[0], p.pos[2] - b.pos[2]), turn);
  b.x.far = clamp(flatDist(p.pos, b.pos) + 2.5, 6, JET.far);
  d.pos[0] = b.pos[0] + dirX(b.x.aimh) * R;
  d.pos[2] = b.pos[2] + dirZ(b.x.aimh) * R;
  d.shape.to[0] = b.pos[0] + dirX(b.x.aimh) * b.x.far;
  d.shape.to[2] = b.pos[2] + dirZ(b.x.aimh) * b.x.far;
}
/** Thing number i was kicked: up it goes into the bowl. */
function feed(w: World, b: Boss, i: number): void {
  const p = parts(b)[i];
  tell(w, "pick", p.pos);
  send(p, "fly", b.pos[0], RIM, b.pos[2]);
  b.x.last = i;
  b.x.ok = isRight(b, i) ? 1 : 0;
  if (b.x.ok) b.x.got |= 1 << i;
  go(b, b.x.ok ? "gulp" : "yuck", b.x.ok ? TIME.gulp : TIME.yuck);
}
/** The wrong thing flies back to its place. */
function spit(b: Boss): void {
  const s = slotAt(b, slotOf(b, b.x.last));
  send(parts(b)[b.x.last], "spat", s.x, 0, s.z);
}
/** The same order once more: what was right before the mistake comes back too. */
function again(b: Boss): void {
  parts(b).forEach((p, i) => {
    if (i >= round(b).kinds || p.act !== "none") return;
    const s = slotAt(b, slotOf(b, i));
    drop(p, s.x, s.z);
  });
  go(b, "order", TIME.order);
}
const nextOrder = (w: World, b: Boss) => {
  choose(w, b);
  slosh(w, b, b.stage === 3 ? 2 : 1);
};
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    lookAtHero(w, b);
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = b.x.want = 1;
    b.x.turn = b.heading;
    b.x.slot0 = 1;
    b.x.slot4 = 0;
    order(w, b);
  },
  still(w, b) {
    lookAtHero(w, b);
    if (b.t < b.dur || w.state.phase !== "boss") return;
    nextOrder(w, b);
  },
  slosh(w, b) {
    look(b, b.pos[0] + dirX(b.x.aimh) * 6, b.pos[2] + dirZ(b.x.aimh) * 6, 9);
    const d = findWarning(w, b.x.m0);
    if (d) {
      if (d.dur - d.t > w.tune.commit + 0.2) aim(w, b, JET.turn * STEP);
      if (d.t < d.dur) return;
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, b.x.sour ? "sour" : "slosh");
      endWarning(w, d.id);
      b.x.m0 = 0;
      b.x.jet = STEP;
      tell(w, "slosh");
      if (b.x.sour) spit(b);
    }
    if (b.x.jet > 0 && b.x.jet < 1) {
      b.x.jet = Math.min(1, b.x.jet + STEP / TIME.sip);
      if (b.x.jet >= 1) tell(w, "splash", [b.pos[0] + dirX(b.x.aimh) * b.x.far, 0, b.pos[2] + dirZ(b.x.aimh) * b.x.far]);
    }
    if (b.t < b.dur) return;
    b.x.jet = 0;
    if (--b.x.slops > 0) return lean(w, b);
    if (!b.x.sour) return go(b, "walk");
    b.x.sour = 0;
    again(b);
  },
  walk(w, b) {
    if (now(b, STEP)) {
      const a = active(w).pos;
      let x = a[0] + dirX(w.camera) * PLACE.ahead;
      let z = a[2] + dirZ(w.camera) * PLACE.ahead;
      const k = Math.min(1, PLACE.off / (hyp(x, z) || 1));
      b.x.gx = x *= k;
      b.x.gz = z *= k;
      // The bow is open to the camera, unless he looks away from the middle: then to him.
      const ahead = (x - a[0]) * dirX(w.camera) + (z - a[2]) * dirZ(w.camera);
      b.x.turn = ahead < 2 && hyp(x - a[0], z - a[2]) > 3 ? headingOf(a[0] - x, a[2] - z) : w.camera + Math.PI;
    }
    const x = b.x.gx - b.pos[0];
    const z = b.x.gz - b.pos[2];
    const d = hyp(x, z);
    const s = Math.min(d, WALK * STEP);
    if (d > 1e-6) {
      b.pos[0] += (x / d) * s;
      b.pos[2] += (z / d) * s;
      look(b, b.x.gx, b.x.gz, 10);
    }
    if (d - s < 0.02) order(w, b);
  },
  order(w, b) {
    look(b, b.pos[0] + dirX(b.x.turn) * 6, b.pos[2] + dirZ(b.x.turn) * 6, 9);
    if (b.t >= b.dur) go(b, "ask", TIME.patient);
  },
  ask(w, b) {
    if (b.x.demo) {
      look(b, parts(b)[0].pos[0], parts(b)[0].pos[2], 5);
      if (b.t < SHOW.tell) return;
      const u = partnerOf(w);
      if (u) {
        u.heading = headingOf(parts(b)[0].pos[0] - u.pos[0], parts(b)[0].pos[2] - u.pos[2]);
        setAct(u, "kick", 0.3);
      }
      return feed(w, b, 0);
    }
    lookAtHero(w, b, 4);
    if (hammers(b)) {
      mix(w, b);
      tell(w, "haha");
      return go(b, "mix", TIME.mix);
    }
    if (wantsLesson(w, b)) beginLesson(b);
    // Whoever has his hands full gets the time to empty them.
    if (w.state.grabs === "toss") b.t -= STEP;
    else b.x.wait += STEP;
    b.x.spin += round(b).spin * STEP;
    if (b.t < b.dur) return;
    clear(b);
    b.x.teach = 0;
    slosh(w, b, 1);
  },
  mix(w, b) {
    lookAtHero(w, b);
    if (b.t >= b.dur) go(b, "ask", TIME.patient);
  },
  gulp(w, b) {
    lookAtHero(w, b, 4);
    if (b.t < b.dur) return;
    if (open(b)) {
      if (!round(b).hop) return go(b, "ask", TIME.patient);
      mix(w, b);
      return go(b, "mix", TIME.mix);
    }
    if (b.x.demo) return go(b, "happy", SHOW.happy);
    clear(b);
    b.x.done++;
    if (b.x.done < round(b).orders) {
      tell(w, "happy");
      return go(b, "happy", TIME.happy);
    }
    b.x.left--;
    say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
    tell(w, "hic");
    go(b, "hic", TIME.hic);
  },
  yuck(w, b) {
    if (b.t < b.dur) return;
    b.x.miss++;
    b.x.got = 0;
    // The first mistake only makes him burp. After that he slops at somebody, and an order that was complete is lost: whoever kicks without a look gets nowhere.
    if (b.x.miss > 1) {
      b.x.done = Math.max(0, b.x.done - 1);
      b.x.sour = 1;
      return slosh(w, b, 1);
    }
    spit(b);
    again(b);
  },
  happy(w, b) {
    lookAtHero(w, b);
    if (b.t < b.dur) return;
    if (b.x.demo) {
      clear(b);
      b.x.want = 0;
      return go(b, "still", 9);
    }
    nextOrder(w, b);
  },
  hic(w, b) {
    lookAtHero(w, b, 3);
    if (b.t < b.dur) return;
    b.x.want = b.x.got = b.x.done = 0;
    if (b.x.left > 0) {
      b.stage = 4 - b.x.left;
      return go(b, "still", w.tune.bossRest * 0.5);
    }
    go(b, "tip", TIME.tip);
    tell(w, "tip");
  },
  tip(w, b) {
    if (b.t < b.dur) return;
    go(b, "dizzy", 7 + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    stagger(w, b, STAGGER, R);
    if (b.t < b.dur) return;
    // He has room for one more.
    b.x.left = 1;
    b.x.done = round(b).orders - 1;
    tell(w, "wake");
    go(b, "still", 1);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
/** Which thing does this ball or this bomb mean? */
function foodAt(b: Boss, far: (p: Food) => number, reach: number): number {
  let best = reach;
  let found = -1;
  parts(b).forEach((p, i) => {
    const d = lies(p) ? far(p) : Infinity;
    if (d >= best) return;
    best = d;
    found = i;
  });
  return found;
}

const own = makeSpot(BOSS);
own.r = R;
own.sure = false;
const spotsOf = FOODS.map((_, i): Spot => ({ ...makeSpot(-2 - i), r: FOOD_R, pick: true }));
const some: Spot[] = [];
const body = makeBulk(0, R);
const solid: Bulk[] = [];
const shown: V3[] = [];
const beside: V3 = [0, 0, 0];

export const ramen: BossRules = {
  progress: ["yum"],
  intro: TIME.enter + SHOW.order + SHOW.tell + TIME.gulp + SHOW.happy + SHOW.hello,
  create(w, stage) {
    const p = w.spec.bossStart;
    const a = active(w);
    return {
      id: "ramen", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      parts: FOODS.map((id) => makeFood(id, p)),
      x: {
        left: 4 - stage, want: 0, got: 0, done: 0, turn: 0, spin: 0, last: 0, ok: 0, tx: a.pos[0], tz: a.pos[2], m0: 0, aimh: 0, far: 8, jet: 0, slops: 0, sour: 0, prey: 0, gx: 0, gz: 0, miss: 0, wait: 0,
        slot0: 0, slot1: 1, slot2: 2, slot3: 3, slot4: 4, demo: 0, seen: 0, ...aidX(),
      },
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.want = b.x.got = 0;
    clear(b);
    go(b, "still", 0.8);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    parts(b).forEach((p, i) => {
      const ended = stepFood(p);
      if (ended === "fall" || ended === "spat") tell(w, "drop", p.pos);
      if (ended === "fly") {
        tell(w, b.x.ok ? "yum" : "yuck");
        if (b.x.ok && !b.x.demo) {
          b.x.miss = b.x.wait = 0;
          gotOn(b);
        }
      }
      if (b.act !== "ask" || p.act !== "rest" || !round(b).spin || b.x.demo) return;
      const s = slotAt(b, slotOf(b, i));
      p.pos[0] = s.x;
      p.pos[2] = s.z;
    });
    ACTS[b.act](w, b);
    if (STANDS.has(b.act) || b.act === "ask" || b.act === "dizzy") b.size += clamp(1 - b.size, -STEP, STEP);
    b.solid = b.act === "dizzy" || b.act === "ask" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (b.x.demo) return some;
    if (b.act === "ask") {
      const spin = round(b).spin;
      parts(b).forEach((p, i) => {
        if (!lies(p) || (b.x.teach && !isRight(b, i))) return;
        const s = spotsOf[i];
        s.x = p.pos[0];
        s.z = p.pos[2];
        s.cx = b.pos[0];
        s.cz = b.pos[2];
        s.spin = spin;
        s.vx = -(s.z - s.cz) * spin;
        s.vz = (s.x - s.cx) * spin;
        some.push(s);
      });
    } else if (STANDS.has(b.act)) {
      own.x = b.pos[0];
      own.z = b.pos[2];
      some.push(own);
    }
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (!STANDS.has(b.act) && b.act !== "ask") return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (b.x.seen === w.kick.id || b.x.demo) return null;
    if (b.act === "ask") {
      // The marked one is the one he gets: the ball may brush past its neighbour.
      const meant = w.kick.at <= -2 ? parts(b)[-2 - w.kick.at] : null;
      const i = foodAt(b, (p) => (meant && p !== meant ? Infinity : distToLine(p.pos[0], p.pos[2], x, z, tx, tz)), FOOD_R + BALL.r);
      if (i >= 0) {
        b.x.seen = w.kick.id;
        feed(w, b, i);
        return "hit";
      }
    }
    if ((!STANDS.has(b.act) && b.act !== "ask") || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "pat");
    return "blocked";
  },
  bomb(w, x, z, r, aimed) {
    const b = boss(w);
    if (b.act !== "ask" || b.x.demo) return false;
    const marked = aimed !== undefined && aimed <= -2 ? -2 - aimed : -1;
    const i = marked >= 0 && lies(parts(b)[marked]) ? marked : foodAt(b, (p) => hyp(p.pos[0] - x, p.pos[2] - z), r + FOOD_R * 0.5);
    if (i < 0) return false;
    feed(w, b, i);
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w, id) => (id <= -2 ? parts(boss(w))[-2 - id].pos : boss(w).pos),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  /** The friends never stand on the things. */
  show(w) {
    const b = boss(w);
    shown.length = 0;
    if (LAID.has(b.act)) for (const p of parts(b)) if (p.act !== "none") shown.push(p.pos);
    return shown;
  },
  /** In the show and in a lesson the partner waits behind the right thing, as he sees it. */
  across(w, u) {
    const b = boss(w);
    if (!LAID.has(b.act) || (!b.x.demo && (!b.x.teach || teacherOf(w) !== u))) return null;
    const p = b.x.demo ? parts(b)[0] : next(w, b);
    if (!p) return null;
    const h = headingOf(p.pos[0] - b.pos[0], p.pos[2] - b.pos[2]);
    beside[0] = p.pos[0] + dirX(h) * 1.7;
    beside[2] = p.pos[2] + dirZ(h) * 1.7;
    return beside;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    boss(w).size = 0.9;
    go(boss(w), "dizzy", 2.4 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w);
    const d = w.ground.door;
    calm(w, b);
    b.pos[0] = d.x - d.nx * 2;
    b.pos[1] = 0;
    b.pos[2] = d.z - d.nz * 2;
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.x.demo || b.act !== "ask") return null;
    const p = next(w, b);
    if (!p) return null;
    // The first one of all, a lesson, after a mistake, or when it takes long: which one it is.
    const first = b.stage === 1 && b.x.done === 0 && !b.x.shows;
    if (first || b.x.teach || b.x.miss || b.x.wait > SIGN[b.stage - 1]) return { hint: p.id, at: p.pos, first: true };
    return { hint: count(b.x.want) > 1 ? "these" : "this", at: null };
  },
};
