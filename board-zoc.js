// board-zoc.js — Zona de Controle, Flanqueamento, Parar Movimento e Ataque de Oportunidade (MesaRPG)
import { getZocReachForSize, isRollCriticalPure } from "./talent-hooks.js?v=20261234e";

export function isTokenEnemyOfPure(tokA, tokB, activeMapId) {
  if (!tokA || !tokB || tokA === tokB) return false;
  if (tokA.id && tokB.id && String(tokA.id) === String(tokB.id)) return false;
  if (Array.isArray(tokB.statuses) && tokB.statuses.includes("down")) return false;
  const mA = tokA.mapId || activeMapId;
  const mB = tokB.mapId || activeMapId;
  if (mA && mB && mA !== mB) return false;
  if (tokA.kind === "player") return tokB.kind === "npc";
  if (tokB.kind === "player") return true;
  return tokA.kind === "npc" && tokB.kind === "npc";
}

export function getTokenEffectiveDcPure(tok, { isVitalDown, getNpcBars, getSheetStatsById }) {
  if (!tok || tok.kind === "info" || tok.kind === "prop") return { dcCur: 0, dcMax: 0, hasZoc: false };
  if ((Array.isArray(tok.statuses) && tok.statuses.includes("down")) || isVitalDown(tok)) {
    return { dcCur: 0, dcMax: 0, hasZoc: false };
  }
  const st = tok.sheetId && typeof getSheetStatsById === "function" ? getSheetStatsById(tok.sheetId) : null;
  if (tok.kind === "npc") {
    const b = getNpcBars(tok);
    const max = b.dcMax > 0 ? b.dcMax : Math.max(0, Math.round(Number(st?.dcMax) || 0));
    const cur = b.dcMax > 0 ? Math.max(0, b.dcCur) : max;
    if (max > 0 && cur <= 0) return { dcCur: 0, dcMax: max, hasZoc: false };
    return { dcCur: cur, dcMax: max, hasZoc: true };
  }
  const max = Math.max(0, Math.round(Number(st?.dcMax) || 0));
  const cur = tok.dcCur !== undefined ? Math.max(0, Math.round(Number(tok.dcCur) || 0)) : max;
  if (max > 0 && cur <= 0) return { dcCur: 0, dcMax: max, hasZoc: false };
  return { dcCur: cur, dcMax: max, hasZoc: true };
}

export function computeEnemyZocInfoPure(moverTok, map, deps) {
  const zocCells = new Set();
  const adjacentEnemies = [];
  if (!moverTok || !map) return { cells: zocCells, adjacentEnemies };
  const { mapCells, allTokens, isEnemyOf, getEffectiveDc, getSizeTiles, tokenToTokenDistance, tokenToCellDistance } = deps;
  for (const t of allTokens) {
    if (!isEnemyOf(moverTok, t)) continue;
    if (!getEffectiveDc(t).hasZoc) continue;
    const zReach = getZocReachForSize(getSizeTiles(t));
    if (tokenToTokenDistance(moverTok, t, map) <= zReach) {
      adjacentEnemies.push(t);
    }
    for (const c of mapCells) {
      if (tokenToCellDistance(t, c, map) <= zReach) {
        zocCells.add(`${c.q},${c.r}`);
      }
    }
  }
  return { cells: zocCells, adjacentEnemies };
}

export function isTokenFlankedPure(targetTok, map, deps) {
  if (!targetTok || !map || targetTok.kind === "info" || targetTok.kind === "prop") {
    return { flanked: false, flankers: [] };
  }
  const { isVitalDown, allTokens, isEnemyOf, getEffectiveDc, getSizeTiles, tokenToTokenDistance } = deps;
  if ((Array.isArray(targetTok.statuses) && targetTok.statuses.includes("down")) || isVitalDown(targetTok)) {
    return { flanked: false, flankers: [] };
  }
  const adjEnemies = allTokens.filter((e) => {
    if (!e || String(e.id) === String(targetTok.id)) return false;
    if (!isEnemyOf(targetTok, e)) return false;
    if (!getEffectiveDc(e).hasZoc) return false;
    return tokenToTokenDistance(targetTok, e, map) <= getZocReachForSize(getSizeTiles(e));
  });
  if (adjEnemies.length < 2) return { flanked: false, flankers: [] };
  for (let i = 0; i < adjEnemies.length; i++) {
    for (let j = i + 1; j < adjEnemies.length; j++) {
      const a = adjEnemies[i];
      const b = adjEnemies[j];
      if (tokenToTokenDistance(a, b, map) > 1) {
        return { flanked: true, flankers: [a, b] };
      }
    }
  }
  return { flanked: false, flankers: [] };
}

export function findFirstZocPassThroughPure(walkPath, moverTok, map, excludeEnemyIds, deps) {
  if (!Array.isArray(walkPath) || walkPath.length < 3 || !moverTok || !map) return null;
  const { allTokens, isEnemyOf, getEffectiveDc, getSizeTiles, tokenToCellDistance } = deps;
  const excl = new Set((excludeEnemyIds || []).map(String));
  const finalCell = walkPath[walkPath.length - 1];
  const startCell = walkPath[0];
  const eligibleEnemies = allTokens.filter((t) => {
    if (!isEnemyOf(moverTok, t)) return false;
    if (String(t.id) === String(moverTok.id) || excl.has(String(t.id))) return false;
    if (!getEffectiveDc(t).hasZoc) return false;
    const zReach = getZocReachForSize(getSizeTiles(t));
    if (tokenToCellDistance(t, startCell, map) <= zReach) return false;
    if (tokenToCellDistance(t, finalCell, map) <= zReach) return false;
    return true;
  });
  if (eligibleEnemies.length === 0) return null;
  for (let i = 1; i < walkPath.length - 1; i++) {
    const pt = walkPath[i];
    const hitting = eligibleEnemies.filter((e) => tokenToCellDistance(e, pt, map) <= getZocReachForSize(getSizeTiles(e)));
    if (hitting.length > 0) {
      return { index: i, entryCell: pt, enemies: hitting };
    }
  }
  return null;
}

export function createZocUiController(getDeps) {
  let zocStopQueue = [];
  let zocStopBarEl = null;
  let pendingZocStopMove = null;

  let oppQueue = [];
  let oppBarEl = null;
  let pendingOppMove = null;

  function ensureBar(id, zIndex, minW, bg) {
    const { getCanvasParent } = getDeps();
    const host = (typeof getCanvasParent === "function" ? getCanvasParent() : null) || document.body;
    const el = document.createElement("div");
    el.id = id;
    el.hidden = true;
    el.style.cssText = [
      "position:absolute",
      "bottom:18px",
      "left:50%",
      "transform:translateX(-50%)",
      `z-index:${zIndex}`,
      "display:flex",
      "flex-direction:column",
      "gap:6px",
      `min-width:${minW}px`,
      "max-width:92%",
      "padding:10px 14px",
      `background:${bg}`,
      "border:1px solid #e6a944",
      "border-radius:8px",
      "box-shadow:0 8px 28px rgba(0,0,0,0.7)",
      "color:#f7ece0",
      "font-size:12px"
    ].join(";");
    host.appendChild(el);
    return el;
  }

  function closeZocStopBar() {
    if (zocStopBarEl) zocStopBarEl.hidden = true;
  }

  function resumePendingZocStopMove() {
    if (!pendingZocStopMove || zocStopQueue.length > 0) return;
    const mv = pendingZocStopMove;
    pendingZocStopMove = null;
    const { getTokens, startTokenWalk, applyTokenMoveWithLayer, scheduleRender } = getDeps();
    const tok = getTokens()[mv.tokenId];
    if (!tok || (Array.isArray(tok.statuses) && tok.statuses.includes("down"))) return;
    if (Array.isArray(mv.remainingPath) && mv.remainingPath.length >= 2) {
      startTokenWalk(mv.tokenId, mv.remainingPath);
    } else {
      startTokenWalk(mv.tokenId, [{ q: Number(tok.q) || 0, r: Number(tok.r) || 0 }, { q: mv.finalQ, r: mv.finalR }]);
    }
    applyTokenMoveWithLayer(mv.tokenId, tok, mv.map, mv.finalQ, mv.finalR, mv.paAfterMove);
    scheduleRender();
  }

  function showNextZocStop() {
    if (zocStopQueue.length === 0) {
      closeZocStopBar();
      resumePendingZocStopMove();
      return;
    }
    const {
      getTokens,
      getEffectiveDc,
      getSheetById,
      onExecuteTokenRoll,
      onCombatLog,
      rollExpr,
      saveTokenPatch,
      triggerTokenPopup,
      triggerTokenShake,
      scheduleRender
    } = getDeps();
    const tokens = getTokens();
    const { enemyTok, moverTok } = zocStopQueue.shift();
    const liveEnemy = tokens[enemyTok.id] ? { id: enemyTok.id, ...tokens[enemyTok.id] } : enemyTok;
    const liveMover = tokens[moverTok.id] ? { id: moverTok.id, ...tokens[moverTok.id] } : moverTok;
    if (!liveEnemy || !liveMover || !getEffectiveDc(liveEnemy).hasZoc) {
      showNextZocStop();
      return;
    }

    const readSkill = (sh, k) => {
      const s = sh?.skills?.[k];
      return s ? (Number(s.base) || 0) + (Number(s.mod) || 0) : 0;
    };
    const readAttr = (sh, k) => {
      const a = sh?.attrs?.[k];
      return a ? (Number(a.base) || 0) + (Number(a.mod) || 0) : 0;
    };
    const enemySh = liveEnemy.sheetId && typeof getSheetById === "function" ? getSheetById(liveEnemy.sheetId) : null;
    const moverSh = liveMover.sheetId && typeof getSheetById === "function" ? getSheetById(liveMover.sheetId) : null;
    const desBonus = readSkill(enemySh, "desarmado");
    const enemyAtlAgi = readSkill(enemySh, "atletismo") + readAttr(enemySh, "agi");
    const moverAtlAgi = readSkill(moverSh, "atletismo") + readAttr(moverSh, "agi");
    const fmtBonus = (n) => (n >= 0 ? `+${n}` : String(n));

    if (!zocStopBarEl) zocStopBarEl = ensureBar("zoc-stop-bar", 2610, 290, "linear-gradient(180deg,#2d1f18 0%,#19120e 100%)");
    zocStopBarEl.textContent = "";

    const head = document.createElement("div");
    head.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;";
    const title = document.createElement("strong");
    title.style.cssText = "color:#f7be45;font-size:13px;letter-spacing:0.03em;";
    title.textContent = "🛑 PARAR MOVIMENTO (1 DC)";
    const skipBtn = document.createElement("button");
    skipBtn.type = "button";
    skipBtn.className = "btn btn-ghost sheets-mini-btn";
    skipBtn.textContent = "× Deixar passar";
    skipBtn.addEventListener("click", () => {
      closeZocStopBar();
      if (zocStopQueue.length > 0) window.setTimeout(() => showNextZocStop(), 120);
      else resumePendingZocStopMove();
    });
    head.append(title, skipBtn);

    const sub = document.createElement("div");
    sub.style.cssText = "color:#d9cbbd;font-size:11px;";
    sub.textContent = `${liveEnemy.name || "Inimigo"} pode gastar 1 DC para tentar interromper ${liveMover.name || "alvo"} na entrada da Zona de Controle (vs Atletismo+Agi ${fmtBonus(moverAtlAgi)}).`;

    const actions = document.createElement("div");
    actions.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-top:2px;";

    const runContest = async (mode) => {
      closeZocStopBar();
      const dcInfo = getEffectiveDc(liveEnemy);
      if (dcInfo.dcMax > 0) {
        const nextDc = Math.max(0, dcInfo.dcCur - 1);
        const liveMapToks = getTokens();
        if (liveEnemy.kind === "npc") {
          const nextBars = { ...(liveEnemy.bars || {}), dcCur: nextDc, dcMax: dcInfo.dcMax };
          if (liveMapToks[liveEnemy.id]) liveMapToks[liveEnemy.id].bars = nextBars;
          saveTokenPatch(liveEnemy.id, { bars: nextBars });
        } else if (liveMapToks[liveEnemy.id]) {
          liveMapToks[liveEnemy.id].dcCur = nextDc;
          saveTokenPatch(liveEnemy.id, { dcCur: nextDc });
        }
        triggerTokenPopup(liveEnemy.id, "-1 DC", "#e6b94c", 1400);
      }

      const bBonus = mode === "desarmado" ? desBonus : enemyAtlAgi;
      const bLabel = mode === "desarmado" ? "Acerto Desarmado" : "Atletismo + Agi";
      const bExpr = bBonus !== 0 ? `2d10${fmtBonus(bBonus)}` : "2d10";
      const mExpr = moverAtlAgi !== 0 ? `2d10${fmtBonus(moverAtlAgi)}` : "2d10";

      let bTotal = null;
      let mTotal = null;
      if (typeof onExecuteTokenRoll === "function") {
        const pB = onExecuteTokenRoll({
          tokenName: liveEnemy.name,
          title: `Parar Movimento (${bLabel}) → ${liveMover.name}`,
          formula: bExpr,
          costPm: 0,
          costPe: 0,
          costDc: liveEnemy.kind === "player" ? 1 : 0,
          costPa: 0
        });
        const pM = onExecuteTokenRoll({
          tokenName: liveMover.name,
          title: `Resistir Parada (Atletismo + Agi) vs ${liveEnemy.name}`,
          formula: mExpr,
          costPm: 0,
          costPe: 0,
          costDc: 0,
          costPa: 0
        });
        const [resB, resM] = await Promise.all([
          pB && typeof pB.then === "function" ? pB.catch(() => null) : null,
          pM && typeof pM.then === "function" ? pM.catch(() => null) : null
        ]);
        if (resB && Number.isFinite(Number(resB.total))) bTotal = Number(resB.total);
        if (resM && Number.isFinite(Number(resM.total))) mTotal = Number(resM.total);
      }
      if (bTotal === null && typeof rollExpr === "function") bTotal = Number(rollExpr(bExpr)?.total);
      if (mTotal === null && typeof rollExpr === "function") mTotal = Number(rollExpr(mExpr)?.total);
      if (!Number.isFinite(bTotal)) bTotal = 10 + bBonus;
      if (!Number.isFinite(mTotal)) mTotal = 10 + moverAtlAgi;

      window.setTimeout(() => {
        if (bTotal > mTotal) {
          zocStopQueue = [];
          pendingZocStopMove = null;
          triggerTokenShake([liveMover.id], 460);
          triggerTokenPopup(liveMover.id, "🛑 PARADO!", "#ff8a65", 2600);
          if (typeof onCombatLog === "function") {
            onCombatLog(`🛑 ${liveEnemy.name || "Inimigo"} [${bLabel}: ${bTotal}] superou ${liveMover.name || "alvo"} [Atletismo+Agi: ${mTotal}] e PAROU o movimento na Zona de Controle!`);
          }
        } else {
          triggerTokenPopup(liveMover.id, "💨 PASSOU!", "#7ce89d", 2000);
          if (typeof onCombatLog === "function") {
            onCombatLog(`💨 ${liveMover.name || "Alvo"} [Atletismo+Agi: ${mTotal}] superou ${liveEnemy.name || "inimigo"} [${bLabel}: ${bTotal}] e seguiu movimento!`);
          }
          if (zocStopQueue.length > 0) window.setTimeout(() => showNextZocStop(), 180);
          else resumePendingZocStopMove();
        }
        scheduleRender();
      }, 950);
    };

    const desBtn = document.createElement("button");
    desBtn.type = "button";
    desBtn.className = "btn btn-primary sheets-mini-btn";
    desBtn.style.cssText = "font-size:11px;padding:4px 9px;";
    desBtn.textContent = `👊 Desarmado (${fmtBonus(desBonus)}) · 1 DC`;
    desBtn.addEventListener("click", () => runContest("desarmado"));

    const atlBtn = document.createElement("button");
    atlBtn.type = "button";
    atlBtn.className = "btn btn-primary sheets-mini-btn";
    atlBtn.style.cssText = "font-size:11px;padding:4px 9px;background:#2f6c8a;border-color:#5bb5de;";
    atlBtn.textContent = `🏃 Atletismo+Agi (${fmtBonus(enemyAtlAgi)}) · 1 DC`;
    atlBtn.addEventListener("click", () => runContest("atletismo"));

    actions.append(desBtn, atlBtn);
    zocStopBarEl.append(head, sub, actions);
    zocStopBarEl.hidden = false;
  }

  function openZocStopQueue(enemies, moverTok, map) {
    if (!Array.isArray(enemies) || enemies.length === 0 || !moverTok) return;
    const { getEffectiveDc } = getDeps();
    const filtered = enemies.filter((e) => e && String(e.id) !== String(moverTok.id) && getEffectiveDc(e).hasZoc);
    if (filtered.length === 0) {
      resumePendingZocStopMove();
      return;
    }
    zocStopQueue = filtered.map((e) => ({ enemyTok: e, moverTok, map }));
    showNextZocStop();
  }

  function closeOppBar() {
    if (oppBarEl) oppBarEl.hidden = true;
  }

  function resumePendingOppMove(targetDied = false) {
    if (!pendingOppMove) return;
    if (oppQueue.length > 0 && !targetDied) return;
    const mv = pendingOppMove;
    pendingOppMove = null;
    if (targetDied) return;
    const { getTokens, startTokenWalk, applyTokenMoveWithLayer, scheduleRender } = getDeps();
    const tok = getTokens()[mv.tokenId];
    if (!tok || (Array.isArray(tok.statuses) && tok.statuses.includes("down"))) return;
    if (Array.isArray(mv.remainingPath) && mv.remainingPath.length >= 2) {
      startTokenWalk(mv.tokenId, mv.remainingPath);
    } else {
      startTokenWalk(mv.tokenId, [{ q: Number(tok.q) || 0, r: Number(tok.r) || 0 }, { q: mv.finalQ, r: mv.finalR }]);
    }
    applyTokenMoveWithLayer(mv.tokenId, tok, mv.map, mv.finalQ, mv.finalR, mv.paAfterMove);
    scheduleRender();
  }

  function showNextOpportunity() {
    if (oppQueue.length === 0) {
      closeOppBar();
      return;
    }
    const {
      getTokens,
      getRollsArray,
      onExecuteTokenRoll,
      getWorldPointForCell,
      spawnVfx,
      getNpcBars,
      saveTokenPatch,
      triggerTokenPopup,
      openDefenseQueue
    } = getDeps();
    const tokens = getTokens();
    const { enemyTok, moverTok, map } = oppQueue.shift();
    const liveEnemy = tokens[enemyTok.id] ? { id: enemyTok.id, ...tokens[enemyTok.id] } : enemyTok;
    const liveMover = tokens[moverTok.id] ? { id: moverTok.id, ...tokens[moverTok.id] } : moverTok;
    if (!liveEnemy || !liveMover) {
      showNextOpportunity();
      return;
    }

    if (!oppBarEl) oppBarEl = ensureBar("opp-prompt-bar", 2600, 260, "linear-gradient(180deg,#2a1f16 0%,#1a130e 100%)");
    oppBarEl.textContent = "";

    const head = document.createElement("div");
    head.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;";
    const title = document.createElement("strong");
    title.style.cssText = "color:#f7be45;font-size:13px;letter-spacing:0.03em;";
    title.textContent = "⚡ ATAQUE DE OPORTUNIDADE";
    const skipBtn = document.createElement("button");
    skipBtn.type = "button";
    skipBtn.className = "btn btn-ghost sheets-mini-btn";
    skipBtn.textContent = "× Pular";
    skipBtn.addEventListener("click", () => {
      closeOppBar();
      if (oppQueue.length > 0) window.setTimeout(() => showNextOpportunity(), 120);
      else resumePendingOppMove(false);
    });
    head.append(title, skipBtn);

    const sub = document.createElement("div");
    sub.style.cssText = "color:#d9cbbd;font-size:11px;";
    sub.textContent = `${liveEnemy.name || "Inimigo"} pode realizar um Acerto livre (0 PA) contra ${liveMover.name || "alvo"}.`;

    const actions = document.createElement("div");
    actions.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-top:2px;";

    const savedRolls = getRollsArray(liveEnemy);
    const oppRolls = savedRolls.length > 0
      ? savedRolls
      : [{ title: "Golpe Básico", formula: "2d10", useNaturalDmg: true, combatSkillKey: "desarmado", vfx: "slam", costDc: 1, costPa: 0 }];

    for (const r of oppRolls) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-primary sheets-mini-btn";
      btn.textContent = `${r.title} · ${r.formula}`;
      btn.addEventListener("click", () => {
        closeOppBar();
        const fq = liveEnemy.q; const fr = liveEnemy.r; const fe = liveEnemy.elevation;
        const tq = liveMover.q; const tr = liveMover.r; const te = liveMover.elevation;
        if (r.vfx && typeof spawnVfx === "function") {
          spawnVfx(r.vfx, getWorldPointForCell(fq, fr, fe, map), getWorldPointForCell(tq, tr, te, map), {
            freezeAt: 0.48,
            getFrom: () => getWorldPointForCell(fq, fr, fe, map),
            getTo: () => getWorldPointForCell(tq, tr, te, map)
          });
        }
        const eRef = getTokens()[liveEnemy.id];
        if (eRef && eRef.kind === "npc") {
          const nb = getNpcBars(eRef);
          if (nb.dcMax > 0 && nb.dcCur > 0) {
            const nextBars = { ...(eRef.bars || {}), dcCur: Math.max(0, nb.dcCur - 1), dcMax: nb.dcMax };
            eRef.bars = nextBars;
            saveTokenPatch(liveEnemy.id, { bars: nextBars });
            triggerTokenPopup(liveEnemy.id, "-1 DC", "#e6b94c", 1400);
          }
        }
        if (typeof onExecuteTokenRoll === "function") {
          const rollPromise = onExecuteTokenRoll({
            tokenName: liveEnemy.name,
            title: `[Oportunidade] ${r.title} → ${liveMover.name}`,
            formula: r.formula
          });
          if (rollPromise && typeof rollPromise.then === "function") {
            rollPromise.then((res) => {
              const acVal = typeof res === "number" ? res : Number(res?.total);
              if (Number.isFinite(acVal)) {
                const critHit = isRollCriticalPure(res);
                window.setTimeout(() => {
                  openDefenseQueue(liveEnemy, [liveMover], r, acVal, "body", critHit);
                }, 550);
              }
            }).catch(() => {});
          }
        }
      });
      actions.appendChild(btn);
    }

    oppBarEl.append(head, sub, actions);
    oppBarEl.hidden = false;
  }

  function openOpportunityQueue(enemies, moverTok, map) {
    if (!Array.isArray(enemies) || enemies.length === 0 || !moverTok) return;
    const filtered = enemies.filter((e) => e && String(e.id) !== String(moverTok.id));
    if (filtered.length === 0) return;
    oppQueue = filtered.map((e) => ({ enemyTok: e, moverTok, map }));
    showNextOpportunity();
  }

  return {
    openZocStopQueue,
    closeZocStopBar,
    setPendingZocStopMove: (mv) => { pendingZocStopMove = mv; },
    resumePendingZocStopMove,
    openOpportunityQueue,
    showNextOpportunity,
    closeOppBar,
    hasOppQueue: () => oppQueue.length > 0,
    setPendingOppMove: (mv) => { pendingOppMove = mv; },
    getPendingOppMove: () => pendingOppMove,
    resumePendingOppMove
  };
}
