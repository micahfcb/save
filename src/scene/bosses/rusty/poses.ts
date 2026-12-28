/** Slow caretaker movements keep the head nest level as the hinged chest opens. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose=[number,number,number][];
const {sin,cos,PI}=Math;
const ease=(x:number)=>{const k=Math.max(0,Math.min(1,x));return k*k*(3-2*k);};

export function pose(act:string,t:number,k:number,way:number,fast:number,time:number,hatch?:number):Pose{
  const o:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right,near,far,cape,door,chicks]=o;
  const step=sin(way*3.0)*fast, sway=sin(time*2.0);
  body[0]=.032*cos(time*1.99)+.070*fast;
  body[2]=.026*sway+.090*step;
  head[1]=.047*sin(time*1.71);
  head[2]=-.048*sway;
  left[0]=-.17-.62*step;right[0]=-.192+.62*step;
  left[2]=.18;right[2]=-.16;
  near[0]=.54*step;far[0]=-.54*step;
  cape[0]=-.16*fast;
  chicks[0]=.057*cos(time*3.3);chicks[1]=.098*sin(time*2.7);

  switch(act){
    case "enter":
    case "search":
    case "listen":
    case "look":
      head[1]=.20*sin(PI*k)+.084*sway;
      head[2]=-.112;
      left[0]=-.31;
      left[2]=.33;
      break;
    case "bow":
    case "bend":
    case "offer":
    case "receive":
    case "accept":
    case "nest": {
      const settle=ease(k*2.95);
      body[0]=.51*settle;
      body[2]=-.026*settle;
      head[0]=-.422*settle;
      head[1]=.07*sway;
      left[0]=-.56*settle;right[0]=-.56*settle;
      left[2]=.42*settle;right[2]=-.38*settle;
      door[0]=1.40*ease(k*2.53);
      chicks[0]=.13*settle;
      break;
    }
    case "return":
    case "thank":
    case "cheer":
      body[0]=.16*cos(PI*k);
      head[0]=-.15*sin(PI*k);
      left[0]=-.82*sin(PI*k);right[0]=-.58*sin(PI*k);
      left[2]=.63;right[2]=-.53;
      door[0]=1.02*(1-ease(k*1.1));
      chicks[0]=-.13*sin(PI*k);
      break;
    case "surrender":
    case "gentle":
    case "tucked":
      body[0]=.35;
      head[0]=-.28;
      left[2]=.37;right[2]=-.31;
      left[0]=-.45;right[0]=-.43;
      door[0]=1.43;
      break;
    case "storm":
    case "wind":
    case "gust":
    case "stuck":
    case "strike":
      body[0]=.19;
      body[2]=.11*sin(t*5.1);
      head[2]=-.17;
      left[0]=-1.54;right[0]=-1.31;
      left[2]=.54;right[2]=-.47;
      chicks[1]=.31*sin(t*4.4);
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[0]=.121*cos(t*3.7);
      body[2]=.16*sin(t*3.7);
      head[2]=-.11*sin(t*3.7+.41);
      left[2]=.55;right[2]=-.49;
      door[0]=.61+.34*sin(t*3.0);
      break;
    case "jailed":
    case "sorry":
      body[0]=.19;
      head[0]=.12;
      left[2]=.05;right[2]=-.05;
      door[0]=1.17;
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0]=right[0]=-1.43;
      left[2]=.34;right[2]=-.34;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.49;
      left[2]=.40;right[2]=-.40;
      break;
    case "kick": {
      const kick=sin(PI*Math.min(1,t/.23));
      far[0]=-1.15*kick;
      body[0]=.24*kick;
      left[0]=-.76*kick;
      right[0]=.34*kick;
      break;
    }
  }
  if(hatch!==undefined)door[0]=1.40*Math.max(0,Math.min(1,hatch));
  return o;
}

const m=new Matrix4(),p=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,to:Pose,blend:number):void{
  now.forEach((turn,i)=>{
    for(let a=0;a<3;a++)turn[a]+=(to[i][a]-turn[a])*blend;
    const [x,y,z]=JOINT[i];
    bones[i].makeTranslation(x,y,z).multiply(m.makeRotationY(turn[1]))
      .multiply(m.makeRotationZ(turn[2])).multiply(m.makeRotationX(turn[0]))
      .multiply(p.makeTranslation(-x,-y,-z));
    if(i===J.chicks)bones[i].premultiply(bones[J.head]);
    else if(i!==J.body&&i!==J.legL&&i!==J.legR)bones[i].premultiply(bones[J.body]);
  });
}
