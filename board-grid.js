// board-grid.js — Geometria, grade Hex/Square, bounds memoizados e formas AoE (zero DOM/Firebase).

export const SQRT3 = Math.sqrt(3);
export const COS45 = Math.SQRT1_2;
export const HEX_SIZE = 34;
export const SQUARE_SIZE = 54;
export const ISO_Y_SCALE = 0.5;
export const ELEV_STEP_PX = 10;
export const ELEV_MIN = -10;
export const ELEV_MAX = 20;

export function isValidHexColor(color) {
  return typeof color === "string" && /^#[0-9a-fA-F]{6}$/.test(color);
}

export function normalizeUrl(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "";
  if (trimmed.length > 500) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export function formatDistance(steps, map) {
  const perHex = Number(map.distPerHex);
  const unit = String(map.distUnit || "m").trim() || "m";
  const value = steps * (Number.isFinite(perHex) && perHex > 0 ? perHex : 1);
  const formatted = Number.isInteger(value) ? String(value) : value.toFixed(1).replace(".", ",");
  return `${formatted}${unit}`;
}

export function clampElevation(val) {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return 0;
  return Math.max(ELEV_MIN, Math.min(ELEV_MAX, n));
}

export function formatElevLabel(val) {
  const n = clampElevation(val);
  return n > 0 ? `+${n}m` : `${n}m`;
}

export function offsetToAxial(col, row, orientation) {
  if (orientation === "flat-top") {
    const q = col;
    const r = row - Math.floor(col / 2);
    return { q, r };
  }
  const q = col - Math.floor(row / 2);
  const r = row;
  return { q, r };
}

export function axialToPixel(q, r, size, orientation) {
  if (orientation === "flat-top") {
    return {
      x: size * (1.5 * q),
      y: size * ((SQRT3 / 2) * q + SQRT3 * r)
    };
  }
  return {
    x: size * (SQRT3 * q + (SQRT3 / 2) * r),
    y: size * (1.5 * r)
  };
}

export function pixelToAxial(x, y, size, orientation) {
  let fq;
  let fr;
  if (orientation === "flat-top") {
    fq = ((2 / 3) * x) / size;
    fr = ((-1 / 3) * x + (SQRT3 / 3) * y) / size;
  } else {
    fq = ((SQRT3 / 3) * x - (1 / 3) * y) / size;
    fr = ((2 / 3) * y) / size;
  }
  return axialRound(fq, fr);
}

export function axialRound(fq, fr) {
  const fs = -fq - fr;
  let rq = Math.round(fq);
  let rr = Math.round(fr);
  const rs = Math.round(fs);

  const qDiff = Math.abs(rq - fq);
  const rDiff = Math.abs(rr - fr);
  const sDiff = Math.abs(rs - fs);

  if (qDiff > rDiff && qDiff > sDiff) {
    rq = -rr - rs;
  } else if (rDiff > sDiff) {
    rr = -rq - rs;
  }
  return { q: rq, r: rr };
}

export function hexDistance(a, b) {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dq + dr) + Math.abs(dr)) / 2;
}

export function hexLine(a, b) {
  const n = hexDistance(a, b);
  if (n === 0) return [{ q: a.q, r: a.r }];
  const results = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const fq = a.q + (b.q - a.q) * t + 1e-6;
    const fr = a.r + (b.r - a.r) * t + 1e-6;
    results.push(axialRound(fq, fr));
  }
  return results;
}

export function traceHexPath(ctx, cx, cy, size, orientation) {
  const offset = orientation === "flat-top" ? 0 : Math.PI / 6;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i + offset;
    const px = cx + size * Math.cos(angle);
    const py = cy + size * Math.sin(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function getInitials(name) {
  const parts = String(name || "?").trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(parts[0] || "?").slice(0, 2).toUpperCase();
}

export function isSquareGrid(map) {
  return Boolean(map && map.gridType === "square");
}

export function cellToPlane(q, r, map) {
  if (isSquareGrid(map)) {
    return { x: q * SQUARE_SIZE, y: r * SQUARE_SIZE };
  }
  const orientation = map?.orientation === "flat-top" ? "flat-top" : "pointy-top";
  return axialToPixel(q, r, HEX_SIZE, orientation);
}

export function planeToCell(px, py, map) {
  if (isSquareGrid(map)) {
    return { q: Math.round(px / SQUARE_SIZE), r: Math.round(py / SQUARE_SIZE) };
  }
  const orientation = map?.orientation === "flat-top" ? "flat-top" : "pointy-top";
  return pixelToAxial(px, py, HEX_SIZE, orientation);
}

export function cellDistance(a, b, map) {
  if (isSquareGrid(map)) {
    return Math.max(Math.abs(a.q - b.q), Math.abs(a.r - b.r));
  }
  return hexDistance(a, b);
}

export function cellLine(a, b, map) {
  if (!isSquareGrid(map)) return hexLine(a, b);
  const n = cellDistance(a, b, map);
  if (n === 0) return [{ q: a.q, r: a.r }];
  const results = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    results.push({
      q: Math.round(a.q + (b.q - a.q) * t),
      r: Math.round(a.r + (b.r - a.r) * t)
    });
  }
  return results;
}

// Cache LRU leve para evitar realocar milhares de células a cada frame de render()
const mapCellsCache = new Map();

export function getMapCells(map) {
  const cols = Math.max(4, Math.min(60, Number(map?.cols) || 18));
  const rows = Math.max(4, Math.min(60, Number(map?.rows) || 12));
  const orientation = map?.orientation === "flat-top" ? "flat-top" : "pointy-top";
  const square = isSquareGrid(map);
  const key = `${cols}|${rows}|${square ? "sq" : orientation}`;
  if (mapCellsCache.has(key)) return mapCellsCache.get(key);

  const cells = [];
  const cellSet = new Set();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const coord = square ? { q: c, r } : offsetToAxial(c, r, orientation);
      cells.push(coord);
      cellSet.add(`${coord.q},${coord.r}`);
    }
  }
  const entry = { cells, cellSet, cols, rows, orientation };
  if (mapCellsCache.size > 24) mapCellsCache.clear();
  mapCellsCache.set(key, entry);
  return entry;
}

const mapBoundsCache = new Map();

export function getMapBounds(cells, orientation, map) {
  const cols = Math.max(4, Math.min(60, Number(map?.cols) || 18));
  const rows = Math.max(4, Math.min(60, Number(map?.rows) || 12));
  const square = isSquareGrid(map);
  const cacheKey = `${cols}|${rows}|${square ? "sq" : orientation}|${cells.length}`;
  if (mapBoundsCache.has(cacheKey)) return mapBoundsCache.get(cacheKey);

  const pad = square ? SQUARE_SIZE / 2 : HEX_SIZE;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const cell of cells) {
    const p = cellToPlane(cell.q, cell.r, map);
    if (p.x - pad < minX) minX = p.x - pad;
    if (p.x + pad > maxX) maxX = p.x + pad;
    if (p.y - pad < minY) minY = p.y - pad;
    if (p.y + pad > maxY) maxY = p.y + pad;
  }
  const bounds = {
    minX,
    maxX,
    minY,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
    centerX: (minX + maxX) / 2,
    centerY: (minY + maxY) / 2
  };
  if (mapBoundsCache.size > 24) mapBoundsCache.clear();
  mapBoundsCache.set(cacheKey, bounds);
  return bounds;
}

export function getAoeCells(origin, target, shape, cells, map) {
  const dist = cellDistance(origin, target, map);
  if (dist <= 0) return [origin];
  if (shape === "line") {
    return cellLine(origin, target, map);
  }
  if (shape === "circle") {
    return cells.filter((c) => cellDistance(origin, c, map) <= dist);
  }
  const oPos = cellToPlane(origin.q, origin.r, map);
  const tPos = cellToPlane(target.q, target.r, map);
  const dirAngle = Math.atan2(tPos.y - oPos.y, tPos.x - oPos.x);
  const halfSpread = Math.PI / 6;
  return cells.filter((c) => {
    const d = cellDistance(origin, c, map);
    if (d === 0) return true;
    if (d > dist) return false;
    const cPos = cellToPlane(c.q, c.r, map);
    let diff = Math.atan2(cPos.y - oPos.y, cPos.x - oPos.x) - dirAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return Math.abs(diff) <= halfSpread;
  });
}

export function getNeighbors(q, r, map) {
  const dirs = isSquareGrid(map)
    ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]
    : [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  return dirs.map(([dq, dr]) => ({ q: q + dq, r: r + dr }));
}

export function segOrient(ax, ay, bx, by, cx, cy) {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

export function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
  const o1 = segOrient(ax, ay, bx, by, cx, cy);
  const o2 = segOrient(ax, ay, bx, by, dx, dy);
  const o3 = segOrient(cx, cy, dx, dy, ax, ay);
  const o4 = segOrient(cx, cy, dx, dy, bx, by);
  return ((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0)) && ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0));
}

export function distPointToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
