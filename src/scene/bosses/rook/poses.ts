/** The tower stays straight. Its skates, key and wet armor carry the motion. */
import { Matrix4 } from "three";
import type { MoodName } from "../../bricks/face.ts";
import { J,JOINT } from "./model.ts";

export type Pose=[number,number,number][];
export type Roll={momentum?:number;wet?:number;side?:number};
const {sin,cos,PI}=Math;
const bound=(n:number,a=0,b=1)=>Math.max(a,Math.min(b,n));
const PARENT=[null,J.body,J.body,J.body,null,null,J.body,J.body,J.body,J.legL,J.legL,J.legR,J.legR,J.body] as const;
export const moods:Record<string,MoodName>={
  enter:"proud",ready:"angry",think:"smug",slide:"angry",reset:"sad",splash:"shout",
  dizzy:"dizzy",carried:"scared",flying:"dizzy",squashed:"dizzy",jailed:"sad",sorry:"sad",
  cheer:"proud",kick:"proud",turned:"smug",toss:"shout",spin:"shout",
};
export function moodOf(act:string,k=0):MoodName {
  if(act==="splash"&&k>.57)return "sad";
  return moods[act]??"angry";
}

export function pose(act:string,t:number,k:number,way:number,fast:number,time:number,roll:Roll={}):Pose{
  const o:Pose=JOINT.map(()=>[0,0,0]),[body,head,left,right,skateL,skateR,cape,key,crown,frontL,backL,frontR,backR,gauge]=o;
  const ride=bound(roll.momentum??fast),wet=bound(roll.wet??0),side=roll.side||1,step=sin(way*3.68)*fast;
  const spin=way/.158;
  body[0]=.144*ride+.017*sin(time*2.96);
  body[2]=.028*ride*sin(time*8.9);
  head[0]=-.039-.061*ride;
  head[1]=.113*sin(time*1.53);
  head[2]=.042*cos(time*2.65);
  left[0]=-.19-.51*step;
  right[0]=-.19+.51*step;
  left[2]=.079+.203*ride;
  right[2]=-.079-.198*ride;
  skateL[0]=.38*step;
  skateR[0]=-.38*step;
  cape[0]=-.14-.62*ride+.094*sin(time*7.51);
  cape[2]=.13*sin(time*4);
  crown[0]=-.064*ride;
  crown[2]=.023*sin(time*4.57);
  key[2]=.2*sin(time*3.24)+spin*.47;
  gauge[2]=.028*cos(time*7.43)+.045*ride;
  for(const w of [frontL,backL,frontR,backR])w[0]=spin;
  switch(act){
    case "enter":
    case "cheer":
      left[2]=1.35+.23*sin(time*7.2);
      right[2]=-1.08;
      head[2]=-.09;
      head[0]=-.091;
      break;
    case "think":
      head[1]=side*(.23+.073*sin(time*2.55));
      head[2]=side*-.105;
      left[0]=-1.32;
      right[0]=-.35;
      crown[2]=.066*side;
      break;
    case "slide":
      skateL[0]=skateR[0]=.026*ride;
      skateL[2]=skateR[2]=-.032*ride*side;
      body[0]=.15+.046*ride;
      body[2]=.038*side;
      head[0]=-.114;
      head[1]=.15*side;
      left[0]=.24;
      right[0]=.24;
      left[2]=.49*.8+.49*ride;
      right[2]=-.53*.8-.48*ride;
      crown[0]=-.076;
      break;
    case "reset":
      body[2]=-.084*side*sin(PI*bound(k));
      head[1]=.36*side*sin(PI*bound(k));
      left[2]=.32;
      right[2]=-.32;
      break;
    case "splash":{
      const leap=sin(PI*bound(k*1.41)), shake=sin(t*17.4)*Math.exp(-4.2*t);
      body[0]=-.25*leap;
      body[2]=side*(.16*leap+.09*shake);
      head[0]=.22*leap-.09*shake;
      head[2]=.17*shake;
      crown[2]=-.22*side*leap+.14*shake;
      crown[0]=.166*leap;
      left[2]=.74+1.1*leap;
      right[2]=-.77-1.04*leap;
      left[0]=-1.02*leap;
      right[0]=-1.03*leap;
      skateL[0]=-.18*leap;
      skateR[0]=.15*leap;
      break;
    }
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[2]=.16*sin(t*4.7);
      head[2]=.24+.14*cos(t*5.2);
      head[0]=.133+.09*sin(t*4.6);
      left[2]=.72;
      right[2]=-.59;
      crown[2]=-.06-.11*sin(t*6.89);
      break;
    case "jailed":
    case "sorry":
      head[0]=.281;
      head[2]=-.125;
      left[0]=right[0]=-.67;
      break;
    case "grab":
    case "toss":
    case "spin":
      left[0]=right[0]=-1.58;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.66;
      break;
    case "turned":
      head[0]=-.124;head[2]=-.141;
      break;
    case "kick":
      skateR[0]=-1.14*sin(PI*bound(t/.23));
      body[0]=-.19;
      left[0]=-.50;
      right[0]=.32;
      break;
  }
  if(wet>.01){
    head[2]+=.13*wet*sin(time*18.2);
    left[2]+=.052*wet*sin(time*22.1);
    right[2]-=.048*wet*cos(time*23.3);
  }
  return o;
}
const m=new Matrix4(),p=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,target:Pose,soft:number):void {
  for(const [i,v] of now.entries()){
    for(const a of [0,1,2])v[a]+=(target[i][a]-v[a])*soft;
    const [pitch,yaw,roll]=v,[x,y,z]=JOINT[i],parent=PARENT[i];
    bones[i].makeTranslation(x,y,z).multiply(m.makeRotationY(yaw)).multiply(m.makeRotationZ(roll))
      .multiply(m.makeRotationX(pitch)).multiply(p.makeTranslation(-x,-y,-z));
    if(parent!==null)bones[i].premultiply(bones[parent]);
  }
}
