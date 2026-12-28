/** Named local checks for board contact, straightening and the three-peg round. */
import type { Boss,GameState,V3 } from "../../../contract.ts";
import { splinter } from "../../../sim/bosses/splinter.ts";
import { SPLINTER_BOARDS,SPLINTER_PEGS,sawdust } from "../../../worlds/sawdust.ts";

type Make=(at:V3,heading:number)=>GameState;
const TIME:Record<string,number>={straighten:.38,stamp:.38,settle:.72};

function staged(make:Make,stage:number,i:number,act:string,pressure=0,progress=.65){
  const layout=SPLINTER_PEGS[stage-1],slot=layout[i],board=SPLINTER_BOARDS[slot.board];
  const loaded=act!=="lure",side=-Math.sign(slot.z),tilt=loaded?-side*[.17,.21,.25][stage-1]:0;
  const z=board[2]+side*2.42,pegZ=board[2]+slot.z,pegX=board[0]+slot.x;
  const height=(at:number)=>board[1]+Math.sin(tilt)*(at-board[2]);
  const approach:V3=loaded?[pegX+.77,.9+height(pegZ),pegZ+.6]:[board[0]+.32,.9,board[2]+side*5.12];
  const state=make(approach,0);
  state.phase="boss";state.units=state.units.filter(u=>u.side==="hero");
  state.jail.inside=0;state.jail.door=0;
  for(const [n,u] of state.units.slice(1).entries())u.pos=[n%2===0?8.8:-8.6,.7,5+n*1.8];
  if(act==="stamp"||act==="straighten"){
    const player=state.units[0];
    player.act="kick";player.t=TIME[act]*progress;player.dur=TIME[act];
    player.pos[1]+=.52*Math.sin(Math.PI*progress);
  }
  const b=splinter.create({spec:sawdust} as Parameters<typeof splinter.create>[0],stage);
  const stroke=TIME[act]??1;
  Object.assign(b,{act,t:stroke*progress,dur:stroke,heading:side<0?Math.PI:0,pos:loaded?[board[0],height(z),z]:sawdust.bossStart});
  const sunk=act==="settle"?1:act==="stamp"?Math.max(0,(progress-.48)/.52):0;
  const bent=!!slot.bent&&act!=="stamp"&&act!=="settle",seated=i+Number(act==="settle");
  Object.assign(b.x,{board:slot.board,peg:i,side,loaded:Number(loaded),pressure,seated,straight:Number(!bent),tilt,
    tiltA:slot.board===0?tilt:0,tiltB:slot.board===1?tilt:0,impact:act==="settle"?.68:0,demo:0});
  for(const [j,s] of layout.entries()){
    const p=SPLINTER_BOARDS[s.board],pz=p[2]+s.z;
    const status=j<seated?"seated":j!==i||!loaded?"covered":act==="stamp"||act==="straighten"?"strike":bent?"bent":"loose";
    Object.assign(b.parts![j+2],{pos:[p[0]+s.x,s.board===slot.board?height(pz):p[1],pz],act:status});
    b.x[`d${j}`]=j<i?1:j===i?sunk:0;
  }
  b.parts![0].act=loaded&&slot.board===0?"loaded":"free";
  b.parts![1].act=loaded&&slot.board===1?"loaded":"free";
  Object.assign(b.parts![5],{pos:[board[0],.04,board[2]+side*5.1],act:loaded?"off":"live"});
  Object.assign(b.parts![6],{pos:[pegX,height(pegZ),pegZ],act:!loaded||act==="settle"?"off":pressure===1||stage<3?"ready":"live"});
  if(act==="stamp"||act==="straighten")b.x.stomper=state.active;
  state.boss=b;
  return state;
}

export const scenes:Record<string,(make:Make)=>GameState>={
  photo:make=>staged(make,3,1,"balance",1,.52),
  splinterLure:make=>staged(make,1,0,"lure"),
  splinterBent:make=>staged(make,2,0,"balance"),
  splinterStraighten:make=>staged(make,2,0,"straighten",1,.64),
  splinterFoot:make=>staged(make,3,0,"balance",.59,.5),
  splinterStamp:make=>staged(make,3,0,"stamp",1,.74),
  splinterSeated:make=>staged(make,3,2,"settle",1,.75),
};
