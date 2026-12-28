/** A gummed stamp edge with airmail strips and an overlapping ink cancellation. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W=OPEN.w/2,H=OPEN.h/2;
const INK="#3e4d61", CREAM="#e7cba1", PAPER="#f0d8b0", KRAFT="#b48d63";
const CORAL="#a85a58", BLUE="#5c7684", WAX="#943f50", ROSE="#c77976";

function paperStrip(len:number,height:number,n:number){
  const s=new Shape();
  s.moveTo(-len/2,-height/2);s.lineTo(len/2,-height/2);s.lineTo(len/2,height/2);
  for(let i=0;i<n;i++){
    const x=len/2-(i+.5)*len/n;
    s.lineTo(x+.045,height/2);
    s.quadraticCurveTo(x+.035,height/2-.052,x,height/2-.061);
    s.quadraticCurveTo(x-.037,height/2-.049,x-.045,height/2);
  }
  s.lineTo(-len/2,height/2);s.closePath();
  return new ExtrudeGeometry(s,{depth:.040,curveSegments:3,bevelEnabled:true,
    bevelSize:.008,bevelThickness:.009,bevelSegments:1});
}

export function frame():BufferGeometry{
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),seal=new CylinderGeometry(.133,.131,.071,19);
  const postmark=new TorusGeometry(.106,.013,5,19,Math.PI*1.831);
  const trimH=paperStrip(OPEN.w+.638,.282,17),trimV=paperStrip(OPEN.h+.324,.264,12);
  const bar=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,a=0)=>
    p.push({shape:box,at:[x,y,z],size:[w,h,d],turn:[0,0,a],color});
  for(const s of [-1,1]){
    bar(0,s*(H+.166),.152,OPEN.w+.690,.333,.304,KRAFT);
    bar(s*(W+.175),0,.152,.353,OPEN.h,.304,KRAFT);
    p.push({shape:trimH,at:[0,s*(H+.183),.309],turn:[0,0,s>0?0:Math.PI],color:PAPER});
    p.push({shape:trimV,at:[s*(W+.181),0,.308],turn:[0,0,-s*Math.PI/2],color:CREAM});
    bar(0,s*(H+.040),.358,OPEN.w+.129,.064,.048,INK);
    bar(s*(W+.042),0,.358,.065,OPEN.h+.128,.048,INK);
    for(let j=-9;j<=9;j++){
      const i=j+9;
      bar(j*(W+.031)/10,s*(H+.149),.369,.108,.049,.018,i%2?BLUE:CORAL,-.24*s);
    }
    for(let j=-5;j<=5;j++){
      bar(s*(W+.147),j*(H+.075)/6,.368,.045,.086,.017,j%2?CORAL:BLUE,-.253*s);
    }
    const x=s*(W+.172),y=(s>0?-H:H)+(-s*.157);
    bar(x,y,.388,.226,.231,.031,s>0?CORAL:BLUE,-.21*s);
    bar(x+.013*s,y+.002,.407,.162,.166,.029,s>0?ROSE:CREAM,-.21*s);
    p.push({shape:postmark,at:[x-.016*s,y+.006,.433],size:s>0?1.08:.879,
      turn:[0,0,s*.40],color:s>0?WAX:INK,glow:.025});
  }
  p.push({shape:seal,at:[.323,-H-.176,.410],turn:[Math.PI/2,0,.165],color:WAX});
  p.push({shape:postmark,at:[.323,-H-.176,.461],size:.76,turn:[0,0,.54],color:ROSE});
  for(const [i,x] of [-.518,-.286,-.058].entries()){
    bar(x,-H-.224+.031*i,.393,.164,.018,.025,INK,.06*Math.sin(i));
  }
  return frameOf(p);
}
