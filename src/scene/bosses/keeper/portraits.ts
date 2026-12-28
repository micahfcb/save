/** Face cards for the poised, gathering, diving and dizzy keeper. */
import { CircleGeometry, Group, Mesh, SphereGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { createCatchGlove } from "./gloves.ts";

const from:V3=[1.45,2.96,8.25],to:V3=[0,1.96,.14];
function powerIcon():Group {
  const g=new Group(), shell=createCatchGlove(true), card=new CircleGeometry(.79,45), balls=new SphereGeometry(1,14,9);
  const mat=matte({rim:.53,gloss:.30});
  g.add(new Mesh(piecesOf([
    {shape:card,at:[0,0,-.46],color:"#edca93"},
    {shape:card,at:[0,0,-.445],size:[.924,.924,1],color:"#335f70"},
  ]),mat));
  shell.root.scale.setScalar(.432);
  shell.root.rotation.set(-.19,.24,-.30);
  shell.root.position.set(.080,-.170,.05);
  shell.curl(.40,.64);
  g.add(shell.root);
  g.add(new Mesh(piecesOf([
    {shape:balls,at:[-.27,-.17,.42],size:[.126,.126,.111],color:"#a794ca",glow:.17},
    {shape:balls,at:[-.02,-.21,.495],size:[.121,.127,.100],color:"#e88f90",glow:.15},
    {shape:balls,at:[.23,-.23,.43],size:[.112,.121,.102],color:"#91d5bd",glow:.15},
  ]),mat));
  return g;
}
export const portraits:Portraits={
  faces:{
    1:{act:"ready",t:.53,dur:3.2,from,to,fov:30.5,x:{side:1,lean:0}},
    2:{act:"gather",t:.34,dur:.45,stage:2,from:[1.41,2.85,8.33],to:[.01,1.73,.17],fov:31.0,x:{side:-1,lean:-.76}},
    3:{act:"dive",t:.25,dur:.42,stage:3,from:[.45,2.83,8.49],to:[.57,1.51,.12],fov:32.4,x:{side:1,lean:1}},
    dizzy:{act:"dizzy",t:.48,dur:9,from,to,fov:31.7,x:{side:-1,lean:0}},
  },
  hero:{mid:.51,high:1.40,turn:.35},
  turned:{mid:.52,high:1.42,turn:.26},
  things:{"keeper-power":{make:powerIcon,from:[.28,.53,5.78],to:[0,.036,0],fov:18.5}},
};
