/** Local reference views of the zipper through a bend, jam, retreat and finish. */
import type { Boss,GameState,V3 } from "../../../contract.ts";
import { ZIP_TRACKS,zipPose } from "../../../sim/zip-route.ts";
import { ZIP_STAGES,ZIP_STANDS } from "../../../worlds/zipperland.ts";

type Make=(at:V3,heading:number)=>GameState;
const PLACES:readonly V3[]=[[-4.6,.14,6],[5.2,.14,3.4],[-1.2,.14,-3],[-8,.14,-1.4],[8.4,.14,-4.6]];

function wave(make:Make){
  const s=make([-2.4,.90,11.4],.064);
  s.idea={x:{caught:1},parts:PLACES.map((pos,i)=>({id:"pocket",pos:[...pos],heading:i*.51,act:i===0?"shut":"open",t:.25,dur:i===0?7:0}))};
  return s;
}

function zipper(make:Make,stage:number,act:string,at:V3,i=-1,s=0){
  const state=make(at,0);state.phase="boss";state.units=state.units.filter(u=>u.side==="hero");
  for(const [j,u] of state.units.slice(1).entries())u.pos=[at[0]+(j%2===0?-1:1)*(2.28+j*.89),.02,at[2]+1.17+j*.64];
  const b:Boss={id:"zippy",stage,act,t:.32,dur:act==="reopen"?.68:act==="sealed"?.8:0,
    heading:Math.PI,pos:[...ZIP_STANDS[stage-1]],vel:[0,0,0],size:1,solid:0,x:{at:i,by:i>=0?state.active:0,s,back:0,jam:Number(act==="jam"),demo:0},
    parts:ZIP_TRACKS.map((p,r)=>({...zipPose(r,r===i?s:0),id:p.id,act:ZIP_STAGES[stage-1].includes(r)?r===i?act==="jam"?"jam":"pull":"ready":"off",t:.32,dur:0})),
  };
  for(let q=0;q<ZIP_TRACKS.length;q++)b.x[`z${q}`]=q===i?s/ZIP_TRACKS[q].length:0;
  const twisted=stage===1?undefined:stage===2?1:3;
  b.parts!.push({id:"jam-tooth",...(twisted===undefined?zipPose(0,0):zipPose(twisted,ZIP_TRACKS[twisted].jam!)),
    act:twisted===undefined?"off":act==="jam"?"jam":"curl",t:.32,dur:0});
  state.boss=b;return {state,b,parts:b.parts!};
}
function close(b:Boss,i:number){
  const end=ZIP_TRACKS[i].length;
  Object.assign(b.parts![i],zipPose(i,end),{act:"closed"});
  b.x[`z${i}`]=1;
}

export const scenes:Record<string,(make:Make)=>GameState>={
  photo(make){
    const {state}=zipper(make,3,"zip",[-1.5,.9,14.0],2,6.84);
    return state;
  },
  zipWave:make=>wave(make),
  zipTurn:make=>zipper(make,1,"zip",[-4.0,.04,4.8],0,7.1).state,
  zipJam(make){
    const {state,b}=zipper(make,2,"jam",[7.78,.04,5.4],1,6.76);b.x.back=.42;return state;
  },
  zipFree(make){
    const {state,b,parts}=zipper(make,2,"zip",[7.75,.04,4.81],1,6.15);b.x.back=1;parts[4].act="straight";return state;
  },
  zipBoth:make=>zipper(make,3,"ready",[.86,.04,13.2]).state,
  zipReopen(make){
    const {state,b,parts}=zipper(make,3,"reopen",[4.84,.04,5.36],3,7.88);
    close(b,2);b.x.at=-1;b.x.by=0;b.x.abandoned=3;parts[3].act="ready";return state;
  },
  zipSealed(make){
    const {state,b,parts}=zipper(make,3,"sealed",[1.59,.04,-1.7]);
    close(b,2);close(b,3);parts[3].act="close";parts[4].act="off";b.x.sealed=3;return state;
  },
};
