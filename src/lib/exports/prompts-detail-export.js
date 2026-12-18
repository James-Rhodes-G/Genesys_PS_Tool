const joinPipe = (values) =>
  values
    .map((value) => String(value ?? "").trim())
    .filter(Boolean)
    .join(" | ");

const getPromptResources = (prompt) => (Array.isArray(prompt?.resources) ? prompt.resources : []);

const getResourceLanguageCode = (resource) => {
  const raw = String(resource?.language || resource?.id || "").trim().toLowerCase();
  if (!raw) {
    return "";
  }
  return raw.replace(/[^a-z0-9-]/g, "").replace(/^-+|-+$/g, "") || "";
};

const PROMPTS_USER_DETAIL_PREFERRED_COLUMNS = [
  "name",
  "id",
  "description",
  "type",
  "resourceCount",
  "languages",
  "resourceIds",
  "ttsStrings",
  "texts",
  "mediaUris",
  "uploadStatuses",
  "dateCreated",
  "dateModified",
];

const PROMPTS_SYSTEM_DETAIL_PREFERRED_COLUMNS = [...PROMPTS_USER_DETAIL_PREFERRED_COLUMNS];

const mapPromptToDetailRow = (prompt) => {
  if (!prompt || typeof prompt !== "object") {
    return {};
  }

  const resources = getPromptResources(prompt);

  return {
    name: prompt.name || "",
    id: prompt.id || "",
    description: prompt.description || "",
    type: prompt.type || "",
    resourceCount: String(resources.length),
    languages: joinPipe(resources.map((resource) => getResourceLanguageCode(resource))),
    resourceIds: joinPipe(resources.map((resource) => resource?.id || "")),
    ttsStrings: joinPipe(resources.map((resource) => resource?.ttsString || "")),
    texts: joinPipe(resources.map((resource) => resource?.text || "")),
    mediaUris: joinPipe(resources.map((resource) => resource?.mediaUri || "")),
    uploadStatuses: joinPipe(resources.map((resource) => resource?.uploadStatus || "")),
    dateCreated: prompt.dateCreated || "",
    dateModified: prompt.dateModified || "",
  };
};

const normalizePromptType = (prompt) => String(prompt?.type || "user").trim().toLowerCase();

const filterPromptsByType = (prompts, type) =>
  (Array.isArray(prompts) ? prompts : []).filter((prompt) => normalizePromptType(prompt) === type);

const mapPromptsToUserDetailRows = (prompts) =>
  filterPromptsByType(prompts, "user").map((prompt) => mapPromptToDetailRow(prompt));

const mapPromptsToSystemDetailRows = (prompts) =>
  filterPromptsByType(prompts, "system").map((prompt) => mapPromptToDetailRow(prompt));

export {
  PROMPTS_USER_DETAIL_PREFERRED_COLUMNS,
  PROMPTS_SYSTEM_DETAIL_PREFERRED_COLUMNS,
  mapPromptToDetailRow,
  mapPromptsToUserDetailRows,
  mapPromptsToSystemDetailRows,
  filterPromptsByType,
};