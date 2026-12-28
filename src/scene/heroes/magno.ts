/** Magno as a hero: the figure of the boss, smaller, with a cape and a gold star. His power: sim/powers/magno.ts. */
import { Group, Matrix4, Mesh, TorusGeometry, Vector3 } from "three";
import { draw, drawPower, face, J, JOINT, JOINTS } from "../bosses/magno/model.ts";
import { bend, pose, type Pose } from "../bosses/magno/poses.ts";
import { createMany } from "../bricks/many.ts";
import { jointed, matte, piecesOf } from "../bricks/pieces.ts";
import type { MoodName } from "../bricks/face.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.64;
/** His face in each act. In all others he is glad. */
const MOOD: Record<string, MoodName> = { kick: "proud", spin: "shout", toss: "shout", swapIn: "shout", squashed: "dizzy", carried: "scared", flying: "dizzy", turned: "smug", sorry: "sad" };

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]), m4 = new Matrix4(), one = new Vector3(); root.name = "magno hero";
  let body: Mesh | null = null, coil: Mesh | null = null, bands: ReturnType<typeof createMany> | null=null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, way = 0;
  return {
    root,
    async prepare(tier) {
      if(body)return;
      const fine=tier==="high";
      joints=jointed(JOINTS,{rim:.55,gloss:.42});looks=face(fine);
      body=new Mesh(draw(fine,true),joints.material);
      coil=new Mesh(drawPower(fine),matte({gloss:.66}));
      body.name="Magno hero";coil.name="Magno coil";
      for(const mesh of [body,coil]){
        mesh.frustumCulled=false;
        mesh.matrixAutoUpdate=false;
        root.add(mesh);
      }
      bands=createMany(piecesOf([-1,1].map(f=>({
        shape:new TorusGeometry(.654,.041,5,21),turn:[-Math.PI/2+.229*f,0,0],color:f>0?"#59e8fb":"#ff975b",glow:.45
      }))),matte(),3);
      root.add(bands.mesh);
    },
    frame(m, shots, state, dt, time) {
      if(!body||!coil||!bands||!joints||!looks)return;
      body.visible=!!m;
      const s=shots[0];
      bands.mesh.visible=coil.visible=!!s;
      if(s){
        const k=s.act==="drop"?Math.max(.001,1-s.t/s.dur):1;
        coil.matrix.makeRotationY(-s.heading).multiply(m4.makeRotationZ(time*9)).scale(one.setScalar(k))
          .setPosition(s.pos[0],s.pos[1]+1.14,s.pos[2]);
        coil.matrixWorldNeedsUpdate=true;
        bands.show(state.units.filter(u=>s.units?.includes(u.id)),(_,mat,i)=>{
          mat.makeRotationY(time*13+i).scale(one.setScalar(k)).setPosition(0,.91,0);
        });
      }
      if (!m) return; way += (m.speed / SIZE) * dt; heroAt(body.matrix, m, SIZE); body.matrixWorldNeedsUpdate = true; if (!m.fresh) return;
      bend(joints.bones, now, pose(m.act === "swapIn" ? "cheer" : m.act, m.t, m.k, way, Math.min(1, m.speed / 6), time), 0.6);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[m.act] ?? "glad", m.tick);
    },
    clear(){
      for(const obj of [body,coil]){ obj?.geometry.dispose();(obj?.material as {dispose():void}|undefined)?.dispose(); }
      bands?.dispose();root.clear();body=coil=bands=joints=looks=null;
    },
  };
}
const CLAY={main:"#475564",second:"#f8dfa1",third:"#0a66c5",trim:"#ff5338",cape:"#d32b34",white:"#fffffe"};
export const hero: HeroFile = {
  id: "magno", body: { tall: 1.5, top: 1.55, thick: 0.4, wide: 0.5, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.45 : 0.45, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.75, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.55, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.4, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
