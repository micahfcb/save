/** The park's photograph fits a painted timber frame with raised rail and a whirligig. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W=OPEN.w/2,H=OPEN.h/2;
const PINE="#ab8054", PALE="#d5a473", INK="#66503e", BRASS="#c29856";
const JADE="#56745d", LEAF="#879278", CREAM="#e5bf87", RED="#a05447";
const {PI,sin,cos}=Math;
export function frame():BufferGeometry{
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),peg=new CylinderGeometry(.033,.031,.058,11);
  const add=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0)=>
    p.push({shape:box,at:[x,y,z],size:[w,h,d],turn:[0,0,angle],color});

  for(const side of [-1,1]){
    add(0,side*(H+.168),.157,OPEN.w+.672,.334,.314,INK);
    add(side*(W+.168),0,.157,.334,OPEN.h,.314,INK);
    add(0,side*(H+.168),.307,OPEN.w+.648,.284,.065,PINE);
    add(side*(W+.168),0,.307,.284,OPEN.h+.62,.065,PINE);
    add(0,side*(H+.041),.352,OPEN.w+.102,.055,.067,CREAM);
    add(side*(W+.041),0,.352,.055,OPEN.h+.103,.067,CREAM);

    for(const x of [-W-.184,W+.184]){
      add(x,side*(H+.177),.349,.249,.250,.082,JADE);
      add(x,side*(H+.177),.397,.159,.150,.038,LEAF,PI/4);
      p.push({shape:peg,at:[x,side*(H+.177),.420],turn:[PI/2,0,0],color:BRASS});
    }

    for(const y of [.123,.219]){
      add(0,side*(H+y),.372,OPEN.w-.116,.023,.031,BRASS);
      add(side*(W+y),0,.372,.023,OPEN.h-.126,.031,BRASS);
    }
    for(let i=-6;i<=6;i++){
      if(side<0&&i===0)continue;
      add(i*W/7,side*(H+.174),.358,.037,.158,.028,i%2?PALE:INK);
    }
    for(let i=-3;i<=3;i++)add(side*(W+.174),i*H/4,.358,.158,.037,.028,i%2?PALE:INK);
  }

  const sail=new Shape();
  sail.moveTo(-.017,.043);sail.lineTo(.036,.060);sail.lineTo(.071,.169);
  sail.lineTo(-.019,.176);sail.lineTo(-.032,.094);sail.closePath();
  const cut=new ExtrudeGeometry(sail,{depth:.019,curveSegments:1,bevelEnabled:false});
  const badge=new CylinderGeometry(.190,.190,.067,20);
  p.push({shape:badge,at:[0,-H-.169,.404],turn:[PI/2,0,0],color:JADE});
  for(let i=0;i<4;i++){
    const a=PI*(.16+i*.5);
    p.push({shape:cut,at:[0,-H-.169,.445],turn:[0,0,a],color:i%2?RED:CREAM});
    add(-sin(a)*.09,-H-.169+cos(a)*.09,.471,.023,.154,.023,INK,a);
  }
  p.push({shape:peg,at:[0,-H-.169,.481],turn:[PI/2,0,0],color:BRASS});
  return frameOf(p);
}
