/**
 * Lacabaca in painted basswood: a cow's head and four legs with wheels on a bus. The front looks to +z, he stands on y 0, and everything is in meters at size 1.
 * Each piece belongs to one bone. `BONES` gives where a bone turns and which bone carries it.
 */
import type { BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { wordDetail, daisy, diamond, flower, leaf, INK, LEAF, PINE, POPPY, HONEY, WOOD, CREAM } from "../../worlds/songland/paint.ts";
import { Kiln, KIND, WORDS, put, round, scaled, type Glaze } from "../../worlds/songland/kiln.ts";

type Bone = { up: number; at: V3 };
const names = ["all", "body", "head", "jaw", "earL", "earR", "horn0", "horn1", "horn2", "legFL", "legFR", "legBL", "legBR", "wheelFL", "wheelFR", "wheelBL", "wheelBR", "tail", "bell", "browL", "browR", "tongue"] as const;
export type BoneName = (typeof names)[number];
/** Where the horns sit on the roof. They are his lives: he has as many as x.left. */
export const HORNS: V3[] = [[-0.72, 2.3, -0.25], [0.72, 2.3, -0.25], [0, 2.34, -0.55]];
const LEG: V3[] = [[0.72, 0.98, 0.55], [-0.72, 0.98, 0.55], [0.72, 0.98, -1.35], [-0.72, 0.98, -1.35]], HUB = 0.36;
const AT: Record<BoneName, [BoneName | "", V3]> = {
  all: ["", [0, 0, 0]], body: ["all", [0, 0.95, -0.4]], head: ["body", [0, 1.75, 0.95]], jaw: ["head", [0, 1.48, 1.55]], earL: ["head", [0.72, 2.12, 1.15]], earR: ["head", [-0.72, 2.12, 1.15]],
  horn0: ["body", HORNS[0]], horn1: ["body", HORNS[1]], horn2: ["body", HORNS[2]], legFL: ["all", LEG[0]], legFR: ["all", LEG[1]], legBL: ["all", LEG[2]], legBR: ["all", LEG[3]],
  wheelFL: ["legFL", [LEG[0][0], HUB, LEG[0][2]]], wheelFR: ["legFR", [LEG[1][0], HUB, LEG[1][2]]], wheelBL: ["legBL", [LEG[2][0], HUB, LEG[2][2]]], wheelBR: ["legBR", [LEG[3][0], HUB, LEG[3][2]]],
  tail: ["body", [0, 1.75, -1.95]], bell: ["body", [0, 1.02, 1.12]], browL: ["head", [0.34, 2.62, 1.62]], browR: ["head", [-0.34, 2.62, 1.62]], tongue: ["jaw", [0, 1.36, 1.8]],
};
export const BONE = Object.fromEntries(names.map((n, i) => [n, i])) as Record<BoneName, number>;
export const BONES: Bone[] = names.map((n) => ({ up: AT[n][0] ? BONE[AT[n][0] as BoneName] : -1, at: AT[n][1] }));
/** Middle of both eyes, for the shader too. */
export const EYES: V3[] = [[0.35, 2.28, 1.62], [-0.35, 2.28, 1.62]];
const EYE_R = 0.33;
/** The board over his forehead, which shows the picture of the word that he sings. */
export const BOARD: V3 = [0, 3.17, 1.12];

const MILK = "#ffebbd", BLUE = "#233565", TEAL = "#007267", GOLD = "#ffc33e", PINK = "#f9847d", ROSE = "#d94354", DARK = "#251a32", HORN = "#e9ae58";
export function lacabaca(low: boolean): BufferGeometry {
  const on = new Kiln().simplify(low), n = (k: number) => Math.max(low ? 5 : 6, Math.round(k * (!low ? 1 : k < 18 ? 0.48 : 0.6))), cow = (bone: number): Glaze => ({ color: MILK, over: BLUE, kind: KIND.cow, bone }), g = (color: string, bone: number, kind = 0, free = 0, over?: string): Glaze => ({ color, bone, kind, free, ...(over && { over }) });
  // A wooden festival wagon, on a mahogany chassis. The red cabin has
  // little round-topped doors instead of being a second cow hide.
  const b = BONE.body;
  on.ball([0,1.55,-.45],[1.08,.82,1.5],g(POPPY,b),n(32),n(18),6);
  on.ball([0,.88,-.45],[1.13,.12,1.56],g(WOOD,b),n(30),n(8),4.8);
  on.ball([0,1.10,-.45],[1.17,.16,1.61],g(PINE,b,KIND.diamond,0,"#f67732"),n(32),n(8),5);
  on.ball([0,2.30,-.49],[1.17,.115,1.54],g(HONEY,b),n(32),n(8),5);
  on.ball([0,2.38,-.49],[1.12,.13,1.50],g(PINE,b),n(32),n(8),5);
  const pane: [number,number][] = [[-.34,-.33],[.34,-.33],[.34,.12],[.25,.28],[0,.39],[-.25,.28],[-.34,.12]];
  for (const s of [1, -1]) {
    for (let i = 0; i < 3; i++) {
      const z = .33-i*.79;
      on.place(put(s*1.053,1.74,z,s*Math.PI/2));
      on.cut(pane,.102,g(CREAM,b),.032,false);
      on.cut(scaled(pane,.84),.157,g(INK,b),.021,false);
      on.cut(scaled(pane,.71),.20,g("#24617a",b,KIND.glass),.018,false);
      on.roll([[-.26,.07,.103],[0,.07,.104],[.26,.07,.103]],()=>.023,g(WOOD,b),2,4);
      on.roll([[0,-.24,.101],[0,.07,.105],[0,.29,.101]],()=>.024,g(HONEY,b),2,4);
      on.place(put(s*1.12,2.19,z,s*Math.PI/2));
      on.cut([[-.397,.105],[.397,.105],[.397,-.022],[.26,-.09],[0,-.15],[-.26,-.09],[-.397,-.022]],.08,g(PINE,b),.017);
      on.place(put(s*1.166,2.18,z,s*Math.PI/2));
      on.cut(scaled(diamond,.09),.02,g(HONEY,b),.006,false);
      for (const x of [-.17,.17]) on.ball([x,-.008,.009],[.038,.035,.018],g(CREAM,b),5,3);
    }
    on.place();
    on.ball([s * 0.74, 1.1, 1.08], [0.17, 0.17, 0.1], g(GOLD, b, KIND.gold), n(12), n(8)); on.ball([s * 0.74, 1.1, 1.14], [0.13, 0.13, 0.09], g("#fff2c4", b, KIND.glow, 40), n(12), n(8)); on.ball([s * 0.7, 1.2, -1.97], [0.13, 0.1, 0.06], g("#ff9fbf", b), n(10), n(6), 3);
  }
  on.roll([[0.92, 0.82, 1.0], [0.5, 0.78, 1.2], [-0.5, 0.78, 1.2], [-0.92, 0.82, 1.0]], () => 0.1, g(GOLD, b, KIND.gold), n(12), n(8)); on.roll([[-0.5, 0.9, -1.9], [-0.52, 0.86, -2.15], [-0.55, 0.92, -2.36]], (k) => 0.08 + 0.05 * k, g(GOLD, b, KIND.gold), n(6), n(8)); on.ball([0, 1.6, -1.93], [0.62, 0.34, 0.07], g("#27407e", b, KIND.glass), n(14), n(8), 4);
  // The collar and the bell.
  on.roll([[0.62, 1.55, 1.02], [0.5, 1.13, 1.2], [0, 1.02, 1.26], [-0.5, 1.13, 1.2], [-0.62, 1.55, 1.02]], () => 0.07, g(TEAL, b), n(14), n(7)); on.wheel([0, 0.62, 1.24], [[0.22, 0], [0.24, 0.04], [0.2, 0.1], [0.17, 0.28], [0.1, 0.38], [0.001, 0.4]], g(GOLD, BONE.bell, KIND.gold), n(16)); on.ball([0, 0.6, 1.24], [0.07, 0.08, 0.07], g(DARK, BONE.bell), n(8), n(6));
  // The head. It is as wide as the bus: a big cheeky cow.
  const h = BONE.head;
  on.ball([0, 1.95, 1.12], [0.9, 0.78, 0.62], cow(h), n(28), n(18), 2.4); on.ball([0, 1.6, 1.68], [0.74, 0.36, 0.46], g(PINK, h), n(32), n(14), 2.5); for (const s of [1, -1]) on.ball([s * 0.27, 1.72, 2.08], [0.105, 0.13, 0.08], g("#712339", h), n(10), n(7));
  on.ball([0, 1.46, 1.66], [0.6, 0.2, 0.38], g("#7c1f3d", h, KIND.mouth), n(20), n(10), 2.6); on.ball([0, 1.33, 1.6], [0.62, 0.17, 0.42], g(ROSE, BONE.jaw), n(22), n(10), 2.5); on.ball([0, 1.43, 1.6], [0.52, 0.09, 0.34], g("#8e2546", BONE.jaw, KIND.mouth), n(18), n(6), 2.5);
  // Two front teeth below, as cows have them, and a long tongue.
  for (const s of [1, -1]) on.ball([s * 0.13, 1.52, 1.9], [0.12, 0.11, 0.06], g("#fffaf0", BONE.jaw), n(10), n(7), 3.4); on.ball([0, 1.47, 1.86], [0.25, 0.06, 0.36], g("#ff7fa4", BONE.tongue), n(14), n(8), 2.3);
  EYES.forEach((e, i) => { on.ball(e, [EYE_R, EYE_R * 1.12, EYE_R], g("#ffffff", h, KIND.eye, i, PINK), n(20), n(14)); on.ball([e[0], 2.68, 1.7], [0.24, 0.065, 0.08], g(DARK, i ? BONE.browR : BONE.browL), n(12), n(6), 2.6); });
  for (const s of [1, -1]) {
    // Painted cheek rosettes and two spots under the nostrils.
    on.place(put(s*.726,1.99,1.55,s*.85));
    daisy(on,.174,g(POPPY,h),g(GOLD,h));
    on.place();
    for (let k=0;k<3;k++) on.ball([s*(.42+.067*k),1.72-.08*(k%2),2.064-.065*k],
      [.027,.029,.021],g(CREAM,h),6,4);
    on.roll([[s*.50,2.5,1.0],[s*.81,2.68,1.02],[s*1.02,2.88,1.11],[s*1.015,3.08,1.16]],
      k=>.153*(1-.95*k),g(HORN,h),n(13),n(10)); const ear = s > 0 ? BONE.earL : BONE.earR, droop = (v: { x: number; y: number }) => { v.y -= 0.18 * (v.x * s + 0.46) ** 2; };
    on.ball([s * 1.12, 2.1, 1.1], [0.46, 0.2, 0.12], cow(ear), n(16), n(10), 2, droop); on.ball([s * 1.14, 2.09, 1.19], [0.32, 0.12, 0.07], g(PINK, ear), n(12), n(7), 2, droop);
    on.place(put(s*1.42,1.785,1.155,0,1,0,-s*.13));
    on.cut(scaled(diamond,.128),.071,g(HONEY,ear),.013);
    on.cut(scaled(diamond,.075),.095,g(PINE,ear),.01,false);
    on.place();
  }
  // The unlit route plate shows the wagon's rosette. It folds away to
  // leave the entire disk clear for the four song symbols.
  on.roll([[0,2.46,1.0],[0,2.89,1.1]],()=>.092,g(PINE,h),3,n(7));
  on.place(put(...BOARD));
  on.cut(flower(.605,12,.108),.166,g(POPPY,h),.023);
  on.cut(round(.515,n(42)),.235,g(PINE,h),.025,false);
  on.cut(round(.437,n(42)),.269,g(MILK,h,KIND.glow,50),.018,false);
  for(let i=0;i<12;i++) {
    const a=i*Math.PI/6;
    on.ball([.479*Math.sin(a),.479*Math.cos(a),.127],[.031,.031,.021],g(GOLD,h),5,3);
  }
  WORDS.forEach((w,i)=>{
    const scale = i===2 ? .53 : .665, paint = g(w.color,h,KIND.picture,i);
    on.cut(scaled(w.cut,scale),.356,paint,.022,false);
    wordDetail(on,i,scale,.178,paint,false);
  });
  on.cut(flower(.339,7,.5),.322,g(POPPY,h,KIND.picture,4),.015,false);
  on.cut(round(.113,12),.359,g(HONEY,h,KIND.picture,4),.014,false);
  on.place();
  // Each flower is a complete horn on its own bone. Its curved stem,
  // leaves and fluted bell come off together on a successful kick.
  HORNS.forEach(([x,y,z],i)=>{
    const bone=BONE.horn0+i, side=Math.sign(x), middle=!side;
    const crown=[POPPY,"#07957d","#c32765"][i], lining=["#8b2221","#0c494a","#731946"][i];
    const top=middle ? 3.84 : 3.17, out=side*1.21, front=middle ? -.33 : .035;
    on.wheel([x,y,z],[[.18,0],[.194,.24],[.143,.30],[.075,.34]],g(HONEY,bone),n(14));
    on.roll([[x,y+.23,z],[x-.068*side,y+.50,z-.1],[out,top-.28,front-.4],[out,top,front]],
      k=>.094+.055*k*k,g(PINE,bone),n(18),n(9));
    for(const d of [-1,1]) {
      on.place(put(x,y+.38+(d===1 ? .08 : 0),z-.07,0,1,0,d*1.1));
      on.cut(scaled(leaf,middle ? .53 : .48),.072,g(d===1?LEAF:TEAL,bone),.021);
      on.roll([[0,.055,.04],[.012,.18,.04],[.002,.36,.04]],k=>.02-.014*k,g(CREAM,bone),4,4);
    }
    const bell=put(out,top,front,0,middle ? .94 : 1,1.11,-side*.40);
    on.place(bell);
    on.wheel([0,0,0],[[.155,-.205],[.198,-.145],[.16,-.04],[.22,.16],[.43,.36],[.485,.408]],g(crown,bone),n(24));
    on.wheel([0,0,0],[[.16,-.068],[.183,-.058],[.186,.01],[.165,.024]],g(GOLD,bone),n(21));
    on.wheel([0,0,0],[[.50,.39],[.514,.44],[.449,.47],[.416,.428]],g(HONEY,bone),n(26));
    on.wheel([0,0,0],[[.433,.437],[.34,.39],[.19,.23],[.105,.12],[.001,.11]],g(lining,bone),n(24));
    on.wheel([0,0,0],[[.139,.205],[.075,.155],[.001,.151]],g(INK,bone),n(16));
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5, dx=Math.sin(a), dz=Math.cos(a);
      on.ball([dx*.41,.385,dz*.41],[.096,.077,.096],g(j%2 ? HONEY : CREAM,bone),6,4);
    }
    on.place();
  });
  // Legs of a cow, wheels of a bus.
  LEG.forEach(([x, y, z], i) => {
    const s = Math.sign(x), leg = BONE.legFL + i, wheel = BONE.wheelFL + i; on.roll([[x * 0.9, y + 0.1, z], [x, 0.7, z], [x, HUB, z]], (k) => 0.27 - 0.08 * k, cow(leg), n(8), n(10));
    on.place(put(x + s * 0.02, HUB, z, 0, 1, 0, -s * Math.PI / 2)); on.wheel([0, 0, 0], [[0.2, -0.17], [0.31, -0.17], [HUB, -0.1], [HUB, 0.1], [0.31, 0.17], [0.23, 0.17]], g(DARK, wheel), n(20)); on.wheel([0, 0, 0], [[0.25, 0.13], [0.23, 0.19], [0.1, 0.17], [0.09, 0.23], [0.001, 0.25]], g(GOLD, wheel, KIND.gold), n(14));
    for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2; on.ball([Math.sin(a) * 0.16, 0.2, Math.cos(a) * 0.16], [0.035, 0.03, 0.035], g(ROSE, wheel), 6, 4); } on.place();
  });
  on.roll([[0, 1.75, -1.9], [0, 1.95, -2.25], [0.05, 1.6, -2.5], [0, 1.15, -2.5]], () => 0.055, cow(BONE.tail), n(12), n(6)); on.ball([0, 1.0, -2.5], [0.13, 0.24, 0.13], g(BLUE, BONE.tail), n(10), n(8));
  return on.done();
}
