/** A chrome-edged toy cabinet with return chutes, lane lamps and a backbox above the jail. */
import { Mesh } from "three";
import type { V3,WorldSpec } from "../../../contract.ts";
import { drawSectors } from "../../home/ring.ts";
import { Forge,spot,type Style } from "../racetrack/forge.ts";
import { cabinetMaterial } from "./playfield.ts";

export const color=(c:string,k=0):Style=>({c,k});
const NAVY="#32265c",PLUM="#582d6f",MAGENTA="#df579d",GOLD="#e0b36c",CHROME="#b0a8ce",AQUA="#79ebec";
const TAU=Math.PI*2;
export const circle=(n:number,f:(a:number)=>V3):V3[]=>Array.from({length:n},(_,i)=>f(TAU*i/n));

function edge(f:Forge,low:boolean){
  f.place();
  f.brick([0,-1.31,-.67],[30.47,1.19,32.54],.30,color(NAVY));
  for(const s of [-1,1]){
    f.brick([s*14.82,.083,-.65],[.391,.316,32.23],.097,color(CHROME,2));
    f.brick([s*14.94,.047,-.67],[.194,.21,31.92],.055,color(PLUM,2));
    f.tube([[s*14.78,.264,-16.07],[s*14.78,.264,14.8]],.035,6,color(s<0?AQUA:MAGENTA,3));
    const bend:V3[]=[[s*12.96,.18,8.58],[s*12.42,.18,5.77],[s*11.99,.18,2.68],[s*12.19,.18,-2.61],[s*11.95,.18,-7.15],[s*10.13,.18,-11.04],[s*9.19,.18,-12.33]];
    f.tube(bend,.097,low?6:9,color(CHROME,2));
    f.tube(bend.map(([x,y,z])=>[x+s*.24,y-.055,z]),.035,6,color(s<0?"#54aec7":"#bf66b5",3));
    for(let i=0;i<(low?14:23);i++){
      const t=i/(low?13:22), z=-13.84+t*25.88;
      const x=s*(14.16-.107*Math.sin(t*Math.PI));
      f.egg([x,.12,z],[.080,.065,.085],color(i%3===0?"#f6b7d5":AQUA,3),7,5);
    }
  }
  for(const z of [-16.35,14.72]){
    f.brick([0,.053,z],[28.94,.284,.405],.091,color(CHROME,2));
    f.tube([[-14.1,.229,z],[14.1,.229,z]],.040,7,color(MAGENTA,3));
  }
}

function chute(f:Forge,side:number,low:boolean){
  const x=side*(side<0?8.85:8.65),z=side<0?1.45:.60;
  f.place(spot(x+side*.52,0,z+.15,-side*.08));
  f.brick([0,.099,.11],[.98,.18,2.24],.087,color("#385783"));
  f.brick([0,.196,.101],[.72,.16,2.0],.047,color("#514877",2));
  f.tube([[-.30,.278,-.96],[-.30,.278,.98]],.048,7,color(CHROME,2));
  f.tube([[.30,.278,-.96],[.30,.278,.98]],.048,7,color(CHROME,2));
  for(let i=0;i<5;i++)f.egg([0,.237,-.71+i*.354],[.218,.026,.059],color(i%2?MAGENTA:AQUA,3),low?7:10,5);
  f.brick([0,.341,.98],[1.07,.47,.35],.103,color(PLUM,2));
  f.brick([0,.405,1.19],[.76,.14,.07],.051,color("#652f6b",2));
  for(const s of [-1,1])f.egg([s*.26,.42,1.235],[.072,.057,.030],color(GOLD,3),8,5);
}

function mini(f:Forge,x:number,z:number,yaw:number,shade:string,low:boolean){
  f.place(spot(x,0,z,yaw));
  f.brick([0,.91,.20],[3.06,1.79,1.69],.20,color(shade));
  f.brick([0,2.67,-.13],[2.71,2.98,1.28],.20,color(shade));
  f.brick([0,3.16,.56],[2.23,1.76,.19],.09,color("#273056",2));
  f.brick([0,3.23,.685],[1.98,1.47,.11],.047,color("#573479",1));
  f.brick([0,4.08,.14],[3.07,.43,1.50],.14,color(NAVY));
  f.brick([0,4.11,.917],[2.62,.181,.158],.061,color(shade,3));
  for(const s of [-1,1]){
    f.brick([s*1.16,3.14,.68],[.11,1.64,.125],.042,color(CHROME,2));
    f.tube([[s*1.16,2.50,.753],[s*1.16,3.91,.753]],.027,5,color(s<0?AQUA:MAGENTA,3));
  }
  for(let i=0;i<5;i++)f.egg([(i-2)*.328,3.37,.769],[.07,.095,.021],color(i%3?AQUA:GOLD,3),low?6:10,5);
}

function barrel(f:Forge,x:number,z:number,low:boolean,i:number){
  f.place(spot(x,0,z,i*.23));
  const n=low?12:19;
  f.lathe([[.06,.01],[1.21,.02],[1.41,.077],[1.39,.277],[1.21,.404],[1.21,1.14],[1.37,1.235],[1.36,1.37],[1.12,1.475],[.12,1.492]],n,(j)=>color(j===1||j===5?CHROME:j%2?"#675e9d":NAVY,j===1||j===5?2:0));
  for(const y of [.288,1.35])f.tube(circle(n,a=>[Math.sin(a)*1.377,y,Math.cos(a)*1.377]),.039,6,color(i%2===0?AQUA:MAGENTA,3),true);
  for(let j=0;j<(low?9:14);j++){
    const a=j*TAU/(low?9:14);
    f.egg([Math.sin(a)*.93,1.493,Math.cos(a)*.93],[.078,.036,.091],color(GOLD,3),7,5);
  }
  f.egg([0,1.515,0],[.158,.087,.158],color("#9685bd",2),10,6);
}

function apron(f:Forge,spec:WorldSpec,low:boolean){
  for(const [i,s] of spec.solids.entries()){
    if(s.look==="cabinet")mini(f,s.pos[0],s.pos[2],-s.turn,i%3===0?"#90517e":i%3===1?"#57669b":"#4e6c92",low);
    if(s.look==="glassrail"){
      f.place(spot(s.pos[0],0,s.pos[2],-s.turn));
      f.brick([0,.18,0],[3.19,.38,1.99],.107,color(NAVY));
      f.brick([0,1.49,0],[3.0,2.76,1.8],.12,color("#425483",2));
      f.brick([0,1.49,.936],[2.7,2.32,.115],.07,color("#536bab",2));
      for(const d of [-1,1]){
        f.tube([[d*1.17,.31,1.044],[d*1.14,2.65,1.044]],.037,7,color(AQUA,3));
      }
      f.brick([0,2.83,0],[3.16,.31,1.95],.095,color(CHROME,2));
    }
    if(s.look==="bumper"&&s.shape.kind==="round"&&s.shape.r>1.0)barrel(f,s.pos[0],s.pos[2],low,i);
  }
}

function crown(f:Forge,low:boolean){
  f.place(spot(0,0,-15.61));
  for(const s of [-1,1]){
    f.brick([s*6.91,3.13,.295],[.57,6.2,.90],.093,color(NAVY));
    f.brick([s*6.91,3.13,.789],[.22,5.67,.102],.038,color(CHROME,2));
    f.tube([[s*6.91,.40,.851],[s*6.91,6.1,.87]],.057,7,color(s<0?AQUA:MAGENTA,3));
  }
  f.brick([0,7.97,.32],[15.95,3.64,1.39],.32,color("#543171",2));
  f.brick([0,7.97,1.02],[15.33,3.21,.212],.14,color(CHROME,2));
  f.brick([0,8.00,1.143],[14.78,2.88,.133],.12,color("#343264"));
  for(const s of [-1,1]){
    f.tube([[-7.36,8.0+s*1.35,1.209],[7.35,8.0+s*1.35,1.209]],.048,7,color(s<0?AQUA:MAGENTA,3));
  }
  for(let i=0;i<17;i++){
    const x=(i-8)*.835;
    f.egg([x,9.53,1.06],[.080,.108,.071],color(i%3===1?AQUA:GOLD,3),low?7:11,5);
  }
}

export function createCabinet(spec:WorldSpec,low:boolean){
  const outer=new Forge(.20,low),main=new Forge(.12,low);
  apron(outer,spec,low);
  edge(main,low);crown(main,low);
  chute(main,-1,low);chute(main,1,low);
  const outside=new Mesh(outer.done(),cabinetMaterial()),table=new Mesh(main.done(),cabinetMaterial(false));
  table.name="chrome cabinet, backbox and two return lanes";outside.name="lit arcade cabinets and bumpers";
  drawSectors(outside);
  return {outside,table,dispose(){for(const mesh of [outside,table]){mesh.geometry.dispose();mesh.material.dispose();}}};
}
