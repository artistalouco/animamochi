// sheet-generator.js — Gerador automático de Fichas (Anomalia) exclusivo do GM.
// Respeita PC Base, Nível, 3 PC/atributo, 3 PP/perícia (máx. Nv+3), requisitos de Habilidades,
// Equipamentos, Talentos/Falhas, Sobrenaturais (no modo Complexo/Místico) e Rolls prontos.

import { MELEE_WEAPONS, FIREARMS, ARMOR_TYPES } from "./equipment-data.js?v=20261228a";
import { NATURAL_TALENTS, FLAWS_CATALOG, HABILIDADES_CATALOG } from "./talents-data.js?v=20261228a";
import { SUPERNATURAL_TALENTS } from "./supernatural-data.js?v=20261228a";

const PC_STAGES = [
  { val: 10, label: "Criança (10 PC)" },
  { val: 20, label: "Adulto (20 PC)" },
  { val: 30, label: "Gênio (30 PC)" },
  { val: 50, label: "Sobrehumano (50 PC)" },
  { val: 70, label: "Exemplar (70 PC)" },
  { val: 100, label: "Monstruoso (100 PC)" },
  { val: 120, label: "Excelente (120 PC)" },
  { val: 150, label: "Heroico (150 PC)" },
  { val: 200, label: "Transcendental (200 PC)" }
];

const ARCHETYPES = {
  civil: {
    label: "Civil / Social",
    names: ["Marcos", "Clara", "Henrique", "Sofia", "Dante", "Beatriz", "Lúcia", "Otávio"],
    attrs: ["car", "int", "agi", "res", "for", "ess", "sin"],
    skills: ["politica", "subterfugio", "humanas", "investigacao", "artes_perf", "desarmado"],
    dcSkill: "desarmado",
    weaponId: "adaga"
  },
  fighter: {
    label: "Lutador / Tanque",
    names: ["Brutus", "Valéria", "Garrick", "Kael", "Helena", "Rufus", "Íris", "Tarek"],
    attrs: ["for", "res", "agi", "int", "car", "ess", "sin"],
    skills: ["armas_brancas", "desarmado", "atletismo", "investigacao", "infiltracao"],
    dcSkill: "armas_brancas",
    weaponId: "espada_longa"
  },
  shooter: {
    label: "Atirador / Furtivo",
    names: ["Vesper", "Nero", "Sable", "Caio", "Luna", "Raven", "Alex", "Mira"],
    attrs: ["agi", "int", "res", "for", "car", "ess", "sin"],
    skills: ["armas_fogo", "infiltracao", "atletismo", "investigacao", "subterfugio"],
    dcSkill: "armas_fogo",
    weaponId: "pistola_pequena"
  },
  tech: {
    label: "Técnico / Investigador",
    names: ["Alan", "Ada", "Vitor", "Nina", "Bruno", "Tessa", "Sérgio", "Lia"],
    attrs: ["int", "agi", "res", "car", "for", "ess", "sin"],
    skills: ["investigacao", "informatica", "engenharia", "medicina", "exatas", "armas_fogo"],
    dcSkill: "armas_fogo",
    weaponId: "revolver_pequeno"
  },
  mystic: {
    label: "Místico / Anomalia",
    names: ["Orfeu", "Selene", "Azrael", "Lyra", "Caleb", "Morganna", "Elias", "Vega"],
    attrs: ["ess", "sin", "int", "car", "res", "agi", "for"],
    skills: ["magia", "ocultismo", "investigacao", "humanas", "armas_brancas"],
    dcSkill: "armas_brancas",
    weaponId: "espada_curta"
  }
};

const ALL_SKILL_KEYS = [
  "armas_fogo", "arquearia", "desarmado", "armas_brancas",
  "atletismo", "infiltracao", "veiculos",
  "biologicas", "exatas", "humanas", "engenharia", "informatica", "investigacao", "medicina",
  "ocultismo", "magia",
  "artes_perf", "politica", "subterfugio", "profissao"
];

const SKILL_KEY_BY_NORM_NAME = {
  "armas de fogo": "armas_fogo",
  "arquearia": "arquearia",
  "desarmado": "desarmado",
  "armas brancas": "armas_brancas",
  "atletismo": "atletismo",
  "infiltracao": "infiltracao",
  "veiculos": "veiculos",
  "biologicas": "biologicas",
  "exatas": "exatas",
  "humanas": "humanas",
  "engenharia": "engenharia",
  "informatica": "informatica",
  "investigacao": "investigacao",
  "medicina": "medicina",
  "ocultismo": "ocultismo",
  "magia": "magia",
  "artes performaticas": "artes_perf",
  "politica": "politica",
  "subterfugio": "subterfugio",
  "profissao": "profissao"
};

function normStr(s) {
  return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

function hashSeed(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || "");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function genUid(prefix = "g") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function meetsSkillReq(reqStr, skillsMap) {
  const raw = String(reqStr || "").replace(/\[[^\]]+\]/g, "").trim();
  if (!raw || raw === "--" || raw === "-") return true;
  if (/^\d+\s+na\s+per/i.test(raw)) {
    const need = parseInt(raw, 10) || 0;
    return Object.values(skillsMap).some((s) => (s?.base || 0) >= need);
  }
  const parts = raw.split(/\s+ou\s+|,/i).map((p) => p.trim()).filter(Boolean);
  const parsed = parts.map((p) => {
    const m = p.match(/^(.+?)\s+(\d+)\s*$/);
    if (m) return { name: normStr(m[1]), level: Number(m[2]) || 0 };
    return { name: normStr(p), level: null };
  });
  let lastLv = null;
  for (let i = parsed.length - 1; i >= 0; i--) {
    if (parsed[i].level !== null) lastLv = parsed[i].level;
    else if (lastLv !== null) parsed[i].level = lastLv;
  }
  const checks = parsed.filter((x) => x.name && x.level !== null);
  if (checks.length === 0) return true;
  return checks.some((c) => {
    const key = SKILL_KEY_BY_NORM_NAME[c.name];
    return key ? (skillsMap[key]?.base || 0) >= c.level : false;
  });
}

export function generateAutoSheet(opts = {}) {
  const seedStr = String(opts.seed || "").trim() || `${Date.now()}_${Math.random()}`;
  const rnd = mulberry32(hashSeed(seedStr));
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

  const archKey = opts.archetype && ARCHETYPES[opts.archetype]
    ? opts.archetype
    : pick(Object.keys(ARCHETYPES));
  const arch = ARCHETYPES[archKey];

  const type = ["player", "npc", "enemy"].includes(opts.type) ? opts.type : "npc";
  const folderId = String(opts.folderId || (type === "player" ? "players" : type === "enemy" ? "enemies" : "npcs"));
  const pcBase = Math.max(10, Math.round(Number(opts.pcBase) || 20));
  const level = Math.max(1, Math.min(20, Math.round(Number(opts.level) || 1)));
  const complexity = ["simple", "standard", "complex"].includes(opts.complexity) ? opts.complexity : "standard";
  const name = String(opts.name || "").trim().slice(0, 48) || `${pick(arch.names)} (${arch.label.split(" ")[0]})`;

  // Pontos disponíveis
  let pcPool = pcBase + Math.max(0, (level - 1) * 3);

  // 1) Falhas (no modo complexo ou se sobrar pouco PC) para gerar PC extra
  const talents = [];
  if (complexity === "complex" && Array.isArray(FLAWS_CATALOG) && FLAWS_CATALOG.length > 0) {
    const flawCount = 1 + Math.floor(rnd() * 2);
    const affordable = FLAWS_CATALOG.filter((f) => f && f.cost >= 1 && f.cost <= 5);
    for (let i = 0; i < flawCount && affordable.length > 0; i++) {
      const f = pick(affordable);
      if (talents.some((t) => t.refId === f.id)) continue;
      talents.push({
        id: genUid("flw"),
        refId: f.id,
        kind: "flaw",
        cat: f.cat,
        name: f.name,
        tierLabel: "",
        cost: f.cost,
        qty: 1,
        repeatable: Boolean(f.repeatable),
        payWith: "pc",
        desc: f.desc || "",
        notes: "",
        effects: f.effects ? { ...f.effects } : {}
      });
      pcPool += f.cost;
    }
  }

  // 2) Reserva parte do PC para talentos / sobrenaturais
  const attrBudgetRatio = complexity === "simple" ? 0.8 : (archKey === "mystic" || complexity === "complex" ? 0.45 : 0.6);
  let attrBudget = Math.floor(pcPool * attrBudgetRatio);
  const attrs = {
    for: { base: 3, mod1: 0, mod2: 0 },
    agi: { base: 3, mod1: 0, mod2: 0 },
    res: { base: 3, mod1: 0, mod2: 0 },
    int: { base: 3, mod1: 0, mod2: 0 },
    car: { base: 3, mod1: 0, mod2: 0 },
    ess: { base: 3, mod1: 0, mod2: 0 },
    sin: { base: 3, mod1: 0, mod2: 0 }
  };

  let attrCap = 3 + Math.min(8, Math.max(2, Math.floor(pcBase / 20) + 1));
  let guard = 0;
  while (attrBudget >= 3 && guard < 120) {
    guard++;
    const idx = Math.min(arch.attrs.length - 1, Math.floor(Math.pow(rnd(), 1.65) * 4));
    const key = arch.attrs[idx];
    if (attrs[key].base >= attrCap) continue;
    attrs[key].base += 1;
    attrBudget -= 3;
    pcPool -= 3;
  }

  // 3) Atributos psicológicos (pool = CAR * 2, máx ceil(CAR/2) por atr.)
  const car = attrs.car.base;
  let psychPool = car * 2;
  const maxPsych = Math.ceil(car / 2);
  const psychAttrs = { imp: 0, sag: 0, cha: 0, cor: 0, cal: 0, est: 0 };
  const pKeys = Object.keys(psychAttrs);
  let pGuard = 0;
  while (psychPool > 0 && pGuard < 60) {
    pGuard++;
    const k = pick(pKeys);
    if (psychAttrs[k] >= maxPsych) continue;
    psychAttrs[k] += 1;
    psychPool -= 1;
  }

  // 4) Perícias (3 PP por graduação, máx Nível + 3)
  const skills = {};
  for (const k of ALL_SKILL_KEYS) skills[k] = { base: 0, mod: 0 };
  const xp = level >= 2 ? 10 + (level - 2) * (level - 2) * 10 : 0;
  let ppTotal = Math.floor(xp / 10);
  for (let lv = 2; lv <= level; lv++) {
    ppTotal += 6 + attrs.int.base + (lv % 2 === 1 ? 6 : 0);
  }
  const skillCap = level + 3;
  let ppPool = ppTotal;
  let sGuard = 0;
  while (ppPool >= 3 && sGuard < 100) {
    sGuard++;
    const idx = Math.min(arch.skills.length - 1, Math.floor(Math.pow(rnd(), 1.4) * arch.skills.length));
    const sk = arch.skills[idx];
    if (!skills[sk] || skills[sk].base >= skillCap) continue;
    skills[sk].base += 1;
    ppPool -= 3;
  }

  // 5) Talentos Naturais (padrão ou complexo)
  if (complexity !== "simple" && Array.isArray(NATURAL_TALENTS)) {
    const maxTal = complexity === "complex" ? 3 : 2;
    const pool = NATURAL_TALENTS.filter((t) => t && t.cost >= 1 && t.cost <= 5);
    for (let i = 0; i < maxTal * 3 && talents.filter((x) => x.kind === "talent").length < maxTal; i++) {
      const t = pick(pool);
      if (t.cost > pcPool) continue;
      if (!t.repeatable && talents.some((x) => x.refId === t.id)) continue;
      talents.push({
        id: genUid("tal"),
        refId: t.id,
        kind: "talent",
        cat: t.cat,
        name: t.name,
        tierLabel: "",
        cost: t.cost,
        qty: 1,
        repeatable: Boolean(t.repeatable),
        payWith: "pc",
        desc: t.desc || "",
        notes: "",
        effects: t.effects ? { ...t.effects } : {}
      });
      pcPool -= t.cost;
    }
  }

  // 6) Habilidades que atendam aos requisitos de perícia
  if (complexity === "complex" && Array.isArray(HABILIDADES_CATALOG)) {
    const eligible = HABILIDADES_CATALOG.filter((h) => h && h.cost <= pcPool && meetsSkillReq(h.req, skills));
    for (let i = 0; i < 2 && eligible.length > 0; i++) {
      const h = pick(eligible);
      if (h.cost > pcPool || talents.some((x) => x.refId === h.id)) continue;
      talents.push({
        id: genUid("hab"),
        refId: h.id,
        kind: "habilidade",
        cat: "habilidade",
        name: h.name,
        tierLabel: "",
        cost: h.cost,
        qty: 1,
        repeatable: Boolean(h.repeatable),
        payWith: "pc",
        req: h.req || "",
        desc: h.desc || "",
        notes: "",
        effects: {}
      });
      pcPool -= h.cost;
    }
  }

  // 7) Talentos Sobrenaturais (complexo ou místico com PC sobrando)
  const supernatural = [];
  if ((complexity === "complex" || archKey === "mystic") && Array.isArray(SUPERNATURAL_TALENTS)) {
    const affordableSup = SUPERNATURAL_TALENTS.filter((s) => s && s.cost <= pcPool);
    const targetSup = archKey === "mystic" ? 2 : 1;
    for (let i = 0; i < targetSup * 3 && supernatural.length < targetSup && affordableSup.length > 0; i++) {
      const s = pick(affordableSup);
      if (s.cost > pcPool || supernatural.some((x) => x.refId === s.id)) continue;
      supernatural.push({
        id: genUid("sup"),
        refId: s.id,
        name: s.name,
        kind: s.kind || "habilidade",
        cost: s.cost,
        payWith: "pc",
        minorMeta: s.minorMeta || "",
        minorDesc: s.minorDesc || "",
        majorMeta: s.majorMeta || "",
        majorDesc: s.majorDesc || "",
        options: [],
        notes: "",
        richNotes: ""
      });
      pcPool -= s.cost;
    }
  }

  // 8) Level rolls automáticos (1d6) para PV/PM/PE nos níveis 2..level
  const levelRolls = {};
  for (let lv = 2; lv <= Math.min(12, level); lv++) {
    levelRolls[lv] = {
      pv: Math.floor(rnd() * 6) + 1,
      pm: Math.floor(rnd() * 6) + 1,
      pe: Math.floor(rnd() * 6) + 1
    };
  }

  // 9) Equipamento inicial coerente com arquétipo
  const eqItems = [];
  const allWeapons = [...MELEE_WEAPONS, ...FIREARMS];
  const weaponDef = allWeapons.find((w) => w.id === arch.weaponId) || MELEE_WEAPONS[0];
  if (weaponDef) {
    eqItems.push({
      id: genUid("it"),
      cat: "weapon",
      group: weaponDef.group || "",
      location: "",
      name: weaponDef.name,
      qty: 1,
      equipped: true,
      dmg: weaponDef.dmg || "",
      range: weaponDef.range || "1",
      pre: weaponDef.pre ?? 0,
      req: weaponDef.req ?? 0,
      itemSize: weaponDef.size ?? 0,
      weight: weaponDef.weight ?? 1,
      rdCur: weaponDef.rd ?? 10,
      rdMax: weaponDef.rd ?? 10,
      ammoCur: weaponDef.ammoMax ?? 0,
      ammoMax: weaponDef.ammoMax ?? 0,
      td: weaponDef.td ?? 0,
      def: weaponDef.def ?? 0,
      temp: 0,
      comp: weaponDef.comp ?? 20,
      rarity: "comum",
      mod: "",
      material: "",
      specials: Array.isArray(weaponDef.specials) ? [...weaponDef.specials] : [],
      enchants: [],
      vfx: weaponDef.vfx || "slash",
      notes: weaponDef.notes || ""
    });
  }
  if (complexity !== "simple" && (archKey === "fighter" || archKey === "shooter")) {
    const armDef = ARMOR_TYPES[archKey === "fighter" ? 1 : 0];
    if (armDef) {
      eqItems.push({
        id: genUid("it"),
        cat: "armor",
        group: "Armaduras",
        location: "body",
        name: `${armDef.name} (Tronco)`,
        qty: 1,
        equipped: true,
        dmg: "",
        range: "",
        req: armDef.req ?? 0.5,
        weight: armDef.weight ?? 2,
        rdCur: armDef.rd ?? 1,
        rdMax: armDef.rd ?? 1,
        temp: armDef.temp ?? 1,
        comp: armDef.comp ?? 150,
        rarity: "comum",
        mod: "",
        material: "",
        specials: [],
        enchants: [],
        notes: armDef.notes || ""
      });
    }
  }

  // 10) Roll pronto para já usar no tabuleiro
  const rolls = {};
  if (weaponDef) {
    const rId = genUid("rol");
    const rNum = parseInt(String(weaponDef.range || "1"), 10);
    rolls[rId] = {
      title: weaponDef.name.slice(0, 32),
      formula: "2d10",
      range: Number.isFinite(rNum) && rNum > 0 ? rNum : (weaponDef.pre ? weaponDef.pre * 2 : 1),
      rangeType: "circle",
      vfx: weaponDef.vfx || "slash",
      vfxDur: 0,
      costPm: 0,
      costPe: 0,
      costDc: 1,
      costPa: 1
    };
  }

  return {
    name,
    type,
    folderId,
    ownerId: "",
    ownerName: "GM",
    hidden: false,
    isMain: false,
    level,
    xp,
    size: 0,
    gender: "",
    age: String(18 + Math.floor(rnd() * 30)),
    description: `Gerado automaticamente (${arch.label} · ${pcBase} PC · ${complexity}). Seed: ${seedStr.slice(0, 16)}`,
    notes: "",
    attrs,
    derivedMods: { pv: 0, pm: 0, pe: 0, rm: 0, gm: 0, re: 0, pr: 0, mo: 0, dn: 0, rd: 0 },
    conditions: { pv: 4, pm: 4, pe: 4 },
    psychAttrs,
    skills,
    customSkills: [{ name: "", base: 0, mod: 0 }, { name: "", base: 0, mod: 0 }],
    professionName: "",
    dcSkillKey: arch.dcSkill,
    statusConditions: {},
    cargo: { mod: 0, armas: 0, defesas: 0, outros: 0 },
    control: {
      pcBase,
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
    },
    levelRolls,
    equipment: {
      money: Math.round(pcBase * 25),
      items: eqItems,
      treasures: [],
      vehicles: []
    },
    talents,
    supernatural,
    rolls,
    updatedAt: Date.now()
  };
}

export function createSheetGeneratorModal({ onGenerate, getFolders }) {
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.hidden = true;

  const card = document.createElement("div");
  card.className = "modal-card sg-modal-card";
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-modal", "true");

  const head = document.createElement("div");
  head.className = "modal-header";
  const h3 = document.createElement("h3");
  h3.textContent = "Gerar Ficha Automática";
  const closeBtn = document.createElement("button");
  closeBtn.type = "button"; closeBtn.className = "btn btn-ghost"; closeBtn.textContent = "Fechar";
  closeBtn.addEventListener("click", () => { backdrop.hidden = true; });
  head.append(h3, closeBtn);

  const form = document.createElement("form");
  form.className = "sg-form";
  form.autocomplete = "off";

  const addF = (lbl, el) => {
    const w = document.createElement("label");
    w.className = "eq-ed-field";
    const s = document.createElement("span");
    s.textContent = lbl;
    w.append(s, el);
    form.appendChild(w);
    return el;
  };

  const nameInp = addF("Nome (opcional — vazio = aleatório)", Object.assign(document.createElement("input"), { type: "text", maxLength: 48, placeholder: "ex.: Guarda da Ponte" }));
  const typeSel = addF("Tipo", document.createElement("select"));
  for (const [v, l] of [["enemy", "Inimigo"], ["npc", "NPC"], ["player", "Jogador"]]) {
    const o = document.createElement("option"); o.value = v; o.textContent = l; typeSel.appendChild(o);
  }
  const folderSel = addF("Pasta destino", document.createElement("select"));
  const pcSel = addF("PC Base", document.createElement("select"));
  for (const st of PC_STAGES) {
    const o = document.createElement("option"); o.value = String(st.val); o.textContent = st.label;
    if (st.val === 20) o.selected = true;
    pcSel.appendChild(o);
  }
  const lvlInp = addF("Nível", Object.assign(document.createElement("input"), { type: "number", min: 1, max: 20, value: "1" }));
  const compSel = addF("Complexidade", document.createElement("select"));
  for (const [v, l] of [
    ["simple", "Simples (capanga / civil)"],
    ["standard", "Padrão (talentos + equip.)"],
    ["complex", "Complexo / Chefe (+falhas, hab., sobrenat.)"]
  ]) {
    const o = document.createElement("option"); o.value = v; o.textContent = l;
    if (v === "standard") o.selected = true;
    compSel.appendChild(o);
  }
  const archSel = addF("Arquétipo", document.createElement("select"));
  const randO = document.createElement("option"); randO.value = "random"; randO.textContent = "Aleatório"; archSel.appendChild(randO);
  for (const [k, a] of Object.entries(ARCHETYPES)) {
    const o = document.createElement("option"); o.value = k; o.textContent = a.label; archSel.appendChild(o);
  }
  const seedInp = addF("Seed (opcional)", Object.assign(document.createElement("input"), { type: "text", maxLength: 32, placeholder: "ex.: chefe-taverna" }));

  const actions = document.createElement("div");
  actions.className = "modal-actions eq-ed-full";
  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button"; cancelBtn.className = "btn btn-ghost"; cancelBtn.textContent = "Cancelar";
  cancelBtn.addEventListener("click", () => { backdrop.hidden = true; });
  const goBtn = document.createElement("button");
  goBtn.type = "submit"; goBtn.className = "btn btn-primary"; goBtn.textContent = "⚡ Gerar Ficha";
  actions.append(cancelBtn, goBtn);
  form.appendChild(actions);

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const sheet = generateAutoSheet({
      name: nameInp.value,
      type: typeSel.value,
      folderId: folderSel.value,
      pcBase: Number(pcSel.value),
      level: Number(lvlInp.value),
      complexity: compSel.value,
      archetype: archSel.value === "random" ? "" : archSel.value,
      seed: seedInp.value
    });
    if (typeof onGenerate === "function") onGenerate(sheet);
    backdrop.hidden = true;
  });

  card.append(head, form);
  backdrop.appendChild(card);
  backdrop.addEventListener("click", (ev) => {
    if (ev.target === backdrop) backdrop.hidden = true;
  });
  document.body.appendChild(backdrop);

  return {
    open() {
      folderSel.innerHTML = "";
      const list = typeof getFolders === "function" ? getFolders() : [];
      for (const f of list) {
        const o = document.createElement("option");
        o.value = f.id;
        o.textContent = f.parentId ? `↳ ${f.name}` : f.name;
        if (f.id === "enemies") o.selected = true;
        folderSel.appendChild(o);
      }
      nameInp.value = "";
      seedInp.value = "";
      backdrop.hidden = false;
      nameInp.focus();
    }
  };
}
