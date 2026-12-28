/** The fist-sized rovers use the same wheels and colors as Dusty, with a real closing claw. */
import { BufferGeometry,Matrix4,Mesh,Vector3 } from "three";
import type { PowerShot,V3 } from "../../../contract.ts";
import { jointed } from "../../bricks/pieces.ts";
import { shadeUnder } from "../../kit.ts";
import { Forge,spot,type Style } from "../../worlds/racetrack/forge.ts";
import { jointGeometry,ROVER } from "./model.ts";

const PI=Math.PI;
const J={body:0,cab:1,left:2,right:3,oilL:4,oilR:5,antenna:6} as const;
const PIVOTS:readonly V3[]=[[0,.31,0],[0,.45,.12],[.148,.28,.278],[-.148,.28,.278],[.292,.153,-.044],[-.292,.153,-.044],[-.137,.57,-.020]];
const ink=(c:string,b:number=0,k=0):Style=>({c,b,k});
const clamp=(x:number)=>Math.max(0,Math.min(1,x));

export function drawHelper(fine:boolean):BufferGeometry {
  const f=new Forge(0,!fine),n=fine?14:9;
  f.brick([0,.209,-.038],[.569,.246,.718],.093,ink(ROVER.dark));
  f.brick([0,.306,.016],[.609,.221,.721],.107,ink(ROVER.shell));
  f.brick([0,.424,.141],[.481,.250,.430],.089,ink(ROVER.cream,J.cab));
  f.brick([0,.434,.365],[.414,.172,.062],.031,ink(ROVER.dark,J.cab));
  for(const side of [-1,1]){
    f.egg([side*.097,.451,.410],[.055,.054,.031],ink(ROVER.aqua,J.cab,.22),n,7);
    f.egg([side*.263,.328,.296],[.053,.055,.042],ink(ROVER.yellow,J.body,.19),n,6);
    const claw=side>0?J.left:J.right;
    f.tube([[side*.146,.294,.271],[side*.231,.283,.414],[side*.229,.252,.549],[side*.137,.242,.608]],.063,n,ink(ROVER.hot,claw));
    f.egg([side*.143,.244,.612],[.072,.057,.060],ink(ROVER.yellow,claw,.12),n,7);
    const wheel=side>0?J.oilL:J.oilR;
    const [x,y,z]=PIVOTS[wheel];
    f.tire([x,y,z],.149,.178,ink(ROVER.rubber,wheel),fine?15:10,.098);
    f.place(spot(x,y,z,0,1,0,-side*PI*.5));
    f.lathe([[.007,.028],[.099,.057],[.096,.085],[.081,.104],[.033,.112],[.006,.119]],n,j=>ink(j===2?ROVER.pale:j===3?ROVER.yellow:ROVER.rim,wheel));
    f.place();
    f.egg([side*.245,.092,.196],[.106,.082,.104],ink(ROVER.rubber,J.body),n,7);
  }
  f.tube([[-.135,.566,-.019],[-.164,.638,-.054],[-.204,.714,-.088]],.027,6,ink(ROVER.dark,J.antenna));
  f.egg([-.205,.725,-.096],[.047,.047,.041],ink(ROVER.blue,J.antenna,.37),n,6);
  return jointGeometry(f.done());
}

export function createHelper(fine:boolean,shared?:BufferGeometry){
  const rig=jointed(PIVOTS.length,{rim:.68,gloss:.36,tight:21}),root=new Mesh(shared??drawHelper(fine),rig.material);
  root.matrixAutoUpdate=false;root.frustumCulled=false;root.name="Dusty mini grabber rover";
  const p=new Matrix4(),m=new Matrix4(),scale=new Vector3();
  function bone(i:number,x:number,y:number,z:number){
    const [a,b,c]=PIVOTS[i];
    rig.bones[i].makeTranslation(a,b,c).multiply(m.makeRotationY(y)).multiply(m.makeRotationZ(z)).multiply(m.makeRotationX(x)).multiply(p.makeTranslation(-a,-b,-c));
  }
  function pose(open:number,roll:number,beat:number,pulse=0){
    bone(J.cab,-pulse*.20,.13*sin(beat*6.2),.091*sin(beat*8)*pulse);
    bone(J.left,-.079-.44*pulse, .22*open-.26*(1-open),.11*pulse);
    bone(J.right,-.079-.44*pulse,-.22*open+.26*(1-open),-.11*pulse);
    bone(J.oilL,roll,0,0);bone(J.oilR,roll,0,0);
    bone(J.antenna,.18*sin(beat*12.3)*pulse,0,.16*sin(beat*15)*pulse);
    rig.bones[J.antenna].premultiply(rig.bones[J.cab]);
  }
  const sin=Math.sin;
  pose(1,0,0);
  let id=-1,lastX=0,lastZ=0,roll=0;
  return {
    root,pose,
    frame(shot:PowerShot|undefined,target:V3|undefined,time:number){
      root.visible=!!shot;if(!shot){id=-1;return;}
      if(shot.id!==id){id=shot.id;lastX=shot.pos[0];lastZ=shot.pos[2];roll=shot.t*89%6.28;}
      const dx=shot.pos[0]-lastX,dz=shot.pos[2]-lastZ,distance=Math.hypot(dx,dz);
      if(distance<1.6)roll=(roll+distance/.149)%(2*PI);
      lastX=shot.pos[0];lastZ=shot.pos[2];
      const k=clamp(shot.t/Math.max(.01,shot.dur)),grab=shot.act==="grab",fade=shot.act==="fade";
      const yaw=Math.PI-shot.heading,a=target?target[0]-lastX:0,b=target?target[2]-lastZ:0;
      const angle=grab&&target&&Math.hypot(a,b)>.17?Math.atan2(a,b):yaw,stop=grab?Math.min(1,k*2.53):0;
      const gap=grab?.17:0,factor=fade?1-.79*k:1,hop=grab?.082*sin(k*PI):.022*Math.abs(sin(roll));
      root.matrix.makeRotationY(angle).multiply(m.makeRotationX(grab?-.085*sin(k*PI):0))
        .scale(scale.set(factor,factor*(1-.10*stop),factor))
        .setPosition(lastX-gap*Math.sin(angle),Math.max(0,shot.pos[1]-.115)+hop,lastZ-gap*Math.cos(angle));
      root.matrixWorldNeedsUpdate=true;
      pose(fade?.22:1-stop,roll,time,grab?sin(PI*k):fade?.15:.42);
      shadeUnder([lastX,0,lastZ],.43*factor,.65*factor);
    },
    clear(){if(!shared)root.geometry.dispose();root.material.dispose();},
  };
}
