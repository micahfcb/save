/** Master Strings as a hero: the figure of the boss, smaller, with a cape and a gold star. His power: sim/powers/strings.ts. */
import { CylinderGeometry, Group, Matrix4, Mesh } from "three";
import { draw, face, J, JOINT, JOINTS } from "../bosses/strings/model.ts";
import { bend, pose, type Pose } from "../bosses/strings/poses.ts";
import { control } from "../worlds/marionettes/pads.ts";
import { createMany } from "../bricks/many.ts";
import { jointed, matte, piecesOf } from "../bricks/pieces.ts";
import type { MoodName } from "../bricks/face.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.526;
/** His face in each act. In all others he is glad. */
const MOOD: Record<string, MoodName> = { kick: "proud", spin: "shout", toss: "shout", swapIn: "shout", squashed: "dizzy", carried: "scared", flying: "dizzy", turned: "smug", sorry: "sad" };

function createPart(): HeroPart {
  const root = new Group(), spin=new Matrix4(), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "strings hero";
  let body: Mesh | null = null, strings: ReturnType<typeof createMany> | null=null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, way = 0;
  return {
    root,
    async prepare(tier) {
      if (body) return;
      joints = jointed(JOINTS, { rim: 0.8, gloss: 0.3 }); looks = face(); body = new Mesh(draw(tier === "high", true), joints.material);
      const sticks=control(),cord=new CylinderGeometry(.023,.023,1.48,6);
      strings=createMany(piecesOf([
        {shape:sticks,at:[0,2.61,0],size:.73,color:"#ed8538",turn:[-1.21,0,0]},
        ...[-1,1].map(s=>({shape:cord,at:[s*.364,1.924,0] as const,color:"#ffdf7e",glow:.4}))
      ]),matte(),3);
      body.name="strings hero"; strings.mesh.name="strings power";
      body.frustumCulled=false;body.matrixAutoUpdate=false;root.add(body,strings.mesh);
    },
    frame(m,shots,state,dt,time){
      if(!body||!strings||!joints||!looks)return;
      body.visible=m!==null;
      const s=shots[0],caught=state.units.filter(u=>s?.units?.includes(u.id));
      strings.show(caught,(u,mat,i)=>{
        const scale=s.act==="fade"?Math.max(.01,1-s.t/s.dur):1;
        mat.makeScale(scale,scale,scale).setPosition(0,(1-scale)*2.61,0);
        mat.premultiply(spin.makeRotationY(u.heading+.21*Math.sin(time*9+i)));
      });
      if (!m) return; way += (m.speed / SIZE) * dt; heroAt(body.matrix, m, SIZE); body.matrixWorldNeedsUpdate = true; if (!m.fresh) return;
      bend(joints.bones, now, pose(m.act === "swapIn" ? "cheer" : m.act, m.t, m.k, way, Math.min(1, m.speed / 6), time), 0.6);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[m.act] ?? "glad", m.tick);
    },
    clear() {
      body?.geometry.dispose(); joints?.material.dispose(); strings?.dispose();
      root.clear(); body=null; strings=null; joints=null; looks=null;
    },
  };
}
/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#087380", second: "#fbc88a", third: "#301d42", trim: "#ffbe43", cape: "#9f163f", white: "#ffffff" };
export const hero: HeroFile = {
  id: "strings", body: { tall: 1.5, top: 1.55, thick: 0.4, wide: 0.5, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.45 : 0.45, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.75, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.55, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.4, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
