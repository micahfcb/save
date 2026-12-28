import{B as e,Mt as t,R as n,Xt as r,Yt as i,at as a,xt as o,zt as s}from"./scene-0nP_afjM.js";import{r as c,t as l}from"./shape-9HDSyhhr.js";import{t as u}from"./wool-fALwzYNZ.js";var d={body:0,legL:1,legR:2,footL:3,footR:4,armL:5,armR:6,handL:7,handR:8,eyeL:9,eyeR:10,browL:11,browR:12,helmet:13,padL:14,padR:15,shorts:16,gum:17,cape:18},f=2.15,p=c(`#f1e6d0`),m=c(`#6a2f8f`),h=c(`#3d1a58`),g=c(`#3a1c10`),_=[1,.66,.16],v=[1,1,1],y=(e,t,n=v)=>({is:e,dye:n,extra:t}),b=()=>new o,x=(e,t,n,r=0,i=0,a=0)=>new o().makeRotationY(r).multiply(new o().makeRotationX(i)).multiply(new o().makeRotationZ(a)).setPosition(e,t,n),S=e=>Math.max(0,Math.min(1,e)),C=(e,t)=>Math.sign(e)*Math.abs(e)**t,w=(e,t,n,r,i=r,a=r,o=1)=>e.surface(t,Math.ceil(t*.6),(e,t)=>{let n=e*6.28319,s=(t-.5)*Math.PI;return{p:[C(Math.cos(n),o)*C(Math.cos(s),o)*r,C(Math.sin(s),o)*i,C(Math.sin(n),o)*C(Math.cos(s),o)*a],m:[e,t]}},n);function T(e){let t=S(e),n=Math.sqrt(S(1-(1-S(t/.1))**2))*Math.sqrt(S(1-S((t-.93)/.07)**2)),r=t>.86?.045:0;return[(.27+1.1*t**.92+r)*Math.max(.02,n**.55),(.32+.32*t+r)*Math.max(.02,n**.55)]}function E(e,t,n=0){let r=e*6.28319,[i,a]=T(t),o=Math.cos(r),s=Math.sin(r);return[C(o,.42)*(i+n),t*f,C(s,.42)*(a+n)]}var D=(e,t=3)=>Array.from({length:(e.length-1)*t+1},(n,r)=>{let i=Math.min(e.length-2,Math.floor(r/t)),a=r/t-i,o=e[Math.max(0,i-1)],s=e[i],c=e[i+1],l=e[Math.min(e.length-1,i+2)];return[0,1,2].map(e=>.5*(2*s[e]+(c[e]-o[e])*a+(2*o[e]-5*s[e]+4*c[e]-l[e])*a*a+(3*s[e]-o[e]-3*c[e]+l[e])*a**3))});function O(e,t,n){let r=t?12:7;e.place(b(),!1).surface(t?40:24,t?22:12,(e,t)=>({p:E(e,t),m:[e,t]}),y(0,d.body),[0,1,0]),e.place(x(0,1.17,.62),!1),w(e,t?16:10,y(0,d.body),.21,.185,.21);let i=t?8:5,a=(e,t)=>Array.from({length:i+1},(n,r)=>[e+(t-e)*r/i,-r/i]);for(let i of[0,1]){e.place(b(),!1).lathe(a(.2,.17),r,y(5,d.legL+i,n)).lathe(a(.135,.125),r,y(0,d.armL+i)),e.place(x(0,.02,.14),!1),w(e,t?14:9,y(6,d.footL+i,h),.27,.2,.45,.85),e.place(x(0,-.13,.14),!1).block(.5,.08,.84,.03,y(6,d.footL+i,p)),e.place(x(0,-.12,0),!1),w(e,t?13:8,y(7,d.handL+i,p),.25,.25,.21,.85);for(let[n,r,a,o]of t?[[-.15,-.33,.04,.105],[0,-.37,.05,.11],[.15,-.33,.04,.105],[i?.25:-.25,-.1,.12,.1]]:[[0,-.33,.04,.16],[i?.24:-.24,-.1,.12,.1]])e.place(x(n,r,a),!1),w(e,t?8:6,y(7,d.handL+i,p),o,o*1.2,o);e.place(x(0,.1,0),!1).lathe([[.15,-.09],[.21,-.05],[.21,.08],[.14,.1]],r,y(4,d.handL+i,n)),e.place(b(),!1),w(e,t?18:12,y(2,d.eyeL+i),.25,.29,.17),e.place(b(),!1).tube(D([[-.34,-.02,0],[-.12,.05,.03],[.12,.05,.03],[.34,-.04,0]],t?3:1),e=>.055+.055*Math.sin(e*Math.PI),t?7:5,y(8,d.browL+i,g))}}function k(e,t,n,r,i){let a=t?28:16,o=e=>-.1+.2*S(e*1.3)**1.5,s=e=>Math.cos(Math.asin(o(e)/.6))**.9;if(e.place(b(),!1).surface(a,t?11:6,(e,t)=>{let n=e*6.28319,r=Math.asin(o(Math.sin(n))/.6)*(1-t)+Math.PI/2*t,i=Math.max(0,Math.cos(r))**.9;return{p:[Math.cos(n)*i*.62,Math.sin(r)*.6,Math.sin(n)*i*.62],m:[e,t]}},y(1,d.helmet,n)),e.tube(Array.from({length:a},(e,t)=>{let n=t/a*6.28319,r=Math.sin(n);return[Math.cos(n)*s(r)*.625,o(r),r*s(r)*.625]}),.04,t?6:4,y(9,d.helmet,r),!0),e.place(x(0,.63,-.02),!1),w(e,t?13:8,y(13,d.helmet,i?p:_),.155,.14,.155,.78),e.place(b(),!1),i)for(let[n,i]of[[-.1,.92],[.1,.84]])e.tube(D([[-.6,.04,.1],[-.52,n,.6],[-.22,n,i],[.22,n,i],[.52,n,.6],[.6,.04,.1]],t?4:2),.042,t?7:5,y(9,d.helmet,r))}function A(e,t,n,r,i,a){let o=n>0?d.padL:d.padR,s=(r,i,a,s,c,l)=>e.place(x(n*r,i,0,0,0,-n*.16),!1).surface(t?24:14,t?9:6,(e,t)=>{let n=e*6.28319,r=t*1.5708;return{p:[Math.cos(n)*Math.max(0,Math.cos(r))**.75*a,Math.sin(r)*s-.05*Math.cos(n*2)*(1-t),Math.sin(n)*Math.max(0,Math.cos(r))**.75*c],m:[e,t]}},y(3,o,l));s(.26*a,-.1,.88*a,.52*a,.84*a,r),s(.2*a,.1*a,.68*a,.5*a,.68*a,i),s(.16*a,.24*a,.5*a,.46*a,.52*a,r)}function j(e,t,n,r){e.place(t,!1).surface(10,1,(e,t)=>{let r=e*Math.PI*2+Math.PI/2,i=Math.round(e*10)%2?.48:1;return{p:[Math.cos(r)*n*i*t,Math.sin(r)*n*i*t,(1-t)*n*.3],m:[e,t]}},r,[0,0,-n])}function M(e){let t=new l;O(t,e,m),k(t,e,m,p,!0);for(let n of[1,-1])A(t,e,n,m,p,1);return function(e,t){e.place(b(),!1).surface(t?40:24,t?6:4,(e,t)=>{let n=-.02+.24*t,r=E(e,Math.max(.1,n),.055+.07*(1-t));return r[1]=n*f,{p:r,m:[e,t]}},y(4,d.shorts,m),[0,.3,0]);for(let n of[1,-1])e.place(x(n*.24,0,0),!1).lathe([[.27,-.17],[.29,-.15],[.28,.1]],t?16:10,y(4,d.shorts,m));e.place(b(),!1).tube(Array.from({length:t?32:20},(e,n)=>E(n/(t?32:20),.225,.05)),.055,t?6:4,y(9,d.shorts,p),!0)}(t,e),t.place(b(),!1).surface(e?16:9,5,(e,t)=>{let n=(e-.5)*3,r=t*6.28319,i=.34+.08*Math.cos(r);return{p:[Math.sin(n)*i,.13*Math.sin(r),Math.cos(n)*i-.2],m:[e,t]}},y(11,d.gum,m),[0,0,0],!0),t.done()}function N(e){let t=new l,n=c(`#2358c4`);O(t,e,n),k(t,e,p,n,!1);for(let r of[1,-1])A(t,e,r,n,_,.56);let r=d.cape;return t.place(b(),!1).surface(e?14:8,e?12:8,(e,t)=>{let n=(e-.5)*2;return{p:[n*(.98-.1*t),-t*1.62-.05*n*n*t,-(e=>.66-.02*e)(t)-.06*Math.cos(n*9)*t*t+.3*n*n*(1-.6*t)],m:[n,t]}},y(10,r,n),[0,-.8,4]),j(t,new o().makeRotationY(Math.PI).multiply(new o().makeRotationX(-.12)).setPosition(0,-.74,-.74),.38,y(12,r,_)),j(t,x(0,.5,.555,0,-.1),.24,y(12,d.body,_)),t.done()}var P=()=>({uBone:{value:Array.from({length:19},()=>new o)},uBend:{value:Array.from({length:4},()=>new r)},uSway:{value:new r(0,0,1,0)},uLook:{value:new r},uMouth:{value:new r(.34,.8,0,0)},uGaze:{value:new r(0,0,.4,0)},uLids:{value:new r(.2,.2,.3,0)},uBad:{value:new r},uGrain:{value:null}}),F=`
${n}
attribute vec2 aMeter, aKind; attribute vec4 aTint; varying vec3 vW, vN, vL, vX, vY; varying vec2 vM; varying vec4 vTint; varying vec2 vKind; uniform mat4 uBone[19]; uniform vec4 uBend[4], uSway;
void main() {
  vec3 p = position, n = normal; int bone = int(aKind.y + .5); vL = p; vM = aMeter; vTint = aTint; vKind = aKind; mat4 m = uBone[bone];
  if (bone >= ${d.legL} && bone <= ${d.armR} && bone != ${d.footL} && bone != ${d.footR}) { vec4 bend = uBend[bone < 3 ? bone - 1 : bone - 3]; p = (m * vec4(p, 1.)).xyz + bend.xyz * sin(-p.y * 3.1416); n = mat3(m) * n; }
  else { if (bone == ${d.body}) { float k = p.y / ${f.toFixed(2)}; p.xz += uSway.xy * k * k; } p = (m * vec4(p, 1.)).xyz; vec3 l = vec3(dot(m[0].xyz, m[0].xyz), dot(m[1].xyz, m[1].xyz), dot(m[2].xyz, m[2].xyz)); n = mat3(m) * (n / max(l, vec3(1e-5))); }
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix) * n; vX = mat3(modelMatrix) * m[0].xyz; vY = mat3(modelMatrix) * m[1].xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`,I=(t,r)=>new s({name:`cheese ${r}`,side:2,uniforms:{...e,...t},vertexShader:F,fragmentShader:(e=>`
#define SHADE_FRAGMENT
${n}
${u}
uniform sampler2D uGrain; varying vec3 vW, vN, vL, vX, vY; varying vec2 vM; varying vec4 vTint; varying vec2 vKind; uniform vec4 uLook, uMouth, uGaze, uLids, uBad, uSway;
float heart(vec2 p) { p.x = abs(p.x); p.y += .25; float a = length(p - vec2(.25, .55)) - .32, b = max(abs(p.x + p.y * .72 - .33) - .42, -p.y * .3 - .15); return p.y > .45 ? a : max(p.x * .80 - p.y * .75 - .03, p.x * .9 + p.y * .2 - .52); }
void main() {
  ${e?``:`shadeNear(vW);`}
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), extra = vec3(0.), albedo = vTint.rgb; if (dot(n, v) < 0.) n = -n; float is = vKind.x, open = vTint.a, gloss = .4, tight = 24.; int bone = int(vKind.y + .5); float face = max(dot(n, v), 0.), edge = 1. - face; edge *= edge;
  if (is < .5) {
    vec4 g = texture2D(uGrain, vL.xy * 1.8 + vL.z * .75);
    albedo = mix(vec3(.79, .245, .026), vec3(.99, .49, .07), smoothstep(.12, 1.7, vL.y)) * (.85 + .26 * g.g);
    extra = albedo * (.07 + .10 * edge); gloss = .07; tight = 9.;
    if (bone == ${d.body}) {
      bool front = vL.z > 0.;
      bool nose = length((vL - vec3(0., 1.17, .62)) / vec3(.21, .185, .21)) < 1.06 && vL.z > .52;
      if (nose) albedo *= vec3(1.02, .83, .76);
      float rind = smoothstep(1.84, 1.86, vL.y + .013 * sin(vL.x * 8.));
      float lap = yarn(vL.y - 1.855 + .013 * sin(vL.x * 8.), .025, .012);
      float stitch = stitchDash(vec2((vL.y - 1.889) * 22., (vL.x + vL.z * .65) * 16.));
      albedo = mix(albedo, vec3(.28, .072, .024) * (.79 + .32 * g.g), rind);
      albedo *= 1. - .35 * lap;
      albedo = mix(albedo, vec3(.79, .33, .07), stitch * .76);
      vec3 hole[6]; hole[0] = vec3(-.80, .98, .20); hole[1] = vec3(.86, 1.18, .14); hole[2] = vec3(-1.10, 1.52, .13); hole[3] = vec3(.36, .50, .11); hole[4] = vec3(1.10, 1.66, .085); hole[5] = vec3(-.36, .60, .065);
      // The cut exposes the dark underlay and the thin edge of the orange felt.
      for (int i = 0; i < 6; i++) {
        vec2 q = (vL.xy * vec2(front ? 1. : -1., 1.) - hole[i].xy) / hole[i].z;
        q.x *= 1. + .15 * sin(float(i) * 3.);
        float d = length(q) + (g.g - .5) * .08, aa = clamp(fwidth(d), .025, .2);
        float lip = 1. - smoothstep(1.04 - aa, 1.04 + aa, d);
        float inset = 1. - smoothstep(.80 - aa, .80 + aa, length(q - vec2(.05, -.09)));
        albedo = mix(albedo, vec3(.58, .18, .025) * (1. - .45 * q.y), lip);
        albedo = mix(albedo, vec3(.18, .040, .014) * (.86 + .25 * g.g), inset);
        extra *= 1. - .85 * inset;
      }
      ${e?``:`// Underpants with hearts, when the shorts are gone.
      if (uSway.w > .5 && vL.y < .52) { float px = fwidth(vL.y) * 1.2, line = .47 + .015 * sin(vL.x * 9.), on = 1. - smoothstep(line - px, line + px, vL.y); vec2 q = vec2(vL.x + (abs(vL.z) > .33 ? 0. : vL.z), vL.y) * 5.6; q.x += step(1., mod(q.y, 2.)) * .5; vec2 c = fract(q) - .5; vec3 pants = mix(vec3(.90, .90, .94), vec3(.93, .24, .42), 1. - smoothstep(-.06, .06, heart(c * 1.9))); pants = mix(pants, vec3(.93, .24, .42), smoothstep(line - .09 - px, line - .09 + px, vL.y)); albedo = mix(albedo, pants * (.85 + .2 * g.g), on); extra *= 1. - on; gloss = mix(gloss, .05, on); }`}
      // His mouth.
      if (front && !nose && abs(vL.y - .80) < .5) {
        vec2 q = vL.xy - vec2(0., .80); float wide = uMouth.x, x = q.x / wide, in_ = 1. - x * x, px = fwidth(q.y) + .004;
        if (in_ > 0.) {
          float mid = uMouth.y * .17 * (x * x - .35) + uMouth.w * x * .10, lift = sqrt(in_), up = mid + (.034 + uMouth.z * .10) * lift, down = mid - (.036 + uMouth.z * .25) * lift, cut = smoothstep(down - px, down + px, q.y) * (1. - smoothstep(up - px, up + px, q.y));
          vec3 dark = vec3(.13, .020, .035); if (uMouth.z > .08) { dark = mix(dark, vec3(.88, .26, .32), smoothstep(0., px * 2., (down + uMouth.z * .11 * lift) - q.y - .02 * x * x));
            if (uSway.z > .5) { float low = up - .085 - .05 * uMouth.z, guard = smoothstep(low - px, low + px, q.y); vec3 rubber = ${e?`vec3(.94, .93, .88)`:`vec3(.52, .22, .78)`}; rubber *= 1. - .5 * (1. - smoothstep(.004, .012, abs(fract(q.x * 7. + .5) - .5) / 7.)); dark = mix(dark, rubber, guard); }
            else { float low = up - .11, tooth = smoothstep(low - px, low + px, q.y) * (1. - smoothstep(.065 - px, .065 + px, abs(q.x - .06))); dark = mix(dark, vec3(.96, .94, .86), tooth); } }
          albedo = mix(albedo, dark, cut); extra *= 1. - cut; gloss = mix(gloss, .6, cut); }
      }
    }
  }
  else if (is < 1.5) {
    float stripe = yarn(vL.x, .087, .012), side = yarn(abs(vL.x) - .136, .018, .010);
    albedo = mix(albedo, ${e?`vec3(.045, .17, .47)`:`vec3(.90, .77, .56)`}, max(stripe, side * .9));
    vec2 panel = (vL.xy - vec2(0., .255)) * 3.65;
    float border = yarn(length(panel * vec2(.78, .89)) - .84, .095, .04) * step(vL.z, -.31);
    float number = 1. - smoothstep(.088, .14, felt25(panel * vec2(-1.35, 1.35)));
    albedo = mix(albedo, ${e?`vec3(.075, .26, .52)`:`vec3(.22, .055, .33)`}, (1. - smoothstep(.79, .89, length(panel * vec2(.78, .89)))) * step(vL.z, -.31));
    albedo = mix(albedo, vec3(.95, .74, .36), max(number * step(vL.z, -.31), border));
    albedo *= 1. + .53 * stockinette(vM * vec2(29., 11.));
    gloss = .09; tight = 9.; extra = albedo * edge * .19;
    if (!gl_FrontFacing) { albedo *= .25; gloss = 0.; extra *= 0.; }
  }
  else if (is < 2.5) {
    vec3 q = vec3(vL.x / .250, vL.y / .290, vL.z / .17); bool left = bone == ${d.eyeL}; float lid = left ? uLids.x : uLids.y, slant = (left ? 1. : -1.) * uLids.z, cut = 1. - 2. * lid + slant * q.x, px = fwidth(q.y) + .01, shut = smoothstep(cut - px, cut + px, q.y);
    vec2 c = q.xy - uGaze.xy * .42; float d = length(c * vec2(.88, 1.)); albedo = vec3(.94, .94, .90);
    if (uLook.x > .5) { float a = atan(c.y, c.x), s = fract(d * 2.1 - a / 6.283 - uLook.y * (left ? 1.3 : -1.3)); albedo = mix(albedo, vec3(.24, .10, .34), smoothstep(.42 - px, .42 + px, abs(s - .5) * 2.) * step(d, .92)); }
    else { albedo = mix(albedo, ${e?`vec3(.08, .20, .52)`:`vec3(.10, .34, .12)`}, 1. - smoothstep(uGaze.z + .13 - px, uGaze.z + .13 + px, d)); albedo = mix(albedo, vec3(.012, .008, .02), 1. - smoothstep(uGaze.z - px, uGaze.z + px, d)); extra += vec3(1.3) * (1. - smoothstep(.12, .12 + px, length(c - vec2(-.16, .20)))) * (1. - shut); }
    albedo = mix(albedo, vec3(.80, .38, .035), shut); albedo *= 1. - .5 * (1. - smoothstep(0., .18, abs(q.y - cut))) * (1. - shut) * step(q.y, cut) * step(.02, lid); gloss = mix(2.2, .5, shut); tight = 140.; }
  else if (is < 3.5) {
    float fold = yarn(vM.y - .095, .052, .016);
    float piping = cable(vec2((vM.y - .12) * 12., vM.x * 18.));
    float stripe = yarn(vM.y - .29, .028, .016);
    albedo = mix(albedo * (1. + .64 * stockinette(vM * vec2(24., 11.))), albedo * .47, fold);
    albedo = mix(albedo, vec3(.92, .73, .44) * (.55 + .61 * piping), piping * .9);
    albedo = mix(albedo, vec3(.85, .65, .34), stripe * .66);
    gloss = .10; tight = 8.; extra = albedo * edge * .16;
    if (!gl_FrontFacing) { albedo *= .30; gloss = 0.; extra = vec3(0.); }
  }
  else if (is < 4.5) {
    albedo *= 1. + .52 * stockinette(vM * vec2(28., 12.));
    if (bone == ${d.shorts}) {
      float band = yarn(abs(vL.z), .11, .016), stitch = stitchDash(vec2((abs(vL.z) - .115) * 42., vL.y * 20.));
      albedo = mix(albedo, vec3(.86, .78, .62), max(band * .9, stitch));
    }
    gloss = .09; tight = 8.; extra = albedo * edge * .24;
  }
  else if (is < 5.5) {
    float s = fract(-vL.y * 3.2 + .2);
    albedo = mix(albedo, vec3(.86, .80, .70), smoothstep(.48, .52, s));
    albedo = mix(albedo, vec3(.95, .60, .10), 1. - smoothstep(.14, .17, -vL.y));
    albedo *= 1. + .65 * stockinette(vM * vec2(12., 15.));
    gloss = .06; tight = 8.;
  }
  else if (is < 7.5) {
    albedo *= 1. + .43 * stockinette(vM * vec2(17., 11.));
    float sewn = stitchDash(vec2((vM.y - .53) * 16., vM.x * 19.));
    albedo = mix(albedo, albedo * .53, sewn * .83);
    gloss = .13; tight = 10.;
  }
  else if (is < 8.5) { albedo *= .79 + .35 * texture2D(uGrain, vL.xy * 2.3).g; gloss = .12; tight = 9.; }
  else if (is < 9.5) {
    float w = length(fwidth(vM));
    float twist = .5 + .5 * cos(vM.y * 6.2832 / 3. + vM.x * 18.);
    albedo *= mix(.56 + .77 * twist, .92, smoothstep(.12, .8, w));
    gloss = .20; tight = 13.;
  }
  else if (is < 10.5) {
    float stitch = stitchDash(vec2((abs(vM.x) - .92) * 18., vM.y * 22.));
    float band = yarn(vM.y - .88, .038, .018) + yarn(vM.y - .79, .024, .015);
    float cableEdge = cable(vec2((abs(vM.x) - .83) * 13., vM.y * 8.));
    albedo *= .92 + .68 * stockinette(vM * vec2(14., 16.));
    albedo = mix(albedo, vec3(.94, .75, .41), clamp(band * .8 + stitch * .7 + cableEdge * .73, 0., 1.));
    gloss = .12; tight = 9.; extra = albedo * .10;
    ${e?`if (uBad.y > .5) {
      float y = vM.y * 5.5, k = abs(fract(y) - .5) * 2.;
      float off = abs(vM.x - .10 - .34 * (k - .5) - .10 * step(1., mod(y, 2.)));
      float wide = .10 * smoothstep(.02, .3, vM.y) * (1. - smoothstep(.80, .97, vM.y));
      albedo = mix(albedo, vec3(.95, .92, .82), 1. - smoothstep(wide * .9, wide, off));
      albedo = mix(albedo, vec3(.05, .02, .05), 1. - smoothstep(wide * .45, wide * .55, off));
    }`:``}
  }
  else if (is < 11.5) { gloss = 2.; tight = 60.; albedo *= 1. - .4 * (1. - smoothstep(.04, .10, abs(fract(vM.x * 9.) - .5))); }
  else if (is < 12.5) { albedo *= 1. + .58 * stockinette(vL.xy * 28.); extra = albedo * .20; gloss = .14; tight = 9.; }
  else { albedo *= .76 + .55 * texture2D(uGrain, vM * 1.4).g; extra = albedo * edge * .53; gloss = .07; tight = 9.; }
  ${e?`
  if (uBad.y > .5 && is < .5 && bone == ${d.body}) { vec2 q = vec2(vL.x, vL.y - 1.) * 1.5; float a = abs(q.x * .8 + .34 * sin(q.y * 3.1) + .18 * sin(q.y * 7.7)), b = abs(q.y * .7 - .5 * q.x - .4 + .2 * sin(q.x * 6.)); float tear = (1. - smoothstep(.02, .05, min(a, b))) * step(vL.z, 0.); albedo = mix(albedo, vec3(.25, .10, .02), tear); }
  { vec3 bad = vec3(dot(albedo, vec3(.3, .5, .2)) + .06) * vec3(.60, .34, .95); albedo = mix(albedo, bad, uBad.x * .85); extra = mix(extra, vec3(dot(extra, vec3(.3, .5, .2))) * vec3(.55, .30, .85), uBad.x * .85); if (bone == ${d.body} && is < .5) { float band = smoothstep(1.16, 1.19, vL.y) * (1. - smoothstep(1.72, 1.75, vL.y)); albedo = mix(albedo, vec3(.02, .014, .045), uBad.x * band); extra *= 1. - .9 * uBad.x * band; } }`:``}
  vec3 halfway = normalize(uKey + v), col = (albedo * shadeLight(vW, n) + extra + gloss * uKeyColor * pow(max(dot(n, halfway), 0.), tight) * .34) * open + uRimColor * edge * edge * ${e?`.60`:`.55`} * clamp(dot(n, uKey) * .75 + .5, 0., 1.);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`)(r===`hero`)}),L=.42,R=()=>({up:L,lean:0,turn:0,tip:0,tall:1,sway:[0,0],feet:[[.36,0,.08],[-.36,0,.08]],toes:[0,0],hands:[[1.72,.42,.42],[-1.72,.42,.42]],bend:[.18,.18],lids:[.22,.22],slant:.24,pupil:.4,gaze:[0,0],brows:[0,0],frown:[.28,.28],mouth:[.4,.6,.12,0],dizzy:0,pads:0,hat:[0,0],lie:0,over:0}),z=new Set([`dizzy`]);function B(e,t,n){for(let r in t){let i=z.has(r)?1:n;typeof t[r]==`number`?e[r]=e[r]+(t[r]-e[r])*i:V(e[r],t[r],i)}}function V(e,t,n){for(let r=0;r<t.length;r++)typeof t[r]==`number`?e[r]=e[r]+(t[r]-e[r])*n:V(e[r],t[r],n)}var H=1e-4,U=(e,t=0,n=1)=>Math.max(t,Math.min(n,e));function W(e,n=!1){let r=e.uBone.value,s=e.uBend.value,c=new t,l=new a,u=new i,p=new i,m=new i,h=new i,g=new i,_=new i,v=new i,y=new o,b=(e,t,n,i,a=0,o=0,s=0,d=1,f=d,m=d)=>r[e].compose(u.set(t,n,i),c.setFromEuler(l.set(a,o,s)),p.set(d,f,m)),x=(e,t,n,i,a,o=0,s=0,d=0,f=1,m=f,h=f)=>r[e].copy(t).multiply(y.compose(u.set(n,i,a),c.setFromEuler(l.set(o,s,d)),p.set(f,m,h))),S=(e,t,n,i,a,o)=>{g.copy(n).sub(i);let c=Math.max(.02,g.length());g.divideScalar(c),_.set(1,0,0).addScaledVector(g,-g.x),_.lengthSq()<.05&&_.set(0,0,1).addScaledVector(g,-g.z),_.normalize(),v.crossVectors(_,g),r[e].makeBasis(_,g.multiplyScalar(c),v).setPosition(n),s[t].set(a,0,o,0)};return{bones:r,pose:function(t,i){let a=1/Math.sqrt(Math.max(.2,t.tall));b(d.body,0,t.up,0,t.lean,t.turn,t.tip,a,t.tall,a);let o=r[d.body];e.uSway.value.set(t.sway[0],t.sway[1],+!!i[3],n||i[2]?0:1);let s=e=>{let n=(e/f)**2;return[t.sway[0]*n,0,t.sway[1]*n]},c=-2*t.sway[0]/f,l=2*t.sway[1]/f;for(let e of[0,1]){let r=e?-1:1,a=t.feet[e],u=t.hands[e];m.set(r*.22,.1,0).applyMatrix4(o),h.set(a[0],a[1]+.19,a[2]),b(e?d.footR:d.footL,h.x,h.y,h.z,t.toes[e],r*.22,0),S(d.legL+e,e,m,h,r*.05,.22*U(L-t.up+a[1]*1.4));let f=T(.6)[0],p=s(1.3);m.set(r*(f-.04)+p[0],1.3,p[2]).applyMatrix4(o),h.set(u[0],t.up+u[1]*t.tall,u[2]),S(d.armL+e,2+e,m,h,r*t.bend[e],0),g.copy(h).sub(m).normalize(),b(e?d.handR:d.handL,h.x,h.y,h.z,-Math.atan2(g.z,Math.max(.05,Math.abs(g.y))*(g.y>0?-1:1)),0,r*U(Math.asin(U(g.x*r,-1,1))*(g.y>.1?-1:1),-1.2,1.2));let _=s(1.42);x(e?d.eyeR:d.eyeL,o,r*.34+_[0],1.42,.535+_[2],l*.6+.12,r*.1,c*.6),x(e?d.browR:d.browL,o,r*.325+_[0],1.72+t.brows[e],.62+_[2],-.2,r*.12,r*t.frown[e]+c*.6);let v=s(1.6),y=i[1]?1:H;x(e?d.padR:d.padL,o,r*(n?1.14:1.2)+v[0],(n?1.56:1.62)+t.pads,-.04+v[2],0,0,r*-.1+r*t.pads*.8,y)}let u=s(2.1);x(d.helmet,o,u[0],2.16+t.hat[0],u[2]-.02,l*.7-.05,t.hat[1],c*.7+(n?0:.1),i[0]?1:H),x(d.shorts,o,0,0,0,0,0,0,i[2]&&!n?1:H),x(d.gum,o,0,.9,.5,0,0,0,H),n||r[d.cape].makeScale(H,H,H),e.uLook.value.x=t.dizzy,e.uLids.value.set(t.lids[0],t.lids[1],t.slant,0),e.uGaze.value.set(t.gaze[0],t.gaze[1],t.pupil,0),e.uMouth.value.set(t.mouth[0],t.mouth[1],t.mouth[2],t.mouth[3])}}}var G=(e,t=0,n=1)=>Math.max(t,Math.min(n,e)),K=e=>{let t=G(e);return t*t*(3-2*t)},q=Math.sin,J=e=>{let t=G(e);return 1-Math.exp(-6*t)*Math.cos(t*11)},Y=new Set([`pass`,`slide`,`rage`,`flying`]),X=.6;function Z(e,t,n,r=1){let i=t*1.9;for(let t of[0,1]){let a=i+t*Math.PI,o=Math.cos(a),s=Math.max(0,q(a));e.feet[t][2]+=o*.52*n,e.feet[t][1]=s*.4*n*r,e.toes[t]=-s*.6*n,e.hands[t]=[t?-1.45:1.45,.45,.35-o*.75*n]}e.tip=.13*q(i)*n,e.sway=[-.24*q(i-.7)*n,.1*n],e.up=L-.03+.12*Math.abs(q(i))*n,e.pads=.1*Math.abs(q(i-.6))*n,e.hat=[.05*Math.abs(q(i-.9))*n,0]}function Q(e,t,n,r){let i=R(),a=e.t,o=G(a/Math.max(.01,e.dur)),s=n%2?1:-1,c=q(t*2.6),l=G(Math.hypot(e.vel[0],e.vel[2])/3.5);switch(n%37<2&&(i.lids=[1,1]),i.tall=1+.015*c,i.pads=.03*c,i.sway=[.05*q(t*1.7),0],e.act){case`enter`:{let e=q(t*15);a<.35?Z(i,a*5,.8):(i.hands=[[.45+.5*Math.max(0,e),1,.95-.35*Math.max(0,e)],[-.45-.5*Math.max(0,-e),1,.95-.35*Math.max(0,-e)]],i.bend=[.5,.5],i.lean=-.14,i.mouth=[.44,.9,.85,0],i.pads=.1*Math.abs(e));break}case`strut`:Z(i,r,Math.max(l,.2),1.2),i.lean=-.08,i.hands[1]=[-1.5,1.25,.2],i.mouth=[.42,.9,.1,.3],i.lids=[.42,.42],i.slant=0;break;case`wind`:{let e=K(o*1.3);i.lean=-.26*e,i.turn=.45*e,i.tip=-.1*e,i.hands=[[1.35,1.25,.9],[-1.55,1.45+.25*e,-.75*e]],i.feet[0]=[.5,.55*e,.45*e],i.toes[0]=-.4*e,i.sway=[.1*e,-.25*e],i.lids=[.1,.55],i.mouth=[.34,.5,.05,.8],i.gaze=[0,.5];break}case`pass`:{let e=K(a/.16),t=K((a-.45)/.35);i.lean=.42*e*(1-t),i.turn=-.55*e*(1-t),i.hands=[[1.35,.5,-.4],[-.75,.75+.7*(1-t),1.45*(1-t*.6)]],i.feet=[[.5,0,.55],[-.46,.25*(1-t),-.55]],i.sway=[0,.3*e*(1-t)],i.gaze=[0,.7],i.lids=[.05,.05],i.slant=.05,i.frown=[0,0],i.mouth=[.42,1,.5+.2*s*t,0],i.pads=.12*q(G(a/.5)*6);break}case`watch`:{if(l>.15){Z(i,r,l,1.1),i.lean=.22,i.hands=[[1.15,1+.12*s,1],[-1.15,1-.12*s,1]],i.mouth=[.42,.3,.7,0],i.slant=.4,i.frown=[.5,.5];break}let e=q(t*8);i.up=L+.12*Math.abs(e),i.feet[0][1]=.25*Math.max(0,e),i.feet[1][1]=.25*Math.max(0,-e),i.tip=.1*e,i.sway=[-.18*e,0],i.pads=.1*Math.abs(e),i.hands=[[1.55,1.35+.35*e,.5],[-1.55,1.35-.35*e,.5]],i.mouth=[.4,-.2,.75+.2*s,0],i.lids=[.08,.08],i.frown=[.4,.4];break}case`shove`:{let e=K(a/.3),t=a*1.7%1;i.lean=.42*e,i.up=L-.08,i.feet=[[.5,0,.35],[-.46,.18*q(t*3.14),-.15-.55*t]],i.hands=[[1,.25,1.05],[-1,.25,1.05]],i.sway=[0,.22],i.lids=[.34,.34],i.slant=.55,i.frown=[.6,.6],i.gaze=[0,.4],i.mouth=[.36,-.3,.12+.1*s,0];break}case`slide`:i.lie=1.5,i.over=.86,i.hands=[[.9,2.4,.3],[-.9,2.4,.3]],i.feet=[[.5,.1,.2],[-.5,.1,-.1]],i.sway=[.08*s,-.35],i.mouth=[.44,.8,1,0],i.lids=[0,0],i.gaze=[0,.8];break;case`leap`:{let t=e.dur-a;if(t>X){let e=K(1-(t-X)/.6);i.up=L-.16*e,i.tall=1-.2*e,i.hands=[[1.4,.2,-.7*e],[-1.4,.2,-.7*e]],i.lean=.2*e,i.gaze=[0,.3],i.mouth=[.4,.9,.1,.4],i.slant=.4}else{let e=G(1-t/X);i.lie=1.5*K(e*1.25),i.over=.86*K(e),i.hands=[[1.7,1.7,.2],[-1.7,1.7,.2]],i.feet=[[.9,.1,0],[-.9,.1,0]],i.mouth=[.44,1,1,0],i.lids=[0,0],i.slant=0,i.gaze=[0,.8]}break}case`flat`:{let n=q(t*17),r=K((a-(e.dur-.35))/.35);i.lie=1.5*(1-r),i.over=.8*(1-r),i.tall=.94,i.hands=[[1.7,1.3+.3*n,.1],[-1.7,1.3-.3*n,.1]],i.feet=[[.5,.15,.45*n],[-.5,.15,-.45*n]],i.sway=[.1*n,-.45],i.mouth=[.32,-.7,.5,0],i.gaze=[0,.8],i.lids=[.05,.05],i.slant=-.2,i.frown=[-.3,-.3],i.pads=.05*s;break}case`rage`:{let n=K(a/.28),r=e.x.demo?0:K((o-.74)/.16),s=q(t*21);i.lie=-1.42*n*(1-r),i.over=.78*n*(1-r),r<.5?(i.hands=[[1.5,.9,.35+.65*Math.max(0,s)],[-1.5,.9,.35+.65*Math.max(0,-s)]],i.feet=[[.5,.1,.2+.55*Math.max(0,-s)],[-.5,.1,.2+.55*Math.max(0,s)]],i.sway=[.16*s,.1],i.mouth=[.44,-.8,1,0],i.lids=[.85,.85],i.slant=.5,i.frown=[.6,.6]):(i.hands=[[.42,.55,.95],[-.42,.55,.95]],i.gaze=[0,-.6],i.lids=[.1,.1],i.slant=-.3,i.frown=[-.5,-.5],i.mouth=[.22,-.9,.3,0],i.sway=[0,.18]);break}case`dizzy`:{let e=q(t*2.6),n=q(t*5.2);i.up=L-.1+.08*n,i.feet=[[.58,.05*Math.max(0,n),.2+.1*e],[-.58,.05*Math.max(0,-n),.2-.1*e]],i.hands=[[1.35,.55+.35*e,.4],[-1.35,.55-.35*e,.4]],i.tip=.14*e,i.lean=.1*q(t*1.9),i.turn=.25*q(t*1.3),i.sway=[.5*q(t*2.6+.9),.2*q(t*2.1)],i.dizzy=1,i.lids=[.04,.1],i.slant=-.1,i.frown=[-.35,.1],i.brows=[.06,.02],i.mouth=[.36,.1,.65,.7*e];break}case`carried`:case`flying`:{let t=e.act===`flying`?1:.6;i.hands=[[1.4,1+.5*t*s,.3],[-1.4,1-.5*t*s,.3]],i.feet=[[.5,.12+.14*s,.4*t*s],[-.5,.12-.14*s,-.4*t*s]],i.sway=[.35*s*t,.2],i.dizzy=1,i.lids=[.05,.05],i.frown=[-.4,-.4],i.mouth=[.38,-.4,.8,.3*s];break}case`jailed`:i.hands=[[.72,.95,.95],[-.72,.95,.95]],i.bend=[.35,.35],i.lids=[.18,.18],i.slant=-.45,i.frown=[-.55,-.55],i.brows=[.05,.05],i.mouth=[.24+.02*s,-1,.1,0],i.gaze=[.6*q(t*1.3),.25],i.pupil=.52,i.sway=[.16*q(t*1.4),.12]}return i}export{J as a,R as c,d,I as f,N as h,K as i,W as l,M as m,G as n,Q as o,P as p,q as r,L as s,Y as t,B as u};