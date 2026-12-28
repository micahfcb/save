/** Inlaid boards under the carousel and a miniature skyline at dusk. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { carouselFixtures } from "./fixtures.ts";

const boards = /* glsl */ `
  float px=max(.015,length(fwidth(p))*.38);
  vec2 deck=p/vec2(1.06,3.40)+vec2(.16,.12);
  deck.y+=.50*mod(floor(deck.x+.5),2.);
  vec2 q=abs(fract(deck+.5)-.5);
  float id=hash2d(floor(deck+.5));
  float grain=noise2d(vec2(p.x*17.,p.y*.83));
  float spatter=noise2d(p*13.18);
  float join=smoothstep(.474,.490+px*.16,max(q.x,q.y));
  vec3 c=mix(vec3(.163,.108,.154),vec3(.264,.179,.217),id*.55+.25);
  c*=.905+.130*grain+.032*spatter;
  c=mix(c,vec3(.107,.082,.144),join*.79);

  float a=atan(p.x,p.y+.85), ring=length(vec2(p.x,p.y+.85));
  float band=smoothstep(10.24,11.70,ring)*(1.-smoothstep(19.95,20.48,ring));
  vec3 enamel=mix(vec3(.094,.156,.226),vec3(.159,.237,.288),grain*.51+.28);
  c=mix(c,enamel,band*.75);
  float inlay=1.-smoothstep(.031,.064+px*.18,abs(ring-11.32));
  float outer=1.-smoothstep(.021,.053+px*.15,abs(ring-18.98));
  float outer2=1.-smoothstep(.023,.066+px*.18,abs(ring-19.45));
  c=mix(c,vec3(.515,.356,.203),inlay*.82+outer*.77+outer2*.51);
  float tri=abs(fract(a*13.24+.5)-.5);
  float tile=1.-smoothstep(.031,.068+px*.12,abs(ring-19.207)+tri*.39);
  c=mix(c,vec3(.450,.311,.185),tile*.78);
  float sparkle=exp(-pow((p.x+5.71)/8.7,2.)-pow((p.y+2.48)/11.87,2.));
  float warm=exp(-pow((p.x-6.13)/8.0,2.)-pow((p.y-3.98)/7.5,2.));
  c+=vec3(.181,.105,.047)*sparkle;
  c+=vec3(.145,.071,.045)*warm;
  float carpet=(1.-smoothstep(2.17,2.27,abs(p.x)))*smoothstep(10.8,11.1,p.y)*(1.-smoothstep(17.7,18.6,p.y));
  c=mix(c,vec3(.208,.098,.158)+vec3(.041,.023,.030)*grain,carpet*.86);
  float seam=1.-smoothstep(.025,.066,abs(abs(p.x)-2.095));
  c=mix(c,vec3(.526,.341,.197),seam*carpet*.59);
  c=mix(c,vec3(.073,.113,.175)+vec3(.036,.036,.036)*grain,smoothstep(20.50,22.58,r)*.82);
`;

const skyline = /* glsl */ `
  float a=uv.x,h=uv.y;
  vec3 c=mix(vec3(.361,.251,.317),vec3(.066,.089,.197),smoothstep(-.04,.57,h));
  float glow=exp(-pow(sin((a+.73)*.57)*3.89,2.)-pow((h-.124)*4.32,2.));
  c+=vec3(.407,.202,.100)*glow;
  float disk=1.-smoothstep(.071,.077,length(vec2((a+.63)*.855,h-.210)));
  c=mix(c,vec3(.913,.682,.431),disk*.83);
  float mist=.65*noise2d(vec2(a*5.0,h*22.9))+.35*noise2d(vec2(a*11.0,h*31.));
  c=mix(c,c+vec3(.193,.086,.098),smoothstep(.58,.81,mist)*smoothstep(.147,.232,h)*(1.-smoothstep(.288,.448,h)));
  float ridge=.080+.032*sin(a*2.21-.92)+.014*sin(a*5.6);
  float rolling=1.-smoothstep(-.004,.007,h-ridge);
  c=mix(c,vec3(.155,.166,.229)+vec3(.054,.044,.067)*mist,rolling*.82);

  float cells=a*5.91+.21;
  float town=floor(cells+.5);
  float across=abs(fract(cells+.5)-.5);
  float seed=hash2d(vec2(town,2.));
  float roof=.062+.048*seed;
  float top=roof+.039*(1.-smoothstep(.022,.396,across));
  float tower=(1.-smoothstep(.316,.342,across))*(1.-smoothstep(-.004,.007,h-top));
  float spire=(1.-smoothstep(.008,.025,across))*(1.-smoothstep(.000,.005,h-(roof+.060))) * step(.67,seed);
  c=mix(c,vec3(.095,.119,.197),max(tower,spire)*.81);
  vec2 windows=vec2(cells*4.03,h*66.);
  vec2 slit=abs(fract(windows)-.5);
  float lamps=(1.-smoothstep(.137,.188,slit.x))*(1.-smoothstep(.206,.297,slit.y));
  lamps*=tower*smoothstep(.012,.023,h)*(1.-smoothstep(roof-.009,roof+.014,h));
  lamps*=smoothstep(.47,.61,hash2d(floor(windows)+.82));
  c=mix(c,vec3(.746,.474,.242),lamps*.64);

  vec2 spark=vec2(a*31.,h*59.);
  float dist=length(fract(spark+.5)-.5);
  float one=(1.-smoothstep(.038,.070,dist))*step(.962,hash2d(floor(spark+.5)));
  c=mix(c,vec3(.770,.634,.518),one*smoothstep(.231,.359,h)*.76);
`;

export const createWorld = arena({
  name: "Carousel",
  landscape: () => panorama("Carousel", boards, skyline),
  furniture: carouselFixtures,
  glow: .20,
  light() {
    look.uKey.value.set(-.51, .71, .48).normalize();
    look.uKeyColor.value.setRGB(1.25, 1.04, .83);
    look.uFillUp.value.setRGB(.40, .46, .63);
    look.uFillDown.value.setRGB(.28, .27, .38);
    look.uFront.value.setRGB(.40, .36, .45);
    look.uRimColor.value.setRGB(1.19, 1.00, .90);
    look.uHazeColor.value.setRGB(.41, .44, .55);
    look.uHazeKey.value.setRGB(.68, .53, .52);
    look.uHaze.value.set(.0049, 27, .39);
    look.uSkyLow.value.setRGB(.44, .38, .50);
    look.uSkyHigh.value.setRGB(.19, .23, .37);
    look.uShadeTint.value.setRGB(.95, .94, 1.08);
    look.uLightTint.value.setRGB(1.07, 1.01, .95);
    look.uGrade.value.set(1.040, 1.058, .18, 1);
    look.uShadeInk.value.set(.042, .043, .072, .088);
  },
});
