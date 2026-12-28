/** The ground between giant plants in warm garden light. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createGarden } from "./garden.ts";
import { createGrowing } from "./growing.ts";
import { createMorning } from "./surfaces.ts";

export const createWorld: WorldModule["createWorld"] = async ({spec,tier,rest}) => {
  const root=new Group(), made:{dispose():void}[]=[], loading=loadHome(tier), low=tier==="low";
  root.name="giant garden";
  loading.catch(()=>{});
  const keep=<T extends {dispose():void}>(m:T):T=>{made.push(m);return m;};
  const dispose=()=>{look.uSpot.value[0].set(0,-99,0,0);for(const part of made)part.dispose();root.clear();};
  let shadow=0;
  try {
    const morning=keep(createMorning());
    await rest(.23);
    const garden=keep(createGarden(spec,low));
    await rest(.59);
    const growing=keep(createGrowing(low));
    await rest(.83);
    const models=await loading, home=keep(createHome(models,spec,.47));
    const {pos,turn,w,d,h}=spec.jail;
    const prison=createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>.92);
    root.add(morning.sky,morning.soil,garden.props,garden.blades,growing.root,home.root);
    return {
      root,
      bytes:models.bytes,
      glow:.15,
      jailOpens:true,
      opens:true,
      light(){
        look.uKey.value.set(-.58,.69,.43).normalize();
        look.uKeyColor.value.setRGB(1.27,1.15,.76);
        look.uFillUp.value.setRGB(.49,.60,.63);
        look.uFillDown.value.setRGB(.30,.36,.28);
        look.uFront.value.setRGB(.39,.42,.37);
        look.uRimColor.value.setRGB(1.27,1.13,.51);
        look.uHazeColor.value.setRGB(.51,.49,.32);
        look.uHazeKey.value.setRGB(.80,.66,.34);
        look.uHaze.value.set(.009,24,.40);
        look.uSkyLow.value.set("#f4cc83");
        look.uSkyHigh.value.set("#78c3c8");
        look.uShadeTint.value.setRGB(.93,1.01,1.05);
        look.uLightTint.value.setRGB(1.06,1.02,.89);
        look.uGrade.value.set(1.10,1.05,.27,1);
        look.uShadeInk.value.set(.043,.066,.025,0);
      },
      frame(dt,state,events,_alpha,time,eye){
        const b=state.boss?.id==="weed"?state.boss:null;
        const losesSun=!!b&&["shade","dizzy","carried","flying","jailed"].includes(b.act);
        shadow+=(Number(losesSun)-shadow)*(1-Math.exp(-dt*5.4));
        look.uGrade.value.w=1-shadow*.12;
        look.uKeyColor.value.setRGB(1.27-shadow*.22,1.15-shadow*.15,.76+shadow*.035);
        look.uSpot.value[0].set(b?.pos[0]??0,4.7,b?.pos[2]??0,b?(1-shadow)*.34:0);
        look.uSpotLook.value[0].set(1.43,1.14,.48,4.6);
        prison.frame(dt,eye);
        home.hideJail(prison.gone[0]);
        home.frame(dt,state,events,time);
        growing.frame(dt,state,events,time);
      },
      setTier(){},
      dispose,
    };
  }catch(error){await loading.catch(()=>{});dispose();throw error;}
};
