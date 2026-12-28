/** The goalkeeper is an oversized padded glove with paired mini-glove hands. */
import { BoxGeometry, CapsuleGeometry, ExtrudeGeometry, Path, Shape, ShapeGeometry, SphereGeometry, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
import { BLUE, CORAL, CREAM, CUFF, DIGITS, GOLD, glovePieces, PAD } from "./gloves.ts";

export const J={body:0,head:1,armL:2,armR:3,handL:4,handR:5,legL:6,legR:7,cape:8,mask:9} as const;
export const TALL=4.02,TORSO=2.08,FINGERS=10;
export const BOOTS=[[-.57,.21,.23],[.57,.21,.23]] as const;
export const PALM:V3=[0,TORSO,0];
export const GLOVES:readonly V3[]=[[1.29,1.52,.31],[-1.29,1.52,.31]];
export const JOINT=[
  [0,1.26,0],PALM,[.67,1.55,.065],[-.67,1.55,.065],
  GLOVES[0],GLOVES[1],[.52,.98,.050],[-.52,.98,.050],[0,1.65,-.37],[.0,2.22,.57],
  ...DIGITS.flatMap(g=>[g.root,g.knuckle].map(p=>[p[0],p[1]+TORSO,p[2]] as V3)),
] as const satisfies readonly V3[];
export const JOINTS=JOINT.length+FACE;
const INK="#493447", SOLE="#343b51", TOP="#4a5875", MINT="#78cfc1";
const eyeAt=[.067,2.205,.494] as const;
export const face=(fine=true)=>createFace({first:JOINT.length,at:eyeAt,eye:.221,apart:.296,long:1.21,
  skin:"#ebb473",white:"#fff6dc",dark:INK,brow:"#84574e",mouth:{down:.447,wide:.283,out:.076,color:"#633747"},fine});

function star():ShapeGeometry {
  const s=new Shape();
  for(let i=0;i<10;i++){
    const a=Math.PI/2+i*Math.PI/5,r=i%2?.43:1,x=Math.cos(a)*r,y=Math.sin(a)*r;
    if(i===0)s.moveTo(x,y);else s.lineTo(x,y);
  }
  s.closePath();
  return new ShapeGeometry(s);
}
function mask():ShapeGeometry {
  const s=new Shape();
  s.moveTo(-.67,.15);s.quadraticCurveTo(-.44,.37,0,.245);s.quadraticCurveTo(.43,.36,.68,.15);
  s.bezierCurveTo(.58,-.33,.28,-.34,0,-.21);s.bezierCurveTo(-.30,-.34,-.57,-.33,-.67,.15);
  for(const x of [-.296,.296]){
    const hole=new Path();hole.absellipse(x,0,.183,.225,0,2*Math.PI,true);s.holes.push(hole);
  }
  return new ShapeGeometry(s,14);
}
function cloth():ExtrudeGeometry {
  const s=new Shape();
  s.moveTo(-.51,.53);s.bezierCurveTo(-.60,.37,-.70,-.01,-.96,-.48);
  s.quadraticCurveTo(-.51,-.42,0,-.58);s.quadraticCurveTo(.49,-.42,.91,-.49);
  s.bezierCurveTo(.70,-.16,.58,.35,.51,.53);s.quadraticCurveTo(0,.39,-.51,.53);
  return new ExtrudeGeometry(s,{depth:.026,bevelEnabled:false,curveSegments:11});
}

export function draw(fine:boolean,hero=false):BufferGeometry {
  const n=fine?18:11,orb=new SphereGeometry(1,n,fine?12:7), pebble=new SphereGeometry(1,fine?12:8,fine?8:5);
  const p:Piece[]=glovePieces(fine,PALM,1,1,J.body,FINGERS,true);
  p.push(
    {shape:orb,at:[.042,1.966,.523],size:[.101,.075,.065],color:"#f8c989",bone:J.head},
    {shape:orb,at:[-.348,1.912,.487],size:[.109,.055,.030],turn:[0,-.31,.17],color:"#e0876d",bone:J.head},
    {shape:orb,at:[.421,1.925,.478],size:[.110,.055,.030],turn:[0,.31,-.17],color:"#e4886e",bone:J.head},
  );
  for(const s of [-1,1]){
    const hand=s>0?J.handL:J.handR, arm=s>0?J.armL:J.armR, leg=s>0?J.legL:J.legR;
    p.push(
      {shape:new CapsuleGeometry(.137,.48,4,n),at:[s*.941,1.526,.138],turn:[.20,0,-1.31*s],color:CUFF,bone:arm},
      {shape:orb,at:[s*1.038,1.537,.216],size:[.189,.139,.092],turn:[0,0,-s*.14],color:BLUE,bone:arm},
      {shape:orb,at:[s*1.205,1.502,.263],size:[.135,.147,.142],color:CORAL,bone:arm},
      {shape:new CapsuleGeometry(.157,.54,4,n),at:[s*.523,.626,.06],turn:[-.10,0,s*.14],color:CUFF,bone:leg},
      {shape:orb,at:[s*.566,.245,.191],size:[.253,.182,.398],color:BLUE,bone:leg},
      {shape:orb,at:[s*.567,.128,.236],size:[.282,.113,.421],color:SOLE,bone:leg},
      {shape:orb,at:[s*.567,.206,.318],size:[.241,.133,.311],color:TOP,bone:leg},
      {shape:orb,at:[s*.568,.263,.446],size:[.205,.073,.168],color:CORAL,bone:leg},
    );
    for(let i=0;i<3;i++)p.push({shape:pebble,at:[s*.563+(i-1)*.102,.075,.560],size:[.034,.057,.041],color:"#95bbb9",bone:leg});
    p.push(...glovePieces(false,[s*1.35,1.69,.326],.273,s,hand,undefined,false));
  }
  p.push(...face(fine).pieces);
  if(hero){
    p.push(
      {shape:cloth(),at:[0,1.04,-.434],turn:[0,Math.PI,0],color:"#bd5b74",bone:J.cape},
      {shape:star(),at:[0,1.027,-.459],turn:[0,Math.PI,0],size:[.168,.168,1],color:CREAM,bone:J.cape},
      {shape:orb,at:[0,1.073,.478],size:[.175,.161,.042],color:BLUE,bone:J.body},
      {shape:star(),at:[0,1.076,.527],size:[.130,.130,1],color:CREAM,glow:.16,bone:J.body},
      {shape:mask(),at:[eyeAt[0],eyeAt[1],.600],color:"#665987",bone:J.mask},
      {shape:new BoxGeometry(.440,.040,.037),at:[.006,.986,.267],color:MINT,bone:J.body},
    );
  }
  return piecesOf(p);
}
