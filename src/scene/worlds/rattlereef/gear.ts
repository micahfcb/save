/** Coral toy rattles and sleepy velvet clams. A soft rope bag stretches behind the hoop. */
import { AdditiveBlending, Color, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, RingGeometry } from "three";
import type { GameEvent, GameState, V3 } from "../../../contract.ts";
import { drawToy } from "../../bosses/rattle/model.ts";
import { matte } from "../../bricks/pieces.ts";
import { look } from "../../kit.ts";
import { Forge, type Style } from "../racetrack/forge.ts";
import { felt } from "./loom.ts";

const TAU = Math.PI * 2, R = 1.72, Y = 1.58, H = 1.48;
const mint = new Color("#6effcf"), blue = new Color("#a6d8ff"), amber = new Color("#ffd782"), mauve = new Color("#dea0f8");
const cloth = (c: string, k = 0): Style => ({ c, k });
const circle = (n: number, at: (a: number) => V3): V3[] => Array.from({ length: n }, (_, i) => at(i * TAU / n));
const span = (n: number, at: (k: number) => V3): V3[] => Array.from({ length: n + 1 }, (_, i) => at(i / n));
const clamp = (x: number) => Math.max(0, Math.min(1, x));

function makeHoop(low: boolean) {
  const f = new Forge(.36, low), n = low ? 24 : 44;
  const arc = (a: number, depth: number): V3 => [Math.sin(a) * R, Y + Math.cos(a) * H, depth];
  f.tube(circle(n, (a) => arc(a, 0)), .185, low ? 6 : 10, cloth("#2d9f9f"), true);
  f.tube(circle(n, (a) => arc(a, -.145)), .077, low ? 5 : 8, cloth("#70e1cd", 3), true);
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + .12;
    f.tube(span(4, (k) => arc(a + (k - .5) * .25, -.045)), .212, low ? 6 : 10, cloth("#efbd72"));
    const p = arc(a, -.17);
    f.egg([p[0], p[1], -.175], [.080, .082, .063], cloth("#ffe6a1", 3), 7, 5);
  }
  for (const s of [-1, 1]) {
    f.egg([s * 1.14, .11, .015], [.73, .22, .57], cloth("#287f87"), low ? 10 : 16, 6, .64);
    f.tube([[s * 1.35, .11, .28], [s * 1.44, .69, .03], [s * 1.60, 1.04, .04]], .113, 7, cloth("#cda87d"));
  }
  return f.done();
}

function makeBag(low: boolean) {
  const f = new Forge(0,low), count = low ? 12 : 20;
  const at = (a: number, k: number): V3 => {
    const scale = .99 - .70 * k ** 1.75;
    return [Math.sin(a) * R * scale, Y + Math.cos(a) * H * scale - k * .34, .14 + k * 1.59];
  };
  for (let i = 0; i < count; i++) {
    const a = i * TAU / count, step = low ? .49 : .39;
    for (const s of [-1, 1]) f.tube(span(low ? 6 : 9, (k) => at(a + s * k * step, k)), low ? .018 : .023, low ? 4 : 5, cloth(i % 3 ? "#acc7b7" : "#c6d4b4"));
  }
  for (const k of [.045,.35,.67,.99]) f.tube(circle(count, (a) => at(a,k)), .034, 5, cloth("#9dc5b9"), true);
  const clasp = at(0,1);
  f.egg([0,clasp[1] - .34,clasp[2] + .04],[.25,.32,.14],cloth("#c9ad77"), 12, 8);
  return f.done();
}

function clam(low: boolean, upper: boolean) {
  const f = new Forge(0,low), n = low ? 14 : 25, rows = low ? 6 : 11;
  const at = (k: number, a: number, top: boolean): V3 => {
    const edge = 1 + .091 * Math.sin(a * 7), s = upper ? 1 : .94, x = Math.sin(a) * k * .86 * edge * s;
    const z = .56 + Math.cos(a) * k * .61 * edge * s, loft = Math.sqrt(Math.max(0,1-k*k));
    return [x, (top ? .075 + (upper ? .32 : .12) * loft : .079 - .05 * loft), z];
  };
  const tones = upper ? ["#e089ab","#f2a8bb","#faaebe"] : ["#be749d","#d98fb4","#f8b1bd"];
  const layer = (top: boolean) => f.net(Array.from({length:rows+1},(_,j)=>circle(n,(a)=>at(.001+j*.999/rows,a,top))), (i,j) => cloth(top ? tones[(j+1)%7<2?1:0] : tones[2]), true, !top);
  layer(true); layer(false);
  f.tube(circle(n,(a)=>at(1,a,true)), .042, 5, cloth(tones[2]), true);
  if(upper) {
    for(const s of [-1,1]) f.tube(span(7,(k)=>[s*.26+(k-.5)*.21,.20-.032*Math.sin(k*Math.PI),1.05+.031*Math.sin(k*Math.PI)]), .028, 5, cloth("#794670"));
    f.tube([[-.085,.207,1.077],[0,.184,1.114],[.082,.206,1.079]], .022, 5, cloth("#974c78"));
  } else f.egg([0,.20,.69],[.21,.205,.21],cloth("#fcdf9e",3),low ? 11 : 19,low ? 7 : 10);
  return f.done();
}

export function createGear(low: boolean) {
  const root = new Group(), hoop = new Group(), shells = [new Group(), new Group()];
  const rim = new Mesh(makeHoop(low),felt()), bag = new Mesh(makeBag(low),felt());
  rim.name="reef hoop"; bag.name="reef rope net";
  hoop.add(rim,bag);
  const shellMaterial = felt(), topShape = clam(low,true), baseShape = clam(low,false);
  const lids = shells.map((shell) => { const base = new Mesh(baseShape,shellMaterial), lid = new Mesh(topShape,shellMaterial); lid.position.y = .17; shell.add(base,lid); shell.name="reef sleepy clam"; return lid; });
  const toyShape = drawToy(!low), toyMaterial = matte({ gloss:.36, rim:.5 }), toys = new InstancedMesh(toyShape,toyMaterial,2);
  toys.name="reef rattles"; toys.frustumCulled=false;
  const flat = new RingGeometry(.75,1,low?26:40).rotateX(-Math.PI/2), signalMaterial = new MeshBasicMaterial({ side:DoubleSide, transparent:true, blending:AdditiveBlending, opacity:.81, depthWrite:false, toneMapped:false });
  const signals = new InstancedMesh(flat,signalMaterial,20);
  signals.name="reef sound and aim rings"; signals.frustumCulled=false; signals.renderOrder=3;
  root.add(hoop,...shells,toys,signals);
  const at = new Matrix4(), flip = new Matrix4(), tint = new Color();
  let amount = 0, eye = 0;
  let splash: { at: V3; time: number } | null = null;
  const wave = (p: V3, radius: number, color: Color, power: number, skinny = 1, angle = 0) => {
    if(amount>=20 || power <= .005) return;
    at.makeRotationY(angle).multiply(flip.makeScale(radius,1,radius*skinny)).setPosition(p[0],p[1],p[2]);
    signals.setMatrixAt(amount,at);
    signals.setColorAt(amount++,tint.copy(color).multiplyScalar(power));
  };
  const sound = (p: V3,t: number,c: Color) => {
    for(let i=0;i<3;i++) {
      const k=(t*1.75+i/3)%1, fade = (1-k)**2 * .75;
      wave([p[0],.044+i*.012,p[2]],.65+k*2.9,c,fade);
    }
  };
  return {
    root,
    frame(state: GameState,events: GameEvent[],time: number) {
      for (const event of events) if (event.type === "boss" && event.what === "splash" && event.pos) splash = { at: event.pos, time: state.time };
      const b = state.boss?.id === "rattle" ? state.boss : null, drawing = b ?? state.idea, parts = drawing?.parts, x = drawing?.x;
      const ring = parts?.[1];
      root.visible = !!ring;
      look.uSpot.value[0].set(0,-99,0,0);
      look.uSpot.value[1].set(0,-99,0,0);
      if (!parts || !ring || !x) return;
      amount = eye = 0;
      hoop.position.set(...ring.pos);
      hoop.rotation.y = Math.PI-ring.heading;
      const stretched = ring.act === "full", pull = stretched ? .36 + .11*Math.sin(time*11)*Math.exp(-ring.t*.6) : b?.act === "thread" ? .29*clamp(b.t/b.dur) : 0;
      bag.scale.z = 1 + pull;
      bag.rotation.y = stretched ? .08*Math.sin(time*5.5) : 0;
      const dark = x.dark ?? 0;
      look.uSpot.value[0].set(ring.pos[0],1.45,ring.pos[2],.25 + dark*.25 + Number(stretched)*.2);
      look.uSpotLook.value[0].set(.34,1.35,1.38,4.4);
      for (const i of [0,2]) {
        const toy = parts[i];
        if (!toy || toy.act === "hidden") continue;
        const rolling = toy.act === "roll", moving = rolling || toy.act === "back", calls = toy.act === "rings" || toy.act === "net";
        const yaw = toy.act === "lies" ? Math.PI - ring.heading : Math.PI - toy.heading;
        const wobble = calls || rolling ? Math.sin(toy.t*22)*.17 : .08 * Math.sin(time*3);
        const pitch = Math.PI/2 +(moving ? (rolling ? 4.2 : 5.1)*toy.t : .2) + wobble;
        const size = i===2 ? .99 : 1.10;
        at.makeRotationY(yaw).multiply(flip.makeRotationX(pitch)).multiply(flip.makeScale(size,size,size)).setPosition(toy.pos[0],toy.pos[1]+.52+(toy.act==="held"?.19:0),toy.pos[2]);
        toys.setMatrixAt(eye++,at);
        if (calls || rolling) sound(toy.pos,toy.t,amber);
        if (toy.act === "lies" && x.pick === i) {
          look.uSpot.value[1].set(toy.pos[0],1.04,toy.pos[2],.23 + dark*.36);
          look.uSpotLook.value[1].set(1.40,.63,.32,3.6);
          wave([toy.pos[0],.054,toy.pos[2]],.88,amber,.25+.10*Math.sin(time*4));
        }
      }
      for (let i=0;i<2;i++) {
        const part=parts[i+3], shell=shells[i], lid=lids[i];
        shell.visible=!!part && part.act !== "hidden";
        if (!part || !shell.visible) continue;
        shell.position.set(...part.pos);
        shell.rotation.y=i===0 ?.15 : -.20;
        const noisy=part.act==="rattle";
        lid.rotation.x=noisy ? -.26-.23*Math.abs(Math.sin(part.t*21)) : -.055-.031*Math.sin(time*1.8+i);
        if (noisy) sound(part.pos,part.t,mauve);
      }
      const aim = parts[x.pick ?? 0];
      if (aim?.act === "lies" && x.near) {
        const p = aim.pos, dx = ring.pos[0]-p[0], dz = ring.pos[2]-p[2];
        const n = Math.min(8, Math.ceil(Math.hypot(dx,dz)*1.06));
        for(let i=0;i<n;i++){
          const k=(i+.8)/n, color=x.ok ? mint : blue;
          wave([p[0]+dx*k,.045,p[2]+dz*k],.095+k*.13,color,(x.ok?.76:.27)*(1-k*.31),1.22,Math.PI-ring.heading);
        }
      }
      if (splash && state.time - splash.time < .72) {
        const k = clamp((state.time - splash.time) / .72);
        wave([splash.at[0],.079,splash.at[2]],1.14+4*k,blue,(1-k)*.73);
        wave([splash.at[0],.059,splash.at[2]],.44+2.7*k,mint,(1-k)*.53);
      }
      toys.count = eye;
      signals.count=amount;
      toys.instanceMatrix.needsUpdate = signals.instanceMatrix.needsUpdate = true;
      if(signals.instanceColor) signals.instanceColor.needsUpdate=true;
    },
    dispose() {
      look.uSpot.value[0].set(0,-99,0,0); look.uSpot.value[1].set(0,-99,0,0);
      for(const mesh of [rim,bag,toys,signals]) { mesh.geometry.dispose(); mesh.material.dispose(); }
      for(const instanced of [toys,signals]) instanced.dispose();
      shellMaterial.dispose(); topShape.dispose(); baseShape.dispose();
      root.clear();
    },
  };
}
