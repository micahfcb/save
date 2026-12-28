import { PlaneGeometry, BoxGeometry, CylinderGeometry, OctahedronGeometry } from "three";
import type {WorldSpec} from "../../../contract.ts";
import type {Piece} from "../../bricks/pieces.ts";
import {fixtures} from "../arena.ts";

export function newsstands(spec:WorldSpec,low:boolean){
 const p:Piece[]=[],box=new BoxGeometry(),flat=new PlaneGeometry(),drum=new CylinderGeometry(1,1,1,low?9:20),band=low?new CylinderGeometry(1,1,1,9,1,true):drum,stone=new OctahedronGeometry(1);
 const ink="#172a34",edge="#0b1822",page="#f4e5ba",tan="#c89c6a",teal="#35727a",brick="#ac4928",lit="#ffc859";
 for(const [bone,s] of spec.solids.entries()){
   const cut=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0,shape:Piece["shape"]=box,glow=0)=>
     p.push({bone,shape:low&&shape===box&&d<.115?flat:shape,at:[x,y,z+(low&&shape===box&&d<.115?d*.5:0)],size:[w,h,d],turn:[0,0,angle],color,glow});
   if(s.shape.kind==="round"){
     // Spooled rolls of newsprint, with ink rings and a square of loose paper.
     cut(0,.72,0,1.371,1.44,1.371,edge,0,drum);
     for(let i=0;i<(low?4:7);i++)cut(0,.26+i*(low?.281:.159),0,1.382,.124,1.382,i%2?tan:page,0,band);
     cut(0,1.45,0,1.291,.118,1.291,page,0,drum);
     for(let i=0;i<(low?3:5);i++)cut(0,1.512+i*.006,0,1.087-i*.16,.009,1.087-i*.16,i%2?page:ink,0,drum);
   }else if(s.h>3.35){
     cut(0,1.837,0,3.53,3.69,.716,ink);
     cut(.388,1.91,.365,2.451,2.932,.111,tan);
     cut(.388,1.968,.448,2.198,2.624,.058,page);
     cut(.378,2.911,.497,1.943,.32,.05,edge);
     cut(.389,2.581,.51,1.912,.047,.055,brick);
     cut(-.052,1.874,.488,.98,1.042,.073,teal);
     cut(-.023,1.926,.549,.446,.429,.053,lit,0,stone);
     for(let j=0;j<9;j++)cut(.982,2.288-j*.154,.512,j%3?.682:.53,.054,.051,ink);
     for(let j=0;j<3;j++)cut(.347,1.208-.189*j,.512,1.73-j*.13,.059,.05,edge);
     cut(0,3.528,0,3.775,.3,.907,brick);
     for(let j=-4;j<=4;j++)cut(j*.391,3.339,.446,.382,.288,.23,j%2?tan:page);
     cut(-1.27,2.007,.46,.181,4.02,.234,edge);
     cut(-1.27,3.567,.51,.806,1.077,.696,ink);
     cut(-1.27,3.567,.552,.67,.858,.756,lit,0,box,.33);
     cut(-1.27,3.571,.944,.055,.91,.05,edge);
     cut(-1.27,4.124,.55,.593,.371,.493,ink,0,stone);
   }else{
     cut(0,1.489,0,2.909,2.978,1.978,edge);
     for(let j=0;j<9;j++){
       cut(0,.365+.284*j,0,2.982,.257,2.041,j%3?tan:page,.009*(j%3-1));
     }
     for(const x of [-.783,.783])cut(x,1.492,0,.124,3.022,2.144,ink);
   }
 }
 return fixtures(spec,p,.22,.074);
}
