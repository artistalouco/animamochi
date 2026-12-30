import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getDatabase,
  ref,
  get,
  push,
  set,
  update,
  remove,
  onDisconnect,
  onValue,
  query,
  limitToLast,
  onChildAdded,
  onChildChanged,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { firebaseConfig } from "./config.js?v=20261225b";
import { rollExpression } from "./dice.js?v=20261225b";
import { createBoardController } from "./board.js?v=20261231z";
import { createWhispersController } from "./whispers.js?v=20261227be";
import { createLogsController } from "./logs.js?v=20261227be";
import { createSfx } from "./sfx.js?v=20261227be";
import { createSheetsController } from "./sheets.js?v=20261230x";

const STORAGE_KEY = "mesarpg_profile_v1";
const PRIVATE_NOTES_KEY = "mesarpg_private_notes_v1";
const BOARD_HIDDEN_KEY = "mesarpg_board_hidden_v1";
const GATE_STORAGE_KEY = "mesarpg_gate_ok_v1";
const SITE_PASSWORD = "cds8";
const BASE_TITLE = document.title;
const MESSAGE_LIMIT = 500;
const MAX_ROOMS = 5;
const PRESET_COLORS = [
  "#60a5fa",
  "#34d399",
  "#fbbf24",
  "#f87171",
  "#c084fc",
  "#38bdf8",
  "#fb923c",
  "#f472b6"
];
const DEFAULT_TEXT_COLOR = "#e8e2dc";
const PRESET_TEXT_COLORS = [
  "#e8e2dc",
  "#d6cbc2",
  "#fde68a",
  "#bae6fd",
  "#bbf7d0",
  "#fecaca",
  "#e9d5ff",
  "#fed7aa"
];

const gateView = document.getElementById("gate-view");
const gateForm = document.getElementById("gate-form");
const gateInput = document.getElementById("gate-input");
const gateError = document.getElementById("gate-error");
const setupView = document.getElementById("setup-view");
const chatView = document.getElementById("chat-view");
const setupForm = document.getElementById("setup-form");
const setupError = document.getElementById("setup-error");
const roomsListEl = document.getElementById("rooms-list");
const roomsSlotsEl = document.getElementById("rooms-slots");
const roomInput = document.getElementById("room-input");
const nameInput = document.getElementById("name-input");
const gmInput = document.getElementById("gm-input");
const colorPicker = document.getElementById("color-picker");
const customColorInput = document.getElementById("custom-color-input");
const customColorHex = document.getElementById("custom-color-hex");
const textColorPicker = document.getElementById("text-color-picker");
const customTextColorInput = document.getElementById("custom-text-color-input");
const customTextColorHex = document.getElementById("custom-text-color-hex");
const roomTitle = document.getElementById("room-title");
const profileBadge = document.getElementById("profile-badge");
const copyLinkBtn = document.getElementById("copy-link-btn");
const switchBtn = document.getElementById("switch-btn");
const notesBtn = document.getElementById("notes-btn");
const notesPanel = document.getElementById("notes-panel");
const boardToggleBtn = document.getElementById("board-toggle-btn");
const workspaceBottom = document.getElementById("workspace-bottom");
const pinBtn = document.getElementById("pin-btn");
const pinDot = document.getElementById("pin-dot");
const pinModal = document.getElementById("pin-modal");
const pinEditToggleBtn = document.getElementById("pin-edit-toggle-btn");
const pinCloseBtn = document.getElementById("pin-close-btn");
const pinViewBody = document.getElementById("pin-view-body");
const pinDisplayTitle = document.getElementById("pin-display-title");
const pinDisplayText = document.getElementById("pin-display-text");
const pinForm = document.getElementById("pin-form");
const pinTitleInput = document.getElementById("pin-title-input");
const pinTextInput = document.getElementById("pin-text-input");
const pinError = document.getElementById("pin-error");
const pinClearBtn = document.getElementById("pin-clear-btn");
const sfxToggleBtn = document.getElementById("sfx-toggle-btn");
const cmdAutocompleteEl = document.getElementById("cmd-autocomplete");
const bodyModal = document.getElementById("body-modal");
const bodyModalTitle = document.getElementById("body-modal-title");
const bodyCloseBtn = document.getElementById("body-close-btn");
const bodyForm = document.getElementById("body-form");
const bodySlotTop = document.getElementById("body-slot-top");
const bodySlotLeft = document.getElementById("body-slot-left");
const bodySlotRight = document.getElementById("body-slot-right");
const bodySlotBottom = document.getElementById("body-slot-bottom");
const bodyRdLayer = document.getElementById("body-rd-layer");
const bodySvg = document.getElementById("body-svg");
const statModal = document.getElementById("stat-modal");
const statModalTitle = document.getElementById("stat-modal-title");
const statCloseBtn = document.getElementById("stat-close-btn");
const statForm = document.getElementById("stat-form");
const statLabelField = document.getElementById("stat-label-field");
const statNameInput = document.getElementById("stat-name-input");
const statCurInput = document.getElementById("stat-cur-input");
const statMaxInput = document.getElementById("stat-max-input");
const notesFontSelect = document.getElementById("notes-font");
const notesSizeSelect = document.getElementById("notes-size");
const privateNotesEditor = document.getElementById("private-notes-editor");
const handoutsToggleBtn = document.getElementById("handouts-toggle-btn");
const handoutsPanel = document.getElementById("handouts-panel");
const handoutsCountEl = document.getElementById("handouts-count");
const handoutsListEl = document.getElementById("handouts-list");
const handoutAddOpenBtn = document.getElementById("handout-add-open-btn");
const handoutFolderAddBtn = document.getElementById("handout-folder-add-btn");
const handoutAddModal = document.getElementById("handout-add-modal");
const handoutAddCloseBtn = document.getElementById("handout-add-close-btn");
const handoutAddForm = document.getElementById("handout-add-form");
const handoutTitleInput = document.getElementById("handout-title-input");
const handoutFolderInput = document.getElementById("handout-folder-input");
const handoutUrlInput = document.getElementById("handout-url-input");
const handoutDescInput = document.getElementById("handout-desc-input");
const handoutVisibleInput = document.getElementById("handout-visible-input");
const handoutAddError = document.getElementById("handout-add-error");
const handoutViewModal = document.getElementById("handout-view-modal");
const handoutViewCloseBtn = document.getElementById("handout-view-close-btn");
const handoutViewTitle = document.getElementById("handout-view-title");
const handoutViewImg = document.getElementById("handout-view-img");
const handoutViewDesc = document.getElementById("handout-view-desc");
const usersToggleBtn = document.getElementById("users-toggle-btn");
const usersPanel = document.getElementById("users-panel");
const usersListEl = document.getElementById("users-list");
const usersCountEl = document.getElementById("users-count");
const configBanner = document.getElementById("config-banner");
const messagesEl = document.getElementById("messages");
const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message-input");
const messageSendBtn = messageForm.querySelector(".btn-send");
const gmSpeakerSelect = document.getElementById("gm-speaker-select");
const chatLockBtn = document.getElementById("chat-lock-btn");
const typingIndicatorEl = document.getElementById("typing-indicator");
const DEFAULT_INPUT_PLACEHOLDER = messageInput.placeholder;
const modInput = document.getElementById("mod-input");
const modDecBtn = document.getElementById("mod-dec");
const modIncBtn = document.getElementById("mod-inc");
const avatarModal = document.getElementById("avatar-modal");
const avatarModalTitle = document.getElementById("avatar-modal-title");
const avatarCloseBtn = document.getElementById("avatar-close-btn");
const avatarPreviewImg = document.getElementById("avatar-preview-img");
const avatarPreviewFallback = document.getElementById("avatar-preview-fallback");
const avatarForm = document.getElementById("avatar-form");
const avatarUrlInput = document.getElementById("avatar-url-input");
const avatarError = document.getElementById("avatar-error");
const avatarRemoveBtn = document.getElementById("avatar-remove-btn");
const toastEl = document.getElementById("toast");

let db = null;
let unsubscribeMessages = null;
let unsubscribeMessagesChanged = null;
let unsubscribeMessagesCleared = null;
let unsubscribeUsers = null;
let unsubscribeTyping = null;
let unsubscribeHandouts = null;
let unsubscribeHandoutFolders = null;
let handoutFolders = {};
let roomHandouts = [];
const collapsedHandoutFolders = new Set();
let unsubscribePin = null;
let unsubscribeChatLock = null;
let unsubscribeRoomsMeta = null;
let isChatLocked = false;
let chatLockInitialized = false;
let knownRooms = [];
let localHandouts = [];
let localMessages = [];
let currentPin = null;
let editingStatDef = null;
let editingMsgId = null;
let editingMsgType = "chat";
let lastOwnMessage = null;
const messageElements = new Map();
const commandHistory = [];
let historyIndex = -1;
let draftBeforeHistory = "";
let acItems = [];
let acSelectedIndex = 0;
let roomUsersList = [];

const sfx = createSfx();

const whispersController = createWhispersController(() => ({
  db,
  currentSession,
  roomUsersList,
  roomEnteredAt,
  sfx,
  formatTime,
  sanitizeColor,
  extractModifiers,
  appendTextWithLinks,
  showToast
}));

const logsController = createLogsController(() => ({
  db,
  currentSession,
  formatTime,
  extractModifiers,
  slugifyRoom,
  showToast,
  appendSystemMessage,
  onClearChat: () => {
    messagesEl.textContent = "";
    lastGroup = null;
  },
  getLocalMessages: () => localMessages,
  clearLocalMessages: () => {
    localMessages = [];
  }
}));

async function executeTokenRoll({ tokenName, title, formula, costPm, costPe, costDc, costPa }) {
  if (!currentSession) return;
  if (isChatLocked && !currentSession.isGm) {
    showToast("Chat bloqueado pelo Mestre");
    return;
  }

  const result = rollExpression(formula);
  if (result.error) {
    appendSystemMessage("Rolagem inválida", [result.error]);
    return;
  }

  const costParts = [];
  let sheetChanged = false;

  if (costPm > 0) {
    const cur = Number(currentSession.sheet.pmCur) || 0;
    currentSession.sheet.pmCur = String(cur - costPm);
    costParts.push(`PM -${costPm}`);
    sheetChanged = true;
  }
  if (costPe > 0) {
    const cur = Number(currentSession.sheet.peCur) || 0;
    currentSession.sheet.peCur = String(cur - costPe);
    costParts.push(`PE -${costPe}`);
    sheetChanged = true;
  }
  if (costDc > 0) {
    const cur = Number(currentSession.sheet.c1Cur) || 0;
    currentSession.sheet.c1Cur = String(cur - costDc);
    costParts.push(`DC -${costDc}`);
    sheetChanged = true;
  }

  if (sheetChanged) {
    scheduleSheetSave();
    renderUsers(
      roomUsersList.map((u) =>
        u.id === currentSession.authorId ? { ...u, sheet: currentSession.sheet } : u
      )
    );
  }
  const paAmt = costPa !== undefined ? Math.max(0, Math.round(Number(costPa) || 0)) : 1;
  if (paAmt > 0) {
    costParts.push(`PA -${paAmt}`);
  }
  if (boardController && typeof boardController.onPlayerTokenRollSent === "function") {
    boardController.onPlayerTokenRollSent(paAmt);
  }

  const reasonBase = tokenName ? `${tokenName} — ${title}` : title;
  const reasonText = costParts.length > 0 ? `${reasonBase} (${costParts.join(", ")})` : reasonBase;

  await sendPayload({
    type: "roll",
    formula: result.formula,
    reason: reasonText.slice(0, 120),
    rolls: result.rolls,
    total: result.total
  });
  scrollToBottom(true);
  return result;
}

const boardController = createBoardController(() => ({
  db,
  roomKey: currentSession?.roomKey || "",
  isGm: Boolean(currentSession?.isGm),
  authorId: currentSession?.authorId || "",
  users: roomUsersList,
  sfx,
  getMyMov: () => Number(currentSession?.sheet?.mov) || 0,
  getMyDc: () => ({
    cur: Math.max(0, Number(currentSession?.sheet?.c1Cur) || 0),
    max: Math.max(0, Number(currentSession?.sheet?.c1Max) || 0)
  }),
  recoverMyDcOnMove: () => {
    if (!currentSession || currentSession.isGm) return;
    const max = Math.max(0, Number(currentSession.sheet?.c1Max) || 0);
    if (max <= 0) return;
    const cur = Math.max(0, Number(currentSession.sheet?.c1Cur) || 0);
    if (cur >= max) return;
    const gain = Math.ceil(max / 2);
    const next = Math.min(max, cur + gain);
    currentSession.sheet.c1Cur = String(next);
    scheduleSheetSave();
    renderUsers(
      roomUsersList.map((u) =>
        u.id === currentSession.authorId ? { ...u, sheet: currentSession.sheet } : u
      )
    );
    showToast(`Move: +${next - cur} DC (${next}/${max})`);
  },
  onTurnChange: (name) => appendNotice(`Turno de ${name}`),
  onExecuteTokenRoll: executeTokenRoll,
  rollExpr: rollExpression,
  getSheetById: (id) => (sheetsController && typeof sheetsController.getSheetById === "function" ? sheetsController.getSheetById(id) : null),
  getSheetStatsById: (id) => (sheetsController && typeof sheetsController.getSheetStatsById === "function" ? sheetsController.getSheetStatsById(id) : null),
  onCombatLog: (msg) => appendNotice(msg),
  onSyncTokenBarsToSheet: (sheetId, bars) => {
    if (sheetsController && typeof sheetsController.syncVitalsToSheet === "function") {
      sheetsController.syncVitalsToSheet(sheetId, bars);
    }
  }
}));

const sheetsController = createSheetsController(() => ({
  db,
  roomId: currentSession?.roomKey || "",
  isGm: Boolean(currentSession?.isGm),
  authorId: currentSession?.authorId || "",
  authorName: currentSession?.name || "Jogador",
  users: roomUsersList,
  onSheetSync: (sheetId, sheetData, stats, isInitialLoad) => {
    if (boardController && typeof boardController.syncTokenFromSheet === "function") {
      boardController.syncTokenFromSheet(sheetId, sheetData, stats, isInitialLoad);
    }
    if (
      currentSession &&
      sheetData &&
      sheetData.type === "player" &&
      sheetData.isMain === true &&
      sheetData.ownerId === currentSession.authorId &&
      stats
    ) {
      const sh = currentSession.sheet || {};
      const nextPvMax = String(stats.pvMax);
      const nextPmMax = String(stats.pmMax);
      const nextPeMax = String(stats.peMax);
      const nextDcMax = String(stats.dcMax);
      const changed =
        sh.pvMax !== nextPvMax ||
        sh.pmMax !== nextPmMax ||
        sh.peMax !== nextPeMax ||
        sh.c1Max !== nextDcMax;
      const parts = normalizeBodyParts(sh.parts);
      const corePartIds = ["head", "body", "armL", "armR", "legL", "legR"];
      let partsChanged = false;
      for (const pid of corePartIds) {
        if (!parts[pid]) continue;
        const oldMax = Number(parts[pid].max) || 0;
        const oldCur = Number(parts[pid].cur) || 0;
        if (parts[pid].max !== nextPvMax) {
          parts[pid].max = nextPvMax;
          partsChanged = true;
        }
        if (oldMax === 0 || oldCur > stats.pvMax) {
          parts[pid].cur = nextPvMax;
          partsChanged = true;
        }
      }
      if (changed || partsChanged) {
        sh.pvMax = nextPvMax;
        sh.pmMax = nextPmMax;
        sh.peMax = nextPeMax;
        sh.c1Max = nextDcMax;
        sh.parts = parts;
        if (!sh.pvCur || Number(sh.pvCur) > stats.pvMax) sh.pvCur = nextPvMax;
        if (!sh.pmCur || Number(sh.pmCur) > stats.pmMax) sh.pmCur = nextPmMax;
        if (!sh.peCur || Number(sh.peCur) > stats.peMax) sh.peCur = nextPeMax;
        if (!sh.c1Cur || Number(sh.c1Cur) > stats.dcMax) sh.c1Cur = nextDcMax;
        currentSession.sheet = sh;
        scheduleSheetSave();
        renderUsers(
          roomUsersList.map((u) =>
            u.id === currentSession.authorId ? { ...u, sheet: currentSession.sheet } : u
          )
        );
      }
    }
  },
  onSheetDelete: (sheetId) => {
    if (boardController && typeof boardController.removeTokenForSheet === "function") {
      boardController.removeTokenForSheet(sheetId);
    }
  }
}));

const appTabGameBtn = document.getElementById("app-tab-game");
const appTabSheetBtn = document.getElementById("app-tab-sheet");
const gameUnreadBadgeEl = document.getElementById("game-unread-badge");
const chatLayoutEl = document.querySelector("#chat-view > .chat-layout");
const sheetViewEl = document.getElementById("sheet-view");
let gameTabUnreadCount = 0;

function updateGameUnreadBadge() {
  if (!gameUnreadBadgeEl) return;
  if (gameTabUnreadCount > 0) {
    gameUnreadBadgeEl.textContent = gameTabUnreadCount > 99 ? "99+" : String(gameTabUnreadCount);
    gameUnreadBadgeEl.hidden = false;
  } else {
    gameUnreadBadgeEl.textContent = "0";
    gameUnreadBadgeEl.hidden = true;
  }
}

function setAppViewTab(tab) {
  const isSheet = tab === "sheet";
  if (appTabGameBtn) {
    appTabGameBtn.classList.toggle("is-active", !isSheet);
    appTabGameBtn.setAttribute("aria-selected", String(!isSheet));
  }
  if (appTabSheetBtn) {
    appTabSheetBtn.classList.toggle("is-active", isSheet);
    appTabSheetBtn.setAttribute("aria-selected", String(isSheet));
  }
  if (chatLayoutEl) chatLayoutEl.hidden = isSheet;
  if (sheetViewEl) sheetViewEl.hidden = !isSheet;
  if (isSheet) {
    sheetsController.refresh();
  } else {
    gameTabUnreadCount = 0;
    updateGameUnreadBadge();
    requestAnimationFrame(() => boardController.resize());
  }
}

if (appTabGameBtn) appTabGameBtn.addEventListener("click", () => setAppViewTab("game"));
if (appTabSheetBtn) appTabSheetBtn.addEventListener("click", () => setAppViewTab("sheet"));
let currentUserRef = null;
let currentTypingRef = null;
let knownUsers = null;
let typingStopTimer = null;
let isTypingSent = false;
const tabTypingId = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, "0")).join("");
let toastTimer = null;
let sheetSaveTimer = null;
let unreadClearTimer = null;
let unreadCount = 0;
let roomEnteredAt = 0;
let selectedColor = PRESET_COLORS[0];
let selectedTextColor = DEFAULT_TEXT_COLOR;
let currentSession = null;
let lastGroup = null;

const BODY_PARTS = [
  { id: "head", label: "Head", col: "left", editableLabel: false },
  { id: "armL", label: "ArmLeft", col: "left", editableLabel: false },
  { id: "legL", label: "LegLeft", col: "left", editableLabel: false },
  { id: "extra", label: "Tail", col: "left", editableLabel: true },
  { id: "body", label: "Body", col: "right", editableLabel: false },
  { id: "armR", label: "ArmRight", col: "right", editableLabel: false },
  { id: "legR", label: "LegRight", col: "right", editableLabel: false }
];

function defaultBodyParts() {
  const out = {};
  for (const p of BODY_PARTS) {
    out[p.id] = { cur: "0", max: "0", rd: "0", ...(p.editableLabel ? { label: p.label } : {}) };
  }
  return out;
}

function normalizeBodyParts(raw) {
  const out = defaultBodyParts();
  if (!raw || typeof raw !== "object") return out;
  for (const p of BODY_PARTS) {
    const src = raw[p.id];
    if (!src || typeof src !== "object") continue;
    out[p.id].cur = src.cur === undefined || src.cur === null ? "0" : String(src.cur).slice(0, 8);
    out[p.id].max = src.max === undefined || src.max === null ? "0" : String(src.max).slice(0, 8);
    out[p.id].rd = src.rd === undefined || src.rd === null ? "0" : String(src.rd).slice(0, 6);
    if (p.editableLabel) {
      const lbl = typeof src.label === "string" ? src.label.trim().slice(0, 16) : "";
      out[p.id].label = lbl || p.label;
    }
  }
  return out;
}

function getPartHealthColor(cur, max) {
  if (!Number.isFinite(max) || max <= 0) return "#3a3530";
  if (!Number.isFinite(cur) || cur <= 0) return "#0d0d0d";
  const lostRatio = (max - cur) / max;
  if (lostRatio >= 0.75) return "#c94b4b";
  if (lostRatio >= 0.5) return "#c9a646";
  return "#4f9c63";
}

function getBodyTotals(parts) {
  let curSum = 0;
  let maxSum = 0;
  let configured = 0;
  for (const p of BODY_PARTS) {
    const d = parts?.[p.id];
    if (!d) continue;
    const max = Number(d.max);
    const cur = Number(d.cur);
    if (Number.isFinite(max) && max > 0) {
      configured++;
      maxSum += max;
      curSum += Number.isFinite(cur) ? Math.min(cur, max) : 0;
    }
  }
  return { cur: curSum, max: maxSum, configured };
}

function defaultSheet() {
  return {
    pvCur: "0",
    pvMax: "0",
    pmCur: "0",
    pmMax: "0",
    peCur: "0",
    peMax: "0",
    c1Label: "",
    c1Cur: "0",
    c1Max: "0",
    c2Label: "",
    c2Cur: "0",
    c2Max: "0",
    mov: "4",
    note: "",
    parts: defaultBodyParts()
  };
}

function normalizeSheet(raw) {
  const base = defaultSheet();
  if (!raw || typeof raw !== "object") return base;
  for (const key of ["pvCur", "pvMax", "pmCur", "pmMax", "peCur", "peMax", "c1Cur", "c1Max", "c2Cur", "c2Max"]) {
    const val = raw[key];
    base[key] = val === undefined || val === null ? "0" : String(val).slice(0, 8);
  }
  for (const key of ["c1Label", "c2Label"]) {
    base[key] = typeof raw[key] === "string" ? raw[key].slice(0, 6) : "";
  }
  base.mov = raw.mov === undefined || raw.mov === null || String(raw.mov).trim() === ""
    ? "4"
    : String(raw.mov).trim().slice(0, 6);
  base.note = typeof raw.note === "string" ? raw.note.slice(0, 200) : "";
  base.parts = normalizeBodyParts(raw.parts);
  return base;
}

function isFirebaseConfigured() {
  return (
    firebaseConfig &&
    firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.startsWith("SUA_") &&
    firebaseConfig.databaseURL &&
    !firebaseConfig.databaseURL.includes("SEU_PROJETO")
  );
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveProfile(profile) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

function ensureAuthorId(profile) {
  if (profile?.authorId) return profile.authorId;
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function slugifyRoom(value) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function showToast(text) {
  toastEl.textContent = text;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2200);
}

function formatTime(timestamp) {
  const date = timestamp ? new Date(timestamp) : new Date();
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function isNearBottom() {
  return messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight < 100;
}

function scrollToBottom(force = false) {
  if (force || isNearBottom()) {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }
}

function isValidHexColor(color) {
  return typeof color === "string" && /^#[0-9a-fA-F]{6}$/.test(color);
}

function sanitizeColor(color) {
  return isValidHexColor(color) ? color : PRESET_COLORS[0];
}

function normalizeImageUrl(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "";
  if (trimmed.length > 500) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

function syncColorUI(color) {
  selectedColor = sanitizeColor(color);
  customColorInput.value = selectedColor;
  customColorHex.textContent = selectedColor;
  renderColorPicker(selectedColor);
}

function sanitizeTextColor(color) {
  return isValidHexColor(color) ? color : DEFAULT_TEXT_COLOR;
}

function syncTextColorUI(color) {
  selectedTextColor = sanitizeTextColor(color);
  customTextColorInput.value = selectedTextColor;
  customTextColorHex.textContent = selectedTextColor;
  renderTextColorPicker(selectedTextColor);
}

function renderTextColorPicker(activeColor) {
  textColorPicker.textContent = "";
  for (const color of PRESET_TEXT_COLORS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "color-swatch";
    btn.style.backgroundColor = color;
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-label", color);
    btn.setAttribute("aria-checked", String(color.toLowerCase() === activeColor.toLowerCase()));
    btn.addEventListener("click", () => {
      syncTextColorUI(color);
    });
    textColorPicker.appendChild(btn);
  }
}

function renderColorPicker(activeColor) {
  colorPicker.textContent = "";
  for (const color of PRESET_COLORS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "color-swatch";
    btn.style.backgroundColor = color;
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-label", color);
    btn.setAttribute("aria-checked", String(color.toLowerCase() === activeColor.toLowerCase()));
    btn.addEventListener("click", () => {
      syncColorUI(color);
    });
    colorPicker.appendChild(btn);
  }
}

function createMeta(msg) {
  const meta = document.createElement("div");
  meta.className = "msg-meta";

  const time = document.createElement("span");
  time.className = "msg-time";
  time.textContent = formatTime(msg.timestamp);
  meta.appendChild(time);

  const author = document.createElement("span");
  author.className = "msg-author";
  author.style.color = sanitizeColor(msg.color);
  author.textContent = msg.author;
  meta.appendChild(author);

  if (msg.isGm) {
    const badge = document.createElement("span");
    badge.className = "gm-badge";
    badge.textContent = "[GM]";
    meta.appendChild(badge);
  }

  return meta;
}

function appendSystemMessage(title, lines) {
  const shouldScroll = isNearBottom();
  lastGroup = null;
  const item = document.createElement("div");
  item.className = "msg-system";

  const heading = document.createElement("div");
  heading.className = "msg-system-title";
  heading.textContent = title;
  item.appendChild(heading);

  if (lines.length === 1) {
    const p = document.createElement("div");
    p.textContent = lines[0];
    item.appendChild(p);
  } else {
    const list = document.createElement("ul");
    list.className = "help-list";
    for (const line of lines) {
      const li = document.createElement("li");
      li.textContent = line;
      list.appendChild(li);
    }
    item.appendChild(list);
  }

  messagesEl.appendChild(item);
  if (shouldScroll) scrollToBottom(true);
}

function parseRollWithDt(rawInput) {
  const str = String(rawInput || "");
  const match = str.match(/^(.*?)\s*:\s*(-?\d+)(?:\s+([\s\S]*))?$/);
  if (!match) return { expr: str.trim(), dt: null };
  const baseExpr = match[1].trim();
  const dt = Number(match[2]);
  const trailing = match[3] ? ` ${match[3].trim()}` : "";
  return {
    expr: `${baseExpr}${trailing}`.trim(),
    dt: Number.isFinite(dt) ? dt : null
  };
}

function getRollOutcome(msg) {
  const rolls = Array.isArray(msg.rolls) ? msg.rolls : [];
  if (rolls.length > 0) {
    const allMax = rolls.every((r) => r && Number(r.sides) >= 2 && Number(r.value) === Number(r.sides));
    const allMin = rolls.every((r) => r && Number(r.value) === 1);
    if (allMax) {
      return { label: "SUCESSO CRÍTICO!", cls: "roll-outcome-crit-ok" };
    }
    if (allMin) {
      return { label: "FALHA CRÍTICA!", cls: "roll-outcome-crit-fail" };
    }
  }
  if (msg.dt !== undefined && msg.dt !== null && Number.isFinite(Number(msg.dt))) {
    const dt = Number(msg.dt);
    if (Number(msg.total) >= dt) {
      return { label: `DT ${dt} · SUCESSO`, cls: "roll-outcome-ok" };
    }
    return { label: `DT ${dt} · FALHA`, cls: "roll-outcome-fail" };
  }
  return null;
}

function extractModifiers(formula) {
  const mods = [];
  const tokenRegex = /([+-]?)(\d*d\d+|\d+)/gi;
  let match;
  while ((match = tokenRegex.exec(formula || "")) !== null) {
    const part = match[2].toLowerCase();
    if (!part.includes("d")) {
      const sign = match[1] === "-" ? -1 : 1;
      mods.push(sign < 0 ? `-${part}` : part);
    }
  }
  return mods;
}

function getOrCreateGroup(msg) {
  const canReuse =
    lastGroup &&
    lastGroup.authorId === msg.authorId &&
    lastGroup.author === msg.author &&
    lastGroup.isGm === Boolean(msg.isGm);

  if (canReuse) {
    return lastGroup.el;
  }

  const groupEl = document.createElement("div");
  groupEl.className = "msg-group";
  groupEl.appendChild(createMeta(msg));
  messagesEl.appendChild(groupEl);

  lastGroup = {
    authorId: msg.authorId,
    author: msg.author,
    isGm: Boolean(msg.isGm),
    el: groupEl
  };

  return groupEl;
}

function updateTabTitle() {
  document.title = unreadCount > 0 ? `(${unreadCount}) ${BASE_TITLE}` : BASE_TITLE;
}

function clearUnreadState(delayMs = 0) {
  unreadCount = 0;
  updateTabTitle();
  clearTimeout(unreadClearTimer);
  const removeHighlights = () => {
    messagesEl.querySelectorAll(".msg-unread").forEach((el) => {
      el.classList.remove("msg-unread");
    });
  };
  if (delayMs > 0) {
    unreadClearTimer = setTimeout(removeHighlights, delayMs);
  } else {
    removeHighlights();
  }
}

function appendTextWithLinks(parent, text) {
  const str = String(text || "");
  const urlRegex = /https?:\/\/[^\s<>"']+/gi;
  let lastIndex = 0;
  let match;
  while ((match = urlRegex.exec(str)) !== null) {
    if (match.index > lastIndex) {
      parent.appendChild(document.createTextNode(str.slice(lastIndex, match.index)));
    }
    let rawUrl = match[0];
    let trailing = "";
    while (/[.,;:!?)\]]$/.test(rawUrl)) {
      trailing = rawUrl.slice(-1) + trailing;
      rawUrl = rawUrl.slice(0, -1);
    }
    const safeUrl = normalizeImageUrl(rawUrl);
    if (safeUrl) {
      const a = document.createElement("a");
      a.className = "msg-link";
      a.href = safeUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = rawUrl;
      parent.appendChild(a);
    } else {
      parent.appendChild(document.createTextNode(rawUrl));
    }
    if (trailing) {
      parent.appendChild(document.createTextNode(trailing));
    }
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < str.length) {
    parent.appendChild(document.createTextNode(str.slice(lastIndex)));
  }
}

function appendMessage(msg, msgId = null) {
  if (
    msg.type === "gmroll" &&
    !currentSession.isGm &&
    msg.authorId !== currentSession.authorId
  ) {
    return;
  }

  const shouldScroll = isNearBottom();
  const isUnread =
    document.hidden &&
    msg.authorId !== currentSession.authorId &&
    (msg.timestamp || Date.now()) >= roomEnteredAt;

  const groupEl = getOrCreateGroup(msg);
  let targetEl = null;

  if (msg.type === "me") {
    const body = document.createElement("div");
    body.className = "msg-line msg-me";
    if (isValidHexColor(msg.textColor)) {
      body.style.color = msg.textColor;
    }
    appendTextWithLinks(body, `${msg.author} ${msg.text}`);
    groupEl.appendChild(body);
    targetEl = body;
  } else if (msg.type === "roll" || msg.type === "gmroll") {
    const card = document.createElement("div");
    card.className = msg.type === "gmroll" ? "roll-card roll-card-secret" : "roll-card";

    const info = document.createElement("div");
    info.className = "roll-info";

    if (msg.reason) {
      const reasonEl = document.createElement("div");
      reasonEl.className = "roll-reason";
      reasonEl.textContent = msg.reason;
      info.appendChild(reasonEl);
    }

    const line = document.createElement("div");
    line.className = "roll-line";

    if (msg.type === "gmroll") {
      const secret = document.createElement("span");
      secret.className = "secret-badge";
      secret.textContent = "Secreta";
      line.appendChild(secret);
    }

    const formulaSpan = document.createElement("span");
    formulaSpan.textContent = msg.formula;
    line.appendChild(formulaSpan);

    const breakdown = document.createElement("span");
    breakdown.className = "roll-breakdown";
    breakdown.appendChild(document.createTextNode("("));

    const parts = [];
    const dieNodes = [];
    const modNodes = [];
    const isFreshRoll = (msg.timestamp || Date.now()) >= roomEnteredAt;

    for (const r of msg.rolls || []) {
      const span = document.createElement("span");
      if (!isFreshRoll) {
        if (r.value === r.sides) span.className = "die-max";
        else if (r.value === 1) span.className = "die-min";
        span.textContent = r.sign < 0 ? `-${r.value}` : String(r.value);
      } else {
        const fake = Math.floor(Math.random() * Math.max(2, Number(r.sides) || 10)) + 1;
        span.textContent = r.sign < 0 ? `-${fake}` : String(fake);
      }
      span.title = `d${r.sides}`;
      parts.push(span);
      dieNodes.push({ span, data: r });
    }
    for (const mod of extractModifiers(msg.formula)) {
      const span = document.createElement("span");
      span.className = isFreshRoll ? "die-mod roll-mod-hidden" : "die-mod";
      span.textContent = mod;
      parts.push(span);
      modNodes.push(span);
    }

    parts.forEach((node, index) => {
      if (index > 0) breakdown.appendChild(document.createTextNode(","));
      breakdown.appendChild(node);
    });
    breakdown.appendChild(document.createTextNode(")"));

    line.appendChild(breakdown);
    info.appendChild(line);

    const totalBox = document.createElement("div");
    totalBox.className = isFreshRoll ? "roll-total-box is-pending" : "roll-total-box";
    totalBox.textContent = isFreshRoll ? "?" : String(msg.total);

    const outcome = getRollOutcome(msg);
    let outcomeEl = null;
    card.append(info, totalBox);
    if (outcome) {
      outcomeEl = document.createElement("span");
      outcomeEl.className = isFreshRoll ? `roll-outcome is-hidden` : `roll-outcome ${outcome.cls}`;
      outcomeEl.textContent = outcome.label;
      card.appendChild(outcomeEl);
    }

    groupEl.appendChild(card);
    targetEl = card;

    if (isFreshRoll) {
      const spinTimer = setInterval(() => {
        for (const item of dieNodes) {
          const sides = Math.max(2, Number(item.data.sides) || 10);
          const fake = Math.floor(Math.random() * sides) + 1;
          item.span.textContent = item.data.sign < 0 ? `-${fake}` : String(fake);
        }
      }, 55);

      setTimeout(() => {
        clearInterval(spinTimer);
        for (const item of dieNodes) {
          const r = item.data;
          item.span.textContent = r.sign < 0 ? `-${r.value}` : String(r.value);
          if (r.value === r.sides) item.span.className = "die-max";
          else if (r.value === 1) item.span.className = "die-min";
        }

        const revealDelay = modNodes.length > 0 ? 620 : 420;
        if (modNodes.length > 0) {
          setTimeout(() => {
            for (const m of modNodes) {
              m.classList.add("roll-mod-shown");
            }
          }, 160);
        }

        setTimeout(() => {
          totalBox.classList.remove("is-pending");
          totalBox.textContent = String(msg.total);
          totalBox.classList.add("is-revealed");
          if (outcome && outcomeEl) {
            outcomeEl.className = `roll-outcome ${outcome.cls} is-revealed`;
            if (outcome.cls === "roll-outcome-crit-ok") totalBox.classList.add("is-crit-ok");
            if (outcome.cls === "roll-outcome-crit-fail") totalBox.classList.add("is-crit-fail");
          }
          sfx.playDiceReveal();
        }, revealDelay);
      }, 750);
    } else if (outcome) {
      if (outcome.cls === "roll-outcome-crit-ok") totalBox.classList.add("is-crit-ok");
      if (outcome.cls === "roll-outcome-crit-fail") totalBox.classList.add("is-crit-fail");
    }
  } else {
    const body = document.createElement("div");
    body.className = "msg-line";
    if (isValidHexColor(msg.textColor)) {
      body.style.color = msg.textColor;
    }
    appendTextWithLinks(body, String(msg.text || ""));
    groupEl.appendChild(body);
    targetEl = body;
  }

  if (msgId && targetEl) {
    messageElements.set(msgId, targetEl);
    if (
      msg.authorId === currentSession.authorId &&
      (msg.type === "chat" || msg.type === "me")
    ) {
      lastOwnMessage = { id: msgId, type: msg.type, text: String(msg.text || "") };
    }
  }

  if (isUnread && targetEl) {
    targetEl.classList.add("msg-unread");
    unreadCount += 1;
    updateTabTitle();
  }

  if (
    sheetViewEl &&
    !sheetViewEl.hidden &&
    msg.authorId !== currentSession.authorId &&
    (msg.timestamp || Date.now()) >= roomEnteredAt
  ) {
    gameTabUnreadCount += 1;
    updateGameUnreadBadge();
  }

  if (shouldScroll) scrollToBottom(true);
}

function showHelp() {
  appendSystemMessage("Comandos disponíveis", [
    "/nick NovoNome — altera seu nome atual na sala",
    "/w Nome mensagem — sussurro privado (também cria conversa no topo)",
    "/d texto — diálogo com travessão (ex.: /d Olá pessoas...)",
    "/me texto — narração indireta (ex.: /me observa a janela)",
    "/r 2d10+3 motivo — rola dados publicamente (ex.: /r 1d20+1d4+2 ataque)",
    "/gm 1d20+2 motivo — rolagem secreta (visível só para você e o Mestre)",
    "/help — mostra esta lista localmente"
  ]);
}

function updateUrlRoom(roomSlug) {
  const url = new URL(window.location.href);
  url.searchParams.set("sala", roomSlug);
  window.history.replaceState({}, "", url);
}

function getInitials(name) {
  const parts = String(name || "?").trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return String(parts[0] || "?").slice(0, 2).toUpperCase();
}

function setAvatarPreview(url, name, color) {
  avatarPreviewFallback.textContent = getInitials(name);
  avatarPreviewFallback.style.color = sanitizeColor(color);
  const safeUrl = normalizeImageUrl(url);
  if (safeUrl) {
    avatarPreviewImg.src = safeUrl;
    avatarPreviewImg.hidden = false;
    avatarPreviewFallback.hidden = true;
  } else {
    avatarPreviewImg.removeAttribute("src");
    avatarPreviewImg.hidden = true;
    avatarPreviewFallback.hidden = false;
  }
}

function openAvatarModal(user, isSelf) {
  avatarError.hidden = true;
  avatarModalTitle.textContent = isSelf ? "Sua imagem (150×150)" : user.name;
  avatarForm.hidden = !isSelf;
  avatarUrlInput.value = isSelf ? currentSession?.avatarUrl || "" : "";
  setAvatarPreview(isSelf ? currentSession?.avatarUrl : user.avatarUrl, user.name, user.color);
  avatarModal.hidden = false;
  if (isSelf) avatarUrlInput.focus();
}

function closeAvatarModal() {
  avatarModal.hidden = true;
}

function scheduleSheetSave() {
  if (!currentSession) return;
  const saved = loadProfile() || {};
  saveProfile({ ...saved, sheet: currentSession.sheet });
  if (sheetsController && typeof sheetsController.syncVitalsForOwner === "function") {
    const sh = currentSession.sheet || {};
    const head = sh.parts?.head;
    const headMax = Number(head?.max) || 0;
    const headCur = Number(head?.cur) || 0;
    const pvMax = headMax > 0 ? headMax : (Number(sh.pvMax) || 0);
    const pvCur = headMax > 0 ? headCur : (Number(sh.pvCur) || 0);
    sheetsController.syncVitalsForOwner(currentSession.authorId, {
      pvCur,
      pvMax,
      pmCur: Number(sh.pmCur) || 0,
      pmMax: Number(sh.pmMax) || 0,
      peCur: Number(sh.peCur) || 0,
      peMax: Number(sh.peMax) || 0
    });
  }

  if (!currentUserRef) return;
  clearTimeout(sheetSaveTimer);
  sheetSaveTimer = setTimeout(() => {
    if (currentUserRef && currentSession) {
      update(currentUserRef, { sheet: currentSession.sheet }).catch(() => {});
    }
  }, 350);
}

const STAT_BARS = [
  { label: "PV", curKey: "pvCur", maxKey: "pvMax", color: "#c95a5a", labelKey: null },
  { label: "PM", curKey: "pmCur", maxKey: "pmMax", color: "#5a8ec9", labelKey: null },
  { label: "PE", curKey: "peCur", maxKey: "peMax", color: "#c9ab4f", labelKey: null },
  { label: "DC", curKey: "c1Cur", maxKey: "c1Max", color: "#c97b42", labelKey: null },
  { label: "Extra", curKey: "c2Cur", maxKey: "c2Max", color: "#8b8580", labelKey: "c2Label" }
];

function openStatModal(def) {
  if (!currentSession) return;
  editingStatDef = def;
  const displayName = def.labelKey ? (currentSession.sheet[def.labelKey] || "Extra") : def.label;
  statModalTitle.textContent = displayName;
  statLabelField.hidden = !def.labelKey;
  statNameInput.value = def.labelKey ? (currentSession.sheet[def.labelKey] || "") : "";
  statCurInput.value = currentSession.sheet[def.curKey] || "0";
  statMaxInput.value = currentSession.sheet[def.maxKey] || "0";
  statModal.hidden = false;
  statCurInput.focus();
  statCurInput.select();
}

let bodyModalDraft = null;
let bodyModalEditable = false;
const bodyPartRefs = {};

function updateBodyPartVisual(partId) {
  const refs = bodyPartRefs[partId];
  const d = bodyModalDraft?.[partId];
  if (!refs || !d) return;
  const max = Number(d.max);
  const rawCur = Number(d.cur);
  const cur = Number.isFinite(rawCur) && Number.isFinite(max) && max > 0 ? Math.min(rawCur, max) : (Number.isFinite(rawCur) ? rawCur : 0);
  const color = getPartHealthColor(cur, max);
  const pct = Number.isFinite(max) && max > 0 ? Math.max(0, Math.min(100, (cur / max) * 100)) : 0;

  refs.fill.style.width = `${pct}%`;
  refs.fill.style.backgroundColor = color;
  refs.barText.textContent = `${d.cur}/${d.max}`;

  const svgEl = document.getElementById(`svg-part-${partId}`);
  if (svgEl) {
    svgEl.style.fill = color;
    svgEl.style.opacity = partId === "extra" && (!Number.isFinite(max) || max <= 0) ? "0.28" : "1";
    svgEl.style.stroke = cur <= 0 && max > 0 ? "#5a524a" : "#181412";
  }
}

function persistBodyDraft() {
  if (!bodyModalEditable || !currentSession || !bodyModalDraft) return;
  const cleanParts = normalizeBodyParts(bodyModalDraft);
  for (const p of BODY_PARTS) {
    const d = cleanParts[p.id];
    const maxNum = Number(d.max);
    const curNum = Number(d.cur);
    if (Number.isFinite(maxNum) && maxNum > 0 && Number.isFinite(curNum) && curNum > maxNum) {
      d.cur = String(maxNum);
    }
  }
  currentSession.sheet.parts = cleanParts;
  scheduleSheetSave();
}

function openBodyModal(user, isSelf) {
  if (!bodyModal) return;
  const sheet = normalizeSheet(isSelf && currentSession ? currentSession.sheet : user?.sheet);
  bodyModalDraft = normalizeBodyParts(sheet.parts);
  bodyModalEditable = Boolean(isSelf && currentSession);
  bodyModalTitle.textContent = bodyModalEditable ? "Pontos de Vida & RD" : `Pontos de Vida — ${user?.name || "Jogador"}`;

  bodySlotTop.textContent = "";
  bodySlotLeft.textContent = "";
  bodySlotRight.textContent = "";
  bodySlotBottom.textContent = "";
  bodyRdLayer.textContent = "";
  for (const key of Object.keys(bodyPartRefs)) delete bodyPartRefs[key];

  for (const def of BODY_PARTS) {
    const d = bodyModalDraft[def.id];
    const isSide = def.id === "armL" || def.id === "armR" || def.id === "legL" || def.id === "legR";
    const card = document.createElement("div");
    card.className = "body-part-card";
    card.dataset.part = def.id;

    const head = document.createElement("div");
    head.className = "body-part-head";

    if (def.editableLabel) {
      const labelInput = document.createElement("input");
      labelInput.type = "text";
      labelInput.className = "body-part-label-input";
      labelInput.maxLength = 16;
      labelInput.value = d.label || def.label;
      labelInput.placeholder = "Tail / Outro";
      labelInput.disabled = !bodyModalEditable;
      labelInput.addEventListener("input", () => {
        d.label = labelInput.value.slice(0, 16);
        persistBodyDraft();
      });
      head.appendChild(labelInput);
    } else {
      const nameSpan = document.createElement("span");
      nameSpan.className = "body-part-name";
      nameSpan.textContent = def.label;
      head.appendChild(nameSpan);
    }

    // RD flutuando sobre cada parte do corpo na silhueta
    const rdFloat = document.createElement("label");
    rdFloat.className = "body-rd-float";
    rdFloat.dataset.part = def.id;
    rdFloat.title = `Redução de Dano (RD) — ${def.label}`;
    const rdTag = document.createElement("span");
    rdTag.className = "body-rd-tag";
    rdTag.textContent = "RD";
    const rdInput = document.createElement("input");
    rdInput.type = "text";
    rdInput.inputMode = "numeric";
    rdInput.maxLength = 6;
    rdInput.value = d.rd;
    rdInput.disabled = !bodyModalEditable;
    rdInput.addEventListener("input", () => {
      d.rd = rdInput.value.trim().slice(0, 6);
      persistBodyDraft();
    });
    rdFloat.append(rdTag, rdInput);
    bodyRdLayer.appendChild(rdFloat);

    const bar = document.createElement("div");
    bar.className = "body-part-bar";
    const fill = document.createElement("div");
    fill.className = "body-part-bar-fill";
    const barText = document.createElement("span");
    barText.className = "body-part-bar-text";
    bar.append(fill, barText);

    const curInput = document.createElement("input");
    curInput.type = "text";
    curInput.inputMode = "numeric";
    curInput.maxLength = 8;
    curInput.value = d.cur;
    curInput.placeholder = "0";
    curInput.title = "PV atual";
    curInput.disabled = !bodyModalEditable;

    const sep = document.createElement("span");
    sep.className = "body-part-sep";
    sep.textContent = "/";

    const maxInput = document.createElement("input");
    maxInput.type = "text";
    maxInput.inputMode = "numeric";
    maxInput.maxLength = 8;
    maxInput.value = d.max;
    maxInput.placeholder = "0";
    maxInput.title = "PV máximo";
    maxInput.disabled = !bodyModalEditable;

    const onChange = () => {
      const maxVal = Number(maxInput.value.trim());
      let curRaw = curInput.value.trim();
      const curVal = Number(curRaw);
      if (Number.isFinite(maxVal) && maxVal > 0 && Number.isFinite(curVal) && curVal > maxVal) {
        curRaw = String(maxVal);
      }
      d.cur = curRaw.slice(0, 8) || "0";
      d.max = maxInput.value.trim().slice(0, 8) || "0";
      updateBodyPartVisual(def.id);
      persistBodyDraft();
    };
    curInput.addEventListener("input", onChange);
    maxInput.addEventListener("input", onChange);

    if (isSide) {
      const stack = document.createElement("div");
      stack.className = "body-part-stack-row";
      const nums = document.createElement("div");
      nums.className = "body-part-nums";
      nums.append(curInput, sep, maxInput);
      stack.append(bar, nums);
      card.append(head, stack);
    } else {
      const inlineRow = document.createElement("div");
      inlineRow.className = "body-part-inline-row";
      inlineRow.append(bar, curInput, sep, maxInput);
      card.append(head, inlineRow);
    }

    if (def.id === "head" || def.id === "body") bodySlotTop.appendChild(card);
    else if (def.id === "armL" || def.id === "legL") bodySlotLeft.appendChild(card);
    else if (def.id === "armR" || def.id === "legR") bodySlotRight.appendChild(card);
    else bodySlotBottom.appendChild(card);

    bodyPartRefs[def.id] = { fill, barText, curInput, maxInput };
    updateBodyPartVisual(def.id);
  }

  bodyModal.hidden = false;
}

if (bodySvg) {
  bodySvg.addEventListener("click", (ev) => {
    const partEl = ev.target.closest(".body-svg-part");
    if (!partEl || !bodyModalEditable) return;
    const refs = bodyPartRefs[partEl.dataset.part];
    if (refs?.curInput) {
      refs.curInput.focus();
      refs.curInput.select();
    }
  });
}

if (bodyCloseBtn) {
  bodyCloseBtn.addEventListener("click", () => {
    bodyModal.hidden = true;
  });
}

if (bodyModal) {
  bodyModal.addEventListener("click", (ev) => {
    if (ev.target === bodyModal) bodyModal.hidden = true;
  });
}

if (bodyForm) {
  bodyForm.addEventListener("submit", (ev) => {
    ev.preventDefault();
    persistBodyDraft();
    bodyModal.hidden = true;
  });
}

if (statCloseBtn) {
  statCloseBtn.addEventListener("click", () => {
    statModal.hidden = true;
  });
}

if (statModal) {
  statModal.addEventListener("click", (ev) => {
    if (ev.target === statModal) statModal.hidden = true;
  });
}

if (statForm) {
  statForm.addEventListener("submit", (ev) => {
    ev.preventDefault();
    if (!currentSession || !editingStatDef) {
      statModal.hidden = true;
      return;
    }
    const maxRaw = statMaxInput.value.trim().slice(0, 8) || "0";
    let curRaw = statCurInput.value.trim().slice(0, 8) || "0";
    const maxNum = Number(maxRaw);
    const curNum = Number(curRaw);
    if (Number.isFinite(maxNum) && maxNum > 0 && Number.isFinite(curNum) && curNum > maxNum) {
      curRaw = String(maxNum);
    }
    currentSession.sheet[editingStatDef.curKey] = curRaw;
    currentSession.sheet[editingStatDef.maxKey] = maxRaw;
    if (editingStatDef.labelKey) {
      currentSession.sheet[editingStatDef.labelKey] = statNameInput.value.trim().slice(0, 6);
    }
    scheduleSheetSave();
    renderUsers(
      roomUsersList.map((u) =>
        u.id === currentSession.authorId ? { ...u, sheet: currentSession.sheet } : u
      )
    );
    statModal.hidden = true;
  });
}

function buildStatRow(def, sheet, isSelf, user = null) {
  if (def.curKey === "pvCur") {
    const pvRow = document.createElement("div");
    pvRow.className = "stat-pv-row";

    const pvBtn = document.createElement("button");
    pvBtn.type = "button";
    pvBtn.className = "stat-pv-btn";
    pvBtn.textContent = "Pontos de Vida";
    pvBtn.title = isSelf ? "Abrir Pontos de Vida & RD" : `Ver Pontos de Vida de ${user?.name || "jogador"}`;
    pvBtn.addEventListener("click", () => openBodyModal(user, isSelf));

    const movWrap = document.createElement("label");
    movWrap.className = "stat-mov-wrap";
    movWrap.title = "Deslocamento por ação (em metros/unidade do mapa)";
    const movTag = document.createElement("span");
    movTag.className = "stat-mov-tag";
    movTag.textContent = "Mov";
    if (isSelf) {
      const movInput = document.createElement("input");
      movInput.type = "text";
      movInput.inputMode = "numeric";
      movInput.maxLength = 5;
      movInput.className = "stat-mov-input";
      movInput.value = sheet.mov ?? "4";
      movInput.addEventListener("input", () => {
        if (!currentSession) return;
        currentSession.sheet.mov = movInput.value.trim().slice(0, 5) || "0";
        scheduleSheetSave();
      });
      movWrap.append(movTag, movInput);
    } else {
      const movVal = document.createElement("span");
      movVal.className = "stat-mov-readonly";
      movVal.textContent = `${sheet.mov ?? "4"}`;
      movWrap.append(movTag, movVal);
    }

    pvRow.append(pvBtn, movWrap);
    return pvRow;
  }

  const wrap = document.createElement("div");
  wrap.className = "stat-bar-wrap";

  const displayCur = sheet[def.curKey];
  const displayMax = sheet[def.maxKey];
  const curNum = Number(displayCur);
  const maxNum = Number(displayMax);

  const labelEl = document.createElement("span");
  labelEl.className = "stat-bar-label";
  labelEl.style.color = def.color;
  labelEl.textContent = def.labelKey ? (sheet[def.labelKey] || "EXTRA") : def.label;
  wrap.appendChild(labelEl);

  const pct =
    Number.isFinite(curNum) && Number.isFinite(maxNum) && maxNum > 0
      ? Math.max(0, Math.min(100, (curNum / maxNum) * 100))
      : 0;

  const bar = document.createElement(isSelf ? "button" : "div");
  if (isSelf) {
    bar.type = "button";
    bar.className = "stat-bar stat-bar-btn";
    bar.title = `Clique para editar ${labelEl.textContent}`;
    bar.addEventListener("click", () => openStatModal(def));
  } else {
    bar.className = "stat-bar";
  }

  const fill = document.createElement("span");
  fill.className = "stat-bar-fill";
  fill.style.width = `${pct}%`;
  fill.style.backgroundColor = def.color;

  const text = document.createElement("span");
  text.className = "stat-bar-text";
  text.textContent = `${displayCur}/${displayMax}`;

  bar.append(fill, text);
  wrap.appendChild(bar);
  return wrap;
}

function renderUsers(users) {
  const active = document.activeElement;
  if (active && usersListEl.contains(active) && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) {
    return;
  }

  usersListEl.textContent = "";
  const sorted = [...users].sort((a, b) => {
    if (Boolean(a.isGm) !== Boolean(b.isGm)) return a.isGm ? -1 : 1;
    return String(a.name).localeCompare(String(b.name), "pt-BR");
  });

  usersCountEl.textContent = String(sorted.length);
  usersToggleBtn.textContent = `Jogadores (${sorted.length})`;

  for (const user of sorted) {
    const li = document.createElement("li");
    li.className = "user-item";

    const safeColor = sanitizeColor(user.color);
    const isSelf = currentSession && user.id === currentSession.authorId;
    const safeUrl = normalizeImageUrl(user.avatarUrl);
    const sheet = normalizeSheet(isSelf ? currentSession.sheet : user.sheet);

    const header = document.createElement("div");
    header.className = "user-item-header";

    const name = document.createElement("span");
    name.className = "user-name";
    name.textContent = user.name;
    name.style.color = safeColor;
    header.appendChild(name);

    if (user.isGm) {
      const badge = document.createElement("span");
      badge.className = "gm-badge";
      badge.textContent = "[GM]";
      header.appendChild(badge);
    }

    if (!isSelf && user.id) {
      const dmBtn = document.createElement("button");
      dmBtn.type = "button";
      dmBtn.className = "user-dm-btn";
      dmBtn.textContent = "💬";
      dmBtn.title = `Conversa privada com ${user.name}`;
      dmBtn.addEventListener("click", () => whispersController.openWith(user.id, user.name, user.color));
      header.appendChild(dmBtn);
    }

    const avatar = document.createElement("button");
    avatar.type = "button";
    avatar.className = "user-avatar user-avatar-btn";
    avatar.style.color = safeColor;
    avatar.style.backgroundColor = `${safeColor}22`;
    avatar.title = isSelf ? "Clique para definir imagem (150×150)" : `Ver imagem de ${user.name}`;
    avatar.addEventListener("click", () => openAvatarModal(user, isSelf));

    if (safeUrl) {
      const img = document.createElement("img");
      img.className = "user-avatar-img";
      img.src = safeUrl;
      img.alt = user.name;
      img.referrerPolicy = "no-referrer";
      img.addEventListener("error", () => {
        avatar.textContent = getInitials(user.name);
      });
      avatar.appendChild(img);
    } else {
      avatar.textContent = getInitials(user.name);
    }

    const mainRow = document.createElement("div");
    mainRow.className = "user-main-row";

    const stats = document.createElement("div");
    stats.className = "user-stats";
    for (const def of STAT_BARS) {
      stats.appendChild(buildStatRow(def, sheet, isSelf, user));
    }

    mainRow.append(avatar, stats);
    li.append(header, mainRow);

    if (isSelf) {
      const note = document.createElement("textarea");
      note.className = "user-note";
      note.rows = 2;
      note.maxLength = 120;
      note.placeholder = "Anotações...";
      note.value = sheet.note;
      note.setAttribute("aria-label", "Anotações do personagem");
      let lastValidNote = sheet.note;
      note.addEventListener("input", () => {
        const lines = note.value.split("\n");
        if (lines.length > 2 || note.scrollHeight > note.clientHeight + 1) {
          note.value = lastValidNote;
          return;
        }
        lastValidNote = note.value;
        currentSession.sheet.note = note.value.slice(0, 120);
        scheduleSheetSave();
      });
      li.appendChild(note);
    } else if (sheet.note) {
      const note = document.createElement("div");
      note.className = "user-note user-note-readonly";
      note.textContent = sheet.note;
      li.appendChild(note);
    }

    usersListEl.appendChild(li);
  }
}

function appendNotice(text) {
  const shouldScroll = isNearBottom();
  lastGroup = null;
  const item = document.createElement("div");
  item.className = "msg-leave";
  item.textContent = text;
  messagesEl.appendChild(item);
  if (shouldScroll) scrollToBottom(true);
}

function appendLeaveNotice(name) {
  appendNotice(`${name} saiu da sala.`);
}

function renderTyping(typingData) {
  if (!typingData || !currentSession) {
    typingIndicatorEl.textContent = "";
    return;
  }
  const names = Object.entries(typingData)
    .filter(([id, val]) => id !== tabTypingId && val && val.name)
    .map(([, val]) => String(val.name));

  if (names.length === 0) {
    typingIndicatorEl.textContent = "";
  } else if (names.length === 1) {
    typingIndicatorEl.textContent = `${names[0]} está escrevendo...`;
  } else {
    typingIndicatorEl.textContent = `${names.join(", ")} estão escrevendo...`;
  }
}

function clearTypingStatus() {
  clearTimeout(typingStopTimer);
  isTypingSent = false;
  if (currentTypingRef) {
    remove(currentTypingRef).catch(() => {});
  }
}

function notifyTyping() {
  if (!currentTypingRef || !currentSession) return;
  if (!messageInput.value.trim()) {
    clearTypingStatus();
    return;
  }
  if (!isTypingSent) {
    isTypingSent = true;
    set(currentTypingRef, {
      name: currentSession.name,
      ts: serverTimestamp()
    }).catch((err) => {
      isTypingSent = false;
      console.warn("Erro ao enviar status de digitação:", err);
    });
  }
  clearTimeout(typingStopTimer);
  typingStopTimer = setTimeout(() => {
    clearTypingStatus();
  }, 3000);
}

function autoResizeMessageInput() {
  messageInput.style.height = "auto";
  messageInput.style.height = `${Math.min(messageInput.scrollHeight, 120)}px`;
}

function openHandoutView(item) {
  const safeUrl = normalizeImageUrl(item.imageUrl);
  if (!safeUrl) return;
  handoutViewTitle.textContent = item.title || "Pista";
  handoutViewImg.src = safeUrl;
  handoutViewImg.alt = item.title || "Pista";
  handoutViewImg.referrerPolicy = "no-referrer";
  const desc = String(item.description || "").trim();
  if (desc) {
    handoutViewDesc.textContent = desc;
    handoutViewDesc.hidden = false;
  } else {
    handoutViewDesc.textContent = "";
    handoutViewDesc.hidden = true;
  }
  handoutViewModal.hidden = false;
}

const DEFAULT_HANDOUT_FOLDERS = [
  { id: "geral", name: "Geral", parentId: "", builtin: true }
];

function getAllHandoutFolders() {
  const defaultIds = new Set(DEFAULT_HANDOUT_FOLDERS.map((f) => f.id));
  const extras = Object.entries(handoutFolders || {})
    .filter(([id, f]) => f && f.name && !defaultIds.has(id))
    .map(([id, f]) => ({
      id,
      name: String(f.name),
      parentId: f.parentId ? String(f.parentId) : "",
      hidden: Boolean(f.hidden),
      builtin: false
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  return [...DEFAULT_HANDOUT_FOLDERS.map((f) => ({ ...f, hidden: Boolean(handoutFolders[f.id]?.hidden) })), ...extras];
}

function getHandoutFolderPath(folder, byId) {
  const parts = [folder.name];
  let cur = folder.parentId ? byId.get(folder.parentId) : null;
  let guard = 0;
  while (cur && guard < 10) {
    parts.unshift(cur.name);
    cur = cur.parentId ? byId.get(cur.parentId) : null;
    guard++;
  }
  return parts.join(" / ");
}

function populateHandoutFolderSelect(selectedId = "geral") {
  handoutFolderInput.textContent = "";
  const all = getAllHandoutFolders();
  const byId = new Map(all.map((f) => [f.id, f]));
  for (const f of all) {
    const opt = document.createElement("option");
    opt.value = f.id;
    opt.textContent = getHandoutFolderPath(f, byId);
    handoutFolderInput.appendChild(opt);
  }
  handoutFolderInput.value = byId.has(selectedId) ? selectedId : "geral";
}

function promptCreateHandoutFolder(parentId = "") {
  const label = parentId ? "Nome da subpasta (máx. 24 caracteres):" : "Nome da nova pasta (máx. 24 caracteres):";
  const name = window.prompt(label, "");
  if (!name) return;
  const clean = name.trim().slice(0, 24);
  if (!clean) return;
  if (db && currentSession) {
    push(ref(db, `rooms/${currentSession.roomKey}/handoutFolders`), {
      name: clean,
      parentId
    }).catch(() => {});
  } else {
    const id = `hfld_${Date.now()}`;
    handoutFolders[id] = { name: clean, parentId };
    renderHandouts(roomHandouts);
  }
}

function countHandoutsRecursive(folderId, byFolder, childrenByParent) {
  let total = (byFolder.get(folderId) || []).length;
  for (const child of childrenByParent.get(folderId) || []) {
    total += countHandoutsRecursive(child.id, byFolder, childrenByParent);
  }
  return total;
}

function renderHandoutFolderNode(folder, byFolder, childrenByParent, isGm, parentHidden = false) {
  const effectiveHidden = parentHidden || folder.hidden;
  if (!isGm && effectiveHidden) return null;

  const wrap = document.createElement("div");
  wrap.className = "board-folder";

  const head = document.createElement("div");
  head.className = effectiveHidden && isGm ? "board-folder-head is-hidden-folder" : "board-folder-head";

  const isCollapsed = collapsedHandoutFolders.has(folder.id);
  const totalCount = countHandoutsRecursive(folder.id, byFolder, childrenByParent);

  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "board-folder-toggle";
  toggleBtn.setAttribute("aria-expanded", String(!isCollapsed));

  const labelSpan = document.createElement("span");
  labelSpan.className = "board-folder-label";
  labelSpan.textContent = `${isCollapsed ? "📁" : "📂"} ${folder.name}`;

  const countSpan = document.createElement("span");
  countSpan.className = "board-folder-count";
  countSpan.textContent = `(${totalCount})`;

  toggleBtn.append(labelSpan, countSpan);
  toggleBtn.addEventListener("click", () => {
    if (collapsedHandoutFolders.has(folder.id)) collapsedHandoutFolders.delete(folder.id);
    else collapsedHandoutFolders.add(folder.id);
    renderHandouts(roomHandouts);
  });
  head.appendChild(toggleBtn);

  if (isGm) {
    const visFolderBtn = document.createElement("button");
    visFolderBtn.type = "button";
    visFolderBtn.className = "board-folder-mini-btn";
    visFolderBtn.textContent = folder.hidden ? "🙈" : "👁";
    visFolderBtn.title = folder.hidden ? "Mostrar pasta para jogadores" : "Ocultar pasta dos jogadores";
    visFolderBtn.addEventListener("click", () => {
      const nextHidden = !folder.hidden;
      if (db && currentSession) {
        update(ref(db, `rooms/${currentSession.roomKey}/handoutFolders/${folder.id}`), {
          name: folder.name,
          parentId: folder.parentId || "",
          hidden: nextHidden
        }).catch(() => {});
      } else {
        handoutFolders[folder.id] = { ...(handoutFolders[folder.id] || { name: folder.name, parentId: "" }), hidden: nextHidden };
        renderHandouts(roomHandouts);
      }
    });
    head.appendChild(visFolderBtn);

    const addSubBtn = document.createElement("button");
    addSubBtn.type = "button";
    addSubBtn.className = "board-folder-mini-btn";
    addSubBtn.textContent = "+";
    addSubBtn.title = `Criar subpasta em "${folder.name}"`;
    addSubBtn.addEventListener("click", () => promptCreateHandoutFolder(folder.id));
    head.appendChild(addSubBtn);
  }

  if (isGm && !folder.builtin) {
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "board-folder-mini-btn board-folder-del-btn";
    delBtn.textContent = "×";
    delBtn.title = `Remover pasta "${folder.name}"`;
    delBtn.addEventListener("click", () => {
      if (db && currentSession) {
        remove(ref(db, `rooms/${currentSession.roomKey}/handoutFolders/${folder.id}`)).catch(() => {});
      } else {
        delete handoutFolders[folder.id];
        renderHandouts(roomHandouts);
      }
    });
    head.appendChild(delBtn);
  }

  const body = document.createElement("div");
  body.className = isCollapsed ? "board-folder-children is-collapsed" : "board-folder-children";

  const subFolders = childrenByParent.get(folder.id) || [];
  for (const sub of subFolders) {
    const subNode = renderHandoutFolderNode(sub, byFolder, childrenByParent, isGm, effectiveHidden);
    if (subNode) body.appendChild(subNode);
  }

  const items = (byFolder.get(folder.id) || []).filter((it) => isGm || (it.visible !== false && !effectiveHidden));
  if (items.length > 0) {
    const ul = document.createElement("ul");
    ul.className = "board-folder-list";
    for (const item of items) {
      const li = document.createElement("li");
      li.className = "board-tree-row";
      const isItemHidden = item.visible === false || effectiveHidden;

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = isItemHidden && isGm ? "board-tree-token is-hidden-item" : "board-tree-token";
      openBtn.textContent = item.title;
      openBtn.title = isItemHidden && isGm ? `${item.title} (oculta)` : item.title;
      openBtn.addEventListener("click", () => openHandoutView(item));
      li.appendChild(openBtn);

      if (isGm) {
        const visBtn = document.createElement("button");
        visBtn.type = "button";
        visBtn.className = "board-folder-mini-btn";
        visBtn.textContent = item.visible === false ? "🙈" : "👁";
        visBtn.title = item.visible === false ? "Mostrar pista para jogadores" : "Ocultar pista dos jogadores";
        visBtn.addEventListener("click", () => {
          const nextVis = item.visible === false;
          if (db) {
            update(ref(db, `rooms/${currentSession.roomKey}/handouts/${item.id}`), { visible: nextVis }).catch(() => {});
          } else {
            item.visible = nextVis;
            renderHandouts(roomHandouts);
          }
        });
        li.appendChild(visBtn);

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "board-folder-mini-btn board-folder-del-btn";
        delBtn.textContent = "×";
        delBtn.title = `Remover "${item.title}"`;
        delBtn.addEventListener("click", () => {
          if (db) {
            remove(ref(db, `rooms/${currentSession.roomKey}/handouts/${item.id}`)).catch(() => {});
          } else {
            localHandouts = localHandouts.filter((h) => h.id !== item.id);
            renderHandouts(localHandouts);
          }
        });
        li.appendChild(delBtn);
      }

      ul.appendChild(li);
    }
    body.appendChild(ul);
  } else if (subFolders.length === 0) {
    const empty = document.createElement("div");
    empty.className = "board-tree-empty";
    empty.textContent = "(vazia)";
    body.appendChild(empty);
  }

  wrap.append(head, body);
  return wrap;
}

function renderHandouts(items) {
  roomHandouts = Array.isArray(items) ? items : [];
  const isGm = Boolean(currentSession?.isGm);
  const visibleItems = roomHandouts.filter((it) => isGm || it.visible !== false);
  handoutsCountEl.textContent = String(visibleItems.length);
  handoutFolderAddBtn.hidden = !isGm;
  handoutsListEl.textContent = "";

  const folders = getAllHandoutFolders();
  const allIds = new Set(folders.map((f) => f.id));
  const childrenByParent = new Map();
  const rootFolders = [];

  for (const f of folders) {
    const pid = f.parentId && allIds.has(f.parentId) && f.parentId !== f.id ? f.parentId : "";
    if (!pid) {
      rootFolders.push(f);
    } else {
      if (!childrenByParent.has(pid)) childrenByParent.set(pid, []);
      childrenByParent.get(pid).push(f);
    }
  }

  const byFolder = new Map();
  for (const item of visibleItems) {
    const fid = item.folder && allIds.has(item.folder) ? item.folder : "geral";
    if (!byFolder.has(fid)) byFolder.set(fid, []);
    byFolder.get(fid).push(item);
  }

  for (const root of rootFolders) {
    const node = renderHandoutFolderNode(root, byFolder, childrenByParent, isGm);
    if (node) handoutsListEl.appendChild(node);
  }
}

function appendFormattedInline(parent, text) {
  const tokenRegex = /(\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match;
  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      appendTextWithLinks(parent, text.slice(lastIndex, match.index));
    }
    const token = match[0];
    let el;
    if (token.startsWith("**")) {
      el = document.createElement("strong");
      appendTextWithLinks(el, token.slice(2, -2));
    } else if (token.startsWith("__")) {
      el = document.createElement("u");
      appendTextWithLinks(el, token.slice(2, -2));
    } else if (token.startsWith("~~")) {
      el = document.createElement("s");
      appendTextWithLinks(el, token.slice(2, -2));
    } else {
      el = document.createElement("em");
      appendTextWithLinks(el, token.slice(1, -1));
    }
    parent.appendChild(el);
    lastIndex = match.index + token.length;
  }
  if (lastIndex < text.length) {
    appendTextWithLinks(parent, text.slice(lastIndex));
  }
}

function renderPinView() {
  const hasPin = Boolean(currentPin && (currentPin.title || currentPin.text));
  pinDot.hidden = !hasPin;
  pinDisplayText.textContent = "";

  if (!hasPin) {
    pinDisplayTitle.textContent = "";
    pinDisplayTitle.hidden = true;
    const empty = document.createElement("div");
    empty.className = "pin-empty";
    empty.textContent = currentSession?.isGm
      ? "Nenhuma mensagem fixada ainda. Clique em Editar para criar um anúncio."
      : "Nenhuma mensagem fixada pelo Mestre.";
    pinDisplayText.appendChild(empty);
    return;
  }

  if (currentPin.title) {
    pinDisplayTitle.textContent = currentPin.title;
    pinDisplayTitle.hidden = false;
  } else {
    pinDisplayTitle.textContent = "";
    pinDisplayTitle.hidden = true;
  }

  const lines = String(currentPin.text || "").split("\n");
  let activeList = null;

  for (const line of lines) {
    const bulletMatch = line.match(/^\s*[-*]\s+(.*)$/);
    if (bulletMatch) {
      if (!activeList) {
        activeList = document.createElement("ul");
        pinDisplayText.appendChild(activeList);
      }
      const li = document.createElement("li");
      appendFormattedInline(li, bulletMatch[1]);
      activeList.appendChild(li);
    } else {
      activeList = null;
      const p = document.createElement("p");
      if (line === "") {
        p.appendChild(document.createElement("br"));
      } else {
        appendFormattedInline(p, line);
      }
      pinDisplayText.appendChild(p);
    }
  }
}

function setPinEditMode(editing) {
  pinError.hidden = true;
  if (editing && currentSession?.isGm) {
    pinTitleInput.value = currentPin?.title || "";
    pinTextInput.value = currentPin?.text || "";
    pinViewBody.hidden = true;
    pinForm.hidden = false;
    pinEditToggleBtn.textContent = "Ver";
    pinTitleInput.focus();
  } else {
    pinViewBody.hidden = false;
    pinForm.hidden = true;
    pinEditToggleBtn.textContent = "Editar";
  }
}

function applyPinFormatting(kind) {
  const start = pinTextInput.selectionStart;
  const end = pinTextInput.selectionEnd;
  const value = pinTextInput.value;
  const selected = value.slice(start, end);

  let replacement = selected;
  if (kind === "bold") replacement = `**${selected || "texto"}**`;
  else if (kind === "italic") replacement = `*${selected || "texto"}*`;
  else if (kind === "underline") replacement = `__${selected || "texto"}__`;
  else if (kind === "strike") replacement = `~~${selected || "texto"}~~`;
  else if (kind === "list") {
    replacement = selected
      ? selected.split("\n").map((l) => (l.startsWith("- ") ? l : `- ${l}`)).join("\n")
      : "- item";
  }

  pinTextInput.value = value.slice(0, start) + replacement + value.slice(end);
  pinTextInput.focus();
  pinTextInput.selectionStart = start;
  pinTextInput.selectionEnd = start + replacement.length;
}


function applyChatLockUI() {
  const isGm = Boolean(currentSession?.isGm);
  chatLockBtn.hidden = !isGm;
  chatLockBtn.textContent = isChatLocked ? "🔒 Travado" : "🔓 Chat";
  chatLockBtn.classList.toggle("is-locked", isChatLocked);

  const blocked = isChatLocked && !isGm;
  messageInput.disabled = blocked;
  messageSendBtn.disabled = blocked;
  messageInput.placeholder = blocked
    ? "Chat bloqueado pelo Mestre..."
    : DEFAULT_INPUT_PLACEHOLDER;

  document.querySelectorAll(".chip[data-dice]").forEach((btn) => {
    btn.disabled = blocked;
  });
}

function applyEditedMessage(msgId, msg) {
  const el = messageElements.get(msgId);
  if (!el || !msg) return;
  el.textContent = "";
  if (msg.type === "me") {
    appendTextWithLinks(el, `${msg.author} ${msg.text}`);
  } else {
    appendTextWithLinks(el, String(msg.text || ""));
  }
  if (lastOwnMessage && lastOwnMessage.id === msgId) {
    lastOwnMessage.text = String(msg.text || "");
  }
}

function exitEditMessageMode() {
  editingMsgId = null;
  editingMsgType = "chat";
  typingIndicatorEl.classList.remove("is-editing");
  typingIndicatorEl.textContent = "";
  messageInput.value = "";
  autoResizeMessageInput();
}

function appendWhisperEcho(label, content) {
  const shouldScroll = isNearBottom();
  lastGroup = null;
  const item = document.createElement("div");
  item.className = "msg-whisper";
  item.textContent = `${label} ${content}`;
  messagesEl.appendChild(item);
  if (shouldScroll) scrollToBottom(true);
}

const SLASH_COMMANDS = [
  { insert: "/r ", label: "/r 2d10+3 — rolar dados" },
  { insert: "/gm ", label: "/gm 1d20+2 — rolagem secreta" },
  { insert: "/d ", label: "/d texto — diálogo com travessão" },
  { insert: "/me ", label: "/me ação — narração indireta" },
  { insert: "/w ", label: "/w Nome mensagem — sussurro" },
  { insert: "/nick ", label: "/nick NovoNome — mudar nome" },
  { insert: "/help", label: "/help — listar comandos" }
];

function hideAutocomplete() {
  acItems = [];
  acSelectedIndex = 0;
  cmdAutocompleteEl.hidden = true;
  cmdAutocompleteEl.textContent = "";
}

function applyAutocomplete(item) {
  messageInput.value = item.insert;
  hideAutocomplete();
  autoResizeMessageInput();
  messageInput.focus();
}

function updateAutocomplete() {
  const val = messageInput.value;
  if (!val.startsWith("/") || editingMsgId) {
    hideAutocomplete();
    return;
  }

  const whisperPrefix = val.match(/^\/w\s+([^\n]*)$/i);
  if (whisperPrefix) {
    const queryStr = whisperPrefix[1].toLowerCase();
    const candidates = (roomUsersList || [])
      .filter((u) => u && u.id !== currentSession?.authorId && u.name)
      .filter((u) => String(u.name).toLowerCase().startsWith(queryStr));
    acItems = candidates.map((u) => ({
      insert: `/w ${u.name} `,
      label: `/w ${u.name}`
    }));
  } else if (!val.includes(" ")) {
    const lower = val.toLowerCase();
    acItems = SLASH_COMMANDS.filter((c) => c.insert.toLowerCase().startsWith(lower));
  } else {
    acItems = [];
  }

  if (acItems.length === 0) {
    hideAutocomplete();
    return;
  }

  acSelectedIndex = Math.min(acSelectedIndex, acItems.length - 1);
  cmdAutocompleteEl.textContent = "";
  acItems.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = idx === acSelectedIndex ? "cmd-ac-item is-active" : "cmd-ac-item";
    btn.setAttribute("role", "option");
    btn.textContent = item.label;
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      applyAutocomplete(item);
    });
    cmdAutocompleteEl.appendChild(btn);
  });
  cmdAutocompleteEl.hidden = false;
}

function pushCommandHistory(rawText) {
  const clean = String(rawText || "").trim();
  if (!clean) return;
  if (commandHistory[commandHistory.length - 1] !== clean) {
    commandHistory.push(clean);
    if (commandHistory.length > 40) commandHistory.shift();
  }
  historyIndex = -1;
  draftBeforeHistory = "";
}

function disconnectRoom() {
  clearTimeout(typingStopTimer);
  clearUnreadState(0);
  editingMsgId = null;
  lastOwnMessage = null;
  messageElements.clear();
  isTypingSent = false;
  knownUsers = null;
  typingIndicatorEl.classList.remove("is-editing");
  typingIndicatorEl.textContent = "";

  if (typeof unsubscribeMessages === "function") {
    unsubscribeMessages();
    unsubscribeMessages = null;
  }
  if (typeof unsubscribeMessagesChanged === "function") {
    unsubscribeMessagesChanged();
    unsubscribeMessagesChanged = null;
  }
  if (typeof unsubscribeMessagesCleared === "function") {
    unsubscribeMessagesCleared();
    unsubscribeMessagesCleared = null;
  }
  if (typeof unsubscribeUsers === "function") {
    unsubscribeUsers();
    unsubscribeUsers = null;
  }
  if (typeof unsubscribeTyping === "function") {
    unsubscribeTyping();
    unsubscribeTyping = null;
  }
  if (typeof unsubscribeHandouts === "function") {
    unsubscribeHandouts();
    unsubscribeHandouts = null;
  }
  if (typeof unsubscribeHandoutFolders === "function") {
    unsubscribeHandoutFolders();
    unsubscribeHandoutFolders = null;
  }
  handoutFolders = {};
  roomHandouts = [];
  if (typeof unsubscribePin === "function") {
    unsubscribePin();
    unsubscribePin = null;
  }
  if (typeof unsubscribeChatLock === "function") {
    unsubscribeChatLock();
    unsubscribeChatLock = null;
  }
  logsController.disconnect();
  whispersController.disconnect();
  isChatLocked = false;
  chatLockInitialized = false;
  currentPin = null;
  roomUsersList = [];
  pinDot.hidden = true;
  gmSpeakerSelect.hidden = true;
  chatLockBtn.hidden = true;
  boardController.disconnect();
  sheetsController.disconnect();
  gameTabUnreadCount = 0;
  updateGameUnreadBadge();
  if (currentTypingRef) {
    remove(currentTypingRef).catch(() => {});
    currentTypingRef = null;
  }
  if (currentUserRef) {
    remove(currentUserRef).catch(() => {});
    currentUserRef = null;
  }
}

function ensureDatabase() {
  if (db) return db;
  if (!isFirebaseConfigured()) {
    configBanner.hidden = false;
    return null;
  }
  configBanner.hidden = true;
  const app = initializeApp(firebaseConfig);
  db = getDatabase(app);
  return db;
}

const roomOnlineCounts = new Map();
const roomCountUnsubs = new Map();

function formatShortDate(ts) {
  const n = Number(ts);
  if (!Number.isFinite(n) || n <= 0) return "";
  try {
    return new Date(n).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
  } catch {
    return "";
  }
}

function syncRoomPresenceListeners(rooms) {
  const database = ensureDatabase();
  if (!database) return;
  const activeSlugs = new Set(rooms.map((r) => r.slug));

  for (const [slug, unsub] of roomCountUnsubs.entries()) {
    if (!activeSlugs.has(slug)) {
      unsub();
      roomCountUnsubs.delete(slug);
      roomOnlineCounts.delete(slug);
    }
  }

  for (const room of rooms) {
    if (roomCountUnsubs.has(room.slug)) continue;
    const usersRef = ref(database, `rooms/${room.slug}/users`);
    const unsub = onValue(
      usersRef,
      (snap) => {
        const val = snap.val();
        const count = val && typeof val === "object" ? Object.keys(val).length : 0;
        roomOnlineCounts.set(room.slug, count);
        if (!setupView.hidden) renderRoomsList(knownRooms);
      },
      () => {}
    );
    roomCountUnsubs.set(room.slug, unsub);
  }
}

function renderRoomsList(rooms) {
  knownRooms = rooms;
  roomsSlotsEl.textContent = `${rooms.length}/${MAX_ROOMS}`;
  roomsListEl.textContent = "";

  const currentSlug = slugifyRoom(roomInput.value);

  for (const room of rooms) {
    const row = document.createElement("div");
    row.className = "room-option-row";
    if (room.slug === currentSlug) row.classList.add("is-selected");

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "room-option";
    if (room.slug === currentSlug) btn.classList.add("is-selected");
    btn.setAttribute("role", "option");
    btn.setAttribute("aria-selected", String(room.slug === currentSlug));

    const nameSpan = document.createElement("span");
    nameSpan.className = "room-option-name";
    nameSpan.textContent = room.name || room.slug;

    const metaSpan = document.createElement("span");
    metaSpan.className = "room-option-meta";
    const online = roomOnlineCounts.get(room.slug) || 0;
    const dateStr = formatShortDate(room.lastActiveAt || room.createdAt);
    const parts = [];
    if (online > 0) parts.push(`${online} online`);
    if (dateStr) parts.push(dateStr);
    metaSpan.textContent = parts.join(" · ");

    btn.append(nameSpan, metaSpan);
    btn.addEventListener("click", () => {
      roomInput.value = room.slug;
      setupError.hidden = true;
      renderRoomsList(knownRooms);
    });

    const renameBtn = document.createElement("button");
    renameBtn.type = "button";
    renameBtn.className = "room-action-btn";
    renameBtn.textContent = "✎";
    renameBtn.title = `Renomear "${room.name || room.slug}"`;
    renameBtn.addEventListener("click", async (ev) => {
      ev.stopPropagation();
      const next = window.prompt("Novo nome da sala (máx. 40 caracteres):", room.name || room.slug);
      if (!next) return;
      const clean = next.trim().slice(0, 40);
      if (!clean) return;
      const database = ensureDatabase();
      if (!database) return;
      try {
        await update(ref(database, `roomsMeta/${room.slug}`), { name: clean });
        showToast("Sala renomeada");
      } catch {
        setupError.textContent = "Não foi possível renomear. Verifique as regras do Firebase.";
        setupError.hidden = false;
      }
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "room-action-btn room-action-del";
    delBtn.textContent = "×";
    delBtn.title = `Excluir "${room.name || room.slug}"`;
    delBtn.addEventListener("click", async (ev) => {
      ev.stopPropagation();
      const label = room.name || room.slug;
      if (!window.confirm(`Excluir a sala "${label}" e todo o histórico dela (chat, logs, pistas, mapas)?`)) return;
      const database = ensureDatabase();
      if (!database) return;
      try {
        await remove(ref(database, `rooms/${room.slug}`));
        await remove(ref(database, `roomsMeta/${room.slug}`));
        if (slugifyRoom(roomInput.value) === room.slug) {
          roomInput.value = "";
        }
        showToast("Sala excluída");
      } catch {
        setupError.textContent = "Não foi possível excluir. Verifique as regras do Firebase.";
        setupError.hidden = false;
      }
    });

    row.append(btn, renameBtn, delBtn);
    roomsListEl.appendChild(row);
  }

  const emptyCount = Math.max(0, MAX_ROOMS - rooms.length);
  for (let i = 0; i < emptyCount; i++) {
    const slotBtn = document.createElement("button");
    slotBtn.type = "button";
    slotBtn.className = "room-option room-slot-empty";
    slotBtn.textContent = `+ Slot vazio (${rooms.length + i + 1}/${MAX_ROOMS})`;
    slotBtn.title = "Clique para criar uma nova sala neste slot";
    slotBtn.addEventListener("click", async () => {
      const next = window.prompt("Nome da nova sala (máx. 40 caracteres):", "");
      if (!next) return;
      const cleanName = next.trim().slice(0, 40);
      const slug = slugifyRoom(cleanName);
      if (!cleanName || !slug) {
        setupError.textContent = "Informe um nome de sala válido (letras ou números).";
        setupError.hidden = false;
        return;
      }
      if (rooms.some((r) => r.slug === slug)) {
        roomInput.value = slug;
        setupError.hidden = true;
        renderRoomsList(knownRooms);
        return;
      }
      const database = ensureDatabase();
      if (!database) return;
      try {
        await set(ref(database, `roomsMeta/${slug}`), {
          name: cleanName,
          createdAt: serverTimestamp(),
          lastActiveAt: serverTimestamp()
        });
        roomInput.value = slug;
        setupError.hidden = true;
        showToast("Sala criada");
      } catch {
        setupError.textContent = "Não foi possível criar a sala. Verifique as regras do Firebase.";
        setupError.hidden = false;
      }
    });
    roomsListEl.appendChild(slotBtn);
  }
}

function subscribeRoomsMeta() {
  if (typeof unsubscribeRoomsMeta === "function") return;
  const database = ensureDatabase();
  if (!database) {
    renderRoomsList([]);
    return;
  }
  const metaRef = ref(database, "roomsMeta");
  unsubscribeRoomsMeta = onValue(
    metaRef,
    (snapshot) => {
      const data = snapshot.val() || {};
      const list = Object.entries(data)
        .map(([slug, val]) => ({
          slug,
          name: typeof val?.name === "string" && val.name.trim() ? val.name.trim() : slug,
          createdAt: val?.createdAt || 0,
          lastActiveAt: val?.lastActiveAt || 0
        }))
        .sort((a, b) => (b.lastActiveAt || b.createdAt) - (a.lastActiveAt || a.createdAt));
      syncRoomPresenceListeners(list);
      renderRoomsList(list);
    },
    () => {
      renderRoomsList([]);
    }
  );
}

function refreshGmSpeakers() {
  if (!currentSession?.isGm) {
    gmSpeakerSelect.hidden = true;
    return;
  }
  gmSpeakerSelect.hidden = false;
  const currentVal = gmSpeakerSelect.value || "self";
  const npcs = boardController.getNpcSpeakers();

  gmSpeakerSelect.textContent = "";
  const selfOpt = document.createElement("option");
  selfOpt.value = "self";
  selfOpt.textContent = `Eu (${currentSession.name})`;
  gmSpeakerSelect.appendChild(selfOpt);

  const narratorOpt = document.createElement("option");
  narratorOpt.value = "narrator";
  narratorOpt.textContent = "Narrador";
  gmSpeakerSelect.appendChild(narratorOpt);

  for (const npc of npcs) {
    const opt = document.createElement("option");
    opt.value = `npc:${npc.id}`;
    opt.textContent = npc.name;
    opt.dataset.name = npc.name;
    opt.dataset.color = npc.color;
    gmSpeakerSelect.appendChild(opt);
  }

  const stillExists = Array.from(gmSpeakerSelect.options).some((o) => o.value === currentVal);
  gmSpeakerSelect.value = stillExists ? currentVal : "self";
}

function getActiveSpeaker() {
  if (currentSession.isGm) {
    const val = gmSpeakerSelect.value;
    if (val === "narrator") {
      return {
        author: "Narrador",
        color: "#e0b088",
        isGm: true
      };
    }
    if (val && val.startsWith("npc:")) {
      const opt = gmSpeakerSelect.selectedOptions[0];
      if (opt && opt.dataset.name) {
        return {
          author: opt.dataset.name,
          color: opt.dataset.color || currentSession.color,
          isGm: false
        };
      }
    }
  }
  return {
    author: currentSession.name,
    color: currentSession.color,
    isGm: currentSession.isGm
  };
}

async function enterRoom({ roomSlug, name, color, textColor, isGm, authorId, avatarUrl, sheet }) {
  disconnectRoom();
  messagesEl.textContent = "";
  lastGroup = null;
  roomEnteredAt = Date.now();

  const safeAvatar = normalizeImageUrl(avatarUrl) || "";
  const safeTextColor = sanitizeTextColor(textColor);
  const safeSheet = normalizeSheet(sheet);
  const roomKey = roomSlug;

  const database = ensureDatabase();
  if (database) {
    try {
      const metaSnap = await get(ref(database, "roomsMeta"));
      const metaData = metaSnap.val() || {};
      const exists = Object.prototype.hasOwnProperty.call(metaData, roomSlug);
      if (!exists && Object.keys(metaData).length >= MAX_ROOMS) {
        setupError.textContent = `Limite de ${MAX_ROOMS} salas atingido. Selecione uma sala existente.`;
        setupError.hidden = false;
        return;
      }
      if (!exists) {
        await set(ref(database, `roomsMeta/${roomSlug}`), {
          name: roomSlug,
          createdAt: serverTimestamp(),
          lastActiveAt: serverTimestamp()
        });
      } else {
        update(ref(database, `roomsMeta/${roomSlug}`), {
          lastActiveAt: serverTimestamp()
        }).catch(() => {});
      }
    } catch {}
  }

  if (database) {
    try {
      const snapshot = await get(ref(database, `rooms/${roomKey}/users`));
      const existing = snapshot.val() || {};
      const normName = name.trim().toLowerCase();
      const dupName = Object.entries(existing).find(
        ([id, user]) => id !== authorId && user && String(user.name || "").trim().toLowerCase() === normName
      );
      if (dupName) {
        setupError.textContent = `Já existe alguém nesta sala com o nome "${dupName[1].name || name}". Escolha outro nome.`;
        setupError.hidden = false;
        return;
      }
      if (isGm) {
        const otherGm = Object.entries(existing).find(
          ([id, user]) => id !== authorId && user && user.isGm === true
        );
        if (otherGm) {
          setupError.textContent = `Já existe um Mestre (GM) nesta sala (${otherGm[1].name || "outro jogador"}).`;
          setupError.hidden = false;
          return;
        }
      }
    } catch {}
  }

  currentSession = { roomSlug, roomKey, name, color, textColor: safeTextColor, isGm, authorId, avatarUrl: safeAvatar, sheet: safeSheet };

  saveProfile({
    authorId,
    name,
    color,
    textColor: safeTextColor,
    isGm,
    avatarUrl: safeAvatar,
    sheet: safeSheet,
    lastRoom: roomSlug
  });
  updateUrlRoom(roomSlug);

  roomTitle.textContent = roomSlug;
  profileBadge.textContent = isGm ? `${name} [GM]` : name;
  handoutAddOpenBtn.hidden = !isGm;
  handoutFolderAddBtn.hidden = !isGm;
  pinEditToggleBtn.hidden = !isGm;
  refreshGmSpeakers();
  applyChatLockUI();
  renderPinView();
  setupView.hidden = true;
  chatView.hidden = false;

  if (!database) {
    roomUsersList = [{ id: authorId, name, color, isGm, avatarUrl: safeAvatar, sheet: safeSheet }];
    renderUsers(roomUsersList);
    renderHandouts(localHandouts);
    logsController.connect();
    boardController.connect();
  sheetsController.connect();
    appendSystemMessage("Modo de demonstração local", [
      "Preencha o arquivo config.js com as credenciais do Firebase para sincronizar em tempo real.",
      "Você ainda pode testar /help, /r 2d10+3 e os botões rápidos abaixo."
    ]);
    return;
  }

  const userRef = ref(database, `rooms/${roomKey}/users/${authorId}`);
  currentUserRef = userRef;
  set(userRef, {
    name,
    color,
    isGm,
    avatarUrl: safeAvatar,
    sheet: safeSheet,
    joinedAt: serverTimestamp()
  }).catch(() => {});
  onDisconnect(userRef).remove().catch(() => {});

  const typingRef = ref(database, `rooms/${roomKey}/typing/${tabTypingId}`);
  currentTypingRef = typingRef;
  onDisconnect(typingRef).remove().catch(() => {});

  const typingListRef = ref(database, `rooms/${roomKey}/typing`);
  unsubscribeTyping = onValue(
    typingListRef,
    (snapshot) => {
      renderTyping(snapshot.val());
    },
    (err) => {
      console.warn("Erro ao ler status de digitação:", err);
    }
  );

  const usersRef = ref(database, `rooms/${roomKey}/users`);
  unsubscribeUsers = onValue(usersRef, (snapshot) => {
    const data = snapshot.val() || {};
    const nextMap = new Map();
    for (const [id, value] of Object.entries(data)) {
      if (value && value.name) nextMap.set(id, String(value.name));
    }

    if (knownUsers !== null) {
      for (const [prevId, prevName] of knownUsers.entries()) {
        if (!nextMap.has(prevId) && prevId !== authorId) {
          appendLeaveNotice(prevName);
        }
      }
    }
    knownUsers = nextMap;

    const list = Object.entries(data).map(([id, value]) => ({ id, ...value }));
    roomUsersList = list;
    renderUsers(list);
    boardController.refreshUsers();
    sheetsController.refresh();
  });

  boardController.connect();
  sheetsController.connect();

  const pinRef = ref(database, `rooms/${roomKey}/pin`);
  unsubscribePin = onValue(pinRef, (snapshot) => {
    currentPin = snapshot.val() || null;
    renderPinView();
  });

  const handoutFoldersRef = ref(database, `rooms/${roomKey}/handoutFolders`);
  unsubscribeHandoutFolders = onValue(handoutFoldersRef, (snapshot) => {
    handoutFolders = snapshot.val() || {};
    renderHandouts(roomHandouts);
  });

  const handoutsRef = ref(database, `rooms/${roomKey}/handouts`);
  unsubscribeHandouts = onValue(handoutsRef, (snapshot) => {
    const data = snapshot.val() || {};
    const list = Object.entries(data)
      .map(([id, value]) => ({ id, ...value }))
      .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    renderHandouts(list);
  });

  logsController.connect();
  whispersController.connect();

  const lockRef = ref(database, `rooms/${roomKey}/chatLocked`);
  unsubscribeChatLock = onValue(lockRef, (snapshot) => {
    const nextLocked = Boolean(snapshot.val());
    if (chatLockInitialized && nextLocked !== isChatLocked) {
      appendNotice(
        nextLocked ? "O Mestre bloqueou o chat." : "O Mestre liberou o chat."
      );
    }
    isChatLocked = nextLocked;
    chatLockInitialized = true;
    applyChatLockUI();
  });

  const messagesRef = ref(database, `rooms/${roomKey}/messages`);
  const recentQuery = query(messagesRef, limitToLast(MESSAGE_LIMIT));

  unsubscribeMessages = onChildAdded(
    recentQuery,
    (snapshot) => {
      const value = snapshot.val();
      if (value) appendMessage(value, snapshot.key);
    },
    () => {
      appendSystemMessage("Erro ao carregar mensagens", [
        "Verifique as credenciais em config.js e as regras em database.rules.json."
      ]);
    }
  );

  unsubscribeMessagesChanged = onChildChanged(recentQuery, (snapshot) => {
    const value = snapshot.val();
    if (value && (value.type === "chat" || value.type === "me")) {
      applyEditedMessage(snapshot.key, value);
    }
  });

  unsubscribeMessagesCleared = onValue(recentQuery, (snapshot) => {
    if (!snapshot.exists() && messageElements.size > 0) {
      localMessages = [];
      messageElements.clear();
      messagesEl.textContent = "";
      lastGroup = null;
      lastOwnMessage = null;
      gameTabUnreadCount = 0;
      updateGameUnreadBadge();
      appendNotice("Chat limpo pelo Mestre.");
    }
  });

  messageInput.focus();
}

async function sendPayload(payload) {
  const speaker = getActiveSpeaker();
  const base = {
    author: speaker.author,
    authorId: currentSession.authorId,
    color: speaker.color,
    textColor: sanitizeTextColor(currentSession.textColor),
    isGm: speaker.isGm,
    timestamp: serverTimestamp()
  };

  if (!db) {
    const id = `local_${Date.now()}`;
    const localMsg = { ...base, ...payload, timestamp: Date.now() };
    localMessages.push({ id, ...localMsg });
    appendMessage(localMsg, id);
    return;
  }

  try {
    const messagesRef = ref(db, `rooms/${currentSession.roomKey}/messages`);
    await push(messagesRef, { ...base, ...payload });
  } catch {
    appendSystemMessage("Falha ao enviar", [
      "Não foi possível gravar no Firebase. Verifique sua conexão ou as regras de segurança."
    ]);
  }
}

async function handleCommandOrMessage(rawText) {
  const text = rawText.trim();
  if (!text) return;

  if (/^\/help\b/i.test(text)) {
    showHelp();
    return;
  }

  if (isChatLocked && !currentSession?.isGm) {
    showToast("Chat bloqueado pelo Mestre");
    return;
  }

  const nickMatch = text.match(/^\/nick\s+([\s\S]+)$/i);
  if (nickMatch) {
    const newName = nickMatch[1].trim().slice(0, 32);
    if (!newName) return;
    currentSession.name = newName;
    profileBadge.textContent = currentSession.isGm ? `${newName} [GM]` : newName;
    const saved = loadProfile() || {};
    saveProfile({ ...saved, name: newName });
    if (currentUserRef) {
      update(currentUserRef, { name: newName }).catch(() => {});
    } else {
      roomUsersList = roomUsersList.map((u) =>
        u.id === currentSession.authorId ? { ...u, name: newName } : u
      );
      renderUsers(roomUsersList);
    }
    refreshGmSpeakers();
    appendSystemMessage("Nome alterado", [`Seu nome agora é ${newName}.`]);
    return;
  }

  const whisperMatch = text.match(/^\/w\s+([\s\S]+)$/i);
  if (whisperMatch) {
    const found = whispersController.findTarget(whisperMatch[1].trim());
    if (!found || !found.message) {
      appendSystemMessage("Uso do /w", [
        "Use /w Nome mensagem (ex.: /w Alex Encontrei uma chave)."
      ]);
      return;
    }
    const thread = whispersController.getOrCreateThread(found.user.id, found.user.name, found.user.color);
    const sent = await whispersController.sendPayload(thread, found.message);
    if (sent) {
      const summary = sent.type === "roll" ? `${sent.formula} = ${sent.total}` : sent.text;
      appendWhisperEcho(`[Sussurro → ${found.user.name}]`, summary);
      whispersController.renderTabs();
    }
    return;
  }

  const dialogueMatch = text.match(/^\/d\s+([\s\S]+)$/i);
  if (dialogueMatch) {
    const content = dialogueMatch[1].trimStart();
    const formatted = content.startsWith("—") ? content : `— ${content}`;
    await sendPayload({
      type: "chat",
      text: formatted.slice(0, 500)
    });
    return;
  }

  const meMatch = text.match(/^\/me\s+([\s\S]+)$/i);
  if (meMatch) {
    await sendPayload({
      type: "me",
      text: meMatch[1].trim().slice(0, 500)
    });
    return;
  }

  if (/^\/cls$/i.test(text)) {
    if (!currentSession?.isGm) {
      appendSystemMessage("Acesso negado", ["Apenas o Mestre pode usar /cls."]);
      return;
    }
    if (db) {
      try {
        await remove(ref(db, `rooms/${currentSession.roomKey}/messages`));
      } catch {
        appendSystemMessage("Erro", ["Não foi possível limpar o chat. Verifique as regras do Firebase."]);
        return;
      }
    }
    localMessages = [];
    messageElements.clear();
    messagesEl.textContent = "";
    lastGroup = null;
    lastOwnMessage = null;
    appendNotice("Chat limpo pelo Mestre.");
    return;
  }

  const gmRollMatch = text.match(/^\/(?:gm|gmroll)\s+([\s\S]+)$/i);
  if (gmRollMatch) {
    const parsed = parseRollWithDt(gmRollMatch[1]);
    const result = rollExpression(parsed.expr);
    if (result.error) {
      appendSystemMessage("Rolagem inválida", [result.error]);
      return;
    }
    const payload = {
      type: "gmroll",
      formula: result.formula,
      reason: result.reason,
      rolls: result.rolls,
      total: result.total
    };
    if (parsed.dt !== null) payload.dt = parsed.dt;
    await sendPayload(payload);
    return;
  }

  const rollMatch = text.match(/^\/(?:r|roll)\s+([\s\S]+)$/i);
  if (rollMatch) {
    const parsed = parseRollWithDt(rollMatch[1]);
    const result = rollExpression(parsed.expr);
    if (result.error) {
      appendSystemMessage("Rolagem inválida", [result.error]);
      return;
    }
    const payload = {
      type: "roll",
      formula: result.formula,
      reason: result.reason,
      rolls: result.rolls,
      total: result.total
    };
    if (parsed.dt !== null) payload.dt = parsed.dt;
    await sendPayload(payload);
    return;
  }

  if (text.startsWith("/")) {
    appendSystemMessage("Comando desconhecido", [
      "Use /help para ver os comandos disponíveis."
    ]);
    return;
  }

  await sendPayload({
    type: "chat",
    text: text.slice(0, 500)
  });
}

function clampMod(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(-5, Math.min(10, Math.round(n)));
}

setupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setupError.hidden = true;

  const roomSlug = slugifyRoom(roomInput.value);
  const name = nameInput.value.trim().slice(0, 32);

  if (!roomSlug) {
    setupError.textContent = "Informe um nome de sala válido (letras, números, - ou _).";
    setupError.hidden = false;
    return;
  }
  if (!name) {
    setupError.textContent = "Informe seu nome.";
    setupError.hidden = false;
    return;
  }

  const saved = loadProfile();
  await enterRoom({
    roomSlug,
    name,
    color: selectedColor,
    textColor: selectedTextColor,
    isGm: gmInput.checked,
    authorId: ensureAuthorId(saved),
    avatarUrl: saved?.avatarUrl || "",
    sheet: saved?.sheet
  });
});

messageForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = messageInput.value;

  if (editingMsgId) {
    const trimmed = text.trim().slice(0, 500);
    const targetId = editingMsgId;
    const targetType = editingMsgType;
    exitEditMessageMode();
    if (!trimmed) return;
    if (db) {
      update(ref(db, `rooms/${currentSession.roomKey}/messages/${targetId}`), {
        text: trimmed,
        edited: true
      }).catch(() => {
        showToast("Não foi possível editar. Verifique as regras do Firebase.");
      });
    } else {
      const localItem = localMessages.find((m) => m.id === targetId);
      if (localItem) {
        localItem.text = trimmed;
        localItem.edited = true;
        applyEditedMessage(targetId, { ...localItem, type: targetType });
      }
    }
    return;
  }

  pushCommandHistory(text);
  hideAutocomplete();
  messageInput.value = "";
  autoResizeMessageInput();
  clearTypingStatus();
  await handleCommandOrMessage(text);
  scrollToBottom(true);
});

messageInput.addEventListener("input", () => {
  autoResizeMessageInput();
  updateAutocomplete();
  if (!editingMsgId) notifyTyping();
});

messageInput.addEventListener("keydown", (event) => {
  if (!cmdAutocompleteEl.hidden && acItems.length > 0) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      acSelectedIndex = (acSelectedIndex + 1) % acItems.length;
      updateAutocomplete();
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      acSelectedIndex = (acSelectedIndex - 1 + acItems.length) % acItems.length;
      updateAutocomplete();
      return;
    }
    if (event.key === "Tab" || (event.key === "Enter" && !event.shiftKey)) {
      event.preventDefault();
      applyAutocomplete(acItems[acSelectedIndex]);
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      hideAutocomplete();
      return;
    }
  }

  if (event.key === "ArrowUp" && !editingMsgId) {
    if (event.ctrlKey || event.metaKey) {
      if (commandHistory.length > 0) {
        event.preventDefault();
        if (historyIndex === -1) {
          draftBeforeHistory = messageInput.value;
          historyIndex = commandHistory.length - 1;
        } else if (historyIndex > 0) {
          historyIndex -= 1;
        }
        messageInput.value = commandHistory[historyIndex];
        autoResizeMessageInput();
      }
      return;
    }
    if (!messageInput.value && lastOwnMessage) {
      event.preventDefault();
      editingMsgId = lastOwnMessage.id;
      editingMsgType = lastOwnMessage.type;
      messageInput.value = lastOwnMessage.text;
      autoResizeMessageInput();
      typingIndicatorEl.textContent = "Editando última mensagem · Enter para salvar · Esc para cancelar";
      typingIndicatorEl.classList.add("is-editing");
      return;
    }
  }
  if (event.key === "ArrowDown" && !editingMsgId) {
    if (historyIndex === -1 && !messageInput.value && commandHistory.length > 0) {
      event.preventDefault();
      draftBeforeHistory = "";
      historyIndex = commandHistory.length - 1;
      messageInput.value = commandHistory[historyIndex];
      autoResizeMessageInput();
      messageInput.setSelectionRange(messageInput.value.length, messageInput.value.length);
      return;
    }
    if (historyIndex !== -1) {
      event.preventDefault();
      if (historyIndex < commandHistory.length - 1) {
        historyIndex += 1;
        messageInput.value = commandHistory[historyIndex];
      } else {
        historyIndex = -1;
        messageInput.value = draftBeforeHistory;
      }
      autoResizeMessageInput();
      return;
    }
  }
  if (event.key === "Escape" && editingMsgId) {
    event.preventDefault();
    exitEditMessageMode();
    return;
  }
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    messageForm.requestSubmit();
  }
});

copyLinkBtn.addEventListener("click", async () => {
  if (!currentSession) return;
  const url = new URL(window.location.href);
  url.searchParams.set("sala", currentSession.roomSlug);
  try {
    await navigator.clipboard.writeText(url.toString());
    showToast("Link da sala copiado");
  } catch {
    showToast("Não foi possível copiar o link");
  }
});

roomInput.addEventListener("input", () => {
  renderRoomsList(knownRooms);
});

switchBtn.addEventListener("click", () => {
  disconnectRoom();
  usersPanel.classList.remove("is-open");
  usersToggleBtn.setAttribute("aria-expanded", "false");
  chatView.hidden = true;
  setupView.hidden = false;
  roomInput.value = currentSession?.roomSlug || roomInput.value;
  subscribeRoomsMeta();
});

usersToggleBtn.addEventListener("click", () => {
  const isOpen = usersPanel.classList.toggle("is-open");
  usersToggleBtn.setAttribute("aria-expanded", String(isOpen));
});

modDecBtn.addEventListener("click", () => {
  modInput.value = String(clampMod(Number(modInput.value) - 1));
});

modIncBtn.addEventListener("click", () => {
  modInput.value = String(clampMod(Number(modInput.value) + 1));
});

modInput.addEventListener("change", () => {
  modInput.value = String(clampMod(modInput.value));
});

gmSpeakerSelect.addEventListener("focus", refreshGmSpeakers);
gmSpeakerSelect.addEventListener("mousedown", refreshGmSpeakers);

chatLockBtn.addEventListener("click", async () => {
  if (!currentSession?.isGm) return;
  const nextLocked = !isChatLocked;
  if (db) {
    try {
      await set(ref(db, `rooms/${currentSession.roomKey}/chatLocked`), nextLocked);
    } catch {
      showToast("Erro ao alterar bloqueio do chat");
    }
  } else {
    isChatLocked = nextLocked;
    applyChatLockUI();
    appendNotice(
      nextLocked ? "O Mestre bloqueou o chat." : "O Mestre liberou o chat."
    );
  }
});

document.querySelectorAll(".chip[data-dice]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const dice = btn.dataset.dice;
    const mod = clampMod(modInput.value);
    const expr = mod > 0 ? `${dice}+${mod}` : mod < 0 ? `${dice}${mod}` : dice;
    await handleCommandOrMessage(`/r ${expr}`);
    scrollToBottom(true);
  });
});

async function saveAvatarUrl(url) {
  if (!currentSession) return;
  currentSession.avatarUrl = url;
  const saved = loadProfile() || {};
  saveProfile({ ...saved, avatarUrl: url });

  if (currentUserRef) {
    update(currentUserRef, { avatarUrl: url }).catch(() => {});
  } else {
    renderUsers([{
      id: currentSession.authorId,
      name: currentSession.name,
      color: currentSession.color,
      isGm: currentSession.isGm,
      avatarUrl: url,
      sheet: currentSession.sheet
    }]);
  }
}

avatarPreviewImg.addEventListener("error", () => {
  avatarPreviewImg.hidden = true;
  avatarPreviewFallback.hidden = false;
  if (avatarUrlInput.value.trim()) {
    avatarError.textContent = "Não foi possível carregar essa imagem.";
    avatarError.hidden = false;
  }
});

avatarUrlInput.addEventListener("input", () => {
  avatarError.hidden = true;
  if (!currentSession) return;
  setAvatarPreview(avatarUrlInput.value, currentSession.name, currentSession.color);
});

avatarForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  avatarError.hidden = true;
  const normalized = normalizeImageUrl(avatarUrlInput.value);
  if (normalized === null) {
    avatarError.textContent = "Informe um link válido começando com http:// ou https://.";
    avatarError.hidden = false;
    return;
  }
  await saveAvatarUrl(normalized);
  closeAvatarModal();
  showToast(normalized ? "Imagem atualizada" : "Imagem removida");
});

avatarRemoveBtn.addEventListener("click", async () => {
  avatarUrlInput.value = "";
  await saveAvatarUrl("");
  closeAvatarModal();
  showToast("Imagem removida");
});

avatarCloseBtn.addEventListener("click", closeAvatarModal);
avatarModal.addEventListener("click", (event) => {
  if (event.target === avatarModal) closeAvatarModal();
});

notesBtn.addEventListener("click", () => {
  const hidden = notesPanel.classList.toggle("is-hidden");
  notesBtn.setAttribute("aria-expanded", String(!hidden));
});

boardToggleBtn.addEventListener("click", () => {
  const hidden = workspaceBottom.classList.toggle("is-hidden");
  boardToggleBtn.setAttribute("aria-expanded", String(!hidden));
  localStorage.setItem(BOARD_HIDDEN_KEY, hidden ? "1" : "0");
  if (!hidden) {
    requestAnimationFrame(() => boardController.resize());
  }
});

notesFontSelect.addEventListener("change", () => {
  privateNotesEditor.focus();
  document.execCommand("fontName", false, notesFontSelect.value);
  localStorage.setItem(PRIVATE_NOTES_KEY, privateNotesEditor.innerHTML);
});

notesSizeSelect.addEventListener("change", () => {
  privateNotesEditor.focus();
  document.execCommand("fontSize", false, notesSizeSelect.value);
  localStorage.setItem(PRIVATE_NOTES_KEY, privateNotesEditor.innerHTML);
});

document.querySelectorAll(".note-fmt-btn[data-cmd]").forEach((btn) => {
  btn.addEventListener("mousedown", (event) => {
    event.preventDefault();
  });
  btn.addEventListener("click", () => {
    privateNotesEditor.focus();
    document.execCommand(btn.dataset.cmd, false, null);
    localStorage.setItem(PRIVATE_NOTES_KEY, privateNotesEditor.innerHTML);
  });
});

privateNotesEditor.addEventListener("input", () => {
  localStorage.setItem(PRIVATE_NOTES_KEY, privateNotesEditor.innerHTML);
});

handoutsToggleBtn.addEventListener("click", () => {
  const hidden = handoutsPanel.classList.toggle("is-hidden");
  handoutsToggleBtn.setAttribute("aria-expanded", String(!hidden));
});

handoutFolderAddBtn.addEventListener("click", () => promptCreateHandoutFolder(""));

handoutAddOpenBtn.addEventListener("click", () => {
  handoutAddError.hidden = true;
  handoutAddForm.reset();
  populateHandoutFolderSelect("geral");
  handoutAddModal.hidden = false;
  handoutTitleInput.focus();
});

handoutAddCloseBtn.addEventListener("click", () => {
  handoutAddModal.hidden = true;
});

handoutAddModal.addEventListener("click", (event) => {
  if (event.target === handoutAddModal) handoutAddModal.hidden = true;
});

handoutViewCloseBtn.addEventListener("click", () => {
  handoutViewModal.hidden = true;
});

handoutViewModal.addEventListener("click", (event) => {
  if (event.target === handoutViewModal) handoutViewModal.hidden = true;
});

handoutAddForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  handoutAddError.hidden = true;
  if (!currentSession?.isGm) return;

  const title = handoutTitleInput.value.trim().slice(0, 40);
  const folder = handoutFolderInput.value || "geral";
  const imageUrl = normalizeImageUrl(handoutUrlInput.value);
  const description = handoutDescInput.value.trim().slice(0, 500);
  const visible = handoutVisibleInput.checked;

  if (!title) {
    handoutAddError.textContent = "Informe o nome do botão.";
    handoutAddError.hidden = false;
    return;
  }
  if (!imageUrl) {
    handoutAddError.textContent = "Informe um link válido começando com http:// ou https://.";
    handoutAddError.hidden = false;
    return;
  }

  if (db) {
    try {
      await push(ref(db, `rooms/${currentSession.roomKey}/handouts`), {
        title,
        folder,
        imageUrl,
        description,
        visible,
        createdAt: serverTimestamp()
      });
    } catch {
      handoutAddError.textContent = "Não foi possível salvar. Verifique as regras do Firebase.";
      handoutAddError.hidden = false;
      return;
    }
  } else {
    localHandouts.push({
      id: String(Date.now()),
      title,
      folder,
      imageUrl,
      description,
      visible,
      createdAt: Date.now()
    });
    renderHandouts(localHandouts);
  }

  handoutAddModal.hidden = true;
  showToast("Pista criada");
});

pinBtn.addEventListener("click", () => {
  pinEditToggleBtn.hidden = !currentSession?.isGm;
  renderPinView();
  setPinEditMode(false);
  pinModal.hidden = false;
});

pinEditToggleBtn.addEventListener("click", () => {
  setPinEditMode(pinForm.hidden);
});

pinCloseBtn.addEventListener("click", () => {
  pinModal.hidden = true;
});

pinModal.addEventListener("click", (event) => {
  if (event.target === pinModal) pinModal.hidden = true;
});

document.querySelectorAll(".note-fmt-btn[data-pin-fmt]").forEach((btn) => {
  btn.addEventListener("click", () => {
    applyPinFormatting(btn.dataset.pinFmt);
  });
});

pinForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  pinError.hidden = true;
  if (!currentSession?.isGm) return;

  const title = pinTitleInput.value.trim().slice(0, 60);
  const text = pinTextInput.value.trim().slice(0, 2000);

  if (!title && !text) {
    pinError.textContent = "Preencha um título ou texto para o Pin.";
    pinError.hidden = false;
    return;
  }

  if (db) {
    try {
      await set(ref(db, `rooms/${currentSession.roomKey}/pin`), {
        title,
        text,
        updatedAt: serverTimestamp()
      });
    } catch {
      pinError.textContent = "Não foi possível salvar o Pin. Verifique as regras do Firebase.";
      pinError.hidden = false;
      return;
    }
  } else {
    currentPin = { title, text, updatedAt: Date.now() };
    renderPinView();
  }

  setPinEditMode(false);
  showToast("Pin atualizado");
});

pinClearBtn.addEventListener("click", async () => {
  if (!currentSession?.isGm) return;
  if (db) {
    try {
      await remove(ref(db, `rooms/${currentSession.roomKey}/pin`));
    } catch {
      pinError.textContent = "Não foi possível limpar o Pin. Verifique as regras do Firebase.";
      pinError.hidden = false;
      return;
    }
  } else {
    currentPin = null;
    renderPinView();
  }
  setPinEditMode(false);
  showToast("Pin removido");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    handoutViewModal.hidden = true;
    handoutAddModal.hidden = true;
    avatarModal.hidden = true;
    pinModal.hidden = true;
    logsController.close();
    statModal.hidden = true;
    bodyModal.hidden = true;
  }
});

function updateSfxButton() {
  const muted = sfx.isMuted();
  sfxToggleBtn.textContent = muted ? "🔇" : "🔊";
  sfxToggleBtn.title = muted ? "Ativar sons sutis" : "Silenciar sons sutis";
}

sfxToggleBtn.addEventListener("click", () => {
  sfx.toggleMute();
  updateSfxButton();
});

const toolsStripEl = document.getElementById("tools-strip");
const toolsStripToggleBtn = document.getElementById("tools-strip-toggle-btn");
const TOOLS_STRIP_COLLAPSED_KEY = "mesarpg_tools_strip_collapsed_v1";

function setToolsStripCollapsed(collapsed) {
  if (!toolsStripEl || !toolsStripToggleBtn) return;
  const isCollapsed = Boolean(collapsed);
  toolsStripEl.classList.toggle("is-collapsed", isCollapsed);
  toolsStripToggleBtn.textContent = isCollapsed ? "+" : "−";
  toolsStripToggleBtn.setAttribute("aria-expanded", String(!isCollapsed));
  toolsStripToggleBtn.title = isCollapsed ? "Expandir painéis" : "Minimizar painéis";
  try {
    localStorage.setItem(TOOLS_STRIP_COLLAPSED_KEY, isCollapsed ? "1" : "0");
  } catch {}
  requestAnimationFrame(() => {
    if (boardController && typeof boardController.resize === "function") {
      boardController.resize();
    }
  });
}

if (toolsStripToggleBtn) {
  toolsStripToggleBtn.addEventListener("click", () => {
    setToolsStripCollapsed(!toolsStripEl.classList.contains("is-collapsed"));
  });
  try {
    if (localStorage.getItem(TOOLS_STRIP_COLLAPSED_KEY) === "1") {
      setToolsStripCollapsed(true);
    }
  } catch {}
}

const privDiceList = document.getElementById("priv-dice-list");
const privDiceForm = document.getElementById("priv-dice-form");
const privDiceInput = document.getElementById("priv-dice-input");
const privDiceClear = document.getElementById("priv-dice-clear");

function clearPrivateDice() {
  if (!privDiceList) return;
  privDiceList.textContent = "";
  const empty = document.createElement("div");
  empty.className = "priv-dice-empty";
  empty.textContent = "Só você vê estas rolagens";
  privDiceList.appendChild(empty);
}

function runPrivateRoll(raw) {
  if (!privDiceList) return;
  if (/^\/?cls$/i.test(String(raw || "").trim())) {
    clearPrivateDice();
    return;
  }
  const cleaned = String(raw || "").trim().replace(/^\/(?:r|roll|gm|gmroll)\s+/i, "");
  if (!cleaned) return;
  const parsed = parseRollWithDt(cleaned);
  const res = rollExpression(parsed.expr);
  if (res.error) {
    const errRow = document.createElement("div");
    errRow.className = "priv-dice-row";
    errRow.textContent = res.error;
    privDiceList.appendChild(errRow);
    privDiceList.scrollTop = privDiceList.scrollHeight;
    return;
  }
  const emptyEl = privDiceList.querySelector(".priv-dice-empty");
  if (emptyEl) emptyEl.remove();

  const row = document.createElement("div");
  row.className = "priv-dice-row";

  const meta = document.createElement("span");
  meta.className = "priv-dice-meta";
  const diceStr = res.rolls.map((r) => (r.sign < 0 ? `-${r.value}` : String(r.value))).join(",");
  meta.textContent = `${res.formula} (${diceStr})${parsed.dt !== null ? ` : ${parsed.dt}` : ""}`;
  meta.title = meta.textContent;

  const totalEl = document.createElement("span");
  totalEl.className = "priv-dice-total";
  totalEl.textContent = String(res.total);

  const outcome = getRollOutcome({ ...res, dt: parsed.dt });
  if (outcome) {
    if (outcome.cls === "roll-outcome-crit-ok") totalEl.classList.add("is-crit-ok");
    else if (outcome.cls === "roll-outcome-crit-fail" || outcome.cls === "roll-outcome-fail") totalEl.classList.add("is-fail");
    else if (outcome.cls === "roll-outcome-ok") totalEl.classList.add("is-ok");
    totalEl.title = outcome.label;
  }

  row.append(meta, totalEl);
  privDiceList.appendChild(row);
  while (privDiceList.children.length > 40) {
    privDiceList.firstChild.remove();
  }
  privDiceList.scrollTop = privDiceList.scrollHeight;
}

if (privDiceList) {
  const empty = document.createElement("div");
  empty.className = "priv-dice-empty";
  empty.textContent = "Só você vê estas rolagens";
  privDiceList.appendChild(empty);
}

if (privDiceForm) {
  privDiceForm.addEventListener("submit", (ev) => {
    ev.preventDefault();
    runPrivateRoll(privDiceInput.value);
    privDiceInput.value = "";
  });
}

document.querySelectorAll(".priv-dice-chip[data-pdice]").forEach((btn) => {
  btn.addEventListener("click", () => {
    runPrivateRoll(btn.dataset.pdice || "2d10");
  });
});

if (privDiceClear) {
  privDiceClear.addEventListener("click", clearPrivateDice);
}

const rightTabProfilesBtn = document.getElementById("right-tab-profiles");
const rightTabNotesBtn = document.getElementById("right-tab-notes");
const RIGHT_TAB_KEY = "mesarpg_right_tab_v1";

function setRightPanelTab(tab) {
  const showNotes = tab === "notes";
  if (usersListEl) usersListEl.hidden = showNotes;
  if (notesPanel) notesPanel.hidden = !showNotes;
  if (rightTabProfilesBtn) {
    rightTabProfilesBtn.classList.toggle("is-active", !showNotes);
    rightTabProfilesBtn.setAttribute("aria-selected", String(!showNotes));
  }
  if (rightTabNotesBtn) {
    rightTabNotesBtn.classList.toggle("is-active", showNotes);
    rightTabNotesBtn.setAttribute("aria-selected", String(showNotes));
  }
  try {
    localStorage.setItem(RIGHT_TAB_KEY, showNotes ? "notes" : "profiles");
  } catch {}
}

if (rightTabProfilesBtn) {
  rightTabProfilesBtn.addEventListener("click", () => setRightPanelTab("profiles"));
}
if (rightTabNotesBtn) {
  rightTabNotesBtn.addEventListener("click", () => setRightPanelTab("notes"));
}
try {
  setRightPanelTab(localStorage.getItem(RIGHT_TAB_KEY) === "notes" ? "notes" : "profiles");
} catch {
  setRightPanelTab("profiles");
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && unreadCount > 0) {
    clearUnreadState(2200);
  }
});

window.addEventListener("focus", () => {
  if (unreadCount > 0) {
    clearUnreadState(2200);
  }
});

customColorInput.addEventListener("input", () => {
  syncColorUI(customColorInput.value);
});

customTextColorInput.addEventListener("input", () => {
  syncTextColorUI(customTextColorInput.value);
});

gateForm.addEventListener("submit", (event) => {
  event.preventDefault();
  gateError.hidden = true;
  if (gateInput.value === SITE_PASSWORD) {
    sessionStorage.setItem(GATE_STORAGE_KEY, "1");
    gateView.hidden = true;
    setupView.hidden = false;
    subscribeRoomsMeta();
    roomInput.focus();
  } else {
    gateError.textContent = "Senha incorreta.";
    gateError.hidden = false;
    gateInput.value = "";
    gateInput.focus();
  }
});

function init() {
  updateSfxButton();
  const saved = loadProfile();
  const urlParams = new URLSearchParams(window.location.search);
  const urlRoom = slugifyRoom(urlParams.get("sala") || "");

  syncColorUI(saved?.color || PRESET_COLORS[0]);
  syncTextColorUI(saved?.textColor || DEFAULT_TEXT_COLOR);

  roomInput.value = urlRoom || saved?.lastRoom || "";
  nameInput.value = saved?.name || "";
  gmInput.checked = Boolean(saved?.isGm);
  privateNotesEditor.innerHTML = localStorage.getItem(PRIVATE_NOTES_KEY) || "";

  if (window.innerWidth < 960) {
    notesPanel.classList.add("is-hidden");
    notesBtn.setAttribute("aria-expanded", "false");
  }
  if (window.innerWidth < 1120) {
    handoutsPanel.classList.add("is-hidden");
    handoutsToggleBtn.setAttribute("aria-expanded", "false");
  }
  if (localStorage.getItem(BOARD_HIDDEN_KEY) === "1") {
    workspaceBottom.classList.add("is-hidden");
    boardToggleBtn.setAttribute("aria-expanded", "false");
  }

  if (sessionStorage.getItem(GATE_STORAGE_KEY) === "1") {
    gateView.hidden = true;
    setupView.hidden = false;
    subscribeRoomsMeta();
  } else {
    gateView.hidden = false;
    setupView.hidden = true;
  }
}

init();
