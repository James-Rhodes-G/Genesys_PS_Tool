import { bindCopyButton } from "./copy-clipboard.js";
import { renderJsonTree, setAllJsonTreeExpanded } from "./json-tree.js";

const renderConversationJsonPanelHtml = (value, { resultId = "", maxOpenDepth = 0, escapeHtml }) => {
  const safeEscape = escapeHtml || ((text) => String(text ?? ""));
  const tree = renderJsonTree(value, { maxOpenDepth });
  const jsonText = safeEscape(JSON.stringify(value, null, 2));

  return `<div class="conversation-json-view log-output__json">
    <div class="conversation-json-view__toolbar">
      <button type="button" class="secondary conversation-json-view__action" data-conversation-json-action="expand-all" data-result-id="${safeEscape(
        resultId
      )}">Expand all</button>
      <button type="button" class="secondary conversation-json-view__action" data-conversation-json-action="collapse-all" data-result-id="${safeEscape(
        resultId
      )}">Collapse all</button>
      <button type="button" class="btn-copy-all secondary conversation-json-view__action conversation-json-view__copy" data-conversation-json-action="copy-json" data-result-id="${safeEscape(
        resultId
      )}">Copy all</button>
    </div>
    <textarea class="conversation-json-view__copy-source" hidden readonly aria-hidden="true">${jsonText}</textarea>
    ${tree.outerHTML}
  </div>`;
};

const getConversationJsonPanel = (button) => {
  const resultId = button.getAttribute("data-result-id");
  const resultEl = resultId ? document.getElementById(resultId) : null;
  return resultEl?.querySelector(".conversation-json-view") || button.closest(".conversation-json-view");
};

const wireConversationJsonCopyButton = (root) => {
  const panel = root?.classList?.contains("conversation-json-view")
    ? root
    : root?.querySelector?.(".conversation-json-view");
  const button = panel?.querySelector("[data-conversation-json-action='copy-json']");
  const source = panel?.querySelector(".conversation-json-view__copy-source");

  if (!(button instanceof HTMLButtonElement) || !source || button.dataset.copyBound === "1") {
    return;
  }

  button.dataset.copyBound = "1";
  bindCopyButton(button, () => source.value || "");
};

const handleConversationJsonToolbarClick = (event) => {
  const button = event.target.closest("[data-conversation-json-action]");
  if (!button) {
    return false;
  }

  const action = button.getAttribute("data-conversation-json-action");
  if (action === "copy-json") {
    return false;
  }

  const panel = getConversationJsonPanel(button);
  const tree = panel?.querySelector(".json-tree");
  if (!tree) {
    return false;
  }

  setAllJsonTreeExpanded(tree, action === "expand-all");
  return true;
};

export { handleConversationJsonToolbarClick, renderConversationJsonPanelHtml, wireConversationJsonCopyButton };
