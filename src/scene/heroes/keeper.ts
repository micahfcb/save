/** The little keeper throws a much larger goalie glove which cradles the caught crooks. */
import { CapsuleGeometry, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, RingGeometry, Shape, ShapeGeometry, Vector3 } from "three";
import type { GameState, PowerShot } from "../../contract.ts";
import { BLUE, CORAL, CREAM, createCatchGlove, CUFF, GOLD } from "../bosses/keeper/gloves.ts";
import { draw, face, J, JOINT, JOINTS } from "../bosses/keeper/model.ts";
import { bend, moodOf, pose, type Pose } from "../bosses/keeper/poses.ts";
import { jointed } from "../bricks/pieces.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

const SIZE=.359, FLASHES=12;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const k=clamp(v);return k*k*(3-2*k);};

function flare():ShapeGeometry{
  const s=new Shape();
  s.moveTo(0,1);s.lineTo(.19,.22);s.lineTo(.72,0);s.lineTo(.19,-.22);
  s.lineTo(0,-1);s.lineTo(-.19,-.22);s.lineTo(-.72,0);s.lineTo(-.19,.22);s.closePath();
  return new ShapeGeometry(s);
}

function createPart():HeroPart{
  const root=new Group(), shot=new Group(), now:Pose=JOINT.map(()=>[0,0,0]), mat=new Matrix4(), v=new Vector3();
  root.name="Great Glove hero";
  shot.name="flying keeper glove";
  let body:Mesh|null=null,rig:ReturnType<typeof jointed>|null=null, look:ReturnType<typeof face>|null=null;
  let mitt:ReturnType<typeof createCatchGlove>|null=null, way=0;
  let flash:InstancedMesh<ShapeGeometry,MeshBasicMaterial>|null=null, stripes:InstancedMesh<CapsuleGeometry,MeshBasicMaterial>|null=null;
  let wake:Mesh<RingGeometry,MeshBasicMaterial>|null=null;

  function fly(s:PowerShot,state:GameState,time:number){
    if(!mitt||!flash||!stripes||!wake)return;
    const k=clamp(s.t/Math.max(.001,s.dur)), flying=s.act==="out", caught=s.act==="catch", fading=s.act==="fade";
    const life=fading?1-smooth(k):1, widen=flying?.71+.29*smooth(k*2.7):1;
    const clenched=caught?.33+.64*smooth(k*2.02):fading?.91*(1-k):.10+.07*sinFlight(k);
    const r=Math.max(.02,s.r), pop=caught?Math.sin(Math.PI*k):0;
    shot.position.set(...s.pos);
    shot.rotation.y=Math.PI-s.heading;
    shot.scale.setScalar(1);
    const ztilt=flying?.18*sinFlight(k):.08*pop;
    // The pad slips behind the caught row so its padding cannot hide the riders.
    const back=flying?-.13:caught?-.60-.22*smooth(k):-.82-.15*k;
    mitt.root.position.set(0,flying?.15:.05+.06*pop,back);
    mitt.root.rotation.set(-.60-.28*clenched,.074*pop,ztilt);
    mitt.root.scale.set(Math.max(.002,r*.84*life*widen),Math.max(.002,.65*life*widen),Math.max(.002,.79*life*widen));
    mitt.curl(clenched,flying?.95:.56);
    stripes.visible=flying;
    if(flying){
      const length=.22+.31*k;
      for(let i=0;i<4;i++){
        const x=(i-1.5)*r*.44, lift=.06+.097*(i%2);
        mat.makeRotationX(Math.PI/2).scale(v.set(.06,.09+length,.06)).setPosition(x,lift,-.90-r*.29-i*.11);
        stripes.setMatrixAt(i,mat);
      }
      stripes.material.opacity=.29+.2*sinFlight(k);
      stripes.instanceMatrix.needsUpdate=true;
    }
    wake.visible=caught||fading;
    wake.position.set(0,.02-s.pos[1],.16);
    const wash=r*(.93+.39*k);
    wake.scale.set(wash,1,wash);
    wake.material.opacity=caught?.70*(1-k):.18*life;
    let n=0;
    if(caught||fading)for(const id of s.units??[]){
      const u=state.units.find(o=>o.id===id);
      if(!u||n+2>FLASHES)continue;
      for(const p of [-1,1]){
        const spark=(.131+(p>0?.024:0))*life*(1-.38*k), rise=.82+.44*k+p*.18;
        mat.makeRotationZ(time*5.1+p).scale(v.set(spark,spark,spark))
          .setPosition(u.pos[0]+p*.29,u.pos[1]+rise,u.pos[2]+.14-p*.12);
        flash.setMatrixAt(n++,mat);
      }
    }
    flash.count=n;
    flash.visible=n>0;
    flash.material.opacity=.94*life;
    flash.instanceMatrix.needsUpdate=true;
  }

  return {
    root,
    async prepare(tier){
      if(body){body.visible=true;return;}
      const fine=tier==="high";
      rig=jointed(JOINTS,{rim:.75,gloss:.37,tight:33});
      look=face(fine);
      body=new Mesh(draw(fine,true),rig.material);
      body.name="keeper glove hero";
      body.matrixAutoUpdate=false;
      body.frustumCulled=false;
      mitt=createCatchGlove(fine);
      wake=new Mesh(new RingGeometry(.934,1,fine?48:24).rotateX(-Math.PI/2),
        new MeshBasicMaterial({color:"#f5d78c",transparent:true,depthWrite:false}));
      wake.renderOrder=2;
      flash=new InstancedMesh(flare(),new MeshBasicMaterial({color:"#ffebb4",side:DoubleSide,transparent:true,depthWrite:false}),FLASHES);
      flash.name="caught crook stars";
      flash.frustumCulled=false;
      flash.renderOrder=5;
      stripes=new InstancedMesh(new CapsuleGeometry(1,1.5,3,7),
        new MeshBasicMaterial({color:"#9cdfd9",transparent:true,depthWrite:false}),4);
      stripes.frustumCulled=false;
      stripes.renderOrder=4;
      shot.add(mitt.root,stripes,wake);
      shot.scale.setScalar(.001);
      root.add(body,shot,flash);
    },
    frame(m,shots,state,dt,time){
      if(!body||!look||!rig||!flash)return;
      body.visible=m!==null;
      const s=shots[0];
      shot.visible=!!s;
      if(s)fly(s,state,time);
      else flash.visible=false;
      if(!m)return;
      way+=m.speed*dt/SIZE;
      heroAt(body.matrix,m,SIZE);
      body.matrixWorldNeedsUpdate=true;
      if(!m.fresh)return;
      const act=m.act==="swapIn"?"cheer":m.act==="kick"&&s?"save":m.act;
      bend(rig.bones,now,pose(act,m.t,m.k,way,Math.min(1,m.speed/5.8),time,{mask:m.masked||m.act==="turned"}),.68);
      look.frame(rig.bones,rig.bones[J.head],moodOf(act,m.k),m.tick,[.33*m.aside/Math.max(1,m.speed),-.04]);
    },
    clear(){
      body?.geometry.dispose();rig?.material.dispose();mitt?.clear();
      wake?.geometry.dispose();wake?.material.dispose();
      flash?.geometry.dispose();flash?.material.dispose();flash?.dispose();
      stripes?.geometry.dispose();stripes?.material.dispose();stripes?.dispose();
      shot.clear();root.clear();body=null;rig=null;look=null;mitt=null;wake=null;flash=null;stripes=null;way=0;
    },
  };
}
const sinFlight=(k:number)=>Math.sin(k*Math.PI);
const CLAY={main:GOLD,second:CREAM,third:BLUE,trim:CORAL,cape:"#c26980",white:"#fff6df",dark:CUFF};
export const hero:HeroFile={
  id:"keeper",body:{tall:1.45,top:1.50,thick:.39,wide:.54,stride:.72,swing:0,bob:.026,moves:PAL},
  colors:paint(CLAY),turned:paint(CLAY,{color:"#5c5789",amount:.61}),
  load:async()=>({
    model:{bones:[{name:"body",pos:[0,0,0],parent:-1},{name:"head",pos:[0,.80,.12],parent:0},
      ...(["L","R"] as const).flatMap((s,n)=>{
        const x=n?-.30:.30,i=2+n*3;
        return [{name:`arm${s}`,pos:[x,.61,.03],parent:0},{name:`fore${s}`,pos:[x*1.15,.55,.09],parent:i},
          {name:`hand${s}`,pos:[x*1.34,.52,.15],parent:i+1}] as {name:string;pos:[number,number,number];parent:number}[];
      })]},
    part:createPart(),
  }),
};
