import {
  ref,
  push,
  query,
  limitToLast,
  onChildAdded,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { rollExpression } from "./dice.js?v=20261225b";

function getThreadId(idA, idB) {
  return [String(idA), String(idB)].sort().join("__");
}

export function createWhispersController(getContext) {
  const dmHeaderTabs = document.getElementById("dm-header-tabs");
  const dmWindow = document.getElementById("dm-window");
  const dmTitleEl = document.getElementById("dm-title");
  const dmCloseBtn = document.getElementById("dm-close-btn");
  const dmMessagesEl = document.getElementById("dm-messages");
  const dmForm = document.getElementById("dm-form");
  const dmInput = document.getElementById("dm-input");

  let unsubscribeIndex = null;
  const threadUnsubs = new Map();
  const threads = new Map();
  let activeThreadId = null;
  let isOpen = false;

  function getOrCreateThread(peerId, peerName, peerColor) {
    const { currentSession, sanitizeColor } = getContext();
    if (!currentSession) return null;
    const threadId = getThreadId(currentSession.authorId, peerId);
    if (!threads.has(threadId)) {
      threads.set(threadId, {
        id: threadId,
        peerId,
        peerName: peerName || "Jogador",
        peerColor: sanitizeColor(peerColor),
        messages: [],
        unread: 0
      });
    } else {
      const t = threads.get(threadId);
      if (peerName) t.peerName = peerName;
      if (peerColor) t.peerColor = sanitizeColor(peerColor);
    }
    return threads.get(threadId);
  }

  function dismissThread(threadId) {
    const unsub = threadUnsubs.get(threadId);
    if (unsub) {
      unsub();
      threadUnsubs.delete(threadId);
    }
    threads.delete(threadId);
    if (activeThreadId === threadId) {
      activeThreadId = null;
      isOpen = false;
      dmWindow.hidden = true;
      dmMessagesEl.textContent = "";
    }
    renderTabs();
  }

  function renderTabs() {
    dmHeaderTabs.textContent = "";
    for (const thread of threads.values()) {
      const wrap = document.createElement("div");
      wrap.className = "dm-tab-wrap";
      if (isOpen && activeThreadId === thread.id) {
        wrap.classList.add("is-active");
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dm-tab-btn";
      if (isOpen && activeThreadId === thread.id) {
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
        if (isOpen && activeThreadId === thread.id) {
          isOpen = false;
          dmWindow.hidden = true;
        } else {
          openWith(thread.peerId, thread.peerName, thread.peerColor);
        }
        renderTabs();
      });

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "dm-tab-close";
      closeBtn.textContent = "×";
      closeBtn.title = `Fechar aba de ${thread.peerName} (não apaga as mensagens)`;
      closeBtn.setAttribute("aria-label", `Fechar aba de ${thread.peerName}`);
      closeBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        dismissThread(thread.id);
      });

      wrap.append(btn, closeBtn);
      dmHeaderTabs.appendChild(wrap);
    }
  }

  function renderMessages() {
    const { formatTime, sanitizeColor, extractModifiers, appendTextWithLinks } = getContext();
    dmMessagesEl.textContent = "";
    const thread = activeThreadId ? threads.get(activeThreadId) : null;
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

  function subscribeThread(threadId) {
    const { db, currentSession, roomUsersList, roomEnteredAt, sanitizeColor, sfx } = getContext();
    if (!db || !currentSession || threadUnsubs.has(threadId)) return;
    const parts = threadId.split("__");
    if (parts.length !== 2 || !parts.includes(currentSession.authorId)) return;

    const peerId = parts[0] === currentSession.authorId ? parts[1] : parts[0];
    const peerUser = roomUsersList.find((u) => u.id === peerId);
    const thread = getOrCreateThread(peerId, peerUser?.name || "Jogador", peerUser?.color);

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
      const isViewingThis = isOpen && activeThreadId === thread.id && !document.hidden;
      if (isFresh && msg.authorId !== currentSession.authorId) {
        if (!isViewingThis) thread.unread += 1;
        if (sfx) sfx.playDmTick();
      }

      if (isOpen && activeThreadId === thread.id) {
        renderMessages();
      }
      renderTabs();
    });
    threadUnsubs.set(threadId, unsub);
  }

  function openWith(peerId, peerName, peerColor) {
    const { currentSession } = getContext();
    if (!currentSession || peerId === currentSession.authorId) return;
    const thread = getOrCreateThread(peerId, peerName, peerColor);
    if (!thread) return;
    subscribeThread(thread.id);
    activeThreadId = thread.id;
    thread.unread = 0;
    isOpen = true;
    dmWindow.hidden = false;
    renderTabs();
    renderMessages();
    dmInput.focus();
  }

  async function sendPayload(thread, rawText) {
    const { db, currentSession, showToast } = getContext();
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
      subscribeThread(thread.id);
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
      if (isOpen && activeThreadId === thread.id) renderMessages();
      renderTabs();
    }
    return payload;
  }

  function findTarget(rawArgs) {
    const { currentSession, roomUsersList } = getContext();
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

  function connect() {
    const { db, currentSession } = getContext();
    if (!db || !currentSession) return;
    const indexRef = ref(db, `rooms/${currentSession.roomKey}/whispers`);
    unsubscribeIndex = onChildAdded(indexRef, (snapshot) => {
      const tid = snapshot.key;
      if (tid && tid.split("__").includes(currentSession.authorId)) {
        subscribeThread(tid);
      }
    });
  }

  function disconnect() {
    if (typeof unsubscribeIndex === "function") {
      unsubscribeIndex();
      unsubscribeIndex = null;
    }
    for (const unsub of threadUnsubs.values()) {
      unsub();
    }
    threadUnsubs.clear();
    threads.clear();
    activeThreadId = null;
    isOpen = false;
    dmWindow.hidden = true;
    dmHeaderTabs.textContent = "";
    dmMessagesEl.textContent = "";
  }

  dmCloseBtn.addEventListener("click", () => {
    isOpen = false;
    dmWindow.hidden = true;
    renderTabs();
  });

  dmForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const thread = activeThreadId ? threads.get(activeThreadId) : null;
    if (!thread) return;
    const text = dmInput.value;
    dmInput.value = "";
    await sendPayload(thread, text);
  });

  return {
    connect,
    disconnect,
    openWith,
    getOrCreateThread,
    sendPayload,
    findTarget,
    renderTabs
  };
}
