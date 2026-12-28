/** Pincer opening and curling at the wrist, plus expressive head turns. */
import { Matrix4,Vector3 } from "three";
import type { MoodName } from "../../bricks/face.ts";
import { CABLE,J,JOINT,PAD } from "./model.ts";

export type Pose=[number,number,number][];
export type ClawMotion={grip?:number;strain?:number;heavy?:boolean;aim?:number;quiet?:boolean};
const {sin,cos,PI}=Math;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{const k=clamp(v);return k*k*(3-2*k);};
const moods:Record<string,MoodName>={
  enter:"proud",show:"proud",track:"smug",bait:"glad",lock:"proud",warn:"smug",aim:"smug",
  lower:"glad",drop:"glad",descend:"glad",pinch:"shout",grip:"shout",close:"shout",grab:"shout",
  lift:"proud",hoist:"proud",reach:"smug",haul:"proud",carry:"proud",strain:"angry",stuck:"scared",heave:"angry",
  snap:"scared",fall:"scared",shake:"shout",crash:"dizzy",release:"glad",return:"smug",
  dizzy:"dizzy",flying:"dizzy",carried:"scared",jailed:"sad",turned:"smug",
  catch:"shout",kick:"proud",toss:"shout",cheer:"glad",
};
export function moodOf(act:string,k=0):MoodName{
  if(act==="strain"||act==="heave")return k>.62?"scared":k>.26?"shout":"angry";
  if(act==="lower"||act==="descend"||act==="drop")return k>.75?"smug":"glad";
  return moods[act]??"glad";
}

const gripOf=(act:string,k:number):number=>{
  switch(act){
    case "reach":case "track":case "warn":case "lock":case "bait":case "lower":case "drop":case "descend":case "aim":
      return .055;
    case "grip":case "pinch":case "close":case "grab":case "catch":return ease(k*1.8);
    case "hoist":case "lift":case "haul":case "carry":case "strain":case "heave":case "stuck":case "catchAndSlam":return 1;
    case "release":case "toss":return 1-ease(k*2.6);
    case "snap":return .76*(1-ease(k*2));
    case "fall":case "crash":return .08;
    case "dizzy":case "jailed":return .34;
    case "fade":return .06;
    case "spin":case "cheer":return .1;
    default:return .28;
  }
};
export function pose(act:string,t:number,k:number,way:number,fast:number,time:number,motion:ClawMotion={}):Pose{
  const q=ease(k),o:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right,tipL,tipR,cape]=o;
  const grip=clamp(motion.grip??gripOf(act,k)),open=1-grip;
  const strain=clamp(motion.strain??((act==="strain"||act==="heave"||act==="stuck")?q:0));
  const softness=motion.quiet?.27:1,wiggle=sin(time*21)*strain*softness;
  const activeGrip=grip>.68?1-ease((grip-.68)/.22):1;
  const gait=sin(way*3.7),scan=sin(time*2.25);
  const spread=.425*open+(motion.heavy?.188*grip:0);
  const curl=-.09*open-(motion.heavy?.045*grip:0);
  head[0]=.061*scan+.131*strain+.025*wiggle;
  head[1]=.105*scan+.16*(motion.aim??0);
  head[2]=.038*cos(time*2.7)+.07*wiggle;
  body[0]=.031*fast*activeGrip;
  body[2]=(.044*fast*gait+.014*sin(time*2.7))*activeGrip;
  left[2]=spread+.061*gait*fast*activeGrip;right[2]=-spread+.061*gait*fast*activeGrip;
  tipL[2]=curl-.046*sin(time*4.3)*open*activeGrip;tipR[2]=-curl+.046*sin(time*4.3)*open*activeGrip;
  cape[0]=.18+.41*fast+.06*cos(time*4);
  cape[2]=-.17*gait*fast;

  if(act==="enter"||act==="show"){
    body[2]+=.113*sin(q*PI)*(1-grip);
    head[0]-=.197*sin(q*PI);
  }
  if(act==="lock"||act==="warn"||act==="aim"){
    head[0]=.24+.05*sin(t*9);
    head[1]*=.45;
  }
  if(act==="lower"||act==="descend"||act==="drop"){
    head[0]=.195+.111*q;
    head[2]*=1-q;
  }
  if(act==="grip"||act==="pinch"||act==="grab"||act==="close"||act==="catch"){
    head[0]=.21-.218*q;
    head[2]*=.4;
  }
  if(act==="lift"||act==="hoist"||act==="haul"){
    head[0]=-.114-.114*q;
    head[2]*=.3;
  }
  if(act==="strain"||act==="heave"||act==="stuck"){
    head[0]=-.075-.135*strain+.041*wiggle;
    head[1]=.075*sin(time*10)*strain;
    head[2]+=.08*strain;
  }
  if(act==="release"||act==="toss"){
    head[0]-=.29*sin(q*PI);
    left[0]+=.353*sin(q*PI);right[0]+=.353*sin(q*PI);
  }
  if(act==="snap"||act==="fall"||act==="shake"||act==="crash"){
    const kick=sin(q*PI)*softness;
    body[2]+=.29*kick;
    body[0]-=.18*kick;
    head[0]-=.29*kick;
    head[2]-=.24*kick;
    left[2]+=.22*kick;right[2]-=.27*kick;
  }
  if(act==="dizzy"||act==="flying"||act==="carried"||act==="squashed"){
    body[2]+=.105*sin(t*6.8)*softness;
    head[2]+=.26*sin(t*6.8-.5)*softness;
    head[0]+=.136;
  }
  if(act==="jailed"||act==="sorry"){
    head[0]=.24;head[2]=-.081;
    left[2]-=.074;right[2]+=.074;
  }
  if(act==="kick"||act==="spin"||act==="cheer"){
    const hit=sin(clamp(k)*PI);
    left[0]-=.42*hit;
    right[0]-=.33*hit;
    head[0]-=.22*hit;
  }
  return o;
}

const spin=new Matrix4(),back=new Matrix4();
const PARENTS=[-1,J.body,J.body,J.body,J.armL,J.armR,J.body] as const;
export function bend(bones:Matrix4[],now:Pose,target:Pose,soft:number):void{
  for(const [i,turn] of now.entries()){
    for(const j of [0,1,2])turn[j]+=(target[i][j]-turn[j])*soft;
    const [pitch,yaw,roll]=turn,[x,y,z]=JOINT[i];
    bones[i].makeTranslation(x,y,z).multiply(spin.makeRotationY(yaw)).multiply(spin.makeRotationZ(roll))
      .multiply(spin.makeRotationX(pitch)).multiply(back.makeTranslation(-x,-y,-z));
    const parent=PARENTS[i];
    if(parent>=0)bones[i].premultiply(bones[parent]);
  }
}

export function cableSocket(bones:Matrix4[],out:Vector3){
  return out.set(...CABLE).applyMatrix4(bones[J.body]);
}
export function jawPad(bones:Matrix4[],side:-1|1,out:Vector3){
  return out.set(side*PAD[0],PAD[1],PAD[2]).applyMatrix4(bones[side>0?J.tipL:J.tipR]);
}
