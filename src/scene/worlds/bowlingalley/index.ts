/** Black velvet, lacquered lane boards, and painted neon that stays steady. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { furniture } from "./furniture.ts";

const lanes = /* glsl */ `
  vec3 c = vec3(.029,.020,.061);
  float px = max(.017, length(fwidth(p))*.33);
  float board = floor(p.x / .540);
  float maple = noise2d(vec2(p.x*11.1,p.y*.31))* .45 + hash2d(vec2(board,.77))*.55;
  float joins = smoothstep(.458,.492+px*.13,abs(fract(p.x/.54+.5)-.5));
  float grain = .5 + .5*sin(p.x*45. + .92*noise2d(p*vec2(7.98,.91)));
  float laneDepth = smoothstep(-19.,-16.,p.y)*(1. - smoothstep(15.,18.,p.y));
  float alley = (1. - smoothstep(8.8,10.6,abs(p.x))) * laneDepth;
  vec3 varnish = mix(vec3(.074,.043,.122),vec3(.141,.070,.162),maple*.55+.24);
  varnish *= (1. - .14*joins) * (.968+.066*grain);
  c = mix(c,varnish,alley);
  float edge = smoothstep(9.8,11.7,abs(p.x));
  float broad = 1. - smoothstep(.04,.087+px*.23,abs(abs(p.x)-10.56));
  float second = 1. - smoothstep(.039,.085+px*.23,abs(abs(p.x)-11.31));
  float green = 1. - smoothstep(.026,.068+px*.25,abs(abs(p.x)-12.09));
  float rose = .65*exp(-9.7*abs(abs(p.x)-10.56))+.54*exp(-8.1*abs(abs(p.x)-11.31));
  c += laneDepth*rose*vec3(.404,.044,.252);
  c = mix(c,vec3(.644,.120,.574),laneDepth*broad*.82);
  c = mix(c,vec3(.477,.103,.665),laneDepth*second*.81);
  c = mix(c,vec3(.470,.670,.081),laneDepth*green*.82);
  float mist = exp(-pow((p.x+.72)/4.7,2.)-pow((p.y+11.8)/6.45,2.));
  float blush = exp(-pow((p.x-5.7)/4.5,2.)-pow((p.y-4.1)/9.2,2.));
  c += vec3(.109,.046,.170)*mist + vec3(.084,.031,.072)*blush;
  float carpet = noise2d(p*14.0);
  float print = .5+.5*sin(p.x*1.5+sin(p.y*.77))*cos(p.y*1.71);
  c *= .90 + .11*carpet + .14*edge*print;
`;

const velvet = /* glsl */ `
  float a = uv.x, h = uv.y;
  float nap = noise2d(vec2(a*127.,h*167.));
  float puff = noise2d(vec2(a*11.1,h*26.2));
  vec3 c = mix(vec3(.024,.013,.055),vec3(.006,.006,.021),smoothstep(.07,.66,h));
  float glow1 = exp(-pow(sin((a+.77)*.5) * 5.7,2.)-pow((h-.208)*5.6,2.));
  float glow2 = exp(-pow(sin((a-.61)*.5) * 5.4,2.)-pow((h-.137)*6.3,2.));
  c += vec3(.220,.031,.225)*glow1*(.66+.29*puff);
  c += vec3(.090,.051,.250)*glow2*(.65+.28*puff);
  float panel = abs(fract(a*5.3+.5)-.5);
  float pleat = smoothstep(.32,.490,panel)*(1. - smoothstep(.19,.38,h));
  c *= 1. - .31*pleat;

  // Wide-swept bristle strokes follow the fixed neon crescents around the back wall.
  float guide=.092+.044*sin(a*4.2+.5)+.038*sin(a*7.2-.4);
  float arc=abs(h-guide);
  float arc2=abs(h-guide-.040-.012*sin(a*5.1));
  float arc3=abs(h-guide-.067-.012*sin(a*5.1));
  float xfade=.35+.65*smoothstep(-.45,.40,cos(a*3.1+.3));
  c += vec3(.375,.037,.222)*exp(-58.*arc)*xfade*.48;
  c += vec3(.111,.036,.294)*exp(-79.*arc2)*xfade*.57;
  c = mix(c,vec3(.701,.112,.464),(1. - smoothstep(.0013,.0042,arc))*.87*xfade);
  c = mix(c,vec3(.407,.206,.813),(1. - smoothstep(.0011,.0034,arc2))*.83*xfade);
  c = mix(c,vec3(.582,.753,.258),(1. - smoothstep(.0009,.0024,arc3))*.63*xfade);

  // Airbrushed four-point league insignia, with no signage text.
  float drift = cos(a * 3.8 + .27);
  vec2 d = abs(vec2(fract(a * 2.12 + .49)-.5,h-.268-.037*drift));
  float flare = pow(d.x*7.,.70) + pow(d.y*12.2,.70);
  float light = 1. - smoothstep(.43,.52,flare);
  c += vec3(.220,.073,.302)*exp(-3.2*flare);
  c = mix(c,vec3(.830,.534,.713),light*.87);
  c *= .879+.205*nap;
`;

export const createWorld=arena({
  name:"Bowling Alley",
  landscape:()=>panorama("Bowling Alley",lanes,velvet),
  furniture,
  glow:.21,
  light(){
    look.uKey.value.set(-.40,.78,.46).normalize();
    look.uKeyColor.value.setRGB(1.13,.94,1.12);
    look.uFillUp.value.setRGB(.37,.34,.59);
    look.uFillDown.value.setRGB(.18,.13,.28);
    look.uFront.value.setRGB(.31,.28,.39);
    look.uRimColor.value.setRGB(1.26,.70,1.37);
    look.uHazeColor.value.setRGB(.16,.086,.25);
    look.uHazeKey.value.setRGB(.30,.16,.39);
    look.uHaze.value.set(.005,30,.47);
    look.uSkyLow.value.setRGB(.19,.11,.30);
    look.uSkyHigh.value.setRGB(.07,.05,.14);
    look.uShadeTint.value.setRGB(.91,.83,1.10);
    look.uLightTint.value.setRGB(1.06,.98,1.04);
    look.uGrade.value.set(1.05,1.10,.14,1);
    look.uShadeInk.value.set(.040,.017,.077,.14);
  },
});
