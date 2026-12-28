/** Local camera checks for a correct turn, a crater recovery, and parking. */
import type { GameState,V3 } from "../../../contract.ts";
import { dusty,dustyNext } from "../../../sim/bosses/dusty.ts";
import { DUSTY_ARROWS,DUSTY_ROUTES,rovervalley } from "../../../worlds/rovervalley.ts";

type Make=(at:V3,heading:number)=>GameState;
const DURATION:Record<string,number>={turn:.34,shake:.38,back:.34,park:.92};

function drive(make:Make,stage:number,act:string,at:number,cmd:number,progress:number,hero:V3){
  const state=make(hero,0);
  state.phase="boss";
  state.units=state.units.filter(u=>u.side==="hero");
  for(const [i,u] of state.units.slice(1).entries())u.pos=[(i%2===0?-1:1)*(8+i),.02,5.5-i];
  state.jail.inside=0;
  state.jail.door=0;
  const board=DUSTY_ROUTES[stage-1],base=board[at],order=DUSTY_ARROWS[cmd],danger=act==="shake"||act==="back";
  const b=dusty.create({spec:rovervalley} as Parameters<typeof dusty.create>[0],stage);
  const dur=DURATION[act]??0;
  Object.assign(b,{act,dur,t:dur*progress,heading:order.heading});
  Object.assign(b.x,{at,cmd,drive:danger?1:0,crater:Number(danger),wrong:Number(danger||act!=="park"&&dustyNext(b,at)!==cmd),demo:0});
  const drift=act==="shake"?.58:act==="back"?.58*(1-progress):0;
  const destination=act==="park"?board.at(-1)!:base;
  b.pos=[destination[0]+order.x*drift,0,destination[2]+order.z*drift];
  const parts=b.parts!;
  parts[cmd].act="selected";
  if(danger)parts[8].act="near";
  if(act==="park")parts[9].act="parked";
  for(const [i,p] of parts.slice(3,8).entries()){
    if(!board[i])continue;
    const next=i===at?cmd:dustyNext(b,i);
    p.act=i<at?"done":i===at?"active":"ahead";
    if(next>=0)p.heading=DUSTY_ARROWS[next].heading;
  }
  state.boss=b;
  return state;
}

export const scenes:Record<string,(make:Make)=>GameState>={
  photo:make=>drive(make,3,"turn",2,1,.86,[0,.9,10.3]),
  dustyTurn:make=>drive(make,2,"turn",1,1,.7,[-4.9,.9,7]),
  dustyCrater:make=>drive(make,3,"shake",0,2,.51,[4.9,.9,7]),
  dustyBack:make=>drive(make,3,"back",0,2,.53,[4.9,.9,7]),
  dustyPark:make=>drive(make,3,"park",4,2,.65,[4.9,.9,7]),
};
