/** The three-scoop hero casts a chilly track under the crooks. */
import { Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Vector3 } from "three";
import type { GameState, PowerShot } from "../../contract.ts";
import { createIce } from "../bosses/scoop/ice.ts";
import { CAPE,COLORS,CREAM,draw,face,GOLD,J,JOINT,JOINTS,WAFFLE } from "../bosses/scoop/model.ts";
import { bend,moodOf,pose,type Pose } from "../bosses/scoop/poses.ts";
import { jointed } from "../bricks/pieces.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

const SIZE=.274, BITS=18;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));

function createPart():HeroPart {
  const root=new Group(), slick=new Group(), now:Pose=JOINT.map(()=>[0,0,0]), matrix=new Matrix4(), size=new Vector3();
  root.name="Baron Brainfreeze hero";
  slick.name="Scoop ice slick";
  let body:Mesh|null=null,joints:ReturnType<typeof jointed>|null=null,look:ReturnType<typeof face>|null=null;
  let ice:ReturnType<typeof createIce>|null=null,flecks:InstancedMesh< IcosahedronGeometry,MeshBasicMaterial>|null=null,way=0;

  function dress(s:PowerShot,state:GameState,time:number){
    if(!ice||!flecks)return;
    const k=clamp(s.t/Math.max(.001,s.dur)), fading=s.act==="fade", skate=s.act==="skate";
    const life=fading?1-k:1, radius=s.r, edge=.89+.10*k;
    slick.position.set(...s.pos);
    slick.rotation.y=Math.PI-s.heading;
    slick.scale.setScalar(1);
    ice.frost(life,skate?1:0);
    ice.root.scale.set(radius,1,radius*(skate?1.29:1));
    ice.root.position.z=skate?-.17*radius:0;
    flecks.material.opacity=life*(skate?.64:.81);
    let n=0;
    for(let i=0;i<10;i++){
      const a=i*2.399963, pulse=.5+.5*Math.sin(time*9+i*.86);
      const r=(.058+.052*pulse)*life, at=radius*edge*(.87+(i%4)*.035);
      matrix.makeRotationY(a+time*3.6).scale(size.set(r*.65,r*1.57,r*.95))
        .setPosition(s.pos[0]+Math.cos(a)*at,s.pos[1]+.045+.10*pulse,s.pos[2]+Math.sin(a)*at);
      flecks.setMatrixAt(n++,matrix);
    }
    for(const id of s.units??[]){
      const unit=state.units.find(u=>u.id===id);
      if(!unit||n+2>BITS)continue;
      for(const p of [-1,1]){
        const r=.094*life;
        matrix.makeRotationY(time*6.8+p).scale(size.set(r,r*1.64,r*.69))
          .setPosition(unit.pos[0]+p*.27,unit.pos[1]+.24+.12*Math.sin(time*8.5+p),unit.pos[2]+.14*p);
        flecks.setMatrixAt(n++,matrix);
      }
    }
    flecks.count=n;
    flecks.visible=life>.015;
    flecks.instanceMatrix.needsUpdate=true;
  }

  return {
    root,
    async prepare(tier){
      if(body){body.visible=true;return;}
      const fine=tier==="high";
      joints=jointed(JOINTS,{rim:.77,gloss:.57,tight:36});
      look=face(fine);
      body=new Mesh(draw(fine,true),joints.material);
      body.name="three scoop hero";
      body.matrixAutoUpdate=false;
      body.frustumCulled=false;
      ice=createIce();
      slick.add(ice.root);
      slick.scale.setScalar(.001);
      flecks=new InstancedMesh(new IcosahedronGeometry(1,0),new MeshBasicMaterial({color:"#d6faff",transparent:true,depthWrite:false}),BITS);
      flecks.name="floating frost chips";
      flecks.frustumCulled=false;
      flecks.renderOrder=4;
      root.add(body,slick,flecks);
    },
    frame(m,shots,state,dt,time){
      if(!body||!joints||!look||!flecks)return;
      body.visible=m!==null;
      const s=shots[0];
      slick.visible=!!s;
      if(s)dress(s,state,time);
      else flecks.visible=false;
      if(!m)return;
      way+=m.speed*dt/SIZE;
      heroAt(body.matrix,m,SIZE);
      body.matrixWorldNeedsUpdate=true;
      if(!m.fresh)return;
      const act=m.act==="swapIn"?"cheer":m.act;
      bend(joints.bones,now,pose(act,m.t,m.k,way,Math.min(1,m.speed/6),time,{mask:m.masked||m.act==="turned"}),.68);
      look.frame(joints.bones,joints.bones[J.head],moodOf(act,m.k),m.tick,[.26*m.aside/Math.max(1,m.speed),.01]);
    },
    clear(){
      body?.geometry.dispose();joints?.material.dispose();ice?.clear();
      flecks?.geometry.dispose();flecks?.material.dispose();flecks?.dispose();
      slick.clear();root.clear();body=null;joints=null;look=null;ice=null;flecks=null;way=0;
    },
  };
}

const CLAY={main:COLORS[2],second:CREAM,third:COLORS[1],trim:GOLD,cape:CAPE,white:"#fff3e4",dark:WAFFLE};
export const hero:HeroFile={
  id:"scoop",body:{tall:1.48,top:1.51,thick:.49,wide:.52,stride:.69,swing:0,bob:.019,moves:PAL},
  colors:paint(CLAY),turned:paint(CLAY,{color:"#6b528e",amount:.58}),
  load:async()=>({
    model:{bones:[{name:"body",pos:[0,0,0],parent:-1},{name:"head",pos:[0,1.12,0],parent:0},
      ...(["L","R"] as const).flatMap((s,n)=>{
        const x=n?-.29:.29,i=2+n*3;
        return [{name:`arm${s}`,pos:[x,.56,.14],parent:0},{name:`fore${s}`,pos:[x*1.15,.46,.18],parent:i},
          {name:`hand${s}`,pos:[x*1.30,.38,.21],parent:i+1}] as {name:string;pos:[number,number,number];parent:number}[];
      })]},
    part:createPart(),
  }),
};
