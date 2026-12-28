/** A molded lime jelly king. The translucent body is separate from its opaque jewelry and expression. */
import { ExtrudeGeometry, Group, Matrix4, Mesh, Path, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { createFace, FACE } from "../../bricks/face.ts";
import { jointed, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { AQUA, crownPieces, DECK, GOLD, PALE } from "./crown.ts";
import { DARK, gelMaterial, GREEN, LIGHT, mold, type Gel } from "./gel.ts";

export const BODY_HEIGHT=4.45-DECK-.012,BODY_RADIUS=1.89,CROWN_RADIUS=1.22;
export const CROWN_Y=4.45,TALL=5.20;
export const J={body:0,head:1,crown:2,armL:3,armR:4,cape:5,mask:6,low:7,mid:8,high:9,brooch:10} as const;
const eye=[0,2.020,1.366] as const;
const ratio=[BODY_RADIUS/1.59,BODY_HEIGHT/3.22,BODY_RADIUS/1.59] as const;
const scale=new Matrix4().makeScale(...ratio), unscale=scale.clone().invert();
const loc=(p:readonly[number,number,number]):V3=>[p[0]*ratio[0],p[1]*ratio[1],p[2]*ratio[2]];
export const JOINT=([
  [0,0,0],eye,[0,CROWN_Y/ratio[1],0],[1.26,1.01,.36],[-1.26,1.01,.36],[0,1.57,-1.18],
  [0,2.020,1.456],[0,.55,0],[0,1.32,0],[0,2.402,0],[0,.820,1.410],
] as const).map(loc);
export const JOINTS=JOINT.length+FACE;
export const CAPE="#8f6194", MILK="#f9f6d5";
const INK="#364155";
export function face(fine=true){
  const f=createFace({first:JOINT.length,at:eye,eye:.283,apart:.388,long:1.20,
    skin:"#91dd69",white:MILK,dark:INK,brow:"#487b56",mouth:{down:.493,wide:.343,out:.228,color:"#4e4960"},fine});
  const local=new Matrix4();
  return {
    pieces:f.pieces,
    frame(bones:Matrix4[],head:Matrix4,mood:Parameters<typeof f.frame>[2],tick:number,look:readonly[number,number]=[0,0],quick=.6){
      local.copy(unscale).multiply(head).multiply(scale);
      f.frame(bones,local,mood,tick,look,quick);
      for(let i=0;i<FACE;i++)bones[JOINT.length+i].premultiply(scale).multiply(unscale);
    },
  };
}

function star():ShapeGeometry {
  const s=new Shape();
  for(let i=0;i<10;i++) {
    const a=Math.PI/2+i*Math.PI/5,r=i%2?.43:1,x=r*Math.cos(a),y=r*Math.sin(a);
    if(i===0)s.moveTo(x,y);else s.lineTo(x,y);
  }
  s.closePath();
  return new ShapeGeometry(s);
}
function cape():ExtrudeGeometry {
  const s=new Shape();
  s.moveTo(-.52,.68);
  s.bezierCurveTo(-.59,.46,-.77,-.20,-1.21,-.58);
  s.quadraticCurveTo(-.63,-.48,0,-.74);
  s.quadraticCurveTo(.56,-.49,1.23,-.54);
  s.bezierCurveTo(.84,-.16,.64,.41,.52,.68);
  s.quadraticCurveTo(0,.53,-.52,.68);
  return new ExtrudeGeometry(s,{depth:.024,bevelEnabled:false,curveSegments:11});
}
function mask():ShapeGeometry {
  const s=new Shape();
  s.moveTo(-.91,.18);s.quadraticCurveTo(-.54,.42,-.05,.30);s.quadraticCurveTo(.45,.42,.92,.18);
  s.bezierCurveTo(.78,-.48,.40,-.37,0,-.28);s.bezierCurveTo(-.43,-.37,-.78,-.49,-.91,.18);
  for(const x of [-.388,.388]){
    const hole=new Path();hole.absellipse(x,0,.228,.256,0,2*Math.PI,true);s.holes.push(hole);
  }
  return new ShapeGeometry(s,14);
}

function fittings(fine:boolean,hero:boolean):Piece[] {
  const n=fine?19:10,orb=new SphereGeometry(1,n,fine?12:7), bubble=new SphereGeometry(1,fine?11:7,fine?8:5);
  const p:Piece[]=[];
  p.push(
    {shape:orb,at:[0,1.755,1.548],size:[.153,.118,.124],color:"#a7e879",bone:J.head},
    {shape:orb,at:[0,1.713,1.617],size:[.087,.050,.032],color:"#d9f6a5",glow:.11,bone:J.head},
    {shape:orb,at:[0,.854,1.433],size:[.219,.220,.073],color:"#4e9f68",bone:J.brooch},
    {shape:new TorusGeometry(.186,.028,7,fine?28:17),at:[0,.854,1.482],color:GOLD,bone:J.brooch},
    {shape:orb,at:[0,.921,1.51],size:[.058,.087,.021],color:PALE,bone:J.brooch},
    {shape:orb,at:[0,.817,1.51],size:[.022,.071,.021],color:PALE,bone:J.brooch},
  );
  for(const s of [-1,1]){
    p.push(
      {shape:orb,at:[s*.655,1.662,1.309],size:[.187,.102,.065],turn:[0,s*.40,-s*.16],color:"#b6e686",bone:J.head},
      {shape:bubble,at:[s*.760,1.697,1.317],size:[.049,.046,.021],color:"#f8e59b",glow:.18,bone:J.head},
      {shape:orb,at:[s*1.371,.894,.418],size:[.302,.288,.314],color:hero?"#8ed879":"#8edd75",bone:s>0?J.armL:J.armR},
      {shape:bubble,at:[s*1.502,.847,.575],size:[.139,.123,.133],color:"#a0e38a",bone:s>0?J.armL:J.armR},
    );
  }
  const fizz=[
    [-.83,.52,.98,.127],[-1.09,.81,.63,.092],[.87,.43,1.01,.132],[.51,.69,1.27,.081],[-.48,.91,1.12,.080],[.99,1.03,.75,.115],
    [-1.14,1.51,.54,.16],[1.02,1.52,.59,.091],[-.71,1.83,-.58,.13],[.48,1.35,-.91,.12],[-1.17,1.67,-.27,.10],
    [.63,2.097,.76,.066],[-.76,2.349,.51,.110],[.74,2.429,.51,.132],[.00,2.68,-.54,.105],[-.62,2.312,-.41,.083],
  ];
  for(const [i,[x,y,z,r]] of fizz.entries()){
    p.push({shape:bubble,at:[x,y,z],size:r,color:i%3===0?LIGHT:"#a4e78c",bone:y<1?J.low:y<1.9?J.mid:J.high,glow:.11});
  }
  p.push(...face(fine).pieces);
  if(hero){
    p.push(
      {shape:cape(),at:[0,.97,-1.236],turn:[0,Math.PI,0],color:CAPE,bone:J.cape},
      {shape:star(),at:[0,.81,-1.266],turn:[0,Math.PI,0],size:[.196,.196,1],color:PALE,bone:J.cape},
      {shape:orb,at:[0,.827,1.548],size:[.186,.184,.035],color:"#825889",bone:J.brooch},
      {shape:star(),at:[0,.83,1.587],size:[.146,.146,1],color:PALE,bone:J.brooch},
      {shape:mask(),at:[0,2.020,1.479],color:"#735f92",bone:J.mask},
      {shape:bubble,at:[-.68,2.92,.34],size:[.090,.101,.065],color:AQUA,bone:J.high,glow:.21},
    );
  }
  const built=p.map(piece=>{
    const s=piece.size??1,size=typeof s==="number"?loc([s,s,s]):loc(s);
    return {...piece,at:loc(piece.at??[0,0,0]),size};
  });
  return [...built,...crownPieces(fine,CROWN_RADIUS,J.crown,BODY_HEIGHT)];
}

/** Opaque fallback for callers that cannot use the separate translucent surface. */
export function draw(fine:boolean,hero=false):BufferGeometry {
  return piecesOf([...fittings(fine,hero),{shape:mold(fine,BODY_HEIGHT,BODY_RADIUS),color:GREEN,bone:J.body}]);
}

export function createWobbleRig(fine:boolean,hero=false) {
  const root=new Group(), rig=jointed(JOINTS,{rim:.76,gloss:.44,tight:36});
  const bits=new Mesh(piecesOf(fittings(fine,hero)),rig.material);
  const jelly=gelMaterial(BODY_HEIGHT), gel=new Mesh(mold(fine,BODY_HEIGHT,BODY_RADIUS),jelly.material);
  root.name=hero?"King Wobble hero":"King Wobble";
  root.matrixAutoUpdate=false;
  bits.frustumCulled=gel.frustumCulled=false;
  gel.name="elastic translucent body";
  gel.renderOrder=1;
  root.add(bits,gel);
  return {
    root,bones:rig.bones,face:face(fine),
    wobble(g:Gel,pulse=0){jelly.shape(g,1,pulse);},
    clear(){bits.geometry.dispose();rig.material.dispose();gel.geometry.dispose();jelly.material.dispose();root.clear();},
  };
}
