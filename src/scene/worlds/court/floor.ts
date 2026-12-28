/** The court: asphalt under large painted shapes, with worn chalk lines, cracks, and the long shadows of the evening. Worked out for every pixel, so it is sharp everywhere. */
import { CanvasTexture, CircleGeometry, LinearFilter, Mesh, ShaderMaterial, Vector4 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { DUSK, KEY } from "./light.ts";
import { STREET } from "./stuff.ts";

/** Half the plan in meters. */
const HALF = 32;
/** Shade below everything that stands, and its long shadow away from the sun. */
function paintShade(spec: WorldSpec, side: number): CanvasTexture {
  const c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = c.height = side; g.fillStyle = "#fff"; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF);
  const long = Math.hypot(KEY[0], KEY[2]), dx = -KEY[0] / long, dz = -KEY[2] / long, reach = long / KEY[1]; g.lineCap = "round";
  const cast = (x: number, z: number, r: number, h: number, deep: number) => { for (let i = 0; i < 4; i++) { g.filter = `blur(${(side / 640) * (1 + i * 1.6)}px)`; g.strokeStyle = `rgba(0,0,0,${deep * 0.42})`; g.lineWidth = r * (2 - i * 0.12); g.beginPath(); g.moveTo(x, z); g.lineTo(x + dx * h * reach * (1 - i * 0.2), z + dz * h * reach * (1 - i * 0.2)); g.stroke(); } };
  for (const s of spec.solids) { if (s.shape.kind === "round") cast(s.pos[0], s.pos[2], s.shape.r, s.h, 1); else if (s.shape.kind === "box") for (const k of [-0.32, 0, 0.32]) cast(s.pos[0] + Math.cos(s.turn) * k * s.shape.w, s.pos[2] + Math.sin(s.turn) * k * s.shape.w, s.shape.d * 0.5, s.h, 0.8); }
  const j = spec.jail; for (const k of [-0.36, -0.12, 0.12, 0.36]) cast(j.pos[0] + k * j.w, j.pos[2] + j.d * 0.2, 1.3, 2.4, 0.62); g.filter = `blur(${side / 90}px)`; g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(j.pos[0] - j.w / 2 - 0.3, j.pos[2] - j.d / 2 - 0.3, j.w + 0.6, j.d + 1.4);
  const t = new CanvasTexture(c); t.flipY = false; t.generateMipmaps = false; t.minFilter = LinearFilter; return t;
}
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${DUSK}
${STREET}
uniform sampler2D uUnder; uniform vec4 uDot[3]; varying vec3 vW;
float edge(float d, float px) { return 1. - smoothstep(-px, px, d); }
float line(float d, float w, float px) { return 1. - smoothstep(w - px, w + px, abs(d)); }
/** Distance to a star with five points and the radius r. */
float star5(vec2 p, float r) { const vec2 a = vec2(.809016994, -.587785252), b = vec2(-.809016994, -.587785252); p.x = abs(p.x); p -= 2. * max(dot(a, p), 0.) * a; p -= 2. * max(dot(b, p), 0.) * b; p.x = abs(p.x); p.y -= r; vec2 q = .5 * vec2(-a.y, a.x) - vec2(0., 1.); float h = clamp(dot(p, q) / dot(q, q), 0., r); return length(p - q * h) * sign(p.y * q.x - p.x * q.y); }
float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
void main() {
  vec2 p = vW.xz; float r = length(p), away = distance(vW, cameraPosition); vec3 v = (cameraPosition - vW) / away; float px = length(fwidth(p)) * .7 + 1e-4, near = 1. - smoothstep(16., 46., away);
  float grit = roll(floor(p * 26.)), stain = cloud(p * .42 + 4.), wear = cloud(p * 1.7) * .6 + cloud(p * 6.3) * .4;
  // Crossing strokes with ragged edges. Keep the middle quiet and reserve red for danger.
  vec2 w = p * mat2(.89,.456,-.456,.89);
  float haze = wear*.22+.42*stain, ink = roll(floor(w * vec2(.56,1.16)));
  vec3 paint = mix(vec3(.028,.031,.076),vec3(.09,.078,.16),haze);
  float track = abs(w.x) - 12. - 2.*sin(w.y*.35) - 6.*ink * smoothstep(11.,17.,r);
  vec3 spray = w.x<0. ? vec3(.013,.31,.37) : vec3(.215,.048,.42);
  paint = mix(paint, spray, smoothstep(-.18, .12,track + .75 * (grit-.5)));
  float dry = fract(w.y*.76 + .18*sin(w.x*.5)), swipe = abs(w.x) - 7. - dry * 10.;
  paint = mix(paint,spray * 1.36, smoothstep(-.12,.12,swipe) * smoothstep(7.,13.,r) * step(dry,.32));
  vec2 d = (w+.012*sin(6.*w.yx)) *1.32;
  float mist = roll(floor(d)), spots = length(fract(d)-.5);
  paint = mix(paint, spray*1.54, step(.38,mist)*line(spots,.35*mist*mist,px)*smoothstep(9.,13.,r));
  float belt = abs(w.y)-15.1+abs(w.x)*.26;
  paint = mix(paint,vec3(.034,.017,.082),edge(-belt,px));
  paint = mix(paint,vec3(.78,.78,.19),line(belt-.6,.24,px)*step(.33,fract(w.x*.64+.41*w.y)));
  paint = mix(paint,vec3(.03,.53,.55),line(r-20.9,.17,px));
  // Centre stamp: a tilted streetball ringed with two offset passes of a broad marker.
  vec2 ball = w / 3.85; float seam = min(abs(ball.x),abs(ball.y));
  seam = min(seam,abs(length(vec2(abs(ball.x)-1.27,ball.y))-.88));
  paint = mix(paint,vec3(.018,.093,.21),edge(r-4.38,px));
  paint = mix(paint,vec3(.021,.21,.29),line(seam,.037,px/3.85)*edge(r-4.03,px));
  paint = mix(paint,vec3(.52,.87,.8),line(r-4.42,.105,px));
  paint = mix(paint,vec3(.04,.48,.53),line(length(p+vec2(.27,-.18))-4.62,.085,px)*step(.3,sin(atan(w.x,w.y)*3.)));
  float st = star5(vec2(p.x,-p.y),2.85);
  paint = mix(paint,vec3(.014,.009,.054),edge(st-.21,px));
  paint = mix(paint,vec3(.48,.74,.52),edge(st-.078,px));
  paint = mix(paint,vec3(.097,.24,.295),edge(st+.12,px));
  // Chalk lines of a court: the key before the jail, its arc, a middle line and the edge.
  vec2 q = p - vec2(0., -8.6); float key = box(q, vec2(3.7, 4.6)), chalk = line(key, .10, px); chalk = max(chalk, line(length(p - vec2(0., -4.)) - 3.7, .10, px) * step(-4., p.y)); chalk = max(chalk, line(length(p - vec2(0., -13.)) - 12.6, .10, px) * step(-14., p.y)); chalk = max(chalk, line(p.y - 0.55, .10, px) * step(4.6, r) * step(r, 21.)); chalk = max(chalk, line(r - 21.4, .16, px)); chalk *= smoothstep(.24, .46, wear + .12);
  // Somebody has played hopscotch and drawn a sun with chalk.
  vec2 h = (p - vec2(-6.2, 12.6)) * mat2(.92, .39, -.39, .92); float hop = 9.; for (int i = 0; i < 5; i++) { float f = float(i); vec2 b = h - vec2(mod(f, 2.) < .5 ? 0. : 0., f * 1.3 - 2.6); hop = min(hop, mod(f, 2.) < .5 ? abs(box(b, vec2(.62))) : min(abs(box(b - vec2(.64, 0.), vec2(.6))), abs(box(b + vec2(.64, 0.), vec2(.6))))); } float doodle = line(hop, .05, px);
  vec2 su = p - vec2(9.4, 12.4); float sr = length(su), sa = atan(su.y, su.x); doodle = max(doodle, line(sr - 1.0, .055, px)); doodle = max(doodle, line(sin(sa * 5.) * sr * .2, .05, px) * step(1.3, sr) * step(sr, 1.9)); doodle = max(doodle, max(line(length(vec2(abs(su.x) - .34, su.y + .22)) - .05, .05, px), line(length(su - vec2(0., .05)) - .5, .05, px) * step(.25, su.y))); doodle *= smoothstep(.30, .55, wear + .1);
  // Around the arena plain asphalt, with a stripe for cars.
  vec3 tar = vec3(.035,.027,.08) * (.80 + .5 * grit * near) + .03 * stain; float bare = max(smoothstep(.685,.77,wear)*.54, smoothstep(21.6 - px, 21.6 + px, r)); vec3 col = mix(paint * (.90 + .16 * stain) * (.94 + .12 * grit * near), tar, bare); col = mix(col, vec3(.61,.64,.67), max(chalk*.64,doodle*.73));
  // Cracks, and grass in them.
  vec2 cq = p * .16 + .35 * vec2(cloud(p * .5), cloud(p.yx * .5 + 9.)); float cr = abs(cloud(cq * 1.9) - .5) / (length(vec2(dFdx(cloud(cq * 1.9)), dFdy(cloud(cq * 1.9)))) + 1e-5) * px, crack = (1. - smoothstep(.02, .045 + px, cr)) * near * smoothstep(.45, .6, cloud(p * .21 + 2.)); col *= 1. - .6 * crack; col = mix(col, vec3(.10, .20, .07), crack * smoothstep(.55, .7, cloud(p * .9)) * .8);
  // The dots of the three balls. They call as long as one lies there: uDot x, z, how much, 1 golden.
  for (int i = 0; i < 3; i++) { vec4 d = uDot[i]; float l = distance(p, d.xy); vec3 tone = mix(vec3(.20, .62, 1.), vec3(1., .70, .12), d.w); col = mix(col, vec3(.89, .92, 1.), edge(l - 1.3, px)); col = mix(col, mix(vec3(.06, .22, .52), vec3(.50, .27, .02), d.w), edge(l - 1.06, px)); float beat = fract(uTime * .75 + float(i) * .3); col += tone * d.z * (line(l - 1.15 - beat * 1.1, .10 * (1. - beat) + .02, px + .03) * (1. - beat) * 1.6 + .35 * exp(-l * l * .5)); }
  // Light: shade of things, and the shadows of the houses that leave bright lanes.
  float lit = texture2D(uUnder, p / ${(HALF * 2).toFixed(1)} + .5).r; vec2 to = normalize(-uKey.xz); float across = dot(p, vec2(-to.y, to.x)), along = dot(p, to); float lane = .5 + .5 * sin(across * .30 + .9) * .7 + .22 * sin(across * .77 + 2.); lane = smoothstep(.22, .46, lane + .16 * (cloud(p * .3) - .5)); lane = mix(1., lane, smoothstep(9., 15., r) * .85); 
  // The net of the wire fence lies on the ground near it.
  vec2 fq = vec2(across + along * .7, across - along * .7) / 1.15; vec2 ff = abs(fract(fq) - .5); float net = max(smoothstep(.40, .47, ff.x), smoothstep(.40, .47, ff.y)) * smoothstep(-9., -17., along) * (1. - smoothstep(.1, .5, px * 2.)); lane *= 1. - .55 * net;
  float sun = lit * lane; vec3 bump = normalize(vec3((roll(floor(p * 19.)) - .5) * .22 * near, 1., (roll(floor(p * 19. + 40.)) - .5) * .22 * near));
  vec3 light = uFillUp * (.52 + .48 * lit) + uFront * .5 + spotLight(vW, bump) + uKeyColor * (.06 + 1.02 * max(dot(bump, uKey), 0.) * sun); vec3 c = col * light;
  float fr = 1. - max(v.y, 0.); fr *= fr; fr *= fr; c += duskAt(reflect(-v, bump), 1.) * (.02 + .30 * fr) * mix(.35, 1., sun);
  gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createFloor(spec: WorldSpec, side: number, uDot: { value: Vector4[] }): { mesh: Mesh; dispose(): void } {
  const under = paintShade(spec, side), g = new CircleGeometry(76, 48).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "court", uniforms: { ...look, uDot, uUnder: { value: under } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m); mesh.name = "floor"; mesh.frustumCulled = false; mesh.renderOrder = -10;
  return { mesh, dispose() { g.dispose(); m.dispose(); under.dispose(); } };
}
