import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, ShaderMaterial } from "three";
import type { Boss, V3 } from "../../../contract.ts";
import { STAR_REACH, starCount, trailPoint } from "../../../worlds/startrail.ts";

const quad = [0,1,2,2,1,3];
const spark = [[-.1,0],[0,-.17],[.1,0],[.1,0],[0,.17],[-.1,0]];

/** A star is a cut glass pendant at the end of the loose belt. Keep it
 * broadside to the eye even when the child flies around the other side.
 * Offsets are in view space. Ring and trail stay in world space. */
export function starTrail() {
  const geometry = new BufferGeometry();
  // Four stars of 90 vertices, 32 floor quads, 24 ribbon quads, 15 sparks.
  const pos = new BufferAttribute(new Float32Array(810 * 3), 3);
  const color = new BufferAttribute(new Float32Array(pos.array.length), 3);
  const cut = new BufferAttribute(new Float32Array(pos.array.length), 3);
  geometry.setAttribute("position", pos);
  geometry.setAttribute("color", color);
  geometry.setAttribute("cut", cut);
  const mesh = new Mesh(geometry, new ShaderMaterial({
    side: DoubleSide, vertexColors: true, name: "stars on the loose belt",
    vertexShader: `
      attribute vec3 cut;
      varying vec3 tint;
      void main() {
        tint = color;
        vec4 eye = modelViewMatrix * vec4(position,1.);
        eye.xyz += cut;
        gl_Position = projectionMatrix * eye;
      }`,
    fragmentShader: `
      varying vec3 tint;
      void main() {
        gl_FragColor = vec4(tint,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  mesh.frustumCulled = false;
  mesh.visible = false;
  const scratch: V3 = [0, 0, 0];
  let n = 0;
  function point(x:number, y:number, z:number, r:number, g:number, b:number, dx=0,dy=0,dz=0) {
    pos.setXYZ(n, x, y, z);
    cut.setXYZ(n,dx,dy,dz);
    color.setXYZ(n++, r,g,b);
  }
  function update(b: Boss, t:number) {
    n = 0;
    const first = b.x.stars, count = starCount(b);
    for (let i = first; i < count; i++) {
      const [x,,z] = trailPoint(b,i,scratch), lit = first === i;
      const size = lit ? .95 + .055 * Math.sin(5*t) : .39;
      const h = lit ? 1.07 + .09 * Math.sin(4*t) : .80;
      const tilt = .12*Math.sin(2*t+i);
      for (let k = 0; k < 10; k++) {
        point(x,h,z,1.5,1.5,lit ? .62 : 1.8,0,0,.24);
        for (let j=k; j<=k+1; j++) {
          const a = j*Math.PI/5+tilt, r = size * (j%2 ? .49 : 1);
          const warm = k%2 ? .34 : .85;
          point(x,h,z,lit ? 1.6 : .025,lit ? warm : .89*warm,lit ? .008 : 1.05,Math.sin(a)*r*.83,Math.cos(a)*r*.83,.065);
        }
        for (const corner of quad) {
          const j = k+(corner>>1), a = j*Math.PI/5+tilt;
          const rim = corner%2, r = size * (j%2 ? .49 : 1) * (rim ? 1 : .83);
          const shine = Math.max(0, Math.sin(k*1.257+t*3))**6;
          if (rim) point(x,h,z,lit ? .53 : .03,lit ? .11 : .085,.036,Math.sin(a)*r,Math.cos(a)*r);
          else point(x,h,z,lit ? 1.35 : .21,lit ? .68+shine : .61,lit ? .045+shine : 1,Math.sin(a)*r,Math.cos(a)*r,.065);
        }
      }
      if (lit) {
        for (let j=0;j<32;j++) for (const k of quad) {
          const a = (j+(k>>1))*Math.PI/16, r = k%2 ? STAR_REACH : STAR_REACH - .14;
          point(x+Math.cos(a)*r,.09,z+Math.sin(a)*r,1.15,.76+.2*Math.sin(a*3-5*t),.11);
        }
      }
      if (i+1<count) for (let j=1;j<=5;j++) {
        const [px,,pz] = trailPoint(b,i+j/6,scratch);
        const shine = .64+.48*Math.max(0,Math.cos(2*Math.PI*j/6-5*t));
        for (const [dx,dz] of spark) point(px+dx*shine,.14,pz+dz*shine,.38,.84,1.05);
      }
    }
    // The string of stars is physically attached to the outer belt.
    const end = trailPoint(b,count-1,scratch);
    const dx = end[0]-b.pos[0], dz = end[2]-b.pos[2], side = b.stage===1 ? 1 : -1;
    for (let j=0;j<24;j++) for (const k of quad) {
      const f = (j+(k>>1))/24, a = side*(1-f)*1.32, c=Math.cos(a), s=Math.sin(a);
      const r = .42 + .58*f, trim = k%2 ? 1 : -1;
      const x = dx*c-dz*s, z = dx*s+dz*c, bend = Math.sin(f*8-4*t);
      const h = 1.37*b.size*(1-f)+.79*f + .20*bend*Math.sin(Math.PI*f) + trim*.067;
      const shine = .31 + .55*Math.max(0,Math.cos(13*f+5*t))**3 + (k%2)*.22;
      point(b.pos[0]+x*r+z*trim*.014*bend,h,b.pos[2]+z*r-x*trim*.014*bend,
        b.stage===1 ? shine : .02,b.stage===1 ? .055 : shine,.68*shine);
    }
    geometry.setDrawRange(0,n);
    pos.needsUpdate = color.needsUpdate = cut.needsUpdate = true;
  }
  return {mesh,update};
}
