// board-rolls.js — Helpers de rolls de token, alcance (circle/line/cone/self/wall) e custos.

import {
  HEX_SIZE,
  SQUARE_SIZE,
  cellToPlane,
  planeToCell,
  cellDistance,
  getAoeCells
} from "./board-grid.js?v=20261229o";
import { raySegmentHitDist } from "./board-fog.js?v=20261229o";

export function hasLineOfSightCellsPure(origin, target, map, isBlockedFn) {
  if (!origin || !target || !map) return true;
  if (origin.q === target.q && origin.r === target.r) return true;
  const oP = cellToPlane(origin.q, origin.r, map);
  const tP = cellToPlane(target.q, target.r, map);
  const dx = tP.x - oP.x;
  const dy = tP.y - oP.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1e-4) return true;
  const ux = dx / dist;
  const uy = dy / dist;

  // 1) Checa paredes de Linha de Visão (losWalls) entre origem e alvo
  const walls = map.losWalls && typeof map.losWalls === "object" ? Object.values(map.losWalls) : [];
  for (const w of walls) {
    if (!w) continue;
    const hit = raySegmentHitDist(
      oP.x, oP.y, ux, uy,
      Number(w.x1) || 0, Number(w.y1) || 0,
      Number(w.x2) || 0, Number(w.y2) || 0,
      dist - 1
    );
    if (hit !== null && hit > 1 && hit < dist - 1) return false;
  }

  // 2) Checa obstáculos intermediários (blockedCells) ou paredão de terreno (>= originH + 2m) ao longo do segmento
  const originH = Number(map?.terrain?.[`${origin.q},${origin.r}`]?.h) || 0;
  const targetH = Number(map?.terrain?.[`${target.q},${target.r}`]?.h) || 0;
  const lineMaxH = Math.max(originH, targetH) + 1.5;
  const stepPx = (map.gridType === "square" ? SQUARE_SIZE : HEX_SIZE) * 0.4;
  const steps = Math.max(2, Math.ceil(dist / Math.max(4, stepPx)));
  const seen = new Set([`${origin.q},${origin.r}`, `${target.q},${target.r}`]);
  for (let i = 1; i < steps; i++) {
    const f = i / steps;
    const c = planeToCell(oP.x + dx * f, oP.y + dy * f, map);
    const ck = `${c.q},${c.r}`;
    if (seen.has(ck)) continue;
    seen.add(ck);
    if (typeof isBlockedFn === "function" && isBlockedFn(map, c.q, c.r)) return false;
    const midH = Number(map?.terrain?.[ck]?.h) || 0;
    if (midH > lineMaxH) return false;
  }
  return true;
}

export function getRangePreviewCellsPure(origin, range, rangeType, hoverCell, cells, map, isBlockedFn) {
  const safeType = ["line", "cone", "self", "wall"].includes(rangeType) ? rangeType : "circle";
  if (safeType === "self") {
    return cells.filter((c) => c.q === origin.q && c.r === origin.r);
  }
  if (safeType === "circle") {
    return cells.filter((c) => {
      if (isBlockedFn(map, c.q, c.r)) return false;
      const d = cellDistance(origin, c, map);
      if (d > range) return false;
      // Ataques à distância (range > 1) são bloqueados por paredes/obstáculos no trajeto
      if (range > 1 && d > 1 && !hasLineOfSightCellsPure(origin, c, map, isBlockedFn)) return false;
      return true;
    });
  }
  const target = hoverCell || { q: origin.q + 1, r: origin.r };
  const oP = cellToPlane(origin.q, origin.r, map);
  const tP = cellToPlane(target.q, target.r, map);
  let dx = tP.x - oP.x;
  let dy = tP.y - oP.y;
  const len = Math.hypot(dx, dy);
  if (len < 1e-4) {
    dx = 1;
    dy = 0;
  } else {
    dx /= len;
    dy /= len;
  }
  if (safeType === "wall") {
    const halfSpan = Math.max(1, range) / 2;
    const stepPx = map.gridType === "square" ? SQUARE_SIZE : HEX_SIZE * 1.65;
    const px = -dy;
    const py = dx;
    return cells.filter((c) => {
      if (isBlockedFn(map, c.q, c.r)) return false;
      const cP = cellToPlane(c.q, c.r, map);
      const rx = cP.x - tP.x;
      const ry = cP.y - tP.y;
      const alongWall = Math.abs(rx * px + ry * py);
      const perpWall = Math.abs(rx * dx + ry * dy);
      return alongWall <= halfSpan * stepPx + 2 && perpWall <= stepPx * 0.6;
    });
  }
  const farTarget = {
    q: origin.q + Math.round(dx * range),
    r: origin.r + Math.round(dy * range)
  };
  const shapeCells = getAoeCells(origin, hoverCell || farTarget, safeType, cells, map);
  const limited = shapeCells.filter((c) => {
    if (isBlockedFn(map, c.q, c.r)) return false;
    const d = cellDistance(origin, c, map);
    if (d > range) return false;
    // Linha e Cone também são cortados por paredes (losWalls), blockedCells ou paredões de terreno
    if (range > 1 && d > 1 && !hasLineOfSightCellsPure(origin, c, map, isBlockedFn)) return false;
    return true;
  });
  if (!limited.some((c) => c.q === origin.q && c.r === origin.r)) {
    limited.push({ q: origin.q, r: origin.r });
  }
  return limited;
}

export function getRollsArray(token) {
  if (!token || !token.rolls || typeof token.rolls !== "object") return [];
  return Object.entries(token.rolls)
    .filter(([, r]) => r && r.title && r.formula)
    .map(([id, r]) => ({ id, ...r }))
    .sort((a, b) => String(a.title).localeCompare(String(b.title), "pt-BR"));
}

export function formatRollCostsSummary(roll) {
  const parts = [];
  if (Number(roll.costPm) > 0) parts.push(`PM -${roll.costPm}`);
  if (Number(roll.costPe) > 0) parts.push(`PE -${roll.costPe}`);
  if (Number(roll.costDc) > 0) parts.push(`DC -${roll.costDc}`);
  const paVal = roll.costPa !== undefined ? Math.max(0, Number(roll.costPa) || 0) : 1;
  if (paVal > 0) parts.push(`PA -${paVal}`);
  return parts.join(", ");
}

export function isSheetLinkedToken(token) {
  if (!token) return false;
  return Boolean(
    token.sheetId ||
    (token.templateId && String(token.templateId).startsWith("sh_")) ||
    (token.id && String(token.id).startsWith("sh_"))
  );
}
