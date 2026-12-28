/** Costumes on hinged cards. A cutout folds down as the same geometry turns up
 * on the actor. The other choice stays on stage until the outfit matches. */
import { BoxGeometry, CircleGeometry, CylinderGeometry, DoubleSide, Group, Mesh, RingGeometry, ShaderMaterial,
  type BufferGeometry, type Material } from "three";
import type { Boss, GameState, Unit } from "../../../contract.ts";
import { createMany } from "../../bricks/many.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import { turn } from "../../cast/hold.ts";
import { BODY, bodyOf } from "../../cast/looks.ts";
import { calm } from "../../kit.ts";
import { costume } from "./costume.ts";
import { brass, coral, green, cut, foil, heart, ink, ivory, paper, scallop, TAU, wine } from "./paper.ts";
import { createPortrait } from "./portrait.ts";

type Part = NonNullable<Boss["parts"]>[number];
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const fold = (x: number) => x * x * (3 - 2 * x);
const end = new Set(["dizzy", "carried", "flying", "jailed"]);

function base() {
  const { pieces } = paper(), disk = new CylinderGeometry(1, 1, 1, 32);
  const mark = new RingGeometry(.9, 1, 36).rotateX(-Math.PI / 2);
  pieces.push(
    { shape: disk, at: [0, .024, 0], size: [1.2, .045, 1.2], color: ink },
    { shape: disk, at: [0, .059, 0], size: [1.165, .042, 1.165], color: wine },
    { shape: mark, at: [0, .084, 0], size: 1.139, color: foil, glow: .12 },
    { shape: mark, at: [0, .085, 0], size: .693, color: brass },
  );
  const tile = new BoxGeometry(.155, .069, .155);
  for (let i = 0; i < 12; i++) {
    const a = TAU * i / 12;
    pieces.push({ shape: tile, turn: [0, a + Math.PI / 4, 0], at: [.95 * Math.sin(a), .09, .95 * Math.cos(a)], color: ivory });
  }
  return piecesOf(pieces);
}

/** Die-cut cream stock, gilt arch, folded brass hinge. */
function card(raised = false) {
  const { pieces, spark, oval } = paper();
  const edge = [[-.85, -1], [.85, -1], [1, -.85], [1, .59], [.85, .72], [.85, .8],
    [.63, .8], [.53, .976], [0, 1.075], [-.53, .976], [-.63, .8], [-.85, .8], [-.85, .72], [-1, .59], [-1, -.85]];
  const plate = cut(edge);
  for (const [i, color] of [ink, brass, coral, ivory].entries()) {
    const r = [1, .955, .884, .849][i];
    pieces.push({ shape: plate, at: [0, .993, .011 * i], size: [r, r, 1], color });
  }
  for (const s of [-1, 1]) {
    spark(.689 * s, .377, .043, .081, brass);
    spark(.654 * s, 1.491, .043, .071, brass);
    oval(.418 * s, 1.824, .047, .049, .049, foil);
  }
  // A small gilt fan is stamped into the top of each card.
  for (let i = -2; i <= 2; i++) {
    const x = i * .135;
    spark(x, 1.886 - Math.abs(x) * .24, .048, i === 0 ? .081 : .047, i === 0 ? wine : brass);
  }
  // The capes stand on two brass rods so the paper hem clears passing friends.
  if (raised) {
    const rod = new CylinderGeometry(.051, .066, 1.124, 9);
    for (const s of [-1, 1]) {
      pieces.push({ shape: rod, at: [s * .291, -.528, -.038], color: brass });
    }
  }
  const hinge = new CylinderGeometry(.086, .086, .34, 10);
  for (let i = -1; i <= 1; i++) {
    pieces.push({ shape: hinge, at: [.36 * i, .022, .053], turn: [0, 0, Math.PI / 2], color: i ? brass : foil });
  }
  return piecesOf(pieces);
}

function badge(matched: boolean) {
  const { pieces, oval, spark } = paper();
  pieces.push({ shape: scallop(13), size: .52, color: ink });
  oval(0, 0, .015, .478, .478, foil);
  oval(0, 0, .031, .419, .419, matched ? green : "#bd2d55");
  if (matched) {
    pieces.push({ shape: heart(), size: .324, at: [0, 0, .048], color: ivory });
    for (const s of [-1, 1]) {
      spark(s * .582, .244, .04, .154);
      spark(s * .421, .517, .04, .067);
    }
  } else {
    const stroke = new BoxGeometry(.132, .628, .032);
    for (const s of [-1, 1]) pieces.push({ shape: stroke, at: [0, 0, .055], turn: [0, 0, .785 * s], color: ivory });
  }
  return piecesOf(pieces);
}

function createCard(plate: BufferGeometry, long: BufferGeometry, wardrobe: BufferGeometry[], material: Material) {
  const root = new Group(), hinge = new Group(), board = new Mesh(plate, material), item = new Mesh(wardrobe[0], material);
  root.add(hinge); hinge.add(board, item);
  // Keep the illustrated face toward the audience even on the narrow camera.
  board.onBeforeRender = item.onBeforeRender = (_r, _s, camera) => {
    const m = camera.matrixWorld.elements, yaw = Math.atan2(m[8], m[10]);
    if (root.rotation.y !== yaw) { root.rotation.y = yaw; root.updateMatrixWorld(true); }
  };
  return {
    root,
    set(p: Part, i: number, wave: boolean, flying: boolean, k: number, time: number) {
      const slot = Math.floor(i / 2), down = 1 - k;
      root.position.set(...p.pos); root.position.y += .14;
      const arc = flying ? Math.sin(Math.PI * clamp(p.t / Math.max(.01, p.dur))) : 0;
      const flutter = Math.sin(14 * time) * arc;
      const raised = !wave && slot === 1;
      hinge.position.y = raised ? k * 1.037 : 0;
      board.geometry = raised ? long : plate;
      hinge.rotation.set(-.28 - 1.1 * down, 0, flutter * .23);
      hinge.scale.setScalar((wave ? .62 : 1.133) * (1 - down * .42));
      item.geometry = wardrobe[i];
      item.visible = k > .15;
      item.position.set(0, slot === 0 ? (i === 0 ? .778 : .566) : slot === 1 ? 1.659 : .967, slot === 2 ? .452 : .24);
      item.rotation.set(slot === 0 ? .19 : 0, .061 * Math.sin(time * 2), flutter * .1);
      item.scale.setScalar([1.205, 1.15, 1.446][slot] * k);
    },
  };
}

/** Match the cast's smoothing, proportions and interpolation without changing
 * the source model. The clasp, bridge, and brim all have different anchors. */
function createDresser(wardrobe: BufferGeometry[], material: Material) {
  const root = new Group(), pieces = wardrobe.map(geo => new Mesh(geo, material));
  root.name = "worn outfit"; root.add(...pieces);
  let id = -1, flight = 0;
  return {
    root,
    show(b: Boss, actor: Unit, dt: number, alpha: number, time: number, quiet: boolean) {
      const body = bodyOf(actor), info = BODY[body], tall = info?.tall ?? 1.42;
      const small = body === "lamine" || body === "sprinkle";
      const fit = small ? (body === "lamine" ? .741 : .86) : Math.max(.66, Math.min(1.152, .72 * tall));
      const front = small ? (body === "lamine" ? .219 : .31) : Math.min(.881, (info?.thick ?? .46) + .089);
      // Zippy's eyes sit above a long snout. Fit the bridge behind its tip.
      const eyes = body === "zippy" ? 1.406 : tall * (small ? .824 : .778);
      const bridge = body === "zippy" ? .483 : front;
      const lenses = body === "zippy" ? .731 : fit * (small ? .733 : 1);
      const back = (1 - alpha) / 60;
      const speed = Math.hypot(actor.vel[0], actor.vel[2]);
      const yaw = Math.PI - actor.heading;
      root.rotation.y += turn(yaw - root.rotation.y) * (id === actor.id ? 1 - Math.exp(-26 * dt) : 1);
      root.position.set(actor.pos[0] - actor.vel[0] * back, actor.pos[1] - actor.vel[1] * back, actor.pos[2] - actor.vel[2] * back);
      // The children lean from their hips and raise the chin in flight.
      // The other heroes have bespoke body shapes and an upright flight pose.
      const flying = actor.act === "move" || actor.act === "grab";
      const blend = id === actor.id ? 1 - Math.exp(-21 * dt) : 1;
      flight += (Number(flying) - flight) * blend;
      id = actor.id;
      const running = actor.act === "move" ? 1 : Math.min(1, speed / 4);
      const dip = small ? flight * (body === "lamine" ? .314 : .214) : 0;
      const reach = small ? flight * (body === "lamine" ? .578 : .437) : running * .15;
      const tilt = small ? flight * (body === "lamine" ? .42 : .28) : running * .13;
      if (actor.act === "move" || actor.act === "idle")
        root.position.y += Math.sin(time * 2 + ((id * 7919) % 97) / 97 * 6.3) * .042;
      for (const [i, mesh] of pieces.entries()) {
        const slot = Math.floor(i / 2);
        mesh.visible = b.x[`wear${slot}`] === i % 2 + 1;
        if (!mesh.visible) continue;
        const p = b.parts?.[i], pop = p && !quiet ? Math.sin(clamp(p.t / .25) * Math.PI) : 0;
        if (slot === 0) {
          mesh.position.set(0, tall * (small ? .959 : 1.01) - dip, reach);
          mesh.rotation.set(tilt, 0, -.057 - pop * .148);
          mesh.scale.setScalar(fit * (small ? 1 : .87) * (1 + .13 * pop));
        } else if (slot === 1) {
          mesh.position.set(0, tall * .688 - dip * .44, -front * .61 + reach * .64);
          mesh.rotation.x = .327 + running * .573 + (quiet ? 0 : .061 * Math.sin(time * (4 + 11 * running)));
          mesh.scale.setScalar(Math.min(1.14, .76 * tall));
        } else {
          mesh.position.set(0, eyes - dip - bridge * Math.sin(tilt), bridge + reach * .76);
          mesh.rotation.x = tilt;
          mesh.scale.setScalar(lenses * (1 + pop * .1));
        }
      }
    },
  };
}

export function createPads(fine: boolean) {
  const root = new Group(), quiet = typeof matchMedia === "function" && calm();
  const wardrobe = Array.from({ length: 6 }, (_, i) => costume(Math.floor(i / 2), i % 2 + 1, fine));
  const paperMat = matte({ gloss: .21, rim: .24 });
  paperMat.side = DoubleSide;
  const portrait = createPortrait(wardrobe), wearer = createDresser(wardrobe, paperMat);
  const plate = card(), long = card(true), stands = createMany(base(), matte(), 6);
  const cards = Array.from({ length: 6 }, () => createCard(plate, long, wardrobe, paperMat));
  const yes = new Mesh(badge(true), paperMat), no = new Mesh(badge(false), paperMat);
  // Soft-edged amber footlight, and a cut-paper heart turned toward the lens.
  const pool = new Mesh(new CircleGeometry(1, 42).rotateX(-Math.PI / 2), new ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `varying vec2 p;
      void main() {
        p = uv * 2. - 1.;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `varying vec2 p;
      void main() {
        float r = length(p);
        float glow = (1. - smoothstep(.4, 1., r)) * .63;
        float gleam = max(0., 1. - abs(r - .78) * 68.);
        gl_FragColor = vec4(1., .632, .173, glow + .63 * gleam);
        #include <colorspace_fragment>
      }`,
  }));
  pool.renderOrder = 2;
  for (const mark of [yes, no]) mark.onBeforeRender = (_r, _s, camera) => {
    const wobble = mark.rotation.z;
    mark.quaternion.copy(camera.quaternion);
    mark.rotateZ(mark === no ? wobble : 0);
    mark.updateMatrixWorld();
  };
  root.add(...cards.map(c => c.root), stands.mesh, portrait.root, wearer.root, yes, no, pool);
  return {
    root,
    show(state: GameState, dt: number, alpha: number, time: number) {
      const b = state.boss, live = !!b?.parts?.length && !end.has(b.act);
      const parts = b ? b.parts : state.idea?.parts;
      const actor = live && state.units.find(u => u.id === b.x.actor);
      const matched = live && (b.act === "hug" || b.act === "laugh");
      const wrong = live && parts?.find(p => p.act === "wrong");
      const t = quiet ? 0 : time;
      portrait.frame(b, time, quiet);
      wearer.root.visible = !!actor;
      if (actor) wearer.show(b, actor, dt, alpha, time, quiet);
      yes.visible = pool.visible = matched;
      no.visible = !!wrong && !matched && !!actor;
      if (matched) {
        yes.position.set(b.pos[0], b.pos[1] + 3.64 + .115 * Math.sin(t * 6), b.pos[2]);
        yes.scale.setScalar(1.07 + .117 * Math.sin(t * 9));
        pool.position.set(b.pos[0], .04, b.pos[2]);
        pool.scale.setScalar(1.62 + .144 * Math.sin(t * 5));

      } else if (actor && wrong) {
        no.position.set(actor.pos[0], actor.pos[1] + (BODY[bodyOf(actor)]?.tall ?? 1.6) + 1.38, actor.pos[2]);
        no.rotation.set(0, 0, quiet ? 0 : .184 * Math.sin(wrong.t * 10));
      }
      for (const c of cards) c.root.visible = false;
      stands.mesh.visible = !!parts && (!b || live);
      if (!stands.mesh.visible) return;
      stands.show(parts, (p, m, i) => {
        const slot = Math.floor(i / 2);
        if (b && (slot !== b.x.slot || p.act === "matched" || (matched && p.act === "ready"))) return false;
        const used = p.act === "used" || p.act === "wrong" || p.act === "worn";
        const open = used ? Math.max(1 - clamp(p.t / .246), p.dur ? clamp(1 - (p.dur - p.t) / .24) : 0) : 1;
        const item = b ? i : p.id === "hat" ? 0 : p.id === "cape" ? 2 : 4;
        cards[i].root.visible = open > .01;
        if (open > .01) cards[i].set(p, item, !b, b?.act === "gust" && p.pos[1] > .04, fold(open), t);
        const radius = b ? 1 : 1.4 / 1.2;
        m.makeScale(radius, .46 + open * .54, radius);
        m.elements[13] = -p.pos[1];
      });
    },
    dispose() {
      for (const shape of wardrobe) shape.dispose();
      portrait.dispose(); stands.dispose(); plate.dispose(); long.dispose(); paperMat.dispose();
      yes.geometry.dispose(); no.geometry.dispose(); pool.geometry.dispose(); pool.material.dispose();
      root.clear();
    },
  };
}
