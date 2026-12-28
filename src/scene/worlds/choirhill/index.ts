/** Felt meadow, stitched hills and pools of light for a little outdoor opera. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { hillFixtures } from "./fixtures.ts";

const felt = /* glsl */ `
  float px=max(.012,length(fwidth(p))*.39);
  vec2 tiles=p/vec2(3.58,3.23)+vec2(.31,.11);
  float row=floor(tiles.y+.5);
  tiles.x+=.50*mod(row,2.);
  vec2 sq=abs(fract(tiles+.5)-.5);
  float grain=noise2d(p*vec2(24.,31.));
  float fuzz=noise2d(vec2(p.x*6.8+p.y*1.36,p.y*3.38));
  float nap=noise2d(p*1.08);
  float square=hash2d(floor(tiles+.5));
  float seam=smoothstep(.462,.492+px*.155,max(sq.x,sq.y));
  vec3 c=mix(vec3(.083,.194,.190),vec3(.145,.267,.227),square*.49+.32);
  c*=.886+.116*fuzz+.085*grain*(1.-smoothstep(.038,.186,px));
  c=mix(c,vec3(.064,.143,.151)+.03*fuzz,seam*.61);

  vec2 a=(p-vec2(0.,-7.03))*vec2(.82,1.06);
  float stage=length(a);
  float rug=1.-smoothstep(6.02,6.11+px*.23,stage);
  float trim=1.-smoothstep(.027,.066+px*.21,abs(stage-5.91));
  float seam2=1.-smoothstep(.013,.041+px*.17,abs(stage-5.51));
  vec3 velvet=mix(vec3(.194,.087,.157),vec3(.287,.142,.210),nap*.57+.31);
  velvet*=.937+.106*fuzz;
  c=mix(c,velvet,rug*.98);
  c=mix(c,vec3(.533,.318,.179),trim*.71);
  float stitchAngle=atan(a.x,a.y);
  float stitches=1.-smoothstep(.221,.296+px*.06,abs(fract(stitchAngle*22.92+.5)-.5));
  c=mix(c,vec3(.624,.410,.233),seam2*stitches*.65);
  float runner=(1.-smoothstep(3.30,3.57,abs(p.x)))*(1.-smoothstep(2.9,5.3,p.y))*smoothstep(-6.6,-3.3,p.y);
  c=mix(c,vec3(.216,.124,.177)+.056*nap,.53*runner);
  float footlight=exp(-pow((p.x+.87)/6.90,2.)-pow((p.y+7.93)/4.19,2.));
  float pool=exp(-pow((p.x-5.25)/7.82,2.)-pow((p.y-2.37)/8.9,2.));
  c+=vec3(.325,.163,.065)*footlight;
  c+=vec3(.069,.046,.013)*pool;

  float frame=smoothstep(10.2,15.9,abs(p.x));
  float petal=sin(p.x*1.84+p.y*.43)*sin(p.y*2.41);
  float stipple=smoothstep(.84,.92,petal)*frame;
  c=mix(c,vec3(.264,.353,.253),stipple*.64);
  float ring=1.-smoothstep(.031,.078+px*.24,abs(r-20.51));
  float stitchEdge=1.-smoothstep(.294,.365,abs(fract(atan(p.x,p.y)*22.28+.5)-.5));
  c=mix(c,vec3(.423,.472,.308),ring*stitchEdge*.64);
  c=mix(c,vec3(.069,.126,.148)+vec3(.027,.043,.043)*nap,smoothstep(20.72,22.55,r)*.83);
`;

const slopes = /* glsl */ `
  float a=uv.x, h=uv.y;
  float rough=noise2d(vec2(a*8.2,h*29.1));
  float weave=noise2d(vec2(a*93.2,h*202.));
  vec3 c=mix(vec3(.200,.287,.324),vec3(.048,.096,.186),smoothstep(.00,.68,h));
  float gold=exp(-pow(sin((a+.63)*.55)*3.38,2.)-pow((h-.280)*3.44,2.));
  c+=vec3(.296,.176,.104)*gold;
  float moon=1.-smoothstep(.055,.061,length(vec2((a+.77)*.91,h-.383)));
  c=mix(c,vec3(.825,.678,.432),moon*.87);
  float night=1.-smoothstep(.074,.180,length(vec2((a+.77)*.91,h-.383)));
  c+=vec3(.088,.061,.059)*night;
  c*=.951+.085*weave;
  float far= .176+.062*sin(a*2.00-.72)+.044*sin(a*4.49+.81)+.015*cos(a*7.0);
  float ridge= .102+.044*sin(a*2.29+1.02)+.033*cos(a*5.58+.16)+.018*sin(a*8.3);
  float near= .051+.033*sin(a*3.01-.19)+.037*cos(a*5.51-.67)+.017*sin(a*11.10);
  float farBand=1.-smoothstep(-.004,.007,h-far);
  float middle=1.-smoothstep(-.006,.007,h-ridge);
  float nearBand=1.-smoothstep(-.006,.009,h-near);
  c=mix(c,mix(vec3(.125,.227,.298),vec3(.241,.330,.380),rough),farBand);
  c=mix(c,mix(vec3(.091,.219,.242),vec3(.182,.320,.316),rough),middle);
  c=mix(c,mix(vec3(.078,.174,.208),vec3(.137,.262,.267),rough),nearBand);
  float dashes=1.-smoothstep(.223,.306,abs(fract(a*55.0+.5)-.5));
  float hem=(1.-smoothstep(.001,.004,abs(h-far+.011)))*dashes;
  float seam=(1.-smoothstep(.001,.004,abs(h-ridge+.009)))*(1.-smoothstep(.238,.318,abs(fract(a*59.+.18)-.5)));
  c=mix(c,vec3(.368,.433,.412),hem*.61);
  c=mix(c,vec3(.354,.443,.384),seam*.65);
  float panelSeam=abs(fract(a*4.33+sin(h*13.8)*.18)-.5);
  c*=1.-.052*smoothstep(.471,.498,panelSeam)*middle;
  float cloud=smoothstep(.65,.82,noise2d(vec2(a*4.68,h*22.6)));
  c+=vec3(.087,.051,.102)*cloud*smoothstep(.19,.34,h)*(1.-smoothstep(.45,.62,h));
`;

export const createWorld = arena({
  name: "Choir Hill",
  landscape: () => panorama("Choir Hill", felt, slopes),
  furniture: hillFixtures,
  glow: .18,
  light() {
    look.uKey.value.set(-.44, .75, .48).normalize();
    look.uKeyColor.value.setRGB(1.27, 1.10, .86);
    look.uFillUp.value.setRGB(.42, .52, .62);
    look.uFillDown.value.setRGB(.25, .31, .40);
    look.uFront.value.setRGB(.36, .37, .44);
    look.uRimColor.value.setRGB(1.12, .97, 1.09);
    look.uHazeColor.value.setRGB(.40, .49, .51);
    look.uHazeKey.value.setRGB(.62, .53, .49);
    look.uHaze.value.set(.0060, 28, .41);
    look.uSkyLow.value.setRGB(.36, .45, .48);
    look.uSkyHigh.value.setRGB(.16, .25, .39);
    look.uShadeTint.value.setRGB(.94, .98, 1.08);
    look.uLightTint.value.setRGB(1.07, 1.02, .96);
    look.uGrade.value.set(1.037, 1.071, .16, 1);
    look.uShadeInk.value.set(.039, .046, .074, .085);
  },
});
