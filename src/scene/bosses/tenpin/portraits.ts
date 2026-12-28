/** Mama's league portraits and her marbled violet bowling ball. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { ball } from "./model.ts";

const to:V3=[0,1.40,0];
export const portraits:Portraits={
  faces:{
    1:{act:"set",t:.54,dur:2,from:[1.43,2.45,8.4],to,fov:22.3},
    2:{act:"lineup",t:.61,dur:2,stage:2,from:[-1.54,2.42,8.53],to,fov:22.4},
    3:{act:"split",t:.77,dur:2.8,stage:3,from:[1.41,2.48,8.38],to,fov:22.9},
    dizzy:{act:"dizzy",t:.78,dur:8,stage:3,from:[-1.37,2.42,8.67],to:[-.275,1.39,0],fov:23.3},
  },
  hero:{mid:.49,high:1.37,turn:.42},
  turned:{mid:.49,high:1.37,turn:-.43},
  things:{
    "tenpin-power":{
      make:()=>new Mesh(ball(true),matte({gloss:.30,rim:.61})),
      from:[.56,.69,3.38],to:[0,0,0],fov:27,
    },
  },
};
