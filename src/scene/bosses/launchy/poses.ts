/** Flight leans before the roll catches up. Arms stay close during ascent and open when the canopy fills. */
import { Matrix4 } from "three";
import type { MoodName } from "../../bricks/face.ts";
import { J,JOINT } from "./model.ts";

export type Pose=[number,number,number][];
export type Flight={thrust?:number;tremble?:number;wind?:number;chute?:number};
const {sin,cos,PI}=Math;
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const PARENT=[null,J.body,J.body,J.body,null,null,J.body,J.body,J.body,J.body] as const;
export const moods:Record<string,MoodName>={
  enter:"scared",work:"scared",stack:"scared",latch:"glad",warn:"scared",vent:"shout",
  count:"scared",zero:"scared",ignite:"shout",ascent:"scared",chute:"glad",land:"proud",
  dizzy:"dizzy",carried:"scared",flying:"dizzy",jailed:"glad",squashed:"dizzy",
  cheer:"glad",kick:"proud",spin:"shout",toss:"shout",turned:"smug",sorry:"sad",
};
export function moodOf(act:string,k=0):MoodName{
  if(act==="ascent"&&k<.18)return "shout";
  if(act==="chute"&&k<.10)return "scared";
  return moods[act]??"glad";
}
export function pose(act:string,t:number,k:number,way:number,fast:number,time:number,f:Flight={}):Pose{
  const o:Pose=JOINT.map(()=>[0,0,0]),[body,head,left,right,legL,legR,cape,finL,finR,nozzle]=o;
  const step=sin(way*4.3)*fast, puff=sin(time*3.3);
  const wind=clamp(f.wind??0,-1,1), thrust=clamp(f.thrust??0), jit=clamp(f.tremble??0)*(sin(time*19.5)*.15);
  const canopy=clamp(f.chute??0);
  body[0]=.076*fast+.019*puff;
  body[2]=.058*step+jit+wind*.074;
  head[0]=-.017+.033*puff;
  head[1]=.088*sin(time*1.54);
  head[2]=-.069*wind+.041*cos(time*3.88)+jit*.53;
  left[0]=-.12-.63*step;
  right[0]=-.11+.63*step;
  left[2]=.087;
  right[2]=-.086;
  legL[0]=.66*step;
  legR[0]=-.66*step;
  finL[0]=.069*sin(time*4.12)+wind*.1;
  finR[0]=-.069*sin(time*4.12)+wind*.1;
  finL[1]=.17*wind;
  finR[1]=.17*wind;
  cape[0]=-.18-.65*fast-.13*cos(time*6.8);
  cape[2]=.13*puff;
  nozzle[0]=.083*wind+.024*thrust*sin(time*20.1);
  nozzle[2]=.058*wind;
  switch(act){
    case "enter":
      left[2]=.63+.24*sin(time*7);
      right[2]=-.48;
      head[1]=.25*sin(time*3.1);
      head[2]=-.095;
      break;
    case "count":
    case "zero":
    case "vent":
    case "ignite":
      left[0]=right[0]=-1.13;
      left[2]=.24;
      right[2]=-.25;
      head[0]=.21+.063*sin(time*11.9);
      head[2]+=.11*sin(time*13.7);
      break;
    case "ascent":
      body[2]+=.067*sin(t*10)*Math.exp(-t*2.1);
      head[0]=.12+.14*sin(PI*clamp(k));
      head[1]=wind*.33+.12*sin(t*8);
      left[0]=-1.56;
      right[0]=-1.56;
      left[2]=.16+.15*sin(t*15.5);
      right[2]=-.17-.13*sin(t*14.4);
      finL[1]=.25+.11*sin(time*9);
      finR[1]=-.25-.11*sin(time*9);
      cape[0]=-.8;
      break;
    case "chute":
      head[2]=-.13*wind+.06*cos(t*4.48);
      head[0]=-.08+.14*canopy;
      left[0]=-.57;
      right[0]=-.54;
      left[2]=.93+.54*canopy;
      right[2]=-.97-.57*canopy;
      break;
    case "land":
    case "cheer":
      left[2]=1.48+.35*sin(time*8.7);
      right[2]=-1.45;
      head[0]=-.094;
      head[2]=.13;
      break;
    case "dizzy":
    case "carried":
    case "squashed":
    case "flying":
      body[2]=.17*sin(t*4.3);
      head[2]=.21+.16*cos(t*5.6);
      head[0]=.16+.12*sin(t*4.4);
      left[2]=.62;
      right[2]=-.56;
      break;
    case "jailed":
    case "sorry":
      head[0]=.23;
      left[0]=-.64;
      right[0]=-.58;
      break;
    case "grab":
    case "toss":
    case "spin":
      left[0]=right[0]=-1.64;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.66;
      break;
    case "turned":
      head[0]=-.11;
      head[2]=-.13;
      break;
    case "kick":
      legR[0]=-1.45*sin(PI*clamp(t/.22));
      body[0]=-.24;
      left[0]=-.61;
      right[0]=.41;
      break;
  }
  return o;
}
const rotation=new Matrix4(),pivot=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,to:Pose,soft:number){
  for(const [i,angles] of now.entries()){
    for(const j of [0,1,2])angles[j]+=(to[i][j]-angles[j])*soft;
    const [pitch,yaw,roll]=angles,[x,y,z]=JOINT[i],p=PARENT[i];
    bones[i].makeTranslation(x,y,z).multiply(rotation.makeRotationY(yaw)).multiply(rotation.makeRotationZ(roll))
      .multiply(rotation.makeRotationX(pitch)).multiply(pivot.makeTranslation(-x,-y,-z));
    if(p!==null)bones[i].premultiply(bones[p]);
  }
}
