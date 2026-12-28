/** Four woodshop reactions, two hero badges and the mallet power. */
import type { Portraits } from "../../cast/dev/faces.ts";
import { powerPortrait } from "./mallet.ts";

export const portraits: Portraits = {
  faces:{
    1:{act:"lure",t:.43,dur:1.2,from:[1.7,2.88,8.5],to:[0,2.16,.15],fov:17.2},
    2:{act:"balance",t:.46,dur:.91,stage:2,x:{tilt:-.27,impact:.39,side:-1},from:[-1.55,3.04,8.21],to:[-.02,2.16,.18],fov:18.1},
    3:{act:"stamp",t:.36,dur:.65,stage:3,x:{tilt:.39,impact:.81,side:1},from:[1.58,2.88,8.44],to:[.05,2.12,.18],fov:17.9},
    dizzy:{act:"dizzy",t:.69,dur:9,from:[-1.81,2.86,8.23],to:[0,2.1,.13],fov:17.8},
  },
  hero:{mid:.55,high:1.24,turn:.56,t:.39},
  turned:{mid:.56,high:1.22,turn:-.49,t:.47},
  things:{"splinter-power":{make:powerPortrait,from:[3.3,2.71,6.38],to:[.05,1.10,0],fov:23.0}},
};
