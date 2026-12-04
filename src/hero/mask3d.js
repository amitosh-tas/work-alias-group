// ALIAS hero — real-time 3D hooded mask (three.js).
// startMask3D(hero, canvas, fxCanvas) → cleanup function, or null when WebGL isn't available (SVG fallback stays).
// Look: near-black matte shell, thin iridescent rim light (white low-left, lime right, violet left),
// glowing lime eyes with bloom, radial chromatic aberration, haze and film grain.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export function startMask3D(hero, canvas, fxSrc) {
  if (!hero || !canvas) return null;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' }); }
  catch (e) { return null; } // no WebGL: SVG fallback stays
  document.documentElement.classList.add('has-3d');

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let quality = Math.min(devicePixelRatio || 1, 1.5);   // adapts down automatically if frames run long (see frame())
  renderer.setPixelRatio(quality);
  renderer.toneMapping = THREE.NoToneMapping;

  const BG = new THREE.Color('#1d1626');
  const scene = new THREE.Scene();
  scene.background = BG;
  const bgCv = document.createElement('canvas'), bgCtx = bgCv.getContext('2d');
  let bgTex = null;
  if (fxSrc) { bgTex = new THREE.CanvasTexture(bgCv); bgTex.colorSpace = THREE.SRGBColorSpace; scene.background = bgTex; fxSrc.style.opacity = '0'; }
  const drawBg = () => { if (!bgTex) return; const w = fxSrc.width || 2, h = fxSrc.height || 2;
    if (bgCv.width !== w || bgCv.height !== h) { bgCv.width = w; bgCv.height = h; bgTex.dispose(); bgTex = new THREE.CanvasTexture(bgCv); bgTex.colorSpace = THREE.SRGBColorSpace; bgTex.generateMipmaps = false; bgTex.minFilter = THREE.LinearFilter; scene.background = bgTex; }
    bgCtx.fillStyle = '#1d1626'; bgCtx.fillRect(0, 0, w, h); bgCtx.drawImage(fxSrc, 0, 0); bgTex.needsUpdate = true; };
  scene.fog = new THREE.Fog(BG, 15, 24);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 100);

  // ---------- materials ----------
  const shell = new THREE.MeshStandardMaterial({ color: 0x17181c, roughness: .4, metalness: .35 }); // glossy so moving lights leave specular streaks
  const faceMat = new THREE.MeshStandardMaterial({ color: 0x1c1d18, roughness: .7, metalness: .08 });
  const darkBand = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: .5, metalness: .1 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.35, 0.22), fog: false });

  const SHARED = { uT: { value: 0 }, uOrb: { value: new THREE.Vector3(9, 9, 9) }, uSpark: { value: new THREE.Vector3(9, 9, 9) } };
  // iridescent fresnel rim — additive overlay on each part
  const rimMat = (s, wide = 3.0) => new THREE.ShaderMaterial({
    uniforms: { uS: { value: s }, uP: { value: wide }, uT: SHARED.uT, uOrb: SHARED.uOrb, uSpark: SHARED.uSpark },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ vec4 wp = modelMatrix * vec4(position,1.); vN = normalize(mat3(modelMatrix) * normal); vW = wp.xyz;
      vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform float uS; uniform float uP; uniform float uT; uniform vec3 uOrb; uniform vec3 uSpark;
      varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ vec3 n = normalize(vN); float ndv = max(dot(n, normalize(vV)), 0.); float f = pow(1. - ndv, uP);
        float fw = pow(1. - ndv, 1.6);
        // diagonal band of light that sweeps across the bevels every few seconds
        float sw = fract(uT * .14); float pos = dot(vW.xy, normalize(vec2(.8, .6))) * .22 + .5;
        float band = exp(-pow((pos - (sw * 1.8 - .4)) * 9., 2.));
        vec3 shine = mix(vec3(1.,.95,1.), vec3(.8,1.,.35), .5 + .5 * sin(vW.y * 2.5 + uT)) * band * fw * .75;
        // violet glow on the edges facing the orbiting orb
        vec3 tl = uOrb - vW; float dl = length(tl); float wo = max(dot(n, tl / dl), 0.);
        vec3 orb = vec3(.75,.35,1.) * pow(wo, 3.) * fw * .9 / (1. + dl * dl * 2.2);
        vec3 ts = uSpark - vW; float ds = length(ts); float wsp = max(dot(n, ts / ds), 0.);
        vec3 spk = vec3(.8,1.,.3) * pow(wsp, 2.) * fw * 1.1 / (1. + ds * ds * 9.);
        float wl = max(dot(n, normalize(vec3(1., -.45, .25))), 0.);
        float ww = max(dot(n, normalize(vec3(-.75, -1., .35))), 0.);
        float wv = max(dot(n, normalize(vec3(-1., .55, .1))), 0.);
        float wt = max(dot(n, normalize(vec3(.1, 1., .4))), 0.);
        vec3 c = vec3(.68,.92,.2) * pow(wl,1.6) * 1.35 + vec3(.85,.88,.8) * pow(ww,2.2) * .55
               + vec3(.5,.28,1.) * pow(wv,2.) * .65 + vec3(.75,.85,.6) * pow(wt,3.) * .35;
        gl_FragColor = vec4(min(c * f * uS, vec3(.6)) + (shine + orb + spk) * uS, 1.); }`,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });

  const mask = new THREE.Group();
  scene.add(mask);
  const add = (mesh, rim = 0, wide) => {
    mask.add(mesh);
    if (rim) { const r = new THREE.Mesh(mesh.geometry, rimMat(rim, wide)); r.position.copy(mesh.position); r.rotation.copy(mesh.rotation); r.scale.copy(mesh.scale); mask.add(r); }
    return mesh;
  };

  // ---- the ALIAS hood logo, traced from its line art (222 x 262 units) and extruded with rounded bevels ----
  const SC = 0.024, CX = 111, CY = 131;
  const V = (x, y) => new THREE.Vector2((x - CX) * SC, -(y - CY) * SC);
  const bez = (p0, p1, p2, p3, n, out) => { for (let i = out.length ? 1 : 0; i <= n; i++) { const t = i / n, u = 1 - t;
      out.push(new THREE.Vector2(u*u*u*p0.x + 3*u*u*t*p1.x + 3*u*t*t*p2.x + t*t*t*p3.x, u*u*u*p0.y + 3*u*u*t*p1.y + 3*u*t*t*p2.y + t*t*t*p3.y)); } };
  const path = (str, n = 40) => { // M x y C ... (absolute) only
    const nums = str.match(/-?\d+(\.\d+)?/g).map(Number); const pts = []; let cur = V(nums[0], nums[1]);
    for (let k = 2; k + 5 < nums.length + 0; k += 6) { const a = V(nums[k], nums[k+1]), b = V(nums[k+2], nums[k+3]), c = V(nums[k+4], nums[k+5]); bez(cur, a, b, c, n, pts); cur = c; }
    return pts; };
  // turn a centreline into a closed ribbon outline with round caps
  const ribbon = (pts, w) => {
    const L = [], R = [], h = w / 2;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const t = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize(), nrm = new THREE.Vector2(-t.y, t.x);
      L.push(pts[i].clone().addScaledVector(nrm, h)); R.push(pts[i].clone().addScaledVector(nrm, -h));
    }
    const cap = (c, from, steps = 12) => { const out = []; for (let s2 = 1; s2 < steps; s2++) { const an = from - Math.PI * s2 / steps; out.push(new THREE.Vector2(c.x + Math.cos(an) * h, c.y + Math.sin(an) * h)); } return out; };
    const e = pts[pts.length - 1], te = new THREE.Vector2().subVectors(e, pts[pts.length - 2]).normalize();
    const s0 = pts[0], ts = new THREE.Vector2().subVectors(pts[1], s0).normalize();
    const outline = [...L, ...cap(e, Math.atan2(te.y, te.x) + Math.PI / 2), ...R.reverse(), ...cap(s0, Math.atan2(ts.y, ts.x) - Math.PI / 2)];
    return new THREE.Shape(outline);
  };
  const extrude = (shape, depth, bevel, z, mat) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .9, bevelSegments: 8, curveSegments: 48 });
    const m = new THREE.Mesh(g, mat); m.position.z = z; return m;
  };
  // hood split into two halves so the long bottom ends can cross over each other
  const HOOD_L = 'M128 276 C70 262 2 215 2 160 C2 96 62 14 111 2';
  const HOOD_R = 'M111 2 C160 14 220 96 220 160 C220 215 152 262 94 276';
  const HOOD = 'M86 258 C38 232 2 200 2 160 C2 96 62 14 111 2 C160 14 220 96 220 162 C220 202 186 232 138 258';
  const FACE = 'M80 262 C40 232 18 200 18 166 C18 126 60 98 111 98 C162 98 204 126 204 166 C204 200 182 232 142 262';
  const BAND = 'M50 166 C72 180 96 182 111 171 C126 182 150 180 172 166';
  const CHIN = 'M52 170 C54 218 84 246 111 246 C138 246 168 218 170 170';

  // ---- ALIAS hood: solid extruded logo shapes, traced from the logo bitmap (units: 1 = ~110px of the 8x logo) ----
  const D = {"hood":[[-0.093,2.573],[-0.243,2.539],[-0.385,2.478],[-0.517,2.399],[-0.641,2.308],[-0.758,2.208],[-0.869,2.101],[-0.975,1.989],[-1.074,1.871],[-1.169,1.75],[-1.26,1.625],[-1.347,1.498],[-1.432,1.37],[-1.513,1.239],[-1.592,1.106],[-1.667,0.972],[-1.739,0.835],[-1.807,0.697],[-1.871,0.557],[-1.931,0.415],[-1.987,0.271],[-2.04,0.127],[-2.089,-0.019],[-2.133,-0.167],[-2.172,-0.316],[-2.205,-0.467],[-2.23,-0.619],[-2.244,-0.772],[-2.245,-0.926],[-2.229,-1.079],[-2.192,-1.229],[-2.137,-1.372],[-2.066,-1.509],[-1.98,-1.637],[-1.884,-1.757],[-1.778,-1.869],[-1.666,-1.975],[-1.547,-2.073],[-1.423,-2.164],[-1.294,-2.248],[-1.162,-2.328],[-1.027,-2.402],[-0.888,-2.469],[-0.742,-2.518],[-0.746,-2.429],[-0.864,-2.33],[-0.986,-2.236],[-1.107,-2.14],[-1.225,-2.041],[-1.339,-1.937],[-1.448,-1.829],[-1.553,-1.715],[-1.65,-1.596],[-1.738,-1.469],[-1.812,-1.334],[-1.869,-1.191],[-1.906,-1.042],[-1.923,-0.889],[-1.919,-0.735],[-1.894,-0.583],[-1.85,-0.436],[-1.788,-0.295],[-1.71,-0.162],[-1.617,-0.04],[-1.509,0.071],[-1.391,0.17],[-1.265,0.257],[-1.131,0.335],[-0.992,0.401],[-0.848,0.456],[-0.701,0.5],[-0.55,0.535],[-0.398,0.56],[-0.245,0.576],[-0.091,0.584],[0.063,0.585],[0.217,0.577],[0.37,0.561],[0.522,0.537],[0.672,0.502],[0.819,0.457],[0.963,0.401],[1.102,0.335],[1.235,0.258],[1.362,0.17],[1.48,0.071],[1.587,-0.04],[1.68,-0.163],[1.757,-0.296],[1.817,-0.438],[1.858,-0.586],[1.879,-0.739],[1.881,-0.893],[1.864,-1.046],[1.825,-1.195],[1.767,-1.337],[1.692,-1.472],[1.604,-1.598],[1.507,-1.718],[1.402,-1.83],[1.291,-1.938],[1.177,-2.042],[1.06,-2.142],[0.941,-2.239],[0.82,-2.334],[0.702,-2.434],[0.713,-2.519],[0.859,-2.469],[0.998,-2.404],[1.134,-2.331],[1.267,-2.253],[1.396,-2.168],[1.52,-2.077],[1.637,-1.977],[1.749,-1.871],[1.853,-1.757],[1.949,-1.637],[2.034,-1.509],[2.106,-1.373],[2.161,-1.229],[2.198,-1.079],[2.217,-0.926],[2.217,-0.772],[2.203,-0.619],[2.178,-0.467],[2.146,-0.316],[2.108,-0.167],[2.062,-0.02],[2.011,0.125],[1.956,0.269],[1.898,0.412],[1.838,0.554],[1.774,0.694],[1.706,0.833],[1.635,0.969],[1.56,1.104],[1.481,1.236],[1.399,1.366],[1.312,1.494],[1.223,1.62],[1.131,1.744],[1.037,1.865],[0.938,1.983],[0.833,2.096],[0.723,2.204],[0.607,2.305],[0.483,2.397],[0.352,2.477],[0.21,2.538],[0.06,2.572]],"brow":[[-0.002,1.367],[0.072,1.369],[0.146,1.362],[0.22,1.352],[0.292,1.338],[0.364,1.317],[0.434,1.294],[0.503,1.267],[0.57,1.236],[0.636,1.202],[0.7,1.164],[0.761,1.122],[0.82,1.077],[0.877,1.029],[0.93,0.978],[0.978,0.922],[1.004,0.853],[0.953,0.811],[0.88,0.825],[0.809,0.847],[0.738,0.867],[0.665,0.883],[0.593,0.901],[0.521,0.917],[0.448,0.93],[0.374,0.938],[0.3,0.946],[0.227,0.953],[0.153,0.96],[0.079,0.963],[0.005,0.964],[-0.07,0.964],[-0.144,0.964],[-0.218,0.961],[-0.292,0.954],[-0.365,0.946],[-0.439,0.938],[-0.513,0.929],[-0.586,0.917],[-0.658,0.9],[-0.73,0.882],[-0.802,0.864],[-0.873,0.843],[-0.945,0.827],[-1.008,0.855],[-0.988,0.923],[-0.939,0.978],[-0.883,1.028],[-0.826,1.074],[-0.766,1.119],[-0.704,1.159],[-0.64,1.196],[-0.574,1.23],[-0.507,1.261],[-0.437,1.287],[-0.366,1.31],[-0.295,1.33],[-0.223,1.347],[-0.15,1.358],[-0.076,1.363]],"mask":[[-1.106,-0.692],[-1.172,-0.736],[-1.197,-0.814],[-1.195,-0.896],[-1.183,-0.977],[-1.167,-1.057],[-1.148,-1.137],[-1.123,-1.216],[-1.093,-1.292],[-1.059,-1.367],[-1.021,-1.439],[-0.978,-1.51],[-0.933,-1.578],[-0.885,-1.645],[-0.834,-1.709],[-0.781,-1.772],[-0.727,-1.834],[-0.673,-1.896],[-0.617,-1.955],[-0.557,-2.012],[-0.493,-2.063],[-0.424,-2.108],[-0.352,-2.148],[-0.277,-2.179],[-0.198,-2.203],[-0.117,-2.219],[-0.035,-2.225],[0.046,-2.218],[0.127,-2.202],[0.206,-2.179],[0.282,-2.148],[0.355,-2.11],[0.424,-2.066],[0.49,-2.017],[0.552,-1.964],[0.611,-1.907],[0.669,-1.848],[0.723,-1.786],[0.774,-1.722],[0.82,-1.654],[0.865,-1.585],[0.908,-1.515],[0.948,-1.444],[0.985,-1.37],[1.021,-1.297],[1.054,-1.221],[1.084,-1.145],[1.11,-1.067],[1.137,-0.99],[1.16,-0.911],[1.17,-0.829],[1.159,-0.749],[1.092,-0.713],[1.016,-0.744],[0.946,-0.786],[0.873,-0.824],[0.796,-0.854],[0.717,-0.874],[0.635,-0.878],[0.554,-0.866],[0.475,-0.844],[0.396,-0.82],[0.318,-0.794],[0.239,-0.772],[0.159,-0.755],[0.077,-0.744],[-0.005,-0.74],[-0.087,-0.746],[-0.168,-0.757],[-0.248,-0.775],[-0.327,-0.797],[-0.405,-0.823],[-0.484,-0.847],[-0.565,-0.859],[-0.646,-0.852],[-0.724,-0.826],[-0.798,-0.791],[-0.871,-0.753],[-0.946,-0.719],[-1.024,-0.694]],"eyeL":[[-0.935,-0.113],[-0.977,-0.128],[-1.016,-0.15],[-1.044,-0.185],[-1.054,-0.228],[-1.044,-0.271],[-1.024,-0.311],[-0.999,-0.349],[-0.97,-0.384],[-0.936,-0.412],[-0.9,-0.439],[-0.862,-0.463],[-0.823,-0.486],[-0.782,-0.503],[-0.739,-0.516],[-0.695,-0.525],[-0.651,-0.532],[-0.606,-0.536],[-0.561,-0.535],[-0.517,-0.528],[-0.474,-0.518],[-0.432,-0.5],[-0.395,-0.476],[-0.364,-0.443],[-0.348,-0.402],[-0.349,-0.357],[-0.364,-0.315],[-0.392,-0.28],[-0.427,-0.252],[-0.464,-0.227],[-0.502,-0.202],[-0.542,-0.183],[-0.584,-0.166],[-0.626,-0.152],[-0.669,-0.138],[-0.712,-0.126],[-0.756,-0.117],[-0.801,-0.11],[-0.845,-0.109],[-0.89,-0.109]],"eyeR":[[0.747,-0.112],[0.702,-0.119],[0.658,-0.128],[0.614,-0.141],[0.572,-0.155],[0.529,-0.169],[0.486,-0.184],[0.446,-0.205],[0.407,-0.229],[0.372,-0.256],[0.34,-0.289],[0.317,-0.327],[0.303,-0.37],[0.311,-0.414],[0.333,-0.454],[0.366,-0.485],[0.405,-0.507],[0.448,-0.522],[0.492,-0.531],[0.537,-0.536],[0.582,-0.536],[0.627,-0.533],[0.672,-0.525],[0.716,-0.517],[0.759,-0.504],[0.8,-0.484],[0.839,-0.462],[0.878,-0.438],[0.914,-0.411],[0.947,-0.38],[0.975,-0.344],[0.999,-0.306],[1.014,-0.264],[1.016,-0.219],[0.999,-0.177],[0.967,-0.146],[0.926,-0.127],[0.882,-0.116],[0.837,-0.11],[0.792,-0.109]]};
  const K = 1.05; // match the previous mask's overall size in frame
  const pts = a => a.map(p => new THREE.Vector2(p[0] * K, p[1] * K));
  const ctr = a => { let x = 0, y = 0; a.forEach(p => { x += p.x; y += p.y; }); return new THREE.Vector2(x / a.length, y / a.length); };
  // hood with the brow cut out of it
  const hoodShape = new THREE.Shape(pts(D.hood));
  hoodShape.holes.push(new THREE.Path(pts(D.brow)));
  add(extrude(hoodShape, .38, .07, -.19, shell), 1.2, 5);
  // lower face mask (shield with wavy top edge)
  add(extrude(new THREE.Shape(pts(D.mask)), .22, .06, -.1, faceMat), 1.0, 5);

  // glowing eyes: shapes re-centred so blinking scales around their own centre
  const eyes = [];
  let eyeYsum = 0;
  [D.eyeL, D.eyeR].forEach(e => {
    const p2 = pts(e), c = ctr(p2);
    const m = extrude(new THREE.Shape(p2.map(q => q.clone().sub(c))), .12, .04, 0, eyeMat);
    m.position.set(c.x, c.y, 0.06);
    mask.add(m); eyes.push(m); eyeYsum += c.y;
  });
  const EYE_Y = eyeYsum / 2;

  // ---------- lights (kept low; rim shader does the edge work) ----------
  scene.add(new THREE.AmbientLight(0x2c2438, 0.45));
  const eyeLight = new THREE.PointLight(0xb8d84a, 1.1, 2.4, 2); eyeLight.position.set(0, EYE_Y, 1.3); mask.add(eyeLight);
  const key = new THREE.DirectionalLight(0x9a90b0, 0.12); key.position.set(-2, 3, 4); scene.add(key);

  // ---------- moving lights: purple orb circling the face + sparks running along the hood rim ----------
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.12, 'rgba(255,255,255,.9)'); r.addColorStop(.3, 'rgba(255,255,255,.28)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const glow = (color, size) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    sp.scale.setScalar(size); return sp; };
  const orb = new THREE.Group();
  orb.add(glow(0xc070ff, .7), glow(0xffffff, .16));
  const orbLight = new THREE.PointLight(0xa45cff, 2.4, 3.2, 1.6); orb.add(orbLight);
  mask.add(orb);
  // closed path along the hood outline, on its front face
  const HZ = -.19 + .38 + .07;
  const rimCurve = new THREE.CatmullRomCurve3(pts(D.hood).map(q => new THREE.Vector3(q.x, q.y, HZ)), true);
  const sparks = [[0xd8ff4a, .0, .045], [0xffffff, .5, -.032]].map(([c, off, spd]) => {
    const g2 = new THREE.Group(); g2.add(glow(c, .22), glow(0xffffff, .06));
    const l = new THREE.PointLight(c, .9, .9, 2); g2.add(l); mask.add(g2); return { g: g2, off, spd };
  });
  const wp = new THREE.Vector3();

  // ---------- post: bloom + radial chromatic aberration, vignette, grain ----------
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.45, 0.35, 0.95);
  composer.addPass(bloom);
  const fx = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uCA: { value: 0.0016 }, uGrain: { value: 0.014 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform float uCA; uniform float uGrain; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime) * 43758.5453); }
      void main(){ vec2 d = vUv - .5; float r2 = dot(d,d);
        vec2 o = d * uCA * (0.4 + r2 * 3.);
        vec3 c = vec3(texture2D(tDiffuse, vUv + o).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - o).b);
        c *= 1. - r2 * .55;
        c += (h(vUv * 900.) - .5) * uGrain;
        gl_FragColor = vec4(c, 1.); }`,
  });
  composer.addPass(fx);
  composer.addPass(new OutputPass());

  // ---------- sizing ----------
  let W = 1, H = 1;
  const resize = () => {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
    renderer.setSize(W, H, false); composer.setSize(W, H); bloom.setSize(W, H);
    camera.aspect = W / H; camera.updateProjectionMatrix();
  };
  resize();
  let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(resize, 120); };
  addEventListener('resize', onResize, { passive: true });
  let raf = 0;

  let mx = 0, my = 0, tx = 0, ty = 0;
  const onMove = e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; };
  addEventListener('mousemove', onMove, { passive: true });

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  // rest: hood fills ~80% of the viewport height, eyes a little below centre
  const start = new THREE.Vector3(0, 0.15, 10.6), end = new THREE.Vector3(0, EYE_Y, 1.55);
  const look0 = new THREE.Vector3(0, 0.15, 0), look1 = new THREE.Vector3(0, EYE_Y, 0.2);
  let p = 0, pS = 0, visible = true; const t0 = performance.now();
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }); io.observe(hero);

  const camLook = new THREE.Vector3(), startFit = new THREE.Vector3();
  // adaptive quality: if the average frame is slow, step the render resolution down (1.5 -> 1.25 -> 1 -> .8)
  let lastNow = 0, acc = 0, nFr = 0, skip = 0;
  const adapt = now => {
    if (lastNow) { const dt = now - lastNow; if (dt < 100) { acc += dt; nFr++; } }
    lastNow = now;
    if (nFr >= 40) {
      const avg = acc / nFr; acc = 0; nFr = 0;
      if (avg > 21 && quality > 0.8) { quality = Math.max(0.8, quality > 1.25 ? 1.25 : quality > 1 ? 1 : 0.8); renderer.setPixelRatio(quality); resize(); }
    }
  };

  const frame = now => {
    raf = requestAnimationFrame(frame);
    const r = hero.getBoundingClientRect();
    p = clamp(-r.top / (r.height - innerHeight));
    // as the 3D view fades out, the 2D laser/star layer takes over so space stays visible after the zoom
    const cvOp = 1 - clamp((p - 0.62) / 0.2);
    canvas.style.opacity = cvOp; if (fxSrc) fxSrc.style.opacity = (1 - cvOp).toFixed(3);
    if (!visible || p >= 0.999 || document.body.classList.contains('is-loading')) return;
    const t = (now - t0) / 1000;
    pS += (p - pS) * 0.12;
    mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
    const fit = Math.max(1, 0.75 / (W / H));
    const z = smooth(clamp((pS - 0.02) / 0.7)), zz = z * z;
    startFit.copy(start).setZ(start.z * fit);
    camera.position.lerpVectors(startFit, end, zz);
    camLook.copy(look0).lerp(look1, zz);
    camera.lookAt(camLook);
    const idle = reduce ? 0 : 1;
    mask.rotation.y = (Math.sin(t * 0.3) * 0.06 * idle + mx * 0.38) * (1 - zz);
    mask.rotation.x = (-0.1 + Math.sin(t * 0.23) * 0.03 * idle + my * 0.22) * (1 - zz);
    mask.position.y = Math.sin(t * 0.55) * 0.05 * idle;
    const b = t % 6.5, blink = b > 6.25 ? 1 - Math.sin((b - 6.25) / 0.25 * Math.PI) * 0.92 : 1;
    eyes.forEach(e => (e.scale.y = blink));
    eyeLight.intensity = 1.1 * (0.9 + Math.sin(t * 2.1) * 0.06) * (0.6 + 0.4 * blink) * (1 + zz * .6);
    fx.uniforms.uTime.value = t % 10;
    // orb: slow lissajous loop around the face, always in front of the shell
    const ot = reduce ? 1.2 : t * .42;
    orb.position.set(Math.cos(ot) * 1.55, -.55 + Math.sin(ot * 1.37) * 1.25, .6 + Math.sin(ot * .9) * .3);
    const pulse = .85 + .15 * Math.sin(t * 2.6);
    orb.children[0].scale.setScalar(.7 * pulse); orbLight.intensity = 2.4 * pulse * (1 - zz * .7);
    sparks.forEach(s => { const u = ((reduce ? 0 : t * s.spd) + s.off) % 1; rimCurve.getPointAt((u + 1) % 1, s.g.position); });
    mask.updateMatrixWorld();
    SHARED.uT.value = reduce ? 2 : t;
    SHARED.uOrb.value.copy(orb.getWorldPosition(wp));
    SHARED.uSpark.value.copy(sparks[0].g.getWorldPosition(wp));
    if ((skip ^= 1) === 1 || !bgTex) drawBg();   // laser backdrop moves slowly: refresh its texture every other frame
    composer.render();
    adapt(now);
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf); io.disconnect();
    removeEventListener('resize', onResize); clearTimeout(rt); removeEventListener('mousemove', onMove);
    if (fxSrc) fxSrc.style.opacity = '';
    scene.traverse(o => { o.geometry?.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m?.dispose?.()); });
    bgTex?.dispose(); glowTex.dispose(); composer.dispose?.(); renderer.dispose();
    document.documentElement.classList.remove('has-3d');
  };
}
