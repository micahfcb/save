/** The young jelly king sends a spring pad under a group of crooks. */
import { DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, RingGeometry, Shape, ShapeGeometry, Vector3 } from "three";
import type { GameState, PowerShot } from "../../contract.ts";
import { GOLD, PALE } from "../bosses/wobble/crown.ts";
import { DARK, GREEN, LIGHT } from "../bosses/wobble/gel.ts";
import { CAPE, createWobbleRig, JOINT, J, MILK } from "../bosses/wobble/model.ts";
import { createJellyPad } from "../bosses/wobble/pad.ts";
import { bend, moodOf, pose, pulseOf, type Pose } from "../bosses/wobble/poses.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

const SIZE=.280, MARKS=12;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(x:number)=>{const k=clamp(x);return k*k*(3-2*k);};

function star():ShapeGeometry {
  const s=new Shape();
  for(let i=0;i<10;i++){
    const t=Math.PI/2+i*Math.PI/5,r=i%2?.43:1,x=Math.cos(t)*r,y=Math.sin(t)*r;
    if(i===0)s.moveTo(x,y);else s.lineTo(x,y);
  }
  s.closePath();
  return new ShapeGeometry(s);
}

function createPart():HeroPart {
  const root=new Group(),spring=new Group(),now:Pose=JOINT.map(()=>[0,0,0]),p=new Matrix4(),size=new Vector3();
  root.name="King Wobble hero";
  spring.name="jelly bounce power";
  let hero:ReturnType<typeof createWobbleRig>|null=null, pad:ReturnType<typeof createJellyPad>|null=null, way=0;
  let rings:Mesh<RingGeometry,MeshBasicMaterial>[]=[];
  let stars:InstancedMesh<ShapeGeometry,MeshBasicMaterial>|null=null;

  function jump(s:PowerShot,state:GameState,time:number){
    if(!pad||!stars)return;
    const k=clamp(s.t/Math.max(.001,s.dur)), fade=s.act==="fade", setting=s.act==="lob";
    const bounce=!setting&&!fade;
    const life=fade?1-smooth(k):1, planted=setting?smooth(k):1;
    const lift=bounce?Math.sin(Math.PI*clamp(k*1.31)):0;
    const sway=bounce?Math.sin(s.t*20)*Math.exp(-s.t*3.5):0;
    const radius=Math.max(.02,s.r), squash=setting?.39+.61*planted:1-.28*Math.exp(-s.t*12)*(bounce?1:0)+.27*lift+.13*sway;
    spring.position.set(...s.pos);
    spring.rotation.y=Math.PI-s.heading;
    spring.scale.setScalar(1);
    pad.root.scale.set(radius*(.62+.38*planted),Math.max(.025,life)*(.58+.42*planted),radius*(.62+.38*planted));
    pad.root.visible=life>.02;
    pad.shape({squash,wave:.038+.18*lift,phase:time*8+s.t*13.9},lift,life);
    for(let i=0;i<rings.length;i++){
      const ring=rings[i],rush=clamp(k*1.4-i*.23),rr=radius*(.95+.29*rush);
      ring.scale.set(rr,1,rr);
      ring.position.y=.026+i*.004;
      ring.material.opacity=life*(bounce?(.68+.22*lift)*(1-rush):(.40-i*.20)*planted);
    }
    let n=0;
    if(bounce)for(const id of s.units??[]){
      const u=state.units.find(unit=>unit.id===id);
      if(!u||n+2>MARKS)continue;
      for(const side of [-1,1]){
        const r=(.092+.060*lift)*(1-.66*k);
        p.makeRotationZ(time*5.3+side).scale(size.set(r,r,r)).setPosition(u.pos[0]+side*.32,u.pos[1]+.68+side*.16,u.pos[2]+.12*side);
        stars.setMatrixAt(n++,p);
      }
    }
    stars.count=n;
    stars.visible=n>0;
    stars.material.opacity=life*(.72+.22*lift);
    stars.instanceMatrix.needsUpdate=true;
  }

  return {
    root,
    async prepare(tier){
      if(hero){hero.root.visible=true;return;}
      const fine=tier==="high";
      hero=createWobbleRig(fine,true);
      pad=createJellyPad(fine);
      const ring=new RingGeometry(.927,1,fine?48:24).rotateX(-Math.PI/2);
      rings=[PALE,"#a8eb8b"].map(color=>new Mesh(ring,new MeshBasicMaterial({color,transparent:true,depthWrite:false})));
      for(const r of rings){r.renderOrder=2;r.frustumCulled=false;}
      stars=new InstancedMesh(star(),new MeshBasicMaterial({color:"#ffed9f",side:DoubleSide,transparent:true,depthWrite:false}),MARKS);
      stars.name="bounce stars";
      stars.frustumCulled=false;
      stars.renderOrder=4;
      spring.add(pad.root,...rings);
      spring.scale.setScalar(.001);
      root.add(hero.root,spring,stars);
    },
    frame(m,shots,state,dt,time){
      if(!hero||!stars)return;
      hero.root.visible=m!==null;
      const s=shots[0];
      spring.visible=!!s;
      if(s)jump(s,state,time);
      else stars.visible=false;
      if(!m)return;
      way+=m.speed*dt/SIZE;
      heroAt(hero.root.matrix,m,SIZE);
      hero.root.matrixWorldNeedsUpdate=true;
      if(!m.fresh)return;
      const act=m.act==="swapIn"?"cheer":m.act;
      const g=bend(hero.bones,now,pose(act,m.t,m.k,way,Math.min(1,m.speed/6),time,{mask:m.masked||m.act==="turned"}),.69);
      hero.face.frame(hero.bones,hero.bones[J.head],moodOf(act,m.k),m.tick,[.27*m.aside/Math.max(1,m.speed),.01]);
      hero.wobble(g,pulseOf(act,m.t,m.k));
    },
    clear(){
      hero?.clear();pad?.clear();
      rings[0]?.geometry.dispose();
      rings.forEach(r=>r.material.dispose());
      stars?.geometry.dispose();stars?.material.dispose();stars?.dispose();
      spring.clear();root.clear();hero=null;pad=null;stars=null;rings=[];way=0;
    },
  };
}

const CLAY={main:GREEN,second:LIGHT,third:DARK,trim:GOLD,cape:CAPE,white:MILK};
export const hero:HeroFile={
  id:"wobble",body:{tall:1.46,top:1.49,thick:.49,wide:.57,stride:.66,swing:0,bob:.028,moves:PAL},
  colors:paint(CLAY),turned:paint(CLAY,{color:"#775e91",amount:.59}),
  load:async()=>({
    model:{bones:[{name:"body",pos:[0,0,0],parent:-1},{name:"head",pos:[0,.76,.40],parent:0},
      ...(["L","R"] as const).flatMap((s,n)=>{
        const x=n?-.43:.43,i=2+n*3;
        return [{name:`arm${s}`,pos:[x,.56,.13],parent:0},{name:`fore${s}`,pos:[x*1.08,.45,.18],parent:i},
          {name:`hand${s}`,pos:[x*1.17,.38,.23],parent:i+1}] as {name:string;pos:[number,number,number];parent:number}[];
      })]},
    part:createPart(),
  }),
};
