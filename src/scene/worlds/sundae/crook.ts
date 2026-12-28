/** The one culprit who tiptoes in, leans on the mirror and runs away. */
import { Group,Mesh } from "three";
import type { Boss } from "../../../contract.ts";
import { shadeUnder } from "../../kit.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { candySurface,ink } from "./candy.ts";

export function createCrook(low:boolean){
  const root=new Group(),figure=new Group(),f=new Forge(0,low),arm=new Forge(0,low),foot=new Forge(0,low),n=low?10:19,h=low?6:10;
  const SUIT="#68529c",MASK="#423561",FACE="#e7aae2",BOOT="#bd567e",EYE="#fff6db",IRIS="#39244a";
  f.egg([0,.49,0],[.33,.36,.23],ink(SUIT),n,h,.66,.77);
  f.egg([0,.90,.007],[.305,.295,.232],ink(FACE),n,h);
  f.egg([0,.97,.12],[.295,.132,.168],ink(MASK),n,h,.68,.8);
  for(const side of [-1,1]){
    f.egg([side*.107,.989,.248],[.077,.063,.033],ink(EYE),n,6);
    f.egg([side*.104,1.00,.275],[.024,.045,.015],ink(IRIS),8,6);
  }
  f.tube([[-.06,.824,.229],[.0,.808,.243],[.072,.828,.232]],.020,6,ink(IRIS));
  f.place(spot(.028,1.05,-.032,0,1,0,-.16));
  f.lathe([[.02,.04],[.34,.041],[.35,.085],[.30,.128],[.26,.149],[.258,.276],[.215,.302],[.02,.306]],n,j=>ink(j===4?BOOT:MASK));
  arm.egg([0,-.13,0],[.078,.226,.082],ink(SUIT),n,h);
  arm.egg([0,-.31,.017],[.087,.093,.076],ink(FACE),n,h);
  foot.egg([0,-.10,0],[.082,.153,.077],ink(SUIT),low?8:13,6);
  foot.egg([0,-.23,.04],[.097,.088,.141],ink(BOOT),low?8:13,6);
  const body=f.done(),sleeve=arm.done(),shoe=foot.done(),material=candySurface();
  const arms=[-1,1].map(side=>{const m=new Mesh(sleeve,material);m.position.set(side*.30,.65,.015);return m;});
  const legs=[-1,1].map(side=>{const m=new Mesh(shoe,material);m.position.set(side*.138,.32,.007);return m;});
  figure.add(new Mesh(body,material),...arms,...legs);root.add(figure);root.name="mirror-flipping crook";
  return {
    root,
    frame(p:NonNullable<Boss["parts"]>[number]|undefined,time:number){
      root.visible=!!p&&p.act!=="off";if(!p||!root.visible)return;
      const flip=p.act==="flip",rush=p.act==="flee",k=flip?Math.min(1,p.t/.34):0,reach=Math.sin(k*Math.PI);
      const walk=p.t*(rush?18.3:12.1);
      // He reaches from the near side of the pedestal, with the last step under his feet.
      const beside=flip?1:rush?Math.max(0,1-p.t/.33):Math.max(0,Math.min(1,(p.t-1.55)/.65));
      root.position.set(p.pos[0]-1.16*beside,p.pos[1],p.pos[2]+.62*beside);root.rotation.y=Math.PI-p.heading;
      figure.position.y=flip?.062*reach:Math.abs(Math.sin(walk))*(rush?.094:.043);
      figure.rotation.x=flip?.30*reach:rush?.24:.16;
      figure.rotation.z=flip?-.29*reach:Math.sin(walk)*.085;
      for(const [i,s] of [-1,1].entries()){
        arms[i].rotation.set(flip?-1.26-1.25*reach:-.31+s*Math.sin(walk)*.6,0,s*(flip?.26:.17));
        legs[i].rotation.x=flip?-.30*reach:Math.sin(walk)*s*(rush?.81:.45);
      }
      shadeUnder([root.position.x,root.position.y,root.position.z],.47,.73);
    },
    dispose(){for(const g of [body,sleeve,shoe])g.dispose();material.dispose();root.clear();},
  };
}
