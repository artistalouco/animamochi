// board-climb.js — Regras puras de detecção e cálculo de Teste de Escalada (subida direta >= 3m).

export function findFirstClimbOnPathPure(walkPath, map, getHeightFn) {
  if (!Array.isArray(walkPath) || walkPath.length < 2 || !map || typeof getHeightFn !== "function") {
    return null;
  }
  for (let i = 0; i < walkPath.length - 1; i++) {
    const a = walkPath[i];
    const b = walkPath[i + 1];
    const hA = getHeightFn(map, a.q, a.r);
    const hB = getHeightFn(map, b.q, b.r);
    const rise = Math.round(hB - hA);
    if (rise >= 3) {
      return { index: i, fromCell: a, toCell: b, hA, hB, rise };
    }
  }
  return null;
}

export function suggestClimbDtPure(rise) {
  const r = Number(rise) || 3;
  if (r <= 3) return 10;
  if (r <= 5) return 15;
  if (r <= 7) return 20;
  return 25;
}

export function computeClimbBonusPure(sheet) {
  const atlRow = sheet?.skills?.atletismo;
  const atlVal = atlRow ? Math.max(0, (Number(atlRow.base) || 0) + (Number(atlRow.mod) || 0)) : 0;
  const forRow = sheet?.attrs?.for;
  const forVal = forRow ? Math.max(0, (Number(forRow.base) || 0) + (Number(forRow.mod) || 0)) : 0;
  const totalBonus = atlVal + forVal;
  return {
    atlVal,
    forVal,
    totalBonus,
    formula: totalBonus > 0 ? `2d10+${totalBonus}` : "2d10"
  };
}
