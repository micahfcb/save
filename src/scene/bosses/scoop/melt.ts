/** A scoop strings out, drips, then collects in a glossy puddle of its own flavor. */
import { Color, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, RingGeometry, SphereGeometry, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import { COLORS } from "./model.ts";

const clamp=(x:number)=>Math.max(0,Math.min(1,x));
export function createMelt(fine:boolean) {
  const root=new Group(), count=fine?12:7, m=new Matrix4(), size=new Vector3();
  const vanilla=matte({rim:.79,gloss:.76,tight:37}), pooled=matte({rim:.61,gloss:.67,tight:43});
  const ball=new SphereGeometry(1,fine?20:11,fine?13:7);
  const unit=piecesOf([{shape:ball,color:"#fff7ec"}]);
  const drips=new InstancedMesh(unit,vanilla,count);
  drips.frustumCulled=false;
  const droplet = new SphereGeometry(1,fine?19:10,fine?11:6);
  const puddle=new Mesh(piecesOf([
    {shape:droplet,at:[0,0,0],size:[1,.12,.79],color:"#fff2e4"},
    {shape:droplet,at:[-.57,.006,.38],size:[.44,.104,.34],color:"#fff2e4"},
    {shape:droplet,at:[.58,.009,-.23],size:[.45,.12,.37],color:"#fff2e4"},
    {shape:droplet,at:[.06,.005,-.55],size:[.26,.109,.28],color:"#fff2e4"},
    {shape:droplet,at:[.39,.007,.49],size:[.26,.088,.20],color:"#fff2e4"},
    {shape:droplet,at:[-.71,.008,-.52],size:[.22,.082,.211],color:"#fff8ed"},
  ]),pooled);
  const ripple=new Mesh(new RingGeometry(.90,1,fine?42:21).rotateX(-Math.PI/2),
    new MeshBasicMaterial({color:"#ffe4cf",transparent:true,depthWrite:false,opacity:0}));
  ripple.renderOrder=2;
  root.name="cream drops and melt puddle";
  root.add(puddle,drips,ripple);
  root.scale.setScalar(.001);
  const dye=new Color();
  let old=-1;
  return {
    root,
    frame(origin:V3,floor:V3,flavor:number,t:number,dur:number,gain=1) {
      const k=clamp(t/Math.max(.001,dur)), wet=clamp(gain), tone=Math.max(0,Math.min(2,flavor|0));
      root.visible=wet>.015;
      if(!root.visible)return;
      root.scale.setScalar(1);
      if(old!==tone){
        old=tone;dye.set(COLORS[tone]);
        vanilla.color.copy(dye);pooled.color.copy(dye);
        ripple.material.color.copy(dye).lerp(new Color("#fff8df"),.63);
      }
      const spread=.13+.90*Math.pow(k,.84);
      puddle.position.set(floor[0],floor[1]+.048*wet,floor[2]);
      puddle.scale.set(spread*wet,.53*wet,spread*wet);
      puddle.rotation.y=.34+tone*.81;
      ripple.position.set(floor[0],floor[1]+.026,floor[2]);
      ripple.scale.set(spread*(1+.36*k),1,spread*(.78+.31*k));
      const on=Math.sin(Math.PI*clamp((k-.22)*1.27));
      ripple.material.opacity=.50*on*wet;
      drips.visible=k<.991;
      if(drips.visible){
        for(let i=0;i<count;i++){
          const lead=i*.047, a=i*2.399963, progress=clamp((k-lead)*2.48);
          const run=progress*progress, slip=progress*.55;
          const poolX=floor[0]+Math.cos(a)*slip,poolZ=floor[2]+Math.sin(a)*slip;
          const x=origin[0]+(.12+.013*i)*Math.cos(a)+(poolX-origin[0])*run;
          const y=origin[1]+(floor[1]+.061-origin[1])*run+.047*Math.sin(progress*Math.PI);
          const z=origin[2]+(.10+.011*i)*Math.sin(a)+(poolZ-origin[2])*run;
          const active=k>lead&&progress<1;
          const r=active?(.079+.016*(i%4))*wet*Math.sqrt(1-.74*progress):.0005;
          const length=1.02+2.10*Math.sin(progress*Math.PI)+(i%3)*.14;
          m.makeRotationZ(.41*Math.cos(a)*progress).scale(size.set(r,r*length,r*.94)).setPosition(x,y,z);
          drips.setMatrixAt(i,m);
        }
        drips.instanceMatrix.needsUpdate=true;
      }
    },
    hide(){root.visible=false;},
    clear(){unit.dispose();puddle.geometry.dispose();ripple.geometry.dispose();vanilla.dispose();pooled.dispose();ripple.material.dispose();drips.dispose();root.clear();},
  };
}
