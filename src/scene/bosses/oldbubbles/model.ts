/** A painted koi. Coordinates are in metres from the ground, facing +Z. */
import { BufferAttribute, BufferGeometry, Shape, ExtrudeGeometry, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { pigments, outline, paper, vertex } from "./ink.ts";
import { createFace, FACE } from "../../bricks/face.ts";
import { jointed, piecesOf, type Piece } from "../../bricks/pieces.ts";

type Point = [number, number, number];
export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, tail: 7, beard: 8, dorsal: 9 } as const;
export const JOINT = [
  [0, 1.22, 0], [0, 1.36, .27], [.56, 1.17, .08], [-.56, 1.17, .08],
  [.325, .63, .08], [-.325, .63, .08], [0, 1.62, -.54], [0, 1.38, -.86],
  [0, 1.13, .81], [0, 1.94, -.18],
] as const;
export const TALL = 2.50, JOINTS = JOINT.length + FACE;
export const HOOK = [0, 1.23, .98] as const;
export const PAINT = {
  orange: "#ff7032", red: "#df3244", gold: "#ffc658", ivory: "#fff3ce", silk: "#fff9eb",
  shadow: "#92c8c6", jade: "#1bb9a0", teal: "#16536b", ink: "#172440", plum: "#762755",
};
const { orange, red, gold, ivory, silk, shadow, jade, teal, ink, plum } = PAINT;

export function face(fine = true) {
  const f = createFace({
    first: JOINT.length, at: [0, 1.55, .736], eye: .223, apart: .277, long: 1.05,
    skin: "#ee5430", white: silk, dark: ink, brow: ivory, fine: false,
    mouth: { down: .32, wide: .202, out: .225, color: "#421934" },
  });
  // Replace the stock round brows and simplify the tiny facial details on low.
  f.pieces = f.pieces.filter(piece => {
    const part = piece.bone! - JOINT.length;
    if (part === 6 || part === 7) return false;
    if (part === 4 || part === 5) piece.shape.scale(1.038, 1.025, 1.032);
    if (!fine) {
      const glint = piece.glow === .4;
      if (part < 4 || part === 8) piece.shape = new SphereGeometry(1, glint ? 4 : 7, glint ? 3 : 5);
      if (part === 9) piece.shape = new TorusGeometry(1, .14, 4, 8, Math.PI * .72);
    }
    return true;
  });
  // Ivory eyebrows are swept into points with a second dark ink stroke underneath.
  for (const side of [-1, 1]) {
    const brow = JOINT.length + (side > 0 ? 6 : 7);
    const points: Point[] = [[-.19 * side, -.013, -.069], [.04 * side, -.018, -.061], [.25 * side, .048, -.158], [.39 * side, .15, -.292]];
    f.pieces.push({ shape: stroke(points, [.041, .086, .074, .002], "y", 1.33, fine), bone: brow, color: ivory });
    f.pieces.push({ shape: stroke(points, [.006, .047, .041, .002], "y", .5, fine), bone: brow, at: [0, -.066, .054], color: ink });
  }
  return f;
}

/** A closed brush stroke with a tapered profile. Width and depth vary independently.
 * The major axis follows the curve so that each fin curls in three dimensions. */
function stroke(path: Point[], widths: number[], axis: "x" | "y" | "z", thick: number, fine: boolean) {
  const vertices: number[] = [], indices: number[] = [], across = new Vector3(), depth = new Vector3();
  const sides = fine ? 7 : 4, guide = new Vector3(Number(axis === "x"), Number(axis === "y"), Number(axis === "z"));
  const v = new Vector3(), along = new Vector3();
  path.forEach((p, i) => {
    along.fromArray(path[Math.min(path.length - 1, i + 1)]).sub(v.fromArray(path[Math.max(i - 1, 0)])).normalize();
    depth.crossVectors(along, guide).normalize(); across.crossVectors(depth, along).normalize();
    for (let j = 0; j < sides; j++) {
      const a = j * 2 * Math.PI / sides;
      v.fromArray(p).addScaledVector(across, widths[i] * Math.cos(a)).addScaledVector(depth, widths[i] * thick * Math.sin(a));
      vertices.push(v.x, v.y, v.z);
      if (!i) continue;
      const near = i * sides + j, far = i * sides + (j + 1) % sides;
      indices.push(near - sides, far - sides, near, near, far - sides, far);
    }
  });
  const end = (path.length - 1) * sides;
  for (let i = 1; i < sides - 1; i++) indices.push(0, i + 1, i, end, end + i, end + i + 1);
  return surface(vertices, indices);
}
function surface(vertices: number[], indices: number[]) {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(vertices), 3));
  g.setIndex(indices); g.computeVertexNormals();
  return g;
}

/** Each station describes the changing cross section from tail to nose. */
type Station = [z: number, centre: number, radius: number, height: number];
function hull(stations: Station[], fine: boolean) {
  const vertices: number[] = [], indices: number[] = [], sides = fine ? 22 : 12;
  const bend = (n: number) => Math.sign(n) * Math.pow(Math.abs(n), .83);
  stations.forEach(([z, centre, radius, height], i) => {
    for (let j = 0; j < sides; j++) {
      const a = j * 2 * Math.PI / sides;
      vertices.push(radius * bend(Math.cos(a)), centre + height * bend(Math.sin(a)), z);
      if (!i) continue;
      const a0 = i * sides + j, a1 = i * sides + (j + 1) % sides;
      indices.push(a0 - sides, a1 - sides, a0, a0, a1 - sides, a1);
    }
  });
  return surface(vertices, indices);
}
/** The patches and the scale lines live on the fish, so they follow each turn
 * without swimming across the surface. Only the two hulls receive this wash. */
const PIGMENT = .75;
export function fishMaterial() {
  const rig = jointed(JOINTS, { rim: .052, gloss: .061, tight: 22 });
  const turned = { value: 0 }, cracked = { value: 0 }, compile = rig.material.onBeforeCompile;
  rig.material.onBeforeCompile = function (s, renderer) {
    compile.call(this, s, renderer);
    s.uniforms.uTurned = turned; s.uniforms.uCrack = cracked;
    s.vertexShader = s.vertexShader.replace("void main() {", vertex);
    s.fragmentShader = s.fragmentShader.replace("void main() {", paper + "uniform float uTurned, uCrack; void main() {")
      .replace("float spec = pow", pigments + `
        if (vGlow > .7) {
          float belly=smoothstep(.88,1.18,q.y+.12*q.z+.10*bloom);
          vec3 saffron=mix(vec3(1.,.396,.045),vec3(.91,.057,.023),smoothstep(1.04,1.83,q.y+.26*bloom));
          vec3 wash=mix(vec3(.98,.79,.56),saffron,belly);
          float cap=length(vec2(q.x+.102,q.z-.503)*vec2(1.,.87))+.039*bloom+.017*dry;
          float band=abs(q.z+.19+.24*q.x+.073*bloom);
          wash=mix(wash,vec3(.995,.88,.724),1.-smoothstep(.13,.165,band));
          float crown=smoothstep(1.51,1.83,q.y+.095*bloom+.06*water);
          wash=mix(wash,mix(vec3(1.,.93,.738),vec3(.855,.018,.036),1.-smoothstep(.29,.334,cap)),crown);
          wash*=1.-.41*crown*(1.-smoothstep(.009,.031,abs(cap-.305)));
          float cheek=distance(vec2(abs(q.x),q.y),vec2(.61,1.27))+.034*water;
          if(q.z>.19) wash=mix(wash,vec3(.994,.035,.036),1.-smoothstep(.139,.173,cheek));
          float blot=distance(q.yz,vec2(1.61,-.41))+.052*bloom;
          wash=mix(wash,vec3(.012,.051,.094),1.-smoothstep(.195,.25,blot));
          // Staggered arcs in the flanks fade into the paper at the belly.
          vec2 uv=vec2(q.y*5.8,q.z*5.3); uv.x+=.5*mod(floor(uv.y),2.);
          float arc=abs(length(vec2(fract(uv.x)-.5,fract(uv.y)*.71))-.56);
          float paint=1.-smoothstep(.008,.06+fwidth(arc),arc);
          wash*=1.-.22*paint*smoothstep(.6,1.17,abs(q.x)+.51)*step(q.z,.22);
          outgoingLight=wash*(light*.83+.104)*(.99+.075*bloom);
        }
        if(uTurned>.001){
          outgoingLight=mix(outgoingLight,outgoingLight.gbr*vec3(.84,.33,1.15),uTurned*.675);
          if(vJoint<1.5 || abs(vJoint-7.)<.1) {
            float band=abs(q.y-1.56-.076*abs(q.x));
            outgoingLight=mix(outgoingLight,vec3(.046,.012,.093)*(.78+light),uTurned*(1.-smoothstep(.212,.236,band)));
          }
        }
        if(uCrack>.01 && q.z<-.58 && q.y>.65 && q.y<1.31) {
          float z=abs(q.x-.145+.111*(abs(fract(q.y*3.14)-.5)*4.-1.));
          outgoingLight=mix(outgoingLight,vec3(.005,.001,.021),uCrack*(1.-smoothstep(.035,.059,z)));
        }
        float spec = pow`).replace("float edge = pow", outline);
  };
  rig.material.customProgramCacheKey = () => "Old Bubbles ink";
  return { ...rig, turned, cracked };
}
export function draw(fine: boolean, hero = false): BufferGeometry {
  const p: Piece[] = [], bead = new SphereGeometry(1, fine ? 10 : 6, fine ? 6 : 4);
  const strokeOf = (bone: number, color: string, path: Point[], widths: number[],
      axis: "x" | "y" | "z" = "y", aspect = .42, mirror = 1) =>
    p.push({ bone, color, shape: stroke(path.map(([x,y,z]) => [mirror*x, y, z]), widths, axis, aspect, fine) });
  const spot = (bone: number, color: string, at: Point, size: Point, angle = 0) =>
    p.push({ shape: bead, bone, color, at, size, turn: [0, 0, angle] });

  p.push({ bone: J.body, color: orange, glow: PIGMENT, shape: hull([
    [-1.16, 1.44, 0, 0], [-1.09, 1.42, .178, .192], [-.78, 1.32, .351, .46],
    [-.43, 1.29, .611, .649], [-.18, 1.304, .679, .74], [.12, 1.312, .653, .662], [.30, 1.33, 0, 0],
  ], fine) });
  p.push({ bone: J.head, color: orange, glow: PIGMENT, shape: hull([
    [-.39, 1.33, 0, 0], [-.23, 1.348, .53, .49], [.015, 1.36, .728, .705],
    [.32, 1.358, .786, .745], [.574, 1.362, .707, .636], [.704, 1.363, .591, .46],
    [.837, 1.302, .394, .253], [.884, 1.237, .226, .143], [.89, 1.222, 0, 0],
  ], fine) });
  // A vermilion dorsal fan, each ray tapering into a dry brush tip.
  for (let i = 0; i < (fine ? 4 : 3); i++) {
    const z = .24 - .185 * i, y = 2.51 - i * .11;
    strokeOf(J.dorsal, i % 2 ? red : orange,
      [[0, 1.81, z], [0, y - .38, z - .14], [0, y - .145, z - .276], [.04, y, z - .402]],
      [.17, .18, .13, .001], "z", .46);
  }
  const bill = new TorusGeometry(.211, .051, fine ? 7 : 4, fine ? 24 : 12);
  p.push({ shape: bill, bone: J.head, color: "#ff9162", at: [0,1.23,.924], size: [1.13,.715,.91] });
  // The central tuft trails the two outer forks by a separate hinge.
  strokeOf(J.beard, shadow, [[0, 1.186, .803], [0, .917, .902], [0, .672, .814], [.085, .375, .758]],
    [.27, .314, .201, .002], "x", .52);
  strokeOf(J.beard, silk, [[0, 1.143, .823], [0, .941, .945], [.024, .688, .904], [.085, .413, .782]],
    [.23, .23, .149, .001], "x", .64);

  for (const s of [-1,1]) {
    const fin = s > 0 ? J.armL : J.armR, leg = s > 0 ? J.legL : J.legR;
    const brush = (bone: number, color: string, pts: Point[], widths: number[], axis: "x" | "y" | "z" = "y", thick = .45) =>
      strokeOf(bone, color, pts, widths, axis, thick, s);

    // Broad caudal fan. A dark ink edge, an ivory vein, then a flame of orange.
    brush(J.tail, ink, [[.00,1.428,-.949],[.185,1.48,-1.164],[.565,1.66,-1.37],[.769,1.96,-1.45],[.978,2.38,-1.52]],
      [.164,.233,.342,.248,.002], "y", .45);
    brush(J.tail, red, [[.01,1.456,-.921],[.212,1.514,-1.132],[.544,1.682,-1.35],[.748,1.994,-1.445],[.963,2.354,-1.515]],
      [.14,.222,.292,.224,.002], "y", .65);
    brush(J.tail, orange, [[.026,1.37,-.995],[.255,1.354,-1.24],[.629,1.399,-1.43],[1.058,1.92,-1.62]],
      [.113,.207,.232,.001], "y", .61);
    brush(J.tail, ivory, [[.09,1.47,-1.15],[.311,1.528,-1.386],[.544,1.695,-1.537],[.751,1.972,-1.605]],
      [.008,.066,.052,.002], "y", .56);
    // Pectoral fins open in a fan of lacquer, paper and dark blue ink.
    brush(fin, teal, [[.528,1.249,.027],[.832,1.264,.025],[1.151,1.034,-.095],[1.319,.689,-.254]],
      [.136,.251,.268,.002], "y", .535);
    brush(fin, red, [[.565,1.247,.127],[.825,1.279,.104],[1.149,1.092,-.014],[1.383,.889,-.159]],
      [.105,.213,.20,.002], "y", .54);
    brush(fin, orange, [[.615,1.144,.148],[.872,1.062,.149],[1.08,.791,.011],[1.151,.479,-.158]],
      [.104,.193,.146,.002], "x", .51);
    brush(fin, ivory, [[.606,1.222,.149],[.879,1.287,.213],[1.077,1.213,.132],[1.263,1.044,.024]],
      [.018,.047,.053,.002], "y", .37);
    // Sideburns sweep into long, upturned whiskers.
    brush(J.beard, ivory, [[.152,1.134,.804],[.316,.98,.84],[.35,.79,.731],[.252,.614,.609]],
      [.114,.169,.09,.001], "x", .57);
    brush(J.head, teal, [[.138,1.241,.927],[.345,1.178,.946],[.602,1.043,.857],[.784,1.093,.721],[.943,1.283,.609]],
      [.035,.093,.075,.052,.003]);
    brush(J.head, silk, [[.138,1.274,.937],[.345,1.211,.972],[.602,1.087,.897],[.782,1.126,.742],[.94,1.28,.621]],
      [.036,.091,.063,.042,.003]);
    if (fine) spot(J.head, plum, [.115*s,1.37,.862], [.033,.022,.024]);
    if (fine) spot(J.head, "#fd9b6c", [.501*s,1.278,.687], [.118,.051,.076], .25*s);
    // Jade house slippers with cream cuffs and a pink lotus on each toe.
    spot(leg, red, [.327*s,.492,.056], [.105,.273,.102]);
    spot(leg, ink, [.361*s,.081,.233], [.283,.082,.435]);
    spot(leg, jade, [.361*s,.192,.231], [.278,.19,.43]);
    if (fine) spot(leg, teal, [.355*s,.337,.039], [.201,.058,.201]);
    p.push({ shape: new TorusGeometry(.17,.046,fine ? 6 : 4,fine ? 16 : 8), bone:leg, color:ivory,
      at:[.355*s,.347,.031], turn:[Math.PI/2,0,0] });
    spot(leg,"#fc77a5",[.368*s,.327,.487],[.122,.091,.13]);
    spot(leg,gold,[.368*s,.403,.502],[.057,.053,.055]);
  }
  p.push(...face(fine).pieces);
  if (hero) suit(p, fine);
  return piecesOf(p);
}

function suit(p: Piece[], fine: boolean) {
  const star = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, radius = i % 2 ? .49 : 1;
    const x = Math.sin(a) * radius, y = Math.cos(a) * radius;
    if (i) star.lineTo(x, y); else star.moveTo(x, y);
  }
  star.closePath();
  const badge = new ExtrudeGeometry(star, { depth: .16, bevelEnabled: fine, bevelThickness: .045, bevelSize: .061, bevelSegments: 1 });
  const cape = (color: string, x: number, z: number, end: number) => p.push({
    shape: stroke([[0,1.64,-.47],[.12,1.23,-.782],[x,.79,z],[x-.019,end,z-.15]], [.356,.48,.645,.634], "x", .121, false),
    color, bone: J.cape,
  });
  cape(ink, .09, -.964, .342);
  cape("#dd1551", .09, -1.01, .409);
  p.push({ bone: J.cape, shape: badge, color: gold, at: [.105,.805,-1.159], turn: [0,Math.PI,0], size: [.329,.329,.33], glow: .16 });
  p.push({ bone: J.beard, shape: badge, color: gold, at: [0,.752,1.015], size: [.204,.207,.24], glow: .14 });
}
