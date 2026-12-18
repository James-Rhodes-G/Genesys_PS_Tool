const formatNamedRef = (ref) => {
  if (!ref || typeof ref !== "object") {
    return "";
  }
  if (ref.name && ref.id) {
    return `${ref.name} (${ref.id})`;
  }
  return ref.name || ref.id || "";
};

const formatBool = (value) => {
  if (value == null) {
    return "";
  }
  return value ? "true" : "false";
};

const formatRoutingRulesSummary = (rules) => {
  if (!Array.isArray(rules) || rules.length === 0) {
    return "";
  }

  return rules
    .map((rule) => {
      const parts = [rule?.operator, rule?.threshold].filter((part) => part != null && part !== "");
      const label = parts.length ? parts.join(":") : rule?.id || "rule";
      const wait = rule?.waitSeconds;
      return wait != null ? `${label} wait=${wait}s` : label;
    })
    .filter(Boolean)
    .join(" | ");
};

const formatBullseyeSummary = (bullseye) => {
  const rings = bullseye?.rings;
  if (!Array.isArray(rings) || rings.length === 0) {
    return "";
  }

  return rings
    .map((ring, index) => {
      const actions = Array.isArray(ring?.actions) ? ring.actions.length : 0;
      const targets = Array.isArray(ring?.targets) ? ring.targets.length : 0;
      return `ring${index + 1}:actions=${actions},targets=${targets}`;
    })
    .join(" | ");
};

const formatMediaSettingsSummary = (mediaSettings) => {
  if (!mediaSettings || typeof mediaSettings !== "object") {
    return "";
  }

  return Object.entries(mediaSettings)
    .map(([key, value]) => {
      if (!value || typeof value !== "object") {
        return `${key}=${formatBool(value)}`;
      }
      const enabled =
        value.enabled != null
          ? formatBool(value.enabled)
          : value.alertingTimeoutSeconds != null
            ? `timeout=${value.alertingTimeoutSeconds}`
            : "configured";
      return `${key}=${enabled}`;
    })
    .join(" | ");
};

const formatDefaultScriptsSummary = (scripts) => {
  if (!scripts || typeof scripts !== "object") {
    return "";
  }

  return Object.entries(scripts)
    .map(([key, script]) => {
      const label = formatNamedRef(script);
      return label ? `${key}:${label}` : "";
    })
    .filter(Boolean)
    .join(" | ");
};

/** GC Helper Queues + Queues - Extra alignment (documentation / batch CSV). */
const QUEUES_EXTRA_PREFERRED_COLUMNS = [
  "name",
  "id",
  "division",
  "divisionId",
  "description",
  "memberCount",
  "dateCreated",
  "dateModified",
  "modifiedBy",
  "acwWrapupCode",
  "acwTimeoutMs",
  "skillEvaluationMethod",
  "callRoutingMethod",
  "queueRoutingMethod",
  "scoringMethod",
  "enableManualAssignment",
  "enableTranscription",
  "autoAnswerOnly",
  "suppressInQueueCalls",
  "whisperPrompt",
  "outboundEmailAddress",
  "routingRulesCount",
  "routingRulesSummary",
  "bullseyeRingCount",
  "bullseyeSummary",
  "mediaSettingsSummary",
  "defaultScriptsSummary",
];

const mapQueueToExtraRow = (queue) => {
  if (!queue || typeof queue !== "object") {
    return {};
  }

  const rules = Array.isArray(queue.routingRules) ? queue.routingRules : [];
  const rings = queue.bullseye?.rings;
  const ringCount = Array.isArray(rings) ? rings.length : 0;

  return {
    name: queue.name || "",
    id: queue.id || "",
    division: queue.division?.name || queue.division?.id || "",
    divisionId: queue.division?.id || "",
    description: queue.description || "",
    memberCount: queue.memberCount == null ? "" : String(queue.memberCount),
    dateCreated: queue.dateCreated || "",
    dateModified: queue.dateModified || "",
    modifiedBy: formatNamedRef(queue.modifiedBy),
    acwWrapupCode: formatNamedRef(queue.acwSettings?.wrapupCode),
    acwTimeoutMs:
      queue.acwSettings?.timeoutMs == null ? "" : String(queue.acwSettings.timeoutMs),
    skillEvaluationMethod: queue.skillEvaluationMethod || "",
    callRoutingMethod: queue.callRoutingMethod || "",
    queueRoutingMethod: queue.queueRoutingMethod || "",
    scoringMethod: queue.scoringMethod || "",
    enableManualAssignment: formatBool(queue.enableManualAssignment),
    enableTranscription: formatBool(queue.enableTranscription),
    autoAnswerOnly: formatBool(queue.autoAnswerOnly),
    suppressInQueueCalls: formatBool(queue.suppressInQueueCalls),
    whisperPrompt: formatNamedRef(queue.whisperPrompt),
    outboundEmailAddress: queue.outboundEmailAddress?.address || queue.outboundEmailAddress || "",
    routingRulesCount: String(rules.length),
    routingRulesSummary: formatRoutingRulesSummary(rules),
    bullseyeRingCount: ringCount ? String(ringCount) : "0",
    bullseyeSummary: formatBullseyeSummary(queue.bullseye),
    mediaSettingsSummary: formatMediaSettingsSummary(queue.mediaSettings),
    defaultScriptsSummary: formatDefaultScriptsSummary(queue.defaultScripts),
  };
};

const mapQueuesToExtraRows = (queues) =>
  (Array.isArray(queues) ? queues : []).map((queue) => mapQueueToExtraRow(queue));

export {
  QUEUES_EXTRA_PREFERRED_COLUMNS,
  mapQueueToExtraRow,
  mapQueuesToExtraRows,
  formatRoutingRulesSummary,
  formatBullseyeSummary,
};