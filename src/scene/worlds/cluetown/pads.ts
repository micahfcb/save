/** Flat stencil marks on the pavement and an identical stamp on the lead story. */
import { BoxGeometry,CylinderGeometry,Group,Matrix4,Mesh,SphereGeometry,TorusGeometry } from "three";
import type {GameState} from "../../../contract.ts";
import {jointed,piecesOf,type Piece} from "../../bricks/pieces.ts";

const dark="#182333",ink="#332b2a",cream="#fff6ca",gold="#ffac23",blue="#2f7884",rust="#b5351e";

function print(shape:number){
  const p:Piece[]=[],tile=new BoxGeometry(),disk=new CylinderGeometry(1,1,1,8);
  // In local space the toes point up the page, along -Z.
  for(let bone=0;bone<22;bone++){
    const dot=(x:number,z:number,w:number,h:number,turn=0,square=false)=>{
      p.push({bone,shape:square?tile:disk,size:[w,.022,h],at:[x,0,z],turn:[0,turn,0],color:bone===21?ink:dark});
    };
    if(shape===0){
      dot(0,.147,.323,.263);
      for(const f of [-1,1]){dot(f*.309,-.138,.119,.159,f*.57);dot(f*.117,-.313,.102,.138);}
    }else if(shape===1){
      dot(0,.016,.116,.92,0,true);
      for(const f of [-1,1])dot(f*.191,-.07,.126,.663,f*.702,true);
    }else{
      dot(0,-.189,.626,.472,0,true);dot(0,.031,.416,.225,0,true);dot(0,.324,.542,.236,0,true);
    }
  }
  const rig=jointed(22,{rim:.02,gloss:.02}),mesh=new Mesh(piecesOf(p),rig.material);
  mesh.frustumCulled=false;
  return {mesh,bones:rig.bones,dispose(){mesh.geometry.dispose();rig.material.dispose();}};
}

export function createPads(){
  const mesh=new Group(),prints=[0,1,2].map(print),rig=jointed(24,{rim:.27,gloss:.11}),bones=rig.bones;
  const p:Piece[]=[],tile=new BoxGeometry(),drum=new CylinderGeometry(1,1,1,16),round=new SphereGeometry(1,9,6);
  const put=(bone:number,x:number,y:number,z:number,w:number,h:number,d:number,color:string,shape:Piece["shape"]=tile,tilt=0,glow=0)=>
    p.push({bone,shape,color,size:[w,h,d],at:[x,y,z],turn:[0,0,tilt],glow});
  const ring=(bone:number,r:number,y:number,color:string,width=.055)=>p.push({
    bone,shape:new TorusGeometry(r,width,4,18),at:[0,y,0],turn:[-Math.PI/2,0,0],color,glow:.13});
  put(0,0,0,0,2.98,2.69,.172,dark);put(0,0,0,.114,2.779,2.49,.105,cream);
  put(0,0,1.074,.192,2.508,.121,.035,rust);
  put(0,0,-1.087,.192,2.508,.081,.035,ink);
  for(const f of [-1,1])put(0,f*1.073,-1.107,-.134,.182,1.22,.164,ink);
  put(1,0,0,0,1,.03,1,blue,drum);
  ring(1,.928,.019,"#74c6bf",.021);ring(1,.752,.016,"#68a6ad",.009);
  put(1,.353,.026,.268,.425,.016,.025,cream);
  for(let i=0;i<3;i++){
    const bin=2+i,lid=5+i,toy=8+i;
    put(bin,0,1.067,0,1.22,2.118,1.22,"#945435",drum);
    put(bin,0,2.123,0,1.197,.048,1.197,dark,drum);
    for(let j=0;j<14;j++){
      const a=j*Math.PI/7;
      p.push({bone:bin,shape:tile,color:j%2?"#b66b42":"#d69758",size:[.504,2.023,.112],
        at:[1.19*Math.sin(a),1.082,1.19*Math.cos(a)],turn:[0,a,0]});
    }
    for(const y of [.227,1.923]){
      put(bin,0,y,0,1.312,.226,1.312,dark,drum);
      put(bin,0,y+.064,0,1.32,.037,1.32,"#8ca5a0",drum);
    }
    put(lid,0,0,0,1.296,.171,1.296,"#e0b779",drum);ring(lid,1.04,.095,ink,.04);
    for(const f of [-1,1])put(lid,0,.108,f*.41,1.847,.025,.042,ink);
    put(toy,0,.57,0,.751,.624,.524,blue,round);
    for(const f of [-1,1]){
      put(toy,.535*f,1.041,0,.43,.463,.27,dark,tile,.785);
      put(toy,.313*f,.635,.414,.36,.242,.137,dark,round,.24*f);
      put(toy,.264*f,.668,.54,.107,.133,.097,cream,round);
    }
    put(toy,0,.419,.48,.176,.102,.122,ink,round);
  }
  const waveStart=p.reduce((n,a)=>n+a.shape.index!.count,0);
  for(let i=0;i<5;i++)ring(11+i,.812,.044,gold,.094);
  const waveCount=p[p.length-1].shape.index!.count;
  for(let i=0;i<7;i++)ring(16+i,.55,.013,"#de7931",.042);
  const props=new Mesh(piecesOf(p),rig.material),up=new Matrix4(),flip=new Matrix4(),zoom=new Matrix4();
  mesh.add(props,...prints.map(a=>a.mesh));props.frustumCulled=false;
  function show(state:GameState,time:number){
    const b=state.boss,parts=b?b.parts:state.idea?.parts;
    mesh.visible=!!parts?.length&&(!b||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible||!parts)return;
    // The crook waves need only the first three to five stamps. Zero scale still submits triangles.
    props.geometry.setDrawRange(b?0:waveStart,b?Infinity:waveCount*parts.length);
    for(const [i,stamp] of prints.entries()){
      stamp.mesh.visible=b?b.x.signShape===i||b.x.shape0===i||b.x.shape1===i||(b.x.trails>2&&b.x.shape2===i):i===0;
      const count=stamp.mesh.geometry.index!.count;
      stamp.mesh.geometry.setDrawRange(0,b?count:count/22*parts.length);
    }
    for(const m of bones)m.makeScale(0,0,0);
    for(const family of prints)for(const m of family.bones)m.makeScale(0,0,0);
    if(!b){
      for(let i=0;i<Math.min(5,parts.length);i++){
        const part=parts[i];
        if(part.act==="spent")continue;
        const [x,,z]=part.pos,d=part.act==="lit"?1.61:1.21;
        prints[0].bones[i].makeScale(d,1,d).setPosition(x,.084,z);
        const pulse=part.act==="lit"?1.47+.17*Math.sin(time*9):1;
        bones[11+i].makeScale(pulse,1,pulse).setPosition(x,.056,z);
      }
      return;
    }
    if(parts.length<30||!prints[b.x.signShape])return;
    const clue=parts[0],puddle=parts[1],radius=b.x.puddleR;
    const [sx,sy,sz]=clue.pos;
    bones[0].makeRotationX(-.44).setPosition(sx,sy+.31,sz);
    const k=2.09*b.x.signSize;
    prints[b.x.signShape].bones[21].copy(bones[0]).multiply(up.makeTranslation(0,0,.217))
      .multiply(flip.makeRotationX(Math.PI/2)).multiply(zoom.makeScale(k,1,k));
    if(b.x.signBack)prints[b.x.signShape].bones[21].multiply(flip.makeRotationY(Math.PI));
    if(puddle.act!=="off"&&radius>0)bones[1].makeScale(radius,1,radius).setPosition(...puddle.pos);
    for(let j=0;j<b.x.trails;j++){
      const bin=parts[2+j],toy=parts[27+j],shape=b.x["shape"+j],size=b.x["size"+j];
      if(bin.act!=="off"){
        bones[2+j].makeTranslation(...bin.pos);
        if(bin.act==="rolling")bones[2+j].multiply(flip.makeRotationZ(bin.t*5));
        if(bin.act==="shut")bones[5+j].copy(bones[2+j]).multiply(up.makeTranslation(0,2.236,0));
      }
      if(toy.act!=="off")bones[8+j].makeRotationY(.42*Math.sin(8*time)).setPosition(...toy.pos);
      for(let i=0;i<7;i++){
        const n=j*7+i,part=parts[5+n];
        if(["off","cleared","washed"].includes(part.act))continue;
        const [x,,z]=part.pos;
        const scale=size*1.31;
        prints[shape].bones[n].makeRotationY(-part.heading).multiply(zoom.makeScale(scale,1,scale))
          .setPosition(x,.077+j*.008,z);
        if(part.act==="traced"){
          // Keep the printed shape legible inside the trail of stamped rings.
          bones[16+i].makeScale(scale,1,scale).setPosition(x,.085,z);
        }
      }
    }
  }
  return {mesh,show,dispose(){for(const a of prints)a.dispose();props.geometry.dispose();rig.material.dispose();mesh.clear();}};
}
