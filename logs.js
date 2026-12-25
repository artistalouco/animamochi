import {
  ref,
  get,
  push,
  set,
  remove,
  onValue,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatFullDate(ts) {
  if (!ts) return "";
  return new Date(ts).toLocaleString("pt-BR");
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

export function createLogsController(getContext) {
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

  let unsubscribeLogs = null;
  let localLogs = [];
  let roomLogs = [];
  let selectedLogId = null;

  function formatLogEntryLine(msg) {
    const { formatTime, extractModifiers } = getContext();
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

  function buildPlainText(log) {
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

  function buildHtmlDocument(log) {
    const { formatTime, extractModifiers } = getContext();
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

  function renderList() {
    const { db, currentSession } = getContext();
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
        renderList();
        renderViewer();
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
            renderList();
            renderViewer();
          }
        });
        li.appendChild(del);
      }

      logListEl.appendChild(li);
    }
  }

  function renderViewer() {
    const { formatTime, extractModifiers } = getContext();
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

  function applySnapshotData(data) {
    roomLogs = Object.entries(data || {})
      .map(([id, value]) => ({ id, ...value }))
      .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
    if (!selectedLogId || !roomLogs.some((l) => l.id === selectedLogId)) {
      selectedLogId = roomLogs[0]?.id || null;
    }
    renderList();
    renderViewer();
  }

  function connect() {
    const { db, currentSession } = getContext();
    if (!db || !currentSession) {
      roomLogs = localLogs;
      renderList();
      renderViewer();
      return;
    }
    const logsRef = ref(db, `rooms/${currentSession.roomKey}/logs`);
    unsubscribeLogs = onValue(
      logsRef,
      (snapshot) => {
        applySnapshotData(snapshot.val());
      },
      (err) => {
        console.warn("Erro ao ler logs:", err);
        logErrorEl.textContent = "Sem permissão para ler os logs. Publique o database.rules.json atualizado.";
        logErrorEl.hidden = false;
      }
    );
  }

  function disconnect() {
    if (typeof unsubscribeLogs === "function") {
      unsubscribeLogs();
      unsubscribeLogs = null;
    }
    roomLogs = [];
    selectedLogId = null;
  }

  function close() {
    logModal.hidden = true;
  }

  logBtn.addEventListener("click", async () => {
    const { db, currentSession } = getContext();
    logErrorEl.hidden = true;
    logSaveForm.hidden = !currentSession?.isGm;
    logModal.hidden = false;
    if (db && currentSession) {
      try {
        const snap = await get(ref(db, `rooms/${currentSession.roomKey}/logs`));
        applySnapshotData(snap.val());
      } catch (err) {
        console.warn("Erro ao atualizar logs:", err);
      }
    } else {
      renderList();
      renderViewer();
    }
  });

  logCloseBtn.addEventListener("click", close);
  logModal.addEventListener("click", (event) => {
    if (event.target === logModal) close();
  });

  logSaveForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const { db, currentSession, onClearChat, showToast, appendSystemMessage } = getContext();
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
        onClearChat();
        logTitleInput.value = "";
        renderList();
        renderViewer();
        appendSystemMessage("Log salvo", [`Sessão "${title}" arquivada e chat limpo.`]);
        showToast("Log salvo");
      } catch {
        logErrorEl.textContent = "Não foi possível salvar o Log. Verifique as regras do Firebase.";
        logErrorEl.hidden = false;
      }
    } else {
      const { getLocalMessages, clearLocalMessages } = getContext();
      const entries = getLocalMessages().filter((m) => includeSecret || m.type !== "gmroll");
      const newLog = {
        id: `log_${Date.now()}`,
        title,
        savedAt: Date.now(),
        entries
      };
      localLogs.unshift(newLog);
      roomLogs = localLogs;
      selectedLogId = newLog.id;
      clearLocalMessages();
      onClearChat();
      logTitleInput.value = "";
      renderList();
      renderViewer();
      appendSystemMessage("Log salvo", [`Sessão "${title}" arquivada e chat limpo.`]);
      showToast("Log salvo");
    }
  });

  logDlTxtBtn.addEventListener("click", () => {
    const { slugifyRoom } = getContext();
    const log = getSelectedLog();
    if (!log) return;
    downloadBlob(buildPlainText(log), `${slugifyRoom(log.title) || "log-sessao"}.txt`, "text/plain;charset=utf-8");
  });

  logDlDocBtn.addEventListener("click", () => {
    const { slugifyRoom } = getContext();
    const log = getSelectedLog();
    if (!log) return;
    downloadBlob(buildHtmlDocument(log), `${slugifyRoom(log.title) || "log-sessao"}.doc`, "application/msword;charset=utf-8");
  });

  logDlPdfBtn.addEventListener("click", () => {
    const { showToast } = getContext();
    const log = getSelectedLog();
    if (!log) return;
    const win = window.open("", "_blank");
    if (!win) {
      showToast("Permita pop-ups para gerar o PDF");
      return;
    }
    win.document.open();
    win.document.write(buildHtmlDocument(log));
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
  });

  return {
    connect,
    disconnect,
    close
  };
}
