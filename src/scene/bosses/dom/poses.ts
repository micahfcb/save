/** The city giant carries his weight high and finishes with a theater bow. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose=[number,number,number][];
const {sin,cos,PI}=Math;
export function pose(act:string,t:number,k:number,way:number,fast:number,time:number):Pose{
  const out:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right,near,far,cape]=out;
  const stride=sin(way*3.64)*fast,idle=sin(time*2.46);
  body[0]=.014*idle+.078*fast;body[2]=.033*stride;
  head[0]=-.047+.044*idle;
  head[2]=.062*cos(time*1.97);
  left[0]=-.14-.473*stride;right[0]=-.123+.473*stride;
  left[2]=.167;right[2]=-.171;
  near[0]=.594*stride;far[0]=-.594*stride;
  cape[0]=-.060-.247*fast;cape[2]=.056*stride;

  switch(act){
    case "enter":
    case "ready":
    case "still":
      head[0]=-.129+.075*sin(k*PI);
      head[2]=-.103;
      left[2]=.342;right[2]=-.302;
      left[0]=-.17;right[0]=-.48;
      break;
    case "set":
    case "place":
    case "fetch":
    case "gap":
    case "build":
      body[0]=.045;
      head[0]=.186;head[2]=.090;
      left[0]=-.282;right[0]=-.763;
      left[2]=.31;right[2]=-.45;
      break;
    case "start":
    case "push":
    case "tip":
    case "fall":
    case "chain":
    case "roll":
    case "strike":
      body[0]=.087+.046*sin(k*PI);
      head[0]=.145;head[2]=-.077;
      left[0]=-.52;right[0]=-.64;
      left[2]=.427;right[2]=-.452;
      break;
    case "turn":
    case "pivot":
      body[2]=-.064;head[1]=-.24;head[0]=.106;
      left[0]=-.715;right[0]=-.147;
      left[2]=.561;right[2]=-.419;
      break;
    case "stuck":
    case "miss":
    case "retry":
    case "reset":
      head[0]=.181;head[2]=-.152;
      right[0]=-.371;left[0]=-.311;
      left[2]=.421;right[2]=-.421;
      break;
    case "bow":
    case "finish":
    case "pop":
    case "free":
    case "cheer":{
      const salute=sin(PI*k);
      body[0]=.384*salute;
      head[0]=.241*salute-.034;
      left[0]=-.71*salute-.33;right[0]=-.382;
      left[2]=.551+.31*salute;right[2]=-.46;
      break;
    }
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[0]=.085*sin(t*3.84);
      body[2]=.132*sin(t*4.18);
      head[2]=.186*sin(t*4.27+.66);
      left[2]=.760;right[2]=-.791;
      break;
    case "jailed":
    case "sorry":
      body[0]=.071;
      head[0]=.182;head[2]=-.131;
      left[2]=.075;right[2]=-.086;
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0]=right[0]=-1.64;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.21;
      break;
    case "kick":{
      const kick=sin(PI*Math.min(1,t/.24));
      body[0]=.084*kick;
      near[0]=-1.07*kick;left[0]=-.472;right[0]=.412;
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
