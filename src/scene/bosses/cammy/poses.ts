/** A fingertip perch, a startled reveal and a tail that keeps its balance. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose=[number,number,number][];
const {sin,cos,PI}=Math;
export function pose(act:string,t:number,k:number,way:number,fast:number,time:number):Pose{
  const out:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right,near,far,cape,tail]=out;
  const step=sin(way*3.94)*fast,idle=sin(time*2.57);
  body[0]=.023*idle+.103*fast;body[2]=.037*step;
  head[0]=-.066+.048*idle;head[2]=.088*cos(time*2.05);
  left[0]=-.526*step;right[0]=.526*step;
  left[2]=.077;right[2]=-.089;
  near[0]=-.592*step;far[0]=.592*step;
  tail[1]=.087*sin(time*2.9)+.19*step;tail[2]=.067*idle;
  cape[0]=-.060-.18*fast;cape[2]=.057*step;

  switch(act){
    case "enter":
    case "hide":
      body[0]=.105;body[2]=.042;
      head[0]=.143;head[2]=-.138;head[1]=.179*cos(t*2.85);
      left[0]=-.219;right[0]=-.267;left[2]=.120;right[2]=-.111;
      tail[1]=-.177;tail[2]=.138;
      break;
    case "seek":
    case "walk":
      head[0]=-.111;head[2]=.142;
      head[1]=.224*cos(time*2.6);
      left[2]=.180;right[2]=-.173;
      tail[2]=.094*cos(time*3.1);
      break;
    case "reveal":{
      const wink=sin(PI*Math.min(1,k*1.2));
      body[0]=-.089-.074*wink;head[0]=-.183-.103*wink;
      head[2]=-.176+.079*sin(time*6.2);
      left[0]=-.596;right[0]=-.318;left[2]=.478;right[2]=-.362;
      tail[1]=.168+.113*wink;tail[2]=-.116*sin(time*5.42);
      break;
    }
    case "pin":
    case "stuck":
      body[0]=.092;body[2]=.071;
      head[0]=.179;head[2]=.203;
      left[0]=-.439;right[0]=-.472;left[2]=.34;right[2]=-.31;
      tail[1]=-.227;tail[2]=.180;
      break;
    case "slip":
    case "escape":
      head[0]=.104;head[1]=.159;head[2]=-.162;
      tail[1]=.271*sin(t*4.7);tail[2]=-.121;
      break;
    case "cheer":
    case "free":
      body[0]=-.08*sin(k*PI);
      head[0]=-.187;left[0]=-.38;right[0]=-.42;
      left[2]=.48;right[2]=-.46;tail[2]=-.157;
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[0]=.074*sin(t*4.5);body[2]=.139*sin(t*4.22);
      head[2]=.174*sin(t*4.17+.62);left[2]=.66;right[2]=-.68;
      tail[1]=.187*sin(t*3.44);tail[2]=.197*sin(t*4.31+.94);
      break;
    case "jailed":
    case "sorry":
      head[0]=.244;head[2]=-.126;
      left[0]=-.232;right[0]=-.247;tail[2]=.103;
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0]=right[0]=-1.59;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.14;
      break;
    case "kick":{
      const kick=sin(PI*Math.min(1,t/.24));
      body[0]=.091*kick;near[0]=-1.11*kick;
      left[0]=-.49;right[0]=.42;
      break;
    }
  }
  return out;
}

const r=new Matrix4(),p=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,to:Pose,soft:number):void{
  now.forEach((turn,i)=>{
    for(let a=0;a<3;a++)turn[a]+=(to[i][a]-turn[a])*soft;
    const [x,y,z]=JOINT[i];
    bones[i].makeTranslation(x,y,z).multiply(r.makeRotationY(turn[1]))
      .multiply(r.makeRotationZ(turn[2])).multiply(r.makeRotationX(turn[0]))
      .multiply(p.makeTranslation(-x,-y,-z));
    if(i!==J.body&&i!==J.legL&&i!==J.legR)bones[i].premultiply(bones[J.body]);
  });
}
