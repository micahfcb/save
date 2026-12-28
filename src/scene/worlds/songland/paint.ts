/** The painter repeats these motifs on the concert wagon, instrument
 * stands, carved drum rims and the flowers along the road. */
import { type Kiln, type Glaze, round, scaled } from "./kiln.ts";

export const POPPY = "#d83d2b", PINE = "#0b6058", INK = "#202039", LEAF = "#7eba42",
  CREAM = "#fff0c8", HONEY = "#f9b82d", PLUM = "#92284b", WOOD = "#a55029";

export const leaf = [[0,0],[-.23,.27],[-.27,.55],[-.18,.79],[.01,1],[.14,.76],[.23,.52],[.18,.25]] as const;
export const diamond = [[0,-1],[.69,0],[0,1],[-.69,0]] as const;

export function flower(r: number, petals: number, depth: number, steps = 4): [number, number][] {
  return Array.from({length:steps*petals}, (_, i) => {
    const a = i*Math.PI*2/(steps*petals), size = r*(1-depth*(.5-.5*Math.cos(a*petals)));
    return [Math.sin(a)*size, Math.cos(a)*size];
  });
}

/** A small carved daisy, pressed into the front of the current board. */
export function daisy(on: Kiln, r: number, paint: Glaze, heart: Glaze, x = 0, y = 0) {
  on.cut(scaled(flower(r,6,.37,3),1,x,y), .24*r, paint, .048*r, false);
  on.cut(scaled(round(.31*r,9),1,x,y),.33*r,heart,.038*r,false);
}

/** Same identifying cuts on the route sign, drum, placard and icon.
 * Retain each picture's color and silhouette at all sizes. */
export function wordDetail(on: Kiln, i: number, size: number, z: number, paint: Glaze, pale: boolean) {
  const dot = (x:number,y:number,r:number,c:string, rise=0) =>
    on.ball([x*size,y*size,z+rise*size],[size*r,size*r,.022*size],{...paint,color:c},9,5);
  const strip = (a: [number, number][], w:number, color:string) =>
    on.roll(a.map(([x,y]):[number,number,number]=>[x*size,y*size,z+.007*size]),()=>size*w,{...paint,color},Math.max(4,a.length*2),5);
  const dark = pale ? ["#97284a","#123878","#b26a0a","#106654"][i] : INK;
  switch(i) {
    case 0:
      dot(.02,.24,.057,dark);
      dot(.036,.256,.017,CREAM,.016);
      dot(.38,.18,.029,dark);
      strip([[-.27,-.10],[-.10,-.16],[.089,-.15]],.044, pale ? POPPY : PINE);
      for(const k of [-1,0,1]) dot(-.082+.124*k,-.278+.022*k*k,.043, pale ? dark : CREAM);
      break;
    case 1:
      for (const k of [-1,1]) {
        dot(.28*k,-.232,.110,dark);
        dot(.28*k,-.232,.047,HONEY,.023);
        on.cut([[.035*k,.28],[.158*k,.28],[.252*k,.111],[.035*k,.111]].map(([x,y]):[number,number]=>[x*size,y*size]),
          2*z+.026*size,{...paint,color:pale ? "#1171a9" : CREAM},.009*size,false);
      }
      dot(.437,-.051,.045,HONEY);
      break;
    case 2:
      strip([[-.55,.12],[-.31,-.129],[.02,-.24],[.32,-.171],[.54,-.024]],.021,pale ? dark : CREAM);
      dot(-.677,.313,.06,dark);
      dot(.608,-.016,.04,dark);
      break;
    case 3:
      strip([[0,-.39],[0,-.05],[0,.36]],.018,pale ? dark : PINE);
      for (const k of [-1,1]) for (const y of [-.28,-.12,.05,.22]) dot(.078*k,y,.024,pale ? PINE : CREAM);
      dot(-.38,.21,.071,POPPY);
      dot(.376,.34,.071,HONEY);
  }
}
