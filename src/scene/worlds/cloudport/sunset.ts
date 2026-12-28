/** Warm backlight above a lavender runway, with coral light on the edges of each cloud. */
import { BackSide, CircleGeometry, DoubleSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { look,SHADE } from "../../kit.ts";

export function cloudMaterial(drift = false) {
  return new ShaderMaterial({ name:drift?"airport sunset clouds":"airport clay and enamel", uniforms:look, vertexColors:true, side:DoubleSide, defines:drift?{DRIFT:1}:{},
    vertexShader:`
      uniform float uTime; attribute vec4 aStuff;
      varying vec3 vP,vN,vColor; varying vec2 vKind;
      void main(){
        vec3 p=position;
        #ifdef DRIFT
        p.x+=sin(p.z*.055 + uTime*.21)*.42;
        p.y+=cos(p.z*.063 + uTime*.16)*.20;
        #endif
        vec3 n=normal;
        #ifdef USE_INSTANCING
        p=(instanceMatrix*vec4(p,1.)).xyz;
        n=mat3(instanceMatrix)*n;
        #endif
        vec4 w=modelMatrix*vec4(p,1.);
        vP=w.xyz;vN=normalize(mat3(modelMatrix)*n);vColor=color;vKind=aStuff.xy;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP,vN,vColor;varying vec2 vKind;
      float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      void main(){
        #ifndef DRIFT
        shadeSee(vP);
        #endif
        vec3 n=normalize(vN),w=normalize(cameraPosition-vP);if(dot(n,w)<0.)n=-n;
        float edge=pow(1.-max(0.,dot(n,w)),2.2);
        float cloth=1.-smoothstep(.014,.09,length(fwidth(vP)));
        float grain=(hash(floor(vP*121.))-.5)*cloth*.14;
        vec3 col=vColor*(shadeLight(vP,n)+edge*.21+grain)*vKind.y;
        if(vKind.x>2.5)col+=vColor*.73;
        #ifdef DRIFT
        float lit=smoothstep(.02,.72,n.y+dot(n,uKey)*.22);
        col=mix(vColor*vec3(.57,.53,.91),vColor*vec3(1.23,1.04,.85),lit)+vec3(.39,.15,.027)*edge*.17;
        #endif
        gl_FragColor=vec4(shadeFinish(col,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

export function createSkyAndDeck(){
  const deck=new Mesh(new CircleGeometry(22.76,96).rotateX(-Math.PI/2),new ShaderMaterial({name:"airport blue concrete runway",uniforms:look,
    vertexShader:"varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      float strip(float v,float width){return 1.-smoothstep(width,width+max(.007,fwidth(v)),abs(v));}
      float grain(vec2 p){return fract(sin(dot(p,vec2(167.7,94.67)))*67832.122);}
      void main(){
        vec2 p=vP.xz;
        float r=length(p);
        float lengthwise=(1.-smoothstep(11.78,11.92,p.y))*smoothstep(-13.17,-13.03,p.y);
        float runway=strip(p.x,3.08)*lengthwise;
        float side=strip(abs(p.x)-3.05,.042)*lengthwise;
        float verge=strip(abs(p.x)-3.52,.023)*lengthwise;
        float row=strip(p.x,.058)*smoothstep(.2,.25,abs(fract((p.y+1.6)*.227)-.5))*lengthwise;
        float threshold=(strip(p.y+10.92,1.09)+strip(p.y-10.5,.95))*(strip(abs(p.x)-.93,.16)+strip(abs(p.x)-1.43,.16)+strip(abs(p.x)-1.94,.16)+strip(abs(p.x)-2.46,.16));
        float apron=max(strip(abs(p.x)-9.62,.043)*(1.-smoothstep(15.8,16.1,abs(p.y+3.))),strip(abs(p.x)-8.96,.037)*strip(p.y+11.05,1.38));
        vec2 t=fract((p+.04)/3.45);float seams=1.-smoothstep(.003,.014,min(min(t.x,1.-t.x),min(t.y,1.-t.y)));
        float rim=strip(r-21.68,.077), join=strip(r-22.49,.19);
        float reflection=exp(-pow((p.x-p.y*.36+4.5)*.085,2.))*(1.-smoothstep(-14.,17.5,p.y));
        vec3 col=mix(vec3(.195,.205,.31),vec3(.077,.102,.166),runway);
        col-=seams*vec3(.039,.037,.052)*mix(1.,.65,runway);
        col=mix(col,vec3(.89,.66,.40),clamp(side*.85+verge*.43+rim*.78+apron*.47,0.,1.));
        col=mix(col,vec3(.80,.82,.77),clamp(row*.37+threshold*lengthwise*.81,0.,1.));
        col=mix(col,vec3(.45,.36,.47),join*.84);
        col+=vec3(.18,.073,.014)*reflection+ (grain(floor(p*139.))-.5)*(1.-smoothstep(.014,.11,length(fwidth(p))))*.038;
        vec3 c=col*(.43+.57*shadeLight(vP,vec3(0.,1.,0.)));
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  deck.name="airport landing strip";
  const sky=new Mesh(new SphereGeometry(113,40,24),new ShaderMaterial({name:"airport coral sunset",side:BackSide,depthWrite:false,uniforms:look,
    vertexShader:"varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      void main(){
        vec3 p=normalize(vP),sun=normalize(vec3(-.49,.18,-.85));
        float around=max(0.,dot(p,sun)), upward=smoothstep(-.03,.78,p.y);
        vec3 horizon=mix(vec3(.68,.23,.29),vec3(1.24,.43,.16),pow(around,4.));
        vec3 col=mix(horizon,vec3(.145,.15,.44),upward);
        col=mix(vec3(.47,.30,.53),col,smoothstep(-.62,-.1,p.y));
        float disk=smoothstep(.9968,.9980,around);
        col+=vec3(1.72,.80,.41)*disk+vec3(.58,.24,.10)*pow(around,31.);
        float sunsetBand=exp(-pow((p.y-.06)*22.,2.))*.18*pow(around,3.);
        col+=vec3(.65,.23,.068)*sunsetBand;
        float high=sin(p.x*13.+p.z*27.+sin(p.y*35.)*1.2)*.43+sin(p.z*12.+p.y*44.)*.4;
        col=mix(col,vec3(.79,.43,.43),smoothstep(.60,.87,high)*exp(-pow((p.y-.37)*4.2,2.))*.37);
        gl_FragColor=vec4(shadeGrade(col),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.name="sunset above the clouds";sky.renderOrder=-1;sky.frustumCulled=false;
  return {deck,sky,dispose(){for(const mesh of [deck,sky]){mesh.geometry.dispose();mesh.material.dispose();}}};
}
