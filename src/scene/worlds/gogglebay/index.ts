/** Reflected water light, the reef and the lesson pool at Goggle Bay. */
import { BackSide, Group, Mesh, ShaderMaterial, SphereGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { createMany } from "../../bricks/many.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { calm, look, SHADE } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createPools } from "./pads.ts";
import { makeReef } from "./reef.ts";

const KEY: V3 = [-0.55, 0.72, -0.425];
function blueWater(fine: boolean) {
  const mat = new ShaderMaterial({
    side: BackSide, depthWrite: false, uniforms: { ...look },
    vertexShader: `
      varying vec3 ray;
      void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}
    `,
    fragmentShader: `
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray), sun=normalize(vec3(-.52,.59,-.62));
        float y=smoothstep(-.27,.80,d.y), angle=max(0.,dot(d,sun));
        vec3 col=mix(uSkyLow,uSkyHigh,y);
        float glow=pow(angle,6.)*(.39+.61*y);
        col+=glow*vec3(.13,.28,.24);
        float lon=atan(d.x+.32,-d.z+.28), t=uTime*.065;
        float fan=(.5+.5*sin(lon*20.8+d.y*1.9+t+sin(lon*5.7+t))) *
          (.66+.34*sin(lon*9.6-d.y*4.1+t*.7));
        float shafts=smoothstep(.65,.95,fan)*pow(angle,3.6)*smoothstep(-.32,.35,d.y);
        col+=vec3(.075,.22,.18)*shafts;
        float ripples=sin(28.*(d.x+d.z)+sin(d.z*14.4)*1.9+t*5.1)+cos(d.z*34.+sin(d.x*21.5)*1.7-t*4.4);
        col+=vec3(.20,.32,.25)*(1.-smoothstep(.04,.23,abs(ripples)))*smoothstep(.65,.96,d.y)*${fine ? "1." : ".54"};
        gl_FragColor=vec4(shadeGrade(col),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new Mesh(new SphereGeometry(118, 40, 20), mat);
  mesh.name = "Underwater sun shafts";
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return mesh;
}

function plankton(fine: boolean) {
  const mat = matte({ rim: 0.49, gloss: 0.51 });
  mat.transparent = true;
  mat.opacity = 0.51;
  mat.depthWrite = false;
  const size = fine ? 42 : 20;
  const art = createMany(piecesOf([{ shape: new SphereGeometry(1, 8, 6), color: "#b5eada", glow: 0.19 }]), mat, size);
  art.mesh.name = "Tiny rising plankton";
  art.mesh.renderOrder = 3;
  const dots = Array.from({ length: size }, (_, i) => {
    const a = i * 2.39996, r = 12.5 + (i % 11) * 1.33, x = Math.sin(a) * r, z = Math.cos(a) * r;
    return { pos: [x,3.4,z] as V3, i, x, z };
  });
  return {
    mesh: art.mesh,
    show(t: number) {
      const time = calm() ? 0 : t;
      for (const d of dots) {
        d.pos[0] = d.x + 0.38 * Math.sin(time * 0.5 + d.i);
        d.pos[1] = 2.15 + ((time * (0.37 + (d.i % 5) * 0.047) + d.i * 1.27) % 8);
        d.pos[2] = d.z + 0.49 * Math.cos(time * 0.42 + d.i);
      }
      art.show(dots,(d,m)=>{ const k = 0.045 + (d.i%6)*0.013; m.makeScale(k,k*1.17,k); });
    },
    clear: art.dispose,
  };
}

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), frees: (()=>void)[] = [];
  const free = () => { for (const clear of frees.splice(0).reverse()) clear(); root.clear(); };
  const fine = tier!== "low", loading = loadHome(tier);
  loading.catch(() => {});
  try {
    const sky = blueWater(fine);
    frees.push(()=>{sky.geometry.dispose();sky.material.dispose();});
    await rest(0.14);
    const reef = makeReef(spec,fine);
    frees.push(reef.clear);
    await rest(0.54);
    const pools = createPools(fine), dust = plankton(fine);
    frees.push(pools.clear,dust.clear);
    await rest(0.78);
    const homeModels = await loading, home = createHome(homeModels,spec,0.37);
    frees.push(()=>home.dispose());
    const { pos,turn,w,d,h } = spec.jail;
    const prison = createAway([{id:"jail",look:"jail",pos,turn,h,shape:{kind:"box",w,d}}],()=>0.9);
    root.name = "Goggle Bay";
    root.add(sky,reef.root,pools.root,dust.mesh,home.root);
    return {
      root, bytes:homeModels.bytes, glow:0.16,jailOpens:true,
      light() {
        look.uKey.value.set(...KEY).normalize();
        look.uKeyColor.value.setRGB(0.87,1.14,1.17);
        look.uFillUp.value.setRGB(0.35,0.54,0.67);
        look.uFillDown.value.setRGB(0.19,0.38,0.47);
        look.uFront.value.setRGB(0.33,0.49,0.53);
        look.uRimColor.value.setRGB(0.56,1.04,1.15);
        look.uHazeColor.value.setRGB(0.20,0.41,0.51);
        look.uHazeKey.value.setRGB(0.35,0.74,0.77);
        look.uHaze.value.set(0.016,29,0.39);
        look.uSkyLow.value.set("#245773");
        look.uSkyHigh.value.set("#41a9ad");
        look.uShadeTint.value.setRGB(0.85,0.97,1.07);
        look.uLightTint.value.setRGB(0.93,1.04,1.04);
        look.uGrade.value.set(1.075,1.03,0.33,1);
        look.uShadeInk.value.set(0.021,0.081,0.11,0);
      },
      frame(dt,state,events,_alpha,time,eye) {
        prison.frame(dt,eye);
        home.hideJail(prison.gone[0]);
        home.frame(dt,state,events,time);
        pools.show(state,time);
        dust.show(time);
      },
      setTier() {}, dispose:free,
    };
  } catch (e) {
    await loading.catch(()=>{});
    free();
    throw e;
  }
};
