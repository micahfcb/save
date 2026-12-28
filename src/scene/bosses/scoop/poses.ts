/** Ice cream collapses from the bottom and drops the cold scoops into the beam. */
import { Matrix4 } from "three";
import type { MoodName } from "../../bricks/face.ts";
import type { ScoopMood } from "./model.ts";
import { J, JOINT, SCOOP_BONES } from "./model.ts";

type Turn=[number,number,number];
export type Layers=readonly [number,number,number];
export type Sundae={layers?:Layers;melting?:number;mask?:boolean};
export type Pose=Turn[] & {layers?:Layers; lift?:number; mask?:number};
const ALL:Layers=[1,1,1];
const {PI,sin,cos}=Math;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(x:number)=>{const k=clamp(x);return k*k*(3-2*k);};

/** Bottom, middle, top. Preserve a small last dollop for the normal arrest. */
export function layersOf(x:Record<string,number>):Layers {
  const melted=x.melted??0, hot=x.scoop??melted, heat=smooth(x.heat??0);
  const v=(i:number)=>i<melted?0:i===hot?1-heat:1;
  const masses:Layers=[v(0),v(1),v(2)];
  if(masses[0]+masses[1]+masses[2]<.27)return [masses[0],masses[1],.27-masses[0]-masses[1]];
  return masses;
}

export function moodOf(act:string,k=0,hot=-1):ScoopMood {
  switch(act){
    case "enter":return ["proud","glad","smug"];
    case "ready":return ["smug","glad","proud"];
    case "warn":return ["angry","scared","smug"];
    case "chill":return ["shout","scared","angry"];
    case "melt":{
      const m:[MoodName,MoodName,MoodName]=["scared","scared","scared"];
      if(hot>=0&&hot<3)m[hot]=k>.14&&k<.86?"shout":"dizzy";
      return m;
    }
    case "settle":return ["dizzy","scared","dizzy"];
    case "dizzy":
    case "flying":
    case "squashed":return "dizzy";
    case "carried":return ["scared","shout","scared"];
    case "jailed":
    case "sorry":return "sad";
    case "kick":return ["proud","glad","shout"];
    case "turned":return ["smug","angry","smug"];
    case "cheer":
    case "swapIn":return ["glad","proud","shout"];
    default:return ["glad","smug","glad"];
  }
}

export function pose(act:string,t:number,k:number,way:number,fast:number,time:number,ice?:Sundae):Pose {
  const o:Pose=JOINT.map(()=>[0,0,0]);
  const [body,cocoa,mint,berry,left,right,bootL,bootR,cape]=o;
  const step=sin(way*4.9)*fast, wag=sin(time*2.9), hot=ice?.melting??-1;
  o.layers=ice?.layers??ALL;
  o.lift=.052*Math.abs(step);
  o.mask=Number(ice?.mask??act==="turned");
  body[0]=.079*fast+.021*wag;
  body[2]=.075*step;
  cocoa[2]=-.088*step;
  mint[2]=.048*wag-.055*step;
  berry[2]=-.075*wag+.082*step;
  berry[1]=.085*cos(time*1.8);
  mint[1]=.065*sin(time*2.1);
  left[0]=-.65*step;
  right[0]=.65*step;
  left[2]=.14;
  right[2]=-.14;
  bootL[0]=.72*step;
  bootR[0]=-.72*step;
  cape[0]=.19+.56*fast+.075*sin(time*6.3);
  cape[2]=.092*step;

  switch(act){
    case "enter":{
      const brag=sin(k*PI);
      cocoa[2]=-.18*brag;
      mint[2]=.17*brag;
      berry[2]=-.17*brag;
      left[2]=.67*brag;
      right[2]=-.51*brag;
      cape[0]+=.31*brag;
      break;
    }
    case "warn":{
      const wind=smooth(k);
      cocoa[2]=-.09*wind;
      mint[2]=.22*wind;
      berry[2]=-.28*wind;
      left[0]=right[0]=-1.19*wind;
      cape[0]+=.26*wind;
      break;
    }
    case "chill":{
      const suck=sin(PI*clamp(k)), rattle=sin(t*24)*suck;
      body[2]=.068*rattle;
      cocoa[0]=-.12*suck;
      mint[2]=.18*rattle;
      berry[2]=-.23*rattle;
      left[2]=.58*suck;
      right[2]=-.63*suck;
      cape[2]+=.19*rattle;
      break;
    }
    case "melt":{
      const stress=sin(PI*clamp(k)), shiver=sin(t*18)*stress;
      cocoa[2]=.11*shiver;
      mint[2]=-.16*shiver;
      berry[2]=.20*shiver;
      body[0]=.12*stress;
      left[0]=right[0]=-.83*stress;
      left[2]=.51*stress;
      right[2]=-.51*stress;
      cape[0]+=.20*stress;
      if(hot>=0&&hot<3)o[SCOOP_BONES[hot]][0]=.19*stress;
      break;
    }
    case "settle":{
      const drop=sin(PI*clamp(k*1.63));
      body[2]=.12*drop;
      cocoa[2]=-.15*drop;
      mint[2]=.21*drop;
      berry[2]=-.24*drop;
      o.lift=.11*drop;
      break;
    }
    case "dizzy":
    case "squashed":{
      const wobble=sin(t*4.5);
      body[2]=.12*wobble;
      cocoa[2]=-.26*wobble;
      mint[2]=.21*wobble;
      berry[2]=-.31*wobble;
      left[2]=.68;
      right[2]=-.68;
      break;
    }
    case "carried":
    case "flying":
      body[2]=.14*sin(t*8.7);
      left[2]=1.29+.41*sin(t*14);
      right[2]=-1.29+.41*sin(t*14);
      cape[0]+=.45;
      break;
    case "jailed":
    case "sorry":
      cocoa[0]=.24;
      mint[0]=.29;
      berry[2]=-.19;
      left[0]=right[0]=-.59;
      break;
    case "grab":
    case "toss":
    case "spin":
      left[0]=right[0]=-1.42;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.43;
      break;
    case "kick":{
      const tap=sin(PI*clamp(t/.23));
      bootR[0]=-1.43*tap;
      body[0]=-.15*tap;
      berry[2]=.23*tap;
      break;
    }
    case "cheer":
    case "swapIn":
      left[2]=1.31+.28*sin(t*12);
      right[2]=-1.31+.29*sin(t*12);
      berry[2]=.18*sin(t*10);
      o.lift=.16*Math.abs(sin(t*9));
      break;
  }
  return o;
}

const q=new Matrix4(), pivot=new Matrix4();
const order=[J.body,J.cocoa,J.mint,J.berry,J.armL,J.armR,J.legL,J.legR,J.cape,J.mask];
const fall=[0,JOINT[J.mint][1]-JOINT[J.cocoa][1],JOINT[J.berry][1]-JOINT[J.mint][1]];
export function bend(bones:Matrix4[],now:Pose,to:Pose,soft:number):void {
  const layers=to.layers??ALL, previous=now.layers??layers;
  const massAt=(i:number)=>previous[i]+(layers[i]-previous[i])*soft;
  const masses:Layers=[massAt(0),massAt(1),massAt(2)];
  const lift=now.lift=(now.lift??0)+((to.lift??0)-(now.lift??0))*soft;
  const mask=now.mask=(now.mask??0)+((to.mask??0)-(now.mask??0))*soft;
  now.layers=masses;
  const baseShift=[0,fall[1]*(1-masses[0]),fall[1]*(1-masses[0])+fall[2]*(1-masses[1])];
  const outfit=Math.min(1,.73+.13*masses[0]+.08*masses[1]+.07*masses[2])*(.33+.67*Math.sqrt(Math.max(...masses)));
  for(const i of order){
    const [x,y,z]=JOINT[i], here=now[i], target=to[i], scoop=i>=J.cocoa&&i<=J.berry?i-J.cocoa:-1;
    for(const a of [0,1,2])here[a]+=(target[a]-here[a])*soft;
    const mass=scoop>=0?masses[scoop]:1;
    const h=Math.max(.0004,mass**.82),w=Math.max(.0004,Math.sqrt(mass)*(1+.32*(1-mass)));
    const down=scoop>=0?baseShift[scoop]+(1-h)*.65:0;
    const b=bones[i].makeTranslation(x,y-down+(i===J.body?lift:0),z).multiply(q.makeRotationY(here[1]))
      .multiply(q.makeRotationZ(here[2])).multiply(q.makeRotationX(here[0]));
    if(scoop>=0)b.multiply(q.makeScale(w,h,w));
    if(i===J.mask){const s=Math.max(.0005,mask);b.multiply(q.makeScale(s,s,s));}
    b.multiply(pivot.makeTranslation(-x,-y,-z));
    if(i>=J.armL&&i<=J.cape)b.premultiply(q.makeScale(outfit,outfit,outfit));
    if(i!==J.body)b.premultiply(bones[i===J.mask?J.cocoa:J.body]);
  }
}
