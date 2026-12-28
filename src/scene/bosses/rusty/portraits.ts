/** The lookout, the birdhouse bow, and the patch of moss from Rusty's power. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { sprig } from "./model.ts";

const to:V3=[0,1.46,0];
export const portraits:Portraits={
  faces:{
    1:{act:"look",t:.68,dur:2,from:[1.62,2.48,8.70],to,fov:24},
    2:{act:"bow",t:.96,dur:2,stage:2,from:[-1.71,2.50,8.44],to:[0,1.38,.26],fov:24},
    3:{act:"surrender",t:.84,dur:2,stage:3,from:[1.82,2.61,8.70],to:[0,1.35,.27],fov:24.2},
    dizzy:{act:"dizzy",t:1.02,dur:8,stage:3,from:[1.48,2.47,8.64],to,fov:24.4},
  },
  hero:{mid:.49,high:1.43,turn:.46},
  turned:{mid:.49,high:1.44,turn:-.50},
  things:{
    "rusty-power":{
      make:()=>new Mesh(sprig(true),matte({rim:.49,gloss:.17})),
      from:[.49,1.87,4.39],to:[0,.30,0],fov:21.3,
    },
  },
};
