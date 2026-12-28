// sheets.js — Banco de dados de Fichas (Jogadores, NPCs e Inimigos) com pastas e controle de visibilidade.

import {
  ref,
  onValue,
  set,
  update,
  remove
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { createEquipmentController, computeEquipmentSummary } from "./equipment.js?v=20261227bg";
import { createTalentsController } from "./talents.js?v=20261227bg";
import { computeTalentBonuses } from "./talents-data.js?v=20261227bg";
import { createSupernaturalController } from "./supernatural.js?v=20261228p";
import { computeSupernaturalTotals } from "./supernatural-data.js?v=20261228p";
import { exportSheetJson, exportFolderJson, parseImportJsonText } from "./sheet-io.js?v=20261228c";
import { createSheetGeneratorModal } from "./sheet-generator.js?v=20261228c";
import { createPixelIcon } from "./attr-icons.js?v=20261228k";
import { SKILLS_GUIDE } from "./skills-data.js?v=20261228l";
import { createSkillIllustrationSvg } from "./skill-svgs.js?v=20261228l";

const DEFAULT_FOLDERS = [
  { id: "players", name: "Jogadores", parentId: "", order: 0 },
  { id: "npcs", name: "NPCs", parentId: "", order: 1 },
  { id: "enemies", name: "Inimigos", parentId: "", order: 2 }
];
const DEFAULT_FOLDER_IDS = new Set(DEFAULT_FOLDERS.map((f) => f.id));

const SHEET_TYPES = {
  player: { label: "PJ", name: "Jogador" },
  npc: { label: "NPC", name: "NPC" },
  enemy: { label: "INI", name: "Inimigo" }
};

const BASE_ATTR_DEFS = [
  {
    key: "for",
    abbr: "FOR",
    name: "Força",
    desc: "Capacidade de gerar energia através dos músculos. Define quanto dano ataques corpo-a-corpo causam e auxilia tarefas físicas. Força 0 impede qualquer ação física."
  },
  {
    key: "agi",
    abbr: "AGI",
    name: "Agilidade",
    desc: "Controle sobre o próprio corpo, coordenação motora, destreza e velocidade de resposta. Usada em ataques para medir acerto e tarefas de precisão. Agilidade 0 impede ações que exijam controle muscular."
  },
  {
    key: "res",
    abbr: "RES",
    name: "Resistência",
    desc: "Resistência estrutural do corpo e capacidade de manter o organismo funcionando. Define PV e resistência a venenos/doenças. Resistência 0 significa morte."
  },
  {
    key: "int",
    abbr: "INT",
    name: "Inteligência",
    desc: "Faculdades cognitivas e lógicas, memória e velocidade de raciocínio. Int 0 não é sentiente; Int 1 ou menos não é sapiente."
  },
  {
    key: "car",
    abbr: "CAR",
    name: "Carisma",
    desc: "Estabilidade emocional, empatia e compreensão de sentimentos. Essencial em interações sociais/políticas. Carisma 0 impede compreender ou exibir emoções reais."
  },
  {
    key: "ess",
    abbr: "ESS",
    name: "Essência",
    desc: "Potencial mágico geral (espírito, alma ou poder místico inato). Essência 0 não é considerada uma entidade viva (é um objeto)."
  },
  {
    key: "sin",
    abbr: "SIN",
    name: "Sintonia",
    desc: "Ligação entre corpo, mente e Essência para manipular efeitos anômalos e magias. Sintonia 0 impede consumir PM e manifestar fenômenos anômalos."
  }
];

const VITAL_ATTR_DEFS = [
  {
    key: "pv",
    abbr: "PV",
    name: "Pontos de Vida",
    formulaLabel: "10+Res×3",
    desc: "Integridade física e capacidade de permanecer ativo apesar de ferimentos. Nível 1: 10 + (Resistência × 3).",
    calc: (t) => 10 + t.res * 3,
    stages: {
      4: { name: "Saudável", pen: 0 },
      3: { name: "Ferido", pen: -1 },
      2: { name: "Grave", pen: -2 },
      1: { name: "Crítico", pen: -4 },
      0: { name: "Inconsciente", pen: -4 }
    }
  },
  {
    key: "pm",
    abbr: "PM",
    name: "Pontos de Magia",
    formulaLabel: "10+Ess×3",
    desc: "Energia mística (qi, aura, mana) para gerar fenômenos sobrenaturais. Nível 1: 10 + (Essência × 3).",
    calc: (t) => 10 + t.ess * 3,
    stages: {
      4: { name: "Pleno", pen: 0 },
      3: { name: "Cansado", pen: -1 },
      2: { name: "Exausto", pen: -2 },
      1: { name: "Drenado", pen: -4 },
      0: { name: "Esgotado", pen: -4 }
    }
  },
  {
    key: "pe",
    abbr: "PE",
    name: "Pontos de Estabilidade",
    formulaLabel: "10+Car×3",
    desc: "Consistência mental e força de vontade. Nível 1: 10 + (Carisma × 3).",
    calc: (t) => 10 + t.car * 3,
    stages: {
      4: { name: "Estável", pen: 0 },
      3: { name: "Abalado", pen: -1 },
      2: { name: "Instável", pen: -2 },
      1: { name: "Perturbado", pen: -4 },
      0: { name: "Quebrado", pen: -4 }
    }
  }
];

const DC_ATTR_DEF = {
  key: "dc",
  abbr: "DC",
  name: "Dados de Combate",
  formulaLabel: "Per+Nv",
  desc: "Total da perícia de combate marcada (tique em Combate) + Nível do personagem.",
  calc: (_t, lvl) => lvl
};

const DERIVED_ATTR_DEFS = [
  {
    key: "rm",
    abbr: "RM",
    name: "Resistência Mental",
    formulaLabel: "(Int+Car)/2",
    desc: "Capacidade de ignorar ameaças à estabilidade mental e emocional. Fórmula: (Inteligência + Carisma) / 2.",
    calc: (t) => Math.floor((t.int + t.car) / 2)
  },
  {
    key: "gm",
    abbr: "GM",
    name: "Guarda Mágica",
    formulaLabel: "10+Nv+Ess",
    desc: "Resistência inata a efeitos sobrenaturais. Fórmula: 10 + Nível + Essência (objetos sem Essência: 10 + Nível).",
    calc: (t, lvl) => 10 + lvl + Math.max(0, t.ess)
  },
  {
    key: "re",
    abbr: "RE",
    name: "Reação",
    formulaLabel: "(Int+Agi)/2",
    desc: "Velocidade de reação física e cognitiva. Fórmula: (Inteligência + Agilidade) / 2.",
    calc: (t) => Math.floor((t.int + t.agi) / 2)
  },
  {
    key: "pr",
    abbr: "PR",
    name: "Presença",
    formulaLabel: "(Car+Sin)/2",
    desc: "Capacidade passiva de causar impressão e se fazer notar. Fórmula: (Carisma + Sintonia) / 2.",
    calc: (t) => Math.floor((t.car + t.sin) / 2)
  },
  {
    key: "mo",
    abbr: "MO",
    name: "Movimento",
    formulaLabel: "(For+Agi)/2",
    desc: "Distância de deslocamento em uma única ação. Fórmula: (Força + Agilidade) / 2.",
    calc: (t) => Math.floor((t.for + t.agi) / 2)
  },
  {
    key: "dn",
    abbr: "DN",
    name: "Dano Natural",
    formulaLabel: "For",
    desc: "Dano básico causado em ataques armados ou desarmados. Igual ao bônus de Força.",
    calc: (t) => t.for
  },
  {
    key: "rd",
    abbr: "RD",
    name: "Redução de Dano",
    formulaLabel: "Res",
    desc: "Resistência natural do corpo a trauma físico. Igual ao bônus de Resistência.",
    calc: (t) => t.res
  }
];

const ALL_DERIVED_KEYS = [
  ...VITAL_ATTR_DEFS.map((d) => d.key),
  ...DERIVED_ATTR_DEFS.map((d) => d.key),
  DC_ATTR_DEF.key
];

function toInt(val, fallback = 0) {
  const n = Math.trunc(Number(val));
  return Number.isFinite(n) ? n : fallback;
}

function xpForNextLevel(level) {
  const n = Math.max(1, toInt(level, 1));
  return 10 + (n - 1) * (n - 1) * 10;
}

function levelBonusLabel(level) {
  const n = Math.max(1, toInt(level, 1));
  if (n <= 1) return "—";
  return n % 2 === 0 ? "+1 Atributo" : "+6 PP";
}

function defaultAttrs() {
  const out = {};
  for (const def of BASE_ATTR_DEFS) {
    out[def.key] = { base: 3, mod1: 0, mod2: 0 };
  }
  return out;
}

function defaultDerivedMods() {
  const out = {};
  for (const key of ALL_DERIVED_KEYS) {
    out[key] = 0;
  }
  return out;
}

const PSYCH_GROUPS = [
  {
    title: "Ativos",
    items: [
      { key: "imp", abbr: "IMP", name: "Imponência", desc: "Capacidade geral de se demonstrar poderoso e assustador." },
      { key: "sag", abbr: "SAG", name: "Sagacidade", desc: "Quão hábil o personagem é em perceber a personalidade e características de outras pessoas." },
      { key: "cha", abbr: "CHA", name: "Charme", desc: "Habilidade de atrair e seduzir outras pessoas." }
    ]
  },
  {
    title: "Passivos",
    items: [
      { key: "cor", abbr: "COR", name: "Coragem", desc: "Estabilidade diante de ameaças e agressões; resistência a medo e coerção." },
      { key: "cal", abbr: "CAL", name: "Calma", desc: "Controle diante de provocações e ofensas." },
      { key: "est", abbr: "EST", name: "Estima", desc: "Autoimagem e resistência a investidas românticas, sedução e manipulação." }
    ]
  }
];

const ALL_PSYCH_KEYS = PSYCH_GROUPS.flatMap((g) => g.items.map((i) => i.key));

const SKILL_GROUPS = [
  {
    cat: "Combate",
    isCombat: true,
    items: [
      { key: "armas_fogo", name: "Armas de Fogo" },
      { key: "arquearia", name: "Arquearia" },
      { key: "desarmado", name: "Desarmado" },
      { key: "armas_brancas", name: "Armas Brancas" }
    ]
  },
  {
    cat: "Físico & Ação",
    items: [
      { key: "atletismo", name: "Atletismo" },
      { key: "infiltracao", name: "Infiltração" },
      { key: "veiculos", name: "Veículos" }
    ]
  },
  {
    cat: "Conhecimento",
    items: [
      { key: "biologicas", name: "Biológicas" },
      { key: "exatas", name: "Exatas" },
      { key: "humanas", name: "Humanas" },
      { key: "engenharia", name: "Engenharia" },
      { key: "informatica", name: "Informática" },
      { key: "investigacao", name: "Investigação" },
      { key: "medicina", name: "Medicina" }
    ]
  },
  {
    cat: "Místico",
    items: [
      { key: "ocultismo", name: "Ocultismo" },
      { key: "magia", name: "Magia" }
    ]
  },
  {
    cat: "Social & Profissão",
    items: [
      { key: "artes_perf", name: "Artes Performáticas" },
      { key: "politica", name: "Política" },
      { key: "subterfugio", name: "Subterfúgio" },
      { key: "profissao", name: "Profissão", hasSub: true }
    ]
  }
];

const ALL_SKILL_KEYS = SKILL_GROUPS.flatMap((g) => g.items.map((i) => i.key));

function defaultPsychAttrs() {
  const out = {};
  for (const k of ALL_PSYCH_KEYS) out[k] = 0;
  return out;
}

function defaultSkills() {
  const out = {};
  for (const k of ALL_SKILL_KEYS) out[k] = { base: 0, mod: 0 };
  return out;
}

function defaultCustomSkills() {
  return [
    { name: "", base: 0, mod: 0 },
    { name: "", base: 0, mod: 0 }
  ];
}

const STATUS_COND_DEFS = [
  { key: "atordoamento", name: "Atordoamento" },
  { key: "cegueira", name: "Cegueira" },
  { key: "dispersao", name: "Dispersão" },
  { key: "distorcao", name: "Distorção" },
  { key: "enjoo", name: "Enjôo" },
  { key: "exaustao", name: "Exaustão" },
  { key: "furia", name: "Fúria" },
  { key: "invisibilidade", name: "Invisibilidade" },
  { key: "lentidao", name: "Lentidão" },
  { key: "medo", name: "Medo" },
  { key: "mudez", name: "Mudez" },
  { key: "nervosismo", name: "Nervosismo" },
  { key: "paralisia", name: "Paralisia" },
  { key: "queda", name: "Queda" },
  { key: "sangramento", name: "Sangramento" },
  { key: "sonolencia", name: "Sonolência" },
  { key: "sufocamento", name: "Sufocamento" },
  { key: "surdez", name: "Surdez" }
];

function defaultStatusConditions() {
  const out = {};
  for (const c of STATUS_COND_DEFS) out[c.key] = 0;
  return out;
}

function defaultControl() {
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

function defaultLevelRolls() {
  const out = {};
  for (let lv = 2; lv <= 12; lv++) {
    out[lv] = { pv: 0, pm: 0, pe: 0 };
  }
  return out;
}

function getLevelRollSum(item, key, lvl) {
  let sum = 0;
  for (let lv = 2; lv <= lvl; lv++) {
    sum += Math.max(0, toInt(item?.levelRolls?.[lv]?.[key], 0));
  }
  return sum;
}

function defaultConditions() {
  return { pv: 4, pm: 4, pe: 4 };
}

function calcConditionStage(cur, max) {
  const m = Number(max) || 0;
  if (m <= 0) return 4;
  const c = Math.max(0, Number(cur) || 0);
  if (c <= 0) return 0;
  const pct = c / m;
  if (pct > 0.75) return 4;
  if (pct > 0.5) return 3;
  if (pct > 0.25) return 2;
  return 1;
}

function getAttrRow(item, key) {
  const raw = item?.attrs?.[key];
  return {
    base: raw && raw.base !== undefined ? toInt(raw.base, 3) : 3,
    mod1: raw && raw.mod1 !== undefined ? toInt(raw.mod1, 0) : 0,
    mod2: raw && raw.mod2 !== undefined ? toInt(raw.mod2, 0) : 0
  };
}

function getSizeMods(sizeRaw) {
  const sz = toInt(sizeRaw, 0);
  const defesa = sz <= 0 ? 10 + Math.abs(sz) * 5 : 10 - sz;
  let rangeLabel = "1,4–2m";
  if (sz > 0) {
    rangeLabel = `${sz + 1}–${sz + 2}m`;
  } else if (sz < 0) {
    const hi = 1.4 / Math.pow(2, Math.abs(sz) - 1);
    const lo = hi / 2;
    const fmt = (n) => (n >= 0.1 ? n.toFixed(2).replace(/\.?0+$/, "").replace(".", ",") : n.toFixed(3).replace(".", ","));
    rangeLabel = `${fmt(lo)}–${fmt(hi)}m`;
  }
  return {
    sz,
    for: sz * 2,
    agi: -sz,
    res: sz,
    defesa,
    pcCost: sz * 6,
    rangeLabel
  };
}

function getBaseTotals(item) {
  const sm = getSizeMods(item?.size);
  const tb = computeTalentBonuses(item?.talents);
  const totals = {};
  for (const def of BASE_ATTR_DEFS) {
    const r = getAttrRow(item, def.key);
    const szMod = def.key === "for" ? sm.for : def.key === "agi" ? sm.agi : def.key === "res" ? sm.res : 0;
    totals[def.key] = r.base + r.mod1 + r.mod2 + szMod + (tb[def.key] || 0);
  }
  return totals;
}

function getClampedTotalsForDerived(rawTotals) {
  return {
    ...rawTotals,
    for: Math.max(0, rawTotals.for),
    agi: Math.max(0, rawTotals.agi),
    res: Math.max(0, rawTotals.res)
  };
}

function computeSheetStats(item) {
  const lvl = Math.max(1, toInt(item?.level, 1));
  const rawTotals = getBaseTotals(item);
  const effTotals = getClampedTotalsForDerived(rawTotals);
  const tb = computeTalentBonuses(item?.talents);
  const pvMax = 10 + effTotals.res * 3 + (lvl > 1 ? (lvl - 1) * effTotals.res + getLevelRollSum(item, "pv", lvl) : 0) + toInt(item?.derivedMods?.pv, 0) + tb.pv;
  const pmMax = 10 + effTotals.ess * 3 + (lvl > 1 ? (lvl - 1) * effTotals.ess + getLevelRollSum(item, "pm", lvl) : 0) + toInt(item?.derivedMods?.pm, 0) + tb.pm;
  const peMax = 10 + effTotals.car * 3 + (lvl > 1 ? (lvl - 1) * effTotals.car + getLevelRollSum(item, "pe", lvl) : 0) + toInt(item?.derivedMods?.pe, 0) + tb.pe;
  const dcKey = item?.dcSkillKey || "";
  const combatSk = dcKey && item?.skills?.[dcKey] ? toInt(item.skills[dcKey].base, 0) + toInt(item.skills[dcKey].mod, 0) : 0;
  const dcMax = lvl + combatSk;
  const mo = Math.floor((effTotals.for + effTotals.agi) / 2) + toInt(item?.derivedMods?.mo, 0) + tb.mo;
  return {
    pvMax: Math.max(0, pvMax),
    pmMax: Math.max(0, pmMax),
    peMax: Math.max(0, peMax),
    dcMax: Math.max(0, dcMax),
    mo: Math.max(0, mo)
  };
}

function uid(prefix = "sh") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createSheetsController(getContext) {
  const sidebarListEl = document.getElementById("sheets-tree-list");
  const searchInputEl = document.getElementById("sheets-search-input");
  const addFolderBtn = document.getElementById("sheets-add-folder-btn");
  const genSheetBtn = document.getElementById("sheets-gen-btn");
  const importSheetBtn = document.getElementById("sheets-import-btn");
  const importSheetFileEl = document.getElementById("sheets-import-file");
  const exportSheetBtn = document.getElementById("sheet-export-btn");
  const addSheetBtn = document.getElementById("sheets-add-sheet-btn");
  const emptyEl = document.getElementById("sheet-editor-empty");
  const editorEl = document.getElementById("sheet-editor-panel");
  const nameInputEl = document.getElementById("sheet-name-input");
  const typeSelectEl = document.getElementById("sheet-type-select");
  const folderSelectEl = document.getElementById("sheet-folder-select");
  const ownerSelectEl = document.getElementById("sheet-owner-select");
  const mainBtnEl = document.getElementById("sheet-main-btn");
  const visBtnEl = document.getElementById("sheet-vis-btn");
  const deleteBtnEl = document.getElementById("sheet-delete-btn");
  const statusEl = document.getElementById("sheet-save-status");
  const metaEl = document.getElementById("sheet-owner-meta");
  const notesInputEl = document.getElementById("sheet-notes-input");
  const levelInputEl = document.getElementById("sheet-level-input");
  const xpInputEl = document.getElementById("sheet-xp-input");
  const nvUpInputEl = document.getElementById("sheet-nvup-input");
  const sizeInputEl = document.getElementById("sheet-size-input");
  const genderInputEl = document.getElementById("sheet-gender-input");
  const ageInputEl = document.getElementById("sheet-age-input");
  const descInputEl = document.getElementById("sheet-desc-input");
  const baseAttrsEl = document.getElementById("sheet-base-attrs");
  const derivedAttrsEl = document.getElementById("sheet-derived-attrs");
  const vitalsListEl = document.getElementById("sheet-vitals-list");
  const dcHighlightEl = document.getElementById("sheet-dc-highlight");
  const psychAttrsEl = document.getElementById("sheet-psych-attrs");
  const psychMetaEl = document.getElementById("sheet-psych-meta");
  const skillsListEl = document.getElementById("sheet-skills-list");
  const statusCondsListEl = document.getElementById("sheet-status-conds-list");
  const ctrlLvlEl = document.getElementById("sheet-ctrl-lvl");
  const lvlCtrlTableEl = document.getElementById("sheet-lvl-ctrl-table");
  const pcBaseEl = document.getElementById("sheet-pc-base");
  const pcTotalEl = document.getElementById("sheet-pc-total");
  const pcAttrsEl = document.getElementById("sheet-pc-attrs");
  const pcSizeEl = document.getElementById("sheet-pc-size");
  const pcTalNatEl = document.getElementById("sheet-pc-talnat");
  const pcTalSobEl = document.getElementById("sheet-pc-talsob");
  const pcFalhasEl = document.getElementById("sheet-pc-falhas");
  const pcRestEl = document.getElementById("sheet-pc-rest");
  const ppTotalEl = document.getElementById("sheet-pp-total");
  const ppExtraEl = document.getElementById("sheet-pp-extra");
  const ppSkillsEl = document.getElementById("sheet-pp-skills");
  const ppHabEl = document.getElementById("sheet-pp-hab");
  const ppHabSobEl = document.getElementById("sheet-pp-habsob");
  const ppTecEl = document.getElementById("sheet-pp-tec");
  const ppRestEl = document.getElementById("sheet-pp-rest");
  const ppLimFalhaEl = document.getElementById("sheet-pp-limfalha");
  const ppImunEl = document.getElementById("sheet-pp-imun");
  const levelRollRefs = new Map();
  const cargoAtualEl = document.getElementById("sheet-cargo-atual");
  const cargoModInputEl = document.getElementById("sheet-cargo-mod");
  const cargoArmasEl = document.getElementById("sheet-cargo-armas");
  const cargoDefesasEl = document.getElementById("sheet-cargo-defesas");
  const cargoOutrosInputEl = document.getElementById("sheet-cargo-outros");
  const cargoCapEl = document.getElementById("sheet-cargo-cap");
  const cargoStatusEl = document.getElementById("sheet-cargo-status");
  const cargoTiersEl = document.getElementById("sheet-cargo-tiers");
  const rollAddBtnEl = document.getElementById("sheet-roll-add-btn");
  const rollFormEl = document.getElementById("sheet-roll-form");
  const rollsListEl = document.getElementById("sheet-rolls-list");
  const srTitleEl = document.getElementById("sr-title");
  const srFormulaEl = document.getElementById("sr-formula");
  const srRangeEl = document.getElementById("sr-range");
  const srRangeTypeEl = document.getElementById("sr-range-type");
  const srVfxEl = document.getElementById("sr-vfx");
  const srVfxDurEl = document.getElementById("sr-vfx-dur");
  const srPmEl = document.getElementById("sr-pm");
  const srPeEl = document.getElementById("sr-pe");
  const srDcEl = document.getElementById("sr-dc");
  const srPaEl = document.getElementById("sr-pa");
  const srCancelBtnEl = document.getElementById("sr-cancel-btn");
  const subtabGeneralBtn = document.getElementById("sheet-subtab-general");
  const subtabHealthBtn = document.getElementById("sheet-subtab-health");
  const subtabRollsBtn = document.getElementById("sheet-subtab-rolls");
  const subtabCtrlBtn = document.getElementById("sheet-subtab-ctrl");
  const subtabEquipBtn = document.getElementById("sheet-subtab-equip");
  const subtabTalentsBtn = document.getElementById("sheet-subtab-talents");
  const subtabSupBtn = document.getElementById("sheet-subtab-sup");
  const generalPanelEl = document.getElementById("sheet-general-panel");
  const healthPanelEl = document.getElementById("sheet-health-panel");
  const rollsTabPanelEl = document.getElementById("sheet-rolls-tab-panel");
  const ctrlTabPanelEl = document.getElementById("sheet-ctrl-tab-panel");
  const equipPanelEl = document.getElementById("sheet-equip-panel");
  const talentsPanelEl = document.getElementById("sheet-talents-panel");
  const supPanelEl = document.getElementById("sheet-sup-panel");

  const healthPartsEl = document.getElementById("sheet-health-parts");
  const shRdModEl = document.getElementById("sh-rd-mod");
  const shReqForEl = document.getElementById("sh-req-for");
  const shEqBaseEl = document.getElementById("sh-eq-base");
  const shEqModEl = document.getElementById("sh-eq-mod");
  const shEqTotalEl = document.getElementById("sh-eq-total");
  const shReachEl = document.getElementById("sh-reach");
  const shDmgHeavyEl = document.getElementById("sh-dmg-heavy");
  const shDmgExtremeEl = document.getElementById("sh-dmg-extreme");
  const healthPartRefs = new Map();
  const HEALTH_PART_DEFS = [
    { key: "head", label: "Cabeça" },
    { key: "body", label: "Tronco" },
    { key: "armLeft", label: "Braço Esq." },
    { key: "armRight", label: "Braço Dir." },
    { key: "legLeft", label: "Perna Esq." },
    { key: "legRight", label: "Perna Dir." }
  ];
  let activeSheetSubtab = "general";
  let editingSheetRollId = null;

  const supCtrl = createSupernaturalController({
    containerEl: supPanelEl,
    onSave: (sheetId, nextSup) => {
      const it = sheetId ? items[sheetId] : null;
      if (!it || !canEditSheet(it)) return;
      it.supernatural = nextSup;
      const { db } = getContext();
      if (db) {
        update(ref(db, getRoomPath(`items/${sheetId}`)), {
          supernatural: nextSup,
          updatedAt: Date.now()
        }).catch(() => {});
      }
      if (selectedId === sheetId) {
        recalcAllDisplayedTotals(it);
        pushSupernaturalContext(sheetId, it);
      }
    }
  });

  const talentsCtrl = createTalentsController({
    containerEl: talentsPanelEl,
    onSave: (sheetId, nextTalents) => {
      const it = sheetId ? items[sheetId] : null;
      if (!it || !canEditSheet(it)) return;
      it.talents = nextTalents;
      const { db } = getContext();
      if (db) {
        update(ref(db, getRoomPath(`items/${sheetId}`)), {
          talents: nextTalents,
          updatedAt: Date.now()
        }).catch(() => {});
      }
      if (selectedId === sheetId) {
        recalcAllDisplayedTotals(it);
        pushTalentsContext(sheetId, it);
      }
      emitSheetSync(sheetId, it);
    }
  });

  function getControlCalc(item, totals, lvl) {
    const ctrl = { ...defaultControl(), ...(item?.control || {}) };
    const tb = computeTalentBonuses(item?.talents);
    const sb = computeSupernaturalTotals(item?.supernatural);
    const pcBase = Math.max(0, toInt(ctrl.pcBase, 10));
    const pcFromLvl = Math.max(0, (lvl - 1) * 3);
    const pcTotal = pcBase + pcFromLvl;
    let pcAttrs = 0;
    for (const def of BASE_ATTR_DEFS) {
      pcAttrs += (getAttrRow(item, def.key).base - 3) * 3;
    }
    const pcSizeCost = getSizeMods(item?.size).pcCost;
    const pcTalNatTotal = tb.talPcCost;
    const pcTalSobTotal = sb.pcTotal;
    const pcFalhasTotal = tb.flawsPcGain;
    const pcRest = pcTotal - pcAttrs - pcSizeCost - pcTalNatTotal - pcTalSobTotal + pcFalhasTotal;

    const intVal = totals.int;
    let ppFromLevels = 0;
    for (let lv = 2; lv <= lvl; lv++) {
      ppFromLevels += 6 + intVal + (lv % 2 === 1 ? 6 : 0);
    }
    const xp = Math.max(0, toInt(item?.xp, 0));
    const ppFromXp = Math.floor(xp / 10);
    const ppTotal = ppFromLevels + ppFromXp + toInt(ctrl.ppExtra, 0) + tb.pp;
    let skillRanks = 0;
    for (const k of ALL_SKILL_KEYS) {
      skillRanks += Math.max(0, toInt(item?.skills?.[k]?.base, 0));
    }
    if (Array.isArray(item?.customSkills)) {
      for (const cs of item.customSkills) skillRanks += Math.max(0, toInt(cs?.base, 0));
    }
    const ppSkills = skillRanks * 3;
    const ppHabTotal = tb.talPpCost;
    const ppHabSobTotal = sb.ppTotal;
    const ppTecTotal = 0;
    const ppRest = ppTotal - ppSkills - ppHabTotal - ppHabSobTotal - ppTecTotal;
    return {
      ctrl, tb, sb, pcTotal, pcFromLvl, pcAttrs, pcSizeCost, pcTalNatTotal, pcTalSobTotal, pcFalhasTotal, pcRest,
      ppTotal: ppFromLevels + ppFromXp + toInt(ctrl.ppExtra, 0),
      ppTotalWithTal: ppTotal,
      ppHabTotal, ppHabSobTotal, ppTecTotal, skillRanks, ppSkills, ppRest, intVal
    };
  }

  function pushSupernaturalContext(sheetId, item) {
    if (!item || activeSheetSubtab !== "sup") return;
    const totals = getBaseTotals(item);
    const lvl = Math.max(1, toInt(item.level, 1));
    const cc = getControlCalc(item, totals, lvl);
    const { isGm: gmNow } = getContext();
    supCtrl.setSheet(sheetId, item.supernatural, {
      editable: canEditSheet(item),
      isGm: Boolean(gmNow),
      level: lvl,
      essTotal: totals.ess,
      pcRestBase: cc.pcRest + cc.sb.pcTotal,
      ppRestBase: cc.ppRest + cc.sb.ppTotal
    });
  }

  function getNormalizedSkillTotals(item) {
    const out = {};
    const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
    for (const grp of SKILL_GROUPS) {
      for (const sk of grp.items) {
        const row = item?.skills?.[sk.key] || { base: 0, mod: 0 };
        out[norm(sk.name)] = toInt(row.base, 0) + toInt(row.mod, 0);
      }
    }
    if (Array.isArray(item?.customSkills)) {
      for (const cs of item.customSkills) {
        if (!cs?.name) continue;
        out[norm(cs.name)] = toInt(cs.base, 0) + toInt(cs.mod, 0);
      }
    }
    return out;
  }

  function pushTalentsContext(sheetId, item) {
    if (!item || activeSheetSubtab !== "talents") return;
    const totals = getBaseTotals(item);
    const lvl = Math.max(1, toInt(item.level, 1));
    const cc = getControlCalc(item, totals, lvl);
    const { isGm: gmNow } = getContext();
    talentsCtrl.setSheet(sheetId, item.talents, {
      editable: canEditSheet(item),
      isGm: Boolean(gmNow),
      pcTotal: cc.pcTotal,
      pcAttrs: cc.pcAttrs,
      pcSize: cc.pcSizeCost,
      pcTalSob: cc.pcTalSobTotal,
      ppTotal: cc.ppTotal,
      ppSkills: cc.ppSkills,
      ppHab: toInt(cc.ctrl.ppHab, 0),
      ppHabSob: cc.ppHabSobTotal,
      ppTec: toInt(cc.ctrl.ppTec, 0),
      limFalha: toInt(cc.ctrl.limFalha, 0),
      skillTotals: getNormalizedSkillTotals(item)
    });
  }

  const equipmentCtrl = createEquipmentController({
    containerEl: equipPanelEl,
    onSave: (sheetId, nextEquip, summary) => {
      const it = sheetId ? items[sheetId] : null;
      if (!it || !canEditSheet(it)) return;
      it.equipment = nextEquip;
      const nextCargo = {
        mod: Number(it?.cargo?.mod) || 0,
        armas: summary.armas,
        defesas: summary.defesas,
        outros: summary.outros
      };
      it.cargo = nextCargo;
      const { db } = getContext();
      if (db) {
        update(ref(db, getRoomPath(`items/${sheetId}`)), {
          equipment: nextEquip,
          cargo: nextCargo,
          updatedAt: Date.now()
        }).catch(() => {});
      }
      if (selectedId === sheetId) {
        syncCargoDisplay(it, getBaseTotals(it));
        refreshZeroDims();
      }
    },
    onGenerateRoll: (sheetId, rollPayload) => {
      const it = sheetId ? items[sheetId] : null;
      if (!it || !canEditSheet(it)) return;
      const rid = uid("rol");
      const nextRolls = { ...(it.rolls || {}), [rid]: rollPayload };
      it.rolls = nextRolls;
      const { db } = getContext();
      if (db) {
        set(ref(db, getRoomPath(`items/${sheetId}/rolls/${rid}`)), rollPayload).catch(() => {});
      }
      emitSheetSync(sheetId, it);
      if (selectedId === sheetId) {
        renderSheetRolls(it, canEditSheet(it));
        setSheetSubtab("rolls");
      }
    }
  });

  function setSheetSubtab(tab) {
    activeSheetSubtab = ["health", "rolls", "ctrl", "equip", "talents", "sup"].includes(tab) ? tab : "general";
    const pairs = [
      ["general", subtabGeneralBtn, generalPanelEl],
      ["health", subtabHealthBtn, healthPanelEl],
      ["rolls", subtabRollsBtn, rollsTabPanelEl],
      ["ctrl", subtabCtrlBtn, ctrlTabPanelEl],
      ["equip", subtabEquipBtn, equipPanelEl],
      ["talents", subtabTalentsBtn, talentsPanelEl],
      ["sup", subtabSupBtn, supPanelEl]
    ];
    for (const [key, btn, panel] of pairs) {
      const active = activeSheetSubtab === key;
      if (btn) {
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      }
      if (panel) panel.hidden = !active;
    }
    const item = selectedId ? items[selectedId] : null;
    if (activeSheetSubtab === "equip" && item) {
      const totals = getBaseTotals(item);
      const { isGm: gmNow } = getContext();
      equipmentCtrl.setSheet(selectedId, item.equipment, {
        editable: canEditSheet(item),
        isGm: Boolean(gmNow),
        forTotal: totals.for,
        charSize: toInt(item.size, 0),
        charLevel: Math.max(1, toInt(item.level, 1))
      });
    } else if (activeSheetSubtab === "talents" && item) {
      pushTalentsContext(selectedId, item);
    } else if (activeSheetSubtab === "sup" && item) {
      pushSupernaturalContext(selectedId, item);
    }
  }

  if (subtabGeneralBtn) subtabGeneralBtn.addEventListener("click", () => setSheetSubtab("general"));
  if (subtabHealthBtn) subtabHealthBtn.addEventListener("click", () => setSheetSubtab("health"));
  if (subtabRollsBtn) subtabRollsBtn.addEventListener("click", () => setSheetSubtab("rolls"));
  if (subtabCtrlBtn) subtabCtrlBtn.addEventListener("click", () => setSheetSubtab("ctrl"));
  if (subtabEquipBtn) subtabEquipBtn.addEventListener("click", () => setSheetSubtab("equip"));
  if (subtabTalentsBtn) subtabTalentsBtn.addEventListener("click", () => setSheetSubtab("talents"));
  if (subtabSupBtn) subtabSupBtn.addEventListener("click", () => setSheetSubtab("sup"));

  const baseRefs = new Map();
  const derivedRefs = new Map();
  const vitalRefs = new Map();
  const psychRefs = new Map();
  const skillRefs = new Map();
  const statusCondRefs = new Map();
  const customSkillRefs = [];
  let professionSubInput = null;
  let dcRef = null;

  let folders = {};
  let items = {};
  let selectedId = "";
  let collapsedFolders = new Set();
  let searchQuery = "";
  let unsubFolders = null;
  let unsubItems = null;
  let saveTimer = null;

  function getRoomPath(sub = "") {
    const { roomId } = getContext();
    return sub ? `rooms/${roomId}/sheets/${sub}` : `rooms/${roomId}/sheets`;
  }

  function getAllFolders() {
    const map = new Map();
    for (const df of DEFAULT_FOLDERS) {
      const override = folders[df.id];
      map.set(df.id, {
        ...df,
        name: override?.name || df.name,
        parentId: "",
        hidden: Boolean(override?.hidden)
      });
    }
    for (const [id, f] of Object.entries(folders)) {
      if (!f || DEFAULT_FOLDER_IDS.has(id)) continue;
      map.set(id, {
        id,
        name: String(f.name || "Pasta"),
        parentId: String(f.parentId || ""),
        order: Number(f.order) || 10,
        hidden: Boolean(f.hidden)
      });
    }
    return Array.from(map.values()).sort((a, b) => (a.order || 0) - (b.order || 0) || a.name.localeCompare(b.name));
  }

  function getFolderById(id) {
    if (!id) return null;
    return getAllFolders().find((f) => f.id === id) || null;
  }

  function isFolderHiddenById(folderId, depth = 0) {
    if (!folderId || depth > 8) return false;
    const f = getFolderById(folderId);
    if (!f) return false;
    if (f.hidden) return true;
    return f.parentId ? isFolderHiddenById(f.parentId, depth + 1) : false;
  }

  function canSeeSheet(item) {
    if (!item) return false;
    const { isGm, authorId } = getContext();
    if (isGm) return true;
    const isOwner = Boolean(item.ownerId && item.ownerId === authorId);
    // O dono sempre vê a própria ficha de jogador (mesmo se ele a ocultou de outros jogadores)
    if (isOwner && item.type === "player") return true;
    if (item.hidden) return false;
    if (isFolderHiddenById(item.folderId)) return false;
    if (isOwner) return true;
    return true;
  }

  function canEditSheet(item) {
    if (!item) return false;
    const { isGm, authorId } = getContext();
    if (isGm) return true;
    return Boolean(item.ownerId && item.ownerId === authorId);
  }

  function populateFolderSelect(selectedFolderId) {
    if (!folderSelectEl) return;
    const all = getAllFolders();
    folderSelectEl.innerHTML = "";
    for (const f of all) {
      const opt = document.createElement("option");
      opt.value = f.id;
      opt.textContent = f.parentId ? `↳ ${f.name}` : f.name;
      folderSelectEl.appendChild(opt);
    }
    folderSelectEl.value = selectedFolderId && getFolderById(selectedFolderId) ? selectedFolderId : "players";
  }

  function renderEditor() {
    if (!emptyEl || !editorEl) return;
    const item = selectedId ? items[selectedId] : null;
    if (!item || !canSeeSheet(item)) {
      emptyEl.hidden = false;
      editorEl.hidden = true;
      return;
    }

    const editable = canEditSheet(item);
    const { isGm } = getContext();

    emptyEl.hidden = true;
    editorEl.hidden = false;

    if (nameInputEl && document.activeElement !== nameInputEl) {
      nameInputEl.value = item.name || "Nova Ficha";
    }
    if (nameInputEl) nameInputEl.disabled = !editable;

    if (typeSelectEl) {
      typeSelectEl.value = SHEET_TYPES[item.type] ? item.type : "player";
      typeSelectEl.disabled = !editable;
    }

    populateFolderSelect(item.folderId || "players");
    if (folderSelectEl) folderSelectEl.disabled = !editable;

    if (visBtnEl) {
      visBtnEl.hidden = !editable;
      visBtnEl.textContent = item.hidden ? "🙈 Oculta" : "👁 Visível";
      visBtnEl.classList.toggle("is-active", Boolean(item.hidden));
      visBtnEl.title = item.hidden
        ? "Ficha oculta para outros jogadores — clique para tornar visível"
        : "Ficha visível para outros jogadores — clique para ocultar";
    }

    if (mainBtnEl) {
      const canToggleMain = editable && item.type === "player" && Boolean(item.ownerId);
      mainBtnEl.hidden = !canToggleMain;
      const isMain = item.isMain === true;
      mainBtnEl.textContent = isMain ? "★ Main" : "☆ Sub";
      mainBtnEl.classList.toggle("is-active", isMain);
      mainBtnEl.title = isMain
        ? "Ficha principal: espelha PV/PM/PE/DC no perfil e gera token Player"
        : "Ficha secundária (ex.: pet/companheiro): não altera o perfil e gera token estilo NPC";
    }

    if (ownerSelectEl) {
      ownerSelectEl.hidden = !isGm;
      if (isGm) {
        const { users = [] } = getContext();
        ownerSelectEl.innerHTML = "";
        const noneOpt = document.createElement("option");
        noneOpt.value = "";
        noneOpt.textContent = "Sem dono";
        ownerSelectEl.appendChild(noneOpt);
        let foundCur = !item.ownerId;
        for (const u of users) {
          if (!u || !u.id) continue;
          const opt = document.createElement("option");
          opt.value = u.id;
          opt.textContent = u.isGm ? `${u.name || "GM"} (GM)` : (u.name || "Jogador");
          opt.dataset.name = u.name || "Jogador";
          ownerSelectEl.appendChild(opt);
          if (u.id === item.ownerId) foundCur = true;
        }
        if (item.ownerId && !foundCur) {
          const oldOpt = document.createElement("option");
          oldOpt.value = item.ownerId;
          oldOpt.textContent = item.ownerName || "Jogador (offline)";
          oldOpt.dataset.name = item.ownerName || "Jogador";
          ownerSelectEl.appendChild(oldOpt);
        }
        ownerSelectEl.value = item.ownerId || "";
      }
    }

    if (deleteBtnEl) {
      deleteBtnEl.hidden = !editable;
    }
    if (exportSheetBtn) {
      exportSheetBtn.hidden = !isGm;
    }

    if (metaEl) {
      const tInfo = SHEET_TYPES[item.type] || SHEET_TYPES.player;
      metaEl.hidden = isGm;
      metaEl.textContent = `${tInfo.name} · Dono: ${item.ownerName || "—"}`;
    }

    if (notesInputEl && document.activeElement !== notesInputEl) {
      notesInputEl.value = item.notes || "";
    }
    if (notesInputEl) notesInputEl.disabled = !editable;

    if (levelInputEl && document.activeElement !== levelInputEl) {
      levelInputEl.value = String(Math.max(1, toInt(item.level, 1)));
    }
    if (levelInputEl) levelInputEl.disabled = !editable;

    if (xpInputEl && document.activeElement !== xpInputEl) {
      xpInputEl.value = String(Math.max(0, toInt(item.xp, 0)));
    }
    if (xpInputEl) xpInputEl.disabled = !editable;

    if (sizeInputEl && document.activeElement !== sizeInputEl) {
      sizeInputEl.value = String(toInt(item.size, 0));
    }
    if (sizeInputEl) sizeInputEl.disabled = !editable;

    if (genderInputEl && document.activeElement !== genderInputEl) {
      genderInputEl.value = item.gender || "";
    }
    if (genderInputEl) genderInputEl.disabled = !editable;

    if (ageInputEl && document.activeElement !== ageInputEl) {
      ageInputEl.value = item.age || "";
    }
    if (ageInputEl) ageInputEl.disabled = !editable;

    if (descInputEl && document.activeElement !== descInputEl) {
      descInputEl.value = item.description || "";
    }
    if (descInputEl) descInputEl.disabled = !editable;

    syncXpDisplay(item);
    ensureAttrRowsBuilt();
    syncAttrValues(item, editable);
    if (activeSheetSubtab === "equip") {
      const totals = getBaseTotals(item);
      equipmentCtrl.setSheet(selectedId, item.equipment, {
        editable,
        isGm: Boolean(isGm),
        forTotal: totals.for,
        charSize: toInt(item.size, 0),
        charLevel: Math.max(1, toInt(item.level, 1))
      });
    } else if (activeSheetSubtab === "talents") {
      pushTalentsContext(selectedId, item);
    } else if (activeSheetSubtab === "sup") {
      pushSupernaturalContext(selectedId, item);
    }
  }

  function syncXpDisplay(item) {
    if (!nvUpInputEl) return;
    const lvl = Math.max(1, toInt(item?.level, 1));
    const xp = Math.max(0, toInt(item?.xp, 0));
    const need = xpForNextLevel(lvl);
    const minForCurrent = lvl >= 2 ? xpForNextLevel(lvl - 1) : 0;
    const canUp = xp >= need;
    const isNeg = lvl >= 2 && xp < minForCurrent;
    nvUpInputEl.value = String(need);
    nvUpInputEl.classList.toggle("is-levelup", canUp);
    nvUpInputEl.classList.toggle("is-negative", isNeg);
    const nextBonus = levelBonusLabel(lvl + 1);
    const status = canUp
      ? `PRONTO PARA SUBIR para Nível ${lvl + 1} (${nextBonus})`
      : isNeg
        ? `Abaixo da XP do Nível ${lvl} (mín. ${minForCurrent}) — Nível negativo`
        : `Faltam ${need - xp} XP para Nível ${lvl + 1} (${nextBonus})`;
    nvUpInputEl.title = `${status}\nAo subir: +1d6+RES PV, +1d6+ESS PM, +1d6+CAR PE, +3 Criação, +6+INT PP. (+1 PP a cada 10 XP acumulados)`;
  }

  function makeNumInput(ariaLabel) {
    const inp = document.createElement("input");
    inp.type = "number";
    inp.step = "1";
    inp.inputMode = "numeric";
    inp.className = "sheet-num-input";
    inp.setAttribute("aria-label", ariaLabel);
    return inp;
  }

  function ensureAttrRowsBuilt() {
    if (baseAttrsEl && baseRefs.size === 0) {
      baseAttrsEl.innerHTML = "";
      for (const def of BASE_ATTR_DEFS) {
        const row = document.createElement("div");
        row.className = "sheet-attr-row";
        row.title = def.desc;

        const info = document.createElement("div");
        info.className = "sheet-attr-info";
        const abbr = document.createElement("span");
        abbr.className = "sheet-attr-abbr";
        abbr.textContent = def.abbr;
        const name = document.createElement("span");
        name.className = "sheet-attr-name";
        name.textContent = def.name;
        const sizeTag = document.createElement("span");
        sizeTag.className = "sheet-size-mod-tag";
        sizeTag.hidden = true;
        const help = document.createElement("span");
        help.className = "sheet-attr-help";
        help.textContent = "?";
        help.title = def.desc;
        const pxIc = createPixelIcon(def.key, `sheet-px-icon px-base px-${def.key}`);
        if (pxIc) info.appendChild(pxIc);
        info.append(abbr, name, sizeTag, help);

        const ctrls = document.createElement("div");
        ctrls.className = "sheet-attr-controls";
        const baseInp = makeNumInput(`${def.name} Base`);
        const mod1Inp = makeNumInput(`${def.name} Mod 1`);
        const mod2Inp = makeNumInput(`${def.name} Mod 2`);
        const op1 = document.createElement("span"); op1.className = "sheet-attr-op"; op1.textContent = "+";
        const op2 = document.createElement("span"); op2.className = "sheet-attr-op"; op2.textContent = "+";
        const eq = document.createElement("span"); eq.className = "sheet-attr-op"; eq.textContent = "=";
        const totalEl = document.createElement("span");
        totalEl.className = "sheet-attr-total";
        totalEl.textContent = "3";

        const onBaseChange = () => {
          const item = selectedId ? items[selectedId] : null;
          if (!item || !canEditSheet(item)) return;
          const nextAttrs = { ...(item.attrs || defaultAttrs()) };
          nextAttrs[def.key] = {
            base: toInt(baseInp.value, 0),
            mod1: toInt(mod1Inp.value, 0),
            mod2: toInt(mod2Inp.value, 0)
          };
          item.attrs = nextAttrs;
          recalcAllDisplayedTotals(item);
          queueSave({ attrs: nextAttrs });
        };
        baseInp.addEventListener("input", onBaseChange);
        mod1Inp.addEventListener("input", onBaseChange);
        mod2Inp.addEventListener("input", onBaseChange);

        ctrls.append(baseInp, op1, mod1Inp, op2, mod2Inp, eq, totalEl);
        row.append(info, ctrls);
        baseAttrsEl.appendChild(row);
        baseRefs.set(def.key, { baseInp, mod1Inp, mod2Inp, totalEl, sizeTag });
      }
    }

    if (derivedAttrsEl && derivedRefs.size === 0) {
      derivedAttrsEl.innerHTML = "";
      for (const def of DERIVED_ATTR_DEFS) {
        const row = document.createElement("div");
        row.className = "sheet-attr-row";
        row.title = def.desc;

        const info = document.createElement("div");
        info.className = "sheet-attr-info";
        const abbr = document.createElement("span");
        abbr.className = "sheet-attr-abbr";
        abbr.textContent = def.abbr;
        const name = document.createElement("span");
        name.className = "sheet-attr-name";
        name.textContent = def.name;
        const formula = document.createElement("span");
        formula.className = "sheet-derived-formula";
        formula.textContent = def.formulaLabel;
        const help = document.createElement("span");
        help.className = "sheet-attr-help";
        help.textContent = "?";
        help.title = def.desc;
        const pxIcD = createPixelIcon(def.key, `sheet-px-icon px-der px-${def.key}`);
        if (pxIcD) info.appendChild(pxIcD);
        info.append(abbr, name, formula, help);

        const ctrls = document.createElement("div");
        ctrls.className = "sheet-attr-controls";
        const baseRo = makeNumInput(`${def.name} Base`);
        baseRo.readOnly = true;
        baseRo.classList.add("sheet-num-base-ro");
        const modInp = makeNumInput(`${def.name} Mod`);
        const op = document.createElement("span"); op.className = "sheet-attr-op"; op.textContent = "+";
        const eq = document.createElement("span"); eq.className = "sheet-attr-op"; eq.textContent = "=";
        const totalEl = document.createElement("span");
        totalEl.className = "sheet-attr-total";
        totalEl.textContent = "0";

        modInp.addEventListener("input", () => {
          const item = selectedId ? items[selectedId] : null;
          if (!item || !canEditSheet(item)) return;
          const nextMods = { ...(item.derivedMods || defaultDerivedMods()) };
          nextMods[def.key] = toInt(modInp.value, 0);
          item.derivedMods = nextMods;
          recalcAllDisplayedTotals(item);
          queueSave({ derivedMods: nextMods });
        });

        ctrls.append(baseRo, op, modInp, eq, totalEl);
        row.append(info, ctrls);
        derivedAttrsEl.appendChild(row);
        derivedRefs.set(def.key, { baseRo, modInp, totalEl });
      }
    }

    if (vitalsListEl && vitalRefs.size === 0) {
      vitalsListEl.innerHTML = "";
      for (const def of VITAL_ATTR_DEFS) {
        const row = document.createElement("div");
        row.className = "sheet-vital-row";
        row.title = def.desc;

        const info = document.createElement("div");
        info.className = "sheet-attr-info";
        const abbr = document.createElement("span");
        abbr.className = "sheet-attr-abbr";
        abbr.textContent = def.abbr;
        const name = document.createElement("span");
        name.className = "sheet-attr-name";
        name.textContent = def.name;
        const formula = document.createElement("span");
        formula.className = "sheet-derived-formula";
        formula.textContent = def.formulaLabel;
        const help = document.createElement("span");
        help.className = "sheet-attr-help";
        help.textContent = "?";
        help.title = def.desc;
        const pxIcV = createPixelIcon(def.key, `sheet-px-icon px-vital px-${def.key}`);
        if (pxIcV) info.appendChild(pxIcV);
        info.append(abbr, name, formula, help);

        const ctrls = document.createElement("div");
        ctrls.className = "sheet-attr-controls";
        const baseRo = makeNumInput(`${def.name} Base`);
        baseRo.readOnly = true;
        baseRo.classList.add("sheet-num-base-ro");
        const modInp = makeNumInput(`${def.name} Mod`);
        const op = document.createElement("span"); op.className = "sheet-attr-op"; op.textContent = "+";
        const eq = document.createElement("span"); eq.className = "sheet-attr-op"; eq.textContent = "=";
        const totalEl = document.createElement("span");
        totalEl.className = "sheet-attr-total";
        totalEl.textContent = "0";
        ctrls.append(baseRo, op, modInp, eq, totalEl);

        const condWrap = document.createElement("div");
        condWrap.className = "sheet-vital-cond";
        const condSel = document.createElement("select");
        condSel.className = "sheet-cond-select stage-4";
        condSel.setAttribute("aria-label", `Condição ${def.name}`);
        for (const st of [4, 3, 2, 1, 0]) {
          const opt = document.createElement("option");
          opt.value = String(st);
          const sInfo = def.stages[st];
          opt.textContent = `${st} · ${sInfo.name}`;
          condSel.appendChild(opt);
        }
        const penEl = document.createElement("span");
        penEl.className = "sheet-cond-pen";
        penEl.textContent = "Pen: 0";
        condWrap.append(condSel, penEl);

        const barWrap = document.createElement("div");
        barWrap.className = `sheet-vital-bar is-${def.key}`;
        barWrap.title = `${def.name} atual / máximo (espelhado do Jogo/Token)`;
        const barFill = document.createElement("div");
        barFill.className = "sheet-vital-bar-fill";
        const barTxt = document.createElement("span");
        barTxt.className = "sheet-vital-bar-txt";
        barTxt.textContent = "0 / 0";
        barWrap.append(barFill, barTxt);

        modInp.addEventListener("input", () => {
          const item = selectedId ? items[selectedId] : null;
          if (!item || !canEditSheet(item)) return;
          const nextMods = { ...(item.derivedMods || defaultDerivedMods()) };
          nextMods[def.key] = toInt(modInp.value, 0);
          item.derivedMods = nextMods;
          recalcAllDisplayedTotals(item);
          queueSave({ derivedMods: nextMods });
        });

        condSel.addEventListener("change", () => {
          const item = selectedId ? items[selectedId] : null;
          if (!item || !canEditSheet(item)) return;
          const nextConds = { ...(item.conditions || defaultConditions()) };
          nextConds[def.key] = Math.max(0, Math.min(4, toInt(condSel.value, 4)));
          item.conditions = nextConds;
          recalcAllDisplayedTotals(item);
          queueSave({ conditions: nextConds });
        });

        row.append(info, ctrls, barWrap, condWrap);
        vitalsListEl.appendChild(row);
        vitalRefs.set(def.key, { baseRo, modInp, totalEl, condSel, penEl, barFill, barTxt, def });
      }
    }

    if (dcHighlightEl && !dcRef) {
      dcHighlightEl.innerHTML = "";
      dcHighlightEl.title = DC_ATTR_DEF.desc;
      const info = document.createElement("div");
      info.className = "sheet-attr-info";
      const abbr = document.createElement("span");
      abbr.className = "sheet-attr-abbr";
      abbr.textContent = DC_ATTR_DEF.abbr;
      const name = document.createElement("span");
      name.className = "sheet-attr-name";
      name.textContent = DC_ATTR_DEF.name;
      const skillTag = document.createElement("span");
      skillTag.className = "sheet-dc-skill-tag";
      skillTag.textContent = "Nv";
      info.append(abbr, name, skillTag);

      const totalEl = document.createElement("span");
      totalEl.className = "sheet-attr-total";
      totalEl.textContent = "1";

      dcHighlightEl.append(info, totalEl);
      dcRef = { totalEl, skillTag };
    }

    if (psychAttrsEl && psychRefs.size === 0) {
      psychAttrsEl.innerHTML = "";
      for (const grp of PSYCH_GROUPS) {
        for (const p of grp.items) {
          const box = document.createElement("div");
          box.className = "sheet-psych-item";
          box.title = p.desc;
          const top = document.createElement("div");
          top.className = "sheet-psych-top";
          const abbr = document.createElement("span");
          abbr.className = "sheet-attr-abbr";
          abbr.textContent = p.abbr;
          const nm = document.createElement("span");
          nm.className = "sheet-psych-name";
          nm.textContent = p.name;
          const help = document.createElement("span");
          help.className = "sheet-attr-help";
          help.textContent = "?";
          help.title = p.desc;
          const pxIcP = createPixelIcon(p.key, `sheet-px-icon px-psych px-${p.key}`);
          if (pxIcP) top.appendChild(pxIcP);
          top.append(abbr, nm, help);
          const inp = makeNumInput(p.name);
          inp.addEventListener("input", () => {
            const item = selectedId ? items[selectedId] : null;
            if (!item || !canEditSheet(item)) return;
            const nextPsych = { ...(item.psychAttrs || defaultPsychAttrs()) };
            nextPsych[p.key] = toInt(inp.value, 0);
            item.psychAttrs = nextPsych;
            syncPsychMeta(item);
            queueSave({ psychAttrs: nextPsych });
          });
          box.append(top, inp);
          psychAttrsEl.appendChild(box);
          psychRefs.set(p.key, inp);
        }
      }
    }

    if (skillsListEl && skillRefs.size === 0) {
      skillsListEl.innerHTML = "";
      for (const grp of SKILL_GROUPS) {
        const catEl = document.createElement("div");
        catEl.className = "sheet-skill-cat";
        catEl.textContent = grp.cat;
        skillsListEl.appendChild(catEl);
        for (const sk of grp.items) {
          const row = document.createElement("div");
          row.className = "sheet-skill-row is-zero";
          let tickInp = null;
          if (grp.isCombat) {
            tickInp = document.createElement("input");
            tickInp.type = "radio";
            tickInp.name = "sheet-dc-skill-radio";
            tickInp.className = "sheet-dc-tick";
            tickInp.title = "Usar esta perícia no cálculo de DC (+ Nível)";
            tickInp.setAttribute("aria-label", `Usar ${sk.name} para DC`);
            tickInp.addEventListener("change", () => {
              const item = selectedId ? items[selectedId] : null;
              if (!item || !canEditSheet(item) || !tickInp.checked) return;
              item.dcSkillKey = sk.key;
              recalcAllDisplayedTotals(item);
              queueSave({ dcSkillKey: sk.key });
            });
            row.appendChild(tickInp);
          }
          const nm = document.createElement("span");
          nm.className = "sheet-skill-name sheet-skill-clickable";
          nm.textContent = sk.name;
          nm.title = `Clique para ver o guia didático de ${sk.name}`;
          nm.addEventListener("click", () => openSkillInfoModal(sk.key, sk.name));
          const infoIc = document.createElement("button");
          infoIc.type = "button";
          infoIc.className = "sheet-skill-info-btn";
          infoIc.textContent = "?";
          infoIc.title = `Como usar ${sk.name}`;
          infoIc.setAttribute("aria-label", `Informações sobre ${sk.name}`);
          infoIc.addEventListener("click", (ev) => { ev.stopPropagation(); openSkillInfoModal(sk.key, sk.name); });
          const ctrls = document.createElement("div");
          ctrls.className = "sheet-attr-controls";
          const baseInp = makeNumInput(`${sk.name} Base`);
          const op = document.createElement("span"); op.className = "sheet-attr-op"; op.textContent = "+";
          const modInp = makeNumInput(`${sk.name} Mod`);
          const eq = document.createElement("span"); eq.className = "sheet-attr-op"; eq.textContent = "=";
          const totalEl = document.createElement("span");
          totalEl.className = "sheet-attr-total";
          totalEl.textContent = "0";
          const onSkChange = () => {
            const item = selectedId ? items[selectedId] : null;
            if (!item || !canEditSheet(item)) return;
            const nextSk = { ...(item.skills || defaultSkills()) };
            nextSk[sk.key] = { base: toInt(baseInp.value, 0), mod: toInt(modInp.value, 0) };
            item.skills = nextSk;
            const tot = nextSk[sk.key].base + nextSk[sk.key].mod;
            totalEl.textContent = String(tot);
            row.classList.toggle("is-zero", tot === 0);
            recalcAllDisplayedTotals(item);
            queueSave({ skills: nextSk });
          };
          baseInp.addEventListener("input", onSkChange);
          modInp.addEventListener("input", onSkChange);
          ctrls.append(baseInp, op, modInp, eq, totalEl);
          row.append(nm, infoIc, ctrls);
          skillsListEl.appendChild(row);
          skillRefs.set(sk.key, { row, baseInp, modInp, totalEl, tickInp, name: sk.name, isCombat: Boolean(grp.isCombat) });

          if (sk.hasSub) {
            const sub = document.createElement("div");
            sub.className = "sheet-skill-sub";
            const subInp = document.createElement("input");
            subInp.type = "text";
            subInp.maxLength = 40;
            subInp.placeholder = "Qual profissão?";
            subInp.setAttribute("aria-label", "Qual profissão");
            subInp.addEventListener("input", () => {
              queueSave({ professionName: subInp.value.slice(0, 40) });
            });
            sub.appendChild(subInp);
            skillsListEl.appendChild(sub);
            professionSubInput = subInp;
          }
        }
      }

      const customCat = document.createElement("div");
      customCat.className = "sheet-skill-cat";
      customCat.textContent = "Outras (Livres)";
      skillsListEl.appendChild(customCat);

      for (let i = 0; i < 2; i++) {
        const row = document.createElement("div");
        row.className = "sheet-skill-row is-zero";
        const nameInp = document.createElement("input");
        nameInp.type = "text";
        nameInp.maxLength = 32;
        nameInp.className = "sheet-skill-name-inp";
        nameInp.placeholder = `Nova perícia ${i + 1}`;
        nameInp.setAttribute("aria-label", `Perícia personalizada ${i + 1}`);
        const ctrls = document.createElement("div");
        ctrls.className = "sheet-attr-controls";
        const baseInp = makeNumInput(`Perícia livre ${i + 1} Base`);
        const op = document.createElement("span"); op.className = "sheet-attr-op"; op.textContent = "+";
        const modInp = makeNumInput(`Perícia livre ${i + 1} Mod`);
        const eq = document.createElement("span"); eq.className = "sheet-attr-op"; eq.textContent = "=";
        const totalEl = document.createElement("span");
        totalEl.className = "sheet-attr-total";
        totalEl.textContent = "0";
        const onCustChange = () => {
          const item = selectedId ? items[selectedId] : null;
          if (!item || !canEditSheet(item)) return;
          const next = Array.isArray(item.customSkills) && item.customSkills.length === 2
            ? item.customSkills.map((x) => ({ ...x }))
            : defaultCustomSkills();
          next[i] = { name: nameInp.value.slice(0, 32), base: toInt(baseInp.value, 0), mod: toInt(modInp.value, 0) };
          item.customSkills = next;
          const tot = next[i].base + next[i].mod;
          totalEl.textContent = String(tot);
          row.classList.toggle("is-zero", tot === 0);
          recalcAllDisplayedTotals(item);
          queueSave({ customSkills: next });
        };
        nameInp.addEventListener("input", onCustChange);
        baseInp.addEventListener("input", onCustChange);
        modInp.addEventListener("input", onCustChange);
        ctrls.append(baseInp, op, modInp, eq, totalEl);
        row.append(nameInp, ctrls);
        skillsListEl.appendChild(row);
        customSkillRefs.push({ row, nameInp, baseInp, modInp, totalEl });
      }
    }

    if (statusCondsListEl && statusCondRefs.size === 0) {
      statusCondsListEl.innerHTML = "";
      for (const def of STATUS_COND_DEFS) {
        const row = document.createElement("div");
        row.className = "sheet-skill-row is-zero";
        const nm = document.createElement("span");
        nm.className = "sheet-skill-name";
        nm.textContent = def.name;
        const inp = makeNumInput(def.name);
        inp.style.width = "30px";
        inp.style.height = "19px";
        inp.style.fontSize = "10px";
        inp.addEventListener("input", () => {
          const item = selectedId ? items[selectedId] : null;
          if (!item || !canEditSheet(item)) return;
          const next = { ...(item.statusConditions || defaultStatusConditions()) };
          next[def.key] = toInt(inp.value, 0);
          item.statusConditions = next;
          row.classList.toggle("is-zero", next[def.key] === 0);
          queueSave({ statusConditions: next });
        });
        row.append(nm, inp);
        statusCondsListEl.appendChild(row);
        statusCondRefs.set(def.key, { row, inp });
      }
    }

    if (lvlCtrlTableEl && lvlCtrlTableEl.children.length === 0) {
      const headers = ["Nv", "PV", "PM", "PE", "PC", "PP"];
      for (const h of headers) {
        const el = document.createElement("div");
        el.className = "slct-h";
        el.textContent = h;
        lvlCtrlTableEl.appendChild(el);
      }
      for (let lv = 2; lv <= 12; lv++) {
        const lvCell = document.createElement("div");
        lvCell.className = "slct-c";
        lvCell.textContent = String(lv);
        lvlCtrlTableEl.appendChild(lvCell);

        const mkRollCell = () => {
          const el = document.createElement("div");
          el.className = "slct-c slct-roll-val";
          el.textContent = "—";
          lvlCtrlTableEl.appendChild(el);
          return el;
        };

        const pvCell = mkRollCell();
        const pmCell = mkRollCell();
        const peCell = mkRollCell();

        const pcCell = document.createElement("div");
        pcCell.className = "slct-c";
        pcCell.textContent = "—";
        lvlCtrlTableEl.appendChild(pcCell);

        const ppCell = document.createElement("div");
        ppCell.className = "slct-c";
        ppCell.textContent = "—";
        lvlCtrlTableEl.appendChild(ppCell);

        levelRollRefs.set(lv, { lvCell, pvCell, pmCell, peCell, pcCell, ppCell });
      }
    }
  }

  function syncPsychMeta(item) {
    if (!psychMetaEl) return;
    const totals = getBaseTotals(item);
    const tb = computeTalentBonuses(item?.talents);
    const car = Math.max(0, totals.car);
    const pool = car * 2 + tb.psychPts;
    const maxEach = Math.ceil(car / 2);
    let spent = 0;
    let overEach = false;
    for (const k of ALL_PSYCH_KEYS) {
      const v = toInt(item?.psychAttrs?.[k], 0);
      spent += v;
      if (v > maxEach) overEach = true;
    }
    const overPool = spent > pool;
    psychMetaEl.textContent = `Pts: ${spent} / ${pool} · Máx/atr: ${maxEach}`;
    psychMetaEl.classList.toggle("is-ok", !overPool && !overEach && spent === pool && pool > 0);
    psychMetaEl.classList.toggle("is-over", overPool || overEach);
  }

  function recalcAllDisplayedTotals(item) {
    const lvl = Math.max(1, toInt(item?.level, 1));
    const sm = getSizeMods(item?.size);
    const rawTotals = getBaseTotals(item);
    const effTotals = getClampedTotalsForDerived(rawTotals);
    for (const def of BASE_ATTR_DEFS) {
      const refs = baseRefs.get(def.key);
      if (!refs) continue;
      refs.totalEl.textContent = String(rawTotals[def.key]);
      if (refs.sizeTag) {
        const mod = def.key === "for" ? sm.for : def.key === "agi" ? sm.agi : def.key === "res" ? sm.res : 0;
        if (mod !== 0) {
          refs.sizeTag.hidden = false;
          refs.sizeTag.textContent = `Tam ${mod > 0 ? `+${mod}` : mod}`;
          refs.sizeTag.title = `Modificador de Tamanho (${sm.sz}): ${mod > 0 ? `+${mod}` : mod}`;
          refs.sizeTag.classList.toggle("is-pos", mod > 0);
          refs.sizeTag.classList.toggle("is-neg", mod < 0);
        } else {
          refs.sizeTag.hidden = true;
        }
      }
    }
    if (sizeInputEl) {
      sizeInputEl.title = `Tamanho ${sm.sz} (${sm.rangeLabel}) · FOR ${sm.for >= 0 ? `+${sm.for}` : sm.for}, AGI ${sm.agi >= 0 ? `+${sm.agi}` : sm.agi}, RES ${sm.res >= 0 ? `+${sm.res}` : sm.res} · Defesa ${sm.defesa} · Custo PC: ${sm.pcCost >= 0 ? `+${sm.pcCost}` : sm.pcCost}`;
    }
    const tb = computeTalentBonuses(item?.talents);
    for (const def of DERIVED_ATTR_DEFS) {
      const refs = derivedRefs.get(def.key);
      if (!refs) continue;
      // Regra: Reação usa o valor real (negativo se houver); demais Derivados tratam físicos <= 0 como 0
      const srcTotals = def.key === "re" ? rawTotals : effTotals;
      const baseVal = def.calc(srcTotals, lvl) + (tb[def.key] || 0);
      const modVal = toInt(item?.derivedMods?.[def.key], 0);
      refs.baseRo.value = String(baseVal);
      refs.totalEl.textContent = String(baseVal + modVal);
    }
    for (const [key, refs] of vitalRefs.entries()) {
      const baseAttrVal = key === "pv" ? effTotals.res : key === "pm" ? effTotals.ess : effTotals.car;
      const lvlBonus = lvl > 1 ? (lvl - 1) * baseAttrVal + getLevelRollSum(item, key, lvl) : 0;
      const baseVal = refs.def.calc(effTotals, lvl) + lvlBonus + (tb[key] || 0);
      const modVal = toInt(item?.derivedMods?.[key], 0);
      refs.baseRo.value = String(baseVal);
      refs.totalEl.textContent = String(baseVal + modVal);
      const stRaw = item?.conditions?.[key];
      const st = stRaw !== undefined ? Math.max(0, Math.min(4, toInt(stRaw, 4))) : 4;
      const pen = refs.def.stages[st].pen;
      refs.condSel.value = String(st);
      refs.condSel.className = `sheet-cond-select stage-${st}`;
      refs.penEl.textContent = pen === 0 ? "Pen: 0" : `Pen: ${pen}`;
      refs.penEl.classList.toggle("is-pen", pen < 0);
      if (refs.barFill && refs.barTxt) {
        const maxVal = Math.max(0, baseVal + modVal);
        const cb = item?.currentBars;
        const curKey = `${key}Cur`;
        const maxKey = `${key}Max`;
        const dispMax = cb && Number(cb[maxKey]) > 0 ? Number(cb[maxKey]) : maxVal;
        const dispCur = cb && cb[curKey] !== undefined ? Number(cb[curKey]) : dispMax;
        const pct = dispMax > 0 ? Math.max(0, Math.min(100, (dispCur / dispMax) * 100)) : 0;
        refs.barFill.style.width = `${pct}%`;
        refs.barTxt.textContent = `${Math.round(dispCur)} / ${Math.round(dispMax)}`;
      }
    }
    if (dcRef) {
      const dcKey = item?.dcSkillKey || "";
      let combatBonus = 0;
      let combatLabel = "Nv";
      if (dcKey && skillRefs.has(dcKey)) {
        const sk = item?.skills?.[dcKey] || { base: 0, mod: 0 };
        combatBonus = toInt(sk.base, 0) + toInt(sk.mod, 0);
        combatLabel = `${skillRefs.get(dcKey).name} + Nv`;
      }
      dcRef.totalEl.textContent = String(lvl + combatBonus);
      dcRef.skillTag.textContent = combatLabel;
      for (const [k, refs] of skillRefs.entries()) {
        if (!refs.isCombat) continue;
        const active = k === dcKey;
        if (refs.tickInp) refs.tickInp.checked = active;
        refs.row.classList.toggle("is-dc-active", active);
      }
    }
    if (ctrlLvlEl) ctrlLvlEl.textContent = String(lvl);
    syncPsychMeta(item);
    syncCargoDisplay(item, effTotals);
    syncControlDisplay(item, rawTotals, lvl);
    syncHealthDisplay(item, canEditSheet(item));
    refreshZeroDims();
  }

  function ensureHealthBuilt() {
    if (!healthPartsEl || healthPartRefs.size > 0) return;
    healthPartsEl.innerHTML = "";
    const head = document.createElement("div");
    head.className = "shp-row shp-head";
    for (const h of ["Parte", "PV Atual / Máx", "RD Base", "RD Arm.", "RD Total"]) {
      const s = document.createElement("span");
      s.textContent = h;
      head.appendChild(s);
    }
    healthPartsEl.appendChild(head);

    for (const def of HEALTH_PART_DEFS) {
      const row = document.createElement("div");
      row.className = "shp-row";
      const lbl = document.createElement("span");
      lbl.className = "shp-label";
      lbl.textContent = def.label;

      const pvCell = document.createElement("div");
      pvCell.className = "shp-pv-cell";
      const bar = document.createElement("div");
      bar.className = "sheet-vital-bar is-pv shp-bar";
      const fill = document.createElement("div");
      fill.className = "sheet-vital-bar-fill";
      const txt = document.createElement("span");
      txt.className = "sheet-vital-bar-txt";
      bar.append(fill, txt);
      const pvCurInp = makeNumInput(`${def.label} PV Atual`);
      const pvMaxInp = makeNumInput(`${def.label} PV Máx`);
      pvCell.append(pvCurInp, document.createTextNode("/"), pvMaxInp, bar);

      const rdBaseInp = makeNumInput(`${def.label} RD Base`);
      const rdArmEl = document.createElement("span");
      rdArmEl.className = "shp-arm";
      rdArmEl.textContent = "0";
      const rdTotEl = document.createElement("strong");
      rdTotEl.className = "shp-tot";
      rdTotEl.textContent = "0";

      const savePart = () => {
        const item = selectedId ? items[selectedId] : null;
        if (!item || !canEditSheet(item)) return;
        const h = item.health && typeof item.health === "object" ? { ...item.health } : {};
        const parts = h.parts && typeof h.parts === "object" ? { ...h.parts } : {};
        parts[def.key] = {
          pvCur: toInt(pvCurInp.value, 0),
          pvMax: Math.max(0, toInt(pvMaxInp.value, 0)),
          rdBase: toInt(rdBaseInp.value, 0)
        };
        h.parts = parts;
        item.health = h;
        syncHealthDisplay(item, true);
        queueSave({ health: h });
      };
      pvCurInp.addEventListener("input", savePart);
      pvMaxInp.addEventListener("input", savePart);
      rdBaseInp.addEventListener("input", savePart);

      row.append(lbl, pvCell, rdBaseInp, rdArmEl, rdTotEl);
      healthPartsEl.appendChild(row);
      healthPartRefs.set(def.key, { pvCurInp, pvMaxInp, rdBaseInp, rdArmEl, rdTotEl, fill, txt });
    }

    const saveHealthMeta = () => {
      const item = selectedId ? items[selectedId] : null;
      if (!item || !canEditSheet(item)) return;
      const h = item.health && typeof item.health === "object" ? { ...item.health } : {};
      h.rdMod = toInt(shRdModEl?.value, 0);
      h.eqBase = toInt(shEqBaseEl?.value, 0);
      h.eqMod = toInt(shEqModEl?.value, 0);
      h.reach = Math.max(0, toInt(shReachEl?.value, 1));
      h.dmgHeavy = Math.max(0, toInt(shDmgHeavyEl?.value, 0));
      h.dmgExtreme = Math.max(0, toInt(shDmgExtremeEl?.value, 0));
      item.health = h;
      syncHealthDisplay(item, true);
      queueSave({ health: h });
    };
    for (const inp of [shRdModEl, shEqBaseEl, shEqModEl, shReachEl, shDmgHeavyEl, shDmgExtremeEl]) {
      if (inp) inp.addEventListener("input", saveHealthMeta);
    }
  }

  function syncHealthDisplay(item, editable) {
    ensureHealthBuilt();
    const h = item?.health && typeof item.health === "object" ? item.health : {};
    const parts = h.parts && typeof h.parts === "object" ? h.parts : {};
    const rdMod = toInt(h.rdMod, 0);
    const eqSum = item?.equipment
      ? computeEquipmentSummary(item.equipment, toInt(item?.size, 0), Math.max(1, toInt(item?.level, 1)))
      : null;

    // Soma RD de armaduras equipadas por parte do corpo
    const armRdByPart = { head: 0, body: 0, armLeft: 0, armRight: 0, legLeft: 0, legRight: 0 };
    if (Array.isArray(item?.equipment?.items)) {
      for (const eq of item.equipment.items) {
        if (!eq || !eq.equipped || eq.cat !== "armor") continue;
        if (armRdByPart[eq.location] !== undefined) {
          armRdByPart[eq.location] += Math.max(0, toInt(eq.rdCur ?? eq.rdMax, 0));
        }
      }
    }

    for (const def of HEALTH_PART_DEFS) {
      const refs = healthPartRefs.get(def.key);
      if (!refs) continue;
      const p = parts[def.key] || { pvCur: 0, pvMax: 0, rdBase: 0 };
      if (document.activeElement !== refs.pvCurInp) refs.pvCurInp.value = String(toInt(p.pvCur, 0));
      if (document.activeElement !== refs.pvMaxInp) refs.pvMaxInp.value = String(Math.max(0, toInt(p.pvMax, 0)));
      if (document.activeElement !== refs.rdBaseInp) refs.rdBaseInp.value = String(toInt(p.rdBase, 0));
      refs.pvCurInp.disabled = !editable;
      refs.pvMaxInp.disabled = !editable;
      refs.rdBaseInp.disabled = !editable;
      const armRd = armRdByPart[def.key] || 0;
      refs.rdArmEl.textContent = String(armRd);
      refs.rdTotEl.textContent = String(toInt(p.rdBase, 0) + armRd + rdMod);
      const pvMax = Math.max(0, toInt(p.pvMax, 0));
      const pvCur = toInt(p.pvCur, 0);
      const pct = pvMax > 0 ? Math.max(0, Math.min(100, (pvCur / pvMax) * 100)) : 0;
      refs.fill.style.width = `${pct}%`;
      refs.txt.textContent = pvMax > 0 ? `${pvCur}/${pvMax}` : "—";
    }

    const eqBase = toInt(h.eqBase, 0);
    const eqMod = toInt(h.eqMod, 0);
    if (shRdModEl && document.activeElement !== shRdModEl) shRdModEl.value = String(rdMod);
    if (shRdModEl) shRdModEl.disabled = !editable;
    if (shReqForEl) shReqForEl.textContent = String(eqSum ? eqSum.armorReq : 0);
    if (shEqBaseEl && document.activeElement !== shEqBaseEl) shEqBaseEl.value = String(eqBase);
    if (shEqBaseEl) shEqBaseEl.disabled = !editable;
    if (shEqModEl && document.activeElement !== shEqModEl) shEqModEl.value = String(eqMod);
    if (shEqModEl) shEqModEl.disabled = !editable;
    if (shEqTotalEl) shEqTotalEl.textContent = String(eqBase + eqMod);
    const defaultReach = Math.max(1, 1 + Math.max(0, toInt(item?.size, 0)));
    if (shReachEl && document.activeElement !== shReachEl) shReachEl.value = String(h.reach !== undefined ? toInt(h.reach, defaultReach) : defaultReach);
    if (shReachEl) shReachEl.disabled = !editable;
    if (shDmgHeavyEl && document.activeElement !== shDmgHeavyEl) shDmgHeavyEl.value = String(toInt(h.dmgHeavy, 0));
    if (shDmgHeavyEl) shDmgHeavyEl.disabled = !editable;
    if (shDmgExtremeEl && document.activeElement !== shDmgExtremeEl) shDmgExtremeEl.value = String(toInt(h.dmgExtreme, 0));
    if (shDmgExtremeEl) shDmgExtremeEl.disabled = !editable;
  }

  function refreshZeroDims() {
    if (!editorEl) return;
    // Ignora inputs dentro do formulário de novo roll e fora do painel de leitura
    const inputs = editorEl.querySelectorAll(
      ".sheet-num-input, .scc-inp, .scg-inp"
    );
    for (const el of inputs) {
      const v = String(el.value ?? "").trim();
      const isZero = v === "" || v === "0" || Number(v) === 0;
      el.classList.toggle("is-val-zero", isZero);
    }
    const readouts = editorEl.querySelectorAll(
      ".scg-v, .scc-row span:last-child, .sheet-attr-total"
    );
    for (const el of readouts) {
      if (el.querySelector("input, select")) {
        el.classList.remove("is-val-zero");
        continue;
      }
      const txt = String(el.textContent || "").trim();
      const isZero = txt === "0";
      el.classList.toggle("is-val-zero", isZero);
    }
  }

  function ensureAutoLevelRolls(item, lvl) {
    if (!item || !canEditSheet(item)) return false;
    const nextRolls = { ...(item.levelRolls || defaultLevelRolls()) };
    let changed = false;
    const maxLv = Math.min(12, Math.max(1, lvl));
    // Limpa rolagens de níveis acima do nível atual (ex.: voltar de 2 para 1 reseta o 2)
    for (let lv = maxLv + 1; lv <= 12; lv++) {
      const cur = nextRolls[lv];
      if (cur && (toInt(cur.pv, 0) > 0 || toInt(cur.pm, 0) > 0 || toInt(cur.pe, 0) > 0)) {
        nextRolls[lv] = { pv: 0, pm: 0, pe: 0 };
        changed = true;
      }
    }
    // Sorteia automaticamente 1d6 para níveis ativos ainda sem rolagem
    for (let lv = 2; lv <= maxLv; lv++) {
      const cur = nextRolls[lv];
      const hasRolled = cur && (toInt(cur.pv, 0) > 0 || toInt(cur.pm, 0) > 0 || toInt(cur.pe, 0) > 0);
      if (!hasRolled) {
        nextRolls[lv] = {
          pv: Math.floor(Math.random() * 6) + 1,
          pm: Math.floor(Math.random() * 6) + 1,
          pe: Math.floor(Math.random() * 6) + 1
        };
        changed = true;
      }
    }
    if (changed) {
      item.levelRolls = nextRolls;
    }
    return changed;
  }

  function syncControlDisplay(item, totals, lvl) {
    const cc = getControlCalc(item, totals, lvl);
    const { ctrl, tb, pcTotal, pcFromLvl, pcAttrs, pcSizeCost, pcRest, ppTotalWithTal, ppSkills, ppRest, intVal } = cc;

    if (ctrlLvlEl) ctrlLvlEl.textContent = String(pcFromLvl);
    if (pcTotalEl) pcTotalEl.textContent = String(pcTotal);
    if (pcAttrsEl) pcAttrsEl.textContent = String(pcAttrs);
    if (pcSizeEl) pcSizeEl.textContent = String(pcSizeCost);
    if (pcTalNatEl) pcTalNatEl.textContent = String(cc.pcTalNatTotal);
    if (pcTalSobEl) pcTalSobEl.textContent = String(cc.pcTalSobTotal);
    if (pcFalhasEl) pcFalhasEl.textContent = String(cc.pcFalhasTotal);
    if (ppHabEl) ppHabEl.textContent = String(cc.ppHabTotal);
    if (ppHabSobEl) ppHabSobEl.textContent = String(cc.ppHabSobTotal);
    if (ppTecEl) ppTecEl.textContent = String(cc.ppTecTotal);
    if (ppLimFalhaEl) ppLimFalhaEl.textContent = String(toInt(ctrl.limFalha, 0));
    if (pcRestEl) {
      pcRestEl.textContent = String(pcRest);
      pcRestEl.classList.toggle("is-ok", pcRest >= 0);
      pcRestEl.classList.toggle("is-over", pcRest < 0);
    }

    const skillCap = lvl + 3;
    for (const [k, refs] of skillRefs.entries()) {
      const b = toInt(item?.skills?.[k]?.base, 0);
      const overCap = b > skillCap;
      refs.row.classList.toggle("is-over-cap", overCap);
      refs.row.title = overCap ? `Acima do limite de graduações (máx. Nível + 3 = ${skillCap})` : `Máx. graduações no Nível ${lvl}: ${skillCap} (3 PP cada)`;
    }
    for (let i = 0; i < customSkillRefs.length; i++) {
      const b = toInt(item?.customSkills?.[i]?.base, 0);
      const overCap = b > skillCap;
      customSkillRefs[i].row.classList.toggle("is-over-cap", overCap);
      customSkillRefs[i].row.title = overCap ? `Acima do limite de graduações (máx. Nível + 3 = ${skillCap})` : `Máx. graduações no Nível ${lvl}: ${skillCap} (3 PP cada)`;
    }
    if (ppTotalEl) ppTotalEl.textContent = String(ppTotalWithTal);
    if (ppSkillsEl) {
      ppSkillsEl.textContent = String(ppSkills);
      ppSkillsEl.title = `${cc.skillRanks} graduações × 3 PP = ${ppSkills} PP (máx. Nv+3 = ${skillCap} por perícia)`;
    }
    if (ppRestEl) {
      ppRestEl.textContent = String(ppRest);
      ppRestEl.classList.toggle("is-ok", ppRest >= 0);
      ppRestEl.classList.toggle("is-over", ppRest < 0);
    }

    for (const [lv, refs] of levelRollRefs.entries()) {
      const active = lv <= lvl;
      const r = item?.levelRolls?.[lv] || { pv: 0, pm: 0, pe: 0 };
      refs.lvCell.classList.toggle("is-dim", !active);
      refs.lvCell.classList.toggle("is-active", active);
      refs.pvCell.classList.toggle("is-dim", !active);
      refs.pmCell.classList.toggle("is-dim", !active);
      refs.peCell.classList.toggle("is-dim", !active);
      refs.pcCell.classList.toggle("is-dim", !active);
      refs.ppCell.classList.toggle("is-dim", !active);
      refs.pvCell.textContent = active && toInt(r.pv, 0) > 0 ? String(toInt(r.pv, 0)) : "—";
      refs.pmCell.textContent = active && toInt(r.pm, 0) > 0 ? String(toInt(r.pm, 0)) : "—";
      refs.peCell.textContent = active && toInt(r.pe, 0) > 0 ? String(toInt(r.pe, 0)) : "—";
      refs.pcCell.textContent = active ? "+3" : "—";
      const ppLv = 6 + intVal + (lv % 2 === 1 ? 6 : 0);
      refs.ppCell.textContent = active ? `+${ppLv}` : "—";
    }
  }

  function syncCargoDisplay(item, totals) {
    if (!cargoCapEl) return;
    const eqSum = item?.equipment
      ? computeEquipmentSummary(item.equipment, toInt(item?.size, 0), Math.max(1, toInt(item?.level, 1)))
      : null;
    const tb = computeTalentBonuses(item?.talents);
    const str = Math.max(0, totals.for + (eqSum ? eqSum.strBonusCargo : 0) + tb.cargoStr);
    const cap = str * 5;
    const mod = Number(item?.cargo?.mod) || 0;
    const armas = eqSum ? eqSum.armas : (Number(item?.cargo?.armas) || 0);
    const defesas = eqSum ? eqSum.defesas : (Number(item?.cargo?.defesas) || 0);
    const outros = eqSum ? eqSum.outros : (Number(item?.cargo?.outros) || 0);
    const atual = Math.round((mod + armas + defesas + outros) * 100) / 100;
    if (eqSum && cargoOutrosInputEl && document.activeElement !== cargoOutrosInputEl) {
      cargoOutrosInputEl.value = String(eqSum.outros);
    }

    let pen = 0;
    if (atual > cap) {
      pen = str > 0 ? Math.floor((atual - cap - 1) / str) + 1 : 99;
    }

    if (cargoAtualEl) {
      cargoAtualEl.textContent = String(atual);
      cargoAtualEl.classList.toggle("is-over", pen > 0);
    }
    if (cargoArmasEl) cargoArmasEl.textContent = String(armas);
    if (cargoDefesasEl) cargoDefesasEl.textContent = String(defesas);
    cargoCapEl.textContent = `${cap} kg`;

    if (cargoStatusEl) {
      if (pen > 0) {
        cargoStatusEl.textContent = str > 0 ? `Sobrecarga +${pen} · +1 Exaustão` : "Acima da capacidade";
        cargoStatusEl.classList.remove("is-ok");
        cargoStatusEl.classList.add("is-over");
      } else {
        cargoStatusEl.textContent = `Livre: ${Math.round((cap - atual) * 100) / 100} kg`;
        cargoStatusEl.classList.add("is-ok");
        cargoStatusEl.classList.remove("is-over");
      }
      cargoStatusEl.title = "Acima da Carga: Paralisia/Lentidão +1 (e +1 a cada múltiplo de FOR além da Carga) + 1 Exaustão adicional em ações longas.";
    }

    if (cargoTiersEl) {
      cargoTiersEl.innerHTML = "";
      if (str <= 0) {
        const p = document.createElement("span");
        p.className = `sct-pill${atual > 0 ? " is-active-over" : " is-active"}`;
        p.textContent = "FOR 0: 0 kg";
        cargoTiersEl.appendChild(p);
        return;
      }
      const p0 = document.createElement("span");
      p0.className = `sct-pill${pen === 0 ? " is-active" : ""}`;
      p0.textContent = `≤${cap}kg OK`;
      cargoTiersEl.appendChild(p0);
      for (let t = 1; t <= 4; t++) {
        const lo = cap + (t - 1) * str + 1;
        const hi = cap + t * str;
        const p = document.createElement("span");
        const isAct = pen === t || (t === 4 && pen >= 4);
        p.className = `sct-pill${isAct ? " is-active-over" : ""}`;
        p.textContent = t === 4 ? `${lo}+ (+4)` : `${lo}–${hi} (+${t})`;
        cargoTiersEl.appendChild(p);
      }
    }
  }

  function syncAttrValues(item, editable) {
    for (const def of BASE_ATTR_DEFS) {
      const refs = baseRefs.get(def.key);
      if (!refs) continue;
      const r = getAttrRow(item, def.key);
      if (document.activeElement !== refs.baseInp) refs.baseInp.value = String(r.base);
      if (document.activeElement !== refs.mod1Inp) refs.mod1Inp.value = String(r.mod1);
      if (document.activeElement !== refs.mod2Inp) refs.mod2Inp.value = String(r.mod2);
      refs.baseInp.disabled = !editable;
      refs.mod1Inp.disabled = !editable;
      refs.mod2Inp.disabled = !editable;
    }
    for (const def of DERIVED_ATTR_DEFS) {
      const refs = derivedRefs.get(def.key);
      if (!refs) continue;
      const modVal = toInt(item?.derivedMods?.[def.key], 0);
      if (document.activeElement !== refs.modInp) refs.modInp.value = String(modVal);
      refs.modInp.disabled = !editable;
    }
    for (const [key, refs] of vitalRefs.entries()) {
      const modVal = toInt(item?.derivedMods?.[key], 0);
      if (document.activeElement !== refs.modInp) refs.modInp.value = String(modVal);
      refs.modInp.disabled = !editable;
      refs.condSel.disabled = !editable;
    }
    if (dcRef) {
      for (const [, refs] of skillRefs.entries()) {
        if (refs.tickInp) refs.tickInp.disabled = !editable;
      }
    }
    for (const [k, inp] of psychRefs.entries()) {
      const v = toInt(item?.psychAttrs?.[k], 0);
      if (document.activeElement !== inp) inp.value = String(v);
      inp.disabled = !editable;
    }
    for (const [k, refs] of skillRefs.entries()) {
      const sk = item?.skills?.[k] || { base: 0, mod: 0 };
      const b = toInt(sk.base, 0);
      const m = toInt(sk.mod, 0);
      const tot = b + m;
      if (document.activeElement !== refs.baseInp) refs.baseInp.value = String(b);
      if (document.activeElement !== refs.modInp) refs.modInp.value = String(m);
      refs.baseInp.disabled = !editable;
      refs.modInp.disabled = !editable;
      refs.totalEl.textContent = String(tot);
      refs.row.classList.toggle("is-zero", tot === 0);
    }
    if (professionSubInput) {
      if (document.activeElement !== professionSubInput) professionSubInput.value = item?.professionName || "";
      professionSubInput.disabled = !editable;
    }
    for (let i = 0; i < customSkillRefs.length; i++) {
      const refs = customSkillRefs[i];
      const cs = (Array.isArray(item?.customSkills) && item.customSkills[i]) || { name: "", base: 0, mod: 0 };
      const b = toInt(cs.base, 0);
      const m = toInt(cs.mod, 0);
      const tot = b + m;
      if (document.activeElement !== refs.nameInp) refs.nameInp.value = cs.name || "";
      if (document.activeElement !== refs.baseInp) refs.baseInp.value = String(b);
      if (document.activeElement !== refs.modInp) refs.modInp.value = String(m);
      refs.nameInp.disabled = !editable;
      refs.baseInp.disabled = !editable;
      refs.modInp.disabled = !editable;
      refs.totalEl.textContent = String(tot);
      refs.row.classList.toggle("is-zero", tot === 0);
    }
    for (const [k, refs] of statusCondRefs.entries()) {
      const v = toInt(item?.statusConditions?.[k], 0);
      if (document.activeElement !== refs.inp) refs.inp.value = String(v);
      refs.inp.disabled = !editable;
      refs.row.classList.toggle("is-zero", v === 0);
    }
    if (cargoModInputEl) {
      if (document.activeElement !== cargoModInputEl) cargoModInputEl.value = String(Number(item?.cargo?.mod) || 0);
      cargoModInputEl.disabled = !editable;
    }
    if (cargoOutrosInputEl) {
      if (document.activeElement !== cargoOutrosInputEl) cargoOutrosInputEl.value = String(Number(item?.cargo?.outros) || 0);
      cargoOutrosInputEl.disabled = !editable;
    }
    const ctrl = { ...defaultControl(), ...(item?.control || {}) };
    if (pcBaseEl) { pcBaseEl.value = String(toInt(ctrl.pcBase, 10)); pcBaseEl.disabled = !editable; }
    if (ppExtraEl) { if (document.activeElement !== ppExtraEl) ppExtraEl.value = String(toInt(ctrl.ppExtra, 0)); ppExtraEl.disabled = !editable; }
    if (ppImunEl) { ppImunEl.checked = Boolean(ctrl.imunPvBaixo); ppImunEl.disabled = !editable; }
    const curLvl = Math.max(1, toInt(item?.level, 1));
    if (ensureAutoLevelRolls(item, curLvl)) {
      queueSave({ levelRolls: item.levelRolls });
    }
    recalcAllDisplayedTotals(item);
    renderSheetRolls(item, editable);
  }

  function formatSheetRollMeta(r) {
    const parts = [r.formula || "—"];
    const rType = ["line", "cone", "self", "wall"].includes(r.rangeType) ? r.rangeType : "circle";
    const typeNames = { circle: "Circ.", line: "Linha", cone: "Cone", self: "Self", wall: "Wall" };
    if (rType === "self") parts.push("Self");
    else if (Number(r.range) > 0) parts.push(`${r.range}t ${typeNames[rType]}`);
    if (r.vfx) parts.push(r.vfxDur > 0 ? `VFX:${r.vfx}(${r.vfxDur}r)` : `VFX:${r.vfx}`);
    if (Number(r.costPm) > 0) parts.push(`PM-${r.costPm}`);
    if (Number(r.costPe) > 0) parts.push(`PE-${r.costPe}`);
    if (Number(r.costDc) > 0) parts.push(`DC-${r.costDc}`);
    const pa = r.costPa !== undefined ? Math.max(0, Number(r.costPa) || 0) : 1;
    if (pa > 0) parts.push(`PA-${pa}`);
    return parts.join(" · ");
  }

  function openSheetRollForm(existingId = null, existingRoll = null) {
    if (!rollFormEl) return;
    editingSheetRollId = existingId;
    if (srTitleEl) srTitleEl.value = existingRoll?.title || "";
    if (srFormulaEl) srFormulaEl.value = existingRoll?.formula || "2d10";
    if (srRangeEl) srRangeEl.value = String(existingRoll?.range ?? 1);
    if (srRangeTypeEl) srRangeTypeEl.value = ["line", "cone", "self", "wall"].includes(existingRoll?.rangeType) ? existingRoll.rangeType : "circle";
    if (srVfxEl) srVfxEl.value = String(existingRoll?.vfx || "");
    if (srVfxDurEl) srVfxDurEl.value = String(existingRoll?.vfxDur ?? 0);
    if (srPmEl) srPmEl.value = String(existingRoll?.costPm ?? 0);
    if (srPeEl) srPeEl.value = String(existingRoll?.costPe ?? 0);
    if (srDcEl) srDcEl.value = String(existingRoll?.costDc ?? 1);
    if (srPaEl) srPaEl.value = String(existingRoll?.costPa ?? 1);
    rollFormEl.hidden = false;
    if (srTitleEl) srTitleEl.focus();
  }

  function renderSheetRolls(item, editable) {
    if (rollAddBtnEl) rollAddBtnEl.hidden = !editable;
    if (!editable && rollFormEl) {
      rollFormEl.hidden = true;
      editingSheetRollId = null;
    }
    if (!rollsListEl) return;
    rollsListEl.textContent = "";
    const rollsObj = item && item.rolls && typeof item.rolls === "object" ? item.rolls : {};
    const list = Object.entries(rollsObj)
      .filter(([, r]) => r && r.title && r.formula)
      .map(([id, r]) => ({ id, ...r }))
      .sort((a, b) => String(a.title).localeCompare(String(b.title), "pt-BR"));
    if (list.length === 0) {
      const empty = document.createElement("span");
      empty.className = "sheet-rolls-empty";
      empty.textContent = editable
        ? "Nenhum roll criado ainda. Clique em + Novo Roll para adicionar (será listado no token do tabuleiro)."
        : "Nenhum roll cadastrado nesta ficha.";
      rollsListEl.appendChild(empty);
      return;
    }
    for (const r of list) {
      const chip = document.createElement("div");
      chip.className = "sheet-roll-chip";
      const main = document.createElement("div");
      main.className = "sheet-roll-chip-main";
      const title = document.createElement("span");
      title.className = "sheet-roll-chip-title";
      title.textContent = r.title;
      const meta = document.createElement("span");
      meta.className = "sheet-roll-chip-meta";
      meta.textContent = formatSheetRollMeta(r);
      main.append(title, meta);
      chip.appendChild(main);
      if (editable) {
        const acts = document.createElement("div");
        acts.className = "sheet-roll-chip-acts";
        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "btn btn-ghost sheets-mini-btn";
        editBtn.textContent = "✎";
        editBtn.title = "Editar roll";
        editBtn.addEventListener("click", () => openSheetRollForm(r.id, r));
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn btn-ghost sheets-mini-btn ctx-danger";
        delBtn.textContent = "×";
        delBtn.title = "Excluir roll";
        delBtn.addEventListener("click", () => {
          const cur = selectedId ? items[selectedId] : null;
          if (!cur || !canEditSheet(cur)) return;
          const nextRolls = { ...(cur.rolls || {}) };
          delete nextRolls[r.id];
          cur.rolls = nextRolls;
          const { db } = getContext();
          if (db) {
            remove(ref(db, getRoomPath(`items/${selectedId}/rolls/${r.id}`))).catch(() => {});
          }
          emitSheetSync(selectedId, cur);
          renderSheetRolls(cur, canEditSheet(cur));
        });
        acts.append(editBtn, delBtn);
        chip.appendChild(acts);
      }
      rollsListEl.appendChild(chip);
    }
  }

  function makeIconBtn(label, title, onClick, extraClass = "") {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `sheets-icon-btn ${extraClass}`.trim();
    b.textContent = label;
    b.title = title;
    b.addEventListener("click", (ev) => {
      ev.stopPropagation();
      onClick();
    });
    return b;
  }

  function renderTree() {
    if (!sidebarListEl) return;
    const { isGm } = getContext();
    const q = searchQuery.trim().toLowerCase();
    const allFolders = getAllFolders();
    const allItems = Object.entries(items)
      .map(([id, val]) => ({ ...val, id }))
      .filter((it) => canSeeSheet(it))
      .filter((it) => !q || String(it.name || "").toLowerCase().includes(q))
      .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));

    sidebarListEl.innerHTML = "";

    const renderFolderNode = (folder, depth = 0) => {
      const isHiddenEff = isFolderHiddenById(folder.id);
      if (!isGm && isHiddenEff) {
        // Ainda permite mostrar se o jogador for dono de alguma ficha lá dentro
        const hasOwned = allItems.some((it) => it.folderId === folder.id);
        if (!hasOwned) return;
      }

      const childrenFolders = allFolders.filter((cf) => cf.parentId === folder.id);
      const folderItems = allItems.filter((it) => (it.folderId || "players") === folder.id);
      if (q && folderItems.length === 0 && childrenFolders.length === 0) return;

      const wrap = document.createElement("div");
      wrap.className = "sheets-folder-group";

      const head = document.createElement("div");
      head.className = `sheets-folder-row${isHiddenEff ? " is-hidden-item" : ""}`;
      head.style.paddingLeft = `${6 + depth * 12}px`;

      const collapsed = collapsedFolders.has(folder.id);
      const caret = document.createElement("span");
      caret.className = "sheets-caret";
      caret.textContent = collapsed ? "▸" : "▾";
      head.appendChild(caret);

      const title = document.createElement("span");
      title.className = "sheets-folder-name";
      title.textContent = `${folder.name} (${folderItems.length})`;
      head.appendChild(title);

      if (isGm) {
        const actions = document.createElement("span");
        actions.className = "sheets-row-actions";
        actions.appendChild(
          makeIconBtn(
            folder.hidden ? "🙈" : "👁",
            folder.hidden ? "Mostrar pasta aos jogadores" : "Ocultar pasta dos jogadores",
            () => toggleFolderHidden(folder.id)
          )
        );
        actions.appendChild(
          makeIconBtn("⤓", "Exportar pasta como pacote (.json)", () => {
            const folderSheets = Object.values(items).filter((s) => s && (s.folderId || "players") === folder.id);
            if (!exportFolderJson(folder.name, folderSheets)) {
              window.alert("Esta pasta está vazia (nenhuma ficha para exportar).");
            }
          })
        );
        if (!DEFAULT_FOLDER_IDS.has(folder.id)) {
          actions.appendChild(
            makeIconBtn("✎", "Renomear pasta", () => renameFolder(folder.id, folder.name))
          );
          actions.appendChild(
            makeIconBtn("×", "Remover pasta", () => deleteFolder(folder.id))
          );
        }
        head.appendChild(actions);
      }

      head.addEventListener("click", () => {
        if (collapsedFolders.has(folder.id)) collapsedFolders.delete(folder.id);
        else collapsedFolders.add(folder.id);
        renderTree();
      });

      wrap.appendChild(head);

      if (!collapsed) {
        for (const cf of childrenFolders) {
          renderFolderNode(cf, depth + 1);
        }
        for (const item of folderItems) {
          const row = document.createElement("div");
          const itemHidden = Boolean(item.hidden) || isHiddenEff;
          row.className = `sheets-item-row${item.id === selectedId ? " is-selected" : ""}${itemHidden ? " is-hidden-item" : ""}`;
          row.style.paddingLeft = `${18 + depth * 12}px`;

          const badge = document.createElement("span");
          const tInfo = SHEET_TYPES[item.type] || SHEET_TYPES.player;
          badge.className = `sheets-type-badge is-${item.type || "player"}`;
          badge.textContent = tInfo.label;
          row.appendChild(badge);

          if (item.type === "player" && item.isMain) {
            const star = document.createElement("span");
            star.className = "sheets-main-star";
            star.textContent = "★";
            star.title = "Ficha Principal (Main)";
            row.appendChild(star);
          }

          const nm = document.createElement("span");
          nm.className = "sheets-item-name";
          nm.textContent = item.name || "Nova Ficha";
          row.appendChild(nm);

          if (canEditSheet(item)) {
            const acts = document.createElement("span");
            acts.className = "sheets-row-actions";
            acts.appendChild(
              makeIconBtn(
                item.hidden ? "🙈" : "👁",
                item.hidden ? "Mostrar ficha aos outros jogadores" : "Ocultar ficha dos outros jogadores",
                () => toggleSheetHidden(item.id)
              )
            );
            row.appendChild(acts);
          }

          row.addEventListener("click", () => {
            selectedId = item.id;
            renderTree();
            renderEditor();
          });

          wrap.appendChild(row);
        }
      }

      sidebarListEl.appendChild(wrap);
    };

    for (const rootFolder of allFolders.filter((f) => !f.parentId)) {
      renderFolderNode(rootFolder, 0);
    }
  }

  function createFolder() {
    const { isGm, db } = getContext();
    if (!isGm) return;
    const raw = window.prompt("Nome da nova pasta de fichas:");
    const name = String(raw || "").trim().slice(0, 32);
    if (!name) return;
    const id = uid("fld");
    const entry = { name, parentId: "", order: 20, hidden: false };
    folders[id] = entry;
    if (db) set(ref(db, getRoomPath(`folders/${id}`)), entry).catch(() => {});
    renderTree();
    renderEditor();
  }

  function renameFolder(id, curName) {
    const { isGm, db } = getContext();
    if (!isGm || !folders[id]) return;
    const raw = window.prompt("Novo nome da pasta:", curName);
    const name = String(raw || "").trim().slice(0, 32);
    if (!name) return;
    folders[id] = { ...folders[id], name };
    if (db) update(ref(db, getRoomPath(`folders/${id}`)), { name }).catch(() => {});
    renderTree();
    renderEditor();
  }

  function toggleFolderHidden(id) {
    const { isGm, db } = getContext();
    if (!isGm) return;
    const f = getFolderById(id);
    if (!f) return;
    const nextHidden = !f.hidden;
    folders[id] = {
      name: f.name,
      parentId: f.parentId || "",
      order: Number(f.order) || 0,
      hidden: nextHidden
    };
    if (db) set(ref(db, getRoomPath(`folders/${id}`)), folders[id]).catch(() => {});
    renderTree();
    renderEditor();
  }

  function deleteFolder(id) {
    const { isGm, db } = getContext();
    if (!isGm || DEFAULT_FOLDER_IDS.has(id)) return;
    if (!window.confirm("Remover esta pasta? As fichas dentro dela irão para 'Jogadores'.")) return;
    delete folders[id];
    if (db) remove(ref(db, getRoomPath(`folders/${id}`))).catch(() => {});
    for (const [sid, s] of Object.entries(items)) {
      if (s && s.folderId === id) {
        s.folderId = "players";
        if (db) update(ref(db, getRoomPath(`items/${sid}`)), { folderId: "players" }).catch(() => {});
      }
    }
    renderTree();
    renderEditor();
  }

  function emitSheetSync(id, item, isInitialLoad = false) {
    const { onSheetSync } = getContext();
    if (typeof onSheetSync === "function" && id && item) {
      onSheetSync(id, item, computeSheetStats(item), isInitialLoad);
    }
  }

  function createSheet() {
    const { db, isGm, authorId, authorName } = getContext();
    const id = uid("sh");
    const defaultType = isGm ? "npc" : "player";
    const defaultFolder = isGm ? "npcs" : "players";
    const hasMainAlready = !isGm && Object.values(items).some(
      (s) => s && s.type === "player" && s.ownerId === authorId && s.isMain === true
    );
    const entry = {
      name: "Nova Ficha",
      type: defaultType,
      folderId: defaultFolder,
      ownerId: authorId || "",
      ownerName: authorName || "Jogador",
      isMain: !isGm && !hasMainAlready,
      hidden: false,
      level: 1,
      xp: 0,
      playerName: authorName || "Jogador",
      size: 0,
      gender: "",
      age: "",
      description: "",
      attrs: defaultAttrs(),
      derivedMods: defaultDerivedMods(),
      conditions: defaultConditions(),
      psychAttrs: defaultPsychAttrs(),
      skills: defaultSkills(),
      customSkills: defaultCustomSkills(),
      statusConditions: defaultStatusConditions(),
      cargo: { mod: 0, armas: 0, defesas: 0, outros: 0 },
      control: defaultControl(),
      levelRolls: defaultLevelRolls(),
      dcSkillKey: "armas_brancas",
      professionName: "",
      notes: "",
      updatedAt: Date.now()
    };
    items[id] = entry;
    selectedId = id;
    if (db) set(ref(db, getRoomPath(`items/${id}`)), entry).catch(() => {});
    emitSheetSync(id, entry);
    renderTree();
    renderEditor();
    if (nameInputEl) {
      nameInputEl.focus();
      nameInputEl.select();
    }
  }

  function toggleSheetHidden(id) {
    const item = items[id];
    if (!item || !canEditSheet(item)) return;
    const { db } = getContext();
    const nextHidden = !item.hidden;
    item.hidden = nextHidden;
    if (db) update(ref(db, getRoomPath(`items/${id}`)), { hidden: nextHidden, updatedAt: Date.now() }).catch(() => {});
    emitSheetSync(id, item);
    renderTree();
    renderEditor();
  }

  function setSheetAsMain(id) {
    const item = items[id];
    if (!item || !canEditSheet(item) || !item.ownerId || item.type !== "player") return;
    const { db } = getContext();
    const ownerId = item.ownerId;
    for (const [sid, s] of Object.entries(items)) {
      if (!s || s.ownerId !== ownerId || s.type !== "player") continue;
      const shouldBeMain = sid === id;
      if (Boolean(s.isMain) !== shouldBeMain) {
        s.isMain = shouldBeMain;
        if (db) update(ref(db, getRoomPath(`items/${sid}`)), { isMain: shouldBeMain, updatedAt: Date.now() }).catch(() => {});
        emitSheetSync(sid, s);
      }
    }
    renderTree();
    renderEditor();
  }

  function deleteSheet(id) {
    const item = items[id];
    if (!item || !canEditSheet(item)) return;
    if (!window.confirm(`Excluir a ficha "${item.name || "Nova Ficha"}"?`)) return;
    const { db, onSheetDelete } = getContext();
    delete items[id];
    if (selectedId === id) selectedId = "";
    if (db) remove(ref(db, getRoomPath(`items/${id}`))).catch(() => {});
    if (typeof onSheetDelete === "function") onSheetDelete(id);
    renderTree();
    renderEditor();
  }

  function queueSave(patch) {
    const item = selectedId ? items[selectedId] : null;
    if (!item || !canEditSheet(item)) return;
    const targetId = selectedId;
    Object.assign(item, patch, { updatedAt: Date.now() });
    if (statusEl) statusEl.textContent = "Salvando...";
    renderTree();
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const { db } = getContext();
      if (db && targetId && items[targetId]) {
        update(ref(db, getRoomPath(`items/${targetId}`)), {
          ...patch,
          updatedAt: Date.now()
        }).catch(() => {});
      }
      if (targetId && items[targetId]) emitSheetSync(targetId, items[targetId]);
      if (statusEl) statusEl.textContent = "Salvo";
    }, 280);
  }

  if (addFolderBtn) addFolderBtn.addEventListener("click", createFolder);
  if (addSheetBtn) addSheetBtn.addEventListener("click", createSheet);
  if (searchInputEl) {
    searchInputEl.addEventListener("input", () => {
      searchQuery = searchInputEl.value;
      renderTree();
    });
  }
  if (nameInputEl) {
    nameInputEl.addEventListener("input", () => {
      queueSave({ name: nameInputEl.value.trim().slice(0, 48) || "Sem nome" });
    });
  }
  if (typeSelectEl) {
    typeSelectEl.addEventListener("change", () => {
      queueSave({ type: typeSelectEl.value });
      renderEditor();
    });
  }
  if (folderSelectEl) {
    folderSelectEl.addEventListener("change", () => {
      queueSave({ folderId: folderSelectEl.value });
      renderEditor();
    });
  }
  if (visBtnEl) {
    visBtnEl.addEventListener("click", () => {
      if (selectedId) toggleSheetHidden(selectedId);
    });
  }
  if (mainBtnEl) {
    mainBtnEl.addEventListener("click", () => {
      if (selectedId) setSheetAsMain(selectedId);
    });
  }
  if (ownerSelectEl) {
    ownerSelectEl.addEventListener("change", () => {
      const { isGm, db } = getContext();
      const item = selectedId ? items[selectedId] : null;
      if (!isGm || !item) return;
      const opt = ownerSelectEl.selectedOptions[0];
      const nextOwnerId = ownerSelectEl.value || "";
      const nextOwnerName = nextOwnerId ? (opt?.dataset?.name || opt?.textContent || "Jogador") : "";
      item.ownerId = nextOwnerId;
      item.ownerName = nextOwnerName;
      // Se o novo dono ainda não tiver nenhuma ficha Main e esta for de jogador, já marca como Main
      if (nextOwnerId && item.type === "player") {
        const hasOtherMain = Object.entries(items).some(
          ([sid, s]) => sid !== selectedId && s && s.ownerId === nextOwnerId && s.type === "player" && s.isMain === true
        );
        if (!hasOtherMain) item.isMain = true;
      }
      if (db) {
        update(ref(db, getRoomPath(`items/${selectedId}`)), {
          ownerId: nextOwnerId,
          ownerName: nextOwnerName,
          isMain: Boolean(item.isMain),
          updatedAt: Date.now()
        }).catch(() => {});
      }
      emitSheetSync(selectedId, item);
      renderTree();
      renderEditor();
    });
  }
  if (deleteBtnEl) {
    deleteBtnEl.addEventListener("click", () => {
      if (selectedId) deleteSheet(selectedId);
    });
  }
  if (notesInputEl) {
    notesInputEl.addEventListener("input", () => {
      queueSave({ notes: notesInputEl.value.slice(0, 4000) });
    });
  }
  if (levelInputEl) {
    levelInputEl.addEventListener("input", () => {
      const item = selectedId ? items[selectedId] : null;
      if (!item || !canEditSheet(item)) return;
      const lvl = Math.max(1, Math.min(99, toInt(levelInputEl.value, 1)));
      item.level = lvl;
      const rolled = ensureAutoLevelRolls(item, lvl);
      syncXpDisplay(item);
      recalcAllDisplayedTotals(item);
      queueSave(rolled ? { level: lvl, levelRolls: item.levelRolls } : { level: lvl });
    });
  }
  if (xpInputEl) {
    xpInputEl.addEventListener("input", () => {
      const item = selectedId ? items[selectedId] : null;
      if (!item || !canEditSheet(item)) return;
      const xp = Math.max(0, toInt(xpInputEl.value, 0));
      item.xp = xp;
      syncXpDisplay(item);
      queueSave({ xp });
    });
  }
  if (sizeInputEl) {
    sizeInputEl.addEventListener("change", () => {
      const item = selectedId ? items[selectedId] : null;
      if (!item || !canEditSheet(item)) return;
      const sz = Math.max(-3, Math.min(10, toInt(sizeInputEl.value, 0)));
      item.size = sz;
      recalcAllDisplayedTotals(item);
      queueSave({ size: sz });
    });
  }
  if (genderInputEl) {
    genderInputEl.addEventListener("input", () => {
      queueSave({ gender: genderInputEl.value.slice(0, 24) });
    });
  }
  if (ageInputEl) {
    ageInputEl.addEventListener("input", () => {
      queueSave({ age: ageInputEl.value.slice(0, 16) });
    });
  }
  if (descInputEl) {
    descInputEl.addEventListener("input", () => {
      queueSave({ description: descInputEl.value.slice(0, 600) });
    });
  }
  const onCargoChange = () => {
    const item = selectedId ? items[selectedId] : null;
    if (!item || !canEditSheet(item)) return;
    const nextCargo = {
      mod: Number(cargoModInputEl?.value) || 0,
      armas: Number(item?.cargo?.armas) || 0,
      defesas: Number(item?.cargo?.defesas) || 0,
      outros: Number(cargoOutrosInputEl?.value) || 0
    };
    item.cargo = nextCargo;
    syncCargoDisplay(item, getBaseTotals(item));
    queueSave({ cargo: nextCargo });
  };
  if (cargoModInputEl) cargoModInputEl.addEventListener("input", onCargoChange);
  if (cargoOutrosInputEl) cargoOutrosInputEl.addEventListener("input", onCargoChange);
  if (editorEl) {
    editorEl.addEventListener("input", (ev) => {
      const t = ev.target;
      if (!t || !t.matches?.(".sheet-num-input, .scc-inp, .scg-inp")) return;
      const v = String(t.value ?? "").trim();
      t.classList.toggle("is-val-zero", v === "" || v === "0" || Number(v) === 0);
    });
  }

  const onControlChange = () => {
    const item = selectedId ? items[selectedId] : null;
    if (!item || !canEditSheet(item)) return;
    const prevCtrl = { ...defaultControl(), ...(item?.control || {}) };
    const nextCtrl = {
      ...prevCtrl,
      pcBase: Math.max(0, toInt(pcBaseEl?.value, 10)),
      ppExtra: toInt(ppExtraEl?.value, 0),
      imunPvBaixo: Boolean(ppImunEl?.checked)
    };
    item.control = nextCtrl;
    syncControlDisplay(item, getBaseTotals(item), Math.max(1, toInt(item.level, 1)));
    queueSave({ control: nextCtrl });
  };
  for (const el of [pcBaseEl, ppExtraEl]) {
    if (el) el.addEventListener(el === pcBaseEl ? "change" : "input", onControlChange);
  }
  if (ppImunEl) ppImunEl.addEventListener("change", onControlChange);

  if (rollAddBtnEl) {
    rollAddBtnEl.addEventListener("click", () => {
      const item = selectedId ? items[selectedId] : null;
      if (!item || !canEditSheet(item)) return;
      openSheetRollForm(null, null);
    });
  }
  if (srCancelBtnEl) {
    srCancelBtnEl.addEventListener("click", () => {
      if (rollFormEl) rollFormEl.hidden = true;
      editingSheetRollId = null;
    });
  }
  if (rollFormEl) {
    rollFormEl.addEventListener("submit", (event) => {
      event.preventDefault();
      const item = selectedId ? items[selectedId] : null;
      if (!item || !canEditSheet(item)) return;
      const title = String(srTitleEl?.value || "").trim().slice(0, 32);
      const formula = String(srFormulaEl?.value || "").trim().slice(0, 60);
      if (!title || !formula) return;
      const range = Math.max(0, Math.min(40, Math.round(Number(srRangeEl?.value) || 0)));
      const rangeType = srRangeTypeEl && ["line", "cone", "self", "wall"].includes(srRangeTypeEl.value)
        ? srRangeTypeEl.value
        : "circle";
      const vfx = String(srVfxEl?.value || "");
      const vfxDur = Math.max(0, Math.min(20, Math.round(Number(srVfxDurEl?.value) || 0)));
      const costPm = Math.max(0, Math.min(999, Math.round(Number(srPmEl?.value) || 0)));
      const costPe = Math.max(0, Math.min(999, Math.round(Number(srPeEl?.value) || 0)));
      const costDc = Math.max(0, Math.min(999, Math.round(Number(srDcEl?.value) || 0)));
      const costPa = Math.max(0, Math.min(10, Math.round(Number(srPaEl?.value) || 0)));
      const payload = { title, formula, range, rangeType, vfx, vfxDur, costPm, costPe, costDc, costPa };
      const rid = editingSheetRollId || uid("rol");
      const nextRolls = { ...(item.rolls || {}), [rid]: payload };
      item.rolls = nextRolls;
      const { db } = getContext();
      if (db) {
        set(ref(db, getRoomPath(`items/${selectedId}/rolls/${rid}`)), payload).catch(() => {});
      }
      emitSheetSync(selectedId, item);
      rollFormEl.hidden = true;
      editingSheetRollId = null;
      renderSheetRolls(item, canEditSheet(item));
    });
  }

  function applyBarsToSheetConditions(id, bars) {
    const item = id ? items[id] : null;
    if (!item || !bars) return;
    const prev = { ...defaultConditions(), ...(item.conditions || {}) };
    const next = {
      pv: Number(bars.pvMax) > 0 ? calcConditionStage(bars.pvCur, bars.pvMax) : prev.pv,
      pm: Number(bars.pmMax) > 0 ? calcConditionStage(bars.pmCur, bars.pmMax) : prev.pm,
      pe: Number(bars.peMax) > 0 ? calcConditionStage(bars.peCur, bars.peMax) : prev.pe
    };
    const nextBars = {
      pvCur: Math.round(Number(bars.pvCur) || 0),
      pvMax: Math.max(0, Math.round(Number(bars.pvMax) || 0)),
      pmCur: Math.round(Number(bars.pmCur) || 0),
      pmMax: Math.max(0, Math.round(Number(bars.pmMax) || 0)),
      peCur: Math.round(Number(bars.peCur) || 0),
      peMax: Math.max(0, Math.round(Number(bars.peMax) || 0))
    };
    const prevB = item.currentBars || {};
    const barsChanged =
      prevB.pvCur !== nextBars.pvCur || prevB.pvMax !== nextBars.pvMax ||
      prevB.pmCur !== nextBars.pmCur || prevB.pmMax !== nextBars.pmMax ||
      prevB.peCur !== nextBars.peCur || prevB.peMax !== nextBars.peMax;
    const changed = prev.pv !== next.pv || prev.pm !== next.pm || prev.pe !== next.pe;
    if (changed || barsChanged) {
      item.conditions = next;
      item.currentBars = nextBars;
      const { db } = getContext();
      if (db) {
        const patch = { updatedAt: Date.now() };
        if (changed) patch.conditions = next;
        if (barsChanged) patch.currentBars = nextBars;
        update(ref(db, getRoomPath(`items/${id}`)), patch).catch(() => {});
      }
    }
    if (selectedId === id) {
      recalcAllDisplayedTotals(item);
    }
  }

  function syncVitalsToSheet(sheetId, bars) {
    if (!sheetId || !bars) return;
    applyBarsToSheetConditions(sheetId, bars);
  }

  function syncVitalsForOwner(ownerId, bars) {
    if (!ownerId || !bars) return;
    const ownedPlayerSheets = Object.entries(items).filter(
      ([, s]) => s && s.type === "player" && s.ownerId === ownerId
    );
    const mainSheets = ownedPlayerSheets.filter(([, s]) => s.isMain === true);
    const targets = mainSheets.length > 0 ? mainSheets : (ownedPlayerSheets.length === 1 ? ownedPlayerSheets : []);
    for (const [sid] of targets) {
      applyBarsToSheetConditions(sid, bars);
    }
  }

  const sheetGenModal = createSheetGeneratorModal({
    getFolders: () => getAllFolders(),
    onGenerate: (entry) => {
      const { db, isGm } = getContext();
      if (!isGm || !entry) return;
      const id = uid("sh");
      items[id] = entry;
      selectedId = id;
      if (db) {
        set(ref(db, getRoomPath(`items/${id}`)), entry).catch(() => {});
      }
      emitSheetSync(id, entry);
      renderTree();
      renderEditor();
    }
  });

  if (genSheetBtn) {
    genSheetBtn.addEventListener("click", () => {
      const { isGm } = getContext();
      if (!isGm) return;
      sheetGenModal.open();
    });
  }
  if (exportSheetBtn) {
    exportSheetBtn.addEventListener("click", () => {
      const { isGm } = getContext();
      const item = selectedId ? items[selectedId] : null;
      if (!isGm || !item) return;
      exportSheetJson(item);
    });
  }
  if (importSheetBtn && importSheetFileEl) {
    importSheetBtn.addEventListener("click", () => {
      const { isGm } = getContext();
      if (!isGm) return;
      importSheetFileEl.value = "";
      importSheetFileEl.click();
    });
    importSheetFileEl.addEventListener("change", () => {
      const { isGm, db, authorId, authorName } = getContext();
      if (!isGm) return;
      const file = importSheetFileEl.files && importSheetFileEl.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = parseImportJsonText(String(reader.result || ""));
          let targetFolderId = "";
          if (parsed.kind === "pack") {
            const existingF = getAllFolders().find((f) => f.name.toLowerCase() === parsed.folderName.toLowerCase());
            if (existingF) {
              targetFolderId = existingF.id;
            } else {
              targetFolderId = uid("fld");
              const fEntry = { name: parsed.folderName, parentId: "", order: 20, hidden: false };
              folders[targetFolderId] = fEntry;
              if (db) set(ref(db, getRoomPath(`folders/${targetFolderId}`)), fEntry).catch(() => {});
            }
          }
          let lastId = "";
          for (const sh of parsed.sheets) {
            const id = uid("sh");
            const entry = {
              ...sh,
              folderId: targetFolderId || sh.folderId || (sh.type === "player" ? "players" : sh.type === "enemy" ? "enemies" : "npcs"),
              ownerId: authorId || "",
              ownerName: authorName || "GM",
              updatedAt: Date.now()
            };
            items[id] = entry;
            if (db) set(ref(db, getRoomPath(`items/${id}`)), entry).catch(() => {});
            emitSheetSync(id, entry);
            lastId = id;
          }
          if (lastId) selectedId = lastId;
          renderTree();
          renderEditor();
        } catch (err) {
          window.alert(`Erro ao importar JSON: ${err?.message || "arquivo inválido."}`);
        }
      };
      reader.readAsText(file, "utf-8");
    });
  }

  let skillInfoModalEl = null;
  function openSkillInfoModal(skillKey, fallbackName) {
    if (!skillInfoModalEl) {
      skillInfoModalEl = document.createElement("div");
      skillInfoModalEl.id = "skill-info-modal";
      skillInfoModalEl.className = "modal-backdrop";
      skillInfoModalEl.hidden = true;
      const card = document.createElement("div");
      card.className = "modal-card skill-info-card";
      card.setAttribute("role", "dialog");
      card.setAttribute("aria-modal", "true");
      const head = document.createElement("div");
      head.className = "modal-header";
      const h3 = document.createElement("h3");
      const closeBtn = document.createElement("button");
      closeBtn.type = "button"; closeBtn.className = "btn btn-ghost"; closeBtn.textContent = "Fechar";
      closeBtn.addEventListener("click", () => { skillInfoModalEl.hidden = true; });
      head.append(h3, closeBtn);
      const body = document.createElement("div");
      body.className = "skill-info-body";
      card.append(head, body);
      skillInfoModalEl.appendChild(card);
      skillInfoModalEl.addEventListener("click", (ev) => {
        if (ev.target === skillInfoModalEl) skillInfoModalEl.hidden = true;
      });
      document.body.appendChild(skillInfoModalEl);
      skillInfoModalEl._refs = { h3, body };
    }

    const { h3, body } = skillInfoModalEl._refs;
    const guide = SKILLS_GUIDE[skillKey];
    h3.textContent = guide ? guide.name : (fallbackName || "Perícia");
    body.innerHTML = "";

    if (!guide) {
      const p = document.createElement("p");
      p.textContent = "Sem guia cadastrado para esta perícia.";
      body.appendChild(p);
      skillInfoModalEl.hidden = false;
      return;
    }

    const introWrap = document.createElement("div");
    introWrap.className = "skill-info-intro";
    const svgEl = createSkillIllustrationSvg(skillKey);
    if (svgEl) introWrap.appendChild(svgEl);

    if (Array.isArray(guide.tags) && guide.tags.length > 0) {
      const tagsRow = document.createElement("div");
      tagsRow.className = "skill-info-tags";
      for (const t of guide.tags) {
        const sp = document.createElement("span");
        sp.className = "eq-badge eq-badge-mag";
        sp.textContent = t;
        tagsRow.appendChild(sp);
      }
      introWrap.appendChild(tagsRow);
    }

    const sumP = document.createElement("p");
    sumP.className = "skill-info-summary";
    sumP.textContent = guide.summary;
    introWrap.appendChild(sumP);

    const ruleTip = document.createElement("div");
    ruleTip.className = "skill-info-tip";
    ruleTip.textContent = "Regra geral: 1 graduação = 3 PP (máx. Nível + 3). Sem graduação: -8 no teste (exceto usos básicos). Sem equipamento necessário: -8 (improvisado: -4).";
    introWrap.appendChild(ruleTip);
    body.appendChild(introWrap);

    const addGroup = (title, itemsList) => {
      if (!Array.isArray(itemsList) || itemsList.length === 0) return;
      const sec = document.createElement("div");
      sec.className = "skill-info-sec";
      const st = document.createElement("div");
      st.className = "skill-info-sec-title";
      st.textContent = title;
      sec.appendChild(st);
      for (const u of itemsList) {
        const item = document.createElement("div");
        item.className = "skill-info-item";
        const top = document.createElement("div");
        top.className = "skill-info-item-top";
        const tt = document.createElement("strong");
        tt.textContent = u.title;
        const meta = document.createElement("div");
        meta.className = "skill-info-item-meta";
        const aChip = document.createElement("span");
        aChip.className = "sup-mini-chip sup-chip-rng";
        aChip.textContent = `Atr: ${u.attr}`;
        const dChip = document.createElement("span");
        dChip.className = "sup-mini-chip sup-chip-dt";
        dChip.textContent = u.dt;
        meta.append(aChip, dChip);
        top.append(tt, meta);
        const desc = document.createElement("div");
        desc.className = "skill-info-item-desc";
        desc.textContent = u.desc;
        item.append(top, desc);
        sec.appendChild(item);
      }
      body.appendChild(sec);
    };

    addGroup("USOS PRÁTICOS", guide.pratica);
    addGroup("USOS TEÓRICOS", guide.teoria);
    skillInfoModalEl.hidden = false;
  }

  return {
    connect() {
      if (unsubFolders) { unsubFolders(); unsubFolders = null; }
      if (unsubItems) { unsubItems(); unsubItems = null; }
      const { db, roomId, isGm } = getContext();
      if (addFolderBtn) addFolderBtn.hidden = !isGm;
      if (genSheetBtn) genSheetBtn.hidden = !isGm;
      if (importSheetBtn) importSheetBtn.hidden = !isGm;
      if (exportSheetBtn) exportSheetBtn.hidden = !isGm;
      folders = {};
      items = {};
      selectedId = "";
      if (db && roomId) {
        unsubFolders = onValue(ref(db, getRoomPath("folders")), (snap) => {
          folders = snap.val() || {};
          renderTree();
          renderEditor();
        });
        unsubItems = onValue(ref(db, getRoomPath("items")), (snap) => {
          items = snap.val() || {};
          if (selectedId && !items[selectedId]) selectedId = "";
          const { isGm: gmNow, authorId: meId } = getContext();
          for (const [sid, sVal] of Object.entries(items)) {
            if (!sVal) continue;
            if (gmNow || (sVal.ownerId && sVal.ownerId === meId)) {
              emitSheetSync(sid, sVal, true);
            }
          }
          renderTree();
          renderEditor();
        });
      } else {
        renderTree();
        renderEditor();
      }
    },
    disconnect() {
      if (unsubFolders) { unsubFolders(); unsubFolders = null; }
      if (unsubItems) { unsubItems(); unsubItems = null; }
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
      folders = {};
      items = {};
      selectedId = "";
    },
    refresh() {
      const { isGm } = getContext();
      if (addFolderBtn) addFolderBtn.hidden = !isGm;
      if (genSheetBtn) genSheetBtn.hidden = !isGm;
      if (importSheetBtn) importSheetBtn.hidden = !isGm;
      if (exportSheetBtn) exportSheetBtn.hidden = !isGm;
      renderTree();
      renderEditor();
    },
    syncVitalsToSheet,
    syncVitalsForOwner
  };
}
