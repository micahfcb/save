/** Big Yawn's sleepy reactions, his cape and the feather power. */
import type { Portraits } from "../../cast/dev/faces.ts";
import { powerPortrait } from "./feather.ts";

export const portraits:Portraits={
  faces:{
    1:{act:"bed",t:.43,dur:1,from:[1.65,3,9.5],to:[.16,2.34,.09],fov:20.5},
    2:{act:"puff",t:.54,dur:1.05,stage:2,from:[-.91,3.10,9.8],to:[.15,2.33,.13],fov:21.6},
    3:{act:"snore",t:.69,dur:1.2,stage:3,x:{blanket:.81,recline:.67},from:[1.06,3.12,9.68],to:[.16,2.31,.09],fov:20.8},
    dizzy:{act:"dizzy",t:.66,dur:9,from:[-1.48,3.04,9.48],to:[.1,2.31,.095],fov:21.4},
  },
  hero:{mid:.57,high:1.3,turn:.54,t:.44},
  turned:{mid:.58,high:1.3,turn:-.45,t:.49},
  things:{"yawn-power":{make:powerPortrait,from:[1.12,1.07,5.45],to:[.12,.09,.04],fov:23.4}},
};
