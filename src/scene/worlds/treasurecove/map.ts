/** A compass and three short bearings on parchment. The board never marks a dig tile. */
import { Group,Mesh,type BufferGeometry,type Vector3 } from "three";
import type { Boss,V3 } from "../../../contract.ts";
import { BOARD,PALM } from "../../../sim/treasure.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { tint } from "./scenery.ts";
import { CLUE_COLORS } from "./symbols.ts";
import { coveMaterial } from "./surfaces.ts";

type Parts=NonNullable<Boss["parts"]>;
const DIAGRAM=.119;
const TAU=Math.PI*2;

function frame(low:boolean){
  const f=new Forge(.14,low);
  for(const s of [-1,1]){
    f.brick([s*1.08,1.12,-.28],[.16,2.24,.24],.041,tint("#88614e"));
    f.brick([s*1.08,.15,.02],[.58,.31,1.11],.076,tint("#aa7750"));
    f.tube([[s*1.10,.17,-.28],[s*1.48,.37,-.43],[s*1.29,1.34,-.32]],.06,6,tint("#aa805b"));
  }
  return f.done();
}

function backing(low:boolean){
  const f=new Forge(0,low);
  f.brick([0,0,-.105],[3.61,3.60,.21],.15,tint("#896453"));
  f.brick([0,0,.004],[3.48,3.47,.14],.116,tint("#ae855c"));
  f.brick([0,0,.092],[3.31,3.32,.036],.038,tint("#e4c185",1));
  for(const a of [-1,1])for(const y of [-1.49,1.49]){
    f.egg([a*1.52,y,.129],[.086,.092,.061],tint("#d1a164",2),low?6:10,6);
  }
  return f.done();
}

function diagram(low:boolean){
  const f=new Forge(0,low), blue="#967955",dark="#af8f64",n=low?26:42;
  const edge=Array.from({length:n},(_,i):V3=>{
    const a=TAU*i/n,rx=Math.cos(a),ry=Math.sin(a),w=1.20+.075*Math.sin(a*3.0)+.041*Math.sin(a*7.0);
    return [rx*w,ry*w,.130];
  });
  f.tube(edge,.012,5,tint(dark),true);
  const step=.523;
  for(const a of [-.785,-.262,.262,.785]){
    f.tube([[a,-.785,.132],[a,.785,.132]],.012,5,tint(blue));
    f.tube([[-.785,a,.132],[.785,a,.132]],.012,5,tint(blue));
  }
  for(const a of [-1,0,1])for(const b of [-1,0,1]){
    const dots=Array.from({length:low?7:12},(_,i):V3=>[a*step+.064*Math.sin(TAU*i/(low?7:12)),b*step+.064*Math.cos(TAU*i/(low?7:12)),.135]);
    f.tube(dots,.012,5,tint(dark),true);
  }
  f.place(spot(-1.025,1.034,.134,0,.75));
  const rim=Array.from({length:low?11:18},(_,i):V3=>[.215*Math.sin(TAU*i/(low?11:18)),.215*Math.cos(TAU*i/(low?11:18)),.045]);
  f.tube(rim,.019,6,tint("#9b795a"),true);
  f.press([[0,.292],[.083,.043],[.017,.013],[0,-.235],[-.035,-.010],[-.101,-.015]],.083,tint("#427f80",2));
  f.press([[0,.29],[.084,.043],[0,0],[-.081,.041]],.108,tint("#bd6b67",2));
  return f.done();
}

function bearing(i:number){
  const f=new Forge(0,true),color=CLUE_COLORS[i];
  f.press([[.235,-.031],[.668,-.031],[.668,-.105],[.836,0],[.668,.105],[.668,.031],[.235,.031]],.019,tint(color,3));
  return f.done();
}

function staleBadge(low:boolean){
  const f=new Forge(0,low);
  f.egg([0,0,0],[.282,.282,.069],tint("#cf9154",2),low?11:17,8);
  f.egg([0,0,.047],[.234,.235,.045],tint("#954e63",1),low?11:17,8);
  f.brick([0,.031,.097],[.071,.205,.031],.019,tint("#ffe7ad",3));
  f.egg([0,-.139,.099],[.044,.043,.024],tint("#ffe7ad",3),8,5);
  return f.done();
}

export function createMap(low:boolean,seals:BufferGeometry[]){
  const root=new Group(),card=new Group(),paper=coveMaterial(false),planks=coveMaterial(true);
  const stand=new Mesh(frame(low),planks),cover=new Mesh(backing(low),paper),chart=new Group(),grid=new Mesh(diagram(low),paper),alert=new Mesh(staleBadge(low),paper);
  const symbols=seals.map((g,i)=>{
    const icon=new Mesh(g,paper),arrow=new Mesh(bearing(i),paper);
    icon.name=["palm map seal","rock map seal","conch map seal"][i];
    chart.add(icon,arrow);
    return {icon,arrow};
  });
  root.name="pivoting parchment treasure map";
  root.add(stand,card);card.add(cover,chart,alert);chart.add(grid);
  alert.position.set(1.37,1.37,.228);
  card.rotation.x=-.29;
  let turn=0,lower=0,initialized=false;
  return {
    root,
    frame(dt:number,parts:Parts|undefined,x:Record<string,number>|undefined,eye:Vector3,hero:V3|undefined,showcase:boolean,time:number){
      const p=parts?.[BOARD];
      root.visible=!!p;
      if(!p||!parts)return;
      root.position.set(...p.pos);
      const near=!hero||(hero[2]>=p.pos[2]-.38&&Math.hypot(hero[0]-p.pos[0],hero[2]-p.pos[2])<3.17);
      const reading=near&&!showcase || Boolean(x?.demo&&x.read&&p.t<.57&&!showcase);
      const folded=Boolean(x?.read||hero&&hero[2]<p.pos[2]-1);
      const rest=reading?0:folded?1:.26;
      lower+=(rest-lower)*(1-Math.exp(-8.4*dt));
      card.position.set(0,1.96-1.32*lower+.026*Math.sin(time*2.2),-.05);
      card.rotation.x=-.29-1.11*lower;
      card.scale.setScalar(1-.175*lower);
      stand.scale.y=1-.63*lower;
      const stale=!!x?.stale;
      turn+=(Number(x?.turn??0)-turn)*(1-Math.exp(-8.8*dt));
      chart.rotation.z=turn;
      alert.visible=stale;
      alert.scale.setScalar(.92+.085*Math.sin(time*7.0));
      const across=eye.z>p.pos[2]&&(hero?.[2]??20)<p.pos[2]-.9&&Math.hypot(eye.x-p.pos[0],eye.z-p.pos[2])<4.5;
      card.visible=!across;
      for(const [i,{icon,arrow}] of symbols.entries()){
        const clue=parts[PALM+i];
        if(!initialized||!stale){
          icon.position.set(clue.pos[0]*DIAGRAM,-clue.pos[2]*DIAGRAM,.171);
          arrow.position.set(icon.position.x,icon.position.y,.157);
          arrow.rotation.z=Math.PI*.5-clue.heading;
        }
        const seen=Boolean((x?.clues??0)&(1<<i));
        icon.scale.setScalar(seen?.56:.48);
        arrow.visible=!!x?.read;
        arrow.scale.setScalar(seen?1.04:.89);
      }
      initialized=true;
    },
    dispose(){
      for(const m of [stand,cover,grid,alert])m.geometry.dispose();
      for(const s of symbols)s.arrow.geometry.dispose();
      paper.dispose();planks.dispose();root.clear();
    },
  };
}
