/** Each real drop becomes one more section of the slide. The floor ring stays below it. */
import { BoxGeometry, CylinderGeometry, Group, Quaternion, Matrix4, SphereGeometry, TorusGeometry, Vector3 } from "three";
import type { GameState, V3 } from "../../../contract.ts";
import { lamp, cloud, arc, LAMP_LENS } from "../../bosses/drizzle/model.ts";
import { createMany } from "../../bricks/many.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";

const spectrum=["#fa596b","#ff994b","#ffe471","#69e3ad","#51d1fb","#797ef2","#d58aff"];
const point=(pos:V3)=>({pos});
export function createPads(low:boolean){
  const mesh=new Group(), unit=new Vector3(), along=new Vector3();
  const beams=createMany(piecesOf([{shape:new CylinderGeometry(.031,.082,1,low?6:12),color:"#ffe8a4",glow:.93}]),matte(),2);
  const lens=createMany(lamp(!low),matte({gloss:.69}),1);
  const helper=createMany(cloud(!low),matte({rim:.75}),1);
  const bulbs=createMany(piecesOf([{shape:new SphereGeometry(1,low?9:16,low?5:8),color:"#ffffff",glow:.31}]),matte(),12);
  const path=createMany(piecesOf([{shape:new BoxGeometry(1,1,1),color:"#ffffff",glow:.34}]),matte(),42);
  path.mesh.name="painted rainbow";
  const halos=createMany(piecesOf([{shape:new TorusGeometry(1,.089,4,low?16:32),turn:[Math.PI/2,0,0],color:"#fffecd",glow:.55}]),matte(),10);
  const lanes=createMany(arc(!low),matte({gloss:.55}),5);
  const all=[beams,lens,helper,bulbs,path,halos,lanes];
  mesh.add(...all.map(o=>o.mesh));
  const up=new Vector3(0,1,0),side=new Vector3(),normal=new Vector3();
  function bridge(m:Matrix4,p:V3,q:V3,w:number,d:number){
    along.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
    const length=along.length();
    if(length<.0001)return m.makeScale(0,0,0);
    return m.makeRotationFromQuaternion(rot.setFromUnitVectors(up,along.normalize()))
      .scale(unit.set(w,length+.007,d)).setPosition((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2);
  }
  const rot=new Quaternion();
  function show(s:GameState,time:number){
    const b=s.boss,live=b?.id==="drizzle";
    const parts=((live?b.parts:s.idea?.parts)??[]).filter(p=>p.act!=="off");
    mesh.visible=parts.length>0 && (!live||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    const of=(id:string)=>parts.filter(p=>p.id===id);
    const lights=of("lamp"),friends=of("cloud"),rings=[...of("guide"),...of("dock"),...of("pad")];
    const bands=parts.filter(p=>p.id.startsWith("band"));
    const knob=of("rope")[0],light=lights[0];
    const lines:{pos:V3;start:V3;end:V3;size:number}[]=[];
    const glints:{pos:V3;k:number;tone:string}[]=[];
    if(live&&light){
      const [x,y,z]=light.pos,dx=Math.sin(light.heading),dz=-Math.cos(light.heading);
      const start:V3=[x+dx*LAMP_LENS[2],y+LAMP_LENS[1],z+dz*LAMP_LENS[2]];
      const d=Math.max(.6,Math.hypot(b.pos[0]-x,b.pos[2]-z)-LAMP_LENS[2]);
      const end:V3=[start[0]+d*dx,b.pos[1]+.23,start[2]+d*dz];
      if(light.act!=="dark"&&b.act!=="slide"){
        lines.push({pos:[0,0,0],start,end,size:light.act==="on"?1.7:1});
        glints.push({pos:end,k:.157,tone:"#fff8c2"});
      }
      if(knob&&b.act!=="slide"){
        const top:V3=b.x.aimed?[b.pos[0],b.pos[1]+.1,b.pos[2]]:[x,y+.76,z];
        lines.push({pos:[0,0,0],start:top,end:knob.pos,size:.89});
        glints.push({pos:knob.pos,k:.246,tone:"#ffb73f"});
      }
      bands.forEach((p,i)=>{
        const lit=p.act!=="drop",k=lit?.23:.12+.033*Math.sin(time*5+i);
        glints.push({pos:p.pos,k,tone:lit?spectrum[i]:"#b4e6f6"});
      });
    }
    const sections:{pos:V3;start:V3;end:V3;color:string}[]=[];
    if(live){
      for(let j=1;j<bands.length;j++){
        if(bands[j].act==="drop")continue;
        const offset=(p:V3,i:number):V3=>[p[0],p[1]-.1,p[2]+(i-3)*.196];
        for(let i=0;i<7;i++)sections.push({pos:[0,0,0],start:offset(bands[j-1].pos,i),end:offset(bands[j].pos,i),color:spectrum[i]});
      }
    }
    const small=live?[]:bands.map(p=>point([p.pos[0]-1.69,.12,p.pos[2]+.24]));
    all.forEach((o,i)=>o.mesh.count=[lines,lights,friends,glints,sections,rings,small][i].length);
    beams.show(lines,(p,m)=>bridge(m,p.start,p.end,p.size,p.size));
    lens.show(lights,(_p,m)=>m.makeRotationY(Math.PI));
    helper.show(friends,(_p,m)=>m.makeRotationY(Math.PI));
    bulbs.show(glints,(p,m,i)=>{
      bulbs.color(i,p.tone);
      return m.makeScale(p.k,p.k*1.33,p.k);
    });
    path.show(sections,(p,m,i)=>{
      path.color(i,p.color);
      // Use the same transverse axis on both sides of the crest so the stripes do not twist.
      const [x,y,z]=p.start, [X,Y,Z]=p.end;
      along.set(X-x,Y-y,Z-z);
      const length=along.length();
      along.normalize();
      normal.set(-along.y,along.x,0).normalize();
      side.crossVectors(normal,along);
      return m.makeBasis(normal,along,side).scale(unit.set(.12,length+.045,.206))
        .setPosition((X+x)/2,(Y+y)/2,(Z+z)/2);
    });
    halos.show(rings,(p,m)=>{
      const k=p.id==="guide"?.76+.08*Math.sin(5*time):p.id==="pad"?.89:1.1;
      return m.makeScale(k,1,k).setPosition(0,.116-p.pos[1],0);
    });
    lanes.show(small,(_p,m)=>m.makeRotationY(Math.atan2(1.69,-.24)).scale(unit.set(.65,.32,1.707/4.6)));
  }
  return {mesh,show,dispose(){for(const item of all)item.dispose();mesh.clear();}};
}
