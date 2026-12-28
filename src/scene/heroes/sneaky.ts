/** Sneaky Pete as a hero: the figure of the boss, smaller, with a cape and a gold star. His power: sim/powers/sneaky.ts. */
import { Group, CylinderGeometry, Mesh, MeshBasicMaterial, TorusGeometry } from "three";
import { draw, face, J, JOINT, JOINTS } from "../bosses/sneaky/model.ts";
import { bend, pose, type Pose } from "../bosses/sneaky/poses.ts";
import { createMany } from "../bricks/many.ts";
import { jointed, matte, piecesOf } from "../bricks/pieces.ts";
import type { MoodName } from "../bricks/face.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = .548;
/** His face in each act. In all others he is glad. */
const MOOD: Record<string, MoodName> = { kick: "proud", spin: "shout", toss: "shout", swapIn: "shout", squashed: "dizzy", carried: "scared", flying: "dizzy", turned: "smug", sorry: "sad" };

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "sneaky hero";
  let body: Mesh | null = null, beam: Mesh<CylinderGeometry, MeshBasicMaterial> | null = null, hits: ReturnType<typeof createMany> | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, way = 0;
  return {
    root,
    async prepare(tier) {
      if (body) return;
      joints = jointed(JOINTS, {rim:.48, gloss:.12});
      looks = face();
      body = new Mesh(draw(tier==="high", true), joints.material);
      beam = new Mesh(new CylinderGeometry(.31,3.76,9.35,24,1,true).translate(0,-4.675,0).rotateX(Math.PI/2),
        new MeshBasicMaterial({color:"#fff3a2",transparent:true,depthWrite:false,opacity:.18}));
      hits = createMany(piecesOf([{shape:new TorusGeometry(.71,.06,6,24),turn:[-Math.PI/2,0,0],color:"#fff295",glow:.6}]),matte(),3);
      body.matrixAutoUpdate=false;
      body.frustumCulled=false;
      beam.visible=false;
      root.add(body,beam,hits.mesh);
    },
    frame(m, shots, state, dt, time) {
      if (!body || !beam || !hits || !joints || !looks) return;
      body.visible=!!m;
      const s=shots[0];
      beam.visible=!!s;
      const k=s?.act==="fade"? Math.max(0,1-s.t/s.dur):1;
      if(s){
        beam.position.set(...s.pos);
        beam.rotation.y=-s.heading;
        beam.material.opacity=.19*k;
      }
      hits.show(s?state.units.filter(u=>s.units?.includes(u.id)):[],(_,mat,i)=>{
        mat.makeScale(k,1,k).setPosition(0,1.56+.17*Math.sin(time*9+i),0);
      });
      if (!m) return; way += (m.speed / SIZE) * dt; heroAt(body.matrix, m, SIZE); body.matrixWorldNeedsUpdate = true; if (!m.fresh) return;
      bend(joints.bones, now, pose(m.act === "swapIn" ? "cheer" : m.act, m.t, m.k, way, Math.min(1, m.speed / 6), time), 0.6);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[m.act] ?? "glad", m.tick);
    },
    clear() {
      body?.geometry.dispose(); joints?.material.dispose(); hits?.dispose();
      beam?.geometry.dispose(); beam?.material.dispose();
      root.clear(); body=beam=hits=joints=looks=null;
    },
  };
}
/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#52676b", second: "#ffe5ac", third: "#2a3747", trim: "#ffbf33", cape: "#aa3824", white: "#ffffff" };
export const hero: HeroFile = {
  id: "sneaky", body: { tall: 1.5, top: 1.55, thick: 0.4, wide: 0.5, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.45 : 0.45, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.75, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.55, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.4, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
