/** Veined, curved feathers for Big Yawn's drowsy power. */
import {
  BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Group, Mesh,
  RingGeometry, SphereGeometry, TubeGeometry, Vector3,
} from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";

const PALE = "#fff1d9", ICE = "#edf8e9", PLUM = "#c7a6d1", GOLD = "#ffdaa0", INK = "#a47ba7";
const FLAT = [-Math.PI/2,0,0] as const;
const {sin,cos,PI}=Math;

function point(t:number,d:number):Vector3{
  const center=.078*sin(t*PI)-.213*t*t;
  const width=.335*(sin(PI*Math.min(1,t))**.73)*(.72+.29*t);
  const x=center+d*width*(d<0?.91:1.13);
  const y=-.66+t*1.53+Math.abs(d)*.142*sin(PI*t);
  const z=.074*sin(t*PI)*d+.085*cos(t*3.15)*d*d;
  return new Vector3(x,y,z);
}

function vane(a:number,b:number,side:number,fine:boolean){
  const width=fine?8:5,length=fine?6:4, pos:number[]=[],ids:number[]=[];
  for(let i=0;i<=length;i++)for(let j=0;j<=width;j++){
    const t=a+(b-a)*i/length,u=j/width,p=point(t,u*side);
    p.x-=Math.sin(Math.PI*i/length)*.040*u*u*side;
    pos.push(...p);
    if(i&&j){
      const k=i*(width+1)+j,l=k-width-2;
      ids.push(l,l+1,k-1,k,l+1,k-1,l,k-1,l+1,k,k-1,l+1);
    }
  }
  const g=new BufferGeometry().setAttribute("position",new Float32BufferAttribute(pos,3)).setIndex(ids);
  const surface=g.toNonIndexed();
  surface.computeVertexNormals(); g.dispose();
  return surface;
}

export function feather(fine=true){
  const p:Piece[]=[], step=1/14;
  for(const side of [-1,1]){
    for(let i=0;i<14;i++){
      const begin=i*step,end=Math.min(1,(i+1)*step);
      p.push({shape:vane(begin,end,side,fine),color:i<2?PLUM:(i+Number(side>0))%4===0?GOLD:ICE,glow:.17});
      if(i>1&&i<13){
        const t=begin+.011, quill=point(t,0), edge=point(Math.min(.995,t+.039),side*.97);
        const mid=point(t+.017,side*.51);
        const curve=new CatmullRomCurve3([quill,mid,edge].map(v=>v.add(new Vector3(0,0,.009))));
        p.push({shape:new TubeGeometry(curve,fine?8:4,.006,4),color:i%2?PLUM:PALE,glow:.11});
        const rear=new CatmullRomCurve3([quill.clone(),mid.clone(),edge.clone()].map(v=>v.add(new Vector3(0,0,-.013))));
        p.push({shape:new TubeGeometry(rear,fine?8:4,.005,4),color:PLUM,glow:.08});
      }
    }
  }
  const line=new CatmullRomCurve3([new Vector3(-.041,-.911,.001),point(0,0),point(.33,0),point(.67,0),point(.997,0)]);
  p.push({shape:new TubeGeometry(line,fine?28:15,.015,fine?8:5),color:INK,glow:.21});
  const shape=piecesOf(p), mat=matte({rim:.59,gloss:.33,tight:12});
  const mesh=new Mesh(shape,mat);
  mesh.name="Silk feather";
  mesh.frustumCulled=false;
  return mesh;
}

export function powerPortrait(){
  const root=new Group(), a=feather(), b=new Mesh(a.geometry,a.material), c=new Mesh(a.geometry,a.material);
  a.position.set(-.33,.29,.115);a.rotation.set(-.18,-.19,.45);a.scale.setScalar(1.05);
  b.position.set(.38,.336,.18);b.rotation.set(.18,.25,-.43);b.scale.setScalar(.89);
  c.position.set(.365,-.36,-.121);c.rotation.set(-.33,.36,-1.19);c.scale.setScalar(.65);
  root.add(a,b,c);
  return root;
}

export function createDrift(fine:boolean){
  const root=new Group(), first=feather(fine), plumes=Array.from({length:5},(_,i)=>i?new Mesh(first.geometry,first.material):first);
  const dust=piecesOf([{shape:new SphereGeometry(1,9,7),color:"#f4dafa",glow:.37}]);
  const dustMat=matte({rim:.36,gloss:.35});
  const motes=Array.from({length:5},()=>new Mesh(dust,dustMat));
  const ring=new Mesh(piecesOf([
    {shape:new RingGeometry(.875,.914,fine?62:31),turn:FLAT,color:"#efd1ea",glow:.22},
    {shape:new RingGeometry(.725,.742,fine?62:31),turn:FLAT,at:[0,.003,0],color:"#d1dbf3",glow:.23},
  ]),matte({rim:.24,gloss:.14}));
  root.name="Drowsy feather drift";
  plumes.forEach((p)=>p.frustumCulled=false);
  ring.material.transparent=true;
  ring.material.depthWrite=false;
  ring.frustumCulled=false;
  ring.renderOrder=2;
  root.add(...plumes,ring,...motes);
  return {
    root,
    frame(at:V3,heading:number,radius:number,time:number,land:number,fade:number,reduced:boolean,sleepers:readonly V3[]=[]){
      const slow=reduced?time*.29:time, scale=1-.86*fade;
      const floor=radius*(.91+.07*sin(slow*3.2));
      ring.position.set(at[0],.031,at[2]);
      ring.scale.setScalar(Math.max(.055,floor*scale));
      ring.visible=land>.031&&fade<.99;
      ring.material.opacity=.42*land*(1-fade);
      for(const [i,p] of plumes.entries()){
        const a=heading+i*2.39+slow*.78,b=slow*2.84+i*.93;
        const resting=land>0?sleepers[i]:undefined, origin=resting??at;
        const r=resting ? .31 : (.20+i*.17)*Math.max(.51,radius)*(.38+.62*land);
        const y=resting ? .88 : .23+i*.103;
        p.position.set(origin[0]+r*sin(a),origin[1]+y+sin(b)*(.128+land*.105),origin[2]+r*cos(a));
        p.rotation.set(.12+.76*sin(b*.69),a*.41,.54*sin(b*.81)-heading*.21);
        p.scale.setScalar((.69-i*.052)*scale*(.88+.12*land));
        p.visible=fade<.988;
      }
      for(const [i,p] of motes.entries()){
        const a=i*2.399+slow*1.88,d=i*.15;
        p.position.set(at[0]+radius*.53*sin(a),at[1]+.22+d+.17*cos(a),at[2]+radius*.53*cos(a));
        p.visible=land>0&&fade<.8;
        p.scale.setScalar((.035+i*.006)*scale*(.69+.24*sin(i+slow*3.54)));
      }
    },
    clear(){
      first.geometry.dispose();first.material.dispose();
      ring.geometry.dispose();ring.material.dispose();dust.dispose();dustMat.dispose();
      root.clear();
    },
  };
}
