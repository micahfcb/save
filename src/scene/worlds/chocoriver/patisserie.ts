/** Confectionery molds along the banks, kept on the existing obstacle pivots. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Shape, SphereGeometry, TubeGeometry, Vector2, Vector3 } from "three";
import type { V3, WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

const INK="#4c252c", COCOA="#613628", MILK="#8e4f37", WARM="#a85c40", CAFE="#c5875e";
const GOLD="#d3a064", VANILLA="#eac491", BERRY="#94505e", ROSE="#c48381", NECTAR="#e8af6c";
const {sin,cos,PI}=Math;
const wire=(p:V3[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(p.map(x=>new Vector3(...x))),n,r,s);

function mold(low:boolean){
  const s=new Shape();
  s.moveTo(-1.740,.135);s.lineTo(-1.729,3.420);s.quadraticCurveTo(-1.697,3.870,-1.275,4.036);
  s.quadraticCurveTo(-.932,4.126,-.703,4.200);s.quadraticCurveTo(0,4.505,.701,4.196);
  s.quadraticCurveTo(1.238,4.053,1.509,3.929);s.quadraticCurveTo(1.727,3.771,1.731,3.419);
  s.lineTo(1.741,.135);s.closePath();
  return new ExtrudeGeometry(s,{depth:.694,curveSegments:low?2:6,bevelEnabled:!low,
    bevelSize:.053,bevelThickness:.054,bevelSegments:low?1:2});
}

function petal(low:boolean){
  const s=new Shape();
  s.moveTo(-.029,-.72);s.quadraticCurveTo(-.256,-.33,-.327,.053);
  s.quadraticCurveTo(-.283,.633,0,.747);s.quadraticCurveTo(.287,.635,.331,.054);
  s.quadraticCurveTo(.282,-.355,.030,-.72);s.closePath();
  return new ExtrudeGeometry(s,{depth:.084,curveSegments:low?2:6,bevelEnabled:!low,
    bevelSize:.034,bevelThickness:.034,bevelSegments:low?1:2});
}

export function patisserie(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),round=new CylinderGeometry(1,1,1,low?8:18);
  const ganache=mold(low),sugar=petal(low),orb=new SphereGeometry(1,low?6:12,low?3:7);
  const flan=new LatheGeometry([[0,.054],[.950,.054],[1,.137],[.979,.388],[.873,1.214],
    [.821,1.330],[.743,1.370],[0,1.370]].map(([x,y])=>new Vector2(x,y)),low?11:25);
  for(const [bone,s] of spec.solids.entries()){
    const add=(shape:Piece["shape"],at:V3,size:Piece["size"],color:string,turn?:V3,glow=0)=>
      p.push({shape,at,size,color,turn,bone,glow});
    const trim=(at:V3[],r:number,color:string,n=15,glow=0)=>add(wire(at,r,low?Math.ceil(n*.48):n,low?3:5),[0,0,0],1,color,undefined,glow);
    if(s.shape.kind==="round"){
      const r=s.shape.r,h=s.h;
      add(round,[0,.12,0],[r,.237,r],INK);
      add(flan,[0,.020,0],[r,1,r],bone%2?MILK:WARM);
      add(round,[0,h-.132,0],[r*.774,.221,r*.774],bone%2?BERRY:CAFE);
      add(round,[0,h-.035,0],[r*.657,.062,r*.657],VANILLA);
      const n=low?10:16;
      for(let i=0;i<n;i++){
        const a=i*PI*2/n;
        const x=sin(a),z=cos(a),b=(i%3)*.026;
        trim([[1.238*x,.234,1.238*z],[1.226*x,.665,1.226*z],[1.143*x,1.174+b,1.143*z]],
          .032,i%2?MILK:GOLD,8);
      }
      for(const a of [0,PI*.67,PI*1.35])add(orb,[.317*sin(a),h+.019,.318*cos(a)],[.049,.048,.054],BERRY);
    }else if(s.look==="wall"){
      const choc=bone%2?COCOA:INK;
      add(ganache,[0,-.006,-.346],1,choc);
      add(box,[0,.148,0],[3.58,.281,.884],INK);
      add(box,[0,.374,0],[3.455,.151,.848],MILK);
      add(box,[0,.471,0],[3.420,.042,.831],GOLD);
      trim([[-1.48,.606,.416],[-1.534,3.430,.418],[-1.399,3.729,.419],[-.548,4.006,.414],
        [.526,4.008,.413],[1.412,3.745,.419],[1.536,3.416,.418],[1.487,.602,.412]],
        .039,bone%2?CAFE:WARM,26);
      if(bone%3===1){
        // The old spoon mold has a gold bowl and a twisted handle.
        trim([[-.603,.882,.431],[-.379,1.349,.460],[-.147,1.927,.462],[.085,2.491,.459],
          [.143,2.777,.462]],.063,GOLD,20);
        add(orb,[.314,3.109,.453],[.401,.627,.147],GOLD,[.055,.033,-.352]);
        add(orb,[.347,3.145,.555],[.313,.482,.051],CAFE,[.055,.033,-.352]);
        trim([[.178,2.984,.588],[.194,3.210,.601],[.307,3.392,.579]],.027,VANILLA,12,.04);
        for(const x of [-.718,.849]){
          add(sugar,[x,1.937,.400],[.637,.637,.791],BERRY,[0,0,x<0?.52:-.47]);
        }
      }else{
        for(const [i,[x,y,tilt]] of [[-.692,2.301,.576],[0,2.526,.004],[.69,2.302,-.567]].entries()){
          const a=i===1?1.197:.997;
          add(sugar,[x,y,.411],[a,a,.994],i===1?CAFE:bone%2?WARM:BERRY,[0,0,tilt]);
          trim([[x-.105*sin(tilt),y-.414,.518],[x+.066*sin(tilt),y+.030,.536],
            [x-.365*sin(tilt),y+.483,.511]],.021,i===1?VANILLA:GOLD,12);
        }
        trim([[-1.080,1.379,.413],[-.667,1.295,.419],[-.242,1.437,.420],[0,1.793,.421],
          [.250,1.435,.420],[.668,1.296,.419],[1.078,1.379,.415]],.041,MILK,19);
      }
      for(const [x,y] of [[-1.261,.814],[1.261,.814],[-1.198,3.559],[1.198,3.559]]){
        add(orb,[x,y,.422],[.055,.057,.039],GOLD);
      }
    }else{
      const {w,d}=s.shape;
      add(box,[0,.216,0],[w,.423,d],INK);
      add(box,[0,.561,0],[w*.934,.286,d*.973],MILK);
      add(box,[0,.762,0],[w*.962,.143,d*.964],VANILLA);
      add(box,[0,.961,0],[w*.903,.253,d*.929],WARM);
      add(round,[0,1.259,-.033],[1.313,.327,.849],BERRY);
      add(flan,[0,1.373,-.035],[1.242,1,.798],bone%2?COCOA:MILK);
      add(round,[0,2.719,-.033],[.831,.113,.538],CAFE);
      add(round,[0,2.794,-.041],[.669,.059,.457],BERRY);
      for(const [i,x] of [-.879,-.455,0,.451,.892].entries()){
        const y=1.584+.069*cos(i*1.3);
        add(orb,[x,y,d*.382],[.195,.249,.115],i%2?NECTAR:ROSE,[.15,0,-.213+.102*i]);
      }
      for(const a of [0,2.16,4.39]){
        add(orb,[.398*sin(a),2.887,.268*cos(a)],[.142,.131,.101],GOLD,[0,a,.37]);
      }
    }
  }
  return fixtures(spec,p,.58,.42);
}
