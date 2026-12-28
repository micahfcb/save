/** Mister Mask, a theatre mask with two expressions, a silk fan and a tailcoat. */
import { CapsuleGeometry,CylinderGeometry,ExtrudeGeometry,Shape,SphereGeometry } from "three";
import { createFace,FACE } from "../../bricks/face.ts";
import { piecesOf,type Piece } from "../../bricks/pieces.ts";

export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,fan:7} as const;
export const JOINT=[[0,.59,0],[0,1.53,0],[.42,1.36,0],[-.42,1.36,0],[.227,.55,0],[-.227,.55,0],[0,1.38,-.34],[-.59,2.23,-.12]] as const;
export const JOINTS=JOINT.length+FACE,TALL=3.13;
const ink="#201635", ivory="#fff2d8", ocean="#027e8d", silk="#c92653", gilt="#ffc04b", lime="#86f7cd";
export const face=(fine=true)=>createFace({first:JOINT.length,at:[0,2.008,.29],apart:.274,eye:.203,long:1.09,skin:ivory,brow:ink,dark:ink,mouth:{wide:.278,down:.288,out:.037},fine});
function cut(points:number[][],depth=.045,bevel=.018){
  const path=new Shape();
  points.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
  path.closePath();
  return new ExtrudeGeometry(path,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1});
}
function enamel(bone:number,y:number,hero:boolean){
  const p:Piece[]=[];
  for(const s of [-1,1]){
    const panel=new Shape();
    panel.moveTo(0,-.551);
    panel.bezierCurveTo(s*.20,-.51,s*.61,-.28,s*.73,.042);
    panel.lineTo(s*1.02,.54);
    panel.bezierCurveTo(s*.78,.38,s*.46,.53,s*.28,.462);
    panel.lineTo(0,.316);panel.closePath();
    const g=new ExtrudeGeometry(panel,{depth:.17,bevelThickness:.035,bevelSize:.027,bevelSegments:2,curveSegments:7});
    p.push({bone,shape:g,at:[0,y,-.09],color:gilt},
      {bone,shape:g,at:[s*.018,y,.038],size:[.923,.908,1],color:s<0?ivory:hero?ocean:"#653889"});
    const diamond=cut([[0,.12],[.07,0],[0,-.117],[-.07,0]]);
    p.push({bone,shape:diamond,at:[s*.574,y-.056,.244],turn:[0,0,-s*.46],color:s<0?silk:lime},
      {bone,shape:diamond,at:[s*.716,y+.246,.245],size:[.48,.85,.72],turn:[0,0,-s*.56],color:gilt});
  }
  return p;
}
export function disguise(){
  const p=enamel(0,0,true);
  for(const s of [-1,1])p.push({shape:new SphereGeometry(1,12,8),at:[s*.29,.05,.26],size:[.216,.123,.061],turn:[0,0,s*.34],color:ink});
  return piecesOf(p);
}
export function draw(fine:boolean,hero=false,turned=false){
  const n=fine?16:10,ball=new SphereGeometry(1,n,fine?10:6);
  const p:Piece[]=enamel(J.head,1.976,hero);
  const coat=hero?ocean:silk;
  const bib=cut([[-.31,.42],[0,-.21],[.31,.42]],.04);
  p.push(
    {shape:new CylinderGeometry(.435,.28,.71,n),at:[0,.99,0],size:[1,1,.77],color:ink,bone:J.body},
    {shape:bib,at:[0,.97,.297],color:ivory,bone:J.body},
    {shape:new CylinderGeometry(.53,.31,.14,n),at:[0,1.439,0],size:[1,1,.84],color:gilt,bone:J.body}
  );
  // A folded ruff connects the hinged mask to the collar as he bows.
  p.push({shape:new CylinderGeometry(.21,.23,.35,n),at:[0,1.512,0],bone:J.body,color:ink});
  const pleat=cut([[-.115,.02],[0,-.104],[.115,.02],[0,.125]],.054);
  for(let i=-5;i<=5;i++){
    const a=i*.285;
    p.push({shape:pleat,bone:J.body,at:[.459*Math.sin(a),1.399,.419*Math.cos(a)],turn:[0,a,0],color:i%2?ivory:gilt});
  }
  // The pleats fan away from the high side of the mask.
  const blade=cut([[0,0],[-.102,.45],[-.11,.71],[.038,.938],[.149,.69],[.14,.47]],.045,.012);
  const flash=cut([[0,.05],[-.05,.53],[.024,.837],[.074,.58]],.025,.009);
  for(let i=0;i<4;i++){
    const turn=[-.19,0,.83-i*.386] as const, at=JOINT[J.fan];
    p.push({shape:blade,at,turn,bone:J.fan,color:i%2?ocean:silk},
      {shape:flash,at:[at[0],at[1],at[2]+.055],turn,bone:J.fan,color:i%2?lime:gilt});
  }
  for(const s of [-1,1]){
    const arm=s>0?J.armL:J.armR, leg=s>0?J.legL:J.legR;
    const tail=cut([[s*.375,.44],[s*.1,.18],[s*.49,-.56],[s*.52,-.14]]);
    p.push(
      {shape:tail,bone:J.body,at:[0,.913,-.205],turn:[.38,0,0],color:coat},
      {shape:cut([[s*.42,.29],[s*.117,.24],[s*.042,-.302],[s*.265,.009]]),bone:J.body,at:[0,1.045,.32],color:coat},
      {shape:ball,bone:J.body,at:[s*.134,1.244,.43],size:[.15,.093,.057],turn:[0,0,s*.23],color:hero?gilt:silk},
      {shape:new CapsuleGeometry(.119,.339,3,n),at:[s*.436,1.104,0],bone:arm,color:coat},
      {shape:new CylinderGeometry(.126,.173,.138,n),at:[s*.436,.854,0],bone:arm,color:gilt},
      {shape:ball,at:[s*.436,.678,.024],size:[.162,.186,.14],color:ivory,bone:arm},
      {shape:ball,at:[s*.316,.694,.113],size:[.077,.125,.091],color:ivory,bone:arm},
      {shape:new CapsuleGeometry(.102,.274,3,n),at:[s*.227,.38,0],bone:leg,color:ink},
      {shape:ball,bone:leg,at:[s*.243,.134,.064],size:[.159,.134,.253],color:coat},
      {shape:ball,bone:leg,at:[s*.287,.151,.28],size:[.134,.078,.085],color:gilt}
    );
  }
  p.push({shape:ball,at:[0,1.24,.48],size:.076,color:gilt,bone:J.body},...face(fine).pieces);
  if(hero){
    const curtain=cut([[-.36,.44],[.36,.44],[.654,-.539],[.245,-.421],[0,-.59],[-.245,-.421],[-.654,-.539]]);
    const star=cut(Array.from({length:10},(_,i)=>{
      const r=i%2?.094:.205;
      return [Math.sin(i*Math.PI/5)*r,Math.cos(i*Math.PI/5)*r];
    }));
    p.push({shape:curtain,bone:J.cape,at:[0,.94,-.455],color:silk},
      {shape:star,bone:J.cape,at:[0,.94,-.53],color:gilt});
  }
  if(turned){
    for(const piece of p){
      if(piece.color===ocean)piece.color="#492565";
      else if(piece.color===silk)piece.color="#241937";
      else if(piece.color===gilt)piece.color="#dc99ff";
      else if(piece.color===ivory)piece.color="#9c8acc";
    }
    for(const side of [-1,1]){
      p.push({shape:cut([[0,.063],[side*.7,.376],[side*.51,.07],[side*.62,-.12],[side*.18,-.198]]),
        bone:J.head,at:[0,2,.272],color:ink});
    }
  }
  return piecesOf(p);
}
