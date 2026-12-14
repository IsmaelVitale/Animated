// Complete 3D painted cartoon world for "O Navio de Guerra Vasa (1628)":
// 1. Royal Swedish Warship Vasa (sculpted oak hull, 2 gun decks with bronze cannons & hinged lower gunports,
//    ornate golden stern castle, 3 masts, 4 unfurling sails, period-correct Swedish flag).
// 2. 1628 Stockholm Harbor (stone quay, timber pier, royal dais, colorful Nordic houses, painted Baltic sea).
// 3. Royal Courtroom (x = 180): judge bench, gavel, Swedish banner, "NINGUÉM CULPADO!" unlit verdict sign.
// 4. Physics Yard & Shipyard Workbench (x = 360): stable red-cream Roly-Poly vs. top-heavy Vasa Roly-Poly
//    stacked with bronze cannons; plus workbench with visibly lopsided hull & 12" vs 11" painted rulers.
// 5. Baltic Seabed & 1961 Salvage (x = 540): preserved Vasa on cool blue seabed, light shafts, steel hoist cables.
// 6. Vasa Museum Stockholm (x = 720): warm grand hall, restored hull on cradles, HDR spotlights, "MUSEU VASA" sign.
import * as THREE from "three";
import {
  ctex, rep, hullOakHD, deckPlanksHD, sailClothHD, goldTrimHD, stoneQuayHD, houseWallHD, roofTileHD,
  seaWaterHD, seabedHD, parquetHD, grassHD, swedenFlagTex, rulerTex, verdictBannerTex, museumSignTex, cloudHD,
} from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import {
  FPS, SHOTS, COURT, PHYSICS, RULERS, SEABED, MUSEUM, VERDICT_T, LIFT_T,
  camAt, shipAt, rolyPolyAngles, smooth,
} from "./story";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lam = (opts: THREE.MeshLambertMaterialParameters, liftK = 1) => twoTone(new THREE.MeshLambertMaterial(opts), liftK);

const meshOf = (geo: THREE.BufferGeometry, mat: THREE.Material, cast = true, recv = true) => {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast; m.receiveShadow = recv;
  return m;
};

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 54, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}, true);
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
}, true);

export type VasaRig = {
  group: THREE.Group;
  sails: THREE.Mesh[];
  portLids: THREE.Mesh[];
  flag: THREE.Mesh;
};

/** Build the hero 1628 Royal Warship Vasa (length ~16 m scaled for cartoon storytelling, 2 gun decks, gold stern) */
function buildVasaShip(withRigging = true, mutedWood = false): VasaRig {
  const g = new THREE.Group();
  const hullMat = lam({ map: rep(hullOakHD(), 3, 2), color: mutedWood ? "#8f7a68" : "#ffffff" });
  const darkWood = lam({ color: mutedWood ? "#4e3e32" : "#4a2e1a" });
  const deckMat = lam({ map: rep(deckPlanksHD(), 3, 2), color: mutedWood ? "#a08970" : "#ffffff" });
  const goldMat = lam({ map: rep(goldTrimHD(), 2, 2), color: mutedWood ? "#b89652" : "#ffdc74" });
  const bronzeMat = lam({ color: "#b8823c" });
  const redPortMat = lam({ color: "#9c2d28" });
  const ironMat = lam({ color: "#34373e" });
  const sailMat = lam({ map: sailClothHD(), side: THREE.DoubleSide });

  // Lower submerged belly + flared main hull + upper gunwales
  const lowerHull = meshOf(new THREE.BoxGeometry(12.2, 2.2, 4.4), darkWood);
  lowerHull.position.set(0, 0.3, 0); g.add(lowerHull);
  const midHull = meshOf(new THREE.BoxGeometry(13.0, 2.5, 5.0), hullMat);
  midHull.position.set(0, 2.35, 0); g.add(midHull);

  // Tapered bow wedge (+X is bow, -X is ornate high stern castle)
  const bowGeo = new THREE.CylinderGeometry(0.15, 2.5, 4.2, 4);
  bowGeo.rotateZ(-Math.PI / 2); bowGeo.rotateX(Math.PI / 4);
  const bow = meshOf(bowGeo, hullMat);
  bow.scale.set(1.0, 0.92, 0.96);
  bow.position.set(8.2, 2.1, 0); g.add(bow);
  // Golden lion figurehead & bowsprit
  const figurehead = meshOf(new THREE.BoxGeometry(1.5, 0.75, 0.72), goldMat);
  figurehead.position.set(10.1, 2.9, 0); figurehead.rotation.z = 0.25; g.add(figurehead);
  const bowsprit = meshOf(new THREE.CylinderGeometry(0.1, 0.16, 5.6, 8), darkWood);
  bowsprit.rotation.z = -Math.PI / 2 + 0.38;
  bowsprit.position.set(10.6, 4.15, 0); g.add(bowsprit);

  // Main ochre deck + low bulwarks (kept low so cartoon sailors' torsos remain 100% readable)
  const deck = meshOf(new THREE.BoxGeometry(12.8, 0.32, 4.85), deckMat);
  deck.position.set(0, 3.62, 0); g.add(deck);
  for (const sz of [-2.35, 2.35]) {
    const rail = meshOf(new THREE.BoxGeometry(11.6, 0.58, 0.22), darkWood);
    rail.position.set(0.5, 3.98, sz); g.add(rail);
  }

  // Towering Baroque Stern Castle (-X end) packed with golden sculptures & royal crest!
  const sternBase = meshOf(new THREE.BoxGeometry(3.8, 3.2, 4.7), hullMat);
  sternBase.position.set(-5.6, 5.0, 0); g.add(sternBase);
  const sternTop = meshOf(new THREE.BoxGeometry(2.9, 2.1, 3.9), hullMat);
  sternTop.position.set(-6.0, 7.4, 0); g.add(sternTop);
  // Ornate golden stern carvings, gallery balconies & finial crest
  const sternBack = meshOf(new THREE.BoxGeometry(0.32, 5.4, 4.1), goldMat);
  sternBack.position.set(-7.55, 5.8, 0); g.add(sternBack);
  for (const sy of [4.2, 6.2, 8.4]) {
    const trim = meshOf(new THREE.BoxGeometry(3.9, 0.34, 4.9 - (sy - 4.2) * 0.18), goldMat);
    trim.position.set(-5.6, sy, 0); g.add(trim);
  }
  // Golden sculptures lining both sides of stern + lantern on top
  for (let i = 0; i < 5; i++) {
    for (const sz of [-2.42, 2.42]) {
      const sc = meshOf(new THREE.BoxGeometry(0.45, 0.95, 0.25), goldMat);
      sc.position.set(-4.1 - i * 0.78, 5.2, sz); g.add(sc);
    }
  }
  const lantern = meshOf(new THREE.CylinderGeometry(0.32, 0.24, 0.85, 8), goldMat);
  lantern.position.set(-7.4, 8.95, 0); g.add(lantern);

  // Two full gun decks on BOTH sides (port & starboard): dark holes + bronze cannons + articulated lower lids!
  const portLids: THREE.Mesh[] = [];
  for (const sz of [-1, 1]) {
    const zSide = sz * 2.52;
    // Gold horizontal wales separating the two gun decks
    for (const wy of [1.75, 2.95]) {
      const wale = meshOf(new THREE.BoxGeometry(13.1, 0.22, 0.18), goldMat);
      wale.position.set(0, wy, zSide); g.add(wale);
    }
    for (const [rowIdx, gy] of [[0, 1.38], [1, 2.45]] as const) {
      for (let i = 0; i < 7; i++) {
        const gx = -3.8 + i * 1.48;
        // Dark gunport opening
        const hole = meshOf(new THREE.BoxGeometry(0.68, 0.62, 0.12), ironMat, false, false);
        hole.position.set(gx, gy, zSide); g.add(hole);
        // Protruding heavy bronze cannon barrel
        const barrel = meshOf(new THREE.CylinderGeometry(0.11, 0.16, 0.95, 8), bronzeMat);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(gx, gy, zSide + sz * 0.34); g.add(barrel);
        // Red hinged gunport lid (rotates open/closed!)
        const lidGeo = new THREE.BoxGeometry(0.72, 0.64, 0.08);
        lidGeo.translate(0, -0.32, 0);
        const lid = meshOf(lidGeo, redPortMat);
        lid.position.set(gx, gy + 0.32, zSide + sz * 0.07);
        lid.userData = { side: sz, lower: rowIdx === 0 };
        g.add(lid);
        portLids.push(lid);
      }
    }
  }

  // 3 Tall Masts + Crow's Nests + Yards + 4 Animated Sails + Period-Correct Swedish Flag!
  const sails: THREE.Mesh[] = [];
  let flagMesh = new THREE.Mesh();
  if (withRigging) {
    const masts: [number, number, number, number][] = [
      [4.2, 11.2, 0.22, 4.6],  // Foremast
      [0.2, 13.6, 0.28, 5.6],  // Mainmast
      [-4.6, 9.8, 0.19, 3.6],  // Mizzenmast
    ];
    for (let mi = 0; mi < masts.length; mi++) {
      const [mx, mh, mr, yardW] = masts[mi];
      const mast = meshOf(new THREE.CylinderGeometry(mr * 0.68, mr, mh, 10), darkWood);
      mast.position.set(mx, 3.5 + mh / 2, 0); g.add(mast);
      // Crow's nest
      const nest = meshOf(new THREE.CylinderGeometry(mr * 3.1, mr * 2.2, 0.55, 10), goldMat);
      nest.position.set(mx, 3.5 + mh * 0.62, 0); g.add(nest);
      // Horizontal yardarms + unfurling curved sails (lower & upper on fore/main, 1 on mizzen)
      const yardYs = mi === 2 ? [3.5 + mh * 0.52] : [3.5 + mh * 0.44, 3.5 + mh * 0.78];
      for (let yi = 0; yi < yardYs.length; yi++) {
        const yy = yardYs[yi];
        const w = yardW * (yi === 0 ? 1 : 0.72);
        const yard = meshOf(new THREE.CylinderGeometry(0.08, 0.08, w + 0.8, 8), darkWood);
        yard.rotation.x = Math.PI / 2;
        yard.position.set(mx + 0.25, yy, 0); g.add(yard);
        // Slightly billowed sail plane anchored at yardarm top
        const sh = yi === 0 ? 3.2 : 2.3;
        const sGeo = new THREE.PlaneGeometry(w, sh, 6, 4);
        const pos = sGeo.attributes.position;
        for (let k = 0; k < pos.count; k++) {
          const uy = (pos.getY(k) / sh) + 0.5; // 0 bottom .. 1 top
          const ux = pos.getX(k) / (w * 0.5);
          const billow = Math.sin(uy * Math.PI) * (1 - 0.35 * ux * ux) * 0.75;
          pos.setZ(k, billow);
        }
        sGeo.translate(0, -sh / 2, 0);
        sGeo.computeVertexNormals();
        const sail = meshOf(sGeo, sailMat);
        sail.rotation.y = Math.PI / 2;
        sail.position.set(mx + 0.32, yy, 0);
        g.add(sail);
        sails.push(sail);
      }
    }
    // Period-correct Flag of Sweden at top of Mainmast (unlit so blue/yellow stays crisp!)
    const flagGeo = new THREE.PlaneGeometry(2.6, 1.62, 8, 2);
    flagGeo.translate(1.3, 0, 0);
    flagMesh = new THREE.Mesh(flagGeo, new THREE.MeshBasicMaterial({ map: swedenFlagTex(), side: THREE.DoubleSide }));
    flagMesh.position.set(0.2, 3.5 + 13.3, 0);
    flagMesh.layers.set(NOINK);
    g.add(flagMesh);
  }

  return { group: g, sails, portLids, flag: flagMesh };
}

/** Colorful 1628 Stockholm Gamla Stan house */
function buildNordicHouse(w: number, h: number, d: number, wallKey: string, wallHex: string, roofKey: string, roofHex: string) {
  const g = new THREE.Group();
  const wallMat = lam({ map: rep(houseWallHD(wallKey, wallHex), 1.5, 1.5) });
  const roofMat = lam({ map: rep(roofTileHD(roofKey, roofHex), 2, 2) });
  const trimMat = lam({ color: "#e6dcc8" });
  const winMat = lam({ color: "#3d597a" });
  const plinth = meshOf(new THREE.BoxGeometry(w + 0.2, 0.7, d + 0.2), lam({ map: stoneQuayHD() }));
  plinth.position.y = 0.35; g.add(plinth);
  const body = meshOf(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.y = 0.7 + h / 2; g.add(body);
  // Gabled pitched roof
  const roof = meshOf(new THREE.ConeGeometry(Math.max(w, d) * 0.76, h * 0.44, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.7 + h + h * 0.22; g.add(roof);
  // Windows facing -Z (toward harbor)
  const cols = Math.max(2, Math.floor(w / 2.2));
  const rows = Math.max(2, Math.floor(h / 2.6));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = -w * 0.32 + (cols > 1 ? (c / (cols - 1)) * w * 0.64 : 0);
      const wy = 2.0 + r * 2.3;
      if (wy > h - 0.3) continue;
      const frame = meshOf(new THREE.BoxGeometry(0.92, 1.25, 0.14), trimMat);
      frame.position.set(wx, wy, -d / 2 - 0.04); g.add(frame);
      const pane = meshOf(new THREE.BoxGeometry(0.7, 1.0, 0.16), winMat);
      pane.position.set(wx, wy, -d / 2 - 0.06); g.add(pane);
    }
  }
  return g;
}

/** Build the Royal Courtroom at COURT = [180, 0, 0] */
function buildCourtroom() {
  const g = new THREE.Group();
  g.position.set(...COURT);
  const floorMat = lam({ map: rep(parquetHD(), 5, 5) });
  const wallMat = lam({ map: rep(houseWallHD("courtWall", "#d6c8b0"), 3, 2) });
  const oakMat = lam({ map: rep(hullOakHD(), 2, 1) });
  const goldMat = lam({ map: goldTrimHD() });

  const floor = meshOf(new THREE.PlaneGeometry(24, 24), floorMat, false, true);
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const backW = meshOf(new THREE.BoxGeometry(24, 11, 0.6), wallMat, false, true);
  backW.position.set(0, 5.5, -5.8); g.add(backW);
  for (const sx of [-11.8, 11.8]) {
    const sw = meshOf(new THREE.BoxGeometry(0.6, 11, 24), wallMat, false, true);
    sw.position.set(sx, 5.5, 0); g.add(sw);
  }
  // Judge's grand bench
  const bench = meshOf(new THREE.BoxGeometry(7.2, 1.5, 1.6), oakMat);
  bench.position.set(-1.1, 0.75, -1.6); g.add(bench);
  const benchTrim = meshOf(new THREE.BoxGeometry(7.4, 0.22, 1.75), goldMat);
  benchTrim.position.set(-1.1, 1.56, -1.6); g.add(benchTrim);
  // Royal throne pedestal on right for the King
  const throneBase = meshOf(new THREE.BoxGeometry(2.6, 0.45, 2.2), lam({ color: "#9c2832" }));
  throneBase.position.set(3.4, 0.225, -1.3); g.add(throneBase);
  const throneBack = meshOf(new THREE.BoxGeometry(1.5, 2.6, 0.3), goldMat);
  throneBack.position.set(3.4, 1.7, -2.1); g.add(throneBack);
  // Swedish flag banner behind courtroom
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.1), new THREE.MeshBasicMaterial({ map: swedenFlagTex() }));
  banner.position.set(0, 5.4, -5.4); banner.layers.set(NOINK); g.add(banner);
  // Animated Verdict Sign ("NINGUÉM CULPADO!") — unlit face so always legible!
  const verdict = new THREE.Group();
  const vBoard = meshOf(new THREE.BoxGeometry(4.4, 1.75, 0.16), oakMat);
  verdict.add(vBoard);
  const vFace = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.58), new THREE.MeshBasicMaterial({ map: verdictBannerTex() }));
  vFace.position.z = 0.095; vFace.layers.set(NOINK); verdict.add(vFace);
  verdict.position.set(-0.4, 4.15, -1.2);
  g.add(verdict);
  return { group: g, verdict };
}

/** Build the Physics Yard (good vs. top-heavy Vasa Roly-Poly) + Shipyard Rulers Workbench */
function buildPhysicsAndRulers() {
  const g = new THREE.Group();
  g.position.set(...PHYSICS);
  const grassMat = lam({ map: rep(grassHD(), 16, 16) });
  const ground = meshOf(new THREE.PlaneGeometry(110, 110), grassMat, false, true);
  ground.rotation.x = -Math.PI / 2; g.add(ground);
  // Wooden platform stage for roly-polys
  const stageDeck = meshOf(new THREE.BoxGeometry(12.5, 0.24, 5.8), lam({ map: rep(deckPlanksHD(), 3, 2) }), false, true);
  stageDeck.position.set(0, 0.12, 0); g.add(stageDeck);

  // 1) GOOD Roly-Poly (left: x = -2.6) — heavy iron hemisphere base, cute painted red/cream body
  const goodPivot = new THREE.Group();
  goodPivot.position.set(-2.6, 0.24, 0);
  const heavyIron = lam({ color: "#2d323c" });
  const redPaint = lam({ color: "#cf463a" });
  const creamPaint = lam({ color: "#f3e5c8" });
  const goldMat = lam({ color: "#e8b940" });
  const gBase = meshOf(new THREE.SphereGeometry(0.95, 16, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), heavyIron);
  gBase.position.y = 0.95; goodPivot.add(gBase);
  const gBelly = meshOf(new THREE.SphereGeometry(0.94, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), redPaint);
  gBelly.position.y = 0.96; goodPivot.add(gBelly);
  const gStripe = meshOf(new THREE.CylinderGeometry(0.95, 0.95, 0.22, 16), goldMat);
  gStripe.position.y = 1.05; goodPivot.add(gStripe);
  const gHead = meshOf(new THREE.SphereGeometry(0.58, 16, 12), creamPaint);
  gHead.position.y = 2.02; goodPivot.add(gHead);
  const gHat = meshOf(new THREE.ConeGeometry(0.52, 0.72, 12), redPaint);
  gHat.position.y = 2.72; goodPivot.add(gHat);
  g.add(goodPivot);

  // 2) BAD "Vasa Inverted" Roly-Poly (right: x = +2.6) — narrow light wooden base + absurd tower of bronze cannons on top!
  const badPivot = new THREE.Group();
  badPivot.position.set(2.6, 0.24, 0);
  const oakMat = lam({ map: hullOakHD() });
  const bronzeMat = lam({ color: "#c2883c" });
  const bBase = meshOf(new THREE.CylinderGeometry(0.55, 0.42, 0.9, 12), oakMat);
  bBase.position.y = 0.45; badPivot.add(bBase);
  const bUpper = meshOf(new THREE.BoxGeometry(1.7, 1.35, 1.15), oakMat);
  bUpper.position.y = 1.58; badPivot.add(bUpper);
  // Absurdly heavy stack of 6 bronze cannons perched way up high!
  for (let row = 0; row < 2; row++) {
    for (const cx of [-0.52, 0, 0.52]) {
      const c = meshOf(new THREE.CylinderGeometry(0.2, 0.26, 1.45, 10), bronzeMat);
      c.rotation.z = Math.PI / 2;
      c.position.set(cx * 0.35, 2.52 + row * 0.52, (cx) * 0.75);
      badPivot.add(c);
    }
  }
  const bCrown = meshOf(new THREE.CylinderGeometry(0.45, 0.32, 0.45, 8), goldMat);
  bCrown.position.y = 3.45; badPivot.add(bCrown);
  g.add(badPivot);

  // 3) Shipyard Workbench with visibly LOPSIDED hull & TWO GIANT RULERS (at local z = +32)
  const wb = new THREE.Group();
  wb.position.set(0, 0, 32);
  const tableTop = meshOf(new THREE.BoxGeometry(7.2, 0.3, 3.0), lam({ map: deckPlanksHD() }));
  tableTop.position.set(0, 1.2, 0); wb.add(tableTop);
  for (const [lx, lz] of [[-3.1, -1.1], [3.1, -1.1], [-3.1, 1.1], [3.1, 1.1]]) {
    const leg = meshOf(new THREE.BoxGeometry(0.28, 1.2, 0.28), oakMat);
    leg.position.set(lx, 0.6, lz); wb.add(leg);
  }
  // Comically lopsided/asymmetric wooden Vasa hull model right in the center!
  const leftHalf = meshOf(new THREE.BoxGeometry(1.9, 1.45, 1.4), oakMat);
  leftHalf.position.set(-0.85, 2.08, 0); leftHalf.rotation.z = 0.08; wb.add(leftHalf);
  const rightHalf = meshOf(new THREE.BoxGeometry(1.45, 1.05, 1.1), lam({ map: hullOakHD(), color: "#d6b08a" }));
  rightHalf.position.set(0.75, 1.88, 0.1); rightHalf.rotation.z = -0.14; wb.add(rightHalf);
  const miniMast = meshOf(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 8), oakMat);
  miniMast.position.set(-0.05, 3.4, 0); miniMast.rotation.z = -0.22; wb.add(miniMast);

  // Two Giant Painted Rulers standing angled on either side (unlit readable faces!)
  const makeRuler = (inches: 12 | 11, x: number, rotZ: number) => {
    const rg = new THREE.Group();
    const back = meshOf(new THREE.BoxGeometry(2.35, 0.68, 0.1), oakMat);
    rg.add(back);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.64), new THREE.MeshBasicMaterial({ map: rulerTex(inches) }));
    face.position.z = 0.06; face.layers.set(NOINK); rg.add(face);
    rg.position.set(x, 3.55, 0.65);
    rg.rotation.z = rotZ;
    return rg;
  };
  const ruler12 = makeRuler(12, -1.62, 0.14);
  const ruler11 = makeRuler(11, 1.62, -0.14);
  wb.add(ruler12, ruler11);
  g.add(wb);

  return { group: g, goodPivot, badPivot, ruler12, ruler11 };
}

/** Build the Baltic Seabed & 1961 Salvage zone at SEABED = [540, 0, 0] */
function buildSeabedSalvage() {
  const g = new THREE.Group();
  g.position.set(...SEABED);
  const bedMat = lam({ map: rep(seabedHD(), 10, 10) });
  const floor = meshOf(new THREE.PlaneGeometry(140, 140), bedMat, false, true);
  floor.rotation.x = -Math.PI / 2; g.add(floor);

  // Subtle seafloor rocks
  const rockMat = lam({ color: "#4d7882" });
  for (const [rx, rz, rs] of [[-9, 5, 1.4], [10, -4, 1.8], [-6, -9, 1.2], [7, 8, 1.1]]) {
    const rk = meshOf(new THREE.IcosahedronGeometry(rs, 1), rockMat);
    rk.scale.set(1.3, 0.65, 1.1); rk.position.set(rx, rs * 0.25, rz); g.add(rk);
  }
  // Preserved underwater Vasa hull (muted aged oak, no sails)
  const vasa = buildVasaShip(false, true);
  // Add broken/stump masts so silhouette reads immediately as salvaged wreck
  const stumpMat = lam({ color: "#524136" });
  for (const [mx, mh] of [[4.2, 4.2], [0.2, 5.4], [-4.6, 3.5]]) {
    const st = meshOf(new THREE.CylinderGeometry(0.18, 0.25, mh, 8), stumpMat);
    st.position.set(mx, 3.5 + mh / 2, 0); vasa.group.add(st);
  }
  vasa.group.position.set(0, 0.4, 0);
  g.add(vasa.group);

  // 4 Steel Hoist Cables descending from surface pontoons (appear when lifting in 1961!)
  const cables = new THREE.Group();
  const cableMat = lam({ color: "#3d4a58" });
  for (const cx of [-4.2, -1.2, 1.8, 4.8]) {
    for (const cz of [-2.4, 2.4]) {
      const cb = meshOf(new THREE.CylinderGeometry(0.08, 0.08, 28, 6), cableMat, false, false);
      cb.position.set(cx, 15.0, cz); cables.add(cb);
    }
    const sling = meshOf(new THREE.BoxGeometry(0.28, 0.22, 5.2), cableMat);
    sling.position.set(cx, 0.4, 0); cables.add(sling);
  }
  cables.visible = false;
  g.add(cables);

  // Soft translucent turquoise underwater light shafts (NOINK)
  const rayMat = new THREE.MeshBasicMaterial({ color: "#a4f0f8", transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide });
  for (const [rx, rz, rot] of [[-5, -4, 0.14], [1, -3, 0.1], [6, -5, 0.18]]) {
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 32), rayMat);
    ray.position.set(rx, 15, rz); ray.rotation.z = rot; ray.layers.set(NOINK); g.add(ray);
  }

  return { group: g, ship: vasa.group, cables };
}

/** Build the grand Vasa Museum Stockholm at MUSEUM = [720, 0, 0] */
function buildVasaMuseum() {
  const g = new THREE.Group();
  g.position.set(...MUSEUM);
  const floorMat = lam({ map: rep(parquetHD(), 10, 10) });
  const wallMat = lam({ color: "#4e5e74" });
  const beamMat = lam({ color: "#687a92" });
  const redRope = lam({ color: "#b82e34" });
  const goldMat = lam({ color: "#e5b848" });

  const floor = meshOf(new THREE.PlaneGeometry(46, 46), floorMat, false, true);
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const backW = meshOf(new THREE.BoxGeometry(46, 22, 0.8), wallMat, false, true);
  backW.position.set(0, 11, -11); g.add(backW);
  for (const sx of [-22, 22]) {
    const sw = meshOf(new THREE.BoxGeometry(0.8, 22, 46), wallMat, false, true);
    sw.position.set(sx, 11, 0); g.add(sw);
  }
  // Architectural museum arches/pillars (keep center clear behind "MUSEU VASA" sign)
  for (const px of [-14, -7, 7, 14]) {
    const pil = meshOf(new THREE.BoxGeometry(0.9, 20, 0.9), beamMat);
    pil.position.set(px, 10, -10.3); g.add(pil);
  }
  // Wooden museum cradles supporting the restored Vasa!
  for (const cx of [-4.5, 0, 4.5]) {
    const cradle = meshOf(new THREE.BoxGeometry(0.9, 1.35, 5.4), beamMat);
    cradle.position.set(cx, 0.675, 0); g.add(cradle);
  }
  // Velvet stanchions in front of the hull
  for (let i = 0; i < 6; i++) {
    const px = -7.5 + i * 3.0;
    const post = meshOf(new THREE.CylinderGeometry(0.06, 0.08, 1.1, 8), goldMat);
    post.position.set(px, 0.55, 4.6); g.add(post);
    if (i < 5) {
      const rope = meshOf(new THREE.CylinderGeometry(0.04, 0.04, 3.0, 6), redRope);
      rope.rotation.z = Math.PI / 2; rope.position.set(px + 1.5, 0.88, 4.6); g.add(rope);
    }
  }
  // Restored Hero Vasa inside the Museum (lower restored masts keep "MUSEU VASA" sign 100% unobstructed!)
  const vasa = buildVasaShip(false, false);
  const mastMat = lam({ color: "#4a2e1a" });
  for (const [mx, mh] of [[4.2, 4.6], [-4.6, 4.0]] as const) {
    const st = meshOf(new THREE.CylinderGeometry(0.18, 0.24, mh, 8), mastMat);
    st.position.set(mx, 3.5 + mh / 2, 0); vasa.group.add(st);
  }
  vasa.group.position.set(0, 1.15, 0);
  g.add(vasa.group);

  // Unlit "MUSEU VASA" sign mounted cleanly in front of back wall (zero occlusion!)
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 2.4), new THREE.MeshBasicMaterial({ map: museumSignTex() }));
  sign.position.set(0, 10.6, -9.85); sign.layers.set(NOINK); g.add(sign);

  // Warm HDR museum ceiling spotlights (trigger gentle bloom > 1.0!)
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.0, 1.3) });
  for (const lx of [-6, 0, 6]) {
    const lp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), lampMat);
    lp.position.set(lx, 15.2, 3.5); lp.layers.set(NOINK); g.add(lp);
  }
  return g;
}

export class World {
  root = new THREE.Group();
  private sun: THREE.DirectionalLight;
  private hemi: THREE.HemisphereLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#c8dcf0", 35, 340);
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private clouds: THREE.Mesh[] = [];
  private cloudMaps: Record<"day" | "golden", THREE.CanvasTexture[]>;
  private vasa: VasaRig;
  private sea: THREE.Mesh;
  private court: { group: THREE.Group; verdict: THREE.Group };
  private physics: { group: THREE.Group; goodPivot: THREE.Group; badPivot: THREE.Group; ruler12: THREE.Group; ruler11: THREE.Group };
  private seabed: { group: THREE.Group; ship: THREE.Group; cables: THREE.Group };
  private sunCache = new Map<number, THREE.Vector3>();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];

  constructor() {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#dcecff", "#88a4bc", 0.6);
    R.add(this.hemi);
    this.sun = new THREE.DirectionalLight("#fff3e0", 2.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -28; sc.right = 28; sc.top = 28; sc.bottom = -28; sc.near = 2; sc.far = 160;
    R.add(this.sun, this.sun.target);

    // ---- Sky Dome (5-stop elevation gradient, NOINK) ----
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() },
      },
      vertexShader: "varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `
        uniform vec3 c0,c1,c2,c3,c4; uniform vec4 e; varying vec3 vDir;
        void main(){
          float a = asin(clamp(normalize(vDir).y, -1.0, 1.0));
          vec3 col = mix(c0, c1, smoothstep(0.0, e.x, a));
          col = mix(col, c2, smoothstep(e.x, e.y, a));
          col = mix(col, c3, smoothstep(e.y, e.z, a));
          col = mix(col, c4, smoothstep(e.z, e.w, a));
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 24, 16), this.skyMat);
    this.sky.layers.set(NOINK); R.add(this.sky);

    // ---- Golden Sun Disc + Halo ----
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(2.8, 2.2, 1.5), transparent: true, fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1.4, 0.9, 0.55), transparent: true, fog: false, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.sunDisc.layers.set(NOINK); this.sunHalo.layers.set(NOINK);
    R.add(this.sunHalo, this.sunDisc);

    // ---- Painted Clouds ----
    this.cloudMaps = {
      day: [0, 1, 2, 3].map((i) => cloudHD("cld_d" + i, LOOK.day.cloud.lit, LOOK.day.cloud.mid, LOOK.day.cloud.shade)),
      golden: [0, 1, 2, 3].map((i) => cloudHD("cld_g" + i, LOOK.golden.cloud.lit, LOOK.golden.cloud.mid, LOOK.golden.cloud.shade)),
    };
    const clPos: [number, number, number, number][] = [
      [-65, 36, -95, 36], [5, 42, -110, 42], [75, 34, -88, 34], [-95, 30, -35, 30], [95, 32, -25, 32],
      [330, 34, -75, 36], [395, 38, -82, 38],
    ];
    for (let i = 0; i < clPos.length; i++) {
      const [cx, cy, cz, cs] = clPos[i];
      const cm = new THREE.Mesh(new THREE.PlaneGeometry(cs, cs * 0.5), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], transparent: true, depthWrite: false, fog: false }));
      cm.position.set(cx, cy, cz); cm.layers.set(NOINK);
      this.clouds.push(cm); R.add(cm);
    }

    // ---- Zone 1: 1628 Stockholm Harbor & Sea ----
    const seaGeo = new THREE.PlaneGeometry(260, 260, 1, 1);
    const seaMat = lam({ map: rep(seaWaterHD(), 16, 16) }, 0.8);
    this.sea = meshOf(seaGeo, seaMat, false, true);
    this.sea.rotation.x = -Math.PI / 2;
    this.sea.position.set(0, 0, -25);
    R.add(this.sea);

    // Stone Stockholm Quay (z = 10..30) + wooden bollards + royal red dais for King!
    const quayMat = lam({ map: rep(stoneQuayHD(), 8, 2) });
    const quay = meshOf(new THREE.BoxGeometry(92, 2.2, 22), quayMat);
    quay.position.set(0, 0.5, 20.5); R.add(quay);
    const quayCap = meshOf(new THREE.BoxGeometry(92, 0.3, 1.2), lam({ color: "#b6b0a2" }));
    quayCap.position.set(0, 1.65, 9.8); R.add(quayCap);
    // Wooden mooring bollards along quay edge
    const bollMat = lam({ color: "#4e3422" });
    for (const bx of [-10, -4, 4, 10]) {
      const b = meshOf(new THREE.CylinderGeometry(0.24, 0.28, 0.9, 8), bollMat);
      b.position.set(bx, 2.05, 10.2); R.add(b);
    }
    // Royal Dais on quay for Shot 2 (z = 10.6..13.2)
    const dais = meshOf(new THREE.BoxGeometry(4.2, 0.55, 2.8), lam({ color: "#9c2832" }));
    dais.position.set(2.4, 1.88, 11.4); R.add(dais);

    // Stockholm Gamla Stan Nordic Houses along the back of the quay (z = 24..30 — safely behind cameras!)
    // Also a distant Stockholm skyline strip across the harbor bay at z = -42 so cameras looking from +Z see a rich city!
    const skylineSpecs: [number, number, number, number, string, string, string, string][] = [
      [-34, 9, 10.5, 8, "h1", "#c87846", "r1", "#7a3b30"],
      [-23, 8, 8.8,  8, "h2", "#d8b464", "r2", "#485668"],
      [-13, 9, 11.4, 8, "h3", "#b84a3e", "r3", "#6a3a2e"],
      [-3,  8, 9.6,  8, "h4", "#e0d2b4", "r4", "#46586e"],
      [7,   9, 12.2, 8, "h5", "#cc8c44", "r5", "#7a3e32"],
      [18,  8, 9.2,  8, "h6", "#8ca2b8", "r6", "#424f60"],
      [28,  9, 10.8, 8, "h7", "#c45c46", "r7", "#6e382e"],
    ];
    // Distant island quay + Gamla Stan skyline across water (z = -38)
    const farQuay = meshOf(new THREE.BoxGeometry(110, 2.5, 18), quayMat);
    farQuay.position.set(0, 0.6, -38); R.add(farQuay);
    for (const [hx, hw, hh, hd, wk, wh, rk, rh] of skylineSpecs) {
      const h = buildNordicHouse(hw, hh, hd, wk, wh, rk, rh);
      h.position.set(hx, 1.8, -36);
      h.rotation.y = Math.PI; // windows face +Z toward harbor & camera!
      R.add(h);
    }

    // Hero Warship Vasa in harbor
    this.vasa = buildVasaShip(true, false);
    R.add(this.vasa.group);

    // ---- Zone 2..5: Courtroom, Physics/Rulers, Seabed Salvage, Vasa Museum ----
    this.court = buildCourtroom(); R.add(this.court.group);
    this.physics = buildPhysicsAndRulers(); R.add(this.physics.group);
    this.seabed = buildSeabedSalvage(); R.add(this.seabed.group);
    R.add(buildVasaMuseum());
  }

  private sunDirFor(id: number): THREE.Vector3 {
    let dir = this.sunCache.get(id);
    if (!dir) {
      const s = SHOTS[id - 1], L = LIGHTS[s.light], c0 = camAt(id, s.a);
      const fw = V(c0.look[0] - c0.pos[0], 0, c0.look[2] - c0.pos[2]).normalize();
      const rt = fw.clone().cross(V(0, 1, 0)).normalize();
      const az = ((s.sunAz ?? L.az) * Math.PI) / 180, el = ((s.sunEl ?? L.el) * Math.PI) / 180;
      dir = fw.clone().multiplyScalar(Math.cos(az) * Math.cos(el))
        .addScaledVector(rt, Math.sin(az) * Math.cos(el))
        .addScaledVector(V(0, 1, 0), Math.sin(el)).normalize();
      this.sunCache.set(id, dir);
    }
    return dir;
  }

  private applyLight(L: LightPreset, lightName: "day" | "golden", underwater: boolean, sunDir: THREE.Vector3, camPos: THREE.Vector3, scene: THREE.Scene) {
    const lk = LOOK[lightName];
    if (underwater) {
      TONE.uLitCol.value.set(0.85, 1.38, 1.48);
      TONE.uShadeCol.value.set(0.14, 0.34, 0.48);
      TONE.uShadeLift.value.set(0.04, 0.14, 0.22);
      TONE.uSat.value = 1.02;
    } else {
      TONE.uLitCol.value.set(...L.lit);
      TONE.uShadeCol.value.set(...L.shade);
      TONE.uShadeLift.value.set(...L.lift);
      TONE.uSat.value = lk.sat;
    }
    TONE.uLambert.value = L.lambert;
    TONE.uSideK.value = L.sideK;
    TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...lk.bounce);

    CHAR.uCharTint.value.set(...L.charTint);
    CHAR.uCharShade.value = L.charShade;
    CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad;
    CHAR.uSideTint.value.set(...L.sideTint);

    this.hemi.color.set(underwater ? "#7ad8e8" : L.sky);
    this.hemi.groundColor.set(underwater ? "#22586a" : L.ground);
    this.hemi.intensity = L.hemiI;
    this.sun.color.set(underwater ? "#b2f2ff" : L.sunCol);
    this.sun.intensity = L.sunI;
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias;

    const u = this.skyMat.uniforms;
    const skyCols = underwater ? ["#1b5c74", "#22748e", "#2e92ac", "#4cb8cc", "#7be0ec"] : lk.sky.c;
    skyCols.forEach((hex, idx) => untone(hex, u[`c${idx}`].value));
    const deg = Math.PI / 180;
    (u.e.value as THREE.Vector4).set(lk.sky.e[1] * deg, lk.sky.e[2] * deg, lk.sky.e[3] * deg, lk.sky.e[4] * deg);

    untone(underwater ? "#227892" : L.fog, this.fog.color);
    this.fog.near = underwater ? 14 : L.fogNear;
    this.fog.far = underwater ? 82 : L.fogFar;
    scene.fog = this.fog;

    const showSun = lightName === "golden" && !underwater;
    this.sunDisc.visible = showSun; this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(camPos).addScaledVector(sunDir, 900); this.sunDisc.scale.set(115, 115, 1);
      this.sunHalo.position.copy(camPos).addScaledVector(sunDir, 860); this.sunHalo.scale.set(420, 420, 1);
    }

    const maps = this.cloudMaps[lightName];
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i];
      m.visible = !underwater;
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
    const focusCenter = s.mode === "court" ? V(...COURT)
      : s.mode === "rolypoly" ? V(...PHYSICS)
      : s.mode === "rulers" ? V(...RULERS)
      : s.mode === "salvage" ? V(...SEABED)
      : s.mode === "museum" ? V(...MUSEUM)
      : V(0, 0, 0);
    this.sun.position.copy(focusCenter).addScaledVector(sunDir, 70);
    this.sun.target.position.copy(focusCenter);
    this.sun.target.updateMatrixWorld();

    const underwater = s.mode === "salvage";
    this.applyLight(LIGHTS[s.light], s.light, underwater, sunDir, camera.position, scene);
    if (s.mode === "court" || s.mode === "museum") scene.fog = null;

    // ---- Pose Harbor Vasa ----
    const sp = shipAt(id, t);
    this.vasa.group.visible = sp.visible;
    if (sp.visible) {
      this.vasa.group.position.set(sp.x, sp.y, sp.z);
      this.vasa.group.rotation.set(sp.roll, sp.yaw, sp.pitch);
      for (const sail of this.vasa.sails) {
        sail.scale.y = Math.max(0.08, sp.sailOpen);
        sail.scale.z = 0.7 + 0.55 * sp.sailOpen + Math.sin(t * 4.2) * 0.08;
      }
      for (const lid of this.vasa.portLids) {
        const side = lid.userData.side as number;
        lid.rotation.x = side * (-1.35 * sp.portsOpen);
      }
      // Gentle waving flag
      this.vasa.flag.rotation.y = Math.sin(t * 6.5) * 0.14;
    }
    // Gentle animated water scroll
    const seaMap = (this.sea.material as THREE.MeshLambertMaterial).map;
    if (seaMap) { seaMap.offset.x = t * 0.04; seaMap.offset.y = Math.sin(t * 0.6) * 0.02; }

    // ---- Pose Courtroom Verdict Banner ----
    const vPop = smooth((t - VERDICT_T) / 0.35);
    this.court.verdict.visible = t >= VERDICT_T - 0.05;
    this.court.verdict.position.y = 4.15 + (1 - vPop) * 2.4;
    this.court.verdict.scale.setScalar(0.5 + 0.5 * vPop);

    // ---- Pose Physics Roly-Polys & Rulers ----
    const rp = rolyPolyAngles(t);
    this.physics.goodPivot.rotation.z = -rp.good;
    this.physics.badPivot.rotation.z = -rp.bad;
    this.physics.ruler12.rotation.z = 0.14 + Math.sin(t * 2.4) * 0.04;
    this.physics.ruler11.rotation.z = -0.14 - Math.sin(t * 2.4 + 0.9) * 0.04;

    // ---- Pose Baltic Seabed & 1961 Hoist ----
    const liftU = smooth((t - LIFT_T) / 2.6);
    this.seabed.ship.position.y = 0.4 + liftU * 5.8;
    this.seabed.ship.rotation.z = (1 - liftU) * 0.08;
    this.seabed.cables.visible = t >= LIFT_T - 0.25;
    this.seabed.cables.position.y = liftU * 5.8;

    // ---- Stage 2D cartoon cast + FX ----
    const right = V(1, 0, 0).applyQuaternion(camera.quaternion);
    stage(id, f, this.pool, this.actors, this.fxs, this.root, { pos: camera.position, right, sun: sunDir });

    return lookV;
  }
}
