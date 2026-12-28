/** The stage twirl, the pull and the departing skirt. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { spiral } from "./model.ts";

const to:V3=[0,1.46,0];
export const portraits:Portraits={
  faces:{
    1:{act:"walk",t:.59,dur:1.9,from:[1.53,2.51,8.68],to,fov:24.5},
    2:{act:"tug",t:.62,dur:2,stage:2,from:[-1.66,2.56,8.58],to:[-.037,1.45,0],fov:24.6},
    3:{act:"unwind",t:.71,dur:1.5,stage:3,from:[1.48,2.44,8.70],to:[.12,1.43,0],fov:25.3,x:{skirt:.48}},
    dizzy:{act:"dizzy",t:1.01,dur:8,stage:3,from:[-1.12,2.49,8.74],to,fov:24.9,x:{skirt:1}},
  },
  hero:{mid:.49,high:1.43,turn:.46},
  turned:{mid:.49,high:1.46,turn:-.47},
  things:{
    "lolly-power":{
      make:()=>new Mesh(spiral(true),matte({gloss:.38,rim:.59})),
      from:[1.63,3.39,3.62],to:[.19,.058,-.04],fov:31.1,
    },
  },
};
