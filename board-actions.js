// board-actions.js — Ações de Combate (Ataque em Movimento, Empurrar, Reequilibrar) (MesaRPG)
import { cellLine, getMapCells } from "./board-grid.js?v=20261229o";
import { computePushDirectionPure } from "./board-traps.js?v=20261232c";
import { canPassThroughMovingAttack, getMovingAttackBonus } from "./talent-hooks.js?v=20261234e";

export const MOV_ATK_VALID_SKILLS = new Set(["arquearia", "desarmado", "armas_brancas"]);

export function hasValidMovingAttackRoll(rollsArray) {
  if (!Array.isArray(rollsArray)) return false;
  return rollsArray.some((rr) => rr && MOV_ATK_VALID_SKILLS.has(String(rr.combatSkillKey || "").trim()));
}

export function findValidMovingAttackRoll(rollsArray) {
  if (!Array.isArray(rollsArray)) return null;
  return rollsArray.find((rr) => rr && MOV_ATK_VALID_SKILLS.has(String(rr.combatSkillKey || "").trim())) || null;
}

export function evaluateMovingAttackLinePure(attackerTok, destCell, maxDist, map, deps) {
  if (!attackerTok || !destCell || !map) return { valid: false, line: [], reason: "Inválido" };
  const {
    getSheetById,
    isCellBlocked,
    isStepBlockedByLosWall,
    canPlaceTokenAt,
    getVisibleMapTokens,
    getTokenFootprintCells
  } = deps;
  const atkSh = attackerTok.sheetId && typeof getSheetById === "function" ? getSheetById(attackerTok.sheetId) : null;
  const canPassThrough = canPassThroughMovingAttack(atkSh);
  const origin = { q: Number(attackerTok.q) || 0, r: Number(attackerTok.r) || 0 };
  const line = cellLine(origin, destCell, map);
  if (line.length < 2) return { valid: false, line, reason: "Escolha um alvo em linha reta" };
  const { cellSet } = getMapCells(map);
  const dist = Math.max(0, line.length - 1);
  if (dist > maxDist) return { valid: false, line, reason: `Fora do Mov (${dist}/${maxDist}m)` };
  for (let i = 1; i < line.length; i++) {
    const c = line[i];
    if (!cellSet.has(`${c.q},${c.r}`) || isCellBlocked(map, c.q, c.r)) {
      return { valid: false, line, reason: "Caminho bloqueado" };
    }
    if (i > 0 && isStepBlockedByLosWall(map, line[i - 1], c)) {
      return { valid: false, line, reason: "Parede no caminho" };
    }
  }
  const visTokens = getVisibleMapTokens();
  const scanEnd = canPassThrough ? line.length - 1 : line.length;
  let hitTarget = null;
  let hitIdx = -1;
  for (let i = 1; i < scanEnd; i++) {
    const pt = line[i];
    const found = visTokens.find((t) => {
      if (!t || String(t.id) === String(attackerTok.id)) return false;
      if (t.kind !== "npc" && t.kind !== "player" && t.kind !== "prop") return false;
      if (Array.isArray(t.statuses) && t.statuses.includes("down")) return false;
      return getTokenFootprintCells(t, map).some((fc) => fc.q === pt.q && fc.r === pt.r);
    });
    if (found) {
      hitTarget = found;
      hitIdx = i;
      break;
    }
  }
  if (!hitTarget) return { valid: false, line, reason: "Sem alvo no caminho" };
  if (canPassThrough && !canPlaceTokenAt(attackerTok, destCell.q, destCell.r, map, attackerTok.id)) {
    return { valid: false, line, reason: "Destino ocupado" };
  }
  const stopCell = line[hitIdx - 1];
  const straightDist = hitIdx;
  const bonus = getMovingAttackBonus(atkSh, straightDist, maxDist, false);
  return {
    valid: true,
    canPassThrough,
    line,
    targetTok: hitTarget,
    stopCell,
    destCell: canPassThrough ? { q: destCell.q, r: destCell.r } : { q: stopCell.q, r: stopCell.r },
    straightDist,
    bonus,
    approachPath: line.slice(0, hitIdx),
    passPath: canPassThrough ? line.slice(hitIdx - 1) : []
  };
}

export function applyPushManeuverEffectHelper(attackerTok, targetTok, deps) {
  const {
    getActiveMap,
    getTokens,
    getSheetById,
    isCellBlocked,
    isHexOccupied,
    startTokenWalk,
    applyTokenMoveWithLayer,
    triggerTokenPopup,
    onCombatLog
  } = deps;
  const map = getActiveMap();
  const tokens = getTokens();
  if (!map || !attackerTok || !targetTok) return;
  const tokRef = tokens[targetTok.id];
  if (!tokRef) return;
  const readFor = (tk) => {
    const sh = tk?.sheetId && typeof getSheetById === "function" ? getSheetById(tk.sheetId) : null;
    const fr = sh?.attrs?.for;
    return fr ? (Number(fr.base) || 0) + (Number(fr.mod) || 0) : 0;
  };
  const forAtk = readFor(attackerTok);
  const forDef = readFor(tokRef);
  const pushDist = Math.max(1, Math.round(forAtk - forDef));
  const { dq, dr } = computePushDirectionPure(attackerTok, tokRef);
  const { cellSet } = getMapCells(map);
  const startQ = Number(tokRef.q) || 0;
  const startR = Number(tokRef.r) || 0;
  const slidePath = [{ q: startQ, r: startR }];
  let cq = startQ;
  let cr = startR;
  for (let i = 0; i < pushDist; i++) {
    const nq = cq + dq;
    const nr = cr + dr;
    if (!cellSet.has(`${nq},${nr}`) || isCellBlocked(map, nq, nr) || isHexOccupied(map.id, nq, nr, targetTok.id)) break;
    cq = nq;
    cr = nr;
    slidePath.push({ q: cq, r: cr });
  }
  if (slidePath.length >= 2) {
    startTokenWalk(targetTok.id, slidePath);
    applyTokenMoveWithLayer(targetTok.id, tokRef, map, cq, cr, null);
  }
  const moved = slidePath.length - 1;
  triggerTokenPopup(targetTok.id, moved > 0 ? `EMPURRADO ${moved}m!` : "EMPURRADO!", "#7ae8ca", 2400);
  if (typeof onCombatLog === "function") {
    onCombatLog(`💨 ${tokRef.name || "Alvo"} foi empurrado ${moved}m (Força ${forAtk} vs ${forDef} · mín. 1m${moved < pushDist ? ", bloqueado" : ""})!`);
  }
}

export function recoverTokenDcHelper(tokId, tokRef, customGain, deps) {
  if (!tokId || !tokRef) return { gained: 0, nextDc: 0, dcMax: 0 };
  const { isGm, getNpcBars, getSheetStatsById, getMyDc, recoverMyDcOnMove, saveTokenPatch, triggerTokenPopup } = deps;
  if (tokRef.kind === "npc") {
    const nb = getNpcBars(tokRef);
    if (nb.dcMax > 0 && nb.dcCur < nb.dcMax) {
      const rec = customGain !== null ? Math.max(0, customGain) : Math.ceil(nb.dcMax / 2);
      const nextDc = Math.min(nb.dcMax, nb.dcCur + rec);
      const gained = nextDc - nb.dcCur;
      const nextBars = { ...(tokRef.bars || {}), dcCur: nextDc, dcMax: nb.dcMax };
      tokRef.bars = nextBars;
      saveTokenPatch(tokId, { bars: nextBars });
      if (gained > 0) triggerTokenPopup(tokId, `+${gained} DC`, "#e6b94c", 1600);
      return { gained, nextDc, dcMax: nb.dcMax };
    }
    return { gained: 0, nextDc: nb.dcCur, dcMax: nb.dcMax };
  }
  if (tokRef.kind === "player") {
    const st = tokRef.sheetId && typeof getSheetStatsById === "function" ? getSheetStatsById(tokRef.sheetId) : null;
    const myDcObj = (!isGm && typeof getMyDc === "function") ? getMyDc() : { cur: 0, max: 0 };
    const dcMax = Math.max(0, Number(st?.dcMax) || Number(myDcObj.max) || 0);
    const curDc = tokRef.dcCur !== undefined ? Math.max(0, Number(tokRef.dcCur) || 0) : (myDcObj.max > 0 ? myDcObj.cur : dcMax);
    let gained = 0;
    let nextDc = curDc;
    if (dcMax > 0 && curDc < dcMax) {
      const rec = customGain !== null ? Math.max(0, customGain) : Math.ceil(dcMax / 2);
      nextDc = Math.min(dcMax, curDc + rec);
      gained = nextDc - curDc;
      tokRef.dcCur = nextDc;
      saveTokenPatch(tokId, { dcCur: nextDc });
      triggerTokenPopup(tokId, `+${gained} DC`, "#e6b94c", 1600);
    }
    if (!isGm && typeof recoverMyDcOnMove === "function") {
      recoverMyDcOnMove();
    }
    return { gained, nextDc, dcMax };
  }
  return { gained: 0, nextDc: 0, dcMax: 0 };
}

export function completeMovingAttackHelper(run, hitLanded, stoppedByBar, deps) {
  if (!run || !run.map) return;
  const {
    getTokens,
    getWorldPointForCell,
    spawnVfx,
    spawnDashTrail,
    startTokenWalk,
    applyTokenMoveWithLayer,
    triggerTokenPopup,
    scheduleRender
  } = deps;
  const tokens = getTokens();
  const atkRef = tokens[run.attackerId];
  const tgtRef = tokens[run.targetId];
  if (!atkRef) return;

  if (stoppedByBar) {
    triggerTokenPopup(run.attackerId, "BARRADO!", "#ff9c92", 1800);
    scheduleRender();
    return;
  }

  if (hitLanded && tgtRef && typeof spawnVfx === "function") {
    const tp = getWorldPointForCell(Number(tgtRef.q) || 0, Number(tgtRef.r) || 0, 0, run.map);
    spawnVfx("slam", tp, tp);
  }

  if (run.canPassThrough && Array.isArray(run.passPath) && run.passPath.length >= 2) {
    spawnDashTrail(atkRef, run.passPath, run.map, 760);
    startTokenWalk(run.attackerId, run.passPath);
    applyTokenMoveWithLayer(run.attackerId, atkRef, run.map, run.destCell.q, run.destCell.r, null);
  }
  scheduleRender();
}
