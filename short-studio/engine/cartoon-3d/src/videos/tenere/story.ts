// Timeline for "A Árvore Mais Solitária do Mundo" (21.2 s = 636 frames @ 30 fps)
// Every cut, glide, kick, truck zigzag, impact and scene change is timed directly to audio/words.json.
// Remember skill rule: no captions/labels in the video; every hold creeps continuously (never static >= 4 f);
// smootherstep glides 18-40 f; 7-frame flip-kicks on impacts; DOF on ~1/3 of screen time.
export const FPS = 30;
export const TOTAL = 636; // 21.20 s exact match to approved voice.mp3
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- world coordinates & story physics ----------------
// Tree sits at desert origin (0, duneY(0,0), 0). Museum gallery is at x = 220, y = 0, z = 0 (isolated room).
export const MUSEUM: V3 = [220, 0, 0];

/** Smooth Sahara sand dune elevation at (x, z) — flat hollow near (0,0) so tree, caravan & truck sit cleanly */
export const duneY = (x: number, z: number) => {
  const r = Math.hypot(x, z);
  const flat = smooth((r - 9) / 14);
  const big = 3.2 * Math.sin(x * 0.022 + 0.5) * Math.cos(z * 0.018 - 0.3)
    + 2.1 * Math.sin((x + z) * 0.014 + 1.1)
    + 1.4 * Math.cos(x * 0.038 - z * 0.026);
  const ridge = 4.6 * smooth((r - 36) / 60) * (0.5 + 0.5 * Math.sin(x * 0.025 + z * 0.015));
  return (big + ridge) * flat;
};

// Impact timestamp: "bater" begins at 13.13 s -> visual crash lands 2 frames before at 13.05 s (frame 391.5)!
export const CRASH_T = 13.05;
export const FLASH_AT = 188; // 6.27 s white flash after hook ("...de vazio!")

export type TruckState = {
  x: number; y: number; z: number; yaw: number; roll: number; wheelSpin: number;
  visible: boolean; wrecked: boolean;
};

/** 1973 desert truck trajectory: enters from far +z (z = 48), zigzags wildly across empty sand, slams into tree at CRASH_T */
export const truckAt = (id: number, t: number): TruckState => {
  if (id === 3 || id === 4) {
    // Shot 3 starts at t = 9.45 s, crash at t = 13.05 s (3.6 s approach)
    const u = clamp01((t - 9.45) / (CRASH_T - 9.45));
    const zStart = 44;
    const zHit = 2.65; // front bumper hits tree trunk at (0, 0, 0)
    const z = u < 1 ? zStart + (zHit - zStart) * u : zHit + 0.45 * Math.sin(Math.min(1, (t - CRASH_T) / 0.35) * Math.PI);
    // Comedic wide zigzag that narrows right onto the single tree!
    const zigEnv = Math.sin(u * Math.PI) * (1 - 0.45 * u);
    const x = u < 1 ? 6.8 * zigEnv * Math.sin(u * Math.PI * 3.1) : 0.15;
    // Derivative for yaw
    const du = 0.01;
    const u2 = Math.min(1, u + du);
    const z2 = zStart + (zHit - zStart) * u2;
    const zig2 = Math.sin(u2 * Math.PI) * (1 - 0.45 * u2);
    const x2 = 6.8 * zig2 * Math.sin(u2 * Math.PI * 3.1);
    const yaw = u < 1 ? Math.atan2(x2 - x, z2 - z) : Math.PI + 0.12;
    const roll = u < 1 ? 0.11 * Math.cos(u * Math.PI * 3.1) * zigEnv : -0.06;
    const y = duneY(x, z);
    const wheelSpin = u * 36;
    return { x, y, z, yaw, roll, wheelSpin, visible: true, wrecked: t >= CRASH_T };
  }
  if (id === 6) {
    // Parked dented truck cleanly to the left of the metal tree monument (zero overlap with driver!)
    const x = -6.2, z = 1.6;
    return { x, y: duneY(x, z), z, yaw: 2.25, roll: -0.05, wheelSpin: 0, visible: true, wrecked: true };
  }
  return { x: 0, y: 0, z: 100, yaw: Math.PI, roll: 0, wheelSpin: 0, visible: false, wrecked: false };
};

/** Tree fall angle (radians, 0 = upright, ~1.38 = toppled onto sand) */
export const treeFallAt = (id: number, t: number) => {
  if (id === 4 && t >= CRASH_T) {
    const u = clamp01((t - CRASH_T) / 0.58);
    // accelerating timber fall with tiny bounce on landing
    const fall = u < 0.85 ? (u / 0.85) ** 2.2 : 1 - 0.04 * Math.sin(((u - 0.85) / 0.15) * Math.PI);
    return fall * 1.42;
  }
  return 0;
};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type SceneMode = "hook" | "caravan" | "approach" | "crash" | "museum" | "monument";
export type ShotDef = { id: number; a: number; b: number; light: Light; mode: SceneMode; sunAz?: number; sunEl?: number };

export const SHOTS: ShotDef[] = [
  { id: 1, a: 0,   b: 188, light: "day",    mode: "hook",     sunAz: 72,  sunEl: 46 }, // 0.00-6.27 s: lonely acacia + 400km pull-out
  { id: 2, a: 188, b: 284, light: "golden", mode: "caravan",  sunAz: 10,  sunEl: 9  }, // 6.27-9.47 s: caravan + camels guided by tree
  { id: 3, a: 284, b: 387, light: "day",    mode: "approach", sunAz: 85,  sunEl: 48 }, // 9.47-12.90 s: wide empty desert + zigzagging truck
  { id: 4, a: 387, b: 435, light: "day",    mode: "crash",    sunAz: 65,  sunEl: 44 }, // 12.90-14.50 s: BAM! impact + tree topples
  { id: 5, a: 435, b: 504, light: "day",    mode: "museum",   sunAz: 125, sunEl: 54 }, // 14.50-16.80 s: preserved trunk in museum
  { id: 6, a: 504, b: TOTAL, light: "golden", mode: "monument", sunAz: 6, sunEl: 8  }, // 16.80-21.20 s: metal tree + worst driver twist
];

export const XFADE: Record<number, number> = { 5: 8, 6: 8 };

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

// ---------------- camera ----------------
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
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 28) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 6, (n - i - 0.5) / 6));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

// Shot 1: Close hero shot of lone acacia + cute signpost -> glide out to reveal infinite empty desert
const S1a = (f: number) => dolly([4.6, 3.1, 11.4], [0.55, 2.55, 0.3], pushK(f, 0, 0.0028), { fov: 41, roll: -0.02 });
const S1b = (f: number) => dolly([11.5, 5.4, 22.5], [0.4, 2.2, 0], pushK(f, 52, -0.0022), { fov: 44, roll: 0.025 });
const S1c = (f: number) => dolly([22.0, 14.5, 42.0], [0, 1.8, -4], pushK(f, 108, -0.0025), { fov: 48, roll: 0 });

// Shot 2 (golden caravan): warm 3/4 view showing acacia, pointing caravan leader, travelers AND painted camels
const S2a = (f: number) => dolly([10.8, 2.65, 13.8], [1.4, 2.0, 2.2], pushK(f, 188, 0.0024), { fov: 42, roll: -0.02 });
const S2b = (f: number) => dolly([7.8, 2.35, 10.6], [1.1, 1.9, 1.0], pushK(f, 232, 0.0026), { fov: 40, roll: 0.02 });

// Shot 3 (wide empty desert + zigzagging truck): overview from behind tree showing truck zigzagging across vast desert -> dynamic cab tracking!
const S3a = (f: number) => dolly([9.5, 8.2, -16.5], [0.5, 1.8, 18.0], pushK(f, 284, 0.0022), { fov: 46, roll: -0.02 });
const S3b = (f: number) => {
  const tr = truckAt(3, T(f));
  return dolly([tr.x + 4.8, tr.y + 2.4, tr.z - 8.8], [tr.x, tr.y + 1.65, tr.z + 0.3], pushK(f, 336, 0.003), { fov: 40, roll: 0.035 });
};

// Shot 4 (CRASH!): low dramatic 3/4 right next to the tree as the truck slams in and topples it!
const S4a = (f: number) => dolly([8.4, 2.35, 8.2], [0.4, 1.9, 0.8], pushK(f, 387, 0.0022, 0.005, 22), { fov: 42, roll: -0.035 });

// Shot 5 (Museum gallery): marble plinth with preserved trunk + all 3 admiring visitors cleanly in frame
const S5a = (f: number) => dolly([MUSEUM[0] + 0.3, 2.2, MUSEUM[2] + 9.8], [MUSEUM[0], 1.95, MUSEUM[2]], pushK(f, 435, 0.0024), { fov: 42, roll: 0 });
const S5b = (f: number) => dolly([MUSEUM[0] - 1.4, 2.05, MUSEUM[2] + 8.6], [MUSEUM[0], 1.9, MUSEUM[2]], pushK(f, 466, 0.0022), { fov: 40, roll: 0.015 });

// Shot 6 (Golden metal tree monument + worst driver punchline!)
const S6a = (f: number) => dolly([5.8, 2.5, 11.4], [0.0, 2.4, 0.0], pushK(f, 504, 0.0024), { fov: 40, roll: -0.02 });
const S6b = (f: number) => dolly([-1.6, 2.15, 12.6], [-2.5, 1.85, 1.8], pushK(f, 560, 0.0026, 0.0045, 25), { fov: 40, roll: 0.025 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 46, dur: 34, s: S1b },
    { f: 102, dur: 38, s: S1c },
  ],
  2: [
    { f: 188, s: S2a },
    { f: 228, dur: 28, s: S2b },
  ],
  3: [
    { f: 284, s: S3a },
    { f: 336, cut: true, s: S3b },
  ],
  4: [
    { f: 387, s: S4a },
  ],
  5: [
    { f: 431, s: S5a },
    { f: 462, dur: 26, s: S5b },
  ],
  6: [
    { f: 500, s: S6a },
    { f: 556, dur: 28, s: S6b },
  ],
};

// 7-frame flip-kicks on the impact & tree slam to the sand
const KICKS: [number, number][] = [[CRASH_T, 2.2], [CRASH_T + 0.56, 1.1]];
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

// ---------------- Depth of Field (DOF on ~1/3 of screen time: close-ups/MS sharp subject, soft horizon) ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0,   cInf: 10, focus: () => [0.5, 2.5, 0.2] },            // hook hero close-up on lone tree
  { f: 46,  dur: 34, cInf: 0 },                                  // wide desert pull-back stays sharp
  { f: 188, cInf: 7,  focus: () => [2.2, 1.5, 4.2] },            // golden caravan MS
  { f: 284, cInf: 0 },                                           // wide desert + truck approach sharp
  { f: 387, cInf: 4,  focus: () => [2.4, 1.5, 2.6] },            // impact: driver & truck sharp
  { f: 435, cInf: 4,  focus: () => [MUSEUM[0], 1.7, MUSEUM[2] + 1.5] }, // museum visitors & pedestal crisp
  { f: 504, cInf: 7,  focus: () => [0, 2.2, 0] },                // metal tree monument
  { f: 556, dur: 28, cInf: 10, focus: () => [-2.5, 1.5, 2.8] },  // punchline MS on driver & laughing nomad
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
