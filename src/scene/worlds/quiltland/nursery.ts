/** Stacked cushion hills, scalloped crib bumpers, and soft bouncing hassocks. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

type At=readonly [number,number,number];
const SAGE="#85a69f",BLUE="#8a9aba",DUSK="#7d7896",PEACH="#d49a91",CREAM="#ead5b3";
const SAND="#caa67e",THREAD="#f6dcb5",PINK="#c98ca2",WOOD="#a97e74";
const {PI,sin,cos}=Math;
const tau=2*PI;
const tube=(points:At[],r:number,n:number,rib:number)=>new TubeGeometry(new CatmullRomCurve3(points.map(q=>new Vector3(...q))),n,r,rib);

export function nursery(spec:WorldSpec,low:boolean){
  const p:Piece[]=[];
  const cushion=new SphereGeometry(1,low?7:14,low?4:9);
  const button=new SphereGeometry(1,low?5:10,low?3:6);
  const roller=new CylinderGeometry(1,1,1,low?7:19);
  const block=new BoxGeometry(1,1,1);
  const loop=new TorusGeometry(1,.025,low?3:5,low?10:23);
  for(const [bone,s] of spec.solids.entries()){
    const add=(shape:Piece["shape"],at:At,size:Piece["size"],color:string,turn?:At)=>
      p.push({shape,at,size,color,turn,bone});
    if(s.shape.kind==="round"){
      const r=s.shape.r,h=s.h;
      const fabric=[BLUE,PEACH,SAGE,DUSK][bone%4];
      add(roller,[0,.19,0],[r*.86,.33,r*.86],DUSK);
      add(cushion,[0,.69,0],[r,.59,r],fabric);
      add(cushion,[0,1.112,0],[r*.877,.385,r*.877],fabric);
      add(loop,[0,.539,0],r*.975,THREAD,[-PI/2,0,0]);
      add(loop,[0,1.11,0],r*.902,CREAM,[-PI/2,0,0]);
      add(button,[0,h-.022,0],[.168,.030,.168],PINK);
      const n=low?6:16;
      for(let i=0;i<n;i++){
        const a=tau*i/n;
        add(button,[r*.694*sin(a),1.365,r*.694*cos(a)],[.024,.019,.024],THREAD);
      }
    }else if(s.look==="wall"&&(s.id==="wall-1"||s.id==="wall-2"||s.id==="wall-5")){
      add(block,[0,.28,-.045],[3.58,.54,.87],DUSK);
      add(block,[0,.53,-.045],[3.52,.13,.82],CREAM);
      for(const x of [-1.58,1.58]){
        add(roller,[x,1.96,-.27],[.104,3.72,.104],WOOD);
        add(button,[x,3.91,-.27],[.186,.190,.166],PEACH);
      }
      const panel=new Shape();
      panel.moveTo(-1.51,.01);panel.lineTo(1.51,.01);panel.lineTo(1.51,1.56);
      panel.quadraticCurveTo(1.20,2.21,.02,2.49);panel.quadraticCurveTo(-1.10,2.31,-1.51,1.57);panel.lineTo(-1.51,.01);
      const felt=new ExtrudeGeometry(panel,{
        depth:.295,bevelEnabled:!low,bevelSize:.092,bevelThickness:.086,bevelSegments:low?1:2,curveSegments:low?6:9,
      });
      add(felt,[0,.96,-.22],1,bone%2?PINK:SAGE);
      add(tube([[-1.48,2.48,.182],[-1.13,3.07,.178],[-.57,3.34,.176],[.02,3.422,.172],
        [.61,3.28,.177],[1.19,3.006,.18],[1.48,2.49,.184]],.030,low?8:24,low?3:5),[0,0,0],1,CREAM);
      for(const x of [-1.17,-.56,.03,.59,1.17]){
        add(cushion,[x,1.96,.01],[.567,.817,.276],bone%2?"#d9a6ac":"#a2bdb1");
        add(button,[x,1.89,.292],[.107,.088,.037],bone%2?DUSK:BLUE);
      }
      add(tube([[-1.48,.90,.153],[-.85,.79,.184],[0,.74,.187],[.85,.79,.184],[1.48,.90,.153]],.036,low?7:22,low?3:5),[0,0,0],1,CREAM);
      for(const y of [1.24,1.33]){
        const points=Array.from({length:9},(_,i)=>[-1.38+i*.345,y+.037*sin(i*.91),.239] as const);
        add(tube(points,.015,low?6:16,low?3:4),[0,0,0],1,THREAD);
      }
    }else if(s.look==="wall"){
      const height=.20+.10*(bone%3);
      add(cushion,[0,.64,-.041],[1.79,.64,.46],DUSK);
      add(cushion,[.02,1.22,-.044],[1.72,.76,.46],BLUE);
      add(cushion,[-.98,1.86,-.067],[.80,.93,.46],BLUE);
      add(cushion,[.72,2.14,-.1],[.89,1.02,.45],SAGE);
      add(cushion,[-.23,2.62+height,-.04],[.97,1.08,.44],SAGE);
      add(cushion,[-.32,2.91+height,.015],[.78,.78,.374],CREAM);
      add(cushion,[.43,2.34,.097],[.68,.62,.364],CREAM);
      add(cushion,[-.88,2.19,.11],[.67,.56,.327],CREAM);
      for(let y=0;y<3;y++){
        const points=Array.from({length:8},(_,i)=>[-1.48+i*.427,.78+y*.39+.11*sin(i*.9+y*.7),.401] as const);
        add(tube(points,.021,low?6:16,low?3:4),[0,0,0],1,y===0?DUSK:THREAD);
      }
    }else{
      const {w,d}=s.shape;
      add(block,[0,.243,0],[w,.463,d],DUSK);
      add(cushion,[0,.687,.04],[w*.493,.428,d*.46],PEACH);
      add(cushion,[.116,1.20,-.03],[w*.439,.411,d*.442],SAND,[0,.30,.09]);
      add(cushion,[-.12,1.633,.006],[w*.403,.331,d*.423],CREAM,[0,-.23,-.13]);
      add(cushion,[-.22,2.05,.006],[w*.305,.321,d*.315],BLUE,[0,.16,.11]);
      for(const [y, r, color] of [[.685,1.35,THREAD],[1.20,1.23,CREAM],[1.63,1.14,PEACH]] as const){
        add(loop,[0,y,.038],[r,r*.64,1],color,[-PI/2,0,0]);
      }
    }
  }
  return fixtures(spec,p,.38,.13);
}
