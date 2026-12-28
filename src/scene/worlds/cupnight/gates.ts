/** The line on the grass is the real pass preview. The ring shows the final set-foot cue. */
import { Color,DoubleSide,Group,Mesh,PlaneGeometry,ShaderMaterial } from "three";
import type { Boss,GameState,V3 } from "../../../contract.ts";
import { CUP_GATE_HALF } from "../../../worlds/cupnight.ts";
import { look } from "../../kit.ts";
import { Forge } from "../racetrack/forge.ts";
import { CORAL,CREAM,GOLD,NAVY,TEAL,ink,paint } from "./stadium.ts";

const MINT=new Color("#a5ffc7"),AMBER=new Color("#ffc27b"),BLINK=new Color("#ffe8a4"),COOL=new Color("#71d9ef"),IVORY=new Color("#fff5cb");

const PLANE=`
  varying vec2 p;
  void main(){p=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;

function ribbon(){
  return new ShaderMaterial({
    name:"projected rolling pass and true flight trail",side:DoubleSide,transparent:true,depthWrite:false,vertexShader:PLANE,
    uniforms:{...look,uPaint:{value:MINT.clone()},uMode:{value:0},uSpan:{value:1},uStrength:{value:0}},
    fragmentShader:`
      varying vec2 p;uniform vec3 uPaint;uniform float uTime,uMode,uSpan,uStrength;
      void main(){
        float side=abs(p.x-.5)*2., along=p.y*uSpan;
        float cuts=smoothstep(.35,.46,fract(along*.91-uTime*.55));
        float line=(1.-smoothstep(.21,.43,side))*mix(.39,.74,cuts);
        float ridge=1.-smoothstep(.064,.114,abs(fract(along*.73-uTime*1.3)-.42+side*.29));
        float lights=(1.-smoothstep(.48,.69,side))*ridge;
        float glow=exp(-pow(side*2.9,2.))*.22;
        float dashed=mix(line*cuts+glow,line+lights*.86+glow,min(1.,uMode));
        float tipping=smoothstep(0.,.027,p.y)*(1.-smoothstep(.974,1.,p.y));
        float fade=mix(1.,p.y*.78+.22,float(uMode>1.5));
        vec3 c=mix(uPaint,vec3(1.,.98,.79),lights*.45);
        gl_FragColor=vec4(c,dashed*tipping*uStrength*fade);
        #include <colorspace_fragment>
      }`,
  });
}

function ring(){
  return new ShaderMaterial({
    name:"gate end lights and set-foot arc",side:DoubleSide,transparent:true,depthWrite:false,vertexShader:PLANE,
    uniforms:{...look,uPaint:{value:MINT.clone()},uCharge:{value:0},uGlow:{value:0},uStyle:{value:0}},
    fragmentShader:`
      varying vec2 p;uniform vec3 uPaint;
      uniform float uTime,uCharge,uGlow,uStyle;
      void main(){
        vec2 d=p*2.-1.;float r=length(d),a=fract(atan(d.x,d.y)/6.2831853+.5);
        float band=exp(-pow((r-.76)*72.,2.));
        float track=exp(-pow((r-.84)*89.,2.));
        float dash=.53+.47*sin(a*138.+uTime*5.6);
        float charged=step(a,uCharge)*exp(-pow((r-.834)*38.,2.));
        float halo=exp(-pow((r-.80)*12.,2.))*.21;
        float alpha=band*.54+track*.61*dash+charged*.86+halo;
        if(uStyle>.5){
          float brace=exp(-pow((abs(d.y)-.80)*76.,2.))*(1.-smoothstep(.53,.91,abs(d.x)));
          float strip=exp(-pow(d.x*15.,2.))*(1.-smoothstep(.76,.98,abs(d.y)))*(.51+.38*cos(d.y*46.-uTime*8.));
          alpha=brace*.84+strip*.74+exp(-pow(d.x*5.8,2.))*.125;
        }
        gl_FragColor=vec4(mix(uPaint,vec3(.99,1.,.79),charged*.53),min(1.,alpha)*uGlow);
        #include <colorspace_fragment>
      }`,
  });
}

function posts(low:boolean){
  const f=new Forge(0,low),lamp=new Forge(0,low),n=low?12:21;
  f.lathe([[.03,.013],[.28,.018],[.30,.045],[.286,.106],[.20,.135],[.123,.17],[.097,.35],[.149,.38]],n,j=>ink(j===2?CREAM:j===4?TEAL:NAVY,j===2?2:0));
  lamp.egg([0,.40,0],[.146,.179,.143],ink("#a3f9c6",3),n,low?7:11);
  lamp.egg([0,.414,0],[.117,.152,.118],ink("#bdfbdd",3),n,low?7:11);
  return {body:f.done(),bulb:lamp.done()};
}

export function createGates(low:boolean){
  const root=new Group(),quad=new PlaneGeometry(1,1).rotateX(-Math.PI*.5),body=paint(),lamp=paint(.28);
  const post=posts(low),pair=[-1,1].map(side=>{
    const g=new Group(),f=new Mesh(post.body,body),b=new Mesh(post.bulb,lamp);
    g.position.set(0,0,side*CUP_GATE_HALF);g.add(f,b);return g;
  });
  const gate=new Group();gate.add(...pair);gate.name="lit pass gate";
  const span=new Mesh(quad,ring()),meter=new Mesh(quad,ring()),guide=new Mesh(quad,ribbon()),flight=new Mesh(quad,ribbon());
  span.material.uniforms.uStyle.value=1;span.scale.set(1.66,1,CUP_GATE_HALF*2.7);span.position.y=.026;
  span.renderOrder=2;meter.renderOrder=3;guide.renderOrder=2;flight.renderOrder=3;
  meter.scale.set(2.66,1,2.66);meter.name="settle ring around the ball holder";
  guide.name="true projected pass lane";flight.name="trail behind the actual football";gate.add(span);
  root.add(gate,guide,flight,meter);root.name="Cup Night pass indicators";
  function line(mesh:Mesh<PlaneGeometry,ShaderMaterial>,a:readonly number[],b:readonly number[],width:number,kind:number,strength:number,color:Color){
    const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
    mesh.visible=length>.08;
    if(!mesh.visible)return;
    mesh.position.set((a[0]+b[0])*.5,kind===2?.037:.026,(a[2]+b[2])*.5);
    mesh.rotation.y=Math.atan2(dx,dz);mesh.scale.set(width,1,length);
    const u=mesh.material.uniforms;
    u.uPaint.value.copy(color);u.uMode.value=kind;u.uSpan.value=length;u.uStrength.value=strength;
  }
  let wasGate=-9,lastGate:V3=[0,0,3.6];
  const origin:V3=[0,0,0];
  return {
    root,
    frame(s:GameState,b:Boss|null,time:number){
      const g=b?.parts?.[0],from=b?.parts?.[1],to=b?.parts?.[2],x=b?.x;
      const mode=from?.act,lined=mode==="lined",setting=mode==="setting";
      gate.visible=g?.act==="live";guide.visible=flight.visible=meter.visible=false;
      if(g&&gate.visible){gate.position.set(g.pos[0],0,g.pos[2]);lastGate=g.pos;wasGate=time;}
      else if(b?.x.ball===1&&time-wasGate<.34){
        gate.visible=true;gate.position.set(lastGate[0],0,lastGate[2]);
      }
      if(gate.visible){
        span.material.uniforms.uGlow.value=(lined||setting||x?.ball===1?1:.72)*(.84+.16*Math.sin(time*5.2));
        span.material.uniforms.uPaint.value.copy(lined||setting?MINT:x?.ball===1?COOL:AMBER);
        lamp.uniforms.uLamp.value=lined||setting?.42:.19;
      }
      if(from&&to&&mode!=="off")
        line(guide,from.pos,to.pos,lined||setting?.91:.68,lined||setting?1:0,lined?1:setting?.82:.72,lined?MINT:setting?BLINK:AMBER);
      if(x&&(x.ball===1||x.ball===2||x.ball===3)){
        const [bx,by,bz]=s.ball.pos,dx=s.ball.vel[0],dz=s.ball.vel[2],speed=Math.hypot(dx,dz);
        if(speed>.2){
          const d=Math.min(2.72,Math.hypot(bx-x.fx,bz-x.fz));
          origin[0]=bx-d*dx/speed;origin[1]=by;origin[2]=bz-d*dz/speed;
          line(flight,origin,s.ball.pos,x.ball===1?.83:1.03,2,.91,x.ball===2?IVORY:COOL);
        }
      }
      if(setting||lined&&b?.stage===3&&(b.x.gates??0)>=1){
        const u=s.units.find(u=>u.id===s.active);
        if(u){
          meter.visible=true;meter.position.set(u.pos[0],.031,u.pos[2]);meter.material.uniforms.uGlow.value=lined?1:.94;
          meter.material.uniforms.uPaint.value.copy(lined?MINT:BLINK);meter.material.uniforms.uCharge.value=x?.settle??0;
        }
      }
    },
    dispose(){
      post.body.dispose();post.bulb.dispose();body.dispose();lamp.dispose();quad.dispose();
      for(const m of [span,meter,guide,flight])m.material.dispose();root.clear();
    },
  };
}
