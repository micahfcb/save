/** Leave room on the left for Cammy's profile and tail coil. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { veil } from "./model.ts";

const to:V3=[-.246,1.414,.023];
export const portraits:Portraits={
  faces:{
    1:{act:"hide",t:.59,dur:1.9,from:[2.90,3.11,8.12],to,fov:25.7},
    2:{act:"reveal",t:.51,dur:1.4,stage:2,from:[2.16,3.08,8.15],to,fov:25.8},
    3:{act:"pin",t:.58,dur:1.7,stage:3,from:[2.87,3.31,8.03],to,fov:26.7},
    dizzy:{act:"dizzy",t:.88,dur:8,stage:3,from:[1.82,3.20,8.62],to,fov:26.6},
  },
  hero:{mid:.515,high:1.55,turn:.385},turned:{mid:.521,high:1.72,turn:-.335},
  things:{"cammy-power":{
    make:()=>new Mesh(veil(true),matte({gloss:.20,rim:.55})),
    from:[2.18,2.61,6.67],to:[0,.96,0],fov:24.6,
  }},
};
