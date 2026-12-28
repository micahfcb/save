/** Flat sewn pockets in the waves. They pinch closed around the crook's shoes. */
import { Group,Mesh } from "three";
import type { Boss,V3 } from "../../../contract.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { cloth,ink } from "./denim.ts";

const OUTLINE:readonly [number,number][]=[[-1.12,.82],[-.95,-.62],[-.57,-.99],[0,-1.10],[.61,-.99],[.99,-.59],[1.16,.82]];
const GOLD="#f2c389",INNER="#2e3158",LIP="#36416e",BASE="#8385b2",CORAL="#c98aa8";

export function createPads(low:boolean){
  const root=new Group(),f=new Forge(0,low),top=new Forge(0,low),hardware=new Forge(0,low);
  const flat=spot(0,.018,0,0,1,-Math.PI*.5);
  f.place(flat).press(OUTLINE,.105,ink(BASE),ink(LIP),true);
  f.place(spot(0,.122,0,0,[.89,.89,1],-Math.PI*.5)).press(OUTLINE,.009,ink(CORAL));
  f.place(spot(0,.133,.07,0,[.77,.73,1],-Math.PI*.5)).press(OUTLINE,.001,ink(INNER));
  const edge=OUTLINE.map(([x,v]):V3=>[x*.91,.144,-v*.91]);
  for(let i=1;i<edge.length;i++){
    const a=edge[i-1],b=edge[i],n=4;
    for(let j=0;j<n;j++){
      const p=(j+.12)/n,q=(j+.62)/n;
      f.place().tube([[a[0]+(b[0]-a[0])*p,.152,a[2]+(b[2]-a[2])*p],[a[0]+(b[0]-a[0])*q,.152,a[2]+(b[2]-a[2])*q]],.023,5,ink(GOLD));
    }
  }
  top.place(spot(0,.006,0,0,[.79,.74,1],-Math.PI*.5)).press(OUTLINE,.095,ink(LIP),ink(BASE),true);
  top.place().tube([[-.84,.11,-.34],[-.43,.12,-.32],[.03,.13,-.32],[.45,.12,-.32],[.88,.095,-.35]],.050,6,ink("#687aaf"));
  for(let i=0;i<11;i++)top.brick([-.745+i*.149,.144,-.28],[.083,.062,.158],.019,ink(GOLD,2));
  hardware.brick([0,.02,0],[.249,.092,.21],.044,ink(GOLD,2));
  hardware.tube([[0,.065,.063],[-.095,.082,.12],[-.08,.10,.234],[.082,.104,.24],[.098,.086,.114],[0,.065,.063]],.032,6,ink("#ffeac7",3),true);
  const base=f.done(),flap=top.done(),pull=hardware.done(),material=cloth(.08);
  const pads=Array.from({length:5},(_,i)=>{
    const group=new Group(),cover=new Group(),tag=new Mesh(pull,material),flip=new Mesh(flap,material);
    cover.position.set(0,.116,.49);flip.position.z=-.49;tag.position.set(0,.148,-.76);cover.add(flip,tag);
    group.add(new Mesh(base,material),cover);root.add(group);group.name=`sewn trap pocket ${i+1}`;
    return {group,cover,tag};
  });
  root.name="wave pocket traps";
  return {
    root,
    frame(parts:Boss["parts"]|undefined,time:number){
      for(const [i,{group,cover,tag}] of pads.entries()){
        const p=parts?.[i];group.visible=p?.id==="pocket";
        if(!p||!group.visible)continue;
        const closed=p.act==="shut",progress=closed?Math.min(1,p.t/.30):0;
        const spring=closed?Math.sin(p.t*27)*Math.exp(-p.t*9):0;
        const flat=.97-.95*progress;
        group.position.set(p.pos[0],Math.max(0,p.pos[1]-.12),p.pos[2]);
        group.rotation.y=p.heading+(.35*Math.sin(i*2.3));group.scale.setScalar(1+.042*spring);
        cover.rotation.x=flat+.10*spring+(closed?0:.043*Math.sin(time*3.8+i));
        tag.position.x=.66-1.32*progress;
      }
    },
    dispose(){base.dispose();flap.dispose();pull.dispose();material.dispose();root.clear();},
  };
}
