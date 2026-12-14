import * as THREE from "three";

export const rng = (seed: number) => {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};
const cache = new Map<string, THREE.CanvasTexture>();
export const ctex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, clampEdge = false) => {
  let t = cache.get(key);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    draw(cv.getContext("2d")!, rng(key.length * 131 + key.charCodeAt(0)));
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.wrapS = t.wrapT = clampEdge ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    cache.set(key, t);
  }
  return t;
};
export const rep = (t: THREE.Texture, x: number, y: number) => {
  const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c;
};
type R = () => number;
type G = CanvasRenderingContext2D;
const U = (r: R, a: number, b: number) => a + (b - a) * r();
const TAU = Math.PI * 2;

const wrap2 = (W: number, H: number, x: number, y: number, rad: number, fn: (x: number, y: number) => void) => {
  for (const ox of [0, -W, W]) for (const oy of [0, -H, H]) {
    const X = x + ox, Y = y + oy;
    if (X + rad > 0 && X - rad < W && Y + rad > 0 && Y - rad < H) fn(X, Y);
  }
};
const blotch = (g: G, x: number, y: number, rad: number, sx: number, rgb: string, a: number) => {
  g.save(); g.translate(x, y); g.scale(sx, 1);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(-rad, -rad, rad * 2, rad * 2);
  g.restore();
};

/** Oak warship hull planks with rich warm brown wood grain and dark caulked seams */
export const hullOakHD = () => ctex("hullOakHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#6e472b";
  g.fillRect(0, 0, S, S);
  const rows = 8, rh = S / rows;
  for (let i = 0; i < rows; i++) {
    const y = i * rh;
    const tone = ["#7a5031", "#6b4428", "#744b2e", "#633e24"][i % 4];
    g.fillStyle = tone;
    g.fillRect(0, y, S, rh);
    for (let k = 0; k < 14; k++) {
      g.strokeStyle = k % 2 ? "rgba(42,24,12,0.3)" : "rgba(154,112,72,0.22)";
      g.lineWidth = U(r, 1.5, 4);
      g.beginPath();
      const gy = y + U(r, 4, rh - 4);
      g.moveTo(0, gy); g.bezierCurveTo(S * 0.33, gy + U(r, -4, 4), S * 0.66, gy + U(r, -4, 4), S, gy);
      g.stroke();
    }
    // dark plank seam
    g.fillStyle = "#26160c";
    g.fillRect(0, y, S, 4);
    // vertical plank joints + treenails
    const jx = ((i * 173 + 90) % S);
    g.fillRect(jx, y, 4, rh);
    g.fillStyle = "#1f120a";
    for (const dy of [rh * 0.28, rh * 0.72]) {
      g.beginPath(); g.arc(jx - 12, y + dy, 3.2, 0, TAU); g.fill();
      g.beginPath(); g.arc(jx + 16, y + dy, 3.2, 0, TAU); g.fill();
    }
  }
});

/** Ochre wood deck planks (C* ~52 with near-black seams, matching cartoon-3d-short look) */
export const deckPlanksHD = () => ctex("deckPlanksHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#c49458";
  g.fillRect(0, 0, S, S);
  const cols = 8, cw = S / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * cw;
    g.fillStyle = ["#c99a5d", "#bd8d51", "#c59659", "#b8874b"][i % 4];
    g.fillRect(x, 0, cw, S);
    for (let k = 0; k < 10; k++) {
      g.strokeStyle = k % 2 ? "rgba(92,58,28,0.22)" : "rgba(244,212,162,0.2)";
      g.lineWidth = U(r, 1.5, 3.5);
      const gx = x + U(r, 5, cw - 5);
      g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx + U(r, -4, 4), S); g.stroke();
    }
    g.fillStyle = "#2b1b10";
    g.fillRect(x, 0, 3.5, S);
    const jy = (i * 197 + 60) % S;
    g.fillRect(x, jy, cw, 3.5);
  }
});

/** Painted linen sail cloth with stitched seams and warm cream shading */
export const sailClothHD = () => ctex("sailClothHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#efe4cc";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 16; i++) blotch(g, U(r, 0, S), U(r, 0, S), U(r, 60, 150), 1.3, r() > 0.5 ? "255,250,238" : "196,178,144", 0.22);
  g.strokeStyle = "rgba(96,78,56,0.34)";
  g.lineWidth = 3;
  for (let x = 64; x < S; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, S); g.stroke(); }
  for (let y = 128; y < S; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); }
  // painted heraldic golden crown stripe accent
  g.fillStyle = "rgba(205, 62, 50, 0.78)";
  g.fillRect(0, S * 0.44, S, S * 0.12);
  g.fillStyle = "rgba(238, 194, 72, 0.85)";
  g.fillRect(0, S * 0.43, S, 6);
  g.fillRect(0, S * 0.56, S, 6);
});

/** Ornate gold baroque trim texture for Vasa's stern sculptures */
export const goldTrimHD = () => ctex("goldTrimHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#d9a738";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 20; i++) blotch(g, U(r, 0, S), U(r, 0, S), U(r, 40, 120), 1.1, r() > 0.5 ? "255,232,140" : "148,96,24", 0.3);
  g.strokeStyle = "#6e4612";
  g.lineWidth = 5;
  for (let y = 64; y < S; y += 128) {
    for (let x = 64; x < S; x += 128) {
      g.beginPath(); g.arc(x, y, 36, 0, TAU); g.stroke();
      g.fillStyle = "#f2cc62";
      g.beginPath(); g.arc(x, y, 16, 0, TAU); g.fill();
      g.stroke();
    }
  }
});

/** Stockholm harbor stone quay blocks (warm grey/beige stone, desaturated per skill) */
export const stoneQuayHD = () => ctex("stoneQuayHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#9d988c";
  g.fillRect(0, 0, S, S);
  const rows = 8, rh = S / rows;
  for (let row = 0; row < rows; row++) {
    const y = row * rh, off = (row % 2) * 64;
    for (let bx = -64; bx < S; bx += 128) {
      const col = ["#a6a196", "#959084", "#aba69a", "#8d887e"][(row * 3 + Math.abs(bx)) % 4];
      g.fillStyle = col;
      g.fillRect(bx + off + 3, y + 3, 122, rh - 6);
      blotch(g, bx + off + 64, y + rh * 0.5, 42, 1.4, r() > 0.5 ? "215,210,198" : "98,94,86", 0.22);
    }
    g.fillStyle = "#48443e";
    g.fillRect(0, y, S, 4);
  }
});

/** Nordic painted plaster/brick facade texture */
export const houseWallHD = (key: string, baseHex: string) => ctex("wall_" + key, 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = baseHex;
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 24; i++) {
    blotch(g, U(r, 0, S), U(r, 0, S), U(r, 45, 135), 1.2, r() > 0.5 ? "255,248,236" : "70,54,48", 0.14);
  }
  g.strokeStyle = "rgba(50,36,28,0.16)";
  g.lineWidth = 2;
  for (let y = 0; y < S; y += 32) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke();
    const off = ((y / 32) % 2) * 32;
    for (let x = off; x < S; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); }
  }
});

/** Roof tile texture */
export const roofTileHD = (key: string, baseHex: string) => ctex("roof_" + key, 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = baseHex;
  g.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 32) {
    g.fillStyle = "rgba(30,20,18,0.24)";
    g.fillRect(0, y, S, 4);
    for (let x = ((y / 32) % 2) * 24; x < S; x += 48) {
      g.strokeStyle = "rgba(30,20,18,0.22)";
      g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke();
    }
  }
  for (let i = 0; i < 16; i++) blotch(g, U(r, 0, S), U(r, 0, S), U(r, 40, 100), 1.3, "255,240,220", 0.1);
});

/** Baltic harbor water painted with stylized cartoon ripples */
export const seaWaterHD = () => ctex("seaWaterHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#2e73a8";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 24; i++) {
    wrap2(S, S, U(r, 0, S), U(r, 0, S), 110, (xx, yy) =>
      blotch(g, xx, yy, U(r, 50, 110), 1.8, r() > 0.45 ? "78,154,208" : "24,68,112", 0.34)
    );
  }
  g.lineCap = "round";
  for (let i = 0; i < 42; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), len = U(r, 34, 88);
    g.strokeStyle = i % 3 === 0 ? "rgba(220,242,255,0.42)" : "rgba(20,56,94,0.26)";
    g.lineWidth = U(r, 3, 6);
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len * 0.5, y - 8, x + len, y); g.stroke();
  }
});

/** Underwater seabed sand texture (cool Baltic blue-teal tint) */
export const seabedHD = () => ctex("seabedHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#4d8696";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 24; i++) {
    wrap2(S, S, U(r, 0, S), U(r, 0, S), 120, (xx, yy) =>
      blotch(g, xx, yy, U(r, 50, 120), 1.6, r() > 0.5 ? "120,186,196" : "42,84,104", 0.3)
    );
  }
  for (let row = 0; row < 14; row++) {
    const y = (row + 0.5) * (S / 14);
    g.strokeStyle = "rgba(182,232,240,0.25)";
    g.lineWidth = 4;
    g.beginPath();
    for (let x = 0; x <= S; x += 32) {
      const yy = y + Math.sin((x / S) * TAU * 2 + row) * 8;
      if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.stroke();
  }
});

/** Museum & Courtroom warm herringbone wood parquet */
export const parquetHD = () => ctex("parquetHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#b8824d";
  g.fillRect(0, 0, S, S);
  const w = 64, h = 16;
  for (let y = 0; y < S; y += h) {
    const off = ((y / h) % 2) * (w / 2);
    for (let x = -w; x < S; x += w) {
      g.fillStyle = ["#c08a54", "#ad7744", "#b8814d", "#a6703e"][Math.floor(U(r, 0, 4)) % 4];
      g.fillRect(x + off + 1, y + 1, w - 2, h - 2);
      g.strokeStyle = "rgba(56,34,18,0.34)";
      g.lineWidth = 1.5;
      g.strokeRect(x + off + 1, y + 1, w - 2, h - 2);
    }
  }
});

/** Park grass/courtyard floor for the Roly-Poly physics demonstration */
export const grassHD = () => ctex("grassHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#6ca052";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 32; i++) {
    wrap2(S, S, U(r, 0, S), U(r, 0, S), 100, (xx, yy) =>
      blotch(g, xx, yy, U(r, 40, 100), 1.3, r() > 0.45 ? "148,196,98" : "76,122,58", 0.28)
    );
  }
});

/** Period-accurate Flag of Sweden (blue #006aa7 with yellow Nordic cross #fecc00) */
export const swedenFlagTex = () => ctex("swedenFlag", 512, 320, (g) => {
  g.fillStyle = "#006aa7";
  g.fillRect(0, 0, 512, 320);
  g.fillStyle = "#fecc00";
  g.fillRect(0, 128, 512, 64);
  g.fillRect(160, 0, 64, 320);
  // subtle fabric fold shading
  for (let x = 0; x < 512; x += 64) {
    const gr = g.createLinearGradient(x, 0, x + 64, 0);
    gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, "rgba(0,0,0,0.12)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x, 0, 64, 320);
  }
  g.strokeStyle = "#182436"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 310);
}, true);

/** Painted wooden ruler texture (unlit sign-face readable at a glance!) */
export const rulerTex = (inches: 12 | 11) => ctex("ruler_" + inches, 640, 180, (g) => {
  const bg = inches === 12 ? "#e8c468" : "#df9d5c";
  const accent = inches === 12 ? "#1c5da6" : "#c85224";
  g.fillStyle = bg;
  g.fillRect(0, 0, 640, 180);
  g.fillStyle = accent;
  g.fillRect(0, 0, 640, 44);
  g.strokeStyle = "#241726";
  g.lineWidth = 8;
  g.strokeRect(4, 4, 632, 172);
  // tick marks
  const pad = 34, span = 640 - pad * 2;
  for (let i = 0; i <= inches; i++) {
    const x = pad + (span * i) / inches;
    g.strokeStyle = "#241726";
    g.lineWidth = 6;
    g.beginPath(); g.moveTo(x, 176); g.lineTo(x, 122); g.stroke();
    g.fillStyle = "#241726";
    g.font = "900 22px Arial, sans-serif";
    g.textAlign = "center";
    if (i > 0 && (i % 2 === 0 || i === inches)) g.fillText(String(i), x, 114);
  }
  g.fillStyle = "#ffffff";
  g.font = "900 28px Arial, sans-serif";
  g.textAlign = "center";
  g.fillText(inches === 12 ? "PÉ SUECO • 12 POL." : "PÉ AMSTERDÃ • 11 POL.", 320, 32);
}, true);

/** Unlit courtroom verdict banner */
export const verdictBannerTex = () => ctex("verdictBanner", 640, 240, (g) => {
  g.fillStyle = "#f4e6c6";
  g.fillRect(0, 0, 640, 240);
  g.strokeStyle = "#241726"; g.lineWidth = 14; g.strokeRect(10, 10, 620, 220);
  g.strokeStyle = "#9c2f2f"; g.lineWidth = 6; g.strokeRect(26, 26, 588, 188);
  g.fillStyle = "#9c2f2f";
  g.font = "900 54px Arial, sans-serif";
  g.textAlign = "center";
  g.fillText("NINGUÉM", 320, 108);
  g.fillText("CULPADO!", 320, 176);
}, true);

/** Unlit Vasa Museum sign */
export const museumSignTex = () => ctex("museumSign", 720, 220, (g) => {
  g.fillStyle = "#1d324c";
  g.fillRect(0, 0, 720, 220);
  g.strokeStyle = "#eab949"; g.lineWidth = 12; g.strokeRect(10, 10, 700, 200);
  g.fillStyle = "#f9d66b";
  g.font = "900 68px Arial, sans-serif";
  g.textAlign = "center";
  g.fillText("MUSEU VASA", 360, 118);
  g.fillStyle = "#dce8f8";
  g.font = "700 30px Arial, sans-serif";
  g.fillText("ESTOCOLMO • 1628", 360, 172);
}, true);

/** Painted cartoon cumulus cloud card (soft sky-matched puff) */
export const cloudHD = (key: string, lit: string, mid: string, shade: string) => ctex(key, 512, 256, (g, r) => {
  const puffs: [number, number, number, number][] = [
    [128, 162, 76, 54], [202, 128, 96, 76], [296, 118, 106, 84], [382, 154, 78, 56], [250, 166, 138, 54],
  ];
  for (const [x, y, rx, ry] of puffs) { g.fillStyle = shade; g.beginPath(); g.ellipse(x, y + 14, rx, ry * 0.9, 0, 0, TAU); g.fill(); }
  for (const [x, y, rx, ry] of puffs) { g.fillStyle = mid; g.beginPath(); g.ellipse(x, y + 4, rx * 0.96, ry * 0.92, 0, 0, TAU); g.fill(); }
  for (const [x, y, rx, ry] of puffs) { g.fillStyle = lit; g.beginPath(); g.ellipse(x - 6, y - 6, rx * 0.82, ry * 0.78, 0, 0, TAU); g.fill(); }
  void r;
}, true);
