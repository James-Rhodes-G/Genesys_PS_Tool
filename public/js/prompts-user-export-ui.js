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

export const PROMPTS_USER_EXPORT_DEFAULT_COLUMNS = [
  "name",
  "id",
  "description",
  "resourceCount",
  "languages",
  "resourceIds",
  "ttsStrings",
  "texts",
  "mediaUris",
  "uploadStatuses",
];

export const filterUserPrompts = (prompts) =>
  (Array.isArray(prompts) ? prompts : []).filter(
    (prompt) => String(prompt?.type || "user").trim().toLowerCase() === "user"
  );

export const mapPromptToUserDetailRow = (prompt) => {
  if (!prompt || typeof prompt !== "object") {
    return {};
  }

  const resources = getPromptResources(prompt);

  return {
    name: prompt.name || "",
    id: prompt.id || "",
    description: prompt.description || "",
    type: prompt.type || "user",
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

export const mapUserPromptsToDetailRows = (prompts) =>
  filterUserPrompts(prompts).map((prompt) => mapPromptToUserDetailRow(prompt));