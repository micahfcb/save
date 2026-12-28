/** Crown and jelly expressions in the cast cards, plus the trampoline button. */
import { Group, Mesh, RingGeometry, SphereGeometry, TorusGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { AQUA, GOLD, PALE } from "./crown.ts";
import { arrow, createJellyPad } from "./pad.ts";

const from:V3=[1.93,5.10,10.22],to:V3=[0,2.61,.29];
function button():Group {
  const root=new Group(), pad=createJellyPad(true), orb=new SphereGeometry(1,16,9);
  pad.root.scale.setScalar(.83);
  pad.shape({squash:1.16,wave:.07,phase:.48},.49);
  root.add(pad.root);
  const mat=matte({rim:.66,gloss:.43});
  root.add(new Mesh(piecesOf([
    {shape:new RingGeometry(.923,1.018,42).rotateX(-Math.PI/2),at:[0,.024,0],color:AQUA,glow:.21},
    {shape:new TorusGeometry(.16,.031,7,24),at:[0,.83,.31],turn:[Math.PI/2,0,0],color:PALE,glow:.17},
    {shape:orb,at:[0,1.054,.335],size:[.132,.123,.136],color:"#a493d4",glow:.16},
    {shape:orb,at:[.37,.727,.102],size:[.077,.076,.071],color:PALE,glow:.26},
    {shape:orb,at:[-.36,.778,.109],size:[.068,.065,.061],color:GOLD,glow:.22},
    {shape:arrow(),at:[.35,.905,.188],size:[.293,.293,1],turn:[0,.05,-.38],color:PALE,glow:.52},
  ]),mat));
  return root;
}

export const portraits:Portraits={
  faces:{
    1:{act:"ready",t:.51,dur:3.3,from,to,fov:34.1,x:{jelly:1,charge:0}},
    2:{act:"echo",t:.29,dur:.65,stage:2,from:[1.92,5.46,10.48],to:[0,2.91,.27],fov:36.2,x:{jelly:1,charge:1}},
    3:{act:"crown-hit",t:.37,dur:.77,stage:3,from:[1.59,4.50,8.86],to:[0,2.18,.24],fov:35.0,x:{jelly:.81,charge:3}},
    dizzy:{act:"dizzy",t:.56,dur:9,stage:3,from,to,fov:34.8,x:{jelly:.93,charge:3}},
  },
  hero:{mid:.52,high:1.43,turn:.38},
  turned:{mid:.53,high:1.43,turn:.31},
  things:{"wobble-power":{make:button,from:[1.91,3.27,4.82],to:[0,.45,0],fov:22.5}},
};
