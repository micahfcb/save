/** The floor trays and the same plasters that go on the bear. */
import { Color, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, OctahedronGeometry, TorusGeometry, Vector3 } from "three";
import type { GameEvent, GameState, V3 } from "../../../contract.ts";
import { drawPlaster, PLASTER_COLORS } from "../../bosses/booboo/model.ts";
import { matte } from "../../bricks/pieces.ts";
import { Forge, spot, type Style } from "../racetrack/forge.ts";
import { PLASTERS } from "../../../worlds/booclinic.ts";
import { fabric } from "./surfaces.ts";

const TAU = Math.PI * 2, COUNT = 3;
const TINT = ["#efc0a6", "#9dcee0", "#eed189"];
const colors = PLASTER_COLORS.map((c)=>new Color(c));
const cloth = (c: string, k = 0): Style => ({ c, k });
const clamp = (x: number) => Math.max(0, Math.min(1,x));

function hem(shape: number, n: number): [number, number][] {
  if (shape === 2) {
    const star: [number, number][] = Array.from({length:10},(_,i)=>{
      const a=i*TAU/10, r=i%2?.67:1.23;
      return [Math.sin(a)*r,-Math.cos(a)*r];
    });
    return star.flatMap(([x,z],i)=>{
      const [u,v]=star[(i+1)%star.length];
      return [[.91*x+.09*u,.91*z+.09*v],[.09*x+.91*u,.09*z+.91*v]];
    });
  }
  return Array.from({length:n},(_,i)=>{
    const a=i*TAU/n, c=Math.cos(a), s=Math.sin(a);
    return shape===0 ? [c*1.05,s*.96] : [c*.68+Math.sign(c)*.59,s*.74];
  });
}

function plates(low: boolean) {
  const f=new Forge(.18,low), n=low?22:36;
  const layers = [[.001,.035],[.91,.044],[1,.079],[1,.113],[.96,.175],[.86,.205],[.001,.223]] as const;
  for (let i=0;i<COUNT;i++) {
    const [x,,z]=PLASTERS[i], line=hem(i,n);
    f.place(spot(x,0,z));
    f.net(layers.map(([r,y])=>line.map(([u,v]):V3=>[u*r,y,v*r])),(j)=>cloth(j<5?TINT[i]:"#fae5c7"),true);
    f.tube(line.map(([u,v]):V3=>[u*.93,.181,v*.93]),.037,5,cloth(PLASTER_COLORS[i]),true);
    if(!low)for(let j=0;j<line.length;j+=2){
      const [u,v]=line[j], [a,b]=line[(j+1)%line.length];
      f.tube([[u*.87,.203,v*.87],[(u*.65+a*.35)*.87,.209,(v*.65+b*.35)*.87]],.021,4,cloth("#ffebdb"));
    }
  }
  return f.done();
}

export function createPlasters(low: boolean) {
  const root = new Group();
  const tray = new Mesh(plates(low),fabric());
  tray.name="clinic stitched plaster trays";
  const fabricPlaster = matte({ gloss:.21, rim:.48 });
  const patches=Array.from({length:COUNT},(_,i)=>{
    const mesh=new Mesh(drawPlaster(i,!low),fabricPlaster);
    mesh.name=["clinic coral round plaster","clinic blue long plaster","clinic golden star plaster"][i];
    return mesh;
  });
  const glow = new Mesh(new TorusGeometry(1.02,.045,6,40).rotateX(-Math.PI/2),new MeshBasicMaterial({ color: 0xffebcb, transparent:true, opacity:.86, depthWrite:false }));
  glow.name="clinic lit plaster tray";
  glow.visible=false;
  const scatter = new InstancedMesh(new OctahedronGeometry(1),new MeshBasicMaterial({ color:"#ffffff" }),24);
  scatter.name="clinic sticker sparkles";
  scatter.frustumCulled=false;
  root.add(tray,...patches,glow,scatter);
  const matrix=new Matrix4(), scalar=new Vector3(), tint=new Color();
  let spark: { at: V3; tick: number; tint: Color } | undefined;
  let crumbs = 0;
  const crystal = (x: number,y: number,z: number,size: number,turn: number, color: Color) => {
    if(crumbs>=24)return;
    matrix.makeRotationZ(turn).scale(scalar.set(size,size*1.64,size)).setPosition(x,y,z);
    scatter.setMatrixAt(crumbs,matrix);
    scatter.setColorAt(crumbs++,color);
  };
  return {
    root,
    frame(state:GameState,events:GameEvent[],time:number) {
      const b=state.boss?.id==="booboo"?state.boss:null, data=b??state.idea;
      root.visible=!!data?.parts?.length;
      if(!data?.parts?.length)return;
      for (const event of events) if(event.type==="boss" && event.what==="stick" && event.pos) {
        const shape=data.x.sent;
        spark={ at:event.pos, tick:state.time, tint:colors[shape]??colors[2] };
      }
      crumbs=0;
      for(let i=0;i<COUNT;i++) {
        const part=data.parts[i], mesh=patches[i];
        mesh.visible=!!part && part.act!=="hidden";
        if(!part || !mesh.visible)continue;
        const ready=part.act==="ready", take=part.act==="take", flight=part.act==="fly", t=part.t, k=part.dur?clamp(t/part.dur):0;
        const rocking=Math.sin(time*3+i)*.047;
        mesh.position.set(part.pos[0],part.pos[1]+(ready?.54 + rocking:take?.27*(1-k):0),part.pos[2]);
        mesh.rotation.order="YXZ";
        mesh.rotation.y=ready?0:Math.PI-part.heading+Math.PI*k*.63;
        mesh.rotation.x=ready?-.61+rocking:flight?-.31+Math.sin(k*TAU)*.39:-.36;
        mesh.rotation.z=ready?[-.11,.17,-.13][i]:Math.sin(k*Math.PI)*.88;
        const size=ready?1.28:1.09;
        mesh.scale.setScalar(size);
        if(flight) for(let j=1;j<7;j++) {
          const d=j*.23, a=j*1.77+k;
          crystal(part.pos[0]-Math.sin(part.heading)*d + Math.cos(a)*.15,part.pos[1]-.22*d+Math.sin(a)*.16,part.pos[2]+Math.cos(part.heading)*d,.052*(1-j/8),j*.93,colors[i]);
        }
      }
      const want=b?.x.shape ?? -1;
      glow.visible=want>=0 && data.parts[want]?.act==="ready";
      if(glow.visible){
        const [x,,z]=PLASTERS[want], k=.5+.5*Math.sin(time*4.0);
        glow.material.color.copy(colors[want]).lerp(tint.set("#fff2c9"),.34);
        glow.material.opacity=.53+.27*k;
        glow.position.set(x,.18,z);
        glow.scale.setScalar(1.08+.095*k);
      }
      if(spark){
        const k=clamp((state.time-spark.tick)/.72);
        if(k===1)spark=undefined;
        else for(let j=0;j<8;j++){
          const a=j*TAU/8,r=.20+k*1.06,[x,y,z]=spark.at;
          crystal(x+Math.cos(a)*r,y+.55*Math.sin(Math.PI*k)+Math.sin(a)*r*.43,z+Math.sin(a)*r*.60,.10*(1-k),a,spark.tint);
        }
      }
      scatter.count=crumbs;
      scatter.instanceMatrix.needsUpdate=true;
      if(scatter.instanceColor)scatter.instanceColor.needsUpdate=true;
    },
    dispose(){
      for(const mesh of [tray,...patches,glow,scatter])mesh.geometry.dispose();
      tray.material.dispose();fabricPlaster.dispose();glow.material.dispose();scatter.material.dispose();scatter.dispose();
      root.clear();
    },
  };
}
