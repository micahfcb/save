/** An evening driving lesson in a little outpost on the red planet. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { terrain } from "./terrain.ts";
import { outpost } from "./outpost.ts";
import { course } from "./pads.ts";

export const createWorld: WorldModule["createWorld"]=async({tier,spec,rest})=>{
  const root=new Group(), loaded:{dispose():void}[]=[];
  const keep=<T extends {dispose():void}>(item:T)=>{loaded.push(item);return item;};
  const dispose=()=>{for(const item of loaded)item.dispose();root.clear();};
  const low=tier==="low", loading=loadHome(tier);
  loading.catch(()=>{});
  try {
    const land=keep(terrain(low)); await rest(.18);
    const base=keep(outpost(spec,low)); await rest(.42);
    const track=keep(course(low)); await rest(.62);
    const models=await loading,home=keep(createHome(models,spec,.52)),{pos,turn,w,d,h}=spec.jail;
    const prison=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.9);
    root.name="Rover Valley";
    root.add(land.floor,land.sky,base.mesh,track.root,home.root);
    return {
      root,bytes:models.bytes,glow:.21,jailOpens:true,
      light(){
        look.uKey.value.set(-.82,.66,.31).normalize();look.uKeyColor.value.setRGB(1.3,1.01,.79);
        look.uFillUp.value.setRGB(.49,.53,.74);look.uFillDown.value.setRGB(.53,.25,.2);
        look.uFront.value.setRGB(.44,.42,.53);look.uRimColor.value.setRGB(.84,1.02,1.32);
        look.uHazeColor.value.setRGB(.48,.16,.17);look.uHazeKey.value.setRGB(.85,.42,.21);
        look.uHaze.value.set(.015,22,.54);look.uSkyLow.value.set("#ef8e64");look.uSkyHigh.value.set("#4e438e");
        look.uShadeTint.value.setRGB(.84,.87,1.14);look.uLightTint.value.setRGB(1.07,1.02,.92);
        look.uGrade.value.set(1.08,1.04,.23,1);look.uShadeInk.value.set(.12,.04,.13,0);
      },
      frame(dt,state,events,_alpha,time,eye){
        base.frame(dt,eye);track.frame(state,time);
        prison.frame(dt,eye);home.hideJail(prison.gone[0]);home.frame(dt,state,events,time);
      },
      setTier(){},dispose,
    };
  }catch(e){await loading.catch(()=>{});dispose();throw e;}
};
