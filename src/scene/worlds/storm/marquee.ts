/** Cut enamel blanks for the bent glass. All of this is sewn into the
 * existing town mesh, including the rolled lip and terminal posts. */
import { Matrix4 } from "three";
import { dye, type P2, type Sewing } from "../felt/shape.ts";
import { CYAN, LEMON, PINK, VIOLET, WHITE } from "./light.ts";
import { arc, type Line, type Sign } from "./signs.ts";
import { ENAMEL, LAMP, METAL } from "./stuff.ts";

const navy = dye("#121439"), edge = dye("#515587"), brass = dye("#e8b576");
const { PI, cos, sin } = Math;

/** The main sign is a storm cloud over a stretched, lacquered lozenge.
 * Each smaller hanging sign gets its own surround. */
export function surround(sign: Sign, main: boolean) {
  const broad = main || sign.lines.length >= 5;
  const rx = main ? 1.57 : broad ? 1.52 : 1.27;
  const ry = main ? 1.29 : 1.29;
  const shift = main ? -.18 : 0;
  const trim: Line[] = [];
  const trimArc = (a: number, b: number, color: readonly number[], k = 1) => {
    trim.push({ points: arc(0,shift,rx*k,a,b,main ? 15 : 9,ry*k), color, thick: main ? 1 : .75 });
  };
  if (main) {
    // Leave a dark separation between the gold tube and its return stroke.
    sign.lines = [...sign.lines.slice(0,2),
      { points:[[.026,.37],[-.49,-.495],[-.102,-.495],[-.237,-1.133],[.458,-.167],[.096,-.167],[.362,.37]],
        color:LEMON, closed:true, thick:1.16 },
      { points:[[.105,.22],[-.225,-.33],[.159,-.33],[-.069,-.703]], color:WHITE, thick:.73 }];
    trimArc(.15,PI-.15,PINK);
    trimArc(PI+.15,2*PI-.15,VIOLET);
    trimArc(.59,PI-.59,CYAN,.926);
    for (const s of [-1,1]) {
      // Staggered drops animate from the cloud to the bottom of the plate.
      for (const k of [0,1,2]) {
        const x = s*(.55+k*.168), y = -.81+k*.122;
        trim.push({ points:[[x,y+.122],[x-.109,y-.115]], color:k % 2 ? PINK : CYAN, thick:.89, chase:k+1 });
      }
      for (const n of [0,1,2]) {
        const x = s*(1.39-n*.1);
        trim.push({ points:[[x,shift+.083],[x+s*.064,shift],[x,shift-.083]], color:n===0 ? LEMON : WHITE, thick:.69, chase:n+1 });
      }
    }
  } else {
    trimArc(.15,PI-.15,PINK);
    trimArc(PI+.15,2*PI-.15,CYAN);
  }
  sign.lines = [...sign.lines, ...trim];
  sign.blank = { rx:rx+.109, ry:ry+.109, shift };
}

export function backing(on: Sewing, sign: Sign, low: boolean) {
  if (!sign.blank) return;
  const { rx,ry,shift } = sign.blank;
  const transform = new Matrix4().makeRotationY(sign.turn).setPosition(...sign.at);
  const size = sign.size, rings = low ? 18 : 32;
  const profile: P2[] = [[0,.0],[.965,0],[1,-.065],[1,-.214]];
  on.place(transform,false);
  on.surface(rings,3,(u,v) => {
    const n = Math.min(2,Math.floor(v*3)), a = profile[n], b = profile[n+1], k = v*3-n;
    const r = a[0]+k*(b[0]-a[0]), z = a[1]+k*(b[1]-a[1]);
    const x = cos(u*2*PI)*r, y = sin(u*2*PI)*r;
    return { p:[x*rx*size,(y*ry+shift)*size,z], m:[x,y] };
  }, { is:ENAMEL,dye:navy,extra:sign.group }, [0,0,-.24]);
  if (!low) {
    const hem = arc(0,shift,.989*rx,0,2*PI,rings,.989*ry).slice(0,-1);
    on.tube(hem.map(([x,y]) => [x*size,y*size,-.029]),.044,5,{is:METAL,dye:edge},true);
  }
  for (const side of [-1,1]) {
    const mount = transform.clone().multiply(new Matrix4().makeTranslation(side*rx*size*.94,shift*size,.053));
    on.place(mount,false).block(.09*size,.09*size,.12,.018,{is:METAL,dye:brass});
  }
}

/** Local tubing on the equipment makes the medium legible when the
 * skyline is out of frame. Keep the ground and the bulb sockets clear. */
export function accents(on: Sewing, at: Matrix4, kind: string, low: boolean) {
  const line = (points: [number,number,number][], color: readonly number[], size = .037) => {
    on.place(at,false).tube(points,size,low ? 5 : 7,{is:LAMP,dye:color});
  };
  if (kind === "tank") {
    for (const [r,y,dye] of [[1.98,3.34,CYAN],[1.97,5.03,PINK]] as const) {
      const n = low ? 11 : 17;
      for (const k of [0,1]) {
        const points:[number,number,number][]=[];
        for(let i=0;i<=n;i++){
          const a = k*PI + .06 + (PI-.12)*i/n;
          points.push([r*cos(a),y,r*sin(a)]);
        }
        line(points,dye,.052);
      }
    }
  } else if (kind === "hut") {
    line([[-2.18,3.76,1.86],[2.18,3.76,1.86]],CYAN,.051);
    line([[-2.26,3.78,-1.74],[-2.26,3.78,1.76]],PINK,.051);
    line([[-1.75,.17,1.88],[-1.75,2.44,1.88],[-1.65,2.57,1.88],[-.15,2.57,1.88],[.0,2.45,1.88],[.0,.17,1.88]],VIOLET,.049);
  } else if (kind === "cooler") {
    for (const s of [-1,1]) line([[s*1.40,.32,.98],[s*.96,.32,.98],[s*.78,.48,.98]],CYAN);
  } else if (kind === "chimney") {
    line([[-1.23,3.16,-1.16],[-1.23,3.16,1.14],[-1.14,3.16,1.23],[1.14,3.16,1.23]],PINK,.056);
  }
}
