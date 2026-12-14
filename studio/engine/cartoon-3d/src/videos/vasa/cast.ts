// Lit 2D cartoon cast & FX for "O Navio de Guerra Vasa (1628)" across all 12 shots.
// Every actor, FX card and contact shadow lives on layer NOINK so world InkPass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, KING, ADMIRAL, sailor, judge, carpenter, citizen, tourist,
  fxWind, fxCannonSmoke, fxSplash, fxBubbles, fxCamFlash, fxStars, fxShadow, fxContact, Expr,
} from "./toon";
import {
  FPS, SHOTS, COURT, PHYSICS, RULERS, SEABED, MUSEUM,
  CANNON_T, GUST_T, INVADE_T, SINK_T, PUSH_GOOD_T, TOPPLE_BAD_T,
  shipAt, testRunX, clamp01,
} from "./story";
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

const SAILORS = Array.from({ length: 10 }, (_, i) => sailor(i));
const JUDGES = [0, 1, 2].map((i) => judge(i));
const CARPS = [0, 1].map((i) => carpenter(i));
const CITIZENS = Array.from({ length: 8 }, (_, i) => citizen(i));
const TOURISTS = Array.from({ length: 6 }, (_, i) => tourist(i));

const q = (v: number, n = 60) => Math.round(v * n) / n;
const tier = (d: number): [number, number, number] =>
  d < 4.5 ? [1440, 2400, 2.4] : d < 9 ? [960, 1600, 1.6] : d < 20 ? [480, 800, 0.8] : [240, 400, 0.4];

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
  const L = LIGHTS[shot.light];
  const sunX = cam.sun.dot(cam.right);
  const sunY = cam.sun.y;
  const cLight = Math.atan2(-sunY, sunX);
  const lightKey = Math.round((cLight * 180) / Math.PI / 15) * 15;

  const places: Place[] = [];
  const fxPlaces: FxPlace[] = [];

  // ---------------- Shot 1 (Hook): Captain shocked on deck as light breeze tilts Vasa! ----------------
  if (shot.mode === "hook") {
    const sp = shipAt(1, t);
    const expr: Expr = t > 4.25 ? "shock" : "grin";
    places.push({
      key: `hook_adm|${expr}|${blinkAt(1, f)}|${lightKey}`,
      x: 2.2, y: sp.y + 3.78, z: 0.6, scale: 0.96, shadow: false, roll: -sp.roll * 0.8,
      draw: (p) => bodyFront(p, ADMIRAL, { expr, mode: t > 4.5 ? "fall" : "stand", blink: blinkAt(1, f), light: cLight, seed: 2 }),
    });
    if (t > 3.9 && t < 7.9) {
      const u = ((t - 3.9) % 1.8) / 1.8;
      fxPlaces.push({
        key: `wind1|${q(u, 24)}`, cw: 500, ch: 360,
        x: -3.5 + u * 6.5, y: 7.4, z: 3.4, w: 6.4, h: 4.2, soft: true,
        draw: (p) => fxWind(p, u),
      });
    }
  }

  // ---------------- Shot 2 (Pride): King Gustavus Adolphus proudly showing off Vasa from royal dais ----------------
  if (shot.mode === "pride") {
    places.push({
      key: `king_pride|${blinkAt(2, f)}|${lightKey}`,
      x: 2.4, y: 2.15, z: 11.4, scale: 1.05,
      draw: (p) => bodyFront(p, KING, { expr: "grin", mode: "stand", point: -1, facing: -1, blink: blinkAt(2, f), light: cLight, seed: 3 }),
    });
    for (const [gx, gz, idx] of [[-0.6, 11.8, 0], [5.1, 11.8, 1]] as const) {
      places.push({
        key: `guard_${idx}|${blinkAt(idx + 5, f)}|${lightKey}`,
        x: gx, y: 1.65, z: gz, scale: 0.95,
        draw: (p) => bodyFront(p, SAILORS[idx], { expr: "smile", mode: "stand", facing: -1, blink: blinkAt(idx + 5, f), light: cLight, seed: idx + 6 }),
      });
    }
  }

  // ---------------- Shot 3 (Stability Test): Sailors sprint port-to-starboard across deck! ----------------
  if (shot.mode === "test") {
    const sp = shipAt(3, t);
    const run = testRunX(t);
    const ph = ((t * 2.5) % 1 + 1) % 1;
    // 10 visible sailors packed in 2 deck rows running together so the deck feels bustling!
    for (let i = 0; i < 10; i++) {
      const row = i % 2;
      const lx = -3.2 + Math.floor(i / 2) * 1.65;
      const lz = run.x * 0.65 + (row - 0.5) * 0.95;
      // Rotate deck point with ship roll around X axis
      const dy = 3.78;
      const wy = sp.y + dy * Math.cos(sp.roll) - lz * Math.sin(sp.roll);
      const wz = sp.z + dy * Math.sin(sp.roll) + lz * Math.cos(sp.roll);
      const expr: Expr = t > 26.3 ? "shock" : run.running ? "nervous" : "neutral";
      places.push({
        key: `ts_${i}|${q(ph, 20)}|${expr}|${run.dir}|${lightKey}`,
        x: lx, y: wy, z: wz, scale: 0.88, shadow: false, mirror: run.dir < 0, roll: -sp.roll * 0.6,
        draw: (p) => bodySide(p, SAILORS[i], {
          phase: (ph + i * 0.13) % 1, expr, mode: run.running ? "march" : "stand",
          stomp: 1.15, blink: blinkAt(i + 10, f), light: cLight, seed: i + 12,
        }),
      });
    }
  }

  // ---------------- Shot 4 (Stop Test): Admiral CU halting test while glancing nervously at stern King ----------------
  if (shot.mode === "stop_test") {
    const wv = Math.sin(t * 7) * 0.4;
    const expr: Expr = t < 30.8 ? "shock" : "nervous";
    places.push({
      key: `adm_stop|${expr}|${q(wv, 12)}|${blinkAt(3, f)}|${lightKey}`,
      x: -0.75, y: 1.65, z: 12.3, scale: 1.0,
      draw: (p) => bodyFront(p, ADMIRAL, { expr, mode: "stand", wave: wv, look: 1, facing: -1, blink: blinkAt(3, f), light: cLight, seed: 4 }),
    });
    places.push({
      key: `king_stern|${blinkAt(4, f)}|${lightKey}`,
      x: 1.35, y: 2.15, z: 11.0, scale: 1.04,
      draw: (p) => bodyFront(p, KING, { expr: "stern", mode: "stand", look: -1, facing: -1, blink: blinkAt(4, f), light: cLight, seed: 3 }),
    });
  }

  // ---------------- Shot 5 (Golden Launch): Cheering crowd + Cannon salute smoke! ----------------
  if (shot.mode === "launch") {
    const crowdPos: [number, number, number][] = [
      [-4.2, 1.65, 11.4], [-2.7, 1.65, 12.1], [-1.3, 1.65, 11.2], [0.2, 1.65, 11.9],
      [1.8, 1.65, 11.3], [3.3, 1.65, 12.2], [-3.4, 1.65, 13.0], [-0.4, 1.65, 13.1],
    ];
    crowdPos.forEach(([cx, cy, cz], i) => {
      const wv = Math.sin(t * 6.5 + i * 1.1);
      places.push({
        key: `crowd_${i}|${q(wv, 12)}|${blinkAt(i + 20, f)}|${lightKey}`,
        x: cx, y: cy, z: cz, scale: 0.94,
        draw: (p) => bodyFront(p, CITIZENS[i], {
          expr: i % 2 ? "laugh" : "grin", mode: "stand", wave: wv, facing: 1,
          blink: blinkAt(i + 20, f), light: cLight, seed: i + 30,
        }),
      });
    });
    // Cannon salute smoke puffs at CANNON_T (38.68 s)
    if (t >= CANNON_T && t < CANNON_T + 2.4) {
      const sp = shipAt(5, t);
      const u = clamp01((t - CANNON_T) / 2.2);
      for (const ox of [-2.4, -0.4, 1.6, 3.6]) {
        fxPlaces.push({
          key: `csmk|${q(u, 24)}`, cw: 360, ch: 360,
          x: sp.x + ox, y: sp.y + 2.3 + u * 0.9, z: sp.z + 3.2 + u * 1.6,
          w: 2.2 + u * 1.8, h: 2.2 + u * 1.8, soft: true,
          draw: (p) => fxCannonSmoke(p, u),
        });
      }
    }
  }

  // ---------------- Shot 6 (Breeze & Sinking): Wind gust -> Water splashes -> Bubbles + Shocked crowd ----------------
  if (shot.mode === "sink") {
    const sp = shipAt(6, t);
    if (t >= GUST_T - 0.2 && t < GUST_T + 2.6) {
      const u = ((t - GUST_T + 0.2) % 1.4) / 1.4;
      fxPlaces.push({
        key: `wind6|${q(u, 24)}`, cw: 500, ch: 360,
        x: sp.x - 4.0 + u * 8.5, y: 7.2, z: sp.z + 2.4, w: 7.2, h: 4.8, soft: true,
        draw: (p) => fxWind(p, u),
      });
    }
    if (t >= INVADE_T && t < SINK_T + 2.2) {
      const u = ((t - INVADE_T) % 0.95) / 0.95;
      for (const ox of [-2.0, 0.5, 2.8]) {
        fxPlaces.push({
          key: `spl|${q(u, 24)}`, cw: 500, ch: 500,
          x: sp.x + ox, y: 0.95, z: sp.z + 2.9, w: 3.1, h: 3.1, soft: true,
          draw: (p) => fxSplash(p, u),
        });
      }
    }
    if (t >= SINK_T) {
      const u = ((t - SINK_T) * 0.6) % 1;
      fxPlaces.push({
        key: `bub6|${q(u, 24)}`, cw: 500, ch: 500,
        x: sp.x, y: 1.6, z: sp.z + 1.5, w: 6.4, h: 4.5, soft: true,
        draw: (p) => fxBubbles(p, u),
      });
    }
    // Shocked spectators watching from quay
    for (let i = 0; i < 4; i++) {
      places.push({
        key: `shock_c${i}|${blinkAt(i + 40, f)}|${lightKey}`,
        x: -2.2 + i * 2.1, y: 1.65, z: 11.4, scale: 0.94,
        draw: (p) => bodyFront(p, CITIZENS[i], { expr: "shock", mode: "stand", blink: blinkAt(i + 40, f), light: cLight, seed: i + 30 }),
      });
    }
  }

  // ---------------- Shot 7 (Por Sorte): Drenched sailors safe on stone quay (clear of red dais!) ----------------
  if (shot.mode === "shore") {
    const pos: [number, number, Expr][] = [
      [-5.6, 12.1, "relief"], [-4.0, 11.6, "relief_open"], [-2.4, 12.2, "dazed"], [-0.9, 11.8, "relief"],
    ];
    pos.forEach(([sx, sz, expr], i) => {
      places.push({
        key: `shore_${i}|${expr}|${blinkAt(i + 50, f)}|${lightKey}`,
        x: sx, y: 1.65, z: sz, scale: 0.98,
        draw: (p) => bodyFront(p, SAILORS[i], { expr, mode: "stand", blink: blinkAt(i + 50, f), light: cLight, seed: i + 12 }),
      });
    });
    fxPlaces.push({
      key: `stars_sh|${q((t * 1.6) % 1, 24)}`, cw: 420, ch: 210,
      x: -2.4, y: 3.9, z: 12.2, w: 1.15, h: 0.58,
      draw: (p) => fxStars(p, (t * 1.6) % 1),
    });
  }

  // ---------------- Shot 8 (Por Azar — Courtroom): Nervous Judges & Stern King ----------------
  if (shot.mode === "court") {
    for (let i = 0; i < 3; i++) {
      const jx = COURT[0] - 3.0 + i * 1.9;
      const pt: -1 | 0 | 1 = i === 0 ? 1 : i === 2 ? -1 : 0;
      places.push({
        key: `judge_${i}|${blinkAt(i + 60, f)}|${lightKey}`,
        x: jx, y: 1.25, z: COURT[2] - 1.6, scale: 0.98, shadow: false,
        draw: (p) => bodyFront(p, JUDGES[i], { expr: "nervous", mode: "stand", point: pt, look: 1, blink: blinkAt(i + 60, f), light: cLight, seed: i + 61 }),
      });
    }
    places.push({
      key: `king_court|${blinkAt(65, f)}|${lightKey}`,
      x: COURT[0] + 3.4, y: 0.45, z: COURT[2] - 1.2, scale: 1.06,
      draw: (p) => bodyFront(p, KING, { expr: "stern", mode: "stand", look: -1, facing: -1, blink: blinkAt(65, f), light: cLight, seed: 3 }),
    });
  }

  // ---------------- Shot 9 (Physics Roly-Poly): Demonstrator pushes left toy; breeze topples right Vasa toy! ----------------
  if (shot.mode === "rolypoly") {
    const pushed = t >= PUSH_GOOD_T - 0.1 && t < PUSH_GOOD_T + 1.2;
    places.push({
      key: `demo_push|${pushed ? 1 : 0}|${blinkAt(70, f)}|${lightKey}`,
      x: PHYSICS[0] - 4.75, y: 0.24, z: PHYSICS[2] + 0.1, scale: 0.96,
      draw: (p) => bodySide(p, CITIZENS[0], { expr: "grin", mode: "stand", push: pushed, blink: blinkAt(70, f), light: cLight, seed: 71 }),
    });
    if (t >= TOPPLE_BAD_T - 0.3 && t < TOPPLE_BAD_T + 1.6) {
      const u = clamp01((t - TOPPLE_BAD_T + 0.3) / 1.5);
      fxPlaces.push({
        key: `wind9|${q(u, 24)}`, cw: 500, ch: 360,
        x: PHYSICS[0] + 0.4 + u * 2.8, y: 2.8, z: PHYSICS[2] + 0.6, w: 3.4, h: 2.2, soft: true,
        draw: (p) => fxWind(p, u),
      });
    }
    if (t >= TOPPLE_BAD_T + 0.72) {
      fxPlaces.push({
        key: `stars9|${q((t * 1.8) % 1, 24)}`, cw: 420, ch: 210,
        x: PHYSICS[0] + 4.8, y: 1.45, z: PHYSICS[2], w: 1.4, h: 0.7,
        draw: (p) => fxStars(p, (t * 1.8) % 1),
      });
    }
  }

  // ---------------- Shot 10 (Two Rulers): Swedish & Dutch Carpenters clearly framed IN FRONT of workbench! ----------------
  if (shot.mode === "rulers") {
    places.push({
      key: `carp0|${blinkAt(80, f)}|${lightKey}`,
      x: RULERS[0] - 2.05, y: 0.0, z: RULERS[2] + 2.35, scale: 0.94,
      draw: (p) => bodyFront(p, CARPS[0], { expr: "dazed", mode: "stand", facing: 1, look: 1, blink: blinkAt(80, f), light: cLight, seed: 81 }),
    });
    places.push({
      key: `carp1|${blinkAt(81, f)}|${lightKey}`,
      x: RULERS[0] + 2.05, y: 0.0, z: RULERS[2] + 2.35, scale: 0.94,
      draw: (p) => bodyFront(p, CARPS[1], { expr: "nervous", mode: "stand", facing: -1, look: -1, blink: blinkAt(81, f), light: cLight, seed: 82 }),
    });
  }

  // ---------------- Shot 11 (Baltic Seabed & Salvage): Underwater bubbles rising ----------------
  if (shot.mode === "salvage") {
    for (let i = 0; i < 3; i++) {
      const u = ((t * 0.42 + i * 0.33) % 1);
      fxPlaces.push({
        key: `bub11_${i}|${q(u, 24)}`, cw: 500, ch: 500,
        x: SEABED[0] - 4.2 + i * 4.2, y: 4.5, z: SEABED[2] + 3.2, w: 5.5, h: 7.5, soft: true,
        draw: (p) => fxBubbles(p, u),
      });
    }
  }

  // ---------------- Shot 12 (Vasa Museum Today): Happy tourists taking photos & selfies! ----------------
  if (shot.mode === "museum") {
    const tPos: [number, number, Expr, boolean][] = [
      [-4.2, 5.8, "grin", true], [-2.1, 6.4, "laugh", false], [-0.1, 5.7, "grin", true],
      [2.0, 6.2, "smile_closed", true], [4.1, 5.9, "laugh", false], [6.0, 6.5, "grin", true],
    ];
    tPos.forEach(([tx, tz, expr, phone], i) => {
      places.push({
        key: `tour_${i}|${expr}|${phone ? 1 : 0}|${blinkAt(i + 90, f)}|${lightKey}`,
        x: MUSEUM[0] + tx, y: 0.0, z: MUSEUM[2] + tz, scale: 0.96,
        draw: (p) => bodyFront(p, TOURISTS[i], {
          expr, mode: "stand", phone, facing: tx > 0 ? -1 : 1,
          blink: blinkAt(i + 90, f), light: cLight, seed: i + 91,
        }),
      });
      // Periodic camera flash bursts!
      if (phone) {
        const fl = ((t * 0.75 + i * 0.37) % 1);
        if (fl < 0.16) {
          fxPlaces.push({
            key: `fl|${q(fl / 0.16, 16)}`, cw: 500, ch: 500,
            x: MUSEUM[0] + tx + 0.45, y: 1.55, z: MUSEUM[2] + tz - 0.15, w: 1.9, h: 1.9, soft: true,
            draw: (p) => fxCamFlash(p, fl / 0.16),
          });
        }
      }
    });
  }

  // ---- Add soft contact shadows under grounded characters ----
  const shadowCol = toHex(L.blob);
  const sunYaw = Math.atan2(cam.sun.x, cam.sun.z);
  for (const pl of places) {
    if (pl.shadow === false) continue;
    fxPlaces.push({
      key: `blob|c|${shadowCol}`, cw: 128, ch: 128,
      x: pl.x, y: pl.y + 0.025, z: pl.z, w: 0.95 * (pl.scale ?? 1), h: 0.62 * (pl.scale ?? 1), flat: true,
      draw: (p) => fxContact(p, shadowCol),
    });
    if (shot.light === "day" && shot.mode !== "court" && shot.mode !== "museum") {
      const len = 1.65 * (pl.scale ?? 1);
      fxPlaces.push({
        key: `blob|t|${shadowCol}`, cw: 128, ch: 256,
        x: pl.x - Math.sin(sunYaw) * len * 0.4, y: pl.y + 0.02, z: pl.z - Math.cos(sunYaw) * len * 0.4,
        w: 0.75 * (pl.scale ?? 1), h: len, flat: true, rot: sunYaw,
        draw: (p) => fxShadow(p, shadowCol),
      });
    }
  }

  // ---- Allocate pool slots & render canvases ----
  while (actors.length < places.length) actors.push(new Actor(parent));
  while (fxs.length < fxPlaces.length) fxs.push(new Fx(parent));

  for (let i = 0; i < actors.length; i++) {
    const a = actors[i];
    if (i >= places.length) { a.mesh.visible = false; a.r = null; continue; }
    const pl = places[i];
    const d = Math.hypot(pl.x - cam.pos.x, pl.y + 0.9 - cam.pos.y, pl.z - cam.pos.z);
    const [w, h, k] = tier(d);
    a.r = pool.req(pl.key, w, h, k, pl.draw);
    a.mesh.visible = true;
    a.mesh.position.set(pl.x, pl.y, pl.z);
    const s = pl.scale ?? 1;
    a.mesh.scale.set(pl.mirror ? -s : s, s, 1);
    a.mesh.lookAt(cam.pos.x, pl.y, cam.pos.z);
    if (pl.roll) a.mesh.rotation.z += pl.roll;
  }

  for (let i = 0; i < fxs.length; i++) {
    const x = fxs[i];
    if (i >= fxPlaces.length) { x.mesh.visible = false; x.r = null; continue; }
    const fp = fxPlaces[i];
    x.r = pool.req(fp.key, fp.cw, fp.ch, 1, fp.draw);
    x.use(!!fp.soft);
    x.mesh.visible = true;
    x.mesh.position.set(fp.x, fp.y, fp.z);
    x.mesh.scale.set(fp.w, fp.h, 1);
    if (fp.flat) {
      x.mesh.rotation.set(-Math.PI / 2, 0, fp.rot ?? 0);
    } else {
      x.mesh.lookAt(cam.pos);
    }
  }

  pool.flush();
  for (let i = 0; i < places.length; i++) actors[i].bind();
  for (let i = 0; i < fxPlaces.length; i++) fxs[i].bind();
}
