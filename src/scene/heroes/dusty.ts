/** Dusty's smaller hero rig and the real robots launched by his power. */
import { BufferGeometry,Group,Mesh } from "three";
import { createHelper,drawHelper } from "../bosses/dusty/helpers.ts";
import { createRover,J,JOINT,ROVER,TALL } from "../bosses/dusty/model.ts";
import { bend,moods,pose,rollWheels,wheelTravel,type Pose } from "../bosses/dusty/poses.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile,HeroPart } from "./types.ts";

const SIZE=.49;

function createPart():HeroPart{
  const root=new Group(),now:Pose=JOINT.map(()=>[0,0,0]),drive=wheelTravel();
  let rover:ReturnType<typeof createRover>|null=null,body:Mesh|null=null,power:BufferGeometry|null=null,way=0;
  const helpers:ReturnType<typeof createHelper>[]=[];
  root.name="Dusty herosuit and powered grabber rovers";
  return {
    root,
    async prepare(tier){
      if(rover)return;
      const fine=tier==="high";
      rover=createRover(fine,true);
      body=new Mesh(rover.geometry,rover.material);body.matrixAutoUpdate=false;body.frustumCulled=false;
      body.name="hero Dusty with cape and chest star";root.add(body);
      power=drawHelper(fine);
      for(let i=0;i<3;i++){
        const helper=createHelper(fine,power);
        helper.root.matrix.makeScale(.001,.001,.001);
        helpers.push(helper);root.add(helper.root);
      }
    },
    frame(m,shots,state,dt,time){
      if(!rover||!body)return;
      for(const [i,helper] of helpers.entries()){
        const shot=shots[i],id=shot?.units?.[0];
        helper.frame(shot,id===undefined?undefined:state.units.find(u=>u.id===id)?.pos,time);
      }
      body.visible=!!m;
      if(!m){drive.reset();return;}
      const [x,,z]=m.unit.pos;
      const speed=Math.min(1,m.speed/5);
      const wheels=drive.step(x/SIZE,z/SIZE,Math.PI-m.unit.heading,dt);
      way+=(m.speed/SIZE)*dt;
      heroAt(body.matrix,m,SIZE);body.matrixWorldNeedsUpdate=true;
      rover.turned.value=m.masked?1:0;
      if(m.fresh){
        bend(rover.bones,now,pose(m.act,m.t,m.k,way,speed,time,{side:m.aside<0?-1:1,steer:wheels.steer}),.63);
        rover.face.frame(rover.bones,rover.bones[J.head],moods[m.act]??"glad",m.tick,[.12*wheels.steer,-.08],.63);
      }
      rollWheels(rover.bones,wheels.left,wheels.right,wheels.steer);
    },
    clear(){
      rover?.geometry.dispose();rover?.material.dispose();rover=null;body=null;
      for(const helper of helpers)helper.clear();helpers.length=0;
      power?.dispose();power=null;root.clear();way=0;drive.reset();
    },
  };
}

const clays={main:ROVER.shell,second:ROVER.cream,third:ROVER.glass,trim:ROVER.yellow,cape:"#cc5a73",white:"#fff3d7"};

export const hero:HeroFile={
  id:"dusty",body:{tall:TALL*SIZE,top:1.52,thick:.39,wide:.59,stride:.82,swing:0,bob:.015,moves:PAL},
  colors:paint(clays),turned:paint(clays,{color:"#514d85",amount:.64}),
  load:async()=>({model:{bones:[
    {name:"body",pos:[0,0,0],parent:-1},{name:"head",pos:[0,1.02,.05],parent:0},
    ...(["L","R"] as const).flatMap((side,i)=>{
      const x=i===0?.36:-.36,index=2+i*3;
      return [{name:`arm${side}`,pos:[x,.76,.08],parent:0},{name:`fore${side}`,pos:[x,.56,.14],parent:index},{name:`hand${side}`,pos:[x,.44,.24],parent:index+1}] as {name:string;pos:[number,number,number];parent:number}[];
    }),
  ]},part:createPart()}),
};
