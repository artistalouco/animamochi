// equipment.js — Controlador da sub-aba "Equipamentos" dentro da Ficha (Anomalia).
// Fases 1, 2 e 3: Dinheiro (Ȼ), Catálogo buscável (Armas/Armaduras/Escudos/Outros/Drones/Veículos),
// Modificações, Materiais, Tamanho Incomum, Itens Enfeitiçados, Tesouros, RD de objeto,
// alertas de Requisito de Atributo, integração automática com CARGA e botão Gerar Roll.

import {
  RARITY_MULTIPLIERS,
  WEAPON_SPECIAL_ACTIONS,
  ARMOR_LOCATIONS,
  MODIFICATIONS,
  MATERIALS,
  DRONES,
  VEHICLES,
  ENCHANTMENTS,
  ENCHANT_COND_OPTIONS,
  getAllCatalogItems,
  calcMarketPrice,
  computeEffectiveItemStats
} from "./equipment-data.js?v=20261227bb";

const LOC_LABELS = Object.fromEntries(ARMOR_LOCATIONS.map((l) => [l.key, l.label]));

function eqUid(prefix = "it") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function toNum(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

export function defaultEquipment() {
  return {
    money: 0,
    items: [],
    treasures: [],
    vehicles: []
  };
}

export function computeEquipmentSummary(equip, charSize = 0, charLevel = 1) {
  const eq = equip || defaultEquipment();
  const list = Array.isArray(eq.items) ? eq.items : [];
  let armas = 0;
  let defesas = 0;
  let outros = 0;
  let armorReq = 0;
  let tempBonus = 0;
  let enchantedActive = 0;
  let strBonusCargo = 0;

  for (const it of list) {
    if (!it) continue;
    const eff = computeEffectiveItemStats(it, charSize);
    const qty = Math.max(1, toNum(it.qty, 1));
    const totalW = eff.weight * qty;
    if (it.cat === "weapon") armas += totalW;
    else if (it.cat === "armor") defesas += totalW;
    else outros += totalW;

    if (it.equipped) {
      if (it.cat === "armor") {
        armorReq += eff.req;
        tempBonus += Math.max(0, toNum(it.temp, 0));
      }
      if (eff.enchantLevel > 0) enchantedActive += 1;
      if (toNum(it.strBonusCargo, 0) > 0) strBonusCargo += toNum(it.strBonusCargo, 0) * qty;
    }
  }

  const treasures = Array.isArray(eq.treasures) ? eq.treasures : [];
  let treasureGmBonus = 0;
  for (const tr of treasures) {
    if (tr && tr.accepted !== false) {
      treasureGmBonus += Math.max(1, Math.round(toNum(tr.level, 1)));
    }
  }

  return {
    armas: round2(armas),
    defesas: round2(defesas),
    outros: round2(outros),
    armorReq: Math.ceil(armorReq),
    tempBonus,
    enchantedActive,
    enchantedLimit: Math.max(1, Math.round(toNum(charLevel, 1))),
    strBonusCargo,
    treasureGmBonus
  };
}

function el(tag, className = "", text = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== "") node.textContent = text;
  return node;
}

export function createEquipmentController({ containerEl, onSave, onGenerateRoll }) {
  let currentSheetId = "";
  let currentEquip = defaultEquipment();
  let currentCtx = { editable: false, isGm: false, forTotal: 3, charSize: 0, charLevel: 1 };

  // Modais internos
  let catalogModal = null;
  let editorModal = null;
  let editingItemId = null;

  function ensureModals() {
    if (!catalogModal) {
      catalogModal = el("div", "modal-backdrop");
      catalogModal.hidden = true;
      catalogModal.innerHTML = "";
      const card = el("div", "modal-card eq-modal-card");
      const head = el("div", "modal-header");
      head.appendChild(el("h3", "", "Catálogo de Equipamentos"));
      const closeBtn = el("button", "btn btn-ghost", "Fechar");
      closeBtn.type = "button";
      closeBtn.addEventListener("click", () => { catalogModal.hidden = true; });
      head.appendChild(closeBtn);
      card.appendChild(head);

      const tools = el("div", "eq-cat-tools");
      const searchInp = el("input", "sheets-search-input");
      searchInp.type = "search";
      searchInp.placeholder = "Buscar arma, armadura, kit, drone, veículo...";
      const filterSel = el("select", "notes-select");
      for (const [val, lbl] of [
        ["all", "Todos"],
        ["weapon", "Armas"],
        ["armor", "Armaduras & Escudos"],
        ["other", "Outros & Kits"],
        ["drone", "Drones"],
        ["vehicle", "Veículos"]
      ]) {
        const o = el("option", "", lbl);
        o.value = val;
        filterSel.appendChild(o);
      }
      const raritySel = el("select", "notes-select");
      raritySel.title = "Raridade para calcular preço de compra em Ȼ";
      for (const r of RARITY_MULTIPLIERS) {
        const o = el("option", "", r.label);
        o.value = r.key;
        if (r.key === "comum") o.selected = true;
        raritySel.appendChild(o);
      }
      tools.append(searchInp, filterSel, raritySel);
      card.appendChild(tools);

      const listEl = el("div", "eq-cat-list");
      card.appendChild(listEl);
      catalogModal.appendChild(card);
      catalogModal.addEventListener("click", (ev) => {
        if (ev.target === catalogModal) catalogModal.hidden = true;
      });
      document.body.appendChild(catalogModal);

      catalogModal._refs = { searchInp, filterSel, raritySel, listEl };
      searchInp.addEventListener("input", () => renderCatalogList());
      filterSel.addEventListener("change", () => renderCatalogList());
      raritySel.addEventListener("change", () => renderCatalogList());
    }

    if (!editorModal) {
      editorModal = el("div", "modal-backdrop");
      editorModal.hidden = true;
      const card = el("div", "modal-card eq-editor-card");
      const head = el("div", "modal-header");
      const title = el("h3", "", "Editar Item");
      const closeBtn = el("button", "btn btn-ghost", "Fechar");
      closeBtn.type = "button";
      closeBtn.addEventListener("click", () => { editorModal.hidden = true; });
      head.append(title, closeBtn);
      card.appendChild(head);

      const body = el("div", "eq-editor-body");
      card.appendChild(body);
      editorModal.appendChild(card);
      editorModal.addEventListener("click", (ev) => {
        if (ev.target === editorModal) editorModal.hidden = true;
      });
      document.body.appendChild(editorModal);
      editorModal._refs = { title, body };
    }
  }

  function commitEquip() {
    const summary = computeEquipmentSummary(currentEquip, currentCtx.charSize, currentCtx.charLevel);
    if (typeof onSave === "function" && currentSheetId) {
      onSave(currentSheetId, currentEquip, summary);
    }
    render();
  }

  function addCatalogEntry(entry, kind, rarityKey, buyWithMoney) {
    if (!currentCtx.editable) return;
    if (!buyWithMoney && !currentCtx.isGm) return;
    if (kind === "drone" || kind === "vehicle") {
      const price = calcMarketPrice(entry.comp, rarityKey);
      if (buyWithMoney) {
        if ((toNum(currentEquip.money, 0)) < price) {
          window.alert(`Saldo insuficiente! Preço: ${price} Ȼ · Saldo: ${currentEquip.money} Ȼ`);
          return;
        }
        currentEquip.money = round2(toNum(currentEquip.money, 0) - price);
      }
      if (!Array.isArray(currentEquip.vehicles)) currentEquip.vehicles = [];
      currentEquip.vehicles.push({
        id: eqUid(kind === "drone" ? "drn" : "veh"),
        kind,
        name: entry.name,
        res: entry.res ?? 0,
        mov: String(entry.mov ?? ""),
        rd: entry.rd ?? 0,
        for: entry.for ?? 0,
        agi: entry.agi ?? 0,
        re: entry.re ?? 0,
        size: entry.size ?? 0,
        bat: entry.bat ?? 0,
        comp: entry.comp ?? 0,
        rarity: rarityKey,
        notes: entry.notes || ""
      });
      commitEquip();
      return;
    }

    const item = {
      id: eqUid("it"),
      cat: entry.cat || "other",
      group: entry.group || "",
      location: entry.location || (entry.cat === "armor" ? "body" : ""),
      name: entry.name,
      qty: 1,
      equipped: entry.cat === "weapon" || entry.cat === "armor",
      dmg: entry.dmg || "",
      range: entry.range || "",
      pre: entry.pre ?? 0,
      req: entry.req ?? 0,
      itemSize: entry.size ?? 0,
      weight: entry.weight ?? 0,
      rdCur: entry.rd ?? 10,
      rdMax: entry.rd ?? 10,
      ammoCur: entry.ammoMax ?? 0,
      ammoMax: entry.ammoMax ?? 0,
      td: entry.td ?? 0,
      def: entry.def ?? 0,
      bloq: entry.bloq ?? 0,
      pen: entry.pen ?? 0,
      temp: entry.temp ?? 0,
      comp: entry.comp ?? 0,
      rarity: rarityKey,
      mod: "",
      material: "",
      specials: Array.isArray(entry.specials) ? [...entry.specials] : [],
      enchants: [],
      strBonusCargo: entry.strBonusCargo ?? 0,
      vfx: entry.vfx || "",
      notes: entry.notes || ""
    };

    const eff = computeEffectiveItemStats(item, currentCtx.charSize);
    if (buyWithMoney) {
      if (toNum(currentEquip.money, 0) < eff.marketPrice) {
        window.alert(`Saldo insuficiente! Preço: ${eff.marketPrice} Ȼ · Saldo: ${currentEquip.money} Ȼ`);
        return;
      }
      currentEquip.money = round2(toNum(currentEquip.money, 0) - eff.marketPrice);
    }

    if (!Array.isArray(currentEquip.items)) currentEquip.items = [];
    currentEquip.items.push(item);
    commitEquip();
  }

  function openCatalogModal(defaultFilter = "all") {
    ensureModals();
    catalogModal._refs.filterSel.value = defaultFilter;
    catalogModal._refs.searchInp.value = "";
    renderCatalogList();
    catalogModal.hidden = false;
    catalogModal._refs.searchInp.focus();
  }

  function renderCatalogList() {
    if (!catalogModal) return;
    const { searchInp, filterSel, raritySel, listEl } = catalogModal._refs;
    const q = searchInp.value.trim().toLowerCase();
    const filter = filterSel.value;
    const rarityKey = raritySel.value || "comum";
    listEl.innerHTML = "";

    const entries = [];
    if (filter === "all" || filter === "weapon" || filter === "armor" || filter === "other") {
      for (const it of getAllCatalogItems()) {
        if (filter !== "all" && it.cat !== filter) continue;
        entries.push({ entry: it, kind: it.cat });
      }
    }
    if (filter === "all" || filter === "drone") {
      for (const d of DRONES) entries.push({ entry: d, kind: "drone" });
    }
    if (filter === "all" || filter === "vehicle") {
      for (const v of VEHICLES) entries.push({ entry: v, kind: "vehicle" });
    }

    const filtered = entries.filter(({ entry }) => {
      if (!q) return true;
      const hay = `${entry.name} ${entry.group || ""} ${entry.notes || ""}`.toLowerCase();
      return hay.includes(q);
    });

    if (filtered.length === 0) {
      listEl.appendChild(el("div", "eq-empty", "Nenhum item encontrado."));
      return;
    }

    for (const { entry, kind } of filtered.slice(0, 120)) {
      const row = el("div", "eq-cat-row");
      const info = el("div", "eq-cat-info");
      info.appendChild(el("strong", "", entry.name));
      const meta = [];
      if (entry.group) meta.push(entry.group);
      if (entry.dmg) meta.push(`Dano ${entry.dmg}`);
      if (entry.rd) meta.push(`RD ${entry.rd}`);
      if (entry.req) meta.push(`Req ${entry.req}`);
      if (entry.weight) meta.push(`${entry.weight}kg`);
      if (entry.comp) meta.push(`Comp ${entry.comp}`);
      if (kind === "drone") meta.push(`FOR ${entry.for} AGI ${entry.agi} MOV ${entry.mov} BAT ${entry.bat}`);
      if (kind === "vehicle") meta.push(`RES ${entry.res} MOV ${entry.mov} FOR ${entry.for} TAM ${entry.size}`);
      info.appendChild(el("span", "eq-cat-meta", meta.join(" · ")));
      if (entry.notes) info.appendChild(el("span", "eq-cat-notes", entry.notes));

      const price = calcMarketPrice(entry.comp || 0, rarityKey);
      const acts = el("div", "eq-cat-acts");
      acts.appendChild(el("span", "eq-price-tag", `${price} Ȼ`));
      if (currentCtx.isGm) {
        const addBtn = el("button", "btn btn-ghost sheets-mini-btn", "+ Add");
        addBtn.type = "button";
        addBtn.title = "Adicionar sem descontar dinheiro (apenas GM)";
        addBtn.addEventListener("click", () => addCatalogEntry(entry, kind, rarityKey, false));
        acts.appendChild(addBtn);
      }
      const buyBtn = el("button", "btn btn-primary sheets-mini-btn", "Comprar");
      buyBtn.type = "button";
      buyBtn.title = `Comprar descontando ${price} Ȼ`;
      buyBtn.addEventListener("click", () => addCatalogEntry(entry, kind, rarityKey, true));
      acts.appendChild(buyBtn);

      row.append(info, acts);
      listEl.appendChild(row);
    }
  }

  function openItemEditor(item) {
    if (!item || !currentCtx.editable) return;
    ensureModals();
    editingItemId = item.id;
    const { title, body } = editorModal._refs;
    title.textContent = `Editar · ${item.name}`;
    body.innerHTML = "";

    const grid = el("div", "eq-ed-grid");
    const addField = (lbl, inputEl) => {
      const wrap = el("label", "eq-ed-field");
      wrap.append(el("span", "", lbl), inputEl);
      grid.appendChild(wrap);
      return inputEl;
    };

    const nameInp = addField("Nome", Object.assign(document.createElement("input"), { type: "text", maxLength: 48, value: item.name || "" }));
    const catSel = addField("Categoria", document.createElement("select"));
    for (const [v, l] of [["weapon", "Arma"], ["armor", "Armadura/Escudo"], ["other", "Outro/Usável"]]) {
      const o = el("option", "", l); o.value = v; if (item.cat === v) o.selected = true; catSel.appendChild(o);
    }
    const locSel = addField("Local (Armadura)", document.createElement("select"));
    for (const loc of ARMOR_LOCATIONS) {
      const o = el("option", "", loc.label); o.value = loc.key; if (item.location === loc.key) o.selected = true; locSel.appendChild(o);
    }
    const qtyInp = addField("Qtd", Object.assign(document.createElement("input"), { type: "number", min: 1, step: 1, value: String(item.qty ?? 1) }));
    const dmgInp = addField("Dano", Object.assign(document.createElement("input"), { type: "text", maxLength: 24, value: item.dmg || "" }));
    const rangeInp = addField("Alcance", Object.assign(document.createElement("input"), { type: "text", maxLength: 16, value: item.range || "" }));
    const reqInp = addField("Req. FOR", Object.assign(document.createElement("input"), { type: "number", step: 0.5, min: 0, value: String(item.req ?? 0) }));
    const weightInp = addField("Peso (kg)", Object.assign(document.createElement("input"), { type: "number", step: 0.01, min: 0, value: String(item.weight ?? 0) }));
    const rdCurInp = addField("RD atual", Object.assign(document.createElement("input"), { type: "number", step: 1, min: 0, value: String(item.rdCur ?? item.rdMax ?? 0) }));
    const rdMaxInp = addField("RD máx", Object.assign(document.createElement("input"), { type: "number", step: 1, min: 0, value: String(item.rdMax ?? 0) }));
    const compInp = addField("Complexidade base", Object.assign(document.createElement("input"), { type: "number", step: 1, min: 0, value: String(item.comp ?? 0) }));
    const itemSizeInp = addField("Tam. do Item", Object.assign(document.createElement("input"), { type: "number", step: 1, min: -3, max: 10, value: String(item.itemSize ?? 0) }));
    const tempInp = addField("Temp. (+)", Object.assign(document.createElement("input"), { type: "number", step: 1, min: 0, value: String(item.temp ?? 0) }));
    const ammoCurInp = addField("Mun. atual", Object.assign(document.createElement("input"), { type: "number", step: 1, min: 0, value: String(item.ammoCur ?? 0) }));
    const ammoMaxInp = addField("Mun. máx", Object.assign(document.createElement("input"), { type: "number", step: 1, min: 0, value: String(item.ammoMax ?? 0) }));
    const strCargoInp = addField("+FOR Carga (ex. mochila)", Object.assign(document.createElement("input"), { type: "number", step: 1, min: 0, value: String(item.strBonusCargo ?? 0) }));

    const raritySel = addField("Raridade", document.createElement("select"));
    for (const r of RARITY_MULTIPLIERS) {
      const o = el("option", "", r.label); o.value = r.key; if ((item.rarity || "comum") === r.key) o.selected = true; raritySel.appendChild(o);
    }
    const modSel = addField("Modificação (×2 Comp)", document.createElement("select"));
    for (const m of MODIFICATIONS) {
      const o = el("option", "", m.label); o.value = m.key; if ((item.mod || "") === m.key) o.selected = true; modSel.appendChild(o);
    }
    const matSel = addField("Material", document.createElement("select"));
    for (const mt of MATERIALS) {
      const o = el("option", "", mt.label); o.value = mt.key; if ((item.material || "") === mt.key) o.selected = true; matSel.appendChild(o);
    }

    const notesInp = document.createElement("textarea");
    notesInp.rows = 2;
    notesInp.maxLength = 400;
    notesInp.value = item.notes || "";
    const notesWrap = el("label", "eq-ed-field eq-ed-full");
    notesWrap.append(el("span", "", "Descrição / Notas"), notesInp);
    grid.appendChild(notesWrap);
    body.appendChild(grid);

    // Seção de Itens Enfeitiçados (Fase 3)
    const draftEnchants = Array.isArray(item.enchants) ? item.enchants.map((e) => ({ ...e })) : [];
    const enchBox = el("div", "eq-ench-box");
    const enchHead = el("div", "eq-ench-head");
    const enchTitle = el("strong", "", "Feitiços / Encantamentos");
    const enchStats = el("span", "eq-ench-stats", "");
    enchHead.append(enchTitle, enchStats);
    enchBox.appendChild(enchHead);

    const enchList = el("div", "eq-ench-list");
    const renderEnchList = () => {
      enchList.innerHTML = "";
      let pos = 0; let neg = 0; let effLv = 0;
      for (let i = 0; i < draftEnchants.length; i++) {
        const en = draftEnchants[i];
        const rawLv = Math.round(toNum(en.level, 0));
        if (rawLv > 0) pos += rawLv; else neg += Math.abs(rawLv);
        const condRed = Math.max(0, Math.min(3, Math.round(toNum(en.condRed, 0))));
        const absR = Math.max(Math.ceil(Math.abs(rawLv) / 2), Math.abs(rawLv) - condRed);
        effLv += rawLv >= 0 ? absR : -absR;

        const row = el("div", "eq-ench-row");
        const nm = el("span", "eq-ench-name", en.name || en.key);
        const def = ENCHANTMENTS.find((x) => x.key === en.key);
        if (def) nm.title = def.desc;
        const lvInp = document.createElement("input");
        lvInp.type = "number"; lvInp.step = "1"; lvInp.value = String(rawLv);
        lvInp.className = "eq-ench-lv"; lvInp.title = "Nível do feitiço";
        lvInp.addEventListener("change", () => { en.level = Math.round(toNum(lvInp.value, 0)); renderEnchList(); });
        const condSel = document.createElement("select");
        condSel.className = "eq-ench-cond";
        for (const co of ENCHANT_COND_OPTIONS) {
          const o = el("option", "", co.label); o.value = String(co.value);
          if (condRed === co.value) o.selected = true;
          condSel.appendChild(o);
        }
        condSel.addEventListener("change", () => { en.condRed = Math.round(toNum(condSel.value, 0)); renderEnchList(); });
        const del = el("button", "btn btn-ghost sheets-mini-btn ctx-danger", "×");
        del.type = "button";
        del.addEventListener("click", () => { draftEnchants.splice(i, 1); renderEnchList(); });
        row.append(nm, el("span", "eq-ench-lbl", "Nv"), lvInp, condSel, del);
        enchList.appendChild(row);
      }
      const curseOver = neg > Math.floor(pos / 2);
      enchStats.textContent = `Nv. Efetivo: ${Math.max(0, effLv)} · +${pos}/-${neg}${curseOver ? " ⚠ Maldições > ½ positivos" : ""}`;
      enchStats.classList.toggle("is-over", curseOver);
    };
    renderEnchList();
    enchBox.appendChild(enchList);

    const addEnchRow = el("div", "eq-ench-add");
    const enchSel = document.createElement("select");
    for (const def of ENCHANTMENTS) {
      const grpLbl = def.group === "curse" ? "[Mald.] " : def.group === "mod" ? "[Mod.] " : "";
      const o = el("option", "", `${grpLbl}${def.name} (Nv ${def.defaultLvl})`);
      o.value = def.key;
      o.title = def.desc;
      enchSel.appendChild(o);
    }
    const addEnchBtn = el("button", "btn btn-ghost sheets-mini-btn", "+ Feitiço");
    addEnchBtn.type = "button";
    addEnchBtn.addEventListener("click", () => {
      const def = ENCHANTMENTS.find((x) => x.key === enchSel.value);
      if (!def) return;
      draftEnchants.push({ key: def.key, name: def.name, level: def.defaultLvl, condRed: 0 });
      renderEnchList();
    });
    addEnchRow.append(enchSel, addEnchBtn);
    enchBox.appendChild(addEnchRow);
    body.appendChild(enchBox);

    const actions = el("div", "modal-actions eq-ed-actions");
    const delBtn = el("button", "btn btn-ghost ctx-danger", "Excluir Item");
    delBtn.type = "button";
    delBtn.addEventListener("click", () => {
      currentEquip.items = (currentEquip.items || []).filter((x) => x.id !== editingItemId);
      editorModal.hidden = true;
      commitEquip();
    });
    const saveBtn = el("button", "btn btn-primary", "Salvar Item");
    saveBtn.type = "button";
    saveBtn.addEventListener("click", () => {
      const idx = (currentEquip.items || []).findIndex((x) => x.id === editingItemId);
      if (idx >= 0) {
        currentEquip.items[idx] = {
          ...currentEquip.items[idx],
          name: nameInp.value.trim().slice(0, 48) || "Item",
          cat: catSel.value,
          location: locSel.value,
          qty: Math.max(1, Math.round(toNum(qtyInp.value, 1))),
          dmg: dmgInp.value.trim().slice(0, 24),
          range: rangeInp.value.trim().slice(0, 16),
          req: Math.max(0, toNum(reqInp.value, 0)),
          weight: Math.max(0, toNum(weightInp.value, 0)),
          rdCur: Math.max(0, Math.round(toNum(rdCurInp.value, 0))),
          rdMax: Math.max(0, Math.round(toNum(rdMaxInp.value, 0))),
          comp: Math.max(0, Math.round(toNum(compInp.value, 0))),
          itemSize: Math.max(-3, Math.min(10, Math.round(toNum(itemSizeInp.value, 0)))),
          temp: Math.max(0, Math.round(toNum(tempInp.value, 0))),
          ammoCur: Math.max(0, Math.round(toNum(ammoCurInp.value, 0))),
          ammoMax: Math.max(0, Math.round(toNum(ammoMaxInp.value, 0))),
          strBonusCargo: Math.max(0, Math.round(toNum(strCargoInp.value, 0))),
          rarity: raritySel.value,
          mod: modSel.value,
          material: matSel.value,
          notes: notesInp.value.trim().slice(0, 400),
          enchants: draftEnchants
        };
        commitEquip();
      }
      editorModal.hidden = true;
    });
    actions.append(delBtn, saveBtn);
    body.appendChild(actions);

    editorModal.hidden = false;
  }

  function addCustomItem(cat) {
    if (!currentCtx.editable) return;
    if (!Array.isArray(currentEquip.items)) currentEquip.items = [];
    const newItem = {
      id: eqUid("it"),
      cat,
      group: "Personalizado",
      location: cat === "armor" ? "body" : "",
      name: cat === "weapon" ? "Nova Arma" : cat === "armor" ? "Nova Armadura" : "Novo Item",
      qty: 1,
      equipped: cat !== "other",
      dmg: cat === "weapon" ? "4ct" : "",
      range: cat === "weapon" ? "1" : "",
      pre: 0,
      req: 0,
      itemSize: 0,
      weight: 1,
      rdCur: 10,
      rdMax: 10,
      ammoCur: 0,
      ammoMax: 0,
      temp: 0,
      comp: 10,
      rarity: "comum",
      mod: "",
      material: "",
      specials: [],
      enchants: [],
      notes: ""
    };
    currentEquip.items.push(newItem);
    commitEquip();
    openItemEditor(newItem);
  }

  function buildItemRow(it, editable) {
    const eff = computeEffectiveItemStats(it, currentCtx.charSize);
    const reqOver = it.equipped && it.cat === "weapon" && eff.req > currentCtx.forTotal;
    const tr = el("tr", `${!it.equipped ? "eq-row-dim" : ""}${reqOver ? " eq-row-warn" : ""}`.trim());

    // Equipado
    const tdEq = el("td", "eq-c");
    const chk = document.createElement("input");
    chk.type = "checkbox";
    chk.checked = Boolean(it.equipped);
    chk.disabled = !editable;
    chk.title = "Equipado";
    chk.addEventListener("change", () => { it.equipped = chk.checked; commitEquip(); });
    tdEq.appendChild(chk);
    tr.appendChild(tdEq);

    // Nome + badges
    const tdName = el("td", "eq-name-cell");
    const nameWrap = el("div", "eq-name-wrap");
    nameWrap.appendChild(el("span", "eq-item-name", it.name || "Item"));
    if (it.mod) nameWrap.appendChild(el("span", "eq-badge", it.mod.toUpperCase()));
    if (it.material) {
      const mat = MATERIALS.find((m) => m.key === it.material);
      if (mat) nameWrap.appendChild(el("span", "eq-badge eq-badge-mat", mat.label.split(" ")[0]));
    }
    if (eff.enchantLevel > 0) {
      const eb = el("span", `eq-badge eq-badge-mag${eff.curseOverLimit ? " is-warn" : ""}`, `✦ Nv ${eff.enchantLevel}`);
      eb.title = (it.enchants || []).map((e) => `${e.name} (${e.level})`).join(", ");
      nameWrap.appendChild(eb);
    }
    if (reqOver) {
      const diff = eff.req - currentCtx.forTotal;
      const wb = el("span", "eq-badge eq-badge-err", `⚠ Req ${eff.req} (-${Math.ceil(diff * 2)} / ½ dano)`);
      nameWrap.appendChild(wb);
    }
    if (Array.isArray(it.specials) && it.specials.length > 0) {
      const spTxt = it.specials.join(", ");
      const spEl = el("span", "eq-sub-info", spTxt);
      spEl.title = it.specials.map((s) => `${s}: ${WEAPON_SPECIAL_ACTIONS[s] || ""}`).join("\n");
      tdName.append(nameWrap, spEl);
    } else if (it.notes) {
      tdName.append(nameWrap, el("span", "eq-sub-info", it.notes));
    } else {
      tdName.appendChild(nameWrap);
    }
    tr.appendChild(tdName);

    // Coluna específica por categoria
    if (it.cat === "weapon") {
      tr.appendChild(el("td", "eq-c eq-mono", `${eff.dmgNote || "—"}${eff.extraNote ? ` (${eff.extraNote})` : ""}`));
      tr.appendChild(el("td", "eq-c eq-mono", it.range || (eff.pre ? `Pre ${eff.pre}` : "—")));
      // Munição (se tiver)
      const tdAmmo = el("td", "eq-c");
      if (toNum(it.ammoMax, 0) > 0) {
        const aInp = document.createElement("input");
        aInp.type = "number"; aInp.min = "0"; aInp.max = String(it.ammoMax);
        aInp.value = String(it.ammoCur ?? 0); aInp.disabled = !editable;
        aInp.className = "eq-mini-inp";
        aInp.addEventListener("change", () => { it.ammoCur = Math.max(0, Math.round(toNum(aInp.value, 0))); commitEquip(); });
        tdAmmo.append(aInp, el("span", "eq-dim", `/${it.ammoMax}`));
      } else {
        tdAmmo.appendChild(el("span", "eq-dim", "—"));
      }
      tr.appendChild(tdAmmo);
    } else if (it.cat === "armor") {
      tr.appendChild(el("td", "eq-c", LOC_LABELS[it.location] || "Tronco"));
      tr.appendChild(el("td", "eq-c eq-mono", it.temp > 0 ? `+${it.temp}` : "0"));
    } else {
      const tdQ = el("td", "eq-c");
      const qInp = document.createElement("input");
      qInp.type = "number"; qInp.min = "1"; qInp.step = "1";
      qInp.value = String(it.qty ?? 1); qInp.disabled = !editable;
      qInp.className = "eq-mini-inp";
      qInp.addEventListener("change", () => { it.qty = Math.max(1, Math.round(toNum(qInp.value, 1))); commitEquip(); });
      tdQ.appendChild(qInp);
      tr.appendChild(tdQ);
    }

    // Req
    tr.appendChild(el("td", `eq-c eq-mono${eff.req === 0 ? " eq-dim" : ""}`, String(eff.req)));

    // RD atual/máx
    const tdRd = el("td", "eq-c");
    const rdInp = document.createElement("input");
    rdInp.type = "number"; rdInp.min = "0"; rdInp.step = "1";
    rdInp.value = String(it.rdCur ?? eff.rdMax); rdInp.disabled = !editable;
    rdInp.className = `eq-mini-inp${toNum(it.rdCur, 1) <= 0 ? " is-broken" : ""}`;
    rdInp.title = "RD atual / RD máx (0 = quebrado)";
    rdInp.addEventListener("change", () => { it.rdCur = Math.max(0, Math.round(toNum(rdInp.value, 0))); commitEquip(); });
    tdRd.append(rdInp, el("span", "eq-dim", `/${eff.rdMax}`));
    tr.appendChild(tdRd);

    // Peso
    const qty = Math.max(1, toNum(it.qty, 1));
    tr.appendChild(el("td", "eq-c eq-mono", `${round2(eff.weight * qty)}`));

    // Preço Ȼ
    tr.appendChild(el("td", "eq-c eq-mono eq-price-col", `${eff.marketPrice}Ȼ`));

    // Ações
    const tdAct = el("td", "eq-acts");
    if (editable) {
      if (it.cat === "weapon" && typeof onGenerateRoll === "function") {
        const rBtn = el("button", "btn btn-ghost sheets-mini-btn eq-roll-btn", "🎲");
        rBtn.type = "button";
        rBtn.title = "Criar Roll desta arma na aba Geral";
        rBtn.addEventListener("click", () => {
          const rNum = parseInt(String(it.range || "1"), 10);
          const dbMatch = String(eff.dmg || it.dmg || "").match(/\d+/);
          const dbNum = dbMatch ? Math.max(0, parseInt(dbMatch[0], 10)) : 0;
          const isRanged = eff.pre > 0 || rNum > 1;
          const guessSkill = /arco|besta|flecha/i.test(String(it.name || "")) ? "arquearia" : isRanged ? "armas_fogo" : "armas_brancas";
          onGenerateRoll(currentSheetId, {
            title: String(it.name || "Arma").slice(0, 32),
            combatSkillKey: guessSkill,
            weaponId: String(it.id || ""),
            talId: "",
            formula: "2d10",
            db: dbNum,
            dmgWeapon: dbNum,
            dmgTal: 0,
            dmgMod: 0,
            useNaturalDmg: false,
            dmgRaw: String(eff.dmg || it.dmg || "").slice(0, 24),
            pre: Math.max(0, Math.round(Number(eff.pre) || 0)),
            range: Number.isFinite(rNum) && rNum > 0 ? rNum : (eff.pre > 0 ? eff.pre * 2 : 1),
            rangeType: "circle",
            vfx: it.vfx || (eff.pre > 0 ? "shot" : "slash"),
            vfxDur: 0,
            costPm: 0,
            costPe: 0,
            costDc: 1,
            costPa: 1
          });
        });
        tdAct.appendChild(rBtn);
      }
      const edBtn = el("button", "btn btn-ghost sheets-mini-btn", "✎");
      edBtn.type = "button"; edBtn.title = "Editar item / Mod / Material / Feitiços";
      edBtn.addEventListener("click", () => openItemEditor(it));
      const delBtn = el("button", "btn btn-ghost sheets-mini-btn ctx-danger", "×");
      delBtn.type = "button"; delBtn.title = "Remover";
      delBtn.addEventListener("click", () => {
        currentEquip.items = (currentEquip.items || []).filter((x) => x.id !== it.id);
        commitEquip();
      });
      tdAct.append(edBtn, delBtn);
    }
    tr.appendChild(tdAct);
    return tr;
  }

  function renderCategoryCard(titleText, cat, headers, editable) {
    const card = el("section", "sheet-ctrl-card eq-card");
    const head = el("div", "sheet-base-title sheet-base-title-flex");
    head.appendChild(el("span", "", titleText));
    if (editable) {
      const btns = el("div", "eq-head-btns");
      const bCat = el("button", "btn btn-ghost sheets-mini-btn sheet-roll-add-btn", "+ Catálogo");
      bCat.type = "button";
      bCat.addEventListener("click", () => openCatalogModal(cat));
      btns.appendChild(bCat);
      if (currentCtx.isGm) {
        const bNew = el("button", "btn btn-ghost sheets-mini-btn sheet-roll-add-btn", "+ Livre");
        bNew.type = "button";
        bNew.addEventListener("click", () => addCustomItem(cat));
        btns.appendChild(bNew);
      }
      head.appendChild(btns);
    }
    card.appendChild(head);

    const list = (currentEquip.items || []).filter((x) => x && x.cat === cat);
    if (list.length === 0) {
      card.appendChild(el("div", "eq-empty", editable ? "Nenhum item ainda. Use + Catálogo ou + Livre." : "Nenhum item."));
      return card;
    }

    const wrap = el("div", "eq-table-wrap");
    const tbl = el("table", "eq-table");
    const thead = document.createElement("thead");
    const hr = document.createElement("tr");
    for (const h of headers) hr.appendChild(el("th", "", h));
    thead.appendChild(hr);
    const tbody = document.createElement("tbody");
    for (const it of list) tbody.appendChild(buildItemRow(it, editable));
    tbl.append(thead, tbody);
    wrap.appendChild(tbl);
    card.appendChild(wrap);
    return card;
  }

  function renderTreasuresCard(editable) {
    const card = el("section", "sheet-ctrl-card eq-card");
    const head = el("div", "sheet-base-title sheet-base-title-flex");
    head.appendChild(el("span", "", "TESOUROS"));
    if (editable) {
      const addBtn = el("button", "btn btn-ghost sheets-mini-btn sheet-roll-add-btn", "+ Tesouro");
      addBtn.type = "button";
      addBtn.addEventListener("click", () => {
        if (!Array.isArray(currentEquip.treasures)) currentEquip.treasures = [];
        currentEquip.treasures.push({
          id: eqUid("trs"), name: "Novo Tesouro", level: 1, xp: 0, ess: 3, sin: 3,
          pmCur: 13, pmMax: 13, pc: 10, accepted: true, notes: ""
        });
        commitEquip();
      });
      head.appendChild(addBtn);
    }
    card.appendChild(head);

    const list = Array.isArray(currentEquip.treasures) ? currentEquip.treasures : [];
    if (list.length === 0) {
      card.appendChild(el("div", "eq-empty", "Nenhum Tesouro ligado a esta ficha."));
      return card;
    }
    const wrap = el("div", "eq-mini-list");
    for (const tr of list) {
      const row = el("div", "eq-tr-row");
      const acc = document.createElement("input");
      acc.type = "checkbox"; acc.checked = tr.accepted !== false; acc.disabled = !editable;
      acc.title = "Aceito pelo portador? (+Nível na Guarda Mágica)";
      acc.addEventListener("change", () => { tr.accepted = acc.checked; commitEquip(); });

      const nm = document.createElement("input");
      nm.type = "text"; nm.value = tr.name || ""; nm.disabled = !editable; nm.className = "eq-tr-name";
      nm.addEventListener("change", () => { tr.name = nm.value.slice(0, 40); commitEquip(); });

      const mkN = (lbl, key, min = 0) => {
        const w = el("label", "eq-tr-stat");
        w.appendChild(el("span", "", lbl));
        const i = document.createElement("input");
        i.type = "number"; i.min = String(min); i.value = String(tr[key] ?? min);
        i.disabled = !editable; i.className = "eq-mini-inp";
        i.addEventListener("change", () => { tr[key] = Math.round(toNum(i.value, min)); commitEquip(); });
        w.appendChild(i);
        return w;
      };

      const del = el("button", "btn btn-ghost sheets-mini-btn ctx-danger", "×");
      del.type = "button"; del.hidden = !editable;
      del.addEventListener("click", () => {
        currentEquip.treasures = currentEquip.treasures.filter((x) => x.id !== tr.id);
        commitEquip();
      });

      row.append(acc, nm, mkN("Nv", "level", 1), mkN("ESS", "ess", 0), mkN("SIN", "sin", 0), mkN("PM", "pmCur", 0), mkN("PMx", "pmMax", 0), mkN("PC", "pc", 0), del);
      wrap.appendChild(row);
    }
    card.appendChild(wrap);
    return card;
  }

  function renderVehiclesCard(editable) {
    const card = el("section", "sheet-ctrl-card eq-card");
    const head = el("div", "sheet-base-title sheet-base-title-flex");
    head.appendChild(el("span", "", "DRONES & VEÍCULOS"));
    if (editable) {
      const btns = el("div", "eq-head-btns");
      const bD = el("button", "btn btn-ghost sheets-mini-btn sheet-roll-add-btn", "+ Drone");
      bD.type = "button"; bD.addEventListener("click", () => openCatalogModal("drone"));
      const bV = el("button", "btn btn-ghost sheets-mini-btn sheet-roll-add-btn", "+ Veículo");
      bV.type = "button"; bV.addEventListener("click", () => openCatalogModal("vehicle"));
      btns.append(bD, bV);
      head.appendChild(btns);
    }
    card.appendChild(head);

    const list = Array.isArray(currentEquip.vehicles) ? currentEquip.vehicles : [];
    if (list.length === 0) {
      card.appendChild(el("div", "eq-empty", "Nenhum Drone ou Veículo."));
      return card;
    }
    const wrap = el("div", "eq-mini-list");
    for (const v of list) {
      const row = el("div", "eq-veh-row");
      const badge = el("span", `eq-badge ${v.kind === "drone" ? "eq-badge-mag" : ""}`, v.kind === "drone" ? "DRONE" : "VEÍC.");
      const nm = el("strong", "", v.name);
      const stats = v.kind === "drone"
        ? `FOR ${v.for} · AGI ${v.agi} · RD ${v.rd} · RE ${v.re} · MOV ${v.mov} · TAM ${v.size} · BAT ${v.bat} · Comp ${v.comp}`
        : `RES ${v.res} · MOV ${v.mov} · RD ${v.rd} · FOR ${v.for} · TAM ${v.size} · Comp ${v.comp}`;
      const del = el("button", "btn btn-ghost sheets-mini-btn ctx-danger", "×");
      del.type = "button"; del.hidden = !editable;
      del.addEventListener("click", () => {
        currentEquip.vehicles = currentEquip.vehicles.filter((x) => x.id !== v.id);
        commitEquip();
      });
      row.append(badge, nm, el("span", "eq-cat-meta", stats), del);
      wrap.appendChild(row);
    }
    card.appendChild(wrap);
    return card;
  }

  function render() {
    if (!containerEl) return;
    containerEl.innerHTML = "";
    const { editable, forTotal, charSize, charLevel } = currentCtx;
    const sum = computeEquipmentSummary(currentEquip, charSize, charLevel);
    const effForCargo = Math.max(0, forTotal + sum.strBonusCargo);
    const cap = effForCargo * 5;
    const totalW = round2(sum.armas + sum.defesas + sum.outros);
    const overW = totalW > cap;
    const armorReqOver = sum.armorReq > forTotal;
    const magicOver = sum.enchantedActive > sum.enchantedLimit;

    // Barra de topo: Dinheiro (Ȼ), Carga e Alertas
    const topBar = el("div", "eq-topbar");
    const moneyBox = el("div", "eq-money-box");
    moneyBox.appendChild(el("span", "eq-money-sym", "Ȼ"));
    const moneyInp = document.createElement("input");
    moneyInp.type = "number"; moneyInp.step = "1"; moneyInp.min = "0";
    moneyInp.value = String(currentEquip.money ?? 0);
    moneyInp.disabled = !editable;
    moneyInp.className = "eq-money-inp";
    moneyInp.title = "Complexidade / Dinheiro disponível (Ȼ)";
    moneyInp.addEventListener("change", () => {
      currentEquip.money = Math.max(0, round2(toNum(moneyInp.value, 0)));
      commitEquip();
    });
    moneyBox.appendChild(moneyInp);

    const pills = el("div", "eq-summary-pills");
    pills.appendChild(el("span", `eq-pill${overW ? " is-err" : ""}`, `Carga: ${totalW}/${cap}kg (A:${sum.armas} · D:${sum.defesas} · O:${sum.outros})`));
    if (sum.strBonusCargo > 0) pills.appendChild(el("span", "eq-pill is-ok", `+${sum.strBonusCargo} FOR Carga`));
    pills.appendChild(el("span", `eq-pill${armorReqOver ? " is-err" : ""}`, `Req. Armadura: ${sum.armorReq}${armorReqOver ? ` (FOR ${forTotal} → -${(sum.armorReq - forTotal) * 2} AGI/MO)` : ""}`));
    if (sum.tempBonus > 0) pills.appendChild(el("span", "eq-pill is-warn", `Temp. +${sum.tempBonus}`));
    pills.appendChild(el("span", `eq-pill${magicOver ? " is-err" : ""}`, `Mágicos: ${sum.enchantedActive}/${sum.enchantedLimit}`));
    if (sum.treasureGmBonus > 0) pills.appendChild(el("span", "eq-pill is-ok", `Tesouro: +${sum.treasureGmBonus} GM`));

    topBar.append(moneyBox, pills);
    if (editable) {
      const catBtn = el("button", "btn btn-primary sheets-mini-btn", "+ Catálogo");
      catBtn.type = "button";
      catBtn.addEventListener("click", () => openCatalogModal("all"));
      topBar.appendChild(catBtn);
    }
    containerEl.appendChild(topBar);

    containerEl.appendChild(renderCategoryCard("ARMAS", "weapon", ["Eq", "Arma", "Dano", "Alc.", "Mun.", "Req", "RD", "kg", "Ȼ", ""], editable));
    containerEl.appendChild(renderCategoryCard("ARMADURAS & ESCUDOS", "armor", ["Eq", "Peça / Escudo", "Local", "Temp", "Req", "RD", "kg", "Ȼ", ""], editable));
    containerEl.appendChild(renderCategoryCard("ITENS USÁVEIS & OUTROS", "other", ["Eq", "Item", "Qtd", "Req", "RD", "kg", "Ȼ", ""], editable));

    const bottomGrid = el("div", "eq-bottom-grid");
    bottomGrid.append(renderTreasuresCard(editable), renderVehiclesCard(editable));
    containerEl.appendChild(bottomGrid);
  }

  return {
    setSheet(sheetId, equipData, ctx) {
      currentSheetId = sheetId || "";
      currentEquip = equipData
        ? {
            money: toNum(equipData.money, 0),
            items: Array.isArray(equipData.items) ? equipData.items.map((x) => ({ ...x })) : [],
            treasures: Array.isArray(equipData.treasures) ? equipData.treasures.map((x) => ({ ...x })) : [],
            vehicles: Array.isArray(equipData.vehicles) ? equipData.vehicles.map((x) => ({ ...x })) : []
          }
        : defaultEquipment();
      currentCtx = { ...currentCtx, ...ctx };
      render();
    },
    getSummary(equipData, charSize, charLevel) {
      return computeEquipmentSummary(equipData, charSize, charLevel);
    }
  };
}
