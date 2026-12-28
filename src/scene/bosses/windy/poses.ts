/** Windy works the shutters and waves without disturbing either ball opening. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose=[number,number,number][];
const {sin,cos,PI}=Math;
export function pose(act:string,t:number,k:number,way:number,fast:number,time:number,door=0):Pose{
  const out:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right,near,far,cape,sails]=out;
  const step=sin(way*3.43)*fast,wave=sin(time*2.41);
  head[2]=.019*wave;
  left[0]=-.15-.44*step;right[0]=-.13+.44*step;
  left[2]=.15;right[2]=-.14;
  near[0]=.19*step;far[0]=-.19*step;
  cape[0]=-.055-.16*fast;
  sails[2]=.132*sin(time*1.06)+.058*sin(time*2.55);

  switch(act){
    case "enter":
      left[0]=-.24-.43*sin(k*PI);
      left[2]=.33+.44*sin(k*PI);
      head[2]=-.10;
      break;
    case "ready":
    case "aim":
    case "wait":
      head[2]=.032;
      head[0]=.034;
      right[2]=-.31-.19*Math.max(0,Math.min(1,door));
      left[2]=.23;
      break;
    case "roll":
    case "putt":
      head[0]=.091;
      head[2]=-.082*sin(t*3.9);
      left[0]=-.55;right[0]=-.38;
      left[2]=.34;right[2]=-.39;
      break;
    case "bridge":
    case "sail":
      head[2]=-.103;
      right[2]=-.41;left[2]=.36;
      right[0]=-.56;
      break;
    case "roof":
      head[0]=-.090;
      head[2]=.058;
      left[0]=-.78;right[0]=-.83;
      left[2]=.62;right[2]=-.55;
      break;
    case "score":
    case "cheer": {
      const rise=sin(k*PI);
      left[0]=-.43-.54*rise;right[0]=-.36-.47*rise;
      left[2]=.61+.47*rise;right[2]=-.58-.42*rise;
      head[2]=.08*rise;
      break;
    }
    case "miss":
    case "return":
      left[0]=-.31;right[0]=-.27;
      left[2]=.41;right[2]=-.37;
      head[0]=.096;
      head[2]=-.086*cos(t*4.4);
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[0]=.076*cos(t*3.5);
      body[2]=.142*sin(t*3.8);
      head[2]=-.092*sin(t*3.8+.24);
      left[2]=.63;right[2]=-.64;
      break;
    case "jailed":
    case "sorry":
      body[0]=.082;
      head[0]=.107;
      head[2]=-.086;
      left[0]=-1.01;right[0]=-.94;
      left[2]=.08;right[2]=-.06;
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0]=right[0]=-1.52;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.23;
      break;
    case "kick": {
      const kick=sin(PI*Math.min(1,t/.24));
      body[0]=.099*kick;far[0]=-1.13*kick;
      left[0]=-.67*kick;right[0]=.42*kick;
      break;
    }
  }
  return out;
}

const r=new Matrix4(),p=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,to:Pose,blend:number):void{
  now.forEach((turn,i)=>{
    for(let a=0;a<3;a++)turn[a]+=(to[i][a]-turn[a])*blend;
    const [x,y,z]=JOINT[i];
    bones[i].makeTranslation(x,y,z).multiply(r.makeRotationY(turn[1]))
      .multiply(r.makeRotationZ(turn[2])).multiply(r.makeRotationX(turn[0]))
      .multiply(p.makeTranslation(-x,-y,-z));
    if(i!==J.body&&i!==J.legL&&i!==J.legR)bones[i].premultiply(bones[J.body]);
  });
}
