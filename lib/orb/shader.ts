// Fragment shader for the hero orb: a ray-marched blob creature (body, three balls, entrance droplets).
// Ported from docs/orb-lab.html. Differences from the lab:
//  - the camera is centred on the hero slot (uCenter, uScale) instead of the canvas centre;
//  - rays that cannot touch any blob skip the march (bounding spheres), so a full-viewport canvas stays cheap;
//  - the lab-only follow-range ring is gone.
export const MAX_DROPS = 28

export const fragmentShader = /* glsl */ `
precision highp float;
uniform vec2 uRes; uniform float uTime, uTanH, uCamZ, uOrbR, uBallR, uOpen;
uniform vec2 uCenter; uniform float uScale;   // slot centre and slot height, in drawing-buffer pixels
uniform vec3 uOrb, uOrbVel; uniform vec4 uBall[3]; uniform vec3 uVel[3]; uniform vec2 uLook;
uniform float uStyle0, uStyle1, uWipeR; uniform vec3 uWipeO;   // 0 satin · 1 liquid glass
uniform float uFace, uWob, uGlow, uRoll;
uniform vec4 uEyeA[2], uEyeB[2];   // per eye: (upper lid, lower lid, smile arc, tilt), (shift, width)
uniform vec4 uDrop[${MAX_DROPS}]; uniform int uDropN;

// The wave video, sampled exactly where the <video> (object-fit: cover, full viewport) shows it.
uniform sampler2D uBg; uniform float uBgAsp, uBend;
vec3 bgTex(vec2 s){
  float sa = uRes.x/uRes.y; vec2 uv = s;
  if (sa > uBgAsp) uv.y = 0.5 + (s.y - 0.5)*uBgAsp/sa; else uv.x = 0.5 + (s.x - 0.5)*sa/uBgAsp;
  return texture2D(uBg, clamp(uv, 0.001, 0.999)).rgb;
}
// output is premultiplied alpha: on screen = video*(1 - gA) + col.
// darken() dims both this surface and whatever shows through it.
float gA = 1.;
void darken(inout vec3 c, float k){ c *= k; gA = 1. - (1. - gA)*k; }

float smin(float a, float b, float k, out float h){
  h = clamp(0.5 + 0.5*(b-a)/k, 0., 1.);
  return mix(b, a, h) - k*h*(1.-h);
}
// stretch a point along a velocity (for the squash-and-stretch of moving blobs)
vec3 stretch(vec3 q, vec3 v, float gain, float cap, out float s){
  float sp = length(v); s = 1.;
  if (sp < 1e-3) return q;
  vec3 u = v/sp; s = 1. + min(sp*gain, cap);
  float a = dot(q,u);
  return u*(a/s) + (q - u*a)*sqrt(s);
}
float sdBall(vec3 p, vec3 c, vec3 v, float rad){
  float s; vec3 q = stretch(p - c, v, 0.06, 0.45, s);
  return (length(q) - rad) / sqrt(s);
}

/* ---- face: one coordinate frame per eye, on the orb's surface ---- */
vec2 eyeUV(vec3 n0, float sx){
  vec3 ed = normalize(vec3(sx*0.45 + uLook.x*0.13, 0.03 + uLook.y*0.10, 0.90));
  vec3 rt = normalize(cross(vec3(0.,1.,0.), ed));
  vec3 up = cross(ed, rt);
  vec3 dd = n0 - ed;
  vec2 q = vec2(dot(dd, rt), dot(dd, up));
  float a = sx * 0.27;
  q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
  return vec2(q.x * sx, q.y);
}
float smax(float a, float b, float k){ float h = max(k - abs(a-b), 0.)/k; return max(a,b) + h*h*k*0.25; }
float almondT(vec2 p, float W, float hu, float hl, float k, float taper){
  float u = clamp(p.x / W, -1., 1.);
  float f = pow(max(1. - u*u, 0.), 0.7);
  f *= mix(1., taper, smoothstep(0., -1., u));
  return smax(smax(p.y - hu*f, -p.y - hl*f, k), abs(p.x) - W, k);
}
float almond(vec2 p, float W, float hu, float hl, float k){ return almondT(p, W, hu, hl, k, 0.62); }
float socketD(vec2 p){ return almond(p - vec2(0.010, 0.006), 0.278, 0.099, 0.088, 0.022); }
float eyeD(vec2 p, vec4 A, vec4 B){
  float open = max(uOpen, 0.035);
  float W = 0.236*B.y;
  p -= vec2(0.008, -0.004 - 0.022*(1.-open) + B.x);
  float a = A.w - 0.07*min(A.z, 1.6);                                   // arched eyes sit level
  p = mat2(cos(a), -sin(a), sin(a), cos(a)) * p;                        // + lifts the outer corner
  float u = clamp(p.x / W, -1., 1.);
  p.y -= A.z * 0.05 * (1. - u*u);                                       // arch into a closed smile
  float taper = mix(0.62, 1., smoothstep(0.3, 1.2, A.z));               // a closed smile arc is symmetric, an open eye isn't
  return almondT(p, W, max(0.073*A.x*open, 0.004), max(0.066*A.y*mix(1., open, 0.75), 0.003), 0.009, taper);
}
float faceOffset(vec2 p){
  float s = socketD(p);
  float top = smoothstep(-0.02, 0.04, p.y);
  float edge = mix(0.030, 0.017, top);
  float bowl = 1. - smoothstep(-edge, edge*0.8, s);
  float inner = 1. - smoothstep(-0.06, 0.005, s);
  return 0.028*bowl + 0.016*inner;
}
float wipeRing(vec3 p){
  if (uWipeR < 0.) return 0.;
  float x = (length(p - uWipeO) - uWipeR) / 0.09;
  return exp(-x*x);
}
// face frame turned by the head roll (rotation about the view axis)
vec3 faceN(vec3 q){
  vec3 n = q / max(length(q), 1e-4);
  float c = cos(uRoll), s = sin(uRoll);
  n.xy = mat2(c, -s, s, c) * n.xy;
  return n;
}
float sdOrb(vec3 p){
  if (uOrbR < 0.01) return 1e3;
  float s; vec3 q = stretch(p - uOrb, uOrbVel, 0.03, 0.2, s);
  float wob = 0.006*uWob*sin(q.x*3.1 + uTime*1.7)*sin(q.y*2.7 - uTime*1.3);
  float d = length(q) - uOrbR*(1. + wob);                               // breathing comes in through uOrbR
  vec3 n0 = faceN(q);
  if (uFace > 0.001 && n0.z > 0.45 && abs(d) < 0.25)
    d += uFace*(faceOffset(eyeUV(n0, -1.)) + faceOffset(eyeUV(n0, 1.)));
  return d / sqrt(s);
}
float map(vec3 p, out float m){
  float d = sdOrb(p); m = 0.;
  for (int i=0;i<3;i++){
    if (uBall[i].w < 0.01) continue;
    float h; float db = sdBall(p, uBall[i].xyz, uVel[i], uBallR*uBall[i].w);
    d = smin(db, d, 0.34, h);
    m = mix(m, 1., h);
  }
  for (int i=0;i<${MAX_DROPS};i++){
    if (i >= uDropN) break;
    if (uDrop[i].w < 0.004) continue;
    float h; float dd = length(p - uDrop[i].xyz) - uDrop[i].w;
    d = smin(dd, d, 0.24, h);
    m = mix(m, 0., h);                                   // water is body-coloured
  }
  return d - wipeRing(p)*0.012;                          // a small ripple rides the style wave
}
float mapD(vec3 p){ float m; return map(p,m); }
vec3 calcN(vec3 p){
  const vec2 e = vec2(1.,-1.)*0.0012;
  return normalize(e.xyy*mapD(p+e.xyy) + e.yyx*mapD(p+e.yyx) + e.yxy*mapD(p+e.yxy) + e.xxx*mapD(p+e.xxx));
}

// Bounding spheres: every blob, grown by its largest stretch and blend, so nothing outside can be hit.
// Widens [tn, tf] to cover the part of the ray inside this sphere.
void bound(vec3 ro, vec3 rd, vec3 c, float rad, inout float tn, inout float tf){
  vec3 oc = ro - c; float b = dot(oc, rd), h = b*b - dot(oc, oc) + rad*rad;
  if (h < 0.) return;
  h = sqrt(h); tn = min(tn, -b - h); tf = max(tf, -b + h);
}

vec3 skyRefl(vec3 rf){ return mix(vec3(0.02, 0.03, 0.08), vec3(0.30, 0.40, 0.85), smoothstep(-0.3, 1., rf.y)); }

// ei = (in socket, upper-lid shadow, eye light spill, bloom past the rim)
float gSock = 0.;   // 1 in and just around the eye sockets (set in main)
float gSockS = 1.;  // signed distance to the nearest socket edge (negative inside)
float gOnFace = 0.; // on the face part of the orb, face visible
vec3 shade(float st, vec3 p, vec3 n, vec3 v, vec3 rd, vec2 suv, float redW, float ao, vec4 ei){
  vec3 L = normalize(vec3(-0.45, 0.75, 0.55));
  vec3 hv = normalize(L + v);
  float facing = clamp(dot(n, v), 0., 1.);
  float fres = pow(1. - facing, 2.5);
  vec3 rf = reflect(rd, n);
  vec3 base = mix(vec3(0.07, 0.10, 0.85), vec3(0.72, 0.03, 0.06), redW);
  vec3 col; float glowK, sockK; gA = 1.;

  if (st < 0.5){
    // ---- satin: ambient-first, wrapped key, broad sheen ----
    float wrap = clamp((dot(n, L) + 0.4) / 1.4, 0., 1.);
    vec3 amb = mix(vec3(0.10, 0.12, 0.30), vec3(0.55, 0.62, 1.0), 0.5 + 0.5*n.y);
    col = base * (amb*0.55 + wrap*0.75) * ao;
    col += vec3(0.55, 0.62, 1.0) * pow(max(dot(n, hv), 0.), 6.) * 0.26 * ao;
    col *= mix(1., 0.6, smoothstep(0.25, 0.85, fres));
    col += mix(base, vec3(0.35, 0.45, 1.0), 0.6) * pow(fres, 4.) * 0.35;
    glowK = 1.; sockK = 1.;
  } else {
    // ---- liquid glass: bend the backdrop, tint it by thickness, mirror the sky ----
    // the socket walls are steep: lit as glass they turn into bright rims that read as a second eye.
    // Around the sockets the glass is shaded with the smooth body normal instead.
    n = normalize(mix(n, normalize(p - uOrb), gSock));
    facing = clamp(dot(n, v), 0., 1.); rf = reflect(rd, n);
    float thick = mix(0.25, 1., facing);
    vec3 tint = mix(vec3(0.30, 0.42, 1.0), vec3(1.0, 0.22, 0.28), redW);
    float soft = smoothstep(0.86, 0.97, dot(rf, normalize(vec3(-0.5, 0.75, 0.45))));
    float F = 0.04 + 0.96*pow(1. - facing, 5.);
    if (uBend > 0.5){
      // bends the video: sample it offset by the surface, split per channel, tinted by thickness
      vec2 off = -n.xy * (0.06 + 0.16*pow(1. - facing, 2.));
      vec3 refr = vec3(bgTex(suv + off).r, bgTex(suv + off*1.06).g, bgTex(suv + off*1.12).b);
      vec3 body = refr * mix(vec3(1.15), tint*1.6, thick*0.7) + base * mix(0.13, 0.42, redW) * thick;
      col = mix(body, skyRefl(rf), F) + vec3(1.) * soft * 0.85;
    } else {
      // tint only (slow GPUs, or no video frame yet): the video shows straight through, under a coloured film
      gA = clamp(0.34 + 0.22*(1. - facing) + 0.5*F + 0.3*redW, 0., 1.);
      col = base * mix(0.16, 0.45, redW) * thick + tint * 0.08 * thick + skyRefl(rf) * F + vec3(1.) * soft * 0.85;
    }
    col += mix(vec3(0.55,0.65,1.), vec3(1.,0.55,0.6), redW) * pow(1. - facing, 3.) * smoothstep(0., 0.9, dot(n.xy, normalize(vec2(0.65,-0.75)))) * 0.55;
    col += vec3(0.75, 0.82, 1.) * smoothstep(0.9, 0.99, 1. - facing) * 0.35;
    // the socket as a recess, faked so no glass rim appears: deeper tint inside, a contact shadow
    // along the wall (heaviest under the brow), and a faint catch-light on the lower lip
    float inS = ei.x;
    float wall = exp(-pow(max(-gSockS, 0.) / 0.02, 2.)) * inS;
    float lip = exp(-pow(max(gSockS, 0.) / 0.014, 2.)) * (1. - inS) * gOnFace * (1. - ei.y);
    if (uBend > 0.5) col = mix(col, col * tint * 0.55, inS * 0.55); else darken(col, 1. - inS*0.35);
    darken(col, 1. - inS * (0.22 + 0.3*ei.y));
    darken(col, 1. - wall * (0.3 + 0.45*ei.y));
    col += vec3(0.78, 0.85, 1.) * lip * 0.16;
    glowK = 0.45; sockK = 0.75;
  }

  // soft blue glow in the body around the face
  vec3 g = p - (uOrb + vec3(0., 0.05, 0.85));
  col += vec3(0.16, 0.24, 1.0) * exp(-dot(g,g)*4.0) * 0.45 * (1. - redW) * glowK * uFace * uGlow;
  // socket interior: darker, shadowed under the upper lid, lit by the eye's spill
  darken(col, 1. - ei.x * (0.32 + 0.4*ei.y) * sockK);
  col += vec3(0.32, 0.45, 1.0) * ei.z * 0.9;
  col += vec3(0.25, 0.35, 1.0) * ei.w * 0.12;
  return col;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - uCenter) / uScale;
  vec3 ro = vec3(0., 0., uCamZ);
  vec3 rd = normalize(vec3(uv*2.*uTanH, -1.));

  // skip the march for rays that pass every blob by
  float tn = 1e9, tf = -1e9;
  if (uOrbR > 0.01) bound(ro, rd, uOrb, uOrbR*1.3 + 0.15, tn, tf);
  for (int i=0;i<3;i++) if (uBall[i].w > 0.01) bound(ro, rd, uBall[i].xyz, uBallR*uBall[i].w*1.5 + 0.12, tn, tf);
  for (int i=0;i<${MAX_DROPS};i++){ if (i >= uDropN) break; bound(ro, rd, uDrop[i].xyz, uDrop[i].w + 0.08, tn, tf); }
  if (tf < 0.){ gl_FragColor = vec4(0.); return; }      // transparent: the <video> shows

  float t = max(tn, 0.); float m = 0.; bool hit = false;
  for (int i=0;i<130;i++){
    vec3 p = ro + rd*t; float d = map(p, m);
    if (d < 0.0006){ hit = true; break; }
    t += d * (d < 0.12 ? 0.55 : 1.0);
    if (t > tf) break;
  }
  if (!hit){ gl_FragColor = vec4(0.); return; }
  vec2 suv = gl_FragCoord.xy / uRes;
  vec3 p = ro + rd*t; vec3 n = calcN(p); vec3 v = -rd;
  float mm; map(p, mm);
  float redW = smoothstep(0.05, 0.95, mm);
  float ao = clamp(mapD(p + n*0.22)/0.22, 0.3, 1.);

  // eyes: shared by every style
  vec3 n0 = faceN(p - uOrb);
  float onOrb = (1. - redW) * step(0.3, n0.z) * step(0.01, uOrbR);
  vec2 e1 = eyeUV(n0, -1.), e2 = eyeUV(n0, 1.);
  float s = min(socketD(e1), socketD(e2));
  float d1 = eyeD(e1, uEyeA[0], uEyeB[0]), d2 = eyeD(e2, uEyeA[1], uEyeB[1]);
  float ed = min(d1, d2);
  float gEye = uGlow + (d1 < d2 ? uEyeB[0].z : uEyeB[1].z);             // per-eye glow (a stirring eye glints)
  float inSocket = (1. - smoothstep(-0.01, 0.01, s)) * onOrb * uFace;
  gSock = (1. - smoothstep(0.005, 0.06, s)) * onOrb * uFace;
  gSockS = s; gOnFace = onOrb * uFace;
  vec2 eu = socketD(e1) < socketD(e2) ? e1 : e2;
  float eyeVis = smoothstep(0.55, 1., uFace);
  vec4 ei = vec4(inSocket, smoothstep(-0.02, 0.05, eu.y),
                 exp(-max(ed, 0.) * 34.) * inSocket * eyeVis * gEye,
                 exp(-max(ed, 0.) * 22. / gEye) * onOrb * (1. - inSocket) * eyeVis * gEye);

  vec3 col = shade(uStyle0, p, n, v, rd, suv, redW, ao, ei); float alpha = gA;
  if (uWipeR >= 0.){
    // the new style spreads out from the click point; balls are reached last
    float dist = length(p - uWipeO) + redW*0.7;
    float w = 1. - smoothstep(uWipeR - 0.22, uWipeR, dist);
    if (w > 0.001){ col = mix(col, shade(uStyle1, p, n, v, rd, suv, redW, ao, ei), w); alpha = mix(alpha, gA, w); }
    float x = (dist - uWipeR) / 0.07;
    col += vec3(0.55, 0.72, 1.0) * exp(-x*x) * 0.32;
  }
  col = col / (1. + col*0.3);
  col = pow(col, vec3(1./1.08));
  // the eye itself: a hot white core that cools to blue at the lid edge
  float aa = fwidth(ed) * 1.3 + 1e-4;
  float eye = (1. - smoothstep(-aa, aa, ed)) * onOrb * eyeVis;
  float core = smoothstep(0.006, -0.022, ed);
  vec3 eyeCol = mix(vec3(0.72, 0.82, 1.0), vec3(1.0), clamp(core + (gEye - 1.)*0.9, 0., 1.));
  col = mix(col, eyeCol * (0.55 + 0.45*min(gEye, 1.)), eye);          // brighter when happy, dimmer when sleepy
  alpha = mix(alpha, 1., eye);
  gl_FragColor = vec4(col, alpha);
}`
