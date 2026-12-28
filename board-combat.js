// board-combat.js — Helpers puros de Iniciativa, Turnos, PA e AoEs temporários de combate.

export function getActiveCombatPure(map) {
  if (!map || !map.combat || map.combat.active !== true) return null;
  const order = Array.isArray(map.combat.order) ? map.combat.order : [];
  const round = Math.max(1, Math.round(Number(map.combat.round) || 1));
  const turnIndex = order.length > 0
    ? Math.max(0, Math.min(order.length - 1, Math.round(Number(map.combat.turnIndex) || 0)))
    : 0;
  const skipped = map.combat.skipped && typeof map.combat.skipped === "object" ? map.combat.skipped : {};
  const pa = map.combat.pa !== undefined && Number.isFinite(Number(map.combat.pa)) ? Math.max(0, Math.round(Number(map.combat.pa))) : 3;
  return { active: true, round, turnIndex, order, skipped, pa };
}

export function isTokenUnavailableInCombatPure(tokenId, combat, map, tokens) {
  const t = tokens[tokenId];
  if (!t || !map || t.onMap === false || t.mapId !== map.id) return true;
  if (combat && combat.skipped && combat.skipped[tokenId]) return true;
  if (Array.isArray(t.statuses) && t.statuses.includes("down")) return true;
  return false;
}

export function getActiveCombatTokenIdPure(map, tokens) {
  const combat = getActiveCombatPure(map);
  if (!combat || combat.order.length === 0) return null;
  const id = combat.order[combat.turnIndex];
  return tokens[id] ? id : null;
}

export function decrementMapRollAoesPure(activeRollAoes) {
  if (!activeRollAoes || typeof activeRollAoes !== "object") {
    return { changed: false, next: null };
  }
  const next = {};
  let changed = false;
  for (const [id, entry] of Object.entries(activeRollAoes)) {
    if (!entry || !Array.isArray(entry.cells)) continue;
    const r = Math.round(Number(entry.rounds) || 0) - 1;
    changed = true;
    if (r > 0) {
      next[id] = { ...entry, rounds: r };
    }
  }
  return { changed, next: Object.keys(next).length ? next : null };
}
