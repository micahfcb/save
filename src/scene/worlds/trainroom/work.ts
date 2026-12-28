/** The mouse-sized practice train and the three carryable track sections. */
import { Group,Mesh,Vector3 } from "three";
import type { Boss } from "../../../contract.ts";
import { CART,GAP } from "../../../sim/trackwork.ts";
import { RACKS,SHAPES } from "../../../worlds/trainroom.ts";
import { draw,face,J,JOINT,JOINTS,STACK_TOP } from "../../bosses/choo/model.ts";
import { bend,moodOf,pose,type Pose } from "../../bosses/choo/poses.ts";
import { createSteam } from "../../bosses/choo/steam.ts";
import { jointed } from "../../bricks/pieces.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { ink } from "./scenery.ts";
import { toyMaterial } from "./surfaces.ts";
import { createTrack,SHAPE_COLORS } from "./track.ts";

type Parts=NonNullable<Boss["parts"]>;
type Site=ReturnType<typeof createTrack>;

function badge(i:number,low:boolean){
  const f=new Forge(0,low), COLOR=SHAPE_COLORS[i];
  f.brick([0,0,.025],[1.47,1.33,.125],.107,ink(COLOR,2));
  f.brick([0,0,.093],[1.28,1.14,.064],.083,ink("#385864"));
  if(i===1){
    const outer=Array.from({length:low?10:15},(_,i)=>{
      const a=Math.PI*(.50+i/(low?9:14)*.50);
      return [.49+Math.cos(a)*.88,-.45+Math.sin(a)*.88,.148] as const;
    });
    const inner=outer.map(([x,y,z])=>[.49+(x-.49)*.56,-.45+(y+.45)*.56,z] as [number,number,number]);
    for(let j=1;j<outer.length;j+=Math.floor(outer.length*.24)){
      const p=outer[j],q=inner[j];f.tube([[p[0]-.035,p[1]+.008,.128],[q[0]+.052,q[1]-.008,.128]],.045,6,ink("#d6a371"));
    }
    f.tube(outer.map(([x,y,z])=>[x,y,z]),.051,low?6:8,ink("#fff0b1",3));
    f.tube(inner,.051,low?6:8,ink("#fff0b1",3));
  }else{
    const shift=i===2?.12:0;
    for(const y of [-.37,-.13,.11,.35])f.brick([0,y+shift,.135],[.73,.087,.047],.018,ink("#d6a371"));
    for(const s of [-1,1])f.tube([[s*.226,shift-.40,.165],[s*.226,shift+.39,.165]],.048,7,ink("#fff0b1",3));
    if(i===2){
      f.place(spot(0,-.28,.12));
      f.press([[-.55,-.247],[-.55,-.05],[-.43,.14],[-.25,.27],[0,.35],[.25,.27],[.43,.14],[.55,-.05],[.55,-.247],[.40,-.247],[.40,-.11],[.32,.041],[.16,.144],[0,.188],[-.16,.144],[-.32,.041],[-.40,-.11],[-.40,-.247]],.047,ink("#fc886e",3));
    }
  }
  return f.done();
}

function rack(i:number,low:boolean){
  const f=new Forge(.22,low),tint=SHAPE_COLORS[i];
  f.brick([0,.118,0],[2.23,.23,1.72],.098,ink("#846c59"));
  f.brick([0,.30,.04],[2.02,.19,1.49],.076,ink("#ccad80"));
  f.brick([0,.405,-.065],[1.75,.09,1.24],.039,ink("#638083"));
  for(const s of [-1,1]){
    f.brick([s*.92,.389,-.01],[.13,.24,1.43],.038,ink(tint,2));
    f.egg([s*.93,.55,.56],[.081,.066,.085],ink("#e5c68e",2),7,5);
  }
  return f.done();
}

function practice(low:boolean){
  const root=new Group(),rig=jointed(JOINTS,{rim:.48,gloss:.25}),eyes=face(!low), now:Pose=JOINT.map(()=>[0,0,0]);
  const train=new Mesh(draw(!low),rig.material),steamer=createSteam(!low), chimney=new Vector3();
  train.name="practice engine";train.frustumCulled=false;root.add(train,steamer.root);
  let last=-1, act="";
  return {
    root,
    frame(parts:Parts|undefined,x:Record<string,number>|undefined,time:number,show:boolean){
      const p=parts?.[CART];root.visible=!!p&&p.act!=="hidden"&&show;
      if(!p||!root.visible)return;
      const k=Math.min(1,p.t/Math.max(.01,p.dur)), tag=p.act==="roll"?"run":p.act;
      const rail=x?.rail??0, roll=p.act==="roll", unit=Math.floor(time*12);
      const size=.51,yaw=Math.PI-p.heading;
      train.position.set(p.pos[0],p.pos[1]+.106,p.pos[2]);
      train.rotation.y=yaw;train.scale.setScalar(size);
      if(last!==unit||act!==tag){
        const soft=last<0?1:.57;
        bend(rig.bones,now,pose(tag,p.t,k,rail,roll?1:0,time,{rail,speed:roll?6.7:0,sink:x?.sink}),soft);
        eyes.frame(rig.bones,rig.bones[J.head],moodOf(tag,k),unit,[0,-.04],soft);
        act=tag;last=unit;
      }
      train.updateMatrix();
      chimney.set(...STACK_TOP).applyMatrix4(rig.bones[J.stack]).applyMatrix4(train.matrix);
      steamer.frame(chimney.toArray(),[-Math.sin(yaw),0,-Math.cos(yaw)],time*1.33,roll?.48:.22);
    },
    dispose(){train.geometry.dispose();rig.material.dispose();steamer.clear();root.clear();},
  };
}

export function createWork(low:boolean,track:Site){
  const root=new Group(), material=toyMaterial(false),cart=practice(low);
  const pieces=SHAPES.map((id,i)=>{
    const prop=new Mesh(track.pieces[i],track.material),geo=badge(i,low);
    const sign=new Mesh(geo,material),stencil=new Mesh(geo,material),rackMesh=new Mesh(rack(i,low),material);
    const yaw=[.04,-.20,.23][i],at=RACKS[i];
    rackMesh.position.set(...at);rackMesh.rotation.y=yaw;
    sign.position.set(at[0],.55,at[2]+.743);sign.rotation.set(-.66,yaw,0);sign.scale.setScalar(.72);
    prop.name=`portable track ${id}`;sign.name=`rack label ${id}`;stencil.name=`unfilled ${id} outline`;
    root.add(prop,sign,stencil,rackMesh);
    return {prop,sign,stencil,rackMesh,yaw};
  });
  root.add(cart.root);root.name="rails in their racks and matching track recesses";
  return {
    root,
    frame(parts:Parts|undefined,x:Record<string,number>|undefined,boss:boolean,time:number){
      root.visible=!!parts;
      if(!parts)return;
      for(const [i,{prop,sign,stencil,rackMesh,yaw}] of pieces.entries()){
        const a=parts[i],s=parts[GAP+i],hidden=a.act==="hidden",rest=a.act==="ready",held=a.act==="held";
        rackMesh.visible=sign.visible=!hidden;
        prop.visible=!hidden&&a.act!=="laid";
        if(prop.visible){
          const show=held&&x?.demo&&x.by<0;
          const rise=rest?.83+.064*Math.sin(time*3.13+i):show?.83:held?.13:0;
          const scale=rest?.63:held?.61:a.act==="fitting"?.64+.36*Math.min(1,a.t/Math.max(.01,a.dur)):.82;
          const spin=a.act==="return"?.52*Math.sin(a.t*11):0;
          prop.position.set(a.pos[0],a.pos[1]+rise,a.pos[2]);
          prop.rotation.set(rest?.37:held?.34:spin,rest?yaw+.14:i===2&&held?-a.heading+.29:Math.PI-a.heading,rest?.035*Math.sin(time*4+i):spin*.23);
          prop.scale.setScalar(scale);
        }
        stencil.visible=s.act==="open";
        if(stencil.visible){
          const needed=x?.need===i || x?.held===i;
          stencil.position.set(s.pos[0],.038,s.pos[2]);
          stencil.rotation.set(-Math.PI*.5,0,Math.PI-s.heading);
          stencil.scale.setScalar(.87+(needed?.095+.05*Math.sin(time*6):0));
        }
      }
      cart.frame(parts,x,time,!boss);
    },
    dispose(){
      for(const {sign,rackMesh} of pieces){sign.geometry.dispose();rackMesh.geometry.dispose();}
      material.dispose();cart.dispose();root.clear();
    },
  };
}
