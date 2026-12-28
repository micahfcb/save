/** Hand-cut stumps, shaded treehouse boards and pegged rails. */
import { BoxGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TubeGeometry, Vector3 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

type Point=readonly [number,number,number];
const BARK="#704533", ROUGH="#8e5138", IRON="#4c3941", CUT="#bc8050", SHAVE="#d0935b";
const SAP="#e2b274", LEATHER="#aa6951", PAINT="#739583", JADE="#50756e", LEAF="#bb694a", LANTERN="#ffd382";
const {sin,cos,PI}=Math;
const TAU=2*PI;
const curve=(p:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(p.map(q=>new Vector3(...q))),n,r,s);
const round=(p:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(p.map(q=>new Vector3(...q)),true),n,r,s,true);

function arch(low:boolean){
  const s=new Shape();
  s.moveTo(-1.53,0);s.lineTo(1.57,0);s.lineTo(1.55,2.07);s.quadraticCurveTo(1.48,2.64,1.07,3.15);
  s.quadraticCurveTo(.62,3.51,.18,3.55);s.quadraticCurveTo(-.38,3.59,-1.00,3.24);
  s.quadraticCurveTo(-1.58,2.89,-1.55,2.32);s.lineTo(-1.53,0);
  return new ExtrudeGeometry(s,{depth:.338,bevelEnabled:!low,bevelSegments:1,bevelSize:.062,bevelThickness:.061,curveSegments:low?3:7});
}

function leaf(low:boolean){
  const s=new Shape();
  s.moveTo(-.182,-.018);s.quadraticCurveTo(-.116,.116,.042,.118);
  s.quadraticCurveTo(.180,.088,.207,-.066);s.quadraticCurveTo(.056,-.083,-.039,-.064);
  s.quadraticCurveTo(-.127,-.044,-.182,-.018);
  return new ExtrudeGeometry(s,{depth:.036,bevelEnabled:!low,bevelSegments:1,bevelSize:.017,bevelThickness:.015,curveSegments:low?2:5});
}

export function joinery(spec:WorldSpec,low:boolean){
  const p:Piece[]=[];
  const box=new BoxGeometry(1,1,1);
  const drum=new CylinderGeometry(1,1,1,low?11:18);
  const rough=new CylinderGeometry(.873,1,1,low?11:18);
  const peg=new CylinderGeometry(1,1,1,low?4:10);
  const bevel=new SphereGeometry(1,low?5:10,low?3:7);
  const roof=new ConeGeometry(1,1,4);
  const board=arch(low), foliage=leaf(low);
  for(const [bone,s] of spec.solids.entries()){
    const item=(shape:Piece["shape"],at:Point,size:Piece["size"],color:string,turn?:Point,glow?:number)=>
      p.push({shape,at,size,color,turn,bone,glow});
    const line=(pts:Point[],r:number,color:string,n=16)=>{
      item(curve(pts,r,low?Math.max(4,Math.ceil(n*.42)):n,low?3:4),[0,0,0],1,color);
    };
    if(s.shape.kind==="round"){
      const r=s.shape.r,h=s.h;
      item(rough,[0,.669,0],[r,1.27,r],BARK, [0,bone*.41,0]);
      item(drum,[0,h-.125,0],[r*.908,.234,r*.908],CUT,[0,bone*.41,0]);
      item(drum,[0,h-.014,0],[r*.861,.027,r*.861],SHAVE,[0,bone*.41,0]);
      for(const scale of [.22,.39,.60,.774]){
        const points=Array.from({length:13},(_,i):Point=>{
          const a=TAU*i/13,rad=r*(scale+.023*sin(3*a+bone*.47)+.014*cos(a*5.0));
          return [rad*sin(a)+.076,h+.002,rad*cos(a)-.064];
        });
        item(round(points,.014,low?10:23,low?3:4),[0,0,0],1,scale>.61?BARK:ROUGH);
      }
      const n=low?6:15;
      for(let j=0;j<n;j++){
        const a=TAU*j/n, x=r*.90*sin(a),z=r*.90*cos(a);
        line([[x*1.047,.128,z*1.047],[x,.628,z],[x*.974,1.19,z*.975]],.025, j%3?ROUGH:IRON,8);
      }
      item(bevel,[r*.32,.21,r*.91],[.29,.099,.232],bone%2?SHAVE:LEAF);
      item(bevel,[r*.47,.35,r*.81],[.211,.089,.173],LEATHER);
    }else if(s.look==="wall"){
      if(bone%3!==2){
        item(board,[0,.400,-.23],1,bone%3===0?CUT:BARK);
        item(box,[0,.215,-.03],[3.55,.407,.878],IRON);
        item(box,[0,.437,.012],[3.45,.139,.844],ROUGH);
        line([[-1.33,.626,.188],[-1.36,1.66,.210],[-1.29,2.70,.205],[-.99,3.32,.221],[-.43,3.724,.204],
          [.211,3.85,.215],[.812,3.55,.205],[1.31,3.075,.208],[1.43,2.48,.205],[1.43,.666,.207]],.035,SAP,29);
        for(let j=0;j<11;j++){
          const x=(j-5)*.201;
          const y=2.70+.044*sin(j*1.4);
          const tilt=.013*cos(j*.63);
          line([[x,.71+.133*(j%3),.228],[x+tilt,1.391,.233],[x+.081,2.075,.229],[x+.057,y,.23]],.014,j%4?ROUGH:SAP,11);
        }
        const hole=new CylinderGeometry(1,1,1,low?20:29);
        item(hole,[-.324,2.66,.257],[.566,.074,.566],IRON,[PI/2,0,0]);
        for(const scale of [.511,.588,.643,.709]){
          const pts=Array.from({length:13},(_,i):Point=>{
            const a=TAU*i/13,r=scale+.021*sin(a*4+bone)+.016*cos(a*7);
            return [-.324+sin(a)*r,2.66+cos(a)*r,.332+.021*sin(a*.9)];
          });
          item(round(pts,.014,low?10:25,low?3:4),[0,0,0],1,scale<.57?PAINT:scale<.64?SAP:ROUGH);
        }
        item(box,[-.322,2.656,.306],[.097,.955,.075],JADE);
        item(box,[-.323,2.657,.308],[.952,.078,.075],PAINT);
        for(const u of [-1,1]){
          item(foliage,[u*1.005,.854,.312],1.20,u>0?LEAF:PAINT,[0,u*.15,u*.59]);
          item(peg,[u*1.218,1.063,.269],[.098,.070,.098],IRON,[PI/2,0,0]);
        }
      }else{
        item(box,[0,.246,0],[3.52,.472,.87],IRON);
        for(const x of [-1.53,-.54,.60,1.55]){
          item(rough,[x,1.295,-.005],[.141,2.48,.149],BARK,[0,0,x*.035]);
          item(bevel,[x*.958,2.546,-.014],[.188,.197,.179],CUT);
        }
        for(const [y,t] of [[.795,-.11],[1.49,.101],[2.119,-.034]]){
          item(box,[0,y,.065],[3.45,.233,.314],y<2?CUT:PAINT,[0,0,t]);
          for(let j=0;j<4;j++)item(peg,[(j-1.5)*.917,y+(j-1.5)*.11*t,.234],[.062,.068,.062],IRON,[PI/2,0,0]);
        }
        for(const x of [-1.07,1.02]){
          line([[x+.07,2.639,.03],[x,2.35,.193],[x-.03,2.036,.201]],.034,ROUGH,11);
          item(roof,[x-.03,1.991,.192],[.265,.183,.227],JADE,[0,PI/4,0]);
          item(drum,[x-.03,1.754,.193],[.186,.309,.188],LANTERN,undefined,.28);
          item(drum,[x-.03,1.579,.193],[.206,.063,.207],IRON);
        }
      }
    }else{
      const {w,d}=s.shape;
      item(box,[0,.226,0],[w,.432,d],IRON);
      item(box,[0,.765,-.018],[w*.91,.918,d*.83],BARK);
      item(box,[0,1.215,-.036],[w*.95,.172,d*.85],SHAVE);
      for(const x of [-1.17,-.46,.40,1.14])item(box,[x,.699,d*.431],[.151,.895,.083],PAINT,[0,0,.074*x]);
      for(const [x,y,z,r] of [[-.76,1.524,.08,.309],[.084,1.59,.11,.366],[.782,1.478,.044,.246],[-.35,2.02,-.02,.271]]){
        item(drum,[x,y,z],[r,.414,r],CUT,[PI/2,0,-.13]);
        item(drum,[x,y,z+.207],[r*.81,.017,r*.81],SAP,[PI/2,0,0]);
        item(bevel,[x-.04,y+.008,z+.216],[r*.26,r*.28,.017],ROUGH);
      }
    }
  }
  return fixtures(spec,p,.43,.24);
}
