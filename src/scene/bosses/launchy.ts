/** A single flight from the assembled rocket to the safe canopy landing. */
import { Color,Group,IcosahedronGeometry,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,Vector3 } from "three";
import type { Boss,GameEvent,ScenePart,V3 } from "../../contract.ts";
import { LAUNCH_BOLT,LAUNCH_CABIN,LAUNCH_CONSOLE,LAUNCH_MODULES,LAUNCH_PAD,LAUNCH_SOCKET } from "../../worlds/rocketyard.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createYardProps } from "../worlds/rocketyard/pads.ts";
import { createFireworks,createFlightTrail,createParachute,createPlume } from "./launchy/effects.ts";
import { draw,face,J,JOINT,NOZZLE,rocketMaterial,TALL } from "./launchy/model.ts";
import { bend,moodOf,pose,type Pose } from "./launchy/poses.ts";

const PI=Math.PI;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const SHOW=new Set(["work","stack","latch","warn","vent","count","zero"]);
const ASCENT=new Set(["ignite","ascent"]);
const CHUTE=new Set(["chute","land"]);
bossSize.launchy={shade:1.09,high:TALL,wide:1.44};

/** Exhaust rolls out along the deck while the main plume is still below the platform. */
function exhaust(fine:boolean){
  const size=fine?35:23,geo=new IcosahedronGeometry(1,fine?1:0),material=new MeshBasicMaterial({color:"white",transparent:true,opacity:.61,depthWrite:false});
  const mesh=new InstancedMesh(geo,material,size),affine=new Matrix4(),scale=new Vector3();
  const shades=["#ffd5a5","#ffba81","#f2b8a3","#c0abbf","#ebd2ba"].map(c=>new Color(c));
  mesh.name="Ignition smoke over the pad";mesh.count=0;mesh.frustumCulled=false;mesh.renderOrder=3;
  for(let i=0;i<size;i++)mesh.setColorAt(i,shades[i%shades.length]);
  return {
    mesh,
    frame(b:Boss|undefined,time:number,vent:V3|undefined,age:number){
      const launch=b?.act==="ignite"||b?.act==="ascent"&&(b.x.flight??0)<.72;
      const pressure=!launch&&vent&&age>=0&&age<.64;
      if(!launch&&!pressure){mesh.count=0;return;}
      const fuel=b?.x.flame??0,root=launch?LAUNCH_PAD:vent!;
      const elapsed=launch?b?.act==="ignite"?b.t:b!.t+.5:age;
      for(let i=0;i<size;i++){
        const k=clamp((elapsed-(i%8)*.032)*1.2),a=i*2.39996+.22*Math.sin(i+time*5);
        const speed=.38+.90*(i%7)/6,r=.39+k*(launch?5.7:2.7)*speed;
        const lift=(.09+k*(.23+.26*(i%4)))+(launch?.24*fuel:0);
        const fade=Math.max(.001,Math.sin(k*PI*.94)*(1-k*.69));
        const s=(.16+(i%6)*.071)*fade*(launch?1.94:1.03);
        affine.makeRotationY(a+time*.2).scale(scale.set(s*1.48,s*.61,s)).setPosition(root[0]+Math.sin(a)*r,lift,root[2]+Math.cos(a)*r);
        mesh.setMatrixAt(i,affine);
      }
      mesh.count=size;mesh.instanceMatrix.needsUpdate=true;
    },
    clear(){geo.dispose();material.dispose();},
  };
}

export function createLaunchy():ScenePart{
  const root=new Group(),stand=createStand({tall:TALL,thick:1.64,jail:{side:-.88,up:.24,size:.73}}),now:Pose=JOINT.map(()=>[0,0,0]);
  const dock=new Vector3(),nozzle=new Vector3(),flare:V3=[0,0,0];
  let body:Mesh|null=null,rig:ReturnType<typeof rocketMaterial>|null=null,looks:ReturnType<typeof face>|null=null;
  let props:ReturnType<typeof createYardProps>|null=null,plume:ReturnType<typeof createPlume>|null=null,chute:ReturnType<typeof createParachute>|null=null;
  let trail:ReturnType<typeof createFlightTrail>|null=null,fire:ReturnType<typeof createFireworks>|null=null,smoke:ReturnType<typeof exhaust>|null=null;
  let vent:V3|undefined,ventT=1,clock=-1,landing=false;
  root.name="Launchy and Rocket Yard flight";
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);if(body)return;
      const fine=tier!=="low";
      rig=rocketMaterial();looks=face(fine);props=createYardProps(!fine);
      plume=createPlume(fine);chute=createParachute(fine);trail=createFlightTrail(fine);fire=createFireworks(fine);smoke=exhaust(fine);
      body=new Mesh(draw(fine),rig.material);body.name="Launchy's enamel flight cabin";body.frustumCulled=false;body.matrixAutoUpdate=false;
      chute.root.matrixAutoUpdate=false;
      root.add(props.root,body,plume.root,chute.root,trail.root,fire.root,smoke.mesh);
    },
    frame(dt,state,events,alpha,time){
      if(!body||!rig||!looks||!props||!plume||!chute||!trail||!fire||!smoke)return;
      const b=state.boss?.id==="launchy"?state.boss:undefined;
      const real=!!b&&b.parts?.[0]?.id==="module-0";
      const effects=real&&state.phase!=="won";
      props.root.visible=!b||real;
      if(clock>state.time){vent=undefined;ventT=1;}
      clock=state.time;ventT+=dt;
      if(b?.act==="land")landing=true;
      else if(b?.act!=="dizzy")landing=false;
      if(effects)for(const e of events){
        if(e.type==="boss"&&e.what==="vent"){vent=e.pos;ventT=0;}
      }
      const wind=b?.x.wind??0,opening=b?.x.chute??0,flame=b?.x.flame??0;
      const firing=effects&&ASCENT.has(b.act);
      stand.tip=effects&&CHUTE.has(b.act)?opening*(Math.sin(time*3.5)*.051-wind*.066):0;
      stand.turn=effects&&CHUTE.has(b.act)?wind*opening*.19:0;
      body.visible=stand.frame(state,"launchy",dt,alpha,time);
      if(body.visible)body.matrix.copy(stand.matrix);
      dock.setFromMatrixPosition(stand.matrix);
      if(props.root.visible)props.frame(dt,state,real?b:undefined,time,dock);
      smoke.frame(effects?b:undefined,time,vent,ventT);
      const canOpen=effects&&CHUTE.has(b.act);
      chute.root.matrix.copy(stand.matrix);chute.root.matrixWorldNeedsUpdate=true;
      chute.frame(canOpen?opening:0,time,wind);
      if(!b||!body.visible){plume.frame(0,time);trail.frame(flare,dt,time,false);fire.frame(flare,-1);return;}
      body.matrixWorldNeedsUpdate=true;
      const k=clamp(b.t/Math.max(.01,b.dur)),soft=stand.first?1:.63;
      rig.heat.value=flame;
      if(stand.beat){
        const tremble=Math.max(flame*.38,b.x.early??0,b.act==="count"?.22:0);
        bend(rig.bones,now,pose(b.act,b.t,k,stand.way,clamp(stand.speed/7),time,{thrust:flame,tremble,wind,chute:opening}),soft);
        const gaze=b.x.hand>=0?clamp(Math.abs(b.parts?.[b.x.hand]?.pos[0]??0)*.14)*Math.sign(b.parts?.[b.x.hand]?.pos[0]??0):.16*Math.sin(time*.83);
        looks.frame(rig.bones,rig.bones[J.head],moodOf(b.act,k),stand.tick,[gaze,ASCENT.has(b.act)?-.18:.06],soft);
      }
      if(firing&&b.parts?.[0]?.act==="attached")nozzle.set(dock.x,dock.y+LAUNCH_MODULES[0].y-LAUNCH_CABIN[1]+.037,dock.z);
      else nozzle.set(...NOZZLE).applyMatrix4(rig.bones[J.nozzle]).applyMatrix4(body.matrix);
      plume.root.position.copy(nozzle);
      plume.frame(firing?flame:0,time);
      nozzle.toArray(flare);
      trail.frame(flare,dt,time,firing&&nozzle.y>.63);
      if(effects&&b.act==="ascent")fire.frame([0,1.86,LAUNCH_PAD[2]],b.t,.78);
      else if(effects&&b.act==="chute")fire.frame([wind*.75,17.9,-2.3],b.t,.66);
      else if(effects&&(b.act==="land"||b.act==="dizzy"&&landing))fire.frame(b.pos,b.act==="land"?b.t:b.t+.83,.94);
      else fire.frame(flare,-1);
    },
    clear(){
      body?.geometry.dispose();rig?.material.dispose();props?.dispose();plume?.clear();chute?.clear();trail?.clear();fire?.clear();smoke?.clear();
      body=null;rig=null;looks=null;props=null;plume=null;chute=null;trail=null;fire=null;smoke=null;root.clear();
    },
  };
}

/** Ease up with the rocket itself, then back down to the waiting team. */
export const view:BossView={
  wide:1.7,slim:{back:2.7,lean:.5},
  stage:{at:[-.58,3.0,-.07],headings:[.09,-.15,.30],keep:[[0,3.84,-1],LAUNCH_MODULES[0].pos,LAUNCH_SOCKET],climb:.16,fit:[15.8,11.1],go:.65,back:.78,until:5.4},
  sheet(b,hero,upright){
    if(!b.parts?.length||b.x.demo)return null;
    if(ASCENT.has(b.act)){
      const t=b.x.flight??0;
      return {turn:-.10,back:upright?14.4:11.9,climb:.075,at:[b.pos[0]*.79+.65,b.pos[2]+.78],lean:.94,most:16,
        high:b.act==="ignite"?4.15:Math.max(4.25,b.pos[1]-.80+t*1.53)};
    }
    if(CHUTE.has(b.act)){
      const open=b.x.chute??0;
      return {turn:-.10,back:upright?13.3:9.8,climb:.068,at:[b.pos[0]*.82+.71,b.pos[2]+.30],lean:.94,most:16,
        high:b.pos[1]+2.14+open*1.61};
    }
    if(!SHOW.has(b.act))return null;
    if(b.x.hand>=0){
      const toward=Math.max(-2.15,Math.min(2.15,hero.x*.36));
      const near=Math.max(1.42,Math.min(3.05,1.9+hero.z*.15));
      return {turn:hero.x<0?.19:-.16,back:upright?10.9:8.10,climb:.30,at:[.99+toward,near],lean:.88,most:14,high:2.92};
    }
    const next=LAUNCH_MODULES[b.x.next];
    const remote=b.stage===2&&b.x.built===2&&!b.x.bolt;
    const console=b.x.built===3&&b.x.bolt===1;
    const at=console?LAUNCH_CONSOLE:b.x.hand>=0?LAUNCH_SOCKET:remote?LAUNCH_BOLT:b.parts[b.x.next]?.pos??next?.pos??LAUNCH_PAD;
    const leadX=console?3.47:clamp(Math.abs(at[0])/5)*Math.sign(at[0])*2.75+.91;
    const leadZ=console?1.66:Math.max(-1.9,Math.min(2.7,at[2]*.28+.88));
    const zoom=console?8.45:remote?8.1:7.65;
    return {turn:console?-.21:at[0]<-1?.19:-.16,back:upright?11.1:zoom,climb:.21,
      at:[leadX,leadZ+clamp((hero.z-6)/9)*.8],lean:.84,most:14,high:console?2.94:3.18};
  },
};
