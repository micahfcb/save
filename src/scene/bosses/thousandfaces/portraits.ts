import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { disguise } from "./model.ts";

const from: V3 = [1.4,2.74,9.6], to: V3 = [0,1.53,0];
export const portraits: Portraits = {
  faces: {
    1: { act:"show", t:.41,dur:1,from,to,fov:21.4 },
    2: { act:"hug", t:.36,dur:1.25,stage:2,from:[-2.18,2.1,9.4],to,fov:22.8 },
    3: { act:"laugh", t:.55,dur:1.5,stage:3,from,to,fov:21.3 },
    dizzy: { act:"dizzy",t:1.2,dur:9,from,to,fov:21 },
  },
  hero:{mid:.504,high:1.13,turn:.38},turned:{mid:.504,high:1.13,turn:.38},
  things:{"thousandfaces-power":{make:()=>new Mesh(disguise(),matte({gloss:.5})),from:[1.35,1.6,8],to:[0,0,0],fov:16.8}},
};
