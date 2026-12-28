/** An open pop-up storybook with a cloud floor and a paper beanstalk above it. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { toys } from "./toys.ts";

const sheets = /* glsl */ `
  float az = atan(p.y,p.x);
  float puff = 22.15 + .42*cos(az*12.0) + .29*cos(az*17.0+2.14);
  float border = 1.-smoothstep(puff+.11,puff+.36,r);
  float fiber = noise2d(p*vec2(13.3,15.7));
  float wash = noise2d(p*.145+2.05);
  float soft = noise2d(p*.32+vec2(7.,4.));
  vec3 cloud = mix(vec3(.247,.372,.518),vec3(.413,.500,.586),wash*.66);
  vec3 paper = mix(vec3(.340,.478,.595),vec3(.667,.675,.624),wash*.54+.24);
  paper += vec3(.033,.033,.026)*(fiber-.59);
  float pageCurl = exp(-abs(p.x)*.43)*(.74+.26*soft);
  paper -= vec3(.086,.067,.040)*pageCurl;
  paper *= .97+.055*soft;
  vec3 c = mix(cloud,paper,border);
  // The cloud on the centre spread has a hand-cut edge and a sewn outline.
  vec2 inset=(p-vec2(0.,-.45))*vec2(.74,1.);
  float angle=atan(inset.y,inset.x+.0001);
  float arc=length(inset)-6.14-.25*sin(angle*10.)-.19*cos(angle*14.);
  float edge=max(.036,fwidth(arc)*.72);
  vec3 dye=vec3(.11,.322,.439)+.032*soft;
  c=mix(c,dye,.64*(1.-smoothstep(.05,.12,arc)));
  c=mix(c,paper*.853,.94*(1.-smoothstep(-edge,edge,arc+.24)));
  float cotton=1.-smoothstep(.042,.042+edge,abs(arc+.51));
  float thread=1.-smoothstep(.29,.39,abs(fract(angle*14.)-.5));
  c=mix(c,vec3(.155,.287,.398),cotton*thread*.82);
  float spine=1.-smoothstep(.032,.032+edge,abs(p.x));
  c*=1.-.113*spine;
  float plies = min(abs(r-puff+.435),abs(r-puff+.712));
  float lip = 1.-smoothstep(.034,.078+fwidth(r)*.64,plies);
  c = mix(c,vec3(.71,.498,.384),lip*.59);
  float dash = 1.-smoothstep(.22,.32,abs(fract(az*20.7)-.5));
  float stitch = (1.-smoothstep(.030,.068+fwidth(r)*.64,abs(r-puff+1.075)))*dash;
  c = mix(c,vec3(.80,.677,.493),stitch*.76);
  float outside = (1.-smoothstep(.020,.053+fwidth(r)*.69,abs(r-puff-.253)));
  c = mix(c,vec3(.274,.298,.438),outside*.64);
`;

const bookSky = /* glsl */ `
  float a = uv.x, h = uv.y;
  float grain = noise2d(uv*vec2(73.,142.));
  float lowCloud = noise2d(vec2(a*3.3,h*6.1));
  vec3 c = mix(vec3(.455,.580,.687),vec3(.164,.372,.586),smoothstep(-.19,.74,h));
  c += vec3(.095,.069,.043)*(lowCloud-.41);
  float sunny = length(vec2((a+.52)*.86,h-.389));
  c += vec3(.064,.045,.031)*exp(-sunny*8.6);

  // The cloud banks have broad rims, like layered pieces of paper.
  for (int layer=0; layer<2; layer++) {
    float k = float(layer);
    float strip = a*(1.89+k*.53)+k*.72+.15;
    float offset = hash2d(vec2(floor(strip),4.3+k));
    vec2 q = vec2(fract(strip)-.50, h-(.143-k*.204+(.107-k*.052)*offset));
    float large = length((q-vec2(.021,.02))*vec2(1.08,2.13))-(.266-k*.023);
    float left = length((q+vec2(.224,.036))*vec2(1.03,1.96))-(.205-k*.012);
    float right = length((q-vec2(.237,-.053))*vec2(1.04,2.08))-.203;
    float cloudEdge = max(min(large,min(left,right)),-q.y-.093);
    float top = 1.-smoothstep(-.006,.005,cloudEdge);
    float bottom = 1.-smoothstep(-.026,-.013,cloudEdge+q.y*.31);
    vec3 papery = mix(vec3(.649,.682,.709),vec3(.841,.819,.744),smoothstep(-.08,.09,q.y));
    vec3 shadow = mix(vec3(.365,.480,.625),vec3(.579,.658,.724),k);
    c = mix(c,shadow,bottom*.68);
    c = mix(c,papery,top*(.79+.17*k));
  }

  vec2 puffP = vec2(a*3.2+.47,h*3.04-.97);
  vec2 puff = fract(puffP)-vec2(.5,.44);
  float paperPuff = min(length((puff-vec2(.03,.10))*vec2(1.1,2.1))-.20,
    length((puff+vec2(.111,.022))*vec2(1.0,2.5))-.19);
  paperPuff = min(paperPuff,length((puff-vec2(.18,.007))*vec2(1.0,2.9))-.141);
  float puffs = (1.-smoothstep(-.012,.009,paperPuff))*step(.36,hash2d(floor(puffP)));
  puffs *= smoothstep(.24,.32,h)*(1.-smoothstep(.73,.82,h));
  c = mix(c,vec3(.776,.807,.792),puffs*.68);

  // A folded stem rises out of the lower cloud, with alternating paper leaves.
  float center = .59 - .26*h + .095*sin(h*6.8+.82);
  float stemX = a-center;
  float stem = 1.-smoothstep(.023,.032,abs(stemX));
  float pageFold = 1.-smoothstep(.020,.029,abs(stemX-.029));
  float stemH = smoothstep(-.07,.095,h)*(1.-smoothstep(.89,.973,h));
  c = mix(c,vec3(.251,.430,.420),pageFold*stemH*.73);
  c = mix(c,vec3(.296,.551,.316),stem*stemH*.76);
  float leafRow = floor(h*6.15+.49);
  float side = mod(leafRow,2.)*2.-1.;
  vec2 q = vec2(stemX*side-.117,fract(h*6.15+.49)-.53);
  q.y -= .86*q.x;
  float leafShape = abs(q.x)*4.82+abs(q.y)*2.17+q.y*q.y*.87;
  float paperLeaf = (1.-smoothstep(.56,.635,leafShape))*stemH;
  vec3 leafInk = mix(vec3(.229,.445,.317),vec3(.455,.635,.333),smoothstep(-.025,.068,q.y));
  c = mix(c,leafInk,paperLeaf*.91);
  float vein = (1.-smoothstep(.019,.048,abs(q.y)))*paperLeaf;
  c = mix(c,vec3(.576,.688,.406),vein*.85);
  c *= .942 + .117*grain;
`;

export const createWorld = arena({
  name: "Bean Stalk",
  landscape: () => panorama("Bean Stalk", sheets, bookSky),
  furniture: toys,
  glow: .17,
  light() {
    look.uKey.value.set(-.49, .76, .48).normalize();
    look.uKeyColor.value.setRGB(1.34, 1.197, .997);
    look.uFillUp.value.setRGB(.32, .40, .51);
    look.uFillDown.value.setRGB(.195, .235, .335);
    look.uFront.value.setRGB(.32, .325, .38);
    look.uRimColor.value.setRGB(1.26, 1.10, .91);
    look.uHazeColor.value.setRGB(.37, .474, .597);
    look.uHazeKey.value.setRGB(.57, .52, .42);
    look.uHaze.value.set(.0064, 26, .29);
    look.uSkyLow.value.set("#99bada");
    look.uSkyHigh.value.set("#739bc7");
    look.uShadeTint.value.setRGB(.93, .97, 1.10);
    look.uLightTint.value.setRGB(1.050, 1.012, .947);
    look.uGrade.value.set(1.08, 1.075, .24, 1);
    look.uShadeInk.value.set(.045, .055, .11, .035);
  },
});
