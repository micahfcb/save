/** Sea-glass laboratory with printed bubbles and open mixing lanes. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { slimelabFixtures } from "./fixtures.ts";

const floor = /* glsl */ `
  float px=max(.016,length(fwidth(p))*.39);
  vec2 grid=p/vec2(3.02,2.57)+vec2(.14,.19);
  vec2 corner=abs(fract(grid+.5)-.5);
  float id=hash2d(floor(grid+.5));
  float seam=smoothstep(.471,.498+px*.152,max(corner.x,corner.y));
  float oxide=noise2d(p*1.56);
  float scuff=noise2d(vec2(p.x*13.5,p.y*5.43));
  vec3 c=mix(vec3(.120,.204,.240),vec3(.215,.315,.317),id*.55+.24);
  c*=.929+.105*scuff;
  c=mix(c,vec3(.075,.135,.172),seam*.68);

  float tray=length((p-vec2(0.,-.81))*vec2(.94,1.0));
  float epoxy=1.-smoothstep(10.14,10.29,tray);
  vec3 glass=mix(vec3(.118,.227,.235),vec3(.198,.294,.303),oxide*.61+.25);
  c=mix(c,glass,.66*epoxy);
  float edge=1.-smoothstep(.022,.059+px*.19,abs(tray-10.32));
  float rivet=1.-smoothstep(.018,.046+px*.18,abs(tray-10.63));
  float small=1.-smoothstep(.082,.133,abs(fract(atan(p.x,p.y+.81)*14.5+.5)-.5));
  c=mix(c,vec3(.401,.468,.420),edge*.75+rivet*small*.76);
  float soft=exp(-pow((p.x+6.18)/8.1,2.)-pow((p.y+4.16)/9.1,2.));
  float second=exp(-pow((p.x-5.57)/7.9,2.)-pow((p.y-2.91)/9.5,2.));
  c+=vec3(.113,.103,.054)*soft+vec3(.108,.059,.111)*second;

  // The printed bubbles live beside the working tray, away from mix indicators.
  vec2 paper=p/vec2(1.19,1.94)+vec2(.27,.16);
  paper.y+=.41*hash2d(vec2(floor(paper.x),0.));
  vec2 uv=fract(paper)-.5;
  float glyph=hash2d(floor(paper));
  vec2 bubbleOffset=uv-vec2(.11*(glyph-.5),.12*(glyph-.5));
  float body=length(bubbleOffset*vec2(1.0,1.18));
  float size=.133+.184*glyph;
  float ring=1.-smoothstep(.015,.040+px*.18,abs(body-size));
  float point=1.-smoothstep(.023,.054+px*.021,length(bubbleOffset-vec2(-size*.39,size*.5)));
  float limit=smoothstep(11.15,11.80,tray)*(1.-smoothstep(20.08,21.78,tray));
  float gain=.36+.41*oxide;
  c=mix(c,mix(vec3(.308,.398,.385),vec3(.471,.401,.441),glyph),ring*limit*gain);
  c=mix(c,vec3(.539,.547,.469),point*limit*gain*.82);
  c=mix(c,vec3(.072,.118,.164)+.056*oxide,smoothstep(20.66,22.2,r)*.62);
`;

const glass = /* glsl */ `
  float a=uv.x,h=uv.y;
  float dye=noise2d(vec2(a*5.29,h*23.8));
  float fine=noise2d(vec2(a*112.,h*182.));
  vec3 c=mix(vec3(.177,.258,.310),vec3(.078,.144,.236),smoothstep(.05,.73,h));
  c+=(dye-.5)*vec3(.055,.064,.081);
  c*=.933+.095*fine;
  float fest=a*2.82+.27;
  float q=abs(fract(fest+.5)-.5);
  float high=.355+.074*cos(fest*6.28318+.17);
  float window=(1.-smoothstep(.402,.423,q))*smoothstep(.08,.096,h)*(1.-smoothstep(-.008,.014,h-high));
  float glaze=1.-smoothstep(.045,.375,q);
  float c0=hash2d(vec2(floor(fest+.5),0.));
  vec3 panel=mix(vec3(.132,.260,.313),vec3(.194,.348,.346),c0);
  panel+=vec3(.152,.104,.106)*glaze*exp(-pow((h-.231)*5.5,2.));
  c=mix(c,panel,window*.80);
  float bar=1.-smoothstep(.007,.017,abs(q-.429));
  c=mix(c,vec3(.250,.360,.398),bar*(1.-smoothstep(.491,.533,h))*.67);
  float sill=1.-smoothstep(.006,.016,abs(h-.092));
  c=mix(c,vec3(.291,.402,.401),sill*.53);
  float arch=1.-smoothstep(.004,.013,abs(h-high-.016));
  c=mix(c,vec3(.369,.467,.462),arch*(1.-smoothstep(.405,.441,q))*.72);
  float shadow=1.-smoothstep(.044,.073,abs(h-(.224+.045*sin(a*5.82+.29))));
  float pipe=1.-smoothstep(.004,.013,abs(h-(.245+.045*sin(a*5.82+.29))));
  c=mix(c,vec3(.117,.198,.252),shadow*.48);
  c=mix(c,vec3(.533,.597,.454),pipe*.77);

  vec2 circles=vec2(a*7.8,h*10.3);
  circles.y+=.31*hash2d(vec2(floor(circles.x),.61));
  vec2 bubbleOffset=fract(circles)-.5;
  float seed=hash2d(floor(circles)+.71);
  float r0=.169+.162*seed;
  float r1=length(bubbleOffset*vec2(1.,.987));
  float bubble=(1.-smoothstep(.008,.042,abs(r1-r0)))*smoothstep(.259,.460,seed);
  float inner=(1.-smoothstep(.010,.048,length(bubbleOffset-vec2(-.087,.097))))*smoothstep(.259,.460,seed);
  float tint=window*.75+.16;
  c=mix(c,mix(vec3(.355,.529,.499),vec3(.582,.445,.502),seed),bubble*tint*.65);
  c=mix(c,vec3(.679,.729,.581),inner*tint*.53);
  float key=exp(-pow(sin((a-.16)*.46)*3.4,2.)-pow((h-.350)*4.3,2.));
  c+=vec3(.091,.054,.078)*key;
  float lower=1.-smoothstep(0.,.055,h);
  c=mix(c,vec3(.126,.226,.275),lower*.63);
`;

export const createWorld = arena({
  name: "Slime Lab",
  landscape: () => panorama("Slime Lab", floor, glass),
  furniture: slimelabFixtures,
  glow: .18,
  light() {
    look.uKey.value.set(-.49, .73, .47).normalize();
    look.uKeyColor.value.setRGB(1.24, 1.14, .92);
    look.uFillUp.value.setRGB(.40, .52, .64);
    look.uFillDown.value.setRGB(.27, .33, .42);
    look.uFront.value.setRGB(.39, .44, .45);
    look.uRimColor.value.setRGB(1.05, 1.18, 1.21);
    look.uHazeColor.value.setRGB(.40, .48, .53);
    look.uHazeKey.value.setRGB(.62, .56, .59);
    look.uHaze.value.set(.0056, 28, .39);
    look.uSkyLow.value.setRGB(.31, .44, .51);
    look.uSkyHigh.value.setRGB(.16, .26, .38);
    look.uShadeTint.value.setRGB(.91, .98, 1.09);
    look.uLightTint.value.setRGB(1.05, 1.03, .97);
    look.uGrade.value.set(1.037, 1.047, .155, 1);
    look.uShadeInk.value.set(.032, .054, .075, .078);
  },
});
