/** Planked floor, racks and benches surrounding the two seesaws. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createFloor } from "./floor.ts";
import { createCourse } from "./pads.ts";
import { createShop } from "./shop.ts";

export const createWorld:WorldModule["createWorld"]=async({tier,spec,rest})=>{
  const root=new Group(),parts:{dispose():void}[]=[];
  const keep=<T extends {dispose():void}>(p:T)=>{parts.push(p);return p;};
  const dispose=()=>{for(const p of parts)p.dispose();root.clear();};
  const low=tier==="low",loading=loadHome(tier);loading.catch(()=>{});
  try{
    const room=keep(createFloor(low));await rest(.21);
    const scenery=keep(createShop(spec,low));await rest(.47);
    const course=keep(createCourse(low));await rest(.63);
    const models=await loading,home=keep(createHome(models,spec,.46)),{pos,turn,w,d,h}=spec.jail;
    const prison=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.9);
    root.name="Wood Shop";
    root.add(room.floor,room.sky,scenery.mesh,course.root,home.root);
    return {
      root,bytes:models.bytes,glow:.14,jailOpens:true,
      light(){
        look.uKey.value.set(-.65,.62,.29).normalize();look.uKeyColor.value.setRGB(1.34,1.06,.74);
        look.uFillUp.value.setRGB(.54,.62,.61);look.uFillDown.value.setRGB(.41,.24,.19);
        look.uFront.value.setRGB(.47,.42,.37);look.uRimColor.value.setRGB(1.22,.96,.62);
        look.uHazeColor.value.setRGB(.39,.32,.23);look.uHazeKey.value.setRGB(.86,.54,.27);
        look.uHaze.value.set(.010,23,.43);look.uSkyLow.value.set("#f5d498");look.uSkyHigh.value.set("#627c77");
        look.uShadeTint.value.setRGB(.92,.80,.79);look.uLightTint.value.setRGB(1.08,1.00,.91);
        look.uGrade.value.set(1.06,1.02,.23,1);look.uShadeInk.value.set(.13,.07,.075,0);
      },
      frame(dt,state,events,_alpha,time,eye){
        prison.frame(dt,eye);home.hideJail(prison.gone[0]);home.frame(dt,state,events,time);course.frame(state,time);
      },
      setTier(){},dispose,
    };
  }catch(e){await loading.catch(()=>{});dispose();throw e;}
};
