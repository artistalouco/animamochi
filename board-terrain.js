// board-terrain.js — Terreno 2.5D, Tileset RPG Maker, Autotile A2 e gerador procedural com seed.

import {
  SQUARE_SIZE,
  ELEV_MIN,
  ELEV_MAX,
  normalizeUrl,
  cellToPlane,
  getMapCells,
  getMapBounds
} from "./board-grid.js?v=20261228q";

export function normalizeTilesetUrl(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "";
  if (/^\.\/(tiles|chars)\/[A-Za-z0-9._$%!()+-]+$/.test(trimmed)) return trimmed;
  return normalizeUrl(trimmed) || "";
}

export function getTilesetSize(map) {
  const n = Number(map?.tilesetSize);
  if (n === 32 || n === 48) return n;
  return 16;
}

export function pickA2SubTile(a, b, diag, outer, sideA, sideB, inner, center) {
  if (!a && !b) return outer;
  if (a && !b) return sideA;
  if (!a && b) return sideB;
  if (!diag) return inner;
  return center;
}

export function drawAutotileA2Top(ctx, img, tileSize, blockX, blockY, q, r, h, terrainObj, pCenter) {
  const halfSrc = tileSize / 2;
  const halfDst = SQUARE_SIZE / 2;
  const bx = blockX * 2 * tileSize;
  const by = blockY * 3 * tileSize;

  const isSame = (dq, dr) => {
    const nb = terrainObj[`${q + dq},${r + dr}`];
    if (!nb) return false;
    const nbTx = Number(nb.tx);
    const nbTy = Number(nb.ty);
    if (!Number.isInteger(nbTx) || !Number.isInteger(nbTy)) return false;
    const nbH = Math.max(ELEV_MIN, Math.min(ELEV_MAX, Math.round(Number(nb.h) || 0)));
    return nbH === h && Math.floor(nbTx / 2) === blockX && Math.floor(nbTy / 3) === blockY;
  };

  const N = isSame(0, -1);
  const S = isSame(0, 1);
  const W = isSame(-1, 0);
  const E = isSame(1, 0);
  const NW = isSame(-1, -1);
  const NE = isSame(1, -1);
  const SW = isSame(-1, 1);
  const SE = isSame(1, 1);

  const quads = [
    { dx: -halfDst, dy: -halfDst, sub: pickA2SubTile(N, W, NW, [0, 2], [0, 4], [2, 2], [2, 0], [2, 4]) },
    { dx: 0,        dy: -halfDst, sub: pickA2SubTile(N, E, NE, [3, 2], [3, 4], [1, 2], [3, 0], [1, 4]) },
    { dx: -halfDst, dy: 0,        sub: pickA2SubTile(S, W, SW, [0, 5], [0, 3], [2, 5], [2, 1], [2, 3]) },
    { dx: 0,        dy: 0,        sub: pickA2SubTile(S, E, SE, [3, 5], [3, 3], [1, 5], [3, 1], [1, 3]) }
  ];

  for (const qd of quads) {
    const sx = bx + qd.sub[0] * halfSrc;
    const sy = by + qd.sub[1] * halfSrc;
    ctx.drawImage(
      img,
      sx,
      sy,
      halfSrc,
      halfSrc,
      pCenter.x + qd.dx,
      pCenter.y + qd.dy,
      halfDst + 0.35,
      halfDst + 0.35
    );
  }
}

export function hashSeedString(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || "mesarpg");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeValueNoise2D(seed) {
  const table = new Map();
  const hash2 = (ix, iy) => {
    const k = `${ix},${iy}`;
    if (table.has(k)) return table.get(k);
    let h = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
    h = (h ^ (h >>> 13)) | 0;
    h = Math.imul(h, 1274126177);
    const val = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    table.set(k, val);
    return val;
  };
  const smooth = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = smooth(x - ix);
    const fy = smooth(y - iy);
    const v00 = hash2(ix, iy);
    const v10 = hash2(ix + 1, iy);
    const v01 = hash2(ix, iy + 1);
    const v11 = hash2(ix + 1, iy + 1);
    const i0 = v00 + (v10 - v00) * fx;
    const i1 = v01 + (v11 - v01) * fx;
    return i0 + (i1 - i0) * fy;
  };
}

export function fbm2D(noise, x, y, octaves = 3) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += noise(x * freq, y * freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

export function generateSeededTerrainData(map, seedStr, biome) {
  const { cells, orientation } = getMapCells(map);
  const bounds = getMapBounds(cells, orientation, map);
  const seed = hashSeedString(seedStr);
  const rand = mulberry32(seed);
  const nElev = makeValueNoise2D(seed);
  const nDetail = makeValueNoise2D((seed ^ 0x9e3779b9) >>> 0);
  const riverAngle = rand() * Math.PI * 2;
  const riverCos = Math.cos(riverAngle);
  const riverSin = Math.sin(riverAngle);
  const riverPhase = rand() * Math.PI * 2;

  const next = {};
  const cx = bounds.minX + bounds.width / 2;
  const cy = bounds.minY + bounds.height / 2;
  const rx = Math.max(1, bounds.width / 2);
  const ry = Math.max(1, bounds.height / 2);

  for (const cell of cells) {
    const p = cellToPlane(cell.q, cell.r, map);
    const nx = (p.x - cx) / rx;
    const ny = (p.y - cy) / ry;
    const radial = Math.min(1.4, Math.hypot(nx, ny));
    const baseN = fbm2D(nElev, (nx + 1) * 2.1, (ny + 1) * 2.1, 3);
    const detN = fbm2D(nDetail, (nx + 3) * 4.0, (ny + 3) * 4.0, 2);

    let c = "grass";
    let h = 0;

    if (biome === "mountain") {
      const elev = baseN * 1.2 - radial * 0.24 + (detN - 0.5) * 0.22;
      if (elev < 0.22) {
        c = "water"; h = -Math.max(2, Math.min(4, Math.round((0.24 - elev) * 18) + 1));
      } else if (elev < 0.30) {
        c = "water"; h = -1;
      } else if (elev < 0.38) {
        c = "dirt"; h = 0;
      } else if (elev < 0.52) {
        c = detN > 0.55 ? "meadow" : "grass"; h = 1 + Math.round((elev - 0.38) * 18);
      } else if (elev < 0.68) {
        c = "dirt"; h = 4 + Math.round((elev - 0.52) * 24);
      } else {
        c = "stone"; h = Math.min(15, 8 + Math.round((elev - 0.68) * 24));
      }
    } else if (biome === "river") {
      const along = nx * riverCos + ny * riverSin;
      const across = -nx * riverSin + ny * riverCos;
      const meander = Math.sin(along * 3.1 + riverPhase) * 0.26 + (detN - 0.5) * 0.22;
      const distRiver = Math.abs(across - meander);
      if (distRiver < 0.08) {
        c = "water"; h = -3;
      } else if (distRiver < 0.14) {
        c = "water"; h = -2;
      } else if (distRiver < 0.19) {
        c = "water"; h = -1;
      } else if (distRiver < 0.30) {
        c = detN > 0.55 ? "sand" : "dirt"; h = 0;
      } else {
        const elev = baseN * 0.95 + distRiver * 0.55;
        if (elev < 0.66) {
          c = detN > 0.48 ? "meadow" : "grass"; h = 0;
        } else if (elev < 0.88) {
          c = "grass"; h = 1 + Math.round((elev - 0.66) * 8);
        } else {
          c = detN > 0.5 ? "stone" : "dirt"; h = Math.min(6, 3 + Math.round((elev - 0.88) * 10));
        }
      }
    } else if (biome === "plateau") {
      const elev = baseN * 1.2 - radial * 0.22;
      const tier = Math.max(0, Math.min(5, Math.floor(elev * 5.8)));
      if (tier === 0) {
        c = "water"; h = -2;
      } else if (tier === 1) {
        c = detN > 0.5 ? "dirt" : "grass"; h = 0;
      } else if (tier === 2) {
        c = detN > 0.45 ? "meadow" : "grass"; h = 2;
      } else if (tier === 3) {
        c = detN > 0.6 ? "stone" : "grass"; h = 4;
      } else if (tier === 4) {
        c = detN > 0.4 ? "stone" : "dirt"; h = 7;
      } else {
        c = "stone"; h = 10;
      }
    } else {
      const falloff = Math.max(0, 1 - radial * radial * 0.85);
      const elev = baseN * 0.98 * (0.42 + falloff * 0.82) + (detN - 0.5) * 0.14;
      if (elev < 0.14) {
        c = "water"; h = -3;
      } else if (elev < 0.21) {
        c = "water"; h = -2;
      } else if (elev < 0.27) {
        c = "water"; h = -1;
      } else if (elev < 0.35) {
        c = "sand"; h = 0;
      } else if (elev < 0.52) {
        c = detN > 0.58 ? "meadow" : "grass"; h = Math.round((elev - 0.35) * 8);
      } else if (elev < 0.68) {
        c = detN > 0.6 ? "dirt" : "grass"; h = 2 + Math.round((elev - 0.52) * 18);
      } else {
        c = "stone"; h = Math.min(11, 5 + Math.round((elev - 0.68) * 20));
      }
    }

    next[`${cell.q},${cell.r}`] = { c, h: Math.max(ELEV_MIN, Math.min(ELEV_MAX, h)) };
  }
  return next;
}
