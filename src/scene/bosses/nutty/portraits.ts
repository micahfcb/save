/** Nutty looks out from around his tail. The power image uses the same carved acorns as the field. */
import { Group,Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { nut } from "./model.ts";

const to:V3=[.30,1.31,0];
export const portraits:Portraits={
  faces:{
    1:{act:"walk",t:.57,dur:2,from:[1.63,2.44,8.49],to,fov:23.7},
    2:{act:"peek",t:.62,dur:1.6,stage:2,from:[-.86,2.31,8.63],to:[.34,1.27,0],fov:24,x:{peek:.74}},
    3:{act:"stash",t:.65,dur:2.6,stage:3,from:[1.52,2.36,8.49],to:[.35,1.15,0],fov:24},
    dizzy:{act:"dizzy",t:.89,dur:8,stage:3,from:[1.57,2.30,8.76],to:[.24,1.14,0],fov:24},
  },
  hero:{mid:.54,high:1.59,turn:.42},
  turned:{mid:.55,high:1.61,turn:-.45},
  things:{
    "nutty-power":{
      make:()=>{
        const pair=new Group(),wood=matte({gloss:.27,rim:.56});
        const acorn=new Mesh(nut(true),wood);
        acorn.position.set(-.18,-.03,.29);
        acorn.rotation.set(.12,-.25,-.37);
        pair.add(acorn);
        const next=new Mesh(nut(false),wood);
        next.position.set(.78,.18,-.29);next.rotation.set(-.23,.41,.44);next.scale.setScalar(.63);
        pair.add(next);
        return pair;
      },
      from:[1.10,2.60,5.1],to:[.18,.57,0],fov:27.2,
    },
  },
};
