/** An unmistakable gathering pose, a padded sideways dive, then a slow push upright. */
import { Matrix4, Vector3 } from "three";
import type { MoodName } from "../../bricks/face.ts";
import { DIGITS } from "./gloves.ts";
import { FINGERS, J, JOINT } from "./model.ts";

type Turn=[number,number,number];
export type Save={side?:number;commit?:number;mask?:boolean};
export type Pose=Turn[] & {lift?:number; padded?:number; mask?:number};
const {PI,sin,cos}=Math;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(x:number)=>{const k=clamp(x);return k*k*(3-2*k);};

export function moodOf(act:string,k=0):MoodName{
  switch(act){
    case "enter":return "proud";
    case "ready":return "smug";
    case "gather":return "angry";
    case "fake":return "smug";
    case "dive":return "shout";
    case "open":return k<.19?"scared":"angry";
    case "recover":return k<.56?"scared":"sad";
    case "save":return k<.43?"shout":"proud";
    case "warn":
    case "punt":return "angry";
    case "goal":return k<.54?"scared":"dizzy";
    case "dizzy":
    case "squashed":
    case "flying":return "dizzy";
    case "carried":return "scared";
    case "jailed":
    case "sorry":return "sad";
    case "kick":
    case "cheer":
    case "swapIn":return "proud";
    case "turned":return "smug";
    default:return "glad";
  }
}

export function pose(act:string,t:number,k:number,way:number,fast:number,time:number,save?:Save):Pose{
  const o:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right,handL,handR,legL,legR,cape]=o;
  const side=save?.side===-1?-1:1, lean=clamp(Math.abs(save?.commit??k)), breath=sin(time*2.9), step=sin(way*4.9)*fast;
  let grip=.12+.04*breath, fan=.44;
  o.lift=.055*Math.abs(step);
  o.padded=1;
  o.mask=Number(save?.mask??act==="turned");
  body[2]=.068*step;
  body[0]=.077*fast+.035*breath;
  head[2]=-.073*step+.048*cos(time*2.7);
  head[1]=.061*breath;
  left[0]=-.57*step-.16;
  right[0]=.57*step-.16;
  left[2]=.21;
  right[2]=-.21;
  handL[1]=.16;
  handR[1]=-.14;
  legL[0]=.62*step;
  legR[0]=-.62*step;
  cape[0]=.18+.48*fast+.064*sin(time*7.3);
  cape[2]=.10*step;

  switch(act){
    case "enter":{
      const wave=sin(k*PI);
      body[1]=.21*wave;
      left[2]=1.02*wave;
      left[0]=-.50*wave;
      handL[2]=.25*sin(t*23)*wave;
      head[2]=-.19*wave;
      fan=.78;
      break;
    }
    case "ready":
      body[0]=.10+.031*breath;
      body[2]=.057*sin(time*2.2)-.14*(save?.commit??0);
      left[2]=.31;
      right[2]=-.31;
      handL[0]=.24;
      handR[0]=.24;
      grip=.16;
      break;
    case "gather":{
      const gather=smooth(k*1.45);
      body[2]=-side*(.18+.10*lean)*gather;
      body[0]=.18*gather;
      head[0]=-.13*gather;
      head[2]=side*.20*gather;
      left[2]=.42*gather;
      right[2]=-.42*gather;
      left[0]=right[0]=-.40*gather;
      handL[1]=.25*gather;
      handR[1]=-.25*gather;
      o.lift=-.29*gather;
      o.padded=1-.096*gather;
      fan=.20;
      grip=.29*gather+.11;
      break;
    }
    case "fake":{
      const feint=sin(PI*clamp(k*1.38));
      body[2]=side*.31*feint;
      head[2]=-side*.24*feint;
      left[2]=.75*feint;
      right[2]=-.73*feint;
      o.lift=-.16*feint;
      grip=.14+.53*feint;
      break;
    }
    case "dive":{
      const reach=smooth(k*1.7), air=sin(PI*k);
      body[2]=-side*(.16+1.38*reach);
      body[0]=-.10*air;
      head[2]=side*.31*reach;
      head[0]=-.18*air;
      head[1]=side*.14*reach;
      left[2]=side>0?1.04*reach:.24*reach;
      right[2]=side<0?-1.04*reach:-.24*reach;
      left[0]=right[0]=-.71*air;
      handL[2]=.21*reach;
      handR[2]=-.21*reach;
      legL[2]=.36*air;
      legR[2]=-.39*air;
      legL[0]=-.34*air;
      legR[0]=.71*air;
      cape[0]+=.70*air;
      o.lift=.27*air-.19*reach;
      fan=.96;
      grip=.13+.40*sin(PI*clamp(k*.8));
      break;
    }
    case "open":{
      const scoot=.5+.5*sin(t*6.2);
      body[2]=-side*(1.48+.06*scoot);
      body[0]=.10+.05*scoot;
      head[2]=side*(.31+.13*breath);
      head[1]=side*.17;
      left[2]=side>0?1.16:.42;
      right[2]=side<0?-1.16:-.42;
      left[0]=right[0]=-.46;
      legL[2]=.34+.13*scoot;
      legR[2]=-.44-.14*scoot;
      legL[0]=.33*scoot;
      legR[0]=-.31*scoot;
      cape[2]=-side*.35;
      o.lift=-.21+.035*scoot;
      o.padded=.93;
      grip=.37+.19*scoot;
      fan=.31;
      break;
    }
    case "recover":{
      const climb=smooth((k-.17)*1.23), push=sin(PI*clamp(k*.95));
      body[2]=-side*1.51*(1-climb);
      body[0]=.20*push;
      head[2]=side*.37*(1-climb);
      head[0]=.24*push;
      left[2]=side>0?1.12*(1-climb):.43*push;
      right[2]=side<0?-1.12*(1-climb):-.43*push;
      left[0]=right[0]=-.62*push;
      handL[0]=handR[0]=.31*push;
      legL[2]=.26*push;
      legR[2]=-.26*push;
      o.lift=-.23*(1-climb);
      o.padded=.94+.06*climb;
      grip=.42*(1-climb);
      break;
    }
    case "save":{
      const hug=sin(PI*smooth(k));
      body[0]=-.16*hug;
      head[0]=.19*hug;
      left[0]=right[0]=-1.0*hug;
      left[2]=.39*hug;
      right[2]=-.39*hug;
      handL[2]=-.31*hug;
      handR[2]=.31*hug;
      o.lift=.11*hug;
      grip=.83*hug;
      fan=.10;
      break;
    }
    case "warn":{
      const ready=smooth(k);
      body[0]=.22*ready;
      head[0]=-.14*ready;
      head[2]=-.16*side*ready;
      left[0]=right[0]=-.55*ready;
      o.lift=-.13*ready;
      grip=.39*ready;
      break;
    }
    case "punt":
    case "kick":{
      const tap=sin(PI*clamp(t/.29));
      legR[0]=-1.53*tap;
      body[0]=-.21*tap;
      head[2]=.15*tap;
      left[0]=-.70*tap;
      right[0]=.49*tap;
      break;
    }
    case "goal":{
      const drop=smooth(k), surprise=sin(PI*clamp(k*1.7));
      body[2]=-side*(.31*surprise+.28*drop);
      body[0]=-.21*surprise;
      head[2]=side*.31*surprise;
      head[0]=-.25*surprise;
      left[2]=1.21*surprise;
      right[2]=-1.21*surprise;
      armFlail(left,right,t,surprise);
      o.lift=.13*surprise-.12*drop;
      grip=.14;
      fan=.85;
      break;
    }
    case "dizzy":
    case "squashed":{
      const wobble=sin(t*4.9);
      body[2]=.22*wobble;
      head[2]=-.29*wobble;
      head[0]=.11+.19*cos(t*4.9);
      left[2]=.61;
      right[2]=-.62;
      grip=.33+.24*wobble;
      o.padded=.94;
      break;
    }
    case "carried":
    case "flying":
      body[2]=.16*sin(t*9.8);
      armFlail(left,right,t,.89);
      left[2]=1.06;
      right[2]=-1.06;
      fan=.75;
      break;
    case "jailed":
    case "sorry":
      body[0]=.07;
      head[0]=.27;
      head[2]=-.13;
      left[0]=right[0]=-.51;
      grip=.64;
      break;
    case "grab":
    case "toss":
    case "spin":
      left[0]=right[0]=-1.43;
      grip=.35;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.35;
      grip=.57;
      break;
    case "cheer":
    case "swapIn":
      left[2]=1.07+.34*sin(t*12.1);
      right[2]=-1.07+.34*sin(t*12.1);
      left[0]=right[0]=-.74;
      o.lift=.13*Math.abs(sin(t*10.7));
      fan=.96;
      break;
  }
  for(let i=0;i<DIGITS.length;i++){
    const low=o[FINGERS+i*2], tip=o[FINGERS+i*2+1];
    const wink=.060*sin(time*4.1+i*1.07);
    low[0]=.095+grip*(i===4?.31:.50)+wink;
    low[2]=(1.54-i)*fan*.15-(i===4?grip*.49:0);
    tip[0]=.10+grip*.56+wink;
  }
  return o;
}
function armFlail(a:Turn,b:Turn,t:number,force:number){
  a[0]=-.43+.71*sin(t*15.8)*force;
  b[0]=-.53-.67*sin(t*15.8)*force;
}

const rot=new Matrix4(), pivot=new Matrix4(), heel=new Vector3();
const parents=[-1,J.body,J.body,J.body,J.armL,J.armR,J.body,J.body,J.body,J.head,
  ...DIGITS.flatMap((_,i)=>[J.body,FINGERS+i*2])];
const follow=(old:number|undefined,to:number|undefined,k:number,d=0)=>(old??d)+((to??d)-(old??d))*k;
export function bend(bones:Matrix4[],now:Pose,target:Pose,soft:number){
  const height=now.lift=follow(now.lift,target.lift,soft);
  const pad=now.padded=follow(now.padded,target.padded,soft,1);
  const mask=now.mask=follow(now.mask,target.mask,soft);
  for(const [i,[x,y,z]] of JOINT.entries()){
    const v=now[i],next=target[i];
    for(const a of [0,1,2])v[a]+=(next[a]-v[a])*soft;
    const b=bones[i].makeTranslation(x,y+(i===J.body?height:0),z)
      .multiply(rot.makeRotationY(v[1])).multiply(rot.makeRotationZ(v[2])).multiply(rot.makeRotationX(v[0]));
    if(i===J.body)b.multiply(rot.makeScale(1+(1-pad)*.22,pad,1+(1-pad)*.18));
    if(i===J.mask){const s=Math.max(.0005,mask);b.multiply(rot.makeScale(s,s,s));}
    b.multiply(pivot.makeTranslation(-x,-y,-z));
    if(parents[i]>=0)b.premultiply(bones[parents[i]]);
    if(i===J.legL||i===J.legR){
      const at=heel.set(i===J.legL?.567:-.567,.128,.236).applyMatrix4(b), row=b.elements;
      const half=Math.hypot(row[1]*.282,row[5]*.113,row[9]*.421);
      b.elements[13]+=Math.max(0,.01+half-at.y);
    }
  }
}
