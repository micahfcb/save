/** Reactions for a paper body. The corner shape follows distance, independently of the face. */
import { Matrix4 } from "three";
import type { MoodName } from "../../bricks/face.ts";
import type { Curls } from "./foil.ts";
import { J, JOINT } from "./model.ts";

type Turn=[number,number,number];
export type PeelPose={corner?:number;peel?:number;mask?:boolean};
export type Pose=Turn[] & {lift?:number;depth?:number;stretch?:number;mask?:number};

const {PI,sin,cos}=Math;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const k=clamp(v);return k*k*(3-2*k);};

export function curlsOf(stage:number,x:Record<string,number>,act="",k=0):Curls {
  const unwind=act==="restick"?1-smooth(k):1;
  const left=unwind*clamp(Math.max(x.left??0,x.corner===0?x.peel??0:0));
  const right=unwind*clamp(Math.max(x.right??0,x.corner===1?x.peel??0:0));
  return [stage===2?-1:left,stage===1?-1:right,-1,-1];
}
export function moodOf(act:string,k=0):MoodName {
  switch(act){
    case "enter":return "proud";
    case "ready":return "smug";
    case "pulling":return k<.37?"scared":"shout";
    case "peel-off":
    case "snap":
    case "spin":
    case "toss":return "shout";
    case "restick":return k<.31?"scared":"smug";
    case "warn":return "angry";
    case "dizzy":
    case "flying":
    case "squashed":return "dizzy";
    case "carried":return "scared";
    case "jailed":
    case "sorry":return "sad";
    case "turned":return "smug";
    case "kick":
    case "cheer":
    case "swapIn":return "proud";
    default:return "glad";
  }
}
export function glowOf(act:string,t:number,k:number):number {
  if(act==="warn")return .09+.15*smooth(k)*(.66+.34*sin(t*18));
  if(act==="peel-off"||act==="snap")return .32*Math.exp(-t*6);
  if(act==="pulling")return .13*smooth(k);
  return 0;
}

export function pose(act:string,t:number,k:number,way:number,fast:number,time:number,foil?:PeelPose):Pose {
  const o:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,armL,armR,legL,legR,cape]=o;
  const side=foil?.corner===1?1:-1, pull=clamp(foil?.peel??k);
  const sway=sin(way*5.4)*fast, breeze=sin(time*2.5);
  o.lift=.035*Math.abs(sway);
  o.depth=0;
  o.stretch=1;
  o.mask=Number(foil?.mask??act==="turned");
  body[2]=.10*sway;
  body[0]=.11*fast+.021*breeze;
  head[2]=-.08*sway + .031*cos(time*3.1);
  head[1]=.065*breeze;
  armL[0]=-.64*sway;
  armR[0]=.64*sway;
  armL[2]=.09;
  armR[2]=-.09;
  legL[0]=.57*sway;
  legR[0]=-.57*sway;
  cape[0]=.17+.47*fast+.061*sin(time*7.2);
  cape[2]=.06*sway;

  switch(act){
    case "enter":{
      const greet=sin(PI*k);
      body[1]=.16*greet;
      head[2]=-.16*greet;
      head[0]=-.11*greet;
      break;
    }
    case "ready":
      head[2]=.071*cos(time*3.4);
      head[1]=.08*sin(time*1.6);
      break;
    case "pulling":{
      const tense=smooth(pull), chatter=sin(t*17.4)*tense;
      body[0]=-.102*tense;
      body[2]=side*(.089*tense+.045*chatter);
      head[2]=-side*.245*tense+.048*chatter;
      head[0]=.12*tense;
      head[1]=.24*side*tense;
      o.stretch=1+.05*tense;
      break;
    }
    case "peel-off":{
      const spring=sin(PI*clamp(k)), slip=smooth(k);
      body[0]=-.36*spring+.13*slip;
      body[1]=side*.31*spring;
      body[2]=-side*.12*spring;
      head[0]=.29*spring;
      head[2]=side*.21*spring;
      o.lift=.22*spring;
      o.depth=.26*spring;
      break;
    }
    case "restick":{
      const flap=sin(t*28)*Math.exp(-t*7);
      body[0]=.12*flap;
      body[2]=.10*flap;
      head[1]=-.15*flap;
      o.depth=.10*flap;
      break;
    }
    case "warn":{
      const hold=smooth(k);
      body[2]=.05*sin(t*17)*hold;
      head[0]=.088*hold;
      head[2]=-.22*hold;
      break;
    }
    case "snap":{
      const snap=sin(PI*clamp(k*1.6));
      body[0]=.24*snap;
      body[2]=.18*snap;
      head[0]=-.28*snap;
      head[2]=-.19*snap;
      o.depth=.25*snap;
      o.lift=.15*snap;
      break;
    }
    case "dizzy":
    case "squashed":{
      const droop=sin(t*4.4);
      body[2]=.22*droop;
      body[0]=.071*cos(t*4.4);
      head[2]=-.26*droop;
      head[0]=.16+.12*cos(t*4.4);
      armL[2]=.62;
      armR[2]=-.62;
      o.stretch=.93+.043*droop;
      break;
    }
    case "carried":
    case "flying":
      body[2]=.21*sin(t*9);
      head[2]=.15*sin(t*11);
      armL[2]=1.05+.38*sin(t*15);
      armR[2]=-1.05+.38*sin(t*15);
      break;
    case "jailed":
    case "sorry":
      head[0]=.31;
      head[2]=-.17;
      armL[0]=armR[0]=-.49;
      break;
    case "grab":
    case "toss":
    case "spin":
      armL[0]=armR[0]=-1.37;
      break;
    case "carry":
    case "catchAndSlam":
      armL[0]=armR[0]=-2.31;
      break;
    case "kick":{
      const tap=sin(PI*clamp(t/.22));
      legR[0]=-1.45*tap;
      body[0]=-.13*tap;
      armL[0]=-.55*tap;
      armR[0]=.64*tap;
      break;
    }
    case "cheer":
    case "swapIn":
      armL[2]=1.24+.34*sin(t*12);
      armR[2]=-1.24+.34*sin(t*12);
      o.lift+=.14*Math.abs(sin(t*8));
      break;
  }
  return o;
}

const rot=new Matrix4(), pivot=new Matrix4();
const values=[0,1,2] as const;
const follow=(old:number|undefined,to:number|undefined,soft:number, fallback=0)=>
  (old??fallback)+((to??fallback)-(old??fallback))*soft;
export function bend(bones:Matrix4[],now:Pose,target:Pose,soft:number):void {
  const lift=now.lift=follow(now.lift,target.lift,soft);
  const depth=now.depth=follow(now.depth,target.depth,soft);
  const stretch=now.stretch=follow(now.stretch,target.stretch,soft,1);
  const mask=now.mask=follow(now.mask,target.mask,soft);
  for(const i of [J.body,J.head,J.armL,J.armR,J.legL,J.legR,J.cape,J.mask]){
    const turn=now[i],to=target[i],[x,y,z]=JOINT[i];
    for(const a of values)turn[a]+=(to[a]-turn[a])*soft;
    const b=bones[i].makeTranslation(x,y+(i===J.body?lift:0),z+(i===J.body?depth:0))
      .multiply(rot.makeRotationY(turn[1])).multiply(rot.makeRotationZ(turn[2])).multiply(rot.makeRotationX(turn[0]));
    if(i===J.body)b.multiply(rot.makeScale(1+(1-stretch)*.33,stretch,1));
    if(i===J.mask){const v=Math.max(.0005,mask);b.multiply(rot.makeScale(v,v,v));}
    b.multiply(pivot.makeTranslation(-x,-y,-z));
    if(i!==J.body)b.premultiply(bones[i===J.mask?J.head:J.body]);
  }
}
