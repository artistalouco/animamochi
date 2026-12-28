// board-fog.js — Fog of War, Raycast de visibilidade e paredes de Line of Sight (LoS).

import { cellToPlane, segmentsIntersect } from "./board-grid.js?v=20261228q";

export function raySegmentHitDist(ox, oy, dx, dy, x1, y1, x2, y2, maxDist) {
  const sx = x2 - x1;
  const sy = y2 - y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-8) return null;
  const qpx = x1 - ox;
  const qpy = y1 - oy;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dy - qpy * dx) / denom;
  if (t >= 0 && t <= maxDist && u >= 0 && u <= 1) return t;
  return null;
}

export function buildVisibilityPolygonPlane(ox, oy, radiusPlane, walls, rayCount = 96) {
  const pts = [];
  for (let i = 0; i < rayCount; i++) {
    const ang = (i / rayCount) * Math.PI * 2;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    let bestT = radiusPlane;
    for (const w of walls) {
      if (!w) continue;
      const hit = raySegmentHitDist(ox, oy, dx, dy, Number(w.x1), Number(w.y1), Number(w.x2), Number(w.y2), bestT);
      if (hit !== null && hit < bestT) bestT = hit;
    }
    pts.push({ x: ox + dx * bestT, y: oy + dy * bestT });
  }
  return pts;
}

export function isVisionTokenForViewer(t, isGm, authorId) {
  if (!t || Number(t.vision) <= 0) return false;
  if (isGm) return true;
  if (t.kind === "player") return true;
  return Boolean(t.ownerId && t.ownerId === authorId);
}

export function isStepBlockedByLosWall(map, fromCell, toCell) {
  const walls = map?.losWalls && typeof map.losWalls === "object" ? Object.values(map.losWalls) : [];
  if (walls.length === 0) return false;
  const p1 = cellToPlane(fromCell.q, fromCell.r, map);
  const p2 = cellToPlane(toCell.q, toCell.r, map);
  for (const w of walls) {
    if (!w) continue;
    if (segmentsIntersect(p1.x, p1.y, p2.x, p2.y, Number(w.x1), Number(w.y1), Number(w.x2), Number(w.y2))) {
      return true;
    }
  }
  return false;
}
