/** The shell crest and ruined arch stay visible as the Sultan braces, floods, and bows. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { sandwall } from "./model.ts";

const to:V3=[0,1.78,.122];
export const portraits:Portraits={
  faces:{
    1:{act:"cast",t:.64,dur:1.9,from:[2.48,3.54,10.75],to,fov:25.4},
    2:{act:"flood",t:.53,dur:1.4,stage:2,from:[-2.78,3.68,10.49],to,fov:26.9},
    3:{act:"bow",t:.53,dur:1.3,stage:3,from:[2.42,3.76,10.35],to:[0,1.74,.22],fov:27.1},
    dizzy:{act:"dizzy",t:.89,dur:8,stage:3,from:[-2.53,3.61,10.48],to,fov:27.7},
  },
  hero:{mid:.514,high:1.57,turn:.39},turned:{mid:.518,high:1.61,turn:-.42},
  things:{"sultan-power":{
    make:()=>new Mesh(sandwall(true),matte({gloss:.18,rim:.54})),
    from:[2.93,2.89,7.98],to:[0,.51,.07],fov:32.8,
  }},
};
