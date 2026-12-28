/** The red brake lamp and sewn cushion at the end of the line. */
import { Group,Mesh,MeshBasicMaterial,SphereGeometry } from "three";
import type { Boss,V3 } from "../../../contract.ts";
import { CART,CUSHION,GAP,SIGNAL,TRACK_END } from "../../../sim/trackwork.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { ink } from "./scenery.ts";
import { toyMaterial } from "./surfaces.ts";
import { trackAt } from "./track.ts";

type Parts=NonNullable<Boss["parts"]>;
const TAU=2*Math.PI;
const clamp=(v:number)=>Math.min(1,Math.max(0,v));
const round=(v:number)=>Math.sign(v)*Math.abs(v)**.62;

function cushion(low:boolean){
  const f=new Forge(0,low),n=low?20:34;
  f.egg([0,.59,0],[1.57,.57,.93],ink("#ae78af",1),n,low?12:20,.54,.68);
  f.egg([0,.93,-.04],[1.33,.29,.76],ink("#cf95bc",1),n,low?10:17,.57,.65);
  const seam=Array.from({length:n},(_,i):V3=>{
    const a=TAU*i/n;return [1.594*round(Math.sin(a)),.64+.031*Math.cos(a*4),.954*round(Math.cos(a))];
  });
  f.tube(seam,.043,low?6:8,ink("#f9cb93",2),true);
  for(let i=0;i<n;i+=2){
    const [x,y,z]=seam[i],q=seam[(i+1)%n];
    f.tube([[x,y+.053,z],[(2*x+q[0])/3,y+.051,(2*z+q[2])/3]],.019,5,ink("#efc3ce",2));
  }
  for(const s of [-1,1]){
    f.egg([s*.62,1.16,.13],[.121,.052,.103],ink("#ae6f9f",1),low?7:11,6);
    f.tube([[s*.75,1.142,.15],[s*.64,1.16,.13],[s*.51,1.145,.14]],.021,6,ink("#d6a3c1",1));
  }
  const star:[number,number][]=Array.from({length:10},(_,i)=>{
    const a=Math.PI*.5+i*Math.PI/5,r=i%2?.135:.279;
    return [Math.cos(a)*r,Math.sin(a)*r];
  });
  f.place(spot(0,1.224,-.05,0,1,-Math.PI*.5));
  f.press(star,.012,ink("#f7d39b",2));
  const mesh=new Mesh(f.done(),toyMaterial(false));
  mesh.name="plump stitched lavender pillow";
  mesh.frustumCulled=false;
  return mesh;
}

function signal(low:boolean){
  const f=new Forge(.19,low),n=low?11:17;
  f.lathe([[.04,.014],[.36,.018],[.43,.05],[.42,.15],[.32,.22],[.12,.26],[.091,1.75]],n,(i)=>ink(i%2?"#bb9a66":"#526f71",i>4?2:0));
  f.brick([0,1.58,0],[.52,.72,.33],.085,ink("#536869"));
  f.brick([0,1.89,.14],[.68,.15,.50],.054,ink("#487572"));
  f.egg([0,1.54,.207],[.232,.234,.077],ink("#eabd7b",2),n,7);
  f.tube([[-.16,1.82,-.17],[-.14,2.05,-.13],[.13,2.05,-.13],[.14,1.82,-.17]],.037,7,ink("#cfa96f",2));
  const housing=new Mesh(f.done(),toyMaterial(false));
  const lens=new Mesh(new SphereGeometry(1,low?10:16,low?8:12),new MeshBasicMaterial({color:"#ff684f",toneMapped:false}));
  lens.position.set(0,1.54,.265);lens.scale.set(.171,.174,.073);
  lens.name="flashing red brake light";
  const group=new Group();group.add(housing,lens);group.name="trackside brake warning";
  return {group,lens,dispose(){housing.geometry.dispose();housing.material.dispose();lens.geometry.dispose();lens.material.dispose();}};
}

export function createStops(low:boolean){
  const root=new Group(), pillow=cushion(low),red=signal(low),end=trackAt(TRACK_END), yaw=Math.PI-end.heading;
  root.add(pillow,red.group);root.name="railway signal and pillow stop";
  const back:[number,number]=[Math.sin(yaw),Math.cos(yaw)];
  return {
    root,
    frame(parts:Parts|undefined,x:Record<string,number>|undefined,time:number,eyeX:number,eyeZ:number){
      const at=parts?.[CUSHION]?.pos??end.pos, sink=clamp(x?.sink??0);
      const there=(parts?.[CUSHION]?.act==="bounce"||parts?.[CART]?.act==="pillow")?sink:0;
      const bump=1.47+.32*there;
      pillow.position.set(at[0]+back[0]*bump,at[1],at[2]+back[1]*bump);
      pillow.rotation.set(.07*there,yaw,-.046*there);
      pillow.scale.set(1+.18*there,1-.47*there,1-.34*there);
      const mark=parts?.[SIGNAL];
      red.group.visible=mark?.act==="red";
      if(!mark||!red.group.visible)return;
      const heading=parts?.[GAP+(x?.need??-1)]?.heading??Math.PI*.5;
      const ox=mark.pos[0]+Math.cos(heading)*2.09,oz=mark.pos[2]+Math.sin(heading)*2.09;
      red.group.position.set(ox,mark.pos[1],oz);
      red.group.rotation.y=Math.atan2(eyeX-ox,eyeZ-oz);
      const beat=.56+.44*Math.sin(time*8.3);
      red.lens.scale.set(.166+.020*beat,.168+.020*beat,.076);
      red.lens.material.color.set("#ff5c43").multiplyScalar(.80+.37*beat);
    },
    dispose(){red.dispose();pillow.geometry.dispose();pillow.material.dispose();root.clear();},
  };
}
