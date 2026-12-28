/** A paper hero and a foil star that flies, lands and holds a crook at the feet. */
import { Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, RingGeometry, Shape, ShapeGeometry, Vector3 } from "three";
import type { PowerShot } from "../../contract.ts";
import { AQUA, CENTER, createDecal, WIDTH, type Curls } from "../bosses/peely/foil.ts";
import { CORAL, createPeelyRig, CREAM, ELECTRIC, GOLD, INK, J, JOINT } from "../bosses/peely/model.ts";
import { bend, glowOf, moodOf, pose, type Pose } from "../bosses/peely/poses.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

const SIZE=.42, FLECKS=10;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(x:number)=>{const k=clamp(x);return k*k*(3-2*k);};

function spark():ShapeGeometry {
  const s=new Shape();
  s.moveTo(0,1);s.lineTo(.18,.20);s.lineTo(.73,0);s.lineTo(.18,-.20);
  s.lineTo(0,-1);s.lineTo(-.18,-.20);s.lineTo(-.73,0);s.lineTo(-.18,.20);s.closePath();
  return new ShapeGeometry(s);
}

function createPart():HeroPart {
  const root=new Group(), power=new Group(), bank=new Group(), now:Pose=JOINT.map(()=>[0,0,0]), put=new Matrix4(), scale=new Vector3();
  root.name="Peely hero";
  power.name="sticky foil star";
  let body:ReturnType<typeof createPeelyRig>|null=null, decal:ReturnType<typeof createDecal>|null=null;
  let halo:Mesh<RingGeometry,MeshBasicMaterial>|null=null, stars:InstancedMesh|null=null, way=0;

  function show(s:PowerShot,time:number){
    if(!decal||!halo||!stars)return;
    const k=clamp(s.t/Math.max(.001,s.dur)), flying=s.act==="out", fading=s.act==="fade", caught=Boolean(s.units?.length);
    const land=flying?smooth((k-.68)*3.13):1, contact=flying?0:Math.exp(-s.t*7.7);
    const swell=fading?1-smooth(k):flying?.70+.30*smooth(k*2.8):1;
    const w=(Math.max(.02,s.r)*2/WIDTH)*Math.max(.022,swell);
    power.position.set(s.pos[0],s.pos[1]+(flying?0:.040),s.pos[2]);
    power.rotation.y=Math.PI-s.heading;
    power.scale.setScalar(1);
    bank.rotation.set(-Math.PI/2 + .88*(1-land),flying?.27*Math.sin(k*Math.PI):0,-s.t*7.1*(1-land));
    bank.scale.set(w,w,w);
    const curl:Curls=flying?[.40*(1-land),-1,-1,.16*(1-land)]:[.20*contact,-1,caught?.058:-1,.14*contact];
    decal.peel(curl,fading?0:.24*contact+(caught?.09:.025));
    halo.visible=!flying;
    halo.scale.set(s.r*(.93+.15*contact),1,s.r*(.93+.15*contact));
    halo.material.opacity=(fading?1-k:.58+.42*contact)*(caught?.89:.58);
    stars.visible=!flying&&!fading&&contact>.035;
    if(stars.visible){
      for(let i=0;i<FLECKS;i++){
        const a=i*2.399963, rad=(.41+(1-contact)*.79)*s.r, r=(.062+.027*(i%3))*contact;
        put.makeRotationZ(a+time*3.1).scale(scale.set(r,r,r)).setPosition(Math.cos(a)*rad,.08+(1-contact)*.55,Math.sin(a)*rad);
        stars.setMatrixAt(i,put);
      }
      stars.instanceMatrix.needsUpdate=true;
      (stars.material as MeshBasicMaterial).opacity=.92*contact;
    }
  }

  return {
    root,
    async prepare(tier){
      if(body){body.root.visible=true;return;}
      const fine=tier==="high";
      body=createPeelyRig(fine,true);
      decal=createDecal(fine);
      decal.root.position.y=-CENTER;
      bank.add(decal.root);
      halo=new Mesh(new RingGeometry(.936,1,fine?48:24).rotateX(-Math.PI/2),
        new MeshBasicMaterial({color:"#f0d89f",transparent:true,depthWrite:false}));
      halo.name="sticker edge";
      halo.position.y=.013;
      halo.renderOrder=2;
      stars=new InstancedMesh(spark(),new MeshBasicMaterial({color:"#f9e8ae",transparent:true,depthWrite:false}),FLECKS);
      stars.frustumCulled=false;
      stars.renderOrder=4;
      power.add(bank,halo,stars);
      power.scale.setScalar(.001);
      root.add(body.root,power);
    },
    frame(m,shots,_state,dt,time){
      if(!body)return;
      body.root.visible=m!==null;
      const s=shots[0];
      power.visible=!!s;
      if(s)show(s,time);
      if(!m)return;
      way+=m.speed*dt/SIZE;
      heroAt(body.root.matrix,m,SIZE);
      body.root.matrixWorldNeedsUpdate=true;
      if(!m.fresh)return;
      const act=m.act==="swapIn"?"cheer":m.act;
      bend(body.bones,now,pose(act,m.t,m.k,way,Math.min(1,m.speed/6),time,{mask:m.masked||m.act==="turned"}),.69);
      body.face.frame(body.bones,body.bones[J.head],moodOf(act,m.k),m.tick,[.22*m.aside/Math.max(1,m.speed),0]);
      body.peel([.038+.05*Math.max(0,Math.sin(time*6.4)),-1,-1,-1],glowOf(act,m.t,m.k));
    },
    clear(){
      body?.clear();
      decal?.clear();
      halo?.geometry.dispose();halo?.material.dispose();
      stars?.geometry.dispose();(stars?.material as MeshBasicMaterial|undefined)?.dispose();stars?.dispose();
      bank.clear();power.clear();root.clear();
      body=null;decal=null;halo=null;stars=null;way=0;
    },
  };
}

const CLAY={main:AQUA,second:CREAM,third:ELECTRIC,trim:GOLD,cape:CORAL,white:"#fff7e4",dark:INK};
export const hero:HeroFile={
  id:"peely",body:{tall:1.49,top:1.51,thick:.27,wide:.61,stride:.69,swing:0,bob:.024,moves:PAL},
  colors:paint(CLAY),turned:paint(CLAY,{color:"#6752ae",amount:.62}),
  load:async()=>({
    model:{bones:[{name:"body",pos:[0,0,0],parent:-1},{name:"head",pos:[0,.89,0],parent:0},
      ...(["L","R"] as const).flatMap((s,n)=>{
        const x=n?-.55:.55,i=2+n*3;
        return [{name:`arm${s}`,pos:[x,.78,.03],parent:0},{name:`fore${s}`,pos:[x*1.09,.63,.08],parent:i},
          {name:`hand${s}`,pos:[x*1.19,.52,.12],parent:i+1}] as {name:string;pos:[number,number,number];parent:number}[];
      })]},
    part:createPart(),
  }),
};
