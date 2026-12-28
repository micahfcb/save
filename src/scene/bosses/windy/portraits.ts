/** Windy times the putt, follows it to the roof and brandishes a spare sail. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { wing } from "./model.ts";

const to:V3=[0,1.86,.10];
export const portraits:Portraits={
  faces:{
    1:{act:"ready",t:.63,dur:2,from:[2.81,3.54,10.67],to,fov:25.0},
    2:{act:"roll",t:.71,dur:2.4,stage:2,from:[-2.81,3.41,10.53],to,fov:25.4},
    3:{act:"roof",t:.74,dur:2.2,stage:3,from:[2.51,3.58,10.53],to:[0,1.84,.18],fov:25.6},
    dizzy:{act:"dizzy",t:1.06,dur:8,stage:3,from:[-2.71,3.48,10.53],to,fov:26},
  },
  hero:{mid:.50,high:1.52,turn:.48},
  turned:{mid:.50,high:1.56,turn:-.48},
  things:{
    "windy-power":{
      make:()=>new Mesh(wing(true),matte({gloss:.21,rim:.56})),
      from:[2.28,3.22,4.38],to:[0,.04,1.12],fov:28.8,
    },
  },
};
