/** Glossy pools carry a bright ripple at the actual speed of the current.
 * Each plug stops the ripples locally. The exposed bottom is solid biscuit. */
import {BoxGeometry,CylinderGeometry,Group,Matrix4,ShaderMaterial,SphereGeometry,TorusGeometry,Vector3} from "three";
import type {GameState} from "../../../contract.ts";
import {createMany,type Many} from "../../bricks/many.ts";
import {matte,piecesOf,type Piece} from "../../bricks/pieces.ts";
import {look,SHADE} from "../../kit.ts";

function chocolate(){
  return new ShaderMaterial({
    uniforms:{...look,flow:{value:[0,0,0,0]},side:{value:[0,0,0,0]}},
    vertexShader:`
      uniform float flow[4],side[4];
      varying vec3 local;
      varying float level;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        local=vec3(p.x,p.y,p.z-flow[gl_InstanceID]+p.x*side[gl_InstanceID]);
        level=instanceMatrix[3].y;
        gl_Position=projectionMatrix*modelViewMatrix*p;
      }`,
    fragmentShader:`#define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 local;
      varying float level;
      void main(){
        vec2 p=local.xz;
        float foam=sin(p.y*2.46+.60*sin(p.x*2.+sin(.64*p.y))+.17*p.x*p.x);
        float shine=pow(max(0.,foam),10.)*(.52+.48*sin(p.x*2.8+.56*p.y));
        float edge=smoothstep(4.42,4.84,abs(p.x));
        vec3 cocoa=mix(vec3(.119,.026,.015),vec3(.344,.093,.038),.48+.45*foam);
        cocoa+=vec3(.79,.48,.24)*shine*.53+vec3(.32,.096,.045)*edge;
        vec3 biscuit=vec3(.49,.225,.103)*(.92+.08*cos(8.*p.x)*sin(8.*p.y));
        vec3 surface=mix(biscuit,cocoa,smoothstep(.085,.162,level));
        gl_FragColor=vec4(shadeGrade(surface*(local.y<level-.015?.64:1.)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}
export function createPads(low:boolean){
  const mesh=new Group(),all:Many[]=[],scale=new Vector3();
  const sauce=chocolate();
  const pools=createMany(new BoxGeometry(9.7,.52,1).translate(0,-.26,0),sauce,4);
  all.push(pools);
  function make(p:Piece[],max:number,gloss=.24){
    const batch=createMany(piecesOf(p),matte({gloss,rim:.48}),max);
    all.push(batch);
    return batch;
  }
  const N=low?8:18;
  const hoop=new TorusGeometry(1,.079,low?3:7,N+2), flat=[Math.PI/2,0,0] as const;
  const block=new BoxGeometry(),cylinder=new CylinderGeometry(1,1,1,N);
  const marshmallow=make([
    {shape:new CylinderGeometry(.96,.94,1.47,N),color:"#fff2dc"},
    ...[-1,1].map(side=>({shape:new SphereGeometry(1,N,low?3:6),at:[0,.718*side,0] as const,
      size:[.96,.242,.96] as const,color:side>0?"#fff8e9":"#ffd1c4"})),
    {shape:hoop,turn:flat,at:[0,.48,0],size:[.92,.88,.92],color:"#ff8b8d"},
    {shape:hoop,turn:flat,at:[0,.917,0],size:[.499,.52,.64],color:"#ff9c96"},
    {shape:cylinder,at:[0,.96,0],size:[.167,.035,.167],color:"#fa525e"},
  ],6);
  const gaps=make([
    {shape:cylinder,at:[0,-.074,0],size:[1.01,.13,1.01],color:"#280f18"},
    {shape:hoop,turn:flat,color:"#fff4ac",glow:.42},
    ...[0,1,2,3].map(i=>({shape:block,at:[Math.sin(i*Math.PI/2)*.79,.027,Math.cos(i*Math.PI/2)*.79] as const,
      size:[.187,.048,.323] as const,turn:[0,i*Math.PI/2,0] as const,color:"#ffdd73",glow:.55})),
  ],6,.58);
  const gate=make([
    {shape:block,at:[0,.86,0],size:[.224,1.72,2.21],color:"#5a2531"},
    ...[-1,0,1].map(i=>({shape:block,at:[-.134,.86,i*.70] as const,size:[.17,1.47,.62] as const,color:"#a35326"})),
    {shape:block,at:[0,1.71,0],size:[.28,.21,2.33],color:"#ffcc65"},
    {shape:hoop,at:[0,1.95,0],size:.39,color:"#ffd13c"},
  ],1,.69);
  const spray=make([
    {shape:new TorusGeometry(1,.049,low?3:4,N+4,Math.PI),turn:flat,color:"#fff1b6",glow:.38},
    {shape:new TorusGeometry(.81,.071,low?3:4,N+4,Math.PI),turn:flat,color:"#a24120"},
  ],3,.71);
  const pointer=make([{shape:hoop,turn:flat,color:"#fff394",glow:.66},
    {shape:hoop,turn:flat,size:.74,color:"#ffe8b6",glow:.58}],4);
  mesh.add(...all.map(a=>a.mesh));
  function show(s:GameState,time:number){
    const b=s.boss?.id==="fondue"?s.boss:null;
    const p=((b?b.parts:s.idea?.parts)??[]).filter(p=>p.act!=="off");
    mesh.visible=p.length>0&&(!b||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    const of=(id:string)=>p.filter(v=>v.id===id);
    const poolsHere=of("pool"),height=(z:number)=>poolsHere.find(q=>Math.abs(q.pos[2]-z)<=q.dur*.5+.01)?.pos[1]??.081;
    function draw(parts:typeof p,group:Many,place:(v:typeof p[number],m:Matrix4,i:number)=>Matrix4){
      group.mesh.count=Math.min(group.mesh.instanceMatrix.count,parts.length);
      group.show(parts,place);
    }
    draw(poolsHere,pools,(v,m,i)=>{
      sauce.uniforms.flow.value[i]=v.t;
      sauce.uniforms.side.value[i]=Math.sin(v.heading);
      return m.makeRotationY(v.heading).scale(scale.set(1,1,v.dur));
    });
    draw(of("gap"),gaps,(v,m,i)=>{
      gaps.color(i,v.act==="sealed"?"#73f5cb":v.act==="wedge"?"#ffd175":"#ffffff");
      return m.makeTranslation(0,height(v.pos[2])-v.pos[1]+.052,0);
    });
    draw(of("mallow"),marshmallow,(v,m,i)=>{
      const size=Math.max(.04,v.dur||.72),jam=v.act==="wedge"||v.act==="plug";
      const squash=jam?.68:v.act==="push"?.89:1+.032*Math.cos(time*4+i);
      marshmallow.color(i,v.act==="melt"?"#efa582":jam?"#acffde":"#ffffff");
      return m.makeRotationZ(v.act==="push"?.125*Math.sin(time*10):0)
        .scale(scale.set(size,size*squash,size));
    });
    draw(of("gate"),gate,(v,m,i)=>{
      gate.color(i,v.act==="warn"&&Math.sin(time*14)>0?"#ff6957":"#ffffff");
      return m.makeRotationY(v.heading).setPosition(0,-2.42*(b?.x.gate??0),0);
    });
    draw(of("splash"),spray,(v,m)=>m.makeRotationY(v.heading)
      .scale(scale.set(v.dur,1,v.dur)).setPosition(0,.368,0));
    draw(of("guide"),pointer,(v,m)=>{
      const k=.81+.09*Math.sin(6*time);
      return m.makeScale(k,1,k).setPosition(0,.47,0);
    });
  }
  return {mesh,show,dispose(){for(const group of all)group.dispose();mesh.clear();}};
}

