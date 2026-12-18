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

const QUEUES_EXTRA_EXPORT_DEFAULT_COLUMNS = [
  "name",
  "id",
  "division.name",
  "description",
  "memberCount",
  "acwWrapupCode",
  "callRoutingMethod",
  "queueRoutingMethod",
  "routingRulesSummary",
  "bullseyeSummary",
  "mediaSettingsSummary",
  "enableManualAssignment",
];

const buildQueuesExtraExportBaseColumns = () => [
  { key: "name", header: "Name" },
  { key: "id", header: "ID" },
  { key: "division.name", header: "Division" },
  { key: "description", header: "Description" },
  { key: "memberCount", header: "Member Count" },
  {
    key: "acwWrapupCode",
    header: "ACW Wrap-Up",
    getValues: (row) => [formatNamedRef(row.acwSettings?.wrapupCode)].filter(Boolean),
    toCsv: (row) => formatNamedRef(row.acwSettings?.wrapupCode),
  },
  {
    key: "acwTimeoutMs",
    header: "ACW Timeout (ms)",
    getValues: (row) =>
      row.acwSettings?.timeoutMs == null ? [] : [String(row.acwSettings.timeoutMs)],
    toCsv: (row) => (row.acwSettings?.timeoutMs == null ? "" : String(row.acwSettings.timeoutMs)),
  },
  { key: "skillEvaluationMethod", header: "Skill Evaluation" },
  { key: "callRoutingMethod", header: "Call Routing Method" },
  { key: "queueRoutingMethod", header: "Queue Routing Method" },
  { key: "scoringMethod", header: "Scoring Method" },
  {
    key: "routingRulesSummary",
    header: "Routing Rules",
    getValues: (row) => [formatRoutingRulesSummary(row.routingRules)].filter(Boolean),
    toCsv: (row) => formatRoutingRulesSummary(row.routingRules),
  },
  {
    key: "routingRulesCount",
    header: "Routing Rule Count",
    getValues: (row) => [String(Array.isArray(row.routingRules) ? row.routingRules.length : 0)],
    toCsv: (row) => String(Array.isArray(row.routingRules) ? row.routingRules.length : 0),
  },
  {
    key: "bullseyeSummary",
    header: "Bullseye",
    getValues: (row) => [formatBullseyeSummary(row.bullseye)].filter(Boolean),
    toCsv: (row) => formatBullseyeSummary(row.bullseye),
  },
  {
    key: "mediaSettingsSummary",
    header: "Media Settings",
    getValues: (row) => [formatMediaSettingsSummary(row.mediaSettings)].filter(Boolean),
    toCsv: (row) => formatMediaSettingsSummary(row.mediaSettings),
  },
  {
    key: "enableManualAssignment",
    header: "Manual Assignment",
    getValues: (row) => [formatBool(row.enableManualAssignment)],
    toCsv: (row) => formatBool(row.enableManualAssignment),
  },
  {
    key: "enableTranscription",
    header: "Transcription",
    getValues: (row) => [formatBool(row.enableTranscription)],
    toCsv: (row) => formatBool(row.enableTranscription),
  },
];

export { QUEUES_EXTRA_EXPORT_DEFAULT_COLUMNS, buildQueuesExtraExportBaseColumns };