/** The two heads never agree on a turn. The shaft can rotate on its own axis. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose=[number,number,number][];
const {sin,cos,PI}=Math;
export function pose(act:string,t:number,k:number,way:number,fast:number,time:number):Pose{
  const o:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right,near,far,cape,lower]=o;
  const step=sin(way*3.7)*fast,reply=sin(time*2.9);
  body[0]=.026*reply+.092*fast;body[2]=.065*step;
  head[1]=-.129+.097*reply;head[2]=-.052*cos(time*3.4);
  lower[1]=.146-.106*cos(time*3.1+.86);lower[2]=.053*cos(time*3.15+.47);
  left[2]=.245;right[2]=-.237;
  left[0]=-.17-.645*step;right[0]=-.15+.645*step;
  near[0]=.588*step;far[0]=-.588*step;
  cape[0]=-.067-.263*fast;cape[2]=.073*step;

  switch(act){
    case "enter":
      head[0]=-.079;head[2]=-.136;
      lower[0]=.106;lower[2]=.166;
      left[2]=.72;right[2]=-.59;
      left[0]=-.45;right[0]=-.27;
      break;
    case "oil":
    case "rust":
    case "stuck":
      body[2]=.063*sin(t*7.38);
      head[0]=-.126-.108*sin(t*4.42);
      head[1]=-.204;
      lower[0]=.147+.110*sin(t*4.42+.91);lower[1]=.156;
      left[2]=.56;right[2]=-.62;
      break;
    case "turn":
    case "twist":
    case "unscrew":
    case "crank":
    case "free":
      body[0]=-.078;
      body[2]=.035*sin(time*4.08);
      head[0]=.143+.043*sin(time*4.1);
      lower[0]=-.137-.052*sin(time*4.1+.53);
      head[2]=.087;lower[2]=-.136;
      left[0]=-.736;right[0]=-.841;
      left[2]=.611;right[2]=-.538;
      break;
    case "slide":
    case "washer":
    case "hold":
      head[0]=.263;lower[0]=.31;
      head[2]=-.12;lower[2]=.076;
      left[0]=-.429;right[0]=-.410;
      left[2]=.332;right[2]=-.360;
      break;
    case "strike":
    case "windup":
      body[0]=-.094;head[0]=-.215;lower[0]=.127;
      left[0]=right[0]=-1.92;
      break;
    case "pop":
    case "hurt":
    case "cheer":
      body[0]=-.115*sin(k*PI);
      head[0]=-.236;lower[0]=-.149;
      left[0]=-.790;right[0]=-.863;
      left[2]=.890;right[2]=-.903;
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[0]=.062*cos(t*3.2);
      body[2]=.148*sin(t*4.57);
      head[2]=.174*sin(t*4.63+.64);
      lower[2]=-.166*sin(t*4.52+.29);
      left[2]=.71;right[2]=-.62;
      break;
    case "jailed":
    case "sorry":
      body[0]=.068;
      head[0]=.242;lower[0]=.189;
      head[2]=-.185;lower[2]=.175;
      left[2]=.063;right[2]=-.072;
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0]=right[0]=-1.44;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.29;
      break;
    case "kick":{
      const shot=sin(PI*Math.min(1,t/.24));
      body[0]=.14*shot;
      near[0]=-1.07*shot;
      left[0]=-.48;right[0]=.55;
      break;
    }
  }
  return o;
}

const r=new Matrix4(),p=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,to:Pose,soft:number):void{
  now.forEach((turn,i)=>{
    for(let axis=0;axis<3;axis++)turn[axis]+=(to[i][axis]-turn[axis])*soft;
    const [x,y,z]=JOINT[i];
    bones[i].makeTranslation(x,y,z).multiply(r.makeRotationY(turn[1]))
      .multiply(r.makeRotationZ(turn[2])).multiply(r.makeRotationX(turn[0]))
      .multiply(p.makeTranslation(-x,-y,-z));
    if(i!==J.body&&i!==J.legL&&i!==J.legR)bones[i].premultiply(bones[J.body]);
  });
}

/** Apply after bend. Positive radians turn around +Y about the shaft center. */
export function spinThread(bones:Matrix4[],radians:number):void{
  bones[J.thread].copy(bones[J.body]).multiply(r.makeRotationY(radians));
}
