/** Wearable goggles, pearl breadcrumb markers, a bag and a shallow whirl. */
import {
  BoxGeometry, BufferGeometry, CatmullRomCurve3, CircleGeometry, DoubleSide,
  Float32BufferAttribute, Group, Mesh, RingGeometry, ShaderMaterial, SphereGeometry,
  TorusGeometry, TubeGeometry, Vector3,
} from "three";
import type { Boss, GameState, V3 } from "../../../contract.ts";
import { NELLY_WHIRL_R } from "../../../worlds/gogglebay.ts";
import { bubble } from "../../bosses/nelly/model.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { BODY, bodyOf } from "../../cast/looks.ts";
import { calm } from "../../kit.ts";

const GOLD = "#ffc861", ROSE = "#ef6d7f", MINT = "#a5f9ff", FLAT = [-Math.PI / 2, 0, 0] as const;
const clamp = (n: number, hi = 1) => Math.max(0, Math.min(n, hi));
const sin = Math.sin, cos = Math.cos;

export function fading(material: ShaderMaterial) {
  const alpha = { value: 1 };
  material.uniforms.uBayAlpha = alpha;
  material.fragmentShader = material.fragmentShader
    .replace("void main()", "uniform float uBayAlpha;\nvoid main()")
    .replace("#include <colorspace_fragment>", "gl_FragColor.a *= uBayAlpha;\n#include <colorspace_fragment>");
  return alpha;
}

function shimmer(color: string, radius: number, fine: boolean) {
  const n = fine ? 56 : 29, mesh = new Mesh(piecesOf([
    { shape: new RingGeometry(0.92, 1, n), turn: FLAT, color, glow: 0.38 },
    { shape: new RingGeometry(0.76, 0.81, n), turn: FLAT, color: "#d2ffff", glow: 0.19 },
  ]), matte({ rim: 0.2 }));
  mesh.material.transparent = true;
  mesh.material.depthWrite = false;
  mesh.frustumCulled = false;
  mesh.scale.setScalar(radius);
  mesh.renderOrder = 2;
  return mesh;
}

export function goggles(fine: boolean) {
  const n = fine ? 28 : 15, root = new Group(), bead = new SphereGeometry(1, n, fine ? 14 : 8);
  const bezel = new TorusGeometry(1, 0.166, fine ? 10 : 6, n);
  const band = new TorusGeometry(1, 0.105, 6, n);
  const bits: Piece[] = [];
  for (const s of [-1, 1]) {
    bits.push(
      { shape: bezel, at: [0.32 * s, 0.05, 0.184], size: [0.284, 0.251, 0.29], color: GOLD, glow: 0.11 },
      { shape: bezel, at: [0.32 * s, 0.05, 0.085], size: [0.287, 0.252, 0.28], color: ROSE },
      { shape: bead, at: [0.615 * s, 0.05, 0.044], size: [0.078, 0.088, 0.117], color: GOLD },
    );
  }
  bits.push(
    { shape: bead, at: [0, 0.065, 0.167], size: [0.157, 0.069, 0.052], color: ROSE },
    { shape: band, at: [0, 0.065, -0.194], size: [0.603, 0.34, 0.31], turn: FLAT, color: ROSE },
  );
  const frame = new Mesh(piecesOf(bits), matte({ rim: 0.62, gloss: 0.38, tight: 26 }));
  const lensGeometry = piecesOf([-1, 1].map((s) => ({
    shape: new SphereGeometry(1, n, fine ? 16 : 10), at: [s * 0.32, 0.05, 0.187], size: [0.246, 0.218, 0.103], color: "#5ee3f5", glow: 0.19,
  } as const)));
  const lenses = new Mesh(lensGeometry, matte({ rim: 0.72, gloss: 0.69, tight: 44 }));
  lenses.material.transparent = true;
  lenses.material.depthWrite = false;
  lenses.renderOrder = 3;
  const fog = new Mesh(piecesOf([-1, 1].flatMap((s) => [-1, 0, 1].map((i) => ({
    shape: new SphereGeometry(1, 10, 7), at: [s * 0.32 + i * 0.076, 0.064 + Math.abs(i) * 0.046, 0.28 - Math.abs(i) * 0.02],
    size: [0.09, 0.139 - Math.abs(i) * 0.028, 0.016], color: "#dbf7fa", glow: 0.26,
  } as const)))), matte({ rim: 0.34, gloss: 0.14 }));
  fog.material.transparent = true;
  fog.material.depthWrite = false;
  fog.renderOrder = 4;
  root.add(frame, lenses, fog);
  root.name = "Gold swim goggles";
  return {
    root,
    haze(k: number) {
      lenses.material.opacity = 0.56 + 0.3 * k;
      fog.visible = k > 0.01;
      fog.material.opacity = k * 0.9;
    },
    clear() { for (const mesh of [frame, lenses, fog]) { mesh.geometry.dispose(); mesh.material.dispose(); } root.clear(); },
  };
}

function shoppingBag(fine: boolean) {
  const root = new Group(), n = fine ? 17 : 9, rows = fine ? 14 : 8, v: number[] = [], ids: number[] = [];
  for (let y = 0; y <= rows; y++) {
    const k = y / rows;
    for (let i = 0; i <= n; i++) {
      const a = i / n * 2 * Math.PI, power = 0.56;
      const wave = 0.08 * sin(a * 7 + k * 5.2) * (0.3 + 0.7 * sin(k * Math.PI));
      const x = Math.sign(cos(a)) * Math.abs(cos(a)) ** power;
      const z = Math.sign(sin(a)) * Math.abs(sin(a)) ** power;
      v.push(x * (0.73 - 0.10 * k + wave), k * 1.14 + (0.05 + 0.06 * sin(a * 4)) * k * k, z * (0.31 + 0.10 * sin(k * Math.PI) + wave));
      if (i && y) {
        const b = y * (n + 1) + i, a = b - n - 2;
        ids.push(a, b - 1, a + 1, a + 1, b - 1, b);
      }
    }
  }
  const geo = new BufferGeometry().setAttribute("position", new Float32BufferAttribute(v, 3)).setIndex(ids);
  geo.computeVertexNormals();
  const film = new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide,
    uniforms: { alpha: { value: 0.95 } },
    vertexShader: `
      varying vec3 N,V,P;
      void main(){vec4 v=modelViewMatrix*vec4(position,1.); V=-v.xyz; N=normalMatrix*normal; P=position; gl_Position=projectionMatrix*v;}
    `,
    fragmentShader: `
      varying vec3 N,V,P;
      uniform float alpha;
      void main(){
        vec3 n=normalize(N), v=normalize(V);
        float edge=pow(1.-abs(dot(n,v)),1.2);
        float folds=pow(.5+.5*sin(P.x*38.+P.y*9.+4.*sin(P.y*5.7)),5.);
        float flash=pow(abs(dot(n,normalize(vec3(-.51,.72,.42)))),7.);
        vec3 col=mix(vec3(.27,.73,.85),vec3(.84,.96,.99),clamp(edge*.5+flash*.7+folds*.21,0.,1.));
        gl_FragColor=vec4(col,alpha*(.47+.45*edge+.07*folds));
        #include <colorspace_fragment>
      }
    `,
  });
  const plastic = new Mesh(geo, film);
  plastic.renderOrder = 4;
  const seams: Piece[] = [];
  for (const s of [-1, 1]) {
    const z = s * 0.29, at = (x:number,y:number,dz = 0) => new Vector3(x,y,z+dz);
    const points = [at(-0.40,1.11), at(-0.47,1.48,-s*0.025), at(-0.32,1.82,-s*0.042), at(0.06,1.83), at(0.36,1.68,s*0.03), at(0.40,1.12)];
    seams.push({ shape: new TubeGeometry(new CatmullRomCurve3(points), fine ? 31 : 17, 0.058, fine ? 9 : 5, false), color: s > 0 ? "#a9eafa" : "#77ccdf", glow: 0.22 });
    const edge = new CatmullRomCurve3([at(-0.62,1.12),at(-0.32,1.16,s*0.017),at(0,1.09,s*0.036),at(0.36,1.12,s*0.025),at(0.62,1.16)]);
    seams.push({ shape: new TubeGeometry(edge, fine ? 20 : 10, 0.032, 5), color: "#dbffff", glow: 0.12 });
  }
  const bone = new Mesh(piecesOf(seams), matte({ gloss: 0.47, rim: 0.67 }));
  bone.material.transparent = true;
  bone.renderOrder = 3;
  const ink = new Mesh(piecesOf([-1, 1].map((s) => ({
    shape: new BoxGeometry(0.178, 0.17, 0.019), at: [s * 0.13, 0.57 + s * 0.095, 0.397], turn: [0, 0, 0.70], color: "#168cb0", glow: 0.07,
  } as const))), matte({ gloss: 0.25 }));
  ink.material.transparent = true;
  ink.material.depthWrite = false;
  ink.renderOrder = 5;
  root.add(bone, plastic, ink);
  root.name = "Floating plastic bag with two handles";
  return { root, alpha(n: number) { film.uniforms.alpha.value = n; bone.material.opacity = n; ink.material.opacity = n * 0.85; },
    clear() { for (const m of [plastic, bone, ink]) { m.geometry.dispose(); m.material.dispose(); } root.clear(); } };
}

function eddy(fine: boolean) {
  const geometry = new CircleGeometry(NELLY_WHIRL_R, fine ? 68 : 35).rotateX(-Math.PI / 2);
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { t: { value: 0 }, live: { value: 0 }, power: { value: 0 } },
    vertexShader: `varying vec2 p; void main(){p=position.xz /${NELLY_WHIRL_R}; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
      varying vec2 p;
      uniform float t,live,power;
      void main() {
        float r=length(p), a=atan(p.y,p.x);
        float beat=sin(3.0*a+17.*r-4.2*t+1.2*sin(11.*r));
        float spiral=smoothstep(.61,.95,beat) * smoothstep(.12,.28,r) * (1.-smoothstep(.79,.99,r));
        float lip=smoothstep(.89,.94,r)*(1.-smoothstep(.96,1.,r));
        float foam=smoothstep(.92,1.,sin(a*17.+t*10.)*.65+sin(r*130.-t*12.)*.40);
        vec3 c=mix(vec3(.07,.58,.78),vec3(.76,1.,1.),spiral*.75+foam*.2);
        c=mix(c,vec3(1.,.62,.35),lip*(1.-live));
        float alpha=(.18+.46*spiral+.6*lip+.2*foam)*(1.-smoothstep(.91,1.0,r))*(.55+.45*power);
        gl_FragColor=vec4(c,alpha);
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = "Nelly water current";
  mesh.renderOrder = 2;
  mesh.frustumCulled = false;
  return { mesh, clear() { geometry.dispose(); material.dispose(); } };
}

export function lesson(fine: boolean) {
  const root = new Group(), glasses = goggles(fine), bag = shoppingBag(fine), whirl = eddy(fine);
  const find = shimmer(GOLD, 0.95, fine), splash = shimmer("#a4fdff", 1.1, fine);
  const marks = Array.from({ length: 6 }, (_, i) => {
    const bead = bubble(fine), shell = bead.children[0] as Mesh<BufferGeometry,ShaderMaterial>;
    const alpha = fading(shell.material), ring = shimmer(i === 0 ? GOLD : MINT, 1, fine);
    const jewel = new Mesh(piecesOf([{ shape: new SphereGeometry(1, fine ? 14 : 8, 8), color: "#cbfcff", glow: 0.44 }]), matte({ rim: 0.4, gloss: 0.38 }));
    const group = new Group();
    shell.renderOrder = 4;
    group.name = "Trail pearl " + (i + 1);
    group.add(bead, ring, jewel);
    return { group, bead, shell, alpha, ring, jewel };
  });
  const glint = new Mesh(piecesOf([
    { shape: new SphereGeometry(1, fine ? 17 : 10, 10), size: [0.13, 0.13, 0.13], color: "#f9f2e5", glow: 0.43 },
    { shape: new SphereGeometry(1, 10, 7), at: [0,0,0], size: [0.043,0.37,0.043], color: MINT, glow: 0.29 },
    { shape: new SphereGeometry(1, 10, 7), at: [0,0,0], size: [0.32,0.042,0.042], color: MINT, glow: 0.29 },
  ]), matte({ gloss: 0.3 }));
  glint.material.transparent = true;
  glint.material.depthWrite = false;
  glint.renderOrder = 4;
  const ripple = [shimmer("#8dd9eb", 1, fine), shimmer("#6bc9df", 1, fine)];
  root.name = "Goggle Bay lesson and trail";
  root.add(glasses.root, bag.root, whirl.mesh, find, splash, glint, ...ripple, ...marks.map((m) => m.group));
  let splashAge = 10;
  const splashPos: V3 = [0,0,0];
  return {
    root,
    splash(pos: V3) { splashAge = 0; splashPos.splice(0,3,...pos); },
    show(b: Boss | null, state: GameState, dt: number, time: number, hidden: number) {
      const parts = b?.parts, x = b?.x, p = parts?.[0], slow = calm(), tick = slow ? 0 : time;
      const loose = !!b && ["dizzy", "carried", "flying", "jailed"].includes(b.act);
      const ready = !!p && p.act === "floor", wear = !!p && (p.act === "wear" || p.act === "fogged");
      const who = wear ? state.units.find((u) => u.id === x?.wear) : null;
      glasses.root.visible = !!p && !loose && (ready || wear);
      find.visible = ready && !loose;
      if (p && glasses.root.visible) {
        glasses.root.position.fromArray(p.pos);
        glasses.root.rotation.set(0, 0, 0);
        if (ready) {
          glasses.root.scale.setScalar(1.0);
          glasses.root.position.y += 0.095 + 0.065 * sin(tick * 2.6);
          glasses.root.rotation.set(-0.26, 0.3 + 0.4 * sin(tick * 1.23), 0.06);
          find.position.set(p.pos[0], 0.027, p.pos[2]);
          find.material.opacity = 0.58 + 0.18 * sin(tick * 4.5);
          find.scale.setScalar(0.93 + 0.08 * sin(tick * 3.4));
        } else {
          const a = Math.PI - (who?.heading ?? p.heading), body = who && BODY[bodyOf(who)];
          const tall = body?.tall ?? 1.6, forward = body?.thick ?? 0.44;
          glasses.root.scale.setScalar(0.61 + Math.min(0.22, forward * 0.25));
          glasses.root.rotation.y = a;
          glasses.root.position.y += Math.max(-0.2, (tall - 1.6) * 0.61 - 0.04);
          glasses.root.position.x += sin(a) * forward * 0.69;
          glasses.root.position.z += cos(a) * forward * 0.69;
        }
        glasses.haze(p.act === "fogged" ? 0.90 : 0);
      }

      for (const [i, m] of marks.entries()) {
        const q = parts?.[i + 1], act = q?.act, next = i === (x?.next ?? 0);
        m.group.visible = !!q && !loose && act !== "off" && (act !== "hidden" || i === 0);
        if (!q || !m.group.visible) continue;
        const hiddenMark = act === "hidden", spent = act === "spent", linger = x?.trail ?? 0;
        const visibility = hiddenMark ? 0.29 : spent ? 0.24 * Math.exp(-q.t * 1.5) : act === "trail" ? 0.43 + 0.48 * linger : 0.9;
        m.group.position.set(q.pos[0], 0.028, q.pos[2]);
        m.alpha.value = visibility * (next ? 1 : 0.76);
        m.bead.visible = !hiddenMark && !spent;
        m.jewel.visible = !spent;
        const r = next ? 0.43 : 0.305;
        const drift = slow ? 0 : sin(tick * 3.34 - i * 0.86) * 0.10;
        const lift = hiddenMark ? 0.21 : q.pos[1];
        m.bead.position.y = lift + drift;
        m.jewel.position.y = lift + drift;
        m.bead.scale.setScalar(r * (1 + 0.047 * sin(tick * 4 - i)));
        m.jewel.scale.setScalar((next ? 0.15 : 0.105) * (hiddenMark ? 0.69 : visibility));
        m.ring.material.opacity = visibility * (next ? 0.83 : 0.54);
        m.ring.scale.setScalar((next ? 0.87 : 0.64) + 0.075 * sin(tick * 4.1 - i * 0.7));
      }

      const trash = parts?.[7], turns = trash?.act === "poke", bright = x?.clear ? 1 : 0.58;
      bag.root.visible = !!trash && !loose && trash.act !== "off";
      if (trash && bag.root.visible) {
        const flap = turns && !slow ? Math.exp(-trash.t * 3.3) * sin(trash.t * 17.3) : 0;
        bag.root.position.set(trash.pos[0]+0.24*sin(tick*1.36), trash.pos[1]+0.19+0.13*sin(tick*2.65), trash.pos[2]+0.105*sin(tick*1.9));
        bag.root.rotation.set(0.13 + 0.18 * flap, -0.35 + 0.49 * sin(tick * 1.19) + flap * 0.27, 0.09 * sin(tick * 2.66 + 1) + flap * 0.31);
        bag.root.scale.set(1 + 0.14 * flap, 1 - 0.14 * flap, 1);
        bag.alpha(bright);
      }

      const flow = parts?.[8];
      whirl.mesh.visible = !!flow && flow.act !== "off" && !loose;
      if (flow && whirl.mesh.visible) {
        whirl.mesh.position.set(flow.pos[0], 0.033, flow.pos[2]);
        whirl.mesh.material.uniforms.t.value = tick + flow.t;
        whirl.mesh.material.uniforms.live.value = Number(flow.act === "live");
        whirl.mesh.material.uniforms.power.value = flow.act === "warn" ? 0.8 : x?.whirl ?? 0.8;
      }

      glint.visible = !!b && !loose && hidden > 0.02;
      if (b && glint.visible) {
        glint.position.set(b.pos[0] + 0.18 * sin(tick * 2), b.pos[1] + 2.75 + 0.14 * cos(tick * 3.13), b.pos[2] + 0.92);
        glint.rotation.y = Math.PI - b.heading;
        glint.rotation.z = 0.43;
        glint.scale.setScalar((0.78 + 0.19 * sin(tick * 3.46)) * (0.79 + 0.21 * hidden));
        glint.material.opacity = hidden * 0.7;
      }
      for (const [i, ring] of ripple.entries()) {
        ring.visible = !!b && !loose && (hidden > 0.06 || b.act === "chase");
        if (!b || !ring.visible) continue;
        const f = slow ? (i + 1) / 3 : (time * 0.56 + i * 0.48) % 1;
        ring.position.set(b.pos[0], 0.026 + i * 0.004, b.pos[2]);
        ring.material.opacity = (0.14 + 0.27 * hidden) * (1 - f);
        ring.scale.setScalar(0.62 + f * 1.55);
      }
      splashAge += dt;
      splash.visible = splashAge < 0.63;
      if (splash.visible) {
        splash.position.set(splashPos[0], 0.045, splashPos[2]);
        splash.scale.setScalar(0.54 + clamp(splashAge / 0.63) * 2.56);
        splash.material.opacity = 0.61 * (1 - clamp(splashAge / 0.63));
      }
    },
    clear() {
      glasses.clear(); bag.clear(); whirl.clear();
      for (const m of marks) {
        m.shell.geometry.dispose(); m.shell.material.dispose();
        for (const a of [m.ring, m.jewel]) { a.geometry.dispose(); a.material.dispose(); }
      }
      for (const a of [find, splash, glint, ...ripple]) { a.geometry.dispose(); a.material.dispose(); }
      root.clear();
    },
  };
}
