/** Breathing, tucked arms and the cap are independent of the bed's whole-body tilt. */
import { Matrix4 } from "three";
import type { MoodName } from "../../bricks/face.ts";
import { J,JOINT } from "./model.ts";

type Turn=[number,number,number];
export type Pose=Turn[] & { breath?:number };
export type NightPose={recline?:number;blanket?:number;breathe?:number;ruffle?:number;side?:number};
const {sin,cos,PI}=Math;
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const PARENT=[null,J.body,J.body,J.body,null,null,J.body,J.head,J.cap,J.head] as const;
const STILL=new Set(["relax","doze","sleep","snore","asleep","settle","tucked"]);

export const moods:Record<string,MoodName>={
  enter:"glad",bed:"smug",ready:"smug",
  tug:"glad",relax:"asleep",snore:"asleep",
  yawn:"shout",puff:"shout",warn:"scared",ruffle:"scared",
  dizzy:"dizzy",carried:"scared",flying:"dizzy",jailed:"asleep",squashed:"dizzy",
  sorry:"sad",kick:"proud",turned:"smug",cheer:"glad",spin:"shout",toss:"shout",
};
export function moodOf(act:string,k=0):MoodName {
  if((act==="yawn"||act==="puff")&&(k<.16||k>.86))return "smug";
  if(act==="relax"&&k<.22)return "smug";
  return moods[act]??"glad";
}

export function pose(act:string,t:number,k:number,way:number,fast:number,time:number,night:NightPose={}):Pose {
  const o:Pose=JOINT.map(()=>[0,0,0]),[body,head,armL,armR,legL,legR,cape,cap,tip,chin]=o;
  const recline=clamp(night.recline??0), cover=clamp(night.blanket??0), quiet=STILL.has(act);
  const shiver=clamp(night.ruffle??0)*sin(time*20.3), focus=night.side??0;
  const stride=sin(way*4.2)*fast, rate=quiet?1.55:2.54, breath=sin(time*rate+.67);
  o.breath=night.breathe===undefined?breath*(quiet?.83:.69):clamp(night.breathe,-1,1);
  body[0]=-.16*recline+.072*fast+.024*breath;
  body[2]=.066*stride;
  head[0]=.019+.17*recline-.028*breath;
  head[1]=.073*sin(time*.96)-.041*recline;
  head[2]=.07+.047*sin(time*1.64)-body[2]*.46;
  armL[0]=-.10-.60*stride-.45*cover;
  armR[0]=-.10+.60*stride-.45*cover;
  armL[2]=.106-.06*cover;
  armR[2]=-.107+.06*cover;
  legL[0]=.64*stride+.16*recline;
  legR[0]=-.64*stride+.16*recline;
  cap[0]=.098+.092*fast+.034*sin(time*3.2);
  cap[2]=-.08-.119*recline+.073*sin(time*2.9);
  tip[0]=-.05-.24*fast+.061*cos(time*3.5);
  tip[2]=-.14-.25*recline-.072*sin(time*3.9-.4);
  chin[0]=.045+.028*sin(time*rate);
  cape[0]=-.13-.68*fast+.075*cos(time*6.3);
  cape[2]=.11*sin(time*4.4);

  switch(act){
    case "enter":
    case "cheer":
      armL[2]=1.52+.28*cos(time*8.8);
      armR[2]=-1.16;
      body[0]=-.09;
      head[2]=-.12;
      tip[2]+=.16;
      break;
    case "yawn":
    case "puff":{
      const spread=sin(PI*clamp(k)), reach=sin(PI*clamp(k*1.21));
      body[0]-=.079*spread;
      head[0]-=.17*spread;
      head[2]=.048+.10*spread;
      chin[0]+=.34*spread;
      armL[2]=.62+1.06*reach;
      armR[2]=-.59-1.05*reach;
      armL[0]=-.62*spread;
      armR[0]=-.81*spread;
      cap[2]+=.19*reach;
      tip[2]+=.21*sin(PI*clamp(k-.11));
      o.breath=spread;
      break;
    }
    case "tug":{
      const grip=.42+.18*sin(time*2.3);
      armL[0]-=grip;
      armR[0]-=grip;
      armL[2]+=.16;
      armR[2]-=.16;
      head[0]+=.16+.06*cover;
      head[2]=-.09+.17*focus;
      head[1]+=.25*focus;
      tip[2]-=.12*cover;
      break;
    }
    case "relax":
    case "snore":
    case "jailed":{
      const nod=act==="snore"?.035*sin(time*4.65):.018*sin(time*2.19);
      head[0]+=.20+nod;
      head[2]=.14+.027*sin(time*1.8);
      head[1]=-.094;
      armL[0]=-.45-.39*cover;
      armR[0]=-.37-.41*cover;
      armL[2]=-.16*(.4+cover);
      armR[2]=.16*(.4+cover);
      cap[0]+=.05;
      cap[2]-=.11;
      tip[2]-=.22+.047*breath;
      chin[0]=.056+.022*breath;
      break;
    }
    case "warn":
    case "ruffle":{
      const shake=sin(t*15.3)*Math.exp(-2.25*t);
      body[0]-=.14*shake;
      head[0]=-.088+.21*shake+.13*recline;
      head[2]=.22*shake;
      armL[2]=.59+.45*shake;
      armR[2]=-.63-.36*shake;
      chin[0]=.17+.16*Math.abs(shake);
      cap[2]+=.26*shake;
      tip[2]+=.48*shake;
      break;
    }
    case "carried":
    case "flying":
    case "dizzy":
    case "squashed":
      body[2]=.14*sin(t*4.3);
      head[2]=.23+.14*cos(t*5.84);
      head[0]=.18+.12*sin(t*4.9);
      armL[2]=.54;
      armR[2]=-.46;
      tip[2]+=.23*cos(t*7.2);
      chin[0]=.12+.074*sin(t*7.2);
      break;
    case "turned":
      head[0]=-.14;
      head[2]=-.09+.17*focus;
      head[1]+=.25*focus;
      cap[2]+=.11;
      break;
    case "grab":
    case "toss":
    case "spin":
      armL[0]=armR[0]=-1.62;
      tip[2]+=.27*sin(time*11.2);
      break;
    case "carry":
    case "catchAndSlam":
      armL[0]=armR[0]=-2.68;
      head[0]=-.12;
      break;
    case "kick":
      legR[0]=-1.35*sin(PI*clamp(t/.23));
      body[0]=-.21;
      armL[0]=-.46;
      armR[0]=.52;
      break;
  }
  head[2]+=.12*shiver;
  tip[2]+=.27*shiver;
  return o;
}

const rotate=new Matrix4(),pivot=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,target:Pose,soft:number):void {
  const air=now.breath=(now.breath??0)+((target.breath??0)-(now.breath??0))*soft;
  for(const [i,o] of now.entries()){
    for(const a of [0,1,2])o[a]+=(target[i][a]-o[a])*soft;
    const [x,y,z]=JOINT[i], [pitch,yaw,roll]=o, parent=PARENT[i];
    const m=bones[i].makeTranslation(x,y,z).multiply(rotate.makeRotationY(yaw))
      .multiply(rotate.makeRotationZ(roll)).multiply(rotate.makeRotationX(pitch));
    if(i===J.body)m.multiply(rotate.makeScale(1+.025*air,1+.033*air,1+.045*air));
    m.multiply(pivot.makeTranslation(-x,-y,-z));
    if(parent!==null)m.premultiply(bones[parent]);
  }
}
