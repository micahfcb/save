/** Painted room, speckled cork board and the toy railway's wooden scenery. */
import { BackSide,CircleGeometry,DoubleSide,Mesh,ShaderMaterial,SphereGeometry } from "three";
import { look,SHADE } from "../../kit.ts";

export function toyMaterial(fade=true){
  return new ShaderMaterial({name:"painted railway wood, brass and plaster",side:DoubleSide,vertexColors:true,uniforms:look,defines:fade?{}:{SOLID:1},
    vertexShader:`
      attribute vec4 aStuff;
      varying vec3 vP,vN,vC;varying vec2 vUV;varying vec4 vKind;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vC=color;vUV=uv;vKind=aStuff;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP,vN,vC;varying vec2 vUV;varying vec4 vKind;
      float noise(vec3 p){p=fract(p*.1031);p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
      void main(){
        #ifndef SOLID
        if(vP.y>.55 && vKind.x<2.6) shadeSee(vP);
        #endif
        vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
        vec3 view=normalize(cameraPosition-vP);
        float rim=pow(1.-max(0.,dot(view,n)),2.7);
        float grain=(noise(floor(vP*87.))-.5)*(1.-smoothstep(.021,.095,length(fwidth(vP))));
        float wood=sin(vUV.x*38.+sin(vUV.y*.83)*1.7+vUV.y*.09)*.095;
        vec3 light=shadeLight(vP,n)+grain*.165;
        vec3 c=vC*(light+.14*rim+wood*(1.-step(.5,vKind.x)));
        if(vKind.x>1.5)c+=vec3(.24,.17,.09)*(.15+.73*rim)*vC;
        if(vKind.x>2.5)c+=vC*.83;
        gl_FragColor=vec4(shadeFinish(c*vKind.y,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

const VERTEX=`
  varying vec3 vP;
  void main(){
    vec4 w=modelMatrix*vec4(position,1.);
    vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
  }`;

function board(low:boolean) {
  const mesh=new Mesh(new CircleGeometry(23.44,low?64:86).rotateX(-Math.PI*.5),new ShaderMaterial({
    name:"speckled pressed cork railway board",uniforms:look,vertexShader:VERTEX,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      float hash(vec2 p){p=fract(p*.1079);p+=dot(p,p.yx+33.05);return fract(p.x*p.y);}
      void main(){
        vec2 p=vP.xz;float r=length(p);
        float speck=(hash(floor(p*65.))-.5)*(1.-smoothstep(.021,.10,length(fwidth(p))));
        float pore=hash(floor(p*14.))-.5;
        float warmer=sin(p.x*.51+sin(p.y*.62))*cos(p.y*.72);
        float edge=1.-smoothstep(20.4,23.9,r);
        float glade=1.-smoothstep(8.2,18.,r+.91*sin(p.x*.59)+1.03*cos(p.y*.43));
        vec3 c=mix(vec3(.32,.35,.230),vec3(.51,.333,.202),glade*.88+.12);
        c+=vec3(.111,.086,.046)*(warmer*.27+speck+1.06*pore);
        float groove=1.-smoothstep(.034,.073,abs(r-22.67));
        float tie=1.-smoothstep(.037,.074,abs(r-23.04));
        c=mix(c,vec3(.24,.145,.10),clamp(.39*groove+.60*tie,0.,1.));
        c*=.68+.39*shadeLight(vP,vec3(0.,1.,0.));
        c*=.86+.14*edge;
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  mesh.name="cork railway tabletop";
  return mesh;
}

export function createSurfaces(low:boolean){
  const floor=board(low);
  const room=new Mesh(new SphereGeometry(112,low?28:39,low?16:22),new ShaderMaterial({
    name:"sunlit mint toy room",side:BackSide,depthWrite:false,uniforms:look,
    vertexShader:"varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      void main(){
        vec3 p=normalize(vP);
        float az=atan(p.x,-p.z), up=smoothstep(-.26,.72,p.y);
        float stripe=.5+.5*sin(az*46.0+3.);
        float glow=pow(max(0.,dot(p,normalize(vec3(-.53,.26,-.87)))),8.);
        vec3 c=mix(vec3(.65,.72,.63),vec3(.34,.52,.54),up);
        c+=vec3(.16,.12,.055)*glow+vec3(.047,.051,.04)*stripe;
        float window=smoothstep(.26,.31,p.y)*(1.-smoothstep(.79,.83,p.y))*smoothstep(-.73,-.69,az)*(1.-smoothstep(-.31,-.27,az));
        float panes=(smoothstep(.010,.029,abs(az+.50)))*(smoothstep(.016,.024,abs(p.y-.52)));
        c+=vec3(.44,.47,.36)*window*panes*.72;
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  room.renderOrder=-1;room.frustumCulled=false;room.name="painted room backdrop";
  const carpet=new Mesh(new CircleGeometry(92,64).rotateX(-Math.PI*.5),new ShaderMaterial({
    name:"pale wool under the railway table",uniforms:look,vertexShader:VERTEX,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      void main(){
        vec2 p=vP.xz;
        float lines=sin(p.x*2.6)*sin(p.y*2.6);
        float thread=sin(p.x*49.)*sin(p.y*45.)*(1.-smoothstep(.029,.09,length(fwidth(p))));
        vec3 c=vec3(.48,.51,.44)+vec3(.023,.029,.021)*(lines+thread*.33);
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  carpet.name="room carpet beneath the cork board";carpet.position.y=-1.62;
  return {room,floor,carpet,dispose(){for(const m of [room,floor,carpet]){m.geometry.dispose();m.material.dispose();}}};
}
