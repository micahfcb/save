/** The lit muslin and two curtains. It flies above the jail when Wolfie is caught. */
import { DoubleSide,Group,Mesh,PlaneGeometry,ShaderMaterial,Vector4 } from "three";
import { SCREEN_Z } from "../../../worlds/shadowstage.ts";
import { look,SHADE } from "../../kit.ts";
import { stuff } from "../stage/stuff.ts";
import { Forge,spot,type Style } from "../racetrack/forge.ts";

export const WIDE=10.46, BOTTOM=.22, TOP=10.36;
export const style=(c:string,k=0):Style=>({c,k});
const GOLD="#bc945a", HONEY="#e3bb72", VELVET="#8f3155", DARK="#4d2645", PERFECT="#493241";

function paper(){
  const mesh=new Mesh(new PlaneGeometry(WIDE*2,TOP-BOTTOM),new ShaderMaterial({
    name:"warm woven theater projection screen",side:DoubleSide,
    uniforms:{...look,uLamps:{value:[new Vector4(),new Vector4()]}},
    vertexShader:`
      varying vec3 vP;varying vec2 vUv;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}
    `,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      uniform vec4 uLamps[2];varying vec3 vP;varying vec2 vUv;
      void main(){
        vec2 p=(vUv-.5)*2.;
        float cloth=(sin(vP.x*119.)+sin(vP.y*117.))*.015*(1.-smoothstep(.019,.084,length(fwidth(vP))));
        float grain=sin(vP.y*17.+1.2*sin(vP.x*.54))*.009;
        float base=.42-.24*length(p*vec2(.69,.82));
        float light=0.;
        for(int i=0;i<2;i++){
          vec4 l=uLamps[i];vec2 q=vec2((vP.x-l.x*.44)*.074,(vP.y-3.81)*.105);
          light+=exp(-dot(q,q))*l.w*.67;
        }
        float trim=smoothstep(.91,.958,max(abs(p.x),abs(p.y)))-smoothstep(.96,.983,max(abs(p.x),abs(p.y)));
        vec3 c=vec3(.76,.508,.294)*(base+light+cloth+grain);
        c=mix(c,vec3(.48,.25,.16),trim*.36);
        if(!gl_FrontFacing)c*=.27;
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
      `,
  }));
  mesh.position.set(0,(TOP+BOTTOM)*.5,SCREEN_Z);
  mesh.name="shadow theater screen";
  return mesh;
}

function proscenium(low:boolean){
  const f=new Forge(.0,low), z=SCREEN_Z+.18, trim=WIDE+.24;
  for(const side of [-1,1]){
    const x=side*trim;
    f.place(spot(x,0,z));
    f.brick([0,TOP*.5,0],[.48,TOP+.50,.49],.1,style(PERFECT));
    f.brick([0,TOP*.53,.27],[.19,TOP-.52,.14],.07,style(GOLD,2));
    for(const y of [.10,1.11,TOP-1.2,TOP-.26])f.brick([0,y,.23],[.58,.22,.58],.08,style(HONEY,2));
    f.tube([[0,TOP-1.0,.28],[-.18*side,TOP-.48,.32],[-.65*side,TOP-.44,.27],[-1.24*side,TOP-.40,.235]],.072,7,style(GOLD,2));
  }
  f.place(spot(0,0,z));
  f.brick([0,BOTTOM-.041,.15],[2*trim+.48,.28,.65],.078,style("#603345"));
  f.brick([0,BOTTOM+.097,.35],[2*trim+.42,.09,.26],.041,style(GOLD,2));
  f.brick([0,TOP+.14,.04],[2*trim+.79,.68,1.1],.19,style(DARK,1));
  f.brick([0,TOP-.10,.64],[2*trim+.31,.094,.14],.042,style(GOLD,2));
  f.brick([0,TOP+.38,.46],[2*trim+.63,.128,.29],.055,style(HONEY,2));
  for(let i=-18;i<=18;i++){
    const x=i*.568, y=TOP-.32-.74*(1-Math.abs(i/18))**2;
    const rr=low?7:12;
    f.egg([x,y,0],[.607,.628,.58],style(i%2?VELVET:"#7b2b4a",1),rr,6,.73,.75);
    if(i%2===0)f.egg([x,TOP+.40,.611],[.061,.078,.046],style(HONEY,2),8,5);
  }
  f.egg([0,TOP+.66,.50],[1.16,.48,.22],style("#715044"),low?12:20,8);
  f.egg([0,TOP+.70,.73],[.70,.31,.092],style(GOLD,2),low?12:20,7);
  for(const s of [-1,1]){
    f.tube([[s*.20,TOP+.58,.84],[s*.42,TOP+.75,.824],[s*.69,TOP+.70,.82],[s*.92,TOP+.53,.81]],.045,7,style("#dfb775",2));
  }
  return f.done();
}

function curtain(low:boolean){
  const mesh=new Mesh(new PlaneGeometry(1,TOP+.23,low?42:52,low?10:18),new ShaderMaterial({
    name:"moving burgundy stage velvet", side:DoubleSide, uniforms:{...look,uOpen:{value:1}},
    vertexShader:`
      uniform float uOpen,uTime;varying vec3 vP,vNormal;varying vec2 vUv;
      void main(){
        vUv=uv;
        float pleat=uv.x*56.54867;
        vec3 p=position;
        p.z+=sin(pleat)*(.145+.16*uOpen)+sin(uv.y*4.+pleat)*.052;
        p.x+=(1.-uv.y)*sin(uv.y*3.14159)*.058*cos(pleat*.25)*uOpen;
        p.y+=.055*cos(pleat)*(1.-uv.y)*(1.-uv.y);
        vNormal=vec3(-cos(pleat)*.58,.13,1.);
        vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP,vNormal;varying vec2 vUv;
      void main(){
        vec3 v=normalize(cameraPosition-vP),n=normalize(vNormal);
        float rib=.5+.5*sin(vUv.x*56.54867);
        float velvet=.46+.44*pow(1.-abs(dot(n,v)),1.7)+.25*rib;
        float silk=sin(vP.y*101.)*sin(vP.x*164.)*.023*(1.-smoothstep(.007,.04,length(fwidth(vP))));
        vec3 c=mix(vec3(.13,.017,.065),vec3(.39,.061,.131),rib)*velvet+vec3(.076,.029,.046)+silk;
        float hem=smoothstep(.038,.045,vUv.y)-smoothstep(.051,.059,vUv.y);
        c=mix(c,vec3(.49,.245,.077),hem*.89);
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  mesh.name="theater sliding velvet";
  mesh.frustumCulled=false;
  return mesh;
}

export function createStage(low:boolean){
  const root=new Group(),screen=paper(),frame=new Mesh(proscenium(low),stuff({far:true})), drapes=[curtain(low),curtain(low)];
  root.name="shadow theater stage and gauze";
  frame.name="gilded theater proscenium";
  root.add(screen,frame,...drapes);
  const lights=screen.material.uniforms.uLamps.value as Vector4[];
  return {
    root,lights,
    frame(open:number,y:number){
      const width=1.36+(WIDE-1.34)*(1-open);
      for(const [i,c] of drapes.entries()){
        c.position.set((i===0?-1:1)*(WIDE-width*.5),(TOP+BOTTOM)*.5+.06,SCREEN_Z+.46);
        c.scale.x=width;
        c.material.uniforms.uOpen.value=open;
      }
      root.position.y=y;
    },
    dispose(){
      for(const mesh of [screen,frame,...drapes]){mesh.geometry.dispose();mesh.material.dispose();}
      root.clear();
    },
  };
}
