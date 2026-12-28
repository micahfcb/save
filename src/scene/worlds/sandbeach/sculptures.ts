/** Sandstone faces and large shells molded around the old obstacle pivots. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry, LatheGeometry, Shape, Vector2 } from "three";
import type { V3, WorldSpec } from "../../../contract.ts";
import { scallop } from "../../bosses/sultan/model.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

const GOLD="#c59667", WET="#9c7056", WARM="#d3a477", PALE="#e6bc8c", CREAM="#eed4ac";
const PINK="#dfa599", ROSE="#bb746f", SEA="#79988e", JADE="#587c74", VIOLET="#8b676e";
const {sin,cos,PI}=Math;

function dune(low:boolean){
  const s=new Shape();
  s.moveTo(-1.74,.075);s.lineTo(1.76,.087);s.lineTo(1.669,.884);s.lineTo(1.565,2.15);
  s.quadraticCurveTo(1.527,3.458,1.217,3.892);s.lineTo(.788,4.147);s.lineTo(.498,4.312);
  s.lineTo(.295,4.247);s.lineTo(.081,4.334);s.lineTo(-.236,4.163);s.lineTo(-.471,4.210);
  s.quadraticCurveTo(-.738,4.058,-1.183,3.936);s.lineTo(-1.484,3.576);
  s.lineTo(-1.629,2.685);s.lineTo(-1.709,1.751);s.closePath();
  return new ExtrudeGeometry(s,{depth:.621,curveSegments:low?3:6,bevelEnabled:true,
    bevelSize:.066,bevelThickness:.068,bevelSegments:low?1:2});
}

function bedding(low:boolean){
  const s=new Shape();
  s.moveTo(-1.56,-.096);s.quadraticCurveTo(-.898,-.058,-.337,-.10);
  s.quadraticCurveTo(.242,-.136,.805,-.075);s.lineTo(1.588,-.11);
  s.lineTo(1.480,.102);s.quadraticCurveTo(.969,.151,.434,.107);
  s.quadraticCurveTo(-.401,.047,-.896,.091);s.lineTo(-1.544,.071);s.closePath();
  return new ExtrudeGeometry(s,{depth:.082,curveSegments:low?3:5,bevelEnabled:false});
}

export function beachSculptures(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),disc=new CylinderGeometry(1,1,1,low?13:22);
  const cliff=dune(low),stratum=bedding(low),shell=scallop(!low),stone=new IcosahedronGeometry(1,low?0:1);
  const mound=new LatheGeometry([[0,.033],[.973,.033],[1,.131],[.971,.301],[.923,.531],[.844,.745],
    [.815,1.014],[.763,1.18],[.689,1.202],[.585,1.31],[.30,1.364],[0,1.372]]
    .map(([x,y])=>new Vector2(x,y)),low?20:34);
  for(const [bone,s] of spec.solids.entries()){
    const add=(shape:Piece["shape"],at:V3,size:Piece["size"],color:string,turn?:V3)=>
      p.push({shape,at,size,color,turn,bone});
    if(s.shape.kind==="round"){
      const {r}=s.shape;
      add(mound,[0,0,0],[r,1,r],bone%2?GOLD:WARM);
      add(disc,[0,.121,0],[r*.985,.178,r*.983],WET);
      add(disc,[0,1.199,0],[r*.741,.147,r*.756],PALE);
      for(const [i,a] of [.20,1.27,2.31,3.37,4.40,5.51].entries()){
        const x=r*.539*sin(a),z=r*.541*cos(a);
        add(shell,[x,1.303,z],[.465,.543,.416],i%3===0?JADE:i%3===1?ROSE:CREAM,[-.825,a,.424*sin(i)]);
      }
      for(const [i,a] of [.13,1.66,3.19,4.67].entries()){
        add(stone,[r*.802*sin(a),.349,r*.805*cos(a)],[.320,.298,.294],i%2?WARM:WET,[0,a,.184]);
      }
      add(stone,[.043,1.345,.013],[.215,.145,.187],bone%2?ROSE:SEA,[0,.616,-.15]);
    }else if(s.look==="wall"){
      add(cliff,[0,-.013,-.315],1,bone%2?WARM:GOLD);
      add(box,[0,.180,0],[3.55,.328,.897],WET);
      for(const [i,y] of [.454,.814,1.205,1.608,2.029,2.528,3.064].entries()){
        const x=.075*sin(i*.982+bone),k=1-.049*i;
        add(stratum,[x,y,.318],[k,1.03,1],i%4===1?PALE:i%4===2?WET:GOLD,[0,0,.029*sin(i)]);
      }
      if(bone%3===1){
        add(stone,[.061,2.653,.360],[.956,1.145,.172],ROSE,[0,.12,.095]);
        add(shell,[.05,2.655,.558],[1.429,1.382,.813],CREAM,[-.057,-.043,.105]);
        add(shell,[-.905,1.10,.48],[.516,.562,.531],JADE,[.107,.102,-.380]);
        add(shell,[.802,1.230,.443],[.348,.488,.388],PINK,[.093,-.134,.400]);
      }else{
        for(const [i,[x,y,a]] of [[-.821,2.462,.364],[.086,3.143,-.132],[.781,1.806,-.379]].entries()){
          const k=i===1?.893:.789;
          add(stone,[x,y,.338],[k*.665,k*.557,.207],i%2===0?VIOLET:WET,[.07,.04,a]);
          add(shell,[x,y,.568],[k,k,.55],i===1?CREAM:i===0?PINK:SEA,[.04,0,a]);
        }
      }
      for(const side of [-1,1]){
        add(stone,[side*1.339,.543,.243],[.383,.351,.244],side>0?PALE:WET,[.16,.152,side*.256]);
        add(stone,[side*.899,.273,.422],[.192,.131,.138],side<0?ROSE:SEA,[0,0,side*.683]);
      }
    }else{
      const {w,d}=s.shape;
      add(box,[0,.144,0],[w,.267,d],WET);
      add(stone,[.020,1.090,-.046],[w*.515,1.129,d*.510],GOLD,[0,.053,.161]);
      add(stone,[.394,1.742,-.144],[w*.312,.984,d*.423],WARM,[0,.239,-.481]);
      add(stone,[-.721,1.489,.062],[w*.296,.868,d*.383],PALE,[.046,-.291,.421]);
      add(stone,[.132,2.607,-.145],[.72,.382,.63],PALE,[0,.67,.391]);
      add(shell,[.223,1.496,.797],[1.098,1.326,.754],CREAM,[.266,.122,.245]);
      add(shell,[-.886,.725,.759],[.679,.821,.538],PINK,[.197,-.161,-.256]);
      add(shell,[.794,.609,.700],[.759,.707,.571],SEA,[-.179,-.06,.461]);
      for(const x of [-1.087,-.468,.526,1.125])add(stone,[x,.275,.857],[.19,.151,.17],x<0?WARM:VIOLET);
    }
  }
  return fixtures(spec,p,.44,.13);
}
