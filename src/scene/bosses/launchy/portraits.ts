/** Launchy's anxious cabin, flight surprise, relief and rocket hop button. */
import type { Portraits } from "../../cast/dev/faces.ts";
import { powerPortrait } from "./boost.ts";

export const portraits:Portraits={
  faces:{
    1:{act:"work",t:.41,dur:1.03,from:[1.63,2.45,8.84],to:[0,1.73,.11],fov:20.6},
    2:{act:"count",t:.61,dur:1.2,stage:2,from:[-1.32,2.66,8.71],to:[0,1.76,.09],fov:20.6,x:{flame:.14}},
    3:{act:"ascent",t:.33,dur:1.85,stage:3,from:[1.24,2.58,8.76],to:[.01,1.73,.11],fov:21.0,x:{flame:.89,wind:.24,flight:.18}},
    dizzy:{act:"chute",t:1.35,dur:2.7,from:[-1.58,2.57,8.63],to:[.02,1.75,.11],fov:21.1,x:{chute:1}},
  },
  hero:{mid:.56,high:1.24,turn:.44,t:.37},
  turned:{mid:.57,high:1.26,turn:-.49,t:.44},
  things:{"launchy-power":{make:powerPortrait,from:[2.17,2.66,7.22],to:[.28,1.17,.18],fov:24.6}},
};
