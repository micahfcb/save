import{B as e,R as a,St as n,Xt as r,zt as i}from"./scene-0nP_afjM.js";import{t}from"./shape-9HDSyhhr.js";import{d,l,o}from"./stuff-CQ7HXuh5.js";var s=`
#define SHADE_FRAGMENT
${a}
varying vec3 vW, vN; varying vec2 vM; varying float vKind; uniform vec4 uJet, uPower;
float wHash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
/** Closed round the jet: x counts in whole steps of \`round\`. */
float wNoise(vec2 p, float round_) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); float a = mod(i.x, round_), b = mod(i.x + 1., round_); return mix(mix(wHash(vec2(a, i.y)), wHash(vec2(b, i.y)), f.x), mix(wHash(vec2(a, i.y + 1.)), wHash(vec2(b, i.y + 1.)), f.x), f.y); }
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; float face = max(dot(n, v), 0.), a; vec3 c;
  if (vKind < .5) {
    float run = vM.y * uPower.x * 1.5 - uTime * 21., s = wNoise(vec2(vM.x * 7., run * .55), 7.) * .6 + wNoise(vec2(vM.x * 13., run * 1.3), 13.) * .4, white = smoothstep(.52, .72, s + vM.y * .10); c = mix(vec3(.05, .34, .95), vec3(.30, .72, 1.25), s); c = mix(c, vec3(1.25, 1.4, 1.5), white * .85 + pow(1. - face, 3.) * .35); a = mix(.92, .72, vM.y) * (1. - smoothstep(.90, 1., vM.y) * smoothstep(.25, .6, s));
  } else {
    // Foam: a crown that opens upward and tears.
    float s = wNoise(vec2(vM.x * 11., vM.y * 2.2 - uTime * 5.), 11.) * .65 + wNoise(vec2(vM.x * 23., vM.y * 5. - uTime * 9.), 23.) * .35; a = smoothstep(vM.y * .85, vM.y * .85 + .16, s) * .85 * (1. - smoothstep(.75, 1., vM.y)); c = mix(vec3(.35, .75, 1.2), vec3(1.3, 1.45, 1.55), smoothstep(.45, .75, s));
  }
  a *= uPower.y; if (a < .01) discard; c *= .72 + .3 * dot(shadeLight(vW, n), vec3(.33)); gl_FragColor = shadeBlend(vec4(c * a, a), vW);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,u=`
uniform float uTime; uniform vec4 uJet, uPower; attribute vec2 aMeter, aKind; varying vec3 vW, vN; varying vec2 vM; varying float vKind;
void main() {
  vM = aMeter; vKind = aKind.x; float s = sin(uJet.w), c = -cos(uJet.w), v = aMeter.y, long_ = uPower.x; vec3 go = vec3(s, 0., c), side = vec3(-c, 0., s), p = position, w;
  float arc = v * (1. - v) * 4. * .055 * long_, end = mix(uJet.y, max(.35, uJet.y - .32), v * v);
  if (vKind < .5) { float r = (.105 + .26 * pow(v, 1.25) * min(1., long_ / 5.)) * (1. + .10 * sin(v * long_ * 3.4 - uTime * 26. + p.x * 2.)); w = vec3(uJet.x, end + arc, uJet.z) + go * v * long_ + (side * p.x + vec3(0., p.y, 0.)) * r; vN = side * p.x + vec3(0., p.y, 0.); }
  else { float k = uPower.z, r = (.30 + .95 * v) * (.75 + .4 * k); w = vec3(uJet.x, max(.35, uJet.y - .32), uJet.z) + go * (long_ - .10 - .45 * v * k) + (side * p.x + vec3(0., p.y, 0.)) * r; vN = normalize(side * p.x + vec3(0., p.y, 0.) - go * .7); }
  vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
}`;function c(a){let c=new t,f=a?8:14;c.surface(f,a?10:18,(e,a)=>({p:[Math.cos(e*6.2832),Math.sin(e*6.2832),0],m:[e,a]}),{is:0,dye:[1,1,1]}),c.surface(a?10:18,4,(e,a)=>({p:[Math.cos(e*6.2832),Math.sin(e*6.2832),0],m:[e,a]}),{is:1,dye:[1,1,1]});let p=new r(0,1,0,0),m=new r(1,0,0,0),h=c.done(),g=new i({name:`water`,transparent:!0,depthWrite:!1,premultipliedAlpha:!0,side:2,uniforms:{...e,uJet:{value:p},uPower:{value:m}},vertexShader:u,fragmentShader:s}),_=new n(h,g);_.name=`water`,_.frustumCulled=!1,_.renderOrder=4;let v=d(a?46:110,a),y=0,b=0;return{meshes:[_,v.mesh],jet(e,a,n,r){p.set(e[0],e[1],e[2],a),m.x=Math.max(.1,n),m.z+=((r?1:.35)-m.z)*.2,y=2},burst(e,a,n){v.burst(e,Math.ceil(a*.6),n,l),v.burst(e,Math.floor(a*.4),n,o)},frame(e){if(y=Math.max(0,y-1),m.y+=(+!!y-m.y)*Math.min(1,e*(y?22:12)),_.visible=m.y>.01,y){let n=Math.sin(p.w),r=-Math.cos(p.w),i=v.roll;for(b+=e*(a?34:80);b>1;){b--;let e=i()<.72,a=e?m.x-.2:m.x*i(),t=i()*6.283,d=.8+i()*2.4,s=e?-2.2:5;v.fly(p.x+n*a,Math.max(.2,e?p.y-.3:p.y+.2),p.z+r*a,Math.sin(t)*d+n*s,1.4+i()*3.6,Math.cos(t)*d+r*s,i()<.6?l:o)}}v.frame(e)},reset(){v.reset(),y=0,m.y=0},dispose(){h.dispose(),g.dispose(),v.dispose()}}}export{c as t};