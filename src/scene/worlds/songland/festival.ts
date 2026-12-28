/** Beyond the play area, a whole band made of carved and painted toys.
 * Each prop is built in its own frame with the audience on its +Z side. */
import type { Matrix4 } from "three";
import type { V3 } from "../../../contract.ts";
import { Kiln, KIND, put, round, scaled } from "./kiln.ts";
import { CREAM, HONEY, INK, LEAF, PINE, PLUM, POPPY, WOOD, daisy, diamond, flower, leaf } from "./paint.ts";

const indigo = "#303a74", gold = {color:HONEY}, pale = {color:CREAM}, dark = {color:INK}, red = {color:POPPY};
const tau = Math.PI*2;
const local = (at: Matrix4, x:number, y:number, z:number, turn=0, scale=1) =>
  at.clone().multiply(put(x,y,z,0,scale,0,turn));

/** A matched pair of fiddle-shaped lutes. Bass strings catch warmer light
 * than the treble ones. The rosette and soundhole sit under the strings. */
function lute(on: Kiln, at: Matrix4, low: boolean, color: string) {
  const side: [number,number][] = [[0,-3.8],[1.21,-3.64],[2.23,-3.05],[2.84,-2.25],[3.02,-1.32],
    [2.89,-.64],[2.59,-.20],[1.84,.55],[1.74,1.21],[2.19,1.88],[2.12,2.82],[1.76,3.44],[1.08,3.82],[0,3.96]];
  const outline = side.concat(side.slice(1,-1).reverse().map(([x,y]):[number,number]=>[-x,y]));
  on.place(at);
  on.cut(outline,1.94,{color:WOOD},.16);
  on.place(local(at,0,0,.93)).cut(outline,.34,gold,.10);
  on.place(local(at,0,0,1.09)).cut(scaled(outline,.94),.19,{color},.07,!low);
  on.place(local(at,0,0,1.18)).cut(scaled(outline,.886),.096,{color:"#ea8b3c"},.022,false);
  on.place(local(at,0,-.04,1.24));
  on.cut(flower(1.38,12,.13),.16,{color},.024,false);
  on.cut(round(1.10,22),.224,pale,.032,false);
  on.cut(round(.982,22),.26,{color:INK},.031,false);
  // The bridge carries strings all the way to the little tuning pegs.
  on.place(local(at,0,-1.84,1.31)).ball([0,0,0],[1.28,.16,.18],dark,10,4,5);
  on.place(local(at,0,5.31,.73)).ball([0,0,0],[.57,4.14,.58],{color:WOOD},12,6,7);
  on.place(local(at,0,5.24,1.28)).cut([[-.58,-3.64],[.58,-3.64],[.43,3.54],[-.43,3.54]],.24,dark,.059);
  on.place(local(at,0,9.43,.69)).cut([[-.46,-1.26],[.46,-1.26],[.82,.95],[.66,1.32],[-.72,1.1]],1.23,{color},.09);
  on.place(local(at,0,9.98,1.32)); daisy(on,.50,gold,red);
  on.place(at);
  for (const k of [-1,1]) {
    for (let i=0;i<3;i++) {
      const y=8.51+i*.66;
      on.ball([.84*k,y,.84],[.35,.22,.24],dark,8,4,3.4);
      on.ball([.52*k,y,1.36],[.109,.105,.11],pale,7,4);
    }
    // Two leafy vines curve round the waist.
    on.roll([[k*1.03,-2.71,1.237],[k*2.27,-1.71,1.246],[k*1.92,-.77,1.246],[k*1.49,-.42,1.25]],
      ()=>.067,{color:PINE},9,4);
    if (!low) for (let j=0;j<3;j++) {
      on.place(local(at,k*(1.09+j*.40),-2.62+j*.27,1.27,k*(j%2 ? -.78 : .51),.81));
      on.cut(leaf,.08,{color:j%2 ? PINE : LEAF},.015,false);
    }
    if (!low) { on.place(local(at,k*1.11,2.48,1.28)); daisy(on,.56,{color},pale); }
    on.place(at);
  }
  for(let i=0;i<(low ? 6 : 11);i++) {
    const y=2.1+i*(low?1.08:.56);
    on.roll([[-.48,y,1.419],[.48,y,1.419]],()=>.032,gold,1,4);
  }
  for(const x of [-.365,-.121,.121,.365]) {
    on.roll([[x*1.54,-1.90,1.53],[x,1.62,1.50],[x*.88,8.34,1.495],[x*1.26,9.28,1.49]],
      ()=>x<0 ? .046 : .035, x<0 ? pale : gold,5,4);
  }
}

/** A cluster of organ pipes, with an inset whistle on every shaft. */
function pipes(on: Kiln, frame: Matrix4, low: boolean, color: string) {
  for(let i=-2;i<=2;i++) {
    const h=9.84-1.64*Math.abs(i)+.37*i;
    const at=local(frame,i*1.33,0,0);
    on.place(at);
    on.wheel([0,0,0],[[.51,0],[.62,h*.35],[.49,h-.81],[.64,h-.62],[.675,h-.41],[.51,h-.32],[.43,h-.74],[.002,h-.81]],
      {color:i%2 ? color : indigo,over:i%2 ? indigo:color,kind:KIND.drip,free:Math.round(h*30)},low?7:18);
    for (const y of low ? [h-.64] : [h-.64,h-2.61]) on.wheel([0,y,0],[[.56,-.12],[.691,0],[.69,.144],[.56,.17]],gold,low?7:16);
    on.ball([0,h-1.69,.491],[.334,.46,.084],dark,8,5,4);
  }
  on.place(frame);
  on.ball([0,1.52,.16],[3.79,1.36,1.17],{color:WOOD},12,6,6);
  on.place(local(frame,0,1.48,1.31));
  on.cut([[-3.46,-.81],[3.46,-.81],[3.46,.81],[-3.46,.81]],.24,{color:PINE},.056);
  for(let i=-3;i<=3;i++) {
    on.place(local(frame,i*.94,1.5,1.446));
    on.cut(scaled(diamond,.5),.067,i%2 ? red : gold,.028,false);
  }
}

/** A garland of pennants on a slack cord. The individual cutouts are
 * slightly offset fore and aft, as on a real string. */
function flags(on: Kiln, frame: Matrix4, span: number, low: boolean) {
  const colors = [POPPY,HONEY,PINE,PLUM,"#257eac"];
  const at = (u:number): V3 => [u*span,6.12+2.26*u*u,.26*Math.cos(u*3.14)];
  const count=low ? 7 : 10;
  on.place(frame);
  on.roll(Array.from({length:7},(_,i)=>at(i/3-1)),()=>.072,{color:WOOD},14,4);
  on.wheel([span,0,0],[[.124,0],[.126,8.46],[.289,8.73],[.014,9.13]],gold,7);
  for(let i=0;i<count;i++){
    const u=-1+(i+.5)*2/count;
    on.place(local(frame,...at(u),.44*u));
    on.cut([[-.683,.074],[.683,.074],[0,-1.24]],.09,{color:colors[i%5]},.02,!low);
    on.cut(scaled(diamond,.282,0,-.39),.142,pale,.024,false);
  }
}

export function concert(on: Kiln, low: boolean) {
  const at = (a:number,r:number,y:number,roll=0,k=1) =>
    put(Math.sin(a)*r,y,-Math.cos(a)*r,-a,k,0,roll);
  const colors=[PINE,POPPY,indigo,PLUM];
  for(let i=0;i<12;i++) {
    const a = (i+.5)*tau/12;
    // Plinths descend below the stage into the sloping meadow.
    on.place(at(a,35,-2.42)).wheel([0,0,0],[[4.07,0],[4.03,2.73],[3.98,2.91],[.001,2.94]],
      {color:i%2 ? PINE : PLUM},low?7:18);
    on.wheel([0,0,0],[[4.07,2.34],[4.11,2.37],[4.1,2.61],[4.03,2.66]],gold,low?7:18);
    if (i===0 || (i%2 && i!==1)) {
      const tilt = i===0 ? -.27 : i%4===1 ? -.23 : .27;
      lute(on,at(a,35,3.79,tilt),low,colors[(i>>1)%4]);
    } else pipes(on,at(a,35,.18,0,1.13),low,colors[(i>>1)%4]);
    flags(on,at(a,27.8,0),27.8*Math.tan(Math.PI/12),low);
  }
}
