/**
 * Paints pictures with real brush strokes on the graphics card, while the level loads. The ground, the sky and the walls
 * of this world are such pictures. Nothing of them is downloaded, and every tier paints them in its own size.
 *
 * A stroke has two pigments on one brush, bristles, a ridge of paint along both sides and a thick end. It lies on top of the
 * strokes before it. The result is two textures:
 *   color   rgb the paint, a its height
 *   relief  rg the slope (0.5 is flat), b a number of its own for each stroke, a its phase (what the caller gave)
 * So a shader can light the ridges, and it can change things stroke by stroke.
 */
import {
  BufferAttribute, DataTexture, GLSL3, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, NoBlending, NormalBlending,
  OrthographicCamera, PlaneGeometry, RGBAFormat, RepeatWrapping, ClampToEdgeWrapping, Scene, ShaderMaterial, SRGBColorSpace, UnsignedByteType, Vector2, Vector4, WebGLRenderTarget, type Texture, type WebGLRenderer,
} from "three";

/** Numbers per stroke: x, y, half length, half width | direction x, y, bend, seed | colour a, height | colour b, phase | clip box. */
const SIZE = 20;

export class Strokes {
  data: Float32Array; n = 0;
  constructor(room: number) { this.data = new Float32Array(room * SIZE); }
  /**
   * `len`, `wide`: whole size in the units of the canvas. `bend`: how far the middle of the stroke is pushed aside, in half widths.
   * `a`, `b`: the two pigments, linear light. `high`: thickness, 0 to 1. `clip`: x0, y0, x1, y1, where the paint may go.
   */
  add(x: number, y: number, angle: number, len: number, wide: number, bend: number, a: ArrayLike<number>, b: ArrayLike<number>, high: number, phase = 0, seed = Math.random(), clip?: readonly number[]): void {
    if ((this.n + 1) * SIZE > this.data.length) { const more = new Float32Array(this.data.length * 2); more.set(this.data); this.data = more; }
    const d = this.data, i = this.n++ * SIZE;
    d[i] = x; d[i + 1] = y; d[i + 2] = len / 2; d[i + 3] = wide / 2; d[i + 4] = Math.cos(angle); d[i + 5] = Math.sin(angle); d[i + 6] = bend; d[i + 7] = seed;
    d[i + 8] = a[0]; d[i + 9] = a[1]; d[i + 10] = a[2]; d[i + 11] = high; d[i + 12] = b[0]; d[i + 13] = b[1]; d[i + 14] = b[2]; d[i + 15] = phase;
    if (clip) { d[i + 16] = clip[0]; d[i + 17] = clip[1]; d[i + 18] = clip[2]; d[i + 19] = clip[3]; } else { d[i + 16] = d[i + 17] = -1e6; d[i + 18] = d[i + 19] = 1e6; }
  }
  /** For a picture that goes round: a stroke that hangs over one edge comes again at the other, right after itself, so that both sides are painted in the same order. */
  rounded(left: number, wide: number): Strokes {
    const all = new Strokes(this.n + 4000), put = (i: number, shift: number) => {
      const d = this.data, k = i * SIZE; all.add(d[k] + shift, d[k + 1], Math.atan2(d[k + 5], d[k + 4]), d[k + 2] * 2, d[k + 3] * 2, d[k + 6], d.subarray(k + 8, k + 11), d.subarray(k + 12, k + 15), d[k + 11], d[k + 15], d[k + 7]);
    };
    for (let i = 0; i < this.n; i++) {
      const x = this.data[i * SIZE], reach = this.data[i * SIZE + 2] * 1.1 + this.data[i * SIZE + 3] * 2.5; put(i, 0);
      if (x - reach < left) put(i, wide); if (x + reach > left + wide) put(i, -wide);
    }
    return all;
  }
}

export type Canvas = {
  /** Size in points, and the box that it shows in the caller's units. */
  width: number; height: number; box: { x: number; y: number; w: number; h: number };
  /** The picture goes round: its left edge meets its right edge. */
  round?: boolean;
  /** Colour below the first stroke, linear light. */
  ground: readonly number[];
  /** How steep the ridges look, in heights per unit. */
  relief: number;
  /** Size of the relief picture: 1 the same, 0.5 half. */
  reliefSize?: number;
};
export type Painted = { color: Texture; relief: Texture; bytes: number; dispose(): void };

const VERTEX = /* glsl */ `
precision highp float;
in vec4 aPlace, aWay, aInkA, aInkB, aClip; uniform vec4 uBox;
out vec2 vAt, vPos; flat out vec4 vInkA, vInkB, vClip; flat out vec4 vShape;
void main() {
  float reach = 1.08 + abs(aWay.z);
  vAt = position.xy * vec2(1.06, reach);
  vec2 along = aWay.xy, p = aPlace.xy + along * (vAt.x * aPlace.z) + vec2(-along.y, along.x) * (vAt.y * aPlace.w);
  vInkA = aInkA; vInkB = aInkB; vShape = vec4(aWay.z, aWay.w, aPlace.z / aPlace.w, aPlace.w); vPos = p; vClip = aClip;
  gl_Position = vec4((p - uBox.xy) / uBox.zw * 2. - 1., 0., 1.);
}`;
const FRAGMENT = /* glsl */ `
precision highp float;
in vec2 vAt, vPos; flat in vec4 vInkA, vInkB, vClip, vShape;
uniform sampler2D uNoise;
layout(location = 0) out vec4 oColor; layout(location = 1) out vec4 oData;
void main() {
  if (vPos.x < vClip.x || vPos.y < vClip.y || vPos.x > vClip.z || vPos.y > vClip.w) discard;
  float s = vAt.x, bend = vShape.x, seed = vShape.y, slim = vShape.z, t = vAt.y - bend * (1. - s * s) + bend * .5;
  // Bristles run along the stroke. They come from one small noise picture, stretched.
  vec2 at = vec2(seed * 7.31, seed * 3.17);
  float fine = texture(uNoise, vec2(s * slim * .012, t * .11) + at).r, hair = texture(uNoise, vec2(s * slim * .03, t * .37) + at.yx).g, load = texture(uNoise, vec2(s * slim * .02, t * .045) + at * 1.7).b;
  float e = abs(t), start = 1. - (1. - smoothstep(-1., -.70, s)) * .45, tail = 1. - smoothstep(.55, 1., s) * .35, w = min(start, tail) * (.86 + .22 * load);
  float side = w - e, ends = min(s + 1. - (fine - .5) * .16 - e * e * .18, 1. - s - (hair - .3) * .42 - e * e * .10);
  float aa = max(fwidth(vAt.y), .02), cover = smoothstep(0., aa * 1.6, side) * smoothstep(0., max(fwidth(s) * 1.6, .015), ends);
  // The brush runs dry: gaps between the bristles near the end.
  cover *= mix(1., smoothstep(.28, .40, hair + (1. - smoothstep(.1, .95, s)) * .6), smoothstep(.0, .6, vInkA.a));
  if (cover < .01) discard;
  float ridge = (1. - smoothstep(.06, .34, side)) * .30, lump = smoothstep(.62, .92, s) * .22 * (1. - e * .5);
  float high = clamp(.30 + (fine - .5) * .55 + (hair - .5) * .40 + ridge + lump, 0., 1.);
  vec3 ink = mix(vInkA.rgb, vInkB.rgb, smoothstep(.50, .60, load + (hair - .5) * .35));
  ink *= .90 + .20 * hair;
  oColor = vec4(ink, cover); oData = vec4(high * vInkA.a, seed, vInkB.a, cover);
}`;
const LAST = /* glsl */ `
precision highp float;
in vec2 vUv; uniform sampler2D uColor, uData; uniform vec2 uStep, uSlope;
layout(location = 0) out vec4 oColor;
void main() {
  #ifdef RELIEF
    vec4 d = texture(uData, vUv);
    float l = texture(uData, vUv - vec2(uStep.x, 0.)).r, r = texture(uData, vUv + vec2(uStep.x, 0.)).r, b = texture(uData, vUv - vec2(0., uStep.y)).r, t = texture(uData, vUv + vec2(0., uStep.y)).r;
    vec2 g = vec2(l - r, b - t) * uSlope; oColor = vec4(g / sqrt(1. + dot(g, g)) * .5 + .5, d.gb);
  #else
    oColor = vec4(texture(uColor, vUv).rgb, texture(uData, vUv).r);
  #endif
}`;

/** Three tiling noises in one small picture. Made once per level load. */
function makeNoise(): DataTexture {
  const n = 256, data = new Uint8Array(n * n * 4); let seed = 11; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  for (let k = 0; k < 3; k++) {
    const sum = new Float32Array(n * n); let whole = 0;
    for (let o = 0, cells = [12, 24, 9][k], a = 1; o < 4; o++, cells *= 2, a *= 0.55) {
      const g = Float32Array.from({ length: cells * cells }, rnd); whole += a;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const fx = x / n * cells, fy = y / n * cells, ix = fx | 0, iy = fy | 0, u = fx - ix, v = fy - iy, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v), x1 = (ix + 1) % cells, y1 = (iy + 1) % cells;
        sum[y * n + x] += a * ((g[iy * cells + ix] * (1 - su) + g[iy * cells + x1] * su) * (1 - sv) + (g[y1 * cells + ix] * (1 - su) + g[y1 * cells + x1] * su) * sv);
      }
    }
    for (let i = 0; i < n * n; i++) data[i * 4 + k] = Math.max(0, Math.min(255, ((sum[i] / whole - 0.5) * 1.9 + 0.5) * 255));
  }
  const t = new DataTexture(data, n, n, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = t.minFilter = LinearFilter; t.needsUpdate = true; return t;
}

/** Strokes that one step paints. A weak tablet stays responsive between the steps. */
const CHUNK = 6000;

export type Painter = { paint(canvas: Canvas, strokes: Strokes, anisotropy: number, rest: () => Promise<void>): Promise<Painted>; dispose(): void };

export function createPainter(renderer: WebGLRenderer): Painter {
  const noise = makeNoise(), eye = new OrthographicCamera(-1, 1, 1, -1, -1, 1), stage = new Scene(), end = new Scene(); stage.matrixWorldAutoUpdate = end.matrixWorldAutoUpdate = false;
  const brush = new ShaderMaterial({ glslVersion: GLSL3, vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { uBox: { value: new Vector4() }, uNoise: { value: noise } }, transparent: true, blending: NormalBlending, depthTest: false, depthWrite: false, toneMapped: false });
  const lastUniforms = { uColor: { value: null as Texture | null }, uData: { value: null as Texture | null }, uStep: { value: new Vector2() }, uSlope: { value: new Vector2() } };
  const last = (relief: boolean) => new ShaderMaterial({ glslVersion: GLSL3, vertexShader: "out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: LAST, defines: relief ? { RELIEF: 1 } : {}, uniforms: lastUniforms, blending: NoBlending, depthTest: false, depthWrite: false, toneMapped: false });
  const lastColor = last(false), lastRelief = last(true), plane = new PlaneGeometry(2, 2), whole = new Mesh(plane, lastColor); whole.frustumCulled = false; end.add(whole);

  return {
    async paint(canvas, strokes, anisotropy, rest) {
      const { width: w, height: h, box } = canvas, before = renderer.getRenderTarget(), auto = renderer.autoClear;
      const made: { dispose(): void }[] = [];
      try {
      const raw = new WebGLRenderTarget(w, h, { count: 2, depthBuffer: false, type: UnsignedByteType, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false });
      made.push(raw); raw.textures[0].colorSpace = SRGBColorSpace; for (const t of raw.textures) t.wrapS = canvas.round ? RepeatWrapping : ClampToEdgeWrapping;
      const g = new InstancedBufferGeometry(); made.push(g); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const room = new Float32Array(CHUNK * SIZE), names = ["aPlace", "aWay", "aInkA", "aInkB", "aClip"];
      const lists = names.map(() => new InstancedBufferAttribute(new Float32Array(CHUNK * 4), 4)); names.forEach((n, i) => g.setAttribute(n, lists[i]));
      const mesh = new Mesh(g, brush); mesh.frustumCulled = false; stage.add(mesh); brush.uniforms.uBox.value.set(box.x, box.y, box.w, box.h);
      // The first colour goes down as one huge flat stroke.
      const base = new Strokes(1); base.add(box.x + box.w / 2, box.y + box.h / 2, 0, box.w * 4, box.h * 4, 0, canvas.ground, canvas.ground, 0.001, 0, 0.3);
      for (const list of [base, canvas.round ? strokes.rounded(box.x, box.w) : strokes]) for (let from = 0; from < list.n; from += CHUNK) {
        const n = Math.min(CHUNK, list.n - from); room.set(list.data.subarray(from * SIZE, (from + n) * SIZE));
        lists.forEach((a, k) => { const out = a.array; for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) out[i * 4 + c] = room[i * SIZE + k * 4 + c]; a.needsUpdate = true; }); g.instanceCount = n;
        renderer.setRenderTarget(raw); renderer.autoClear = false; if (list === base) { renderer.setClearColor(0x000000, 0); renderer.clear(true, false, false); }
        renderer.render(stage, eye);
        renderer.setRenderTarget(before); renderer.autoClear = auto; await rest();
      }
      stage.remove(mesh); g.dispose();
      const k = canvas.reliefSize ?? 1, make = (material: ShaderMaterial, tw: number, th: number, srgb: boolean) => {
        const out = new WebGLRenderTarget(tw, th, { depthBuffer: false, type: UnsignedByteType, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, anisotropy }); made.push(out);
        if (srgb) out.texture.colorSpace = SRGBColorSpace; out.texture.wrapS = canvas.round ? RepeatWrapping : ClampToEdgeWrapping;
        lastUniforms.uColor.value = raw.textures[0]; lastUniforms.uData.value = raw.textures[1]; lastUniforms.uStep.value.set(1 / tw, 1 / th); lastUniforms.uSlope.value.set(canvas.relief * tw / box.w / 2, canvas.relief * th / box.h / 2);
        whole.material = material; renderer.setRenderTarget(out); renderer.autoClear = true; renderer.render(end, eye); renderer.setRenderTarget(before); renderer.autoClear = auto; return out;
      };
      const color = make(lastColor, w, h, true); await rest(); const relief = make(lastRelief, Math.round(w * k), Math.round(h * k), false); raw.dispose(); await rest();
      return { color: color.texture, relief: relief.texture, bytes: w * h * 4 * (1 + k * k) * 4 / 3, dispose() { color.dispose(); relief.dispose(); } };
      } catch (e) { stage.clear(); for (const x of made) x.dispose(); throw e; }
    },
    dispose() { noise.dispose(); brush.dispose(); lastColor.dispose(); lastRelief.dispose(); plane.dispose(); },
  };
}
