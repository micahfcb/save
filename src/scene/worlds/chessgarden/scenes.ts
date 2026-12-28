/** The preview comes from the same route function as the game. */
import type { GameState,V3 } from "../../../contract.ts";
import { rook } from "../../../sim/bosses/rook.ts";
import { HEDGE,KNIGHT,rookDirection,rookRoute } from "../../../sim/bosses/rook-board.ts";
import { ROOK_FINAL,ROOK_HOOF,ROOK_LEAF,chessgarden,rookSquare } from "../../../worlds/chessgarden.ts";

type Make=(at:V3,heading:number)=>GameState;
const SPRINGS:V3[]=[[-4.6,0,6],[5.2,0,3.4],[-1.2,0,-3],[-8,0,-1.4],[8.4,0,-4.6]];
function staged(make:Make,stage:number,cell:number,pick:number,mode=0,splashed=0){
  const from=rookSquare(cell),hero=pick<0?rookSquare(22,.9):rookSquare(pick,.9),s=make(hero,0);
  s.phase="boss";s.units=s.units.filter(u=>u.side==="hero");s.jail.door=0;s.jail.inside=0;
  for(const [i,u] of s.units.slice(1).entries())u.pos=[i%2===0?10.4:-10.3,.9,8.2+i*.41];
  const b=rook.create({spec:chessgarden} as Parameters<typeof rook.create>[0],stage),p=b.parts!;
  s.boss=b;b.pos=from;b.act="think";b.t=.66;b.x.cell=cell;b.x.pick=pick;b.x.splashed=splashed;
  if(stage===2){b.x.knight=mode;p[2].pos=rookSquare(KNIGHT[mode],.02);}
  if(stage===3){b.x.hedge=mode;p[3].pos=rookSquare(HEDGE[mode],.02);}
  for(let i=0;i<2;i++)if(splashed&(1<<i))p[i].act="spent";
  const dir=rookDirection(cell,pick);
  if(dir>=0){
    const route=rookRoute({stage,cell,mode,splashed},dir);
    b.x.to=route.cells.at(-1)??-1;b.x.hit=route.hit;b.x.dir=dir;
    Object.assign(p[4],{pos:rookSquare(pick,.075),act:route.hit>=0?"splash":route.blocked?"blocked":"open"});
    for(const [i,at] of route.cells.entries()){
      const last=i===route.cells.length-1;
      Object.assign(p[7+i],{pos:rookSquare(at,.055),act:last?route.hit<0?"stop":"splash":"path"});
    }
  }
  return {s,b,p};
}
export const scenes:Record<string,(make:Make)=>GameState>={
  photo:make=>staged(make,3,21,16,1).s,
  rookLine:make=>staged(make,1,11,12).s,
  rookBlocked:make=>staged(make,2,16,17,1).s,
  rookKnight(make){
    const {s,b,p}=staged(make,2,16,-1);
    s.units[0].pos=[ROOK_HOOF[0],.9,ROOK_HOOF[2]+.66];
    const a=rookSquare(KNIGHT[0]),z=rookSquare(KNIGHT[1]);
    Object.assign(p[2],{pos:[(a[0]+z[0])*.5,1.4,(a[2]+z[2])*.5],act:"hop",t:.31,dur:.62,heading:1.98});
    b.x.blocking=1;p[5].act="used";return s;
  },
  rookHedge(make){
    const {s,b,p}=staged(make,3,6,-1,0,1);
    s.units[0].pos=[ROOK_LEAF[0],.9,ROOK_LEAF[2]+.65];
    const a=rookSquare(HEDGE[0]),z=rookSquare(HEDGE[1]);
    Object.assign(p[3],{pos:[(a[0]+z[0])*.5,.02,a[2]],act:"slide",t:.28,dur:.55});
    b.x.blocking=1;p[6].act="used";return s;
  },
  rookWet(make){
    const {s,b,p}=staged(make,3,13,-1,1,3),at=b.pos;
    b.act="splash";b.t=.46;b.dur=.86;b.x.hit=1;b.x.wet=1;
    b.pos=[(at[0]+ROOK_FINAL[0])*.5,1.84,(at[2]+ROOK_FINAL[2])*.5];
    Object.assign(p[1],{act:"splash",t:.46,dur:.86});return s;
  },
  rookWave(make){
    const s=make([-1.5,.9,11.3],0);
    s.idea={x:{caught:1},parts:SPRINGS.map((pos,i)=>({id:"marble-launcher",pos,heading:0,act:i===0?"slide":"ready",t:.19,dur:i===0?7:0}))};return s;
  },
};
