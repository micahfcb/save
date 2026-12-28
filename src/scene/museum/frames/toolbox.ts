/** Folded steel corners, a red toolbox rail, and a real open hex nut in the museum frame. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Path, Shape, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W=OPEN.w/2,H=OPEN.h/2;
const INK="#3a586f", RED="#9c4a51", CYAN="#80aeba", STEEL="#afc7c7", SLATE="#65899a";
const {PI,cos,sin}=Math;
export function frame():BufferGeometry{
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),bolt=new CylinderGeometry(.058,.058,.068,6);
  const add=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0)=>
    p.push({shape:box,at:[x,y,z],size:[w,h,d],turn:[0,0,angle],color});
  const notch=new Shape();
  notch.moveTo(-.144,-.143);notch.lineTo(.145,-.143);notch.lineTo(.144,.085);
  notch.lineTo(.085,.145);notch.lineTo(-.144,.141);notch.closePath();
  const corner=new ExtrudeGeometry(notch,{depth:.069,curveSegments:1,bevelEnabled:true,
    bevelSize:.012,bevelThickness:.014,bevelSegments:1});
  const nut=new Shape();
  for(let i=0;i<6;i++){
    const a=PI*(i+.5)/3,x=sin(a)*.175,y=cos(a)*.175;
    if(i===0)nut.moveTo(x,y);else nut.lineTo(x,y);
  }
  nut.closePath();
  const hole=new Path();
  hole.absarc(0,0,.079,0,2*PI,true);
  nut.holes.push(hole);
  const badge=new ExtrudeGeometry(nut,{depth:.072,curveSegments:12,bevelEnabled:true,
    bevelSize:.012,bevelThickness:.016,bevelSegments:1});
  for(const s of [-1,1]){
    add(0,s*(H+.173),.162,OPEN.w+.688,.349,.327,INK);
    add(s*(W+.173),0,.162,.349,OPEN.h,.327,INK);
    add(0,s*(H+.162),.318,OPEN.w+.605,.245,.059,s>0?RED:SLATE);
    add(s*(W+.162),0,.318,.245,OPEN.h+.599,.059,SLATE);
    add(0,s*(H+.038),.351,OPEN.w+.116,.045,.068,STEEL);
    add(s*(W+.038),0,.351,.047,OPEN.h+.116,.068,STEEL);
    for(const row of [-1,1]){
      const x=s*(W+.173),y=row*(H+.175);
      p.push({shape:corner,at:[x,y,.352],turn:[0,0,PI*(s>0?(row>0?0:1.5):(row>0?.5:1))],color:SLATE});
      p.push({shape:bolt,at:[x,y,.436],turn:[PI/2,0,s*row*.137],color:STEEL});
      add(x,y,.472,.062,.017,.016,INK,s*row*.35);
    }
    for(let i=-9;i<=9;i++){
      if(i===0&&s<0)continue;
      const x=i*W/10,y=s*(H+.161);
      add(x,y,.354,.019,i%3===0?.135:.082,.029,i%3===0?STEEL:CYAN);
    }
    for(let i=-5;i<=5;i++)add(s*(W+.159),i*H/6,.355,i%2?.075:.129,.021,.031,CYAN);
  }
  add(0,-H-.170,.358,.422,.304,.045,RED);
  p.push({shape:badge,at:[0,-H-.171,.397],turn:[0,0,.14],color:STEEL});
  return frameOf(p);
}
