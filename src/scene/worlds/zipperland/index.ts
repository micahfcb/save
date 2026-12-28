/** Four working zippers on one patchwork of sewn denim. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createDenim } from "./denim.ts";
import { createPads } from "./pads.ts";
import { createSewing } from "./sewing.ts";
import { createSliders } from "./sliders.ts";
import { createSnips } from "./snips.ts";
import { createTapes } from "./tapes.ts";

export const createWorld:WorldModule["createWorld"]=async({tier,spec,rest})=>{
  const root=new Group(),made:{dispose():void}[]=[];
  const keep=<T extends {dispose():void}>(value:T)=>{made.push(value);return value;};
  const dispose=()=>{for(const item of made)item.dispose();root.clear();};
  const low=tier==="low",loading=loadHome(tier);loading.catch(()=>{});
  try{
    const denim=keep(createDenim(low));await rest(.16);
    const sewing=keep(createSewing(spec,low));await rest(.38);
    const tape=keep(createTapes(low)),sliders=keep(createSliders(low));await rest(.63);
    const pockets=keep(createPads(low)),snips=keep(createSnips(low));
    const models=await loading,home=keep(createHome(models,spec,.43)),{pos,turn,w,d,h}=spec.jail;
    const prison=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.81);
    root.name="Zipper Land";
    root.add(denim.sky,denim.floor,sewing.edge,sewing.side,pockets.root,tape.root,sliders.root,snips.mesh,home.root);
    return {
      root,bytes:models.bytes,glow:.19,jailOpens:true,
      light(){
        look.uKey.value.set(-.55,.74,.40).normalize();look.uKeyColor.value.setRGB(1.20,1.06,.96);
        look.uFillUp.value.setRGB(.52,.56,.69);look.uFillDown.value.setRGB(.30,.36,.52);
        look.uFront.value.setRGB(.44,.47,.60);look.uRimColor.value.setRGB(1.07,.93,1.36);
        look.uHazeColor.value.setRGB(.184,.204,.35);look.uHazeKey.value.setRGB(.34,.31,.48);
        look.uHaze.value.set(.009,25,.33);look.uSkyLow.value.set("#9694bf");look.uSkyHigh.value.set("#64699f");
        look.uShadeTint.value.setRGB(.88,.92,1.12);look.uLightTint.value.setRGB(1.08,1.03,.98);
        look.uGrade.value.set(1.11,1.02,.26,1);look.uShadeInk.value.set(.053,.058,.12,0);
      },
      frame(dt,state,events,_alpha,time,eye){
        const b=state.boss?.id==="zippy"?state.boss:null;
        tape.frame(b,time);sliders.frame(state,b,time);pockets.frame(state.idea?.parts,time);
        snips.frame(dt,time,state.time,events);
        prison.frame(dt,eye);home.hideJail(prison.gone[0]);home.frame(dt,state,events,time);
      },
      setTier(){},dispose,
    };
  }catch(e){await loading.catch(()=>{});dispose();throw e;}
};
