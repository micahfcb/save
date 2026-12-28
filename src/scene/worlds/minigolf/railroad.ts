/** The wooden structures at the edge of the train set share the collision solids' pivots. */
import { BoxGeometry, PlaneGeometry, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry, Shape } from "three";
import type { V3, WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

const PINE="#bd945f", PALE="#e0ba82", CREAM="#efce9d", PLANK="#98714e";
const RED="#a0554b", RUST="#80483e", RAIL="#5d4b3a", OCHRE="#cf9c4f", BRASS="#c28c50";
const JADE="#52775c", GREEN="#6e8c64", LEAF="#82965d", FELT="#9ba56c", SLATE="#58747a";
const {sin,cos,PI}=Math;

function shedFace(){
  const s=new Shape();
  s.moveTo(-1.758,0);s.lineTo(1.758,0);s.lineTo(1.758,3.576);
  s.lineTo(0,4.398);s.lineTo(-1.758,3.576);s.closePath();
  return new ExtrudeGeometry(s,{depth:.710,bevelEnabled:false});
}

export function railroad(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(1,1,1);
  const post=new CylinderGeometry(1,1,1,low?8:15);
  const ring=new CylinderGeometry(1,1,1,low?9:22);
  const tree=new IcosahedronGeometry(1,low?0:1);
  const panel=shedFace(),front=new PlaneGeometry(),back=new PlaneGeometry().rotateY(PI);
  for(const [bone,solid] of spec.solids.entries()){
    const add=(shape:Piece["shape"],at:V3,size:Piece["size"],color:string,turn?:V3)=>{
      // Windows and trim are only seen from outside the shed.
      if(low&&shape===box&&typeof size==="object"&&Math.abs(at[2])>.37&&size[2]<.18&&!turn?.[1]){
        const dir=Math.sign(at[2]);
        p.push({shape:dir>0?front:back,at:[at[0],at[1],at[2]+dir*size[2]/2],size,color,turn,bone});
      }else p.push({shape,at,size,color,turn,bone});
    };
    if(solid.shape.kind==="round"){
      const {r}=solid.shape,{h}=solid;
      add(post,[0,h*.5,0],[r*.969,h,r*.969],PLANK);
      const cuts=low?10:18;
      for(let i=0;i<cuts;i++){
        const a=2*PI*i/cuts;
        add(box,[r*.981*sin(a),.694,r*.981*cos(a)],[.053,1.233,.044],i%3?RAIL:PINE,[0,a,.028*sin(i)]);
      }
      for(const y of [.183,1.182]){
        add(ring,[0,y,0],[r,.143,r],y<1?RAIL:JADE);
        add(ring,[0,y+.072,0],[r*.993,.036,r*.993],y<1?PINE:GREEN);
      }
      add(ring,[0,h-.050,0],[r*.931,.099,r*.931],bone%2?LEAF:JADE);
      add(ring,[0,h+.001,0],[r*.641,.015,r*.641],bone%2?FELT:GREEN);
      add(ring,[0,h+.011,0],[r*.131,.018,r*.131],bone%2?OCHRE:PINE);
    }else if(solid.look==="wall"){
      add(panel,[0,0,-.357],1,bone%2?PALE:PINE);
      add(box,[0,.179,0],[3.58,.353,.868],RAIL);
      for(const [i,y] of [.438, .832,1.228,1.618,2.014,2.407,2.808,3.195].entries()){
        add(box,[0,y,0],[3.496,.038,.804],i%4===1?PALE:PLANK);
      }
      for(const z of [-.407,.408]){
        for(const x of [-1.636,1.636]){
          add(box,[x,1.954,z],[.140,3.183,.097],JADE);
          add(box,[x,3.271,z],[.178,.104,.113],GREEN);
        }
        add(box,[0,1.153,z],[3.252,.115,.099],JADE);
        add(box,[0,3.176,z],[3.277,.126,.106],JADE);
      }
      for(const [j,x] of [-.991,0,.991].entries()){
        const w=j===1?.734:.666,y=j===1?2.078:2.209;
        for(const z of [-.410,.412]){
          add(box,[x,y,z],[w+.115,1.17,.108],RAIL);
          add(box,[x,y+.016,z*1.18],[w,.991,.042],j===1?JADE:SLATE);
          add(box,[x,y+.016,z*1.237],[.055,.994,.048],CREAM);
          add(box,[x,y+.018,z*1.237],[w,.045,.048],CREAM);
          add(box,[x,y-.509,z*1.235],[w+.15,.092,.167],j===1?RUST:JADE);
        }
      }
      for(const side of [-1,1]){
        const a=.437;
        add(box,[side*.899,3.998,0],[1.987,.104,.896],RED,[0,0,-side*a]);
        for(let j=0;j<4;j++){
          const x=.219+j*.422;
          add(box,[side*x,4.425-x*.468,0],[.100,.063,.895],j%2?RUST:PINE,[0,0,-side*a]);
        }
        for(const z of [-.424,.425]){
          add(box,[side*.891,3.996,z],[1.970,.106,.069],RUST,[0,0,-side*a]);
        }
      }
      add(box,[0,4.391,0],[.126,.066,.896],RUST);
      const stem=bone%2?JADE:RED;
      for(const z of [-.422,.423]){
        add(box,[0,3.512,z],[.783,.289,.059],stem);
        for(const x of [-.232,0,.232]){
          add(box,[x,3.515,z*1.075],[.095,.066,.032],CREAM);
        }
      }
    }else{
      const {w,d}=solid.shape;
      add(box,[0,.198,0],[w,.355,d],RAIL);
      add(box,[0,.552,0],[w*.958,.459,d*.969],RUST);
      add(box,[0,1.066,0],[w*.929,.613,d*.901],PALE);
      add(box,[0,1.371,0],[w*.990,.109,d*.976],JADE);
      for(const z of [-.438*d,.438*d]){
        add(box,[0,.848,z],[w*.924,.112,.133],JADE);
        add(box,[0,1.155,z],[w*.933,.056,.140],CREAM);
        for(const x of [-1.12,-.544,.558,1.12]){
          add(box,[x,1.067,z*1.09],[.091,.583,.148],JADE);
        }
        for(const x of [-.94,.94]){
          add(post,[x,.299,z],[.265,.130,.265],turnWheel(x,z),[PI/2,0,0]);
          add(post,[x,.299,z*1.09],[.089,.113,.089],OCHRE,[PI/2,0,0]);
        }
      }
      for(const [i,[x,y,z]] of [[-.984,1.687,.239],[-.66,1.816,-.239],[-.322,1.802,.061],
        [.029,2.011,-.184],[.435,1.826,.271],[.744,1.887,-.170],[1.031,1.717,.302]].entries()){
        add(tree,[x,y,z],[.66,.89+.210*cos(i*.72),.625],i%3===0?FELT:i%2?GREEN:LEAF,[0,i*.622,-.387]);
      }
    }
  }
  return fixtures(spec,p,.49,.24);
}

const turnWheel=(x:number,z:number)=>x*z<0?SLATE:RAIL;

/** A parked tinplate engine and tender stay beyond the arena rim. */
export function engine(low:boolean):Piece[]{
  const p:Piece[]=[],box=new BoxGeometry(1,1,1);
  const round=new CylinderGeometry(1,1,1,low?7:19);
  const boiler=round.clone().rotateX(PI/2),wheel=round.clone().rotateZ(-PI/2);
  const a=-2.105,yaw=a+PI/2,r=22.869,c=cos(yaw),s=sin(yaw);
  const add=(shape:Piece["shape"],at:V3,size:V3,color:string)=>{
    const [x,y,z]=at;
    p.push({shape,at:[r*sin(a)+c*x+s*z,y,r*cos(a)-s*x+c*z],size,turn:[0,yaw,0],color});
  };
  add(box,[0,.411,.18],[.808,.195,2.623],RUST);
  add(box,[0,.539,.104],[.822,.099,2.382],PALE);
  add(boiler,[0,.825,.316],[.335,.335,1.491],RED);
  add(boiler,[0,.825,1.084],[.333,.333,.112],RAIL);
  add(boiler,[0,.829,1.155],[.255,.253,.058],BRASS);
  add(boiler,[0,.830,1.191],[.166,.166,.041],RAIL);
  for(const z of [.038,.758])add(boiler,[0,.827,z],[.347,.344,.068],PINE);

  add(box,[0,.886,-.825],[.751,.639,.720],JADE);
  add(box,[0,1.252,-.825],[.867,.132,.846],RAIL);
  add(box,[0,1.351,-.825],[.747,.082,.681],RED);
  for(const x of [-.386,.386]){
    add(box,[x,.998,-.823],[.048,.278,.386],PALE);
    add(box,[x*1.066,1.002,-.823],[.043,.190,.276],SLATE);
    add(box,[x*1.096,1.004,-.823],[.040,.193,.035],CREAM);
    add(box,[x,.311,.236],[.058,.079,1.203],PINE);
  }
  add(round,[0,1.300,.749],[.118,.377,.118],RAIL);
  add(round,[0,1.458,.749],[.176,.079,.176],OCHRE);
  add(round,[0,1.174,.325],[.122,.148,.122],OCHRE);
  add(box,[0,.367,1.377],[.799,.282,.159],RED);
  add(box,[0,.493,1.464],[.464,.067,.086],CREAM);
  add(box,[0,.427,-1.361],[.148,.116,.391],RAIL);
  add(box,[0,.578,-2.277],[.764,.512,1.644],JADE);
  add(box,[0,.869,-2.277],[.802,.112,1.665],RUST);
  add(box,[0,.933,-2.280],[.644,.072,1.408],RAIL);
  add(box,[0,.242,-2.277],[.783,.126,1.591],PINE);
  for(const x of [-.433,.433])for(const z of [-2.779,-1.801,-.740,.170,.934]){
    const d=z< -1.5?.175:.232;
    add(wheel,[x,.277,z],[.101,d,d],RAIL);
    add(wheel,[x*1.118,.277,z],[.038,d*.53,d*.53],OCHRE);
  }
  return p;
}

