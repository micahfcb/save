/** Steel drawings on folded plates, red tool chests, and turned metal drums. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Path, Shape, TorusGeometry, Vector2 } from "three";
import type { V3, WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

const NAVY="#263f60", INK="#27364e", BLUE="#46788f", SLATE="#658493";
const SILVER="#a7c4c8", LINE="#c0d6d7", CYAN="#78bac4", SOLDER="#cd9677", STEEL="#82a8b4";
const RED="#a7474d", RUST="#733746", PETAL="#cc6a64";
const {sin,cos,PI}=Math;

function board(low:boolean){
  const s=new Shape();
  s.moveTo(-1.722,.104);s.lineTo(1.727,.104);s.lineTo(1.722,3.918);
  s.lineTo(1.411,4.235);s.lineTo(-1.372,4.235);s.lineTo(-1.725,3.939);s.closePath();
  return new ExtrudeGeometry(s,{depth:.669,curveSegments:1,bevelEnabled:!low,bevelSize:.066,
    bevelThickness:.062,bevelSegments:low?1:2});
}

function spanner(low:boolean){
  const s=new Shape();
  s.moveTo(-.216,-.958);s.lineTo(-.200,.321);s.lineTo(-.417,.574);
  s.lineTo(-.460,.870);s.lineTo(-.253,1.169);s.lineTo(-.163,.993);s.lineTo(-.216,.809);
  s.lineTo(-.103,.658);s.lineTo(.101,.659);s.lineTo(.223,.807);s.lineTo(.168,.981);
  s.lineTo(.231,1.161);s.lineTo(.451,.885);s.lineTo(.417,.572);s.lineTo(.192,.322);
  s.lineTo(.214,-.958);s.quadraticCurveTo(.198,-1.239,0,-1.268);
  s.quadraticCurveTo(-.195,-1.245,-.216,-.958);s.closePath();
  const bore=new Path();bore.absarc(0,-1.032,.115,0,PI*2,true);
  s.holes.push(bore);
  return new ExtrudeGeometry(s,{depth:.051,curveSegments:low?4:6,bevelEnabled:!low,bevelSize:.023,
    bevelThickness:.019,bevelSegments:low?1:2});
}

function caliper(low:boolean){
  const s=new Shape();
  s.moveTo(-.772,-1.251);s.lineTo(-.885,-1.045);s.lineTo(-.160,-.033);
  s.lineTo(-.256,.935);s.lineTo(-.079,1.220);s.lineTo(.032,.922);s.lineTo(.045,.403);
  s.lineTo(.208,.354);s.lineTo(.415,1.193);s.lineTo(.603,1.151);s.lineTo(.710,.935);s.lineTo(.378,.001);
  s.lineTo(.765,-.988);s.lineTo(.674,-1.249);s.lineTo(.283,-.672);s.lineTo(.082,-.322);
  s.lineTo(-.492,-1.022);s.closePath();
  return new ExtrudeGeometry(s,{depth:.054,curveSegments:1,bevelEnabled:!low,bevelSize:.021,
    bevelThickness:.021,bevelSegments:low?1:2});
}

export function machineShop(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(1,1,1), round=new CylinderGeometry(1,1,1,low?12:19);
  const peg=new CylinderGeometry(1,1,1,6),back=board(low),wrench=spanner(low),gauge=caliper(low);
  const seal=new TorusGeometry(1,.043,low?3:6,low?12:28);
  const drum=new LatheGeometry([[0,.037],[.958,.037],[1,.109],[1,.236],[.915,.325],[.898,1.166],
    [1,1.295],[1,1.414],[.925,1.464],[.713,1.464],[.656,1.389],[.649,1.240],[0,1.228]]
    .map(([x,y])=>new Vector2(x,y)),low?12:36);

  for(const [bone,s] of spec.solids.entries()){
    const add=(shape:Piece["shape"],at:V3,size:Piece["size"],color:string,turn?:V3,glow=0)=>
      p.push({shape,at,size,color,turn,bone,glow});
    if(s.shape.kind==="round"){
      const {r}=s.shape;
      add(drum,[0,0,0],[r,1,r],bone%2?BLUE:SLATE);
      add(round,[0,1.245,0],[r*.628,.036,r*.628],NAVY);
      add(seal,[0,1.468,0],r*.825,SILVER,[-PI/2,0,0],.04);
      add(seal,[0,1.270,0],r*.425,bone%2?CYAN:SOLDER,[-PI/2,0,0],.03);
      const n=low?8:16;
      for(let i=0;i<n;i++){
        const a=2*PI*i/n, x=sin(a),z=cos(a);
        add(box,[r*.904*x,.777,r*.904*z],[.100,.754,.081],i%2?BLUE:SILVER,[0,a,.073]);
      }
      for(const a of [.03,2.127,4.204]){
        add(peg,[r*.507*sin(a),1.286,r*.507*cos(a)],[.103,.058,.101],SILVER,[0,a,0]);
      }
    }else if(s.look==="wall"){
      add(back,[0,.039,-.335],1,bone%2?NAVY:INK);
      add(box,[0,.209,0],[3.58,.378,.894],INK);
      add(box,[0,.429,0],[3.466,.104,.872],SLATE);
      add(box,[0,2.304,.364],[2.974,3.302,.109],bone%2?BLUE:NAVY);
      for(const side of [-1,1]){
        add(box,[side*1.57,2.146,.433],[.069,3.440,.059],SILVER);
        add(box,[0,2.172+side*1.725,.435],[3.206,.058,.065],SILVER);
        for(const y of [.636,3.697]){
          add(peg,[side*1.405,y,.464],[.076,.038,.075],LINE,[PI/2,0,.13]);
        }
      }
      const major=bone%3===1;
      add(seal,[.013,2.454,.424],1.236,SLATE);
      add(seal,[.013,2.446,.428],.959,BLUE);
      if(major){
        add(gauge,[.058,2.178,.469],1,STEEL,[0,0,-.302]);
        add(peg,[.097,2.318,.589],[.164,.071,.164],SOLDER,[PI/2,0,.139]);
        add(peg,[.097,2.318,.641],[.075,.046,.075],INK,[PI/2,0,.129]);
      }else{
        const a=bone%2?.405:-.389;
        add(wrench,[.021,2.275,.476],1.102,SILVER,[0,0,a]);
        add(box,[.022,2.264,.574],[.103,1.159,.036],LINE,[0,0,a],.10);
        add(box,[.138,2.589,.577],[.056,.431,.032],CYAN,[0,0,a]);
      }
      for(let j=0;j<=8;j+=low?2:1){
        const x=-1.23+j*.306;
        add(box,[x,.766,.491],[.028,j%2?.101:.145,.044],CYAN);
        add(box,[x,3.539,.477],[.025,j%2?.076:.109,.035],SLATE);
      }
      add(box,[0,.671,.477],[2.48,.028,.038],SLATE);
    }else{
      const {w,d}=s.shape;
      add(box,[0,.279,0],[w,.480,d],INK);
      add(box,[0,1.292,0],[w*.956,1.677,d*.960],RED);
      add(box,[0,2.268,0],[w,.267,d],PETAL);
      add(box,[0,2.468,0],[w*.948,.222,d*.961],RED);
      add(box,[0,2.607,0],[w*.817,.105,d*.811],RUST);
      for(const z of [-d*.486,d*.486]){
        add(box,[0,1.287,z],[w*.902,1.676,.057],RUST);
        for(const y of [.716,1.222,1.727]){
          add(box,[0,y,z*1.023],[w*.886,.383,.075],RED);
          add(box,[0,y+.058,z*1.081],[.694,.077,.083],SILVER);
          add(box,[0,y+.018,z*1.081],[.571,.027,.084],INK);
        }
        for(const x of [-1.031,1.031]){
          add(box,[x,2.160,z*1.053],[.225,.402,.111],SLATE);
          add(box,[x,2.083,z*1.100],[.139,.057,.085],SILVER);
        }
      }
      for(const x of [-.592,.592])add(box,[x,2.779,-.034],[.117,.331,.231],INK,[0,0,x*.214]);
      add(box,[0,2.946,-.034],[1.275,.131,.252],INK);
      add(box,[0,3.013,-.034],[.889,.051,.188],SLATE);
    }
  }
  return fixtures(spec,p,.52,.33);
}

