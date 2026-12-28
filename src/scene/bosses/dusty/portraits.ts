/** The rover and its smaller helpers in the interface. */
import { Group } from "three";
import type { V3 } from "../../../contract.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { createHelper } from "./helpers.ts";

const front:V3=[3.6,2.88,8.7],center:V3=[0,1.62,.17];
export const portraits:Portraits={
  faces:{
    1:{act:"ready",t:.61,dur:2,from:front,to:center,fov:23,x:{cmd:-1}},
    2:{act:"turn",t:.21,dur:.34,stage:2,from:[-3.3,2.8,8.65],to:center,fov:23.4,x:{cmd:1,drive:0}},
    3:{act:"shake",t:.19,dur:.38,stage:3,from:[2.86,3.19,8.82],to:center,fov:24.1,x:{cmd:2,crater:1,wrong:1}},
    dizzy:{act:"dizzy",t:.78,dur:7,from:[-2.36,2.83,8.1],to:[0,1.52,.18],fov:24,x:{cmd:-1}},
  },
  hero:{mid:.71,high:1.57,turn:.47},turned:{mid:.71,high:1.57,turn:.36},
  things:{
    "dusty-power":{
      make(){
        const root=new Group(),locations:readonly V3[]=[[-.58,0,.23],[.58,0,.20],[0,0,-.69]];
        for(const [i,pos] of locations.entries()){
          const mini=createHelper(true);
          mini.root.matrix.makeRotationY([.28,-.39,.16][i]).setPosition(...pos);
          mini.pose(1,.44+i*.66,i*.31,.24);
          root.add(mini.root);
        }
        return root;
      },
      from:[2.25,3.6,6.2],to:[0,.34,0],fov:16,
    },
  },
};
