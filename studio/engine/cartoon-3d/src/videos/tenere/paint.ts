import * as THREE from "three";

export const rng = (seed: number) => {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};
const cache = new Map<string, THREE.CanvasTexture>();
export const ctex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void) => {
  let t = cache.get(key);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    draw(cv.getContext("2d")!, rng(key.length * 131 + key.charCodeAt(0)));
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    cache.set(key, t);
  }
  return t;
};
export const rep = (t: THREE.Texture, x: number, y: number) => {
  const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c;
};
const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length) % a.length];
const _jc = new THREE.Color(), _hsl = { h: 0, s: 0, l: 0 };
export const jit = (r: () => number, hex: string, dv = 0.1, dh = 5, ds = 0.15) => {
  _jc.set(hex).getHSL(_hsl);
  const k = (a: number) => 1 + (r() * 2 - 1) * a;
  _jc.setHSL((_hsl.h + ((r() * 2 - 1) * dh) / 360 + 1) % 1, Math.min(1, _hsl.s * k(ds)), Math.min(0.97, _hsl.l * k(dv)));
  return "#" + _jc.getHexString();
};
type R = () => number;
type G = CanvasRenderingContext2D;
const U = (r: R, a: number, b: number) => a + (b - a) * r();
const TAU = Math.PI * 2;

const wrapX = (W: number, x: number, w: number, fn: (x: number) => void) => {
  fn(x);
  if (x + w > W) fn(x - W);
  if (x < 0) fn(x + W);
};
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

/** Hand-painted Sahara sand with soft wind ripples and warm ochre/terracotta patches (1024x1024 seamless) */
export const sandHD = () => ctex("sandHD", 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = "#dfb374";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 22; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 110, 290), warm = r() > 0.45;
    wrap2(S, S, x, y, rad * 1.5, (xx, yy) =>
      blotch(g, xx, yy, rad, 1.5, warm ? "238,198,136" : "190,132,74", 0.28)
    );
  }
  // wind ripples: parallel wavy strokes with light sunlit crest and warm shaded trough
  g.lineCap = "round";
  for (let row = 0; row < 28; row++) {
    const baseY = (row + 0.5) * (S / 28);
    const amp = U(r, 6, 14), freq = (Math.floor(U(r, 2, 4)) * TAU) / S, ph = U(r, 0, TAU);
    const strokeRipple = (dy: number, lw: number, col: string) => {
      g.strokeStyle = col; g.lineWidth = lw;
      g.beginPath();
      for (let x = 0; x <= S; x += 32) {
        const y = baseY + dy + Math.sin(x * freq + ph) * amp;
        if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    };
    strokeRipple(-3, 5, "rgba(255,235,196,0.34)");
    strokeRipple(4, 7, "rgba(155,102,52,0.22)");
  }
  // sparse small desert pebbles
  for (let i = 0; i < 190; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), rx = U(r, 2, 5.5), d = r() < 0.55;
    wrap2(S, S, x, y, 8, (xx, yy) => {
      g.fillStyle = d ? "rgba(128,84,48,0.42)" : "rgba(246,225,186,0.65)";
      g.beginPath(); g.ellipse(xx, yy, rx, rx * 0.72, U(r, 0, 3), 0, TAU); g.fill();
    });
  }
});

/** Acacia bark texture: weathered desert wood with vertical furrows */
export const barkHD = () => ctex("barkHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#7a583d";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 20; i++) {
    blotch(g, U(r, 0, S), U(r, 0, S), U(r, 40, 120), 0.5, r() > 0.5 ? "148,110,76" : "76,48,30", 0.25);
  }
  for (let i = 0; i < 70; i++) {
    const x = U(r, 0, S), lw = U(r, 2, 7);
    g.strokeStyle = pick(r, ["rgba(52,32,20,0.55)", "rgba(170,132,96,0.35)", "rgba(68,44,28,0.45)"]);
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(x, 0);
    g.bezierCurveTo(x + U(r, -14, 14), S * 0.33, x + U(r, -14, 14), S * 0.66, x, S);
    g.stroke();
  }
});

/** Painted foliage texture: rich olive/sage desert acacia leaves */
export const foliageHD = () => ctex("foliageHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#5b8e3e";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 36; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 35, 95), light = r() > 0.45;
    wrap2(S, S, x, y, rad, (xx, yy) =>
      blotch(g, xx, yy, rad, 1.2, light ? "128,176,72" : "58,98,38", 0.4)
    );
  }
  for (let i = 0; i < 550; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), a = U(r, 0, TAU);
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = pick(r, ["#6da646", "#83b854", "#4d7c34", "#98c464"]);
    g.beginPath(); g.ellipse(0, 0, U(r, 7, 14), U(r, 3, 6), 0, 0, TAU); g.fill();
    g.restore();
  }
});

/** Painted sandstone rock texture */
export const rockHD = () => ctex("rockHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#b88a62";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 24; i++) {
    blotch(g, U(r, 0, S), U(r, 0, S), U(r, 40, 120), 1.6, r() > 0.5 ? "214,174,128" : "128,84,56", 0.3);
  }
  for (let i = 0; i < 18; i++) {
    const y = U(r, 0, S);
    g.strokeStyle = "rgba(92,56,36,0.28)"; g.lineWidth = U(r, 2, 5);
    g.beginPath(); g.moveTo(0, y); g.lineTo(S, y + U(r, -16, 16)); g.stroke();
  }
});

/** Vintage truck painted enamel body texture (dusty turquoise / desert cream weathered paint) */
export const paintMetalHD = (key: string, baseHex: string) => ctex("metal_" + key, 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = baseHex;
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 24; i++) {
    const warm = r() > 0.5;
    blotch(g, U(r, 0, S), U(r, 0, S), U(r, 45, 130), 1.3, warm ? "255,244,225" : "70,58,48", 0.12);
  }
  // subtle rivets and panel seam
  g.fillStyle = "rgba(45,35,30,0.35)";
  g.fillRect(0, S / 2 - 2, S, 4);
  for (let x = 24; x < S; x += 48) {
    g.beginPath(); g.arc(x, S / 2 - 14, 3.5, 0, TAU); g.fill();
    g.beginPath(); g.arc(x, S / 2 + 14, 3.5, 0, TAU); g.fill();
  }
});

/** Warm museum parquet floor texture */
export const parquetHD = () => ctex("parquetHD", 1024, 1024, (g, r) => {
  const S = 1024, rows = 16, h = S / rows;
  const cols = ["#c59b6d", "#bc9062", "#cea476", "#b5885c"];
  for (let row = 0; row < rows; row++) {
    let x = (row % 2) * 90;
    while (x < S + 200) {
      const w = U(r, 150, 240);
      wrapX(S, x % S, w, (xx) => {
        g.fillStyle = jit(r, pick(r, cols), 0.08, 3, 0.08);
        g.fillRect(xx, row * h, w, h);
        g.fillStyle = "rgba(255,240,210,0.22)"; g.fillRect(xx, row * h + 2, w, 3);
        g.strokeStyle = "rgba(78,48,24,0.45)"; g.lineWidth = 3; g.strokeRect(xx, row * h, w, h);
      });
      x += w;
    }
  }
});

/** Museum warm plaster wall & marble plinth */
export const marbleHD = () => ctex("marbleHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#ece3d5";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 18; i++) {
    blotch(g, U(r, 0, S), U(r, 0, S), U(r, 50, 140), 1.4, r() > 0.5 ? "255,252,246" : "196,182,164", 0.25);
  }
  for (let i = 0; i < 14; i++) {
    g.strokeStyle = "rgba(155,142,126,0.25)"; g.lineWidth = U(r, 1.5, 3.5);
    g.beginPath();
    let x = U(r, 0, S), y = U(r, 0, S);
    g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += U(r, 20, 70); y += U(r, -35, 35); g.lineTo(x, y); }
    g.stroke();
  }
});

/** Brushed sculpture steel / copper-bronze monument texture */
export const sculptureMetalHD = () => ctex("sculptureMetalHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#8d9aa6";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 30; i++) {
    blotch(g, U(r, 0, S), U(r, 0, S), U(r, 40, 120), 1.6, r() > 0.45 ? "220,232,242" : "80,90,104", 0.22);
  }
  for (let i = 0; i < 90; i++) {
    const y = U(r, 0, S);
    g.strokeStyle = r() > 0.5 ? "rgba(245,250,255,0.22)" : "rgba(50,60,72,0.18)";
    g.lineWidth = U(r, 1, 2.5);
    g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke();
  }
});

/** Wooden plank texture for the desert signpost */
export const planksHD = () => ctex("planksHD", 512, 512, (g, r) => {
  const S = 512, B = 64;
  for (let i = 0; i < 8; i++) {
    g.fillStyle = jit(r, pick(r, ["#c99669", "#c18e64", "#d19f6e", "#bb8961"]), 0.06, 3, 0.08);
    g.fillRect(0, i * B, S, B);
    g.fillStyle = "#3a1e10"; g.fillRect(0, i * B, S, 4);
  }
});

/** Cloud sprite, 1024 x 512, three painted tones and flat soft bottom, no outline */
export const CLOUD_DAY = { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" };
export const CLOUD_GOLD = { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" };
export const cloudHD = (seed: number, pal = CLOUD_DAY) => ctex(`cloudHD_${pal.lit}_${seed}`, 1024, 512, (g) => {
  const r = rng(seed * 7919 + 17);
  const W = 1024, H = 512, base = 400;
  const n = 6 + Math.floor(r() * 4), lobes: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, rad = (60 + 110 * Math.sin(Math.PI * t) ** 0.8) * U(r, 0.75, 1.15);
    lobes.push({ x: 150 + t * 724 + U(r, -30, 30), y: base - rad * U(r, 0.35, 0.65), r: rad });
  }
  for (let i = 0; i < Math.floor(n / 2); i++) {
    const t = U(r, 0.25, 0.75), rad = U(r, 60, 110);
    lobes.push({ x: 150 + t * 724, y: base - 150 - rad * U(r, 0.3, 0.7), r: rad });
  }
  const layer = (dx: number, dy: number, k: number, col: string, blur: number) => {
    g.save(); g.filter = `blur(${blur}px)`; g.fillStyle = col; g.beginPath();
    for (const l of lobes) { const x = l.x + dx * l.r, y = l.y + dy * l.r; g.moveTo(x + l.r * k, y); g.arc(x, y, l.r * k, 0, TAU); }
    g.fill(); g.restore();
  };
  layer(0, 0, 1.0, pal.shade, 6);
  layer(-0.04, -0.12, 0.9, pal.mid, 8);
  layer(-0.1, -0.26, 0.72, pal.lit, 10);
  g.globalCompositeOperation = "destination-in";
  const m = g.createLinearGradient(0, base - 18, 0, base + 6);
  m.addColorStop(0, "rgba(0,0,0,1)"); m.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = m; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "source-over";
});
