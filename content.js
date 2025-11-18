if (["chat.openai.com", "chatgpt.com"].includes(window.location.hostname)) {

  const targetSelector = "textarea, input[type=text], [contenteditable='true']";
  let typingTimeout;
  let popup;

  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!el.matches(targetSelector)) return;

    const text = el.value || el.innerText;
    if (!text) return;

    clearTimeout(typingTimeout);

    typingTimeout = setTimeout(async () => {
      try {
        const res = await fetch("http://localhost:8000/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text })
        });

        const data = await res.json();
        if (data.feedback && data.feedback.trim()) {
          showSuggestions(el, [data.feedback], [data.hints || "Tidak ada hint"]);
        }
      } catch (err) {
        console.error("Error calling API:", err);
      }
    }, 1000);
  });

  function showSuggestions(el, suggestions, hints) {
    if (popup) popup.remove();
    if (!suggestions.length) return;

    popup = createPopup("suggestion-popup");

    suggestions.forEach((text, i) => {
      const item = createPopupItem(text);
      const hintBtn = createHintButton(() => showHint(popup, hints[i] || "Tidak ada hint"));
      item.appendChild(hintBtn);
      popup.appendChild(item);

      item.querySelector(".suggestion-text").addEventListener("click", () => {
        if (el.value !== undefined) el.value = text;
        else el.innerText = text;
        popup.remove();
      });
    });

    document.body.appendChild(popup);

    const rect = el.getBoundingClientRect();
    popup.style.left = `${rect.left + window.scrollX}px`;
    popup.style.top = `${rect.top + window.scrollY - popup.offsetHeight - 10}px`;
  }

  function showHint(popup, hintText) {
    document.querySelectorAll(".hint-popup").forEach(p => p.remove());

    const hintPopup = createPopup("hint-popup");
    const text = document.createElement("span");
    text.className = "hint-text";
    text.innerText = hintText;

    const closeBtn = document.createElement("span");
    closeBtn.className = "hint-popup-close";
    closeBtn.innerText = "x";
    closeBtn.addEventListener("click", () => hintPopup.remove());

    hintPopup.append(text, closeBtn);
    document.body.appendChild(hintPopup);

    const rect = popup.getBoundingClientRect();
    hintPopup.style.left = `${rect.left + window.scrollX}px`;
    hintPopup.style.top = `${rect.top + window.scrollY - hintPopup.offsetHeight - 6}px`;
  }

  // ======== Helper function ========
  function createPopup(className) {
    const div = document.createElement("div");
    div.className = className;
    return div;
  }

  function createPopupItem(text) {
    const item = document.createElement("div");
    item.className = "suggestion-item";
    const span = document.createElement("span");
    span.className = "suggestion-text";
    span.textContent = text;
    item.appendChild(span);
    return item;
  }

  function createHintButton(onClick) {
    const btn = document.createElement("span");
    btn.className = "hint-btn";
    btn.innerText = "ℹ️";
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      onClick();
    });
    return btn;
  }

  document.addEventListener("click", (e) => {
    if (popup && !popup.contains(e.target)) popup.remove();
  });
}
