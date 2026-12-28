/** A pop-up book. Each gilt lozenge on a spine represents one step in height. */
import { BoxGeometry, CylinderGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, OctahedronGeometry, SphereGeometry } from "three";
import type {GameState} from "../../../contract.ts";
import {jointed,piecesOf,type Piece} from "../../bricks/pieces.ts";

const dye=["#be3544","#14828a","#5a4da8","#bc5118","#7f3450"];
const gold="#ffc84f",ivory="#ffecac",walnut="#502039",ink="#25142c";
export function createPads(){
  const mesh=new Group(),rig=jointed(16,{rim:.37,gloss:.32}),m=rig.bones;
  const p:Piece[]=[],box=new BoxGeometry(),disc=new CylinderGeometry(1,1,1,14),gem=new OctahedronGeometry();
  const add=(bone:number,x:number,y:number,z:number,w:number,h:number,d:number,color:string,shape:Piece["shape"]=box,turn=0,glow=0)=>
    p.push({bone,shape,color,at:[x,y,z],size:[w,h,d],turn:[0,0,turn],glow});
  for(let i=0;i<5;i++){
    add(i,0,.5,-.044,3.22,.788,1.929,ivory);
    add(i,0,.5,.959,3.338,.902,.168,dye[i]);
    for(const y of [.067,.933])add(i,0,y,0,3.481,.134,2.099,dye[i]);
    for(const x of [-1.387,1.387]){
      add(i,x,.5,1.05,.127,.891,.064,gold);
      add(i,x,1.006,0,.037,.025,1.787,gold);
    }
    for(const z of [-.892,.892])add(i,0,1.006,z,2.79,.022,.044,gold);
    for(let j=0;j<=i;j++){
      const x=(j-.5*i)*.524;
      add(i,x,.5,1.069,.189,.301,.057,gold,gem);
      add(i,x,1.038,0,.236,.061,.421,gold,gem);
      add(i,x,1.077,0,.086,.041,.151,ivory,gem);
    }
    if(i<4){
      const g=5+i;
      for(const f of [-1,1]){
        add(g,1.711*f,0,0,.115,.058,2.08,ivory);
        add(g,0,0,1.002*f,3.431,.065,.116,ivory);
      }
      for(let j=0;j<=i;j++)add(g,(j-.5*i)*.52,.014,0,.174,.051,.329,ivory,gem);
    }
  }
  // Folio plinth and an articulated green banker's lamp.
  add(9,0,.5,0,3.63,1,2.28,walnut);
  for(const y of [.04,.89])add(9,0,y,0,3.74,.056,2.351,gold);
  add(9,0,.99,0,3.78,.045,2.401,"#8c3349");
  add(10,0,.075,-.62,.809,.15,.451,gold,disc);
  add(10,0,.72,-.62,.104,1.311,.1,gold,disc);
  for(const f of [-1,1]){
    add(10,.631*f,1.33,-.617,1.309,.12,.12,gold);
    add(10,1.249*f,1.703,-.617,.112,.862,.119,gold);
    add(10,1.249*f,2.091,-.276,.119,.12,.721,gold);
    add(10,1.29*f,2.06,.016,.177,.16,.16,gold,gem);
  }
  const shade=new CylinderGeometry(.74,1.07,.97,12);
  add(10,0,2.1,0,1.143,.871,.737,"#006d56",shade);
  add(10,0,1.687,0,1.237,.091,.815,gold,disc);
  add(11,0,1.591,0,.802,.28,.498,"#fff89c",new SphereGeometry(1,10,6),0,.84);
  add(10,.916,1.171,.454,.034,.981,.034,gold);
  add(10,.916,.679,.454,.134,.179,.108,"#cc2635",gem);
  // Ribbon tail hanging from a brass star.
  add(12,0,0,0,.662,1.542,.11,"#ee2546");
  add(12,0,.256,.085,.282,.361,.078,gold,gem);
  for(const f of [-1,1])add(12,.156*f,-.798,0,.31,.523,.108,"#dc2546",box,.27*f);
  for(const f of [-1,1]){
    add(13,.28*f,0,0,.655,.17,.167,"#ffe534",box,-f*.632,.38);
    add(14,.24*f,0,0,.829,.18,.16,"#ee3344",box,f*.78,.3);
  }
  for(let j=0;j<3;j++){
    const x=j*.473,y=j*.516;
    for(const s of [-1,1])add(15,x,y+.214*s,0,.495,.112,.116,ivory);
    add(15,x,y,0,.128,.59,.115,ivory,box,-.738);
  }
  const body=new Mesh(piecesOf(p),rig.material),spin=new Matrix4();
  body.frustumCulled=false;
  const light=new Mesh(new CylinderGeometry(.63,1.55,1,16,1,true).translate(0,-.5,0),
    new MeshBasicMaterial({color:"#ffe899",transparent:true,depthWrite:false,opacity:.22}));
  mesh.add(body,light);
  function show(state:GameState,time:number){
    const b=state.boss,parts=b?b.parts:state.idea?.parts;
    mesh.visible=!!parts?.length&&(!b||["build","rise","climb"].includes(b.act));
    if(!mesh.visible||!parts)return;
    for(const bone of m)bone.makeScale(0,0,0);
    light.visible=false;
    if(!b){
      for(let i=0;i<Math.min(5,parts.length);i++){
        const q=parts[i];
        if(q.act==="spent")continue;
        const rolling=q.act==="tumble";
        m[i].makeScale(.538,.444,.592);
        if(rolling)m[i].premultiply(spin.makeRotationX(-q.t*11.22)).premultiply(spin.makeRotationY(-q.heading));
        m[i].setPosition(q.pos[0],q.pos[1]+(rolling?.45:0),q.pos[2]);
      }
      return;
    }
    const x=b.x;
    for(let i=0;i<x.need;i++){
      const q=parts[i],g=parts[4+i],h=x["thick"+i];
      if(g.act!=="filled"&&g.act!=="off")m[5+i].makeTranslation(...g.pos);
      if(q.act==="hidden"||q.act==="off")continue;
      const waking=q.act==="wake"?.292*Math.sin(Math.PI*q.t/q.dur):0;
      const breathe=q.act==="asleep"?.049*Math.sin(4*time):0;
      m[i].makeScale(1,h+breathe,1).setPosition(q.pos[0],q.pos[1]+waking,q.pos[2]);
      if(q.act==="asleep")m[15].makeTranslation(q.pos[0]-.45,h+.43+.13*Math.sin(4*time),q.pos[2]);
      if(q.act==="wrong")m[14].makeTranslation(q.pos[0],h+.491,q.pos[2]+.718);
    }
    const lamp=parts[8],h=lamp.pos[1]-.85,z=lamp.pos[2];
    m[9].makeScale(1,h,1).setPosition(0,0,z);
    // The shade swivels away when the book pops open so the worm stays in view.
    const turn=b.act==="rise"?(b.stage===2?1:-1)*Math.min(1,b.t/.27)*.946:0;
    m[10].makeRotationZ(turn).setPosition(0,h,z);
    const glow=.32+.68*x.beam;
    m[11].makeScale(glow,glow,glow).setPosition(0,1.591*(1-glow),0).premultiply(m[10]);
    light.visible=x.beam>0;
    light.scale.set(glow,x.beam*1.575,glow);
    light.rotation.z=turn;
    light.position.set(0,1.571,0).applyMatrix4(m[10]);
    if(parts[9].act==="missing"){
      const [x,y,z]=parts[9].pos;
      m[12].makeRotationZ(.18*Math.sin(time*4)).setPosition(x,y+.62+.17*Math.sin(5*time),z);
    }
    if(x.next<x.need&&x.slide<0){
      const goal=parts[4+x.next];
      m[13].makeRotationX(-1.32).setPosition(0,.178+.09*Math.sin(5*time),goal.pos[2]+.725);
    }
  }
  return {mesh,show,dispose(){body.geometry.dispose();rig.material.dispose();light.material.dispose();light.geometry.dispose();mesh.clear();}};
}
