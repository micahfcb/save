/** Wheel drive stays independent of Dusty's suspension, head and antenna. */
import { Matrix4 } from "three";
import type { MoodName } from "../../bricks/face.ts";
import { HALF_AXLE,J,JOINT,WHEEL_R,WHEELS } from "./model.ts";

type Turn=[number,number,number];
export type Pose=Turn[] & {bump?:number};
export type RoverMotion={side?:number;steer?:number};
const {sin,cos,PI}=Math;
const cycle=(a:number)=>a-2*PI*Math.round(a/(2*PI));
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const PARENT=[null,J.body,J.body,J.body,J.body,J.head,J.body,J.body] as const;

export const moods:Record<string,MoodName>={
  enter:"proud",idle:"glad",still:"smug",ready:"glad",wait:"glad",read:"proud",think:"proud",test:"proud",
  run:"glad",drive:"glad",walk:"glad",turn:"smug",pivot:"smug",
  crater:"scared",fall:"scared",crash:"shout",shake:"scared",bump:"scared",wrong:"sad",oops:"sad",retry:"sad",reset:"sad",back:"scared",
  dock:"proud",park:"proud",garage:"glad",home:"glad",arrive:"glad",done:"glad",
  warn:"angry",dust:"shout",strike:"angry",hurt:"shout",stuck:"dizzy",free:"glad",
  dizzy:"dizzy",carried:"scared",flying:"dizzy",jailed:"sad",sorry:"sad",
  cheer:"glad",grab:"proud",kick:"shout",power:"shout",spin:"shout",toss:"shout",squashed:"dizzy",turned:"smug",
};

export function pose(act:string,t:number,k:number,way:number,fast:number,time:number,motion:RoverMotion={}):Pose{
  const o:Pose=JOINT.map(()=>[0,0,0]),[body,head,left,right,cape,aerial,panelL,panelR]=o;
  const side=motion.side??1,steer=motion.steer??0,roll=sin(way*6.2)*fast,travel=sin(way*3.6)*fast;
  o.bump=.012*Math.abs(roll);
  body[0]=.03*sin(time*2.1)+.057*fast+.021*roll;
  body[2]=.034*roll-.065*steer;
  head[0]=-.031-.041*fast+.022*sin(time*3.5)+.021*travel;
  head[1]=.100*sin(time*1.54)-.18*steer;
  head[2]=.045*sin(time*2.63)+.034*travel;
  left[0]=-.085+.090*roll;right[0]=-.080-.094*roll;
  cape[0]=-.15-.48*fast+.083*sin(time*5.4);cape[2]=.086*travel;
  aerial[0]=.07*sin(time*4.1)+.21*roll;aerial[2]=-.062*sin(time*2.7)+.14*travel;
  panelL[2]=.065*roll;panelR[2]=-.065*roll;
  switch(act){
    case "enter":
      head[1]=.25*cos(k*PI);
      head[2]=.145*sin(k*PI);
      left[2]=.67*Math.sin(k*PI);right[2]=-.42*Math.sin(k*PI);
      aerial[0]-=.35*Math.sin(k*PI);
      break;
    case "read":case "think":case "test":{
      const look=sin(PI*clamp(k));
      head[0]=.29*look;head[2]=.16*side*look;
      left[0]=-.48*look;right[0]=-.28*look;
      aerial[2]=.25*look;
      break;
    }
    case "turn":case "pivot":{
      const look=sin(PI*clamp(k));
      head[1]=side*(.24+.28*look);head[2]=-side*.16*look;
      body[2]=-side*.135*look;aerial[2]=-side*.34*look;
      left[0]=-.25-.27*look;right[0]=-.25-.27*look;
      panelL[2]=-.10*look;panelR[2]=.10*look;
      break;
    }
    case "crash":case "crater":case "fall":case "shake":case "bump":case "stuck":case "hurt":{
      const jolt=sin(t*29)*Math.exp(-t*3.5),pitch=sin(PI*clamp(k+.08));
      body[0]=.32*pitch-.12*jolt;body[2]=side*.16*pitch+.095*jolt;
      head[0]=.36*pitch+.11*jolt;head[2]=-.19*side*pitch-.08*jolt;
      aerial[0]=.75*jolt;aerial[2]=-.44*jolt;
      left[0]=-.85*pitch;right[0]=-.82*pitch;
      panelL[2]=-.21*pitch;panelR[2]=.21*pitch;
      o.bump=.06*Math.abs(jolt);
      break;
    }
    case "wrong":case "oops":case "retry":case "reset":case "back":
      head[0]=.135;head[1]=side*.28*sin(t*12.8);head[2]=-.11*side;
      aerial[2]=.34*sin(t*16.8);body[0]=-.066;right[0]=-.22;left[0]=-.27;
      break;
    case "dock":case "park":case "garage":case "home":case "arrive":case "done":case "cheer":{
      const yes=sin(PI*clamp(k));
      head[0]=-.22*yes+.068*sin(time*6);head[2]=.15*yes;
      left[0]=-.71*yes;right[0]=-.77*yes;
      left[2]=.68*yes;right[2]=-.68*yes;
      aerial[2]=.23*sin(t*14)*yes;
      break;
    }
    case "warn":case "dust":case "strike":
      head[0]=.19;head[2]=.08*sin(time*27);left[0]=-.82;right[0]=-.82;aerial[0]=-.28;
      break;
    case "grab":case "spin":case "toss":case "carry":case "catchAndSlam":case "power":case "kick":
      head[0]=-.18*sin(PI*clamp(k));left[0]=-1.06;right[0]=-1.12;body[0]=-.10;
      aerial[0]=.36*sin(t*25)*Math.exp(-t*3);
      break;
    case "dizzy":case "carried":case "flying":case "squashed":
      body[2]=.118*sin(t*4.9);head[0]=.18+.19*cos(t*6.7);head[2]=.22+.19*sin(t*5.2);
      left[2]=.53;right[2]=-.48;aerial[2]=.32*sin(t*12.3);
      break;
    case "jailed":case "sorry":
      head[0]=.22;head[2]=-.16;left[0]=-.14;right[0]=-.14;aerial[2]=.16;
      break;
  }
  return o;
}

const turn=new Matrix4(),shift=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,to:Pose,soft:number){
  now.bump=(now.bump??0)+((to.bump??0)-(now.bump??0))*soft;
  for(let i=0;i<J.wheelFL;i++){
    const [x,y,z]=JOINT[i],q=now[i];
    for(const a of [0,1,2] as const)q[a]+=(to[i][a]-q[a])*soft;
    const bone=bones[i];
    bone.makeTranslation(x,y+(i===J.body?now.bump:0),z)
      .multiply(turn.makeRotationY(q[1])).multiply(turn.makeRotationZ(q[2])).multiply(turn.makeRotationX(q[0]))
      .multiply(shift.makeTranslation(-x,-y,-z));
    const parent=PARENT[i];if(parent!==null)bone.premultiply(bones[parent]);
  }
}

/** Left and right are signed, so a pivot turns the opposite wheels in opposite directions. */
export function rollWheels(bones:Matrix4[],left:number,right:number,steer=0){
  for(const [i,idx] of WHEELS.entries()){
    const [x,y,z]=JOINT[idx],roll=i%2===0?left:right;
    bones[idx].makeTranslation(x,y,z).multiply(turn.makeRotationY(i<2?steer*.12:0))
      .multiply(turn.makeRotationX(roll)).multiply(shift.makeTranslation(-x,-y,-z));
  }
}

/** Follows continuous position and heading and ignores teleports between tracks. */
export function wheelTravel(){
  let left=0,right=0,oldX=0,oldZ=0,oldYaw=0,steer=0,seen=false;
  return {
    step(x:number,z:number,yaw:number,dt:number){
      const dx=x-oldX,dz=z-oldZ,delta=cycle(yaw-oldYaw),travel=Math.hypot(dx,dz);
      const move=seen&&travel<1.8?dx*sin(oldYaw+delta*.5)+dz*cos(oldYaw+delta*.5):0;
      const pivot=seen&&travel<1.8?delta:0;
      left=cycle(left+(move-pivot*HALF_AXLE)/WHEEL_R);
      right=cycle(right+(move+pivot*HALF_AXLE)/WHEEL_R);
      const target=Math.max(-1,Math.min(1,pivot/Math.max(.005,dt)*.45));
      steer+=(target-steer)*(1-Math.exp(-Math.max(.005,dt)*14));
      oldX=x;oldZ=z;oldYaw=yaw;seen=true;
      return {left,right,steer};
    },
    reset(){left=right=steer=0;seen=false;},
  };
}
