// board-traps.js — Regras puras de Triggers/Traps de tile (enter, on_hit, skill_check, teleport, push, slide, lava, trapdoor).

export const TRAP_ICON_MAP = {
  heal: "💚 Cura",
  on_hit_fire: "🔥 Ao Atingir",
  arrow_trap: "🏹 Flecha",
  teleport: "🌀 Portal",
  trapdoor: "🕳 Alçapão",
  push: "💨 Vento",
  slide: "❄ Gelo",
  lava: "🌋 Lava",
  skill_check: "🔎 Teste",
  damage: "⚠ Dano"
};

export const TRAP_NO_DT_TYPES = new Set(["heal", "teleport", "push", "slide", "lava"]);

export function formatTrapListEntryPure(tr) {
  const ico = tr?.type === "skill_check"
    ? `🔎 ${tr.name || "Teste"}`
    : (TRAP_ICON_MAP[tr?.type] || "⚠ Dano");
  const valTxt = ["teleport", "push", "slide", "skill_check"].includes(tr?.type)
    ? (tr?.type === "push" ? ` · ${Number(tr?.dist) || 2}t` : "")
    : ` · ${tr?.type === "heal" ? "+" : "-"}${Number(tr?.value) || 0} PV`;
  const usesTxt = tr?.uses === "infinite" ? "∞" : `${Number(tr?.usesLeft) || 1}/${Number(tr?.uses) || 1}`;
  const visTxt = tr?.revealed ? "Visível" : "Oculto";
  const dtTxt = TRAP_NO_DT_TYPES.has(tr?.type) ? "Direto" : `DT ${Number(tr?.dt) || 15}`;
  const radTxt = tr?.type === "on_hit_fire" ? ` · R${Number(tr?.radius) || 2}` : "";
  return {
    title: `${ico}${valTxt}`,
    meta: `(${Number(tr?.cell?.q) || 0},${Number(tr?.cell?.r) || 0})${radTxt} · ${dtTxt} · ${usesTxt} · ${visTxt}`
  };
}

export function findTrapAtCellPure(map, q, r, triggerOn = "enter", tokenId = null) {
  if (!map || !map.triggers || typeof map.triggers !== "object") return null;
  for (const [trapId, tr] of Object.entries(map.triggers)) {
    if (!tr || !tr.cell) continue;
    if (triggerOn) {
      const trOn = tr.triggerOn || (tr.type === "on_hit_fire" ? "on_hit" : "enter");
      if (trOn !== triggerOn) continue;
    }
    if (tr.type === "skill_check" && tokenId && tr.testedBy && tr.testedBy[tokenId]) continue;
    const matchesCell = (Array.isArray(tr.cells) && tr.cells.length > 0)
      ? tr.cells.some((c) => Number(c.q) === Number(q) && Number(c.r) === Number(r))
      : (Number(tr.cell.q) === Number(q) && Number(tr.cell.r) === Number(r));
    if (matchesCell) {
      if (tr.uses === "infinite" || Number(tr.usesLeft) > 0) {
        return { trapId, trap: tr };
      }
    }
  }
  return null;
}

export function findAnyTrapAtCellPure(map, q, r) {
  return findTrapAtCellPure(map, q, r, null, null);
}

export function findFirstTrapOnPathPure(walkPath, map, tokenId = null) {
  if (!Array.isArray(walkPath) || walkPath.length < 2) return null;
  for (let i = 1; i < walkPath.length; i++) {
    const hit = findTrapAtCellPure(map, walkPath[i].q, walkPath[i].r, "enter", tokenId);
    if (hit) return { ...hit, index: i };
  }
  return null;
}

export function computePushDirectionPure(originCell, targetCell) {
  const rawDq = (Number(targetCell?.q) || 0) - (Number(originCell?.q) || 0);
  const rawDr = (Number(targetCell?.r) || 0) - (Number(originCell?.r) || 0);
  if (rawDq === 0 && rawDr === 0) return { dq: 1, dr: 0 };
  if (Math.abs(rawDq) === Math.abs(rawDr)) {
    return { dq: Math.sign(rawDq), dr: Math.sign(rawDr) };
  }
  if (Math.abs(rawDq) > Math.abs(rawDr)) {
    return { dq: Math.sign(rawDq), dr: 0 };
  }
  return { dq: 0, dr: Math.sign(rawDr) };
}

export function computeNextTrapStatePure(triggersObj, trapId, trap) {
  const next = { ...(triggersObj || {}) };
  if (!trapId || !trap) return next;
  if (trap.uses === "infinite") {
    next[trapId] = { ...trap, revealed: true };
  } else {
    const rem = Math.max(0, (Number(trap.usesLeft) || 1) - 1);
    if (rem <= 0) delete next[trapId];
    else next[trapId] = { ...trap, usesLeft: rem, revealed: true };
  }
  return next;
}

export function removeOnHitTrapsAtCellPure(triggersObj, q, r) {
  if (!triggersObj || typeof triggersObj !== "object") return { changed: false, next: triggersObj };
  let changed = false;
  const next = { ...triggersObj };
  for (const [tid, tr] of Object.entries(next)) {
    if (!tr || !tr.cell) continue;
    const trOn = tr.triggerOn || (tr.type === "on_hit_fire" ? "on_hit" : "enter");
    if (trOn === "on_hit" && Number(tr.cell.q) === Number(q) && Number(tr.cell.r) === Number(r)) {
      delete next[tid];
      changed = true;
    }
  }
  return { changed, next };
}
