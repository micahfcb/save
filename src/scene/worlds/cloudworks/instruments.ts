/** Brushed-tin weather racks, gauge pipes and rubber-topped collecting drums. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

type Point=readonly [number,number,number];
const INK="#374b61", NAVY="#475f76", TIN="#758c99", CHROME="#b2c0c2";
const SLATE="#64869d", SKY="#9cbdce", COPPER="#ae8865", HONEY="#d3ad77", COTTON="#c6d3db";
const {sin,cos,PI}=Math;
const TAU=2*PI;
const tube=(p:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(p.map(v=>new Vector3(...v))),n,r,s);

function plate(low:boolean){
  const s=new Shape();
  s.moveTo(-1.55,.048);s.lineTo(1.55,.048);s.quadraticCurveTo(1.697,.061,1.715,.27);
  s.lineTo(1.638,3.536);s.quadraticCurveTo(1.610,3.758,1.483,3.958);
  s.lineTo(-1.457,3.949);s.quadraticCurveTo(-1.623,3.935,-1.649,3.759);
  s.lineTo(-1.724,.298);s.quadraticCurveTo(-1.711,.067,-1.55,.048);s.closePath();
  return new ExtrudeGeometry(s,{depth:.473,bevelEnabled:true,bevelSize:.055,bevelThickness:.052,bevelSegments:1,curveSegments:low?4:7});
}

export function instruments(spec:WorldSpec,low:boolean){
  const p:Piece[]=[];
  const body=plate(low);
  const box=new BoxGeometry(1,1,1);
  const orb=new SphereGeometry(1,low?7:13,low?5:9);
  const cap=new CylinderGeometry(1,1,1,low?14:22);
  const rolled=new CylinderGeometry(.985,1,1,low?14:22);
  const hoop=new TorusGeometry(1,.029,low?4:6,low?12:24);
  for(const [bone,s] of spec.solids.entries()){
    const add=(shape:Piece["shape"],at:Point,size:Piece["size"],color:string,turn?:Point,glow?:number)=>
      p.push({shape,at,size,color,turn,bone,glow});
    const pipe=(pts:Point[],r:number,color:string,n=17)=>{
      add(tube(pts,r,low?Math.ceil(n*.6):n,low?4:7),[0,0,0],1,color);
    };
    if(s.shape.kind==="round"){
      const r=s.shape.r,h=s.h;
      add(rolled,[0,.180,0],[r,.338,r],INK);
      add(cap,[0,.401,0],[r*.952,.153,r*.950],CHROME);
      add(cap,[0,.776,0],[r*.874,.600,r*.872],SLATE);
      add(cap,[0,h-.186,0],[r*.957,.227,r*.956],TIN);
      add(hoop,[0,h-.066,0],r*.891,CHROME,[-PI/2,0,0]);
      add(cap,[0,h-.026,0],[r*.855,.038,r*.858],SKY);
      add(hoop,[0,h+.004,0],r*.405,NAVY,[-PI/2,0,0]);
      for(let i=0;i<7;i++){
        const a=TAU*i/7;
        add(box,[r*.877*sin(a),.775,r*.875*cos(a)],[.099,.44,.041],i%2?INK:CHROME,[0,a,0]);
      }
    }else if(s.look==="wall"){
      add(body,[0,.133,-.349],1,TIN);
      add(box,[0,.281,-.022],[3.59,.533,.871],NAVY);
      add(box,[0,.495,.002],[3.53,.128,.856],CHROME);
      pipe([[-1.53,.69,.245],[-1.56,1.37,.245],[-1.52,3.39,.232],[-1.35,3.84,.214],[0,3.89,.219],[1.29,3.86,.212],[1.54,3.46,.226],[1.55,1.51,.237],[1.52,.67,.252]],
        .029,CHROME,28);
      for(const x of [-1.217,1.217]){
        for(const y of [.82,3.51])add(orb,[x,y,.242],[.057,.057,.026],COPPER);
      }
      if(bone%3!==2){
        const x=bone%2?.18:-.16,y=2.635;
        add(cap,[x,y,.295],[.938,.064,.939],INK,[PI/2,0,0]);
        add(cap,[x,y,.336],[.829,.037,.830],"#91aebe",[PI/2,0,0]);
        add(hoop,[x,y,.367],.845,CHROME);
        for(let j=0;j<13;j++){
          const a=-2.48+.403*j,dx=.705*sin(a),dy=.705*cos(a);
          add(box,[x+dx,y+dy,.365],[.034,j%4===0?.140:.090,.027],j%4?INK:COPPER,[0,0,-a]);
        }
        pipe([[x-.126,y-.219,.386],[x+.006,y+.013,.397],[x+.223,y+.501,.397]],.036,COPPER,10);
        add(orb,[x+.012,y+.007,.407],[.086,.081,.037],INK);
        add(box,[0,1.156,.237],[2.668,.299,.085],NAVY);
        for(let j=0;j<7;j++){
          add(box,[-1.072+j*.358,1.158,.285],[.118,.167,.028],j%3===0?SKY:SLATE);
        }
        pipe([[-1.29,.626,.271],[-1.327,1.29,.270],[-1.335,1.674,.278],[-.95,1.892,.267]],.081,COPPER);
        pipe([[1.29,.647,.275],[1.293,1.16,.271],[1.17,1.346,.275],[.886,1.356,.272]],.059,CHROME);
      }else{
        add(box,[0,2.48,.254],[2.63,2.136,.086],INK);
        add(box,[0,2.48,.305],[2.459,1.965,.018],SLATE);
        for(const x of [-.162,.163])add(box,[x,2.481,.325],[.034,2.014,.028],CHROME);
        add(box,[0,2.349,.326],[2.449,.052,.035],CHROME);
        for(let i=0;i<12;i++){
          const x=-1.08+(i%6)*.41,y=1.870+Math.floor(i/6)*.94+.109*sin(i*7.35);
          const lean=i%2?.074:.11;
          pipe([[x+.05,y-.089,.325],[x,y+.013,.329],[x-lean*.83,y+.20,.327]],.017,i%3?SKY:CHROME,6);
        }
        pipe([[-1.304,.625,.221],[-1.313,1.141,.242],[-1.136,1.389,.243],[.116,1.403,.244],[.759,1.402,.243],[1.277,1.595,.246]],.085,COPPER,19);
      }
    }else{
      const {w,d}=s.shape;
      add(box,[0,.29,0],[w,.559,d],INK);
      add(box,[0,.781,-.026],[w*.925,.431,d*.909],SLATE);
      add(box,[0,1.103,-.031],[w*.921,.191,d*.907],TIN);
      add(box,[0,1.222,-.025],[w*.939,.099,d*.930],CHROME);
      for(let j=0;j<7;j++){
        add(box,[-1.087+j*.359,.847,d*.427],[.202,.093,.043],INK);
      }
      for(const [x,y,z,r] of [[-.682,1.520,-.046,.400],[-.201,1.682,-.145,.501],[.423,1.672,-.009,.499],[.852,1.497,.072,.340]]){
        add(orb,[x,y,z],[r,r*.70,r*.78],COTTON,[.136,x*.19,.34]);
      }
      pipe([[-1.209,.648,d*.466],[-1.211,.716,d*.466],[.053,.721,d*.464],[1.244,.718,d*.452]],.037,COPPER,14);
      for(const x of [-.67,.672])add(cap,[x,1.46,-.568],[.128,.421,.129],NAVY);
    }
  }
  return fixtures(spec,p,.53,.33);
}
