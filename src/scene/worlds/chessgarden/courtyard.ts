/** Veined marble border, fresh grass, long amber shadows and distant cypress trees. */
import { BackSide, CircleGeometry, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { look, SHADE } from "../../kit.ts";

const head=`
  #define SHADE_FRAGMENT
  ${SHADE}
  varying vec3 atWorld;
  float gardenHash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float gardenNoise(vec2 p){
    vec2 i=floor(p);
    vec2 f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(gardenHash(i),gardenHash(i+vec2(1.,0.)),f.x),mix(gardenHash(i+vec2(0.,1.)),gardenHash(i+1.),f.x),f.y);
  }`;
const vertexShader=`
  varying vec3 atWorld;
  void main(){
    atWorld=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(atWorld,1.);
  }`;

export function courtyard(){
  const floor=new Mesh(new CircleGeometry(48,128).rotateX(-Math.PI/2),new ShaderMaterial({
    name:"Clipped lawn",uniforms:look,vertexShader,
    fragmentShader:head+`
    void main(){
      vec2 p=atWorld.xz;
      float r=length(p);
      float a=atan(p.x,p.y);
      float detail=gardenNoise(p*3.);
      float wash=gardenNoise(p*.58);
      float softEdge=.5+.5*cos((p.x+p.y)*.71);
      vec3 lawn=mix(vec3(.073,.28,.18),vec3(.29,.57,.21),.16+.29*detail+.17*wash+.2*softEdge);
      float angle=floor(a*12.7324);
      float band=abs(r-20.83);
      float vein=sin((p.x*1.33+p.y+wash+.15*detail)*6.);
      vec3 marble=mix(vec3(.14,.235,.214),vec3(.87,.72,.52),mod(angle,2.));
      marble*=.96+.044*vein;
      vec3 c=mix(lawn,marble,1.-smoothstep(.88,.94,band));
      c=mix(c,vec3(.98,.61,.16),1.-smoothstep(.046,.12,abs(band-.91)));
      c*=1.-.17*smoothstep(10.,21.,r)*smoothstep(.13,.42,gardenNoise(p*vec2(.54,.18)));
      // Inlay the same five squares that the simulation uses for every slide.
      vec2 board=(p+vec2(0.,1.))/3.05;
      float edge=max(abs(board.x),abs(board.y))-2.5;
      vec2 tile=floor(board+.5);
      vec2 uv=abs(board-tile);
      float gap=.5-max(uv.x,uv.y);
      float aa=clamp(.65*fwidth(edge),.004,.04);
      vec3 ivory=vec3(.96,.832,.59);
      vec3 malachite=vec3(.043,.202,.195);
      vec3 brass=vec3(.91,.475,.117);
      vec3 stone=mix(ivory,malachite,mod(tile.x+tile.y,2.));
      stone*=.88+.105*wash+.065*detail+.028*vein;
      stone=mix(vec3(.029,.06,.09),stone,smoothstep(.002,.009+aa,gap));
      stone+=.13*(1.-smoothstep(.0,aa,abs(gap-.023)))*step(0.,(board-tile).y);
      vec3 rim=mix(vec3(.16,.055,.026),brass,1.-smoothstep(.01,.016+aa,abs(abs(edge-.045)-.037)));
      c=mix(c,mix(stone,rim,smoothstep(-aa,aa,edge)),1.-smoothstep(.095,.099+aa,edge));
      gl_FragColor=vec4(shadeFinish(c*shadeLight(atWorld,vec3(0.,1.,0.)),atWorld),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  floor.position.y=-.055;
  const sky=new Mesh(new SphereGeometry(110,32,20),new ShaderMaterial({
    name:"Golden hour above the garden",side:BackSide,depthWrite:false,uniforms:look,vertexShader,
    fragmentShader:head+`
    void main(){
      vec3 v=normalize(atWorld-cameraPosition);
      vec2 uv=vec2(atan(v.x,-v.z),v.y);
      vec3 c=mix(vec3(1.,.69,.37),vec3(.26,.59,.92),smoothstep(.032,.61,uv.y));
      float sun=length(uv-vec2(-.72,.216));
      c+=vec3(.95,.55,.18)*exp(-sun*4.3)+vec3(.94,.95,.72)*(1.-smoothstep(.091,.098,sun));
      float clouds=gardenNoise(uv*vec2(2.,10.))*.76+gardenNoise(uv*vec2(6.,29.))*.24;
      c=mix(c,vec3(1.,.87,.61),.58*smoothstep(.59,.67,clouds));
      float ridge=.013+.128*gardenNoise(vec2(uv.x*3.,-4.));
      c=mix(c,vec3(.21,.41,.31),1.-smoothstep(ridge,ridge+.008,uv.y));
      float j=uv.x*5.093;
      float h=.135+.245*gardenHash(vec2(floor(j),1.22));
      float tip=length(vec2((fract(j)-.5)*4.,(uv.y-.021)/h));
      c=mix(c,vec3(.074,.256,.183),1.-smoothstep(.94,1.,tip));
      gl_FragColor=vec4(shadeGrade(c),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  sky.frustumCulled=false;sky.renderOrder=-1;
  return {floor,sky,dispose(){for(const m of [floor,sky]){m.geometry.dispose();m.material.dispose();}}};
}
