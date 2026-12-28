/** A pink sugar-glass room backed by a warm, steady light. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { confectionery } from "./confectionery.ts";

const floorGlass= /* glsl */ `
  float px=max(.017,length(fwidth(p))*.32);
  vec2 weave=vec2(p.x*.866-p.y*.5,p.x*.5+p.y*.866);
  float fog=noise2d(weave*.31)*.60+noise2d(weave*.94)*.40;
  vec3 c=mix(vec3(.111,.051,.111),vec3(.181,.087,.153),fog*.67+.08);
  float warm=exp(-pow((p.x+6.3)/8.9,2.)-pow((p.y+6.5)/11.7,2.));
  c+=vec3(.135,.050,.030)*warm;
  float reflected=exp(-pow((p.x-7.1)/5.2,2.)-pow((p.y-1.7)/10.3,2.));
  c+=vec3(.075,.033,.092)*reflected;
  float stipple=noise2d(p*8.4);
  c*=.951+.106*stipple*(1. - smoothstep(.026,.114,px));

  // Keep the broad playing disk quiet. Candy facets and chips collect at the perimeter.
  float edge=smoothstep(10.9,14.8,length(p*vec2(.97,1.02)));
  vec2 q=weave*vec2(.371,.423);
  vec2 tile=fract(q+.5)-.5;
  vec2 id=floor(q+.5);
  float a=smoothstep(-.045,.045+px*.12,tile.x+tile.y*.85);
  float join=1. - smoothstep(.014,.042+px*.18,abs(tile.y-.30*tile.x));
  float b=hash2d(id);
  vec3 shard=mix(vec3(.175,.066,.166),vec3(.390,.104,.197),b*.64+a*.32);
  shard=mix(shard,vec3(.467,.208,.236),join*.29);
  c=mix(c,shard,edge*.77);
  float lip=1. - smoothstep(.029,.082+px*.33,abs(length(p)-21.41));
  c=mix(c,vec3(.473,.244,.257),.54*lip);
`;

const sugarSky= /* glsl */ `
  float a=uv.x,h=uv.y;
  vec2 faint=vec2(a*7.3,h*14.8);
  float fog=noise2d(faint)*.67+.33*noise2d(faint*2.31+.24);
  vec3 c=mix(vec3(.303,.083,.198),vec3(.189,.069,.187),smoothstep(.12,.67,h));
  float lamp=exp(-pow(sin((a+.96)*.5)*6.5,2.)-pow((h-.260)*5.0,2.));
  float lamp2=exp(-pow(sin((a-.58)*.5)*6.8,2.)-pow((h-.16)*5.9,2.));
  c+=vec3(.376,.189,.078)*lamp + vec3(.174,.071,.177)*lamp2;

  // A row of gently beveled confection panes lets the backlight through.
  float u=a+.043*sin(h*13.);
  float rib=abs(fract(u*3.34+.32)-.5);
  float frame=smoothstep(.458,.491,rib);
  float tint=hash2d(vec2(floor(u*3.34+.32),.65));
  vec3 pink=mix(vec3(.303,.067,.161),vec3(.501,.161,.234),tint*.71);
  float top=.334+.044*sin(a*7.55+.49);
  float pane=1. - smoothstep(top,top+.034,h);
  c=mix(c,pink,pane*.39);
  c=mix(c,vec3(.183,.055,.171),frame*pane*.83);
  float bevel=(1. - smoothstep(.004,.018,abs(rib-.453)))*pane;
  c=mix(c,vec3(.556,.241,.217),.47*bevel);
  float horizontal=1. - smoothstep(.004,.018,abs(h-top+.012));
  c=mix(c,vec3(.521,.219,.212),horizontal*.51);
  float crest=.062+.045*cos(a*7.1+.51)+.034*sin(a*11.2-.41);
  float low=1. - smoothstep(-.014,.020,h-crest);
  c=mix(c,vec3(.266,.068,.155)*(.91+.11*fog),low*.61);

  // This light catches bent glass edges. The broad streaks remain off the playing field.
  vec2 glint=vec2(fract(a*9.9+h*5.8+.71)-.5,fract(h*5.9+.22)-.5);
  float line=(1. - smoothstep(.015,.067,abs(glint.x)))*(1. - smoothstep(.091,.334,abs(glint.y)));
  c+=vec3(.180,.082,.079)*line*(.23+.60*lamp);
  float filmGrain=noise2d(vec2(a*132.,h*162.));
  c*=.944+.096*filmGrain;
`;

export const createWorld=arena({
  name:"Lollipop Lane",
  landscape:()=>panorama("Lollipop Lane",floorGlass,sugarSky),
  furniture:confectionery,
  glow:.18,
  light(){
    look.uKey.value.set(-.46,.74,.49).normalize();
    look.uKeyColor.value.setRGB(1.22,1.02,.86);
    look.uFillUp.value.setRGB(.44,.35,.53);
    look.uFillDown.value.setRGB(.29,.20,.28);
    look.uFront.value.setRGB(.38,.35,.40);
    look.uRimColor.value.setRGB(1.35,.88,1.08);
    look.uHazeColor.value.setRGB(.31,.18,.30);
    look.uHazeKey.value.setRGB(.56,.37,.32);
    look.uHaze.value.set(.005,29,.39);
    look.uSkyLow.value.setRGB(.45,.25,.32);
    look.uSkyHigh.value.setRGB(.22,.13,.20);
    look.uShadeTint.value.setRGB(.95,.873,1.06);
    look.uLightTint.value.setRGB(1.10,1.01,.94);
    look.uGrade.value.set(1.034,1.058,.13,1);
    look.uShadeInk.value.set(.083,.034,.075,.11);
  },
});
