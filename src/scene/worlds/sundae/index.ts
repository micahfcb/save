/** Sundae Hill at the cold pink end of the day. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createCandy } from "./candy.ts";
import { createCrook } from "./crook.ts";
import { createFrost } from "./frost.ts";
import { createMirrors } from "./mirrors.ts";
import { createPads } from "./pads.ts";
import { createSunlight } from "./sunlight.ts";

export const createWorld:WorldModule["createWorld"]=async({tier,spec,rest})=>{
  const root=new Group(),made:{dispose():void}[]=[];
  const keep=<T extends {dispose():void}>(value:T)=>{made.push(value);return value;};
  const dispose=()=>{for(const item of made)item.dispose();root.clear();};
  const low=tier==="low",loading=loadHome(tier);loading.catch(()=>{});
  try{
    const ice=keep(createFrost(low));await rest(.17);
    const candy=keep(createCandy(spec,low));await rest(.41);
    const mirrors=keep(createMirrors(low)),light=keep(createSunlight(low));await rest(.62);
    const crook=keep(createCrook(low)),pads=keep(createPads());await rest(.74);
    const models=await loading,home=keep(createHome(models,spec,.43)),{pos,turn,w,d,h}=spec.jail;
    const prison=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.86);
    root.name="Sundae Hill";
    root.add(ice.sky,ice.floor,candy.banks,candy.props,pads.root,mirrors.root,light.root,crook.root,home.root);
    return {
      root,bytes:models.bytes,glow:.26,jailOpens:true,
      light(){
        look.uKey.value.set(-.67,.69,.28).normalize();look.uKeyColor.value.setRGB(1.21,1.00,.96);
        look.uFillUp.value.setRGB(.49,.56,.70);look.uFillDown.value.setRGB(.34,.36,.48);
        look.uFront.value.setRGB(.42,.43,.54);look.uRimColor.value.setRGB(1.10,.83,1.23);
        look.uHazeColor.value.setRGB(.69,.52,.67);look.uHazeKey.value.setRGB(.87,.65,.66);
        look.uHaze.value.set(.0085,26,.31);look.uSkyLow.value.set("#d5a4c2");look.uSkyHigh.value.set("#8f93d6");
        look.uShadeTint.value.setRGB(.91,.94,1.09);look.uLightTint.value.setRGB(1.05,.98,1.01);
        look.uGrade.value.set(1.11,1.02,.29,1);look.uShadeInk.value.set(.089,.068,.15,0);
      },
      frame(dt,state,events,_alpha,time,eye){
        const b=state.boss?.id==="scoop"?state.boss:null;
        mirrors.frame(dt,b,time);light.frame(dt,time,state.time,b,events);crook.frame(b?.parts?.[9],time);
        pads.frame(state.idea?.parts,time);
        prison.frame(dt,eye);home.hideJail(prison.gone[0]);home.frame(dt,state,events,time);
      },
      setTier(){},dispose,
    };
  }catch(e){await loading.catch(()=>{});dispose();throw e;}
};
