const copyText = async (text) => {
  const value = text == null ? "" : String(text);

  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(value);
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
};

const flashCopiedLabel = (button, originalLabel, durationMs = 1500) => {
  if (!(button instanceof HTMLButtonElement)) {
    return;
  }

  const previous = originalLabel != null ? originalLabel : button.textContent || "Copy";
  button.textContent = "Copied";
  button.disabled = true;

  setTimeout(() => {
    button.textContent = previous;
    button.disabled = false;
  }, durationMs);
};

const bindCopyButton = (button, getText, options = {}) => {
  if (!(button instanceof HTMLButtonElement)) {
    return;
  }

  const originalLabel = button.textContent;

  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();

    const text = typeof getText === "function" ? getText() : String(getText ?? "");

    copyText(text)
      .then(() => {
        if (options.flash !== false) {
          flashCopiedLabel(button, originalLabel, options.flashDurationMs);
        }
      })
      .catch((error) => {
        console.error("[clipboard] copy failed", error);
        options.onError?.(error);
      });
  });
};

const copyFromReadonlyField = async (field, button) => {
  let text = "";
  if (field instanceof HTMLTextAreaElement || field instanceof HTMLInputElement) {
    text = field.value;
  } else if (field instanceof HTMLElement) {
    text = field.textContent || "";
  }

  try {
    await copyText(text);
    if (button) {
      flashCopiedLabel(button, button.textContent);
    }
    return true;
  } catch (error) {
    console.error("[clipboard] copy failed", error);
    return false;
  }
};

const wireCopyButtonBySelector = (root, selector, getText, options) => {
  const button = root?.querySelector(selector);
  if (button) {
    bindCopyButton(button, getText, options);
  }
};

export {
  bindCopyButton,
  copyFromReadonlyField,
  copyText,
  flashCopiedLabel,
  wireCopyButtonBySelector,
};