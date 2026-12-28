/** Drizzle watching the lamp and sliding, with the toy rainbow as the power icon. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { arc } from "./model.ts";

const to:V3=[0,1.40,0];
export const portraits:Portraits={
  faces:{
    1:{act:"aim",t:.59,dur:2,from:[1.52,2.53,8.62],to,fov:24.8},
    2:{act:"trace",t:.77,dur:1.7,stage:2,from:[-1.52,2.51,8.58],to:[-.04,1.40,.07],fov:25},
    3:{act:"slide",t:.61,dur:2.4,stage:3,from:[1.53,2.55,8.64],to:[0,1.42,.13],fov:25},
    dizzy:{act:"dizzy",t:1.18,dur:8,stage:3,from:[1.39,2.57,8.91],to,fov:25.7},
  },
  hero:{mid:.49,high:1.47,turn:.43},
  turned:{mid:.49,high:1.49,turn:-.43},
  things:{
    "drizzle-power":{
      make:()=>{
        const slide=new Mesh(arc(true),matte({gloss:.28,rim:.53}));
        slide.rotation.y=-.31;
        slide.position.set(.70,0,-2.11);
        return slide;
      },
      from:[3.61,3.46,5.18],to:[-.16,.52,.07],fov:42.6,
    },
  },
};
