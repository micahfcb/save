/** Peely's painted face and paper costume ride the same continuous foil deformation. */
import { CapsuleGeometry, ExtrudeGeometry, Matrix4, Mesh, Path, Shape, ShapeGeometry, SphereGeometry, type BufferGeometry } from "three";
import { createFace, FACE, type MoodName } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
import { AQUA, CENTER, FOIL, foilMaterial, foilSheet, type Curls } from "./foil.ts";

export { TALL } from "./foil.ts";
export const J = { body:0, head:1, armL:2, armR:3, legL:4, legR:5, cape:6, mask:7 } as const;
export const JOINT = [
  [0,CENTER,0], [0,2.12,0], [1.40,1.59,0], [-1.40,1.59,0],
  [.62,.35,0], [-.62,.35,0], [0,1.45,-.15], [0,2.12,.13],
] as const;
export const JOINTS = JOINT.length + FACE;
export const INK = "#37305e", ELECTRIC = "#6a68ba", CORAL = "#f479a8", CREAM = "#fff2d9", GOLD = "#ffe38e";
const EYE = 2.158, HALF_APART = .42;

export function face(fine = true) {
  const f = createFace({
    first:JOINT.length,at:[0,EYE,.146],eye:.273,apart:HALF_APART,long:1.14,skin:"#7f9dcc",white:"#fff9ec",
    dark:"#30234d",brow:"#45305e",mouth:{ down:.582,wide:.359,out:.026,color:"#512656" },fine,
  });
  return {
    pieces:f.pieces,
    frame(bones:Matrix4[], head:Matrix4, mood:MoodName, tick:number, look:readonly [number,number]=[0,0], quick=.6) {
      f.frame(bones,head,mood,tick,look,quick);
    },
  };
}

function star(): ShapeGeometry {
  const s=new Shape();
  for (let i=0;i<10;i++) {
    const a=Math.PI/2+i*Math.PI/5, r=i%2?.45:1, x=r*Math.cos(a),y=r*Math.sin(a);
    if(i===0)s.moveTo(x,y);else s.lineTo(x,y);
  }
  s.closePath();
  return new ShapeGeometry(s);
}

function cape(): ExtrudeGeometry {
  const s=new Shape();
  s.moveTo(-.66,.58);
  s.bezierCurveTo(-.89,.09,-1.01,-.32,-1.26,-.53);
  s.bezierCurveTo(-.75,-.49,-.36,-.52,.0,-.68);
  s.bezierCurveTo(.48,-.44,.84,-.53,1.20,-.43);
  s.bezierCurveTo(1.02,-.15,.82,.16,.66,.58);
  s.quadraticCurveTo(0,.39,-.66,.58);
  return new ExtrudeGeometry(s,{ depth:.025,bevelEnabled:false,curveSegments:10 });
}

function mask(): ShapeGeometry {
  const s = new Shape();
  s.moveTo(-.84,.23);
  s.bezierCurveTo(-.60,.50,-.28,.34,0,.34);
  s.bezierCurveTo(.21,.34,.64,.51,.86,.23);
  s.bezierCurveTo(.70,-.35,.32,-.38,0,-.23);
  s.bezierCurveTo(-.34,-.38,-.70,-.35,-.84,.23);
  for(const x of [-HALF_APART,HALF_APART]) {
    const hole=new Path();
    hole.absellipse(x,0,.221,.226,0,Math.PI*2,true);
    s.holes.push(hole);
  }
  return new ShapeGeometry(s,14);
}

export function draw(fine:boolean,hero=false,foil=false):BufferGeometry {
  const orb=new SphereGeometry(1,fine?16:10,fine?11:7);
  const p:Piece[]=[
    { shape:foilSheet(fine),color:AQUA,bone:J.body,glow:foil?FOIL:0 },
    { shape:orb,at:[0,1.836,.162],size:[.144,.094,.066],color:"#abedf0",glow:.13,bone:J.head },
  ];
  for(const s of [-1,1]) p.push(
    { shape:orb,at:[s*.782,1.762,.092],size:[.149,.079,.027],turn:[0,0,s*.17],color:CORAL,glow:.17,bone:J.head },
    { shape:orb,at:[s*.852,1.819,.102],size:[.035,.035,.02],color:"#ffd6ba",glow:.29,bone:J.head },
    { shape:orb,at:[s*.940,1.772,.085],size:[.029,.029,.02],color:"#e6c6fa",glow:.29,bone:J.head },
  );
  p.push(...face(fine).pieces);
  if (hero) {
    p.push(
      { shape:cape(),at:[0,.88,-.16],turn:[0,Math.PI,0],color:ELECTRIC,bone:J.cape },
      { shape:star(),at:[0,.80,-.191],turn:[0,Math.PI,0],size:[.205,.205,1],color:GOLD,bone:J.cape },
      { shape:orb,at:[.06,1.133,.074],size:[.222,.216,.034],color:ELECTRIC,bone:J.body },
      { shape:star(),at:[.06,1.133,.116],size:[.174,.174,1],color:GOLD,glow:.30,bone:J.body },
      { shape:mask(),at:[0,EYE,.243],color:ELECTRIC,bone:J.mask },
    );
    for(const s of [-1,1]) {
      const arm=s>0?J.armL:J.armR, leg=s>0?J.legL:J.legR;
      p.push(
        { shape:new CapsuleGeometry(.084,.28,4,fine?13:8),at:[s*1.58,1.41,.061],turn:[.33,0,s*.60],color:"#77c3d2",bone:arm },
        { shape:orb,at:[s*1.71,1.28,.117],size:[.118,.113,.088],color:"#a1e9df",bone:arm },
        { shape:new CapsuleGeometry(.075,.21,4,fine?13:8),at:[s*.66,.242,.026],turn:[-.27,0,s*.15],color:"#738dba",bone:leg },
        { shape:orb,at:[s*.68,.105,.15],size:[.230,.096,.192],color:ELECTRIC,bone:leg },
        { shape:orb,at:[s*.68,.13,.22],size:[.183,.074,.128],color:"#a7cbdf",bone:leg },
      );
    }
  }
  return piecesOf(p);
}

export function createPeelyRig(fine:boolean,hero=false) {
  const bones=Array.from({length:JOINTS},()=>new Matrix4());
  const material=foilMaterial(bones);
  const root=new Mesh(draw(fine,hero,true),material);
  root.name=hero?"Peely hero foil":"Peely holographic foil";
  root.matrixAutoUpdate=false;
  root.frustumCulled=false;
  return {
    root,bones,face:face(fine),
    peel(curls:Curls,glow=0) { material.uniforms.uCurl.value.set(...curls);material.uniforms.uGlow.value=glow; },
    clear() { root.geometry.dispose();material.dispose(); },
  };
}
