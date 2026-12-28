import{Ft as e,Nt as t,tt as n,vt as r,yt as i}from"./scene-0nP_afjM.js";import{Ji as a}from"./index-DgI0jZ7J.js";var o=e=>e.toFixed(3),s=Math.hypot(-.52,.66,.54),c=[-.52/s,.66/s,.54/s],l={w:.125,h:.0625,across:16,rows:32},u={top:a.top,half:a.half,long:a.top-a.low};function d(a){let o=256/l.across,s=256/l.rows,c=new Uint8Array(262144),u=77,d=Array.from({length:l.across*l.rows},()=>(u=u*16807%0x7fffffff)/0x7fffffff);for(let e=0;e<256;e++)for(let t=0;t<256;t++){let n=Math.floor(e/s),r=n%2?o/2:0,i=Math.floor((t+r)/o),a=((t+r)/o-i)*2-1,u=(e/s-n)*2-1,f=(e*256+t)*4,p=Math.min(1,Math.abs(a)**3.2+Math.abs(u)**2.4),m=Math.sqrt(1-p),h=Math.sin((u+a*.35)*9+d[n*l.across+i%l.across]*6)*.06;c[f]=255*Math.min(1,m*.94+.06+h),c[f+1]=128+110*a*Math.abs(a),c[f+2]=128+110*u,c[f+3]=255*d[n*l.across+i%l.across]}let f=new n(c,256,256,t);return f.wrapS=f.wrapT=e,f.magFilter=r,f.minFilter=i,f.generateMipmaps=!0,f.anisotropy=a,f.needsUpdate=!0,f}var f=`
const vec3 ROYAL = vec3(.030, .092, .500), IVORY = vec3(.900, .850, .710), GOLD = vec3(.860, .500, .070), NIGHT = vec3(.012, .030, .180);
uniform sampler2D uWeave;
const vec2 GRAIN = vec2(${o(l.w)}, ${o(l.h)});
vec4 weaveAt(vec2 m) { return texture2D(uWeave, m / vec2(${o(l.w*l.across)}, ${o(l.h*l.rows)})); }
/** The middle of the stitch at this place, so that a drawing goes in steps. From far away the place itself. */
vec2 stitchAt(vec2 m, float px) { float row = floor(m.y / GRAIN.y), off = mod(row, 2.) * .5; vec2 q = vec2((floor(m.x / GRAIN.x + off) + .5 - off) * GRAIN.x, (row + .5) * GRAIN.y); return mix(q, m, smoothstep(.35, .9, px / GRAIN.y)); }
/** 0 near to 1 far: there the single stitch is not to be seen. */
float weaveFar(vec2 m) { return smoothstep(.45, 1.5, length(fwidth(m)) / GRAIN.y); }
/** Color of a cloth with this dye. t is what weaveAt gave. */
vec3 clothAt(vec3 dye, vec4 t, float far) { return dye * mix((.42 + .66 * t.r) * (.82 + .36 * t.a), .94, far); }
/** Wavy blue and white stripes with a gold thread between them. x across, y up, in meters. */
vec3 stripesAt(vec2 m, float soft) {
  float s = (m.x + .055 * sin(m.y * 2.3 + .6)) / .5, f = abs(fract(s * .5 + .25) - .5) * 2.; vec3 c = mix(IVORY, ROYAL, smoothstep(.5 - soft, .5 + soft, f)); return mix(c, GOLD, 1. - smoothstep(.045, .045 + soft, abs(f - .5)));
}
/** How far the cloth of a banner swings out, by the place on it and by its number. */
float foldAt(float x, float y, float who) { float low = 1. - y / ${o(a.top)}; return (.055 + .075 * low) * sin(x * 2.7 + who * 1.9 + uTime * 1.15 + y * .55) + .05 * low * sin(uTime * .8 + who * 2.6); }
/** The front of a banner in the light. H: the place in the world, F: out of the front, S: along it, x and y: the place on the cloth. */
vec3 bannerAt(vec3 H, vec3 F, vec3 S, float x, float y, float who, vec3 v) {
  vec2 m = vec2(x, y); float px = length(fwidth(m)), far = weaveFar(m); vec4 t = weaveAt(m); vec2 q = stitchAt(m, px); float soft = .015 + min(.4, px * 1.6);
  vec3 dye = stripesAt(q, soft); float side = abs(q.x);
  // Its border: gold, and a line of blue.
  dye = mix(dye, GOLD, smoothstep(${o(a.half-.16)} - px, ${o(a.half-.16)} + px, side)); dye = mix(dye, NIGHT, smoothstep(${o(a.half-.05)} - px, ${o(a.half-.05)} + px, side));
  float up = ${o(a.top-.34)}; dye = mix(dye, GOLD, smoothstep(up - px, up + px, q.y)); dye = mix(dye, ROYAL, smoothstep(up + .10 - px, up + .10 + px, q.y) * step(.5, fract(q.x * 2.)));
  float e = .05, slope = (foldAt(x + e, y, who) - foldAt(x - e, y, who)) / (2. * e); vec3 n = normalize(F - S * slope + (S * (t.g - .5) + vec3(0., 1., 0.) * (t.b - .5)) * .9 * (1. - far));
  vec3 c = clothAt(dye, t, far) * shadeLight(H, n), h = normalize(uKey + v); float shine = pow(max(dot(n, h), 0.), 18.); return c + GOLD * uKeyColor * shine * .30 * step(dye.b, .2) * step(.4, dye.r);
}
/** Gold thread: smooth lines side by side that shine by turns. */
vec3 goldAt(vec3 dye, vec3 p, vec3 n, vec3 v, float line) { vec3 h = normalize(uKey + v); float s = .5 + .5 * sin(line * 6.283), k = pow(max(dot(n, h), 0.), 14.), edge = 1. - max(dot(n, v), 0.); return dye * shadeLight(p, n) * (.58 + .42 * s) + dye * uKeyColor * (k * .9 + .22 * edge * edge) * (.4 + .6 * s); }
`;export{o as a,d as i,c as n,f as r,u as t};