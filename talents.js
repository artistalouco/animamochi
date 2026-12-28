// talents.js — Controlador da sub-aba "Talentos & Falhas" dentro da Ficha (Anomalia).
// Gerencia Talentos Naturais (Físico, Mental, Social, Especial) e Falhas (Física, Mental, Sobrenatural),
// custos em PC ou PP (×2), limites e efeitos automáticos sobre atributos/derivados/carga/psicológicos.

import {
  TALENT_CATEGORIES,
  FLAW_CATEGORIES,
  EFFECT_FIELDS,
  NATURAL_TALENTS,
  FLAWS_CATALOG,
  HABILIDADES_CATALOG,
  computeTalentBonuses,
  formatEffectsSummary
} from "./talents-data.js?v=20261227bg";

function normSkill(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Avalia se a ficha atende ao requisito de perícia de uma Habilidade.
 * Exemplos:
 * - "Atletismo, Armas Brancas, Desarmado 6" -> qualquer uma >= 6
 * - "Desarmado 6 ou Medicina 6" -> qualquer par >= nível
 * - "4 na Perícia selecionada" -> qualquer perícia >= 4
 */
function checkSkillRequirement(reqStr, skillTotals) {
  const raw = String(reqStr || "").replace(/\[[^\]]+\]/g, "").trim();
  if (!raw || raw === "--" || raw === "-") return { ok: true, raw: "" };
  const skills = skillTotals || {};

  const selMatch = raw.match(/^(\d+)\s+na\s+per[ií]cia/i);
  if (selMatch) {
    const need = Number(selMatch[1]) || 0;
    const ok = Object.values(skills).some((v) => Number(v) >= need);
    return { ok, raw };
  }

  // Divide em alternativas por "ou" ou ","
  const parts = raw.split(/\s+ou\s+|,/i).map((p) => p.trim()).filter(Boolean);
  const parsed = parts.map((p) => {
    const m = p.match(/^(.+?)\s+(\d+)\s*$/);
    if (m) return { name: normSkill(m[1]), level: Number(m[2]) || 0 };
    return { name: normSkill(p), level: null };
  });

  // Se houver um nível só no final ("Atletismo, Armas Brancas, Desarmado 6"), propaga para trás
  let lastLevel = null;
  for (let i = parsed.length - 1; i >= 0; i--) {
    if (parsed[i].level !== null) lastLevel = parsed[i].level;
    else if (lastLevel !== null) parsed[i].level = lastLevel;
  }

  const checks = parsed.filter((x) => x.name && x.level !== null);
  if (checks.length === 0) return { ok: true, raw };

  const ok = checks.some((c) => (Number(skills[c.name]) || 0) >= c.level);
  return { ok, raw };
}

const CAT_LABELS = {
  ...Object.fromEntries([...TALENT_CATEGORIES, ...FLAW_CATEGORIES].map((c) => [c.key, c.label])),
  habilidade: "Habilidade"
};

function tUid(prefix = "tal") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function toInt(v, fallback = 0) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? n : fallback;
}

function el(tag, className = "", text = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== "") node.textContent = text;
  return node;
}

export function createTalentsController({ containerEl, onSave }) {
  let currentSheetId = "";
  let currentList = [];
  let currentCtx = {
    editable: false,
    isGm: false,
    pcTotal: 10,
    pcAttrs: 0,
    pcSize: 0,
    pcTalSob: 0,
    ppTotal: 0,
    ppSkills: 0,
    ppHab: 0,
    ppHabSob: 0,
    ppTec: 0,
    limFalha: 0,
    skillTotals: {}
  };

  let catalogModal = null;
  let editorModal = null;
  let editingId = null;

  function ensureModals() {
    if (!catalogModal) {
      catalogModal = el("div", "modal-backdrop");
      catalogModal.hidden = true;
      const card = el("div", "modal-card eq-modal-card");
      const head = el("div", "modal-header");
      head.appendChild(el("h3", "", "Catálogo · Talentos Naturais & Falhas"));
      const closeBtn = el("button", "btn btn-ghost", "Fechar");
      closeBtn.type = "button";
      closeBtn.addEventListener("click", () => { catalogModal.hidden = true; });
      head.appendChild(closeBtn);
      card.appendChild(head);

      const tools = el("div", "eq-cat-tools");
      const searchInp = el("input", "sheets-search-input");
      searchInp.type = "search";
      searchInp.placeholder = "Buscar talento ou falha...";
      const kindSel = el("select", "notes-select");
      for (const [v, l] of [["talent", "Talentos Naturais"], ["habilidade", "Habilidades"], ["flaw", "Falhas"]]) {
        const o = el("option", "", l); o.value = v; kindSel.appendChild(o);
      }
      const catSel = el("select", "notes-select");
      tools.append(searchInp, kindSel, catSel);
      card.appendChild(tools);

      const listEl = el("div", "eq-cat-list");
      card.appendChild(listEl);
      catalogModal.appendChild(card);
      catalogModal.addEventListener("click", (ev) => {
        if (ev.target === catalogModal) catalogModal.hidden = true;
      });
      document.body.appendChild(catalogModal);

      catalogModal._refs = { searchInp, kindSel, catSel, listEl };

      const populateCats = () => {
        const k = kindSel.value;
        catSel.innerHTML = "";
        const allOpt = el("option", "", "Todas categorias"); allOpt.value = "all"; catSel.appendChild(allOpt);
        const src = k === "flaw" ? FLAW_CATEGORIES : k === "habilidade" ? [] : TALENT_CATEGORIES;
        for (const c of src) {
          const o = el("option", "", c.label); o.value = c.key; catSel.appendChild(o);
        }
        catSel.hidden = k === "habilidade";
      };
      populateCats();
      catalogModal._populateCats = populateCats;

      kindSel.addEventListener("change", () => { populateCats(); renderCatalogList(); });
      catSel.addEventListener("change", () => renderCatalogList());
      searchInp.addEventListener("input", () => renderCatalogList());
    }

    if (!editorModal) {
      editorModal = el("div", "modal-backdrop");
      editorModal.hidden = true;
      const card = el("div", "modal-card eq-editor-card");
      const head = el("div", "modal-header");
      const title = el("h3", "", "Editar Talento / Falha");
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

  function commit() {
    if (typeof onSave === "function" && currentSheetId) {
      onSave(currentSheetId, currentList);
    }
    render();
  }

  function addFromCatalog(def, payWith = "pc", tierIdx = 0) {
    if (!currentCtx.editable) return;
    if (def.kind === "habilidade") {
      const reqCheck = checkSkillRequirement(def.req, currentCtx.skillTotals);
      if (!reqCheck.ok) return;
    }
    const tier = Array.isArray(def.tiers) && def.tiers[tierIdx] ? def.tiers[tierIdx] : null;
    const entry = {
      id: tUid(def.kind === "flaw" ? "flw" : "tal"),
      refId: def.id,
      kind: def.kind,
      cat: def.cat,
      name: def.name,
      tierLabel: tier ? tier.label : "",
      cost: tier ? tier.cost : def.cost,
      qty: 1,
      repeatable: Boolean(def.repeatable),
      payWith: def.kind === "flaw" ? "pc" : payWith,
      req: def.req || "",
      desc: tier ? `${def.desc} ${tier.desc}` : def.desc,
      notes: "",
      tiers: Array.isArray(def.tiers) ? def.tiers : null,
      effects: def.effects ? { ...def.effects } : {}
    };
    currentList.push(entry);
    commit();
  }

  function openCatalogModal(defaultKind = "talent") {
    ensureModals();
    catalogModal._refs.kindSel.value = defaultKind;
    catalogModal._populateCats();
    catalogModal._refs.searchInp.value = "";
    renderCatalogList();
    catalogModal.hidden = false;
    catalogModal._refs.searchInp.focus();
  }

  function renderCatalogList() {
    if (!catalogModal) return;
    const { searchInp, kindSel, catSel, listEl } = catalogModal._refs;
    const q = searchInp.value.trim().toLowerCase();
    const kind = kindSel.value;
    const cat = catSel.value;
    listEl.innerHTML = "";

    const source = kind === "flaw" ? FLAWS_CATALOG : kind === "habilidade" ? HABILIDADES_CATALOG : NATURAL_TALENTS;
    const filtered = source.filter((item) => {
      if (kind !== "habilidade" && cat !== "all" && item.cat !== cat) return false;
      if (!q) return true;
      return `${item.name} ${item.req || ""} ${item.desc || ""}`.toLowerCase().includes(q);
    });

    if (filtered.length === 0) {
      listEl.appendChild(el("div", "eq-empty", "Nenhum item encontrado."));
      return;
    }

    for (const def of filtered) {
      const row = el("div", "eq-cat-row");
      const info = el("div", "eq-cat-info");
      const titleLine = el("div", "eq-name-wrap");
      titleLine.appendChild(el("strong", "", def.name));
      titleLine.appendChild(el("span", `eq-badge ${def.kind === "flaw" ? "eq-badge-err" : ""}`, CAT_LABELS[def.cat] || def.cat));
      const reqCheck = def.kind === "habilidade"
        ? checkSkillRequirement(def.req, currentCtx.skillTotals)
        : { ok: true, raw: "" };
      if (def.repeatable) titleLine.appendChild(el("span", "eq-badge eq-badge-mat", "R"));
      if (def.req) {
        const rBadge = el("span", `eq-badge ${reqCheck.ok ? "eq-badge-ok" : "eq-badge-err"}`, `${reqCheck.ok ? "✓" : "✕"} Req: ${def.req}`);
        rBadge.title = reqCheck.ok ? "Requisito de perícia atendido" : "Perícia da ficha não atinge o requisito";
        titleLine.appendChild(rBadge);
      }
      const fx = formatEffectsSummary(def.effects, 1);
      if (fx) titleLine.appendChild(el("span", "eq-badge eq-badge-mag", fx));
      info.appendChild(titleLine);
      if (def.desc) info.appendChild(el("span", "eq-cat-notes", def.desc));

      const acts = el("div", "eq-cat-acts");
      let tierSel = null;
      if (Array.isArray(def.tiers) && def.tiers.length > 0) {
        tierSel = document.createElement("select");
        tierSel.className = "notes-select";
        def.tiers.forEach((t, idx) => {
          const o = el("option", "", `${t.label} (${t.cost} PC)`);
          o.value = String(idx);
          tierSel.appendChild(o);
        });
        acts.appendChild(tierSel);
      } else {
        acts.appendChild(el("span", `eq-price-tag${def.kind === "flaw" ? " tal-flaw-pts" : ""}`, `${def.kind === "flaw" ? `+${def.cost}` : def.cost} PC`));
      }

      if (def.kind === "flaw") {
        const b = el("button", "btn btn-primary sheets-mini-btn", "+ Adicionar");
        b.type = "button";
        b.addEventListener("click", () => addFromCatalog(def, "pc", tierSel ? Number(tierSel.value) : 0));
        acts.appendChild(b);
      } else {
        const bPc = el("button", "btn btn-primary sheets-mini-btn", "+ PC");
        bPc.type = "button";
        bPc.disabled = !reqCheck.ok;
        bPc.title = reqCheck.ok ? "Adquirir usando Pontos de Criação (PC)" : `Requisito não atendido (${def.req})`;
        bPc.addEventListener("click", () => addFromCatalog(def, "pc", tierSel ? Number(tierSel.value) : 0));
        const bPp = el("button", "btn btn-ghost sheets-mini-btn", "+ PP×2");
        bPp.type = "button";
        bPp.disabled = !reqCheck.ok;
        bPp.title = reqCheck.ok ? "Adquirir usando Pontos de Perícia (dobro do custo em PC)" : `Requisito não atendido (${def.req})`;
        bPp.addEventListener("click", () => addFromCatalog(def, "pp", tierSel ? Number(tierSel.value) : 0));
        acts.append(bPc, bPp);
      }

      row.append(info, acts);
      listEl.appendChild(row);
    }
  }

  function openEditor(entry) {
    if (!entry || !currentCtx.editable) return;
    ensureModals();
    editingId = entry.id;
    const { title, body } = editorModal._refs;
    title.textContent = `Editar · ${entry.name}`;
    body.innerHTML = "";

    const grid = el("div", "eq-ed-grid");
    const addF = (lbl, inp) => {
      const w = el("label", "eq-ed-field");
      w.append(el("span", "", lbl), inp);
      grid.appendChild(w);
      return inp;
    };

    const nameInp = addF("Nome", Object.assign(document.createElement("input"), { type: "text", maxLength: 48, value: entry.name || "" }));
    const costInp = addF(entry.kind === "flaw" ? "Retorno (PC)" : "Custo unit. (PC)", Object.assign(document.createElement("input"), { type: "number", min: 0, step: 1, value: String(entry.cost ?? 0) }));
    const qtyInp = addF("Qtd / Níveis", Object.assign(document.createElement("input"), { type: "number", min: 1, step: 1, value: String(entry.qty ?? 1) }));

    let paySel = null;
    if (entry.kind !== "flaw") {
      paySel = addF("Pago com", document.createElement("select"));
      for (const [v, l] of [["pc", "PC (normal)"], ["pp", "PP (×2 custo)"]]) {
        const o = el("option", "", l); o.value = v; if ((entry.payWith || "pc") === v) o.selected = true; paySel.appendChild(o);
      }
    }

    const tierInp = addF("Opção / Tier", Object.assign(document.createElement("input"), { type: "text", maxLength: 32, value: entry.tierLabel || "" }));
    const catSel = addF("Categoria", document.createElement("select"));
    const cats = entry.kind === "flaw" ? FLAW_CATEGORIES : TALENT_CATEGORIES;
    for (const c of cats) {
      const o = el("option", "", c.label); o.value = c.key; if (entry.cat === c.key) o.selected = true; catSel.appendChild(o);
    }

    const notesInp = document.createElement("textarea");
    notesInp.rows = 2; notesInp.maxLength = 300; notesInp.value = entry.notes || "";
    const nWrap = el("label", "eq-ed-field eq-ed-full");
    nWrap.append(el("span", "", "Detalhe / Escolha (ex.: qual sentido, aliado, substância, terreno)"), notesInp);
    grid.appendChild(nWrap);
    body.appendChild(grid);

    // Modificadores automáticos na ficha (efeitos)
    const fxBox = el("div", "eq-ench-box tal-fx-box");
    const fxHead = el("div", "eq-ench-head");
    fxHead.append(el("strong", "", "Efeitos automáticos na ficha (por nível/qtd)"));
    fxBox.appendChild(fxHead);

    const fxGrid = el("div", "tal-fx-grid");
    const fxInputs = new Map();
    const curFx = entry.effects && typeof entry.effects === "object" ? entry.effects : {};
    for (const f of EFFECT_FIELDS) {
      const w = el("label", "tal-fx-field");
      w.appendChild(el("span", "", f.label));
      const i = document.createElement("input");
      i.type = "number"; i.step = "1";
      i.value = String(toInt(curFx[f.key], 0));
      i.disabled = !currentCtx.isGm && Boolean(entry.refId);
      w.appendChild(i);
      fxGrid.appendChild(w);
      fxInputs.set(f.key, i);
    }
    fxBox.appendChild(fxGrid);
    if (!currentCtx.isGm && entry.refId) {
      fxBox.appendChild(el("div", "eq-cat-notes", "Efeitos de itens oficiais do catálogo só podem ser alterados pelo GM."));
    }
    body.appendChild(fxBox);

    const actions = el("div", "modal-actions eq-ed-actions");
    const delBtn = el("button", "btn btn-ghost ctx-danger", "Excluir");
    delBtn.type = "button";
    delBtn.addEventListener("click", () => {
      currentList = currentList.filter((x) => x.id !== editingId);
      editorModal.hidden = true;
      commit();
    });
    const saveBtn = el("button", "btn btn-primary", "Salvar");
    saveBtn.type = "button";
    saveBtn.addEventListener("click", () => {
      const idx = currentList.findIndex((x) => x.id === editingId);
      if (idx >= 0) {
        const nextEffects = {};
        if (currentCtx.isGm || !entry.refId) {
          for (const [k, inp] of fxInputs.entries()) {
            const v = toInt(inp.value, 0);
            if (v !== 0) nextEffects[k] = v;
          }
        } else {
          Object.assign(nextEffects, entry.effects || {});
        }
        currentList[idx] = {
          ...currentList[idx],
          name: nameInp.value.trim().slice(0, 48) || entry.name,
          cost: Math.max(0, toInt(costInp.value, 0)),
          qty: Math.max(1, toInt(qtyInp.value, 1)),
          payWith: paySel ? paySel.value : "pc",
          tierLabel: tierInp.value.trim().slice(0, 32),
          cat: catSel.value,
          notes: notesInp.value.trim().slice(0, 300),
          effects: nextEffects
        };
        commit();
      }
      editorModal.hidden = true;
    });
    actions.append(delBtn, saveBtn);
    body.appendChild(actions);

    editorModal.hidden = false;
  }

  function addCustom(kind) {
    if (!currentCtx.isGm || !currentCtx.editable) return;
    const entry = {
      id: tUid(kind === "flaw" ? "flw" : "tal"),
      refId: "",
      kind,
      cat: kind === "flaw" ? "fisica" : "fisico",
      name: kind === "flaw" ? "Nova Falha" : "Novo Talento",
      tierLabel: "",
      cost: 1,
      qty: 1,
      repeatable: true,
      payWith: "pc",
      desc: "",
      notes: "",
      effects: {}
    };
    currentList.push(entry);
    commit();
    openEditor(entry);
  }

  function renderSectionCard(titleText, kind, editable) {
    const card = el("section", "sheet-ctrl-card eq-card");
    const head = el("div", "sheet-base-title sheet-base-title-flex");
    head.appendChild(el("span", "", titleText));
    if (editable) {
      const btns = el("div", "eq-head-btns");
      const bCat = el("button", "btn btn-ghost sheets-mini-btn sheet-roll-add-btn", "+ Catálogo");
      bCat.type = "button";
      bCat.addEventListener("click", () => openCatalogModal(kind));
      btns.appendChild(bCat);
      if (currentCtx.isGm) {
        const bNew = el("button", "btn btn-ghost sheets-mini-btn sheet-roll-add-btn", "+ Livre");
        bNew.type = "button";
        bNew.addEventListener("click", () => addCustom(kind));
        btns.appendChild(bNew);
      }
      head.appendChild(btns);
    }
    card.appendChild(head);

    const list = currentList.filter((x) => {
      if (!x) return false;
      if (kind === "flaw") return x.kind === "flaw";
      if (kind === "habilidade") return x.kind === "habilidade";
      return x.kind !== "flaw" && x.kind !== "habilidade";
    });
    if (list.length === 0) {
      card.appendChild(el("div", "eq-empty", editable ? "Nenhum registro ainda. Use + Catálogo para adicionar." : "Nenhum registro."));
      return card;
    }

    const wrap = el("div", "eq-table-wrap");
    const tbl = el("table", "eq-table");
    const thead = document.createElement("thead");
    const hr = document.createElement("tr");
    const headers = kind === "flaw"
      ? ["Falha", "Cat.", "Qtd", "PC +", ""]
      : ["Talento", "Cat.", "Qtd", "Pago", "Custo", ""];
    for (const h of headers) hr.appendChild(el("th", "", h));
    thead.appendChild(hr);
    const tbody = document.createElement("tbody");

    for (const en of list) {
      const tr = el("tr", "");
      const tdName = el("td", "eq-name-cell");
      const nw = el("div", "eq-name-wrap");
      nw.appendChild(el("span", "eq-item-name", en.name));
      if (en.tierLabel) nw.appendChild(el("span", "eq-badge", en.tierLabel));
      if (en.req) {
        const rc = en.kind === "habilidade" ? checkSkillRequirement(en.req, currentCtx.skillTotals) : { ok: true };
        nw.appendChild(el("span", `eq-badge ${rc.ok ? "eq-badge-ok" : "eq-badge-err"}`, `${rc.ok ? "✓" : "✕"} Req: ${en.req}`));
      }
      const fx = formatEffectsSummary(en.effects, en.qty || 1);
      if (fx) nw.appendChild(el("span", "eq-badge eq-badge-mag", fx));
      tdName.appendChild(nw);
      if (en.notes) tdName.appendChild(el("span", "eq-sub-info", en.notes));
      else if (en.desc) tdName.appendChild(el("span", "eq-sub-info", en.desc));
      tr.appendChild(tdName);

      tr.appendChild(el("td", "eq-c", CAT_LABELS[en.cat] || en.cat));

      const tdQ = el("td", "eq-c");
      const qInp = document.createElement("input");
      qInp.type = "number"; qInp.min = "1"; qInp.step = "1";
      qInp.value = String(en.qty ?? 1);
      qInp.disabled = !editable;
      qInp.className = "eq-mini-inp";
      qInp.addEventListener("change", () => { en.qty = Math.max(1, toInt(qInp.value, 1)); commit(); });
      tdQ.appendChild(qInp);
      tr.appendChild(tdQ);

      const totUnit = Math.max(0, toInt(en.cost, 0)) * Math.max(1, toInt(en.qty, 1));
      if (kind !== "flaw") {
        const tdPay = el("td", "eq-c");
        const pSel = document.createElement("select");
        pSel.className = "eq-mini-sel";
        pSel.disabled = !editable;
        for (const [v, l] of [["pc", "PC"], ["pp", "PP"]]) {
          const o = el("option", "", l); o.value = v; if ((en.payWith || "pc") === v) o.selected = true; pSel.appendChild(o);
        }
        pSel.addEventListener("change", () => { en.payWith = pSel.value; commit(); });
        tdPay.appendChild(pSel);
        tr.appendChild(tdPay);

        const costLabel = en.payWith === "pp" ? `-${totUnit * 2} PP` : `-${totUnit} PC`;
        tr.appendChild(el("td", `eq-c eq-mono ${en.payWith === "pp" ? "tal-cost-pp" : "eq-price-col"}`, costLabel));
      } else {
        tr.appendChild(el("td", "eq-c eq-mono tal-flaw-pts", `+${totUnit} PC`));
      }

      const tdAct = el("td", "eq-acts");
      if (editable) {
        const edBtn = el("button", "btn btn-ghost sheets-mini-btn", "✎");
        edBtn.type = "button"; edBtn.title = "Editar";
        edBtn.addEventListener("click", () => openEditor(en));
        const delBtn = el("button", "btn btn-ghost sheets-mini-btn ctx-danger", "×");
        delBtn.type = "button"; delBtn.title = "Remover";
        delBtn.addEventListener("click", () => {
          currentList = currentList.filter((x) => x.id !== en.id);
          commit();
        });
        tdAct.append(edBtn, delBtn);
      }
      tr.appendChild(tdAct);
      tbody.appendChild(tr);
    }

    tbl.append(thead, tbody);
    wrap.appendChild(tbl);
    card.appendChild(wrap);
    return card;
  }

  function render() {
    if (!containerEl) return;
    containerEl.innerHTML = "";
    const ctx = currentCtx;
    const b = computeTalentBonuses(currentList);

    const pcRest = ctx.pcTotal - ctx.pcAttrs - ctx.pcSize - b.talPcCost - ctx.pcTalSob + b.flawsPcGain;
    const ppTotWithTal = ctx.ppTotal + b.pp;
    const ppRest = ppTotWithTal - ctx.ppSkills - b.talPpCost - ctx.ppHab - ctx.ppHabSob - ctx.ppTec;
    const flawOverLimit = ctx.limFalha > 0 && b.flawsPcGain > ctx.limFalha;

    // Barra de saldo PC / PP bem evidente
    const top = el("div", "eq-topbar tal-topbar");
    const pcCard = el("div", `tal-saldo-box${pcRest < 0 ? " is-err" : " is-ok"}`);
    pcCard.append(el("span", "tal-saldo-lbl", "PC RESTANTE"), el("strong", "tal-saldo-val", String(pcRest)));
    const ppCard = el("div", `tal-saldo-box${ppRest < 0 ? " is-err" : " is-ok"}`);
    ppCard.append(el("span", "tal-saldo-lbl", "PP RESTANTE"), el("strong", "tal-saldo-val", String(ppRest)));

    const pills = el("div", "eq-summary-pills");
    pills.appendChild(el("span", "eq-pill", `PC Total: ${ctx.pcTotal} · Atr: -${ctx.pcAttrs} · Tam: -${ctx.pcSize}`));
    pills.appendChild(el("span", "eq-pill", `Talentos: -${b.talPcCost} PC${b.talPpCost > 0 ? ` / -${b.talPpCost} PP` : ""}`));
    pills.appendChild(el("span", `eq-pill${flawOverLimit ? " is-err" : " is-ok"}`, `Falhas: +${b.flawsPcGain} PC${ctx.limFalha > 0 ? ` / Lim. ${ctx.limFalha}` : ""}`));
    if (b.pp > 0) pills.appendChild(el("span", "eq-pill is-ok", `PP de Talentos: +${b.pp}`));
    const fxAll = formatEffectsSummary(b, 1);
    if (fxAll) pills.appendChild(el("span", "eq-pill eq-badge-mag", fxAll));

    top.append(pcCard, ppCard, pills);
    containerEl.appendChild(top);

    containerEl.appendChild(renderSectionCard("TALENTOS NATURAIS", "talent", ctx.editable));
    containerEl.appendChild(renderSectionCard("HABILIDADES", "habilidade", ctx.editable));
    containerEl.appendChild(renderSectionCard("FALHAS (FÍSICAS, MENTAIS & SOBRENATURAIS)", "flaw", ctx.editable));
  }

  return {
    setSheet(sheetId, list, ctx) {
      currentSheetId = sheetId || "";
      currentList = Array.isArray(list) ? list.map((x) => ({ ...x, effects: x.effects ? { ...x.effects } : {} })) : [];
      currentCtx = { ...currentCtx, ...ctx };
      render();
    }
  };
}
