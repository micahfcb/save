/** The stepped head and broad pip panel stay in the portrait. */
import { Group, Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { tile } from "./model.ts";

function row(){
  const root=new Group(),geometry=tile(true),material=matte({gloss:.31,rim:.56});
  for(const [i,[x,z,tilt]] of [[-.64,-.33,.20],[0,.04,.52],[.64,.41,.87]].entries()){
    const t=new Mesh(geometry,material);
    t.position.set(x,0,z);
    t.rotation.set(tilt,-.13+.09*i,-.053-.034*i);
    root.add(t);
  }
  return root;
}
const to:V3=[0,1.94,.04];
export const portraits:Portraits={
  faces:{
    1:{act:"build",t:.54,dur:2.1,from:[2.73,3.57,10.77],to,fov:24.2},
    2:{act:"chain",t:.47,dur:1.9,stage:2,from:[-2.87,3.48,10.52],to,fov:25.9},
    3:{act:"bow",t:.58,dur:1.4,stage:3,from:[2.36,3.70,10.64],to,fov:25.4},
    dizzy:{act:"dizzy",t:.90,dur:8,stage:3,from:[-2.72,3.57,10.57],to,fov:26.7},
  },
  hero:{mid:.514,high:1.56,turn:.39},turned:{mid:.518,high:1.58,turn:-.42},
  things:{"dom-power":{make:row,from:[2.15,2.81,5.67],to:[.10,.58,.32],fov:24.7}},
};
