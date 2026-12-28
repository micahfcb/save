/** A cut-paper fox models the outfit. Use the same props as the floor and hero.
 * The portrait lives in camera space so the child can compare while turning. */
import { Group, Mesh, ShaderMaterial, type BufferGeometry } from "three";
import type { Boss } from "../../../contract.ts";
import { piecesOf } from "../../bricks/pieces.ts";
import { brass, coral, cut, foil, green, heart, ink, ivory, paper, scallop, TAU, wine } from "./paper.ts";

function fox() {
  const { pieces, oval, spark } = paper();
  const edge = scallop(32);
  for (const [i, color] of [ink, brass, foil, wine, brass, ivory].entries()) {
    const r = [1, .96, .925, .896, .786, .757][i];
    pieces.push({ shape: edge, at: [0, 0, .01 * i], size: [r, r * 1.485, 1], color, bone: i === 3 ? 7 : 0 });
  }
  for (let j = 0; j < 24; j++) {
    const a = TAU * j / 24;
    oval(.818 * Math.sin(a), 1.21 * Math.cos(a), .06, .021, .021, foil);
  }
  const ray = cut([[0, 0], [.1, .978], [-.1, .978]]);
  for (let i = 0; i < 16; i++) {
    pieces.push({ shape: ray, size: [.613, .613, 1], turn: [0, 0, i * TAU / 16], at: [0, 0, .064], color: "#ffd790" });
  }
  const copper = "#e47127", rust = "#963c28", peach = "#ffe2a1";
  oval(0, -.60, .068, .375, .473, rust);
  oval(0, -.60, .069, .335, .432, copper);
  oval(0, -.55, .071, .22, .337, ivory);
  for (const s of [-1, 1]) {
    // Dark tips, a second layer for the fur, then the pale ear lining.
    const ear = cut([[0, .139], [s * .564, .726], [s * .503, .074]]);
    for (const [i, color] of [ink, copper, peach].entries()) {
      pieces.push({ shape: ear, at: [s * [0, .029, .16][i], [.0, 0, .07][i], .073 + i * .003],
        size: [1, .91, .6][i], color });
    }
    oval(s * .157, -.954, .086, .154, .094, ink);
    oval(s * .35, -.442, .09, .109, .182, rust);
    spark(s * .603, -.316, .1, .067, coral);
    spark(s * .555, -.528, .1, .036, wine);
  }
  oval(0, .173, .1, .536, .409, rust);
  oval(0, .182, .103, .506, .381, copper);
  for (const s of [1, -1]) {
    oval(s * .217, .045, .107, .306, .21, ivory);
    oval(s * .387, .077, .108, .088, .038, "#ff9872");
    oval(s * .226, .221, .109, .072, .089, ink);
    oval(s * .21, .252, .111, .024, .029, ivory);
    oval(s * .035, -.034, .115, .047, .051, ink);
    oval(s * .035, -.017, .116, .043, .047, ivory);
  }
  oval(0, .031, .117, .086, .062, ink);
  oval(-.023, .048, .118, .026, .012, ivory);
  // Ribbon folded under the portrait and a small brass lens.
  for (const s of [-1, 1]) {
    const ribbon = cut([[0, -.99], [.63 * s, -1.19], [.466 * s, -1.32], [.498 * s, -1.52], [0, -1.3]]);
    pieces.push({ shape: ribbon, color: coral, at: [0, 0, .124] });
  }
  for (const [i, color] of [ink, brass, wine, ink, "#5fb6bf"].entries()) {
    const radius = [.231, .202, .159, .124, .084][i];
    oval(0, -1.263, .13 + .003 * i, radius, radius, color);
  }
  spark(.046, -1.22, .15, .051, ivory);
  return piecesOf(pieces);
}

function seal() {
  const { pieces, oval } = paper();
  pieces.push({ shape: scallop(14), size: .321, color: ink });
  oval(0, 0, .02, .293, .293, foil);
  oval(0, 0, .04, .257, .257, green);
  pieces.push({ shape: heart(), size: .19, at: [0, 0, .08], color: ivory });
  return piecesOf(pieces);
}

export function createPortrait(wardrobe: BufferGeometry[]) {
  const root = new Group();
  root.name = "fox costume portrait";
  const material = new ShaderMaterial({
    vertexColors: true,
    vertexShader: `
      attribute vec2 aPiece;
      varying vec3 tone;
      varying vec2 paper;
      varying float marbled;
      void main() {
        vec3 p = (modelMatrix * vec4(position, 1.)).xyz;
        vec3 n = normalize(mat3(modelMatrix) * normal);
        tone = color * (.76 + .26 * clamp(dot(n, vec3(-.4,.5,.8)),0.,1.));
        paper = p.xy;
        marbled = step(6.5, aPiece.x);
        float ratio = projectionMatrix[1][1] / projectionMatrix[0][0];
        bool tall = ratio < 1.;
        vec2 size = vec2(1./ratio, 1.) * min(1.,ratio) * (tall ? .25 : .253);
        vec2 origin = vec2(-1. + 1.19 * size.x, tall ? .565 : .078);
        gl_Position = vec4(origin + p.xy * size, -.92 - .045 * p.z, 1.);
      }`,
    fragmentShader: `
      varying vec3 tone;
      varying vec2 paper;
      varying float marbled;
      void main() {
        float wave = sin(paper.y * 36. + sin(20.*paper.x + sin(paper.y*9.) * 4.) * 3.);
        vec3 ink = tone + marbled * vec3(.27,.095,.028) * smoothstep(.5,1.,wave);
        gl_FragColor = vec4(ink, 1.);
        #include <colorspace_fragment>
      }`,
  });
  function add(geo: BufferGeometry) {
    const mesh = new Mesh(geo, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = 10;
    root.add(mesh);
    return mesh;
  }
  const picture = add(fox()), stamp = add(seal());
  const props = wardrobe.map(add);
  for (const [i, prop] of props.entries()) {
    if (i < 2) {
      prop.position.set(0, .518, .314);
      prop.rotation.x = .177;
      prop.scale.setScalar(i === 0 ? 1 : .853);
    } else if (i < 4) {
      prop.position.set(0, -.178, .299);
      prop.scale.setScalar(.826);
    } else {
      prop.position.set(0, .212, .457);
      prop.scale.setScalar(.989);
    }
  }
  return {
    root,
    frame(b: Boss | null, time: number, quiet: boolean) {
      root.visible = !!b?.x.want0 && (b.act === "enter" || b.act === "wait" || b.act === "show" ||
        b.act === "gust" || b.act === "fetch" || b.act === "hug" || b.act === "laugh");
      if (!b || !root.visible) return;
      const matched = b.act === "hug" || b.act === "laugh";
      stamp.visible = matched;
      stamp.position.set(0, -1.222, .51);
      stamp.scale.setScalar(quiet ? 1 : 1 + .085 * Math.sin(9 * time));
      const active = 2 * b.x.slot + b.x[`want${b.x.slot}`] - 1;
      for (const [i, prop] of props.entries()) {
        const slot = Math.floor(i / 2);
        prop.visible = b.x[`want${slot}`] === (i % 2) + 1;
        prop.rotation.z = i === active && !matched && !quiet ? .062 * Math.sin(time * 4.58) : 0;
      }
    },
    dispose() {
      picture.geometry.dispose(); stamp.geometry.dispose(); material.dispose(); root.clear();
    },
  };
}
