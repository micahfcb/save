/** Front three-quarter views of the stitched ghost, and the curled quilt power portrait. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { blanket } from "./model.ts";

const to:V3=[.05,1.26,0];
export const portraits:Portraits={
  faces:{
    1:{act:"still",t:.51,dur:2,from:[1.56,2.56,8.58],to,fov:25.1},
    2:{act:"pin",t:.68,dur:1.6,stage:2,from:[-1.63,2.43,8.59],to:[-.105,1.17,0],fov:26,x:{closed:1}},
    3:{act:"tuck",t:.72,dur:1.4,stage:3,from:[1.52,2.47,8.68],to:[0,1.03,0],fov:26,x:{closed:1.65}},
    dizzy:{act:"dizzy",t:1.09,dur:8,stage:3,from:[1.41,2.19,8.76],to:[.112,.93,0],fov:27.2,x:{closed:2}},
  },
  hero:{mid:.56,high:1.55,turn:.48},
  turned:{mid:.56,high:1.57,turn:-.50},
  things:{
    "patch-power":{
      make:()=>{
        const quilt=new Mesh(blanket(true),matte({gloss:.19,rim:.49}));
        quilt.rotation.set(.22,-.33,-.07);
        return quilt;
      },
      from:[.93,2.68,4.10],to:[0,.16,0],fov:35.2,
    },
  },
};
