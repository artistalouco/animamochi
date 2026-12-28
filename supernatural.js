// supernatural.js — Controlador da sub-aba "Sobrenaturais" dentro da Ficha (Anomalia).
// Cards em 2 níveis (óptica rápida com chips ESS/DT e modificadores semânticos) +
// Montador Visual de Opções com recibo fixo, saldo ao vivo e grade de cards clicáveis.

import {
  SUP_KIND_LABELS,
  SUPERNATURAL_TALENTS,
  UNIVERSAL_OPTIONS,
  calcSupernaturalCost,
  computeSupernaturalTotals,
  formatEssRange,
  formatEssDuration
} from "./supernatural-data.js?v=20261228q";
import { renderSupernaturalTree } from "./supernatural-tree.js?v=20261228q";

function sUid(prefix = "sup") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function toInt(v, fallback = 0) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? n : fallback;
}

function sanitizeRichHtml(raw) {
  const tpl = document.createElement("template");
  tpl.innerHTML = String(raw || "");
  const allowed = new Set(["B", "STRONG", "I", "EM", "U", "S", "STRIKE", "UL", "OL", "LI", "BR", "P", "DIV", "FONT", "SPAN"]);
  const cleanNode = (node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        if (!allowed.has(child.tagName)) {
          const text = document.createTextNode(child.textContent || "");
          node.replaceChild(text, child);
          continue;
        }
        for (const attr of Array.from(child.attributes)) {
          const name = attr.name.toLowerCase();
          if (child.tagName === "FONT" && (name === "face" || name === "size")) continue;
          child.removeAttribute(attr.name);
        }
        cleanNode(child);
      }
    }
  };
  cleanNode(tpl.content);
  return tpl.innerHTML;
}

function buildRichNotesWidget(initialHtml, editable, onSaveHtml) {
  const wrap = el("div", "sup-notes-paper-wrap");
  const toolbar = el("div", "notes-toolbar sup-notes-toolbar");
  const fontSel = document.createElement("select");
  fontSel.className = "notes-select";
  fontSel.disabled = !editable;
  for (const [val, lbl] of [["system-ui, sans-serif", "Sans"], ["Georgia, serif", "Serif"], ["ui-monospace, monospace", "Mono"]]) {
    const o = el("option", "", lbl); o.value = val; fontSel.appendChild(o);
  }
  const sizeSel = document.createElement("select");
  sizeSel.className = "notes-select";
  sizeSel.disabled = !editable;
  for (const [val, lbl] of [["2", "P"], ["3", "M"], ["4", "G"], ["5", "GG"]]) {
    const o = el("option", "", lbl); o.value = val; if (val === "3") o.selected = true; sizeSel.appendChild(o);
  }
  const btns = el("div", "notes-buttons");
  const editor = el("div", "private-notes-editor sup-notes-paper");
  editor.contentEditable = editable ? "true" : "false";
  editor.setAttribute("data-placeholder", "Anotações deste talento...");
  editor.innerHTML = sanitizeRichHtml(initialHtml);

  const exec = (cmd, val = null) => {
    if (!editable) return;
    editor.focus();
    document.execCommand(cmd, false, val);
    if (typeof onSaveHtml === "function") onSaveHtml(sanitizeRichHtml(editor.innerHTML));
  };
  fontSel.addEventListener("change", () => exec("fontName", fontSel.value));
  sizeSel.addEventListener("change", () => exec("fontSize", sizeSel.value));

  for (const [cmd, lbl, ttl] of [
    ["bold", "N", "Negrito"],
    ["italic", "I", "Itálico"],
    ["underline", "S", "Sublinhado"],
    ["strikeThrough", "T", "Tachado"],
    ["insertUnorderedList", "•", "Lista"]
  ]) {
    const b = el("button", "note-fmt-btn", lbl);
    b.type = "button"; b.title = ttl; b.disabled = !editable;
    if (cmd === "bold") b.style.fontWeight = "800";
    if (cmd === "italic") b.style.fontStyle = "italic";
    if (cmd === "underline") b.style.textDecoration = "underline";
    if (cmd === "strikeThrough") b.style.textDecoration = "line-through";
    b.addEventListener("mousedown", (ev) => { ev.preventDefault(); exec(cmd); });
    btns.appendChild(b);
  }

  let saveTimer = null;
  editor.addEventListener("input", () => {
    if (!editable) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (typeof onSaveHtml === "function") onSaveHtml(sanitizeRichHtml(editor.innerHTML));
    }, 350);
  });

  toolbar.append(fontSel, sizeSel, btns);
  wrap.append(toolbar, editor);
  return wrap;
}

function el(tag, className = "", text = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== "") node.textContent = text;
  return node;
}

function extractPaText(metaStr, descStr) {
  const txt = `${metaStr || ""} ${descStr || ""}`;
  const m = txt.match(/(\d+)\s*PA\b/i);
  if (m) return `${m[1]} PA`;
  if (/passiv/i.test(metaStr || "")) return "Passivo (0 PA)";
  if (/componente/i.test(metaStr || "")) return "Componente";
  if (/livre/i.test(metaStr || "")) return "Ação Livre";
  return "1 PA";
}

function parseMetaSpecs(metaStr, descStr, ess, level, isMajor) {
  const raw = String(metaStr || "").trim();
  const low = raw.toLowerCase();
  const dur = formatEssDuration(raw, ess) || (isMajor ? "Ver descrição" : "—");
  const rng = formatEssRange(raw, ess) || "Ver descrição";
  let hit = "Especial";
  if (low.includes("concentrado")) hit = "Concentrado";
  else if (low.includes("disperso")) hit = "Disperso";
  else if (low.includes("área") || low.includes("area")) hit = "Área";
  else if (low.includes("aura")) hit = "Aura";
  const pa = extractPaText(raw, descStr);
  const dt = isMajor ? `DT ${10 + level} (10 + Nv)` : "Alvo ≠ si (vs GM)";
  const pm = isMajor ? "5 PM" : "0 PM";
  return [
    { label: "Duração", val: dur, cls: "sup-chip-dur" },
    { label: "PA", val: pa, cls: "" },
    { label: "Custo PM", val: pm, cls: isMajor ? "sup-chip-hit" : "sup-chip-ok" },
    { label: "Dificuldade de Teste", val: dt, cls: "sup-chip-dt" },
    { label: "Alcance", val: rng, cls: "sup-chip-rng" },
    { label: "Acerto", val: hit, cls: "sup-chip-hit" }
  ];
}

function parseMetaChips(metaStr, ess) {
  const raw = String(metaStr || "").trim();
  const chips = [];
  const dur = formatEssDuration(raw, ess);
  const rng = formatEssRange(raw, ess);
  if (dur) chips.push({ label: "Duração", val: dur, cls: "sup-chip-dur" });
  if (rng) chips.push({ label: "Alcance", val: rng, cls: "sup-chip-rng" });
  const low = raw.toLowerCase();
  if (low.includes("concentrado")) chips.push({ label: "Acerto", val: "Concentrado", cls: "sup-chip-hit" });
  else if (low.includes("disperso")) chips.push({ label: "Acerto", val: "Disperso", cls: "sup-chip-hit" });
  else if (low.includes("área") || low.includes("area")) chips.push({ label: "Acerto", val: "Área", cls: "sup-chip-hit" });
  else if (low.includes("aura")) chips.push({ label: "Acerto", val: "Aura", cls: "sup-chip-hit" });
  if (chips.length === 0 && raw) chips.push({ label: "Info", val: raw, cls: "" });
  return chips;
}

function getOptTone(opt) {
  if (Number(opt.mult) > 1) return "mult";
  if (Number(opt.cost) < 0) return "lim";
  return "imp";
}

function getOptPriceBadgeText(opt) {
  if (Number(opt.mult) > 1) return `×${opt.mult}`;
  const c = Number(opt.cost) || 0;
  const s = c > 0 ? `+${c}` : String(c);
  return opt.perLevel ? `${s}/Nv` : s;
}

export function createSupernaturalController({ containerEl, onSave }) {
  let currentSheetId = "";
  let currentList = [];
  let expandedIds = new Set();
  const cardSelectedKey = new Map();
  const cardJustActivated = new Map();
  let currentCtx = {
    editable: false,
    isGm: false,
    level: 1,
    essTotal: 3,
    pcRestBase: 0,
    ppRestBase: 0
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
      head.appendChild(el("h3", "", "Catálogo · Talentos Sobrenaturais"));
      const closeBtn = el("button", "btn btn-ghost", "Fechar");
      closeBtn.type = "button";
      closeBtn.addEventListener("click", () => { catalogModal.hidden = true; });
      head.appendChild(closeBtn);
      card.appendChild(head);

      const tools = el("div", "eq-cat-tools");
      const searchInp = el("input", "sheets-search-input");
      searchInp.type = "search";
      searchInp.placeholder = "Buscar talento sobrenatural (ex.: Cura, Barreira, Cronocinese)...";
      const kindSel = el("select", "notes-select");
      for (const [v, l] of [["all", "Todos"], ["habilidade", "Habilidades"], ["propriedade", "Propriedades"], ["talento", "Talentos"]]) {
        const o = el("option", "", l); o.value = v; kindSel.appendChild(o);
      }
      tools.append(searchInp, kindSel);
      card.appendChild(tools);

      const listEl = el("div", "eq-cat-list");
      card.appendChild(listEl);
      catalogModal.appendChild(card);
      catalogModal.addEventListener("click", (ev) => {
        if (ev.target === catalogModal) catalogModal.hidden = true;
      });
      document.body.appendChild(catalogModal);
      catalogModal._refs = { searchInp, kindSel, listEl };
      searchInp.addEventListener("input", () => renderCatalogList());
      kindSel.addEventListener("change", () => renderCatalogList());
    }

    if (!editorModal) {
      editorModal = el("div", "modal-backdrop");
      editorModal.hidden = true;
      const card = el("div", "modal-card eq-editor-card sup-editor-card");
      const head = el("div", "modal-header");
      const title = el("h3", "", "Montador de Talento Sobrenatural");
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

  function addFromCatalog(def, payWith = "pc") {
    if (!currentCtx.editable) return;
    const entry = {
      id: sUid("sup"),
      refId: def.id,
      name: def.name,
      kind: def.kind || "habilidade",
      cost: def.cost || 10,
      payWith: def.kind === "propriedade" ? "pc" : payWith,
      minorMeta: def.minorMeta || "",
      minorDesc: def.minorDesc || "",
      majorMeta: def.majorMeta || "",
      majorDesc: def.majorDesc || "",
      options: [],
      notes: ""
    };
    currentList.push(entry);
    expandedIds.add(entry.id);
    commit();
  }

  function addCustom() {
    if (!currentCtx.isGm || !currentCtx.editable) return;
    const entry = {
      id: sUid("sup"),
      refId: "",
      name: "Novo Talento Sobrenatural",
      kind: "habilidade",
      cost: 10,
      payWith: "pc",
      minorMeta: "1 rodada, Próximo, Concentrado",
      minorDesc: "",
      majorMeta: "Breve, Próximo, Concentrado",
      majorDesc: "",
      options: [],
      notes: ""
    };
    currentList.push(entry);
    expandedIds.add(entry.id);
    commit();
    openEditor(entry, "data");
  }

  function openCatalogModal() {
    ensureModals();
    catalogModal._refs.searchInp.value = "";
    renderCatalogList();
    catalogModal.hidden = false;
    catalogModal._refs.searchInp.focus();
  }

  function renderCatalogList() {
    if (!catalogModal) return;
    const { searchInp, kindSel, listEl } = catalogModal._refs;
    const q = searchInp.value.trim().toLowerCase();
    const kind = kindSel.value;
    const totals = computeSupernaturalTotals(currentList);
    const curPcRest = currentCtx.pcRestBase - totals.pcTotal;
    const curPpRest = currentCtx.ppRestBase - totals.ppTotal;
    listEl.innerHTML = "";

    const filtered = SUPERNATURAL_TALENTS.filter((t) => {
      if (kind !== "all" && t.kind !== kind) return false;
      if (!q) return true;
      return `${t.name} ${t.minorDesc} ${t.majorDesc}`.toLowerCase().includes(q);
    });

    if (filtered.length === 0) {
      listEl.appendChild(el("div", "eq-empty", "Nenhum talento sobrenatural encontrado."));
      return;
    }

    for (const def of filtered) {
      const row = el("div", "eq-cat-row sup-cat-row");
      const info = el("div", "eq-cat-info");
      const top = el("div", "eq-name-wrap");
      top.appendChild(el("strong", "", def.name));
      top.appendChild(el("span", "eq-badge eq-badge-mag", SUP_KIND_LABELS[def.kind] || def.kind));
      if (Array.isArray(def.options) && def.options.length > 0) {
        top.appendChild(el("span", "eq-badge", `${def.options.length} opções`));
      }
      const majChips = parseMetaChips(def.majorMeta, currentCtx.essTotal);
      for (const ch of majChips.slice(0, 2)) {
        top.appendChild(el("span", `sup-mini-chip ${ch.cls}`, ch.val));
      }
      info.appendChild(top);
      const preview = def.majorDesc || def.minorDesc || "";
      if (preview) {
        info.appendChild(el("span", "eq-cat-notes", preview.length > 170 ? `${preview.slice(0, 167)}...` : preview));
      }

      const fitsPc = curPcRest >= def.cost;
      const fitsPp = curPpRest >= def.cost * 2;
      const acts = el("div", "eq-cat-acts");
      acts.appendChild(el("span", `eq-price-tag${fitsPc ? "" : " sup-over-txt"}`, `${def.cost} PC`));
      const bPc = el("button", "btn btn-primary sheets-mini-btn", "+ PC");
      bPc.type = "button";
      bPc.title = fitsPc ? `Cabe no saldo (sobra ${curPcRest - def.cost} PC)` : `Ultrapassa saldo atual (${curPcRest - def.cost} PC)`;
      bPc.addEventListener("click", () => addFromCatalog(def, "pc"));
      acts.appendChild(bPc);
      if (def.kind !== "propriedade") {
        const bPp = el("button", "btn btn-ghost sheets-mini-btn", "+ PP×2");
        bPp.type = "button";
        bPp.title = fitsPp ? `Cabe no saldo (sobra ${curPpRest - def.cost * 2} PP)` : `Ultrapassa saldo atual (${curPpRest - def.cost * 2} PP)`;
        bPp.addEventListener("click", () => addFromCatalog(def, "pp"));
        acts.appendChild(bPp);
      }

      row.append(info, acts);
      listEl.appendChild(row);
    }
  }

  function openEditor(entry, initialTab = "options") {
    if (!entry || !currentCtx.editable) return;
    ensureModals();
    editingId = entry.id;
    const { title, body } = editorModal._refs;
    title.textContent = `Montador · ${entry.name}`;
    body.innerHTML = "";

    const draft = {
      name: entry.name || "",
      kind: entry.kind || "habilidade",
      cost: Math.max(1, toInt(entry.cost, 10)),
      payWith: entry.payWith || "pc",
      minorMeta: entry.minorMeta || "",
      minorDesc: entry.minorDesc || "",
      majorMeta: entry.majorMeta || "",
      majorDesc: entry.majorDesc || "",
      notes: entry.notes || "",
      options: Array.isArray(entry.options) ? entry.options.map((o) => ({ ...o })) : []
    };

    // Saldo disponível *excluindo* este talento (para mostrar o saldo exato após salvar)
    const othersList = currentList.filter((x) => x.id !== entry.id);
    const othersTotals = computeSupernaturalTotals(othersList);
    const availPc = currentCtx.pcRestBase - othersTotals.pcTotal;
    const availPp = currentCtx.ppRestBase - othersTotals.ppTotal;

    // Barra fixa de "Recibo ao Vivo" no topo do modal
    const receipt = el("div", "sup-receipt-bar");
    const recMath = el("div", "sup-receipt-math");
    const recRight = el("div", "sup-receipt-right");
    const recFinal = el("strong", "sup-receipt-final", "");
    const recAfter = el("span", "sup-receipt-after", "");
    recRight.append(recFinal, recAfter);
    receipt.append(recMath, recRight);
    body.appendChild(receipt);

    const updateReceipt = () => {
      const c = calcSupernaturalCost(draft.cost, draft.options);
      const isPp = draft.kind !== "propriedade" && draft.payWith === "pp";
      let pos = 0; let neg = 0;
      for (const o of draft.options) {
        if (Number(o.mult) > 1) continue;
        const d = (Number(o.cost) || 0) * (o.perLevel ? Math.max(1, toInt(o.level, 1)) : 1);
        if (d > 0) pos += d;
        else neg += d;
      }
      recMath.innerHTML = "";
      recMath.appendChild(el("span", "sup-rec-chip", `Base ${c.baseCost}`));
      if (pos > 0) recMath.appendChild(el("span", "sup-rec-chip is-imp", `+${pos}`));
      if (c.multExtra > 0) recMath.appendChild(el("span", "sup-rec-chip is-mult", `Mult +${c.multExtra}`));
      if (neg < 0) recMath.appendChild(el("span", "sup-rec-chip is-lim", `${neg}`));
      if (c.clamped) recMath.appendChild(el("span", "sup-rec-chip is-warn", `Piso mín. ${c.minCost}`));

      const payCost = isPp ? c.finalCost * 2 : c.finalCost;
      const unit = isPp ? "PP" : "PC";
      const after = (isPp ? availPp : availPc) - payCost;
      recFinal.textContent = `${payCost} ${unit}`;
      recAfter.textContent = `Saldo após: ${after >= 0 ? `+${after}` : after} ${unit}`;
      recAfter.className = `sup-receipt-after ${after < 0 ? "is-err" : "is-ok"}`;
    };

    // Sub-abas internas do Montador: Árvore (Skill Tree) | Lista | Dados & Textos
    let activeTab = initialTab === "data" ? "data" : initialTab === "list" ? "list" : "tree";
    let treeSelectedKey = null;
    let treeJustActivatedKey = null;
    const origOptKeys = new Set((Array.isArray(entry.options) ? entry.options : []).map((o) => o && o.key).filter(Boolean));
    let saveBtnRef = null;
    const refreshSaveBtnState = () => {
      if (!saveBtnRef) return;
      const addedCount = draft.options.filter((o) => o && o.key && !origOptKeys.has(o.key)).length;
      const draftKeySet = new Set(draft.options.map((o) => o && o.key).filter(Boolean));
      const removedCount = Array.from(origOptKeys).filter((k) => !draftKeySet.has(k)).length;
      const hasChanges = addedCount > 0 || removedCount > 0;
      saveBtnRef.classList.toggle("is-pending", hasChanges);
      if (addedCount > 0) {
        saveBtnRef.textContent = addedCount === 1 ? "Salvar Alterações (+1 nova)" : `Salvar Alterações (+${addedCount} novas)`;
      } else if (removedCount > 0) {
        saveBtnRef.textContent = `Salvar Alterações (−${removedCount})`;
      } else {
        saveBtnRef.textContent = "Salvar Alterações";
      }
    };

    const tabBar = el("div", "sup-ed-tabs");
    const tabTreeBtn = el("button", `sheet-subtab-btn${activeTab === "tree" ? " is-active" : ""}`, "✦ Árvore");
    tabTreeBtn.type = "button";
    const tabOptBtn = el("button", `sheet-subtab-btn${activeTab === "list" ? " is-active" : ""}`, "Lista");
    tabOptBtn.type = "button";
    const tabDataBtn = el("button", `sheet-subtab-btn${activeTab === "data" ? " is-active" : ""}`, "Dados & Textos");
    tabDataBtn.type = "button";
    tabBar.append(tabTreeBtn, tabOptBtn, tabDataBtn);
    body.appendChild(tabBar);

    const treePane = el("div", "sup-ed-pane");
    const optPane = el("div", "sup-ed-pane");
    const dataPane = el("div", "sup-ed-pane");
    treePane.hidden = activeTab !== "tree";
    optPane.hidden = activeTab !== "list";
    dataPane.hidden = activeTab !== "data";
    body.append(treePane, optPane, dataPane);

    const switchEdTab = (t) => {
      activeTab = t;
      tabTreeBtn.classList.toggle("is-active", t === "tree");
      tabOptBtn.classList.toggle("is-active", t === "list");
      tabDataBtn.classList.toggle("is-active", t === "data");
      treePane.hidden = t !== "tree";
      optPane.hidden = t !== "list";
      dataPane.hidden = t !== "data";
      if (t === "tree") renderTreeView();
    };
    tabTreeBtn.addEventListener("click", () => switchEdTab("tree"));
    tabOptBtn.addEventListener("click", () => switchEdTab("list"));
    tabDataBtn.addEventListener("click", () => switchEdTab("data"));

    // ===== ABA: DADOS & TEXTOS =====
    const grid = el("div", "eq-ed-grid");
    const addF = (lbl, inp, cls = "") => {
      const w = el("label", `eq-ed-field ${cls}`.trim());
      w.append(el("span", "", lbl), inp);
      grid.appendChild(w);
      return inp;
    };
    const nameInp = addF("Nome", Object.assign(document.createElement("input"), { type: "text", maxLength: 48, value: draft.name }));
    const kindSel = addF("Tipo", document.createElement("select"));
    for (const [v, l] of [["habilidade", "Habilidade"], ["propriedade", "Propriedade"], ["talento", "Talento"]]) {
      const o = el("option", "", l); o.value = v; if (draft.kind === v) o.selected = true; kindSel.appendChild(o);
    }
    const baseCostInp = addF("Custo Base (PC)", Object.assign(document.createElement("input"), { type: "number", min: 1, step: 1, value: String(draft.cost) }));
    const paySel = addF("Pago com", document.createElement("select"));
    for (const [v, l] of [["pc", "PC (normal)"], ["pp", "PP (×2 custo)"]]) {
      const o = el("option", "", l); o.value = v; if (draft.payWith === v) o.selected = true; paySel.appendChild(o);
    }
    const minMetaInp = addF("Lib. Menor (Ação/Alc./Acerto)", Object.assign(document.createElement("input"), { type: "text", maxLength: 100, value: draft.minorMeta }), "eq-ed-full");
    const minDescInp = addF("Lib. Menor — Descrição", Object.assign(document.createElement("textarea"), { rows: 2, maxLength: 500, value: draft.minorDesc }), "eq-ed-full");
    const majMetaInp = addF("Lib. Maior (Dur./Alc./Acerto)", Object.assign(document.createElement("input"), { type: "text", maxLength: 100, value: draft.majorMeta }), "eq-ed-full");
    const majDescInp = addF("Lib. Maior — Descrição", Object.assign(document.createElement("textarea"), { rows: 3, maxLength: 800, value: draft.majorDesc }), "eq-ed-full");
    dataPane.appendChild(grid);

    nameInp.addEventListener("input", () => { draft.name = nameInp.value; title.textContent = `Montador · ${draft.name || "Poder"}`; });
    kindSel.addEventListener("change", () => { draft.kind = kindSel.value; if (draft.kind === "propriedade") { draft.payWith = "pc"; paySel.value = "pc"; } updateReceipt(); });
    baseCostInp.addEventListener("input", () => { draft.cost = Math.max(1, toInt(baseCostInp.value, 1)); updateReceipt(); });
    paySel.addEventListener("change", () => { draft.payWith = paySel.value; updateReceipt(); });

    // ===== ABA: OPÇÕES & MODIFICADORES (CARDS CLICÁVEIS) =====
    let univSearch = "";
    let univFilter = "all"; // all | imp | lim | mult

    const buildOptionCard = (def) => {
      const idx = draft.options.findIndex((o) => o.key === def.key);
      const isActive = idx >= 0;
      const activeObj = isActive ? draft.options[idx] : null;
      const tone = getOptTone(def);

      const card = el("div", `sup-opt-card is-${tone}${isActive ? " is-active" : ""}`);
      const top = el("div", "sup-opt-card-top");
      top.appendChild(el("span", "sup-opt-card-name", def.name));
      top.appendChild(el("span", `sup-opt-price is-${tone}`, getOptPriceBadgeText(def)));
      card.appendChild(top);
      if (def.desc) card.appendChild(el("div", "sup-opt-card-desc", def.desc));

      const foot = el("div", "sup-opt-card-foot");
      if (isActive) {
        if (Number(def.mult) <= 1) {
          const stepWrap = el("div", "sup-opt-step");
          const minus = el("button", "sup-step-btn", "−"); minus.type = "button";
          const lvEl = el("span", "sup-step-val", `Nv ${activeObj.level || 1}`);
          const plus = el("button", "sup-step-btn", "+"); plus.type = "button";
          minus.addEventListener("click", () => {
            activeObj.level = Math.max(1, (toInt(activeObj.level, 1)) - 1);
            renderOptPane();
          });
          plus.addEventListener("click", () => {
            activeObj.level = (toInt(activeObj.level, 1)) + 1;
            renderOptPane();
          });
          stepWrap.append(minus, lvEl, plus);
          foot.appendChild(stepWrap);
        }
        // Permite ajuste manual do custo para opções variáveis ("var")
        if (Number(def.mult) <= 1 && String(def.priceLabel || "").toLowerCase().includes("var")) {
          const vInp = document.createElement("input");
          vInp.type = "number"; vInp.step = "1"; vInp.value = String(activeObj.cost ?? 0);
          vInp.className = "eq-ench-lv"; vInp.title = "Custo em PC (positivo ou negativo)";
          vInp.addEventListener("change", () => { activeObj.cost = toInt(vInp.value, 0); updateReceipt(); });
          foot.appendChild(vInp);
        }
        const remBtn = el("button", "btn btn-ghost sheets-mini-btn ctx-danger", "Remover");
        remBtn.type = "button";
        remBtn.addEventListener("click", () => { draft.options.splice(idx, 1); renderOptPane(); });
        foot.appendChild(remBtn);
      } else {
        const addBtn = el("button", "btn btn-primary sheets-mini-btn", "Ativar");
        addBtn.type = "button";
        addBtn.addEventListener("click", () => { draft.options.push({ ...def, level: 1 }); renderOptPane(); });
        foot.appendChild(addBtn);
      }
      card.appendChild(foot);
      return card;
    };

    const refDef = SUPERNATURAL_TALENTS.find((t) => t.id === entry.refId);
    const specWrap = el("div", "sup-opt-section");
    const univWrap = el("div", "sup-opt-section");
    const univGrid = el("div", "sup-opt-grid");

    // Header + busca + filtros das Opções Universais (fora do rerender pra não perder foco)
    univWrap.appendChild(el("div", "sup-opt-sec-title", "OPÇÕES UNIVERSAIS"));
    const uTools = el("div", "sup-univ-tools");
    const uSearchInp = el("input", "sheets-search-input");
    uSearchInp.type = "search";
    uSearchInp.placeholder = "Filtrar opções universais...";
    const uFilters = el("div", "sup-filter-pills");
    const filterBtns = [];
    for (const [fk, fl] of [["all", "Todas"], ["imp", "+ Melhorias"], ["lim", "− Limitações"], ["mult", "× Mult."]]) {
      const fb = el("button", `sup-filter-pill${fk === univFilter ? " is-active" : ""}`, fl);
      fb.type = "button";
      fb.addEventListener("click", () => {
        univFilter = fk;
        for (const x of filterBtns) x.btn.classList.toggle("is-active", x.key === univFilter);
        renderUnivGrid();
      });
      filterBtns.push({ key: fk, btn: fb });
      uFilters.appendChild(fb);
    }
    uSearchInp.addEventListener("input", () => { univSearch = uSearchInp.value.trim().toLowerCase(); renderUnivGrid(); });
    uTools.append(uSearchInp, uFilters);
    univWrap.append(uTools, univGrid);

    const renderUnivGrid = () => {
      univGrid.innerHTML = "";
      const list = UNIVERSAL_OPTIONS.filter((u) => {
        const tone = getOptTone(u);
        if (univFilter !== "all" && tone !== univFilter) return false;
        if (!univSearch) return true;
        return `${u.name} ${u.desc || ""}`.toLowerCase().includes(univSearch);
      });
      if (list.length === 0) {
        univGrid.appendChild(el("div", "eq-empty", "Nenhuma opção encontrada."));
        return;
      }
      for (const u of list) univGrid.appendChild(buildOptionCard(u));
    };

    const renderTreeView = () => {
      const c = calcSupernaturalCost(draft.cost, draft.options);
      const isPp = draft.kind !== "propriedade" && draft.payWith === "pp";
      const costLabel = isPp ? `${c.finalCost * 2} PP` : `${c.finalCost} PC`;
      renderSupernaturalTree({
        mountEl: treePane,
        talentName: draft.name || entry.name,
        talentSeed: entry.refId || entry.id || entry.name,
        finalCostLabel: costLabel,
        level: currentCtx.level,
        specOptions: refDef && Array.isArray(refDef.options) ? refDef.options : [],
        activeOptions: draft.options,
        selectedKey: treeSelectedKey,
        justActivatedKey: treeJustActivatedKey,
        onSelectNode: (opt) => {
          treeSelectedKey = opt.key;
          treeJustActivatedKey = null;
          renderTreeView();
        },
        onToggleActivate: (opt) => {
          const i = draft.options.findIndex((o) => o.key === opt.key);
          if (i >= 0) {
            draft.options.splice(i, 1);
            treeJustActivatedKey = null;
          } else {
            draft.options.push({ ...opt, level: 1 });
            treeSelectedKey = opt.key;
            treeJustActivatedKey = opt.key;
            window.setTimeout(() => {
              if (treeJustActivatedKey === opt.key) treeJustActivatedKey = null;
            }, 2100);
          }
          renderOptPane();
          renderTreeView();
        },
        onChangeLevel: (key, delta) => {
          const obj = draft.options.find((o) => o.key === key);
          if (!obj) return;
          obj.level = Math.max(1, toInt(obj.level, 1) + delta);
          renderOptPane();
          renderTreeView();
        },
        onChangeCost: (key, nextCost) => {
          const obj = draft.options.find((o) => o.key === key);
          if (!obj) return;
          obj.cost = nextCost;
          updateReceipt();
        },
        onOpenUnivList: () => {
          switchEdTab("list");
          window.setTimeout(() => uSearchInp.focus(), 40);
        }
      });
    };

    const renderOptPane = () => {
      updateReceipt();
      refreshSaveBtnState();
      specWrap.innerHTML = "";
      if (refDef && Array.isArray(refDef.options) && refDef.options.length > 0) {
        specWrap.appendChild(el("div", "sup-opt-sec-title", `OPÇÕES DE ${refDef.name}`));
        const sg = el("div", "sup-opt-grid");
        for (const o of refDef.options) sg.appendChild(buildOptionCard(o));
        specWrap.appendChild(sg);
      }
      renderUnivGrid();
    };

    optPane.append(specWrap, univWrap);
    renderOptPane();
    if (activeTab === "tree") renderTreeView();

    // Rodapé fixo de salvar/excluir
    const actions = el("div", "modal-actions eq-ed-actions sup-ed-actions");
    const delBtn = el("button", "btn btn-ghost ctx-danger", "Excluir Poder");
    delBtn.type = "button";
    delBtn.addEventListener("click", () => {
      currentList = currentList.filter((x) => x.id !== editingId);
      expandedIds.delete(editingId);
      editorModal.hidden = true;
      commit();
    });
    const saveBtn = el("button", "btn btn-primary", "Salvar Alterações");
    saveBtn.type = "button";
    saveBtnRef = saveBtn;
    refreshSaveBtnState();
    saveBtn.addEventListener("click", () => {
      const idx = currentList.findIndex((x) => x.id === editingId);
      if (idx >= 0) {
        const addedKeys = draft.options
          .map((o) => o && o.key)
          .filter((k) => k && !origOptKeys.has(k));
        currentList[idx] = {
          ...currentList[idx],
          name: nameInp.value.trim().slice(0, 48) || entry.name,
          kind: kindSel.value,
          cost: Math.max(1, toInt(baseCostInp.value, 1)),
          payWith: kindSel.value === "propriedade" ? "pc" : paySel.value,
          minorMeta: minMetaInp.value.trim().slice(0, 100),
          minorDesc: minDescInp.value.trim().slice(0, 500),
          majorMeta: majMetaInp.value.trim().slice(0, 100),
          majorDesc: majDescInp.value.trim().slice(0, 800),
          options: draft.options
        };
        expandedIds.add(editingId);
        if (addedKeys.length > 0) {
          const animSet = new Set(addedKeys);
          const targetId = editingId;
          cardJustActivated.set(targetId, animSet);
          cardSelectedKey.set(targetId, addedKeys[addedKeys.length - 1]);
          window.setTimeout(() => {
            if (cardJustActivated.get(targetId) === animSet) cardJustActivated.delete(targetId);
          }, 2300);
        }
        editorModal.hidden = true;
        commit();
        return;
      }
      editorModal.hidden = true;
    });
    actions.append(delBtn, saveBtn);
    body.appendChild(actions);

    editorModal.hidden = false;
  }

  function renderCard(en) {
    const isExp = expandedIds.has(en.id);
    const calc = calcSupernaturalCost(en.cost, en.options);
    const majChips = parseMetaChips(en.majorMeta, currentCtx.essTotal);
    const minChips = parseMetaChips(en.minorMeta, currentCtx.essTotal);
    const card = el("section", `sheet-ctrl-card sup-card${isExp ? " is-open" : ""}`);

    const head = el("div", "sup-card-head sup-card-head-2row");
    const row1 = el("div", "sup-card-row1");
    const left = el("div", "sup-card-head-left");
    left.appendChild(el("span", "sup-caret", isExp ? "▾" : "▸"));
    left.appendChild(el("strong", "sup-card-name", en.name));
    left.appendChild(el("span", "eq-badge eq-badge-mag", SUP_KIND_LABELS[en.kind] || en.kind));
    left.addEventListener("click", () => {
      if (expandedIds.has(en.id)) expandedIds.delete(en.id);
      else expandedIds.add(en.id);
      render();
    });

    const right = el("div", "sup-card-head-right");
    const costLabel = en.payWith === "pp" ? `${calc.finalCost * 2} PP` : `${calc.finalCost} PC`;
    right.appendChild(el("span", `eq-price-tag sup-cost-big${en.payWith === "pp" ? " tal-cost-pp" : ""}`, costLabel));
    if (currentCtx.editable) {
      const optBtn = el("button", "btn btn-ghost sheets-mini-btn sup-opt-btn", "+ Opção");
      optBtn.type = "button"; optBtn.title = "Adicionar ou ajustar opções/modificadores";
      optBtn.addEventListener("click", (ev) => { ev.stopPropagation(); openEditor(en, "options"); });
      const edBtn = el("button", "btn btn-ghost sheets-mini-btn", "✎");
      edBtn.type = "button"; edBtn.title = "Editar dados e textos";
      edBtn.addEventListener("click", (ev) => { ev.stopPropagation(); openEditor(en, "data"); });
      const delBtn = el("button", "btn btn-ghost sheets-mini-btn ctx-danger", "×");
      delBtn.type = "button"; delBtn.title = "Remover";
      delBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        currentList = currentList.filter((x) => x.id !== en.id);
        expandedIds.delete(en.id);
        commit();
      });
      right.append(optBtn, edBtn, delBtn);
    }
    row1.append(left, right);
    head.appendChild(row1);

    // Linha 2: chips ópticos rápidos com legenda explícita (Duração / PA / DT / Alcance / Acerto + Opções)
    const row2 = el("div", "sup-card-row2");
    const majSpecs = parseMetaSpecs(en.majorMeta, en.majorDesc, currentCtx.essTotal, currentCtx.level, true);
    for (const sp of [majSpecs[0], majSpecs[1], majSpecs[3], majSpecs[4]]) {
      const grp = el("span", "sup-labeled-tag");
      grp.appendChild(el("span", "sup-tag-lbl", `${sp.label}:`));
      grp.appendChild(el("span", `sup-mini-chip ${sp.cls}`, sp.val));
      row2.appendChild(grp);
    }
    if (Array.isArray(en.options) && en.options.length > 0) {
      for (const o of en.options) {
        const tone = getOptTone(o);
        const lvTxt = o.perLevel && o.level > 1 ? ` ×${o.level}` : "";
        row2.appendChild(el("span", `sup-mod-chip is-${tone}`, `${o.name}${lvTxt} ${getOptPriceBadgeText(o)}`));
      }
    }
    if (calc.clamped) {
      row2.appendChild(el("span", "sup-mod-chip is-warn", `Piso mín. ${calc.minCost} PC`));
    }
    head.appendChild(row2);
    card.appendChild(head);

    if (isExp) {
      const body = el("div", "sup-card-body");
      const cardGrid = el("div", "sup-card-tree-notes-grid");

      // Área principal: Árvore interativa diretamente no card (com MAIOR, MENOR isolado e Opções)
      const treeMount = el("div", "sup-card-tree-mount");
      const refDef = SUPERNATURAL_TALENTS.find((t) => t.id === en.refId);
      const minSpecs = parseMetaSpecs(en.minorMeta, en.minorDesc, currentCtx.essTotal, currentCtx.level, false);
      const activeKey = cardSelectedKey.get(en.id) || "__major__";

      const redrawCardTree = () => {
        const curCalc = calcSupernaturalCost(en.cost, en.options);
        const curCostLabel = en.payWith === "pp" ? `${curCalc.finalCost * 2} PP` : `${curCalc.finalCost} PC`;
        renderSupernaturalTree({
          mountEl: treeMount,
          talentName: en.name,
          talentSeed: en.refId || en.id || en.name,
          finalCostLabel: curCostLabel,
          level: currentCtx.level,
          majorInfo: { specs: majSpecs, desc: en.majorDesc || "Sem descrição." },
          minorInfo: { specs: minSpecs, desc: en.minorDesc || "Sem descrição." },
          specOptions: refDef && Array.isArray(refDef.options) ? refDef.options : [],
          activeOptions: Array.isArray(en.options) ? en.options : [],
          selectedKey: cardSelectedKey.get(en.id) || "__major__",
          justActivatedKeys: cardJustActivated.get(en.id) || null,
          onSelectNode: (opt) => {
            cardSelectedKey.set(en.id, opt.key);
            cardJustActivated.delete(en.id);
            redrawCardTree();
          },
          onToggleActivate: currentCtx.editable ? (opt) => {
            if (!Array.isArray(en.options)) en.options = [];
            const i = en.options.findIndex((o) => o.key === opt.key);
            if (i >= 0) {
              en.options.splice(i, 1);
              cardJustActivated.delete(en.id);
            } else {
              en.options.push({ ...opt, level: 1 });
              const animSet = new Set([opt.key]);
              cardSelectedKey.set(en.id, opt.key);
              cardJustActivated.set(en.id, animSet);
              window.setTimeout(() => {
                if (cardJustActivated.get(en.id) === animSet) cardJustActivated.delete(en.id);
              }, 2300);
            }
            if (typeof onSave === "function" && currentSheetId) onSave(currentSheetId, currentList);
            redrawCardTree();
          } : null,
          onChangeLevel: currentCtx.editable ? (key, delta) => {
            const obj = (en.options || []).find((o) => o.key === key);
            if (!obj) return;
            obj.level = Math.max(1, toInt(obj.level, 1) + delta);
            if (typeof onSave === "function" && currentSheetId) onSave(currentSheetId, currentList);
            redrawCardTree();
          } : null,
          onChangeCost: currentCtx.editable ? (key, nextCost) => {
            const obj = (en.options || []).find((o) => o.key === key);
            if (!obj) return;
            obj.cost = nextCost;
            commit();
          } : null,
          onOpenUnivList: currentCtx.editable ? () => openEditor(en, "list") : null
        });
      };
      if (!cardSelectedKey.has(en.id)) cardSelectedKey.set(en.id, activeKey);
      redrawCardTree();

      // Lateral direita: Resumo no topo + Bloco de Notas (folha branca) embaixo
      const sideCol = el("div", "sup-side-col");
      const summaryBox = el("div", "sup-summary-box");
      summaryBox.appendChild(el("div", "sup-rel-title", "RESUMO"));
      summaryBox.appendChild(el("div", "sup-breakdown", `Custo: ${calc.breakdown}${en.payWith === "pp" ? ` (pago em PP: ${calc.finalCost * 2} PP)` : ""}`));
      sideCol.appendChild(summaryBox);

      sideCol.appendChild(
        buildRichNotesWidget(en.richNotes || "", currentCtx.editable, (cleanHtml) => {
          en.richNotes = cleanHtml;
          if (typeof onSave === "function" && currentSheetId) {
            onSave(currentSheetId, currentList);
          }
        })
      );

      cardGrid.append(treeMount, sideCol);
      body.appendChild(cardGrid);
      card.appendChild(body);
    }

    return card;
  }

  function render() {
    if (!containerEl) return;
    containerEl.innerHTML = "";
    const ctx = currentCtx;
    const totals = computeSupernaturalTotals(currentList);
    const pcRest = ctx.pcRestBase - totals.pcTotal;
    const ppRest = ctx.ppRestBase - totals.ppTotal;

    const top = el("div", "eq-topbar tal-topbar");
    const pcBox = el("div", `tal-saldo-box${pcRest < 0 ? " is-err" : " is-ok"}`);
    pcBox.append(el("span", "tal-saldo-lbl", "PC RESTANTE"), el("strong", "tal-saldo-val", String(pcRest)));
    const ppBox = el("div", `tal-saldo-box${ppRest < 0 ? " is-err" : " is-ok"}`);
    ppBox.append(el("span", "tal-saldo-lbl", "PP RESTANTE"), el("strong", "tal-saldo-val", String(ppRest)));

    const pills = el("div", "eq-summary-pills");
    pills.appendChild(el("span", "eq-pill", `Sobrenaturais: -${totals.pcTotal} PC${totals.ppTotal > 0 ? ` / -${totals.ppTotal} PP` : ""}`));
    pills.appendChild(el("span", "eq-pill", `Nível Base: ${ctx.level}`));
    pills.appendChild(el("span", "eq-pill eq-badge-mag", `ESS: ${ctx.essTotal} (Próx. ${ctx.essTotal}m · Méd. ${ctx.essTotal * 10}m)`));
    pills.appendChild(el("span", "eq-pill is-warn", `DT Maior: ${10 + ctx.level}`));

    top.append(pcBox, ppBox, pills);
    if (ctx.editable) {
      const btns = el("div", "eq-head-btns");
      const bCat = el("button", "btn btn-primary sheets-mini-btn", "+ Catálogo");
      bCat.type = "button";
      bCat.addEventListener("click", openCatalogModal);
      btns.appendChild(bCat);
      if (ctx.isGm) {
        const bNew = el("button", "btn btn-ghost sheets-mini-btn", "+ Livre");
        bNew.type = "button";
        bNew.addEventListener("click", addCustom);
        btns.appendChild(bNew);
      }
      top.appendChild(btns);
    }
    containerEl.appendChild(top);

    if (currentList.length === 0) {
      containerEl.appendChild(el("div", "sheet-ctrl-card eq-empty", ctx.editable ? "Nenhum talento sobrenatural ainda. Clique em + Catálogo para adicionar." : "Nenhum talento sobrenatural."));
      return;
    }

    const stack = el("div", "sup-stack");
    for (const en of currentList) stack.appendChild(renderCard(en));
    containerEl.appendChild(stack);
  }

  return {
    setSheet(sheetId, list, ctx) {
      const sameSheet = sheetId === currentSheetId;
      currentSheetId = sheetId || "";
      currentList = Array.isArray(list)
        ? list.map((x) => ({ ...x, options: Array.isArray(x.options) ? x.options.map((o) => ({ ...o })) : [] }))
        : [];
      currentCtx = { ...currentCtx, ...ctx };
      const typingInPaper = sameSheet && containerEl && containerEl.contains(document.activeElement) && document.activeElement.classList?.contains("sup-notes-paper");
      if (!typingInPaper) render();
    }
  };
}
