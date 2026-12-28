/** Stan's handle and perfs remain in frame even when he bends to stamp. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { letter } from "./model.ts";

const to:V3=[0,1.68,.05];
export const portraits:Portraits={
  faces:{
    1:{act:"delivery",t:.58,dur:1.9,from:[2.55,3.30,9.78],to,fov:23.6},
    2:{act:"stamp",t:.52,dur:1.2,stage:2,from:[-2.81,3.39,9.65],to,fov:24.0},
    3:{act:"box",t:.72,dur:2.9,stage:3,from:[2.41,3.32,9.64],to,fov:23.7},
    dizzy:{act:"dizzy",t:.91,dur:9,stage:3,from:[-2.60,3.43,9.68],to,fov:25.2},
  },
  hero:{mid:.506,high:1.47,turn:.48},turned:{mid:.508,high:1.47,turn:-.49},
  things:{"stamps-power":{
    make:()=>new Mesh(letter(true),matte({gloss:.22,rim:.55})),
    from:[1.06,1.30,2.89],to:[0,0,0],fov:23.2,
  }},
};
