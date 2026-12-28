/** Two tapes and rows of brass teeth close just behind the real slider. */
import { BufferAttribute,BufferGeometry,Color,DoubleSide,Group,InstancedMesh,Matrix4,Mesh,ShaderMaterial,Vector3 } from "three";
import type { Boss } from "../../../contract.ts";
import { ZIP_TRACKS,zipPose } from "../../../sim/zip-route.ts";
import { SHADE,look } from "../../kit.ts";
import { Forge } from "../racetrack/forge.ts";
import { cloth,ink } from "./denim.ts";

const COLORS=["#55b1b1","#d585a2","#61a7be","#d69594"].map(c=>new Color(c));
const BRASS=["#ffe7a5","#ffe9bb","#ffdfa3","#ffe2b4"].map(c=>new Color(c));
const STOCK=new Color("#d6a36a");

function tapeColor(route:number){
  return new ShaderMaterial({
    name:"woven zipper tape, stitches and open seam",side:DoubleSide,
    uniforms:{...look,uDye:{value:COLORS[route]},uClosed:{value:0},uFocus:{value:0}},
    vertexShader:`
      attribute vec3 aClosed;attribute vec2 aTape;
      uniform float uClosed;
      varying vec3 vW;varying vec2 vTex,vTape;
      void main(){
        vTex=uv;vTape=aTape;
        float k=smoothstep(-.18,.24,uClosed-aTape.x);
        vec4 p=modelMatrix*vec4(mix(position,aClosed,k),1.);
        vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vW;varying vec2 vTex,vTape;uniform vec3 uDye;uniform float uClosed,uFocus;
      float stripe(float x,float w){return 1.-smoothstep(w,w+.007+fwidth(x)*.56,abs(x));}
      void main(){
        float d=vTex.x;
        float weave=(sin(vW.x*81.+vW.z*65.)+cos(vW.x*73.-vW.z*84.))*.13*(1.-smoothstep(.038,.093,length(fwidth(vW))));
        vec3 c;
        if(vTape.y<.5){
          float lip=abs(d-.5)*2.;
          c=mix(vec3(.016,.018,.036),vec3(.079,.068,.139),lip*lip+weave*.13);
          float old=1.-smoothstep(.011,.031,abs(fract(vTape.x*4.1)-.5));
          c+=old*vec3(.046,.044,.07)*lip;
        }else{
          float rib=.5+.5*cos(vTape.x*84.);
          float shadow=smoothstep(.04,.34,d);
          c=uDye*(.39+.47*shadow+.07*rib+weave*.12);
          c=mix(c,uDye*.47,stripe(d-.044,.035)*.46);
          c=mix(c,uDye*.29,stripe(d-.975,.033)*.56);
          float run=step(.29,fract(vTape.x*3.82+.23*vTape.y));
          float stitch=(stripe(d-.74,.020)+stripe(d-.88,.018))*.61*run;
          c=mix(c,vec3(.96,.73,.56),min(1.,stitch));
          float now=exp(-abs(uClosed-vTape.x)*2.45)*uFocus;
          c+=uDye*now*.30;
        }
        gl_FragColor=vec4(shadeFinish(c,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

function tapeGeometry(i:number){
  const track=ZIP_TRACKS[i],length=track.length,positions:number[]=[],tight:number[]=[],uv:number[]=[],samples:number[]=[],index:number[]=[];
  const steps=Math.ceil(length/.21), stops=[...Array.from({length:steps+1},(_,j)=>length*j/steps),...track.runs.slice(1).map(s=>s.from)]
    .sort((a,b)=>a-b).filter((a,j,arr)=>j===0||a-arr[j-1]>.001);
  const pieces=[
    {open:[-.49,.49],closed:[-.019,.019],height:.042},
    {open:[-.41,-1.03],closed:[-.087,-.707],height:.102},
    {open:[.41,1.03],closed:[.087,.707],height:.102},
  ];
  for(const [side,stock] of pieces.entries()){
    const start=positions.length/3,w=4;
    for(const [j,s] of stops.entries()){
      const {pos}=zipPose(i,s),a=zipPose(i,s-.061).pos,b=zipPose(i,s+.061).pos;
      const vx=b[0]-a[0],vz=b[2]-a[2],len=Math.hypot(vx,vz)||1,tx=vz/len,tz=-vx/len;
      for(let k=0;k<w;k++){
        const r=k/(w-1),open=stock.open[0]+(stock.open[1]-stock.open[0])*r;
        const close=stock.closed[0]+(stock.closed[1]-stock.closed[0])*r;
        const y=stock.height+(side?Math.sin(Math.PI*r)*.024:0);
        positions.push(pos[0]+tx*open,y,pos[2]+tz*open);
        tight.push(pos[0]+tx*close,y,pos[2]+tz*close);
        uv.push(r,s/length);samples.push(s,side);
        if(j===0||k===0)continue;
        const at=start+j*w+k;
        index.push(at-w-1,at-w,at,at-w-1,at,at-1);
      }
    }
  }
  const g=new BufferGeometry();g.setIndex(index);
  for(const [name,data,width] of [["position",positions,3],["aClosed",tight,3],["uv",uv,2],["aTape",samples,2]] as const)
    g.setAttribute(name,new BufferAttribute(new Float32Array(data),width));
  g.computeBoundingSphere();return g;
}

function tooth(low:boolean){
  const f=new Forge(0,low);
  f.brick([0,.006,0],[.47,.141,.251],.047,ink("#d4a167",2));
  f.brick([.216,.031,.017],[.22,.124,.202],.049,ink("#e8bd83",2));
  f.brick([-.067,.083,-.010],[.218,.025,.138],.012,ink("#fff1be",3));
  return f.done();
}

type Row={along:number;x:number;z:number;yaw:number;side:number;dx:number;dz:number};
export function createTapes(low:boolean){
  const root=new Group(),geo=tooth(low),metal=cloth(.13),xform=new Matrix4(),scale=new Vector3();
  const sheets=ZIP_TRACKS.map(({length},i)=>{
    const tape=new Mesh(tapeGeometry(i),tapeColor(i)),rows:Row[]=[];
    const pitch=low?.392:.344;
    for(const side of [-1,1]){
      for(let s=.24+(side>0?pitch*.47:0);s<length-.18;s+=pitch){
        const {pos,heading}=zipPose(i,s),yaw=Math.PI-heading;
        rows.push({along:s,x:pos[0],z:pos[2],yaw,side,dx:Math.cos(yaw)*side,dz:-Math.sin(yaw)*side});
      }
    }
    const teeth=new InstancedMesh(geo,metal,rows.length);
    teeth.frustumCulled=false;tape.frustumCulled=false;
    tape.name=`woven zipper tape ${i+1}`;teeth.name=`rows of metal zipper teeth ${i+1}`;
    root.add(tape,teeth);
    return {tape,teeth,rows,closed:-99,focus:-1};
  });
  const tone=new Color();
  root.name="complete zipper seams";
  return {
    root,
    frame(b:Boss|null,time:number){
      for(const [i,row] of sheets.entries()){
        const p=b?.parts?.[i];
        const visible=!!p&&p.act!=="off";
        row.teeth.visible=row.tape.visible=visible;
        if(!visible||!p||!b)continue;
        const num=Math.max(0,Math.min(1,b.x[`z${i}`]??0));
        const closed=num*ZIP_TRACKS[i].length, focus=b.x.at===i||p.act==="close";
        row.tape.material.uniforms.uClosed.value=closed;
        row.tape.material.uniforms.uFocus.value=focus?.46+.31*Math.sin(time*14):.10;
        const flash=p.act==="close"?1:0;
        if(Math.abs(closed-row.closed)<.005&&row.focus===flash)continue;
        row.closed=closed;row.focus=flash;
        for(const [j,q] of row.rows.entries()){
          const k=Math.max(0,Math.min(1,(closed-q.along+.17)/.45)),tight=k*k*(3-2*k);
          const shift=.59-.38*tight;
          xform.makeRotationY(q.yaw+(q.side>0?Math.PI:0)).scale(scale.set(1,1,low?1.08:1)).setPosition(q.x+q.dx*shift,.155+.031*tight,q.z+q.dz*shift);
          row.teeth.setMatrixAt(j,xform);
          row.teeth.setColorAt(j,tone.copy(STOCK).lerp(BRASS[i],.40+.44*tight+.16*flash));
        }
        row.teeth.instanceMatrix.needsUpdate=true;if(row.teeth.instanceColor)row.teeth.instanceColor.needsUpdate=true;
      }
    },
    dispose(){
      for(const row of sheets){row.tape.geometry.dispose();row.tape.material.dispose();row.teeth.dispose();}
      geo.dispose();metal.dispose();root.clear();
    },
  };
}
