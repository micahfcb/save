import { BoxGeometry, CylinderGeometry, OctahedronGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

const ink="#321b30", wood="#762f26", gold="#f8bc4e", page="#ffdfa0";
const dye=["#922f45","#207767","#1e4460","#ae552b","#625495","#ac3332"];

export function stacks(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],tile=new BoxGeometry(),drum=new CylinderGeometry(1,1,1,low?10:20),diamond=new OctahedronGeometry();
  for(const [bone,s] of spec.solids.entries()){
    const add=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,shape:Piece["shape"]=tile,turn=0,glow=0)=>
      p.push({bone,shape,at:[x,y,z],size:[w,h,d],color,turn:[0,0,turn],glow});
    if(s.shape.kind==="round"){
      // Padded ink stamps, their round brass bases spring back.
      add(0,.22,0,1.39,.44,1.39,ink,drum);
      add(0,.462,0,1.36,.12,1.36,gold,drum);
      add(0,.91,0,1.267,.84,1.267,dye[bone%6],drum);
      add(0,1.338,0,1.365,.114,1.365,gold,drum);
      add(0,1.422,0,1.224,.102,1.224,wood,drum);
      add(0,1.48,0,.79,.09,.38,gold,diamond);
      add(0,1.482,0,.31,.096,.882,gold,diamond);
    }else if(s.h>3.5){
      // A gilt bookcase, each shelf has its own rhythm of spine widths.
      add(0,2.06,-.19,3.502,4.12,.441,ink);
      for(const x of [-1.708,1.708])add(x,2.18,0,.18,4.36,.99,wood);
      for(let n=0;n<3;n++){
        const base=.121+n*1.357;
        add(0,base,0,3.502,.177,.953,wood);
        add(0,base+.055,.478,3.484,.044,.044,gold);
        for(let j=0;j<6;j++){
          const h=.742+((n*2+bone+j*3)%7)*.069, x=(j-2.5)*.522;
          add(x,base+.087+h/2,.216,.49,h,.432,dye[(bone+j+2*n)%6]);
          if(!low||j%2===n%2)add(x,base+.29,.44,.391,.064,.044,page);
        }
      }
      add(0,4.137,0,3.715,.209,1.06,wood);
      add(0,4.264,0,3.646,.061,1.012,gold);
      add(0,4.177,.537,.4,.359,.13,gold,diamond);
    }else{
      for(let i=0;i<4;i++){
        const y=.37+i*.739;
        add(0,y,0,2.823,.592,1.924,page);
        const color=dye[(bone+i)%6];
        for(const d of [-1,1])add(0,y+d*.326,0,3.014,.088,2.012,color);
        add(-1.42,y,0,.181,.659,1.99,color);
        add(i%2?.713:-.183,y-.142,1.013,.31,.419,.071,color);
      }
    }
  }
  return fixtures(spec,p,.347,.27);
}
