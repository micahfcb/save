import { BoxGeometry,CylinderGeometry,IcosahedronGeometry,ConeGeometry,OctahedronGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

export function pines(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(),tube=new CylinderGeometry(1,1,1,low?8:10);
  const globe=new IcosahedronGeometry(1,0);
  const cone=new ConeGeometry(1,1,low?5:7);
  for(const [bone,s] of spec.solids.entries()){
    const wall=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0)=>
      p.push({bone,shape:box,at:[x,y,z],size:[w,h,d],color,turn:[0,0,angle]});
    const disc=(y:number,r:number,h:number,color:string,x=0,z=0)=>
      p.push({bone,shape:tube,at:[x,y,z],size:[r,h,r],color});
    const oval=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,glow=0)=>
      p.push({bone,shape:globe,at:[x,y,z],size:[w,h,d],color,glow});
    const blue="#37667f",white="#d6f7ff",ice="#66c7ef",warm="#f9764f",deep="#304267";
    if(s.shape.kind==="round"){
      // Shards of ice surround the blue bank. Twin colours mark the cut faces.
      for(let i=0;i<8;i++){
        const a=.7854*i;
        p.push({shape:new OctahedronGeometry(),bone,at:[1.29*Math.sin(a),.823,1.29*Math.cos(a)],
          size:[.324,.665,.313],turn:[.16,a,0],color:i%2?"#b695ff":"#66f6dc",glow:.057});
      }
      const r=s.shape.r;
      disc(.216,r,.466,deep);disc(.55,r*.945,.2,white);disc(.825,r,.4,blue);
      disc(1.089,r*.979,.191,warm);disc(1.246,r,.26,deep);disc(1.398,r*.851,.132,ice);
      disc(1.477,r*.466,.063,white);
    }else if(s.h>3.4){
      wall(0,.451,0,3.58,.9,.91,blue);wall(0,.854,0,3.59,.157,.962,white);
      for(let i=-1;i<=1;i++){
        const h=i?2.64:3.49;
        disc(1.184,.164,.895,deep,i*1.185);
        // Three skirts of snow on each conifer.
        for(let j=0;j<3;j++){
          const r=.851-.131*j,y=1.105+h*(.2+.232*j);
          p.push({bone,shape:cone,at:[1.182*i,y,0],size:[r,h*.501,r],color:j?"#248289":"#196276"});
          p.push({bone,shape:cone,at:[1.182*i,y+h*.066,0],size:[r*.93,h*.425,r*.93],color:white});
        }
      }
    }else{
      wall(0,.643,0,2.78,1.284,1.864,deep);
      wall(0,1.259,0,3,.196,2,white);
      for(const f of [-1,1]){
        oval(.686*f,1.859,0,.647,.66,.67,white);
        oval(f*.68,2.561,0,.47,.457,.482,white);
        disc(2.977,.456,.167,warm,f*.68);
        oval(f*.689,3.064,0,.346,.195,.366,warm);
        for(const d of [-1,1])oval(f*.68+d*.16,2.633,.435,.061,.063,.073,deep);
        oval(f*.682,2.541,.499,.112,.113,.215,"#f8a030");
      }
    }
  }
  return fixtures(spec,p,.38,.47);
}
