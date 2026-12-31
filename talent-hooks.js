// talent-hooks.js — Porta única e pura para Talentos, Falhas e Regras de Combate/Movimento (MesaRPG)
// Sem DOM e sem Firebase: todas as decisões que podem ser modificadas por talentos passam por aqui.

export function hasSheetTalentPure(sheet, talentId) {
  if (!sheet || !talentId) return false;
  const list = sheet.talents;
  if (!list) return false;
  if (Array.isArray(list)) {
    return list.some((t) => t && (t.id === talentId || t === talentId));
  }
  if (typeof list === "object") {
    return Object.values(list).some((t) => t && (t.id === talentId || t === talentId));
  }
  return false;
}

// Assalto Móvel (hab_assalto_m_vel): permite atravessar o alvo e continuar o movimento após o Ataque em Movimento
export function canPassThroughMovingAttack(sheet) {
  return hasSheetTalentPure(sheet, "hab_assalto_m_vel");
}

// Bônus físico / penalidade de acerto no Ataque em Movimento (padrão: metade da distância em linha reta)
export function getMovingAttackBonus(sheet, straightDistMeters, maxMovMeters = 0, useSuddenAccel = false) {
  const dist = useSuddenAccel && hasSheetTalentPure(sheet, "hab_acelera_o_s_bita")
    ? Math.max(0, Number(maxMovMeters) || 0)
    : Math.max(0, Number(straightDistMeters) || 0);
  return Math.floor(dist / 2);
}

// Alcance da Zona de Controle (padrão: 1m para <= 2x2; 2m para >= 3x3)
export function getZocReachForSize(sizeTiles, _sheet = null) {
  return Number(sizeTiles) >= 3 ? 2 : 1;
}

// Alcance efetivo de ataques/manobras escalonado pelo tamanho (>= 3x3 dobra o alcance)
export function getEffectiveRollRangeForSize(sizeTiles, baseRange, rangeType = "circle", _sheet = null) {
  const r = Math.max(0, Number(baseRange) || 0);
  if (rangeType === "self" || r <= 0) return 0;
  return Number(sizeTiles) >= 3 ? Math.min(40, r * 2) : r;
}

// Custo base de DC em Defesa Ativa (1 DC normal; +1 DC se Flanqueado; 0 em Defesa Nua)
export function getActiveDefenseBaseDcCost(actionKey, isFlanked = false, _sheet = null) {
  if (actionKey === "bare") return 0;
  return isFlanked ? 2 : 1;
}

// Multiplicador de Dano Base em acerto Crítico (padrão: 1.5x na base antes de somar bônus)
export function getCritDamageMultiplier(_sheet = null) {
  return 1.5;
}

// Verifica se todos os dados rolados tiraram valor máximo (Crítico)
export function isRollCriticalPure(rollRes) {
  const rolls = Array.isArray(rollRes?.rolls) ? rollRes.rolls : [];
  return rolls.length > 0 && rolls.every((d) => d && Number(d.sides) >= 2 && Number(d.value) === Number(d.sides));
}

// Verifica se um token está caído por vitalidade:
// Com ficha vinculada (exceto prop), só cai se Cabeça ou Corpo chegar a 0 PV.
export function isTokenVitalDownPure(tok, sheet, npcBars) {
  if (!tok) return false;
  if (tok.sheetId && tok.kind !== "prop") {
    const parts = sheet?.health?.parts;
    if (parts && typeof parts === "object") {
      const head = parts.head;
      const body = parts.body;
      const hasVitalMax = (Number(head?.pvMax) > 0) || (Number(body?.pvMax) > 0);
      if (hasVitalMax) {
        return (Number(head?.pvMax) > 0 && Number(head?.pvCur) <= 0) ||
               (Number(body?.pvMax) > 0 && Number(body?.pvCur) <= 0);
      }
    }
  }
  return Boolean(npcBars && npcBars.pvMax > 0 && npcBars.pvCur <= 0);
}

// Multiplicador de terreno difícil (gancho pronto para talentos de mobilidade / falhas)
export function getTerrainCostMultiplier(diffType, _sheet = null) {
  if (diffType === "water" || diffType === "snow") return 2;
  if (diffType === "cracked") return 1.5;
  return 1;
}
