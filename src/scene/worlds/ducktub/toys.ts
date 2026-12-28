/** Patched washcloth sails, stylized soap waves and floating bath tin fixtures. */
import { BoxGeometry, BufferGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

type Point = readonly [number, number, number];
const DEPTH = "#42798c", NAVY = "#376178", CREAM = "#f4eccd", MIST = "#fff7dd", SEA = "#6caaad";
const SKY = "#8ec2ca", OAT = "#c99f70", CORAL = "#be6c59", CLAY = "#a77754", CLOTH = "#6c9cad";
const TAU = 2 * Math.PI;
const tube = (points: Point[], r: number, n: number, sides: number) => new TubeGeometry(new CatmullRomCurve3(points.map(v => new Vector3(...v))),n,r,sides);
const cut = (s: Shape, depth: number, low: boolean) => new ExtrudeGeometry(s, {
  depth, bevelEnabled: !low, bevelSize: .038, bevelThickness: .035, bevelSegments: 1, curveSegments: low ? 4 : 8,
});

function cloth(
  rows: number, cols: number, at: (u: number,v: number) => Point,
): BufferGeometry {
  const p: number[] = [], ix: number[] = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) p.push(...at(i / cols,j / rows));
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = j * (cols + 1) + i, b = a + cols + 1;
    ix.push(a,a+1,b+1,a,b+1,b);
  }
  const out = new BufferGeometry();
  out.setAttribute("position",new Float32BufferAttribute(p,3)); out.setIndex(ix); out.computeVertexNormals();
  for (let i = ix.length - 1; i >= 0; i -= 3) ix.push(ix[i], ix[i-1], ix[i-2]);
  out.setIndex(ix);
  return out;
}

function sail(p: Piece[], bone: number, low: boolean, side: number) {
  const box = new BoxGeometry(1, 1, 1);
  const bead = new SphereGeometry(1, low ? 5 : 10, low ? 3 : 6);
  const staple = new CylinderGeometry(1, 1, 1, low ? 7 : 12);
  const post = (x: number,y: number,z: number,r: number,h: number,color: string,tilt = 0) =>
    p.push({ shape: staple, at: [x,y,z], size: [r,h,r], turn: [0,0,tilt], color, bone });
  post(-.92 * side,2.14,-.27,.076,4.28,CLAY,.023 * side);
  post(.87 * side,1.55,-.28,.058,3.1,OAT,-.044 * side);
  p.push({ shape: bead, at: [-.968*side,4.286,-.27], size: [.109,.102,.107], color: NAVY, bone });
  p.push({ shape: box, at: [0,.277,-.05], size: [3.31,.54,.85], color: NAVY, bone });
  p.push({ shape: box, at: [0,.513,-.04], size: [3.29,.14,.85], color: CREAM, bone });
  p.push({ shape: box, at: [.05,1.06,-.31], size: [3.10,.16,.144], turn: [0,0,side*.13], color: CLAY, bone });
  const sailAt = (u: number,v: number,lift = 0): Point => {
    const bow = Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
    const pivot = .20 * v * side;
    const width = .58 + 1.88 * Math.sin(v * 2.59);
    const x = (u - .5) * width + pivot;
    const y = 1.094 + 2.63 * v - side * .27 * (u-.5) + .068*Math.cos(u*TAU);
    return [x,y,-.16+.56*bow+.078*Math.cos(u*TAU+v*2.3)+lift];
  };
  const strips = 9;
  for (let i = 0; i < strips; i++) {
    const color = i % 3 === 0 ? (side > 0 ? CLOTH : SEA) : i % 3 === 1 ? CREAM : "#decda5";
    p.push({ shape: cloth(low ? 5 : 10, low ? 1 : 2, (u,v) => sailAt((i+u)/strips,v)), color, bone });
  }
  for (const u of [0,.992]) {
    p.push({ shape: tube(Array.from({length:8},(_, i) => sailAt(u,i/7,.018)), .029, low ? 5 : 16, low ? 3 : 5), color: CREAM, bone });
  }
  for (const v of [0,.993]) {
    p.push({ shape: tube(Array.from({length:9},(_, i) => sailAt(i/8,v,.017)), .025, low ? 5 : 16, low ? 3 : 5), color: NAVY, bone });
  }
  const patchAt = (u: number,v: number,lift = .016) => sailAt(.46 + .28 * u + .035 * v,.28 + .22 * v - .052*u,lift);
  p.push({ shape: cloth(5,5,patchAt), color: side > 0 ? CORAL : "#657b93", bone });
  for (let i = 0; i < 6; i+=low?2:1) for (const v of [.036,.958]) {
    const u = (i+.18)/6;
    p.push({ shape: tube([patchAt(u,v,.029),patchAt(u+.09,v+.026,.03)],.011,2,4), color: CREAM, bone });
  }
  const pennant = new Shape();
  pennant.moveTo(-.03, .032); pennant.quadraticCurveTo(.37,.109,.815,-.092); pennant.lineTo(.54,-.21);
  pennant.quadraticCurveTo(.29,-.144,-.027,-.171); pennant.closePath();
  p.push({ shape: cut(pennant,.027,low), at: [-.94*side,4.07,-.22], color: side > 0 ? CORAL : SKY, bone });
  for (const x of [-1.23,-.65,.58,1.19]) p.push({ shape: bead, at: [x,.258,.407], size: [.08,.08,.018], color: OAT, bone });
}

function breaker(p: Piece[], bone: number, low: boolean, variation: number) {
  const big = new Shape();
  big.moveTo(-1.78,.15); big.quadraticCurveTo(-1.67,1.18,-.98,1.43);
  big.quadraticCurveTo(-.28,1.70,.20,2.68); big.quadraticCurveTo(.66,3.50,1.47,3.53);
  big.quadraticCurveTo(1.76,3.32,1.53,3.16); big.quadraticCurveTo(.94,3.16,.80,2.55);
  big.quadraticCurveTo(.71,2.13,1.22,1.94); big.quadraticCurveTo(1.78,1.58,1.78,.16);
  big.lineTo(-1.78,.15);
  const crest = new Shape();
  crest.moveTo(-.30,1.87); crest.quadraticCurveTo(.002,2.25,.19,2.67);
  crest.quadraticCurveTo(.56,3.43,1.25,3.60); crest.quadraticCurveTo(1.68,3.74,1.75,3.48);
  crest.quadraticCurveTo(1.93,3.24,1.56,3.12); crest.quadraticCurveTo(1.18,3.12,.977,2.84);
  crest.quadraticCurveTo(.72,2.48,.77,2.26); crest.quadraticCurveTo(.46,2.20,.395,2.52);
  crest.quadraticCurveTo(.284,2.224,.15,2.206); crest.quadraticCurveTo(.016,2.012,-.30,1.87);
  const type = variation % 2 === 1 ? SKY : SEA;
  p.push({ shape: cut(big,.43,low), at: [0,0,-.31], size: [1,.98-.02*variation,1], color: type, bone });
  p.push({ shape: cut(crest,.12,low), at: [0,0,.125], size: [1,.98-.02*variation,1], color: CREAM, bone });
  const bubble = new SphereGeometry(1,low ? 5 : 13,low ? 3 : 8);
  for (let i = 0, n = low ? 6 : 16; i < n; i++) {
    const x = -1.59 + 3.16 * i / (n - 1);
    const r = .129 + .095 * (.5 + .5 * Math.sin(i * 5.65 + variation));
    p.push({ shape: bubble, at: [x,.25+r,.174+.031*Math.sin(i*2.8)], size: [r*1.37,r,.13+r*.38], color: i % 3 ? MIST : "#d4e8de", bone });
  }
  for (const [x,y,r] of [[.42,3.62,.123],[.81,3.76,.147],[1.16,3.80,.10],[1.52,2.96,.113],[1.26,2.83,.105]]) {
    p.push({ shape: bubble, at: [x,y-variation*.05,.12], size: [r,r,r*.66], color: MIST, bone });
  }
  for (let i = 0; i < 2; i++) p.push({
    shape: tube([[-1.5,.61+.25*i,.165],[-.76,.83+.32*i,.167],[-.25,1.08+.36*i,.17],[.32,1.63+.27*i,.17]], .028,
      low ? 6 : 21, low ? 3 : 4),
    color: i ? "#aad2d0" : DEPTH, bone,
  });
}

export function bathToys(spec: WorldSpec, low: boolean) {
  const box = new BoxGeometry(1,1,1);
  const bubble = new SphereGeometry(1,low ? 5 : 12,low ? 4 : 8);
  const drum = new CylinderGeometry(1,1,1,low ? 8 : 22);
  const collar = new TorusGeometry(1,.035,low ? 3 : 5,low ? 8 : 22);
  const p: Piece[] = [];
  for (const [bone,s] of spec.solids.entries()) {
    const bolt = (shape: BufferGeometry, at: Point, size: Piece["size"], color: string, turn?: Point) => p.push({ shape, at, size, color, turn, bone });
    if (s.shape.kind === "round") {
      const r = s.shape.r, h = s.h;
      bolt(drum,[0,.13,0],[r,.24,r],NAVY);
      bolt(drum,[0,.72,0],[r*.914,1.03,r*.914],s.id === "drum-2" || s.id === "drum-3" ? SKY : SEA);
      bolt(drum,[0,h-.126,0],[r,.24,r],CREAM);
      bolt(collar,[0,h-.019,0],r*.858,NAVY,[Math.PI/2,0,0]);
      bolt(drum,[0,h-.022,0],[r*.742,.044,r*.742],SKY);
      bolt(collar,[0,h-.015,0],r*.48,CREAM,[Math.PI/2,0,0]);
      for (let i = 0; i < (low ? 6 : 10); i++) {
        const a = TAU * i / (low ? 6 : 10);
        bolt(box,[r*.914*Math.sin(a),.748,r*.914*Math.cos(a)],[.098,.434,.049],i%2 ? CREAM : DEPTH,[0,a,.06]);
      }
    } else if (s.look === "wall") {
      if (s.id === "wall-1" || s.id === "wall-2" || s.id === "wall-5") {
        sail(p,bone,low,s.id === "wall-2" ? -1 : 1);
      } else {
        breaker(p,bone,low,bone % 3);
      }
    } else {
      const { w,d } = s.shape;
      bolt(box,[0,.23,0],[w,.454,d],NAVY);
      bolt(box,[0,.61,0],[w*.91,.333,d*.89],SKY);
      bolt(bubble,[0,1.224,-.08],[w*.468,.562,d*.49],s.id === "block-1" ? "#dfaa76" : "#9fc3a1");
      bolt(bubble,[0,1.425,.04],[w*.435,.417,d*.463],s.id === "block-1" ? "#e5bc8b" : "#bccfaa");
      for (let i = 0; i < 7; i++) {
        const a = TAU*i/7, r = .15 + i%3*.061;
        bolt(bubble,[1.05*Math.sin(a),1.68+.12*Math.sin(i*1.8),.67*Math.cos(a)],[r,r,.83*r],i%2 ? CREAM : MIST);
      }
    }
  }
  return fixtures(spec,p,.47,.46);
}
