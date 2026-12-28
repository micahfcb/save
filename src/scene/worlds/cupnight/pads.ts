/** Spring foam in the wave drills sends the real ball straight back into the pitch. */
import { Group,Mesh } from "three";
import type { Boss } from "../../../contract.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { CORAL,CREAM,GOLD,NAVY,TEAL,ink,paint } from "./stadium.ts";

export function createPads(low:boolean){
  const root=new Group(),base=new Forge(0,low),plate=new Forge(0,low),material=paint();
  for(const side of [-1,1]){
    base.brick([side*1.19,.086,-.11],[.55,.23,.82],.072,ink(NAVY));
    base.tube([[side*1.19,.188,-.34],[side*1.19,.50,-.093]],.101,low?6:9,ink(TEAL));
    base.egg([side*1.20,.43,-.074],[.134,.128,.144],ink(CREAM),low?7:11,low?5:8);
  }
  plate.brick([0,.39,-.059],[3.23,.77,.241],.116,ink(CORAL));
  plate.brick([0,.409,.074],[3.05,.54,.107],.064,ink(NAVY));
  plate.brick([0,.613,.143],[2.92,.070,.053],.033,ink(CREAM,2));
  for(const x of [-.88,0,.88]){
    plate.place(spot(x,.369,.146));
    plate.press([[-.23,-.099],[-.102,-.176],[.21,-.059],[.21,.051],[-.096,.173],[-.23,.094],[-.03,.009]],.015,ink(GOLD,2));
  }
  const supports=base.done(),slab=plate.done();
  const pads=Array.from({length:3},(_,i)=>{
    const group=new Group(),face=new Mesh(slab,material);group.add(face,new Mesh(supports,material));root.add(group);group.name=`bank board ${i+1}`;return {face,group};
  });
  root.name="spring bank boards";
  return {
    root,
    frame(parts:Boss["parts"]|undefined){
      for(const [i,pad] of pads.entries()){
        const p=parts?.[i];pad.group.visible=p?.id==="bank";
        if(!p||!pad.group.visible)continue;
        pad.group.position.set(p.pos[0],p.pos[1]-.38,p.pos[2]);pad.group.rotation.y=Math.PI-p.heading;
        const k=p.act==="hit"?Math.min(1,p.t/Math.max(.01,p.dur)):0;
        pad.face.position.z=-.194*Math.sin(Math.PI*k)**1.4;
        pad.face.rotation.x=-.26*Math.sin(Math.PI*k);
      }
    },
    dispose(){slab.dispose();supports.dispose();material.dispose();root.clear();},
  };
}
