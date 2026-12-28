/** Soft cotton, foam tiles, and the warm wood of the play clinic. */
import { DoubleSide, ShaderMaterial } from "three";
import { look, SHADE } from "../../kit.ts";

export function fabric(curtain = false) {
  return new ShaderMaterial({ name: curtain ? "clinic fold cotton" : "clinic toy fabric", side: DoubleSide, vertexColors: true, uniforms: look, defines: curtain ? { CURTAIN: 1 } : {},
    vertexShader: `
      uniform float uTime; attribute vec4 aStuff;
      varying vec3 vP,vN,vColor; varying vec2 vKind;
      void main(){
        vec3 p=position;
        #ifdef CURTAIN
        p.z+=.10*sin(uTime*1.24 + p.x*1.24 + p.y*.24)*aStuff.w;
        #endif
        vec4 w=modelMatrix*vec4(p,1.);
        vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vColor=color; vKind=aStuff.xy;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader: `
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP,vN,vColor; varying vec2 vKind;
      float pile(vec3 p){p=fract(p*.1031); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z);}
      void main(){
        shadeSee(vP);
        vec3 n=normalize(vN),w=normalize(cameraPosition-vP); if(dot(n,w)<0.)n=-n;
        float close=1.-smoothstep(.01,.085,length(fwidth(vP)));
        float nap=(pile(floor(vP*96.))-.5)*.18*close;
        float seam=sin(vP.x*4.9+sin(vP.y*12.3))*.043;
        float fleecy=pow(1.-max(0.,dot(n,w)),2.)*.21;
        vec3 c=vColor*(shadeLight(vP,n)+vec3(fleecy+nap+seam))*vKind.y;
        c+=vColor*step(2.5,vKind.x)*.31;
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

export function playmat() {
  return new ShaderMaterial({ name: "clinic wood and foam", uniforms: look,
    vertexShader: "varying vec3 vP; void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
    fragmentShader: `
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      float hash(vec2 p){return fract(sin(dot(p,vec2(57.1,113.9)))*15171.371);}
      void main(){
        vec2 p=vP.xz;
        float oval=length(p*vec2(.94,1.08));
        float foam=1.-smoothstep(15.6,15.83,oval);
        vec2 tile=p*.335;
        vec2 cell=fract(tile);
        float checker=mod(floor(tile.x)+floor(tile.y),2.);
        float cord=abs(oval-15.56);
        float stitch=(1.-smoothstep(.018,.064,cord))*smoothstep(.21,.34,abs(fract(atan(p.y,p.x)*38.)-.5));
        float grid=min(min(cell.x,1.-cell.x),min(cell.y,1.-cell.y));
        float seam=1.-smoothstep(.013,.032,grid);
        float cushion=smoothstep(0.,.12,grid)*.027;
        vec3 mat=mix(vec3(.40,.61,.51),vec3(.49,.69,.58),checker)+cushion-seam*vec3(.060,.086,.058);
        mat+=vec3(.12,.14,.10)*stitch*.79;
        float board=floor(p.x/1.75), divider=abs(fract(p.x/1.75-.5)-.5);
        float joint=1.-smoothstep(.012,.034,divider);
        float cut=1.-smoothstep(.014,.026,abs(fract((p.y+hash(vec2(board,.5))*4.)/6.1-.5)-.5));
        float vein=sin(p.x*22.+sin(p.y*.57+board)*1.24)*sin(p.x*8.5+p.y*.12)*.043;
        vec3 birch=vec3(.67,.47,.32)*(1.+.10*hash(vec2(board,.3))+vein-(joint+cut)*.092);
        vec3 col=mix(birch,mat,foam);
        float nap=1.-smoothstep(.014,.085,length(fwidth(p)));
        col+=(hash(floor(p*121.))-.5)*nap*.031;
        float sun=exp(-pow((p.x-p.y*.48+4.)*.11,2.))*(1.-smoothstep(-12.,17.,p.y));
        vec3 noon=shadeLight(vP,vec3(0.,1.,0.))*.55+.45;
        gl_FragColor=vec4(shadeFinish(col*noon+sun*vec3(.17,.085,.018),vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
