/** Wolfie is a mouse on the team. His paper-wolf silhouette rises and looms where the power lands. */
import {
  CircleGeometry, Color, DoubleSide, Group, Matrix4, Mesh, ShaderMaterial, Vector3,
} from "three";
import type { GameState, PowerShot } from "../../contract.ts";
import { CREAM, draw, drawShadow, face, FUR, J, JOINT, JOINTS, MOUSE_TALL, MULBERRY, PAPER, PINK } from "../bosses/wolfie/model.ts";
import { bend, pose, type Pose } from "../bosses/wolfie/poses.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

const SIZE = 0.75, HEIGHT = 4.3;
const MOOD: Record<string, MoodName> = {
  kick: "proud", project: "shout", spin: "shout", toss: "shout", squashed: "dizzy",
  carried: "scared", flying: "dizzy", turned: "smug", sorry: "sad",
};
const clamp = (x: number) => Math.max(0, Math.min(1, x));

function silhouette(color: string): ShaderMaterial {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide,
    uniforms: { tint: {value: new Color(color)}, alpha: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec2 shapeUv;
      void main() {
        shapeUv = position.xy;
        vec3 center = (modelMatrix * vec4(0., 0., 0., 1.)).xyz;
        vec3 view = cameraPosition - center;
        vec3 across = normalize(vec3(view.z + .0001, 0., -view.x));
        vec3 point = center + across * position.x * length(modelMatrix[0].xyz);
        point.y += position.y * length(modelMatrix[1].xyz);
        gl_Position = projectionMatrix * viewMatrix * vec4(point, 1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 shapeUv;
      uniform vec3 tint;
      uniform float alpha;
      void main() {
        float weave = .94 + .025 * sin(83. * shapeUv.x) * cos(131. * shapeUv.y);
        float softened = .84 + .16 * smoothstep(0., .20, shapeUv.y);
        gl_FragColor = vec4(tint * weave, alpha * softened);
        #include <colorspace_fragment>
      }
    `,
  });
}

function groundShade(): ShaderMaterial {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide,
    uniforms: { alpha: { value: 1 }, tint: { value: new Color("#4e2d68") } },
    vertexShader: /* glsl */ `
      varying vec2 at;
      void main() {
        at = (uv - .5) * 2.;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 at;
      uniform float alpha;
      uniform vec3 tint;
      void main() {
        float r = length(at);
        float blur = 1. - smoothstep(.51, 1.0, r);
        float edge = smoothstep(.752, .82, r) * (1. - smoothstep(.82, .901, r));
        gl_FragColor = vec4(tint * (.72 + .22 * edge), alpha * (.27 * blur + .20 * edge));
        #include <colorspace_fragment>
      }
    `,
  });
}

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]);
  const inverse = new Matrix4(), probe = new Vector3();
  let body: Mesh | null = null, shade: Mesh<CircleGeometry, ShaderMaterial> | null = null;
  let shadow: Mesh<ReturnType<typeof drawShadow>, ShaderMaterial> | null = null;
  let rim: Mesh<ReturnType<typeof drawShadow>, ShaderMaterial> | null = null;
  let joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null;
  let way = 0, previous = "";
  root.name = "Wolfie hero";

  function loom(s: PowerShot | undefined, time: number): void {
    if (!shade || !shadow || !rim) return;
    shade.visible = shadow.visible = rim.visible = !!s;
    if (!s) return;
    const k = clamp(s.t / s.dur), growing = s.act === "rise";
    const fade = s.act === "fade" ? 1 - k : 1;
    const lift = growing ? Math.max(0.017, 1 - (1 - k) ** 2.8) : 1;
    const height = HEIGHT * lift * (s.act === "fade" ? 0.74 + 0.26 * fade : 1);
    const wide = (s.r * 1.36) * (0.48 + 0.52 * lift);
    const [x, , z] = s.pos;
    const breath = 0.98 + 0.02 * Math.sin(time * 8.4);
    const r = s.r * (0.30 + 0.70 * lift);

    shade.material.uniforms.alpha.value = fade * (0.52 + 0.48 * lift);
    shade.matrix.makeScale(r, 1, r).setPosition(x, 0.031, z);
    shade.matrixWorldNeedsUpdate = true;
    rim.material.uniforms.alpha.value = 0.66 * fade * lift;
    rim.matrix.makeScale(wide * 1.055 * breath, height * 1.019, 1).setPosition(x, 0.055, z);
    rim.matrixWorldNeedsUpdate = true;
    shadow.material.uniforms.alpha.value = 0.87 * fade * (0.42 + 0.58 * lift);
    shadow.matrix.makeScale(wide * breath, height, 1).setPosition(x, 0.060, z);
    shadow.matrixWorldNeedsUpdate = true;
  }

  function gazeAt(moment: Moment, state: GameState): number {
    if (!body || moment.masked || moment.unit.id !== state.active) return 0;
    const target = state.units.find((u) => u.id === state.target);
    if (!target) return 0;
    inverse.copy(body.matrix).invert();
    probe.fromArray(target.pos).applyMatrix4(inverse);
    return probe.z > 0 ? Math.max(-0.75, Math.min(0.75, probe.x / probe.z)) : 0;
  }

  return {
    root,
    async prepare(tier) {
      if (body) return;
      const fine = tier === "high";
      joints = jointed(JOINTS, { rim: 0.64, gloss: 0.27 });
      looks = face(fine, true);
      body = new Mesh(draw(fine, true), joints.material);
      const cutout = drawShadow(true, fine);
      rim = new Mesh(cutout, silhouette("#ad79bc"));
      shadow = new Mesh(cutout, silhouette("#26152e"));
      shade = new Mesh(new CircleGeometry(1, fine ? 42 : 24).rotateX(-Math.PI / 2), groundShade());
      shade.renderOrder = 1;
      rim.renderOrder = 2;
      shadow.renderOrder = 3;
      body.name = "Wolfie the mouse"; rim.name = "Shadow outline"; shadow.name = "Looming wolf"; shade.name = "Shadow patch";
      for (const mesh of [body, shade, rim, shadow]) {
        mesh.frustumCulled = false;
        mesh.matrixAutoUpdate = false;
        root.add(mesh);
      }
      for (const m of [shade, rim, shadow]) m.matrix.makeScale(0.001, 0.001, 0.001);
    },
    frame(moment, shots, state, dt, time) {
      if (!body || !joints || !looks) return;
      loom(shots[0], time);
      body.visible = moment !== null;
      if (!moment) { previous = ""; return; }
      heroAt(body.matrix, moment, SIZE);
      body.matrixWorldNeedsUpdate = true;
      way += moment.speed * dt / SIZE;
      const act = moment.act === "kick" && moment.shot ? "project" : moment.act;
      if (moment.fresh || previous !== act) {
        const first = previous === "";
        bend(joints.bones, now, pose(act, moment.t, moment.k, way, Math.min(1, moment.speed / 6), time, 0), first ? 1 : 0.59);
        looks.frame(joints.bones, joints.bones[J.head], moment.masked ? "smug" : MOOD[act] ?? "glad", moment.tick, [gazeAt(moment, state), 0], first ? 1 : 0.61);
        previous = act;
      }
      if (moment.masked) joints.bones[J.mask].copy(joints.bones[J.head]);
      else joints.bones[J.mask].makeScale(0.001, 0.001, 0.001);
    },
    clear() {
      body?.geometry.dispose();
      joints?.material.dispose();
      shadow?.geometry.dispose();
      shade?.geometry.dispose();
      for (const mesh of [shade, rim, shadow]) mesh?.material.dispose();
      root.clear();
      body = shade = rim = shadow = null;
      joints = looks = null;
      way = 0;
      previous = "";
    },
  };
}
const CLAY = { main: FUR, second: CREAM, third: PAPER, trim: PINK, cape: MULBERRY, white: "#fff5e5" };
export const hero: HeroFile = {
  id: "wolfie",
  body: { tall: MOUSE_TALL * SIZE, top: 1.43, thick: 0.34, wide: 0.40, stride: 0.69, swing: 0, bob: 0.030, moves: PAL },
  colors: paint(CLAY),
  turned: paint(CLAY, { color: "#635078", amount: 0.64 }),
  load: async () => ({
    model: {
      bones: [
        { name: "body", pos: [0, 0, 0], parent: -1 },
        { name: "head", pos: [0, 0.84, 0.045], parent: 0 },
        ...(["L", "R"] as const).flatMap((side, i) => {
          const x = i ? -0.27 : 0.27, arm = 2 + i * 3;
          return [
            { name: `arm${side}`, pos: [x, 0.73, 0.032], parent: 0 },
            { name: `fore${side}`, pos: [x * 1.22, 0.59, 0.065], parent: arm },
            { name: `hand${side}`, pos: [x * 1.31, 0.50, 0.102], parent: arm + 1 },
          ] as { name: string; pos: [number, number, number]; parent: number }[];
        }),
      ],
    },
    part: createPart(),
  }),
};
