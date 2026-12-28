/** The open page: a big drawing with thick lines, made here on two canvases, and its colours below them. Colour shows where the field says so. */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, SRGBColorSpace, UnsignedByteType } from "three";
import { look, SHADE } from "../../kit.ts";
import { FIELD, ink } from "./field.ts";

/** Half of the ground that the drawing covers, in metres. */
const HALF = 26;
type Ctx = CanvasRenderingContext2D;
type Way = (c: Ctx) => void;

/** x to the right, y toward the player, in metres: the drawing stands upright for whoever comes from the south. */
function sketch(size: number): { art: Ctx; line: Ctx } {
  const make = () => { const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d", { willReadFrequently: true })!; g.setTransform(size / (HALF * 2), 0, 0, size / (HALF * 2), size / 2, size / 2); g.lineJoin = g.lineCap = "round"; return g; };
  const art = make(), line = make(); line.fillStyle = "#fff"; line.fillRect(-HALF, -HALF, HALF * 2, HALF * 2); line.strokeStyle = "#000";
  const draw = (way: Way, color: string | null, wide = 0.17) => { for (const g of [art, line]) { g.beginPath(); way(g); } if (color) { art.fillStyle = color; art.fill(); line.fillStyle = "#fff"; line.fill(); } if (wide) { line.lineWidth = wide; line.stroke(); } };
  const round = (x: number, y: number, r: number, color: string | null, wide = 0.15, ry = r, turn = 0) => draw((c) => c.ellipse(x, y, r, ry, turn, 0, 7), color, wide);
  const at = (x: number, y: number, turn: number, k: number, what: () => void) => { for (const g of [art, line]) { g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, k); } what(); for (const g of [art, line]) g.restore(); };
  const blob = (n: number, r: number, wave: number, deep: number): Way => (c) => { for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI * 2, q = r * (1 + deep * Math.sin(a * n + wave)); c[i ? "lineTo" : "moveTo"](Math.cos(a) * q * 1.25, Math.sin(a) * q); } };
  // The meadow, with tufts of grass.
  art.fillStyle = "#8fdc4d"; art.fillRect(-HALF, -HALF, HALF * 2, HALF * 2);
  for (const [x, y, r, c] of [[-14, -9, 8, "#74cf45"], [15, 10, 9, "#74cf45"], [-15, 15, 8, "#a5e65c"], [14, -14, 8, "#a5e65c"]] as const) { art.fillStyle = c; art.beginPath(); art.ellipse(x, y, r * 1.3, r, 0.3, 0, 7); art.fill(); }
  // A path of stones leads from the hero to the jail, and round a place in the middle.
  const path: Way = (c) => { c.moveTo(-2.6, 26); c.bezierCurveTo(-3.6, 20, 2.2, 17, -1.6, 11.4); c.lineTo(1.9, 11.0); c.bezierCurveTo(5.4, 17, 0.4, 20, 2.4, 26); };
  draw(path, "#ffd98a", 0.2); draw((c) => { c.moveTo(-2.4, -9.6); c.bezierCurveTo(-3.4, -12, -2.6, -14, -3, -18); c.lineTo(3, -18); c.bezierCurveTo(2.6, -14, 3.4, -12, 2.4, -9.6); }, "#ffd98a", 0.2);
  draw((c) => c.arc(0, 0.8, 11, 0, 7), "#ffd98a", 0.22); draw((c) => c.arc(0, 0.8, 9.9, 0, 7), "#fff1c4", 0.12);
  // In the middle: a large sun that smiles.
  for (let i = 0; i < 16; i++) at(0, 0.8, (i / 16) * Math.PI * 2, 1, () => draw((c) => { c.moveTo(-0.95, -5.1); c.quadraticCurveTo(-0.5, -6.4, 0, -i % 2 ? -8.9 : -7.6); c.quadraticCurveTo(0.5, -6.4, 0.95, -5.1); c.closePath(); }, i % 2 ? "#ff8f2e" : "#ffb01f", 0.17));
  round(0, 0.8, 5, "#ffd22e", 0.22); round(-1.7, -0.2, 0.42, "#2a1c1c", 0.1, 0.66); round(1.7, -0.2, 0.42, "#2a1c1c", 0.1, 0.66); round(-1.58, -0.42, 0.13, "#fff", 0); round(1.82, -0.42, 0.13, "#fff", 0);
  draw((c) => c.arc(0, 1.1, 2.5, 0.35, Math.PI - 0.35), null, 0.24); round(-3.1, 1.6, 0.66, "#ff9b7a", 0.12); round(3.1, 1.6, 0.66, "#ff9b7a", 0.12);
  // A pond with a whale.
  at(14.6, 13.6, 0, 1, () => {
    draw(blob(3, 5.1, 0.6, 0.06), "#3fb6ff", 0.22); draw(blob(3, 4.4, 0.6, 0.06), "#6fd0ff", 0.09);
    draw((c) => { c.moveTo(-3, 0.4); c.bezierCurveTo(-3, -2.6, 1.6, -2.8, 2.4, -0.2); c.bezierCurveTo(3, -0.2, 3.3, -0.9, 3.1, -1.7); c.bezierCurveTo(3.9, -1.5, 4.1, -1.2, 4.1, -0.9); c.bezierCurveTo(4.4, -1.3, 4.9, -1.4, 5.3, -1.2); c.bezierCurveTo(4.9, 0.7, 3.4, 1.9, 0.6, 1.9); c.bezierCurveTo(-1.6, 1.9, -3, 1.6, -3, 0.4); }, "#5a63f0", 0.2);
    draw((c) => { c.moveTo(-2.9, 0.7); c.bezierCurveTo(-1.4, 1.2, 0.4, 1.2, 2.4, 1.0); c.bezierCurveTo(1.4, 1.9, -2.6, 2.3, -2.9, 0.7); }, "#dfe7ff", 0.13); round(-1.7, -0.3, 0.2, "#1c1830", 0.06);
    for (const s of [-1, 1]) draw((c) => { c.moveTo(-0.9, -2.0); c.quadraticCurveTo(-0.9 + s * 0.2, -3.2, -0.9 + s * 1.0, -2.8); }, null, 0.16);
  });
  // A snail, a butterfly, a fish of the meadow, a cat face.
  at(-15, 14.4, -0.12, 1, () => {
    draw((c) => { c.moveTo(-3.4, 1.6); c.lineTo(3.1, 1.6); c.bezierCurveTo(4.1, 1.5, 4.1, -0.3, 3.6, -1.1); c.bezierCurveTo(2.9, -1.9, 2.1, -0.9, 2.2, 0.2); c.bezierCurveTo(1.8, 0.7, -1.4, 0.4, -3.4, 1.6); }, "#ffb37a", 0.19); round(-0.5, -0.9, 2.2, "#ff6fa8", 0.2);
    draw((c) => { for (let i = 0; i <= 50; i++) { const a = i * 0.29, r = 1.85 - i * 0.034; c[i ? "lineTo" : "moveTo"](-0.5 + Math.cos(a) * r, -0.9 + Math.sin(a) * r); } }, null, 0.16);
    for (const s of [-1, 1]) { draw((c) => { c.moveTo(3.1, -1.2); c.lineTo(3.2 + s * 0.45, -2.5); }, null, 0.13); round(3.2 + s * 0.45, -2.6, 0.22, "#ffb37a", 0.1); } round(3.15, -0.5, 0.15, "#1c1830", 0); draw((c) => c.arc(3.2, -0.1, 0.4, 0.2, 2), null, 0.1);
  });
  at(-15.2, -10.4, 0.35, 1.05, () => {
    for (const s of [-1, 1]) { draw((c) => { c.moveTo(0, -0.2); c.bezierCurveTo(s * 1.2, -4, s * 4.4, -3, s * 3.1, -0.4); c.bezierCurveTo(s * 2.4, 0.4, s * 0.8, 0.2, 0, -0.2); }, "#b15cff", 0.18); draw((c) => { c.moveTo(0, 0.1); c.bezierCurveTo(s * 1.6, 0.2, s * 3, 1.2, s * 1.9, 2.4); c.bezierCurveTo(s * 1, 3, s * 0.2, 1.4, 0, 0.1); }, "#ff6fb5", 0.18); round(s * 2.1, -1.7, 0.6, "#ffd22e", 0.12); round(s * 1.3, 1.4, 0.36, "#fff1c4", 0.1); draw((c) => { c.moveTo(0, -1.4); c.quadraticCurveTo(s * 0.3, -2.8, s * 0.9, -3); }, null, 0.11); }
    round(0, 0.1, 0.28, "#4a3aa8", 0.14, 1.6);
  });
  at(15.4, -9.8, -0.15, 1, () => {
    for (const s of [-1, 1]) draw((c) => { c.moveTo(s * 0.7, -2); c.lineTo(s * 2.2, -3.7); c.lineTo(s * 2.6, -1); c.closePath(); }, "#ff9d3c", 0.18);
    round(0, 0, 2.8, "#ffae4f", 0.2, 2.5); for (const s of [-1, 1]) { round(s * 1.05, -0.4, 0.34, "#2f7d3a", 0.12, 0.5); for (const q of [-0.25, 0.15]) draw((c) => { c.moveTo(s * 1.4, 0.8 + q); c.lineTo(s * 3.4, 0.6 + q * 2.6); }, null, 0.08); draw((c) => c.arc(s * 0.45, 0.85, 0.45, 0, Math.PI), null, 0.12); }
    draw((c) => { c.moveTo(-0.3, 0.45); c.lineTo(0.3, 0.45); c.lineTo(0, 0.85); c.closePath(); }, "#ff6f8f", 0.1); for (const x of [-0.7, 0, 0.7]) draw((c) => { c.moveTo(x, -2.4 + Math.abs(x) * 0.2); c.lineTo(x * 0.9, -1.6); }, null, 0.14);
  });
  // Flowers everywhere, each with its own number of petals.
  const petals = ["#ff5a7d", "#ffffff", "#ff9b2f", "#c06bff", "#4ba8ff", "#ff7fc4"];
  [[-8.6, 13.4, 1.3], [8.2, 17.6, 1.4], [-6.4, 19.4, 1.2], [21, 3, 1.5], [-21.4, 2, 1.5], [-10.6, -14.6, 1.3], [9.4, -14.4, 1.35], [-20.6, 7.6, 1], [20.4, -3.4, 1.1], [-12.6, 4.4, 1.05], [13, 4.6, 1.05], [-12.9, -3.4, 1], [12.9, -3.6, 1.05], [6.4, 13.4, 0.95], [-20.6, -4.6, 1.1], [9.2, 21.6, 1.2], [-11.4, 21.6, 1.3], [-6.2, -19.6, 1.2], [6.4, -20.6, 1.2]].forEach(([x, y, k], i) => at(x, y, i, k, () => {
    const n = 5 + (i % 3); for (let j = 0; j < n; j++) at(0, 0, (j / n) * Math.PI * 2, 1, () => draw((c) => c.ellipse(0, -0.82, 0.42, 0.62, 0, 0, 7), petals[i % 6], 0.13)); round(0, 0, 0.46, i % 6 === 1 || i % 2 ? "#ffd22e" : "#ff8f2e", 0.13);
  }));
  // Stones on the path, grass, little hearts.
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2 + 0.1; round(Math.cos(a) * 10.45, 0.8 + Math.sin(a) * 10.45, 0.34, i % 2 ? "#f4b75a" : "#e89b52", 0.09, 0.26, a); }
  for (let i = 0; i < 46; i++) { const a = i * 2.399, r = 13 + 11 * ((i * 0.618) % 1), x = Math.cos(a) * r, y = Math.sin(a) * r; if (Math.abs(x) < 4) continue; for (const s of [-0.35, 0, 0.35]) draw((c) => { c.moveTo(x + s, y); c.quadraticCurveTo(x + s, y - 0.5, x + s * 2.1, y - 0.75 - 0.2 * (s === 0 ? 1 : 0)); }, null, 0.1); }
  // The frame of the page.
  draw((c) => c.arc(0, 0, 23.1, 0, 7), null, 0.2); draw((c) => c.arc(0, 0, 23.7, 0, 7), null, 0.1);
  return { art, line };
}

export function createPage(size: number, sharp: number): { mesh: Mesh; bytes: number; dispose(): void } {
  const { art, line } = sketch(size), a = art.getImageData(0, 0, size, size).data, l = line.getImageData(0, 0, size, size).data, data = new Uint8Array(size * size * 4);
  for (let i = 0; i < data.length; i += 4) { data[i] = a[i]; data[i + 1] = a[i + 1]; data[i + 2] = a[i + 2]; data[i + 3] = 255 - l[i]; }
  for (const c of [art.canvas, line.canvas]) c.width = c.height = 1;
  const map = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType); map.colorSpace = SRGBColorSpace; map.generateMipmaps = true; map.minFilter = LinearMipmapLinearFilter; map.magFilter = LinearFilter; map.anisotropy = sharp; map.needsUpdate = true;
  const shape = new CircleGeometry(112, 64).rotateX(-Math.PI / 2), material = new ShaderMaterial({ uniforms: { ...look, ...ink, uArt: { value: map } }, vertexShader: "varying vec3 vW; void main() { vec4 q = modelMatrix * vec4(position, 1.); vW = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${FIELD}
    uniform sampler2D uArt; varying vec3 vW;
    void main() {
      vec2 uv = vW.xz / ${(HALF * 2).toFixed(1)} + .5; vec4 art = texture2D(uArt, uv); float far = smoothstep(23.9, 24.3, length(vW.xz)), d = distance(vW, cameraPosition), sharp = 1. - smoothstep(20., 60., d);
      art = mix(art, vec4(.27, .69, .075, 0.), far); vec2 k = colored(vec3(vW.x, 0., vW.z));
      // Paper: a little grain, and the fold in the middle of the open book.
      float grain = (inkNoise(vW.xz * 9.) - .5) * .035 * sharp, fold = exp(-abs(vW.x) * 1.5) * .16 + exp(-abs(vW.x) * .28) * .05;
      vec3 white = vec3(1., .985, .95) * (.985 + grain - fold), ink = art.rgb * strokes(vW.xz, .62) * (1.02 + grain * 1.5 - fold * .7);
      vec3 c = mix(white, ink, k.x); c = wet(c, k.y, vW);
      // Close to the edge of a colour the pen has pressed harder.
      c = mix(c, INK, art.a * (1. - .12 * inkNoise(vW.xz * 6.)));
      gl_FragColor = vec4(shadeFinish(c, vW), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const mesh = new Mesh(shape, material); mesh.name = "page"; mesh.frustumCulled = false;
  return { mesh, bytes: size * size * 4 * 4 / 3, dispose() { map.dispose(); shape.dispose(); material.dispose(); } };
}
