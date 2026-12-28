// sheets-schema.js — Estruturas padrão e normalização de Fichas (zero DOM, zero Firebase).

import {
  BASE_ATTR_DEFS,
  ALL_DERIVED_KEYS,
  ALL_PSYCH_KEYS,
  ALL_SKILL_KEYS,
  STATUS_COND_DEFS
} from "./rules.js?v=20261228q";

export const DEFAULT_FOLDERS = [
  { id: "players", name: "Jogadores", parentId: "", order: 0 },
  { id: "npcs", name: "NPCs", parentId: "", order: 1 },
  { id: "enemies", name: "Inimigos", parentId: "", order: 2 }
];

export const DEFAULT_FOLDER_IDS = new Set(DEFAULT_FOLDERS.map((f) => f.id));

export const SHEET_TYPES = {
  player: { label: "PJ", name: "Jogador" },
  npc: { label: "NPC", name: "NPC" },
  enemy: { label: "INI", name: "Inimigo" }
};

export function defaultAttrs() {
  const out = {};
  for (const def of BASE_ATTR_DEFS) {
    out[def.key] = { base: 3, mod1: 0, mod2: 0 };
  }
  return out;
}

export function defaultDerivedMods() {
  const out = {};
  for (const key of ALL_DERIVED_KEYS) {
    out[key] = 0;
  }
  return out;
}

export function defaultPsychAttrs() {
  const out = {};
  for (const k of ALL_PSYCH_KEYS) out[k] = 0;
  return out;
}

export function defaultSkills() {
  const out = {};
  for (const k of ALL_SKILL_KEYS) out[k] = { base: 0, mod: 0 };
  return out;
}

export function defaultCustomSkills() {
  return [
    { name: "", base: 0, mod: 0 },
    { name: "", base: 0, mod: 0 }
  ];
}

export function defaultStatusConditions() {
  const out = {};
  for (const c of STATUS_COND_DEFS) out[c.key] = 0;
  return out;
}

export function defaultControl() {
  return {
    pcBase: 10,
    pcSize: 0,
    pcTalNat: 0,
    pcTalSob: 0,
    pcFalhas: 0,
    ppExtra: 0,
    ppHab: 0,
    ppHabSob: 0,
    ppTec: 0,
    limFalha: 0,
    imunPvBaixo: false
  };
}

export function defaultLevelRolls() {
  const out = {};
  for (let lv = 2; lv <= 12; lv++) {
    out[lv] = { pv: 0, pm: 0, pe: 0 };
  }
  return out;
}

export function defaultConditions() {
  return { pv: 4, pm: 4, pe: 4 };
}

export function normalizeSheetItem(id, raw) {
  if (!raw || typeof raw !== "object") return null;
  return { id, ...raw };
}
