/** Velvet and felt surfaces share the underwater light and subdued caustics. */
import { DoubleSide, ShaderMaterial } from "three";
import { look, SHADE } from "../../kit.ts";

const CLOTH = `
float speck(vec3 p) { p = fract(p * .1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float ripples(vec2 p) {
  vec2 q = p * .56 + vec2(sin(p.y * .36 + uTime * .37), cos(p.x * .32 - uTime * .30)) * .84;
  float a = sin(q.x * 2.6 + sin(q.y * 1.26) * 1.85 + uTime * .42);
  float b = sin(q.y * 2.15 - cos(q.x * 1.4) * 1.9 - uTime * .29);
  return pow(max(0., 1. - abs(a + b * .53)), 4.0) * (.77 + .23 * sin(p.x * .26 + p.y * .23));
}
`;

export function felt(kelp = false) {
  return new ShaderMaterial({ name: kelp ? "felt kelp" : "reef velvet", vertexColors: true, uniforms: look, defines: kelp ? { KELP: 1 } : {}, side: DoubleSide,
    vertexShader: `
      uniform float uTime;
      attribute vec4 aStuff;
      varying vec3 vP, vN, vColor;
      varying vec2 vMaterial;
      void main() {
        vec3 p = position;
        #ifdef KELP
        p.x += sin(uTime * 1.17 + p.z * .23 + p.y * .54) * aStuff.w * .52;
        p.z += cos(uTime * .85 + p.x * .11 + p.y * .41) * aStuff.w * .41;
        #endif
        vec4 w = modelMatrix * vec4(p, 1.);
        vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vColor = color; vMaterial = aStuff.xy;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: `
      #define SHADE_FRAGMENT
      ${SHADE}
      ${CLOTH}
      varying vec3 vP, vN, vColor;
      varying vec2 vMaterial;
      void main() {
        vec3 n = normalize(vN), v = normalize(cameraPosition - vP);
        if (dot(n, v) < 0.) n = -n;
        float edge = pow(1. - max(0., dot(v, n)), 2.3), close = 1. - smoothstep(.015, .065, length(fwidth(vP)));
        float pile = (speck(floor(vP * 87.)) - .5) * close;
        float mottled = sin(vP.x * 5.2 + sin(vP.y * 6.7)) * sin(vP.z * 4.7 + vP.y * 7.3);
        vec3 base = vColor * (1. + pile * .23 + mottled * .055);
        vec3 nap = (vColor + vec3(.02, .045, .052)) * edge * (.22 + .25 * max(0., dot(uKey, n)));
        vec3 washed = vec3(.17,.41,.40) * ripples(vP.xz + vP.y * .6) * (.04 + .12 * max(n.y, 0.));
        float shine = vMaterial.x > 2.5 ? .55 : .04;
        vec3 light = (base * (shadeLight(vP, n) + washed) + nap + vColor * shine) * vMaterial.y;
        gl_FragColor = vec4(shadeFinish(light, vP), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

export function sand() {
  return new ShaderMaterial({ name: "velvet sea bed", uniforms: look,
    vertexShader: `varying vec3 vP; void main() { vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `
      #define SHADE_FRAGMENT
      ${SHADE}
      ${CLOTH}
      varying vec3 vP;
      void main() {
        vec2 p=vP.xz;
        float field = exp(-dot(p, p)*.0019);
        float wave = .5+.5*sin(p.y*.61+sin(p.x*.26)*1.23+p.x*.13);
        float nap = 1.-smoothstep(.016,.085,length(fwidth(p)));
        float grain = speck(vec3(floor(p*126.),.3))-.5;
        float stitch = 1.-smoothstep(.037,.091,abs(length(p)-21.5));
        float dash = smoothstep(.19,.30,abs(fract(atan(p.y,p.x)*21.)-.5));
        vec3 color = mix(vec3(.017,.069,.108),vec3(.067,.240,.245),field)*(.80+wave*.27)+grain*nap*.032;
        color += vec3(.06,.17,.155)*ripples(p)*(.29+.39*field);
        color += vec3(.10,.28,.27)*stitch*dash*.48;
        gl_FragColor=vec4(shadeFinish(color * (shadeLight(vP,vec3(0.,1.,0.))*.53+.47),vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}
