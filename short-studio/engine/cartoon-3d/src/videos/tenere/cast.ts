// Lit 2D cartoon sprites in the 3D Sahara & Museum worlds (canvas pool + cardShade + contact shadows + 2D FX).
// All actors, FX and contact shadows live on layer NOINK so world ink never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, DRIVER, nomad, visitor, fxBurst, fxPuff, fxStars, fxLeaves, fxShadow, fxContact, Expr,
} from "./toon";
import { FPS, SHOTS, MUSEUM, CRASH_T, duneY, truckAt, clamp01 } from "./story";
import { LIGHTS } from "./lights";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}

export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else {
      this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 2;
    }
  }
}

export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; roll?: number; shadow?: boolean;
};
export type FxPlace = {
  key: string; cw: number; ch: number; draw: (p: Pen) => void;
  x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean;
};
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 };

const NOMADS = [0, 1, 2, 3, 4].map((v) => nomad(v));
const VISITORS = [0, 1, 2].map((v) => visitor(v));
const q = (v: number, n = 60) => Math.round(v * n) / n;
const tier = (d: number): [number, number, number] =>
  d < 4.5 ? [1440, 2400, 2.4] : d < 9 ? [960, 1600, 1.6] : d < 20 ? [480, 800, 0.8] : [240, 400, 0.4];

/** Natural per-character blinks (every 1.4-2.4 s, lasting 4 f) */
const blinkAt = (seed: number, f: number) => {
  const period = 48 + ((seed * 17) % 28);
  const k = (f + seed * 13) % period;
  return k === 0 || k === 3 ? 0.5 : k === 1 || k === 2 ? 1 : 0;
};

const toHex = (c: [number, number, number]) =>
  "#" + c.map((v) => Math.round(Math.min(1, Math.max(0, Math.pow(v, 1 / 2.2))) * 255).toString(16).padStart(2, "0")).join("");

export function stage(
  id: number, f: number, pool: Pool, actors: Actor[], fxs: Fx[], parent: THREE.Object3D, cam: CamInfo
) {
  const shot = SHOTS[id - 1];
  const t = f / FPS;
  const lightName = shot.light;
  const L = LIGHTS[lightName];
  // Compute canvas key-light angle from 3D sun relative to camera right/up
  const sunX = cam.sun.dot(cam.right);
  const sunY = cam.sun.y;
  const cLight = Math.atan2(-sunY, sunX);
  const lightKey = Math.round((cLight * 180) / Math.PI / 15) * 15;

  const places: Place[] = [];
  const fxPlaces: FxPlace[] = [];

  // ---------------- Shot 2: Caravan guided by the lone acacia ----------------
  if (shot.mode === "caravan") {
    const dt = t - shot.a / FPS;
    const baseZ = 6.2 - dt * 1.15;
    // Leader walking ahead on the left-center, pointing RIGHT toward the tree!
    const leaderX = -1.65, leaderZ = baseZ - 1.6;
    const lp = ((t * 1.15) % 1 + 1) % 1;
    const lb = blinkAt(1, f);
    places.push({
      key: `nomad0|${q(lp, 30)}|${lb}|${lightKey}`,
      x: leaderX, y: duneY(leaderX, leaderZ), z: leaderZ, scale: 1.0,
      draw: (p) => bodySide(p, NOMADS[0], { phase: lp, expr: "grin", mode: "march", blink: lb, point: true, light: cLight, seed: 2 }),
      mirror: false,
    });
    // 3 companion caravan travelers following along beside the camels
    const offsets: [number, number, number, Expr][] = [
      [1.4,  0.4, 1, "smile"],
      [3.9,  1.8, 2, "smile_closed"],
      [0.3,  2.4, 3, "neutral"],
    ];
    for (const [ox, oz, idx, expr] of offsets) {
      const x = ox, z = baseZ + oz;
      const ph = ((t * 1.05 + idx * 0.27) % 1 + 1) % 1;
      const bl = blinkAt(idx + 3, f);
      places.push({
        key: `nomad${idx}|${q(ph, 30)}|${bl}|${lightKey}`,
        x, y: duneY(x, z), z, scale: 0.96,
        draw: (p) => bodyFront(p, NOMADS[idx], { phase: ph, expr, mode: "stroll", blink: bl, facing: -1, look: -0.5, light: cLight, seed: idx + 4 }),
      });
    }
  }

  // ---------------- Shot 3: Truck driver peeking out / panicking in cab ----------------
  if (shot.mode === "approach") {
    const tr = truckAt(3, t);
    const bl = blinkAt(9, f);
    const expr: Expr = t > 11.9 ? "nervous" : "dazed";
    // Place driver clearly visible in open cab behind translucent windshield
    const sinY = Math.sin(tr.yaw), cosY = Math.cos(tr.yaw);
    const cabX = tr.x + sinY * 0.32;
    const cabZ = tr.z + cosY * 0.32;
    places.push({
      key: `drv_cab|${expr}|${bl}|${lightKey}`,
      x: cabX, y: tr.y + 0.96, z: cabZ, scale: 0.92, shadow: false,
      roll: tr.roll * 1.3,
      draw: (p) => bodyFront(p, DRIVER, { expr, mode: "sit", blink: bl, headTilt: Math.sin(t * 9) * 8, light: cLight, seed: 11 }),
    });
    // Dust puffs behind rear wheels as truck zigzags across sand
    for (let k = 0; k < 4; k++) {
      const age = ((t * 2.4 + k * 0.25) % 1);
      const bx = tr.x - sinY * (2.6 + age * 2.8) + (k % 2 ? 0.65 : -0.65);
      const bz = tr.z - cosY * (2.6 + age * 2.8);
      fxPlaces.push({
        key: `puff|${q(age, 20)}`, cw: 300, ch: 300,
        x: bx, y: duneY(bx, bz) + 0.35 + age * 0.85, z: bz, w: 1.3 + age * 1.4, h: 1.3 + age * 1.4, soft: true,
        draw: (p) => fxPuff(p, age),
      });
    }
  }

  // ---------------- Shot 4: IMPACT! Driver hops out shocked + burst + leaves + sand puffs ----------------
  if (shot.mode === "crash") {
    const dt = t - CRASH_T;
    const tr = truckAt(4, t);
    if (dt < 0) {
      // Just before impact: driver in cab with huge shock eyes
      const sinY = Math.sin(tr.yaw), cosY = Math.cos(tr.yaw);
      places.push({
        key: `drv_pre|${lightKey}`,
        x: tr.x + sinY * 0.45, y: tr.y + 0.95, z: tr.z + cosY * 0.45, scale: 0.85, shadow: false,
        draw: (p) => bodyFront(p, DRIVER, { expr: "shock", mode: "sit", light: cLight, seed: 11 }),
      });
    } else {
      // Popped out beside truck looking utterly stunned!
      const hop = clamp01(dt / 0.32);
      const jumpY = Math.sin(hop * Math.PI) * 1.15;
      const dx = 1.9 + hop * 1.3, dz = 2.6 + hop * 0.7;
      const expr: Expr = dt < 0.55 ? "shock" : "dazed";
      const mode = dt < 0.32 ? "fall" : "stand";
      places.push({
        key: `drv_hit|${expr}|${mode}|${lightKey}`,
        x: dx, y: duneY(dx, dz) + jumpY, z: dz, scale: 1.0,
        draw: (p) => bodyFront(p, DRIVER, { expr, mode, tilt: dt < 0.32 ? 12 : -4, light: cLight, seed: 11 }),
      });
      // Orbiting cartoon stars above driver's head after landing
      if (dt > 0.25) {
        fxPlaces.push({
          key: `stars|${q((dt * 1.8) % 1, 24)}`, cw: 420, ch: 210,
          x: dx, y: duneY(dx, dz) + 2.25, z: dz, w: 1.15, h: 0.58,
          draw: (p) => fxStars(p, (dt * 1.8) % 1),
        });
      }
      // Impact star burst at trunk collision point
      if (dt < 0.38) {
        const u = clamp01(dt / 0.38);
        fxPlaces.push({
          key: `burst|${q(u, 24)}`, cw: 500, ch: 500,
          x: 0.15, y: 1.55, z: 1.15, w: 3.1, h: 3.1,
          draw: (p) => fxBurst(p, u),
        });
      }
      // Flying acacia leaves
      if (dt < 0.95) {
        const u = clamp01(dt / 0.95);
        fxPlaces.push({
          key: `leaves|${q(u, 24)}`, cw: 500, ch: 500,
          x: -0.6, y: 3.3 - u * 1.1, z: -0.5, w: 4.8, h: 4.8,
          draw: (p) => fxLeaves(p, u),
        });
      }
      // Sand crash dust cloud
      if (dt < 1.1) {
        const u = clamp01(dt / 1.1);
        fxPlaces.push({
          key: `crash_puff|${q(u, 24)}`, cw: 300, ch: 300,
          x: 0.2, y: 0.8 + u * 1.0, z: 1.6, w: 2.6 + u * 2.2, h: 2.4 + u * 2.0, soft: true,
          draw: (p) => fxPuff(p, u),
        });
      }
    }
  }

  // ---------------- Shot 5: Museum visitors admiring the preserved trunk ----------------
  if (shot.mode === "museum") {
    const mx = MUSEUM[0], mz = MUSEUM[2];
    const specs: [number, number, number, Expr, -1 | 0 | 1, -1 | 0 | 1][] = [
      [-1.15, 2.25, 0, "shock", 1, 1],     // left visitor pointing at trunk amazed
      [1.15,  2.20, 1, "smile", -1, -1],   // right visitor smiling & pointing
    ];
    for (const [ox, oz, idx, expr, facing, point] of specs) {
      const bl = blinkAt(idx + 20, f);
      places.push({
        key: `vis${idx}|${expr}|${bl}|${lightKey}`,
        x: mx + ox, y: 0, z: mz + oz, scale: 0.98,
        draw: (p) => bodyFront(p, VISITORS[idx], { expr, mode: "stand", blink: bl, facing, point, headTilt: -5, light: cLight, seed: idx + 15 }),
      });
    }
  }

  // ---------------- Shot 6: Golden monument + worst driver punchline! ----------------
  if (shot.mode === "monument") {
    const bl1 = blinkAt(31, f);
    const bl2 = blinkAt(37, f);
    // Truck driver standing sheepishly cleanly clear of his dented truck
    const dx = -3.25, dz = 2.95;
    places.push({
      key: `drv_end|${bl1}|${lightKey}`,
      x: dx, y: duneY(dx, dz), z: dz, scale: 1.0,
      draw: (p) => bodyFront(p, DRIVER, { expr: "pained", mode: "stand", blink: bl1, facing: 1, headTilt: 10, tilt: -3, light: cLight, seed: 11 }),
    });
    // Turbaned Sahara traveler pointing LEFT at the driver and laughing!
    const nx = -1.6, nz = 2.85;
    const wave = Math.sin(t * 10) * 0.4;
    places.push({
      key: `nomad_laugh|${q(wave, 12)}|${bl2}|${lightKey}`,
      x: nx, y: duneY(nx, nz), z: nz, scale: 1.0,
      draw: (p) => bodyFront(p, NOMADS[0], { expr: "laugh", mode: "stand", blink: bl2, facing: -1, point: -1, headTilt: -6, light: cLight, seed: 2 }),
    });
  }

  // ---------------- Ground contact shadows for standing actors ----------------
  const blobHex = toHex(L.blob);
  const sunYaw = Math.atan2(-cam.sun.x, -cam.sun.z);
  for (const pl of places) {
    if (pl.shadow === false) continue;
    const sc = pl.scale ?? 1;
    if (lightName === "day") {
      fxPlaces.push({
        key: `blob|sh|${blobHex}`, cw: 128, ch: 256,
        x: pl.x - cam.sun.x * 0.45 * sc, y: pl.y + 0.03, z: pl.z - cam.sun.z * 0.45 * sc,
        w: 1.05 * sc, h: 2.1 * sc, flat: true, rot: sunYaw,
        draw: (p) => fxShadow(p, blobHex),
      });
    } else {
      fxPlaces.push({
        key: `blob|ct|${blobHex}`, cw: 128, ch: 128,
        x: pl.x, y: pl.y + 0.03, z: pl.z,
        w: 1.15 * sc, h: 0.9 * sc, flat: true, rot: 0,
        draw: (p) => fxContact(p, blobHex),
      });
    }
  }

  // ---------------- Allocate / pose Actor & Fx meshes ----------------
  while (actors.length < places.length) actors.push(new Actor(parent));
  while (fxs.length < fxPlaces.length) fxs.push(new Fx(parent));

  const tmp = new THREE.Vector3();
  for (let i = 0; i < actors.length; i++) {
    const a = actors[i];
    if (i >= places.length) { a.mesh.visible = false; continue; }
    const pl = places[i];
    const d = tmp.set(pl.x, pl.y + 1.0, pl.z).distanceTo(cam.pos);
    const [cw, ch, k] = tier(d);
    a.r = pool.req(pl.key, cw, ch, k, pl.draw);
    a.mesh.visible = true;
    a.mesh.castShadow = L.actorShadow;
    a.mesh.position.set(pl.x, pl.y, pl.z);
    const sc = pl.scale ?? 1;
    a.mesh.scale.set(pl.mirror ? -sc : sc, sc, sc);
    // Yaw-only camera-facing billboard
    a.mesh.rotation.set(0, Math.atan2(cam.pos.x - pl.x, cam.pos.z - pl.z), pl.roll ?? 0);
  }

  for (let i = 0; i < fxs.length; i++) {
    const fx = fxs[i];
    if (i >= fxPlaces.length) { fx.mesh.visible = false; continue; }
    const fp = fxPlaces[i];
    fx.r = pool.req(fp.key, fp.cw, fp.ch, 1, fp.draw);
    fx.use(!!fp.soft);
    fx.mesh.visible = true;
    fx.mesh.position.set(fp.x, fp.y, fp.z);
    fx.mesh.scale.set(fp.w, fp.h, 1);
    if (fp.flat) {
      fx.mesh.rotation.set(-Math.PI / 2, 0, fp.rot ?? 0);
    } else {
      fx.mesh.rotation.set(0, Math.atan2(cam.pos.x - fp.x, cam.pos.z - fp.z), fp.rot ?? 0);
    }
  }

  pool.flush();
  for (let i = 0; i < places.length; i++) actors[i].bind();
  for (let i = 0; i < fxPlaces.length; i++) fxs[i].bind();
}
