// sheet-io.js — Exportação e importação de Fichas individuais e Pacotes de Pasta (.json).
// Apenas GM deve expor/acionar estes controles na UI.

const SCHEMA_SHEET = "anomalia-sheet-v1";
const SCHEMA_PACK = "anomalia-pack-v1";

function slugFilename(name, fallback = "ficha") {
  const s = String(name || fallback)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48);
  return s || fallback;
}

function triggerJsonDownload(filename, payload) {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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
          const n = attr.name.toLowerCase();
          if (child.tagName === "FONT" && (n === "face" || n === "size")) continue;
          child.removeAttribute(attr.name);
        }
        cleanNode(child);
      }
    }
  };
  cleanNode(tpl.content);
  return tpl.innerHTML;
}

function cleanSheetForExport(sheet) {
  const copy = JSON.parse(JSON.stringify(sheet || {}));
  delete copy.id;
  delete copy.ownerId;
  delete copy.ownerName;
  delete copy.isMain;
  delete copy.updatedAt;
  delete copy.createdAt;
  return copy;
}

function sanitizeImportedSheet(raw, fallbackFolderId = "npcs") {
  if (!raw || typeof raw !== "object") return null;
  const copy = JSON.parse(JSON.stringify(raw));
  delete copy.id;
  delete copy.ownerId;
  delete copy.ownerName;
  delete copy.isMain;

  const validTypes = new Set(["player", "npc", "enemy"]);
  copy.name = String(copy.name || "Ficha Importada").trim().slice(0, 48) || "Ficha Importada";
  copy.type = validTypes.has(copy.type) ? copy.type : "npc";
  copy.folderId = String(fallbackFolderId || copy.folderId || "npcs").slice(0, 48);
  copy.level = Math.max(1, Math.min(99, Math.round(Number(copy.level) || 1)));
  copy.xp = Math.max(0, Math.round(Number(copy.xp) || 0));
  copy.size = Math.max(-3, Math.min(10, Math.round(Number(copy.size) || 0)));
  copy.hidden = Boolean(copy.hidden);
  copy.notes = String(copy.notes || "").slice(0, 4000);
  copy.description = String(copy.description || "").slice(0, 600);
  copy.gender = String(copy.gender || "").slice(0, 24);
  copy.age = String(copy.age || "").slice(0, 16);

  if (Array.isArray(copy.supernatural)) {
    copy.supernatural = copy.supernatural.map((s) => {
      if (!s || typeof s !== "object") return null;
      return {
        ...s,
        richNotes: s.richNotes ? sanitizeRichHtml(s.richNotes) : ""
      };
    }).filter(Boolean);
  }
  copy.updatedAt = Date.now();
  return copy;
}

export function exportSheetJson(sheet) {
  if (!sheet) return;
  const payload = {
    schema: SCHEMA_SHEET,
    exportedAt: new Date().toISOString(),
    sheet: cleanSheetForExport(sheet)
  };
  triggerJsonDownload(`${slugFilename(sheet.name, "ficha")}.anomalia.json`, payload);
}

export function exportFolderJson(folderName, sheetsList) {
  const list = Array.isArray(sheetsList) ? sheetsList.filter(Boolean) : [];
  if (list.length === 0) return false;
  const payload = {
    schema: SCHEMA_PACK,
    exportedAt: new Date().toISOString(),
    folderName: String(folderName || "Pacote").slice(0, 32),
    sheets: list.map(cleanSheetForExport)
  };
  triggerJsonDownload(`${slugFilename(folderName, "pacote")}.anomalia-pack.json`, payload);
  return true;
}

export function parseImportJsonText(rawText) {
  const data = JSON.parse(String(rawText || ""));
  if (!data || typeof data !== "object") {
    throw new Error("Arquivo JSON inválido.");
  }

  // Pacote de pasta
  if (data.schema === SCHEMA_PACK || Array.isArray(data.sheets)) {
    const rawSheets = Array.isArray(data.sheets) ? data.sheets : [];
    const folderName = String(data.folderName || "Importadas").trim().slice(0, 32) || "Importadas";
    const sheets = rawSheets.map((s) => sanitizeImportedSheet(s, "")).filter(Boolean);
    if (sheets.length === 0) throw new Error("O pacote não contém fichas válidas.");
    return { kind: "pack", folderName, sheets };
  }

  // Ficha individual
  const sheetRaw = data.schema === SCHEMA_SHEET ? data.sheet : (data.sheet && typeof data.sheet === "object" ? data.sheet : data);
  const sheet = sanitizeImportedSheet(sheetRaw, "");
  if (!sheet) throw new Error("Estrutura de ficha inválida.");
  return { kind: "sheet", folderName: "", sheets: [sheet] };
}
