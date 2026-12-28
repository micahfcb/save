/** League captain's ready stance, the follow-through, and a pin's rattled sway. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose=[number,number,number][];
const {sin,cos,PI}=Math;

export function pose(act:string,t:number,k:number,way:number,fast:number,time:number):Pose{
  const o:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right,near,far,cape]=o;
  const step=sin(way*3.1)*fast, sway=sin(time*2.35);
  body[0]=.032*cos(time*2.12)+.08*fast;
  body[2]=.041*sway+.073*step;
  head[1]=-.118+.066*sin(time*1.81);
  head[2]=-.038*sway;
  left[0]=-.46-.64*step;right[0]=-.14+.64*step;
  left[2]=.57;right[2]=-.14;
  near[0]=.63*step;far[0]=-.63*step;
  cape[0]=-.07-.35*fast;

  switch(act){
    case "enter":
    case "cheer":
      left[0]=-.47-.71*sin(k*PI);
      left[2]=.73+.66*sin(k*PI);
      right[2]=-.31;
      head[0]=-.19*sin(k*PI);
      break;
    case "set":
      body[1]=.12;
      head[1]=-.17;
      left[0]=-.37;
      left[2]=.70;
      right[0]=-.31;
      right[2]=-.08;
      break;
    case "lineup":
    case "ready":
    case "aim":
    case "guard":
    case "strike":
      body[0]=.11;
      body[1]=-.20;
      left[0]=-.73;
      left[2]=.62;
      right[0]=-.46;
      right[2]=-.28;
      head[1]=.19;
      head[0]=.08;
      break;
    case "roll":
    case "rolling":
    case "release": {
      const follow=sin(Math.min(1,k)*PI*.75);
      body[0]=.21*follow;
      body[1]=.31*follow;
      body[2]=.11*follow;
      left[0]=-.72-.94*follow;left[2]=.22;
      right[0]=-.13;right[2]=-.53;
      head[1]=-.30*follow;
      break;
    }
    case "split":
    case "stuck":
    case "gasp":
      body[0]=-.17;
      body[2]=-.16*cos(t*5.5);
      head[0]=-.09;
      left[0]=-1.04;right[0]=-.81;
      left[2]=.93;right[2]=-.91;
      break;
    case "free":
    case "hurt":
    case "hit":
      body[0]=-.34*sin(PI*k);
      body[2]=.28*sin(PI*k);
      head[0]=-.09;
      left[2]=.94;right[2]=-.82;
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
    case "fallen":
      body[0]=-.11+.10*sin(t*3.1);
      body[2]=.27+.21*sin(t*4.19);
      head[2]=-.19+.15*cos(t*4.19);
      left[2]=.81;right[2]=-.58;
      left[0]=-.53;right[0]=-.40;
      break;
    case "jailed":
    case "sorry":
      head[0]=.26;
      right[0]=left[0]=-1.17;
      right[2]=.17;left[2]=-.12;
      break;
    case "grab":
    case "toss":
    case "spin":
      left[0]=right[0]=-1.43;
      right[2]=-.22;left[2]=.22;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.38;
      right[2]=-.34;left[2]=.34;
      break;
    case "kick": {
      const kick=sin(PI*Math.min(1,t/.23));
      far[0]=-1.22*kick;
      body[0]=.24*kick;
      left[0]=-.69*kick;
      right[0]=.47*kick;
      break;
    }
  }
  return o;
}

const rotation=new Matrix4(),pivot=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,to:Pose,blend:number):void{
  now.forEach((turn,i)=>{
    for(let a=0;a<3;a++)turn[a]+=(to[i][a]-turn[a])*blend;
    const [x,y,z]=JOINT[i];
    bones[i].makeTranslation(x,y,z).multiply(rotation.makeRotationY(turn[1]))
      .multiply(rotation.makeRotationZ(turn[2])).multiply(rotation.makeRotationX(turn[0]))
      .multiply(pivot.makeTranslation(-x,-y,-z));
    if(i!==J.body&&i!==J.legL&&i!==J.legR)bones[i].premultiply(bones[J.body]);
  });
}
