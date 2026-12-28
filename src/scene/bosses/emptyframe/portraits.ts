/** Front oblique to show the open centre, frame depth and joyful tears. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { door } from "./model.ts";

const to:V3=[0,1.48,0];
export const portraits:Portraits={
  faces:{
    1:{act:"lure",t:.57,dur:2.10,from:[1.58,2.40,8.0],to,fov:25.7},
    2:{act:"rewind",t:.72,dur:1.90,stage:2,from:[-1.48,2.53,8.25],to,fov:25.5},
    3:{act:"cry",t:.47,dur:2.55,stage:3,from:[1.23,2.46,8.14],to,fov:25.3},
    dizzy:{act:"dizzy",t:.91,dur:8,stage:3,from:[-1.62,2.43,8.37],to,fov:25.8},
  },
  hero:{mid:.503,high:1.43,turn:.363},
  turned:{mid:.508,high:1.47,turn:-.359},
  things:{
    "emptyframe-power":{
      make:()=>new Mesh(door(true),matte({gloss:.24,rim:.45})),
      from:[1.85,2.05,6.3],to:[0,1.05,0],fov:24,
    },
  },
};
