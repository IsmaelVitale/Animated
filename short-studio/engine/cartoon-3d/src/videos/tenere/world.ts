// Complete 3D painted cartoon world for "A Árvore Mais Solitária do Mundo":
// Sahara dunes, sky dome, painted cumulus clouds, golden sun disc + halo, iconic lone acacia tree (Arbre du Ténéré),
// wooden desert signpost (unlit face), 3 stylized 3D camels, 1973 vintage desert cargo truck with spinning wheels,
// National Museum of Niger gallery room (parquet floor, marble pedestal, red velvet ropes, spotlight, preserved trunk),
// and the iconic metal tree monument. All world geometry uses twoTone() + InkPass outlines; actors/sky/clouds on NOINK.
import * as THREE from "three";
import {
  ctex, rep, sandHD, barkHD, foliageHD, rockHD, paintMetalHD, parquetHD, marbleHD, sculptureMetalHD, planksHD, cloudHD,
} from "./paint";
import { Pen, fxDesertSign } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, MUSEUM, CRASH_T, duneY, camAt, truckAt, treeFallAt } from "./story";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const lam = (opts: THREE.MeshLambertMaterialParameters, liftK = 1) =>
  twoTone(new THREE.MeshLambertMaterial(opts), liftK);

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 54, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
const smokeTex = () => ctex("truckSmoke", 256, 256, (g) => {
  const p = new Pen(g);
  for (const [x, y, r, c] of [[95, 145, 58, "#8c8b94"], [150, 118, 68, "#a4a3ac"], [168, 162, 52, "#8c8b94"], [120, 96, 48, "#bab9c2"]] as const)
    p.ell(x, y, r, r * 0.85, c, 0);
});
const signTex = () => ctex("desertSign", 600, 350, (g) => fxDesertSign(new Pen(g)));
const paintingTex = (seed: number) => ctex("musePaint" + seed, 256, 192, (g) => {
  g.fillStyle = seed === 0 ? "#8dbbe8" : "#f4b97c";
  g.fillRect(0, 0, 256, 192);
  g.fillStyle = seed === 0 ? "#ddb172" : "#c88248";
  g.beginPath(); g.moveTo(0, 130); g.quadraticCurveTo(90, 95, 175, 125); g.quadraticCurveTo(220, 140, 256, 118); g.lineTo(256, 192); g.lineTo(0, 192); g.fill();
  g.fillStyle = "#5f8c3e";
  g.beginPath(); g.ellipse(128, 86, 44, 16, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#6e4c30";
  g.fillRect(123, 94, 10, 42);
});

const meshOf = (geo: THREE.BufferGeometry, mat: THREE.Material, cast = true, recv = true) => {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast; m.receiveShadow = recv;
  return m;
};

/** Helper: cylinder connecting two 3D points */
const limbBetween = (a: THREE.Vector3, b: THREE.Vector3, rBot: number, rTop: number, mat: THREE.Material, seg = 10) => {
  const len = a.distanceTo(b);
  const g = new THREE.CylinderGeometry(rTop, rBot, len, seg);
  const m = meshOf(g, mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
  return m;
};

/** Build the iconic lone Sahara Acacia (Arbre du Ténéré): gnarled branching trunk + wide umbrella foliage domes */
function buildAcaciaTree(barkMat: THREE.Material, leafMat: THREE.Material, leafLightMat: THREE.Material, bareOnly = false) {
  const g = new THREE.Group();
  // Gnarled lower trunk curving slightly + overlapped seamless joint + forked main limbs
  const p0 = V(0, -0.1, 0), p1 = V(0.10, 1.35, 0.04), p2 = V(-0.04, 2.55, -0.04);
  g.add(limbBetween(p0, p1.clone().add(V(0, 0.14, 0)), 0.36, 0.27, barkMat, 10));
  g.add(limbBetween(p1.clone().add(V(0, -0.12, 0)), p2.clone().add(V(0, 0.12, 0)), 0.28, 0.20, barkMat, 10));
  const joint = meshOf(new THREE.SphereGeometry(0.275, 10, 8), barkMat);
  joint.position.copy(p1); g.add(joint);
  const crownJoint = meshOf(new THREE.SphereGeometry(0.22, 10, 8), barkMat);
  crownJoint.position.copy(p2); g.add(crownJoint);
  // Exposed gnarled roots gripping the sand
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    g.add(limbBetween(V(Math.cos(a) * 0.72, -0.05, Math.sin(a) * 0.72), V(Math.cos(a) * 0.18, 0.42, Math.sin(a) * 0.18), 0.09, 0.14, barkMat, 7));
  }
  const branches: [THREE.Vector3, THREE.Vector3, number, number][] = [
    [p2, V(-1.45, 3.65, 0.55), 0.16, 0.08],
    [p2, V(1.55, 3.85, -0.45), 0.16, 0.08],
    [p2, V(0.25, 4.15, 1.15), 0.14, 0.07],
    [p2, V(-0.45, 4.0, -1.25), 0.14, 0.07],
    [V(-0.8, 3.15, 0.28), V(-2.0, 3.85, -0.35), 0.1, 0.055],
    [V(0.85, 3.25, -0.25), V(2.1, 3.9, 0.45), 0.1, 0.055],
  ];
  for (const [a, b, rb, rt] of branches) g.add(limbBetween(a, b, rb, rt, barkMat, 8));

  if (!bareOnly) {
    // Classic African umbrella acacia layered flat-topped canopy pads
    const pads: [number, number, number, number, number, number, boolean][] = [
      [0.0,  4.55,  0.0,  2.25, 0.82, 1.95, true],
      [-1.55, 4.05,  0.45, 1.55, 0.65, 1.35, false],
      [1.65,  4.15, -0.35, 1.6,  0.66, 1.4,  true],
      [0.35,  4.3,   1.25, 1.35, 0.58, 1.2,  false],
      [-0.55, 4.2,  -1.25, 1.4,  0.6,  1.25, true],
      [-2.15, 3.95, -0.35, 1.05, 0.48, 0.95, false],
      [2.15,  4.0,   0.55, 1.1,  0.5,  1.0,  false],
      [0.1,   4.95, -0.1,  1.35, 0.55, 1.15, true],
    ];
    for (const [x, y, z, rx, ry, rz, hi] of pads) {
      const m = meshOf(new THREE.IcosahedronGeometry(1, 2), hi ? leafLightMat : leafMat);
      m.position.set(x, y, z);
      m.scale.set(rx, ry, rz);
      g.add(m);
    }
  }
  return g;
}

/** Build the real-life-inspired iconic Metal Tree Monument of Ténéré (tubular welded sculpture with geometric plates) */
function buildMetalMonument(steelMat: THREE.Material, copperMat: THREE.Material) {
  const g = new THREE.Group();
  // Concrete/stone circular desert plinth base
  const base = meshOf(new THREE.CylinderGeometry(0.95, 1.15, 0.35, 12), lam({ map: marbleHD(), color: "#d4c3aa" }));
  base.position.y = 0.175;
  g.add(base);
  // Central welded tubular trunk
  g.add(limbBetween(V(0, 0.3, 0), V(0, 2.55, 0), 0.14, 0.11, steelMat, 10));
  // Welded collar rings on trunk
  for (const y of [0.9, 1.7, 2.45]) {
    const ring = meshOf(new THREE.TorusGeometry(0.18, 0.045, 8, 16), copperMat);
    ring.rotation.x = Math.PI / 2; ring.position.y = y;
    g.add(ring);
  }
  // Geometric branching steel pipes + angular sheet-metal canopy plates
  const arms: [THREE.Vector3, THREE.Vector3][] = [
    [V(0, 2.35, 0), V(-1.6, 3.65, 0.55)],
    [V(0, 2.45, 0), V(1.65, 3.85, -0.4)],
    [V(0, 2.5, 0),  V(0.35, 4.15, 1.35)],
    [V(0, 2.5, 0),  V(-0.4, 4.05, -1.35)],
    [V(0, 2.55, 0), V(0.0, 4.6, 0.0)],
  ];
  for (const [a, b] of arms) {
    g.add(limbBetween(a, b, 0.08, 0.055, steelMat, 8));
    // Geometric flat metal leaf plate & welded steel halo at each branch tip
    const plate = meshOf(new THREE.CylinderGeometry(0.68, 0.68, 0.07, 6), copperMat);
    plate.position.copy(b);
    plate.rotation.set(0.15 * Math.sign(b.z), 0.4, -0.15 * Math.sign(b.x));
    g.add(plate);
    const hoop = meshOf(new THREE.TorusGeometry(0.45, 0.04, 8, 14), steelMat);
    hoop.position.copy(b).add(V(0, 0.16, 0));
    hoop.rotation.x = Math.PI / 2;
    g.add(hoop);
  }
  // Wide signature metal crown ring connecting the branches
  const crown = meshOf(new THREE.TorusGeometry(1.45, 0.06, 8, 24), steelMat);
  crown.rotation.x = Math.PI / 2; crown.position.y = 3.88;
  g.add(crown);
  return g;
}

/** Stylized 3D painted camel with animated legs */
function buildCamel(coatHex: string, blanketHex: string) {
  const g = new THREE.Group();
  const coat = lam({ color: coatHex });
  const dark = lam({ color: "#5e412c" });
  const blanket = lam({ color: blanketHex });

  // Body + hump
  const torso = meshOf(new THREE.BoxGeometry(0.72, 0.66, 1.48), coat);
  torso.position.set(0, 1.28, 0); g.add(torso);
  const hump = meshOf(new THREE.IcosahedronGeometry(0.44, 1), coat);
  hump.scale.set(0.85, 1.15, 1.05); hump.position.set(0, 1.72, -0.05); g.add(hump);
  // Colorful woven saddle blanket
  const pad = meshOf(new THREE.BoxGeometry(0.78, 0.34, 0.84), blanket);
  pad.position.set(0, 1.48, -0.05); g.add(pad);
  // Curved neck + head
  const neck = meshOf(new THREE.BoxGeometry(0.28, 0.88, 0.32), coat);
  neck.position.set(0, 1.76, 0.82); neck.rotation.x = 0.38; g.add(neck);
  const head = meshOf(new THREE.BoxGeometry(0.32, 0.3, 0.56), coat);
  head.position.set(0, 2.15, 1.12); g.add(head);
  // 4 pivotable legs
  const legs: THREE.Mesh[] = [];
  for (const [lx, lz] of [[-0.24, 0.52], [0.24, 0.52], [-0.24, -0.52], [0.24, -0.52]]) {
    const legGeo = new THREE.BoxGeometry(0.16, 1.08, 0.18);
    legGeo.translate(0, -0.54, 0);
    const leg = meshOf(legGeo, dark);
    leg.position.set(lx, 1.08, lz);
    g.add(leg);
    legs.push(leg);
  }
  return { group: g, legs };
}

/** 1973 Vintage Desert Cargo Truck (turquoise cab, cream roof, wooden cargo rails, canvas tarp, 4 spinning wheels) */
function buildTruck() {
  const g = new THREE.Group();
  const bodyMat = lam({ map: paintMetalHD("truckTeal", "#3e8b8c") });
  const roofMat = lam({ map: paintMetalHD("truckCream", "#ece0c6") });
  const woodMat = lam({ map: planksHD() });
  const tarpMat = lam({ color: "#d8c398" });
  const ironMat = lam({ color: "#3d4148" });
  const tireMat = lam({ color: "#27292e" });
  const rimMat = lam({ color: "#d5cbb8" });
  const glassMat = lam({ color: "#7aa6d4" });
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.1) }); // HDR emissive glint

  // Chassis rails
  const chassis = meshOf(new THREE.BoxGeometry(1.9, 0.28, 4.9), ironMat);
  chassis.position.set(0, 0.62, -0.2); g.add(chassis);
  // Front steel bumper
  const bumper = meshOf(new THREE.BoxGeometry(2.12, 0.26, 0.24), ironMat);
  bumper.position.set(0, 0.68, 2.34); g.add(bumper);
  // Vintage rounded-box engine hood
  const hood = meshOf(new THREE.BoxGeometry(1.68, 0.82, 1.35), bodyMat);
  hood.position.set(0, 1.16, 1.56); g.add(hood);
  // Front radiator grille
  const grille = meshOf(new THREE.BoxGeometry(1.32, 0.56, 0.1), ironMat);
  grille.position.set(0, 1.14, 2.24); g.add(grille);
  // Headlights
  for (const sx of [-0.66, 0.66]) {
    const hl = meshOf(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12), lampMat, false, false);
    hl.rotation.x = Math.PI / 2; hl.position.set(sx, 1.16, 2.26); g.add(hl);
  }
  // Cab body (lower doors + back wall + pillars + roof, leaving open side windows so 2D driver shows cleanly!)
  const cabLow = meshOf(new THREE.BoxGeometry(1.96, 0.72, 1.32), bodyMat);
  cabLow.position.set(0, 1.12, 0.28); g.add(cabLow);
  const cabBack = meshOf(new THREE.BoxGeometry(1.96, 1.55, 0.18), bodyMat);
  cabBack.position.set(0, 1.54, -0.3); g.add(cabBack);
  const cabRoof = meshOf(new THREE.BoxGeometry(2.04, 0.18, 1.44), roofMat);
  cabRoof.position.set(0, 2.38, 0.28); g.add(cabRoof);
  // Open windshield frame (translucent glass so 2D cartoon driver is clearly visible through cab!)
  const glassTrans = new THREE.MeshBasicMaterial({ color: "#a8d4f4", transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide });
  const wind = meshOf(new THREE.BoxGeometry(1.74, 0.78, 0.05), glassTrans, false, false);
  wind.position.set(0, 1.88, 0.9); wind.rotation.x = -0.15; wind.layers.set(NOINK); g.add(wind);
  for (const sx of [-0.9, 0.9]) {
    const p = meshOf(new THREE.BoxGeometry(0.14, 0.85, 0.14), bodyMat);
    p.position.set(sx, 1.88, 0.88); g.add(p);
  }
  // Cargo bed (wooden planks + side slats + tan desert canvas tarp)
  const bed = meshOf(new THREE.BoxGeometry(2.08, 0.62, 2.45), woodMat);
  bed.position.set(0, 1.12, -1.65); g.add(bed);
  const tarp = meshOf(new THREE.CylinderGeometry(1.02, 1.02, 2.32, 10, 1, false, 0, Math.PI), tarpMat);
  tarp.rotation.z = Math.PI / 2; tarp.rotation.y = Math.PI / 2;
  tarp.position.set(0, 1.42, -1.65); g.add(tarp);

  // 4 chunky wheels
  const wheels: THREE.Group[] = [];
  for (const [wx, wz] of [[-1.02, 1.45], [1.02, 1.45], [-1.02, -1.55], [1.02, -1.55]]) {
    const wg = new THREE.Group();
    const tire = meshOf(new THREE.CylinderGeometry(0.52, 0.52, 0.36, 16), tireMat);
    tire.rotation.z = Math.PI / 2; wg.add(tire);
    const hub = meshOf(new THREE.CylinderGeometry(0.24, 0.24, 0.4, 10), rimMat);
    hub.rotation.z = Math.PI / 2; wg.add(hub);
    wg.position.set(wx, 0.52, wz);
    g.add(wg);
    wheels.push(wg);
  }
  return { group: g, wheels, hood };
}

/** Build the National Museum of Niger gallery room at MUSEUM (x=220, y=0, z=0) */
function buildMuseum(barkMat: THREE.Material) {
  const g = new THREE.Group();
  g.position.set(...MUSEUM);
  const floorMat = lam({ map: rep(parquetHD(), 4, 4) });
  const wallMat = lam({ color: "#efe6d4" });
  const trimMat = lam({ color: "#c9b89c" });
  const marbleMat = lam({ map: marbleHD() });
  const brassMat = lam({ color: "#d4a64a" });
  const ropeMat = lam({ color: "#a82a2e" });
  const frameMat = lam({ color: "#68442a" });

  // Floor & 3 gallery walls (open toward +z where the camera sits)
  const floor = meshOf(new THREE.PlaneGeometry(18, 18), floorMat, false, true);
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const backWall = meshOf(new THREE.BoxGeometry(18, 7.5, 0.4), wallMat, false, true);
  backWall.position.set(0, 3.75, -5.2); g.add(backWall);
  const wainscot = meshOf(new THREE.BoxGeometry(18, 1.25, 0.48), trimMat, false, true);
  wainscot.position.set(0, 0.625, -5.18); g.add(wainscot);
  for (const sx of [-9, 9]) {
    const sw = meshOf(new THREE.BoxGeometry(0.4, 7.5, 18), wallMat, false, true);
    sw.position.set(sx, 3.75, 0); g.add(sw);
  }
  // Two framed Sahara paintings on back wall
  for (const [px, seed] of [[-4.0, 0], [4.0, 1]] as const) {
    const fr = meshOf(new THREE.BoxGeometry(2.4, 1.85, 0.14), frameMat);
    fr.position.set(px, 3.1, -4.92); g.add(fr);
    const cv = meshOf(new THREE.PlaneGeometry(2.1, 1.56), new THREE.MeshBasicMaterial({ map: paintingTex(seed) }), false, false);
    cv.position.set(px, 3.1, -4.84); cv.layers.set(NOINK); g.add(cv);
  }
  // Central marble display pedestal
  const step = meshOf(new THREE.BoxGeometry(3.4, 0.25, 2.4), marbleMat);
  step.position.set(0, 0.125, 0); g.add(step);
  const plinth = meshOf(new THREE.BoxGeometry(2.6, 1.05, 1.75), marbleMat);
  plinth.position.set(0, 0.77, 0); g.add(plinth);
  // Brass museum plaque on pedestal front
  const plaque = meshOf(new THREE.BoxGeometry(0.75, 0.32, 0.05), brassMat);
  plaque.position.set(0, 0.82, 0.9); g.add(plaque);
  // Preserved bare leaning trunk of the Ténéré tree mounted on the pedestal!
  const preserved = buildAcaciaTree(barkMat, barkMat, barkMat, true);
  preserved.position.set(-0.25, 1.32, 0);
  preserved.rotation.z = -0.36;
  preserved.scale.setScalar(0.68);
  g.add(preserved);

  // Brass stanchion posts + velvet rope barrier around pedestal
  const corners: [number, number][] = [[-2.35, 1.55], [0, 1.65], [2.35, 1.55], [-2.35, -1.3], [2.35, -1.3]];
  for (const [cx, cz] of corners) {
    const post = meshOf(new THREE.CylinderGeometry(0.045, 0.055, 0.95, 8), brassMat);
    post.position.set(cx, 0.475, cz); g.add(post);
    const ball = meshOf(new THREE.SphereGeometry(0.085, 8, 8), brassMat);
    ball.position.set(cx, 0.98, cz); g.add(ball);
  }
  const ropeSegs: [number, number, number, number][] = [[-2.35, 1.55, 0, 1.65], [0, 1.65, 2.35, 1.55], [-2.35, 1.55, -2.35, -1.3], [2.35, 1.55, 2.35, -1.3]];
  for (const [x0, z0, x1, z1] of ropeSegs) {
    const curve = new THREE.QuadraticBezierCurve3(V(x0, 0.88, z0), V((x0 + x1) / 2, 0.62, (z0 + z1) / 2), V(x1, 0.88, z1));
    g.add(meshOf(new THREE.TubeGeometry(curve, 12, 0.032, 6, false), ropeMat));
  }
  // Soft warm spotlight beam cone overhead (NOINK, additive)
  const beamMat = new THREE.MeshBasicMaterial({
    color: "#fff4d6", transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.3, 5.2, 20, 1, true), beamMat);
  cone.position.set(0, 3.6, 0); cone.layers.set(NOINK); g.add(cone);
  return g;
}

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#d9d8e2", 35, 340);
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private acacia: THREE.Group;
  private metalTree: THREE.Group;
  private signGroup: THREE.Group;
  private camels: { group: THREE.Group; legs: THREE.Mesh[] }[] = [];
  private truck: { group: THREE.Group; wheels: THREE.Group[]; hood: THREE.Mesh };
  private smoke: { m: THREE.Mesh; mat: THREE.MeshBasicMaterial; k: number }[] = [];

  constructor() {
    const R = this.root;
    // ---- Sky dome (5 elevation colour stops, pre-inverted for NEUTRAL tone mapping) ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: {
        c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);

    // ---- Sun disc + additive golden halo ----
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }

    // ---- Lights ----
    this.hemi = new THREE.HemisphereLight("#dcecff", "#c8a472", 0.55);
    this.sun = new THREE.DirectionalLight("#fff3e0", 2.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -28; sc.right = 28; sc.top = 28; sc.bottom = -28; sc.near = 1; sc.far = 160;
    R.add(this.hemi, this.sun, this.sun.target);

    // ---- Painted cumulus clouds ----
    this.cloudMaps = {
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)),
    };
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.25, d = 640 + (i % 3) * 55;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.08, 1.08, 1.08), transparent: true, depthWrite: false, fog: false })
      );
      const w = 140 + (i % 4) * 32;
      m.position.set(Math.cos(a) * d, 115 + (i % 4) * 36, Math.sin(a) * d);
      m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- Sahara Desert Dunes (280 m x 280 m painted terrain) ----
    const terrainGeo = new THREE.PlaneGeometry(280, 280, 96, 96);
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      pos.setY(i, duneY(x, z));
    }
    terrainGeo.computeVertexNormals();
    const terrain = meshOf(terrainGeo, lam({ map: rep(sandHD(), 24, 24) }), false, true);
    R.add(terrain);

    // ---- Scattered sandstone rocks in outer dunes (clear of center & camera rays) ----
    const rockMat = lam({ map: rockHD() });
    const rocks: [number, number, number, number][] = [
      [-14, -12, 1.6, 0.9], [16, -15, 2.2, 1.2], [-22, 8, 2.4, 1.1], [24, 12, 1.9, 1.0],
      [-9, -28, 3.1, 1.8], [13, -34, 2.8, 1.5], [-34, -22, 4.2, 2.3], [32, -26, 3.6, 2.0],
      [9, 18, 0.9, 0.5], [-12, 22, 1.4, 0.75],
    ];
    for (const [rx, rz, sx, sy] of rocks) {
      const m = meshOf(new THREE.DodecahedronGeometry(1, 0), rockMat);
      m.position.set(rx, duneY(rx, rz) + sy * 0.32, rz);
      m.scale.set(sx, sy, sx * 0.85);
      m.rotation.set(0.2, rx * 0.7, 0.15);
      R.add(m);
    }

    // ---- Shared painted wood & foliage materials ----
    const barkMat = lam({ map: barkHD() });
    const leafMat = lam({ map: foliageHD() });
    const leafLightMat = lam({ map: foliageHD(), color: "#b6d884" });

    // ---- Iconic Lone Acacia Tree at (0, 0, 0) ----
    this.acacia = buildAcaciaTree(barkMat, leafMat, leafLightMat, false);
    this.acacia.position.set(0, duneY(0, 0), 0);
    R.add(this.acacia);

    // ---- Metal Tree Monument at (0, 0, 0) (visible in Shot 6) ----
    const steelMat = lam({ map: sculptureMetalHD(), color: "#a8b4c0" });
    const copperMat = lam({ map: paintMetalHD("monCopper", "#c68852") });
    this.metalTree = buildMetalMonument(steelMat, copperMat);
    this.metalTree.position.set(0, duneY(0, 0), 0);
    this.metalTree.visible = false;
    R.add(this.metalTree);

    // ---- Wooden desert signpost (visible in Shot 1 only, unlit face so it stays crisp & readable) ----
    this.signGroup = new THREE.Group();
    const post = meshOf(new THREE.BoxGeometry(0.16, 1.24, 0.16), lam({ map: planksHD() }));
    post.position.set(0, 0.62, 0); this.signGroup.add(post);
    const board = meshOf(new THREE.BoxGeometry(1.55, 0.92, 0.1), lam({ map: planksHD() }));
    board.position.set(0, 1.65, 0); this.signGroup.add(board);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.82), new THREE.MeshBasicMaterial({ map: signTex() }));
    face.position.set(0, 1.65, 0.056); face.layers.set(NOINK); this.signGroup.add(face);
    this.signGroup.position.set(2.05, duneY(2.05, 1.6), 1.6);
    this.signGroup.rotation.y = 0.28;
    R.add(this.signGroup);

    // ---- 3 Stylized Painted Camels (visible in Shot 2) ----
    const camelDefs: [string, string][] = [["#d9a66a", "#c43f38"], ["#cca06a", "#2f6b9a"], ["#e0b478", "#5f8c46"]];
    for (const [cCol, bCol] of camelDefs) {
      const c = buildCamel(cCol, bCol);
      c.group.visible = false;
      R.add(c.group);
      this.camels.push(c);
    }

    // ---- 1973 Vintage Desert Truck ----
    this.truck = buildTruck();
    this.truck.group.visible = false;
    R.add(this.truck.group);

    // ---- Rising hood smoke puffs after the crash ----
    const smTex = smokeTex();
    for (let i = 0; i < 4; i++) {
      const mat = new THREE.MeshBasicMaterial({ map: smTex, transparent: true, opacity: 0.7, depthWrite: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      m.layers.set(NOINK); m.visible = false;
      this.smoke.push({ m, mat, k: i / 4 });
      R.add(m);
    }

    // ---- National Museum of Niger Gallery Room at x = 220 ----
    R.add(buildMuseum(barkMat));
  }

  private sunDirFor(id: number): THREE.Vector3 {
    let dir = this.sunCache.get(id);
    if (!dir) {
      const s = SHOTS[id - 1];
      const L = LIGHTS[s.light];
      const c0 = camAt(id, s.a);
      const fw = V(c0.look[0] - c0.pos[0], 0, c0.look[2] - c0.pos[2]).normalize();
      const rt = V(fw.z, 0, -fw.x); // screen right (Wait: fw x up = (-fw.z, 0, fw.x)? Let's use Three cross!)
      rt.copy(fw).cross(V(0, 1, 0)).normalize();
      const az = ((s.sunAz ?? L.az) * Math.PI) / 180;
      const el = ((s.sunEl ?? L.el) * Math.PI) / 180;
      dir = fw.clone().multiplyScalar(Math.cos(az) * Math.cos(el))
        .addScaledVector(rt, Math.sin(az) * Math.cos(el))
        .addScaledVector(V(0, 1, 0), Math.sin(el))
        .normalize();
      this.sunCache.set(id, dir);
    }
    return dir;
  }

  private applyLight(L: LightPreset, lightName: "day" | "golden", sunDir: THREE.Vector3, camPos: THREE.Vector3, scene: THREE.Scene) {
    const lk = LOOK[lightName];
    TONE.uLitCol.value.set(...L.lit);
    TONE.uShadeCol.value.set(...L.shade);
    TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert;
    TONE.uSideK.value = L.sideK;
    TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...lk.bounce);
    TONE.uSat.value = lk.sat;

    CHAR.uCharTint.value.set(...L.charTint);
    CHAR.uCharShade.value = L.charShade;
    CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad;
    CHAR.uSideTint.value.set(...L.sideTint);

    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias;

    const u = this.skyMat.uniforms;
    lk.sky.c.forEach((hex, idx) => untone(hex, u[`c${idx}`].value));
    const deg = Math.PI / 180;
    (u.e.value as THREE.Vector4).set(lk.sky.e[1] * deg, lk.sky.e[2] * deg, lk.sky.e[3] * deg, lk.sky.e[4] * deg);

    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog;

    const showSun = lightName === "golden";
    this.sunDisc.visible = showSun;
    this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(camPos).addScaledVector(sunDir, 900);
      this.sunDisc.scale.set(115, 115, 1);
      this.sunHalo.position.copy(camPos).addScaledVector(sunDir, 860);
      this.sunHalo.scale.set(420, 420, 1);
    }

    const maps = this.cloudMaps[lightName];
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i];
      (m.material as THREE.MeshBasicMaterial).map = maps[i % 4];
      m.lookAt(camPos);
    }
  }

  update(id: number, f: number, camera: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const s = SHOTS[id - 1];
    const t = f / FPS;
    const c = camAt(id, f);
    camera.position.set(...c.pos);
    camera.fov = c.fov;
    camera.updateProjectionMatrix();
    const lookV = V(...c.look);
    camera.up.set(0, 1, 0);
    camera.lookAt(lookV);
    if (c.roll) camera.rotateZ(c.roll);
    camera.updateMatrixWorld();

    this.sky.position.copy(camera.position);
    const sunDir = this.sunDirFor(id);
    const focusCenter = s.mode === "museum" ? V(...MUSEUM) : V(0, 0, 0);
    this.sun.position.copy(focusCenter).addScaledVector(sunDir, 70);
    this.sun.target.position.copy(focusCenter);
    this.sun.target.updateMatrixWorld();

    this.applyLight(LIGHTS[s.light], s.light, sunDir, camera.position, scene);
    // Keep museum interior fog-free so interior walls stay warm and clean
    if (s.mode === "museum") scene.fog = null;

    // ---- Pose world props per shot ----
    this.signGroup.visible = s.mode === "hook";
    this.acacia.visible = s.mode !== "monument" && s.mode !== "museum";
    this.metalTree.visible = s.mode === "monument";

    // Acacia fall animation on impact (Shot 4)
    const fall = treeFallAt(id, t);
    this.acacia.rotation.set(-fall, 0, fall * 0.25);
    // Gentle desert breeze sway before impact
    if (fall === 0 && this.acacia.visible) {
      this.acacia.rotation.z = Math.sin(t * 2.1) * 0.018;
    }

    // Camels in Shot 2 (walking along sand toward the acacia, framed clearly)
    const showCamels = s.mode === "caravan";
    const dtCar = t - s.a / FPS;
    const camelCoords: [number, number][] = [[3.3, 4.8], [5.1, 7.0], [1.9, 8.6]];
    for (let i = 0; i < this.camels.length; i++) {
      const cm = this.camels[i];
      cm.group.visible = showCamels;
      if (showCamels) {
        const cx = camelCoords[i][0];
        const cz = camelCoords[i][1] - dtCar * 1.1;
        cm.group.position.set(cx, duneY(cx, cz), cz);
        cm.group.rotation.y = Math.PI + (i === 1 ? -0.18 : 0.08);
        const ph = t * 5.2 + i * 1.7;
        cm.legs[0].rotation.x = Math.sin(ph) * 0.34;
        cm.legs[1].rotation.x = -Math.sin(ph) * 0.34;
        cm.legs[2].rotation.x = -Math.sin(ph) * 0.34;
        cm.legs[3].rotation.x = Math.sin(ph) * 0.34;
      }
    }

    // 1973 Desert Truck
    const tr = truckAt(id, t);
    this.truck.group.visible = tr.visible;
    if (tr.visible) {
      this.truck.group.position.set(tr.x, tr.y, tr.z);
      this.truck.group.rotation.set(0, tr.yaw, tr.roll);
      // Slight dented hood tilt after crash!
      this.truck.hood.rotation.x = tr.wrecked ? -0.18 : 0;
      this.truck.hood.position.y = tr.wrecked ? 1.24 : 1.16;
      for (const w of this.truck.wheels) w.rotation.x = tr.wheelSpin;
    }

    // Rising cartoon engine smoke after crash (Shot 4 post-impact & Shot 6)
    const showSmoke = tr.visible && tr.wrecked && (s.mode === "crash" ? t > CRASH_T + 0.15 : true);
    const sinY = Math.sin(tr.yaw), cosY = Math.cos(tr.yaw);
    for (const sm of this.smoke) {
      sm.m.visible = showSmoke;
      if (showSmoke) {
        const u = ((t * 0.85 + sm.k) % 1);
        const sx = tr.x + sinY * 1.85 + Math.sin(u * 5 + sm.k * 6) * 0.35;
        const sz = tr.z + cosY * 1.85;
        sm.m.position.set(sx, tr.y + 1.55 + u * 2.4, sz);
        const sc = 0.65 + u * 1.35;
        sm.m.scale.set(sc, sc, 1);
        sm.mat.opacity = 0.72 * Math.sin(u * Math.PI);
        sm.m.lookAt(camera.position);
      }
    }

    // ---- Stage 2D cartoon cast + FX ----
    const right = V(1, 0, 0).applyQuaternion(camera.quaternion);
    stage(id, f, this.pool, this.actors, this.fxs, this.root, { pos: camera.position, right, sun: sunDir });

    return lookV;
  }
}
