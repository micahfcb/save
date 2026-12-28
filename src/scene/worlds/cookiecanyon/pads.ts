/** One bright mark for the brace, another for the twist, and an inward-curving arrow. */
import { CircleGeometry,Color,DoubleSide,Group,InstancedMesh,IcosahedronGeometry,Matrix4,Mesh,MeshBasicMaterial,PlaneGeometry,ShaderMaterial,Shape,ShapeGeometry,SphereGeometry,Vector3 } from "three";
import type { GameEvent,GameState,V3 } from "../../../contract.ts";
import { BRACE,FINISH,LEFT,RIGHT,TWIST,type CookieRig } from "../../../sim/twist.ts";
import { drawWafer,WAFER_Y } from "../../bosses/crumble/model.ts";
import { matte,piecesOf } from "../../bricks/pieces.ts";
import { look,SHADE } from "../../kit.ts";

const AQUA="#74ede3", GOLD="#ffd77b", BORDER="#432a35";
const clamp=(x:number)=>Math.max(0,Math.min(1,x));

function pad(anchor:boolean){
  const mesh=new Mesh(new PlaneGeometry(3.36,3.36).rotateX(-Math.PI*.5),new ShaderMaterial({
    name:anchor?"mint brace pad":"gold twist pad",side:DoubleSide,transparent:true,depthWrite:false,
    uniforms:{...look,uTint:{value:new Color(anchor?AQUA:GOLD)},uType:{value:anchor?0:1},uMark:{value:0}},
    vertexShader:"varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      uniform vec3 uTint;uniform float uType,uMark;varying vec2 vUv;varying vec3 vP;
      float bar(float d,float a,float b){return 1.-smoothstep(a,b,abs(d));}
      void main(){
        vec2 p=(vUv-.5)*2.0;
        float r=length(p),radians=atan(p.y,p.x);
        float ring=bar(r-.81,.020,.044),rim=bar(r-.89,.012,.028);
        float fill=1.-smoothstep(.77,.80,r);
        float pulse=.5+.5*sin(uTime*(uMark>.5?4.9:2.9));
        float teeth=step(.59,fract(radians*3.8197+.125));
        float glow=ring*(.79+.17*pulse)+rim*(.65+.3*pulse)*(uMark>.5?1.:teeth);
        float bracket=bar(abs(p.x)-.28,.028,.039)*bar(p.y,.19,.21);
        bracket+=bar(abs(p.y)-.19,.024,.032)*bar(abs(p.x)-.23,.064,.079);
        float stone=bar(p.x,.128,.145)*bar(p.y,.091,.109);
        float a=atan(p.y,p.x);
        float turn=bar(r-.30,.028,.061)*smoothstep(-2.41,-2.18,a)*(1.-smoothstep(1.53,1.68,a));
        float tip=(1.-smoothstep(.14-max(0.,p.y-.10)*.53,.15-max(0.,p.y-.10)*.50,abs(p.x+.061)))*smoothstep(.17,.19,p.y)*(1.-smoothstep(.45,.47,p.y));
        float wedge=(1.-smoothstep(.246-(p.y+.14)*.47,.253-(p.y+.14)*.45,abs(p.x)))*smoothstep(-.18,-.145,p.y)*(1.-smoothstep(.20,.23,p.y));
        float mark=uType>.5?max(turn,tip):uMark>1.5?wedge:max(bracket,stone);
        vec3 tint=shadeGrade(uTint);
        vec3 c=mix(vec3(.054,.030,.039),tint,clamp(glow+mark*.91,0.,1.));
        float alpha=max(glow*.98,max(fill*(.41+.16*pulse*uMark),mark*.84));
        if(alpha<.013)discard;
        gl_FragColor=vec4(c,min(.99,alpha));
        #include <colorspace_fragment>
      }`,
  }));
  mesh.frustumCulled=false;
  mesh.name=anchor?"brace position and clamp icon":"twist position and turn icon";
  mesh.renderOrder=3;
  return mesh;
}

function arc(){
  const mesh=new Mesh(new PlaneGeometry(1,1,3,24),new ShaderMaterial({
    name:"moving twist arrow along the real turn",side:DoubleSide,transparent:true,depthWrite:false,
    uniforms:{...look,uTrack:{value:new Vector3()},uTurn:{value:0},uReady:{value:0}},
    vertexShader:`
      uniform vec3 uTrack;varying vec2 vUv;varying vec3 vP;
      void main(){
        vUv=uv;
        vec3 p=vec3(position.x*2.48+uTrack.x*smoothstep(0.,1.0,uv.y),.017,uTrack.y*uv.y);
        vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      uniform float uTurn,uReady;varying vec2 vUv;varying vec3 vP;
      void main(){
        float y=vUv.y, x=abs(vUv.x-.5), shaft=.133+.016*y;
        float wing=max(0.,(1.-y)*.95), head=smoothstep(.59,.64,y);
        float edge=mix(shaft,wing,head);
        float stroke=1.-smoothstep(edge-.014,edge+.013,x);
        float cut=smoothstep(.04,.12,y)*(1.-smoothstep(.975,1.,y));
        float border=smoothstep(edge-.049,edge-.025,x);
        float beat=pow(.5+.5*sin(y*13.-uTime*9.1),3.0);
        float filled=1.-smoothstep(uTurn-.04,uTurn+.063,y);
        vec3 c=mix(vec3(.88,.49,.105),vec3(1.08,.855,.42),.48+.44*beat);
        c=mix(c,vec3(1.00,.92,.64),filled*.86);
        c=mix(c,vec3(.57,.19,.09),border*.59);
        gl_FragColor=vec4(shadeGrade(c),cut*stroke*(.70+.23*uReady+.06*beat));
        #include <colorspace_fragment>
      }`,
  }));
  mesh.frustumCulled=false;
  mesh.name="cream cookie twist route and progress";
  mesh.renderOrder=4;
  return mesh;
}

function arrow(s:number){
  const path=new Shape();
  for(const [i,[x,y]] of [[-.25,.08],[-.246,.159],[-.141,.235],[.004,.247],[.116,.230],[.116,.288],[.271,.174],[.114,.065],[.118,.13],[-.022,.144],[-.121,.138],[-.156,.08]].entries()){
    if(i===0)path.moveTo(x*s,y*s);else path.lineTo(x*s,y*s);
  }
  path.closePath();
  return new ShapeGeometry(path);
}

function makeSwitch(){
  const geometry=piecesOf([
    {shape:new CircleGeometry(.446,26),color:"#714746",at:[0,0,0]},
    {shape:new CircleGeometry(.404,26),color:"#f8c884",at:[0,0,.017]},
    {shape:new CircleGeometry(.345,26),color:"#315965",at:[0,0,.035]},
    {shape:arrow(1),color:"#e6fcf3",at:[0,0,.049],glow:.32},
    {shape:arrow(-1),color:"#e6fcf3",at:[0,0,.049],glow:.32},
  ]);
  const mesh=new Mesh(geometry,new MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  mesh.name="swap cue above the bracing hero";mesh.frustumCulled=false;
  return mesh;
}

function wedge(){
  const s=new Shape();
  s.moveTo(-.58,-.26);s.lineTo(.62,-.26);s.lineTo(.56,.22);s.lineTo(-.53,-.085);s.closePath();
  const bevel=new SphereGeometry(1,12,8);
  const mesh=new Mesh(piecesOf([
    {shape:new ShapeGeometry(s),color:"#b08052"},
    {shape:new ShapeGeometry(s),color:"#ba8756",at:[0,0,-.31]},
    {shape:bevel,at:[.29,-.15,-.15],size:[.42,.12,.18],color:"#d3aa6c"},
    {shape:bevel,at:[-.37,-.19,-.15],size:[.23,.054,.18],color:"#e4bf82"},
  ]),matte({gloss:.23}));
  mesh.material.side=DoubleSide;
  mesh.name="short wafer wedge for a solo brace";
  return mesh;
}

function practice(low:boolean){
  const root=new Group(), material=matte({rim:.46,gloss:.33,tight:24}), stuffer=new SphereGeometry(1,low?14:24,low?9:16);
  const halves=[new Mesh(drawWafer(!low,-1),material),new Mesh(drawWafer(!low,1),material)];
  const center=new Mesh(piecesOf([{shape:stuffer,color:"#ffdca8"}]),material);
  center.name="vanilla practice filling";
  root.name="practice cookie wafers";root.add(...halves,center);
  return {
    root,
    frame(data:CookieRig|undefined,show:boolean,time:number){
      root.visible=!!data&&show;
      if(!data||!root.visible)return;
      const split=data.x.done?.60:.0, turn=data.x.turn??0;
      for(const [i,m] of halves.entries()){
        const p=data.parts[i===0?LEFT:RIGHT],s=i===0?-1:1;
        m.position.set(p.pos[0]+s*split,WAFER_Y*.61+.032*Math.sin(time*3.4+i),p.pos[2]);
        m.scale.setScalar(.62);
        m.rotation.set(.022*Math.sin(time*2+i),s*.07+(s!==data.x.side?-.95*data.x.dir*turn:0),s*.12*turn);
      }
      const p=data.parts[LEFT].pos;
      center.position.set(0,WAFER_Y*.61,p[2]);
      center.scale.set(.58+split*.57,.88-.1*split,.88-.12*split);
    },
    dispose(){for(const m of [...halves,center])m.geometry.dispose();material.dispose();},
  };
}

type Burst={age:number;pos:V3;kind:string};
function crumbs(low:boolean){
  const colors=["#e4a864","#b66f50","#f5d5a4","#935840"].map(c=>new Color(c));
  const dust=new InstancedMesh(new IcosahedronGeometry(1,0),new MeshBasicMaterial({color:"white"}),low?34:54);
  dust.name="cookie crumbs from the turning wafers";dust.frustumCulled=false;dust.count=0;
  const bunch:Burst[]=[], matrix=new Matrix4(), scale=new Vector3();
  return {
    mesh:dust,
    frame(dt:number,events:GameEvent[]){
      for(const e of events)if(e.type==="boss"&&["wrong","split","wedge","turn","splash"].includes(e.what))bunch.push({age:0,pos:e.pos,kind:e.what});
      let n=0;
      for(let j=bunch.length-1;j>=0;j--){
        const b=bunch[j];b.age+=dt;
        if(b.age>.72){bunch.splice(j,1);continue;}
        const [x,y,z]=b.pos,t=b.age,k=t/.72, split=b.kind==="split", light=b.kind==="splash";
        for(let i=0;i<(split?26:10)&&n<dust.instanceMatrix.count;i++){
          const a=2.399963*i, r=t*(1.1+i%8*.34)*(split?2.:1.02),s=(.055+i%5*.022)*(1-.78*k);
          const h=.09+(split?.62:0)+Math.sin(Math.PI*k)*(.5+(i%5)*.22);
          matrix.makeRotationZ(i*.81+t*4.2).scale(scale.set(s,s*(1+i%3*.32),s)).setPosition(x+Math.sin(a)*r,y+h,z+Math.cos(a)*r);
          dust.setMatrixAt(n,matrix);
          dust.setColorAt(n++,colors[light?2:i%colors.length]);
        }
      }
      dust.count=n;dust.instanceMatrix.needsUpdate=true;
      if(dust.instanceColor)dust.instanceColor.needsUpdate=true;
    },
    dispose(){dust.geometry.dispose();dust.material.dispose();dust.dispose();},
  };
}

export function createPads(low:boolean){
  const root=new Group(),brace=pad(true),twist=pad(false),trail=arc(),cue=makeSwitch(),stop=wedge(),sample=practice(low),spray=crumbs(low);
  root.name="cookie canyon teamwork pads and twist route";
  root.add(brace,twist,trail,cue,stop,sample.root,spray.mesh);
  return {
    root,
    frame(dt:number,events:GameEvent[],state:GameState,data:CookieRig|undefined,time:number,eye:Vector3){
      const boss=state.boss?.id==="crumble"?state.boss:null;
      const off=!!boss&&["dizzy","carried","flying","jailed"].includes(boss.act);
      root.visible=!!data&&!off;
      if(!data||!root.visible)return;
      const a=data.parts[BRACE],b=data.parts[TWIST],end=data.parts[FINISH],held=a.act==="held",staked=a.act==="wedge";
      brace.visible=a.act!=="hidden";twist.visible=b.act!=="hidden";
      brace.position.set(a.pos[0],.024,a.pos[2]);twist.position.set(b.pos[0],.024,b.pos[2]);
      brace.material.uniforms.uMark.value=staked?2:held?1:0;
      twist.material.uniforms.uMark.value=b.act==="held"||b.act==="done"?1:0;
      trail.visible=end.act!=="hidden"&&(data.x.reveal>0||data.x.done>0);
      trail.position.set(b.pos[0],.027,b.pos[2]);
      trail.material.uniforms.uTrack.value.set(end.pos[0]-b.pos[0],end.pos[2]-b.pos[2],0);
      trail.material.uniforms.uTurn.value=clamp(data.x.turn??0);
      trail.material.uniforms.uReady.value=b.act==="held"||b.act==="done"?1:0;
      cue.visible=held&&data.x.brace===state.active&&!data.x.done;
      if(cue.visible){
        cue.position.set(a.pos[0],2.97+.113*Math.sin(time*5),a.pos[2]);
        cue.lookAt(eye.x,eye.y,eye.z);
      }
      stop.visible=staked;
      if(staked){
        const face=Math.sign(a.pos[0]);
        stop.position.set(a.pos[0]-face*.68,.28,a.pos[2]-.27);
        stop.rotation.y=face>.0?Math.PI:0;
      }
      sample.frame(data,!boss,time);
      spray.frame(dt,events);
    },
    dispose(){
      for(const m of [brace,twist,trail,cue,stop]){m.geometry.dispose();m.material.dispose();}
      sample.dispose();spray.dispose();root.clear();
    },
  };
}
