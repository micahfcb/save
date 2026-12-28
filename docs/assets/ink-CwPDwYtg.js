import{B as e,Mt as t,Pt as n,R as r,U as i,W as a,Xt as o,Yt as s,Z as c,at as l,qt as u,tt as d,vt as f,xt as p,zt as m}from"./scene-0nP_afjM.js";var h=128,g=26,_=3.2,v=-99,y={uMap:{value:null},uFlood:{value:new o(0,0,1.15,v)},uWet:{value:new s(0,4,0)}},b=`
uniform sampler2D uMap; uniform vec4 uFlood; uniform vec3 uWet;
float inkHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float inkNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(inkHash(i), inkHash(i + vec2(1., 0.)), f.x), mix(inkHash(i + vec2(0., 1.)), inkHash(i + vec2(1., 1.)), f.x), f.y); }
/** The edge of a colour is drawn by hand: it wobbles, and a pen leaves short strokes. */
float inkEdge(vec2 p) { return (inkNoise(p * .55) - .5) * 1.5 + (inkNoise(p * 1.9) - .5) * .7 + (inkNoise(vec2(p.x + p.y, (p.x - p.y) * .18) * 5.) - .5) * .5; }
/** Metres behind the edge of the flood, below 0 before it. It climbs up what stands there. */
float floodAt(vec3 p) { return uFlood.w - length(vec2(length(p.xz - uFlood.xy), p.y * .7)); }
/** x: how much colour is here, 0 or 1 with a drawn edge. y: metres behind the flood. */
vec2 colored(vec3 p) {
  if (uWet.z > .5) return vec2(1., 99.);
  float w = inkEdge(p.xz + p.y * .6), f = floodAt(p) + w, m = -9.;
  vec2 q = p.xz / ${52 .toFixed(1)} + .5;
  if (q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1.) m = (texture2D(uMap, q).r - .5) * ${_.toFixed(1)} * 2. + w * .7 - p.y * .12;
  float e = max(f, m), soft = max(fwidth(e), .02);
  return vec2(smoothstep(-soft, soft, e), f);
}
const vec3 INK = vec3(.028, .022, .05);
vec3 paintOf(float n) { return n < .5 ? vec3(1., .045, .075) : n < 1.5 ? vec3(1., .58, .006) : n < 2.5 ? vec3(.012, .25, 1.) : vec3(.028, .52, .07); }
/** The wet edge of the flood: a band of each of his paints, one behind the other. */
vec3 wet(vec3 c, float f, vec3 p) {
  if (uWet.x <= 0. || f < 0. || f > uWet.y * uFlood.z + 1.) return c;
  float k = f / uFlood.z, n = floor(k), line = smoothstep(.44, .5, abs(fract(k) - .5));
  vec3 band = n >= uWet.y ? c : paintOf(n) * (1. + .35 * smoothstep(.2, .9, fract(k))) + vec3(.5) * smoothstep(.12, .0, abs(fract(k) - .72)) * .7;
  return mix(c, mix(band, vec3(1.), line * .6), uWet.x * (n >= uWet.y ? 0. : 1.));
}
/** Strokes of a thick felt pen, side by side, a little darker where two of them meet. */
float strokes(vec2 p, float turn) {
  float c = cos(turn), s = sin(turn); vec2 q = vec2(c * p.x + s * p.y, c * p.y - s * p.x); q.y += .10 * sin(q.x * .8) + .05 * sin(q.x * 2.3);
  float row = q.y * 2.6, k = abs(fract(row) - .5) * 2., far = 1. - smoothstep(.25, .9, fwidth(row));
  return 1. - (.13 * smoothstep(.72, 1., k) + .08 * inkHash(vec2(floor(row), 3.)) ) * far;
}
`;function x(){let e=new Uint8Array(16384),t=new d(e,h,h,n,u),r=[];t.magFilter=t.minFilter=f,t.needsUpdate=!0;let i=null,{uFlood:{value:a},uWet:{value:o}}=y;y.uMap.value=t,a.set(0,0,1.15,v),o.set(0,4,0);let s=(n,r,i)=>{let a=e=>(e+g)/52*h-.5,o=i+_,s=Math.max(0,Math.floor(a(n-o))),c=Math.min(127,Math.ceil(a(n+o))),l=Math.max(0,Math.floor(a(r-o))),u=Math.min(127,Math.ceil(a(r+o)));for(let t=l;t<=u;t++)for(let a=s;a<=c;a++){let o=(a+.5)/h*g*2-g,s=(t+.5)/h*g*2-g,c=Math.max(0,Math.min(255,(.5+(i-Math.hypot(o-n,s-r))/(_*2))*255)),l=t*h+a;c>e[l]&&(e[l]=c)}t.needsUpdate=!0};return{bytes:16384,stamp(e,t,n,i=.3){r.length<24?r.push({x:e,z:t,r:n,t:0,dur:i}):s(e,t,n)},flood(e,t,n,r,c){i&&a.w<60&&s(a.x,a.y,a.w),a.set(e,t,n>60?4:n>20?1.5:1.15,0),i={r:n,t:0,dur:r},o.set(1,c,0)},begin(n){e.fill(0),r.length=0,i=null,a.set(0,0,1.15,v),o.set(0,4,0),n>0&&s(0,0,n),t.needsUpdate=!0},frame(e){for(let t=r.length-1;t>=0;t--){let n=r[t];n.t+=e;let i=Math.min(1,n.t/n.dur);s(n.x,n.z,n.r*(1-(1-i)**3)),i>=1&&r.splice(t,1)}if(!i)return;i.t+=e;let t=Math.min(1,i.t/i.dur);a.w=i.r*(t<1?t*(.55+.45*t):1)-.5,o.x=Math.min(1,Math.max(0,(1-t)*4)),t>=1&&i.r<60&&(s(a.x,a.y,a.w),a.w=v,i=null,o.x=0)},dispose(){t.dispose(),y.uMap.value===t&&(y.uMap.value=null,a.w=v)}}}function S(e){let n=[],r=[],o=[],u=[],d=[],f=[],m=new p,h=new t,g=new s,_=new c,v=new Set;for(let t of e){let e=t.shape.clone(),i=t.size??1;n.length/3;let a=t.line??1,c=t.zone??0;v.add(t.shape),e.getAttribute(`normal`)||e.computeVertexNormals(),e.applyMatrix4(m.compose(new s(...t.at??[0,0,0]),h.setFromEuler(new l(...t.turn??[0,0,0])),typeof i==`number`?new s(i,i,i):new s(...i)));let p=e.getAttribute(`position`),y=e.getAttribute(`normal`),b=new Map,x=e=>`${Math.round(p.getX(e)*500)},${Math.round(p.getY(e)*500)},${Math.round(p.getZ(e)*500)}`;_.set(t.color??`#ffffff`);for(let e=0;e<p.count;e++){let t=x(e),n=b.get(t);g.fromBufferAttribute(y,e).normalize(),n?n.clone().normalize().dot(g)<.999&&n.add(g):b.set(t,g.clone())}let S=[];if(e.index)for(let t=0;t<e.index.count;t++)S.push(e.index.getX(t));else for(let e=0;e<p.count;e++)S.push(e);for(let e of a>0&&c!==7?[0,1]:[0]){let i=n.length/3;for(let i=0;i<p.count;i++)n.push(p.getX(i),p.getY(i),p.getZ(i)),g.fromBufferAttribute(y,i).normalize(),r.push(g.x,g.y,g.z),g.copy(b.get(x(i))).normalize(),o.push(g.x,g.y,g.z),u.push(_.r,_.g,_.b),d.push(t.bone??0,e?7:c,e?a:0);for(let t=0;t<S.length;t+=3)e?f.push(i+S[t],i+S[t+2],i+S[t+1]):f.push(i+S[t],i+S[t+1],i+S[t+2])}e.dispose()}for(let e of v)e.dispose();let y=new a,b=(e,t,n)=>y.setAttribute(e,new i(new Float32Array(t),n));return b(`position`,n,3),b(`normal`,r,3),b(`aOut`,o,3),b(`color`,u,3),b(`aInk`,d,3),y.setIndex(f),y}var C=`${r}
attribute vec3 aOut, aInk; varying vec3 vW, vN, vC, vL; varying float vZone; uniform float uLine;
#ifdef PARTS
uniform mat4 uPart[PARTS];
#endif
#ifdef SWING
uniform vec4 uSwing[SWING];
#endif
#ifdef BURST
uniform vec4 uBurst;
#endif
void main() {
  mat4 at = modelMatrix; vC = color; vZone = aInk.y;
  #ifdef PARTS
  at = at * uPart[int(aInk.x + .5)];
  #endif
  vec3 local = position, grown = aOut, straight = normal;
  #ifdef BURST
  // uBurst: x and z where it began, y seconds, w how strong. Every shape flies in its own arc, turns, lies on the page for a moment and is gone.
  float i = aInk.x, h1 = fract(sin(i * 12.99) * 437.58), h2 = fract(sin(i * 78.23) * 937.1), h3 = fract(sin(i * 39.4) * 211.7), t = uBurst.y, a = i * 2.399, sp = (2.5 + 6.5 * h1) * uBurst.w, up = (6. + 6. * h2) * mix(.75, 1., uBurst.w), land = (up + sqrt(up * up + 56.)) / 28., tt = min(t, land), spin = (h3 - .5) * 9. * tt + i;
  float big = t < 0. ? 0. : (.55 + .5 * h2) * mix(.6, 1., uBurst.w) * smoothstep(0., .12, t) * (1. - smoothstep(land + .5 + h3 * .5, land + .9 + h3 * .5, t)), cs = cos(spin), sn = sin(spin), tip = t < land ? spin * .7 : 1.5, ct = cos(tip), st = sin(tip);
  mat3 rot = mat3(cs, 0., -sn, 0., 1., 0., sn, 0., cs) * mat3(1., 0., 0., 0., ct, st, 0., -st, ct);
  local = rot * local * big + vec3(uBurst.x + cos(a) * sp * tt, max(.12, 2. + up * tt - 14. * tt * tt), uBurst.z + sin(a) * sp * tt); grown = rot * grown * step(1e-3, big); straight = rot * straight;
  #endif
  vec4 q = at * vec4(local, 1.); vL = position;
  #ifdef SWING
  // Whoever was hit gets flat and wide, and swings back.
  for (int i = 0; i < SWING; i++) { vec4 s = uSwing[i]; vec2 d = q.xz - s.xy; float k = s.z * (1. - smoothstep(1.6, 2., length(d))); q.y *= 1. - .3 * k; q.xz += d * .2 * k; }
  #endif
  if (aInk.z > 0.) {
    // The outline: as thick on a hill far away as on a flower nearby, and a hand has drawn it.
    vec3 o = mat3(at) * grown; float d = distance(q.xyz, cameraPosition), wob = 1. + .28 * sin(position.x * 3.1 + position.y * 4.3 + position.z * 2.7);
    q.xyz += o / max(length(o), 1e-5) * (.020 + .0030 * d) * aInk.z * uLine * wob * step(1e-3, length(o));
  }
  vW = q.xyz; vN = mat3(at) * straight; gl_Position = projectionMatrix * viewMatrix * q;
}`,w=`
#define SHADE_FRAGMENT
${r}
${b}

/** White paper in soft light. In the shade somebody has drawn thin lines. */
vec3 paper(vec3 n, vec3 p, float open) {
  float light = clamp(dot(n, uKey) * .62 + .5, 0., 1.), h = fract((p.x * .8 + p.y * 1.25 - p.z * .8) * 3.2), w = fwidth((p.x * .8 + p.y * 1.25 - p.z * .8) * 3.2), hatch = (1. - smoothstep(.13, .13 + w, abs(h - .5))) * (1. - smoothstep(.22, .42, light)) * (1. - smoothstep(.2, .6, w));
  return mix(vec3(.80, .815, .86), vec3(1., .985, .955), smoothstep(.1, .75, light)) * open - vec3(.34, .32, .24) * hatch;
}
/** The same thing in colour: round, warm and alive, so that the difference to the paper is as large as it can be. */
vec3 inked(vec3 c, vec3 n, vec3 view, vec3 p) {
  float light = clamp(dot(n, uKey) * .62 + .5, 0., 1.), rim = pow(1. - max(dot(n, view), 0.), 3.), up = n.y * .5 + .5;
  vec3 deep = c * c * .75 + c * .12, col = mix(deep, c, smoothstep(.12, .62, light)) * mix(vec3(.86, .88, 1.06), vec3(1.10, 1.04, .94), light);
  col *= mix(1., strokes(vec2(p.x + p.z * .7, p.y * 1.3 + p.z * .5), .5), .8);
  col += vec3(1., .97, .9) * (smoothstep(.955, .985, dot(n, normalize(uKey + view))) * .34) + c * rim * .5 * up;
  return col;
}

varying vec3 vW, vN, vC, vL; varying float vZone;
#ifdef FILL
uniform vec4 uFill; uniform vec4 uFrom[4];
#endif
void main() {
  #ifdef FIGURE
  shadeNear(vW);
  #else
  shadeSee(vW);
  #endif
  vec3 view = normalize(cameraPosition - vW), n = normalize(vN), c; vec2 k = vec2(0., -1.);
  if (vZone > 6.5) c = INK;
  else {
    float on = 1., edge = 0.;
    if (vZone < .5) { k = colored(vW); on = k.x; }
    else if (vZone > 5.5) on = 0.;
    #ifdef FILL
    else if (vZone < 4.5) {
      // Colour rises in this part of him, with waves on it.
      int z = int(vZone - .5); float f = z == 0 ? uFill.x : z == 1 ? uFill.y : z == 2 ? uFill.z : uFill.w; vec4 r = uFrom[z];
      float up = (vL.y - r.x) / (r.y - r.x), top = f * 1.16 - .08 + .035 * sin(vL.x * 7. + uTime * 13.) + .025 * sin(vL.z * 9. - uTime * 11.);
      on = 1. - smoothstep(-.012, .012, up - top); edge = f > 0. && f < 1. ? 1. - smoothstep(0., .09, abs(up - top)) : 0.;
    }
    #endif
    c = mix(paper(n, vW, 1.), inked(vC, n, view, vL + (vZone < .5 ? vW - vL : vec3(0.))), on);
    c = mix(c, vC * 1.6 + .35, edge);
    if (vZone < .5) c = wet(c, k.y, vW);
  }
  gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function T({parts:t=0,figure:n=!1,fill:r,line:i=1,swing:a,burst:s=!1}={}){let c={},l={...e,...y,uLine:{value:i}};return t&&(c.PARTS=`${t}`,l.uPart={value:Array.from({length:t},()=>new p)}),n&&(c.FIGURE=`1`),r&&(c.FILL=`1`,l.uFill={value:new o},l.uFrom={value:r.map(([e,t])=>new o(e,t,0,0))}),a&&(c.SWING=`${a.length}`,l.uSwing={value:a}),s&&(c.BURST=`1`,l.uBurst={value:new o(0,0,-1,1)}),new m({vertexShader:C,fragmentShader:w,vertexColors:!0,defines:c,uniforms:l})}export{y as a,x as i,T as n,b as r,S as t};