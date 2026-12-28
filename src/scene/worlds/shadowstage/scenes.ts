import type { GameState,V3 } from "../../../contract.ts";
import { CURTAIN,MATE,NET,SHADOW,WOLF,go,theater } from "../../../sim/shadows.ts";

type Make=(at:V3,heading:number)=>GameState;

function projection(make:Make,act="prowl",mask=1,open=1,at:V3=[-2.35,.9,11.7]){
  const state=make(at,.08),layout=theater(true,true);
  Object.assign(layout.x,{size0:6.03,size1:5.36,sizeW:7.94*mask,mask,curtain:open,fill:act==="prowl"?.68:1,lamp:0,other:1});
  for(const [i,x] of [[SHADOW,-6.9],[MATE,5.72],[WOLF,-.22]]){
    go(layout.parts[i],"cast");
    layout.parts[i].pos[0]=x;
  }
  layout.parts[0].pos[0]=-4.67;
  if(open<.96)go(layout.parts[CURTAIN],open===0?"closed":"closing");
  state.idea=layout;
  if(act==="photo"||act==="wave")return state;
  state.idea=null;
  state.phase="boss";
  state.units=state.units.filter((u)=>u.side==="hero");
  const pos:V3=act==="trap"?[0,0,-6.25]:[.18,0,-2.53];
  state.boss={id:"wolfie",stage:3,act,t:.58,dur:act==="prowl"?7.2:1.1,heading:Math.PI-.12,size:1,pos,vel:[0,0,0],solid:0,x:layout.x,parts:layout.parts};
  if(act==="trap")go(layout.parts[NET],"shut");
  return state;
}

export const scenes:Record<string,(make:Make)=>GameState>={
  photo(make){
    const s=projection(make,"photo");
    s.jail.door=s.jail.inside=0;
    return s;
  },
  theaterLights:(make)=>projection(make,"wave"),
  theaterOpen:(make)=>projection(make),
  theaterCurtain:(make)=>projection(make,"prowl",1,.14),
  theaterReveal:(make)=>projection(make,"flee",.11,1,[.85,.9,5.9]),
  theaterTrap:(make)=>projection(make,"trap",0,1,[1.55,.9,4.9]),
};
