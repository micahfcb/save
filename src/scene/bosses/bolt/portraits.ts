/** Both heads and the exposed spiral stay in the card. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { nut } from "./model.ts";

const to:V3=[0,1.804,.05];
export const portraits:Portraits={
  faces:{
    1:{act:"enter",t:.54,dur:1.1,from:[2.07,4.08,9.65],to,fov:24.0},
    2:{act:"stuck",t:.58,dur:2.7,stage:2,from:[-2.37,3.85,9.69],to,fov:24.6},
    3:{act:"free",t:.65,dur:2.1,stage:3,from:[2.43,3.83,9.73],to,fov:25.4},
    dizzy:{act:"dizzy",t:.94,dur:9,stage:3,from:[-2.21,3.46,9.62],to,fov:27.0},
  },
  hero:{mid:.52,high:1.56,turn:.29},turned:{mid:.52,high:1.57,turn:-.31},
  things:{"bolt-power":{
    make:()=>new Mesh(nut(true),matte({gloss:.46,rim:.69})),
    from:[1.68,2.52,1.89],to:[0,0,0],fov:20.1,
  }},
};
