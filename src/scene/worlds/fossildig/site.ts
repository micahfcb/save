/** A boxed excavation set, recognisable by the exposed strata, brushes, screens and warm lamps. */
import { Mesh } from "three";
import type { Solid,V3,WorldSpec } from "../../../contract.ts";
import { drawSectors } from "../../home/ring.ts";
import { Forge,spot,type Style } from "../racetrack/forge.ts";
import { rockMaterial } from "./surfaces.ts";

const TAU=2*Math.PI;
const LOAM="#754c4c", CLAY="#b26450", OCHRE="#c88e61", CHALK="#d2aa7d", DEEP="#55444d";
const TAN="#b37e58", GILT="#c19b68", WOOD="#805448", BRASS="#e7b677", INDIGO="#365b62", SAND="#e9bf86";
export const tint=(c:string,k=0):Style=>({c,k});
const stripe=[LOAM,CLAY,CLAY,"#8b594d",OCHRE,CHALK,OCHRE,"#ac745a",CLAY,TAN,CHALK];

function stratum(f:Forge,x:number,z:number,yaw:number,w:number,h:number,depth:number,seed:number,low:boolean,distant=false){
  f.place(spot(x,0,z,yaw));
  const cols=low?11:20, rings=low?9:12, shade=distant?["#734953","#935d50","#98654f","#b08062"]:stripe;
  const rows:V3[][]=[];
  for(let j=0;j<rings;j++){
    const k=j/(rings-1), width=w*(1-.09*k-.12*k**6), flat=k*depth;
    rows.push(Array.from({length:cols},(_,i):V3=>{
      const u=i/(cols-1), a=(u-.5)*2, y=h*k*(1-.28*a*a);
      const rough=Math.sin(u*26.1+seed)*(1+Math.sin(j*.98+seed)*.29);
      const vertical=y+j*.018+Math.sin(u*10+seed)*.15*k+.06*rough*k;
      const near=depth*.41-flat*.79+Math.sin(u*16.9+seed)*(.10+.19*k)-a*a*.28+Math.cos(j*2+u*4.2)*.075;
      return [a*width*.5+Math.sin(j*1.8+seed)*.055,vertical,near];
    }));
  }
  f.net(rows,(r)=>tint(shade[r%shade.length],1));
  const last=rows.at(-1)!;
  f.net([last,last.map(([a,b,c])=>[a*.92,b+.15,c-depth*.55]),last.map(([a,b,c])=>[a*.65,b*.86,c-depth*1.38])],tint(shade.at(-1)!,1));
  for(const i of [0,cols-1]){
    const lip=rows.map(r=>r[i]);
    f.net(lip.map(([a,b,c])=>[[a,b,c],[a*.88,b*.92,c-depth*.76]]),(r)=>tint(shade[r%shade.length],1),false,i===0);
  }
}

function lantern(f:Forge,x:number,z:number,h:number,yaw:number,low:boolean){
  f.place(spot(x,0,z,yaw));
  f.lathe([[.28,.02],[.36,.052],[.28,.16],[.09,.20],[.075,h-.18]],low?8:13,tint(INDIGO));
  f.tube([[0,h-.38,0],[0,h,.055],[0,h+.26,.35],[0,h+.23,.71]],.071,low?6:8,tint(DEEP));
  f.place(spot(x+Math.sin(yaw)*.75,h+.1,z+Math.cos(yaw)*.75,yaw,1,.28));
  f.lathe([[.025,-.145],[.29,-.13],[.345,-.028],[.28,.14],[.16,.28],[.055,.29]],low?10:16,(r)=>tint(r<2?BRASS:INDIGO,r===0?3:0));
  f.egg([0,-.105,0],[.225,.115,.225],tint("#ffe6a0",3),low?8:13,6);
}

function crate(f:Forge,s:Solid){
  f.place(spot(s.pos[0],0,s.pos[2],-s.turn));
  f.brick([0,1.32,0],[2.89,2.59,1.87],.16,tint(WOOD),tint(TAN));
  for(let i=0;i<4;i++)f.brick([0,.35+.63*i,.96],[2.74,.56,.11],.06,tint(i%2?TAN:"#ae7554"));
  for(const a of [-1,1]){
    f.brick([a*1.19,1.31,1.02],[.21,2.56,.15],.035,tint(GILT));
    for(const h of [.27,2.35])f.egg([a*1.19,h,1.10],[.075,.077,.026],tint(DEEP),7,4);
  }
  f.brick([0,2.69,0],[3.06,.22,2],.08,tint(INDIGO));
  f.brick([0,1.53,1.057],[.96,.62,.085],.06,tint("#d5b680"));
  f.tube([[-.29,1.39,1.115],[-.05,1.71,1.115],[.27,1.47,1.115]],.032,5,tint(LOAM));
  f.tube([[-.22,1.47,1.115],[.26,1.47,1.115]],.031,5,tint(LOAM));
}

function plinth(f:Forge,x:number,z:number,i:number,low:boolean) {
  f.place(spot(x,0,z,.54*i));
  f.lathe([[.21,.01],[1.22,.04],[1.41,.12],[1.37,.32],[1.26,1.13],[1.33,1.32],[1.22,1.42],[.11,1.43]],low?10:18,(j)=>tint(j%3!==1?CHALK:LOAM,1));
  f.egg([-.25,1.41,0],[.44,.14,.49],tint(LOAM),8,5,.66);
  f.egg([.32,1.44,.18],[.31,.14,.38],tint(OCHRE),9,6,.76);
  f.tube([[-.58,1.49,.32],[-.07,1.53,.40],[.63,1.56,.30]],.057,low?5:7,tint(INDIGO));
  f.brick([.60,1.55,.30],[.37,.17,.20],.055,tint(BRASS));
}

function brush(f:Forge,x:number,z:number,yaw:number,size:number){
  f.place(spot(x,0,z,yaw,size));
  f.tube([[-.89,.079,0],[-.78,.098,0],[.23,.14,0],[.59,.13,0]],.084,8,tint(WOOD));
  f.brick([.53,.134,0],[.34,.15,.41],.07,tint(INDIGO));
  f.brick([.78,.116,0],[.36,.16,.45],.058,tint(BRASS));
  for(let i=0;i<6;i++)f.tube([[.73,.14,(i-2.5)*.076],[1.07,.08,(i-2.5)*.079]],.029,5,tint(i%2?SAND:CHALK));
}

function flaggedRope(f:Forge,x:number,z:number,stretch:number,yaw:number,side:number) {
  f.place(spot(x,0,z,yaw));
  for(const s of [-1,1]){
    f.brick([s*stretch/2,.34,0],[.101,.72,.107],.032,tint(WOOD));
    f.egg([s*stretch/2,.722,0],[.077,.057,.078],tint(BRASS),7,5);
  }
  const rope:V3[]=Array.from({length:7},(_,i)=>[(i/6-.5)*stretch,.61-.22*Math.sin(Math.PI*i/6),0]);
  f.tube(rope,.028,6,tint(CHALK));
  for(let i=1;i<6;i+=2){
    const [u,y]=rope[i];
    f.quad([u-.16,y,.014],[u+.16,y,.017],[u+.07,y-.23,-.014],[u-.06,y-.23,-.017],tint(side===1?INDIGO:CLAY));
  }
}

export function createSite(spec:WorldSpec,low:boolean){
  const rock=new Forge(.56,low),details=new Forge(.28,low);
  for(const [i,s] of spec.solids.entries()){
    if(s.look==="strata"&&s.shape.kind==="box"){
      stratum(rock,s.pos[0],s.pos[2],-s.turn,s.shape.w*1.12,s.h,s.shape.d*2.1,i,low);
      const side=s.pos[0]>0?-1:1;
      lantern(details,s.pos[0]+side*2.18,s.pos[2]+.59,s.h-.53,-s.turn+.29*side,low);
    }
    if(s.look==="crate")crate(details,s);
    if(s.look==="plinth")plinth(details,s.pos[0],s.pos[2],i,low);
  }
  for(let i=0;i<(low?13:18);i++){
    const a=(i+.19)*TAU/(low?13:18), r=25.2+(i%4)*3.6;
    stratum(rock,Math.sin(a)*r,Math.cos(a)*r,a+Math.PI,13.+(i%3)*4.9,4.8+(i%5)*1.35,4.9+i%3,19-i,low,true);
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)flaggedRope(details,s*(8.3+i*2.2),-7.85+i*5.5,3.1,-.26+s*(.48+i*.38),s);
    brush(details,s*7.5,7.5,.71*s,1.08);
    brush(details,s*11.2,-6.5,-1.24*s,.86);
    lantern(details,s*5.8,-12.0,4.48,-s*.72,low);
  }
  for(let i=0;i<(low?36:64);i++){
    const a=i*2.39996, r=8.6+(i%17)*.73, s=.16+(i%7)*.056;
    details.place(spot(Math.sin(a)*r,0,Math.cos(a)*r,a)).egg([0,.06,0],[s*1.35,s*.51,s],tint([OCHRE,CHALK,CLAY,LOAM][i%4],1),7,5,.59);
  }
  const material=rockMaterial(), banks=new Mesh(rock.done(),material),props=new Mesh(details.done(),material);
  banks.name="exposed ochre and terracotta strata";props.name="dig crates, brushes and museum lamps";
  drawSectors(banks);drawSectors(props);
  return {banks,props,dispose(){banks.geometry.dispose();props.geometry.dispose();material.dispose();}};
}
