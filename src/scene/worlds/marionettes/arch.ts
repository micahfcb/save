/** Painted wings above the prison door. All scenery is behind the playable circle. */
import { BoxGeometry, CylinderGeometry, Mesh, OctahedronGeometry, SphereGeometry } from "three";
import { matte,piecesOf,type Piece } from "../../bricks/pieces.ts";
import { panorama } from "../panorama.ts";

export function theatre(low:boolean,ground:string,horizon:string){
  const land=panorama("Puppet Stage",ground,horizon);
  const p:Piece[]=[],box=new BoxGeometry(),globe=new SphereGeometry(1,low?8:12,low?5:8),pipe=new CylinderGeometry(1,1,1,low?8:14);
  const red="#a50c38",ruby="#e43044",shade="#391632",gold="#f39e31",bulb="#ffedb8";
  const post=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,shape:Piece["shape"]=box,glow=0,turn=0)=>
    p.push({shape,at:[x,y,z],size:[w,h,d],turn:[0,0,turn],color,glow});
  for(const s of [-1,1]){
    post(15*s,6,-21,16,12,.8,shade);
    for(let i=0;i<13;i++){
      const x=s*(7+i*1.23),z=-20.32;
      post(x,5.2,z,.8,10.4,.69,i%2?red:ruby,pipe);
      post(x,1.2,z,.815,.31,.711,gold,pipe);
      post(x,9.8,z+.5,1.6,1.82,.8,red,globe);
      post(x,8.62,z+1.08,.26,.36,.19,gold,globe);
    }
    post(s*6.76,4.87,-19.1,1.13,9.74,1.08,shade);
    for(const j of [-1,1])post(s*6.76+j*.474,4.87,-18.54,.158,9.74,.14,gold);
    for(let i=0;i<10;i++)post(s*6.76,.51+i*.91,-18.54,.157,.157,.162,bulb,globe,.53);
    for(const y of [.43,9.36])post(s*6.76,y,-19.1,1.6,.67,1.6,gold);
    for(let i=0;i<8;i++)post(s*(.71+.711*i),9.62,-18.73,.138,.137,.166,bulb,globe,.52);
    for(let i=0;i<6;i++)post(s*(.82+.94*i),10.7+.15*Math.cos(i*1.2),-19,.74,1.05,.5,i%2?red:ruby,globe);
  }
  post(0,10,-19.7,15.5,1.4,1.5,shade);
  post(0,9.25,-19.7,16,.155,1.67,gold);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    post(Math.cos(a)*1.26,10.51+Math.sin(a)*1.26,-18.37,.64,.27,.21,gold,new OctahedronGeometry(1),0,a);
  }
  post(0,10.51,-18.27,1.18,1.18,.34,gold,globe);
  post(0,10.51,-18.12,1.04,1.04,.34,shade,globe);
  for(const s of [-1,1])post(0,10.51,-17.78,1.52,.17,.155,bulb,box,.18,s*.68);
  const arch=new Mesh(piecesOf(p),matte({rim:.28,gloss:.22}));
  land.floor.add(arch);
  return {...land,dispose(){arch.geometry.dispose();arch.material.dispose();land.dispose();}};
}
