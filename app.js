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
import { firebaseConfig } from "./config.js";
import { rollExpression } from "./dice.js";
import { createBoardController } from "./board.js";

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
const logBtn = document.getElementById("log-btn");
const logModal = document.getElementById("log-modal");
const logCloseBtn = document.getElementById("log-close-btn");
const logSaveForm = document.getElementById("log-save-form");
const logTitleInput = document.getElementById("log-title-input");
const logIncludeSecretInput = document.getElementById("log-include-secret");
const logErrorEl = document.getElementById("log-error");
const logListEl = document.getElementById("log-list");
const logViewerMeta = document.getElementById("log-viewer-meta");
const logDownloadActions = document.getElementById("log-download-actions");
const logDlTxtBtn = document.getElementById("log-dl-txt");
const logDlDocBtn = document.getElementById("log-dl-doc");
const logDlPdfBtn = document.getElementById("log-dl-pdf");
const logDiaryPage = document.getElementById("log-diary-page");
const statModal = document.getElementById("stat-modal");
const statModalTitle = document.getElementById("stat-modal-title");
const statCloseBtn = document.getElementById("stat-close-btn");
const statForm = document.getElementById("stat-form");
const statLabelField = document.getElementById("stat-label-field");
const statNameInput = document.getElementById("stat-name-input");
const statCurInput = document.getElementById("stat-cur-input");
const statMaxInput = document.getElementById("stat-max-input");
const dmHeaderTabs = document.getElementById("dm-header-tabs");
const dmWindow = document.getElementById("dm-window");
const dmTitleEl = document.getElementById("dm-title");
const dmCloseBtn = document.getElementById("dm-close-btn");
const dmMessagesEl = document.getElementById("dm-messages");
const dmForm = document.getElementById("dm-form");
const dmInput = document.getElementById("dm-input");
const notesFontSelect = document.getElementById("notes-font");
const notesSizeSelect = document.getElementById("notes-size");
const privateNotesEditor = document.getElementById("private-notes-editor");
const handoutsToggleBtn = document.getElementById("handouts-toggle-btn");
const handoutsPanel = document.getElementById("handouts-panel");
const handoutsCountEl = document.getElementById("handouts-count");
const handoutsListEl = document.getElementById("handouts-list");
const handoutAddOpenBtn = document.getElementById("handout-add-open-btn");
const handoutAddModal = document.getElementById("handout-add-modal");
const handoutAddCloseBtn = document.getElementById("handout-add-close-btn");
const handoutAddForm = document.getElementById("handout-add-form");
const handoutTitleInput = document.getElementById("handout-title-input");
const handoutUrlInput = document.getElementById("handout-url-input");
const handoutDescInput = document.getElementById("handout-desc-input");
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
let unsubscribeUsers = null;
let unsubscribeTyping = null;
let unsubscribeHandouts = null;
let unsubscribePin = null;
let unsubscribeLogs = null;
let unsubscribeChatLock = null;
let unsubscribeWhispersIndex = null;
const whisperThreadUnsubs = new Map();
const dmThreads = new Map();
let activeDmThreadId = null;
let isDmOpen = false;
let unsubscribeRoomsMeta = null;
let isChatLocked = false;
let chatLockInitialized = false;
let knownRooms = [];
let localHandouts = [];
let localMessages = [];
let localLogs = [];
let roomLogs = [];
let selectedLogId = null;
let currentPin = null;
let editingStatDef = null;
let editingMsgId = null;
let editingMsgType = "chat";
let lastOwnMessage = null;
const messageElements = new Map();
let roomUsersList = [];

async function executeTokenRoll({ tokenName, title, formula, costPm, costPe, costDc }) {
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
}

const boardController = createBoardController(() => ({
  db,
  roomKey: currentSession?.roomKey || "",
  isGm: Boolean(currentSession?.isGm),
  authorId: currentSession?.authorId || "",
  users: roomUsersList,
  onExecuteTokenRoll: executeTokenRoll
}));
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
    note: ""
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
  base.note = typeof raw.note === "string" ? raw.note.slice(0, 200) : "";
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

    card.append(info, totalBox);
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
        }, revealDelay);
      }, 750);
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

function buildStatRow(def, sheet, isSelf) {
  const wrap = document.createElement("div");
  wrap.className = "stat-bar-wrap";

  const labelEl = document.createElement("span");
  labelEl.className = "stat-bar-label";
  labelEl.style.color = def.color;
  labelEl.textContent = def.labelKey ? (sheet[def.labelKey] || "EXTRA") : def.label;
  wrap.appendChild(labelEl);

  const curNum = Number(sheet[def.curKey]);
  const maxNum = Number(sheet[def.maxKey]);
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
  text.textContent = `${sheet[def.curKey]}/${sheet[def.maxKey]}`;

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
      dmBtn.addEventListener("click", () => openDmWith(user.id, user.name, user.color));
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
      stats.appendChild(buildStatRow(def, sheet, isSelf));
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

function renderHandouts(items) {
  handoutsCountEl.textContent = String(items.length);
  handoutsListEl.textContent = "";

  if (items.length === 0) {
    const empty = document.createElement("li");
    empty.className = "handouts-empty";
    empty.textContent = currentSession?.isGm
      ? "Nenhuma pista ainda."
      : "Sem pistas no momento.";
    handoutsListEl.appendChild(empty);
    return;
  }

  for (const item of items) {
    const li = document.createElement("li");
    li.className = "handout-item";

    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "handout-open-btn";
    openBtn.textContent = item.title;
    openBtn.title = item.title;
    openBtn.addEventListener("click", () => openHandoutView(item));
    li.appendChild(openBtn);

    if (currentSession?.isGm) {
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "handout-del-btn";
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

    handoutsListEl.appendChild(li);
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

function formatLogEntryLine(msg) {
  const time = formatTime(msg.timestamp);
  const author = String(msg.author || "?");
  if (msg.type === "me") {
    return `[${time}] ${author} ${String(msg.text || "")}`;
  }
  if (msg.type === "roll" || msg.type === "gmroll") {
    const tag = msg.type === "gmroll" ? " [Secreta]" : "";
    const reason = msg.reason ? ` — ${msg.reason}` : "";
    const vals = (msg.rolls || []).map((r) => (r.sign < 0 ? `-${r.value}` : String(r.value)));
    for (const mod of extractModifiers(msg.formula)) vals.push(mod);
    return `[${time}] ${author}${tag} rolou ${msg.formula} = ${msg.total} (${vals.join(",")})${reason}`;
  }
  return `[${time}] ${author}: ${String(msg.text || "")}`;
}

function getSelectedLog() {
  return roomLogs.find((l) => l.id === selectedLogId) || null;
}

function formatFullDate(ts) {
  if (!ts) return "";
  return new Date(ts).toLocaleString("pt-BR");
}

function buildLogPlainText(log) {
  const lines = [
    log.title,
    formatFullDate(log.savedAt),
    "----------------------------------------",
    ""
  ];
  const entries = Array.isArray(log.entries) ? log.entries : [];
  lines.push(entries.map((e) => formatLogEntryLine(e)).join("\n"));
  return lines.join("\n");
}

function renderLogList() {
  logListEl.textContent = "";
  if (roomLogs.length === 0) {
    const li = document.createElement("li");
    li.className = "handouts-empty";
    li.textContent = "Nenhum log salvo.";
    logListEl.appendChild(li);
    return;
  }

  for (const log of roomLogs) {
    const li = document.createElement("li");
    li.className = "log-list-item";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "log-open-btn";
    if (log.id === selectedLogId) btn.classList.add("is-selected");
    btn.textContent = log.title;
    btn.title = `${log.title} (${formatFullDate(log.savedAt)})`;
    btn.addEventListener("click", () => {
      selectedLogId = log.id;
      renderLogList();
      renderLogViewer();
    });
    li.appendChild(btn);

    if (currentSession?.isGm) {
      const del = document.createElement("button");
      del.type = "button";
      del.className = "handout-del-btn";
      del.textContent = "×";
      del.title = `Excluir log "${log.title}"`;
      del.addEventListener("click", () => {
        if (db) {
          remove(ref(db, `rooms/${currentSession.roomKey}/logs/${log.id}`)).catch(() => {});
        } else {
          localLogs = localLogs.filter((item) => item.id !== log.id);
          roomLogs = localLogs;
          if (selectedLogId === log.id) selectedLogId = roomLogs[0]?.id || null;
          renderLogList();
          renderLogViewer();
        }
      });
      li.appendChild(del);
    }

    logListEl.appendChild(li);
  }
}

function renderLogViewer() {
  const log = getSelectedLog();
  logDiaryPage.textContent = "";

  if (!log) {
    logViewerMeta.textContent = "Selecione um log para ler.";
    logDownloadActions.hidden = true;
    const empty = document.createElement("div");
    empty.className = "log-diary-empty";
    empty.textContent = "Nenhum log selecionado.";
    logDiaryPage.appendChild(empty);
    return;
  }

  const entries = Array.isArray(log.entries) ? log.entries : [];
  logViewerMeta.textContent = `${entries.length} registro(s) · ${formatFullDate(log.savedAt)}`;
  logDownloadActions.hidden = false;

  const titleEl = document.createElement("h4");
  titleEl.className = "log-diary-title";
  titleEl.textContent = log.title;
  logDiaryPage.appendChild(titleEl);

  const dateEl = document.createElement("p");
  dateEl.className = "log-diary-date";
  dateEl.textContent = formatFullDate(log.savedAt);
  logDiaryPage.appendChild(dateEl);

  const body = document.createElement("div");
  body.className = "log-diary-text";

  entries.forEach((msg) => {
    const line = document.createElement("div");
    line.className = "log-diary-entry";

    const timeEl = document.createElement("span");
    timeEl.className = "log-diary-time";
    timeEl.textContent = `${formatTime(msg.timestamp)} `;
    line.appendChild(timeEl);

    const authorEl = document.createElement("span");
    authorEl.className = "log-diary-author";
    authorEl.textContent = msg.type === "me" ? `${msg.author} ` : `${msg.author}: `;
    line.appendChild(authorEl);

    if (msg.type === "me") {
      const em = document.createElement("em");
      em.textContent = String(msg.text || "");
      line.appendChild(em);
    } else if (msg.type === "roll" || msg.type === "gmroll") {
      const tag = msg.type === "gmroll" ? "[Secreta] " : "";
      const reason = msg.reason ? ` (${msg.reason})` : "";
      const vals = (msg.rolls || []).map((r) => (r.sign < 0 ? `-${r.value}` : String(r.value)));
      for (const mod of extractModifiers(msg.formula)) vals.push(mod);
      line.appendChild(
        document.createTextNode(`${tag}${msg.formula} = ${msg.total} (${vals.join(",")})${reason}`)
      );
    } else {
      line.appendChild(document.createTextNode(String(msg.text || "")));
    }

    body.appendChild(line);
  });

  logDiaryPage.appendChild(body);
}

function downloadBlob(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildLogHtmlDocument(log) {
  const entries = Array.isArray(log.entries) ? log.entries : [];
  const joined = entries
    .map((msg) => {
      const t = escapeHtml(formatTime(msg.timestamp));
      const a = escapeHtml(msg.author || "?");
      if (msg.type === "me") {
        return `<div class="entry"><small>${t}</small> <strong>${a}</strong> <em>${escapeHtml(msg.text)}</em></div>`;
      }
      if (msg.type === "roll" || msg.type === "gmroll") {
        const tag = msg.type === "gmroll" ? "[Secreta] " : "";
        const reason = msg.reason ? ` (${escapeHtml(msg.reason)})` : "";
        const vals = (msg.rolls || []).map((r) => (r.sign < 0 ? `-${r.value}` : String(r.value)));
        for (const mod of extractModifiers(msg.formula)) vals.push(mod);
        return `<div class="entry"><small>${t}</small> <strong>${a}:</strong> ${tag}${escapeHtml(msg.formula)} = <strong>${escapeHtml(msg.total)}</strong> (${escapeHtml(vals.join(","))})${reason}</div>`;
      }
      return `<div class="entry"><small>${t}</small> <strong>${a}:</strong> ${escapeHtml(msg.text)}</div>`;
    })
    .join("\n");

  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>${escapeHtml(log.title)}</title>
<style>
  body { background: #f1e8d6; color: #3b2a1a; font-family: Georgia, serif; padding: 28px; line-height: 1.38; font-size: 10.5pt; }
  h1 { margin: 0 0 4px; font-size: 18pt; color: #2c1e12; }
  .date { margin: 0 0 14px; font-size: 9pt; color: #6b523b; }
  .entry { margin: 0 0 3px; white-space: pre-wrap; }
  small { color: #7c6047; font-family: monospace; font-size: 8.5pt; }
  @media print { body { padding: 14mm; } }
</style></head><body>
<h1>${escapeHtml(log.title)}</h1>
<p class="date">${escapeHtml(formatFullDate(log.savedAt))}</p>
${joined}
</body></html>`;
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

function getThreadId(idA, idB) {
  return [String(idA), String(idB)].sort().join("__");
}

function getOrCreateDmThread(peerId, peerName, peerColor) {
  if (!currentSession) return null;
  const threadId = getThreadId(currentSession.authorId, peerId);
  if (!dmThreads.has(threadId)) {
    dmThreads.set(threadId, {
      id: threadId,
      peerId,
      peerName: peerName || "Jogador",
      peerColor: sanitizeColor(peerColor),
      messages: [],
      unread: 0
    });
  } else {
    const t = dmThreads.get(threadId);
    if (peerName) t.peerName = peerName;
    if (peerColor) t.peerColor = sanitizeColor(peerColor);
  }
  return dmThreads.get(threadId);
}

function renderDmTabs() {
  dmHeaderTabs.textContent = "";
  for (const thread of dmThreads.values()) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dm-tab-btn";
    if (isDmOpen && activeDmThreadId === thread.id) {
      btn.classList.add("is-active");
    }

    const nameSpan = document.createElement("span");
    nameSpan.textContent = thread.peerName;
    nameSpan.style.color = thread.peerColor;
    btn.appendChild(nameSpan);

    if (thread.unread > 0) {
      const badge = document.createElement("span");
      badge.className = "dm-tab-badge";
      badge.textContent = String(thread.unread);
      btn.appendChild(badge);
    }

    btn.addEventListener("click", () => {
      if (isDmOpen && activeDmThreadId === thread.id) {
        isDmOpen = false;
        dmWindow.hidden = true;
      } else {
        openDmWith(thread.peerId, thread.peerName, thread.peerColor);
      }
      renderDmTabs();
    });
    dmHeaderTabs.appendChild(btn);
  }
}

function renderDmMessages() {
  dmMessagesEl.textContent = "";
  const thread = activeDmThreadId ? dmThreads.get(activeDmThreadId) : null;
  if (!thread) return;

  dmTitleEl.textContent = thread.peerName;
  dmTitleEl.style.color = thread.peerColor;

  for (const msg of thread.messages) {
    const box = document.createElement("div");
    box.className = "dm-msg";

    const head = document.createElement("div");
    head.className = "dm-msg-head";
    const time = document.createElement("span");
    time.className = "dm-msg-time";
    time.textContent = formatTime(msg.timestamp);
    const author = document.createElement("span");
    author.style.color = sanitizeColor(msg.color);
    author.style.fontWeight = "700";
    author.textContent = msg.author;
    head.append(time, author);
    box.appendChild(head);

    if (msg.type === "roll") {
      const card = document.createElement("div");
      card.className = "roll-card";
      const info = document.createElement("div");
      info.className = "roll-info";
      if (msg.reason) {
        const r = document.createElement("div");
        r.className = "roll-reason";
        r.textContent = msg.reason;
        info.appendChild(r);
      }
      const vals = (msg.rolls || []).map((r) => (r.sign < 0 ? `-${r.value}` : String(r.value)));
      for (const mod of extractModifiers(msg.formula)) vals.push(mod);
      const line = document.createElement("div");
      line.className = "roll-line";
      line.textContent = `${msg.formula} (${vals.join(",")})`;
      info.appendChild(line);
      const total = document.createElement("div");
      total.className = "roll-total-box";
      total.textContent = String(msg.total);
      card.append(info, total);
      box.appendChild(card);
    } else {
      const text = document.createElement("div");
      appendTextWithLinks(text, String(msg.text || ""));
      box.appendChild(text);
    }

    dmMessagesEl.appendChild(box);
  }
  dmMessagesEl.scrollTop = dmMessagesEl.scrollHeight;
}

function subscribeWhisperThread(threadId) {
  if (!db || !currentSession || whisperThreadUnsubs.has(threadId)) return;
  const parts = threadId.split("__");
  if (parts.length !== 2 || !parts.includes(currentSession.authorId)) return;

  const peerId = parts[0] === currentSession.authorId ? parts[1] : parts[0];
  const peerUser = roomUsersList.find((u) => u.id === peerId);
  const thread = getOrCreateDmThread(peerId, peerUser?.name || "Jogador", peerUser?.color);

  const threadRef = query(
    ref(db, `rooms/${currentSession.roomKey}/whispers/${threadId}`),
    limitToLast(50)
  );
  const unsub = onChildAdded(threadRef, (snapshot) => {
    const msg = snapshot.val();
    if (!msg) return;
    if (msg.authorId !== currentSession.authorId && msg.author) {
      thread.peerName = msg.author;
      if (msg.color) thread.peerColor = sanitizeColor(msg.color);
    }
    thread.messages.push(msg);

    const isFresh = (msg.timestamp || Date.now()) >= roomEnteredAt;
    const isViewingThis = isDmOpen && activeDmThreadId === thread.id && !document.hidden;
    if (isFresh && msg.authorId !== currentSession.authorId && !isViewingThis) {
      thread.unread += 1;
    }

    if (isDmOpen && activeDmThreadId === thread.id) {
      renderDmMessages();
    }
    renderDmTabs();
  });
  whisperThreadUnsubs.set(threadId, unsub);
}

function openDmWith(peerId, peerName, peerColor) {
  if (!currentSession || peerId === currentSession.authorId) return;
  const thread = getOrCreateDmThread(peerId, peerName, peerColor);
  if (!thread) return;
  subscribeWhisperThread(thread.id);
  activeDmThreadId = thread.id;
  thread.unread = 0;
  isDmOpen = true;
  dmWindow.hidden = false;
  renderDmTabs();
  renderDmMessages();
  dmInput.focus();
}

async function sendWhisperPayload(thread, rawText) {
  const text = String(rawText || "").trim();
  if (!text || !thread || !currentSession) return null;

  let payload;
  const rollMatch = text.match(/^\/(?:r|roll)\s+([\s\S]+)$/i);
  if (rollMatch) {
    const result = rollExpression(rollMatch[1]);
    if (result.error) {
      showToast(result.error);
      return null;
    }
    payload = {
      type: "roll",
      formula: result.formula,
      reason: result.reason,
      rolls: result.rolls,
      total: result.total
    };
  } else {
    payload = {
      type: "chat",
      text: text.slice(0, 500)
    };
  }

  const base = {
    author: currentSession.name,
    authorId: currentSession.authorId,
    color: currentSession.color,
    timestamp: serverTimestamp()
  };

  if (db) {
    subscribeWhisperThread(thread.id);
    try {
      await push(ref(db, `rooms/${currentSession.roomKey}/whispers/${thread.id}`), {
        ...base,
        ...payload
      });
    } catch {
      showToast("Erro ao enviar sussurro. Verifique as regras do Firebase.");
      return null;
    }
  } else {
    thread.messages.push({ ...base, ...payload, timestamp: Date.now() });
    if (isDmOpen && activeDmThreadId === thread.id) renderDmMessages();
    renderDmTabs();
  }
  return payload;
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

function findWhisperTarget(rawArgs) {
  const candidates = roomUsersList
    .filter((u) => u && u.id !== currentSession.authorId && u.name)
    .sort((a, b) => b.name.length - a.name.length);
  const lower = rawArgs.toLowerCase();
  for (const user of candidates) {
    const targetName = String(user.name).toLowerCase();
    if (lower.startsWith(`${targetName} `)) {
      return { user, message: rawArgs.slice(user.name.length + 1).trim() };
    }
  }
  return null;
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
  if (typeof unsubscribePin === "function") {
    unsubscribePin();
    unsubscribePin = null;
  }
  if (typeof unsubscribeLogs === "function") {
    unsubscribeLogs();
    unsubscribeLogs = null;
  }
  if (typeof unsubscribeChatLock === "function") {
    unsubscribeChatLock();
    unsubscribeChatLock = null;
  }
  if (typeof unsubscribeWhispersIndex === "function") {
    unsubscribeWhispersIndex();
    unsubscribeWhispersIndex = null;
  }
  for (const unsub of whisperThreadUnsubs.values()) {
    unsub();
  }
  whisperThreadUnsubs.clear();
  dmThreads.clear();
  activeDmThreadId = null;
  isDmOpen = false;
  dmWindow.hidden = true;
  dmHeaderTabs.textContent = "";
  dmMessagesEl.textContent = "";
  isChatLocked = false;
  chatLockInitialized = false;
  currentPin = null;
  roomLogs = [];
  selectedLogId = null;
  roomUsersList = [];
  pinDot.hidden = true;
  gmSpeakerSelect.hidden = true;
  chatLockBtn.hidden = true;
  boardController.disconnect();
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

function renderRoomsList(rooms) {
  knownRooms = rooms;
  roomsSlotsEl.textContent = `${rooms.length}/${MAX_ROOMS}`;
  roomsListEl.textContent = "";

  const currentSlug = slugifyRoom(roomInput.value);

  if (rooms.length === 0) {
    const empty = document.createElement("div");
    empty.className = "rooms-empty";
    empty.textContent = "Nenhuma sala criada ainda. Digite um nome abaixo para criar.";
    roomsListEl.appendChild(empty);
    return;
  }

  for (const room of rooms) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "room-option";
    if (room.slug === currentSlug) btn.classList.add("is-selected");
    btn.setAttribute("role", "option");
    btn.setAttribute("aria-selected", String(room.slug === currentSlug));
    btn.textContent = room.slug;
    btn.addEventListener("click", () => {
      roomInput.value = room.slug;
      setupError.hidden = true;
      renderRoomsList(knownRooms);
    });
    roomsListEl.appendChild(btn);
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
          createdAt: val?.createdAt || 0
        }))
        .sort((a, b) => a.createdAt - b.createdAt);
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
          createdAt: serverTimestamp()
        });
      }
    } catch {}
  }

  if (database && isGm) {
    try {
      const snapshot = await get(ref(database, `rooms/${roomKey}/users`));
      const existing = snapshot.val() || {};
      const otherGm = Object.entries(existing).find(
        ([id, user]) => id !== authorId && user && user.isGm === true
      );
      if (otherGm) {
        setupError.textContent = `Já existe um Mestre (GM) nesta sala (${otherGm[1].name || "outro jogador"}).`;
        setupError.hidden = false;
        return;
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
  pinEditToggleBtn.hidden = !isGm;
  refreshGmSpeakers();
  applyChatLockUI();
  renderPinView();
  setupView.hidden = true;
  chatView.hidden = false;

  if (!database) {
    roomUsersList = [{ id: authorId, name, color, isGm, avatarUrl: safeAvatar, sheet: safeSheet }];
    roomLogs = localLogs;
    renderUsers(roomUsersList);
    renderHandouts(localHandouts);
    renderLogList();
    renderLogViewer();
    boardController.connect();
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
  });

  boardController.connect();

  const pinRef = ref(database, `rooms/${roomKey}/pin`);
  unsubscribePin = onValue(pinRef, (snapshot) => {
    currentPin = snapshot.val() || null;
    renderPinView();
  });

  const handoutsRef = ref(database, `rooms/${roomKey}/handouts`);
  unsubscribeHandouts = onValue(handoutsRef, (snapshot) => {
    const data = snapshot.val() || {};
    const list = Object.entries(data)
      .map(([id, value]) => ({ id, ...value }))
      .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    renderHandouts(list);
  });

  const logsRef = ref(database, `rooms/${roomKey}/logs`);
  unsubscribeLogs = onValue(
    logsRef,
    (snapshot) => {
      const data = snapshot.val() || {};
      roomLogs = Object.entries(data)
        .map(([id, value]) => ({ id, ...value }))
        .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
      if (!selectedLogId || !roomLogs.some((l) => l.id === selectedLogId)) {
        selectedLogId = roomLogs[0]?.id || null;
      }
      renderLogList();
      renderLogViewer();
    },
    (err) => {
      console.warn("Erro ao ler logs:", err);
      logErrorEl.textContent = "Sem permissão para ler os logs. Publique o database.rules.json atualizado.";
      logErrorEl.hidden = false;
    }
  );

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

  const whispersIndexRef = ref(database, `rooms/${roomKey}/whispers`);
  unsubscribeWhispersIndex = onChildAdded(whispersIndexRef, (snapshot) => {
    const tid = snapshot.key;
    if (tid && tid.split("__").includes(authorId)) {
      subscribeWhisperThread(tid);
    }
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
    const found = findWhisperTarget(whisperMatch[1].trim());
    if (!found || !found.message) {
      appendSystemMessage("Uso do /w", [
        "Use /w Nome mensagem (ex.: /w Alex Encontrei uma chave)."
      ]);
      return;
    }
    const thread = getOrCreateDmThread(found.user.id, found.user.name, found.user.color);
    const sent = await sendWhisperPayload(thread, found.message);
    if (sent) {
      const summary = sent.type === "roll" ? `${sent.formula} = ${sent.total}` : sent.text;
      appendWhisperEcho(`[Sussurro → ${found.user.name}]`, summary);
      renderDmTabs();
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

  const gmRollMatch = text.match(/^\/(?:gm|gmroll)\s+([\s\S]+)$/i);
  if (gmRollMatch) {
    const result = rollExpression(gmRollMatch[1]);
    if (result.error) {
      appendSystemMessage("Rolagem inválida", [result.error]);
      return;
    }
    await sendPayload({
      type: "gmroll",
      formula: result.formula,
      reason: result.reason,
      rolls: result.rolls,
      total: result.total
    });
    return;
  }

  const rollMatch = text.match(/^\/(?:r|roll)\s+([\s\S]+)$/i);
  if (rollMatch) {
    const result = rollExpression(rollMatch[1]);
    if (result.error) {
      appendSystemMessage("Rolagem inválida", [result.error]);
      return;
    }
    await sendPayload({
      type: "roll",
      formula: result.formula,
      reason: result.reason,
      rolls: result.rolls,
      total: result.total
    });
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

  messageInput.value = "";
  autoResizeMessageInput();
  clearTypingStatus();
  await handleCommandOrMessage(text);
  scrollToBottom(true);
});

messageInput.addEventListener("input", () => {
  autoResizeMessageInput();
  if (!editingMsgId) notifyTyping();
});

messageInput.addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp" && !messageInput.value && lastOwnMessage && !editingMsgId) {
    event.preventDefault();
    editingMsgId = lastOwnMessage.id;
    editingMsgType = lastOwnMessage.type;
    messageInput.value = lastOwnMessage.text;
    autoResizeMessageInput();
    typingIndicatorEl.textContent = "Editando última mensagem · Enter para salvar · Esc para cancelar";
    typingIndicatorEl.classList.add("is-editing");
    return;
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

handoutAddOpenBtn.addEventListener("click", () => {
  handoutAddError.hidden = true;
  handoutAddForm.reset();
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
  const imageUrl = normalizeImageUrl(handoutUrlInput.value);
  const description = handoutDescInput.value.trim().slice(0, 500);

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
        imageUrl,
        description,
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
      imageUrl,
      description,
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

logBtn.addEventListener("click", async () => {
  logErrorEl.hidden = true;
  logSaveForm.hidden = !currentSession?.isGm;
  logModal.hidden = false;
  if (db && currentSession) {
    try {
      const snap = await get(ref(db, `rooms/${currentSession.roomKey}/logs`));
      const data = snap.val() || {};
      roomLogs = Object.entries(data)
        .map(([id, value]) => ({ id, ...value }))
        .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
      if (!selectedLogId || !roomLogs.some((l) => l.id === selectedLogId)) {
        selectedLogId = roomLogs[0]?.id || null;
      }
    } catch (err) {
      console.warn("Erro ao atualizar logs:", err);
    }
  }
  renderLogList();
  renderLogViewer();
});

logCloseBtn.addEventListener("click", () => {
  logModal.hidden = true;
});

logModal.addEventListener("click", (event) => {
  if (event.target === logModal) logModal.hidden = true;
});

logSaveForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  logErrorEl.hidden = true;
  if (!currentSession?.isGm) return;

  const title = logTitleInput.value.trim().slice(0, 60);
  if (!title) {
    logErrorEl.textContent = "Informe um título para a sessão.";
    logErrorEl.hidden = false;
    return;
  }

  const includeSecret = logIncludeSecretInput.checked;

  if (db) {
    try {
      const msgRef = ref(db, `rooms/${currentSession.roomKey}/messages`);
      const snap = await get(msgRef);
      const raw = snap.val() || {};
      const entries = Object.values(raw)
        .filter((m) => m && (includeSecret || m.type !== "gmroll"))
        .sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0))
        .map((m) => ({
          type: m.type || "chat",
          author: String(m.author || "?"),
          timestamp: m.timestamp || 0,
          text: m.text || "",
          formula: m.formula || "",
          reason: m.reason || "",
          total: typeof m.total === "number" ? m.total : 0,
          rolls: Array.isArray(m.rolls) ? m.rolls : []
        }));

      const newLogRef = push(ref(db, `rooms/${currentSession.roomKey}/logs`));
      await set(newLogRef, {
        title,
        savedAt: serverTimestamp(),
        entries
      });
      await remove(msgRef);
      selectedLogId = newLogRef.key;
      roomLogs = [
        { id: newLogRef.key, title, savedAt: Date.now(), entries },
        ...roomLogs.filter((l) => l.id !== newLogRef.key)
      ];
      messagesEl.textContent = "";
      lastGroup = null;
      logTitleInput.value = "";
      renderLogList();
      renderLogViewer();
      appendSystemMessage("Log salvo", [`Sessão "${title}" arquivada e chat limpo.`]);
      showToast("Log salvo");
    } catch {
      logErrorEl.textContent = "Não foi possível salvar o Log. Verifique as regras do Firebase.";
      logErrorEl.hidden = false;
    }
  } else {
    const entries = localMessages.filter((m) => includeSecret || m.type !== "gmroll");
    const newLog = {
      id: `log_${Date.now()}`,
      title,
      savedAt: Date.now(),
      entries
    };
    localLogs.unshift(newLog);
    roomLogs = localLogs;
    selectedLogId = newLog.id;
    localMessages = [];
    messagesEl.textContent = "";
    lastGroup = null;
    logTitleInput.value = "";
    renderLogList();
    renderLogViewer();
    appendSystemMessage("Log salvo", [`Sessão "${title}" arquivada e chat limpo.`]);
    showToast("Log salvo");
  }
});

logDlTxtBtn.addEventListener("click", () => {
  const log = getSelectedLog();
  if (!log) return;
  const safeName = slugifyRoom(log.title) || "log-sessao";
  downloadBlob(buildLogPlainText(log), `${safeName}.txt`, "text/plain;charset=utf-8");
});

logDlDocBtn.addEventListener("click", () => {
  const log = getSelectedLog();
  if (!log) return;
  const safeName = slugifyRoom(log.title) || "log-sessao";
  downloadBlob(buildLogHtmlDocument(log), `${safeName}.doc`, "application/msword;charset=utf-8");
});

logDlPdfBtn.addEventListener("click", () => {
  const log = getSelectedLog();
  if (!log) return;
  const win = window.open("", "_blank");
  if (!win) {
    showToast("Permita pop-ups para gerar o PDF");
    return;
  }
  win.document.open();
  win.document.write(buildLogHtmlDocument(log));
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 250);
});

statCloseBtn.addEventListener("click", () => {
  statModal.hidden = true;
});

statModal.addEventListener("click", (event) => {
  if (event.target === statModal) statModal.hidden = true;
});

statForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!currentSession || !editingStatDef) return;
  if (editingStatDef.labelKey) {
    currentSession.sheet[editingStatDef.labelKey] = statNameInput.value.trim().slice(0, 6);
  }
  let curVal = statCurInput.value.trim().slice(0, 8) || "0";
  let maxVal = statMaxInput.value.trim().slice(0, 8) || "0";
  const curNum = Number(curVal);
  const maxNum = Number(maxVal);
  if (Number.isFinite(curNum) && Number.isFinite(maxNum) && maxNum >= 0) {
    curVal = String(Math.min(maxNum, curNum));
  }
  currentSession.sheet[editingStatDef.curKey] = curVal;
  currentSession.sheet[editingStatDef.maxKey] = maxVal;
  scheduleSheetSave();
  statModal.hidden = true;
  renderUsers(
    roomUsersList.map((u) =>
      u.id === currentSession.authorId ? { ...u, sheet: currentSession.sheet } : u
    )
  );
});

dmCloseBtn.addEventListener("click", () => {
  isDmOpen = false;
  dmWindow.hidden = true;
  renderDmTabs();
});

dmForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const thread = activeDmThreadId ? dmThreads.get(activeDmThreadId) : null;
  if (!thread) return;
  const text = dmInput.value;
  dmInput.value = "";
  await sendWhisperPayload(thread, text);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    handoutViewModal.hidden = true;
    handoutAddModal.hidden = true;
    avatarModal.hidden = true;
    pinModal.hidden = true;
    logModal.hidden = true;
    statModal.hidden = true;
  }
});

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
