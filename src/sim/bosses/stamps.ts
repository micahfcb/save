/** Carry each parcel along its string to the door with the same print. */
import { STEP, type Boss, type Input, type TrailDot as Part, type V3 } from "../../contract.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, mix, TAU, turnTo, wrap } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, partnerOf, say, setAct, type Body, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

export const POST_RACK: V3 = [0, 0, -5.35];
export const POST_STOCK: V3[] = [[-4.86,.61,5.48], [5.18,.61,4.94], [-5.68,.61,1.06]];
const STAN: V3 = [0,0,-10.67];
const SLOTS: V3[] = [[-3.15,0,-4.9], [3.15,0,-4.9]];
const RACK_R = 3.40, PICK = 1.70, DOCK = 1.46, SAFE_R = 5.34, STRANDS = 6, SMALL = .49;
const HEAVY = 2, RING = TAU/3;
const LIMP = new Set(["dizzy","carried","flying","jailed"]);
const READY = new Set(["loose","hop","heavy"]);
const p = (id: string, pos: V3, act: string, dur = 0, heading = Math.PI): Part =>
  ({ id, pos: at(pos), act, dur, heading, t: 0 });
const boss = (w: World) => w.state.boss!;
const parcel = (b: Boss, i: number) => b.parts![i];
const door = (b: Boss, i: number) => b.parts![i+3];
const rack = (b: Boss) => b.parts![6];
const guide = (b: Boss) => b.parts![7];
const strand = (b: Boss, i: number, j: number) => b.parts![8+i*STRANDS+j];
const count = (b: Boss) => b.stage === 1 ? 2 : 3;
const done = (b: Boss, i: number) => (b.x.done & (1 << i)) !== 0;
const carrying = (b: Boss) => b.x.carry >= 0;
const live = (b: Boss) => b.act === "delivery" || b.act === "box";
const set = (part: Part, act: string) => { if (part.act !== act) Object.assign(part,{ act,t:0 }); };
const go = (b: Boss, act: string, dur = 0) => Object.assign(b,{ act,dur,t:0 });
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w,{ type:"boss",what,pos:at(pos),stage:boss(w).stage });
const mixAt = (a:V3,b:V3,f:number):V3 => [mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)];

function around(a:number,r:number,y=0):V3 {
  return [POST_RACK[0]+Math.sin(a)*r,y,POST_RACK[2]+Math.cos(a)*r];
}
const angle = (pos:V3) => Math.atan2(pos[0]-POST_RACK[0],pos[2]-POST_RACK[2]);
export function postDock(d:Part, ahead = DOCK):V3 {
  return [d.pos[0]+dirX(d.heading)*ahead,.06,d.pos[2]+dirZ(d.heading)*ahead];
}
function stock(b:Boss,i:number):V3 {
  const [x,y,z]=POST_STOCK[i];
  if (i===HEAVY&&b.stage===3) return [1.95,y,7.30];
  return [x,y,z];
}
function doorPlaces(b:Boss):void {
  for(let i=0;i<count(b);i++){
    const d=door(b,i),a=b.x.rack+i*RING;
    d.pos=b.stage===1?at(SLOTS[i]):around(a,RACK_R);
    d.heading=b.stage===1?Math.PI:Math.PI-a;
  }
  rack(b).heading=Math.PI-b.x.rack;
}
function arrange(b:Boss):void {
  b.x.carry=b.x.mark=b.x.sent=-1;
  b.x.done=b.x.heavy=b.x.boxed=b.x.assist=b.x.wasGrab=0;
  b.x.rack=b.stage===1?0:b.stage===2?.12:-.28;
  b.x.who=b.x.clock=0;
  b.parts=[
    ...[0,1,2].map(i=>p("parcel"+i,stock(b,i),i<count(b)&&(i!==HEAVY||b.stage!==3)?"loose":"off",.78)),
    ...[0,1,2].map(i=>p("door"+i,POST_RACK,i<count(b)?"ready":"off",1.30)),
    p("rack",[POST_RACK[0],.11,POST_RACK[2]],b.stage===1?"off":"ready",RACK_R),
    p("guide",POST_STOCK[0],"off"),
    ...[0,1,2].flatMap(i=>Array.from({length:STRANDS},()=>p("string"+i,POST_RACK,"off"))),
  ];
  doorPlaces(b);
}

/** Approach the outward face and stay around the rotating rack when it blocks the direct side. */
function approach(b:Boss,from:V3,i:number):V3 {
  const target=postDock(door(b,i));
  if(b.stage===1||distToLine(POST_RACK[0],POST_RACK[2],from[0],from[2],target[0],target[2])>=RACK_R+.48) return target;
  const a=angle(from),to=angle(target),rad=flatDist(from,POST_RACK);
  if(rad<RACK_R+.25){
    // A hero who walked into the middle comes back out between two holes.
    const mid=b.x.rack+RING*(Math.floor(wrap(a-b.x.rack)/RING)+.5);
    return around(mid,SAFE_R,.06);
  }
  const step=clamp(wrap(to-a),-.41,.41);
  return around(a+step,SAFE_R,.06);
}
function nearestParcel(b:Boss,pos:V3,farthest=Infinity):number {
  let best=farthest,which=-1;
  for(let i=0;i<count(b);i++){
    const q=parcel(b,i),d=flatDist(pos,q.pos);
    if(READY.has(q.act)&&d<=best){best=d;which=i;}
  }
  return which;
}
function nearestDoor(b:Boss,x:number,z:number):number {
  let best=PICK,which=-1;
  for(let i=0;i<count(b);i++){
    if(done(b,i))continue;
    const doorPart=door(b,i),target=postDock(doorPart);
    const ahead=(x-doorPart.pos[0])*dirX(doorPart.heading)+(z-doorPart.pos[2])*dirZ(doorPart.heading);
    const d=hyp(x-target[0],z-target[2]);
    if(ahead>=.59&&d<=best){best=d;which=i;}
  }
  return which;
}
function showRoutes(b:Boss):void {
  for(let i=0;i<3;i++){
    const box=parcel(b,i);
    const show=(READY.has(box.act)||box.act==="held")&&i<count(b);
    const from=box.pos,to=postDock(door(b,i)),via=approach(b,from,i);
    const bend=flatDist(via,to)>.30;
    for(let j=0;j<STRANDS;j++){
      const t=j/STRANDS,k=(j+1)/STRANDS,q=strand(b,i,j);
      if(!show){set(q,"off");continue;}
      const point=(f:number)=>bend?f<.5?mixAt(from,via,f*2):mixAt(via,to,f*2-1):mixAt(from,to,f);
      const a=point(t),z=point(k);
      q.pos=[(a[0]+z[0])*.5,.066,(a[2]+z[2])*.5];
      q.heading=headingOf(z[0]-a[0],z[2]-a[2]);
      q.dur=flatDist(a,z);
      set(q,box.act==="held"?"held":"ready");
    }
  }
}
function updateGuide(w:World,b:Boss):void {
  const g=guide(b),u=active(w);
  if(!live(b)){set(g,"off");return;}
  if(carrying(b)){
    g.pos=approach(b,u.pos,b.x.carry);
    set(g,"deliver");
  }else{
    const i=nearestParcel(b,u.pos);
    if(i<0){set(g,"off");return;}
    g.pos=at(parcel(b,i).pos);
    set(g,parcel(b,i).act==="heavy"?"heavy":"pick");
  }
}
function hold(b:Boss,u:Body):void {
  const q=parcel(b,b.x.carry);
  q.pos=[u.pos[0]+dirX(u.heading)*.74,u.pos[1]+.29,u.pos[2]+dirZ(u.heading)*.74];
  q.heading=u.heading;
}
function pick(w:World,b:Boss,i:number,u:Body,demo=false):void {
  b.x.carry=i;
  b.x.who=u.id;
  b.x.wasGrab=1;
  set(parcel(b,i),"held");
  hold(b,u);
  tell(w,"pick",parcel(b,i).pos);
  tell(w,"route",door(b,i).pos);
  if(!demo&&b.stage===3&&i===HEAVY){
    b.x.boxed=1;
    go(b,"box");
    tell(w,"box",parcel(b,i).pos);
  }
}
function transfer(w:World,b:Boss,i:number):void {
  const n=b.x.carry,q=parcel(b,n),d=door(b,i);
  b.x.sent=n;b.x.mark=i;b.x.carry=-1;b.x.assist=0;
  [b.x.fromX,b.x.fromY,b.x.fromZ]=q.pos;
  const right=n===i;
  set(q,right?"accept":"return");
  set(d,right?"match":"wrong");
  go(b,right?"stamp":"return",right?.63:1.01);
  tell(w,right?"deliver":"wrong",d.pos);
}
function roundDone(b:Boss):boolean {
  return b.x.done===(1<<count(b))-1;
}
function accept(w:World,b:Boss):void {
  const i=b.x.sent;
  b.x.done|=1<<i;
  set(parcel(b,i),"off");
  if(roundDone(b)){
    b.x.rounds=b.stage;
    if(b.stage===3){
      b.x.boxed=0;
      go(b,"unpack",1.12);
      tell(w,"unpack",door(b,i).pos);
    }else{
      b.stage++;
      arrange(b);
      go(b,"delivery");
    }
    return;
  }
  if(b.stage===3&&b.x.done===3){
    const q=parcel(b,HEAVY);
    q.pos=stock(b,HEAVY);
    set(q,"heavy");
    b.x.heavy=1;
    tell(w,"heavy",q.pos);
  }
  if(b.stage>=2){
    b.x.turnFrom=b.x.rack;
    set(rack(b),"turn");
    for(let j=0;j<count(b);j++)if(!done(b,j))set(door(b,j),"turn");
    go(b,"turn",.81);
    tell(w,"turn",POST_RACK);
  }else go(b,"delivery");
}
function animateDelivery(w:World,b:Boss):void {
  const f=clamp(b.t/b.dur,0,1),correct=b.act==="stamp";
  const q=parcel(b,b.x.sent),d=door(b,b.x.mark);
  const from:V3=[b.x.fromX,b.x.fromY,b.x.fromZ];
  const socket=postDock(d,correct?.21:.55);
  socket[1]=.64;
  if(correct)q.pos=mixAt(from,socket,f);
  else {
    const target=stock(b,b.x.sent);
    q.pos=f<.30?mixAt(from,socket,f/.30):mixAt(socket,target,(f-.30)/.70);
    q.pos[1]+=.32*sin(f*Math.PI);
  }
  if(f<1)return;
  if(correct)accept(w,b);
  else{
    set(q,b.x.sent===HEAVY&&b.stage===3?"heavy":"loose");
    set(d,"ready");
    go(b,b.x.boxed?"box":"delivery");
    tell(w,"return",q.pos);
  }
}
function animateRack(b:Boss):void {
  const f=clamp(b.t/b.dur,0,1),ease=f*f*(3-2*f);
  b.x.rack=b.x.turnFrom+RING*ease*(b.stage===2?1:-1);
  doorPlaces(b);
  if(f<1)return;
  set(rack(b),"ready");
  for(let j=0;j<count(b);j++)if(!done(b,j))set(door(b,j),"ready");
  go(b,"delivery");
}
function unpack(w:World,b:Boss):void {
  const d=door(b,HEAVY),f=clamp(b.t/b.dur,0,1);
  b.pos=postDock(d,mix(.22,1.83,f));
  b.pos[1]=-.72*(1-f)+sin(f*Math.PI)*.72;
  b.heading=d.heading;
  if(f<1)return;
  b.pos[1]=0;
  go(b,"dizzy",18+w.tune.dizzyMore);
  say(w,{type:"dizzy",unit:BOSS,pos:at(b.pos)});
  tell(w,"full");
}

function teaching(w:World,b:Boss):void {
  const u=partnerOf(w);
  if(w.state.brief||!u||b.stage!==1)return;
  if(!b.x.demo&&flatDist(u.pos,parcel(b,0).pos)<1.34){
    b.x.demo=1;
    pick(w,b,0,u,true);
  }
  if(b.x.demo!==1)return;
  hold(b,u);
  if(flatDist(u.pos,postDock(door(b,0)))>1.28)return;
  b.x.demo=2;b.x.carry=-1;
  const q=parcel(b,0);
  q.pos=postDock(door(b,0),.37);q.pos[1]=.71;
  set(q,"accept");set(door(b,0),"match");
  tell(w,"deliver",q.pos);
}
function carryHeavy(w:World,input:Input):void {
  const b=boss(w),u=active(w),m=partnerOf(w);
  const ready=!!m&&isFit(m)&&flatDist(m.pos,u.pos)<2.60;
  if(ready&&!b.x.assist)tell(w,"heavy",parcel(b,HEAVY).pos);
  b.x.assist=ready?1:0;
  if(u.act==="squashed"||u.act==="turned"||u.act==="catchAndSlam")return;
  const [x,y]=input.move,len=hyp(x,y),moving=len>=HERO.deadZone;
  const c=cos(input.camera),s=sin(input.camera),k=moving?1/Math.max(1,len):0;
  const dx=(x*c+y*s)*k,dz=(x*s-y*c)*k;
  walk(w,u,dx,dz,HERO.speed*(ready?.88:.64),moving?HERO.accel:HERO.brake);
  if(moving)u.heading=turnTo(u.heading,headingOf(dx,dz),STEP*HERO.turn);
  if(u.act==="grab"&&u.t>=u.dur)setAct(u,"idle");
  if(u.act==="idle"&&moving)u.act="move";
  else if(u.act==="move"&&!moving)u.act="idle";
  const pressed=!!input.grab&&!b.x.wasGrab;
  b.x.wasGrab=input.grab?1:0;
  const i=nearestDoor(b,u.pos[0],u.pos[2]);
  if(pressed&&i>=0)transfer(w,b,i);
}
const {sin,cos}=Math;
const solidDoors=[makeBulk(1.25,.87,.86),makeBulk(1.25,.87,.86),makeBulk(1.25,.87,.86)];
const solidBody=makeBulk(0,.87);
const solid =[solidBody];

export const stamps:BossRules={
  intro:5.85,
  progress:["pick","route","deliver","turn","heavy","box","unpack","full","end"],
  create(_w,stage){
    const b:Boss={id:"stamps",pos:at(STAN),vel:[0,0,0],heading:Math.PI,stage,act:"enter",t:0,dur:1.1,size:1,solid:0,
      x:{rounds:stage-1,demo:0,carry:-1,done:0,rack:0,heavy:0,boxed:0,assist:0}};
    arrange(b);showRoutes(b);
    return b;
  },
  begin(w){
    const b=boss(w);
    b.x.demo=0;
    arrange(b);go(b,"delivery");showRoutes(b);updateGuide(w,b);
  },
  across(w,u){
    const b=boss(w);
    if(w.state.phase==="bossIntro"&&!w.state.brief&&b.stage===1)
      return b.x.demo===0?parcel(b,0).pos:postDock(door(b,0));
    if(w.state.phase!=="boss"||b.x.carry!==HEAVY||b.stage!==3||!live(b))return null;
    const a=active(w),side=(u.pos[0]-a.pos[0])*dirZ(a.heading)-(u.pos[2]-a.pos[2])*dirX(a.heading)<0?-1:1;
    return [a.pos[0]+dirZ(a.heading)*side*1.81+dirX(a.heading)*.37,0,a.pos[2]-dirX(a.heading)*side*1.81+dirZ(a.heading)*.37];
  },
  controls:{
    active(w){const b=boss(w);return w.state.phase==="boss"&&live(b)&&b.stage===3&&b.x.carry===HEAVY;},
    input:carryHeavy,
    buttons(w){
      const b=boss(w),u=active(w),i=nearestDoor(b,u.pos[0],u.pos[2]);
      if(i>=0){w.state.grabs="grab";w.state.grabTarget=-5-i;}
    },
  },
  action:{active:(w)=>w.state.phase==="boss"&&!LIMP.has(boss(w).act),button:"none",marked:()=>null,press(){}},
  step(w){
    const b=boss(w);
    b.t+=STEP;
    for(const q of b.parts!)q.t+=STEP;
    if(w.state.phase==="bossIntro"){teaching(w,b);showRoutes(b);return;}
    if(w.state.phase!=="boss")return;
    if(live(b)){
      b.x.clock+=STEP;
      const u=active(w);
      if(carrying(b)&&b.x.who!==u.id){
        const q=parcel(b,b.x.carry);
        q.pos[1]=.61;
        set(q,b.stage===3&&b.x.carry===HEAVY?"heavy":"loose");
        b.x.carry=-1;b.x.assist=0;
      }
      if(carrying(b))hold(b,u);
      for(let i=0;i<count(b);i++){
        const q=parcel(b,i);
        if(b.stage<2||!READY.has(q.act)||q.act==="heavy")continue;
        const wave=Math.max(0,sin(b.x.clock*2.20+i*1.98));
        q.pos[1]=.61+.31*wave**2.9;
        set(q,wave>.56?"hop":"loose");
      }
    }else if(b.act==="stamp"||b.act==="return")animateDelivery(w,b);
    else if(b.act==="turn")animateRack(b);
    else if(b.act==="unpack")unpack(w,b);
    else if(b.act==="carried")b.size+=(SMALL-b.size)*Math.min(1,STEP*14);
    else if(b.act==="jailed"&&b.t>=b.dur)win(w);
    if(!b.x.boxed&&!LIMP.has(b.act)&&b.act!=="unpack")b.pos=at(STAN);
    if(LIMP.has(b.act)){
      set(guide(b),"off");
    }else{
      updateGuide(w,b);
      showRoutes(b);
    }
  },
  spots:()=>[],
  bulks(w){
    const b=boss(w);
    if(b.act==="dizzy"){
      solidBody.x=b.pos[0];solidBody.z=b.pos[2];return solid;
    }
    if(LIMP.has(b.act)||b.act==="turn"||w.state.phase!=="boss")return [];
    for(let i=0;i<count(b);i++){
      const d=door(b,i),body=solidDoors[i];
      body.x=d.pos[0];body.z=d.pos[2];body.heading=d.heading;
    }
    return solidDoors.slice(0,count(b));
  },
  ball:()=>null,bomb:()=>false,
  grab(x,z,reach,w){
    const b=boss(w);
    if(b.act==="dizzy"&&hyp(x-b.pos[0],z-b.pos[2])<=reach)return BOSS;
    if(w.state.phase!=="boss"||!live(b))return null;
    if(carrying(b)){
      const i=nearestDoor(b,x,z);
      return i<0?null:-5-i;
    }
    const i=nearestParcel(b,[x,0,z],Math.min(PICK,reach));
    return i<0?null:-2-i;
  },
  posOf(w,id){
    const b=boss(w);
    if(id===BOSS)return b.pos;
    const i=-2-id;
    return i<3?parcel(b,i).pos:postDock(door(b,i-3));
  },
  pull(w,id){
    if(id===BOSS)return false;
    const b=boss(w),u=active(w),i=-2-id;
    if(!live(b))return true;
    if(i<3){
      if(!carrying(b)&&READY.has(parcel(b,i).act))pick(w,b,i,u);
    }else if(carrying(b)&&!done(b,i-3))transfer(w,b,i-3);
    return true;
  },
  turn(w,_id,heading){boss(w).heading=heading;},
  carried(w){go(boss(w),"carried");},
  thrown(w){boss(w).size=SMALL;go(boss(w),"flying");},
  plopped(w){boss(w).size=1;go(boss(w),"dizzy",18+w.tune.dizzyMore);},
  jailed(w){
    const b=boss(w),d=w.ground.door;
    b.pos=[d.x-d.nx*2,0,d.z-d.nz*2];
    go(b,"jailed",2.4);
    tell(w,"end");
  },
  hint(w){
    const b=boss(w),g=guide(b);
    if(b.act==="dizzy")return {hint:"grab",at:b.pos};
    return g.act==="off"?null:{hint:"stamps-"+g.act,at:g.pos,first:true};
  },
};
