/** Dusty pools of light and inked canvas at the Tiny Circus. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { circusFixtures } from "./fixtures.ts";

const floor = /* glsl */ `
  float px=max(.016,length(fwidth(p))*.39);
  float fibre=noise2d(vec2(p.x*10.9+p.y*2.36,p.y*22.6));
  float dust=noise2d(p*24.9);
  float sweep=noise2d(vec2(p.x*1.32+p.y*.42,p.y*.74));
  vec3 c=mix(vec3(.234,.152,.119),vec3(.339,.251,.196),sweep*.51+.29);
  c*=.912+.105*fibre+.069*dust*(1.-smoothstep(.026,.159,px));

  float pool=exp(-pow((p.x+2.61)/6.23,2.)-pow((p.y-1.31)/7.83,2.));
  float pool2=exp(-pow((p.x-4.43)/6.98,2.)-pow((p.y+5.47)/7.75,2.));
  float pin=exp(-pow((p.x+.05)/10.11,2.)-pow((p.y-.52)/9.10,2.));
  c+=vec3(.133,.078,.031)*pool+vec3(.104,.064,.033)*pool2;
  c+=vec3(.021,.016,.010)*pin;

  float circ=length((p-vec2(0.,-.15))*vec2(.934,1.039));
  float edge=1.-smoothstep(.036,.082+px*.17,abs(circ-10.49));
  float r2=1.-smoothstep(.024,.057+px*.19,abs(circ-10.81));
  c=mix(c,vec3(.410,.277,.211),edge*.81);
  c=mix(c,vec3(.453,.320,.242),r2*.60);
  float saw=smoothstep(10.5,11.44,circ);
  c=mix(c,vec3(.170,.178,.194)+vec3(.084,.053,.041)*fibre,.64*saw);
  float grain=1.-smoothstep(.054,.157+px*.2,abs(fract((p.y*.85-p.x)*2.42+.5)-.5));
  c*=1.-grain* .103*saw;
  float seam=1.-smoothstep(.021,.057+px*.22,abs(r-19.45));
  float dash=1.-smoothstep(.185,.251,abs(fract(atan(p.x,p.y)*20.+.5)-.5));
  c=mix(c,vec3(.475,.331,.261),seam*dash*.691);
  float path=(1.-smoothstep(1.82,1.98,abs(p.x)))*smoothstep(10.86,11.36,p.y)*(1.-smoothstep(16.7,18.8,p.y));
  c=mix(c,vec3(.311,.158,.171)+.023*grain,.70*path);
  c=mix(c,vec3(.130,.156,.192)+vec3(.052,.034,.032)*fibre,smoothstep(19.57,21.53,r)*.67);
`;

const tent = /* glsl */ `
  float a=uv.x,h=uv.y;
  float canvas=noise2d(vec2(a*10.3,h*40.2));
  float fibre=noise2d(vec2(a*77.8,h*201.3));
  float stripe=a*5.21+.29+.38*h;
  float fold=.746+.232*pow(abs(sin(stripe*3.14159)),.46);
  float red=smoothstep(.07,.12,fract(stripe))*(1.-smoothstep(.520,.572,fract(stripe)));
  vec3 c=mix(vec3(.447,.343,.283),vec3(.349,.174,.190),red);
  c*=fold*(.855+.105*canvas+.104*fibre);
  float sweep=abs(fract(stripe+.5)-.5);
  float stitch=1.-smoothstep(.012,.027,sweep);
  float dash=1.-smoothstep(.312,.384,abs(fract(h*97.2+.5)-.5));
  c=mix(c,vec3(.590,.399,.287),stitch*dash*.34);
  c=mix(vec3(.215,.206,.246),c,smoothstep(-.020,.166,h));
  float lower=1.-smoothstep(.000,.022,h-.074);
  c=mix(c,vec3(.163,.160,.203),lower*.70);
  float bench=abs(fract(h*53.1+.5)-.5);
  float b=1.-smoothstep(.028,.072,bench);
  c=mix(c,vec3(.202,.196,.238),b*lower*.62);

  float fest=a*3.39+.06;
  float festY=.162+.036*cos(fest*6.28318);
  float wire=1.-smoothstep(.002,.004,abs(h-festY));
  c=mix(c,vec3(.610,.460,.364),wire*.482);
  float flagX=fract(fest*9.0);
  float flagY=(festY-h)/.039;
  float penn=(1.-smoothstep(.019,.065,abs(flagX-.5)+flagY*.46-.419))*step(0.,flagY)*(1.-smoothstep(.739,.866,flagY));
  float pick = mod(floor(fest*9.0),3.);
  vec3 banner=mix(vec3(.574,.271,.260),vec3(.695,.494,.325),step(.5,pick));
  banner=mix(banner,vec3(.226,.365,.394),step(1.5,pick));
  c=mix(c,banner,penn*.91);

  float beam1=exp(-pow(sin((a+.66+.78*h)*.50)*5.6,2.)-pow((h-.285)*2.8,2.));
  float beam2=exp(-pow(sin((a-1.78-.92*h)*.50)*6.2,2.)-pow((h-.346)*3.4,2.));
  c+=vec3(.149,.100,.055)*beam1+vec3(.107,.062,.053)*beam2;
  vec2 cell=vec2(a*71.,h*110.);
  float fleck=1.-smoothstep(.042,.083,length(fract(cell+.5)-.5));
  float pickDust=step(.968,hash2d(floor(cell+.5)));
  c+=vec3(.189,.157,.104)*fleck*pickDust*(beam1+.75*beam2);
  float rope=1.-smoothstep(.016,.033,abs(h-(.506+.082*cos(a*2.0))));
  c=mix(c,vec3(.227,.170,.217),rope*.67);
`;

export const createWorld = arena({
  name: "Tiny Circus",
  landscape: () => panorama("Tiny Circus", floor, tent),
  furniture: circusFixtures,
  glow: .13,
  light() {
    look.uKey.value.set(-.46, .76, .47).normalize();
    look.uKeyColor.value.setRGB(1.24, 1.04, .82);
    look.uFillUp.value.setRGB(.40, .46, .60);
    look.uFillDown.value.setRGB(.31, .27, .34);
    look.uFront.value.setRGB(.37, .36, .42);
    look.uRimColor.value.setRGB(1.09, .91, .76);
    look.uHazeColor.value.setRGB(.46, .44, .48);
    look.uHazeKey.value.setRGB(.65, .50, .43);
    look.uHaze.value.set(.0054, 28, .40);
    look.uSkyLow.value.setRGB(.45, .39, .42);
    look.uSkyHigh.value.setRGB(.33, .24, .32);
    look.uShadeTint.value.setRGB(.95, .97, 1.08);
    look.uLightTint.value.setRGB(1.07, 1.01, .93);
    look.uGrade.value.set(1.035, 1.057, .15, 1);
    look.uShadeInk.value.set(.039, .046, .067, .086);
  },
});
