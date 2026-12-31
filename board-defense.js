// board-defense.js — Loop de Defesa, Crítico (1.5x base) e Dano por Parte do Corpo (MesaRPG)
import {
  DEFENSIVE_ACTIONS,
  calcCombatDamage,
  calcBlockDcLoss,
  skillAllowsNaturalDmg
} from "./rules.js?v=20261233p";
import { getGrappleStatsPure } from "./board-grapple.js?v=20261232k";
import {
  getActiveDefenseBaseDcCost,
  getCritDamageMultiplier
} from "./talent-hooks.js?v=20261234e";

export const BODY_PART_LABELS = {
  head: "Cabeça",
  body: "Corpo",
  armLeft: "Braço E.",
  armRight: "Braço D.",
  legLeft: "Perna E.",
  legRight: "Perna D."
};

export function computeDefenseEstDbAndRdPure(rollDef, targetPart, isCrit, { atkSheet, atkStats, defSheet, defStats }) {
  let estDb = 0;
  const allowDn = skillAllowsNaturalDmg(rollDef?.combatSkillKey);
  const hasSplitDmg = Boolean(
    rollDef && (rollDef.dmgWeapon !== undefined || rollDef.dmgTal !== undefined || rollDef.dmgMod !== undefined || rollDef.useNaturalDmg !== undefined)
  );
  if (hasSplitDmg) {
    const dnVal = (allowDn && rollDef.useNaturalDmg && atkStats) ? Math.max(0, Number(atkStats.dn) || 0) : 0;
    const weaponVal = Math.max(0, Number(rollDef.dmgWeapon) || 0);
    estDb = Math.max(0, weaponVal + dnVal + (Number(rollDef.dmgTal) || 0) + (Number(rollDef.dmgMod) || 0));
  } else {
    estDb = Number(rollDef?.db) || 0;
  }
  if (estDb <= 0 && rollDef?.dmgRaw) {
    const m = String(rollDef.dmgRaw).match(/\d+/);
    if (m) estDb = parseInt(m[0], 10) || 0;
  }
  if (estDb <= 0 && !rollDef?.useNaturalDmg && atkSheet?.equipment?.items && rollDef?.title) {
    const rName = String(rollDef.title).toLowerCase().trim();
    const eqArr = Object.values(atkSheet.equipment.items);
    const matched = eqArr.find((it) => it && it.cat === "weapon" && it.name && (rName === String(it.name).toLowerCase().trim() || rName.includes(String(it.name).toLowerCase().trim())));
    if (matched && matched.dmg) {
      const m = String(matched.dmg).match(/\d+/);
      if (m) estDb = parseInt(m[0], 10) || 0;
    }
  }
  if (rollDef?.isPushManeuver || rollDef?.isGrappleAttempt) {
    estDb = 0;
  } else if (estDb <= 0 && allowDn) {
    estDb = atkStats ? Math.max(0, Number(atkStats.dn) || 0) : 6;
  }

  let critNote = "";
  if (isCrit && !rollDef?.isPushManeuver && !rollDef?.isGrappleAttempt && estDb > 0) {
    const bonusOnly = hasSplitDmg ? ((Number(rollDef.dmgTal) || 0) + (Number(rollDef.dmgMod) || 0)) : 0;
    const pureBase = Math.max(0, estDb - bonusOnly);
    const mult = getCritDamageMultiplier(atkSheet);
    const critBase = Math.round(pureBase * mult);
    estDb = Math.max(0, critBase + bonusOnly);
    critNote = ` · 💥 CRÍTICO! (Base ${pureBase}×${mult}=${critBase}${bonusOnly ? `${bonusOnly >= 0 ? `+${bonusOnly}` : bonusOnly}` : ""})`;
  }

  const partObjRd = defSheet?.health?.parts?.[targetPart];
  const estRd = partObjRd && partObjRd.rdBase !== undefined
    ? Math.max(0, (Number(partObjRd.rdBase) || 0) + (Number(defSheet?.health?.rdMod) || 0))
    : (defStats ? Math.max(0, Number(defStats.rd) || 0) : 0);
  const estEq = defSheet?.health
    ? Math.max(0, Number(defSheet.health.eqBase) || 0) + (Number(defSheet.health.eqMod) || 0)
    : 0;

  return { estDb, estRd, estEq, critNote };
}

export function createDefenseController(getDeps) {
  const defensePromptBar = document.getElementById("defense-prompt-bar");
  const defensePromptYesBtn = document.getElementById("defense-prompt-yes-btn");
  const defensePromptNoBtn = document.getElementById("defense-prompt-no-btn");
  const defenseModal = document.getElementById("defense-modal");
  const defenseTitleEl = document.getElementById("defense-modal-title");
  const defenseSummaryEl = document.getElementById("defense-summary");
  const defenseSkipBtn = document.getElementById("defense-skip-btn");
  const defDbInput = document.getElementById("def-db-input");
  const defRdInput = document.getElementById("def-rd-input");
  const defEqInput = document.getElementById("def-eq-input");
  const defFormulaInput = document.getElementById("def-formula-input");
  const defenseActionsGrid = document.getElementById("defense-actions-grid");
  const defenseActionNote = document.getElementById("defense-action-note");
  const defenseBoostWrap = document.getElementById("defense-boost-wrap");
  const defenseBoostCheck = document.getElementById("defense-boost-check");
  const defenseBoostText = document.getElementById("defense-boost-text");
  const defenseRollBtn = document.getElementById("defense-roll-btn");

  let defenseQueue = [];
  let activeDefenseCtx = null;
  let selectedDefAction = "dodge";

  function applySheetPartDamage(targetTok, partKey, dmgAmt) {
    const amt = Math.max(0, Math.round(Number(dmgAmt) || 0));
    if (!targetTok || !targetTok.sheetId || amt <= 0) return;
    const effPart = BODY_PART_LABELS[partKey] ? partKey : "body";
    const { getSheetById, onUpdateSheetHealthPart, refreshTokenBodyPopoverFromSheet } = getDeps();
    if (typeof getSheetById !== "function" || typeof onUpdateSheetHealthPart !== "function") return;
    const sh = getSheetById(targetTok.sheetId);
    const curPart = sh?.health?.parts?.[effPart] || {};
    const curMax = Math.max(0, Math.round(Number(curPart.pvMax) || 0));
    if (curMax <= 0) return;
    const nextCur = Math.max(0, Math.round(Number(curPart.pvCur) || 0) - amt);
    onUpdateSheetHealthPart(targetTok.sheetId, effPart, nextCur, curMax, true);
    if (typeof refreshTokenBodyPopoverFromSheet === "function") {
      refreshTokenBodyPopoverFromSheet(targetTok.sheetId);
    }
  }

  function positionDefensePrompt(attackerTok, targetTok) {
    if (!defensePromptBar) return;
    const { getTokenScreenPos } = getDeps();
    if (typeof getTokenScreenPos !== "function") {
      defensePromptBar.style.left = `${window.innerWidth / 2}px`;
      defensePromptBar.style.top = `${window.innerHeight / 2 - 20}px`;
      return;
    }
    const sA = getTokenScreenPos(attackerTok);
    const sB = getTokenScreenPos(targetTok);
    if (!sA || !sB) {
      defensePromptBar.style.left = `${window.innerWidth / 2}px`;
      defensePromptBar.style.top = `${window.innerHeight / 2 - 20}px`;
      return;
    }
    const mx = Math.max(80, Math.min(window.innerWidth - 80, (sA.x + sB.x) / 2));
    const my = Math.max(60, Math.min(window.innerHeight - 60, (sA.y + sB.y) / 2 - 18));
    defensePromptBar.style.left = `${mx}px`;
    defensePromptBar.style.top = `${my}px`;
  }

  function showNextDefensePrompt() {
    if (!defenseModal) return;
    if (defenseQueue.length === 0) {
      defenseModal.hidden = true;
      if (defensePromptBar) defensePromptBar.hidden = true;
      activeDefenseCtx = null;
      return;
    }
    const deps = getDeps();
    const { getActiveMap, getSheetById, getSheetStatsById, getNpcBars, isTokenFlanked } = deps;
    const ctxDef = defenseQueue.shift();
    activeDefenseCtx = ctxDef;
    const { attackerTok, targetTok, rollDef, acTotal, targetPart = "body", isCrit = false } = ctxDef;
    const partLabel = BODY_PART_LABELS[targetPart] || "Corpo";
    const flankInfo = isTokenFlanked(targetTok, getActiveMap());
    const isFlanked = Boolean(flankInfo.flanked);
    ctxDef.isFlanked = isFlanked;
    const atkSheet = attackerTok.sheetId && typeof getSheetById === "function" ? getSheetById(attackerTok.sheetId) : null;
    const atkStats = attackerTok.sheetId && typeof getSheetStatsById === "function" ? getSheetStatsById(attackerTok.sheetId) : null;
    const defSheet = targetTok.sheetId && typeof getSheetById === "function" ? getSheetById(targetTok.sheetId) : null;
    const defStats = targetTok.sheetId && typeof getSheetStatsById === "function" ? getSheetStatsById(targetTok.sheetId) : null;
    const baseDefDc = getActiveDefenseBaseDcCost("dodge", isFlanked, defSheet);

    const { estDb, estRd, estEq, critNote } = computeDefenseEstDbAndRdPure(rollDef, targetPart, isCrit, {
      atkSheet,
      atkStats,
      defSheet,
      defStats
    });

    const defBars = (targetTok.kind === "npc" || targetTok.kind === "prop") ? getNpcBars(targetTok) : null;
    const dcCur = targetTok.kind === "prop"
      ? 0
      : (defBars && defBars.dcMax > 0
        ? Math.max(0, defBars.dcCur)
        : (targetTok.dcCur !== undefined ? Math.max(0, Number(targetTok.dcCur) || 0) : (defStats ? Number(defStats.dcMax) || 1 : 1)));
    const hasDc = targetTok.kind === "prop" ? false : dcCur > 0;

    const flankTag = isFlanked ? " · FLANQUEADO (+1 DC)" : "";
    defenseTitleEl.textContent = (!rollDef?.isPushManeuver && !rollDef?.isGrappleAttempt)
      ? `Defesa · ${targetTok.name} [${partLabel}]${isCrit ? " 💥" : ""}${isFlanked ? " ⚔" : ""}`
      : `Defesa · ${targetTok.name}${isFlanked ? " ⚔" : ""}`;
    defenseSummaryEl.textContent = rollDef?.isGrappleAttempt
      ? `${attackerTok.name} tentou Agarrar — Acerto: ${acTotal} (sem dano · se acertar, Teste Resistido Desarmado + Força ± Tamanho)${flankTag}`
      : rollDef?.isPushManeuver
        ? `${attackerTok.name} tentou Empurrar — Acerto: ${acTotal} (sem dano · empurra pela diferença de Força, mín. 1m)${flankTag}`
        : `${attackerTok.name} usou ${rollDef?.title || "Acerto"} [${partLabel}] — Acerto: ${acTotal} · Dano Base ${estDb} − Redução de Dano ${estRd} = ${Math.max(0, estDb - estRd)}${critNote}${flankTag}`;
    if (defDbInput) defDbInput.value = String(estDb);
    if (defRdInput) defRdInput.value = String(estRd);
    if (defEqInput) defEqInput.value = String(estEq);
    if (defFormulaInput) defFormulaInput.value = "2d10";

    selectedDefAction = "dodge";
    if (defenseActionsGrid) {
      defenseActionsGrid.innerHTML = "";
      const buttons = [];
      for (const act of DEFENSIVE_ACTIONS) {
        if (act.key === "bare") continue;
        const b = document.createElement("button");
        b.type = "button";
        b.className = `defense-act-btn${act.key === selectedDefAction ? " is-active" : ""}`;
        b.textContent = act.label;
        b.title = act.note;
        b.addEventListener("click", () => {
          selectedDefAction = act.key;
          for (const x of buttons) x.el.classList.toggle("is-active", x.key === selectedDefAction);
          if (defenseActionNote) {
            const bNote = act.note || "";
            defenseActionNote.textContent = isFlanked
              ? `${bNote}${bNote ? " · " : ""}⚔ Flanqueado: Defesa Ativa consome +1 DC (${baseDefDc} DC no total).`
              : bNote;
          }
        });
        buttons.push({ key: act.key, el: b });
        defenseActionsGrid.appendChild(b);
      }
      const curDefAct = DEFENSIVE_ACTIONS.find((a) => a.key === selectedDefAction);
      if (defenseActionNote) {
        const baseNote = curDefAct ? curDefAct.note : "";
        defenseActionNote.textContent = isFlanked
          ? `${baseNote}${baseNote ? " · " : ""}⚔ Flanqueado: Defesa Ativa consome +1 DC (${baseDefDc} DC no total).`
          : baseNote;
      }
    }

    if (defenseBoostWrap) {
      const canBoost = hasDc && dcCur >= (baseDefDc + 1) && selectedDefAction !== "bare";
      defenseBoostWrap.hidden = !canBoost;
      if (defenseBoostCheck) defenseBoostCheck.checked = false;
      if (defenseBoostText && canBoost) defenseBoostText.textContent = `Gastar +1 DC para +1d10 na Defesa (DC: ${dcCur})`;
    }

    if (!hasDc) {
      if (defensePromptBar) defensePromptBar.hidden = true;
      defenseModal.hidden = true;
      acceptDirectHit(true);
      return;
    }

    defenseModal.hidden = true;
    if (defensePromptYesBtn) {
      defensePromptYesBtn.textContent = isFlanked ? "⚔ Defender? (+1 DC)" : "Defender?";
    }
    if (defensePromptBar) {
      positionDefensePrompt(attackerTok, targetTok);
      defensePromptBar.hidden = false;
    } else {
      defenseModal.hidden = false;
    }
  }

  function openDefenseQueue(attackerTok, targetList, rollDef, acTotal, targetPart = "body", isCrit = false) {
    if (!defenseModal || !Array.isArray(targetList) || targetList.length === 0) return;
    const effPart = BODY_PART_LABELS[targetPart] ? targetPart : (BODY_PART_LABELS[rollDef?.targetPart] ? rollDef.targetPart : "body");
    defenseQueue = targetList.map((t) => ({ attackerTok, targetTok: t, rollDef, acTotal, targetPart: effPart, isCrit: Boolean(isCrit) }));
    showNextDefensePrompt();
  }

  function acceptDirectHit(isBareDefense = false) {
    const deps = getDeps();
    const {
      releaseAllVfx,
      scheduleRender,
      getTokens,
      getNpcBars,
      isTokenVitalDown,
      saveTokenPatch,
      onCombatLog,
      triggerTokenShake,
      triggerTokenPopup,
      openGrappleContestModal,
      applyPushManeuverEffect,
      onDefenseStepDone
    } = deps;
    if (!activeDefenseCtx) {
      releaseAllVfx();
      scheduleRender();
      return;
    }
    const { attackerTok, targetTok, acTotal, rollDef, targetPart = "body" } = activeDefenseCtx;
    const partLabel = BODY_PART_LABELS[targetPart] || "Corpo";
    const isPush = Boolean(rollDef?.isPushManeuver);
    const isGrab = Boolean(rollDef?.isGrappleAttempt);
    const db = (isPush || isGrab) ? 0 : Math.max(0, Math.round(Number(defDbInput?.value) || 0));
    const rd = (isPush || isGrab) ? 0 : Math.max(0, Math.round(Number(defRdInput?.value) || 0));
    const dbAdj = (isPush || isGrab) ? 0 : Math.max(0, db - rd);
    if (defensePromptBar) defensePromptBar.hidden = true;
    defenseModal.hidden = true;
    activeDefenseCtx = null;
    releaseAllVfx();
    scheduleRender();

    const tokens = getTokens();
    const tokRef = tokens[targetTok.id];
    const patch = {};
    let died = false;
    if (dbAdj > 0 && tokRef) {
      if (!isPush && !isGrab) applySheetPartDamage(targetTok, targetPart, dbAdj);
      const bars = getNpcBars(tokRef);
      if (bars.pvMax > 0) {
        const nextPv = Math.max(0, bars.pvCur - dbAdj);
        const nextBars = { ...(tokRef.bars || {}), pvCur: nextPv, pvMax: bars.pvMax };
        tokRef.bars = nextBars;
        patch.bars = nextBars;
        if ((tokRef.sheetId && tokRef.kind !== "prop") ? isTokenVitalDown(tokRef) : (nextPv <= 0)) {
          died = true;
          const curSt = Array.isArray(tokRef.statuses) ? [...tokRef.statuses] : [];
          if (!curSt.includes("down")) {
            curSt.push("down");
            tokRef.statuses = curSt;
            patch.statuses = curSt;
          }
        }
      } else if (tokRef.sheetId && tokRef.kind !== "prop" && isTokenVitalDown(tokRef)) {
        died = true;
        const curSt = Array.isArray(tokRef.statuses) ? [...tokRef.statuses] : [];
        if (!curSt.includes("down")) {
          curSt.push("down");
          tokRef.statuses = curSt;
          patch.statuses = curSt;
        }
      }
    }
    if (Object.keys(patch).length > 0) saveTokenPatch(targetTok.id, patch);

    if (typeof onCombatLog === "function") {
      if (isGrab) {
        onCombatLog(`🤼 ${attackerTok.name} acertou Agarrar em ${targetTok.name} — iniciando Teste Resistido!`);
      } else if (isPush) {
        onCombatLog(`💨 ${attackerTok.name} acertou Empurrar em ${targetTok.name} (sem dano)!`);
      } else {
        const reasonTag = isBareDefense ? "Defesa Nua · 0 DC" : "sem defesa";
        onCombatLog(`${targetTok.name} [${reasonTag} · ${partLabel}] · Acerto ${acTotal} · Dano Base ${db} − Redução de Dano ${rd} = Dano Efetivo ${dbAdj} PV${died ? " · CAÍDO (X)" : ""}`);
      }
    }

    releaseAllVfx();
    scheduleRender();
    window.setTimeout(() => {
      if (isGrab) {
        openGrappleContestModal(attackerTok, targetTok, "initiate");
      } else if (isPush) {
        applyPushManeuverEffect(attackerTok, targetTok);
      } else if (dbAdj > 0) {
        triggerTokenShake([targetTok.id], died ? 650 : 480);
        triggerTokenPopup(targetTok.id, died ? `-${dbAdj} PV · CAÍDO` : `-${dbAdj} PV`, died ? "#ff5252" : "#ff8585", died ? 3600 : 3000);
      }
      if (defenseQueue.length > 0) {
        window.setTimeout(() => showNextDefensePrompt(), 900);
      } else if (typeof onDefenseStepDone === "function") {
        onDefenseStepDone({
          attackerTok,
          targetTok,
          died,
          hitLanded: true,
          stoppedByBar: false,
          hadDamageOrActive: dbAdj > 0 || !isBareDefense
        });
      }
    }, 260);
  }

  if (defensePromptYesBtn) {
    defensePromptYesBtn.addEventListener("click", () => {
      if (defensePromptBar) defensePromptBar.hidden = true;
      if (activeDefenseCtx) defenseModal.hidden = false;
    });
  }
  if (defensePromptNoBtn) {
    defensePromptNoBtn.addEventListener("click", () => acceptDirectHit());
  }
  if (defenseSkipBtn) {
    defenseSkipBtn.addEventListener("click", () => acceptDirectHit());
  }

  if (defenseRollBtn) {
    defenseRollBtn.addEventListener("click", () => {
      if (!activeDefenseCtx) return;
      const deps = getDeps();
      const {
        getTokens,
        getSheetById,
        rollExpr,
        onCombatLog,
        onExecuteTokenRoll,
        getNpcBars,
        isTokenVitalDown,
        getEffectiveDc,
        saveTokenPatch,
        releaseAllVfx,
        scheduleRender,
        triggerTokenShake,
        triggerTokenPopup,
        triggerTokenDodge,
        openGrappleContestModal,
        applyPushManeuverEffect,
        onDefenseStepDone
      } = deps;
      const { attackerTok, targetTok, acTotal, rollDef, targetPart = "body", isFlanked = false, isCrit = false } = activeDefenseCtx;
      const partLabel = BODY_PART_LABELS[targetPart] || "Corpo";
      const actDef = DEFENSIVE_ACTIONS.find((a) => a.key === selectedDefAction) || DEFENSIVE_ACTIONS[0];
      const baseDefDc = getActiveDefenseBaseDcCost(actDef.key, isFlanked);
      const isPush = Boolean(rollDef?.isPushManeuver);
      const isGrab = Boolean(rollDef?.isGrappleAttempt);
      const baseFormula = String(defFormulaInput?.value || "1d10").trim() || "1d10";
      const boostDc = Boolean(defenseBoostWrap && !defenseBoostWrap.hidden && defenseBoostCheck?.checked);
      const tokens = getTokens();
      const defTokLive = tokens[targetTok.id];
      const defGrabberTok = (defTokLive?.grapple?.role === "defender" && defTokLive.grapple.partnerId)
        ? tokens[defTokLive.grapple.partnerId]
        : null;
      const grappleDefPen = defGrabberTok
        ? Math.max(0, getGrappleStatsPure(defGrabberTok.sheetId && typeof getSheetById === "function" ? getSheetById(defGrabberTok.sheetId) : null).forVal)
        : 0;
      const pen = (actDef.pen || 0) - grappleDefPen;
      const exprWithBoost = boostDc ? `${baseFormula}+1d10` : baseFormula;
      const exprFinal = pen !== 0 ? `${exprWithBoost}${pen}` : exprWithBoost;
      const db = (isPush || isGrab) ? 0 : Math.max(0, Math.round(Number(defDbInput?.value) || 0));
      const rd = (isPush || isGrab) ? 0 : Math.max(0, Math.round(Number(defRdInput?.value) || 0));
      const eq = Math.max(0, Math.round(Number(defEqInput?.value) || 0));

      defenseModal.hidden = true;
      activeDefenseCtx = null;

      const finishDefense = (dfTotal) => {
        const dmg = calcCombatDamage({ ac: acTotal, df: dfTotal, db, rd });
        const success = dmg.ms <= 0;
        const defWordMap = {
          dodge: "DESVIOU!",
          block: "BLOQUEOU!",
          parry: "APAROU!",
          bar: "BARROU!",
          defend: "DEFENDEU!",
          bare: "EVITOU!"
        };
        const extras = [];
        if (isCrit) extras.push("💥 CRÍTICO (Base ×1.5)");
        if (isFlanked && actDef.key !== "bare") extras.push("Flanqueado: +1 DC");
        if (actDef.key === "dodge" && success) extras.push("Recua 1m");
        if (actDef.key === "parry" && success) extras.push("Contra-ataque livre (1 PA)");
        if (actDef.key === "block") {
          const blkLoss = calcBlockDcLoss(db, eq);
          if (blkLoss > 0) extras.push(`Quebra de Equilíbrio: -${blkLoss} DC`);
        }

        window.setTimeout(() => {
          const liveToks = getTokens();
          const tokRef = liveToks[targetTok.id];
          const patch = {};
          let died = false;
          if (dmg.de > 0 && tokRef) {
            if (!isPush && !isGrab) applySheetPartDamage(targetTok, targetPart, dmg.de);
            const bars = getNpcBars(tokRef);
            if (bars.pvMax > 0) {
              const nextPv = Math.max(0, bars.pvCur - dmg.de);
              const nextBars = { ...(tokRef.bars || {}), pvCur: nextPv, pvMax: bars.pvMax };
              tokRef.bars = nextBars;
              patch.bars = nextBars;
              if ((tokRef.sheetId && tokRef.kind !== "prop") ? isTokenVitalDown(tokRef) : (nextPv <= 0)) {
                died = true;
                const curSt = Array.isArray(tokRef.statuses) ? [...tokRef.statuses] : [];
                if (!curSt.includes("down")) {
                  curSt.push("down");
                  tokRef.statuses = curSt;
                  patch.statuses = curSt;
                }
              }
            } else if (tokRef.sheetId && tokRef.kind !== "prop" && isTokenVitalDown(tokRef)) {
              died = true;
              const curSt = Array.isArray(tokRef.statuses) ? [...tokRef.statuses] : [];
              if (!curSt.includes("down")) {
                curSt.push("down");
                tokRef.statuses = curSt;
                patch.statuses = curSt;
              }
            }
          }
          if (died) extras.push("CAÍDO (X)");
          if (tokRef && tokRef.kind === "npc") {
            const dbars = getNpcBars(tokRef);
            if (dbars.dcMax > 0) {
              let dcLoss = actDef.key === "bare" ? 0 : baseDefDc;
              if (boostDc) dcLoss += 1;
              if (actDef.key === "block") dcLoss += calcBlockDcLoss(db, eq);
              if (dcLoss > 0) {
                const nextDc = Math.max(0, dbars.dcCur - dcLoss);
                const baseBars = patch.bars || tokRef.bars || {};
                const nextBars = { ...baseBars, dcCur: nextDc, dcMax: dbars.dcMax };
                tokRef.bars = nextBars;
                patch.bars = nextBars;
                triggerTokenPopup(targetTok.id, isFlanked ? `-${dcLoss} DC (Flanqueado)` : `-${dcLoss} DC`, "#e6b94c", 1600);
              }
            }
          } else if (tokRef && tokRef.kind === "player" && actDef.key !== "bare") {
            const pdc = getEffectiveDc(tokRef);
            if (pdc.dcMax > 0) {
              let dcLoss = baseDefDc + (boostDc ? 1 : 0);
              if (actDef.key === "block") dcLoss += calcBlockDcLoss(db, eq);
              const nextDc = Math.max(0, pdc.dcCur - dcLoss);
              tokRef.dcCur = nextDc;
              patch.dcCur = nextDc;
              triggerTokenPopup(targetTok.id, isFlanked ? `-${dcLoss} DC (Flanqueado)` : `-${dcLoss} DC`, "#e6b94c", 1600);
            }
          }
          if (Object.keys(patch).length > 0) saveTokenPatch(targetTok.id, patch);

          const verdict = success ? `SUCESSO! (${defWordMap[actDef.key] || "DEFENDEU!"})` : `FALHOU! (Dano Efetivo ${dmg.de} PV)`;
          const summary = `${targetTok.name} [${actDef.label} · ${partLabel}] · Defesa ${dfTotal} vs Acerto ${acTotal} · Margem de Sucesso ${dmg.ms >= 0 ? `+${dmg.ms}` : dmg.ms} · Dano Base ${db} − Redução de Dano ${rd} = ${dmg.dbAdj} → ${verdict}${extras.length ? ` · ${extras.join(" · ")}` : ""}`;
          if (typeof onCombatLog === "function") onCombatLog(summary);

          releaseAllVfx();
          scheduleRender();

          window.setTimeout(() => {
            if (isGrab && !success) {
              openGrappleContestModal(attackerTok, targetTok, "initiate");
            } else if (isPush && !success) {
              applyPushManeuverEffect(attackerTok, targetTok);
            } else if (dmg.de > 0) {
              triggerTokenShake([targetTok.id], died ? 650 : 480);
              triggerTokenPopup(targetTok.id, died ? `-${dmg.de} PV · CAÍDO` : `-${dmg.de} PV`, died ? "#ff5252" : "#ff8585", died ? 3600 : 3000);
            } else {
              if (actDef.key === "dodge" && success) {
                triggerTokenDodge(targetTok.id, attackerTok, targetTok, 520);
              }
              triggerTokenPopup(targetTok.id, defWordMap[actDef.key] || "DEFENDEU!", "#7ce89d", 3000);
            }
            if (defenseQueue.length > 0) {
              window.setTimeout(() => showNextDefensePrompt(), 900);
            } else if (typeof onDefenseStepDone === "function") {
              onDefenseStepDone({
                attackerTok,
                targetTok,
                died,
                hitLanded: !success,
                stoppedByBar: success && actDef.key === "bar",
                hadDamageOrActive: dmg.de > 0
              });
            }
          }, 260);
        }, 1100);
      };

      if (typeof onExecuteTokenRoll === "function") {
        const defPromise = onExecuteTokenRoll({
          tokenName: targetTok.name,
          title: `Defesa (${actDef.label})${isFlanked ? " [Flanqueado +1 DC]" : ""}${boostDc ? " [+1d10 DC]" : ""}`,
          formula: exprFinal,
          costPm: 0,
          costPe: 0,
          costDc: (targetTok.kind === "player" && actDef.key !== "bare") ? (baseDefDc + (boostDc ? 1 : 0)) : 0,
          costPa: 0
        });
        if (defPromise && typeof defPromise.then === "function") {
          defPromise.then((res) => {
            if (res && Number.isFinite(Number(res.total))) finishDefense(Math.round(Number(res.total)));
            else finishDefense(0);
          }).catch(() => finishDefense(0));
        } else {
          finishDefense(0);
        }
      } else {
        const res = typeof rollExpr === "function" ? rollExpr(exprFinal) : { total: Math.floor(Math.random() * 10) + 1 };
        finishDefense(Math.round(Number(res?.total) || 0));
      }
    });
  }

  return {
    openDefenseQueue,
    showNextDefensePrompt,
    acceptDirectHit,
    applySheetPartDamage,
    repositionPrompt: () => {
      if (defensePromptBar && !defensePromptBar.hidden && activeDefenseCtx) {
        positionDefensePrompt(activeDefenseCtx.attackerTok, activeDefenseCtx.targetTok);
      }
    }
  };
}
