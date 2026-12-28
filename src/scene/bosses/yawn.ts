/** Big Yawn sinks into the pillow while either blanket corner can move independently. */
import { Color,DoubleSide,Group,IcosahedronGeometry,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,Shape,ShapeGeometry,Vector3 } from "three";
import type { Boss,GameEvent,ScenePart,V3 } from "../../contract.ts";
import { YAWN_CORNERS,YAWN_LAMP } from "../../worlds/pajamaparty.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createBedroomProps,MATTRESS } from "../worlds/pajamaparty/pads.ts";
import { clothMaterial,draw,face,J,JOINT,TALL } from "./yawn/model.ts";
import { bend,moodOf,pose,type Pose } from "./yawn/poses.ts";

const BED=new Set(["enter","bed","tug","ruffle","relax","warn","puff","snore","dizzy"]);
const TASK=new Set(["bed","tug","ruffle","relax","warn","puff","snore"]);
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
bossSize.yawn={shade:1.18,high:TALL,wide:1.61};

function blanketAir(low:boolean){
  const count=low?17:32,geo=new IcosahedronGeometry(1,low?0:1),skin=new MeshBasicMaterial({color:"white",opacity:.68,transparent:true,depthWrite:false});
  const mesh=new InstancedMesh(geo,skin,count),m=new Matrix4(),scale=new Vector3(),root=new Group();
  const mark=new Shape().moveTo(-.32,.28).lineTo(.32,.28).lineTo(.32,.12).lineTo(-.09,-.17)
    .lineTo(.32,-.17).lineTo(.32,-.29).lineTo(-.34,-.29).lineTo(-.34,-.14).lineTo(.055,.151).lineTo(-.32,.151).closePath();
  const letters=new InstancedMesh(new ShapeGeometry(mark),new MeshBasicMaterial({color:"#d6e4fc",transparent:true,opacity:.92,side:DoubleSide,depthWrite:false}),3);
  letters.frustumCulled=false;letters.count=0;letters.renderOrder=3;letters.name="drifting snore marks";
  root.add(mesh,letters);
  const colors=["#fbdfb9","#a6d9fa","#efbcff","#d6e2f9"].map(c=>new Color(c));
  let out=0,warning:V3|undefined,age=2;
  mesh.frustumCulled=false;mesh.count=0;mesh.renderOrder=2;mesh.name="snoring and pillow puff";
  const dot=(x:number,y:number,z:number,size:number,k:number)=>{
    if(out>=count||size<.008)return;
    m.makeRotationZ(k*.1).scale(scale.set(size*1.22,size*.73,size)).setPosition(x,y,z);
    mesh.setMatrixAt(out,m);mesh.setColorAt(out,colors[k%colors.length]);out++;
  };
  return {
    root,
    frame(b:Boss|undefined,dt:number,time:number,origin:Vector3,events:GameEvent[],target:V3|undefined,stage:boolean){
      out=0;age+=dt;letters.count=0;
      if(target)warning=target;
      for(const e of events)if(e.type==="boss"&&e.what==="puff"){warning=e.pos;age=0;}
      if(b&&stage){
        const sleep=b.act==="snore"||b.act==="dizzy"||b.act==="relax";
        if(sleep){
          if(b.x.dark){
            letters.count=3;
            for(let i=0;i<3;i++){
              const s=(time*.63+i*.32)%1,size=Math.sin(Math.PI*s)*(.58+.23*s);
              m.makeRotationZ(-.20+s*.51).scale(scale.set(size,size,size))
                .setPosition(origin.x-.69-s*1.41,origin.y+.14+s*.81,origin.z+.77+s*.25);
              letters.setMatrixAt(i,m);
            }
            letters.instanceMatrix.needsUpdate=true;
          }
          for(let i=0;i<7;i++){
            const s=(time*.74+i*.151)%1,light=b.x.dark?.21:.18;
            dot(origin.x-.22-s*.94+.17*Math.sin(i+s*6),origin.y+s*1.81,origin.z+s*.13,Math.sin(s*Math.PI)*(light+.16*s),i+1);
          }
        }
        if(b.act==="warn"){
          const draw=clamp(b.t/Math.max(.01,b.dur));
          for(let i=0;i<5;i++){
            const a=time*4.4+i*2.39996,s=.07+.07*draw;
            dot(origin.x+Math.cos(a)*.37*draw,origin.y+.23+i*.076,origin.z+Math.sin(a)*.22,s,i);
          }
        }
        if((b.act==="puff"||age<.56)&&warning){
          const k=b.act==="puff"&&age>.7?b.t:age;
          for(let i=0;i<count;i++){
            const s=clamp(k*2.72-(i%6)*.078),a=i*2.39996,w=Math.sin(s*Math.PI*.86);
            dot(origin.x+(warning[0]-origin.x)*s+Math.sin(a)*w*.62,origin.y+(.7-origin.y)*s+Math.cos(a)*w*.49,
              origin.z+(warning[2]-origin.z)*s+Math.cos(a)*w*.36,Math.sin(s*Math.PI)*(.17+.068*(i%5)),i);
          }
        }
      }
      mesh.count=out;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    },
    dispose(){geo.dispose();skin.dispose();letters.geometry.dispose();letters.material.dispose();root.clear();},
  };
}

export function createYawn():ScenePart{
  const root=new Group(),stand=createStand({tall:TALL,thick:2.04,jail:{side:-.52,up:.26,size:.74}}),now:Pose=JOINT.map(()=>[0,0,0]);
  const mouth=new Vector3();
  let body:Mesh|null=null,rig:ReturnType<typeof clothMaterial>|null=null,looks:ReturnType<typeof face>|null=null;
  let props:ReturnType<typeof createBedroomProps>|null=null,air:ReturnType<typeof blanketAir>|null=null;
  root.name="Big Yawn";
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);if(body)return;
      const fine=tier!=="low";
      rig=clothMaterial();looks=face(fine);props=createBedroomProps(!fine);air=blanketAir(!fine);
      body=new Mesh(draw(fine),rig.material);body.name="Big Yawn with sleeping cap";body.frustumCulled=false;body.matrixAutoUpdate=false;
      root.add(props.root,body,air.root);
    },
    frame(dt,state,events,alpha,time){
      if(!body||!rig||!looks||!props||!air)return;
      const b=state.boss?.id==="yawn"?state.boss:undefined;
      const propsHere=!b||b.parts?.[0]?.id==="corner-left";
      const onBed=!!b&&propsHere&&BED.has(b.act)&&Math.abs(b.pos[2]+6)<.7;
      const recline=onBed?clamp(b.x.recline??1):0;
      props.root.visible=propsHere;
      if(propsHere)props.frame(dt,state,b,time);
      const waking=b?.act==="puff"?Math.sin(Math.PI*clamp(b.t/Math.max(.01,b.dur)))*.26:b?.act==="warn"?.08:0;
      stand.lift=onBed?MATTRESS+.14*recline+.055*waking:0;
      stand.lean=-1.39*recline+waking*recline;
      stand.tip=onBed?(b.x.ruffle??0)*.032*Math.sin(time*16):0;
      body.visible=stand.frame(state,"yawn",dt,alpha,time);
      if(!b||!body.visible){air.frame(undefined,dt,time,mouth,events,undefined,false);return;}
      body.matrix.copy(stand.matrix);body.matrix.elements[14]+=recline*1.42;
      body.matrixWorldNeedsUpdate=true;
      const sleeping=onBed&&b.act==="dizzy"&&b.x.dark,act=sleeping?"snore":b.act;
      if(stand.beat){
        const k=clamp(b.t/Math.max(.01,b.dur)),soft=stand.first?1:.62;
        const side=b.x.grip===0?-1:b.x.grip===1?1:0;
        const calm=onBed&&((b.x.noise??0)<=.04);
        bend(rig.bones,now,pose(act,b.t,k,stand.way,clamp(stand.speed/5),time,{
          recline:propsHere?recline:b.x.recline,blanket:b.x.blanket,ruffle:b.x.ruffle,side,
          breathe:calm?Math.sin(time*2.05)*.65:undefined,
        }),soft);
        looks.frame(rig.bones,rig.bones[J.head],moodOf(act,k),stand.tick,[side*.30,calm?-.07:.15],soft);
      }
      mouth.set(0,2.38,.78).applyMatrix4(rig.bones[J.head]).applyMatrix4(body.matrix);
      const target=state.warnings.find(w=>w.id===b.x.m0)?.pos;
      air.frame(b,dt,time,mouth,events,target,onBed);
    },
    clear(){body?.geometry.dispose();rig?.material.dispose();props?.dispose();air?.dispose();body=null;rig=null;looks=null;props=null;air=null;root.clear();},
  };
}

export const view:BossView={
  wide:1.1,slim:{back:2.8,lean:.48},
  stage:{at:[.25,1.82,-3.9],headings:[.18,-.23,.41],keep:[YAWN_CORNERS[0],YAWN_CORNERS[1],[0,2.05,-7.5]],climb:.24,fit:[11.1,8.5],go:.65,back:.80,until:5.22},
  sheet(b,hero,upright){
    if(!b.parts?.length||b.x.demo)return null;
    if(b.x.dark&&(b.act==="snore"||b.act==="dizzy")){
      return {turn:-.12,back:upright?8.5:5.8,climb:.31,at:[2.26,-1.76],lean:.85,most:12};
    }
    if(!TASK.has(b.act))return null;
    const lamp=b.stage===3&&b.x.left===1&&b.x.right===1;
    const held=b.x.grip>=0,side=held?b.x.grip===0?-1:1:hero.x<0?-1:1;
    if(b.stage===3){
      return {turn:lamp?-.24:-.12,back:upright?9.5:7.8,climb:.37,at:lamp?[4.45,1.62]:[2.40,.28],lean:.85,most:12};
    }
    return {turn:side===1?-.13:.16,back:upright?8.8:6.0,climb:upright?.36:.31,
      at:[.48+side*.54,-3.18],lean:.75,most:11};
  },
};
