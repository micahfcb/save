/** Art Deco pinball art below the chrome rails and the glassy apron. */
import { BackSide,CircleGeometry,Mesh,PlaneGeometry,ShaderMaterial,SphereGeometry,Vector2,Vector4 } from "three";
import { POCKETS } from "../../../worlds/pinball.ts";
import { look,SHADE } from "../../kit.ts";

export function cabinetMaterial(fade=true){
  return new ShaderMaterial({name:"arcade enamel, chrome and cut glass",uniforms:look,vertexColors:true,defines:fade?{}:{SOLID:1},
    vertexShader:`
      attribute vec4 aStuff;varying vec3 vP,vN,vC;varying vec4 vKind;varying vec2 vUV;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vC=color;vKind=aStuff;vUV=uv;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP,vN,vC;varying vec4 vKind;varying vec2 vUV;
      void main(){
        #ifndef SOLID
        if(vP.y>.55 && vKind.x<2.5)shadeSee(vP);
        #endif
        vec3 n=normalize(vN),view=normalize(cameraPosition-vP);
        float f=pow(1.-max(0.,dot(view,n)),2.25);
        vec3 r=reflect(-view,n);
        float mirror=.38+.62*pow(abs(sin(r.x*4.95+r.z*.61)),4.);
        vec3 light=shadeLight(vP,n);
        vec3 c=vC*(light+f*.49);
        if(vKind.x>.5)c+=vC*(mirror*.32+.12)+vec3(.087,.081,.12)*f;
        if(vKind.x>1.5)c+=vec3(.31,.20,.41)*mirror*.18+vC*f*.38;
        if(vKind.x>2.5)c=vC*(1.61+.11*sin(uTime*2.7+vP.x*.39))+vC*light*.26;
        gl_FragColor=vec4(shadeFinish(c*vKind.y,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

const PLANE=`
  varying vec3 vP;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    vP=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
  }`;

function board(){
  const g=new PlaneGeometry(30.5,32.8).rotateX(-Math.PI*.5),signals=POCKETS.map(()=>new Vector4());
  const mesh=new Mesh(g,new ShaderMaterial({
    name:"lacquered pinball board with animated cabinet lights",uniforms:{...look,uPockets:{value:POCKETS.map(p=>new Vector2(p[0],p[2]))},uSignal:{value:signals},uJackpot:{value:0}},vertexShader:PLANE,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      uniform vec2 uPockets[3];uniform vec4 uSignal[3];uniform float uJackpot;
      float bar(float x,float w){return 1.-smoothstep(w,w+max(.012,fwidth(x)),abs(x));}
      float hash(vec2 p){p=fract(p*.1031);p+=dot(p,p.yx+33.33);return fract(p.x*p.y);}
      void main(){
        vec2 p=vP.xz;
        vec2 box=abs(vec2(p.x,p.y+.72))-vec2(14.71,15.72);
        float side=length(max(box,0.))+min(max(box.x,box.y),0.)-.38;
        if(side>0.)discard;
        for(int i=0;i<3;i++){if(length(p-uPockets[i])<1.155)discard;}
        float rad=length(p*vec2(1.,.82));
        float angle=atan(p.x,p.y);
        float weave=sin(p.x*33.)*sin(p.y*24.)*(1.-smoothstep(.024,.086,length(fwidth(p))));
        float fleck=(hash(floor(p*44.))-.5)*(1.-smoothstep(.039,.135,length(fwidth(p))));
        float gradient=exp(-pow(p.x/14.,2.))*exp(-pow((p.y-1.8)/18.,2.));
        vec3 ink=mix(vec3(.028,.026,.080),vec3(.076,.063,.215),gradient);
        ink+=vec3(.012,.009,.035)*(weave*.42+fleck*.48);
        float arc=bar(rad-13.3,.037)+bar(rad-12.86,.025)+bar(rad-14.28,.042);
        float cut=step(.32,fract(angle*8.59+.19));
        float ray=bar(fract(angle*7.64+.5)-.5,.027)*smoothstep(3.75,6.2,rad)*(1.-smoothstep(12.8,13.11,rad));
        float fac=bar(fract((p.x+abs(p.y+1.6))*.210)-.5,.014)*(1.-smoothstep(4.85,6.2,abs(p.x)))*smoothstep(7.9,11.2,abs(p.y));
        float trace=bar(abs(p.x)-11.72,.025)+bar(abs(p.x)-12.06,.032)+.52*bar(abs(p.x)-12.39,.035);
        float rails=(trace*bar(p.y+1.01,11.61)+arc*cut*.85)*.68;
        ink=mix(ink,vec3(.11,.35,.50),clamp(ray*.33+rails*.46,0.,1.));
        ink=mix(ink,vec3(.45,.09,.23),fac*.83);
        float crown=bar(side+.34,.052)+.62*bar(side+.69,.031);
        ink=mix(ink,vec3(.63,.20,.41),clamp(crown*.87,0.,1.));
        for(int i=0;i<3;i++){
          vec4 lamp=uSignal[i];vec2 q=p-uPockets[i];
          float bloom=exp(-dot(q,q)*.21)+.4*bar(length(q)-1.64,.035);
          ink+=lamp.rgb*bloom*lamp.w*.23;
        }
        ink+=vec3(.36,.17,.048)*(.40+.60*sin(angle*8.+uTime*6.)*.5)*uJackpot*exp(-pow(rad*.066,2.));
        vec3 col=ink*(.79+.42*shadeLight(vP,vec3(0.,1.,0.)));
        gl_FragColor=vec4(shadeFinish(col,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  mesh.name="indigo pinball playfield";
  mesh.position.z=-.73;
  return {mesh,signals};
}

export function createPlayfield(low:boolean){
  const field=board(),carpet=new Mesh(new CircleGeometry(87,60).rotateX(-Math.PI*.5),new ShaderMaterial({
    name:"indigo arcade carpet outside the playfield",uniforms:{...look,uPockets:{value:POCKETS.map(p=>new Vector2(p[0],p[2]))}},vertexShader:PLANE,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;uniform vec2 uPockets[3];
      void main(){
        vec2 p=vP.xz;
        for(int i=0;i<3;i++){if(length(p-uPockets[i])<1.155)discard;}
        vec2 d=abs(fract((p+vec2(p.y*.37,0.))*.263)-.5);
        float dot=1.-smoothstep(.113,.162,length(d));
        float fleck=sin(p.x*71.)*sin(p.y*72.)*.02*(1.-smoothstep(.021,.091,length(fwidth(p))));
        vec3 c=mix(vec3(.036,.029,.073),vec3(.085,.055,.106),dot*.64)+fleck;
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  carpet.name="arcade carpet outside the table";carpet.position.y=-.014;
  const sky=new Mesh(new SphereGeometry(117,low?24:36,low?14:20),new ShaderMaterial({
    name:"pinball palace violet room",side:BackSide,depthWrite:false,uniforms:look,
    vertexShader:"varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      void main(){
        vec3 d=normalize(vP);
        float up=smoothstep(-.12,.72,d.y),a=atan(d.x,d.z);
        float curtain=pow(.5+.5*sin(a*31.+d.y*.7),12.)*.12;
        vec3 c=mix(vec3(.040,.027,.103),vec3(.014,.012,.031),up);
        c+=vec3(.095,.043,.146)*curtain+vec3(.08,.042,.13)*pow(max(0.,dot(d,normalize(vec3(-.58,.14,-.91)))),6.);
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.name="Pinball Palace dark arcade";sky.frustumCulled=false;sky.renderOrder=-1;
  return {field:field.mesh,signals:field.signals,carpet,sky,dispose(){for(const m of [field.mesh,carpet,sky]){m.geometry.dispose();m.material.dispose();}}};
}
