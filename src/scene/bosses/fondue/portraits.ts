/** Duke Fondue and the curl he makes as a hero. */
import { CatmullRomCurve3, ExtrudeGeometry, Mesh, Shape, TubeGeometry, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";

function power(){
  const s=new Shape();
  s.moveTo(-1.05,-.363);
  s.quadraticCurveTo(-.914,-.161,-.568,.017);
  s.bezierCurveTo(-.099,.265,-.146,.713,.453,.799);
  s.bezierCurveTo(.814,.857,1.117,.679,.990,.423);
  s.bezierCurveTo(.924,.315,.816,.281,.720,.299);
  s.bezierCurveTo(.932,.466,.671,.624,.465,.490);
  s.bezierCurveTo(.241,.319,.352,.046,.624,-.043);
  s.lineTo(1.122,-.351);
  s.quadraticCurveTo(.182,-.575,-1.05,-.363);s.closePath();
  const c=new Shape();
  c.moveTo(-.477,.152);c.bezierCurveTo(-.144,.345,-.102,.717,.474,.773);
  c.bezierCurveTo(.792,.811,1.045,.681,.967,.471);
  c.quadraticCurveTo(.891,.427,.870,.367);
  c.bezierCurveTo(1.007,.662,.450,.734,.228,.470);
  c.quadraticCurveTo(-.084,.262,-.477,.152);c.closePath();
  const glaze=(shape:Shape,d:number,b:number)=>new ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:12});
  const p:Piece[]=[
    {shape:glaze(s,.488,.075),at:[0,0,-.298],color:"#773721"},
    {shape:glaze(c,.407,.024),at:[-.01,.019,-.225],color:"#ffe8b3"},
    {shape:new TubeGeometry(new CatmullRomCurve3([
      new Vector3(-.427,.170,.258),new Vector3(-.172,.375,.259),new Vector3(.107,.643,.279),
      new Vector3(.487,.773,.283),new Vector3(.817,.735,.280),new Vector3(.947,.553,.264),
    ]),24,.049,6),color:"#ffe8b3"},
  ];
  for(const [i,points] of [
    [[-.84,-.252,.244],[-.445,-.107,.250],[-.140,.098,.251],[.032,.308,.252]],
    [[.380,.461,.251],[.354,.226,.258],[.531,.039,.255],[.819,-.125,.254]],
    [[-.393,-.365,.256],[-.051,-.301,.263],[.312,-.344,.258],[.602,-.363,.247]],
  ].entries()){
    const rim=new TubeGeometry(new CatmullRomCurve3(points.map(([x,y,z])=>new Vector3(x,y,z))),19,i===0?.031:.023,5);
    p.push({shape:rim,color:i===1?"#d18454":"#b96635"});
  }
  return new Mesh(piecesOf(p),matte({gloss:.57,rim:.69}));
}

const to:V3=[0,1.69,.105];
export const portraits:Portraits={
  faces:{
    1:{act:"float",t:.60,dur:2.4,from:[4.71,3.73,8.90],to,fov:25.5},
    2:{act:"gate",t:.53,dur:1.4,stage:2,from:[-3.86,3.67,9.29],to,fov:26.8},
    3:{act:"drain",t:.70,dur:1.49,stage:3,from:[3.10,3.33,9.43],to,fov:26.4},
    dizzy:{act:"dizzy",t:.87,dur:9,stage:3,from:[-3.49,3.29,9.47],to,fov:27.2},
  },
  hero:{mid:.534,high:1.54,turn:.59},
  turned:{mid:.539,high:1.49,turn:-.51},
  things:{"fondue-power":{make:power,from:[1.27,1.96,5.45],to:[.03,.12,0],fov:25.1}},
};
