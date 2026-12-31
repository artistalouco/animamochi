// rules.js — Regras puras do sistema Anomalia (zero DOM, zero Firebase).
// Fonte única para atributos, Tamanho, Derivados, PV/PM/PE/DC, XP/Nível, PC/PP, Carga e Condições.

import { computeTalentBonuses } from "./talents-data.js?v=20261228q";
import { computeSupernaturalTotals } from "./supernatural-data.js?v=20261228q";

export const BASE_ATTR_DEFS = [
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

export const VITAL_ATTR_DEFS = [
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

export const DC_ATTR_DEF = {
  key: "dc",
  abbr: "DC",
  name: "Dados de Combate",
  formulaLabel: "Per+Nv",
  desc: "Total da perícia de combate marcada (tique em Combate) + Nível do personagem.",
  calc: (_t, lvl) => lvl
};

export const DERIVED_ATTR_DEFS = [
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

export const ALL_DERIVED_KEYS = [
  ...VITAL_ATTR_DEFS.map((d) => d.key),
  ...DERIVED_ATTR_DEFS.map((d) => d.key),
  DC_ATTR_DEF.key
];

export const PSYCH_GROUPS = [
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

export const ALL_PSYCH_KEYS = PSYCH_GROUPS.flatMap((g) => g.items.map((i) => i.key));

export const SKILL_GROUPS = [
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

export const ALL_SKILL_KEYS = SKILL_GROUPS.flatMap((g) => g.items.map((i) => i.key));

export const STATUS_COND_DEFS = [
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

export const HEALTH_PART_DEFS = [
  { key: "head", label: "Cabeça" },
  { key: "body", label: "Tronco" },
  { key: "armLeft", label: "Braço Esq." },
  { key: "armRight", label: "Braço Dir." },
  { key: "legLeft", label: "Perna Esq." },
  { key: "legRight", label: "Perna Dir." }
];

export function toInt(val, fallback = 0) {
  const n = Math.trunc(Number(val));
  return Number.isFinite(n) ? n : fallback;
}

export function xpForNextLevel(level) {
  const n = Math.max(1, toInt(level, 1));
  return 10 + (n - 1) * (n - 1) * 10;
}

export function levelBonusLabel(level) {
  const n = Math.max(1, toInt(level, 1));
  if (n <= 1) return "—";
  return n % 2 === 0 ? "+1 Atributo" : "+6 PP";
}

export function getLevelRollSum(item, key, lvl) {
  let sum = 0;
  for (let lv = 2; lv <= lvl; lv++) {
    sum += Math.max(0, toInt(item?.levelRolls?.[lv]?.[key], 0));
  }
  return sum;
}

export function calcConditionStage(cur, max) {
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

export function getAttrRow(item, key) {
  const raw = item?.attrs?.[key];
  return {
    base: raw && raw.base !== undefined ? toInt(raw.base, 3) : 3,
    mod1: raw && raw.mod1 !== undefined ? toInt(raw.mod1, 0) : 0,
    mod2: raw && raw.mod2 !== undefined ? toInt(raw.mod2, 0) : 0
  };
}

export function getSizeMods(sizeRaw) {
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

export function getBaseTotals(item) {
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

export function getClampedTotalsForDerived(rawTotals) {
  return {
    ...rawTotals,
    for: Math.max(0, rawTotals.for),
    agi: Math.max(0, rawTotals.agi),
    res: Math.max(0, rawTotals.res)
  };
}

export function sizeToTokenTiles(sizeRaw) {
  const sz = toInt(sizeRaw, 0);
  if (sz <= -1) return 0.5;
  if (sz === 0) return 1;
  if (sz === 1) return 2;
  if (sz === 2) return 3;
  return 4;
}

export function computeSheetStats(item) {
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
  const gm = 10 + lvl + Math.max(0, effTotals.ess) + toInt(item?.derivedMods?.gm, 0) + (tb.gm || 0);
  const re = Math.floor((rawTotals.int + rawTotals.agi) / 2) + toInt(item?.derivedMods?.re, 0) + (tb.re || 0);
  const rd = effTotals.res + toInt(item?.derivedMods?.rd, 0) + (tb.rd || 0);
  const dn = effTotals.for + toInt(item?.derivedMods?.dn, 0) + (tb.dn || 0);
  return {
    pvMax: Math.max(0, pvMax),
    pmMax: Math.max(0, pmMax),
    peMax: Math.max(0, peMax),
    dcMax: Math.max(0, dcMax),
    mo: Math.max(0, mo),
    gm: Math.max(0, gm),
    re,
    rd: Math.max(0, rd),
    dn: Math.max(0, dn),
    defesa: getSizeMods(item?.size).defesa,
    sizeTiles: sizeToTokenTiles(item?.size)
  };
}

export function computeControlCalc(item, totals, lvl, defaultCtrl) {
  const ctrl = { ...(defaultCtrl || {}), ...(item?.control || {}) };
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

export function computeCargoState(item, totals, eqSum) {
  const tb = computeTalentBonuses(item?.talents);
  const str = Math.max(0, totals.for + (eqSum ? eqSum.strBonusCargo : 0) + tb.cargoStr);
  const cap = str * 5;
  const mod = Number(item?.cargo?.mod) || 0;
  const armas = eqSum ? eqSum.armas : (Number(item?.cargo?.armas) || 0);
  const defesas = eqSum ? eqSum.defesas : (Number(item?.cargo?.defesas) || 0);
  const outros = eqSum ? eqSum.outros : (Number(item?.cargo?.outros) || 0);
  const atual = Math.round((mod + armas + defesas + outros) * 100) / 100;
  let pen = 0;
  if (atual > cap) {
    pen = str > 0 ? Math.floor((atual - cap - 1) / str) + 1 : 99;
  }
  return { str, cap, mod, armas, defesas, outros, atual, pen };
}

export function getNormalizedSkillTotals(item) {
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

export const NO_NATURAL_DMG_SKILLS = new Set(["armas_fogo", "arquearia"]);

export function skillAllowsNaturalDmg(skillKey) {
  return !NO_NATURAL_DMG_SKILLS.has(String(skillKey || ""));
}

export function calcRangedPrecisionPenalty(distMeters, precision) {
  const pre = Math.max(0, Number(precision) || 0);
  const dist = Math.max(0, Number(distMeters) || 0);
  if (pre <= 0) return 0;
  return Math.floor(dist / pre);
}

export const DEFENSIVE_ACTIONS = [
  { key: "dodge", label: "Desviar", pen: 0, note: "Recua 1m se bem-sucedido" },
  { key: "block", label: "Bloquear", pen: 0, note: "Se DB > EQ: -1 DC (+1/5pts)" },
  { key: "parry", label: "Aparar", pen: -5, note: "-5 DF · Contra-ataque 1 PA se barrar" },
  { key: "bar", label: "Barrar", pen: 0, note: "Longo alcance na ZC (sem EQ)" },
  { key: "defend", label: "Defender", pen: -5, note: "-5 DF · Protege aliado adjacente" },
  { key: "bare", label: "Defesa Nua", pen: 0, note: "Sem gasto de DC" }
];

export function calcCombatDamage({ ac, df, db, rd }) {
  const safeAc = Math.round(Number(ac) || 0);
  const safeDf = Math.round(Number(df) || 0);
  const safeDb = Math.max(0, Math.round(Number(db) || 0));
  const safeRd = Math.max(0, Math.round(Number(rd) || 0));
  const dbAdj = Math.max(0, safeDb - safeRd);
  const ms = safeAc - safeDf;
  const de = ms <= 0 ? 0 : Math.min(ms, dbAdj);
  return { ac: safeAc, df: safeDf, db: safeDb, rd: safeRd, dbAdj, ms, de };
}

export function calcBlockDcLoss(db, eq) {
  const diff = Math.round(Number(db) || 0) - Math.round(Number(eq) || 0);
  if (diff <= 0) return 0;
  return 1 + Math.floor(diff / 5);
}
