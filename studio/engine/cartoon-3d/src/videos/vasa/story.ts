// Timeline & physics for "O Navio de Guerra Vasa (1628)" (101.84 s = 3056 frames @ 30 fps)
// Every cut, glide, kick, ship heel, roly-poly wobble and camera push is synced directly to timestamps.json.
export const FPS = 30;
export const TOTAL = 3056; // 101.87 s exact match to narration.mp3 (101.84 s)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- isolated world zones ----------------
// Harbor & Vasa origin at [0, 0, 0] (water plane at y = 0, stone quay at z = 11..28, Stockholm houses behind quay).
export const COURT: V3   = [180, 0, 0];
export const PHYSICS: V3 = [360, 0, 0];
export const RULERS: V3  = [360, 0, 32];
export const SEABED: V3  = [540, 0, 0];
export const MUSEUM: V3  = [720, 0, 0];

// Key story timestamps (landing 0-3 frames before their cue word)
export const FLASH_AT = 249;      // 8.30 s white flash after hook ("...uma brisa.")
export const TEST_PEAK_T = 27.25; // 3rd stability run peak ("quase virou")
export const CANNON_T = 38.68;    // cannon salute ("disparou os canhões")
export const GUST_T = 47.45;      // fatal gust hits sails ("uma brisa inclinou")
export const INVADE_T = 49.45;    // sea floods gunports ("o mar invadiu")
export const SINK_T = 51.85;      // giant goes under ("o gigante afundou")
export const VERDICT_T = 60.60;   // "não condenou ninguém"
export const PUSH_GOOD_T = 68.45; // "você empurra" (good roly-poly)
export const TOPPLE_BAD_T = 74.35;// "canhões pesados lá no alto" (inverted Vasa roly-poly topples)
export const LIFT_T = 88.85;      // "até o resgate em 1961"

// ---------------- ship & prop physics ----------------
export type ShipPose = {
  x: number; y: number; z: number; yaw: number; roll: number; pitch: number;
  sailOpen: number; portsOpen: number; visible: boolean;
};

/** Harbor Vasa ship pose per shot (world origin [0, 0, 0]) */
export const shipAt = (id: number, t: number): ShipPose => {
  const bob = Math.sin(t * 2.1) * 0.08;
  // Shot 1 (Hook): calm majesty -> comical sudden heel when breeze hits at t = 4.25 s
  if (id === 1) {
    const u = smooth((t - 4.25) / 1.85);
    const roll = 0.04 * Math.sin(t * 1.9) + u * 0.44 + (u > 0.5 ? Math.sin((t - 5.2) * 3.4) * 0.04 : 0);
    return { x: 0, y: bob - u * 0.55, z: 0, yaw: 0.25, roll, pitch: -u * 0.04, sailOpen: 0.92, portsOpen: 1, visible: true };
  }
  // Shot 2 (Pride): proud upright royal warship beside Stockholm quay
  if (id === 2) {
    return { x: 0, y: bob, z: 0, yaw: 0.14, roll: Math.sin(t * 1.6) * 0.028, pitch: Math.cos(t * 1.2) * 0.012, sailOpen: 0.2, portsOpen: 1, visible: true };
  }
  // Shot 3 (Stability test): 30 sailors run side-to-side 3 times -> escalating violent roll!
  if (id === 3) {
    let roll = Math.sin(t * 1.7) * 0.03;
    if (t >= 20.8) {
      // 3 runs: 21.0..23.1 (+), 23.1..25.2 (-), 25.2..28.8 (++ nearly capsizes!)
      const dt = t - 20.8;
      if (dt < 2.2) roll = Math.sin((dt / 2.2) * Math.PI) * 0.19;
      else if (dt < 4.4) roll = -Math.sin(((dt - 2.2) / 2.2) * Math.PI) * 0.31;
      else {
        const u3 = clamp01((dt - 4.4) / 2.1);
        roll = Math.sin(u3 * Math.PI * 0.65) * 0.50 + Math.sin(dt * 4.5) * 0.03;
      }
    }
    return { x: 0, y: bob - Math.abs(roll) * 0.55, z: 0, yaw: 0, roll, pitch: 0.01, sailOpen: 0.08, portsOpen: 0.3, visible: true };
  }
  // Shot 4 (Stop test): still rocking nervously in background behind admiral
  if (id === 4) {
    const decay = Math.exp(-(t - 28.8) * 0.45);
    const roll = 0.26 * decay * Math.cos((t - 28.8) * 3.1) + 0.03 * Math.sin(t * 1.8);
    return { x: 0, y: bob, z: -2.0, yaw: 0.1, roll, pitch: 0, sailOpen: 0.08, portsOpen: 0.3, visible: true };
  }
  // Shot 5 (Golden launch): leaves quay slowly, fires salute, opens gunports, hoists sails!
  if (id === 5) {
    const dt = Math.max(0, t - 33.9);
    const sailOpen = 0.15 + 0.85 * smooth((t - 42.6) / 1.4);
    const portsOpen = smooth((t - 38.1) / 0.5);
    const recoil = t >= CANNON_T && t < CANNON_T + 0.5 ? Math.sin(((t - CANNON_T) / 0.5) * Math.PI) * 0.08 : 0;
    return {
      x: -1.5 + dt * 0.32, y: bob, z: -1.2 - dt * 0.18, yaw: 0.18,
      roll: Math.sin(t * 1.5) * 0.035 - recoil, pitch: 0, sailOpen, portsOpen, visible: true,
    };
  }
  // Shot 6 (Breeze & sinking): sails out -> gust hits at 47.45 s -> tilts 45 deg -> floods -> sinks under!
  if (id === 6) {
    const dt = Math.max(0, t - 44.7);
    const gust = smooth((t - GUST_T) / 1.45);
    const flood = smooth((t - INVADE_T) / 2.2);
    const sink = smooth((t - SINK_T) / 2.55);
    const roll = 0.04 * Math.sin(t * 1.8) + gust * 0.54 + flood * 0.26 + sink * 0.18;
    const y = bob - gust * 0.35 - flood * 1.15 - sink * 6.4;
    const x = 1.2 + Math.min(dt, 4.5) * 0.55;
    return { x, y, z: -3.2, yaw: 0.22, roll, pitch: -sink * 0.22, sailOpen: 1, portsOpen: 1, visible: true };
  }
  // Shot 7 (Shore aftermath): only top of mast poking out of water behind rescued crew
  if (id === 7) {
    return { x: -4.5, y: -9.6, z: -11.5, yaw: 0.35, roll: 0.38, pitch: -0.15, sailOpen: 0.5, portsOpen: 1, visible: true };
  }
  return { x: 0, y: -40, z: 0, yaw: 0, roll: 0, pitch: 0, sailOpen: 0, portsOpen: 0, visible: false };
};

/** Sailor running wave x-offset across deck during Shot 3 stability test (-2.4 m to +2.4 m) */
export const testRunX = (t: number): { x: number; dir: 1 | -1; running: boolean } => {
  if (t < 20.6) return { x: -1.8, dir: 1, running: false };
  const dt = t - 20.6;
  if (dt < 2.2) {
    const u = smooth(dt / 2.0);
    return { x: -2.1 + 4.2 * u, dir: 1, running: true };
  }
  if (dt < 4.4) {
    const u = smooth((dt - 2.2) / 2.0);
    return { x: 2.1 - 4.2 * u, dir: -1, running: true };
  }
  const u = smooth((dt - 4.4) / 1.9);
  return { x: -2.1 + 4.4 * u, dir: 1, running: dt < 6.5 };
};

/** Roly-poly physics in Shot 9: left (stable base) bounces back upright; right (Vasa top-heavy) topples flat! */
export const rolyPolyAngles = (t: number): { good: number; bad: number } => {
  // Good roly-poly pushed at PUSH_GOOD_T (68.45 s): tilts to 0.92 rad, damped spring back to 0!
  let good = Math.sin(t * 2.2) * 0.04;
  if (t >= PUSH_GOOD_T) {
    const dt = t - PUSH_GOOD_T;
    good = 0.95 * Math.exp(-dt * 1.15) * Math.sin(dt * 4.4 + 0.15);
  }
  // Bad Vasa roly-poly: wobbly top-heavy -> tiny breeze at TOPPLE_BAD_T (74.35 s) makes it crash flat to 1.48 rad!
  let bad = Math.sin(t * 3.8) * 0.08;
  if (t >= TOPPLE_BAD_T) {
    const u = clamp01((t - TOPPLE_BAD_T) / 0.78);
    const fall = u < 0.85 ? (u / 0.85) ** 2.3 : 1 - 0.05 * Math.sin(((u - 0.85) / 0.15) * Math.PI);
    bad = fall * 1.46;
  }
  return { good, bad };
};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type SceneMode =
  | "hook" | "pride" | "test" | "stop_test" | "launch" | "sink"
  | "shore" | "court" | "rolypoly" | "rulers" | "salvage" | "museum";
export type ShotDef = { id: number; a: number; b: number; light: Light; mode: SceneMode; sunAz?: number; sunEl?: number };

export const SHOTS: ShotDef[] = [
  { id: 1,  a: 0,    b: 249,   light: "day",    mode: "hook",      sunAz: 68,  sunEl: 46 }, // 0.00-8.30 s
  { id: 2,  a: 249,  b: 561,   light: "day",    mode: "pride",     sunAz: 75,  sunEl: 48 }, // 8.30-18.70 s
  { id: 3,  a: 561,  b: 864,   light: "day",    mode: "test",      sunAz: 70,  sunEl: 50 }, // 18.70-28.80 s
  { id: 4,  a: 864,  b: 1017,  light: "day",    mode: "stop_test", sunAz: 62,  sunEl: 44 }, // 28.80-33.90 s
  { id: 5,  a: 1017, b: 1341,  light: "golden", mode: "launch",    sunAz: 8,   sunEl: 9  }, // 33.90-44.70 s
  { id: 6,  a: 1341, b: 1638,  light: "golden", mode: "sink",      sunAz: 12,  sunEl: 8  }, // 44.70-54.60 s
  { id: 7,  a: 1638, b: 1770,  light: "day",    mode: "shore",     sunAz: 74,  sunEl: 45 }, // 54.60-59.00 s
  { id: 8,  a: 1770, b: 1950,  light: "day",    mode: "court",     sunAz: 110, sunEl: 52 }, // 59.00-65.00 s
  { id: 9,  a: 1950, b: 2328,  light: "day",    mode: "rolypoly",  sunAz: 68,  sunEl: 46 }, // 65.00-77.60 s
  { id: 10, a: 2328, b: 2508,  light: "day",    mode: "rulers",    sunAz: 78,  sunEl: 50 }, // 77.60-83.60 s
  { id: 11, a: 2508, b: 2754,  light: "day",    mode: "salvage",   sunAz: 20,  sunEl: 76 }, // 83.60-91.80 s
  { id: 12, a: 2754, b: TOTAL, light: "day",    mode: "museum",    sunAz: 165, sunEl: 42 }, // 91.80-101.87 s
];

export const XFADE: Record<number, number> = { 8: 8, 9: 8, 11: 10, 12: 12 };

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) {
      return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
    }
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera system ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };

const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3,
  look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k,
  roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 26)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 26) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 6, (n - i - 0.5) / 6));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

// Shot 1: Hero Vasa full silhouette in Stockholm harbor -> dramatic push when breeze tilts it
const S1a = (f: number) => dolly([15.2, 6.4, 24.5], [0.2, 4.9, 0], pushK(f, 0, 0.0018), { fov: 44, roll: -0.02 });
const S1b = (f: number) => dolly([12.8, 5.6, 20.5], [0.4, 4.4, 0], pushK(f, 126, 0.0022, 0.004, 22), { fov: 43, roll: 0.055 });

// Shot 2: King on quay proudly presenting Vasa -> panoramic glide along bronze cannons & gold stern
const S2a = (f: number) => dolly([4.8, 3.6, 19.2], [1.8, 3.1, 10.6], pushK(f, 249, 0.0018), { fov: 42, roll: -0.015 });
const S2b = (f: number) => dolly([15.5, 5.2, 17.5], [0.0, 4.0, 0.0], pushK(f, 355, 0.0018), { fov: 44, roll: 0.015 });
const S2c = (f: number) => dolly([-14.5, 6.8, 15.2], [-2.5, 5.0, -0.5], pushK(f, 465, 0.0022), { fov: 42, roll: -0.025 });

// Shot 3: High deck angle (~3.2 m above deck so rails never slice torsos) showing sailors running!
const S3a = (f: number) => dolly([1.8, 9.4, 14.2], [0.0, 3.8, 0.0], pushK(f, 561, 0.0018), { fov: 45, roll: 0 });
const S3b = (f: number) => dolly([5.2, 7.8, 13.0], [0.5, 3.7, 0.0], pushK(f, 750, 0.0022, 0.004, 24), { fov: 43, roll: 0.065 });

// Shot 4: Admiral CU on quay stopping test, King stern on red dais right behind him!
const S4a = (f: number) => dolly([0.2, 3.0, 20.0], [0.3, 2.75, 11.4], pushK(f, 864, 0.0020), { fov: 41, roll: -0.02 });
const S4b = (f: number) => dolly([-0.3, 2.9, 18.6], [0.3, 2.75, 11.2], pushK(f, 940, 0.0022), { fov: 39, roll: 0.02 });

// Shot 5: Golden hour cheering crowd -> cannon salute -> open gunports -> sails rising
const S5a = (f: number) => dolly([-7.2, 3.8, 19.6], [-1.0, 2.8, 10.2], pushK(f, 1017, 0.0020), { fov: 43, roll: -0.015 });
const S5b = (f: number) => dolly([12.8, 4.4, 15.5], [0.2, 3.6, -1.2], pushK(f, 1140, 0.0020), { fov: 42, roll: 0.02 });
const S5c = (f: number) => dolly([16.5, 7.2, 20.5], [0.8, 6.4, -1.6], pushK(f, 1275, -0.0018), { fov: 45, roll: -0.025 });

// Shot 6: Golden harbor disaster — gust tilts Vasa, sea floods open ports, ship sinks!
const S6a = (f: number) => dolly([17.2, 5.8, 18.8], [2.2, 4.4, -3.2], pushK(f, 1341, 0.0020), { fov: 44, roll: -0.02 });
const S6b = (f: number) => dolly([14.8, 4.6, 13.8], [2.8, 2.3, -3.2], pushK(f, 1460, 0.0022, 0.004, 22), { fov: 43, roll: -0.065 });
const S6c = (f: number) => dolly([18.0, 7.4, 19.2], [3.6, 1.8, -3.2], pushK(f, 1545, -0.0016), { fov: 45, roll: 0.03 });

// Shot 7: "Por sorte" — drenched sailors safely on stone quay (left of red dais), sunken mast tip behind
const S7a = (f: number) => dolly([-3.2, 2.9, 20.6], [-3.4, 2.45, 11.4], pushK(f, 1638, 0.0020), { fov: 42, roll: -0.015 });

// Shot 8: "Por azar" — Royal Courtroom: all 3 nervous judges, stern King on throne & full verdict sign!
const S8a = (f: number) => dolly([COURT[0] + 0.2, 2.9, COURT[2] + 15.2], [COURT[0] + 0.3, 2.75, COURT[2] - 1.2], pushK(f, 1770, 0.0018), { fov: 44, roll: 0 });
const S8b = (f: number) => dolly([COURT[0] + 1.4, 2.75, COURT[2] + 13.4], [COURT[0] + 0.6, 2.75, COURT[2] - 1.2], pushK(f, 1860, 0.0020), { fov: 42, roll: 0.015 });

// Shot 9: Roly-poly physics! Left (good + demonstrator) -> glide right to inverted Vasa roly-poly & cannon pile crashing!
const S9a = (f: number) => dolly([PHYSICS[0] - 3.3, 2.6, PHYSICS[2] + 12.6], [PHYSICS[0] - 3.3, 1.9, PHYSICS[2]], pushK(f, 1950, 0.0018), { fov: 42, roll: -0.015 });
const S9b = (f: number) => dolly([PHYSICS[0] + 3.4, 2.9, PHYSICS[2] + 13.8], [PHYSICS[0] + 3.4, 1.9, PHYSICS[2]], pushK(f, 2130, 0.0020, 0.0035, 22), { fov: 43, roll: 0.025 });

// Shot 10: Shipyard workbench with lopsided hull, BOTH full rulers (12" vs 11") & BOTH baffled carpenters!
const S10a = (f: number) => dolly([RULERS[0], 3.1, RULERS[2] + 14.2], [RULERS[0], 2.45, RULERS[2]], pushK(f, 2328, 0.0018), { fov: 43, roll: -0.015 });
const S10b = (f: number) => dolly([RULERS[0] + 0.4, 2.85, RULERS[2] + 12.6], [RULERS[0], 2.45, RULERS[2]], pushK(f, 2415, 0.0020), { fov: 41, roll: 0.015 });

// Shot 11: Baltic seabed (333 years preserved) -> cables hoist Vasa upward in 1961!
const S11a = (f: number) => dolly([SEABED[0] + 14.5, 4.8, SEABED[2] + 20.5], [SEABED[0], 3.4, SEABED[2]], pushK(f, 2508, 0.0018), { fov: 44, roll: -0.02 });
const S11b = (f: number) => dolly([SEABED[0] + 16.0, 9.2, SEABED[2] + 22.5], [SEABED[0], 6.8, SEABED[2]], pushK(f, 2660, -0.0016), { fov: 45, roll: 0.02 });

// Shot 12: Vasa Museum today — grand hall showing full "MUSEU VASA" sign, entire restored ship & selfie tourists!
const S12a = (f: number) => dolly([MUSEUM[0] + 0.8, 5.0, MUSEUM[2] + 24.5], [MUSEUM[0], 5.0, MUSEUM[2]], pushK(f, 2754, 0.0018), { fov: 45, roll: -0.015 });
const S12b = (f: number) => dolly([MUSEUM[0] + 2.8, 3.6, MUSEUM[2] + 19.6], [MUSEUM[0] + 0.4, 4.2, MUSEUM[2] + 1.5], pushK(f, 2910, 0.0022, 0.0035, 24), { fov: 43, roll: 0.02 });

const CAMS: Record<number, Key[]> = {
  1:  [{ f: 0, s: S1a }, { f: 124, dur: 32, s: S1b }],
  2:  [{ f: 249, s: S2a }, { f: 348, dur: 36, s: S2b }, { f: 458, dur: 38, s: S2c }],
  3:  [{ f: 561, s: S3a }, { f: 744, dur: 32, s: S3b }],
  4:  [{ f: 864, s: S4a }, { f: 936, dur: 28, s: S4b }],
  5:  [{ f: 1017, s: S5a }, { f: 1134, cut: true, s: S5b }, { f: 1272, dur: 30, s: S5c }],
  6:  [{ f: 1341, s: S6a }, { f: 1456, cut: true, s: S6b }, { f: 1542, dur: 34, s: S6c }],
  7:  [{ f: 1638, s: S7a }],
  8:  [{ f: 1766, s: S8a }, { f: 1858, dur: 30, s: S8b }],
  9:  [{ f: 1946, s: S9a }, { f: 2124, dur: 34, s: S9b }],
  10: [{ f: 2328, s: S10a }, { f: 2412, dur: 28, s: S10b }],
  11: [{ f: 2503, s: S11a }, { f: 2656, dur: 36, s: S11b }],
  12: [{ f: 2748, s: S12a }, { f: 2906, dur: 36, s: S12b }],
};

// 7-frame impact flip-kicks
const KICKS: [number, number][] = [
  [4.35, 1.1],        // Hook sudden breeze tilt
  [TEST_PEAK_T, 1.5], // 3rd test run near-capsize
  [CANNON_T, 1.4],    // Cannon salute boom
  [GUST_T, 1.8],      // Fatal gust hits sails
  [VERDICT_T, 1.0],   // Courtroom verdict drop
  [TOPPLE_BAD_T + 0.65, 1.6], // Inverted roly-poly slams ground
];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.005 };
};

// ---------------- Depth of Field (~1/3 of screen time: CU/MS soft background, wides sharp) ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0,    cInf: 8,  focus: () => [0, 3.8, 0] },                    // Hook hero Vasa
  { f: 249,  cInf: 0 },                                               // Wide pride panorama sharp
  { f: 561,  cInf: 0 },                                               // Deck stability test sharp
  { f: 864,  cInf: 9,  focus: () => [-0.7, 2.6, 12.2] },              // Admiral CU strong DOF!
  { f: 1017, cInf: 6,  focus: () => [-1.2, 2.5, 11.4] },              // Golden crowd MS
  { f: 1134, cInf: 0 },                                               // Wide launch & sinking sharp
  { f: 1638, cInf: 8,  focus: () => [-3.4, 2.4, 12.0] },              // Rescued sailors on shore MS
  { f: 1770, cInf: 4,  focus: () => [COURT[0] + 0.3, 2.5, COURT[2] - 1.2] },// Courtroom MS
  { f: 1950, cInf: 7,  focus: () => [PHYSICS[0] - 3.3, 1.8, PHYSICS[2]] }, // Roly-poly demo
  { f: 2124, dur: 34, cInf: 7, focus: () => [PHYSICS[0] + 3.4, 1.9, PHYSICS[2]] },
  { f: 2328, cInf: 6,  focus: () => [RULERS[0], 2.4, RULERS[2]] },    // Rulers insert CU
  { f: 2508, cInf: 0 },                                               // Baltic seabed & salvage wide
  { f: 2754, cInf: 0 },                                               // Museum hall sharp & grand!
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
