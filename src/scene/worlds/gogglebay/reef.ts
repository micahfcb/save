/** The swim school sits on glazed tiles in a reef, with bright floats at its edges. */
import {
  BoxGeometry, CapsuleGeometry, CatmullRomCurve3, CircleGeometry,
  CylinderGeometry, Group, Mesh, RingGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";

const FLAT = [-Math.PI / 2, 0, 0] as const;
const GOLD = "#d5c28c", CREAM = "#d0f1ed", DEEP = "#184c67", MINT = "#70c6c5";
const PALETTE = ["#226d88", "#287a90", "#27778c", "#2a7887", "#2e7c94", "#26718b", "#29778c"];
const DOT = "#acf0e4";

function causticFinish(fine: boolean) {
  const mat = matte({ gloss: 0.29, tight: 27, rim: 0.18 });
  const compile = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => `Bay tile caustics ${fine}`;
  mat.onBeforeCompile = (shader, renderer) => {
    compile.call(mat, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace("//@surface", `
      vec2 b = vW.xz * .73;
      float time = uTime * .29;
      float k = sin(b.x * 2.04 + time + sin(b.y * 1.73 - time))
        + cos(b.y * 1.72 - time * 1.17 + sin(b.x * 1.14 + time * 1.31));
      float m = sin(b.y * 3.15 + .7 * cos(b.x * 2.1 + time) + .65 * time);
      float l = ${fine ? "smoothstep(.21,.69,m)" : ".6"} * (1. - smoothstep(.026,.155,abs(k - .17)));
      float poolDepth = 1. - smoothstep(15.2,25.,length(vW.xz));
      albedo *= .9 + poolDepth * .13;
      albedo += vec3(.041,.104,.115) * l * poolDepth;
      shine *= .65 + .45 * l;
    `);
  };
  return mat;
}

function poolFloor(fine: boolean, radius: number) {
  const p: Piece[] = [], n = fine ? 96 : 60, tile = new BoxGeometry();
  const plate = new CircleGeometry(1, n), outline = new RingGeometry(0.985, 1, n);
  p.push(
    { shape: plate, at: [0, -0.05, 0], size: [68, 68, 1], turn: FLAT, color: "#155267" },
    { shape: plate, at: [0, 0.006, 0], size: [radius + 0.38, radius + 0.38, 1], turn: FLAT, color: "#569aa4" },
    { shape: outline, at: [0, 0.031, 0], size: [radius + 0.36, radius + 0.36, 1], turn: FLAT, color: "#afd2c9" },
    { shape: outline, at: [0, 0.031, 0], size: [radius - 0.07, radius - 0.07, 1], turn: FLAT, color: "#70aeb6" },
  );
  const unit = 1.71;
  for (let j = -12; j <= 12; j++) {
    for (let i = -12; i <= 12; i++) {
      const x = unit * i + (j % 2) * 0.16, z = unit * j;
      if (Math.hypot(x,z) > radius - 1.5) continue;
      const n = Math.abs(i * i * 5 + j * j * 3 + i * j + j * 7) % PALETTE.length;
      p.push({ shape: tile, at: [x, 0.012, z], size: [unit - 0.039, 0.013, unit - 0.034], color: PALETTE[n] });
    }
  }
  // Wide swim lines suggest the pool without drawing any routes for the player.
  for (const side of [-1,1]) {
    const x = side * 9.32;
    p.push({ shape: tile, at: [x, 0.035, -0.25], size: [0.12, 0.017, 21.8], color: "#82b5ad" },
      { shape: tile, at: [x + side * 0.22, 0.036, -0.25], size: [0.043, 0.016, 21.8], color: "#5fa3a7" });
    for (let j = 0; j < 9; j++) {
      const z = -10.6 + j * 2.62;
      p.push({ shape: tile, at: [x, 0.052, z], size: [0.28, 0.025, 0.2], color: "#d7dac2" });
    }
  }
  const fan = new RingGeometry(0.94, 1, n, 1, 0, Math.PI * 1.34);
  for (const [i, r] of [2.65, 3.28, 4.0].entries()) {
    p.push({ shape: fan, at: [0, 0.039 + i * 0.002, -9.65], size: [r, r, 1], turn: [-Math.PI / 2, 0, 0.65 + i * 0.14], color: ["#498e9d", "#5299a7", "#418292"][i] });
  }
  const mesh = new Mesh(piecesOf(p), causticFinish(fine));
  mesh.name = "Glazed pool floor and moving caustics";
  return mesh;
}

const offset = (s: Solid, x: number, y: number, z: number): V3 => {
  const a = -s.turn;
  return [s.pos[0] + Math.cos(a) * x + Math.sin(a) * z, s.pos[1] + y, s.pos[2] + Math.cos(a) * z - Math.sin(a) * x];
};

function poolFurniture(fine: boolean, solids: readonly Solid[]) {
  const n = fine ? 28 : 16, p: Piece[] = [], cube = new BoxGeometry(), ball = new SphereGeometry(1, n, fine ? 17 : 10);
  const round = new CylinderGeometry(1, 1, 1, n), ring = new TorusGeometry(1, 0.073, 8, n);
  const ornament = new TorusGeometry(1, 0.25, 8, n);
  for (const [i, solid] of solids.entries()) {
    if (solid.shape.kind === "round") {
      const r = solid.shape.r, [x, , z] = solid.pos;
      const orange = i % 2 === 0;
      p.push(
        { shape: round, at: [x, 0.12, z], size: [r * 0.86, 0.23, r * 0.86], color: "#347990" },
        { shape: ball, at: [x, 0.72, z], size: [r, 0.71, r], color: orange ? "#dba56c" : "#65adbc" },
        { shape: ring, at: [x, 0.61, z], size: [r * 0.932, r * 0.932, 0.75], turn: FLAT, color: "#d5f3ed" },
        { shape: ring, at: [x, 0.82, z], size: [r * 0.949, r * 0.949, 0.62], turn: FLAT, color: orange ? "#f1ce9a" : "#95d7dd" },
        { shape: ball, at: [x, 1.26, z], size: [0.53, 0.22, 0.53], color: "#bfdedb" },
      );
      continue;
    }
    const { w, d } = solid.shape, h = solid.h, turn = [0, -solid.turn, 0] as const;
    p.push(
      { shape: cube, at: offset(solid, 0, h / 2, 0), size: [w, h - 0.19, d], color: i % 2 ? "#317d92" : "#2a6f88", turn },
      { shape: cube, at: offset(solid, 0, 0.27, 0), size: [w + 0.08, 0.54, d + 0.055], color: DEEP, turn },
      { shape: cube, at: offset(solid, 0, h - 0.33, 0), size: [w + 0.105, 0.22, d + 0.075], color: GOLD, turn },
      { shape: cube, at: offset(solid, 0, h - 0.165, 0), size: [w + 0.15, 0.20, d + 0.09], color: CREAM, turn },
    );
    const front = d / 2 + 0.025;
    if (solid.look === "wall") {
      const port = offset(solid, 0, h * 0.58, front + 0.055);
      p.push(
        { shape: ball, at: port, size: [0.89, 1.05, 0.075], color: "#123e5d", turn },
        { shape: ring, at: port, size: [0.91, 1.08, 0.73], color: "#9ccdcc", turn },
        { shape: ball, at: offset(solid, -0.29, h * 0.64, front + 0.148), size: [0.11, 0.37, 0.035], color: "#74d8d9", turn, glow: 0.08 },
      );
      for (const side of [-1,1]) {
        p.push({ shape: cube, at: offset(solid, side * (w / 2 - 0.27), h * 0.5, front), size: [0.155, h - 0.77, 0.15], color: MINT, turn });
      }
    } else {
      p.push(
        { shape: ornament, at: offset(solid, 0, h * 0.585, front + 0.1), size: [0.59, 0.59, 0.56], color: "#f0c384", turn },
        { shape: ring, at: offset(solid, 0, h * 0.585, front + 0.17), size: [0.625, 0.625, 0.54], color: CREAM, turn },
      );
    }
  }
  const mesh = new Mesh(piecesOf(p), matte({ gloss: 0.35, tight: 24, rim: 0.38, see: true }));
  mesh.name = "Brass tile walls, portholes and buoys";
  return mesh;
}

function reef(fine: boolean) {
  const p: Piece[] = [], n = fine ? 17 : 9, rock = new SphereGeometry(1, n, fine ? 11 : 6);
  const petal = new SphereGeometry(1, fine ? 13 : 8, 7), tube = new CylinderGeometry(0.8, 1, 1, n);
  const sponge = new TorusGeometry(0.86, 0.21, 7, n);
  // Outside the play floor the reef makes a silhouette around the water.
  for (let i = 0; i < 19; i++) {
    const angle = (i / 18 - 0.5) * Math.PI * 1.66, radius = 23.2 + 1.1 * Math.sin(i * 3.1);
    const x = Math.sin(angle) * radius, z = -Math.cos(angle) * radius;
    const h = 1.12 + 2.51 * (0.5 + 0.5 * Math.sin(i * 2.62));
    p.push(
      { shape: rock, at: [x, 0.49, z], size: [2.47, 1.82, 2.31], color: i % 2 ? "#29647d" : "#2d5b7a" },
      { shape: rock, at: [x + 0.64, 0.45, z + 0.48], size: [1.37, 1.19, 1.41], color: "#3c7886" },
    );
    if (i % 3 === 1) {
      for (let j = 0; j < 5; j++) {
        const a = 0.84 * j + i, h0 = h * (0.57 + 0.13 * j), sx = x + 0.75 * Math.cos(a), sz = z + 0.66 * Math.sin(a);
        const dye = j % 2 ? "#c8769e" : "#af6aa5", rim = j % 2 ? "#efa4b7" : "#d991c3";
        p.push({ shape: tube, at: [sx, 0.78 + h0 / 2, sz], size: [0.38, h0, 0.39], turn: [0, 0, 0.17 * Math.sin(j)], color: dye });
        p.push({ shape: sponge, at: [sx, 0.80 + h0, sz], size: [0.445, 0.43, 0.37], turn: FLAT, color: rim });
        p.push({ shape: rock, at: [sx, 0.78 + h0, sz], size: [0.28, 0.047, 0.28], color: "#694478" });
      }
      continue;
    }
    for (let j = 0; j < 4; j++) {
      const width = 0.09 + 0.014 * j, h0 = h * (1 + 0.21 * j), side = j % 2 ? -1 : 1;
      const pts = [
        new Vector3(x + 0.44 * (j - 1.5), 0.77, z + 0.29 * (j - 1.5)),
        new Vector3(x + 0.53 * (j - 1.5) + 0.31 * side, h0 * 0.48, z + 0.31),
        new Vector3(x + 0.68 * (j - 1.5) - 0.19 * side, h0 * 0.77, z - 0.13),
        new Vector3(x + 0.82 * (j - 1.5) + 0.39 * side, h0 + 0.51, z + 0.51),
      ];
      p.push({ shape: new TubeGeometry(new CatmullRomCurve3(pts), fine ? 15 : 8, width, fine ? 7 : 5), color: "#5facad" });
      for (let k = 1; k <= 3; k++) {
        const f = pts[k], turn = [0, 0.31 * Math.sin(i+j), (k % 2 ? 1 : -1) * (0.58 + 0.21 * side)] as const;
        p.push({ shape: petal, at: [f.x + 0.17 * side, f.y - 0.23, f.z], size: [0.18, 0.68, 0.063], turn, color: (i + k) % 2 ? "#44829d" : "#62acac" });
      }
    }
  }
  const kelp = new Mesh(piecesOf(p), matte({ gloss: 0.26, rim: 0.37 }));
  kelp.name = "Lavender coral and tall sea grass";
  return kelp;
}

function floatLine(fine: boolean) {
  const p: Piece[] = [], n = fine ? 21 : 12, ball = new SphereGeometry(1, n, fine ? 12 : 7);
  const edge = new TorusGeometry(1, 0.098, 7, n);
  const metal = new CapsuleGeometry(0.073, 0.33, 4, 8);
  for (const side of [-1, 1]) {
    const line: Vector3[] = [];
    for (let i = 0; i <= 12; i++) {
      const x = (8.2 + i * 0.67) * side, z = -14 + i * 0.39, y = 0.65 + 0.12 * Math.sin(i * 0.7);
      line.push(new Vector3(x, y, z));
      p.push(
        { shape: ball, at: [x,y,z], size: [0.293, 0.29, 0.285], color: i % 3 ? "#b9e5de" : "#f1b58d" },
        { shape: edge, at: [x,y,z], size: [0.279, 0.274, 0.28], turn: [0, 1.13, 0], color: i % 3 ? "#68a3a9" : "#c77b84" },
      );
    }
    p.push({ shape: new TubeGeometry(new CatmullRomCurve3(line), fine ? 32 : 16, 0.037, 5), color: "#82b1a8" });
    // Brass ladder bends back towards the pool wall.
    const x = side * 6.35, z = -15.65, tube = (cx: number) => new TubeGeometry(new CatmullRomCurve3([
      new Vector3(cx, 0.13, z + 0.96), new Vector3(cx, 1.56, z + 0.95), new Vector3(cx, 2.11, z + 0.58),
      new Vector3(cx, 2.19, z + 0.12), new Vector3(cx, 1.58, z - 0.17),
    ]), fine ? 27 : 14, 0.081, fine ? 10 : 6);
    p.push({ shape: tube(x - 0.32), color: "#b9d2de" }, { shape: tube(x + 0.32), color: "#b9d2de" });
    for (let j = 0; j < 4; j++) {
      p.push({ shape: metal, at: [x, 0.29 + j * 0.37, z + 0.94], size: [1,1.48,1], turn: [0, 0, Math.PI / 2], color: DOT });
    }
  }
  const mesh = new Mesh(piecesOf(p), matte({ gloss: 0.49, tight: 29, rim: 0.31 }));
  mesh.name = "Swim-lane floats and ladders";
  return mesh;
}

/** Tall coral beyond the school frames the reef without covering the training lanes. */
function coralSkyline(fine: boolean) {
  const p: Piece[] = [], n = fine ? 16 : 9, rock = new SphereGeometry(1, n, fine ? 11 : 6);
  const column = new CylinderGeometry(0.89, 1, 1, n), wrap = new TorusGeometry(1, 0.13, 7, n);
  for (const side of [-1,1]) {
    const c = side * 10.7, z = -26.8;
    p.push(
      { shape: rock, at: [c, -0.18, z], size: [4.3, 1.56, 3.86], color: "#286779" },
      { shape: rock, at: [c+side*4.3, 0.44, z+0.5], size: [3.72, 2.04, 3.08], color: "#2e7187" },
      { shape: rock, at: [c+side*8.6, -0.06, z+3.3], size: [4.21, 1.85, 3.23], color: "#2e6e84" },
    );
    for (const [j,x] of [c - 2.7,c + 2.7].entries()) {
      p.push(
        { shape: column, at: [x, 2.44, z], size: [0.67, 4.7, 0.67], color: j ? "#4d8396" : "#448496" },
        { shape: column, at: [x, 0.55, z], size: [0.82, 0.61, 0.82], color: "#65a2ac" },
        { shape: column, at: [x, 4.56, z], size: [0.83, 0.44, 0.78], color: "#70b3b2" },
        { shape: wrap, at: [x, 4.79, z], size: [0.68, 0.68, 0.37], turn: FLAT, color: "#9bbeb4" },
      );
    }
    const archPoints: Vector3[] = [];
    for (let j=0;j<=8;j++) {
      const a=j * Math.PI/8, x=c+2.7*Math.cos(a), y=4.65+2.39*Math.sin(a);
      archPoints.push(new Vector3(x,y,z));
      if (j > 0 && j < 8) p.push({ shape: rock, at: [x,y,z+0.35], size: [0.20,0.395,0.225], turn: [0,0,a], color: "#5e949e" });
    }
    p.push({ shape: new TubeGeometry(new CatmullRomCurve3(archPoints), fine ? 32 : 17, 0.53, fine ? 12 : 7), color: "#548c9a" });

    for (let j=0;j<3;j++) {
      const x=c+side*(4.9+j*3.1), zz=z+2.9-j*1.3, h=4.75+j*0.89;
      const dye = j%2 ? "#bd768d" : "#a073a7", light = j%2 ? "#e195a3" : "#bc99c7";
      const stem=new CatmullRomCurve3([new Vector3(x,0.28,zz),new Vector3(x+side*0.27,h*.41,zz),new Vector3(x+side*0.58,h*.81,zz-.31),new Vector3(x+side*0.87,h+.5,zz-.08)]);
      p.push({shape:new TubeGeometry(stem,fine?20:11,.25,fine?10:6),color:dye});
      for(let k=0;k<5;k++){
        const sign=k%2?-1:1, base=stem.getPoint(0.24+k*.125), span=(1.14+.17*k)*sign, rise=1.59-.12*k;
        const tip=new Vector3(base.x+span,base.y+rise,zz-.3*sign);
        const branch=new CatmullRomCurve3([base,new Vector3(base.x+span*.62,base.y+rise*.39,base.z),tip]);
        p.push({shape:new TubeGeometry(branch,fine?13:7,.147-k*.009,7),color:k%2?dye:light},
          {shape:rock,at:[tip.x,tip.y,tip.z],size:[.132,.171,.132],color:light});
      }
    }
  }
  for (const [i,x] of [-7.35,-4.6,4.8,7.4].entries()) {
    const z = -30.4 + (i%2)*0.58, h=5.6+(i%2)*2.15;
    const c=new CatmullRomCurve3([new Vector3(x,0,z),new Vector3(x-.81,h*.35,z+.25),new Vector3(x+.09,h*.69,z-.48),new Vector3(x+.79,h,z)]);
    p.push({shape:new TubeGeometry(c,fine?18:10,.119,6),color:"#428e92"});
    for (let j=1;j<7;j++) {
      const q=c.getPoint(j/7), side=j%2?-1:1, a=side*.61;
      p.push({shape:rock,at:[q.x+side*.22,q.y-.38,q.z-.26],size:[.193,.95,.084],turn:[0,.35,a],color:j%2?"#4b98a0":"#64a6a5"});
    }
  }
  const mesh=new Mesh(piecesOf(p),matte({gloss:0.19,rim:0.22}));
  mesh.name="Sunken arches and branching coral gardens";
  return mesh;
}

export function makeReef(spec: WorldSpec, fine: boolean) {
  const root = new Group(), drawing = [poolFloor(fine, spec.radius), poolFurniture(fine, spec.solids), reef(fine), floatLine(fine), coralSkyline(fine)];
  root.name = "Goggle Bay swimming school";
  root.add(...drawing);
  return { root, clear() { for (const m of drawing) { m.geometry.dispose(); m.material.dispose(); } root.clear(); } };
}
