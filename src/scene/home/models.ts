/**
 * The clay things that every world shares: the jail, the lanterns and the gilded frame. One file with shapes and one relief picture,
 * made by art/world/home.py. The museum uses the same clay (art/world/museum.py). They stay loaded from the first level on, because the museum and every world use them.
 */
import { BufferAttribute, BufferGeometry, Color, FrontSide, Matrix3, Matrix4, Vector3, type ShaderMaterial, type Texture } from "three";
import type { Tier } from "../../contract.ts";
import { clay, loadClay, type ClayOptions } from "../cast/clay.ts";
import { loadPack, loadPicture, type Pack } from "../kit.ts";

/** The colours of the clay, in the order of art/world/home.py, then those of art/world/museum.py and artcomic.py. */
const PAINTS = ["#e08f62", "#8c4f48", "#36426e", "#c23c2a", "#ffeac2", "#8d5733", "#dd9d35", "#ffc04a", "#2d6a70", "#ffd070", "#d8b560", "#262c66", "#3f7d78", "#2a5160", "#b8743f", "#17131f"].map((c) => new Color(c));

/** The letters of the sign lie close to their board. Its shade must not make them gray, because they are read from everywhere. */
const CREAM = 4;

export type Home = {
  geometry(name: string): BufferGeometry;
  /** Matte clay with colours per point. The jail opens in front of the hero. */
  clay: ShaderMaterial;
  /** The same clay for lanterns, which can vanish one by one. */
  lantern: ShaderMaterial;
  gold: ShaderMaterial;
  bytes: number;
};
let loading: Promise<Home> | null = null;

/** Colours per point out of the flags: z is tone and corner shade, w the paint. Alpha of the paint: glow. */
function colour(g: BufferGeometry): void {
  const flags = g.getAttribute("aFlag"), n = flags.count, out = new Float32Array(n * 3), glow = new Float32Array(n);
  for (let i = 0; i < n; i++) { const paint = Math.round(flags.getW(i) * 15), p = PAINTS[paint], k = paint === CREAM ? Math.max(0.82, flags.getZ(i)) : flags.getZ(i); out[i * 3] = p.r * k; out[i * 3 + 1] = p.g * k; out[i * 3 + 2] = p.b * (k * 0.8 + 0.2 * Math.sqrt(k)); glow[i] = flags.getY(i); }
  g.setAttribute("color", new BufferAttribute(out, 3)); g.setAttribute("aGlow", new BufferAttribute(glow, 1)); g.deleteAttribute("aFlag");
}
const SEE = "shadeSee(vWorld);";

/** Shapes whose colours are numbers, without a relief picture. */
export async function loadShapes(name: string): Promise<Pack> { const pack = await loadPack(`models/world/${name}`); for (const m of pack.models.values()) colour(m.geometry); return pack; }

/** A file with clay shapes and its relief picture. */
export async function loadClayModels(name: string, tier: Tier): Promise<{ pack: Pack; relief: Texture; bytes: number }> {
  const [pack, relief] = await Promise.all([loadShapes(name), loadPicture(`models/world/${name}-relief${tier === "low" ? "-s" : ""}.webp`, tier, false), loadClay()]);
  const side = (relief.image as ImageBitmap).width; return { pack, relief, bytes: side * side * 4 * 4 / 3 };
}
export function loadHome(tier: Tier): Promise<Home> {
  return loading ??= loadClayModels("home", tier).then(({ pack, relief, bytes }) => ({ geometry: (name: string) => pack.geometry(name), bytes, clay: matte(relief, LOCK), lantern: matte(relief, VANISH), gold: gilded(relief, HIGH_FRAME) }))
    .catch((e) => { loading = null; throw e; });
}
const tinted = (m: ShaderMaterial) => { m.vertexColors = true; return m; };
/** Big prints of fingers and thumbs show that somebody pressed these blocks by hand. */
export const matte = (relief: Texture, more: Partial<ClayOptions> = {}) => tinted(clay({ side: FrontSide, vertexColors: true, relief, grain: "uv", grainScale: 9, grainDepth: 1.7, gloss: 0.42, rim: 0.25, vertexHead: "attribute float aGlow;", vertexMain: "glow = aGlow * 3.2;", fragmentColor: SEE, ...more }));
/** The jail. The padlock is a part of the door (the only copies of this clay). `uLock`: how far it hangs lower, in meters. `uAway`: 0 the jail stands there, 1 it is gone. */
const LOCK: Partial<ClayOptions> = { uniforms: { uLock: { value: 0 }, uAway: { value: 0 } }, fragmentHead: "uniform float uAway;", fragmentColor: `${SEE} if (uAway > shadeGrain(gl_FragCoord.xy) * .98 + .01) discard;`, vertexHead: "attribute float aGlow; uniform float uLock;", vertexMain: `glow = aGlow * 3.2;
  #ifdef USE_INSTANCING
  if (position.x > 1.3 && position.y > 1.6 && position.y < 2.7 && (position.z > .155 || color.r > color.b * 2.)) p.y -= uLock;
  #endif` };
/** Copies that can vanish one by one: `aHide` 0 to 1. */
const VANISH: Partial<ClayOptions> = { vertexHead: "attribute float aGlow, aHide; varying float vHide;", vertexMain: "glow = aGlow * 3.2; vHide = aHide;", fragmentHead: "varying float vHide;", fragmentColor: "if (vHide > shadeGrain(gl_FragCoord.xy) * .98 + .01) discard;" };
/** The frame around a world: dark and reddish at the foot, deep shade in the hollow, and the moon on the crown that hangs over it. */
const HIGH_FRAME = `rise = smoothstep(.2, 5.6, vWorld.y); float hollow = smoothstep(2., 3., vWorld.y) * (1. - smoothstep(4.2, 5.7, vWorld.y));
      leaf *= mix(vec3(.20, .15, .16), vec3(1.), rise) * (1. - .62 * hollow);
      edge = uRimColor * vec3(.9, .8, .6) * pow(1. - max(dot(nn, v), 0.), 2.) * smoothstep(5., 6.4, vWorld.y) * max(nn.y, 0.) * 1.1;`;
/** Leaf gold over clay: it mirrors the sky and the lanterns in its own colour, and the hollows stay reddish. */
export function gilded(relief: Texture, more = ""): ShaderMaterial {
  return tinted(clay({
    side: FrontSide, vertexColors: true, relief, grain: "uv", grainScale: 9, grainDepth: 0.6, gloss: 0.5, rim: 0.3, fragmentColor: SEE,
    fragmentEnd: `{ float open = shade * shade, high = nn.y * .75 + dot(nn, normalize(front + vec3(0., .6, 0.))) * .55; vec3 mirror = skyMirror(reflect(-v, nn), .6);
      vec3 leaf = mix(vec3(.13, .045, .02), vec3(.52, .20, .03), smoothstep(-.1, .62, high)) + vec3(1.3, .62, .12) * pow(smoothstep(.45, 1.05, high), 3.), edge = vec3(0.);
      float rise = 1.;
      ${more}
      col = leaf * (.12 + .88 * open) + base * mirror * .10 * open * rise + base * vWarm * .7 + edge; }`,
  }));
}

/** Many copies of light meshes as one, with the places written into the points. All must have the attributes of the first. */
export function merged(list: { geometry: BufferGeometry; at: Matrix4 }[]): BufferGeometry {
  const names = Object.keys(list[0].geometry.attributes).filter((k) => !k.startsWith("skin")), out = new BufferGeometry(), count = (f: (g: BufferGeometry) => number) => list.reduce((n, x) => n + f(x.geometry), 0);
  const points = count((g) => g.getAttribute("position").count), index = new Uint32Array(count((g) => g.index!.count)), v = new Vector3(), turn = new Matrix3();
  for (const name of names) {
    const wide = name === "normal" ? 3 : list[0].geometry.getAttribute(name).itemSize, data = new Float32Array(points * wide); let at = 0;
    for (const x of list) {
      const a = x.geometry.getAttribute(name); turn.getNormalMatrix(x.at);
      for (let i = 0; i < a.count; i++, at += wide) {
        if (name === "position" || name === "normal") { v.fromBufferAttribute(a, i); if (name === "position") v.applyMatrix4(x.at); else v.applyMatrix3(turn).normalize(); v.toArray(data, at); }
        else for (let c = 0; c < wide; c++) data[at + c] = a.getComponent(i, c);
      }
    }
    out.setAttribute(name, new BufferAttribute(data, wide));
  }
  let to = 0, base = 0; for (const { geometry: g } of list) { const from = g.index!; for (let i = 0; i < from.count; i++) index[to++] = from.getX(i) + base; base += g.getAttribute("position").count; }
  out.setIndex(new BufferAttribute(index, 1)); out.computeBoundingSphere(); return out;
}
/** Place, turn (a heading: the front of a model looks along +z, a thing with heading h looks there) and size. */
export function put(x: number, y: number, z: number, heading = Math.PI, size: number | [number, number, number] = 1): Matrix4 {
  const m = new Matrix4().makeRotationY(Math.PI - heading); m.scale(new Vector3(...(typeof size === "number" ? [size, size, size] as const : size))); return m.setPosition(x, y, z);
}
