import{B as e,Ft as t,I as n,L as r,Pt as i,R as a,St as o,U as s,W as c,Wt as l,Xt as u,Yt as d,Z as f,dt as p,i as m,n as h,r as g,tt as _,vt as v,yt as y,zt as b}from"./scene-0nP_afjM.js";import{n as x}from"./home-DvjrDgl7.js";import{n as S,t as C}from"./moving-CBjk_UXh.js";var w=.2,T=[.94,.98,1.1],E=[1.04,1,.95];function D(e){let t=e[0]*.25+e[1]*.5+e[2]*.25,n=Math.max(0,Math.min(1,t/.5)),r=n*n*(3-2*n),i=e.map((e,t)=>e*(T[t]+(E[t]-T[t])*r)),a=Math.max(...i),o=e=>e*(2.51*e+.03)/(e*(2.43*e+.59)+.14);return i.map(e=>Math.min(1,o(e)*.6+e*(o(a)/Math.max(a,1e-4))*.4))}function O(e){let t=new f(e).toArray(),n=[...t];for(let e=0;e<60;e++){let e=D(n);for(let r=0;r<3;r++)n[r]=Math.max(5e-4,Math.min(8,n[r]*(.4+.6*Math.max(t[r],4e-4)/Math.max(e[r],1e-5))))}return new d(...n)}var k=`
/** Printed dots on a surface. p: place on it in metres. tone: 0 none, 1 full. The dots keep their place and their size on the
    surface. Where they get too small to be drawn cleanly they turn into their mean, so nothing flickers. */
float dots(vec2 p, float period, float tone) {
  vec2 q = mat2(.7986, .6018, -.6018, .7986) * p / period; float size = max(length(dFdx(q)), length(dFdy(q)));
  float edge = .5 - .25 * (cos(6.2832 * q.x) + cos(6.2832 * q.y)), wide = clamp(size * 1.1, .01, .5);
  return mix(smoothstep(-wide, wide, tone - edge), tone, smoothstep(.28, .6, size)) * smoothstep(.0, .06, tone);
}
/** Turns a distance in metres into a clean edge. */
float edgeOf(float d) { float w = max(fwidth(d) * .75, .002); return smoothstep(-w, w, d); }
`;async function A(e){let n=e===`low`?`-s`:``,[a,o]=await Promise.all([r(`models/world/comic-page${n}.webp`,e,!1),r(`models/world/comic-things${n}.webp`,e,!1)]),s=e=>{let t=e.image;return t.width*t.height*4*4/3};return{page:a,things:o,paper:function(){let e=new Float32Array(65536),n=new Uint8Array(65536),r=7,a=()=>(r=r*16807%0x7fffffff)/0x7fffffff;for(let t=0;t<1500;t++){let t=a()*256,n=a()*256,r=a()*6.28,i=(a()-.5)*.12,o=(a()-.45)*.5;for(let s=0;s<14+a()*26;s++)e[(Math.floor(n)&255)*256+(Math.floor(t)&255)]+=o,t+=Math.cos(r),n+=Math.sin(r),r+=i}for(let t=0;t<65536;t++)n[t]=Math.max(0,Math.min(255,128+e[t]*90+(a()-.5)*26));let o=new _(n,256,256,i);return o.wrapS=o.wrapT=t,o.magFilter=v,o.minFilter=y,o.generateMipmaps=!0,o.colorSpace=``,o.unpackAlignment=1,o.needsUpdate=!0,o}(),bytes:s(a)+s(o)+262144/3}}var j=`varying vec3 vW; void main() { vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,M=`
#define SHADE_FRAGMENT
${a}
${k}
uniform sampler2D uPage, uPaper;
#ifdef NEON
uniform vec3 uNeon[9];
#endif
uniform vec3 uMain[9], uSecond[9], uDeep[9], uInk, uWhite, uYellow, uArrow; uniform vec4 uDoor[4], uLeaf[4]; varying vec3 vW;
void main() {
  vec2 p = vW.xz, shift = vec2(.10, .07); vec4 t = texture2D(uPage, p / 50. + .5);
  #ifdef FINE
  float second = texture2D(uPage, (p - shift) / 50. + .5).g, hair = texture2D(uPaper, p * .42).r - .5;
  #else
  float second = t.g, hair = 0.;
  #endif
  // The panel under this place. The plate of its main ink sits a little beside the black line, as on cheap paper.
  int row = p.y < -4. ? 0 : p.y < 5. ? 1 : 2; float split = row == 0 ? 9.8 : row == 1 ? 11. : 5.4; int column = p.x < -split ? 0 : p.x < split ? 1 : 2, i = row * 3 + column;
  vec2 q = p - shift, up = row == 0 ? vec2(-23.6, -5.2) : row == 1 ? vec2(-2.8, 3.8) : vec2(6.2, 23.6), wide = column == 0 ? vec2(-23.6, -split - 1.2) : column == 1 ? vec2(1.2 - split, split - 1.2) : vec2(split + 1.2, 23.6);
  float in_ = edgeOf(min(min(q.x - wide.x, wide.y - q.x), min(q.y - up.x, up.y - q.y)));
  float far = length(p * vec2(1., .96)), out_ = max(abs(p.x), abs(p.y)) + .18 * sin(p.x * .21 + 1.) * sin(p.y * .17);
  // The lamp lights the town. Toward the edge of the page the dots get heavy.
  float night = smoothstep(21., 33., far) * .85;
  vec3 paper = uWhite * (1. + hair * .16);
  vec3 col = mix(paper, uMain[i], in_ * (.97 + hair * .10));
  float tone = t.b * in_; col = mix(col, uDeep[i], dots(p, .30, tone));
  col = mix(col, uSecond[i] * (1. - .20 * dots(p + .1, .30, tone * .8)), edgeOf((second - .5) * .24) * in_);
  col = mix(col, uDeep[i], edgeOf((t.a - .5) * .24) * in_);
  // The page ends, and other pages lie below it.
  float under = max(0., out_ - 26.6) / .62, step_ = fract(under), sheet = step(26.6, out_);
  tone = max(night, sheet * (1. - smoothstep(.0, .75, step_)) * .75); col = mix(col, uDeep[0] * .55, dots(p, .36, tone));
  float black = max(edgeOf((t.r - .5) * .24), sheet * (1. - edgeOf((step_ - .10) * .62)) * (1. - step(6., under)));

  #ifdef OLD
  // Old paper: brown toward the edge, cloudy, and the round stain of a cup.
  float cloud = texture2D(uPaper, p * .013).r + texture2D(uPaper, p * .031 + .3).r - 1., brown = clamp(smoothstep(13., 27., out_ + cloud * 9.) * .75 + max(0., cloud) * .5, 0., 1.), cup = abs(distance(p, vec2(10.6, 10.4)) - 3.3 - cloud * .5);
  col *= mix(vec3(1.), vec3(.72, .47, .24), brown); col *= mix(vec3(1.), vec3(.66, .47, .28), (1. - smoothstep(.10, .34 + cloud * .3, cup)) * .75);
  #endif
  float glow = 0.;
  for (int d = 0; d < 4; d++) {
    vec2 to = p - uDoor[d].xy; float width = uDoor[d].z, side = uDoor[d].w, r = length(to); if (r > width + 6.) continue;
    // Where the leaf stands when it shuts the lane: stripes when it does, arrows through the gap when it does not.
    float along = -to.x * side, across = to.y, shut = clamp(uLeaf[d].z, 0., 1.), strip = edgeOf(min(min(along - .25, width - along), .95 - abs(across)));
    float bar = edgeOf((abs(fract((along + across) * .62) - .5) - .25) * 1.5); vec3 warn = mix(uYellow, uInk, bar);
    float arrow = abs(fract((across + abs(fract(along / (width / 3.)) - .5) * 1.1) * 1.15 + .2) - .5), go = edgeOf(arrow - .30) * strip * edgeOf(.36 - abs(fract(along / (width / 3.)) - .5));
    col = mix(col, uArrow, min(1., go * 1.3) * (1. - shut)); col = mix(col, warn, strip * shut);
    // The way of its tip: a dashed quarter circle. It runs when a kick would flip it now.
    float turn = atan(-across, along), quarter = edgeOf(min(along - .3, -across - .1)), ready = uLeaf[d].w, run = turn * width * 1.1 - uTime * ready * (shut > .5 ? -5. : 5.);
    float dash = edgeOf(.055 + .11 * ready - abs(r - width)) * edgeOf(.30 - abs(fract(run) - .5)) * quarter; black = max(black * (1. - dash * ready), dash * (1. - ready)); glow = max(glow, dash * ready);
    glow = max(glow, ready * quarter * edgeOf(width - r) * (.12 + .88 * dots(p, .42, .30 + .14 * sin(uTime * 9.))));
    // The shade of the leaf: a slanted field between its foot and the shade of its upper edge.
    vec2 a = uLeaf[d].xy, w = -uKey.xz / uKey.y * 2.75; float area = a.x * w.y - a.y * w.x, s = (to.x * w.y - to.y * w.x) / area, l = (a.x * to.y - a.y * to.x) / area;
    float thin = abs(area) / length(w), field = min(min(s + .2, width - s) * abs(area) / length(w), min(l + .06, 1. - l) * abs(area));
    float shade_ = edgeOf(field) * step(.05, abs(area)); black = max(black, shade_ * (1. - dots(p, .30, .75 * smoothstep(.62, 1., l))));
  }
  col = mix(col, uInk * (1. + hair * .5), black);
  #ifdef NEON
  // A tube of light runs outside along every edge of the black ink. The drawing holds distances there. Inside they are not true: a shade is made of many small pieces.
  float tube = abs((t.r - .5) * .24 + .035); col += uNeon[i] * ((1. - edgeOf(tube - .03)) * .9 + pow(max(0., 1. - tube / .085), 2.) * .22) * (1. - black) * (1. - night) * step(out_, 26.);
  #endif
  col = mix(col, uYellow, glow);
  // The lamp in the jail spills over its threshold.
  col += col * spotLight(vW, vec3(0., 1., 0.)) * .35;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function N(t,{panels:n,paper:r,black:i,inks:a,neon:l,arrow:f,old:p},m,h){let g=new c;g.setAttribute(`position`,new s(new Float32Array([-46,0,-46,-46,0,46,46,0,46,46,0,-46]),3)),g.setIndex([0,1,2,0,2,3]);let _=m.map(({spec:e})=>new u(e.pos[0],e.pos[2],e.solid.w,Math.sign(e.pos[0]))),v=m.map(()=>new u),y={...e,uPage:{value:t.page},uPaper:{value:t.paper},uMain:{value:n.map(e=>O(e[0]))},uSecond:{value:n.map(e=>O(e[1]))},uDeep:{value:n.map(e=>O(e[2]))},uInk:{value:O(i)},uWhite:{value:O(r)},uYellow:{value:O(a[3])},uArrow:{value:O(f??a[5])},...l&&{uNeon:{value:l.map(O)}},uDoor:{value:_},uLeaf:{value:v}},x=new b({vertexShader:j,fragmentShader:M,uniforms:y,defines:{...h!==`low`&&{FINE:1},...l&&{NEON:1},...p&&{OLD:1}}}),S=new o(g,x),C=new d;return S.name=`ground`,S.frustumCulled=!1,{mesh:S,frame(){m.forEach((e,t)=>{C.setFromMatrixColumn(e.at,0),v[t].set(C.x,C.z,e.k,e.ready)})},dispose(){g.dispose(),x.dispose()}}}var P=[{at:[.685,.535,.145,.235],line:1},{at:[.335,.555,.12,.205],line:0},{at:[.505,.55,.13,.195],line:0}],F=[`#ff5fc0`,`#3df0d8`,`#ffd23a`,`#5ac8ff`],I=[[-62,33,8,13,2,1],[-47,35,7,9.5,-1,0],[-36,33,8.5,15,0,0],[-23,36,7,10,-1,3],[-13.5,38,6.5,14,-1,1],[13.5,38,6.5,12.5,-1,0],[23,35,7.5,9,-1,1],[35,33,8.5,14.5,1,1],[49,35,7.5,10,-1,3],[63,33,8,12.5,0,2],[80,34,8.5,9,-1,0],[97,33,8,14,2,0],[116,35,8.5,10,-1,1],[134,33,8,13,1,3],[152,35,8.5,9,-1,0],[170,33,8,12,0,1],[-170,35,8,10,-1,3],[-152,33,8.5,13.5,2,0],[-133,35,8,9.5,-1,1],[-115,33,8.5,12,1,2],[-97,35,8,9,-1,0],[-79,34,8,11,-1,3]],L=`
#define SHADE_FRAGMENT
${a}
${k}
uniform sampler2D uThings; uniform vec3 uTube[4], uWall, uSide, uInk, uWarm, uCool; varying vec3 vW; varying vec4 vFace, vSign;
void main() {
  // vSign.x: how calm this tower is. Those beside the jail are, so that the letters and the sign win.
  // vFace: place on the wall in meters, its width and height. A width below 0 is a side wall.
  vec2 p = vFace.xy, size = abs(vFace.zw); float number = floor(vSign.w), side = step(vFace.z, 0.); vec3 tube = uTube[int(mod(number, 4.))], col;
  if (vSign.z < .5) {
    col = mix(uWall, uSide, side); col = mix(col, uInk, dots(p, .5, .25 + .55 * smoothstep(size.y * .75, 0., p.y)));
    vec2 cell = vec2(1.15, 1.45), at = (p - vec2(mod(size.x, cell.x) * .5, .4)) / cell, id = floor(at), in_ = (abs(fract(at) - .5) - vec2(.26, .28)) * cell; float h = fract(sin(dot(id, vec2(12.99, 78.23)) + number * 3.7) * 4375.5);
    float inner = step(.5, p.x) * step(p.x, size.x - .5) * step(p.y, size.y - 1.); float window_ = edgeOf(-max(in_.x, in_.y)) * inner;
    col = mix(col, mix(uInk, h > .80 ? uCool : uWarm, step(.60 + .24 * vSign.x, h) * (.55 + .35 * h) * (1. - .45 * vSign.x)), window_);
    float edge = min(min(p.x, size.x - p.x), size.y - p.y); col = mix(col, uInk, 1. - edgeOf(edge - .22)); col = mix(col, tube, (1. - edgeOf(abs(size.y - p.y - .42) - .09)) * step(.4, p.x) * step(p.x, size.x - .4) * (1. - side) * (1. - .6 * vSign.x));
  } else {
    // A sign: the edge of a drawn shape is the tube. The drawing holds distances, so its light falls off softly.
    vec4 t = texture2D(uThings, p); float d = abs((vSign.z > 1.5 ? t.g : t.r) - .5); d = min(d, abs(t.g - .5)); float core = 1. - smoothstep(.10, .10 + fwidth(d) * 1.5, d), halo = 1. - smoothstep(.0, .46, d);
    if (halo < .02) discard; col = tube * core * 1.5 + uInk; if (core < .5 && shadeGrain(gl_FragCoord.xy) > halo * .55) discard; if (core < .5) col = tube * .55; col *= 1. - .5 * vSign.x;
  }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,R=`
#define SHADE_FRAGMENT
${a}
${k}
uniform vec3 uInk, uPale, uGold; varying vec3 vW; varying vec2 vAt;
void main() {
  // vAt: across in meters, and along from the nib, 0 to 1. The barbs run up and outward, and gaps split them.
  float x = vAt.x, y = vAt.y * ${19 .toFixed(1)}, side = abs(x), barb = y - side * 1.1, vane = smoothstep(.22, .30, vAt.y) * sqrt(max(0., 1. - pow(max(0., vAt.y - .45) / .56, 2.))) * ${2.5.toFixed(1)} * (.82 + .10 * sin(barb * 2.1) + .08 * sin(barb * 5.3 + sign(x)));
  float shaft = .20 * (1. - .75 * vAt.y); if (side > max(vane, shaft)) discard;
  float edge = max(vane, shaft) - side, line = 1. - edgeOf(edge - .13); vec3 col = mix(uPale, uGold, dots(vec2(x, y), .5, .75 * step(x, 0.) + .15)); line = max(line, (1. - edgeOf(abs(fract(barb * .55) - .5) - .045)) * step(shaft, side) * step(.32, fract(sin(floor(barb * .55) * 7.7) * 43.)));
  col = mix(col, uPale, 1. - edgeOf(side - shaft)); line = max(line, 1. - edgeOf(abs(side - shaft) - .06)); line = max(line, 1. - step(.10, vAt.y));
  gl_FragColor = vec4(shadeFinish(mix(col, uInk, line), vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,z={panels:[[`#3b3a8c`,`#4a49a3`,`#2b2a70`],[`#1f5f78`,`#2a7288`,`#184a62`],[`#2a4f9a`,`#3862ad`,`#203d7e`],[`#6a3485`,`#7d4197`,`#50276a`],[`#33459c`,`#4256b0`,`#27357e`],[`#236a72`,`#2f7d80`,`#1a525c`],[`#5a3a9a`,`#6b4aae`,`#442a7a`],[`#3a5aa8`,`#4c6dba`,`#2c4588`],[`#7a3a78`,`#8d4a88`,`#5e2a5e`]],paper:`#231f4e`,black:`#0d0a1c`,neon:[`#9a50c4`,`#5cffe4`,`#4486d0`,`#b8623c`,`#c04aa4`,`#58ae52`,`#4486d0`,`#746ee0`,`#ac4aa0`],arrow:`#4a93d6`,inks:[`#cfd0ea`,`#0d0a1c`,`#f0366a`,`#ffc928`,`#ff8a2e`,`#1f7f9c`,`#3558c8`,`#4b36a8`,`#ff5fc0`,`#3fbf7a`,`#a8b0d8`,`#4a3a98`,`#8f1f4d`],sky:{low:`#6a2f98`,mid:`#38257c`,high:`#17143f`,lines:`#0d0a1c`,shape:`moon`},rim:[.3,.75,1.25],pages:!1,glow:.1,light(){e.uKeyColor.value.setRGB(1.05,1.02,1.2),e.uFillUp.value.setRGB(.42,.42,.78),e.uFillDown.value.setRGB(.36,.2,.46),e.uFront.value.setRGB(.55,.48,.5),e.uRimColor.value.setRGB(1.2,1.7,2.6),e.uHazeColor.value.setRGB(.13,.06,.32),e.uHazeKey.value.setRGB(.3,.1,.42),e.uHaze.value.set(.016,27,.4),e.uSkyLow.value.setRGB(.6,.25,.8),e.uSkyHigh.value.setRGB(.1,.14,.5),e.uGrade.value.set(1,1,w+.08,1),e.uShadeInk.value.set(.004,.003,.014,1),e.uFarCrook.value.set(1.6,1.1,1,1)},extra:function(t){let n=0,r=[],i=[],a=[],l=[],u=(e,t,o,s,c,u)=>{let d=r.length/3;[[0,0],[1,0],[1,1],[0,1]].forEach(([l,d],f)=>{r.push(e[0]+t[0]*l+o[0]*d,e[1]+t[1]*l+o[1]*d,e[2]+t[2]*l+o[2]*d),i.push(s[f][0],s[f][1],...c),a.push(n,0,...u)}),l.push(d,d+1,d+2,d,d+2,d+3)};I.forEach(([e,t,r,i,a,o],s)=>{n=Math.abs(e)<30?1:Math.abs(e)<50?.5:0;let c=e*Math.PI/180,l=Math.sin(c)*t,d=-Math.cos(c)*t,f=Math.cos(c),p=Math.sin(c),m=Math.sin(c)*3.5,h=-Math.cos(c)*3.5,g=s%7*4+o+.5,_=e=>[[0,0],[e,0],[e,i],[0,i]];if(u([l-f*r/2,0,d-p*r/2],[f*r,0,p*r],[0,i,0],_(r),[r,i],[0,g]),u([l-f*r/2+m,0,d-p*r/2+h],[-m,0,-h],[0,i,0],_(3.5),[-3.5,i],[0,g]),u([l+f*r/2,0,d+p*r/2],[m,0,h],[0,i,0],_(3.5),[-3.5,i],[0,g]),a<0)return;let{at:[v,y,b,x],line:S}=P[a],C=x*1280*4.6/(b*2048),w=l-f*4.6/2-Math.sin(c)*.5,T=d-p*4.6/2+Math.cos(c)*.5,E=Math.min(i-C-.3,5.4);u([w,E,T],[f*4.6,0,p*4.6],[0,C,0],[[v,y+x],[v+b,y+x],[v+b,y],[v,y]],[1,1],[1+S,o+.5])});let d=new c;d.setAttribute(`position`,new s(new Float32Array(r),3)),d.setAttribute(`aFace`,new s(new Float32Array(i),4)),d.setAttribute(`aSign`,new s(new Float32Array(a),4)),d.setIndex(l);let f=new b({name:`city`,vertexShader:`attribute vec4 aFace; attribute vec4 aSign; varying vec3 vW; varying vec4 vFace, vSign; void main() { vW = position; vFace = aFace; vSign = aSign; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,fragmentShader:L,side:2,uniforms:{...e,uThings:{value:t.things},uTube:{value:F.map(O)},uWall:{value:O(`#2b2468`)},uSide:{value:O(`#1b1748`)},uInk:{value:O(`#0d0a1c`)},uWarm:{value:O(`#ffcf5a`)},uCool:{value:O(`#6fe0ff`)}}}),p=new o(d,f);return p.name=`city`,p.frustumCulled=!1,{root:p,dispose(){d.dispose(),f.dispose()}}}},B={panels:[[`#e6d3a6`,`#eedfb9`,`#b89a66`],[`#f3e3b8`,`#f9edcb`,`#cfb078`],[`#e2d0a4`,`#ebdcb5`,`#b29768`],[`#efd59c`,`#f5e0b0`,`#c4a062`],[`#eee0b8`,`#f5eaca`,`#c6ac7c`],[`#e3d2a0`,`#ecddb1`,`#b39a68`],[`#e8d6ac`,`#f0e2bf`,`#ba9e6e`],[`#f2e5c0`,`#f9efd3`,`#ccb387`],[`#ecd39c`,`#f3dfb0`,`#c09d60`]],paper:`#fbf1d6`,black:`#1d1712`,inks:[`#efe4c4`,`#1d1712`,`#b8402c`,`#f2b52a`,`#d98b2b`,`#8f6c3c`,`#a07d4a`,`#6e4f2c`,`#c79a4c`,`#94875f`,`#b9b09c`,`#4a3d2c`,`#6e2a1e`],old:!0,sky:{low:`#f0dfae`,mid:`#e0a93c`,high:`#c98a26`,lines:`#1d1712`,shape:`rays`},rim:[.3,.22,.12],pages:!0,glow:.02,light(){e.uKeyColor.value.setRGB(1.3,1.12,.84),e.uFillUp.value.setRGB(.54,.49,.46),e.uFillDown.value.setRGB(.32,.24,.18),e.uFront.value.setRGB(.5,.45,.42),e.uRimColor.value.setRGB(1.6,1.3,.85),e.uHazeColor.value.setRGB(.7,.48,.22),e.uHazeKey.value.setRGB(.95,.76,.42),e.uHaze.value.set(.016,30,.16),e.uSkyLow.value.setRGB(.95,.8,.5),e.uSkyHigh.value.setRGB(.6,.42,.18),e.uGrade.value.set(1,1,w+.06,1),e.uShadeInk.value.set(.01,.006,.004,1)},extra:function(){let t=[],n=[],r=[];for(let e=0;e<=26;e++){let i=e/26,a=5.5*i**1.6,o=19*i*(1-.12*i);for(let e of[-1,1])t.push(a+e*2.5*(1-.1*i),o-e*2.5*.42*i,-.6*i*i),n.push(e*2.5,i);e&&r.push(e*2-2,e*2-1,e*2+1,e*2-2,e*2+1,e*2)}let i=new c;i.setAttribute(`position`,new s(new Float32Array(t),3)),i.setAttribute(`uv`,new s(new Float32Array(n),2)),i.setIndex(r);let a=new b({name:`quill`,vertexShader:`varying vec3 vW; varying vec2 vAt; void main() { vec4 q = modelMatrix * vec4(position, 1.); vW = q.xyz; vAt = uv; gl_Position = projectionMatrix * viewMatrix * q; }`,fragmentShader:R,side:2,uniforms:{...e,uInk:{value:O(`#1d1712`)},uPale:{value:O(`#fff6dc`)},uGold:{value:O(`#e0a93c`)}}}),l=new o(i,a);return l.name=`quill`,l.position.set(12,0,-25),{root:l,dispose(){i.dispose(),a.dispose()}}}},V={panels:[[`#8c97e0`,`#a9b1ea`,`#6470c9`],[`#9ad7af`,`#aee0b9`,`#6ab89b`],[`#53bfc5`,`#7dcece`,`#399bb0`],[`#faa076`,`#fdb78d`,`#de726c`],[`#85c9e4`,`#a2d4e5`,`#59aada`],[`#91c975`,`#acd58a`,`#61a373`],[`#bda6ee`,`#d0bff3`,`#8f78d6`],[`#9cccee`,`#d3e1e4`,`#71afe9`],[`#f3b56e`,`#f8c889`,`#d98b55`]],paper:`#e9dfc8`,black:`#15111f`,inks:[`#e9dfc8`,`#15111f`,`#e2402c`,`#ffc928`,`#f98a25`,`#16a3a6`,`#3b7fd6`,`#5a48b8`,`#df4f94`,`#4bab50`,`#aeb6c6`,`#453a78`,`#8f1f33`],sky:{low:`#f1e7cf`,mid:`#93cbe4`,high:`#4a97d2`,lines:`#15111f`},rim:[.13,.1,.3],pages:!0,glow:.02,light(){e.uKeyColor.value.setRGB(1.2,1.1,.95),e.uFillUp.value.setRGB(.5,.5,.62),e.uFillDown.value.setRGB(.3,.22,.26),e.uFront.value.setRGB(.5,.45,.45),e.uRimColor.value.setRGB(1.5,1.35,1.1),e.uHazeColor.value.setRGB(.62,.74,.8),e.uHazeKey.value.setRGB(.8,.78,.7),e.uHaze.value.set(.016,27,.5),e.uSkyLow.value.setRGB(.85,.8,.68),e.uSkyHigh.value.setRGB(.3,.5,.75),e.uGrade.value.set(1,1,w,1),e.uShadeInk.value.set(.006,.004,.012,1)}};function H({low:t,mid:n,high:r,lines:i,shape:s}){let c=new l(110,24,12,0,Math.PI*2,0,Math.PI*.62),u={...e,uLow:{value:O(t)},uMid:{value:O(n)},uHigh:{value:O(r)},uInk:{value:O(i)}},d=new b({side:1,depthWrite:!1,uniforms:u,defines:s?{[s.toUpperCase()]:1}:{},vertexShader:`varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * viewMatrix * vec4(position + vec3(cameraPosition.x, 0., cameraPosition.z), 1.); gl_Position = p.xyww; }`,fragmentShader:`
#define SHADE_FRAGMENT
${a}
${k}
uniform vec3 uLow, uMid, uHigh, uInk; varying vec3 vD;
void main() {
  vec3 d = normalize(vD); float up = asin(clamp(d.y, -1., 1.)), round_ = atan(d.x, -d.z); vec2 p = vec2(round_, up) * 40.;
  vec3 col = mix(uLow, uMid, dots(p, 1.15, smoothstep(.10, .50, up))); col = mix(col, uHigh, dots(p + .5, 1.15, smoothstep(.42, .95, up)));
  #if defined(RAYS)
  // Broad beams from behind the jail, with dots toward the top.
  float beam = abs(fract(atan(round_, up + .12) * 28. / 6.2832) - .5) - .25; col = mix(uLow, uMid, edgeOf(beam * .2) * smoothstep(-.1, .1, d.y + .3)); col = mix(col, uHigh, dots(p, 1.15, smoothstep(.15, .9, up)));
  #elif defined(MOON)
  col = mix(uLow, uMid, dots(p, 1.15, smoothstep(.02, .28, up))); col = mix(col, uHigh, dots(p + .5, 1.15, smoothstep(.20, .60, up)));
  vec2 m = vec2(round_ + .175, up - .13); float r = length(m) - .095; vec3 pale = mix(vec3(1.25, 1.15, .82), uLow * 1.6, dots(p, .9, smoothstep(-.02, .12, m.x - m.y * .5) * .9)); col = mix(col, uInk, edgeOf(.012 - r)); col = mix(col, pale, edgeOf(-r));
  #else
  // Speed lines: wedges from above, wide at the top. Each has its own length and place.
  float cell = round_ * 57.2958 / 5., id = floor(cell), h = fract(sin(id * 91.7) * 437.5), k = fract(sin(id * 27.3) * 917.3), from = .36 + .55 * h, wide = (up - from) * .36 * (.3 + k); 
  float line = edgeOf((wide - abs(fract(cell) - .3 - .4 * k)) * 1.) * step(from, up); col = mix(col, uInk, line);
  #endif
  gl_FragColor = vec4(shadeGrade(col), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`}),f=new o(c,d);return f.name=`sky`,f.frustumCulled=!1,f.renderOrder=-1,{mesh:f,dispose(){c.dispose(),d.dispose()}}}var U=`${a}
attribute vec4 aFlag; uniform vec4 uHit; varying vec3 vW, vN, vL, vLN; varying vec2 vUv2; varying vec4 vFlag; varying float vReady;
#ifdef MOVES
attribute vec4 aMove;
#endif
void main() {
  vec3 p = position, n = normal; mat4 at = modelMatrix; vReady = 0.; vL = position; vLN = normal; vUv2 = uv; vFlag = aFlag;
  #ifdef MOVES
    // The cushion breathes. After a hit it sinks in, jumps out again and trembles, and the leaf shivers on its hinge.
    at = at * instanceMatrix; float hit = exp(-aMove.z * 5.) * cos(aMove.z * 34.), side = sign(p.z);
    p.z += side * aFlag.w * (.035 * sin(uTime * 2.4 + aMove.w * 2.) - .34 * hit); p.z += hit * .05 * p.x; vReady = aMove.y;
  #endif
  vec4 q = at * vec4(p, 1.); vW = q.xyz; vN = normalize(mat3(at) * n);
  gl_Position = projectionMatrix * viewMatrix * q;
}`,W=`
#define SHADE_FRAGMENT
// Doors and borders are flat and bright. Close to the eye one would fill a quarter of the picture.
#define SHADE_NEAR 3., 4.4
${a}
${k}
uniform sampler2D uThings; uniform vec3 uInks[13], uInk, uEdge; varying vec3 vW, vN, vL, vLN; varying vec2 vUv2; varying vec4 vFlag; varying float vReady;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), view = normalize(cameraPosition - vW); if (!gl_FrontFacing) n = -n;
  vec3 a = abs(vLN); vec2 flat_ = a.y > max(a.x, a.z) ? vL.xz : a.x > a.z ? vL.zy : vL.xy; float key = dot(n, uKey), far = step(20., length(vW.xz)), period = mix(.17, .55, far); vec3 col;
  if (vFlag.x < .25) {
    vec4 t = texture2D(uThings, vUv2); vec3 main_ = uInks[int(vFlag.y * 15. + .5)], second = uInks[int(vFlag.z * 15. + .5)]; float reach = far > .5 ? .4 : .1;
    vec3 deep = main_ * vec3(.50, .36, .55); col = mix(main_, deep, dots(flat_, period, t.b)); col = mix(col, second, edgeOf((t.g - .5) * reach)); col = mix(col, deep, edgeOf((t.a - .5) * reach));
    // The side in the light is flat color. Then come dots, and then black. Pages far away, bare paper and the cushions of the doors stay readable.
    float tone = (1. - smoothstep(-.25, .42, key)) * (1. - step(vFlag.y, .07) * step(.06, vFlag.y)); col = mix(col, uInk, dots(flat_ + .05, period, tone * mix(.94, .26, max(max(far, step(.001, vFlag.w)), 1. - step(.03, vFlag.y))))); col = mix(col, uInk, edgeOf((t.r - .5) * reach));
    col *= 1. + vReady * (.25 + .20 * sin(uTime * 9.));
  } else if (vFlag.x < .75) {
    // Wet ink: black, with one hard bright spot from the lamp and the color of the sky on its edges.
    float shine = dot(n, normalize(uKey + view)), rim = 1. - max(dot(n, view), 0.); col = uInk + vec3(.020, .018, .045) * smoothstep(.3, .9, n.y * .6 + key * .5);
    col += vec3(.75, .80, .95) * edgeOf((shine - .955) * .3) * .8 + uEdge * smoothstep(.62, .95, rim) * (.4 + .6 * step(0., key));
    col = mix(col, vec3(1.7, 1.6, 1.25), vReady * (.78 + .22 * sin(uTime * 9.)));
  } else {
    vec3 r = reflect(-view, n); col = mix(uInk, uInks[10], edgeOf((r.y + .15) * .3)); col = mix(col, vec3(1.35), edgeOf((dot(r, uKey) - .86) * .3)); col = mix(col, uInk, dots(flat_, period * .7, (1. - smoothstep(-.4, .2, key)) * .8));
  }
  float night = smoothstep(22., 60., length(vW.xz)) * .55; col = mix(col, uInks[7] * .45, dots(flat_, period, night) * far);
  gl_FragColor = vec4(shadeFinish(col + col * spotLight(vW, n) * .3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,G=Array.from({length:13},(e,t)=>({a:(t+.5)/13*Math.PI*2,r:33+t*7%3*2.4,k:.82+t*5%4*.09,lean:(t*11%5-2)*.045}));function K(t,n,r,i,a){let s=new p,c=[],l=[],f=e=>(c.push(e),e),h=(e,n,r)=>e.push({geometry:t.geometry(n),at:r}),_=0;for(let e of i.solids)h(l,e.look===`panel-border`&&e.shape.kind===`box`?`border${e.shape.w}`:e.look===`bubble`?`bubble${_++%2}`:e.look,m(e.pos[0],0,e.pos[2],e.turn+Math.PI));for(let e of a)h(l,`hinge`,m(e.spec.pos[0],0,e.spec.pos[2]));let v=i.jail.pos;h(l,`halo`,m(v[0],0,v[2]-4.6));for(let e of[-11,11])h(l,`staple`,m(-26.2,0,e,Math.PI,1.3));let y={...e,uThings:{value:n.things},uInks:{value:r.inks.map(O)},uInk:{value:O(r.black)},uEdge:{value:new d(...r.rim)},uHit:{value:new u(0,0,0,9)}},x=f(new b({vertexShader:U,fragmentShader:W,uniforms:y,side:2})),C=f(new b({vertexShader:U,fragmentShader:W,uniforms:y,side:2,defines:{MOVES:1}})),w=(e,t)=>{let n=new o(f(g(t)),x);n.name=e,s.add(n)};if(w(`things`,l),w(`desk`,[[`bottle`,27,-45,.5,1],[`pencil`,-31,-43,.3,1],[`pencil`,46,22,1.2,.9],[`bottle`,-44,30,2.4,.9]].map(([e,n,r,i,a])=>({geometry:t.geometry(e),at:m(n,-.3,r,i+Math.PI,a)}))),r.pages)for(let e=0;e<4;e++)w(`pages`,G.flatMap((n,r)=>Math.floor(n.a/(Math.PI/2))===e?[{geometry:t.geometry(`sheet${r%4}`),at:m(Math.sin(n.a)*n.r,-.3,-Math.cos(n.a)*n.r,n.a+Math.PI+n.lean*3,n.k)}]:[]));let T=[...new Set(a.map(e=>e.spec.solid.w))].map(e=>{let n=S(a.filter(t=>t.spec.solid.w===e),t.geometry(`door${Math.round(e*10)}`),C);return n.mesh.name=`doors`,s.add(n.mesh),c.push(n.mesh),n});return{root:s,frame(e){for(let e of T)e.update()},dispose(){for(let e of c)e.dispose()}}}var q=[Math.sin(.86)*Math.cos(.6),Math.sin(.6),Math.cos(.86)*Math.cos(.6)],J=async({tier:t,spec:r,setup:i,rest:a})=>{let o=(e=>e===2?z:e===3?B:V)(i.round),s=new p,c=[],l=e=>(c.push(e),e),u=()=>{for(let e of c)e.dispose()};l({dispose(){e.uFarCrook.value.set(0,0,0,0)}});let d=Promise.all([h(t),n(`models/world/comic`).then(l),A(t).then(e=>(c.push(e.page,e.things,e.paper),e))]);d.catch(()=>{});try{await a(.1);let[n,i,c]=await d;await a(.4);let f=C(r),p=l(x(n,r,.14));await a(.6);let m=l(K(i,c,o,r,f.things));await a(.8);let h=l(N(c,o,f.things,t)),g=l(H(o.sky));return s.add(g.mesh,h.mesh,m.root,p.root),o.extra&&s.add(l(o.extra(c)).root),{root:s,bytes:c.bytes+n.bytes,glow:o.glow,light(){e.uKey.value.set(...q),o.light()},frame(e,t,n,r,i){f.frame(e,t,n),p.frame(e,t,n,i),m.frame(n),h.frame()},setTier(){},dispose:u}}catch(e){throw await d.catch(()=>{}),u(),e}};export{J as createWorld};