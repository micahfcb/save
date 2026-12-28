/** A midnight toy cabinet with a table that follows every flipper, bank and pocket. */
import { Color,Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createBalls } from "./balls.ts";
import { createCabinet } from "./cabinet.ts";
import { createEffects } from "./effects.ts";
import { createMarquee } from "./marquee.ts";
import { createMechanisms,SYMBOL_COLORS } from "./mechanisms.ts";
import { createPlayfield } from "./playfield.ts";

const COLORS=SYMBOL_COLORS.map(c=>new Color(c));

export const createWorld:WorldModule["createWorld"]=async({tier,spec,rest})=>{
  const root=new Group(),made:{dispose():void}[]=[];
  const keep=<T extends {dispose():void}>(value:T)=>{made.push(value);return value;};
  const dispose=()=>{for(const item of made)item.dispose();root.clear();};
  const low=tier==="low",loading=loadHome(tier);loading.catch(()=>{});
  try{
    const floor=keep(createPlayfield(low));await rest(.21);
    const cabinet=keep(createCabinet(spec,low));await rest(.49);
    const mechanisms=keep(createMechanisms(low)),marquee=keep(createMarquee());
    const effects=keep(createEffects(low)),balls=keep(createBalls(low));await rest(.72);
    const models=await loading,home=keep(createHome(models,spec,.38)),{pos,turn,w,d,h}=spec.jail;
    const prison=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.75);
    root.name="pinball palace";
    root.add(floor.sky,floor.carpet,floor.field,cabinet.outside,cabinet.table,mechanisms.root,marquee.mesh,effects.root,balls.root,home.root);
    return {
      root,bytes:models.bytes,glow:.24,jailOpens:true,
      light(){
        look.uKey.value.set(-.55,.67,.50).normalize();look.uKeyColor.value.setRGB(1.12,.96,1.24);
        look.uFillUp.value.setRGB(.53,.50,.71);look.uFillDown.value.setRGB(.27,.25,.41);
        look.uFront.value.setRGB(.48,.45,.61);look.uRimColor.value.setRGB(1.41,.83,1.48);
        look.uHazeColor.value.setRGB(.065,.043,.105);look.uHazeKey.value.setRGB(.23,.10,.24);
        look.uHaze.value.set(.009,24,.34);look.uSkyLow.value.set("#252240");look.uSkyHigh.value.set("#17132d");
        look.uShadeTint.value.setRGB(.95,.92,1.11);look.uLightTint.value.setRGB(1.04,.97,1.07);
        look.uGrade.value.set(1.16,1.03,.32,1);look.uShadeInk.value.set(.07,.047,.15,0);
      },
      frame(dt,state,events,_alpha,time,eye){
        const b=state.boss?.id==="tilt"?state.boss:null,table=b??state.idea,x=table?.x;
        const flash=b?.act==="jackpot",total=x?.total??x?.earned??0;
        mechanisms.frame(table?.parts,x,time,eye,events);
        effects.frame(dt,time,state.time,table?.parts,x,b?.act??"",events,b?.pos,b?.t);
        balls.frame(table?.parts,!!b,time);
        marquee.frame(x?.lit??-1,total,flash||total>=5,time);
        floor.field.material.uniforms.uJackpot.value=flash?.55+.45*Math.sin(time*13):0;
        for(const [i,signal] of floor.signals.entries()){
          const {r,g,b:blue}=COLORS[i];
          signal.set(r,g,blue,mechanisms.power[i]);
        }
        prison.frame(dt,eye);home.hideJail(prison.gone[0]);home.frame(dt,state,events,time);
      },
      setTier(){},dispose,
    };
  }catch(e){await loading.catch(()=>{});dispose();throw e;}
};
