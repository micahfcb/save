/** Ink-blue assembly hall with hot lights and an unobstructed floor. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { packingFixtures } from "./fixtures.ts";

const floor = /* glsl */ `
  float px=max(.014,length(fwidth(p))*.38);
  vec2 tile=p/vec2(3.02,2.18)+vec2(.28,.06);
  float row=floor(tile.y);
  tile.x+=.5*mod(row,2.);
  vec2 q=abs(fract(tile+.5)-.5);
  float sheet=hash2d(floor(tile+.5));
  float scuff=noise2d(vec2(p.x*5.9,p.y*2.35));
  vec3 c=mix(vec3(.087,.145,.209),vec3(.160,.226,.285),sheet*.48+.35);
  c*=.933+.099*scuff;
  float seam=smoothstep(.474,.494+px*.16,max(q.x,q.y));
  c=mix(c,vec3(.061,.108,.164),seam*.78);
  float scratch=noise2d(vec2(p.x*17.9+p.y*3.8,p.y*19.));
  c*=.993+.032*scratch*(1.-smoothstep(.053,.149,px));

  float key=exp(-pow((p.x+5.1)/10.1,2.)-pow((p.y+4.8)/11.1,2.));
  float back=exp(-pow((p.x-9.7)/9.4,2.)-pow((p.y+10.4)/7.9,2.));
  float cool=exp(-pow((p.x-7.9)/13.5,2.)-pow((p.y-4.8)/13.9,2.));
  c+=vec3(.281,.150,.054)*key+vec3(.140,.078,.024)*back;
  c+=vec3(.005,.028,.051)*cool;

  // Stamped trim near the perimeter leaves the active belts as the only central arrows.
  float along=abs(p.x);
  float zLimit=1.-smoothstep(15.3,17.3,abs(p.y));
  float trim=1.-smoothstep(.022,.051+px*.22,abs(along-10.91));
  float fineTrim=1.-smoothstep(.012,.034+px*.22,abs(along-11.26));
  c=mix(c,vec3(.518,.408,.271),trim*.82*zLimit);
  c=mix(c,vec3(.428,.373,.300),fineTrim*.64*zLimit);
  float zBand=abs(abs(p.y)-16.42);
  float cross=(1.-smoothstep(.028,.057+px*.21,zBand))*smoothstep(10.92,11.15,along);
  c=mix(c,vec3(.400,.315,.220),cross*.72);
  float hatchStep=abs(fract((p.y+p.x*.66)*2.54+.5)-.5);
  float hatch=(1.-smoothstep(.106,.168+px*.28,hatchStep))*smoothstep(11.28,11.34,along)*(1.-smoothstep(11.78,11.84,along));
  c=mix(c,vec3(.466,.389,.263),hatch*zLimit*.70);
  float lane=(1.-smoothstep(.024,.054+px*.22,abs(r-21.32)));
  c=mix(c,vec3(.509,.377,.254),lane*.60);
  c=mix(c,vec3(.103,.177,.221)+vec3(.031,.034,.038)*scuff,.79*smoothstep(21.55,22.47,r));
`;

const hall = /* glsl */ `
  float a=uv.x, h=uv.y;
  float cells=a*2.41+.55;
  float cell=floor(cells);
  float panel=abs(fract(cells)-.5);
  float grit=noise2d(vec2(a*17.0,h*28.0));
  float fill=hash2d(vec2(cell,0.));
  vec3 c=mix(vec3(.112,.155,.210),vec3(.053,.092,.161),smoothstep(.00,.39,h));
  c*=.91+.116*grit;

  float foot=1.-smoothstep(.010,.041,h);
  c=mix(c,vec3(.144,.177,.202),foot*.70);
  float plinth=1.-smoothstep(.005,.016,abs(h-.035));
  c=mix(c,vec3(.339,.278,.214),plinth*.52);
  float sill=smoothstep(.024,.038,h)*(1.-smoothstep(.060,.070,h));
  c=mix(c,vec3(.120,.178,.215),sill*.86);

  float window=smoothstep(.045,.060,h)*(1.-smoothstep(.240,.257,h))*(1.-smoothstep(.401,.426,panel));
  float glow=(1.-smoothstep(.08,.485,panel))*exp(-pow((h-.17)*6.4,2.));
  vec3 glass=mix(vec3(.082,.156,.223),vec3(.156,.236,.297),fill);
  float warmth=pow(max(0.,cos((cell+.48)*1.33)*.5+.5),1.5);
  glass+=vec3(.404,.216,.079)*glow*(.34+.65*warmth);
  float frosting=1.-smoothstep(.039,.056,abs(h-.093));
  glass+=vec3(.081,.112,.133)*frosting*grit;
  c=mix(c,glass,window*.81);
  float mullion=smoothstep(.420,.474,panel)*(1.-smoothstep(.390,.418,h));
  c=mix(c,vec3(.065,.119,.175),mullion*.89);
  float beamHighlight=smoothstep(.432,.446,panel)*(1.-smoothstep(.449,.460,panel))*(1.-smoothstep(.366,.389,h));
  c=mix(c,vec3(.195,.226,.253),beamHighlight*.86);
  float inner=1.-smoothstep(.010,.024,abs(panel-.398));
  c=mix(c,vec3(.386,.356,.282),inner*window*.662);
  float divider=1.-smoothstep(.007,.021,abs(h-.154));
  c=mix(c,vec3(.173,.238,.272),divider*window*.92);
  float door=(1.-smoothstep(.085,.112,panel))*(1.-smoothstep(.081,.092,h));
  c=mix(c,vec3(.153,.210,.236),door*.71);

  float radius=length(vec2(panel*1.58,(h-.296)*1.30));
  float halos=exp(-radius*radius*57.);
  float core=(1.-smoothstep(.019,.037,panel))*(1.-smoothstep(.004,.012,abs(h-.291)));
  c+=vec3(.264,.109,.036)*halos*fill;
  c=mix(c,vec3(.863,.596,.319),core*.92);
  float ceiling=1.-smoothstep(.008,.020,abs(h-(.441-.092*cos(a*3.0))));
  float mesh=1.-smoothstep(.010,.022,abs(h-(.529+.106*sin(a*3.12))));
  c=mix(c,vec3(.099,.152,.220),ceiling*.88);
  c=mix(c,vec3(.121,.204,.259),mesh*.70);
  float n=abs(fract((a*13.8-h*25.)+.5)-.5);
  float hatch=(1.-smoothstep(.060,.128,n)) * smoothstep(.320,.44,h) * (1.-smoothstep(.705,.827,h));
  c*=1.-hatch*.125;
`;

export const createWorld = arena({
  name: "Robot Works",
  landscape: () => panorama("Robot Works", floor, hall),
  furniture: packingFixtures,
  glow: .14,
  light() {
    look.uKey.value.set(-.49, .73, .49).normalize();
    look.uKeyColor.value.setRGB(1.28, 1.07, .84);
    look.uFillUp.value.setRGB(.39, .48, .60);
    look.uFillDown.value.setRGB(.28, .32, .41);
    look.uFront.value.setRGB(.39, .40, .42);
    look.uRimColor.value.setRGB(1.11, 1.03, .87);
    look.uHazeColor.value.setRGB(.41, .47, .50);
    look.uHazeKey.value.setRGB(.67, .52, .37);
    look.uHaze.value.set(.0051, 28, .39);
    look.uSkyLow.value.setRGB(.35, .39, .41);
    look.uSkyHigh.value.setRGB(.16, .24, .34);
    look.uShadeTint.value.setRGB(.91, .97, 1.07);
    look.uLightTint.value.setRGB(1.07, 1.02, .95);
    look.uGrade.value.set(1.045, 1.058, .15, 1);
    look.uShadeInk.value.set(.032, .053, .071, .079);
  },
});
