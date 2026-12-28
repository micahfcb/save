/** Morning light on leaves, clay pots, and the bare soil between the garden beds. */
import { BackSide, CircleGeometry, DoubleSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { look, SHADE } from "../../kit.ts";

export function gardenMaterial(moving = false) {
  return new ShaderMaterial({ name:moving?"garden swaying leaves":"garden morning surfaces",uniforms:look,vertexColors:true,side:DoubleSide,defines:moving?{SWAY:1}:{},
    vertexShader:`
      uniform float uTime; attribute vec4 aStuff;
      varying vec3 vP,vN,vColor; varying vec2 vKind; varying vec2 vMeter;
      void main(){
        vec3 p=position;
        #ifdef SWAY
        p.x+=sin(uTime*1.01+p.z*.41+p.y*.19)*aStuff.w*.43;
        p.z+=cos(uTime*.79+p.x*.33+p.y*.47)*aStuff.w*.47;
        #endif
        vec4 w=modelMatrix*vec4(p,1.);
        vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vColor=color;vKind=aStuff.xy;vMeter=uv;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP,vN,vColor; varying vec2 vKind,vMeter;
      float grain(vec3 v){v=fract(v*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
      void main(){
        shadeSee(vP);
        vec3 n=normalize(vN),w=normalize(cameraPosition-vP);if(dot(n,w)<0.)n=-n;
        float edge=pow(1.-max(0.,dot(n,w)),2.0), close=1.-smoothstep(.012,.069,length(fwidth(vP)));
        float fine=(grain(floor(vP*143.))-.5)*.20*close;
        float vein=sin(vMeter.x*9.8+sin(vMeter.y*6.1))*.036;
        float wet=step(2.4,vKind.x), f=pow(max(0.,dot(n,normalize(uKey+w))),mix(20.,63.,wet));
        vec3 c=vColor*(shadeLight(vP,n)+fine+vein+edge*.25)*vKind.y;
        c+=wet*(vec3(.30,.43,.47)*edge+vec3(1.09,.99,.76)*f*.83);
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

export function createMorning() {
  const soil=new Mesh(new CircleGeometry(85,100).rotateX(-Math.PI/2),new ShaderMaterial({name:"garden earth",uniforms:look,
    vertexShader:"varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      float h(vec2 p){return fract(sin(dot(p,vec2(124.3,34.1)))*67382.32);}
      float noise(vec2 p){vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
      void main(){
        vec2 p=vP.xz;
        float mound=length(p*vec2(.92,1.06));
        float path=1.-smoothstep(14.,19.3,mound+noise(p*.23)*2.1);
        float streak=.6+.4*sin(p.x*.32+sin(p.y*.24)*2.17+p.y*.2);
        float clods=noise(p*1.7)*.58+noise(p*6.1)*.42;
        float detail=1.-smoothstep(.012,.085,length(fwidth(p)));
        float dust=(h(floor(p*125.))-.5)*detail*.052;
        vec3 loam=mix(vec3(.27,.156,.095),vec3(.50,.322,.174),path)*(.75+clods*.37+streak*.13);
        float moss=smoothstep(.41,.70,noise(p*.37)+clods*.18)*(1.-path*.92);
        loam=mix(loam,vec3(.16,.28,.091)*(.9+clods*.18),moss*.88)+dust;
        float flecks=smoothstep(.72,.89,noise(p*.34+sin(uTime*.21)*.13));
        float sun=exp(-pow((p.x-p.y*.36+4.)*.056,2.));
        loam*=.85+sun*.16+flecks*.16;
        gl_FragColor=vec4(shadeFinish(loam*shadeLight(vP,vec3(0.,1.,0.))*.68+loam*.32,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  soil.name="garden soft loam";
  const sky=new Mesh(new SphereGeometry(97,32,18),new ShaderMaterial({name:"garden golden sky",side:BackSide,depthWrite:false,uniforms:look,
    vertexShader:"varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      void main(){
        vec3 p=normalize(vP),light=normalize(vec3(-.58,.31,-.52));
        vec3 c=mix(vec3(.52,.58,.42),vec3(.27,.58,.66),smoothstep(-.10,.65,p.y));
        float sun=max(0.,dot(p,light));
        c+=vec3(.40,.31,.11)*pow(sun,15.)+vec3(.81,.64,.34)*smoothstep(.996,.998,sun);
        float roll=sin(p.x*13.0+p.z*3.)*.44+sin(p.z*17.+2.*p.y)*.44;
        float cloud=smoothstep(.67,.88,roll)*exp(-pow((p.y-.34)*7.,2.));
        c=mix(c,vec3(.94,.81,.54),cloud*.34);
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.name="garden morning sky";sky.frustumCulled=false;sky.renderOrder=-1;
  return { soil,sky,dispose(){for(const mesh of [soil,sky]){mesh.geometry.dispose();mesh.material.dispose();}} };
}
