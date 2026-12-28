/** Paper silhouettes use the lengths and positions computed by the game. */
import { Color,DoubleSide,Group,Mesh,ShaderMaterial,Shape,ShapeGeometry } from "three";
import type { Boss,GameState } from "../../../contract.ts";
import { drawShadow } from "../../bosses/wolfie/shadow.ts";
import { look,SHADE } from "../../kit.ts";
import { MATE,SHADOW,WOLF,type Theater } from "../../../sim/shadows.ts";
import { BOTTOM,TOP,WIDE } from "./stage.ts";

function heroSketch(mate:boolean){
  const sketch=new Shape();
  sketch.moveTo(-.24,0);sketch.lineTo(-.16,.045);sketch.lineTo(-.153,.24);sketch.lineTo(-.104,.44);
  sketch.lineTo(-.25,.12);sketch.quadraticCurveTo(-.31,.10,-.265,.26);sketch.lineTo(-.208,.58);
  sketch.lineTo(-.294,.565);sketch.lineTo(-.41,.66);sketch.quadraticCurveTo(-.435,.74,-.385,.74);
  sketch.lineTo(-.284,.68);sketch.lineTo(-.12,.761);sketch.lineTo(-.122,.815);
  if(mate){
    sketch.quadraticCurveTo(-.16,.92,-.105,.935);sketch.quadraticCurveTo(-.075,1.027,0,.959);
    sketch.quadraticCurveTo(.06,1.025,.119,.931);sketch.lineTo(.125,.808);
  }else{
    sketch.lineTo(-.153,.871);sketch.lineTo(-.095,.978);sketch.lineTo(.001,.939);
    sketch.lineTo(.122,.979);sketch.lineTo(.151,.870);sketch.lineTo(.114,.806);
  }
  sketch.lineTo(.116,.754);sketch.lineTo(.237,.719);sketch.lineTo(.31,.848);
  sketch.quadraticCurveTo(.375,.893,.371,.81);sketch.lineTo(.304,.638);sketch.lineTo(.177,.617);
  sketch.lineTo(.148,.46);sketch.lineTo(.288,.096);sketch.quadraticCurveTo(.213,.079,.12,.25);
  sketch.lineTo(.146,.052);sketch.lineTo(.246,0);sketch.lineTo(.067,0);sketch.lineTo(.006,.167);
  sketch.lineTo(-.023,.167);sketch.lineTo(-.071,0);sketch.closePath();
  return sketch;
}

function ink(hex:string) {
  return new ShaderMaterial({name:"shadow paper cutout",uniforms:{...look,uInk:{value:new Color(hex)},uAlpha:{value:1},uFly:{value:0}},side:DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 vP;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
    `,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      uniform vec3 uInk;uniform float uAlpha,uFly;varying vec3 vP;
      void main(){
        float feather=.12;
        float cut=(1.-smoothstep(${WIDE.toFixed(2)}-feather,${WIDE.toFixed(2)},abs(vP.x)));
        cut*=1.-smoothstep(${TOP.toFixed(2)}+uFly-feather,${TOP.toFixed(2)}+uFly,vP.y);
        float cloth=sin(vP.x*93.)*cos(vP.y*98.)*.019*(1.-smoothstep(.02,.075,length(fwidth(vP))));
        vec3 c=uInk*(1.+cloth)+vec3(.021,.013,.018);
        gl_FragColor=vec4(shadeGrade(c),uAlpha*cut);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

export function createCast(low:boolean){
  const root=new Group(),hero=new ShapeGeometry(heroSketch(false),low?5:10),mate=new ShapeGeometry(heroSketch(true),low?5:10);
  const wolf=drawShadow(true,!low),mouse=drawShadow(false,!low);
  const papers=[new Mesh(hero,ink("#324a59")),new Mesh(mate,ink("#465571")),new Mesh(wolf,ink("#382236"))];
  root.name="shadow silhouettes on muslin";
  for(const [i,m] of papers.entries()){
    m.name=["hero cape shadow","partner cape shadow","wolf and mouse shadow"][i];
    m.frustumCulled=false;
    m.renderOrder=i===2?2:3;
    root.add(m);
  }
  return {
    root,
    frame(data:Theater|undefined,boss:Boss|null,state:GameState,time:number,fly:number){
      const mask=boss?.x.mask??1;
      for(const [i,m] of papers.entries()){
        const p=data?.parts[[SHADOW,MATE,WOLF][i]], h=data?.x[["size0","size1","sizeW"][i]]??0;
        m.visible=p?.act==="cast"&&h>.03&&fly<TOP;
        if(!m.visible||!p)continue;
        if(i===2)m.geometry=mask>.40?wolf:mouse;
        const actor=i<2?state.units.find(u=>u.id===data?.x[i===0?"hero":"mate"]):null;
        const sidle=Math.sin(p.heading), tilt=i===2?.04*sidle+.035*Math.sin(time*2.1):.078*sidle+.018*Math.sin(time*(actor?.act==="move"?8.:2.4)+i);
        const width=h*(i===2?1.06:.94+.085*Math.abs(sidle));
        m.position.set(p.pos[0],BOTTOM+.027+fly,p.pos[2]+.052+i*.01);
        m.scale.set(width*(sidle<-.15?-1:1),h,1);
        m.rotation.z=tilt;
        m.material.uniforms.uAlpha.value=i===2?.84:.77;
        m.material.uniforms.uFly.value=fly;
      }
    },
    dispose(){
      for(const g of [hero,mate,wolf,mouse])g.dispose();
      for(const m of papers)m.material.dispose();
      root.clear();
    },
  };
}
