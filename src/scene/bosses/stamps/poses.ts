/** The impatient clerk taps, points, and leans down to make a mark. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose=[number,number,number][];
const {sin,cos,PI}=Math;
export function pose(act:string,t:number,k:number,way:number,fast:number,time:number):Pose{
  const out:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right,near,far,cape]=out;
  const step=sin(way*3.66)*fast,impatient=sin(time*3.9);
  body[0]=.025*impatient+.115*fast;
  body[2]=.066*step;
  head[0]=.033*sin(time*2.93);
  head[2]=.043*cos(time*3.81);
  head[1]=.057*impatient;
  left[0]=-.196-.535*step;right[0]=-.156+.561*step;
  left[2]=.162;right[2]=-.158;
  near[0]=.642*step;far[0]=-.642*step;
  cape[0]=-.067-.294*fast;cape[2]=.057*step;

  switch(act){
    case "enter":
    case "ready":
    case "still":
      head[2]=-.096+.071*cos(time*3.7);
      left[2]=.268;right[2]=-.313;
      right[0]=-.408-.201*sin(k*PI);
      near[0]=.069*sin(time*6.5);
      break;
    case "sort":
    case "scan":
    case "turn":
    case "rack":
      body[2]=.052*sin(t*3.81);
      head[1]=.25*cos(t*2.7);
      head[2]=-.185;
      left[0]=-.69;right[0]=-.40;
      left[2]=.70;right[2]=-.429;
      break;
    case "seek":
    case "match":
    case "deliver":
    case "delivery":
    case "send":
      head[0]=.141;
      head[2]=.086*sin(time*3.2);
      left[0]=-.802;right[0]=-.677;
      left[2]=.441;right[2]=-.542;
      break;
    case "stamp":
    case "strike":
    case "windup":{
      const surge=sin(PI*Math.min(1,k*1.35));
      body[0]=-.091+.273*surge;
      head[0]=-.21+.366*surge;
      left[0]=-.64;right[0]=-.62;
      left[2]=.48+.29*surge;right[2]=-.48-.32*surge;
      break;
    }
    case "wrong":
    case "miss":
    case "reject":
    case "return":
    case "stuck":
      body[0]=.072;
      head[0]=.097;
      head[2]=-.161+.093*sin(t*7.1);
      left[0]=-.293;right[0]=-.416;
      left[2]=.331;right[2]=-.425;
      break;
    case "box":
    case "boxed":
    case "reveal":
    case "unpack":
    case "free":
    case "cheer":{
      const pop=sin(k*PI);
      body[0]=-.070*pop;
      head[0]=-.119;
      left[0]=-.423;right[0]=-.482;
      left[2]=.644+.35*pop;right[2]=-.662-.33*pop;
      break;
    }
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[0]=.093*cos(t*4.2);
      body[2]=.147*sin(t*4.3);
      head[2]=.165*sin(t*4.36+.75);
      left[2]=.741;right[2]=-.769;
      break;
    case "jailed":
    case "sorry":
      body[0]=.035;
      head[0]=.258;head[2]=-.137;
      left[0]=-.423;right[0]=-.452;
      left[2]=.051;right[2]=-.061;
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0]=right[0]=-1.56;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.16;
      break;
    case "kick":{
      const kick=sin(PI*Math.min(1,t/.24));
      body[0]=.072*kick;
      near[0]=-1.17*kick;
      left[0]=-.64;right[0]=.472;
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
