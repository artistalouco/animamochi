// board-grapple.js — Regras puras de Agarramento (Fase 1).

export function getGrappleStatsPure(sheet) {
  const desRow = sheet?.skills?.desarmado;
  const des = desRow ? Math.max(0, (Number(desRow.base) || 0) + (Number(desRow.mod) || 0)) : 0;
  const forRow = sheet?.attrs?.for;
  const forVal = forRow ? (Number(forRow.base) || 0) + (Number(forRow.mod) || 0) : 0;
  const size = Math.round(Number(sheet?.size) || 0);
  return { des, forVal, size };
}

export function computeGrappleSizeBonusPure(mySize, oppSize) {
  const diff = (Number(mySize) || 0) - (Number(oppSize) || 0);
  return diff > 0 ? diff * 3 : 0;
}

export const GRAPPLE_BODY_PARTS = [
  { key: "body", label: "Corpo" },
  { key: "head", label: "Cabeça" },
  { key: "arms", label: "Braços" },
  { key: "legs", label: "Pernas" }
];

export function getEffectivePartSizePure(size, isSpecificPart = false) {
  const s = Math.round(Number(size) || 0);
  if (!isSpecificPart) return s;
  return Math.min(s - 2, Math.floor(s / 4));
}

export function computeGrappleContestBonusPure(mySheet, oppSheet, opts = {}) {
  const me = getGrappleStatsPure(mySheet);
  const opp = getGrappleStatsPure(oppSheet);
  const myEffSize = opts.isDefenderWithPart ? getEffectivePartSizePure(me.size, true) : me.size;
  const oppEffSize = opts.isAttackerWithPart ? getEffectivePartSizePure(opp.size, true) : opp.size;
  const sizeBonus = computeGrappleSizeBonusPure(myEffSize, oppEffSize);
  const total = me.des + me.forVal + sizeBonus;
  const formula = total > 0 ? `2d10+${total}` : (total < 0 ? `2d10${total}` : "2d10");
  return { ...me, effSize: myEffSize, sizeBonus, total, formula };
}

export function computeGrappleReequilibratePure(dcMax, grapplerDesarmado) {
  const base = Math.ceil(Math.max(0, Number(dcMax) || 0) / 2);
  const pen = Math.floor(Math.max(0, Number(grapplerDesarmado) || 0) / 2);
  return Math.max(1, base - pen);
}
