/** Tilt joins the cast, and sets three bumper caps in the path of the crooks. */
import { Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, RingGeometry, Vector3 } from "three";
import type { GameState, PowerShot } from "../../contract.ts";
import { bumperMark, BUMPER_COLORS, createBumper } from "../bosses/tilt/bumper.ts";
import { BLUE, createTiltRig, CYAN, GOLD, J, JOINT, MAGENTA, SILVER } from "../bosses/tilt/model.ts";
import { bend, moodOf, pose, pulseOf, type Pose } from "../bosses/tilt/poses.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

const SIZE = 1.04, OFFSETS = [-1.24,0,1.24], R = 2.48, MAX_SPARKS = 12;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };

function createPart(): HeroPart {
  const root = new Group(), patch = new Group(), now: Pose = JOINT.map(() => [0,0,0]), place = new Matrix4(), size = new Vector3();
  root.name = "Tilt hero";
  patch.name = "three pinball bumpers";
  let body: ReturnType<typeof createTiltRig> | null = null, row: ReturnType<typeof createBumper>[] = [];
  let rings: Mesh<RingGeometry,MeshBasicMaterial>[] = [], limit: Mesh<RingGeometry,MeshBasicMaterial> | null = null;
  let sparks: InstancedMesh | null = null, way = 0;

  function show(s: PowerShot, state: GameState, time: number) {
    if (!limit || !sparks) return;
    const k = clamp(s.t / Math.max(.001,s.dur)), set = s.act === "set", fading = s.act === "fade";
    const arrive = set ? smooth(k) : 1, live = fading ? 1 - k : 1;
    const pop = s.act === "bump" ? Math.max(0,sinPulse(k)) : 0;
    const radius = Math.max(.02,s.r);
    patch.position.set(...s.pos);
    patch.rotation.y = Math.PI - s.heading;
    patch.scale.setScalar(1);
    limit.scale.set(radius,1,radius);
    limit.material.opacity = live * (.38 + .18 * arrive + .40 * pop);
    for (let i = 0; i < row.length; i++) {
      const b = row[i], ring = rings[i];
      const x = OFFSETS[i] * radius / R * (.31 + .69 * arrive);
      const z = (i === 1 ? .42 : -.11) * radius / R * arrive;
      const zap = pop * (.69 + .30 * Math.sin(i * .82 + k * 8));
      const height = .085 * Math.sin(Math.PI * arrive);
      b.root.position.set(x,height,z);
      b.root.scale.set(.36 + .64 * arrive,Math.max(.025,(.25 + .75 * arrive) * live),.36 + .64 * arrive);
      b.rebound(.20 * zap,zap);
      b.root.visible = live > .035;
      ring.position.set(x,.021,z);
      const wave = .51 + .72 * k;
      ring.scale.set(wave,1,wave);
      ring.material.opacity = zap * live * .88;
    }
    let n = 0;
    if (s.act === "bump" && s.units) for (const id of s.units) {
      const u = state.units.find(unit => unit.id === id);
      if (!u || n > MAX_SPARKS - 2) continue;
      for (const j of [-1,1]) {
        const r = .20 * (1 - .90 * k), sweep = j * (.27 + k * .36);
        place.makeRotationZ((time * 5 + j) * j).scale(size.set(r,r,r))
          .setPosition(u.pos[0] + sweep,u.pos[1] + .87 + j * .16,u.pos[2] - .11);
        sparks.setMatrixAt(n++,place);
      }
    }
    sparks.count = n;
    sparks.visible = n > 0;
    sparks.instanceMatrix.needsUpdate = true;
    (sparks.material as MeshBasicMaterial).opacity = (1 - k) * .92;
  }

  return {
    root,
    async prepare(tier) {
      if (body) { body.root.visible = true; return; }
      const fine = tier === "high";
      body = createTiltRig(fine,true);
      row = OFFSETS.map((_,i)=>createBumper(fine,i));
      const ring = new RingGeometry(.88,1,fine ? 42 : 22).rotateX(-Math.PI/2);
      rings = BUMPER_COLORS.map(color => new Mesh(ring,new MeshBasicMaterial({ color,transparent:true,depthWrite:false })));
      limit = new Mesh(new RingGeometry(.958,1,fine ? 62 : 36).rotateX(-Math.PI / 2),
        new MeshBasicMaterial({ color: "#a4f1e3",transparent:true, depthWrite:false }));
      limit.position.y = .024;
      for (const r of [...rings,limit]) { r.renderOrder=2; r.frustumCulled=false; }
      sparks = new InstancedMesh(bumperMark(),new MeshBasicMaterial({ color:"#fff0ab",transparent:true,depthWrite:false }),MAX_SPARKS);
      sparks.name = "bumper stars";
      sparks.frustumCulled = false;
      sparks.renderOrder = 5;
      sparks.scale.setScalar(.001);
      patch.add(limit,...rings,...row.map(b=>b.root));
      patch.scale.setScalar(.001);
      root.add(body.root,patch,sparks);
    },
    frame(m, shots, state, dt, time) {
      if (!body || !sparks) return;
      body.root.visible = m !== null;
      const s = shots[0];
      patch.visible = !!s;
      if (s) { sparks.scale.setScalar(1); show(s,state,time); }
      else sparks.visible = false;
      if (!m) return;
      way += m.speed * dt / SIZE;
      heroAt(body.root.matrix,m,SIZE);
      body.root.matrixWorldNeedsUpdate = true;
      if (!m.fresh) return;
      const act = m.act === "swapIn" ? "cheer" : m.act;
      bend(body.bones,now,pose(act,m.t,m.k,way,Math.min(1,m.speed / 5.8),time,{mask:m.masked || m.act === "turned"}),.72);
      body.face.frame(body.bones,body.bones[J.head],moodOf(act,m.k),m.tick,[.32 * m.aside / Math.max(1,m.speed),-.04]);
      body.pulse(s?.act === "bump" ? .50 * sinPulse(clamp(s.t/s.dur)) : pulseOf(act,m.t,m.k));
    },
    clear() {
      body?.clear();
      row.forEach(b=>b.clear());
      rings[0]?.geometry.dispose();
      rings.forEach(r=>r.material.dispose());
      limit?.geometry.dispose(); limit?.material.dispose();
      sparks?.geometry.dispose(); (sparks?.material as MeshBasicMaterial | undefined)?.dispose(); sparks?.dispose();
      patch.clear(); root.clear();
      body = null; row = []; rings = []; limit = null; sparks = null; way = 0;
    },
  };
}

const sinPulse = (k: number) => Math.sin(Math.PI * Math.min(1,k * 1.76)) * (1 - .3 * k);
const CLAY = { main:SILVER, second:"#edf3f6", third:BLUE, trim:CYAN, cape:MAGENTA, white:"#fff9e6", dark:GOLD };
export const hero: HeroFile = {
  id:"tilt", body:{ tall:1.41,top:1.44,thick:.72,wide:.64,stride:.69,swing:0,bob:.02,moves:PAL },
  colors:paint(CLAY), turned:paint(CLAY,{color:"#576394",amount:.64}),
  load:async()=>({
    model:{ bones:[{name:"body",pos:[0,0,0],parent:-1},{name:"head",pos:[0,.80,.10],parent:0},
      ...(["L","R"] as const).flatMap((s,n)=>{
        const x=n?-.56:.56, i=2+n*3;
        return [{name:`arm${s}`,pos:[x,.67,.08],parent:0},{name:`fore${s}`,pos:[x*1.10,.58,.15],parent:i},
          {name:`hand${s}`,pos:[x*1.20,.48,.23],parent:i+1}] as {name:string;pos:[number,number,number];parent:number}[];
      })] },
    part:createPart(),
  }),
};
