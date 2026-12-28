/** Black velvet signs, chrome edged ball returns, and upholstered bumpers. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

type Point=readonly [number,number,number];
const INK="#211834", CORD="#3b2750", UV="#6345a0", CHROME="#a389b8";
const PINK="#f85fa4", LIME="#d0eb66", POOL="#6acbd7", PEARL="#eed6e3", PLUM="#8e3c76";
const TAU=Math.PI*2;
const tube=(p:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(p.map(q=>new Vector3(...q))),n,r,s);

function shield(low:boolean) {
  const s=new Shape();
  s.moveTo(-1.71,.08);s.quadraticCurveTo(-1.79,.12,-1.74,.343);
  s.lineTo(-1.65,2.97);s.quadraticCurveTo(-1.64,3.29,-1.22,3.54);
  s.lineTo(1.10,3.69);s.quadraticCurveTo(1.69,3.61,1.71,3.10);
  s.lineTo(1.68,.26);s.quadraticCurveTo(1.65,.096,1.43,.08);s.closePath();
  return new ExtrudeGeometry(s,{depth:.35,bevelEnabled:!low,bevelSize:.075,bevelThickness:.065,bevelSegments:low?1:2,curveSegments:low?2:7});
}

const pinShape=()=>{
  const s=new Shape();
  s.moveTo(-.191,-.570);s.quadraticCurveTo(-.335,-.409,-.234,-.157);
  s.quadraticCurveTo(-.113,.079,-.107,.198);s.quadraticCurveTo(-.119,.289,-.163,.380);
  s.quadraticCurveTo(-.212,.520,-.106,.594);s.quadraticCurveTo(0,.675,.126,.586);
  s.quadraticCurveTo(.226,.499,.163,.365);s.quadraticCurveTo(.104,.251,.11,.195);
  s.quadraticCurveTo(.121,.058,.238,-.17);s.quadraticCurveTo(.329,-.430,.198,-.566);
  s.quadraticCurveTo(.006,-.611,-.191,-.570);s.closePath();
  return s;
};

export function furniture(spec:WorldSpec,low:boolean) {
  const p:Piece[]=[];
  const box=new BoxGeometry(1,1,1);
  const orb=new SphereGeometry(1,low?6:15,low?4:10);
  const drum=new CylinderGeometry(1,1,1,low?10:22);
  const ring=new TorusGeometry(1,.038,low?3:7,low?11:25);
  const placard=shield(low);
  const pin=new ExtrudeGeometry(pinShape(),{depth:.067,bevelEnabled:!low,bevelSize:.027,bevelThickness:.022,bevelSegments:1,curveSegments:low?2:7});
  for(const [bone,s] of spec.solids.entries()){
    const put=(shape:Piece["shape"],at:Point,size:Piece["size"],color:string,turn?:Point,glow?:number)=>
      p.push({shape,at,size,color,turn,bone,glow});
    const neon=(pts:Point[],r:number,color:string,n=18)=>{
      if(!low)put(tube(pts,r*1.54,low?Math.ceil(n*.66):n,5),[0,0,-.037],1,color,undefined,.08);
      put(tube(pts,low?r*1.21:r,low?Math.ceil(n*.52):n,low?3:5),[0,0,0],1,color,undefined,.51);
    };
    if(s.shape.kind==="round"){
      const r=s.shape.r,h=s.h,tint=bone%2?PINK:LIME;
      put(drum,[0,.197,0],[r,.370,r],INK);
      put(drum,[0,.429,0],[r*.965,.109,r*.965],CHROME);
      put(drum,[0,.747,0],[r*.92,.579,r*.92],bone%2?PLUM:UV);
      put(drum,[0,h-.141,0],[r,.226,r],CORD);
      put(ring,[0,h-.021,0],r*.873,tint,[-Math.PI/2,0,0],.35);
      put(drum,[0,h-.022,0],[r*.77,.044,r*.77],bone%2?UV:INK);
      put(ring,[0,h-.008,0],r*.428,CHROME,[-Math.PI/2,0,0],.08);
      for(let i=0;i<7;i++){
        const a=TAU*i/7;
        put(box,[r*.92*Math.sin(a),.771,r*.92*Math.cos(a)],[.052,.404,.048],uvRib(bone),[0,a,-.10],.15);
      }
    }else if(s.look==="wall"){
      put(placard,[0,.337,-.25],1,INK);
      put(box,[0,.239,-.032],[3.58,.477,.90],CORD);
      put(box,[0,.407,.004],[3.37,.149,.88],CHROME);
      const edge:Point[]=[[-1.52,.583,.199],[-1.56,1.26,.198],[-1.49,2.91,.198],[-1.17,3.57,.197],[.67,3.79,.195],[1.48,3.42,.196],[1.57,2.57,.198],[1.52,.795,.197]];
      neon(edge,.034,bone%2?PINK:UV,24);
      neon([[-1.21,.906,.210],[-.704,.805,.209],[.471,.811,.210],[1.20,1.032,.209]],.023,CHROME,12);
      if(bone%3===0){
        neon([[-1.12,1.442,.205],[-.56,1.73,.207],[.094,2.683,.208],[.78,3.160,.209],[1.24,2.869,.210]],.084,PINK,24);
        neon([[-1.12,1.280,.254],[-.46,1.521,.256],[.197,2.497,.255],[.77,2.823,.253],[1.23,2.614,.252]],.031,LIME,24);
        put(pin,[.67,2.12,.302],.68,PEARL,[0,0,-.44],.12);
      }else if(bone%3===1){
        for(const [x,y,speed] of [[-.71,2.08,.84],[.04,2.35,1.04],[.77,2.03,.77]]){
          put(pin,[x,y,.26],speed,PEARL,[0,0,-x*.26],.12);
          neon([[x-.114,y+.13,.364],[x,y+.102,.371],[x+.119,y+.125,.359]],.029,PINK,7);
        }
        neon([[-1.15,1.42,.234],[-.64,1.27,.236],[.35,1.22,.233],[1.23,1.49,.232]],.033,LIME,14);
      }else{
        for(const [tilt, color] of [[-.55,PINK],[.55,POOL]] as const){
          put(ring,[0,2.23,.335],[.795,1.223,.76],color,[0,0,tilt],.45);
        }
        put(orb,[0,2.23,.394],[.264,.264,.092],UV,undefined,.16);
        neon([[.009,3.088,.41],[.001,2.56,.41],[.002,2.23,.41],[.003,1.41,.41]],.024,LIME,13);
        neon([[-.676,2.31,.41],[0,2.24,.41],[.708,2.18,.41]],.024,LIME,10);
      }
    }else{
      const {w,d}=s.shape;
      put(box,[0,.291,0],[w,.551,d],INK);
      put(box,[0,.717,0],[w*.96,.392,d*.90],UV);
      put(box,[0,1.13,.02],[w*.90,.489,d*.86],CORD);
      put(box,[0,1.46,.03],[w*.95,.188,d*.91],CHROME);
      for(const [x,y,z,r] of [[-.92,1.72,.09,.324],[-.31,1.80,.085,.373],[.36,1.819,.104,.393],[.95,1.72,.059,.305]]){
        put(orb,[x,y,z],r,x<0?PLUM:UV);
      }
      neon([[-1.26,.817,d*.47],[-.67,.883,d*.49],[.17,.892,d*.49],[1.27,.835,d*.47]],.037,PINK,14);
      neon([[-1.20,1.067,d*.423],[0,1.064,d*.439],[1.17,1.08,d*.422]],.024,LIME,12);
    }
  }
  return fixtures(spec,p,.68,.48);
}

const uvRib=(n:number)=>n%2?PINK:LIME;
