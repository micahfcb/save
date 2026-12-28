import { ExtrudeGeometry, Path, Shape, Vector2 } from "three";
import type { Piece } from "../../bricks/pieces.ts";

export type Point=readonly [number,number,number];
export type Ink=readonly [string,string,string];

export function profile(points:readonly (readonly [number,number])[]){
  const s=new Shape();
  for(const [i,[x,y]] of points.entries())if(i===0)s.moveTo(x,y);else s.lineTo(x,y);
  s.closePath();return s;
}

export function cast(s:Shape,depth:number,fine:boolean,bevel:number){
  return new ExtrudeGeometry(s,{depth,curveSegments:fine?8:4,bevelEnabled:bevel>0,bevelSize:bevel,
    bevelThickness:bevel,bevelSegments:fine?2:1});
}

function corners(w:number,h:number,c:number){
  return [[-w+c,-h],[w-c,-h],[w,-h+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c]] as const;
}
function rim(w:number,h:number,width:number){
  const out=profile(corners(w,h,width*.92));
  const inside=corners(w-width,h-width,width*.32).slice().reverse();
  out.holes.push(new Path(inside.map(([x,y])=>new Vector2(x,y))).closePath());
  return out;
}

/** A chamfered wood surround and two thin courses of gesso trim. */
export function moulding(at:Point,w:number,h:number,width:number,fine:boolean,ink:Ink,bone=0):Piece[]{
  const width1=width*.57,width2=width*.20;
  return [
    {shape:cast(rim(w/2,h/2,width),width*.58,fine,width*.085),at,color:ink[0],bone},
    {shape:cast(rim(w/2-width*.19,h/2-width*.19,width1),width*.115,fine,width*.057),
      at:[at[0],at[1],at[2]+width*.60],color:ink[1],bone},
    {shape:cast(rim(w/2-width*.54,h/2-width*.54,width2),width*.076,fine,width*.015),
      at:[at[0],at[1],at[2]+width*.77],color:ink[2],bone},
  ];
}
