/** Flannel hills and a warm nursery quilt with a quiet central play lane. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { nursery } from "./nursery.ts";

const flannel = /* glsl */ `
  float width = max(length(fwidth(p))*.31,.015);
  vec2 q = p * vec2(.231,.281) + vec2(.18,-.23);
  vec2 stitch = abs(fract(q + .5) - .5);
  float fabric = noise2d(p*.89)*.61 + noise2d(p*8.72)*.39;
  vec3 c = mix(vec3(.421,.327,.442),vec3(.602,.493,.536),fabric*.47+.28);
  float warp = abs(fract(p.x * 14.8 + .11 * sin(p.y*12.4)) - .5);
  float weft = abs(fract(p.y * 13.4 - .09 * sin(p.x*12.2)) - .5);
  float grain = (smoothstep(.352,.49,warp) + smoothstep(.362,.495,weft))*.5;
  c *= 1. - .069 * grain * (1. - smoothstep(.018,.09,width));

  float r0 = length(p*vec2(.95,1.0));
  float edge = smoothstep(11.5,15.0,r0);
  float tile = hash2d(floor(q+.5));
  vec3 pink = vec3(.634,.399,.453);
  vec3 sage = vec3(.379,.568,.532);
  vec3 blue = vec3(.384,.448,.606);
  vec3 panel = mix(pink,blue,smoothstep(.36,.62,tile));
  panel = mix(panel,sage,smoothstep(.66,.82,tile));
  panel *= .91 + .18 * fabric + .065 * sin(p.x*5.11)*sin(p.y*5.71);
  c = mix(c,panel,edge*.89);
  float vertical = smoothstep(.470,.486+width*.12,stitch.x) * (1. - smoothstep(.31,.421,fract(p.y*2.75)));
  float horizontal = smoothstep(.470,.486+width*.12,stitch.y) * (1. - smoothstep(.31,.421,fract(p.x*2.57)));
  c = mix(c,vec3(.855,.729,.574), max(vertical,horizontal)*edge*.62);
  float piping = 1. - smoothstep(.022,.056+width,abs(r0-21.84));
  c = mix(c,vec3(.769,.574,.527),.78*piping);
`;

const clothSky = /* glsl */ `
  float a=uv.x,h=uv.y;
  float fiber=noise2d(vec2(a*134.,h*160.));
  float lint=noise2d(vec2(a*12.8,h*25.1));
  vec3 c=mix(vec3(.768,.673,.651),vec3(.588,.620,.741),smoothstep(.03,.57,h));

  // A segmented linen rainbow tucked behind the soft horizon.
  vec2 arch=vec2((a+.79)*.87,h+.101);
  float r=length(arch);
  float top=smoothstep(.224,.232,r)*(1. - smoothstep(.277,.285,r));
  float mid=smoothstep(.174,.181,r)*(1. - smoothstep(.216,.223,r));
  float low=smoothstep(.118,.124,r)*(1. - smoothstep(.164,.171,r));
  c=mix(c,vec3(.788,.495,.518),.79*top);
  c=mix(c,vec3(.857,.659,.444),.76*mid);
  c=mix(c,vec3(.488,.660,.621),.75*low);
  float stitch=1. - smoothstep(.0025,.0055,abs(r-.254));
  stitch*=1. - smoothstep(.42,.64,fract(atan(arch.y,arch.x)*18.2));
  c=mix(c,vec3(.962,.838,.679),.63*stitch);

  float far=.107+.046*sin(a*4.3+.71)+.038*cos(a*6.9);
  far+=.103*exp(-pow(sin((a-.63)*.5)*5.3,2.));
  float y0=h-far;
  vec3 blue=mix(vec3(.377,.416,.578),vec3(.473,.486,.631),lint);
  c=mix(c,blue,1. - smoothstep(-.003,.006,y0));
  float seam=1. - smoothstep(.002,.005,abs(y0+.014));
  seam*=1. - smoothstep(.46,.61,fract(a*37.4));
  c=mix(c,vec3(.767,.717,.741),.61*seam);

  float near=.018+.047*sin(a*5.1-.62)+.023*cos(a*9.6+.42);
  float y1=h-near, d=1. - smoothstep(-.004,.005,y1);
  vec3 sage=mix(vec3(.335,.466,.498),vec3(.458,.578,.568),lint);
  float plaid=sin(a*79.5+1.2)*sin(h*123.);
  c=mix(c,sage*(1. + .044*plaid),d);
  c*=.956+.083*fiber;
`;

export const createWorld=arena({
  name:"Quilt Land",
  landscape:()=>panorama("Quilt Land",flannel,clothSky),
  furniture:nursery,
  glow:.14,
  light(){
    look.uKey.value.set(-.43,.81,.39).normalize();
    look.uKeyColor.value.setRGB(1.17,1.05,.92);
    look.uFillUp.value.setRGB(.47,.55,.67);
    look.uFillDown.value.setRGB(.33,.27,.37);
    look.uFront.value.setRGB(.42,.39,.46);
    look.uRimColor.value.setRGB(1.14,1.03,1.20);
    look.uHazeColor.value.setRGB(.55,.54,.66);
    look.uHazeKey.value.setRGB(.78,.65,.62);
    look.uHaze.value.set(.005,29,.37);
    look.uSkyLow.value.setRGB(.80,.68,.66);
    look.uSkyHigh.value.setRGB(.56,.62,.76);
    look.uShadeTint.value.setRGB(.95,.94,1.08);
    look.uLightTint.value.setRGB(1.06,1.01,.95);
    look.uGrade.value.set(1.04,1.03,.11,1);
    look.uShadeInk.value.set(.057,.035,.075,.045);
  },
});
