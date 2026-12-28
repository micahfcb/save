/** Oil on the town canvas. Anchor the strokes before skinning so they bend with
 * each fold. Both sizes use the same sweep from moonlit crown to blue hem. */
export const OIL_HEAD = "varying vec3 vCanvas;";
export const OIL = /* glsl */ `
  vec2 brush = vec2(vCanvas.x + .36 * vCanvas.z, vCanvas.y);
  // Curl the blue edge of the sheet around a fleck of lantern gold.
  vec2 eddy = brush - vec2(.17, .50);
  float a = 3.5 * (1. - smoothstep(.02, .35, length(eddy)));
  vec2 flow = mat2(cos(a),sin(a),-sin(a),cos(a)) * eddy;
  float bend = .50 + flow.y + .05*sin(flow.x*11. + flow.y*5.) + .09*flow.x;
  vec2 strip = vec2(brush.x, bend) * vec2(6.6, 18.);
  strip.x += fract(floor(strip.y)*.3819);
  float pigment = fract(dot(floor(strip), vec2(.736, .371)));
  vec2 bristles = fract(strip);
  float tip = 1. - smoothstep(.28, .53, abs(bristles.x-.5));
  float ridge = tip * smoothstep(.38,.8,bristles.y) * (1.-smoothstep(.8,1.,bristles.y));
  float fleck = sin(bend*312.+pigment*4.+bristles.x*2.);
  float ice = smoothstep(.28,.94,bend + .09*pigment + .14*ndv - .11*abs(brush.x));
  vec3 oil = mix(vec3(.012,.075,.46), vec3(1.,.93,.69), ice);
  oil = mix(oil, vec3(.19,.73,.87), (.79-.62*ice)*pigment*tip);
  oil += vec3(.55,.42,.23)*ridge + vec3(.09)*tip*fleck;
  oil = mix(oil, vec3(1.45,.71,.10), 1. - smoothstep(.026,.045,length(eddy)));
  oil = mix(oil,vec3(.013,.065,.34),.50*(1.-ndv)*smoothstep(.07,.31,abs(brush.x)));
  float cloth = (1.-step(.5,vEye.w))*smoothstep(.27,.56,dot(vTint,vec3(.333)));
  col = mix(col, col * max(oil,vec3(.04)) + .14*ridge, cloth);
`;
