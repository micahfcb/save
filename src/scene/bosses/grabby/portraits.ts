/** Grabby's glance, determination, strained frown, and prize claw. */
import type { Portraits } from "../../cast/dev/faces.ts";
import { powerPortrait } from "./power.ts";

export const portraits:Portraits={
  faces:{
    1:{act:"track",t:.45,dur:1,from:[2.35,2.41,8.1],to:[0,1.37,.12],fov:21.8,x:{grip:.15}},
    2:{act:"grip",t:.22,dur:.42,stage:2,from:[-2.41,2.52,8.1],to:[0,1.34,.12],fov:21.4,x:{grip:.88}},
    3:{act:"strain",t:.69,dur:1,stage:3,from:[1.84,2.27,8.1],to:[0,1.39,.10],fov:21.5,x:{grip:1,strain:.8,heavy:1}},
    dizzy:{act:"dizzy",t:.67,dur:9,from:[-2.25,2.37,8.2],to:[0,1.34,.10],fov:20.9,x:{grip:.32,snapped:1}},
  },
  hero:{mid:.64,high:1.37,turn:.56,t:.42},
  turned:{mid:.64,high:1.36,turn:-.48,t:.51},
  things:{"grabby-power":{make:powerPortrait,from:[1.81,2.68,7.8],to:[0,1.79,.09],fov:26.7}},
};
