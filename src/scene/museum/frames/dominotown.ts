/** Polished ebony with ivory Deco corners and a tiny domino on the lower rail. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W=OPEN.w/2,H=OPEN.h/2;
const EBONY="#394853", JADE="#54766b", IVORY="#e4d0a4", GOLD="#ba9a63";
const STONE="#bda77b", PIP="#343c48";

export function frame():BufferGeometry{
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),dot=new CylinderGeometry(1,1,1,14);
  const add=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,a=0)=>
    p.push({shape:box,at:[x,y,z],size:[w,h,d],turn:[0,0,a],color});
  const stair=new Shape();
  const outline=[[-.151,-.145],[.154,-.145],[.154,.045],[.099,.045],[.099,.089],
    [.041,.089],[.041,.147],[-.144,.147]];
  for(const [i,[x,y]] of outline.entries()){
    if(i===0)stair.moveTo(x,y);else stair.lineTo(x,y);
  }
  stair.closePath();
  const corner=new ExtrudeGeometry(stair,{depth:.064,curveSegments:1,bevelEnabled:true,
    bevelSize:.013,bevelThickness:.014,bevelSegments:1});
  for(const s of [-1,1]){
    add(0,s*(H+.174),.156,OPEN.w+.697,.349,.314,EBONY);
    add(s*(W+.171),0,.156,.349,OPEN.h,.314,EBONY);
    add(0,s*(H+.177),.310,OPEN.w+.612,.239,.067,JADE);
    add(s*(W+.175),0,.310,.237,OPEN.h+.600,.067,JADE);
    add(0,s*(H+.047),.358,OPEN.w+.122,.061,.052,IVORY);
    add(s*(W+.046),0,.358,.062,OPEN.h+.127,.052,IVORY);
    for(const j of [.102,.249]){
      add(0,s*(H+j),.371,OPEN.w-.104,.022,.035,GOLD);
      add(s*(W+j),0,.371,.022,OPEN.h-.101,.035,GOLD);
    }
    for(const row of [-1,1]){
      const x=s*(W+.174),y=row*(H+.179);
      const angle=Math.PI*(s>0?(row>0?0:1.5):(row>0?.5:1));
      p.push({shape:corner,at:[x,y,.362],turn:[0,0,angle],color:IVORY});
      p.push({shape:dot,at:[x+.012*s,y+.014*row,.445],size:[.049,.037,.049],
        turn:[Math.PI/2,0,0],color:PIP});
      add(x+.012*s,y+.014*row,.470,.022,.018,.012,STONE);
    }
  }
  const y=-H-.172;
  add(0,y,.367,.466,.279,.090,EBONY);
  add(0,y,.416,.377,.195,.080,IVORY);
  add(0,y,.461,.023,.175,.027,JADE);
  for(const [x,h] of [[-.121,-.047],[-.071,.050],[.091,.019],[.091,-.045],[.125,.074]]){
    p.push({shape:dot,at:[x,y+h,.467],size:[.021,.022,.021],turn:[Math.PI/2,0,0],color:PIP});
  }
  return frameOf(p);
}
