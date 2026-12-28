import{r as e}from"./shape-9HDSyhhr.js";function t(e,t,n,r,i,a,o=.06,s=r*1.4){let c=t/2,l=n/2,u=Math.min(t,n)*o,d=o?[[-c+u,-l],[c-u*.91,-l],[c,-l+u],[c,l-u*.79],[c-u,l],[-c+u*.76,l],[-c,l-u],[-c,-l+u*.84]]:[[-c,-l],[c,-l],[c,l],[-c,l]];for(let t=0;t<d.length;t++){let[n,i]=d[t],[o,c]=d[(t+1)%d.length],l=Math.max(1,Math.round(Math.hypot(o-n,c-i)/s));e.surface(1,1,(e,t)=>({p:[n+(o-n)*e,i+(c-i)*e,(t-.5)*r],m:[l*e,t]}),a)}for(let t of[-1,1])for(let[n,a,s,c]of o?[[0,1,2,7],[7,2,3,6],[6,3,4,5]]:[[0,1,2,3]])e.surface(1,1,(e,i)=>{let o=(t,n,r)=>d[t][r]*(1-e)+d[n][r]*e,l=e=>o(n,a,e)*(1-i)+o(c,s,e)*i,u=l(0),f=l(1);return{p:[u,f,t*r*.5],m:[u,f]}},i)}function n(e,t,n,r,i=!1){e.surface(i?8:1,1,(e,r)=>{let a=i?.055*Math.sin(e*23.5)+.032*Math.sin(e*39.2+r*3):0;return{p:[t*(e-.5),n*(r-.5+a),0],m:[e,r]}},r,[0,0,-1])}function r(e,t,n,r,i,a,o,s=0){let c=o?4:6,l=o?10:16;for(let o=0;o<c;o++){let u=e=>e>=c?0:t*(1-e/c)**.76,d=u(o),f=u(o+1),p=Math.round(5.2*d*c/n);for(let t of[!0,!1])e.surface(l,1,(e,i)=>{let a=2*Math.PI*e,l=(t?d:d+(f-d)*i)*(1+.071*Math.sin(a*3+r)+.044*Math.sin(a*5+r*2)),u=(o+(t?i:1))/c,m=Math.cos(a)*l,h=Math.sin(a)*l+s*u*u;return{p:[m,n*u,h],m:t?[e*p,i]:[m,h]}},t?a:i)}}var i=`
const vec3 liner=vec3(.84,.543,.248), cutInk=vec3(.043,.022,.029);
vec3 fibre(vec3 color, vec2 p) {
  // Unpainted flecks and the pressure marks from the ribs beneath the liner.
  float scaled = max(fwidth(p.x),fwidth(p.y));
  float ridge = sin(p.x*31.4+p.y*.47)*(.073-.052*smoothstep(.04,.19,scaled));
  float body = siteNoise(vec2(p.x*4.3,p.y*13.7));
  float strands = siteHash(floor(p*vec2(93.,54.)));
  float rough = 1.-smoothstep(.018,.079,scaled);
  vec3 c = color*(.876+.22*body+ridge+(strands-.5)*.26*rough);
  return mix(c,liner,smoothstep(.963,.998,strands)*.127*rough);
}
vec3 cutEdge(vec2 p) {
  // Liners sandwich a thin paper S. Dark air pockets separate the folds.
  float px=max(fwidth(p.x),.001), py=max(fwidth(p.y),.001);
  float y=abs(p.y-.5), core=abs(p.y-.5-.352*cos(p.x*6.283));
  float cover=smoothstep(.335-py*.55,.369+py*.55,y);
  float fan=1.-smoothstep(.064,.109+.39*px,core);
  vec3 edge=mix(vec3(.097,.04,.022),vec3(.9,.47,.18),fan);
  edge=mix(edge,vec3(.33,.153,.047),smoothstep(.22,.72,px));
  return mix(edge,liner,cover);
}
vec3 foldedStripe(vec2 uv,vec3 paper) {
  float k=uv.x+uv.y;
  float edge=abs(fract(k)-.5);
  float px=min(.19,fwidth(k)*.44+.01);
  float stripe=smoothstep(.25-px,.25+px,edge);
  return mix(paper,cutInk,stripe);
}
float inkBox(vec2 p,vec2 halfSize) {
  return 1.-smoothstep(-.006,.009,max(abs(p.x)-halfSize.x,abs(p.y)-halfSize.y));
}
/** Printed on the parcel itself. Twin "this way up" arrows, keep-dry
 * umbrella, and a crooked cream shipping label with a bar code. */
vec3 parcelInk(vec2 uv,float which,vec3 kraft) {
  vec2 p=uv-.5, q=vec2(abs(p.x)-.188,p.y);
  float border=1.-inkBox(p,vec2(.449));
  float mark=0.;
  vec3 printer=vec3(.036,.028,.068);
  if (which<.5) {
    float cap=step(.105,p.y)*step(abs(q.x),.17-.72*(p.y-.10));
    mark=max(cap,inkBox(q+vec2(0.,.048),vec2(.061,.213)));
    mark=max(mark,inkBox(p+vec2(0.,.324),vec2(.352,.031)));
  } else if (which<1.5) {
    float canopy=step(length(p*vec2(1.,1.12)),.38)*step(.055*cos(p.x*24.),p.y);
    float handle=step(abs(length(p+vec2(.103,.219))-.103),.032)*step(p.y,-.21);
    mark=max(max(canopy,handle),inkBox(p+vec2(0.,.083),vec2(.034,.145)));
  } else {
    float bar=step(.42,siteHash(vec2(floor(uv.x*33.),3.)));
    mark=bar*inkBox(p-vec2(0.,.105),vec2(.44,.228));
    mark+=inkBox(p+vec2(.09,.225),vec2(.34,.044))+inkBox(p+vec2(.19,.347),vec2(.24,.035));
    border=0.;
  }
  return mix(kraft,printer,max(border,mark)*(.88+.12*siteNoise(uv*29.)));
}
`,a=Math.hypot(-.62,.62,-.42),o=[-.62/a,.62/a,-.42/a],s=27.5,c=e(`#2fae9f`),l=e(`#6c4fa8`),u=e(`#f3e6c8`),d=e(`#5f9fd6`),f=e(`#7fb35a`),p=e(`#e3b84a`),m=e(`#d98aa6`),h=e(`#3a3350`);e(`#5df0c0`);var g=e(`#a9b4cc`),_=e(`#d8a870`),v=e(`#9c6d48`),y=e(`#e6c592`),b=`
float siteHash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float siteNoise(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(siteHash(i), siteHash(i + vec2(1., 0.)), f.x), mix(siteHash(i + vec2(0., 1.)), siteHash(i + 1.), f.x), f.y); }`,x=`
${b}
vec3 eveningAt(vec3 d) {
  float flat_ = max(length(d.xz), .12), h = d.y / flat_, a = atan(d.x, -d.z); float sun = max(dot(d, normalize(vec3(-.62, .20, -.76))), 0.);
  vec3 c = mix(vec3(1., .682, .39), vec3(.307, .593, .79), smoothstep(.0, .30, h)); c = mix(c, vec3(.099, .356, .67), smoothstep(.18, .75, h)); c = mix(c, vec3(.06, .09, .33), smoothstep(.7, 2.6, h));
  c += vec3(1.0, .52, .18) * (pow(sun, 6.) * .26 + pow(sun, 40.) * .5); c = mix(c, vec3(1.9, 1.55, .98), smoothstep(.9945, .9955, sun));
  // A single, ragged cloud silhouette with the offset shadow of the cutout.
  float cx=fract(a*2.546+.041)-.5;
  float cy=h-.422-.059*sin(floor(a*2.546+.041)*1.76);
  float arc=max(.177-2.6*cx*cx,max(.056-2.4*pow(abs(cx-.198),2.),.085-2.*pow(abs(cx+.191),2.)));
  arc+=.005*sin(cx*84.);
  float cloud=max(cy-arc,-.054-cy);
  c=mix(c,vec3(.316,.309,.473),1.-smoothstep(.006,.01,cloud));
  c=mix(c,vec3(1.17,.937,.716),1.-smoothstep(-.012,-.009,cloud));
  c*=.957+.063*siteNoise(vec2(a*41.,h*87.));
  // Two rows of dunes with toy houses and cranes on them, cut out of the haze.
  for (int k = 0; k < 2; k++) {
    float n = k == 0 ? 52. : 34., x = (a / 6.2832 + .5) * n, id = floor(x), s = siteHash(vec2(id, float(k) * 9. + 2.)), hill = (k == 0 ? .12 : .035) + .05 * sin(a * (k == 0 ? 5. : 7.) + float(k) * 2.) + .02 * sin(a * 17.), at = fract(x) - .5;
    float house = step(abs(at), .36) * (s > .45 ? .05 + .13 * s : 0.), crane = s < .16 ? max(step(abs(at), .035) * .34, step(abs(at - .12), .40) * step(.30, h - hill + .02) * .345) : 0., high = hill + max(house, crane), in_ = 1. - smoothstep(high - .004, high + .004, h);
    vec3 wall = mix(vec3(.236, .281, .442), vec3(.175, .192, .313), float(k)); wall *= .9 + .25 * s * step(hill, h); vec2 cell = vec2(x * 7., h * 42.); wall += vec3(.62, .40, .14) * step(.66, siteHash(floor(cell) + 3.)) * step(abs(fract(cell.x) - .5), .26) * step(abs(fract(cell.y) - .5), .28) * step(hill + .01, h) * (1. - smoothstep(.35, 1., fwidth(cell.y))) * .8;
    c = mix(c, wall, in_);
  }
  return mix(c, vec3(.46, .27, .28), 1. - smoothstep(-.35, -.01, h));
}`;export{i as _,o as a,n as b,b as c,s as d,m as f,c as g,g as h,h as i,l,d as m,v as n,f as o,y as p,x as r,p as s,u as t,_ as u,t as v,r as y};