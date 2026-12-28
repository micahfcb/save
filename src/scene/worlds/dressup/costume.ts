/** The framed friend, the display and the player wear the exact same costume.
 * Origin is the centre of the brim, clasp or bridge. Local front is +Z. */
import { BoxGeometry,CylinderGeometry,ExtrudeGeometry,Shape,SphereGeometry,TorusGeometry } from "three";
import { piecesOf,type Piece } from "../../bricks/pieces.ts";
const gold="#ffc638", cream="#fff3cb", plum="#472052";
function badge(points:number[][]){
  const path=new Shape();
  points.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath();
  return new ExtrudeGeometry(path,{depth:.022,bevelEnabled:false});
}
export function costume(slot:number,variant:number,fine:boolean){
  const n=fine?18:12,gem=new SphereGeometry(1,n,6);
  const a=variant===1,p:Piece[]=[];
  if(slot===0){
    const color=a?"#008e95":"#3651cb";
    p.push(
      {shape:new CylinderGeometry(.619,.592,.089,n),color},
      {shape:new CylinderGeometry(a?.433:.016,.383,a?.533:.831,n),at:[0,a?.27:.436,0],color},
      {shape:new CylinderGeometry(a?.419:.326,.411,.12,n),at:[0,.117,0],color:a?gold:cream},
      {shape:gem,at:[0,.113,.401],size:[.093,.098,.03],color:a?"#e73856":gold}
    );
    if(!a)p.push({shape:gem,at:[0,.878,0],size:.097,color:gold});
  }else if(slot===1){
    const cut=a?[[-.26,0],[-.56,-.87],[-.33,-1.05],[.33,-1.05],[.56,-.87],[.26,0]]:
      [[-.28,0],[-.58,-1.08],[-.24,-.867],[0,-1.19],[.24,-.867],[.58,-1.08],[.28,0]];
    const hem=badge(cut), cloth=a?"#f34545":"#5129a4";
    p.push({shape:hem,color:a?gold:cream},
      {shape:hem,at:[0,-.01,-.028],size:[.91,.923,1],color:cloth},
      {shape:hem,at:[0,-.01,.028],size:[.91,.923,1],color:cloth});
    const motif=badge(a?[[-.252,0],[-.15,.079],[-.031,-.03],[.161,.178],[.25,.09],[-.031,-.2]]:
      Array.from({length:10},(_,i)=>{const r=i%2?.14:.311;return [Math.sin(i*Math.PI/5)*r,Math.cos(i*Math.PI/5)*r];}));
    for(const s of [-1,1])p.push({shape:motif,at:[0,-.56,s*.064],turn:[0,s<0?Math.PI:0,0],color:a?cream:gold,glow:.11});
  }else{
    const color=a?gold:"#ff498e";
    p.push({shape:new BoxGeometry(.17,.061,.054),color:plum});
    for(const s of [-1,1]){
      p.push({shape:new TorusGeometry(.191,.046,6,n),at:[s*.247,0,0],size:[1,a?1:.71,1],turn:[0,0,s*.32],color,glow:.12},
        {shape:new BoxGeometry(.046,.052,.287),at:[s*.439,a?0:.061,-.139],color});
      if(!a)p.push({shape:badge([[s*.34,.162],[s*.555,.268],[s*.443,.016]]),color});
    }
  }
  return piecesOf(p);
}
