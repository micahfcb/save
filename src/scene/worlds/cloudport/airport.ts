/** Floating apron, pillowy cloudbanks, and small windows lit for evening arrivals. */
import { Mesh } from "three";
import type { Solid,V3,WorldSpec } from "../../../contract.ts";
import { drawSectors } from "../../home/ring.ts";
import { Forge,spot,type Style } from "../racetrack/forge.ts";
import { cloudMaterial } from "./sunset.ts";

const TAU=Math.PI*2, CREAM="#f6d3a5", CORAL="#bb7c8a", DEEP="#535476", BLUE="#6c9ebc", GOLD="#eaba7b";
export const ink=(c:string,k=0):Style=>({c,k});
export const ring=(n:number,at:(a:number)=>V3):V3[]=>Array.from({length:n},(_,i)=>at(i*TAU/n));
const CLOUDS=["#edbbcc","#dbafcf","#edc2c3","#c7a4d0","#e9c4d8","#f2c7bc"];

function puff(f:Forge,x:number,y:number,z:number,scale:number,angle:number,index:number,low:boolean) {
  f.place(spot(x,y,z,angle,scale));
  const color=CLOUDS[index%CLOUDS.length], n=low?9:16, m=low?6:10;
  f.egg([0,.38,0],[3.1,1.17,1.44],ink(color),n,m,.74,.79);
  const lobe=[[-1.8,.90,-.21],[-.67,1.54,.08],[.62,1.79,-.07],[1.75,1.16,.12],[.30,.77,.96]] as const;
  for (let j=0;j<(low?4:lobe.length);j++){
    const [a,b,c]=lobe[j], r=.84+(index+j)%3*.21;
    f.egg([a,b,c],[r*1.49,r,r*1.08],ink(CLOUDS[(index+(j%2))%CLOUDS.length]),n,m,.88,.86);
  }
}

function luggage(f:Forge,x:number,z:number,yaw:number,i:number,low:boolean){
  const tint=["#bb7488","#8baaab","#b49bb9","#daaa68"]; const base=spot(x,0,z,yaw);
  for(let j=0;j<3;j++){
    const h=.28+j*.50, a=(j-1)*.19, size=1-j*.13, shade=tint[(i+j)%tint.length];
    f.place(base.clone().multiply(spot(0,h,0,a,size)));
    f.brick([0,0,0],[2.02,.54,1.21],.145,ink(shade));
    f.tube([[-.90,-.013,.55],[-.67,-.028,.632],[.67,-.028,.632],[.90,-.013,.55]],.044,6,ink(CREAM));
    f.tube([[-.24,.06,.595],[-.22,.18,.685],[.22,.18,.685],[.24,.06,.595]],.052,low?5:8,ink(DEEP));
    for(const s of [-1,1])f.brick([s*.69,.033,.62],[.16,.13,.038],.022,ink(GOLD,3));
  }
}

function terminal(f:Forge,s:Solid,i:number,low:boolean) {
  const [x,,z]=s.pos, frame=spot(x,0,z,-s.turn), base=i%2?"#92adb9":"#aba4be";
  f.place(frame).brick([0,1.50,0],[3.05,2.66,2.04],.19,ink(base));
  f.brick([0,2.92,.10],[3.38,.39,2.55],.12,ink(CREAM));
  f.brick([0,1.89,1.04],[2.59,1.14,.09],.09,ink(DEEP));
  for(const s of [-1,1]) f.brick([s*.615,1.99,1.098],[1.13,.86,.042],.070,ink(i%2?"#ffd49c":"#f6ae99",3));
  f.brick([0,1.26,1.10],[2.71,.21,.31],.055,ink(base));
  for(let j=0;j<6;j++)f.brick([(j-2.5)*.48,2.71,1.245],[.43,.19,.24],.069,ink(j%2?CORAL:CREAM));
  const n=low?8:13;
  f.egg([0,3.19,-.37],[.24,.20,.26],ink("#ffe1ad",3),n,6);
  f.tube([[.79,3.04,-.71],[.79,3.87,-.71],[.87,4.08,-.67]],.045,6,ink(DEEP));
}

function tower(f:Forge,x:number,z:number,low:boolean){
  f.place(spot(x,0,z,.10));
  f.brick([0,2.62,0],[1.41,5.24,1.53],.22,ink("#b0a4ba"));
  f.brick([0,.23,0],[2.35,.46,2.3],.12,ink("#867d99"));
  f.brick([0,5.78,0],[4.28,1.98,3.47],.22,ink(BLUE));
  f.brick([0,5.97,1.75],[4.11,1.29,.11],.104,ink(DEEP));
  for(let i=0;i<4;i++)f.brick([(i-1.5)*1.0,6.01,1.814],[.87,1.02,.058],.046,ink(i%2?"#ffc993":"#ffd1ad",3));
  f.brick([0,6.87,0],[4.56,.39,3.85],.12,ink(CREAM));
  f.brick([0,4.72,0],[4.29,.30,3.62],.075,ink(CORAL));
  for(const x0 of [-1.46,1.46])f.tube([[x0,6.95,.29],[x0,7.69,.29],[x0+.14,7.99,.29]],.052,6,ink(DEEP));
  f.egg([0,7.19,0],[.37,.29,.38],ink("#ffca94",3),low?10:16,7);
}

function deckRim(f:Forge,low:boolean){
  const n=low?66:102;
  f.place().lathe([[18,-2.68],[21.45,-2.55],[22.63,-1.80],[22.87,-1.17],[22.88,-.42],[22.70,-.08],[22.58,-.021]],n,(j)=>ink(["#454764","#555477","#6a6381","#9d7e88","#bda185","#e4b78c"][j]));
  f.tube(ring(n,a=>[Math.sin(a)*22.82,-.57,Math.cos(a)*22.82]),.071,6,ink(GOLD),true);
  const count=28;
  for(let i=0;i<count;i++){
    const a=i*TAU/count,x=Math.sin(a)*22.27,z=Math.cos(a)*22.27;
    f.place(spot(x,.10,z,a));
    f.brick([0,.035,0],[.63,.12,.36],.054,ink(DEEP));
    f.egg([0,.14,0],[.166,.09,.104],ink(i%3?"#f2cf98":"#a7dbe5",3),7,5);
  }
}

export function createAirport(spec:WorldSpec,low:boolean){
  const stage=new Forge(.63,low), skies=new Forge(0,low);
  deckRim(stage,low);
  spec.solids.forEach((s,i)=>{
    if(s.look==="cloudbank"){
      const [x,,z]=s.pos;
      puff(skies,x,.81,z,.98,-s.turn,i+2,low);
    }
    if(s.look==="terminal")terminal(stage,s,i,low);
    if(s.look==="stack")luggage(stage,s.pos[0],s.pos[2],i*.79,i,low);
  });
  tower(stage,11.0,-22.39,low);
  stage.place(spot(-10.08,0,-23.5,-.09)).brick([0,1.50,0],[5.6,2.98,2.42],.28,ink("#ad99ae"));
  stage.brick([0,3.09,0],[5.9,.38,2.7],.12,ink(CREAM));
  for(let i=0;i<4;i++)stage.brick([(i-1.5)*1.16,1.77,1.231],[.84,1.22,.095],.07,ink(i%2?"#f3ae90":"#f7c993",3));
  // Several layers. Outer banks sit below the horizon, so a low angle still shows the sun.
  for(let i=0;i<(low?15:23);i++){
    const a=(i+.34)*TAU/(low?15:23), r=28.0+(i%4)*3.25;
    puff(skies,Math.sin(a)*r,-3.05+(i%3)*.35,Math.cos(a)*r,1.9+(i%3)*.18,a,i,low);
  }
  for(let i=0;i<(low?11:19);i++){
    const a=(i+.15)*TAU/(low?11:19), r=42+(i%4)*6.3;
    puff(skies,Math.sin(a)*r,-3.8+(i%4)*.66,Math.cos(a)*r,2.25+(i%4)*.26,a+.3,i+2,low);
  }
  const props=new Mesh(stage.done(),cloudMaterial()), clouds=new Mesh(skies.done(),cloudMaterial(true));
  props.name="airport terminals and luggage";clouds.name="pillows of sunset cloud";
  drawSectors(props);drawSectors(clouds);
  return {props,clouds,dispose(){props.geometry.dispose();props.material.dispose();clouds.geometry.dispose();clouds.material.dispose();}};
}
