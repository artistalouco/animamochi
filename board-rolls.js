// board-rolls.js — Helpers de rolls de token, alcance (circle/line/cone/self/wall) e custos.

import {
  HEX_SIZE,
  SQUARE_SIZE,
  cellToPlane,
  cellDistance,
  getAoeCells
} from "./board-grid.js?v=20261228v";

export function getRangePreviewCellsPure(origin, range, rangeType, hoverCell, cells, map, isBlockedFn) {
  const safeType = ["line", "cone", "self", "wall"].includes(rangeType) ? rangeType : "circle";
  if (safeType === "self") {
    return cells.filter((c) => c.q === origin.q && c.r === origin.r);
  }
  if (safeType === "circle") {
    return cells.filter((c) => !isBlockedFn(map, c.q, c.r) && cellDistance(origin, c, map) <= range);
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
  const limited = shapeCells.filter((c) => !isBlockedFn(map, c.q, c.r) && cellDistance(origin, c, map) <= range);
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
