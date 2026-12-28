/** Frank's picnic reactions, his cape and his mustard ribbon. */
import type { Portraits } from "../../cast/dev/faces.ts";
import { powerPortrait } from "./mustard.ts";
export const portraits:Portraits={
  faces:{
    1:{act:"wait",t:.41,dur:1,from:[2.9,2.28,8.8],to:[.06,1.32,1.76],fov:19.1},
    2:{act:"misfit",t:.42,dur:.91,stage:2,from:[-2.51,2.64,8.72],to:[-.03,1.36,1.8],fov:19.6,x:{bend:.53,side:-1}},
    3:{act:"fit",t:.52,dur:1.05,stage:3,from:[2.2,2.48,8.5],to:[.04,1.36,1.83],fov:19.9,x:{bend:.84}},
    dizzy:{act:"dizzy",t:.66,dur:9,from:[-2.38,2.46,8.8],to:[0,1.33,1.78],fov:19.8},
  },
  hero:{mid:.53,high:1.24,turn:.56,t:.38},
  turned:{mid:.53,high:1.24,turn:-.52,t:.48},
  things:{"frank-power":{make:powerPortrait,from:[2.16,3.02,6.15],to:[.06,.63,.03],fov:21.8}},
};
