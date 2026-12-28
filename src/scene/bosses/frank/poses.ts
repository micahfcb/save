/** The continuous skin follows the same sampled curve as the game. */
import { Matrix4,Quaternion,Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import type { MoodName } from "../../bricks/face.ts";
import { J,JOINT,MID_Y,SPINE } from "./model.ts";

export type Pose=[number,number,number][];
export type RailSample=(offset:number)=>Readonly<V3>;
export type Slide={bend?:number;side?:number;impact?:number};
const {sin,cos,PI,atan2}=Math;
const clamp=(n:number,a=0,b=1)=>Math.max(a,Math.min(b,n));
const PARENT=[null,J.spine+6,J.spine+6,J.spine+6,J.spine+1,J.spine+1,J.spine+5,J.head,J.head,J.spine] as const;
const LIVE_SPINE=[-1,6,6,6,1,1,5,6,6,0] as const;
export const moods:Record<string,MoodName>={
  enter:"glad",wait:"smug",squirt:"proud",slide:"glad",misfit:"scared",bump:"scared",return:"sad",
  fit:"proud",warn:"angry",sneeze:"shout",dizzy:"dizzy",carried:"scared",flying:"dizzy",jailed:"sad",
  squashed:"dizzy",turned:"smug",cheer:"glad",kick:"proud",toss:"shout",spin:"shout",sorry:"sad",
};
export function moodOf(act:string,k=0):MoodName {
  if(act==="misfit"&&k>.66)return "sad";
  if(act==="fit"&&k>.41)return "glad";
  return moods[act]??"glad";
}

export function pose(act:string,t:number,k:number,way:number,fast:number,time:number,slide:Slide={}):Pose{
  const o:Pose=JOINT.map(()=>[0,0,0]),[body,head,frontL,frontR,rearL,rearR,cape,earL,earR,tail]=o;
  const stride=sin(way*4.28)*fast, rail=clamp(slide.bend??0),side=slide.side||1,bump=clamp(slide.impact??0);
  const breath=sin(time*3.8);
  body[0]=.018*breath+.065*fast*(1-rail);
  body[2]=.045*stride*(1-rail);
  head[0]=-.027+.034*sin(time*3.22)-.076*rail;
  head[1]=.069*sin(time*2.12);
  head[2]=.07+.052*cos(time*2.51);
  frontL[0]=.65*stride;
  frontR[0]=-.65*stride;
  rearL[0]=-.63*stride;
  rearR[0]=.63*stride;
  frontL[2]=.079;frontR[2]=-.081;
  rearL[2]=.063;rearR[2]=-.06;
  cape[0]=-.127-.54*fast+.079*sin(time*7.2);
  earL[0]=.21*sin(time*4.7)+rail*.68;
  earR[0]=.21*cos(time*4.6)+rail*.68;
  earL[2]=.09*sin(time*5.1);
  earR[2]=-.08*cos(time*5.2);
  tail[1]=.41*sin(time*5.7)+.16*stride;
  tail[2]=.119*cos(time*4.4+.3);
  for(let i=0;i<SPINE.length;i++){
    const s=SPINE[i],w=(1-rail);
    o[J.spine+i][0]=.017*sin(time*4.4+s*.81)*w;
    o[J.spine+i][1]=.051*sin(time*2.31+s*1.12)*w+.047*stride*w;
    o[J.spine+i][2]=.023*sin(time*3.15+s*.68)*w;
  }

  switch(act){
    case "enter":
    case "cheer":
      head[0]=-.15;
      head[2]=-.084;
      frontL[2]=.69+.26*sin(time*7.34);
      frontR[2]=-.49;
      tail[1]*=1.43;
      break;
    case "squirt":
    case "slide":
      head[0]=-.132-.064*rail;
      head[2]=.092*side;
      frontL[0]=frontR[0]=.67+.29*rail;
      rearL[0]=rearR[0]=-.45-.21*rail;
      frontL[2]=.303;frontR[2]=-.296;
      rearL[2]=.33;rearR[2]=-.31;
      tail[0]=-.32-.12*rail;
      tail[1]*=.42;
      break;
    case "misfit":{
      const wiggle=sin(t*16.4)*Math.exp(-2.1*t),boing=sin(PI*clamp(k));
      head[0]=-.37*boing+.10*wiggle;
      head[2]=.31*wiggle;
      frontL[2]=.91+.23*wiggle;
      frontR[2]=-.94+.27*wiggle;
      rearL[0]=-.62;rearR[0]=-.59;
      earL[2]+=.38*wiggle;
      earR[2]-=.36*wiggle;
      tail[0]=-.32;tail[1]+=.42*wiggle;
      for(let i=0;i<SPINE.length;i++){
        o[J.spine+i][0]+=.19*sin(t*11-i*.83)*boing;
        o[J.spine+i][2]+=.124*wiggle*sin(i*.72);
      }
      break;
    }
    case "bump":
    case "warn":
    case "sneeze":
      head[0]=-.23*sin(PI*clamp(k));
      head[2]=side*.21;
      frontL[2]=.61;frontR[2]=-.61;
      tail[1]+=.31*sin(t*19)*Math.exp(-4*t);
      break;
    case "return":
      head[0]=.18;
      head[2]=-.12;
      tail[0]=.12;
      break;
    case "fit":
      head[0]=-.235*sin(PI*clamp(k));
      head[2]=-.14;
      frontL[2]=.65+.35*sin(time*5.5);
      frontR[2]=-.63-.28*cos(time*5.3);
      tail[1]*=1.17;
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[2]=.14*sin(t*5.7);
      head[2]=.20+.17*cos(t*5.7);
      head[0]=.194+.073*sin(t*4.9);
      frontL[2]=.52;frontR[2]=-.51;
      earL[0]=.5;earR[0]=.65;
      tail[0]=.19;tail[1]*=.48;
      break;
    case "jailed":
    case "sorry":
      head[0]=.24;
      head[2]=-.17;
      tail[0]=.18;tail[1]*=.18;
      break;
    case "grab":
    case "toss":
    case "spin":
      frontL[0]=frontR[0]=-1.31;
      break;
    case "carry":
    case "catchAndSlam":
      frontL[0]=frontR[0]=-2.11;
      break;
    case "turned":
      head[0]=-.124;head[2]=-.10;
      break;
    case "kick":
      frontR[0]=-1.38*sin(PI*clamp(t/.22));
      frontL[0]=.28;
      break;
  }
  head[0]+=.21*bump;
  head[2]+=.12*side*bump;
  tail[1]+=.21*bump*sin(time*20);
  return o;
}

const temp=new Matrix4(),p=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,target:Pose,soft:number){
  for(const [i,angles] of now.entries()){
    for(const j of [0,1,2])angles[j]+=(target[i][j]-angles[j])*soft;
    const [pitch,yaw,roll]=angles,[x,y,z]=JOINT[i];
    bones[i].makeTranslation(x,y,z).multiply(temp.makeRotationY(yaw)).multiply(temp.makeRotationZ(roll))
      .multiply(temp.makeRotationX(pitch)).multiply(p.makeTranslation(-x,-y,-z));
  }
  for(let i=0;i<SPINE.length;i++)bones[J.spine+i].premultiply(bones[J.body]);
  for(const [i,parent] of PARENT.entries())if(parent!==null)bones[i].premultiply(bones[parent]);
}

const offsets=SPINE.map(()=>new Matrix4()),prev=new Matrix4(),target=new Matrix4();
const aPos=new Vector3(),bPos=new Vector3(),aScale=new Vector3(),bScale=new Vector3(),one=new Vector3(1,1,1);
const aTurn=new Quaternion(),bTurn=new Quaternion();

/** Sample the same arc-length rail at each body joint. Samples are model-local, at ground height. */
export function followRail(bones:Matrix4[],sample:RailSample,amount=1){
  const mix=clamp(amount);
  if(mix<.001)return;
  for(const [i,z] of SPINE.entries()){
    const [x,y,w]=sample(z);
    const [ax,ay,az]=sample(z-.09),[bx,by,bz]=sample(z+.09);
    const yaw=atan2(bx-ax,bz-az), pitch=-atan2(by-ay,Math.hypot(bx-ax,bz-az));
    const bone=bones[J.spine+i];
    prev.copy(bone).invert();
    target.makeTranslation(x,y+MID_Y,w).multiply(temp.makeRotationY(yaw)).multiply(temp.makeRotationX(pitch))
      .multiply(p.makeTranslation(0,-MID_Y,-z));
    bone.decompose(aPos,aTurn,aScale);
    target.decompose(bPos,bTurn,bScale);
    bone.compose(aPos.lerp(bPos,mix),aTurn.slerp(bTurn,mix),aScale.lerp(one,mix));
    offsets[i].copy(bone).multiply(prev);
  }
  for(const [i,owner] of LIVE_SPINE.entries())if(owner>=0)bones[i].premultiply(offsets[owner]);
}
