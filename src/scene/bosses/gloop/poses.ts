/** Stretch and squash in the body, with delayed motion in the crown bubble. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { sin, cos, PI, max, min } = Math;
const MIX = new Set(["mix", "pour", "stir", "brew", "fill", "bubble", "test", "listen", "wait", "watch", "still", "sort"]);
const REVEAL = new Set(["reveal", "open", "eye", "show", "free", "enter", "cheer", "swapIn", "pop", "melt", "split", "full"]);
const WRONG = new Set(["wrong", "miss", "reject", "spill", "drain", "back", "hurt", "stuck", "sour", "toss"]);
const DAZED = new Set(["dizzy", "carried", "flying", "squashed"]);

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]), [body, head, left, right, footL, footR, cape, fin, belly, flow] = o;
  const wobble = sin(way * 2.79) * fast, pulse = sin(time * 3.1);
  body[0] = .035 * pulse + .065 * fast;
  body[2] = .041 * sin(way * 2.79 + .32) * fast;
  head[0] = -.052 * pulse - .023 * fast;
  head[2] = -.082 * wobble;
  left[0] = -.526 * wobble;
  right[0] = .511 * wobble;
  left[2] = .125;
  right[2] = -.137;
  footL[0] = .235 * wobble;
  footR[0] = -.240 * wobble;
  cape[0] = .062 + .546 * fast + .037 * sin(time * 4.8);
  cape[2] = -.046 * wobble;
  fin[2] = .082 * sin(time * 4.75) - .141 * wobble;
  fin[0] = -.041 * cos(time * 4.92);
  belly[0] = -.017 * pulse;
  flow[0] = .024 * pulse;
  flow[1] = -.040 * pulse;
  flow[2] = .026 * pulse;

  if (MIX.has(act)) {
    const lean = sin(time * 2.24);
    body[0] = .138;
    head[0] = .168 + .097 * lean;
    head[1] = .210 * cos(time * 1.80);
    head[2] = .108 * lean;
    left[0] = -.626 + .14 * lean;
    right[0] = -.43 - .18 * lean;
    left[2] = .403 + .135 * lean;
    right[2] = -.372 + .141 * lean;
    flow[0] += .033;
    flow[1] -= .073;
    flow[2] += .026;
  }
  if (REVEAL.has(act)) {
    const push = sin(PI * k), dance = sin(t * 7.2);
    body[0] = -.113 * push;
    body[2] = .069 * dance;
    head[0] = -.164 * push;
    head[2] = -.126 * dance;
    left[2] = .911 + .73 * push + .112 * dance;
    right[2] = -.822 - .798 * push + .111 * dance;
    left[0] = -.387 - .28 * push;
    right[0] = -.391 - .31 * push;
    fin[0] = -.186 * push;
    flow[0] -= .10 * push;
    flow[1] += .159 * push;
    flow[2] -= .107 * push;
  }
  if (WRONG.has(act)) {
    const dip = .69 + .31 * sin(PI * k), rattle = sin(t * 11.1);
    body[0] = .18 * dip;
    body[2] = .08 * rattle;
    head[0] = .26 * dip;
    head[2] = -.12 * rattle;
    left[2] = .538 + .22 * rattle;
    right[2] = -.52 + .211 * rattle;
    left[0] = -.629 + .16 * sin(t * 10.1);
    right[0] = -.631 - .14 * sin(t * 10.2);
    fin[2] = .18 * sin(t * 11.7 - .71);
    flow[0] += .149 * dip;
    flow[1] -= .191 * dip;
    flow[2] += .121 * dip;
  }
  if (DAZED.has(act)) {
    body[2] = .151 * sin(t * 4.41);
    body[0] = -.102 + .067 * cos(t * 3.80);
    head[2] = .221 + .129 * cos(t * 4.65);
    head[0] = -.149 * sin(t * 5.1);
    left[2] = .608 + .24 * sin(t * 6.31);
    right[2] = -.703;
    left[0] = -.570;
    right[0] = -.452;
    fin[2] = -.212 + .112 * sin(t * 6.72);
    flow[0] += .07;
    flow[1] -= .09;
    flow[2] += .075;
  }
  if (act === "turned") {
    body[2] = -.201;
    body[0] = .143;
    head[1] = .31;
    head[2] = -.124;
    left[0] = -.628;
    left[2] = .52;
    right[0] = -.26;
    right[2] = -.138;
    fin[2] = .17;
    flow[0] += .107;
    flow[1] -= .086;
    flow[2] += .051;
  }
  if (act === "jailed" || act === "sorry") {
    body[0] = .141;
    head[0] = .246;
    head[2] = -.133;
    left[0] = -.353;
    right[0] = -.369;
    left[2] = .081;
    right[2] = -.086;
    flow[0] += .091;
    flow[1] -= .126;
  }
  if (act === "kick" || act === "glob" || act === "grab" || act === "spin" || act === "swallow" || act === "spit") {
    const hit = sin(min(1, t / .33) * PI);
    left[0] = -.83 - .72 * hit;
    right[0] = -.82 + .23 * hit;
    body[0] = -.190 * hit;
    left[2] = .59;
    right[2] = -.65;
    footR[0] = -.606 * hit;
    flow[0] += .151 * hit;
    flow[1] -= .108 * hit;
    flow[2] += .131 * hit;
  }
  if (act === "carry" || act === "catchAndSlam") left[0] = right[0] = -2.42;
  return o;
}

const mat = new Matrix4(), temp = new Matrix4();
export function bend(bones: Matrix4[], now: Pose, to: Pose, soft: number): void {
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (to[i][a] - turn[a]) * soft;
  });
  now.forEach((turn, i) => {
    const b = bones[i];
    if (i === J.flow) {
      b.identity();
      return;
    }
    const [x, y, z] = JOINT[i];
    b.makeTranslation(x, y, z).multiply(mat.makeRotationY(turn[1])).multiply(mat.makeRotationZ(turn[2]))
      .multiply(mat.makeRotationX(turn[0])).multiply(temp.makeTranslation(-x, -y, -z));
    if (i === J.body) {
      const flow = now[J.flow];
      b.premultiply(temp.makeScale(max(.68, 1 + flow[0]), max(.68, 1 + flow[1]), max(.68, 1 + flow[2])));
    } else if (i === J.fin) {
      b.premultiply(bones[J.head]);
    } else {
      b.premultiply(bones[J.body]);
    }
  });
}
