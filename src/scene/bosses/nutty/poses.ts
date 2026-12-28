/** The squirrel tilts toward a pair, lays a paw on the stash, and flicks his carved tail. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose=[number,number,number][] & {crouch?:number};
const {sin,cos,PI}=Math;
const clamp=(x:number)=>Math.max(-1,Math.min(1,x));

export function pose(act:string,t:number,k:number,way:number,fast:number,time:number,peek=0):Pose{
  const o:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right,near,far,cape,tail]=o;
  const step=sin(way*3.23)*fast,sway=sin(time*2.1),gaze=clamp(peek);
  body[0]=.033*cos(time*2.5)+.091*fast;
  body[2]=.047*sway+.088*step;
  head[1]= .10*sin(time*1.21)+.13*gaze;
  head[2]=-.057*sway;
  left[0]=-.17-.62*step;right[0]=-.19+.62*step;
  left[2]=.41;right[2]=-.39;
  near[0]=.59*step;far[0]=-.59*step;
  cape[0]=-.038-.25*fast;
  tail[1]=.14*step+.072*sin(time*2.7);
  tail[2]=-.102*sway-.094*step;

  switch(act){
    case "enter":
    case "cheer":
    case "remember":
    case "match": {
      const flick=sin(PI*k);
      body[0]=-.106*flick;
      head[0]=-.13*flick;
      left[2]=.51+.80*flick;right[2]=-.53-.69*flick;
      tail[2]-=.24*flick;
      tail[1]+=.21*flick;
      break;
    }
    case "peek":
    case "hint":
    case "look":
    case "open":
    case "show": {
      const target=Math.abs(gaze)>.06?gaze:.62;
      o.crouch=.13;
      body[0]=.095;
      body[1]=-.15*target;
      head[1]=.76*target;
      head[0]=.067;
      head[2]=-.18*target;
      const paw=target>0?left:right;
      paw[0]=-1.31;
      paw[2]=.64*target;
      tail[2]=-.125*target-.14;
      tail[1]=.29*target;
      break;
    }
    case "stash":
    case "guard":
    case "hide":
    case "cover":
    case "stuck":
      o.crouch=.28+.12*sin(t*3.1);
      body[0]=.16;
      head[0]=.16;
      head[1]=.29*gaze;
      left[0]=-1.17;right[0]=-1.17;
      left[2]=.25;right[2]=-.25;
      tail[1]=-.31;
      tail[2]=.16;
      break;
    case "strike":
    case "windup":
      o.crouch=.16;
      body[0]=-.169;
      left[0]=-1.0;right[0]=-.82;
      left[2]=.69;right[2]=-.53;
      tail[2]=-.27;
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      o.crouch=.41;
      body[0]=.13+.062*cos(t*4.3);
      body[2]=.215*sin(t*3.81);
      head[1]=.19*sin(t*3.81+.16);
      head[2]=-.18*sin(t*3.81+.5);
      left[2]=.77;right[2]=-.71;
      tail[1]=.24+.15*sin(t*3.8);
      tail[2]=.34-.19*sin(t*3.81);
      break;
    case "hurt":
    case "free":
      body[0]=-.32*sin(PI*k);
      head[0]=.06;
      tail[1]=-.42*sin(PI*k);
      tail[2]=.23;
      break;
    case "jailed":
    case "sorry":
      o.crouch=.42;
      head[0]=.29;
      left[0]=-1.03;right[0]=-1.02;
      left[2]=-.06;right[2]=.06;
      tail[2]=.24;
      tail[1]=.33;
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0]=right[0]=-1.41;
      tail[1]=.32*sin(t*6.0);
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.39;
      left[2]=.22;right[2]=-.22;
      break;
    case "kick": {
      const swing=sin(PI*Math.min(1,t/.23));
      far[0]=-1.21*swing;
      body[0]=.22*swing;
      tail[2]=-.43*swing;
      left[0]-=.42*swing;
      break;
    }
  }
  return o;
}

const m=new Matrix4(),p=new Matrix4(),s=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,to:Pose,blend:number):void{
  now.forEach((turn,i)=>{
    for(let a=0;a<3;a++)turn[a]+=(to[i][a]-turn[a])*blend;
    const [x,y,z]=JOINT[i];
    bones[i].makeTranslation(x,y,z).multiply(m.makeRotationY(turn[1]))
      .multiply(m.makeRotationZ(turn[2])).multiply(m.makeRotationX(turn[0]))
      .multiply(p.makeTranslation(-x,-y,-z));
    if(i!==J.body&&i!==J.legL&&i!==J.legR)bones[i].premultiply(bones[J.body]);
  });
  const before=now.crouch??0,down=before+((to.crouch??0)-before)*blend;
  now.crouch=down;
  s.makeScale(1+.075*down,1-.31*down,1+.041*down);
  for(let i=0;i<JOINT.length;i++)bones[i].premultiply(s);
}
