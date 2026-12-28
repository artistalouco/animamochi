// supernatural-tree.js — Visualização interativa em Skill Tree (SVG + CSS @keyframes)
// para Opções Específicas e Universais dos Talentos Sobrenaturais.
// Raiz: Liberação Maior -> Galho 1: Opções do Talento -> Galho 2: Opções Universais ativas.
// Ao ativar uma opção: feixe de luz percorre a linha por 1s e o círculo brilha por 1s.

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

function el(tag, className = "", text = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== "") node.textContent = text;
  return node;
}

function hashSeed(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || "sup");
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

function getTone(opt) {
  if (Number(opt?.mult) > 1) return "mult";
  if (Number(opt?.cost) < 0) return "lim";
  return "imp";
}

function getPriceBadge(opt) {
  if (Number(opt?.mult) > 1) return `×${opt.mult}`;
  const c = Number(opt?.cost) || 0;
  const s = c > 0 ? `+${c}` : String(c);
  return opt?.perLevel ? `${s}/Nv` : s;
}

function truncLabel(s, max = 14) {
  const str = String(s || "").trim();
  return str.length > max ? `${str.slice(0, max - 1)}…` : str;
}

/**
 * Monta e renderiza a Skill Tree dentro de `mountEl`.
 * @param {object} params
 */
export function renderSupernaturalTree({
  mountEl,
  talentName,
  talentSeed,
  finalCostLabel,
  level,
  majorInfo = null,
  minorInfo = null,
  specOptions = [],
  activeOptions = [],
  selectedKey = null,
  justActivatedKey = null,
  justActivatedKeys = null,
  onSelectNode,
  onToggleActivate,
  onChangeLevel,
  onChangeCost,
  onOpenUnivList
}) {
  if (!mountEl) return;
  mountEl.innerHTML = "";

  const rnd = mulberry32(hashSeed(talentSeed || talentName));
  const jitter = (amp) => (rnd() - 0.5) * amp;

  const activeMap = new Map();
  for (const o of activeOptions) {
    if (o && o.key) activeMap.set(o.key, o);
  }
  const justSet = new Set();
  if (justActivatedKey) justSet.add(justActivatedKey);
  if (justActivatedKeys) {
    for (const k of justActivatedKeys) {
      if (k) justSet.add(k);
    }
  }
  const specKeys = new Set(specOptions.map((o) => o.key));
  const activeUniv = activeOptions.filter((o) => o && !specKeys.has(o.key));

  // Layout responsivo da árvore
  const W = 580;
  const rootX = W / 2;
  const rootY = 46;

  // Divide opções específicas em 1 ou 2 fileiras orgânicas
  const specCount = specOptions.length;
  const perRow = specCount <= 6 ? Math.max(1, specCount) : Math.ceil(specCount / 2);
  const specRows = specCount <= 6 ? 1 : 2;
  const specPositions = [];

  for (let i = 0; i < specCount; i++) {
    const r = Math.floor(i / perRow);
    const colStart = r * perRow;
    const colsInRow = Math.min(perRow, specCount - colStart);
    const c = i - colStart;
    const span = Math.min(W - 92, Math.max(140, (colsInRow - 1) * 96));
    const startX = rootX - span / 2;
    const x = colsInRow === 1 ? rootX : startX + (c / (colsInRow - 1)) * span + jitter(14);
    const y = (r === 0 ? 148 : 232) + jitter(14);
    specPositions.push({ opt: specOptions[i], x, y, parentX: rootX, parentY: rootY });
  }

  // Nó hub de Opções Universais
  const hubY = specCount === 0 ? 156 : (specRows === 2 ? 320 : 240);
  const hubX = rootX;

  // Posiciona Universais ativas em leque abaixo do hub
  const univCount = activeUniv.length;
  const uPerRow = Math.max(1, Math.min(5, univCount));
  const uRows = univCount === 0 ? 0 : Math.ceil(univCount / uPerRow);
  const univPositions = [];
  for (let i = 0; i < univCount; i++) {
    const r = Math.floor(i / uPerRow);
    const cStart = r * uPerRow;
    const cols = Math.min(uPerRow, univCount - cStart);
    const c = i - cStart;
    const span = Math.min(W - 110, Math.max(110, (cols - 1) * 108));
    const startX = hubX - span / 2;
    const x = cols === 1 ? hubX : startX + (c / (cols - 1)) * span + jitter(12);
    const y = hubY + 86 + r * 82 + jitter(10);
    univPositions.push({ opt: activeUniv[i], x, y, parentX: hubX, parentY: hubY });
  }

  const addBtnY = hubY + (uRows === 0 ? 78 : uRows * 82 + 78);
  const H = Math.max(320, addBtnY + 46);

  const layout = el("div", "sup-tree-layout");
  const stage = el("div", "sup-tree-stage");
  const svg = svgEl("svg", {
    viewBox: `0 0 ${W} ${H}`,
    class: "sup-tree-svg"
  });

  // Filtro de brilho SVG para linhas e nós ativados
  const defs = svgEl("defs");
  const filter = svgEl("filter", { id: "sup-glow", x: "-50%", y: "-50%", width: "200%", height: "200%" });
  filter.appendChild(svgEl("feGaussianBlur", { stdDeviation: "3.2", result: "blur" }));
  const merge = svgEl("feMerge");
  merge.appendChild(svgEl("feMergeNode", { in: "blur" }));
  merge.appendChild(svgEl("feMergeNode", { in: "SourceGraphic" }));
  filter.appendChild(merge);
  defs.appendChild(filter);
  svg.appendChild(defs);

  const edgesG = svgEl("g", { class: "sup-tree-edges" });
  const pulseG = svgEl("g", { class: "sup-tree-pulses" });
  const nodesG = svgEl("g", { class: "sup-tree-nodes" });
  svg.append(edgesG, pulseG, nodesG);

  const drawCurve = (x1, y1, x2, y2, cls, key, isJustActivated) => {
    const midY = (y1 + y2) / 2;
    const ctrl1X = x1 + jitter(28);
    const ctrl2X = x2 + jitter(28);
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${ctrl1X.toFixed(1)} ${midY.toFixed(1)}, ${ctrl2X.toFixed(1)} ${midY.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    const path = svgEl("path", { d, class: cls });
    edgesG.appendChild(path);

    if (isJustActivated) {
      const pulse = svgEl("path", {
        d,
        class: `${cls} sup-edge-pulse`,
        filter: "url(#sup-glow)",
        pathLength: "100"
      });
      pulseG.appendChild(pulse);
    }
  };

  // Aresta raiz -> hub Universais
  drawCurve(rootX, rootY + 26, hubX, hubY - 18, `sup-edge is-hub${univCount > 0 ? " is-active" : ""}`, "hub", false);

  // Arestas específicas
  for (const sp of specPositions) {
    const isAct = activeMap.has(sp.opt.key);
    const tone = getTone(sp.opt);
    const just = justSet.has(sp.opt.key);
    drawCurve(sp.parentX, sp.parentY + 26, sp.x, sp.y - 18, `sup-edge is-spec is-${tone}${isAct ? " is-active" : ""}`, sp.opt.key, just);
  }

  // Arestas universais ativas
  for (const up of univPositions) {
    const tone = getTone(up.opt);
    const just = justSet.has(up.opt.key);
    drawCurve(up.parentX, up.parentY + 18, up.x, up.y - 18, `sup-edge is-univ is-${tone} is-active`, up.opt.key, just);
  }

  // Aresta hub -> botão "+ Universal"
  drawCurve(hubX, hubY + 18, hubX, addBtnY - 16, "sup-edge is-hub is-dashed", "add-univ", false);

  // ===== ORBE RAIZ (LIBERAÇÃO MAIOR — CLICÁVEL) =====
  const isRootSel = selectedKey === "__major__";
  const rootG = svgEl("g", {
    class: `sup-node is-root is-clickable${isRootSel ? " is-selected" : ""}`,
    transform: `translate(${rootX}, ${rootY})`
  });
  rootG.appendChild(svgEl("circle", { r: "31", class: "sup-node-halo" }));
  rootG.appendChild(svgEl("circle", { r: "28", class: "sup-node-ring" }));
  rootG.appendChild(svgEl("circle", { r: "24", class: "sup-node-circle" }));
  const rLbl1 = svgEl("text", { y: "-3", class: "sup-node-root-title", "text-anchor": "middle" });
  rLbl1.textContent = "MAIOR";
  const rLbl2 = svgEl("text", { y: "9", class: "sup-node-root-sub", "text-anchor": "middle" });
  rLbl2.textContent = finalCostLabel || "";
  const rName = svgEl("text", { y: "-34", class: "sup-node-top-name", "text-anchor": "middle" });
  rName.textContent = `${talentName} · 5 PM · DT ${10 + level}`;
  const rTitle = svgEl("title");
  rTitle.textContent = "Clique para ver detalhes da Liberação Maior";
  rootG.append(rTitle, rLbl1, rLbl2, rName);
  rootG.addEventListener("click", () => {
    if (typeof onSelectNode === "function") onSelectNode({ key: "__major__" }, false);
  });
  nodesG.appendChild(rootG);

  // ===== ORBE ISOLADO (LIBERAÇÃO MENOR — SEM CONEXÃO) =====
  if (minorInfo) {
    const minX = 76;
    const minY = rootY + 12;
    const isMinSel = selectedKey === "__minor__";
    const minG = svgEl("g", {
      class: `sup-node is-minor is-clickable${isMinSel ? " is-selected" : ""}`,
      transform: `translate(${minX}, ${minY})`
    });
    minG.appendChild(svgEl("circle", { r: "23", class: "sup-node-ring" }));
    minG.appendChild(svgEl("circle", { r: "19", class: "sup-node-circle" }));
    const mLbl1 = svgEl("text", { y: "-2", class: "sup-node-minor-title", "text-anchor": "middle" });
    mLbl1.textContent = "MENOR";
    const mLbl2 = svgEl("text", { y: "9", class: "sup-node-minor-sub", "text-anchor": "middle" });
    mLbl2.textContent = "0 PM";
    const mTitle = svgEl("title");
    mTitle.textContent = "Clique para ver detalhes da Liberação Menor";
    minG.append(mTitle, mLbl1, mLbl2);
    minG.addEventListener("click", () => {
      if (typeof onSelectNode === "function") onSelectNode({ key: "__minor__" }, false);
    });
    nodesG.appendChild(minG);
  }

  // ===== FUNÇÃO DE NÓ DE OPÇÃO =====
  const drawOptNode = (pos, isUniv) => {
    const opt = pos.opt;
    const isAct = activeMap.has(opt.key);
    const activeObj = isAct ? activeMap.get(opt.key) : null;
    const isSel = selectedKey === opt.key;
    const just = justSet.has(opt.key);
    const tone = getTone(opt);

    const g = svgEl("g", {
      class: `sup-node ${isUniv ? "is-univ" : "is-spec"} is-${tone}${isAct ? " is-active" : ""}${isSel ? " is-selected" : ""}${just ? " is-bloom" : ""}`,
      transform: `translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})`
    });
    g.appendChild(svgEl("circle", { r: "21", class: "sup-node-ring" }));
    g.appendChild(svgEl("circle", { r: "16", class: "sup-node-circle" }));

    const pTxt = svgEl("text", { y: "4", class: "sup-node-price", "text-anchor": "middle" });
    pTxt.textContent = getPriceBadge(activeObj || opt);
    const nTxt = svgEl("text", { y: "30", class: "sup-node-label", "text-anchor": "middle" });
    const lvTag = isAct && activeObj?.perLevel && activeObj.level > 1 ? ` ×${activeObj.level}` : "";
    nTxt.textContent = truncLabel(opt.name, 14) + lvTag;
    const titleEl = svgEl("title");
    titleEl.textContent = `${opt.name} (${getPriceBadge(opt)})\n${opt.desc || ""}`;

    g.append(titleEl, pTxt, nTxt);
    g.addEventListener("click", () => {
      if (typeof onSelectNode === "function") onSelectNode(opt, isUniv);
    });
    nodesG.appendChild(g);
  };

  for (const sp of specPositions) drawOptNode(sp, false);
  for (const up of univPositions) drawOptNode(up, true);

  // ===== NÓ HUB "UNIVERSAIS" =====
  const hubG = svgEl("g", { class: "sup-node is-hub", transform: `translate(${hubX}, ${hubY})` });
  hubG.appendChild(svgEl("circle", { r: "17", class: "sup-node-circle" }));
  const hTxt = svgEl("text", { y: "3.5", class: "sup-node-hub-txt", "text-anchor": "middle" });
  hTxt.textContent = "UNIV";
  const hSub = svgEl("text", { y: "28", class: "sup-node-label is-hub-lbl", "text-anchor": "middle" });
  hSub.textContent = `Universais (${univCount})`;
  hubG.append(hTxt, hSub);
  hubG.addEventListener("click", () => {
    if (typeof onOpenUnivList === "function") onOpenUnivList();
  });
  nodesG.appendChild(hubG);

  // ===== NÓ "+ UNIVERSAL" =====
  const addG = svgEl("g", { class: "sup-node is-add-univ", transform: `translate(${hubX}, ${addBtnY})` });
  addG.appendChild(svgEl("circle", { r: "15", class: "sup-node-circle" }));
  const aTxt = svgEl("text", { y: "5", class: "sup-node-add-txt", "text-anchor": "middle" });
  aTxt.textContent = "+";
  const aLbl = svgEl("text", { y: "27", class: "sup-node-label", "text-anchor": "middle" });
  aLbl.textContent = "+ Universal";
  addG.append(aTxt, aLbl);
  addG.addEventListener("click", () => {
    if (typeof onOpenUnivList === "function") onOpenUnivList();
  });
  nodesG.appendChild(addG);

  stage.appendChild(svg);

  // ===== PAINEL LATERAL DE DETALHE / EDIÇÃO DO NÓ CLICADO =====
  const insp = el("aside", "sup-tree-inspector");
  const selSpec = specOptions.find((o) => o.key === selectedKey);
  const selUniv = activeUniv.find((o) => o.key === selectedKey);
  const selDef = selSpec || selUniv || null;

  const renderReleaseSpecs = (parent, relObj, badgeCls) => {
    if (!relObj) return;
    if (Array.isArray(relObj.specs) && relObj.specs.length > 0) {
      const box = el("div", "sup-spec-list");
      for (const sp of relObj.specs) {
        const line = el("div", "sup-spec-line");
        line.appendChild(el("span", "sup-spec-lbl", `${sp.label}:`));
        line.appendChild(el("span", `sup-mini-chip ${sp.cls || badgeCls}`, sp.val));
        box.appendChild(line);
      }
      parent.appendChild(box);
    }
    parent.appendChild(el("div", "sup-insp-desc", relObj.desc || "Sem descrição."));
  };

  if (selectedKey === "__major__" && majorInfo) {
    insp.appendChild(el("div", "sup-insp-head"));
    insp.firstChild.append(
      el("span", "sup-insp-name", "Liberação Maior"),
      el("span", "eq-badge eq-badge-mag", "5 PM")
    );
    insp.appendChild(el("div", "sup-insp-kind", `DT ${10 + level} (10 + Nível)`));
    renderReleaseSpecs(insp, majorInfo, "sup-chip-hit");
  } else if (selectedKey === "__minor__" && minorInfo) {
    insp.appendChild(el("div", "sup-insp-head"));
    insp.firstChild.append(
      el("span", "sup-insp-name", "Liberação Menor"),
      el("span", "eq-badge eq-badge-ok", "0 PM")
    );
    insp.appendChild(el("div", "sup-insp-kind", "Alvo ≠ si mesmo (vs GM)"));
    renderReleaseSpecs(insp, minorInfo, "sup-chip-ok");
  } else if (!selDef) {
    insp.appendChild(el("div", "sup-insp-title", "INSPEÇÃO DO NÓ"));
    insp.appendChild(el("div", "sup-insp-empty", "Clique em MAIOR, MENOR ou em qualquer opção da árvore para ver os detalhes."));
    const legend = el("div", "sup-tree-legend");
    legend.innerHTML = "";
    for (const [cls, lbl] of [
      ["is-imp", "+ Melhoria (+PC)"],
      ["is-lim", "− Limitação (-PC)"],
      ["is-mult", "× Multiplicador"]
    ]) {
      const l = el("span", `sup-mod-chip ${cls}`, lbl);
      legend.appendChild(l);
    }
    insp.appendChild(legend);
    const goListBtn = el("button", "btn btn-ghost sheets-mini-btn", "+ Escolher Opção Universal");
    goListBtn.type = "button";
    goListBtn.addEventListener("click", () => { if (typeof onOpenUnivList === "function") onOpenUnivList(); });
    insp.appendChild(goListBtn);
  } else {
    const isAct = activeMap.has(selDef.key);
    const activeObj = isAct ? activeMap.get(selDef.key) : null;
    const tone = getTone(selDef);

    const head = el("div", "sup-insp-head");
    head.appendChild(el("span", "sup-insp-name", selDef.name));
    head.appendChild(el("span", `sup-opt-price is-${tone}`, getPriceBadge(activeObj || selDef)));
    insp.appendChild(head);
    insp.appendChild(el("div", "sup-insp-kind", selSpec ? "Opção do Talento" : "Opção Universal"));
    insp.appendChild(el("div", "sup-insp-desc", selDef.desc || "Sem descrição."));

    if (isAct && Number(selDef.mult) <= 1) {
      const ctrlRow = el("div", "sup-insp-controls");
      const stepWrap = el("div", "sup-opt-step");
      const mBtn = el("button", "sup-step-btn", "−"); mBtn.type = "button";
      const lvEl = el("span", "sup-step-val", `Nv ${activeObj.level || 1}`);
      const pBtn = el("button", "sup-step-btn", "+"); pBtn.type = "button";
      mBtn.addEventListener("click", () => onChangeLevel?.(selDef.key, -1));
      pBtn.addEventListener("click", () => onChangeLevel?.(selDef.key, 1));
      stepWrap.append(mBtn, lvEl, pBtn);
      ctrlRow.appendChild(stepWrap);

      if (String(selDef.priceLabel || "").toLowerCase().includes("var")) {
        const cInp = document.createElement("input");
        cInp.type = "number"; cInp.step = "1"; cInp.value = String(activeObj.cost ?? 0);
        cInp.className = "eq-ench-lv"; cInp.title = "Custo em PC (positivo ou negativo)";
        cInp.addEventListener("change", () => onChangeCost?.(selDef.key, Math.round(Number(cInp.value) || 0)));
        ctrlRow.append(el("span", "eq-ench-lbl", "PC"), cInp);
      }
      insp.appendChild(ctrlRow);
    }

    const actBtn = el("button", `btn ${isAct ? "btn-ghost ctx-danger" : "btn-primary"} sheets-mini-btn sup-insp-btn`, isAct ? "Remover Opção" : "✦ Ativar Opção");
    actBtn.type = "button";
    actBtn.addEventListener("click", () => onToggleActivate?.(selDef));
    insp.appendChild(actBtn);
  }

  layout.append(stage, insp);
  mountEl.appendChild(layout);
}
