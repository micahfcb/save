/** Boo-Boo Clinic is an open playroom with afternoon sun and three sewn plaster trays. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createPlasters } from "./plasters.ts";
import { createRoom } from "./room.ts";

export const createWorld: WorldModule["createWorld"] = async ({spec,tier,rest}) => {
  const root=new Group(), things:{dispose():void}[]=[], low=tier==="low", loading=loadHome(tier);
  root.name="booboo clinic";
  loading.catch(()=>{});
  const keep=<T extends {dispose():void}>(x:T):T=>{things.push(x);return x;};
  const dispose=()=>{for(const x of things)x.dispose();root.clear();};
  try {
    const room=keep(createRoom(spec,low));
    await rest(.52);
    const plasters=keep(createPlasters(low));
    await rest(.73);
    const models=await loading, home=keep(createHome(models,spec,.51));
    const { pos, turn, w, d, h }=spec.jail;
    const jail=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.9);
    root.add(room.sky,room.floor,room.room,room.linen,plasters.root,home.root);
    return {
      root,
      bytes:models.bytes,
      glow:.11,
      jailOpens:true,
      opens:true,
      light(){
        look.uKey.value.set(-.54,.72,.48).normalize();
        look.uKeyColor.value.setRGB(1.41,1.15,.87);
        look.uFillUp.value.setRGB(.52,.56,.62);
        look.uFillDown.value.setRGB(.29,.28,.29);
        look.uFront.value.setRGB(.44,.42,.39);
        look.uRimColor.value.setRGB(1.30,.91,.66);
        look.uHazeColor.value.setRGB(.57,.42,.38);
        look.uHazeKey.value.setRGB(.73,.56,.42);
        look.uHaze.value.set(.0075,23,.34);
        look.uSkyLow.value.set("#f9d2a7");
        look.uSkyHigh.value.set("#ffe7cb");
        look.uShadeTint.value.setRGB(.98,.99,1.06);
        look.uLightTint.value.setRGB(1.05,.99,.94);
        look.uGrade.value.set(1.08,1.04,.24,1);
        look.uShadeInk.value.set(.063,.045,.042,0);
      },
      frame(dt,state,events,_alpha,time,eye){
        jail.frame(dt,eye);
        home.hideJail(jail.gone[0]);
        home.frame(dt,state,events,time);
        plasters.frame(state,events,time);
      },
      setTier(){},
      dispose,
    };
  } catch(error){
    await loading.catch(()=>{});
    dispose();
    throw error;
  }
};
