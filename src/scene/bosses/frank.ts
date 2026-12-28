/** The continuous casing and every face joint follow the exact mustard rail. */
import { Group,Matrix4,Mesh,Vector3 } from "three";
import { STEP,type ScenePart,type V3 } from "../../contract.ts";
import { frankSample } from "../../sim/bosses/frank-rail.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPicnicRules } from "../worlds/grillpark/pads.ts";
import { draw,face,J,JOINT,sausageMaterial,TALL } from "./frank/model.ts";
import { bend,followRail,moodOf,pose,type Pose } from "./frank/poses.ts";

const RAIL=new Set(["slide","return","misfit","bump","fit"]);
const GAME=new Set(["wait","warn","sneeze","squirt","slide","return","misfit","bump","fit"]);
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
bossSize.frank={shade:1.36,high:TALL,wide:2.36};

export function createFrank():ScenePart{
  const root=new Group(),stand=createStand({tall:TALL,thick:2.84,jail:{side:.28,up:.24,size:.74}});
  const now:Pose=JOINT.map(()=>[0,0,0]),inv=new Matrix4(),point=new Vector3();
  let body:Mesh|null=null,rig:ReturnType<typeof sausageMaterial>|null=null;
  let eyes:ReturnType<typeof face>|null=null,props:ReturnType<typeof createPicnicRules>|null=null;
  let oldD=0,oldTime=0,delta=0,oldRoute=-1;
  root.name="Frank Longdog";
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);if(body)return;
      const fine=tier!=="low";
      rig=sausageMaterial();eyes=face(fine);props=createPicnicRules(!fine);
      body=new Mesh(draw(fine),rig.material);body.name="Frank's continuous casing";body.frustumCulled=false;body.matrixAutoUpdate=false;
      root.add(props.root,body);
    },
    frame(dt,state,_events,alpha,time){
      if(!body||!rig||!eyes||!props)return;
      const b=state.boss?.id==="frank"?state.boss:undefined;
      const real=b?.parts?.[0]?.id==="starter-bottle";
      props.frame(state,real?b:undefined,time);
      body.visible=stand.frame(state,"frank",dt,alpha,time);
      if(!body.visible||!b){oldRoute=-1;delta=0;return;}
      body.matrix.copy(stand.matrix);body.matrixWorldNeedsUpdate=true;
      const route=b.x.route??-1,d=b.x.travel??0,atRail=real&&route>=0&&RAIL.has(b.act);
      if(oldRoute!==route||oldTime>state.time){oldTime=state.time;oldD=d;delta=0;}
      if(state.time>oldTime){
        const steps=Math.max(1,Math.round((state.time-oldTime)/STEP));
        delta=(d-oldD)/steps;oldTime=state.time;oldD=d;
      }
      oldRoute=route;
      const x=clamp(b.t/Math.max(.01,b.dur)),mix=stand.first?1:.66;
      const speed=clamp(stand.speed/8),curve=b.x.bend??0;
      const snap=b.act==="bump"?Math.exp(-b.t*4):0,side=b.x.route===0?-1:1;
      if(stand.beat){bend(rig.bones,now,pose(b.act,b.t,x,stand.way,speed,time,{bend:curve,impact:snap,side}),mix);}
      else if(atRail){bend(rig.bones,now,now,0);}
      if(atRail){
        inv.copy(body.matrix).invert();
        const contact=d-(1-alpha)*delta;
        followRail(rig.bones,(offset:number):V3=>{
          const p=frankSample(route,contact+offset);
          return point.set(...p).applyMatrix4(inv).toArray() as V3;
        },curve);
      }
      if(stand.beat||atRail)eyes.frame(rig.bones,rig.bones[J.head],moodOf(b.act,x),stand.tick,[side*.29,-.07],stand.beat?mix:0);
    },
    clear(){body?.geometry.dispose();rig?.material.dispose();props?.dispose();root.clear();body=null;rig=null;eyes=null;props=null;oldRoute=-1;delta=0;},
  };
}

export const view:BossView={
  wide:1.5,slim:{back:3.4,lean:.53},
  stage:{at:[.45,1.49,-.74],headings:[-.10,.15,-.39],keep:[[0,1.36,-7],[0,.24,4.45],[7,.48,2.6]],climb:.23,fit:[18.3,13.4],go:.63,back:.84,until:5.38},
  sheet(b,hero,upright){
    if(!b.parts?.length||!GAME.has(b.act)||b.x.demo)return null;
    const moving=RAIL.has(b.act),left=b.x.route===0,third=b.stage===3;
    if(moving){
      return {turn:left?.24:-.17,back:upright?11.8:10.15,climb:.31,
        at:[b.pos[0]*.44+1.35,2.26+Math.max(-.66,b.pos[2]*.29)],lean:.86,most:14};
    }
    const x=(third?2.69:1.29)+Math.max(-.64,Math.min(.64,hero.x*.09));
    return {turn:-.10,back:upright?12.4:third?11.35:10.05,climb:third?.39:.36,
      at:[x,Math.max(third?4.1:3.4,hero.z-5.5)],lean:.76,most:15};
  },
};
