/** Pad seams, ribbed cuffs and five articulated fingers on a logo-free keeper glove. */
import {
  BoxGeometry, CapsuleGeometry, CatmullRomCurve3, ExtrudeGeometry, Matrix4, Mesh, Quaternion, Shape,
  SphereGeometry, TubeGeometry, Vector3, type BufferGeometry,
} from "three";
import type { V3 } from "../../../contract.ts";
import { jointed, piecesOf, type Piece } from "../../bricks/pieces.ts";

export const GOLD="#ec9e49", PAD="#f5bd69", CREAM="#ffdeb1", CUFF="#283d58", BLUE="#3c6983", CORAL="#dd695c";
const SEAM="#b77959", PIP="#ffe2a0";
const {PI,cos,sin}=Math;
export const DIGITS=[
  { root:[-.543,.53,.012], knuckle:[-.612,1.052,.05], tip:[-.657,1.53,.06], radius:.237 },
  { root:[-.192,.63,.012], knuckle:[-.229,1.233,.029], tip:[-.260,1.744,.018], radius:.228 },
  { root:[.168,.64,.018], knuckle:[.204,1.221,.034], tip:[.218,1.652,.026], radius:.225 },
  { root:[.494,.56,-.025], knuckle:[.566,1.025,-.04], tip:[.601,1.374,-.021], radius:.208 },
  { root:[-.647,-.411,.10], knuckle:[-1.010,-.100,.126], tip:[-1.240,.293,.179], radius:.243 },
] as const satisfies readonly {root:V3;knuckle:V3;tip:V3;radius:number}[];

function palm():Shape {
  const s=new Shape();
  s.moveTo(-.553,-.91);
  s.bezierCurveTo(-.814,-.69,-.878,-.43,-.859,-.115);
  s.bezierCurveTo(-.892,.19,-.753,.448,-.687,.617);
  s.quadraticCurveTo(-.20,.781,.119,.718);
  s.bezierCurveTo(.49,.733,.731,.613,.779,.346);
  s.bezierCurveTo(.855,.09,.792,-.48,.624,-.79);
  s.quadraticCurveTo(.351,-.960,-.553,-.91);
  return s;
}
function cuff():Shape {
  const s=new Shape();
  s.moveTo(-.57,-1.19);
  s.quadraticCurveTo(-.68,-1.13,-.66,-.87);
  s.quadraticCurveTo(-.56,-.71,-.45,-.76);
  s.quadraticCurveTo(0,-.83,.55,-.75);
  s.quadraticCurveTo(.67,-.84,.64,-1.14);
  s.quadraticCurveTo(.63,-1.23,.45,-1.22);
  s.lineTo(-.48,-1.22);
  return s;
}
function extrude(s:Shape,d:number,fine:boolean):ExtrudeGeometry {
  return new ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.042,bevelThickness:.034,
    bevelSegments:fine?3:1,curveSegments:fine?9:5}).translate(0,0,-d/2);
}
function strip(p:readonly V3[],r:number,fine:boolean):TubeGeometry {
  return new TubeGeometry(new CatmullRomCurve3(p.map(v=>new Vector3(...v))),fine?27:14,r,fine?6:4,false);
}
function roll(from:V3,to:V3,r:number,fine:boolean):CapsuleGeometry {
  const a=new Vector3(...from),diff=new Vector3(...to).sub(a), q=new Quaternion();
  const g=new CapsuleGeometry(r,Math.max(.024,diff.length()-.72*r),fine?6:4,fine?14:8);
  const center=a.addScaledVector(diff,.5);
  g.applyQuaternion(q.setFromUnitVectors(new Vector3(0,1,0),diff.normalize()));
  return g.translate(center.x,center.y,center.z);
}

export function glovePieces(fine:boolean,at:V3=[0,0,0],size=1,side=1,padBone=0,digitStart?:number,lined=true):Piece[] {
  const p:Piece[]=[];
  const ball=new SphereGeometry(1,fine?18:11,fine?12:7), small=new SphereGeometry(1,fine?11:7,fine?7:4);
  const shape=palm(), edge=shape.getPoints(fine?9:5).map(v=>[v.x,v.y,.227] as V3);
  const hand=(v:readonly[number,number,number]):V3=>[v[0]*side,v[1],v[2]];
  p.push(
    {shape:extrude(shape,.36,fine),color:GOLD,bone:padBone},
    {shape:ball,at:[0,-.086,.210],size:[.735,.752,.287],color:PAD,bone:padBone},
    {shape:ball,at:[.05,-.34,-.189],size:[.701,.558,.173],color:"#d08353",bone:padBone},
    {shape:strip(edge,.027,fine),color:SEAM,bone:padBone},
    {shape:extrude(cuff(),.435,fine),color:CUFF,bone:padBone},
    {shape:new BoxGeometry(1.226,.111,.464),at:[.006,-.869,.013],color:CORAL,bone:padBone},
    {shape:new BoxGeometry(1.205,.044,.458),at:[.006,-1.128,.013],color:BLUE,bone:padBone},
    {shape:ball,at:[.123,-.988,.253],size:[.357,.095,.064],color:BLUE,bone:padBone},
    {shape:ball,at:[-.253,-.997,.246],size:[.109,.081,.061],color:CORAL,bone:padBone},
  );
  if(lined)for(let i=0;i<13;i++){
    const x=(i-6)*.084;
    p.push({shape:small,at:[x,-1.057,.235],size:[.017,.045,.012],color:"#4b617e",bone:padBone});
  }
  for(const [i,d] of DIGITS.entries()){
    const low=digitStart===undefined?padBone:digitStart+i*2, high=digitStart===undefined?padBone:low+1;
    const a=hand(d.root), b=hand(d.knuckle), c=hand(d.tip), rr=d.radius;
    p.push(
      {shape:roll(a,b,rr,fine),color:GOLD,bone:low},
      {shape:roll(b,c,rr*.906,fine),color:PAD,bone:high},
      {shape:ball,at:[b[0],b[1],b[2]-.008],size:[rr*.95,rr*.91,rr*.89],color:"#db9457",bone:low},
      {shape:small,at:[(b[0]+c[0])*.5,(b[1]+c[1])*.5,(b[2]+c[2])*.5+rr*.83],size:[rr*.70,rr*.86,rr*.24],
        turn:[0,0,i===4?side*.48:0],color:PIP,bone:high},
    );
    if(!lined)continue;
    const line=(a:V3,b:V3,s:number):V3[]=>[
      [a[0]+s*rr*.68,a[1]+.08,a[2]+rr*.64],
      [(a[0]+b[0])*.5+s*rr*.72,(a[1]+b[1])*.5,(a[2]+b[2])*.5+rr*.65],
      [b[0]+s*rr*.60,b[1]-.03,b[2]+rr*.65],
    ];
    p.push({shape:strip(line(a,b,-1),.012,fine),color:SEAM,bone:low},
      {shape:strip(line(b,c,1),.011,fine),color:SEAM,bone:high});
  }
  if(lined){
    const hook=side*-.377;
    for(let i=0;i<9;i++){
      const a=(i/8-.5)*PI*1.01;
      p.push({shape:small,at:[hook+side*.364*cos(a),-.39+.37*sin(a),.484],size:[.038,.015,.022],
        turn:[0,0,a],color:SEAM,bone:padBone});
    }
  }
  return p.map(piece=>{
    const v=piece.at??[0,0,0], s=piece.size??1;
    return {...piece,at:[at[0]+v[0]*size,at[1]+v[1]*size,at[2]+v[2]*size],
      size:typeof s==="number"?s*size:[s[0]*size,s[1]*size,s[2]*size]};
  });
}

export const drawCatchGlove=(fine:boolean):BufferGeometry=>piecesOf(glovePieces(fine,[0,0,0],1,1,0,1));

/** Palm faces +Z, with its center at the origin so the shot can keep it on the catches. */
export function createCatchGlove(fine:boolean) {
  const rig=jointed(1+DIGITS.length*2,{rim:.76,gloss:.37,tight:35});
  const root=new Mesh(drawCatchGlove(fine),rig.material);
  const rot=new Matrix4(),pivot=new Matrix4();
  root.name="giant goalkeeper glove";
  root.frustumCulled=false;
  return {
    root,
    curl(grip:number,spread=.20){
      for(const [i,d] of DIGITS.entries()){
        const bone=rig.bones[1+i*2], finger=rig.bones[2+i*2],w=(i-1.38)*spread*.29, thumb=i===4;
        const twist=thumb?-.81*grip:w*(1-grip);
        bone.makeTranslation(d.root[0],d.root[1],d.root[2]).multiply(rot.makeRotationZ(twist)).multiply(rot.makeRotationX(.10+grip*(thumb?.29:.96)))
          .multiply(pivot.makeTranslation(-d.root[0],-d.root[1],-d.root[2]));
        finger.makeTranslation(d.knuckle[0],d.knuckle[1],d.knuckle[2]).multiply(rot.makeRotationX(.056+grip*(thumb?.54:.78)))
          .multiply(pivot.makeTranslation(-d.knuckle[0],-d.knuckle[1],-d.knuckle[2])).premultiply(bone);
      }
    },
    clear(){root.geometry.dispose();rig.material.dispose();},
  };
}
