/** A soft foam crest follows the line shown by the cutlass warning. */
import { Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, SphereGeometry, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
export function createSwish(fine: boolean) {
  const uniforms = { progress: { value: 0 }, glow: { value: 0 } };
  const mat = new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms,
    vertexShader: `
      varying vec2 fUv;
      void main() { fUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
    `,
    fragmentShader: `
      varying vec2 fUv;
      uniform float progress;
      uniform float glow;
      void main() {
        float across = abs(fUv.x - 0.5) * 2.0;
        float along = 1.0 - fUv.y;
        float crest = progress - 0.19 * pow(across, 1.6);
        float trail = exp(-max(0.0, crest - along) * 7.0) * (1.0 - smoothstep(crest, crest + 0.085, along));
        float foam = 1.0 - smoothstep(0.013, 0.083, abs(along - crest));
        float fade = (1.0 - smoothstep(0.8, 1.0, across)) * smoothstep(0.0, 0.09, along) * (1.0 - smoothstep(0.91, 1.0, along));
        vec3 col = mix(vec3(0.22, 0.69, 0.76), vec3(0.91, 0.97, 0.88), foam);
        gl_FragColor = vec4(col, max(foam * 0.75, trail * 0.29) * fade * glow);
      }
    `,
  });
  const root = new Group();
  const mesh = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), mat);
  const count = fine ? 12 : 7, p = new Matrix4(), v = new Vector3();
  const fleck = new MeshBasicMaterial({ color: "#ebf7e1", transparent: true, depthWrite: false, opacity: 0 });
  const foam = new InstancedMesh(new SphereGeometry(1, fine ? 10 : 6, fine ? 6 : 4), fleck, count);
  foam.frustumCulled = mesh.frustumCulled = false;
  mesh.name = "foam cutlass wake";
  foam.name = "foam flecks";
  mesh.renderOrder = 1;
  foam.renderOrder = 2;
  root.add(mesh, foam);
  root.scale.setScalar(0.001);
  return {
    root,
    frame(origin: V3, to: V3, t: number, dur: number, width = 3.5) {
      const dx = to[0] - origin[0], dz = to[2] - origin[2], reach = Math.hypot(dx, dz);
      const k = clamp(t / Math.max(0.001, dur));
      root.visible = reach > 0.01 && k < 1;
      if (!root.visible) return;
      const beam = 1 - (1 - Math.min(1, k * 1.36)) ** 2;
      root.scale.setScalar(1);
      root.position.set(origin[0], origin[1] + 0.034, origin[2]);
      root.rotation.y = Math.atan2(dx, dz);
      mesh.scale.set(width, 1, reach);
      uniforms.progress.value = beam;
      uniforms.glow.value = (1 - k) * (0.62 + 0.38 * Math.sin(k * Math.PI));
      fleck.opacity = uniforms.glow.value * 0.64;
      for (let i = 0; i < count; i++) {
        const across = (i / (count - 1) - 0.5) * 1.8;
        const forward = clamp(beam - 0.16 * Math.abs(across) - (i % 4) * 0.018);
        const phase = Math.sin(k * Math.PI);
        const r = (0.088 + (i % 3) * 0.032) * phase;
        p.makeRotationZ(across * 2.7).scale(v.set(r * 1.3, r, r))
          .setPosition(across * width * 0.46, 0.16 + phase * (0.36 + (i % 4) * 0.19), reach * forward);
        foam.setMatrixAt(i, p);
      }
      foam.instanceMatrix.needsUpdate = true;
    },
    clear() { mesh.geometry.dispose(); mat.dispose(); foam.geometry.dispose(); fleck.dispose(); foam.dispose(); root.clear(); },
  };
}
