/** Twine reels, sealed bundles and torn envelope collages on the existing solids. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Shape, TorusGeometry, TubeGeometry, Vector3 } from "three";
import type { V3, WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

const IVORY="#eacb9e", CREAM="#f2dab0", PAPER="#d7b482", KRAFT="#ab7e59", BROWN="#755843";
const SLATE="#536b75", NAVY="#344b60", TEAL="#678c88", CORAL="#b76760", WAX="#a34a53", PLUM="#694453";
const {sin,cos,PI}=Math;
const cord=(p:V3[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(p.map(v=>new Vector3(...v))),n,r,s);

function sheet(q:readonly (readonly [number,number])[],d:number,low:boolean,b=.021){
  const s=new Shape();
  for(const [i,[x,y]] of q.entries()){
    if(i===0)s.moveTo(x,y);else s.lineTo(x,y);
  }
  s.closePath();
  return new ExtrudeGeometry(s,{depth:d,curveSegments:1,bevelEnabled:!low&&b>0,
    bevelThickness:b,bevelSize:b,bevelSegments:low?1:2});
}

function torn(low:boolean){
  return sheet([[-1.72,.23],[-1.68,1.89],[-1.71,3.83],[-1.56,3.98],[-1.31,4.18],[-1.21,4.13],
    [-1.14,4.24],[-.79,4.21],[-.63,4.29],[-.27,4.22],[-.14,4.31],[.27,4.20],[.47,4.27],[.70,4.19],
    [.82,4.23],[1.14,4.12],[1.22,4.18],[1.657,3.98],[1.725,3.70],[1.730,.306],
    [1.349,.184],[.96,.239],[.46,.160],[.10,.221],[-.228,.177],[-.518,.225],[-.794,.176],[-1.122,.241]],
    .541,low,.039);
}

function label(low:boolean){
  const s=new Shape(),w=.775,h=.932;
  s.moveTo(-w/2,-h/2);
  let x=-w/2,y=-h/2;
  for(const [dx,dy,nx,ny,n] of [[w,0,0,1,4],[0,h,-1,0,5],[-w,0,0,-1,4],[0,-h,1,0,5]]){
    for(let j=0;j<n;j++){
      const u=(j+.25)/n,v=(j+.50)/n,z=(j+.75)/n;
      s.lineTo(x+dx*u,y+dy*u);
      s.quadraticCurveTo(x+dx*v+nx*.059,y+dy*v+ny*.059,x+dx*z,y+dy*z);
    }
    x+=dx;y+=dy;s.lineTo(x,y);
  }
  s.closePath();
  return new ExtrudeGeometry(s,{depth:.046,curveSegments:low?1:4,bevelEnabled:false});
}

export function stationery(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),round=new CylinderGeometry(1,1,1,low?12:20);
  const board=torn(low),stamp=label(low);
  const fold=sheet([[-1.479,0],[1.454,0],[.618,-.549],[.078,-.939],[-.081,-.962],[-.223,-.932]],.040,low,.007);
  const corner=sheet([[0,0],[.398,.139],[.419,.433],[.227,.257]],.022,low,.003);
  const wax=new CylinderGeometry(1,1,1,low?11:18);
  for(const [bone,s] of spec.solids.entries()){
    const add=(shape:Piece["shape"],at:V3,size:Piece["size"],color:string,turn?:V3,glow=0)=>
      p.push({shape,at,size,color,turn,bone,glow});
    const thread=(q:V3[],r:number,color:string,n=15)=>add(cord(q,r,low?Math.ceil(n*.38):n,low?3:5),[0,0,0],1,color);
    if(s.shape.kind==="round"){
      const {r}=s.shape;
      add(round,[0,.121,0],[r,.214,r],BROWN);
      add(round,[0,.783,0],[r*.895,1.201,r*.895],bone%2?KRAFT:PAPER);
      add(round,[0,1.397,0],[r,.171,r],bone%2?PLUM:SLATE);
      add(round,[0,1.481,0],[r*.929,.050,r*.929],PAPER);
      add(round,[0,1.510,0],[r*.388,.026,r*.388],WAX);
      add(round,[0,1.525,0],[r*.232,.025,r*.232],BROWN);
      const n=low?5:16;
      const strand=new CylinderGeometry(r*.902,r*.907,.031,low?10:23,1,true);
      for(let j=0;j<n;j++){
        const y=.267+.987*j/(n-1);
        add(strand,[0,y,0],1,j%3?KRAFT:CREAM,[.009*cos(j),0,0]);
      }
      for(const [j,a] of [.39,2.43,4.42].entries()){
        const x=r*.607*sin(a),z=r*.607*cos(a);
        add(box,[x,1.516,z],[.049,.028,.278],j%2?SLATE:PLUM,[0,a,0]);
      }
    }else if(s.look==="wall"){
      add(board,[0,.007,-.304],1,bone%2?BROWN:PLUM);
      add(box,[0,.176,0],[3.56,.346,.888],BROWN);
      add(board,[.011,.128,.192],[.906,.888,.176],bone%2?PAPER:KRAFT,[0,0,bone%2?.041:-.043]);
      add(box,[0,2.338,.330],[2.968,2.562,.132],bone%2?CREAM:IVORY,[0,0,bone%2?-.071:.067]);
      const lean=bone%2?-.071:.067;
      add(fold,[.008,3.557,.421],1,bone%2?IVORY:PAPER,[0,0,lean]);
      add(corner,[1.105,3.361,.477],[1,1,1],CREAM,[.248,.08,-.694]);
      add(wax,[.109,2.612,.476],[.187,.048,.172],WAX,[PI/2,0,.061]);
      add(wax,[.104,2.621,.511],[.119,.041,.112],CORAL,[PI/2,0,.068]);
      add(wax,[.092,2.629,.540],[.061,.026,.065],PLUM,[PI/2,0,.064]);

      const center:V3=[-.897,2.315,.442];
      const disk=new TorusGeometry(.367,.021,low?3:5,low?12:27,PI*1.86);
      add(disk,center,1,NAVY,[0,0,.37+lean]);
      add(disk,[center[0]+.013,center[1]-.006,center[2]+.009],.742,SLATE,[0,0,.53+lean]);
      for(const [i,y] of [2.172,2.279,2.384].entries()){
        thread([[-.588,y,.447],[-.433,y+.057,.453],[-.282,y+.031,.453],[-.121,y-.027,.450],[.018,y+.011,.459]],
          .022,i===0?SLATE:NAVY,10);
      }
      const red=bone%3!==1;
      add(stamp,[.880,3.128,.484],[1.071,1.118,1],red?CORAL:TEAL,[0,.04,-.158+lean]);
      add(box,[.890,3.132,.539],[.645,.748,.051],red?WAX:SLATE,[0,.04,-.158+lean]);
      add(corner,[.814,3.011,.579],[.549,.592,.371],CREAM,[0,0,.951]);
      add(corner,[.995,3.023,.575],[.527,.489,.364],PAPER,[0,0,1.413]);
      for(const [i,[x,w]] of [[-.46,.472],[-.36,.603],[-.21,.431]].entries()){
        add(box,[x,1.786-i*.136,.448],[w,.026,.029],i%2?SLATE:NAVY,[0,0,lean+.028*cos(i)]);
      }
      for(const side of [-1,1]){
        add(corner,[side*1.452,.768,.328],[.624,.803,.773],bone%2?CREAM:CORAL,[0,0,side*1.16]);
        add(box,[side*1.068,.622,.338],[.536,.114,.073],side>0?SLATE:CORAL,[0,0,-.24*side]);
      }
    }else{
      const {w,d}=s.shape;
      add(box,[0,.205,0],[w,.398,d],BROWN);
      add(box,[0,.665,-.017],[w*.959,.555,d*.956],KRAFT,[0,.03,0]);
      add(box,[.075,1.188,.012],[w*.868,.477,d*.917],bone%2?PAPER:IVORY,[0,-.064,0]);
      add(box,[-.093,1.667,-.035],[w*.815,.423,d*.781],PAPER,[0,.079,0]);
      add(box,[.03,2.096,.040],[w*.732,.366,d*.773],KRAFT,[0,-.055,0]);
      add(box,[-.060,2.470,-.008],[w*.699,.363,d*.693],bone%2?SLATE:CORAL,[0,.066,0]);
      add(box,[-.077,2.785,-.046],[w*.602,.241,d*.633],IVORY,[0,-.10,0]);
      for(const [i,y] of [.572,.741,1.156,1.280,1.628,1.738,2.096,2.463].entries()){
        const r=Math.max(.59,.963-.030*i);
        add(box,[0,y,d*.471*r],[w*.846-.079*i,.021,.031],i%2?PAPER:BROWN,[0,0,.021*cos(i)]);
      }
      const tie=[[-.36,.492,.923],[-.337,1.142,.903],[-.335,1.805,.807],[-.324,2.462,.722],[-.305,2.929,.532],
        [-.283,2.944,-.650],[-.267,2.600,-.752],[-.264,1.969,-.870],[-.250,.523,-.941]] as V3[];
      thread(tie,.040,PLUM,30);
      thread(tie.map(([x,y,z])=>[x+.687,y-.008,z+.016]),.037,BROWN,29);
      add(stamp,[.469,1.775,.807],.565,IVORY,[.119,.09,-.213]);
      add(wax,[.487,1.744,.857],[.119,.053,.099],WAX,[PI/2,0,-.213]);
    }
  }
  return fixtures(spec,p,.45,.22);
}
