/** Cammy as a hero: the figure of the boss, smaller, with a cape and a gold star. His power: sim/powers/cammy.ts. */
import { Group, Mesh, Vector3 } from "three";
import { draw, face, veil, J, JOINT, JOINTS } from "../bosses/cammy/model.ts";
import { bend, pose, type Pose } from "../bosses/cammy/poses.ts";
import { createMany } from "../bricks/many.ts";
import { jointed, matte } from "../bricks/pieces.ts";
import type { MoodName } from "../bricks/face.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.58;
/** His face in each act. In all others he is glad. */
const MOOD: Record<string, MoodName> = { kick: "proud", spin: "shout", toss: "shout", swapIn: "shout", squashed: "dizzy", carried: "scared", flying: "dizzy", turned: "smug", sorry: "sad" };

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]), one = new Vector3(); root.name = "cammy hero";
  let body: Mesh | null = null, shotsView: ReturnType<typeof createMany> | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, way = 0;
  return {
    root,
    async prepare(tier) {
      if(body)return;
      const fine=tier==="high";
      joints=jointed(JOINTS,{rim:.42,gloss:.22}); looks=face(fine);
      body=new Mesh(draw(fine,true),joints.material);
      body.name="cammy hero";
      body.matrixAutoUpdate=false;body.frustumCulled=false;
      shotsView=createMany(veil(fine),matte({gloss:.23}),2);
      shotsView.mesh.name="cammy power";
      root.add(body,shotsView.mesh);
    },
    frame(m,shots,_state,dt,time){
      if(!body||!shotsView||!joints||!looks)return;
      body.visible=m!==null;
      shotsView.mesh.visible=shots.length>0;
      shotsView.mesh.count=Math.min(2,shots.length);
      shotsView.show(shots,(s,mat,i)=>{
        const k=s.act==="ambush"?1+.85*Math.min(1,s.t/s.dur):1;
        mat.makeRotationY(time*1.7).scale(one.set(k,1,k));
      });
      if (!m) return;
      const cloaked=m.shot?.act==="cloak";
      joints.material.color.setHex(m.act==="turned"?0xb69afa:cloaked?0x366580:0xffffff);
      joints.material.opacity=cloaked?.28:1;
      if(joints.material.transparent!==cloaked){
        joints.material.transparent=cloaked;
        joints.material.depthWrite=!cloaked;
        joints.material.needsUpdate=true;
      }
      way += (m.speed / SIZE) * dt; heroAt(body.matrix, m, SIZE); body.matrixWorldNeedsUpdate = true; if (!m.fresh) return;
      bend(joints.bones, now, pose(m.act === "swapIn" ? "cheer" : m.act, m.t, m.k, way, Math.min(1, m.speed / 6), time), 0.6);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[m.act] ?? "glad", m.tick);
    },
    clear(){
      body?.geometry.dispose(); joints?.material.dispose(); shotsView?.dispose();
      root.clear(); body=shotsView=joints=looks=null;
    },
  };
}
const CLAY={main:"#259586",second:"#fff0bc",third:"#412355",trim:"#ffbf48",cape:"#cb3267",white:"#fff7de"};
export const hero: HeroFile = {
  id: "cammy", body: { tall: 1.5, top: 1.55, thick: 0.4, wide: 0.5, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.45 : 0.45, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.75, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.55, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.4, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
