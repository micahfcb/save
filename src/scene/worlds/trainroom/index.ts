/** A cork railway layout with a station, interchangeable track, and a stitched buffer. */
import { Group } from "three";
import { GAP } from "../../../sim/trackwork.ts";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createScenery } from "./scenery.ts";
import { createStops } from "./stops.ts";
import { createSurfaces } from "./surfaces.ts";
import { createTrack } from "./track.ts";
import { createWork } from "./work.ts";

export const createWorld:WorldModule["createWorld"]=async({tier,spec,rest})=>{
  const root=new Group(), made:{dispose():void}[]=[];
  const keep=<T extends {dispose():void}>(item:T)=>{made.push(item);return item;};
  const free=()=>{
    for(let i=0;i<2;i++)look.uSpot.value[i].set(0,-99,0,0);
    for(const item of made)item.dispose();
  };
  const low=tier==="low",loading=loadHome(tier);
  loading.catch(()=>{});
  root.name="miniature train room";
  try{
    const surfaces=keep(createSurfaces(low));await rest(.19);
    const scenery=keep(createScenery(spec,low));await rest(.48);
    const track=keep(createTrack(low)),stops=keep(createStops(low));await rest(.72);
    const work=keep(createWork(low,track));await rest(.82);
    const models=await loading,home=keep(createHome(models,spec,.45));
    const {pos,turn,w,d,h}=spec.jail;
    const prison=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.9);
    root.add(surfaces.room,surfaces.carpet,surfaces.floor,scenery.banks,scenery.props,track.root,stops.root,work.root,home.root);
    return {
      root,bytes:models.bytes,glow:.16,jailOpens:true,
      light(){
        look.uKey.value.set(-.43,.77,.47).normalize();
        look.uKeyColor.value.setRGB(1.17,.90,.68);
        look.uFillUp.value.setRGB(.496,.55,.63);
        look.uFillDown.value.setRGB(.27,.25,.22);
        look.uFront.value.setRGB(.40,.40,.40);
        look.uRimColor.value.setRGB(1.25,1.03,.75);
        look.uHazeColor.value.setRGB(.33,.438,.426);
        look.uHazeKey.value.setRGB(.65,.65,.52);
        look.uHaze.value.set(.011,27,.39);
        look.uSkyLow.value.set("#d5d8bd");
        look.uSkyHigh.value.set("#87b5ad");
        look.uShadeTint.value.setRGB(.94,.96,1.06);
        look.uLightTint.value.setRGB(1.03,1.01,.96);
        look.uGrade.value.set(1.10,1.02,.29,1);
        look.uShadeInk.value.set(.057,.045,.062,0);
      },
      frame(dt,state,events,_alpha,time,eye){
        const boss=state.boss?.id==="choo"?state.boss:null,data=boss??state.idea,parts=data?.parts,x=data?.x;
        track.frame(parts);
        stops.frame(parts,x,time,eye.x,eye.z);
        work.frame(parts,x,!!boss,time);
        const crate=parts?.[x?.held??-1],gap=parts?.[GAP+(x?.need??-1)];
        look.uSpot.value[0].set(gap?.pos[0]??0,(gap?.pos[1]??0)+.71,gap?.pos[2]??0,gap?.act==="open"?.31:0);
        look.uSpotLook.value[0].set(.64,1.07,1.25,3.05);
        look.uSpot.value[1].set(crate?.pos[0]??0,(crate?.pos[1]??0)+.29,crate?.pos[2]??0,crate?.act==="held"?.23:0);
        look.uSpotLook.value[1].set(1.23,.99,.58,2.38);
        prison.frame(dt,eye);
        home.hideJail(prison.gone[0]);home.frame(dt,state,events,time);
      },
      setTier(){},
      dispose:free,
    };
  }catch(error){
    await loading.catch(()=>{});
    free();
    throw error;
  }
};
